"""Native pointer activation, reload, and purchase for current Slab."""
import argparse
import functools
import http.server
import json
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

def verify(browser,address,golden,viewport):
    cmd=["node","scripts/slab-browser-fixture.mjs"]
    if golden:cmd.append("--golden")
    model=json.loads(subprocess.check_output(cmd,cwd=PROJECT,text=True))
    context=browser.new_context(viewport={"width":viewport[0],"height":viewport[1]},reduced_motion="reduce")
    page=context.new_page()
    errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://art.hearthstonejson.com/**",lambda route:route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE))
    key=json.dumps(model["key"]);data=json.dumps(json.dumps(model["game"],ensure_ascii=False))
    page.add_init_script(script=f"if(localStorage.getItem({key})===null)localStorage.setItem({key},{data});")
    page.goto(address,wait_until="domcontentloaded")
    activate=page.get_by_test_id("minion-activate").filter(has_text="石器时代顽石")
    pending=page.get_by_test_id("slab-purchase-pending")
    expect(activate).to_be_enabled(timeout=15000)
    expect(pending).to_have_count(0)
    activate.click();expect(activate).to_be_disabled(timeout=10000)
    expect(pending).to_contain_text(f"×{model['multiplier']}")
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",model["key"])
    assert saved()==model["armed"],"activation native-state mismatch"
    page.reload(wait_until="domcontentloaded")
    expect(activate).to_be_disabled(timeout=15000)
    expect(pending).to_contain_text(f"×{model['multiplier']}")
    assert saved()==model["restored"],"reload mismatch"
    page.get_by_test_id("shop-card-0").click()
    buy=page.get_by_test_id("buy-selected");expect(buy).to_be_enabled(timeout=10000);buy.click()
    expect(pending).to_have_count(0,timeout=10000)
    expect(page.get_by_test_id("shop-card-0")).to_have_count(0,timeout=10000)
    assert saved()==model["bought"],"purchase native-state mismatch"
    bought=next(x for x in saved()["players"][0]["hand"] if x["instanceId"]==model["target"])
    assert [bought["attack"],bought["health"]]==model["expectedStats"]
    assert not errors,errors
    context.close()
    return {"golden":golden,"viewport":viewport,"actualPointer":True,"pendingVisible":True,"reloadEqual":True,"purchaseEqual":True,"stats":model["expectedStats"],"pageErrors":errors,"art":"mocked external art; no art change"}
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--chromium",required=True);p.add_argument("--base-path",default="");a=p.parse_args()
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=a.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{a.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=a.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps({"chromium":browser.version,"result":[verify(browser,address,g,v) for g,v in [(False,(1368,912)),(True,(1024,768))]]},ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
