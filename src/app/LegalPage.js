import Link from 'next/link';
import { EFFECTIVE_DATE, OPERATOR } from '@/lib/operator';

export function Table({ head, rows }) {
  return (
    <div className="legal-table">
      <table>
        {head && <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>}
        <tbody>
          {rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

export default function LegalPage({ title, children }) {
  return (
    <main className="legal">
      <nav><Link href="/">부분케어</Link><Link href="/terms">이용약관</Link><Link href="/privacy">개인정보처리방침</Link></nav>
      <h1>{title}</h1>
      {!EFFECTIVE_DATE && <p className="legal-draft">검토 중인 초안입니다. 시행일은 아직 정하지 않았습니다.</p>}
      {children}
      <p>시행일: {EFFECTIVE_DATE || '미정'}</p>
      <p>{OPERATOR.company} · 대표 {OPERATOR.ceo} · 사업자등록번호 {OPERATOR.businessNumber}<br />{OPERATOR.address}<br />{OPERATOR.phone} · {OPERATOR.email}</p>
    </main>
  );
}
