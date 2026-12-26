'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, Hospital, Phone, MapPin, Loader, ChevronRight, ChevronUp } from 'lucide-react';
import Link from 'next/link';

function HospitalDetail({ detail }) {
  if (!detail) return null;
  if (detail.error) {
    return (
      <div role="status" style={{ marginBottom: '24px', fontSize: '13px', color: '#64748b' }}>
        진료시간과 진료과 정보를 지금 불러올 수 없습니다.
      </div>
    );
  }

  const { hours, lunch, closedSunday, closedHoliday, departments } = detail;
  const notes = [['점심시간', lunch], ['일요일', closedSunday], ['공휴일', closedHoliday]].filter(([, value]) => value);
  const heading = { fontSize: '14px', fontWeight: '900', color: '#1a222d', marginBottom: '12px' };
  const row = { display: 'flex', gap: '16px', fontSize: '14px', color: '#475569', lineHeight: '1.8' };

  return (
    <>
      {(hours.length > 0 || notes.length > 0) && (
        <div style={{ marginBottom: '24px' }}>
          <div style={heading}>🕘 진료시간</div>
          {[...hours.map(({ day, time }) => [`${day}요일`, time]), ...notes].map(([label, value], i) => (
            <div key={i} style={row}>
              <span style={{ flex: '0 0 60px', fontWeight: '700' }}>{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
      )}
      {departments.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div style={heading}>🩺 진료과</div>
          <div style={{ fontSize: '14px', color: '#475569', lineHeight: '1.8' }}>{departments.join(', ')}</div>
        </div>
      )}
    </>
  );
}

export default function HospitalSearchPage() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [details, setDetails] = useState({});
  const [detailLoading, setDetailLoading] = useState(false);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setExpandedId(null);
    setError('');
    try {
      const res = await fetch(`/api/hospitals/search?keyword=${encodeURIComponent(keyword)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.items || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
      setError('공공데이터 서버에서 정보를 불러오지 못했습니다. "하단동 내과"처럼 동 이름을 함께 입력해 다시 시도해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = async (h) => {
    if (expandedId === h.id) {
      setExpandedId(null);
      return;
    }

    setExpandedId(h.id);
    if (!details[h.id] || details[h.id].error) {
      setDetailLoading(true);
      try {
        const res = await fetch(`/api/hospitals/detail?ykiho=${encodeURIComponent(h.id)}`);
        const data = await res.json();
        setDetails(prev => ({ ...prev, [h.id]: data }));
      } catch (err) {
        console.error('Detail fetch error:', err);
        setDetails(prev => ({ ...prev, [h.id]: { error: true } }));
      } finally {
        setDetailLoading(false);
      }
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ArrowLeft size={24} />
        </button>
        <h1 style={{ fontSize: '22px', fontWeight: '900', margin: 0 }}>병원 찾기</h1>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSearch} style={{ position: 'relative', marginBottom: '40px' }}>
        <input 
          type="text" 
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="지역명 + 병원명 (예: 하단동 내과)"
          style={{ 
            width: '100%', padding: '20px 60px 20px 24px', borderRadius: '20px', 
            border: '2px solid #1D9E75', fontSize: '16px', fontWeight: '600',
            outline: 'none', boxShadow: '0 4px 12px rgba(29, 158, 117, 0.08)'
          }}
        />
        <button type="submit" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: '#1D9E75', border: 'none', borderRadius: '14px', width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <Search size={22} color="#fff" />
        </button>
      </form>

      {/* Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Loader size={40} color="#1D9E75" className="spin-animation" />
            <p style={{ marginTop: '16px', color: '#64748b' }}>데이터 조회 중...</p>
          </div>
        ) : error ? (
          <div role="alert" style={{ textAlign: 'center', padding: '60px 20px', color: '#b91c1c' }}>{error}</div>
        ) : results.length > 0 ? (
          results.map((h, i) => (
            <div key={i} onClick={() => toggleExpand(h)} style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: expandedId === h.id ? '2px solid #1D9E75' : '1px solid #eef2f6', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', cursor: 'pointer', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: '800', color: '#1D9E75', marginBottom: '6px', background: '#f0f9f6', display: 'inline-block', padding: '2px 8px', borderRadius: '6px', textTransform: 'uppercase' }}>{h.type}</div>
                  <h3 style={{ fontSize: '19px', fontWeight: '900', margin: '0 0 8px 0', color: '#1a222d' }}>{h.name}</h3>
                  <a href={`tel:${h.phone}`} onClick={e => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#3b82f6', textDecoration: 'none', fontSize: '15px', fontWeight: '800' }}>
                    <Phone size={14} />
                    <span>{h.phone}</span>
                  </a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {h.specialistCount > 0 && (
                    <div style={{ background: '#eff6ff', padding: '8px 12px', borderRadius: '14px', textAlign: 'center', border: '1px solid #dbeafe' }}>
                      <div style={{ fontSize: '9px', color: '#3b82f6', fontWeight: '800', marginBottom: '2px' }}>전문의</div>
                      <div style={{ fontSize: '16px', fontWeight: '900', color: '#1d4ed8' }}>{h.specialistCount}명</div>
                    </div>
                  )}
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {expandedId === h.id ? <ChevronUp size={20} color="#1D9E75" /> : <ChevronRight size={20} color="#cbd5e1" />}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', color: '#64748b', fontSize: '14px', lineHeight: '1.6', borderTop: '1px solid #f8fafc', paddingTop: '16px' }}>
                <MapPin size={16} style={{ marginTop: '3px', flexShrink: 0, color: '#64748b' }} />
                <span>{h.address}</span>
              </div>

              {expandedId === h.id && (
                <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '2px solid #f1f5f9', animation: 'fadeIn 0.3s ease-out' }}>
                  {detailLoading ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}><Loader size={24} color="#1D9E75" className="spin-animation" /></div>
                  ) : (
                    <>
                      <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '20px', marginBottom: '24px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                          <span style={{ padding: '4px 10px', background: '#1D9E75', color: '#fff', borderRadius: '8px', fontSize: '11px', fontWeight: '900' }}>전문성 리포트</span>
                          <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '700' }}>전문의 비중 {(h.specialistCount / h.doctorCount * 100).toFixed(0)}%</span>
                        </div>
                        <div style={{ fontSize: '15px', color: '#1a222d', fontWeight: '800', lineHeight: '1.6', marginBottom: '12px' }}>
                           이 병원은 전체 의사 {h.doctorCount}명 중 전문의가 {h.specialistCount}명 포진한 전문 의료 시설입니다.
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <div style={{ fontSize: '12px', color: '#475569', background: '#fff', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '8px', fontWeight: '700' }}>병원 규모: {h.type}</div>
                          <div style={{ fontSize: '12px', color: '#475569', background: '#fff', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '8px', fontWeight: '700' }}>주소: {h.address}</div>
                        </div>
                      </div>

                      <HospitalDetail detail={details[h.id]} />

                      <div style={{ marginBottom: '24px' }}>
                        <div style={{ fontSize: '14px', fontWeight: '900', color: '#1a222d', marginBottom: '12px' }}>📍 빠른 연결 및 정보</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <a 
                            href={`tel:${h.phone}`}
                            onClick={(e) => e.stopPropagation()}
                            style={{ textDecoration: 'none', background: '#1D9E75', color: '#fff', padding: '16px', borderRadius: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                          >
                            <Phone size={18} /> 전화 문의
                          </a>
                          <a 
                            href={`https://map.naver.com/v5/search/${encodeURIComponent(h.name)}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            style={{ textDecoration: 'none', background: '#fff', border: '2px solid #03C75A', color: '#03C75A', padding: '16px', borderRadius: '16px', textAlign: 'center', fontSize: '14px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                          >
                            <Search size={18} /> 네이버 상세정보
                          </a>
                        </div>
                      </div>

                      <div style={{ background: '#f1f5f9', padding: '16px', borderRadius: '16px', fontSize: '12px', color: '#64748b', lineHeight: '1.6' }}>
                        💡 <b>도움말:</b> 정확한 진료 시간과 과목 정보는 네이버 상세정보 버튼을 통해 병원 공식 등록 내용을 실시간으로 확인하실 수 있습니다.
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))
        ) : keyword && !loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            검색 결과가 없습니다. 정식 명칭을 입력해 주세요.
          </div>
        ) : (
          <div style={{ padding: '40px 20px', background: '#f8fafc', borderRadius: '24px', textAlign: 'center' }}>
            <Hospital size={40} color="#cbd5e1" style={{ marginBottom: '16px' }} />
            <p style={{ margin: 0, color: '#64748b', fontSize: '15px', fontWeight: '600' }}>근처의 전문의 병원을 찾아보세요.</p>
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
