// p-singles.js — singles (1-5 pieces) on the /p/<slug> product pages.
// Owner, 2026-12-14. Loaded by components.js only on a /p/ page whose product
// is in the OS's singles list (registry.singles). Everything comes from the
// registry: change a price or a colour in Settings -> Singles and this page
// follows with no deploy.
//
// The page shows the singles price for the quantity (?qty=1..5), the colours
// on hand first (2-4 business days) and every other colour (regular 5-10),
// and sends the customer to the product window on the catalogue with all of
// it filled in (?qty, ?open, ?color, ?placement), where they add their logo,
// then sizes and payment on the quote page: the same checkout as everything
// else, paid in full.
//
// URL parameters (anything invalid is ignored):
//   ?qty=1..5   ?color=<name or id>   ?placement=left-chest|full-front|back-top|back-across|back-full|bag-front
//   ?lang=fr    on the English page goes to the French one, parameters kept.

(function () {
  'use strict';
  var API = 'https://singhsprint-crm.vercel.app';
  var FR = (document.documentElement.lang || '').toLowerCase().indexOf('fr') === 0;
  var params; try { params = new URLSearchParams(location.search); } catch (e) { params = { get: function () { return null; } }; }

  // ?lang=fr on the English page: the French page, same parameters.
  if (!FR && String(params.get('lang') || '').toLowerCase() === 'fr' && /^\/p\//.test(location.pathname)) {
    var q = new URLSearchParams(location.search); q.delete('lang');
    location.replace('/fr' + location.pathname + (q.toString() ? '?' + q.toString() : ''));
    return;
  }

  var T = {
    en: {
      pill: 'From 1 piece', each: 'each', pcs: '{n} pieces', pc: '1 piece', sub: '{t} before tax',
      from2: '${p} each from 2', instock: 'In stock · ready in {d} business days', other: 'Ready in 5-10 business days',
      onhand: 'On hand · {d} business days', others: 'Every other colour', qty: 'Quantity', colour: 'Colour',
      go: 'Add your logo and order', six: '6 or more? Get the volume price', note: 'Printed on the front, the back or both. Full front +${ff}, oversized +${ov}. Sleeves and embroidery start at 6.',
      fast: '{d} days', min: 'Order 1 to {m} pieces of this item printed on the front, the back or both, paid in full at checkout. In-stock colours ship in {d} business days, other colours in 5-10. Sleeves and embroidery start at 6 pieces ({e} for embroidery), any mix of colours. Rush is available on in-stock colours. Local pickup in Sainte-Anne-de-Bellevue is free, and we ship Canada-wide.'
    },
    fr: {
      pill: 'Dès 1 pièce', each: 'chacun', pcs: '{n} pièces', pc: '1 pièce', sub: '{t} avant taxes',
      from2: '{p} $ chacun dès 2', instock: 'En stock · prêt en {d} jours ouvrables', other: 'Prêt en 5 à 10 jours ouvrables',
      onhand: 'En stock · {d} jours ouvrables', others: 'Toutes les autres couleurs', qty: 'Quantité', colour: 'Couleur',
      go: 'Ajoutez votre logo et commandez', six: '6 ou plus? Voir le prix volume', note: 'Imprimé à l\'avant, au dos ou les deux. Pleine face avant +{ff} $, surdimensionné +{ov} $. Manches et broderie dès 6.',
      fast: '{d} jours', min: 'Commandez de 1 à {m} pièces de cet article imprimées à l\'avant, au dos ou les deux, payées en entier au paiement. Les couleurs en stock partent en {d} jours ouvrables, les autres en 5 à 10. Manches et broderie dès 6 pièces ({e} en broderie), couleurs mélangées. Commande urgente offerte sur les couleurs en stock. Ramassage gratuit à Sainte-Anne-de-Bellevue, livraison partout au Canada.'
    }
  };
  function L(k, v) {
    var s = (FR ? T.fr : T.en)[k] || T.en[k] || '';
    if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(String(v[x])); });
    return s;
  }
  function money(n) { return FR ? Number(n).toFixed(2).replace('.', ',') + ' $' : '$' + Number(n).toFixed(2); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function cfg() { var s = window.SP_SINGLES; return (s && Array.isArray(s.products)) ? s : null; }
  function productId() {
    var a = document.querySelector('a[href*="/quote?product="]');
    var m = a && /product=([0-9a-f-]{36})/i.exec(a.getAttribute('href') || '');
    return m ? m[1] : null;
  }
  function single(pid) {
    var s = cfg(); if (!s || !pid) return null;
    for (var i = 0; i < s.products.length; i++) if (s.products[i].product_id === pid) return s.products[i];
    return null;
  }
  function spots(sp) {
    var s = cfg() || {}, area = sp.print_area || 'chest';
    return {
      fronts: (s.placements && s.placements[area]) || (area === 'tote' ? ['bag-front'] : ['left-chest', 'full-front', 'oversized']),
      backs: (s.back_placements && s.back_placements[area]) || (area === 'tote' ? [] : ['back-top', 'back-across', 'back-full'])
    };
  }
  /** The OS's singles price (lib/shop/singles.ts singlesUnitPrice), from the same settings. */
  function unit(sp, n, pls) {
    var s = cfg() || {}, x = spots(sp);
    var hasFront = pls.some(function (p) { return x.fronts.indexOf(p) >= 0; });
    var back = pls.filter(function (p) { return x.backs.indexOf(p) >= 0; })[0];
    var base = n <= 1 ? Number(sp.price_1) : Number(sp.price_2_5);
    var ff = pls.indexOf('full-front') >= 0 ? Number(s.full_front_add || 0) : (pls.indexOf('oversized') >= 0 ? Number(s.oversized_add != null ? s.oversized_add : 6) : 0);
    var bk = (hasFront && back && s.back_adds) ? Number(s.back_adds[back] || 0) : 0;
    return Math.round((base + ff + bk) * 100) / 100;
  }
  function lead() {
    var s = cfg() || {};
    var a = Number(s.lead_days_in_stock_min) || Number(s.lead_days_in_stock) || 2, b = Number(s.lead_days_in_stock) || 4;
    return a < b ? a + '-' + b : String(b);
  }
  function maxQty() { return Number((cfg() || {}).max_qty) || 5; }

  var CSS = [
    '.sps-pdp{border:1px solid #e3e0d8;border-radius:16px;padding:18px;margin:0 0 22px;background:#faf9f5}',
    '.sps-pdp__pill{display:inline-block;background:#e8ff3c;color:#1a1a1a;font-size:.7rem;font-weight:800;letter-spacing:.04em;border-radius:999px;padding:4px 10px;margin-bottom:10px}',
    '.sps-pdp__price{font-size:1.6rem;font-weight:700;line-height:1.1}',
    '.sps-pdp__price small{font-size:.85rem;font-weight:500;color:#666;margin-left:4px}',
    '.sps-pdp__sub{font-size:.86rem;color:#444;margin-top:4px}',
    '.sps-pdp__lead{font-size:.86rem;color:#155c33;font-weight:600;margin-top:6px}',
    '.sps-pdp__lead.is-other{color:#555;font-weight:500}',
    '.sps-pdp__h{font-size:.7rem;letter-spacing:.08em;font-weight:700;color:#555;text-transform:uppercase;margin:16px 0 8px}',
    '.sps-pdp__qty{display:inline-flex;border:1px solid #d9d5ca;border-radius:999px;padding:3px;gap:3px;background:#fff}',
    '.sps-pdp__qty button{border:0;background:transparent;border-radius:999px;min-width:38px;padding:7px 10px;font:inherit;font-weight:700;cursor:pointer}',
    '.sps-pdp__qty button[aria-pressed="true"]{background:#1a1a1a;color:#fff}',
    '.sps-pdp__cols{display:flex;flex-wrap:wrap;gap:10px}',
    '.sps-pdp__col{display:flex;flex-direction:column;align-items:center;gap:4px;border:1.5px solid transparent;border-radius:10px;padding:6px;background:transparent;cursor:pointer;font:inherit;min-width:62px}',
    '.sps-pdp__col[aria-pressed="true"]{border-color:#1a1a1a;background:#fff}',
    '.sps-pdp__dot{width:28px;height:28px;border-radius:50%;border:1px solid rgba(0,0,0,.12)}',
    '.sps-pdp__cn{font-size:.72rem;text-align:center;line-height:1.2}',
    '.sps-pdp__fast{background:#e7f6ec;color:#155c33;border-radius:999px;font-size:.6rem;font-weight:700;padding:2px 7px;white-space:nowrap}',
    '.sps-pdp__go{display:block;text-align:center;margin-top:16px;background:#1a1a1a;color:#fff;border-radius:999px;padding:14px 18px;font-weight:700;text-decoration:none}',
    '.sps-pdp__six{display:inline-block;margin-top:10px;font-size:.82rem;color:#1a1a1a;text-decoration:underline}',
    '.sps-pdp__note{font-size:.78rem;color:#666;margin-top:10px}'
  ].join('\n');

  var S = null;   // { sp, product, qty, colorId, placement }

  function boot() {
    if (S || !cfg()) return;
    var pid = productId(), sp = single(pid);
    if (!sp) return;
    var q = parseInt(params.get('qty'), 10);
    if (q >= maxQty() + 1) return;   // 6+: the page as it is (volume pricing)
    S = { sp: sp, product: null, qty: (q >= 1 && q <= maxQty()) ? q : 1, colorId: null, placement: null };
    var pl = String(params.get('placement') || '').toLowerCase();
    if (pl && (spots(sp).fronts.indexOf(pl) >= 0 || spots(sp).backs.indexOf(pl) >= 0)) S.placement = pl;
    fetch(API + '/api/catalog?product_id=' + encodeURIComponent(pid) + '&limit=1')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var p = d && d.products && d.products[0];
        if (!p) { S = null; return; }
        S.product = p;
        var want = String(params.get('color') || '').trim().toLowerCase();
        var cols = p.colors || [];
        var hit = want ? cols.filter(function (c) { return c.color_id === want || String(c.color_name || '').replace(/_\d+$/, '').toLowerCase() === want; })[0] : null;
        var firstFast = cols.filter(function (c) { return (sp.in_stock_color_ids || []).indexOf(c.color_id) >= 0; })[0];
        S.colorId = (hit || firstFast || cols[0] || {}).color_id || null;
        mount();
      })
      .catch(function () { S = null; });
  }

  function mount() {
    if (!document.getElementById('spsPdpCss')) {
      var st = document.createElement('style'); st.id = 'spsPdpCss'; st.textContent = CSS; document.head.appendChild(st);
    }
    var ctas = document.querySelector('.product-hero__ctas');
    if (!ctas) return;
    var box = document.getElementById('spsPdp');
    if (!box) {
      box = document.createElement('div'); box.id = 'spsPdp'; box.className = 'sps-pdp';
      ctas.parentNode.insertBefore(box, ctas);
      box.addEventListener('click', onClick);
    }
    // The page's own volume price and "Get a quote" move below as the 6+ path.
    var price = document.querySelector('.product-hero__price'), hint = document.querySelector('.product-hero__hint');
    if (price) price.style.display = 'none';
    if (hint) hint.style.display = 'none';
    // The minimum paragraph speaks for 6+; say what is true for this blank.
    document.querySelectorAll('.copy-section p').forEach(function (p) {
      if (/Minimum order is|Minimum de commande|commande minimum/i.test(p.textContent)) {
        p.textContent = L('min', { m: maxQty(), d: lead(), e: window.SP_MIN_EMBROIDERED || 12 });
      }
    });
    paint();
  }

  function colourList() {
    var sp = S.sp, seen = {}, fast = [], rest = [];
    (S.product.colors || []).forEach(function (c) {
      var name = String(c.color_name || '').replace(/_\d+$/, '');
      if (!name || seen[name]) return; seen[name] = 1;
      var row = { id: c.color_id, name: name, hex: c.hex_code || '#ccc', fast: (sp.in_stock_color_ids || []).indexOf(c.color_id) >= 0 };
      (row.fast ? fast : rest).push(row);
    });
    return { fast: fast, rest: rest };
  }
  function pls() {
    var x = spots(S.sp);
    return [S.placement || x.fronts[0]];
  }
  function paint() {
    var box = document.getElementById('spsPdp'); if (!box || !S || !S.product) return;
    // The photo follows the colour picked.
    try {
      var sel = (S.product.colors || []).filter(function (c) { return c.color_id === S.colorId; })[0];
      var img = document.querySelector('.product-hero__photo img');
      if (sel && sel.mockup_front_url && img) img.src = /^https:\/\/singhsprint-crm/.test(sel.mockup_front_url) ? sel.mockup_front_url : API + '/api/image-proxy?url=' + encodeURIComponent(sel.mockup_front_url);
    } catch (e) {}
    var n = S.qty, u = unit(S.sp, n, pls()), cl = colourList();
    var fastSel = (S.sp.in_stock_color_ids || []).indexOf(S.colorId) >= 0;
    var sw = function (list) {
      return '<div class="sps-pdp__cols">' + list.map(function (c) {
        return '<button type="button" class="sps-pdp__col" data-col="' + esc(c.id) + '" aria-pressed="' + (c.id === S.colorId) + '" title="' + esc(c.name) + '">' +
          '<span class="sps-pdp__dot" style="background:' + esc(c.hex) + '"></span><span class="sps-pdp__cn">' + esc(c.name) + '</span>' +
          (c.fast ? '<span class="sps-pdp__fast">' + esc(L('fast', { d: lead() })) + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    };
    var qtys = []; for (var i = 1; i <= maxQty(); i++) qtys.push(i);
    var s = cfg() || {};
    box.innerHTML =
      '<span class="sps-pdp__pill">' + esc(L('pill')) + '</span>' +
      '<div class="sps-pdp__price">' + esc(money(u)) + '<small>' + esc(L('each')) + ' · ' + esc(n === 1 ? L('pc') : L('pcs', { n: n })) + '</small></div>' +
      '<div class="sps-pdp__sub">' + esc(L('sub', { t: money(Math.round(u * n * 100) / 100) })) +
        (n === 1 ? ' · ' + esc(L('from2', { p: FR ? Number(unit(S.sp, 2, pls())).toFixed(2).replace('.', ',') : Number(unit(S.sp, 2, pls())).toFixed(2) })) : '') + '</div>' +
      '<div class="sps-pdp__lead' + (fastSel ? '' : ' is-other') + '">' + esc(fastSel ? L('instock', { d: lead() }) : L('other')) + '</div>' +
      '<div class="sps-pdp__h">' + esc(L('qty')) + '</div>' +
      '<div class="sps-pdp__qty" role="group">' + qtys.map(function (k) { return '<button type="button" data-qty="' + k + '" aria-pressed="' + (k === n) + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="sps-pdp__h">' + esc(L('colour')) + (cl.fast.length ? ' · ' + esc(L('onhand', { d: lead() })) : '') + '</div>' +
      (cl.fast.length ? sw(cl.fast) + '<div class="sps-pdp__h">' + esc(L('others')) + ' · 5-10</div>' : '') + sw(cl.rest) +
      '<a class="sps-pdp__go" href="' + esc(orderUrl()) + '">' + esc(L('go')) + ' →</a>' +
      '<div class="sps-pdp__note">' + esc(L('note', { ff: FR ? String(Number(s.full_front_add || 0)) : Number(s.full_front_add || 0).toFixed(2), ov: FR ? String(Number(s.oversized_add != null ? s.oversized_add : 6)) : Number(s.oversized_add != null ? s.oversized_add : 6).toFixed(2) })) + '</div>' +
      '<a class="sps-pdp__six" href="' + esc((FR ? '/fr' : '') + '/catalog?qty=6&open=' + encodeURIComponent(S.sp.product_id)) + '">' + esc(L('six')) + '</a>';
  }
  function orderUrl() {
    var u = (FR ? '/fr/catalog' : '/catalog') + '?qty=' + S.qty + '&open=' + encodeURIComponent(S.sp.product_id);
    if (S.colorId) u += '&color=' + encodeURIComponent(S.colorId);
    if (S.placement) u += '&placement=' + encodeURIComponent(S.placement);
    return u;
  }
  function onClick(e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-qty')) { S.qty = parseInt(b.getAttribute('data-qty'), 10) || 1; paint(); }
    else if (b.hasAttribute('data-col')) { S.colorId = b.getAttribute('data-col'); paint(); }
  }

  if (cfg()) boot();
  document.addEventListener('sp:site-minimums', boot);
  window.SP_PDP_SINGLES = { unit: unit, boot: boot };
})();
