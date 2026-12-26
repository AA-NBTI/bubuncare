'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { findDuplicateMeds } from '@/lib/duplicateMeds';
import { ArrowLeft, Trash2, Pill, Plus, Hospital, AlertTriangle, CheckCircle2, Activity, Clock } from 'lucide-react';
import Link from 'next/link';

export default function MedicationList() {
  const router = useRouter();
  const { id: profileId } = useParams();
  const [loading, setLoading] = useState(true);
  const [medications, setMedications] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const duplicates = findDuplicateMeds(medications);
  const [failed, setFailed] = useState(false);

  // 검색 관련 상태
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const { data: meds, error: medsError } = await supabase.from('medications').select('*, hospital_cards(hospital_name)').eq('profile_id', profileId);
    const { data: hosps, error: hospsError } = await supabase.from('hospital_cards').select('*').eq('profile_id', profileId);
    
    setFailed(Boolean(medsError || hospsError));
    setMedications((meds || []).map((m) => ({ ...m, hospital_name: m.hospital_cards?.hospital_name })));
    setHospitals(hosps || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [profileId]);

  // 실시간 검색 로직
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

  const goToRegister = (drug) => {
    // 검색된 정보를 가지고 등록 페이지로 이동
    const query = new URLSearchParams({
      name: drug.itemName
    }).toString();
    router.push(`/profile/${profileId}/medications/new?${query}`);
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    if (!confirm(`'${name}' 정보를 삭제하시겠습니까?`)) return;
    const { error } = await supabase.from('medications').delete().eq('id', id);
    if (error) alert('삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    else fetchData();
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>복약 정보를 불러오는 중...</div>;

  if (failed) return <p role="alert">복약 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>;

  // 병원별로 약물 그룹화
  const groupedMeds = Array.from(new Set(medications.map(m => m.hospital_name || '병원 연결 없음'))).map(hName => ({
    hospitalName: hName,
    meds: medications.filter(m => (m.hospital_name || '병원 연결 없음') === hName)
  }));

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => router.push(`/dashboard?profile=${profileId}`)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', padding: '10px', borderRadius: '12px', color: '#1D9E75' }}><ArrowLeft size={20} /></button>
          <h1 style={{ fontSize: '20px', fontWeight: '900', margin: 0 }}>통합 복약 관리</h1>
        </div>
        <button onClick={() => router.push(`/profile/${profileId}/medications/new`)} style={{ background: '#1D9E75', color: '#fff', padding: '10px 18px', borderRadius: '12px', border: 'none', fontSize: '14px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}><Plus size={18}/> 등록</button>
      </div>

      {/* 실시간 식약처 검색창 추가 */}
      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <div style={{ position: 'relative' }}>
          <input 
            type="text" 
            placeholder="부모님 약 이름을 검색해서 바로 등록하세요" 
            style={{ 
              width: '100%', padding: '16px 20px', borderRadius: '16px', border: '2px solid #1D9E75',
              fontSize: '15px', fontWeight: '600', outline: 'none', boxShadow: '0 4px 12px rgba(29, 158, 117, 0.1)'
            }} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {isSearching && (
            <div style={{ position: 'absolute', right: '16px', top: '16px', animation: 'spin 1s linear infinite' }}>
              <Activity size={20} color="#1D9E75" />
            </div>
          )}
        </div>

        {showResults && searchResults.length > 0 && (
          <div style={{ 
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1000,
            background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px',
            marginTop: '8px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', overflow: 'hidden'
          }}>
            <div style={{ padding: '12px 16px', background: '#f8fafc', fontSize: '12px', fontWeight: '800', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>식약처 검색 결과 ({searchResults.length}건)</div>
            {searchResults.map((drug, index) => (
              <div 
                key={index}
                onClick={() => goToRegister(drug)}
                style={{ 
                  padding: '14px 16px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '12px', transition: 'background 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f0fdf4'}
                onMouseLeave={e => e.currentTarget.style.background = '#fff'}
              >
                <Pill size={20} color="#1D9E75" />
                <div>
                  <div style={{ fontSize: '15px', fontWeight: '800', color: '#1a222d' }}>{drug.itemName}</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>{drug.entpName} · 클릭해서 바로 등록</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* 1. 같은 이름의 약이 두 번 이상 등록된 경우 알림 */}
      {duplicates.length > 0 && (
        <div role="alert" style={{ padding: '20px', background: '#fff1f0', border: '1.5px solid #ffccc7', borderRadius: '20px', marginBottom: '24px', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
          <AlertTriangle size={24} color="#ff4d4f" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontSize: '15px', color: '#cf1322', fontWeight: '900', marginBottom: '6px' }}>같은 이름의 약이 두 번 이상 등록되어 있습니다</div>
            <p style={{ fontSize: '14px', color: '#cf1322', lineHeight: '1.6', margin: 0 }}>
              아래에 빨간색으로 표시했습니다. 다시 구입한 기록일 수도 있으니, 겹쳐 드시고 있는지 의사나 약사와 확인해 주세요.
            </p>
          </div>
        </div>
      )}
      {medications.length > 1 && (
        <p style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.6', margin: '0 0 16px' }}>
          약 이름이 같은지만 확인합니다. 이름이 달라도 성분이 겹칠 수 있으니 의사나 약사와 확인해 주세요.
        </p>
      )}

      {/* 2. 병원별 계층 구조 리스트 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {medications.length === 0 ? (
          <div style={{ padding: '80px 24px', textAlign: 'center', background: '#fff', borderRadius: '24px', border: '1px dashed #cbd5e1' }}>
            <Pill size={48} color="#94a3b8" style={{ marginBottom: '16px' }} />
            <div style={{ fontSize: '17px', fontWeight: '800', color: '#1a222d', marginBottom: '8px' }}>복약 정보를 등록해 주세요</div>
            <p style={{ fontSize: '14px', color: '#64748b', lineHeight: '1.6' }}>약 이름과 복용 시간을 등록하면<br/>이곳에서 한눈에 볼 수 있습니다.</p>
          </div>
        ) : (
          groupedMeds.map((group, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: '24px', border: '1px solid #e2e8f0', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '12px' }}>
                <Activity size={16} color="#1D9E75" />
                <span style={{ fontSize: '13px', fontWeight: '900', color: '#1D9E75' }}>{group.hospitalName}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {group.meds.map(med => {
                  const isConflict = duplicates.includes(med);
                  return (
                    <div 
                      key={med.id} 
                      onClick={() => router.push(`/profile/${profileId}/medications/${med.id}`)}
                      style={{ 
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                        padding: '16px', background: isConflict ? '#fff1f0' : '#f8fafc', 
                        borderRadius: '16px', border: isConflict ? '1.5px solid #ffccc7' : '1px solid transparent',
                        cursor: 'pointer', transition: 'transform 0.1s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Pill size={20} color={isConflict ? '#ff4d4f' : '#378ADD'} />
                        <div>
                          <div style={{ fontSize: '15px', fontWeight: '900', color: isConflict ? '#cf1322' : '#1a1a1a' }}>{med.drug_name}</div>
                          <div style={{ fontSize: '11px', color: '#888', fontWeight: 'bold' }}>{med.dosage} · {[med.morning && '아침', med.afternoon && '점심', med.evening && '저녁', med.bedtime && '취침전'].filter(Boolean).join('/')}</div>
                        </div>
                      </div>
                      <button onClick={(e) => handleDelete(med.id, med.drug_name, e)} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', padding: '10px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
