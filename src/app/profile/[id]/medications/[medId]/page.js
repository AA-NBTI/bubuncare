'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Pill, Save, Trash2, Hospital, Clock, Tag, FileText, AlertCircle, Sparkles, Activity, AlertTriangle, ChevronRight } from 'lucide-react';

export default function MedicationDetail() {
  const router = useRouter();
  const { id: profileId, medId } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hospitals, setHospitals] = useState([]);
  const [formData, setFormData] = useState(null);
  const [drugMetadata, setDrugMetadata] = useState(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      // 1. 복약 상세 정보 로드
      const { data: med, error } = await supabase
        .from('medications')
        .select('*')
        .eq('id', medId)
        .single();
      
      if (error) {
        console.error('Error fetching medication:', error);
        alert('정보를 불러올 수 없습니다.');
        router.push(`/profile/${profileId}/medications`);
        return;
      }

      setFormData(med);

      // 2. 추가 정보 로드 (식약처 API)
      if (med.drug_name) {
        try {
          const res = await fetch(`/api/drugs/search?itemName=${encodeURIComponent(med.drug_name)}`);
          const data = await res.json();
          // 이름이 정확히 같은 약만 보여 준다. 비슷한 약의 설명을 이 약의 것처럼 보여 주지 않는다.
          const match = data.items?.find((item) => item.itemName === med.drug_name);
          if (match) setDrugMetadata(match);
        } catch (err) {
          console.error('Drug metadata fetch failed:', err);
        }
      }

      // 3. 선택 가능한 병원 목록 로드
      const { data: hosps } = await supabase
        .from('hospital_cards')
        .select('id, hospital_name')
        .eq('profile_id', profileId);
      
      setHospitals(hosps || []);
      setLoading(false);
    }
    fetchData();
  }, [profileId, medId, router]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const submissionData = {
      ...formData,
      cost: formData.cost === '' ? null : parseInt(formData.cost, 10),
      hospital_id: formData.hospital_id || null
    };

    if (formData.purchase_type !== 'hospital') {
      submissionData.hospital_id = null;
    }

    const { error } = await supabase
      .from('medications')
      .update(submissionData)
      .eq('id', medId);

    if (error) {
      alert('수정 실패: ' + error.message);
    } else {
      alert('정보가 수정되었습니다.');
      router.push(`/profile/${profileId}/medications`);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    const { error } = await supabase.from('medications').delete().eq('id', medId);
    if (!error) {
      router.push(`/profile/${profileId}/medications`);
    } else {
      alert('삭제 실패: ' + error.message);
    }
  };

  if (loading || !formData) return <div style={{ padding: '2rem', textAlign: 'center' }}>데이터 로드 중...</div>;

  const inputStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    fontSize: '15px',
    boxSizing: 'border-box'
  };

  const labelStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '14px',
    fontWeight: '700',
    color: '#475569',
    marginBottom: '8px'
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', paddingBottom: '40px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => router.back()} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', padding: '10px', borderRadius: '12px', color: '#64748b' }}>
            <ArrowLeft size={20} />
          </button>
          <h1 style={{ fontSize: '20px', fontWeight: '900', margin: 0 }}>복약 상세 정보</h1>
        </div>
        <button onClick={handleDelete} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: '700', fontSize: '14px', cursor: 'pointer' }}>
          삭제
        </button>
      </div>

      <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* 기본 정보 */}
        <div style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={labelStyle}><Pill size={16} /> 약 이름</label>
            <input 
              type="text" required value={formData.drug_name} 
              style={inputStyle} onChange={(e) => setFormData({ ...formData, drug_name: e.target.value })} 
            />
          </div>
          <div>
            <label style={labelStyle}><Tag size={16} /> 용량 (예: 500mg, 1정)</label>
            <input 
              type="text" value={formData.dosage || ''} 
              style={inputStyle} onChange={(e) => setFormData({ ...formData, dosage: e.target.value })} 
            />
          </div>
        </div>

        {/* 복용 시간 */}
        <div style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
          <label style={labelStyle}><Clock size={16} /> 복용 시간</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '12px' }}>
            {[
              { id: 'morning', label: '아침' },
              { id: 'afternoon', label: '점심' },
              { id: 'evening', label: '저녁' },
              { id: 'bedtime', label: '취침전' }
            ].map(time => (
              <label key={time.id} style={{ 
                display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', borderRadius: '16px', 
                border: formData[time.id] ? '2px solid #378ADD' : '1px solid #e2e8f0', 
                background: formData[time.id] ? '#f0f7ff' : '#fff', cursor: 'pointer'
              }}>
                <input 
                  type="checkbox" checked={formData[time.id]} 
                  onChange={(e) => setFormData({ ...formData, [time.id]: e.target.checked })} 
                />
                <span style={{ fontSize: '14px', fontWeight: '700', color: formData[time.id] ? '#378ADD' : '#64748b' }}>{time.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 구매 정보 */}
        <div style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={labelStyle}>구매 경로</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {['hospital', 'pharmacy', 'online'].map(type => (
                <button 
                  key={type} type="button" 
                  onClick={() => setFormData({ ...formData, purchase_type: type })}
                  style={{ 
                    flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0',
                    background: formData.purchase_type === type ? '#1e293b' : '#fff',
                    color: formData.purchase_type === type ? '#fff' : '#64748b',
                    fontWeight: '700', fontSize: '13px', cursor: 'pointer'
                  }}
                >
                  {type === 'hospital' ? '병원' : type === 'pharmacy' ? '약국' : '기타'}
                </button>
              ))}
            </div>
          </div>

          {formData.purchase_type === 'hospital' && (
            <div>
              <label style={labelStyle}><Hospital size={16} /> 연결된 병원</label>
              <select 
                style={inputStyle} value={formData.hospital_id || ''} 
                onChange={(e) => setFormData({ ...formData, hospital_id: e.target.value })}
              >
                <option value="">연결된 병원 없음</option>
                {hospitals.map(h => (
                  <option key={h.id} value={h.id}>{h.hospital_name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label style={labelStyle}>지출 금액 (원)</label>
            <input 
              type="number" value={formData.cost || ''} 
              style={inputStyle} onChange={(e) => setFormData({ ...formData, cost: e.target.value })} 
            />
          </div>
        </div>

        {/* 기타 메모 */}
        <div style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={labelStyle}><FileText size={16} /> 주의사항 및 메모</label>
            <textarea 
              style={{ ...inputStyle, minHeight: '100px', resize: 'none' }} 
              value={formData.caution_memo || ''} 
              onChange={(e) => setFormData({ ...formData, caution_memo: e.target.value })}
            />
          </div>
        </div>

        {/* 식약처 공인 약품 정보 (API 연동) */}
        {drugMetadata && (
          <div style={{ background: '#f0f9f6', padding: '24px', borderRadius: '24px', border: '1px solid #c8e6da' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
              <Sparkles size={18} color="#1D9E75" />
              <h3 style={{ fontSize: '16px', fontWeight: '900', color: '#064e3b', margin: 0 }}>식약처 공인 약품 정보</h3>
              <span style={{ fontSize: '11px', background: '#1D9E75', color: '#fff', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>LIVE</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <InfoRow title="효능 정보" icon={<Activity size={14}/>} content={drugMetadata.efcyQesitm} />
              <InfoRow title="복용 방법" icon={<Clock size={14}/>} content={drugMetadata.useMethodQesitm} />
              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <button 
                  type="button"
                  onClick={() => router.push(`/drugs/${encodeURIComponent(drugMetadata.itemName)}`)}
                  style={{ 
                    background: 'none', border: '1px solid #1D9E75', color: '#1D9E75', 
                    padding: '10px 16px', borderRadius: '10px', fontSize: '13px', 
                    fontWeight: '800', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' 
                  }}
                >
                  전체 상세 정보 보기 <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {drugMetadata.itemImage && (
              <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <img src={drugMetadata.itemImage} alt="약물 이미지" style={{ maxWidth: '100%', maxHeight: '180px', borderRadius: '16px', border: '1px solid #e1e8ef' }} />
              </div>
            )}
          </div>
        )}

        {/* OCR 기록 안내 (읽기 전용 스타일) */}
        {formData.caution_memo && formData.caution_memo.includes('[OCR 인식 기록]') && (
          <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '800', color: '#64748b', marginBottom: '8px' }}>
              <AlertCircle size={14} /> 스캔 인식 기록
            </div>
            <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0, lineHeight: '1.5' }}>
              예전에 사진에서 읽은 글자가 메모에 남아 있습니다. 필요 없으면 메모에서 지우고 저장해 주세요.
            </p>
          </div>
        )}

        <button 
          type="submit" disabled={saving}
          style={{ 
            width: '100%', padding: '20px', borderRadius: '16px', 
            background: '#1D9E75', color: '#fff', fontWeight: '900', border: 'none',
            fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            boxShadow: '0 4px 12px rgba(29, 158, 117, 0.2)'
          }}
        >
          <Save size={20} /> {saving ? '저장 중...' : '상세 정보 수정 완료'}
        </button>
      </form>
    </div>
  );
}

function InfoRow({ title, icon, content, warning = false }) {
  if (!content) return null;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '800', color: warning ? '#ef4444' : '#1D9E75', marginBottom: '6px' }}>
        {icon} {title}
      </div>
      <div style={{ fontSize: '13px', lineHeight: '1.6', color: '#1a222d', background: '#fff', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        {content.replace(/<[^>]*>?/gm, '')}
      </div>
    </div>
  );
}
