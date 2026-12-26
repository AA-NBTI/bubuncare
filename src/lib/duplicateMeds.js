const nameKey = (name) => (name || '').normalize('NFKC').replace(/\s/g, '').toLowerCase();

// 같은 이름으로 두 번 이상 등록된 약을 찾는다. 띄어쓰기와 대소문자 차이는 무시한다.
// 성분은 비교하지 않으므로, 결과가 없다고 해서 겹치는 약이 없다는 뜻은 아니다.
export function findDuplicateMeds(meds) {
  const counts = new Map();
  for (const m of meds) {
    const key = nameKey(m.drug_name);
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  }
  return meds.filter((m) => counts.get(nameKey(m.drug_name)) > 1);
}
