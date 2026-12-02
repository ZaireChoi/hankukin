/* LIVE1 조선좀비 운영 보상 받기 — 로그인 이용자. 계정당 한 번(Firestore kz_live_claim/{uid}_{종류}_{id} 문서 만들기, 이미 있으면 거절).
   POST /api/kzlive/claim  헤더 Authorization: Bearer <Firebase ID 토큰>  본문 { kind:'mail'|'season', id }
   - mail: kz_live/config 의 mails 에서 그 우편을 찾아 켜짐·기간·대상(전체 또는 uid:목록) 확인 → 보상
   - season: kz_live_season/s{번호} 결과에서 내 순위 → 칭호 번호(0 패왕·1 명장·2 용사·3 수호자)·옥
   답 { ok, rw, ti?, rank? } / { ok:false, code:'USED'|'NONE'|'LOGIN_REQUIRED'|'NOFS' } */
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

export async function onRequestPost({ request, env }) {
  let u; try { u = await verifyIdToken((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')); } catch (e) { return J({ ok: false, code: 'LOGIN_REQUIRED' }, 401); }
  let b; try { b = await request.json(); } catch (e) { return J({ ok: false, code: 'BAD_JSON' }, 400); }
  const kind = b.kind === 'season' ? 'season' : b.kind === 'mail' ? 'mail' : ''; const id = String(b.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  if (!kind || !id) return J({ ok: false, code: 'BAD' }, 400);
  if (!env.GP_SA_JSON) return J({ ok: false, code: 'NOFS' }, 503);
  const uid = u.sub; let out;
  try {
    if (kind === 'mail') {
      const c = await getDoc(env, 'kz_live/config') || {}; const m = (c.mails || []).find(x => x && String(x.id) === id);
      const now = Date.now();
      if (!m || m.on === false || (m.start && now < Date.parse(m.start)) || (m.until && now > Date.parse(m.until))) return J({ ok: false, code: 'NONE' }, 404);
      const to = Array.isArray(m.to) ? m.to : [];
      if (to.length && !to.includes('uid:' + uid)) return J({ ok: false, code: 'NONE' }, 404);   /* 기기(did:) 대상 우편은 게임이 기기에서 확인 */
      out = { ok: true, rw: cleanRw(m.rw) };
    } else {
      const no = clamp(id.replace(/\D/g, ''), 1, 9999); const s = await getDoc(env, 'kz_live_season/s' + no);
      const me = s && s.r && s.r[uid]; if (!me) return J({ ok: false, code: 'NONE' }, 404);
      out = { ok: true, no, rank: me[0], ti: me[2], rw: cleanRw({ jade: me[3] }) };
    }
    const did = (uid + '_' + kind + '_' + id).replace(/[^A-Za-z0-9_-]/g, '');
    const r = await fetch(FS + '/kz_live_claim?documentId=' + did, { method: 'POST', headers: await H(env), body: JSON.stringify({ fields: { uid: { stringValue: uid }, kind: { stringValue: kind }, id: { stringValue: id }, t: { timestampValue: new Date().toISOString() } } }) });
    if (r.status === 409) return J({ ok: false, code: 'USED' }, 409);
    if (!r.ok) return J({ ok: false, code: 'NOFS' }, 503);
    return J(out);
  } catch (e) { return J({ ok: false, code: 'NOFS', why: String(e && e.message || e).slice(0, 80) }, 503); }
}
export const onRequest = () => J({ ok: false, code: 'METHOD' }, 405);
