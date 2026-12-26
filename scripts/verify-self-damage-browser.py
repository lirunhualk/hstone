"""Verify actual v153 battle log replay and intermediate hero HUD.
Synthetic local fixture using native bought/played cards and actual end turn.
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
    key=fixture["key"]
    page.add_init_script(script="if(localStorage.getItem("+json.dumps(key)+")===null)localStorage.setItem("+json.dumps(key)+","+json.dumps(json.dumps(fixture["game"],ensure_ascii=False))+");")
    page.goto(address,wait_until="domcontentloaded")
    hp=page.get_by_test_id("human-health");armor=page.get_by_test_id("human-armor")
    expect(hp).to_have_attribute("data-displayed-health","40",timeout=15000)
    expect(armor).to_have_attribute("data-displayed-armor","1")
    page.get_by_test_id("end-turn").click()
    # Wait through the real intro and short native battle rather than racing
    # transient skip controls that can disappear between visibility and click.
    expect(page.get_by_test_id("continue-after-combat")).to_be_visible(timeout=30000)
    expect(page.get_by_text("自伤 3 点" if fixture["dead"] else "自伤已回溯",exact=False).first).to_be_visible()
    expect(hp).to_have_attribute("data-displayed-health",str(fixture["finalHealth"]))
    expect(armor).to_have_attribute("data-displayed-armor",str(fixture["finalArmor"]))
    page.get_by_role("tab",name="战报",exact=True).click()
    row=page.get_by_test_id("battle-log-event-"+str(fixture["targetSelfCount"]))
    expect(row).to_contain_text(fixture["selfMessage"],timeout=10000);row.click()
    expect(page.get_by_test_id("combat-playback")).to_have_attribute("data-event-type","heroDamage")
    expect(hp).to_have_attribute("data-displayed-health",str(fixture["netHealth"]))
    expect(armor).to_have_attribute("data-displayed-armor",str(fixture["netArmor"]))
    page.get_by_test_id("skip-battle-animation").press("Enter")
    expect(hp).to_have_attribute("data-displayed-health",str(fixture["finalHealth"]))
    saved=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",key)
    assert saved["contentVersion"].endswith("v153") and saved["phase"]=="combat"
    events=[e for e in saved["lastBattle"]["events"] if e.get("selfDamage")]
    assert len(events)==1 and events[0]["selfDamageRewound"]== (not fixture["dead"])
    assert not errors,errors
    context.close()
    return {"viewport":[width,height],"deadRewinder":fixture["dead"],"actualSelfDamageMessage":fixture["selfMessage"],"heroStatsAtSelfDamage":[fixture["netHealth"],fixture["netArmor"]],"finalHeroStats":[fixture["finalHealth"],fixture["finalArmor"]],"eventReplayVerified":True,"pageErrors":errors}

if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixtures=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/self-damage-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for fixture in fixtures for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
