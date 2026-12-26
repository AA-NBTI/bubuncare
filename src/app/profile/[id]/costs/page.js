'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Hospital, Pill, Wallet } from 'lucide-react';
import { EmptyGuide } from '../../../Characters';

const won = (amount) => `${amount.toLocaleString()}원`;
const sum = (items) => items.reduce((acc, cur) => acc + cur.amount, 0);

// 이용자가 직접 입력한 금액만 보여 준다. 공단 지원금이나 절감액은 근거 자료가 없어 계산하지 않는다.
export default function CostReport() {
  const router = useRouter();
  const { id: profileId } = useParams();
  const [state, setState] = useState({ status: 'loading', visits: [], meds: [] });

  useEffect(() => {
    let cancelled = false;
    async function fetchCosts() {
      const [medRes, hospRes] = await Promise.all([
        supabase.from('medications').select('id, drug_name, cost').eq('profile_id', profileId),
        supabase.from('hospital_cards').select('id, hospital_name, visit_cost').eq('profile_id', profileId),
      ]);
      if (cancelled) return;
      if (medRes.error || hospRes.error) {
        setState({ status: 'error', visits: [], meds: [] });
        return;
      }
      setState({
        status: 'done',
        visits: hospRes.data.map((h) => ({ id: h.id, name: h.hospital_name, amount: Number(h.visit_cost || 0) })).filter((v) => v.amount > 0),
        meds: medRes.data.map((m) => ({ id: m.id, name: m.drug_name, amount: Number(m.cost || 0) })).filter((m) => m.amount > 0),
      });
    }
    fetchCosts();
    return () => { cancelled = true; };
  }, [profileId]);

  const { status, visits, meds } = state;
  if (status !== 'done') {
    return (
      <div role={status === 'error' ? 'alert' : undefined} style={{ padding: '2rem', textAlign: 'center', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {status === 'error' ? '지출 기록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.' : '지출 기록을 불러오는 중...'}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button aria-label="대시보드로 돌아가기" onClick={() => router.push(`/dashboard?profile=${profileId}`)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', padding: '10px', borderRadius: '12px', color: '#1D9E75' }}><ArrowLeft size={20} /></button>
        <h1 style={{ fontSize: '20px', fontWeight: '900', margin: 0 }}>지출 기록</h1>
      </div>

      <div style={{ background: 'linear-gradient(135deg, #1D9E75 0%, #085041 100%)', padding: '28px', borderRadius: '28px', color: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Wallet size={18} /> <span style={{ fontSize: '14px', fontWeight: '800' }}>기록한 지출 합계</span>
        </div>
        <div style={{ fontSize: '32px', fontWeight: '900', marginBottom: '8px' }}>{won(sum(visits) + sum(meds))}</div>
        <p style={{ fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
          병원과 약을 등록할 때 직접 적은 금액을 더한 값입니다.
        </p>
      </div>

      {visits.length + meds.length === 0 ? (
        <EmptyGuide title="아직 적은 금액이 없어요">
          병원이나 약을 등록할 때 금액을 적으면 여기에 모여요.
        </EmptyGuide>
      ) : (
        <>
          <CostList title="진료비" icon={<Hospital size={18} color="#1D9E75" />} items={visits} empty="기록한 진료비가 없습니다." />
          <CostList title="약값" icon={<Pill size={18} color="#378ADD" />} items={meds} empty="기록한 약값이 없습니다." />
        </>
      )}
    </div>
  );
}

function CostList({ title, icon, items, empty }) {
  return (
    <section style={{ background: '#fff', borderRadius: '24px', border: '1px solid #e2e8f0', padding: '24px' }}>
      <h2 style={{ fontSize: '16px', fontWeight: '900', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        {icon} {title} <span style={{ marginLeft: 'auto' }}>{won(sum(items))}</span>
      </h2>
      {items.length === 0 ? (
        <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>{empty}</p>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {items.map((item) => (
            <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', padding: '12px 0', borderTop: '1px solid #f1f5f9', fontSize: '14px' }}>
              <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{item.name}</span>
              <span style={{ fontWeight: '800', whiteSpace: 'nowrap' }}>{won(item.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
