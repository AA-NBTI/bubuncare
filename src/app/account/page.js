'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthProvider';
import { OPERATOR } from '@/lib/operator';
import { clearSavedDrugs } from '@/lib/savedDrugs';

export default function AccountPage() {
  const { user } = useAuth();
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async (e) => {
    e.preventDefault();
    setDeleting(true);
    setError('');
    const { error: deleteError } = await supabase.rpc('delete_own_account');
    if (deleteError) {
      setError(`탈퇴를 처리하지 못했습니다. 잠시 후 다시 시도하거나 ${OPERATOR.phone} 또는 ${OPERATOR.email}으로 요청해 주세요.`);
      setDeleting(false);
      return;
    }
    // 계정이 이미 없으므로 이 브라우저의 로그인 정보만 지운다.
    await supabase.auth.signOut({ scope: 'local' });
    clearSavedDrugs();
    alert('탈퇴했습니다. 등록한 기록을 모두 삭제했습니다.');
    window.location.href = '/';
  };

  return (
    <div style={{ maxWidth: '520px', margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontSize: '22px' }}>내 계정</h1>
      <p>{user?.user_metadata?.full_name} · {user?.email}</p>
      <p><Link href="/terms">이용약관</Link> · <Link href="/privacy">개인정보처리방침</Link></p>

      <form onSubmit={handleDelete} style={{ marginTop: '32px', padding: '24px', borderRadius: '16px', border: '1px solid #ffccc7', background: '#fff' }}>
        <h2 style={{ fontSize: '17px', marginTop: 0 }}>회원 탈퇴</h2>
        <p>계정과 보호자 정보, 등록한 부모님, 병원, 약 기록을 모두 삭제합니다. 되돌릴 수 없습니다.</p>
        <label htmlFor="confirm-delete">계속하려면 <strong>탈퇴</strong>라고 입력해 주세요.</label>
        <input id="confirm-delete" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '12px', margin: '8px 0 12px', borderRadius: '10px', border: '1px solid #ddd' }} />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={deleting || confirmText !== '탈퇴'} style={{ padding: '12px 20px', borderRadius: '10px', border: 'none', background: confirmText === '탈퇴' ? '#cf1322' : '#d9d9d9', color: '#fff', fontWeight: 800 }}>
          {deleting ? '처리 중...' : '탈퇴하기'}
        </button>
      </form>
    </div>
  );
}
