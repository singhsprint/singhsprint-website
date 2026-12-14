/*
 * Singles: orders of 1 to 5 pieces (owner, 2026-12-14).
 *
 * The quote page's "How many pieces? 1 / 6+" toggle. In "1" a product tile
 * adds that singles blank as a normal cart row and opens it in the product
 * window (quote.js prices it from the singles table). The catalogue has its
 * own singles code (catalog.js). There is no separate builder any more.
 *
 * The OS owns every number (Settings > Singles, served by /api/v1/registry as
 * `singles`; components.js puts it on window.SP_SINGLES).
 *
 * French strings are first drafts, flagged for review (FR_REVIEW).
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.SP_SINGLES_BUILDER) return;

  var API = 'https://singhsprint-crm.vercel.app';
  // ── Strings (EN, and FR drafts flagged for review) ──────────────────────
  var FR_REVIEW = true; // eslint-disable-line no-unused-vars
  var STR = {
    'q.h1':          { en: 'Order a custom piece', fr: 'Commandez une pièce personnalisée' },
    'q.sub':         { en: 'Pick a piece, upload your logo, see it instantly and check out. No quote, no waiting.', fr: 'Choisissez une pièce, téléversez votre logo, voyez-le tout de suite et payez. Pas de soumission, pas d\'attente.' },
    'q.step2':       { en: '2 · Checkout', fr: '2 · Paiement' },
    // The quote page (/quote): "How many pieces?" 1 / 6+
    'q.how':         { en: 'How many pieces?', fr: 'Combien de pièces?' },
    'q.one':         { en: '1', fr: '1' },
    'q.six':         { en: '6+', fr: '6+' },
    'q.instock':     { en: 'In stock', fr: 'En stock' },
    'q.one.for':     { en: '1 for {p}', fr: '1 pour {p}' },
    'q.each2':       { en: '{p} each from 2', fr: '{p} chacun dès 2' },
    'q.sixonly':     { en: '6+ only', fr: '6+ seulement' },
    'q.panel.pill':  { en: 'ORDER NOW · NO QUOTE NEEDED', fr: 'COMMANDEZ MAINTENANT · SANS SOUMISSION' },
    'q.panel.h':     { en: 'Your piece, ready in {d} days', fr: 'Votre pièce, prête en {d} jours' },
    'q.panel.1':     { en: 'Upload your logo - see the mockup instantly.', fr: 'Téléversez votre logo - voyez la maquette tout de suite.' },
    'q.panel.3':     { en: 'Pay and we ship in {d} business days.', fr: 'Payez et on expédie en {d} jours ouvrables.' },
    'q.panel.foot':  { en: 'Shipping calculated at checkout. Need 6+, sleeves or embroidery? Switch to 6+ for a full quote.', fr: 'Livraison calculée à la caisse. Besoin de 6+, de manches ou de broderie? Passez à 6+ pour une soumission complète.' }
  };
  function lang() {
    try { return (typeof SP_LANG !== 'undefined' && SP_LANG.getLang && SP_LANG.getLang() === 'fr') ? 'fr' : 'en'; } catch (e) { return 'en'; }
  }
  function L(k, vars) {
    var s = (STR[k] && STR[k][lang()]) || (STR[k] && STR[k].en) || k;
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(String(vars[v])); });
    return s;
  }
  function money(n) {
    var v = Number(n) || 0;
    return lang() === 'fr' ? v.toFixed(2).replace('.', ',') + ' $' : '$' + v.toFixed(2);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // ── The settings (the OS registry) ──────────────────────────────────────
  function cfg() { var s = window.SP_SINGLES; return s && Array.isArray(s.products) ? s : null; }
  function on() { return !!cfg(); }
  function product(id) {
    var s = cfg(); if (!s || !id) return null;
    for (var i = 0; i < s.products.length; i++) if (s.products[i].product_id === String(id)) return s.products[i];
    return null;
  }
  function maxQty() { var s = cfg(); return (s && s.max_qty) || 5; }
  function leadIn() { var s = cfg() || {}; var a = s.lead_days_in_stock_min || s.lead_days_in_stock || 5, b = s.lead_days_in_stock || 5; return a < b ? a + '-' + b : String(b); }
  function leadOther() { var s = cfg() || {}; return s.lead_days_other || 10; }
  /** Price per piece the page shows before the OS answers: the table, nothing else. */
  function tablePrice(p, groupQty, placements) {
    var s = cfg() || {};
    var pls = (Array.isArray(placements) ? placements : [placements]).filter(Boolean);
    var fronts = (s.placements && s.placements[p.print_area]) || ['left-chest', 'full-front', 'bag-front'];
    var backs = (s.back_placements && s.back_placements[p.print_area]) || [];
    var hasFront = pls.some(function (x) { return fronts.indexOf(x) >= 0; }), hasBack = pls.some(function (x) { return backs.indexOf(x) >= 0; });
    var base = groupQty <= 1 ? Number(p.price_1) : Number(p.price_2_5);
    var backSpot = pls.filter(function (x) { return backs.indexOf(x) >= 0; })[0];
    var backAdd = backSpot && s.back_adds ? Number(s.back_adds[backSpot] || 0) : 0;
    return Math.round((base + (pls.indexOf('full-front') >= 0 ? Number(s.full_front_add || 0) : 0) + (hasFront && hasBack ? backAdd : 0)) * 100) / 100;
  }

  // ── The quote page: "How many pieces?" 1 / 6+ (build prompt 2.3) ────────
  // Which singles product a product-type tile stands for.
  var TILE_GARMENT = { tshirt: 'tshirt', longsleeve: 'longsleeve', crewneck: 'crewneck', hoodie: 'hoodie', tote: 'tote' };
  function productForGarment(g) {
    var s = cfg(); if (!s) return null;
    for (var i = 0; i < s.products.length; i++) if (s.products[i].garment === g) return s.products[i];
    return null;
  }
  var Q = { mounted: false, mode: '6', saved: null };
  function quoteQtyParam() {
    try { var q = parseInt(new URLSearchParams(location.search).get('qty'), 10); return q >= 1 && q <= 5 ? q : null; } catch (e) { return null; }
  }
  function mountQuote() {
    var group = document.getElementById('legacyProductGroup');
    if (!group || !on()) return;
    if (!document.getElementById('spsQuoteCss')) {
      var st = document.createElement('style'); st.id = 'spsQuoteCss';
      st.textContent = [
        '.spsq{margin:0 0 18px}',
        '.spsq__h{display:block;font-weight:700;font-size:.85rem;margin-bottom:8px}',
        '.spsq__t{display:inline-flex;border:1px solid #d9d5ca;border-radius:999px;padding:3px;gap:3px;background:#fff}',
        '.spsq__t button{border:0;background:transparent;border-radius:999px;padding:8px 22px;font:inherit;font-weight:700;cursor:pointer}',
        '.spsq__t button[aria-pressed="true"]{background:#1a1a1a;color:#fff}',
        '.spsq__help{font-size:.82rem;color:#444;margin-top:8px}',
        'body.sp-singles-mode .product-option.sps-off{opacity:.38;filter:grayscale(1)}',
        'body.sp-singles-mode .product-option .sps-tag{display:inline-block;background:#1a1a1a;color:#fff;border-radius:999px;font-size:.62rem;font-weight:700;padding:2px 8px;margin-top:4px}',
        'body.sp-singles-mode .product-option .sps-blank{display:block;font-size:.68rem;color:#777}',
        'body.sp-singles-mode .product-option .sps-p2{display:block;font-size:.72rem;color:#444}',
        '.sps-panel{display:none;background:#fff;border:1px solid #e3e0d8;border-radius:16px;padding:20px;margin-bottom:16px}',
        'body.sp-singles-mode:not(.sp-has-lines) .sps-panel{display:block}',
        'body.sp-has-lines #spsQuoteToggle{display:none}',
        'body.sp-singles-mode:not(.sp-has-lines) .mockup-panel>:not(.sps-panel){display:none !important}',
        // In "1" step 1 is only the toggle and the product types: the 6+ flow's blank tiers, quantity bands,
        // bring-your-own and Next stay out of the way until they switch back.
        'body.sp-singles-mode:not(.sp-has-lines) .form-section[data-step="1"] > :not(#spsQuoteToggle):not(#legacyProductGroup):not(h2):not(.step-desc):not(input){display:none !important}',
        '.sps-panel__pill{display:inline-block;background:#e8ff3c;color:#1a1a1a;font-size:.68rem;font-weight:800;letter-spacing:.06em;border-radius:999px;padding:4px 10px}',
        '.sps-panel h3{margin:10px 0 12px;font-size:1.25rem}',
        '.sps-panel ol{margin:0 0 12px 18px;padding:0;display:flex;flex-direction:column;gap:6px;font-size:.9rem}',
        '.sps-panel small{color:#666;font-size:.78rem}'
      ].join('\n');
      document.head.appendChild(st);
    }
    if (!document.getElementById('spsQuoteToggle')) {
      var box = document.createElement('div');
      box.className = 'spsq'; box.id = 'spsQuoteToggle';
      box.innerHTML = '<span class="spsq__h">' + esc(L('q.how')) + '</span>' +
        '<div class="spsq__t" role="group"><button type="button" data-spsq="1" aria-pressed="false">' + esc(L('q.one')) + '</button><button type="button" data-spsq="6" aria-pressed="true">' + esc(L('q.six')) + '</button></div>' +
        '<div class="spsq__help" id="spsqHelp" hidden></div>';
      group.parentNode.insertBefore(box, group);
      box.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-spsq]');
        if (b) setQuoteMode(b.getAttribute('data-spsq'));
      });
      // Tiles: in "1", an eligible tile opens that product's normal window; any other does nothing.
      group.addEventListener('click', function (e) {
        if (Q.mode !== '1') return;
        var tile = e.target.closest && e.target.closest('.product-option');
        if (!tile) return;
        e.preventDefault(); e.stopPropagation();
        var sp = productForGarment(TILE_GARMENT[tile.getAttribute('data-garment')] || '');
        if (!sp || tile.getAttribute('data-value') === 'Other') return;
        // Like every other product on this page: a row for that blank at this
        // quantity, opened in the product window (owner, 2026-12-14).
        addQuoteRow(sp, quoteQtyParam() || 1);
      }, true);
    }
    var panelHost = document.querySelector('.mockup-panel');
    if (panelHost && !document.getElementById('spsPanel')) {
      var pn = document.createElement('div');
      pn.className = 'sps-panel'; pn.id = 'spsPanel';
      panelHost.insertBefore(pn, panelHost.firstChild);
    }
    Q.mounted = true;
    setQuoteMode(quoteQtyParam() ? '1' : (Q.mode || '6'));
  }
  function addQuoteRow(sp, n) {
    if (!window.SinghsCart || typeof window.SinghsCart.read !== 'function') return;
    fetch(API + '/api/catalog?product_id=' + encodeURIComponent(sp.product_id) + '&limit=1')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var p = d && d.products && d.products[0];
        if (!p) return;
        var s = cfg() || {};
        var fronts = (s.placements && s.placements[sp.print_area]) || (sp.print_area === 'tote' ? ['bag-front'] : ['left-chest']);
        var c = window.SinghsCart.read(); c.items = c.items || [];
        c.items.push({
          product_id: p.product_id, color_id: null, color_name: '',
          brand: p.brand || '', style_number: p.style_number || '', name: p.name || '',
          garment_type: p.garment_type || null, supplier_code: p.supplier_code || null,
          hero_url: p.hero_image_url || ((p.colors || [])[0] || {}).mockup_front_url || '',
          qty: Math.max(1, Math.min(maxQty(), n)), sides: 1, sizes: {}, decoration_type: 'dtg',
          placements: [fronts[0]], is_single: true
        });
        window.SinghsCart.write(c);
        var idx = c.items.length - 1;
        setTimeout(function () { try { if (typeof window.spLcOpenLine === 'function') window.spLcOpenLine(idx); } catch (e) {} }, 50);
      })
      .catch(function () {});
  }
  function setQuoteMode(mode) {
    Q.mode = mode === '1' ? '1' : '6';
    var one = Q.mode === '1';
    document.body.classList.toggle('sp-singles-mode', one);
    document.querySelectorAll('[data-spsq]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-spsq') === Q.mode)); });
    var help = document.getElementById('spsqHelp');
    if (help) { help.hidden = true; help.textContent = ''; }   // owner, 2026-12-14: no subtext
    // Hero and step label. lang.js re-fills every [data-i18n] node, so the key
    // itself is swapped (lang.js carries the singles keys) and swapped back.
    [['.page-header h1', 'quote.singles.h1', 'q.h1'], ['.page-header > p:not(.page-header__short)', 'quote.singles.sub', 'q.sub'], ['[data-step-label="3"]', 'quote.singles.step2', 'q.step2']].forEach(function (x) {
      var el = document.querySelector(x[0]); if (!el) return;
      if (el.getAttribute('data-sps-i18n') == null) { el.setAttribute('data-sps-i18n', el.getAttribute('data-i18n') || ''); el.setAttribute('data-sps-html', el.innerHTML); }
      if (one) { el.setAttribute('data-i18n', x[1]); el.innerHTML = esc(L(x[2])); }
      else { el.setAttribute('data-i18n', el.getAttribute('data-sps-i18n')); el.innerHTML = el.getAttribute('data-sps-html'); }
    });
    // Tiles
    document.querySelectorAll('#legacyProductGroup .product-option').forEach(function (tile) {
      tile.querySelectorAll('.sps-tag,.sps-blank,.sps-p2').forEach(function (n) { n.parentNode.removeChild(n); });
      var from = tile.querySelector('.from');
      // components.js SP_FROM repaints every [data-sp-from] with the 6+ price;
      // in "1" the attribute is parked so it leaves these alone.
      if (from && from.getAttribute('data-sps-was') == null) from.setAttribute('data-sps-was', from.innerHTML);
      if (from && one && from.hasAttribute('data-sp-from')) { from.setAttribute('data-sps-from', from.getAttribute('data-sp-from')); from.removeAttribute('data-sp-from'); }
      if (from && !one && from.hasAttribute('data-sps-from')) { from.setAttribute('data-sp-from', from.getAttribute('data-sps-from')); from.removeAttribute('data-sps-from'); }
      tile.classList.remove('sps-off');
      if (!one) { if (from) from.innerHTML = from.getAttribute('data-sps-was'); return; }
      var sp = tile.getAttribute('data-value') === 'Other' ? null : productForGarment(TILE_GARMENT[tile.getAttribute('data-garment')] || '');
      if (!sp) { tile.classList.add('sps-off'); if (from) from.textContent = L('q.sixonly'); return; }
      if (from) from.innerHTML = esc(L('q.one.for', { p: money(sp.price_1) })) + '<span class="sps-p2">' + esc(L('q.each2', { p: money(sp.price_2_5) })) + '</span>';
      var name = tile.querySelector('.name');
      if (name) {
        name.insertAdjacentHTML('afterend', '<span class="sps-blank">' + esc(sp.label) + '</span>');
      }
      if (from) from.insertAdjacentHTML('afterend', '<span class="sps-tag">' + esc(L('q.instock')) + '</span>');
    });
    // Right panel
    if (!one) { try { if (window.SP_FROM && typeof window.SP_FROM.render === 'function') window.SP_FROM.render(); } catch (e) {} }
    var pn = document.getElementById('spsPanel');
    if (pn) {
      var s = cfg() || {};
      pn.innerHTML = '<span class="sps-panel__pill">' + esc(L('q.panel.pill')) + '</span><h3>' + esc(L('q.panel.h', { d: leadIn() })) + '</h3>' +
        '<ol><li>' + esc(L('q.panel.1')) + '</li><li>' + esc(L('q.panel.3', { d: leadIn() })) + '</li></ol>' +
        '<small>' + esc(L('q.panel.foot')) + '</small>';
    }
  }
  function bootQuote() {
    if (!document.getElementById('legacyProductGroup')) return;
    if (on()) mountQuote();
    document.addEventListener('sp:site-minimums', function () {
      if (on() && !Q.mounted) mountQuote();
      else if (Q.mounted) setTimeout(function () { setQuoteMode(Q.mode); }, 0);
    });
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootQuote); else bootQuote();
  }

  window.SP_SINGLES_BUILDER = {
    on: on, product: product, maxQty: maxQty, leadIn: leadIn, leadOther: leadOther,
    tablePrice: tablePrice, t: L, money: money, setQuoteMode: setQuoteMode
  };
})();
