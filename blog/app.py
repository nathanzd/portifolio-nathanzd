import os
import re
import sys
import tomllib
from datetime import date
from pathlib import Path
from xml.etree import ElementTree as ET

import markdown
from flask import Flask, abort, render_template, send_file, send_from_directory

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / "out"
SITE = os.getenv("SITE_URL", "https://nathanzd.github.io/portifolio-nathanzd").rstrip("/")
BASE = SITE + "/blog/"
FONT = ROOT.parent / "src/fonts/pixel_operator"
app = Flask(__name__, static_folder=None)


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
        post.update(slug=path.stem, url=BASE + path.stem + "/",
                    html=markdown.markdown(body, extensions=["fenced_code", "toc"]))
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
    return render_template("blog.html", posts=posts, post=post, schema=schema,
                           base="../" if post else "./")


@app.get("/blog/pixel.ttf")
def font():
    return send_file(FONT / "PixelOperator-Bold.ttf")


@app.get("/blog/blog.css")
def css():
    return send_file(ROOT / "blog.css")


@app.get("/sitemap.xml")
def sitemap():
    root = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for url in [SITE + "/", BASE, *(p["url"] for p in load_posts())]:
        ET.SubElement(ET.SubElement(root, "url"), "loc").text = url
    return ET.tostring(root, encoding="utf-8", xml_declaration=True), {"Content-Type": "application/xml"}


def export():
    paths = ["blog/", "blog/blog.css", "blog/pixel.ttf", "sitemap.xml"]
    paths.extend(f"blog/{p['slug']}/" for p in load_posts())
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
