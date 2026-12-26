'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Heart, UserCheck, ShieldCheck, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthProvider';
import { authErrorMessage, safeNextPath, withNext } from '@/lib/authHelpers';
import { TERMS_VERSION } from '@/lib/operator';

export default function SignupPage() {
  const router = useRouter();
  const next = useSearchParams().get('next');
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [mailSent, setMailSent] = useState(false);
  const [agreed, setAgreed] = useState({ age: false, terms: false, privacy: false });

  const userId = user?.id;
  const firstPage = withNext(role === 'guardian' ? '/profile/new' : '/guardian/new', next);

  // 가입 직후에는 첫 등록 화면으로, 이미 로그인된 상태로 들어왔다면 대시보드로 이동
  useEffect(() => {
    if (userId) router.replace(loading ? firstPage : safeNextPath(next));
  }, [userId, loading, firstPage, next, router]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: formData.email.trim(),
      password: formData.password,
      options: {
        data: { full_name: formData.name.trim(), role, terms_version: TERMS_VERSION, agreed_at: new Date().toISOString() },
        emailRedirectTo: `${window.location.origin}${firstPage}`,
      },
    });
    if (signUpError) {
      setError(authErrorMessage(signUpError));
      setLoading(false);
    } else if (!data.session) {
      // 이메일 인증이 켜져 있으면 메일의 링크를 눌러야 세션이 생긴다.
      setMailSent(true);
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #F0F9F6 0%, #FFFFFF 100%)', padding: '20px'
    }}>
      <div style={{ width: '100%', maxWidth: '500px', background: '#fff', padding: '48px 40px', borderRadius: '32px', boxShadow: '0 20px 40px rgba(29, 158, 117, 0.08)', border: '1px solid #E1F5EE' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{ width: '36px', height: '36px', background: '#1D9E75', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Heart size={22} fill="#fff" color="#fff" /></div>
            <span style={{ fontSize: '24px', fontWeight: '900', color: '#1D9E75' }}>부분케어</span>
          </Link>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>{mailSent ? '메일을 확인해 주세요' : step === 1 ? '가입 유형 선택' : '회원정보 입력'}</h2>
        </div>

        {mailSent ? (
          <div role="status" style={{ textAlign: 'center', color: '#555', fontSize: '15px', lineHeight: '1.7' }}>
            <p style={{ margin: '0 0 24px' }}><strong>{formData.email.trim()}</strong>으로 인증 메일을 보냈습니다. 메일의 링크를 누르면 가입이 완료됩니다. 이미 가입한 이메일이라면 로그인해 주세요.</p>
            <Link href={withNext('/login', next)} style={{ color: '#1D9E75', fontWeight: 'bold', textDecoration: 'none' }}>로그인 화면으로</Link>
          </div>
        ) : step === 1 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <button onClick={() => { setRole('guardian'); setStep(2); }} style={{ padding: '24px', borderRadius: '20px', border: '2px solid #eee', background: '#fff', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ width: '56px', height: '56px', background: '#E1F5EE', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D9E75' }}><ShieldCheck size={32} /></div>
              <div><div style={{ fontSize: '17px', fontWeight: 'bold' }}>보호자</div><div style={{ fontSize: '13px', color: '#777' }}>부모님 약·병원 기록 관리</div></div>
              <ArrowRight size={20} color="#ccc" style={{ marginLeft: 'auto' }} />
            </button>
            <button onClick={() => { setRole('user'); setStep(2); }} style={{ padding: '24px', borderRadius: '20px', border: '2px solid #eee', background: '#fff', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ width: '56px', height: '56px', background: '#F0F7FF', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#378ADD' }}><UserCheck size={32} /></div>
              <div><div style={{ fontSize: '17px', fontWeight: 'bold' }}>이용자</div><div style={{ fontSize: '13px', color: '#777' }}>내 약·병원 기록 관리</div></div>
              <ArrowRight size={20} color="#ccc" style={{ marginLeft: 'auto' }} />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <input type="text" name="name" autoComplete="name" required placeholder="성함" aria-label="성함" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #ddd' }} />
            <input type="email" name="email" autoComplete="email" required placeholder="이메일" aria-label="이메일" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #ddd' }} />
            <input type="password" name="password" autoComplete="new-password" required minLength={8} placeholder="비밀번호 (8자 이상)" aria-label="비밀번호" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #ddd' }} />
            <div className="consent">
              <label><input type="checkbox" required checked={agreed.age} onChange={(e) => setAgreed({ ...agreed, age: e.target.checked })} />(필수) 만 14세 이상입니다.</label>
              <label><input type="checkbox" required checked={agreed.terms} onChange={(e) => setAgreed({ ...agreed, terms: e.target.checked })} /><span>(필수) <Link href="/terms" target="_blank">이용약관</Link>에 동의합니다.</span></label>
              <label><input type="checkbox" required checked={agreed.privacy} onChange={(e) => setAgreed({ ...agreed, privacy: e.target.checked })} />(필수) 개인정보 수집·이용에 동의합니다.</label>
              <p>목적: 회원 관리와 서비스 제공 · 항목: 이름, 이메일, 비밀번호, 가입 유형 · 기간: 탈퇴할 때까지 · 동의하지 않으면 가입할 수 없습니다. <Link href="/privacy" target="_blank">개인정보처리방침</Link></p>
            </div>
            {error && <p role="alert" style={{ margin: 0, padding: '12px 14px', borderRadius: '12px', background: '#fff1f0', color: '#cf1322', fontSize: '14px', lineHeight: '1.5' }}>{error}</p>}
            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button type="button" onClick={() => setStep(1)} style={{ flex: 1, padding: '16px', borderRadius: '14px', border: '1px solid #ddd', background: '#fff' }}>이전</button>
              <button type="submit" disabled={loading} style={{ flex: 2, padding: '16px', borderRadius: '14px', background: role === 'guardian' ? '#1D9E75' : '#378ADD', color: '#fff', fontWeight: '800' }}>{loading ? '처리 중' : '가입 완료'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
