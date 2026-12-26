'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthProvider';
import { authErrorMessage } from '@/lib/authHelpers';

// 재설정 메일의 링크로 들어오면 Supabase가 임시 세션을 만들어 준다.
export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('두 비밀번호가 서로 다릅니다.');
      return;
    }
    setSaving(true);
    setError('');
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(authErrorMessage(updateError));
      setSaving(false);
      return;
    }
    router.replace('/dashboard');
  };

  const inputStyle = { width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #ddd', fontSize: '15px', boxSizing: 'border-box' };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #F0F9F6 0%, #FFFFFF 100%)', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '420px', background: '#fff', padding: '48px 40px', borderRadius: '32px', boxShadow: '0 20px 40px rgba(29, 158, 117, 0.08)', border: '1px solid #E1F5EE' }}>
        <h1 style={{ fontSize: '20px', fontWeight: '800', textAlign: 'center', margin: '0 0 28px' }}>새 비밀번호 설정</h1>
        {!ready ? (
          <p style={{ textAlign: 'center', color: '#666' }}>확인 중...</p>
        ) : !user ? (
          <div style={{ textAlign: 'center', color: '#666', lineHeight: '1.6' }}>
            <p>링크가 만료되었거나 올바르지 않습니다. 로그인 화면에서 재설정 메일을 다시 요청해 주세요.</p>
            <Link href="/login" style={{ color: '#1D9E75', fontWeight: 'bold', textDecoration: 'none' }}>로그인 화면으로</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input type="password" name="new-password" autoComplete="new-password" required minLength={8} placeholder="새 비밀번호 (8자 이상)" aria-label="새 비밀번호" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
            <input type="password" name="confirm-password" autoComplete="new-password" required minLength={8} placeholder="새 비밀번호 확인" aria-label="새 비밀번호 확인" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={inputStyle} />
            {error && <p role="alert" style={{ margin: 0, color: '#cf1322', fontSize: '14px' }}>{error}</p>}
            <button type="submit" disabled={saving} style={{ padding: '16px', borderRadius: '14px', background: '#1D9E75', color: '#fff', fontWeight: '800', border: 'none', fontSize: '16px', cursor: 'pointer' }}>{saving ? '저장 중...' : '비밀번호 변경'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
