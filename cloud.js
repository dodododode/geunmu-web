// 공유 기능 (Firebase). index.html 에서 필요할 때만 불러옵니다.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,onAuthStateChanged,signInAnonymously} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {initializeFirestore,getFirestore,persistentLocalCache,persistentMultipleTabManager,
  doc,collection,getDoc,setDoc,updateDoc,deleteDoc,onSnapshot,arrayUnion,serverTimestamp}
  from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyAPk4fxMzfMWFW4FTOCH3PJYOwkDDr1rGs",
  authDomain: "callender-946c7.firebaseapp.com",
  projectId: "callender-946c7",
  storageBucket: "callender-946c7.firebasestorage.app",
  messagingSenderId: "367170911421",
  appId: "1:367170911421:web:0c3b9dfc1dcbe07f68cbd4"
};

let app,auth,db,uid=null;

export async function init(){
  if(uid)return uid;
  app=initializeApp(firebaseConfig);
  auth=getAuth(app);
  try{db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});}
  catch(e){db=getFirestore(app);}
  uid=await new Promise((res,rej)=>{
    const off=onAuthStateChanged(auth,u=>{if(u){off();res(u.uid);}});
    signInAnonymously(auth).catch(rej);
  });
  return uid;
}
export const myUid=()=>uid;

const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function genCode(){
  const a=new Uint32Array(6);crypto.getRandomValues(a);
  return Array.from(a,n=>ALPHA[n%ALPHA.length]).join('');
}
export const cleanCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/[01OI]/g,'');

export async function createCalendar(name,profile,events){
  await init();
  for(let i=0;i<4;i++){
    const code=genCode();
    const calRef=doc(collection(db,'calendars'));
    try{
      await setDoc(calRef,{name,members:[uid],joinCode:code,createdAt:serverTimestamp()});
      await setDoc(doc(db,'invites',code),{calId:calRef.id,ownerUid:uid});
      await setDoc(doc(calRef,'members',uid),profile);
      for(const e of (events||[]))await setDoc(doc(calRef,'events',e.id),e);
      return {id:calRef.id,code,name};
    }catch(e){if(i===3)throw e;}
  }
}

export async function joinCalendar(code,profile){
  await init();
  code=cleanCode(code);
  const inv=await getDoc(doc(db,'invites',code));
  if(!inv.exists())throw Object.assign(new Error('not-found'),{code:'not-found'});
  const calId=inv.data().calId;
  const calRef=doc(db,'calendars',calId);
  await updateDoc(calRef,{members:arrayUnion(uid),joinCode:code});
  await setDoc(doc(calRef,'members',uid),profile);
  const snap=await getDoc(calRef);
  return {id:calId,code,name:(snap.data()||{}).name||'우리'};
}

// cb: {cal(data), events(list), members(map uid->profile), error(err)}
export function subscribe(calId,cb){
  const calRef=doc(db,'calendars',calId);
  const err=e=>cb.error&&cb.error(e);
  const u1=onSnapshot(calRef,s=>{if(s.exists())cb.cal&&cb.cal(s.data());},err);
  const u2=onSnapshot(collection(calRef,'events'),s=>{cb.events&&cb.events(s.docs.map(d=>Object.assign({id:d.id},d.data())));},err);
  const u3=onSnapshot(collection(calRef,'members'),s=>{const m={};s.docs.forEach(d=>{m[d.id]=d.data();});cb.members&&cb.members(m);},err);
  return()=>{u1();u2();u3();};
}

export const saveEvent=(calId,ev)=>setDoc(doc(db,'calendars',calId,'events',ev.id),ev);
// 지우기 전에 누가 지웠는지 남겨 두면, 알림 서버가 다른 참여자에게 "지웠어요" 알림을 보냅니다.
// 표시를 남기는 것은 기다리지 않습니다. 인터넷이 없을 때 기다리면 지우기가 시작되지 않아 일정이 되살아나요. (보낸 순서대로 처리됨)
export function deleteEvent(calId,id,who){const r=doc(db,'calendars',calId,'events',id);if(who&&who.delUid)updateDoc(r,who).catch(()=>{});return deleteDoc(r);}
export const saveProfile=(calId,p)=>setDoc(doc(db,'calendars',calId,'members',uid),p);
export const saveCalName=(calId,name)=>updateDoc(doc(db,'calendars',calId),{name});

// ---------- 백업 (폰을 바꾸거나 앱을 지워도 되살릴 수 있게) ----------
export function newBackupCode(){
  const a=new Uint32Array(10);crypto.getRandomValues(a);
  return Array.from(a,n=>ALPHA[n%ALPHA.length]).join('');
}
export async function saveBackup(code,json){
  await init();
  await setDoc(doc(db,'backups',code),{data:json,uid,at:serverTimestamp()});
}
export async function loadBackup(code){
  await init();
  const s=await getDoc(doc(db,'backups',cleanCode(code)));
  if(!s.exists())throw Object.assign(new Error('not-found'),{code:'not-found'});
  return s.data();
}

// ---------- 내 데이터 삭제 ----------
export async function deleteBackup(code){await init();await deleteDoc(doc(db,'backups',cleanCode(code)));}
export async function deleteProfile(calId){await init();await deleteDoc(doc(db,'calendars',calId,'members',uid));}
