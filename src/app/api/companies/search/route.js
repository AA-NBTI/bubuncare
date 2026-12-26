import { NextResponse } from 'next/server';

const API_KEY = process.env.PUBLIC_DATA_API_KEY;
const COMPANY_API_URL = 'http://apis.data.go.kr/1471000/DrugEtcBsshbspmStusService/getDrugBsshListInq';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword');

  if (!keyword) {
    return NextResponse.json({ items: [] });
  }

  try {
    const url = new URL(COMPANY_API_URL);
    url.searchParams.append('serviceKey', API_KEY);
    url.searchParams.append('type', 'json');
    url.searchParams.append('entpName', keyword);
    url.searchParams.append('numOfRows', '50');

    const response = await fetch(url.toString());
    const data = await response.json();

    let items = data.body?.items || [];
    if (!Array.isArray(items)) items = [items];

    const normalizedItems = items.map(item => ({
      name: item.ENTP_NAME,
      ceo: item.RPRSNTV_NAME,
      address: item.ADDR,
      type: item.ENTP_GUBUN, // 제조/수입 구분
      id: item.ENTP_NO,     // 업체 허가 번호
      permitDate: item.PRMT_DT
    })).filter(item => item.name);

    return NextResponse.json({ items: normalizedItems });
  } catch (error) {
    console.error('Company API Error:', error);
    return NextResponse.json({ error: '제약사 정보를 불러오는 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
