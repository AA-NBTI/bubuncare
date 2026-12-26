import { NextResponse } from 'next/server';
import { DAILY_CACHE_HEADERS, fetchPublicData } from '@/lib/publicData';

const HIRA_HOSP_URL = 'https://apis.data.go.kr/B551182/hospInfoServicev2/getHospBasisList';

// 공공데이터 응답을 기다리는 시간(25초)보다 길어야 한다.
export const maxDuration = 30;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword')?.trim();

  if (!keyword) {
    return NextResponse.json({ items: [] });
  }

  try {
    const params = { _type: 'json', numOfRows: '50' };

    // 지능형 검색어 파싱 (예: "하단동 병원")
    const keywords = keyword.split(/\s+/);
    const dongPart = keywords.find(k => k.endsWith('동'));
    
    if (dongPart) {
      params.emdongNm = dongPart;
      const namePart = keywords.filter(k => k !== dongPart).join(' ');
      if (namePart) params.yadmNm = namePart;
    } else {
      params.yadmNm = keyword;
    }

    const items = await fetchPublicData(HIRA_HOSP_URL, params);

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

    return NextResponse.json({ items: normalizedItems }, normalizedItems.length > 0 ? { headers: DAILY_CACHE_HEADERS } : undefined);
  } catch (error) {
    console.error('Hospital API Error:', error);
    return NextResponse.json({ error: '병원 정보를 불러오는 중 오류가 발생했습니다.' }, { status: 502 });
  }
}
