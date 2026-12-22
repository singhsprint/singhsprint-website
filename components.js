// Shared nav and footer for all Singhs Print pages
// Edit these once, changes apply everywhere.

// ---------------------------------------------------------------------
// PREVIEW ONLY: point a branch preview at a CRM preview (2026-12-15).
// On a *.vercel.app host (never singhsprint.com) open the page once with
// ?crm=https://<crm-preview>.vercel.app and every call to the production CRM
// goes to that preview for the rest of the tab. ?crm=off goes back. Lets a
// site branch be checked against its CRM branch before either is merged.
// ---------------------------------------------------------------------
(function () {
  try {
    if (!/\.vercel\.app$/.test(location.hostname)) return;
    var PROD = 'https://singhsprint-crm.vercel.app';
    var q = new URLSearchParams(location.search).get('crm');
    if (q === 'off') sessionStorage.removeItem('spCrmOverride');
    else if (q && /^https:\/\/[a-z0-9-]+\.vercel\.app\/?$/.test(q)) sessionStorage.setItem('spCrmOverride', q.replace(/\/$/, ''));
    var to = sessionStorage.getItem('spCrmOverride');
    if (!to || !window.fetch) return;
    var orig = window.fetch.bind(window);
    window.fetch = function (input, init) {
      if (typeof input === 'string' && input.indexOf(PROD) === 0) input = to + input.slice(PROD.length);
      return orig(input, init);
    };
    console.info('[preview] CRM calls go to ' + to);
  } catch (e) {}
})();

// ---------------------------------------------------------------------
// THE ORDER MINIMUM. One number, one place.
//
// Shop decision 2026-10-16: the site sells custom decoration in runs of 5
// or more, counted across the WHOLE order — a cart of 2 tees and 3 hoodies
// is 5 and goes through. It replaces "no minimum", which the site advertised
// on fifteen pages, two <title> tags and its LocalBusiness schema.
//
// WHAT THIS IS NOT. It is not an engine limit. The pricing config still
// carries the 1-4 micro-run tier added on 2026-05-24, deliberately, so a
// three-piece job can still be quoted by a human at micro-run rates. The
// engine will happily price 3; the SITE will not sell 3. Keeping those two
// apart is what lets the shop say yes to a walk-in without a code change,
// and it is why this number lives here and not in /api/v1/registry — the
// registry serves what the ENGINE knows, and the engine does not know this.
//
// It is also not the embroidery minimum. That one IS an engine property
// (the lowest rung of embroidery_qty_tiers), it is served by the registry,
// and SP_EMB_MIN() in quote.js reads it live. The two happen to both be 5
// today and must not be collapsed into one constant: embroidery's can move
// when the pricing config moves, this one moves when the owner says so.
//
// DROPS ARE EXEMPT. /shop sells finished, limited pieces one at a time
// through its own endpoint (api/shop/checkout.js, which takes a drop_id and
// never an items[]). Nothing here is on that path.
//
// Every gate and every piece of copy reads this. Copy carries a {min}
// placeholder that spFillMin() fills, so the number cannot drift between
// what the page promises and what checkout enforces.
// ---------------------------------------------------------------------
window.SP_MIN_ORDER = 6;   // follows SP_MIN_PRINTED (6 since 2026-12-09)

/** Fill {min} in a string with the order minimum. */
window.spFillMin = function (s) {
  return String(s == null ? '' : s).replace(/\{min\}/g, String(window.SP_MIN_ORDER));
};

/** Pieces still needed, or 0 when the order already clears the floor. */
window.spMinShortfall = function (totalQty) {
  var n = Number(totalQty) || 0;
  var min = Number(window.SP_MIN_ORDER) || 0;
  return n > 0 && n < min ? min - n : 0;
};

// ---------------------------------------------------------------------
// SITE MINIMUMS AND SAMPLES (owner, 2026-12-07). Replaces the per-ORDER
// minimum above as the gate; SP_MIN_ORDER stays only for older copy.
//
//   - printed: at least SP_MIN_PRINTED (5) of a product
//   - embroidered or mixed (any stitched placement, any cap/hat): at least
//     SP_MIN_EMBROIDERED (12) of a product
//   - "of a product" = one product_id, counted across colours and designs
//   - one piece is a SAMPLE: line.is_sample = true, qty 1, no price anywhere,
//     and a cart holding one goes through the request checkout, never Pay
//
// The OS owns the numbers (Settings -> Shop, served by /api/v1/registry as
// site_min_printed / site_min_embroidered) and enforces them on every route.
// This is the page's mirror so the controls never offer what the server
// refuses. lib/shop/site-minimums.ts is the rule; scripts/check-site-
// minimums.mjs runs the same case table against the copy below.
// ---------------------------------------------------------------------
window.SP_MIN_PRINTED = 6;   // 6 since 2026-12-09 (the 6-11 break); the OS registry still overrides it
window.SP_MIN_EMBROIDERED = 12;   // 12 since 2026-12-08 (the 12-23 break); the OS registry still overrides it
window.SP_SAMPLE_QTY = 1;
// Samples on/off (owner, 2026-12-07: "turn off samples for now"). The OS owns
// it (Settings -> Shop, served as samples_enabled). OFF until the registry
// says on: a page that cannot reach the OS must not offer what it refuses.
// Off = no Sample rung, no "Just a sample", and one piece goes up to the
// product's minimum like 2, 3 and 4 do.
window.SP_SAMPLES_ENABLED = false;
// Singles: orders of 1-5 pieces (owner, 2026-12-14; singles.js). The OS
// serves them as registry.singles (Settings > Singles); null = off. Until the
// registry answers nothing is offered under 6.
window.SP_SINGLES = null;
window.spSinglesOn = function () { return !!(window.SP_SINGLES && Array.isArray(window.SP_SINGLES.products) && window.SP_SINGLES.products.length); };
window.spSingleProduct = function (id) {
  var s = window.SP_SINGLES; if (!s || !id) return null;
  for (var i = 0; i < (s.products || []).length; i++) if (s.products[i].product_id === String(id)) return s.products[i];
  return null;
};
window.spSamplesOn = function () { return window.SP_SAMPLES_ENABLED === true; };
// Lines of copy that offer a sample have a '.nosample' twin in lang.js. The
// English text is baked into the HTML, so re-fill those nodes at load and
// again when the registry answers. Every page loads this file.
window.spPaintSampleCopy = function () {
  try {
    if (typeof SP_LANG === 'undefined' || !SP_LANG.t) return;
    ['cat.hero.meta3', 'home.faq.a2', 'quote.order.minqty.note'].forEach(function (k) {
      document.querySelectorAll('[data-i18n="' + k + '"]').forEach(function (el) { var v = SP_LANG.t(k); if (v) el.innerHTML = v; });
    });
  } catch (e) {}
};
(function () {
  if (typeof document === 'undefined') return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.spPaintSampleCopy); else window.spPaintSampleCopy();
  document.addEventListener('sp:site-minimums', window.spPaintSampleCopy);
})();

// Pull the live numbers once per page. Best effort: the defaults above are
// the shop's numbers, and the server refuses anything they would let through.
(function () {
  try {
    if (typeof fetch !== 'function') return;
    fetch('https://singhsprint-crm.vercel.app/api/v1/registry')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j) return;
        var p = Number(j.site_min_printed), e = Number(j.site_min_embroidered);
        if (p >= 2 && p <= 500) { window.SP_MIN_PRINTED = Math.trunc(p); window.SP_MIN_ORDER = window.SP_MIN_PRINTED; }
        if (e >= 2 && e <= 500) window.SP_MIN_EMBROIDERED = Math.trunc(e);
        if (typeof j.samples_enabled === 'boolean') window.SP_SAMPLES_ENABLED = j.samples_enabled;
        window.__spRegistrySeen = true;
        window.SP_SINGLES = (j.singles && typeof j.singles === 'object' && Array.isArray(j.singles.products)) ? j.singles : null;
        try { document.dispatchEvent(new CustomEvent('sp:site-minimums')); } catch (x) {}
        try { spSinglesProductPage(); } catch (x) {}
      })
      .catch(function () {});
  } catch (e) {}
})();

// A /p/ page of a singles blank says what is true for it (owner, 2026-12-14):
// the 1-5 price beside the 6+ price, a button into the normal product window,
// and a minimum paragraph that does not say 6. Copy only; from the registry.
function spSinglesProductPage() {
  var S = window.SP_SINGLES;
  if (!S || !/^\/(fr\/)?p\//.test(location.pathname) || document.getElementById('spSinglesLine')) return;
  var a = document.querySelector('a[href*="/quote?product="]');
  var m = a && /product=([0-9a-f-]{36})/i.exec(a.getAttribute('href') || '');
  var sp = m && S.products.filter(function (x) { return x.product_id === m[1]; })[0];
  if (!sp) return;
  var fr = (document.documentElement.lang || '').toLowerCase().indexOf('fr') === 0;
  var money = function (n) { return fr ? Number(n).toFixed(2).replace('.', ',') + ' $' : '$' + Number(n).toFixed(2); };
  var lo = Number(S.lead_days_in_stock_min) || 2, hi = Number(S.lead_days_in_stock) || 4, d = lo < hi ? lo + '-' + hi : String(hi), max = Number(S.max_qty) || 5;
  var price = document.querySelector('.product-hero__price');
  if (price) {
    var line = document.createElement('div');
    line.id = 'spSinglesLine'; line.className = 'product-hero__price';
    line.innerHTML = fr
      ? '<strong>' + money(sp.price_1) + '</strong> pour 1 pièce · ' + money(sp.price_2_5) + ' chacune pour 2 à ' + max
      : '<strong>' + money(sp.price_1) + '</strong> for 1 piece · ' + money(sp.price_2_5) + ' each for 2 to ' + max;
    price.parentNode.insertBefore(line, price);
  }
  var ctas = document.querySelector('.product-hero__ctas');
  if (ctas) {
    var b = document.createElement('a');
    b.className = 'btn btn-primary';
    b.href = (fr ? '/fr' : '') + '/catalog?qty=1&open=' + encodeURIComponent(sp.product_id);
    b.textContent = fr ? 'Commander 1 à ' + max + ' pièces →' : 'Order 1 to ' + max + ' pieces →';
    ctas.insertBefore(b, ctas.firstChild);
    var q = ctas.querySelector('a[href*="/quote?product="]');
    if (q) { q.className = 'btn btn-outline'; q.textContent = fr ? '6 ou plus : soumission →' : '6 or more: get a quote →'; }
  }
  document.querySelectorAll('.copy-section p').forEach(function (p) {
    if (!/^(Minimum order is|Commande minimum)/.test(p.textContent.trim())) return;
    var rest = p.textContent.replace(/^[^.]*\.\s*/, '');
    p.textContent = (fr
      ? 'Commandez dès 1 pièce : de 1 à ' + max + ' pièces imprimées à l\'avant, au dos ou les deux, payées en ligne, prêtes en ' + d + ' jours ouvrables dans les couleurs en stock. Manches et broderie à partir de 6 pièces (12 en broderie). '
      : 'Order from 1 piece: 1 to ' + max + ' pieces printed on the front, the back or both, paid online, ready in ' + d + ' business days in the in-stock colours. Sleeves and embroidery start at 6 pieces (12 for embroidery). ') + rest;
  });
}

/** The refund line shown at the request checkout when the cart has samples. */
window.spSampleCreditLine = function (lang) {
  return lang === 'fr'
    ? "Les frais d'échantillon sont crédités quand vous commandez 25 pièces ou plus d'un article semblable."
    : 'Any sample fee is credited back when you order 25 or more of a similar item.';
};

// ===== SP_SITE_MIN_START — extracted and executed by
// scripts/check-site-minimums.mjs; keep it pure (no DOM, no window reads:
// the minimums arrive as arguments).
function spIsSampleLine(it) { return !!it && it.is_sample === true; }
function spIsExemptLine(it) {
  if (!it) return true;
  if (it.is_byo === true || it.is_jersey === true) return true;
  if (Array.isArray(it.roster) && it.roster.length > 0) return true;
  return !String(it.product_id == null ? '' : it.product_id).trim();
}
function spSitePieces(it) {
  var sizes = (it && it.sizes && typeof it.sizes === 'object') ? it.sizes : {};
  var sum = 0;
  Object.keys(sizes).forEach(function (k) { sum += Math.max(0, Math.trunc(Number(sizes[k]) || 0)); });
  return sum > 0 ? sum : Math.max(0, Math.trunc(Number(it && it.qty) || 0));
}
function spIsEmbroideredLine(it) {
  if (!it) return false;
  var g = String(it.garment_type || '').toLowerCase();
  if (g === 'hat' || g === 'cap') return true;   // stitched only (quarter-zips can be printed again, 2026-12-09)
  var m = String(it.decoration_type || it.decoration_method || '').toLowerCase();
  if (m.indexOf('embroid') >= 0 || m === 'mixed') return true;
  var pm = it.placement_methods;
  if (pm && typeof pm === 'object') {
    for (var k in pm) { if (Object.prototype.hasOwnProperty.call(pm, k) && String(pm[k]).toLowerCase().indexOf('embroid') >= 0) return true; }
  }
  return false;
}
function spLineMinimum(it, minPrinted, minEmb) {
  return spIsEmbroideredLine(it) ? (minEmb || 12) : (minPrinted || 6);
}
/** Every product in the cart under its minimum. [] = fine. */
function spMinimumProblems(items, minPrinted, minEmb) {
  var groups = {}, order = [];
  (items || []).forEach(function (it, i) {
    if (!it || spIsSampleLine(it) || spIsExemptLine(it)) return;
    var n = spSitePieces(it);
    if (n <= 0) return;
    var emb = spIsEmbroideredLine(it);
    var k = String(it.product_id).trim() + '|' + (emb ? 'emb' : 'print');
    if (!groups[k]) {
      groups[k] = { product_id: String(it.product_id).trim(), embroidered: emb, pieces: 0,
        min: emb ? (minEmb || 12) : (minPrinted || 6), lines: [],
        label: [it.brand, it.style_number].filter(Boolean).join(' ') || String(it.name || '').trim() || 'this item' };
      order.push(k);
    }
    groups[k].pieces += n;
    groups[k].lines.push(i);
  });
  var out = [];
  order.forEach(function (k) {
    var g = groups[k];
    if (g.pieces < g.min) { g.short = g.min - g.pieces; out.push(g); }
  });
  return out;
}
/** Where a typed quantity lands: 1 or less is a sample, 2..min-1 goes up to
 *  the minimum, anything else stays. Returns { sample, qty }. */
function spSnapQty(n, min) {
  var q = Math.trunc(Number(n) || 0);
  if (q <= 1) return { sample: true, qty: 1 };
  if (q < min) return { sample: false, qty: min };
  return { sample: false, qty: Math.min(10000, q) };
}
// ===== SP_SITE_MIN_END
// This file is a classic script, so the functions declared above ARE
// window.spLineMinimum, window.spMinimumProblems and window.spSnapQty. Giving
// window a wrapper of the same name replaces the function the wrapper calls,
// and it then calls itself until the stack runs out (live from 2026-12-07
// 23:35 to the fix: every cart-bar repaint and every minimum check threw).
// Hold the pure ones under other names first, and call those.
var _spLineMinimumPure = spLineMinimum, _spMinimumProblemsPure = spMinimumProblems, _spSnapQtyPure = spSnapQty;
window.spIsSampleLine = spIsSampleLine;
window.spIsEmbroideredLine = spIsEmbroideredLine;
window.spSitePieces = spSitePieces;
window.spLineMinimum = function (it) { return _spLineMinimumPure(it, window.SP_MIN_PRINTED, window.SP_MIN_EMBROIDERED); };
// A singles line (1-5 pieces, singles.js) is its own product with its own
// price; the OS exempts it from the minimum, so the page does too.
window.spMinimumProblems = function (items) {
  var keep = [], at = [];
  (items || []).forEach(function (it, i) { if (!(it && it.is_single === true)) { keep.push(it); at.push(i); } });
  return _spMinimumProblemsPure(keep, window.SP_MIN_PRINTED, window.SP_MIN_EMBROIDERED)
    .map(function (g) { g.lines = (g.lines || []).map(function (j) { return at[j]; }); return g; });
};
// The page's own snap: with samples off, 1 or less lands on the minimum.
window.spSnapQty = function (n, min) {
  var r = _spSnapQtyPure(n, min);
  return (r.sample && !window.spSamplesOn()) ? { sample: false, qty: min } : r;
};
window.spCartHasSamples = function (items) { return (items || []).some(spIsSampleLine); };
/** One plain sentence per short product, in the page's language. */
window.spMinimumMessage = function (problems, lang) {
  if (!window.spSamplesOn()) {
    return (problems || []).map(function (p) {
      return lang === 'fr'
        ? p.label + ' : le minimum est de ' + p.min + ' pièces ' + (p.embroidered ? 'brodées' : 'imprimées') + ' (couleurs combinées) et vous en avez ' + p.pieces + '. Ajoutez-en ' + p.short + '.'
        : p.label + ': the minimum is ' + p.min + ' ' + (p.embroidered ? 'embroidered' : 'printed') + ' pieces (any mix of colours) and you have ' + p.pieces + '. Add ' + p.short + ' more.';
    }).join(' ');
  }
  return (problems || []).map(function (p) {
    return lang === 'fr'
      ? p.label + ' : le minimum est de ' + p.min + ' pièces ' + (p.embroidered ? 'brodées' : 'imprimées') + ' (couleurs combinées) et vous en avez ' + p.pieces + '. Ajoutez-en ' + p.short + ' ou choisissez Échantillon.'
      : p.label + ': the minimum is ' + p.min + ' ' + (p.embroidered ? 'embroidered' : 'printed') + ' pieces (any mix of colours) and you have ' + p.pieces + '. Add ' + p.short + ' more, or pick Sample instead.';
  }).join(' ');
};

// ===== SP_ORDER_METER_START — RETIRED 2026-12-07: nothing gates on the
// per-order count any more (see SITE MINIMUMS AND SAMPLES above, and
// scripts/check-site-minimums.mjs). Kept so a cached page that still calls
// it does not throw.
//
// THE MINIMUM IS PER ORDER, NOT PER ITEM. Five pieces of five different
// garments is a valid order. The catalogue used to say "5-piece minimum" on
// every card and clamp its quantity input up to five, which read as "five of
// this one" and quietly turned away the customer who wanted one tee, one
// hoodie, one cap, one polo and one crew. This is the arithmetic behind
// every surface that guides them: the floating cart bar, the detail modal's
// meter, the quote page's gate. `cartUnits` is what is already in the cart,
// `adding` is what the surface is about to add (0 for the bar).
window.spOrderMeter = function (cartUnits, adding, min) {
  var have = Math.max(0, Math.trunc(Number(cartUnits) || 0));
  var add  = Math.max(0, Math.trunc(Number(adding) || 0));
  var floor = Math.max(1, Math.trunc(Number(min) || 0) || Number(window.SP_MIN_ORDER) || 6);
  var total = have + add;
  var short = total < floor ? floor - total : 0;
  return {
    total: total,          // pieces the order would have
    min: floor,
    short: short,          // pieces still needed, 0 once met
    met: short === 0 && total > 0,
    // 0..floor, for a pip meter: never more than floor pips lit.
    filled: Math.min(floor, total)
  };
};
// ===== SP_ORDER_METER_END

// ---------------------------------------------------------------------
// spAfterFirstPaint(fn) -- run fn once the visitor interacts, or 3 s after
// the load event, whichever comes first. (Added 2026-10-30.)
//
// The Google tag (two copies, G- and AW-, 358 KB) and Meta's fbevents.js
// (115 KB) were 470 KB of the 744 KB a service page downloads, all parsed
// and run while the page was still painting: Lighthouse mobile had the
// t-shirt page at 48 with the main content showing at 8.5 s. Nothing they
// measure is lost by waiting -- gtag() and fbq() calls queue until the
// library arrives -- and the first tap, wheel or key press loads them at
// once, so a quote submitted seconds after landing is still tracked.
// ---------------------------------------------------------------------
function spAfterFirstPaint(fn) {
  var done = false;
  // Not 'scroll': pages fire scroll events on their own while loading
  // (layout shifts, the injected nav), which loaded both tags at 0.2 s in
  // testing. 'wheel' and 'touchstart' are the person scrolling.
  var EVENTS = ['pointerdown', 'keydown', 'touchstart', 'wheel'];
  function run() {
    if (done) return;
    done = true;
    EVENTS.forEach(function (e) { window.removeEventListener(e, run, true); });
    try { fn(); } catch (e) {}
  }
  EVENTS.forEach(function (e) { window.addEventListener(e, run, { capture: true, passive: true, once: true }); });
  function afterLoad() { setTimeout(run, 3000); }
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });
}

// ---------------------------------------------------------------------
// Google measurement (GA4 + Google Ads) bootstrap.
// Mirrors the inline Meta Pixel pattern on the HTML pages: pulls IDs from
// /gtag-config.js so rotation lives in one place. Runs immediately at
// module load (BEFORE DOMContentLoaded) so we capture the earliest
// page_view signal. Single entry point — every page that loads
// components.js automatically gets GA4 + Google Ads conversion tracking
// without per-file <head> edits.
//
// Files involved:
//   /gtag-config.js  → public IDs (G-… , AW-…)
//   /gtag.js         → SP_GTAG helper (event() + trackConversion())
//
// Skips itself if it's already booted (sp-gtag-config script exists), so
// safe even if a page also inlines the snippet in <head> for earlier firing.
// ---------------------------------------------------------------------
// ---------------------------------------------------------------------
// Consent Mode v2 (Quebec Law 25 / GDPR). Runs SYNCHRONOUSLY before the
// gtag boot below so Google receives "denied" defaults for all storage
// until the visitor accepts. If a prior choice is stored we apply it
// immediately. The banner UI + accept/reject lives in /consent.js (loaded
// at the bottom of this IIFE chain). (Added 2026-06-05 compliance pass.)
// ---------------------------------------------------------------------
(function consentModeDefaults() {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  var stored = null;
  try { stored = localStorage.getItem('sp_consent'); } catch (e) {}
  var granted = stored === 'granted';
  gtag('consent', 'default', {
    ad_storage:          granted ? 'granted' : 'denied',
    analytics_storage:   granted ? 'granted' : 'denied',
    ad_user_data:        granted ? 'granted' : 'denied',
    ad_personalization:  granted ? 'granted' : 'denied',
    functionality_storage: 'granted',
    security_storage:    'granted',
    wait_for_update: 500,
  });
  window.SP_CONSENT_STATE = stored || 'unset';
})();

// Load the consent banner UI + controller once per page.
(function loadConsentBanner() {
  if (document.getElementById('sp-consent-script')) return;
  var s = document.createElement('script');
  s.id = 'sp-consent-script';
  s.src = '/consent.js';
  s.defer = true;
  document.head.appendChild(s);
})();

(function loadGoogleMeasurement() {
  if (document.getElementById('sp-gtag-config')) return;
  // 1. Load the config first. It sets window.SP_GA4_MEASUREMENT_ID etc.
  var cfg = document.createElement('script');
  cfg.id = 'sp-gtag-config';
  cfg.src = '/gtag-config.js';
  cfg.onload = function () {
    if (!window.SP_GA4_MEASUREMENT_ID) return; // config malformed — bail
    // 2. Pull the gtag CDN -- once the page has painted (see
    //    spAfterFirstPaint). Everything gtag() is called with before then
    //    waits in window.dataLayer and is sent when the library arrives.
    spAfterFirstPaint(function () {
      var base = document.createElement('script');
      base.async = true;
      base.src = 'https://www.googletagmanager.com/gtag/js?id='
               + encodeURIComponent(window.SP_GA4_MEASUREMENT_ID);
      document.head.appendChild(base);
    });
    // 3. Load our SP_GTAG helper (initialises gtag('config') + exposes API).
    var helper = document.createElement('script');
    helper.src = '/gtag.js';
    document.head.appendChild(helper);
  };
  document.head.appendChild(cfg);
})();

