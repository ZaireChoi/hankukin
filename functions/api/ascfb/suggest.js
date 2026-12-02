/* ASCEND 번역 수정 제안 (Cloudflare Pages Functions)
   POST /api/ascfb/suggest  { lang, where, orig, sugg, note, did, v }
   - 사용자 요청 12-02: 아랍어·태국어 원어민 검토가 없으니, 수정 제안을 받고 쿠폰(감사 우편)을 준다.
   - Firestore ascend_tr/{자동 id} 에 저장(서비스 계정 GP_SA_JSON, 조선좀비 기록과 같은 방식). 개인정보(이메일·IP) 저장 안 함.
   - 하루 상한: ascend_tr_day/{YYYYMMDD}.n 이 400 넘으면 받지 않음. 저장이 안 되면 Cloudflare 기록(console)과 최근 200건 캐시에 남긴다.
   - 관리자 보기: GET + Firebase 로그인 토큰(관리자 메일만) → 최근 제안 목록. */
const PROJECT = 'hankukin-play';
const DAY_CAP = 400;
const LANGS = ['ko', 'en', 'ja', 'zh-TW', 'fr', 'es', 'pt', 'vi', 'id', 'th', 'ar'];
const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const enc = s => new TextEncoder().encode(s);
const b64u = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64uDec = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
let TOK = null;
async function saToken(sa) {
  if (TOK && TOK.exp > Date.now() + 60000) return TOK.v;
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
const vf = x => !x ? null : 'stringValue' in x ? x.stringValue : 'integerValue' in x ? +x.integerValue : 'doubleValue' in x ? x.doubleValue : 'booleanValue' in x ? x.booleanValue : 'mapValue' in x ? Object.fromEntries(Object.entries(x.mapValue.fields || {}).map(([k, y]) => [k, vf(y)])) : null;
const RK = 'https://ascfb.local/recent';
async function pushRecent(rec) { try { const c = caches.default; const old = await c.match(RK); let a = []; if (old) a = await old.json().catch(() => []); a.unshift(rec); a = a.slice(0, 200); await c.put(RK, new Response(JSON.stringify(a), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=604800' } })); } catch (e) {} }
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n || 200);

export async function onRequestPost({ request, env }) {
  const txt = await request.text().catch(() => '');
  if (!txt || txt.length > 5000) return J({ ok: false, code: 'SIZE' }, 400);
  let b; try { b = JSON.parse(txt); } catch (e) { return J({ ok: false, code: 'BAD_JSON' }, 400); }
  const rec = { lang: S(b.lang, 6), where: S(b.where, 120), orig: S(b.orig, 600), sugg: S(b.sugg, 600), note: S(b.note, 400), did: S(b.did, 24), v: S(b.v, 12), t: new Date().toISOString(), id: crypto.randomUUID().replace(/-/g, '').slice(0, 20), st: 'new' };
  if (LANGS.indexOf(rec.lang) < 0) return J({ ok: false, code: 'LANG' }, 400);
  if (rec.sugg.length < 2 || rec.sugg === rec.orig) return J({ ok: false, code: 'EMPTY' }, 400);
  const day = rec.t.slice(0, 10).replace(/-/g, '');
  await pushRecent(rec);
  let sa; try { sa = JSON.parse(env.GP_SA_JSON || ''); } catch (e) { sa = null; }
  if (!sa) { console.log('ascfb', JSON.stringify(rec)); return J({ ok: true, mode: 'log', id: rec.id }); }
  try {
    const H = { authorization: 'Bearer ' + await saToken(sa), 'content-type': 'application/json' };
    const dr = await fetch(FS + '/ascend_tr_day/' + day, { headers: H });
    let n = 0; if (dr.ok) { const d = await dr.json().catch(() => ({})); n = +(((d.fields || {}).n || {}).integerValue || 0); }
    if (n >= DAY_CAP) return J({ ok: false, code: 'DAY_CAP' }, 429);
    await fetch(FS + '/ascend_tr_day/' + day + '?updateMask.fieldPaths=n', { method: 'PATCH', headers: H, body: JSON.stringify({ fields: { n: { integerValue: String(n + 1) } } }) });
    const fields = {}; for (const [k, v] of Object.entries(rec)) fields[k] = { stringValue: v };
    const wr = await fetch(FS + '/ascend_tr?documentId=' + rec.id, { method: 'POST', headers: H, body: JSON.stringify({ fields }) });
    if (!wr.ok) { console.log('ascfb', JSON.stringify(rec)); return J({ ok: true, mode: 'log', id: rec.id }); }
    return J({ ok: true, mode: 'fs', id: rec.id });
  } catch (e) { console.log('ascfb', JSON.stringify(rec)); return J({ ok: true, mode: 'log', id: rec.id }); }
}
export async function onRequestGet({ request, env }) {
  const tok = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!tok) return J({ ok: true, service: 'ascfb', configured: !!env.GP_SA_JSON });
  let u; try { u = await verifyIdToken(tok); } catch (e) { return J({ ok: false, code: 'LOGIN_REQUIRED' }, 401); }
  if (!u.email || !u.email_verified || !ADMIN_H.includes(await sha256(u.email))) return J({ ok: false, code: 'NOT_ADMIN' }, 403);
  let cached = []; try { const old = await caches.default.match(RK); if (old) cached = await old.json(); } catch (e) {}
  let items = null;
  try { const sa = JSON.parse(env.GP_SA_JSON || ''); const H = { authorization: 'Bearer ' + await saToken(sa), 'content-type': 'application/json' };
    const r = await fetch(FS + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'ascend_tr' }], orderBy: [{ field: { fieldPath: 't' }, direction: 'DESCENDING' }], limit: 300 } }) });
    if (r.ok) items = (await r.json()).filter(x => x.document).map(x => vf({ mapValue: { fields: x.document.fields } }));
  } catch (e) {}
  return J({ ok: true, fs: !!items, items: items || cached });
}
