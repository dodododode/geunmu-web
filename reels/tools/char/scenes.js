// 1) 야간 끝난 애인 옆에서
SC.c0103={dur:7.6,tag:'애인 근무, 내 달력에서 보기',ev:[[1.7,'crunch'],[2.9,'boing'],[5.0,'pop']],f(t,d){
 const freeze=t>1.75&&t<4.3, step=t<1.7?S(t*9)*8:0, woke=t>2.9&&t<4.4;
 const chx=300, tip=t<1.7;
 const owl=`<g transform="translate(0 ${S(t*1.6)*6})">`+chara('owl',{x:690,y:1520,s:1.02,mask:!woke,eye:'f',eyeR:'f',rot:5,noshadow:1,look:-1,brow:woke?1:0})+`</g>`;
 const snack=t>1.2&&t<4.3?`<g transform="translate(178 -96) rotate(${freeze?0:S(t*30)*6})"><path d="M-50 -70h100l-8 130h-84Z" fill="#ef5b52"/><path d="M-50 -70l10 -14 14 14 14 -14 12 14 14 -14 14 14 12 -14 10 14" fill="#ffd34d"/><text x=0 y=10 text-anchor=middle font-size=36 fill="#fff">칩</text></g>`:'';
 const c=chara('chick',{x:chx,y:1420+step,s:.98,eye:t>4.5?'h':freeze?'w':blink(t),look:1,wr:t>1.2&&t<4.3?58:t>4.4?60:10,wl:8,sq:freeze?-.05:0,sweat:freeze?pr(t,2,2):0,extra:snack,noshadow:1,rot:t>4.5?6:0});
 return cam(BG.bedDay(t)+bed(t,{mid:pil(690,1090)+pil(300,1090)+c+owl,b:0})+(woke?'':zzz(800,1090,t,'#5a70ba')),1+.05*pr(t,2.7,.3)*(t<4.4?1:0)+t*.006,690,1250)
 +(t>1.65&&t<2.9?big('바사삭!',330,1015,110,'#ffd34d','#7a2a1a',back(pr(t,1.65,.2))):'')+(t>=2.9&&t<4.4?big('번쩍',760,1010,104,'#fff','#33407a',back(pr(t,2.9,.2))):'')
 +bub(360,1010,'…안 먹었어',t,4.6,{fs:58,d:-30})
 +hook(['야간 끝난 애인 옆에서','숨만 쉬는 중'])}};