// ---------------------------------------------------------------------
// Meta Pixel — sitewide bootstrap (added 2026-06-12).
// Previously the base Pixel was inlined on /quote + a handful of industry
// and guide pages only, so Meta never saw a PageView on the homepage or
// the catalog pages (window.fbq was undefined there) — blinding ad
// delivery to most of the funnel. This boots the standard base code on
// every page that loads components.js, mirroring the gtag bootstrap
// above, with the same Quebec Law 25 consent gating as the inline
// snippets: events are held (revoke) until the visitor accepts via the
// banner — consent.js then calls fbq('consent','grant').
// Pages that still inline the snippet in <head> are safe: fbq already
// exists by the time this runs, so it skips itself — one init and one
// PageView per page load, never two.
// ---------------------------------------------------------------------
(function loadMetaPixel() {
  if (window.fbq) return; // page already inlined the base snippet — skip
  var PIXEL_ID = '1198620955711122'; // SP_PIXEL — same ID as the /quote inline snippet
  // Meta's standard base code, split in two: the fbq() queue now, the
  // 115 KB fbevents.js once the page has painted (spAfterFirstPaint). Calls
  // made in between queue exactly as they do while the script downloads.
  !function(f,n){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[]}(window);
  spAfterFirstPaint(function () {
    var t = document.createElement('script'); t.async = true;
    t.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(t);
  });
  var granted = false;
  try { granted = localStorage.getItem('sp_consent') === 'granted'; } catch (e) {}
  try { window.fbq('consent', granted ? 'grant' : 'revoke'); } catch (e) {}
  window.fbq('init', PIXEL_ID);
  // PageView carries an eventID so the server-side copy below dedupes
  // against it once the visitor has accepted cookies.
  var pvId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('sp-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  window.fbq('track', 'PageView', {}, { eventID: pvId });
  window.SP_META_PV_ID = pvId;
})();

// ---------------------------------------------------------------------
// Meta server-side events (CAPI) — ALWAYS on, cookie-free before consent.
// (Added 2026-10-04 after the click diagnosis.)
//
// Why: the Law 25 banner revokes the browser Pixel until "Accept" is
// tapped, and ~90% of ad visitors never tap it. Events Manager was
// receiving ~80 PageViews/day against ~150+ ad clicks/day, PageView match
// quality 0.0/10, and Ads Manager showed 10–13% link-click → landing-page
// -view on EVERY ad. The Leads-objective ad sets were optimising on a
// sliver of real behaviour.
//
// What this does: every PageView / Contact (and the Lead in quote.js)
// is mirrored to our own /api/meta-capi with the SAME event_id the
// browser Pixel uses, so Meta dedupes to one event when both arrive.
//
// What leaves the browser BEFORE consent: event name, page URL, the
// fbclid Meta itself put on the ad click URL (sent as `fbc`), and the
// request's IP + user-agent (added server-side). NO cookies are set and
// NO _fbp/_fbc cookies are read until sp_consent === 'granted'; no
// email/phone/name ever goes without consent (see quote.js Lead).
// The fbclid is kept in sessionStorage for the tab's life only so a
// visitor who lands on / and then opens /quote still attributes.
// ---------------------------------------------------------------------
(function initMetaServerEvents() {
  var CAPI_ENDPOINT = '/api/meta-capi';

  function consented() {
    try { return localStorage.getItem('sp_consent') === 'granted'; } catch (e) { return false; }
  }
  function cookie(n) {
    var m = document.cookie.match('(?:^|; )' + n + '=([^;]+)');
    return m ? decodeURIComponent(m[1]) : undefined;
  }
  function newEventId() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : ('sp-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  }

  // fbc: Meta's click id. Prefer the _fbc cookie (only after consent),
  // else build it from ?fbclid= per Meta's spec: fb.1.<ms timestamp>.<fbclid>
  function fbcValue() {
    if (consented()) { var c = cookie('_fbc'); if (c) return c; }
    var fbclid = null;
    try { fbclid = new URLSearchParams(location.search).get('fbclid'); } catch (e) {}
    try {
      if (fbclid) sessionStorage.setItem('sp_fbc', 'fb.1.' + Date.now() + '.' + fbclid);
      return sessionStorage.getItem('sp_fbc') || undefined;
    } catch (e) {
      return fbclid ? ('fb.1.' + Date.now() + '.' + fbclid) : undefined;
    }
  }

  function send(eventName, eventId, customData, userData) {
    try {
      var ud = Object.assign({}, userData || {});
      var fbc = fbcValue(); if (fbc) ud.fbc = fbc;
      if (consented()) { var fbp = cookie('_fbp'); if (fbp) ud.fbp = fbp; }
      var body = JSON.stringify({
        event_name:       eventName,
        event_id:         eventId,
        event_time:       Math.floor(Date.now() / 1000),
        event_source_url: location.href,
        action_source:    'website',
        user_data:        ud,
        custom_data:      customData || {}
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(CAPI_ENDPOINT, new Blob([body], { type: 'application/json' }));
      } else {
        fetch(CAPI_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true })
          .catch(function () {});
      }
    } catch (e) { /* tracking must never break the page */ }
  }

  window.SP_META = { newEventId: newEventId, send: send, consented: consented, fbc: fbcValue };

  // Server-side PageView, same event_id as the browser Pixel's PageView.
  var pvId = window.SP_META_PV_ID || newEventId();
  window.SP_META_PV_ID = pvId;
  send('PageView', pvId);
})();

// ---------------------------------------------------------------------
// Google Ads click IDs + the one lead-conversion helper (2026-11-06).
//
// Why: consent defaults to denied (Law 25), and in that state the browser
// sends Google Ads nothing, so most ad-click leads never reached Ads. The
// fix is to keep the click ID ourselves and let the OS upload qualified
// leads and won orders to Google overnight (offline conversions).
//
// 1. CAPTURE. ?gclid= / ?gbraid= / ?wbraid= on the landing URL are kept
//    in localStorage 'sp_gads_click' for 90 days (Google's click window).
//    localStorage, not a cookie: nothing is sent anywhere by keeping it.
//    Falls back to Google's own _gcl_aw cookie, which exists only after
//    the visitor accepted cookies.
// 2. SEND. Every POST to the OS's /api/inbound gets an `ads` object
//    {gclid|gbraid|wbraid, click_at, ad_consent}. Done once, here, by
//    wrapping fetch, so no form can forget it. The OS stores it on the
//    request, the lead and the contact. ad_consent tells the OS whether
//    hashed email/phone may go with the upload (only when 'granted').
// 3. CONVERT. SP_LEAD.afterInbound(response, info) fires the Meta Lead
//    (Pixel + server, one event id) and the Google Ads conversion
//    (send_to AW-…/label, transaction_id = the OS request id) — unless
//    the OS answered spam === true. That is the only thing that
//    suppresses a conversion.
// ---------------------------------------------------------------------
(function initLeadTracking() {
  var KEY = 'sp_gads_click';
  var TTL = 90 * 864e5;
  var ID_RE = /^[A-Za-z0-9_-]{10,300}$/;
  var KINDS = ['gclid', 'gbraid', 'wbraid'];
  var CRM = 'https://singhsprint-crm.vercel.app';
  var INBOUND_RE = /^(?:https:\/\/singhsprint-crm\.vercel\.app)?\/api\/inbound\/?(?:[?#]|$)/;
  var memo = null; // used only when localStorage throws

  function stored() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = memo; }
    if (o && typeof o === 'object' && o.exp > Date.now()) return o;
    if (o) { try { localStorage.removeItem(KEY); } catch (e) {} memo = null; }
    return null;
  }

  function capture(search) {
    var p;
    try { p = new URLSearchParams(search); } catch (e) { return null; }
    var rec = {}, any = false;
    KINDS.forEach(function (k) { var v = p.get(k); if (v && ID_RE.test(v)) { rec[k] = v; any = true; } });
    if (!any) return null;
    rec.click_at = new Date().toISOString();
    rec.exp = Date.now() + TTL;
    memo = rec;
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
    return rec;
  }

  // _gcl_aw = GCL.<unix seconds>.<gclid>
  function fromCookie() {
    var m = document.cookie.match(/(?:^|; )_gcl_aw=([^;]+)/);
    if (!m) return null;
    var parts = decodeURIComponent(m[1]).split('.');
    if (parts.length < 3) return null;
    var g = parts.slice(2).join('.'), ts = Number(parts[1]) * 1000;
    if (!ID_RE.test(g) || !(ts > 0) || Date.now() - ts > TTL) return null;
    return { gclid: g, click_at: new Date(ts).toISOString() };
  }

  function consentState() {
    try { var s = localStorage.getItem('sp_consent'); return (s === 'granted' || s === 'denied') ? s : 'unset'; }
    catch (e) { return 'unset'; }
  }

  function clickIds() {
    var r = stored() || fromCookie();
    if (!r) return null;
    var out = {};
    KINDS.forEach(function (k) { if (r[k]) out[k] = r[k]; });
    out.click_at = r.click_at;
    out.ad_consent = consentState();
    return out;
  }

  // Adds `ads` to a JSON body string. Returns the body unchanged when there
  // is no click ID, the body is not a JSON object, or it already has `ads`.
  function withClickIds(body) {
    if (typeof body !== 'string') return body;
    var ids = clickIds();
    if (!ids) return body;
    try {
      var b = JSON.parse(body);
      if (!b || typeof b !== 'object' || Array.isArray(b) || b.ads) return body;
      b.ads = ids;
      return JSON.stringify(b);
    } catch (e) { return body; }
  }

  if (typeof window.fetch === 'function' && !window.fetch.__spAds) {
    var origFetch = window.fetch;
    var wrapped = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (init && INBOUND_RE.test(url) && String(init.method || 'GET').toUpperCase() === 'POST') {
          var nb = withClickIds(init.body);
          if (nb !== init.body) init = Object.assign({}, init, { body: nb });
        }
      } catch (e) { /* never block a form on tracking */ }
      return origFetch.call(window, input, init);
    };
    wrapped.__spAds = true;
    window.fetch = wrapped;
  }

  function newId() {
    return (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : ('lead-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  }

  function googleConversion(params, tries) {
    if (window.SP_GTAG && typeof window.SP_GTAG.trackConversion === 'function') {
      window.SP_GTAG.trackConversion('quote_submit', params);
    } else if ((tries || 0) < 20) {
      setTimeout(function () { googleConversion(params, (tries || 0) + 1); }, 250);
    }
  }

  // info: { inboundId, value, contentName, contentCategory, numItems, form,
  //         user: { email, phone, name } }
  function fire(info) {
    info = info || {};
    var id = info.inboundId ? String(info.inboundId) : newId();
    var value = (typeof info.value === 'number' && isFinite(info.value) && info.value > 0) ? info.value : undefined;
    var custom = { content_name: info.contentName || 'Quote Request', content_category: info.contentCategory || 'Print', currency: 'CAD' };
    if (value !== undefined) custom.value = value;
    if (info.numItems) custom.num_items = info.numItems;

    // Meta Lead: Pixel and server share one event id, so Meta counts one.
    try {
      if (typeof window.fbq === 'function') window.fbq('track', 'Lead', custom, { eventID: id });
      if (consentState() === 'granted') {
        var ck = function (n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]+)'); return m ? decodeURIComponent(m[1]) : undefined; };
        var u = info.user || {};
        var parts = String(u.name || '').trim().split(/\s+/).filter(Boolean);
        fetch(CRM + '/api/ads/capi/Lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            event_id: id,
            event_source_url: location.href,
            email: u.email || undefined,
            phone: u.phone || undefined,
            first_name: parts[0] || undefined,
            last_name: parts.length > 1 ? parts.slice(1).join(' ') : undefined,
            fbp: ck('_fbp'),
            fbc: ck('_fbc'),
            value: value,
            currency: 'CAD'
          })
        }).catch(function () {});
      } else if (window.SP_META && typeof window.SP_META.send === 'function') {
        window.SP_META.send('Lead', id, custom); // no email/phone/name without consent
      }
    } catch (e) { /* tracking never breaks the success state */ }

    // Google Ads conversion + GA4 quote_submit.
    try {
      var g = { currency: 'CAD', transaction_id: id };
      if (value !== undefined) g.value = value;
      if (info.contentName) g.product = info.contentName;
      if (info.contentCategory) g.service = info.contentCategory;
      if (info.numItems) g.num_items = info.numItems;
      if (info.form) g.form = info.form;
      googleConversion(g, 0);
    } catch (e) {}
    return id;
  }

  // The one gate: only spam === true from the OS suppresses a conversion.
  function afterInbound(resp, info) {
    if (resp && resp.spam === true) {
      try { console.info('[SP_LEAD] the OS flagged this submission as spam; no conversion sent'); } catch (e) {}
      return null;
    }
    return fire(Object.assign({}, info || {}, { inboundId: (resp && resp.id) || (info && info.inboundId) || null }));
  }

  capture(location.search);
  window.SP_LEAD = {
    clickIds: clickIds, withClickIds: withClickIds, capture: capture,
    fire: fire, afterInbound: afterInbound, INBOUND_RE: INBOUND_RE
  };
})();

// ---------------------------------------------------------------------
// Contact-click tracking — tel: / sms: / mailto:  (moved here 2026-07-26)
//
// This lived in /pixel.js, which turns out to be loaded by exactly two
// debug pages (debug-pixel.html + fr/debug-pixel.html) and nothing else —
// so the phone-click tracking added in May 2026 and the text/email
// tracking added in Jul 2026 have never fired on a real page view. Moved
// into components.js, which every page loads, so the signal actually
// reaches Meta.
//
// Rationale (unchanged): phone calls, "text us" taps and mailto: clicks
// are real contact intent that Meta cannot currently see, so the ad-set
// algorithm can't optimize toward call-likely visitors. `Contact` is a
// Meta standard event — semantically right for "user reached out
// directly" and it keeps the Lead signal pure for form-fills.
//
// Gating:
//   - tel: on touch devices only (a desktop click doesn't open a dialer,
//     so those would be noise). sms:/mailto: open a composer everywhere,
//     so no touch gate.
//   - Once per session per method, defensive against double-taps.
//   - Capture phase, so we fire before any stopPropagation can swallow
//     the click.
//
// Dedup: browser Pixel + server CAPI share one event_id, exactly as the
// quote-form Lead does in quote.js. The CAPI POST is consent-gated on
// sp_consent (Quebec Law 25) — the Pixel event itself is already held by
// fbq('consent','revoke') until the banner is accepted.
//
// Deliberately NOT routed through SP_GTAG.trackConversion(): that helper
// always fires the QUOTE Google Ads conversion label, so contact clicks
// would miscount as quote submissions. GA4 gets a plain engagement event
// instead. To make phone calls a real Google Ads conversion, add a
// separate conversion action + SP_GADS_PHONE_LABEL and fire it here.
// ---------------------------------------------------------------------
(function initContactClickTracking() {
  var CAPI_ENDPOINT = '/api/meta-capi';

  var isTouch = (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches)
              || ('ontouchstart' in window);

  function spCookie(n) {
    var m = document.cookie.match('(?:^|; )' + n + '=([^;]+)');
    return m ? decodeURIComponent(m[1]) : undefined;
  }

  function newEventId() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : ('contact-' + Date.now() + '-' + Math.random().toString(16).slice(2));
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="tel:"], a[href^="sms:"], a[href^="mailto:"]');
    if (!a) return;

    var href = a.getAttribute('href') || '';
    var method = /^tel:/i.test(href) ? 'phone'
               : /^sms:/i.test(href) ? 'text'
               : 'email';

    if (method === 'phone' && !isTouch) return; // desktop tel: click opens no dialer

    // Once-per-session guard per method — sessionStorage is scoped per tab.
    try {
      var guard = 'sp_' + method + '_click_fired';
      if (sessionStorage.getItem(guard) === '1') return;
      sessionStorage.setItem(guard, '1');
    } catch (err) { /* private mode / disabled storage - fail open */ }

    var target = href.replace(/^(tel:|sms:|mailto:)/i, '').split('?')[0];
    var label  = method === 'phone' ? 'Phone Click' : (method === 'text' ? 'Text Click' : 'Email Click');
    var category = method === 'phone' ? 'Phone' : (method === 'text' ? 'SMS' : 'Email');
    var eventId = newEventId();

    var customData = {
      content_name:   label,
      content_category: category,
      contact_method: method
    };

    // 1) Browser Pixel — with eventID so it dedupes against the server event.
    try {
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Contact', customData, { eventID: eventId });
      }
    } catch (err) { /* tracking must never break the handoff */ }

    // 2) Server CAPI — same event_id. Always sent (cookie-free before
    //    consent, see initMetaServerEvents). The tapped number / address is
    //    the SHOP's, not the visitor's, so it is deliberately NOT passed as
    //    ph/em — that was hashing our own phone as the user's identity.
    try {
      if (window.SP_META) window.SP_META.send('Contact', eventId, customData);
    } catch (err) { /* CAPI failures must never break the handoff */ }

    // 3) GA4 mirror — plain engagement event, no Google Ads conversion label.
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', method === 'phone' ? 'phone_call_click'
                           : method === 'text'  ? 'sms_click'
                           : 'email_click', {
          event_category: 'engagement',
          event_label: target,
          contact_method: method
        });
      }
    } catch (err) { /* tracking must never break the handoff */ }
  }, true); // capture phase
})();

// Inject /promo.js once per page so [data-promo] elements get the live copy
// from the CRM (https://singhsprint-crm.vercel.app/api/promo). Putting this
// here means every page that loads components.js automatically picks up the
// CRM-managed promo without having to edit each HTML file.
function loadPromoLoader() {
  if (document.getElementById('sp-promo-script')) return;
  var s = document.createElement('script');
  s.id = 'sp-promo-script';
  s.src = '/promo.js';
  s.defer = true;
  document.head.appendChild(s);
}

// ---------------------------------------------------------------------
// loadNav — site-wide two-row header.
//
// Layout: row 1 (identity + utility), row 2 (full nav).
//   Row 1: logo · search · cart pill (count) · phone · langToggle · Get a Quote
//   Row 2: T-Shirts ▾  Hoodies ▾  Polos & Apparel ▾  Workwear ▾  Bags ▾  Hats ▾  |  Portfolio  Inkwear  For Businesses  About
//
// Mobile (≤960px) collapses row 2 and most of row 1 into a hamburger
// that opens a full-height drawer. Promo strip stays campaign-aware
// (jealous-meme ad keeps its custom copy). langToggle still calls
// SP_LANG.toggleLang(). Cart count reads window.SinghsCart and
// refreshes on 'singhsCartChange' (dispatched from catalog cart writers).
// Search overlay typeaheads against /api/catalog?q=&limit=8.
// ---------------------------------------------------------------------
// ---------------------------------------------------------------------
// SP_CART_KEEP: the cart outlives the tab (2026-12-11)
//
// The cart is sessionStorage['singhsCart_v1'], which belongs to one tab:
// closing it, or opening the quote page in a new tab, gave an empty cart and
// the customer started over. Every page's cart code reads that key directly
// (catalog.js, quote.js, jerseys.js, offer-popup.js), so the key stays where
// it is and this keeps a copy beside it:
//   restore  a tab with NO cart key takes the kept copy, if it is under 7
//            days old. Runs when this file is evaluated, which is before the
//            deferred page scripts read the cart. A tab whose cart was
//            emptied by hand has the key (with no items) and takes nothing.
//   keep     whenever the tab's cart changes, the copy follows it, an empty
//            cart included.
//   sent     a cart that went to the shop (quote sent, or handed to checkout)
//            is marked by window.spCartSent(); the copy is dropped and that
//            same cart is not kept again, so it cannot come back in a new tab
//            a day after it was ordered. Change the cart and it is kept again.
// ---------------------------------------------------------------------
var SP_CART_KEEP = (function () {
  var CART = 'singhsCart_v1', KEEP = 'singhsCartKeep_v1', SENT = 'singhsCartSent_v1';
  var MAX_AGE_MS = 7 * 24 * 3600 * 1000;
  var last = null;
  // What the cart holds, not how it is written: the quote page re-saves a
  // cart with default fields filled in, and that is still the same cart.
  function sig(raw) {
    try {
      return (JSON.parse(raw).items || []).map(function (it) {
        return [it.product_id || '', it.color_id || '', it.qty || 0, it.design_path || '', (it.placements || []).join('+')].join(':');
      }).join('|');
    } catch (e) { return ''; }
  }
  function restore() {
    try {
      if (sessionStorage.getItem(CART) !== null) return false;
      var k = JSON.parse(localStorage.getItem(KEEP) || 'null');
      if (!k || typeof k.cart !== 'string' || !(Date.now() - (k.at || 0) < MAX_AGE_MS)) return false;
      var c = JSON.parse(k.cart);
      if (!c || !Array.isArray(c.items) || !c.items.length) return false;
      sessionStorage.setItem(CART, k.cart);
      return true;
    } catch (e) { return false; }
  }
  function keep() {
    try {
      var raw = sessionStorage.getItem(CART);
      if (raw === null || raw === last) return;
      last = raw;
      if (sessionStorage.getItem(SENT) !== null && sig(raw) === sessionStorage.getItem(SENT)) { localStorage.removeItem(KEEP); return; }
      localStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), cart: raw }));
    } catch (e) {}
  }
  function sent() {
    try {
      var raw = sessionStorage.getItem(CART);
      if (raw !== null) sessionStorage.setItem(SENT, sig(raw));
      localStorage.removeItem(KEEP);
      last = raw;
    } catch (e) {}
  }
  var restored = restore();
  // `last` stays null here on purpose: the first keep() copies whatever cart
  // this tab already has (one from before this code shipped, or from a
  // recovery link), not only carts that change after the page loads.
  try {
    window.addEventListener('singhsCartChange', keep);
    window.addEventListener('pagehide', keep);
    setInterval(keep, 1000);
    window.spCartSent = sent;
  } catch (e) {}
  return { restored: restored, keep: keep, sent: sent };
})();

