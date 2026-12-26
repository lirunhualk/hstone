"""Local static-export QA for the actual paid minion Activate UI.

Build with PAGES_BASE_PATH=/hstone npm run build:pages; run
python scripts/verify-activation-browser.py --chromium /usr/bin/chromium --base-path /hstone.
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
    button=page.get_by_test_id("minion-activate").first
    expect(button).to_be_enabled(timeout=15000)
    assert "发动（2金）" in button.inner_text()
    button.click()
    expect(button).to_be_disabled(timeout=10000)
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    first=saved();p=first["players"][0];source=next(c for c in p["board"] if c["instanceId"]==fixture["sovereign"])
    assert p["gold"]==8 and source["effectCounters"]["s15ActivationUsedRound"]==10
    assert source["effectCounters"]["s15RecruitEndTurnGrowthAttack"]==2
    page.reload(wait_until="domcontentloaded");expect(button).to_be_disabled(timeout=15000)
    # Play the real held Dragon via user-facing hand card and deploy button.
    hand=page.locator('[data-unit-instance-id="'+fixture["dragon"]+'"][data-testid^="hand-card-"]')
    hand.wait_for(state="visible");hand.click();page.get_by_test_id("play-selected").click()
    expect(button).to_be_enabled(timeout=10000)
    button.click();expect(button).to_be_disabled(timeout=10000)
    final=saved();p=final["players"][0]
    source=next(c for c in p["board"] if c["instanceId"]==fixture["sovereign"])
    dragon=next(c for c in p["board"] if c["instanceId"]==fixture["dragon"])
    assert p["gold"]==6 and source["effectCounters"]["s15RecruitEndTurnGrowthAttack"]==4
    assert dragon["effectCounters"]["s15RecruitEndTurnGrowthAttack"]==2
    assert not errors,errors
    result={"viewport":[width,height],"first_activation_gold":8,"reload_disabled":True,"dragon_play_refresh":True,"second_activation_gold":6,"actual_effects":[4,2],"page_errors":errors}
    context.close()
    return result

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixture=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/activation-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
