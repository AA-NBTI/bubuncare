import { NextResponse } from 'next/server';

// 식약처 의약품 개요정보 조회 서비스 API (식약처 DrbEasyDrugInfoService)
const DRUG_API_URL = 'http://apis.data.go.kr/1471000/DrbEasyDrugInfoService/getDrbEasyDrugList';
const API_KEY = process.env.PUBLIC_DATA_API_KEY; // .env.local에 저장 필요

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const itemName = searchParams.get('itemName');

  if (!itemName) {
    return NextResponse.json({ items: [] });
  }

  // API 키가 없을 경우 모의 데이터 반환 코드는 생략 (상단 중복 방지)

  try {
    // 1. 의약품 API 호출 설정
    const drugUrl = new URL('http://apis.data.go.kr/1471000/DrbEasyDrugInfoService/getDrbEasyDrugList');
    drugUrl.searchParams.append('serviceKey', API_KEY);
    drugUrl.searchParams.append('type', 'json');
    drugUrl.searchParams.append('itemName', itemName);
    drugUrl.searchParams.append('numOfRows', '100');

    // 2. 건강기능식품 API 호출 설정 (새로 추가)
    const supplementUrl = new URL('http://apis.data.go.kr/1471000/HtfsInfoService03/getHtfsList01');
    supplementUrl.searchParams.append('serviceKey', API_KEY);
    supplementUrl.searchParams.append('type', 'json');
    supplementUrl.searchParams.append('PRDUCT', itemName); // PRDLST_NM 대신 PRDUCT 사용이 더 정확한 경우가 많음
    supplementUrl.searchParams.append('numOfRows', '100');

    // 병렬 호출 시도
    const [drugRes, suppRes] = await Promise.allSettled([
      fetch(drugUrl.toString()).then(r => r.json()),
      fetch(supplementUrl.toString()).then(r => r.json())
    ]);

    let combinedItems = [];

    // 의약품 결과 가공
    if (drugRes.status === 'fulfilled' && drugRes.value.body?.items) {
      let dItems = drugRes.value.body.items;
      if (!Array.isArray(dItems)) dItems = [dItems];
      combinedItems = [...combinedItems, ...dItems.map(item => ({
        ...item,
        isSupplement: false,
        source: 'medication'
      }))];
    }

    // 건강기능식품 결과 가공 (구조 수정: {item: {...}} 형태 지원)
    if (suppRes.status === 'fulfilled' && suppRes.value.body?.items) {
      let sItems = suppRes.value.body.items;
      if (!Array.isArray(sItems)) sItems = [sItems];
      
      const mappedSupps = sItems.map(wrapper => {
        const item = wrapper.item || wrapper; // 중첩 구조 대응
        return {
          itemName: (item.PRDUCT || item.PRDLST_NM || '').trim(),
          entpName: item.ENTRPS || item.BSSH_NM,
          reportNo: item.STTEMNT_NO, // 신고번호 추가
          efcyQesitm: `[건강기능식품] ${item.PRIMARY_FNCLTY || '공식 상세 정보 확인 가능'}`,
          useMethodQesitm: item.NTK_MTHD || '섭취 방법 정보 확인 중',
          atpnWarnQesitm: item.IFTKN_ATNT_MATR_CN || '주의사항 정보 확인 중',
          itemImage: '',
          isSupplement: true,
          source: 'supplement'
        };
      }).filter(item => item.itemName); // 이름이 있는 것만 포함

      combinedItems = [...combinedItems, ...mappedSupps];
    }

    // 신뢰 기반 랭킹 알고리즘 (Sorting Logic)
    combinedItems.sort((a, b) => {
      const targetQuery = itemName.trim();
      const aName = a.itemName || '';
      const bName = b.itemName || '';

      // 1. 수출용 제품은 최하위로 (구득 불가능)
      const aExport = aName.includes('수출') || aName.includes('EXPORT');
      const bExport = bName.includes('수출') || bName.includes('EXPORT');
      if (aExport && !bExport) return 1;
      if (!aExport && bExport) return -1;

      // 2. 검색어와 정확히 일치하는 이름 최우선
      if (aName === targetQuery && bName !== targetQuery) return -1;
      if (aName !== targetQuery && bName === targetQuery) return 1;

      // 3. 안전 우선 원칙: 동일 조건 시 '의약품'을 '건강기능식품'보다 우선 노출
      if (a.isSupplement === false && b.isSupplement === true) return -1;
      if (a.isSupplement === true && b.isSupplement === false) return 1;

      // 4. 검색어로 시작하는 제품 우선
      const aStarts = aName.startsWith(targetQuery);
      const bStarts = bName.startsWith(targetQuery);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      return 0;
    });

    // 결과가 0건일 때만 기존 수동 보완 데이터(오메가3 등) 사용
    if (combinedItems.length === 0) {
      const supplementMocks = [
        {
          itemName: '오메가3 (추천 정보)',
          entpName: '부분케어 데이터 센터',
          efcyQesitm: '혈중 중성지질 개선, 혈행 개선에 도움을 줄 수 있습니다.',
          useMethodQesitm: '1일 1회 섭취하십시오.',
          atpnWarnQesitm: '특이체질, 알레르기 체질의 경우 성분을 확인하십시오.',
          itemImage: '',
          isSupplement: true
        }
      ];
      combinedItems = supplementMocks.filter(m => m.itemName.includes(itemName) || itemName.includes('오메가'));
    }

    return NextResponse.json({ items: combinedItems });
  } catch (error) {
    console.error('Combined Search API Error:', error);
    return NextResponse.json({ error: '데이터를 가져오는 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
