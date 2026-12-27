"""Real browser pointer test; use downloaded official card-art WebP files.
Build PAGES_BASE_PATH=/hstone npm run build:pages and provide Chromium/art dir.
The prepared isolated fixture simulates six prior mission gains.
"""
import argparse
import functools
import http.server
import json
import re
import subprocess
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

PROJECT=Path(__file__).resolve().parent.parent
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

def fixture(golden,v165=False):
    cmd=["node","--experimental-strip-types","scripts/cookfire-browser-fixture.mjs"]
    if golden:cmd.append("--golden")
    if v165:cmd.append("--v165")
    return json.loads(subprocess.check_output(cmd,cwd=PROJECT,text=True))

def verify(browser,address,model,viewport,art_dir):
    context=browser.new_context(viewport={"width":viewport[0],"height":viewport[1]},reduced_motion="reduce")
    page=context.new_page()
    errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    served=set()
    def art(route):
        m=re.search(r"/(256|512)x/(BG37_886(?:_G)?|BG26_175(?:_G)?)\.webp$",route.request.url)
        if m:
            path=art_dir/f"{m[1]}-{m[2]}.webp"
            data=path.read_bytes()
            assert data[:4]==b"RIFF" and data[8:12]==b"WEBP"
            served.add((m[1],m[2]))
            route.fulfill(status=200,content_type="image/webp",body=data)
        else:
            route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE)
    page.route("https://art.hearthstonejson.com/**",art)
    key=json.dumps(model["key"]);data=json.dumps(json.dumps(model["game"],ensure_ascii=False))
    page.add_init_script(script=f"if(localStorage.getItem({key})===null)localStorage.setItem({key},{data});")
    page.goto(address,wait_until="domcontentloaded")
    cook=page.locator('[data-unit-instance-id="'+model["cook"]+'"]')
    expect(cook).to_be_visible(timeout=15000)
    cook.click()
    expect(page.get_by_text("还剩2次！",exact=False).first).to_be_visible(timeout=10000)
    action=page.get_by_test_id("minion-activate-target").filter(has_text="贪吃的穴居人").first
    expect(action).to_be_enabled(timeout=10000)
    action.click()
    expect(page.get_by_test_id("minion-activate").filter(has_text="已发动").first).to_be_disabled(timeout=10000)
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",model["key"])
    page.wait_for_function("(arg)=>JSON.parse(localStorage.getItem(arg.key)).players[0].hand.filter(c=>c.definitionId==='BG26_175').length===arg.count",arg={"key":model["key"],"count":len(model["rewards"])})
    assert saved()==model["next"],"actual native save differs"
    cook.click()
    expect(page.get_by_text("使命已完成。",exact=False).first).to_be_visible(timeout=10000)
    for rid in model["rewards"]:
        card=page.locator('[data-unit-instance-id="'+rid+'"][data-testid^="hand-card-"]')
        expect(card).to_be_visible(timeout=10000)
    page.reload(wait_until="domcontentloaded")
    expect(page.get_by_test_id("minion-activate").filter(has_text="已发动").first).to_be_disabled(timeout=15000)
    assert saved()==model["restored"],"save restore differs"
    cook.click()
    expect(page.get_by_text("使命已完成。",exact=False).first).to_be_visible(timeout=10000)
    page.wait_for_function("""()=> [...document.querySelectorAll('img')].some(im=>im.complete&&im.naturalWidth>20&&/BG37_886/.test(im.src))""")
    page.wait_for_function("""()=> [...document.querySelectorAll('img')].some(im=>im.complete&&im.naturalWidth>20&&/BG26_175/.test(im.src))""")
    if model.get("v165"):
        assert "BG26_175" not in saved()["pool"]
        rid=model["rewards"][0]
        card=page.locator('[data-unit-instance-id="'+rid+'"][data-testid^="hand-card-"]')
        card.click()
        page.get_by_test_id("play-selected").click()
        board_card=page.locator('[data-unit-instance-id="'+rid+'"]').first
        expect(board_card).to_be_visible(timeout=10000)
        page.wait_for_function("(arg)=>JSON.parse(localStorage.getItem(arg.key)).players[0].board.some(c=>c.instanceId===arg.id)",arg={"key":model["key"],"id":rid})
        assert saved()==model["played"]
        board_card.click()
        page.get_by_test_id("sell-selected").click()
        page.wait_for_function("(arg)=>!JSON.parse(localStorage.getItem(arg.key)).players[0].board.some(c=>c.instanceId===arg.id)",arg={"key":model["key"],"id":rid})
        assert saved()==model["sold"] and "BG26_175" not in saved()["pool"]
    assert not errors,errors
    out={"golden":model["golden"],"viewport":viewport,"realPointer":True,"actualRewards":len(model["rewards"]),
         "fullNativeStateEqual":True,"reloadEqual":True,"completeDescriptionVisible":True,"v165GeneratedSale":bool(model.get("v165")),"actualArtServed":[list(x) for x in sorted(served)],"pageErrors":errors}
    context.close()
    return out
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--chromium",required=True);p.add_argument("--art-dir",required=True,type=Path);p.add_argument("--base-path",default="")
    p.add_argument("--v165",action="store_true")
    args=p.parse_args()
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps({"chromium":browser.version,"result":[verify(browser,address,fixture(golden,args.v165),vp,args.art_dir) for golden,vp in [(False,(1368,912)),(True,(1024,768))]]},ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
