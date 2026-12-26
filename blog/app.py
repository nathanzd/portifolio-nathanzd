import os
import re
import sys
import tomllib
from io import BytesIO
from datetime import date
from hashlib import sha256
from pathlib import Path
from xml.etree import ElementTree as ET

import markdown
from markdown.treeprocessors import Treeprocessor
from PIL import Image, ImageOps
from flask import Flask, abort, render_template, send_file, send_from_directory

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / "out"
SITE = os.getenv("SITE_URL", "https://portfolio.nathanzd.com").rstrip("/")
BASE = SITE + "/blog/"
FONT = ROOT.parent / "src/fonts/pixel_operator"
app = Flask(__name__, static_folder=None)
IMAGES = ROOT / "images"


def stylesheet():
    digest = sha256((ROOT / "blog.css").read_bytes()).hexdigest()[:12]
    return f"blog-{digest}.css"


def image_path(name):
    if not re.fullmatch(r"[a-z0-9][a-z0-9_-]*\.(?:png|jpe?g|webp|gif|svg)", name):
        raise ValueError(f"Nome de imagem inválido: {name}")
    path = IMAGES / name
    if not path.is_file() or path.is_symlink():
        raise ValueError(f"Imagem ausente: {path}")
    return path


class PostImages(Treeprocessor):
    def __init__(self, md, files):
        super().__init__(md)
        self.files = files

    def run(self, root):
        for img in root.iter("img"):
            src = img.get("src", "")
            if src.startswith(("https://", "http://")):
                continue
            name = src.removeprefix("../images/").removeprefix("/blog/images/")
            path = image_path(name)
            self.files.add(name)
            img.set("src", "../images/" + name)
            img.set("loading", "lazy")
            if path.suffix != ".svg":
                with Image.open(path) as image:
                    width, height = image.size
                    if image.getexif().get(274) in (5, 6, 7, 8):
                        width, height = height, width
                    img.set("width", str(width))
                    img.set("height", str(height))


def load_posts():
    posts = []
    for path in sorted((ROOT / "posts").glob("*.md")):
        header, body = path.read_text(encoding="utf-8-sig").split("\n+++\n", 1)
        post = tomllib.loads(header)
        if post.get("draft", False):
            continue
        if not (re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", path.stem)
                and post["kind"] in ("Artigo", "Notícia")
                and type(post["date"]) is date
                and all(post[k].strip() for k in ("title", "description", "topic"))
                and body.strip()):
            raise ValueError(f"Confira os campos e o nome de {path}")
        files = set()
        if post.get("cover"):
            cover = image_path(post["cover"])
            if not post.get("cover_alt", "").strip():
                raise ValueError(f"Preencha cover_alt em {path}")
            files.add(cover.name)
            post["thumb"] = ("images/" + cover.name if cover.suffix == ".svg"
                             else "thumbs/" + cover.name + ".webp")
        md = markdown.Markdown(extensions=["fenced_code", "toc"])
        md.treeprocessors.register(PostImages(md, files), "post_images", 5)
        post.update(slug=path.stem, url=BASE + path.stem + "/",
                    html=md.convert(body), files=files)
        posts.append(post)
    return sorted(posts, key=lambda p: p["date"], reverse=True)


@app.get("/")
def portfolio():
    if (OUT / "index.html").exists():
        return send_from_directory(OUT, "index.html")
    from flask import redirect
    return redirect(SITE + "/")


@app.get("/<path:asset>")
def portfolio_asset(asset):
    return send_from_directory(OUT, asset)


@app.get("/blog/")
@app.get("/blog/<slug>/")
def page(slug=None):
    posts = load_posts()
    post = next((p for p in posts if p["slug"] == slug), None)
    if slug and not post:
        abort(404)
    author = {"@type": "Person", "name": "Nathan Ferreira", "alternateName": "Nathanzd",
              "url": SITE + "/", "sameAs": ["https://github.com/nathanzd",
                                           "https://www.linkedin.com/in/nathanzd/"]}
    title = post["title"] if post else "Blog de Nathan Ferreira"
    description = post["description"] if post else (
        "Artigos e notícias de Nathan Ferreira (Nathanzd) sobre Python, SQL, BI e automação.")
    schema = {"@context": "https://schema.org", "@type": "Blog", "name": title,
              "description": description, "url": BASE, "author": author, "inLanguage": "pt-BR"}
    if post:
        schema.update({"@type": "BlogPosting", "headline": title, "url": post["url"],
                       "datePublished": post["date"].isoformat(), "articleSection": post["topic"]})
        if post.get("cover"):
            schema["image"] = BASE + "images/" + post["cover"]
    return render_template("blog.html", posts=posts, post=post, schema=schema,
                           base="../" if post else "./", stylesheet=stylesheet())


@app.get("/blog/images/<name>")
def original(name):
    try:
        return send_file(image_path(name))
    except ValueError:
        abort(404)


@app.get("/blog/thumbs/<name>.webp")
def thumbnail(name):
    try:
        path = image_path(name)
    except ValueError:
        abort(404)
    if path.suffix == ".svg":
        abort(404)
    with Image.open(path) as image:
        image = ImageOps.exif_transpose(image)
        scale = min(1, image.width / 640, image.height / 360)
        size = (max(1, round(640 * scale)), max(1, round(360 * scale)))
        image = ImageOps.fit(image, size, method=Image.Resampling.LANCZOS)
        buffer = BytesIO()
        image.save(buffer, format="WEBP", quality=84)
    return app.response_class(buffer.getvalue(), mimetype="image/webp")


@app.get("/privacidade.html")
def privacy():
    return send_file(ROOT.parent / "public" / "privacidade.html")


@app.get("/cookies.js")
def cookies_script():
    return send_file(ROOT.parent / "public" / "cookies.js")


@app.get("/blog/pixel.ttf")
def font():
    return send_file(FONT / "PixelOperator-Bold.ttf")


@app.get("/blog/blog.css")
@app.get("/blog/blog-<digest>.css")
def css(digest=None):
    if digest is not None and f"blog-{digest}.css" != stylesheet():
        abort(404)
    return send_file(ROOT / "blog.css")


@app.get("/sitemap.xml")
def sitemap():
    root = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for url in [SITE + "/", BASE, *(p["url"] for p in load_posts())]:
        ET.SubElement(ET.SubElement(root, "url"), "loc").text = url
    return ET.tostring(root, encoding="utf-8", xml_declaration=True), {"Content-Type": "application/xml"}


def export():
    paths = ["privacidade.html", "cookies.js", "blog/", "blog/blog.css", "blog/" + stylesheet(), "blog/pixel.ttf", "sitemap.xml"]
    posts = load_posts()
    paths.extend(f"blog/{p['slug']}/" for p in posts)
    paths.extend(sorted({"blog/images/" + name for p in posts for name in p["files"]}))
    paths.extend(sorted({"blog/" + p["thumb"] for p in posts
                         if p.get("thumb", "").startswith("thumbs/")}))
    with app.test_client() as client:
        for path in paths:
            with client.get("/" + path) as response:
                if response.status_code != 200:
                    raise RuntimeError(path)
                target = OUT / path
                if path.endswith("/"):
                    target /= "index.html"
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(response.data)
    (OUT / "blog/LICENSE.txt").write_bytes((FONT / "LICENSE.txt").read_bytes())


if __name__ == "__main__":
    if sys.argv[1:] == ["export"]:
        export()
    else:
        app.run()
