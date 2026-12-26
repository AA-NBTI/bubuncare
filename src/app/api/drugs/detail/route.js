import { NextResponse } from 'next/server';

const API_KEY = process.env.PUBLIC_DATA_API_KEY;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const itemName = searchParams.get('itemName');
  const reportNo = searchParams.get('reportNo'); // 건강기능식품용 신고번호

  if (!itemName && !reportNo) {
    return NextResponse.json({ error: '필수 파라미터가 누락되었습니다.' }, { status: 400 });
  }

  try {
    // 1. 건강기능식품 상세 조회 (신고번호가 있는 경우)
    if (reportNo) {
      const url = new URL('https://apis.data.go.kr/1471000/HtfsInfoService03/getHtfsItem01');
      url.searchParams.append('serviceKey', API_KEY);
      url.searchParams.append('type', 'json');
      url.searchParams.append('STTEMNT_NO', reportNo);

      const res = await fetch(url.toString());
      const data = await res.json();
      
      const itemWrapper = data.body?.items?.[0] || data.body?.items;
      const item = itemWrapper?.item || itemWrapper;

      if (item) {
        return NextResponse.json({
          itemName: item.PRDUCT,
          entpName: item.ENTRPS,
          efcyQesitm: item.MAIN_FNCTN,
          useMethodQesitm: item.SRV_USE || '섭취 방법 정보가 등록되지 않았습니다.',
          atpnWarnQesitm: item.INTAKE_HINT1,
          depositMethodQesitm: `보관: ${item.PRSRV_PD || '상온 보관'}, 유통기한: ${item.DISTB_PD || '별도 표기'}`,
          itemImage: '',
          isSupplement: true
        });
      }
    }

    // 2. 의약품 상세 조회 (이름으로 재검색)
    const drugUrl = new URL('https://apis.data.go.kr/1471000/DrbEasyDrugInfoService/getDrbEasyDrugList');
    drugUrl.searchParams.append('serviceKey', API_KEY);
    drugUrl.searchParams.append('type', 'json');
    drugUrl.searchParams.append('itemName', itemName);

    const drugRes = await fetch(drugUrl.toString());
    const drugData = await drugRes.json();
    
    let dItems = drugData.body?.items || [];
    if (!Array.isArray(dItems)) dItems = [dItems];
    
    // 이름이 정확히 같은 약만 보여 준다. 일부만 겹치는 다른 약의 설명을 보여 주지 않는다.
    const match = dItems.find((item) => item?.itemName?.trim() === itemName?.trim());
    if (match) {
      return NextResponse.json({
        ...match,
        isSupplement: false
      });
    }

    return NextResponse.json({ error: '정보를 찾을 수 없습니다.' }, { status: 404 });
  } catch (error) {
    console.error('Detail API Error:', error.message);
    return NextResponse.json({ error: '데이터를 가져오는 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
