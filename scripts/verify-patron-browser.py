"""Actual Pages UI: play seventh physical card, display completed mission,
check every permanent stat and flag after reload at two viewport sizes.
Synthetic storage only, remote artwork stubbed to isolate UI logic.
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
    page=context.new_page();errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://art.hearthstonejson.com/**",lambda route:route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE))
    page.add_init_script(script="if(localStorage.getItem("+json.dumps(fixture["key"])+")===null)localStorage.setItem("+json.dumps(fixture["key"])+","+json.dumps(json.dumps(fixture["game"],ensure_ascii=False))+");")
    page.goto(address,wait_until="domcontentloaded")
    source=page.locator('[data-unit-instance-id="'+fixture["source"]+'"][data-testid^="friendly-unit-"]')
    seventh=page.locator('[data-unit-instance-id="'+fixture["seventh"]+'"][data-testid^="hand-card-"]')
    expect(seventh).to_be_visible(timeout=15000)
    source.click()
    expect(page.get_by_text("填满你的战队",exact=False).first).to_be_visible(timeout=10000)
    expect(page.get_by_text("使命已完成",exact=False)).to_have_count(0)
    seventh.click();page.get_by_test_id("play-selected").click()
    expect(seventh).to_have_count(0,timeout=10000)
    def verify():
        game=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"]);p=game["players"][0]
        assert game["contentVersion"]==fixture["game"]["contentVersion"]
        assert len(p["board"])==7
        scale=2 if fixture["golden"] else 1
        for old in fixture["stats"]:
            c=next(c for c in p["board"] if c["instanceId"]==old["id"])
            assert (c["attack"],c["health"])==(old["attack"]+2*scale,old["health"]+scale),(old,c)
        patron=next(c for c in p["board"] if c["instanceId"]==fixture["source"])
        assert patron["effectCounters"]["missionCompleted"]==1 and "使命已完成" in patron["description"]
        assert patron["golden"]==fixture["golden"]
        return [patron["attack"],patron["health"]]
    stats=verify();source.click();expect(page.get_by_text("使命已完成",exact=False).first).to_be_visible(timeout=10000)
    page.reload(wait_until="domcontentloaded");expect(source).to_be_visible(timeout=15000);assert verify()==stats
    source.click();expect(page.get_by_text("使命已完成",exact=False).first).to_be_visible(timeout=10000)
    assert not errors,errors
    context.close()
    return {"viewport":[width,height],"version":fixture["game"]["contentVersion"],"golden":fixture["golden"],"boardSize":7,"permanentRecipients":7,"sourceStats":stats,"completedVisible":True,"reloadPreserved":True,"pageErrors":errors}

if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixtures=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/patron-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for fixture in fixtures for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