function loadNav() {
  var el = document.getElementById('nav-placeholder');
  if (!el) return;

  // Path-based language detection — more reliable than <html lang="…">.
  var IS_FR = /^\/fr(\/|$)/.test(window.location.pathname);
  var BASE  = IS_FR ? '/fr' : '';
  function t(en, fr) { return IS_FR ? fr : en; }

  // Inject nav styles once. v2 namespace so any stale .navbar/.nav-links
  // CSS still in page-level <style> blocks doesn't collide.
  if (!document.getElementById('sp-nav-styles-v2')) {
    var s = document.createElement('style');
    s.id = 'sp-nav-styles-v2';
    s.textContent = [
      '.promo-bar{background:#e8ff3c;text-align:center;padding:10px 24px;font-weight:600;font-size:.9rem;color:#1a1a1a;line-height:1.4}',
      '.promo-bar a{text-decoration:underline;font-weight:700;color:#1a1a1a}',
      '.sp-nav{position:sticky;top:0;z-index:1000;background:rgba(255,255,255,.97);backdrop-filter:blur(12px);border-bottom:1px solid rgba(0,0,0,.06);font-family:inherit}',
      '.sp-nav *{box-sizing:border-box}',
      '.sp-row1{max-width:1240px;margin:0 auto;display:flex;align-items:center;gap:14px;padding:14px 24px}',
      '.sp-logo{display:inline-flex;align-items:center;text-decoration:none;flex-shrink:0}',
      '.sp-logo img{display:block;height:52px;width:auto}',
      '.sp-spacer{flex:1}',
      '.sp-search-wrap{position:relative;display:inline-block}',
      '.sp-search{display:flex;align-items:center;gap:8px;border:1px solid #e6e3d8;border-radius:22px;padding:6px 6px 6px 12px;min-width:280px;color:#1a1a1a;font-size:.85rem;background:#fff;transition:border-color .15s}',
      // Submit button — round, dark, sits inside the pill on the right.
      // Tap target for users who want to commit a search instead of
      // browsing the typeahead list. Bound to the same /catalog?q=…
      // navigation the Enter key triggers.
      '.sp-search-go{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;border:none;background:#1a1a1a;color:#fff;cursor:pointer;font-weight:700;font-size:.9rem;line-height:1;padding:0;margin-left:auto;flex-shrink:0;transition:transform .12s,background .12s}',
      '.sp-search-go:hover{background:#000;transform:translateX(2px)}',
      '.sp-search-go:active{transform:translateX(1px)}',
      '.sp-search-go svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}',
      // Prominent "See all results" CTA at the top of the typeahead panel.
      '.sp-search-allbtn{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#e8ff3c;color:#1a1a1a;border-radius:10px;padding:10px 14px;text-decoration:none;font-weight:700;font-size:.86rem;margin-bottom:6px;border:1px solid rgba(0,0,0,.08)}',
      '.sp-search-allbtn:hover{background:#dff531}',
      '.sp-search-allbtn .sp-search-allbtn__hint{font-size:.72rem;font-weight:500;color:#1a1a1a;opacity:.75}',
      '.sp-search:hover,.sp-search:focus-within{border-color:#1a1a1a}',
      '.sp-search svg{width:14px;height:14px;flex-shrink:0;color:#888}',
      '.sp-search input{border:none;outline:none;background:transparent;font-size:.86rem;flex:1;min-width:0;color:#1a1a1a;font-family:inherit;padding:4px 0}',
      '.sp-search input::placeholder{color:#999}',
      '.sp-search-panel{position:absolute;top:calc(100% + 6px);left:0;right:0;background:#fff;border:1px solid #ece9df;border-radius:14px;box-shadow:0 12px 28px rgba(0,0,0,.10);padding:8px;display:none;z-index:60;max-height:480px;overflow-y:auto;min-width:380px}',
      '.sp-search-panel.is-on{display:block}',
      '.sp-search-panel .sp-search-empty{padding:14px 12px;color:#999;font-size:.82rem;text-align:center}',
      '.sp-search-panel .sp-search-result{display:flex;gap:12px;align-items:center;padding:8px 10px;border:1px solid transparent;border-radius:8px;text-decoration:none;color:#1a1a1a}',
      '.sp-search-panel .sp-search-result:hover,.sp-search-panel .sp-search-result.is-active{background:#fafaf6}',
      '.sp-search-panel .sp-search-result.is-active{border-color:#1a1a1a}',
      '.sp-search-allbtn.is-active{outline:2px solid #1a1a1a;outline-offset:1px}',
      '.sp-search-panel .sp-search-dym{display:block;padding:6px 10px 10px;font-size:.84rem;color:#555;text-decoration:none;border-radius:8px}',
      '.sp-search-panel .sp-search-dym strong{color:#1a1a1a;text-decoration:underline}',
      '.sp-search-panel .sp-search-dym.is-active{background:#fafaf6}',
      '.sp-search-panel .sp-search-price{flex-shrink:0;font-size:.78rem;font-weight:600;color:#1a1a1a;white-space:nowrap}',
      '.sp-need{position:relative;display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid #ece9df;border-radius:10px;background:#fafaf6;text-align:left;overflow:hidden}',
      '.sp-need__h{font-size:.9rem;color:#1a1a1a}',
      '.sp-need textarea,.sp-need input[type=text]{width:100%;box-sizing:border-box;border:1px solid #d9d5c8;border-radius:8px;padding:9px 10px;font:inherit;font-size:16px;background:#fff;color:#1a1a1a}',
      '.sp-need textarea{resize:vertical;min-height:58px}',
      '.sp-need textarea:focus,.sp-need input[type=text]:focus{outline:none;border-color:#1a1a1a}',
      '.sp-need__row{display:flex;gap:8px}',
      '.sp-need__row input{flex:1;min-width:0}',
      '.sp-need button{align-self:flex-start;background:#1a1a1a;color:#fff;border:none;border-radius:8px;padding:9px 18px;font:inherit;font-weight:700;font-size:.86rem;cursor:pointer}',
      '.sp-need button:disabled{opacity:.6;cursor:default}',
      '.sp-need__msg{color:#b3261e;font-size:.8rem}',
      '.sp-need__ok{font-size:.88rem;color:#1a1a1a;line-height:1.5}',
      '@media (max-width:520px){.sp-need__row{flex-direction:column}}',
      '.sp-search-panel .sp-search-result+.sp-search-result{margin-top:2px}',
      '.sp-search-panel .sp-search-result img{width:44px;height:44px;object-fit:cover;border-radius:6px;background:#f3f1ea;flex-shrink:0}',
      '.sp-cart{position:relative;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border:1px solid #e6e3d8;border-radius:50%;color:#1a1a1a;text-decoration:none;background:#fff;transition:border-color .15s}',
      '.sp-cart:hover{border-color:#1a1a1a}',
      '.sp-cart svg{width:16px;height:16px}',
      '.sp-cart-count{position:absolute;top:-5px;right:-5px;background:#e8ff3c;color:#1a1a1a;font-size:.65rem;min-width:18px;height:18px;border-radius:9px;display:none;align-items:center;justify-content:center;padding:0 4px;font-weight:700;border:1.5px solid #1a1a1a}',
      '.sp-cart-count.is-on{display:flex}',
      // Account chip: same round-button style as .sp-cart, sits between
      // cart and phone in row 1. Links to /account/ which redirects to
      // /account/signin.html if no session — no per-page JS needed.
      // For business customers it morphs into a pill ("Account · Business"),
      // tinted with the lime accent — see updateAccountChip() below.
      '.sp-account{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border:1px solid #e6e3d8;border-radius:50%;color:#1a1a1a;text-decoration:none;background:#fff;transition:border-color .15s,background .15s,width .15s}',
      '.sp-account:hover{border-color:#1a1a1a}',
      '.sp-account svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
      '.sp-account.is-biz{width:auto;padding:0 12px 0 8px;border-radius:50px;background:#e8ff3c;border-color:#1a1a1a;gap:6px}',
      '.sp-account.is-biz .sp-account-label{display:inline-flex;align-items:center;font-size:.74rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#1a1a1a}',
      '.sp-account .sp-account-label{display:none}',
      '.sp-phone{font-size:.88rem;color:#1a1a1a;font-weight:600;text-decoration:none;padding:6px 8px;border-radius:50px;transition:background .15s;display:inline-flex;align-items:center;gap:6px;flex-shrink:0}',
      '.sp-phone:hover{background:#f4f2eb}',
      '.sp-email{font-size:.88rem;color:#1a1a1a;font-weight:600;text-decoration:none;padding:6px 8px;border-radius:50px;transition:background .15s;display:inline-flex;align-items:center;gap:6px;flex-shrink:0}',
      '.sp-email:hover{background:#f4f2eb}',
      '.sp-email svg{width:18px;height:18px}',
      '@media(max-width:1180px){',
        '.sp-email{padding:6px;border-radius:50%;width:38px;height:38px;justify-content:center;border:1px solid #e6e3d8}',
        '.sp-email span{display:none}',
      '}',
      '.sp-phone svg{display:none;width:18px;height:18px}',
      '#langToggle{padding:8px 14px;border-radius:50px;border:1.5px solid #ddd;background:#fff;font-size:.78rem;font-weight:700;cursor:pointer;letter-spacing:.06em;flex-shrink:0;color:#1a1a1a;transition:all .15s}',
      '#langToggle:hover{border-color:#1a1a1a}',
      '.sp-cta{background:#1a1a1a;color:#fff !important;font-size:.86rem;font-weight:600;padding:10px 18px;border-radius:50px;text-decoration:none;flex-shrink:0;transition:background .15s}',
      '.sp-cta:hover{background:#333}',
      '.sp-row2{max-width:1240px;margin:0 auto;display:flex;align-items:center;gap:16px;padding:0 24px 8px 24px;font-size:.88rem;color:#1a1a1a;flex-wrap:wrap}',
      // Secondary row: company / brand links. Lighter and smaller so the
      // product categories above read as the primary navigation.
      '.sp-row2--sub{padding-top:9px;padding-bottom:12px;border-top:1px solid #f0eee7;gap:20px;font-size:.81rem}',
      '.sp-row2--sub .sp-nav-item{color:#5a5a5a;font-weight:500}',
      '.sp-row2--sub .sp-nav-item:hover{color:#1a1a1a;opacity:1}',
      '.sp-row2--sub .sp-dropdown a{font-weight:400}',
      '.sp-nav-item{display:inline-flex;align-items:center;gap:3px;color:#1a1a1a;text-decoration:none;padding:6px 0;position:relative;font-weight:500}',
      '.sp-nav-item:hover{opacity:.7}',
      '.sp-nav-item.is-active::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:#1a1a1a}',
      '.sp-nav-item svg{opacity:.55}',
      '.sp-nav-divider{opacity:.3;margin:0 2px;user-select:none}',
      '.sp-nav-parent{position:relative}',
      '.sp-dropdown{position:absolute;top:100%;left:-14px;background:#fff;border:1px solid #ece9df;border-radius:0 0 12px 12px;padding:14px 16px;min-width:260px;display:none;z-index:50;box-shadow:0 12px 24px rgba(0,0,0,.08)}',
      '.sp-nav-parent:hover .sp-dropdown,.sp-nav-parent:focus-within .sp-dropdown{display:block}',
      '.sp-dropdown a{display:block;color:#1a1a1a;text-decoration:none;padding:6px 0;font-size:.86rem;font-weight:400}',
      '.sp-dropdown a:hover{text-decoration:underline}',
      '.sp-dropdown-foot{margin-top:10px;padding-top:10px;border-top:1px solid #f0eee7;display:flex;justify-content:flex-end}',
      '.sp-about{flex:none;margin-left:auto;padding-left:18px;border-left:1px solid #ece9df}',
      '.sp-dropdown--about{left:auto;right:-14px;min-width:560px;padding:18px 20px;display:none;' +
        'grid-template-columns:repeat(3,minmax(0,1fr));gap:0 30px;align-items:start}',
      '.sp-nav-parent:hover .sp-dropdown--about,.sp-nav-parent:focus-within .sp-dropdown--about{display:grid}',
      '.sp-about-col{min-width:0}',
      '.sp-about-head{display:block;font-weight:600;font-size:.88rem;color:#1a1a1a;padding:5px 0}',
      '.sp-about-sub{display:block;font-size:.82rem;color:#5a5a5a;padding:3px 0 3px 10px}',
      '.sp-about-sub:hover{color:#1a1a1a}',
      '.sp-dropdown-foot a{color:#1a1a1a;font-size:.78rem;font-weight:600;text-decoration:underline;padding:0}',
      '.sp-burger,.sp-mobile-quote{display:none}',
      '@media(max-width:960px){',
        '.sp-row1{padding:11px 14px;gap:10px}',
        '.sp-row2{display:none}',
        '.sp-search{display:none}',
        '.sp-phone{padding:6px;border-radius:50%;width:38px;height:38px;justify-content:center;border:1px solid #e6e3d8}',
        '.sp-phone svg{display:block}',
        '.sp-phone span{display:none}',
        '.sp-email{display:none}',
        '#langToggle{display:none}',
        '.sp-cta{display:none}',
        '.sp-burger{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;color:#1a1a1a;border:1px solid #e6e3d8;background:#fff;border-radius:50%;cursor:pointer;flex-shrink:0}',
        '.sp-burger svg{width:20px;height:20px}',
        // 2026-05-24 — adds explicit cursor:pointer, tap-highlight, and
        // touch-action:manipulation. iOS Safari was reportedly ignoring
        // taps on this pill on at least one user device; the symptom is
        // "tap registers but no navigation". The likely culprit is a
        // touch-action interaction with the sticky parent header — making
        // touch-action explicit and giving the tap a visible feedback
        // colour both confirms-to-user-and-engine that the tap fired.
        // position:relative + z-index:5 also lifts it above any quirky
        // sibling that might be sitting at the same stacking layer.
        '.sp-mobile-quote{display:inline-flex;align-items:center;justify-content:center;background:#1a1a1a;color:#fff !important;font-size:.78rem;font-weight:600;padding:8px 14px;border-radius:50px;text-decoration:none;flex-shrink:0;cursor:pointer;-webkit-tap-highlight-color:rgba(255,255,255,.2);touch-action:manipulation;position:relative;z-index:5}',
        '.sp-logo img{height:36px}',
        '.sp-spacer{display:none}',
        '.sp-logo{flex:1;justify-content:center}',
      '}',
      '.sp-drawer{position:fixed;inset:0;background:#fff;z-index:1100;display:none;overflow-y:auto}',
      '.sp-drawer.is-open{display:block}',
      '.sp-drawer-head{display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid #f0eee7;gap:10px}',
      '.sp-drawer-close{width:38px;height:38px;display:inline-flex;align-items:center;justify-content:center;border:1px solid #e6e3d8;background:#fff;color:#1a1a1a;cursor:pointer;border-radius:50%}',
      '.sp-drawer-close svg{width:20px;height:20px}',
      '.sp-drawer-body{padding:18px 18px 28px 18px;color:#1a1a1a}',
      '.sp-drawer .sp-search{display:flex;margin-bottom:18px;width:100%;min-width:0}',
      '.sp-drawer-section{font-size:.66rem;letter-spacing:.14em;color:#999;font-weight:600;margin:18px 0 4px 0;text-transform:uppercase}',
      '.sp-drawer-section:first-child{margin-top:0}',
      '.sp-drawer-link{display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #f3f1ea;font-size:.95rem;color:#1a1a1a;text-decoration:none;font-weight:500}',
      '.sp-drawer-link svg{width:14px;height:14px;color:#aaa}',
      '.sp-drawer-foot{margin-top:22px;padding-top:14px;border-top:1px solid #f0eee7}',
      '.sp-drawer-foot .row{display:flex;gap:10px;align-items:center;margin-top:14px}',
      '.sp-drawer-foot .row #langToggle{display:inline-block}',
      '.sp-drawer-foot .row .sp-cta{display:inline-flex;flex:1;justify-content:center}',
      // Mobile-only horizontal category strip — sits between row 1 and
      // the page content on small screens. Single-tap entry to the six
      // top categories without needing to open the drawer. Hidden on
      // desktop (row 2 covers it there).
      // Compact mobile category strip — horizontal pills with the icon
      // in a small white circle on the left and the label inline on the
      // right. Total height ~58 px so the hero video stays close to
      // above-the-fold on standard iPhone heights.
      '.sp-mobile-cats{display:none;background:#fff;border-bottom:1px solid #f0eee7;padding:8px 10px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;gap:8px;scrollbar-width:none}',
      '.sp-mobile-cats::-webkit-scrollbar{display:none}',
      '@media(max-width:960px){.sp-mobile-cats{display:flex}}',
      '.sp-mobile-cat{flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;background:#fafaf6;border:1px solid #ece9df;border-radius:999px;text-decoration:none;color:#1a1a1a;font-size:.78rem;font-weight:600;line-height:1;scroll-snap-align:start}',
      '.sp-mobile-cat:active{background:#f0eee7}',
      '.sp-mobile-cat svg{width:22px;height:22px;flex-shrink:0;padding:4px;background:#fff;border-radius:50%;border:1px solid #ece9df;box-sizing:content-box}',
      // Tighter promo bar on phones — was wrapping to two lines on
      // standard iPhone widths and chewing 25-30 px above the fold.
      '@media(max-width:500px){.promo-bar{padding:7px 12px;font-size:.74rem;line-height:1.35}}',
      '@media(max-width:380px){.promo-bar{padding:6px 10px;font-size:.7rem}}'
    ].join('');
    document.head.appendChild(s);
  }

  // ----- Promo bar (campaign-aware) -----
  var promoHTML;
  try {
    var params = new URLSearchParams(window.location.search);
    var campaign = (params.get('utm_campaign') || '').toLowerCase();
    var content  = (params.get('utm_content')  || '').toLowerCase();
    var isJealousCampaign =
      campaign.indexOf('jealous')   >= 0 ||
      content.indexOf('jealous')    >= 0 ||
      campaign.indexOf('bulk_tees') >= 0;
    if (isJealousCampaign) {
      promoHTML = '<div class="promo-bar" data-promo="jealous">'
        + '<span>50 custom tees from <strong>$13.95 each</strong> &middot; quote back in 15 minutes during business hours.</span> '
        + '<a href="' + BASE + '/quote">' + t('Get your quote', 'Demander une soumission') + '</a>'
        + '</div>';
    } else {
      promoHTML = '<div class="promo-bar" data-tote-bar role="button" tabindex="0" style="cursor:pointer">'
        + '<span data-i18n="promo" data-promo="short">FREE TOTE with your first order. Get your code.</span> '
        + '<a href="' + BASE + '/quote" data-i18n="promo.link.code">Get your code</a>'
        + '</div>';
    }
  } catch (err) {
    promoHTML = '<div class="promo-bar" data-tote-bar role="button" tabindex="0" style="cursor:pointer">'
      + '<span data-i18n="promo" data-promo="short">FREE TOTE with your first order. Get your code.</span> '
      + '<a href="' + BASE + '/quote" data-i18n="promo.link.code">Get your code</a>'
      + '</div>';
  }

  // Category dropdowns — sub-counts in comments come from the live /api/catalog
  // facet probe so any future editor knows what they're working with.
  var CATS = [
    // Popular leads the row. It is the only item here that is not a category:
    // /popular is the measured most-ordered list, and it is first because a
    // stranger with no idea what blank they want needs somewhere to start
    // that is not a 4,600-product grid.
    {
      en: 'Popular', fr: 'Populaires', i18n: 'pop.nav',
      href: BASE + '/popular',
      subs: [],
    },
    // 2026-06-10 catalog re-tag: the whole catalog was reclassified into a
    // corrected `category` taxonomy (gpt-4o-mini backfill; ~1,520 'other' rows
    // resolved, ~1,000 jackets surfaced). These ?type= values now resolve
    // against catalog_public.category_effective in /api/catalog, so each link
    // returns real, filterable results instead of mostly-empty garment_type.
    {
      en: 'T-Shirts', fr: 'T-shirts', i18n: 'nav.tshirts',
      href: BASE + '/catalog?type=tshirt',
      subs: [
        { en: 'All t-shirts',        fr: 'Tous les t-shirts',   href: BASE + '/catalog?type=tshirt' },
        { en: 'Long sleeve',         fr: 'Manches longues',     href: BASE + '/catalog?type=longsleeve' },
        { en: 'Tank tops',           fr: 'Camisoles',           href: BASE + '/catalog?type=tank' },
        { en: 'Performance / tech',  fr: 'Performance',         href: BASE + '/catalog?type=performance_shirt' },
        { en: 'Made in Canada',      fr: 'Fabriqué au Canada',  href: BASE + '/catalog?type=tshirt&canadian=1' }
      ]
    },
    {
      en: 'Hoodies & Sweatshirts', fr: 'Hoodies et pulls', i18n: 'nav.hoodies',
      href: BASE + '/catalog?type=hoodie',
      subs: [
        { en: 'Hoodies',             fr: 'Hoodies',             href: BASE + '/catalog?type=hoodie' },
        { en: 'Crewneck sweatshirts',fr: 'Pulls col rond',      href: BASE + '/catalog?type=crewneck' },
        { en: 'Quarter-zips',        fr: 'Quarts de zip',       href: BASE + '/catalog?type=quarter_zip' },
        { en: 'Sweaters',            fr: 'Pulls',               href: BASE + '/catalog?type=sweater' },
        { en: 'Cardigans',           fr: 'Cardigans',           href: BASE + '/catalog?type=cardigan' }
      ]
    },
    {
      // Polos only — no sub-categories, so this renders as a plain link
      // straight to the polo catalog (the button-up/woven_shirt filter had
      // no products, so it was removed).
      en: 'Polos', fr: 'Polos', i18n: 'nav.polos',
      href: BASE + '/catalog?type=polo'
    },
    {
      en: 'Jackets', fr: 'Vestes', i18n: 'nav.jackets',
      href: BASE + '/catalog?type=jacket',
      subs: [
        { en: 'All jackets',         fr: 'Toutes les vestes',   href: BASE + '/catalog?type=jacket' },
        { en: 'Vests',               fr: 'Gilets',              href: BASE + '/catalog?type=vest' }
        // "Canadian-made" jackets removed 2026-11-11: no Canadian-made jacket
        // is in the catalogue (Jerico makes none), so it opened "No matches".
      ]
    },
    {
      en: 'Bottoms', fr: 'Bas', i18n: 'nav.bottoms',
      href: BASE + '/catalog?type=bottoms',
      subs: [
        { en: 'Joggers',             fr: 'Joggers',             href: BASE + '/catalog?type=joggers' },
        { en: 'Sweatpants',          fr: 'Pantalons de jogging',href: BASE + '/catalog?type=sweatpants' },
        { en: 'Shorts',              fr: 'Shorts',              href: BASE + '/catalog?type=shorts' },
        { en: 'Pants',               fr: 'Pantalons',           href: BASE + '/catalog?type=pants' },
        { en: 'Leggings',            fr: 'Leggings',            href: BASE + '/catalog?type=leggings' }
      ]
    },
    {
      en: 'Workwear', fr: 'Vêtements de travail', i18n: 'nav.workwear',
      href: BASE + '/catalog?type=workwear',
      subs: [
        { en: 'Hi-vis & CSA',        fr: 'Haute visibilité / CSA', href: BASE + '/catalog?csa=1' },
        { en: 'Coveralls',           fr: 'Combinaisons',        href: BASE + '/catalog?type=coverall' },
        { en: 'Scrubs',              fr: 'Uniformes médicaux',  href: BASE + '/catalog?type=scrubs' },
        { en: 'Aprons',              fr: 'Tabliers',            href: BASE + '/catalog?type=apron' }
      ]
    },
    {
      // Youth / Kids (2026-08-01). This one is NOT a ?type= filter: youth is
      // a gender facet that cuts across every category (673 products - 127
      // tees, 99 jerseys, 86 hoodies, 62 shorts, ...), so the links stack
      // ?gender=youth with an optional ?type=. Bodysuits and bibs are real
      // categories, added in the same pass, and need no gender qualifier
      // since every one of them is an infant garment already.
      // NOT i18n 'nav.youth' — that key already belongs to the Youth
      // Initiative community programme (see the secondary nav and
      // /youth-initiative). Reusing it rendered this catalog tab as
      // "Youth Initiative", sitting two links away from the real one.
      en: 'Youth', fr: 'Enfants', i18n: 'nav.youthbaby',
      href: BASE + '/catalog?gender=youth',
      subs: [
        { en: 'All youth & kids',    fr: 'Tout pour enfants',   href: BASE + '/catalog?gender=youth' },
        { en: 'Youth t-shirts',      fr: 'T-shirts enfants',    href: BASE + '/catalog?gender=youth&type=tshirt' },
        { en: 'Youth hoodies',       fr: 'Hoodies enfants',     href: BASE + '/catalog?gender=youth&type=hoodie' },
        // No youth-jerseys entry: team jerseys are their own destination
        // (/jerseys, with its own sizing, sport filters and pricing engine).
        // A ?type=jersey catalog link priced them as tees and skipped all of
        // that, so jerseys stay under the Jerseys tab, youth included.
        { en: 'Baby onesies',        fr: 'Cache-couches bébé',  href: BASE + '/catalog?type=bodysuit' },
        { en: 'Baby bibs',           fr: 'Bavoirs bébé',        href: BASE + '/catalog?type=bib' }
      ]
    },
    {
      en: 'Accessories', fr: 'Accessoires', i18n: 'nav.accessories',
      href: BASE + '/catalog?type=accessories',
      subs: [
        { en: 'Hats & caps',         fr: 'Chapeaux',            href: BASE + '/catalog?type=hat' },
        { en: 'Beanies & toques',    fr: 'Tuques',              href: BASE + '/catalog?type=beanie' },
        { en: 'Visors',              fr: 'Visières',            href: BASE + '/catalog?type=visor' },
        { en: 'Bags & backpacks',    fr: 'Sacs',                href: BASE + '/catalog?type=bag' }
        // Scarves / gloves / socks / blankets & towels removed 2026-08-01.
        // We do not decorate them, and the Algolia sync already marks
        // socks, gloves, towels and scarves printable:false — so those links
        // pointed at views the storefront's default filter renders empty.
      ]
    },
    {
      // Sports Jerseys is its own destination (the /jerseys hub), not a
      // catalog garment_type filter. The subs deep-link the hub to each
      // sport via ?sport=. Only the sports our catalog can actually source
      // are listed (hockey/soccer/basketball/baseball best stocked;
      // football/volleyball thinner but present). The hub reads the jersey
      // classification layer via /api/catalog?sport=.
      en: 'Jerseys', fr: 'Maillots', i18n: 'nav.jerseys',
      href: BASE + '/jerseys',
      subs: [
        { en: 'Hockey',     fr: 'Hockey',     i18n: 'nav.jerseys.hockey',     href: BASE + '/jerseys?sport=hockey' },
        { en: 'Soccer',     fr: 'Soccer',     i18n: 'nav.jerseys.soccer',     href: BASE + '/jerseys?sport=soccer' },
        { en: 'Basketball', fr: 'Basketball', i18n: 'nav.jerseys.basketball', href: BASE + '/jerseys?sport=basketball' },
        { en: 'Baseball',   fr: 'Baseball',   i18n: 'nav.jerseys.baseball',   href: BASE + '/jerseys?sport=baseball' },
        { en: 'Football',   fr: 'Football',   i18n: 'nav.jerseys.football',   href: BASE + '/jerseys?sport=football' },
        { en: 'Volleyball', fr: 'Volleyball', i18n: 'nav.jerseys.volleyball', href: BASE + '/jerseys?sport=volleyball' }
      ]
    },
    {
      // 2026-10-27 — Client gift boxes, its own destination like Jerseys.
      // Landing at /gifts, builder at /gifts/build (self-serve or "have us
      // build it"), buyer status at /gifts/order. All on this site, inside
      // this nav; they call the CRM's /api/gifts/* (CORS-open). Only the
      // recipient's private size link lives on order.singhsprint.com.
      en: 'Gift boxes', fr: 'Boîtes-cadeaux', i18n: 'nav.gifts',
      href: BASE + '/gifts',
      subs: [
        { en: 'How it works',        fr: 'Comment ça marche',     i18n: 'nav.gifts.how',       href: BASE + '/gifts#how' },
        { en: 'Build your box',      fr: 'Composez votre boîte',  i18n: 'nav.gifts.build',     href: BASE + '/gifts/build' },
        { en: 'Have us build it',    fr: 'On s\'en occupe',       i18n: 'nav.gifts.concierge', href: BASE + '/gifts/build?path=concierge' },
        { en: 'Starter · from $80',  fr: 'Essentiel · dès 80 $',  i18n: 'nav.gifts.starter',   href: BASE + '/gifts/build?tier=starter' },
        { en: 'Signature · from $165', fr: 'Signature · dès 165 $', i18n: 'nav.gifts.signature', href: BASE + '/gifts/build?tier=signature' },
        { en: 'Premium · from $195', fr: 'Premium · dès 195 $',   i18n: 'nav.gifts.premium',   href: BASE + '/gifts/build?tier=premium' }
      ]
    }
    ,
    {
      // 2026-11-11 — Made in Canada, back as its own tab. The 2026-09-17
      // "Canadian" item meant one supplier (since delisted); this one is the
      // catalog's Made in Canada filter, which reads each product's own flag
      // (Jerico today, 45 styles). Subs are only the categories that have
      // Canadian-made styles (measured on the index, 2026-11-11): tees 19,
      // hoodies 8, crewnecks 6, long sleeves 5, tanks 3, polos 2,
      // sweatpants 2, youth 7. A sub with nothing behind it is a dead end.
      en: 'Made in Canada', fr: 'Fabriqué au Canada', i18n: 'nav.madeincanada',
      href: BASE + '/catalog?canadian=1',
      subs: [
        { en: 'All Made in Canada',  fr: 'Tout le fabriqué au Canada', href: BASE + '/catalog?canadian=1' },
        { en: 'T-shirts',            fr: 'T-shirts',            href: BASE + '/catalog?canadian=1&type=tshirt' },
        { en: 'Hoodies',             fr: 'Hoodies',             href: BASE + '/catalog?canadian=1&type=hoodie' },
        { en: 'Crewnecks',           fr: 'Pulls col rond',      href: BASE + '/catalog?canadian=1&type=crewneck' },
        { en: 'Long sleeves',        fr: 'Manches longues',     href: BASE + '/catalog?canadian=1&type=longsleeve' },
        { en: 'Polos',               fr: 'Polos',               href: BASE + '/catalog?canadian=1&type=polo' },
        { en: 'Tank tops',           fr: 'Camisoles',           href: BASE + '/catalog?canadian=1&type=tank' },
        { en: 'Sweatpants',          fr: 'Pantalons de jogging',href: BASE + '/catalog?canadian=1&type=sweatpants' },
        { en: 'Youth & kids',        fr: 'Enfants',             href: BASE + '/catalog?canadian=1&gender=youth' }
      ]
    }
  ];

  // EDITORIAL, right-rail nav items.
  // Ordering rationale (2026-05-19):
  //   1. For Businesses, highest-LTV customer path, gets the leftmost
  //      eyeball position. Brackets the rail with the two ends of the
  //      funnel: "For Businesses" on the left, "Get a Quote" CTA on
  //      the right.
  //   2. About, surfaced second because the "who are you" question is
  //      the single most common follow-up to "this looks interesting"
  //      and we'd rather customers find the brand story in one click
  //      than 4 clicks deep.
  //   3. Portfolio, social proof / past work, third trust signal.
  //   4. Inkwear + Youth Initiative, niche programs that build the
  //      brand but aren't the primary sale, last in order.
  var EDITORIAL = [
    {
      // For Businesses is a parent, hovering it reveals the 5 industry
      // vertical landing pages under /industries/* plus a link back to
      // the parent /businesses overview.
      en: 'For Businesses', fr: 'Entreprises',
      i18n: 'nav.businesses', href: BASE + '/businesses',
      subs: [
        { en: 'Construction & trades',   fr: 'Construction & métiers',     href: BASE + '/industries/construction-workwear' },
        { en: 'Restaurant & hospitality',fr: 'Restauration & hôtellerie',  href: BASE + '/industries/restaurant-hospitality-uniforms' },
        { en: 'Corporate & tech swag',   fr: 'Entreprise & tech swag',     href: BASE + '/industries/corporate-tech-swag' },
        { en: 'Client gift boxes',       fr: 'Boîtes-cadeaux clients',     href: BASE + '/gifts' },
        { en: 'Charity & events',        fr: 'Caritatif & événements',     href: BASE + '/industries/charity-events-fundraisers' },
        { en: 'Schools & sports',        fr: 'Écoles & équipes sportives', href: BASE + '/industries/schools-sports-teams' }
      ]
    },
    // Services — Priority-1 SEO money pages. Each is a dedicated local
    // landing page targeting one high-intent service keyword cluster
    // (custom t-shirts / hoodies / embroidery / DTF / DTG / screen print /
    // hats / bulk). Parent links to the t-shirts page; subs deep-link each.
    {
      en: 'Services', fr: 'Services', i18n: 'nav.services',
      href: BASE + '/custom-t-shirts-montreal',
      subs: [
        { en: 'Custom T-Shirts',  fr: 'T-shirts personnalisés',    href: BASE + '/custom-t-shirts-montreal' },
        { en: 'Custom Hoodies',   fr: 'Hoodies personnalisés',     href: BASE + '/custom-hoodies-montreal' },
        { en: 'Embroidery',       fr: 'Broderie',                  href: BASE + '/embroidery-montreal' },
        { en: 'DTF Printing',     fr: 'Impression DTF',            href: BASE + '/dtf-printing-montreal' },
        { en: 'DTG Printing',     fr: 'Impression DTG',            href: BASE + '/dtg-printing-montreal' },
        // 2026-07-30 — screen printing removed from the services menu: we do not
        // offer it. The landing pages are 301'd to DTF in vercel.json so the SEO
        // equity is kept rather than thrown away. Guide + product-page mentions
        // are a separate pass.
        { en: 'Hats & Caps',      fr: 'Chapeaux et casquettes',    href: BASE + '/custom-hats-caps-montreal' }
        // 2026-10-07 — Bulk Apparel removed: page retired, 301 to /businesses.
      ]
    },
    // 2026-05-25 — Drops added to the editorial rail so customers
    // who landed for B2B quoting discover the DTC drops line. Placed
    // second in the rail (right after For Businesses) for prominence
    // — Drops is a new revenue channel and deserves the eyeball-
    // grabbing position, not buried after the niche programs.
    { en: 'Drops',     fr: 'Drops',     i18n: 'nav.drops',     href: BASE + '/shop' },
    // Gift boxes moved to the top category row (next to Jerseys), 2026-10-27.
    // SEO guides hub — grows weekly via the scheduled "draft a guide" task.
    { en: 'Guides',    fr: 'Guides',    i18n: 'nav.guides',    href: BASE + '/guides/' },
    { en: 'About',     fr: 'À propos',  i18n: 'nav.about',     href: BASE + '/about' },
    { en: 'Portfolio', fr: 'Portfolio', i18n: 'nav.portfolio', href: BASE + '/portfolio' },
    { en: 'Inkwear',   fr: 'Inkwear',   i18n: 'nav.inkwear',   href: BASE + '/inkwear' },
    { en: 'Youth Initiative', fr: 'Initiative Jeunesse', i18n: 'nav.youth', href: BASE + '/youth-initiative' }
  ];

  var ICON = {
    search:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    bag:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1.5 13a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8L6 7Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>',
    mail:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    burger:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    close:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    chevD:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><path d="m6 9 6 6 6-6"/></svg>',
    chevR:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="m9 6 6 6-6 6"/></svg>',
    phone:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    // Garment-category icons for the mobile horizontal strip. Line-art
    // 24×24, stroke=currentColor so they inherit the card's ink color.
    tshirt:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6 8 3h8l4 3-3 3-1-1v13H8V8L7 9 4 6z"/></svg>',
    hoodie:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8 8 5l1 2c.7 1 1.8 1.5 3 1.5s2.3-.5 3-1.5l1-2 4 3-3 4v9H7v-9L4 8z"/><path d="M10 7c0 1 .9 2 2 2s2-1 2-2"/></svg>',
    polo:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6 8 3l2 2 2 1 2-1 2-2 4 3-3 3-1-1v13H8V8L7 9 4 6z"/><path d="M12 6v4"/></svg>',
    workwear:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h4l3 4 3-4h4v15H5z"/><path d="M9 10v9M15 10v9"/></svg>',
    bagicon:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    hat:       '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17c0-5 3.5-9 8-9s8 4 8 9"/><path d="M2 17h20"/></svg>',
    // Sports jersey — sleeveless/short-sleeve athletic top with a number.
    jersey:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4 5 6 3 9l2.5 2L7 9v11h10V9l1.5 2L21 9l-2-3-3-2-1.5 2c-.9.9-2 1.4-2.5 1.4S9.4 6.9 8.5 6L8 4z"/><path d="M11 13h2"/></svg>',
    grid:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    // Same line weight as the rest of the set, drawn open rather than filled
    // so it reads as a mark, not a rating.
    maple:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l1.7 3.3 2-1-.6 4.5 2.6-2.4.7 1.7 2.6-.5-.9 2.8 1.2.7-4.6 3.8.6 1.6-4.6-.7"/><path d="M12 2.5l-1.7 3.3-2-1 .6 4.5-2.6-2.4-.7 1.7-2.6-.5.9 2.8-1.2.7 4.6 3.8-.6 1.6 4.6-.7"/><path d="M12 15.9V21.5"/></svg>',
    star:      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85z"/></svg>'
  };

  var path = window.location.pathname.replace(/\/+$/, '');
  function isActive(href) {
    var p = href.split('?')[0].replace(/\/+$/, '');
    if (!p || p === BASE) return path === BASE || path === BASE + '/';
    return path === p || path.indexOf(p + '/') === 0;
  }

  function dropdownHtml(cat) {
    var items = cat.subs.map(function (sub) {
      return '<a href="' + sub.href + '">' + t(sub.en, sub.fr) + '</a>';
    }).join('');
    return '<div class="sp-dropdown">' + items
      + '<div class="sp-dropdown-foot"><a href="' + cat.href + '">'
      + t('Browse all', 'Tout voir') + ' &rarr;</a></div></div>';
  }

  var row2Cats = CATS.map(function (c) {
    var active = isActive(c.href) ? ' is-active' : '';
    // Items with sub-links render a hover dropdown + chevron; items without
    // (e.g. Polos, which has no meaningful sub-categories) are a plain link.
    if (!c.subs || !c.subs.length) {
      return '<a class="sp-nav-item' + active + '" href="' + c.href + '" data-i18n="' + c.i18n + '">'
        + t(c.en, c.fr) + '</a>';
    }
    return '<span class="sp-nav-parent">'
      + '<a class="sp-nav-item' + active + '" href="' + c.href + '" data-i18n="' + c.i18n + '">'
      + t(c.en, c.fr) + ICON.chevD + '</a>'
      + dropdownHtml(c) + '</span>';
  }).join('');
  // Editorial items support an optional subs[] array — when present we
  // render them with the same dropdown pattern as the product CATS so a
  // single hover reveals the industry verticals under "For Businesses".
  // ---- "About" mega-menu -------------------------------------------------
  // The eight editorial links used to sit in their own 55px row under the
  // category nav. They are now one item in the top row. Children of the two
  // parents (For Businesses, Services) are listed inline rather than nested
  // behind a second hover, because a hover-inside-a-hover is a maze and
  // because those service pages are the SEO landing pages -- they need to
  // keep their internal links from every page of the site.
  var aboutMenu = (function () {
    // Three deliberate columns, not an auto grid: the two parents each take a
    // column with their children under them, and the six standalone links
    // share the third. An auto grid sized every row to the tallest cell and
    // left half the panel empty.
    function col(l) {
      var head = '<a class="sp-about-head" href="' + l.href + '" data-i18n="' + l.i18n + '">'
               + t(l.en, l.fr) + '</a>';
      var kids = (l.subs || []).map(function (sub) {
        return '<a class="sp-about-sub" href="' + sub.href + '">' + t(sub.en, sub.fr) + '</a>';
      }).join('');
      return head + kids;
    }
    var parents  = EDITORIAL.filter(function (l) { return l.subs && l.subs.length; });
    var singles  = EDITORIAL.filter(function (l) { return !l.subs || !l.subs.length; });
    var cols = parents.map(function (l) { return '<div class="sp-about-col">' + col(l) + '</div>'; }).join('')
      + '<div class="sp-about-col">'
      + singles.map(function (l) {
          return '<a class="sp-about-head" href="' + l.href + '" data-i18n="' + l.i18n + '">'
               + t(l.en, l.fr) + '</a>';
        }).join('')
      + '</div>';
    return '<span class="sp-nav-parent sp-about">'
      + '<a class="sp-nav-item" href="' + BASE + '/about" aria-haspopup="true">'
      + t('About', '\u00c0 propos') + ICON.chevD + '</a>'
      + '<div class="sp-dropdown sp-dropdown--about">' + cols + '</div>'
      + '</span>';
  })();

  var row2Edit = EDITORIAL.map(function (l) {
    var active = isActive(l.href) ? ' is-active' : '';
    if (l.subs && l.subs.length) {
      return '<span class="sp-nav-parent">'
        + '<a class="sp-nav-item' + active + '" href="' + l.href + '" data-i18n="' + l.i18n + '">'
        + t(l.en, l.fr) + ICON.chevD + '</a>'
        + dropdownHtml(l) + '</span>';
    }
    return '<a class="sp-nav-item' + active + '" href="' + l.href + '" data-i18n="' + l.i18n + '">' + t(l.en, l.fr) + '</a>';
  }).join('');
  var drawerCats = CATS.map(function (c) {
    return '<a href="' + c.href + '" class="sp-drawer-link" data-i18n="' + c.i18n + '">' + t(c.en, c.fr) + ICON.chevR + '</a>';
  }).join('');
  // In the drawer, items with subs render the parent + an indented list
  // of children so mobile users see the industry verticals inline (no
  // hover state to rely on).
  var drawerEdit = EDITORIAL.map(function (l) {
    var head = '<a href="' + l.href + '" class="sp-drawer-link" data-i18n="' + l.i18n + '">' + t(l.en, l.fr) + (l.subs && l.subs.length ? ICON.chevR : '') + '</a>';
    if (!l.subs || !l.subs.length) return head;
    var children = l.subs.map(function (sub) {
      return '<a href="' + sub.href + '" class="sp-drawer-link" style="padding-left:14px;font-weight:400;color:#444;font-size:.88rem">' + t(sub.en, sub.fr) + '</a>';
    }).join('');
    return head + children;
  }).join('');

  var searchPlaceholder = t('Search 4,600 blanks', 'Chercher parmi 4 600 vêtements');
  var searchOverlayPlaceholder = t('Search by brand, style, or fabric…', 'Cherchez par marque, style ou tissu…');

  // 2026-07-26 — the mobile category strip is eight links that all point
  // OFF this page (/catalog, /jerseys). On the conversion pages that is
  // the first tappable row on the screen, i.e. eight exits above the
  // fold. Same skip-list as loadStickyCTA() below, same reasoning.
  var _catsPath = (location.pathname || '/').toLowerCase();
  var _catsSkip = ['/quote', '/order'].some(function (p) {
    return _catsPath === p || _catsPath === p + '/' || _catsPath.indexOf(p + '/') === 0 || _catsPath === p + '.html';
  });
  // Mobile-only horizontal category strip — six one-tap entry points
  // into the catalog plus an "All" entry. Tucked under the sticky
  // header so it scrolls away as the page scrolls. CSS hides this
  // entirely above 960px. Line-art SVG icons sit in a small white
  // circle so they match the editorial b/w aesthetic.
  var mobileCatsHTML = _catsSkip ? '' : (''
    + '<nav class="sp-mobile-cats" aria-label="' + t('Categories', 'Catégories') + '">'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/popular">' + ICON.star + '<span>' + t('Popular', 'Populaires') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog">' + ICON.grid + '<span>' + t('All', 'Tout') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog?canadian=1">' + ICON.maple + '<span>' + t('Made in Canada', 'Fabriqué au Canada') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog?type=tshirt">' + ICON.tshirt + '<span>' + t('T-Shirts', 'T-shirts') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog?type=hoodie">' + ICON.hoodie + '<span>' + t('Hoodies', 'Hoodies') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog?type=polo">' + ICON.polo + '<span>' + t('Polos', 'Polos') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog?type=vest">' + ICON.workwear + '<span>' + t('Workwear', 'Travail') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog?type=bag">' + ICON.bagicon + '<span>' + t('Bags', 'Sacs') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/catalog?type=hat">' + ICON.hat + '<span>' + t('Hats', 'Chapeaux') + '</span></a>'
    + '  <a class="sp-mobile-cat" href="' + BASE + '/jerseys">' + ICON.jersey + '<span>' + t('Jerseys', 'Maillots') + '</span></a>'
    + '</nav>');

  el.innerHTML = ''
    + promoHTML
    + '<header class="sp-nav" role="banner">'
    + '  <div class="sp-row1">'
    + '    <button class="sp-burger" aria-label="' + t('Open menu', 'Ouvrir le menu') + '" onclick="window.__spOpenDrawer()">' + ICON.burger + '</button>'
    + '    <a href="' + BASE + '/" class="sp-logo" aria-label="Singhs Print"><img src="/images/logo.png" alt="Singhs Print"></a>'
    + '    <div class="sp-spacer"></div>'
    + '    <div class="sp-search-wrap" id="sp-search-wrap">'
    + '      <label class="sp-search" for="sp-search-input">'
    +          ICON.search
    + '        <input id="sp-search-input" type="search" autocomplete="off" placeholder="' + searchPlaceholder + '" aria-label="' + searchPlaceholder + '"/>'
    + '        <button type="button" id="sp-search-go" class="sp-search-go" aria-label="' + t('Search', 'Rechercher') + '">'
    + '          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5l-5 5"/></svg>'
    + '        </button>'
    + '      </label>'
    + '      <div class="sp-search-panel" id="sp-search-panel" aria-live="polite"></div>'
    + '    </div>'
    + '    <a href="' + BASE + '/quote#cart" class="sp-cart" aria-label="' + t('Cart', 'Panier') + '">' + ICON.bag
    +        '<span class="sp-cart-count" id="sp-cart-count">0</span></a>'
    // The account chip is gone while the customer account area is paused (owner, 2026-12-09).
    + '    <a href="tel:4385443800" class="sp-phone" aria-label="Call us at 438-544-3800">' + ICON.phone + '<span>438-544-3800</span></a>'
    + '    <a href="mailto:sales@singhsprint.com" class="sp-email" aria-label="Email sales@singhsprint.com">' + ICON.mail + '<span>sales@singhsprint.com</span></a>'
    + '    <button id="langToggle" onclick="SP_LANG && SP_LANG.toggleLang && SP_LANG.toggleLang()">' + (IS_FR ? 'EN' : 'FR') + '</button>'
    + '    <a href="' + BASE + '/quote" class="sp-cta" data-i18n="nav.quote">' + t('Get a Quote', 'Soumission') + '</a>'
    + '    <a href="' + BASE + '/quote" class="sp-mobile-quote" data-i18n="nav.quote.short">' + t('Quote', 'Devis') + '</a>'
    + '  </div>'
    + '  <nav class="sp-row2" aria-label="' + t('Shop categories', 'Catégories') + '">'
    +      row2Cats + aboutMenu
    + '  </nav>'
    // (the editorial row is gone -- it is the About menu in row 1 now)
    + '</header>'
    + mobileCatsHTML
    + '<div class="sp-drawer" id="sp-drawer" aria-hidden="true">'
    + '  <div class="sp-drawer-head">'
    + '    <button class="sp-drawer-close" aria-label="' + t('Close menu', 'Fermer le menu') + '" onclick="window.__spCloseDrawer()">' + ICON.close + '</button>'
    + '    <a href="' + BASE + '/" class="sp-logo" style="flex:1;justify-content:center" aria-label="Singhs Print"><img src="/images/logo.png" alt="Singhs Print"></a>'
    + '    <div style="width:38px"></div>'
    + '  </div>'
    + '  <div class="sp-drawer-body">'
    + '    <div class="sp-search-wrap" id="sp-search-wrap-mobile" style="width:100%">'
    + '      <label class="sp-search" for="sp-search-input-mobile" style="width:100%;min-width:0">'
    +          ICON.search
    + '        <input id="sp-search-input-mobile" type="search" autocomplete="off" placeholder="' + searchPlaceholder + '" aria-label="' + searchPlaceholder + '"/>'
    + '        <button type="button" id="sp-search-go-mobile" class="sp-search-go" aria-label="' + t('Search', 'Rechercher') + '">'
    + '          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5l5 5l-5 5"/></svg>'
    + '        </button>'
    + '      </label>'
    + '      <div class="sp-search-panel" id="sp-search-panel-mobile" aria-live="polite"></div>'
    + '    </div>'
    + '    <div class="sp-drawer-section">' + t('Shop', 'Magasinez') + '</div>' + drawerCats
    + '    <div class="sp-drawer-section">' + t('More', 'Plus') + '</div>' + drawerEdit
    + '    <div class="sp-drawer-foot">'
    + '      <a href="tel:4385443800" style="display:block;font-size:.92rem;font-weight:600;color:#1a1a1a;text-decoration:none">438-544-3800</a>'
    + '      <a href="mailto:sales@singhsprint.com" style="display:block;font-size:.86rem;color:#1a1a1a;margin-top:4px;text-decoration:none;word-break:break-all">sales@singhsprint.com</a>'
    + '      <div class="row">'
    + '        <button onclick="SP_LANG && SP_LANG.toggleLang && SP_LANG.toggleLang()" id="langToggle">' + (IS_FR ? 'EN' : 'FR') + '</button>'
    + '        <a href="' + BASE + '/quote" class="sp-cta" data-i18n="nav.quote">' + t('Get a Quote', 'Soumission') + '</a>'
    + '      </div>'
    + '    </div>'
    + '  </div>'
    + '</div>';
  // The tote bar opens the tote pop-up (owner, 2026-12-14). Pages without
  // the pop-up keep the link, which goes to the quote page.
  try {
    var _tb = el.querySelector('[data-tote-bar]');
    if (_tb) {
      var _openTote = function (ev) {
        if (ev) ev.preventDefault();
        if (window.SP_TOTE_POPUP && typeof window.SP_TOTE_POPUP.open === 'function') { window.SP_TOTE_POPUP.open(); return; }
        // This page does not load the pop-up: load it now, then open it.
        var sc = document.createElement('script');
        sc.src = '/offer-popup.js';
        sc.onload = function () { if (window.SP_TOTE_POPUP) window.SP_TOTE_POPUP.open(); else location.href = BASE + '/quote'; };
        sc.onerror = function () { location.href = BASE + '/quote'; };
        document.head.appendChild(sc);
      };
      _tb.addEventListener('click', _openTote);
      _tb.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') _openTote(ev); });
    }
  } catch (_) {}

  // ----- Cart count binding -----
  function refreshCartCount() {
    var c = document.getElementById('sp-cart-count');
    if (!c) return;
    var n = 0;
    // Pages with no cart code of their own (home, landing pages) still show
    // the count: read the cart where every page keeps it.
    if (!window.SinghsCart) {
      try { var _it = JSON.parse(sessionStorage.getItem('singhsCart_v1') || '{"items":[]}').items; n = Array.isArray(_it) ? _it.length : 0; } catch (e) { n = 0; }
      if (n > 0) { c.classList.add('is-on'); c.textContent = n > 99 ? '99+' : String(n); }
      else       { c.classList.remove('is-on'); }
      return;
    }
    // Items, the way every cart counts: one line of 50 shirts is "1", not
    // "50" (2026-12-11). The pieces are on the cart bar and the quote page.
    try {
      n = (window.SinghsCart.read().items || []).length;
    } catch (e) { n = 0; }
    if (n > 0) { c.classList.add('is-on'); c.textContent = n > 99 ? '99+' : String(n); }
    else       { c.classList.remove('is-on'); }
  }
  refreshCartCount();
  window.addEventListener('singhsCartChange', refreshCartCount);
  setInterval(refreshCartCount, 1000);

  window.__spOpenDrawer = function () {
    var d = document.getElementById('sp-drawer');
    if (!d) return;
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  window.__spCloseDrawer = function () {
    var d = document.getElementById('sp-drawer');
    if (!d) return;
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  // 2026-05-24 — Mobile Quote-pill belt-and-suspenders.
  //
  // A user reported tapping the black "Quote" pill in the mobile nav
  // does nothing — tap registers visually but no navigation. We could
  // not reproduce in desktop emulation; markup, CSS, and pointer-
  // events all check out. Most likely cause is an iOS Safari touch
  // interaction with the sticky+backdrop-filter parent header.
  //
  // The fix: register touchstart + click listeners that explicitly
  // call window.location.assign('/quote'). If the native <a> click
  // works, this is a harmless no-op (browser navigates first, JS
  // never runs). If the native click is swallowed, the JS fallback
  // forces the navigation.
  //
  // We bind on touchstart with passive:false so we can preventDefault
  // any conflicting parent touch handler that might be silently
  // eating the tap. Click is the fallback path for keyboard / mouse.
  var mq = document.querySelector('a.sp-mobile-quote');
  if (mq) {
    var goToQuote = function (ev) {
      // Honour modifier-click / middle-click (open in new tab)
      if (ev && (ev.metaKey || ev.ctrlKey || ev.shiftKey || (ev.button && ev.button !== 0))) return;
      // Belt-and-suspenders: even if the native href works first,
      // location.assign is idempotent — navigating to /quote when
      // already-navigating-to-/quote is a no-op.
      try { window.location.assign(mq.getAttribute('href') || '/quote'); }
      catch (e) { window.location.href = '/quote'; }
    };
    mq.addEventListener('click', goToQuote);
    // Touch fallback for iOS Safari edge cases where the click event
    // never fires (e.g., touch-action confusion with sticky parent).
    mq.addEventListener('touchend', function (ev) {
      if (ev.cancelable) ev.preventDefault();
      goToQuote(ev);
    }, { passive: false });
  }
  // ── What the suggestions search ─────────────────────────────────────────
  // The SAME index the catalogue page searches, read through the SAME word
  // list (search-words.js). Until 2026-11-23 this box asked the CRM database
  // instead: results came back in alphabetical brand order (typing "hoodie"
  // offered Adidas and American Apparel, never the Gildan 18500), one typo
  // returned nothing, and the list never matched the page you landed on.
  // The key below is Algolia's public search-only key, the one catalog.html
  // already ships.
  var SEARCH_CFG = window.SP_ALGOLIA_CONFIG || {
    appId: '56LKULJHAL', searchKey: '12723f9b2a3308fab3d748a6fc3189b7', indexName: 'singhsprint_catalog'
  };
  // catalog.html loads search-words.js itself; every other page gets it here.
  if (!window.SPSearchWords && !document.querySelector('script[data-sp-search-words]')) {
    var swTag = document.createElement('script');
    swTag.src = '/search-words.js';
    swTag.defer = true;
    swTag.setAttribute('data-sp-search-words', '1');
    swTag.onload = function () { applySearchBrands(); };
    document.head.appendChild(swTag);
  }
  // Brand names, for the "Did you mean" line (search-words.js setBrands).
  // One small request per browser session, made when someone first reaches
  // for the search box, or straight away on the catalogue page.
  var searchBrands = null;
  function applySearchBrands() {
    if (searchBrands && window.SPSearchWords && window.SPSearchWords.setBrands) {
      window.SPSearchWords.setBrands(searchBrands);
    }
  }
  var brandsPromise = null;
  function loadSearchBrands() {
    if (brandsPromise) return brandsPromise;
    try {
      var saved = JSON.parse(sessionStorage.getItem('sp_search_brands_v1') || 'null');
      if (saved && saved.length) { searchBrands = saved; applySearchBrands(); brandsPromise = Promise.resolve(); return brandsPromise; }
    } catch (e) {}
    brandsPromise = fetch('https://' + SEARCH_CFG.appId + '-dsn.algolia.net/1/indexes/' + SEARCH_CFG.indexName + '/query', {
      method: 'POST',
      headers: {
        'X-Algolia-Application-Id': SEARCH_CFG.appId,
        'X-Algolia-API-Key':        SEARCH_CFG.searchKey,
        'Content-Type':             'application/x-www-form-urlencoded'
      },
      body: JSON.stringify({ query: '', hitsPerPage: 0, facets: ['brand_norm'], maxValuesPerFacet: 1000 })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var names = d && d.facets && d.facets.brand_norm ? Object.keys(d.facets.brand_norm) : [];
      if (!names.length) return;
      searchBrands = names;
      applySearchBrands();
      try { sessionStorage.setItem('sp_search_brands_v1', JSON.stringify(names)); } catch (e) {}
    }).catch(function () {});
    return brandsPromise;
  }
  window.SPSearchBrandsReady = loadSearchBrands;
  if (/^\/(fr\/)?catalog/.test(window.location.pathname)) loadSearchBrands();
  function spEsc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  // S&S Activewear, Blanks.ca and SanMar Canada all 403 direct hotlinks from
  // external referrers, so every supplier image goes through
  // /api/image-proxy here, matching catalog.html's imgUrl() rules. Anything
  // else (local /images, singhsprint.com) is passed through.
  var SEARCH_IMG_PROXY = 'https://singhsprint-crm.vercel.app/api/image-proxy';
  var SEARCH_PROXIED_HOSTS = ['ssactivewear.com', 'blanks.ca', 'sanmarcanada.com'];
  function searchImgUrl(raw) {
    if (!raw) return '';
    if (raw.indexOf('/api/image-proxy') >= 0) return raw;
    if (raw.charAt(0) === '/' || raw.indexOf('singhsprint.com') >= 0) return raw;
    // Shopify CDN originals (Jerico) are up to 4000x5000; the dropdown
    // draws them as small thumbnails. Ask the CDN for that size.
    if (/^https:\/\/cdn\.shopify\.com\//.test(raw)) {
      var b = raw.replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, '');
      return b + (b.indexOf('?') >= 0 ? '&' : '?') + 'width=200';
    }
    for (var i = 0; i < SEARCH_PROXIED_HOSTS.length; i++) {
      if (raw.indexOf(SEARCH_PROXIED_HOSTS[i]) >= 0) {
        return SEARCH_IMG_PROXY + '?url=' + encodeURIComponent(raw);
      }
    }
    return raw;
  }
  function algoliaSuggest(text, facetFilters) {
    return fetch('https://' + SEARCH_CFG.appId + '-dsn.algolia.net/1/indexes/' + SEARCH_CFG.indexName + '/query', {
      method: 'POST',
      headers: {
        'X-Algolia-Application-Id': SEARCH_CFG.appId,
        'X-Algolia-API-Key':        SEARCH_CFG.searchKey,
        'Content-Type':             'application/x-www-form-urlencoded'
      },
      body: JSON.stringify({
        query: text, hitsPerPage: 6, facetFilters: facetFilters || [],
        attributesToRetrieve: ['objectID', 'brand', 'style_number', 'name', 'hero_image_url', 'price_from'],
        attributesToHighlight: []
      })
    }).then(function (r) {
      if (!r.ok) throw new Error('search ' + r.status);
      return r.json();
    }).then(function (d) {
      return {
        total: d.nbHits || 0,
        list: (d.hits || []).map(function (h) {
          return { product_id: h.objectID, brand: h.brand, style_number: h.style_number,
                   name: h.name, hero_image_url: h.hero_image_url, price_from: h.price_from };
        })
      };
    });
  }
  // How many products carry each word exactly as typed (whole word, no typo
  // tolerance). One request for all of them. Used to decide whether a word
  // is a misspelled brand or a real catalogue word -- see interpretChecked.
  function countExactWords(list) {
    return fetch('https://' + SEARCH_CFG.appId + '-dsn.algolia.net/1/indexes/*/queries', {
      method: 'POST',
      headers: {
        'X-Algolia-Application-Id': SEARCH_CFG.appId,
        'X-Algolia-API-Key':        SEARCH_CFG.searchKey,
        'Content-Type':             'application/x-www-form-urlencoded'
      },
      body: JSON.stringify({ requests: list.map(function (w) {
        return { indexName: SEARCH_CFG.indexName, query: w, hitsPerPage: 0,
                 typoTolerance: false, queryType: 'prefixNone', attributesToRetrieve: [] };
      }) })
    }).then(function (r) {
      if (!r.ok) throw new Error('count ' + r.status);
      return r.json();
    }).then(function (d) {
      return (d.results || []).map(function (x) { return x.nbHits || 0; });
    });
  }
  window.SPSearchCountExact = countExactWords;
  // What to show for a query. Category, colour and gender words become
  // filters. If that reading finds nothing, search the words as typed; if
  // that finds nothing either, drop the filters and keep the brand/detail
  // words ("carhartt beanie" with no Carhartt beanie shows Carhartt).
  // If Algolia itself is unreachable, fall back to the CRM endpoint so the
  // box still answers.
  function suggestFor(q) {
    var words = window.SPSearchWords;
    var reading = words
      ? (words.interpretChecked ? words.interpretChecked(q, countExactWords) : Promise.resolve(words.interpret(q)))
      : Promise.resolve(null);
    var run = reading.then(function (it) {
      if (!it || !it.understood) return algoliaSuggest(q, []);
      return algoliaSuggest(it.text, words.facetFiltersFor(it)).then(function (res) {
        if (res.total) { res.corrected = it.corrected || null; return res; }
        return algoliaSuggest(q, []).then(function (typed) {
          if (typed.total || !it.text) return typed;
          return algoliaSuggest(it.text, []);
        });
      });
    });
    return run.catch(function () {
      return fetch('https://singhsprint-crm.vercel.app/api/catalog?q=' + encodeURIComponent(q) + '&limit=6', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var list = (d && d.products) ? d.products : (Array.isArray(d) ? d : []);
          return { total: 0, list: list };
        });
    });
  }

  // ── "Tell us what you need" ─────────────────────────────────────────────
  // Shown where a search dead-ends (header dropdown and the catalogue's
  // empty state). Three fields, no chat: what they need, a name, an email
  // or phone. It lands in the OS as a normal website request, with what
  // they searched for, through the same /api/inbound the quote forms use.
  var NEED_T = IS_FR ? {
    h: 'Introuvable? Dites-nous ce qu’il vous faut',
    ph: 'Ex. 40 kangourous noirs à fermeture éclair avec notre logo, pour le 15 décembre',
    name: 'Votre nom', contact: 'Courriel ou téléphone', send: 'Envoyer', sending: 'Envoi…',
    errNeed: 'Dites-nous ce que vous cherchez.',
    errContact: 'Ajoutez un numéro de téléphone ou un courriel valide.',
    errSend: 'Ça n’a pas passé. Appelez-nous au (438) 544-3800 ou écrivez à sales@singhsprint.com.',
    okH: 'Reçu, merci!', okP: 'On regarde ce qu’on peut trouver et on vous revient.'
  } : {
    h: 'Can’t find it? Tell us what you need',
    ph: 'e.g. 40 black zip hoodies with our logo, needed by Dec 15',
    name: 'Your name', contact: 'Email or phone', send: 'Send', sending: 'Sending…',
    errNeed: 'Tell us what you’re looking for.',
    errContact: 'Add a phone number or email we can reach you at.',
    errSend: 'That didn’t go through. Call us at (438) 544-3800 or email sales@singhsprint.com.',
    okH: 'Got it, thanks!', okP: 'We’ll see what we can find and get back to you.'
  };
  function needFormHtml(q) {
    return '<form class="sp-need" novalidate data-q="' + spEsc(q || '') + '">'
      + '<strong class="sp-need__h">' + spEsc(NEED_T.h) + '</strong>'
      + '<textarea name="need" rows="2" maxlength="1000" placeholder="' + spEsc(NEED_T.ph) + '" aria-label="' + spEsc(NEED_T.h) + '"></textarea>'
      + '<div class="sp-need__row">'
      + '<input name="name" type="text" maxlength="120" autocomplete="name" placeholder="' + spEsc(NEED_T.name) + '" aria-label="' + spEsc(NEED_T.name) + '"/>'
      + '<input name="contact" type="text" maxlength="200" placeholder="' + spEsc(NEED_T.contact) + '" aria-label="' + spEsc(NEED_T.contact) + '"/>'
      + '</div>'
      // Honeypot: people never see or fill this; the OS drops anything that does.
      + '<input name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0"/>'
      + '<div class="sp-need__msg" role="alert" hidden></div>'
      + '<button type="submit">' + spEsc(NEED_T.send) + '</button>'
      + '</form>';
  }
  function needContact(v) {
    v = (v || '').trim();
    if (v.indexOf('@') > -1) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? { email: v } : null;
    var digits = v.replace(/\D/g, '');
    return (digits.length >= 10 && digits.length <= 15) ? { phone: v } : null;
  }
  function needAttribution() {
    var out = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach(function (k) {
      var v = null;
      try { v = sessionStorage.getItem('sp_' + k); } catch (e) {}
      if (v) out[k] = String(v).slice(0, 200);
    });
    return out;
  }
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.classList || !form.classList.contains('sp-need')) return;
    e.preventDefault();
    var msg = form.querySelector('.sp-need__msg');
    var btn = form.querySelector('button[type="submit"]');
    function say(text) { msg.textContent = text; msg.hidden = !text; }
    var need = (form.elements.need.value || '').trim();
    var name = (form.elements.name.value || '').trim();
    var contact = needContact(form.elements.contact.value);
    var searched = form.getAttribute('data-q') || '';
    if (need.length < 3) { say(NEED_T.errNeed); form.elements.need.focus(); return; }
    if (!contact) { say(NEED_T.errContact); form.elements.contact.focus(); return; }
    say('');
    btn.disabled = true; btn.textContent = NEED_T.sending;
    var SPU = window.SP_UPLOADS || null;
    var attemptId = (SPU && SPU.newAttemptId) ? SPU.newAttemptId() : null;
    try { if (SPU && SPU.setContact) SPU.setContact({ email: contact.email || null, phone: contact.phone || null, name: name }); } catch (e1) {}
    var payload = {
      kind: 'quote',
      contact_name: name || null,
      email: contact.email || null,
      phone: contact.phone || null,
      garment_source: 'we_supply',
      estimated_total: 0,
      notes: 'Could not find it in the site search.'
        + (searched ? ' Searched for: "' + searched + '".' : '')
        + ' They need: ' + need,
      cart_items: [], size_breakdown: {}, designs: [],
      meta: {
        search_request: true,
        search_query: searched.slice(0, 200),
        landing_page: location.pathname,
        lang: IS_FR ? 'fr' : 'en',
        attribution: needAttribution()
      },
      source_url: location.href,
      browser_session: (SPU && SPU.session) ? SPU.session() : null,
      attempt_id: attemptId,
      website: form.elements.website.value || null
    };
    fetch('https://singhsprint-crm.vercel.app/api/inbound', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), keepalive: true
    }).then(function (r) {
      if (!r || !r.ok) throw new Error('inbound ' + (r && r.status));
      return r.json().catch(function () { return {}; });
    }).then(function (j) {
      // spam:true = the OS flagged it. Show the normal success (never tip
      // off a bot) and keep it out of ad conversions.
      if (!(j && j.spam === true)) {
        try {
          if (window.SP_LEAD) window.SP_LEAD.afterInbound(j, {
            contentName: 'search request', contentCategory: 'search', form: 'search_request',
            user: { email: contact.email, phone: contact.phone, name: name }
          });
        } catch (e2) {}
        try { if (window.spTrack) window.spTrack('search_request_submit', { query: searched.slice(0, 80) }); } catch (e3) {}
      }
      form.innerHTML = '<div class="sp-need__ok" role="status"><strong>' + spEsc(NEED_T.okH) + '</strong><br>' + spEsc(NEED_T.okP) + '</div>';
    }).catch(function (err) {
      try {
        if (SPU && SPU.reportFailure) {
          var m = /inbound (\d+)/.exec(String((err && err.message) || ''));
          SPU.reportFailure(m ? 'http_error' : 'network_error', {
            attempt_id: attemptId, form: 'search_request', status_code: m ? Number(m[1]) : null,
            error: String((err && err.message) || err).slice(0, 300),
            contact_name: name, email: contact.email || null, phone: contact.phone || null, payload: payload
          });
        }
      } catch (e4) {}
      btn.disabled = false; btn.textContent = NEED_T.send;
      say(NEED_T.errSend);
    });
  });
  window.SPNeed = { html: needFormHtml };

  // ----- Inline search dropdown (no full-screen overlay) -----
  // We bind both the desktop search field and the in-drawer mobile one to
  // the same typeahead logic. Each has its own results panel.
  function wireSearch(inputId, panelId) {
    var input = document.getElementById(inputId);
    var panel = document.getElementById(panelId);
    if (!input || !panel) return;
    var qT = null;
    var seq = 0;        // only the newest request may paint
    var active = -1;    // row highlighted with the arrow keys; -1 = none
    function close() { panel.classList.remove('is-on'); }
    function open()  { panel.classList.add('is-on'); }
    function rows()  { return panel.querySelectorAll('a'); }
    function setActive(i) {
      var list = rows();
      if (!list.length) { active = -1; return; }
      if (i < -1) i = list.length - 1;
      if (i >= list.length) i = -1;
      active = i;
      for (var k = 0; k < list.length; k++) list[k].classList.toggle('is-active', k === active);
      if (active >= 0 && list[active].scrollIntoView) list[active].scrollIntoView({ block: 'nearest' });
    }
    function goToCatalog(q) {
      window.location.href = BASE + '/catalog?q=' + encodeURIComponent(q);
    }

    input.addEventListener('focus', function () {
      loadSearchBrands();
      if (input.value.trim().length >= 2 && panel.innerHTML) open();
    });
    input.addEventListener('input', function () {
      var q = input.value.trim();
      clearTimeout(qT);
      var mine = ++seq;
      active = -1;
      if (q.length < 2) { panel.innerHTML = ''; close(); return; }
      // Only show "Searching…" on an empty panel. Wiping a full list on every
      // keystroke made the dropdown flicker between results and a spinner.
      if (!panel.querySelector('a')) {
        panel.innerHTML = '<div class="sp-search-empty">' + t('Searching…', 'Recherche…') + '</div>';
      }
      open();
      qT = setTimeout(function () {
        suggestFor(q).then(function (res) {
          // A slower answer to an older keystroke must not overwrite this one.
          if (mine !== seq) return;
          var list = res.list || [];
          var href = BASE + '/catalog?q=' + encodeURIComponent(q);
          if (!list.length) {
            panel.innerHTML = '<div class="sp-search-empty">'
              + t('Nothing matches "', 'Aucun résultat pour « ') + spEsc(q) + t('".', ' ».')
              + '</div>' + needFormHtml(q);
            return;
          }
          // The "See all results in catalog" CTA is the customer's
          // primary intent button when they typed a query and want the
          // full filterable result set. Promote it to the TOP of the
          // dropdown styled as a yellow accent button — way more
          // discoverable than a centered link buried under the cards.
          var count = res.total > list.length ? (res.total + ' ') : '';
          var allBtn = '<a class="sp-search-allbtn" href="' + href + '">'
            + '<span>' + t('See all ' + count + 'results for ', 'Voir les ' + count + 'résultats pour ') + '"' + spEsc(q) + '"</span>'
            + '<span class="sp-search-allbtn__hint">↵</span>'
            + '</a>';
          // Spelling was fixed ("gilden" -> "gildan"): say so, and let them
          // take the corrected search in one click. The rows below are
          // already the corrected results.
          var dym = res.corrected
            ? '<a class="sp-search-dym" href="' + BASE + '/catalog?q=' + encodeURIComponent(res.corrected) + '">'
              + t('Did you mean ', 'Vouliez-vous dire ') + '<strong>' + spEsc(res.corrected) + '</strong>' + t('?', ' ?') + '</a>'
            : '';
          panel.innerHTML = dym + allBtn + list.map(function (p) {
            var raw = (p.hero_image_url || '').replace(/^http:\/\//, 'https://');
            var img = searchImgUrl(raw);
            // Straight to the product. This used to link to a second search
            // for the style number, which made the customer pick it twice.
            var to = p.product_id
              ? BASE + '/catalog?product=' + encodeURIComponent(p.product_id)
              : BASE + '/catalog?q=' + encodeURIComponent(p.style_number || p.name || '');
            var price = (typeof p.price_from === 'number' && p.price_from > 0)
              ? '<span class="sp-search-price">' + t('from ', 'dès ') + '$' + p.price_from.toFixed(2) + '</span>' : '';
            return '<a class="sp-search-result" href="' + to + '">'
              + (img ? '<img src="' + spEsc(img) + '" alt="" loading="lazy"/>' : '<span style="width:44px;height:44px"></span>')
              + '<span style="flex:1;min-width:0"><strong>' + spEsc(p.name || p.style_number || '') + '</strong>'
              + '<br><span style="color:#888;font-size:.76rem">' + spEsc(p.brand || '') + (p.style_number ? ' &middot; ' + spEsc(p.style_number) : '') + '</span></span>'
              + price
              + '</a>';
          }).join('');
        }).catch(function () {
          if (mine !== seq) return;
          panel.innerHTML = '<div class="sp-search-empty">' + t("Couldn't load - try again.", 'Échec - réessayez.') + '</div>';
        });
      }, 150);
    });
    // Match the submit button to this specific input (desktop button pairs
    // with desktop input, mobile with mobile). Same go-to-catalog behavior
    // as pressing Enter — clicking commits the search.
    var goBtn = document.getElementById(inputId.replace('sp-search-input', 'sp-search-go'));
    if (goBtn) {
      goBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var q = input.value.trim();
        if (q.length) goToCatalog(q);
        else input.focus();   // empty input → just focus, let them type
      });
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!panel.classList.contains('is-on') || !rows().length) return;
        e.preventDefault();
        setActive(active + (e.key === 'ArrowDown' ? 1 : -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var list = rows();
        if (active >= 0 && list[active]) { window.location.href = list[active].getAttribute('href'); return; }
        var q = input.value.trim();
        if (q.length) goToCatalog(q);
      } else if (e.key === 'Escape') {
        close();
        input.blur();
      }
    });
    // Click outside → close
    document.addEventListener('click', function (e) {
      var wrap = panel.parentElement;
      if (!wrap) return;
      if (!wrap.contains(e.target)) close();
    });
  }
  wireSearch('sp-search-input', 'sp-search-panel');
  wireSearch('sp-search-input-mobile', 'sp-search-panel-mobile');

  // Esc closes drawer too
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    window.__spCloseDrawer();
  });

  // ----- Catalog prefetch -----
  // On pages OTHER than the catalog itself, fire a low-priority fetch to
  // /api/catalog?limit=120 after first paint so when the user clicks
  // "Catalog" the response is already in the browser cache. Uses
  // requestIdleCallback so it never blocks anything that matters.
  // Skipped if the user has slow connection (saveData / 2G).
  (function prefetchCatalog() {
    var p = window.location.pathname.toLowerCase();
    if (p.indexOf('/catalog') === 0 || p.indexOf('/fr/catalog') === 0) return;
    var c = navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    function run() {
      try {
        fetch('https://singhsprint-crm.vercel.app/api/catalog?limit=120', {
          cache: 'force-cache',
          priority: 'low'
        }).catch(function () { /* best-effort */ });
      } catch (e) {}
    }
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(run, { timeout: 4000 });
    } else {
      setTimeout(run, 2500);
    }
  })();

  // ----- Account chip state -----
  // Reads /account/auth.js's cache at localStorage['sp.account.profile']
  // to decide whether to morph the round icon into the lime "Business"
  // pill. Personal accounts and anonymous visitors see the default round
  // icon. The cache is written by /account/auth.js on every session
  // refresh, so this swap is instant on subsequent page loads.
  (function updateAccountChip() {
    var chip = document.getElementById('sp-account-chip');
    if (!chip) return;
    try {
      var raw = localStorage.getItem('sp.account.profile');
      if (!raw) return;
      var prof = JSON.parse(raw);
      if (prof && prof.accountType === 'business') {
        chip.classList.add('is-biz');
        chip.setAttribute('aria-label',
          (IS_FR ? 'Compte entreprise' : 'Business account')
          + (prof.orgName ? ' - ' + prof.orgName : ''));
        chip.setAttribute('title', chip.getAttribute('aria-label'));
      }
    } catch (e) { /* cache corrupt - ignore */ }
  })();
}

