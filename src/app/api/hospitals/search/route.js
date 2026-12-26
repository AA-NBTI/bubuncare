import { NextResponse } from 'next/server';

const API_KEY = process.env.PUBLIC_DATA_API_KEY;
const HIRA_HOSP_URL = 'http://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword');

  if (!keyword) {
    return NextResponse.json({ items: [] });
  }

  try {
    const url = new URL(HIRA_HOSP_URL);
    url.searchParams.append('serviceKey', API_KEY);
    url.searchParams.append('_type', 'json');
    url.searchParams.append('numOfRows', '50');

    // 지능형 검색어 파싱 (예: "하단동 병원")
    const keywords = keyword.trim().split(/\s+/);
    const dongPart = keywords.find(k => k.endsWith('동'));
    
    if (dongPart) {
      url.searchParams.append('emdongNm', dongPart);
      const namePart = keywords.filter(k => k !== dongPart).join(' ');
      if (namePart) url.searchParams.append('yadmNm', namePart);
    } else {
      url.searchParams.append('yadmNm', keyword);
    }

    const response = await fetch(url.toString());
    const data = await response.json();

    let items = data.response?.body?.items?.item || [];
    if (!Array.isArray(items) && items) items = [items];

    const normalizedItems = items.map(item => ({
      name: item.yadmNm,
      address: item.addr,
      phone: item.telno,
      type: item.clCdNm,
      id: item.ykiho,
      lat: item.YPos,
      lng: item.XPos,
      doctorCount: item.drTotCnt, // 전체 의사 수
      specialistCount: item.mdeptSdrCnt // 전문의 수
    })).filter(item => item.name);

    return NextResponse.json({ items: normalizedItems });
  } catch (error) {
    console.error('Hospital API Error:', error);
    return NextResponse.json({ error: '병원 정보를 불러오는 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
