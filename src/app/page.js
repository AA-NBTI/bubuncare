'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Heart, Search, Loader, Pill, X, Hospital, Database } from 'lucide-react';
import { useAuth } from '@/lib/AuthProvider';

const NAV_LINKS = [
  { name: '서비스 소개', href: '#features' },
  { name: '이용 방법', href: '#how-it-works' },
];

// 실제로 있는 기능만 적고, 아직 없는 기능은 upcoming으로 표시한다.
const FEATURES = [
  { title: '약 정보 기록', desc: '약 이름을 검색하거나 약봉투 사진의 글자를 읽어 등록하고, 아침·점심·저녁·취침 전 복용 시간을 함께 적어 둡니다.' },
  { title: '병원과 비용 기록', desc: '다녀온 병원과 진료비, 약값을 기록해 한곳에서 확인합니다.' },
  { title: '같은 약 확인', desc: '같은 이름의 약이 두 번 등록되면 표시합니다. 성분까지 비교하지는 않으니 의사나 약사와 확인해 주세요.' },
  { title: '형제자매 답 비교', desc: '형제자매가 각자 답하면 서로 다르게 보는 점과 이번 달에 할 일을 한 장으로 정리해 드릴 예정입니다.', upcoming: true },
];

const STEPS = [
  { title: '회원가입', desc: '이메일로 가입하고, 받은 메일의 링크를 눌러 인증을 마칩니다.' },
  { title: '부모님 등록', desc: '부모님의 성함과 생년월일, 주요 질환을 등록합니다.' },
  { title: '약과 병원 기록', desc: '드시는 약과 다녀온 병원을 등록합니다. 약은 검색해서 바로 등록할 수 있습니다.' },
  { title: '대시보드에서 확인', desc: '시간대별로 드실 약과 병원 기록, 지출한 비용을 한 화면에서 확인합니다.' },
];

