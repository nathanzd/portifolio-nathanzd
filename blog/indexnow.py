"""Notify IndexNow after Pages deploys changed public pages."""
import json
import os
from pathlib import Path
import subprocess
from urllib.request import Request, urlopen

HOST = "portfolio.nathanzd.com"
BASE = "https://" + HOST
KEY = "48e1846f6b2342768da2a2d00e2065f2"


def changed_urls(files):
    paths = set()
    for name in files:
        if name.startswith("src/") or name == "public/curriculo.html":
            paths.add("/")
        if name == "public/curriculo.html":
            paths.add("/curriculo.html")
        if name.startswith("blog/posts/") and name.endswith(".md"):
            paths.update(("/blog/", "/blog/" + Path(name).stem + "/"))
        if name in {"blog/app.py", "blog/templates/blog.html", "src/app/person.json"}:
            paths.update(("/blog/", "/sobre/"))
            paths.update("/blog/" + p.stem + "/" for p in Path("blog/posts").glob("*.md"))
    return [BASE + path for path in sorted(paths)]


if __name__ == "__main__":
    files = subprocess.check_output(
        ["git", "diff", "--name-only", "--no-renames", os.environ["BEFORE"], "HEAD"],
        text=True).splitlines()
    urls = changed_urls(files)
    if urls:
        with urlopen(f"{BASE}/{KEY}.txt", timeout=20) as response:
            if response.read().decode().strip() != KEY:
                raise ValueError("IndexNow key not visible on Pages")
        payload = json.dumps({"host": HOST, "key": KEY, "urlList": urls}).encode()
        request = Request("https://api.indexnow.org/indexnow", data=payload,
                          headers={"Content-Type": "application/json; charset=utf-8"})
        with urlopen(request, timeout=30) as response:
            print("IndexNow", response.status, urls)
