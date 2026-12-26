"""Local static export UI QA: actual Decoy activation button, native transfer, save/reload.
Synthetic independent storage only, not a user's real game.
"""
import argparse,functools,http.server,json,subprocess,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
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
    page=context.new_page()
    errors=[];page.on("pageerror",lambda err:errors.append(str(err)))
    page.route("https://art.hearthstonejson.com/**",lambda route:route.fulfill(status=200,content_type="image/svg+xml",body=IMAGE))
    page.add_init_script(script="if(localStorage.getItem("+json.dumps(fixture["key"])+")===null)localStorage.setItem("+json.dumps(fixture["key"])+","+json.dumps(json.dumps(fixture["game"],ensure_ascii=False))+");")
    page.goto(address,wait_until="domcontentloaded")
    source=page.locator('[data-unit-instance-id="'+fixture["source"]+'"][data-testid^="friendly-unit-"]')
    expect(source).to_be_visible(timeout=15000);source.click()
    detail=page.get_by_test_id("selected-minion-activation")
    activation=page.get_by_test_id("activate-selected-minion")
    expect(detail).to_contain_text("偷取酒馆攻击力最高的随从",timeout=10000)
    expect(activation).to_be_enabled(timeout=10000);activation.click()
    expected=fixture["expected"];ids=[c["id"] for c in expected]
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    page.wait_for_function("(key)=>{const s=JSON.parse(localStorage.getItem(key));return s.players[0].gold===0}",arg=fixture["key"],timeout=10000)
    def verify():
        p=saved()["players"][0]
        assert p["gold"]==0
        assert [c["instanceId"] for c in p["hand"]]==ids
        for c,e in zip(p["hand"],expected):
            assert (c["attack"],c["health"],c["poolCopies"])==(e["attack"],e["health"],e["poolCopies"])
            assert not any(h["instanceId"]==c["instanceId"] for h in p["shop"])
        assert [c["instanceId"] for c in p["shop"]]==[c["instanceId"] for c in fixture["game"]["players"][0]["shop"] if c["instanceId"] not in ids]
        source_card=next(c for c in p["board"] if c["instanceId"]==fixture["source"])
        assert source_card["effectCounters"]["s15ActivationUsedRound"]==fixture["game"]["round"]
        return source_card
    first=verify()
    for id in ids:
        expect(page.locator('[data-unit-instance-id="'+id+'"][data-testid^="hand-card-"]')).to_be_visible(timeout=10000)
    if not detail.is_visible():source.click()
    expect(page.get_by_test_id("selected-minion-activation-status")).to_contain_text("本回合已发动")
    expect(page.get_by_test_id("activate-selected-minion")).to_be_disabled()
    page.reload(wait_until="domcontentloaded")
    expect(source).to_be_visible(timeout=15000);source.click()
    expect(page.get_by_test_id("activate-selected-minion")).to_be_disabled(timeout=10000)
    assert verify()["instanceId"]==first["instanceId"]
    assert not errors,errors
    context.close()
    return {"viewport":[width,height],"golden":first["golden"],"paid":2,"physicalTransfers":len(ids),
        "attackGains":[c["attack"] for c in expected],"reloadPersisted":True,"activationDisabled":True,"pageErrors":errors}

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixtures=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/decoy-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for fixture in fixtures for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
