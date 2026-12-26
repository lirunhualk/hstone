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
    activate=page.get_by_test_id("minion-activate").filter(has_text="违规的银行职员")
    expect(activate).to_be_enabled(timeout=15000)
    assert "发动（1金）" in activate.inner_text()
    activate.click();expect(activate).to_be_disabled(timeout=10000)
    def owner():
        return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).players[0]",fixture["key"])
    first=owner()
    assert first["gold"]==9 and first["shop"][0]["shopGoldPriceReduction"]==1 and first["spellShop"]["shopGoldPriceReduction"]==1
    page.reload(wait_until="domcontentloaded")
    expect(activate).to_be_disabled(timeout=15000)
    page.get_by_test_id("shop-card-0").click()
    buy=page.get_by_test_id("buy-selected")
    expect(buy).to_contain_text("购买 · 2",timeout=10000);buy.click()
    expect(page.get_by_test_id("shop-card-0")).to_have_count(0,timeout=10000)
    after_minion=owner();assert after_minion["gold"]==7
    assert next(c for c in after_minion["hand"] if c["instanceId"]==fixture["minion"]).get("shopGoldPriceReduction") is None
    page.get_by_test_id("tavern-spell-slot-0").click()
    spellbuy=page.get_by_test_id("buy-selected-tavern-spell")
    expect(spellbuy).to_contain_text("购买 · 1",timeout=10000);spellbuy.click()
    expect(page.get_by_test_id("tavern-spell-slot-0")).to_have_count(0,timeout=10000)
    end=owner();assert end["gold"]==6
    assert next(c for c in end["hand"] if c["instanceId"]==fixture["spell"]).get("shopGoldPriceReduction") is None
    page.reload(wait_until="domcontentloaded");expect(activate).to_be_disabled(timeout=15000)
    assert owner()["gold"]==6 and not errors,errors
    result={"viewport":[width,height],"activation_gold":1,"minion_price_before_after":[3,2],"spell_price_before_after":[2,1],
        "gold_after_both_purchases":6,"same_physical_offers":True,"reload_disabled":True,"purchased_offer_fields_cleared":True,"page_errors":errors}
    context.close()
    return result

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixture=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/banker-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
