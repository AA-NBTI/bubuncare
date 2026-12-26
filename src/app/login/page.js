'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Heart, Mail, Lock, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthProvider';
import { authErrorMessage, safeNextPath, withNext } from '@/lib/authHelpers';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const userId = user?.id;
  const nextPath = safeNextPath(searchParams.get('next'));

  // 로그인에 성공했거나 이미 로그인된 경우 이동
  useEffect(() => {
    if (userId) router.replace(nextPath);
  }, [userId, nextPath, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) {
      setError(authErrorMessage(signInError));
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('비밀번호를 재설정할 이메일 주소를 먼저 입력해 주세요.');
      return;
    }
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (resetError) setError(authErrorMessage(resetError));
    else setNotice('가입된 이메일이라면 비밀번호 재설정 메일이 도착합니다. 메일함을 확인해 주세요.');
    setLoading(false);
  };

  return (
    <div style={{ 
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #F0F9F6 0%, #FFFFFF 100%)', padding: '20px'
    }}>
      <div style={{ 
        width: '100%', maxWidth: '420px', background: '#fff', padding: '48px 40px',
        borderRadius: '32px', boxShadow: '0 20px 40px rgba(29, 158, 117, 0.08)',
        border: '1px solid #E1F5EE'
      }}>
        {/* 로고 영역 */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{ width: '36px', height: '36px', background: '#1D9E75', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={22} fill="#fff" color="#fff" />
            </div>
            <span style={{ fontSize: '24px', fontWeight: '900', color: '#1D9E75', letterSpacing: '-0.5px' }}>부분케어</span>
          </Link>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333' }}>다시 만나서 반가워요!</h2>
          <p style={{ fontSize: '14px', color: '#888', marginTop: '6px' }}>부모님 건강 관리를 계속해 보세요.</p>
        </div>

        {/* 로그인 폼 */}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ position: 'relative' }}>
            <Mail size={18} color="#999" style={{ position: 'absolute', left: '14px', top: '15px' }} />
            <input 
              type="email" name="email" autoComplete="email" required placeholder="이메일 주소" aria-label="이메일 주소"
              value={email} onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '14px 14px 14px 44px', borderRadius: '12px', border: '1px solid #ddd', fontSize: '15px', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <Lock size={18} color="#999" style={{ position: 'absolute', left: '14px', top: '15px' }} />
            <input 
              type="password" name="password" autoComplete="current-password" required placeholder="비밀번호" aria-label="비밀번호"
              value={password} onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '14px 14px 14px 44px', borderRadius: '12px', border: '1px solid #ddd', fontSize: '15px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" onClick={handleForgotPassword} disabled={loading} style={{ background: 'none', border: 'none', color: '#666', fontSize: '13px', cursor: 'pointer' }}>비밀번호를 잊으셨나요?</button>
          </div>

          {error && <p role="alert" style={{ margin: 0, padding: '12px 14px', borderRadius: '12px', background: '#fff1f0', color: '#cf1322', fontSize: '14px', lineHeight: '1.5' }}>{error}</p>}
          {notice && <p role="status" style={{ margin: 0, padding: '12px 14px', borderRadius: '12px', background: '#E1F5EE', color: '#085041', fontSize: '14px', lineHeight: '1.5' }}>{notice}</p>}

          <button 
            type="submit" disabled={loading}
            style={{ 
              width: '100%', padding: '16px', borderRadius: '14px', 
              background: '#1D9E75', color: '#fff', fontWeight: '800', border: 'none',
              fontSize: '16px', cursor: 'pointer', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
            }}
          >
            {loading ? '처리 중...' : '확인하고 시작하기'} <ArrowRight size={18} />
          </button>
        </form>

        {/* 간편 로그인: 제공업체 연동 전까지 비활성 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '32px 0' }}>
          <div style={{ flex: 1, height: '1px', background: '#eee' }}></div>
          <span style={{ fontSize: '12px', color: '#888' }}>간편 로그인 준비 중</span>
          <div style={{ flex: 1, height: '1px', background: '#eee' }}></div>
        </div>
        <div style={{ display: 'flex', gap: '12px', opacity: 0.5 }}>
          {['카카오', '네이버'].map((name) => (
            <button key={name} type="button" disabled style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #ddd', background: '#fff', cursor: 'not-allowed', fontSize: '13px' }}>
              {name}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '40px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
          아직 회원이 아니신가요? 
          <Link href={withNext('/signup', searchParams.get('next'))} style={{ marginLeft: '8px', color: '#1D9E75', fontWeight: 'bold', textDecoration: 'none' }}>지금 가입하기</Link>
          <p style={{ fontSize: '12px' }}><Link href="/terms">이용약관</Link> · <Link href="/privacy">개인정보처리방침</Link></p>
        </div>
      </div>
    </div>
  );
}
