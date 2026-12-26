// 공공데이터포털 API를 호출해 항목 목록을 돌려준다. 서버(route.js)에서만 사용한다.
// 정상 응답이 아니면 오류를 던져 "검색 결과 없음"과 구분한다.
export async function fetchPublicData(baseUrl, params) {
  const url = new URL(baseUrl);
  url.searchParams.set('serviceKey', process.env.PUBLIC_DATA_API_KEY);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);

  // 결과가 많은 이름 검색은 공공데이터 서버에서 7초 넘게 걸리기도 한다.
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  const data = await response.json().catch(() => null);
  const { header, body } = data?.response ?? data ?? {};
  if (header?.resultCode !== '00') {
    const reason = data?.OpenAPI_ServiceResponse?.cmmMsgHeader?.returnAuthMsg ?? header?.resultMsg ?? '';
    throw new Error(`공공데이터 응답 오류 (HTTP ${response.status}) ${reason}`);
  }

  // 심평원은 items.item(한 건이면 배열이 아님), 식약처는 items 배열로 응답한다.
  return [].concat(body?.items?.item ?? body?.items ?? []).filter(Boolean);
}
