// 화면은 생년월일 6자리(YYMMDD), DB는 date 형식을 쓴다.
// 돌봄을 받는 부모님 세대가 대상이므로 모두 1900년대생으로 해석한다.
export function toBirthDate(sixDigits) {
  const m = /^(\d{2})(\d{2})(\d{2})$/.exec(sixDigits.trim());
  if (!m) return null;
  const iso = `19${m[1]}-${m[2]}-${m[3]}`;
  const date = new Date(`${iso}T00:00:00Z`);
  // 0231처럼 없는 날짜는 다른 날로 넘어가므로 되돌려 비교한다.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}

export function toSixDigits(birthDate) {
  return birthDate ? birthDate.slice(2).replaceAll('-', '') : '';
}
