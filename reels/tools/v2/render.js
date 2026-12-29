// 사용: node render.js videos.json [id...]  (--shot 은 미리보기 화면만)
// NODE_PATH=$(npm root -g) MUSIC=<dday-app>/promo/music/make_music.py node render.js videos.json [id...]  (python3 make.py 로 videos.json 생성, fonts-noto-cjk 필요)
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const all=JSON.parse(fs.readFileSync(process.argv[2]));const args=process.argv.slice(3);const shot=args.includes('--shot');const ids=args.filter(a=>a!=='--shot');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await p.goto('file://'+path.resolve('t.html'));await p.evaluate(()=>document.fonts.load('40px G'));
for(const c of all){if(ids.length&&!ids.includes(c.id))continue;
 if(shot){const ts=[0.05,c.dur*.35,c.dur-2.8,c.dur-.1];for(let i=0;i<ts.length;i++){await p.evaluate(([c,t])=>render(c,t),[c,ts[i]]);await p.waitForTimeout(60);await p.screenshot({path:`out/${c.id}-${i}.png`,scale:'css'});}
  execFileSync('ffmpeg',['-v','error','-y','-i',`out/${c.id}-%d.png`,'-vf','tile=4x1','-frames:v','1',`out/${c.id}-sheet.jpg`]);continue;}
 execFileSync('python3',[process.env.MUSIC,c.music||'bright',String(c.dur),'out/m.wav',String(c.seed||3)]);
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i','out/m.wav','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',`out/${c.id}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<Math.round(c.dur*30);i++){await p.evaluate(([c,t])=>render(c,t),[c,i/30]);const img=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(img))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',x=>x?j(new Error('ffmpeg')):r()));console.log('ok',c.id);}
await b.close();})();
