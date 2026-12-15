// 인스타 통계 기록 (GitHub Actions에서 릴스 올리기 다음에 실행).
// dday-app/promo/stats.mjs 를 이 저장소 구조에 맞게 옮김.
// - 계정: 팔로워·팔로잉·게시물 수
// - 오늘(한국 날짜): 도달·조회·프로필 방문·링크 누름·반응한 계정·팔로우/언팔로우 (+ 전날 대비 팔로워 변화)
// - 게시물별(reels/state.json 의 posted[*].media_id): 조회·도달·좋아요·댓글·저장·공유, 릴스는 평균 시청 시간
// 결과는 reels/insights.json 에 저장. 안 되는 지표는 errors 에 이유만 남기고, 이 스크립트는 절대 실행을 실패시키지 않음.
//
// 토큰: post_reels.py 와 같은 방식. 비밀값 IG_TOKEN 이 원래 토큰이고, 자동 갱신된 토큰은 reels/token.enc 에
// IG_TOKEN 을 키로 암호화돼 있으면 그걸 풀어 씀. EAA 로 시작하면 graph.facebook.com, IG 로 시작하면 graph.instagram.com.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const STATE = path.join(dir, 'state.json');
const ENC = path.join(dir, 'token.enc');
const OUT = path.join(dir, 'insights.json');
const VERSION = 'v23.0';

const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return d; } };

function getToken(master) {
  if (fs.existsSync(ENC)) {
    try {
      const tok = execFileSync('openssl', ['enc', '-aes-256-cbc', '-pbkdf2', '-iter', '200000', '-a', '-A', '-d', '-pass', 'env:K'],
        { input: fs.readFileSync(ENC), env: { ...process.env, K: master }, stdio: ['pipe', 'pipe', 'ignore'] }).toString().trim();
      if (tok) return tok;
    } catch { console.log('token.enc 를 못 풀어서 IG_TOKEN 그대로 사용'); }
  }
  return master;
}

