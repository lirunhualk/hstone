"""Local static-export QA for the actual zero-cost destroy and Gold Activate UI.

Build with PAGES_BASE_PATH=/hstone npm run build:pages; run
python scripts/verify-skulker-browser.py --chromium /usr/bin/chromium --base-path /hstone.
Uses only synthetic game storage in isolated Chromium contexts and localhost.
"""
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

def check(browser,address,fixture,width,height):
    context=browser.new_context(viewport={"width":width,"height":height})
    page=context.new_page()
    errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://art.hearthstonejson.com/**",lambda route:route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE))
    page.add_init_script(script="if(localStorage.getItem("+json.dumps(fixture["key"])+")===null)localStorage.setItem("+json.dumps(fixture["key"])+","+json.dumps(json.dumps(fixture["game"],ensure_ascii=False))+");")
    page.goto(address,wait_until="domcontentloaded")
    buttons=page.get_by_test_id("minion-activate-target")
    expect(buttons).to_have_count(2,timeout=15000)
    target=buttons.filter(has_text="巡逻石像鬼")
    expect(target).to_be_enabled(timeout=10000)
    assert "（0金）" in target.inner_text()
    assert "消灭" in target.get_attribute("title")
    assert buttons.filter(has_text="雷鸣憎恶").count()==1
    target.click()
    disabled=page.get_by_test_id("minion-activate").filter(has_text="墓地潜伏者")
    expect(disabled).to_be_disabled(timeout=10000)
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    first=saved();p=first["players"][0]
    source=next(c for c in p["board"] if c["instanceId"]==fixture["skulker"])
    assert p["gold"]==4 and source["effectCounters"]["s15ActivationUsedRound"]==10
    assert not any(c["instanceId"]==fixture["gargoyle"] for c in p["board"])
    before=next(c for c in fixture["game"]["players"][0]["board"] if c["instanceId"]==fixture["abomination"])
    after=next(c for c in p["board"] if c["instanceId"]==fixture["abomination"])
    assert after["attack"]==before["attack"]+3 and after["health"]==before["health"]+3
    assert sum(c["definitionId"]=="live-skeleton-token" for c in p["board"])==1
    assert p["goldSpentThisTurn"]==fixture["game"]["players"][0]["goldSpentThisTurn"]
    page.reload(wait_until="domcontentloaded");expect(disabled).to_be_disabled(timeout=15000)
    expect(buttons).to_have_count(0)
    restored=saved()["players"][0]
    assert restored["gold"]==4
    assert not any(c["instanceId"]==fixture["gargoyle"] for c in restored["board"])
    assert not errors,errors
    result={"viewport":[width,height],"legal_targets":2,"selected":"巡逻石像鬼","gold_after":4,"actual_destroyed":1,"actual_skeletons":1,
            "actual_abomination_growth":[3,3],"reload_disabled_and_persisted":True,"page_errors":errors}
    context.close()
    return result

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixture=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/skulker-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
