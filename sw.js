// 근무달력 서비스워커 - 앱 껍데기를 저장해 두어 오프라인에서도 열리게 함
const CACHE = 'shiftcal-v62';
const SHELL = ['./', 'index.html', 'cloud.js', 'link.js', 'qr.js', 'quickadd.js', 'help.html', 'privacy.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/xmas-icon.png'];

// 새 판을 받을 때는 브라우저에 남은 옛 파일을 쓰지 않습니다(cache: 'reload'). 새 화면과 옛 파일이 섞이는 것을 막아요.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 페이지 이동: 네트워크 우선(업데이트가 바로 보이게), 실패하면 저장본
  if (req.mode === 'navigate') {
    const root = new URL('./', location.href).pathname; // 달력 주소만. 아래 폴더의 다른 페이지를 달력 저장본에 덮어쓰지 않게
    const isApp = req.destination !== 'iframe' && (url.pathname === root || url.pathname === root + 'index.html');
    e.respondWith(fetch(req).then(r => { if (isApp && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); } return r; })
      // 인터넷이 없을 때: 사용법·개인정보 화면은 그 화면 저장본, 나머지는 달력
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.destination === 'iframe' ? Response.error() : caches.match('index.html')))));
    return;
  }
  // 같은 사이트 파일과 글꼴: 저장본 우선
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || (url.hostname === 'www.gstatic.com' && url.pathname.indexOf('/firebasejs/') === 0)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    }).catch(() => hit)));
  }
});
