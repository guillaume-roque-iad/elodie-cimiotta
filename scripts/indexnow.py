"""Only notify IndexNow about public HTML changes confirmed on the live site."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import os
import re
import subprocess
import time
import urllib.request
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
    # First activation includes the two preceding releases, once only.
    if KEY_FILE in files and before == "b96c8652a616a66b699266c0330ae6ce20ffc9e6":
        files = diff("2574aa8701049c656a7e9e7f7edf1347567d8259")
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


def published(item):
    url, expected = item
    request = urllib.request.Request(url, headers={"Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(request, timeout=12) as res:
            return res.geturl() == url and res.read().strip() == expected.strip()
    except OSError:
        return False


def main():
    pages = changed(os.environ["BEFORE"])
    if not pages:
        print("No changed public pages")
        return
    key_url = ROOT + "/" + KEY_FILE
    pending = dict(pages)
    deadline = time.monotonic() + 600
    with ThreadPoolExecutor(max_workers=4) as pool:
        while time.monotonic() < deadline:
            if published((key_url, KEY.encode())):
                for url, ok in zip(list(pending), pool.map(published, list(pending.items()))):
                    if ok:
                        del pending[url]
                if not pending:
                    break
            print("Waiting for deployment:", len(pending), flush=True)
            time.sleep(15)
    if pending:
        raise RuntimeError("Deployment unconfirmed: " + ", ".join(sorted(pending)))
    body = json.dumps(dict(host=HOST, key=KEY, keyLocation=key_url, urlList=sorted(pages)))
    request = urllib.request.Request("https://api.indexnow.org/indexnow",
        data=body.encode(), headers={"Content-Type": "application/json; charset=utf-8"})
    with urllib.request.urlopen(request, timeout=30) as res:
        print("IndexNow HTTP", res.status, "URLs", len(pages))
        if res.status not in (200, 202):
            raise RuntimeError("Unexpected response")


if __name__ == "__main__":
    main()
