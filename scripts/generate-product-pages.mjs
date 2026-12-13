#!/usr/bin/env node
/**
 * generate-product-pages.mjs
 * ---------------------------------------------------------------
 * Reads the live catalog API and writes static, SEO-optimised
 * product pages to /singhsprint-site/p/<brand>-<style>/index.html.
 * Each page carries a full Product JSON-LD entity, hreflang
 * alternates, dedicated meta tags, and a single canonical URL —
 * so Google can index 25 individual blanks instead of just one
 * /catalog page.
 *
 * Run locally before deploy:
 *   node scripts/generate-product-pages.mjs
 *
 * Knobs:
 *   TOP_N      how many products to generate (default 25)
 *   API_URL    override the catalog endpoint
 *
 * Safe to re-run — overwrites existing files. Commit the generated
 * /p/ folder alongside other source so static hosting picks them up.
 */

import fs   from 'node:fs/promises';
import path from 'node:path';

const ROOT      = path.resolve(new URL('.', import.meta.url).pathname, '..');
const OUT_DIR   = path.join(ROOT, 'p');
// 2026-05-24 — default limit raised from 500 → 10000 so the regen covers
// the full catalog (~6.5k products from S&S + Blanks). The catalog
// endpoint supports up to HARD_LIMIT=20000 internally; 10000 is
// comfortable headroom. The old 500 cap meant alphabetically-late brands
// (Carhartt, Columbia, Gildan, North End, Port Authority) never made it
// into the regen and their static pages stayed pinned to the original
// USD-buggy numbers.
const API_URL   = process.env.API_URL || 'https://singhsprint-crm.vercel.app/api/catalog?limit=10000';
const IMG_PROXY = 'https://singhsprint-crm.vercel.app/api/image-proxy';
const SITE      = 'https://www.singhsprint.com';
// Default raised 25 → 10000 for the same reason. Caller can still pass
// TOP_N=N to generate just the first N for a quick test run.
const TOP_N     = parseInt(process.env.TOP_N || '10000', 10);

// 2026-10-07 — only the blanks people actually order stay in Google. The list
// lives in p/indexable.json (built from the CRM's ?popular=1 by
// tmp/cleanup-20261007/indexable_products.py); every other page is generated
// with noindex,follow, and regenerate-sitemap.mjs reads the same file.
let INDEXABLE = null;
try {
  INDEXABLE = new Set(JSON.parse(await fs.readFile(path.join(ROOT, 'p', 'indexable.json'), 'utf8')).slugs);
} catch { /* no list yet: index everything, the old behaviour */ }
// Hand-written notes for the blanks the shop knows best: p/notes.json,
// { "<slug>": { "en": "...", "fr": "..." } }. A product's pick_note from the
// CRM wins when both exist. No note, no section.
let NOTES = {};
try { NOTES = JSON.parse(await fs.readFile(path.join(ROOT, 'p', 'notes.json'), 'utf8')); } catch { /* none yet */ }
const robotsTag = (slug) => (INDEXABLE && !INDEXABLE.has(slug))
  ? '\n  <meta name="robots" content="noindex,follow">' : '';

// ---------------------------------------------------------------------------
// SEO structured-data constants. Used by every generated Product entity to
// satisfy Google's "Merchant listing" fields (shippingDetails,
// hasMerchantReturnPolicy). Edit the values here when the live business policy
// changes -- they are brand-level facts, not per-product.
//
// NO aggregateRating / review (removed 2026-10-30). Every page used to carry
// the shop's Google Maps rating (4.7 from 37) and three Google reviews of the
// SHOP as if they were ratings of this blank. Google's review-snippet rules
// forbid both: ratings must be about the item marked up, and must not be
// gathered from another site. On 4,603 pages that is a manual-action risk for
// the whole domain, for stars Google would not show anyway.
// scripts/check-url-canonical.mjs fails if either comes back.
// ---------------------------------------------------------------------------
// Free Canada-wide shipping (cost is bundled into the per-unit quote). The
// carrier leg — Chit Chats / Canada Post, once the box leaves the shop — is
// 1-5 days and is the same whoever made the blank. Adjust if the shop ever
// charges an explicit shipping line item.
const SHIPPING = { country: 'CA', valueCAD: '0', transitMin: 1, transitMax: 5 };

