/* business-pages.js
   Behaviour for the pages built by scripts/build_business_pages.py:
     1. the "Start a quote" ticket (same hand-off as the homepage fold:
        /quote?garment=&qty=&method=, read by quote.js)
     2. the price card's garment tabs
     3. the price-sheet email gate on /businesses
     4. the page's Meta ViewContent event
   French strings are picked by <html lang>, since /fr is a static mirror. */
(function () {
  var FR = (document.documentElement.lang || '').toLowerCase().indexOf('fr') === 0;
  var T = function (en, fr) { return FR ? fr : en; };

  // ---------- 1. quote ticket ----------
  // Lowest price per garment at 24 pieces, from the pricing engine
  // (2026-12-14). Shown as a hint only; the quote is priced live.
  var HINT = {
    'T-Shirt':   { p: ['$15.95', 'Gildan 64000'], e: null },
    'Hoodie':    { p: ['$29.95', 'Gildan 18500'], e: ['$36.95', 'Gildan 18500'] },
    'Crewneck':  { p: ['$27.95', 'Gildan 18000'], e: null },
    'Polo':      { p: null, e: ['$26.95', 'Gildan 8800'] },
    'Hat/Cap':   { p: null, e: ['$19.95', 'Valucap VC300A'] },
    'Tote Bag':  { p: ['$17.95', 'Q-Tees Q800'], e: null }
  };
  // Business pages (data-volume): the hint is at 50 pieces.
  var HINT50 = {
    'T-Shirt':   { p: ['$14.95', 'Gildan 64000'], e: null },
    'Hoodie':    { p: ['$27.95', 'Gildan 18500'], e: ['$35.95', 'Gildan 18500'] },
    'Crewneck':  { p: ['$24.95', 'Gildan 18000'], e: null },
    'Polo':      { p: null, e: ['$23.95', 'Gildan 8800'] },
    'Hat/Cap':   { p: null, e: ['$17.95', 'Valucap VC300A'] },
    'Tote Bag':  { p: ['$16.95', 'Q-Tees Q800'], e: null }
  };
  var LOW = { b6: 6, b12: 12, b24: 24, b50: 50, b100: 100, b150: 150, b200: 200 };

  document.querySelectorAll('form.ticket').forEach(function (form) {
    var g = form.querySelector('.q-garment'), q = form.querySelector('.q-qty'),
        m = form.querySelector('.q-method'), note = form.querySelector('.note'),
        go = form.querySelector('.fold-cta'), tix = form.querySelector('.tix');
    if (!g || !q || !m || !go) return;
    var d = new Date();
    if (tix) tix.textContent = 'No. SP-' + String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');

    var vol = form.getAttribute('data-volume') === '1';
    function refresh() {
      var stitched = m.value === 'Embroidery', lines = [];
      if (vol) {
        lines.push(T('Prices drop at <b>50</b>, <b>100</b> and <b>200 pieces</b>.', 'Les prix baissent à <b>50</b>, <b>100</b> et <b>200 pièces</b>.'));
      } else if (stitched && LOW[q.value] < 12) {
        lines.push(T('Embroidery starts at <b>12 pieces</b>.', 'La broderie commence à <b>12 pièces</b>.'));
      } else {
        lines.push(T('Printed from <b>6 pieces</b>, embroidered from <b>12</b>.', 'Impression dès <b>6 pièces</b>, broderie dès <b>12</b>.'));
      }
      var at = vol ? 50 : 24, h = (vol ? HINT50 : HINT)[g.value], row = h && (stitched ? h.e : (h.p || h.e));
      if (row) lines.push(T('Around <b>' + row[0] + ' each</b> at ' + at + ' (' + row[1] + '), logo included.',
                            'Environ <b>' + (FR ? row[0].replace('$', '').replace('.', ',') + '\u00a0$' : row[0]) + ' chacun</b> à ' + at + ' (' + row[1] + '), logo inclus.'));
      if (g.value === 'Bring Your Own') lines.push(T('You supply the garments, we quote the decoration.', 'Vous fournissez les vêtements, on soumissionne la décoration.'));
      if (note) note.innerHTML = lines.join('<br>');
      var p = new URLSearchParams({ garment: g.value, qty: q.value, method: m.value });
      go.setAttribute('href', (FR ? '/fr/quote?' : '/quote?') + p.toString());
    }
    [g, q, m].forEach(function (el) { el.addEventListener('change', refresh); });
    refresh();
    form.addEventListener('submit', function (e) { e.preventDefault(); go.click(); });
  });

  // ---------- 2. price card tabs ----------
  document.querySelectorAll('[data-pricebox]').forEach(function (box) {
    var data; try { data = JSON.parse(box.getAttribute('data-pricebox')); } catch (e) { return; }
    var title = box.querySelector('.pricebox__head b'), rows = box.querySelector('.rows');
    function show(i) {
      var t = data[i];
      title.textContent = FR && t.title_fr ? t.title_fr : t.title;
      rows.innerHTML = t.rows.map(function (r, n) {
        var last = n === t.rows.length - 1;
        var lbl = FR ? r[0].replace('pieces', 'pièces') : r[0];
        var price = FR ? r[1].replace('$', '').replace('.', ',') + '\u00a0$' : r[1];
        return '<div class="prow' + (last ? ' prow--hl' : '') + '"><span class="m">' + lbl + '</span><strong>' + price + '</strong></div>';
      }).join('');
      box.querySelectorAll('.tabs button').forEach(function (b, n) { b.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
    }
    box.querySelectorAll('.tabs button').forEach(function (b, n) { b.addEventListener('click', function () { show(n); }); });
    show(0);
  });

  // ---------- 3. price-sheet gate ----------
  var gate = document.getElementById('pricingPdfForm');
  if (gate) gate.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = (document.getElementById('pricingPdfEmail') || {}).value || '';
    if (!email) return;
    fetch('https://singhsprint-crm.vercel.app/api/inbound', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ kind: 'pricing_pdf', email: email, source_url: location.href, notes: 'Downloaded 2026 bulk pricing PDF' })
    }).catch(function () {});
    fetch('https://singhsprint-crm.vercel.app/api/pricing-sheet', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ email: email, lang: FR ? 'fr' : 'en' })
    }).catch(function () {});
    // A price-sheet download is its own custom event, not a Lead (2026-11-15).
    try {
      var id = (window.SP_META && window.SP_META.newEventId) ? window.SP_META.newEventId() : ('ps-' + Date.now());
      var props = { content_name: 'Pricing PDF Download', content_category: 'B2B' };
      if (typeof fbq === 'function') fbq('trackCustom', 'PriceSheetDownload', props, { eventID: id });
      if (window.SP_META && window.SP_META.send) window.SP_META.send('PriceSheetDownload', id, props);
    } catch (err) {}
    gate.style.display = 'none';
    var ok = document.getElementById('pricingPdfSuccess'); if (ok) ok.style.display = 'block';
    var a = document.createElement('a');
    a.href = '/downloads/SinghsPrint_Bulk_Pricing_2026.pdf';
    a.download = 'SinghsPrint_Bulk_Pricing_2026.pdf';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  });

  // ---------- 4. ViewContent ----------
  var vc = document.body.getAttribute('data-vc');
  if (vc) document.addEventListener('DOMContentLoaded', function () {
    try { var v = JSON.parse(vc); fbq('track', 'ViewContent', v); } catch (e) {}
  });
})();
