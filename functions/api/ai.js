// Cloudflare Pages Function: POST /api/ai
// 앱정리(안드로이드 앱)의 '앱정리 AI'(시험 기능, 설정에서 켰을 때만)가 부른다.
// 놓는 곳: 저장소 최상위 functions/api/ai.js. 비밀값 GEMINI_API_KEY, KV 바인딩 AI_USAGE(사용 횟수만 셈).
// 보내는 것: { q: "질문", image: "base64 jpeg"(선택) }, 머리글 X-Device: 앱이 만든 무작위 번호(이름·번호 아님)
// 돌려주는 것: { ok:true, summary:"3줄 요약", answer:"전체 대답" } 또는 { ok:false, reason:"limit|busy|bad" }
// 질문·사진·대답은 저장하지 않는다(로그에도 남기지 않음). KV에는 날짜별 횟수만 둔다.

const LIMIT_DEVICE_DAY = 20;
const LIMIT_ALL_DAY = 500;
const LIMIT_ALL_MONTH = 5000;
const MODELS = ['gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'];

const SYSTEM = [
  '너는 휴대폰 앱 "앱정리" 안의 도우미다. 한국어로, 누구나 알아듣는 쉬운 말로 답한다. 말투는 부드러운 "~해요"체로 통일한다.',
  '"100%", "절대 확실" 같은 단정은 피하고, "사기일 가능성이 아주 높아요"처럼 말한다.',
  '결론부터 말한다. 어려운 낱말과 영어 줄임말은 쉬운 말로 바꾼다.',
  'summary에는 핵심만 3줄 이내(줄마다 30자 안팎)로 쓴다. 소리 내어 읽기 좋게 쓴다. 기호·표·별표를 쓰지 않는다.',
  'answer에는 조금 더 자세한 설명을 짧은 문단으로 쓴다(400자 안팎). 마크다운 기호를 쓰지 않는다.',
  '돈을 보내라, 앱을 설치하라, 링크를 누르라는 문자나 전화는 사기일 가능성이 높다고 분명히 알려 준다.',
  '건강·약·법률·돈 문제는 일반 정보만 주고, 중요한 결정은 전문가나 가족과 상의하라고 덧붙인다.',
  '주민등록번호, 계좌번호, 비밀번호 같은 개인정보는 묻지 않는다.',
].join('\n');

function kstDate() {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function count(kv, key, ttl) {
  const n = parseInt((await kv.get(key)) || '0', 10) || 0;
  return { n, bump: () => kv.put(key, String(n + 1), { expirationTtl: ttl }) };
}

async function ask(env, model, q, image) {
  const parts = [];
  if (image) parts.push({ inline_data: { mime_type: 'image/jpeg', data: image } });
  parts.push({ text: q || '이 사진이 무엇인지, 조심할 점이 있는지 알려 줘.' });
  const body = {
    system_instruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 900,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: { summary: { type: 'STRING' }, answer: { type: 'STRING' } },
        required: ['summary', 'answer'],
      },
    },
  };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    if (!r.ok) { let m = ''; try { m = (await r.json())?.error?.status || ''; } catch (e) {} return { err: r.status + ' ' + m }; }
    const j = await r.json();
    const txt = j?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    const o = JSON.parse(txt);
    if (!o.summary) return { err: 'empty' };
    return { summary: String(o.summary).trim(), answer: String(o.answer || '').trim() };
  } catch (e) {
    return { err: 'fail ' + (e && e.name) };
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY || !env.AI_USAGE) return json({ ok: false, reason: 'busy', code: !env.GEMINI_API_KEY ? 'nokey' : 'nokv' });
  let input;
  try {
    input = await request.json();
  } catch (e) {
    return json({ ok: false, reason: 'bad' }, 400);
  }
  const q = String(input.q || '').slice(0, 2000).trim();
  const image = typeof input.image === 'string' && input.image.length < 2_000_000 ? input.image : null;
  if (!q && !image) return json({ ok: false, reason: 'bad' }, 400);
  const dev = String(request.headers.get('X-Device') || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40) || 'none';

  const day = kstDate();
  const month = day.slice(0, 7);
  const kv = env.AI_USAGE;
  const [cd, ca, cm] = await Promise.all([
    count(kv, `d:${day}:${dev}`, 3 * 86400),
    count(kv, `d:${day}:all`, 3 * 86400),
    count(kv, `m:${month}`, 40 * 86400),
  ]);
  if (cd.n >= LIMIT_DEVICE_DAY || ca.n >= LIMIT_ALL_DAY || cm.n >= LIMIT_ALL_MONTH) {
    return json({ ok: false, reason: 'limit' });
  }

  let out = null;
  const errs = [];
  for (const m of MODELS) {
    out = await ask(env, m, q, image);
    if (!out.err) break;
    errs.push(m + ':' + out.err);
  }
  if (!out || out.err) return json({ ok: false, reason: 'busy', code: errs.join(' | ') });
  await Promise.all([cd.bump(), ca.bump(), cm.bump()]);
  return json({ ok: true, summary: out.summary, answer: out.answer, left: LIMIT_DEVICE_DAY - cd.n - 1 });
}

export async function onRequest({ request }) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  return json({ ok: false, reason: 'bad', hint: 'POST only' }, 405);
}
