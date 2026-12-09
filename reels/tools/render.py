import asyncio, json, sys, os
from playwright.async_api import async_playwright
OUT=sys.argv[1]; FPS=30; DUR=16.2
ONLY=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
S={"name":"민준","theme":"white","pat":"fire3","team":1,"aIdx":0,"aDate":"2026-12-10","events":[],"custom":[],"ovr":{},
   "cals":[{"id":"demo","name":"우리","theme":"xmas"}],"cal":{"id":"demo","name":"우리","theme":"xmas"},"view":"cal"}
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx=await b.new_context(viewport={'width':540,'height':960},device_scale_factor=2,timezone_id='Asia/Seoul',locale='ko-KR')
    pg=await ctx.new_page()
    async def block(r): await r.abort()
    await pg.route('**/cloud.js',block); await pg.route('**/*googleapis*/**',block); await pg.route('**/*gstatic*/**',block)
    await pg.add_init_script("if(location.pathname.startsWith('/app/')){localStorage.setItem('shiftcal1',%s);localStorage.setItem('gw_wn','2026-12-10');}"%json.dumps(json.dumps(S)))
    await pg.goto('http://127.0.0.1:8766/comp.html'); await pg.wait_for_timeout(1500)
    fr=pg.frame_locator('#app')
    app=[f for f in pg.frames if f.url.endswith('/app/index.html')][0]
    await app.evaluate("""()=>{document.getElementById('cloudBar').remove();const st=document.createElement('style');st.textContent='*{transition:none!important;animation:none!important}';document.head.appendChild(st);
      calData('demo').others=[{name:'지은',pat:'fire3',team:1,aIdx:1,aDate:'2026-12-10',custom:[],ovr:{}}];renderAll();}""")
    await pg.wait_for_timeout(400)
    await pg.evaluate("prep()")
    ts=ONLY or [i/FPS for i in range(int(DUR*FPS))]
    for i,t in enumerate(ts):
      await pg.evaluate(f"update({t})")
      await pg.screenshot(path=f'{OUT}/f{i:04d}.png' if not ONLY else f'{OUT}/t{t}.png')
    await b.close()
asyncio.run(main())
