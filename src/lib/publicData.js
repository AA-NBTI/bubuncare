import { unstable_cache } from 'next/cache';

async function request(url, signal) {
  const response = await fetch(url, { signal });
  const data = await response.json().catch(() => null);
  const { header, body } = data?.response ?? data ?? {};
  const reason = data?.OpenAPI_ServiceResponse?.cmmMsgHeader?.returnAuthMsg ?? header?.resultMsg ?? '';
  return { ok: header?.resultCode === '00', status: response.status, reason, body };
}

// 공공데이터포털 API를 호출해 항목 목록을 돌려준다. 서버(route.js)에서만 사용한다.
// 정상 응답이 아니면 오류를 던져 "검색 결과 없음"과 구분한다.
export async function fetchPublicData(baseUrl, params) {
  const url = new URL(baseUrl);
  url.searchParams.set('serviceKey', process.env.PUBLIC_DATA_API_KEY);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);

  // 재시도까지 합쳐 25초. 결과가 많은 이름 검색은 한 번에 7초 넘게 걸리기도 한다.
  const signal = AbortSignal.timeout(25000);
  let result = await request(url, signal);
  // 심평원 서버의 동시 접속 한도 초과. 10초쯤 뒤에 이 오류가 오고, 다시 요청하면 대개 바로 성공한다.
  if (!result.ok && result.reason.includes('ResourceLimitException')) {
    result = await request(url, signal);
  }
  if (!result.ok) {
    throw new Error(`공공데이터 응답 오류 (HTTP ${result.status}) ${result.reason}`);
  }

  // 심평원은 items.item(한 건이면 배열이 아님), 식약처는 items 배열로 응답한다.
  const { items } = result.body ?? {};
  return [].concat(items?.item ?? items ?? []).filter(Boolean);
}

// 성공한 결과를 하루 동안 저장해, 공공데이터 서버가 느려도 같은 검색은 바로 보여 준다.
// 오류는 저장되지 않는다. 하루가 지나면 저장된 결과를 먼저 보여 주고 뒤에서 새로 받는다.
export const fetchPublicDataDaily = unstable_cache(fetchPublicData, ['public-data'], { revalidate: 60 * 60 * 24 });
