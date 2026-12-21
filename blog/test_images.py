import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from PIL import Image
from blog import app


class BlogImages(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        images = root / "images"
        images.mkdir()
        (root / "posts").mkdir()
        (root / "blog.css").write_bytes((app.ROOT / "blog.css").read_bytes())
        self.post = root / "posts/teste.md"
        self.post.write_text(
            'title = "Teste"\ndescription = "Exemplo"\ndate = 2026-12-21\n'
            'topic = "Python"\nkind = "Artigo"\ncover = "capa.jpg"\n'
            'cover_alt = "Capa de teste"\n+++\n![Detalhe](../images/detalhe.png)\n',
            encoding="utf-8")
        for name in ("capa.jpg", "detalhe.png", "privada.png"):
            Image.new("RGB", (900, 700)).save(images / name)
        config = patch.multiple(app, ROOT=root, IMAGES=images, OUT=root / "out")
        config.start()
        self.addCleanup(config.stop)

    def test_static_and_flask(self):
        app.export()
        blog = app.OUT / "blog"
        html = (blog / "teste/index.html").read_text(encoding="utf-8")
        self.assertIn('src="../images/detalhe.png"', html)
        self.assertIn('alt="Capa de teste"', html)
        self.assertIn(app.BASE + "images/capa.jpg", html)
        self.assertTrue((blog / "images/detalhe.png").exists())
        self.assertFalse((blog / "images/privada.png").exists())
        with Image.open(blog / "thumbs/capa.jpg.webp") as thumb:
            self.assertEqual((thumb.format, thumb.size), ("WEBP", (640, 360)))
        client = app.app.test_client()
        self.assertIn(b'thumbs/capa.jpg.webp', client.get("/blog/").data)
        self.assertEqual(client.get("/blog/images/teste.md").status_code, 404)

    def test_stylesheet_changes_with_content(self):
        first = app.stylesheet()
        with (app.ROOT / "blog.css").open("ab") as css:
            css.write(b"\n/* changed */")
        app.export()
        current = app.stylesheet()
        self.assertNotEqual(first, current)
        blog = app.OUT / "blog"
        self.assertEqual((blog / current).read_bytes(), (app.ROOT / "blog.css").read_bytes())
        self.assertIn(f'href="./{current}"', (blog / "index.html").read_text(encoding="utf8"))
        self.assertIn(f'href="../{current}"', (blog / "teste/index.html").read_text(encoding="utf8"))

    def test_missing_image(self):
        (app.IMAGES / "detalhe.png").unlink()
        with self.assertRaisesRegex(ValueError, "detalhe.png"):
            app.load_posts()
