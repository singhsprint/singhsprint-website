/*
 * Singles: orders of 1 to 5 pieces (owner, 2026-12-14).
 *
 * The builder a customer uses to order one to five pieces of an in-stock
 * Comfort Colors tee, long sleeve, crewneck, hoodie or a Q-Tees tote: pick a
 * colour and sizes, upload the logo, see it on the shirt, choose "as
 * uploaded" or "print-ready (+$10)", Add to cart, pay at checkout. No quote,
 * no proof round. The catalogue's 1 / 2 rungs and the quote page's "1" toggle
 * both open it.
 *
 * The OS owns every number (Settings > Singles, served by /api/v1/registry as
 * `singles`; components.js puts it on window.SP_SINGLES). Prices on screen are
 * the OS's: /api/v1/price-cart prices the line (flat singles price, 2XL+,
 * print-ready, lead days) and /api/shop/checkout prices it again. The page's
 * own sum is only what shows for the half second before that answers.
 *
 * French strings are first drafts, flagged for review (FR_REVIEW).
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || window.SP_SINGLES_BUILDER) return;

  var API = 'https://singhsprint-crm.vercel.app';
  var IMAGE_PROXY = API + '/api/image-proxy';
  var CART_KEY = 'singhsCart_v1';
  var SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
  // Where the logo sits on the front photo (centre %, width %). Chest logos
  // sit higher than the old render default (owner: 1.5-2" higher).
  var BOX = {
    'left-chest': { x: 62, y: 27, w: 14 },
    'full-front': { x: 50, y: 40, w: 38 },
    'bag-front':  { x: 50, y: 52, w: 46 },
    'back-across': { x: 50, y: 34, w: 40 },
    'back-top':    { x: 50, y: 20, w: 22 },
    'back-full':   { x: 50, y: 44, w: 56 }
  };
  // Print width in inches, for the resolution check (150 dpi is our floor).
  var PRINT_IN = { 'left-chest': 3.5, 'full-front': 11, 'bag-front': 10, 'back-across': 12, 'back-top': 5, 'back-full': 14 };
  var MIN_DPI = 150;

  // ── Strings (EN, and FR drafts flagged for review) ──────────────────────
  var FR_REVIEW = true; // eslint-disable-line no-unused-vars
  var STR = {
    'pill':          { en: 'In stock · Order from 1', fr: 'En stock · Dès 1 pièce' },
    'each.from2':    { en: '{p} each from 2', fr: '{p} chacun dès 2' },
    'bulk.hint':     { en: 'Order 6+ for bulk pricing', fr: 'Commandez 6+ pour le prix de volume' },
    'ships.in':      { en: 'In stock · ships in {d} business days', fr: 'En stock · expédié en {d} jours ouvrables' },
    'ships.other':   { en: 'Ships in {d} business days', fr: 'Expédié en {d} jours ouvrables' },
    'h.instock':     { en: 'IN STOCK ({n})', fr: 'EN STOCK ({n})' },
    'more.colours':  { en: 'Ships in {d} business days. Need another colour? <a href="#" data-sps="more">{n} more colours</a> ship in {o} days.', fr: 'Expédié en {d} jours ouvrables. Une autre couleur? <a href="#" data-sps="more">{n} autres couleurs</a> expédiées en {o} jours.' },
    'all.colours':   { en: 'ALL COLOURS (ship in {o} days)', fr: 'TOUTES LES COULEURS (expédiées en {o} jours)' },
    'h.custom':      { en: 'CUSTOMIZATION', fr: 'PERSONNALISATION' },
    'method':        { en: 'Print method: <strong>DTG</strong>', fr: 'Méthode : <strong>DTG</strong>' },
    'h.where':       { en: 'Where to print', fr: 'Où imprimer' },
    'lc':            { en: 'Left Chest', fr: 'Poitrine gauche' },
    'ff':            { en: 'Full Front', fr: 'Devant complet' },
    'bag':           { en: 'Front of bag', fr: 'Devant du sac' },
    'h.front':       { en: 'Front', fr: 'Devant' },
    'h.back':        { en: 'Back', fr: 'Dos' },
    'none':          { en: 'None', fr: 'Aucun' },
    'back':          { en: 'Across the back', fr: 'Dans le dos' },
    'back.top':      { en: 'Top back', fr: 'Haut du dos' },
    'back.full':     { en: 'Full back', fr: 'Dos complet' },
    'back.alone':    { en: 'same price', fr: 'même prix' },
    'unit':          { en: 'unit', fr: 'unité' },
    'v.front':       { en: 'Front', fr: 'Devant' },
    'v.back':        { en: 'Back', fr: 'Dos' },
    'h.art.front':   { en: 'Front logo', fr: 'Logo avant' },
    'h.art.back':    { en: 'Back logo', fr: 'Logo arrière' },
    'same.as.front': { en: 'Same as the front', fr: 'Le même qu\'à l\'avant' },
    'upload.other':  { en: 'Use a different logo', fr: 'Utiliser un autre logo' },
    'note':          { en: 'Singles print on the front, the back or both. For sleeves or embroidery, order 6+.', fr: 'Les pièces à l\'unité s\'impriment à l\'avant, au dos ou les deux. Pour les manches ou la broderie, commandez 6+.' },
    'h.art':         { en: 'Your artwork', fr: 'Votre logo' },
    'upload':        { en: 'Upload your logo', fr: 'Téléverser votre logo' },
    'uploading':     { en: 'Uploading…', fr: 'Téléversement…' },
    'upload.fail':   { en: 'That upload did not go through. Try again, or call us at (438) 544-3800.', fr: 'Le téléversement n\'a pas fonctionné. Réessayez ou appelez-nous au (438) 544-3800.' },
    'asis':          { en: 'Print my logo as uploaded', fr: 'Imprimer mon logo tel quel' },
    'asis.sub':      { en: 'No proof round on 1-5 pieces. What you see in the mockup is what we print.', fr: 'Pas d\'épreuve pour 1 à 5 pièces. Ce que vous voyez dans la maquette est ce qu\'on imprime.' },
    'pr':            { en: 'Make my logo print-ready (+{f})', fr: 'Préparer mon logo pour l\'impression (+{f})' },
    'pr.sub':        { en: 'We bring your file up to 1200 dpi and colour-correct it for the highest quality print.', fr: 'On monte votre fichier à 1200 dpi et on corrige les couleurs pour une impression de la plus haute qualité.' },
    'warn.both':     { en: 'Heads up: your file looks low resolution and has a white background. Add "print-ready" or upload a better file.', fr: 'Attention : votre fichier semble en basse résolution et a un fond blanc. Ajoutez « prêt à imprimer » ou téléversez un meilleur fichier.' },
    'warn.res':      { en: 'Heads up: your file looks low resolution for this size. Add "print-ready" or upload a better file.', fr: 'Attention : votre fichier semble en basse résolution pour cette taille. Ajoutez « prêt à imprimer » ou téléversez un meilleur fichier.' },
    'warn.bg':       { en: 'Heads up: your file has a white background. Add "print-ready" or upload a better file.', fr: 'Attention : votre fichier a un fond blanc. Ajoutez « prêt à imprimer » ou téléversez un meilleur fichier.' },
    'h.sizes':       { en: 'Sizes (up to {m})', fr: 'Tailles (jusqu\'à {m})' },
    'six.switch':    { en: 'Need 6 or more? That is a bulk order with every option. <a href="#" data-sps="bulk">Switch to 6+</a>', fr: 'Besoin de 6 ou plus? C\'est une commande en volume avec toutes les options. <a href="#" data-sps="bulk">Passer à 6+</a>' },
    'add':           { en: 'Add to cart · {t}', fr: 'Ajouter au panier · {t}' },
    'add.need.art':  { en: 'Upload your logo to continue', fr: 'Téléversez votre logo pour continuer' },
    'add.need.size': { en: 'Pick a size to continue', fr: 'Choisissez une taille pour continuer' },
    'adding':        { en: 'Making your mockup…', fr: 'Création de votre maquette…' },
    'added':         { en: 'Added to your cart', fr: 'Ajouté à votre panier' },
    'go.checkout':   { en: 'Go to checkout', fr: 'Passer à la caisse' },
    'keep':          { en: 'Keep shopping', fr: 'Continuer' },
    'close':         { en: 'Close', fr: 'Fermer' },
    'loading':       { en: 'Loading…', fr: 'Chargement…' },
    'not.single':    { en: 'This item starts at 6 pieces.', fr: 'Cet article commence à 6 pièces.' },
    'shipping':      { en: 'Shipping calculated at checkout.', fr: 'Livraison calculée à la caisse.'  },
    // The quote page (/quote): "How many pieces?" 1 / 6+
    'q.how':         { en: 'How many pieces?', fr: 'Combien de pièces?' },
    'q.one':         { en: '1', fr: '1' },
    'q.six':         { en: '6+', fr: '6+' },
    'q.helper':      { en: 'Under 6 pieces: in-stock Comfort Colors and totes, printed on the front, the back or both. Order and pay now - ships in {d} business days.', fr: 'Moins de 6 pièces : Comfort Colors en stock et sacs, imprimés à l\'avant, au dos ou les deux. Commandez et payez maintenant - expédié en {d} jours ouvrables.' },
    'q.h1':          { en: 'Order a custom piece', fr: 'Commandez une pièce personnalisée' },
    'q.sub':         { en: 'Pick a piece, upload your logo, see it instantly and check out. No quote, no waiting.', fr: 'Choisissez une pièce, téléversez votre logo, voyez-le tout de suite et payez. Pas de soumission, pas d\'attente.' },
    'q.instock':     { en: 'In stock', fr: 'En stock' },
    'q.one.for':     { en: '1 for {p}', fr: '1 pour {p}' },
    'q.each2':       { en: '{p} each from 2', fr: '{p} chacun dès 2' },
    'q.sixonly':     { en: '6+ only', fr: '6+ seulement' },
    'q.step2':       { en: '2 · Checkout', fr: '2 · Paiement' },
    'q.panel.pill':  { en: 'ORDER NOW · NO QUOTE NEEDED', fr: 'COMMANDEZ MAINTENANT · SANS SOUMISSION' },
    'q.panel.h':     { en: 'Your piece, ready in {d} days', fr: 'Votre pièce, prête en {d} jours' },
    'q.panel.1':     { en: 'Upload your logo - see the mockup instantly.', fr: 'Téléversez votre logo - voyez la maquette tout de suite.' },
    'q.panel.2':     { en: 'Print as uploaded, or add print-ready for {f}.', fr: 'Imprimé tel quel, ou ajoutez la préparation pour {f}.' },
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
  function img(raw, w) {
    if (!raw) return '/images/product-tshirt-white.jpg';
    if (raw.charAt(0) === '/' || raw.indexOf('singhsprint.com') >= 0 || raw.indexOf('blob:') === 0 || raw.indexOf('data:') === 0) return raw;
    if (/ssactivewear\.com|blanks\.ca|sanmarcanada\.com/.test(raw)) return IMAGE_PROXY + '?url=' + encodeURIComponent(raw) + (w ? '&w=' + w : '');
    return raw;
  }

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

  // ── Styles (scoped, injected once) ──────────────────────────────────────
  var CSS = [
    '.sps-ov{position:fixed;inset:0;background:rgba(20,20,20,.55);z-index:9998;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}',
    '.sps{background:#fff;color:#1a1a1a;border-radius:18px;max-width:980px;width:100%;display:grid;grid-template-columns:1.05fr 1fr;gap:0;overflow:hidden;font:inherit;box-shadow:0 20px 60px rgba(0,0,0,.25);position:relative}',
    '@media (max-width:820px){.sps{grid-template-columns:1fr}}',
    '.sps-x{position:absolute;top:10px;right:12px;border:0;background:#f2f0ea;border-radius:50%;width:36px;height:36px;font-size:20px;cursor:pointer;z-index:2}',
    '.sps-stage{background:#f6f4ee;position:relative;min-height:340px;display:flex;align-items:center;justify-content:center}',
    '.sps-shirt{position:relative;width:100%;max-width:520px}',
    '.sps-shirt>img.g{width:100%;display:block}',
    '.sps-shirt>img.a{position:absolute;transform:translate(-50%,-50%);object-fit:contain;pointer-events:none}',
    '.sps-pane{padding:22px 22px 0;display:flex;flex-direction:column;gap:14px;max-height:calc(100vh - 48px);overflow:auto}',
    '.sps-name{font-size:.85rem;color:#666}',
    '.sps-price{font-size:2rem;font-weight:700;line-height:1}',
    '.sps-price small{font-size:.85rem;font-weight:500;color:#666;margin-left:4px}',
    '.sps-sub{font-size:.85rem;color:#444}',
    '.sps-lead{font-size:.85rem;color:#155c33;font-weight:600}',
    '.sps-lead.other{color:#8a5a00}',
    '.sps-h{font-size:.72rem;letter-spacing:.08em;font-weight:700;color:#555;margin-bottom:6px}',
    '.sps-sw{display:flex;flex-wrap:wrap;gap:8px}',
    '.sps-sw button{width:34px;height:34px;border-radius:50%;border:2px solid #ddd;cursor:pointer;padding:0}',
    '.sps-sw button[aria-pressed="true"]{border-color:#1a1a1a;box-shadow:0 0 0 2px #fff inset}',
    '.sps-cname{font-size:.85rem;margin-top:6px}',
    '.sps-small{font-size:.8rem;color:#555}',
    '.sps-small a{color:#1a1a1a}',
    '.sps-radio{display:flex;flex-direction:column;gap:8px}',
    '.sps-radio label{display:flex;gap:10px;align-items:flex-start;border:1px solid #e3e0d8;border-radius:12px;padding:10px 12px;cursor:pointer;font-size:.9rem}',
    '.sps-radio label.on{border-color:#1a1a1a;background:#faf9f5}',
    '.sps-radio small{display:block;color:#666;font-size:.78rem;margin-top:2px}',
    '.sps-row{display:flex;gap:8px;flex-wrap:wrap}',
    '.sps-row label{flex:1;min-width:120px}',
    '.sps-note{font-size:.8rem;color:#555;background:#f6f4ee;border-radius:10px;padding:8px 10px}',
    '.sps-up{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '.sps-up button{border:1px dashed #999;background:#fff;border-radius:12px;padding:10px 14px;cursor:pointer;font:inherit}',
    '.sps-warn{background:#fff6d6;border:1px solid #f0d77a;color:#6b5200;border-radius:10px;padding:8px 10px;font-size:.8rem}',
    '.sps-sizes{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:8px}',
    '.sps-sz{border:1px solid #e3e0d8;border-radius:10px;padding:6px;text-align:center}',
    '.sps-sz b{display:block;font-size:.8rem}',
    '.sps-sz .st{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:4px}',
    '.sps-sz .st button{width:24px;height:24px;border-radius:50%;border:1px solid #ccc;background:#fff;cursor:pointer;line-height:1}',
    '.sps-foot{position:sticky;bottom:0;background:#fff;padding:12px 0 18px;border-top:1px solid #eee;margin-top:auto}',
    '.sps-cta{width:100%;border:0;border-radius:999px;background:#1a1a1a;color:#fff;font:inherit;font-weight:700;padding:14px 18px;cursor:pointer;font-size:1rem}',
    '.sps-cta[disabled]{opacity:.45;cursor:not-allowed}',
    '.sps-done{padding:28px;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center}',
    '.sps-done a,.sps-done button{border-radius:999px;padding:12px 18px;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}',
    '.sps-views{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);display:flex;gap:4px;background:#fff;border-radius:999px;padding:3px;box-shadow:0 2px 8px rgba(0,0,0,.12)}',
    '.sps-views button{border:0;background:transparent;border-radius:999px;padding:6px 14px;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer}',
    '.sps-views button[aria-pressed="true"]{background:#1a1a1a;color:#fff}',
    '.sps-pill{position:absolute;top:10px;left:10px;background:#1a1a1a;color:#fff;font-size:.7rem;font-weight:700;border-radius:999px;padding:5px 10px;z-index:2;letter-spacing:.02em}'
  ].join('\n');
  function injectCss() {
    if (document.getElementById('sps-css')) return;
    var st = document.createElement('style'); st.id = 'sps-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  // ── Uploads (same endpoints the catalogue customizer uses) ──────────────
  function upload(file) {
    if (window.SP_UPLOADS && typeof window.SP_UPLOADS.upload === 'function') {
      return window.SP_UPLOADS.upload(file, { page: 'singles' }).then(function (r) {
        if (!r || !r.path) throw new Error('no path');
        return { path: r.path, signed_url: r.signed_url || URL.createObjectURL(file) };
      }).catch(function () { return uploadDirect(file); });
    }
    return uploadDirect(file);
  }
  function uploadDirect(file) {
    var meta = { filename: file.name || 'design', mime: file.type || 'application/octet-stream', bytes: file.size };
    return fetch(API + '/api/inbound/upload-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(meta) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.upload_url) throw new Error('no signed url');
        return fetch(d.upload_url, { method: 'PUT', headers: { 'Content-Type': meta.mime, 'x-upsert': 'false' }, body: file })
          .then(function (put) {
            if (!put.ok) throw new Error('storage put ' + put.status);
            return fetch(API + '/api/inbound/upload-url/sign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: d.path }) })
              .then(function (sr) { return sr.ok ? sr.json() : null; })
              .then(function (sj) { return { path: d.path, signed_url: (sj && sj.signed_url) || d.signed_url || URL.createObjectURL(file) }; });
          });
      })
      .catch(function () {
        var fd = new FormData(); fd.append('file', file); fd.append('kind', 'design');
        return fetch(API + '/api/inbound/upload', { method: 'POST', body: fd }).then(function (r) { return r.ok ? r.json() : null; });
      });
  }

  /** Pure. The file check: low resolution for the print size, white background. */
  function fileCheck(info, placement) {
    var out = { lowRes: false, whiteBg: false };
    if (!info) return out;
    var inches = PRINT_IN[placement] || 4;
    if (info.width && info.width / inches < MIN_DPI) out.lowRes = true;
    if (info.whiteBg) out.whiteBg = true;
    return out;
  }
  /** Reads the picture: its size, and whether its corners are opaque white. */
  function probeImage(file) {
    return new Promise(function (resolve) {
      if (!file || !/^image\/(png|jpe?g|webp|gif)$/i.test(file.type || '')) { resolve({ width: 0, height: 0, whiteBg: false, ar: 1, drawable: false }); return; }
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        var res = { width: im.naturalWidth, height: im.naturalHeight, ar: im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1, whiteBg: false, drawable: true };
        try {
          var c = document.createElement('canvas'); var W = 64, H = Math.max(1, Math.round(64 * res.ar));
          c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H);
          var pts = [[1, 1], [W - 2, 1], [1, H - 2], [W - 2, H - 2], [Math.floor(W / 2), 1], [1, Math.floor(H / 2)]];
          var white = 0;
          pts.forEach(function (p) { var d = x.getImageData(p[0], p[1], 1, 1).data; if (d[3] > 250 && d[0] > 235 && d[1] > 235 && d[2] > 235) white++; });
          res.whiteBg = white >= 4;
        } catch (e) { /* tainted or unreadable: say nothing */ }
        resolve(res);
      };
      im.onerror = function () { resolve({ width: 0, height: 0, whiteBg: false, ar: 1, drawable: false }); };
      im.src = url;
    });
  }

  // ── The builder ─────────────────────────────────────────────────────────
  var S = null; // the open builder's state

  function sortSizes(list) {
    return (list || []).slice().sort(function (a, b) {
      var ia = SIZE_ORDER.indexOf(String(a).toUpperCase()), ib = SIZE_ORDER.indexOf(String(b).toUpperCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }
  function pieces() { var n = 0; Object.keys(S.sizes).forEach(function (k) { n += S.sizes[k] || 0; }); return n; }
  function colour() { return (S.product && S.product.colors || []).filter(function (c) { return c.color_id === S.colorId; })[0] || null; }
  function inStock(colorId) { return !!(S.cfg && S.cfg.in_stock_color_ids.indexOf(colorId) >= 0); }

  /**
   * Open the builder.
   *   productId  a singles product (Settings > Singles)
   *   opts.qty        starting pieces (1-5), default 1
   *   opts.colorId    a colour to start on (else the first in-stock one)
   *   opts.onBulk(n)  what "Switch to 6+" does (the catalogue's normal window, the quote page's 6+)
   *   opts.onAdded()  after the line is in the cart
   */
  function open(productId, opts) {
    opts = opts || {};
    var p = product(productId);
    if (!p) return false;
    injectCss();
    close();
    // front: 'left-chest' | 'full-front' | 'bag-front' | null; back: 'back-across' | null (owner, 2026-12-14).
    S = { productId: String(productId), cfg: p, opts: opts, product: null, colorId: opts.colorId || null, showAll: false,
          sizes: {}, front: p.print_area === 'tote' ? 'bag-front' : 'left-chest', back: null, view: 'front',
          arts: { front: null, back: null }, probes: { front: null, back: null }, side: 'front', printReady: false,
          priced: null, pricing: false, seq: 0, startQty: Math.max(1, Math.min(maxQty(), parseInt(opts.qty, 10) || 1)) };
    var ov = document.createElement('div');
    ov.className = 'sps-ov'; ov.id = 'spsOverlay';
    ov.innerHTML = '<div class="sps" role="dialog" aria-modal="true"><button class="sps-x" type="button" data-sps="close" aria-label="' + esc(L('close')) + '">×</button><div class="sps-stage"><span class="sps-small">' + esc(L('loading')) + '</span></div><div class="sps-pane"></div></div>';
    document.body.appendChild(ov);
    try { document.body.style.overflow = 'hidden'; } catch (e) {}
    ov.addEventListener('click', onClick);
    ov.addEventListener('change', onChange);
    document.addEventListener('keydown', onKey);
    fetch(API + '/api/catalog?product_id=' + encodeURIComponent(productId))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!S || S.productId !== String(productId)) return;
        var prod = d && d.products && d.products[0];
        if (!prod) { paintError(); return; }
        S.product = prod;
        var cols = prod.colors || [];
        if (!S.colorId || !cols.some(function (c) { return c.color_id === S.colorId; })) {
          var first = cols.filter(function (c) { return inStock(c.color_id); })[0] || cols[0];
          S.colorId = first ? first.color_id : null;
        }
        seedSizes();
        paint();
        reprice();
      })
      .catch(paintError);
    return true;
  }
  function seedSizes() {
    var c = colour(); var list = sortSizes((c && c.sizes_in_stock) || ['S', 'M', 'L', 'XL']);
    var keep = {};
    list.forEach(function (sz) { if (S.sizes[sz]) keep[sz] = S.sizes[sz]; });
    S.sizes = keep;
    if (!pieces()) { var m = list.indexOf('M') >= 0 ? 'M' : list[0]; if (m) S.sizes[m] = S.startQty; }
  }
  function paintError() {
    var pane = document.querySelector('#spsOverlay .sps-pane');
    if (pane) pane.innerHTML = '<p class="sps-small">' + esc(L('upload.fail')) + '</p>';
  }
  function close() {
    var ov = document.getElementById('spsOverlay');
    if (ov) ov.parentNode.removeChild(ov);
    document.removeEventListener('keydown', onKey);
    try { document.body.style.overflow = ''; } catch (e) {}
    S = null;
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  /** The spots on this single, front first. */
  function spots() { return [S.front, S.back].filter(Boolean); }
  /** The logo for a side: its own, or (a back with none yet) the front's. */
  function artFor(side) { return S.arts[side] || (side === 'back' ? S.arts.front : null) || null; }
  function artReady() { return (!S.front || !!(artFor('front') && artFor('front').path)) && (!S.back || !!(artFor('back') && artFor('back').path)) && spots().length > 0; }

  function unitShown() {
    if (S.priced && S.priced.unit != null) return S.priced.unit;
    return tablePrice(S.cfg, pieces(), spots());
  }
  function totalShown() {
    if (S.priced && S.priced.total != null) return S.priced.total;
    var s = cfg() || {};
    return Math.round((tablePrice(S.cfg, pieces(), spots()) * pieces() + (S.printReady ? Number(s.print_ready_fee || 0) : 0)) * 100) / 100;
  }

  function radio(name, val, cur, label, extra) {
    var on = cur === val;
    return '<label class="' + (on ? 'on' : '') + '"><input type="radio" name="' + name + '" value="' + esc(val) + '"' + (on ? ' checked' : '') + '/> ' + esc(label) + (extra ? ' <small style="display:inline;margin-left:4px">' + esc(extra) + '</small>' : '') + '</label>';
  }

  function paint() {
    if (!S || !S.product) return;
    var ov = document.getElementById('spsOverlay'); if (!ov) return;
    var s = cfg() || {}, p = S.cfg, c = colour() || {};
    var cols = S.product.colors || [];
    var stockCols = cols.filter(function (x) { return inStock(x.color_id); });
    var otherCols = cols.filter(function (x) { return !inStock(x.color_id); });
    var isIn = inStock(S.colorId);
    var n = pieces();
    var hasBackOpt = backOptions().length > 0;
    if (S.view === 'back' && !S.back) S.view = 'front';
    // Stage: the side being looked at, with its logo.
    var side = S.view, spot = side === 'back' ? S.back : S.front, a = spot ? artFor(side) : null;
    var box = BOX[spot] || BOX['left-chest'];
    var art = a && a.signed_url ? '<img class="a" alt="" src="' + esc(a.signed_url) + '" style="left:' + box.x + '%;top:' + box.y + '%;width:' + box.w + '%"/>' : '';
    var photo = side === 'back' ? (c.mockup_back_url || c.mockup_front_url) : (c.mockup_front_url || S.product.hero_image_url);
    var views = S.back && S.front
      ? '<div class="sps-views"><button type="button" data-sps="view" data-v="front" aria-pressed="' + (side === 'front') + '">' + esc(L('v.front')) + '</button><button type="button" data-sps="view" data-v="back" aria-pressed="' + (side === 'back') + '">' + esc(L('v.back')) + '</button></div>' : '';
    ov.querySelector('.sps-stage').innerHTML = (isIn ? '<span class="sps-pill">' + esc(L('pill')) + '</span>' : '') + '<div class="sps-shirt"><img class="g" alt="" src="' + esc(img(photo, 1000)) + '"/>' + art + '</div>' + views;
    // Pane
    var per = spots().map(function (x) { return x === 'full-front' ? L('ff') : x === 'bag-front' ? L('bag') : x === 'back-across' ? L('back') : x === 'back-top' ? L('back.top') : x === 'back-full' ? L('back.full') : L('lc'); }).join(' + ');
    var line2 = n <= 1 ? L('each.from2', { p: money(tablePrice(p, 2, spots())) }) : L('bulk.hint');
    var lead = isIn ? '<div class="sps-lead">' + esc(L('ships.in', { d: leadIn() })) + '</div>' : '<div class="sps-lead other">' + esc(L('ships.other', { d: leadOther() })) + '</div>';
    var sw = function (list) {
      return '<div class="sps-sw">' + list.map(function (x) {
        return '<button type="button" data-sps="colour" data-id="' + esc(x.color_id) + '" aria-pressed="' + (x.color_id === S.colorId) + '" title="' + esc(x.color_name) + '" style="background:' + esc(x.hex_code || '#ccc') + '"></button>';
      }).join('') + '</div>';
    };
    // No colour kept on hand for this blank (yet): every colour, at the slower lead time.
    var colourHtml = !stockCols.length
      ? '<div><div class="sps-h">' + esc(L('all.colours', { o: leadOther() })) + '</div>' + sw(cols) + '<div class="sps-cname">' + esc(c.color_name || '') + '</div></div>'
      : '<div><div class="sps-h">' + esc(L('h.instock', { n: stockCols.length })) + '</div>' + sw(stockCols) +
      '<div class="sps-cname">' + esc(c.color_name || '') + (isIn ? ' · ' + esc(lang() === 'fr' ? 'en stock' : 'in stock') : '') + '</div>' +
      (otherCols.length ? '<p class="sps-small" style="margin:6px 0 0">' + L('more.colours', { d: leadIn(), n: otherCols.length, o: leadOther() }) + '</p>' : '') +
      (S.showAll && otherCols.length ? '<div style="margin-top:10px"><div class="sps-h">' + esc(L('all.colours', { o: leadOther() })) + '</div>' + sw(otherCols) + '</div>' : '') + '</div>';
    var where;
    if (p.print_area === 'tote') {
      where = '<div class="sps-radio"><label class="on"><input type="radio" name="spsFront" value="bag-front" checked/> ' + esc(L('bag')) + '</label></div>';
    } else {
      where = '<div class="sps-h" style="margin-top:4px">' + esc(L('h.front')) + '</div><div class="sps-row sps-radio">' +
          radio('spsFront', 'left-chest', S.front, L('lc')) +
          radio('spsFront', 'full-front', S.front, L('ff'), '+' + money(s.full_front_add || 0)) +
          (hasBackOpt ? radio('spsFront', '', S.front || '', L('none')) : '') +
        '</div>' +
        (hasBackOpt
          ? '<div class="sps-h" style="margin-top:10px">' + esc(L('h.back')) + '</div><div class="sps-row sps-radio">' +
              radio('spsBack', '', S.back || '', L('none')) +
              backOptions().map(function (bk) {
                var add = s.back_adds ? Number(s.back_adds[bk] || 0) : 0;
                return radio('spsBack', bk, S.back, L(bk === 'back-top' ? 'back.top' : bk === 'back-full' ? 'back.full' : 'back'), S.front ? '+' + money(add) : L('back.alone'));
              }).join('') +
            '</div>'
          : '');
    }
    // One logo slot per side chosen. A back with no logo of its own uses the front's.
    var slot = function (sd) {
      var mine = S.arts[sd], used = artFor(sd);
      var label = sd === 'back' ? L('h.art.back') : (S.back ? L('h.art.front') : L('h.art'));
      var note = sd === 'back' && !mine && used ? '<span class="sps-small">' + esc(L('same.as.front')) + '</span>' : '';
      return '<div style="margin-top:6px"><div class="sps-small" style="font-weight:600;margin-bottom:4px">' + esc(label) + '</div><div class="sps-up"><button type="button" data-sps="pick" data-side="' + sd + '">' +
        esc(mine ? (mine.filename || L('upload')) : (sd === 'back' && used ? L('upload.other') : L('upload'))) + '</button>' + note + '<span class="sps-small" id="spsUpStatus-' + sd + '"></span></div></div>';
    };
    var warns = [];
    ['front', 'back'].forEach(function (sd) {
      var sp = sd === 'back' ? S.back : S.front; if (!sp) return;
      var pr = S.arts[sd] ? S.probes[sd] : (sd === 'back' ? S.probes.front : null);
      var chk = fileCheck(pr, sp);
      if ((chk.lowRes || chk.whiteBg) && warns.indexOf(chk.lowRes && chk.whiteBg ? 'both' : (chk.lowRes ? 'res' : 'bg')) < 0) warns.push(chk.lowRes && chk.whiteBg ? 'both' : (chk.lowRes ? 'res' : 'bg'));
    });
    var warn = warns.length && !S.printReady ? '<div class="sps-warn">' + esc(warns.indexOf('both') >= 0 ? L('warn.both') : (warns.indexOf('res') >= 0 && warns.indexOf('bg') >= 0 ? L('warn.both') : (warns[0] === 'res' ? L('warn.res') : L('warn.bg')))) + '</div>' : '';
    var artHtml = '<div><div class="sps-h">' + esc(L('h.art')) + '</div>' +
      (S.front ? slot('front') : '') + (S.back ? slot('back') : '') +
      '<input type="file" id="spsFile" accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf" hidden/>' +
      '<div class="sps-radio" style="margin-top:10px">' +
        '<label class="' + (!S.printReady ? 'on' : '') + '"><input type="radio" name="spsPr" value="0"' + (!S.printReady ? ' checked' : '') + '/><span>' + esc(L('asis')) + '<small>' + esc(L('asis.sub')) + '</small></span></label>' +
        '<label class="' + (S.printReady ? 'on' : '') + '"><input type="radio" name="spsPr" value="1"' + (S.printReady ? ' checked' : '') + '/><span>' + esc(L('pr', { f: money(s.print_ready_fee || 0) })) + '<small>' + esc(L('pr.sub')) + '</small></span></label>' +
      '</div>' + (warn ? '<div style="margin-top:8px">' + warn + '</div>' : '') + '</div>';
    var sizeList = sortSizes((c && c.sizes_in_stock) || ['S', 'M', 'L', 'XL']);
    var sizesHtml = '<div><div class="sps-h">' + esc(L('h.sizes', { m: maxQty() })) + '</div><div class="sps-sizes">' + sizeList.map(function (sz) {
      var v = S.sizes[sz] || 0;
      return '<div class="sps-sz"><b>' + esc(sz) + '</b><div class="st"><button type="button" data-sps="minus" data-size="' + esc(sz) + '" aria-label="-">−</button><span>' + v + '</span><button type="button" data-sps="plus" data-size="' + esc(sz) + '" aria-label="+">+</button></div></div>';
    }).join('') + '</div>' + (S.wantsBulk ? '<p class="sps-small" style="margin:8px 0 0">' + L('six.switch') + '</p>' : '') + '</div>';
    var ready = artReady() && n > 0;
    var ctaTxt = !n ? L('add.need.size') : (!artReady() ? L('add.need.art') : L('add', { t: money(totalShown()) }));
    ov.querySelector('.sps-pane').innerHTML =
      '<div><div class="sps-name">' + esc([S.product.brand, S.product.style_number].filter(Boolean).join(' ')) + ' · ' + esc(S.product.name || '') + '</div>' +
      '<div class="sps-price">' + esc(money(unitShown())) + '<small>/' + esc(L('unit')) + ' · ' + esc(per) + '</small></div>' +
      '<div class="sps-sub">' + esc(line2) + '</div>' + lead + '</div>' +
      colourHtml +
      '<div><div class="sps-h">' + esc(L('h.custom')) + '</div><div class="sps-small" style="margin-bottom:8px">' + L('method') + '</div>' +
        '<div class="sps-h" style="margin-top:10px">' + esc(L('h.where')) + '</div>' + where +
        '<div class="sps-note" style="margin-top:10px">' + esc((s.note) || L('note')) + '</div></div>' +
      artHtml + sizesHtml +
      '<div class="sps-foot"><button type="button" class="sps-cta" data-sps="add"' + (ready ? '' : ' disabled') + '>' + esc(ctaTxt) + '</button>' +
        '<div class="sps-small" style="text-align:center;margin-top:6px">' + esc(L('shipping')) + '</div></div>';
  }
  /** The back spots this product may print (the OS's list; none for a tote). */
  function backOptions() {
    var s = cfg() || {}; var b = s.back_placements && s.back_placements[S.cfg.print_area];
    return Array.isArray(b) ? b : [];
  }

  // The OS's price for what is on screen. Debounced; the newest answer wins.
  var _priceTimer = null;
  function reprice() {
    if (!S) return;
    S.priced = null;
    if (_priceTimer) clearTimeout(_priceTimer);
    var seq = ++S.seq;
    _priceTimer = setTimeout(function () {
      if (!S || seq !== S.seq || !pieces() || !spots().length) return;
      fetch(API + '/api/v1/price-cart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [lineForEngine()] }) })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!S || seq !== S.seq || !j || !j.ok || !j.items || !j.items[0]) return;
          var it = j.items[0];
          if (it.priced_as !== 'single') return; // the OS did not price it as a single: keep the table
          var pr = j.print_ready && j.print_ready.amount ? Number(j.print_ready.amount) : 0;
          S.priced = { unit: Number(it.unit_price), line: Number(it.line_total), total: Math.round((Number(it.line_total) + pr) * 100) / 100, single: it.single || null };
          paint();
        })
        .catch(function () {});
    }, 250);
  }
  function placementDesigns() {
    var o = {};
    if (S.front && artFor('front')) o[S.front] = { path: artFor('front').path, url: artFor('front').remote_url || null };
    if (S.back && artFor('back')) o[S.back] = { path: artFor('back').path, url: artFor('back').remote_url || null };
    return o;
  }
  function lineForEngine() {
    var first = (S.front && artFor('front')) || (S.back && artFor('back')) || null;
    return { product_id: S.productId, color_id: S.colorId, qty: pieces(), sizes: S.sizes, placements: spots(), decoration_method: 'dtg',
             design_path: first && first.path || null, placement_designs: placementDesigns(), print_ready: S.printReady || undefined };
  }

  function onChange(e) {
    if (!S) return;
    var el = e.target;
    if (el.name === 'spsFront') { S.front = el.value || null; if (!S.front && !S.back) S.back = backOptions()[0] || null; S.view = S.front ? 'front' : 'back'; reprice(); paint(); }
    else if (el.name === 'spsBack') { S.back = el.value || null; if (!S.front && !S.back) S.front = S.cfg.print_area === 'tote' ? 'bag-front' : 'left-chest'; S.view = S.back ? 'back' : 'front'; reprice(); paint(); }
    else if (el.name === 'spsPr') { S.printReady = el.value === '1'; reprice(); paint(); }
    else if (el.id === 'spsFile') { handleFile(el.files && el.files[0], S.side); el.value = ''; }
  }
  function onClick(e) {
    if (!S) return;
    if (e.target && e.target.id === 'spsOverlay') { close(); return; }
    var b = e.target.closest ? e.target.closest('[data-sps]') : null;
    if (!b) return;
    var act = b.getAttribute('data-sps');
    if (act === 'close') { e.preventDefault(); close(); return; }
    if (act === 'more') { e.preventDefault(); S.showAll = !S.showAll; paint(); return; }
    if (act === 'view') { S.view = b.getAttribute('data-v') === 'back' ? 'back' : 'front'; paint(); return; }
    if (act === 'colour') { S.colorId = b.getAttribute('data-id'); seedSizes(); reprice(); paint(); return; }
    if (act === 'pick') { S.side = b.getAttribute('data-side') === 'back' ? 'back' : 'front'; var f = document.getElementById('spsFile'); if (f) f.click(); return; }
    if (act === 'plus' || act === 'minus') {
      var sz = b.getAttribute('data-size'); var v = S.sizes[sz] || 0;
      if (act === 'plus') {
        if (pieces() >= maxQty()) { S.wantsBulk = true; paint(); return; }
        S.sizes[sz] = v + 1;
      } else if (v > 0) { S.sizes[sz] = v - 1; if (!S.sizes[sz]) delete S.sizes[sz]; }
      S.wantsBulk = false;
      reprice(); paint(); return;
    }
    if (act === 'bulk') {
      e.preventDefault();
      var cb = S.opts.onBulk, pid = S.productId, cid = S.colorId;
      close();
      if (typeof cb === 'function') cb(maxQty() + 1, { product_id: pid, color_id: cid });
      return;
    }
    if (act === 'add') { add(b); return; }
  }

  function handleFile(file, side) {
    if (!file || !S) return;
    side = side === 'back' ? 'back' : 'front';
    if (file.size > 25 * 1024 * 1024) { setStatus(side, L('upload.fail')); return; }
    setStatus(side, L('uploading'));
    var seq = S.seq;
    Promise.all([upload(file), probeImage(file)]).then(function (res) {
      if (!S) return;
      var up = res[0], pr = res[1];
      if (!up || !up.path) { setStatus(side, L('upload.fail')); return; }
      S.arts[side] = { path: up.path, signed_url: pr.drawable ? URL.createObjectURL(file) : up.signed_url, remote_url: up.signed_url, filename: file.name, ar: pr.ar };
      S.probes[side] = pr;
      S.view = side;
      if (seq === S.seq) reprice();
      paint();
    }).catch(function () { setStatus(side, L('upload.fail')); });
  }
  function setStatus(side, msg) { var el = document.getElementById('spsUpStatus-' + side); if (el) el.textContent = msg; }

  /** Bake one side's mockup (the catalogue's compose). */
  function compose(spot, a) {
    var box = BOX[spot] || BOX['left-chest'];
    var ar = (a && a.ar) || 1;
    var cb = { x: Math.max(0, Math.min(1, (box.x - box.w / 2) / 100)), y: Math.max(0, Math.min(1, box.y / 100 - (box.w / 100) * ar / 2)), w: Math.max(0, Math.min(1, box.w / 100)) };
    var sid = null; try { sid = localStorage.getItem('singhsCartId_v1'); } catch (e) {}
    return fetch(API + '/api/shop/compose', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ color_id: S.colorId, placement: spot, design_path: a.path, design_url: a.remote_url || null, box: cb, remove_bg: false, session_id: sid }) })
      .then(function (r) { return r.json().then(function (j) { return r.ok && j ? (j.mockup_url || j.url || null) : null; }); })
      .then(function (url) { return url ? { placement: spot, url: url } : null; })
      .catch(function () { return null; });
  }

  function add(btn) {
    if (!S || !artReady() || !pieces()) return;
    var st = S, c = colour() || {};
    btn.disabled = true; btn.textContent = L('adding');
    var jobs = [];
    if (st.front) jobs.push(compose(st.front, artFor('front')));
    if (st.back) jobs.push(compose(st.back, artFor('back')));
    Promise.all(jobs).then(function (mocks) {
      if (S !== st) return;
      var s = cfg() || {};
      var pls = spots();
      var unit = st.priced && st.priced.unit != null ? st.priced.unit : tablePrice(st.cfg, pieces(), pls);
      var lineTotal = st.priced && st.priced.line != null ? st.priced.line : Math.round(unit * pieces() * 100) / 100;
      var first = (st.front && artFor('front')) || artFor('back');
      var boxes = {}; pls.forEach(function (x) { boxes[x] = BOX[x]; });
      var line = {
        product_id: st.productId, color_id: st.colorId, color_name: c.color_name || '',
        brand: st.product.brand || '', style_number: st.product.style_number || '', name: st.product.name || '',
        garment_type: st.product.garment_type || null, supplier_code: st.product.supplier_code || null,
        hero_url: c.mockup_front_url || st.product.hero_image_url || '',
        qty: pieces(), sizes: JSON.parse(JSON.stringify(st.sizes)),
        placements: pls, sides: pls.length, decoration_type: 'dtg',
        design_path: first.path, design_url: first.remote_url || null,
        placement_designs: placementDesigns(),
        design_boxes: boxes,
        mockups: mocks.filter(Boolean),
        // Singles (read by quote.js and the OS)
        is_single: true,
        print_ready: st.printReady || undefined,
        single_unit_price: unit,
        single_line_total: lineTotal,
        single_print_ready_fee: st.printReady ? Number(s.print_ready_fee || 0) : 0,
        single_in_stock: inStock(st.colorId),
        single_lead: inStock(st.colorId) ? leadIn() : String(leadOther())
      };
      writeLine(line);
      try { if (window.spTrack) window.spTrack('singles_add_to_cart', { product_id: line.product_id, qty: line.qty, color_name: line.color_name, print_ready: !!line.print_ready, back: !!st.back }); } catch (e) {}
      var after = st.opts.onAdded;
      paintDone();
      if (typeof after === 'function') { try { after(line); } catch (e) {} }
    });
  }
  function writeLine(line) {
    if (window.SinghsCart && typeof window.SinghsCart.read === 'function' && typeof window.SinghsCart.write === 'function') {
      var c = window.SinghsCart.read(); c.items = c.items || []; c.items.push(line); window.SinghsCart.write(c); return;
    }
    var cart; try { cart = JSON.parse(sessionStorage.getItem(CART_KEY) || '{"items":[]}'); } catch (e) { cart = { items: [] }; }
    cart.items = cart.items || []; cart.items.push(line);
    try { sessionStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
    try { window.dispatchEvent(new Event('singhsCartChange')); } catch (e) {}
  }
  function paintDone() {
    var ov = document.getElementById('spsOverlay'); if (!ov) return;
    var quoteUrl = (lang() === 'fr' ? '/fr/quote' : '/quote');
    var onQuote = /\/quote(\.html)?$/.test(location.pathname);
    ov.querySelector('.sps').innerHTML = '<button class="sps-x" type="button" data-sps="close" aria-label="' + esc(L('close')) + '">×</button>' +
      '<div class="sps-done" style="grid-column:1/-1"><div style="font-size:1.4rem;font-weight:700">✓ ' + esc(L('added')) + '</div>' +
      (onQuote
        ? '<button type="button" data-sps="close" style="background:#1a1a1a;color:#fff;border:0">' + esc(L('go.checkout')) + '</button>'
        : '<a href="' + quoteUrl + '" style="background:#1a1a1a;color:#fff">' + esc(L('go.checkout')) + '</a><button type="button" data-sps="close" style="background:#f2f0ea;border:0">' + esc(L('keep')) + '</button>') +
      '</div>';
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
    injectCss();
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
        '<ol><li>' + esc(L('q.panel.1')) + '</li><li>' + esc(L('q.panel.2', { f: money(s.print_ready_fee || 0) })) + '</li><li>' + esc(L('q.panel.3', { d: leadIn() })) + '</li></ol>' +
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
    on: on, product: product, open: open, close: close, maxQty: maxQty, leadIn: leadIn, leadOther: leadOther,
    tablePrice: tablePrice, t: L, money: money, setQuoteMode: setQuoteMode,
    // For the check script.
    _fileCheck: fileCheck, _BOX: BOX
  };
})();
