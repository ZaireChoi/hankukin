/* LIVE1 조선좀비 운영 쓰기 — 관리자(메일 해시 인증)만. 관리자 페이지 '운영' 탭이 부른다.
   POST /api/kzlive/admin  헤더 Authorization: Bearer <Firebase ID 토큰>  본문 { act, ... }
   act: get | save{doc:'config'|'events'|'notices', data} | coupon{code,jade,rep,until,admin} | couponOff{code} | fbSet{id,st,memo} | seasonGet{no} | seasonClose{no,boards[],rw[],force}
   Firestore 쓰기는 서비스 계정만(게임용 규칙에는 kz_live 가 없어서 클라이언트는 읽기·쓰기 모두 막힘). */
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

const DOCS = { config: 'kz_live/config', events: 'kz_live/events', notices: 'kz_live/notices' };
const TITLES = [[1, 1], [2, 3], [4, 10], [11, 100]];
export async function onRequestPost({ request, env }) {
  let u; try { u = await verifyIdToken((request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')); } catch (e) { return J({ ok: false, code: 'LOGIN_REQUIRED' }, 401); }
  if (!(await isAdminTok(u))) return J({ ok: false, code: 'NOT_ADMIN' }, 403);
  let b; try { b = await request.json(); } catch (e) { return J({ ok: false, code: 'BAD_JSON' }, 400); }
  if (!env.GP_SA_JSON) return J({ ok: false, code: 'NO_SA' }, 503);
  try {
    if (b.act === 'get') { const [config, events, notices] = await Promise.all(Object.values(DOCS).map(p => getDoc(env, p))); return J({ ok: true, config: config || {}, events: events || { list: [] }, notices: notices || { list: [] } }); }
    if (b.act === 'save') {
      const p = DOCS[b.doc]; if (!p) return J({ ok: false, code: 'DOC' }, 400);
      const s = JSON.stringify(b.data || {}); if (s.length > 200000) return J({ ok: false, code: 'SIZE' }, 400);
      const d = JSON.parse(s);
      for (const x of (d.list || []).concat(d.mails || [])) {
        if (!x || typeof x !== 'object') continue;
        x.id = String(x.id || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40) || ('x' + Date.now().toString(36));
        if (x.rw) x.rw = cleanRw(x.rw);
        if (Array.isArray(x.st)) x.st = x.st.slice(0, 12).map(([n, rw]) => [clamp(n, 1, 1e9), cleanRw(rw)]);
        if (Array.isArray(x.days)) x.days = x.days.slice(0, 31).map(cleanRw);
        if (x.gold) x.gold = Math.max(1, Math.min(5, +x.gold || 1)); if (x.exp) x.exp = Math.max(1, Math.min(5, +x.exp || 1));
      }
      d.ver = Date.now(); await putDoc(env, p, d);
      for (const t of [0, 1]) { try { await caches.default.delete(CK(t)); } catch (e) {} }   /* 이 데이터센터 캐시는 바로 비움(다른 곳은 60초 안) */
      return J({ ok: true, ver: d.ver });
    }
    if (b.act === 'coupon') {
      const code = String(b.code || '').trim().toUpperCase(); if (!/^[A-Z0-9_-]{4,32}$/.test(code)) return J({ ok: false, code: 'BAD_CODE' }, 400);
      const id = 'h' + await sha256('kzcpn:' + code), f = { jade: { integerValue: String(clamp(b.jade, 0, 100000)) }, rep: { booleanValue: !!b.rep }, admin: { booleanValue: !!b.admin }, made: { timestampValue: new Date().toISOString() } };
      if (b.until) f.until = { stringValue: new Date(b.until).toISOString() };
      const r = await fetch(FS + '/kz_coupon_def?documentId=' + id, { method: 'POST', headers: await H(env), body: JSON.stringify({ fields: f }) });
      if (r.status === 409) return J({ ok: false, code: 'EXISTS' }, 409);
      if (!r.ok) return J({ ok: false, code: 'FS' + r.status }, 502);
      return J({ ok: true, id: id.slice(0, 9) });   /* 코드 원문은 어디에도 남기지 않음 */
    }
    if (b.act === 'couponOff') {
      const code = String(b.code || '').trim().toUpperCase(); const id = 'h' + await sha256('kzcpn:' + code);
      const r = await fetch(FS + '/kz_coupon_def/' + id + '?updateMask.fieldPaths=until&currentDocument.exists=true', { method: 'PATCH', headers: await H(env), body: JSON.stringify({ fields: { until: { stringValue: new Date(Date.now() - 1000).toISOString() } } }) });
      return J({ ok: r.ok, code: r.ok ? '' : 'FS' + r.status }, r.ok ? 200 : 404);
    }
    if (b.act === 'couponDel') {   /* 시험 쿠폰 지우기 */
      const code = String(b.code || '').trim().toUpperCase(); const id = 'h' + await sha256('kzcpn:' + code);
      const r = await fetch(FS + '/kz_coupon_def/' + id, { method: 'DELETE', headers: await H(env) });
      return J({ ok: r.ok }, r.ok ? 200 : 502);
    }
    if (b.act === 'fbSet') {
      const id = String(b.id || ''); if (!/^[a-z0-9_]{8,40}$/.test(id)) return J({ ok: false, code: 'ID' }, 400);
      const st = ['new', 'doing', 'done'].includes(b.st) ? b.st : 'new';
      const r = await fetch(FS + '/kz_feedback/' + id + '?updateMask.fieldPaths=st&updateMask.fieldPaths=memo&currentDocument.exists=true', { method: 'PATCH', headers: await H(env), body: JSON.stringify({ fields: { st: { stringValue: st }, memo: { stringValue: String(b.memo || '').slice(0, 300) } } }) });
      return J({ ok: r.ok, code: r.ok ? '' : 'FS' + r.status }, r.ok ? 200 : 404);
    }
    if (b.act === 'seasonGet') { const no = clamp(b.no, 1, 9999); const res = await getDoc(env, 'kz_live_season/s' + no); return J({ ok: true, res: res ? { no: res.no, n: res.n, at: res.at, top: res.top, boards: res.boards } : null }); }
    if (b.act === 'seasonDel') { const no = clamp(b.no, 1, 9999); const r = await fetch(FS + '/kz_live_season/s' + no, { method: 'DELETE', headers: await H(env) }); return J({ ok: r.ok }); }
    if (b.act === 'seasonClose') {
      /* 시즌 마감(수동, SEC2 3b '주 1회 작업'을 단추로): 시즌 주간 보드(공개 순위표 leaderboards/{보드}/entries) 점수를 uid 별로 더해 상위 100명 → 칭호·옥.
         SEC2 규칙 상한(처치 3,000,000) 밖 점수는 뺌. 결과는 kz_live_season/s{번호} 에 한 번만(force 일 때만 다시). 게임은 claim 서버로 계정당 1회 받음. */
      const no = clamp(b.no, 1, 9999), boards = (b.boards || []).filter(x => /^[A-Za-z0-9_-]{3,60}$/.test(x)).slice(0, 8);
      if (!boards.length) return J({ ok: false, code: 'BOARDS' }, 400);
      const old = await getDoc(env, 'kz_live_season/s' + no); if (old && !b.force) return J({ ok: false, code: 'DONE', res: { no, n: old.n, top: old.top } }, 409);
      const rw = (Array.isArray(b.rw) && b.rw.length === 4 ? b.rw : [1000, 600, 300, 100]).map(v => clamp(v, 0, 100000));
      const sum = {}, name = {}, seen = [];
      for (const bd of boards) {
        const r = await fetch(FS + '/leaderboards/' + bd + ':runQuery', { method: 'POST', headers: await H(env), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'entries' }], orderBy: [{ field: { fieldPath: 'score' }, direction: 'DESCENDING' }], limit: 300 } }) });
        if (!r.ok) { seen.push(bd + ':' + r.status); continue; } const a = await r.json(); let n = 0;
        for (const x of a) { if (!x.document) continue; const uid = x.document.name.split('/').pop(), f = x.document.fields || {}, sc = +((f.score || {}).integerValue || (f.score || {}).doubleValue || 0); if (!(sc > 0 && sc <= 3000000)) continue; sum[uid] = (sum[uid] || 0) + sc; name[uid] = (f.name || {}).stringValue || ''; n++; }
        seen.push(bd + ':' + n);
      }
      const top = Object.entries(sum).sort((p, q) => q[1] - p[1]).slice(0, 100);
      const res = { no, boards: seen, at: new Date().toISOString(), n: top.length, r: {} };
      top.forEach(([uid, sc], i) => { const rk = i + 1, ti = TITLES.findIndex(([a, z]) => rk >= a && rk <= z); res.r[uid] = [rk, sc, ti, rw[ti]]; });
      res.top = top.slice(0, 20).map(([uid, sc], i) => [i + 1, String(name[uid] || '').slice(0, 20), sc]);
      await putDoc(env, 'kz_live_season/s' + no, res);
      return J({ ok: true, res: { no, n: res.n, top: res.top, boards: seen } });
    }
    return J({ ok: false, code: 'ACT' }, 400);
  } catch (e) { return J({ ok: false, code: 'ERR', why: String(e && e.message || e).slice(0, 120) }, 500); }
}
export const onRequest = () => J({ ok: false, code: 'METHOD' }, 405);