// 2) 5가지
const LI=['근무표를 나보다 먼저 외움','퇴근 시간에 맞춰 연락함','낮에 잘 때 커튼 쳐 줌','출근길 야식 챙겨 줌','쉬는 날은 먼저 비워 둠'];
SC.c0104={dur:13.4,tag:'둘 근무를 한 달력에',ev:[[2.2,'pop'],[4.2,'pop'],[6.2,'pop'],[8.2,'pop'],[10.2,'pop']],f(t,d){
 const i=t<2.2?-1:Math.min(4,Math.floor((t-2.2)/2)),q=t-2.2-i*2;let g;
 if(i<0)g=cam(BG.room(t)+sofa()+chara('owl',{x:680,y:1500,s:1.1,eye:t>1?'w':'o',look:-1,tag:1,noshadow:1,sq:S(t*7)*.015})+chara('chick',{x:395+eo(t/.9)*40,y:1500,s:1.06,eye:'h',wr:70,rot:8+S(t*8)*2,noshadow:1}),1.06+t*.02);
 if(i===0)g=cam(BG.room(t)+`<g transform="translate(560 620)"><rect width=430 height=560 rx=22 fill="#fff"/><rect width=430 height=84 rx=22 fill="#5b70bc"/><text x=215 y=58 text-anchor=middle font-size=46 fill="#fff">1월 근무표</text>${[...Array(20)].map((_,n)=>{const c=['주','주','야','야','비'][n%5];return `<circle cx=${62+(n%5)*77} cy=${160+Math.floor(n/5)*102} r=34 fill="${{주:'#ffd34d',야:'#7d8be0',비:'#ef8f98'}[c]}"/><text x=${62+(n%5)*77} y=${174+Math.floor(n/5)*102} text-anchor=middle font-size=36 fill="#fff">${c}</text>`}).join('')}</g>`+chara('chick',{x:340,y:1560,s:1.2,eye:'h',wr:120+S(q*9)*12,open:.5+.3*S(q*14)})+bub(360,1020,'모레 야간이지?',t,2.5,{fs:58}),1.02+q*.02);
 if(i===1)g=cam(BG.night(t)+`<rect y=1500 width=1080 height=420 fill="#2a3168"/><rect x=70 y=820 width=270 height=690 fill="#4b558f"/><rect x=110 y=870 width=80 height=90 fill="#ffe9a0"/><rect x=220 y=870 width=80 height=90 fill="#ffe9a0"/><rect x=110 y=1010 width=80 height=90 fill="#59639f"/><rect x=220 y=1010 width=80 height=90 fill="#ffe9a0"/>`+chara('owl',{x:640,y:1600,s:1.25,tag:1,eye:q>.7?'h':'f',wl:q>.5?95:20,extra:`<g transform="translate(-210 -250)"><rect x=-44 y=-80 width=88 height=160 rx=16 fill="#15183a"/><rect x=-36 y=-68 width=72 height=136 rx=8 fill="#bfe3ff"/><text y=14 text-anchor=middle font-size=46>💛</text></g>`})+bub(560,1030,'퇴근했지? 고생했어!',t,4.5,{fs:56,d:-120}),1.02+q*.02);
 if(i===2)g=(()=>{const k=eo(q/1.1);return cam(BG.bedDay(t)+`<path d="M600 455h${200*k}v480h${-200*k}ZM985 455h${-200*k}v480h${200*k}Z" fill="#6b78b8"/>`+bed(t,{mid:pil(620,1090)+chara('owl',{x:620,y:1530,s:1.05,eye:'c',noshadow:1,rot:4})})+zzz(740,1090,t,'#fff')+chara('chick',{x:235,y:1640,s:1.05,eye:k>.9?'h':'o',look:1,wr:110*k+20})+`<rect width=1080 height=1920 fill="#1a1f4a" opacity=${.38*k} />`,1.02+q*.02)})();
 if(i===3)g=cam(BG.door(t)+chara('owl',{x:720,y:1600,s:1.12,tag:1,eye:q>.8?'h':'w',look:-1,wl:30})+chara('chick',{x:310+eo(q/.5)*40,y:1610,s:1.08,eye:'h',wr:72,extra:`<g transform="translate(200 -190)"><rect x=-62 y=-40 width=124 height=96 rx=18 fill="#ef7f8a"/><path d="M-62 -6h124" stroke="#fff" stroke-width=8 /><path d="M-20 -40q20 -34 40 0" stroke="#c9525f" stroke-width=10 fill=none /></g>`})+bub(380,1080,'새벽에 꼭 먹어!',t,8.5,{fs:58}),1.02+q*.02);
 if(i===4)g=cam(BG.room(t)+sofa()+chara('owl',{x:660,y:1500,s:1.1,eye:'h',wl:60,noshadow:1,rot:-5})+chara('chick',{x:425,y:1500,s:1.06,eye:'h',wr:60,noshadow:1,rot:6,sq:S(q*9)*.03})+[0,1,2].map(n=>{const p=(q*.7+n/3)%1;return `<text x=${430+n*110} y=${1060-p*230} font-size=${60+n*12} opacity=${S(p*3.14)}>💛</text>`}).join(''),1.04+q*.03);
 return g+(i<0?hook(['교대근무 애인을 진짜','좋아하면 하는 행동 5가지']):`<g>${hook([`${i+1}. ${LI[i]}`],{fs:66,y:290,bg:'#1d2150',fg:'#fff'})}</g>`)}};