// ---------------------------------------------------------------------------
// handlingTime is PER SUPPLIER, and it is not a style choice.
//
// It used to be a flat { 3, 5 } on all 6,917 pages, described as "in-house
// production". That is the press window ALONE — it never included the days
// spent waiting for the blank to arrive, which is most of the wait and is the
// half that differs by supplier. Google was told every product in the
// catalogue dispatches on the same clock.
//
// schema.org splits the wait where the box leaves the seller:
//   handlingTime — order to dispatch. Supplier transit PLUS the press window,
//                  because none of that is carrier time.
//   transitTime  — dispatch to doorstep. The carrier leg above.
//
// THESE ARE THE SHOP'S PUBLISHED WINDOWS, NOT THE ENGINE'S (2026-08-16).
// They are deliberately WIDER than what composeOrderPromise() computes,
// because a published range has to cover paths the standard quote does not:
//
//   supplier        published here   engine standard   why they differ
//   ss_activewear   3-10             5-10              low end is the rush path
//   sanmar          3-10             5-10              low end is the rush path
//   blanks_ca       7-14             7-12              high end carries the
//                                                      slow tail the engine
//                                                      does not model
//
// THE INVARIANT. From 2026-08-16 to 2026-10-05 this comment said it was
// enforced by a "check-turnaround-drift" script. No such file ever existed, in
// either repo. The comment read exactly like a live guarantee for seven
// weeks while the body copy below published a 3-5 day standard this table
// cannot produce, and while nobody re-ran this generator at all, so even
// the per-supplier windows added in 7a7d06c71 never reached a page.
//
// What is enforced now, by scripts/check-product-page-claims.mjs: every
// handlingTime on a generated page is a window this table can produce.
// The containment check below needs the engine's live numbers from the
// CRM's /api/production/promise-windows, which 307s to /login for
// anonymous callers -- it is not in the CRM middleware allowlist, the same
// defect that kept /api/google-reviews from self-correcting for four
// months. Allowlist it and the checker will run the full invariant:
//
//     published.min <= engine.min   AND   published.max >= engine.max
//
// i.e. the published window must CONTAIN the engine's. Equality is not the
// test and never should be — the shop is allowed to advertise a rush floor and
// a conservative ceiling. What it must never do is publish a window that is
// FASTER at the top than the engine can actually deliver, because that is the
// exact defect the 2026-08-16 hero fix was for, one level up. If the CRM's
// SUPPLIER_TRANSIT moves and this table stops containing it, the checker fails
// — it reads the engine's live numbers from /api/production/promise-windows
// rather than trusting this comment, which is the whole point.
const PUBLISHED_HANDLING = {
  ss_activewear: { min: 3, max: 10 },
  sanmar:        { min: 3, max: 10 },
  blanks_ca:     { min: 7, max: 14 }
};
// An unrecognised supplier assumes the SLOWEST, never the fastest. A guess
// that runs fast produces a date the shop cannot hit, and that is the
// expensive direction.
const UNKNOWN_HANDLING = { min: 12, max: 15 };

// Suppliers that do not get a page at all. Rue Sainte-Patrick is off the
// public site by shop decision (2026-08-16) — it was the only supplier with
// no transit observation, so every one of its pages was quoting the
// unknown-supplier fallback to Google as though it were measured.
const EXCLUDED_SUPPLIERS = new Set(['rue_sainte_patrick']);

function handlingTimeFor(supplierCode) {
  const code = String(supplierCode || '').trim().toLowerCase();
  return PUBLISHED_HANDLING[code] || UNKNOWN_HANDLING;
}
// 14-day window covers reprints/replacements for print quality + garment
// defects — matches the misprint guarantee in the homepage FAQ.
const RETURNS  = { country: 'CA', windowDays: 14 };

function shippingDetailsNode(supplierCode) {
  const h = handlingTimeFor(supplierCode);
  return {
    '@type': 'OfferShippingDetails',
    'shippingRate': { '@type': 'MonetaryAmount', 'value': SHIPPING.valueCAD, 'currency': 'CAD' },
    'shippingDestination': { '@type': 'DefinedRegion', 'addressCountry': SHIPPING.country },
    'deliveryTime': {
      '@type': 'ShippingDeliveryTime',
      'handlingTime': { '@type': 'QuantitativeValue', 'minValue': h.min, 'maxValue': h.max, 'unitCode': 'DAY' },
      'transitTime':  { '@type': 'QuantitativeValue', 'minValue': SHIPPING.transitMin, 'maxValue': SHIPPING.transitMax, 'unitCode': 'DAY' }
    }
  };
}
function returnPolicyNode() {
  return {
    '@type':                'MerchantReturnPolicy',
    'applicableCountry':    RETURNS.country,
    'returnPolicyCategory': 'https://schema.org/MerchantReturnFiniteReturnWindow',
    'merchantReturnDays':   RETURNS.windowDays,
    'returnMethod':         'https://schema.org/ReturnByMail',
    'returnFees':           'https://schema.org/FreeReturn'
  };
}

function imgUrl(raw) {
  if (!raw) return SITE + '/images/product-tshirt-white.jpg';
  if (raw.startsWith('/') || raw.includes('singhsprint.com')) return raw;
  if (raw.includes('ssactivewear.com')) return IMG_PROXY + '?url=' + encodeURIComponent(raw);
  return raw;
}

