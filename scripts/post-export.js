const fs = require('fs');
const path = require('path');

const { pages, renderPage, SITE_URL } = require('./seo-pages.cjs');
const distDir = path.join(__dirname, '..', 'dist');
const indexPath = path.join(distDir, 'index.html');
const shellPath = path.join(distDir, 'app.html');
if (!fs.existsSync(indexPath)) throw new Error('Run expo export --platform web before post-export.');

// Preserve Expo bundles for existing deep links. Public HTML works without JS.
const exportedHtml = fs.readFileSync(indexPath, 'utf8');
const source = exportedHtml.includes('data-boolok-public-page')
  ? fs.readFileSync(shellPath, 'utf8') : exportedHtml;
const appHtml = source.replace(/<meta\b[^>]*name=["']robots["'][^>]*>\s*/gi, '')
  .replace('</head>', '<meta name="robots" content="noindex, follow" />\n</head>');
fs.cpSync(path.join(__dirname, '..', 'public'), distDir, { recursive: true, force: true });
fs.writeFileSync(shellPath, appHtml);
for (const page of pages) {
  fs.writeFileSync(path.join(distDir, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`), renderPage(page));
}
fs.writeFileSync(path.join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => `  <url><loc>${SITE_URL}${page.path}</loc></url>`).join('\n')}
</urlset>\n`);
fs.writeFileSync(path.join(distDir, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><title>Page not found | BoolokOne</title><link rel="stylesheet" href="/marketing.css"></head><body><main class="wrap hero"><p class="eyebrow">404</p><h1>Page not found</h1><p>This address does not exist. Explore BoolokOne or open your workspace.</p><div class="actions"><a class="button" href="/">Go to homepage</a><a class="button secondary" href="/login">Open BoolokOne</a></div></main></body></html>`);
console.log(`[post-export] Built ${pages.length} public pages, app shell, robots.txt, sitemap.xml, and 404 page for ${SITE_URL}`);
