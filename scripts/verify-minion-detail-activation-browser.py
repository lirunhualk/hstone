"""Selected-minion Activate and passive enchantment UI, using real static output.
Build: PAGES_BASE_PATH=/hstone npm run build:pages
Run: python scripts/verify-minion-detail-activation-browser.py --chromium <path> --base-path /hstone
No user saves, browser accounts, research seeds or external images are accessed.
"""
import argparse
import copy
import functools
import http.server
import json
import subprocess
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

PROJECT = Path(__file__).resolve().parent.parent
IMAGE = b'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="#18a558"/></svg>'

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, base_path="", **kwargs):
        self.base_path = base_path
        super().__init__(*args, **kwargs)
    def translate_path(self, path):
        if self.base_path:
            if path == self.base_path:
                path = "/"
            elif path.startswith(self.base_path + "/"):
                path = path[len(self.base_path):]
            else:
                return str(PROJECT / "out" / "__missing_base_path__")
        return super().translate_path(path)
    def log_message(self, *_args):
        pass

def fixture(name, *args):
    return json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", "scripts/" + name, *args],
        cwd=PROJECT, text=True))

def open_case(browser, address, model, viewport, touch=False):
    context = browser.new_context(viewport={"width": viewport[0], "height": viewport[1]}, reduced_motion="reduce",
                                  has_touch=touch, is_mobile=touch)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://art.hearthstonejson.com/**", lambda route: route.fulfill(
        status=200, content_type="image/svg+xml", body=IMAGE))
    key = json.dumps(model["key"])
    data = json.dumps(json.dumps(model["game"], ensure_ascii=False))
    page.add_init_script(script=f"if(localStorage.getItem({key})===null)localStorage.setItem({key},{data});")
    page.goto(address, wait_until="domcontentloaded")
    return context, page, errors

def read_player(page, model):
    return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).players[0]", model["key"])

def source_card(page, model, identity):
    return next(c for c in read_player(page, model)["board"] if c["instanceId"] == identity)

def select_board(page, identity, touch=False):
    card = page.locator('[data-unit-instance-id="' + identity + '"][data-testid^="friendly-unit-"]')
    expect(card).to_be_visible(timeout=15000)
    (card.tap if touch else card.click)()
    expect(page.get_by_test_id("selected-minion-activation")).to_be_visible(timeout=10000)

def check_sovereign(browser, address, model, viewport, golden):
    context, page, errors = open_case(browser, address, model, viewport)
    try:
        action = page.get_by_test_id("activate-selected-minion")
        status = page.get_by_test_id("selected-minion-activation-status")
        growth = page.get_by_test_id("selected-minion-recurring-growth")
        row = page.get_by_test_id("minion-activate").first
        expect(row).to_be_enabled(timeout=15000)
        expect(page.get_by_test_id("selected-minion-activation")).to_have_count(0)
        select_board(page, model["sovereign"])
        expect(status).to_have_attribute("data-state", "ready")
        expect(action).to_be_enabled()
        expect(action).to_have_text("发动（2金）")
        expect(action).to_be_in_viewport()
        expect(page.get_by_test_id("selected-minion-activation-rearm")).to_contain_text("实际打出另一张龙牌")
        expect(growth).to_have_count(0)
        original = source_card(page, model, model["sovereign"])
        # Real keyboard input, not direct reducer or script dispatch.
        action.focus()
        action.press("Enter")
        expect(action).to_be_disabled()
        expect(status).to_have_attribute("data-state", "used")
        expect(row).to_contain_text("已发动")
        delta = 4 if golden else 2
        expect(growth).to_contain_text(f"+{delta}/+{delta}")
        expect(growth).to_contain_text("无需额外花金币")
        expect(growth).to_be_in_viewport()
        p = read_player(page, model)
        source = source_card(page, model, model["sovereign"])
        assert p["gold"] == 8
        assert source["attack"] == original["attack"] and source["health"] == original["health"]
        assert source["effectCounters"]["s15RecruitEndTurnGrowthAttack"] == delta
        page.reload(wait_until="domcontentloaded")
        expect(row).to_be_disabled(timeout=15000)
        select_board(page, model["sovereign"])
        expect(status).to_have_attribute("data-state", "used")
        expect(growth).to_contain_text(f"+{delta}/+{delta}")
        hand = page.locator('[data-unit-instance-id="' + model["dragon"] + '"][data-testid^="hand-card-"]')
        # The info drawer is an overlay, and the hand card may sit behind it.
        hand.click()
        expect(page.get_by_test_id("selected-minion-activation")).to_have_count(0)
        page.get_by_test_id("play-selected").click()
        expect(row).to_be_enabled(timeout=10000)
        select_board(page, model["sovereign"])
        expect(status).to_have_attribute("data-state", "ready")
        action.click()
        expect(status).to_have_attribute("data-state", "used")
        expect(growth).to_contain_text(f"+{delta*2}/+{delta*2}")
        final = read_player(page, model)
        assert final["gold"] == 6
        assert source_card(page, model, model["sovereign"])["effectCounters"]["s15RecruitEndTurnGrowthAttack"] == delta*2
        assert source_card(page, model, model["dragon"])["effectCounters"]["s15RecruitEndTurnGrowthAttack"] == delta
        # A non-Activate recipient shows only its automatic grant, never a pay button.
        page.locator('[data-unit-instance-id="' + model["dragon"] + '"][data-testid^="friendly-unit-"]').click()
        expect(page.get_by_test_id("selected-minion-activation")).to_have_count(0)
        expect(growth).to_contain_text(f"+{delta}/+{delta}")
        expect(growth).to_be_in_viewport()
        assert not errors, errors
        assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).contentVersion",model["key"])==model["game"]["contentVersion"]
        return {"viewport": viewport, "content_version":model["game"]["contentVersion"],"golden": golden, "keyboard": True, "gold": [8,6], "grants": [delta*2, delta],
                "unchanged_stats_on_activate": True, "reload": True, "dragon_play_rearms": True, "no_activation_on_recipient": True}
    finally:
        context.close()

