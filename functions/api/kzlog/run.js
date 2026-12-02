/* 조선좀비 플레이 기록·퍼널·의견 수집 (검증 갈래, 2026-12-03)
   - 게임(js/kzlog.js)이 판 끝(run)·단계(step)·의견(fb)을 POST 로 보낸다.
   - 개인정보 없음: 계정·이메일·IP 저장 안 함. 기기 구분은 이 기기에서 만든 무작위 번호(did)뿐.
   - 저장: Firestore kz_runs·kz_steps·kz_feedback(영구, FS1). 실패하면 Cloudflare 캐시(데이터센터마다 따로, 7일). run 3000건·step 4000건·fb 400건까지 최근 것만.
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
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
const COL = { run: 'kz_runs', step: 'kz_steps', fb: 'kz_feedback' }, FS_CAP = { run: 5000, step: 5000, fb: 500 };   /* FS1 데이터센터별 하루 Firestore 상한(무료 한도 보호), 넘으면 캐시 */
const b64u = buf => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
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
  if (!r.ok || !t.access_token) throw new Error('TOKEN_FAIL ' + r.status + ' ' + String(t.error || '') + ' ' + String(t.error_description || '').slice(0, 80));   /* REC1-tok 실패 사유 남김 */
  TOK = { v: t.access_token, exp: Date.now() + (t.expires_in || 3600) * 1000 };
  return TOK.v;
}

