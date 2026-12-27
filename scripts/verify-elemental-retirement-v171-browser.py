"""Isolated browser restore old normal/golden + frozen card, start actual new v171."""
import argparse,functools,http.server,json,runpy,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
PROJECT=Path(__file__).resolve().parent.parent
shared=runpy.run_path(str(PROJECT/'scripts/verify-minion-detail-activation-browser.py'))
Handler,fixture,open_case,IMAGE=(shared[k] for k in ('Handler','fixture','open_case','IMAGE'))
def run(browser,url,model,viewport):
    context,page,errors=open_case(browser,url,model,viewport)
    try:
        source=page.locator('[data-unit-instance-id="'+model['source']+'"][data-testid^="friendly-unit-"]')
        expect(source).to_be_visible(timeout=15000)
        source.click();expect(page.get_by_text('邪能元素',exact=False).first).to_be_visible()
        expect(page.get_by_test_id('freeze-shop')).to_be_visible()
        saved=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',model['key']);assert saved['contentVersion']==model['oldVersion'];assert saved['players'][0]['frozen']
        assert any(c['instanceId']==model['source'] and c['golden'] and c['definitionId']=='BG25_041' for c in saved['players'][0]['board'])
        assert any(c['instanceId']==model['frozen'] and c['definitionId']=='BG26_162' for c in saved['players'][0]['shop'])
        page.reload(wait_until='domcontentloaded');expect(source).to_be_visible(timeout=15000)
        assert page.evaluate('(key)=>JSON.parse(localStorage.getItem(key)).contentVersion',model['key'])==model['oldVersion']
        assert not errors,errors
    finally:context.close()
    fresh=browser.new_context(viewport={'width':viewport[0],'height':viewport[1]},reduced_motion='reduce');page=fresh.new_page();new_errors=[];page.on('pageerror',lambda e:new_errors.append(str(e)));page.route('https://art.hearthstonejson.com/**',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body=IMAGE))
    try:
        page.goto(url,wait_until='domcontentloaded');expect(page.get_by_text('S15渐进卡池 v171',exact=False).first).to_be_visible(timeout=15000)
        page.get_by_test_id('start-game').click();page.wait_for_function('(key)=>localStorage.getItem(key)!==null',arg=model['key'],timeout=15000)
        saved=page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',model['key']);assert saved['contentVersion']==model['newVersion'];assert all(id not in saved['pool'] for id in model['retired']);assert not new_errors,new_errors
        return {'viewport':viewport,'oldVersion':model['oldVersion'],'oldGoldenAndFrozenRestored':True,'oldReloadVersionPreserved':True,'nativeStartVersion':saved['contentVersion'],'retiredPoolAbsent':len(model['retired']),'pageErrors':errors+new_errors,'art':'mocked external portraits; no art changes'}
    finally:fresh.close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--chromium',required=True);p.add_argument('--base-path',default='');a=p.parse_args();handler=functools.partial(Handler,directory=str(PROJECT/'out'),base_path=a.base_path);server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler);threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}{a.base_path}/'
    try:
        with sync_playwright() as pl:
            b=pl.chromium.launch(executable_path=a.chromium,headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);model=fixture('elemental-retirement-v171-browser-fixture.mjs');result=[run(b,url,model,v) for v in [(1368,912),(1024,768)]];print(json.dumps({'chromium':b.version,'result':result},ensure_ascii=False,indent=2));b.close()
    finally:server.shutdown()