def check_touch_sovereign(browser, address, model, viewport, golden):
    context, page, errors = open_case(browser, address, model, viewport, touch=True)
    try:
        action = page.get_by_test_id("activate-selected-minion")
        status = page.get_by_test_id("selected-minion-activation-status")
        growth = page.get_by_test_id("selected-minion-recurring-growth")
        row = page.get_by_test_id("minion-activate").first
        close = page.get_by_role("button", name="关闭详情面板")
        panel = page.get_by_label("随从详情、侦察与战报")
        delta = 4 if golden else 2
        expect(row).to_be_enabled(timeout=15000)
        assert page.evaluate("navigator.maxTouchPoints") > 0
        original = read_player(page, model)
        select_board(page, model["sovereign"], touch=True)
        expect(status).to_have_attribute("data-state", "ready")
        expect(action).to_be_in_viewport()
        expect(growth).to_have_count(0)
        assert read_player(page, model) == original, "inspection must not spend or mutate state"
        action.tap()
        expect(status).to_have_attribute("data-state", "used")
        expect(action).to_be_disabled()
        expect(growth).to_contain_text(f"+{delta}/+{delta}")
        assert read_player(page, model)["gold"] == 8
        page.reload(wait_until="domcontentloaded")
        expect(row).to_be_disabled(timeout=15000)
        select_board(page, model["sovereign"], touch=True)
        expect(status).to_have_attribute("data-state", "used")
        expect(growth).to_contain_text(f"+{delta}/+{delta}")
        assert read_player(page, model)["gold"] == 8
        # Portrait overlays cover much of the hand. Close explicitly before
        # selecting the dragon, rather than forcing a click through the drawer.
        expect(close).to_be_in_viewport()
        close.tap()
        expect(panel).to_have_attribute("data-open", "false")
        hand = page.locator('[data-unit-instance-id="' + model["dragon"] + '"][data-testid^="hand-card-"]')
        expect(hand).to_be_visible()
        hand.tap()
        play = page.get_by_test_id("play-selected")
        expect(play).to_be_enabled()
        play.tap()
        expect(row).to_be_enabled(timeout=10000)
        expect(panel).to_have_attribute("data-open", "false")
        select_board(page, model["sovereign"], touch=True)
        expect(status).to_have_attribute("data-state", "ready")
        assert read_player(page, model)["gold"] == 8
        action.tap()
        expect(status).to_have_attribute("data-state", "used")
        expect(growth).to_contain_text(f"+{delta*2}/+{delta*2}")
        assert read_player(page, model)["gold"] == 6
        assert source_card(page, model, model["dragon"])["effectCounters"]["s15RecruitEndTurnGrowthAttack"] == delta
        close.tap()
        expect(panel).to_have_attribute("data-open", "false")
        page.locator('[data-unit-instance-id="' + model["dragon"] + '"][data-testid^="friendly-unit-"]').tap()
        expect(growth).to_contain_text(f"+{delta}/+{delta}")
        expect(page.get_by_test_id("selected-minion-activation")).to_have_count(0)
        assert read_player(page, model)["gold"] == 6
        assert not errors, errors
        return {"viewport": viewport, "touch": True, "golden": golden, "inspection_no_spend": True,
                "gold": [10, 8, 8, 6], "reload": True, "dragon_play_rearms": True,
                "no_activation_on_recipient": True}
    finally:
        context.close()

