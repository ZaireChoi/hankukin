/* 조선좀비 플레이 기록·퍼널·의견 수집 (검증 갈래, 2026-12-03)
   - 게임(js/kzlog.js)이 판 끝(run)·단계(step)·의견(fb)을 POST 로 보낸다.
   - 개인정보 없음: 계정·이메일·IP 저장 안 함. 기기 구분은 이 기기에서 만든 무작위 번호(did)뿐.
   - 저장: Cloudflare 캐시(데이터센터마다 따로, 7일). run 3000건·step 4000건·fb 400건까지 최근 것만.
   - 하루 상한: 종류마다 하루 6000건(대략, 캐시 카운터).
   - 관리자 보기: GET + Firebase 로그인 토큰(관리자 메일만, report.js 와 같은 방식). */
const PROJECT = 'hankukin-play';
const CAP = { run: 3000, step: 4000, fb: 400 }, DAY_CAP = 6000;
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const enc = s => new TextEncoder().encode(s);
const b64uDec = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const ADMIN_H = ['1e0c8a2cfea8762da8a66aa642bd97ee25ffc1fbe7c68ebe066178b99e9b7e17'];
const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc(String(s).toLowerCase())))].map(b => b.toString(16).padStart(2, '0')).join('');
let JWKS = null;
async function verifyIdToken(tok) {
  const p = String(tok || '').split('.'); if (p.length !== 3) throw new Error('BAD_TOKEN');
  const head = JSON.parse(new TextDecoder().decode(b64uDec(p[0]))), body = JSON.parse(new TextDecoder().decode(b64uDec(p[1])));
  const now = Math.floor(Date.now() / 1000);
  if (head.alg !== 'RS256' || body.aud !== PROJECT || body.iss !== 'https://securetoken.google.com/' + PROJECT || !body.sub || body.exp < now || body.iat > now + 300) throw new Error('BAD_TOKEN');
  if (!JWKS || JWKS.exp < Date.now()) { const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); JWKS = { keys: (await r.json()).keys || [], exp: Date.now() + 3600e3 }; }
  const jwk = JWKS.keys.find(k => k.kid === head.kid); if (!jwk) throw new Error('BAD_TOKEN');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uDec(p[2]), enc(p[0] + '.' + p[1])))) throw new Error('BAD_TOKEN');
  return body;
}
const KEY = k => 'https://kzrun.local/' + k;
async function getList(k) { try { const r = await caches.default.match(KEY(k)); return r ? await r.json() : []; } catch (e) { return []; } }
async function putJson(k, v) { try { await caches.default.put(KEY(k), new Response(JSON.stringify(v), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=604800' } })); } catch (e) {} }
const S = (v, n) => String(v == null ? '' : v).slice(0, n || 80);
const N = v => (isFinite(+v) ? Math.round(+v * 100) / 100 : 0);
const A = (v, n, m) => (Array.isArray(v) ? v.slice(0, n).map(x => S(Array.isArray(x) ? x.join(':') : x, m || 24)) : []);

function clean(b) {
  const base = { k: S(b.k, 6), did: S(b.did, 16), v: S(b.v, 16), app: S(b.app, 6), lang: S(b.lang, 4), q: S(b.q, 6), dev: S(b.dev, 60), w: N(b.w), h: N(b.h), t: new Date().toISOString() };
  if (b.k === 'run') return Object.assign(base, { ch: N(b.ch), act: N(b.act), mode: S(b.mode, 12), nm: b.nm ? 1 : 0, win: b.win ? 1 : 0, why: S(b.why, 24), time: N(b.time), lv: N(b.lv), sh: N(b.sh), hp: N(b.hp), wave: N(b.wave), waves: N(b.waves), heroes: A(b.heroes, 2, 16), cards: A(b.cards, 30, 20), fps: N(b.fps), plays: N(b.plays), stars: N(b.stars), retry: N(b.retry), perf: (b.perf && typeof b.perf === 'object') ? Object.fromEntries(Object.entries(b.perf).filter(([k, v]) => /^[a-z_A-Z0-9]{1,16}$/.test(k) && typeof v === 'number' && isFinite(v)).slice(0, 60).map(([k, v]) => [k, Math.round(v * 10) / 10])) : null });   /* LAG6-store */
  if (b.k === 'step') return Object.assign(base, { s: S(b.s, 24), ch: N(b.ch), plays: N(b.plays) });
  if (b.k === 'fb') return Object.assign(base, { m: S(b.m, 400), ch: S(b.ch, 12), ph: S(b.ph, 10) });
  return null;
}

export async function onRequestPost({ request }) {
  const txt = await request.text().catch(() => '');
  if (!txt || txt.length > 4000) return J({ ok: false, code: 'SIZE' }, 400);
  let b; try { b = JSON.parse(txt); } catch (e) { return J({ ok: false, code: 'BAD_JSON' }, 400); }
  const rec = clean(b || {}); if (!rec) return J({ ok: false, code: 'KIND' }, 400);
  if (rec.k === 'fb' && !rec.m.trim()) return J({ ok: false, code: 'EMPTY' }, 400);
  const day = rec.t.slice(0, 10).replace(/-/g, ''), dk = 'day_' + rec.k + '_' + day;
  const cnt = await getList(dk); const n = (cnt && cnt.n) || 0;
  if (n >= DAY_CAP) return J({ ok: true, mode: 'cap' });
  await putJson(dk, { n: n + 1 });
  const a = await getList(rec.k); a.unshift(rec); await putJson(rec.k, a.slice(0, CAP[rec.k]));
  return J({ ok: true });
}
export async function onRequestGet({ request }) {
  const tok = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  let u; try { u = await verifyIdToken(tok); } catch (e) { return J({ ok: false, code: 'LOGIN_REQUIRED' }, 401); }
  if (!u.email || !u.email_verified || !ADMIN_H.includes(await sha256(u.email))) return J({ ok: false, code: 'NOT_ADMIN' }, 403);
  const [run, step, fb] = await Promise.all([getList('run'), getList('step'), getList('fb')]);
  return J({ ok: true, run, step, fb, note: 'Cloudflare 데이터센터별 최근 기록(7일)' });
}
export const onRequest = () => J({ ok: false, code: 'METHOD' }, 405);
