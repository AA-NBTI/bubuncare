'use client';
import { useState, useEffect } from 'react';
import { Pill, Hospital, Calendar, Bell, ChevronDown, ChevronUp, TrendingUp, Wallet, Activity, Clock, CheckCircle2, Heart, BarChart3, PieChart, ArrowLeft, MapPin, ReceiptText, ShieldAlert, AlertTriangle, Coins, Zap, ArrowDownCircle, Target, Sparkles, FileText, Database, ShieldCheck, Settings, UserPlus, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthProvider';

export default function DashboardHome() {
  const router = useRouter();
  const userId = useAuth().user?.id;
  const pickedId = useSearchParams().get('profile');
  const [profiles, setProfiles] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [medications, setMedications] = useState([]);
  const [expandedHospital, setExpandedHospital] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  useEffect(() => {
    if (!userId) return;
    const fetchDashboard = async () => {
      setLoading(true);
      
      // 1. 내가 등록한 분들. 고른 분이 없으면 가장 최근에 등록한 분을 보여 준다.
      const { data: profileList, error: profileError } = await supabase
        .from('care_profiles')
        .select('*')
        .eq('child_user_id', userId)
        .order('created_at', { ascending: false });
      
      if (profileError) {
        console.error('Profile fetch error:', profileError);
        setFailed(true);
        setLoading(false);
        return;
      }

      setProfiles(profileList);
      const profileData = profileList.find((p) => p.id === pickedId) || profileList[0];
      setProfile(profileData || null);
      setSelectedTime(null);

      if (profileData) {
        // 2. 병원 및 약물 데이터 병렬 로드
        const [hospRes, medRes] = await Promise.all([
          supabase.from('hospital_cards').select('*').eq('profile_id', profileData.id),
          supabase.from('medications').select('*, hospital_cards(hospital_name)').eq('profile_id', profileData.id)
        ]);
        
        setFailed(Boolean(hospRes.error || medRes.error));

        // 데이터 가공: join된 병원 이름을 평탄화(flatten)
        const processedMeds = (medRes.data || []).map(m => ({
          ...m,
          hospital_name: m.hospital_cards?.hospital_name || '병원 연결 없음'
        }));

        setHospitals(hospRes.data || []);
        setMedications(processedMeds);
        
        if (hospRes.data?.length > 0) {
          setExpandedHospital(hospRes.data[0].id); // ID로 변경
        }
      }
      setLoading(false);
    };

    fetchDashboard();
  }, [userId, pickedId]);

  // --- 실제 데이터 기반 통계 계산 ---
  const totalCost = () => {
    const mCost = medications.reduce((acc, cur) => acc + Number(cur.cost || 0), 0);
    const hCost = hospitals.reduce((acc, cur) => acc + Number(cur.visit_cost || 0), 0);
    return mCost + hCost;
  };

  const timeSlots = [
    { label: '아침', key: 'morning', color: '#1D9E75' },
    { label: '점심', key: 'afternoon', color: '#378ADD' },
    { label: '저녁', key: 'evening', color: '#F59E0B' },
    { label: '취침전', key: 'bedtime', color: '#8B5CF6' }
  ];

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{profile?.name || '부모님'} 데이터 분석 중...</div>;
  
  if (failed) return <p role="alert">기록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>;

  if (!profile) return (
    <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ padding: '40px', background: '#fff', borderRadius: '32px', border: '1px solid #e1e8ef', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', background: '#F0F9F6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
          <UserPlus size={40} color="#1D9E75" />
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '16px' }}>첫 이용자 등록</h2>
        <p style={{ color: '#666', lineHeight: '1.6', maxWidth: '400px', margin: '0 auto 40px' }}>부모님을 등록하면 약과 병원, 지출 기록을 이곳에서 함께 볼 수 있습니다.</p>
        <Link href="/profile/new" style={{ display: 'inline-flex', padding: '16px 48px', background: '#1D9E75', color: '#fff', borderRadius: '16px', fontWeight: '800', textDecoration: 'none', fontSize: '18px', marginBottom: '8px' }}>등록하기</Link>
      </div>

      <div style={{ padding: '0 8px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '900', marginBottom: '16px', color: '#1a222d' }}>실시간 케어 정보 찾기</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          <Link href="/hospitals/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 8px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
            <div style={{ width: '44px', height: '44px', background: '#f0f9f6', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
              <Hospital size={22} color="#1D9E75" />
            </div>
            <div style={{ fontSize: '12px', fontWeight: '900', color: '#1a222d' }}>병원 찾기</div>
          </Link>
          <Link href="/pharmacies/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 8px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
            <div style={{ width: '44px', height: '44px', background: '#eff6ff', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
              <Pill size={22} color="#3b82f6" />
            </div>
            <div style={{ fontSize: '12px', fontWeight: '900', color: '#1a222d' }}>약국 찾기</div>
          </Link>
          <Link href="/companies/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 8px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
            <div style={{ width: '44px', height: '44px', background: '#fff7ed', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
              <Database size={22} color="#f59e0b" />
            </div>
            <div style={{ fontSize: '12px', fontWeight: '900', color: '#1a222d' }}>제약사 조회</div>
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {profiles.length > 1 && (
        <nav aria-label="보고 있는 분 선택" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {profiles.map((p) => (
            <Link key={p.id} href={`/dashboard?profile=${p.id}`} aria-current={p.id === profile.id ? 'true' : undefined} style={{ padding: '8px 16px', borderRadius: '999px', border: '1px solid #1D9E75', background: p.id === profile.id ? '#1D9E75' : '#fff', color: p.id === profile.id ? '#fff' : '#1D9E75', fontWeight: 800, textDecoration: 'none', fontSize: '14px' }}>
              {p.name}
            </Link>
          ))}
        </nav>
      )}

      {/* 1. 상단 타이틀 & 행동 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '900', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            {profile.name} 님의 기록 <Link href={`/profile/${profile.id}/edit`} style={{ color: '#ccc' }}><Settings size={18}/></Link>
          </h2>
          <p style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>직접 등록한 내용을 모아 보여 줍니다.</p>
        </div>
        <Link href={`/profile/${profile.id}/medications/new`} style={{ padding: '12px 20px', background: '#1D9E75', color: '#fff', borderRadius: '12px', textDecoration: 'none', fontWeight: '800', fontSize: '14px' }}>+ 정보 추가</Link>
      </div>

      {/* 2. 통계 요약 카드 (데모 UI 이식) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #e2e8f0', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px', fontWeight: '700' }}>기록한 지출액</div>
          <div style={{ fontSize: '24px', fontWeight: '900', color: '#1a1a1a' }}>{(totalCost() / 10000).toFixed(1)}<span style={{ fontSize: '16px', fontWeight: '700', marginLeft: '2px' }}>만</span></div>
        </div>
        <div style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #1D9E75', textAlign: 'center', boxShadow: '0 4px 12px rgba(29, 158, 117, 0.08)' }}>
          <div style={{ fontSize: '12px', color: '#888', marginBottom: '8px', fontWeight: '700' }}>연결된 전문기관</div>
          <div style={{ fontSize: '24px', fontWeight: '900', color: '#1D9E75' }}>{hospitals.length}<span style={{ fontSize: '16px', fontWeight: '700', marginLeft: '2px' }}>곳</span></div>
        </div>
      </div>

      {/* 3. 등록한 기록 요약 */}
      <div style={{ background: 'linear-gradient(135deg, #1D9E75 0%, #085041 100%)', padding: '24px', borderRadius: '24px', color: '#fff', position: 'relative', overflow: 'hidden', boxShadow: '0 10px 20px rgba(29, 158, 117, 0.2)' }}>
        <ShieldCheck size={80} style={{ position: 'absolute', bottom: '-20px', right: '-10px', opacity: 0.1 }} />
        <h3 style={{ fontSize: '16px', fontWeight: '800', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><Sparkles size={20}/> 기록 요약</h3>
        <p style={{ fontSize: '14px', lineHeight: '1.6', opacity: 0.9, margin: 0 }}>
          {hospitals.length > 0 ? (
            `${profile.name}님의 병원 ${hospitals.length}곳과 약 ${medications.length}개가 등록되어 있습니다.`
          ) : medications.length > 0 ? (
            `${profile.name}님의 약 ${medications.length}개가 등록되어 있습니다. 다녀온 병원도 등록하면 병원별로 약을 볼 수 있습니다.`
          ) : (
            "아직 등록된 기록이 없습니다. 드시는 약이나 다녀온 병원을 등록해 주세요."
          )}
        </p>
      </div>

      {/* 실시간 인프라 검색 링크 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        <Link href="/hospitals/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 8px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '44px', height: '44px', background: '#f0f9f6', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <Hospital size={22} color="#1D9E75" />
          </div>
          <div style={{ fontSize: '13px', fontWeight: '900', color: '#1a222d' }}>병원 찾기</div>
        </Link>
        <Link href="/pharmacies/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 8px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '44px', height: '44px', background: '#eff6ff', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <Pill size={22} color="#3b82f6" />
          </div>
          <div style={{ fontSize: '13px', fontWeight: '900', color: '#1a222d' }}>약국 찾기</div>
        </Link>
        <Link href="/companies/search" style={{ textDecoration: 'none', background: '#fff', padding: '16px 8px', borderRadius: '24px', border: '1px solid #eef2f6', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ width: '44px', height: '44px', background: '#fff7ed', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <Database size={22} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '13px', fontWeight: '900', color: '#1a222d' }}>제약사 조회</div>
        </Link>
      </div>

      {/* 4. 시간대별 복약 현황 (간소화) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
        {timeSlots.map(slot => {
          const list = medications.filter(m => m[slot.key]);
          return (
            <div key={slot.key} onClick={() => list.length > 0 && setSelectedTime({ ...slot, list })} style={{ background: '#fff', padding: '16px 8px', borderRadius: '16px', border: list.length > 0 ? `2px solid ${slot.color}` : '1px solid #eee', textAlign: 'center', cursor: 'pointer' }}>
              <div style={{ fontSize: '11px', fontWeight: '800', color: list.length > 0 ? slot.color : '#999', marginBottom: '4px' }}>{slot.label}</div>
              <div style={{ fontSize: '18px', fontWeight: '900' }}>{list.length}종</div>
            </div>
          );
        })}
      </div>

      {/* 5. 실제 계층형 병원관리 리스트 (데모 UI 이식) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '900', margin: 0 }}>기관별 관리 내역</h3>
          <Link href={`/profile/${profile.id}/hospitals`} style={{ fontSize: '12px', color: '#1D9E75', textDecoration: 'none', fontWeight: '800' }}>전체 보기</Link>
        </div>
        
        {hospitals.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center', background: '#fff', borderRadius: '20px', border: '1px dashed #ccc', color: '#999', fontSize: '14px' }}>첫 번째 병원 정보를 등록해 주세요.</div>
        ) : (
          hospitals.map(h => {
             // ID 기반으로 약물 필터링
             const hMeds = medications.filter(m => m.hospital_id === h.id);
             const isExpanded = expandedHospital === h.id;
             return (
              <div key={h.id} style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div onClick={() => setExpandedHospital(isExpanded ? null : h.id)} style={{ padding: '18px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: isExpanded ? '#F0F9F6' : '#fff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Hospital size={18} color="#1D9E75" />
                    <span style={{ fontSize: '15px', fontWeight: '900' }}>{h.hospital_name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', fontWeight: '800', color: '#378ADD' }}>{Number(h.visit_cost || 0).toLocaleString()}원</span>
                    {isExpanded ? <ChevronUp size={18} color="#1D9E75"/> : <ChevronDown size={18} color="#ccc"/>}
                  </div>
                </div>
                {isExpanded && (
                  <div style={{ padding: '0 18px 18px', borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ padding: '16px 0', borderBottom: hMeds.length > 0 ? '1px solid #f8fafc' : 'none' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>진단명</span>
                        <span style={{ fontSize: '13px', fontWeight: '900' }}>{h.main_diagnosis || '기록 없음'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', fontWeight: '700' }}>
                        <span>기록한 진료비</span>
                        <span style={{ color: '#1D9E75' }}>{Number(h.visit_cost || 0).toLocaleString()}원</span>
                      </div>
                    </div>
                    {hMeds.length > 0 && (
                      <div style={{ paddingTop: '12px' }}>
                        <div style={{ fontSize: '11px', color: '#888', fontWeight: 'bold', marginBottom: '8px' }}>처방 약물 {hMeds.length}종</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {hMeds.map(m => (
                            <span 
                              key={m.id} 
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/profile/${profile.id}/medications/${m.id}`);
                              }}
                              style={{ 
                                background: '#f1f5f9', padding: '6px 12px', borderRadius: '10px', 
                                fontSize: '12px', fontWeight: '700', color: '#1a222d',
                                cursor: 'pointer', border: '1px solid #e2e8f0'
                              }}
                            >
                              {m.drug_name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
             );
          })
        )}
      </div>

      {/* 6. 시간대별 복약 팝업 (실데이터 매핑) */}
      {selectedTime && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setSelectedTime(null)}>
          <div style={{ width: '90%', maxWidth: '400px', background: '#fff', borderRadius: '24px', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{selectedTime.label} 복용 목록</h3>
              <button onClick={() => setSelectedTime(null)} style={{ background: 'none', border: 'none', color: '#999' }}><X size={24}/></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '60vh', overflowY: 'auto', padding: '4px' }}>
              {selectedTime.list.map(m => (
                <div 
                  key={m.id} 
                  onClick={() => router.push(`/profile/${profile.id}/medications/${m.id}`)}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', 
                    background: '#fff', borderRadius: '20px', cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    border: `1px solid #f1f5f9`,
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.08)';
                    e.currentTarget.style.borderColor = selectedTime.color;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
                    e.currentTarget.style.borderColor = '#f1f5f9';
                  }}
                >
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: `${selectedTime.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Pill size={22} color={selectedTime.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '16px', fontWeight: '900', color: '#1a1a1a', marginBottom: '4px' }}>{m.drug_name}</div>
                    <div style={{ fontSize: '13px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Activity size={12}/> {m.dosage} · <Hospital size={12}/> {m.hospital_name}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => setSelectedTime(null)} 
              style={{ 
                width: '100%', marginTop: '24px', padding: '20px', borderRadius: '18px', 
                background: selectedTime.color, color: '#fff', fontWeight: '900', border: 'none',
                boxShadow: `0 8px 16px ${selectedTime.color}40`, fontSize: '16px', cursor: 'pointer'
              }}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