function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Roughly score how "promotable" a product is so we surface the
// versatile, well-stocked items first when picking the top N.
function score(p) {
  let s = 0;
  if (p.in_stock !== false) s += 10;
  if (p.bestseller) s += 30;
  s += Math.min(20, (p.color_count || 0));
  if (p.price_from && p.price_from < 25) s += 8;      // bias to mass-market price-points
  if (p.garment_type === 'tshirt') s += 10;
  if (p.garment_type === 'hoodie') s += 8;
  if (p.garment_type === 'crewneck') s += 6;
  if (p.garment_type === 'hat') s += 5;
  if (p.garment_type === 'longsleeve') s += 5;
  if (p.garment_type === 'polo') s += 4;
  return s;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

// Garment-type "From $X" floor used when the live engine can't produce a
// price for a product (no wholesale_price stored, mostly older Rue Saint-
// Patrick + Adidas catalog rows). Mirrors the JSON-LD `makesOffer` block
// in components.js and the homepage calculator tiers so the whole site
// quotes the same starting numbers.
const GARMENT_FLOOR = {
  tshirt:            9.95,
  longsleeve:        13.95,
  polo:              19.95,
  performance_shirt: 14.95,
  workshirt:         16.95,
  hivis:             18.95,
  hoodie:            24.95,
  crewneck:          22.95,
  sweater:           28.95,
  cardigan:          32.95,
  pullover_jacket:   34.95,
  softshell:         44.95,
  chore_coat:        49.95,
  vest:              22.95,
  coverall:          59.95,
  hat:               15.95,
  tote:              12.95,
  joggers:           26.95,
  shorts:            18.95,
  chef_coat:         28.95,
  scrub_top:         18.95,
  scrub_pants:       18.95,
  lab_coat:          26.95,
  apron:             14.95,
  other:             14.95
};

// A small weight-aware bump so a Champion-grade premium tee doesn't show
// the same floor as a Gildan basic. We never bump BELOW the floor, only
// upward, so the customer can never be quoted less than what we'd
// actually run at smallest qty.
function floorFor(p) {
  const base = GARMENT_FLOOR[p.garment_type] || GARMENT_FLOOR.other;
  const w = Number(p.weight_oz) || 0;
  let bump = 0;
  if (w >= 7 && w < 9)        bump = 2;
  else if (w >= 9 && w < 11)  bump = 4;
  else if (w >= 11)           bump = 6;
  // .95 the result for consistency with the rest of the site's pricing.
  const total = base + bump;
  const ones = Math.floor(total);
  return Number((ones + 0.95).toFixed(2));
}

// Fabric weight in oz/yd². The feeds carry junk in this field (693 pages said
// 23.28 oz, on hoodies and shells alike): anything a knit or fleece cannot
// weigh is treated as not given, and the page says so instead of printing it.
const MAX_PLAUSIBLE_OZ = 16;
function fabricOz(p) {
  const w = Number(p.weight_oz);
  return (w > 0 && w <= MAX_PLAUSIBLE_OZ) ? w : null;
}

// Resolve a price for the page: the live engine first, else garment floor.
function resolvedPrice(p) {
  if (typeof p.price_from === 'number' && p.price_from > 0) return p.price_from;
  return floorFor(p);
}

// All boilerplate strings the page template needs. Keep these in lock-step
// when you add new copy — every key must have an `en` and `fr` value.
const I18N = {
  // <head> + meta
  titleSuffix:     { en: 'Custom Printing in Montreal · Singhs Print',
                     fr: 'Impression personnalisée à Montréal · Singhs Print' },
  metaPrefix:      { en: 'Custom printed',                fr: 'Impression personnalisée sur' },
  // Screen printing came out 2026-10-05: the shop does not run it (owner),
  // and pricingMethod() in the CRM already collapses anything that is not
  // embroidery to dtf, so these pages were advertising a method whose
  // enquiries were being quoted as DTF anyway.
  metaCore:        { en: 'in Montreal. DTG, DTF and embroidery from',
                     fr: 'à Montréal. DTG, DTF et broderie à partir de' },
  metaPerUnit:     { en: '/unit',                         fr: '/unité' },
  metaTail:        { en: 'Sainte-Anne-de-Bellevue studio, Net-30 for repeat accounts. Get a quote in 1 hour.',
                     fr: 'Studio à Sainte-Anne-de-Bellevue, Net-30 pour comptes récurrents. Soumission en 1 heure.' },
  ogTitleSuffix:   { en: '· Singhs Print Montreal',       fr: '· Singhs Print Montréal' },

  // Crumbs
  home:            { en: 'Home',     fr: 'Accueil' },
  catalog:         { en: 'Catalog',  fr: 'Catalogue' },

  // Hero
  styleLabel:      { en: 'Style',          fr: 'Modèle' },
  oz:              { en: 'oz',             fr: 'oz' },
  coloursAvail:    { en: 'colours available', fr: 'couleurs disponibles' },
  from:            { en: 'From',           fr: 'À partir de' },
  perUnit:         { en: '/unit',          fr: '/unité' },
  hintEngine:      { en: 'Decorated, 1-side print, at 200+ qty. Smaller orders priced on your quote.',
                     fr: 'Décoré, impression 1 côté, à 200+ unités. Les petites commandes sont chiffrées dans votre soumission.' },
  // 2026-11-24 — the page leads with the price at the 5-piece minimum, the
  // one a first-time buyer actually pays, and says where it goes with volume.
  // It used to lead with the 250+ price under the word "From".
  atFive:          { en: 'at 6 pieces',    fr: 'pour 6 pièces' },
  hintTiersA:      { en: 'Decorated with a 1-side print. Drops to',
                     fr: 'Décoré, impression 1 côté. Descend à' },
  hintTiersB:      { en: 'at 50 pieces and',  fr: 'à 50 pièces et à' },
  hintTiersC:      { en: 'at 200 or more.',   fr: 'à 200 et plus.' },
  metaAtFive:      { en: '/unit at 6 pieces,', fr: '/unité pour 6 pièces,' },
  metaAt250:       { en: 'at 200+.',           fr: 'à 200+.' },
  noteH2:          { en: 'Why we pick it',     fr: 'Pourquoi on le choisit' },
  hintFloor:       { en: 'Starting tier for this garment category, decorated 1-side at 200+ qty. We&rsquo;ll send your exact per-unit price with the quote.',
                     fr: 'Palier de départ pour cette catégorie, décoré 1 côté à 200+ unités. Le prix unitaire exact arrive avec votre soumission.' },
  ctaQuote:        { en: 'Get a quote →', fr: 'Demander une soumission →' },
  ctaInCatalog:    { en: 'See in catalog', fr: 'Voir dans le catalogue' },
  coloursAria:     { en: 'Available colours', fr: 'Couleurs disponibles' },
  moreColours:     { en: 'more',           fr: 'de plus' },

  // Fact bar
  fbFabricWeight:  { en: 'Fabric weight',  fr: 'Poids du tissu' },
  fbMaterial:      { en: 'Material',       fr: 'Matériau' },
  fbColours:       { en: 'Colours',        fr: 'Couleurs' },
  fbAvailability:  { en: 'Availability',   fr: 'Disponibilité' },
  outOfStock:      { en: 'Out of stock',   fr: 'En rupture' },
  inStock:         { en: 'In stock',       fr: 'En stock' },
  none:            { en: '-',                fr: '-' },

  // Body sections
  bodyH2Title:     { en: 'Custom printing on the',
                     fr: 'Impression personnalisée sur le' },
  bodyH2Suffix:    { en: 'in Montreal',    fr: 'à Montréal' },
  bodyP1Lead:      { en: 'The',            fr: 'Le' },
  // 2026-11-24 — this said every one of 4,603 blanks "is one of the
  // most-decorated styles out of our studio". It is now only what is true of
  // all of them: we decorate it, with these three methods.
  bodyP1Mid:       { en: 'is decorated at our Sainte-Anne-de-Bellevue studio with any of our three methods:',
                     fr: 'est décoré à notre studio de Sainte-Anne-de-Bellevue avec l\'une de nos trois méthodes :' },
  bodyP1Dtg:       { en: 'for soft-hand full-colour prints on cotton,',
                     fr: 'pour des impressions souples en couleurs sur coton,' },
  bodyP1Dtf:       { en: 'for vibrant prints on poly blends and dark fabrics,',
                     fr: 'pour des impressions éclatantes sur polyesters et tissus foncés,' },
  bodyP1Emb:       { en: 'for logos and corporate identity.',
                     fr: 'pour les logos et l\'identité corporative.' },
  // TURNAROUND, corrected again 2026-10-07: the owner set the standard at
  // 5-10 business days with a 3-day rush for 25% extra, and the embroidery
  // minimum is 5 pieces. Everything below this line is the 2026-10-05 history.
  //
  // TURNAROUND, corrected 2026-10-05. This said "Standard turnaround is 3-5
  // business days ... rush options (2-3 days) ... embroidery takes 7-11 days"
  // on 6,899 pages, inside FAQPage structured data, i.e. the figure Google
  // publishes. The owner confirmed the standard is 7-14 and 3-5 is the rush
  // path, so every one of those pages was advertising the rush window as the
  // standard. It also disagreed with this file's own PUBLISHED_HANDLING table
  // (3-10 / 7-14 / 12-15 by supplier) a hundred lines up, and with the home
  // page, which has said 7-14 all along.
  //
  // The separate embroidery figure is gone rather than corrected: at 7-11 it
  // sat INSIDE the 7-14 standard, so it read as embroidery being the fast
  // option, and nobody has given a measured embroidery window.
  bodyP2:          { en: 'Minimum order is 6 pieces of this item for DTG/DTF or 12 for embroidery, any mix of colours, and you can ask for a single piece as a sample first. Standard turnaround is 5-10 business days from approved artwork. Rush is available on in-stock items: printed orders in 4 business days for 25% extra or 3 business days for 50% extra, embroidered orders in 5 business days for 50% extra. Local pickup in Sainte-Anne-de-Bellevue is free, and we ship Canada-wide.',
                     fr: 'Commande minimum de 6 pièces de cet article en DTG/DTF ou de 12 en broderie, toutes couleurs confondues, et vous pouvez d’abord demander une seule pièce comme échantillon. Délai standard : 5 à 10 jours ouvrables à partir de l\'approbation du visuel. Un service accéléré est offert sur les articles en stock : commandes imprimées en 4 jours ouvrables pour 25 % de plus ou en 3 jours ouvrables pour 50 % de plus, commandes brodées en 5 jours ouvrables pour 50 % de plus. Ramassage gratuit à Sainte-Anne-de-Bellevue, et expédition partout au Canada.' },

  specsH2:         { en: 'Specifications', fr: 'Spécifications' },
  specBrand:       { en: 'Brand:',         fr: 'Marque :' },
  specStyle:       { en: 'Style number:',  fr: 'Numéro de modèle :' },
  specFabric:      { en: 'Fabric:',        fr: 'Tissu :' },
  specFabricNA:    { en: 'Fabric: see product description', fr: 'Tissu : voir la description du produit' },
  specWeight:      { en: 'Weight:',        fr: 'Poids :' },
  specWeightNA:    { en: 'Weight: see product description', fr: 'Poids : voir la description du produit' },
  specColours:     { en: 'Colours available:', fr: 'Couleurs disponibles :' },
  specSizes:       { en: 'Sizes typically available: XS–4XL depending on colour (2XL+ adds $3/pc per industry standard)',
                     fr: 'Tailles habituellement disponibles : XS à 4XL selon la couleur (2XL et plus : supplément de 3 $/pièce, norme de l\'industrie)' },

  // 2026-11-24 — "Who orders this blank?" is gone. One paragraph about West
  // Island businesses and McGill student groups was pasted under all 4,603
  // products. A product with something real to say gets a note (pick_note
  // from the CRM's picks list, or p/notes.json); the rest say nothing.

  quoteH2:         { en: 'Get your quote', fr: 'Obtenez votre soumission' },
  quoteP:          { en: 'Pick a decoration method, send us your artwork (or use our free design help) and we\'ll come back with a firm quote, mockup timeline and Net-30 paperwork, usually within one business hour.',
                     fr: 'Choisissez une méthode de décoration, envoyez votre visuel (ou utilisez notre service de design gratuit) et on revient avec une soumission ferme, un échéancier de maquette et la paperasse Net-30, généralement en moins d\'une heure ouvrable.' },

  // Footer CTA
  ctaSecH2Prefix:  { en: 'Get a quote for', fr: 'Demandez une soumission pour' },
  ctaSecP:         { en: 'Firm pricing, real timeline, no commitment until you approve the mockup.',
                     fr: 'Prix ferme, échéancier réel, aucun engagement avant l\'approbation de la maquette.' },
  ctaSecBtn:       { en: 'Start your quote →', fr: 'Commencer ma soumission →' },

  // Alt text + breadcrumb item name in JSON-LD
  altPrefix:       { en: 'for custom printing in Montreal',
                     fr: 'pour impression personnalisée à Montréal' },
};

// Pick a string by language with EN fallback if a key is missing.
function t(key, lang) {
  const entry = I18N[key];
  if (!entry) return '';
  return entry[lang] != null ? entry[lang] : entry.en;
}

function buildPage(p, lang = 'en') {
  const brand = (p.brand || '').trim();
  const style = (p.style_number || '').trim();
  const name  = (p.name || '').trim();
  const slug  = slugify(brand + '-' + style);
  // No trailing slash (2026-10-30): vercel.json has trailingSlash: false, so
  // /p/x/ 308s to /p/x and a canonical ending in '/' points at a redirect.
  const urlPath = (lang === 'fr' ? '/fr/p/' : '/p/') + slug;
  const url   = SITE + urlPath;
  const urlEn = SITE + '/p/' + slug;
  const urlFr = SITE + '/fr/p/' + slug;
  const heroColor = (p.colors || []).find(c => Array.isArray(c.sizes_in_stock) && c.sizes_in_stock.length) || (p.colors || [])[0] || {};
  const hero  = imgUrl(heroColor.mockup_front_url || p.hero_image_url || '');

  const priceFrom = resolvedPrice(p);
  const usingFloor = !(typeof p.price_from === 'number' && p.price_from > 0);
  // Engine prices at the 6-piece minimum, 50 and 200 (main() attaches them).
  // 2026-12-09: the breaks are 6-11 / 12-23 / 24-49 / 50-99 / 100-149 / 150-199 / 200+.
  // 2026-12-08: the breaks are 5-11 / 12-23 / 24-69 / 70-149 / 150-299 / 300+,
  // so 70 and 300 are where the old 50 and 250 prices now start.
  // The tiers are shown only when all three exist and step down; otherwise
  // the page keeps the single "From" price it had.
  const t5 = p._price6, t50 = p._price50, t250 = p._price200;
  const hasTiers = !usingFloor && [t5, t50, t250].every(v => typeof v === 'number' && v > 0) && t5 >= t50 && t50 >= t250;
  const oz = fabricOz(p);
  const note = (p.pick_note && p.pick_note[lang]) || (NOTES[slug] && NOTES[slug][lang]) || '';
  const title = `${brand} ${style} ${name} - ${t('titleSuffix', lang)}`;
  const meta  = hasTiers
    ? `${t('metaPrefix', lang)} ${brand} ${style} ${name} ${t('metaCore', lang)} $${t5.toFixed(2)}${t('metaAtFive', lang)} $${t250.toFixed(2)} ${t('metaAt250', lang)} ${t('metaTail', lang)}`
    : `${t('metaPrefix', lang)} ${brand} ${style} ${name} ${t('metaCore', lang)} $${priceFrom.toFixed(2)}${t('metaPerUnit', lang)}. ${t('metaTail', lang)}`;

  // Variant offers per color — drives "Available in N colours" rich-result variants.
  // shippingDetails + hasMerchantReturnPolicy are required by Google's Merchant
  // Listing enrichment.
  const colors = (p.colors || []).slice(0, 24);
  const offers = {
    '@type': 'AggregateOffer',
    // The real range: 200+ at the bottom, the 6-piece minimum at the top.
    // highPrice used to be lowPrice + 20, a number nothing produced.
    'lowPrice': (hasTiers ? t250 : priceFrom).toFixed(2),
    'highPrice': (hasTiers ? t5 : priceFrom + 20).toFixed(2),
    'priceCurrency': 'CAD',
    'offerCount': colors.length || 1,
    'availability': p.in_stock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
    'seller': { '@id': SITE + '/#business' },
    'shippingDetails':         shippingDetailsNode(p.supplier_code),
    'hasMerchantReturnPolicy': returnPolicyNode()
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': url + '#product',
        'name': `${brand} ${style} ${name}`,
        'sku': style || p.product_id,
        'mpn': style || undefined,
        'brand': { '@type': 'Brand', 'name': brand },
        'description': (p.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 600) || meta,
        'image': [hero],
        'category': p.garment_type || 'Custom Apparel',
        'url': url,
        'inLanguage': lang === 'fr' ? 'fr-CA' : 'en-CA',
        'offers': offers,
        'isRelatedTo': { '@id': SITE + '/#business' }
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': t('home', lang),    'item': SITE + (lang === 'fr' ? '/fr' : '/') },
          { '@type': 'ListItem', 'position': 2, 'name': t('catalog', lang), 'item': SITE + (lang === 'fr' ? '/fr/catalog' : '/catalog') },
          { '@type': 'ListItem', 'position': 3, 'name': `${brand} ${style}`, 'item': url }
        ]
      }
    ]
  };

  return `<!DOCTYPE html>
<html lang="${lang === 'fr' ? 'fr' : 'en'}">
<head>
  <meta charset="UTF-8">
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="apple-touch-icon" href="/favicon-180.png">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">${robotsTag(slug)}
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(meta)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${urlEn}">
  <link rel="alternate" hreflang="fr" href="${urlFr}">
  <link rel="alternate" hreflang="x-default" href="${urlEn}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  <meta property="og:type" content="product">
  <meta property="og:title" content="${escapeHtml(brand + ' ' + style + ' ' + t('ogTitleSuffix', lang))}">
  <meta property="og:description" content="${escapeHtml(meta)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${hero}">
  <meta property="og:site_name" content="Singhs Print">
  <meta property="og:locale" content="${lang === 'fr' ? 'fr_CA' : 'en_CA'}">
  <meta property="og:locale:alternate" content="${lang === 'fr' ? 'en_CA' : 'fr_CA'}">
  <meta name="theme-color" content="#1a1a1a">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <style>
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Inter',-apple-system,sans-serif;color:#1a1a1a;background:#fafaf7;line-height:1.6;-webkit-font-smoothing:antialiased}
    a{text-decoration:none;color:inherit}
    h1,h2,h3{font-family:'Playfair Display',Georgia,serif;font-weight:800;line-height:1.18}
    .container{max-width:1100px;margin:0 auto;padding:0 24px}
    .promo-bar{background:#e8ff3c;text-align:center;padding:10px 24px;font-weight:600;font-size:.9rem}
    .product-hero{padding:48px 0 56px;background:#fff;border-bottom:1px solid #eee}
    .product-hero__grid{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}
    .product-hero__photo{aspect-ratio:1/1;background:#f4f2eb;border-radius:18px;overflow:hidden;box-shadow:0 18px 44px -22px rgba(0,0,0,.18)}
    .product-hero__photo img{width:100%;height:100%;object-fit:cover}
    .product-hero__brand{font-size:.74rem;color:#888;text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin-bottom:6px}
    .product-hero h1{font-size:clamp(2rem,4vw,2.8rem);margin-bottom:14px}
    .product-hero__meta{font-size:.92rem;color:#666;margin-bottom:18px}
    .product-hero__price{font-size:1.4rem;font-weight:700;margin-bottom:8px}
    .product-hero__price strong{font-family:'Playfair Display',serif}
    .product-hero__hint{font-size:.86rem;color:#777;margin-bottom:28px}
    .product-hero__ctas{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px}
    .btn{display:inline-flex;align-items:center;gap:8px;padding:14px 26px;border-radius:50px;font-size:.95rem;font-weight:600;cursor:pointer}
    .btn-primary{background:#1a1a1a;color:#fff}
    .btn-primary:hover{background:#333}
    .btn-outline{border:2px solid #1a1a1a;color:#1a1a1a}
    .btn-outline:hover{background:#1a1a1a;color:#fff}
    .colorbar{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
    .colorbar__dot{width:22px;height:22px;border-radius:50%;border:1.5px solid #ddd}
    .colorbar__more{font-size:.76rem;color:#666;align-self:center}
    .factbar{background:#fff;padding:30px 0;border-bottom:1px solid #eee}
    .factbar__grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
    .factbar__cell{padding:0 14px;border-right:1px solid #eee}
    .factbar__cell:last-child{border-right:none}
    .factbar__cell strong{display:block;font-family:'Playfair Display',serif;font-size:1.3rem;color:#1a1a1a}
    .factbar__cell span{font-size:.78rem;color:#888;text-transform:uppercase;letter-spacing:.06em;font-weight:600}
    .copy-section{padding:56px 0}
    .copy-section h2{font-size:1.6rem;margin-bottom:14px}
    .copy-section p{color:#444;margin-bottom:14px;max-width:760px}
    .copy-section ul{list-style:none;padding:0;max-width:760px}
    .copy-section li{padding-left:22px;position:relative;color:#444;margin-bottom:6px}
    .copy-section li::before{content:"";position:absolute;left:0;top:11px;width:6px;height:6px;background:#1a1a1a;border-radius:50%}
    .cta-section{background:#1a1a1a;color:#fff;padding:48px 24px;text-align:center}
    .cta-section h2{color:#fff;margin-bottom:8px;font-size:1.5rem}
    .cta-section p{color:#aaa;margin-bottom:18px}
    .cta-section .btn-accent{background:#e8ff3c;color:#1a1a1a;padding:14px 30px}
    .crumbs{font-size:.78rem;color:#888;padding:14px 0;border-bottom:1px solid #eee;background:#fff}
    .crumbs a{color:#888;text-decoration:underline}
    @media(max-width:720px){
      .product-hero{padding:24px 0 32px}
      .product-hero__grid{grid-template-columns:1fr;gap:24px}
      .factbar__grid{grid-template-columns:repeat(2,1fr);gap:14px}
      .factbar__cell{border-right:none;border-bottom:1px solid #eee;padding-bottom:14px}
      .factbar__cell:nth-child(2n){border-right:none}
    }
  </style>
</head>
<body>

  <div id="nav-placeholder"></div>

  <nav class="crumbs" aria-label="Breadcrumb"><div class="container">
    <a href="${lang === 'fr' ? '/fr' : '/'}">${t('home', lang)}</a> · <a href="${lang === 'fr' ? '/fr/catalog' : '/catalog'}">${t('catalog', lang)}</a> · ${escapeHtml(brand + ' ' + style)}
  </div></nav>

  <section class="product-hero"><div class="container"><div class="product-hero__grid">
    <div class="product-hero__photo"><img src="${escapeHtml(hero)}" alt="${escapeHtml(brand + ' ' + style + ' ' + name + ' ' + t('altPrefix', lang))}" loading="eager" fetchpriority="high"></div>
    <div>
      <div class="product-hero__brand">${escapeHtml(brand)} · ${t('styleLabel', lang)} ${escapeHtml(style)}</div>
      <h1>${escapeHtml(name)}</h1>
      <div class="product-hero__meta">${[oz ? oz + ' ' + t('oz', lang) : '', p.fabric || '', p.gender || '', (p.colors || []).length + ' ' + t('coloursAvail', lang)].filter(Boolean).join(' · ')}</div>
      ${hasTiers
        ? `<div class="product-hero__price"><strong>$${t5.toFixed(2)}</strong> ${t('perUnit', lang)} ${t('atFive', lang)}</div>
      <div class="product-hero__hint">${t('hintTiersA', lang)} $${t50.toFixed(2)} ${t('hintTiersB', lang)} $${t250.toFixed(2)} ${t('hintTiersC', lang)}</div>`
        : `<div class="product-hero__price">${t('from', lang)} <strong>$${priceFrom.toFixed(2)}</strong> ${t('perUnit', lang)}</div>
      <div class="product-hero__hint">${usingFloor ? t('hintFloor', lang) : t('hintEngine', lang)}</div>`}
      <div class="product-hero__ctas">
        <a class="btn btn-primary" href="${lang === 'fr' ? '/fr/quote' : '/quote'}?product=${encodeURIComponent(p.product_id || '')}">${t('ctaQuote', lang)}</a>
        <a class="btn btn-outline" href="${lang === 'fr' ? '/fr/catalog' : '/catalog'}#p=${encodeURIComponent(p.product_id || '')}">${t('ctaInCatalog', lang)}</a>
      </div>
      ${colors.length ? `<div class="colorbar" aria-label="${t('coloursAria', lang)}">
        ${colors.slice(0, 12).map(c => `<span class="colorbar__dot" style="background:${escapeHtml(c.hex_code || '#ccc')}" title="${escapeHtml((c.color_name || '').replace(/_\d+$/, ''))}"></span>`).join('')}
        ${colors.length > 12 ? `<span class="colorbar__more">+${colors.length - 12} ${t('moreColours', lang)}</span>` : ''}
      </div>` : ''}
    </div>
  </div></div></section>

  <section class="factbar"><div class="container"><div class="factbar__grid">
    <div class="factbar__cell"><strong>${escapeHtml(oz ? oz + ' ' + t('oz', lang) : t('none', lang))}</strong><span>${t('fbFabricWeight', lang)}</span></div>
    <div class="factbar__cell"><strong>${escapeHtml(p.fabric || t('none', lang))}</strong><span>${t('fbMaterial', lang)}</span></div>
    <div class="factbar__cell"><strong>${(p.colors || []).length}</strong><span>${t('fbColours', lang)}</span></div>
    <div class="factbar__cell"><strong>${p.in_stock === false ? t('outOfStock', lang) : t('inStock', lang)}</strong><span>${t('fbAvailability', lang)}</span></div>
  </div></div></section>

  <section class="copy-section"><div class="container">
    <h2>${t('bodyH2Title', lang)} ${escapeHtml(brand + ' ' + style)} ${t('bodyH2Suffix', lang)}</h2>
    <p>${t('bodyP1Lead', lang)} ${escapeHtml(brand + ' ' + style)} ${t('bodyP1Mid', lang)} <strong>DTG</strong> ${t('bodyP1Dtg', lang)} <strong>DTF</strong> ${t('bodyP1Dtf', lang)} <strong>${lang === 'fr' ? 'broderie' : 'embroidery'}</strong> ${t('bodyP1Emb', lang)}</p>
    <p>${t('bodyP2', lang)}</p>
${note ? `
    <h2 style="margin-top:36px">${t('noteH2', lang)}</h2>
    <p>${escapeHtml(note)}</p>
