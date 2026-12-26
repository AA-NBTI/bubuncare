export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/dashboard', '/profile/', '/guardian/', '/medications/', '/reset-password', '/account'],
    },
    sitemap: 'https://bubuncare.com/sitemap.xml',
  };
}