function loadFooter() {
  var el = document.getElementById('footer-placeholder');
  if (!el) return;
  // Inject footer styles once — ensures new pages (industries/, guides/, businesses/) render the footer correctly
  // without each page needing to duplicate footer CSS in their own <style> block.
  if (!document.getElementById('sp-footer-styles')) {
    var s = document.createElement('style');
    s.id = 'sp-footer-styles';
    s.textContent = ''
      + '.footer{background:#1a1a1a;color:#fff;padding:60px 0 30px;margin-top:40px}'
      // That 40px is breathing room against a light last section. When the
      // page ends on the dark .cta-section it painted a 40px band of body
      // white between #1a1a1a and #1a1a1a -- a seam, not a gap. Measured on
      // the home page: cta-section ends 7785, footer starts 7825.
      // Affects index, about and portfolio.
      + '.cta-section + #footer-placeholder .footer{margin-top:0}'
      + '.footer .container{max-width:1200px;margin:0 auto;padding:0 24px}'
      + '.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:40px}'
      + '.footer-brand .logo{font-family:"Playfair Display",serif;font-weight:900;font-size:1.5rem;line-height:1;color:#fff}'
      + '.footer-brand .logo span{display:block}'
      + '.footer-brand p{color:#999;font-size:.92rem;line-height:1.6;max-width:340px}'
      + '.footer-col h4{font-family:"Inter",sans-serif;font-size:.92rem;font-weight:700;margin-bottom:12px;color:#fff}'
      + '.footer-col a{display:block;font-size:.85rem;color:#999;padding:5px 0;text-decoration:none;transition:color .2s}'
      + '.footer-col a:hover{color:#e8ff3c}'
      + '.footer-bottom{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding-top:32px;margin-top:48px;border-top:1px solid #222;font-size:.8rem;color:#777}'
      + '@media(max-width:900px){.footer{padding:48px 0 24px}.footer-grid{grid-template-columns:1fr 1fr !important;gap:28px}.footer-brand{grid-column:1/-1}}'
      // Footer on phones: lean. The 5-col desktop layout collapses to
       // a 2-col grid (Pages | Contact), the long "For Businesses" and
       // "Guides" columns are hidden — they exist in the nav. The brand
       // blurb shrinks. Total footer height drops from ~750px to ~280px.
       //
       // margin-top:0 on mobile so the footer meets the cta-section
       // cleanly — both are dark, so the 40px desktop margin (which
       // showed body bg between them) looked like a stray white gap.
      + '@media(max-width:560px){'
      +   '.footer{padding:32px 0 24px !important;margin-top:0 !important}'
      +   '.footer-grid{grid-template-columns:1fr 1fr !important;gap:18px 14px}'
      +   '.footer-brand{grid-column:1 / -1;margin-bottom:6px}'
      +   '.footer-brand p{font-size:.82rem;line-height:1.5;max-width:none}'
      +   '.footer-col[data-mobile-hide]{display:none}'  /* hide flagged cols */
      +   '.footer-col h4{font-size:.74rem;margin-bottom:8px}'
      +   '.footer-col a{font-size:.86rem;padding:5px 0}'
      +   '.footer-bottom{margin-top:24px;padding-top:18px;font-size:.7rem;flex-direction:column;align-items:flex-start;gap:6px}'
      + '}'
      // Mailing list sign-up strip (above footer-bottom).
      + '.footer-news{display:flex;gap:28px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;margin-top:40px;padding:24px;border:1px solid #2a2a2a;border-radius:14px;background:#111}'
      + '.footer-news h4{font-family:"Inter",sans-serif;font-size:1rem;font-weight:700;margin:0 0 4px;color:#fff}'
      + '.footer-news p{margin:0;color:#999;font-size:.85rem}'
      + '.footer-news form{flex:1;min-width:260px;max-width:520px}'
      + '.footer-news .fn-row{display:flex;gap:8px}'
      + '.footer-news input[type=email]{flex:1;min-width:0;padding:12px 14px;border-radius:10px;border:1px solid #333;background:#1a1a1a;color:#fff;font-size:.95rem;font-family:inherit}'
      + '.footer-news input[type=email]:focus{outline:none;border-color:#e8ff3c}'
      + '.footer-news button{padding:12px 18px;border-radius:10px;border:none;background:#e8ff3c;color:#1a1a1a;font-weight:700;font-size:.92rem;cursor:pointer;font-family:inherit;white-space:nowrap}'
      + '.footer-news button[disabled]{opacity:.6;cursor:progress}'
      + '.footer-news .fn-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}'
      + '.footer-news .fn-msg{font-size:.82rem;margin-top:8px;color:#999;min-height:1em}'
      + '.footer-news .fn-msg.ok{color:#e8ff3c}'
      + '@media(max-width:560px){.footer-news{margin-top:24px;padding:18px;gap:14px}.footer-news .fn-row{flex-direction:column}}'
      // Bilingual notice block — shown only when html lang is set to FR.
      // Industry + guide pages use this to flag that the long-form body
      // hasn't been translated yet.
      + '.lang-fr-notice{display:none}'
      + 'html[lang="fr"] .lang-fr-notice{display:block;background:#fffbe6;border:1px solid #f0d56b;color:#5a4a13;padding:14px 18px;border-radius:12px;margin:18px auto;max-width:820px;font-size:.92rem;line-height:1.55}';
    document.head.appendChild(s);
  }
  // data-nosnippet on the whole footer tells Google not to use any text in
  // here for SERP snippets. Previously Google's sitelink for guides was
  // scraping "438-544-3800sales@singhsprint.com@singhsprint on..." because
  // the <a> siblings extract as one continuous string.
  el.innerHTML = ''
    + '<footer class="footer" data-nosnippet>'
    + '  <div class="container">'
    + '    <div class="footer-grid" style="grid-template-columns:1.6fr 1fr 1fr 1fr 1fr">'
    + '      <div class="footer-brand">'
    + '        <div class="logo"><span>SINGHS</span><span>PRINT</span></div>'
    + '        <p style="margin-top:12px" data-i18n="footer.brand">Custom apparel printing in Montreal\'s West Island. DTG, DTF &amp; Embroidery for brands, businesses, and creators. Open Mon-Fri 10am-4pm, Sat-Sun 12-4pm. Call before visiting.</p>'
    + '      </div>'
    + '      <div class="footer-col"><h4 data-i18n="footer.pages">Pages</h4><a href="/" data-i18n="footer.home">Home</a><a href="/quote" data-i18n="footer.getquote">Get a Quote</a><a href="/portfolio" data-i18n="footer.portfolio">Portfolio</a><a href="/inkwear">Inkwear</a><a href="/youth-initiative" data-i18n="footer.youth">Youth Initiative</a><a href="/about" data-i18n="footer.about">About</a><a href="/why-us" data-i18n="footer.whyus">Why us</a></div>'
    + '      <div class="footer-col" data-mobile-hide><h4>For Businesses</h4><a href="/businesses">Volume pricing</a><a href="/businesses/rfp">Start an RFP</a><a href="/industries/construction-workwear">Construction</a><a href="/industries/restaurant-hospitality-uniforms">Restaurant &amp; hospitality</a><a href="/industries/corporate-tech-swag">Corporate &amp; tech</a><a href="/industries/charity-events-fundraisers">Charity &amp; events</a><a href="/industries/schools-sports-teams">Schools &amp; sports</a></div>'
    + '      <div class="footer-col" data-mobile-hide><h4>Guides</h4><a href="/guides/decoration-method-durability">Decoration durability</a><a href="/guides/logo-file-requirements">Logo file requirements</a><a href="/guides/minimum-order-price-breaks">Minimums &amp; price breaks</a><a href="/guides/custom-embroidered-caps-ordering-guide">Ordering embroidered caps</a><a href="/#services" data-i18n="footer.dtg">DTG, DTF &amp; embroidery</a></div>'
    + '      <div class="footer-col"><h4 data-i18n="footer.contact">Contact</h4><a href="tel:4385443800" aria-label="Call us at 438-544-3800">Call 438-544-3800</a><a href="mailto:sales@singhsprint.com" aria-label="Email sales@singhsprint.com">Email sales@singhsprint.com</a><a href="https://instagram.com/singhsprint" target="_blank" rel="noopener" aria-label="Follow on Instagram">Instagram @singhsprint</a><a href="https://maps.app.goo.gl/FX8o2QEvQzngxeiv7" target="_blank" rel="noopener" data-i18n="footer.location">West Island, Montreal</a></div>'
    + '    </div>'
    + '    <div class="footer-news">'
    + '      <div><h4 data-i18n="footer.news.h">Deals and new drops</h4><p data-i18n="footer.news.p">A couple of emails a month. Unsubscribe anytime.</p></div>'
    + '      <form class="fn-form" novalidate>'
    + '        <div class="fn-row">'
    + '          <input type="email" name="email" required maxlength="200" autocomplete="email" placeholder="you@example.com" aria-label="Email">'
    + '          <button type="submit" data-i18n="footer.news.cta">Sign up</button>'
    + '        </div>'
    + '        <input class="fn-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'
    + '        <div class="fn-msg" role="status" aria-live="polite"></div>'
    + '      </form>'
    + '    </div>'
    + '    <div class="footer-bottom">'
    + '      <span>&copy; <span data-i18n="footer.rights">2026 Imprimerie Singhs Print &middot; NEQ 1181573313</span></span>'
    + '      <span class="footer-legal" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><a href="/privacy" data-i18n="footer.privacy">Privacy</a><a href="/cookies" data-i18n="footer.cookies">Cookies</a><a href="/terms" data-i18n="footer.terms">Terms</a><a href="/accessibility" data-i18n="footer.accessibility">Accessibility</a><a href="#" onclick="if(window.SP_CONSENT){SP_CONSENT.reopen();}return false;" data-i18n="footer.cookieprefs">Cookie preferences</a></span>'
    + '      <span data-i18n="footer.tagline">Custom Apparel Printing | Montreal, QC</span>'
    + '      <a href="https://os.singhsprint.com/login" style="font-size:.75rem;color:#777;font-weight:500;opacity:.7;transition:opacity .2s" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=.7" data-i18n="nav.login">Login</a>'
    + '    </div>'
    + '  </div>'
    + '</footer>';

  // Footer sign-up. Submitting this form IS the opt-in: its only purpose is
  // the list, and the line above the button says so, which is what CASL asks
  // of express consent. The sentence sent along is that line plus the
  // unsubscribe promise, so the record shows what they saw.
  var fnForm = el.querySelector('.fn-form');
  if (fnForm) fnForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = fnForm.querySelector('input[name="email"]');
    var msg = fnForm.querySelector('.fn-msg');
    var btn = fnForm.querySelector('button');
    var email = ((input && input.value) || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (fnForm.reportValidity) fnForm.reportValidity(); return; }
    btn.disabled = true;
    msg.className = 'fn-msg'; msg.textContent = '';
    SP_MAILING.subscribe({
      source: 'footer',
      email: email,
      email_optin: true,
      website: (fnForm.querySelector('.fn-hp') || {}).value || ''
    }).then(function (ok) {
      btn.disabled = false;
      msg.className = 'fn-msg' + (ok ? ' ok' : '');
      msg.textContent = SP_MAILING.t(ok ? 'footer.news.ok' : 'footer.news.err',
        ok ? "You're in. Check your inbox soon." : "That didn't go through. Try again?");
      if (ok) { input.value = ''; if (typeof window.spTrack === 'function') window.spTrack('newsletter_signup', { source: 'footer' }); }
    });
  });
}

