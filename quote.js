// Fabric Print / Film Print (2026-12-15): the engine method for a cart or
// page method. 'dtf' is Film Print, 'embroidery' is stitched, anything else
// (dtg, DTG, '', not-sure, print) is Fabric Print, the default.
function spEngineMeth(v) {
  var m = String(v || '').toLowerCase();
  if (m === 'embroidery') return 'embroidery';
  if (m === 'dtf' || m === 'film') return 'dtf';
  return 'dtg';
}
try { window.spEngineMeth = spEngineMeth; } catch (e) {}
// The "i" beside each method box: hover / focus on desktop, press and hold
// (or tap) on a phone. Same markup and behaviour as the catalog modal.
function spInfoTipHtml(text, label, art) {
  var esc = function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  return '<span class="sp-info" tabindex="0" role="button" aria-label="' + esc(label + ': ' + text) + '">' +
           '<span class="sp-info__i" aria-hidden="true">i</span>' +
           '<span class="sp-info__tip" role="tooltip">' + (art || esc(text)) + '</span>' +
         '</span>';
}
// Keep the tip inside whatever box would clip it (the cart panel, the
// product window) and inside the screen: shift it sideways as needed.
// Little looping cross-sections for the method "i" tips (2026-12-15, set 1:
// woven threads, brand yellow). Fabric Print: drops fall and the threads
// themselves turn yellow. Film Print: a press lays a yellow film ON TOP of the
// weave. Embroidery: a needle runs yellow thread up and down through it.
// Pure SVG + CSS (spa-* keyframes in the page CSS); no images to load.
function spMethodArt(kind) {
  var k = String(kind || '').toLowerCase();
  if (k === 'dtg' || k === 'fabric') k = 'fabric';
  else if (k === 'dtf' || k === 'film') k = 'film';
  else if (k === 'embroidery' || k === 'emb') k = 'emb';
  else return '';
  var INK = '#e8ff3c', EDGE = '#8a9a12', uid = 'spa' + k + Math.floor(Math.random() * 1e6);
  var y = 64, a = 7, pa = 'M6 ' + y, pb = 'M6 ' + y;
  for (var i = 0; i < 10; i++) {
    var x = 6 + i * 20.8;
    pa += ' Q ' + (x + 10.4) + ' ' + (y + (i % 2 ? a : -a) * 2) + ' ' + (x + 20.8) + ' ' + y;
    pb += ' Q ' + (x + 10.4) + ' ' + (y + (i % 2 ? -a : a) * 2) + ' ' + (x + 20.8) + ' ' + y;
  }
  var weave = '<path d="' + pa + '" fill="none" stroke="#d9d1bc" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="' + pb + '" fill="none" stroke="#e9e3d3" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="' + pa + '" fill="none" stroke="#c9c0a8" stroke-width="1" opacity=".6"/>' +
    '<path d="' + pb + '" fill="none" stroke="#c9c0a8" stroke-width="1" opacity=".6"/>';
  var s = '';
  if (k === 'fabric') {
    s = '<rect x="72" y="2" width="76" height="11" rx="3" fill="#4a4a4a"/>' +
      [82, 96, 110, 124, 138].map(function (x, j) {
        return '<circle class="spa-drop" style="animation-delay:' + (j * 0.1).toFixed(2) + 's" cx="' + x + '" cy="18" r="3.2" fill="' + INK + '" stroke="' + EDGE + '" stroke-width="1"/>';
      }).join('') + weave +
      '<g class="spa-soak"><clipPath id="' + uid + '"><rect x="68" y="40" width="84" height="50"/></clipPath><g clip-path="url(#' + uid + ')">' +
      '<path d="' + pa + '" fill="none" stroke="' + EDGE + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="' + pb + '" fill="none" stroke="' + EDGE + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="' + pa + '" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="' + pb + '" fill="none" stroke="#d8ef2a" stroke-width="6" stroke-linecap="round"/></g></g>';
  } else if (k === 'film') {
    s = weave +
      '<g class="spa-press"><rect x="52" y="0" width="116" height="9" rx="3" fill="#8a857a"/></g>' +
      '<g class="spa-film"><rect x="58" y="10" width="104" height="6" rx="1.5" fill="' + INK + '" stroke="' + EDGE + '"/>' +
      '<clipPath id="' + uid + '"><rect x="58" y="10" width="104" height="6"/></clipPath><g clip-path="url(#' + uid + ')"><rect class="spa-shine" x="58" y="6" width="14" height="14" fill="rgba(255,255,255,.7)" transform="skewX(-25)"/></g></g>';
  } else {
    var p = 'M40 ' + (y - 14);
    for (var j = 0; j < 7; j++) { var x0 = 40 + j * 20; p += ' L ' + (x0 + 10) + ' ' + (y + 12) + ' L ' + (x0 + 20) + ' ' + (y - 14); }
    s = weave +
      '<path class="spa-sew" d="' + p + '" fill="none" stroke="' + EDGE + '" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path class="spa-sew" d="' + p + '" fill="none" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>';
  }
  var cap = k === 'fabric' ? 'Ink soaks into the cotton' : k === 'film' ? 'Film pressed on top' : 'Thread stitched in';
  try { var _tc = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t('cat.detail.art.' + k) : ''; if (_tc) cap = _tc; } catch (e) {}
  return '<span class="sp-info__art sp-info__art--' + k + '" aria-hidden="true">' +
    '<svg viewBox="0 0 220 86" width="100%">' + s + '</svg>' +
    '<span class="sp-info__cap">' + cap + '</span></span>';
}

// The tip is shown in ONE floating box on <body>, fixed to the screen, so no
// panel, scroll area or sticky footer can clip it. Below the "i" when it
// fits, above when there is more room there, always inside the screen.
function spTipFloatEl() {
  var f = document.getElementById('spTipFloat');
  if (!f) {
    f = document.createElement('div');
    f.id = 'spTipFloat';
    f.className = 'sp-info__tip sp-tipfloat';
    f.setAttribute('role', 'tooltip');
    document.body.appendChild(f);
  }
  return f;
}
function spFitInfoTip(el) {
  var src = el.querySelector('.sp-info__tip'); if (!src) return;
  var f = spTipFloatEl();
  // Fresh clip-path ids: the hidden copy's ids would win and not clip.
  f.innerHTML = src.innerHTML.replace(/spa(fabric|film|emb)(\d+)/g, 'spa$1$2f');
  f.classList.remove('is-up');
  f.style.left = '0px'; f.style.top = '0px'; f.style.display = 'block';
  var vw = window.innerWidth || document.documentElement.clientWidth;
  var vh = window.innerHeight || document.documentElement.clientHeight;
  var w = Math.min(240, vw - 16);
  f.style.width = w + 'px';
  var ir = el.getBoundingClientRect(), h = f.getBoundingClientRect().height;
  var left = Math.round(ir.left + ir.width / 2 + 18 - w);
  left = Math.max(8, Math.min(left, vw - w - 8));
  var below = vh - ir.bottom - 8, above = ir.top - 8;
  var up = h + 10 > below && above > below;
  var top = up ? Math.max(8, ir.top - 10 - h) : Math.min(ir.bottom + 10, Math.max(8, vh - h - 8));
  if (up) f.classList.add('is-up');
  f.style.left = left + 'px'; f.style.top = Math.round(top) + 'px';
  f.style.setProperty('--sp-tip-arrow-x', Math.round(ir.left + ir.width / 2 - left - 6) + 'px');
  f.classList.add('is-on');
  el.classList.add('is-open');
  // The box the i sat in can be redrawn under the pointer (a price came
  // back); hide the tip then instead of leaving it on screen.
  clearInterval(window._spTipWatch);
  window._spTipWatch = setInterval(function () { if (!document.body.contains(el)) { clearInterval(window._spTipWatch); spHideInfoTip(null); } }, 300);
}
function spHideInfoTip(el) {
  var f = document.getElementById('spTipFloat');
  if (f) { f.classList.remove('is-on'); f.style.display = 'none'; }
  if (el) el.classList.remove('is-open');
  else document.querySelectorAll('.sp-info.is-open').forEach(function (o) { o.classList.remove('is-open'); });
}
function spWireInfoTips(root) {
  (root || document).querySelectorAll('.sp-info').forEach(function (el) {
    if (el._spWired) return;
    el._spWired = true;
    var hold = null;
    var show = function () { document.querySelectorAll('.sp-info.is-open').forEach(function (o) { if (o !== el) o.classList.remove('is-open'); }); spFitInfoTip(el); };
    var hide = function () { spHideInfoTip(el); };
    el.addEventListener('mouseenter', show);
    el.addEventListener('mouseleave', hide);
    el.addEventListener('focus', show);
    el.addEventListener('blur', hide);
    var wasOpen = false;
    el.addEventListener('touchstart', function (e) { wasOpen = el.classList.contains('is-open'); if (!wasOpen) hold = setTimeout(show, 250); e.stopPropagation(); }, { passive: true });
    el.addEventListener('touchend', function (e) { clearTimeout(hold); if (wasOpen) hide(); else if (!el.classList.contains('is-open')) show(); e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (el.classList.contains('is-open')) hide(); else show(); });
  });
  if (!window._spInfoDocWired) {
    window._spInfoDocWired = true;
    document.addEventListener('click', function () { spHideInfoTip(null); });
    window.addEventListener('scroll', function () { spHideInfoTip(null); }, true);
    window.addEventListener('resize', function () { spHideInfoTip(null); });
  }
}
// Wire tips as the cart re-renders.
try {
  new MutationObserver(function () { spWireInfoTips(document); }).observe(document.documentElement, { childList: true, subtree: true });
} catch (e) {}
// Extracted from quote.html (was the main inline <script> block). Loaded with
// defer; shared by the EN page and its /fr/ mirror so it is parsed from cache.
// ===== STATE =====
    var state = {
      product: '',
      garment: 'tshirt',
      color: '#111111',
      colorName: 'Black',
      placement: 'front',
      service: 'DTG',
      view: 'front',
      designSrc: null
    };

    // 2026-09-17 — the all-Canadian blanks toggle lived here: a `canadianBlanks`
    // state flag, a toggleCanadianBlanks() nothing had called since the visible
    // checkbox was retired, and a +$2/unit branch in the price function. We no
    // longer carry Rue Saint-Patrick, which was the only supplier it applied to.
    var colorNames = {
      '#111111': 'Black',
      '#FFFFFF': 'White',
      '#1C3A5F': 'Navy',
      '#8B2500': 'Maroon',
      '#4A4A4A': 'Charcoal',
      '#556B2F': 'Forest Green',
      '#C2B280': 'Sand',
      '#D4A5A5': 'Dusty Rose',
      '#6B8E9B': 'Slate Blue',
      '#F5E6CA': 'Cream'
    };

    // ===== PRODUCT =====
    // Blank brand options by garment type.
    var blankOptions = {
      tshirt: [
        {v:'Gildan Softstyle', t:'Gildan Softstyle - Soft, lightweight, great value'},
        {v:'Bella+Canvas 3001', t:'Bella+Canvas 3001 - Premium retail feel, fitted'},
        {v:'American Apparel 1301', t:'American Apparel 1301 - Heavyweight cotton, made in USA'},
        {v:'Comfort Colors 1717', t:'Comfort Colors 1717 - Garment-dyed, vintage look'}
      ],
      hoodie: [
        // Cotton-faced only (owner, 2026-11-06): the shop prints DTG, and a
        // 50/50 face (Gildan 18500, Champion S700) prints dull and speckled.
        {v:'Gildan SF500', t:'Gildan SF500 - Softstyle, cotton face, great value'},
        {v:'Independent Trading SS4500', t:'Independent Trading SS4500 - Premium midweight'},
        {v:'Comfort Colors 1567', t:'Comfort Colors 1567 - Garment-dyed, heavyweight'},
        {v:'American Apparel RF498', t:'American Apparel RF498 - Flex fleece hoodie'},
        {v:'Bella+Canvas 3719', t:'Bella+Canvas 3719 - Soft, retail feel'}
      ],
      crewneck: [
        {v:'Gildan SF000', t:'Gildan SF000 - Softstyle, cotton face, great value'},
        {v:'Comfort Colors 1566', t:'Comfort Colors 1566 - Garment-dyed, relaxed'},
        {v:'Bella+Canvas 3945', t:'Bella+Canvas 3945 - Drop shoulder, cotton face'},
        {v:'American Apparel RF496', t:'American Apparel RF496 - Flex fleece crewneck'},
        {v:'Independent Trading SS3000', t:'Independent Trading SS3000 - Midweight crew'}
      ],
      polo: [
        {v:'Gildan 8800', t:'Gildan 8800 - DryBlend jersey polo'},
        {v:'Port Authority K500', t:'Port Authority K500 - Silk Touch, professional'},
        {v:'Nike NKDC1963', t:'Nike Dri-FIT - Performance, moisture-wicking'},
        {v:'Adidas A230', t:'Adidas Performance - Sport, breathable'}
      ],
      hat: [
        {v:'Yupoong 6089', t:'Yupoong 6089 - Classic snapback'},
        {v:'Richardson 112', t:'Richardson 112 - Trucker, mesh back'},
        {v:'Flexfit 6277', t:'Flexfit 6277 - Fitted, structured'},
        {v:'Otto Cap 83-1101', t:'Otto Cap - 5-panel, dad hat style'}
      ],
      joggers: [
        // Cotton-faced or 100% cotton (owner, 2026-11-06). Out: Gildan 18200
        // (50/50), and Champion RW10 / American Apparel 5398 / Bella 3727,
        // which are no longer in stock or no longer carried.
        {v:'Gildan SF100', t:'Gildan SF100 - Softstyle fleece, cotton face'},
        {v:'KOI 2280', t:'KOI 2280 - Cotton-face fleece, great value'},
        {v:'Independent Trading IND20PNT', t:'Independent Trading - Midweight fleece'},
        {v:'Comfort Colors 1469', t:'Comfort Colors 1469 - Garment-dyed, 100% cotton'}
      ],
      tote: [
        {v:'Q-Tees Q800', t:'Q-Tees Q800 - Canvas tote, 12oz'},
        {v:'Liberty Bags 8502', t:'Liberty Bags 8502 - Branson cotton canvas'},
        {v:'BAGedge BE003', t:'BAGedge BE003 - 8oz canvas tote'},
        {v:'Gemline 1507', t:'Gemline 1507 - Economy cotton tote'}
      ],
      longsleeve: [
        {v:'Gildan 2400', t:'Gildan 2400 - Ultra Cotton long sleeve'},
        {v:'Bella+Canvas 3501', t:'Bella+Canvas 3501 - Jersey long sleeve'},
        {v:'American Apparel 2007', t:'American Apparel 2007 - Fine jersey long sleeve'},
        {v:'Comfort Colors 6014', t:'Comfort Colors 6014 - Garment-dyed, heavyweight'},
        {v:'Next Level 3601', t:'Next Level 3601 - Soft, fitted'}
      ]
    };

    function updateBlankOptions() {
      var select = document.getElementById('blankBrand');
      var garment = state.garment || '';
      var options = blankOptions[garment] || blankOptions['tshirt'] || [];
      select.innerHTML = '<option value="">Any / Let us recommend</option>';
      options.forEach(function(opt) {
        var o = document.createElement('option');
        o.value = opt.v;
        o.textContent = opt.t;
        select.appendChild(o);
      });
    }

    function selectProduct(el) {
      document.querySelectorAll('.product-option').forEach(function(o) { o.classList.remove('selected'); });
      el.classList.add('selected');
      state.product = el.dataset.value;
      state.garment = el.dataset.garment;
      document.getElementById('productInput').value = state.product;
      document.getElementById('sumProduct').textContent = state.product;
      updateGarmentShape();
      updateBlankOptions();
      renderBulkPricingTable();
      // Garment changed → re-resolve the per-size surcharge matrix.
      try { if (typeof spRefreshSizeSurcharges === 'function') spRefreshSizeSurcharges(); } catch(e) {}
      // Rebuild the global placement section so the picker shows
      // placements that actually exist on this garment (no Sleeves on
      // a hat, no Center Chest on a tote, etc.).
      renderGlobalPlacementGroups(state.garment);
      // Product picked → reveal the Step-1 size grid.
      refreshGlobalSizeSection();
      // Tier cards: switching product type drops any previously applied
      // tier blank (its pricing belongs to the old garment) and renders
      // the Standard/Plus/Premium cards for the new one. BYO mode resets
      // too — the new type gets a fresh blank-or-BYO decision.
      // A held tier pick belongs to the OLD product — drop it, or picking a
      // quantity later would convert a blank the customer moved away from.
      spPendingTier = null;
      if (typeof spDeactivateByo === 'function') spDeactivateByo();
      if (typeof spClearTierPick === 'function') spClearTierPick();

      // "Bring Your Own" is not a garment we sell, so the quantity bands and
      // the Standard/Plus/Premium tier cards have nothing to price - there is
      // no blank. It gets its own line builder instead, and returns before the
      // tier machinery runs. (2026-09-08)
      if (el.dataset.garment === 'byo') { spShowByoLineBuilder(); return; }
      spHideByoLineBuilder();

      if (typeof spRenderTierCards === 'function') spRenderTierCards(state.garment, state.product);
    }

    // =====================================================================
    // BYO LINE BUILDER (2026-09-08)
    // ---------------------------------------------------------------------
    // Produces cart rows for garments the CUSTOMER supplies. They land in the
    // same SinghsCart as catalog picks - that is deliberate, and it is what
    // lets one quote hold "20 of my hoodies" alongside "50 of your tees".
    // renderCartList branches on is_byo the same way it already branches on
    // is_jersey, so nothing else in the cart pipeline needed to learn a new
    // shape.
    //
    // Priced off /api/pricing/decoration-only (blank cost removed), NOT the
    // live matrix - the customer is not buying a blank from us.
    // =====================================================================
    var spByoMethod = 'dtg';
    var spByoLineSeq = 0;

    // WHERE THE DECORATION GOES, and therefore how many sides the press runs.
    // /api/pricing/decoration-only reads num_sides off the placement count, so
    // this is what turns a front-and-back job into a two-side price. BYO used
    // to send sides=1 unconditionally: a customer sending 50 hoodies for a
    // front and a back was quoted one print, and the rep found out later.
    // Measured on the live engine at qty 50, DTG: 1 placement $9.95, 2 $14.95,
    // 3 $18.95.
    //
    // Deliberately a short list. The customer is describing garments we have
    // never seen, so the full per-garment placement map the catalog uses has
    // nothing to key off; these five cover what people actually ask for, and
    // anything stranger is what the description box and the call are for.
    var SP_BYO_PLACEMENTS = [
      { id: 'left-chest',   en: 'Left chest',   fr: 'C\u0153ur' },
      { id: 'center-chest', en: 'Center chest', fr: 'Centre poitrine' },
      { id: 'full-front',   en: 'Full front',   fr: 'Devant complet' },
      { id: 'back-top',    en: 'Upper back',  fr: 'Haut du dos' },
      { id: 'back-full',   en: 'Full back',   fr: 'Dos complet' },
      { id: 'left-sleeve', en: 'Sleeve',      fr: 'Manche' },
    ];
    var spByoPlacements = ['left-chest'];

    function spByoPlacementLabel(d) {
      var k = 'quote.byoline.pl.' + d.id;
      var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(k) : '';
      return t || d.en;
    }

    function spByoRenderPlacements() {
      var row = document.getElementById('byoPlacementRow');
      if (!row) return;
      var isEmb = spByoMethod === 'embroidery';
      row.innerHTML = SP_BYO_PLACEMENTS.map(function (d) {
        // EMB_DISALLOWED is the same map the catalog customizer and the
        // per-item placement picker use -- full back and oversized fronts are
        // not things we stitch. The engine will happily PRICE embroidery on a
        // full back if asked, so the refusal has to be here.
        var off = isEmb && EMB_DISALLOWED[d.id];
        var on  = spByoPlacements.indexOf(d.id) >= 0;
        return '<div class="svc-btn' + (on ? ' selected' : '') + '"' +
               (off ? ' aria-disabled="true" style="opacity:.42;cursor:not-allowed"'
                    : ' onclick="spByoTogglePlacement(\'' + d.id + '\')"') +
               '><strong>' + spByoPlacementLabel(d) + '</strong></div>';
      }).join('');
      var note = document.getElementById('byoPlacementNote');
      if (note) {
        var dropped = isEmb && SP_BYO_PLACEMENTS.some(function (d) { return EMB_DISALLOWED[d.id]; });
        var msg = dropped ? spByoT('quote.byoline.embplacement',
          'A full back is printed, not stitched - pick an upper back for embroidery.') : '';
        note.textContent = msg;
        note.style.display = msg ? '' : 'none';
      }
    }

    // One print per panel. A left chest and a full front are both the front
    // of the garment; picking one is choosing the size of the front print,
    // not adding a second. Same for the two backs. Until 2026-10-27 all five
    // could be on at once, and the engine priced "left chest + full front"
    // as two sides ($13.95 at 90, measured) for a job the press cannot run.
    var SP_BYO_PANEL = { 'left-chest': 'front', 'center-chest': 'front', 'full-front': 'front', 'back-top': 'back', 'back-full': 'back', 'left-sleeve': 'sleeve' };

    function spByoTogglePlacement(id) {
      var i = spByoPlacements.indexOf(id);
      if (i >= 0) {
        // Never leave the line with nothing: a decoration with no location is
        // not a thing we can price or produce.
        if (spByoPlacements.length > 1) spByoPlacements.splice(i, 1);
      } else {
        var panel = SP_BYO_PANEL[id];
        spByoPlacements = spByoPlacements.filter(function (p) { return SP_BYO_PANEL[p] !== panel; });
        spByoPlacements.push(id);
      }
      spByoRenderPlacements();
      spByoLineRefreshPrice();
    }

    /** Drop anything this method cannot do, keeping at least one location. */
    function spByoPrunePlacements() {
      if (spByoMethod !== 'embroidery') return;
      var kept = spByoPlacements.filter(function (id) { return !EMB_DISALLOWED[id]; });
      spByoPlacements = kept.length ? kept : ['left-chest'];
    }

    // The line builder IS the BYO flow. While it is open, the blank-flow
    // questions it answers per line — garment source, placements, print
    // method, the global size grid — stay out of the page: until 2026-10-27
    // they all rendered underneath it, the summary bar read "GARMENT SOURCE
    // We Supply" beside "Bring Your Own", and the submit read the source off
    // that bar. syncReveal gates on this flag.
    var spByoLineMode = false;

    function spShowByoLineBuilder() {
      var sec = document.getElementById('byoLineSection');
      var qtyHost = document.getElementById('qtyBandSection');
      var tierHost = document.getElementById('tierBlanksSection');
      if (qtyHost) { qtyHost.style.display = 'none'; qtyHost.innerHTML = ''; }
      if (tierHost) { tierHost.style.display = 'none'; tierHost.innerHTML = ''; }
      if (sec) sec.style.display = '';
      spByoLineMode = true;
      // The hidden garment_source field is what the submit reads; the old
      // "Already have garments?" card is the only thing that set it.
      var gs = document.getElementById('garmentSourceInput');
      if (gs) gs.value = 'BYOG';
      var byoCard = document.querySelector('.svc-btn[data-value="BYOG"]');
      if (byoCard && byoCard.parentElement) {
        byoCard.parentElement.querySelectorAll('.svc-btn').forEach(function (o) { o.classList.remove('selected'); });
        byoCard.classList.add('selected');
      }
      spByoBlankFields(true);
      spByoRenderPlacements();
      spByoLineRefreshPrice();
      if (typeof window.spSyncReveal === 'function') window.spSyncReveal();
      if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate();
    }

    function spHideByoLineBuilder() {
      var sec = document.getElementById('byoLineSection');
      if (sec) sec.style.display = 'none';
      var was = spByoLineMode;
      spByoLineMode = false;
      if (was) {
        var gs = document.getElementById('garmentSourceInput');
        if (gs && gs.value === 'BYOG') gs.value = 'We Supply';
        var weCard = document.querySelector('.svc-btn[data-value="We Supply"]');
        if (weCard && weCard.parentElement) {
          weCard.parentElement.querySelectorAll('.svc-btn').forEach(function (o) { o.classList.remove('selected'); });
          weCard.classList.add('selected');
        }
      }
      spByoBlankFields(false);
      if (typeof window.spSyncReveal === 'function') window.spSyncReveal();
    }

    // Every field below describes a blank WE supply. Left visible under the
    // BYO panel they actively contradict it - the worst being the garment-
    // source row, which sat under "Tell us about your garments" reading
    // "GARMENT SOURCE: We Supply". Same id list renderCartList uses when cart
    // mode takes over the page.
    function spByoBlankFields(hide) {
      var disp = hide ? 'none' : '';
      ['blankBrandSection'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.style.display = disp;
      });
      // The standalone "Already have garments? — Bring Your Own" card is the
      // shortcut INTO this builder. Once the builder is open it only repeats
      // the product-type bar above it (owner's screenshot, 2026-10-27).
      document.querySelectorAll('.byo-standalone').forEach(function (g) { g.style.display = disp; });
      try {
        document.querySelectorAll('.form-group, .color-section').forEach(function (g) {
          var lbl = g.querySelector('label');
          var k = lbl ? (lbl.getAttribute('data-i18n') || '') : '';
          if (k === 'quote.garmentsource' || k === 'quote.garmentcolor') g.style.display = disp;
        });
      } catch (e) { /* cosmetic only - never block the builder */ }
    }

    function spByoSelectMethod(el) {
      el.parentElement.querySelectorAll('.svc-btn').forEach(function (o) { o.classList.remove('selected'); });
      el.classList.add('selected');
      spByoMethod = el.dataset.method || '';
      spByoPrunePlacements();
      spByoRenderPlacements();
      spByoLineRefreshPrice();
    }

    function spByoLineDirty() { spByoLineRefreshPrice(); }

    // Warning inside the estimate box. Reuses #byoLineNote's slot so nothing
    // moves on the page when it appears.
    function spByoMinNote(msg) {
      var el = document.getElementById('byoLineMinWarn');
      if (!el) {
        var host = document.getElementById('byoLineEstimate');
        if (!host) return;
        el = document.createElement('div');
        el.id = 'byoLineMinWarn';
        el.setAttribute('role', 'status');
        el.style.cssText = 'flex-basis:100%;font-size:.78rem;font-weight:600;color:#e8ff3c;line-height:1.45';
        host.appendChild(el);
      }
      el.textContent = msg || '';
      el.style.display = msg ? '' : 'none';
    }

    /** True when the line as configured is one the engine will refuse. */
    function spByoBelowEmbMin(qty, method) {
      return method === 'embroidery' && (Number(qty) || 0) > 0 && (Number(qty) || 0) < SP_EMB_MIN();
    }

    // Debounced so typing in the qty box doesn't fire a request per keystroke.
    var _spByoDebounce = null;
    function spByoLineRefreshPrice() {
      clearTimeout(_spByoDebounce);
      _spByoDebounce = setTimeout(spByoLineFetchPrice, 260);
    }

    function spByoLineFetchPrice() {
      var unitEl  = document.getElementById('byoLineUnit');
      var totalEl = document.getElementById('byoLineTotal');
      if (!unitEl || !totalEl) return;
      var qty = parseInt((document.getElementById('byoLineQty') || {}).value || '0', 10) || 0;

      // "Not sure" has no priceable method. Say so rather than showing a DTG
      // number the customer would anchor on and we might not honour.
      if (!spByoMethod) {
        unitEl.textContent = '$ - '; totalEl.textContent = '$ - ';
        spByoMinNote('');
        return;
      }
      if (qty < 1) { unitEl.textContent = '$ - '; totalEl.textContent = '$ - '; spByoMinNote(''); return; }
      // The order minimum applies to garments the customer sends in too: the
      // checkout counts them, so a two-piece BYO line priced here would be
      // refused three screens later. Say it where the number is typed.
      var ordMin = spOrderMinimum();
      if (qty < ordMin) {
        unitEl.textContent = '$ - '; totalEl.textContent = '$ - ';
        spByoMinNote(spByoT('quote.byoline.err.ordmin', 'Orders start at {min} pieces - add {n} more')
          .replace('{min}', ordMin).replace('{n}', Math.max(0, ordMin - qty)));
        return;
      }

      // The embroidery minimum, said out loud. Under it the engine returns a
      // flat 400 and this panel used to show "$—" with no reason given, while
      // the Add button stayed live and put an unquotable line in the cart. The
      // catalog rows have carried this warning since the ladder gained its 5-9
      // rung; the BYO panel never learned it.
      var embMin = SP_EMB_MIN();
      if (spByoMethod === 'embroidery' && qty < embMin) {
        unitEl.textContent = '$ - '; totalEl.textContent = '$ - ';
        spByoMinNote((spByoT('quote.byoline.err.embmin',
          'Embroidery needs {min}+ pieces - add {n} more, or switch to Fabric Print or Film Print')
          .replace('{min}', embMin).replace('{n}', Math.max(0, embMin - qty))));
        return;
      }
      spByoMinNote('');

      var seq = ++spByoLineSeq;
      unitEl.textContent = '…'; totalEl.textContent = '…';
      var pl = spByoPlacements.slice();
      var url = 'https://singhsprint-crm.vercel.app/api/pricing/decoration-only'
              + '?qty=' + qty + '&method=' + encodeURIComponent(spByoMethod)
              + '&sides=' + Math.max(1, pl.length)
              + '&placements=' + encodeURIComponent(pl.join(','));
      fetch(url)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (seq !== spByoLineSeq) return;        // a newer request superseded this one
          if (!d || typeof d.unit_price !== 'number') {
            unitEl.textContent = '$ - '; totalEl.textContent = '$ - ';
            return;
          }
          unitEl.textContent  = '$' + d.unit_price.toFixed(2);
          totalEl.textContent = '$' + (d.total != null ? d.total : d.unit_price * qty).toFixed(2);
        })
        .catch(function () {
          if (seq !== spByoLineSeq) return;
          unitEl.textContent = '$ - '; totalEl.textContent = '$ - ';
        });
    }

    function spByoLineAdd() {
      var err  = document.getElementById('byoAddErr');
      var desc = ((document.getElementById('byoDesc') || {}).value || '').trim();
      var mat  = ((document.getElementById('byoMaterial') || {}).value || '').trim();
      var qty  = parseInt((document.getElementById('byoLineQty') || {}).value || '0', 10) || 0;

      function fail(msg) { if (err) { err.textContent = msg; err.style.display = 'block'; } }
      if (err) err.style.display = 'none';

      // Description is the whole point of a BYO line - without it the rep has
      // nothing to quote against. Everything else can be sorted out on the call.
      if (!desc) { fail(spByoT('quote.byoline.err.desc', 'Tell us what the garments are so we can price the decoration.')); return; }
      if (qty < 1) { fail(spByoT('quote.byoline.err.qty', 'How many garments are you sending?')); return; }
      if (qty < spOrderMinimum()) {
        fail(spByoT('quote.byoline.err.ordmin', 'Orders start at {min} pieces - add {n} more')
          .replace('{min}', spOrderMinimum()).replace('{n}', Math.max(0, spOrderMinimum() - qty)));
        return;
      }
      // The input carries max="10000" and nothing enforced it: a number input
      // only blocks a bad value on native form validation, which this button
      // does not use. 99,999 garments went into a quote unchallenged.
      var BYO_QTY_MAX = 10000;
      if (qty > BYO_QTY_MAX) {
        fail(spByoT('quote.byoline.err.qtymax', 'That is more than {max} pieces - give us a call and we will quote it properly.')
          .replace('{max}', BYO_QTY_MAX.toLocaleString()));
        return;
      }
      // Refuse what the engine refuses, here rather than three screens later.
      if (spByoBelowEmbMin(qty, spByoMethod)) {
        var _m = SP_EMB_MIN();
        fail(spByoT('quote.byoline.err.embmin', 'Embroidery needs {min}+ pieces - add {n} more, or switch to Fabric Print or Film Print')
          .replace('{min}', _m).replace('{n}', Math.max(0, _m - qty)));
        return;
      }

      var cart = SinghsCart.read();
      cart.items.push({
        is_byo:          true,
        byo_description: desc,
        byo_material:    mat,
        product_id:      null,
        color_id:        null,
        color_name:      '',
        brand:           '',
        style_number:    '',
        name:            desc,
        garment_type:    null,
        hero_url:        '',
        qty:             qty,
        // The press runs one pass per location, and that is what the engine
        // charges for. Both fields travel: sides is what the pricing call
        // reads, placements is what the rep needs to know where it goes.
        sides:           Math.max(1, spByoPlacements.length),
        sizes:           {},
        placements:      spByoPlacements.slice(),
        // What the customer picked: 'dtg' Fabric Print, 'dtf' Film Print
        // (print_v 2). Before 2026-12-15 every printed BYO line was stored
        // as 'dtf' and priced as such, whatever the box said.
        decoration_type: spByoMethod === 'embroidery' ? 'embroidery' : (spByoMethod === 'dtf' ? 'dtf' : (spByoMethod ? 'dtg' : '')),
        print_v:         2,
      });
      SinghsCart.write(cart);   // renders the row and flips the page into cart mode

      // Reset the builder so a second, different garment can be added without
      // the previous one's text sitting in the fields.
      var d = document.getElementById('byoDesc');     if (d) d.value = '';
      var m = document.getElementById('byoMaterial'); if (m) m.value = '';
      var q = document.getElementById('byoLineQty');  if (q) q.value = '25';
      spByoLineRefreshPrice();
      if (window.spTrack) window.spTrack('byo_line_added', { qty: qty, method: spByoMethod || 'unsure' });
    }

    // Customer-supplied garments have no product_id, so they would otherwise
    // reach the CRM as a bare qty. Spell them out in the notes: the rep needs
    // to know a box is arriving, and what is in it, before quoting.
    function spByoNotesSummary() {
      try {
        var byo = SinghsCart.read().items.filter(function (it) { return it.is_byo; });
        if (!byo.length) return '';
        return ' | CUSTOMER-SUPPLIED GARMENTS: ' + byo.map(function (it) {
          var bits = [(it.qty || 0) + '× ' + (it.byo_description || 'unspecified')];
          if (it.byo_material) bits.push(it.byo_material);
          bits.push(it.decoration_type === 'embroidery' ? 'embroidery'
            : (it.decoration_type === 'dtg' && it.print_v >= 2 ? 'Fabric Print (DTG)' : (it.decoration_type ? 'Film Print (DTF)' : 'method TBD')));
          return bits.join(', ');
        }).join(' | ');
      } catch (e) { return ''; }
    }

    function spByoT(key, fallback) {
      var v = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
      return v || fallback;
    }

    // 2026-09-20 — a quote with no phone number is a quote nobody can chase.
    // Counts DIGITS rather than pattern-matching a format, so "(514) 555-0134",
    // "514.555.0134" and "+1 514 555 0134" all pass while "call me" does not.
    // Ten is the North-American minimum; a leading 1 or a country code only
    // adds to the count.
    function spPhoneDigits(v) {
      return String(v == null ? '' : v).replace(/\D+/g, '').length;
    }
    function spPhoneOk(v) { return spPhoneDigits(v) >= 10; }

    // ===== COLOR =====
    function selectColor(el) {
      document.querySelectorAll('.color-swatch').forEach(function(s) { s.classList.remove('selected'); });
      el.classList.add('selected');
      state.color = el.dataset.color;
      state.colorName = colorNames[state.color] || state.color;
      document.getElementById('colorInput').value = state.colorName;
      document.getElementById('colorName').textContent = state.colorName;
      document.getElementById('sumColor').textContent = state.colorName;
      // SVG placeholder mode: recolour the silhouette. Stroke/detail flip to
      // white on dark fills so the line work stays readable.
      updateGarmentColor();
    }

    // ===== PLACEMENT (multi-select) =====
    function togglePlacement(el) {
      // Must have at least one selected
      el.classList.toggle('selected');
      var selected = document.querySelectorAll('.placement-opt.selected');
      if (selected.length === 0) { el.classList.add('selected'); }
      // Build comma-separated list
      var placements = [];
      selected = document.querySelectorAll('.placement-opt.selected');
      selected.forEach(function(o) { placements.push(o.dataset.placement); });
      state.placement = placements[0]; // primary for mockup
      state.placements = placements;
      document.getElementById('placementInput').value = placements.join(', ');
      var names = [];
      selected.forEach(function(o) { names.push(o.querySelector('.pl-name').textContent); });
      document.getElementById('sumPlacement').textContent = names.join(', ');
      updateDesignPosition();
    }

    // ===== GARMENT SOURCE =====
    function selectGarmentSource(el) {
      el.parentElement.querySelectorAll('.svc-btn').forEach(function(o) { o.classList.remove('selected'); });
      el.classList.add('selected');
      document.getElementById('garmentSourceInput').value = el.dataset.value;
      var brandSection   = document.getElementById('blankBrandSection');
      var byoPanel       = document.getElementById('byoPricePanel');
      var isBYO          = el.dataset.value === 'BYOG';
      if (brandSection) brandSection.style.display = isBYO ? 'none' : 'block';
      if (byoPanel)     byoPanel.style.display     = isBYO ? 'block' : 'none';
      if (isBYO) refreshByoPrice();
    }

    // -----------------------------------------------------------------
    // BYO (Bring Your Own Garment) decoration-only price preview.
    // Hits /api/pricing/decoration-only which returns just the print/embr
    // cost — no blank, no FX, no shipping — so customers see what we'd
    // charge to decorate garments they ship to us.
    // -----------------------------------------------------------------
    var byoPriceSeq = 0; // discard out-of-order responses (racing fetches)
    function refreshByoPrice() {
      var panel = document.getElementById('byoPricePanel');
      if (!panel || panel.style.display === 'none') return;
      var seq = ++byoPriceSeq;
      // Never priced under the order minimum: the input's min is 5 and a typed
      // 2 is read as 5, which is the smallest run the shop sells.
      var qty   = Math.max(spOrderMinimum(), parseInt(document.getElementById('byoQty')?.value || '50', 10) || 50);
      var sides = parseInt(document.getElementById('printCountInput')?.value || '1', 10) || 1;
      var method = (state.service || 'DTG').toLowerCase();
      // Map service labels → API methods
      if (!['embroidery','dtf','dtg','screen'].includes(method)) method = 'dtg';

      // Collect the customer's actually-selected placement PRESETS
      // (e.g. "full-front", "back-full") so the endpoint can apply
      // per-size multipliers — a full back costs more than a left chest.
      //
      // The form doesn't expose them as <input name="placements[]">
      // checkboxes; instead each location holds a preset id in the
      // `presetByLocation` JS map and a comma-separated mirror in the
      // hidden #placementPresetInput. We prefer the JS map (always
      // current) but fall back to the hidden input so this still works
      // in any reduced-JS edge case.
      var placements = [];
      try {
        if (typeof presetByLocation === 'object' && presetByLocation) {
          placements = Object.values(presetByLocation).filter(Boolean);
        }
        if (placements.length === 0) {
          var presetVal = (document.getElementById('placementPresetInput') || {}).value || '';
          placements = presetVal.split(',').map(function(s){ return s.trim(); }).filter(Boolean);
        }
      } catch (e) { placements = []; }

      // A location can be checked without a preset chosen yet (bare
      // loc-check toggle) — presetByLocation would then undercount the
      // prints. When that happens, price by location count instead so
      // the estimate never quietly underquotes.
      try {
        var checkedLocs = document.querySelectorAll('.loc-check.checked').length;
        if (checkedLocs > placements.length) { placements = []; sides = checkedLocs; }
      } catch (e) {}

      var url = 'https://singhsprint-crm.vercel.app/api/pricing/decoration-only' +
                '?qty=' + qty + '&method=' + method;
      if (placements.length > 0) {
        url += '&placements=' + encodeURIComponent(placements.join(','));
      } else {
        url += '&sides=' + sides;
      }

      document.getElementById('byoPriceUnit').textContent  = '…';
      document.getElementById('byoPriceTotal').textContent = '…';
      fetch(url).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
        if (seq !== byoPriceSeq) return; // a newer request superseded this one
        if (!d || typeof d.unit_price !== 'number') {
          document.getElementById('byoPriceUnit').textContent  = ' - ';
          document.getElementById('byoPriceTotal').textContent = ' - ';
          return;
        }
        var unit  = d.unit_price;
        var total = (unit * qty);

        // Update the inline BYO panel (Step 1 left-column placement).
        document.getElementById('byoPriceUnit').textContent  = '$' + unit.toFixed(2);
        document.getElementById('byoPriceTotal').textContent = '$' + total.toFixed(2);
        var _bt = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function () { return ''; };
        document.getElementById('byoPriceMethod').textContent =
          method === 'dtg' ? (_bt('quote.byoline.dtg.l') || 'Fabric Print')
          : method === 'dtf' ? (_bt('quote.byoline.dtf.l') || 'Film Print')
          : method === 'embroidery' ? (_bt('quote.byoline.emb.l') || 'Embroidery')
          : method.charAt(0).toUpperCase() + method.slice(1);
        // Sides label: prefer real placement count when present so the
        // header reads "2 locations" instead of the legacy "2 sides".
        var sidesEl = document.getElementById('byoPriceSides');
        if (sidesEl) {
          if (placements.length > 0) {
            sidesEl.textContent = placements.length + ' location' + (placements.length === 1 ? '' : 's');
          } else {
            sidesEl.textContent = sides + ' side' + (sides > 1 ? 's' : '');
          }
        }

        // Mirror into the right-panel #livePriceStrip so the BYO flow
        // surfaces in the same prominent spot the catalog flow uses —
        // customer sees one canonical "live estimate" regardless of
        // whether they're picking from our catalog or shipping us blanks.
        // We hide the unit suffix swap because BYO is /garment, not /unit.
        var strip = document.getElementById('livePriceStrip');
        if (strip) {
          strip.style.display = 'block';
          var stripUnit   = document.getElementById('livePriceUnit');
          var stripSuffix = document.getElementById('livePriceUnitSuffix');
          var stripQty    = document.getElementById('livePriceQty');
          var stripTotW   = document.getElementById('livePriceTotalWrap');
          var stripTotal  = document.getElementById('livePriceTotal');
          if (stripUnit)   stripUnit.textContent   = '$' + unit.toFixed(2);
          if (stripSuffix) stripSuffix.textContent = '/garment';
          var locLabel = placements.length > 0
            ? (placements.length + ' location' + (placements.length === 1 ? '' : 's'))
            : (sides + ' side' + (sides > 1 ? 's' : ''));
          if (stripQty) stripQty.textContent =
            qty + ' garment' + (qty === 1 ? '' : 's') +
            ' · ' + method.toUpperCase() +
            ' · ' + locLabel;
          if (stripTotW)  stripTotW.style.display = 'block';
          if (stripTotal) stripTotal.textContent = '$' + total.toFixed(2);
        }
      });
    }

    // ===== SERVICE =====
    function selectService(el, opts) {
      // Works for both the legacy .svc-btn row and the new .method-card grid.
      // Scope to siblings inside the same parent so it doesn't accidentally
      // deselect the Garment Source buttons (which also use .svc-btn).
      el.parentElement.querySelectorAll('.svc-btn, .method-card').forEach(function(o) { o.classList.remove('selected'); });
      el.classList.add('selected');
      state.service = el.dataset.value;
      if (!(opts && opts.silent)) { try { spShowTurnaround(state.service); } catch (e) {} }
      document.getElementById('serviceInput').value = state.service;
      var _svc = String(state.service || '').toLowerCase();
      document.getElementById('sumMethod').textContent = _svc === 'dtg' ? 'Fabric Print' : _svc === 'dtf' ? 'Film Print' : state.service;
      renderBulkPricingTable();
      // Print shows Front / Back boxes; embroidery shows the sized spots.
      try { renderGlobalPlacementGroups(state.garment || 'tshirt'); } catch (e) {}
      // Refresh BYO decoration-only price (the method drives the per-piece cost)
      refreshByoPrice();
      // Decoration method changed → matrix's per-method overrides shift.
      try { if (typeof spRefreshSizeSurcharges === 'function') spRefreshSizeSurcharges(); } catch(e) {}
      // Method-specific placement constraints + size hints:
      //   • Embroidery hoops can't go past ~12", so Oversized and Full
      //     Back disappear; chest presets pick up a "(5×5″ hoop)" hint
      //     and Full Front picks up a "(larger jumbo hoop)" hint.
      // Driven by the .is-embroidery body class — CSS does the rest.
      var isEmb = String(state.service || '').toLowerCase() === 'embroidery';
      document.body.classList.toggle('is-embroidery', isEmb);
      // If the customer had Oversized or Full Back selected and just
      // flipped to Embroidery, silently deselect those — otherwise the
      // engine would still see them in the cart's placements array
      // (defaulting to 1× multiplier) and the customer would expect a
      // print we can't actually produce.
      if (isEmb) {
        // 1) Sweep the per-cart-item placements: if a cart row had
        //    Oversized or Full Back picked under DTG/DTF, strip it.
        //    Items left with zero placements default to Center Chest so
        //    every row keeps at least one valid location.
        if (typeof SinghsCart !== 'undefined') {
          var citems = SinghsCart.read().items || [];
          var changed = false;
          citems.forEach(function(it, idx) {
            var orig = (it.placements || []).slice();
            var filtered = orig.filter(function(p) { return !EMB_DISALLOWED[p]; });
            if (filtered.length === 0) filtered.push('center-chest');
            var same = filtered.length === orig.length &&
                       filtered.every(function(x, i){ return x === orig[i]; });
            if (!same) {
              SinghsCart.updateSilent(idx, { placements: filtered });
              changed = true;
            }
          });
          if (changed && typeof renderCartList === 'function') renderCartList();
        }
        // 2) Same sweep in the GLOBAL placement picker (used when the
        //    customer is in single-product / non-cart mode). Deselect
        //    the now-hidden cards so they don't quietly stay in state.
        document.querySelectorAll('.preset-card[data-preset="oversized"].selected, .preset-card[data-preset="back-full"].selected')
          .forEach(function(c){
            // togglePlacementPreset expects the card to currently be
            // selected; flip it once to deselect cleanly.
            if (typeof togglePlacementPreset === 'function') {
              togglePlacementPreset(c);
            }
          });
      }
      // DTG → DTF means same engine price; DTG ↔ Embroidery flips the
      // engine's decoration_method axis. Wipe the per-item price cache so
      // every line item refetches under the new method and the live
      // estimate strip + per-row subtotals reflect the change immediately.
      _priceCache = {};
      if (typeof renderCartList === 'function') renderCartList();
      // Also refresh the right-panel live-price strip if it was already
      // populated (single-product / pre-cart flow).
      if (typeof fetchLiveUnitPrice === 'function') {
        fetchLiveUnitPrice(function(px) {
          if (typeof renderPriceDisplay === 'function' && typeof px === 'number') {
            renderPriceDisplay(state.qty || 50, px, true);
          }
        });
      }
    }

    // ===== BULK PRICING TABLE RENDERER =====
    // Surfaces the tier prices on Step 1 so cold paid-ad visitors can confirm
    // the per-unit price ("$13.95 each at 50") BEFORE filling out the form.
    function renderBulkPricingTable() {
      var host = document.getElementById('bulkPricingTableHost');
      var nameEl = document.getElementById('bulkPricingProductName');
      if (!host) return;

      // When a catalog product is selected, fetch the LIVE bulk matrix for
      // THAT specific product from the engine — same source of truth as the
      // catalog-pick "From $X" card and the right-panel live-price strip.
      // This used to read a hardcoded b2bPricing table that showed the
      // generic Gildan-floor price, which contradicted the live engine for
      // any product whose wholesale was above the floor (Gildan 18500 hoodie
      // showed $24.95 in this table while the live card showed $34.95).
      if (catalogPick && catalogPick.product_id) {
        if (nameEl) nameEl.textContent = catalogPick.brand + ' ' + catalogPick.style_number;
        // Fetch REAL per-(colour,size) stock counts for this product. Only S&S
        // and SanMar return numbers; blanks.ca / Rue Saint-Patrick come back
        // { trusted:false } so the size grid keeps plain in/out gating. Stored
        // globally; applySizeStockGating reads it to show "N left" + warn on
        // over-order for the selected colour.
        // NOTE (2026-08-10): this called /api/catalog/stock, which does not exist
        // and never has. It 404'd on every product and the `r.ok ? … : null`
        // handler turned that into `null`, so the "N left" hints and the
        // over-order warning have silently never worked — the size grid has been
        // running on plain in/out gating the whole time.
        //
        // Left pointing at the same URL deliberately rather than deleted: the
        // feature is worth having, the fix is a real endpoint returning
        // { trusted, sizes_stock }, and deleting the caller would hide that it is
        // missing. /api/inventory/live-stock now returns exactly that shape for
        // S&S styles and is the natural thing to widen.
        window.__spSizeStock = null;
        fetch('https://singhsprint-crm.vercel.app/api/catalog/stock?product_id=' + encodeURIComponent(catalogPick.product_id))
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(s){
            window.__spSizeStock = (s && s.trusted && s.sizes_stock) ? s.sizes_stock : null;
            var sel = document.querySelector('.color-swatch.selected, .color-option.selected');
            if (sel && typeof applySizeStockGating === 'function') {
              applySizeStockGating(sel.getAttribute('data-sizes') || '', sel.getAttribute('data-color-id') || '');
            }
          })
          .catch(function(){ window.__spSizeStock = null; });
        host.innerHTML = '<p style="font-size:.85rem;color:#999;margin:0">Loading tier prices…</p>';
        // decoration_method added 2026-09-20. This table is the one aimed at
        // cold paid-ad traffic ("confirm the per-unit price BEFORE filling out
        // the form"), and it asked for a ladder without saying which method —
        // so it showed PRINT prices to customers who had chosen embroidery,
        // $2-4/pc under what they would be charged. selectService() already
        // re-runs renderBulkPricingTable(), so switching method repaints it.
        var bulkMeth = String((state && state.service) || '').toLowerCase();
        fetch(PRICING_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(catalogPick.product_id)
              + '&matrix=1&decoration_method=' + encodeURIComponent(spEngineMeth(bulkMeth)))
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(d){
            if (!d || !Array.isArray(d.bulk_matrix) || !d.bulk_matrix.length) {
              host.innerHTML = '<p style="font-size:.85rem;color:#999;margin:0">No bulk pricing available - submit a quote and we will price it for you.</p>';
              return;
            }
            renderBulkMatrixHtml(host, d.bulk_matrix);
          })
          .catch(function(){
            host.innerHTML = '<p style="font-size:.85rem;color:#999;margin:0">Couldn\'t load tier prices. Pricing on the right is still accurate.</p>';
          });
        return;
      }

      // Fallback: no catalog product picked → use the legacy hardcoded
      // b2bPricing table by garment_type. Same behaviour as before for
      // non-catalog visitors (e.g. someone who clicked a legacy "T-Shirt"
      // tile).
      var garment = state.garment;
      var service = (state.service || 'DTG').toLowerCase();
      if (!garment || !b2bPricing[garment]) {
        host.innerHTML = '<p style="font-size:.85rem;color:#999;margin:0">Pick a product above to see the tier pricing.</p>';
        if (nameEl) nameEl.textContent = 'your product';
        return;
      }
      var pricingInfo = b2bPricing[garment][service] || b2bPricing[garment]['dtg'] || b2bPricing[garment]['embroidery'];
      if (!pricingInfo) {
        host.innerHTML = '<p style="font-size:.85rem;color:#999;margin:0">No bulk pricing available for this combination yet - submit a quote and we will price it for you.</p>';
        return;
      }
      if (nameEl) nameEl.textContent = pricingInfo.name || state.product;

      var collapseToSingle = pricingInfo.maxLocations === 1;
      var rows = pricingInfo.tiers.slice().reverse().map(function(t) {
        var qtyLabel = t.max === Infinity ? (t.min + '+') : (t.min + '–' + t.max);
        if (collapseToSingle) return '<tr><td>' + qtyLabel + '</td><td>$' + t.single.toFixed(2) + '</td></tr>';
        return '<tr>'
          + '<td>' + qtyLabel + '</td>'
          + '<td>$' + (t.single != null ? t.single.toFixed(2) : ' - ') + '</td>'
          + '<td>$' + (t.multi != null ? t.multi.toFixed(2) : ' - ') + '</td>'
          + '<td>$' + (t.fullprint != null ? t.fullprint.toFixed(2) : ' - ') + '</td>'
          + '<td>$' + (t.wrap != null ? t.wrap.toFixed(2) : ' - ') + '</td>'
          + '</tr>';
      }).join('');
      var headers = collapseToSingle
        ? '<tr><th style="text-align:left">Quantity</th><th style="text-align:left">Per unit</th></tr>'
        : '<tr><th style="text-align:left">Quantity</th><th style="text-align:left">1 side</th><th style="text-align:left">2 sides</th><th style="text-align:left">3 sides</th><th style="text-align:left">4 sides</th></tr>';
      host.innerHTML =
        '<table style="width:100%;border-collapse:collapse;font-size:.85rem">'
        + '<thead style="background:#fff;font-size:.78rem;text-transform:uppercase;letter-spacing:.5px;color:#666">' + headers + '</thead>'
        + '<tbody>' + rows + '</tbody>'
        + '</table>'
        + bulkTableStyle();
    }

    // Render a /api/pricing?matrix=1 response (array of { qty_min, qty_max,
    // sides_1, sides_2, sides_3, sides_4 }) as the same table layout the
    // legacy code produced.
    function renderBulkMatrixHtml(host, matrix) {
      // Reverse so 200+ shows at the top, descending to 5-9 at the bottom.
      // The matrix from the engine comes in qty-tiers order (largest first).
      // Detect collapse-to-single by checking if sides_2 is present anywhere.
      var sidesAvailable = [];
      [1,2,3,4].forEach(function(s){
        if (matrix.some(function(r){ return r['sides_'+s] != null; })) sidesAvailable.push(s);
      });
      var rows = matrix.map(function(t) {
        var qtyLabel = t.qty_max == null ? (t.qty_min + '+') : (t.qty_min + '–' + t.qty_max);
        var cells = sidesAvailable.map(function(s){
          var v = t['sides_'+s];
          return '<td>' + (v != null ? '$' + Number(v).toFixed(2) : ' - ') + '</td>';
        }).join('');
        return '<tr><td>' + qtyLabel + '</td>' + cells + '</tr>';
      }).join('');
      var headerCells = sidesAvailable.map(function(s){
        return '<th style="text-align:left">' + s + ' side' + (s>1?'s':'') + '</th>';
      }).join('');
      host.innerHTML =
        '<table style="width:100%;border-collapse:collapse;font-size:.85rem">'
        + '<thead style="background:#fff;font-size:.78rem;text-transform:uppercase;letter-spacing:.5px;color:#666">'
        + '<tr><th style="text-align:left">Quantity</th>' + headerCells + '</tr>'
        + '</thead>'
        + '<tbody>' + rows + '</tbody>'
        + '</table>'
        + bulkTableStyle();
    }

    function bulkTableStyle() {
      return '<style>'
        + '#bulkPricingTableHost{position:relative;max-width:100%;width:100%;box-sizing:border-box}'
        + '#bulkPricingTableHost table{width:100%;table-layout:fixed;border-collapse:collapse}'
        + '#bulkPricingTableHost td,#bulkPricingTableHost th{padding:7px 10px;border-bottom:1px solid #eee}'
        + '#bulkPricingTableHost tr:last-child td{border-bottom:none}'
        + '#bulkPricingTableHost tbody tr:hover{background:#fff}'
        // PHONES: shrink padding + font so 5 cols (qty + 4 sides) fit ~360px wide.
        + '@media (max-width:480px){'
        +   '#bulkPricingTableHost{overflow:hidden}'
        +   '#bulkPricingTableHost table{font-size:.72rem !important}'
        +   '#bulkPricingTableHost th,#bulkPricingTableHost td{padding:6px 4px !important;text-align:center !important}'
        +   '#bulkPricingTableHost th:first-child,#bulkPricingTableHost td:first-child{text-align:left !important;font-weight:600}'
        +   '#bulkPricingTableHost thead{font-size:.62rem !important;letter-spacing:.2px !important}'
        + '}'
        // VERY NARROW (≤340px) — drop the heading text-transform to save space
        + '@media (max-width:340px){'
        +   '#bulkPricingTableHost th,#bulkPricingTableHost td{padding:5px 2px !important;font-size:.68rem !important}'
        + '}'
        + '</style>';
    }

    // ===== VIEW TOGGLE =====
    function switchView(view, btn) {
      document.querySelectorAll('.view-btn').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      state.view = view;

      // Store design position for this view
      if (canvas && designObject) {
        var viewKey = 'designState_' + view;
        if (state.designViewStates === undefined) state.designViewStates = {};

        // Save current position
        if (state.designViewStates[state.view === 'front' ? 'back' : 'front']) {
          // Restore previous view position
          var saved = state.designViewStates[view];
          if (saved) {
            designObject.left = saved.left;
            designObject.top = saved.top;
            designObject.scaleX = saved.scaleX;
            designObject.scaleY = saved.scaleY;
            designObject.angle = saved.angle;
          }
        } else {
          // Save position for current view
          var current = state.view === 'front' ? 'front' : 'back';
          state.designViewStates[current] = {
            left: designObject.left,
            top: designObject.top,
            scaleX: designObject.scaleX,
            scaleY: designObject.scaleY,
            angle: designObject.angle
          };
        }
      }

      updateDesignPosition();
      canvas.renderAll();
    }

    // ===== GARMENT SVG PLACEHOLDER =====
    // Show one line-art SVG group per garment. Each group is in the DOM and
    // hidden by default; we flip the right one on. The photo+tint layer is
    // dormant — when the SnS catalog API is wired we'll flip the photo layer
    // on and the SVG off, with the SVG staying as the "Bring Your Own"
    // fallback for garments we don't have a supplier SKU for.
    function updateGarmentShape() {
      var allGarments = ['tshirt','hoodie','crewneck','hat','tote','joggers','longsleeve','polo'];
      allGarments.forEach(function(g) {
        var el = document.getElementById('garment-' + g);
        if (el) el.style.display = 'none';
      });

      var garment = state.garment || 'tshirt';
      if (garment === 'other') garment = 'tshirt';
      if (garment === 'hivis') garment = 'tshirt';   // closest silhouette
      var target = document.getElementById('garment-' + garment);
      if (target) target.style.display = 'block';

      updateGarmentColor();
      updatePlacementRestrictions();
      if (canvas) drawPrintAreaBoundary();
    }

    function updatePlacementRestrictions() {
      var restricted = (state.garment === 'tote' || state.garment === 'hat' || state.garment === 'joggers');
      var needsUpdate = false;

      document.querySelectorAll('.loc-check').forEach(function(el) {
        var loc = el.getAttribute('data-loc');
        if (restricted && (loc === 'left-sleeve' || loc === 'right-sleeve')) {
          el.style.opacity = '0.3';
          el.style.pointerEvents = 'none';
          // Uncheck if it was checked
          if (el.classList.contains('checked')) {
            el.classList.remove('checked');
            el.querySelector('input').checked = false;
            needsUpdate = true;
          }
        } else {
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        }
      });

      if (needsUpdate) updateLocationSelection();
    }

    function updateGarmentColor() {
      var c = state.color;
      var isLight = isLightColor(c);
      // Outline + detail strokes adapt to fill brightness so line work stays visible
      // on every shade — pure dark on light fills, white-ish lines on dark fills
      // (like a technical drawing in white pen on a chalkboard).
      var stroke = isLight ? '#1a1a1a' : '#ffffff';
      var detail = isLight ? '#444444' : '#cccccc';
      // Push stroke colors as CSS vars on each garment group; new line-art paths read these.
      ['tshirt','hoodie','crewneck','hat','tote','joggers','longsleeve','polo'].forEach(function(name) {
        var el = document.getElementById('garment-' + name);
        if (el) {
          el.style.setProperty('--garment-fill', c);
          el.style.setProperty('--garment-stroke', stroke);
          el.style.setProperty('--garment-detail', detail);
        }
      });

      // All fill IDs that need color updates (backward compat for any path still using ID)
      var fillIds = [
        'garmentFill', 'garmentFillHoodie', 'hoodFill',
        'garmentFillCrewneck', 'garmentFillHat',
        'garmentFillTote', 'garmentFillJoggersWaist',
        'garmentFillJoggersL', 'garmentFillJoggersR',
        'garmentFillLong', 'garmentFillPolo',
        'garmentFillPoloCollar', 'garmentFillPoloCollarL', 'garmentFillPoloCollarR'
      ];
      fillIds.forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.setAttribute('fill', c);
      });
      // Brim slightly darker
      var brim = document.getElementById('brimFill');
      if (brim) brim.setAttribute('fill', darkenColor(c, 30));
      // Tote handles slightly darker
      var handleL = document.getElementById('toteHandleL');
      var handleR = document.getElementById('toteHandleR');
      if (handleL) handleL.setAttribute('stroke', darkenColor(c, 20));
      if (handleR) handleR.setAttribute('stroke', darkenColor(c, 20));

      // Update line/detail colors so the new technical-illustration garments
      // stay legible across every fill (black lines on white shirts, light
      // lines on black shirts, etc.).
      var lineColor = getLineColor(c);
      var lineIds = ['garmentLine','garmentLineHoodie','hoodLine','garmentLineCrewneck',
        'garmentLineLong','garmentLinePolo','garmentLinePoloCollarL','garmentLinePoloCollarR',
        'garmentLineHat','garmentLineTote','garmentLineJoggersWaist',
        'garmentLineJoggersL','garmentLineJoggersR'];
      lineIds.forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.setAttribute('stroke', lineColor);
      });
      document.querySelectorAll('.trim').forEach(function(el) {
        el.setAttribute('stroke', lineColor);
      });
      document.querySelectorAll('.trim-fill').forEach(function(el) {
        el.setAttribute('fill', lineColor);
      });

      // Garment is rendered as SVG in the DOM; canvas is overlay-only for design,
      // so no canvas re-render is needed when garment color changes.
    }

    function isLightColor(hex) {
      hex = hex.replace('#', '');
      var r = parseInt(hex.substr(0,2),16);
      var g = parseInt(hex.substr(2,2),16);
      var b = parseInt(hex.substr(4,2),16);
      // Perceived luminance
      return (r * 299 + g * 587 + b * 114) / 1000 > 140;
    }

    function darkenColor(hex, amount) {
      hex = hex.replace('#', '');
      var r = Math.max(0, parseInt(hex.substr(0,2),16) - amount);
      var g = Math.max(0, parseInt(hex.substr(2,2),16) - amount);
      var b = Math.max(0, parseInt(hex.substr(4,2),16) - amount);
      return '#' + r.toString(16).padStart(2,'0') + g.toString(16).padStart(2,'0') + b.toString(16).padStart(2,'0');
    }

    function lightenColor(hex, amount) {
      hex = hex.replace('#', '');
      var r = Math.min(255, parseInt(hex.substr(0,2),16) + amount);
      var g = Math.min(255, parseInt(hex.substr(2,2),16) + amount);
      var b = Math.min(255, parseInt(hex.substr(4,2),16) + amount);
      return '#' + r.toString(16).padStart(2,'0') + g.toString(16).padStart(2,'0') + b.toString(16).padStart(2,'0');
    }

    function lightenColor(hex, amount) {
      hex = hex.replace('#', '');
      var r = Math.min(255, parseInt(hex.substr(0,2),16) + amount);
      var g = Math.min(255, parseInt(hex.substr(2,2),16) + amount);
      var b = Math.min(255, parseInt(hex.substr(4,2),16) + amount);
      return '#' + r.toString(16).padStart(2,'0') + g.toString(16).padStart(2,'0') + b.toString(16).padStart(2,'0');
    }

    // Pick a line/detail color that stays visible against the chosen garment fill.
    // Light fills get near-black; dark fills get a lighter version of the fill so
    // the construction details (collar, cuffs, hem) read without overpowering.
    function getLineColor(fill) {
      return isLightColor(fill) ? '#1a1a1a' : '#ffffff';
    }

    // ===== CANVAS EDITOR =====
    // Approach: Garment SVG renders natively in HTML (always visible).
    // Fabric.js canvas is transparent overlay for design placement only.
    var canvas = null;
    var designObject = null;
    var printAreaBox = null;
    var currentLocation = 'front';
    var printCount = 1;

    var printAreaSizes = {
      'right-chest': {w: 0.18, h: 0.16},
      'left-chest':  {w: 0.18, h: 0.16},
      small:         {w: 0.22, h: 0.20},
      medium:        {w: 0.30, h: 0.28},
      large:         {w: 0.35, h: 0.38},
      xl:            {w: 0.45, h: 0.48}
    };
    var currentPrintArea = 'medium'; // default matches center-chest preset
    var currentPresetId = 'center-chest'; // tracks the active placement preset, drives position

    // Fallback per-location positions used when no preset is active (e.g. when
    // the user has only clicked a location tab, not a preset card).
    var locationPositions = {
      'front':        {cx: 0.50, cy: 0.42},
      'back':         {cx: 0.50, cy: 0.42},
      'left-sleeve':  {cx: 0.78, cy: 0.32},   // the wearer's left: the right of a front picture
      'right-sleeve': {cx: 0.22, cy: 0.32}
    };

    function getPrintAreaRect() {
      if (!canvas) return null;
      var cw = canvas.width;
      var ch = canvas.height;

      // Prefer the active preset's position over the location fallback so
      // "Left Chest" actually lands on the left chest, "Top Back" near the
      // collar, etc. — instead of every preset on a side defaulting to centre.
      var preset = placementPresets[currentPresetId];
      var loc;
      if (preset && typeof preset.cx === 'number' && typeof preset.cy === 'number'
          && preset.loc === currentLocation) {
        loc = { cx: preset.cx, cy: preset.cy };
      } else {
        loc = locationPositions[currentLocation] || locationPositions['front'];
      }

      var sizeKey = currentPrintArea;
      if (loc.maxSize) {
        var sizeOrder = ['small','medium','large','xl'];
        var maxIdx = sizeOrder.indexOf(loc.maxSize);
        var curIdx = sizeOrder.indexOf(sizeKey);
        if (curIdx > maxIdx) sizeKey = loc.maxSize;
      }
      var size = printAreaSizes[sizeKey];
      var w = cw * size.w;
      var h = ch * size.h;
      return {cx: cw * loc.cx, cy: ch * loc.cy, w: w, h: h, left: cw * loc.cx - w/2, top: ch * loc.cy - h/2};
    }

    var nameMap = {'front':'Front','back':'Back','left-sleeve':'Left Sleeve','right-sleeve':'Right Sleeve'};

    // ===== LOCATION CHECKBOXES (in form) — drive selection =====
    // ===== PLACEMENT PRESETS =====
    // Map each preset card to a canvas location + print-area size key, so customers
    // pick a named placement instead of dragging on the mockup.
    // cx/cy = canvas fractions where the print-area box centres. Tuned for the
    // SVG silhouette (which fills ~14%–86% of the canvas horizontally). When
    // we move to real product photos these will need a small retune.
    // Reusable silhouette paths. The print-area rect is drawn separately
    // per preset so we get crisp positioning. viewBox is 42x50 across all
    // silhouettes for consistency in the picker grid.
    var _SHIRT_FRONT_PATH = 'M9 5 L4 7 L1 14 L4 17 L8 12 L8 45 L34 45 L34 12 L38 17 L41 14 L38 7 L33 5 C32 8 28 10 21 10 C14 10 10 8 9 5 Z';
    var _SHIRT_BACK_PATH  = 'M9 5 L4 7 L1 14 L4 17 L8 12 L8 45 L34 45 L34 12 L38 17 L41 14 L38 7 L33 5 L9 5 Z';
    var _HOODIE_PATH      = 'M9 7 L4 9 L1 16 L4 19 L8 14 L8 45 L34 45 L34 14 L38 19 L41 16 L38 9 L33 7 C32 10 28 12 21 12 C14 12 10 10 9 7 Z M14 7 Q14 0 21 0 Q28 0 28 7 Z';
    var _CAP_PATH         = 'M5 28 Q5 12 21 12 Q37 12 37 28 L41 28 Q41 32 38 32 L4 32 Q1 32 1 28 Z';
    var _BAG_PATH         = 'M8 16 L34 16 L34 46 L8 46 Z M14 16 Q14 8 17 8 L19 8 Q22 8 22 16 M20 16 Q20 8 23 8 L25 8 Q28 8 28 16';
    var _PANTS_PATH       = 'M11 5 L31 5 L31 11 L28 47 L23 47 L21 24 L21 24 L19 47 L14 47 L11 11 Z';
    var _APRON_PATH       = 'M14 5 L28 5 L30 11 L33 14 L33 45 L9 45 L9 14 L12 11 Z';

    // Helper — assemble the inline SVG for a preset card from its
    // silhouette family + a print-area rectangle. Keeping the rect
    // hardcoded per preset is intentional: tuned positions read better
    // than computing-from-cx/cy because the silhouette paths aren't
    // perfectly rectangular.
    function _presetSvg(silhouette, rect) {
      if (!silhouette || !rect) return '';
      var paths = {
        'shirt-front': _SHIRT_FRONT_PATH,
        'shirt-back':  _SHIRT_BACK_PATH,
        'hoodie':      _HOODIE_PATH,
        'cap':         _CAP_PATH,
        'bag':         _BAG_PATH,
        'pants':       _PANTS_PATH,
        'apron':       _APRON_PATH
      };
      var p = paths[silhouette];
      if (!p) return '';
      return '<svg class="preset-shirt" viewBox="0 0 42 50" fill="none" stroke="#bbb" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
             '<path d="' + p + '"/>' +
             '<rect x="' + rect.x + '" y="' + rect.y + '" width="' + rect.w + '" height="' + rect.h + '" fill="#1a1a1a" stroke="#1a1a1a" stroke-dasharray="1.5,1.5" opacity=".75"/>' +
             '</svg>';
    }

    var placementPresets = {
      // Shirt-like presets (used by tshirt, hoodie, polo, longsleeve, etc.)
      'left-chest':   { loc: 'front',        size: 'left-chest',  cx: 0.62, cy: 0.32, label: 'Left Chest',        desc: '~3-4" - logo / pocket', sil:'shirt-front', rect:{x:25,y:14,w:6, h:5}  }, // the wearer's left: the right of a front photo (2026-12-14)
      'center-chest': { loc: 'front',        size: 'medium',      cx: 0.50, cy: 0.40, label: 'Center Chest',      desc: '~7" mid-chest',         sil:'shirt-front', rect:{x:14,y:17,w:14,h:10} },
      'full-front':   { loc: 'front',        size: 'large',       cx: 0.50, cy: 0.50, label: 'Full Front',        desc: '~11" chest panel',      sil:'shirt-front', rect:{x:11,y:14,w:20,h:18} },
      'oversized':    { loc: 'front',        size: 'xl',          cx: 0.50, cy: 0.58, label: 'Oversized Front',   desc: '~18" chest to waist',   sil:'shirt-front', rect:{x:9, y:12,w:24,h:28} },
      'back-top':     { loc: 'back',         size: 'small',       cx: 0.50, cy: 0.22, label: 'Top Back',          desc: 'Under collar, ~5"',     sil:'shirt-back',  rect:{x:15,y:10,w:12,h:5}  },
      'back-across':  { loc: 'back',         size: 'large',       cx: 0.50, cy: 0.42, label: 'Across Back',       desc: '~12" upper back',       sil:'shirt-back',  rect:{x:11,y:15,w:20,h:16} },
      'back-full':    { loc: 'back',         size: 'xl',          cx: 0.50, cy: 0.55, label: 'Full Back',         desc: '~18" full panel',       sil:'shirt-back',  rect:{x:9, y:12,w:24,h:28} },
      'left-sleeve':  { loc: 'left-sleeve',  size: 'left-chest',  cx: 0.78, cy: 0.32, label: 'Left Sleeve',       desc: 'Bicep, small hit',      sil:'shirt-front', rect:{x:35,y:13,w:4, h:5}  },
      'right-sleeve': { loc: 'right-sleeve', size: 'right-chest', cx: 0.22, cy: 0.32, label: 'Right Sleeve',      desc: 'Bicep, small hit',      sil:'shirt-front', rect:{x:3, y:13,w:4, h:5}  },
      // Inside-neck tag: an add-on, not a print side. Same as the catalog's
      // (2026-12-15). On a cart row it is the neck_tag flag, not a placement.
      'neck-tag':     { loc: 'neck',         size: 'small',       cx: 0.50, cy: 0.30, label: 'Inside Neck Tag',   desc: 'Printed inside the collar, not stitched', sil:'shirt-back',  rect:{x:16,y:6, w:10,h:5}, addon: 'neck_tag' },
      // Hoodie-specific
      'hood':         { loc: 'front',        size: 'small',       cx: 0.50, cy: 0.12, label: 'Hood',              desc: 'On the hood itself',    sil:'hoodie',      rect:{x:17,y:1, w:8, h:4}  },
      // Cap / hat-specific
      'cap-front':       { loc: 'front', size: 'medium',      cx: 0.50, cy: 0.45, label: 'Cap Front',        desc: 'Front panel, ~3"',     sil:'cap', rect:{x:16,y:18,w:10,h:7} },
      'cap-left-side':   { loc: 'front', size: 'left-chest',  cx: 0.80, cy: 0.45, label: 'Left Side Panel',  desc: 'Side hit, ~2"',        sil:'cap', rect:{x:30,y:22,w:6, h:5} },
      'cap-right-side':  { loc: 'front', size: 'right-chest', cx: 0.20, cy: 0.45, label: 'Right Side Panel', desc: 'Side hit, ~2"',        sil:'cap', rect:{x:6, y:22,w:6, h:5} },
      'cap-back':        { loc: 'back',  size: 'small',       cx: 0.50, cy: 0.45, label: 'Back Panel',       desc: 'Behind closure',       sil:'cap', rect:{x:18,y:25,w:6, h:4} },
      'cap-brim':        { loc: 'front', size: 'small',       cx: 0.50, cy: 0.85, label: 'Brim',             desc: 'Underside / top edge', sil:'cap', rect:{x:16,y:29,w:10,h:3} },
      // Bag / tote-specific
      'bag-front':       { loc: 'front', size: 'medium',      cx: 0.50, cy: 0.45, label: 'Front of Bag',  desc: 'Main panel print',     sil:'bag', rect:{x:13,y:22,w:16,h:14} },
      'bag-back':        { loc: 'back',  size: 'medium',      cx: 0.50, cy: 0.45, label: 'Back of Bag',   desc: 'Reverse panel',        sil:'bag', rect:{x:13,y:22,w:16,h:14} },
      'bag-pocket':      { loc: 'front', size: 'small',       cx: 0.50, cy: 0.65, label: 'Front Pocket',  desc: 'Small logo, ~3"',      sil:'bag', rect:{x:17,y:35,w:8, h:6}  },
      // Pants / shorts / joggers
      'leg-left-hip':    { loc: 'front', size: 'small',       cx: 0.35, cy: 0.20, label: 'Left Hip',      desc: 'Small logo at hip',    sil:'pants', rect:{x:13,y:9, w:6, h:4} },
      'leg-right-hip':   { loc: 'front', size: 'small',       cx: 0.65, cy: 0.20, label: 'Right Hip',     desc: 'Small logo at hip',    sil:'pants', rect:{x:23,y:9, w:6, h:4} },
      'leg-back-pocket': { loc: 'back',  size: 'small',       cx: 0.40, cy: 0.30, label: 'Back Pocket',   desc: 'Back-pocket logo',     sil:'pants', rect:{x:14,y:14,w:6, h:4} },
      'leg-side':        { loc: 'front', size: 'medium',      cx: 0.35, cy: 0.55, label: 'Leg Side',      desc: 'Vertical stripe',      sil:'pants', rect:{x:13,y:18,w:5, h:18} },
      // Apron
      'apron-chest':     { loc: 'front', size: 'medium',      cx: 0.50, cy: 0.20, label: 'Chest',         desc: 'Upper bib area',       sil:'apron', rect:{x:14,y:12,w:14,h:8}  },
      'apron-pocket':    { loc: 'front', size: 'small',       cx: 0.50, cy: 0.55, label: 'Pocket',        desc: 'On the front pocket',  sil:'apron', rect:{x:16,y:28,w:10,h:6}  },
      'apron-full':      { loc: 'front', size: 'large',       cx: 0.50, cy: 0.50, label: 'Full Front',    desc: 'Large front panel',    sil:'apron', rect:{x:12,y:16,w:18,h:22} }
    };

    // --------------------------------------------------------------
    // Per-garment placement groups — drives the cart-row picker so a
    // customer ordering caps doesn't see "Sleeves" and a customer
    // ordering totes doesn't see "Back Top". Falls back to the shirt
    // groups for any garment_type we haven't explicitly mapped.
    // --------------------------------------------------------------
    var PLACEMENT_GROUPS_BY_GARMENT = {
      // ---- Shirt-like (the default) ----
      tshirt: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front', 'oversized'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] },
        { label: 'Add-ons', ids: ['neck-tag'] }
      ],
      longsleeve: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front', 'oversized'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] },
        { label: 'Add-ons', ids: ['neck-tag'] }
      ],
      polo: [
        // No oversized — polos are usually corporate
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] },
        { label: 'Add-ons', ids: ['neck-tag'] }
      ],
      performance_shirt: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      workshirt: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      hivis: [
        // Reflective hi-vis — front + back only, no sleeve printing (interferes with safety strips)
        { label: 'Front',   ids: ['left-chest', 'center-chest'] },
        { label: 'Back',    ids: ['back-across', 'back-full'] },
        { label: 'Add-ons', ids: ['neck-tag'] }
      ],

      // ---- Hoodies / Sweatshirts / Outerwear ----
      hoodie: [
        // No "Oversized Front" because the front pouch + zipper break that print
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Hood',    ids: ['hood'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] },
        { label: 'Add-ons', ids: ['neck-tag'] }
      ],
      crewneck: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front', 'oversized'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] },
        { label: 'Add-ons', ids: ['neck-tag'] }
      ],
      sweater: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      cardigan: [
        { label: 'Front',   ids: ['left-chest'] },  // chest only — cardigan opens down the middle
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      pullover_jacket: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      softshell: [
        { label: 'Front',   ids: ['left-chest', 'center-chest'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      chore_coat: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      vest: [
        // No sleeves
        { label: 'Front', ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',  ids: ['back-top', 'back-across', 'back-full'] }
      ],
      coverall: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] },
        { label: 'Leg',     ids: ['leg-left-hip', 'leg-right-hip'] }
      ],

      // ---- Hats / caps — totally different placement geography ----
      hat: [
        { label: 'Cap', ids: ['cap-front', 'cap-left-side', 'cap-right-side', 'cap-back', 'cap-brim'] }
      ],

      // ---- Bags / totes ----
      tote: [
        { label: 'Bag', ids: ['bag-front', 'bag-back', 'bag-pocket'] }
      ],

      // ---- Bottoms ----
      joggers: [
        { label: 'Front', ids: ['leg-left-hip', 'leg-right-hip'] },
        { label: 'Back',  ids: ['leg-back-pocket'] },
        { label: 'Side',  ids: ['leg-side'] }
      ],
      shorts: [
        { label: 'Front', ids: ['leg-left-hip', 'leg-right-hip'] },
        { label: 'Back',  ids: ['leg-back-pocket'] }
      ],
      scrub_pants: [
        { label: 'Front', ids: ['leg-left-hip'] }
      ],

      // ---- Medical / hospitality ----
      chef_coat: [
        { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
        { label: 'Back',    ids: ['back-top', 'back-across'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      scrub_top: [
        { label: 'Front', ids: ['left-chest', 'center-chest'] },
        { label: 'Back',  ids: ['back-across'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],
      lab_coat: [
        { label: 'Front',   ids: ['left-chest', 'center-chest'] },
        { label: 'Back',    ids: ['back-top', 'back-across'] },
        { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] }
      ],

      // ---- Aprons ----
      apron: [
        { label: 'Apron', ids: ['apron-chest', 'apron-full', 'apron-pocket'] }
      ]
    };

    function placementGroupsFor(garmentType) {
      return PLACEMENT_GROUPS_BY_GARMENT[garmentType] || PLACEMENT_GROUPS_BY_GARMENT.tshirt;
    }
    // First placement we recommend by default when a customer adds an
    // item to the cart from the catalog. Keeps each garment's "out-of-
    // box" placement plausible (logo on cap front, logo on tee chest).
    function defaultPlacementFor(garmentType) {
      var groups = placementGroupsFor(garmentType);
      if (groups && groups.length && groups[0].ids && groups[0].ids.length) {
        return groups[0].ids[0];
      }
      return 'center-chest';
    }

    // ===================================================================
    // GLOBAL PLACEMENT SECTION — dynamic renderer
    // -------------------------------------------------------------------
    // Rebuilds the `.placement-group` blocks inside #placementGroupsHost
    // based on the currently-selected garment type. Wired into both
    // selectProduct() (when the user picks from the legacy product grid)
    // and DOMContentLoaded (initial paint).
    //
    // When the garment changes, any previously-selected presets that
    // don't exist on the new garment are cleared, and the first preset
    // of the new garment is auto-selected so the form is never in a
    // "no placement" state.
    // ===================================================================
    function _buildPresetCardHtml(presetId, isSelected, sideName) {
      var p = placementPresets[presetId];
      if (!p) return '';
      var svg = _presetSvg(p.sil, p.rect);
      var label = p.label || presetId;
      var desc  = p.desc || '';
      // A collapsed print side (2026-12-15): Front / Back, any size.
      if (sideName) {
        label = sideName === 'back' ? spLcT('cat.detail.side.back', 'Back') : spLcT('cat.detail.side.front', 'Front');
        desc = spLcT('cat.detail.anysize', 'Any size, up to 12.5 \u00d7 18"');
      }
      return '<div class="preset-card' + (isSelected ? ' selected' : '') +
             '" data-preset="' + presetId + '" onclick="togglePlacementPreset(this)">' +
             '  <span class="preset-check">&#10003;</span>' +
             '  ' + svg +
             '  <span class="preset-label">' + escapeAttr(label) + '</span>' +
             (desc ? '  <span class="preset-desc">' + escapeAttr(desc) + '</span>' : '') +
             '</div>';
    }

    function renderGlobalPlacementGroups(garmentType) {
      var host = document.getElementById('placementGroupsHost');
      if (!host) return;
      var groups = placementGroupsFor(garmentType);
      // Print (Fabric or Film): Front and Back are one box each, any size,
      // one price (2026-12-15). Embroidery keeps the sized spots.
      var _svc = String((typeof state !== 'undefined' && state.service) || '').toLowerCase();
      var _collapse = _svc !== 'embroidery' && !(typeof EMBROIDERY_ONLY_GARMENTS !== 'undefined' && EMBROIDERY_ONLY_GARMENTS[garmentType]);
      if (_collapse) {
        var _shown = spShownGroups(groups, true);
        // Move a picked Left Chest / Top Back ... onto its side's box.
        _shown.forEach(function (g) {
          if (!g.side) return;
          Object.keys(g.sides).forEach(function (box) {
            var loc = placementPresets[box] && placementPresets[box].loc;
            if (loc && presetByLocation[loc] && g.sides[box].indexOf(presetByLocation[loc]) >= 0) presetByLocation[loc] = box;
          });
        });
        groups = _shown;
      }

      // Build the new set of valid preset IDs for this garment so we can
      // prune any stale selections from previous garments. Without this
      // pruning, a user who picked Center Chest on tshirt then switched
      // to Hat would have a "phantom" center-chest still active.
      var validIds = {};
      groups.forEach(function(g) { (g.ids || []).forEach(function(id) { validIds[id] = true; }); });

      // Remove invalid locations from presetByLocation, but keep at least
      // one selection so togglePlacementPreset's "never zero" guard
      // doesn't fight the user later.
      var remainingLocs = [];
      Object.keys(presetByLocation).forEach(function(loc) {
        var pid = presetByLocation[loc];
        if (validIds[pid]) remainingLocs.push(loc);
        else delete presetByLocation[loc];
      });
      if (remainingLocs.length === 0) {
        // Auto-pick the first preset of the first group as the new default
        var firstId = groups[0] && groups[0].ids && groups[0].ids[0];
        if (firstId) {
          presetByLocation[placementPresets[firstId].loc] = firstId;
        }
      }

      // Render the groups + their cards.
      var html = '';
      groups.forEach(function(g) {
        html += '<div class="placement-group">';
        if (g.label) html += '  <div class="placement-group-label">' + escapeAttr(g.label) + '</div>';
        html += '  <div class="placement-preset-grid">';
        (g.ids || []).forEach(function(id) {
          var isSel = (presetByLocation[placementPresets[id] && placementPresets[id].loc] === id);
          html += _buildPresetCardHtml(id, isSel, g.side ? g.names[id] : '');
        });
        html += '  </div>';
        html += '</div>';
      });
      host.innerHTML = html;

      // Sync hidden form fields + summary copy + uploads to the new state.
      var activePresets = Object.values(presetByLocation);
      var presetInput = document.getElementById('placementPresetInput');
      if (presetInput) presetInput.value = activePresets.join(', ');
      var summaryEl = document.getElementById('placementSummary');
      if (summaryEl) {
        var labels = activePresets.map(function(id) {
          var side = _collapse ? spSideName(placementGroupsFor(garmentType), id) : '';
          return side || (placementPresets[id] && placementPresets[id].label) || id;
        });
        summaryEl.textContent = labels.length
          ? labels.join(', ') + (labels.length > 1 ? ' - ' + labels.length + ' prints, billed per location.' : ' selected.')
          : 'Pick at least one placement.';
      }
      if (typeof updateLocationSelection === 'function') updateLocationSelection();
      if (typeof renderPlacementUploads === 'function')  renderPlacementUploads();
      if (typeof fetchAndRenderTopTierEstimate === 'function') fetchAndRenderTopTierEstimate();
    }

    // Run once on DOM ready so the initial paint reflects whatever
    // garment was selected (defaults to tshirt). Wait for SinghsCart
    // + state.garment to be initialised.
    document.addEventListener('DOMContentLoaded', function() {
      try { renderGlobalPlacementGroups((typeof state !== 'undefined' && state.garment) || 'tshirt'); } catch(e) {}

      // Pull the live size-surcharge matrix once the page is interactive.
      // Subsequent context changes (product / service / placement)
      // re-fire this via the change handlers further down. Wrapped in
      // try/catch so a network blip on first paint can never break the
      // legacy hardcoded fallback path.
      try { if (typeof spRefreshSizeSurcharges === 'function') spRefreshSizeSurcharges(); } catch(e) {}

      // Promo handoff from the homepage popup. Two layers:
      //   1. URL ?promo=…           — fresh arrival from the popup CTA
      //   2. sessionStorage         — survives catalog round-trips that
      //                               drop the URL param (e.g. visitor
      //                               clicks "Browse catalog" then picks
      //                               an item which redirects them back
      //                               to /quote?product=…&color=…)
      // Same banner is harmless if the visitor never came through the
      // popup — it stays hidden.
      try {
        var urlPromo = new URLSearchParams(window.location.search).get('promo');
        var stashedPromo = null;
        try { stashedPromo = sessionStorage.getItem('sp_promo_slug'); } catch(_) {}
        var promoSlug = urlPromo || stashedPromo;
        if (promoSlug) {
          // Cache for the rest of the session so navigation can't strip it.
          try { sessionStorage.setItem('sp_promo_slug', promoSlug); } catch(_) {}
          // Arm it; spPaintFreeTee decides whether it actually shows, based
          // on the live cart quantity rather than on how the visitor arrived.
          var banner = document.getElementById('promoApplied');
          if (banner) {
            banner.setAttribute('data-promo-armed', '1');
            banner.style.display = 'none';
          }
          // Stamp the lead so the sales rep sees which offer drove this quote.
          var form = document.getElementById('quoteForm');
          if (form && !form.querySelector('input[name="promo_slug"]')) {
            var inp = document.createElement('input');
            inp.type = 'hidden'; inp.name = 'promo_slug'; inp.value = promoSlug;
            form.appendChild(inp);
          }
          // Track conversion of the popup → quote handoff (only fires
          // once per session per slug to keep analytics clean).
          if (typeof window.spTrack === 'function' && !sessionStorage.getItem('sp_promo_tracked_' + promoSlug)) {
            window.spTrack('promo_handoff', { promo_slug: promoSlug, via: urlPromo ? 'url' : 'session' });
            try { sessionStorage.setItem('sp_promo_tracked_' + promoSlug, '1'); } catch(_) {}
          }
        }
      } catch (e) { /* never block the quote builder for a banner */ }

      // Prefill name + email from the popup capture so the customer
      // doesn't have to retype what they just gave us.
      try {
        var leadName  = sessionStorage.getItem('sp_lead_name');
        var leadEmail = sessionStorage.getItem('sp_lead_email');
        var leadPhone = sessionStorage.getItem('sp_lead_phone');
        // The email or number given with a logo upload (catalogue, or an
        // earlier visit) is kept by SP_UPLOADS for this browser: use it when
        // this tab has nothing of its own, so it is not asked for twice.
        try {
          var _uc = JSON.parse(localStorage.getItem('sp_upload_contact_v1') || 'null');
          if (_uc) { leadEmail = leadEmail || _uc.email || null; leadPhone = leadPhone || _uc.phone || null; leadName = leadName || _uc.name || null; }
        } catch (_) {}
        var nameInp   = document.querySelector('input[name="name"]');
        var emailInp  = document.querySelector('input[name="email"]');
        var phoneInp  = document.querySelector('input[name="phone"]');
        if (leadName  && nameInp  && !nameInp.value)  nameInp.value  = leadName;
        if (leadEmail && emailInp && !emailInp.value) emailInp.value = leadEmail;
        if (leadPhone && phoneInp && !phoneInp.value) phoneInp.value = leadPhone;
      } catch (_) {}
    });
    var presetSizeByLocation = { front: 'medium', back: 'large', 'left-sleeve': 'left-chest', 'right-sleeve': 'right-chest' };
    var presetByLocation = { front: 'center-chest' }; // default state

    // Programmatic version of toggleLocCheck — no event required.
    function setLocationChecked(loc, checked) {
      var el = document.querySelector('.loc-check[data-loc="' + loc + '"]');
      if (!el) return false;
      var wasChecked = el.classList.contains('checked');
      var allChecked = document.querySelectorAll('.loc-check.checked');
      if (!checked && wasChecked && allChecked.length <= 1) return false; // never zero out
      if (checked && !wasChecked) {
        el.classList.add('checked');
        el.querySelector('input').checked = true;
      } else if (!checked && wasChecked) {
        el.classList.remove('checked');
        el.querySelector('input').checked = false;
      }
      return true;
    }

    function togglePlacementPreset(card) {
      var presetId = card.getAttribute('data-preset');
      var preset = placementPresets[presetId];
      if (!preset) return;
      var loc = preset.loc;

      var alreadySelected = card.classList.contains('selected');
      var locActive = (presetByLocation[loc] === presetId);

      if (locActive) {
        // Clicking the active preset for this location: deselect this location entirely
        // (only if at least one other location is selected — never zero out).
        var otherLocations = Object.keys(presetByLocation).filter(function(k) { return k !== loc; });
        if (otherLocations.length === 0) return; // last one — don't allow
        delete presetByLocation[loc];
        card.classList.remove('selected');
        setLocationChecked(loc, false);
      } else {
        // Pick this preset for its location (replaces any other preset in same location).
        presetByLocation[loc] = presetId;
        // Visually deselect siblings in the same group
        Object.keys(placementPresets).forEach(function(id) {
          if (placementPresets[id].loc === loc) {
            var c = document.querySelector('.preset-card[data-preset="' + id + '"]');
            if (c) c.classList.toggle('selected', id === presetId);
          }
        });
        setLocationChecked(loc, true);
      }

      // Warm the colour-matched blank the moment a sleeve (or the inside-neck
      // tag) is picked, not when the customizer finally opens. First request
      // for a given colour+view is a fresh AI generation (~13s, once per
      // colour ever); starting it here overlaps the wait with choosing sizes
      // and uploading artwork, so it is usually done by the time the stage
      // needs it. Fire-and-forget: spSleeveBlank memoises the result and
      // swallows failures, and nothing here depends on the outcome.
      try {
        var _wv = spBlankView(presetId);
        if (_wv && !locActive) {
          var _wc = spSingleColor();
          if (_wc && _wc.cid) spSleeveBlank(_wc.cid, spSleeveSide(presetId), _wv);
        }
      } catch (_e) {}

      // Set print area for the just-clicked location (drives canvas)
      presetSizeByLocation[loc] = preset.size;
      currentPrintArea = preset.size;
      currentPresetId   = presetId;    // → getPrintAreaRect() uses preset.cx/cy

      // Switch canvas view to this location & re-render
      var tab = document.querySelector('.loc-tab[data-loc="' + loc + '"]');
      if (tab && typeof switchLocationView === 'function') switchLocationView(tab);

      // Push the preset id + size into hidden inputs for the CRM payload
      var activePresets = Object.values(presetByLocation);
      var presetInput = document.getElementById('placementPresetInput');
      if (presetInput) presetInput.value = activePresets.join(', ');

      // Drive the existing UI updates (loc-check changed → re-sync everything)
      if (typeof updateLocationSelection === 'function') updateLocationSelection();

      // Refresh the placement summary copy
      var summaryEl = document.getElementById('placementSummary');
      if (summaryEl) {
        var labels = activePresets.map(function(id) { return placementPresets[id].label; });
        summaryEl.textContent = labels.length
          ? labels.join(', ') + (labels.length > 1 ? ' - ' + labels.length + ' prints, billed per location.' : ' selected.')
          : 'Pick at least one placement.';
      }

      // Rebuild per-placement upload list so customer can attach a separate
      // design to each spot (or the same one — they choose).
      renderPlacementUploads();

      // Refresh live-price strip with the new sides count.
      fetchAndRenderTopTierEstimate();

      // If BYO is active, refresh the decoration-only price (sides change
      // affects it materially).
      refreshByoPrice();
    }

    // -----------------------------------------------------------------
    // Per-placement upload list. One row per currently-selected placement,
    // each with its own hidden file input named design_<presetId>. The form
    // submission picks up every file input by name so the CRM receives the
    // right artwork tagged to the right placement.
    // Saves attached files in a local map so re-renders (e.g. when a new
    // placement is selected) don't drop already-uploaded files.
    // -----------------------------------------------------------------
    var placementFiles = {};   // presetId → File

    function renderPlacementUploads() {
      var host = document.getElementById('placementUploadList');
      if (!host) return;
      var activePresets = Object.values(presetByLocation);

      if (activePresets.length === 0) {
        host.innerHTML = '<div class="placement-upload-list__hint">Pick at least one placement above to upload artwork.</div>';
        return;
      }

      host.innerHTML = activePresets.map(function(presetId) {
        var p = placementPresets[presetId];
        if (!p) return '';
        var f = placementFiles[presetId];
        var has = !!f;
        var fileLabel = has ? (f.name + ' (' + Math.round(f.size / 1024) + ' KB)') : 'PNG, JPG, PDF, AI, PSD, SVG - up to 10MB';
        return '' +
          '<label class="placement-upload ' + (has ? 'has-file' : '') + '" for="design_' + presetId + '">' +
          '  <div class="placement-upload__icon">' + (has ? '✓' : '⇧') + '</div>' +
          '  <div class="placement-upload__copy">' +
          '    <strong>' + (has ? 'Design for ' : 'Upload design for ') + (((String((state && state.service) || '').toLowerCase() !== 'embroidery') && spSideName(placementGroupsFor(state.garment || 'tshirt'), presetId)) || p.label) + '</strong>' +
          '    <span>' + escapeAttr(fileLabel) + '</span>' +
          '  </div>' +
          (has ? '<button type="button" class="placement-upload__remove" onclick="event.preventDefault(); event.stopPropagation(); clearPlacementFile(\'' + presetId + '\')">Remove</button>' : '') +
          '  <input type="file" id="design_' + presetId + '" name="design_' + presetId + '"' +
          '    accept=".png,.jpg,.jpeg,.pdf,.ai,.psd,.svg" style="display:none"' +
          '    onchange="attachPlacementFile(\'' + presetId + '\', this.files && this.files[0])"/>' +
          '</label>';
      }).join('');
    }

    function attachPlacementFile(presetId, file) {
      if (!file) return;
      placementFiles[presetId] = file;
      renderPlacementUploads();
    }

    function clearPlacementFile(presetId) {
      delete placementFiles[presetId];
      var input = document.getElementById('design_' + presetId);
      if (input) input.value = '';
      renderPlacementUploads();
    }

    function toggleLocCheck(el) {
      // Prevent default label click from double-firing
      event.preventDefault();

      var loc = el.getAttribute('data-loc');
      var isChecked = el.classList.contains('checked');
      var allChecked = document.querySelectorAll('.loc-check.checked');

      // Don't allow unchecking the last one
      if (isChecked && allChecked.length <= 1) return;

      if (isChecked) {
        el.classList.remove('checked');
        el.querySelector('input').checked = false;
      } else {
        el.classList.add('checked');
        el.querySelector('input').checked = true;
      }

      updateLocationSelection();
    }

    function updateLocationSelection() {
      var checked = document.querySelectorAll('.loc-check.checked');
      printCount = checked.length;

      // Build names + locs arrays
      var names = [];
      var locs = [];
      checked.forEach(function(el) {
        var loc = el.getAttribute('data-loc');
        locs.push(loc);
        names.push(nameMap[loc] || loc);
      });

      // Update hidden inputs
      document.getElementById('placementInput').value = locs.join(', ');
      document.getElementById('printCountInput').value = printCount;

      // Update badge
      var badge = document.getElementById('locCountBadge');
      if (badge) badge.textContent = printCount + ' location' + (printCount > 1 ? 's' : '');

      // Update summary text
      var summaryEl = document.getElementById('placementSummary');
      if (summaryEl) summaryEl.textContent = names.join(', ');

      // Update mockup summary
      document.getElementById('sumPlacement').textContent = names.join(', ');

      // Update view tabs — show only selected locations
      document.querySelectorAll('.loc-tab').forEach(function(tab) {
        var tabLoc = tab.getAttribute('data-loc');
        if (locs.indexOf(tabLoc) >= 0) {
          tab.classList.add('visible');
        } else {
          tab.classList.remove('visible', 'active');
        }
      });

      // If current view is no longer selected, switch to first selected
      if (locs.indexOf(currentLocation) < 0) {
        var firstTab = document.querySelector('.loc-tab.visible');
        if (firstTab) switchLocationView(firstTab);
      }

      calculatePrice();
      // Placement set changed → the matrix's per-placement overrides
      // may add or remove surcharge on some sizes, so refresh.
      try { if (typeof spRefreshSizeSurcharges === 'function') spRefreshSizeSurcharges(); } catch(e) {}
      // BYO estimate is priced per print location — re-quote when the
      // placement set changes. (No-ops unless the BYO panel is open.)
      try { if (typeof refreshByoPrice === 'function') refreshByoPrice(); } catch(e) {}
    }

    // ===== VIEW TABS (on mockup) — switch which location is being edited =====
    function switchLocationView(tab) {
      var loc = tab.getAttribute('data-loc');
      currentLocation = loc;

      // Highlight active tab
      document.querySelectorAll('.loc-tab').forEach(function(t) { t.classList.remove('active'); });
      tab.classList.add('active');

      // Whichever preset is active for this location drives the box position
      // and size now — so flipping to Back actually moves things to the back.
      var presetForLoc = presetByLocation[loc];
      if (presetForLoc) {
        currentPresetId = presetForLoc;
        currentPrintArea = placementPresets[presetForLoc].size;
      }

      // Redraw print area at this location
      drawPrintAreaBoundary();
      if (designObject) {
        fitDesignToPrintArea(designObject);
        canvas.renderAll();
      }
    }

    function initFabricCanvas() {
      if (typeof fabric === 'undefined') {
        setTimeout(initFabricCanvas, 200);
        return;
      }

      var wrapper = document.getElementById('canvasWrapper');
      if (!wrapper) return;
      var canvasEl = document.getElementById('fabricCanvas');
      if (!canvasEl) return;

      var width = wrapper.offsetWidth || 400;
      var height = wrapper.offsetHeight || Math.round(width * 1.33);

      canvas = new fabric.Canvas('fabricCanvas', {
        width: width,
        height: height,
        backgroundColor: 'transparent',
        selection: false,
        preserveObjectStacking: true
      });

      drawPrintAreaBoundary();

      // Constrain design movement
      canvas.on('object:moving', function(e) { constrainToPrintArea(e.target); });
      canvas.on('object:scaling', function(e) { constrainScaleToPrintArea(e.target); });
      canvas.on('object:modified', function(e) { constrainToPrintArea(e.target); });
    }

    function constrainToPrintArea(obj) {
      if (!obj || obj === printAreaBox) return;
      var pa = getPrintAreaRect();
      if (!pa) return;
      // Keep center within the print area bounds
      var halfW = pa.w * 0.5;
      var halfH = pa.h * 0.5;
      if (obj.left < pa.cx - halfW) obj.left = pa.cx - halfW;
      if (obj.left > pa.cx + halfW) obj.left = pa.cx + halfW;
      if (obj.top < pa.cy - halfH) obj.top = pa.cy - halfH;
      if (obj.top > pa.cy + halfH) obj.top = pa.cy + halfH;
      obj.setCoords();
    }

    function constrainScaleToPrintArea(obj) {
      if (!obj || obj === printAreaBox) return;
      var pa = getPrintAreaRect();
      if (!pa) return;
      if (obj.width * obj.scaleX > pa.w) obj.scaleX = pa.w / obj.width;
      if (obj.height * obj.scaleY > pa.h) obj.scaleY = pa.h / obj.height;
      obj.setCoords();
    }

    function drawPrintAreaBoundary() {
      if (!canvas) return;
      if (printAreaBox) canvas.remove(printAreaBox);

      var pa = getPrintAreaRect();
      if (!pa) return;

      printAreaBox = new fabric.Rect({
        left: pa.cx,
        top: pa.cy,
        width: pa.w,
        height: pa.h,
        originX: 'center',
        originY: 'center',
        fill: 'rgba(255,255,255,0.05)',
        stroke: 'rgba(0,0,0,0.15)',
        strokeDashArray: [6, 4],
        strokeWidth: 1.5,
        selectable: false,
        evented: false,
        rx: 4, ry: 4
      });

      canvas.add(printAreaBox);
      canvas.sendToBack(printAreaBox);

      // Reapply clip on existing design
      if (designObject) applyClipToDesign(designObject);
      canvas.renderAll();
    }

    function applyClipToDesign(obj) {
      var pa = getPrintAreaRect();
      if (!pa || !obj) return;
      obj.clipPath = new fabric.Rect({
        left: pa.left,
        top: pa.top,
        width: pa.w,
        height: pa.h,
        absolutePositioned: true
      });
    }

    function setPrintAreaSize(size) {
      if (!printAreaSizes[size]) return;
      currentPrintArea = size;
      document.querySelectorAll('.print-area-btn').forEach(function(b) { b.classList.remove('active'); });
      var btn = document.querySelector('.print-area-btn[data-size="' + size + '"]');
      if (btn) btn.classList.add('active');
      drawPrintAreaBoundary();
      if (designObject) {
        fitDesignToPrintArea(designObject);
        canvas.renderAll();
      }
    }

    function fitDesignToPrintArea(obj) {
      var pa = getPrintAreaRect();
      if (!pa || !obj) return;
      var scaleW = (pa.w * 0.85) / obj.width;
      var scaleH = (pa.h * 0.85) / obj.height;
      var fitScale = Math.min(scaleW, scaleH, 2);
      obj.scale(Math.max(0.02, fitScale));
      obj.left = pa.cx;
      obj.top = pa.cy;
      obj.originX = 'center';
      obj.originY = 'center';
      obj.setCoords();
      applyClipToDesign(obj);
    }

    function updateDesignPosition() {
      if (!designObject || !canvas) return;
      if (state.view === 'back' && state.placement !== 'back') {
        designObject.opacity = 0.15;
      } else if (state.view === 'front' && state.placement === 'back') {
        designObject.opacity = 0.15;
      } else {
        designObject.opacity = 1;
      }
      canvas.renderAll();
    }

    // ===== FILE UPLOAD (legacy canvas-mockup feeder) =====
    // The per-placement upload list in Step 1 has replaced this path
    // since Phase A landed. The #designFile / #dropZone elements were
    // removed from the HTML on 2026-05-24; the listeners below are
    // kept (null-guarded) for any future re-introduction of a canvas
    // preview, and so this script block doesn't throw on null.
    (function () {
      var designFileEl = document.getElementById('designFile');
      if (designFileEl) {
        designFileEl.addEventListener('change', function(e) {
          handleFile(e.target.files[0]);
        });
      }
      var dropZone = document.getElementById('dropZone');
      if (dropZone) {
        dropZone.addEventListener('dragover', function(e) { e.preventDefault(); dropZone.style.borderColor = '#1a1a1a'; });
        dropZone.addEventListener('dragleave', function() { dropZone.style.borderColor = '#ddd'; });
        dropZone.addEventListener('drop', function(e) {
          e.preventDefault();
          dropZone.style.borderColor = '#ddd';
          if (e.dataTransfer.files.length) {
            if (designFileEl) designFileEl.files = e.dataTransfer.files;
            handleFile(e.dataTransfer.files[0]);
          }
        });
      }
    })();

    function handleFile(file) {
      if (!file) return;
      var fileNameEl = document.getElementById('fileName');
      if (fileNameEl) fileNameEl.textContent = file.name;
      // Reflect the upload in the in-section placement upload card too
      var pu      = document.getElementById('placementUpload');
      var puTitle = document.getElementById('placementUploadTitle');
      var puHint  = document.getElementById('placementUploadHint');
      if (pu)      pu.classList.add('has-file');
      if (puTitle) puTitle.textContent = 'Design ready: ' + file.name;
      if (puHint)  puHint.textContent  = 'Tap to replace with a different file';
      if (file.type.startsWith('image/')) {
        var reader = new FileReader();
        reader.onload = function(e) {
          addDesignToCanvas(e.target.result);
          state.designSrc = e.target.result;
          document.getElementById('downloadMockup').style.display = 'block';
        };
        reader.readAsDataURL(file);
      } else {
        alert((typeof SP_LANG !== 'undefined' && SP_LANG.t('quote.alert.upload.imageonly')) || 'Please upload an image file (PNG, JPG, SVG)');
      }
    }

    function addDesignToCanvas(imgSrc) {
      if (!canvas) {
        setTimeout(function() { addDesignToCanvas(imgSrc); }, 300);
        return;
      }

      fabric.Image.fromURL(imgSrc, function(img) {
        if (!img || !img.width) {
          alert((typeof SP_LANG !== 'undefined' && SP_LANG.t('quote.alert.upload.failed')) || 'Could not load your image. Try a different file.');
          return;
        }

        if (designObject) canvas.remove(designObject);

        // Scale to fit within print area
        fitDesignToPrintArea(img);

        img.set({
          // Lock movement / scaling / rotation — customers pick a preset placement,
          // they don't manually position the design.
          selectable: false,
          evented: false,
          hasControls: false,
          hasBorders: false,
          lockMovementX: true,
          lockMovementY: true,
          lockScalingX: true,
          lockScalingY: true,
          lockRotation: true,
          hoverCursor: 'default'
        });

        canvas.add(img);
        designObject = img;
        canvas.renderAll();

        document.getElementById('downloadMockup').style.display = 'block';
        toggleDesignToolbar(true);
      }, { crossOrigin: 'anonymous' });
    }

    // Show/hide the whole side-panel toolbar (Center / Flip / Remove + Print
     // size) based on whether a design is on the canvas. Upload no longer
     // lives here — it's now inside the placement section in Step 1.
    function toggleDesignToolbar(visible) {
      var bar = document.getElementById('canvasToolbar');
      if (bar) bar.style.display = visible ? '' : 'none';
    }

    document.getElementById('centerBtn').addEventListener('click', function() {
      if (!designObject || !canvas) return;
      var pa = getPrintAreaRect();
      designObject.left = pa ? pa.cx : canvas.width / 2;
      designObject.top = pa ? pa.cy : canvas.height / 2;
      designObject.setCoords();
      canvas.renderAll();
    });

    document.getElementById('deleteBtn').addEventListener('click', function() {
      if (!designObject || !canvas) return;
      canvas.remove(designObject);
      designObject = null;
      state.designSrc = null;
      var dlBtn = document.getElementById('downloadMockup'); if (dlBtn) dlBtn.style.display = 'none';
      var fnEl  = document.getElementById('fileName');       if (fnEl)  fnEl.textContent = '';
      var dfEl  = document.getElementById('designFile');     if (dfEl)  dfEl.value = '';
      // Reset placement-upload card back to its empty-state copy
      var pu      = document.getElementById('placementUpload');
      var puTitle = document.getElementById('placementUploadTitle');
      var puHint  = document.getElementById('placementUploadHint');
      if (pu)      pu.classList.remove('has-file');
      if (puTitle) puTitle.textContent = 'Upload your design for these placements';
      if (puHint)  puHint.textContent  = 'PNG, JPG, PDF, AI, PSD, SVG - up to 10MB';
      toggleDesignToolbar(false);
      canvas.renderAll();
    });

    document.getElementById('flipBtn').addEventListener('click', function() {
      if (!designObject || !canvas) return;
      designObject.flipX = !designObject.flipX;
      canvas.renderAll();
    });

    // ===== DOWNLOAD MOCKUP =====
    function downloadMockup() {
      if (!canvas) return;

      var wrapper = document.getElementById('canvasWrapper');
      var wW = wrapper.offsetWidth;
      var wH = wrapper.offsetHeight;

      // Create export canvas that composites garment SVG + design
      var exportCanvas = document.createElement('canvas');
      var scale = 2; // 2x resolution
      exportCanvas.width = wW * scale;
      exportCanvas.height = wH * scale;
      var ctx = exportCanvas.getContext('2d');
      ctx.scale(scale, scale);
      ctx.fillStyle = '#f0efec';
      ctx.fillRect(0, 0, wW, wH);

      // Render garment SVG to canvas
      var svgEl = document.getElementById('garmentSvg');
      var svgData = new XMLSerializer().serializeToString(svgEl);
      var svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
      var svgUrl = URL.createObjectURL(svgBlob);

      var garmentImg = new Image();
      garmentImg.onload = function() {
        // Draw garment centered like CSS does (75% width, centered)
        var gW = wW * 0.75;
        var gH = gW * (400/300);
        var gX = (wW - gW) / 2;
        var gY = (wH - gH) / 2;
        ctx.drawImage(garmentImg, gX, gY, gW, gH);
        URL.revokeObjectURL(svgUrl);

        // Draw the Fabric canvas (design) on top — without print area and selection handles
        if (printAreaBox) printAreaBox.visible = false;
        canvas.discardActiveObject();
        if (designObject && designObject.clipPath) {
          var savedClip = designObject.clipPath;
          designObject.clipPath = null;
          canvas.renderAll();
          ctx.drawImage(canvas.toCanvasElement(), 0, 0, wW, wH);
          designObject.clipPath = savedClip;
        } else {
          canvas.renderAll();
          ctx.drawImage(canvas.toCanvasElement(), 0, 0, wW, wH);
        }
        if (printAreaBox) printAreaBox.visible = true;
        canvas.renderAll();

        // Watermark
        ctx.font = '13px Inter, sans-serif';
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.textAlign = 'center';
        ctx.fillText('singhsprint.com', wW/2, wH - 16);

        var link = document.createElement('a');
        link.download = 'singhsprint-mockup.png';
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
      };
      garmentImg.src = svgUrl;
    }

    // ===== SIZE TOTAL =====
    function updateSizeTotal() {
      var inputs = document.querySelectorAll('.size-grid input');
      var total = 0;
      inputs.forEach(function(inp) { total += parseInt(inp.value) || 0; });
      document.getElementById('sizeTotal').textContent = total;
      document.getElementById('sumQty').textContent = total;
      document.getElementById('totalQtyInput').value = total;

      // Recompute the right owner for the live-price strip:
      //   cart mode  → updateCartTotal() (sums cart items + XXL surcharge)
      //   single     → calculatePrice() (legacy single-product path)
      // Without this branching, the legacy path clobbers the strip in cart
      // mode the moment any size input changes — because calculatePrice
      // calls updateLivePriceStrip() which hides the strip when there's
      // no catalogPick. The "Recalculate price when quantities change"
      // intent stays — we just route through the right path.
      var cartHasItems = (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0);
      if (cartHasItems) {
        updateCartTotal();
      } else {
        calculatePrice();
      }
      // Size grid changed → shipping weight + order subtotal both shift,
      // so refresh the rate cards + the "Add $X more for FREE shipping"
      // delta. Debounced inside the helper so rapid keystrokes coalesce.
      if (typeof spRecalcShippingIfStale === 'function') spRecalcShippingIfStale();
      // Quantity changed → re-evaluate the 5-piece quote minimum CTA gate.
      if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate();
    }

    // 2026-07-03 — the size grid lives on Step 1 now (the old Step 2 is
    // gone). Show it once the customer has a product on the line —
    // legacy grid pick (state.product) or single catalog pick
    // (catalogPick) — and hide it in cart mode, where every cart row
    // renders its own per-item size grid instead.
    function refreshGlobalSizeSection() {
      var el = document.getElementById('globalSizeSection');
      if (!el) return;
      var cartHasItems = (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0);
      var hasProduct = !!state.product ||
        !!(typeof catalogPick !== 'undefined' && catalogPick && catalogPick.product_id);
      el.style.display = (!cartHasItems && hasProduct) ? '' : 'none';
    }

    // ===== STEP NAVIGATION =====
    function goToStep(step) {
      var current = document.querySelector('.form-section.active');
      var currentNum = parseInt(current.dataset.step);
      var cartHasItems = (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0);

      // 2026-07-03 — the flow is now 2 visible steps for EVERY path
      // (cart, single catalog pick, legacy grid). The old Step 2 form-
      // section was removed from the HTML: sizes moved onto Step 1 and
      // notes/purpose moved onto the details step. Re-route any stale
      // goToStep(2) caller around the gap:
      //   • from Step 1 → Step 3   • from Step 3 → Step 1
      if (step === 2) {
        step = (currentNum === 1) ? 3 : 1;
      }

      if (step > currentNum) {
        if (currentNum === 1) {
          // Cart mode: valid if there's at least one item in the cart.
          // Legacy single-product mode: require state.product + service.
          if (!cartHasItems && !state.product) { alert((typeof SP_LANG !== 'undefined' && SP_LANG.t('quote.alert.product')) || 'Please select a product from the catalog.'); return; }
          // Bring-your-own: the garments live on cart lines, so an empty cart
          // means the builder was never submitted. Say that, not "pick a
          // printing method" — the method is on the builder they skipped.
          if (!cartHasItems && typeof spByoLineMode !== 'undefined' && spByoLineMode) {
            alert(spByoT('quote.byoline.err.addfirst', 'Add your garments to the quote first - the button under the estimate.'));
            var bsec = document.getElementById('byoLineSection');
            if (bsec) { try { bsec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
            return;
          }
          // Method requirement only applies in legacy mode — cart items
          // carry per-row decoration_type (defaulting to empty/'not-sure'
          // is fine; the rep recommends the right one at quote-reply).
          if (!cartHasItems && !state.service) { alert((typeof SP_LANG !== 'undefined' && SP_LANG.t('quote.alert.method')) || 'Please select a printing method.'); return; }
          // The quantity question cannot be skipped (owner, 2026-10-17). The
          // reveal hid every section below the chips until a band was picked,
          // but the Continue button was never hidden, and state.service
          // defaults to DTG — so a customer who tapped a product card and
          // scrolled past the chips walked straight into the contact form.
          // One did, from a paid ad, and the request arrived with qty 0.
          if (!spRequireQuantity()) return;
        }
      }

      // Funnel event — the most important measurement we have. Tracking
      // step advancement lets us see exactly where customers drop off.
      if (window.spTrack && step !== currentNum) {
        window.spTrack('quote_step_advance', {
          from_step: currentNum,
          to_step: step,
          direction: step > currentNum ? 'forward' : 'back',
          service: state.service || null,
          has_cart: (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0)
        });
      }

      document.querySelectorAll('.form-section').forEach(function(s) { s.classList.remove('active'); });
      document.querySelector('.form-section[data-step="'+step+'"]').classList.add('active');

      document.querySelectorAll('.step-pill').forEach(function(p) {
        var s = parseInt(p.dataset.step);
        p.classList.remove('active','done');
        if (s === step) p.classList.add('active');
        else if (s < step) p.classList.add('done');
      });
      // Light up the corresponding label
      document.querySelectorAll('[data-step-label]').forEach(function(el) {
        var s = parseInt(el.getAttribute('data-step-label'));
        el.style.color = (s === step) ? '#1a1a1a' : (s < step ? '#1a1a1a' : '#888');
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ===== SUPABASE CRM INTEGRATION =====
    var SUPABASE_URL = 'https://ptrqsjexrbyupexhcjdr.supabase.co';
    var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0cnFzamV4cmJ5dXBleGhjamRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxODg5NzgsImV4cCI6MjA5MTc2NDk3OH0.aqYJAXmmCEjtHU97UDTLZZlWwoS9ERldFzxTvunZEgA';

    function pushLeadToCRM(data) {
      fetch(SUPABASE_URL + '/rest/v1/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(data)
      }).catch(function() { /* silent fail - email still sent */ });
    }

    // ===== UTM CAPTURE — read URL params, persist in sessionStorage, inject as hidden form fields =====
    (function captureUTMs() {
      var keys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'];
      var params = new URLSearchParams(window.location.search);
      var form = document.getElementById('quoteForm');
      keys.forEach(function(key) {
        var val = params.get(key);
        if (val) {
          try { sessionStorage.setItem('sp_' + key, val); } catch(e){}
        } else {
          try { val = sessionStorage.getItem('sp_' + key); } catch(e){}
        }
        if (val && form && !form.querySelector('input[name="' + key + '"]')) {
          var input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = val;
          form.appendChild(input);
        }
      });
    })();

    // ===== ACCOUNT INTEGRATION =====
    // Auth-aware enhancements layered on top of the anonymous quote flow.
    // Two paths:
    //   1. SIGNED IN — pre-fill name/email/phone/company from the user's
    //      customer record, show a "signed in as X" pill, hide the signup
    //      opt-in. The lead still posts via the anon-key POST below; the
    //      customer record is what links it to the user once the CRM
    //      converts the lead to an order.
    //   2. ANONYMOUS — show a "create an account" checkbox under the
    //      contact fields. If checked at submit, fire an OTP email after
    //      the lead is saved so the user can claim the quote later via
    //      the handle_new_user trigger that auto-links the customer by
    //      email match.
    (function quoteAccountAware() {
      function loadSupabase(cb) {
        if (window.supabase && window.supabase.createClient) return cb();
        var s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
        s.onload = cb;
        s.onerror = function(){ /* fail silently - anonymous flow still works */ };
        document.head.appendChild(s);
      }

      loadSupabase(function() {
        var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, storageKey: 'sp.session.v1' }
        });
        window.SP_QUOTE_AUTH = client;

        client.auth.getSession().then(function(res) {
          var session = res && res.data && res.data.session;
          window.SP_QUOTE_SESSION = session || null;
          if (session) showSignedInUI(session.user, session.access_token);
          else         showAnonymousUI();
        });
      });

      function showSignedInUI(user, accessToken) {
        var pill = document.getElementById('sp-quote-account-pill');
        if (pill) {
          pill.style.display = 'flex';
          var emailEl = document.getElementById('sp-quote-account-email');
          if (emailEl) emailEl.textContent = user.email || user.phone || '(account)';
        }
        var signup = document.getElementById('sp-quote-signup-block');
        if (signup) signup.style.display = 'none';

        var signoutLink = document.getElementById('sp-quote-account-signout');
        if (signoutLink) {
          signoutLink.onclick = function(e) {
            e.preventDefault();
            if (!confirm('Sign out of this account?')) return;
            window.SP_QUOTE_AUTH.auth.signOut().then(function() { location.reload(); });
          };
        }
        prefillFromCustomer(user, accessToken);
      }

      function showAnonymousUI() {
        var signup = document.getElementById('sp-quote-signup-block');
        if (signup) signup.style.display = '';
      }

      function setInputIfEmpty(id, val) {
        var el = document.getElementById(id);
        if (el && !el.value && val) el.value = val;
      }

      function prefillFromCustomer(user, accessToken) {
        // First-pass prefill from the auth user itself — covers brand-new
        // accounts that don't have a customer row yet.
        if (user.email) setInputIfEmpty('email', user.email);
        if (user.phone) setInputIfEmpty('phone', user.phone);

        // Then enrich from the customers table if a record exists for them.
        // Uses the user's JWT so RLS (if ever enabled) recognises them.
        fetch(SUPABASE_URL + '/rest/v1/customers?user_id=eq.' + encodeURIComponent(user.id)
              + '&select=contact_name,email,phone,company_name&limit=1', {
          headers: {
            'apikey': SUPABASE_KEY,
            'Authorization': 'Bearer ' + (accessToken || SUPABASE_KEY)
          }
        })
        .then(function(r) { return r.ok ? r.json() : []; })
        .then(function(rows) {
          if (!rows || !rows[0]) return;
          var c = rows[0];
          if (c.contact_name) setInputIfEmpty('name',    c.contact_name);
          if (c.email)        setInputIfEmpty('email',   c.email);
          if (c.phone)        setInputIfEmpty('phone',   c.phone);
          if (c.company_name) setInputIfEmpty('company', c.company_name);
        })
        .catch(function() { /* prefill is best-effort */ });
      }

      // Account opt-in: after the regular submit handler runs and the lead
      // is posted, if the checkbox is checked we trigger a passwordless OTP
      // sign-in. The handle_new_user trigger will link any matching customer
      // by email when this user first signs in.
      var form = document.getElementById('quoteForm');
      if (form) {
        form.addEventListener('submit', function() {
          // Micro-run (1-4 pcs) submits are blocked by the quote min-qty
          // gate below — no quote goes out, so don't fire the account
          // OTP email either. (This listener registers before the gate,
          // so stopImmediatePropagation can't reach it.)
          if (typeof spIsMicroRun === 'function' && spIsMicroRun()) return;
          setTimeout(function() {
            // The customer account area is paused (owner, 2026-12-09): no sign-in link goes out.
            if (window.SP_ACCOUNT_PAUSED !== false) return;
            var optin = document.getElementById('sp-quote-signup-optin');
            if (!optin || !optin.checked) return;
            var emailEl = document.getElementById('email');
            var email = emailEl && emailEl.value && emailEl.value.trim();
            if (!email || !window.SP_QUOTE_AUTH) return;

            window.SP_QUOTE_AUTH.auth.signInWithOtp({
              email: email,
              options: {
                shouldCreateUser: true,
                emailRedirectTo: 'https://www.singhsprint.com/account/'
              }
            }).then(function() {
              // Surface a confirmation inside the success card so the user
              // knows to check their inbox.
              var success = document.getElementById('formSuccess');
              if (!success) return;
              var note = document.createElement('p');
              note.style.cssText = 'margin-top:14px;padding:12px 14px;background:#e8ff3c;border:1px solid #1a1a1a;border-radius:10px;font-size:.92rem;text-align:left';
              note.innerHTML = '<strong>Check your email</strong> - we just sent a sign-in link to <strong>'
                + email.replace(/[<>&"]/g, function(c){return {"<":"&lt;",">":"&gt;","&":"&amp;","\"":"&quot;"}[c];})
                + '</strong>. Click it to access your account and track this quote.';
              success.appendChild(note);
            }).catch(function() { /* OTP failure shouldn't break the quote flow */ });
          }, 100);
        });
      }
    })();

    // ===== QUOTE MIN-QTY GATE (2026-07-03) =====
    // Micro-runs (1-4 pieces) are checkout-only: the customer must use the
    // "Order & Pay Now" Stripe path instead of requesting a quote. Quotes
    // start at QUOTE_MIN_QTY pieces. Qty 0 (nothing picked yet) is NOT
    // gated — "talk pricing first" before choosing sizes stays legit.
    var QUOTE_MIN_QTY = 6;   // 6 printed since 2026-12-09; SP_MIN_PRINTED overrides it

    // Live total across both flows: cart mode sums per-item size grids
    // (authoritative once filled — mirrors updateCartTotal's effectiveUnits)
    // falling back to per-line qty; legacy single-product mode reads the
    // global size-grid total that updateSizeTotal() keeps in #totalQtyInput.
    function spLiveTotalQty() {
      try {
        if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
          var items = SinghsCart.read().items;
          var sizeTotal = 0, qtyTotal = 0;
          items.forEach(function (it) {
            // A sample is not a piece of an order (2026-12-07).
            if (it && it.is_sample === true) return;
            qtyTotal += Number(it.qty) || ((it.roster && it.roster.length) || 0);
            var sizes = (it.sizes && typeof it.sizes === 'object') ? it.sizes : {};
            Object.keys(sizes).forEach(function (k) {
              var n = Number(sizes[k]);
              if (Number.isFinite(n) && n > 0) sizeTotal += n;
            });
          });
          return sizeTotal > 0 ? sizeTotal : qtyTotal;
        }
      } catch (e) {}
      var el = document.getElementById('totalQtyInput');
      return el ? (parseInt(el.value, 10) || 0) : 0;
    }

    // "Under the minimum" — and ZERO is under it. This used to be
    // `q >= 1 && q < 5`, so an untouched quantity sailed straight through:
    // on 2026-10-17 a paid-ad lead on an iPhone submitted a T-shirt quote
    // with no quantity at all and reached the inbox as "? × 1 side". The
    // checkout never accepted it, the quote gate never looked at it.
    //
    // The name is kept because three listeners call it; the meaning is now
    // "the form cannot go out at this quantity". BYO lines are quote-only
    // at any count — they are decoration on garments the customer brings.
    function spIsMicroRun() {
      var gs = document.getElementById('garmentSourceInput');
      if (gs && gs.value === 'BYOG') return false;
      // Cart mode (2026-12-07): the minimum is per PRODUCT across colours
      // (5 printed, 10 embroidered or mixed) and a sample is always fine. A
      // cart of samples alone can go out as a request.
      try {
        if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0 && typeof window.spMinimumProblems === 'function') {
          var _items = SinghsCart.read().items;
          if (window.spMinimumProblems(_items).length) return true;
          var _any = _items.some(function (it) { return it && (it.is_sample === true || (Number(it.qty) || 0) > 0 || (it.roster && it.roster.length)); });
          return !_any;
        }
      } catch (e) {}
      var q = spLiveTotalQty();
      return q < spLegacyMinimum();
    }
    // The single-product (legacy) form has one garment and one method.
    function spLegacyMinimum() {
      var emb = /embroid/i.test(String((state && state.service) || ''));
      return emb ? (window.SP_MIN_EMBROIDERED || 12) : (window.SP_MIN_PRINTED || QUOTE_MIN_QTY);
    }

    // The quantity gate on Continue. True when the step may advance.
    //   • cart mode: the cart carries the quantity; the under-minimum check
    //     on submit covers a short cart.
    //   • legacy mode with the chips on screen and none picked: refuse, say
    //     "how many", and take the customer back to the chips.
    //   • a band picked but no blank converted yet: the band IS the answer —
    //     write it into the size total so the request carries it instead of
    //     a zero.
    //   • 1-4 typed into the sizes: refuse with "add {short} more".
    //   • BYO: quote-only at any count, as everywhere else on this page.
    function spRequireQuantity() {
      try { if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) return true; } catch (e) {}
      var gs = document.getElementById('garmentSourceInput');
      if (gs && gs.value === 'BYOG') return true;
      var host = document.getElementById('qtyBandSection');
      var chipsOpen = !!(host && host.style.display !== 'none' && host.querySelector('.qty-band'));
      if (chipsOpen && !spQtyBand) { spShowQtyBandWarn(); return false; }
      if (spQtyBand && spQtyBand.qty > 0 && spLiveTotalQty() === 0) {
        var tq = document.getElementById('totalQtyInput');
        if (tq) tq.value = String(spQtyBand.qty);
      }
      if (spIsMicroRun()) { spShowQtyBandWarn(); return false; }
      spClearQtyBandWarn();
      // The quantity just became real (a band writes its number above, as the
      // step is left). The quote gate ran last when it was still zero and hid
      // "Get my free quote"; nothing re-ran it, so the guided form reached its
      // last step with only "Order & Pay Now", and with Rush ticked, which
      // hides that one, with no button at all (2026-12-12, a customer DM).
      try { if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate(); } catch (e) {}
      return true;
    }
    // Inline, under the chips — the step-3 warning box sits beside a button
    // that is not on screen yet.
    function spQtyBandWarn() {
      var host = document.getElementById('qtyBandSection');
      var warn = document.getElementById('qtyBandWarn');
      if (!warn) {
        warn = document.createElement('div');
        warn.id = 'qtyBandWarn';
        warn.setAttribute('role', 'alert');
        warn.style.cssText = 'background:#fff9db;border:1px solid #e6c200;border-radius:12px;padding:12px 16px;font-size:.88rem;line-height:1.5;color:#1a1a1a;text-align:left;margin:10px 0 0';
        if (host && host.parentNode) host.parentNode.insertBefore(warn, host.nextSibling);
        else return null;
      }
      return warn;
    }
    function spShowQtyBandWarn() {
      var warn = spQtyBandWarn();
      if (!warn) return;
      warn.innerHTML = spQtyGateMessage();
      warn.style.display = '';
      var host = document.getElementById('qtyBandSection');
      // The chips may be collapsed behind their summary bar after a pick —
      // open them, then go there.
      if (host) { host.classList.remove('sp-collapsed'); try { host.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
    }
    function spClearQtyBandWarn() {
      var warn = document.getElementById('qtyBandWarn');
      if (warn) warn.style.display = 'none';
    }
    // One sentence for both warning boxes, by the size of the gap.
    function spQtyGateMessage() {
      var q = spLiveTotalQty();
      var T = function (k, fb) { return (typeof SP_LANG !== 'undefined' && SP_LANG.t && SP_LANG.t(k)) || fb; };
      // Cart mode: name the product that is short (2026-12-07).
      try {
        if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0 && typeof window.spMinimumProblems === 'function') {
          var _pr = window.spMinimumProblems(SinghsCart.read().items);
          if (_pr.length) {
            var _lang = (typeof SP_LANG !== 'undefined' && SP_LANG.getLang) ? SP_LANG.getLang() : 'en';
            return '<strong>' + T('quote.min.product.title', 'Below the minimum') + '</strong> ' + window.spMinimumMessage(_pr, _lang === 'fr' ? 'fr' : 'en');
          }
        }
      } catch (e) {}
      var QUOTE_MIN_QTY = spLegacyMinimum();
      var short = Math.max(0, QUOTE_MIN_QTY - q);
      return q <= 0
        ? T('quote.order.noqty.alert', '<strong>How many do you need?</strong> Pick a quantity above - orders start at {ordermin} pieces.').replace(/\{ordermin\}/g, QUOTE_MIN_QTY)
        : T('quote.order.minqty.alert', '<strong>Orders start at {ordermin} pieces</strong> and you have {n}. Add {short} more of anything - mixing items is fine.')
            .replace(/\{ordermin\}/g, QUOTE_MIN_QTY).replace(/\{n\}/g, q).replace(/\{short\}/g, short);
    }

    // Show/hide the secondary "Request a quote instead" CTA and swap the
    // note under the Order button. Called from updateSizeTotal(), every
    // cart write, and on boot — so the CTA tracks the live quantity.
    function spRefreshQuoteGate() {
      var micro = spIsMicroRun();
      var btn = document.getElementById('quoteInsteadBtn');
      // A cart of singles only is an order, never a quote (singles.js).
      var allSingles = false;
      try { var _its = SinghsCart.read().items || []; allSingles = _its.length > 0 && _its.every(function (it) { return it && it.is_single === true; }); } catch (e) {}
      if (btn) btn.style.display = (micro || allSingles) ? 'none' : '';

      // A cart holding customer-supplied garments is quote-only (see the
      // checkout guard). Hide the pay CTA rather than letting someone press it
      // and meet an alert — a dead-end button reads as a broken page.
      var hasByo = false;
      try { hasByo = SinghsCart.read().items.some(function (it) { return it.is_byo; }); } catch (e) {}
      var payWrap = document.getElementById('orderPayBtn');
      var divWrap = document.getElementById('quoteCtaDivider');
      // A cart with a sample in it goes through the request checkout only
      // (2026-12-07): no Pay button, and the credit line where they will read
      // it before sending.
      var hasSample = false;
      try { hasSample = SinghsCart.read().items.some(function (it) { return it && it.is_sample === true; }); } catch (e) {}
      spPaintSampleNote(hasSample);
      if (hasByo || hasSample) {
        if (payWrap) payWrap.style.display = 'none';
        if (divWrap) divWrap.style.display = 'none';
        // #quoteOrderNote is the pay button's own sub-line ("Pay securely by
        // card or Affirm and skip the back-and-forth"). Hiding the button but
        // leaving its caption reads as a button that failed to render.
        var payNote = document.getElementById('quoteOrderNote');
        if (payNote) payNote.style.display = 'none';
        var lead = document.getElementById('quoteLeadNote');
        if (lead) lead.style.display = '';
        return;
      }
      if (payWrap) payWrap.style.display = '';
      var payNoteOn = document.getElementById('quoteOrderNote');
      if (payNoteOn) payNoteOn.style.display = '';

      // CTA hierarchy. "Get my free quote" is the primary accent button — the
      // action the lead ads promise and the only one that fires the Meta
      // `Lead` event. Until 2026-10-17 a 1-4 piece run hid it and promoted
      // "Order & Pay Now" instead, while checkout refused the same 1-4 pieces
      // with "add {short} more or request a quote": each button sent the
      // customer to the other and both said no. The order minimum is five on
      // every path now, so under it the hierarchy stays as it is and the
      // submit shows what to do: pick a quantity, or add the missing pieces.
      var leadNote = document.getElementById('quoteLeadNote');
      var divider  = document.getElementById('quoteCtaDivider');
      if (leadNote) leadNote.style.display = '';
      if (divider)  divider.style.display  = '';
      var pay = document.getElementById('orderPayBtn');
      if (pay) {
        pay.classList.remove('btn-accent');
        pay.classList.add('btn-outline');
        pay.style.padding  = '15px 28px';
        pay.style.fontSize = '.98rem';
      }

      // BYO mode owns the CTA copy (no checkout path) — leave its note alone.
      var gsB = document.getElementById('garmentSourceInput');
      if (gsB && gsB.value === 'BYOG') return;
      var note = document.getElementById('quoteOrderNote');
      if (note) {
        var key = micro ? 'quote.order.minqty.note' : 'quote.order.note';
        if (note.getAttribute('data-i18n') !== key) {
          note.setAttribute('data-i18n', key);
          var txt = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
          if (txt) note.innerHTML = txt;
        }
      }
      // Quantity moved back to 5+ — clear any stale blocked-submit warning.
      var warn = document.getElementById('quoteMinQtyWarn');
      if (warn && !micro) warn.remove();
    }

    // The sample credit line, under the request button, EN or FR.
    function spPaintSampleNote(on) {
      var el = document.getElementById('quoteSampleNote');
      if (!on) { if (el) el.style.display = 'none'; return; }
      if (!el) {
        var anchor = document.getElementById('quoteInsteadBtn') || document.getElementById('orderPayBtn');
        if (!anchor || !anchor.parentElement) return;
        el = document.createElement('p');
        el.id = 'quoteSampleNote';
        el.style.cssText = 'margin:10px 0 0;font-size:.86rem;line-height:1.5;color:#1a1a1a;text-align:center';
        anchor.parentElement.insertBefore(el, anchor.nextSibling);
      }
      var lang = (typeof SP_LANG !== 'undefined' && SP_LANG.getLang) ? SP_LANG.getLang() : 'en';
      var head = lang === 'fr' ? 'Demande d\'échantillon.' : 'Sample request.';
      el.innerHTML = '<strong>' + head + '</strong> ' + (typeof window.spSampleCreditLine === 'function' ? window.spSampleCreditLine(lang === 'fr' ? 'fr' : 'en') : '');
      el.style.display = '';
    }

    // Inline warning shown if a micro-run submit still gets through
    // (Enter key in a text field triggers implicit form submission even
    // with the quote button hidden).
    function spShowMinQtyWarn() {
      var anchor = document.getElementById('orderPayBtn');
      var warn = document.getElementById('quoteMinQtyWarn');
      if (!warn) {
        warn = document.createElement('div');
        warn.id = 'quoteMinQtyWarn';
        warn.style.cssText = 'background:#fff9db;border:1px solid #e6c200;border-radius:12px;padding:12px 16px;font-size:.88rem;line-height:1.5;color:#1a1a1a;text-align:left';
        if (anchor && anchor.parentElement) {
          anchor.parentElement.insertBefore(warn, anchor);
        } else {
          var form = document.getElementById('quoteForm');
          if (form) form.appendChild(warn);
        }
      }
      // Two different gaps. No quantity at all means the customer never got
      // to the question; 1-4 means they answered it and the answer is short.
      var q = spLiveTotalQty();
      warn.innerHTML = spQtyGateMessage();
      // With no quantity the fix is up at the quantity chips, not down at the
      // button: take them there.
      var target = q <= 0 ? (document.getElementById('qtyBandSection') || anchor) : anchor;
      if (target) { try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
    }

    // Registered BEFORE the analytics/CRM submit listener below and the
    // structured-POST handler further down — listeners on the same element
    // fire in registration order, so stopImmediatePropagation() here
    // prevents a micro-run quote request from reaching pushLeadToCRM,
    // spTrack, the /api/inbound POST, and the Web3Forms fallback.
    document.getElementById('quoteForm').addEventListener('submit', function(e) {
      if (this.dataset.spUploadCleared === '1') return; // native fallback pass
      if (!spIsMicroRun()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      spRefreshQuoteGate();
      spShowMinQtyWarn();
    });

    // 2026-12-11 - a name and ONE way to reach them is enough for a quote:
    // an email or a phone number (owner). Before this, email and phone were
    // both required (phone since 2026-09-20). The `required` attributes come
    // off both fields here, so the browser no longer stops an empty one, and
    // this listener holds the line instead: a request with neither a usable
    // email nor a usable phone never reaches the CRM. Registered ahead of the
    // FORM SUBMIT listener below so stopImmediatePropagation() works.
    // Checkout (handlePayment) still asks for both: the receipt goes by email.
    function spEmailOk(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || '').trim()); }
    function spContactHint(bad) {
      var h = document.getElementById('spContactEither');
      if (!h) {
        var ph = document.getElementById('phone');
        var row = ph && ph.closest ? ph.closest('.form-row') : null;
        if (!row || !row.parentNode) return;
        h = document.createElement('p');
        h.id = 'spContactEither';
        h.className = 'sp-contact-either';
        h.setAttribute('data-i18n', 'quote.contact.either');
        h.textContent = spByoT('quote.contact.either', 'Email or phone - one is enough.');
        row.appendChild(h);   // inside the row, so nothing can come between it and the two fields
      }
      // Owner, 2026-12-13: no idle hint under the fields. The line only
      // appears when neither was given, as the error.
      h.hidden = !bad;
      h.classList.toggle('is-bad', !!bad);
      if (bad) h.setAttribute('role', 'alert'); else h.removeAttribute('role');
      h.textContent = bad
        ? spByoT('quote.contact.either.bad', 'Add an email or a phone number so we can send your quote.')
        : spByoT('quote.contact.either', 'Email or phone - one is enough.');
    }
    (function spContactEitherSetup() {
      var em = document.getElementById('email'), ph = document.getElementById('phone');
      if (!em || !ph) return;
      em.required = false; em.removeAttribute('required');
      ph.required = false; ph.removeAttribute('required');
      spContactHint(false);
      [em, ph].forEach(function (el) { el.addEventListener('input', function () {
        if (spEmailOk(em.value) || spPhoneOk(ph.value)) spContactHint(false);
      }); });
    })();
    document.getElementById('quoteForm').addEventListener('submit', function (e) {
      if (this.dataset.spUploadCleared === '1') return; // native fallback pass
      var phEl = document.getElementById('phone');
      var emEl = document.getElementById('email');
      if (!phEl || !emEl) return;
      if (spEmailOk(emEl.value) || spPhoneOk(phEl.value)) { spContactHint(false); return; }
      e.preventDefault();
      e.stopImmediatePropagation();
      spContactHint(true);
      try { if (typeof goToStep === 'function' && !document.body.classList.contains('sp-onepage')) goToStep(3); } catch (e2) {}
      var first = String(emEl.value || '').trim() && !String(phEl.value || '').trim() ? emEl : phEl;
      try { first.focus(); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e2) {}
    });

    // ===== FORM SUBMIT =====
    document.getElementById('quoteForm').addEventListener('submit', function(e) {
      e.preventDefault();
      var form = this;

      // Use the actual calculated price (not a guess) — fall back to qty*25 if pricing isn't ready
      var totalQty = parseInt(document.getElementById('totalQtyInput').value) || 0;
      var product = document.getElementById('productInput').value || '';
      var service = document.getElementById('serviceInput').value || '';
      var perUnit = (typeof getPricePerUnit === 'function') ? getPricePerUnit() : null;
      var estValue = (perUnit && totalQty) ? Math.round(perUnit * totalQty) : (totalQty * 25);

      // Collect UTM-source breadcrumbs into the CRM notes
      var utmSummary = '';
      ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'].forEach(function(k) {
        var inp = form.querySelector('input[name="' + k + '"]');
        if (inp && inp.value) utmSummary += ' [' + k + '=' + inp.value + ']';
      });

      pushLeadToCRM({
        contact_name: document.getElementById('name').value,
        company_name: document.getElementById('company').value || '',
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value || '',
        source: 'website',
        status: 'new',
        estimated_value: estValue,
        notes: 'Quote request: ' + product + ' / ' + service + ' / Qty: ' + totalQty + ' / ' + (document.getElementById('details').value || '') + spByoNotesSummary() + utmSummary
      });

      // Funnel-tracker submit event — richer than the auto-fired
      // `form_submit` from components.js because we attach the
      // estimated value, qty and product. This is internal funnel
      // analytics and stays on submit-attempt so we can measure the
      // attempt→success ratio.
      if (window.spTrack) window.spTrack('quote_submit', {
        product: product || null,
        service: service || null,
        total_qty: totalQty,
        estimated_value: estValue,
        currency: 'CAD',
        has_company: !!document.getElementById('company').value
      });

      // Stash the conversion payload so showSuccess() can fire the
      // Meta Pixel + Google Ads conversion AFTER the CRM ingest path
      // confirms a real submission. This replaces the previous
      // approach (firing on every submit-attempt) which was double-
      // counting failed/spam/test submissions and giving Meta a
      // garbage signal to optimize against. See slice 78 (May 2026).
      window.__sp_pendingConversion = {
        product: product,
        service: service,
        estValue: estValue,
        totalQty: totalQty
      };

      // Web3Forms submission used to live here. As of slice 77 (May 2026)
      // the Web3Forms POST is owned exclusively by the per-side upload
      // handler further down — it calls form.submit() (native multipart
      // POST to the form's action) only as a fallback when /api/inbound
      // returns non-2xx, errors out, or stalls past the bailout window.
      //
      // We kept this legacy listener for: pushLeadToCRM (Supabase leads
      // table) and spTrack (internal funnel). Those genuinely should
      // fire on every submit attempt. Meta Pixel Lead + Google Ads
      // conversion moved to showSuccess() (slice 78) so they only fire
      // after the CRM confirms a real submission.
      //
      // showSuccess() is no longer called here — the per-side handler
      // calls it on the CRM 2xx path; the Web3Forms fallback in
      // finishAndSubmit() navigates away to Web3Forms's response page
      // (this is the only flow where Web3Forms's "marked as spam"
      // screen could still appear, exactly when we want a fallback
      // signal that the primary path failed).
    });

    function showSuccess() {
      // The tote went with this request: its code is used, so a later order
      // does not pick it up again (and get refused as a repeat customer).
      try { localStorage.removeItem('sp_tote_claim'); } catch (e) {}
      document.getElementById('quoteForm').style.display = 'none';
      document.querySelector('.steps-bar').style.display = 'none';
      document.getElementById('formSuccess').style.display = 'block';
      // The page is done: the total card stops offering Pay now / Get my
      // quote, the fixed bar on phones goes, and the page title says so.
      try {
        document.body.classList.add('sp-sent');
        var _h1 = document.querySelector('.page-header h1'); if (_h1) _h1.style.display = 'none';
        var _hp = document.querySelector('.page-header p'); if (_hp) _hp.style.display = 'none';
        window.scrollTo(0, 0);
      } catch (e) {}
      // No email given (phone only, allowed since 2026-12-11): the quote
      // cannot be promised "by email".
      try {
        var _emS = (document.getElementById('email') || {}).value;
        var _pS = document.querySelector('#formSuccess p');
        if (_pS && !spEmailOk(_emS)) {
          _pS.setAttribute('data-i18n', 'quote.success.p.phone');
          _pS.textContent = spByoT('quote.success.p.phone', "We'll text or call you with your quote within an hour during business hours (9am-6pm).");
        }
      } catch (e) {}
      // This cart has reached the shop: it must not come back in a new tab
      // (components.js SP_CART_KEEP).
      try { if (typeof window.spCartSent === 'function') window.spCartSent(); } catch (e) {}

      // Fire conversion pixels ONLY on confirmed success (CRM 2xx).
      // Moved here from the submit-attempt listener (slice 78, May 2026)
      // so failed/spam/test submissions don't pollute the ad-platform
      // optimization signal. Payload was stashed by the submit handler.
      var trk = window.__sp_pendingConversion || {};
      // Clear immediately to defend against accidental re-render double-fires
      window.__sp_pendingConversion = null;

      var inboundId = window.__sp_inboundId || null;
      window.__sp_inboundId = null;

      // Spam guard: the OS answered spam === true — success panel already
      // rendered above (never tip off a bot), but NO conversion events.
      if (window.__sp_suppressConversion) { window.__sp_suppressConversion = false; return; }

      // Meta Lead (Pixel + server, one event id) and the Google Ads
      // conversion (transaction_id = the OS request id) both go through
      // SP_LEAD in components.js, the one helper every lead form uses.
      // Hashed email/phone go to Meta only when the visitor accepted cookies.
      try {
        if (window.SP_LEAD) {
          window.SP_LEAD.fire({
            inboundId: inboundId,
            value: trk.estValue || 0,
            contentName: trk.product || 'Quote Request',
            contentCategory: trk.service || 'Print',
            numItems: trk.totalQty || 0,
            form: 'quote',
            user: {
              email: ((document.getElementById('email') || {}).value || '').trim(),
              phone: ((document.getElementById('phone') || {}).value || '').trim(),
              name:  ((document.getElementById('name') || {}).value || '').trim()
            }
          });
        }
      } catch (err) { /* tracking should never break the success state */ }
    }

    // ===== PRICING CALCULATOR =====
    var pricingMode = 'b2c'; // b2c or b2b

    // B2B pricing — from the actual pricing sheet (Gildan-quality blanks, includes printing)
    // Columns: single (1-color front), multi (multi-color front), fullprint (front+back), wrap (full wrap)
    var b2bPricing = {
      tshirt: {
        dtg: {name: 'T-Shirt', tiers: [
          {min: 5, max: 9, single: 18.95, multi: 22.95, fullprint: 26.95, wrap: 29.95},
          {min: 10, max: 24, single: 16.95, multi: 20.95, fullprint: 23.95, wrap: 26.95},
          {min: 25, max: 49, single: 14.95, multi: 17.95, fullprint: 21.95, wrap: 23.95},
          {min: 50, max: 99, single: 13.95, multi: 16.95, fullprint: 19.95, wrap: 21.95},
          {min: 100, max: 249, single: 11.95, multi: 14.95, fullprint: 17.95, wrap: 18.95},
          {min: 250, max: Infinity, single: 9.95, multi: 12.95, fullprint: 14.95, wrap: 15.95}
        ]},
        dtf: {name: 'T-Shirt', tiers: [
          {min: 5, max: 9, single: 18.95, multi: 22.95, fullprint: 26.95, wrap: 29.95},
          {min: 10, max: 24, single: 16.95, multi: 20.95, fullprint: 23.95, wrap: 26.95},
          {min: 25, max: 49, single: 14.95, multi: 17.95, fullprint: 21.95, wrap: 23.95},
          {min: 50, max: 99, single: 13.95, multi: 16.95, fullprint: 19.95, wrap: 21.95},
          {min: 100, max: 249, single: 11.95, multi: 14.95, fullprint: 17.95, wrap: 18.95},
          {min: 250, max: Infinity, single: 9.95, multi: 12.95, fullprint: 14.95, wrap: 15.95}
        ]}
      },
      hoodie: {
        dtg: {name: 'Hoodie', tiers: [
          {min: 5, max: 9, single: 37.95, multi: 41.95, fullprint: 45.95, wrap: 49.95},
          {min: 10, max: 24, single: 33.95, multi: 37.95, fullprint: 40.95, wrap: 44.95},
          {min: 25, max: 49, single: 29.95, multi: 33.95, fullprint: 36.95, wrap: 39.95},
          {min: 50, max: 99, single: 27.95, multi: 30.95, fullprint: 33.95, wrap: 36.95},
          {min: 100, max: 199, single: 26.95, multi: 28.95, fullprint: 31.95, wrap: 34.95},
          {min: 200, max: Infinity, single: 24.95, multi: 26.95, fullprint: 29.95, wrap: 31.95}
        ]},
        dtf: {name: 'Hoodie', tiers: [
          {min: 5, max: 9, single: 37.95, multi: 41.95, fullprint: 45.95, wrap: 49.95},
          {min: 10, max: 24, single: 33.95, multi: 37.95, fullprint: 40.95, wrap: 44.95},
          {min: 25, max: 49, single: 29.95, multi: 33.95, fullprint: 36.95, wrap: 39.95},
          {min: 50, max: 99, single: 27.95, multi: 30.95, fullprint: 33.95, wrap: 36.95},
          {min: 100, max: 199, single: 26.95, multi: 28.95, fullprint: 31.95, wrap: 34.95},
          {min: 200, max: Infinity, single: 24.95, multi: 26.95, fullprint: 29.95, wrap: 31.95}
        ]}
      },
      hat: {
        embroidery: {name: 'Cap/Hat', maxLocations: 1, tiers: [
          {min: 5, max: 9, single: 32.95, multi: 32.95, fullprint: 32.95, wrap: 32.95},
          {min: 10, max: 24, single: 29.95, multi: 29.95, fullprint: 29.95, wrap: 29.95},
          {min: 25, max: 49, single: 24.95, multi: 24.95, fullprint: 24.95, wrap: 24.95},
          {min: 50, max: 99, single: 21.95, multi: 21.95, fullprint: 21.95, wrap: 21.95},
          {min: 100, max: 199, single: 19.95, multi: 19.95, fullprint: 19.95, wrap: 19.95},
          {min: 200, max: Infinity, single: 15.95, multi: 15.95, fullprint: 15.95, wrap: 15.95}
        ]},
        dtg: {name: 'Cap/Hat', maxLocations: 1, tiers: [
          {min: 5, max: 9, single: 32.95, multi: 32.95, fullprint: 32.95, wrap: 32.95},
          {min: 10, max: 24, single: 29.95, multi: 29.95, fullprint: 29.95, wrap: 29.95},
          {min: 25, max: 49, single: 24.95, multi: 24.95, fullprint: 24.95, wrap: 24.95},
          {min: 50, max: 99, single: 21.95, multi: 21.95, fullprint: 21.95, wrap: 21.95},
          {min: 100, max: 199, single: 19.95, multi: 19.95, fullprint: 19.95, wrap: 19.95},
          {min: 200, max: Infinity, single: 15.95, multi: 15.95, fullprint: 15.95, wrap: 15.95}
        ]}
      },
      longsleeve: {
        dtg: {name: 'Long Sleeve', tiers: [
          {min: 5, max: 9, single: 24.95, multi: 28.95, fullprint: 32.95, wrap: 36.95},
          {min: 10, max: 24, single: 21.95, multi: 25.95, fullprint: 29.95, wrap: 32.95},
          {min: 25, max: 49, single: 19.95, multi: 22.95, fullprint: 25.95, wrap: 29.95},
          {min: 50, max: 99, single: 18.95, multi: 21.95, fullprint: 24.95, wrap: 27.95},
          {min: 100, max: 199, single: 15.95, multi: 18.95, fullprint: 20.95, wrap: 23.95},
          {min: 200, max: Infinity, single: 13.95, multi: 15.95, fullprint: 17.95, wrap: 19.95}
        ]},
        dtf: {name: 'Long Sleeve', tiers: [
          {min: 5, max: 9, single: 24.95, multi: 28.95, fullprint: 32.95, wrap: 36.95},
          {min: 10, max: 24, single: 21.95, multi: 25.95, fullprint: 29.95, wrap: 32.95},
          {min: 25, max: 49, single: 19.95, multi: 22.95, fullprint: 25.95, wrap: 29.95},
          {min: 50, max: 99, single: 18.95, multi: 21.95, fullprint: 24.95, wrap: 27.95},
          {min: 100, max: 199, single: 15.95, multi: 18.95, fullprint: 20.95, wrap: 23.95},
          {min: 200, max: Infinity, single: 13.95, multi: 15.95, fullprint: 17.95, wrap: 19.95}
        ]}
      },
      hivis: {
        dtg: {name: 'Hi-Vis Vest', tiers: [
          {min: 5, max: 9, single: 25.95, multi: 29.95, fullprint: 33.95, wrap: 37.95},
          {min: 10, max: 24, single: 22.95, multi: 26.95, fullprint: 30.95, wrap: 33.95},
          {min: 25, max: 49, single: 20.95, multi: 23.95, fullprint: 26.95, wrap: 30.95},
          {min: 50, max: 99, single: 19.95, multi: 22.95, fullprint: 25.95, wrap: 28.95},
          {min: 100, max: 199, single: 16.95, multi: 19.95, fullprint: 21.95, wrap: 24.95},
          {min: 200, max: Infinity, single: 14.95, multi: 16.95, fullprint: 18.95, wrap: 20.95}
        ]},
        dtf: {name: 'Hi-Vis Vest', tiers: [
          {min: 5, max: 9, single: 25.95, multi: 29.95, fullprint: 33.95, wrap: 37.95},
          {min: 10, max: 24, single: 22.95, multi: 26.95, fullprint: 30.95, wrap: 33.95},
          {min: 25, max: 49, single: 20.95, multi: 23.95, fullprint: 26.95, wrap: 30.95},
          {min: 50, max: 99, single: 19.95, multi: 22.95, fullprint: 25.95, wrap: 28.95},
          {min: 100, max: 199, single: 16.95, multi: 19.95, fullprint: 21.95, wrap: 24.95},
          {min: 200, max: Infinity, single: 14.95, multi: 16.95, fullprint: 18.95, wrap: 20.95}
        ]}
      },
      crewneck: {
        dtg: {name: 'Crewneck', tiers: [
          {min: 5, max: 9, single: 33.95, multi: 35.95, fullprint: 37.95, wrap: 39.95},
          {min: 10, max: 24, single: 29.95, multi: 31.95, fullprint: 33.95, wrap: 35.95},
          {min: 25, max: 49, single: 27.95, multi: 29.95, fullprint: 31.95, wrap: 33.95},
          {min: 50, max: 99, single: 25.95, multi: 27.95, fullprint: 29.95, wrap: 31.95},
          {min: 100, max: 199, single: 24.95, multi: 26.95, fullprint: 28.95, wrap: 30.95},
          {min: 200, max: Infinity, single: 21.95, multi: 23.95, fullprint: 25.95, wrap: 27.95}
        ]},
        dtf: {name: 'Crewneck', tiers: [
          {min: 5, max: 9, single: 33.95, multi: 35.95, fullprint: 37.95, wrap: 39.95},
          {min: 10, max: 24, single: 29.95, multi: 31.95, fullprint: 33.95, wrap: 35.95},
          {min: 25, max: 49, single: 27.95, multi: 29.95, fullprint: 31.95, wrap: 33.95},
          {min: 50, max: 99, single: 25.95, multi: 27.95, fullprint: 29.95, wrap: 31.95},
          {min: 100, max: 199, single: 24.95, multi: 26.95, fullprint: 28.95, wrap: 30.95},
          {min: 200, max: Infinity, single: 21.95, multi: 23.95, fullprint: 25.95, wrap: 27.95}
        ]}
      },
      polo: {
        dtg: {name: 'Polo', tiers: [
          {min: 5, max: 9, single: 24.95, multi: 26.95, fullprint: 28.95, wrap: 30.95},
          {min: 10, max: 24, single: 22.95, multi: 24.95, fullprint: 26.95, wrap: 28.95},
          {min: 25, max: 49, single: 19.95, multi: 21.95, fullprint: 23.95, wrap: 25.95},
          {min: 50, max: 99, single: 18.95, multi: 20.95, fullprint: 22.95, wrap: 24.95},
          {min: 100, max: 199, single: 16.95, multi: 18.95, fullprint: 20.95, wrap: 22.95},
          {min: 200, max: Infinity, single: 14.95, multi: 16.95, fullprint: 18.95, wrap: 20.95}
        ]},
        dtf: {name: 'Polo', tiers: [
          {min: 5, max: 9, single: 24.95, multi: 26.95, fullprint: 28.95, wrap: 30.95},
          {min: 10, max: 24, single: 22.95, multi: 24.95, fullprint: 26.95, wrap: 28.95},
          {min: 25, max: 49, single: 19.95, multi: 21.95, fullprint: 23.95, wrap: 25.95},
          {min: 50, max: 99, single: 18.95, multi: 20.95, fullprint: 22.95, wrap: 24.95},
          {min: 100, max: 199, single: 16.95, multi: 18.95, fullprint: 20.95, wrap: 22.95},
          {min: 200, max: Infinity, single: 14.95, multi: 16.95, fullprint: 18.95, wrap: 20.95}
        ]}
      },
      joggers: {
        dtg: {name: 'Joggers', tiers: [
          {min: 5, max: 9, single: 33.95, multi: 35.95, fullprint: 37.95, wrap: 39.95},
          {min: 10, max: 24, single: 29.95, multi: 31.95, fullprint: 33.95, wrap: 35.95},
          {min: 25, max: 49, single: 27.95, multi: 29.95, fullprint: 31.95, wrap: 33.95},
          {min: 50, max: 99, single: 25.95, multi: 27.95, fullprint: 29.95, wrap: 31.95},
          {min: 100, max: 199, single: 24.95, multi: 26.95, fullprint: 28.95, wrap: 30.95},
          {min: 200, max: Infinity, single: 22.95, multi: 24.95, fullprint: 26.95, wrap: 28.95}
        ]},
        dtf: {name: 'Joggers', tiers: [
          {min: 5, max: 9, single: 33.95, multi: 35.95, fullprint: 37.95, wrap: 39.95},
          {min: 10, max: 24, single: 29.95, multi: 31.95, fullprint: 33.95, wrap: 35.95},
          {min: 25, max: 49, single: 27.95, multi: 29.95, fullprint: 31.95, wrap: 33.95},
          {min: 50, max: 99, single: 25.95, multi: 27.95, fullprint: 29.95, wrap: 31.95},
          {min: 100, max: 199, single: 24.95, multi: 26.95, fullprint: 28.95, wrap: 30.95},
          {min: 200, max: Infinity, single: 22.95, multi: 24.95, fullprint: 26.95, wrap: 28.95}
        ]}
      },
      tote: {
        dtg: {name: 'Tote Bag', maxLocations: 2, tiers: [
          {min: 5, max: 9, single: 16.95, multi: 18.95},
          {min: 10, max: 24, single: 14.95, multi: 16.95},
          {min: 25, max: 49, single: 12.95, multi: 14.95},
          {min: 50, max: 99, single: 11.95, multi: 13.95},
          {min: 100, max: 199, single: 9.95, multi: 11.95},
          {min: 200, max: Infinity, single: 7.95, multi: 9.95}
        ]},
        dtf: {name: 'Tote Bag', maxLocations: 2, tiers: [
          {min: 5, max: 9, single: 16.95, multi: 18.95},
          {min: 10, max: 24, single: 14.95, multi: 16.95},
          {min: 25, max: 49, single: 12.95, multi: 14.95},
          {min: 50, max: 99, single: 11.95, multi: 13.95},
          {min: 100, max: 199, single: 9.95, multi: 11.95},
          {min: 200, max: Infinity, single: 7.95, multi: 9.95}
        ]}
      }
    };

    // B2C retail pricing — flat rate for small orders under 10 (no volume tiers)
    // Market research: Canadian local shops charge $18.99-$24.95/tee for single orders
    // Priced competitively above B2B 5-9 tier, below big-box retail
    var b2cPricing = {
      tshirt: { dtg: {single: 22.95, multi: 24.95, fullprint: 27.95, wrap: 29.95}, dtf: {single: 22.95, multi: 24.95, fullprint: 27.95, wrap: 29.95} },
      hoodie: { dtg: {single: 44.95, multi: 47.95, fullprint: 49.95, wrap: 52.95}, dtf: {single: 44.95, multi: 47.95, fullprint: 49.95, wrap: 52.95} },
      hat: { embroidery: {single: 27.95, multi: 29.95, fullprint: 32.95, wrap: 34.95}, dtg: {single: 27.95, multi: 29.95, fullprint: 32.95, wrap: 34.95} },
      crewneck: { dtg: {single: 39.95, multi: 42.95, fullprint: 44.95, wrap: 47.95}, dtf: {single: 39.95, multi: 42.95, fullprint: 44.95, wrap: 47.95} },
      polo: { dtg: {single: 29.95, multi: 32.95, fullprint: 34.95, wrap: 37.95}, dtf: {single: 29.95, multi: 32.95, fullprint: 34.95, wrap: 37.95} },
      longsleeve: { dtg: {single: 29.95, multi: 32.95, fullprint: 34.95, wrap: 37.95}, dtf: {single: 29.95, multi: 32.95, fullprint: 34.95, wrap: 37.95} },
      joggers: { dtg: {single: 39.95, multi: 42.95, fullprint: 44.95, wrap: 47.95}, dtf: {single: 39.95, multi: 42.95, fullprint: 44.95, wrap: 47.95} },
      tote: { dtg: {single: 19.95, multi: 22.95}, dtf: {single: 19.95, multi: 22.95} }
    };

    function getPlacementType() {
      // Based on number of print locations selected
      // Totes/hats max at 2 sides (multi)
      var maxLocs = (state.garment === 'tote' || state.garment === 'hat') ? 2 : 4;
      var count = Math.min(printCount, maxLocs);
      if (count >= 4) return 'wrap';
      if (count >= 3) return 'fullprint';
      if (count >= 2) return 'multi';
      return 'single';
    }

    // CRM-sourced "starting at" price for the selected garment CATEGORY when
    // no specific blank has been picked. Calls /api/pricing?category=… which
    // returns the published base price from pricing_configs — the same number
    // the catalog's "From $X" floor uses — so the no-blank estimate matches the
    // CRM instead of the old hardcoded b2bPricing/b2cPricing tables. cb gets the
    // per-unit number, or null on any failure (callers fall back to the table).
    var _startingPriceCache = {};
    function fetchCategoryStartingPrice(cb, qtyOverride) {
      var garment = state.garment;
      var qty = qtyOverride || (parseInt(document.getElementById('sizeTotal').textContent, 10) || 0);
      var sides = parseInt(document.getElementById('printCountInput').value, 10) || 1;
      var method = spEngineMeth(state.service);
      if (!garment || qty < 1) { cb(null); return; }
      var key = garment + '|' + qty + '|' + sides + '|' + method;
      if (_startingPriceCache[key] != null) { cb(_startingPriceCache[key]); return; }
      fetch(PRICING_API_FOR_QUOTE +
        '?category=' + encodeURIComponent(garment) +
        '&qty=' + qty + '&sides=' + sides +
        '&decoration_method=' + encodeURIComponent(method)
      ).then(function (r) { return r.ok ? r.json() : null; })
       .then(function (d) {
         var unit = (d && typeof d.unit_price === 'number') ? d.unit_price : null;
         if (unit != null) _startingPriceCache[key] = unit;
         cb(unit);
       }).catch(function () { cb(null); });
    }

    // ── Last-known-good price table, generated from the live engine ─────────
    //
    // b2bPricing / b2cPricing below are a hardcoded ladder that this function
    // reads whenever the live call has not answered — which includes every
    // first paint and every network blip. Measured against production, 11 of 12
    // sampled points matched the engine to the cent, so serving it is the right
    // call: refusing to show a price would cost far more than a $0.17 average
    // drift. The problem is that a literal can only drift, and nothing reports
    // when it has. Hoodies at 200-249 were quoting $24.95 against the engine's
    // $26.95 for exactly that reason.
    //
    // So we keep the behaviour and change the source: fetch the same ladder
    // from the CRM, cache it, and prefer it over the literal. The fallback then
    // self-heals on every price change instead of waiting for someone to notice.
    // The literal remains as the last resort for a first-ever visit with the
    // CRM unreachable.
    var SP_TABLE_KEY = 'spPriceTable_v1';
    var SP_TABLE_TTL = 24 * 60 * 60 * 1000;   // refresh daily; stale still used
    var _spLiveTable = null;

    (function loadPriceTable() {
      try {
        var raw = localStorage.getItem(SP_TABLE_KEY);
        if (raw) {
          var cached = JSON.parse(raw);
          // Stale is still better than the literal — use it now, refresh below.
          if (cached && cached.table) _spLiveTable = cached.table;
          if (cached && cached.fetched_at && (Date.now() - cached.fetched_at) < SP_TABLE_TTL) return;
        }
      } catch (e) { /* private mode / corrupt entry - fall through and refetch */ }

      fetch('https://singhsprint-crm.vercel.app/api/v1/price-table')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.table) return;
          _spLiveTable = j.table;
          try {
            localStorage.setItem(SP_TABLE_KEY, JSON.stringify({
              table: j.table, version: j.version, fetched_at: Date.now()
            }));
          } catch (e) { /* quota - in-memory copy still applies this session */ }
        })
        .catch(function () { /* keep whatever we already had */ });
    })();

    // Resolve a garment+method ladder, preferring the generated table.
    function spLadderFor(product, service) {
      var method = String(service || '').toLowerCase();
      if (_spLiveTable && _spLiveTable[product]) {
        var byMethod = _spLiveTable[product];
        var hit = byMethod[method] || byMethod.dtf || byMethod.dtg || byMethod.embroidery;
        if (hit && hit.tiers && hit.tiers.length) return hit;
      }
      return null;
    }

    function getPricePerUnit() {
      var product = state.garment;
      var service = state.service;
      var qty = parseInt(document.getElementById('sizeTotal').textContent) || 0;

      if (!product || !service || qty === 0) return null;

      var placementType = getPlacementType();

      var basePrice;
      if (pricingMode === 'b2c') {
        // B2C: flat retail price, no volume tiers
        var b2c = b2cPricing[product];
        if (!b2c) return null;
        var svcData = b2c[service.toLowerCase()];
        if (!svcData) svcData = b2c['dtg'] || b2c['embroidery']; // fallback
        if (!svcData) return null;
        basePrice = svcData[placementType] || svcData['single'];
      } else {
        // B2B: volume-tiered pricing from pricing sheet
        // Generated table first; the literal is the last resort.
        var pricingInfo = spLadderFor(product, service);
        if (!pricingInfo) {
          var b2b = b2bPricing[product];
          if (!b2b) return null;
          pricingInfo = b2b[service.toLowerCase()];
          if (!pricingInfo) pricingInfo = b2b['dtg'] || b2b['embroidery']; // fallback
        }
        if (!pricingInfo) return null;
        var tiers = pricingInfo.tiers;
        // The generated table uses max:null for the open-ended top band, where
        // the literal used Infinity. Treat both as unbounded.
        var tier = tiers.find(function(t) {
          var hi = (t.max === null || t.max === undefined) ? Infinity : t.max;
          return qty >= t.min && qty <= hi;
        });
        if (!tier) tier = tiers[0]; // fallback to smallest tier
        basePrice = tier[placementType] || tier['single'];
      }

      return basePrice;
    }

    // Renders the price section + payment section using a unit price and
    // qty. Shared by the live-API and legacy-table code paths in
    // calculatePrice(). The "isLive" badge is added when the number came
    // from the engine (so the customer knows it's a real quote-quality
    // estimate, not a generic placeholder).
    function renderPriceDisplay(qty, perUnit, isLive, startingAt) {
      // Update the live-price strip that's always visible across steps.
      updateLivePriceStrip(qty, perUnit, isLive, startingAt);

      if (!qty || !perUnit) {
        document.getElementById('priceSection').style.display = 'none';
        document.getElementById('paymentSection').style.display = 'none';
        return;
      }
      // Layer in the XXL+ surcharge (each 2XL/3XL/4XL/5XL unit adds $3) — see
      // computeSizeSurcharge() + the matching SIZE_SURCHARGE_CAD constant.
      var sur = computeSizeSurcharge();
      var total = (perUnit * qty) + sur.surchargeTotal;
      document.getElementById('priceSection').style.display = 'block';
      document.getElementById('paymentSection').style.display = 'block';
      var liveTag = isLive
        ? '<span style="font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 8px;border-radius:50px;background:#e8ff3c;color:#1a1a1a;margin-left:6px;vertical-align:middle">live</span>'
        : (startingAt
          ? '<span style="font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 8px;border-radius:50px;background:#1a1a1a;color:#e8ff3c;margin-left:6px;vertical-align:middle">starting at</span>'
          : '');
      // When showing a category "starting at" price (no blank chosen yet), the
      // per-unit row reads "Starting at" so the customer knows it's a floor.
      var unitLabel = startingAt ? 'Starting at' : 'Per unit';
      var surRow = sur.surchargeTotal > 0
        ? '<div class="price-row"><span>2XL+ surcharge (' + sur.count + ' pc × $3):</span><span>$' + sur.surchargeTotal.toFixed(2) + '</span></div>'
        : '';
      var breakdown = document.getElementById('priceBreakdown');
      breakdown.innerHTML =
        '<div class="price-row"><span>' + unitLabel + ' ' + liveTag + ':</span><span>$' + perUnit.toFixed(2) + '</span></div>' +
        '<div class="price-row"><span>Quantity:</span><span>' + qty + ' units</span></div>' +
        surRow;
      document.getElementById('priceTotal').textContent = '$' + total.toFixed(2);
    }

    // Top-of-form live price strip — visible whenever a catalog product is
    // picked. Updates with sides on Step 1 and qty on Step 2.
    // opts (2026-11-15): { pick: true } = no quantity picked yet, so no number at
    // all ("Pick a quantity"); { band: '25–49' } = a quantity tier is picked and
    // perUnit is THAT tier's price. Before this the strip showed "$9.95/unit ·
    // starting at 200+ units" from the first tap and kept showing it after
    // someone picked 25–49, until a blank was chosen.
    function updateLivePriceStrip(qty, perUnit, isLive, startingAt, basisQty, opts) {
      var strip = document.getElementById('livePriceStrip');
      if (!strip) return;
      opts = opts || {};
      if (!catalogPick) {
        // Defensive: in cart mode the strip is owned by updateCartTotal,
        // so don't hide it just because there's no single catalogPick.
        var cartHasItems = (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0);
        if (cartHasItems) { updateCartTotal(); return; }
        // No blank picked: if we have a category "starting at" price (the
        // customer chose a garment type), keep the strip visible and fall
        // through to render it; otherwise hide it as before.
        if (!(startingAt && perUnit > 0) && !(opts.pick && state.garment)) { strip.style.display = 'none'; return; }
      }
      strip.style.display = 'block';
      // Make sure the "/unit" suffix is visible — cart mode hides it.
      // Also reset the label to "/unit" in case we just came from BYO
      // mode (which sets it to "/garment").
      var suf = document.getElementById('livePriceUnitSuffix');
      if (suf) { suf.style.display = ''; suf.textContent = '/unit'; }
      var sides = parseInt(document.getElementById('printCountInput').value) || 1;
      document.getElementById('livePriceUnit').textContent = (perUnit && perUnit > 0) ? ('$' + perUnit.toFixed(2)) : '$ - ';
      // Bilingual strip fragments — FR mirror shares this JS, so the label
      // pieces come from lang.js (EN fallbacks keep the strip alive if a
      // key is ever missing).
      var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      var wordUnits    = _t('quote.strip.units')      || 'units';
      var wordSide     = (sides > 1 ? (_t('quote.strip.sides') || 'sides') : (_t('quote.strip.side') || 'side'));
      var wordStarting = _t('quote.strip.startingat') || 'starting at';
      var wordEnter    = _t('quote.strip.enterbelow') || 'enter sizes below';
      var wordEst      = _t('quote.strip.est')        || 'est.';
      // Qty basis (2026-07-26). The pre-qty estimate is fetched at a bulk
      // tier (200 pcs) but was labelled only "starting at", so the first
      // number a visitor saw was one almost none of them would land on --
      // they'd enter 25 pieces and watch $11.95 jump to $14.95. Naming the
      // quantity the price belongs to removes the false anchor.
      var wordBasis = (basisQty && basisQty > 0) ? (' ' + basisQty + '+ ' + wordUnits) : '';
      var tail = startingAt ? (' · ' + wordStarting + wordBasis) : (isLive ? '' : ' · ' + wordEst);
      var qtyLabel = qty && qty > 0
        ? (qty + ' ' + wordUnits + ' · ' + sides + ' ' + wordSide + tail)
        : (wordEnter + ' · ' + sides + ' ' + wordSide + (startingAt ? ' · ' + wordStarting + wordBasis : ''));
      if (opts.pick && !(qty > 0)) {
        // No quantity yet: say so, and show no price.
        document.getElementById('livePriceUnit').textContent = _t('quote.strip.pickqty') || 'Pick a quantity';
        if (suf) suf.style.display = 'none';
        qtyLabel = sides + ' ' + wordSide;
      } else if (opts.band && !(qty > 0)) {
        qtyLabel = opts.band + ' ' + wordUnits + ' · ' + sides + ' ' + wordSide + (isLive ? '' : ' · ' + wordEst);
      }
      document.getElementById('livePriceQty').textContent = qtyLabel;
      var totalWrap = document.getElementById('livePriceTotalWrap');
      if (qty && perUnit) {
        totalWrap.style.display = 'block';
        var sur = computeSizeSurcharge();
        document.getElementById('livePriceTotal').textContent = '$' + ((qty * perUnit) + sur.surchargeTotal).toFixed(2);
      } else {
        totalWrap.style.display = 'none';
      }
    }

    // When sides change on Step 1 (before any qty is entered), still fetch
    // a live per-unit at the top tier so the strip shows something useful.
    function fetchAndRenderTopTierEstimate() {
      // 2026-11-15 — the estimate before any sizes are entered. It used to price
      // at 200 pieces and say "starting at 200+ units": the first number on the
      // page was one almost nobody pays, and it stayed after a quantity was
      // picked. Now: no quantity = "Pick a quantity", no number. A quantity tier
      // picked = that tier's price straight away, on the Standard blank until
      // one is chosen. The 200+ price shows only when 200+ is what they picked.
      var band = (typeof spQtyBand !== 'undefined' && spQtyBand && spQtyBand.qty) ? spQtyBand : null;
      var bandLabel = band ? ((typeof spQtyBandLabel === 'function' && spQtyBandLabel(band)) || band.label || String(band.qty)) : '';
      if (!band) {
        updateLivePriceStrip(0, 0, false, false, 0, { pick: true });
        return;
      }
      if (!catalogPick || !catalogPick.product_id) {
        if (state.garment) {
          fetchCategoryStartingPrice(function (u) {
            if (spQtyBand !== band) return; // they picked another tier meanwhile
            if (typeof u === 'number' && u > 0) updateLivePriceStrip(0, u, false, true, 0, { band: bandLabel });
            else updateLivePriceStrip(0, 0, false, false, 0, { pick: true });
          }, band.qty);
        } else {
          updateLivePriceStrip(0, 0, false);
        }
        return;
      }
      var sides = parseInt(document.getElementById('printCountInput').value) || 1;
      // Placements, colour AND method, as before; only the quantity changed.
      fetch(PRICING_API_FOR_QUOTE +
        '?product_id=' + encodeURIComponent(catalogPick.product_id) +
        '&qty=' + band.qty + '&sides=' + sides +
        '&decoration_method=' + currentDecorationMethod() +
        spQuotePricingParams().qs
      ).then(function(r){ return r.ok ? r.json() : null; })
       .then(function(d){
         if (spQtyBand !== band) return;
         if (d && typeof d.unit_price === 'number') updateLivePriceStrip(0, d.unit_price, true, true, 0, { band: bandLabel });
       }).catch(function(){});
    }

    function calculatePrice() {
      var qty = parseInt(document.getElementById('sizeTotal').textContent) || 0;
      if (qty === 0) {
        document.getElementById('priceSection').style.display = 'none';
        document.getElementById('paymentSection').style.display = 'none';
        return;
      }

      // If a catalog product is selected, get the live engine price (matches
      // what catalog.html shows + what the CRM uses for quotes). Falls back
      // to the legacy hardcoded table while waiting on the fetch, or if the
      // visitor is using a non-catalog garment (BYOG / generic picker).
      if (catalogPick && catalogPick.product_id) {
        fetchLiveUnitPrice(function(livePrice) {
          if (typeof livePrice === 'number' && livePrice > 0) {
            renderPriceDisplay(qty, livePrice, true);
          } else {
            // live fetch failed → fall back to legacy table
            var perUnit = getPricePerUnit();
            if (perUnit) renderPriceDisplay(qty, perUnit, false);
            else {
              document.getElementById('priceSection').style.display = 'none';
              document.getElementById('paymentSection').style.display = 'none';
            }
          }
        });
        return;
      }

      // No catalog blank picked yet. Kick off the CRM "starting at" lookup
      // (async): the moment it returns it overrides the static-table number
      // below with the real published base price for this garment category —
      // and reveals the price section even when the static table had no entry
      // for this garment. The static path still runs synchronously so the
      // customer sees a number instantly while the CRM call is in flight.
      fetchCategoryStartingPrice(function (startUnit) {
        if (typeof startUnit === 'number' && startUnit > 0) {
          renderPriceDisplay(qty, startUnit, false, true);
          var pn = document.getElementById('pricingNote');
          if (pn) pn.textContent = 'Starting price • pick a blank for an exact quote';
        }
      });

      var perUnit = getPricePerUnit();
      if (!perUnit) {
        document.getElementById('priceSection').style.display = 'none';
        document.getElementById('paymentSection').style.display = 'none';
        return;
      }

      // Auto-switch toggle based on quantity
      if (qty > 0 && qty < 5 && pricingMode === 'b2b') {
        pricingMode = 'b2c';
        updatePricingTabs();
      } else if (qty > 10 && pricingMode === 'b2c') {
        pricingMode = 'b2b';
        updatePricingTabs();
      }

      // Recalculate with correct mode
      perUnit = getPricePerUnit();
      if (!perUnit) {
        document.getElementById('priceSection').style.display = 'none';
        document.getElementById('paymentSection').style.display = 'none';
        return;
      }
      renderPriceDisplay(qty, perUnit, false);

      // Show volume discount note for bulk
      var discountNote = document.getElementById('priceDiscountNote');
      if (pricingMode === 'b2b' && qty >= 50) {
        discountNote.style.display = 'inline-block';
      } else {
        discountNote.style.display = 'none';
      }

      // Show bulk minimum note
      var b2bNote = document.getElementById('pricingB2bNote');
      if (pricingMode === 'b2b' && qty < 5) {
        b2bNote.style.display = 'block';
      } else {
        b2bNote.style.display = 'none';
      }

      // Pricing note
      var pricingNoteEl = document.getElementById('pricingNote');
      pricingNoteEl.textContent = 'Estimated price \u2022 Final quote may vary';
    }

    function updatePricingTabs() {
      document.querySelectorAll('.price-tab').forEach(function(b) {
        b.classList.remove('active');
        if (b.getAttribute('data-pricing') === pricingMode) b.classList.add('active');
      });
    }

    function togglePricing(button) {
      document.querySelectorAll('.price-tab').forEach(function(b) { b.classList.remove('active'); });
      button.classList.add('active');
      pricingMode = button.getAttribute('data-pricing');
      calculatePrice();
    }

    // Check URL param to start in bulk mode (from businesses page)
    (function() {
      var params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'bulk') {
        pricingMode = 'b2b';
      }
    })();

    // ===== DIRECT ORDER / SELF-SERVE CHECKOUT =====
    // The CRM's public checkout endpoint. It re-prices the cart server-side
    // (never trusts the client total), writes an inbound_request flagged
    // flow='shop_order' status='pending_payment', creates a Stripe Checkout
    // session, and returns { payment_url }. The Stripe webhook promotes the
    // request to a real `orders` row once payment clears. The "Request a
    // quote instead" path (the form below) is unchanged — it still POSTs to
    // /api/inbound. This is the pay-now path only.
    var SHOP_CHECKOUT_API = 'https://singhsprint-crm.vercel.app/api/shop/checkout';

    // Collect every design file the customer attached, from the same two
    // sources the quote-submit path uses (placementFiles = single-product /
    // global; cartItemFiles = per-cart-item, keyed "<itemIdx>_<presetId>").
    // Returns [{ placement, cart_item_index, file }].
    function spCollectPendingFiles() {
      var pending = [];
      try {
        if (typeof placementFiles === 'object' && placementFiles) {
          // Only CURRENTLY-SELECTED placements. placementFiles deliberately
          // survives re-renders so switching placements doesn't drop an
          // attached file — but that means deselected placements leave
          // stale entries behind (e.g. upload under the default Center
          // Chest, then switch to Oversized → both would submit, and the
          // CRM would spawn a mockup row per placement). Filter to the
          // live selection. (2026-06-11)
          var activeP = (typeof presetByLocation === 'object' && presetByLocation) ? Object.values(presetByLocation) : [];
          Object.keys(placementFiles).forEach(function(presetId) {
            if (activeP.length && activeP.indexOf(presetId) === -1) return;
            var f = placementFiles[presetId];
            if (f instanceof File) pending.push({ placement: presetId, cart_item_index: null, file: f });
          });
        }
        if (typeof cartItemFiles === 'object' && cartItemFiles) {
          Object.keys(cartItemFiles).forEach(function(key) {
            var f = cartItemFiles[key];
            if (!(f instanceof File)) return;
            var split = key.indexOf('_');
            var idxNum = split > -1 ? parseInt(key.slice(0, split), 10) : NaN;
            var placement = split > -1 ? key.slice(split + 1) : null;
            pending.push({ placement: placement, cart_item_index: Number.isFinite(idxNum) ? idxNum : null, file: f });
          });
        }
      } catch (e) { /* never let file collection break checkout */ }
      return pending;
    }

    // Build the items[] payload for /api/shop/checkout from the current page
    // state — works in both multi-item cart mode and single-product mode.
    // Field names match the CRM's ShopCartItemInput; the server re-prices
    // from product_id/variant_id + color_id + qty + placements, so we only
    // need to pass identifiers, not money.
    function spBuildCheckoutItems() {
      // Multi-item cart flow (catalog "add to cart").
      if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
        return SinghsCart.read().items.map(function(it) {
          return {
            product_id:        it.product_id || null,
            variant_id:        it.variant_id || null,
            color_id:          it.color_id || null,
            qty:               parseInt(it.qty, 10) || 0,
            is_sample:         it.is_sample === true ? true : undefined,
            sizes:             (it.sizes && typeof it.sizes === 'object') ? it.sizes : {},
            placements:        Array.isArray(it.placements) ? it.placements : [],
            // A mixed row goes up as its print method plus the per-placement
            // map; the server prices and stores it as 'embroidery + dtg'. A
            // "mixed" row whose spots all agree is just that one method.
            decoration_method: it.is_single ? 'dtg' : spMixKind(it) === 'mixed' ? 'dtg'
              : (spMixKind(it) === 'embroidery' ? 'embroidery'
              : (spMixKind(it) ? 'dtg' : spEngineMeth(it.decoration_type))),
            placement_methods: spMixKind(it) === 'mixed' ? spMixMethods(it) : undefined,
            brand:             it.brand || null,
            style_number:      it.style_number || null,
            name:              it.name || null,
            color_name:        (it.color_name || '').replace(/_\d+$/, '') || null,
            garment_type:      it.garment_type || null,
            // Customer-approved mockups + artwork from the live customizer
            // (spOpenCustomizer stores these on the cart item). Empty until
            // they preview — the order still works without them.
            mockups:           Array.isArray(it.mockups) ? it.mockups : [],
            design_url:        it.design_url || null,
            design_path:       it.design_path || null,
            // This builder WHITELISTS fields — anything not named here is
            // dropped on the way to checkout. The tag is priced into the cart
            // row, so omitting it would quote the customer one number and
            // charge them another.
            neck_tag:          !!it.neck_tag,
            // The server measures the 5-piece bulk floor over one item + one
            // design across colours, and it has to see the same artwork this
            // page did. Paths only — the signed URLs are short-lived and the
            // server resolves its own.
            placement_designs: (function () {
              var out = {}, pd = it.placement_designs || {};
              Object.keys(pd).forEach(function (k) {
                if (pd[k] && pd[k].path) out[k] = { path: pd[k].path };
              });
              return out;
            })(),
            // Jerseys carry their sizes per player on `roster[].size`, never
            // in the `sizes` map. The server's size check needs to know that
            // or it would reject every jersey order; without this flag a
            // jersey is indistinguishable from a tee on the wire.
            is_jersey:         !!it.is_jersey,
            // Singles (singles.js): the customer paid to have the file made
            // print-ready (charged once per design by the OS).
            is_single:         it.is_single === true ? true : undefined,
            print_ready:       it.is_single === true && it.print_ready === true ? true : undefined
          };
        });
      }
      // Single-product flow (?product=… deep link).
      if (!catalogPick || !catalogPick.product_id) return [];
      var sizes = {};
      ['xs','s','m','l','xl','2xl','3xl','4xl','5xl'].forEach(function(s) {
        var inp = document.querySelector('input[name="size_' + s + '"]');
        var v = inp ? (parseInt(inp.value, 10) || 0) : 0;
        if (v > 0) sizes[s.toUpperCase()] = v;
      });
      var qty = Object.keys(sizes).reduce(function(a, k) { return a + sizes[k]; }, 0)
              || (parseInt(document.getElementById('sizeTotal').textContent, 10) || 0);
      var placements = [];
      try { placements = Object.values(presetByLocation || {}).filter(Boolean); } catch (e) {}
      var colorIdInp = document.getElementById('catalogColorId');
      return [{
        product_id:        catalogPick.product_id,
        color_id:          (colorIdInp && colorIdInp.value) || null,
        qty:               qty,
        sizes:             sizes,
        placements:        placements,
        decoration_method: (state.service || '').toLowerCase() || 'dtf',
        brand:             catalogPick.brand || null,
        style_number:      catalogPick.style_number || null,
        name:              catalogPick.name || state.product || null,
        color_name:        state.colorName || null,
        garment_type:      catalogPick.garment_type || state.garment || null,
        // Customer-approved mockups + artwork from the live customizer.
        mockups:           Array.isArray(window.__spSingleMockups) ? window.__spSingleMockups : [],
        design_url:        (window.__spSingleDesign && window.__spSingleDesign.signed_url) || null,
        design_path:       (window.__spSingleDesign && window.__spSingleDesign.path) || null
      }];
    }

    // =====================================================================
    // QUOTE PAYLOAD — cart_items
    // ---------------------------------------------------------------------
    // 2026-08-11. /quote has TWO flows and only one of them uses SinghsCart:
    //
    //   • cart mode   — catalog "add to cart", or a tier pick landing a
    //                   blank as a cart row. Items live in sessionStorage.
    //   • legacy mode — a product-type card picked on this page, a restored
    //                   draft (spQuoteDraft_v1), or a ?product= deep link.
    //                   The selection lives in state / catalogPick / the
    //                   global size grid and NEVER touches the cart.
    //
    // The submit handler read SinghsCart.read().items in BOTH, so every
    // legacy submission POSTed cart_items: [] while still carrying a real
    // estimated_total (scraped from #livePriceTotal) and a real
    // size_breakdown (the nine size_* inputs). The rep got a priced request
    // with a blank "Asking for" column and no way to tell whether the
    // customer had chosen anything at all. Sixteen of those reached the
    // inbox between 2026-06-19 and 2026-08-10 before anyone noticed —
    // including a paid-ad lead that sat untouched.
    //
    // This mirrors spBuildCheckoutItems() above — the PAID path, which has
    // always derived its items from page state rather than the cart — but
    // emits a CART-SHAPED item, because /api/inbound stores cart_items
    // verbatim and resolves product_id / color_id / placement_preset off
    // cart_items[0] (route.ts:213-217, 374-428).
    function spBuildQuoteCartItems() {
      try {
        if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
          // A mixed row is sent in the words the CRM stores: its
          // decoration_type becomes 'embroidery + dtg' and placement_methods
          // carries every spot. 'mixed' is this page's own word.
          return SinghsCart.read().items.map(function (it) {
            var k = spMixKind(it);
            if (!k) return it;
            var out = {}; Object.keys(it).forEach(function (key) { out[key] = it[key]; });
            out.decoration_type = k === 'mixed' ? 'embroidery + dtg' : (k === 'embroidery' ? 'embroidery' : 'dtg');
            if (k === 'mixed') out.placement_methods = spMixMethods(it); else delete out.placement_methods;
            return out;
          });
        }
      } catch (e) { /* storage unreadable - fall through and derive */ }

      // ---- legacy / single-product / restored-draft flow ----------------
      var sizes = {};
      ['xs','s','m','l','xl','2xl','3xl','4xl','5xl'].forEach(function(s) {
        var inp = document.querySelector('input[name="size_' + s + '"]');
        var v = inp ? (parseInt(inp.value, 10) || 0) : 0;
        if (v > 0) sizes[s.toUpperCase()] = v;
      });
      var qty = Object.keys(sizes).reduce(function(a, k) { return a + sizes[k]; }, 0);
      if (!qty) {
        var tq = document.getElementById('totalQtyInput');
        qty = tq ? (parseInt(tq.value, 10) || 0) : 0;
      }
      var placements = [];
      try { placements = Object.values(presetByLocation || {}).filter(Boolean); } catch (e) {}

      var pick = (typeof catalogPick !== 'undefined' && catalogPick) ? catalogPick : null;
      var colorIdInp = document.getElementById('catalogColorId');
      var nm = (pick && pick.name) || (typeof state !== 'undefined' && state.product) || null;

      // Genuinely untouched form — return [] rather than inventing a line.
      // Deliberately NOT gated on placements: presetByLocation boots with a
      // default (center-chest), so an untouched form would otherwise emit a
      // junk line with qty 0 and a null name. A real selection always sets
      // a product name or a quantity.
      if (!nm && !qty) return [];

      return [{
        product_id:      (pick && pick.product_id) || null,
        variant_id:      null,
        color_id:        (colorIdInp && colorIdInp.value) || null,
        color_name:      (typeof state !== 'undefined' && state.colorName) || '',
        brand:           (pick && pick.brand) || '',
        style_number:    (pick && pick.style_number) || '',
        name:            nm,
        garment_type:    (pick && pick.garment_type)
                           || (typeof state !== 'undefined' && state.garment) || null,
        hero_url:        (pick && pick.hero_image_url) || '',
        qty:             qty,
        sides:           placements.length || 1,
        placements:      placements,
        sizes:           sizes,
        decoration_type: ((typeof state !== 'undefined' && state.service) || '').toLowerCase(),
        // Lets the CRM tell a reconstructed line apart from a real cart row.
        derived_from:    'single_product_flow'
      }];
    }

    // Keep cartItemFiles keys aligned with cart row indices after a removal.
    // The map is keyed "<rowIdx>_<preset>" and is NOT part of the persisted
    // cart, so removing a row used to strand its File objects: they were
    // still collected at submit and POSTed as designs[] stamped
    // cart_item_index pointing at a row that no longer existed. splice()
    // also shifts every later row down one, so surviving keys must be
    // renumbered or artwork silently reattaches to the wrong garment.
    function spReindexCartItemFiles(removedIdx) {
      if (typeof cartItemFiles !== 'object' || !cartItemFiles) return;
      var moved = {};
      Object.keys(cartItemFiles).forEach(function(key) {
        var split = key.indexOf('_');
        var idx = split > -1 ? parseInt(key.slice(0, split), 10) : NaN;
        var preset = split > -1 ? key.slice(split + 1) : null;
        // Unparseable key — leave it exactly where it is rather than guess.
        if (!Number.isFinite(idx) || !preset) { moved[key] = cartItemFiles[key]; return; }
        if (idx === removedIdx) return;                  // artwork for the deleted row
        moved[(idx > removedIdx ? idx - 1 : idx) + '_' + preset] = cartItemFiles[key];
      });
      // Mutate in place — other closures hold this same object reference.
      Object.keys(cartItemFiles).forEach(function(k) { delete cartItemFiles[k]; });
      Object.keys(moved).forEach(function(k) { cartItemFiles[k] = moved[k]; });
    }

    // Mailing list boxes under the contact fields (both unticked by default).
    // Pay-now sends them on the checkout body so the opt-in survives the
    // redirect to Stripe; request-a-quote posts them to /api/subscribe.
    function spOptins() {
      var e = document.getElementById('email_optin');
      var t = document.getElementById('sms_optin');
      return { email: !!(e && e.checked), sms: !!(t && t.checked) };
    }

    // ───── Rush mode (2026-10-24) ─────────────────────────────────────
    // ---- Rush (2026-12-13) -------------------------------------------------
    // The rule is the OS's (lib/shop/rush), and this page renders its answer:
    //   printed          3 business days +50%, or 4 business days +25%
    //   embroidered/mix  5 business days +50%
    // from mockup approval, and only when every blank is confirmed in stock.
    // /api/v1/price-cart says which of those THIS cart may buy and what each
    // comes to; the customer ticks one and pays it at checkout, where the OS
    // decides again from the cart it prices. The page sends the tier it
    // showed ('d3' | 'd4' | 'd5'), never a percent.
    //
    // When the OS cannot offer one (stock not confirmed, a backorder, no
    // catalogue item to price, a sample), the old toggle stays: tick it and
    // the request goes in with "call me", which is the 2026-10-24 behaviour.
    var SP_PRICE_CART_API = 'https://singhsprint-crm.vercel.app/api/v1/price-cart';
    var _spRush = { offer: null, sig: null, timer: null, seq: 0 };
    function spRushLang() {
      try { return (typeof SP_LANG !== 'undefined' && SP_LANG.getLang && SP_LANG.getLang() === 'fr') ? 'fr' : 'en'; } catch (e) { return 'en'; }
    }
    function spRushTier() {
      var el = document.getElementById('rushTier');
      return el ? String(el.value || '') : '';
    }
    // The rush being bought online, or null.
    function spRushChosen() {
      var o = _spRush.offer, t = spRushTier();
      if (!o || !o.available || !t || !Array.isArray(o.options)) return null;
      for (var i = 0; i < o.options.length; i++) if (o.options[i].tier === t) return o.options[i];
      return null;
    }
    // "Call me about a faster date": the toggle, with no rush bought online.
    function spRushCallOnly() {
      var el = document.getElementById('rushFlag');
      return !!(el && el.checked) && !spRushChosen();
    }
    // Any rush at all (what meta.is_rush says).
    function spRushOn() {
      var el = document.getElementById('rushFlag');
      return !!(el && el.checked) || !!spRushChosen();
    }
    // The rush charge on a before-tax amount, by the OS's arithmetic.
    function spRushAmount(subtotal) {
      var o = spRushChosen();
      var n = Number(subtotal);
      if (!o || !isFinite(n) || n <= 0) return 0;
      return Math.round(n * o.pct) / 100;
    }
    function spRushMoney(n) {
      return '$' + Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    function spRushOptLabel(o) {
      // Singles rush: same day (s0) and 2 business days (s2).
      if (Number(o.days) === 0) return spByoT('quote.rush.sameday', 'Rush - ready same day (+{pct}%)').replace('{pct}', o.pct);
      return spByoT('quote.rush.opt', 'Rush - ready in {days} business days (+{pct}%)')
        .replace('{days}', o.days).replace('{pct}', o.pct);
    }
    function spRushBase() {
      // The before-tax amount on screen, or null when there is none yet.
      try {
        var wrap = document.getElementById('livePriceTotalWrap');
        var el = document.getElementById('livePriceTotal');
        if (wrap && wrap.style.display !== 'none' && el) {
          var n = parseFloat(String(el.textContent || '').replace(/[^0-9.]/g, ''));
          if (isFinite(n) && n > 0) return n;
        }
        if (typeof SinghsCart !== 'undefined' && typeof _spLcUnit !== 'undefined') {
          var items = SinghsCart.read().items || [], sum = 0, all = true;
          items.forEach(function (it, i) { if (_spLcUnit[i] != null) sum += _spLcUnit[i] * spLineQty(it) + (it.is_single ? 0 : spSizeAddTotal(it)); else if (spLcIsCatalogRow(it)) all = false; });
          if (sum > 0 && all) return sum;
        }
      } catch (e) {}
      return null;
    }
    // ---- the need-by date and the speed (2026-12-13) ----------------------
    // Québec statutory holidays, by rule (the same eight the OS skips in
    // lib/orders/holidays): not counted as business days.
    var _spHol = {};
    function spHolidays(y) {
      if (_spHol[y]) return _spHol[y];
      var k = function (dt) { return dt.getFullYear() + '-' + (dt.getMonth() + 1) + '-' + dt.getDate(); };
      var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
      var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), kk = c % 4;
      var l = (32 + 2 * e + 2 * i - h - kk) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
      var easter = new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
      var goodFriday = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() - 2);
      var may24 = new Date(y, 4, 24), patriotes = new Date(y, 4, 24 - ((may24.getDay() + 6) % 7));
      var nthMon = function (mo, n) { var first = new Date(y, mo, 1).getDay(); return new Date(y, mo, 1 + ((8 - first) % 7) + (n - 1) * 7); };
      var set = {};
      [new Date(y, 0, 1), goodFriday, patriotes, new Date(y, 5, 24), new Date(y, 6, 1), nthMon(8, 1), nthMon(9, 2), new Date(y, 11, 25)].forEach(function (dt) { set[k(dt)] = 1; });
      return (_spHol[y] = set);
    }
    function spIsHoliday(dt) {
      return !!spHolidays(dt.getFullYear())[dt.getFullYear() + '-' + (dt.getMonth() + 1) + '-' + dt.getDate()];
    }
    window.spIsHoliday = spIsHoliday;
    // Business days from today up to and including the date asked for.
    function spNeedBy() {
      var el = document.getElementById('needByDate');
      var v = el ? String(el.value || '') : '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
      var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
      if (isNaN(d.getTime())) return null;
      var t = new Date(); t.setHours(0, 0, 0, 0);
      var n = 0, c = new Date(t.getTime());
      while (c < d && n < 400) { c.setDate(c.getDate() + 1); var w = c.getDay(); if (w !== 0 && w !== 6 && !spIsHoliday(c)) n++; }
      var label = v;
      try { label = d.toLocaleDateString(spRushLang() === 'fr' ? 'fr-CA' : 'en-CA', { weekday: 'short', month: 'short', day: 'numeric' }); } catch (e) {}
      return { key: v, days: d < t ? -1 : n, label: label };
    }
    // Standard is promised at "5 to 10 business days". A date five or more
    // business days out is fine on Standard and is never charged rush (owner,
    // 2026-12-14: "its within 5-10, so it shouldnt charge rush"). Only a date
    // sooner than five picks a rush.
    var SP_STANDARD_DAYS = 5;
    // The slowest speed that still makes the date; the fastest when none does.
    function spRushForDate(o, need) {
      if (need.days >= SP_STANDARD_DAYS) return { tier: '', fits: true };
      var opts = o.options.slice().sort(function (a, b) { return b.days - a.days; });
      for (var i = 0; i < opts.length; i++) if (opts[i].days <= need.days) return { tier: opts[i].tier, fits: true, opt: opts[i] };
      return { tier: opts[opts.length - 1].tier, fits: false, opt: opts[opts.length - 1] };
    }
    function spRushRender() {
      var box = document.getElementById('spRushOpts');
      var call = document.getElementById('spRushCall');
      var msg = document.getElementById('spRushMsg');
      var tierEl = document.getElementById('rushTier');
      var flag = document.getElementById('rushFlag');
      if (!box || !tierEl) return;
      var o = _spRush.offer;
      var can = !!(o && o.available && Array.isArray(o.options) && o.options.length);
      var need = spNeedBy();
      var PHONE = '(438) 544-3800';
      if (msg) msg.classList.remove('is-warn');
      if (can) {
        // A tier this cart can no longer have is let go, not kept quietly.
        if (tierEl.value && !spRushChosen()) tierEl.value = '';
        if (flag && flag.checked) { flag.checked = false; }
        // A date just picked (or the offer just arrived for it) chooses the
        // speed once. A speed the customer then taps is left alone.
        var want = need ? spRushForDate(o, need) : null;
        var stamp = need ? need.key + '|' + o.options.map(function (x) { return x.tier; }).join(',') : '';
        if (want && _spRush.autoFor !== stamp) { tierEl.value = want.tier; _spRush.autoFor = stamp; _spRush.autoMoved = true; }
        if (!need) _spRush.autoFor = '';
        var base = spRushBase();
        var cur = tierEl.value;
        var late = function (days) { return !!need && need.days < days; };
        var row = function (val, label, extra, isLate) {
          return '<label class="sp-rush__opt' + (cur === val ? ' is-on' : '') + (isLate ? ' is-late' : '') + '">' +
            '<input type="radio" name="sp_rush_pick" value="' + val + '"' + (cur === val ? ' checked' : '') + ' onchange="spRushPick(this.value)">' +
            '<span class="sp-rush__txt">' + escapeAttr(label) +
              (isLate ? '<span class="sp-rush__late">' + escapeAttr(spByoT('quote.rush.late', 'Too slow for {date}').replace('{date}', need.label)) + '</span>' : '') + '</span>' +
            (extra ? '<span class="sp-rush__amt">' + escapeAttr(extra) + '</span>' : '') + '</label>';
        };
        // A cart of singles only: its own standard (in stock 2-4 days, from the day they pay).
        var _singlesOnly = false, _singleLead = '';
        try { var _si = SinghsCart.read().items || []; _singlesOnly = _si.length > 0 && _si.every(function (it) { return it && it.is_single; }); _singleLead = _si.length ? String(_si.reduce(function (a, it) { return Number(String(it.single_lead || '').split('-').pop()) > Number(String(a).split('-').pop()) ? it.single_lead : a; }, _si[0].single_lead || '')) : ''; } catch (e) {}
        var html = _singlesOnly
          ? row('', spByoT('quote.rush.standard.single', 'Standard - {d} business days').replace('{d}', _singleLead), '', late(Number(String(_singleLead).split('-').pop()) || SP_STANDARD_DAYS))
          : row('', spByoT('quote.rush.standard', 'Standard - 5 to 10 business days'), '', late(SP_STANDARD_DAYS));
        o.options.forEach(function (op) {
          var amt = base ? '+' + spRushMoney(Math.round(base * op.pct) / 100) : '';
          html += row(op.tier, spRushOptLabel(op), amt, late(op.days));
        });
        // Redrawn only when it changed, so a radio being tapped is not replaced under the finger.
        if (box.dataset.html !== html) { box.innerHTML = html; box.dataset.html = html; }
        box.hidden = false;
        if (call) call.style.display = 'none';
        if (msg) {
          var fine = _singlesOnly
            ? spByoT('quote.rush.fine.single', 'Business days count from the day you pay. Rush is for the colours we keep on hand.')
            : spByoT('quote.rush.fine', 'Business days count from the day you approve your mockup. Rush is only offered when every item is in stock.');
          if (need && want && !want.fits) {
            msg.textContent = spByoT('quote.rush.toosoon', '{date} is sooner than our fastest rush. Call us at {phone} and we will see what we can do.').replace('{date}', need.label).replace('{phone}', PHONE);
            msg.classList.add('is-warn');
          } else if (need && want && want.opt) {
            msg.textContent = spByoT('quote.rush.needs', 'To have them by {date} you need the {days}-day rush.').replace('{date}', need.label).replace('{days}', want.opt.days) + ' ' + fine;
          } else {
            msg.textContent = fine;
          }
        }
      } else {
        if (tierEl.value) tierEl.value = '';
        box.hidden = true;
        box.innerHTML = ''; box.dataset.html = '';
        if (call) call.style.display = '';
        var why = (o && o.message && (o.message[spRushLang()] || o.message.en)) || '';
        var hint = why || spByoT('quote.rush.callhint', 'Rush is 3 to 5 business days when the blanks are in stock. Tick this and we call you to confirm the date and the price.');
        if (need && need.days < SP_STANDARD_DAYS) {
          hint = spByoT('quote.rush.sooner', '{date} is sooner than our standard 5 to 10 business days.').replace('{date}', need.label) + ' ' + hint;
          if (msg) msg.classList.add('is-warn');
        }
        if (msg) msg.textContent = hint;
      }
    }
    // The date changed: let it choose the speed again, then bring the total
    // and the buttons along.
    function spNeedByChanged() {
      _spRush.autoFor = '';
      spRushRender();
      spApplyRushMode();
      try { if (typeof spOneSync === 'function' && document.body.classList.contains('sp-onepage')) spOneSync(); } catch (e) {}
    }
    window.spNeedByChanged = spNeedByChanged;
    function spRushPick(tier) {
      var el = document.getElementById('rushTier');
      if (el) el.value = tier || '';
      spRushRender();
      spApplyRushMode();
      try { if (typeof spOneSync === 'function' && document.body.classList.contains('sp-onepage')) spOneSync(); } catch (e) {}
    }
    window.spRushPick = spRushPick;
    // Ask the OS what this cart may buy. Debounced, and keyed on the cart so
    // the same cart is asked once.
    function spRushRefresh() {
      var items = [];
      try { items = (spBuildCheckoutItems() || []).filter(function (it) { return it && it.product_id && (parseInt(it.qty, 10) || 0) > 0; }); } catch (e) { items = []; }
      var all = [];
      try { all = (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) ? SinghsCart.read().items : []; } catch (e) {}
      // A row the OS cannot price here (your own garments, a jersey, a sample)
      // makes the order a request, and a request's rush is a call.
      var odd = all.some(function (it) { return it && (it.is_byo || it.is_jersey || it.is_sample === true || !it.product_id); });
      if (!items.length || odd) {
        _spRush.sig = null; _spRush.seq++;
        if (_spRush.timer) { clearTimeout(_spRush.timer); _spRush.timer = null; }
        var had = !!_spRush.offer;
        _spRush.offer = null;
        spRushRender();
        if (had) spApplyRushMode();
        return;
      }
      var lean = items.map(function (it) {
        return { is_single: it.is_single || undefined, product_id: it.product_id, variant_id: it.variant_id || null, color_id: it.color_id || null, qty: it.qty,
                 sizes: it.sizes || {}, placements: it.placements || [], decoration_method: it.decoration_method || null,
                 placement_methods: it.placement_methods || undefined, neck_tag: it.neck_tag || undefined,
                 garment_type: it.garment_type || null, design_path: it.design_path || null, placement_designs: it.placement_designs || undefined };
      });
      var sig = JSON.stringify(lean);
      if (sig === _spRush.sig) { spRushRender(); return; }
      _spRush.sig = sig;
      if (_spRush.timer) clearTimeout(_spRush.timer);
      var seq = ++_spRush.seq;
      _spRush.timer = setTimeout(function () {
        _spRush.timer = null;
        fetch(SP_PRICE_CART_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lean }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (seq !== _spRush.seq) return;
            try { spSizeAddStore(lean, j); } catch (e) {}
            _spRush.offer = (j && j.ok && j.rush && typeof j.rush === 'object') ? j.rush : null;
            spRushRender(); spApplyRushMode();
            try { if (typeof spOneSync === 'function' && document.body.classList.contains('sp-onepage')) spOneSync(); } catch (e) {}
          })
          .catch(function () {
            if (seq !== _spRush.seq) return;
            _spRush.offer = null; _spRush.sig = null;
            spRushRender(); spApplyRushMode();
          });
      }, 450);
    }
    window.spRushRefresh = spRushRefresh;

    // A rush the OS cannot sell online is confirmed on a call. So when the
    // "call me" toggle is on, the Order & Pay button (and the legacy pay
    // button) disappear, the quote button becomes the rush request, and the
    // note says we call. A rush bought online changes none of that: the pay
    // button stays and the charge is on the total.
    function spApplyRushMode() {
      var on = spRushCallOnly();
      ['orderPayBtn', 'quoteOrderNote', 'quoteCtaDivider', 'payButton'].forEach(function(id) {
        var el = document.getElementById(id);
        if (!el) return;
        if (on) { if (el.dataset._spDisp == null) el.dataset._spDisp = el.style.display || ''; el.style.display = 'none'; }
        else if (el.dataset._spDisp != null) { el.style.display = el.dataset._spDisp; delete el.dataset._spDisp; }
      });
      // Rush hides the pay button, so the request button is the only way out
      // of the form: it is never left hidden while Rush is on. (Under the
      // minimum, sending still stops with the "add N more" message.)
      var reqBtn = document.getElementById('quoteInsteadBtn');
      if (reqBtn) {
        if (on) reqBtn.style.display = '';
        else { try { if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate(); } catch (e) {} }
      }
      var btnSpan = document.querySelector('#quoteInsteadBtn span');
      var note    = document.getElementById('quoteLeadNote');
      if (btnSpan) {
        if (on) { if (btnSpan.dataset._spText == null) btnSpan.dataset._spText = btnSpan.textContent; btnSpan.textContent = spByoT('quote.rush.quotebtn', "Send my rush request - we'll call you"); }
        else if (btnSpan.dataset._spText != null) { btnSpan.textContent = spByoT('quote.order.quoteinstead', btnSpan.dataset._spText); delete btnSpan.dataset._spText; }
      }
      if (note) {
        if (on) { if (note.dataset._spText == null) note.dataset._spText = note.textContent; note.textContent = spByoT('quote.rush.note', "Send this and we'll call you at the first chance we get to confirm the rush date and the price."); }
        else if (note.dataset._spText != null) { note.textContent = spByoT('quote.lead.note', note.dataset._spText); delete note.dataset._spText; }
      }
    }
    document.addEventListener('DOMContentLoaded', function () {
      var rush = document.getElementById('rushFlag');
      if (rush) rush.addEventListener('change', function () { spApplyRushMode(); try { if (document.body.classList.contains('sp-onepage')) spOneSync(); } catch (e) {} });
      spRushRender();
      spApplyRushMode();
      var nb = document.getElementById('needByDate');
      if (nb) { nb.addEventListener('change', spNeedByChanged); nb.addEventListener('input', spNeedByChanged); }
      setTimeout(spRushRefresh, 600);
      // The guided form has no single "cart changed" moment, so the offer is
      // re-asked on the things that change a cart; the same cart is asked once.
      var form = document.getElementById('quoteForm');
      if (form) {
        form.addEventListener('change', function () { setTimeout(spRushRefresh, 0); });
        form.addEventListener('click', function () { setTimeout(spRushRefresh, 250); });
      }
    });
    // The language switcher rewrites every data-i18n node, which would put
    // the original labels back on a rush that is still toggled on.
    document.addEventListener('sp-lang-change', function () { var b = document.getElementById('spRushOpts'); if (b) b.dataset.html = ''; spRushRender(); spApplyRushMode(); });

    function handlePayment() {
      try {
        var _tp = spTotePayload();
        var _em = String((document.getElementById('email') || {}).value || '').trim().toLowerCase();
        if (_tp && _tp.email && _em && _em !== _tp.email) {
          alert(spLcT('quote.tote.emailmismatch', 'Your free tote code was made for {email}. Order with that email, or remove the tote.').replace('{email}', _tp.email));
          return;
        }
      } catch (e) {}
      if (spRushCallOnly()) {
        alert(spByoT('quote.rush.blocked', "This rush is confirmed by phone - send the request and we'll call you to confirm the date and the price."));
        spApplyRushMode();
        var q = document.getElementById('quoteInsteadBtn');
        if (q) { q.focus(); q.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        return;
      }
      var nameEl    = document.getElementById('name');
      var emailEl   = document.getElementById('email');
      var phoneEl   = document.getElementById('phone');
      var companyEl = document.getElementById('company');
      var name  = (nameEl  && nameEl.value  || '').trim();
      var email = (emailEl && emailEl.value || '').trim();

      // Email + name are required to own the order + send the receipt. If
      // they're missing, route the customer to the contact step and focus
      // the field rather than failing silently at the API.
      function focusContact(el) {
        try { if (typeof goToStep === 'function') goToStep(3); } catch (e) {}
        if (el) { el.focus(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      }
      if (!name) { alert('Please add your name so we can put it on the order.'); focusContact(nameEl); return; }
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        alert('Please enter a valid email - that’s where your receipt and order updates go.');
        focusContact(emailEl); return;
      }
      // Checkout is a button click, not a form submit, so the `required`
      // attribute on #phone never fires here. Same bar as the quote path.
      if (!spPhoneOk(phoneEl && phoneEl.value)) {
        alert(spByoT('quote.contact.phone.invalid',
          'Please add a phone number we can reach you on - it’s the fastest way to confirm sizes and artwork.'));
        focusContact(phoneEl); return;
      }

      var items = spBuildCheckoutItems();
      if (!items.length || !items.some(function(i) { return i.qty > 0; })) {
        alert('Add at least one item with a quantity before ordering.');
        return;
      }

      // ── Samples and the per-product minimums (2026-12-07) ─────────────
      // A sample has no price and goes through the request checkout only, so
      // a cart holding one never reaches Stripe: send it to the request.
      // Then the minimum per PRODUCT across colours: 5 printed, 10
      // embroidered or mixed. /api/shop/checkout refuses both as well; this
      // is so the customer hears it here, in plain words, first.
      try {
        var _cartNow = (typeof SinghsCart !== 'undefined') ? SinghsCart.read().items : [];
        var _lang = (typeof SP_LANG !== 'undefined' && SP_LANG.getLang) ? SP_LANG.getLang() : 'en';
        if (_cartNow.some(function (it) { return it && it.is_sample === true; })) {
          alert(spByoT('quote.sample.nocheckout',
            "Your cart has a sample, so it goes in as a sample request instead of checkout. Tap \u201cGet my free quote\u201d and we'll get back to you within the hour."));
          try { spRefreshQuoteGate(); } catch (e) {}
          return;
        }
        var _short = (typeof window.spMinimumProblems === 'function') ? window.spMinimumProblems(_cartNow) : [];
        if (_short.length) {
          alert(window.spMinimumMessage(_short, _lang === 'fr' ? 'fr' : 'en'));
          try { if (typeof goToStep === 'function') goToStep(1); } catch (e) {}
          return;
        }
      } catch (e) { /* the server gate still holds */ }

      // A colour is a hard requirement for a paid order -- we can't pull a
      // blank without knowing which one. Nothing auto-assigns a colour any
      // more (see spApplyTierPick / applyCatalogProduct / paintProductColors),
      // so ask for it here instead of shipping whatever the catalog listed
      // first. Jersey lines are excluded: they're fully specified upstream.
      // ── BYO garments cannot be paid for up front ────────────────────────
      // 2026-09-08 — a decoration-only line prices work on garments we have
      // not seen, counted or inspected. Taking card payment before the box
      // arrives is how you end up refunding a customer whose blanks turned up
      // short, mis-sized or unprintable. These lines go down the quote path,
      // where a human confirms the count and the garment before money moves.
      try {
        if (typeof SinghsCart !== 'undefined' && SinghsCart.read().items.some(function (it) { return it.is_byo; })) {
          alert(spByoT('quote.byoline.nocheckout',
            "Orders with your own garments are quoted, not checked out - we confirm the count and the blanks when they arrive. Tap “Get my free quote” and we'll come back within the hour."));
          try { if (typeof goToStep === 'function') goToStep(2); } catch (e) {}
          return;
        }
      } catch (e) { /* never let the guard itself block a normal checkout */ }

      var missingColour = 0;
      if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
        missingColour = SinghsCart.read().items.filter(function(it) {
          return !it.is_jersey && !it.is_byo && (parseInt(it.qty, 10) || 0) > 0 && !it.color_id;
        }).length;
      } else if (catalogPick && catalogPick.product_id) {
        var cidCheck = document.getElementById('catalogColorId');
        if (!(cidCheck && cidCheck.value)) missingColour = 1;
      }
      if (missingColour) {
        alert('Pick a garment colour before checking out - tap a colour swatch on '
              + (missingColour > 1 ? 'each item.' : 'your item.'));
        try { if (typeof goToStep === 'function') goToStep(1); } catch (e) {}
        try {
          var _mi = SinghsCart.read().items.findIndex(function (it) { return !it.is_jersey && !it.is_byo && (parseInt(it.qty, 10) || 0) > 0 && !it.color_id; });
          if (_mi >= 0) spLcForceOpen(_mi);
        } catch (e) {}
        var swEl = document.querySelector('.lc-colors') || document.querySelector('.ci-swatches') || document.querySelector('.color-grid');
        if (swEl) { try { swEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
        return;
      }

      // ── Sizes are a hard requirement for a PAID order ───────────────────
      // 2026-08-01 — until now this path only ever checked qty, so an order
      // could arrive with `sizes: {}` and production had to phone the
      // customer to ask what to pull. Same shape as the colour check above:
      // block, say which line and why, and put the customer on the field.
      //
      // The exemption comes from spSizesApplyTo() — the SAME predicate that
      // decides whether the grid is drawn — so this can never demand a
      // breakdown for a row that has nowhere to enter one (caps, jerseys).
      //
      // Mismatch is blocked too, not just emptiness. On the free-quote path
      // a sizes/qty mismatch is a soft amber warning because a rep reconciles
      // it by hand; on a PAID order we're charging for `qty` pieces while
      // only knowing sizes for `total`, and the difference is unprintable.
      // onCartItemSizeChange() already syncs qty up to the sizes sum, so the
      // only way to land here is editing qty after the sizes — exactly the
      // case the existing "match qty →" button fixes in one tap.
      var sizeIssue = null;
      if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
        var _cartItems = SinghsCart.read().items;
        for (var _si = 0; _si < _cartItems.length; _si++) {
          var _cit  = _cartItems[_si];
          var _cqty = parseInt(_cit.qty, 10) || 0;
          if (_cqty <= 0 || !spSizesApplyTo(_cit)) continue;
          var _stot = spSizesTotal(_cit.sizes);
          if (_stot <= 0)       { sizeIssue = { idx: _si, kind: 'missing',  qty: _cqty, total: _stot, item: _cit }; break; }
          if (_stot !== _cqty)  { sizeIssue = { idx: _si, kind: 'mismatch', qty: _cqty, total: _stot, item: _cit }; break; }
        }
      } else if (catalogPick && catalogPick.product_id) {
        // Single-product flow reads the global grid, and spBuildCheckoutItems
        // DERIVES qty from it — so an empty breakdown already surfaces as
        // qty 0 and the "add at least one item with a quantity" check above
        // catches it. Belt-and-braces for the case where sizeTotal supplied
        // a qty but no individual cell did.
        var _singleGarment = { garment_type: catalogPick.garment_type || state.garment, is_jersey: false };
        if (spSizesApplyTo(_singleGarment) && spSizesTotal(items[0] && items[0].sizes) <= 0) {
          sizeIssue = { idx: -1, kind: 'missing', qty: 0, total: 0, item: null };
        }
      }
      if (sizeIssue) {
        var _lbl = sizeIssue.item
          ? ([sizeIssue.item.brand, sizeIssue.item.style_number].filter(Boolean).join(' ')
             || sizeIssue.item.name || 'your item')
          : 'your order';
        alert(sizeIssue.kind === 'missing'
          ? 'Enter a size breakdown for ' + _lbl + ' before ordering - we can’t pull blanks '
            + 'without knowing how many of each size to print.'
          : _lbl + ': your sizes add up to ' + sizeIssue.total + ' but the line quantity is '
            + sizeIssue.qty + '. Tap “match qty →”, or edit the sizes so the two agree.');
        try { if (typeof goToStep === 'function') goToStep(1); } catch (e) {}
        if (sizeIssue.idx >= 0) { try { spOneOpenPay(); } catch (e) {} }
        setTimeout(function () {
          var host = sizeIssue.idx >= 0
            ? (document.querySelector('#spPaySheet .sp-pay__row[data-idx="' + sizeIssue.idx + '"] .ci-sizes') || document.querySelector('.cart-item[data-idx="' + sizeIssue.idx + '"] .ci-sizes'))
            : document.getElementById('globalSizeSection');
          if (!host) return;
          try { host.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
          var firstCell = host.querySelector('input[type="number"]');
          if (firstCell) firstCell.focus();
        }, 60);
        return;
      }

      // Aggregate size breakdown across items (powers the CRM inbox UI).
      var sizeBreakdown = {};
      items.forEach(function(it) {
        Object.keys(it.sizes || {}).forEach(function(k) {
          sizeBreakdown[k] = (sizeBreakdown[k] || 0) + (it.sizes[k] || 0);
        });
      });

      // Attribution breadcrumbs.
      var utm = {};
      try {
        var sp = new URLSearchParams(location.search);
        ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid','promo'].forEach(function(k) {
          var v = sp.get(k); if (v) utm[k] = v;
        });
      } catch (e) {}
      // The customer's own date (2026-10-23). The "When do you need these
      // by?" field and the rush checkbox sit on this same contact step, and
      // the quote path has sent them since 2026-05-24 — but the order path
      // never did, so 0 of 9 web orders in the CRM carried a date and the
      // shop could not see what the person was expecting. Same keys, same
      // shapes as the quote submit: needed_by 'YYYY-MM-DD' or null, is_rush
      // boolean. The CRM passes meta straight onto the inbound request and
      // shows it as "asked for" beside the ready-date picker.
      try {
        var needByEl = document.getElementById('needByDate');
        var rushEl   = document.getElementById('rushFlag');
        var nb = needByEl && /^\d{4}-\d{2}-\d{2}$/.test(needByEl.value || '') ? needByEl.value : null;
        utm.needed_by = nb;
        utm.is_rush   = spRushOn();
      } catch (e) {}

      // Disable both possible triggers (panel button + bottom order button)
      // to prevent a double-submit; the overlay carries the progress message.
      var payBtns = [document.getElementById('payButton'), document.getElementById('orderPayBtn')].filter(Boolean);
      var legacyPayBtn = document.getElementById('payButton');
      payBtns.forEach(function(b) { b.disabled = true; b.style.opacity = '0.65'; b.style.cursor = 'progress'; });
      if (legacyPayBtn) {
        if (!legacyPayBtn.dataset._label) legacyPayBtn.dataset._label = legacyPayBtn.textContent;
        legacyPayBtn.textContent = 'Starting secure checkout…';
      }
      if (typeof spShowUploadOverlay === 'function') spShowUploadOverlay('Preparing your order…');

      function restoreBtn() {
        if (typeof spHideUploadOverlay === 'function') spHideUploadOverlay();
        payBtns.forEach(function(b) { b.disabled = false; b.style.opacity = ''; b.style.cursor = ''; });
        if (legacyPayBtn && legacyPayBtn.dataset._label) legacyPayBtn.textContent = legacyPayBtn.dataset._label;
      }

      // Upload any attached artwork first (best-effort — a failed/oversize
      // upload must NOT block payment; production can chase the file later
      // via the request row). Then attach a design_url per item and POST.
      var pending = (typeof spCollectPendingFiles === 'function') ? spCollectPendingFiles() : [];
      var uploadAll = pending.length
        ? Promise.all(pending.map(function(p) {
            return uploadDesignFile(p.file)
              .then(function(r) {
                return {
                  placement:       p.placement,
                  cart_item_index: p.cart_item_index,
                  path:            (r && (r.path || r.key)) || null,
                  signed_url:      (r && (r.signed_url || r.url || r.signedUrl)) || null
                };
              })
              .catch(function() { return null; });
          })).then(function(arr) { return arr.filter(Boolean); })
        : Promise.resolve([]);

      uploadAll.then(function(uploaded) {
        items.forEach(function(it, idx) {
          var match = null;
          for (var i = 0; i < uploaded.length; i++) {
            if (uploaded[i].cart_item_index === idx) { match = uploaded[i]; break; }
          }
          if (!match) {
            for (var j = 0; j < uploaded.length; j++) {
              if (uploaded[j].cart_item_index == null) { match = uploaded[j]; break; }
            }
          }
          // Only fill design from this upload pass if the customizer didn't
          // already attach one; never overwrite a customizer-approved design.
          if (match) {
            if (!it.design_url)  it.design_url  = match.signed_url || null;
            if (!it.design_path) it.design_path = match.path || null;
          }
          // Preserve customer-approved mockups from the live customizer; only
          // default to empty when none were baked (server makes them later).
          if (!Array.isArray(it.mockups)) it.mockups = [];
        });

        return fetch(SHOP_CHECKOUT_API, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customer_email: email,
            contact_name:   name || null,
            phone:          (phoneEl   && phoneEl.value)   || null,
            company:        (companyEl && companyEl.value) || null,
            items:          items,
            size_breakdown: sizeBreakdown,
            deposit_choice: 'full',
            // The free tote, when a code is on this order (lib/promos/tote in the OS).
            promo_code:     (spTotePayload() || {}).code || undefined,
            promo_tote:     (spTotePayload() || {}).tote || undefined,
            // The rush being bought, as the tier the page showed. The OS decides.
            rush:           (spRushChosen() || {}).tier || undefined,
            source_url:     location.href,
            meta:           utm,
            marketing_optin:    spOptins().email,
            sms_optin:          spOptins().sms,
            consent_text_email: spOptins().email && window.SP_MAILING ? SP_MAILING.consentText('email') : null,
            consent_text_sms:   spOptins().sms   && window.SP_MAILING ? SP_MAILING.consentText('sms')   : null,
            lang:               window.SP_MAILING ? SP_MAILING.lang() : 'en'
          })
        }).then(function(r) {
          return r.json().then(function(j) { return { ok: r.ok, body: j }; })
                          .catch(function() { return { ok: r.ok, body: {} }; });
        });
      }).then(function(res) {
        if (res.ok && res.body && res.body.payment_url) {
          if (window.spTrack) {
            try { window.spTrack('shop_checkout_start', { total: res.body.total, kind: res.body.kind, currency: 'CAD' }); } catch (e) {}
          }
          // GA4-standard begin_checkout so the default ecommerce funnel
          // report picks it up (in addition to the custom event above).
          try {
            if (window.SP_GTAG && typeof window.SP_GTAG.event === 'function') {
              window.SP_GTAG.event('begin_checkout', {
                value: (typeof res.body.total === 'number') ? res.body.total : undefined,
                currency: 'CAD'
              });
            }
          } catch (e) { /* tracking must never block the redirect */ }
          // Meta Pixel InitiateCheckout — fires once the Stripe session is
          // confirmed created and we're about to redirect to secure payment.
          // Mirrors the drops page (api/shop/page.js) so both checkout funnels
          // report the same start step. Purchase fires server-side from the
          // Stripe webhook (CAPI, deterministic event_id), so we deliberately
          // do NOT fire a client Purchase here — same discipline as drops.
          try {
            if (typeof fbq === 'function') {
              fbq('track', 'InitiateCheckout', {
                value: (res.body && typeof res.body.total === 'number') ? res.body.total : undefined,
                currency: 'CAD',
                content_type: 'product',
                num_items: items.reduce(function(a, it) { return a + (parseInt(it.qty, 10) || 0); }, 0) || undefined
              });
            }
          } catch (e) { /* tracking must never block the redirect to payment */ }
          try { if (typeof window.spCartSent === 'function') window.spCartSent(); } catch (e) {}
          // The tote's code is on this order now. The cart keeps it in case
          // they come back from payment; the saved claim is let go so a later
          // order does not pick it up again.
          try { localStorage.removeItem('sp_tote_claim'); } catch (e) {}
          window.location.href = res.body.payment_url;
        } else if (res.body && res.body.reason === 'promo_invalid') {
          // The OS refused the free tote (offer ended, code not for this
          // email, or they have ordered before). Take it off and let them pay;
          // never leave them stuck behind a tote.
          restoreBtn();
          try { spToteRemove(); } catch (e) {}
          alert((res.body.error || 'The free tote could not be added.') + '\n\n' +
                spLcT('quote.tote.offagain', 'We took the free tote off this order. Tap Pay now again to continue.'));
          return;
        } else {
          throw new Error((res.body && res.body.error) || 'Checkout is temporarily unavailable.');
        }
      }).catch(function(err) {
        restoreBtn();
        // A rush the OS just refused (stock moved since the page asked): ask
        // again so the page stops offering it.
        try { _spRush.sig = null; spRushRefresh(); } catch (e) {}
        alert('We couldn’t start secure checkout: ' + ((err && err.message) || err) +
              '\n\nYou can still submit the form below to request a quote and we’ll send a payment link.');
      });
    }

    // =========================================================================
    // LIVE MOCKUP CUSTOMIZER — drag + scale artwork on the chosen garment and
    // bake a photoreal preview via the public /api/shop/compose endpoint. The
    // same normalized {x,y,w} box the operator editor uses; the server runs the
    // identical sharp composite, so the preview matches the finished mockup.
    // Optional: a customer can order without it; if they bake one it rides
    // along on the order line (items[].mockups[]).
    // =========================================================================
    var SHOP_COMPOSE_API = 'https://singhsprint-crm.vercel.app/api/shop/compose';
    // Side-view sleeve render — pre-bake placeholder + fallback. The photoreal,
    // colour-matched sleeve is produced server-side by /api/shop/compose
    // (sleeve-ai); this gives the sleeve tab a side-view surface before baking.
    // Fallback only. These are generic white-tee sleeve crops with a
    // "Placeholder preview" badge burned in — they are NOT what the server
    // composites on, and staging art on them is what made sleeve previews
    // look nothing like the finished mockup. Real staging image below.
    var SP_SLEEVE_RENDER   = '/images/sleeve-left.png?v=2';
    var SP_SLEEVE_RENDER_R = '/images/sleeve-right.png?v=2';

    // The colour-matched side blank the sleeve pipeline actually paints on,
    // cached server-side per (colour, side). Fetching it here means the
    // customer drags on the same pixels /api/shop/compose will use, and the
    // box they produce is already in that image's coordinate space.
    var SP_SLEEVE_BLANK_API = 'https://singhsprint-crm.vercel.app/api/shop/sleeve-blank';
    var _spSleeveBlanks   = {};   // "<colorId>|<side>" -> {url,marker} | null
    var _spSleeveBlankReq = {};   // in-flight promises, so tabs don't refetch
    function spSleeveSide(pid) { return /right/i.test(pid) ? 'right' : 'left'; }
    // Neutral inside-collar holding image. No catalog photo shows the inside
    // of a collar and the AI blank takes ~15s on a cold colour; falling back
    // to the FRONT photo showed a chest shot while placing a neck label.
    function spShade(hex, amt) {
      var h = String(hex || '#cccccc').replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      if (!/^[0-9a-f]{6}$/i.test(h)) h = 'cccccc';
      var n = parseInt(h, 16);
      var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      var t = amt < 0 ? 0 : 255, k = Math.abs(amt);
      r = Math.round(r + (t - r) * k);
      g = Math.round(g + (t - g) * k);
      b = Math.round(b + (t - b) * k);
      return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    var _spNeckPh = {};
    function spNeckPlaceholder(hex) {
      hex = hex || '#cccccc';
      if (_spNeckPh[hex]) return _spNeckPh[hex];
      var panel = spShade(hex, 0.08), lo = spShade(hex, -0.06),
          band = spShade(hex, -0.16), rib = spShade(hex, 0.12), edge = 'rgba(0,0,0,.13)';
      var svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">' +
          '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="' + panel + '"/><stop offset="1" stop-color="' + lo + '"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="800" fill="#f4f3f1"/>' +
          '<path d="M70 300 Q90 246 150 236 L650 236 Q710 246 730 300 L748 720 Q400 752 52 720 Z" ' +
            'fill="url(#g)" stroke="' + edge + '" stroke-width="2"/>' +
          '<path d="M158 244 Q400 330 642 244" fill="none" stroke="' + band + '" stroke-width="54" stroke-linecap="round"/>' +
          '<path d="M158 244 Q400 330 642 244" fill="none" stroke="' + rib + '" stroke-width="54" stroke-dasharray="2.5 10" opacity=".38"/>' +
          '<path d="M158 217 Q400 303 642 217" fill="none" stroke="' + edge + '" stroke-width="1.5"/>' +
          '<path d="M158 271 Q400 357 642 271" fill="none" stroke="' + edge + '" stroke-width="1.5"/>' +
          '<path d="M158 271 Q400 357 642 271 L642 316 Q400 402 158 316 Z" fill="rgba(0,0,0,.07)"/>' +
        '</svg>';
      var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      _spNeckPh[hex] = url;
      return url;
    }
    /** Which generated view a placement needs, or null if it needs neither. */
    function spBlankView(pid) {
      if (pid === 'neck-tag') return 'neck';
      return /sleeve/i.test(pid || '') ? 'sleeve' : null;
    }
    function spSleeveBlank(colorId, side, view) {
      if (!colorId) return Promise.resolve(null);
      view = view || 'sleeve';
      var key = colorId + '|' + side + '|' + view;
      if (Object.prototype.hasOwnProperty.call(_spSleeveBlanks, key)) return Promise.resolve(_spSleeveBlanks[key]);
      if (_spSleeveBlankReq[key]) return _spSleeveBlankReq[key];
      var pr = fetch(SP_SLEEVE_BLANK_API + '?color_id=' + encodeURIComponent(colorId) + '&side=' + side + '&view=' + view)
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(j) {
          var v = (j && j.url) ? { url: j.url, marker: j.marker || null } : null;
          // Success only — a transient 404 must not pin this session to the
          // placeholder render for good.
          if (v) _spSleeveBlanks[key] = v; else delete _spSleeveBlankReq[key];
          return v;
        })
        .catch(function() { delete _spSleeveBlankReq[key]; return null; });
      _spSleeveBlankReq[key] = pr;
      return pr;
    }

    // Upload each File at most once (compose needs a server-fetchable URL/path,
    // not a blob: URL). Cached by File identity.
    var __spUploadCache = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
    function spUploadDesignOnce(file) {
      if (!file) return Promise.resolve(null);
      if (__spUploadCache && __spUploadCache.has(file)) return Promise.resolve(__spUploadCache.get(file));
      return uploadDesignFile(file).then(function(r) {
        var info = { path: (r && (r.path || r.key)) || null, signed_url: (r && (r.signed_url || r.url || r.signedUrl)) || null };
        if (__spUploadCache) __spUploadCache.set(file, info);
        return info;
      });
    }

    // Which garment side a placement renders on — mirrors viewFor() server-side.
    function spSideFor(p) { p = (p || '').toLowerCase(); if (/back/.test(p)) return 'back'; if (/sleeve/.test(p)) return 'side'; return 'front'; }

    // Cart item arrived with baked mockups (e.g. customized in the catalog
    // modal)? Drives the green "mockup ready" thumbnail + button at render time.
    function spCartHasMockup(it) { return !!(it && Array.isArray(it.mockups) && it.mockups.length); }
    // Prefer the front-side mockup as the row thumbnail; fall back to first
    // baked mockup, then the bare hero render.
    function spCartThumbSrc(it) {
      if (spCartHasMockup(it)) {
        var front = it.mockups.filter(function(m){ return spSideFor(m.placement) === 'front'; })[0] || it.mockups[0];
        if (front && front.url) return front.url;
      }
      return it.hero_url || '';
    }

    // Seed a sensible default {x,y,w} from the placement preset's centre + size.
    function spDefaultBox(presetId) {
      // Sleeve placements preview on the standard tee render — seed the box
      // over the correct sleeve (left vs right) instead of using the chest-
      // tuned preset centre.
      if (/sleeve/i.test(presetId)) {
        var isRight = /right/i.test(presetId);
        // Provisional only — tuned for the static placeholder render. Once
        // /api/shop/sleeve-blank returns the real blank we reseed this from
        // its marker rect, which is the actual print zone on that garment.
        return { x: isRight ? 0.32 : 0.48, y: 0.35, w: 0.20 };
      }
      var pre = placementPresets[presetId] || {};
      var sizeW = { 'left-chest': 0.18, 'right-chest': 0.18, 'small': 0.16, 'medium': 0.34, 'large': 0.5, 'xl': 0.62 };
      var w = sizeW[pre.size] || 0.3;
      var cx = (typeof pre.cx === 'number') ? pre.cx : 0.5;
      var cy = (typeof pre.cy === 'number') ? pre.cy : 0.4;
      return { x: Math.max(0, Math.min(1 - w, cx - w / 2)), y: Math.max(0, Math.min(1 - w, cy - w / 2)), w: w };
    }

    function spInjectCustomizerCSS() {
      if (document.getElementById('spCustomizerCSS')) return;
      var st = document.createElement('style');
      st.id = 'spCustomizerCSS';
      st.textContent =
        '.sp-cz-overlay{position:fixed;inset:0;background:rgba(15,15,15,.82);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}' +
        '.sp-cz{background:#1a1a1a;border:1px solid #333;border-radius:18px;width:100%;max-width:560px;max-height:94vh;overflow:auto;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
        '.sp-cz-h{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #2a2a2a}' +
        '.sp-cz-h h3{font-family:inherit;font-size:1rem;font-weight:700;margin:0}' +
        '.sp-cz-x{background:transparent;border:none;color:#aaa;font-size:1.4rem;line-height:1;cursor:pointer;padding:4px 8px}' +
        '.sp-cz-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:14px 20px 0}' +
        '.sp-cz-tab{background:#262626;border:1px solid #333;color:#ccc;border-radius:50px;padding:6px 12px;font-size:.78rem;font-weight:600;cursor:pointer}' +
        '.sp-cz-tab.active{background:#e8ff3c;color:#1a1a1a;border-color:#e8ff3c}' +
        '.sp-cz-tab:disabled{opacity:.4;cursor:not-allowed}' +
        '.sp-cz-stage{position:relative;margin:14px 20px;background:#fff;border-radius:12px;overflow:hidden;aspect-ratio:1/1;width:calc(100% - 40px);touch-action:none;user-select:none}' +
        '.sp-cz-garment{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}' +
        '.sp-cz-art{position:absolute;cursor:move;touch-action:none;user-select:none;-webkit-user-drag:none}' +
        // Marks a generated garment view so it is never read as catalog
        // photography. Sleeve and inside-neck shots do not exist as supplier
        // photos; we generate them, colour-matched, per colour.
        '.sp-cz-render{position:absolute;left:8px;bottom:8px;z-index:5;background:rgba(26,26,26,.72);' +
          'color:#fff;font-size:.6rem;font-weight:600;letter-spacing:.03em;text-transform:uppercase;' +
          'padding:3px 7px;border-radius:5px;cursor:help}' +
        '.sp-cz-ctl{padding:4px 20px 0}' +
        '.sp-cz-row{display:flex;align-items:center;gap:10px;margin:10px 0;font-size:.85rem;color:#ddd}' +
        '.sp-cz-row input[type=range]{flex:1;accent-color:#e8ff3c}' +
        // 4-way background key-out control. Mirrors the operator modal
        // (CustomizeMockupModal.tsx) so the customer and the shop are choosing
        // from the same options, described the same way.
        '.sp-cz-bgl{font-size:.68rem;text-transform:uppercase;letter-spacing:.06em;color:#8a8a8a;margin:12px 0 6px}' +
        '.sp-cz-bgs{display:flex;gap:6px;flex-wrap:wrap}' +
        '.sp-cz-bgb{background:#262626;border:1px solid #333;color:#ccc;border-radius:50px;padding:6px 13px;font-size:.78rem;font-weight:600;cursor:pointer;font-family:inherit}' +
        '.sp-cz-bgb:hover{border-color:#555;color:#eee}' +
        '.sp-cz-bgb.active{background:#e8ff3c;color:#1a1a1a;border-color:#e8ff3c}' +
        '.sp-cz-bgh{font-size:.72rem;color:#8a8a8a;margin:7px 0 2px;min-height:2.2em}' +
        '.sp-cz-foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:14px 20px 20px;border-top:1px solid #2a2a2a;margin-top:8px}' +
        '.sp-cz-btn{border:none;border-radius:50px;padding:11px 18px;font-weight:700;font-size:.86rem;cursor:pointer;font-family:inherit}' +
        '.sp-cz-btn--primary{background:#e8ff3c;color:#1a1a1a}' +
        '.sp-cz-btn--ghost{background:transparent;color:#ccc;border:1px solid #444}' +
        '.sp-cz-btn:disabled{opacity:.5;cursor:not-allowed}' +
        '.sp-cz-status{font-size:.78rem;color:#9a9a9a;flex:1;min-width:120px}' +
        '.sp-cz-spin{width:16px;height:16px;border:2px solid #555;border-top-color:#e8ff3c;border-radius:50%;display:inline-block;vertical-align:middle;margin-right:6px;animation:spCzSpin .8s linear infinite}' +
        '@keyframes spCzSpin{to{transform:rotate(360deg)}}' +
        // Sticky footer so the action buttons are always reachable under the
        // tall square stage. Header sticky too so the title/close stay put.
        '.sp-cz-h{position:sticky;top:0;background:#1a1a1a;z-index:2}' +
        '.sp-cz-foot{position:sticky;bottom:0;background:#1a1a1a;z-index:2}' +
        // Desktop: cap the square stage by viewport height so the size slider
        // and action buttons stay on-screen without scrolling.
        '@media (min-width:561px){.sp-cz-stage{width:min(calc(100% - 40px),50vh);height:auto;margin-left:auto;margin-right:auto}}' +
        // Mobile: full-bleed sheet, square stage capped to keep controls in
        // view, and stacked full-width buttons (primary on top).
        '@media (max-width:560px){' +
          '.sp-cz-overlay{padding:0;align-items:stretch}' +
          '.sp-cz{max-width:none;max-height:100vh;height:100vh;border-radius:0;display:flex;flex-direction:column}' +
          // Square, like the picture the server draws on. A wide stage with a
          // letterboxed garment put the logo further right and larger than it prints.
          '.sp-cz-stage{aspect-ratio:1/1;width:min(calc(100% - 40px),56vh);height:auto;margin-left:auto;margin-right:auto;flex:0 0 auto}' +
          '.sp-cz-foot{flex-wrap:wrap}' +
          '.sp-cz-status{flex:1 0 100%;order:1;margin-bottom:4px}' +
          '.sp-cz-btn{flex:1;order:2;padding:13px 16px;font-size:.92rem}' +
          '.sp-cz-btn--primary{order:1;flex:1 0 100%}' +
        '}';
      document.head.appendChild(st);
    }

    // opts: { colorId, garment:{front,back,side}, colorHex, placements:[presetId], fileFor:fn(presetId)->File|null,
    //         initial:{boxes,bgKey,removeBg}, sessionId, onDone:fn(result) }
    // result: { mockups:[{placement,url}], boxes:{}, bgKey, removeBg, design:{path,signed_url} }
    //
    // bgKey is the background key-out mode — 'off' | 'auto' | 'white' | 'black',
    // the same four the operator has in CustomizeMockupModal.tsx. `removeBg` is
    // still returned (bgKey !== 'off') because persisted carts and the order
    // line both carry the older boolean; new code should read bgKey.
    function spOpenCustomizer(opts) {
      spInjectCustomizerCSS();
      var placements = (opts.placements || []).filter(Boolean);
      if (!placements.length) placements = ['center-chest'];

      // Resolve the design File per placement. Each placement only previews the
      // art that was actually uploaded for it — placements without their own art
      // stay blank (no fallback), so e.g. a front-only design never bleeds onto
      // the back tab.
      var firstFile = null;
      var fileByP = {};
      // Already-uploaded art (server path/signed_url, no File in memory) per
      // placement — e.g. an item customized in the catalog modal that's now
      // being re-edited. Lets the editor preview + re-compose without a File.
      var existByP = {};
      var anyArt = false;
      placements.forEach(function(p) {
        var f = opts.fileFor ? opts.fileFor(p) : null;
        if (f instanceof File) { fileByP[p] = f; if (!firstFile) firstFile = f; }
        var ex = opts.existingDesignFor ? opts.existingDesignFor(p) : null;
        if (ex && (ex.path || ex.signed_url)) existByP[p] = ex;
        if (fileByP[p] || existByP[p]) anyArt = true;
      });
      if (!anyArt) {
        alert('Add your artwork first (the upload field), then tap “Customize & preview”.');
        return;
      }
      // A placement has art if it has an in-memory File OR a persisted design.
      function hasArt(p) { return (fileByP[p] instanceof File) || !!existByP[p]; }

      // 2026-11-18: ask where to send the mockup before opening it, once per
      // browser (SP_UPLOADS, components.js). The answer rides on every upload,
      // so artwork that never turns into a request still has someone to call.
      // Skipped when the quote form already has their email or phone.
      if (!opts.__contactAsked && window.SP_UPLOADS && typeof window.SP_UPLOADS.askContactThen === 'function') {
        var asked = window.SP_UPLOADS.askContactThen(function () { opts.__contactAsked = true; spOpenCustomizer(opts); });
        if (asked) return;
      }

      var boxes = {};
      placements.forEach(function(p) {
        boxes[p] = (opts.initial && opts.initial.boxes && opts.initial.boxes[p]) || spDefaultBox(p);
      });
      // placement -> real staging image URL, filled in asynchronously.
      var sleeveBlank  = {};
      // Don't stomp a box the customer has already touched when the blank
      // lands a second later.
      var userMovedBox = {};
      placements.forEach(function(p) {
        var _v = spBlankView(p);
        if (!_v) return;
        spSleeveBlank(opts.colorId, spSleeveSide(p), _v).then(function(info) {
          if (!info || !info.url) return;      // generation failed - keep placeholder
          sleeveBlank[p] = info.url;
          var hadSaved = !!(opts.initial && opts.initial.boxes && opts.initial.boxes[p]);
          if (info.marker && !hadSaved && !userMovedBox[p]) {
            boxes[p] = { x: info.marker.x, y: info.marker.y, w: info.marker.w };
          }
          try { paint(); } catch (_) {}
        });
      });
      // Background key-out mode. Accepts the new bgKey and falls back to the
      // legacy boolean, which maps to 'auto' — corner-sampling is what those
      // older carts actually got, so a re-edit reproduces their mockup.
      var BG_KEYS = ['off', 'white', 'black', 'auto'];
      var bgKey = (function() {
        var init = opts.initial || {};
        if (typeof init.bgKey === 'string' && BG_KEYS.indexOf(init.bgKey) >= 0) return init.bgKey;
        return init.removeBg ? 'auto' : 'off';
      })();
      function bgOn() { return bgKey !== 'off'; }
      // Which tab the editor opens on. Defaults to the first placement, but a
      // caller can name one — the per-design "Customize" button on a cart row's
      // upload card opens the editor already on THAT design's tab, instead of
      // dropping the customer on the first tab to find it themselves.
      // Falls back to 0 when the named placement isn't in this line or has no
      // art, so a stale id can never open an empty tab.
      var active = (function () {
        var want = opts.startPlacement;
        if (!want) return 0;
        var i = placements.indexOf(want);
        return (i >= 0 && hasArt(want)) ? i : 0;
      })();
      var objURLs = {};
      function artURL(p) {
        var f = fileByP[p];
        if (f) {
          if (!objURLs[f.name + f.size]) objURLs[f.name + f.size] = URL.createObjectURL(f);
          return objURLs[f.name + f.size];
        }
        // No File — preview the already-uploaded art via its signed URL.
        if (existByP[p] && existByP[p].signed_url) return existByP[p].signed_url;
        return '';
      }
      // Browser twin of the server's remove-bg 'global' colour key (same
      // constants, same maths), so the stage shows what compose will paint.
      // Replaces nothing — the quote stage previously showed RAW artwork and
      // the customer had to press "Preview on garment" to see the key-out.
      var SP_BG_HARD = 55, SP_BG_SOFT = 140;
      function spBgTarget(key, data, w, h) {
        if (key === 'white') return { r: 255, g: 255, b: 255 };
        if (key === 'black') return { r: 0, g: 0, b: 0 };
        var c = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
        return {
          r: (data[c[0]]     + data[c[1]]     + data[c[2]]     + data[c[3]])     / 4,
          g: (data[c[0] + 1] + data[c[1] + 1] + data[c[2] + 1] + data[c[3] + 1]) / 4,
          b: (data[c[0] + 2] + data[c[1] + 2] + data[c[2] + 2] + data[c[3] + 2]) / 4
        };
      }
      function spKeyOut(data, w, h, key) {
        var t = spBgTarget(key, data, w, h);
        var band = Math.max(1, SP_BG_SOFT - SP_BG_HARD);
        for (var q = 0; q < data.length; q += 4) {
          var dr = data[q] - t.r, dg = data[q + 1] - t.g, db = data[q + 2] - t.b;
          var d = Math.sqrt(dr * dr + dg * dg + db * db);
          if (d <= SP_BG_HARD) data[q + 3] = 0;
          else if (d < SP_BG_SOFT) data[q + 3] = Math.round(data[q + 3] * ((d - SP_BG_HARD) / band));
        }
      }
      var keyedByP = {};   // "<placement>|<mode>" -> data URL
      function spArtSrc(p, cb) {
        var base = artURL(p);
        if (!base || bgKey === 'off') return cb(base);
        var ck = p + '|' + bgKey;
        if (keyedByP[ck]) return cb(keyedByP[ck]);
        var img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function () {
          try {
            var c = document.createElement('canvas');
            c.width = img.naturalWidth; c.height = img.naturalHeight;
            var g = c.getContext('2d');
            g.drawImage(img, 0, 0);
            var id = g.getImageData(0, 0, c.width, c.height);
            spKeyOut(id.data, c.width, c.height, bgKey);
            g.putImageData(id, 0, 0);
            keyedByP[ck] = c.toDataURL('image/png');
          } catch (_) { keyedByP[ck] = base; }   // tainted canvas -> show raw
          cb(keyedByP[ck]);
        };
        img.onerror = function () { cb(base); };
        img.src = base;
      }

      function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

      var overlay = document.createElement('div');
      overlay.className = 'sp-cz-overlay';
      overlay.innerHTML =
        '<div class="sp-cz" role="dialog" aria-modal="true">' +
          '<div class="sp-cz-h"><h3>Customize your mockup</h3><button type="button" class="sp-cz-x" aria-label="Close">×</button></div>' +
          '<div class="sp-cz-tabs"></div>' +
          '<div class="sp-cz-stage"><img class="sp-cz-garment" alt="garment"/><img class="sp-cz-art" alt="your design" draggable="false"/>' +
            '<span class="sp-cz-render" style="display:none" title="This view is generated to show placement. The garment colour is matched to your pick; it is not a photograph of the printed item.">Render - placement guide</span>' +
          '</div>' +
          '<div class="sp-cz-ctl">' +
            '<div class="sp-cz-row"><span>Size</span><input type="range" min="0.08" max="0.9" step="0.01"></div>' +
            '<div class="sp-cz-bgl"></div>' +
            '<div class="sp-cz-bgs" role="group"></div>' +
            '<p class="sp-cz-bgh"></p>' +
          '</div>' +
          '<div class="sp-cz-foot">' +
            '<span class="sp-cz-status">Drag your logo into place and set the size.</span>' +
            '<button type="button" class="sp-cz-btn sp-cz-btn--primary sp-cz-done">Use this mockup</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(overlay);
      // Scroll-lock that preserves position. Just toggling body overflow leaves
      // mobile Safari scrolled/shifted ("page off the screen") after close, so
      // pin the body at the current scroll offset and restore it on close.
      var _lockY = window.scrollY || window.pageYOffset || 0;
      var _prevBody = { position: document.body.style.position, top: document.body.style.top, left: document.body.style.left, right: document.body.style.right, width: document.body.style.width, overflow: document.body.style.overflow };
      document.body.style.position = 'fixed';
      document.body.style.top = (-_lockY) + 'px';
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';

      var tabsEl  = overlay.querySelector('.sp-cz-tabs');
      var garImg  = overlay.querySelector('.sp-cz-garment');
      var artImg  = overlay.querySelector('.sp-cz-art');
      var stage   = overlay.querySelector('.sp-cz-stage');
      var renderTagEl = overlay.querySelector('.sp-cz-render');
      var slider  = overlay.querySelector('input[type=range]');
      var bgLabEl = overlay.querySelector('.sp-cz-bgl');
      var bgSegEl = overlay.querySelector('.sp-cz-bgs');
      var bgHelpEl= overlay.querySelector('.sp-cz-bgh');
      var statusEl= overlay.querySelector('.sp-cz-status');
      var doneBtn = overlay.querySelector('.sp-cz-done');
      // Same copy as the operator modal, so a customer and a rep discussing a
      // mockup are describing the same thing.
      function czT(key, fallback) {
        var v = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
        return v || fallback;
      }
      function bgHelpText() {
        if (bgKey === 'off') return czT('quote.cz.bg.help.off', 'Artwork kept as-is.');
        if (bgKey === 'auto') return czT('quote.cz.bg.help.auto', 'Knocks out the colour sampled from the artwork corners, everywhere.');
        return czT('quote.cz.bg.help.' + bgKey, 'Knocks out ' + bgKey + ' everywhere in the artwork.');
      }
      function renderBg() {
        bgLabEl.textContent = czT('quote.cz.bg.label', 'Remove background colour');
        bgSegEl.setAttribute('aria-label', bgLabEl.textContent);
        bgSegEl.innerHTML = '';
        BG_KEYS.forEach(function(k) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sp-cz-bgb' + (k === bgKey ? ' active' : '');
          b.setAttribute('aria-pressed', k === bgKey ? 'true' : 'false');
          b.textContent = czT('quote.cz.bg.' + k, k.charAt(0).toUpperCase() + k.slice(1));
          b.onclick = function() {
            if (bgKey === k) return;
            bgKey = k;
            renderBg();
            // The baked previews were rendered with the previous mode, so drop
            // them: "Use this mockup" must never save an image that doesn't
            // match the mode the customer is looking at.
            bakedMockups = [];
            paint();
            setBusy(false, czT('quote.cz.bg.restage', 'Background mode changed - tap “Preview on garment” again.'));
          };
          bgSegEl.appendChild(b);
        });
        bgHelpEl.textContent = bgHelpText();
      }

      var bakedMockups = []; // [{placement,url}]

      function curP() { return placements[Math.min(active, placements.length - 1)]; }
      function renderTabs() {
        tabsEl.innerHTML = '';
        placements.forEach(function(p, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sp-cz-tab' + (i === active ? ' active' : '');
          b.textContent = (placementPresets[p] && placementPresets[p].label) || p;
          b.onclick = function() { active = i; paint(); };
          tabsEl.appendChild(b);
        });
      }
      function garmentFor(p) {
        var g = opts.garment || {};
        var side = spSideFor(p);
        if (p === 'neck-tag') {
          // Always the generated blank once it lands; a neutral colour-matched
          // collar drawing (not the chest photo) while it generates.
          return sleeveBlank[p] || spNeckPlaceholder(opts.colorHex || g.hex);
        }
        // NOT `&& !g.side`: the catalog's photographed side view is a
        // three-quarter full-body shot with no marker, and compose paints on
        // the AI blank regardless — staging on the photo put the artwork off
        // the sleeve and the composite came back on a different image.
        if (side === 'side') {
          // The colour-matched blank once it arrives; the generic render only
          // while it's loading, or if generation failed. Staging on the same
          // image the server paints on is the whole point — before this, the
          // customer positioned art on a white placeholder and the composite
          // came back as a different garment entirely.
          return sleeveBlank[p] || (/right/i.test(p) ? SP_SLEEVE_RENDER_R : SP_SLEEVE_RENDER);
        }
        return g[side] || g.front || g.back || g.side || '';
      }
      function paint() {
        var p = curP();
        renderTabs();
        var gp = garmentFor(p);
        garImg.src = gp ? (typeof imgUrl === 'function' ? imgUrl(gp) : gp) : '';
        garImg.style.display = gp ? '' : 'none';
        // Only the generated views get the badge. Chest and back are real
        // supplier photography and labelling those a render would be a lie in
        // the other direction.
        if (renderTagEl) renderTagEl.style.display = (gp && spBlankView(p)) ? '' : 'none';
        if (hasArt(p)) {
          spArtSrc(p, function (src) { artImg.src = src; });
          artImg.style.display = '';
          slider.disabled = false;
          slider.value = boxes[p].w;
          positionArt();
          statusEl.textContent = 'Drag your logo into place and set the size.';
        } else {
          // No design uploaded for this placement — show the blank garment only.
          artImg.src = '';
          artImg.style.display = 'none';
          slider.disabled = true;
          var lbl = (placementPresets[p] && placementPresets[p].label) || p;
          statusEl.textContent = 'No design uploaded for ' + lbl + ' yet - upload one to customize it.';
        }
      }
      function positionArt() {
        var b = boxes[curP()];
        artImg.style.left   = (b.x * 100) + '%';
        artImg.style.top    = (b.y * 100) + '%';
        artImg.style.width  = (b.w * 100) + '%';
        artImg.style.height = 'auto';
      }

      // Drag.
      var grab = null;
      function frac(e) {
        var r = stage.getBoundingClientRect();
        return { px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height };
      }
      artImg.addEventListener('pointerdown', function(e) {
        var b = boxes[curP()]; var f = frac(e);
        grab = { dx: f.px - b.x, dy: f.py - b.y };
        try { artImg.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
      });
      // Track moves + release on the WINDOW, not just the captured art image.
      // On mobile the pointer capture can be lost mid-drag (a system gesture
      // interrupts the touch), and the pointerup/pointercancel then never reach
      // artImg — leaving the logo stuck to the finger. Window-level handlers
      // guarantee the drag both follows and, crucially, always ends. They're
      // removed in close() so repeated opens don't pile up listeners.
      function onCzMove(e) {
        if (!grab) return;
        userMovedBox[curP()] = true;
        var b = boxes[curP()]; var f = frac(e);
        b.x = clamp(f.px - grab.dx, 0, 1 - b.w);
        b.y = clamp(f.py - grab.dy, 0, 1 - 0.02);
        positionArt();
      }
      function endDrag() { grab = null; }
      window.addEventListener('pointermove', onCzMove);
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
      artImg.addEventListener('lostpointercapture', endDrag);

      slider.addEventListener('input', function() {
        userMovedBox[curP()] = true;
        var b = boxes[curP()]; var n = Number(slider.value);
        b.w = n; b.x = clamp(b.x, 0, 1 - n); positionArt();
      });

      function setBusy(busy, msg) {
        doneBtn.disabled = busy;
        statusEl.innerHTML = (busy ? '<span class="sp-cz-spin"></span>' : '') + (msg || '');
      }
      function close() {
        Object.keys(objURLs).forEach(function(k) { try { URL.revokeObjectURL(objURLs[k]); } catch (_) {} });
        // Restore the exact pre-open body styles, then jump back to where the
        // page was scrolled so the layout never ends up shifted off-screen.
        document.body.style.position = _prevBody.position;
        document.body.style.top = _prevBody.top;
        document.body.style.left = _prevBody.left;
        document.body.style.right = _prevBody.right;
        document.body.style.width = _prevBody.width;
        document.body.style.overflow = _prevBody.overflow;
        window.scrollTo(0, _lockY);
        // Drop the window-level drag listeners added for the customizer so they
        // don't accumulate across opens or fire after the overlay is gone.
        window.removeEventListener('pointermove', onCzMove);
        window.removeEventListener('pointerup', endDrag);
        window.removeEventListener('pointercancel', endDrag);
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        // Hand control back to whoever opened us. window.scrollTo above restores
        // the pre-open scroll position, so anything that wants to move the page
        // has to run AFTER it — hence a hook here rather than at the call site.
        if (typeof opts.onClose === 'function') { try { opts.onClose(); } catch (_) {} }
      }
      overlay.querySelector('.sp-cz-x').onclick = close;
      overlay.addEventListener('click', function(e) { if (e.target === overlay) close(); });

      // Resolve the server path/url for a placement: upload its File if there
      // is one, else use the already-uploaded (persisted) design as-is.
      function designForPlacement(p) {
        if (fileByP[p] instanceof File) return spUploadDesignOnce(fileByP[p]);
        if (existByP[p]) return Promise.resolve({ path: existByP[p].path || null, signed_url: existByP[p].signed_url || null });
        return Promise.resolve(null);
      }
      // The primary design returned to onDone — the first placement's File
      // upload when present, else its persisted design (no re-upload needed).
      function primaryDesign() {
        if (firstFile) return spUploadDesignOnce(firstFile);
        var p0 = placements.filter(hasArt)[0];
        return p0 ? designForPlacement(p0) : Promise.resolve(null);
      }

      // Bake every placement that has art, via /api/shop/compose.
      function bakeAll() {
        if (!opts.colorId) { alert('Pick a garment colour first.'); return Promise.resolve([]); }
        setBusy(true, 'Rendering your mockup…');
        var design = null;
        var results = [];
        // Resolve the primary design once, then compose each placement
        // sequentially (gentle on the rate-limited endpoint). Each placement
        // re-composes from the art it actually has — an uploaded File or the
        // already-uploaded persisted design — so editing never needs a re-upload.
        return primaryDesign().then(function(info) {
          design = info;
          if (!info || (!info.path && !info.signed_url)) throw new Error('artwork unavailable');
          var chain = Promise.resolve();
          placements.forEach(function(p) {
            if (!hasArt(p)) return; // skip placements with no art
            chain = chain.then(function() {
              return designForPlacement(p).then(function(di) {
                var b = boxes[p];
                return fetch(SHOP_COMPOSE_API, {
                  method: 'POST', headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    color_id: opts.colorId, placement: p,
                    design_path: (di && di.path) || null,
                    design_url:  (di && di.signed_url) || null,
                    box: b,
                    remove_bg: bgOn(),
                    // Null when off so the server's whitelist takes its 'auto'
                    // default rather than us asserting a colour we didn't pick.
                    remove_bg_color: bgOn() ? bgKey : null,
                    session_id: opts.sessionId || null
                  })
                }).then(function(r) { return r.json().then(function(j) { return { ok: r.ok, j: j }; }); })
                  .then(function(res) {
                    if (res.ok && res.j && res.j.mockup_url) results.push({ placement: p, url: res.j.mockup_url });
                    else throw new Error((res.j && res.j.error) || 'preview failed');
                  });
              });
            });
          });
          return chain.then(function() { return { mockups: results, design: design }; });
        });
      }

      // No "Preview on garment" button: the stage applies the same colour key
      // the server will, so it already IS the mockup. "Use this mockup" still
      // bakes server-side (see doneBtn — it calls bakeAll when nothing has been
      // baked yet), so the order always carries a real composite.

      doneBtn.onclick = function() {
        // If they never previewed, bake now so the order still carries a mockup.
        var go = bakedMockups.length ? Promise.resolve({ mockups: bakedMockups, design: null }) : bakeAll();
        setBusy(true, 'Saving…');
        go.then(function(out) {
          var mocks = out.mockups || bakedMockups;
          primaryDesign().then(function(design) {
            if (typeof opts.onDone === 'function') {
              opts.onDone({ mockups: mocks, boxes: boxes, bgKey: bgKey, removeBg: bgOn(), design: design });
            }
            close();
          });
        }).catch(function(e) { setBusy(false, 'Could not save: ' + ((e && e.message) || e)); });
      };

      renderBg();
      paint();
    }

    // ---- Universal entry point + inline preview --------------------------
    // The prominent "Customize & preview" button routes to the right flow:
    // a multi-item cart customizes per row (open the first; the rest have
    // their own buttons), otherwise the single-product flow.
    function spLaunchCustomizer() {
      var hasCart = (typeof SinghsCart !== 'undefined' && SinghsCart.count && SinghsCart.count() > 0);
      if (hasCart) {
        var items = SinghsCart.read().items;
        if (items.length > 1) {
          // Point them at the per-item buttons so it's clear each item is
          // customized separately, then open the first as a head start.
          var host = document.getElementById('cartList') || document.querySelector('.cart-item');
          if (host && host.scrollIntoView) host.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        spLaunchCartCustomizer(0);
      } else {
        spLaunchSingleCustomizer();
      }
    }

    // ---- Single-product wiring -------------------------------------------
    function spSingleColor() {
      var cidEl = document.getElementById('catalogColorId');
      var cid = cidEl && cidEl.value;
      var colors = (catalogPick && catalogPick.colors) || [];
      var c = null;
      for (var i = 0; i < colors.length; i++) { if (colors[i].color_id === cid) { c = colors[i]; break; } }
      // Fall back to the first colour for PREVIEW art only -- the customizer
      // needs some garment to draw on. It must not stand in as the customer's
      // choice: returning it as `cid` defeated the "Pick a garment colour
      // first" guard and silently shipped whatever the catalog listed first.
      if (!c && colors.length) c = colors[0];
      return { cid: cid || null, color: c || {} };
    }
    function spMarkCustomized(mockups) {
      var btn = document.getElementById('spCustomizeBtn');
      if (!btn) return;
      var n = (mockups && mockups.length) || 0;
      btn.querySelector('span').textContent = n ? ('✓ Mockup ready - tap to edit' + (n > 1 ? ' (' + n + ' views)' : '')) : 'Customize & preview on the garment';
      if (n) { btn.style.background = '#143a14'; btn.style.color = '#9dff9d'; }
    }
    function spLaunchSingleCustomizer() {
      if (!catalogPick || !catalogPick.product_id) { alert('Pick a product first.'); return; }
      var sc = spSingleColor();
      if (!sc.cid) { alert('Pick a garment colour first.'); return; }
      var c = sc.color;
      var placements = [];
      try { placements = Object.values(presetByLocation || {}).filter(Boolean); } catch (e) {}
      if (!placements.length) placements = ['center-chest'];
      spOpenCustomizer({
        colorId: sc.cid,
        garment: { front: c.mockup_front_url, back: c.mockup_back_url, side: c.mockup_side_url },
        colorHex: c.hex_code,
        placements: placements,
        fileFor: function(p) { return (typeof placementFiles === 'object' && placementFiles[p] instanceof File) ? placementFiles[p] : null; },
        initial: { boxes: window.__spSingleBoxes || null, bgKey: window.__spSingleBgKey || null, removeBg: !!window.__spSingleRemoveBg },
        sessionId: (typeof SINGHS_CART_ID !== 'undefined') ? SINGHS_CART_ID : null,
        onDone: function(res) {
          window.__spSingleMockups   = res.mockups || [];
          window.__spSingleBoxes     = res.boxes;
          window.__spSingleRemoveBg  = res.removeBg;
          window.__spSingleBgKey     = res.bgKey;
          window.__spSingleDesign    = res.design || null;
          spMarkCustomized(res.mockups);
        }
      });
    }

    // ---- Cart-mode wiring -------------------------------------------------
    // `startPlacement` (optional) opens the editor on that placement's tab.
    // Passed by the per-design Customize button; omitted by the row-level one,
    // which has no particular design in mind.
    function spLaunchCartCustomizer(idx, startPlacement) {
      var items = SinghsCart.read().items;
      var it = items[idx];
      if (!it) return;
      if (!it.color_id) { alert('This item needs a colour selected first.'); return; }
      var placements = (Array.isArray(it.placements) && it.placements.length) ? it.placements.slice() : ['center-chest'];
      // The inside-neck tag is deliberately kept OUT of it.placements so the
      // engine never bills it as a print side — the neck_tag flag carries it.
      // But everything downstream is keyed by placement, so re-add it here or
      // its artwork tab, its collar preview and its recolour would all be
      // unreachable even though the design is sitting in placement_designs.
      if (it.neck_tag && placements.indexOf('neck-tag') < 0) placements.push('neck-tag');
      fetch(CATALOG_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(it.product_id))
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(d) {
          var c = {};
          var colors = (d && d.products && d.products[0] && d.products[0].colors) || [];
          for (var i = 0; i < colors.length; i++) { if (colors[i].color_id === it.color_id) { c = colors[i]; break; } }
          spOpenCustomizer({
            startPlacement: startPlacement || null,
            // Put the customer back on the garment they were editing. The cart
            // row is the anchor, not the upload card, because the card is
            // re-rendered on close and the old node would be detached.
            onClose: function () {
              setTimeout(function () {
                var row = document.querySelector('.cart-item[data-idx="' + idx + '"]');
                if (row && row.scrollIntoView) {
                  try { row.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
                }
              }, 60);
            },
            colorId: it.color_id,
            garment: { front: c.mockup_front_url || it.hero_url, back: c.mockup_back_url, side: c.mockup_side_url },
            colorHex: c.hex_code,
            placements: placements,
            fileFor: function(p) {
              if (typeof cartItemFiles !== 'object' || !cartItemFiles) return null;
              // Only the art uploaded for THIS placement — no fallback to another
              // placement's file, so one design never bleeds onto the others.
              var k = idx + '_' + p;
              return (cartItemFiles[k] instanceof File) ? cartItemFiles[k] : null;
            },
            // Art already uploaded in the catalog modal (or a prior edit) lives
            // on the cart item as a server path/signed_url — no File in memory.
            // Hand it back so the editor can preview + re-compose without forcing
            // a re-upload. Per-placement first, then the primary as a fallback
            // for the first placement only.
            existingDesignFor: function(p) {
              if (it.placement_designs && it.placement_designs[p] && it.placement_designs[p].path) {
                return { path: it.placement_designs[p].path, signed_url: it.placement_designs[p].signed_url || null };
              }
              if (p === placements[0] && it.design_path) {
                return { path: it.design_path, signed_url: it.design_url || null };
              }
              return null;
            },
            // NOTE: this customizer still applies ONE key-out mode to the whole
            // line — it has a single control, unlike the catalog modal, which is
            // now per placement. Seed it from the first keyed print so it opens
            // on something true rather than on 'auto'. Opening it and saving
            // therefore flattens the line to one mode; onDone below rewrites
            // design_bg_keys to match so the two never disagree afterwards.
            initial: (function () {
              var first = placements.filter(function (p) { return bgKeyFor(it, p) !== 'off'; })[0];
              var k = first ? bgKeyFor(it, first) : null;
              return { boxes: it.design_boxes || null, bgKey: k, removeBg: !!k };
            })(),
            sessionId: (typeof SINGHS_CART_ID !== 'undefined') ? SINGHS_CART_ID : null,
            onDone: function(res) {
              SinghsCart.updateSilent(idx, {
                mockups: res.mockups || [],
                design_boxes: res.boxes,
                design_remove_bg: res.removeBg,
                // Recorded on the cart item so production knows WHICH key-out
                // was approved, not just that one was.
                design_remove_bg_color: res.bgKey,
                // This customizer edits the whole line with one mode, so the
                // per-placement map becomes that mode everywhere. Leaving the
                // old map in place would have it contradict the scalars.
                design_bg_keys: (function () {
                  if (!res.removeBg || !res.bgKey) return undefined;
                  var out = {};
                  placements.forEach(function (p) { out[p] = res.bgKey; });
                  return out;
                })(),
                design_url: (res.design && res.design.signed_url) || it.design_url || null,
                design_path: (res.design && res.design.path) || it.design_path || null
              });
              var n = (res.mockups && res.mockups.length) || 0;
              var b = document.getElementById('spCartCzBtn-' + idx);
              // The mockup is on the card now: the button goes with it.
              if (b && n && b.parentNode) b.parentNode.removeChild(b);
              // Swap the cart row thumbnail to the baked front mockup so the
              // customer sees their design right on the item, inline.
              if (n) {
                var front = (res.mockups.filter(function(m){ return spSideFor(m.placement) === 'front'; })[0] || res.mockups[0]);
                var thumb = document.getElementById('ci-img-' + idx);
                if (thumb && front) { thumb.src = front.url; thumb.style.objectFit = 'contain'; thumb.style.background = '#fff'; }
              }
              // Show the inline preview panel + reflect on the primary button.
              spMarkCustomized(res.mockups);
            }
          });
        })
        .catch(function() { alert('Could not load this product to customize. Please try again.'); });
    }

    // Jersey front logos use the SAME manual mockup composer as everything
    // else (drag, size, remove-bg, preview-on-garment). The logo was uploaded
    // on the /jerseys page to a URL, so we re-load it into the composer's file
    // map (cartItemFiles) and target the logo's placement, then launch.
    function spLaunchJerseyLogoCustomizer(idx) {
      var items = SinghsCart.read().items;
      var it = items[idx];
      if (!it || !it.jersey_front_logo) return;
      var logo = it.jersey_front_logo;
      var map = { left_chest: 'left-chest', center_chest: 'center-chest', full_front: 'full-front' };
      var pid = map[logo.placement] || 'center-chest';
      if (!Array.isArray(it.placements) || it.placements.indexOf(pid) < 0) {
        SinghsCart.updateSilent(idx, { placements: [pid] });
      }
      var key = idx + '_' + pid;
      if (cartItemFiles[key] instanceof File) { spLaunchCartCustomizer(idx); return; }
      if (!logo.url) { alert('Re-upload your logo on the jerseys page first, then customize it here.'); return; }
      var b = document.getElementById('jcz-' + idx);
      if (b) b.textContent = 'Loading logo…';
      fetch(logo.url).then(function(r){ return r.ok ? r.blob() : null; }).then(function(blob){
        if (!blob) { alert('Could not load your logo. Please re-upload it on the jerseys page.'); if (b) b.textContent = 'Customize logo on garment'; return; }
        cartItemFiles[key] = new File([blob], logo.filename || 'logo.png', { type: blob.type || 'image/png' });
        spLaunchCartCustomizer(idx);
        if (b) b.textContent = 'Customize logo on garment';
      }).catch(function(){ alert('Could not load your logo. Please try again.'); if (b) b.textContent = 'Customize logo on garment'; });
    }

    // Reveal the customize button whenever there's something to customize —
    // a picked single product OR items in the cart. (The router sends each to
    // the right flow.) Hide it only when there's nothing yet.
    (function() {
      var iv = setInterval(function() {
        var btn = document.getElementById('spCustomizeBtn');
        if (!btn) return;
        var hasCart = (typeof SinghsCart !== 'undefined' && SinghsCart.count && SinghsCart.count() > 0);
        var hasSingle = (typeof catalogPick !== 'undefined' && catalogPick && catalogPick.product_id);
        btn.style.display = (hasCart || hasSingle) ? 'flex' : 'none';
      }, 600);
    })();

    // Hook price calculation to size changes
    document.addEventListener('change', function(e) {
      if (e.target && e.target.closest('.size-grid input')) {
        calculatePrice();
      }
    });

    // =========================================================================
    // CATALOG HANDOFF — read ?product=<uuid>&color=<uuid> in the URL and
    // prefill the "Your pick" card if present. Falls back silently if the
    // product can't be fetched (e.g. catalog API down) so the legacy product
    // grid still works.
    // =========================================================================
    var CATALOG_API_FOR_QUOTE        = 'https://singhsprint-crm.vercel.app/api/catalog';
    var PRICING_API_FOR_QUOTE        = 'https://singhsprint-crm.vercel.app/api/pricing';
    var LIVE_MATRIX_API_FOR_QUOTE    = 'https://singhsprint-crm.vercel.app/api/pricing/live-matrix';
    var IMAGE_PROXY_FOR_QUOTE        = 'https://singhsprint-crm.vercel.app/api/image-proxy';
    // ===== SP_EMB_MIN_START ===========================================
    var REGISTRY_API_FOR_QUOTE       = 'https://singhsprint-crm.vercel.app/api/v1/registry';

    /**
     * The embroidery minimum, as the PRICING ENGINE reports it.
     *
     * This page used to carry the number as a literal `10`, twice, under a
     * comment explaining that the pricing config could not express a
     * per-method minimum. That stopped being true when embroidery got its own
     * ladder, and on 2026-09-13 the ladder gained a 5-9 rung: the engine began
     * quoting five pieces while this page went on refusing them in copy.
     *
     * Fetched once on boot. Until it lands — and if it never lands — the
     * getter returns the same 10 the CRM falls back to, because advertising a
     * minimum that is too HIGH only costs a conversation, while advertising
     * one too LOW promises a price the engine will refuse at checkout.
     */
    var _spEmbMin = null;
    function SP_EMB_MIN() { return _spEmbMin == null ? 10 : _spEmbMin; }
    (function loadEmbMin() {
      try {
        fetch(REGISTRY_API_FOR_QUOTE)
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            // Only a positive whole NUMBER is a minimum. Not a numeric
            // string: the engine sends JSON numbers, so a string means the
            // payload is not the one we think we are reading, and coercing it
            // would hide that. Anything else leaves the fallback standing,
            // which errs high — advertising too many pieces costs a
            // conversation, too few promises a price checkout will refuse.
            // Since 2026-12-07 the SITE's embroidered minimum (Settings ->
            // Shop, 10), not the ladder's lowest rung (5-9 stays for quotes
            // made by hand). Older OS deploys without the field: ladder.
            var n = d ? (Number.isInteger(d.site_min_embroidered) ? d.site_min_embroidered : d.embroidery_min_qty) : null;
            // Number.isInteger is the whole guard: it is false for a string
            // ('5'), for a fraction, for NaN and for Infinity, so one check
            // covers every malformed shape without a second that shadows it.
            // A four-clause version stood here briefly and a mutation showed
            // two of the clauses could not fail independently.
            if (Number.isInteger(n) && n > 0) _spEmbMin = n;
          })
          .catch(function () { /* fallback stands */ });
      } catch (e) { /* fallback stands */ }
    })();
    // ===== SP_EMB_MIN_END =============================================

    // S&S Activewear 403's external hotlinks — route their images through
    // our server-side proxy. Mirrors imgUrl() in catalog.html.
    function imgUrl(raw) {
      if (!raw) return '';
      if (raw.indexOf('/api/image-proxy') >= 0) return raw;     // already proxied
      if (raw.charAt(0) === '/' || raw.indexOf('singhsprint.com') >= 0) return raw;
      // SanMar's CDN 403s any request that carries our domain as Referer, so
      // its photos must go through the proxy too (it answers SanMar with a 302
      // and Referrer-Policy: no-referrer). Only S&S was listed here, so every
      // SanMar blank on the quote page -- the Nike polo card, 2026-11-06 --
      // rendered with no picture. Same hosts as catalog.js PROXIED_HOSTS.
      if (/ssactivewear\.com|sanmarcanada\.com|sanmar\.com|blanks\.ca/i.test(raw)) {
        return IMAGE_PROXY_FOR_QUOTE + '?url=' + encodeURIComponent(raw);
      }
      // Shopify CDN originals (Jerico) are up to 4000x5000 / 1.5 MB. Ask the
      // CDN for a picture the quote page can actually use.
      if (/^https:\/\/cdn\.shopify\.com\//.test(raw)) {
        var sb = raw.replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, '');
        return sb + (sb.indexOf('?') >= 0 ? '&' : '?') + 'width=900';
      }
      return raw;
    }

    // XXL+ size surcharge in CAD per piece. Hardcoded fallback only —
    // the live source of truth is the `pricing_size_modifiers` table
    // edited from the CRM at /settings/pricing → Size matrix. The map
    // below seeds the UI before the async refresh from
    // /api/pricing/size-modifiers lands; in-flight quotes use whatever
    // values were last fetched (cached for the rest of the session).
    var SIZE_SURCHARGE_CAD = { '2XL': 3, '3XL': 3, '4XL': 3, '5XL': 3 };

    // Mutable per-size surcharge in CAD per piece. Combines the matrix's
    // blank-surcharge and decoration-surcharge into a single $/unit for
    // the running total. Refreshed by spRefreshSizeSurcharges() whenever
    // context (garment / placement / method) changes. Initialized from
    // the hardcoded fallback so the form is usable instantly.
    var liveSizeSurchargeCAD = {
      'XS': 0, 'S': 0, 'M': 0, 'L': 0, 'XL': 0,
      '2XL': 3, '3XL': 3, '4XL': 3, '5XL': 3,
    };

    // Most-recent per-size breakdown returned by /api/pricing/size-modifiers.
    // The summary line under the running total reads from this so it can
    // show "Includes $X 2XL/3XL surcharge" without recomputing locally.
    var liveSizeMatrixBreakdown = null;

    function _allSizeQtys() {
      var nameToSize = { size_xs:'XS', size_s:'S', size_m:'M', size_l:'L', size_xl:'XL', size_2xl:'2XL', size_3xl:'3XL', size_4xl:'4XL', size_5xl:'5XL' };
      var out = {};
      document.querySelectorAll('.size-grid input').forEach(function(inp){
        var size = nameToSize[inp.name]; if (!size) return;
        var n = parseInt(inp.value) || 0;
        if (n > 0) out[size] = n;
      });
      return out;
    }

    // Pulls the current context (garment_type from cart_items[0] or
    // state.product, placements from presetByLocation, decoration_method
    // from state.service) into the shape /api/pricing/size-modifiers
    // expects. Used by spRefreshSizeSurcharges below.
    function _pricingContext() {
      var garment = null, placements = [], method = null;
      try {
        if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
          var it = SinghsCart.read().items[0];
          garment = it && it.garment_type || null;
          placements = (it && it.placements) || [];
        } else {
          // Single-product flow — best-effort mapping from state.product.
          var p = (state && state.product || '').toLowerCase();
          if (p.indexOf('hood') >= 0)  garment = 'hoodie';
          else if (p.indexOf('long') >= 0) garment = 'longsleeve';
          else if (p.indexOf('crew') >= 0) garment = 'crewneck';
          else if (p.indexOf('polo') >= 0) garment = 'polo';
          else if (p.indexOf('t-shirt') >= 0 || p.indexOf('tee') >= 0) garment = 'tshirt';
          placements = Object.values(presetByLocation || {});
        }
      } catch (e) {}
      try { method = (state && state.service || '').toLowerCase() || null; } catch (e) {}
      return { garment_type: garment, placements: placements, decoration_method: method };
    }

    // Async fetch of the live matrix from the CRM. Called on page boot
    // and on context change (debounced). Updates liveSizeSurchargeCAD
    // and the cached breakdown, then re-renders the running total.
    var _sizeMatrixT = null;
    function spRefreshSizeSurcharges() {
      if (_sizeMatrixT) clearTimeout(_sizeMatrixT);
      _sizeMatrixT = setTimeout(function(){
        try {
          var ctx = _pricingContext();
          // For the totalizer we only care about per-size adders, not
          // qty-weighted totals — send one-piece-per-size so the API
          // returns a clean per-unit breakdown.
          var probe = { 'XS':1,'S':1,'M':1,'L':1,'XL':1,'2XL':1,'3XL':1,'4XL':1,'5XL':1 };
          var qs = new URLSearchParams({
            size_breakdown: JSON.stringify(probe),
            garment_type:   ctx.garment_type || '',
            decoration_method: ctx.decoration_method || ''
          });
          if (ctx.placements && ctx.placements.length) qs.set('placements', ctx.placements.join(','));
          fetch('https://singhsprint-crm.vercel.app/api/pricing/size-modifiers?' + qs.toString())
            .then(function(r){ return r.ok ? r.json() : null; })
            .then(function(j){
              if (!j) return;
              // Per-side breakdown? Sum across placements. Otherwise
              // per_size is a flat array of {size, qty=1, blank, decoration, line}.
              var perSize = j.per_size || [];
              if (j.per_placement) {
                // Reduce per_placement to a per_size sum (each entry has qty=1).
                var bySize = {};
                j.per_placement.forEach(function(p){
                  if (!bySize[p.size]) bySize[p.size] = { size: p.size, qty: 1, blank_surcharge_cents: 0, decoration_surcharge_cents: 0, line_cents: 0 };
                  bySize[p.size].decoration_surcharge_cents += p.decoration_surcharge_cents || 0;
                  bySize[p.size].line_cents                += p.line_cents || 0;
                });
                // Blank surcharge is per-garment (counted once). Pull from j.total_blank_cents distributed flat across sizes we have nonzero blanks for — but simpler: probe one-per-size means blank per piece is total_blank / 9. Easier: re-query the no-placement variant or trust that the CRM API at /api/pricing/size-modifiers also accepts the multi-placement breakdown which gives per_placement (decoration only) PLUS total_blank_cents. Map blank evenly.
                Object.keys(bySize).forEach(function(s){
                  // Blank surcharge: API's total_blank_cents is for the
                  // full one-per-size probe, so dividing by 9 sizes
                  // approximates per-size blank. For the legacy 2XL+
                  // case this is wrong (only 4 sizes have nonzero) so
                  // we prefer to skip blank here when using per_placement.
                });
                // Approximate: set liveSizeSurchargeCAD from per_size if
                // present, else accumulate decoration only.
                liveSizeMatrixBreakdown = perSize;
              } else {
                liveSizeMatrixBreakdown = perSize;
              }
              if (perSize.length > 0) {
                // Reset to defaults then overwrite from API
                Object.keys(liveSizeSurchargeCAD).forEach(function(k){ liveSizeSurchargeCAD[k] = 0; });
                perSize.forEach(function(s){
                  var totalCents = (s.blank_surcharge_cents || 0) + (s.decoration_surcharge_cents || 0);
                  liveSizeSurchargeCAD[s.size] = Math.round(totalCents) / 100;
                });
                // Re-render the running total to reflect the new map.
                if (typeof updateSizeTotal === 'function') updateSizeTotal();
              }
            })
            .catch(function(){ /* silent - fallback map already in place */ });
        } catch (e) { /* never block the UI on this */ }
      }, 200);
    }

    // Read the size grid and return { count, surchargeTotal } for the
    // 2XL+ tier (or whatever sizes the live matrix says have a surcharge).
    function computeSizeSurcharge() {
      var nameToSize = { size_xs:'XS', size_s:'S', size_m:'M', size_l:'L', size_xl:'XL', size_2xl:'2XL', size_3xl:'3XL', size_4xl:'4XL', size_5xl:'5XL' };
      var count = 0, total = 0;
      document.querySelectorAll('.size-grid input').forEach(function(inp){
        var size = nameToSize[inp.name];
        var add  = liveSizeSurchargeCAD[size] || 0;
        if (!add) return;
        var n = parseInt(inp.value) || 0;
        count += n;
        total += n * add;
      });
      return { count: count, surchargeTotal: total };
    }

    // =====================================================================
    // SinghsCart — same module as catalog.html. Items live in sessionStorage
    // so adding products on the catalog and arriving at /quote shows them.
    // =====================================================================
    // Sync the cart to /api/carts/upsert so abandonment recovery can find
    // it if the visitor never submits. cart_id stays stable across tab
    // closes via localStorage. The catalog page sets the same id when
    // they came from there; here we read or generate it.
    function _singhsCartId() {
      var k = 'singhsCartId_v1';
      var v = null;
      try { v = localStorage.getItem(k); } catch(e){}
      if (v && /^[a-zA-Z0-9_-]{8,64}$/.test(v)) return v;
      var id = '';
      try { if (window.crypto && crypto.randomUUID) id = crypto.randomUUID().replace(/-/g, ''); } catch(e){}
      if (!id) id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
      try { localStorage.setItem(k, id); } catch(e){}
      return id;
    }
    var SINGHS_CART_ID = _singhsCartId();
    var _cartSyncT = null;
    function _queueCartSync() {
      if (_cartSyncT) clearTimeout(_cartSyncT);
      _cartSyncT = setTimeout(function () {
        try {
          var items = SinghsCart.read().items;
          var email = (document.getElementById('email') && document.getElementById('email').value) || null;
          var name  = (document.getElementById('name')  && document.getElementById('name').value)  || null;
          var phone = (document.getElementById('phone') && document.getElementById('phone').value) || null;
          fetch('https://singhsprint-crm.vercel.app/api/carts/upsert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cart_id: SINGHS_CART_ID,
              items: items,
              email: email, contact_name: name, phone: phone,
              source_url: location.href,
            }),
            keepalive: true,
          }).catch(function(){});
        } catch(e){}
      }, 800);
    }

    var SinghsCart = {
      key: 'singhsCart_v1',
      // Default placements derived from the legacy "sides" count, used to
      // backfill items that predate the per-item placement field. The
      // sequence is garment-aware so a hat with sides=1 migrates to
      // ['cap-front'], not ['center-chest']. We pick the first preset
      // from the first group as the natural anchor for that garment.
      _defaultPlacementsForSides: function(n, garmentType) {
        var groups;
        try { groups = placementGroupsFor(garmentType); } catch(e) { groups = null; }
        if (!groups || !groups.length) {
          var fallback = ['center-chest', 'back-across', 'left-sleeve', 'right-sleeve'];
          return fallback.slice(0, Math.max(1, Math.min(n || 1, fallback.length)));
        }
        // Walk groups in declaration order and take their first option until
        // we hit the requested side count.
        var picks = [];
        for (var i = 0; i < groups.length && picks.length < (n || 1); i++) {
          var g = groups[i];
          if (g.ids && g.ids.length) picks.push(g.ids[0]);
        }
        // If still short, top up from the first group's remaining options.
        var first = groups[0] && groups[0].ids ? groups[0].ids : [];
        for (var j = 1; j < first.length && picks.length < (n || 1); j++) {
          if (picks.indexOf(first[j]) < 0) picks.push(first[j]);
        }
        return picks.length ? picks : ['center-chest'];
      },
      // Migration on read — ensures every item has the new per-item
      // fields the multi-method/per-size pipeline needs. Older carts
      // saved before this slice only had a numeric `sides`; new ones
      // from the catalog come with placements pre-set (see cart-add in
      // catalog.html). We also defend here so the form never sees a
      // half-shaped item.
      //
      // Per-item fields (2026-05-24 multi-method/sizes pass):
      //   - decoration_type: '' | 'dtg' | 'dtf' | 'embroidery' | 'not-sure'
      //     Default '' so the rep can spot "customer didn't choose yet"
      //     vs. a real DTF default. The price strip + matrix coerces ''
      //     to 'dtf' for estimation purposes (cheapest base price).
      //   - sizes: Record<sizeKey,qty>. Empty {} until the customer
      //     fills in the per-item size grid. The cart-item subtotal still
      //     uses `qty` as the total piece count; sizes is just the
      //     per-size breakdown the CRM consumes for the size-matrix
      //     surcharge math.
      // The migration is also garment-aware so old carts containing
      // hats get a Cap-Front default instead of an invalid Center-Chest.
      read: function() {
        var c;
        try { c = JSON.parse(sessionStorage.getItem(this.key) || '{"items":[]}'); } catch(e){ c = {items:[]}; }
        if (Array.isArray(c.items)) {
          var self = this;
          c.items.forEach(function(it) {
            if (!Array.isArray(it.placements) || it.placements.length === 0) {
              it.placements = self._defaultPlacementsForSides(it.sides || 1, it.garment_type);
            }
            it.sides = it.placements.length;  // canonical: sides === placements.length
            // New per-item fields. Set defaults if missing so the
            // submit pipeline always sees a valid object.
            if (typeof it.decoration_type === 'undefined') it.decoration_type = '';
            if (!it.sizes || typeof it.sizes !== 'object' || Array.isArray(it.sizes)) it.sizes = {};
            // 2026-05-24 — Caps + hats can only be embroidered on our
            // press. Snap any non-embroidery selection back to embroidery
            // at read time so the rest of the pipeline (live price fetch,
            // per-item picker, submit payload) all agree from the start.
            // Without this, a hat added from the catalog with no method
            // chosen would default to '' → /api/pricing returns null →
            // live total never resolves.
            if (it.garment_type === 'hat' || it.garment_type === 'cap') {
              if (it.decoration_type !== 'embroidery') it.decoration_type = 'embroidery';
            }
          });
        }
        return c;
      },
      write: function(c){ try { sessionStorage.setItem(this.key, JSON.stringify(c)); } catch(e){} renderCartList(); _queueCartSync(); if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate(); try { if (window.SP_UPLOADS && window.SP_UPLOADS.syncCart) window.SP_UPLOADS.syncCart(); } catch (e) {} },
      writeSilent: function(c){ try { sessionStorage.setItem(this.key, JSON.stringify(c)); } catch(e){} _queueCartSync(); if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate(); },
      remove: function(i){
        var c = this.read();
        c.items.splice(i,1);
        // Drop this row's in-memory artwork and renumber the rest. Without
        // this the File survived the row and was still POSTed at submit,
        // stamped cart_item_index: <deleted row>. (2026-08-11)
        try { spReindexCartItemFiles(i); } catch (e) {}
        this.write(c);
      },
      update: function(i,p){ var c = this.read(); Object.assign(c.items[i], p); if (Array.isArray(c.items[i].placements)) c.items[i].sides = c.items[i].placements.length; this.write(c); },
      updateSilent: function(i,p){ var c = this.read(); Object.assign(c.items[i], p); if (Array.isArray(c.items[i].placements)) c.items[i].sides = c.items[i].placements.length; this.writeSilent(c); },
      clear:  function(){ this.write({items:[]}); },
      count:  function(){ return this.read().items.length; },
    };

    // =====================================================================
    // PER-CART-ITEM PLACEMENT WIDGET
    // ---------------------------------------------------------------------
    // Each cart row owns its own list of placements (where the print goes
    // on THAT specific blank). Previously placement was global, which left
    // mixed-cart orders ambiguous — "Logo on back" when the cart had both
    // T-shirts and caps meant the rep had to email back asking "which back?"
    // This widget renders a chip strip per row + an inline picker, and
    // stores selections in item.placements (string[]). Sides count auto-
    // syncs to placements.length so existing pricing API stays unchanged.
    // =====================================================================
    // 2026-09-20 — the placement picker is OPEN by default and the customer
    // closes it, which is the inverse of how this started. It used to track a
    // single open row (_cartPickerOpenIdx, default null = every row collapsed),
    // so choosing placements always cost a click on "+ Pick a placement" first
    // — on the one control the whole quote depends on. Now we track the rows
    // that have been CLOSED; anything not in the set renders open.
    //
    // A Set rather than a single index because the old model could only ever
    // have one row expanded; with open as the default that would have meant
    // opening one row silently collapsing another.
    var _cartPickerClosedIdx = new Set();

    // Cart-item upload state. Keyed by `<itemIdx>_<presetId>` so the file
    // map survives placement toggles + re-renders. The form-submit path
    // pulls these into FormData with names design_<idx>_<presetId>.
    var cartItemFiles = {};

    // ----- Helpers --------------------------------------------------------
    function _placementLabel(id) {
      return (placementPresets[id] && placementPresets[id].label) || id;
    }
    // ── One price per side (2026-12-15) ──────────────────────────────────
    // A printed row (Fabric or Film) picks Front and/or Back, not Left Chest /
    // Full Front / Oversized: the price is the same whatever the size. The box
    // stands for the side's full area (full-front / back-full); the art is
    // sized on the mockup. Embroidery and singles keep the detailed spots.
    function spRowSidesCollapsed(it, garmentType) {
      if (!it) return false;
      var t = String(it.decoration_type || '').toLowerCase();
      if (t === 'embroidery' || t === 'mixed') return false;
      // Singles too (owner, 2026-12-16): a single is Front and/or Back, nothing else.
      if (typeof EMBROIDERY_ONLY_GARMENTS !== 'undefined' && EMBROIDERY_ONLY_GARMENTS[garmentType]) return false;
      return true;
    }
    function spSideIdOf(g) {
      var pref = /back/i.test(g.label) ? 'back-full' : 'full-front';
      return g.ids.indexOf(pref) >= 0 ? pref : g.ids[g.ids.length - 1];
    }
    // groups -> groups with Front + Back merged into one row of two boxes.
    function spShownGroups(groups, collapse) {
      if (!collapse) return groups;
      var out = [], row = null;
      groups.forEach(function (g) {
        var isSide = /^(front|back)$/i.test(g.label) && g.ids.length >= 2;
        if (!isSide) { out.push(g); return; }
        if (!row) { row = { label: '', ids: [], side: true, sides: {}, names: {} }; out.push(row); }
        var id = spSideIdOf(g);
        row.ids.push(id); row.sides[id] = g.ids; row.names[id] = /back/i.test(g.label) ? 'back' : 'front';
      });
      return out;
    }
    // The side box a spot belongs to on this row, or '' when none.
    function spSideBoxFor(groups, pid) {
      var hit = '';
      spShownGroups(groups, true).forEach(function (g) {
        if (!g.side) return;
        Object.keys(g.sides).forEach(function (to) { if (g.sides[to].indexOf(pid) >= 0) hit = to; });
      });
      return hit;
    }
    function spSideName(groups, pid) {
      var box = spSideBoxFor(groups, pid);
      if (!box) return '';
      return /back/.test(box) ? spLcT('cat.detail.side.back', 'Back') : spLcT('cat.detail.side.front', 'Front');
    }
    // Render the chip strip + (if open) the inline picker, for one cart row.
    // `garmentType` filters the picker options so caps don't see "Sleeves"
    // and totes don't see "Back Top".
    function renderCartPlacementWidget(idx, placements, garmentType) {
      var picked = placements || [];
      var pickerOpen = !_cartPickerClosedIdx.has(idx);
      // Per-item method (for surcharge labeling on selected chips). Same
      // resolution rule as the picker: per-item wins, else global.
      var perItemMethod = '';
      try {
        var it = SinghsCart.read().items[idx];
        if (it && it.decoration_type) perItemMethod = it.decoration_type;
      } catch (e) { /* ignore */ }
      var effectiveMethod = perItemMethod || String((typeof state !== 'undefined' && state.service) || '');
      // 2026-11 — one spot stitched, the rest printed. On a row that can take
      // it (spMixRowOK), a stitched spot says so on its pill and tapping a
      // pill offers Printed / Embroidered for that spot alone. Every other
      // row renders exactly as before.
      var mixOK = spMixRowOK(it);
      var isMixRow = mixOK && String(perItemMethod).toLowerCase() === 'mixed';
      // A printed row holding Left Chest / Oversized / Top Back moves onto its
      // side's box (art carried by cartAddPlacement), once, on the next tick.
      if (spRowSidesCollapsed(it, garmentType)) {
        var _gs = placementGroupsFor(garmentType);
        picked.forEach(function (p) {
          var box = spSideBoxFor(_gs, p);
          if (box && box !== p && picked.indexOf(box) < 0) setTimeout(function () { try { cartAddPlacement(idx, box); } catch (e) {} }, 0);
        });
      }
      var chipsHtml = picked.map(function(p) {
        // 2026-05-24 — append the per-piece surcharge to the selected
        // chip so customers see it without having to re-open the
        // picker. Skipped for $0 placements + for embroidery.
        var stitched = mixOK && p !== 'neck-tag' && spPlMethod(it, p) === 'embroidery';
        var chipLabel = spRowChipLabel(idx, p);
        var surchargeBadge = (chipLabel && chipLabel !== 'Included' && chipLabel !== '+$0/ea')
          ? ' <small class="ci-chip__surcharge">' + escapeAttr(chipLabel) + '</small>'
          : '';
        var _sideName = (spRowSidesCollapsed(it, garmentType) && spSideName(placementGroupsFor(garmentType), p)) || '';
        var inner = escapeAttr(_sideName || _placementLabel(p)) + surchargeBadge +
          (stitched ? ' <small class="ci-chip__surcharge">' + escapeAttr(spMixT('quote.cart.emb.tag', 'embroidered')) + '</small>' : '');
        var pop = '';
        if (mixOK && p !== 'neck-tag') {
          var popOpen = !!(_spMixPop && _spMixPop.idx === idx && _spMixPop.p === p);
          inner = '<button type="button" class="ci-chip__pick" data-mix="' + idx + '|' + p + '" aria-haspopup="true" aria-expanded="' + (popOpen ? 'true' : 'false') +
            '" onclick="cartMixPop(' + idx + ',\'' + p + '\')">' + inner + '</button>';
          if (popOpen) pop = spMixPopHtml(idx, it, p);
        }
        return '<span class="ci-chip' + (mixOK ? ' ci-chip--pick' : '') + '">' + inner +
               '<button type="button" class="ci-chip__remove" aria-label="Remove ' + escapeAttr(_placementLabel(p)) +
               '" onclick="cartRemovePlacement(' + idx + ',\'' + p + '\')">×</button>' + pop + '</span>';
      }).join('');
      // Filled in by spPaintEmbOffer once both prices are known, so the line
      // never shows without its real per-piece figure.
      // The slot is redrawn with what it last showed for this spot, so the
      // rows under it do not jump up and back while the two prices load.
      var _offKey = mixOK && spEmbOfferState(it) ? (it.product_id + '|' + spEmbOfferSpot(it) + '|' + spEmbOfferState(it)) : '';
      var _offKept = (_offKey && _spOfferKept[idx] && _spOfferKept[idx].key === _offKey) ? _spOfferKept[idx].html : '';
      var offerSlot = _offKey
        ? '<div class="ci-offer-slot" id="ci-offer-' + idx + '">' + _offKept + '</div>' : '';
      var addLabel = picked.length === 0 ? '+ Pick a placement' : '+ Add placement';
      // Only offered while the picker is CLOSED. cartTogglePicker toggles, so
      // with the picker open by default this button would read "+ Add
      // placement" and close the panel it invites you into. The open picker
      // already lists every placement and carries its own Done.
      var addBtn = pickerOpen
        ? ''
        : '<button type="button" class="ci-chip ci-chip--add" onclick="cartTogglePicker(' + idx + ')">' + addLabel + '</button>';
      var picker = pickerOpen ? renderCartPlacementPicker(idx, picked, garmentType) : '';
      // While the picker is open it already shows what is picked (each chosen
      // spot is highlighted), so the chips above it would say it twice
      // (Lucas, 2026-12-15). They come back when Done folds the picker.
      return '<div class="ci-placements">' +
             '  <span class="ci-placements__label">Placements</span>' +
             (pickerOpen ? '' : chipsHtml) + addBtn +
             offerSlot +
             picker +
             '</div>';
    }
    // Render the expandable picker. Groups the preset options by where
    // they sit on THIS garment type — caps get Cap-only options, totes
    // get Bag-only options, shirts get the full Front/Back/Sleeves set.
    // Placements the embroidery hoop physically can't accommodate. Filtered
    // out of the per-cart-item picker when Embroidery is the active method
    // so the customer can't pick a combo we can't produce.
    var EMB_DISALLOWED = { 'oversized': 1, 'back-full': 1 };
    // Per-placement hoop-size hint shown next to chest options when method
    // is Embroidery. Keeps customers from expecting a 12"-wide logo on a
    // 5×5" hoop. Mirrors the same hint in the GLOBAL placement picker via
    // the .preset-emb-hint span / .is-embroidery body class.
    // Owner, 2026-12-13: no hoop sizes on the buttons.
    var EMB_PLACEMENT_HINT = {};
    // Placement prices on cart rows, from the pricing engine (owner, 2026-12-08).
    // These were a hand-kept mirror of the size matrix (Full Front +$3,
    // Back +$4 ...) and drifted from what the cart charged. Each row now asks
    // /api/pricing/placement-deltas once for every chip it shows: what each
    // placement adds per piece to that row as it stands, priced by the same
    // engine checkout uses. While a row is being priced its chips show no price.
    var _spRowChips = {};       // idx -> { key, chips }
    var _spRowChipsWant = {};   // idx -> key in flight
    var _spRowChipsTimer = null;
    function spRowChipsBody(idx) {
      var it = (SinghsCart.read().items || [])[idx];
      if (!it || it.is_byo || it.is_jersey || !it.product_id) return null;
      var ids = [];
      placementGroupsFor(it.garment_type).forEach(function (g) {
        g.ids.forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
      });
      var groups = {};
      ids.forEach(function (id) {
        var pre = (typeof placementPresets !== 'undefined' && placementPresets[id]) || {};
        if (pre.loc && id !== 'neck-tag') groups[id] = pre.loc;
      });
      var t = String(it.decoration_type || '').toLowerCase();
      var sel = (Array.isArray(it.placements) ? it.placements : []).slice();
      if (it.neck_tag && sel.indexOf('neck-tag') < 0) sel.push('neck-tag');
      return {
        product_id: it.product_id, color_id: it.color_id || null, qty: Number(it.qty) || 1,
        decoration_method: spEngineMeth(t),
        placement_methods: t === 'mixed' ? spMixMethods(it) : null,
        selected: sel, candidates: ids, groups: groups
      };
    }
    function spLoadRowChips() {
      clearTimeout(_spRowChipsTimer);
      _spRowChipsTimer = setTimeout(function () {
        (SinghsCart.read().items || []).forEach(function (_it, idx) {
          var body = spRowChipsBody(idx); if (!body) return;
          var key = JSON.stringify(body);
          if ((_spRowChips[idx] || {}).key === key || _spRowChipsWant[idx] === key) return;
          _spRowChipsWant[idx] = key;
          fetch('https://singhsprint-crm.vercel.app/api/pricing/placement-deltas', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: key
          }).then(function (r) { return r.json(); }).then(function (d) {
            if (_spRowChipsWant[idx] !== key) return;
            _spRowChips[idx] = { key: key, chips: (d && d.ok && d.chips) || {} };
            try { renderCartList(); } catch (_) {}
          }).catch(function () {});
        });
      }, 250);
    }
    // The chip's label for this row as it stands, or '' while it is priced.
    function spRowChipLabel(idx, pid) {
      // Singles: the singles table's adds, not the 6+ engine's.
      var _it = (SinghsCart.read().items || [])[idx], _sp = spSingleCfgOf(_it);
      if (_sp) {
        // Singles (owner, 2026-12-16): the side picked alone is "Included";
        // the other side shows what adding it costs.
        var _l = spSingleChipLabel(_sp, pid, _it.placements || [], spSingleSpotsOf(_sp), window.SP_SINGLES || {});
        return _l === 'Included' ? spLcT('cat.detail.included', 'Included') : _l;
      }
      var body = spRowChipsBody(idx); if (!body) return '';
      var have = _spRowChips[idx];
      if (!have || have.key !== JSON.stringify(body)) { spLoadRowChips(); return ''; }
      var c = have.chips[pid];
      // One price per printed side (2026-12-15): a logo and a full print on
      // the same side cost the same, so a swap reads "Same price".
      if (c && (c.label === '+$0/ea' || c.label === '\u2212$0/ea')) return spLcT('cat.detail.sameprice', 'Same price');
      return c && c.label ? c.label : '';
    }
    function renderCartPlacementPicker(idx, picked, garmentType) {
      var groups = placementGroupsFor(garmentType);
      // Per-item method (set in each cart row's Print Method picker) —
      // takes precedence over the legacy global state.service. Falls
      // back to the global when the item hasn't picked yet.
      var perItemMethod = '';
      try {
        var it = SinghsCart.read().items[idx];
        if (it && it.decoration_type) perItemMethod = it.decoration_type;
      } catch (e) { /* ignore */ }
      var effectiveMethod = perItemMethod || String((typeof state !== 'undefined' && state.service) || '');
      var isEmb  = String(effectiveMethod).toLowerCase() === 'embroidery';
      var pickedSet = {};
      picked.forEach(function(p){ pickedSet[p] = true; });
      if (it && it.neck_tag) pickedSet['neck-tag'] = true;
      var html = '';
      var _collapse = !isEmb && spRowSidesCollapsed(it, garmentType);
      groups = spShownGroups(groups, _collapse);
      groups.forEach(function(g) {
        // Filter the group's ids for embroidery-disallowed presets — and
        // drop the entire group if nothing's left after filtering (e.g.
        // back-full is the only Back option on totes).
        var ids = isEmb ? g.ids.filter(function(id){ return !EMB_DISALLOWED[id]; }) : g.ids;
        // A single shows only what a single can print (Front / Back): sleeves,
        // neck tag and the rest are not offered at all (owner, 2026-12-16).
        var _sgl0 = spSingleCfgOf(it);
        if (_sgl0) ids = ids.filter(function (id) { return spSingleAllowed(_sgl0, id); });
        if (!ids.length) return;
        html += '<div class="ci-picker__group">';
        if (g.label) html += '  <div class="ci-picker__group-label">' + escapeAttr(g.label) + '</div>';
        if (g.label && !isEmb && /sleeve/i.test(g.label)) html += '  <div class="ci-picker__group-note" style="font-size:.72rem;color:#777;margin:-2px 0 6px">' + escapeAttr(spLcT('cat.detail.sleevefilm', 'Sleeves are always Film Print.')) + '</div>';
        html += '  <div class="ci-picker__opts">';
        var _sgl = spSingleCfgOf(it);
        ids.forEach(function(id) {
          var sel = pickedSet[id] ? ' is-selected' : '';
          if (_sgl && !spSingleAllowed(_sgl, id)) {
            html += '    <button type="button" class="ci-picker__opt" disabled style="opacity:.45;cursor:not-allowed">' + escapeAttr(_placementLabel(id)) + ' <small class="ci-picker__surcharge">' + escapeAttr(spLcT('cat.detail.single.six', 'From 6 pieces')) + '</small></button>';
            return;
          }
          var hint = '';
          if (isEmb && EMB_PLACEMENT_HINT[id]) {
            hint = ' <small style="opacity:.7;font-weight:500">· ' + EMB_PLACEMENT_HINT[id] + '</small>';
          } else {
            var lbl = spRowChipLabel(idx, id);
            if (lbl) hint = ' <small class="ci-picker__surcharge">' + escapeAttr(lbl) + '</small>';
          }
          var _optName = g.side ? (g.names[id] === 'back' ? spLcT('cat.detail.side.back', 'Back') : spLcT('cat.detail.side.front', 'Front')) : _placementLabel(id);
          html += '    <button type="button" class="ci-picker__opt' + sel + '" onclick="cartAddPlacement(' + idx + ',\'' + id + '\')">' + escapeAttr(_optName) + hint + '</button>';
        });
        html += '  </div>';
        html += '</div>';
      });
      html += '<button type="button" class="ci-picker__close" onclick="cartTogglePicker(' + idx + ')">Done</button>';
      return '<div class="ci-picker open">' + html + '</div>';
    }
    // Render the per-placement upload zones for one cart row.
    function renderCartItemUploads(idx, placements) {
      if (!Array.isArray(placements) || placements.length === 0) return '';
      // Artwork can arrive two ways: a fresh File the customer just picked
      // here (cartItemFiles, in-memory), OR already uploaded up-front in the
      // catalog modal (item.placement_designs[p] = { path, signed_url,
      // filename }). Recognise both so a modal-customised item doesn't
      // wrongly prompt a re-upload.
      var it = (SinghsCart.read().items || [])[idx] || {};
      var pd = it.placement_designs || {};
      var inner = placements.map(function(p) {
        var fileKey = idx + '_' + p;
        var f = cartItemFiles[fileKey];
        var persisted = pd[p];
        var has = !!f || !!persisted;
        var sub = f ? (f.name + ' (' + Math.round(f.size/1024) + ' KB)')
                : persisted ? ((persisted.filename || 'Uploaded artwork') + ' - attached')
                : 'PNG, JPG, PDF, AI, PSD, SVG - up to 10MB';
        var fileInputId = 'design_' + idx + '_' + p;
        var removeFn = f
          ? ('cartClearItemFile(' + idx + ',\'' + p + '\')')
          : ('cartClearPersistedDesign(' + idx + ',\'' + p + '\')');
        return '<label class="ci-upload ' + (has?'has-file':'') + '" for="' + fileInputId + '">' +
               '  <span class="ci-upload__icon">' + (has?'✓':'⇧') + '</span>' +
               '  <div class="ci-upload__copy">' +
               '    <strong>' + (has?'Design for ':'Upload design for ') + escapeAttr((spRowSidesCollapsed(it, it.garment_type) && spSideName(placementGroupsFor(it.garment_type), p)) || _placementLabel(p)) + '</strong>' +
               '    <span>' + escapeAttr(sub) + '</span>' +
               '  </div>' +
               // The card is a <label for=…>, so any control inside it opens the
               // file picker unless the click is stopped first — same guard the
               // Remove button has always needed.
               (has ? '<button type="button" class="ci-upload__customize" onclick="event.preventDefault();event.stopPropagation();cartCustomizePlacement(' + idx + ',\'' + p + '\')">Customize</button>' : '') +
               (has ? '<button type="button" class="ci-upload__remove" onclick="event.preventDefault();event.stopPropagation();' + removeFn + '">Remove</button>' : '') +
               '  <input type="file" id="' + fileInputId + '" name="' + fileInputId + '"' +
               '    accept=".png,.jpg,.jpeg,.pdf,.ai,.psd,.svg" style="display:none"' +
               '    onchange="cartAttachItemFile(' + idx + ',\'' + p + '\',this.files && this.files[0])"/>' +
               '</label>';
      }).join('');
      return '<div class="ci-uploads">' + inner + '</div>';
    }
    // Open the mockup editor on ONE design. Reached from the Customize button
    // on a cart row's upload card, so the customer edits the artwork they are
    // looking at rather than opening the editor and hunting for its tab.
    // A colour is required before any mockup can be composed, and the message
    // says which item needs one — the row-level button's alert does not.
    function cartCustomizePlacement(idx, placementId) {
      var it = (SinghsCart.read().items || [])[idx];
      if (!it) return;
      if (!it.color_id) {
        alert('Pick a colour for ' + (it.name || 'this item') + ' first - the mockup is composed on the garment colour.');
        return;
      }
      spLaunchCartCustomizer(idx, placementId);
    }
    window.cartCustomizePlacement = cartCustomizePlacement;

    // Remove a design that was uploaded up-front in the catalog modal (lives
    // on the persisted cart item, not in the in-memory file map). Also clears
    // the item's primary design_path/url when nothing is left attached.
    function cartClearPersistedDesign(idx, p) {
      var it = (SinghsCart.read().items || [])[idx]; if (!it) return;
      var pd = Object.assign({}, it.placement_designs || {});
      delete pd[p];
      spDropSpotMockup(idx, p, true);
      var patch = { placement_designs: pd };
      var remaining = Object.keys(pd);
      if (!remaining.length) { patch.design_path = ''; patch.design_url = ''; }
      else {
        var first = pd[remaining[0]];
        patch.design_path = (first && first.path) || '';
        patch.design_url  = (first && first.signed_url) || '';
      }
      SinghsCart.update(idx, patch);
      if (typeof renderCartList === 'function') renderCartList();
    }

    // ─────────────────────────────────────────────────────────────────────
    // Per-item Print Method picker — 2026-05-24 multi-method pass.
    //
    // Multi-item carts used to share ONE global method (state.service).
    // That broke the very common case of "DTG tote + DTF shirt +
    // embroidered hat" — the customer could only express one method
    // for the whole order. Each cart row now gets its own picker; the
    // global state.service stays as the legacy-single-product fallback
    // and as the seed when a row's method is empty.
    //
    // Chips intentionally compact (text-only, no icons) so they don't
    // dominate the cart row visually. "Not sure" pre-fills the rep's
    // recommendation hook on the CRM side — they pick the right method
    // at quote-reply time.
    // ─────────────────────────────────────────────────────────────────────
    // Garment types that can only be decorated via embroidery on our
    // press. Caps + hats are the obvious case (DTG/DTF can't bond to
    // structured panels; the pricing engine's config also has
    // decoration_method='embroidery' for these, so a DTG quote for a
    // hat would return null from /api/pricing — confusing for the
    // customer). When the cart row is one of these, the per-item
    // picker shows only the Embroidery chip + auto-snaps
    // decoration_type to 'embroidery' so the live price resolves.
    var EMBROIDERY_ONLY_GARMENTS = { hat: 1, cap: 1 };   // quarter-zips can be printed again (2026-12-09)
    function renderCartItemMethod(idx, current, garmentType, qty) {
      var embroideryOnly = !!(garmentType && EMBROIDERY_ONLY_GARMENTS[garmentType]);

      // A draft saved before DTF was retired still says 'dtf'. The chip no
      // longer exists, so the row would render with nothing selected. Migrate
      // to DTG — same press, same engine price, so the quote is unchanged.
      // Since 2026-12-15 'dtf' is Film Print again, a real choice. Only a row
      // saved BEFORE that (no print_v) means the old DTG and is migrated.
      var _row0 = null;
      try { _row0 = SinghsCart.read().items[idx]; } catch (e) {}
      if (current === 'dtf' && !embroideryOnly && !(_row0 && _row0.print_v >= 2)) {
        setTimeout(function () {
          var c0 = SinghsCart.read();
          var it0 = c0.items[idx];
          if (it0 && it0.decoration_type === 'dtf' && !(it0.print_v >= 2)) {
            SinghsCart.updateSilent(idx, { decoration_type: 'dtg', print_v: 2 });
            renderCartList();
          }
        }, 0);
        current = 'dtg';
      }

      // Auto-snap embroidery-only items to embroidery if they aren't
      // already. We schedule the write for the next tick to avoid
      // mutating SinghsCart in the middle of a renderCartList pass
      // (which would trigger a re-render and re-entrancy). The first
      // render shows the snap visually; subsequent ones are a no-op.
      if (embroideryOnly && current !== 'embroidery') {
        setTimeout(function () {
          var c = SinghsCart.read();
          var it = c.items[idx];
          if (it && it.decoration_type !== 'embroidery') {
            SinghsCart.updateSilent(idx, { decoration_type: 'embroidery' });
            renderCartList();
          }
        }, 0);
        current = 'embroidery';
      }

      // 2026-07-31 — DTF retired from the customer-facing picker. It stays
      // valid in the data model and on jerseys (which render through
      // jerseyCartItemHtml and never reach this function), but new quotes
      // pick DTG. Saved carts carrying 'dtf' are migrated below.
      // 2026-12-15 — Fabric Print (dtg, default, "Recommended"), Embroidery,
      // Film Print (dtf, the cheaper one). 'not-sure' rows still price as
      // Fabric Print; the line under the chips says what to do if unsure.
      var allOpts = [
        { value: 'dtg',        label: spLcT('quote.one.method.fabric', 'Fabric Print'), info: spLcT('quote.one.method.fabric.info', "The ink goes into the cotton, so it's soft and you can't feel it. Looks and feels like a retail tee. Great for full-colour and big prints on cotton.") },
        { value: 'dtf',        label: spLcT('quote.one.method.film', 'Film Print'), info: spLcT('quote.one.method.film.info', 'Printed on a film and heat-pressed on. Bold colours, very durable, works on any fabric. You can feel a thin layer on top.') },
        { value: 'embroidery', label: spLcT('quote.one.method.emb', 'Embroidery'), info: spLcT('quote.one.method.emb.info', 'Your logo stitched in thread. Raised, premium and built to last. Best for small logos on polos, hoodies, jackets and hats. No setup fee.') },
      ];
      if (current === 'not-sure' || !current) current = embroideryOnly ? current : 'dtg';
      // A polyester / blend blank (the catalog stored print_methods on the row)
      // cannot take Fabric Print.
      var _rowPM = null;
      try { _rowPM = (SinghsCart.read().items[idx] || {}).print_methods; } catch (e) {}
      var fabricOk = !Array.isArray(_rowPM) || _rowPM.indexOf('dtg') >= 0;
      if (!fabricOk && current === 'dtg') {
        setTimeout(function () { SinghsCart.updateSilent(idx, { decoration_type: 'dtf', print_v: 2 }); renderCartList(); }, 0);
        current = 'dtf';
      }
      // A single (1-5 pieces) is Fabric Print only: Film Print and Embroidery
      // start at 6. The line used to show them as choices and quietly stay
      // Fabric Print, so the price never moved (owner, 2026-12-16).
      var _rowSingle = false;
      try { _rowSingle = !!spSingleCfgOf(SinghsCart.read().items[idx]); } catch (e) {}
      var filmSave = 0;
      try { filmSave = Number((window._spFilmSaveByPid || {})[(SinghsCart.read().items[idx] || {}).product_id]) || 0; } catch (e) {}
      // For embroidery-only garments, the picker collapses to a single
      // chip — no choice for the customer to make, but we still render
      // the row so the customer sees WHY this hat is priced the way
      // it is ("oh, hats are embroidery").
      var opts = embroideryOnly
        ? allOpts.filter(function (o) { return o.value === 'embroidery'; })
        : allOpts;

      // A row with one spot stitched and the rest printed is both methods at
      // once, so both chips read as chosen. Picking either makes it that
      // method throughout.
      var mixKind = '';
      if (current === 'mixed') {
        try { mixKind = spMixKind(SinghsCart.read().items[idx]); } catch (e) {}
        if (!mixKind) mixKind = 'dtf';
      }
      var chips = opts.map(function(o) {
        var active = (current === o.value)
          || (current === 'mixed' && ((o.value === 'dtg' && mixKind !== 'embroidery')
                                   || (o.value === 'embroidery' && mixKind !== 'dtf')));
        var off = embroideryOnly || (o.value === 'dtg' && !fabricOk) || (_rowSingle && o.value !== 'dtg');
        var badge = '';
        if (_rowSingle && o.value !== 'dtg' && !embroideryOnly) badge = '<span class="ci-method-badge">' + spLcT('cat.detail.single.six', 'From 6 pieces') + '</span>';
        if (o.value === 'dtg' && !off) badge = '<span class="ci-method-badge">' + spLcT('quote.one.method.recommended', 'Recommended') + '</span>';
        if (o.value === 'dtf' && filmSave > 0 && fabricOk && !_rowSingle) badge = '<span class="ci-method-badge ci-method-badge--save">' + (function (w, n) { var v = n % 1 ? n.toFixed(2) : String(n); return /^fr/i.test(document.documentElement.lang || '') ? w + ' ' + v.replace('.', ',') + ' $' : w + ' $' + v; })(spLcT('quote.one.method.save', 'Save'), filmSave) + '</span>';
        return '<span class="ci-method-wrap">' +
               '<button type="button" class="ci-method-chip' + (active?' is-active':'') + (off && !active ? ' is-blocked' : '') + '"' +
               ' onclick="onCartItemChange(' + idx + ', {decoration_type: \'' + o.value + '\', print_v: 2}); spShowTurnaround(\'' + o.value + '\')"' +
               (off ? ' disabled aria-disabled="true"' + (o.value === 'dtg' && !embroideryOnly ? ' title="Needs a cotton garment"' : '') : '') +
               '><span class="ci-method-chip__label">' + o.label + '</span>' + badge + '</button>' +
               (embroideryOnly ? '' : spInfoTipHtml(o.info, o.label, spMethodArt(o.value))) +
               '</span>';
      }).join('');

      // 2026-09-13 — the premise of the old comment here expired.
      //
      // It read: "embroidery has a 10-piece minimum. It can't live in the
      // pricing config (qty_tiers is shared with print), so the funnel has to
      // say it." That was true when it was written. Slice 81 then gave
      // embroidery its OWN ladder — embroidery_qty_tiers — and the minimum
      // became exactly "the lowest rung on it", per garment. The sentence
      // stayed, the literal stayed, and when the ladder gained a 5-9 rung this
      // funnel went on telling customers 10 while the engine quoted 5.
      //
      // A stale written-down claim reads exactly like a live one, so this now
      // asks. SP_EMB_MIN() serves the CRM's live figure and falls back to 10
      // only if the fetch has not landed — never a number of its own.
      //
      // Still a warning rather than a hard block: every quote is reviewed by a
      // rep before it goes out, and blocking mid-funnel loses the lead.
      var EMB_MIN = SP_EMB_MIN();
      var qtyNum  = Number(qty) || 0;
      // A mixed row has stitching on it, so the same minimum applies.
      // One piece is a sample and can be stitched (2026-12-07): no warning.
      var embShort = ((current === 'embroidery' || (current === 'mixed' && mixKind !== 'dtf')) && qtyNum > 1 && qtyNum < EMB_MIN);

      var hint;
      if (embShort) {
        hint = '<span class="ci-method-hint" style="color:#b45309;font-weight:600">'
             + 'Embroidery needs ' + EMB_MIN + '+ pieces of this item - add ' + (EMB_MIN - qtyNum)
             + ' more' + (embroideryOnly
                 ? ((typeof window.spSamplesOn === 'function' && window.spSamplesOn()) ? ' or make it a sample' : '')
                 // A poly / blend blank cannot take Fabric Print: point at Film Print.
                 : ((typeof window.spSamplesOn === 'function' && window.spSamplesOn()) ? ', switch to ' + (fabricOk ? 'Fabric Print' : 'Film Print') + ', or make it a sample' : ' or switch to ' + (fabricOk ? 'Fabric Print' : 'Film Print'))) + '</span>';
      } else if (embroideryOnly) {
        hint = '<span class="ci-method-hint">' + (garmentType === 'quarter_zip' ? 'Quarter-zips are embroidery only' : 'We only embroider caps') + '</span>';
      } else if (!fabricOk) {
        hint = '<span class="ci-method-hint">' + spLcT('quote.one.method.nofabric', 'Fabric Print needs a cotton garment') + '</span>';
      } else {
        hint = '';
      }

      return '<div class="ci-method" style="flex-basis:100%;min-width:0">' +
             '  <div class="ci-method__head">' +
             '    <span class="ci-section-label">Print method</span>' + hint +
             '  </div>' +
             '  <div class="ci-method__chips">' + chips + '</div>' +
             (embroideryOnly ? '' : '  <div class="ci-method__foot">' + spLcT('quote.one.method.unsurefoot', "Not sure? Pick Fabric Print, or ask us and we'll recommend one.") + '</div>') +
             '</div>';
    }

    // ─────────────────────────────────────────────────────────────────────
    // Per-item Sizes grid. Inline 7-cell row for the standard adult range
    // (XS–3XL) with an optional + custom row reveal. The TOTAL across
    // sizes is shown next to the qty; mismatches between sizes total and
    // the row's qty get a soft amber warning (no hard block — customer
    // can fix later or rep can in the CRM).
    //
    // The total is informational only — pricing still uses `qty` as the
    // canonical piece count. The sizes map is consumed by the CRM's
    // size-matrix surcharge math (per-size up-charges for 2XL+).
    // ─────────────────────────────────────────────────────────────────────
    var CART_SIZES = ['XS','S','M','L','XL','2XL','3XL'];

    // ── The ONE definition of "does this line take a size breakdown". ────
    // 2026-08-01 — a paid order used to be placeable with `sizes: {}`, so
    // production got a 50-piece order and had to phone the customer to ask
    // what to pull. handlePayment() now blocks that, and it gates on THIS
    // predicate — the same one renderCartItemSizes() uses to decide whether
    // to draw the grid at all. Keeping it in one place is the point: a gate
    // that demands a field the UI never rendered is an unfixable dead end.
    //
    // Exempt:
    //   • hats / caps — one-size-fits-all, no grid is drawn
    //   • jerseys     — sized per player on `roster[].size`, and the row is
    //                   rendered by jerseyCartItemHtml() which has no grid
    function spSizesApplyTo(item) {
      if (!item) return false;
      if (item.is_jersey) return false;
      var g = item.garment_type;
      return g !== 'hat' && g !== 'cap';
    }
    // The key-out mode for ONE print on a cart line.
    //
    // 2026-08-02 — the catalog customizer used to hold a single bgKey for the
    // whole garment while artwork and boxes were per placement, so choosing
    // "remove black" on the back knocked it out of the front as well. It now
    // writes design_bg_keys, keyed by placement. The scalar pair is what older
    // cart items (and anything still sitting in a customer's sessionStorage)
    // carry; it can only describe one print, so it is the fallback, not the
    // source of truth.
    function bgKeyFor(it, placement) {
      var m = it && it.design_bg_keys;
      if (m && typeof m === 'object') return m[placement] || 'off';
      if (!it || !it.design_remove_bg) return 'off';
      return it.design_remove_bg_color || 'auto';
    }

    // Total across BOTH the standard cells and any custom sizes (4XL, YM,
    // OSFA…) the customer added, which live in the same map.
    function spSizesTotal(sizes) {
      var t = 0;
      Object.keys(sizes || {}).forEach(function(k) { t += Number(sizes[k]) || 0; });
      return t;
    }

    // The sizes this blank really comes in, in this colour (owner,
    // 2026-12-13). Until the catalogue has answered, the usual seven.
    function spRowSizes(item) {
      try {
        var cs = (typeof _spRowColors !== 'undefined' && item && _spRowColors[item.product_id]) || [];
        for (var i = 0; i < cs.length; i++) {
          if (cs[i].color_id !== item.color_id) continue;
          var list = cs[i].sizes || cs[i].sizes_in_stock;
          if (Array.isArray(list) && list.length) return { known: true, list: spLcSortSizes(list.map(String)) };
        }
      } catch (e) {}
      return { known: false, list: CART_SIZES };
    }
    function renderCartItemSizes(idx, sizes, qty, item) {
      if (!spSizesApplyTo(item)) return '';
      var _rs = spRowSizes(item), ROW_SIZES = _rs.list;
      var total = spSizesTotal(sizes);
      var mismatch = qty > 0 && total !== qty;
      var matchHint = '';
      if (mismatch) {
        matchHint = ' <button type="button" class="ci-sizes__match" ' +
                    'onclick="onCartItemSizesAutoFill(' + idx + ')" ' +
                    'title="Spread the remaining qty evenly across the sizes you\'ve started filling in">' +
                    'match qty →</button>';
      }
      var cells = ROW_SIZES.map(function(s) {
        var v = Number((sizes && sizes[s]) || 0);
        var vAttr = v > 0 ? v : '';
        return '<label class="ci-sizes__cell">' +
               '  <span class="ci-sizes__lbl">' + s + '</span>' +
               '  <input type="number" min="0" inputmode="numeric" value="' + vAttr + '"' +
               '  onchange="onCartItemSizeChange(' + idx + ', \'' + s + '\', parseInt(this.value)||0)"/>' +
               '</label>';
      }).join('');
      var custom = Object.keys(sizes || {})
        .filter(function(k){ return ROW_SIZES.indexOf(k) < 0 && Number(sizes[k]) > 0; });
      var customRow = '';
      if (custom.length) {
        customRow = '<div class="ci-sizes__custom-row">' +
          custom.map(function(k) {
            return '<span class="ci-sizes__custom-chip">' + k + ': ' + Number(sizes[k]) +
              ' <button type="button" aria-label="Remove ' + k + '" ' +
              'onclick="onCartItemSizeChange(' + idx + ', \'' + k + '\', 0)">×</button>' +
              '</span>';
          }).join('') +
          '</div>';
      }
      // Unfilled is its own state, not just "total is 0". A paid order is
      // blocked without a breakdown, so say so HERE — at the field — rather
      // than letting the customer fill in the whole form and meet an alert
      // at the Pay button. The wording is "required to order" (not just
      // "required") because this same grid renders on the free-quote path,
      // where it genuinely is optional.
      var unset = total === 0;
      var totalCls = 'ci-sizes__total'
        + (unset ? ' ci-sizes__total--required' : (mismatch ? ' ci-sizes__total--mismatch' : ''));
      // Plain English, like every other label in this row builder ("Sizes",
      // "Print method", "match qty →"). Threading SP_LANG in here would be
      // the only i18n call in the function and _t isn't in scope.
      var reqPill = unset ? ' <span class="ci-sizes__req">required to order</span>' : '';
      return '<div class="ci-sizes' + (unset ? ' ci-sizes--required' : '') + '" style="flex-basis:100%;min-width:0">' +
        '<div class="ci-sizes__head">' +
        '  <span class="ci-section-label">Sizes' + reqPill + '</span>' +
        '  <span class="' + totalCls + '">' +
        '    <strong>' + total + '</strong>' + (qty > 0 ? ' / ' + qty : '') +
        matchHint +
        '  </span>' +
        '</div>' +
        '<div class="ci-sizes__grid">' + cells + '</div>' +
        customRow +
        '<details class="ci-sizes__more"' + (_rs.known ? ' hidden' : '') + '>' +
        '  <summary>+ add a custom size (4XL, OSFA, youth, …)</summary>' +
        '  <div class="ci-sizes__custom-form">' +
        '    <input type="text" placeholder="e.g. 4XL" maxlength="10" data-ci-custom-key/>' +
        '    <input type="number" min="0" placeholder="qty" data-ci-custom-qty/>' +
        '    <button type="button" onclick="onCartItemSizeCustomAdd(' + idx + ', this)">Add</button>' +
        '  </div>' +
        '</details>' +
        '</div>';
    }

    // Mutators paired with the size grid.
    function onCartItemSizeChange(idx, sizeKey, qty) {
      var c = SinghsCart.read();
      var it = c.items[idx]; if (!it) return;
      var sizes = Object.assign({}, it.sizes || {});
      if (qty > 0) sizes[sizeKey] = qty;
      else         delete sizes[sizeKey];

      // 2026-05-24 — Auto-sync the line's qty to match the sizes total.
      // Customers consistently typed "I want 100 pieces" via the size
      // grid but left the qty field at its default of 50, so the
      // running price + tier reflected 50 not 100. Treat the sizes sum
      // as the authoritative count whenever it's non-zero: write it
      // back to the line's qty so:
      //   • the per-unit price re-fetches against the right tier
      //   • the cart-row subtotal reflects the real piece count
      //   • the right-panel live estimate jumps to the new total
      //
      // We do NOT downshift to 0 when the sum hits 0 — that's the
      // "customer is mid-edit / clearing a cell" case; keep the qty
      // anchored at its current value until they put real numbers
      // back in. A separate visual cue (cart-qty-flash class added
      // post-render) draws the customer's eye to the qty field so the
      // change isn't silent.
      var sizeSum = 0;
      Object.keys(sizes).forEach(function (k) {
        var n = Number(sizes[k]) || 0;
        if (n > 0) sizeSum += n;
      });
      var patch = { sizes: sizes };
      var flashQty = false;
      if (sizeSum > 0 && sizeSum !== Number(it.qty)) {
        patch.qty = sizeSum;
        flashQty = true;
      }
      // The sizes are the count, so they also decide sample or not
      // (2026-12-07): one piece is a sample, more than one is not. Without
      // this a sample row given three sizes stayed a "Sample" and the server
      // cut it back to one piece without telling anyone.
      if (sizeSum === 1 && it.is_sample !== true && typeof window.spSamplesOn === 'function' && window.spSamplesOn()) patch.is_sample = true;
      else if (sizeSum > 1 && it.is_sample === true) patch.is_sample = false;
      SinghsCart.update(idx, patch);

      if (flashQty) {
        // renderCartList rebuilds the DOM, so we need to wait a tick
        // before grabbing the freshly-rendered input. Add a CSS class
        // that triggers the keyframe pulse, then remove it 1.5s later
        // so subsequent updates can re-flash.
        setTimeout(function () {
          var row = document.querySelector('.cart-item[data-idx="' + idx + '"]');
          if (!row) return;
          var qtyInput = row.querySelector('input[type="number"]');
          if (!qtyInput) return;
          qtyInput.classList.add('cart-qty-flash');
          setTimeout(function () { qtyInput.classList.remove('cart-qty-flash'); }, 1500);
        }, 50);
      }
    }
    function onCartItemSizeCustomAdd(idx, btn) {
      var wrap = btn.parentElement;
      var keyEl = wrap.querySelector('[data-ci-custom-key]');
      var qtyEl = wrap.querySelector('[data-ci-custom-qty]');
      var key = String(keyEl.value || '').trim().toUpperCase().slice(0, 10);
      var qty = parseInt(qtyEl.value || '0', 10) || 0;
      if (!key || qty <= 0) return;
      onCartItemSizeChange(idx, key, qty);
      keyEl.value = '';
      qtyEl.value = '';
    }
    function onCartItemSizesAutoFill(idx) {
      var c = SinghsCart.read();
      var it = c.items[idx]; if (!it) return;
      var sizes = Object.assign({}, it.sizes || {});
      var filled = Object.keys(sizes).filter(function(k){ return Number(sizes[k]) > 0; });
      var qty = Number(it.qty) || 0;
      if (!qty) return;
      if (filled.length === 0) {
        // A size this blank really comes in. It used to be M whatever the
        // product, which ordered a one-size tote in "M".
        var _rl = spRowSizes(it).list || [];
        var _pick = _rl.length === 1 ? _rl[0] : (_rl.indexOf('M') >= 0 ? 'M' : (_rl[Math.floor(_rl.length / 2)] || 'M'));
        sizes[_pick] = qty; SinghsCart.update(idx, { sizes: sizes }); return;
      }
      var total = filled.reduce(function(s,k){ return s + Number(sizes[k] || 0); }, 0);
      var delta = qty - total;
      if (delta === 0) return;
      var per = Math.floor(delta / filled.length);
      var leftover = delta - per * filled.length;
      filled.forEach(function(k, i) {
        sizes[k] = Math.max(0, (Number(sizes[k]) || 0) + per + (i < leftover ? 1 : 0));
      });
      SinghsCart.update(idx, { sizes: sizes });
    }

    // ----- Mutations ------------------------------------------------------
    function cartTogglePicker(idx) {
      if (_cartPickerClosedIdx.has(idx)) _cartPickerClosedIdx.delete(idx);
      else _cartPickerClosedIdx.add(idx);
      renderCartList();
    }
    // ─────────────────────────────────────────────────────────────────────
    // 2026-05-24 — Placement exclusivity groups.
    //
    // Some placements physically overlap and cannot coexist on the same
    // garment. Front-of-chest is the obvious case: Left Chest, Center
    // Chest, Full Front, and Oversized Front are different SIZES of a
    // print covering the same chest area. You can pick one, not all four.
    // Same logic for the back (Top Back, Across Back, Full Back).
    //
    // Pricing impact (the real reason this matters): each placement adds
    // 1 to it.sides AND carries its own placement-specific surcharge from
    // pricing_size_modifiers (Full Front +$3/piece, Full Back +$5/piece,
    // etc.). Letting the customer select all four front options would
    // 4× the side count and stack four surcharges — but in reality only
    // ONE print happens (the biggest one). The customer would be
    // double / quadruple-billed.
    //
    // Rule: picking a chip in a group removes any other selection from
    // the same group. Chips outside any group are independent (e.g.,
    // Left Sleeve + Right Sleeve, sleeves + back, etc.).
    // ─────────────────────────────────────────────────────────────────────
    var PLACEMENT_EXCLUSIVE_GROUPS = {
      // Front-of-chest — only one print of one size can occupy the chest.
      'left-chest':   'shirt-front',
      'center-chest': 'shirt-front',
      'full-front':   'shirt-front',
      'oversized':    'shirt-front',
      // Back of shirt/hoodie — only one back-print size.
      'back-top':     'shirt-back',
      'back-across':  'shirt-back',
      'back-full':    'shirt-back',
      // Bag — front body vs. front pocket overlap (small pocket sits on
      // the front face). Treat them as one group.
      'bag-front':    'bag-front',
      'bag-pocket':   'bag-front',
      // Apron — chest / pocket / full all overlap the apron front.
      'apron-chest':  'apron-front',
      'apron-pocket': 'apron-front',
      'apron-full':   'apron-front',
      // Sleeves, hood, cap panels, leg hips — left intentionally
      // independent. Customers can mix-and-match those across the
      // garment without overlap.
    };

    // What a change of spots does to the artwork and the mockups (2026-12-14).
    // Swapping one spot for another in the same group (Left Chest -> Full
    // Front) used to leave the logo, its box and its mockup keyed to the spot
    // that was just removed: the line asked for a new upload while the stage
    // kept the old mockup, and no colour change could redraw it. The logo now
    // moves with the swap, mockups of spots that are gone are dropped, and the
    // line is redrawn for what is selected.
    function spPlacementArtPatch(idx, it, next, movedFrom, movedTo) {
      var patch = { placements: next };
      var pd = {}, boxes = {}, keys = {};
      Object.keys(it.placement_designs || {}).forEach(function (k) { pd[k] = it.placement_designs[k]; });
      Object.keys(it.design_boxes || {}).forEach(function (k) { boxes[k] = it.design_boxes[k]; });
      Object.keys(it.design_bg_keys || {}).forEach(function (k) { keys[k] = it.design_bg_keys[k]; });
      var first = (Array.isArray(it.placements) && it.placements[0]) || null;
      if (movedFrom && movedTo) {
        var fk = idx + '_' + movedFrom, tk = idx + '_' + movedTo;
        if (cartItemFiles[fk] instanceof File && !(cartItemFiles[tk] instanceof File)) { cartItemFiles[tk] = cartItemFiles[fk]; delete cartItemFiles[fk]; }
        var d = pd[movedFrom] || ((movedFrom === first && it.design_path) ? { path: it.design_path, signed_url: it.design_url || null } : null);
        if (d && !pd[movedTo]) pd[movedTo] = d;
        if (keys[movedFrom] && !keys[movedTo]) keys[movedTo] = keys[movedFrom];
        // A box is a size and a position for ONE spot: the new spot starts from its own.
        if ((d || boxes[movedFrom]) && !boxes[movedTo]) { try { boxes[movedTo] = spDefaultBox(movedTo); } catch (e) {} }
      }
      // A spot that is no longer selected keeps nothing on the line. The inside
      // neck tag is an add-on kept outside it.placements, so it is left alone.
      [pd, boxes, keys].forEach(function (m) {
        Object.keys(m).forEach(function (k) { if (k !== 'neck-tag' && next.indexOf(k) < 0) delete m[k]; });
      });
      if (it.placement_designs || Object.keys(pd).length) patch.placement_designs = pd;
      if (it.design_boxes || Object.keys(boxes).length) patch.design_boxes = boxes;
      if (it.design_bg_keys || Object.keys(keys).length) patch.design_bg_keys = keys;
      if (Array.isArray(it.mockups) && it.mockups.length) {
        patch.mockups = it.mockups.filter(function (m) { return m && (m.placement === 'neck-tag' || next.indexOf(m.placement) >= 0); });
      }
      return patch;
    }
    function cartAddPlacement(idx, presetId) {
      var c = SinghsCart.read();
      var it = c.items[idx]; if (!it) return;
      // The inside-neck tag rides on the row as a flag (as the catalog adds it).
      if (presetId === 'neck-tag') { SinghsCart.update(idx, { neck_tag: !it.neck_tag }); return; }
      var before = Array.isArray(it.placements) ? it.placements.slice() : [];
      var next = before.slice();
      var movedFrom = null;
      var i = next.indexOf(presetId);
      if (i >= 0) {
        // Toggle off
        next.splice(i, 1);
      } else {
        // Toggle on — but first kick out any sibling in the same
        // exclusive group. This is what makes picking "Full Front"
        // automatically deselect "Center Chest" / "Left Chest" / etc.
        var group = PLACEMENT_EXCLUSIVE_GROUPS[presetId];
        if (group) {
          var out = next.filter(function (p) { return PLACEMENT_EXCLUSIVE_GROUPS[p] === group; });
          if (out.length === 1) movedFrom = out[0];
          next = next.filter(function (p) {
            return PLACEMENT_EXCLUSIVE_GROUPS[p] !== group;
          });
        }
        next.push(presetId);
      }
      // The last spot stays ticked. It used to fall back to Center Chest, which
      // put a chest print on a tote or a cap.
      if (next.length === 0) return;
      var hadMockup = spCartHasMockup(it);
      var patch = spPlacementArtPatch(idx, it, next, movedFrom, movedFrom ? presetId : null);
      patch.sides = next.length;
      SinghsCart.update(idx, patch);
      // The moved logo has no mockup on its new spot yet: draw it.
      if (hadMockup && movedFrom && it.color_id) { try { spRecolorMockups(idx, it.color_id); } catch (e) {} }
      if (window.spTrack) window.spTrack('cart_item_placement_change', { idx: idx, placements: next });
    }
    function cartRemovePlacement(idx, presetId) {
      var c = SinghsCart.read();
      var it = c.items[idx]; if (!it) return;
      var next = (it.placements || []).filter(function(p){ return p !== presetId; });
      if (next.length === 0) return;                   // refuse to leave zero
      SinghsCart.update(idx, spPlacementArtPatch(idx, it, next, null, null));
    }
    // A spot's logo was removed or replaced: its mockup shows artwork that is
    // no longer on the line (2026-12-14). Take the picture down; `forget`
    // also drops the spot's box and key-out mode (the logo is gone, not swapped).
    var _spRedrawSpot = {};
    function spDropSpotMockup(idx, p, forget) {
      var it = (SinghsCart.read().items || [])[idx]; if (!it) return;
      var patch = {}, any = false;
      if (Array.isArray(it.mockups) && it.mockups.some(function (m) { return m && m.placement === p; })) {
        patch.mockups = it.mockups.filter(function (m) { return m && m.placement !== p; }); any = true;
      }
      if (forget) {
        ['design_boxes', 'design_bg_keys'].forEach(function (f) {
          if (it[f] && it[f][p] != null) { var m = Object.assign({}, it[f]); delete m[p]; patch[f] = m; any = true; }
        });
      }
      if (any) SinghsCart.updateSilent(idx, patch);
    }
    function cartAttachItemFile(idx, presetId, file) {
      if (!file) return;
      var _was = (SinghsCart.read().items || [])[idx];
      if (_was && Array.isArray(_was.mockups) && _was.mockups.some(function (m) { return m && m.placement === presetId; })) _spRedrawSpot[idx + '_' + presetId] = true;
      spDropSpotMockup(idx, presetId, false);
      cartItemFiles[idx + '_' + presetId] = file;
      renderCartList();
      if (typeof spLogoPersist === 'function') spLogoPersist(file);
    }
    function cartClearItemFile(idx, presetId) {
      delete cartItemFiles[idx + '_' + presetId];
      delete _spRedrawSpot[idx + '_' + presetId];
      spDropSpotMockup(idx, presetId, true);
      var inp = document.getElementById('design_' + idx + '_' + presetId);
      if (inp) inp.value = '';
      renderCartList();
    }

    // Small HTML-attr escape — also used by the upload label.
    if (typeof escapeAttr !== 'function') {
      window.escapeAttr = function(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
          return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c];
        });
      };
    }

    // Re-sync whenever the visitor types their email/name/phone so the
    // recovery mail has a destination even if they never submit.
    document.addEventListener('DOMContentLoaded', function () {
      ['email','name','phone'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('change', _queueCartSync);
      });
      // Initialize the "Need by" date input's min to today so customers
      // can't pick a date in the past. Date strings are ISO-local.
      var needBy = document.getElementById('needByDate');
      if (needBy) {
        var today = new Date();
        var iso = today.getFullYear() + '-' +
                  String(today.getMonth() + 1).padStart(2, '0') + '-' +
                  String(today.getDate()).padStart(2, '0');
        needBy.min = iso;
      }
    });

    // ───── Mobile keyboard-aware sticky strip ─────────────────────────
    // On phones the live-price strip is position:fixed bottom:0. When
    // the on-screen keyboard opens (user tapping into qty/email fields)
    // iOS Safari leaves position:fixed elements stuck UNDERNEATH the
    // keyboard, hiding the price. We expose the difference between the
    // layout viewport and the visual viewport (= keyboard height + any
    // browser chrome) via a CSS custom property the strip's `bottom`
    // reads. Hidden by default (--sp-keyboard-offset = 0); only set
    // when the visualViewport API reports a real height delta.
    (function initKeyboardOffset() {
      if (typeof window === 'undefined' || !window.visualViewport) return;
      function sync() {
        var vv = window.visualViewport;
        // height delta vs. the layout viewport. Positive when keyboard
        // is up. We add a small 4px breathing room so the strip
        // doesn't touch the keyboard's top edge.
        var raw = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        // Below 100px we treat as noise (browser chrome shifts) and
        // collapse to 0 — prevents the strip from "floating" on
        // address-bar autohide.
        var offset = raw > 100 ? Math.round(raw + 4) : 0;
        document.documentElement.style.setProperty('--sp-keyboard-offset', offset + 'px');
      }
      window.visualViewport.addEventListener('resize', sync);
      window.visualViewport.addEventListener('scroll', sync);
      // Initial sync after layout settles.
      window.addEventListener('load', sync);
      sync();
    })();

    // Per-item live-price cache so we don't refetch every render. Keyed by
    // product_id + qty + sides + decoration_method, so switching DTG/DTF →
    // Embroidery in the Print Method picker yields a fresh fetch instead
    // of a stale DTF-flavoured cache hit.
    var _priceCache = {};
    // Map the UI's service tile values (DTG / DTF / Embroidery / "Not sure")
    // onto the engine's two-method axis: DTG and DTF both quote at the DTF
    // base ladder (same press, same per-side cost); Embroidery layers the
    // surcharge on top via the engine. Unknown / "Not sure" defaults to dtf
    // so the customer sees a price right away — we recommend the right
    // method at quote-reply time anyway.
    function currentDecorationMethod() {
      var s = (typeof state !== 'undefined' && state.service) ? String(state.service).toLowerCase() : '';
      return spEngineMeth(s);
    }
    // Accept an optional `placements` array as the 4th arg — when method
    // is Embroidery the engine multiplies the surcharge by each placement's
    // own multiplier (Left Chest 1×, Center Chest 2×, Full Front 3×, etc.).
    // Without the placements list, the engine defaults to "N × 1× left
    // chest" which mispriced any quote that asked for, say, Full Front
    // embroidery (should be 3× cost, was showing 1×). Cache key includes
    // the placement list so DTF/Embroidery + Center/Full quotes each get
    // their own slot.
    // 2026-05-24 — `methodOverride` accepts a per-item decoration_type
    // (dtg/dtf/embroidery/not-sure/'') so multi-method carts cache + look
    // up under the right key. Without it, an embroidered hat would
    // cache under the global state.service ('dtf' by default), then
    // updateCartTotal's per-item lookup (key contains 'embroidery')
    // would miss → headline shows $— even though the API returned a
    // real price. Legacy callers omitting the param fall back to the
    // global current method (unchanged behavior).
    // Combined-order volume pricing lives below, in spBulkContext. The
    // comment that used to sit here claimed "10 hats + 15 shirts → both at
    // the 25-pc rate" and "the server's checkout pricer applies the identical
    // rule". Neither was true any more: the hats are embroidered and the
    // shirts printed, and the server has scoped pooling to the press since
    // poolingKey() landed. A stale claim about agreement reads exactly like a
    // live one, which is how the cart came to show $14.95 on a tee the
    // checkout charged $18.95 for.
    // ===== SP_BULK_RULE_START — extracted and executed by
    // scripts/check-bulk-qualification.mjs. Everything between the markers
    // must stay pure: no window, no document, no state, no DOM. The whole
    // point is that the rule can be driven numerically off the page.
    // ---- Bulk qualification (shop rule, 2026-10-17) --------------------
    // FIVE OR MORE pieces of the SAME ITEM carrying the SAME DESIGN is what
    // reaches the bulk band. Colour is NOT part of it: three white tees and
    // two black tees carrying one print are one five-piece run off one gang
    // sheet, and the shop quotes them as five. Two different prints across
    // five white tees are two runs, of three and of two, and price as such.
    //
    // This was decided per CART LINE, and catalog.js merged lines on
    // product + colour alone, so both cases came out backwards. Measured on
    // the live engine 2026-10-17 (Gildan 64000, DTF, left chest, 1-4 $24.95
    // / 5-9 $18.95):
    //   3 white design A + 2 white design B -> merged to one line of 5
    //     -> $94.75, where the rule says 3 + 2 at micro-run = $124.75.
    //   3 white + 2 black of ONE design     -> two lines of 3 and 2
    //     -> $124.75, where the rule says one run of 5 = $94.75.
    // Both off by exactly $30 on a five-piece cart, in opposite directions.
    //
    // A short group must keep its OWN qty. The engine floors a sub-5 request
    // whatever tier_qty says (measured: qty=3&tier_qty=10 still returns
    // $24.95), so lifting a short group here would only disagree with the
    // server that actually charges the card.
    function spDesignKey(it) {
      var pd = it && it.placement_designs;
      if (pd && typeof pd === 'object') {
        var ks = Object.keys(pd).filter(function (k) { return pd[k] && pd[k].path; });
        if (ks.length) {
          ks.sort();
          return ks.map(function (k) { return k + ':' + pd[k].path; }).join('+');
        }
      }
      if (it && it.design_path) return 'd:' + it.design_path;
      // No artwork yet (whole-card add, or art to follow). Lines like these
      // group together deliberately: one design is coming, and the customer
      // picking two colours of one tee has not thereby ordered two prints.
      return 'noart';
    }
    // dtg and dtf are one press and one pool; embroidery is its own. Same
    // collapse the engine does in pricingMethod()/poolingKey().
    // ── Mixed lines (2026-11) ─────────────────────────────────────────────
    // One garment, some placements stitched and some printed. The row's
    // decoration_type is 'mixed' and placement_methods says which is which.
    // This is the storefront's half of lib/pricing/mixed in the CRM: the
    // engine prices the stitched placements on the embroidery ladder and adds
    // each printed one at its print step, so a mixed row is a real embroidery
    // run AND a real print run.
    var SP_NO_STITCH = { 'oversized': 1, 'back-full': 1 };
    // Every placement on the row and its method. A placement nobody labelled
    // prints; one that cannot be hooped prints whatever was asked.
    function spMixMethods(it) {
      var out = {}, pm = (it && it.placement_methods) || {};
      (Array.isArray(it && it.placements) ? it.placements : []).forEach(function (p) {
        if (p === 'neck-tag') return;
        out[p] = (pm[p] === 'embroidery' && !SP_NO_STITCH[p]) ? 'embroidery' : 'dtg';
      });
      return out;
    }
    // "back-across:dtg,left-chest:embroidery" — sorted, so it is stable as a
    // key and is exactly what /api/pricing takes as placement_methods.
    function spMixParam(it) {
      var m = spMixMethods(it);
      return Object.keys(m).sort().map(function (k) { return k + ':' + m[k]; }).join(',');
    }
    // '' for an ordinary row. For a mixed row, what it comes to once the
    // choices are read: 'mixed', or a single method when they all agree.
    function spMixKind(it) {
      if (String((it && it.decoration_type) || '').toLowerCase() !== 'mixed') return '';
      var m = spMixMethods(it), e = 0, p = 0;
      Object.keys(m).forEach(function (k) { if (m[k] === 'embroidery') e++; else p++; });
      return (e && p) ? 'mixed' : (e ? 'embroidery' : 'dtf');
    }
    // The method token a row is priced and cached under: 'embroidery', 'dtf',
    // '' (nothing picked: the caller falls back to the page's method), or for
    // a mixed row 'mix~<placement_methods>~<print pool>'. liveUnitPrice turns
    // that last one into the placement_methods request.
    function spEngineMethod(it, printTier) {
      var k = spMixKind(it);
      if (k === 'mixed') return 'mix~' + spMixParam(it) + (printTier ? '~' + printTier : '');
      // An all-printed "mixed" row prints its spots as Fabric Print ('dtg').
      if (k) return k === 'dtf' ? 'dtg' : k;
      var raw = String((it && it.decoration_type) || '').toLowerCase();
      return raw ? spEngineMeth(raw) : '';
    }
    function spBulkMethodKey(it) {
      var k = spMixKind(it);
      if (k === 'mixed') return 'mixed(' + spMixParam(it) + ')';
      if (k) return k;
      return String((it && it.decoration_type) || '').toLowerCase() === 'embroidery'
        ? 'embroidery' : 'dtf';
    }
    // The presses a row runs on: one, or both for a mixed row.
    function spBulkPresses(it) {
      return spMixKind(it) === 'mixed' ? ['embroidery', 'dtf'] : [spBulkMethodKey(it)];
    }
    function spBulkGroupKey(it) {
      var pl = Array.isArray(it && it.placements)
        ? it.placements.filter(function (p) { return p !== 'neck-tag'; }).slice().sort().join(',')
        : '';
      return [String((it && it.product_id) || ''), spBulkMethodKey(it), pl, spDesignKey(it)].join('|');
    }
    function spLineQty(it) {
      return Number(it && it.qty) || ((it && it.roster && it.roster.length) || 0);
    }
    // Everything the rule decides, computed once per cart. `groups` maps an
    // item+design key to its piece count across every colour; `pools` maps a
    // press to the combined pieces of every group that has already qualified.
    //
    // Cross-product pooling is kept, and scoped to the press: once a run
    // clears five it pools with every other qualified run that shares a
    // press, and each prices at the combined tier. It used to be method
    // BLIND here while the CRM's checkout pricer (lib/shop/pricing.ts,
    // pooledByMethod) has scoped by method for a while — five printed tees
    // beside twenty embroidered hoodies showed $14.95/tee in the cart and
    // charged $18.95 at checkout.
    //
    // BYO lines are excluded from both (2026-09-08): pooling exists because a
    // bigger run of OUR blanks earns a better blank price, and a garment the
    // customer supplies buys us no such leverage. Their decoration is still
    // priced by its own qty through /api/pricing/decoration-only.
    function spBulkContext(items) {
      var groups = {}, pools = {}, methodOf = {};
      (items || []).forEach(function (it) {
        if (it && it.is_byo) return;
        // A sample is never priced and never pools (2026-12-07).
        if (it && it.is_sample === true) return;
        var k = spBulkGroupKey(it);
        groups[k] = (groups[k] || 0) + spLineQty(it);
        methodOf[k] = spBulkPresses(it);
      });
      Object.keys(groups).forEach(function (k) {
        if (groups[k] < 5) return;
        // A mixed run counts toward the embroidery pool and the print pool.
        methodOf[k].forEach(function (m) { pools[m] = (pools[m] || 0) + groups[k]; });
      });
      return { groups: groups, pools: pools };
    }
    // The qty a line is PRICED at, and the tier it pools into. One function,
    // so a caller cannot pick up half the rule: renderCartList, the per-item
    // matrix and updateCartTotal all read the price out of _priceCache under
    // a key built from these two numbers, and a caller computing one of them
    // its own way is a silent cache miss and a "Price loading..." that never
    // resolves.
    function spLinePricing(it, ctx) {
      var own = spLineQty(it);
      if (!ctx || (it && it.is_byo)) return { qty: own, tier_qty: 0, group_qty: own };
      var g = ctx.groups[spBulkGroupKey(it)] || 0;
      var pq = g >= 5 ? g : own;
      var presses = spBulkPresses(it);
      var out = { qty: pq, tier_qty: spItemTierQty(pq, ctx.pools[presses[0]] || 0), group_qty: g };
      // Mixed rows only: the print pool its printed placements resolve at.
      // tier_qty above is then the embroidery pool.
      if (presses.length > 1) out.print_tier_qty = spItemTierQty(pq, ctx.pools[presses[1]] || 0);
      return out;
    }
    function spItemTierQty(q, pool) {
      return (q >= 5 && pool > q) ? pool : 0;
    }
    // The presses on which pooling is actually HAPPENING: two or more
    // qualified runs sharing one press. renderCartList's "volume pricing
    // unlocked" banner reads this, so it can only ever announce a pool that
    // exists. It used to add every press together and tell a cart of five
    // printed tees and twenty embroidered hoodies that "every item gets the
    // 25-piece rate" — a number no line in that cart was priced at.
    function spPooledPresses(items) {
      var ctx = spBulkContext(items);
      var groupsByPress = {};
      Object.keys(ctx.groups).forEach(function (k) {
        if (ctx.groups[k] < 5) return;
        var m = k.split('|')[1];
        var on = m.indexOf('mixed(') === 0 ? ['embroidery', 'dtf'] : [m];
        on.forEach(function (x) { groupsByPress[x] = (groupsByPress[x] || 0) + 1; });
      });
      return Object.keys(ctx.pools).filter(function (m) { return (groupsByPress[m] || 0) >= 2; })
        .map(function (m) { return { press: m, pool: ctx.pools[m], groups: groupsByPress[m] }; });
    }
    // ===== SP_BULK_RULE_END

    // ---- Free-tee promo (2026-09-09) -----------------------------------
    // "Order 15+ and the 16th tee is on us." The threshold is the whole
    // mechanic: the median cart is 10 units, so the nudge from 10 -> 15 is
    // what the offer is actually for. Counting has to be live or it does
    // nothing, so spPaintFreeTee runs out of updateCartTotal on every change.
    //
    // BYO is excluded, deliberately and for the same reason it is excluded
    // from volume pooling: we are not giving away a tee on top of garments
    // we did not sell. Keep SP_FREE_TEE_MIN in sync with promos.min_units
    // and FREE_TEE_MIN_UNITS in the CRM's inbound draft builder.
    var SP_FREE_TEE_MIN = 15;

    function spFreeTeeQty(items) {
      var n = 0;
      (items || []).forEach(function (it) {
        if (it.is_byo) return;
        n += Number(it.qty) || ((it.roster && it.roster.length) || 0);
      });
      return n;
    }

    function spFreeTeeQualifies(items) {
      return spFreeTeeQty(items) >= SP_FREE_TEE_MIN;
    }

    function spFtT(key, fallback) {
      try {
        if (window.SP_LANG && typeof window.SP_LANG.t === 'function') {
          var v = window.SP_LANG.t(key);
          if (v && v !== key) return v;
        }
      } catch (_) {}
      return fallback;
    }
    function spFtEsc(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // Paints the row inside the live-estimate strip and gates the green
    // arrival banner. Never throws into the pricing path.
    function spPaintFreeTee(items) {
      try {
        var row = document.getElementById('freeTeeRow');
        var qty = spFreeTeeQty(items);
        var hit = qty >= SP_FREE_TEE_MIN;
        if (row) {
          if (qty <= 0) {
            row.style.display = 'none';
          } else {
            row.style.display = 'block';
            if (hit) {
              row.innerHTML = '<span style="color:#e8ff3c;font-weight:700">&#10003; </span>'
                + spFtEsc(spFtT('quote.freetee.included',
                    'Free tee included - same design. We\'ll confirm your size.'));
            } else {
              var left = SP_FREE_TEE_MIN - qty;
              row.innerHTML = spFtEsc(
                spFtT('quote.freetee.nudge', 'Add {n} more and the 16th tee is on us.')
                  .replace('{n}', String(left))
              );
            }
          }
        }
        // The arrival banner used to show for anyone who came in via the
        // popup, at any cart size -- so a 3-piece cart was told a 15-piece
        // offer was "locked to this quote". Gate it on the real number.
        var banner = document.getElementById('promoApplied');
        if (banner && banner.getAttribute('data-promo-armed') === '1') {
          banner.style.display = hit ? 'flex' : 'none';
        }
      } catch (e) { /* never block pricing for a promo row */ }
    }

    // Single source of truth for the _priceCache key. liveUnitPrice WRITES
    // under it and updateCartTotal READS under it; they used to build the
    // string independently, so any new pricing axis had to be added in two
    // places or the cart total would silently miss every cached row and fall
    // back to "Price loading…". Adding the neck tag made that a real risk, so
    // it's one function now.
    // `colorId` (2026-11-26): colourways of one blank do not all cost the same,
    // and the checkout prices the colour on the row. The cart row asked without
    // it, so the engine assumed a colour of its own: a black Adidas A556 showed
    // $43.95 in the cart and charged $44.95 at checkout. Rows with no colour
    // yet keep the old key and the engine's assumed colour.
    function spPriceCacheKey(productId, qty, sides, method, placementsKey, tq, neckTag, colorId) {
      return productId + '_' + qty + '_' + sides + '_' + method + '_' + (placementsKey || '') +
             (tq ? '_t' + tq : '') + (neckTag ? '_nt' : '') + (colorId ? '_c' + colorId : '');
    }

    // `neckTag` (2026-07-31): inside-neck DTG tag, a flat per-piece add-on
    // that applies whether the garment is printed or embroidered. It is NOT a
    // placement — it must not go through embroidery_placements, or it would
    // pick up placement multipliers and a print side it doesn't have.
    function liveUnitPrice(productId, qty, sides, placements, cb, methodOverride, tierQty, neckTag, colorId) {
      // Backwards-compat: older callers pass (productId, qty, sides, cb)
      // with no placements arg. Detect and shift.
      if (typeof placements === 'function') { cb = placements; placements = []; }
      // Normalize the per-item method onto the engine's two-method
      // axis: 'embroidery' stays as-is; anything else (dtg/dtf/
      // not-sure/'') maps to 'dtf' for pricing purposes (DTG + DTF
      // share the same base ladder; not-sure defaults to dtf so the
      // customer sees a number while we recommend at quote-reply).
      var method;
      // A mixed row arrives as 'mix~<placement_methods>~<print pool>' (see
      // spEngineMethod). The whole token is the cache key, so two rows mixed
      // differently never share a price.
      var mixTok = null;
      if (methodOverride) {
        var raw = String(methodOverride).toLowerCase();
        if (raw.indexOf('mix~') === 0) { mixTok = raw.split('~'); method = raw; }
        else method = spEngineMeth(raw);
      } else {
        method = currentDecorationMethod();
      }
      var placementsArr = Array.isArray(placements) ? placements.slice() : [];
      var placementsKey = placementsArr.join(',');
      var tq = spItemTierQty(Number(qty) || 0, Number(tierQty) || 0);
      var key = spPriceCacheKey(productId, qty, sides, method, placementsKey, tq, neckTag, colorId);
      if (_priceCache[key]) { cb(_priceCache[key]); return; }
      // localStorage read-through (6h TTL): the qty ladder + tier cards
      // fire several of these per pick — returning visitors and repeat
      // picks skip the network entirely.
      try {
        var lsHit = JSON.parse(localStorage.getItem('spPrice_' + key) || 'null');
        if (lsHit && typeof lsHit.p === 'number' && (Date.now() - lsHit.ts) < 6 * 3600 * 1000) {
          _priceCache[key] = lsHit.p;
          cb(lsHit.p);
          return;
        }
      } catch (e) {}
      var url = PRICING_API_FOR_QUOTE +
        '?product_id=' + encodeURIComponent(productId) +
        '&qty=' + qty + '&sides=' + sides +
        '&decoration_method=' + (mixTok ? 'dtg' : method);
      if (placementsKey) url += '&embroidery_placements=' + encodeURIComponent(placementsKey);
      if (mixTok) {
        url += '&placement_methods=' + encodeURIComponent(mixTok[1] || '');
        if (mixTok[2]) url += '&print_tier_qty=' + mixTok[2];
      }
      if (tq) url += '&tier_qty=' + tq;
      if (neckTag) url += '&neck_tag=1';
      if (colorId) url += '&color_id=' + encodeURIComponent(colorId);
      // The site minimum is per PRODUCT across colours and designs
      // (2026-12-07): send what the cart holds of this product so a row of 3
      // beside a row of 2 of the same tee is not refused as a 3.
      try {
        var _pq = 0;
        SinghsCart.read().items.forEach(function (o) {
          if (!o || o.is_sample === true || o.is_byo || String(o.product_id || '') !== String(productId || '')) return;
          _pq += Number(o.qty) || 0;
        });
        if (_pq > Number(qty)) url += '&product_qty=' + _pq;
      } catch (e) {}
      fetch(url)
        .then(function(r){
          if (r.ok) return r.json();
          // Fabric Print on a polyester / blend blank: mark the product's rows
          // Film-Print-only; the method chips then switch the row over.
          return r.json().then(function (e) {
            if (e && e.reason === 'fabric_print_needs_cotton') {
              try {
                var c = SinghsCart.read();
                c.items.forEach(function (o, i) {
                  if (o && String(o.product_id || '') === String(productId || '') && !(Array.isArray(o.print_methods) && o.print_methods.indexOf('dtg') < 0)) {
                    SinghsCart.updateSilent(i, { print_methods: ['dtf'] });
                  }
                });
                setTimeout(function () { try { renderCartList(); } catch (_) {} }, 0);
              } catch (_) {}
            }
            return null;
          }).catch(function () { return null; });
        })
        .then(function(d){
          var p = d && typeof d.unit_price === 'number' ? d.unit_price : null;
          // Film Print's "Save $X" on this product's method chips.
          if (d && typeof d.film_unit_price === 'number' && typeof d.fabric_unit_price === 'number') {
            window._spFilmSaveByPid = window._spFilmSaveByPid || {};
            var _sv = Math.round((d.fabric_unit_price - d.film_unit_price) * 100) / 100;
            if (window._spFilmSaveByPid[productId] !== _sv) {
              window._spFilmSaveByPid[productId] = _sv;
              setTimeout(function () { try { renderCartList(); } catch (_) {} }, 0);
            }
          }
          // A mixed request the server did not price as mixed is not a price
          // for this row: showing it would quote print money for stitching.
          if (mixTok && !(d && d.mixed)) p = null;
          if (p != null) {
            _priceCache[key] = p;
            try { localStorage.setItem('spPrice_' + key, JSON.stringify({ p: p, ts: Date.now() })); } catch (e) {}
          }
          cb(p);
        }).catch(function(){ cb(null); });
    }

    // Render the cart list on Step 1. Each item is a row with hero image,
    // brand+style+name, editable qty + sides, per-unit + subtotal, remove.
    // Jersey cart items are fully customized on the /jerseys page (roster,
    // font, names+numbers DTF, optional logo) and carry their own engine-
    // computed unit price (jersey_unit_price). Render them as a FINISHED
    // line item — not through the generic placement/method/upload editor,
    // which would re-prompt for art and double-charge decoration.
    function jEsc(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    // BYO cart row (2026-09-08). Deliberately spare next to a catalog row:
    // there is no blank to show, so no hero image, no colour swatches, no
    // size grid and no Customize button - all of those describe a garment WE
    // supply. What the rep actually needs is what it is, what it is made of,
    // how many, and how it gets decorated.
    function byoCartItemHtml(it, idx) {
      var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function () { return ''; };
      var lblQty    = _t('quote.cart.item.qty')    || 'Qty';
      var lblRemove = _t('quote.cart.item.remove') || 'Remove';
      var qty = Number(it.qty) || 0;
      var methodLabel = it.decoration_type === 'embroidery'
        ? (_t('quote.byoline.emb.l') || 'Embroidery')
        : (it.decoration_type === 'dtg' && it.print_v >= 2 ? (_t('quote.byoline.dtg.l') || 'Fabric Print')
          : (it.decoration_type ? (_t('quote.byoline.dtf.l') || 'Film Print')
                                : (_t('quote.byoline.unsure.l') || 'Not sure')));
      // Where it goes, spelled out. A line that says "Embroidery" and nothing
      // else is one the rep has to phone about.
      var plNames = (it.placements || []).map(function (id) {
        for (var i = 0; i < SP_BYO_PLACEMENTS.length; i++)
          if (SP_BYO_PLACEMENTS[i].id === id) return spByoPlacementLabel(SP_BYO_PLACEMENTS[i]);
        return id;
      });
      var plLabel = plNames.length ? ' \u00b7 ' + jEsc(plNames.join(', ')) : '';

      var priceHtml = (typeof it.byo_unit_price === 'number')
        ? '<strong style="color:#1a1a1a">$' + it.byo_unit_price.toFixed(2) + '</strong> /garment · '
          + (_t('quote.cart.jersey.subtotal') || 'subtotal')
          + ' <strong style="color:#1a1a1a">$' + (it.byo_unit_price * qty).toFixed(2) + '</strong>'
        : (_t('quote.byoline.pending') || 'Decoration priced with your quote');

      return '' +
        '<div class="cart-item cart-item--byo" data-idx="' + idx + '" style="display:flex;gap:14px;padding:14px;border:1.5px solid #e8e6df;border-radius:14px;background:#fff;align-items:flex-start;flex-wrap:wrap;max-width:100%;box-sizing:border-box">' +
        '  <div style="width:72px;height:72px;flex-shrink:0;border-radius:10px;background:#f0eee5;display:flex;align-items:center;justify-content:center">' +
        '    <svg viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="#8a8778" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16 L24 7 L42 16 L42 34 L24 43 L6 34 Z"/><path d="M6 16 L24 25 L42 16"/><line x1="24" y1="25" x2="24" y2="43"/></svg>' +
        '  </div>' +
        '  <div style="flex:1;min-width:200px">' +
        '    <div style="font-size:.66rem;color:#8a7a2a;background:#fbf6d9;display:inline-block;padding:2px 8px;border-radius:50px;font-weight:700;letter-spacing:.05em;text-transform:uppercase">' + (_t('quote.byoline.badge') || 'Your garments') + '</div>' +
        '    <div style="font-size:.95rem;font-weight:600;line-height:1.3;margin-top:5px">' + jEsc(it.byo_description || '') + '</div>' +
        (it.byo_material ? '    <div style="font-size:.78rem;color:#666;margin-top:3px">' + jEsc(it.byo_material) + '</div>' : '') +
        '    <div style="font-size:.78rem;color:#666;margin-top:4px">' + jEsc(methodLabel) + plLabel + '</div>' +
        '    <div class="cart-item-price" id="ci-price-' + idx + '" style="font-size:.82rem;color:#666;margin-top:6px">' + priceHtml + '</div>' +
        '  </div>' +
        '  <div style="display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap">' +
        '    <label style="display:flex;flex-direction:column;font-size:.7rem;color:#888;font-weight:600;letter-spacing:.04em;text-transform:uppercase">' + lblQty +
        '      <input type="number" inputmode="numeric" min="1" max="10000" value="' + qty + '" onchange="onCartItemChange(' + idx + ', {qty: parseInt(this.value)||1})" style="width:80px;padding:6px 8px;margin-top:3px;border:1.5px solid #e8e6df;border-radius:8px;font-weight:600;font-family:inherit;text-align:right"/>' +
        '    </label>' +
        '    <button type="button" onclick="removeCartItem(' + idx + ')" style="background:transparent;border:none;color:#a01a1a;cursor:pointer;font-size:.86rem;font-weight:600;padding:6px 8px" aria-label="Remove">' + lblRemove + '</button>' +
        '  </div>' +
        // Artwork, one upload per placement, the same cards every catalog
        // line gets (cartItemFiles keyed idx_placement → uploaded at submit
        // with cart_item_index). Until 2026-10-27 the only upload on the page
        // sat in the blank flow's placement section, which the builder now
        // hides; a BYO customer had nowhere to attach a design.
        renderCartItemUploads(idx, (it.placements || []).slice()) +
        // The same grid every other line gets. A BYO row used to have none, so
        // a customer shipping 50 hoodies could not say how many were larges
        // and the rep had to ask -- about garments already in a box on a van.
        // renderCartItemSizes writes straight back through
        // onCartItemSizeChange, which is generic and syncs qty to the total.
        renderCartItemSizes(idx, it.sizes || {}, qty, it) +
        '</div>';
    }

    // ── Singles (1-5 pieces, singles.js; owner 2026-12-14) ─────────────────
    // A single is finished in its builder: colour, sizes, one front print,
    // the logo and the mockup. The row shows it and can be removed; changing
    // it means building it again. Its price is the OS's (price-cart, read by
    // the builder) and checkout prices it once more.
    // Per piece, with the print-ready fee (once per design) spread over the
    // first line that carries that design, so every sum on this page adds up.
    function spSingleUnit(items, idx) {
      var it = items[idx];
      if (!it || !it.is_single) return null;
      var qty = spLineQty(it) || 1;
      var line = Number(it.single_line_total);
      if (!isFinite(line)) line = (Number(it.single_unit_price) || 0) * qty;
      // 2XL and up cost more: the OS's own figure for the sizes picked (spSizeAddFor).
      line += Number(it.single_size_surcharge) || 0;
      var fee = 0;
      if (it.print_ready && Number(it.single_print_ready_fee) > 0) {
        var first = -1;
        for (var i = 0; i < items.length; i++) { if (items[i] && items[i].is_single && items[i].print_ready && items[i].design_path === it.design_path) { first = i; break; } }
        if (first === idx) fee = Number(it.single_print_ready_fee);
      }
      return Math.round(((line + fee) / qty) * 10000) / 10000;
    }
    function jerseyCartItemHtml(it, idx){
      var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      var label = (it.color_name || '').replace(/_\d+$/, '');
      var qty = (it.roster && it.roster.length) || it.qty || 0;
      var unit = (typeof it.jersey_unit_price === 'number') ? it.jersey_unit_price : null;
      var priceHtml = unit != null
        ? '<strong style="color:#1a1a1a">$' + unit.toFixed(2) + '</strong> /unit · ' + (_t('quote.cart.jersey.subtotal')||'subtotal') + ' <strong style="color:#1a1a1a">$' + (unit*qty).toFixed(2) + '</strong>'
        : (_t('quote.cart.jersey.quoted')||'Priced with your quote');
      var rosterRows = (it.roster||[]).map(function(p,i){
        return '<tr style="color:#444"><td style="color:#aaa;padding:2px 10px 2px 0">'+(i+1)+'</td>'
          + '<td style="padding:2px 10px 2px 0">'+jEsc(p.name||' - ')+'</td>'
          + '<td style="padding:2px 10px 2px 0;text-align:center">'+jEsc(p.number||' - ')+'</td>'
          + '<td style="padding:2px 0">'+jEsc(p.size||' - ')+'</td></tr>';
      }).join('');
      var logo = it.jersey_front_logo;
      // Own-design jerseys (jersey_design_mode 'custom') skip fonts/names/
      // numbers entirely — the customer uploaded finished artwork, either
      // team-wide or one design per jersey.
      var isCustomDesign = it.jersey_design_mode === 'custom';
      var cd = it.jersey_custom_design || null;
      var chip = function(txt){ return '<span style="display:inline-block;background:#f0eee5;border-radius:50px;padding:3px 10px;font-size:.72rem;color:#444;margin:2px 6px 2px 0">'+txt+'</span>'; };
      var deco;
      if (isCustomDesign){
        var placeTxt = { front:(_t('jersey.cz.design.front')||'Front'), back:(_t('jersey.cz.design.back')||'Back'), both:(_t('jersey.cz.design.both')||'Front & back') }[(cd && cd.placement)||'back'];
        var hasFiles = !!(cd && ((cd.front && (cd.front.url||cd.front.path)) || (cd.back && (cd.back.url||cd.back.path)) || cd.same_for_all === false));
        deco = chip((_t('quote.cart.jersey.customdesign')||'Custom design')+' - DTF · '+jEsc(placeTxt)+(hasFiles?' ✓':''));
        if (cd && cd.same_for_all === false) deco += chip(_t('quote.cart.jersey.perjersey')||'one design per jersey');
      } else {
        deco = chip((_t('quote.cart.jersey.namesnumbers')||'Names & numbers')+' - DTF');
        if (logo) deco += chip((_t('quote.cart.jersey.logo')||'Front logo')+' - '+(logo.method==='embroidery'?(_t('jersey.cz.logo.emb')||'Embroidery'):(_t('jersey.cz.logo.dtf')||'DTF'))+' · '+jEsc(logo.placement_label||logo.placement||'')+(logo.url?' ✓':''));
      }
      var font = it.jersey_font_label || it.jersey_font || '';
      // Thumbnail composites the logo — or the team-wide front design — onto
      // the jersey at the position the customer set on the /jerseys page
      // (box = % of the front image).
      var lbox = (logo && logo.url && logo.box) ? logo.box : null;
      if (!lbox && isCustomDesign && cd && cd.front && cd.front.url && cd.box){ lbox = cd.box; logo = { url: cd.front.url, remove_bg: false }; }
      var thumbHtml = lbox
        ? ('<div style="position:relative;width:72px;flex-shrink:0;border-radius:10px;overflow:hidden;background:#fff">' +
           '<img src="'+imgUrl(it.hero_url||'')+'" alt="" style="width:100%;display:block"/>' +
           '<img src="'+imgUrl(logo.url)+'" alt="" style="position:absolute;left:'+lbox.x+'%;top:'+lbox.y+'%;width:'+lbox.w+'%;transform:translate(-50%,-50%);object-fit:contain;'+(logo.remove_bg?'mix-blend-mode:multiply;':'')+'"/></div>')
        : ('<div style="width:72px;height:72px;flex-shrink:0;border-radius:10px;overflow:hidden;background:#f0eee5">' +
           '<img src="'+imgUrl(it.hero_url||'')+'" alt="" style="width:100%;height:100%;object-fit:cover"/></div>');
      return '' +
        '<div class="cart-item" data-idx="'+idx+'" style="display:flex;gap:14px;padding:14px;border:1.5px solid #e8e6df;border-radius:14px;background:#fff;align-items:flex-start;flex-wrap:wrap;max-width:100%;box-sizing:border-box">' +
        thumbHtml +
        '  <div style="flex:1;min-width:220px">' +
        '    <div style="font-size:.7rem;color:#888;font-weight:600;letter-spacing:.05em;text-transform:uppercase">'+(it.brand||'')+' · '+(it.style_number||'')+(it.sport?(' · '+jEsc(it.sport)):'')+'</div>' +
        '    <div style="font-size:.95rem;font-weight:600;line-height:1.3">'+jEsc(it.name||'')+'</div>' +
        '    <div style="font-size:.78rem;color:#666;margin-top:4px">'+(_t('quote.cart.item.color')||'Color:')+' <strong style="color:#1a1a1a">'+(jEsc(label)||' - ')+'</strong>'+(isCustomDesign?'':(' · '+(_t('quote.cart.jersey.font')||'Font')+': <strong style="color:#1a1a1a">'+jEsc(font)+'</strong>'))+'</div>' +
        '    <div style="margin-top:6px">'+deco+'</div>' +
        '    <div class="cart-item-price" id="ci-price-'+idx+'" style="font-size:.82rem;color:#666;margin-top:6px">'+priceHtml+'</div>' +
        '  </div>' +
        '  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">' +
        '    <div style="font-size:.72rem;color:#888;font-weight:600;text-transform:uppercase;letter-spacing:.04em">'+qty+' '+(_t('jersey.cz.players')||'players')+'</div>' +
        '    <a href="/jerseys'+(it.sport?('?sport='+encodeURIComponent(it.sport)):'')+'" style="font-size:.76rem;font-weight:700;color:#1a1a1a;text-decoration:underline">'+(_t('quote.cart.jersey.edit')||'Edit on jerseys page')+'</a>' +
        '    <button type="button" onclick="removeCartItem('+idx+')" style="background:transparent;border:none;color:#a01a1a;cursor:pointer;font-size:.82rem;font-weight:600;padding:2px 4px">'+(_t('quote.cart.item.remove')||'Remove')+'</button>' +
        '  </div>' +
        '  <div style="flex-basis:100%;border-top:1px solid #f0eee5;margin-top:6px;padding-top:8px">' +
        '    <div style="font-size:.7rem;color:#888;font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">'+(_t('quote.cart.jersey.roster')||'Roster')+'</div>' +
        '    <table style="font-size:.8rem;border-collapse:collapse"><tbody>'+rosterRows+'</tbody></table>' +
        '  </div>' +
        '</div>';
    }

    // ---- Cart row quantity: Sample, then the minimum, then up (2026-12-07).
    // There is no 2, 3 or 4 (2 to 9 for embroidery). A typed number under the
    // minimum goes up to it; 1 or less becomes a sample. The minimum is per
    // product across colours (spMinimumProblems), so the floor on one row is
    // what this product still needs beyond its other rows, never less than 1.
    function _spT(k) { return (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? (SP_LANG.t(k) || '') : ''; }
    function spRowMinimum(idx, it) {
      // A singles blank, printed, goes down to one piece.
      if (spSingleBlankOf(it) && (it.is_single === true || it.single_origin === true) && !(window.spIsEmbroideredLine && window.spIsEmbroideredLine(it))) return 1;
      var min = (typeof window.spLineMinimum === 'function') ? window.spLineMinimum(it) : 6;
      var others = 0;
      try {
        var emb = window.spIsEmbroideredLine ? window.spIsEmbroideredLine(it) : false;
        SinghsCart.read().items.forEach(function (o, j) {
          if (j === idx || !o || o.is_sample === true || o.product_id !== it.product_id) return;
          if ((window.spIsEmbroideredLine ? window.spIsEmbroideredLine(o) : false) !== emb) return;
          others += window.spSitePieces ? window.spSitePieces(o) : (Number(o.qty) || 0);
        });
      } catch (e) {}
      return Math.max(2, min - others);
    }
    function spCartQtyControl(idx, it, lblQty) {
      var _t = _spT;
      var lab = 'display:flex;flex-direction:column;font-size:.7rem;color:#888;font-weight:600;letter-spacing:.04em;text-transform:uppercase';
      var link = 'background:none;border:none;padding:0;margin-top:4px;cursor:pointer;font:inherit;font-size:.72rem;font-weight:600;color:#555;text-decoration:underline;text-transform:none;letter-spacing:0';
      var min = (typeof window.spLineMinimum === 'function') ? window.spLineMinimum(it) : 6;
      if (it.is_sample === true) {
        return '    <div style="' + lab + '">' + lblQty +
          '      <span style="margin-top:3px;padding:6px 10px;border:1.5px solid #1a1a1a;border-radius:8px;font-weight:700;color:#1a1a1a;text-transform:none;letter-spacing:0">' + (_t('quote.cart.item.sample') || 'Sample') + '</span>' +
          '      <button type="button" onclick="spSetRowQty(' + idx + ', ' + min + ')" style="' + link + '">' + ((_t('quote.cart.item.order_min') || 'Order {min}+ instead').replace(/\{min\}/g, min)) + '</button>' +
          '    </div>';
      }
      var floor = spRowMinimum(idx, it);
      return '    <label style="' + lab + '">' + lblQty +
        '      <input type="number" inputmode="numeric" min="' + floor + '" max="10000" value="' + (it.qty||50) + '" onchange="spSetRowQty(' + idx + ', this.value)" style="width:80px;padding:6px 8px;margin-top:3px;border:1.5px solid #e8e6df;border-radius:8px;font-weight:600;font-family:inherit;text-align:right"/>' +
        // "Just a sample" only while samples are on (Settings -> Shop in the OS).
        ((typeof window.spSamplesOn === 'function' && window.spSamplesOn() && !spSingleBlankOf(it))
          ? '      <button type="button" onclick="spSetRowQty(' + idx + ', 1)" style="' + link + '">' + (_t('quote.cart.item.make_sample') || 'Just a sample') + '</button>'
          : '') +
        '    </label>';
    }
    function spSetRowQty(idx, raw) {
      var it = SinghsCart.read().items[idx];
      if (!it) return;
      var n = Math.trunc(Number(raw) || 0);
      // Samples off: 1 or less goes up to the row's minimum below, like 2 to 4.
      if (n <= 1 && typeof window.spSamplesOn === 'function' && window.spSamplesOn() && !spSingleBlankOf(it)) {
        // One piece, one size: keep the first size they had picked, if any.
        var sizes = (it.sizes && typeof it.sizes === 'object') ? it.sizes : {};
        var first = Object.keys(sizes).filter(function (k) { return Number(sizes[k]) > 0; })[0];
        var one = {}; if (first) one[first] = 1;
        onCartItemChange(idx, { qty: 1, is_sample: true, sizes: one });
        return;
      }
      var floor = it.is_sample === true ? ((typeof window.spLineMinimum === 'function') ? window.spLineMinimum(it) : 5) : spRowMinimum(idx, it);
      var q = Math.min(10000, Math.max(floor, n));
      var patch = { qty: q, is_sample: false };
      if (it.is_sample === true) patch.sizes = {};
      onCartItemChange(idx, patch);
    }
    window.spSetRowQty = spSetRowQty;


    // ── Singles on the quote page (owner, 2026-12-14) ───────────────────────
    // A singles blank at 1-5 pieces, printed, IS a single: same row and the
    // same product window as every other line, priced from the singles table
    // (the OS prices it again at checkout). spSingleSync keeps the line's
    // single_* fields true to what is on screen.
    function spSingleBlankOf(it) {
      if (!it || it.is_byo || it.is_jersey || !it.product_id) return null;
      var s = (typeof window.spSinglesOn === 'function' && window.spSinglesOn()) ? window.SP_SINGLES : null;
      if (!s) return null;
      for (var i = 0; i < s.products.length; i++) if (s.products[i].product_id === String(it.product_id)) return s.products[i];
      return null;
    }
    function spSingleCfgOf(it) {
      var sp = spSingleBlankOf(it);
      if (!sp || it.is_sample === true) return null;
      // The quote page assumes 6+ (owner, 2026-12-14): only a line that came
      // in as a single from the catalogue is one here. A row started on this
      // page keeps the 6 minimum.
      if (!(it.is_single === true || it.single_origin === true)) return null;
      var q = Number(it.qty) || 0, max = Number((window.SP_SINGLES || {}).max_qty) || 5;
      if (!(q >= 1 && q <= max)) return null;
      var m = String(it.decoration_type || 'dtg').toLowerCase();
      if (m === 'embroidery' || m === 'mixed') return null;
      return sp;
    }
    function spSingleSpotsOf(sp) {
      var s = window.SP_SINGLES || {}, area = (sp && sp.print_area) || 'chest';
      return {
        fronts: (s.placements && s.placements[area]) || (area === 'tote' ? ['bag-front'] : ['left-chest', 'full-front', 'oversized']),
        backs: (s.back_placements && s.back_placements[area]) || (area === 'tote' ? [] : ['back-top', 'back-across', 'back-full'])
      };
    }
    function spSingleAllowed(sp, pid) { var x = spSingleSpotsOf(sp); return x.fronts.indexOf(pid) >= 0 || x.backs.indexOf(pid) >= 0; }
    /** A single's chip price: 'Included', '+$8/ea' or ''. Shared logic with quote.js. */
    function spSingleChipLabel(sp, pid, picked, spots, s) {
      var isFront = spots.fronts.indexOf(pid) >= 0, isBack = spots.backs.indexOf(pid) >= 0;
      var on = picked.indexOf(pid) >= 0;
      var front = picked.filter(function (x) { return spots.fronts.indexOf(x) >= 0; })[0];
      var back = picked.filter(function (x) { return spots.backs.indexOf(x) >= 0; })[0];
      var adds = s.back_adds || { 'back-top': s.back_add_top, 'back-across': s.back_add_across, 'back-full': s.back_add_full };
      var amt = 0;
      if (isBack && front) amt = Number(adds[pid] || 0);
      else if (isFront && back && !on) amt = Number(adds[back] || 0);
      if (amt > 0) return '+$' + (amt % 1 ? amt.toFixed(2) : String(amt)) + '/ea';
      if (on || !(front || back)) return 'Included';
      return '';
    }
    function spSingleAddOf(sp, pid, pls) {
      var s = window.SP_SINGLES || {}, x = spSingleSpotsOf(sp);
      if (pid === 'full-front') return Number(s.full_front_add || 0);
      if (pid === 'oversized') return Number(s.oversized_add != null ? s.oversized_add : 6);
      if (x.backs.indexOf(pid) >= 0 && (pls || []).some(function (p) { return x.fronts.indexOf(p) >= 0; }) && s.back_adds) return Number(s.back_adds[pid] || 0);
      return 0;
    }
    function spSingleTable(sp, n, pls) {
      var s = window.SP_SINGLES || {}, x = spSingleSpotsOf(sp);
      var hasFront = pls.some(function (p) { return x.fronts.indexOf(p) >= 0; });
      var back = pls.filter(function (p) { return x.backs.indexOf(p) >= 0; })[0];
      var base = n <= 1 ? Number(sp.price_1) : Number(sp.price_2_5);
      var ff = pls.indexOf('full-front') >= 0 ? Number(s.full_front_add || 0) : (pls.indexOf('oversized') >= 0 ? Number(s.oversized_add != null ? s.oversized_add : 6) : 0);
      var bk = (hasFront && back && s.back_adds) ? Number(s.back_adds[back] || 0) : 0;
      return Math.round((base + ff + bk) * 100) / 100;
    }
    function spSingleLeadIn() {
      var s = window.SP_SINGLES || {};
      var a = Number(s.lead_days_in_stock_min) || Number(s.lead_days_in_stock) || 2, b = Number(s.lead_days_in_stock) || 4;
      return a < b ? a + '-' + b : String(b);
    }
    // What the sizes picked add (2XL and up), per line, from the OS that will
    // charge it. The page already asks /api/v1/price-cart to price the cart
    // (spRushRefresh, on every change); its answer carries each line's size
    // surcharge, kept here by product, colour, spots, quantity and size mix.
    // Until 2026-12-14 the total read a size grid this flow hides, so it
    // added nothing and the surcharge first showed at Stripe.
    var _spSizeAdd = {};
    function spSizeAddKey(it) {
      if (!it || !it.product_id || !it.color_id) return '';
      var sz = (it.sizes && typeof it.sizes === 'object') ? it.sizes : {};
      var keys = Object.keys(sz).filter(function (k) { return Number(sz[k]) > 0; }).sort();
      var sum = keys.reduce(function (a, k) { return a + Number(sz[k]); }, 0);
      if (!keys.length || sum !== (parseInt(it.qty, 10) || 0)) return '';
      return [it.product_id, it.color_id, (it.placements || []).join(','), keys.map(function (k) { return k + ':' + sz[k]; }).join(',')].join('|');
    }
    function spSizeAddStore(sent, j) {
      if (!j || !j.ok || !Array.isArray(j.items)) return;
      var changed = false;
      sent.forEach(function (it, i) {
        var k = spSizeAddKey(it), p = j.items[i];
        if (!k || !p) return;
        var tot = Number(p.size_surcharge_total);
        if (!isFinite(tot)) return;
        var prev = _spSizeAdd[k];
        if (!prev || prev.total !== tot) changed = true;
        _spSizeAdd[k] = { total: tot, by: (p.size_surcharge_by_size && typeof p.size_surcharge_by_size === 'object') ? p.size_surcharge_by_size : null };
      });
      if (changed) { try { renderCartList(); updateCartTotal(); if (_spPayOpen) spOneRenderPay(); } catch (e) {} }
    }
    /** { total, by } for a line's picked sizes, or null when not known (yet). */
    function spSizeAddFor(it) {
      if (!it || it.is_byo || it.is_jersey || it.is_sample === true) return null;
      var k = spSizeAddKey(it);
      return (k && _spSizeAdd[k]) || null;
    }
    function spSizeAddTotal(it) { var a = spSizeAddFor(it); return a ? Number(a.total) || 0 : 0; }
    function spSingleSync() {
      var c = SinghsCart.read(), changed = false, _probe = false;
      (c.items || []).forEach(function (it) {
        var sp = spSingleCfgOf(it);
        if (!sp) {
          if (it.is_single) {
            ['is_single', 'single_unit_price', 'single_line_total', 'single_print_ready_fee', 'single_in_stock', 'single_lead', 'single_size_surcharge', 'single_size_adds'].forEach(function (k) { delete it[k]; });
            changed = true;
          }
          return;
        }
        var pls = (it.placements || []).filter(function (p) { return spSingleAllowed(sp, p); });
        if (!pls.length) pls = [spSingleSpotsOf(sp).fronts[0]];
        var unit = spSingleTable(sp, Number(it.qty), pls);
        var inStock = (sp.in_stock_color_ids || []).indexOf(it.color_id) >= 0;
        var next = {
          is_single: true, single_origin: true, placements: pls, sides: pls.length, decoration_type: 'dtg',
          single_unit_price: unit, single_line_total: Math.round(unit * Number(it.qty) * 100) / 100,
          single_print_ready_fee: it.print_ready ? Number((window.SP_SINGLES || {}).print_ready_fee || 0) : 0,
          single_in_stock: inStock, single_lead: inStock ? spSingleLeadIn() : '5-10'
        };
        var _sc = spSizeAddFor(Object.assign({}, it, { placements: pls }));
        next.single_size_surcharge = _sc ? _sc.total : 0;
        next.single_size_adds = _sc ? _sc.by : null;
        if (!_sc && spSizeAddKey(Object.assign({}, it, { placements: pls }))) _probe = true;
        Object.keys(next).forEach(function (k) {
          if (JSON.stringify(it[k]) !== JSON.stringify(next[k])) { it[k] = next[k]; changed = true; }
        });
      });
      if (changed) SinghsCart.writeSilent(c);
      if (_probe) setTimeout(function () { try { spRushRefresh(); } catch (e) {} }, 0);
    }
    /** "Larger sizes cost more: 2XL +$14.00 · 3XL +$22.00 each ..." for a line's picked sizes, or ''. */
    function spSingleSizeNote(it) {
      var a = spSizeAddFor(it);
      if (!a || !(Number(a.total) > 0)) return '';
      var by = a.by || {}, sz = it.sizes || {};
      var parts = Object.keys(by).filter(function (k) { return Number(by[k]) > 0 && Number(sz[k]) > 0; }).map(function (k) {
        return k + ' +' + spOneMoney(Number(by[k]));   // per piece, as the OS returns it
      });
      var tt = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function () { return ''; };
      return (tt('quote.single.sizeadd') || 'Larger sizes cost more: {list} each. Included in your total ({t}).')
        .replace('{list}', parts.join(' \u00b7 ') || '2XL+').replace('{t}', '+' + spOneMoney(Number(a.total)));
    }
    // The registry can answer after the cart drew: draw it again as singles.
    document.addEventListener('sp:site-minimums', function () { try { renderCartList(); updateCartTotal(); } catch (e) {} });

    // singles.js adds a line from its own builder and calls this to redraw.
    window.spCartRefresh = function () { try { renderCartList(); updateCartTotal(); } catch (e) {} };
    function renderCartList() {
      // Also here, not only from updateCartTotal: that one returns early on an
      // empty cart, so removing the last BYO line left Pay Now switched off
      // with nothing in the cart to explain why.
      spByoSyncPayButtons();
      var host = document.getElementById('cartList');
      var addMore = document.getElementById('cartAddMore');
      var emptyCta = document.getElementById('catalogPickEmpty');
      var singlePick = document.getElementById('catalogPick');
      if (!host) return;
      try { spSingleSync(); } catch (e) {}
      var items = SinghsCart.read().items;
      if (items.length === 0) {
        _spLcOpen = -1; _spLcCount = 0; _spLcSheetHtml = ''; _spPayOpen = false;
        try { document.body.classList.remove('sp-has-lines'); document.body.classList.remove('sp-onepage'); } catch (e) {}
        spLcRenderSheet(); spOneRenderPay();
        try { document.body.classList.remove('sp-lc-open'); } catch (e) {}
        host.style.display = 'none';
        host.innerHTML = '';
        if (addMore) addMore.style.display = 'none';
        // If the cart was just emptied and there's no ?product= URL prefill
        // either, surface the empty-state CTA so the customer has a clear
        // next step (instead of an unexplained blank Step 1).
        var hasUrlProduct = new URLSearchParams(location.search).get('product');
        if (!hasUrlProduct) {
          if (emptyCta)   emptyCta.style.display = 'flex';
          if (singlePick) singlePick.style.display = 'none';
          // Un-hide the legacy product grid + fields that cart mode hides
          // so the visitor still has a fallback path to fill out the quote.
          ['legacyProductGroup','blankBrandSection','globalPrintMethodGroup']
            .forEach(function(id){ var el = document.getElementById(id); if (el) el.style.display = ''; });
          document.querySelectorAll('.form-group, .color-section').forEach(function(g){
            var lbl = g.querySelector('label'); var k = lbl ? (lbl.getAttribute('data-i18n')||'') : '';
            if (k === 'quote.garmentsource' || k === 'quote.garmentcolor') g.style.display = '';
          });
          // dropZoneWrapper stays permanently hidden — per-placement uploads
          // in Step 1 are the only upload path. (Old fallback removed.)
          // Re-show the GLOBAL placement section for the legacy single-
          // product flow (we hide it in cart mode below).
          document.querySelectorAll('.placement-section').forEach(function(el){ el.style.display = ''; });
          // (2026-07-03 — the old pill-2 / Step-2 restore is gone: the
          // flow is 2 steps for every path now. The global size grid on
          // Step 1 is handled by refreshGlobalSizeSection below.)
        }
        // Clear the right-panel cart total too. Hiding the strip is not
        // enough: textContent stays readable on a display:none node, and
        // the submit handler scrapes #livePriceTotal with no visibility
        // check — so an emptied cart used to keep quoting its old total.
        // (2026-08-11)
        var strip = document.getElementById('livePriceStrip');
        if (strip) strip.style.display = 'none';
        var staleTotal = document.getElementById('livePriceTotal');
        if (staleTotal) staleTotal.textContent = '$ - ';
        refreshGlobalSizeSection();
        // Cart emptied → hand back to the guided flow so the visitor
        // resumes the product → qty → tier sequence instead of landing on
        // the ungated everything-at-once legacy layout.
        if (typeof window.spOnCartEmptied === 'function') window.spOnCartEmptied();
        return;
      }
      try { document.body.classList.add('sp-has-lines'); } catch (e) {}
      // Cart is active — hide single-product UI + empty CTA.
      host.style.display = 'flex';
      if (addMore)    addMore.style.display = 'block';
      if (emptyCta)   emptyCta.style.display = 'none';
      if (singlePick) singlePick.style.display = 'none';
      // Hide legacy product grid and redundant fields (same logic as
      // single-product prefill). 2026-05-24 — globalPrintMethodGroup
      // joins this list: per-item method pickers in each cart row mean
      // the global DTG/DTF/Embroidery selector is duplicate work.
      ['legacyProductGroup','blankBrandSection','globalPrintMethodGroup']
        .forEach(function(id){ var el = document.getElementById(id); if (el) el.style.display = 'none'; });
      document.querySelectorAll('.form-group, .color-section').forEach(function(g){
        var lbl = g.querySelector('label'); var k = lbl ? (lbl.getAttribute('data-i18n')||'') : '';
        if (k === 'quote.garmentsource' || k === 'quote.garmentcolor') g.style.display = 'none';
      });
      var dz = document.getElementById('dropZoneWrapper'); if (dz) dz.style.display = 'none';
      // Hide the GLOBAL placement section + its upload list — placements are
      // now per-cart-item. The global picker stays available for the legacy
      // single-product (non-cart) path; we re-show it in the cart-empty
      // branch above.
      document.querySelectorAll('.placement-section').forEach(function(el){ el.style.display = 'none'; });
      // 2026-07-03 — cart rows carry their own per-item size grids, so
      // the global Step-1 size section is redundant noise in cart mode.
      refreshGlobalSizeSection();

      var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      var lblColor  = _t('quote.cart.item.color')  || 'Color:';
      var lblPickColor = _t('quote.cart.item.pickcolor') || 'Choose a colour →';
      var lblQty    = _t('quote.cart.item.qty')    || 'Qty';
      var lblRemove = _t('quote.cart.item.remove') || 'Remove';
      // Combined-order volume banner: when two or more 5+ lines pool, say
      // so plainly — it's a real discount and the reason to add more items.
      spOneDefaultMethod(items);
      var _bulkCtx = spBulkContext(items);
      spLcSyncOpen(items);
      spOneApplyLogo(items);
      // One banner per press that is actually pooling (two or more qualified
      // runs on it). A cart that mixes presses gets the press named, so
      // "every item" is never said about items that did not get the rate.
      var _pooled = spPooledPresses(items);
      var _mixed = Object.keys(_bulkCtx.pools).length > 1 ||
        items.some(function (it) { return !it.is_byo && spBulkMethodKey(it) !== (_pooled[0] || {}).press; });
      var comboStrip = _pooled.map(function (pp) {
        var key = !_mixed ? 'quote.cart.combo' : (pp.press === 'embroidery' ? 'quote.cart.combo.emb' : 'quote.cart.combo.dtf');
        var fallback = !_mixed
          ? 'Volume pricing unlocked: {n} pieces combined across your order - every item gets the {n}-piece rate.'
          : (pp.press === 'embroidery'
              ? 'Volume pricing unlocked: {n} embroidered pieces combined - every embroidered item gets the {n}-piece rate.'
              : 'Volume pricing unlocked: {n} printed pieces combined - every printed item gets the {n}-piece rate.');
        var comboMsg = (_t(key) || fallback).replace(/\{n\}/g, pp.pool);
        return '<div class="spComboStrip" data-press="' + pp.press + '" style="flex-basis:100%;display:flex;align-items:center;gap:8px;background:#eefaf1;border:1px solid #bfe8cd;border-radius:10px;padding:9px 12px;font-size:.8rem;color:#155c33;font-weight:600">' +
          '<span aria-hidden="true" style="font-size:.9rem">✓</span><span>' + comboMsg + '</span></div>';
      }).join('');
      var _cg = host.querySelector('.lc--open .lc-colors'), _cgTop = _cg ? _cg.scrollTop : 0;
      var _cgIdx = _cg ? _cg.closest('.lc--open').getAttribute('data-idx') : null;
      host.innerHTML = '<h2 class="sp-sec-h">' + escapeAttr(_spT('quote.one.order') || 'Your order') + '</h2>' + comboStrip + items.map(function(it, idx) {
        if (it.is_jersey) return jerseyCartItemHtml(it, idx);
        if (it.is_byo)    return byoCartItemHtml(it, idx);
        // A single is a normal row; its price is the singles table.
        if (it.is_single) { var _su = spSingleUnit(items, idx); if (_su != null) _spLcUnit[idx] = _su; }
        var _saved = spLcSavedHtml(it, idx);
        if (_spLcOpen !== idx) return _saved;
        var placementsHtml = renderCartPlacementWidget(idx, it.placements || [], it.garment_type);
        // The inside-neck tag is an ADD-ON, not a print side, so it is
        // deliberately absent from it.placements - that is what stops the
        // engine billing it as an extra side. But the upload rows are driven
        // off the same list, so its artwork had nowhere to be attached: the
        // customer selected the tag in the catalogue modal, saw it rendered
        // in the preview, and reached the quote page with only "Design for
        // Left Sleeve". Reported from production 2026-08-01.
        //
        // Two other places in this file already augment a local copy for
        // exactly this reason (see the mockup and compose paths); this one
        // was missed. /api/inbound already ingests placement_designs
        // generically, so once it is attached here it reaches the CRM.
        var uploadPlacements = (it.placements || []).slice();
        if (it.neck_tag && uploadPlacements.indexOf('neck-tag') < 0) uploadPlacements.push('neck-tag');
        var uploadsHtml    = renderCartItemUploads(idx, uploadPlacements);
        // 2026-05-24 — per-item method + sizes widgets, surfaced below
        // the placement chips. Multi-item carts now express things like
        // "DTG tote + DTF tee + embroidered hat" cleanly.
        var methodHtml     = renderCartItemMethod(idx, it.decoration_type || '', it.garment_type, it.qty || 0);
        var sizesHtml      = renderCartItemSizes(idx, it.sizes || {}, it.qty || 0, it);
        // The open line expands in place in the list (owner, 2026-12-09:
        // no popup). The same renderers as before, inside it.
        return spLcOpenHtml(it, idx, { placements: placementsHtml, method: methodHtml, uploads: uploadsHtml });
      }).join('');
      // (The "Free tee - same design, on us $0.00" strip was here. Owner, 2026-12-13: removed.)

      spLcRenderSheet();
      if (_cgIdx !== null && String(_spLcOpen) === _cgIdx) { var _cg2 = host.querySelector('.lc--open .lc-colors'); if (_cg2) _cg2.scrollTop = _cgTop; }
      spMixProbe(items);
      spMixPopFix();
      // Inject per-row swatches + fetch live unit prices.
      items.forEach(function(it, idx) {
        // Jersey lines carry their own engine-computed price and a fixed
        // roster — skip the generic swatch/live-price/tier-matrix fetches
        // (they would overwrite the jersey price and re-prompt decoration).
        if (it.is_jersey) { updateCartTotal(); return; }
        // BYO rows have no product_id and no blank to price, so every
        // catalog fetch below would run with product_id=null. They are
        // priced decoration-only instead. (2026-09-08)
        if (it.is_byo)    { spPaintByoRowPrice(idx, it); return; }
        // A sample has no price, here or anywhere (2026-12-07): paint the
        // swatches so the colour can still be picked, and fetch no price.
        if (it.is_sample === true) {
          var _sEl = document.getElementById('ci-price-' + idx);
          if (_sEl) _sEl.innerHTML = '<strong style="color:#1a1a1a">' + (_spT('quote.cart.item.sample') || 'Sample') + '</strong> · ' + (_spT('quote.cart.item.sample_noprice') || 'one decorated piece, no price shown');
          if (_spRowColors[it.product_id]) paintCartItemSwatches(idx, _spRowColors[it.product_id], it.color_id);
          else fetch(CATALOG_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(it.product_id))
            .then(function(r){ return r.ok ? r.json() : null; })
            .then(function(d) {
              if (!d || !d.products || !d.products.length) return;
              _spRowColors[it.product_id] = d.products[0].colors || [];
              paintCartItemSwatches(idx, d.products[0].colors || [], it.color_id);
            }).catch(function(){});
          updateCartTotal();
          return;
        }
        // Fetch the product's full colour list once so the customer can
        // switch colours per cart row without going back to the catalog.
        // 2026-11-26: the list is kept once fetched. Every change to a row
        // re-renders the cart, and refetching meant the swatches vanished and
        // came back each time, so the row shrank and grew under the cursor.
        if (_spRowColors[it.product_id]) {
          paintCartItemSwatches(idx, _spRowColors[it.product_id], it.color_id);
        } else {
          fetch(CATALOG_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(it.product_id))
            .then(function(r){ return r.ok ? r.json() : null; })
            .then(function(d) {
              if (!d || !d.products || !d.products.length) return;
              var p = d.products[0];
              _spRowColors[it.product_id] = p.colors || [];
              _spRowProducts[it.product_id] = p;
              paintCartItemSwatches(idx, p.colors || [], it.color_id);
            });
        }

        // 2026-05-24 — pass it.decoration_type as the methodOverride
        // (6th arg) so the cache key matches updateCartTotal's lookup.
        // Without it, an embroidered hat would cache under 'dtf' (the
        // global current method) and miss the 'embroidery' lookup
        // below, showing $— in the right-panel headline.
        // Priced at the design group's qty (see spLinePricing); the SUBTOTAL
        // is still this line's own pieces times that unit.
        spPaintRowLivePrice(idx, it, _bulkCtx);
        spPaintEmbOffer(idx, it, items);

        // Live per-item pricing table — qty tiers × sides × decoration method.
        // Hits /api/pricing/live-matrix which returns engine-derived prices
        // for the actual variant's wholesale + garment_type, including DTF
        // and embroidery side-by-side with the cell's implied margin %.
        paintCartItemLiveMatrix(idx, it);
      });
      spLcAfterRender();
    }

    // One row's live unit price. The saved row in the list and the open
    // product window both show it; the window asks again when the colour
    // changes, since the colour picks the variant (and its price).
    var _spLcUnit = {};          // idx -> last unit price painted
    var _spLcNextTxt = {};       // idx -> last next-break line
    var _spLcPromiseTxt = {};    // product|colour -> last delivery sentence
    function spPaintRowLivePrice(idx, it, _bulkCtx) {
        var _itNow = (SinghsCart.read().items || [])[idx];
        if (_itNow && _itNow.is_single && spSingleCfgOf(_itNow)) { spPaintSingleRowPrice(idx, _itNow); return; }
        var _lp = spLinePricing(it, _bulkCtx);
        var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
        liveUnitPrice(it.product_id, _lp.qty, it.sides || 1, it.placements || [], function(price) {
          var row = document.getElementById('ci-sprice-' + idx);
          var el = document.getElementById('ci-price-' + idx);
          if (!row && !el) { updateCartTotal(); return; }
          var qty = spLineQty(it);
          if (price == null) {
            var wait = (_t('quote.cart.item.priceloading')) || 'Price loading…';
            if (row) row.innerHTML = '<span class="lc-s__unit">' + escapeAttr(wait) + '</span>';
            if (el) el.textContent = wait;
            updateCartTotal();
            return;
          }
          _spLcUnit[idx] = price;
          var rate = _lp.tier_qty
            ? ((_t('quote.cart.item.comborate') || '{n}-pc rate').replace(/\{n\}/g, _lp.tier_qty))
            : (_lp.group_qty > qty && _lp.group_qty >= 5
                ? ((_t('quote.cart.item.grouprate') || '{n}-pc rate').replace(/\{n\}/g, _lp.group_qty))
                : '');
          var tag = it.neck_tag ? (_t('quote.cart.item.necktag') || 'incl. inside-neck tag') : '';
          if (row) {
            row.innerHTML = '<span class="lc-s__sub">' + spOneMoney(price * qty + spSizeAddTotal(it)) + '</span>' +
              '<span class="lc-s__unit">' + spOneMoney(price) + (_t('quote.one.perpc') || '/pc') + '</span>' +
              (rate ? '<span class="lc-s__rate">' + escapeAttr(rate) + '</span>' : '');
          }
          var big = document.getElementById('ci-big-' + idx);
          if (big) {
            big.textContent = spOneMoney(price);
            var unit = document.getElementById('ci-unit-' + idx);
            var nSides = Math.max(1, (it.placements || []).length);
            if (unit) unit.textContent = (_t('quote.lc.unit') || '/unit · {n}-side print').replace(/\{n\}/g, nSides);
            if (el) el.innerHTML = [rate, tag].filter(Boolean).map(function (s) { return '<span>' + escapeAttr(s) + '</span>'; }).join(' · ');
            var save = document.getElementById('ci-save-' + idx);
            if (save) save.textContent = spOneMoney(price * qty);
            spLcPaintNextBreak(idx, it, _lp, price);
          }
          updateCartTotal();
        }, spEngineMethod(it, _lp.print_tier_qty), _lp.tier_qty, !!it.neck_tag, it.color_id || '');
    }
    function spPaintSingleRowPrice(idx, it) {
      var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      var price = spSingleUnit(SinghsCart.read().items || [], idx);
      if (price == null) { updateCartTotal(); return; }
      var qty = spLineQty(it);
      _spLcUnit[idx] = price;
      var row = document.getElementById('ci-sprice-' + idx);
      if (row) row.innerHTML = '<span class="lc-s__sub">' + spOneMoney(price * qty) + '</span><span class="lc-s__unit">' + spOneMoney(price) + (_t('quote.one.perpc') || '/pc') + '</span>';
      var big = document.getElementById('ci-big-' + idx);
      if (big) big.textContent = spOneMoney(price);
      var unit = document.getElementById('ci-unit-' + idx);
      if (unit) unit.textContent = (_t('quote.lc.unit') || '/unit · {n}-side print').replace(/\{n\}/g, Math.max(1, (it.placements || []).length));
      var el = document.getElementById('ci-price-' + idx); if (el) el.innerHTML = '';
      var nx = document.getElementById('ci-next-' + idx);
      if (nx) { var sp = spSingleCfgOf(it); nx.textContent = (qty <= 1 && sp) ? (_t('cat.detail.nextbreak') || '${p} each at {n}+').replace('{p}', spSingleTable(sp, 2, it.placements || []).toFixed(2)).replace('{n}', 2) : ''; }
      var save = document.getElementById('ci-save-' + idx);
      if (save) save.textContent = spOneMoney(price * qty);
      updateCartTotal();
    }
    function spOneMoney(n) {
      return '$' + Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    // =====================================================================
    // ONE-PAGE QUOTE (2026-12-09)
    // ---------------------------------------------------------------------
    // Once the cart has an item, /quote is one short page:
    //   1. Your order  - one compact row per item. Tapping it (or Edit) opens
    //      the product window: full screen on a phone, a centred window on a
    //      computer. Colour, where to print, print method, artwork, qty.
    //      "Add another item" opens a search sheet.
    //   2. Your logo   - one upload, attached to every placement that has no
    //      artwork yet. A different logo per placement stays possible inside
    //      the product window.
    //   3. Your details - the step-3 form, with the optional fields folded
    //      under "More details".
    // A sticky bar (phone) / total card (computer) carries the total,
    // "Get my quote" (submits the form, unchanged) and "Pay now", which asks
    // for sizes in a sheet and then runs handlePayment() unchanged.
    // The old row renderers (placements, method, uploads, sizes) are reused
    // as they are; only where they are shown changed. BYO and jersey rows
    // keep their own markup. The empty-cart guided flow is untouched.
    // =====================================================================
    var _spLcOpen = -1;          // index of the open product window, -1 = none
    // Item count at the last render. Starts at what the cart held when the
    // page loaded, so a line added after that (a tier pick from the empty
    // page included) opens its window, and a reload opens nothing.
    var _spLcCount = (function () { try { return SinghsCart.read().items.length; } catch (e) { return null; } })();
    var _spLcSheetHtml = '';     // the open window's markup for this render
    var _spRowProducts = {};     // product_id -> catalog product (specs, counts)
    var _spLcBack = false;       // product window shows the back photo
    var _spLcArtOpen = false;    // "use a different logo" list open
    var _spPayOpen = false;

    function spLcT(k, fb) { var v = _spT(k); return v || fb; }
    function spLcIsCatalogRow(it) { return !!it && !it.is_byo && !it.is_jersey; }
    function spLcValid(it) { return !spLcIsCatalogRow(it) || !!it.color_id; }

    function spLcSyncOpen(items) {
      var n = items.length;
      if (_spLcCount !== null && n > _spLcCount && spLcIsCatalogRow(items[n - 1])) {
        // A line was just added (tier pick, the add sheet, another colour):
        // it opens so the customer finishes it.
        _spLcOpen = n - 1; _spLcBack = false; _spLcArtOpen = false;
        _spLcScrollTo = n - 1;
      }
      if (_spLcOpen >= n || (_spLcOpen >= 0 && !spLcIsCatalogRow(items[_spLcOpen]))) _spLcOpen = -1;
      _spLcCount = n;
      _spLcSheetHtml = '';
    }

    function spLcMethodLabel(it) {
      var t = String(it.decoration_type || '').toLowerCase();
      if (t === 'embroidery') return spLcT('quote.lc.method.emb', 'Embroidery');
      if (t === 'mixed')      return spLcT('quote.lc.method.mixed', 'Print + embroidery');
      if (t === 'dtf') return spLcT('quote.one.method.film', 'Film Print');
      if (t === 'dtg' || t === 'not-sure' || t === 'print') return spLcT('quote.one.method.fabric', 'Fabric Print');
      return spLcT('quote.lc.method.unsure', 'Method: not sure yet');
    }
    function spLcHex(it) {
      var cs = _spRowColors[it.product_id] || [];
      for (var i = 0; i < cs.length; i++) if (cs[i].color_id === it.color_id) return cs[i].hex_code || '';
      return '';
    }
    function spLcPlacements(it) {
      var pls = (it.placements || []).slice();
      if (it.neck_tag && pls.indexOf('neck-tag') < 0) pls.push('neck-tag');
      return pls;
    }
    function spLcHasArt(idx, it) {
      if (spCartHasMockup(it) || it.design_path) return true;
      if (it.placement_designs && Object.keys(it.placement_designs).length) return true;
      return spLcPlacements(it).some(function (p) { return !!cartItemFiles[idx + '_' + p]; });
    }

    // Whether an item carries a logo: 'own' or 'none'. (There is no
    // whole-order logo since 2026-12-13.)
    function spLcLogoKind(idx, it) {
      return spLcHasArt(idx, it) ? 'own' : 'none';
    }
    function spOneLogoThumb(logo) {
      var isImg = /^image\/(png|jpe?g|gif|webp|svg)/i.test(logo.mime || '') || /\.(png|jpe?g|gif|webp|svg)$/i.test(logo.filename || '');
      // A file picked in this visit has no address yet: show it from memory.
      if (isImg && !logo.signed_url && logo.file) {
        try { if (!logo.file._spUrl) logo.file._spUrl = URL.createObjectURL(logo.file); logo = { signed_url: logo.file._spUrl, filename: logo.filename, mime: logo.mime }; } catch (e) {}
      }
      return (isImg && logo.signed_url) ? '<img src="' + escapeAttr(logo.signed_url) + '" alt=""/>' : '<span>' + escapeAttr(((logo.filename || '').split('.').pop() || '').toUpperCase()) + '</span>';
    }

    // The customer's own logo on the row's little garment photo, at about
    // the spot they chose. It used to be a yellow dot. Only front spots, and
    // only a file a browser can draw (a PDF or AI file shows nothing here).
    var SP_THUMB_SPOT = {
      'left-chest': [61, 31, 15], 'right-chest': [39, 31, 15], 'center-chest': [50, 33, 26],
      'full-front': [50, 42, 38], 'oversized': [50, 44, 44], 'front': [50, 33, 26]
    };
    function spLcThumbLogo(idx, it) {
      var pd = it.placement_designs || {};
      var spots = spLcPlacements(it);
      for (var i = 0; i < spots.length; i++) {
        var at = SP_THUMB_SPOT[spots[i]];
        if (!at) continue;
        var f = cartItemFiles[idx + '_' + spots[i]], d = pd[spots[i]], src = '';
        var name = (f && f.name) || (d && d.filename) || '';
        var isImg = /^image\/(png|jpe?g|gif|webp|svg)/i.test((f && f.type) || (d && d.mime) || '') || /\.(png|jpe?g|gif|webp|svg)$/i.test(name);
        if (!isImg) continue;
        if (f instanceof File) { try { if (!f._spUrl) f._spUrl = URL.createObjectURL(f); src = f._spUrl; } catch (e) {} }
        else if (d && d.signed_url) src = d.signed_url;
        if (!src) continue;
        return '<img class="lc-s__logo" alt="" aria-hidden="true" src="' + escapeAttr(src) + '" style="left:' + at[0] + '%;top:' + at[1] + '%;width:' + at[2] + '%" onerror="this.remove()"/>';
      }
      return '';
    }

    // ---- the row in "Your order" -----------------------------------------
    function spLcSavedHtml(it, idx) {
      var label = (it.color_name || '').replace(/_\d+$/, '');
      var hex = spLcHex(it);
      var spots = spLcPlacements(it).map(function (p) { return (spRowSidesCollapsed(it, it.garment_type) && spSideName(placementGroupsFor(it.garment_type), p)) || _placementLabel(p); }).join(' + ');
      var qty = spLineQty(it);
      var colour = it.color_id
        ? '<span class="lc-s__colour">' + (hex ? '<span class="lc-dot" style="background:' + hex + '"></span>' : '') + escapeAttr(label) + '</span>'
        : '<span class="lc-s__needs">' + escapeAttr(spLcT('quote.one.pickcolour', 'Pick a colour')) + '</span>';
      var price = it.is_sample === true
        ? '<span class="lc-s__sub">' + escapeAttr(spLcT('quote.cart.item.sample', 'Sample')) + '</span>'
        : (_spLcUnit[idx] != null
            ? '<span class="lc-s__sub">' + spOneMoney(_spLcUnit[idx] * qty + (it.is_single ? 0 : spSizeAddTotal(it))) + '</span><span class="lc-s__unit">' + spOneMoney(_spLcUnit[idx]) + (spLcT('quote.one.perpc', '/pc')) + '</span>'
            : '<span class="lc-s__unit">…</span>');
      return '' +
        '<div class="cart-item lc lc--saved" data-idx="' + idx + '">' +
        '  <button type="button" class="lc-s__hit" onclick="spLcOpenLine(' + idx + ')" aria-label="' + escapeAttr(spLcT('quote.lc.edit', 'Edit') + ' ' + (it.name || '')) + '"></button>' +
        '  <span class="lc-s__thumb">' +
        '    <img id="ci-simg-' + idx + '" src="' + imgUrl(spCartThumbSrc(it)) + '" alt=""/>' +
        (spCartHasMockup(it) ? '' : spLcThumbLogo(idx, it)) +
        '  </span>' +
        '  <span class="lc-s__main">' +
        '    <span class="lc-brand">' + escapeAttr(it.brand || '') + ' · ' + escapeAttr(it.style_number || '') + '</span>' +
        '    <span class="lc-s__name">' + escapeAttr(it.name || '') + '</span>' +
        '    <span class="lc-s__facts">' + colour + '<span class="lc-s__sep">·</span>' + qty + ' ' + escapeAttr(spLcT('quote.lc.pcs', 'pcs')) + '</span>' +
        '    <span class="lc-s__facts lc-s__spots">' + escapeAttr(spots) + ' · ' + escapeAttr(spLcMethodLabel(it)) + '</span>' +
        (spSingleSizeNote(it) ? '    <span class="lc-s__facts" style="color:#6b5200">' + escapeAttr(spSingleSizeNote(it)) + '</span>' : '') +
        (it.is_single ? '    <span class="lc-s__facts" style="color:#155c33">' + escapeAttr(it.single_in_stock
            ? spByoT('quote.single.ships', 'In stock · ships in {d} business days').replace('{d}', it.single_lead || '')
            : spByoT('quote.single.ships.other', 'Ships in {d} business days').replace('{d}', it.single_lead || '')) + '</span>' : '') +
        (function () {
          var k = spLcLogoKind(idx, it);
          // No logo yet: the tag IS the upload (2026-12-11). It used to only
          // say so, with the upload box further down the page.
          if (k !== 'order' && k !== 'own') {
            // One logo already on the order: a tap puts the same one here.
            // More than one (or none): the tag opens this item's logo box.
            var known = spLogoList();
            if (known.length === 1) {
              return '    <button type="button" class="lc-s__tag lc-s__tag--none lc-s__tag--add" onclick="event.stopPropagation();spLogoUse(' + idx + ',0)">' + escapeAttr(spLcT('quote.one.logo.same', 'Use same logo')) + '</button>';
            }
            return '    <button type="button" class="lc-s__tag lc-s__tag--none lc-s__tag--add" onclick="event.stopPropagation();spLcOpenArt(' + idx + ')">' + escapeAttr(spLcT('quote.one.tag.add', '+ Add your logo')) + '</button>';
          }
          return '    <span class="lc-s__tag lc-s__tag--' + k + '">' + escapeAttr(
            k === 'order' ? spLcT('quote.one.tag.order', 'Order logo')
            : k === 'own' ? spLcT('quote.one.tag.own', 'Logo added')
            : spLcT('quote.one.tag.none', 'No logo yet')) + '</span>';
        })() +
        '  </span>' +
        '  <span class="lc-s__side">' +
        '    <span class="lc-s__price" id="ci-sprice-' + idx + '">' + price + '</span>' +
        '    <span class="lc-s__acts">' +
        '      <span class="lc-s__edit">' + escapeAttr(spLcT('quote.lc.edit', 'Edit')) + '</span>' +
        '      <button type="button" class="lc-s__remove" onclick="removeCartItem(' + idx + ')">' + escapeAttr(spLcT('quote.cart.item.remove', 'Remove')) + '</button>' +
        '    </span>' +
        '  </span>' +
        '</div>';
    }

    // ---- the product window ----------------------------------------------
    function spLcOpenHtml(it, idx, parts) {
      var label = (it.color_name || '').replace(/_\d+$/, '');
      var prod = _spRowProducts[it.product_id];
      var count = prod && prod.color_count ? prod.color_count : ((_spRowColors[it.product_id] || []).length || '');
      var hasArt = spLcHasArt(idx, it);
      var _same = spLogoSameHtml(idx, it);
      return '' +
        '<div class="cart-item lc lc--open" data-idx="' + idx + '" role="group" aria-label="' + escapeAttr(it.name || '') + '">' +
        '  <div class="lc-grab" aria-hidden="true"></div>' +
        '  <div class="lc-head">' +
        '    <div class="lc-head__id">' +
        '      <div class="lc-brand">' + escapeAttr(it.brand || '') + ' · ' + escapeAttr(it.style_number || '') + '</div>' +
        '      <div class="lc-name">' + escapeAttr(it.name || '') + '</div>' +
        '    </div>' +
        '    <div class="lc-head__price">' +
        '      <div class="lc-big" id="ci-big-' + idx + '">' + (_spLcUnit[idx] != null ? spOneMoney(_spLcUnit[idx]) : '$-') + '</div>' +
        '      <div class="lc-unit" id="ci-unit-' + idx + '">' + escapeAttr((spLcT('quote.lc.unit', '/unit · {n}-side print')).replace(/\{n\}/g, Math.max(1, (it.placements || []).length))) + '</div>' +
        '      <div class="lc-next" id="ci-next-' + idx + '">' + escapeAttr(_spLcNextTxt[idx] || '') + '</div>' +
        '      <div class="lc-promise" id="ci-promise-' + idx + '">' + escapeAttr(_spLcPromiseTxt[it.product_id + '|' + it.color_id] || '') + '</div>' +
        '    </div>' +
        '    <button type="button" class="lc-x" onclick="spLcClose()" aria-label="' + escapeAttr(spLcT('quote.one.minimize', 'Minimize')) + '"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
        '  </div>' +
        '  <div class="lc-scroll">' +
        '    <div class="lc-body">' +
        '      <div class="lc-left">' +
        '        <div class="lc-stage"><img id="ci-img-' + idx + '" class="sp-zoomable" onclick="spZoom(this.currentSrc || this.src)" src="' + imgUrl(spLcStageSrc(it)) + '" alt=""/></div>' +
        '        <div class="lc-thumbs" id="ci-thumbs-' + idx + '"></div>' +
        '        <div class="lc-colorname">' + escapeAttr(spLcT('quote.lc.color', 'Color:')) + ' <strong id="ci-color-' + idx + '" class="' + (it.color_id ? '' : 'is-missing') + '">' + escapeAttr(label || spLcT('quote.lc.pickone', 'pick one')) + '</strong></div>' +
        '        <div class="lc-avail" id="ci-avail-' + idx + '"></div>' +
        '      </div>' +
        '      <div class="lc-right">' +
        '        <div class="lc-sec">' +
        '          <div class="lc-sec__h"><span>' + escapeAttr(spLcT('quote.lc.allcolors', 'All colors')) + ' (<span id="ci-ccount-' + idx + '">' + (count || '…') + '</span>)</span>' +
        '            <button type="button" class="lc-morecol" onclick="spLcAddColour(' + idx + ')" ' + (it.color_id ? '' : 'disabled') + '><span class="lc-morecol__mark" aria-hidden="true">+</span>' + escapeAttr(spLcT('quote.lc.addcolour', 'Add more colours')) + '</button>' +
        '          </div>' +
        '          <div class="lc-colors" id="ci-swatches-' + idx + '">' + (_spRowColors[it.product_id] ? spLcColorsHtml(spLcColorList(_spRowColors[it.product_id], it.color_id, spSingleFastIds(it)), it.color_id) : '<div class="lc-loading">' + escapeAttr(spLcT('quote.lc.loadingcolors', 'Loading colours…')) + '</div>') + '</div>' +
        '        </div>' +
        '      </div>' +
        '    </div>' +
        '    <div class="lc-more">' +
        '        <div class="lc-sec lc-where">' +
        '          <div class="lc-sec__h"><span>' + escapeAttr(spLcT('quote.one.where', 'Where to print')) + '</span></div>' +
                   parts.placements +
        '        </div>' +
        '        <div class="lc-sec lc-how">' + parts.method + '</div>' +
        '        <div class="lc-sec lc-art">' +
        '          <div class="lc-sec__h"><span>' + escapeAttr(spLcT('quote.one.logo.sec', 'Logo')) + '</span></div>' +
        _same + parts.uploads +
        // No button once the mockup exists (owner, 2026-12-14): the "Customize"
        // button on each logo row reopens the editor on that placement.
        (hasArt && !spCartHasMockup(it) ? '<button type="button" id="spCartCzBtn-' + idx + '" class="lc-czbtn" onclick="spLaunchCartCustomizer(' + idx + ')">' + escapeAttr(spLcT('quote.lc.preview', 'Preview my logo on it')) + '</button>' : '') +
        '        </div>' +
        '        <div class="lc-sec lc-specs" id="ci-specs-' + idx + '">' + spLcSpecsHtml(_spRowProducts[it.product_id]) + '</div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="lc-foot">' +
             spCartQtyControl(idx, it, spLcT('quote.cart.item.qty', 'Qty')) +
        '    <div class="lc-foot__right">' +
        '      <span class="lc-foot__msg" id="ci-msg-' + idx + '" role="status" aria-live="polite"></span>' +
        '      <div class="cart-item-price lc-sub" id="ci-price-' + idx + '"></div>' +
        '      <button type="button" class="lc-btn lc-btn--done" onclick="spLcDone(' + idx + ')">' + escapeAttr(spLcT('quote.one.save', 'Save')) + ' · <span id="ci-save-' + idx + '">' + (_spLcUnit[idx] != null ? spOneMoney(_spLcUnit[idx] * spLineQty(it)) : '…') + '</span></button>' +
        '    </div>' +
        '  </div>' +
        '</div>';
    }

    // The photo the window opens on: the mockup if there is one, else the
    // chosen colour's front (or back, if that was the view last shown).
    function spLcStageSrc(it) {
      if (spCartHasMockup(it)) return spCartThumbSrc(it);
      var c = (_spRowColors[it.product_id] || []).filter(function (x) { return x.color_id === it.color_id; })[0];
      if (c) return (_spLcBack && c.mockup_back_url) ? c.mockup_back_url : (c.mockup_front_url || spCartThumbSrc(it));
      return spCartThumbSrc(it);
    }
    function spLcRenderSheet() {
      var host = document.getElementById('spSheet');
      if (!host) {
        host = document.createElement('div');
        host.id = 'spSheet';
        host.className = 'sp-sheet';
        document.body.appendChild(host);
      }
      if (_spLcSheetHtml) {
        var prev = host.querySelector('.lc--open');
        var same = !!(prev && prev.getAttribute('data-idx') === String(_spLcOpen));
        var sc = host.querySelector('.lc-scroll'), cg = host.querySelector('.lc-colors');
        var keepTop = same && sc ? sc.scrollTop : 0, keepCols = same && cg ? cg.scrollTop : 0;
        host.innerHTML = '<div class="sp-sheet__scrim" onclick="spLcClose()"></div>' + _spLcSheetHtml;
        if (same) {
          var sc2 = host.querySelector('.lc-scroll'); if (sc2) sc2.scrollTop = keepTop;
          var cg2 = host.querySelector('.lc-colors'); if (cg2) cg2.scrollTop = keepCols;
          var card = host.querySelector('.lc--open'); if (card) card.classList.add('is-redraw');
        }
        host.hidden = false;
        document.body.classList.add('sp-sheet-open');
      } else {
        host.innerHTML = '';
        host.hidden = true;
        document.body.classList.remove('sp-sheet-open');
      }
    }

    function spLcGarmentWord(g) {
      var map = { tshirt: 't-shirt', longsleeve: 'long sleeve', hoodie: 'hoodie', crewneck: 'crewneck', polo: 'polo',
                  hat: 'hat', cap: 'cap', tote: 'tote', joggers: 'joggers', quarter_zip: 'quarter-zip', hivis: 'hi-vis' };
      return spLcT('quote.lc.g.' + g, map[g] || (g || '').replace(/_/g, ' '));
    }

    // Named colour grid for the open window.
    function spLcColorList(colors, selectedColorId, fastIds) {
      var seen = {}, list = [];
      fastIds = fastIds || [];
      (colors || []).forEach(function (c) {
        var clean = (c.color_name || '').replace(/_\d+$/, '');
        if (!clean) return;
        if (!seen[clean]) {
          seen[clean] = { hex: c.hex_code, color_id: c.color_id, name: clean, front: c.mockup_front_url, back: c.mockup_back_url,
                          sizes: Array.isArray(c.sizes_in_stock) ? c.sizes_in_stock : [], fast: fastIds.indexOf(c.color_id) >= 0 };
          list.push(seen[clean]);
        } else if (c.color_id === selectedColorId) { seen[clean].color_id = c.color_id; }
        if (fastIds.indexOf(c.color_id) >= 0) seen[clean].fast = true;
      });
      // Singles: the colours on hand come first.
      if (fastIds.length) list = list.map(function (c, i) { return [c, i]; }).sort(function (a, b) { return (a[0].fast ? 0 : 1) - (b[0].fast ? 0 : 1) || a[1] - b[1]; }).map(function (x) { return x[0]; });
      return list;
    }
    function spFastPill() {
      var tt = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      return (tt('cat.detail.single.fast') || '{d} days').replace('{d}', spSingleLeadIn());
    }
    function spSingleFastIds(it) { var sp = spSingleCfgOf(it); return (sp && sp.in_stock_color_ids) || []; }
    function spLcColorsHtml(list, selectedColorId) {
      return list.map(function (c) {
        var on = c.color_id === selectedColorId;
        var oos = !c.sizes.length;
        return '<button type="button" class="lc-col' + (on ? ' is-on' : '') + (oos ? ' is-oos' : '') + '" data-cid="' + escapeAttr(c.color_id) + '" aria-pressed="' + on + '"' +
          ' title="' + escapeAttr(c.name + (oos ? ' (out of stock)' : '')) + '">' +
          '<span class="lc-col__dot" style="background:' + (c.hex || '#ccc') + '"></span>' +
          '<span class="lc-col__name">' + escapeAttr(c.name) + '</span>' +
          (c.fast ? '<span class="lc-col__fast">' + escapeAttr(spFastPill()) + '</span>' : '') + '</button>';
      }).join('');
    }
    // Named colour grid for the open window. Drawn in the window's markup
    // when the list is cached (no flash on redraw); this fills it on the
    // first fetch and wires the clicks.
    function spLcPaintColors(idx, colors, selectedColorId) {
      var host = document.getElementById('ci-swatches-' + idx);
      if (!host) return;
      var it = (SinghsCart.read().items || [])[idx];
      if (!it) return;
      var list = spLcColorList(colors, selectedColorId, spSingleFastIds(it));
      var cc = document.getElementById('ci-ccount-' + idx); if (cc) cc.textContent = list.length;
      if (!host.querySelector('.lc-col')) host.innerHTML = spLcColorsHtml(list, selectedColorId);
      var byId = {}; list.forEach(function (c) { byId[c.color_id] = c; });
      spLcPaintPhotos(idx, it, byId[selectedColorId] || null);
      spLcPaintPromise(idx, it);
      host.querySelectorAll('button.lc-col').forEach(function (btn) {
        btn.addEventListener('click', function (ev) {
          ev.preventDefault();
          var c = byId[btn.getAttribute('data-cid')];
          if (!c) return;
          SinghsCart.updateSilent(idx, { color_id: c.color_id, color_name: c.name, hero_url: c.front || '' });
          var fresh = SinghsCart.read().items[idx];
          host.querySelectorAll('button.lc-col').forEach(function (b) { b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false'); });
          btn.classList.add('is-on'); btn.setAttribute('aria-pressed', 'true');
          var nameEl = document.getElementById('ci-color-' + idx);
          if (nameEl) { nameEl.textContent = c.name; nameEl.classList.remove('is-missing'); }
          var mc = document.querySelector('#cartList .lc-morecol'); if (mc) mc.disabled = false;
          spLcMsg(idx, '');
          spLcPaintPhotos(idx, fresh, c);
          spRecolorMockups(idx, c.color_id);
          spLcPaintPromise(idx, fresh);
          spPaintRowLivePrice(idx, fresh, spBulkContext(SinghsCart.read().items));
          spLcRefreshRow(idx);
          if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate();
        });
      });
    }
    // Redraw one row of "Your order" in place (colour picked in the window).
    function spLcRefreshRow(idx) {
      var it = (SinghsCart.read().items || [])[idx];
      var old = document.querySelector('#cartList .lc--saved[data-idx="' + idx + '"]');
      if (!it || !old) return;
      var priceHtml = (document.getElementById('ci-sprice-' + idx) || {}).innerHTML || '';
      var tmp = document.createElement('div');
      tmp.innerHTML = spLcSavedHtml(it, idx);
      var fresh = tmp.firstChild;
      old.parentNode.replaceChild(fresh, old);
      var p = document.getElementById('ci-sprice-' + idx); if (p && priceHtml) p.innerHTML = priceHtml;
    }

    function spLcPaintPhotos(idx, it, c) {
      var img = document.getElementById('ci-img-' + idx);
      var thumbs = document.getElementById('ci-thumbs-' + idx);
      var avail = document.getElementById('ci-avail-' + idx);
      if (avail) {
        avail.innerHTML = (c && c.sizes.length)
          ? '<span class="lc-avail__l">' + escapeAttr(spLcT('quote.lc.sizes', 'Sizes:')) + '</span>' + spLcSortSizes(c.sizes).map(function (s) { return '<span>' + escapeAttr(s) + '</span>'; }).join('')
          : '';
      }
      if (!img || !thumbs) return;
      var views = [];
      if (spCartHasMockup(it)) {
        it.mockups.forEach(function (m) { if (m && m.url) views.push(m.url); });
      } else if (c) {
        if (c.front) views.push(c.front);
        if (c.back) views.push(c.back);
      } else if (it.hero_url) { views.push(it.hero_url); }
      var at = (_spLcBack && views.length > 1) ? 1 : 0;
      if (views[at]) spLcSwapImg(img, imgUrl(views[at]));
      thumbs.innerHTML = (views.length > 1 ? views.map(function (u, i) {
        return '<button type="button" class="lc-thumb' + (i === at ? ' is-on' : '') + '" data-i="' + i + '" data-src="' + escapeAttr(u) + '" aria-label="' + (i === 0 ? 'Front' : 'Back') + '"><img src="' + imgUrl(u) + '" alt=""/></button>';
      }).join('') : '') +
        '';
      thumbs.querySelectorAll('.lc-thumb').forEach(function (b) {
        b.addEventListener('click', function () {
          spLcSwapImg(img, imgUrl(b.getAttribute('data-src')));
          _spLcBack = b.getAttribute('data-i') === '1';
          thumbs.querySelectorAll('.lc-thumb').forEach(function (x) { x.classList.remove('is-on'); });
          b.classList.add('is-on');
        });
      });
    }
    // Tap a garment photo or a mockup to see it large. One overlay for the
    // page; a tap anywhere or Escape closes it.
    function spZoom(src) {
      if (!src) return;
      var z = document.getElementById('spZoom');
      if (!z) {
        z = document.createElement('div');
        z.id = 'spZoom'; z.className = 'sp-zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-modal', 'true');
        z.innerHTML = '<button type="button" class="sp-zoom__x" aria-label="Close">\u2715</button><img alt=""/>';
        z.addEventListener('click', function () { z.hidden = true; document.body.classList.remove('sp-zoom-open'); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !z.hidden) z.click(); });
        document.body.appendChild(z);
      }
      z.querySelector('img').src = src;
      z.hidden = false;
      document.body.classList.add('sp-zoom-open');
    }
    window.spZoom = spZoom;
    // Show the next photo only once it is loaded: setting src directly blanks
    // the frame for a beat on every colour tap.
    function spLcSwapImg(img, src) {
      if (!img || !src) return;
      if (img.getAttribute('src') === src || img.dataset.want === src) return;
      if (!img.getAttribute('src')) { img.src = src; return; }
      img.dataset.want = src;
      var pre = new Image();
      pre.onload = pre.onerror = function () { if (img.dataset.want === src) { img.src = src; delete img.dataset.want; } };
      pre.src = src;
    }
    function spLcSortSizes(arr) {
      var order = ['XXS','XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL','OSFA'];
      return arr.slice().sort(function (a, b) {
        var ia = order.indexOf(String(a).toUpperCase()), ib = order.indexOf(String(b).toUpperCase());
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
    }

    function spLcPaintSpecs(idx, p) {
      var host = document.getElementById('ci-specs-' + idx);
      if (!host || host.firstChild) return;
      host.innerHTML = spLcSpecsHtml(p);
    }
    function spLcSpecsHtml(p) {
      if (!p || !p.description) return '';
      var tmp = document.createElement('div');
      tmp.innerHTML = String(p.description);
      var lis = [].slice.call(tmp.querySelectorAll('li')).map(function (li) { return (li.textContent || '').trim(); }).filter(Boolean);
      if (!lis.length) { var t = (tmp.textContent || '').trim(); if (t) lis = [t]; }
      if (!lis.length) return '';
      var many = lis.length > 3;
      var moreLbl = (spLcT('cat.detail.showall', 'Show all')) + ' ' + lis.length + ' ' + spLcT('quote.lc.specs.suffix', 'specs');
      return '<div class="lc-sec__h"><span>' + escapeAttr(spLcT('quote.lc.specs', 'Tech specs')) + '</span></div>' +
        '<ul class="lc-specs__list">' + lis.map(function (s, i) { return '<li' + (i >= 3 ? ' class="lc-spec--more" hidden' : '') + '>' + escapeAttr(s) + '</li>'; }).join('') + '</ul>' +
        (many ? '<button type="button" class="lc-specs__more" onclick="spLcToggleSpecs(this)" data-more="' + escapeAttr(moreLbl) + ' ▾" data-less="' + escapeAttr(spLcT('quote.lc.specs.less', 'Show fewer')) + ' ▴">' + escapeAttr(moreLbl) + ' ▾</button>' : '');
    }
    function spLcToggleSpecs(btn) {
      var list = btn.previousElementSibling; if (!list) return;
      var more = list.querySelectorAll('.lc-spec--more');
      var opening = more.length && more[0].hidden;
      for (var i = 0; i < more.length; i++) more[i].hidden = !opening;
      btn.textContent = btn.getAttribute(opening ? 'data-less' : 'data-more');
    }
    function spLcToggleArt() {
      _spLcArtOpen = !_spLcArtOpen;
      var b = document.querySelector('#cartList .lc-art__body'); if (b) b.hidden = !_spLcArtOpen;
      var t = document.querySelector('#cartList .lc-art__toggle'); if (t) t.setAttribute('aria-expanded', String(_spLcArtOpen));
    }

    // "$11.95 each at 100+" - next break of the same ladder as catalog.js
    // DMCZ_BREAKS (keep in step).
    var SP_LC_BREAKS = [6, 12, 24, 50, 100, 150, 200];
    function spLcPaintNextBreak(idx, it, lp, unitNow) {
      var host = document.getElementById('ci-next-' + idx);
      if (!host) return;
      var base = (lp && lp.qty) || spLineQty(it), next = null;
      for (var i = 0; i < SP_LC_BREAKS.length; i++) if (SP_LC_BREAKS[i] > base) { next = SP_LC_BREAKS[i]; break; }
      if (!next) { host.textContent = ''; return; }
      liveUnitPrice(it.product_id, next, it.sides || 1, it.placements || [], function (p) {
        var el = document.getElementById('ci-next-' + idx);
        if (!el) return;
        if (typeof p !== 'number' || !(p < unitNow - 0.004)) { el.textContent = _spLcNextTxt[idx] = ''; return; }
        el.textContent = _spLcNextTxt[idx] = (spLcT('cat.detail.nextbreak', '${p} each at {n}+')).replace('{p}', p.toFixed(2)).replace('{n}', next);
      }, spEngineMethod(it, next), null, !!it.neck_tag, it.color_id || '');
    }

    // The server's own delivery sentence (same endpoint the catalogue uses).
    // A failed call shows nothing: this page never writes a promise itself.
    var _spLcPromiseSeq = 0;
    function spLcPaintPromise(idx, it) {
      var host = document.getElementById('ci-promise-' + idx);
      if (!host) return;
      if (!it || !it.product_id || !it.color_id) { host.textContent = ''; return; }
      var _sp = spSingleCfgOf(it);
      if (_sp && (_sp.in_stock_color_ids || []).indexOf(it.color_id) >= 0) {
        var _tt = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
        host.textContent = (_tt('cat.detail.single.lead') || 'In stock · ready in {d} business days').replace('{d}', spSingleLeadIn());
        return;
      }
      var known = _spLcPromiseTxt[it.product_id + '|' + it.color_id];
      if (typeof known === 'string') { host.textContent = known; return; }
      var seq = ++_spLcPromiseSeq;
      fetch('https://singhsprint-crm.vercel.app/api/shop/availability?product_id=' + encodeURIComponent(it.product_id) + '&color_id=' + encodeURIComponent(it.color_id))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (seq !== _spLcPromiseSeq) return;
          var el = document.getElementById('ci-promise-' + idx);
          var txt = (d && d.promise && d.promise.sentence) ? d.promise.sentence : '';
          _spLcPromiseTxt[it.product_id + '|' + it.color_id] = txt;
          if (el) el.textContent = txt;
        })
        .catch(function () { var el = document.getElementById('ci-promise-' + idx); if (el) el.textContent = ''; });
    }

    function spLcMsg(idx, text) {
      var el = document.getElementById('ci-msg-' + idx);
      if (el) el.textContent = text || '';
    }

    // ---- open / save / close ---------------------------------------------
    function spLcOpenLine(idx) {
      var items = SinghsCart.read().items;
      if (!spLcIsCatalogRow(items[idx])) return;
      if (_spLcOpen !== idx) { _spLcBack = false; _spLcArtOpen = false; }
      // Phone: an item that already has placements opens with the long
      // placement list folded to its chips ("+ Add placement" reopens it).
      try {
        if (_spLcOpen !== idx && window.innerWidth <= 760 && (items[idx].placements || []).length) _cartPickerClosedIdx.add(idx);
      } catch (e) {}
      _spLcOpen = idx;
      _spLcScrollTo = idx;
      spLcClosePanel();
      renderCartList();
    }
    // Phone: once the open item's header scrolls away, a slim bar keeps its
    // name and the close button on screen. Fixed, so nothing in the page moves.
    function spLcStickSync() {
      var bar = document.getElementById('spLcStick');
      var card = document.querySelector('#cartList .cart-item.lc--open');
      var on = false;
      if (card && window.innerWidth <= 760) {
        var head = card.querySelector('.lc-head');
        var hr = head ? head.getBoundingClientRect() : null;
        var cr = card.getBoundingClientRect();
        on = !!hr && hr.bottom < 0 && cr.bottom > 160;
      }
      if (!on) { if (bar) bar.hidden = true; return; }
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'spLcStick'; bar.className = 'lc-stick';
        bar.innerHTML = '<span class="lc-stick__name"></span><button type="button" class="lc-x" onclick="spLcClose()" aria-label="' + escapeAttr(spLcT('quote.one.minimize', 'Minimize')) + '"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>';
        document.body.appendChild(bar);
      }
      var nm = card.querySelector('.lc-name');
      bar.firstChild.textContent = nm ? nm.textContent : '';
      bar.hidden = false;
    }
    (function () {
      var t = false;
      var f = function () { if (t) return; t = true; requestAnimationFrame(function () { t = false; spLcStickSync(); }); };
      window.addEventListener('scroll', f, { passive: true });
      window.addEventListener('resize', f);
    })();
    function spLcDone(idx) {
      var it = SinghsCart.read().items[idx];
      if (!it) return;
      if (!spLcValid(it)) {
        spLcMsg(idx, spLcT('quote.lc.needcolour', 'Pick a colour to save this item'));
        var g = document.querySelector('#cartList .lc-colors');
        if (g) { try { g.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }
        var card = document.querySelector('#cartList .lc--open');
        if (card) { card.classList.remove('lc-shake'); void card.offsetWidth; card.classList.add('lc-shake'); }
        return;
      }
      _spLcOpen = -1;
      _spLcScrollTo = idx;
      if (window.spTrack) window.spTrack('quote_line_saved', { idx: idx, product_id: it.product_id });
      renderCartList();
    }
    // ✕, the scrim, Escape: close without the colour check. The row says
    // "Pick a colour" until it has one, and checkout opens it again.
    function spLcClose() {
      if (_spLcOpen < 0) return;
      _spLcScrollTo = _spLcOpen;
      _spLcOpen = -1;
      renderCartList();
    }
    function spLcForceOpen(idx) {
      var items = SinghsCart.read().items;
      if (!spLcIsCatalogRow(items[idx])) return;
      spOnePayClose();
      _spLcOpen = idx;
      _spLcScrollTo = idx;
      renderCartList();
    }
    function spLcAddColour(idx) {
      var cart = SinghsCart.read();
      var it = cart.items[idx];
      if (!it) return;
      if (!it.color_id) { spLcDone(idx); return; }
      var copy = JSON.parse(JSON.stringify(it));
      copy.color_id = null; copy.color_name = ''; copy.sizes = {}; copy.mockups = [];
      copy.is_sample = false;
      // Owner, 2026-12-13: a new colour starts at the six-piece minimum.
      copy.qty = 6;
      // The new colour starts with the same logo on the same spots: what is
      // saved on the item came across in the copy, and a file picked in this
      // visit (still in memory) is pointed at from the new row too.
      var ni = cart.items.length;
      Object.keys(cartItemFiles).forEach(function (k) {
        var s = k.indexOf('_');
        if (parseInt(k.slice(0, s), 10) === idx && cartItemFiles[k]) cartItemFiles[ni + k.slice(s)] = cartItemFiles[k];
      });
      cart.items.push(copy);
      SinghsCart.write(cart);   // the copy opens (spLcSyncOpen)
    }
    var _spLcScrollTo = -1;
    function spLcAfterRender() {
      try { spLcStickSync(); } catch (e) {}
      document.body.classList.toggle('sp-line-open', _spLcOpen >= 0);
      if (_spLcScrollTo >= 0) {
        var target = _spLcScrollTo; _spLcScrollTo = -1;
        setTimeout(function () {
          var el = document.querySelector('#cartList .cart-item[data-idx="' + target + '"]');
          if (!el) return;
          var r = el.getBoundingClientRect();
          if (r.top < 60 || r.top > window.innerHeight * 0.5) {
            try { window.scrollTo({ top: window.pageYOffset + r.top - 80, behavior: 'smooth' }); } catch (e) {}
          }
        }, 30);
      }
      document.body.classList.toggle('sp-onepage', SinghsCart.read().items.length > 0);
      if (SinghsCart.read().items.length > 0) spOneSetup();
      spOneRenderLogo();
      try { spToteRender(); } catch (e) {}
      if (_spPayOpen) spOneRenderPay();
      spOneSync();
      document.documentElement.classList.remove('sp-one-boot');
    }

    // ---- "+ Add another item" sheet --------------------------------------
    var _spLcSearchSeq = 0, _spLcSearchT = null;
    function spLcToggleAdd() {
      var panel = document.getElementById('spLcAddPanel');
      if (!panel) return;
      if (panel.hidden) {
        if (_spLcOpen >= 0) { _spLcOpen = -1; renderCartList(); }
        panel.hidden = false;
        // Opens in place inside "Your order" (no overlay, no scroll lock).
        var wrap = document.getElementById('cartAddMore'); if (wrap) wrap.classList.add('is-adding');
        var b = document.getElementById('spLcAddBtn'); if (b) b.setAttribute('aria-expanded', 'true');
        try { panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
        spLcRenderPicker();
        var q = document.getElementById('spLcSearch'); if (q && window.innerWidth > 760) { try { q.focus({ preventScroll: true }); } catch (e) { q.focus(); } }
      } else {
        spLcClosePanel();
      }
    }
    function spLcClosePanel() {
      var panel = document.getElementById('spLcAddPanel');
      if (!panel || panel.hidden) return;
      panel.hidden = true;
      var wrap = document.getElementById('cartAddMore'); if (wrap) wrap.classList.remove('is-adding');
      if (!_spPayOpen) document.body.classList.remove('sp-sheet-open');
      var b = document.getElementById('spLcAddBtn'); if (b) b.setAttribute('aria-expanded', 'false');
    }
    var _spLcGarment = null;
    function spLcRenderPicker() {
      var chipsHost = document.getElementById('spLcGarments');
      if (!chipsHost) return;
      spFetchTierBlanks().then(function (map) {
        map = map || {};
        var keys = ['tshirt', 'hoodie', 'crewneck', 'longsleeve', 'polo', 'hat', 'tote', 'joggers', 'hivis'].filter(function (k) { return map[k] && map[k].length; });
        if (!_spLcGarment || keys.indexOf(_spLcGarment) < 0) {
          var last = SinghsCart.read().items.slice(-1)[0];
          _spLcGarment = (last && keys.indexOf(last.garment_type) >= 0) ? last.garment_type : keys[0];
        }
        chipsHost.innerHTML = keys.map(function (k) {
          return '<button type="button" class="lc-gchip' + (k === _spLcGarment ? ' is-on' : '') + '" data-g="' + k + '">' + escapeAttr(spLcGarmentPlural(k)) + '</button>';
        }).join('');
        chipsHost.querySelectorAll('.lc-gchip').forEach(function (b) {
          b.addEventListener('click', function () {
            _spLcGarment = b.getAttribute('data-g');
            var q = document.getElementById('spLcSearch'); if (q) q.value = '';
            spLcRenderPicker();
          });
        });
        var q = document.getElementById('spLcSearch');
        if (!q || !q.value.trim()) spLcPaintResults((map[_spLcGarment] || []).map(function (t) {
          return { product_id: t.product_id, brand: t.brand, style_number: t.style_number, name: t.name, hero_image_url: t.hero_image_url,
                   price_from: t.price_from, tier: t.tier, garment_type: _spLcGarment };
        }), true);
      });
    }
    function spLcGarmentPlural(k) {
      var m = { tshirt: 'T-shirts', hoodie: 'Hoodies', crewneck: 'Crewnecks', longsleeve: 'Long sleeves', polo: 'Polos',
                hat: 'Hats', tote: 'Totes', joggers: 'Joggers', hivis: 'Hi-vis' };
      return spLcT('quote.lc.gp.' + k, m[k] || k);
    }
    function spLcSearchInput(v) {
      clearTimeout(_spLcSearchT);
      var q = String(v || '').trim();
      if (!q) { spLcRenderPicker(); return; }
      _spLcSearchT = setTimeout(function () {
        var seq = ++_spLcSearchSeq;
        var res = document.getElementById('spLcResults');
        if (res) res.innerHTML = '<div class="lc-loading">' + escapeAttr(spLcT('quote.lc.searching', 'Searching…')) + '</div>';
        fetch(CATALOG_API_FOR_QUOTE + '?q=' + encodeURIComponent(q) + '&limit=9')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            if (seq !== _spLcSearchSeq) return;
            spLcPaintResults(((d && d.products) || []).filter(function (p) { return p.in_stock !== false; }), false);
          })
          .catch(function () { if (seq === _spLcSearchSeq) spLcPaintResults([], false); });
      }, 250);
    }
    function spLcPaintResults(list, isTiers) {
      var host = document.getElementById('spLcResults');
      if (!host) return;
      if (!list.length) {
        host.innerHTML = '<div class="lc-empty">' + escapeAttr(spLcT('quote.lc.noresults', 'Nothing found. Try a brand or style number, or browse the catalog.')) + '</div>';
        return;
      }
      var tierNames = { standard: spLcT('quote.tiers.standard', 'Standard'), plus: spLcT('quote.tiers.plus', 'Plus'), premium: spLcT('quote.tiers.premium', 'Premium') };
      host.innerHTML = list.map(function (p) {
        var price = typeof p.price_from === 'number' ? spLcT('quote.lc.from', 'From') + ' $' + p.price_from.toFixed(2) : '';
        return '<button type="button" class="lc-pick" data-pid="' + escapeAttr(p.product_id) + '" data-g="' + escapeAttr(p.garment_type || '') + '">' +
          '<span class="lc-pick__img">' + (p.hero_image_url ? '<img src="' + imgUrl(p.hero_image_url) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '') + '</span>' +
          (isTiers && p.tier ? '<span class="lc-pick__tier">' + escapeAttr(tierNames[p.tier] || p.tier) + '</span>' : '') +
          '<span class="lc-pick__style">' + escapeAttr((p.brand || '') + ' ' + (p.style_number || '')) + '</span>' +
          '<span class="lc-pick__name">' + escapeAttr(p.name || '') + '</span>' +
          (price ? '<span class="lc-pick__price">' + escapeAttr(price) + '</span>' : '') +
          '</button>';
      }).join('');
      host.querySelectorAll('.lc-pick').forEach(function (b) {
        b.addEventListener('click', function () { spLcAddProduct(b.getAttribute('data-pid'), b.getAttribute('data-g'), b); });
      });
    }
    function spLcAddProduct(productId, garmentKey, btn) {
      if (!productId) return;
      if (btn) btn.classList.add('is-busy');
      fetch(CATALOG_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(productId))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (btn) btn.classList.remove('is-busy');
          if (!d || !d.products || !d.products.length) return;
          var p = d.products[0];
          _spRowColors[p.product_id] = p.colors || [];
          _spRowProducts[p.product_id] = p;
          var cart = SinghsCart.read();
          var prev = cart.items.slice(-1)[0];
          var min = (typeof spOrderMinimum === 'function') ? spOrderMinimum() : 5;
          // Same shape as spApplyTierPick's row. No colour: the window asks.
          cart.items.push({
            product_id:      p.product_id,
            color_id:        null,
            color_name:      '',
            brand:           p.brand || '',
            style_number:    p.style_number || '',
            name:            p.name || '',
            garment_type:    p.garment_type || garmentKey || null,
            hero_url:        p.hero_image_url || ((p.colors || [])[0] || {}).mockup_front_url || '',
            qty:             Math.max(min, (prev && !prev.is_sample && Number(prev.qty)) || 25),
            sides:           1,
            sizes:           {},
            decoration_type: EMBROIDERY_ONLY_GARMENTS[p.garment_type || garmentKey] ? 'embroidery' : 'dtg',
          });
          spLcClosePanel();
          var q = document.getElementById('spLcSearch'); if (q) q.value = '';
          SinghsCart.write(cart);
          if (window.spTrack) window.spTrack('quote_line_added', { product_id: p.product_id, via: 'add_sheet' });
        })
        .catch(function () { if (btn) btn.classList.remove('is-busy'); });
    }

    // (The whole-order logo lived here until 2026-12-13. See "logos" below.)
    // Fill the gaps. Called from renderCartList with the items it is about to
    // draw, so this render already shows the logo on new items/placements.
    // Lines with no method yet (older carts) start on Print, the same as a
    // new line, so the embroider option shows without a click first.
    function spOneDefaultMethod(items) {
      var c = SinghsCart.read(), changed = false;
      (c.items || []).forEach(function (it, idx) {
        if (!spLcIsCatalogRow(it) || it.decoration_type) return;
        it.decoration_type = EMBROIDERY_ONLY_GARMENTS[it.garment_type] ? 'embroidery' : 'dtg';
        if (items && items[idx]) items[idx].decoration_type = it.decoration_type;
        changed = true;
      });
      if (changed) SinghsCart.writeSilent(c);
    }
    // ---- logos (2026-12-13) ------------------------------------------------
    // There is no "one logo for the whole order" any more: an order is not
    // assumed to carry a single logo. Each item has its own upload per print
    // spot, and any logo already on the order can be put on another item in
    // one tap ("Use same logo"). "Add more colours" carries the logo across.
    //
    // A cart saved before this still has `order_logo`: it is put on the items
    // it was covering one last time, as ordinary artwork, and then dropped.
    function spOneApplyLogo(items) {
      var c = SinghsCart.read();
      var logo = c.order_logo;
      var changed = false;
      (c.items || []).forEach(function (it, idx) {
        if (!spLcIsCatalogRow(it)) return;
        var pd = it.placement_designs || {};
        var touched = false;
        if (logo && logo.path) {
          var skip = it.order_logo_skip || [];
          (it.placements || []).forEach(function (p) {
            if (pd[p] || skip.indexOf(p) >= 0 || cartItemFiles[idx + '_' + p]) return;
            pd[p] = { path: logo.path, signed_url: logo.signed_url || '', filename: logo.filename || 'logo', mime: logo.mime || '' };
            touched = true;
          });
        }
        Object.keys(pd).forEach(function (p) { if (pd[p] && pd[p].from_order_logo) { delete pd[p].from_order_logo; touched = true; } });
        if (it.order_logo_skip) { delete it.order_logo_skip; touched = true; }
        if (!touched) return;
        changed = true;
        it.placement_designs = pd;
        var k = Object.keys(pd)[0];
        if (!it.design_path && k) { it.design_path = pd[k].path; it.design_url = pd[k].signed_url || ''; }
        if (items && items[idx]) { items[idx].placement_designs = it.placement_designs; items[idx].design_path = it.design_path; items[idx].design_url = it.design_url; delete items[idx].order_logo_skip; }
      });
      if (c.order_logo) { delete c.order_logo; changed = true; }
      if (changed) SinghsCart.writeSilent(c);
    }
    function spOneUpload(file) {
      if (window.SP_UPLOADS && typeof window.SP_UPLOADS.upload === 'function') {
        return window.SP_UPLOADS.upload(file, { page: 'quote' }).catch(function () {
          if (typeof uploadDesignFile === 'function') return uploadDesignFile(file);
          throw new Error('upload');
        });
      }
      if (typeof uploadDesignFile === 'function') return uploadDesignFile(file);
      return Promise.reject(new Error('no uploader'));
    }
    // Every different logo on the order: files picked in this visit and
    // artwork already saved on an item.
    function spLogoList() {
      var out = [], seen = {};
      var items = [];
      try { items = SinghsCart.read().items || []; } catch (e) {}
      items.forEach(function (it, idx) {
        if (!spLcIsCatalogRow(it)) return;
        var pd = it.placement_designs || {};
        var spots = (it.placements || []).slice();
        Object.keys(pd).forEach(function (p) { if (spots.indexOf(p) < 0) spots.push(p); });
        spots.forEach(function (p) {
          var f = cartItemFiles[idx + '_' + p];
          if (f instanceof File) {
            var k = 'f:' + f.name + ':' + f.size;
            if (!seen[k]) { seen[k] = 1; out.push({ key: k, filename: f.name || 'logo', mime: f.type || '', file: f }); }
            return;
          }
          var d = pd[p];
          if (d && d.path && !seen['p:' + d.path]) { seen['p:' + d.path] = 1; out.push({ key: 'p:' + d.path, filename: d.filename || 'logo', mime: d.mime || '', path: d.path, signed_url: d.signed_url || '' }); }
        });
        if (it.design_path && !seen['p:' + it.design_path]) {
          seen['p:' + it.design_path] = 1;
          out.push({ key: 'p:' + it.design_path, filename: (it.design_path.split('/').pop() || 'logo'), mime: '', path: it.design_path, signed_url: it.design_url || '' });
        }
      });
      return out;
    }
    // The print spots on an item that have no artwork yet.
    function spLogoMissing(idx, it) {
      var pd = it.placement_designs || {};
      return (it.placements || []).filter(function (p) { return !pd[p] && !cartItemFiles[idx + '_' + p]; });
    }
    // The "Use same logo" control for an item's logo box ('' when there is
    // nothing to reuse, or every spot already has artwork).
    function spLogoSameHtml(idx, it) {
      if (!spLogoMissing(idx, it).length) return '';
      var list = spLogoList();
      if (!list.length) return '';
      var btn = function (l, n, title) {
        return '<button type="button" class="lc-same__btn" onclick="spLogoUse(' + idx + ',' + n + ')">' +
          '<span class="sp-ol__thumb">' + spOneLogoThumb(l) + '</span>' +
          '<span class="lc-same__txt"><strong>' + escapeAttr(title) + '</strong>' + (title === l.filename ? '' : '<span>' + escapeAttr(l.filename) + '</span>') + '</span></button>';
      };
      if (list.length === 1) return '<div class="lc-same">' + btn(list[0], 0, spLcT('quote.one.logo.same', 'Use same logo')) + '</div>';
      return '<div class="lc-same"><p class="lc-same__h">' + escapeAttr(spLcT('quote.one.logo.pick', 'Use a logo you already uploaded')) + '</p>' +
        list.map(function (l, n) { return btn(l, n, l.filename); }).join('') + '</div>';
    }
    // Put logo n of spLogoList() on every spot of this item that has none.
    function spLogoUse(idx, n) {
      var logo = spLogoList()[n];
      var c = SinghsCart.read();
      var it = (c.items || [])[idx];
      if (!logo || !it) return;
      var miss = spLogoMissing(idx, it);
      if (!miss.length) return;
      var pd = it.placement_designs || {};
      miss.forEach(function (p) {
        if (logo.file) cartItemFiles[idx + '_' + p] = logo.file;
        else pd[p] = { path: logo.path, signed_url: logo.signed_url || '', filename: logo.filename || 'logo', mime: logo.mime || '' };
      });
      if (!logo.file) {
        it.placement_designs = pd;
        if (!it.design_path) { it.design_path = logo.path; it.design_url = logo.signed_url || ''; }
        SinghsCart.writeSilent(c);
      }
      if (window.spTrack) window.spTrack('quote_logo_reused', { idx: idx });
      renderCartList();
    }
    // A file picked on an item is saved straight away (it used to wait for
    // Send), so it survives a reload, can be reused on another item, and the
    // shop sees the upload even if the form is never sent. Wherever that
    // file sits by the time the upload lands, the saved copy takes its place.
    function spLogoPersist(file) {
      if (!file || file._spUp) return;
      file._spUp = true;
      spOneUpload(file).then(function (r) {
        if (!r || !r.path) { file._spUp = false; return; }
        var c = SinghsCart.read(), touched = false, redraw = {};
        Object.keys(cartItemFiles).forEach(function (k) {
          if (cartItemFiles[k] !== file) return;
          var s = k.indexOf('_'), i = parseInt(k.slice(0, s), 10), p = k.slice(s + 1);
          var it = (c.items || [])[i];
          if (!it) return;
          var pd = it.placement_designs || {};
          pd[p] = { path: r.path, signed_url: r.signed_url || '', filename: file.name || 'logo', mime: r.mime || file.type || '' };
          it.placement_designs = pd;
          // The line's main artwork is its first spot's: a replaced logo there
          // used to leave design_path on the old file.
          if (!it.design_path || (Array.isArray(it.placements) && it.placements[0] === p)) { it.design_path = r.path; it.design_url = r.signed_url || ''; }
          // The saved copy takes over, so Send does not upload it a second
          // time. The mockup editor reads a saved path as well as a file.
          delete cartItemFiles[k];
          touched = true;
          if (_spRedrawSpot[k]) { delete _spRedrawSpot[k]; redraw[i] = it.color_id; }
        });
        if (touched) { SinghsCart.writeSilent(c); renderCartList(); }
        // A replaced logo had a mockup: draw the new one where the old one was.
        Object.keys(redraw).forEach(function (i) { if (redraw[i]) { try { spRecolorMockups(parseInt(i, 10), redraw[i]); } catch (e) {} } });
      }).catch(function () { file._spUp = false; });
    }
    // Open an item with its logo box in view.
    function spLcOpenArt(idx) {
      spLcOpenLine(idx);
      setTimeout(function () {
        var el = document.querySelector('#cartList .lc--open .lc-art');
        if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { el.scrollIntoView(); } }
      }, 120);
    }
    function spOneRenderLogo() {}

    // ---- the free tote (2026-12-13) ----------------------------------------
    // The promo that replaces the free tee. A visitor gives their email, is
    // shown a code, and one free Q-Tees Q800 Promotional Tote (Natural) joins
    // this order: with a logo already on the order (or a new one), placed in
    // the same mockup editor as everything else.
    //
    // The OS decides everything that matters (lib/promos/tote): whether the
    // promo is running, the code for an email, whether that email has ordered
    // before, and that the tote is free. This page only shows it and sends the
    // code with the order. The tote is NOT a cart item: it is kept beside the
    // items (cart.promo_tote), so it is never priced, never counts toward a
    // minimum or a volume rate, and never changes the total.
    var SP_TOTE = {
      api: 'https://singhsprint-crm.vercel.app/api/promo/tote-code',
      promoApi: 'https://singhsprint-crm.vercel.app/api/promo',
      product_id: '51c531ae-05ec-4dd9-bf34-1a7678b6347f',
      color_id: '259f6c75-948e-4424-b5d2-e4a4e3e4e611',
      color_name: 'Natural',
      hex: '#ddd5c1',
      front: 'https://www.ssactivewear.com/Images/Color/44985_f_fm.jpg',
      spot: 'bag-front'
    };
    var _spToteOn = null;        // null: not asked yet; true/false: is the tote promo the active one
    var _spToteBusy = false, _spToteErr = '', _spToteFile = null;
    function spToteT(k, fb) { return spLcT(k, fb); }
    function spToteState() {
      try {
        var c = SinghsCart.read();
        var t = c.promo_tote;
        if (t && t.code) return t;
        // A code they got in the pop-up waits here until there is an order.
        var raw = localStorage.getItem('sp_tote_claim');
        var k = raw ? JSON.parse(raw) : null;
        if (k && k.code && k.email && (c.items || []).length) {
          c.promo_tote = { code: String(k.code), email: String(k.email) };
          SinghsCart.writeSilent(c);
          try { var em = document.getElementById('email'); if (em && !em.value) em.value = k.email; } catch (e2) {}
          return c.promo_tote;
        }
      } catch (e) {}
      return null;
    }
    function spToteSave(patch) {
      var c = SinghsCart.read();
      if (patch === null) delete c.promo_tote;
      else c.promo_tote = Object.assign({}, c.promo_tote || {}, patch);
      SinghsCart.writeSilent(c);
    }
    function spToteDesign(t) {
      t = t || spToteState();
      return (t && t.design && t.design.path) ? t.design : null;
    }
    // Ask the OS once whether the tote promo is the one running.
    function spTotePromoCheck() {
      if (_spToteOn !== null) return;
      _spToteOn = false;
      try {
        fetch(SP_TOTE.promoApi).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          var slug = String((j && j.promo && j.promo.slug) || '').toLowerCase();
          try { window.SP_PROMO_SLUG = slug; } catch (e) {}
          _spToteOn = slug.indexOf('free-tote') === 0;
          spToteRender();
        }).catch(function () {});
      } catch (e) {}
    }
    // The tote mocks itself up (owner, 2026-12-13): it takes whatever logo is
    // on the order and bakes the mockup at the standard spot, with no tap.
    // "Adjust on the tote" is still there to move or resize it. A logo the
    // customer took off the tote on purpose is not put back.
    var _spToteBaking = false, _spToteBakeTried = {};
    // The key-out a logo has where it sits on the order ('off' when none).
    function spToteBgFor(path) {
      var out = 'off';
      try {
        (SinghsCart.read().items || []).some(function (it) {
          if (!spLcIsCatalogRow(it)) return false;
          var pd = it.placement_designs || {};
          var hit = Object.keys(pd).filter(function (p) { return pd[p] && pd[p].path === path; })[0];
          if (!hit && it.design_path === path) hit = (it.placements || [])[0];
          if (!hit) return false;
          out = bgKeyFor(it, hit);
          return true;
        });
      } catch (e) {}
      return out;
    }
    function spToteAuto() {
      var t = spToteState();
      if (!t || _spToteBusy || _spToteBaking) return;
      var d = spToteDesign(t);
      if (!d) {
        if (t.logo_cleared) return;
        var l = spLogoList()[0];
        if (!l) return;
        if (l.path) { spToteSetDesign(l); d = spToteDesign(); }
        else if (l.file) { spToteUpload(l.file); return; }
        else return;
      }
      if (!d || (t.mockups && t.mockups.length) || _spToteBakeTried[d.path]) return;
      _spToteBaking = true;
      var box = spDefaultBox(SP_TOTE.spot);
      // Same background removal as that logo has on the order, so a logo on
      // a white square does not land on the canvas as a white box.
      var bg = spToteBgFor(d.path);
      fetch(SHOP_COMPOSE_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ color_id: SP_TOTE.color_id, placement: SP_TOTE.spot, design_path: d.path, design_url: d.signed_url || null,
                               box: box, remove_bg: bg !== 'off', remove_bg_color: bg !== 'off' ? bg : null,
                               session_id: (typeof SINGHS_CART_ID !== 'undefined') ? SINGHS_CART_ID : null })
      }).then(function (r) { return r.json(); }).then(function (j) {
        _spToteBaking = false;
        var now = spToteDesign();
        // Only keep it if the tote still has this logo and nobody placed it by hand meanwhile.
        if (!j || !j.mockup_url) _spToteBakeTried[d.path] = 1;   // a failed bake is not retried in a loop
        if (j && j.mockup_url && now && now.path === d.path && !((spToteState() || {}).mockups || []).length) {
          var b = {}; b[SP_TOTE.spot] = box;
          spToteSave({ mockups: [{ placement: SP_TOTE.spot, url: j.mockup_url }], design_boxes: b, bg_key: bg !== 'off' ? bg : null });
        }
        spToteRender();
      }).catch(function () { _spToteBaking = false; _spToteBakeTried[d.path] = 1; spToteRender(); });
    }
    function spToteRender() {
      var host = document.getElementById('spToteCard');
      if (!host) return;
      try { spToteAuto(); } catch (e) {}
      var t = spToteState();
      var hasItems = false;
      try { hasItems = (SinghsCart.read().items || []).some(spLcIsCatalogRow); } catch (e) {}
      // Shown while the promo runs. A tote already set up stays visible even
      // if the answer has not come back yet, so it never blinks away.
      if (!hasItems || !(_spToteOn || t)) { host.hidden = true; host.innerHTML = ''; return; }
      host.hidden = false;
      var err = _spToteErr ? '<p class="sp-tote__err" role="alert">' + escapeAttr(_spToteErr) + '</p>' : '';
      if (!t) {
        // No code yet (owner, 2026-12-13): the code comes from the pop-up,
        // not from a form here. This is only a promo-code field, folded away
        // behind one line, and a link that opens the pop-up.
        host.classList.add('sp-tote--min');
        host.innerHTML = _spToteCodeOpen
          ? '<div class="sp-tote__form">' +
              '<input type="text" id="spToteCode" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="14" placeholder="TOTE-XXXXXX" aria-label="' + escapeAttr(spToteT('quote.tote.codelabel', 'Promo code')) + '" ' + (_spToteBusy ? 'disabled' : '') + ' onkeydown="if(event.key===\'Enter\'){event.preventDefault();spToteApplyCode();}"/>' +
              '<button type="button" class="sp-tote__go" onclick="spToteApplyCode()" ' + (_spToteBusy ? 'disabled' : '') + '>' + escapeAttr(_spToteBusy ? spToteT('quote.tote.busy', 'One moment...') : spToteT('quote.tote.apply', 'Apply')) + '</button>' +
            '</div>' + err +
            '<p class="sp-tote__fine">' + escapeAttr(spToteT('quote.tote.nocode', 'No code?')) + ' <button type="button" class="sp-tote__link" onclick="spToteGetCode()">' + escapeAttr(spToteT('quote.tote.getone', 'Get a free tote code')) + '</button></p>'
          : '<button type="button" class="sp-tote__link sp-tote__have" onclick="spToteOpenCode()">' + escapeAttr(spToteT('quote.tote.have', 'Have a promo code?')) + '</button>';
        return;
      }
      var d = spToteDesign(t);
      var mock = (t.mockups && t.mockups[0] && t.mockups[0].url) || '';
      var pic = mock
        ? '<img class="sp-zoomable" onclick="spZoom(this.src)" src="' + escapeAttr(mock) + '" alt=""/>'
        : '<img src="' + imgUrl(SP_TOTE.front) + '" alt=""/>';
      var logoHtml;
      if (_spToteBusy) {
        logoHtml = '<p class="sp-tote__fine">' + escapeAttr(spToteT('quote.tote.uploading', 'Adding your logo...')) + '</p>';
      } else if (d) {
        logoHtml = '<div class="sp-tote__logo"><span class="sp-ol__thumb">' + spOneLogoThumb(d) + '</span>' +
          '<span class="lc-same__txt"><strong>' + escapeAttr(d.filename || 'logo') + '</strong>' +
          '<span>' + escapeAttr(mock ? spToteT('quote.tote.placed', 'Placed on your tote') : (_spToteBaking ? spToteT('quote.tote.baking', 'Making your mockup...') : spToteT('quote.tote.notplaced', 'Not placed yet'))) + '</span></span></div>' +
          '<div class="sp-tote__acts">' +
            '<button type="button" class="sp-tote__go" onclick="spToteCustomize()">' + escapeAttr(mock ? spToteT('quote.tote.adjust', 'Adjust on the tote') : spToteT('quote.tote.place', 'Place it on the tote')) + '</button>' +
            '<button type="button" class="sp-tote__link" onclick="spToteClearLogo()">' + escapeAttr(spToteT('quote.tote.change', 'Use a different logo')) + '</button>' +
          '</div>';
      } else {
        var list = spLogoList();
        var btns = list.map(function (l, n) {
          var title = list.length === 1 ? spToteT('quote.one.logo.same', 'Use same logo') : l.filename;
          return '<button type="button" class="lc-same__btn" onclick="spToteUse(' + n + ')"><span class="sp-ol__thumb">' + spOneLogoThumb(l) + '</span>' +
            '<span class="lc-same__txt"><strong>' + escapeAttr(title) + '</strong>' + (title === l.filename ? '' : '<span>' + escapeAttr(l.filename) + '</span>') + '</span></button>';
        }).join('');
        logoHtml = (list.length > 1 ? '<p class="lc-same__h">' + escapeAttr(spToteT('quote.one.logo.pick', 'Use a logo you already uploaded')) + '</p>' : '') +
          '<div class="lc-same">' + btns + '</div>' +
          '<label class="sp-tote__up" for="spToteFile">' + escapeAttr(list.length ? spToteT('quote.tote.upother', 'or upload a different logo') : spToteT('quote.tote.up', 'Upload a logo for your tote')) + '</label>' +
          '<input type="file" id="spToteFile" accept=".png,.jpg,.jpeg,.pdf,.ai,.psd,.svg" style="display:none" onchange="spToteUpload(this.files && this.files[0])"/>';
      }
      host.classList.remove('sp-tote--min');
      host.innerHTML = '<h2 class="sp-sec-h">' + escapeAttr(spToteT('quote.tote.h2', 'Your free tote')) + '</h2>' +
        '<div class="sp-tote__row">' +
          '<span class="sp-tote__pic">' + pic + '</span>' +
          '<span class="sp-tote__main">' +
            '<span class="lc-brand">Q-TEES · Q800</span>' +
            '<strong>' + escapeAttr(spToteT('quote.tote.name', 'Promotional Tote')) + ' · ' + escapeAttr(spToteT('quote.tote.natural', 'Natural')) + '</strong>' +
            '<span class="sp-tote__code">' + escapeAttr(spToteT('quote.tote.code', 'Code {code} applied').replace('{code}', t.code)) + '</span>' +
          '</span>' +
          '<span class="sp-tote__free">' + escapeAttr(spToteT('quote.tote.free', 'Free')) + '</span>' +
        '</div>' +
        '<div class="sp-tote__body">' + logoHtml + err + '</div>' +
        '<button type="button" class="sp-tote__link sp-tote__remove" onclick="spToteRemove()">' + escapeAttr(spToteT('quote.tote.remove', 'Remove the tote')) + '</button>';
    }
    var _spToteCodeOpen = false;
    function spToteOpenCode() { _spToteCodeOpen = true; _spToteErr = ''; spToteRender(); try { document.getElementById('spToteCode').focus(); } catch (e) {} }
    // The pop-up is where a code is given out.
    function spToteGetCode() {
      try { if (window.SP_TOTE_POPUP && SP_TOTE_POPUP.open) { SP_TOTE_POPUP.open(); return; } } catch (e) {}
    }
    // A code typed in. It belongs to the email it was made for: when the
    // order email is filled in, the OS checks the pair now; when it is not,
    // the OS checks it against the order email at checkout or on the request.
    function spToteApplyCode() {
      if (_spToteBusy) return;
      var el = document.getElementById('spToteCode');
      var raw = String((el && el.value) || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      var body = raw.indexOf('TOTE') === 0 ? raw.slice(4) : raw;
      if (body.length !== 6) { _spToteErr = spToteT('quote.tote.badcode', 'That code does not look right. It looks like TOTE-ABC234.'); spToteRender(); return; }
      var code = 'TOTE-' + body;
      var email = String((document.getElementById('email') || {}).value || '').trim().toLowerCase();
      var keep = function () {
        spToteSave({ code: code, email: email });
        try { localStorage.setItem('sp_tote_claim', JSON.stringify({ code: code, email: email, at: Date.now() })); } catch (e) {}
        _spToteErr = ''; _spToteCodeOpen = false;
        if (window.spTrack) window.spTrack('quote_tote_code_typed', {});
        spToteRender();
      };
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { email = ''; keep(); return; }
      _spToteBusy = true; _spToteErr = ''; spToteRender();
      var lang = (typeof spRushLang === 'function') ? spRushLang() : 'en';
      fetch(SP_TOTE.api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, code: code, lang: lang }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          _spToteBusy = false;
          if (j && j.ok) { keep(); return; }
          _spToteErr = (j && j.error) || spToteT('quote.tote.fail', 'That did not work. Try again in a moment.');
          spToteRender();
        })
        .catch(function () { _spToteBusy = false; _spToteErr = spToteT('quote.tote.fail', 'That did not work. Try again in a moment.'); spToteRender(); });
    }
    // Email in, code out. The same email always gets the same code.
    function spToteClaim() {
      if (_spToteBusy) return;
      var el = document.getElementById('spToteEmail');
      var email = String((el && el.value) || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { _spToteErr = spToteT('quote.tote.bademail', 'Enter a valid email address.'); spToteRender(); return; }
      _spToteBusy = true; _spToteErr = ''; spToteRender();
      var lang = (typeof spRushLang === 'function') ? spRushLang() : 'en';
      fetch(SP_TOTE.api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, lang: lang }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          _spToteBusy = false;
          if (!j || !j.ok || !j.code) { _spToteErr = (j && j.error) || spToteT('quote.tote.fail', 'That did not work. Try again in a moment.'); spToteRender(); return; }
          spToteSave({ code: String(j.code), email: email.toLowerCase() });
          try { localStorage.setItem('sp_tote_claim', JSON.stringify({ code: String(j.code), email: email.toLowerCase(), at: Date.now() })); } catch (e) {}
          // The order goes under the same email: the code only works with it.
          try { var em = document.getElementById('email'); if (em) { em.value = email; em.dispatchEvent(new Event('input', { bubbles: true })); } } catch (e) {}
          // Said on the form: this email also joins the mailing list.
          try { if (window.SP_MAILING && SP_MAILING.subscribe) SP_MAILING.subscribe({ source: 'quote_form', email: email, email_optin: true }); } catch (e) {}
          if (window.spTrack) window.spTrack('quote_tote_code', {});
          spToteRender();
        })
        .catch(function () { _spToteBusy = false; _spToteErr = spToteT('quote.tote.fail', 'That did not work. Try again in a moment.'); spToteRender(); });
    }
    function spToteSetDesign(d) {
      spToteSave({ design: { path: d.path, signed_url: d.signed_url || '', filename: d.filename || 'logo', mime: d.mime || '' }, mockups: [], design_boxes: null, logo_cleared: false });
    }
    // A logo already on the order. One still uploading is sent up first.
    function spToteUse(n) {
      var l = spLogoList()[n];
      if (!l) return;
      _spToteErr = '';
      if (l.path) { _spToteFile = null; spToteSetDesign(l); spToteRender(); return; }
      if (l.file) spToteUpload(l.file);
    }
    function spToteUpload(file) {
      if (!file) return;
      _spToteBusy = true; _spToteErr = ''; _spToteFile = file; spToteRender();
      spOneUpload(file).then(function (r) {
        if (!r || !r.path) throw new Error('no path');
        _spToteBusy = false;
        spToteSetDesign({ path: r.path, signed_url: r.signed_url || '', filename: file.name || 'logo', mime: r.mime || file.type || '' });
        spToteRender();
      }).catch(function () {
        _spToteBusy = false; _spToteFile = null;
        _spToteErr = spLcT('quote.one.logo.err', "That didn't upload. Try again, or email it to sales@singhsprint.com.");
        spToteRender();
      });
    }
    function spToteClearLogo() { _spToteFile = null; spToteSave({ design: null, mockups: [], design_boxes: null, logo_cleared: true }); spToteRender(); }
    function spToteRemove() { _spToteFile = null; _spToteErr = ''; try { localStorage.removeItem('sp_tote_claim'); } catch (e) {} spToteSave(null); spToteRender(); }
    document.addEventListener('sp-tote-claim', function () { try { spToteRender(); } catch (e) {} });
    // The same mockup editor as a cart item, on the tote.
    function spToteCustomize() {
      var t = spToteState(), d = spToteDesign(t);
      if (!t || !d) return;
      spOpenCustomizer({
        startPlacement: SP_TOTE.spot,
        onClose: function () { setTimeout(function () { var h = document.getElementById('spToteCard'); if (h && h.scrollIntoView) { try { h.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} } }, 60); },
        colorId: SP_TOTE.color_id,
        garment: { front: SP_TOTE.front, back: null, side: null },
        colorHex: SP_TOTE.hex,
        placements: [SP_TOTE.spot],
        fileFor: function () { return (_spToteFile instanceof File) ? _spToteFile : null; },
        existingDesignFor: function () { return { path: d.path, signed_url: d.signed_url || null }; },
        initial: { boxes: t.design_boxes || null, bgKey: t.bg_key || null, removeBg: !!t.bg_key },
        sessionId: (typeof SINGHS_CART_ID !== 'undefined') ? SINGHS_CART_ID : null,
        onDone: function (res) {
          var patch = { mockups: res.mockups || [], design_boxes: res.boxes || null, bg_key: (res.removeBg && res.bgKey) ? res.bgKey : null };
          if (res.design && res.design.path) patch.design = { path: res.design.path, signed_url: res.design.signed_url || d.signed_url || '', filename: d.filename, mime: d.mime || '' };
          spToteSave(patch);
          spToteRender();
        }
      });
    }
    // What goes to the OS with the order or the request (null: no tote).
    function spTotePayload() {
      var t = spToteState();
      if (!t) return null;
      var d = spToteDesign(t);
      return {
        code: t.code, email: t.email || '',
        tote: { color_id: SP_TOTE.color_id, color_name: SP_TOTE.color_name, placements: [SP_TOTE.spot],
                design_path: d ? d.path : null, design_url: d ? (d.signed_url || null) : null,
                mockups: Array.isArray(t.mockups) ? t.mockups : [] }
      };
    }
    window.spToteClaim = spToteClaim; window.spToteApplyCode = spToteApplyCode; window.spToteOpenCode = spToteOpenCode; window.spToteGetCode = spToteGetCode; window.spToteUse = spToteUse; window.spToteUpload = spToteUpload;
    window.spToteClearLogo = spToteClearLogo; window.spToteRemove = spToteRemove; window.spToteCustomize = spToteCustomize;
    window.spTotePayload = spTotePayload;

    // ---- page setup (once the cart has an item) --------------------------
    var _spOneReady = false;
    function spOneSetup() {
      if (_spOneReady) return;
      _spOneReady = true;
      var lang = function (k, fb) { return spLcT(k, fb); };
      // Title
      var h1 = document.querySelector('.page-header h1');
      if (h1) { h1.setAttribute('data-i18n', 'quote.one.title'); h1.textContent = lang('quote.one.title', 'Your quote'); }
      var sub = document.querySelector('.page-header p');
      if (sub) { sub.setAttribute('data-i18n', 'quote.one.sub'); sub.textContent = lang('quote.one.sub', 'Free quote in minutes. No account needed.'); }
      // Order card: the list and the add button share one card.
      var list = document.getElementById('cartList');
      var add = document.getElementById('cartAddMore');
      if (list && add && !document.getElementById('spOrderCard')) {
        var card = document.createElement('section');
        card.id = 'spOrderCard';
        card.className = 'sp-card sp-order';
        list.parentNode.insertBefore(card, list);
        card.appendChild(list);
        card.appendChild(add);
        // The free tote, right under the order (when that promo is running).
        var tote = document.createElement('section');
        tote.id = 'spToteCard';
        tote.className = 'sp-card sp-tote';
        tote.hidden = true;
        card.parentNode.insertBefore(tote, card.nextSibling);
        spTotePromoCheck();
      }
      // Details: step 3 shows on the same page; the optional fields fold away.
      var s3 = document.querySelector('.form-section[data-step="3"]');
      if (s3 && !s3.classList.contains('sp-one-details')) {
        s3.classList.add('sp-one-details');
        var h2 = s3.querySelector('h2');
        if (h2) { h2.setAttribute('data-i18n', 'quote.one.details'); h2.textContent = lang('quote.one.details', 'Your details'); h2.className = 'sp-sec-h'; }
        // Optional fields: only company and need-by stay (owner, 2026-12-09).
        // The rest is hidden by CSS but left in the form, so the submit code
        // that reads them sees empty values as before.
      }
      // Sticky bar (phone) and total card (computer).
      if (!document.getElementById('spOneBar')) {
        var bar = document.createElement('div');
        bar.id = 'spOneBar';
        bar.className = 'sp-onebar';
        bar.innerHTML = '<div class="sp-onebar__sum"><strong class="sp-one-total">$-</strong><span class="sp-one-pcs"></span></div>' +
          '<div class="sp-onebar__acts">' +
          '<button type="button" class="sp-one-pay" onclick="spOnePay()" data-i18n="quote.one.pay">' + escapeAttr(lang('quote.one.pay', 'Pay now')) + '</button>' +
          '<button type="button" class="sp-one-quote" onclick="spOneQuote()" data-i18n="quote.one.quote">' + escapeAttr(lang('quote.one.quote', 'Get my quote')) + '</button>' +
          '</div>';
        document.body.appendChild(bar);
      }
      var panel = document.querySelector('.mockup-panel');
      if (panel && !document.getElementById('spOneTotal')) {
        var tc = document.createElement('div');
        tc.id = 'spOneTotal';
        tc.className = 'sp-onetotal';
        tc.innerHTML = '<div class="sp-onetotal__tag" data-i18n="quote.one.yourtotal">' + escapeAttr(lang('quote.one.yourtotal', 'Your total')) + '</div>' +
          '<div class="sp-onetotal__lines"></div>' +
          '<div class="sp-onetotal__sum"><span class="sp-one-pcs"></span><strong class="sp-one-total">$-</strong></div>' +
          '<button type="button" class="sp-one-quote" onclick="spOneQuote()" data-i18n="quote.one.quote">' + escapeAttr(lang('quote.one.quote', 'Get my quote')) + '</button>' +
          '<button type="button" class="sp-one-pay" onclick="spOnePay()" data-i18n="quote.one.pay">' + escapeAttr(lang('quote.one.pay', 'Pay now')) + '</button>';
        panel.insertBefore(tc, panel.firstChild);
      }
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (_spPayOpen) { spOnePayClose(); return; }
        var p = document.getElementById('spLcAddPanel');
        if (p && !p.hidden) { spLcClosePanel(); return; }
        if (_spLcOpen >= 0) spLcClose();
      });
    }

    // ---- total, buttons --------------------------------------------------
    function spOneSync() {
      var items = SinghsCart.read().items || [];
      var pcs = 0;
      items.forEach(function (it) { pcs += spLineQty(it) || 0; });
      var totalEl = document.getElementById('livePriceTotal');
      var wrap = document.getElementById('livePriceTotalWrap');
      var total = (wrap && wrap.style.display !== 'none' && totalEl) ? (totalEl.textContent || '').trim() : '';
      if (/\d/.test(total)) { var _n = parseFloat(total.replace(/[^0-9.]/g, '')); if (isFinite(_n)) total = spOneMoney(_n); }
      else {
        var sum = 0, all = true;
        items.forEach(function (it, i) { if (_spLcUnit[i] != null) sum += _spLcUnit[i] * spLineQty(it) + (it.is_single ? 0 : spSizeAddTotal(it)); else if (spLcIsCatalogRow(it)) all = false; });
        total = (sum && all) ? spOneMoney(sum) : '$-';
      }
      // A rush bought online is on the total, and on its own line below.
      var _rushPick = spRushChosen(), _rushAmt = 0;
      if (_rushPick && /\d/.test(total)) {
        var _base = parseFloat(total.replace(/[^0-9.]/g, ''));
        _rushAmt = spRushAmount(_base);
        if (_rushAmt > 0) total = spOneMoney(_base + _rushAmt);
      }
      var pcsTxt = pcs + ' ' + spLcT('quote.lc.pcs', 'pcs') + ' · ' + spLcT('quote.one.beforetax', 'before tax');
      document.querySelectorAll('.sp-one-total').forEach(function (e) { e.textContent = total; });
      document.querySelectorAll('.sp-one-pcs').forEach(function (e) { e.textContent = pcsTxt; });
      // The quote gate (micro-runs, samples) hides or shows the form's own
      // buttons; ours follow them.
      var q = document.getElementById('quoteInsteadBtn');
      var p = document.getElementById('orderPayBtn');
      var qHidden = !!(q && q.style.display === 'none');
      var pHidden = !!(p && p.style.display === 'none');
      document.querySelectorAll('.sp-one-quote').forEach(function (e) { e.style.display = qHidden ? 'none' : ''; });
      document.querySelectorAll('.sp-one-pay').forEach(function (e) { e.style.display = pHidden ? 'none' : ''; });
      document.body.classList.toggle('sp-one-payfirst', qHidden);
      // One main button (2026-12-11). An order that is complete and priced
      // (every item a catalogue item with its colour and its logo, minimums
      // met, a total on screen, not a rush) leads with Pay now; anything else
      // leads with Get my quote, as before. Both stay on the page either way.
      var ready = false;
      try {
        ready = !qHidden && !pHidden && items.length > 0 && /\d/.test(total) &&
          items.every(function (it, i) { return spLcIsCatalogRow(it) && it.is_sample !== true && !!it.color_id && (parseInt(it.qty, 10) || 0) > 0 && spLcHasArt(i, it); }) &&
          !(typeof window.spMinimumProblems === 'function' && window.spMinimumProblems(items).length) &&
          !(typeof spRushCallOnly === 'function' && spRushCallOnly());
      } catch (e) { ready = false; }
      document.body.classList.toggle('sp-one-ready', ready);
      var lines = document.querySelector('#spOneTotal .sp-onetotal__lines');
      if (lines) {
        var html = items.map(function (it, i) {
          if (!spLcIsCatalogRow(it)) return '';
          var u = _spLcUnit[i];
          return '<div><span>' + escapeAttr([it.brand, it.style_number].filter(Boolean).join(' ') + ((it.color_name || '') ? ' · ' + String(it.color_name).replace(/_\d+$/, '') : '')) + ' × ' + spLineQty(it) + '</span><span>' + (u != null ? spOneMoney(u * spLineQty(it)) : '…') + '</span></div>';
        }).join('');
        if (_rushPick && _rushAmt > 0) {
          html += '<div class="is-rush"><span>' + escapeAttr(spRushOptLabel(_rushPick)) + '</span><span>+' + spOneMoney(_rushAmt) + '</span></div>';
        }
        lines.innerHTML = html;
      }
      try { spRushRefresh(); } catch (e) {}
    }

    function spOneQuote() {
      var form = document.getElementById('quoteForm');
      var btn = document.getElementById('quoteInsteadBtn');
      if (!form || !btn) return;
      if (_spLcOpen >= 0) { _spLcOpen = -1; renderCartList(); }
      if (typeof form.requestSubmit === 'function') form.requestSubmit(btn); else btn.click();
    }

    // Pay now: contact first (the browser's own field messages), then the
    // sizes sheet, then handlePayment() exactly as before.
    function spOneContactOk() {
      var ids = ['name', 'email', 'phone'];
      for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (!el) continue;
        // Email and phone are optional on a quote (one is enough) but
        // checkout needs both, so an empty one is treated as required here.
        var empty = !String(el.value || '').trim();
        if (empty) el.required = true;
        var ok = el.checkValidity();
        if (!ok) {
          try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
          el.reportValidity();
        }
        if (empty && ids[i] !== 'name') el.required = false;
        if (!ok) return false;
      }
      return true;
    }
    function spOnePay() {
      var items = SinghsCart.read().items || [];
      var miss = items.findIndex(function (it) { return spLcIsCatalogRow(it) && (parseInt(it.qty, 10) || 0) > 0 && !it.color_id; });
      if (miss >= 0) { spLcForceOpen(miss); setTimeout(function () { spLcMsg(miss, spLcT('quote.lc.needcolour', 'Pick a colour to save this item')); }, 60); return; }
      if (!spOneContactOk()) return;
      // Singles pick their sizes here too, like every other line.
      var needs = items.some(function (it) { return spLcIsCatalogRow(it) && typeof spSizesApplyTo === 'function' && spSizesApplyTo(it); });
      if (!needs) { handlePayment(); return; }
      _spPayOpen = true;
      spOneRenderPay();
    }
    function spOneRenderPay() {
      var host = document.getElementById('spPaySheet');
      if (!host) {
        host = document.createElement('div');
        host.id = 'spPaySheet';
        host.className = 'sp-sheet sp-paysheet';
        document.body.appendChild(host);
      }
      if (!_spPayOpen) { host.hidden = true; host.innerHTML = ''; document.body.classList.remove('sp-sheet-open'); return; }
      var items = SinghsCart.read().items || [];
      var rows = items.map(function (it, idx) {
        if (!spLcIsCatalogRow(it) || !(typeof spSizesApplyTo === 'function' && spSizesApplyTo(it))) return '';
        return '<div class="sp-pay__row" data-idx="' + idx + '"><div class="sp-pay__label"><strong>' + escapeAttr(it.name || '') + '</strong><span>' + escapeAttr((it.color_name || '').replace(/_\d+$/, '')) + '</span></div>' +
          renderCartItemSizes(idx, it.sizes || {}, it.qty || 0, it) +
          (spSingleSizeNote(it) ? '<div class="sp-pay__sizeadd" style="font-size:.78rem;color:#6b5200;background:#fff6d6;border:1px solid #f0d77a;border-radius:8px;padding:6px 10px;margin-top:6px">' + escapeAttr(spSingleSizeNote(it)) + '</div>' : '') + '</div>';
      }).join('');
      var focusId = document.activeElement && host.contains(document.activeElement) ? document.activeElement.id : '';
      host.innerHTML = '<div class="sp-sheet__scrim" onclick="spOnePayClose()"></div>' +
        '<div class="sp-pay" role="dialog" aria-modal="true" aria-labelledby="spPayH">' +
        '<div class="lc-grab" aria-hidden="true"></div>' +
        '<div class="sp-pay__head"><h2 id="spPayH">' + escapeAttr(spLcT('quote.one.sizes.h', 'What sizes do you need?')) + '</h2>' +
        '<button type="button" class="lc-x" onclick="spOnePayClose()" aria-label="' + escapeAttr(spLcT('quote.one.close', 'Close')) + '">✕</button></div>' +
        '<p class="sp-pay__sub">' + escapeAttr(spLcT('quote.one.sizes.sub', 'Tell us how many of each size. They should add up to your quantity.')) + '</p>' +
        '<div class="sp-pay__rows">' + rows + '</div>' +
        '<button type="button" class="sp-pay__go" onclick="spOnePayGo()">' + escapeAttr(spLcT('quote.one.sizes.go', 'Continue to secure payment')) + ' · <span class="sp-one-total"></span></button>' +
        '<p class="sp-pay__fine">' + escapeAttr(spLcT('quote.one.sizes.fine', 'Card or Affirm. Taxes and delivery shown at checkout.')) + '</p>' +
        '</div>';
      host.hidden = false;
      document.body.classList.add('sp-sheet-open');
      if (focusId) { var f = document.getElementById(focusId); if (f) f.focus(); }
      spOneSync();
    }
    function spOnePayClose() {
      if (!_spPayOpen) return;
      _spPayOpen = false;
      spOneRenderPay();
    }
    var _spPayGoAt = 0;
    function spOnePayGo() {
      // One checkout per press: a double click started two.
      var now = Date.now();
      if (now - _spPayGoAt < 4000) return;
      _spPayGoAt = now;
      _spPayOpen = false;
      spOneRenderPay();
      handlePayment();   // its own checks (sizes, minimums, rush) still run
    }

    window.spLcOpenLine = spLcOpenLine;
    window.spLcDone = spLcDone;
    window.spLcClose = spLcClose;
    window.spLcAddColour = spLcAddColour;
    window.spLcToggleAdd = spLcToggleAdd;
    window.spLcSearchInput = spLcSearchInput;
    window.spLcForceOpen = spLcForceOpen;
    window.spLcToggleSpecs = spLcToggleSpecs;
    window.spLcToggleArt = spLcToggleArt;
    window.spLogoUse = spLogoUse;
    window.spLcOpenArt = spLcOpenArt;
    window.spOneQuote = spOneQuote;
    window.spOnePay = spOnePay;
    window.spOnePayClose = spOnePayClose;
    window.spOnePayGo = spOnePayGo;
    window.spOneOpenPay = function () { _spPayOpen = true; spOneRenderPay(); };

    // The totals follow the estimate strip, whatever updates it.
    (function () {
      function hook() {
        var strip = document.getElementById('livePriceStrip');
        if (!strip || typeof MutationObserver === 'undefined') return;
        var t = null;
        new MutationObserver(function () { clearTimeout(t); t = setTimeout(spOneSync, 30); })
          .observe(strip, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
        var q = document.getElementById('quoteInsteadBtn'), p = document.getElementById('orderPayBtn');
        [q, p].forEach(function (b) { if (b) new MutationObserver(function () { spOneSync(); }).observe(b, { attributes: true, attributeFilter: ['style'] }); });
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
    })();


    // Per-item /api/pricing/live-matrix renderer. Cached per product_id since
    // the matrix only changes when the CRM pricing config does (≤ once an
    // hour in practice). Highlights the row matching the item's current qty.
    var _liveMatrixCache = {};
    // Price one BYO row off /api/pricing/decoration-only and cache the unit
    // price ON THE ITEM. Catalog rows keep their prices in _priceCache keyed by
    // product_id; a BYO row has no product_id to key on, so the item carries
    // its own. updateCartTotal reads it back from there.
    var _spByoRowSeq = {};
    function spPaintByoRowPrice(idx, it) {
      var el = document.getElementById('ci-price-' + idx);
      var qty = Number(it.qty) || 0;
      // A print_v 2 row priced as picked; an older printed row was always 'dtf'.
      var method = it.decoration_type === 'embroidery' ? 'embroidery'
        : (it.decoration_type === 'dtg' && it.print_v >= 2 ? 'dtg' : (it.decoration_type ? 'dtf' : ''));

      // "Not sure" is a legitimate answer - it just isn't a priceable one.
      if (!method || qty < 1) {
        it.byo_unit_price = null;
        updateCartTotal();
        return;
      }
      // Below the embroidery minimum we already know the answer, so do not
      // spend a round trip on a 400 while the previous price sits on screen.
      // Measured: that refusal takes 0.4-2.9s uncached, and for all of it the
      // customer is looking at the old rate against the new quantity.
      if (spByoBelowEmbMin(qty, method)) { spByoRowUnpriced(idx, it); return; }

      var seq = (_spByoRowSeq[idx] = (_spByoRowSeq[idx] || 0) + 1);
      var pls   = (it.placements || []).filter(Boolean);
      var sides = Math.max(1, pls.length || Number(it.sides) || 1);
      var url = 'https://singhsprint-crm.vercel.app/api/pricing/decoration-only'
              + '?qty=' + qty + '&method=' + encodeURIComponent(method) + '&sides=' + sides
              + (pls.length ? '&placements=' + encodeURIComponent(pls.join(',')) : '');
      fetch(url)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (seq !== _spByoRowSeq[idx]) return;
          if (!d || typeof d.unit_price !== 'number') { spByoRowUnpriced(idx, it); return; }
          it.byo_unit_price = d.unit_price;
          // Persist so a reload doesn't lose the number. writeSilent avoids
          // the re-render that would restart this fetch in a loop.
          try {
            var c = SinghsCart.read();
            if (c.items[idx] && c.items[idx].is_byo) {
              c.items[idx].byo_unit_price = d.unit_price;
              SinghsCart.writeSilent(c);
            }
          } catch (e) { /* price display still works without persistence */ }
          if (el) {
            var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function () { return ''; };
            el.innerHTML = '<strong style="color:#1a1a1a">$' + d.unit_price.toFixed(2) + '</strong> /garment · '
              + (_t('quote.cart.jersey.subtotal') || 'subtotal')
              + ' <strong style="color:#1a1a1a">$' + ((d.total != null ? d.total : d.unit_price * qty)).toFixed(2) + '</strong>';
          }
          updateCartTotal();
        })
        .catch(function () { spByoRowUnpriced(idx, it); });
    }

    // The engine refused this line, or the request failed. Both used to leave
    // the PREVIOUS price on screen: byoCartItemHtml renders
    // byo_unit_price * qty from the stored number, so dropping an embroidery
    // line from 50 pieces to 3 re-rendered it instantly as
    //     "$12.95 /garment · subtotal $38.85"
    // -- the 50-piece rate times the new quantity, for a job under the
    // embroidery minimum that the engine will not quote at all. The stale
    // number has to be cleared from the item, from storage and from the row,
    // or the customer is looking at a price we would not honour.
    function spByoRowUnpriced(idx, it) {
      it.byo_unit_price = null;
      try {
        var c = SinghsCart.read();
        if (c.items[idx] && c.items[idx].is_byo) {
          delete c.items[idx].byo_unit_price;
          SinghsCart.writeSilent(c);
        }
      } catch (e) { /* the display still gets cleared below */ }
      var el = document.getElementById('ci-price-' + idx);
      if (el) {
        var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function () { return ''; };
        var qty = Number(it.qty) || 0, min = SP_EMB_MIN();
        el.innerHTML = (it.decoration_type === 'embroidery' && qty > 0 && qty < min)
          ? '<span style="color:#b45309;font-weight:600">'
            + (_t('quote.byoline.err.embmin') || ('Embroidery needs ' + min + '+ pieces'))
                .replace('{min}', min).replace('{n}', Math.max(0, min - qty))
            + '</span>'
          : (_t('quote.byoline.pending') || 'Decoration priced with your quote');
      }
      updateCartTotal();
    }

    function paintCartItemLiveMatrix(idx, it) {
      var host = document.getElementById('ci-livematrix-' + idx);
      if (!host || !it.product_id) return;
      var loadingMsg = (typeof SP_LANG !== 'undefined' && SP_LANG.t('quote.cart.item.tierloading')) || 'Loading tier pricing…';
      host.innerHTML = '<div style="font-size:.72rem;color:#999;padding:6px 0">' + loadingMsg + '</div>';

      var render = function(matrix) {
        if (!matrix || !Array.isArray(matrix.rows) || !matrix.rows.length) {
          host.innerHTML = '';
          return;
        }
        var sidesList = [];
        for (var s = 1; s <= (matrix.max_sides || 4); s++) sidesList.push(s);
        var showEmb = !!matrix.emb_supported;
        var isMobile = window.innerWidth < 720;

        var fmt = function(cell) {
          if (!cell || cell.price == null) return ' - ';
          return '$' + Number(cell.price).toFixed(2);
        };
        // 2026-09-13 — was a hardcoded 10 blanking every row below it, on
        // the same expired premise as the funnel hint above ("the pricing
        // config can't express a per-method minimum — the engine will happily
        // quote 5-9"). It can, and it doesn't: embroideryPrice() returns null
        // below the lowest embroidery rung, so a refused cell already arrives
        // with price == null and fmt() already renders it as '—'.
        //
        // The constant was therefore doing nothing except OVER-blanking once
        // the minimum dropped: a 5-piece row the engine now quotes at $37.95
        // would have shown a dash. Asking the cell is live, per garment, and
        // cannot drift from what we will actually charge.
        var fmtEmb = function(cell) { return fmt(cell); };
        // 2026-07-31 (slice 81) — the engine now IGNORES `sides` for
        // embroidery and prices the sum of placement multipliers instead, so
        // the Nth column of the embroidery table is N stitched LOCATIONS,
        // not N sides. A stitched job has no front/back press step to pay
        // for; calling them sides implied a per-side cost that no longer
        // exists and read as a different number from the placement picker.
        var colUnit = function(n, accessor) {
          var word = (accessor === 'embroidery') ? ' location' : ' side';
          return n + word + (n > 1 ? 's' : '');
        };
        var qtyLabel = function(r) {
          return r.qty_max == null ? (r.qty_min + '+') : (r.qty_min + '–' + r.qty_max);
        };
        // Highlight the tier the line is actually PRICED at — with combined-
        // order pricing that's the pooled quantity, not just this row's qty.
        var _mxLp   = spLinePricing(it, spBulkContext(SinghsCart.read().items));
        var activeQty = _mxLp.tier_qty || _mxLp.qty || 50;

        // Render a single method's table (DTF or Embroidery). `accessor` is
        // the property name on each row ('dtf' or 'embroidery'); `label` is
        // the human-readable method name shown above the table. `bg` is the
        // tinted background for the header row, matching the wide-table
        // colour convention (cream for DTF, peach for Embroidery).
        function buildMethodTable(label, accessor, bg) {
          var headSides = sidesList.map(function(s){
            return '<th style="text-align:right;padding:5px 8px;font-weight:600">' + colUnit(s, accessor) + '</th>';
          }).join('');
          var body = matrix.rows.map(function(r) {
            var isActive = activeQty >= r.qty_min && (r.qty_max == null || activeQty <= r.qty_max);
            var rowStyle = isActive
              ? 'background:#1a1a1a;color:#fff;font-weight:600'
              : 'background:#fff;color:#1a1a1a';
            var border = isActive ? '#333' : '#f0eee5';
            var cells = sidesList.map(function(s) {
              var v = (accessor === 'embroidery') ? fmtEmb(r[accessor][s], r) : fmt(r[accessor][s]);
              return '<td style="text-align:right;padding:5px 8px;font-variant-numeric:tabular-nums;border-top:1px solid ' + border + '">'
                + v + '</td>';
            }).join('');
            return '<tr style="' + rowStyle + '">' +
              '<td style="padding:5px 8px;font-weight:' + (isActive ? '700' : '500') + ';border-top:1px solid ' + border + '">' + qtyLabel(r) + '</td>' +
              cells +
            '</tr>';
          }).join('');
          var minNote = (accessor === 'embroidery')
            ? '<div style="padding:5px 10px;font-size:.66rem;color:#8a6d3b;background:#fffdf6;border-top:1px solid #f0eee5">Embroidery has a ' + SP_EMB_MIN() + '-piece minimum.</div>'
            : '';
          return '<div style="margin-top:8px;border:1px solid #e8e6df;border-radius:10px;background:#fff;overflow:hidden">' +
            '<div style="background:' + bg + ';font-size:.66rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#666;padding:6px 10px">' + label + '</div>' +
            '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch">' +
              '<table style="width:100%;border-collapse:collapse;font-size:.78rem">' +
                '<thead style="font-size:.62rem;text-transform:uppercase;letter-spacing:.06em;color:#888">' +
                  '<tr><th style="text-align:left;padding:5px 8px;font-weight:600">Qty</th>' + headSides + '</tr>' +
                '</thead>' +
                '<tbody>' + body + '</tbody>' +
              '</table>' +
            '</div>' + minNote +
          '</div>';
        }

        // Mobile (< 720px): stack DTF and Embroidery as two narrow 5-column
        // tables — much more readable than swiping a single 9-column table.
        // Desktop: keep the original side-by-side 9-column layout because
        // there's room and the comparison is easier at a glance.
        var inner;
        if (isMobile) {
          inner = buildMethodTable('DTG print', 'dtf', '#f7f6f0') +
                  (showEmb ? buildMethodTable('Embroidery', 'embroidery', '#fef6e7') : '');
        } else {
          // Desktop wide table (original layout).
          var headWide = function(accessor) {
            return sidesList.map(function(s){ return '<th style="text-align:right;padding:6px 8px;font-weight:600">' + colUnit(s, accessor) + '</th>'; }).join('');
          };
          var headSidesWide = headWide('dtf');
          var head = '<thead style="font-size:.66rem;text-transform:uppercase;letter-spacing:.06em;color:#888">' +
            '<tr>' +
              '<th rowspan="2" style="text-align:left;padding:6px 8px;font-weight:600">Qty</th>' +
              '<th colspan="' + sidesList.length + '" style="text-align:center;padding:6px 8px;font-weight:600;background:#f7f6f0;border-radius:6px 6px 0 0">DTG print</th>' +
              (showEmb ? '<th colspan="' + sidesList.length + '" style="text-align:center;padding:6px 8px;font-weight:600;background:#fef6e7;border-radius:6px 6px 0 0;border-left:2px solid #fff">Embroidery</th>' : '') +
            '</tr>' +
            '<tr>' + headSidesWide + (showEmb ? headWide('embroidery') : '') + '</tr>' +
          '</thead>';
          var body = matrix.rows.map(function(r) {
            var isActive = activeQty >= r.qty_min && (r.qty_max == null || activeQty <= r.qty_max);
            var rowStyle = isActive ? 'background:#1a1a1a;color:#fff;font-weight:600' : 'background:#fff;color:#1a1a1a';
            var border = isActive ? '#333' : '#f0eee5';
            var cells = sidesList.map(function(s) {
              return '<td style="text-align:right;padding:6px 8px;font-variant-numeric:tabular-nums;border-top:1px solid ' + border + '">' + fmt(r.dtf[s]) + '</td>';
            }).join('');
            if (showEmb) {
              cells += sidesList.map(function(s){
                return '<td style="text-align:right;padding:6px 8px;font-variant-numeric:tabular-nums;border-top:1px solid ' + border + ';border-left:1px solid ' + border + '">' + fmtEmb(r.embroidery[s], r) + '</td>';
              }).join('');
            }
            return '<tr style="' + rowStyle + '">' +
              '<td style="padding:6px 8px;font-weight:' + (isActive ? '700' : '500') + ';border-top:1px solid ' + border + '">' + qtyLabel(r) + '</td>' + cells +
            '</tr>';
          }).join('');
          inner = '<div style="overflow-x:auto;margin-top:6px;border:1px solid #e8e6df;border-radius:10px;background:#fff">' +
            '<table style="width:100%;border-collapse:collapse;font-size:.78rem">' + head + '<tbody>' + body + '</tbody></table>' +
            (showEmb ? '<div style="padding:5px 10px;font-size:.68rem;color:#8a6d3b;background:#fffdf6;border-top:1px solid #f0eee5">Embroidery has a ' + SP_EMB_MIN() + '-piece minimum.</div>' : '') +
          '</div>';
        }

        host.innerHTML =
          // 2026-09-20 — defaults CLOSED on every viewport. It used to open on
          // desktop only, via a viewport check, which put a 7-row x 9-column
          // price grid between the item and everything below it before the
          // customer asked for it. The summary line still says what it is, so
          // anyone who wants the ladder can open it; <details> remembers
          // nothing between renders, which is why this is a default and not a
          // stored preference.
          '<details style="margin-top:4px">' +
            '<summary style="cursor:pointer;font-size:.72rem;font-weight:600;color:#666;letter-spacing:.04em;text-transform:uppercase;padding:6px 0;list-style:none">' +
              '▾ Tier pricing for this item' +
              '<span style="color:#999;font-weight:500;margin-left:6px;text-transform:none;letter-spacing:0">- current row highlighted, change qty to reprice</span>' +
            '</summary>' +
            inner +
          '</details>';
      };

      var cached = _liveMatrixCache[it.product_id];
      if (cached) { render(cached); return; }
      fetch(LIVE_MATRIX_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(it.product_id))
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(d){
          if (!d || !d.rows) { host.innerHTML = ''; return; }
          _liveMatrixCache[it.product_id] = d;
          render(d);
        })
        .catch(function(){ host.innerHTML = ''; });
    }

    // Render the colour swatch picker for a cart row. Dedupes waist-size-
    // suffixed colours (e.g. Black_32 / Black_34 → Black). Clicking a swatch
    // updates the cart item's color_id + color_name and refreshes the row.
    var _spRowColors = {};
    function paintCartItemSwatches(idx, colors, selectedColorId) {
      var host = document.getElementById('ci-swatches-' + idx);
      if (!host) {
        // A saved line has no swatches, just its colour name: give it the dot.
        var _row = document.querySelector('.lc--saved[data-idx="' + idx + '"] .lc-s__colour');
        if (_row && !_row.querySelector('.lc-dot')) {
          for (var _i = 0; _i < colors.length; _i++) if (colors[_i].color_id === selectedColorId && colors[_i].hex_code) {
            _row.insertAdjacentHTML('afterbegin', '<span class="lc-dot" style="background:' + colors[_i].hex_code + '"></span>'); break;
          }
        }
        return;
      }
      if (host.classList.contains('lc-colors')) {
        spLcPaintColors(idx, colors, selectedColorId);
        var _lcIt = (SinghsCart.read().items || [])[idx];
        if (_lcIt) spLcPaintSpecs(idx, _spRowProducts[_lcIt.product_id]);
        return;
      }
      var seen = {}, deduped = [];
      colors.forEach(function(c) {
        var clean = (c.color_name || '').replace(/_\d+$/, '');
        if (!clean) return;
        if (!seen[clean]) {
          seen[clean] = { hex: c.hex_code, color_id: c.color_id, color_name: clean, hero: c.mockup_front_url, in_stock: Array.isArray(c.sizes_in_stock) && c.sizes_in_stock.length > 0 };
          deduped.push(seen[clean]);
        } else if (c.color_id === selectedColorId) {
          seen[clean].color_id = c.color_id;
        }
      });
      // Render ALL swatches; CSS hides everything past 12 while the host has
      // the .ci-swatches--collapsed class. Click the toggle pill to expand.
      // This replaces the previous slice + max-height clip, which left the
      // 3rd row peeking through and made the "+N" sit in dead space.
      var COLLAPSED_COUNT = 12;
      var swatchesHtml = deduped.map(function(c) {
        var selected = c.color_id === selectedColorId ? ' style="box-shadow:0 0 0 2px #1a1a1a"' : '';
        var oos = c.in_stock ? '' : ' opacity:.35;';
        return '<button type="button" class="ci-swatch" data-cid="' + c.color_id + '" data-name="' + (c.color_name||'').replace(/"/g,'&quot;') + '" data-hero="' + (c.hero||'').replace(/"/g,'&quot;') + '" title="' + (c.color_name||'').replace(/"/g,'&quot;') + (c.in_stock ? '' : ' (out of stock)') + '" style="width:18px;height:18px;border-radius:50%;border:1.5px solid #ddd;background:' + (c.hex||'#ccc') + ';cursor:pointer;padding:0;' + oos + '"' + selected + '></button>';
      }).join('');
      // i18n-friendly labels for the swatch expand/collapse toggle.
      var moreTpl  = (typeof SP_LANG !== 'undefined' && SP_LANG.t('quote.cart.item.swatches.more'))  || '+ {n} more ▾';
      var fewerTpl = (typeof SP_LANG !== 'undefined' && SP_LANG.t('quote.cart.item.swatches.fewer')) || 'Show fewer ▴';
      var moreLabel = moreTpl.replace('{n}', (deduped.length - COLLAPSED_COUNT));
      var toggle = deduped.length > COLLAPSED_COUNT
        ? '<button type="button" class="ci-swatch-toggle" data-collapsed-label="' + moreLabel + '" data-expanded-label="' + fewerTpl + '" onclick="toggleCartSwatches(' + idx + ')">' + moreLabel + '</button>'
        : '';
      host.innerHTML = swatchesHtml + toggle;
      // Wire clicks — scoped to .ci-swatch so the expand toggle doesn't get
      // treated as a color pick. Uses updateSilent so the row doesn't re-
      // render (which would collapse the expanded swatch grid back to 12).
      host.querySelectorAll('button.ci-swatch').forEach(function(btn) {
        btn.addEventListener('click', function(ev) {
          ev.preventDefault();
          var cid = btn.getAttribute('data-cid');
          var nm  = btn.getAttribute('data-name');
          var her = btn.getAttribute('data-hero');
          SinghsCart.updateSilent(idx, { color_id: cid, color_name: nm, hero_url: her || '' });
          // Refresh visual state in place (no re-render).
          var nameEl = document.getElementById('ci-color-' + idx);
          if (nameEl) {
            nameEl.textContent = (nm || '').replace(/_\d+$/, '');
            nameEl.style.color = '#1a1a1a';   // clear the "choose a colour" prompt styling
          }
          var img = document.getElementById('ci-img-' + idx);
          if (img && her) img.src = imgUrl(her);
          host.querySelectorAll('button.ci-swatch').forEach(function(b){ b.style.boxShadow = ''; });
          btn.style.boxShadow = '0 0 0 2px #1a1a1a';
          // Re-compose the mockup(s) for the NEW colour so the customer's
          // design doesn't appear to vanish (the old-colour mockup would no
          // longer match the garment). Resilient: on any failure we keep the
          // design attached and never clear placement_designs/design_path.
          spRecolorMockups(idx, cid);
        });
      });
    }

    // Re-bake the cart item's mockup(s) for a newly-picked colour. The art was
    // already uploaded (catalog modal or a prior edit), so we re-compose from
    // the persisted design path/url + the stored 0–1 box — no re-upload. On ANY
    // failure we leave the design data intact so the artwork never disappears;
    // we just keep the old thumbnail (or the new bare garment) until next edit.
    var _spRecolorSeq = {};
    function spRecolorMockups(idx, newColorId, _retry) {
      var it = (SinghsCart.read().items || [])[idx];
      if (!it || !newColorId) return;
      // Latest pick wins: an answer for a colour picked earlier is dropped.
      var seq = _retry ? _spRecolorSeq[idx] : (_spRecolorSeq[idx] = (_spRecolorSeq[idx] || 0) + 1);
      // The old colour's mockup must not stay up beside the new colour's name
      // (2026-12-14). The artwork stays attached; only the pictures go, and the
      // card offers "Preview my logo on it" again.
      function dropStale() {
        var cur = (SinghsCart.read().items || [])[idx];
        if (!cur || cur.color_id !== newColorId || !spCartHasMockup(cur)) return;
        SinghsCart.updateSilent(idx, { mockups: [] });
        if (typeof renderCartList === 'function') renderCartList();
      }
      var hasArt = (it.placement_designs && Object.keys(it.placement_designs).length) || it.design_path;
      if (!hasArt || !it.design_boxes) { dropStale(); return; }
      var placements = (Array.isArray(it.placements) && it.placements.length) ? it.placements.slice() : ['center-chest'];
      // The inside-neck tag is deliberately kept OUT of it.placements so the
      // engine never bills it as a print side — the neck_tag flag carries it.
      // But everything downstream is keyed by placement, so re-add it here or
      // its artwork tab, its collar preview and its recolour would all be
      // unreachable even though the design is sitting in placement_designs.
      if (it.neck_tag && placements.indexOf('neck-tag') < 0) placements.push('neck-tag');
      var sessionId = (typeof SINGHS_CART_ID !== 'undefined') ? SINGHS_CART_ID : (localStorage.getItem('singhsCartId_v1') || null);

      // Resolve the persisted design for a placement: per-placement design first,
      // then the primary design_path for the FIRST placement only.
      function designFor(p) {
        if (it.placement_designs && it.placement_designs[p] && it.placement_designs[p].path) {
          return { path: it.placement_designs[p].path, signed_url: it.placement_designs[p].signed_url || null };
        }
        if (p === placements[0] && it.design_path) {
          return { path: it.design_path, signed_url: it.design_url || null };
        }
        return null;
      }

      // Brief "updating…" hint on the row thumbnail (non-blocking).
      var thumb = document.getElementById('ci-img-' + idx);
      if (thumb) thumb.style.opacity = '0.6';

      var jobs = [];
      placements.forEach(function(p) {
        var dsn = designFor(p);
        var box = it.design_boxes && it.design_boxes[p];
        if (!dsn || !box) return;
        var job = fetch(SHOP_COMPOSE_API, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            color_id: newColorId, placement: p,
            design_path: dsn.path, design_url: dsn.signed_url || null,
            box: box,
            // Per-placement key-out (2026-08-02). design_bg_keys is written by
            // the catalog customizer and holds the mode for THIS print; the
            // scalar pair is the pre-map fallback and can only describe one of
            // them, which is what made a keyed front knock out the back too.
            remove_bg: bgKeyFor(it, p) !== 'off',
            // Reuse the mode the customer approved. Without this, changing the
            // garment colour silently re-bakes with 'auto' and the mockup can
            // come back different from the one they signed off on.
            remove_bg_color: bgKeyFor(it, p) !== 'off' ? bgKeyFor(it, p) : null,
            session_id: sessionId
          })
        }).then(function(r) { return r.json().then(function(j) { return { ok: r.ok, j: j }; }); })
          .then(function(res) {
            var url = res.ok && res.j ? (res.j.mockup_url || res.j.url) : null;
            return url ? { placement: p, url: url } : null;
          })
          .catch(function() { return null; });
        jobs.push(job);
      });

      // What these renders are OF. If the line's spots or artwork change while
      // they are on their way, the answers describe a line that no longer
      // exists: they are dropped and the line is drawn again as it stands.
      function sigOf(x) {
        var pl = (Array.isArray(x.placements) && x.placements.length) ? x.placements.slice() : ['center-chest'];
        if (x.neck_tag && pl.indexOf('neck-tag') < 0) pl.push('neck-tag');
        return pl.map(function (q) {
          var d = (x.placement_designs && x.placement_designs[q] && x.placement_designs[q].path) || ((q === pl[0] && x.design_path) || '');
          var bx = x.design_boxes && x.design_boxes[q];
          return (d && bx) ? (q + '=' + d + '@' + [bx.x, bx.y, bx.w].join(',')) : '';
        }).filter(Boolean).join('|');
      }
      var sig = sigOf(it);
      function movedOn() {
        var cur = (SinghsCart.read().items || [])[idx];
        if (!cur || cur.color_id !== newColorId) return true;       // a colour pick owns the next draw
        if (sigOf(cur) === sig) return false;
        undim(); spRecolorMockups(idx, cur.color_id); return true;
      }
      if (!jobs.length) { if (thumb) thumb.style.opacity = ''; dropStale(); return; }
      function undim() { var t2 = document.getElementById('ci-img-' + idx); if (t2) t2.style.opacity = ''; if (thumb) thumb.style.opacity = ''; }

      Promise.all(jobs).then(function(results) {
        if (_spRecolorSeq[idx] !== seq) return;   // a newer colour is on its way
        if (movedOn()) return;
        undim();
        var newMockups = results.filter(Boolean);
        // Every spot or none: a half set would show one side in the old colour.
        if (newMockups.length !== jobs.length) {
          if (!_retry) { spRecolorMockups(idx, newColorId, true); return; }
          dropStale(); return;
        }
        // Only overwrite mockups when at least one placement re-composed
        // successfully — otherwise keep the design + old thumbnail intact.
        if (newMockups.length) {
          SinghsCart.updateSilent(idx, { mockups: newMockups });
          if (typeof renderCartList === 'function') renderCartList();
        }
      }).catch(function() {
        if (_spRecolorSeq[idx] !== seq) return;
        undim();
        // Never clear the design on failure — leave everything attached.
        dropStale();
      });
    }

    // Flip the collapsed/expanded state on a cart row's swatch grid. The
    // CSS hides everything past child #12 while .ci-swatches--collapsed is
    // present; this just toggles the class and swaps the button label.
    function toggleCartSwatches(idx) {
      var host = document.getElementById('ci-swatches-' + idx);
      if (!host) return;
      var btn = host.querySelector('.ci-swatch-toggle');
      var collapsed = host.classList.toggle('ci-swatches--collapsed');
      if (btn) btn.textContent = collapsed ? btn.dataset.collapsedLabel : btn.dataset.expandedLabel;
    }

    // ── Embroider one spot (2026-11) ──────────────────────────────────────
    // A printed row with a small logo spot gets ONE offer line under its
    // pills: "Embroider the Left Chest logo +$4/pc". Ticking it stitches that
    // spot and leaves the rest printed. A row that came in embroidered shows
    // no offer; its pills say "embroidered" and tapping one switches that
    // spot. None of it renders until /api/pricing has answered a mixed
    // request as mixed (spMixProbe), so a server that does not price mixes
    // never has one sold against it.
    var _spMixOK = null, _spMixProbing = false, _spMixPop = null, _spOfferSeq = {}, _spOfferKept = {};
    try { if (sessionStorage.getItem('spMixOK_v1') === '1') _spMixOK = true; } catch (e) {}
    function spMixT(key, fb) {
      var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
      return t || fb;
    }
    // Rows the mix applies to: a garment we supply, that is not
    // embroidery-only, and that has a chest to put a logo on.
    function spMixRowFits(it) {
      if (!it || it.is_byo || it.is_jersey || !it.product_id) return false;
      if (it.garment_type && EMBROIDERY_ONLY_GARMENTS[it.garment_type]) return false;
      try {
        return placementGroupsFor(it.garment_type).some(function (g) { return g.ids.indexOf('left-chest') >= 0; });
      } catch (e) { return false; }
    }
    function spMixRowOK(it) { return _spMixOK === true && spMixRowFits(it); }
    function spMixProbe(items) {
      if (_spMixOK !== null || _spMixProbing) return;
      var it = (items || []).filter(spMixRowFits)[0];
      if (!it) return;
      _spMixProbing = true;
      fetch(PRICING_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(it.product_id) +
            '&qty=25&sides=2&decoration_method=dtg' +
            '&embroidery_placements=' + encodeURIComponent('left-chest,back-across') +
            '&placement_methods=' + encodeURIComponent('back-across:dtg,left-chest:embroidery'))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          _spMixProbing = false;
          if (d && d.mixed) {
            _spMixOK = true;
            try { sessionStorage.setItem('spMixOK_v1', '1'); } catch (e) {}
            renderCartList();
          } else {
            _spMixOK = false;
          }
        }).catch(function () { _spMixProbing = false; _spMixOK = false; });
    }
    // How one spot on a row is decorated right now.
    function spPlMethod(it, p) {
      var t = String((it && it.decoration_type) || '').toLowerCase();
      if (t === 'mixed') return spMixMethods(it)[p] === 'embroidery' ? 'embroidery' : 'dtg';
      return t === 'embroidery' ? 'embroidery' : 'dtg';
    }
    // The row after one spot is set to a method. Spots that all agree are
    // just that method; only a real mix is stored as 'mixed'.
    function spMixPatch(it, spot, method) {
      var m = {};
      (Array.isArray(it && it.placements) ? it.placements : []).forEach(function (p) {
        if (p !== 'neck-tag') m[p] = spPlMethod(it, p);
      });
      if (spot in m) m[spot] = (method === 'embroidery' && !SP_NO_STITCH[spot]) ? 'embroidery' : 'dtg';
      var e = 0, pr = 0;
      Object.keys(m).forEach(function (k) { if (m[k] === 'embroidery') e++; else pr++; });
      if (e && pr) return { decoration_type: 'mixed', placement_methods: m };
      return { decoration_type: e ? 'embroidery' : 'dtg', placement_methods: null };
    }
    function spMixApply(idx, spot, method, viaOffer) {
      var it = SinghsCart.read().items[idx];
      if (!it || !spMixRowOK(it)) return;
      var patch = spMixPatch(it, spot, method);
      var after = {}; Object.keys(it).forEach(function (k) { after[k] = it[k]; });
      after.decoration_type = patch.decoration_type; after.placement_methods = patch.placement_methods;
      var offerSpot = viaOffer ? (method === 'embroidery' ? spot : null) : (it.emb_offer || null);
      if (offerSpot && spPlMethod(after, offerSpot) !== 'embroidery') offerSpot = null;
      // Stitching the last printed spot from a pill makes this an embroidered
      // row like any other: no ticked line left inviting them to undo it.
      if (!viaOffer && patch.decoration_type === 'embroidery') offerSpot = null;
      patch.emb_offer = offerSpot;
      SinghsCart.update(idx, patch);
      if (window.spTrack) window.spTrack('cart_item_placement_method', { idx: idx, placement: spot, method: method, via: viaOffer ? 'offer' : 'pill' });
      spRecalcShippingIfStale();
    }
    // The pill's Printed / Embroidered choice.
    // Opened and closed in place. It used to re-render the whole cart to do
    // it, which rebuilt every row (photo, colour swatches, prices) and made
    // the page flash and shift by a swatch row on each tap.
    function spMixPopClose() {
      _spMixPop = null;
      var pops = document.querySelectorAll('.ci-pop');
      for (var i = 0; i < pops.length; i++) pops[i].parentNode.removeChild(pops[i]);
      var btns = document.querySelectorAll('.ci-chip__pick[aria-expanded="true"]');
      for (var j = 0; j < btns.length; j++) btns[j].setAttribute('aria-expanded', 'false');
    }
    function cartMixPop(idx, p) {
      var same = !!(_spMixPop && _spMixPop.idx === idx && _spMixPop.p === p);
      spMixPopClose();
      if (same) return;
      var it = SinghsCart.read().items[idx];
      var btn = document.querySelector('.ci-chip__pick[data-mix="' + idx + '|' + p + '"]');
      if (!it || !btn || !spMixRowOK(it)) return;
      _spMixPop = { idx: idx, p: p };
      btn.setAttribute('aria-expanded', 'true');
      btn.parentNode.insertAdjacentHTML('beforeend', spMixPopHtml(idx, it, p));
      spMixPopFix();
    }
    function cartSetPlacementMethod(idx, p, method) {
      spMixPopClose();
      var it = SinghsCart.read().items[idx];
      if (!it || spPlMethod(it, p) === method) return;
      spMixApply(idx, p, method, false);
    }
    function spMixPopHtml(idx, it, p) {
      var cur = spPlMethod(it, p), no = !!SP_NO_STITCH[p];
      function btn(val, label, on, off) {
        return '<button type="button" class="ci-method-chip' + (on ? ' is-active' : '') + '"' +
          (off ? ' disabled aria-disabled="true"' : '') +
          ' onclick="cartSetPlacementMethod(' + idx + ',\'' + p + '\',\'' + val + '\')">' + escapeAttr(label) + '</button>';
      }
      return '<span class="ci-pop" role="group" aria-label="' + escapeAttr(_placementLabel(p)) + '">' +
        '<span class="ci-section-label ci-pop__label">' + escapeAttr(_placementLabel(p)) + '</span>' +
        '<span class="ci-pop__opts">' +
          btn('dtg', spMixT('quote.cart.emb.printed', 'Printed'), cur !== 'embroidery', false) +
          (no ? '' : btn('embroidery', spMixT('quote.cart.emb.embroidered', 'Embroidered'), cur === 'embroidery', false)) +
        '</span>' +
        (no ? '<span class="ci-pop__note">' + escapeAttr(spMixT('quote.cart.emb.toobig', 'Too big to embroider')) + '</span>' : '') +
        '</span>';
    }
    // Keep the open choice inside its cart row on a narrow screen.
    function spMixPopFix() {
      var pop = document.querySelector('.ci-pop'); if (!pop) return;
      var row = pop.closest('.cart-item') || document.body;
      var over = pop.getBoundingClientRect().right - (row.getBoundingClientRect().right - 8);
      if (over > 0) pop.style.left = (-over) + 'px';
    }
    document.addEventListener('click', function (e) {
      if (!_spMixPop) return;
      var t = e.target;
      if (t && t.closest && (t.closest('.ci-pop') || t.closest('.ci-chip__pick'))) return;
      spMixPopClose();
    });
    document.addEventListener('keydown', function (e) {
      if (_spMixPop && e.key === 'Escape') spMixPopClose();
    });
    // The offer line. '' = no line, 'off' = offered, 'on' = ticked.
    function spEmbOfferSpot(it) {
      var pl = Array.isArray(it && it.placements) ? it.placements : [];
      return ['left-chest', 'center-chest'].filter(function (p) { return pl.indexOf(p) >= 0; })[0] || '';
    }
    function spEmbOfferState(it) {
      if (!spMixRowOK(it)) return '';
      var spot = spEmbOfferSpot(it); if (!spot) return '';
      if (spPlMethod(it, spot) === 'embroidery') {
        // Ticked only while it is still what the offer made it: this spot
        // stitched beside printed ones, or the row's one and only spot. A row
        // that is embroidered throughout shows no line to untick.
        var decorated = (it.placements || []).filter(function (p) { return p !== 'neck-tag'; }).length;
        var mixedNow = String(it.decoration_type || '').toLowerCase() === 'mixed';
        return (it.emb_offer === spot && (mixedNow || decorated === 1)) ? 'on' : '';
      }
      var t = String(it.decoration_type || '').toLowerCase();
      if (t !== 'dtg' && t !== 'mixed') return '';
      if (spLineQty(it) < SP_EMB_MIN()) return '';
      return 'off';
    }
    function cartToggleEmbOffer(idx, spot) {
      var it = SinghsCart.read().items[idx]; if (!it) return;
      spMixApply(idx, spot, spPlMethod(it, spot) === 'embroidery' ? 'dtg' : 'embroidery', true);
    }
    function spEmbOfferHtml(idx, spot, on, delta, stitchedRow) {
      var others = (stitchedRow.placements || []).filter(function (p) {
        return p !== 'neck-tag' && p !== spot && spPlMethod(stitchedRow, p) !== 'embroidery';
      }).map(_placementLabel);
      var price = delta > 0
        ? '+$' + (delta % 1 === 0 ? delta.toFixed(0) : delta.toFixed(2)) + spMixT('quote.cart.emb.perpc', '/pc') : '';
      var sub = '';
      if (others.length === 1) {
        sub += spMixT('quote.cart.emb.stays1', 'The {p} stays printed.').replace('{p}', others[0]);
      } else if (others.length > 1) {
        var last = others.pop();
        sub += spMixT('quote.cart.emb.staysn', '{p} stay printed.')
          .replace('{p}', others.join(', ') + ' ' + spMixT('quote.cart.emb.and', 'and') + ' ' + last);
      }
      return '<button type="button" class="ci-offer' + (on ? ' is-on' : '') + '" role="checkbox" aria-checked="' + (on ? 'true' : 'false') +
        '" onclick="cartToggleEmbOffer(' + idx + ',\'' + spot + '\')">' +
        '<span class="ci-offer__box" aria-hidden="true">' + (on ? '\u2713' : '') + '</span>' +
        '<span class="ci-offer__body"><span class="ci-offer__title">' +
          escapeAttr(spMixT('quote.cart.emb.title', 'Embroider the {p} logo').replace('{p}', _placementLabel(spot))) +
          (price ? ' <span class="ci-offer__price">' + escapeAttr(price) + '</span>' : '') +
        '</span>' + (sub ? '<span class="ci-offer__sub">' + escapeAttr(sub) + '</span>' : '') + '</span></button>';
    }
    // Price the row both ways (that spot stitched, that spot printed) at the
    // qty and pool each would really land in, and show the difference.
    function spPaintEmbOffer(idx, it, items) {
      if (!document.getElementById('ci-offer-' + idx)) return;
      var st = spEmbOfferState(it); if (!st) return;
      var spot = spEmbOfferSpot(it);
      var seq = _spOfferSeq[idx] = (_spOfferSeq[idx] || 0) + 1;
      function variant(method) {
        var v = {}; Object.keys(it).forEach(function (k) { v[k] = it[k]; });
        var pch = spMixPatch(it, spot, method);
        v.decoration_type = pch.decoration_type; v.placement_methods = pch.placement_methods;
        return v;
      }
      function price(v, cb) {
        var copy = (items || []).slice(); copy[idx] = v;
        var lp = spLinePricing(v, spBulkContext(copy));
        liveUnitPrice(v.product_id, lp.qty, v.sides || 1, v.placements || [], cb,
          spEngineMethod(v, lp.print_tier_qty) || 'dtf', lp.tier_qty, !!v.neck_tag, v.color_id || '');
      }
      var A = variant('embroidery'), B = variant('dtg');
      price(A, function (a) { price(B, function (b) {
        if (_spOfferSeq[idx] !== seq) return;
        var el = document.getElementById('ci-offer-' + idx); if (!el) return;
        var delta = (a != null && b != null) ? Math.round((a - b) * 100) / 100 : null;
        var _k = it.product_id + '|' + spot + '|' + st;
        if (st === 'off' && !(delta > 0)) { el.innerHTML = ''; delete _spOfferKept[idx]; return; }
        var _h = spEmbOfferHtml(idx, spot, st === 'on', delta, A);
        _spOfferKept[idx] = { key: _k, html: _h };
        if (el.innerHTML !== _h) el.innerHTML = _h;
      }); });
    }
    function onCartItemChange(idx, patch) {
      // Picking a method on the row's own chips makes every spot that method:
      // a per-spot choice from before does not outlive it.
      if (patch && typeof patch.decoration_type !== 'undefined' && !('placement_methods' in patch)) {
        var _np = {}; Object.keys(patch).forEach(function (k) { _np[k] = patch[k]; });
        _np.placement_methods = null; _np.emb_offer = null;
        patch = _np;
      }
      // Embroidery cannot stitch an oversized front or a full back (owner rule,
      // EMB_DISALLOWED). The chips hid them, but a spot already picked under
      // Print stayed on the line and was priced as a stitched left chest. It
      // now becomes the largest spot we can stitch in the same place, and its
      // logo moves with it.
      var _redraw = null;
      if (patch && patch.decoration_type === 'embroidery') {
        var _it = (SinghsCart.read().items || [])[idx];
        var _pl = (_it && Array.isArray(_it.placements)) ? _it.placements.slice() : [];
        var _to = { 'oversized': 'full-front', 'back-full': 'back-across' };
        if (_it && _pl.some(function (q) { return EMB_DISALLOWED[q]; })) {
          var _cur = _it, _np = {};
          _pl.forEach(function (q) {
            if (!EMB_DISALLOWED[q]) return;
            var t = _to[q], pls = (_cur.placements || []).slice(), at = pls.indexOf(q);
            var next = (t && pls.indexOf(t) < 0) ? pls.map(function (x) { return x === q ? t : x; }) : pls.filter(function (x) { return x !== q; });
            if (!next.length) next = ['full-front'];
            var ap = spPlacementArtPatch(idx, _cur, next, q, (t && pls.indexOf(t) < 0) ? t : null);
            _cur = Object.assign({}, _cur, ap);
            Object.keys(ap).forEach(function (k) { _np[k] = ap[k]; });
          });
          _np.sides = (_np.placements || []).length;
          Object.keys(patch).forEach(function (k) { _np[k] = patch[k]; });
          patch = _np;
          if (Array.isArray(_it.mockups) && _it.mockups.length && _it.color_id) _redraw = _it.color_id;
        }
      }
      SinghsCart.update(idx, patch);
      if (_redraw) { try { spRecolorMockups(idx, _redraw); } catch (e) {} }
      // Cart qty / sides / placements changed → the shipping estimate is
      // now stale (different box weight, different order subtotal, so the
      // "Add $X more for FREE shipping" line and the rate cards have to
      // recompute). Debounced via spRecalcShippingIfStale to coalesce
      // rapid input changes into a single API hit.
      spRecalcShippingIfStale();
    }
    function removeCartItem(idx) {
      // Keep the open line pointing at the same item once the rows renumber.
      if (_spLcOpen === idx) _spLcOpen = -1;
      else if (_spLcOpen > idx) _spLcOpen--;
      if (_spLcCount !== null) _spLcCount = Math.max(0, _spLcCount - 1);
      spLcClosePanel();
      _spLcUnit = {}; _spLcNextTxt = {}; _spOfferKept = {};
      SinghsCart.remove(idx);
      // Last line gone: start again from the clean empty page. Staying put left
      // the cart page half torn down (its heading, an empty order box and the
      // promo card sitting inside the product picker).
      if (!(SinghsCart.read().items || []).length) { try { window.location.replace(window.location.pathname); } catch (e) {} return; }
      spRecalcShippingIfStale();
    }

    // -------------------------------------------------------------------------
    // Shipping recalc on qty/sizes change. The shipping estimator is fetched
    // from /api/shipping with the current items + postal code, and its
    // response includes the per-rate fee AND the free-shipping threshold
    // gap. Without this hook, the customer hits Estimate at qty=10 (sees
    // "Add $400 more for FREE shipping"), bumps qty to 100 in Step 1/2,
    // returns to Step 3, and is still looking at the qty=10 numbers.
    // -------------------------------------------------------------------------
    var _spShipDebounce = null;
    function spRecalcShippingIfStale() {
      // Only refetch if the customer already supplied a postal — otherwise
      // there's nothing to refresh and the panel still shows the "enter
      // postal" placeholder.
      var postalEl = document.getElementById('shipPostal');
      var postal = (postalEl && postalEl.value || '').trim();
      if (!postal || postal.length < 3) return;
      // Debounce so a flurry of size-grid keystrokes only fires one fetch.
      clearTimeout(_spShipDebounce);
      _spShipDebounce = setTimeout(function() {
        if (typeof spRequestShippingEstimate === 'function') {
          spRequestShippingEstimate();
        }
      }, 350);
    }

    // Update the right-panel live-price strip.
    //
    // Display rule (decided after watching customers see "$697.50 TOTAL"
    // before they'd filled in any sizes and feel committed to it):
    //
    //   Before any sizes entered → show PER-UNIT estimate only
    //     "Estimate: $13.95 /unit at this qty tier · enter sizes for total"
    //
    //   After sizes entered → show TOTAL using the size-grid quantity
    //   (overrides the cart item's qty because the size grid is the
    //   authoritative count once filled). Single-item carts re-fetch the
    //   unit price at the real qty so the price tier is accurate.
    // "Total" over a figure that is only part of the job is the lie this
    // whole branch exists to stop. Swaps the data-i18n key too, so a language
    // switch does not put the wrong word back.
    function spSetTotalLabel(partial) {
      var el = document.getElementById('livePriceTotalLabel');
      if (!el) return;
      var key = partial ? 'quote.liveprice.sofar' : 'quote.liveprice.total';
      el.setAttribute('data-i18n', key);
      var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
      el.textContent = t || (partial ? 'Priced so far' : 'Total');
    }

    // PAY NOW IS OFF WHILE THE CART HOLDS GARMENTS WE HAVE NOT SEEN.
    //
    // handlePayment() has refused these since 2026-09-08, but only after the
    // click: the button sat there looking like the way to finish, and the
    // customer found out by alert. A decoration-only line prices work on
    // garments nobody has counted or inspected, so the answer is never "pay
    // now" -- it is "send it to us and we will confirm". Say that where the
    // button is, instead of behind it. The click guard stays as the backstop.
    function spByoSyncPayButtons() {
      var hasByo = false;
      try { hasByo = SinghsCart.read().items.some(function (it) { return it.is_byo; }); } catch (e) { return; }
      [document.getElementById('payButton'), document.getElementById('orderPayBtn')]
        .filter(Boolean).forEach(function (b) {
          if (hasByo) {
            if (!b.dataset.byoOffLabel) b.dataset.byoOffLabel = b.textContent;
            b.disabled = true;
            b.style.opacity = '.45';
            b.style.cursor = 'not-allowed';
            b.title = spByoT('quote.byoline.nocheckout.short',
              'Your own garments are quoted, not paid for up front - we confirm the count when the box arrives.');
            b.setAttribute('aria-disabled', 'true');
          } else if (b.dataset.byoOffLabel) {
            b.disabled = false;
            b.style.opacity = '';
            b.style.cursor = '';
            b.removeAttribute('title');
            b.removeAttribute('aria-disabled');
            delete b.dataset.byoOffLabel;
          }
        });
      var note = document.getElementById('byoNoPayNote');
      if (hasByo && !note) {
        var host = document.getElementById('payButton') || document.getElementById('orderPayBtn');
        if (host && host.parentNode) {
          note = document.createElement('div');
          note.id = 'byoNoPayNote';
          note.setAttribute('data-i18n', 'quote.byoline.nocheckout.short');
          note.style.cssText = 'font-size:.78rem;color:#8a6d3b;background:#fffdf6;border:1px solid #f0eee5;'
                             + 'border-radius:10px;padding:9px 12px;margin-top:10px;line-height:1.45';
          note.textContent = spByoT('quote.byoline.nocheckout.short',
            'Your own garments are quoted, not paid for up front - we confirm the count when the box arrives.');
          host.parentNode.insertBefore(note, host.nextSibling);
        }
      } else if (!hasByo && note) {
        note.parentNode.removeChild(note);
      }
    }

    function updateCartTotal() {
      spByoSyncPayButtons();
      var allItems = SinghsCart.read().items;
      // Samples are never priced and never in a total (2026-12-07). They are
      // counted on their own and the strip says so.
      var sampleCount = allItems.filter(function (it) { return it && it.is_sample === true; }).length;
      var items = allItems.filter(function (it) { return !(it && it.is_sample === true); });
      spPaintFreeTee(items);
      try { spRefreshQuoteGate(); } catch (e) {}
      if (allItems.length === 0) return;
      var strip = document.getElementById('livePriceStrip');
      if (!strip) return;
      strip.style.display = 'block';
      var _sampleNote = sampleCount > 0
        ? ' · ' + (sampleCount === 1 ? (_spT('quote.cart.sample.one') || '1 sample, no price') : (_spT('quote.cart.sample.many') || '{n} samples, no price').replace(/\{n\}/g, sampleCount))
        : '';
      if (items.length === 0) {
        // Only samples: there is nothing to price.
        var _u = document.getElementById('livePriceUnit');
        if (_u) _u.textContent = sampleCount === 1 ? (_spT('quote.cart.sample.title.one') || '1 sample') : (_spT('quote.cart.sample.title.many') || '{n} samples').replace(/\{n\}/g, sampleCount);
        var _sf = document.getElementById('livePriceUnitSuffix'); if (_sf) _sf.style.display = 'none';
        var _q = document.getElementById('livePriceQty'); if (_q) _q.textContent = _spT('quote.cart.sample.noprice') || 'Samples have no price here. We confirm them with you.';
        var _tw = document.getElementById('livePriceTotalWrap'); if (_tw) _tw.style.display = 'none';
        var _tt = document.getElementById('livePriceTotal'); if (_tt) _tt.textContent = '$ - ';
        return;
      }

      // Per-item unit prices live in _priceCache keyed by
      // product_id + qty + sides + decoration_method + placements.
      // 2026-05-24 — per-item method is now in it.decoration_type;
      // fall back to the legacy global state.service for items that
      // predate the per-item picker.
      var cartUnitSum = 0, cartUnits = 0, cartLineTotal = 0, knownAll = true;
      var _cartCtx = spBulkContext(items);
      items.forEach(function (it) {
        var qty = Number(it.qty) || ((it.roster && it.roster.length) || 0);
        cartUnits += qty;
        // Jersey lines price themselves (blank + DTF name/number + optional
        // logo, via the decoration engine) at add-to-cart time. Use that
        // stored unit price directly instead of the sides-based cache.
        if (it.is_jersey) {
          var ju = it.jersey_unit_price;
          if (typeof ju === 'number') { cartUnitSum += ju; cartLineTotal += ju * qty; }
          else knownAll = false;
          return;
        }
        if (it.is_single) {
          var su = spSingleUnit(items, items.indexOf(it));
          if (typeof su === 'number') { cartUnitSum += su; cartLineTotal += su * qty; }
          else knownAll = false;
          return;
        }
        var sides = it.sides || 1;
        var pk    = (it.placements || []).join(',');
        // Same token liveUnitPrice cached under, mixed rows included.
        var method = spEngineMethod(it, spLinePricing(it, _cartCtx).print_tier_qty) || currentDecorationMethod();
        // Same combined-tier suffix liveUnitPrice used when it cached this
        // row's price — pooled lines live under the _t<pool> key.
        // BYO lines are priced decoration-only and cache their unit price on
        // the item, not in _priceCache (no product_id to key on).
        if (it.is_byo) {
          if (typeof it.byo_unit_price === 'number') {
            cartUnitSum   += it.byo_unit_price;
            cartLineTotal += it.byo_unit_price * qty;
          } else {
            knownAll = false;   // "Not sure" / still loading — don't quote a total yet
          }
          return;
        }
        var _clp  = spLinePricing(it, _cartCtx);
        var p     = _priceCache[spPriceCacheKey(it.product_id, _clp.qty, sides, method, pk, _clp.tier_qty, !!it.neck_tag, it.color_id || '')];
        if (typeof p === 'number') {
          cartUnitSum  += p;
          cartLineTotal += p * qty + spSizeAddTotal(it);
        } else {
          knownAll = false;
        }
      });
      var avgUnitPrice = (items.length > 0 && cartUnitSum > 0) ? (cartUnitSum / items.length) : null;

      // 2026-05-24 — Cart mode is now the only source of truth for
      // quantities (Step 2's global size grid is hidden in cart mode).
      // Use the cart's own piece count as the authoritative total. If
      // any item has a per-item sizes map filled in, prefer the sum of
      // those — otherwise fall back to `it.qty`. Both numbers should
      // converge once the customer reconciles sizes with qty.
      var cartSizeTotal = 0;
      items.forEach(function (it) {
        var sizes = (it.sizes && typeof it.sizes === 'object') ? it.sizes : {};
        Object.keys(sizes).forEach(function (k) {
          var n = Number(sizes[k]);
          if (Number.isFinite(n) && n > 0) cartSizeTotal += n;
        });
      });
      var sur = (typeof computeSizeSurcharge === 'function') ? computeSizeSurcharge() : { surchargeTotal: 0, count: 0 };

      var suf = document.getElementById('livePriceUnitSuffix');
      var totalWrap = document.getElementById('livePriceTotalWrap');

      // Effective quantity for the visible total: prefer the size-grid
      // sum if the customer has started filling it in, otherwise use the
      // per-item qty totals (which default to 50 on catalog add).
      var effectiveUnits = cartSizeTotal > 0 ? cartSizeTotal : cartUnits;

      if (knownAll && cartLineTotal > 0) {
        // Standard cart-mode path — every line has a known unit price.
        // For a single-item cart the per-unit price is the most
        // informative headline (customer's anchor is "$X each").
        // Multi-item carts default to "N items" since unit prices
        // typically differ across rows.
        if (items.length === 1 && avgUnitPrice != null) {
          document.getElementById('livePriceUnit').textContent =
            '$' + avgUnitPrice.toFixed(2);
          if (suf) { suf.style.display = ''; suf.textContent = '/unit'; }
        } else {
          document.getElementById('livePriceUnit').textContent =
            items.length + ' items';
          if (suf) suf.style.display = 'none';
        }
        // Below the headline, show pieces count + any size-grid drift.
        // If the customer's size-grid total diverges from their per-line
        // qty (e.g. they've filled in 32 sizes for a 50-piece line),
        // surface that so it doesn't silently mismatch what the rep
        // sees on the CRM.
        document.getElementById('livePriceQty').textContent =
          cartUnits + (cartUnits === 1 ? ' piece' : ' pieces') +
          (cartSizeTotal > 0 && cartSizeTotal !== cartUnits
            ? ' · sizes filled: ' + cartSizeTotal
            : '') + _sampleNote;
        totalWrap.style.display = 'block';
        spSetTotalLabel(false);
        document.getElementById('livePriceTotal').textContent =
          '$' + (cartLineTotal + sur.surchargeTotal).toFixed(2);
      } else if (cartLineTotal > 0) {
        // PARTIAL — some lines have a price and some do not. A line can sit
        // here for a moment (a fetch in flight) or for good: "Not sure" has no
        // priceable method, and an embroidery line under the minimum is one
        // the engine refuses outright.
        //
        // What stood here invented a number. It took avgUnitPrice, which is
        // the sum of the KNOWN unit prices divided by the number of lines
        // INCLUDING the unpriced ones, and multiplied it by every unit in the
        // cart. Measured on the live site: one embroidery line of 50 at $12.95
        // (a $647.50 line) plus one "Not sure" line of 30 displayed
        //     "$6.47/unit est. · 80 pieces · Total $518.00"
        // -- a total $129 BELOW the one line we could actually price, falling
        // further the more unpriced pieces were added. The customer anchors on
        // it, and the shop never quoted it.
        //
        // Now it shows the sum of the lines we CAN price, says how many are
        // still to be quoted, and relabels the figure so it cannot be read as
        // the whole job.
        var pendingLines = 0;
        items.forEach(function (it) {
          if (it.is_jersey) { if (typeof it.jersey_unit_price !== 'number') pendingLines++; return; }
          if (it.is_byo)    { if (typeof it.byo_unit_price    !== 'number') pendingLines++; return; }
          var _s  = it.sides || 1;
          var _pk = (it.placements || []).join(',');
          var _plp = spLinePricing(it, _cartCtx);
          var _m  = spEngineMethod(it, _plp.print_tier_qty) || currentDecorationMethod();
          if (typeof _priceCache[spPriceCacheKey(it.product_id, _plp.qty, _s, _m, _pk,
                _plp.tier_qty, !!it.neck_tag, it.color_id || '')] !== 'number') pendingLines++;
        });
        document.getElementById('livePriceUnit').textContent = items.length + ' items';
        if (suf) suf.style.display = 'none';
        document.getElementById('livePriceQty').textContent =
          effectiveUnits + ' pieces · ' + pendingLines +
          (pendingLines === 1 ? ' line still to be quoted' : ' lines still to be quoted');
        totalWrap.style.display = 'block';
        spSetTotalLabel(true);
        document.getElementById('livePriceTotal').textContent =
          '$' + (cartLineTotal + sur.surchargeTotal).toFixed(2);
      } else {
        // Prices haven't loaded yet — keep the strip visible with a
        // friendly loading state. No total shown because we have no
        // unit price to multiply yet.
        document.getElementById('livePriceUnit').textContent = '$ - ';
        document.getElementById('livePriceQty').textContent =
          effectiveUnits + (effectiveUnits === 1 ? ' piece' : ' pieces') + ' · loading…';
        totalWrap.style.display = 'none';
      }
    }

    // Holds the prefilled product so other handlers (color picker, live price
    // calc) can read from it. Null = no catalog selection yet.
    var catalogPick = null;

    // Strip waist-size encoding from S&S color names: "Black_32" → "Black",
    // "Brown Duck_40" → "Brown Duck". The S&S sync stores per-waist-size
    // colors as separate rows for waist-sized garments (bib overalls, work
    // pants etc.) which inflates the colour list. Dedupe by display name so
    // the customer sees clean swatches.
    function cleanColorName(raw) {
      return String(raw || '').replace(/_\d+$/, '').replace(/\s+_\d+$/, '').trim();
    }

    // Replace the hardcoded color swatch grid with the real colors from the
    // selected product. Greys out colors that have no in-stock sizes so
    // customers don't pick something we can't ship.
    function paintProductColors(product, selectedColorId) {
      var grid = document.querySelector('.color-grid');
      if (!grid || !product || !Array.isArray(product.colors)) return;

      // De-duplicate by cleaned color name — keep first occurrence with the
      // most stock signal, prefer the one matching selectedColorId.
      var seen = {};
      var deduped = [];
      product.colors.forEach(function(c) {
        var clean = cleanColorName(c.color_name);
        if (!clean) return;
        if (!seen[clean]) {
          seen[clean] = { hex: c.hex_code, color_id: c.color_id, color_name: clean, sizes_in_stock: c.sizes_in_stock || [] };
          deduped.push(seen[clean]);
        } else {
          // Merge: accumulate sizes_in_stock, prefer color_id if matches selection
          var entry = seen[clean];
          entry.sizes_in_stock = entry.sizes_in_stock.concat(c.sizes_in_stock || []);
          if (c.color_id === selectedColorId) entry.color_id = c.color_id;
        }
      });

      var html = deduped.map(function(c) {
        var hex      = c.hex || '#cccccc';
        var hasStock = c.sizes_in_stock && c.sizes_in_stock.length > 0;
        var selected = c.color_id === selectedColorId ? ' selected' : '';
        var oosCls   = hasStock ? '' : ' oos';
        var light    = isLightHex(hex) ? ' light' : '';
        return '<div class="color-swatch' + selected + oosCls + light +
               '" data-color="' + hex + '" data-color-id="' + c.color_id +
               '" data-color-name="' + escapeAttr(c.color_name) + '"' +
               ' data-sizes="' + (Array.isArray(c.sizes_in_stock) ? c.sizes_in_stock.join(',') : '') + '"' +
               ' style="background:' + hex + '"' +
               ' onclick="selectProductColor(this)" title="' + escapeAttr(c.color_name) +
               (hasStock ? '' : ' (out of stock)') + '"></div>';
      }).join('');
      grid.innerHTML = html;
      // Sync the label + hidden input to the selection -- but ONLY when the
      // customer (or a ?color= deep link) actually made one. Falling through
      // to "first in-stock swatch" is what stamped an unchosen colour onto
      // every quote. With nothing selected the label asks for a choice.
      var first = grid.querySelector('.color-swatch.selected');
      if (first) { selectProductColor(first); return; }
      var _tc = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      var promptEl = document.getElementById('colorName');
      if (promptEl) {
        promptEl.textContent = _tc('quote.color.choose') || 'Choose a colour';
        promptEl.style.color = '#b45309';
      }
      var colInp = document.getElementById('colorInput');
      if (colInp) colInp.value = '';
      var cidInp = document.getElementById('catalogColorId');
      if (cidInp) cidInp.value = '';
    }

    function selectProductColor(el) {
      document.querySelectorAll('.color-swatch').forEach(function(s) { s.classList.remove('selected'); });
      el.classList.add('selected');
      var name = el.getAttribute('data-color-name') || '';
      var hex  = el.getAttribute('data-color') || '';
      var id   = el.getAttribute('data-color-id') || '';
      var nameEl = document.getElementById('colorName');
      if (nameEl)  { nameEl.textContent = name; nameEl.style.color = ''; }
      var input  = document.getElementById('colorInput');
      if (input)   input.value = name;
      var cidIn  = document.getElementById('catalogColorId');
      if (cidIn)   cidIn.value = id;
      var sumCol = document.getElementById('sumColor');
      if (sumCol)  sumCol.textContent = name;
      state.color = hex; state.colorName = name;
      if (typeof updateGarmentShape === 'function') updateGarmentShape();
      // Gate the per-size order inputs to what's actually in stock for THIS
      // colour. The catalog knows stock per (colour, size); without this the
      // size grid let customers order sizes that aren't available.
      applySizeStockGating(el.getAttribute('data-sizes') || '', el.getAttribute('data-color-id') || '');
    }

    // Disable + zero the size-quantity inputs whose size isn't in stock for
    // the selected colour, so a customer can't order an unavailable size.
    // Skips gating when the customer is bringing their own garments (our
    // stock is irrelevant) or when no stock data is present (don't block on
    // missing data). Re-enables sizes that are in stock.
    function applySizeStockGating(sizesCsv, colorId) {
      var grid = document.querySelector('.size-grid');
      if (!grid) return;
      var gsEl = document.querySelector('[name="garment_source"]');
      var isBYO = gsEl && /byo/i.test(String(gsEl.value || ''));
      var inStock = String(sizesCsv || '').split(',')
        .map(function(s){ return s.toUpperCase().trim(); })
        .filter(Boolean);
      var gate = !isBYO && inStock.length > 0;
      // Real per-size quantities for THIS colour — only present for S&S /
      // SanMar products (window.__spSizeStock is set by the stock fetch).
      // blanks.ca / Rue Saint-Patrick stay in/out only, so this is null.
      var stockMap = (!isBYO && window.__spSizeStock && colorId && window.__spSizeStock[colorId])
        ? window.__spSizeStock[colorId] : null;
      grid.querySelectorAll('.size-item').forEach(function(item){
        var labelEl = item.querySelector('label');
        var input = item.querySelector('input');
        if (!input || !labelEl) return;
        var sz = (labelEl.textContent || '').toUpperCase().trim();
        var oos = gate && inStock.indexOf(sz) === -1;
        var oosTag = item.querySelector('.oos-tag');
        var qtyTag = item.querySelector('.stock-left');
        if (oos) {
          input.value = '0';
          input.disabled = true;
          input.removeAttribute('max');
          item.style.opacity = '0.4';
          item.title = sz + ' is out of stock in this colour';
          delete item.dataset.stockMax;
          if (qtyTag) qtyTag.remove();
          if (!oosTag) {
            oosTag = document.createElement('span');
            oosTag.className = 'oos-tag';
            oosTag.textContent = 'out of stock';
            oosTag.style.cssText = 'display:block;font-size:.58rem;line-height:1.1;color:#c0392b;margin-top:2px';
            item.appendChild(oosTag);
          }
        } else {
          input.disabled = false;
          item.style.opacity = '';
          item.title = '';
          if (oosTag) oosTag.remove();
          // Quantity hint (trusted suppliers only).
          var avail = stockMap ? Number(stockMap[sz]) : NaN;
          if (isFinite(avail)) {
            input.setAttribute('max', String(avail));
            item.dataset.stockMax = String(avail);
            if (!qtyTag) {
              qtyTag = document.createElement('span');
              qtyTag.className = 'stock-left';
              qtyTag.style.cssText = 'display:block;font-size:.58rem;line-height:1.1;margin-top:2px';
              item.appendChild(qtyTag);
            }
            var over = (Number(input.value) || 0) > avail;
            qtyTag.textContent = over ? ('only ' + avail + ' in stock') : (avail + ' available');
            qtyTag.style.color = over ? '#c0392b' : '#9a9a9a';
          } else {
            input.removeAttribute('max');
            delete item.dataset.stockMax;
            if (qtyTag) qtyTag.remove();
          }
        }
      });
      if (typeof updateSizeTotal === 'function') updateSizeTotal();
    }
    // Live over-order feedback: as the customer types a quantity, recolour the
    // "N available" hint to red "only N in stock" when they exceed what's on
    // hand. Soft warning only — we never block the order (daily snapshot can be
    // stale and we can source more), it just flags it for the rep + customer.
    (function installStockOverWarn(){
      if (window.__spStockWarnBound) return;
      window.__spStockWarnBound = true;
      // Delegate on document — the .size-grid is rendered dynamically, so we
      // can't rely on it existing when this runs.
      document.addEventListener('input', function(e){
        var input = e.target;
        if (!input || input.tagName !== 'INPUT') return;
        var item = input.closest && input.closest('.size-item');
        if (!item || !item.dataset || !item.dataset.stockMax) return;
        var max = Number(item.dataset.stockMax);
        var tag = item.querySelector('.stock-left');
        if (!isFinite(max) || !tag) return;
        var over = (Number(input.value) || 0) > max;
        tag.textContent = over ? ('only ' + max + ' in stock') : (max + ' available');
        tag.style.color = over ? '#c0392b' : '#9a9a9a';
      });
    })();
    function isLightHex(hex) {
      var h = (hex || '').replace('#',''); if (h.length !== 6) return false;
      var r = parseInt(h.substr(0,2),16), g = parseInt(h.substr(2,2),16), b = parseInt(h.substr(4,2),16);
      return (r*299 + g*587 + b*114) / 1000 > 200;
    }
    function escapeAttr(s) { return String(s).replace(/[<>"'&]/g, function(c){ return ({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[c]; }); }

    // Surface a "Recommended for this garment" badge on the print-method card
    // that matches the category's default decoration_method. Keeps the badge
    // in sync with what the pricing engine actually uses to price the line.
    function recommendDecorationMethod(garmentType) {
      var embroideryFirst = new Set([
        'hat','coverall','chore_coat','vest','softshell','pullover_jacket',
        'cardigan','sweater','chef_coat','workshirt','lab_coat','hivis','polo',
      ]);
      var method = embroideryFirst.has(String(garmentType)) ? 'Embroidery' : 'DTG';
      document.querySelectorAll('.method-card').forEach(function(c) {
        var v = c.getAttribute('data-value');
        // Remove any existing recommendation badge so re-prefilling doesn't stack
        var prev = c.querySelector('.recommend-badge');
        if (prev) prev.remove();
        if (v === method) {
          var badge = document.createElement('span');
          badge.className = 'recommend-badge';
          badge.textContent = '★ Recommended for this product';
          badge.style.cssText = 'display:inline-block;font-size:.66rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:3px 8px;border-radius:50px;background:#e8ff3c;color:#1a1a1a;margin-top:8px';
          c.appendChild(badge);
        }
      });
    }

    // -----------------------------------------------------------------
    // Live price fetch. Whenever qty / sides change while a catalog product
    // is selected, hit /api/pricing for the real engine number instead of
    // the legacy hardcoded b2bPricing table.
    // -----------------------------------------------------------------
    // ── What is this quote actually FOR? ──────────────────────────────────
    //
    // Reported 2026-10-15 as "the price doesn't change based on the size of
    // the print". It did not. Measured on the live site, Gildan 64000, 25
    // pieces, DTF, by clicking through the presets and capturing every
    // request the page made:
    //
    //     placement      the engine says   the page showed
    //     Left Chest        $14.95            $14.95
    //     Full Front        $17.95            $14.95
    //     Oversized         $18.95            $14.95
    //     Full Back         $18.95            $14.95
    //
    // Every outgoing request was ?product_id=…&qty=25&sides=1&decoration_
    // method=dtf. No placements. The engine prices them correctly — the
    // surcharges are per piece and qty-banded (full front +$3 under 50, +$2
    // at 50+; oversized +$4 / +$3) — this page simply never asked.
    //
    // $100 light on 25 oversized pieces, and it is the number Pay & Order Now
    // runs on. liveUnitPrice() has sent embroidery_placements for the cart
    // rows all along, so the cart row and the headline could already disagree
    // on one screen; the table's own fallback copy says "Pricing on the right
    // is still accurate", pointing the customer at the wrong one.
    //
    // COLOUR, the same shape. /api/pricing's own header says colourways of
    // one style routinely differ at the supplier, and this page never sent
    // color_id either. Measured across the 40 Gildan 64000 colourways the
    // catalogue exposes: 39 price at $14.95 and Garnet at $22.95. A Garnet
    // order was quoted $8/piece under — $200 on 25 — and omitting the colour
    // is what let the engine pick one and answer color_assumed: true.
    //
    // One helper, because the three callers that were missing this are the
    // three that drifted from liveUnitPrice() by each writing their own URL.
    function spQuotePricingParams() {
      var placements = [];
      try { placements = Object.values(presetByLocation || {}).filter(Boolean); } catch (e) {}
      // spSingleColor() returns cid null until the customer actually picks a
      // colour — it refuses to stand in the first colourway, deliberately.
      // Null means "we do not know yet", and omitting the parameter is the
      // honest version of that: the engine answers color_assumed: true.
      var cid = null;
      try { cid = (spSingleColor() || {}).cid || null; } catch (e) {}
      var qs = '';
      if (placements.length) qs += '&embroidery_placements=' + encodeURIComponent(placements.join(','));
      if (cid) qs += '&color_id=' + encodeURIComponent(cid);
      return { placements: placements, colorId: cid, qs: qs };
    }

    var _livePriceAbort = null;
    function fetchLiveUnitPrice(cb) {
      if (!catalogPick || !catalogPick.product_id) { cb(null); return; }
      var qty = parseInt(document.getElementById('sizeTotal').textContent) || 0;
      if (qty < 1) { cb(null); return; }
      var sides = parseInt(document.getElementById('printCountInput').value) || 1;

      if (_livePriceAbort) _livePriceAbort.abort();
      _livePriceAbort = new AbortController();

      var url = PRICING_API_FOR_QUOTE +
        '?product_id=' + encodeURIComponent(catalogPick.product_id) +
        '&qty='   + qty +
        '&sides=' + sides +
        '&decoration_method=' + currentDecorationMethod() +
        spQuotePricingParams().qs;
      fetch(url, { signal: _livePriceAbort.signal })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(d) { cb(d && typeof d.unit_price === 'number' ? d.unit_price : null); })
        .catch(function() { cb(null); });
    }

    function prefillFromCatalog() {
      var params = new URLSearchParams(location.search);
      var productId = params.get('product');
      var colorId   = params.get('color');
      // ?qty=N from the catalog slider — pre-fills a size-S quantity so the
      // live-price strip matches what the customer saw on the catalog card.
      var qtyHint   = parseInt(params.get('qty') || '', 10);
      if (!productId) {
        // No catalog selection — surface the CTA so the customer is nudged
        // back to /catalog.html before they fill out the rest of the form.
        var empty = document.getElementById('catalogPickEmpty');
        if (empty) empty.style.display = 'flex';
        return Promise.resolve(false);
      }
      var empty = document.getElementById('catalogPickEmpty');
      if (empty) empty.style.display = 'none';

      return fetch(CATALOG_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(productId))
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(data) {
          if (!data || !data.products || !data.products.length) return false;
          return applyCatalogProduct(data.products[0], colorId, qtyHint, {});
        })
        .catch(function() { return false; });
    }

    // Shared "lock in a catalog product" path — used by the ?product=
    // deep link (prefillFromCatalog above) AND the Standard/Plus/Premium
    // tier cards (spRenderTierCards below). Sets catalogPick, paints the
    // "Your pick" card + real colour swatches, and wires live pricing.
    // opts.keepGrid: keep the legacy product-type grid visible so the
    // tier flow still lets the customer switch product types afterwards.
    function applyCatalogProduct(p, colorId, qtyHint, opts) {
      opts = opts || {};
      // Did the caller actually name a colour (?color= deep link), or are we
      // about to invent one? p.colors[0] is fine as preview art but must not
      // be committed to the hidden inputs as the customer's choice.
      var explicitColor = !!colorId && (p.colors || []).some(function(x) { return x.color_id === colorId; });
      var c = (p.colors || []).find(function(x) { return x.color_id === colorId; }) || p.colors[0];

          // Paint the "Your pick" card
          document.getElementById('catalogPickImg').src        = imgUrl((c && c.mockup_front_url) || p.hero_image_url);
          document.getElementById('catalogPickBrand').textContent = (p.brand || '').toUpperCase() + (p.style_number ? ' · ' + p.style_number : '');
          document.getElementById('catalogPickName').textContent  = p.name || '';
          var metaParts = [];
          if (explicitColor && c && c.color_name) metaParts.push(cleanColorName(c.color_name));
          if (p.weight_oz)       metaParts.push(p.weight_oz + ' oz');
          // Use the deduped colour count, not the raw color_count which may
          // double-count waist-size variants of the same colour.
          if (Array.isArray(p.colors)) {
            var uniqueColours = new Set(p.colors.map(function(x){ return cleanColorName(x.color_name); }));
            uniqueColours.delete('');
            if (uniqueColours.size) metaParts.push(uniqueColours.size + ' colour' + (uniqueColours.size > 1 ? 's' : '') + ' available');
          }
          document.getElementById('catalogPickMeta').textContent = metaParts.join(' · ');
          if (typeof p.price_from === 'number') {
            document.getElementById('catalogPickPrice').innerHTML =
              'Ordering 200+? As low as <strong>$' + p.price_from.toFixed(2) + '</strong>.';
          }

          // Hidden inputs that ride along on quote submit
          document.getElementById('catalogProductId').value     = p.product_id;
          document.getElementById('catalogColorId').value       = (explicitColor && c && c.color_id) || '';
          document.getElementById('catalogVariantBrand').value  = p.brand || '';
          document.getElementById('catalogVariantStyle').value  = p.style_number || '';
          document.getElementById('catalogVariantColor').value  = (explicitColor && c && c.color_name) || '';

          // Show the pick card, hide ALL the redundant fields. With a catalog
          // product locked in, Garment Source / Blank Brand / All-Canadian /
          // generic Color picker / legacy Product grid are all implied and
          // just create noise. We drive them programmatically from the pick.
          document.getElementById('catalogPick').style.display = 'flex';
          (opts.keepGrid
            ? ['blankBrandSection']
            : ['legacyProductGroup','blankBrandSection'])
            .forEach(function(id) { var el = document.getElementById(id); if (el) el.style.display = 'none'; });
          // Garment Source + Garment Color both live in form-group siblings —
          // walk the catalog-pick parent to find and hide them by label text.
          document.querySelectorAll('.form-group, .color-section').forEach(function(g) {
            var lbl = g.querySelector('label');
            var k = lbl ? (lbl.getAttribute('data-i18n')||'') : '';
            // Tier flow (keepGrid): the customer hasn't chosen a colour yet,
            // so keep the colour section visible — paintProductColors below
            // swaps its static swatches for this blank's real colours.
            if (k === 'quote.garmentsource') g.style.display = 'none';
            // Hide the colour picker only when the colour is already settled
            // (?color= deep link). With no explicit colour it MUST stay on
            // screen -- otherwise we've stopped choosing for the customer
            // and given them no way to choose for themselves.
            if (k === 'quote.garmentcolor' && !opts.keepGrid && explicitColor) g.style.display = 'none';
          });

          // Wire state so the rest of the form knows which garment we're on
          state.garment    = p.garment_type || 'tshirt';
          state.product    = p.name || (p.brand + ' ' + p.style_number);
          state.color      = (explicitColor && c && c.hex_code) || state.color;
          state.colorName  = explicitColor ? ((c && c.color_name) || '') : '';

          // Stash the pick globally so live price + color picker can read it.
          catalogPick = p;
          // Repaint the colour swatches with this product's actual colours
          // (replaces the static 10-colour grid).
          paintProductColors(p, explicitColor ? (c && c.color_id) : null);

          // Refresh dependent UI
          updateGarmentShape();
          var sumProd = document.getElementById('sumProduct'); if (sumProd) sumProd.textContent = state.product;
          var sumCol  = document.getElementById('sumColor');   if (sumCol)  sumCol.textContent  = state.colorName || ' - ';
          calculatePrice();
          renderBulkPricingTable();
          // If the catalog slider passed a qty, drop it into the size-M box
          // so the live-price strip shows the price they saw on the card.
          // The customer can adjust per-size on Step 2; this is just the
          // sensible default.
          if (qtyHint && qtyHint >= 1 && qtyHint <= 10000) {
            var mInput = document.querySelector('input[name="size_m"]');
            if (mInput) { mInput.value = qtyHint; if (typeof updateSizeTotal === 'function') updateSizeTotal(); }
          }
          // Fetch + paint the top-tier estimate so the live-price strip is
          // populated immediately even before the customer enters a qty.
          fetchAndRenderTopTierEstimate();
          // Surface a "Recommended for this garment" hint on the right
          // Print Method card. The recommendation comes from the same cost-
          // up model the pricing engine uses (embroidery for outerwear /
          // polos / hats / workwear; DTF for the rest).
          recommendDecorationMethod(p.garment_type);
          // Also hide the bottom-of-page legacy file-upload zone now that the
          // placement upload at the top covers it (was duplicated).
          var dz = document.getElementById('dropZoneWrapper');
          if (dz) dz.style.display = 'none';
          // Catalog product locked in → reveal the Step-1 size grid.
          refreshGlobalSizeSection();
          return true;
    }

    // =========================================================================
    // TIER BLANKS (2026-07-04) — Standard / Plus / Premium cards under the
    // legacy product-type grid. Picking a tier locks in the real catalog
    // blank behind it (via applyCatalogProduct), so colours, live pricing,
    // stock and Order & Pay Now all reuse the catalog-pick machinery — the
    // customer completes a full order without ever opening /catalog.
    // Mapping is CRM-managed (Settings → Pricing → Quote-page tier blanks)
    // and served by /api/pricing/tier-blanks.
    // =========================================================================
    var TIER_BLANKS_API = 'https://singhsprint-crm.vercel.app/api/pricing/tier-blanks';
    var tierBlanksByKey = null;   // { tshirt: [{tier, product_id, ...}], ... } | null while loading
    var tierPickApplied = null;   // product_id of the currently applied tier blank

    function spFetchTierBlanks() {
      if (tierBlanksByKey) return Promise.resolve(tierBlanksByKey);
      return fetch(TIER_BLANKS_API)
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(json) {
          var map = {};
          ((json && json.tiers) || []).forEach(function(t) {
            if (t.in_stock === false) return;      // never offer an out-of-stock blank
            (map[t.garment_key] = map[t.garment_key] || []).push(t);
          });
          var order = { standard: 0, plus: 1, premium: 2 };
          Object.keys(map).forEach(function(k) {
            map[k].sort(function(a, b) { return (order[a.tier] || 0) - (order[b.tier] || 0); });
          });
          tierBlanksByKey = map;
          return map;
        })
        .catch(function() { return null; });       // CRM down → legacy flow untouched
    }

    // ---- Cold-start warm-up (2026-09-08) ---------------------------------
    // /api/pricing/tier-blanks is parameterless and already carries a long
    // s-maxage, but caching cannot help the FIRST request after the Vercel
    // function has gone idle — that one pays the cold boot. Measured warm it
    // answers in ~1.3s; cold, the tier cards sat on "Loading tier pricing…"
    // for about ten seconds. That first request of a quiet period is exactly
    // the paid ad click.
    //
    // Firing it at idle on page load moves the boot into the window where the
    // visitor is reading the page and choosing a garment, instead of making
    // them watch a spinner afterwards. spFetchTierBlanks memoises, so the real
    // call later is a no-op, and it swallows its own errors — a failed warm-up
    // leaves the lazy path exactly as it was.
    (function warmTierBlanks() {
      var go = function () { try { spFetchTierBlanks(); } catch (e) { /* never break page load */ } };
      if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 2000 });
      else setTimeout(go, 600);
    })();

    function spTierT(key, fallback) {
      var v = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
      return v || fallback;
    }

    // ---- Rough quantity bands (2026-07-04) --------------------------------
    // Asked right after product type, BEFORE the tier cards, so every price
    // that follows is computed at the customer's real quantity. Bands mirror
    // the pricing engine's tiers; `qty` is the representative count used for
    // tier-card pricing and the cart-row prefill.
    // Last-resort bands, used only until the live price table lands. These are
    // a WRITTEN-DOWN COPY of the engine's breakpoints and they were wrong:
    // "100–249" and "250+" against an engine that breaks at 200. Someone
    // ordering 220 picked a chip labelled 100–249 quoting $11.95 while the
    // engine charges $9.95. The same literal had already drifted on the
    // homepage slider (fixed 2026-09-20 in the CRM) — third copy of one rule.
    //
    // spQtyBandsFor() below derives the real bands from /api/v1/price-table,
    // which the page already fetches and caches. This array only shows in the
    // gap before that resolves.
    //
    // 2026-10-17 — no "Under 5" band. The order minimum is five pieces (owner),
    // the checkout refuses less, and a chip offering a quantity the shop will
    // not sell was the one thing on this page still saying otherwise.
    var SP_QTY_BANDS_FALLBACK = [
      { id: 'b6',   label: '6–11',     qty: 6 },
      { id: 'b12',  label: '12–23',    qty: 12 },
      { id: 'b24',  label: '24–49',    qty: 24 },
      { id: 'b50',  label: '50–99',    qty: 50 },
      { id: 'b100', label: '100–149',  qty: 100 },
      { id: 'b150', label: '150–199',  qty: 150 },
      { id: 'b200', label: '200+',     qty: 200 },
    ];
    var SP_QTY_BANDS = SP_QTY_BANDS_FALLBACK.slice();

    // Build the chips from the engine's own tiers for THIS garment + method.
    // Each band is probed at its own minimum, which is exact: the per-unit
    // price is constant inside a band, so the minimum is as true as any other
    // quantity in it — and unlike the old mid-band probes (qty 120 for
    // "100–249") it cannot land in a different band than its label claims.
    function spQtyBandsFor(garmentKey, method) {
      var ladder = null;
      try { ladder = spLadderFor(garmentKey, method || (state && state.service) || 'dtf'); } catch (e) {}
      var tiers = ladder && ladder.tiers;
      if (!Array.isArray(tiers) || !tiers.length) return SP_QTY_BANDS_FALLBACK.slice();
      var asc = tiers.slice().filter(function (t) { return t && isFinite(t.min); })
                     .sort(function (a, b) { return a.min - b.min; });
      if (!asc.length) return SP_QTY_BANDS_FALLBACK.slice();
      var out = [];
      asc.forEach(function (t) {
        // The ladder starts where the shop does. A rung under the order
        // minimum (an engine config that still carries a 1-4 band) is not a
        // quantity this page offers.
        // Per method since 2026-12-07: 5 printed, 10 embroidered.
        var _emb = /embroid/i.test(String(method || (state && state.service) || '')) || /^(hat|cap)$/i.test(String(garmentKey || ''));
        // A rung that STRADDLES the minimum starts at the minimum: the engine
        // keeps its first row at 5 while the shop sells from 6 (2026-12-09),
        // so that row shows as 6-11 instead of vanishing.
        var _floor = _emb ? (window.SP_MIN_EMBROIDERED || 12) : spOrderMinimum();
        var open = (t.max == null || !isFinite(t.max));
        if (t.min < _floor && !open && t.max < _floor) return;
        var lo = Math.max(t.min, _floor);
        out.push({
          id:    'b' + lo,
          label: open ? (lo + '+') : (lo + '–' + t.max),
          qty:   lo,
        });
      });
      return out;
    }
    var spQtyBand = null;   // selected band object | null while unanswered
    // Discards an in-flight ladder response when a newer render has started
    // (switching tier or garment). Without it the older, slower answer lands
    // last and repaints the previous blank's prices.
    var spQtyPriceSeq = 0;

    function spQtyBandLabel(b) {
      return b.label;
    }
    // The one order minimum, read from the policy constant components.js
    // sets, never a literal here.
    function spOrderMinimum() {
      // The printed minimum per product (2026-12-07, components.js).
      return (typeof window.SP_MIN_PRINTED === 'number' && window.SP_MIN_PRINTED > 0) ? window.SP_MIN_PRINTED : 6;
    }

    // The selector doubles as a pricing ladder ("order more, pay less per
    // piece" SHOWN, not told): each numeric band is a card carrying the
    // live per-unit price of the garment's Standard blank at that qty,
    // plus savings vs. the smallest run. There is no under-minimum pill:
    // the smallest chip IS the order minimum.
    function spRenderQtyBands(garmentKey, productLabel, tiers) {
      var host = document.getElementById('qtyBandSection');
      if (!host) return;
      // Re-derive every render: the live table can land after the first paint,
      // and the ladder is per garment AND per method, both of which change.
      SP_QTY_BANDS = spQtyBandsFor(garmentKey, (state && state.service) || '');
      var std = null;
      (tiers || []).forEach(function (t) { if (t.tier === 'standard' || !std) std = std || t; });
      // 2026-09-20 — price the ladder against the blank the customer actually
      // PICKED, not always the Standard one.
      //
      // This block used to read std.product_id unconditionally. That was fine
      // while quantity was asked FIRST: no blank existed yet, so the cheapest
      // tier was a fair stand-in. With blanks chosen first, selecting
      // BELLA + CANVAS 3001 left these chips still quoting Gildan 64000 —
      // $9.95 at 200+ against the Bella's real $15.95 floor. The customer
      // picked one shirt and read another shirt's ladder.
      //
      // tierPickApplied holds the chosen product whether the pick converted or
      // is still held waiting for a band (see spApplyTierPick), so this covers
      // both. Falls back to the Standard blank before anything is chosen,
      // which is the honest representative at that point.
      var priced = null;
      if (tierPickApplied) {
        (tiers || []).forEach(function (t) { if (t.product_id === tierPickApplied) priced = t; });
      }
      if (!priced) priced = std;
      var html = '<label style="display:block">' + spTierT('quote.qty.h', 'How many do you need?') + '</label>' +
        '<div style="height:8px"></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;margin-bottom:10px">';
      SP_QTY_BANDS.forEach(function (b) {
        var on = spQtyBand && spQtyBand.id === b.id;
        // Pinned by VALUE, not by a literal id: band ids are derived from the
        // engine's minimums now, so a hardcoded 'b25' would quietly stop
        // matching the day a tier boundary moves.
        var popular = b.qty === 24;   // the 24-49 break
        html += '<button type="button" class="qty-band' + (popular ? ' qty-band--popular' : '') +
          (on ? ' is-selected' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-band="' + b.id + '">' +
          (popular ? '<span class="qty-band__badge">' + spTierT('quote.qty.popular', 'Most popular') + '</span>' : '') +
          '<div class="qty-band__label">' + b.label + (on ? ' ✓' : '') + '</div>' +
          '<div id="sp-qb-' + b.id + '" class="qty-band__price">…</div>' +
          '</button>';
      });
      html += '</div>';
      host.innerHTML = html;
      host.style.display = 'block';
      host.querySelectorAll('.qty-band').forEach(function (btn) {
        btn.addEventListener('click', function () {
          spSetQtyBandById(btn.getAttribute('data-band'), garmentKey, productLabel);
        });
      });
      // Fill the ladder: Standard-blank per-unit price at each band, then
      // savings vs. the 5–9 run once its baseline price is known. All
      // hits go through liveUnitPrice's cache — repeat renders are free.
      if (priced && priced.product_id) {
        var numeric = SP_QTY_BANDS.filter(function (b) { return b.qty; });
        // "Save X%" is measured against the cheapest real band, whichever it is.
        var baselineId = numeric.length ? numeric[0].id : null;
        var seq = ++spQtyPriceSeq;

        // 2026-09-20 — ONE request for the whole ladder, not one per band.
        //
        // This fired one price call per band: six or seven concurrent calls to
        // /api/pricing for six numbers. Measured in the browser on an uncached
        // garment, each took ~3.9s — because they were concurrent. Seven
        // simultaneous requests cold-start seven lambdas that then contend, so
        // the page was making itself slow. The same endpoint answers a single
        // request in ~0.65s.
        //
        // matrix=1 returns every band in one response, priced for THIS product
        // and (since the CRM fix that ships with this) for the chosen method.
        // Six chips, one round trip, ~4s -> ~0.65s.
        var qs = 'product_id=' + encodeURIComponent(priced.product_id) + '&matrix=1';
        var meth = String((state && state.service) || '').toLowerCase();
        if (meth) qs += '&decoration_method=' + encodeURIComponent(spEngineMeth(meth));

        fetch(PRICING_API_FOR_QUOTE + '?' + qs)
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            if (seq !== spQtyPriceSeq) return;          // a newer render won
            var rows = d && Array.isArray(d.bulk_matrix) ? d.bulk_matrix : null;
            if (!rows || !rows.length) return;          // leave the placeholders
            // Band -> price by matching the band's own minimum to the ladder
            // row that covers it. Matching on qty_min alone would break the
            // moment a band list and a ladder disagree, which is exactly the
            // drift this page has already had twice.
            var priceFor = function (qty) {
              var best = null;
              rows.forEach(function (r) {
                if (qty >= r.qty_min && (best === null || r.qty_min > best.qty_min)) best = r;
              });
              return best && typeof best.sides_1 === 'number' ? best.sides_1 : null;
            };
            var prices = {};
            numeric.forEach(function (b) { var v = priceFor(b.qty); if (v) prices[b.id] = v; });
            var base = baselineId ? prices[baselineId] : null;
            numeric.forEach(function (b) {
              var p = prices[b.id];
              var el = document.getElementById('sp-qb-' + b.id);
              if (!el || !p) return;
              var save = '';
              if (base && b.id !== baselineId) {
                var pct = Math.round((1 - p / base) * 100);
                if (pct >= 5) save = '<br><span style="color:#3b6d11;font-weight:600">' +
                  spTierT('quote.qty.save', 'Save') + ' ' + pct + '%</span>';
              }
              el.innerHTML = '<strong style="color:#1a1a1a">$' + p.toFixed(2) + '</strong>' +
                spTierT('quote.qty.each', '/ea') + save;
            });
          })
          .catch(function () { /* chips keep their placeholder */ });
      }
    }

    // ---- Bring-your-own garments (2026-07-04) -----------------------------
    // Entry lives on the Blank-quality step: no blank to sell, so the tier
    // section folds to "Your own garments" and the existing decoration-only
    // engine (method + placements + qty → per-piece price) takes over.
    var spByoActive = false;
    function spActivateByo() {
      if (spByoActive) return;
      spByoActive = true;
      // Seed the decoration-only qty with the chosen band BEFORE waking the
      // panel — selectGarmentSource fires its own refreshByoPrice, and
      // seeding afterwards races that fetch (stale total at the default 50).
      var bq = document.getElementById('byoQty');
      if (bq && spQtyBand && spQtyBand.qty) bq.value = spQtyBand.qty;
      var byoCard = document.querySelector('.svc-btn[data-value="BYOG"]');
      if (byoCard && typeof selectGarmentSource === 'function') selectGarmentSource(byoCard);
      if (typeof refreshByoPrice === 'function') refreshByoPrice();
      if (typeof window.spOnByoActivated === 'function') window.spOnByoActivated();
    }
    function spDeactivateByo() {
      if (!spByoActive) return;
      spByoActive = false;
      var weCard = document.querySelector('.svc-btn[data-value="We Supply"]');
      if (weCard && typeof selectGarmentSource === 'function') selectGarmentSource(weCard);
      if (typeof window.spOnByoDeactivated === 'function') window.spOnByoDeactivated();
    }

    function spSetQtyBandById(bandId, garmentKey, productLabel) {
      var band = null;
      for (var i = 0; i < SP_QTY_BANDS.length; i++) { if (SP_QTY_BANDS[i].id === bandId) { band = SP_QTY_BANDS[i]; break; } }
      // Saved drafts persist the band ID (spDraft → qtyBand). Band ids are now
      // derived from the engine's minimums, so an id saved under the old
      // hardcoded list can name a band that no longer exists — 'b250' is
      // exactly that, since the engine breaks at 200. Without this the draft
      // restored with NO quantity and said nothing about it.
      // Recover by the number in the id: land it in whichever band now covers
      // that quantity.
      if (!band && /^b\d+$/.test(String(bandId || ''))) {
        var q = parseInt(String(bandId).slice(1), 10);
        var numeric = SP_QTY_BANDS.filter(function (b) { return typeof b.qty === 'number' && b.qty > 0; })
                                  .sort(function (a, b) { return a.qty - b.qty; });
        for (var j = numeric.length - 1; j >= 0; j--) {
          if (q >= numeric[j].qty) { band = numeric[j]; break; }
        }
        if (!band && numeric.length) band = numeric[0];
      }
      // 2026-09-20 — the "Not sure yet" pill is gone (it produced qty:null,
      // which the cart prefill silently turned into 50). A draft saved before
      // that names band 'ns'. Leaving the quantity unanswered is the honest
      // restore: the chips stay on screen, unselected, and the reveal gate
      // keeps the downstream sections shut until a real band is picked.
      if (!band && String(bandId || '') === 'ns') return;
      // A draft or link saved when "Under 5" was still a band: the order
      // minimum is five now, so the smallest real band is the honest landing.
      if (!band && String(bandId || '') === 'u5') {
        var smallest = SP_QTY_BANDS.filter(function (b) { return typeof b.qty === 'number' && b.qty > 0; })
                                   .sort(function (a, b) { return a.qty - b.qty; })[0];
        if (smallest) band = smallest;
      }
      if (!band) return;
      spQtyBand = band;
      if (typeof spClearQtyBandWarn === 'function') spClearQtyBandWarn();
      // A blank chosen before the quantity was held back rather than converted
      // (see spApplyTierPick). The band now exists, so finish that pick — with
      // the real quantity instead of the 50 the prefill would have invented.
      if (spPendingTier) {
        var held = spPendingTier;
        spPendingTier = null;
        spApplyTierPick(held.productId, held.garmentKey || garmentKey);
        return;
      }
      // spRenderTierCards re-renders the chips too (it owns the tiers
      // payload the price ladder needs), then paints the tier cards.
      spRenderTierCards(garmentKey, productLabel);
      // The estimate follows the tier the moment it is picked (see fetchAndRenderTopTierEstimate).
      try {
        var sizesSoFar = parseInt(document.getElementById('sizeTotal').textContent, 10) || 0;
        if (!sizesSoFar && typeof fetchAndRenderTopTierEstimate === 'function') fetchAndRenderTopTierEstimate();
      } catch (e) { /* the strip is decoration; never block the pick */ }
      if (typeof window.spOnQtyBandPicked === 'function') window.spOnQtyBandPicked(band);
      try { if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate(); } catch (e) {}
    }

    // Render the tier cards for a garment key (or hide the section when the
    // key has no mapping — e.g. "Other"). Called from selectProduct().
    function spRenderTierCards(garmentKey, productLabel) {
      var host = document.getElementById('tierBlanksSection');
      var qtyHost = document.getElementById('qtyBandSection');
      if (!host) return;
      function hideBoth() {
        host.style.display = 'none'; host.innerHTML = '';
        if (qtyHost) { qtyHost.style.display = 'none'; qtyHost.innerHTML = ''; }
      }
      // "Other" cards carry data-garment="tshirt" as a pricing fallback but
      // must not offer t-shirt tiers.
      if (!garmentKey || productLabel === 'Other') { hideBoth(); return; }
      spFetchTierBlanks().then(function(map) {
        var tiers = map && map[garmentKey];
        if (!tiers || !tiers.length) { hideBoth(); return; }
        // 2026-09-20 — BLANKS FIRST. This used to render the quantity chips and
        // then bail (`if (!spQtyBand) return`) until a band was picked, so the
        // page asked "how many?" before it had shown a single garment. The
        // reasoning was that a band-specific price is honester than a floor —
        // true, but it bought that by hiding what the customer came to choose.
        //
        // The cards now paint straight away carrying their "From $X" floor, and
        // picking a band reprices them in place at that band's real quantity
        // (the liveUnitPrice pass at the bottom of this function). The floor is
        // labelled "From", so it never reads as the price they will pay.
        spRenderQtyBands(garmentKey, productLabel, tiers);
        var bandQty = spQtyBand ? spQtyBand.qty : null;   // no band yet → keep from-prices
        var tierNames = {
          standard: spTierT('quote.tiers.standard', 'Standard'),
          plus:     spTierT('quote.tiers.plus', 'Plus'),
          premium:  spTierT('quote.tiers.premium', 'Premium'),
        };
        var html = '<label style="display:block">' + spTierT('quote.tiers.h', 'Blank quality') + '</label>' +
          '<div style="height:8px"></div>';
        html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">';
        tiers.forEach(function(t) {
          var from = (typeof t.price_from === 'number') ? ('$' + t.price_from.toFixed(2)) : '';
          // Product photo — proxied through the CRM for S&S hotlink
          // protection, same as every other product image on the page.
          var heroSrc = t.hero_image_url ? imgUrl(t.hero_image_url) : '';
          var hero = heroSrc
            ? '<img class="tier-card__img" src="' + heroSrc + '" alt="" loading="lazy"' +
              ' onerror="this.style.display=\'none\'">'
            : '';
          // Selection is a CLASS, not an inline border/background. Inline
          // styles outrank the stylesheet, so while these were written inline
          // no :hover, :active or :focus-visible rule could ever apply — the
          // card had no interactive feedback of any kind.
          var picked = tierPickApplied === t.product_id;
          html += '<button type="button" class="tier-card' + (picked ? ' is-selected' : '') + '"' +
            ' aria-pressed="' + (picked ? 'true' : 'false') + '"' +
            ' data-tier-product="' + t.product_id + '">' +
            hero +
            '<div class="tier-card__tier">' + (tierNames[t.tier] || t.tier) + (picked ? ' ✓' : '') + '</div>' +
            '<div class="tier-card__style">' + (t.brand || '') + ' ' + (t.style_number || '') + '</div>' +
            '<div class="tier-card__name">' + (t.name || '') + '</div>' +
            '<div class="tier-card__tag">' + spTierT('quote.tiers.tag.' + t.tier, '') + '</div>' +
            '<div class="tier-card__price" id="sp-tierprice-' + t.product_id + '">' +
              // Filled below: this blank's price for five pieces (the minimum) until a
              // quantity is picked, then that quantity's price. It used to print
              // "From $9.95/unit", the 200+ price, on a card for a 5-piece minimum.
              '<span style="color:#999">\u2026</span>' +
            '</div>' +
            (t.color_count ? '<div class="tier-card__colours">' + t.color_count + ' ' + spTierT('quote.tiers.colors', 'colours') + '</div>' : '') +
            '</button>';
        });
        html += '</div>';
        // Quiet BYO entry — discoverable one line below the tiers without
        // competing with blank sales (decoration-only, quote-request path).
        html += '<button type="button" id="spByoLink" style="background:none;border:none;padding:10px 0 0;' +
          'font-size:.85rem;color:#555;text-decoration:underline;text-underline-offset:2px;cursor:pointer;text-align:left">' +
          spTierT('quote.byo.link', 'Bringing your own garments? Decoration-only pricing →') + '</button>';
        host.innerHTML = html;
        host.style.display = 'block';
        host.querySelectorAll('.tier-card').forEach(function(btn) {
          btn.addEventListener('click', function() {
            spApplyTierPick(btn.getAttribute('data-tier-product'), garmentKey);
          });
        });
        var byoLink = host.querySelector('#spByoLink');
        if (byoLink) byoLink.addEventListener('click', spActivateByo);
        // Sections just changed visibility — let the reveal layer re-gate
        // downstream sections now that the tier question is on screen.
        if (typeof window.spOnTierCardsPainted === 'function') window.spOnTierCardsPainted();
        // Reprice each card at the chosen band's representative qty — the
        // cached engine price the customer will actually pay at that tier,
        // not the 200-unit "from" floor. Before a band is picked, the
        // from-price stands.
        if (bandQty) {
          tiers.forEach(function(t) {
            liveUnitPrice(t.product_id, bandQty, 1, [], function (p) {
              var el = document.getElementById('sp-tierprice-' + t.product_id);
              if (el && typeof p === 'number' && p > 0) {
                el.innerHTML = '<strong>$' + p.toFixed(2) + '</strong>' + spTierT('quote.tiers.perunit', '/unit') +
                  ' <span style="color:#999">· ' + spQtyBandLabel(spQtyBand) + ' ' + spTierT('quote.qty.pcs', 'pcs') + '</span>';
              }
            });
          });
        } else {
          tiers.forEach(function(t) {
            liveUnitPrice(t.product_id, spOrderMinimum(), 1, [], function (p) {
              var el = document.getElementById('sp-tierprice-' + t.product_id);
              if (el && typeof p === 'number' && p > 0 && !spQtyBand) {
                el.innerHTML = '<strong>' + String(spTierT('quote.tiers.fivefor', '6 for')).replace(/^\d+/, String(spOrderMinimum())) + ' $' + p.toFixed(2) + '</strong> ' + spTierT('quote.tiers.each', 'each');
              }
            });
          });
        }
      });
    }

    // A tier pick that is waiting on a quantity band. See spApplyTierPick.
    var spPendingTier = null;

    function spApplyTierPick(productId, garmentKey) {
      // 2026-09-20 — blanks are chosen BEFORE quantity now, and converting to
      // a cart row here would end the guided flow on the spot: this function
      // writes to SinghsCart (which flips the page into cart mode) and then
      // calls spOnTierApplied(), which HIDES qtyBandSection outright and nulls
      // spQtyBand. The customer picked a shirt and the quantity question
      // vanished — with qty silently defaulted to 50 by the prefill below,
      // because that prefill was written when the band was always already
      // answered.
      //
      // So hold the pick: mark the card selected, remember it, and walk them
      // to the quantity question. spSetQtyBandById applies it for real once a
      // band exists. Nothing is written to the cart until then.
      if (!spQtyBand) {
        tierPickApplied = productId;
        spPendingTier = { productId: productId, garmentKey: garmentKey };
        try { spRenderTierCards(garmentKey, (typeof state !== 'undefined' && state.product) || ''); } catch (e) {}
        setTimeout(function () {
          var qtyHost = document.getElementById('qtyBandSection');
          if (qtyHost && qtyHost.scrollIntoView) {
            try { qtyHost.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
          }
        }, 120);
        return;
      }
      spPendingTier = null;
      fetch(CATALOG_API_FOR_QUOTE + '?product_id=' + encodeURIComponent(productId))
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(data) {
          if (!data || !data.products || !data.products.length) return;
          spDeactivateByo();   // picking a real blank exits BYO mode
          var p = data.products[0];
          // Preview art only -- see color_id / color_name below. A tier pick
          // is a choice of BLANK, not of colour, so committing the first
          // colour in the catalog response is how a phantom garment colour
          // ended up on quotes nobody had chosen. The row's swatch strip
          // asks for the real answer.
          var c = (p.colors || [])[0] || {};
          // A tier pick lands as a CART ROW — the exact same card the
          // catalog flow produces, with its inline Customize / editable
          // qty / swatch strip / Remove already wired. One pattern
          // everywhere; cart mode owns the page from here.
          // (Item shape mirrors catalog.js's SinghsCart.add payload.
          // sides:1 lets the read() migration derive a garment-aware
          // default placement — cap-front for hats, center-chest for tees.)
          var item = {
            product_id:      p.product_id,
            color_id:        null,
            color_name:      '',
            brand:           p.brand || '',
            style_number:    p.style_number || '',
            name:            p.name || '',
            garment_type:    p.garment_type || garmentKey || null,
            hero_url:        p.hero_image_url || (c && c.mockup_front_url) || '',
            // Prefill with the chosen quantity band's representative count
            // so the row (and its subtotal) opens at THEIR order size.
            qty:             (spQtyBand && spQtyBand.qty) || 50,
            sides:           1,
            sizes:           {},
            decoration_type: EMBROIDERY_ONLY_GARMENTS[p.garment_type || garmentKey] ? 'embroidery' : 'dtg',
          };
          var cart = SinghsCart.read();
          var dup = null;
          for (var i = 0; i < cart.items.length; i++) {
            if (cart.items[i].product_id === item.product_id && cart.items[i].color_id === item.color_id) { dup = cart.items[i]; break; }
          }
          if (!dup) { cart.items.push(item); }
          SinghsCart.write(cart);   // renders the cart row + flips to cart mode
          tierPickApplied = null;   // no single-flow tier state in cart mode
          // Hand off to the UX layer to fold the guided-reveal scaffolding
          // away (cart mode has its own self-contained per-row UI).
          if (typeof spOnTierApplied === 'function') spOnTierApplied();
        });
    }

    // Scroll to + briefly highlight the artwork upload block after a tier
    // pick, so "what next?" is obvious: add your design, watch it land on
    // the live mockup. No-op if the block isn't on the page.
    function spNudgeCustomizer() {
      var target = document.getElementById('placementUploadList');
      if (!target) return;
      try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      var prevTransition = target.style.transition;
      var prevShadow = target.style.boxShadow;
      var prevRadius = target.style.borderRadius;
      target.style.transition = 'box-shadow .4s ease';
      target.style.borderRadius = '14px';
      target.style.boxShadow = '0 0 0 3px #e8ff3c';
      setTimeout(function() {
        target.style.boxShadow = prevShadow || '';
        setTimeout(function() {
          target.style.transition = prevTransition || '';
          target.style.borderRadius = prevRadius || '';
        }, 450);
      }, 1400);
    }

    // Undo a tier pick when the customer switches product type: drop the
    // catalog lock and restore the legacy sections applyCatalogProduct hid.
    function spClearTierPick() {
      if (!tierPickApplied) return;
      tierPickApplied = null;
      catalogPick = null;
      var pickCard = document.getElementById('catalogPick');
      if (pickCard) pickCard.style.display = 'none';
      ['blankBrandSection'].forEach(function(id) {
        var el = document.getElementById(id); if (el) el.style.display = '';
      });
      document.querySelectorAll('.form-group, .color-section').forEach(function(g) {
        var lbl = g.querySelector('label');
        var k = lbl ? (lbl.getAttribute('data-i18n') || '') : '';
        if (k === 'quote.garmentsource' || k === 'quote.garmentcolor') g.style.display = '';
      });
      var hidden = ['catalogProductId', 'catalogColorId', 'catalogVariantBrand', 'catalogVariantStyle', 'catalogVariantColor'];
      hidden.forEach(function(id) { var el = document.getElementById(id); if (el) el.value = ''; });
      // Restore the generic colour swatches the tier pick replaced, and
      // re-sync the colour label/state to the restored selection (else the
      // label keeps showing the tier product's colour, e.g. "Aqua").
      var grid = document.querySelector('.color-grid');
      if (grid && window.__spOrigColorGrid) {
        grid.innerHTML = window.__spOrigColorGrid;
        var selSw = grid.querySelector('.color-swatch.selected') || grid.querySelector('.color-swatch');
        if (selSw && typeof selectColor === 'function') selectColor(selSw);
      }
      calculatePrice();
    }

    // Init
    window.addEventListener('load', function() {
      // Lazy-load fabric.js now that the page has painted — it was previously
      // a render-blocking <head> script (~300KB). initFabricCanvas() below
      // polls every 200ms until `fabric` is defined, and addDesignToCanvas()
      // polls for `canvas`, so the late arrival is transparent to all flows.
      (function loadFabric(){
        if (window.fabric) return;
        var s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js';
        s.async = true;
        document.head.appendChild(s);
      })();
      updateGarmentShape();           // show the right SVG silhouette + colour it
      updatePlacementRestrictions();
      updatePricingTabs();
      initFabricCanvas();
      calculatePrice();
      renderBulkPricingTable();
      renderPlacementUploads();       // build the per-placement upload list (1 entry per selected placement)
      // If items were added via the catalog cart, render the multi-item
      // list. Otherwise fall back to the single-product ?product= flow.
      if (SinghsCart.count() > 0) {
        renderCartList();
      } else {
        prefillFromCatalog();         // single-product mode — paint the card from URL
      }
      // Warm the tier-blank mapping so the cards paint instantly on the
      // first product-type click (payload is tiny and edge-cached).
      if (typeof spFetchTierBlanks === 'function') spFetchTierBlanks();
    });

    // On submit: (1) stash hidden inputs for the Web3Forms email + (2)
    // fire-and-forget POST to the CRM's /api/inbound so the rep sees
    // the request in /dashboard/inbox/requests with structured cart items
    // they can convert to a draft order in one click. We do BOTH so the
    // email backup keeps working even if the CRM is down at submit time.
    var INBOUND_API        = 'https://singhsprint-crm.vercel.app/api/inbound';
    var INBOUND_UPLOAD_API = 'https://singhsprint-crm.vercel.app/api/inbound/upload';

    // Hard cap matches /api/inbound/upload — keep them in sync. We
    // surface a friendly error on oversize *before* hitting the network.
    var UPLOAD_MAX_BYTES = 15 * 1024 * 1024; // 15 MB

    // Tamarah's bug (May 2026): she uploaded a logo, the form
    // submitted, but the inbound_requests row landed with
    // design_url=null / design_bytes=0. Root cause was three-fold:
    //   (a) uploadDesignFile() swallowed errors silently and the
    //       form submit handler was fire-and-forget — so a slow or
    //       failing upload got cancelled the moment Web3Forms's
    //       native POST navigated away.
    //   (b) Customer got no UI feedback that an upload was in flight,
    //       and no error if it failed.
    //   (c) On size / network errors we returned null and the row
    //       got 'mockup_status=skipped' with no hint to the rep that
    //       a file was attempted.
    //
    // Fix: this function now throws on real failures (so the submit
    // handler can show an error); the submit handler preventDefaults
    // the form, awaits the upload, then programmatically submits.
    function uploadDesignFile(file) {
      if (!file) return Promise.resolve(null);
      if (file.size && file.size > UPLOAD_MAX_BYTES) {
        var mb = (file.size / 1024 / 1024).toFixed(1);
        return Promise.reject(new Error(
          'Your design file is ' + mb + ' MB - our upload limit is 15 MB. ' +
          'Please compress or email it to sales@singhsprint.com.'
        ));
      }
      // Bytes go DIRECT to storage via a signed upload URL. The relay at
      // INBOUND_UPLOAD_API is a Vercel serverless function, and Vercel caps
      // serverless request bodies at 4.5 MB — measured on production
      // 2026-08-01: 4 MB → 201, 5 MB → refused at the edge before the
      // function ran. This file promised 15 MB, so anything between the two
      // failed with a generic error. The server still mints the path and
      // enforces MIME, size and per-IP limits; only the payload skips it.
      //
      // 2026-11-18: through SP_UPLOADS (components.js) when it is there. It
      // hashes the file and sends this browser's id, so the same file is
      // stored ONCE however many times it is previewed and submitted (each
      // re-upload used to leave the earlier copy in the OS's "Unfinished
      // uploads"), and the OS can link this browser's uploads to its request.
      if (window.SP_UPLOADS && typeof window.SP_UPLOADS.upload === 'function') {
        return window.SP_UPLOADS.upload(file, { page: 'quote' })
          .catch(function(){ return uploadDesignFileViaRelay(file); });
      }
      return fetch('https://singhsprint-crm.vercel.app/api/inbound/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name || 'design',
          mime: file.type || 'application/octet-stream',
          bytes: file.size,
        }),
      })
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(d){
          if (!d || !d.upload_url) throw new Error('no-signed-url');
          return fetch(d.upload_url, {
            method: 'PUT',
            headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' },
            body: file,
          }).then(function(put){
            if (!put.ok) throw new Error('storage PUT ' + put.status);
            // Sign AFTER the PUT — the upload URL is minted before the object
            // exists, so Supabase returns no read URL with it.
            return fetch('https://singhsprint-crm.vercel.app/api/inbound/upload-url/sign', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ path: d.path }),
            })
              .then(function(sr){ return sr.ok ? sr.json() : null; })
              .then(function(sj){
                return { path: d.path, signed_url: (sj && sj.signed_url) || '', mime: d.mime, bytes: file.size };
              });
          });
        })
        .catch(function(){ return uploadDesignFileViaRelay(file); });
    }

    // Legacy multipart relay. Still correct under ~4.5 MB, which is exactly
    // the range it can serve, so this is a genuine fallback rather than a
    // retry that is certain to fail.
    function uploadDesignFileViaRelay(file) {
      var fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'design');
      return fetch(INBOUND_UPLOAD_API, { method: 'POST', body: fd })
        .then(function(res){
          if (!res.ok) {
            return res.text().then(function(t){
              console.warn('[design upload] HTTP ' + res.status + ':', t);
              throw new Error('Upload failed (' + res.status + '). Try again or email your design to sales@singhsprint.com.');
            });
          }
          return res.json();
        });
    }

    // Tiny overlay shown while the design upload + structured POST run.
    // Built lazily so we don't add DOM weight on pages where the customer
    // never submits.
    function spShowUploadOverlay(label) {
      var existing = document.getElementById('spUploadOverlay');
      if (existing) {
        var l = existing.querySelector('.sp-upload-overlay__label');
        if (l && label) l.textContent = label;
        existing.style.display = 'flex';
        return existing;
      }
      var el = document.createElement('div');
      el.id = 'spUploadOverlay';
      el.style.cssText = [
        'position:fixed','inset:0','background:rgba(26,26,26,0.78)',
        'z-index:9999','display:flex','align-items:center','justify-content:center',
        'font-family:inherit'
      ].join(';');
      el.innerHTML =
        '<div style="background:#1a1a1a;border:1px solid #333;border-radius:16px;padding:28px 32px;text-align:center;max-width:380px;width:90%;">' +
          '<div style="width:48px;height:48px;border:3px solid #333;border-top-color:#e8ff3c;border-radius:50%;margin:0 auto 16px;animation:spSpin 0.9s linear infinite"></div>' +
          '<div class="sp-upload-overlay__label" style="color:#fff;font-weight:600;font-size:0.95rem;line-height:1.4">' + (label || 'Uploading your design…') + '</div>' +
          '<div style="color:#888;font-size:0.78rem;margin-top:8px">This usually takes a few seconds.</div>' +
        '</div>' +
        '<style>@keyframes spSpin{to{transform:rotate(360deg)}}</style>';
      document.body.appendChild(el);
      return el;
    }
    function spHideUploadOverlay() {
      var el = document.getElementById('spUploadOverlay');
      if (el) el.style.display = 'none';
    }
    function spShowUploadError(message) {
      var existing = document.getElementById('spUploadOverlay');
      if (!existing) existing = spShowUploadOverlay('');
      existing.innerHTML =
        '<div style="background:#1a1a1a;border:1px solid #4a1f1f;border-radius:16px;padding:28px 32px;max-width:420px;width:90%;text-align:center">' +
          '<div style="font-size:32px;margin-bottom:8px">⚠️</div>' +
          '<div style="color:#fff;font-weight:700;font-size:1rem;margin-bottom:8px">Upload didn’t go through</div>' +
          '<div style="color:#ddd;font-size:0.86rem;line-height:1.5;margin-bottom:18px">' + message + '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center">' +
            '<button type="button" id="spUploadRetry" style="background:#e8ff3c;color:#1a1a1a;border:none;border-radius:50px;padding:10px 18px;font-weight:700;cursor:pointer">Try again</button>' +
            '<button type="button" id="spUploadSkip"  style="background:transparent;color:#bbb;border:1px solid #444;border-radius:50px;padding:10px 18px;font-weight:600;cursor:pointer">Send without design</button>' +
          '</div>' +
        '</div>';
    }

    document.addEventListener('DOMContentLoaded', function() {
      var form = document.getElementById('quoteForm');
      if (!form) return;

      // Flag: once we've finished the async upload + structured POST,
      // we set this and call form.submit() to let Web3Forms's native
      // multipart POST take over. The handler bails on the second pass.
      form.dataset.spUploadCleared = '0';

      // Boot-time pass for the 5-piece quote minimum — a returning visitor
      // can land with a 1-4 piece cart already in sessionStorage, so the
      // quote CTA must be gated before they touch anything.
      if (typeof spRefreshQuoteGate === 'function') spRefreshQuoteGate();

      form.addEventListener('submit', function(e) {
        if (form.dataset.spUploadCleared === '1') {
          // Second pass — let the native submit through to Web3Forms.
          return;
        }

        // Was SinghsCart.read().items — which is empty in the legacy /
        // single-product / restored-draft flow, so those submissions
        // POSTed cart_items: [] alongside a real price. (2026-08-11)
        var items = spBuildQuoteCartItems();

        // 2026-11-18: one id per press of Submit, so the OS can group what it
        // hears about this attempt, and a report of anything that stops the
        // request reaching the OS (inbound_submit_failures). Until now a
        // failed POST, a timeout or the Web3Forms fallback left no trace.
        var spAttemptId = (window.SP_UPLOADS && window.SP_UPLOADS.newAttemptId) ? window.SP_UPLOADS.newAttemptId() : null;
        var spLastPayload = null;
        function spFail(kind, extra) {
          try {
            if (!window.SP_UPLOADS || !window.SP_UPLOADS.reportFailure) return;
            var fd0 = new FormData(form);
            var d = {
              attempt_id: spAttemptId, form: 'quote',
              contact_name: fd0.get('name') || null, email: fd0.get('email') || null, phone: fd0.get('phone') || null,
              payload: spLastPayload || { kind: 'quote', cart_items: items, notes: fd0.get('details') || null }
            };
            if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) d[k] = extra[k];
            window.SP_UPLOADS.reportFailure(kind, d);
          } catch (e) {}
        }

        // 2026-11-18: every design the customer ALREADY stored, not just the
        // File objects still in memory: art attached in the catalog modal or a
        // previous visit lives on the cart line (placement_designs /
        // design_path), and the single-product customizer keeps its upload in
        // window.__spSingleDesign. They used to ride only inside cart_items,
        // where the OS ignored them whenever designs[] had anything in it.
        function spExistingDesigns() {
          var out = [];
          try {
            var cartItemsNow = (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) ? SinghsCart.read().items : [];
            cartItemsNow.forEach(function (it, idx) {
              if (!it) return;
              var pd = it.placement_designs || {};
              var pls = Array.isArray(it.placements) ? it.placements : [];
              Object.keys(pd).forEach(function (pl) {
                var v = pd[pl];
                if (v && v.path) out.push({ placement: pl, cart_item_index: idx, path: v.path, signed_url: v.signed_url || v.url || null, mime: v.mime || null, bytes: v.bytes || null });
              });
              if (it.design_path && !out.some(function (o) { return o.path === it.design_path && o.cart_item_index === idx; })) {
                out.push({ placement: pls[0] || null, cart_item_index: idx, path: it.design_path, signed_url: it.design_url || null, mime: null, bytes: null });
              }
            });
            var sd = window.__spSingleDesign;
            if (!cartItemsNow.length && sd && sd.path) {
              var firstPl = null;
              try { firstPl = Object.values(presetByLocation || {}).filter(Boolean)[0] || null; } catch (e) {}
              out.push({ placement: firstPl, cart_item_index: null, path: sd.path, signed_url: sd.signed_url || null, mime: null, bytes: null });
            }
          } catch (e) { /* never block submit on this */ }
          return out;
        }

        // 1) Hidden fields for the Web3Forms email backup
        if (items.length > 0 && !form.querySelector('input[name="cart_items_json"]')) {
          var hidden = document.createElement('input');
          hidden.type = 'hidden';
          hidden.name = 'cart_items_json';
          hidden.value = JSON.stringify(items);
          form.appendChild(hidden);
          var summary = items.map(function(it, i) {
            var placementLabels = Array.isArray(it.placements) && it.placements.length
              ? it.placements.map(function(p){ return (placementPresets[p] && placementPresets[p].label) || p; }).join(', ')
              : ((it.sides||1) + ' side' + ((it.sides||1)>1?'s':''));
            return (i+1) + '. ' + (it.brand||'') + ' ' + (it.style_number||'') + ' - ' +
                   (it.name||'') + ' (' + (it.color_name||'').replace(/_\d+$/,'') + ') × ' +
                   (it.qty||'?') + ' units, placements: ' + placementLabels;
          }).join('\n');
          var summaryHidden = document.createElement('input');
          summaryHidden.type = 'hidden';
          summaryHidden.name = 'cart_summary';
          summaryHidden.value = summary;
          form.appendChild(summaryHidden);
        }

        // 1b) Collect EVERY design file the customer attached, keyed by
        // the placement preset it's tagged to. Per-placement and
        // per-cart-item file inputs are re-rendered (innerHTML = …)
        // every time placements or cart items change — including
        // immediately after `onchange` fires via attachPlacementFile()
        // / cartAttachItemFile(). That wipes `.files` on the DOM
        // <input>, so by submit time the form's file inputs are
        // empty even though the customer DID attach artwork. The real
        // File objects live in:
        //
        //   placementFiles[presetId]              — single-product flow
        //   cartItemFiles[idx + '_' + presetId]   — catalog cart flow
        // (Legacy #designFile path removed 2026-05-24; the fallback at
        //  the bottom of this block still scans all visible file inputs
        //  defensively in case some future widget gets re-introduced.)
        //
        // We upload one file per placement (Phase A of per-side mockups),
        // so each placement lands in its own inbound_request_mockups row
        // on the CRM. The 30-min cron then generates them independently;
        // a Gemini hiccup on the back print no longer kills the front.
        // 2026-05-24 — cart_item_index added so per-item uploads from
        // the catalog cart flow ("Bella Aqua: Left Chest design A",
        // "Bella Black: Left Chest design B") are preserved through
        // upload + inbound and the CRM's mockup orchestrator can
        // generate a separate mockup per item.
        //
        // Index semantics:
        //   - cartItemFiles keys carry "<itemIdx>_<presetId>" — pull
        //     itemIdx out and stamp it on the entry.
        //   - placementFiles (single-product / non-cart flow) doesn't
        //     have an item index; leave it null so the CRM fans out
        //     to all cart items carrying that placement (or anchors
        //     to item 0 when there are none).
        var pendingFiles = [];   // [{ placement, cart_item_index, file }]
        try {
          if (typeof placementFiles === 'object' && placementFiles) {
            // Same stale-entry filter as spCollectPendingFiles: only submit
            // files for placements that are still selected. (2026-06-11)
            var activePresetsNow = (typeof presetByLocation === 'object' && presetByLocation) ? Object.values(presetByLocation) : [];
            Object.keys(placementFiles).forEach(function(presetId){
              if (activePresetsNow.length && activePresetsNow.indexOf(presetId) === -1) return;
              var f = placementFiles[presetId];
              if (f instanceof File) pendingFiles.push({
                placement: presetId,
                cart_item_index: null,   // global/single-product upload
                file: f
              });
            });
          }
          if (typeof cartItemFiles === 'object' && cartItemFiles) {
            Object.keys(cartItemFiles).forEach(function(key){
              var f = cartItemFiles[key];
              if (!(f instanceof File)) return;
              // key format: "<itemIdx>_<presetId>". presetIds never
              // contain underscores (see placementPresets); split on
              // the first '_' to recover both halves.
              var split = key.indexOf('_');
              var idxStr = split > -1 ? key.slice(0, split) : '';
              var idxNum = parseInt(idxStr, 10);
              var placement = split > -1 ? key.slice(split + 1) : null;
              pendingFiles.push({
                placement: placement,
                cart_item_index: Number.isFinite(idxNum) ? idxNum : null,
                file: f
              });
            });
          }
          // Legacy single-input fallback. Tag it as the first selected
          // placement (or null) so the CRM still attributes it sensibly.
          if (pendingFiles.length === 0) {
            var fileInputs = form.querySelectorAll('input[type="file"]');
            for (var i = 0; i < fileInputs.length; i++) {
              if (fileInputs[i].files && fileInputs[i].files[0]) {
                pendingFiles.push({
                  placement: (Object.values(presetByLocation || {})[0]) || null,
                  cart_item_index: null,
                  file: fileInputs[i].files[0],
                });
                break;
              }
            }
          }
        } catch (e) { /* file collection should never break submit */ }

        // Block the native submit; we'll re-submit after upload + POST.
        e.preventDefault();
        // One request per send. The overlay stops a second tap, but not Enter
        // pressed twice in a field: that sent the same request two times.
        if (form.dataset.spSending === '1') return;
        form.dataset.spSending = '1';
        setTimeout(function () { form.dataset.spSending = '0'; }, 60000);
        var fileCount = pendingFiles.length;
        spShowUploadOverlay(
          fileCount === 0 ? 'Sending your request…' :
          fileCount === 1 ? 'Uploading your design…' :
          ('Uploading ' + fileCount + ' designs…')
        );

        function finishAndSubmit(reason) {
          // The request did not reach the OS; the Web3Forms email backup is all
          // that is left. Say so before the page navigates away.
          spFail('web3forms_fallback', { error: reason || null });
          form.dataset.spUploadCleared = '1';
          spHideUploadOverlay();
          // form.submit() doesn't trigger 'submit' handlers, so our
          // bail-out flag is belt-and-suspenders.
          form.submit();
        }

        // Safety timeout: if upload + POST takes longer than the
        // bailout window, give up on the bonus path and submit anyway
        // — the Web3Forms email backup carries the attachment so the
        // rep still gets the design. We grow the budget with the file
        // count because each upload is a separate round trip.
        //
        // 2026-08-10 — this was 8s + 4s per extra file, and it was too tight
        // to be a safety net. Measured against a real abandoned submission:
        // two files finished 80 SECONDS apart, against a 12s budget. The
        // bailout fires, form.submit() navigates the page to Web3Forms, and
        // every upload still in flight dies with the page — so the "backup"
        // that was supposed to carry the design instead destroyed the
        // submission. No request, no lead, no fallback email; the customer
        // phoned the next day to ask what happened.
        //
        // A phone on LTE pushing a few MB through a signed PUT routinely
        // needs 20-40s. The timer exists to rescue a genuinely hung request,
        // not to race an upload that is working, so the budget is now sized
        // for the slow-but-fine case: 45s base + 20s per extra file. Nothing
        // is shown to the customer during this — the overlay says "Sending
        // your request…" and the happy path still completes in a second or
        // two, so the only behaviour that changes is how long we wait before
        // giving up on someone whose connection is merely slow.
        var bailoutMs = 45000 + Math.max(0, fileCount - 1) * 20000;
        var bailoutTimer = setTimeout(function(){
          if (form.dataset.spUploadCleared === '1') return;
          console.warn('[quote submit] upload took >' + bailoutMs + 'ms - falling back to email backup');
          spFail('timeout', { error: 'no answer after ' + Math.round(bailoutMs / 1000) + 's (' + fileCount + ' file' + (fileCount === 1 ? '' : 's') + ')' });
          finishAndSubmit('timeout');
        }, bailoutMs);

        function doStructuredPostThenSubmit(uploaded) {
        try {
          var fd = new FormData(form);
          var sizeBreakdown = {};
          ['size_xs','size_s','size_m','size_l','size_xl','size_2xl','size_3xl','size_4xl','size_5xl'].forEach(function(k){
            var label = k.replace('size_','').toUpperCase();
            sizeBreakdown[label] = parseInt(fd.get(k) || '0', 10) || 0;
          });
          var sur = (typeof computeSizeSurcharge === 'function') ? computeSizeSurcharge() : { surchargeTotal: 0 };
          var totalQty = parseInt((fd.get('total_quantity') || '0'), 10) || 0;
          // The cart knows its own count; the hidden size-grid total does not
          // see a BYO line (no sizes) and read 0 for 30 hoodies.
          if (typeof spLiveTotalQty === 'function' && typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
            totalQty = spLiveTotalQty() || totalQty;
          }
          var liveTotalEl = document.getElementById('livePriceTotal');
          var estimatedTotal = 0;
          if (liveTotalEl) {
            var m = (liveTotalEl.textContent || '').match(/[0-9]+\.?[0-9]*/);
            if (m) estimatedTotal = parseFloat(m[0]) || 0;
          }
          // Customer-supplied garments: the old "garment source" card, OR a
          // cart made only of BYO lines (the line builder, 2026-09-08). The
          // builder never touches the card, so until 2026-10-27 a cart of
          // the customer's own hoodies arrived as we_supply with qty 0 —
          // measured on the live page: total_qty read the empty size grid.
          var cartItemsForFacts = (typeof SinghsCart !== 'undefined') ? SinghsCart.read().items : [];
          var cartAllByo = cartItemsForFacts.length > 0 && cartItemsForFacts.every(function (it) { return it && it.is_byo; });
          var isBYO = (fd.get('garment_source') || '') === 'BYOG' || cartAllByo;
          // Promo slug — set when the visitor arrived from the homepage
          // offer popup (/quote?promo=…). Pull from URL first, fall back to
          // the hidden input the page already stamps on DOMContentLoaded.
          var promoSlug = null;
          try {
            promoSlug = new URLSearchParams(window.location.search).get('promo')
                     || (fd.get('promo_slug') || null);
          } catch (e) {}

          var payload = {
            kind:            isBYO ? 'byo' : 'quote',
            contact_name:    fd.get('name') || null,
            email:           fd.get('email') || null,
            phone:           fd.get('phone') || null,
            company:         fd.get('company') || fd.get('organization') || null,
            service:         (fd.get('service') || '').toLowerCase() || null,
            garment_source:  isBYO ? 'byo' : 'we_supply',
            timeline:        fd.get('timeline') || null,
            total_qty:       totalQty,
            num_sides:       parseInt(fd.get('print_sides') || '1', 10) || 1,
            estimated_total: estimatedTotal,
            // The customer's note, plus what they are sending us, spelled out
            // for the rep (spByoNotesSummary): a box is arriving and this is
            // what is in it.
            notes:           ((fd.get('details') || '') + (typeof spByoNotesSummary === 'function' ? spByoNotesSummary() : '')).trim() || null,
            cart_items:      items,
            size_breakdown:  sizeBreakdown,
            // Customer-uploaded designs — one entry per placement the
            // customer attached artwork to. The CRM inserts one
            // inbound_request_mockups row per entry, and the 30-min
            // sweep generates each side independently so a failure
            // on one print can't kill the others.
            //
            // The legacy single-design fields stay populated from the
            // FIRST upload (if any) so older CRM read paths that
            // haven't migrated yet keep showing something.
            designs:         (function () {
                               var fresh = Array.isArray(uploaded) ? uploaded : [];
                               var all = fresh.slice();
                               spExistingDesigns().forEach(function (e) {
                                 var dup = all.some(function (u) { return u.path === e.path && (u.placement || null) === (e.placement || null); });
                                 if (!dup) all.push(e);
                               });
                               return all;
                             })().map(function(u){
                               return {
                                 placement:       u.placement || null,
                                 // 2026-05-24 — tells the CRM which cart
                                 // item this upload belongs to so the
                                 // mockup orchestrator generates a
                                 // separate mockup per item. null means
                                 // "global" — CRM fans out to every
                                 // cart item carrying this placement.
                                 cart_item_index: (typeof u.cart_item_index === 'number') ? u.cart_item_index : null,
                                 path:            u.path,
                                 signed_url:      u.signed_url || null,
                                 mime:            u.mime  || null,
                                 bytes:           u.bytes || null,
                               };
                             }),
            design_path:     (Array.isArray(uploaded) && uploaded[0] && uploaded[0].path)       || null,
            design_url:      (Array.isArray(uploaded) && uploaded[0] && uploaded[0].signed_url) || null,
            design_mime:     (Array.isArray(uploaded) && uploaded[0] && uploaded[0].mime)       || null,
            design_bytes:    (Array.isArray(uploaded) && uploaded[0] && uploaded[0].bytes)      || null,
            meta: {
              purpose:        fd.get('purpose') || null,
              blank_brand:    fd.get('blank_brand') || null,
              xxl_surcharge_total: sur.surchargeTotal || 0,
              // Selected placement preset IDs. Pulled from presetByLocation
              // (the active map) and the cart items as a fallback. We used
              // to query `input[name="placements[]"]:checked` but the form
              // doesn't have placement checkboxes — placements live in the
              // .loc-check divs + the per-preset card grid — so that
              // selector always returned an empty array and meta.placements
              // was always [].
              placements: (function(){
                try {
                  if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) {
                    var items = SinghsCart.read().items;
                    var all = [];
                    items.forEach(function(it){
                      if (Array.isArray(it.placements)) all = all.concat(it.placements);
                    });
                    // De-dupe while preserving order
                    return all.filter(function(v, i){ return all.indexOf(v) === i; });
                  }
                  return Object.values(presetByLocation || {});
                } catch (e) { return []; }
              })(),
              // Promo handoff from the homepage offer popup — surfaces on
              // the CRM inbox as a "Free tee on 15+" pill so the rep
              // remembers to add the free tee on the formal quote.
              promo_slug:     promoSlug || null,
              // 2026-05-24 — customer-supplied urgency. needed_by is a
              // YYYY-MM-DD string (or null when blank); is_rush is true
              // when the rush checkbox was ticked. CRM inbox shows a red
              // badge for is_rush, and convert-to-order pre-fills the
              // quote builder's `deadline` from needed_by so the rep
              // doesn't re-type.
              needed_by:      fd.get('need_by_date') || null,
              // The free tote on a request: the OS checks the code and adds the tote.
              promo_code:     (typeof spTotePayload === 'function' && spTotePayload() || {}).code || null,
              promo_email:    (typeof spTotePayload === 'function' && spTotePayload() || {}).email || null,
              promo_tote:     (typeof spTotePayload === 'function' && spTotePayload() || {}).tote || null,
              is_rush:        !!fd.get('is_rush') || !!(typeof spRushChosen === 'function' && spRushChosen()),
              // The rush tier picked on the page, when the OS offered one. A
              // request is not a payment: the shop confirms it on the call.
              rush_tier:      (typeof spRushChosen === 'function' && spRushChosen() || {}).tier || null,
              // What the customer saw in the single-product customizer.
              customer_mockups: (Array.isArray(window.__spSingleMockups) && window.__spSingleMockups.length) ? window.__spSingleMockups : null
            },
            source_url: location.href,
            // 2026-11-18: this browser's id (links its uploads to this request
            // in the OS, no time window), this press of Submit, and the
            // single-product customizer's design + mockups.
            browser_session: (window.SP_UPLOADS && window.SP_UPLOADS.session) ? window.SP_UPLOADS.session() : null,
            attempt_id:      spAttemptId,
            single_design:   (window.__spSingleDesign && window.__spSingleDesign.path) ? window.__spSingleDesign : null,
            // Honeypot (2026-07-25) — hidden input in the form markup. Humans
            // never see it. It was named "company_website", and browsers
            // autofilled it with the customer's own site (Samsung Internet put
            // "motoflash.ca" in it, 2026-11-12): 10 of its 12 firings were real
            // customers. Renamed to sp_hp_7f3 with the password-manager ignore
            // attributes, and the CRM no longer quarantines on it alone. The
            // payload key stays `website`, which is what /api/inbound reads.
            website: fd.get('sp_hp_7f3') || null
          };
          // Now that the design file(s) are already in our bucket (or
          // none if the customer skipped artwork), POST the structured
          // payload. We await it so the row is fully written before
          // we either show the inline success state OR (on failure)
          // fall through to Web3Forms as a backup.
          //
          // Submission policy (May 2026):
          //   - CRM POST 2xx  →  show the inline #formSuccess panel.
          //                      Web3Forms is NOT called — it's just
          //                      redundant work and its spam classifier
          //                      sometimes rejects the dup payload,
          //                      which used to flash a confusing
          //                      "submission failed" page to the
          //                      customer even when their request had
          //                      already landed in our CRM.
          //   - CRM POST !ok / network err → call form.submit() so
          //                      Web3Forms backstops the request via
          //                      its native multipart POST. The rep
          //                      still gets the rep-alert email; we
          //                      lose the structured cart on that
          //                      single submission and have to re-enter
          //                      it manually in /inbox/requests.
          //   - Bailout timer fired → same as failure path: Web3Forms
          //                      catches it. The CRM may also still be
          //                      writing the row in the background
          //                      (keepalive: true), so duplicate-detect
          //                      on the inbox handles the rare double.
          // Mailing list boxes, independent of the quote request itself.
          try {
            var opt = { email: !!(document.getElementById('email_optin') || {}).checked, sms: !!(document.getElementById('sms_optin') || {}).checked };
            if ((opt.email || opt.sms) && window.SP_MAILING) {
              window.SP_MAILING.subscribe({
                source: 'quote_form',
                email: payload.email,
                phone: opt.sms ? payload.phone : null,
                email_optin: opt.email && !!payload.email,
                sms_optin: opt.sms && !!payload.phone
              });
            }
          } catch (e) {}
          spLastPayload = payload;
          var inboundBody = JSON.stringify(payload);
          fetch(INBOUND_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: inboundBody,
            // keepalive caps the body at 64 KB; a bigger cart would be refused
            // outright, so only ask for it when it fits.
            keepalive: inboundBody.length < 60000
          }).then(function(r){
            clearTimeout(bailoutTimer);
            if (r && r.ok) {
              // Inline success — short-circuits Web3Forms entirely.
              form.dataset.spUploadCleared = '1';
              spHideUploadOverlay();
              // Spam guard: the OS answers spam:true when its spam layers
              // flagged the submission (honeypot / rate limit / gibberish).
              // We still show the normal success panel — never tip off a
              // bot — but suppress the Lead conversions so fake Leads can't
              // poison Meta/Google optimization. spam === true is the ONLY
              // suppressor; anything else (including an unreadable body)
              // counts as a real lead.
              r.json().catch(function(){ return {}; }).then(function(j){
                window.__sp_suppressConversion = !!(j && j.spam === true);
                window.__sp_inboundId = (j && j.id) || null;
                try { showSuccess(); } catch (e) { /* showSuccess is defined below; fall back if not yet */ }
              });
            } else {
              console.warn('[inbound POST] non-2xx from CRM (status ' + (r && r.status) + ') - falling back to Web3Forms');
              spFail('http_error', { status_code: (r && r.status) || null, error: 'POST /api/inbound answered ' + ((r && r.status) || '?') });
              finishAndSubmit('http ' + ((r && r.status) || '?'));
            }
          }).catch(function(err){
            console.warn('[inbound POST] failed - falling back to Web3Forms:', err);
            clearTimeout(bailoutTimer);
            spFail('network_error', { error: String((err && err.message) || err).slice(0, 300) });
            finishAndSubmit('network error');
          });
        } catch (e) {
          // Never block the form submit on our own analytics path.
          console.warn('[inbound dual-post] skipped:', e);
          clearTimeout(bailoutTimer);
          spFail('network_error', { error: 'page error building the request: ' + String((e && e.message) || e).slice(0, 300) });
          finishAndSubmit('page error');
        }
        }  // end doStructuredPostThenSubmit

        // Kick off uploads in parallel — one POST per pending file.
        // Each resolves to { path, signed_url, mime, bytes, placement }.
        // We use Promise.all so a single slow upload doesn't block the
        // others; if any single upload fails hard we surface the error
        // (as before) but the customer can choose "Send without
        // designs" to push the request through without artwork.
        function uploadAll(pending) {
          if (!pending || pending.length === 0) return Promise.resolve([]);
          return Promise.all(pending.map(function(p){
            return uploadDesignFile(p.file).then(function(u){
              if (!u) return null;
              // Stamp the placement AND cart_item_index onto the upload
              // result so the structured POST can build designs[] with
              // both tags. cart_item_index lets the CRM's mockup
              // orchestrator generate a separate mockup per item.
              u.placement = p.placement || null;
              u.cart_item_index = (typeof p.cart_item_index === 'number') ? p.cart_item_index : null;
              return u;
            });
          })).then(function(arr){
            // Filter null entries (uploadDesignFile resolves null for
            // a falsy input — shouldn't happen here but defend anyway).
            return arr.filter(function(x){ return x && x.path; });
          });
        }

        uploadAll(pendingFiles).then(function(uploaded){
          doStructuredPostThenSubmit(uploaded);
        }).catch(function(err){
          // Upload failed loud — show the customer what happened and
          // let them retry or skip. We DON'T call finishAndSubmit here
          // because the customer should see the error before navigating.
          clearTimeout(bailoutTimer);
          console.warn('[design upload] failed:', err);
          spFail('upload_error', { error: String((err && err.message) || err).slice(0, 300) });
          spShowUploadError((err && err.message) || 'Something went wrong uploading your design.');
          var retry = document.getElementById('spUploadRetry');
          var skip  = document.getElementById('spUploadSkip');
          if (retry) retry.addEventListener('click', function(){
            spHideUploadOverlay();
            // Re-trigger submit; flag is still 0 so this re-enters.
            form.requestSubmit ? form.requestSubmit() : form.submit();
          });
          if (skip)  skip.addEventListener('click', function(){
            // User chose to send without the designs. Swap the error
            // UI back to a spinner, then re-run the structured POST
            // path with an empty array so the rep at least gets the
            // request (they can ask the customer to email the designs
            // later).
            var overlay = document.getElementById('spUploadOverlay');
            if (overlay) overlay.remove();
            spShowUploadOverlay('Sending your request…');
            doStructuredPostThenSubmit([]);
          });
        });
      });
    });

    // Handle window resize
    var resizeTimer = null;
    window.addEventListener('resize', function() {
      if (!canvas) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        var wrapper = document.getElementById('canvasWrapper');
        if (!wrapper) return;
        var width = wrapper.offsetWidth || 400;
        var height = wrapper.offsetHeight || Math.round(width * 1.33);
        canvas.setWidth(width);
        canvas.setHeight(height);
        drawPrintAreaBoundary();
        if (designObject) fitDesignToPrintArea(designObject);
        canvas.renderAll();
      }, 150);
    });

    // ===== Shipping estimator =====
    // Calls /api/shipping/estimate on the CRM with cart + postal code.
    // CRM route owns the Chit Chats API token; nothing sensitive ever
    // reaches the browser. Falls back gracefully if the API errors —
    // we never block the quote form on a failed estimate.
    var SHIPPING_API = 'https://singhsprint-crm.vercel.app/api/shipping/estimate';

    function spGatherShippingItems() {
      try {
        var items = (SinghsCart.read().items || []).map(function(it) {
          return {
            product_id:   it.product_id || null,
            qty:          parseInt(it.qty, 10) || 1,
            garment_type: it.garment_type || null,
            // When products.weight_oz lands (post-S&S-sync fix) the CRM
            // route will use it via the catalog lookup; until then it
            // falls back to per-garment-type heuristics. Either way the
            // estimator works.
            weight_g:     it.weight_g != null
                            ? Number(it.weight_g)
                            : (it.weight_oz ? Math.round(Number(it.weight_oz) * 28.35) : undefined)
          };
        }).filter(function(i){ return i.qty > 0; });
        return items;
      } catch (e) { return []; }
    }

    function spReadDeclaredValue() {
      // The running order total drives both the declared customs value and the
      // "Add $X more for FREE shipping" gap. It surfaces in different elements
      // depending on the flow: the sidebar strip (livePriceTotal — populated in
      // BOTH the single-product and cart flows), the step-2 breakdown
      // (priceTotal — single-product only; stays $0.00 in cart mode), or the
      // bring-your-own box (byoPriceTotal). Read them all and take the highest
      // non-zero so cart orders no longer fall back to the $100 default.
      // Conservative $100 fallback before any total is computed.
      function read(id) {
        var el = document.getElementById(id);
        if (!el) return 0;
        var n = parseFloat((el.textContent || '').replace(/[^0-9.]/g, ''));
        return Number.isFinite(n) && n > 0 ? n : 0;
      }
      try {
        var v = Math.max(read('livePriceTotal'), read('priceTotal'), read('byoPriceTotal'));
        return v > 0 ? Math.min(v, 100000) : 100;
      } catch (e) { return 100; }
    }

    // ---------------------------------------------------------------------
    // Fulfillment state & "Shipping:" breakdown line
    //
    // The customer picks pickup vs delivery. The breakdown line under the
    // running price total reflects the selection. For delivery, we show
    // either an "enter postal code" prompt, the free-shipping confirmation
    // (Greater Montreal · $500+), or the selected paid rate (tracked vs
    // untracked, customer pickable).
    // ---------------------------------------------------------------------
    var spFulfillment = 'delivery';           // 'pickup' | 'delivery'
    var spShippingChoice = null;              // { fee_cad, label, postage_type } | null
    var spShippingFree = false;               // true when Greater Montreal + $500+

    function spIsFR() {
      try { return (document.documentElement.lang || '').toLowerCase().indexOf('fr') === 0; }
      catch (e) { return false; }
    }
    function spLabel(en, fr) { return spIsFR() ? fr : en; }

    function spUpdateShippingLine() {
      var val = document.getElementById('shippingLineValue');
      if (!val) return;
      var row = document.getElementById('shippingLineRow');
      if (row) row.style.display = 'flex';
      if (spFulfillment === 'pickup') {
        val.innerHTML = '<strong style="color:#1a1a1a;font-size:.92rem">' +
          spLabel('FREE', 'GRATUIT') + '</strong> - ' +
          spLabel('In-store pickup', 'Cueillette en magasin');
        val.style.color = '#1a1a1a';
        return;
      }
      // Delivery mode
      if (spShippingFree) {
        val.innerHTML = '<strong style="color:#1a1a1a;font-size:.92rem">' +
          spLabel('FREE', 'GRATUIT') + '</strong> - ' +
          spLabel('Greater Montreal order $500+', 'Région Montréal · 500 $ et plus');
        val.style.color = '#1a1a1a';
        return;
      }
      if (spShippingChoice && spShippingChoice.fee_cad != null) {
        var fee = Number(spShippingChoice.fee_cad).toFixed(2);
        val.innerHTML = '<strong style="color:#1a1a1a;font-size:.95rem">$' + fee +
          '</strong> <span style="color:#888;font-size:.72rem;display:block;margin-top:2px">' +
          (spShippingChoice.label || '') + '</span>';
        val.style.color = '#1a1a1a';
        return;
      }
      // Delivery mode, no estimate yet
      val.textContent = spLabel(
        'Enter postal code below to get shipping estimate',
        'Entrez votre code postal ci-dessous pour une estimation'
      );
      val.style.color = '#888';
    }

    function spSetFulfillment(mode) {
      spFulfillment = (mode === 'pickup') ? 'pickup' : 'delivery';
      var pBtn = document.getElementById('fulfillPickupBtn');
      var dBtn = document.getElementById('fulfillDeliveryBtn');
      var pBody = document.getElementById('fulfillPickupBody');
      var dBody = document.getElementById('fulfillDeliveryBody');
      if (pBtn) {
        pBtn.style.background = spFulfillment === 'pickup' ? '#1a1a1a' : 'transparent';
        pBtn.style.color = spFulfillment === 'pickup' ? '#fff' : '#666';
        pBtn.classList.toggle('active', spFulfillment === 'pickup');
      }
      if (dBtn) {
        dBtn.style.background = spFulfillment === 'delivery' ? '#1a1a1a' : 'transparent';
        dBtn.style.color = spFulfillment === 'delivery' ? '#fff' : '#666';
        dBtn.classList.toggle('active', spFulfillment === 'delivery');
      }
      if (pBody) pBody.style.display = spFulfillment === 'pickup' ? 'block' : 'none';
      if (dBody) dBody.style.display = spFulfillment === 'delivery' ? 'block' : 'none';
      spUpdateShippingLine();
    }

    function spRenderShippingResult(d) {
      var el = document.getElementById('shipResult');
      if (!el) return;

      // Free shipping branch (Greater Montreal + $500+)
      if (d && d.free_shipping && d.free_shipping.eligible) {
        spShippingFree = true;
        spShippingChoice = { fee_cad: 0, label: spLabel('FREE - Greater Montreal', 'GRATUIT - Région Montréal'), postage_type: 'free_local' };
        el.style.display = 'block';
        el.innerHTML =
          '<div style="padding:12px;background:#1a1a1a;color:#fff;border-radius:10px">' +
            '<div style="font-weight:700;font-size:1rem">' + spLabel('FREE shipping unlocked', 'Livraison GRATUITE') + '</div>' +
            '<div style="font-size:.78rem;opacity:.85;margin-top:4px">' +
              spLabel('Greater Montreal area · order $500+', 'Région du Grand Montréal · commande de 500 $ et plus') +
            '</div>' +
          '</div>';
        spUpdateShippingLine();
        return;
      }

      // No rates at all
      if (!d || !d.all_rates || d.all_rates.length === 0) {
        spShippingFree = false;
        spShippingChoice = null;
        el.style.display = 'block';
        el.innerHTML =
          '<div style="padding:10px;background:#fff5f5;border:1px solid #f0d9d9;border-radius:8px;color:#888;font-size:.82rem">' +
            spLabel("No rate available for that postal code. Contact us at 438-544-3800.",
                    "Aucun tarif disponible pour ce code postal. Appelez-nous au 438-544-3800.") +
          '</div>';
        spUpdateShippingLine();
        return;
      }

      // Paid rates branch — render tracked vs untracked selectable cards
      spShippingFree = false;
      var rates = (d.all_rates || []).slice();
      // sort cheap first, then identify tracked vs untracked by postage_type
      rates.sort(function(a, b) { return (a.fee_cad || 0) - (b.fee_cad || 0); });
      var untracked = null, tracked = null;
      rates.forEach(function(r) {
        var isTracked = /track/i.test(r.postage_type || '') || /track/i.test(r.label || '');
        if (isTracked && !tracked) tracked = r;
        else if (!isTracked && !untracked) untracked = r;
      });
      // fallback when API only returns one rate
      if (!untracked) untracked = rates[0];
      if (!tracked && rates.length > 1) tracked = rates[rates.length - 1];

      // Counter-intuitive case: for heavy / multi-parcel shipments, Chit
      // Chats' tracked service (Canada Post Tracked Packet under the hood)
      // sometimes prices below Select. When "With tracking" is cheaper —
      // i.e. tracked is a strict upgrade in both cost AND service — drop
      // the untracked option entirely. Otherwise customers see two cards
      // where the pricier one looks worse on every axis, which is confusing.
      if (tracked && untracked && tracked !== untracked &&
          Number(tracked.fee_cad) < Number(untracked.fee_cad)) {
        untracked = null;
      }

      var pkg = d.package_type_label || 'Package';
      var wKg = (Number(d.weight_g) / 1000).toFixed(2);
      var nearFree = d && d.free_shipping && d.free_shipping.in_greater_montreal &&
                     typeof d.free_shipping.current_value_cad === 'number' &&
                     d.free_shipping.current_value_cad < d.free_shipping.min_value_cad;

      var html = '';
      // When only one option remains (e.g. tracked-is-cheaper case),
      // it becomes the default-checked card.
      var soleOption = !untracked || !tracked;
      if (untracked) html += spRateCardHtml('untracked', untracked, true);
      if (tracked && tracked !== untracked) html += spRateCardHtml('tracked', tracked, soleOption);
      html += '<div style="color:#888;font-size:.7rem;margin-top:8px">' + pkg + ' &middot; ~' + wKg + ' kg</div>';
      if (nearFree) {
        var diff = (d.free_shipping.min_value_cad - d.free_shipping.current_value_cad).toFixed(2);
        html += '<div style="margin-top:8px;padding:8px 10px;background:#fff8e8;border:1px solid #f0e3b8;border-radius:8px;color:#7a5b15;font-size:.74rem">' +
          spLabel('Add $' + diff + ' more for FREE shipping (Greater Montreal).',
                  'Ajoutez ' + diff + ' $ pour la livraison GRATUITE (Région Montréal).') +
          '</div>';
      }
      el.style.display = 'block';
      el.innerHTML = html;

      // Wire radio change events
      var radios = el.querySelectorAll('input[name="ship-choice"]');
      Array.prototype.forEach.call(radios, function(r) {
        r.addEventListener('change', function() {
          if (!r.checked) return;
          spShippingChoice = {
            fee_cad: Number(r.dataset.fee),
            label: r.dataset.label,
            postage_type: r.dataset.ptype
          };
          // re-style the cards
          Array.prototype.forEach.call(el.querySelectorAll('.ship-rate-card'), function(c) {
            var rad = c.querySelector('input[name="ship-choice"]');
            c.style.borderColor = (rad && rad.checked) ? '#1a1a1a' : '#e0e0e0';
            c.style.background = (rad && rad.checked) ? '#f7f7f2' : '#fff';
          });
          spUpdateShippingLine();
        });
      });

      // Default selection: prefer untracked (cheapest in the normal case);
      // when we omitted untracked because tracked is cheaper, tracked
      // becomes the default.
      if (untracked) {
        spShippingChoice = {
          fee_cad: untracked.fee_cad,
          label: spLabel('Without tracking · ', 'Sans suivi · ') + (untracked.label || 'Chit Chats Select'),
          postage_type: untracked.postage_type
        };
      } else if (tracked) {
        spShippingChoice = {
          fee_cad: tracked.fee_cad,
          label: spLabel('With tracking · ', 'Avec suivi · ') + (tracked.label || 'Chit Chats Canada Tracked'),
          postage_type: tracked.postage_type
        };
      }
      spUpdateShippingLine();
    }

    function spRateCardHtml(kind, r, checked) {
      var fee = Number(r.fee_cad || 0).toFixed(2);
      var titleEn = (kind === 'tracked') ? 'With tracking' : 'Without tracking';
      var titleFr = (kind === 'tracked') ? 'Avec suivi' : 'Sans suivi';
      var title = spLabel(titleEn, titleFr);
      var carrier = (r.label || 'Chit Chats').replace(/[<>]/g, '');
      var dataLabel = title + ' · ' + carrier;
      var borderColor = checked ? '#1a1a1a' : '#e0e0e0';
      var bgColor = checked ? '#f7f7f2' : '#fff';
      return '<label class="ship-rate-card" style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:' + bgColor + ';border:1.5px solid ' + borderColor + ';border-radius:9px;cursor:pointer;margin-bottom:6px;transition:all .12s">' +
        '<input type="radio" name="ship-choice" data-fee="' + r.fee_cad + '" data-label="' + dataLabel + '" data-ptype="' + (r.postage_type || '') + '" ' + (checked ? 'checked' : '') + ' style="margin:0;accent-color:#1a1a1a">' +
        '<span style="flex:1;font-size:.82rem;color:#1a1a1a"><strong>' + title + '</strong><br><span style="color:#888;font-size:.72rem">' + carrier + '</span></span>' +
        '<span style="font-size:1rem;font-weight:700;color:#1a1a1a">$' + fee + '</span>' +
        '</label>';
    }

    function spRenderShippingError(msg) {
      var ok = document.getElementById('shipResult');
      if (ok) ok.style.display = 'none';
      var el = document.getElementById('shipError');
      if (!el) return;
      el.style.display = 'block';
      el.textContent = msg;
    }

    function spClearShippingPanels() {
      var ok = document.getElementById('shipResult');
      var err = document.getElementById('shipError');
      if (ok) ok.style.display = 'none';
      if (err) err.style.display = 'none';
      // Reset shipping selection so the breakdown line falls back to the
      // "enter postal code" prompt if the customer hasn't picked yet.
      spShippingChoice = null;
      spShippingFree   = false;
      spUpdateShippingLine();
    }

    function spRequestShippingEstimate() {
      spClearShippingPanels();
      var postal = (document.getElementById('shipPostal') || {}).value || '';
      postal = postal.trim().toUpperCase();
      var country = (document.getElementById('shipCountry') || {}).value || 'CA';
      if (!postal || postal.length < 3) {
        spRenderShippingError('Enter your postal/zip code first.');
        return;
      }
      var items = spGatherShippingItems();
      if (!items.length) {
        spRenderShippingError('Add items to your quote first.');
        return;
      }
      var declared = spReadDeclaredValue();
      var btn = document.getElementById('shipEstimateBtn');
      if (btn) { btn.disabled = true; btn.dataset._orig = btn.textContent; btn.textContent = '…'; }
      fetch(SHIPPING_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items, postal_code: postal, country_code: country, declared_value_cad: declared })
      })
      .then(function(r) { return r.json().then(function(j) { return { ok: r.ok, status: r.status, body: j }; }, function(){ return { ok: r.ok, status: r.status, body: null }; }); })
      .then(function(res) {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset._orig || 'Estimate'; }
        if (!res.ok) {
          spRenderShippingError("Couldn't fetch a rate right now (HTTP " + res.status + "). Try again or contact us.");
          return;
        }
        spRenderShippingResult(res.body);
        if (typeof window.spTrack === 'function') {
          window.spTrack('shipping_estimate', {
            postal_prefix: postal.slice(0, 3),
            country: country,
            weight_g: res.body && res.body.weight_g,
            cheapest_cad: res.body && res.body.cheapest && res.body.cheapest.fee_cad
          });
        }
      })
      .catch(function(){
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset._orig || 'Estimate'; }
        spRenderShippingError('Network error. Please try again.');
      });
    }

    document.addEventListener('DOMContentLoaded', function() {
      var btn = document.getElementById('shipEstimateBtn');
      var postal = document.getElementById('shipPostal');
      if (btn) btn.addEventListener('click', spRequestShippingEstimate);
      if (postal) postal.addEventListener('keydown', function(e){
        if (e.key === 'Enter') { e.preventDefault(); spRequestShippingEstimate(); }
      });
      // Pickup / Delivery toggle
      var pBtn = document.getElementById('fulfillPickupBtn');
      var dBtn = document.getElementById('fulfillDeliveryBtn');
      if (pBtn) pBtn.addEventListener('click', function() { spSetFulfillment('pickup'); });
      if (dBtn) dBtn.addEventListener('click', function() { spSetFulfillment('delivery'); });
      // Default to delivery — shows the postal-code prompt under the price total
      spSetFulfillment('delivery');

      // ===========================================================
      // Mobile: relocate the shipping estimator INLINE into Step 3.
      // ===========================================================
      // On desktop the estimator lives in the sidebar (right column) and
      // floats next to the form. On phones the sidebar is hidden via CSS
      // (.mockup-panel{display:none}), so we surgically move the card
      // into the form flow — right after the "Delivery preference"
      // dropdown — so the user sees their shipping options exactly when
      // they're picking their fulfilment method. Visibility tracks the
      // dropdown: hidden for "Local pickup", visible otherwise.
      var MOBILE_BREAKPOINT = 900;
      var card = document.getElementById('shippingEstimateCard');
      var deliverySel = document.getElementById('delivery');
      var originalParent = card ? card.parentNode : null;
      var originalNext   = card ? card.nextSibling : null;
      var mobileHost = null;

      function isMobile() { return window.innerWidth <= MOBILE_BREAKPOINT; }

      function relocateForViewport() {
        if (!card || !deliverySel) return;
        if (isMobile()) {
          // Build / find the inline host (a wrapper right after the
          // delivery <select>'s form-group so the card slots cleanly
          // into the form's vertical rhythm).
          if (!mobileHost) {
            var deliveryGroup = deliverySel.closest('.form-group');
            mobileHost = document.createElement('div');
            mobileHost.id = 'shippingEstimateMobileHost';
            mobileHost.style.marginTop = '4px';
            if (deliveryGroup && deliveryGroup.parentNode) {
              deliveryGroup.parentNode.insertBefore(mobileHost, deliveryGroup.nextSibling);
            }
          }
          if (card.parentNode !== mobileHost) mobileHost.appendChild(card);
          syncFromDeliverySelect();
        } else {
          // Back to its original sidebar slot for desktop.
          if (originalParent && card.parentNode !== originalParent) {
            originalParent.insertBefore(card, originalNext);
          }
          card.classList.remove('is-hidden-mobile');
        }
      }

      function syncFromDeliverySelect() {
        if (!card || !deliverySel || !isMobile()) return;
        var v = (deliverySel.value || '').toLowerCase();
        // Hide on "Select..." (empty value) and on local pickup, since
        // pickup is free and shows no postal form.
        var hide = !v || /pickup/.test(v);
        card.classList.toggle('is-hidden-mobile', hide);
        // If the user picked delivery/shipping, ensure the delivery pill
        // is the active mode inside the card too.
        if (!hide) spSetFulfillment('delivery');
      }

      if (deliverySel) deliverySel.addEventListener('change', syncFromDeliverySelect);
      relocateForViewport();
      // Re-evaluate on rotate / resize so a tablet user who flips
      // orientation gets the right layout.
      var resizeTimer;
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(relocateForViewport, 150);
      });
    });

    // ---------------------------------------------------------------------
    // One pickup-or-delivery question (2026-12-09).
    // Step 2 asked it three times: delivery.js's Pickup / Delivery choice
    // (which carries the address and the fee into checkout), the old
    // "Delivery preference" dropdown, and the old Shipping estimator card.
    // Only delivery.js's choice is shown now. The dropdown stays in the form,
    // hidden, because the quote request still posts `delivery`: it is set
    // from the choice. The estimator card was display-only (nothing in it
    // reaches checkout or the request) and is hidden by CSS.
    // ---------------------------------------------------------------------
    (function spOneFulfilmentQuestion() {
      function mirror() {
        var sel = document.getElementById('delivery');
        if (!sel) return;
        var d = document.getElementById('sp-fm-delivery');
        if (!d) return;   // delivery.js has not drawn its choice yet
        if (!d.checked) { sel.selectedIndex = 1; return; }              // Local pickup (West Island)
        var c = document.getElementById('sp-ship-country');
        var pc = document.getElementById('sp-ship-postal');
        var postal = String(pc && pc.value || '').trim().toUpperCase();
        var local = (!c || c.value === 'CA') && /^H/.test(postal);      // Montreal-area postal codes start with H
        sel.selectedIndex = local || !postal ? 2 : 3;                   // Montreal delivery : Shipping (Canada-wide)
      }
      document.addEventListener('change', function (e) {
        var id = e.target && e.target.id;
        if (id === 'sp-fm-pickup' || id === 'sp-fm-delivery' || id === 'sp-ship-country' || id === 'sp-ship-postal') mirror();
      });
      document.addEventListener('focusout', function (e) { if (e.target && e.target.id === 'sp-ship-postal') mirror(); });
      document.addEventListener('submit', mirror, true);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(mirror, 500); });
      else setTimeout(mirror, 500);
    })();

    // =========================================================================
    // UX LAYER (2026-07-04) — conversion sprint.
    //   A. Progressive reveal: colour / source / placements / method stay
    //      hidden until a product is picked (single-product flow only).
    //   B. Auto-collapse: answered sections shrink to a summary bar with an
    //      Edit affordance, so the page always shows ONE open decision.
    //   C. Slim placements: groups beyond Front/Back sit behind "More".
    //   D. Social proof strip above the CTAs (live Google rating).
    //   E. Draft persistence: the form survives a closed tab (7 days).
    //   F. Preview teaser: after a tier pick, the blank appears in the
    //      preview panel with a "drop your logo" target.
    // Everything hooks the existing flow by wrapping globals — cart mode and
    // the /catalog deep-link flow bypass this layer entirely.
    // =========================================================================
    (function spUxLayer() {
      var API_REVIEWS = 'https://singhsprint-crm.vercel.app/api/google-reviews';
      var DRAFT_KEY = 'spQuoteDraft_v1';
      var DRAFT_TTL_MS = 7 * 24 * 3600 * 1000;

      function t(key, fb) {
        var v = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
        return v || fb;
      }
      function bypass() {
        try {
          if (typeof SinghsCart !== 'undefined' && SinghsCart.count() > 0) return true;
          if (new URLSearchParams(location.search).get('product')) return true;
        } catch (e) {}
        return false;
      }

      // ---- styles -------------------------------------------------------
      var css = document.createElement('style');
      css.textContent =
        '.sp-gated{display:none !important}' +
        '.sp-collapsed{display:none !important}' +
        '.sp-sumbar{display:flex;align-items:center;justify-content:space-between;gap:12px;' +
          'border:1px solid #e4e4e4;border-radius:12px;padding:10px 16px;margin-bottom:14px;' +
          'background:#fafaf6;cursor:pointer}' +
        '.sp-sumbar:hover{border-color:#bbb}' +
        '.sp-sumbar .sp-sum-k{font-size:.7rem;font-weight:700;letter-spacing:.05em;' +
          'text-transform:uppercase;color:#999;margin-right:6px}' +
        '.sp-sumbar .sp-sum-v{font-size:.88rem;font-weight:600;color:#1a1a1a;flex:1;min-width:0;' +
          'overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
        '.sp-sumbar .sp-sum-edit{font-size:.8rem;color:#666;text-decoration:underline;flex-shrink:0}' +
        '.sp-more-hidden{display:none}' +
        '.sp-social{display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap;margin:0 0 16px;' +
          'padding:12px 16px;border:1px solid #eee;border-radius:12px;background:#fff;font-size:.82rem;color:#555}' +
        '.sp-social b{color:#1a1a1a}' +
        '#quoteForm{overflow-anchor:none}' +
        '#quoteForm .form-group,#quoteForm .color-section,#quoteForm .placement-section{scroll-margin-top:90px}' +
        '.sp-draftbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fffbe6;' +
          'border:1px solid #e6c200;border-radius:12px;padding:12px 16px;margin-bottom:18px;font-size:.88rem}' +
        '.sp-draftbar button{border:none;border-radius:50px;padding:8px 16px;font-weight:600;cursor:pointer;font-size:.82rem}' +
        '#spPreviewTeaser{border:1px solid #eee;border-radius:16px;padding:16px;margin:0 0 16px;background:#fff;text-align:center}' +
        '#spPreviewTeaser img{max-width:100%;height:180px;object-fit:contain;margin-bottom:10px}' +
        '#spPreviewTeaser .sp-drop{display:block;border:2px dashed #b9b9a8;border-radius:12px;padding:12px;' +
          'font-size:.85rem;font-weight:600;color:#1a1a1a;cursor:pointer;background:#fafaf6}' +
        '#spPreviewTeaser .sp-drop:hover{border-color:#1a1a1a}';
      document.head.appendChild(css);

      // ---- section registry --------------------------------------------
      function byLabelKey(k) {
        var lbl = document.querySelector('label [data-i18n="' + k + '"], label[data-i18n="' + k + '"]');
        if (!lbl) return null;
        return lbl.closest('.form-group') || lbl.closest('.color-section') || lbl.closest('.placement-section');
      }
      function secEl(key) {
        switch (key) {
          case 'product':   return document.getElementById('legacyProductGroup');
          case 'qtyband':   return document.getElementById('qtyBandSection');
          case 'tier':      return document.getElementById('tierBlanksSection');
          case 'color':     return byLabelKey('quote.garmentcolor');
          case 'source':    return byLabelKey('quote.garmentsource');
          case 'placement': return document.querySelector('.placement-section');
          case 'method':    return byLabelKey('quote.method');
        }
        return null;
      }
      var SUM_LABELS = {
        product: ['quote.product.type', 'Product'],
        qtyband: ['quote.qty.k', 'Quantity'],
        tier:    ['quote.tiers.h', 'Blank quality'],
        color:   ['quote.garmentcolor', 'Colour'],
        source:  ['quote.garmentsource', 'Garment source'],
        method:  ['quote.method', 'Printing method'],
      };

      function collapse(key, summary) {
        if (bypass()) return;
        var el = secEl(key);
        if (!el || !summary) return;
        el.classList.add('sp-collapsed');
        var bar = el.previousElementSibling;
        if (!bar || !bar.classList || !bar.classList.contains('sp-sumbar')) {
          bar = document.createElement('div');
          bar.className = 'sp-sumbar';
          bar.setAttribute('role', 'button');
          el.parentNode.insertBefore(bar, el);
          bar.addEventListener('click', function () {
            el.classList.remove('sp-collapsed');
            bar.style.display = 'none';
            try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
          });
        }
        var lk = SUM_LABELS[key] || ['', key];
        bar.innerHTML = '<span><span class="sp-sum-k">' + t(lk[0], lk[1]) + '</span>' +
          '<span class="sp-sum-v">' + summary + '</span></span>' +
          '<span class="sp-sum-edit">' + t('quote.ux.edit', 'Edit') + '</span>';
        bar.style.display = 'flex';
      }
      function uncollapse(key) {
        var el = secEl(key);
        if (!el) return;
        el.classList.remove('sp-collapsed');
        var bar = el.previousElementSibling;
        if (bar && bar.classList && bar.classList.contains('sp-sumbar')) bar.style.display = 'none';
      }

      // One intentional smooth scroll to the next open decision. Every
      // collapse is paired with one of these so the viewport never jumps
      // as a side-effect of layout shrinking — it MOVES, visibly, to the
      // thing the customer should look at next.
      function spScrollTo(el) {
        if (!el) return;
        requestAnimationFrame(function () {
          try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
        });
      }

      // ---- progressive reveal ------------------------------------------
      // Colour only makes sense once a BLANK exists: with tier cards on
      // offer, the generic 10-swatch grid is meaningless until a tier is
      // picked (the real swatches come from the picked blank). Products
      // without a tier mapping (e.g. "Other") fall back to the generic
      // picker immediately.
      function tierChoicePending() {
        var el = secEl('tier');
        return !!(el && el.style.display !== 'none' && !tierPickApplied);
      }
      function qtyChoicePending() {
        var el = secEl('qtyband');
        return !!(el && el.style.display !== 'none' && !spQtyBand);
      }
      function syncReveal() {
        if (bypass()) return;
        var show = !!(state && state.product);
        // While quantity or tier is still the open question, everything
        // downstream stays hidden — those decisions belong to the cart row
        // once the tier converts anyway. Products without tiers (both
        // sections empty) reveal immediately, preserving the legacy flow.
        var pending = qtyChoicePending() || (tierChoicePending() && !spByoActive);
        // Gating a section must also hide its summary bar — a collapsed
        // answer for a question that isn't relevant yet reads as noise.
        function gateSec(el, gatedBool) {
          if (!el) return;
          el.classList.toggle('sp-gated', gatedBool);
          var bar = el.previousElementSibling;
          if (bar && bar.classList && bar.classList.contains('sp-sumbar')) {
            bar.style.display = (!gatedBool && el.classList.contains('sp-collapsed')) ? 'flex' : 'none';
          }
        }
        // The BYO line builder asks source, placement, method and quantity
        // per line, so the page-level versions of those questions are not
        // asked again underneath it.
        var lineMode = (typeof spByoLineMode !== 'undefined') && spByoLineMode;
        ['source', 'placement', 'method'].forEach(function (k) {
          gateSec(secEl(k), !(show && !pending) || lineMode);
        });
        var sizesEl = document.getElementById('globalSizeSection');
        if (sizesEl) sizesEl.classList.toggle('sp-gated', !(show && !pending) || lineMode);
        // Colour is OUR blanks' concern — in BYO mode the garment is theirs,
        // so the swatch section stays out of the flow entirely.
        gateSec(secEl('color'), !(show && !pending && !spByoActive) || lineMode);
        // The live-estimate strip too: state.garment defaults to 'tshirt',
        // so pre-pick the strip would show a t-shirt category price the
        // visitor never asked for. Price appears once a product is chosen —
        // then "starting at" describes THEIR selection.
        var strip = document.getElementById('livePriceStrip');
        if (strip) strip.classList.toggle('sp-gated', !show);
      }

      // ---- hooks into the existing flow --------------------------------
      var _selectProduct = selectProduct;
      selectProduct = function (el) {
        _selectProduct(el);
        if (bypass()) return;
        syncReveal();
        // The tier cards paint async (cached fetch) — re-evaluate the
        // colour gate once they've had a chance to appear, then walk the
        // viewport to the next open decision (tier cards, or colour when
        // the product has no tiers). Without this explicit scroll, the
        // grid collapsing above yanks the page unpredictably.
        setTimeout(function () {
          syncReveal();
          // Walk to the actual next question: quantity chips if they're
          // waiting, else tier cards, else colour (no-tier products).
          // Blanks first (2026-09-20): the tier cards are now the first
          // question on the page, so the walk has to follow the DOM or it
          // scrolls the customer PAST the choice it just revealed.
          spScrollTo(tierChoicePending() ? secEl('tier')
            : (qtyChoicePending() ? secEl('qtyband') : secEl('color')));
        }, 200);
        setTimeout(syncReveal, 600);
        collapse('product', state.product);
        uncollapse('tier');
        // Source: rarely changed — collapse immediately with its default.
        var srcSel = document.querySelector('[onclick="selectGarmentSource(this)"].selected strong, .method-option.selected strong');
        collapse('source', (srcSel && srcSel.textContent) || t('quote.method.we_supply.l', 'We supply'));
        // "Other" product: give the dead-end a path forward.
        var hint = document.getElementById('spOtherHint');
        if (state.product === 'Other') {
          if (!hint) {
            hint = document.createElement('div');
            hint.id = 'spOtherHint';
            hint.style.cssText = 'font-size:.85rem;color:#555;background:#fafaf6;border:1px dashed #ccc;border-radius:10px;padding:10px 14px;margin-top:10px';
            var grid = document.querySelector('.product-grid');
            if (grid && grid.parentNode) grid.parentNode.appendChild(hint);
          }
          hint.textContent = t('quote.other.hint', 'Aprons, workwear, anything at all - describe it in the notes on the next step and we’ll quote it.');
          hint.style.display = '';
          uncollapse('product'); // keep grid open: "Other" needs the notes hint visible
        } else if (hint) {
          hint.style.display = 'none';
        }
        saveDraftSoon();
      };

      if (typeof selectService === 'function') {
        var _selectService = selectService;
        selectService = function (el) {
          _selectService(el);
          if (!bypass() && state.service) {
            collapse('method', state.service);
            // Method answered → sizes are the next decision.
            spScrollTo(document.getElementById('globalSizeSection'));
          }
          saveDraftSoon();
        };
      }
      // Colour stays OPEN after a swatch click — colour picking is
      // exploratory (customers try a few and watch the preview), so
      // folding the section on the first tap would fight them.
      if (typeof selectColor === 'function') {
        var _selectColor = selectColor;
        selectColor = function (el) {
          _selectColor(el);
          saveDraftSoon();
        };
      }
      if (typeof selectProductColor === 'function') {
        var _selectProductColor = selectProductColor;
        selectProductColor = function (el) {
          _selectProductColor(el);
          syncTeaserImg();
          saveDraftSoon();
        };
      }
      // The tier grid paints async — every time it does, re-evaluate the
      // gates so downstream sections wait exactly as long as they should.
      window.spOnTierCardsPainted = function () { syncReveal(); };

      // Removing the last cart row → restart the guided sequence at the
      // product that's still selected (its card keeps the .selected state),
      // keeping the previously chosen qty band so the visitor resumes at
      // the tier question rather than from scratch.
      window.spOnCartEmptied = function () {
        if (bypass()) return;   // deep-link mode keeps legacy behaviour
        var card = document.querySelector('.product-option.selected');
        if (card) {
          selectProduct(card);  // re-runs the full reveal/collapse choreography
        } else {
          syncReveal();
        }
      };

      // Band chosen → fold the chips into a summary bar and walk to the
      // tier cards (now priced at that quantity).
      window.spOnQtyBandPicked = function (band) {
        if (bypass()) return;
        collapse('qtyband', (typeof spQtyBandLabel === 'function' ? spQtyBandLabel(band) : band.label) +
          (band.qty ? ' ' + t('quote.qty.pcs', 'pcs') : ''));
        syncReveal();
        spScrollTo(secEl('tier'));
        saveDraftSoon();
      };

      // BYO chosen → tier + source fold to summary bars, downstream opens,
      // and the CTA becomes quote-only (no SKU to checkout). One smooth
      // walk to placements — the "how many prints" question that drives
      // the decoration-only estimate.
      window.spOnByoActivated = function () {
        if (bypass()) return;
        collapse('tier', t('quote.byo.short', 'Your own garments - decoration only'));
        collapse('source', t('quote.method.byo.l', 'Bring Your Own'));
        syncReveal();
        removeTeaser();
        var pay = document.getElementById('orderPayBtn');
        if (pay) pay.style.display = 'none';
        var note = document.getElementById('quoteOrderNote');
        if (note) {
          note.setAttribute('data-i18n', 'quote.byo.ctanote');
          note.innerHTML = t('quote.byo.ctanote', 'Decoration-only orders are confirmed by quote - we reply within the hour (9am–6pm), any quantity welcome.');
        }
        spScrollTo(secEl('placement'));
        saveDraftSoon();
      };
      window.spOnByoDeactivated = function () {
        var pay = document.getElementById('orderPayBtn');
        if (pay) pay.style.display = '';
        var note = document.getElementById('quoteOrderNote');
        if (note && note.getAttribute('data-i18n') === 'quote.byo.ctanote') {
          note.setAttribute('data-i18n', 'quote.order.note');
          note.innerHTML = t('quote.order.note', 'Pay securely by card or Affirm. Prefer to talk pricing first? Request a quote below.');
        }
        uncollapse('tier');
        syncReveal();
        saveDraftSoon();
      };

      // Called by spApplyTierPick once the blank has landed as a cart row.
      // Cart mode's own per-row UI (Customize / qty / swatches / Remove)
      // owns the page now — fold the guided-reveal scaffolding away in one
      // frame, then land the eye on the new row.
      window.spOnTierApplied = function () {
        removeTeaser();
        var tierHost = document.getElementById('tierBlanksSection');
        if (tierHost) { tierHost.style.display = 'none'; tierHost.innerHTML = ''; }
        var qtyHost = document.getElementById('qtyBandSection');
        if (qtyHost) { qtyHost.style.display = 'none'; qtyHost.innerHTML = ''; }
        spQtyBand = null;
        document.querySelectorAll('.sp-sumbar').forEach(function (b) { b.remove(); });
        document.querySelectorAll('.sp-gated, .sp-collapsed').forEach(function (el) {
          el.classList.remove('sp-gated');
          el.classList.remove('sp-collapsed');
        });
        var hint = document.getElementById('spOtherHint');
        if (hint) hint.remove();
        // The cart persists itself (sessionStorage) — retire the single-flow draft.
        try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
        var bar = document.getElementById('spDraftBar');
        if (bar) bar.remove();
        spScrollTo(document.getElementById('cartList'));
      };
      var _spClearTierPick2 = spClearTierPick;
      spClearTierPick = function () {
        _spClearTierPick2();
        removeTeaser();
      };

      // ---- C. slim placements ------------------------------------------
      var _renderGroups = renderGlobalPlacementGroups;
      renderGlobalPlacementGroups = function (garmentType) {
        _renderGroups(garmentType);
        var host = document.getElementById('placementGroupsHost');
        if (!host) return;
        var groups = [].slice.call(host.querySelectorAll('.placement-group'));
        if (groups.length <= 2) return;
        var hidden = groups.slice(2);
        // Keep any group that carries an ACTIVE selection visible.
        var activeIds = Object.values(presetByLocation || {});
        hidden = hidden.filter(function (g) {
          return !activeIds.some(function (id) { return g.querySelector('[data-preset="' + id + '"]'); });
        });
        if (!hidden.length) return;
        hidden.forEach(function (g) { g.classList.add('sp-more-hidden'); });
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sp-more-toggle';
        btn.style.cssText = 'background:none;border:none;font-size:.85rem;color:#555;text-decoration:underline;cursor:pointer;padding:14px 0;min-height:44px;width:100%;text-align:left';
        btn.textContent = t('quote.placement.more', 'More placement options') + ' ▾';
        btn.addEventListener('click', function () {
          hidden.forEach(function (g) { g.classList.remove('sp-more-hidden'); });
          btn.remove();
        });
        host.appendChild(btn);
      };

      // ---- D. social proof ----------------------------------------------
      // Star row rendered from the live rating (4.7 → 5 filled reads wrong;
      // fill what the number earns, grey the rest).
      function spStarsHtml(rating) {
        var filled = Math.round(Number(rating) || 5);
        if (filled > 5) filled = 5;
        var out = '';
        for (var i = 1; i <= 5; i++) {
          out += '<span style="color:' + (i <= filled ? '#f0b400' : '#ddd') + '">★</span>';
        }
        return out;
      }
      function insertSocial() {
        // Last .form-buttons = the details step's Order & Pay / Request a
        // quote block — the final decision point, where reassurance earns
        // its keep. (The first .form-buttons is Step 1's Next row.)
        var all = document.querySelectorAll('.form-buttons');
        var host = all.length ? all[all.length - 1] : null;
        if (!host || document.getElementById('spSocial')) return;
        // Fallback names — replaced below by the CRM's portfolio clients in
        // THEIR sort order, so "who shows first" is managed from the CRM
        // (Portfolio → drag to reorder), not hardcoded here.
        var CLIENTS = ['McGill Sororities', 'Sainte-Anne-de-Bellevue', 'Artwood Construction'];
        // One typed rating for the whole site: components.js SP_REVIEWS.BAKED.
        var SP_BAKED_REVIEWS = (window.SP_REVIEWS && window.SP_REVIEWS.BAKED) || { rating: 4.7, count: 37 };
        var chip = 'display:inline-block;background:#fafaf6;border:1px solid #e4e4e4;border-radius:50px;' +
          'padding:3px 11px;font-size:.74rem;font-weight:600;color:#444;white-space:nowrap';
        function chipsHtml(names) {
          return names.map(function (c2) { return '<span style="' + chip + '">' + c2 + '</span>'; }).join('');
        }
        var div = document.createElement('div');
        div.id = 'spSocial';
        div.className = 'sp-social';
        div.innerHTML =
          // Rating row — links to the real Google listing (tap to verify).
          '<a href="https://maps.app.goo.gl/FX8o2QEvQzngxeiv7" target="_blank" rel="noopener"' +
            ' style="display:inline-flex;align-items:center;gap:7px;text-decoration:none;color:#1a1a1a">' +
            '<span id="spSocialStars" style="font-size:.95rem;letter-spacing:1.5px;line-height:1">' + spStarsHtml(SP_BAKED_REVIEWS.rating) + '</span>' +
            '<strong id="spSocialRating" style="font-size:.9rem">' + Number(SP_BAKED_REVIEWS.rating).toFixed(1) + '</strong>' +
            '<span style="color:#888;font-size:.8rem;text-decoration:underline;text-underline-offset:2px">' +
              '<span id="spSocialCount">' + SP_BAKED_REVIEWS.count + '</span> ' + t('quote.social.reviews', 'Google reviews') + '</span>' +
          '</a>' +
          // Client chips — proof with visual weight, in the site's pill language.
          '<span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;row-gap:6px">' +
            '<span style="color:#999;font-size:.74rem">' + t('quote.social.trustedby', 'Trusted by') + '</span>' +
            '<span id="spSocialChips" style="display:contents">' + chipsHtml(CLIENTS) + '</span>' +
            '<span style="color:#999;font-size:.74rem">' + t('quote.social.tail', '+ Montreal teams big and small') + '</span>' +
          '</span>';
        host.parentNode.insertBefore(div, host);
        // Live client list: top 3 from the CRM portfolio, in the CRM's own
        // sort order. Trailing years ("CUSEC 2024") are trimmed for chips.
        fetch('https://singhsprint-crm.vercel.app/api/portfolio/clients')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) {
            var names = ((j && j.clients) || [])
              .map(function (c2) { return String(c2.name || '').replace(/\s+\d{4}$/, '').trim(); })
              .filter(Boolean)
              .slice(0, 3);
            var el = document.getElementById('spSocialChips');
            if (el && names.length >= 2) el.innerHTML = chipsHtml(names);
          }).catch(function () {});
        // Shared with components.js loadLiveReviews() via SP_REVIEWS.get(),
        // which memoizes one in-flight request per page (and honours the 6h
        // sessionStorage cache). Previously this fetched independently, so
        // every /quote load hit the endpoint twice. Falls back to a direct
        // fetch if components.js somehow hasn't defined the helper yet.
        (window.SP_REVIEWS
          ? window.SP_REVIEWS.get()
          : fetch(API_REVIEWS).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        ).then(function (j) {
          if (!j || !j.rating) return;
          var r = document.getElementById('spSocialRating'), c = document.getElementById('spSocialCount');
          var s = document.getElementById('spSocialStars');
          if (r) r.textContent = Number(j.rating).toFixed(1);
          if (c) c.textContent = j.count;
          if (s) s.innerHTML = spStarsHtml(j.rating);
        }).catch(function () {});
      }

      // ---- E. draft persistence -----------------------------------------
      var saveTimer = null;
      function saveDraftSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveDraft, 600); }
      function saveDraft() {
        if (bypass()) return;
        try {
          if (!state.product) return;
          // The product-type CARD value, not state.product — a tier pick
          // overwrites state.product with the blank's name ("Jersey Tee"),
          // which wouldn't match any card on restore.
          var cardSel = document.querySelector('.product-option.selected');
          var productKey = (cardSel && cardSel.dataset.value) || state.product;
          var sizes = {};
          document.querySelectorAll('.size-grid input').forEach(function (i) {
            if (parseInt(i.value) > 0) sizes[i.name] = i.value;
          });
          var fields = {};
          ['name', 'email', 'phone', 'company', 'details'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el && el.value) fields[id] = el.value;
          });
          localStorage.setItem(DRAFT_KEY, JSON.stringify({
            ts: Date.now(),
            product: productKey,
            service: state.service || '',
            tierProduct: tierPickApplied || null,
            tierGarment: state.garment || null,
            qtyBand: (spQtyBand && spQtyBand.id) || null,
            byo: spByoActive || undefined,
            colorId: (document.getElementById('catalogColorId') || {}).value || null,
            sizes: sizes,
            fields: fields,
          }));
        } catch (e) {}
      }
      function restoreBanner() {
        if (bypass()) return;
        var raw = null;
        try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) {}
        if (!raw) return;
        var d = null;
        try { d = JSON.parse(raw); } catch (e) { return; }
        if (!d || !d.product || (Date.now() - (d.ts || 0)) > DRAFT_TTL_MS) return;
        var form = document.getElementById('quoteForm');
        if (!form || document.getElementById('spDraftBar')) return;
        var totalQty = Object.values(d.sizes || {}).reduce(function (a, b) { return a + (parseInt(b) || 0); }, 0);
        var bar = document.createElement('div');
        bar.id = 'spDraftBar';
        bar.className = 'sp-draftbar';
        bar.innerHTML = '<span style="flex:1">' + t('quote.draft.back', 'Welcome back - we saved your draft') +
          ' (<b>' + d.product + (totalQty ? ' · ' + totalQty + '</b>' : '</b>') + ')</span>' +
          '<button type="button" id="spDraftResume" style="background:#1a1a1a;color:#fff">' + t('quote.draft.resume', 'Resume') + '</button>' +
          '<button type="button" id="spDraftFresh" style="background:transparent;border:1px solid #999 !important;color:#555">' + t('quote.draft.fresh', 'Start fresh') + '</button>';
        form.insertBefore(bar, form.firstChild);
        document.getElementById('spDraftFresh').addEventListener('click', function () {
          try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
          bar.remove();
        });
        document.getElementById('spDraftResume').addEventListener('click', function () {
          bar.remove();
          restoreDraft(d);
        });
      }
      function restoreDraft(d) {
        var card = [].slice.call(document.querySelectorAll('[onclick="selectProduct(this)"]'))
          .filter(function (el) { return el.dataset.value === d.product; })[0];
        if (card) selectProduct(card);
        if (d.qtyBand && typeof spSetQtyBandById === 'function') {
          // Chips paint async (tier-map fetch) — re-apply the band after.
          setTimeout(function () {
            spSetQtyBandById(d.qtyBand, state.garment, d.product);
            if (d.byo && typeof spActivateByo === 'function') {
              setTimeout(spActivateByo, 350);
            }
          }, 350);
        }
        Object.keys(d.sizes || {}).forEach(function (n) {
          var el = document.querySelector('.size-grid input[name="' + n + '"]');
          if (el) el.value = d.sizes[n];
        });
        if (typeof updateSizeTotal === 'function') updateSizeTotal();
        Object.keys(d.fields || {}).forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.value = d.fields[id];
        });
        if (d.service) {
          var m = [].slice.call(document.querySelectorAll('[onclick="selectService(this)"]'))
            .filter(function (el) { return (el.dataset.value || el.textContent).toLowerCase().indexOf(d.service.toLowerCase()) >= 0; })[0];
          if (m) selectService(m);
        }
        if (d.tierProduct) {
          // Re-apply the tier blank once the tier cards have painted — it
          // lands as a cart row (cart mode persists itself from there).
          setTimeout(function () {
            spApplyTierPick(d.tierProduct, d.tierGarment || state.garment);
          }, 700);
        }
      }

      // ---- F. preview teaser --------------------------------------------
      function teaserImgFor() {
        if (!catalogPick) return '';
        var cid = (document.getElementById('catalogColorId') || {}).value;
        var c = (catalogPick.colors || []).filter(function (x) { return x.color_id === cid; })[0];
        return imgUrl((c && c.mockup_front_url) || catalogPick.hero_image_url || '');
      }
      // The garment card carries the SAME "Customize & preview" button the
      // catalog flow uses (#spCustomizeBtn is physically relocated under the
      // photo, keeping all its existing state wiring). No novel drop-zone
      // pattern — though a file dragged onto the card still quietly works.
      function spTeaserActivePreset() {
        try {
          var ids = Object.values(presetByLocation || {});
          if (ids.length) return ids[0];
        } catch (e) {}
        return 'center-chest';
      }
      function spTeaserHasArt() {
        try {
          return Object.values(placementFiles || {}).some(function (f) { return f instanceof File; });
        } catch (e) { return false; }
      }
      function spTeaserLabel() {
        // Reflect "art attached, mockup not baked yet" on the shared button.
        // spMarkCustomized() overwrites this once a mockup exists — correct.
        var btn = document.getElementById('spCustomizeBtn');
        if (!btn || !document.getElementById('spPreviewTeaser')) return;
        var span = btn.querySelector('span');
        if (span && spTeaserHasArt() && span.textContent.indexOf('✓') === -1) {
          span.textContent = '✓ ' + t('quote.teaser.edit', 'Logo added - tap to adjust it on the garment');
        }
      }
      function renderTeaser() {
        var panel = document.querySelector('.mockup-panel');
        if (!panel) return;
        var el = document.getElementById('spPreviewTeaser');
        if (!el) {
          el = document.createElement('div');
          el.id = 'spPreviewTeaser';
          panel.insertBefore(el, panel.firstChild.nextSibling); // after the live-price strip
        }
        el.innerHTML = '<img src="' + teaserImgFor() + '" alt="" onerror="this.style.display=\'none\'">';
        // Relocate the standard customize button under the photo — same
        // element, same onclick, same state updates. Remember its home so
        // clearing the tier pick can put it back.
        var btn = document.getElementById('spCustomizeBtn');
        if (btn) {
          if (!btn.__spHome) btn.__spHome = { parent: btn.parentNode, next: btn.nextSibling };
          el.appendChild(btn);
          btn.style.display = 'flex';
          btn.style.margin = '0';
        }
        spTeaserLabel();
        // Quiet drag-and-drop bonus on the whole card (no visual promise).
        el.addEventListener('dragover', function (e) { e.preventDefault(); el.style.borderColor = '#1a1a1a'; });
        el.addEventListener('dragleave', function () { el.style.borderColor = '#eee'; });
        el.addEventListener('drop', function (e) {
          e.preventDefault();
          el.style.borderColor = '#eee';
          var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (f && typeof attachPlacementFile === 'function') attachPlacementFile(spTeaserActivePreset(), f);
        });
      }

      // "Customize & preview" with no artwork yet (single-product flow):
      // open the file picker instead of the old "add your artwork first"
      // alert — picking a file drops straight into the customizer below.
      if (typeof spLaunchCustomizer === 'function') {
        var _spLaunchCust = spLaunchCustomizer;
        spLaunchCustomizer = function () {
          var hasCart = false;
          try { hasCart = SinghsCart.count() > 0; } catch (e) {}
          if (!hasCart && !spTeaserHasArt()) {
            var input = document.querySelector('#placementUploadList input[type="file"]');
            if (input) { input.click(); return; }
          }
          _spLaunchCust();
        };
      }

      // Any placement upload while the teaser is live (tier flow) opens the
      // customize tool so the design lands ON the garment immediately.
      // Non-image files (PDF/AI/PSD) attach quietly — fabric can't preview
      // them; the rep renders those mockups after submission, as today.
      if (typeof attachPlacementFile === 'function') {
        var _attachPlacementFile = attachPlacementFile;
        attachPlacementFile = function (presetId, file) {
          _attachPlacementFile(presetId, file);
          spTeaserLabel();
          if (file && document.getElementById('spPreviewTeaser') &&
              String(file.type).indexOf('image/') === 0 &&
              typeof spLaunchCustomizer === 'function') {
            setTimeout(function () { spLaunchCustomizer(); }, 150);
          }
          saveDraftSoon();
        };
      }
      function syncTeaserImg() {
        var el = document.querySelector('#spPreviewTeaser img');
        if (el && catalogPick) { el.style.display = ''; el.src = teaserImgFor(); }
      }
      function removeTeaser() {
        var el = document.getElementById('spPreviewTeaser');
        if (!el) return;
        // Send the shared customize button back to its original spot in the
        // reassure card before tearing the teaser down.
        var btn = document.getElementById('spCustomizeBtn');
        if (btn && btn.__spHome && el.contains(btn)) {
          btn.style.margin = '';
          if (btn.__spHome.next && btn.__spHome.next.parentNode === btn.__spHome.parent) {
            btn.__spHome.parent.insertBefore(btn, btn.__spHome.next);
          } else {
            btn.__spHome.parent.appendChild(btn);
          }
        }
        el.remove();
      }

      // ---- started on the home page --------------------------------------
      // The fold's quote starter links here as
      //     /quote?garment=Hoodie&qty=b25&method=DTG
      // and this opens the form already on those answers. It does NOT invent
      // a new restore path: it hands restoreDraft() exactly the shape it
      // already takes from a saved draft -- product card value, quantity band
      // id, method card value -- so the three controls light up through the
      // same code the Resume button uses.
      //
      // Every value is checked against what is actually ON the page rather
      // than trusted: an unknown garment or band is dropped, not applied, so
      // a mangled or hand-edited link degrades to a normal empty form.
      // 'u5' stays accepted so an old homepage link still lands somewhere:
      // spSetQtyBandById maps it onto the smallest real band.
      // The old ids stay accepted: spSetQtyBandById lands them in the band that
      // covers that quantity now (b5 -> 6-11, b25 -> 24-49, b70 -> 50-99, b300 -> 200+).
      var URL_BANDS = ['u5', 'b6', 'b12', 'b24', 'b50', 'b100', 'b150', 'b200', 'b5', 'b10', 'b25', 'b70', 'b300'];
      function startFromUrl() {
        var sp;
        try { sp = new URLSearchParams(location.search); } catch (e) { return false; }
        var garment = sp.get('garment');
        var qty     = sp.get('qty');
        // ?qty=1..5 is not a 6+ band: ignored (1-5 pieces are ordered from the catalogue).
        if (qty && parseInt(qty, 10) >= 1 && parseInt(qty, 10) <= 5) qty = null;
        var method  = sp.get('method');
        if (!garment && !qty && !method) return false;
        // ?product= (a catalog deep link) and a live cart both out-rank this.
        if (bypass()) return false;

        // The homepage calculator's button sends its own vocabulary:
        // garment=tshirt|hoodie|longsleeve|hat, qty as a plain number, and
        // method=embroidery. None of that matched the card values or band
        // ids below, so the link opened an empty form (2026-12-12). Map the
        // short names onto the card values, and a number onto 'b<N>', which
        // spSetQtyBandById lands in the band that covers that quantity.
        var ALIAS = { tshirt: 'T-Shirt', hoodie: 'Hoodie', crewneck: 'Crewneck', polo: 'Polo', hat: 'Hat/Cap', cap: 'Hat/Cap',
                      joggers: 'Joggers/Sweatpants', tote: 'Tote Bag', longsleeve: 'Long Sleeve' };
        if (garment && ALIAS[String(garment).toLowerCase()]) garment = ALIAS[String(garment).toLowerCase()];
        if (qty && /^\d{1,5}$/.test(qty)) qty = 'b' + parseInt(qty, 10);

        var cards = [].slice.call(document.querySelectorAll('[onclick="selectProduct(this)"]'));
        var product = cards.filter(function (el) { return el.dataset.value === garment; })[0]
          ? garment : '';
        var band = (qty && (URL_BANDS.indexOf(qty) >= 0 || /^b\d{1,5}$/.test(qty))) ? qty : null;
        var svcCards = [].slice.call(document.querySelectorAll('[onclick="selectService(this)"]'));
        var svcHit = svcCards.filter(function (el) {
          return (el.dataset.value || '').toLowerCase() === String(method || '').toLowerCase(); })[0];
        var service = svcHit ? svcHit.dataset.value : '';

        if (!product && !band && !service) return false;
        restoreDraft({ product: product, qtyBand: band, service: service,
                       sizes: {}, fields: {} });
        try {
          if (window.gtag) window.gtag('event', 'quote_started_from_home',
            { garment: product || '(none)', qty: band || '(none)', method: service || '(none)' });
        } catch (e) {}
        return true;
      }

      window.spSyncReveal = syncReveal;

      // ---- boot -----------------------------------------------------------
      window.addEventListener('load', function () {
        // Social proof helps every path — catalog deep-links and cart
        // mode included. Everything else stays type-first-flow only.
        insertSocial();
        if (bypass()) return;
        syncReveal();
        // A quote started on the home page wins over the saved-draft banner:
        // the visitor just told us what they want, in this click.
        if (!startFromUrl()) restoreBanner();
        var form = document.getElementById('quoteForm');
        if (form) {
          form.addEventListener('input', saveDraftSoon);
          form.addEventListener('change', saveDraftSoon);
        }
      });
    })();