def check_blocker(browser,address,model,viewport,source,state):
    context,page,errors=open_case(browser,address,model,viewport)
    try:
        row=page.get_by_test_id("minion-activate").first
        expect(row).to_be_disabled(timeout=15000)
        select_board(page,model[source])
        expect(page.get_by_test_id("selected-minion-activation-status")).to_have_attribute("data-state",state)
        if state=="poor":
            expect(page.get_by_test_id("activate-selected-minion")).to_be_disabled()
            expect(row).to_contain_text("金币不足")
        else:
            expect(page.get_by_test_id("activate-selected-minion-target")).to_have_count(0)
            expect(row).to_contain_text("无可用目标")
        assert read_player(page,model)["gold"]==model["game"]["players"][0]["gold"]
        assert not errors,errors
        return {"viewport":viewport,"status":state,"no_spend":True}
    finally:context.close()

def check_target(browser,address,model,viewport):
    context,page,errors=open_case(browser,address,model,viewport)
    try:
        expect(page.get_by_test_id("minion-activate-target")).to_have_count(2,timeout=15000)
        select_board(page,model["engineer"])
        targets=page.get_by_test_id("activate-selected-minion-target")
        expect(targets).to_have_count(2)
        target=targets.filter(has_text="暮光截击飞龙")
        expect(target).to_be_enabled()
        target.click()
        expect(page.get_by_test_id("selected-minion-activation-status")).to_have_attribute("data-state","used")
        p=read_player(page,model)
        assert p["gold"]==9
        assert len(p["hand"])==1 and p["hand"][0]["definitionId"] in ("BG34_634t","BG34_635t","BG34_636t","BG34_637t","BG34_638t")
        assert source_card(page,model,model["engineer"])["effectCounters"]["s15ActivationUsedRound"]==10
        assert not errors,errors
        return {"viewport":viewport,"targeted":True,"legal_targets":2,"generated":p["hand"][0]["definitionId"],"gold_after":9}
    finally:context.close()

def check_destroy(browser,address,model,viewport):
    context,page,errors=open_case(browser,address,model,viewport)
    try:
        expect(page.get_by_test_id("minion-activate-target")).to_have_count(2,timeout=15000)
        index_before=next(i for i,c in enumerate(read_player(page,model)["board"]) if c["instanceId"]==model["skulker"])
        assert index_before==3
        select_board(page,model["skulker"])
        targets=page.get_by_test_id("activate-selected-minion-target")
        expect(targets).to_have_count(2)
        target=targets.filter(has_text="雷鸣憎恶")
        expect(target).to_contain_text("消灭")
        expect(target).to_contain_text("0金")
        expect(target).to_be_enabled()
        target.click()
        expect(page.get_by_test_id("selected-minion-activation-status")).to_have_attribute("data-state","used")
        expect(page.get_by_test_id("selected-minion-activation").locator("h3")).to_contain_text("墓地潜伏者")
        p=read_player(page,model)
        assert p["gold"]==4
        assert not any(c["instanceId"]==model["abomination"] for c in p["board"])
        assert source_card(page,model,model["skulker"])["effectCounters"]["s15ActivationUsedRound"]==10
        index_after=next(i for i,c in enumerate(p["board"]) if c["instanceId"]==model["skulker"])
        assert index_after==2
        assert not errors,errors
        return {"viewport":viewport,"targeted_destroy":True,"gold_after":4,"source_index":[index_before,index_after],"same_source_selected":True}
    finally:context.close()

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--chromium",default="/usr/bin/chromium")
    parser.add_argument("--base-path",default="")
    args=parser.parse_args()
    normal=fixture("activation-browser-fixture.mjs")
    golden=fixture("activation-browser-fixture.mjs","--golden")
    old=fixture("activation-browser-fixture.mjs","--v142")
    poor=copy.deepcopy(normal)
    poor["game"]["players"][0]["gold"]=1
    engineer=fixture("engineer-browser-fixture.mjs")
    none=fixture("engineer-browser-fixture.mjs","--no-target")
    skulker=fixture("skulker-browser-fixture.mjs","--source-last")
    handler=functools.partial(Handler,directory=str(PROJECT/"out"),base_path=args.base_path)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    address=f"http://127.0.0.1:{server.server_port}{args.base_path}/"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=args.chromium,headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
            results=[]
            for vp in [(1368,912),(1024,768)]:
                results.extend([check_sovereign(browser,address,normal,vp,False),
                    check_sovereign(browser,address,golden,vp,True),
                    check_sovereign(browser,address,old,vp,False),
                    check_blocker(browser,address,poor,vp,"sovereign","poor"),
                    check_blocker(browser,address,none,vp,"engineer","no-target"),
                    check_target(browser,address,engineer,vp),
                    check_destroy(browser,address,skulker,vp)])
            for vp in [(390,844),(360,740)]:
                results.extend([check_touch_sovereign(browser,address,normal,vp,False),
                                check_touch_sovereign(browser,address,golden,vp,True)])
            print(json.dumps(results,ensure_ascii=False,indent=2))
            browser.close()
    finally:server.shutdown()
