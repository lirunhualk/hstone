"""Native Corrupted Coin selection and mutually exclusive settlements via real Pages UI."""
import argparse
import functools
import http.server
import json
import runpy
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

PROJECT=Path(__file__).resolve().parent.parent
shared=runpy.run_path(str(PROJECT/"scripts/verify-minion-detail-activation-browser.py"))
Handler,fixture,open_case,read_player,select_board=(shared[s] for s in ("Handler","fixture","open_case","read_player","select_board"))

def check(browser,address,model,viewport,touch):
    context,page,errors=open_case(browser,address,model,viewport,touch=touch)
    try:
        before=read_player(page,model)
        row=page.get_by_test_id("minion-activate-target")
        expect(row).to_have_count(2,timeout=15000)
        select_board(page,model["source"],touch=touch)
        detail=page.get_by_test_id("activate-selected-minion-target")
        expect(detail).to_have_count(2)
        target=detail.nth(1)
        expect(target).to_contain_text("2. 腐蚀的铸币")
        expect(target).to_contain_text("弃掉")
        assert read_player(page,model)==before
        (target.tap if touch else target.click)()
        expect(row).to_have_count(0)
        used=page.get_by_test_id("minion-activate").first
        expect(used).to_be_disabled()
        after=read_player(page,model)
        assert after["gold"]==10 and after["maxGold"]==12
        assert after["tavernSpellsCastThisTurn"]==before["tavernSpellsCastThisTurn"]
        assert [c["instanceId"] for c in after["hand"] if c["kind"]!="bloodGem"]==[model["first"]]
        assert sum(c["kind"]=="bloodGem" for c in after["hand"])==model["gems"]
        page.reload(wait_until="domcontentloaded");expect(used).to_be_disabled(timeout=15000)
        assert read_player(page,model)==after
        # Mixed physical cards must stay within the actual row, including
        # the first coin beside six fixed-minimum gem cards on a narrow screen.
        bounds=page.get_by_test_id("hand-row").bounding_box()
        for button in page.get_by_test_id("hand-row").locator(":scope > button").all():
            box=button.bounding_box()
            assert box and box["width"]>=44,box
            assert box["x"]>=bounds["x"]-1 and box["x"]+box["width"]<=bounds["x"]+bounds["width"]+1,(bounds,box)
        coin=page.get_by_test_id("tavern-spell-card-0")
        expect(coin).to_contain_text("腐蚀的铸币")
        (coin.tap if touch else coin.click)()
        cast=page.get_by_test_id("cast-selected-tavern-spell")
        expect(cast).to_be_enabled(timeout=10000)
        (cast.tap if touch else cast.click)()
        page.wait_for_function("([k])=>JSON.parse(localStorage.getItem(k)).players[0].gold===12",arg=[model["key"]])
        final=read_player(page,model)
        assert final["maxGold"]==12 and final["tavernSpellsCastThisTurn"]==before["tavernSpellsCastThisTurn"]+1
        assert all(c["kind"]=="bloodGem" for c in final["hand"]) and len(final["hand"])==model["gems"]
        assert not errors,errors
        return {"viewport":viewport,"touch":touch,"golden":model["gems"]==6,"discardedOnlySecond":True,
                "discardMaxGoldGain":2,"discardCurrentGoldGain":0,"discardGems":model["gems"],"reloadExact":True,
                "castCurrentGoldGain":2,"castMaxGoldGain":0,"pageErrors":errors}
    finally:
        context.close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium")
    parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    models=[fixture("coin-browser-fixture.mjs",*flags) for flags in [[],["--golden"]]]
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            result=[check(b,address,m,v,t) for m in models for v,t in [((1368,912),False),((390,844),True),((360,740),True)]]
            print(json.dumps(result,ensure_ascii=False,indent=2))
            b.close()
    finally:
        server.shutdown()
