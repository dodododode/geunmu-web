// 교대하는우리 - 공유달력 일정이 생기거나 바뀌거나 지워지면 다른 참여자 폰에 알림을 보냅니다.
const { onDocumentCreated, onDocumentUpdated, onDocumentDeleted } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

initializeApp();
const REGION = '__REGION__'; // install.sh 가 데이터베이스 위치에 맞게 바꿉니다.
const DOW = ['일', '월', '화', '수', '목', '금', '토'];

function dayText(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return '';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return (+m[2]) + '월 ' + (+m[3]) + '일(' + DOW[d.getUTCDay()] + ')';
}

// 참여자 중 행동한 사람(actorUid)을 뺀 나머지에게 알림을 보냅니다.
async function sendToOthers(calId, actorUid, actorName, body, date) {
  const db = getFirestore();
  const snap = await db.collection('calendars').doc(calId).collection('members').get();
  const members = {};
  snap.forEach((d) => { members[d.id] = d.data() || {}; });
  // 폰을 바꾸기 전의 옛 참여 기록은 빼고 보냅니다.
  const gone = {};
  Object.keys(members).forEach((id) => {
    const p = members[id];
    if (p.gone) gone[id] = 1;
    (p.rep || []).forEach((u) => { gone[u] = 1; });
  });
  const mine = { [actorUid]: 1 };
  ((members[actorUid] || {}).rep || []).forEach((u) => { mine[u] = 1; });

  const targets = [];
  const seen = {};
  Object.keys(members).forEach((id) => {
    const p = members[id];
    if (mine[id] || gone[id] || !p.tk || seen[p.tk]) return;
    seen[p.tk] = 1;
    targets.push({ id, token: p.tk });
  });
  if (!targets.length) return;

  const who = String(actorName || (members[actorUid] || {}).name || '상대').slice(0, 20);
  const res = await getMessaging().sendEachForMulticast({
    tokens: targets.map((t) => t.token),
    notification: { title: '교대하는우리', body: who + '님이 ' + body },
    data: { cal: calId, date: String(date || '') },
    apns: { payload: { aps: { sound: 'default' } } },
    android: { priority: 'high', notification: { channelId: 'shared', sound: 'default' } },
  });

  // 더 이상 쓰지 않는 기기 주소는 지워 둡니다.
  const jobs = [];
  res.responses.forEach((r, i) => {
    const code = r.error && r.error.code;
    if (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-registration-token') {
      jobs.push(db.collection('calendars').doc(calId).collection('members').doc(targets[i].id)
        .update({ tk: FieldValue.delete() }).catch(() => {}));
    }
  });
  await Promise.all(jobs);
}

// 일정의 날짜(+시간) 글자: "12월 14일(일) 18:00", 여러 날이면 "12월 14일(일)~12월 16일(화)"
function whenText(ev) {
  let w = dayText(ev.date);
  if (ev.endDate && ev.endDate !== ev.date) w += '~' + dayText(ev.endDate);
  else if (ev.time) w += ' ' + ev.time;
  return w;
}
const titleOf = (ev) => String((ev && ev.title) || '일정').slice(0, 40);
// 받침에 맞춰 "으로/로"
function ro(word) {
  const c = String(word).trim().replace(/[)\]"'”’\s]+$/, '').slice(-1);
  const code = c.charCodeAt(0) - 0xac00;
  if (code >= 0 && code <= 11171) { const j = code % 28; return (j === 0 || j === 8) ? '로' : '으로'; }
  if (/[0-9]/.test(c)) return '036'.includes(c) ? '으로' : '로'; // 영·삼·육 → 으로 (일·칠·팔은 ㄹ 받침이라 로)
  return '로';
}

exports.notifyNewEvent = onDocumentCreated(
  { document: 'calendars/{calId}/events/{evId}', region: REGION, maxInstances: 5 },
  async (event) => {
    const ev = event.data && event.data.data();
    if (!ev || !ev.byUid) return; // 누가 넣었는지 모르면 보내지 않습니다(예전 버전에서 만든 일정).
    const when = whenText(ev);
    await sendToOthers(event.params.calId, ev.byUid, ev.by,
      (when ? when + ' ' : '') + '"' + titleOf(ev) + '" 일정을 추가했어요', ev.date);
  }
);

