// Validate the actual export, including app bundle preservation and public links.
// Run after npm run build:web (no additional dependencies).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pages, SITE_URL } = require('./seo-pages.cjs');
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json')));
const read = name => fs.readFileSync(path.join(dist, name), 'utf8');
const titles = new Set();
const descriptions = new Set();
const appRule = config.rewrites.find(rule => rule.source.startsWith('/:screen('));
const appRoutes = appRule.source.slice('/:screen('.length, -1).split('|');
const publicPaths = new Set(pages.map(page => page.path));

for (const page of pages) {
  const filename = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`;
  const html = read(filename);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${filename}: one H1`);
  assert.equal((html.match(/<title>/g) || []).length, 1, `${filename}: one title`);
  assert.equal((html.match(/name="description"/g) || []).length, 1);
  assert.ok(!titles.has(page.title), 'Unique page titles'); titles.add(page.title);
  assert.ok(!descriptions.has(page.description), 'Unique descriptions'); descriptions.add(page.description);
  assert.ok(html.includes(`<link rel="canonical" href="${SITE_URL}${page.path}">`));
  assert.ok(html.includes('content="index, follow, max-image-preview:large"'));
  assert.ok(!html.includes('<div id="root"></div>'), 'Public content must be in initial HTML');
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
  const site = data['@graph'].find(item => item['@type'] === 'WebSite');
  assert.equal(site.name, 'BoolokOne'); assert.ok(site.alternateName.includes('Boolok One'));
  assert.equal(site.url, `${SITE_URL}/`);
  const rewrite = config.rewrites.find(rule => rule.source === page.path);
  assert.equal(rewrite.destination, `/${filename}`);
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    const target = new URL(href, SITE_URL);
    if (target.origin !== SITE_URL) continue;
    assert.ok(publicPaths.has(target.pathname) || appRoutes.includes(target.pathname.slice(1)) || fs.existsSync(path.join(dist, target.pathname.slice(1))), `Broken public link: ${href}`);
    if (target.hash && target.pathname === page.path) assert.ok(html.includes(`id="${target.hash.slice(1)}"`), `Missing anchor: ${href}`);
  }
  for (const [tag, src] of html.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*>/g)) {
    assert.ok(src.startsWith('/images/'), 'Marketing images are hosted locally');
    assert.ok(fs.existsSync(path.join(dist, src.slice(1))), `Missing image: ${src}`);
    assert.ok(/alt="[^"]+"/.test(tag), `Missing image alternative text: ${src}`);
    assert.ok(/width="\d+"/.test(tag) && /height="\d+"/.test(tag), `Missing intrinsic dimensions: ${src}`);
  }
  for (const [, src] of html.matchAll(/<source\b[^>]*srcset="([^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(dist, src.slice(1))), `Missing responsive image: ${src}`);
  }
}

const sitemap = read('sitemap.xml');
assert.ok(sitemap.startsWith('<?xml version="1.0"'));
assert.equal((sitemap.match(/<loc>/g) || []).length, pages.length);
for (const page of pages) assert.ok(sitemap.includes(`<loc>${SITE_URL}${page.path}</loc>`));
assert.ok(!/login|messages|profile|dashboard/.test(sitemap), 'Only public pages in sitemap');
assert.equal(read('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
assert.ok(!read('robots.txt').includes('<html'));
const shell = read('app.html');
assert.equal((shell.match(/name="robots"/g) || []).length, 1);
assert.ok(shell.includes('content="noindex, follow"'));
assert.ok(!shell.includes('data-boolok-public-page'));
const bundles = [...shell.matchAll(/<script[^>]+src="([^"]+)"/g)];
assert.ok(bundles.length > 0, 'Expo app bundles preserved');
for (const [, src] of bundles) assert.ok(fs.existsSync(path.join(dist, src.replace(/^\//, ''))), `Missing app bundle ${src}`);
// Keep all current Expo screens reachable as the file-based route tree evolves.
for (const group of ['', '(auth)', '(app)']) {
  for (const filename of fs.readdirSync(path.join(root, 'app', group))) {
    if (!/\.tsx$/.test(filename) || /^[+_]/.test(filename) || filename === 'index.tsx') continue;
    assert.ok(appRoutes.includes(filename.replace(/\.tsx$/, '')), `App route missing from hosting config: ${group}/${filename}`);
  }
}
assert.ok(!config.rewrites.some(rule => rule.source === '/(.*)'), 'Unknown paths must return 404');
for (const host of ['boolokone.com', 'boolokgpt.vercel.app']) {
  assert.ok(config.redirects.some(rule => rule.has?.some(condition => condition.type === 'host' && condition.value === host) && rule.destination === `${SITE_URL}/:path*` && rule.permanent));
}
assert.ok(read('404.html').includes('noindex, follow'));
console.log(`SEO checks passed: ${pages.length} public pages, metadata, JSON-LD, internal links, sitemap, app bundles, route coverage, and domain redirects.`);