// SP_MAILING — the one client for the CRM's /api/subscribe, shared by the
// footer form, the offer popup and the quote form. Sends the consent
// sentence the visitor actually saw (from lang.js) as the CASL record.
var SP_MAILING = window.SP_MAILING || (function () {
  var API = 'https://singhsprint-crm.vercel.app/api/subscribe';
  function lang() {
    try { if (window.SP_LANG && SP_LANG.getLang) return SP_LANG.getLang() === 'fr' ? 'fr' : 'en'; } catch (_) {}
    return (document.documentElement.lang || '').indexOf('fr') === 0 ? 'fr' : 'en';
  }
  function t(key, fallback) {
    try { if (window.SP_LANG && SP_LANG.t) { var v = SP_LANG.t(key); if (v) return v; } } catch (_) {}
    return fallback;
  }
  var EMAIL_TEXT = "Yes, email me deals and new drops from Singhs Print. Unsubscribe anytime.";
  var SMS_TEXT = "Yes, text me deals from Singhs Print. A few texts a month. Reply STOP to opt out. Msg & data rates may apply.";
  function consentText(channel) {
    return channel === 'sms' ? t('mail.optin.sms', SMS_TEXT) : t('mail.optin.email', EMAIL_TEXT);
  }
  // Resolves true/false, never rejects: a sign-up must not break the page it sits on.
  function subscribe(p) {
    var body = {
      source: p.source,
      email: p.email || null,
      phone: p.phone || null,
      email_optin: !!p.email_optin,
      sms_optin: !!p.sms_optin,
      lang: lang(),
      path: location.pathname,
      website: p.website || '',
      consent_text_email: p.email_optin ? (p.source === 'footer'
        ? t('footer.news.h', 'Deals and new drops') + ' - ' + t('footer.news.p', 'A couple of emails a month. Unsubscribe anytime.')
        : consentText('email')) : null,
      consent_text_sms: p.sms_optin ? consentText('sms') : null
    };
    try {
      return fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
    } catch (_) { return Promise.resolve(false); }
  }
  return { subscribe: subscribe, consentText: consentText, lang: lang, t: t };
})();
window.SP_MAILING = SP_MAILING;

// Inject sitewide LocalBusiness + Service schema for SEO + rich-result eligibility.
// Real values pulled from Imprimerie Singhs Print GBP listing + legal entity records.
// Legal entity: 95558110 QUEBEC INC.  NEQ: 1181573313.
// GST: 71581 7169 RT0001  |  QST: 1233348101 TQ0001
// Inject Google Search Console verification tag sitewide.
function loadSearchConsoleVerification() {
  if (document.getElementById('gsc-verify')) return;
  var meta = document.createElement('meta');
  meta.id = 'gsc-verify';
  meta.name = 'google-site-verification';
  meta.content = 'T6ALkpsK-HLL-gl9L-i_rCc-V6-WxEzwsupcnFELLWo';
  document.head.appendChild(meta);
}

