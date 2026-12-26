'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, Pill, Phone, MapPin, Loader } from 'lucide-react';

export default function PharmacySearchPage() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/pharmacies/search?keyword=${encodeURIComponent(keyword)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.items || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
      setError('공공데이터 서버에서 정보를 불러오지 못했습니다. "역삼동 온누리"처럼 동 이름을 함께 입력해 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ArrowLeft size={24} />
        </button>
        <h1 style={{ fontSize: '22px', fontWeight: '900', margin: 0 }}>약국 찾기</h1>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSearch} style={{ position: 'relative', marginBottom: '40px' }}>
        <input 
          type="text" 
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="약국 이름 또는 지역 검색"
          style={{ 
            width: '100%', padding: '20px 60px 20px 24px', borderRadius: '20px', 
            border: '2px solid #3b82f6', fontSize: '16px', fontWeight: '600',
            outline: 'none', boxShadow: '0 4px 12px rgba(59, 130, 246, 0.08)'
          }}
        />
        <button type="submit" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: '#3b82f6', border: 'none', borderRadius: '14px', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <Search size={22} color="#fff" />
        </button>
      </form>

      {/* Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Loader size={40} color="#3b82f6" style={{ animation: 'spin 1s linear infinite' }} />
            <p style={{ marginTop: '16px', color: '#64748b' }}>전국 약국 정보 조회 중...</p>
          </div>
        ) : error ? (
          <div role="alert" style={{ textAlign: 'center', padding: '60px 20px', color: '#b91c1c' }}>{error}</div>
        ) : results.length > 0 ? (
          results.map((p, i) => (
            <div key={i} style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #eef2f6', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '900', margin: '0 0 6px 0', color: '#1a222d' }}>{p.name}</h3>
                  {p.phone && (
                    <a href={`tel:${p.phone}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#378ADD', textDecoration: 'none', fontSize: '15px', fontWeight: '800' }}>
                      <Phone size={14} />
                      <span>{p.phone}</span>
                    </a>
                  )}
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: '#64748b', fontSize: '14px', lineHeight: '1.5', marginTop: '12px' }}>
                <MapPin size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
                <span>{p.address}</span>
              </div>
            </div>
          ))
        ) : keyword && !loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            검색 결과가 없습니다.
          </div>
        ) : (
          <div style={{ padding: '40px 20px', background: '#f8fafc', borderRadius: '24px', textAlign: 'center' }}>
            <Pill size={40} color="#cbd5e1" style={{ marginBottom: '16px' }} />
            <p style={{ margin: 0, color: '#64748b', fontSize: '15px', fontWeight: '600' }}>약국 이름이나 동 이름으로 찾아보세요. 영업시간은 전화로 확인해 주세요.</p>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
