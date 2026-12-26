const PUBLIC_PATHS = ['/', '/demo', '/hospitals/search', '/pharmacies/search', '/companies/search', '/signup', '/login', '/terms', '/privacy'];

export default function sitemap() {
  return PUBLIC_PATHS.map((path) => ({ url: `https://bubuncare.com${path}` }));
}