async function main() {
  const master = (process.env.IG_TOKEN || '').trim();
  if (!master) { console.log('IG_TOKEN 없음 → 통계 건너뜀'); return; }
  const TOKEN = getToken(master);
  const secrets = [master, TOKEN];
  const scrub = s => secrets.reduce((a, t) => a.split(t).join('***'), String(s));
  const HOST = process.env.IG_API_HOST || (TOKEN.startsWith('IG') ? 'graph.instagram.com' : 'graph.facebook.com');
  const API = process.env.IG_API_BASE || `https://${HOST}/${VERSION}`;

  async function get(p, params = {}) {
    const q = new URLSearchParams({ ...params, access_token: TOKEN });
    const res = await fetch(`${API}/${p}?${q}`, { signal: AbortSignal.timeout(30000) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error) throw new Error(scrub((json.error && json.error.message) || `HTTP ${res.status}`));
    return json;
  }
  const pick = data => Object.fromEntries((data || []).map(m => [m.name,
    m.total_value ? m.total_value.value : (m.values && m.values.length ? m.values[m.values.length - 1].value : null)]));
  // 여러 지표를 한 번에 요청하고, 실패하면 하나씩 다시 요청 (안 되는 건 errors 에 이유만)
  async function insights(p, metrics, extra = {}) {
    try { return pick((await get(`${p}/insights`, { metric: metrics.join(','), ...extra })).data); }
    catch {
      const r = {};
      for (const m of metrics) {
        try { Object.assign(r, pick((await get(`${p}/insights`, { metric: m, ...extra })).data)); }
        catch (e) { (r.errors ||= {})[m] = e.message; }
      }
      return r;
    }
  }

  const state = readJson(STATE, { posted: {} });
  const out = readJson(OUT, {});
  out.account ||= {}; out.daily ||= {}; out.media ||= {};
  const now = new Date();
  const kstDate = d => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
  const today = kstDate(now);
  out.updated_at = now.toISOString();

  // 계정
  const errors = {};
  let USER = (process.env.IG_USER_ID || '').trim();
  // EAA 토큰인데 IG_USER_ID 가 없으면 post_reels.py 와 같은 순서로 인스타 계정 id 찾기
  if (!USER && !HOST.includes('instagram')) {
    const tryGet = async (p, params) => { try { return await get(p, params); } catch { return {}; } };
    USER = ((await tryGet('me/assigned_instagram_accounts')).data || [])[0]?.id || '';
    if (!USER) USER = ((await tryGet('me/accounts', { fields: 'instagram_business_account{id}' })).data || [])
      .map(pg => pg.instagram_business_account?.id).find(Boolean) || '';
    if (!USER) for (const b of (await tryGet('me/businesses', { fields: 'id' })).data || []) {
      for (const edge of ['instagram_business_accounts', 'owned_instagram_accounts']) {
        USER ||= ((await tryGet(`${b.id}/${edge}`, { fields: 'id' })).data || [])[0]?.id || '';
      }
    }
  }
  try {
    const fields = 'username,followers_count,follows_count,media_count';
    const a = HOST.includes('instagram') ? await get('me', { fields: `user_id,${fields}` })
      : USER ? await get(USER, { fields: `id,${fields}` }) : null;
    if (!a) throw new Error('IG_USER_ID 가 없어서 계정을 못 찾음');
    USER = a.user_id || a.id || USER;
    out.account = { username: a.username, followers: a.followers_count, following: a.follows_count, posts: a.media_count, at: now.toISOString() };
    console.log('account', JSON.stringify(out.account));
  } catch (e) { errors.account = e.message; console.log('account error', e.message); }

  // 오늘(한국 날짜 0시부터 지금까지)
  const day = { followers: errors.account ? null : out.account.followers ?? null };
  const prev = Object.keys(out.daily).filter(d => d < today).sort().pop();
  if (prev && out.daily[prev].followers != null && day.followers != null) day.followers_change = day.followers - out.daily[prev].followers;
  if (USER) {
    const range = { period: 'day', metric_type: 'total_value',
      since: String(Math.floor(Date.parse(`${today}T00:00:00+09:00`) / 1000)), until: String(Math.floor(now / 1000)) };
    const dayMetrics = ['reach', 'views', 'profile_views', 'profile_links_taps', 'accounts_engaged'];
    let d1 = await insights(USER, dayMetrics, range);
    // 오늘 0시~지금 구간이 비어서 오면 기간 없이(인스타 기본값: 최근 하루) 다시 요청
    if (!dayMetrics.some(m => d1[m] != null)) {
      const { since, until, ...noRange } = range;
      const d2 = await insights(USER, dayMetrics, noRange);
      if (dayMetrics.some(m => d2[m] != null)) d1 = { ...d2, range: 'last_24h' };
    }
    Object.assign(day, d1);
    try {
      const r = await get(`${USER}/insights`, { metric: 'follows_and_unfollows', breakdown: 'follow_type', ...range });
      const tv = (r.data && r.data[0] && r.data[0].total_value) || {};
      const res = ((tv.breakdowns && tv.breakdowns[0] && tv.breakdowns[0].results) || []);
      const by = Object.fromEntries(res.map(x => [x.dimension_values[0], x.value]));
      day.follows = by.FOLLOWER ?? 0; day.unfollows = by.NON_FOLLOWER ?? 0;
    } catch (e) { (day.errors ||= {}).follows_and_unfollows = e.message; }
  }
  if (Object.keys(errors).length) day.errors = { ...errors, ...day.errors };
  day.at = now.toISOString();
  const { errors: _e, ...earlier } = out.daily[today] || {};
  for (const k of Object.keys(day)) if (day[k] == null) delete day[k];
  out.daily[today] = { ...earlier, ...day };
  console.log('today', today, JSON.stringify(day));

  // 게시물별
  for (const [id, p] of Object.entries(state.posted || {})) {
    if (!p || !p.media_id) continue;
    // 이번에 못 가져온 숫자는 지난번 값을 그대로 두고, errors 에 이번 실패 이유만 남김
    const { errors: _old, ...last } = out.media[id] || {};
    const m = { ...last, media_id: p.media_id, posted_at: p.at };
    try {
      const f = await get(p.media_id, { fields: 'media_product_type,permalink,like_count,comments_count' });
      Object.assign(m, { type: f.media_product_type, link: f.permalink, likes: f.like_count, comments: f.comments_count });
    } catch (e) { (m.errors ||= {}).fields = e.message; }
    const metrics = m.type === 'FEED'
      ? ['views', 'reach', 'saved', 'shares', 'total_interactions', 'profile_visits', 'follows']
      : ['views', 'reach', 'saved', 'shares', 'total_interactions', 'ig_reels_avg_watch_time'];
    const ins = await insights(p.media_id, metrics);
    if (ins.errors) { m.errors = { ...m.errors, ...ins.errors }; delete ins.errors; }
    Object.assign(m, ins);
    if (typeof m.ig_reels_avg_watch_time === 'number') m.avg_watch_sec = Math.round(m.ig_reels_avg_watch_time / 100) / 10;
    m.at = now.toISOString();
    out.media[id] = m;
    console.log(id, JSON.stringify(m));
  }

  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log('저장: reels/insights.json');
}

// 어떤 일이 있어도 실행은 성공으로 끝냄
try { await main(); } catch (e) { console.log('통계 실패(무시):', e && e.message); }
