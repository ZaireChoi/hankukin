/* LIVE1 조선좀비 운영 설정 읽기 (Cloudflare Pages Functions)
   GET /api/kzlive/config        → { ok, now, config, events, notices }  (시험 표시(test:true) 항목은 뺌)
   GET /api/kzlive/config?test=1 → 시험 항목 포함(관리자 기기 시험용, 숨길 비밀은 없음)
   - Firestore kz_live/config · kz_live/events · kz_live/notices 를 서비스 계정으로 읽는다(게임용 규칙에 kz_live 가 없어 클라이언트 읽기·쓰기 모두 막힘).
   - 데이터센터마다 60초 캐시 → 이용자가 많아도 Firestore 읽기는 1분에 3번 남짓. 게임은 시작 1번 + 로비 30분 간격으로만 부름.
   - 우편 대상(to): 기기 번호(did, 무작위)는 그대로, 계정(uid)은 해시 앞 12자만 내보냄. 받기는 claim 서버가 다시 확인. */
const PROJECT = 'hankukin-play';
const J = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, h || {}) });
const enc = s => new TextEncoder().encode(s);
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc(String(s))));
const b64u = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64uDec = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const ADMIN_H = ['1e0c8a2cfea8762da8a66aa642bd97ee25ffc1fbe7c68ebe066178b99e9b7e17'];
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
const isAdminTok = async u => !!(u && u.email && u.email_verified && ADMIN_H.includes(await sha256(String(u.email).toLowerCase())));
let TOK = null;
async function saToken(env) {
  if (TOK && TOK.exp > Date.now() + 60000) return TOK.v;
  const sa = JSON.parse(env.GP_SA_JSON || '');
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(enc(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claim = b64u(enc(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })));
  const pem = String(sa.private_key || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc(head + '.' + claim));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + head + '.' + claim + '.' + b64u(sig) });
  const t = await r.json().catch(() => ({}));
  if (!r.ok || !t.access_token) throw new Error('TOKEN_FAIL');
  TOK = { v: t.access_token, exp: Date.now() + (t.expires_in || 3600) * 1000 };
  return TOK.v;
}
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
const H = async env => ({ Authorization: 'Bearer ' + await saToken(env), 'Content-Type': 'application/json' });
/* 운영 문서는 { j: JSON 글자, t: 고친 때 } 한 칸으로 보관 */
async function getDoc(env, path) { const r = await fetch(FS + '/' + path, { headers: await H(env) }); if (r.status === 404) return null; if (!r.ok) throw new Error('FS' + r.status); const f = (await r.json()).fields || {}; try { return JSON.parse((f.j && f.j.stringValue) || 'null'); } catch (e) { return null; } }
async function putDoc(env, path, obj) { const r = await fetch(FS + '/' + path + '?updateMask.fieldPaths=j&updateMask.fieldPaths=t', { method: 'PATCH', headers: await H(env), body: JSON.stringify({ fields: { j: { stringValue: JSON.stringify(obj) }, t: { timestampValue: new Date().toISOString() } } }) }); if (!r.ok) throw new Error('FS' + r.status + ' ' + (await r.text()).slice(0, 120)); return true; }
const CK = test => 'https://kzlive.local/config' + (test ? '_t' : '');
const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v || 0)));
const cleanRw = rw => { const o = {}; const M = { jade: 100000, coin: 10000000, stone: 100000, torch: 1000, lsh: 1000 }; for (const k in M) if (rw && +rw[k] > 0) o[k] = clamp(rw[k], 0, M[k]); return o; };

const strip = async (o, test) => {
  if (!o) return o; const f = a => (a || []).filter(x => x && (test || !x.test)); const c = JSON.parse(JSON.stringify(o));
  if (c.list) c.list = f(c.list);
  if (c.mails) { c.mails = f(c.mails); for (const m of c.mails) { const to = Array.isArray(m.to) ? m.to : []; m.toN = to.length; m.dids = to.filter(x => /^did:/.test(x)).map(x => x.slice(4)); m.uh = []; for (const x of to) if (/^uid:/.test(x)) m.uh.push((await sha256('kzu:' + x.slice(4))).slice(0, 12)); delete m.to; } }   /* uid 원문은 내보내지 않음(해시 앞 12자만) */
  if (c.maint && c.maint.test && !test) c.maint = { on: false };
  return c;
};
export async function onRequestGet({ request, env }) {
  const test = new URL(request.url).searchParams.get('test') === '1';
  try { const hit = await caches.default.match(CK(test)); if (hit) { const j = await hit.json(); j.now = Date.now(); j.cache = 1; return J(j, 200, { 'cache-control': 'public, max-age=30' }); } } catch (e) {}
  if (!env.GP_SA_JSON) return J({ ok: false, code: 'NO_SA' }, 503);
  let config = null, events = null, notices = null;
  try { [config, events, notices] = await Promise.all(['kz_live/config', 'kz_live/events', 'kz_live/notices'].map(p => getDoc(env, p))); }
  catch (e) { return J({ ok: false, code: 'FS', why: String(e && e.message || e).slice(0, 80) }, 503); }
  const out = { ok: true, config: await strip(config || {}, test), events: await strip(events || { list: [] }, test), notices: await strip(notices || { list: [] }, test) };
  try { await caches.default.put(CK(test), new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' } })); } catch (e) {}
  out.now = Date.now();
  return J(out, 200, { 'cache-control': 'public, max-age=30' });
}
export const onRequest = () => J({ ok: false, code: 'METHOD' }, 405);