// 3) 3주 만에 쉬는 날
SC.c0105={dur:7.4,tag:'둘 근무를 한 달력에',ev:[[1.25,'boing'],[3.3,'pop']],f(t,d){
 if(t<3.3){const k=cl(t/1.25),r=t<1.25,sp=t>1.3?(t-1.3):0;const hop=r?Math.abs(S(t*13))*46:Math.abs(S(sp*7))*60*(1-pr(t,2.6,.6));
  return cam(BG.park(t)+chara('owl',{x:940-k*240,y:1610-hop,s:1.16,eye:'h',wl:r?95+S(t*20)*20:75,wr:r?60:20,rot:r?-9:-5,open:.6})+chara('chick',{x:130+k*275,y:1610-(r?Math.abs(S(t*13+1))*46:hop),s:1.1,eye:'h',wr:r?95+S(t*20)*20:75,wl:r?60:20,rot:r?10:7,open:.8})+(r?'':[...Array(7)].map((_,n)=>{const p=cl((t-1.25-n*.06)/1.1);return `<text x=${540+S(n*2.4)*p*380} y=${1230-p*(180+n*36)} font-size=70 opacity=${1-p}>💛</text>`}).join('')),1.02+k*.1,540,1400)+hook(['3주 만에 둘 다','쉬는 날인 커플'])}
 const q=t-3.3;return cam(BG.room(t)+sofa()+`<g transform="translate(0 ${S(q*2)*5})">`+chara('owl',{x:665,y:1515,s:1.1,eye:'c',rot:-12,noshadow:1,open:.35+.2*S(q*2)})+`</g>`+chara('chick',{x:420,y:1515,s:1.06,eye:'c',rot:13,noshadow:1,wr:40})+`<path d="M170 1470Q540 1400 910 1470L940 1720H140Z" fill="url(#bla)"/>`+zzz(720,1060,t,'#5a70ba')+zzz(330,1090,t+.4,'#ef8f3a'),1.03+q*.02,540,1350)+hook(['(10분 뒤)'],{fs:76})}};
// 4) 같은 12시, 다른 세상
SC.c0106={dur:8.2,tag:'상대 근무를 내 달력에서',ev:[[3.6,'boing']],f(t,d){
 const n=t>=3.6,q=n?t-3.6:t;
 const half=(y,inner,id)=>`<clipPath id=${id}><rect y=${y} width=1080 height=960 /></clipPath><g clip-path="url(#${id})">${inner}</g>`;
 const desk=(c)=>`<rect y=850 width=1080 height=120 fill="${c}"/>`;
 const top=n?`<rect width=1080 height=960 fill="#2b3468"/><circle cx=900 cy=560 r=52 fill="#fff1b8"/><circle cx=922 cy=545 r=46 fill="#2b3468"/>`+pil(420,600,420)+chara('chick',{x:420,y:960,s:.98,eye:'c',noshadow:1,rot:4,sq:S(q*2)*.012})+`<path d="M0 860Q400 800 1080 860V960H0Z" fill="url(#bla)"/>`+zzz(560,660,t)
  :`<rect width=1080 height=960 fill="#bfe6fb"/><circle cx=930 cy=560 r=60 fill="#ffe27a"/>`+chara('chick',{x:420,y:930,s:.98,eye:'h',open:.4+.4*Math.abs(S(t*10)),wr:60+S(t*10)*25,noshadow:1})+desk('#c99b6d')+`<ellipse cx=560 cy=850 rx=150 ry=40 fill="#fff"/><path d="M440 840q120 -110 240 0Z" fill="#fffaf0"/><path d="M500 800q60 -40 120 0" stroke="#ef8f3a" stroke-width=20 fill=none stroke-linecap=round />`;
 const bot=n?`<rect y=960 width=1080 height=960 fill="#dfeaf0"/><rect x=90 y=1060 width=240 height=300 rx=14 fill="#1b2350"/><circle cx=260 cy=1120 r=24 fill="#fff1b8"/>`+chara('owl',{x:600,y:1790,s:1,tag:1,eye:blink(t),open:.4+.4*Math.abs(S(t*10)),wl:60+S(t*10)*25,noshadow:1})+`<rect y=1690 width=1080 height=240 fill="#8fa6b5"/><path d="M360 1690q90 -120 180 0Z" fill="#ef5b52"/><path d="M385 1660q65 -70 130 0" stroke="#ffd34d" stroke-width=16 fill=none />`
  :`<rect y=960 width=1080 height=960 fill="#3f4678"/><path d="M700 1010h290v330h-290Z" fill="#59639f"/><path d="M835 1010h20v330h-20Z" fill="#ffe9a0" opacity=.8 />`+pil(480,1330,440)+chara('owl',{x:480,y:1760,s:1,mask:1,noshadow:1,rot:-4,sq:S(t*2)*.014})+`<path d="M0 1640Q400 1570 1080 1640V1920H0Z" fill="url(#bla)"/>`+zzz(640,1390,t);
 return half(0,cam(top,1.02+q*.012,540,700),'ca')+half(960,cam(bot,1.02+q*.012,540,1500),'cb')+`<rect y=950 width=1080 height=20 fill="#fff"/>`
 +`<g transform="translate(540 960) scale(${1+.25*(1-eo(q/.35))})" filter="url(#ds)"><rect x=-190 y=-62 width=380 height=124 rx=62 fill="${n?'#1d2150':'#ffd34d'}"/><text y=24 text-anchor=middle font-size=70 fill="${n?'#fff':'#2a2320'}">${n?'밤 12시':'낮 12시'}</text></g>`
 +(n?bub(760,1370,'나 이제 점심!',t,4.3,{fs:58,d:-40,tx:-50}):bub(740,690,'점심 먹었어?',t,.35,{fs:58,d:-60,tx:-60}))
 +hook(['교대근무 커플의 12시'],{fs:72,y:250})}};
