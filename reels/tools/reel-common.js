// 릴스 공통 도우미. 각 comp 파일이 SEG, CAPS, STATES, RINGS, TAPS, END, COVER_OUT, PHONE 등을 정합니다.
const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lin=(t,a,b)=>cl((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3);
const SC=.9385;
const W=()=>$('app')&&$('app').contentWindow;
function rectOf(el){const r=el.getBoundingClientRect();return {x:r.left*SC,y:r.top*SC,w:r.width*SC,h:r.height*SC};}
function rectIn(el){const a=el.getBoundingClientRect(),b=$('scr').getBoundingClientRect();return {x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height};}
function cellRect(d){let r=null;W().document.querySelectorAll('#cal .cell').forEach(c=>{const n=c.querySelector('.n');if(n&&n.textContent==d)r=rectOf(c);});return r;}
function R(sel){const e=W().document.querySelector(sel);return e?rectOf(e):null;}
function place(el,r,pad=3){el.style.left=(r.x-pad)+'px';el.style.top=(r.y-pad)+'px';el.style.width=(r.w+pad*2)+'px';el.style.height=(r.h+pad*2)+'px';}
let capNow='';function cap(h){if(capNow!==h){$('cap').innerHTML=h;capNow=h;}}
function prog(t,SEG){document.querySelectorAll('#prog b').forEach((b,i)=>{b.style.width=(lin(t,SEG[i][0],SEG[i][1])*100)+'%';});}
function popIn(el,t,a){const k=eo(lin(t,a,a+.3));el.style.opacity=k;el.style.transform='translateY('+(14*(1-k))+'px) scale('+(.94+.06*k)+')';}
function cover(t,out){
  $('cover').style.opacity=1-lin(t,out-.3,out+.1);
  const h1=eo(lin(t,0,.5));$('cover').querySelector('h1').style.transform='translateY('+(20*(1-h1))+'px)';
  const ic=$('icon');if(ic){const hp=lin(t,.3,.9),sp=hp<1?(1+Math.sin(hp*Math.PI)*.12)*eo(hp):1;ic.style.opacity=cl(hp*3);ic.style.transform='scale('+sp+')';}
}
function captions(t,CAPS,a,b){let c='';CAPS.forEach(([x,h])=>{if(t>=x)c=h;});if(t<a||t>=b)c='';cap(c);
  let ca=Math.min(lin(t,a,a+.3),1-lin(t,b-.2,b));CAPS.forEach(([x])=>{if(x>a+.1)ca*=Math.min(1,Math.abs(t-x)*6);});$('cap').style.opacity=ca;}
function phone(t,a,b){const pin=eo(lin(t,a,a+.5)),pout=lin(t,b-.4,b);$('phone').style.opacity=Math.min(pin,1-pout);$('phone').style.transform='translateY('+(70*(1-pin))+'px)';}
function rings(el,list,t){el.style.opacity=0;for(const [a,b,f] of list){if(t>=a&&t<b){const r=f();if(r){const k=lin(t,a,a+.25),out=1-lin(t,b-.15,b);place(el,r);el.style.opacity=Math.min(k,out);el.style.transform='scale('+(1.1-.1*eo(k))+')';}}}}
function taps(t,list){const tp=$('tap');tp.style.opacity=0;for(const [a,f] of list){if(t>=a-.12&&t<a+.25){const r=f();if(r){const k=lin(t,a-.12,a+.25);tp.style.left=(r.x+r.w/2)+'px';tp.style.top=(r.y+r.h/2)+'px';tp.style.opacity=Math.sin(k*Math.PI);tp.style.transform='scale('+(1.3-.5*k)+')';}}}}
function sheetSlide(t,st){const d=W().document,inEl=d.querySelector('#sheet .in');if(!inEl)return;const k=st&&st[2]?eo(lin(t,st[0],st[0]+.3)):1;inEl.style.transform='translateY('+(100*(1-k))+'%)';d.getElementById('sheet').style.opacity=st&&st[2]?cl(lin(t,st[0],st[0]+.2)):1;}
function endCard(t,a){const e=eo(lin(t,a,a+.5));$('end').style.opacity=e;$('end').querySelector('img').style.transform='scale('+(.8+.2*e)+')';
  const h=$('end').querySelector('h2');h.style.transform='translateY('+(18*(1-eo(lin(t,a+.2,a+.7))))+'px)';h.style.opacity=lin(t,a+.2,a+.6);$('end').querySelector('p').style.opacity=lin(t,a+.6,a+1);
  const sd=document.querySelector('#end .send');if(sd){const k=eo(lin(t,a+1.0,a+1.4));sd.style.opacity=k;sd.style.transform='translateX(-50%) translateY('+(14*(1-k))+'px) scale('+(.94+.06*k)+')';}}
function appSetup(others){const w=W(),d=w.document;const cb=d.getElementById('cloudBar');if(cb)cb.remove();
  const st=d.createElement('style');st.textContent='*{transition:none!important;animation:none!important}';d.head.appendChild(st);
  w.eval("calData('demo').others="+JSON.stringify(others||[])+";renderAll();");}
