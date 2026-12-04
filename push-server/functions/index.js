// 교대하는우리 - 공유달력에 새 일정이 생기면 다른 참여자 폰에 알림을 보냅니다.
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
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

exports.notifyNewEvent = onDocumentCreated(
  { document: 'calendars/{calId}/events/{evId}', region: REGION, maxInstances: 5 },
  async (event) => {
    const ev = event.data && event.data.data();
    if (!ev || !ev.byUid) return; // 누가 넣었는지 모르면 보내지 않습니다(예전 버전에서 만든 일정).
    const calId = event.params.calId;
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
    const mine = { [ev.byUid]: 1 };
    ((members[ev.byUid] || {}).rep || []).forEach((u) => { mine[u] = 1; });

    const targets = [];
    const seen = {};
    Object.keys(members).forEach((id) => {
      const p = members[id];
      if (mine[id] || gone[id] || !p.tk || seen[p.tk]) return;
      seen[p.tk] = 1;
      targets.push({ id, token: p.tk });
    });
    if (!targets.length) return;

    const who = String(ev.by || (members[ev.byUid] || {}).name || '상대').slice(0, 20);
    const title = String(ev.title || '일정').slice(0, 40);
    let when = dayText(ev.date);
    if (ev.endDate && ev.endDate !== ev.date) when += '~' + dayText(ev.endDate);
    else if (ev.time) when += ' ' + ev.time;
    const body = who + '님이 ' + (when ? when + ' ' : '') + '"' + title + '" 일정을 추가했어요';

    const res = await getMessaging().sendEachForMulticast({
      tokens: targets.map((t) => t.token),
      notification: { title: '교대하는우리', body },
      data: { cal: calId, date: String(ev.date || '') },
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
);
