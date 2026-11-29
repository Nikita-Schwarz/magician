export default defineEventHandler((event) => {
  const url = getRequestURL(event);
  setHeader(event, 'content-type', 'application/xml');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://sitemaps.org">
  <url>
    <loc>${url.origin}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
});
