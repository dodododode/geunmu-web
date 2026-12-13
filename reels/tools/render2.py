# 사용: python3 render2.py <comp.html> <출력폴더> <길이초> [<state.json>] [t1,t2,..(미리보기 시각)]
# comp.html 안의 setup()/update(t)를 부릅니다. 앱은 /app/ 에서, comp는 / 에서 서빙(포트 8766).
import asyncio, json, sys, os
from playwright.async_api import async_playwright
COMP,OUT,DUR=sys.argv[1],sys.argv[2],float(sys.argv[3]); FPS=30
SJ=sys.argv[4] if len(sys.argv)>4 and sys.argv[4] not in ('','-') else None
ONLY=[float(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None
S={"name":"민준","theme":"white","pat":"fire3","team":1,"aIdx":0,"aDate":"2026-12-10","events":[],"custom":[],"ovr":{},
   "cals":[{"id":"demo","name":"우리","theme":"white"}],"cal":{"id":"demo","name":"우리","theme":"white"},"view":"cal"}
if SJ: S.update(json.load(open(SJ)))
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--lang=ko-KR'])
    ctx=await b.new_context(viewport={'width':540,'height':960},device_scale_factor=2,timezone_id='Asia/Seoul',locale='ko-KR')
    pg=await ctx.new_page()
    async def block(r): await r.abort()
    await pg.route('**/cloud.js',block); await pg.route('**/*googleapis*/**',block); await pg.route('**/*gstatic*/**',block)
    await pg.add_init_script("if(location.pathname.startsWith('/app/')){localStorage.setItem('shiftcal1',%s);localStorage.setItem('gw_wn','2026-12-10');}"%json.dumps(json.dumps(S)))
    await pg.goto('http://127.0.0.1:8766/'+COMP); await pg.wait_for_timeout(1500)
    await pg.evaluate("setup()"); await pg.wait_for_timeout(500)
    ts=ONLY or [i/FPS for i in range(int(DUR*FPS))]
    for i,t in enumerate(ts):
      await pg.evaluate(f"update({t})")
      await pg.screenshot(path=f'{OUT}/t{t}.png' if ONLY else f'{OUT}/f{i:04d}.png')
    await b.close()
asyncio.run(main())
