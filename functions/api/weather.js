// Cloudflare Pages Function: GET /api/weather?lat=37.57&lon=126.98
// 앱정리(안드로이드 앱) 홈 화면의 날씨 칸이 부른다. 앱이 met.no를 직접 부르지 않고 여기서 중계·보관(30분)한다.
// 놓는 곳: 저장소 최상위 functions/api/weather.js (public 폴더 밖). main에 올리면 Pages가 함께 배포한다.
// 자료: MET Norway Locationforecast 2.0 compact (https://api.met.no, CC BY 4.0). 약관대로 User-Agent에 연락처를 넣는다.
// 응답 형식은 우리 쪽 형식으로 고정한다(나중에 기상청·에어코리아로 바꿔도 앱은 그대로).
//   { ok, source, updated, now:{temp,code,sky}, today:{max,min}, rain:{at,kind,text}|null,
//     hourly:[{h,temp,code}], daily:[{date,dow,max,min,code}], dust:null }

const UA = 'appjeongri/1.0 (+https://www.hankuk-in.com/game/appjeongri/; suyol1974@gmail.com)';
const TTL = 1800; // 30분

const SKY = {
  clearsky: ['clear', '맑음'], fair: ['clear', '대체로 맑음'], partlycloudy: ['partly', '구름 조금'],
  cloudy: ['cloud', '흐림'], fog: ['fog', '안개'],
  lightrain: ['rain', '약한 비'], rain: ['rain', '비'], heavyrain: ['rain', '강한 비'],
  lightrainshowers: ['rain', '약한 소나기'], rainshowers: ['rain', '소나기'], heavyrainshowers: ['rain', '강한 소나기'],
  lightsleet: ['sleet', '약한 진눈깨비'], sleet: ['sleet', '진눈깨비'], heavysleet: ['sleet', '강한 진눈깨비'],
  lightsleetshowers: ['sleet', '진눈깨비'], sleetshowers: ['sleet', '진눈깨비'], heavysleetshowers: ['sleet', '진눈깨비'],
  lightsnow: ['snow', '약한 눈'], snow: ['snow', '눈'], heavysnow: ['snow', '많은 눈'],
  lightsnowshowers: ['snow', '약한 눈'], snowshowers: ['snow', '눈'], heavysnowshowers: ['snow', '많은 눈'],
};

function sky(symbol) {
  if (!symbol) return ['cloud', '흐림'];
  const base = symbol.replace(/_(day|night|polartwilight)$/, '');
  if (base.includes('thunder')) return ['thunder', base.includes('snow') ? '눈과 천둥' : '비와 천둥'];
  const night = /_night$/.test(symbol);
  const s = SKY[base] || ['cloud', '흐림'];
  if (night && (s[0] === 'clear')) return ['night', s[1]];
  return s;
}

// 한국 시각(UTC+9) 기준 날짜·시
function kst(iso) {
  const d = new Date(new Date(iso).getTime() + 9 * 3600 * 1000);
  return { date: d.toISOString().slice(0, 10), h: d.getUTCHours(), dow: '일월화수목금토'[d.getUTCDay()] };
}

function ampm(h) {
  if (h === 0) return '밤 12시';
  if (h < 6) return '새벽 ' + h + '시';
  if (h < 12) return '오전 ' + h + '시';
  if (h === 12) return '낮 12시';
  if (h < 18) return '오후 ' + (h - 12) + '시';
  return '저녁 ' + (h - 12) + '시';
}