// 5) 비번의 함정
SC.c0107={dur:7.8,tag:'비번인지 휴무인지 달력에서',ev:[[.9,'boing'],[3.2,'pop'],[4.2,'sad']],f(t,d){
 const j=t>.9&&t<3.1,sad=t>4.1,hug=t>5.5;
 const hop=j?Math.abs(S((t-.9)*9))*120:0;
 return cam(BG.room(t)+chara('owl',{x:hug?690:735,y:1600,s:1.18,tag:1,eye:hug?'h':t>3.1?'f':blink(t,'f'),look:-1,wl:hug?70:10,open:t<.9||(t>3.2&&t<4.1)?.3+.3*S(t*16):0,rot:hug?-4:0})
 +chara('chick',{x:hug?440:330,y:1610-hop,s:1.1,eye:j?'h':sad&&!hug?'o':hug?'c':blink(t),brow:sad&&!hug?-1:0,open:j?.9:0,wl:j?100+S(t*30)*20:6,wr:j?100-S(t*30)*20:hug?60:6,sq:sad&&!hug?.13*eo((t-4.1)/.4):j?-.04:0,tear:sad&&!hug?pr(t,4.4,1)+.01:0,look:1,rot:hug?6:0})
 +(j?[...Array(8)].map((_,n)=>{const p=((t-.9)*.8+n/8)%1;return `<circle cx=${60+n*135} cy=${650+p*900} r=14 fill="${['#f5c518','#ef7f8a','#7d8be0','#6fc7a5'][n%4]}"/>`}).join(''):''),1.02+t*.008,540,1350)
 +bub(700,1060,'나 내일 비번이야',t,-1,{fs:60,end:3.0})+(j?bub(330,930,'데이트다!!',t,1.1,{fs:70,end:3.0,c:'#e4572e'}):'')
 +bub(660,1060,'아침 9시에 퇴근…',t,3.2,{fs:60,end:5.5})+bub(520,1040,'같이 자자…',t,5.8,{fs:64,d:-60})
 +hook(['교대근무 애인의 비번을','믿으면 생기는 일'])}};
// 6) 고르기
SC.c0108={dur:9.0,ty:1580,tag:'데이·이브닝·나이트 한눈에',ev:[[1.2,'pop'],[2.7,'pop'],[4.2,'pop'],[5.7,'pop']],f(t,d){
 const P=[['데이','새벽 4시 50분 알람','#ffcf70'],['이브닝','모두 잘 때 퇴근','#a78bd8'],['나이트','해 뜰 때 퇴근','#4d5aa8'],['쉬는 날','하루 종일 잠','#8fc9a8']];
 const cur=t<1.2?-1:t<7.2?Math.floor((t-1.2)/1.5):-1;
 return `<rect width=1080 height=1920 fill="#fff6e6"/>`+P.map((p,i)=>{const x=50+(i%2)*500,y=500+Math.floor(i/2)*500,on=cur===i,k=on?1.05+.01*S(t*14):1;
  const o=[{eye:on?'w':'f',open:on?.7:0,wl:on?110:10,wr:on?110:10,tag:1},{eye:'f',tag:1,rot:S(t*4)*3},{eye:on?'c':'f',tag:1,sweat:pr(t,1,5)+.01},{mask:1,rot:-6}][i];
  return `<g transform="translate(${x+240} ${y+240}) scale(${k})"><clipPath id=p${i}><rect x=-240 y=-240 width=480 height=480 rx=36 /></clipPath><g clip-path="url(#p${i})"><rect x=-240 y=-240 width=480 height=480 fill="${p[2]}"/>${i===0?`<text x=150 y=-130 font-size=84 transform="rotate(${on?S(t*50)*10:0} 150 -160)">⏰</text>`:i===1?'<circle cx=160 cy=-150 r=40 fill="#fff1b8"/><circle cx=178 cy=-162 r=36 fill="#a78bd8"/>':i===2?`<circle cx=150 cy=-60 r=${64} fill="#ffb35c"/><rect x=-240 y=-30 width=480 height=300 fill="#3b4685"/>`:zzz(110,-60,t)}${chara('owl',{x:-20,y:180,s:.72,...o})}<rect x=-240 y=120 width=480 height=120 fill="#fff"/><text x=0 y=172 text-anchor=middle font-size=50 fill="#222">${i+1}. ${p[0]}</text><text x=0 y=220 text-anchor=middle font-size=34 fill="#6b6257">${p[1]}</text></g><rect x=-240 y=-240 width=480 height=480 rx=36 fill=none stroke="${on?'#e4572e':'#fff'}" stroke-width=${on?16:8} /></g>`}).join('')
 +hook(['3교대, 제일 힘든 건','몇 번이에요?'])}};
