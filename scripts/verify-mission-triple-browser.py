"""Actual recruit shop click, natural Golden triple, visible progress and reload.

Serves local static build, seeds isolated synthetic storage only.
"""
import argparse, functools, http.server, json, subprocess, threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
PROJECT=Path(__file__).resolve().parent.parent
IMAGE=b'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="#18a558"/></svg>'
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,base_path="",**kwargs):
        self.base_path=base_path
        super().__init__(*args,**kwargs)
    def translate_path(self,path):
        if self.base_path:
            if path==self.base_path:path="/"
            elif path.startswith(self.base_path+"/"):path=path[len(self.base_path):]
            else:return str(PROJECT/"out"/"__missing_base_path__")
        return super().translate_path(path)
    def log_message(self,*_args):pass

def check(browser,address,fixture,width,height):
    context=browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce")
    page=context.new_page()
    errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://art.hearthstonejson.com/**",lambda route:route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE))
    page.add_init_script(script="if(localStorage.getItem("+json.dumps(fixture["key"])+")===null)localStorage.setItem("+json.dumps(fixture["key"])+","+json.dumps(json.dumps(fixture["game"],ensure_ascii=False))+");")
    page.goto(address,wait_until="domcontentloaded")
    shop=page.get_by_test_id("shop-card-0")
    shop.wait_for(state="visible",timeout=15000)
    shop.click()
    buy=page.get_by_test_id("buy-selected")
    expect(buy).to_be_enabled(timeout=10000);buy.click()
    expect(shop).to_have_count(0,timeout=10000)
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    def check_card(zone):
        game=saved();p=game["players"][0]
        assert game["contentVersion"]==fixture["game"]["contentVersion"]
        assert all(c["instanceId"] not in fixture["ids"] for c in p["board"]+p["hand"])
        cards=[c for c in p[zone] if c["definitionId"]==fixture["id"]]
        assert len(cards)==1
        card=cards[0]
        assert card["golden"] and card["poolCopies"]==3
        assert card.get("effectCounters",{}).get("cryptCrawlerDeaths",0)==fixture["expectedProgress"]
        assert card.get("effectCounters",{}).get("missionCompleted",0)==0
        assert f"还剩{15-fixture['expectedProgress']}个！" in card["description"]
        return card
    card=check_card("hand")
    hand=page.locator('[data-unit-instance-id="'+card["instanceId"]+'"][data-testid^="hand-card-"]')
    expect(hand).to_be_visible(timeout=15000);hand.click()
    expect(page.get_by_text(f"还剩{15-fixture['expectedProgress']}个！",exact=False).first).to_be_visible(timeout=10000)
    page.reload(wait_until="domcontentloaded")
    expect(hand).to_be_visible(timeout=15000)
    assert check_card("hand")["instanceId"]==card["instanceId"]
    hand.click();page.get_by_test_id("play-selected").click()
    expect(hand).to_have_count(0,timeout=10000)
    assert check_card("board")["instanceId"]==card["instanceId"]
    assert not errors,errors
    context.close()
    return {"viewport":[width,height],"version":fixture["game"]["contentVersion"],"progressBefore":13,
        "progressAfter":fixture["expectedProgress"],"visibleRemaining":15-fixture["expectedProgress"],
        "naturalTripleBeforePlay":True,"reloadPreserved":True,"playedSameGolden":True,"pageErrors":errors}

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixtures=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/mission-triple-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for fixture in fixtures for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
