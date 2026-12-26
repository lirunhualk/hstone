"""Local static-export QA of actual battle continuation and Plane Alignment
reward entering the hand as a Golden triple, no action on third card."""
import argparse,functools,http.server,json,subprocess,threading,time
from pathlib import Path
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout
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
    deadline=time.monotonic()+20
    while time.monotonic()<deadline:
        if page.get_by_test_id("continue-after-combat").is_visible():break
        for name in ("skip-combat-entry","skip-battle-animation"):
            if page.get_by_test_id(name).is_visible():
                try:page.get_by_test_id(name).click(timeout=500)
                except PlaywrightTimeout:pass  # Playback can naturally finish during the click.
        page.wait_for_timeout(100)
    page.get_by_test_id("continue-after-combat").click(timeout=10000)
    page.wait_for_function("(key)=>{const s=JSON.parse(localStorage.getItem(key));return s.phase==='recruit'&&s.round===11&&s.players[0].hand.some(c=>c.definitionId==='BG29_813'&&c.golden)}",arg=fixture["key"],timeout=15000)
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    def golden():
        p=saved()["players"][0]
        assert all(c["instanceId"] not in fixture["ids"] for c in p["board"])
        cards=[c for c in p["hand"] if c["definitionId"]=="BG29_813"]
        assert len(cards)==1
        card=cards[0]
        assert (card["golden"],card["cardId"],card["attack"],card["health"],card["poolCopies"],card["grantsTripleReward"])==(True,"BG29_813_G",34,32,3,True)
        return card
    card=golden()
    hand=page.locator('[data-unit-instance-id="'+card["instanceId"]+'"][data-testid^="hand-card-"]')
    hand.wait_for(state="visible",timeout=15000)
    for old_id in fixture["ids"]:
        assert page.locator('[data-unit-instance-id="'+old_id+'"]').count()==0
    page.reload(wait_until="domcontentloaded")
    hand.wait_for(state="visible",timeout=15000)
    assert golden()["instanceId"]==card["instanceId"]
    assert not errors,errors
    context.close()
    return {"viewport":[width,height],"golden_in_hand_before_play":True,"stats":[34,32],"poolCopies":3,"tripleReward":True,"reload_persisted":True,"page_errors":errors}
if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixture=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/plane-alignment-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
