import { NextResponse } from 'next/server';
import { fetchPublicData } from '@/lib/publicData';

// 건강보험심사평가원_의료기관별상세정보서비스 (병원 검색과 별도로 활용 신청이 필요하다)
const HIRA_DETAIL_URL = 'https://apis.data.go.kr/B551182/MadmDtlInfoService2.8';

const DAYS = [['월', 'Mon'], ['화', 'Tue'], ['수', 'Wed'], ['목', 'Thu'], ['금', 'Fri'], ['토', 'Sat'], ['일', 'Sun']];

// 900 또는 "0900" → "09:00"
function toClock(value) {
  const digits = String(value ?? '').trim().padStart(4, '0');
  return /^\d{4}$/.test(digits) && digits !== '0000' ? `${digits.slice(0, 2)}:${digits.slice(2)}` : null;
}

function toHours(info) {
  return DAYS.flatMap(([day, key]) => {
    const start = toClock(info[`trmt${key}Start`]);
    const end = toClock(info[`trmt${key}End`]);
    return start && end ? [{ day, time: `${start} ~ ${end}` }] : [];
  });
}

// 공공데이터 응답을 기다리는 시간(25초)보다 길어야 한다.
export const maxDuration = 30;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const ykiho = searchParams.get('ykiho');

  if (!ykiho) {
    return NextResponse.json({ error: 'ykiho가 필요합니다.' }, { status: 400 });
  }

  const [infoResult, departmentResult] = await Promise.allSettled([
    fetchPublicData(`${HIRA_DETAIL_URL}/getDtlInfo2.8`, { _type: 'json', ykiho }),
    fetchPublicData(`${HIRA_DETAIL_URL}/getDgsbjtInfo2.8`, { _type: 'json', numOfRows: '100', ykiho })
  ]);

  for (const result of [infoResult, departmentResult]) {
    if (result.status === 'rejected') console.error('Hospital Detail API Error:', result.reason);
  }
  if (infoResult.status === 'rejected' && departmentResult.status === 'rejected') {
    return NextResponse.json({ error: '상세 정보를 불러올 수 없습니다.' }, { status: 502 });
  }

  const info = infoResult.value?.[0] ?? {};
  return NextResponse.json({
    hours: toHours(info),
    lunch: info.lunchWeek || null,
    closedSunday: info.noTrmtSun || null,
    closedHoliday: info.noTrmtHoli || null,
    departments: (departmentResult.value ?? []).map(d => d.dgsbjtCdNm).filter(Boolean)
  });
}