// 일정을 고치면: 날짜·시간을 옮겼거나 이름을 바꿨을 때, 반복 일정에서 하루만 지웠을 때 알림. 색·반복 설정만 바꾼 건 보내지 않아요.
exports.notifyEditEvent = onDocumentUpdated(
  { document: 'calendars/{calId}/events/{evId}', region: REGION, maxInstances: 5 },
  async (event) => {
    const a = event.data && event.data.before && event.data.before.data();
    const b = event.data && event.data.after && event.data.after.data();
    if (!a || !b || !b.edUid) return; // 누가 고쳤는지 모르면 보내지 않습니다.
    if (b.delUid && !a.delUid) return; // 지우기 직전 표시 — 지우기 알림에서 보냅니다.
    if (b.edUid === a.edUid && JSON.stringify(a) === JSON.stringify(b)) return;
    const calId = event.params.calId;
    const exA = a.ex || [], exB = b.ex || [];
    const removed = exB.filter((d) => !exA.includes(d));
    if (removed.length) {
      const d = removed[removed.length - 1];
      await sendToOthers(calId, b.edUid, b.edBy, dayText(d) + ' "' + titleOf(b) + '" 일정을 지웠어요', d);
      return;
    }
    const moved = (a.date || '') !== (b.date || '') || (a.endDate || '') !== (b.endDate || '') || (a.time || '') !== (b.time || '');
    const renamed = titleOf(a) !== titleOf(b);
    if (!moved && !renamed) return;
    const when = whenText(b);
    let body;
    if (moved && renamed) body = '"' + titleOf(a) + '" 일정을 "' + titleOf(b) + '"' + ro(titleOf(b)) + ' 바꾸고 ' + when + ro(when) + ' 옮겼어요';
    else if (moved) body = '"' + titleOf(b) + '" 일정을 ' + when + ro(when) + ' 옮겼어요';
    else body = whenText(a) + ' "' + titleOf(a) + '" 일정을 "' + titleOf(b) + '"' + ro(titleOf(b)) + ' 바꿨어요';
    await sendToOthers(calId, b.edUid, b.edBy, body, b.date);
  }
);

// 일정을 지우면: 앱이 지우기 직전에 남긴 delUid로 누가 지웠는지 알고 보냅니다.
exports.notifyDeleteEvent = onDocumentDeleted(
  { document: 'calendars/{calId}/events/{evId}', region: REGION, maxInstances: 5 },
  async (event) => {
    const a = event.data && event.data.data();
    if (!a || !a.delUid) return;
    const when = whenText(a);
    await sendToOthers(event.params.calId, a.delUid, a.delBy,
      (when ? when + ' ' : '') + '"' + titleOf(a) + '" 일정을 지웠어요', a.date);
  }
);

// 인스타 릴스 알람: 매일 아침 7시, 7시 30분(한국 시간)에 GitHub에 "릴스 올려" 신호를 보냅니다.
// GitHub의 정해진 시간 실행이 자주 늦어서, 정확한 Google 알람으로 깨워 줘요. 이미 올린 건 다시 안 올라가요.
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const GH_TOKEN = defineSecret('GH_TOKEN');

exports.reelsKick = onSchedule(
  { schedule: '0,30 7 * * *', timeZone: 'Asia/Seoul', region: REGION, secrets: [GH_TOKEN], retryCount: 1 },
  async () => {
    const r = await fetch('https://api.github.com/repos/dodododode/geunmu-web/actions/workflows/reels.yml/dispatches', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + GH_TOKEN.value(),
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'gyodae-reels-alarm',
      },
      body: JSON.stringify({ ref: 'main' }),
    });
    if (r.status !== 204) throw new Error('GitHub 신호 실패: ' + r.status + ' ' + (await r.text()).slice(0, 200));
    console.log('릴스 올리기 신호 보냄');
  }
);