function loadSchema() {
  if (document.getElementById('singhsprint-schema')) return;
  var schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ClothingStore",
        "@id": "https://www.singhsprint.com/#business",
        "name": "Imprimerie Singhs Print",
        "alternateName": ["Singhs Print", "95558110 QUEBEC INC"],
        "legalName": "95558110 QUEBEC INC",
        "vatID": "1181573313",
        "image": "https://www.singhsprint.com/images/storefront.jpg",
        "logo": "https://www.singhsprint.com/images/logo.png",
        "url": "https://www.singhsprint.com/",
        "telephone": "+1-438-544-3800",
        "email": "sales@singhsprint.com",
        "priceRange": "$$",
        "description": "Montreal custom apparel printer specializing in bulk workwear, staff uniforms, corporate swag, and event merchandise. DTG, DTF, and embroidery decoration. Quebec-registered NEQ 1181573313.",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "83 rue Sainte-Anne",
          "addressLocality": "Sainte-Anne-de-Bellevue",
          "addressRegion": "QC",
          "postalCode": "H9X 1L9",
          "addressCountry": "CA"
        },
        "geo": { "@type": "GeoCoordinates", "latitude": "45.4042", "longitude": "-73.9485" },
        "openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday"],"opens":"10:00","closes":"16:00"},{"@type":"OpeningHoursSpecification","dayOfWeek":["Saturday","Sunday"],"opens":"12:00","closes":"16:00"}],
        "identifier": [
          { "@type": "PropertyValue", "propertyID": "NEQ", "value": "1181573313" },
          { "@type": "PropertyValue", "propertyID": "GST", "value": "71581 7169 RT0001" },
          { "@type": "PropertyValue", "propertyID": "QST", "value": "1233348101 TQ0001" }
        ],
        "areaServed": [
          { "@type": "City", "name": "Montreal" },
          { "@type": "City", "name": "Laval" },
          { "@type": "City", "name": "Longueuil" },
          { "@type": "AdministrativeArea", "name": "West Island" }
        ],
        "sameAs": ["https://www.instagram.com/singhsprint", "https://maps.app.goo.gl/FX8o2QEvQzngxeiv7"],
        "makesOffer": [
          { "@type": "Offer", "name": "Custom T-Shirt Printing - Bulk",
            "priceSpecification": { "@type": "UnitPriceSpecification", "price": "9.95", "priceCurrency": "CAD", "unitText": "per unit at 200+ qty", "minPrice": "9.95", "maxPrice": "29.95" } },
          { "@type": "Offer", "name": "Custom Hoodie Printing - Bulk",
            "priceSpecification": { "@type": "UnitPriceSpecification", "price": "24.95", "priceCurrency": "CAD", "unitText": "per unit at 200+ qty", "minPrice": "24.95", "maxPrice": "49.95" } },
          { "@type": "Offer", "name": "Embroidered Caps & Toques - Bulk",
            "priceSpecification": { "@type": "UnitPriceSpecification", "price": "15.95", "priceCurrency": "CAD", "unitText": "per unit at 200+ qty", "minPrice": "15.95", "maxPrice": "32.95" } },
          { "@type": "Offer", "name": "Long-Sleeve Bulk Printing",
            "priceSpecification": { "@type": "UnitPriceSpecification", "price": "13.95", "priceCurrency": "CAD", "unitText": "per unit at 200+ qty", "minPrice": "13.95", "maxPrice": "36.95" } }
        ]
      },
      {
        "@type": "Service",
        "@id": "https://www.singhsprint.com/#uniform-program",
        "name": "Managed Uniform Program",
        "provider": { "@id": "https://www.singhsprint.com/#business" },
        "areaServed": { "@type": "City", "name": "Montreal" },
        "serviceType": "Custom apparel program for corporate, hospitality, construction, school, and event clients",
        "termsOfService": "Full payment to start production. Net 30 for repeat accounts and standing programs.",
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "Industry uniform programs",
          "itemListElement": [
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Construction & Trades Workwear" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Restaurant & Hospitality Staff Uniforms" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Corporate Onboarding & Tech Swag" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Charity Run & Event Apparel" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "School & Sports Team Spirit Wear" } }
          ]
        }
      },
      // WebSite entity with SiteLinks SearchAction so Google can render
      // a sitelinks search box for our brand. The /catalog page is the
      // canonical search target.
      {
        "@type": "WebSite",
        "@id": "https://www.singhsprint.com/#website",
        "url": "https://www.singhsprint.com/",
        "name": "Singhs Print",
        "publisher": { "@id": "https://www.singhsprint.com/#business" },
        "potentialAction": {
          "@type": "SearchAction",
          "target": { "@type": "EntryPoint", "urlTemplate": "https://www.singhsprint.com/catalog.html?q={search_term_string}" },
          "query-input": "required name=search_term_string"
        },
        "inLanguage": ["en-CA", "fr-CA"]
      },
      // FAQPage — surfaces our homepage FAQ in Google's enriched results.
      // The questions/answers mirror the index.html "Frequently asked"
      // block (kept short to avoid Search Console "duplicate content"
      // penalties; full answers live on /guides/).
      {
        "@type": "FAQPage",
        "@id": "https://www.singhsprint.com/#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What is the minimum order quantity?",
            "acceptedAnswer": { "@type": "Answer", "text": "Our minimum is 6 printed pieces of an item, or 12 embroidered, any mix of colours and sizes." }
          },
          {
            "@type": "Question",
            "name": "How long does a typical order take?",
            "acceptedAnswer": { "@type": "Answer", "text": "Standard turnaround is 5-10 business days from approved artwork. Rush is available on in-stock items: printed orders in 4 business days for 25% extra or 3 business days for 50% extra, embroidered orders in 5 business days for 50% extra." }
          },
          {
            "@type": "Question",
            "name": "Do you supply the blanks or can I bring my own?",
            "acceptedAnswer": { "@type": "Answer", "text": "Both. We carry 4,600 blank styles including Gildan, Bella+Canvas and Comfort Colors, and we also decorate customer-supplied garments at a per-piece print rate." }
          },
          {
            "@type": "Question",
            "name": "Do you ship across Canada?",
            "acceptedAnswer": { "@type": "Answer", "text": "Yes. Local pickup or delivery in the Montreal/Laval/West Island area is free at our standard volumes; we ship Canada-wide." }
          },
          {
            "@type": "Question",
            "name": "What file formats do you need for artwork?",
            "acceptedAnswer": { "@type": "Answer", "text": "Vector files (.ai, .eps, .pdf, .svg) are best. We also work with high-res PNG at 300 DPI on a transparent background. We'll redraw lower-res art for a one-time fee." }
          }
        ]
      },
      // ProfessionalService — Google sometimes prefers this richer type
      // for B2B suppliers; we keep the ClothingStore entity for retail
      // discoverability and add this as a sibling without overlap.
      {
        "@type": "ProfessionalService",
        "@id": "https://www.singhsprint.com/#b2b",
        "name": "Singhs Print - B2B Custom Apparel & Procurement",
        "parentOrganization": { "@id": "https://www.singhsprint.com/#business" },
        "url": "https://www.singhsprint.com/businesses",
        "telephone": "+1-438-544-3800",
        "email": "sales@singhsprint.com",
        "description": "Net-30 terms, master service agreements, and standing apparel programs for Montreal-area corporate, hospitality, construction, and event clients.",
        "areaServed": [
          { "@type": "AdministrativeArea", "name": "Quebec" },
          { "@type": "Country", "name": "Canada" }
        ],
        "paymentAccepted": ["Net 30", "Net 60 (approved accounts)", "Credit card", "EFT", "Wire transfer"]
      }
    ]
  };
  var s = document.createElement('script');
  s.type = 'application/ld+json';
  s.id = 'singhsprint-schema';
  s.textContent = JSON.stringify(schema);
  document.head.appendChild(s);
}

// =====================================================================
// Sitewide mobile simplification — injected once on every page.
//
// Brand cues we PRESERVE:
//   • Playfair Display for headings, Inter for body
//   • Highlight yellow (#e8ff3c) for accents
//   • Ink #1a1a1a / cream #fafaf7 / soft #888 palette
//   • Conversational copy, generous serif headlines on desktop
//
// What this trims on phones:
//   • Section vertical padding: 60–80px → 32–44px
//   • H1/H2 capped via clamp() so they don't dwarf the viewport
//   • Multi-col grids → 1–2 col stacks
//   • Card padding tightened
//   • Eyebrow labels shrunk so they whisper, not shout
//   • Hero photo aspect cropped slightly on tiny screens
//   • Sticky bars get safe-area bottom inset on notched phones
// =====================================================================
function loadMobileTrim() {
  if (document.getElementById('sp-mobile-trim')) return;
  var s = document.createElement('style');
  s.id = 'sp-mobile-trim';
  s.textContent = ''
    // -------- Phones (≤ 480px) --------
    + '@media (max-width:480px){'
    // Defensive — prevents any oversized child (wide tables, fixed-
    // width images) from causing the whole page to scroll horizontally.
    // Pages that need a horizontal scroll do it on a wrapper, not body.
    //
    // 2026-07-26: the clip is on <html> only. Putting overflow-x on BODY
    // makes body's overflow-y compute to `auto`, which turns body into a
    // scroll container — and then every position:sticky descendant resolves
    // against body's scrollport (the whole document) instead of the
    // viewport, so it never sticks. Clipping at <html> gives the same
    // horizontal protection with no sticky side-effect.
    +   'html{overflow-x:hidden !important;max-width:100vw}'
    +   'body{max-width:100vw}'
    +   '.section,section.section{padding:32px 0 !important}'
    // Headings: tighter scale + balance
    +   'h1{font-size:clamp(1.9rem,7vw,2.6rem) !important;line-height:1.15 !important;text-wrap:balance}'
    +   'h2{font-size:clamp(1.45rem,5.2vw,1.95rem) !important;line-height:1.2 !important;text-wrap:balance}'
    +   'h3{font-size:clamp(1.05rem,4vw,1.25rem) !important;line-height:1.25 !important}'
    +   '.label,.eyebrow{font-size:.66rem !important;letter-spacing:.08em !important}'
    +   '.subhead{font-size:.95rem !important;line-height:1.55 !important;max-width:none !important}'
    // Containers — a hair tighter so cards reach the screen edge cleanly
    +   '.container{padding-left:18px !important;padding-right:18px !important}'
    // Buttons: chunky enough to tap, not so big they dominate
    +   '.btn{padding:11px 20px !important;font-size:.92rem !important}'
    +   '.btn-sm{padding:9px 16px !important;font-size:.85rem !important}'
    +   '.cta-buttons{gap:8px !important;flex-wrap:wrap}'
    +   '.cta-buttons .btn{flex:1 1 auto;min-width:140px;justify-content:center}'
    // Card padding generally chiller on phones
    +   '.card,.review-card,.why-card,.service-card,.segment-card,.form-card{padding:18px !important}'
    +   '.review-card p{font-size:.88rem !important;line-height:1.55 !important}'
    // Grids: anything ≥3-col collapses to 1 or 2 on phones
    +   '.services-grid,.process-grid,.why-grid,.win-grid,.two-col,.benefits-grid{grid-template-columns:1fr !important;gap:14px !important}'
    +   '.segments-grid,.reviews-grid{grid-template-columns:1fr !important;gap:14px !important}'
    // Forms — less white space inside dense steps
    +   '.form-row{grid-template-columns:1fr !important;gap:10px !important}'
    +   'input[type="text"],input[type="email"],input[type="tel"],input[type="number"],input[type="date"],select,textarea{font-size:16px !important}'  // iOS won't zoom on focus
    // Sticky bottom bars respect notched phone home-indicator
    +   '.sticky-cta,.cart-bar,#cartBar{padding-bottom:calc(12px + env(safe-area-inset-bottom)) !important}'
    // Live-price strip on the quote page floats at the bottom of the
    // viewport on mobile so the customer always sees their current
    // per-unit + total while filling out the form. Pattern source:
    // Stripe Checkout floor, Shopify cart drawer.
    +   '#livePriceStrip[style*="display: block"],#livePriceStrip[style*="display:block"]{'
    +     'position:fixed !important;left:12px !important;right:12px !important;bottom:0 !important;'
    +     'margin:0 !important;z-index:990;'
    +     'padding:12px 14px calc(12px + env(safe-area-inset-bottom)) !important;'
    +     'border-radius:14px 14px 0 0 !important;'
    +     'box-shadow:0 -8px 24px rgba(0,0,0,.18) !important;'
    +     'max-height:30vh;overflow:hidden;'
    +   '}'
    // When strip is sticky at the bottom, pad the form so the last
    // button isn't trapped under the strip.
    +   '.form-section,.form-card{padding-bottom:calc(120px + env(safe-area-inset-bottom)) !important}'
    // Tighten the strip's internal text on phones.
    +   '#livePriceStrip > div[style*="font-size:.7rem"]{margin-bottom:2px !important}'
    +   '#livePriceUnit{font-size:1.2rem !important}'
    +   '#livePriceTotal{font-size:1.4rem !important}'
    +   '#livePriceStrip [style*="margin-top:10px"]{display:none !important}'  // hide the long disclaimer
    // Hero — universal trim for any page with a hero block
    +   '.hero{padding:24px 0 36px !important}'
    +   '.hero .subhead{margin-bottom:18px !important}'
    +   '.hero-buttons{margin-bottom:16px !important}'
    // Trust-bar used to hide on mobile because it duplicated the 6-name
    // static strip with the proof-bar. Now it's an 18-name kinetic ticker
    // that does something the proof-bar can't — surfaces actual client
    // names auto-scrolling. Strong social signal on a viewport where
    // attention is precious, so it stays. Just tighten the vertical
    // padding so it doesn't push too much above the fold.
    +   '.trust-bar{padding:18px 0 !important}'
    // ---------- iOS-style scroll-snap carousels ----------
    // 8 product cards × 2-col grid = ~1,400px of scroll. As a
    // horizontal carousel it's ~340px and reads as native (App Store
    // / Apple Music pattern). Same treatment for the 3 service cards
    // and 6 why-us cards. Each card is sized to leave a peek of the
    // next so users instantly recognize it as swipeable.
    // Products grid stays a stacked 2-col on mobile — carousels hide
    // content and hurt browse-and-pick conversion. Services + why-us
    // (explainer cards, not items to compare) keep the scroll-snap pattern.
    +   '.services-grid,.why-grid{'
    +     'display:flex !important;'
    // overflow-y MUST be hidden, not visible. Per spec, `visible` computes to
    // `auto` as soon as the other axis is auto/scroll/hidden -- so declaring
    // visible here silently made the carousel VERTICALLY scrollable too.
    // Measured at 390px: scrollHeight 380 vs clientHeight 364, i.e. 16px of
    // vertical scroll inside the strip. A thumb dragging up on a service card
    // moved the carousel instead of the page, which is what "it messes up the
    // scroll" means. overscroll-behavior stops the horizontal swipe chaining
    // out to the page at the ends.
    +     'overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;'
    +     'scroll-snap-type:x mandatory;'
    +     '-webkit-overflow-scrolling:touch;'
    +     'scroll-padding:0 18px;'
    +     'gap:12px !important;'
    +     'padding:6px 18px 30px !important;'
    +     'margin:0 -18px !important;'
    +     'scrollbar-width:none;'
    +     'grid-template-columns:none !important;'
    +   '}'
    +   '.services-grid::-webkit-scrollbar,.why-grid::-webkit-scrollbar{display:none}'
    +   '.services-grid > *,.why-grid > *{'
    +     'flex:0 0 82%;'
    +     'scroll-snap-align:center;'
    +     'scroll-snap-stop:always;'
    +     'min-width:0;'
    +   '}'
    +   '.services-grid,.why-grid{'
    +     '-webkit-mask-image:linear-gradient(to right,#000 92%,transparent 100%);'
    +             'mask-image:linear-gradient(to right,#000 92%,transparent 100%);'
    +   '}'
    + '}'
    // -------- Tiny screens (≤ 360px) — go a step further --------
    + '@media (max-width:360px){'
    +   '.section,section.section{padding:26px 0 !important}'
    +   '.container{padding-left:14px !important;padding-right:14px !important}'
    +   '.btn{padding:10px 16px !important;font-size:.88rem !important}'
    +   'h1{font-size:clamp(1.55rem,7vw,2rem) !important}'
    +   'h2{font-size:clamp(1.25rem,5.5vw,1.7rem) !important}'
    + '}';
  document.head.appendChild(s);
}

// =====================================================================
// Sitewide sticky "Get a Quote" bar. Injected on every mobile page
// EXCEPT /quote (already in the flow) and /order/* (post-conversion).
// Persistent yellow pill at the bottom; respects the iPhone home
// indicator via env(safe-area-inset-bottom). High-leverage CRO move:
// previously only the homepage had a sticky CTA; about/portfolio/etc
// forced the user to scroll 7,000+ px back up to convert.
// =====================================================================
function loadStickyCTA() {
  if (document.getElementById('sp-sticky-cta')) return;
  // Vercel's cleanUrls redirects /catalog.html to /catalog, so the suffix is
  // never seen in production; it IS seen when the page is served some other
  // way (a local file, a test harness), and then the skips below missed and
  // this bar sat on top of the catalogue's own cart bar.
  var path = (location.pathname || '/').toLowerCase().replace(/\.html$/, '');
  // Skip if user is already on the quote flow or post-conversion pages.
  if (path === '/quote' || path === '/quote/' || path.indexOf('/quote/') === 0) return;
  if (path === '/order' || path === '/order/' || path.indexOf('/order/') === 0) return;
  // /get-a-price is one short form with its own button; a second bar would sit on it.
  if (path === '/get-a-price' || path === '/fr/get-a-price') return;
  // /toques (FR /fr/tuques), the toque mailing page, ends in its own form.
  if (path === '/toques' || path === '/fr/tuques') return;
  // /catalog has its own sticky cart bar at the bottom — adding our generic
  // CTA on top of it causes them to overlap on mobile. Skip on catalog too.
  if (path === '/catalog' || path === '/catalog/' || path.indexOf('/catalog/') === 0) return;
  if (path === '/fr/catalog' || path === '/fr/catalog/' || path.indexOf('/fr/catalog/') === 0) return;
  // /jerseys is its own build-a-team → quote flow (with "Add team to quote"
  // + "Choose your sport"), so the generic "Get a Quote" bar is redundant and
  // overlaps the grid — skip it like /catalog.
  if (path === '/jerseys' || path === '/jerseys/' || path.indexOf('/jerseys/') === 0) return;
  if (path === '/fr/jerseys' || path === '/fr/jerseys/' || path.indexOf('/fr/jerseys/') === 0) return;
  // Homepage already has its own .sticky-cta in source; skip to avoid double-up.
  if (document.querySelector('.sticky-cta')) return;

  // Inject styles once.
  if (!document.getElementById('sp-sticky-cta-styles')) {
    var s = document.createElement('style');
    s.id = 'sp-sticky-cta-styles';
    s.textContent = ''
      + '.sp-sticky-cta{display:none}'
      + '@media (max-width:760px){'
      +   '.sp-sticky-cta{'
      +     'display:flex;position:fixed;left:12px;right:12px;bottom:0;z-index:980;'
      +     'background:#1a1a1a;color:#fff;'
      +     'border-radius:14px 14px 0 0;'
      +     'box-shadow:0 -8px 22px rgba(0,0,0,.18);'
      +     'padding:11px 14px calc(11px + env(safe-area-inset-bottom));'
      +     'align-items:center;justify-content:space-between;gap:10px;'
      +     'font-family:inherit;'
      +   '}'
      +   '.sp-sticky-cta__label{font-size:.82rem;font-weight:600;color:#fff;line-height:1.2}'
      +   '.sp-sticky-cta__sub{font-size:.66rem;color:#999;display:block;margin-top:1px;letter-spacing:.02em}'
      +   '.sp-sticky-cta__btn{'
      +     'background:#e8ff3c;color:#1a1a1a;text-decoration:none;'
      +     'padding:9px 16px;border-radius:50px;font-weight:700;font-size:.86rem;'
      +     'white-space:nowrap;flex-shrink:0;'
      +   '}'
      +   '.sp-sticky-cta__btn:hover{background:#d8f02a}'
      // Push page content above the bar so the footer isn't trapped.
      // We add this only to <body> AFTER injection (via a class) so
      // pages where the bar doesn't render don't get a stray gap.
      +   'body.sp-has-sticky-cta{padding-bottom:calc(68px + env(safe-area-inset-bottom)) !important}'
      + '}';
    document.head.appendChild(s);
  }

  var bar = document.createElement('div');
  bar.id = 'sp-sticky-cta';
  bar.className = 'sp-sticky-cta';
  bar.setAttribute('role', 'complementary');
  bar.innerHTML = ''
    + '<div>'
    +   '<div class="sp-sticky-cta__label" data-i18n="sticky.label">Ready when you are</div>'
    +   '<div class="sp-sticky-cta__sub" data-i18n="sticky.sub">From 6 pieces · 5-10 day turnaround</div>'
    + '</div>'
    + '<a href="/quote" class="sp-sticky-cta__btn" data-i18n="sticky.cta">Get a Quote →</a>';
  document.body.appendChild(bar);
  // Add the class to body so the .sp-has-sticky-cta padding rule applies.
  document.body.classList.add('sp-has-sticky-cta');
}

// =====================================================================
// Mid-page CTA — long-form pages otherwise force the reader to scroll
// 7,000+ px to reach the final CTA. Industry standard is to surface a
// conversion moment roughly halfway through the article so reading
// momentum doesn't die. Same data Stripe, Linear, and Notion content
// teams optimize against.
//
// Finds the H2 closest to 50 % of the article content height and
// injects a brand-styled card after it. Skips: homepage, /catalog,
// /quote, /order, /businesses/rfp (those already have prominent CTAs).
// =====================================================================
function loadMidPageCTA() {
  if (document.getElementById('sp-mid-cta')) return;
  // Pages built by scripts/build_business_pages.py carry their own quote
  // ticket in the fold and a closing CTA, and their sections are grids the
  // card would land inside.
  if (document.querySelector('main.bp')) return;
  var path = (location.pathname || '/').toLowerCase();
  var triggers = ['/guides/', '/industries/', '/about', '/portfolio'];
  var match = triggers.some(function (p) { return path.indexOf(p) === 0; });
  if (!match) return;

  // Inject styles once.
  if (!document.getElementById('sp-mid-cta-styles')) {
    var s = document.createElement('style');
    s.id = 'sp-mid-cta-styles';
    s.textContent = ''
      + '.sp-mid-cta{'
      +   'background:#1a1a1a;color:#fff;border-radius:18px;padding:24px 22px;'
      +   'margin:32px auto;max-width:680px;'
      +   'box-shadow:0 6px 20px rgba(0,0,0,.08);'
      +   'position:relative;overflow:hidden;'
      + '}'
      + '.sp-mid-cta::before{'
      +   'content:"";position:absolute;top:-40px;right:-40px;width:140px;height:140px;'
      +   'background:radial-gradient(circle,rgba(232,255,60,.18) 0%,transparent 70%);'
      +   'pointer-events:none;'
      + '}'
      + '.sp-mid-cta__eyebrow{'
      +   'display:inline-block;background:#e8ff3c;color:#1a1a1a;'
      +   'font-size:.65rem;font-weight:700;letter-spacing:.08em;'
      +   'text-transform:uppercase;padding:4px 10px;border-radius:50px;'
      +   'margin-bottom:12px;'
      + '}'
      + '.sp-mid-cta__title{'
      +   'font-family:"Playfair Display",Georgia,serif;font-weight:800;'
      +   'font-size:1.4rem;line-height:1.2;margin:0 0 8px;color:#fff;'
      + '}'
      + '.sp-mid-cta__copy{font-size:.92rem;color:#bbb;line-height:1.55;margin:0 0 16px}'
      + '.sp-mid-cta__row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}'
      + '.sp-mid-cta__btn{'
      +   'background:#e8ff3c;color:#1a1a1a;text-decoration:none;'
      +   'padding:11px 20px;border-radius:50px;font-weight:700;font-size:.92rem;'
      +   'display:inline-flex;align-items:center;gap:6px;'
      + '}'
      + '.sp-mid-cta__btn:hover{background:#d8f02a}'
      + '.sp-mid-cta__alt{color:#aaa;text-decoration:none;font-size:.86rem;font-weight:500}'
      + '.sp-mid-cta__alt:hover{color:#fff}'
      + '@media (max-width:480px){'
      +   '.sp-mid-cta{margin:24px 0;padding:20px 18px;border-radius:14px}'
      +   '.sp-mid-cta__title{font-size:1.2rem}'
      +   '.sp-mid-cta__copy{font-size:.88rem}'
      +   '.sp-mid-cta__btn{width:100%;justify-content:center}'
      +   '.sp-mid-cta__alt{width:100%;text-align:center;padding-top:4px}'
      + '}';
    document.head.appendChild(s);
  }

  // Find the article container — prefer .article-content, .content,
  // or fall back to <main>, then <body>. Article H2s are the anchor
  // points; we drop the card after the one closest to 50% scroll.
  var article = document.querySelector('.article-content, article, main')
              || document.querySelector('.section') || document.body;
  if (!article) return;
  var h2s = article.querySelectorAll('h2');
  if (h2s.length < 2) return;  // need >=2 sections to have a midpoint

  var articleTop = article.getBoundingClientRect().top + window.scrollY;
  var articleEnd = articleTop + article.scrollHeight;
  var midpoint   = articleTop + (article.scrollHeight / 2);

  // Pick the H2 whose position is closest to (but not past) midpoint.
  var bestH2 = h2s[0];
  var bestDelta = Infinity;
  Array.prototype.forEach.call(h2s, function (h) {
    var y = h.getBoundingClientRect().top + window.scrollY;
    if (y < midpoint) {
      var d = midpoint - y;
      if (d < bestDelta) { bestDelta = d; bestH2 = h; }
    }
  });
  // Don't put the CTA after the LAST H2 — that's too close to the
  // page's existing final CTA. Aim for ~50 % depth.
  if (bestH2 === h2s[h2s.length - 1]) bestH2 = h2s[Math.max(0, h2s.length - 2)];

  // Build + insert. The card sits after the H2's section block, not
  // the H2 itself — we find the next section-level container or end-
  // of-paragraphs to slot in cleanly.
  var anchor = bestH2;
  // Walk forward 2-3 paragraphs so the CTA doesn't sit immediately under the heading.
  for (var i = 0; i < 3 && anchor.nextElementSibling; i++) {
    var next = anchor.nextElementSibling;
    if (!next || next.tagName === 'H2') break;
    anchor = next;
  }

  var card = document.createElement('div');
  card.id = 'sp-mid-cta';
  card.className = 'sp-mid-cta';
  card.innerHTML = ''
    + '<span class="sp-mid-cta__eyebrow" data-i18n="midcta.eyebrow">Quick check</span>'
    + '<h3 class="sp-mid-cta__title" data-i18n="midcta.title">Got a project like this in mind?</h3>'
    + '<p class="sp-mid-cta__copy" data-i18n="midcta.copy">Send us the details and we\'ll come back with a quote, mockup timeline, and price within the hour.</p>'
    + '<div class="sp-mid-cta__row">'
    +   '<a href="/quote" class="sp-mid-cta__btn" data-i18n="midcta.btn">Get a free quote →</a>'
    +   '<a href="tel:4385443800" class="sp-mid-cta__alt" data-i18n="midcta.alt">or call 438-544-3800</a>'
    + '</div>';
  anchor.parentNode.insertBefore(card, anchor.nextSibling);
}

