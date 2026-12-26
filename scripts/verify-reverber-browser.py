"""Local static-export QA for the actual fixed-target Battlecry UI.

Build with PAGES_BASE_PATH=/hstone npm run build:pages; run
python scripts/verify-reverber-browser.py --chromium /usr/bin/chromium --base-path /hstone.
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
    hand=page.locator('[data-unit-instance-id="'+fixture["reverber"]+'"][data-testid^="hand-card-"]')
    expect(hand).to_be_visible(timeout=15000)
    hand.click();page.get_by_test_id("play-selected").click()
    banner=page.get_by_test_id("target-choice-banner")
    expect(banner).to_be_visible(timeout=10000)
    assert "混响幼龙" in banner.inner_text() and "回响咆哮" in banner.inner_text()
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    pending=saved()["pendingInteraction"]
    assert pending["kind"]=="target" and set(pending["optionInstanceIds"])=={fixture["target"],fixture["reverber"]}
    # Actual pending Recruit choice survives real client reload.
    page.reload(wait_until="domcontentloaded");expect(banner).to_be_visible(timeout=15000)
    current=saved()
    assert current["pendingInteraction"]["interactionId"]==pending["interactionId"]
    target=page.locator('[data-unit-instance-id="'+fixture["target"]+'"][data-testid^="friendly-unit-"]')
    expect(target).to_be_enabled(timeout=10000);target.click()
    expect(banner).to_have_count(0,timeout=10000)
    first=saved();p=first["players"][0];source=next(c for c in p["board"] if c["instanceId"]==fixture["reverber"])
    host=next(c for c in p["board"] if c["instanceId"]==fixture["target"])
    assert p["gold"]==10 and first["pendingInteraction"] is None
    assert p["tavernSpellsCastThisTurn"]==fixture["game"]["players"][0]["tavernSpellsCastThisTurn"]+1
    assert host["effectCounters"]["s15RecruitEndTurnGrowthAttack"]==3 and host["effectCounters"]["s15RecruitEndTurnGrowthHealth"]==3
    assert source.get("effectCounters",{}).get("s15RecruitEndTurnGrowthAttack",0)==0
    assert p["hand"]==[]
    page.reload(wait_until="domcontentloaded");expect(target).to_be_visible(timeout=15000)
    expect(banner).to_have_count(0)
    assert saved()["pendingInteraction"] is None
    assert not errors,errors
    result={"viewport":[width,height],"actual_play_from_hand":True,"pending_reload_choices":2,"selected_friendly_non_dragon":True,"gold_unchanged":10,"real_roar_count":1,"growth":[3,3],"reloaded_resolved":True,"page_errors":errors}
    context.close()
    return result

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixture=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/reverber-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
