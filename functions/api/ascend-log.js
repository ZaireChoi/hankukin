// Cloudflare Pages Function: POST /api/ascend-log
// ASCEND v4.98(lib/ascend_ship.js)이 보내는 오류·성능 기록을 받는다.
// 놓는 곳: 저장소 최상위의 functions/api/ascend-log.js (public 폴더 밖). main에 올리면 Pages가 함께 배포한다.
// 기록 보는 곳: Cloudflare 대시보드 > Pages > 프로젝트 > Functions > 실시간 로그 ("ASCEND_LOG"로 검색).
// 오래 보관하려면 KV 네임스페이스를 만들어 변수 이름 ASCEND_LOG 로 연결한다(30일 보관). 연결하지 않아도 동작한다.
export async function onRequestPost({ request, env }) {
  const text = await request.text();
  if (text.length > 20000) return new Response(null, { status: 413 });
  let data;
  try { data = JSON.parse(text); } catch (e) { return new Response(null, { status: 400 }); }
  if (!data || data.game !== 'ascend' || !Array.isArray(data.e)) return new Response(null, { status: 400 });
  console.log('ASCEND_LOG', JSON.stringify(data).slice(0, 6000));
  if (env.ASCEND_LOG) {
    const key = new Date().toISOString().slice(0, 10) + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    await env.ASCEND_LOG.put(key, text, { expirationTtl: 60 * 60 * 24 * 30 });
  }
  return new Response(null, { status: 204 });
}
