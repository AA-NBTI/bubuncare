/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  // 보안 정책: 개발 모드에서 외부 기기 접속 허용 (루트 레벨)
  allowedDevOrigins: ['localhost:3000', '192.168.0.7:3000', '192.168.2.7:3000'],
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
};

export default nextConfig;
