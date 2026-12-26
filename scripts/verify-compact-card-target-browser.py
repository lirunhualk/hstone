"""Actual static Pages output. Before fix --baseline records covered native
targets (no force clicks); after fix tests real mouse/touch and reducer parity.
No user saves, benchmark seeds, or external card art are accessed."""
import argparse
import functools
import http.server
import json
import runpy
import re
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect, TimeoutError as PlaywrightTimeout

PROJECT = Path(__file__).resolve().parent.parent
shared = runpy.run_path(str(PROJECT / "scripts/verify-minion-detail-activation-browser.py"))
Handler = shared["Handler"]
fixture = shared["fixture"]
open_case = shared["open_case"]
read_player = shared["read_player"]
KINDS = ("gem", "spellcraft", "generated", "magnetic", "sirens", "no-target", "magnetic-none")

def source_locator(page, model):
    p = model["game"]["players"][0]
    i = next(i for i,c in enumerate(p["hand"]) if c["instanceId"] == model["source"])
    kind = p["hand"][i]["kind"]
    prefix = {"minion":"hand-card","bloodGem":"blood-gem-card","spellcraft":"spellcraft-card"}[kind]
    return page.get_by_test_id(f"{prefix}-{i}")

def target_locator(page, model):
    prefix = "friendly-unit-" if model["zone"] == "board" else "shop-card-"
    return page.locator(f'[data-testid^="{prefix}"][data-unit-instance-id="{model["target"]}"]')

def expected_target_attr(model):
    return {"gem":"data-blood-gem-target","magnetic":"data-magnetic-target"}.get(model["kind"], "data-tavern-spell-target")

def compare_player(actual, expected):
    # The native reducer has authoritative physical IDs, all card attributes,
    # resources, and attachment state. No approximate visual-only assertion.
    for field in ("board","shop","hand","gold","bloodGemAttack","bloodGemHealth"):
        assert actual[field] == expected[field], (field, actual[field], expected[field])

def check(browser, address, model, viewport, touch, baseline=False):
    context, page, errors = open_case(browser,address,model,viewport,touch=touch)
    try:
        source = source_locator(page, model)
        expect(source).to_be_visible(timeout=15000)
        before = read_player(page,model)
        panel = page.get_by_label("随从详情、侦察与战报")
        (source.tap if touch else source.click)()
        expect(panel).to_have_attribute("data-open","true")
        assert read_player(page,model) == before, "inspection must not spend or change state"
        controls = page.get_by_test_id("compact-hand-card-target")
        if not model["target"]:
            expect(controls).to_have_count(0)
            hint = page.get_by_test_id("magnetic-selection-hint" if model["kind"]=="magnetic-none" else "spellcraft-selection-hint")
            expect(hint).to_contain_text("没有")
            assert read_player(page,model) == before
            normal_play = model["expectedNormal"] is not None
            if normal_play:
                play=page.get_by_test_id("play-selected")
                expect(play).to_be_enabled()
                (play.tap if touch else play.click)()
                page.wait_for_function("([key,id])=>JSON.parse(localStorage.getItem(key)).players[0].board.some(c=>c.instanceId===id)",arg=[model["key"],model["source"]])
                compare_player(read_player(page,model),model["expectedNormal"])
                page.reload(wait_until="domcontentloaded")
                expect(page.locator('[data-testid^="friendly-unit-"]').first).to_be_visible(timeout=15000)
                compare_player(read_player(page,model),model["expectedNormal"])
            assert not errors, errors
            return {"kind":model["kind"],"viewport":viewport,"touch":touch,"noLegalTarget":True,"noSpend":True,"normalPlayParity":normal_play}
        native = target_locator(page, model)
        expect(native).to_have_attribute(expected_target_attr(model),"true")
        if baseline:
            # A blocked click must actually be intercepted by the detail panel,
            # not fail because of an invalid target, stale fixture, or timeout.
            try:
                native.tap(timeout=2500)
            except PlaywrightTimeout as err:
                detail = str(err)
                assert "intercepts pointer events" in detail and "side-rail" in detail, detail
                assert read_player(page,model)==before
                assert not errors, errors
                return {"kind":model["kind"],"viewport":viewport,"covered":True,"legal":True,"noSpend":True}
            compare_player(read_player(page,model),model["expected"])
            return {"kind":model["kind"],"viewport":viewport,"covered":False,"legal":True}
        if touch:
            expect(controls).to_have_count(len(model["legal"]))
            assert set(controls.evaluate_all("(els)=>els.map(e=>e.dataset.targetInstanceId)"))==set(model["legal"])
            target=controls.and_(page.locator(f'[data-target-instance-id="{model["target"]}"]'))
            expect(target).to_have_text(re.compile("战场" if model["zone"]=="board" else "酒馆"))
            expect(target).to_be_enabled()
            expect(target).to_be_in_viewport()
            assert target.bounding_box()["height"]>=44
            target.tap()
        else:
            expect(page.get_by_test_id("compact-hand-card-targets")).to_be_hidden()
            native.click()
        page.wait_for_function("([key,id])=>!JSON.parse(localStorage.getItem(key)).players[0].hand.some(c=>c.instanceId===id)",arg=[model["key"],model["source"]])
        expect(page.get_by_test_id("skip-spell-cast-presentation")).to_be_hidden(timeout=15000)
        compare_player(read_player(page,model),model["expected"])
        page.reload(wait_until="domcontentloaded")
        expect(page.locator('[data-testid^="friendly-unit-"]').first).to_be_visible(timeout=15000)
        compare_player(read_player(page,model),model["expected"])
        assert not errors,errors
        return {"kind":model["kind"],"viewport":viewport,"touch":touch,"legalTargetCount":len(model["legal"]),
                "nativeReducerParity":True,"reloadParity":True,"inspectionNoSpend":True,"pageErrors":errors}
    finally:
        context.close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium")
    parser.add_argument("--base-path",default="")
    parser.add_argument("--baseline",action="store_true")
    args=parser.parse_args()
    models=[fixture("compact-card-target-browser-fixture.mjs",kind) for kind in KINDS]
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            if args.baseline:
                results=[check(browser,address,m,(390,844),True,True) for m in models if m["target"] and m["kind"]!="generated"]
            else:
                results=[check(browser,address,m,v,touch) for m in models for v,touch in
                         [((1368,912),False),((1024,768),False),((390,844),True),((360,740),True)]]
            print(json.dumps(results,ensure_ascii=False,indent=2))
            browser.close()
    finally:
        server.shutdown()