` : ''}
    <h2 style="margin-top:36px">${t('specsH2', lang)}</h2>
    <ul>
      <li>${t('specBrand', lang)} ${escapeHtml(brand)}</li>
      <li>${t('specStyle', lang)} ${escapeHtml(style)}</li>
      <li>${p.fabric ? t('specFabric', lang) + ' ' + escapeHtml(p.fabric) : t('specFabricNA', lang)}</li>
      <li>${oz ? t('specWeight', lang) + ' ' + oz + ' oz/yd²' : t('specWeightNA', lang)}</li>
      <li>${t('specColours', lang)} ${(p.colors || []).length}</li>
      <li>${t('specSizes', lang)}</li>
    </ul>

    <h2 style="margin-top:36px">${t('quoteH2', lang)}</h2>
    <p>${t('quoteP', lang)}</p>
  </div></section>

  <section class="cta-section">
    <div class="container">
      <h2>${t('ctaSecH2Prefix', lang)} ${escapeHtml(brand + ' ' + style)}</h2>
      <p>${t('ctaSecP', lang)}</p>
      <a class="btn btn-accent" href="${lang === 'fr' ? '/fr/quote' : '/quote'}?product=${encodeURIComponent(p.product_id || '')}">${t('ctaSecBtn', lang)}</a>
    </div>
  </section>

  <div id="footer-placeholder"></div>

  <script src="/components.js"></script>
  <script src="/lang.js"></script>
</body>
</html>
`;
}

