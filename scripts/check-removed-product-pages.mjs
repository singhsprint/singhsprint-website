/**
 * check-removed-product-pages.mjs
 *
 * p/removed.json lists product pages taken off the site because the blank was
 * hidden from the catalogue (costed over $200, or no real photo from the
 * supplier). The page generator only stops CREATING pages, it never deletes
 * one, so this asserts each removed page stayed removed:
 *
 *   A. no /p/<slug> or /fr/p/<slug> page on disk
 *   B. both URLs redirect to the catalogue in vercel.json
 *   C. the slug is not on the Google list (p/indexable.json)
 *   D. sitemap.xml, catalog.html and the A-Z index do not link to it
 *
 * Exit 0 = pass, 1 = fail. Pure file reads, no network.
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const problems = [];

const removed = JSON.parse(read('p/removed.json')).slugs;
const indexable = new Set(JSON.parse(read('p/indexable.json')).slugs);
const redirects = new Map(JSON.parse(read('vercel.json')).redirects.map(r => [r.source, r.destination]));
const linkFiles = ['sitemap.xml', 'catalog.html', 'fr/catalog.html', 'catalog/all/index.html', 'fr/catalog/all/index.html']
  .map(f => [f, read(f)]);

if (!Array.isArray(removed) || removed.length === 0) problems.push('p/removed.json has no slugs');
if (new Set(removed).size !== removed.length) problems.push('p/removed.json lists a slug twice');

for (const slug of removed || []) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) { problems.push(`${slug}: not a page slug`); continue; }
  if (existsSync(path.join(ROOT, 'p', slug)))       problems.push(`A  /p/${slug} is back on disk`);
  if (existsSync(path.join(ROOT, 'fr', 'p', slug))) problems.push(`A  /fr/p/${slug} is back on disk`);
  if (redirects.get(`/p/${slug}`) !== '/catalog')       problems.push(`B  /p/${slug} does not redirect to /catalog`);
  if (redirects.get(`/fr/p/${slug}`) !== '/fr/catalog') problems.push(`B  /fr/p/${slug} does not redirect to /fr/catalog`);
  if (indexable.has(slug)) problems.push(`C  ${slug} is still in p/indexable.json`);
  const link = new RegExp(`/p/${slug}(?![a-z0-9-])`);
  for (const [f, text] of linkFiles) if (link.test(text)) problems.push(`D  ${f} still links to /p/${slug}`);
}

if (problems.length) {
  console.error(`check-removed-product-pages: ${problems.length} problem(s)`);
  for (const p of problems.slice(0, 40)) console.error('  - ' + p);
  process.exit(1);
}
console.log(`check-removed-product-pages: ok (${removed.length} removed pages, ${removed.length * 2} redirects)`);