export default function LandingPage() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const isLoggedIn = !!useAuth().user;
  
  // 검색 관련 상태
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 약물 검색 로직
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchTerm.length >= 2) {
        setIsSearching(true);
        try {
          const res = await fetch(`/api/drugs/search?itemName=${encodeURIComponent(searchTerm)}`);
          const data = await res.json();
          setSearchResults(data.items || []);
          setShowResults(true);
        } catch (err) {
          console.error('Search failed:', err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  return (
    <div style={{ background: '#fff', color: '#1a1a1a', scrollBehavior: 'smooth' }}>
      <nav style={{ 
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        padding: '0 20px',
        background: isScrolled ? 'rgba(255, 255, 255, 0.95)' : 'transparent', 
        backdropFilter: isScrolled ? 'blur(10px)' : 'none', 
        borderBottom: isScrolled ? '0.5px solid #eee' : 'none', transition: 'all 0.3s' 
      }}>
        <div style={{ maxWidth: '1200px', width: '100%', height: '72px', margin: '0 auto', display: 'flex', alignItems: 'center' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <div style={{ width: '32px', height: '32px', background: '#1D9E75', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={20} fill="#fff" color="#fff" />
            </div>
            <span style={{ fontSize: '22px', fontWeight: '900', color: '#1D9E75', letterSpacing: '-0.5px' }}>부분케어</span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginLeft: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }} className="desktop-only">
              {NAV_LINKS.map(l => <Link key={l.name} href={l.href} style={{ textDecoration: 'none', color: '#444', fontSize: '14px', fontWeight: '600' }}>{l.name}</Link>)}
              {!isLoggedIn && <Link href="/login" style={{ textDecoration: 'none', color: '#444', fontSize: '14px', fontWeight: '600' }}>로그인</Link>}
            </div>
            
            <Link href={isLoggedIn ? "/dashboard" : "/signup"} style={{ 
              background: '#1D9E75', color: '#fff', padding: '12px 24px', 
              borderRadius: '12px', textDecoration: 'none', fontSize: '14px', fontWeight: '800',
              boxShadow: '0 4px 12px rgba(29, 158, 117, 0.2)', transition: 'all 0.2s'
            }}>
              {isLoggedIn ? "대시보드" : "시작하기"}
            </Link>
          </div>
        </div>
        <div className="mobile-only" style={{ justifyContent: 'center', gap: '24px', paddingBottom: '12px' }}>
          {NAV_LINKS.map(l => <Link key={l.name} href={l.href} style={{ textDecoration: 'none', color: '#444', fontSize: '14px', fontWeight: '600' }}>{l.name}</Link>)}
          {!isLoggedIn && <Link href="/login" style={{ textDecoration: 'none', color: '#444', fontSize: '14px', fontWeight: '600' }}>로그인</Link>}
        </div>
      </nav>

      <section className="mobile-padding-x" style={{ 
        paddingTop: '160px', paddingBottom: '120px', textAlign: 'center', 
        background: 'linear-gradient(180deg, #F0F9F6 0%, #FFFFFF 100%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center'
      }}>
        <div className="fade-in" style={{ background: '#E1F5EE', color: '#085041', padding: '8px 18px', borderRadius: '30px', fontSize: '13px', fontWeight: '800', marginBottom: '32px', display: 'inline-block' }}>
          ✨ 부모님 건강 관리의 새로운 기준
        </div>
        
        <h1 className="fade-in" style={{ 
          fontSize: 'clamp(28px, 6vw, 56px)', fontWeight: '900', lineHeight: '1.2', 
          marginBottom: '24px', letterSpacing: '-1.5px', maxWidth: '900px' 
        }}>
          부모님 약·병원 정보를<br/>
          <span style={{ color: '#1D9E75' }}>자녀가 직접 관리</span>하세요
        </h1>

        <p className="fade-in" style={{ 
          fontSize: 'clamp(15px, 3vw, 18px)', color: '#666', maxWidth: '600px', 
          margin: '0 auto 40px', lineHeight: '1.6', fontWeight: '500' 
        }}>
          드시는 약을 검색하고, 약과 병원 기록을 한곳에 모아 보세요.
        </p>

        {/* [메인 검색창 구성 - 전용 페이지 리다이렉트 방식] */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            if (searchTerm.trim()) {
              router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
            }
          }}
          className="fade-in" 
          style={{ width: '100%', maxWidth: '600px', marginBottom: '64px', position: 'relative' }}
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: '#1D9E75' }}>
                <Search size={22} />
              </div>
              <input 
                type="text" 
                placeholder="부모님이 드시는 약을 검색해 보세요" 
                style={{ 
                  width: '100%', padding: '20px 20px 20px 56px', borderRadius: '18px',
                  border: '3px solid #1D9E75', fontSize: '18px', fontWeight: '700',
                  boxShadow: '0 12px 30px rgba(29, 158, 117, 0.15)', outline: 'none',
                  background: '#fff'
                }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              style={{ 
                background: '#1D9E75', color: '#fff', padding: '20px 32px', 
                borderRadius: '18px', border: 'none', fontSize: '18px', fontWeight: '800',
                cursor: 'pointer', boxShadow: '0 8px 20px rgba(29, 158, 117, 0.2)',
                whiteSpace: 'nowrap'
              }}
            >
              검색
            </button>
          </div>
          <div style={{ marginTop: '16px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
             {['타이레놀', '아스피린', '오메가3'].map(tag => (
               <button 
                 key={tag}
                 type="button"
                 onClick={() => router.push(`/search?q=${encodeURIComponent(tag)}`)}
                 style={{ 
                    background: '#f0f9f6', border: '1px solid #e1f5ee', color: '#1D9E75',
                    padding: '6px 14px', borderRadius: '30px', fontSize: '13px', fontWeight: '700',
                    cursor: 'pointer'
                 }}
               >
                 #{tag}
               </button>
             ))}
          </div>
        </form>

        <div className="mobile-stack fade-in" style={{ display: 'flex', gap: '16px', justifyContent: 'center', width: '100%', position: 'relative', zIndex: 1, marginBottom: '64px' }}>
          <Link href="/hospitals/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 24px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
            <div style={{ width: '44px', height: '44px', background: '#f0f9f6', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Hospital size={22} color="#1D9E75" />
            </div>
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#1a222d' }}>병원 찾기</div>
          </Link>
          <Link href="/pharmacies/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 24px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
            <div style={{ width: '44px', height: '44px', background: '#eff6ff', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Pill size={22} color="#3b82f6" />
            </div>
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#1a222d' }}>약국 찾기</div>
          </Link>
          <Link href="/companies/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 24px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
            <div style={{ width: '44px', height: '44px', background: '#fff7ed', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Database size={22} color="#f59e0b" />
            </div>
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#1a222d' }}>제약사 조회</div>
          </Link>
        </div>

        <div className="mobile-stack fade-in" style={{ display: 'flex', gap: '16px', justifyContent: 'center', width: '100%', position: 'relative', zIndex: 1 }}>
          <Link href={isLoggedIn ? "/dashboard" : "/signup"} className="mobile-full-width" style={{ 
            background: '#1D9E75', color: '#fff', padding: '18px 36px', 
            borderRadius: '16px', fontSize: '17px', fontWeight: '800', 
            textDecoration: 'none', display: 'flex', alignItems: 'center', 
            gap: '10px', boxShadow: '0 8px 24px rgba(29, 158, 117, 0.25)' 
          }}>
            {isLoggedIn ? "대시보드 이동" : "지금 무료로 시작하기"} <ArrowRight size={20} />
          </Link>
          <Link href="/demo" className="mobile-full-width" style={{ 
            background: '#fff', color: '#1a1a1a', padding: '18px 36px', 
            borderRadius: '16px', fontSize: '17px', fontWeight: '800', 
            textDecoration: 'none', border: '1.5px solid #eee' 
          }}>데모 둘러보기</Link>
        </div>
      </section>

      {selectedDrug && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '500px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 25px 50px rgba(0,0,0,0.25)', animation: 'fadeIn 0.3s ease-out' }}>
            <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #f1f5f9' }}>
               <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{ width: '56px', height: '56px', background: '#f8fafc', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #eee' }}>
                    {selectedDrug.itemImage ? <img src={selectedDrug.itemImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Pill size={28} color="#1D9E75" />}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: '900', margin: 0 }}>{selectedDrug.itemName}</h2>
                    <p style={{ fontSize: '14px', color: '#888', margin: '4px 0 0' }}>{selectedDrug.entpName}</p>
                  </div>
               </div>
               <button onClick={() => setSelectedDrug(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ccc' }}><X size={24} /></button>
            </div>
            <div style={{ padding: '32px', maxHeight: '60vh', overflowY: 'auto' }}>
               <h3 style={{ fontSize: '15px', fontWeight: '900', color: '#1D9E75', marginBottom: '12px' }}>🟢 효능 효과</h3>
               <p style={{ fontSize: '15px', color: '#444', lineHeight: '1.7', marginBottom: '24px' }}>{selectedDrug.efcyQesitm || '정보가 없습니다.'}</p>
               
               <h3 style={{ fontSize: '15px', fontWeight: '900', color: '#378ADD', marginBottom: '12px' }}>🔵 용법 용량</h3>
               <p style={{ fontSize: '15px', color: '#444', lineHeight: '1.7', marginBottom: '24px' }}>{selectedDrug.useMethodQesitm || '정보가 없습니다.'}</p>

               <div style={{ background: '#fff0f0', padding: '20px', borderRadius: '16px', border: '1px solid #ffdede' }}>
                 <div style={{ fontSize: '14px', fontWeight: '900', color: '#cf1322', marginBottom: '8px' }}>⚠️ 주의사항</div>
                 <p style={{ fontSize: '13px', color: '#cf1322', lineHeight: '1.6', margin: 0 }}>{selectedDrug.atpnWarnQesitm || selectedDrug.atpnQesitm || '전문가와 상의하세요.'}</p>
               </div>
            </div>
            <div style={{ padding: '24px', background: '#f8fafc', textAlign: 'center' }}>
               <Link href="/signup" style={{ background: '#1D9E75', color: '#fff', padding: '14px 28px', borderRadius: '12px', textDecoration: 'none', fontWeight: '800', display: 'inline-block', fontSize: '14px' }}>부모님 약으로 등록하고 관리받기</Link>
            </div>
          </div>
        </div>
      )}

      <section id="features" className="landing-section" style={{ padding: '80px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: '900', textAlign: 'center', margin: '0 0 12px' }}>서비스 소개</h2>
        <p style={{ color: '#666', fontSize: '16px', lineHeight: '1.7', textAlign: 'center', maxWidth: '640px', margin: '0 auto 40px' }}>
          부모님이 드시는 약과 다녀온 병원을 자녀가 한곳에 기록하고 확인하는 서비스입니다.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '24px' }}>
          {FEATURES.map((feat) => (
            <div key={feat.title} style={{ padding: '32px', background: '#f8fafc', borderRadius: '24px', border: '1px solid #f1f5f9' }}>
              {feat.upcoming && <span style={{ display: 'inline-block', background: '#FAEEDA', color: '#633806', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '800', marginBottom: '12px' }}>준비 중</span>}
              <h3 style={{ fontSize: '20px', fontWeight: '900', margin: '0 0 12px' }}>{feat.title}</h3>
              <p style={{ color: '#666', lineHeight: '1.6', fontSize: '15px', margin: 0 }}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="landing-section" style={{ padding: '80px 20px', background: '#F0F9F6' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: '900', textAlign: 'center', margin: '0 0 40px' }}>이용 방법</h2>
          <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {STEPS.map((step, i) => (
              <li key={step.title} style={{ display: 'flex', gap: '20px', background: '#fff', padding: '24px', borderRadius: '20px', border: '1px solid #E1F5EE' }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: '36px', height: '36px', borderRadius: '50%', background: '#1D9E75', color: '#fff', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', margin: '4px 0 8px' }}>{step.title}</h3>
                  <p style={{ color: '#666', lineHeight: '1.6', fontSize: '15px', margin: 0 }}>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
          <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.6', textAlign: 'center', margin: '24px 0 0' }}>
            부분케어는 기록을 돕는 서비스이며 의사나 약사의 진단과 상담을 대신하지 않습니다.
          </p>
        </div>
      </section>

      <footer style={{ padding: '80px 20px', background: '#f8fafc', borderTop: '1px solid #eee', textAlign: 'center' }}>
        <div className="mobile-stack" style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '40px' }}>
          {!isLoggedIn && <Link href="/login" style={{ fontSize: '15px', color: '#444', textDecoration: 'none', fontWeight: '700' }}>로그인</Link>}
          <Link href="/signup" style={{ fontSize: '15px', color: '#444', textDecoration: 'none', fontWeight: '700' }}>회원가입</Link>
          <Link href="/demo" style={{ fontSize: '15px', color: '#444', textDecoration: 'none', fontWeight: '700' }}>데모 버전</Link>
          <Link href="/terms" style={{ fontSize: '15px', color: '#444', textDecoration: 'none', fontWeight: '700' }}>이용약관</Link>
          <Link href="/privacy" style={{ fontSize: '15px', color: '#444', textDecoration: 'none', fontWeight: '700' }}>개인정보처리방침</Link>
        </div>
        <p style={{ fontSize: '14px', color: '#aaa', fontWeight: '500' }}>© 2026 부분케어. 자녀와 부모를 잇는 건강 파트너.</p>
      </footer>

      <style jsx global>{`
        @media (max-width: 768px) {
          br { display: none; }
        }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
