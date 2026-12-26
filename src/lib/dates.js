// 이용자 지역 시간 기준의 오늘(YYYY-MM-DD). toISOString()은 UTC라 한국에서는 오전에 어제가 된다.
export function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// 'YYYY-MM-DD'까지 남은 날짜 수. 지난 날은 음수다.
export function daysUntil(dateStr) {
  return Math.round((new Date(`${dateStr}T00:00:00`) - new Date(`${today()}T00:00:00`)) / 86400000);
}