// =====================================================================
// FUNNEL ANALYTICS
// ---------------------------------------------------------------------
// A pluggable tracker that fires PostHog / GTM / Plausible / Vercel
// events at the key conversion points across the public site. We
// install nothing by default — `window.spTrack(event, props)` is the
// single entry-point; if a real tracker library is loaded later we
// proxy to it. This lets the rest of the codebase commit to event
// names ("cta_click", "form_step_advance", "form_submit") without
// being coupled to a specific vendor.
// =====================================================================
function loadAnalytics() {
  if (window.spTrack) return; // already initialised
  // Event queue so events fired before a real tracker loads aren't lost.
  window.__spEventQueue = window.__spEventQueue || [];
  window.spTrack = function(event, props) {
    if (!event) return;
    props = props || {};
    try {
      // PostHog (window.posthog is created by the official snippet)
      if (window.posthog && typeof window.posthog.capture === 'function') {
        window.posthog.capture(event, props);
      }
      // GTM / GA4 dataLayer
      if (window.dataLayer && typeof window.dataLayer.push === 'function') {
        window.dataLayer.push(Object.assign({ event: event }, props));
      }
      // GA4 direct (gtag.js) — without GTM, dataLayer pushes alone never
      // reach GA4, so forward through SP_GTAG.event(). page_view is skipped
      // because the gtag config already auto-sends it (send_page_view:true).
      if (event !== 'page_view' && window.SP_GTAG && typeof window.SP_GTAG.event === 'function') {
        window.SP_GTAG.event(event, props);
      }
      // Plausible custom event
      if (typeof window.plausible === 'function') {
        window.plausible(event, { props: props });
      }
      // Vercel Web Analytics
      if (window.va && typeof window.va === 'function') {
        try { window.va('event', { name: event, data: props }); } catch(e){}
      }
    } catch(e) {}
    // Always queue (lets us replay if a tracker mounts later) — capped at 200 to avoid leaks.
    if (window.__spEventQueue.length < 200) {
      window.__spEventQueue.push({ t: Date.now(), event: event, props: props });
    }
    // Debug hook — set window.SP_TRACK_DEBUG=true to console.log every event
    if (window.SP_TRACK_DEBUG) console.log('[spTrack]', event, props);
  };

  // page_view on every load. Carries source page so we can stitch funnels.
  var pageId = location.pathname.replace(/\/+$/, '') || '/';
  window.spTrack('page_view', {
    page: pageId,
    url: location.href,
    referrer: document.referrer || null,
    title: document.title
  });

  // Auto-instrument: any `data-sp-track="<eventName>"` element fires
  // that event on click. Lets HTML opt into tracking without writing JS.
  //   <a data-sp-track="cta_hero_quote">Get a quote →</a>
  document.addEventListener('click', function(e) {
    var el = e.target && e.target.closest && e.target.closest('[data-sp-track]');
    if (!el) return;
    var evt = el.getAttribute('data-sp-track');
    var props = {};
    // Pull data-sp-* attributes (besides data-sp-track) into props for context
    Array.prototype.slice.call(el.attributes || []).forEach(function(a) {
      if (a.name && a.name.indexOf('data-sp-') === 0 && a.name !== 'data-sp-track') {
        props[a.name.replace('data-sp-', '')] = a.value;
      }
    });
    if (el.tagName === 'A' && el.href) props.href = el.href;
    if (el.textContent) props.label = el.textContent.trim().slice(0, 60);
    window.spTrack(evt, props);
  }, { capture: true });

  // Auto-instrument: every form submit on the site fires a generic
  // form_submit event with the form's id/action. Page-level code can
  // still call spTrack() directly for richer payloads.
  document.addEventListener('submit', function(e) {
    var f = e.target;
    if (!f || f.tagName !== 'FORM') return;
    window.spTrack('form_submit', {
      form_id: f.id || null,
      form_action: f.getAttribute('action') || null
    });
  }, true);
}

// =====================================================================
// loadProductModal — sitewide product-detail popup, shared across pages.
//
// Triggered on any element that has  data-modal-style="64000"  (or
// equivalent supplier style number). The element keeps its normal
// `href` as a fallback for crawlers and no-JS visitors. JS hijacks
// the click and opens a lightweight modal that fetches the product
// from /api/catalog?q=<style>, renders image + brand + name + price,
// and offers two CTAs: "Add to quote" (jumps into the quote builder
// with the product preloaded) and "Open full catalogue" (the
// original href the element pointed at).
//
// Used on the industry landing pages to surface the canonical Gildan
// blank (most popular pick) before sending the visitor into the
// broader catalog. Editable per-card via data attributes:
//   data-modal-style="64000"    -- supplier style number to fetch
//   data-modal-fallback="/catalog?type=tshirt"  -- explicit "Open full
//                                  catalogue" target; defaults to the
//                                  element's own href if not provided
// =====================================================================
function loadProductModal() {
  if (document.getElementById('sp-product-modal')) return;

  // Inject styles once. Scoped under .sp-pm so they can't bleed.
  var st = document.createElement('style');
  st.id = 'sp-product-modal-styles';
  st.textContent = [
    '.sp-pm{position:fixed;inset:0;z-index:1300;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(20,20,20,.55);backdrop-filter:blur(2px)}',
    '.sp-pm.is-open{display:flex}',
    '.sp-pm__card{background:#fff;border-radius:18px;max-width:640px;width:100%;max-height:88vh;overflow:auto;box-shadow:0 24px 80px rgba(0,0,0,.25);position:relative;font-family:inherit}',
    '.sp-pm__close{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:none;background:rgba(0,0,0,.06);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;color:#1a1a1a;font-size:18px;line-height:1}',
    '.sp-pm__close:hover{background:rgba(0,0,0,.12)}',
    '.sp-pm__grid{display:grid;grid-template-columns:240px 1fr;gap:22px;padding:24px}',
    '.sp-pm__img{width:100%;aspect-ratio:1/1;border-radius:12px;background:#fff;object-fit:contain;padding:4%;display:block}',
    '.sp-pm__brand{font-size:.74rem;letter-spacing:.16em;text-transform:uppercase;color:#888;font-weight:700;margin-bottom:6px}',
    '.sp-pm__name{font-family:Georgia,serif;font-size:1.35rem;line-height:1.2;color:#1a1a1a;margin-bottom:10px}',
    '.sp-pm__meta{font-size:.86rem;color:#666;margin-bottom:14px;line-height:1.5}',
    '.sp-pm__price{display:block;font-size:1.2rem;font-weight:700;color:#1a1a1a;margin-bottom:16px}',
    '.sp-pm__price small{font-size:.74rem;font-weight:400;color:#888;display:block;margin-top:2px}',
    '.sp-pm__cta{display:flex;flex-direction:column;gap:8px}',
    '.sp-pm__cta a{display:inline-flex;align-items:center;justify-content:center;padding:11px 16px;border-radius:50px;text-decoration:none;font-size:.88rem;font-weight:600;transition:all .15s}',
    '.sp-pm__cta a.primary{background:#1a1a1a;color:#fff}',
    '.sp-pm__cta a.primary:hover{background:#333}',
    '.sp-pm__cta a.secondary{background:transparent;color:#1a1a1a;border:1.5px solid #e0e0e0}',
    '.sp-pm__cta a.secondary:hover{border-color:#1a1a1a}',
    '.sp-pm__skel{padding:80px 24px;text-align:center;color:#888;font-size:.9rem}',
    '@media(max-width:520px){.sp-pm__grid{grid-template-columns:1fr;gap:14px;padding:18px}.sp-pm__img{max-width:200px;margin:0 auto}}'
  ].join('');
  document.head.appendChild(st);

  // Modal shell
  var modal = document.createElement('div');
  modal.id = 'sp-product-modal';
  modal.className = 'sp-pm';
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = '<div class="sp-pm__card" role="dialog" aria-modal="true">'
    + '<button class="sp-pm__close" aria-label="Close" onclick="window.__spCloseProductModal()">×</button>'
    + '<div id="sp-pm__body" class="sp-pm__skel">Loading…</div>'
    + '</div>';
  document.body.appendChild(modal);

  // Click outside the card → close
  modal.addEventListener('click', function (e) {
    if (e.target === modal) window.__spCloseProductModal();
  });

  window.__spCloseProductModal = function () {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  var IS_FR = /^\/fr(\/|$)/.test(window.location.pathname);
  function t(en, fr) { return IS_FR ? fr : en; }

  // Cache to avoid re-fetching the same product if the user opens it twice
  var cache = {};

  function render(p, fallbackHref, qty) {
    var body = document.getElementById('sp-pm__body');
    if (!body) return;
    if (!p) {
      body.className = 'sp-pm__skel';
      body.innerHTML = t("Couldn't load this product right now.", 'Impossible de charger ce produit.');
      return;
    }
    var img = (p.hero_image_url || '').replace(/^http:\/\//, 'https://');
    var name  = p.name || p.style_number || ' - ';
    var brand = (p.brand || '').toUpperCase();
    var style = p.style_number || '';
    var colors = (p.color_count != null) ? p.color_count : ((p.colors || []).length);
    var weight = p.weight_oz ? (p.weight_oz + ' oz') : '';
    var fabric = p.fabric || '';
    var price  = p.price_from ? ('$' + Number(p.price_from).toFixed(2) + ' /unit') : '';
    // Footnote tracks whichever qty tier the price was computed at, so the
    // modal reads "1-side print at 200-unit volume" when the card said
    // "/unit at 200+", and "250" when the card was "/unit at 250+".
    var qtyN = (qty && Number(qty) > 0) ? Number(qty) : 50;
    var qtyEn = 'Includes 1-side print at ' + qtyN + '-unit volume';
    var qtyFr = 'Inclut impression 1 côté au volume de ' + qtyN + ' unités';
    var quoteHref = '/quote?product=' + encodeURIComponent(p.product_id || style) + '&qty=' + qtyN;
    body.className = '';
    body.innerHTML = ''
      + '<div class="sp-pm__grid">'
      + (img ? '<img class="sp-pm__img" src="' + img + '" alt="' + name.replace(/"/g,'&quot;') + '" loading="lazy"/>' : '<div class="sp-pm__img"></div>')
      + '<div>'
      +   '<div class="sp-pm__brand">' + brand + (style ? ' &middot; ' + style : '') + '</div>'
      +   '<h3 class="sp-pm__name">' + name + '</h3>'
      +   '<div class="sp-pm__meta">'
      +     (colors ? '<strong>' + colors + '</strong> ' + t('colors', 'couleurs') : '')
      +     (weight ? ' &middot; ' + weight : '')
      +     (fabric ? ' &middot; ' + fabric : '')
      +   '</div>'
      +   (price ? '<span class="sp-pm__price">' + t('From', 'À partir de') + ' ' + price + '<small>' + t(qtyEn, qtyFr) + '</small></span>' : '')
      +   '<div class="sp-pm__cta">'
      +     '<a class="primary" href="' + quoteHref + '">' + t('Add to quote &rarr;', 'Ajouter à la soumission &rarr;') + '</a>'
      +     '<a class="secondary" href="' + fallbackHref + '">' + t('View full catalogue', 'Voir tout le catalogue') + '</a>'
      +   '</div>'
      + '</div>'
      + '</div>';
  }

  window.__spOpenProductModal = function (style, fallbackHref, brand, qty) {
    if (!style) {
      // No style mapped — just navigate to the fallback (filter view).
      if (fallbackHref) window.location.href = fallbackHref;
      return;
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var body = document.getElementById('sp-pm__body');
    body.className = 'sp-pm__skel';
    body.innerHTML = t('Loading…', 'Chargement…');

    // qty drives which volume tier the API computes price_from at. Most
    // industry cards advertise "/unit at 200+" so we default to 200 — that
    // way the modal price matches the card price the customer just saw.
    // Pages with a different tier (e.g. Race Tees @ 250+) set
    // data-modal-qty explicitly on the card.
    var qtyVal = parseInt(qty, 10);
    if (!Number.isFinite(qtyVal) || qtyVal < 1) qtyVal = 200;   // the top break (200+ since 2026-12-09)

    var key = (brand ? brand + '|' : '') + style + '|' + qtyVal;
    if (cache[key]) { render(cache[key], fallbackHref, qtyVal); return; }

    // brand+style disambiguates common style numbers (e.g. "8800" matches
    // both Bella+Canvas Women's Flowy Tank and Gildan DryBlend Polo). When
    // brand is provided, we filter the API search by it AND match the
    // brand on the client too as a safety net.
    var url = 'https://singhsprint-crm.vercel.app/api/catalog?q=' +
              encodeURIComponent(style) + '&limit=8&qty=' + qtyVal;
    if (brand) url += '&brand=' + encodeURIComponent(brand);
    fetch(url, { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var list = (d && d.products) ? d.products : [];
        var norm = function(s) { return (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, ''); };
        var sTarget = norm(style);
        var bTarget = norm(brand);
        // Prefer brand+style exact match → style exact match → first hit.
        var match =
          list.find(function (p) { return norm(p.style_number) === sTarget && (!bTarget || norm(p.brand) === bTarget); }) ||
          list.find(function (p) { return norm(p.style_number) === sTarget; }) ||
          list[0];
        cache[key] = match;
        render(match, fallbackHref, qtyVal);
      })
      .catch(function () { render(null, fallbackHref, qtyVal); });
  };

  // Esc closes
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') window.__spCloseProductModal();
  });

  // Wire up any card on the page that has a data-modal-style attribute.
  // Optional data-modal-brand disambiguates common style numbers.
  // Optional data-modal-qty makes the modal price match the card price
  // (e.g. "/unit at 200+" on the card → qty=200 to the price API).
  // We delegate at document level so newly-injected cards work too.
  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-modal-style]');
    if (!card) return;
    e.preventDefault();
    var style = card.getAttribute('data-modal-style');
    var brand = card.getAttribute('data-modal-brand') || null;
    var qty   = card.getAttribute('data-modal-qty')   || null;
    var fb    = card.getAttribute('data-modal-fallback') || card.getAttribute('href') || '/catalog';
    window.__spOpenProductModal(style, fb, brand, qty);
  }, true);
}

// =========================================================================
// SP_FROM — one ladder behind every "from" price on the site (2026-11-15).
//
// $9.95 is what a t-shirt costs on an order of 200 or more. Five tees are
// $18.95 each, and five is the minimum, so the first price a visitor sees has
// to be one they can get: every "from" number is the 5-9 row, written
// "5 for $18.95 each". The 200+ price is only ever said as a 200+ price.
//
// The numbers come from the OS's engine (GET /api/pricing/homepage-tiers,
// edge-cached 10 min). Before this the homepage cards, the /quote tiles and
// the category pages each typed their own: the homepage said hats $14.95 and
// long sleeves $14.95 while /quote said $15.95 and $13.95.
//
//   <strong data-sp-from="hoodie">5 for $37.95 each</strong>
//   <span data-sp-from="hoodie" data-sp-fmt="at25">$29.95 each at 25+</span>
//   <span data-sp-from="tshirt" data-sp-fmt="bulk">Ordering 200+? As low as $9.95.</span>
//   <span data-sp-price="cap@25">$19.95/ea</span>   (only the number is replaced)
//
// TIERS below is the same ladder baked for first paint and for when the OS
// cannot be reached; scripts/check-from-prices.mjs fails when it, the baked
// text in the pages, and the live endpoint disagree.
// =========================================================================
window.SP_FROM = window.SP_FROM || (function () {
  var TIERS = {
    "tshirt":[[1,4,24.95],[5,11,18.95],[12,23,16.95],[24,49,14.95],[50,99,13.95],[100,149,11.95],[150,199,10.95],[200,99999,9.95]],
    "hoodie":[[1,4,44.95],[5,11,37.95],[12,23,33.95],[24,49,29.95],[50,99,27.95],[100,149,26.95],[150,199,25.95],[200,99999,24.95]],
    "longsleeve":[[1,4,30.95],[5,11,26.95],[12,23,23.95],[24,49,21.95],[50,99,19.95],[100,149,17.95],[150,199,15.95],[200,99999,14.95]],
    "cap":[[1,4,28.95],[5,11,28.95],[12,23,21.95],[24,49,19.95],[50,99,17.95],[100,149,16.95],[150,199,15.95],[200,99999,14.95]],
    "crewneck":[[1,4,41.95],[5,11,34.95],[12,23,30.95],[24,49,26.95],[50,99,24.95],[100,149,23.95],[150,199,22.95],[200,99999,21.95]],
    "polo":[[1,4,31.95],[5,11,27.95],[12,23,24.95],[24,49,22.95],[50,99,20.95],[100,149,18.95],[150,199,16.95],[200,99999,15.95]],
    "joggers":[[1,4,39.95],[5,11,32.95],[12,23,28.95],[24,49,24.95],[50,99,22.95],[100,149,21.95],[150,199,20.95],[200,99999,19.95]],
    "tote":[[1,4,26.95],[5,11,21.95],[12,23,19.95],[24,49,17.95],[50,99,16.95],[100,149,14.95],[150,199,13.95],[200,99999,12.95]],
    "hivis":[[1,4,31.95],[5,11,27.95],[12,23,24.95],[24,49,22.95],[50,99,20.95],[100,149,18.95],[150,199,16.95],[200,99999,15.95]],
    "polo_embroidery":[[1,4,45.95],[5,11,45.95],[12,23,31.95],[24,49,26.95],[50,99,23.95],[100,149,20.95],[150,199,19.95],[200,99999,19.95]]
  };
  var ALIAS = { hat: 'cap', hats: 'cap', sweatpants: 'joggers' };
  var live = false, waiting = [];

  function key(g) {
    g = String(g || '').toLowerCase();
    if (TIERS[g]) return g;
    return (ALIAS[g] && TIERS[ALIAS[g]]) ? ALIAS[g] : null;
  }
  function rowAt(g, qty) {
    var k = key(g); if (!k) return null;
    var rows = TIERS[k];
    for (var i = 0; i < rows.length; i++) if (qty >= rows[i][0] && qty <= rows[i][1]) return rows[i];
    return null;
  }
  function priceAt(g, qty) { var r = rowAt(g, qty); return r ? r[2] : null; }
  function top(g) { var k = key(g); return k ? TIERS[k][TIERS[k].length - 1] : null; }
  // The smallest quantity the shop sells of g: 12 stitched, 6 printed.
  function minFor(g) {
    var k = key(g);
    return (k === 'cap' || k === 'polo_embroidery') ? (window.SP_MIN_EMBROIDERED || 12) : (window.SP_MIN_PRINTED || 6);
  }
  function bandLabel(g, qty) {
    var r = rowAt(g, qty); if (!r) return '';
    // The engine's first row still starts at 5; the label starts where the shop does.
    var lo = Math.max(r[0], Math.min(minFor(g), r[1]));
    return r[1] >= 99999 ? (lo + '+') : (lo + '-' + r[1]);
  }
  function isFr() {
    try { if (window.SP_LANG && window.SP_LANG.getLang) return window.SP_LANG.getLang() === 'fr'; } catch (e) {}
    return /^\/fr(\/|$)/.test(location.pathname) || (document.documentElement.lang || '').toLowerCase().indexOf('fr') === 0;
  }
  function money(n) { return isFr() ? Number(n).toFixed(2).replace('.', ',') + ' $' : '$' + Number(n).toFixed(2); }
  function text(g, fmt) {
    var n = minFor(g), p5 = priceAt(g, n), p25 = priceAt(g, 25), t = top(g), fr = isFr();
    if (fmt === 'at25') return p25 == null ? '' : money(p25) + (fr ? ' chacun à 25+' : ' each at 25+');
    if (fmt === 'bulk') return !t ? '' : (fr ? 'Commande de ' + t[0] + '+? Aussi bas que ' + money(t[2]) + '.' : 'Ordering ' + t[0] + '+? As low as ' + money(t[2]) + '.');
    if (fmt === 'chip') return p5 == null ? '' : n + (fr ? ' pour ' : ' for ') + money(p5);
    return p5 == null ? '' : n + (fr ? ' pour ' : ' for ') + money(p5) + (fr ? ' chacun' : ' each');
  }
  function at(spec) { var m = /^([a-z_]+)@(\d+)$/.exec(String(spec || '')); return m ? [m[1], parseInt(m[2], 10)] : null; }
  function render(root) {
    root = root || document;
    var i, els, el, s, a;
    els = root.querySelectorAll('[data-sp-from]');
    for (i = 0; i < els.length; i++) { el = els[i]; s = text(el.getAttribute('data-sp-from'), el.getAttribute('data-sp-fmt')); if (s) el.textContent = s; }
    els = root.querySelectorAll('[data-sp-price]');
    for (i = 0; i < els.length; i++) {
      el = els[i]; a = at(el.getAttribute('data-sp-price')); if (!a) continue;
      s = priceAt(a[0], a[1]); if (s == null) continue;
      // Swap the number and keep the words around it as the page wrote them
      // ("$19.95/ea", "19,95 $/unité"): the French mirror translates the text,
      // and its attributes have to stay identical to the English page's.
      var mm = /^(\s*\$?)(\d+[.,]\d\d)([\s\S]*)$/.exec(el.textContent || '');
      var fixed = Number(s).toFixed(2);
      el.textContent = mm ? mm[1] + (mm[2].indexOf(',') > -1 ? fixed.replace('.', ',') : fixed) + mm[3] : money(s);
    }
  }
  function valid(rows) {
    if (!Array.isArray(rows) || rows.length < 6) return false;
    for (var i = 0; i < rows.length; i++) if (!Array.isArray(rows[i]) || !(rows[i][2] > 0)) return false;
    return true;
  }
  function load() {
    if (load.started) return; load.started = true;
    try {
      fetch('https://singhsprint-crm.vercel.app/api/pricing/homepage-tiers?d=' + new Date().toISOString().slice(0, 10))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.tiers) return;
          for (var k in j.tiers) if (Object.prototype.hasOwnProperty.call(j.tiers, k) && valid(j.tiers[k])) TIERS[k] = j.tiers[k];
          live = true;
          render();
          var w = waiting; waiting = [];
          w.forEach(function (cb) { try { cb(); } catch (e) {} });
        })
        .catch(function () { /* the baked ladder stands */ });
    } catch (e) {}
  }
  return {
    tiers: TIERS, priceAt: priceAt, bandLabel: bandLabel, top: top, text: text, money: money, render: render, load: load,
    onLive: function (cb) { if (live) cb(); else waiting.push(cb); }
  };
})();

function loadFromPrices() {
  if (!document.querySelector('[data-sp-from],[data-sp-price]')) return;
  window.SP_FROM.render();
  window.SP_FROM.load();
  // The language switch (lang.js) rewrites text; say the prices again in it.
  document.addEventListener('sp-lang-change', function () { window.SP_FROM.render(); });
  // "6 for $X" follows the minimum the OS serves.
  document.addEventListener('sp:site-minimums', function () { window.SP_FROM.render(); });
}

// =========================================================================
// loadLiveReviews — patches every visible "4.7/5 (37 reviews)" / "(37 reviews)"
// / "(37 avis)" instance on the page using the
// live numbers from /api/google-reviews. Build-time script (scripts/sync-
// google-reviews.mjs) handles the same job for SEO + initial render; this
// runtime patcher is the safety net for visitors hitting a stale deploy.
// =========================================================================
// SP_REVIEWS.get() — the single shared fetch for the live Google rating.
//
// Two independent consumers want these numbers on /quote: loadLiveReviews()
// below (the site-wide text patcher) and insertSocial() in quote.js (the
// social-proof strip). Before 2026-07-26 they each called the endpoint
// directly, so every quote page load fired two identical cross-origin
// requests — and the 6h sessionStorage cache only ever suppressed the
// components.js one, because quote.js never read it.
//
// This memoizes the in-flight promise on window, so any number of callers
// on one page share ONE network request regardless of the order they run
// in, and a warm sessionStorage entry skips the request entirely.
//
// Resolves to { rating, count } or null. Never rejects — every consumer is
// decorative and must not have to supply its own .catch().
window.SP_REVIEWS = window.SP_REVIEWS || {
  // What the page shows until the live number lands. The ONE place the site
  // types the rating (scripts/sync-google-reviews.mjs rewrites it with the
  // static pages). quote.js used to carry its own 5.0 / 23 while every other
  // page said 4.7 / 37; it reads this now.
  BAKED: { rating: 4.7, count: 37 },
  get: function () {
    if (window.__spReviewsPromise) return window.__spReviewsPromise;

    // Warm cache — resolve without touching the network.
    try {
      var cached = JSON.parse(sessionStorage.getItem('sp-reviews') || 'null');
      if (cached && cached._t && Date.now() - cached._t < 6 * 3600 * 1000) {
        window.__spReviewsPromise = Promise.resolve({ rating: cached.rating, count: cached.count });
        return window.__spReviewsPromise;
      }
    } catch (_) { /* private mode / bad JSON - fall through to the fetch */ }

    window.__spReviewsPromise = fetch('https://singhsprint-crm.vercel.app/api/google-reviews', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.rating !== 'number' || typeof d.count !== 'number') return null;
        try {
          sessionStorage.setItem('sp-reviews', JSON.stringify({ rating: d.rating, count: d.count, _t: Date.now() }));
        } catch (_) { /* private mode etc. */ }
        return { rating: d.rating, count: d.count };
      })
      .catch(function () { return null; });

    return window.__spReviewsPromise;
  }
};

function loadLiveReviews() {
  window.SP_REVIEWS.get().then(function (d) {
    if (d) patch(d.rating, d.count);
  });

  function patch(rating, count) {
    var ratingStr = Number(rating).toFixed(1);
    var countStr  = String(count);
    // Walk text nodes and rewrite known patterns. Keeps the DOM structure
    // intact and only touches the literal strings.
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var patterns = [
      [/\b\d(?:\.\d)?★ \(\d+ reviews\)/g,   ratingStr + '★ (' + countStr + ' reviews)'],
      [/\b\d(?:\.\d)?\/5 \(\d+ reviews\)/g, ratingStr + '/5 (' + countStr + ' reviews)'],
      [/\b\d(?:\.\d)?\/5 \(\d+ avis\)/g,    ratingStr + '/5 (' + countStr + ' avis)'],
      [/\b\d,\d\/5 \(\d+ avis\)/g,          ratingStr.replace('.', ',') + '/5 (' + countStr + ' avis)'],
      [/\(\d+ reviews\)/g,                  '(' + countStr + ' reviews)'],
      [/\(\d+ Reviews\)/g,                  '(' + countStr + ' Reviews)'],
      [/\(\d+ avis\)/g,                     '(' + countStr + ' avis)'],
    ];
    var node;
    while ((node = walker.nextNode())) {
      var txt = node.nodeValue;
      if (!txt) continue;
      var changed = txt;
      for (var i = 0; i < patterns.length; i++) {
        changed = changed.replace(patterns[i][0], patterns[i][1]);
      }
      if (changed !== txt) node.nodeValue = changed;
    }
  }
}

// The header renders as soon as this file runs, not at DOMContentLoaded.
// Measured 2026-11-11: DOMContentLoaded waits for EVERY deferred script on
// the page to download and run -- quote.js (545 KB), catalog.js (322 KB),
// lang.js (182 KB) -- so on a slower connection the menu bar appeared only
// after the page's biggest script had arrived (/quote: 2.9 s, with quote.js
// taking 2.8 s of it). This file is deferred and listed first, so by the time
// it runs the page is parsed and #nav-placeholder exists; the menu does not
// need to wait for anything else. The rest (footer, CTAs, schema, modal,
// reviews) still runs at DOMContentLoaded, after the page's own scripts, as
// before. A page that loads this file in <head> without defer still gets its
// header at DOMContentLoaded, because the placeholder is not there yet.
function spRenderShell() {
  if (window.__spShellDone) return;
  if (!document.getElementById('nav-placeholder') && document.readyState === 'loading') return;
  window.__spShellDone = true;
  loadSearchConsoleVerification();
  loadAnalytics();
  loadMobileTrim();
  loadPromoLoader();
  loadNav();
  try { performance.mark('sp-nav-rendered'); } catch (e) {}
}
spRenderShell();

// Auto-run when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  spRenderShell();
  loadFooter();
  loadSchema();
  loadStickyCTA();
  loadMidPageCTA();
  loadProductModal();
  loadFromPrices();
  loadLiveReviews();
});

/* ============================================================
   "Text us" floating widget - routes a website message into the
   Singhs Print CRM as an inbound text (Messages inbox + push).
   Self-contained; loaded site-wide via components.js. EN/FR.
   ============================================================ */