// The site carries no em dashes (2026-12-08). Supplier descriptions do, so the
// page is cleaned as it is written, not by a pass over the files afterwards.
const EM_DASH = new RegExp(String.fromCharCode(8212) + '|&' + 'mdash;', 'g');   // spelled so this file carries none itself
const noEmDash = (html) => html.replace(EM_DASH, '-');

async function main() {
  console.log(`fetching ${API_URL}`);
  const res = await fetch(API_URL);
  if (!res.ok) {
    console.error('catalog fetch failed:', res.status, await res.text());
    process.exit(1);
  }
  const data = await res.json();
  const products = (data.products || []).slice();
  console.log(`got ${products.length} products`);

  // Prices at the 6-piece minimum, 50 and 200, from the same engine.
  const sep = API_URL.includes('?') ? '&' : '?';
  for (const qty of [6, 50, 200]) {
    try {
      const r = await fetch(API_URL + sep + 'qty=' + qty);
      if (!r.ok) throw new Error('status ' + r.status);
      const byId = new Map(((await r.json()).products || []).map(x => [x.product_id, x.price_from]));
      for (const p of products) {
        const v = byId.get(p.product_id);
        if (typeof v === 'number' && v > 0) p['_price' + qty] = v;
      }
      console.log(`  prices at ${qty}: ${byId.size}`);
    } catch (e) {
      console.warn(`  no prices at ${qty} (${e.message}); those pages keep the single From price`);
    }
  }

  products.sort((a, b) => score(b) - score(a));
  // Filter first (must have a brand + style for a clean URL), then take TOP_N
  // so the cap doesn't accidentally include garbage rows.
  const excluded = products.filter(p => EXCLUDED_SUPPLIERS.has(String(p.supplier_code || '').trim().toLowerCase()));
  if (excluded.length) console.log(`excluding ${excluded.length} product(s) from ${[...EXCLUDED_SUPPLIERS].join(', ')}`);
  const valid = products.filter(p =>
    p.brand && p.style_number &&
    !EXCLUDED_SUPPLIERS.has(String(p.supplier_code || '').trim().toLowerCase()));
  const top = valid.slice(0, TOP_N);

  const FR_OUT_DIR = path.join(ROOT, 'fr', 'p');
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(FR_OUT_DIR, { recursive: true });
  const generated = [];
  for (const p of top) {
    const slug = slugify(p.brand + '-' + p.style_number);
    if (!slug) continue;

    // EN
    const dirEn = path.join(OUT_DIR, slug);
    await fs.mkdir(dirEn, { recursive: true });
    await fs.writeFile(path.join(dirEn, 'index.html'), noEmDash(buildPage(p, 'en')), 'utf8');

    // FR
    const dirFr = path.join(FR_OUT_DIR, slug);
    await fs.mkdir(dirFr, { recursive: true });
    await fs.writeFile(path.join(dirFr, 'index.html'), noEmDash(buildPage(p, 'fr')), 'utf8');

    generated.push({ slug, brand: p.brand, style: p.style_number, name: p.name });
    console.log(`  /p/${slug}  +  /fr/p/${slug}`);
  }

  // Sitemap fragment — both languages, each with hreflang cross-link.
  const sitemapFragment = generated.map(g => {
    const en = `${SITE}/p/${g.slug}`;
    const fr = `${SITE}/fr/p/${g.slug}`;
    return `  <url><loc>${en}</loc><changefreq>weekly</changefreq><priority>0.7</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${fr}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>
  </url>
  <url><loc>${fr}</loc><changefreq>weekly</changefreq><priority>0.7</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${fr}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>
  </url>`;
  }).join('\n');
  await fs.writeFile(path.join(OUT_DIR, 'sitemap.xml.fragment'), sitemapFragment, 'utf8');

  console.log(`\ngenerated ${generated.length} EN + ${generated.length} FR product pages`);
  console.log(`  EN: ${OUT_DIR}`);
  console.log(`  FR: ${FR_OUT_DIR}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
