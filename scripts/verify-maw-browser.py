"""Local Pages UI QA: Maw Caster actual target and sequential Discover, save/reload.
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
    board=lambda id:page.locator('[data-unit-instance-id="'+id+'"][data-testid^="friendly-unit-"]')
    target=board(fixture["victim"]);source=board(fixture["source"])
    banner=page.get_by_test_id("target-choice-banner")
    expect(banner).to_have_attribute("data-purpose","destroy-discover",timeout=15000)
    expect(banner).to_contain_text("消灭并发现 "+str(fixture["discoveries"])+" 张亡灵牌")
    expect(target).to_have_class(__import__("re").compile("is-choice-target"))
    expect(source).not_to_have_class(__import__("re").compile("is-choice-target"))
    expect(board(fixture["nonUndead"])).not_to_have_class(__import__("re").compile("is-choice-target"))
    target.click()
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    page.wait_for_function("(key)=>JSON.parse(localStorage.getItem(key)).pendingInteraction?.kind==='discover'",arg=fixture["key"],timeout=10000)
    assert not any(c["instanceId"]==fixture["victim"] for c in saved()["players"][0]["board"])
    selected=[]
    for index in range(fixture["discoveries"]):
        page.reload(wait_until="domcontentloaded")
        dialog=page.get_by_test_id("discover-dialog");expect(dialog).to_be_visible(timeout=15000)
        pending=saved()["pendingInteraction"]
        assert pending["remainingDiscoveries"]==fixture["discoveries"]-index
        assert all("undead" in c["tribes"] or "all" in c["tribes"] for c in pending["options"])
        selected.append(pending["options"][0]["instanceId"])
        page.get_by_test_id("discover-option-0").click()
        page.wait_for_function("({key,old})=>JSON.parse(localStorage.getItem(key)).pendingInteraction?.interactionId!==old",arg={"key":fixture["key"],"old":pending["interactionId"]},timeout=15000)
    page.reload(wait_until="domcontentloaded")
    expect(source).to_be_visible(timeout=15000)
    expect(banner).not_to_be_visible()
    p=saved()["players"][0]
    assert saved()["pendingInteraction"] is None
    assert all(any(c["instanceId"]==id for c in p["hand"]) for id in selected)
    assert p["gold"]==fixture["game"]["players"][0]["gold"]
    assert not any(c["instanceId"]==fixture["victim"] for c in p["board"])
    assert not errors,errors
    golden=next(c for c in p["board"] if c["instanceId"]==fixture["source"])["golden"]
    context.close()
    return {"viewport":[width,height],"golden":golden,"destroyed":1,"actualDiscoveries":len(selected),"reloadPersisted":True,"pageErrors":errors}

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixtures=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/maw-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for fixture in fixtures for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
