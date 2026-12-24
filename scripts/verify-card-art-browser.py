"""Optional local browser QA of the actual static Pages export.

Prerequisites: npm run build:pages, Python Playwright and a working Chromium.
Run: python scripts/verify-card-art-browser.py [--chromium /path/to/chromium]
The browser and test HTTP server use a new local context only. Every card-art
request is intercepted with synthetic image data, explicit error or a hold.
No real card artwork, browser profile, account, or persisted user save is used.
"""
import argparse
import functools
import http.server
import json
import re
import subprocess
import threading
import time
from pathlib import Path

from playwright.sync_api import Error, sync_playwright

PROJECT = Path(__file__).resolve().parent.parent
CARDS = {"BG36_730": "受困的钟舌恶魔", "BG36_880": "理性癫狂"}
TEST_IMAGE = b'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="#18a558"/></svg>'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,base_path="",**kwargs):
        self.base_path=base_path
        super().__init__(*args,**kwargs)

    def translate_path(self,path):
        if self.base_path:
            if path==self.base_path:
                path="/"
            elif path.startswith(self.base_path+"/"):
                path=path[len(self.base_path):]
            else:
                # Do not accidentally let a base-path build pass with broken
                # root-relative scripts or bundled art.
                return str(PROJECT/"out"/"__qa_missing_base_path__")
        return super().translate_path(path)

    def log_message(self, _format, *_args):
        pass


