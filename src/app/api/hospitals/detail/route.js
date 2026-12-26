import { NextResponse } from 'next/server';

const API_KEY = process.env.PUBLIC_DATA_API_KEY;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const ykiho = searchParams.get('ykiho');

  if (!ykiho) {
    return NextResponse.json({ error: 'ykiho가 필요합니다.' }, { status: 400 });
  }

  try {
    // 1. 진료 시간 정보 (getHospWorkInfo)
    const workUrl = new URL('http://apis.data.go.kr/B551182/hospInfoServicev2/getHospWorkInfo');
    workUrl.searchParams.append('serviceKey', API_KEY);
    workUrl.searchParams.append('_type', 'json');
    workUrl.searchParams.append('ykiho', ykiho);

    // 2. 진료 과목 정보 (getHospDgcllsInfo)
    const dgcUrl = new URL('http://apis.data.go.kr/B551182/hospInfoServicev2/getHospDgcllsInfo');
    dgcUrl.searchParams.append('serviceKey', API_KEY);
    dgcUrl.searchParams.append('_type', 'json');
    dgcUrl.searchParams.append('ykiho', ykiho);

    const [workRes, dgcRes] = await Promise.allSettled([
      fetch(workUrl.toString()).then(r => r.json()),
      fetch(dgcUrl.toString()).then(r => r.json())
    ]);

    let workInfo = {};
    if (workRes.status === 'fulfilled') {
      workInfo = workRes.value.response?.body?.items?.item || {};
    }

    let departments = [];
    if (dgcRes.status === 'fulfilled') {
      const dItems = dgcRes.value.response?.body?.items?.item || [];
      departments = (Array.isArray(dItems) ? dItems : [dItems]).map(d => d.dgsbjtCdNm);
    }

    return NextResponse.json({
      workInfo,
      departments
    });
  } catch (error) {
    console.error('Hospital Detail API Error:', error);
    return NextResponse.json({ error: '상세 정보를 불러올 수 없습니다.' }, { status: 500 });
  }
}
