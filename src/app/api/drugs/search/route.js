import { NextResponse } from 'next/server';

// 식품의약품안전처 의약품개요정보(e약은요), 건강기능식품 정보
const DRUG_API_URL = 'https://apis.data.go.kr/1471000/DrbEasyDrugInfoService/getDrbEasyDrugList';
const SUPPLEMENT_API_URL = 'https://apis.data.go.kr/1471000/HtfsInfoService03/getHtfsList01';

export const maxDuration = 30;

// 정상 응답의 항목 목록을 돌려주고, 실패하면 던져서 "결과 없음"과 구분한다.
async function fetchItems(baseUrl, params) {
  const url = new URL(baseUrl);
  url.search = new URLSearchParams({ serviceKey: process.env.PUBLIC_DATA_API_KEY, type: 'json', numOfRows: '100', ...params });
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  const data = await response.json();
  if (!data.body) throw new Error(`공공데이터 응답 오류 (HTTP ${response.status})`);
  return [].concat(data.body.items ?? []).filter(Boolean);
}

export async function GET(request) {
  const itemName = new URL(request.url).searchParams.get('itemName')?.trim();

  if (!itemName) {
    return NextResponse.json({ items: [] });
  }

  const [drugRes, suppRes] = await Promise.allSettled([
    fetchItems(DRUG_API_URL, { itemName }),
    // 파라미터 이름의 대소문자가 다르면 API가 검색어를 무시하고 전체 목록을 준다
    fetchItems(SUPPLEMENT_API_URL, { Prduct: itemName })
  ]);

  const drugs = (drugRes.value ?? []).map(item => ({ ...item, isSupplement: false, source: 'medication' }));

  const supplements = (suppRes.value ?? []).map(wrapper => {
    const item = wrapper.item || wrapper; // 중첩 구조 대응
    return {
      itemName: (item.PRDUCT || item.PRDLST_NM || '').trim(),
      entpName: item.ENTRPS || item.BSSH_NM,
      reportNo: item.STTEMNT_NO,
      efcyQesitm: `[건강기능식품] ${item.PRIMARY_FNCLTY || '공식 상세 정보 확인 가능'}`,
      useMethodQesitm: item.NTK_MTHD || '섭취 방법 정보 확인 중',
      atpnWarnQesitm: item.IFTKN_ATNT_MATR_CN || '주의사항 정보 확인 중',
      itemImage: '',
      isSupplement: true,
      source: 'supplement'
    };
  }).filter(item => item.itemName);

  const items = [...drugs, ...supplements];
  const failures = [drugRes, suppRes].filter(r => r.status === 'rejected');
  failures.forEach(r => console.error('Drug Search API Error:', r.reason.message));
  if (failures.length > 0 && items.length === 0) {
    return NextResponse.json({ error: '약 정보를 불러오는 중 오류가 발생했습니다.' }, { status: 502 });
  }

  // 정렬: 수출용은 뒤로, 이름이 같은 것, 의약품, 검색어로 시작하는 것 순
  const rank = ({ itemName: name = '', isSupplement }) => [
    name.includes('수출') || name.includes('EXPORT') ? 1 : 0,
    name === itemName ? 0 : 1,
    isSupplement ? 1 : 0,
    name.startsWith(itemName) ? 0 : 1
  ].join('');
  items.sort((a, b) => rank(a).localeCompare(rank(b)));

  return NextResponse.json({ items });
}
