// BTC 매매 연습 — 서비스 워커 (오프라인 실행용)
// 프로그램을 고쳐서 다시 올릴 때 VERSION 숫자를 올리면 아이패드에 새 버전이 반영됩니다.
const VERSION = 'v30';
const SHELL = `shell-${VERSION}`;
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './lib/lightweight-charts.standalone.production.js',
];

self.addEventListener('install', e => {
  // cache:'reload' — 브라우저 캐시에 남은 옛 파일이 아니라 서버의 최신 파일을 저장
  e.waitUntil(caches.open(SHELL)
    .then(c => c.addAll(SHELL_FILES.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // 옛 화면 저장본과, 예전 버전이 쌓아 둔 시세 저장본(data-*)을 지움
  // (시세 데이터는 앱이 기기 저장소(IndexedDB)에 따로 저장하므로 여기서는 저장하지 않음)
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => (k.startsWith('shell-') && k !== SHELL) || k.startsWith('data-')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // 시세 데이터(바이낸스 등 다른 주소)는 서비스 워커를 거치지 않고 바로 인터넷으로
  if (url.origin !== self.location.origin) return;

  // 앱 화면·라이브러리: 저장본을 바로 쓰고, 뒤에서 최신본으로 갱신
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cached => {
      const net = fetch(e.request).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(SHELL).then(c => c.put(e.request, copy)); }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
