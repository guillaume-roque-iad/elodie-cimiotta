"""Only notify IndexNow about public HTML changes confirmed on the live site."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import os
import re
import subprocess
import time
import http.client
from urllib.parse import urlsplit
from xml.etree import ElementTree

HOST = "elodie-cimiotta-iad.com"
ROOT = "https://" + HOST
KEY = "7c360ee960d1d44ef152b6b471339e40"
KEY_FILE = KEY + ".txt"


def changed(before):
    if not re.fullmatch(r"[a-f0-9]{40}", before):
        raise ValueError("Invalid git revision")
    def diff(base):
        return set(subprocess.check_output(
            ["git", "diff", "--name-only", "--diff-filter=AMR", "-z", base, "HEAD", "--"]
        ).decode().split("\0"))
    files = diff(before)
    targets = {}
    for loc in ElementTree.parse("sitemap.xml").iterfind(".//{*}loc"):
        url = loc.text
        if not url.startswith(ROOT + "/"):
            continue
        path = urlsplit(url).path[1:]
        filename = path + ("index" if not path or path.endswith("/") else "") + ".html"
        if filename in files and Path(filename).is_file():
            targets[url] = Path(filename).read_bytes()
    return targets


def editorial(data):
    # Ignore injected scripts, retaining structured data, titles, canonical and body content.
    data = re.sub(rb'<script\b(?![^>]*application/ld\+json)[^>]*>.*?</script\s*>', b'', data,
                  flags=re.I | re.S)
    data = re.sub(rb'<!--.*?-->', b'', data, flags=re.S)
    data = re.sub(rb'>\s+<', b'><', data)
    return re.sub(rb'\s+', b' ', data).strip()


def published(item):
    url, expected = item
    conn = http.client.HTTPSConnection(HOST, timeout=15)
    try:
        conn.request("GET", urlsplit(url).path, headers={"User-Agent": "ElodieCimiotta-DeploymentCheck/1.0"})
        res = conn.getresponse()
        data = res.read().strip()
        if res.status == 200 and (data == expected.strip() or (url != ROOT + "/" + KEY_FILE and editorial(data) == editorial(expected))):
            return True
        if res.status == 403:
            raise RuntimeError("Publication check forbidden: " + url)
        return False
    except (OSError, http.client.HTTPException):
        return False
    finally:
        conn.close()


def main():
    pages = changed(os.environ["BEFORE"])
    if not pages:
        print("No changed public pages")
        return
    key_url = ROOT + "/" + KEY_FILE
    pending = dict(pages)
    deadline = time.monotonic() + 480
    with ThreadPoolExecutor(max_workers=4) as pool:
        while time.monotonic() < deadline:
            if published((key_url, KEY.encode())):
                for url, ok in zip(list(pending), pool.map(published, list(pending.items()))):
                    if ok:
                        del pending[url]
                if not pending:
                    break
            print("Waiting for deployment:", len(pending), flush=True)
            time.sleep(30)
    if pending:
        raise RuntimeError("Deployment unconfirmed: " + ", ".join(sorted(pending)))
    body = json.dumps(dict(host=HOST, key=KEY, keyLocation=key_url, urlList=sorted(pages)))
    conn = http.client.HTTPSConnection("api.indexnow.org", timeout=30)
    try:
        conn.request("POST", "/indexnow", body=body.encode(), headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "ElodieCimiotta-IndexNow/1.0"
        })
        res = conn.getresponse()
        print("IndexNow HTTP", res.status, "URLs", len(pages))
        if res.status not in (200, 202):
            raise RuntimeError("IndexNow: " + res.read(512).decode(errors="replace"))
    finally:
        conn.close()


if __name__ == "__main__":
    main()
