'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthProvider';
import { withNext } from '@/lib/authHelpers';

// 검색에서 고른 약을 어느 부모님께 등록할지 정하고 등록 화면으로 보낸다.
export default function RegisterMedication() {
  const router = useRouter();
  const query = useSearchParams().toString();
  const userId = useAuth().user?.id;
  const [profiles, setProfiles] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    supabase.from('care_profiles').select('id, name').eq('child_user_id', userId).order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setFailed(true);
        else if (data.length === 0) router.replace(withNext('/profile/new', `/medications/register?${query}`));
        else if (data.length === 1) router.replace(`/profile/${data[0].id}/medications/new?${query}`);
        else setProfiles(data);
      });
    return () => { cancelled = true; };
  }, [userId, query, router]);

  if (failed) return <p role="alert" style={{ textAlign: 'center', color: '#666' }}>이용자 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>;
  if (profiles.length === 0) return <p style={{ textAlign: 'center', color: '#666' }}>불러오는 중...</p>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '24px' }}>어느 분의 약인가요?</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {profiles.map((p) => (
          <Link key={p.id} href={`/profile/${p.id}/medications/new?${query}`} style={{ padding: '20px', background: '#fff', border: '1px solid #e1e8ef', borderRadius: '16px', color: '#1a222d', fontWeight: '700', textDecoration: 'none' }}>{p.name}</Link>
        ))}
      </div>
    </div>
  );
}
