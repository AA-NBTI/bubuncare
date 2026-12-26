import { Noto_Sans_KR } from 'next/font/google';
import './globals.css';
import AppShell from './AppShell';

const noto = Noto_Sans_KR({ subsets: ['latin'], weight: ['400', '500', '700', '900'] });

const description = '부모님이 드시는 약과 다녀온 병원, 의료비를 자녀가 한곳에 기록하고 확인하는 서비스입니다.';

export const metadata = {
  metadataBase: new URL('https://bubuncare.com'),
  title: { default: '부분케어 | 부모님 약·병원 기록', template: '%s | 부분케어' },
  description,
  openGraph: { siteName: '부분케어', title: '부분케어 | 부모님 약·병원 기록', description, locale: 'ko_KR', type: 'website' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body className={noto.className} style={{ margin: 0, padding: 0, background: '#f4f7fa', overflowX: 'hidden' }}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