function shape(met) {
  const ts = (met && met.properties && met.properties.timeseries) || [];
  if (!ts.length) return null;
  const nowMs = Date.now();
  const cur = ts.find((t) => new Date(t.time).getTime() >= nowMs - 3600 * 1000) || ts[0];
  const curSym = cur.data.next_1_hours?.summary?.symbol_code || cur.data.next_6_hours?.summary?.symbol_code;
  const [code, label] = sky(curSym);
  const today = kst(new Date(nowMs).toISOString()).date;

  // 날마다 최고·최저와 대표 날씨(낮 12~15시 기호)
  const days = new Map();
  for (const t of ts) {
    const k = kst(t.time);
    const temp = t.data.instant.details.air_temperature;
    if (!days.has(k.date)) days.set(k.date, { date: k.date, dow: k.dow, max: -99, min: 99, code: null, rank: 99 });
    const d = days.get(k.date);
    d.max = Math.max(d.max, temp);
    d.min = Math.min(d.min, temp);
    const sym = t.data.next_6_hours?.summary?.symbol_code || t.data.next_1_hours?.summary?.symbol_code;
    const rank = Math.abs(k.h - 13);
    if (sym && rank < d.rank) { d.rank = rank; d.code = sky(sym.replace(/_night$/, '_day'))[0]; }
  }
  const daily = [...days.values()].filter((d) => d.date >= today).slice(0, 6)
    .map((d) => ({ date: d.date, dow: d.dow, max: Math.round(d.max), min: Math.round(d.min), code: d.code || 'cloud' }));
  const td = days.get(today) || daily[0];

  // 3시간 간격 앞으로 8칸
  const hourly = [];
  for (const t of ts) {
    const ms = new Date(t.time).getTime();
    if (ms < nowMs - 1800 * 1000) continue;
    const k = kst(t.time);
    if (hourly.length && k.h % 3 !== 0) continue;
    const sym = t.data.next_1_hours?.summary?.symbol_code || t.data.next_6_hours?.summary?.symbol_code;
    hourly.push({ h: k.h, label: hourly.length ? ampm(k.h) : '지금', temp: Math.round(t.data.instant.details.air_temperature), code: sky(sym)[0] });
    if (hourly.length >= 8) break;
  }

  // 앞으로 12시간 안에 비·눈이 오는지(시간 단위 강수량 0.2mm 이상)
  let rain = null;
  for (const t of ts) {
    const ms = new Date(t.time).getTime();
    if (ms < nowMs - 1800 * 1000) continue;
    if (ms > nowMs + 12 * 3600 * 1000) break;
    const n1 = t.data.next_1_hours;
    if (!n1) continue;
    const mm = n1.details?.precipitation_amount || 0;
    const c = sky(n1.summary?.symbol_code)[0];
    if (mm >= 0.2 && (c === 'rain' || c === 'sleet' || c === 'snow' || c === 'thunder')) {
      const k = kst(t.time);
      const kind = c === 'snow' ? '눈' : c === 'sleet' ? '진눈깨비' : '비';
      const soon = ms <= nowMs + 1800 * 1000;
      rain = { at: k.h, kind, text: soon ? '지금 ' + kind + (kind === '비' ? '가 와요, 우산 챙기세요' : '이 와요, 길 조심하세요')
        : ampm(k.h) + '부터 ' + kind + (kind === '비' ? ', 우산 챙기세요' : ', 길 조심하세요') };
      break;
    }
  }

  return {
    ok: true,
    source: 'MET Norway',
    updated: met.properties.meta?.updated_at || new Date().toISOString(),
    now: { temp: Math.round(cur.data.instant.details.air_temperature), code, sky: label },
    today: { max: Math.round(td.max), min: Math.round(td.min) },
    rain,
    hourly,
    daily,
    dust: null,
  };
}

function json(obj, status, maxAge) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=' + (maxAge || 0),
      'access-control-allow-origin': '*',
    },
  });
}

export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url);
  const lat = Number(u.searchParams.get('lat'));
  const lon = Number(u.searchParams.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return json({ ok: false, error: 'lat/lon' }, 400);
  }
  // 좌표는 소수 둘째 자리(약 1km)까지만: 개인 위치를 남기지 않고, 같은 동네끼리 보관본을 나눠 쓴다
  const la = lat.toFixed(2), lo = lon.toFixed(2);
  const cacheKey = new Request('https://www.hankuk-in.com/api/weather?lat=' + la + '&lon=' + lo);
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  if (hit) return hit;
  let met;
  try {
    const r = await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' + la + '&lon=' + lo, {
      headers: { 'User-Agent': UA, Accept: 'application/json' },
    });
    if (!r.ok) return json({ ok: false, error: 'met ' + r.status }, 502);
    met = await r.json();
  } catch (e) {
    return json({ ok: false, error: 'fetch' }, 502);
  }
  const body = shape(met);
  if (!body) return json({ ok: false, error: 'empty' }, 502);
  const res = json(body, 200, TTL);
  waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}
