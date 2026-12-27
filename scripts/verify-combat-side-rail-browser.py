"""Real narrow desktop playback/result controls with the battle report open.
Run --baseline on the deployed parent before applying the layout change.
Only synthetic browser storage; no personal save, research seeds, or network art.
"""
import argparse, functools, http.server, json, runpy, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect, TimeoutError as PlaywrightTimeout
PROJECT=Path(__file__).resolve().parent.parent
shared=runpy.run_path(str(PROJECT/"scripts/verify-minion-detail-activation-browser.py"))
Handler,fixture,open_case=(shared[n] for n in ("Handler","fixture","open_case"))
RESULT_IDS=("battle-result-step-back","battle-result-replay","continue-after-combat")
PLAYBACK_IDS=("battle-replay-restart","battle-step-back","battle-play-pause","battle-step-forward","skip-battle-animation","battle-playback-scrubber")
def saved(page,model):
    return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",model["key"])
def geometry(page,ids):
    return page.evaluate("""(ids)=>Object.fromEntries(ids.map(id=>{
      const el=document.querySelector('[data-testid="'+id+'"]');
      if(!el)return [id,null]; const r=el.getBoundingClientRect();
      const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return [id,{x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height),
        hit:!!hit&&el.contains(hit),owner:hit?.closest('[data-testid]')?.dataset.testid??null,
        sideRail:!!hit?.closest('.side-rail')}];
    }))""",list(ids))
def assert_clickable(g):
    assert all(i and i["width"]>0 and i["height"]>0 and i["hit"] for i in g.values()),g

def check(browser,address,model,viewport,touch=False,baseline=False):
    print(f"checking {viewport} touch={touch} losing={model['losing']} baseline={baseline}",file=sys.stderr,flush=True)
    context,page,errors=open_case(browser,address,model,viewport,touch)
    try:
        def press(loc,**kwargs): (loc.tap if touch else loc.click)(**kwargs)
        report=page.get_by_label("随从详情、侦察与战报")
        end=page.get_by_test_id("end-turn")
        expect(end).to_be_enabled(timeout=15000);press(end)
        result=page.get_by_test_id("continue-after-combat")
        expect(result).to_be_visible(timeout=30000)
        expect(report).to_have_attribute("data-open","true")
        assert saved(page,model)==model["combat"],"actual native combat differs"
        before=geometry(page,RESULT_IDS)
        if baseline:
            if viewport[0]==1024:
                assert before["continue-after-combat"]["sideRail"] and not before["continue-after-combat"]["hit"],before
                try: press(result,timeout=1800)
                except PlaywrightTimeout as e:
                    assert "intercepts pointer events" in str(e),str(e)
                else: raise AssertionError("reported obstruction was not reproduced")
                assert saved(page,model)==model["combat"],"blocked click mutated the game"
            else:
                assert_clickable(before)
                press(result)
                page.wait_for_function("([key,phase])=>JSON.parse(localStorage.getItem(key)).phase===phase",arg=[model["key"],model["next"]["phase"]])
                assert saved(page,model)==model["next"]
            assert not errors,errors
            return {"viewport":viewport,"result":before,"baseline":True,"obstructed":viewport[0]==1024}
        # The mobile drawer may be closed via its existing touch control. The
        # wide and narrow desktop fixes must work while the report stays open.
        desktop=viewport[0]>900
        if not desktop:
            close=page.get_by_role("button",name="关闭详情面板")
            expect(close).to_be_visible();press(close)
            expect(report).to_have_attribute("data-open","false")
        after=geometry(page,RESULT_IDS);assert_clickable(after)
        report_left=None
        if desktop:
            rect=report.bounding_box();assert rect
            report_left=rect["x"]
            assert all(i["x"]+i["width"]<=report_left+1 for i in after.values()),(report_left,after)
        if not model["losing"]:
            # Native replay, then pause, fit check, step, skip and continue.
            press(page.get_by_test_id("battle-result-replay"))
            play=page.get_by_test_id("battle-play-pause")
            expect(play).to_be_visible(timeout=15000)
            press(play)
            expect(play).to_have_attribute("aria-pressed","true",timeout=10000)
            controls=geometry(page,PLAYBACK_IDS);assert_clickable(controls)
            if desktop:
                expect(report).to_have_attribute("data-open","true")
                assert all(i["x"]+i["width"]<=report_left+1 for i in controls.values()),(report_left,controls)
            press(page.get_by_test_id("battle-step-forward"))
            # Skipping returns to the result without re-resolving combat.
            press(page.get_by_test_id("skip-battle-animation"))
            expect(result).to_be_visible(timeout=15000)
            if desktop:expect(report).to_have_attribute("data-open","true")
            assert saved(page,model)==model["combat"],"replay must not mutate native game"
            assert_clickable(geometry(page,RESULT_IDS))
        else:controls={}
        press(result)
        page.wait_for_function("([key,phase])=>JSON.parse(localStorage.getItem(key)).phase===phase",arg=[model["key"],model["next"]["phase"]])
        assert saved(page,model)==model["next"],"continue must match exact one native CONTINUE"
        assert not errors,errors
        return {"viewport":viewport,"touch":touch,"losing":model["losing"],"reportRemainedOpen":desktop,
                "result":after,"playback":controls,"reportLeft":report_left,"actualPointerContinue":True,"fullStateParity":True,"pageErrors":errors}
    finally:context.close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium");parser.add_argument("--base-path",default="")
    parser.add_argument("--baseline",action="store_true")
    args=parser.parse_args()
    win=fixture("combat-side-rail-browser-fixture.mjs")
    loss=fixture("combat-side-rail-browser-fixture.mjs","--loss")
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            url=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
            if args.baseline:
                results=[check(b,url,win,v,baseline=True) for v in [(1024,768),(1368,912)]]
            else:
                results=[check(b,url,win,v,touch) for v,touch in [((1368,912),False),((1281,800),False),((1280,800),False),((1100,768),False),((1024,768),False),((901,700),False),((900,768),False),((390,844),True),((360,740),True)]]
                results += [check(b,url,loss,v,t) for v,t in [((1024,768),False),((390,844),True)]]
            print(json.dumps(results,ensure_ascii=False,indent=2));b.close()
    finally:server.shutdown()
