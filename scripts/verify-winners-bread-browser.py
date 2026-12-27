"""Actual browser casting to board/Tavern and turn-bound conditional payout."""
import argparse, functools, http.server, json, runpy, threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
PROJECT=Path(__file__).resolve().parent.parent
shared=runpy.run_path(str(PROJECT/"scripts/verify-minion-detail-activation-browser.py"))
Handler,fixture,open_case,read_player=(shared[s] for s in ("Handler","fixture","open_case","read_player"))

def check(browser,address,model,viewport,touch):
    print(f"checking {model['zone']} {viewport} touch={touch}",file=__import__("sys").stderr,flush=True)
    context,page,errors=open_case(browser,address,model,viewport,touch)
    try:
        def press(locator): (locator.tap if touch else locator.click)()
        def card(owner): return next(c for c in owner[model["zone"]] if c["instanceId"]==model["target"])
        prefix="friendly-unit-" if model["zone"]=="board" else "shop-card-"
        target=page.locator(f'[data-testid^="{prefix}"][data-unit-instance-id="{model["target"]}"]')
        held=page.get_by_test_id("tavern-spell-card-0")
        expect(held).to_be_visible(timeout=15000);expect(held).to_contain_text("赢家的面包")
        before=read_player(page,model)
        press(held)
        expect(target).to_have_attribute("data-tavern-spell-target","true")
        assert read_player(page,model)==before
        if touch:
            targets=page.get_by_test_id("compact-tavern-spell-target")
            expect(targets).to_have_count(len(model["legal"]))
            assert set(targets.evaluate_all("(els)=>els.map(e=>e.dataset.targetInstanceId)"))==set(model["legal"])
            control=targets.and_(page.locator(f'[data-target-instance-id="{model["target"]}"]'))
            expect(control).to_be_in_viewport()
            expect(control).to_be_enabled();press(control)
        else: press(target)
        page.wait_for_function("([key,id])=>!JSON.parse(localStorage.getItem(key)).players[0].hand.some(c=>c.instanceId===id)",arg=[model["key"],model["source"]])
        expect(page.get_by_test_id("skip-spell-cast-presentation")).to_be_hidden(timeout=15000)
        intermediate=read_player(page,model)
        assert intermediate==model["afterCast"],"native cast parity"
        assert [card(intermediate)["attack"]-card(before)["attack"],card(intermediate)["health"]-card(before)["health"]]==[2,3]
        page.reload(wait_until="domcontentloaded")
        expect(target).to_be_visible(timeout=15000)
        expect(target).to_have_attribute("aria-label",__import__("re").compile(r"下回合开始时获得\+4/\+6"))
        assert read_player(page,model)==intermediate,"pending marker reload"
        # Only the actual battle result and continue action can settle the effect.
        press(page.get_by_test_id("end-turn"))
        expect(page.get_by_test_id("continue-after-combat")).to_be_visible(timeout=30000)
        close=page.get_by_role("button",name="关闭详情面板")
        if close.is_visible(): press(close)
        continued=page.get_by_test_id("continue-after-combat")
        if not touch and viewport[0]<=1024:
            continued.focus();continued.press("Enter")
        else: press(continued)
        page.wait_for_function("(key)=>JSON.parse(localStorage.getItem(key)).phase==='recruit'&&JSON.parse(localStorage.getItem(key)).round===9",arg=model["key"])
        expect(target).to_be_visible(timeout=15000)
        final=read_player(page,model)
        assert final==model["afterNext"],"native turn-start parity"
        assert [card(final)["attack"]-card(intermediate)["attack"],card(final)["health"]-card(intermediate)["health"]]==[4,6]
        expect(target).not_to_have_attribute("aria-label",__import__("re").compile(r"下回合开始时获得\+4/\+6"))
        page.reload(wait_until="domcontentloaded");expect(target).to_be_visible(timeout=15000)
        reloaded=read_player(page,model)
        assert reloaded==model["afterReload"],"settled native save-normalization parity"
        assert [card(reloaded)["attack"],card(reloaded)["health"]]==[card(final)["attack"],card(final)["health"]]
        assert not errors,errors
        return {"zone":model["zone"],"viewport":viewport,"touch":touch,"initial":[2,3],"winStart":[4,6],"legalTargets":len(model["legal"]),"pendingAndSettledReload":True,"fullPlayerParity":True,"continueInput":"keyboard" if not touch and viewport[0]<=1024 else "pointer","pageErrors":errors}
    finally:context.close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    models=[fixture("winners-bread-browser-fixture.mjs",*opts) for opts in [[],["--shop"]]]
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
            print(json.dumps([check(browser,address,m,v,t) for m in models for v,t in [((1368,912),False),((1024,768),False),((390,844),True)]],ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
