'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useSavedDrugs } from '@/lib/savedDrugs';
import { registerDrugPath } from '@/lib/authHelpers';
import { ArrowLeft, Search, Pill, ChevronRight, Loader, Heart, Activity, Clock, AlertTriangle, ChevronDown } from 'lucide-react';

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const savedDrugs = useSavedDrugs();
  
  const [searchTerm, setSearchTerm] = useState(query);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visibleMeds, setVisibleMeds] = useState(10);
  const [visibleSupps, setVisibleSupps] = useState(10);

  const fetchResults = async (q) => {
    if (q.length < 2) return;
    setLoading(true);
    setFailed(false);
    setVisibleMeds(10);
    setVisibleSupps(10);
    try {
      const res = await fetch(`/api/drugs/search?itemName=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.items || []);
    } catch (err) {
      console.error('Search failed:', err);
      setResults([]);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      fetchResults(query);
    }
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* 상단 검색 헤더 */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => router.push('/')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '8px' }}>
            <ArrowLeft size={24} />
          </button>
          
          <form onSubmit={handleSearch} style={{ flex: 1, position: 'relative' }}>
            <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#1D9E75' }}>
              <Search size={20} />
            </div>
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="약 이름을 입력하세요"
              style={{ 
                width: '100%', padding: '12px 16px 12px 48px', borderRadius: '12px',
                border: '2px solid #1D9E75', fontSize: '16px', fontWeight: '600',
                outline: 'none', background: '#fff'
              }}
            />
          </form>
        </div>
      </div>

      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 20px' }}>
        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '18px', fontWeight: '800', color: '#1a222d' }}>
            '{query}' 검색 결과 <span style={{ color: '#1D9E75', marginLeft: '4px' }}>{results.length}</span>
          </h1>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0' }}>
            <Loader size={40} color="#1D9E75" style={{ animation: 'spin 1s linear infinite' }} />
            <p style={{ marginTop: '16px', color: '#64748b', fontWeight: '600' }}>데이터베이스 검색 중...</p>
          </div>
        ) : failed ? (
          <p role="alert" style={{ textAlign: 'center', padding: '60px 0', fontWeight: '700' }}>약 정보를 지금 불러오지 못했습니다. 잠시 후 다시 검색해 주세요.</p>
        ) : results.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* 1. 의약품 섹션 */}
            {results.filter(r => !r.isSupplement).length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <Pill size={18} color="#1D9E75" />
                  <h2 style={{ fontSize: '16px', fontWeight: '900', color: '#1a222d', margin: 0 }}>의약품 </h2>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>{results.filter(r => !r.isSupplement).length}건</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {results.filter(r => !r.isSupplement).slice(0, visibleMeds).map((drug, i) => (
                    <DrugCard key={`med-${i}`} drug={drug} router={router} />
                  ))}
                  {results.filter(r => !r.isSupplement).length > visibleMeds && (
                    <button 
                      onClick={() => setVisibleMeds(prev => prev + 20)}
                      style={{ padding: '16px', background: '#fff', border: '1px solid #eef2f6', borderRadius: '16px', color: '#1D9E75', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      의약품 더보기 <ChevronDown size={18} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 2. 건강기능식품 섹션 */}
            {results.filter(r => r.isSupplement).length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <Heart size={18} color="#ee4035" />
                  <h2 style={{ fontSize: '16px', fontWeight: '900', color: '#1a222d', margin: 0 }}>건강기능식품</h2>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>{results.filter(r => r.isSupplement).length}건</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {results.filter(r => r.isSupplement).slice(0, visibleSupps).map((drug, i) => (
                    <DrugCard key={`supp-${i}`} drug={drug} router={router} />
                  ))}
                  {results.filter(r => r.isSupplement).length > visibleSupps && (
                    <button 
                      onClick={() => setVisibleSupps(prev => prev + 20)}
                      style={{ padding: '16px', background: '#fff', border: '1px solid #eef2f6', borderRadius: '16px', color: '#ee4035', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      건강기능식품 더보기 <ChevronDown size={18} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: '24px', border: '1px solid #eef2f6' }}>
            <div style={{ marginBottom: '20px', opacity: 0.5 }}>
              <AlertTriangle size={48} color="#f59e0b" style={{ margin: '0 auto' }} />
            </div>
            <p style={{ fontSize: '16px', color: '#1a222d', fontWeight: '800' }}>'{query}' 검색 결과가 없습니다.</p>
            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '12px', lineHeight: '1.6' }}>
              오메가3, 비타민 등 <strong>건강기능식품</strong>은 의약품 데이터베이스에 없을 수 있습니다.<br/>
              정보가 검색되지 않아도 직접 내용을 입력하여 등록할 수 있습니다.
            </p>
            <Link href={registerDrugPath({ itemName: query })} style={{
              marginTop: '24px', display: 'inline-block', background: '#378ADD', color: '#fff', 
              padding: '14px 24px', borderRadius: '12px', textDecoration: 'none', fontWeight: '800'
            }}>
              수동으로 정보 등록하기
            </Link>
          </div>
        )}

        {savedDrugs.length > 0 && (
          <div style={{ marginTop: '48px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: '900', color: '#1a222d', margin: '0 0 4px' }}>찜한 약</h2>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px' }}>이 기기의 브라우저에만 저장됩니다.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {savedDrugs.map((drug) => <DrugCard key={drug.itemName} drug={drug} router={router} />)}
            </div>
          </div>
        )}

        <div style={{ marginTop: '48px', padding: '32px', background: '#1D9E75', borderRadius: '24px', color: '#fff', textAlign: 'center' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '12px' }}>부모님 건강 관리를 시작하세요</h2>
          <p style={{ opacity: 0.9, fontSize: '15px', marginBottom: '24px', lineHeight: '1.6' }}>
            검색하신 약을 부모님 복약 리스트에 등록하고<br/>
            병원 기록과 의료비도 함께 확인해 보세요.
          </p>
          <Link href="/signup" style={{ 
            background: '#fff', color: '#1D9E75', padding: '14px 28px', 
            borderRadius: '12px', textDecoration: 'none', fontWeight: '800', 
            display: 'inline-block', fontSize: '15px'
          }}>
            무료로 시작하기
          </Link>
        </div>
      </main>

      <style jsx global>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchResultsContent />
    </Suspense>
  );
}

function DrugCard({ drug, router }) {
  const handleDetailClick = () => {
    let url = `/drugs/${encodeURIComponent(drug.itemName)}`;
    if (drug.reportNo) {
      url += `?reportNo=${encodeURIComponent(drug.reportNo)}`;
    }
    router.push(url);
  };

  return (
    <div 
      style={{ 
        background: '#fff', padding: '20px', borderRadius: '20px', border: '1px solid #eef2f6',
        display: 'flex', alignItems: 'center', gap: '20px', cursor: 'pointer',
        transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
      }}
      onClick={handleDetailClick}
    >
      <div style={{ width: '64px', height: '64px', background: '#f8fafc', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid #f1f5f9' }}>
        {drug.itemImage ? (
          <img src={drug.itemImage} alt={drug.itemName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '14px' }} />
        ) : (
          <Pill size={32} color={drug.isSupplement ? "#ee4035" : "#1D9E75"} />
        )}
      </div>
      
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '17px', fontWeight: '900', color: '#1a222d', marginBottom: '4px' }}>{drug.itemName}</div>
        <div style={{ fontSize: '14px', color: '#64748b' }}>{drug.entpName}</div>
      </div>

      <ChevronRight size={20} color="#cbd5e1" />
    </div>
  );
}
