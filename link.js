// PC 연결 (폰과 PC에서 같은 달력 보기). 연결했을 때만 불러옵니다.
// 폰이 만든 연결 코드로 backups/{코드} 문서 하나를 같이 보고, 바뀐 것만 합칩니다.
// 백업 문서와 자리는 같지만 코드가 다르고 gwlink 표시가 있어서 서로 섞이지 않습니다.
import {getApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getFirestore,doc,onSnapshot,runTransaction,setDoc,deleteDoc,serverTimestamp}
  from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const ref=code=>doc(getFirestore(getApp()),'backups',code);
const gone=()=>Object.assign(new Error('gone'),{code:'link-gone'});
function parse(snap){
  let d=null;try{d=JSON.parse(snap.data().data);}catch(e){}
  if(!d||!d.gwlink)throw Object.assign(new Error('not a link'),{code:'link-kind'});
  return d;
}
export const create=(code,d,uid)=>setDoc(ref(code),{data:JSON.stringify(Object.assign({},d,{rev:1})),uid,at:serverTimestamp()});
export const remove=code=>deleteDoc(ref(code));
// 문서가 없어졌으면(연결을 끊음) cb(null). 저장본만 보고 없다고 판단하지는 않습니다.
export const watch=(code,cb,err)=>onSnapshot(ref(code),{includeMetadataChanges:true},s=>{
  if(!s.exists()){if(!s.metadata.fromCache)cb(null);return;}
  if(s.metadata.hasPendingWrites)return;
  let d;try{d=parse(s);}catch(e){return;}
  cb(d);
},err);
// 서버의 최신 내용을 읽어 fn 으로 합친 뒤 저장합니다. 그 사이 다른 기기가 바꿨으면 자동으로 다시 합칩니다.
export const commit=(code,fn,uid)=>runTransaction(getFirestore(getApp()),async tx=>{
  const s=await tx.get(ref(code));
  if(!s.exists())throw gone();
  const now=parse(s),next=fn(now);
  if(!next||same(next,now))return now;
  next.rev=(now.rev||0)+1;
  tx.set(ref(code),{data:JSON.stringify(next),uid,at:serverTimestamp()});
  return next;
});

// ---------- 합치기 ----------
const norm=v=>Array.isArray(v)?v.map(norm):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>{if(v[k]!==undefined)o[k]=norm(v[k]);return o;},{}):v;
const eq=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b));
const PARTS=['host','lk','name','shift','ovr','ev','cal'];
export const same=(a,b)=>!!a&&!!b&&PARTS.every(k=>eq(a[k],b[k]));
// base=지난번에 맞춘 내용, a=이 기기, b=서버. base 가 없으면(처음 연결) 어느 쪽도 지우지 않고, 겹치면 서버 것을 씁니다.
function one(o,a,b,first){
  if(eq(a,b))return b;
  if(first)return b===undefined?a:b;
  if(eq(a,o))return b;
  if(eq(b,o))return a;
  // 양쪽이 다르게 바꿈: 한쪽이 지웠으면 남기고, 둘 다 고쳤으면 고친 칸끼리 합칩니다.
  if(a===undefined)return b;
  if(b===undefined)return a;
  return null;
}
function map(o,a,b,first,both){
  const r={};o=o||{};a=a||{};b=b||{};
  Object.keys(b).concat(Object.keys(a).filter(k=>!(k in b))).forEach(k=>{
    let v=one(o[k],a[k],b[k],first);
    if(v===null)v=both(o[k]||{},a[k],b[k]);
    if(v!==undefined)r[k]=v;
  });
  return r;
}
const fields=(o,a,b)=>map(o,a,b,false,(x,p,q)=>Array.isArray(p)&&Array.isArray(q)?Array.from(new Set(q.concat(p))):p);
export function merge(base,a,b){
  const f=!base,o=base||{},mine=(x,p)=>p;
  const pickOne=k=>{const v=one(o[k],a[k],b[k],f);return v===null?a[k]:v;};
  const r={gwlink:1,rev:b.rev,theme:b.theme,host:pickOne('host'),lk:b.lk,name:pickOne('name')||b.name||a.name,shift:pickOne('shift'),
    ovr:map(o.ovr,a.ovr,b.ovr,f,mine),ev:map(o.ev,a.ev,b.ev,f,fields),cal:map(o.cal,a.cal,b.cal,f,fields)};
  // 이름이나 근무가 바뀐 때. 공유달력 상대가 폰과 PC 중 새 쪽을 보게 합니다.
  r.pt=['name','shift','ovr'].every(k=>eq(r[k],b[k]))?(b.pt||0):Math.max(Date.now(),(b.pt||0)+1);
  return r;
}
