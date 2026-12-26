"""Actual static export, synthetic isolated storage; no user's browser/save."""
import argparse
import functools
import http.server
import json
import subprocess
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

PROJECT = Path(__file__).resolve().parent.parent
IMAGE=b'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="#18a558"/></svg>'

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,base_path="",**kw):
        self.base_path=base_path
        super().__init__(*a,**kw)
    def translate_path(self,path):
        if self.base_path:
            if path==self.base_path:path="/"
            elif path.startswith(self.base_path+"/"):path=path[len(self.base_path):]
            else:return str(PROJECT/"out"/"__missing_base_path__")
        return super().translate_path(path)
    def log_message(self,*_args):pass

def check(browser,address,fixture,width,height):
    context=browser.new_context(viewport={"width":width,"height":height})
    page=context.new_page()
    errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://art.hearthstonejson.com/**",lambda route:route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE))
    page.add_init_script(script="if(localStorage.getItem("+json.dumps(fixture["key"])+")===null)localStorage.setItem("+json.dumps(fixture["key"])+","+json.dumps(json.dumps(fixture["game"],ensure_ascii=False))+");")
    page.goto(address,wait_until="domcontentloaded")
    source=page.get_by_test_id("friendly-unit-1")
    expect(page.get_by_test_id("friendly-unit-0")).to_contain_text("雷鸣憎恶",timeout=15000)
    expect(source).to_contain_text("化骨亡灵",timeout=15000)
    def owner():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).players[0]",fixture["key"])
    counts=[];growth=[]
    for i in range(1,5):
        hand=page.get_by_test_id("tavern-spell-card-0")
        expect(hand).to_be_enabled(timeout=10000)
        hand.click()
        expect(page.get_by_test_id("tavern-spell-selection-hint")).to_contain_text("合法目标",timeout=10000)
        source.click()
        page.wait_for_function("([key,n])=>JSON.parse(localStorage.getItem(key)).players[0].hand.length===n",arg=[fixture["key"],4-i],timeout=12000)
        skip=page.get_by_test_id("skip-spell-cast-presentation")
        if skip.is_visible():skip.click()
        p=owner()
        body=next(c for c in p["board"] if c["instanceId"]==fixture["ossifier"])
        assert body["effectCounters"]["ossifierTargetedSpellsThisTurn"]==min(i,3)
        count=sum(c["definitionId"]=="live-skeleton-token" for c in p["board"])
        counts.append(count)
        assert count==min(4,i*2) and p["gold"]==0
        watcher=next(c for c in p["board"] if c["instanceId"]==fixture["watcher"])
        expected=[6,12,30,30][i-1]
        assert [watcher["attack"],watcher["health"]]==[5+expected,9+expected]
        growth.append([watcher["attack"],watcher["health"]])
        assert f"本回合剩余{max(0,3-i)}次" in body["description"]
        if i==3:
            page.reload(wait_until="domcontentloaded")
            expect(source).to_be_visible(timeout=15000)
            assert owner()["board"][1]["effectCounters"]["ossifierTargetedSpellsThisTurn"]==3
            restored=owner()["board"][0]
            assert [restored["attack"],restored["health"]]==[35,39]
    assert not errors,errors
    result={"viewport":[width,height],"actual_skeleton_counts":counts,"watcher_stats":growth,"gold_after":0,"reload_retains_cap":True,"page_errors":errors}
    context.close()
    return result

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixture=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/abomination-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
