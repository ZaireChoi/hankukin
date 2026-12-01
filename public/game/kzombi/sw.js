/* LD1 처용, 조선좀비 서비스 워커 (2026-12-02)
   - 게임 정적 파일(js·css·그림·효과음·manifest): 캐시 우선. 게임 판(?v)이 바뀌면 처음 한 번 뒤에서 조용히 다시 확인(ETag → 바뀐 것만 받음).
   - index.html(화면 이동): 네트워크 우선(새 판 바로 반영), 끊겼을 때만 저장본.
   - 캐시 금지: /api/·결제(pay/)·관리자·계정·외부 주소·no-store 요청·배경음악 구간 요청(Range).
   - 긴급 해제: 아래 KILL 을 true 로 올리면 다음 접속에 캐시를 모두 지우고 스스로 해제한다. 주소에 ?nosw=1 을 붙여도 해제(index 쪽).
   - 버전 확인: postMessage({t:'kzsw'}) → {swv, gv, cur} */
const KILL = false;                       /* LD1-kill 긴급 해제 스위치 */
const SWV = 'ld1-1';                      /* 서비스 워커 코드 판 */
const GV = new URL(self.location.href).searchParams.get('gv') || '0';   /* 등록한 게임 판(index ?v) */
let CUR = GV;                             /* 요청에서 본 가장 새 게임 판 */
const C_ST = 'kz-static-v1', C_PG = 'kz-page-v1';
const BASE = new URL('./', self.location.href).pathname;   /* /game/kzombi/ */
const STATIC_RE = /\.(js|css|webp|png|jpg|jpeg|gif|svg|ogg|mp3|wav|json|webmanifest|woff2?)$/i;
const NO_RE = /\/(api|pay|admin|account)(\/|-|\.|$)/i;
const VRE = /[?&]v=(\d{8}[a-z])\b/;

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    if (KILL) {                                                          /* LD1-kill2 */
      await Promise.all(ks.filter(k => k.indexOf('kz-') === 0).map(k => caches.delete(k)));
      await self.registration.unregister();
      const cs = await self.clients.matchAll({ type: 'window' }); cs.forEach(c => { try { c.navigate(c.url); } catch (e) {} });
      return;
    }
    await Promise.all(ks.filter(k => k.indexOf('kz-') === 0 && k !== C_ST && k !== C_PG).map(k => caches.delete(k)));
    await sweep(GV);
    await self.clients.claim();
  })());
});
/* 옛 게임 판(?v=YYYYMMDDx)이 붙은 파일 정리: 지금 판과 다른 것은 지움(그림의 자체 ?v=숫자 는 그대로) */
async function sweep(keep) {
  try { const c = await caches.open(C_ST); const ks = await c.keys(); let n = 0;
    for (const r of ks) { const m = VRE.exec(r.url); if (m && m[1] !== keep && m[1] < keep) { await c.delete(r); n++; } }
    if (ks.length - n > 2500) { for (const r of ks.slice(0, ks.length - n - 2000)) await c.delete(r); }   /* 너무 많으면 오래된 것부터 */
  } catch (e) {}
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.t === 'kzsw' && e.source) e.source.postMessage({ t: 'kzsw', swv: SWV, gv: GV, cur: CUR, kill: KILL });
  if (d.t === 'kzsw-clear') e.waitUntil((async () => { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.indexOf('kz-') === 0).map(k => caches.delete(k))); })());
});

self.addEventListener('fetch', e => {
  if (KILL) return;
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url); if (u.origin !== self.location.origin || u.pathname.indexOf(BASE) !== 0) return;
  const rel = u.pathname.slice(BASE.length);
  if (NO_RE.test('/' + rel) || u.searchParams.has('nosw') || u.pathname.endsWith('/sw.js')) return;
  if (req.mode === 'navigate') { if (rel === '' || rel === 'index.html') e.respondWith(page(req)); return; }
  if (req.cache === 'no-store' || req.headers.has('range') || !STATIC_RE.test(u.pathname)) return;   /* manifest.json(no-store)·배경음악 구간 요청은 그대로 */
  const m = VRE.exec(u.search); if (m && m[1] > CUR) CUR = m[1];
  e.respondWith(stat(e, req));
});

async function page(req) {
  try { const r = await fetch(req, { cache: 'no-store' }); if (r && r.ok && r.type === 'basic') { const c = await caches.open(C_PG); c.put(BASE, r.clone()); } return r; }
  catch (err) { const c = await caches.open(C_PG); const hit = await c.match(BASE); if (hit) return hit; throw err; }
}
async function stat(e, req) {
  const c = await caches.open(C_ST); const hit = await c.match(req);
  if (hit) {
    if ((hit.headers.get('x-kz-gv') || '') < CUR) e.waitUntil(refresh(c, req, hit));   /* 새 판이면 한 번 뒤에서 확인 */
    return hit;
  }
  const r = await fetch(req); if (r && r.ok && r.status === 200 && r.type === 'basic') e.waitUntil(keep(c, req, r.clone()));
  return r;
}
async function keep(c, req, r) {
  try { const h = new Headers(r.headers); h.set('x-kz-gv', CUR); const b = await r.blob(); await c.put(req, new Response(b, { status: 200, statusText: 'OK', headers: h })); } catch (e) {}
}
async function refresh(c, req, hit) {
  try { const r = await fetch(req, { cache: 'no-cache' }); if (r && r.ok && r.status === 200) await keep(c, req, r); } catch (e) {}
}
