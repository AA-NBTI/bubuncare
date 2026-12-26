'use client';
import { useState, useEffect } from 'react';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthProvider';
import { isDemoPage } from '@/lib/authHelpers';

// 주소의 프로필이 로그인한 사용자의 것인지 확인한 뒤 하위 화면을 보여 준다.
export default function ProfileLayout({ children }) {
  const { id: profileId } = useParams();
  const isDemo = isDemoPage(usePathname(), useSearchParams());
  const userId = useAuth().user?.id;
  const [checked, setChecked] = useState({ key: null, result: null });
  const key = `${userId}:${profileId}`;

  useEffect(() => {
    if (isDemo || !userId) return;
    let cancelled = false;
    supabase.from('care_profiles').select('id').eq('id', profileId).eq('child_user_id', userId).maybeSingle()
      .then(({ data, error }) => {
        // 22P02: 주소의 id가 UUID 형식이 아님 → 없는 프로필로 취급
        const result = data ? 'owner' : error && error.code !== '22P02' ? 'error' : 'none';
        if (!cancelled) setChecked({ key, result });
      });
    return () => { cancelled = true; };
  }, [isDemo, userId, profileId, key]);

  if (isDemo) return children;
  const result = checked.key === key ? checked.result : null;
  if (result === 'owner') return children;

  const message = {
    none: '이용자 정보를 찾을 수 없습니다.',
    error: '정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
  }[result] || '불러오는 중...';

  return (
    <div style={{ padding: '80px 20px', textAlign: 'center', color: '#666' }}>
      <p>{message}</p>
      {result && <Link href="/dashboard" style={{ color: '#1D9E75', fontWeight: '700', textDecoration: 'none' }}>대시보드로 이동</Link>}
    </div>
  );
}
