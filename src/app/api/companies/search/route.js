import { NextResponse } from 'next/server';
import { fetchPublicData } from '@/lib/publicData';

// 식품의약품안전처_의약품 등 업체허가현황
const COMPANY_API_URL = 'https://apis.data.go.kr/1471000/DrugEtcBsshBspmStusService01/getDrugBsshListInq01';

// 공공데이터 응답을 기다리는 시간(20초)보다 길어야 한다.
export const maxDuration = 30;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword')?.trim();

  if (!keyword) {
    return NextResponse.json({ items: [] });
  }

  try {
    // 업체명 파라미터는 대소문자를 구분한다. 틀리면 오류 없이 전체 목록이 온다.
    const items = await fetchPublicData(COMPANY_API_URL, { type: 'json', numOfRows: '50', Entrps: keyword });

    const normalizedItems = items.map(item => ({
      name: item.ENTRPS,
      address: item.ADRES,
      type: item.INDUTY,    // 업종 (의약품, 마약류제조업자 등)
      id: item.PRMISN_NO,   // 업체 허가 번호
      permitDate: item.PRMISN_DT?.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
    })).filter(item => item.name);

    return NextResponse.json({ items: normalizedItems });
  } catch (error) {
    console.error('Company API Error:', error);
    return NextResponse.json({ error: '제약사 정보를 불러오는 중 오류가 발생했습니다.' }, { status: 502 });
  }
}
