// 잠금화면에서 적은 한 줄("내일 오후 3시 회의")을 날짜, 시간, 제목으로 나눕니다.
// 웹 달력, 아이폰 앱, 안드로이드 앱이 같은 파일을 씁니다. 고치면 세 곳에 모두 복사해 주세요.
//   gwParse(글, 적은 때(ms)) → {title, date:'2027-01-02', endDate:'' 또는 날짜, time:'15:00' 또는 '', label:'1월 2일 토요일 15:00'}
function gwParse(text, at) {
  var now = new Date(at || Date.now()), Y = now.getFullYear(), M = now.getMonth(), D = now.getDate();
  var s = ' ' + String(text || '').replace(/[\s\u00a0]+/g, ' ').replace(/[～〜∼–—]/g, '~').trim() + ' ';
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var key = function (d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  var day = function (n) { return new Date(Y, M, D + n); };
  var valid = function (y, m, d) { var x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? x : null; };
  var today = day(0), start = null, end = null, m, x;
  // 찾은 부분은 지우고, 남은 글자가 제목이 됩니다.
  var cut = function (m) { s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); };
  var J = '(?:에서|에는|에|날)?(?= )';           // 날짜 뒤에 붙는 말
  var R = ' ?(?:~|-|부터) ?';                     // 기간을 잇는 말
  // 해를 안 적은 날짜가 지났으면 다음 해로 봅니다.
  var near = function (mo, d) { var a = valid(Y, mo, d); return a && a >= today ? a : (valid(Y + 1, mo, d) || a); };

  // 1) 날짜
  if ((m = new RegExp(' (?:(\\d{4})년 ?)?(\\d{1,2})월 ?(\\d{1,2})일?' + R + '(?:(\\d{1,2})월 ?)?(\\d{1,2})일(?:까지)?' + J).exec(s)) ||
      (m = new RegExp(' (?:(\\d{4})[./])?(\\d{1,2})/(\\d{1,2})' + R + '(?:(\\d{1,2})/)?(\\d{1,2})(?:까지)?' + J).exec(s))) {
    start = m[1] ? valid(+m[1], +m[2], +m[3]) : near(+m[2], +m[3]);
    if (start) {
      end = valid(start.getFullYear(), m[4] ? +m[4] : start.getMonth() + 1, +m[5]);
      if (end && end < start) end = m[4] ? valid(start.getFullYear() + 1, +m[4], +m[5]) : null;
      cut(m);
    }
  }
  if (!start && ((m = new RegExp(' (?:(\\d{4})년 ?)?(\\d{1,2})월 ?(\\d{1,2})일' + J).exec(s)) ||
                 (m = new RegExp(' (?:(\\d{4})[./-])?(\\d{1,2})[/](\\d{1,2})' + J).exec(s)))) {
    x = m[1] ? valid(+m[1], +m[2], +m[3]) : near(+m[2], +m[3]);
    if (x) { start = x; cut(m); }
  }
  if (!start && (m = new RegExp(' (\\d{1,2})일?' + R + '(\\d{1,2})일(?:까지)?' + J).exec(s))) {
    x = valid(Y, M + 1, +m[1]); if (x && x < today) x = new Date(Y, M + 1, +m[1]);
    if (x && x.getDate() === +m[1]) {
      start = x; end = new Date(x.getFullYear(), x.getMonth() + (+m[2] < +m[1] ? 1 : 0), +m[2]); cut(m);
    }
  }
  if (!start && (m = /(?: (\d{1,2})일| (일주일|이틀|사흘|나흘|열흘)) ?(?:뒤|후)(?:에)?(?= )/.exec(s))) {
    start = day(m[1] ? +m[1] : { '일주일': 7, '이틀': 2, '사흘': 3, '나흘': 4, '열흘': 10 }[m[2]]); cut(m);
  }
  if (!start && (m = / (오늘|내일모레|내일|낼|모레|글피)(?:은|에|도)?(?= )/.exec(s))) {
    start = day({ '오늘': 0, '내일': 1, '낼': 1, '모레': 2, '내일모레': 2, '글피': 3 }[m[1]]); cut(m);
  }
  if (!start && (m = / (?:(이번|다음|담|다다음) ?주 ?)?([월화수목금토일])요일(?:에|날)?(?= )/.exec(s) || / (이번|다음|담|다다음) ?주 ?([월화수목금토일])(?:에)?(?= )/.exec(s))) {
    var w = '월화수목금토일'.indexOf(m[2]), cw = (now.getDay() + 6) % 7, diff = w - cw;   // 한 주는 월요일부터
    start = day(m[1] ? diff + { '이번': 0, '다음': 7, '담': 7, '다다음': 14 }[m[1]] : (diff + 7) % 7); cut(m);
  }
  if (!start && (m = new RegExp(' (\\d{1,2})일' + J).exec(s)) && s.charAt(m.index - 1) !== '월') {
    x = valid(Y, M + 1, +m[1]);
    if (!x || x < today) x = +m[1] >= 1 && +m[1] <= 31 ? valid(M === 11 ? Y + 1 : Y, M === 11 ? 1 : M + 2, +m[1]) : null;
    if (x) { start = x; cut(m); }
  }

  // 2) 시간
  var AP = '(오전|오후|새벽|아침|점심|낮|저녁|밤)?', time = '', till = '';
  var HM = AP + ' ?(?:(\\d{1,2}):(\\d{2})|(\\d{1,2})시(?!간)(?: ?(\\d{1,2})분| ?(반)(?= |~|-|부터|까지|에))?)';
  var min = function (a, from) {   // [오전/오후, 시, 분, 시, 분, 반] → 0시부터 몇 분
    var h = +(a[1] || a[3]), mi = a[2] ? +a[2] : a[5] ? 30 : a[4] ? +a[4] : 0, ap = a[0], colon = !!a[1];
    if (h > 24 || mi > 59 || a[1] === undefined && a[3] === undefined) return null;
    if (h === 24) h = 0;
    if (ap === '오전' || ap === '새벽' || ap === '아침') { if (h === 12) h = 0; }
    else if (ap === '밤') { if (h === 12) h = 0; else if (h >= 6 && h < 12) h += 12; }
    else if (ap === '낮' || ap === '점심') { if (h < 7) h += 12; }
    else if (ap) { if (h < 12) h += 12; }
    else if (from !== undefined) { if (h < 12 && h * 60 + mi <= from) h += 12; }
    else if (!colon && h >= 1 && h <= 6) h += 12;   // 오전·오후를 안 적은 1~6시는 오후로 봅니다.
    else if (!colon && h >= 7 && h < 12 && /저녁|밤|회식|야식/.test(s)) h += 12;   // "7시 저녁 약속"
    return h * 60 + mi;
  };
  var hm = function (n) { return p2(Math.floor(n / 60)) + ':' + p2(n % 60); };
  var t1 = null, t2 = null;
  if ((m = new RegExp(' ' + HM + '(?: ?(?:~|-|부터) ?)' + HM + '(?:까지)?(?:에)?(?= )').exec(s))) {
    t1 = min(m.slice(1, 7)); t2 = t1 === null ? null : min(m.slice(7, 13), t1);
    if (t1 !== null) cut(m);
  }
  if (t1 === null && (m = new RegExp(' ' + HM + '(?:에|부터|까지)?(?= )').exec(s))) {
    t1 = min(m.slice(1, 7)); if (t1 !== null) cut(m);
  }
  if (t1 !== null) { time = hm(t1); if (t2 !== null && t2 !== t1) till = hm(t2); }

  // 날짜 없이 이미 지난 시간만 적었으면 내일로 봅니다.
  if (!start) start = time && t1 <= now.getHours() * 60 + now.getMinutes() ? day(1) : today;
  if (end && end <= start) end = null;

  var title = s.replace(/ +/g, ' ').trim().replace(/^[,.·:~-]+ ?| ?[,·:~-]+$/g, '').trim() || '일정';
  if (till) title += ' (~' + till + ')';
  var ko = function (d) { return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + '일월화수목금토'.charAt(d.getDay()) + '요일'; };
  return {
    title: title, date: key(start), endDate: end ? key(end) : '', time: time,
    label: ko(start) + (end ? '부터 ' + ko(end) + '까지' : '') + (time ? ' ' + time : '')
  };
}
if (typeof window !== 'undefined') window.gwParse = gwParse;
