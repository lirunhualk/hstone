"""Actual narrow mixed hand at ten cards; both extreme physical positions playable."""
import functools
import http.server
import json
import runpy
import threading
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

PROJECT=Path(__file__).resolve().parent.parent
shared=runpy.run_path(str(PROJECT/"scripts/verify-minion-detail-activation-browser.py"))
Handler,fixture,open_case,read_player,select_board=(shared[s] for s in ("Handler","fixture","open_case","read_player","select_board"))
def check(browser,address,model,viewport):
    context,page,errors=open_case(browser,address,model,viewport,touch=True)
    try:
        select_board(page,model["source"],touch=True)
        row=page.get_by_test_id("activate-selected-minion-target")
        expect(row).to_have_count(5)
        row.nth(1).tap()
        page.reload(wait_until="domcontentloaded")
        expect(page.get_by_test_id("minion-activate").first).to_be_disabled(timeout=15000)
        before=read_player(page,model)
        assert before["maxGold"]==12 and before["gold"]==10 and len(before["hand"])==10
        hand=page.get_by_test_id("hand-row")
        bounds=hand.bounding_box()
        min_width=999
        for button in hand.locator(":scope > button").all():
            box=button.bounding_box()
            assert box and box["width"]>=30 and box["x"]>=bounds["x"]-1 and box["x"]+box["width"]<=bounds["x"]+bounds["width"]+1,(bounds,box)
            min_width=min(min_width,box["width"])
        # Last card is not only visible: apply the exact gem to the source.
        last=before["hand"][-1]["instanceId"]
        page.get_by_test_id("blood-gem-card-9").tap()
        picker=page.get_by_test_id("compact-hand-card-target")
        expect(picker).to_have_count(1);picker.tap()
        page.wait_for_function("([k,id])=>!JSON.parse(localStorage.getItem(k)).players[0].hand.some(c=>c.instanceId===id)",arg=[model["key"],last])
        after=read_player(page,model)
        assert len(after["hand"])==9 and after["board"][0]["attack"]==before["board"][0]["attack"]+3 and after["board"][0]["health"]==before["board"][0]["health"]+4
        # The first coin remains a real, selectable physical card.
        page.get_by_test_id("tavern-spell-card-0").tap()
        page.get_by_test_id("cast-selected-tavern-spell").tap()
        page.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).players[0].gold===12",arg=model["key"])
        final=read_player(page,model)
        assert final["maxGold"]==12 and len(final["hand"])==8 and not errors,errors
        return {"viewport":viewport,"touch":True,"initialHand":10,"minimumWidth":min_width,"allInsideRow":True,"playedLastGem":True,"castFirstCoin":True,"pageErrors":errors}
    finally:
        context.close()

if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--chromium",required=True);args.add_argument("--base-path",default="")
    args=args.parse_args()
    model=fixture("coin-browser-fixture.mjs","--golden","--crowded")
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            print(json.dumps([check(browser,address,model,v) for v in [(390,844),(360,740)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:
        server.shutdown()
