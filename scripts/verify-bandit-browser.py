"""Native actual Pages static export, selected duplicate and real hand gem play."""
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
Handler=shared["Handler"]
fixture=shared["fixture"]
open_case=shared["open_case"]
read_player=shared["read_player"]
select_board=shared["select_board"]

def check(browser,address,model,viewport,touch,quick):
    context,page,errors=open_case(browser,address,model,viewport,touch=touch)
    try:
        before=read_player(page,model)
        row=page.get_by_test_id("minion-activate-target")
        expect(row).to_have_count(3,timeout=15000)
        assert read_player(page,model)==before
        if quick:
            target=row.nth(1)
            expect(target).to_contain_text("弃掉")
            expect(target).to_contain_text("2. 尖利箭矢")
            target.click()
        else:
            select_board(page,model["source"],touch=touch)
            expect(page.get_by_test_id("selected-minion-activation-status")).to_have_attribute("data-state","ready")
            details=page.get_by_test_id("activate-selected-minion-target")
            expect(details).to_have_count(3)
            target=details.nth(1)
            expect(target).to_contain_text("弃掉")
            expect(target).to_contain_text("2. 尖利箭矢")
            assert read_player(page,model)==before
            (target.tap if touch else target.click)()
        expect(row).to_have_count(0)
        used=page.get_by_test_id("minion-activate").first
        expect(used).to_be_disabled()
        expect(used).to_contain_text("已发动")
        after=read_player(page,model)
        assert after["gold"]==10 and after["tavernSpellsCastThisTurn"]==before["tavernSpellsCastThisTurn"]
        assert [c["instanceId"] for c in after["hand"] if c["kind"]!="bloodGem"]==[model["first"],model["coin"]]
        assert len([c for c in after["hand"] if c["kind"]=="bloodGem"])==model["gems"]
        page.reload(wait_until="domcontentloaded");expect(used).to_be_disabled(timeout=15000)
        select_board(page,model["source"],touch=touch)
        expect(page.get_by_test_id("selected-minion-activation-status")).to_have_attribute("data-state","used")
        assert read_player(page,model)==after
        if touch:
            page.get_by_role("button",name="关闭详情面板").tap()
        gem=page.get_by_test_id("blood-gem-card-2")
        (gem.tap if touch else gem.click)()
        if touch:
            picker=page.get_by_test_id("compact-hand-card-target")
            expect(picker).to_have_count(1)
            expect(picker).to_contain_text("重伤的强盗")
            picker.tap()
        else:
            page.get_by_test_id("friendly-unit-0").click()
        page.wait_for_function("([key,n])=>JSON.parse(localStorage.getItem(key)).players[0].hand.length===n",arg=[model["key"],model["gems"]+1])
        final=read_player(page,model)
        assert [final["board"][0]["attack"]-after["board"][0]["attack"], final["board"][0]["health"]-after["board"][0]["health"]]==[3,4]
        assert final["gold"]==10 and not errors,errors
        return {"viewport":viewport,"touch":touch,"quickEntry":quick,"golden":model["gems"]==6,"gems":model["gems"],"discardedOnlySecond":True,"reloadUsed":True,"playedGemGain":[3,4],"gold":10,"pageErrors":errors}
    finally:context.close()
if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    models=[fixture("bandit-browser-fixture.mjs",*flags) for flags in [[],["--golden"]]]
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            result=[check(b,address,m,v,t,q) for m in models for v,t,q in [((1368,912),False,True),((1024,768),False,False),((390,844),True,False),((360,740),True,False)]]
            print(json.dumps(result,ensure_ascii=False,indent=2));b.close()
    finally:server.shutdown()
