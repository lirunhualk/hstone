"""Local static-export QA for the actual paid minion Activate UI.

Build with PAGES_BASE_PATH=/hstone npm run build:pages; run
python scripts/verify-engineer-browser.py --chromium /usr/bin/chromium --base-path /hstone.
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
    target=buttons.filter(has_text="暮光截击飞龙")
    expect(target).to_be_enabled(timeout=10000)
    assert "（0金）" in target.inner_text()
    target_description=target.get_attribute("title")
    target.click()
    disabled=page.get_by_test_id("minion-activate").filter(has_text="神殿守卫")
    expect(disabled).to_be_disabled(timeout=10000)
    def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",fixture["key"])
    first=saved();p=first["players"][0]
    source=next(c for c in p["board"] if c["instanceId"]==fixture["temple"])
    assert p["gold"]==0 and source["effectCounters"]["s15ActivationUsedRound"]==10
    fields=["temporaryTaunt","temporaryDivineShield","temporaryReborn","temporaryWindfury","temporaryVenomous","temporaryResilient"]
    selected=next(c for c in p["board"] if c["instanceId"]==fixture["traverser"])
    other=next(c for c in p["board"] if c["instanceId"]==fixture["fighter"])
    assert sum(bool(selected.get(k)) for k in fields)==2
    assert not any(other.get(k) for k in fields) and not any(source.get(k) for k in fields)
    assert "额外关键词" in target_description
    page.reload(wait_until="domcontentloaded");expect(disabled).to_be_disabled(timeout=15000)
    expect(buttons).to_have_count(0)
    assert saved()["players"][0]["gold"]==0
    assert not errors,errors
    result={"viewport":[width,height],"legal_targets":2,"selected":"暮光截击飞龙","gold_after":0,"temporary_keywords":[k for k in fields if selected.get(k)],"other_target_unchanged":True,"reload_disabled":True,"page_errors":errors}
    context.close()
    return result

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    fixture=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/temple-browser-fixture.mjs"],cwd=PROJECT,text=True))
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,fixture,w,h) for w,h in [(1368,912),(1024,768)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