/* FS1 Firestore 영구 저장(2026-12-03): 서비스 계정 GP_SA_JSON(역할: Cloud Datastore 사용자). 실패하면 기존 캐시 방식으로 대체(유실 방지). */
const fv = v => v === null || v === undefined ? { nullValue: null } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === 'boolean' ? { booleanValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(fv) } } : typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fv(x)])) } } : { stringValue: String(v) };
const vf = x => !x ? null : 'stringValue' in x ? x.stringValue : 'integerValue' in x ? +x.integerValue : 'doubleValue' in x ? x.doubleValue : 'booleanValue' in x ? x.booleanValue : 'timestampValue' in x ? x.timestampValue : 'arrayValue' in x ? (x.arrayValue.values || []).map(vf) : 'mapValue' in x ? Object.fromEntries(Object.entries(x.mapValue.fields || {}).map(([k, y]) => [k, vf(y)])) : null;
const rid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 20);
/* REC1-fs Firestore 쓰기 결과를 { ok, dup, why } 로: 실패 사유(서비스 계정 없음·토큰·상태 코드·예외)를 버리지 않고 돌려준다 */
async function fsAuthW(env) { if (!env.GP_SA_JSON) return { why: 'NO_SA' }; let sa; try { sa = JSON.parse(env.GP_SA_JSON); } catch (e) { return { why: 'SA_PARSE' }; } try { return { H: { authorization: 'Bearer ' + await saToken(sa), 'content-type': 'application/json' } }; } catch (e) { return { why: 'TOKEN:' + String(e && e.message || e).slice(0, 120) }; } }
async function fsAuth(env) { return (await fsAuthW(env)).H || null; }
async function fsAdd(env, col, id, obj) { const A = await fsAuthW(env); if (!A.H) return { ok: false, why: A.why }; try { const r = await fetch(FS + '/' + col + '?documentId=' + id, { method: 'POST', headers: A.H, body: JSON.stringify({ fields: fv(obj).mapValue.fields }) }); if (r.ok) return { ok: true }; if (r.status === 409) return { ok: true, dup: 1 }; const t = await r.text().catch(() => ''); return { ok: false, why: 'FS' + r.status + ':' + t.replace(/\s+/g, ' ').slice(0, 160) }; } catch (e) { return { ok: false, why: 'EXC:' + String(e && e.message || e).slice(0, 120) }; } }
async function fsList(env, col, n) { const H = await fsAuth(env); if (!H) return null; try { const r = await fetch(FS + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: col }], orderBy: [{ field: { fieldPath: 't' }, direction: 'DESCENDING' }], limit: n } }) }); if (!r.ok) return null; const a = await r.json(); return a.filter(x => x.document).map(x => vf({ mapValue: { fields: x.document.fields } })); } catch (e) { return null; } }
const merge = (a, b, n) => { const seen = new Set(), out = []; for (const x of a.concat(b)) { const k = x.id || JSON.stringify(x); if (seen.has(k)) continue; seen.add(k); out.push(x); } return out.sort((p, q) => String(q.t).localeCompare(String(p.t))).slice(0, n); };
const KEY = k => 'https://kzrun.local/' + k;
async function getList(k) { try { const r = await caches.default.match(KEY(k)); return r ? await r.json() : []; } catch (e) { return []; } }
async function putJson(k, v) { try { await caches.default.put(KEY(k), new Response(JSON.stringify(v), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=604800' } })); } catch (e) {} }
const S = (v, n) => String(v == null ? '' : v).slice(0, n || 80);
const N = v => (isFinite(+v) ? Math.round(+v * 100) / 100 : 0);
const A = (v, n, m) => (Array.isArray(v) ? v.slice(0, n).map(x => S(Array.isArray(x) ? x.join(':') : x, m || 24)) : []);

function clean(b) {
  const base = { k: S(b.k, 6), did: S(b.did, 16), test: b.test ? 1 : 0, sid: S(b.sid, 12), dn: N(b.dn), model: S(b.model, 40), ms: N(b.ms), /* REC1-fld 시험 표시·세션·설치 후 며칠째·기기 모델·켠 뒤 ms */ v: S(b.v, 16), app: S(b.app, 6), lang: S(b.lang, 4), q: S(b.q, 6), dev: S(b.dev, 60), w: N(b.w), h: N(b.h), t: new Date().toISOString() };
  if (b.k === 'run') return Object.assign(base, { ch: N(b.ch), act: N(b.act), mode: S(b.mode, 12), nm: b.nm ? 1 : 0, win: b.win ? 1 : 0, why: S(b.why, 24), time: N(b.time), lv: N(b.lv), sh: N(b.sh), hp: N(b.hp), wave: N(b.wave), waves: N(b.waves), heroes: A(b.heroes, 2, 16), cards: A(b.cards, 30, 20), fps: N(b.fps), plays: N(b.plays), stars: N(b.stars), retry: N(b.retry), quit: b.quit ? 1 : 0, night: N(b.night), qd: b.qd ? 1 : 0, md: S(b.md, 24), sc: N(b.sc), kills: N(b.kills), u: S(b.u, 40), /* MD1-run 새 모드 점수·계정(순위 검증용) */ /* REC1-q 판 도중 나감 */ perf: (b.perf && typeof b.perf === 'object') ? Object.fromEntries(Object.entries(b.perf).filter(([k, v]) => /^[a-z_A-Z0-9]{1,16}$/.test(k) && typeof v === 'number' && isFinite(v)).slice(0, 60).map(([k, v]) => [k, Math.round(v * 10) / 10])) : null });   /* LAG6-store */
  if (b.k === 'step') return Object.assign(base, { s: S(b.s, 24), ch: N(b.ch), plays: N(b.plays), x: S(b.x, 60) });   /* REC1-x 단계 덧붙임 값 */
  if (b.k === 'fb') return Object.assign(base, { m: S(b.m, 400), ch: S(b.ch, 12), ph: S(b.ph, 10), ty: ['bug', 'pay', 'etc'].includes(b.ty) ? b.ty : '', ord: S(b.ord, 240), st: 'new' });   /* LIVE1-fbcl 문의 유형·주문번호·답변 상태 */
  return null;
}

export async function onRequestPost({ request, env }) {
  const txt = await request.text().catch(() => '');
  if (!txt || txt.length > 8000) return J({ ok: false, code: 'SIZE' }, 400);   /* REC1-size 판 기록(perf 45칸+카드 30장)이 4000자를 넘으면 버려지던 것 */
  let b; try { b = JSON.parse(txt); } catch (e) { return J({ ok: false, code: 'BAD_JSON' }, 400); }
  const rec = clean(b || {}); if (!rec) return J({ ok: false, code: 'KIND' }, 400);
  rec.id = /^[a-z0-9_]{8,40}$/.test(String(b.rid || '')) ? String(b.rid) : rid();   /* REC1-rid 같은 판을 두 번 보내도 문서 하나(중복 방지) */
  if (rec.k === 'fb' && !rec.m.trim()) return J({ ok: false, code: 'EMPTY' }, 400);
  const day = rec.t.slice(0, 10).replace(/-/g, ''), dk = 'day_' + rec.k + '_' + day;
  const cnt = await getList(dk); const n = (cnt && cnt.n) || 0;
  if (n >= DAY_CAP) return J({ ok: true, mode: 'cap' });
  await putJson(dk, { n: n + 1 });
  let why = 'FS_DAY_CAP';
  if (n < FS_CAP[rec.k]) { const w = await fsAdd(env, COL[rec.k], rec.id, rec); if (w.ok) return J({ ok: true, mode: w.dup ? 'dup' : 'fs', at: COL[rec.k] + '/' + rec.id }); why = w.why || 'FS_FAIL'; }   /* FS1 */
  /* REC1-why Firestore 실패: 사유를 서버 로그·캐시 fserr(최근 100)·kzlogs(k:'srv') 에 남기고 응답에도 돌려준다 */
  rec.fsw = S(why, 160); console.log('kzrun_fs_fail', rec.k, rec.id, rec.fsw);
  try { const fe = await getList('fserr'); fe.unshift({ t: rec.t, k: rec.k, id: rec.id, why: rec.fsw }); await putJson('fserr', fe.slice(0, 100)); } catch (e) {}
  if (why !== 'FS_DAY_CAP' && !/^(NO_SA|SA_PARSE|TOKEN)/.test(why)) { try { await fsAdd(env, 'kzlogs', 'srv' + rec.id, { k: 'srv', m: 'kz_' + rec.k + ' Firestore 쓰기 실패: ' + rec.fsw, src: 'run.js', v: rec.v, app: rec.app, t: rec.t, id: 'srv' + rec.id }); } catch (e) {} }
  const a = await getList(rec.k); a.unshift(rec); await putJson(rec.k, a.slice(0, CAP[rec.k]));
  return J({ ok: true, mode: 'cache', at: 'cache:' + rec.k, why: rec.fsw });
}
export async function onRequestGet({ request, env }) {
  const tok = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  let u; try { u = await verifyIdToken(tok); } catch (e) { return J({ ok: false, code: 'LOGIN_REQUIRED' }, 401); }
  if (!u.email || !u.email_verified || !ADMIN_H.includes(await sha256(u.email))) return J({ ok: false, code: 'NOT_ADMIN' }, 403);
  const [run, step, fb, fr, fsp, ff] = await Promise.all([getList('run'), getList('step'), getList('fb'), fsList(env, 'kz_runs', 1000), fsList(env, 'kz_steps', 1500), fsList(env, 'kz_feedback', 300)]);   /* FS1 Firestore 우선 + 캐시 합치기 */
  const T = new URL(request.url).searchParams.get('test') === '1', nt = x => T || !(x.test || /^fs\dtest$/.test(x.did || '') || /\[시험\]/.test(String(x.dev || '') + String(x.m || '')));   /* REC1-test 시험 기기 기록은 기본으로 뺌(?test=1 이면 포함) */
  const fe = await getList('fserr');
  return J({ ok: true, run: merge(fr || [], run, CAP.run).filter(nt), step: merge(fsp || [], step, CAP.step).filter(nt), fb: merge(ff || [], fb, CAP.fb).filter(nt), fsErr: fe, fs: !!(fr && ff), note: (fr ? 'Firestore 영구 기록 + ' : '') + 'Cloudflare 데이터센터별 최근 기록(7일)' });
}
export const onRequest = () => J({ ok: false, code: 'METHOD' }, 405);
