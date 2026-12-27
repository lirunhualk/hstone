"""Native Kodo description, End Turn and actual combat receipts in isolated Chromium."""
import argparse,functools,http.server,json,runpy,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
PROJECT=Path(__file__).resolve().parent.parent
shared=runpy.run_path(str(PROJECT/"scripts/verify-minion-detail-activation-browser.py"))
Handler,fixture,open_case=(shared[k] for k in ("Handler","fixture","open_case"))

def check(browser,url,model,viewport):
    context,page,errors=open_case(browser,url,model,viewport)
    try:
        source=page.locator('[data-unit-instance-id="'+model["source"]+'"][data-testid^="friendly-unit-"]')
        expect(source).to_be_visible(timeout=15000)
        source.click()
        expected="三倍最大属性值" if model["golden"] else "双倍最大属性值"
        expect(page.get_by_text(expected,exact=False).first).to_be_visible(timeout=10000)
        end=page.get_by_test_id("end-turn")
        expect(end).to_be_enabled();end.click()
        page.wait_for_function("(key)=>JSON.parse(localStorage.getItem(key)).phase==='combat'",arg=model["key"],timeout=15000)
        def saved():return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",model["key"])
        assert saved()==model["combat"],"native browser combat state drift"
        receipts=[e for e in saved()["lastBattle"]["events"] if e["type"]=="buff" and e.get("actorInstanceId")==model["source"]]
        assert len(receipts)==3 and [[e["attackDelta"],e["healthDelta"]] for e in receipts]==model["receipts"]
        assert not errors,errors
        return {"viewport":viewport,"golden":model["golden"],"actualEndTurn":True,"descriptionVisible":True,"multiplier":model["multiplier"],"combatStateEqual":True,"actualReceipts":model["receipts"],"pageErrors":errors,"art":"mocked external portraits; no art changes"}
    finally:context.close()

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--chromium",required=True);p.add_argument("--base-path",default="");a=p.parse_args()
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=a.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}{a.base_path}/"
    try:
        with sync_playwright() as pl:
            b=pl.chromium.launch(executable_path=a.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            result=[check(b,url,fixture("kodo-v169-browser-fixture.mjs",*(["--golden"] if golden else [])),view) for golden,view in [(False,(1368,912)),(True,(1024,768))]]
            print(json.dumps({"chromium":b.version,"result":result},ensure_ascii=False,indent=2));b.close()
    finally:server.shutdown()
