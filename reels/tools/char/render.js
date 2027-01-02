const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),path=require('path'),fs=require('fs');
const a=process.argv.slice(2),shot=a[0]==='--shot',ids=a.filter(x=>x!=='--shot');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.resolve(__dirname,'t.html'));await p.evaluate(()=>Promise.all([document.fonts.load('40px J','가'),document.fonts.load('900 40px N','가')]));
for(const id of ids){const c=await p.evaluate(i=>({dur:SC[i].dur,ev:SC[i].ev}),id);
 if(shot){const n=6;for(let i=0;i<n;i++){await p.evaluate(([i,t])=>render(i,t),[id,i===n-1?c.dur-.15:.05+i*(c.dur-.3)/(n-1)]);await p.screenshot({path:`out/${id}-${i}.png`});}
  execFileSync('ffmpeg',['-v','error','-y','-i',`out/${id}-%d.png`,'-vf','scale=330:-1,tile=6x1','-frames:v','1',`out/${id}.jpg`]);continue;}
 execFileSync('python3',[path.join(__dirname,'audio.py'),String(c.dur),JSON.stringify(c.ev),`out/${id}.wav`,id]);
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-i',`out/${id}.wav`,'-c:v','libx264','-pix_fmt','yuv420p','-crf','19','-preset','medium','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',`out/${id}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<Math.round(c.dur*30);i++){await p.evaluate(([c,t])=>render(c,t),[id,i/30]);const s=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',x=>x?j(x):r()));console.log('ok',id,fs.statSync(`out/${id}.mp4`).size);}
await b.close()})()