(function () {
  if (window.__spTextWidget) return; window.__spTextWidget = true;
  var CRM_URL = 'https://singhsprint-crm.vercel.app/api/widget/text';
  var TEL = '+14385443800';
  var TEL_DISPLAY = '438-544-3800';
  function ready(fn){ if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    var fr = (document.documentElement.lang || '').slice(0,2).toLowerCase() === 'fr' || /\/fr\//.test(location.pathname);
    function T(en, frStr){ return fr ? frStr : en; }
    var css =
      '.sp-tw-btn{position:fixed;right:18px;bottom:18px;z-index:9999;display:inline-flex;align-items:center;gap:8px;background:#1a1a1a;color:#fff;border:none;border-radius:999px;padding:12px 18px;font:600 14px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}' +
      '.sp-tw-btn:hover{opacity:.92}' +
      '.sp-tw-panel{position:fixed;right:18px;bottom:74px;z-index:9999;width:330px;max-width:calc(100vw - 36px);background:#fff;color:#111;border:1px solid #e5e5e5;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.22);overflow:hidden}' +
      '.sp-tw-panel,.sp-tw-panel *{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-sizing:border-box}' +
      '.sp-tw-head{background:#1a1a1a;color:#fff;padding:14px 16px;font-weight:700;font-size:15px;display:flex;justify-content:space-between;align-items:center}' +
      '.sp-tw-head button{background:none;border:none;color:#fff;font-size:20px;line-height:1;cursor:pointer}' +
      '.sp-tw-body{padding:14px 16px}' +
      '.sp-tw-body>p{margin:0 0 10px;font-size:13px;color:#555}' +
      '.sp-tw-body input,.sp-tw-body textarea{width:100%;border:1px solid #ddd;border-radius:9px;padding:9px 11px;font-size:14px;margin-bottom:8px}' +
      '.sp-tw-body textarea{resize:vertical;min-height:64px}' +
      '.sp-tw-send{width:100%;background:#1a1a1a;color:#fff;border:none;border-radius:9px;padding:11px;font-weight:600;font-size:14px;cursor:pointer}' +
      '.sp-tw-send:disabled{opacity:.5;cursor:default}' +
      '.sp-tw-consent{font-size:11px;color:#999;margin-top:8px;line-height:1.4}' +
      '.sp-tw-alt{display:block;text-align:center;font-size:12px;color:#111;margin-top:10px;text-decoration:underline}' +
      '.sp-tw-hp{position:absolute!important;left:-9999px!important}' +
      '.sp-tw-ok{padding:22px 16px;text-align:center;font-size:14px;color:#111}' +
      '@media (max-width:760px){.sp-tw-btn{bottom:calc(80px + env(safe-area-inset-bottom))}.sp-tw-panel{bottom:calc(136px + env(safe-area-inset-bottom))}}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var btn = document.createElement('button');
    btn.className = 'sp-tw-btn'; btn.type = 'button';
    btn.setAttribute('aria-label', T('Text us', 'Ecrivez-nous'));
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg><span>' + T('Text us', 'Texto') + '</span>';
    var panel = document.createElement('div');
    panel.className = 'sp-tw-panel'; panel.style.display = 'none';
    panel.innerHTML =
      '<div class="sp-tw-head">' + T('Text Singhs Print', 'Texto Singhs Print') + '<button type="button" aria-label="Close">&times;</button></div>' +
      '<div class="sp-tw-body">' +
        '<p>' + T("Got a question? Send us a text and we'll reply to your phone.", "Une question? Ecrivez-nous et on repond par texto.") + '</p>' +
        '<input class="sp-tw-name" type="text" placeholder="' + T('Your name (optional)', 'Votre nom (optionnel)') + '">' +
        '<input class="sp-tw-phone" type="tel" inputmode="tel" placeholder="' + T('Your mobile number', 'Votre numero mobile') + '">' +
        '<textarea class="sp-tw-msg" placeholder="' + T('How can we help? (quantities, deadline, etc.)', 'Comment aider? (quantites, echeance...)') + '"></textarea>' +
        '<input class="sp-tw-hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<button class="sp-tw-send" type="button">' + T('Send text', 'Envoyer') + '</button>' +
        '<div class="sp-tw-consent">' + T('By sending, you agree to receive texts about your inquiry.', 'En envoyant, vous acceptez de recevoir des textos.') + '</div>' +
        '<a class="sp-tw-alt" href="sms:' + TEL + '">' + T('Or text us directly: ', 'Ou textez-nous: ') + TEL_DISPLAY + '</a>' +
      '</div>';
    document.body.appendChild(btn); document.body.appendChild(panel);
    var open = false;
    function toggle(v){ open = (v===undefined) ? !open : v; panel.style.display = open ? 'block' : 'none'; }
    btn.addEventListener('click', function(){ toggle(); });
    panel.querySelector('.sp-tw-head button').addEventListener('click', function(){ toggle(false); });
    var send = panel.querySelector('.sp-tw-send');
    send.addEventListener('click', function(){
      var name = panel.querySelector('.sp-tw-name').value.trim();
      var phone = panel.querySelector('.sp-tw-phone').value.trim();
      var msg = panel.querySelector('.sp-tw-msg').value.trim();
      var hp = panel.querySelector('.sp-tw-hp').value.trim();
      var consent = panel.querySelector('.sp-tw-consent');
      if (!phone || !msg) { consent.textContent = T('Please add your number and a message.', 'Ajoutez votre numero et un message.'); return; }
      send.disabled = true; send.textContent = T('Sending...', 'Envoi...');
      fetch(CRM_URL, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name:name, phone:phone, message:msg, page: location.href, company_website: hp }) })
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok:r.ok, j:j }; }); })
        .then(function(res){
          if (!res.ok) { send.disabled=false; send.textContent=T('Send text','Envoyer'); consent.textContent = (res.j && res.j.error) || T('Something went wrong - please call us.', 'Erreur - appelez-nous.'); return; }
          panel.querySelector('.sp-tw-body').innerHTML = '<div class="sp-tw-ok">' + T("Thanks! We got your message and will text you back shortly.", "Merci! On a recu votre message et on vous repond par texto sous peu.") + '</div>';
          if (window.gtag) { try { window.gtag('event', 'web_text_lead'); } catch(e){} }
        })
        .catch(function(){ send.disabled=false; send.textContent=T('Send text','Envoyer'); consent.textContent = T('Network error - please call us.', 'Erreur reseau - appelez-nous.'); });
    });
  });
})();


/* ===================================================================
 * Turnaround toast — 2026-07-31.
 *
 * Decoration method drives lead time and customers kept missing it:
 * DTG runs on our own press while embroidery goes to our contract
 * embroiderer and takes longer. Since 2026-12-13 the fast window is a paid
 * rush (3 or 4 business days printed, 5 embroidered, in-stock blanks only),
 * so the toast gives the standard window and says a rush exists.
 * Quoting the print lead time on an embroidered order was the biggest
 * source of over-promised dates, so every method toggle now says it out
 * loud. Lives here rather than quote.js because the catalog customizer
 * has its own method chips and needs the same behaviour.
 *
 * Renders to <body>: the pickers re-render their surrounding markup on
 * change, which would destroy an inline node mid-animation.
 * =================================================================== */
(function () {
  if (window.spShowTurnaround) return;
  // A white card with a brand-yellow edge (owner, 2026-12-15: the old dark
  // pill with a pulsing dot read as generic). Method on top, the standard
  // window in bold, the rush offer under it.
  var FR = /^fr/i.test(document.documentElement.lang || '');
  var TURNAROUND = FR ? {
    dtg:        { label: 'Impression tissu', days: 'Pr\u00eat en 5 \u00e0 10 jours ouvrables', rush: 'Besoin plus vite? Rush d\u00e8s 3 jours sur les v\u00eatements en stock.' },
    dtf:        { label: 'Impression film',  days: 'Pr\u00eat en 5 \u00e0 10 jours ouvrables', rush: 'Besoin plus vite? Rush d\u00e8s 3 jours sur les v\u00eatements en stock.' },
    embroidery: { label: 'Broderie',         days: 'Pr\u00eat en 7 \u00e0 11 jours ouvrables', rush: 'Besoin plus vite? Rush en 5 jours sur les v\u00eatements en stock.' }
  } : {
    dtg:        { label: 'Fabric Print', days: 'Ready in 5 to 10 business days', rush: 'Need it sooner? Rush from 3 days on in-stock blanks.' },
    dtf:        { label: 'Film Print',   days: 'Ready in 5 to 10 business days', rush: 'Need it sooner? Rush from 3 days on in-stock blanks.' },
    embroidery: { label: 'Embroidery',   days: 'Ready in 7 to 11 business days', rush: 'Need it sooner? Rush in 5 days on in-stock blanks.' }
  };
  var CSS = [
    // At the top of the screen since 2026-12-12: at the bottom it sat on the
    // price and the Add / Save button of the product window (owner).
    '.sp-turnaround{position:fixed;left:50%;top:calc(18px + env(safe-area-inset-top,0px));z-index:2147483646;',
    'width:max-content;min-width:min(300px,calc(100vw - 24px));max-width:calc(100vw - 24px);box-sizing:border-box;',
    'padding:12px 18px 12px 16px;border-radius:12px;background:#fff;border:1px solid #e8e6df;border-left:4px solid #e8ff3c;',
    'color:#1a1a1a;font-family:inherit;line-height:1.35;box-shadow:0 10px 30px rgba(26,26,26,.10);opacity:0;',
    'pointer-events:none;transform:translateX(-50%) translateY(-12px);',
    'transition:opacity .22s ease,transform .22s cubic-bezier(.2,.8,.3,1)}',
    '.sp-turnaround.is-in{opacity:1;transform:translateX(-50%) translateY(0)}',
    '.sp-turnaround__method{display:block;font-size:.66rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#888}',
    '.sp-turnaround__days{display:block;font-size:.95rem;font-weight:700;margin:2px 0 1px}',
    '.sp-turnaround__rush{display:block;font-size:.78rem;font-weight:500;color:#666}',
    '@media (max-width:520px){.sp-turnaround{top:calc(12px + env(safe-area-inset-top,0px));padding:10px 14px 10px 12px}',
    '.sp-turnaround__days{font-size:.88rem}.sp-turnaround__rush{font-size:.74rem}}',
    '@media (prefers-reduced-motion:reduce){.sp-turnaround{transition:opacity .01s linear}}'
  ].join('');
  var timer = null;
  window.spShowTurnaround = function (method) {
    var info = TURNAROUND[String(method || '').toLowerCase()];
    var el = document.getElementById('spTurnaround');
    // 'Not sure' / unknown has no lead time to promise — clear any toast
    // still on screen instead of leaving the last method's number up.
    if (!info) {
      if (timer) clearTimeout(timer);
      if (el) el.classList.remove('is-in');
      return;
    }
    if (!document.getElementById('spTurnaroundCss')) {
      var st = document.createElement('style');
      st.id = 'spTurnaroundCss';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    if (!el) {
      el = document.createElement('div');
      el.id = 'spTurnaround';
      el.className = 'sp-turnaround';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML =
      '<span class="sp-turnaround__method">' + info.label + '</span>' +
      '<span class="sp-turnaround__days">' + info.days + '</span>' +
      (info.rush ? '<span class="sp-turnaround__rush">' + info.rush + '</span>' : '');
    el.classList.remove('is-in');
    void el.offsetWidth;            // restart the entry animation on re-pick
    el.classList.add('is-in');
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { el.classList.remove('is-in'); }, 4200);
  };
})();

// ---------------------------------------------------------------------
// SP_UPLOADS: one way to store artwork, tied to this browser (2026-11-18)
//
// Artwork kept landing in the OS's "Unfinished uploads" though the customer
// had sent it. The quote page re-uploaded every file on each preview and
// again at submit, under a new folder each time, so earlier copies were left
// with no request; and the only way to tie an upload to its request was the
// daily IP hash inside 15 minutes.
//
// Now every upload from every page goes through here:
//   session()      this browser's id: localStorage singhsCartId_v1, the same
//                  id the cart-recovery sync already uses. Sent with each
//                  upload and with the request, so the OS links them by
//                  browser, with no time window.
//   upload(file)   hashes the file (SHA-256) and asks the OS for an upload
//                  URL with the hash; if this browser already stored this
//                  exact file, the OS hands back the stored path and nothing
//                  is uploaded again. Also cached here for the page's life.
//   contact()      the email / phone asked for before "Customize & preview",
//                  sent with every upload so an unfinished one has somebody
//                  to contact. askContactThen(fn) shows the question once.
//   reportFailure  tells the OS a request did not reach it (error, timeout,
//                  Web3Forms fallback), via sendBeacon so it survives the
//                  page navigating away.
//
// Every caller keeps its old path as a fallback: if this object is missing
// or throws, uploads and submits work exactly as before.
// ---------------------------------------------------------------------
(function initSpUploads() {
  var CRM = 'https://singhsprint-crm.vercel.app';
  var UPLOAD_URL_API = CRM + '/api/inbound/upload-url';
  var SIGN_API = CRM + '/api/inbound/upload-url/sign';
  var CONTACT_API = CRM + '/api/inbound/upload-contact';
  var FAILURE_API = CRM + '/api/inbound/failure';
  var SESSION_KEY = 'singhsCartId_v1';
  var CONTACT_KEY = 'sp_upload_contact_v1';
  var CACHE_KEY = 'sp_upload_cache_v1';
  var CACHE_TTL_MS = 6 * 24 * 3600 * 1000;   // signed read URLs live 7 days
  var fr = /^fr/i.test((document.documentElement && document.documentElement.lang) || '');

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function session() {
    var v = lsGet(SESSION_KEY);
    if (v && /^[a-zA-Z0-9_-]{8,64}$/.test(v)) return v;
    var id = '';
    try { if (window.crypto && crypto.randomUUID) id = crypto.randomUUID().replace(/-/g, ''); } catch (e) {}
    if (!id) id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    lsSet(SESSION_KEY, id);
    return id;
  }

  function newAttemptId() {
    try { if (window.crypto && crypto.randomUUID) return 'a' + crypto.randomUUID().replace(/-/g, '').slice(0, 24); } catch (e) {}
    return 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }

  // ---- contact ---------------------------------------------------------
  function contact() {
    try { var c = JSON.parse(lsGet(CONTACT_KEY) || 'null'); return (c && (c.email || c.phone)) ? c : null; } catch (e) { return null; }
  }
  function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim()); }
  function validPhone(s) { return String(s || '').replace(/\D/g, '').length >= 7; }
  function setContact(c) {
    var email = c && validEmail(c.email) ? String(c.email).trim() : null;
    var phone = c && validPhone(c.phone) ? String(c.phone).trim() : null;
    var name = c && c.name ? String(c.name).trim().slice(0, 200) : null;
    if (!email && !phone) return null;
    var prev = contact() || {};
    var next = { email: email || prev.email || null, phone: phone || prev.phone || null, name: name || prev.name || null };
    lsSet(CONTACT_KEY, JSON.stringify(next));
    // Put it on the uploads this browser already made. Best-effort.
    try {
      fetch(CONTACT_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, keepalive: true,
        body: JSON.stringify({ browser_session: session(), email: next.email, phone: next.phone, name: next.name }) }).catch(function () {});
    } catch (e) {}
    return next;
  }
  // Whatever the page's own form already has counts: no need to ask again.
  function contactFromPage() {
    function val(id) { var el = document.getElementById(id); return el && el.value ? el.value : ''; }
    var email = val('email'), phone = val('phone');
    if (validEmail(email) || validPhone(phone)) return setContact({ email: email, phone: phone, name: val('name') });
    return null;
  }

  var T = fr ? {
    title: 'Où devons-nous envoyer votre maquette?',
    sub: 'Votre courriel ou votre numéro, pour vous la renvoyer si la page se ferme.',
    ph: 'Courriel ou téléphone', go: 'Continuer', bad: 'Entrez un courriel ou un numéro de téléphone valide.', close: 'Fermer'
  } : {
    title: 'Where should we send your mockup?',
    sub: 'Your email or number, so we can get it to you if the page closes.',
    ph: 'Email or phone number', go: 'Continue', bad: 'Enter a valid email or phone number.', close: 'Close'
  };

  /**
   * Run `then` once we know how to reach them. Returns true when it had to
   * ask (the caller should stop; `then` runs after they answer), false when
   * a contact is already known (the caller just carries on).
   */
  function askContactThen(then) {
    if (contact() || contactFromPage()) return false;
    if (document.getElementById('spAskContact')) return true;
    var wrap = document.createElement('div');
    wrap.id = 'spAskContact';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'spAskContactTitle');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(26,26,26,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit';
    wrap.innerHTML =
      '<form style="background:#fff;color:#1a1a1a;border-radius:16px;max-width:400px;width:100%;padding:24px 22px;box-shadow:0 10px 40px rgba(0,0,0,.3);position:relative">' +
        '<button type="button" aria-label="' + T.close + '" data-x style="position:absolute;top:10px;right:12px;background:none;border:0;font-size:22px;line-height:1;cursor:pointer;color:#888">×</button>' +
        '<h2 id="spAskContactTitle" style="margin:0 0 6px;font-size:1.15rem;font-weight:800">' + T.title + '</h2>' +
        '<p style="margin:0 0 14px;font-size:.88rem;color:#555;line-height:1.45">' + T.sub + '</p>' +
        '<label for="spAskContactInput" style="position:absolute;left:-9999px">' + T.ph + '</label>' +
        '<input id="spAskContactInput" type="text" inputmode="email" autocomplete="email" placeholder="' + T.ph + '" style="width:100%;box-sizing:border-box;height:46px;border:1px solid #ccc;border-radius:10px;padding:0 14px;font-size:1rem">' +
        '<div data-err role="alert" style="color:#b42318;font-size:.8rem;min-height:1.1em;margin-top:6px"></div>' +
        '<button type="submit" style="margin-top:8px;width:100%;min-height:48px;border:0;border-radius:50px;background:#e8ff3c;color:#1a1a1a;font-weight:800;font-size:.95rem;cursor:pointer">' + T.go + '</button>' +
      '</form>';
    document.body.appendChild(wrap);
    var form = wrap.querySelector('form');
    var input = wrap.querySelector('input');
    var err = wrap.querySelector('[data-err]');
    function close() { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }
    wrap.querySelector('[data-x]').onclick = close;
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (input.value || '').trim();
      var saved = validEmail(v) ? setContact({ email: v }) : (validPhone(v) ? setContact({ phone: v }) : null);
      if (!saved) { err.textContent = T.bad; input.focus(); return; }
      close();
      try { then(); } catch (x) { console.warn('[SP_UPLOADS] continue after contact failed:', x); }
    });
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 30);
    return true;
  }

  // ---- hashing + reuse -------------------------------------------------
  function sha256(file) {
    try {
      if (!file || !window.crypto || !crypto.subtle || typeof file.arrayBuffer !== 'function') return Promise.resolve(null);
      return file.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-256', buf); }).then(function (h) {
        var b = new Uint8Array(h), s = '';
        for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
        return s;
      }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  function cacheRead() { try { return JSON.parse(lsGet(CACHE_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function cacheGet(hash) {
    if (!hash) return null;
    var c = cacheRead()[hash];
    return (c && c.path && Date.now() - (c.at || 0) < CACHE_TTL_MS) ? c : null;
  }
  function cachePut(hash, info) {
    if (!hash || !info || !info.path) return;
    var all = cacheRead(), now = Date.now();
    Object.keys(all).forEach(function (k) { if (!all[k] || now - (all[k].at || 0) > CACHE_TTL_MS) delete all[k]; });
    all[hash] = { path: info.path, signed_url: info.signed_url || '', mime: info.mime || null, bytes: info.bytes || null, at: now };
    var keys = Object.keys(all);
    if (keys.length > 40) keys.sort(function (a, b) { return all[a].at - all[b].at; }).slice(0, keys.length - 40).forEach(function (k) { delete all[k]; });
    lsSet(CACHE_KEY, JSON.stringify(all));
  }
  var inFlight = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;

  /**
   * Store one file. Resolves { path, signed_url, mime, bytes, sha256, reused }.
   * Rejects on failure so the caller can fall back to its relay.
   */
  function upload(file, opts) {
    opts = opts || {};
    if (!file) return Promise.resolve(null);
    if (inFlight && inFlight.has(file)) return inFlight.get(file);
    var p = sha256(file).then(function (hash) {
      var hit = cacheGet(hash);
      if (hit) {
        // Stored already and the server is not asked again: tell it what this file is on now.
        if (opts.context) setContext(opts.context, [hit.path]);
        return { path: hit.path, signed_url: hit.signed_url, mime: hit.mime || file.type || null, bytes: hit.bytes || file.size, sha256: hash, reused: true };
      }
      var c = contact() || {};
      return fetch(UPLOAD_URL_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name || 'design', mime: file.type || 'application/octet-stream', bytes: file.size,
          browser_session: session(), sha256: hash, email: c.email || null, phone: c.phone || null, name: c.name || null,
          page: (opts.page || location.pathname || '').slice(0, 200),
          // What the customizer shows right now (see setContext below).
          context: opts.context || undefined
        })
      }).then(function (r) { return r.ok ? r.json() : r.text().then(function (t) { throw new Error('upload-url ' + r.status + ' ' + String(t).slice(0, 120)); }); })
        .then(function (d) {
          if (d && d.reused && d.path) {
            var info0 = { path: d.path, signed_url: d.signed_url || '', mime: d.mime || file.type || null, bytes: file.size, sha256: hash, reused: true };
            cachePut(hash, info0);
            return info0;
          }
          if (!d || !d.upload_url) throw new Error('no-signed-url');
          return fetch(d.upload_url, {
            method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' }, body: file
          }).then(function (put) {
            if (!put.ok) throw new Error('storage PUT ' + put.status);
            // Sign after the PUT: the upload URL is minted before the object exists.
            return fetch(SIGN_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: d.path }) })
              .then(function (sr) { return sr.ok ? sr.json() : null; }).catch(function () { return null; })
              .then(function (sj) {
                var info = { path: d.path, signed_url: (sj && sj.signed_url) || d.signed_url || '', mime: d.mime || file.type || null, bytes: file.size, sha256: hash, reused: false };
                cachePut(hash, info);
                return info;
              });
          });
        });
    });
    if (inFlight) {
      inFlight.set(file, p);
      p.catch(function () { inFlight.delete(file); });
    }
    return p;
  }

  // ---- failures --------------------------------------------------------
  /**
   * Tell the OS a request did not reach it. kind: http_error | network_error
   * | timeout | web3forms_fallback | upload_error. Never throws.
   */
  function reportFailure(kind, d) {
    d = d || {};
    try {
      var body = JSON.stringify({
        attempt_id: d.attempt_id || null, browser_session: session(), kind: kind,
        status_code: (typeof d.status_code === 'number') ? d.status_code : null,
        error: d.error ? String(d.error).slice(0, 1500) : null,
        page_url: location.href.slice(0, 500), form: d.form || null,
        contact_name: d.contact_name || null, email: d.email || (contact() || {}).email || null, phone: d.phone || (contact() || {}).phone || null,
        payload: d.payload || null
      });
      // sendBeacon and keepalive both stop at 64 KB: shrink the payload first.
      if (body.length > 60000) {
        var o = JSON.parse(body), pl = o.payload || {};
        o.payload = { kind: pl.kind || null, total_qty: pl.total_qty || null, estimated_total: pl.estimated_total || null,
          notes: pl.notes ? String(pl.notes).slice(0, 1000) : null,
          cart_items: Array.isArray(pl.cart_items) ? pl.cart_items.slice(0, 5).map(function (it) { return { name: it && it.name, qty: it && it.qty, brand: it && it.brand, style_number: it && it.style_number, placements: it && it.placements }; }) : null,
          truncated: true };
        body = JSON.stringify(o);
        if (body.length > 60000) { o.payload = { truncated: true }; body = JSON.stringify(o); }
      }
      // text/plain keeps sendBeacon from needing a CORS preflight it cannot make.
      var sent = false;
      if (navigator.sendBeacon) sent = navigator.sendBeacon(FAILURE_API, new Blob([body], { type: 'text/plain' }));
      if (!sent) fetch(FAILURE_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  // ---- what the customer is customizing (2026-12-17) -------------------
  // An upload that never became a request kept the file and the contact,
  // not the garment. The customizer's state goes with the upload, and again
  // here (debounced) whenever it changes, so the OS always holds the last
  // thing they saw: product, colour, method, placements, quantity, sizes.
  // setContext(ctx, paths): ctx is that state, paths the design paths it is
  // about. syncCart() does it for every cart line that carries artwork.
  // Never throws, never blocks anything.
  var CONTEXT_API = CRM + '/api/inbound/upload-context';
  var ctxSent = {}, ctxQueue = {}, ctxTimer = null;
  function setContext(ctx, paths) {
    try {
      paths = (paths || []).filter(function (p) { return typeof p === 'string' && p; });
      if (!ctx || !paths.length) return;
      var key = paths.slice().sort().join('|'), json = JSON.stringify(ctx);
      if (ctxSent[key] === json) return;
      ctxQueue[key] = { context: ctx, paths: paths, json: json };
      clearTimeout(ctxTimer);
      ctxTimer = setTimeout(function () { flushContext(false); }, 1500);
    } catch (e) {}
  }
  function flushContext(leaving) {
    try {
      clearTimeout(ctxTimer);
      Object.keys(ctxQueue).forEach(function (key) {
        var q = ctxQueue[key];
        var body = JSON.stringify({ browser_session: session(), context: q.context, paths: q.paths });
        ctxSent[key] = q.json;
        if (leaving && navigator.sendBeacon) { navigator.sendBeacon(CONTEXT_API, body); return; }
        fetch(CONTEXT_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () { delete ctxSent[key]; });
      });
      ctxQueue = {};
    } catch (e) {}
  }
  function contextOfCartItem(it) {
    var pd = it.placement_designs || {};
    var pls = (Array.isArray(it.placements) ? it.placements : []).map(function (id) {
      var d = pd[id] || {};
      return { id: id, path: d.path || null, file: d.filename || null };
    });
    return {
      product_id: it.product_id || null, style: it.style_number || null, brand: it.brand || null, product_name: it.name || null,
      color_id: it.color_id || null, color: String(it.color_name || '').replace(/_\d+$/, '') || null,
      method: it.decoration_type || null, placements: pls,
      qty: Number(it.qty) || null, sizes: (it.sizes && typeof it.sizes === 'object' && !Array.isArray(it.sizes)) ? it.sizes : undefined,
      page: location.href.slice(0, 500), lang: fr ? 'fr' : 'en'
    };
  }
  function syncCart() {
    try {
      var cart = JSON.parse(sessionStorage.getItem('singhsCart_v1') || '{"items":[]}');
      (cart.items || []).forEach(function (it) {
        if (!it) return;
        var pd = it.placement_designs || {}, paths = [];
        Object.keys(pd).forEach(function (k) { if (pd[k] && pd[k].path) paths.push(pd[k].path); });
        if (it.design_path && paths.indexOf(it.design_path) < 0) paths.push(it.design_path);
        if (paths.length) setContext(contextOfCartItem(it), paths);
      });
    } catch (e) {}
  }
  try {
    window.addEventListener('singhsCartChange', syncCart);
    window.addEventListener('pagehide', function () { flushContext(true); });
  } catch (e) {}

  window.SP_UPLOADS = {
    session: session, newAttemptId: newAttemptId, sha256: sha256, upload: upload,
    contact: contact, setContact: setContact, askContactThen: askContactThen, reportFailure: reportFailure,
    setContext: setContext, syncCart: syncCart
  };
})();
