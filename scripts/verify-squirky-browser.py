"""Actual static export, isolated synthetic save, desktop and compact viewport."""
import argparse, functools, http.server, json, subprocess, threading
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
def check(browser,address,fixture,width,height,touch=False,cast_to_shop=False):
    context=browser.new_context(viewport={"width":width,"height":height},has_touch=touch,is_mobile=touch)
    def press(locator):
        (locator.tap if touch else locator.click)()
    page=context.new_page();errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://art.hearthstonejson.com/**",lambda route:route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE))
    page.add_init_script(script="if(localStorage.getItem("+json.dumps(fixture["key"])+")===null)localStorage.setItem("+json.dumps(fixture["key"])+","+json.dumps(json.dumps(fixture["game"],ensure_ascii=False))+");")
    page.goto(address,wait_until="domcontentloaded")
    source=page.get_by_test_id("friendly-unit-0")
    expect(source).to_contain_text("滑滑",timeout=15000)
    def owner():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).players[0]",fixture["key"])
    def target_body():return next(c for c in owner()["board"] if c["instanceId"]==fixture["source"])
    before=target_body()
    original_shop=next((c for c in owner()["shop"] if c["instanceId"]==fixture["shopTarget"]),None)
    quote_buttons=page.get_by_test_id("minion-activate-target").filter(has_text="滑滑")
    expect(quote_buttons).to_have_count(2,timeout=10000)
    press(source)
    detail=page.get_by_test_id("activate-selected-minion-target")
    expect(detail).to_have_count(2,timeout=10000)
    expect(detail.first).to_contain_text("尖利箭矢")
    press(detail.first)
    page.wait_for_function("([key,first,bonus])=>JSON.parse(localStorage.getItem(key)).players[0].hand.find(c=>c.instanceId===first)?.squirkyStatBonus===bonus",arg=[fixture["key"],fixture["first"],fixture["bonus"]])
    held=owner()["hand"]
    assert next(c for c in held if c["instanceId"]==fixture["second"]).get("squirkyStatBonus") is None
    assert next(c for c in held if c["instanceId"]==fixture["coin"]).get("squirkyStatBonus") is None
    assert owner()["gold"]==0
    page.reload(wait_until="domcontentloaded")
    expect(page.get_by_test_id("minion-activate").filter(has_text="滑滑")).to_be_disabled(timeout=15000)
    hand=page.get_by_test_id("tavern-spell-card-0")
    expect(hand).to_contain_text(f"强化 +{fixture['bonus']}/+{fixture['bonus']}")
    press(hand)
    expect(page.get_by_test_id("tavern-spell-selection-hint")).to_contain_text("合法目标",timeout=10000)
    if touch:
        # Regression: the old drawer intercepted taps on the highlighted minion.
        # Select the exact legal physical target without dismissing the spell.
        targets=page.get_by_test_id("compact-tavern-spell-target")
        expect(targets).to_have_count(2 if original_shop else 1)
        target_id=fixture["shopTarget"] if cast_to_shop else fixture["source"]
        assert owner()["hand"][0]["instanceId"]==fixture["first"]
        target=targets.and_(page.locator(f'[data-target-instance-id="{target_id}"]'))
        expect(target).to_be_in_viewport()
        expect(target).to_be_enabled()
        assert target.bounding_box()["height"] >= 44
        expect(target).to_contain_text("酒馆" if cast_to_shop else "战场")
        press(target)
    else:
        expect(page.get_by_test_id("compact-tavern-spell-targets")).to_be_hidden()
        press(source)
    page.wait_for_function("([key,n])=>JSON.parse(localStorage.getItem(key)).players[0].hand.length===n",arg=[fixture["key"],2],timeout=12000)
    skip=page.get_by_test_id("skip-spell-cast-presentation")
    expect(skip).to_be_hidden(timeout=15000)
    after=target_body()
    expected=[4+fixture["bonus"],fixture["bonus"]]
    board_gain=[after["attack"]-before["attack"],after["health"]-before["health"]]
    assert board_gain==([0,0] if cast_to_shop else expected)
    if original_shop:
        shop_after=next(c for c in owner()["shop"] if c["instanceId"]==fixture["shopTarget"])
        assert [shop_after["attack"]-original_shop["attack"],shop_after["health"]-original_shop["health"]]==(expected if cast_to_shop else [0,0])
    assert owner()["gold"]==0
    assert [c["instanceId"] for c in owner()["hand"]]==[fixture["second"],fixture["coin"]]
    page.reload(wait_until="domcontentloaded")
    expect(source).to_be_visible(timeout=15000)
    assert target_body()["attack"]==after["attack"] and not errors,errors
    if original_shop:
        assert next(c for c in owner()["shop"] if c["instanceId"]==fixture["shopTarget"])["attack"]==shop_after["attack"]
    result={"viewport":[width,height],"touch":touch,"golden":fixture["bonus"]==6,"noticeableBonus":fixture["bonus"],"heldTargetButtons":2,"goldSpent":0,"reloadUsedAndSettled":True,"actualAttackAndHealthGain":expected,"castToShop":cast_to_shop,"unchosenTargetUnchanged":original_shop is not None,"pageErrors":errors}
    context.close();return result
if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixtures=[json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/squirky-browser-fixture.mjs",*(["--golden"] if gold else [])],cwd=PROJECT,text=True)) for gold in [False,True]]
    shop_fixtures=[json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/squirky-browser-fixture.mjs","--shop-target",*(["--golden"] if gold else [])],cwd=PROJECT,text=True)) for gold in [False,True]]
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
            results=[check(browser,address,fixture,w,h) for fixture in fixtures for w,h in [(1368,912),(1024,768)]]
            results += [check(browser,address,fixture,w,h,touch=True,cast_to_shop=to_shop)
                        for fixture in shop_fixtures for w,h in [(390,844),(360,740)] for to_shop in [False,True]]
            print(json.dumps(results,ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