def run(browser, address, fixture, mode):
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    page = context.new_page()
    requests = {card_id: [] for card_id in CARDS}
    held = []
    local_requests=[]

    def handle_art(route):
        url = route.request.url
        card_id = next((c for c in CARDS if re.search(r"/" + c + r"\.(webp|png)(?:\?|$)", url)), None)
        if card_id:
            requests[card_id].append(url)
            if mode == "all-fail" or (mode == "error-first" and "/256x/" in url) or (mode == "detail" and "/render/" in url):
                route.abort("failed")
                return
            if mode=="invalid-image" and "/256x/" in url:
                # HTTP success and image MIME alone are not a decoded bitmap.
                route.fulfill(status=200,content_type="image/webp",body=b"invalid webp")
                return
            if mode in ("held-first", "offscreen") and "/256x/" in url:
                held.append(route)
                return  # deliberately leave the primary fetch pending
        route.fulfill(status=200, content_type="image/svg+xml", body=TEST_IMAGE)

    def release_held():
        for route in held:
            try:
                route.abort("failed")
            except Error:
                # Browser already canceled the obsolete request.
                pass
        held.clear()

    def art(card_id):
        return page.locator(f'.card-art[data-fallback="{CARDS[card_id]}"]').first

    def decoded(locator):
        locator.locator("img").wait_for(state="visible", timeout=12000)
        assert locator.locator("img").evaluate("i=>i.complete&&i.naturalWidth===20")
        assert locator.locator(".art-fallback").count() == 0
        return locator.locator("img").get_attribute("src")

    try:
        page.route("https://art.hearthstonejson.com/**", handle_art)
        if mode in ("original-local","original-error"):
            def handle_local(route):
                local_requests.append(route.request.url)
                if mode=="original-error":
                    route.abort("failed")
                else:
                    route.continue_()
            page.route("**/season-art/frostlamp-snow-courier.webp",handle_local)
        page.add_init_script(script="localStorage.setItem(" + json.dumps(fixture["key"]) + "," + json.dumps(json.dumps(fixture["game"], ensure_ascii=False)) + ");")
        page.goto(address, wait_until="domcontentloaded")
        for card_id in CARDS:
            art(card_id).wait_for(state="visible", timeout=15000)
            art(card_id).scroll_into_view_if_needed()

        result = {}
        if mode in ("original-local","original-error"):
            original=page.locator('.card-art[data-fallback="踏雪收信人"]').first
            original.wait_for(state="visible")
            if mode=="original-local":
                original.locator("img").wait_for(state="visible",timeout=12000)
                assert original.locator("img").evaluate("i=>i.complete&&i.naturalWidth>0")
                assert original.locator("span").count()==0
                result["frostlamp-snow-courier"]=original.locator("img").get_attribute("src")
            else:
                page.wait_for_function("()=>{const e=document.querySelector('.card-art[data-fallback=\"踏雪收信人\"]');return e&&!e.querySelector('img')&&e.querySelector('span')?.textContent==='信'}",timeout=10000)
                assert original.locator("span").is_visible()
                page.wait_for_timeout(2000)
                assert len(local_requests)==1,local_requests
                result["frostlamp-snow-courier"]="信"
        elif mode == "detail":
            for card_id, name in CARDS.items():
                art(card_id).locator("..").hover()
                detail = page.locator(f'.card-inspection-preview .detail-art[data-fallback="{name}"]')
                detail.wait_for(state="visible", timeout=6000)
                result[card_id] = decoded(detail)
                assert "/256x/" in result[card_id]
                assert any("/render/latest/zhCN/" in url for url in requests[card_id])
                assert any("/render/latest/enUS/" in url for url in requests[card_id])
                page.mouse.move(1, 1)
                page.wait_for_timeout(250)
        elif mode == "held-first":
            for card_id, name in CARDS.items():
                art(card_id).locator(".art-fallback").wait_for(state="visible")
                assert art(card_id).locator(".art-fallback").inner_text() == name
                assert art(card_id).locator("img").evaluate("i=>getComputedStyle(i).visibility") == "hidden"
            for card_id in CARDS:
                result[card_id] = decoded(art(card_id))
                assert "/512x/" in result[card_id]
                assert len(requests[card_id]) == 2
            release_held()
            page.wait_for_timeout(300)
            for card_id in CARDS:
                assert decoded(art(card_id)) == result[card_id]
        elif mode == "offscreen":
            # Move a real card far out of the viewport before its timeout,
            # then restore it. The request may continue but must not advance
            # through the chain while the artwork is not visible.
            card_id = "BG36_730"
            selector = f'.card-art[data-fallback="{CARDS[card_id]}"]'
            page.wait_for_function("(selector)=>!!document.querySelector(selector+' img')", arg=selector)
            art(card_id).evaluate("e=>{const p=e.parentElement;p.dataset.qaTransform=p.style.transform;p.style.transform='translateY(3000px)'}")
            page.wait_for_timeout(6200)
            assert len(requests[card_id]) <= 1, requests[card_id]
            art(card_id).evaluate("e=>{const p=e.parentElement;p.style.transform=p.dataset.qaTransform;delete p.dataset.qaTransform}")
            art(card_id).scroll_into_view_if_needed()
            result[card_id] = decoded(art(card_id))
            assert "/512x/" in result[card_id]
            release_held()
        elif mode == "all-fail":
            # A no-img state also occurs during the 1.5 s retry delay.
            # Let the retry actually complete before checking final exhaustion.
            deadline=time.monotonic()+12
            while not all(len(requests[c])>=8 for c in CARDS) and time.monotonic()<deadline:
                page.wait_for_timeout(50)
            for card_id, name in CARDS.items():
                page.wait_for_function("(name)=>{const e=document.querySelector('.card-art[data-fallback='+JSON.stringify(name)+']');return e&&!e.querySelector('img')&&e.querySelector('.art-fallback')?.textContent===name}", arg=name, timeout=12000)
                assert art(card_id).locator(".art-fallback").is_visible()
                assert len(requests[card_id]) == 8
                result[card_id] = name
            page.wait_for_timeout(2000)
            assert all(len(requests[c]) == 8 for c in CARDS), requests
        else:
            for card_id in CARDS:
                result[card_id] = decoded(art(card_id))
                assert "/512x/" in result[card_id]
                assert len(requests[card_id]) == 2

        return {"mode": mode, "results": result, "requestCounts": {c: len(requests[c]) for c in CARDS}, **({"localRequestCount":len(local_requests)} if mode.startswith("original-") else {})}
    finally:
        release_held()
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium", help="optional path to a compatible Chromium executable")
    parser.add_argument("--base-path", default="", help="Pages base path, e.g. /hstone (must match the build)")
    args = parser.parse_args()
    if args.base_path and not re.fullmatch(r"/[A-Za-z0-9_-]+",args.base_path):
        parser.error("base path must be empty or one slash-prefixed path segment")
    assert (PROJECT / "out/index.html").is_file(), "Build Pages first."
    fixture = json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", str(PROJECT / "scripts/card-art-browser-fixture.mjs")], cwd=PROJECT, text=True))
    handler = functools.partial(QuietHandler, directory=str(PROJECT / "out"),base_path=args.base_path)
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        server.daemon_threads = True
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            address = f"http://127.0.0.1:{server.server_port}{args.base_path}/"
            with sync_playwright() as playwright:
                options = {"executable_path": args.chromium} if args.chromium else {}
                browser = playwright.chromium.launch(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"], **options)
                print(json.dumps({"browser":browser.version,"basePath":args.base_path},ensure_ascii=False))
                try:
                    for mode in ("error-first", "invalid-image", "held-first", "all-fail", "detail", "offscreen", "original-local", "original-error"):
                        print(json.dumps(run(browser, address, fixture, mode), ensure_ascii=False), flush=True)
                finally:
                    browser.close()
        finally:
            server.shutdown()
            thread.join(timeout=3)


if __name__ == "__main__":
    main()