// 7) 주말 출근 배웅
SC.c0109={dur:6.6,tag:'주말 근무도 미리 보기',ev:[[.6,'boing'],[3.4,'pop']],f(t,d){
 const drag=Math.max(0,t-.6)*26,st=Math.abs(S(t*5));
 const x=500+drag;
 return cam(BG.door(t)+`<path d="M${x-260} 1606h-${drag+20}" stroke="#a87d52" stroke-width=10 stroke-dasharray="40 24"/>`+chara('chick',{x:x-290,y:1625,s:1.0,eye:t>3.4?'c':'o',brow:-1,look:1,wr:78,rot:22,tear:(t*.7)%1+.01})+chara('owl',{x:x+60,y:1600-st*12,s:1.2,tag:1,eye:t>3.4?'h':'f',look:1,rot:5+S(t*5)*4,wr:30+S(t*5)*20,wl:14,sweat:pr(t,1,4)+.01}),1.03+t*.01,540,1380)
 +bub(300,1110,'가지 마…',t,.5,{fs:66,end:3.2})+bub(600,1060,'월급날까지만…',t,3.4,{fs:62,d:60})
 +hook(['토요일 아침, 교대근무','애인 출근시키는 법'])}};
// 8) 가짜 휴무 진짜 휴무
SC.c0110={dur:8.4,tag:'둘이 같이 보는 근무 달력',ev:[[1.3,'ring'],[4.2,'pop']],f(t,d){
 const r=t>=4.2,q=r?t-4.2:t,ring=!r&&t>1.2;
 if(!r)return cam(BG.room(t)+sofa()+chara('owl',{x:520,y:1515,s:1.16,eye:ring?'w':'h',noshadow:1,wl:12,wr:12,rot:ring?S(t*40)*1.5:-4,look:1,sweat:ring?pr(t,1.4,2)+.01:0})+`<g transform="translate(830 1470) rotate(${ring?S(t*55)*9:0})"><rect x=-56 y=-100 width=112 height=200 rx=20 fill="#15183a"/><rect x=-46 y=-86 width=92 height=172 rx=10 fill="${ring?'#9be7a5':'#3a4070'}"/>${ring?'<text y=18 text-anchor=middle font-size=52>📞</text>':''}</g>`,1.02+q*.03+(ring?.03:0),600,1380)+bub(620,985,'내일 나올 수 있어?',t,1.9,{fs:62,d:180,end:4.2})+hook(['교대근무자의','가짜 쉬는 날'],{fs:76,bg:'#1d2150',fg:'#fff'});
 return cam(BG.bedDay(t)+`<path d="M600 455h200v480h-200ZM985 455h-200v480h200Z" fill="#6b78b8"/>`+bed(t,{mid:pil(690,1090)+pil(320,1090)+chara('owl',{x:680,y:1530,s:1.04,mask:1,noshadow:1,rot:-8})+chara('chick',{x:350,y:1530,s:1,eye:'c',noshadow:1,rot:9})})+zzz(800,1080,t)+zzz(260,1100,t+.5)+`<rect width=1080 height=1920 fill="#1a1f4a" opacity=.28 />`,1.03+q*.015,520,1300)+`<g transform="translate(540 1745) scale(${back(pr(t,5.1,.3))})" filter="url(#ds)"><rect x=-300 y=-54 width=600 height=108 rx=30 fill="#fff"/><text y=18 text-anchor=middle font-size=50 fill="#2a2320">📵 폰은 서랍에 넣음</text></g>`+hook(['교대근무자의','진짜 쉬는 날'],{fs:76})}};
