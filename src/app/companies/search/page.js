'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, Database, MapPin, Loader, FileCheck } from 'lucide-react';

export default function CompanySearchPage() {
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
      const res = await fetch(`/api/companies/search?keyword=${encodeURIComponent(keyword)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.items || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
      setError('공공데이터 서버에서 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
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
        <h1 style={{ fontSize: '22px', fontWeight: '900', margin: 0 }}>제약사 조회</h1>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSearch} style={{ position: 'relative', marginBottom: '40px' }}>
        <input 
          type="text" 
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="제약사 이름 검색"
          style={{ 
            width: '100%', padding: '20px 60px 20px 24px', borderRadius: '20px', 
            border: '2px solid #f59e0b', fontSize: '16px', fontWeight: '600',
            outline: 'none', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.08)'
          }}
        />
        <button type="submit" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: '#f59e0b', border: 'none', borderRadius: '14px', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <Search size={22} color="#fff" />
        </button>
      </form>

      {/* Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Loader size={40} color="#f59e0b" style={{ animation: 'spin 1s linear infinite' }} />
            <p style={{ marginTop: '16px', color: '#64748b' }}>전국 제약업체 데이터 조회 중...</p>
          </div>
        ) : error ? (
          <div role="alert" style={{ textAlign: 'center', padding: '60px 20px', color: '#b91c1c' }}>{error}</div>
        ) : results.length > 0 ? (
          results.map((c, i) => (
            <div key={i} style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #eef2f6', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', padding: '4px 8px', background: '#fffbeb', color: '#b45309', borderRadius: '6px' }}>{c.type}</span>
                <span style={{ fontSize: '11px', fontWeight: '800', padding: '4px 8px', background: '#f0fdf4', color: '#166534', borderRadius: '6px' }}>정식 허가</span>
              </div>
              <h3 style={{ fontSize: '19px', fontWeight: '900', margin: '0 0 16px 0', color: '#1a222d' }}>{c.name}</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#64748b', fontSize: '14px' }}>
                  <MapPin size={16} style={{ marginTop: '2px' }} />
                  <span>{c.address}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
                  <FileCheck size={14} />
                  <span>허가 일자: {c.permitDate}</span>
                </div>
              </div>
            </div>
          ))
        ) : keyword && !loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            검색 결과가 없습니다.
          </div>
        ) : (
          <div style={{ padding: '40px 20px', background: '#f8fafc', borderRadius: '24px', textAlign: 'center' }}>
            <Database size={40} color="#cbd5e1" style={{ marginBottom: '16px' }} />
            <p style={{ margin: 0, color: '#64748b', fontSize: '15px', fontWeight: '600' }}>전국 제약사의 정식 허가 정보를 조회합니다.</p>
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
