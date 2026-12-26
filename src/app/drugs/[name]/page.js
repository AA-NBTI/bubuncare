'use client';
import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Pill, Activity, Clock, ShieldAlert, ChevronRight, Loader, Share2, Heart } from 'lucide-react';
import { registerDrugPath } from '@/lib/authHelpers';
import { useSavedDrugs, toggleSavedDrug } from '@/lib/savedDrugs';

function DrugDetailContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const drugName = decodeURIComponent(params.name);
  
  const [drug, setDrug] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const isSaved = useSavedDrugs().some((d) => d.itemName === drug?.itemName);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    async function fetchDrugInfo() {
      setLoading(true);
      try {
        const reportNo = searchParams.get('reportNo');
        const url = new URL('/api/drugs/detail', window.location.origin);
        url.searchParams.append('itemName', drugName);
        if (reportNo) url.searchParams.append('reportNo', reportNo);

        const res = await fetch(url.toString());
        const data = await res.json();
        
        if (data && !data.error) {
          setDrug(data);
        } else {
          setError('해당 제품의 상세 정보를 불러올 수 없습니다.');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError('데이터를 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    }

    if (drugName) {
      fetchDrugInfo();
    }
  }, [drugName]);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: drug.itemName, url });
      } else {
        await navigator.clipboard.writeText(url);
        setNotice('주소를 복사했습니다.');
      }
    } catch (err) {
      // 이용자가 공유 창을 닫은 것은 오류가 아니다.
      if (err.name !== 'AbortError') setNotice('공유하지 못했습니다. 주소창의 주소를 복사해 주세요.');
    }
  };

  const handleSave = () => {
    const saved = toggleSavedDrug({ itemName: drug.itemName, entpName: drug.entpName, reportNo: searchParams.get('reportNo') || undefined });
    if (!saved) setNotice('이 브라우저에서는 찜을 저장할 수 없습니다.');
    else setNotice(isSaved ? '찜을 해제했습니다.' : '찜했습니다. 약 검색 화면에서 볼 수 있습니다.');
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
        <Loader size={40} color="#1D9E75" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ marginTop: '16px', color: '#64748b', fontWeight: '600' }}>약품 정보를 가져오고 있습니다...</p>
        <style jsx>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !drug) {
    return (
      <div style={{ minHeight: '100vh', padding: '24px', textAlign: 'center', background: '#f8fafc' }}>
        <div style={{ maxWidth: '600px', margin: '100px auto', background: '#fff', padding: '40px', borderRadius: '32px', border: '1px solid #e2e8f0' }}>
          <Pill size={48} color="#cbd5e1" style={{ marginBottom: '20px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '12px' }}>{error || '정보가 없습니다.'}</h2>
          <button onClick={handleBack} style={{ background: '#1D9E75', color: '#fff', border: 'none', padding: '14px 28px', borderRadius: '12px', fontWeight: '800', cursor: 'pointer' }}>뒤로 가기</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: '100px' }}>
      {/* 상단 네비게이션 */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={handleBack} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', padding: '8px', borderRadius: '12px' }}>
            <ArrowLeft size={24} />
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" aria-label="공유하기" onClick={handleShare} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Share2 size={24}/></button>
            <button type="button" aria-label="찜하기" aria-pressed={isSaved} onClick={handleSave} style={{ background: 'none', border: 'none', color: isSaved ? '#ee4035' : '#64748b', cursor: 'pointer' }}><Heart size={24} fill={isSaved ? '#ee4035' : 'none'}/></button>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 20px' }}>
        {/* 헤더 섹션 */}
        <div style={{ background: '#fff', padding: '40px 24px', borderRadius: '32px', border: '1px solid #e2e8f0', marginBottom: '24px', textAlign: 'center' }}>
          <div style={{ width: '160px', height: '160px', background: '#f8fafc', borderRadius: '32px', margin: '0 auto 28px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #f1f5f9' }}>
            {drug.itemImage ? (
              <img src={drug.itemImage} alt={drug.itemName} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '32px' }} />
            ) : (
              <Pill size={80} color="#1D9E75" />
            )}
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#1a222d', margin: '0 0 12px 0', lineHeight: 1.2 }}>{drug.itemName}</h1>
          <div style={{ fontSize: '18px', color: '#64748b', fontWeight: '700' }}>{drug.entpName}</div>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
            <span style={{ padding: '6px 12px', background: '#f0f9f6', color: '#1D9E75', borderRadius: '8px', fontSize: '13px', fontWeight: '800' }}>식약처 인증</span>
            <span style={{ padding: '6px 12px', background: drug.isSupplement ? '#fff7ed' : '#f1f5f9', color: drug.isSupplement ? '#c2410c' : '#64748b', borderRadius: '8px', fontSize: '13px', fontWeight: '800' }}>
              {drug.isSupplement ? '건강기능식품' : '일반 의약품'}
            </span>
          </div>
        </div>

        {/* 상세 정보 섹션 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Section title="효능 효과" icon={<Activity size={20}/>} content={drug.efcyQesitm} />
          <Section title="용법 용량" icon={<Clock size={20}/>} content={drug.useMethodQesitm} />
          <Section title="주의사항" icon={<ShieldAlert size={20}/>} content={drug.atpnWarnQesitm || drug.atpnQesitm} color="#ef4444" />
          
          {drug.intrcQesitm && <Section title="상호작용 (다른 약물과의 관계)" icon={<Activity size={20}/>} content={drug.intrcQesitm} />}
          {drug.seQesitm && <Section title="부작용" icon={<ShieldAlert size={20}/>} content={drug.seQesitm} />}
          {drug.depositMethodQesitm && <Section title="보관 방법" icon={<Pill size={20}/>} content={drug.depositMethodQesitm} />}
        </div>
      </main>

      <div role="status" style={{ position: 'fixed', bottom: '120px', left: '50%', transform: 'translateX(-50%)', zIndex: 110, background: '#1a222d', color: '#fff', padding: notice ? '12px 20px' : 0, borderRadius: '12px', fontSize: '14px', width: 'max-content', maxWidth: '90vw' }}>{notice}</div>

      {/* 하단 고정 액션바 */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid #e2e8f0', padding: '20px', zIndex: 100 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <button 
            onClick={() => router.push(registerDrugPath(drug))}
            style={{ 
              width: '100%', background: '#1D9E75', color: '#fff', border: 'none', 
              padding: '20px', borderRadius: '18px', fontSize: '18px', fontWeight: '900', 
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              boxShadow: '0 10px 25px rgba(29, 158, 117, 0.25)'
            }}
          >
            부모님 약으로 등록하기 <ChevronRight size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon, content, color = '#1D9E75' }) {
  if (!content) return null;
  return (
    <div style={{ background: '#fff', padding: '28px', borderRadius: '28px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{ color, background: `${color}10`, width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
        <div style={{ fontSize: '18px', fontWeight: '800', color: '#1a222d' }}>{title}</div>
      </div>
      <div style={{ fontSize: '15px', lineHeight: '1.8', color: '#475569', whiteSpace: 'pre-wrap' }}>
        {content.replace(/<[^>]*>?/gm, '')}
      </div>
    </div>
  );
}

export default function DrugDetailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DrugDetailContent />
    </Suspense>
  );
}
