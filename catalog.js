// Extracted from catalog.html (was the main inline <script> block). Loaded with
// defer; shared by the EN page and its /fr/ mirror so it is parsed from cache.
// =========================================================================
  // Catalog state
  // =========================================================================
  // =========================================================================
  // Cart — shared with quote.html via sessionStorage. Items live for the
  // browser session (cleared on tab close). Multi-item quotes use this;
  // single-product ?product= URLs still work the old way for backwards
  // compatibility — the cart just stays empty.
  // =========================================================================
  // Cart abandonment recovery: a stable cart_id lives in localStorage so
  // the same browser keeps the same row across tab closes. After every
  // SinghsCart mutation we debounce-sync to /api/carts/upsert. If a
  // visitor enters their email on /quote and doesn't submit, the daily
  // sweeper emails them a recovery link.
  function getCartId() {
    var k = 'singhsCartId_v1';
    var existing = null;
    try { existing = localStorage.getItem(k); } catch(e){}
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    var id = '';
    try {
      if (window.crypto && crypto.randomUUID) id = crypto.randomUUID().replace(/-/g, '');
    } catch(e){}
    if (!id) id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    try { localStorage.setItem(k, id); } catch(e){}
    return id;
  }
  let SINGHS_CART_ID = getCartId();

  // Recovery-email link handling: when the URL has ?cart=<id>, hydrate
  // sessionStorage from /api/carts/<id> + adopt that cart_id as ours so
  // subsequent syncs target the same row. The query string is stripped
  // afterwards so reloads / bookmarks don't keep re-triggering it.
  (function hydrateFromRecoveryLink() {
    try {
      const params = new URLSearchParams(location.search);
      const recoverId = params.get('cart');
      if (!recoverId || !/^[a-zA-Z0-9_-]{8,64}$/.test(recoverId)) return;
      // Don't re-hydrate if we already restored this cart.
      if (sessionStorage.getItem('singhsCartHydrated') === recoverId) return;
      fetch('https://singhsprint-crm.vercel.app/api/carts/' + encodeURIComponent(recoverId))
        .then(r => r.ok ? r.json() : null)
        .then(d => {
          if (d && Array.isArray(d.items) && d.items.length > 0) {
            sessionStorage.setItem('singhsCart_v1', JSON.stringify({ items: d.items }));
            sessionStorage.setItem('singhsCartHydrated', recoverId);
            localStorage.setItem('singhsCartId_v1', recoverId);
            SINGHS_CART_ID = recoverId;
            // Strip ?cart=... so reloads don't re-fire this path.
            params.delete('cart');
            const q = params.toString();
            history.replaceState({}, '', location.pathname + (q ? '?' + q : '') + location.hash);
            renderCartBar();
            // Subtle toast so they know their cart came back.
            showCartToast({ brand: '✓ Cart restored', style_number: '- ' + d.items.length + ' item' + (d.items.length === 1 ? '' : 's') });
          }
        })
        .catch(function(){});
    } catch(e) {}
  })();
  let _cartSyncTimer = null;
  function queueCartSync() {
    if (_cartSyncTimer) clearTimeout(_cartSyncTimer);
    _cartSyncTimer = setTimeout(function () {
      try {
        var c = JSON.parse(sessionStorage.getItem('singhsCart_v1') || '{"items":[]}');
        fetch('https://singhsprint-crm.vercel.app/api/carts/upsert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cart_id: SINGHS_CART_ID, items: c.items || [], source_url: location.href }),
          keepalive: true,
        }).catch(function(){});
      } catch(e){}
    }, 800);
  }

  // Pick the most natural default placement for a freshly-added cart
  // item. Mirrors the (more elaborate) PLACEMENT_GROUPS_BY_GARMENT map in
  // quote.html, but we only need the FIRST option per garment here — the
  // quote page lets the customer add more.
  function _defaultPlacementForGarment(g) {
    const M = {
      hat: 'cap-front',
      tote: 'bag-front',
      joggers: 'leg-left-hip',
      shorts: 'leg-left-hip',
      scrub_pants: 'leg-left-hip',
      apron: 'apron-chest',
      vest: 'center-chest',
      hivis: 'center-chest',
      coverall: 'left-chest',
      chef_coat: 'left-chest',
      scrub_top: 'left-chest',
      lab_coat: 'left-chest',
      polo: 'left-chest',
      workshirt: 'left-chest',
      performance_shirt: 'left-chest'
    };
    return M[g] || 'center-chest';
  }

  // ===== SP_CART_LINE_KEY_START — extracted by
  // scripts/check-bulk-qualification.mjs. Pure: no DOM, no state.
  // Line identity for the cart. Mirrors quote.js's spDesignKey so the two
  // files agree on what "the same design" means; keep them in step.
  function spCartDesignKey(it) {
    const pd = it && it.placement_designs;
    if (pd && typeof pd === 'object') {
      const ks = Object.keys(pd).filter(k => pd[k] && pd[k].path);
      if (ks.length) { ks.sort(); return ks.map(k => k + ':' + pd[k].path).join('+'); }
    }
    if (it && it.design_path) return 'd:' + it.design_path;
    return 'noart';
  }
  function spCartLineKey(it) {
    const pl = Array.isArray(it && it.placements) ? it.placements.slice().sort().join(',') : '';
    const m  = String((it && it.decoration_type) || '').toLowerCase();
    return [
      String((it && it.product_id) || ''),
      String((it && it.color_id) || ''),
      m, pl,
      spCartDesignKey(it),
      (it && it.neck_tag) ? 'nt' : '',
      // A sample is its own line (2026-12-07): adding 25 of a tee must not
      // turn the sample beside it into 26, and a second identical sample is
      // still one sample.
      (it && it.is_sample === true) ? 'sample' : '',
      // A single (1-5) carries its own price: never merged into another line.
      (it && it.is_single === true) ? 'single:' + Date.now() + ':' + Math.random() : '',
      // A mixed line is also WHICH spot is stitched: left chest stitched with
      // a printed back is not the same garment as the reverse.
      (m === 'mixed' && it.placement_methods && typeof it.placement_methods === 'object')
        ? Object.keys(it.placement_methods).sort().map(function (k) { return k + ':' + it.placement_methods[k]; }).join(',')
        : ''
    ].join('|');
  }
  // The RUN this modal's line would join: pieces of the same product on the
  // same press with the same placements already in the cart, any colour,
  // plus what is being added. Mirrors quote.js's spBulkGroupKey minus the
  // design — the modal cannot know its artwork until it is uploaded, and a
  // line with no artwork groups with the others there too. This is what the
  // modal PRICES at once the run clears five, so three black caps already in
  // the cart and two white ones here read as one five-piece embroidery run,
  // which is what the engine will charge and what the quote page will show.
  function spCartRunQty(items, productId, method, placementsKey, adding) {
    var press = String(method || 'dtf').toLowerCase() === 'embroidery' ? 'embroidery' : 'dtf';
    var inCart = 0;
    (items || []).forEach(function (it) {
      if (!it || it.is_byo) return;
      if (String(it.product_id || '') !== String(productId || '')) return;
      var m = String(it.decoration_type || '').toLowerCase() === 'embroidery' ? 'embroidery' : 'dtf';
      if (m !== press) return;
      var pl = Array.isArray(it.placements) ? it.placements.filter(function (p) { return p !== 'neck-tag'; }).slice().sort().join(',') : '';
      if (pl !== placementsKey) return;
      inCart += Number(it.qty) || 0;
    });
    return { inCart: inCart, run: inCart + (Number(adding) || 0) };
  }
  // ===== SP_CART_LINE_KEY_END

  const SinghsCart = {
    key: 'singhsCart_v1',
    read() { try { return JSON.parse(sessionStorage.getItem(this.key) || '{"items":[]}'); } catch(e){ return {items:[]}; } },
    write(c) { try { sessionStorage.setItem(this.key, JSON.stringify(c)); } catch(e){} renderCartBar(); queueCartSync(); try { window.dispatchEvent(new Event('singhsCartChange')); } catch(e){} },
    add(item) {
      const c = this.read();
      // Default placements/sides on add — garment-aware so a cap defaults
      // to ['cap-front'] not ['center-chest']. The /quote page lets the
      // customer edit per-item from there.
      if (!Array.isArray(item.placements) || item.placements.length === 0) {
        item.placements = [_defaultPlacementForGarment(item.garment_type)];
      }
      item.sides = item.placements.length;
      // A cart LINE is one garment in one colour carrying one print. The key
      // used to be product + colour alone, and on a hit only `qty` was
      // incremented, so a second add silently (a) threw away the incoming
      // placements, design_url and design_path, and (b) merged two different
      // prints into one line that then cleared the 5-piece bulk floor.
      //
      // Measured on the live engine 2026-10-17 (Gildan 64000, DTF, left
      // chest): 3 white of design A then 2 white of design B merged to one
      // line of 5 and billed 5 x $18.95 = $94.75, where two runs of 3 and 2
      // price at $24.95 = $124.75. $30 under, and production received one
      // file and would have printed five of it.
      //
      // Colour stays in the key so each colourway keeps its own line and its
      // own mockup. It is deliberately NOT in the bulk-qualification key over
      // in quote.js (spBulkGroupKey): three white and two black of one print
      // are two lines but one five-piece run.
      const dup = c.items.find(x => spCartLineKey(x) === spCartLineKey(item));
      if (dup && item.is_sample === true) { /* that sample is already in the cart */ }
      else if (dup) dup.qty = (dup.qty || 0) + (item.qty || 0);
      else c.items.push(item);
      this.write(c);
    },
    count() { return this.read().items.length; },
    // Samples are not units of an order (2026-12-07).
    totalUnits() { return this.read().items.reduce((s, i) => s + (i && i.is_sample === true ? 0 : (Number(i.qty) || 0)), 0); },
    samples() { return this.read().items.filter((i) => i && i.is_sample === true).length; },
  };
  // The header's cart count (components.js refreshCartCount) reads window.SinghsCart. A top-level `const`
  // is not a property of window, so on the catalogue the count stayed hidden however much was in the cart
  // (it only ever showed on /quote, where the cart is a `var`). 2026-12-11.
  try { window.SinghsCart = SinghsCart; } catch (e) {}

  function renderCartBar() {
    const bar = document.getElementById('cartBar');
    if (!bar) return;
    const n = SinghsCart.count();
    if (n === 0) { bar.classList.remove('open'); return; }
    bar.classList.add('open');
    document.getElementById('cartCount').textContent = n;
    const units = SinghsCart.totalUnits();
    // #cartUnits lives inside the label and is rewritten below, so it is not
    // written here: after one pass through the under-floor branch it does
    // not exist, and a bare .textContent on null would stop the bar dead.
    // Under the floor, the bar stops saying "units in your quote" and says
    // how far from five the ORDER is — any item closes the gap. The minimum
    // is per order; a bar that only counts this product would re-teach the
    // per-item reading the card copy just stopped giving.
    // Since 2026-12-07 the minimum is per PRODUCT (5 printed, 10 embroidered,
    // across colours) and one piece is a sample. The bar names the first
    // product still short; nothing short means no meter at all.
    const _short = (typeof window.spMinimumProblems === 'function') ? window.spMinimumProblems(SinghsCart.read().items) : [];
    const _samples = SinghsCart.samples();
    const meter = _short.length
      ? { met: false, short: _short[0].short, total: _short[0].pieces, min: _short[0].min, filled: Math.min(_short[0].min, _short[0].pieces), label: _short[0].label }
      : null;
    const label = bar.querySelector('.cart-bar__label');
    const ctaLong = bar.querySelector('.cta-long');
    const ctaShort = bar.querySelector('.cta-short');
    const _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    if (meter && !meter.met) {
      bar.classList.add('is-short');
      bar.classList.remove('is-met');
      bar.dataset.short = String(meter.short);
      if (label) label.innerHTML =
        '<span class="cart-bar__meter-long">' +
          (_t('cat.cart.meter.item') || '{item}: <strong>{n}</strong> of {min}')
            .replace(/\{item\}/g, meter.label).replace(/\{n\}/g, meter.total).replace(/\{min\}/g, meter.min) +
        '</span><span class="cart-bar__meter-short">' +
          (_t('cat.cart.meter.item.phone') || '<strong>{n}</strong>/{min}')
            .replace(/\{n\}/g, meter.total).replace(/\{min\}/g, meter.min) +
        '</span>' +
        ' <span class="cart-bar__pips" aria-hidden="true">' + pipsHtml(meter) + '</span>';
      if (ctaLong)  ctaLong.textContent  = (_t('cat.cart.meter.item.cta') || 'Add {short} more of it, or make it a sample →').replace(/\{short\}/g, meter.short);
      if (ctaShort) ctaShort.textContent = (_t('cat.cart.meter.short') || 'Add {short} more').replace(/\{short\}/g, meter.short);
    } else {
      bar.classList.remove('is-short');
      delete bar.dataset.short;
      // Once every product clears its minimum the tag STAYS, as met: a tag
      // that vanishes the moment it is satisfied reads as the rule having
      // been dropped (owner, 2026-10-17). Per product since 2026-12-07, so
      // it says "minimums met" with no single number.
      if (units > 0) bar.classList.add('is-met'); else bar.classList.remove('is-met');
      const _metBit = units > 0 ? ' <span class="cart-bar__met">' + (_t('cat.cart.met.items') || '· minimums met ✓') + '</span>' : '';
      const _sampleBit = _metBit + (_samples > 0
        ? ' <span class="cart-bar__met">· ' + (_samples === 1 ? (_t('cat.cart.sample.one') || '1 sample') : (_t('cat.cart.sample.many') || '{n} samples').replace(/\{n\}/g, _samples)) + '</span>'
        : '');
      if (label) label.innerHTML =
        (units > 0 ? '<strong id="cartUnits">' + units + '</strong> ' : '') +
        '<span class="cart-bar__label-suffix" data-i18n="cat.cart.units">' + (_t('cat.cart.units') || 'units in your quote') + '</span>' +
        '<span class="cart-bar__label-suffix-short" data-i18n="cat.cart.units.short">' + (_t('cat.cart.units.short') || 'in cart') + '</span>' +
        _sampleBit;
      if (ctaLong)  ctaLong.textContent  = _t('cat.cart.cta') || 'Continue to quote →';
      if (ctaShort) ctaShort.textContent = _t('cat.cart.cta.short') || 'Quote →';
    }
  }
  function pipsHtml(meter) {
    let s = '';
    for (let i = 0; i < meter.min; i++) s += '<i class="pip' + (i < meter.filled ? ' on' : '') + '"></i>';
    return s;
  }

  // Samples on/off (components.js SP_SAMPLES_ENABLED, from the OS registry).
  function spSamplesOnNow() { return typeof window.spSamplesOn === 'function' && window.spSamplesOn(); }
  // Singles on (components.js, from the OS registry): the settings, else null.
  function spSinglesNow() { return (typeof window.spSinglesOn === 'function' && window.spSinglesOn()) ? window.SP_SINGLES : null; }
  // The quantities under the minimum the catalogue may sit on: 1-5 with singles, 1 with samples.
  function spUnderMinOk(n) { return (n >= 1 && n <= 5 && !!spSinglesNow()) || (n === 1 && spSamplesOnNow()); }
  // The Sample rung on the quantity ladder, and the lines that offer a sample,
  // exist only while samples are on. Runs at load and again when the registry answers.
  function spPaintSamplesSwitch() {
    var on = spSamplesOnNow();
    var singles = !!spSinglesNow();
    // The 1 rung is the single (or, singles off, the sample); 2 is singles only.
    try { document.querySelectorAll('.qty-tier[data-qty="1"]').forEach(function (b) { var v = on || singles; b.hidden = !v; b.style.display = v ? '' : 'none'; b.textContent = singles ? '1' : ((typeof SP_LANG !== 'undefined' && SP_LANG.t && SP_LANG.t('cat.qty.sample')) || 'Sample'); if (singles) b.removeAttribute('data-i18n'); }); } catch (_) {}
    // "From 1 piece on in-stock Comfort Colors · 6 on everything else"
    try {
      var tr0 = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : null;
      document.querySelectorAll('[data-i18n="cat.hero.meta3"],[data-i18n="cat.hero.meta3.singles"]').forEach(function (el) {
        el.setAttribute('data-i18n', singles ? 'cat.hero.meta3.singles' : 'cat.hero.meta3');
        var v = tr0 && tr0(el.getAttribute('data-i18n'));
        if (v) el.innerHTML = v;
        else if (singles) el.innerHTML = '<strong>From 1 piece</strong> on in-stock Comfort Colors \u00b7 6 on everything else';
      });
    } catch (_) {}
    try {
      var tr = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : null;
      if (tr) ['cat.hero.meta3', 'home.faq.a2', 'quote.order.minqty.note'].forEach(function (k) {
        document.querySelectorAll('[data-i18n="' + k + '"]').forEach(function (el) { var v = tr(k); if (v) el.innerHTML = v; });
      });
    } catch (_) {}
    try {
      if (typeof state !== 'undefined' && state && typeof setQty === 'function' && state.qty <= 5) {
        // Registry answered: a 1-5 link stays on singles, else goes up to the minimum.
        if (spUnderMinOk(state.qty)) setQty(state.qty); else setQty(catMinOrder());
      }
    } catch (_) {}
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', spPaintSamplesSwitch); else spPaintSamplesSwitch();
    document.addEventListener('sp:site-minimums', spPaintSamplesSwitch);
  }

  // The detail modal's meter: the order as it would stand AFTER this add.
  // Reads the modal's own qty (never state.qty — see dmczCurrentQty).
  // Per product since 2026-12-07: what THIS line needs, or that it is a
  // sample. Says nothing once the line is fine.
  function renderOrderMeter() {
    const host = document.getElementById('dmOrderMeter');
    if (!host) return;
    const inp = document.getElementById('detailModalQtyInput');
    const adding = Math.max(0, parseInt(inp && inp.value, 10) || 0);
    const _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    if (adding === 1 && spSamplesOnNow()) {
      host.className = 'dm-order-meter is-met';
      host.innerHTML = '<span>' + (_t('cat.detail.meter.sample') || '<strong>Sample:</strong> one decorated piece, no price shown. It goes in as a sample request with your cart.') + '</span>';
      return;
    }
    let floor = 0;
    try { floor = dmczMinLineQty(_detailProduct); } catch (_) {}
    if (!floor || adding >= floor) { host.className = 'dm-order-meter'; host.innerHTML = ''; return; }
    host.className = 'dm-order-meter is-short';
    host.innerHTML = '<span>' + (_t('cat.detail.meter.min') || 'Add at least <strong>{min}</strong> of this item (the minimum counts every colour already in your cart), or pick 1 for a sample.')
      .replace(/\{min\}/g, floor) + '</span>';
  }
  window.addEventListener('singhsCartChange', renderOrderMeter);
  // Both surfaces build their sentences in code, so a language switch has to
  // re-run them; applyLang() only re-fills data-i18n nodes.
  document.addEventListener('sp-lang-change', function () { renderCartBar(); renderOrderMeter(); });

  function showCartToast(item) {
    const t = document.getElementById('cartToast');
    if (!t) return;
    const _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    t.innerHTML = '<strong>' + (_t('cat.toast.added') || '✓ Added to quote') + '</strong> · ' + (item.brand || '') + ' ' + (item.style_number || '');
    t.classList.add('show');
    clearTimeout(showCartToast._tid);
    showCartToast._tid = setTimeout(function(){ t.classList.remove('show'); }, 1800);
  }

  function goToQuote() { window.location.href = '/quote'; }

  // ===== SP_ADDED_CARD_START
  // "Added to your quote" (2026-12-11). The only sign of an add used to be a
  // 1.8 second toast and a thin bar at the foot of the page, and the product
  // window closing: customers read that as nothing having happened. Now the
  // add is confirmed in a card over the page: what went in (the mockup when
  // there is one), and two ways on: finish the quote, or keep shopping.
  // Several adds in one go (one colour each) are shown as one card.
  var _spAdded = { lines: [], timer: null };
  function spAddedEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
  function spAddedLine(payload, qty) {
    var m = (payload && Array.isArray(payload.mockups) && payload.mockups[0] && payload.mockups[0].url) || '';
    return {
      title: [payload && payload.brand, payload && payload.style_number].filter(Boolean).join(' ') || (payload && payload.name) || '',
      colour: String((payload && payload.color_name) || '').replace(/_\d+$/, ''),
      qty: qty,
      img: m || (payload && payload.hero_url) || '',
      mockup: !!m
    };
  }
  function spShowAdded(payload, qty) {
    _spAdded.lines.push(spAddedLine(payload || {}, qty));
    clearTimeout(_spAdded.timer);
    _spAdded.timer = setTimeout(spRenderAdded, 0);
  }
  function spCloseAdded() {
    var el = document.getElementById('spAdded');
    if (el) el.classList.remove('open');
    _spAdded.lines = [];
    document.removeEventListener('keydown', spAddedKey);
  }
  function spAddedKey(ev) { if (ev.key === 'Escape') spCloseAdded(); }
  function spRenderAdded() {
    var lines = _spAdded.lines.slice();
    if (!lines.length) return;
    var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    var fr = location.pathname.indexOf('/fr/') === 0 || location.pathname === '/fr';
    var el = document.getElementById('spAdded');
    if (!el) {
      el = document.createElement('div');
      el.id = 'spAdded';
      el.className = 'sp-added';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-labelledby', 'spAddedH');
      el.addEventListener('click', function (ev) { if (ev.target === el) spCloseAdded(); });
      document.body.appendChild(el);
    }
    var pcs = _t('cat.added.pcs') || 'pcs';
    var rows = lines.map(function (l) {
      return '<div class="sp-added__row">' +
        (l.img ? '<img class="sp-added__img" src="' + spAddedEsc(l.img) + '" alt="" loading="eager">' : '<span class="sp-added__img"></span>') +
        '<div class="sp-added__txt"><strong>' + spAddedEsc(l.title) + '</strong>' +
        '<span>' + spAddedEsc([l.colour, l.qty + ' ' + pcs].filter(Boolean).join(' · ')) + '</span>' +
        (l.mockup ? '<span class="sp-added__ok">' + spAddedEsc(_t('cat.added.mockup') || 'Your mockup is saved with it') + '</span>' : '') +
        '</div></div>';
    }).join('');
    var nCart = 0;
    try { nCart = SinghsCart.count(); } catch (e) {}
    var inCart = nCart > lines.length
      ? '<p class="sp-added__more">' + spAddedEsc((_t('cat.added.incart') || '{n} items in your quote now').replace(/\{n\}/g, nCart)) + '</p>'
      : '';
    el.innerHTML = '<div class="sp-added__card">' +
      '<button type="button" class="sp-added__x" aria-label="' + spAddedEsc(_t('cat.added.keep') || 'Keep shopping') + '" data-added-close>&times;</button>' +
      '<h2 id="spAddedH" class="sp-added__h"><span aria-hidden="true">&#10003;</span> ' + spAddedEsc(_t('cat.added.h') || 'Added to your quote') + '</h2>' +
      rows + inCart +
      '<a class="sp-added__go" href="' + (fr ? '/fr/quote' : '/quote') + '" data-sp-track="catalog_added_finish">' + spAddedEsc(_t('cat.added.finish') || 'Finish my quote') + ' &rarr;</a>' +
      '<button type="button" class="sp-added__keep" data-added-close>' + spAddedEsc(_t('cat.added.keep') || 'Keep shopping') + '</button>' +
      '<p class="sp-added__fine">' + spAddedEsc(_t('cat.added.fine') || 'No payment needed to get your quote.') + '</p>' +
      '</div>';
    Array.prototype.forEach.call(el.querySelectorAll('[data-added-close]'), function (b) { b.addEventListener('click', spCloseAdded); });
    el.classList.add('open');
    document.addEventListener('keydown', spAddedKey);
    var go = el.querySelector('.sp-added__go');
    if (go) { try { go.focus({ preventScroll: true }); } catch (e) {} }
    if (window.spTrack) { try { window.spTrack('catalog_added_shown', { lines: lines.length }); } catch (e) {} }
  }
  // ===== SP_ADDED_CARD_END

  // 2026-05-24 — Cart-bar touch fallback + tap-feedback animation.
  //
  // Touch fallback: the entire pill (`#cartBar`) is an <a href="/quote">,
  // but iOS Safari can still drop the native click when the anchor sits
  // inside a position:fixed container that just transitioned
  // (display:none → display:flex via the `.open` class). The touchend
  // handler is the safety net — explicitly preventDefault any iOS
  // touch heuristic and force-navigate. Idempotent with native click.
  //
  // Tap feedback: on pointerdown we add `.is-tapped` so the CSS
  // keyframe (yellow ring + count-badge pop + arrow glide) plays.
  // We start it on pointerdown rather than click so the animation
  // begins THE INSTANT the user touches — by the time the browser
  // navigates, the user has already seen the response. The class is
  // auto-removed after 500ms so re-taps re-trigger cleanly.
  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.getElementById('cartBar');
    if (!bar) return;

    function flashTap() {
      bar.classList.remove('is-tapped');
      // Force a reflow so re-adding the class restarts the animation
      // even if a previous one is still playing.
      void bar.offsetWidth;
      bar.classList.add('is-tapped');
      clearTimeout(flashTap._tid);
      flashTap._tid = setTimeout(function () {
        bar.classList.remove('is-tapped');
      }, 500);
    }

    // Pointerdown fires immediately on touch OR mouse-down — earliest
    // possible visual ack. addEventListener so it composes with the
    // native :active pseudo-class without conflict.
    bar.addEventListener('pointerdown', flashTap);

    // Touch fallback nav for iOS edge case (see comment above).
    bar.addEventListener('touchend', function (ev) {
      if (ev.cancelable) ev.preventDefault();
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      try { window.location.assign(bar.getAttribute('href') || '/quote'); }
      catch (e) { window.location.href = '/quote'; }
    }, { passive: false });
  });

  // =====================================================================
  // Product detail modal — opened by the "View details ↗" link on each
  // card. Shows the full color grid (sized swatches + names), per-color
  // sizes_in_stock, weight, garment type, and lets the customer add to
  // cart in their picked color without leaving the catalog view.
  // =====================================================================
  let _detailProduct = null;
  let _detailColorIdx = 0;
  let _detailGalleryIdx = 0;  // 0=front, 1=back, 2=side (only views with a URL render)
  // S&S sends product descriptions as a single HTML <ul>. Parse into clean
  // text bullets so we can render them in our own style (no foreign HTML
  // injection, no <ul>-inside-modal weirdness, no &amp; / &nbsp; artifacts).
  //
  // 2026-11-20: a supplier description is a web page fragment, not a spec
  // sheet. SanMar's Gildan 18500 carries a "Find Your ATC Comparable Style"
  // button and the <style> block that dresses it, and stripping the tags left
  // the stylesheet behind as text: ".atc-btn {", "padding: 10px 20px;", "}" each
  // became a tech spec. _stripSpecCode drops <style>/<script> WITH their
  // contents before anything is read, and _isSpecNoise drops any line that is
  // still CSS or a supplier's own cross-sell link, whichever path found it.
  function _stripSpecCode(html) {
    return String(html == null ? '' : html)
      .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
      .replace(/<(style|script)\b[^>]*>[\s\S]*$/i, ' ')      // never closed: everything after it is code
      .replace(/<!--[\s\S]*?-->/g, ' ');
  }
  function _isSpecNoise(line) {
    var t = String(line == null ? '' : line).trim();
    if (!t) return true;
    if (/^[{}]+;?$/.test(t)) return true;                                  // a lone brace
    if (/^[.#@:\w][^{};]*\{[^}]*\}?$/.test(t) && /[.#@:]|^\w+\s*\{/.test(t)) return true;  // ".atc-btn {", "a:hover { ... }"
    // Lower-case on purpose: CSS properties are, and "Weight: 13.3 oz;" is not.
    if (/^-{0,2}[a-z][a-z-]*\s*:\s*[^;]{1,120};$/.test(t)) return true;    // "padding: 10px 20px;""
    if (/^find your\b.*\bcomparable style\b/i.test(t)) return true;       // the supplier's cross-sell link
    return false;
  }
  function parseSpecBullets(descHtml) {
    if (!descHtml || typeof descHtml !== 'string') return [];
    const tmp = document.createElement('div');
    tmp.innerHTML = _stripSpecCode(descHtml);
    const lis = tmp.querySelectorAll('li');
    return Array.from(lis).map(li => (li.textContent || '').trim()).filter(t => t && !_isSpecNoise(t));
  }
  // =====================================================================
  // IN-MODAL PRODUCT CUSTOMIZER
  // ---------------------------------------------------------------------
  // Lets the customer pick a print method, choose placements, upload
  // artwork per placement and see a live all-in price BEFORE adding to
  // the quote. Lookup tables (DMCZ_*) are copied verbatim from quote.html
  // (placementPresets / PLACEMENT_GROUPS_BY_GARMENT + helpers) so the cart
  // item shape matches exactly what /quote and the CRM expect.
  // =====================================================================
  var DMCZ_placementPresets = {
    'left-chest':   { loc: 'front',        size: 'left-chest',  cx: 0.62, cy: 0.32, label: 'Left Chest',        desc: '~3-4" - logo / pocket', sil:'shirt-front', rect:{x:25,y:14,w:6, h:5}  }, // the wearer's left: the right of a front photo (2026-12-14)
    'center-chest': { loc: 'front',        size: 'medium',      cx: 0.50, cy: 0.40, label: 'Center Chest',      desc: '~7" mid-chest',         sil:'shirt-front', rect:{x:14,y:17,w:14,h:10} },
    'full-front':   { loc: 'front',        size: 'large',       cx: 0.50, cy: 0.50, label: 'Full Front',        desc: '~11" chest panel',      sil:'shirt-front', rect:{x:11,y:14,w:20,h:18} },
    'oversized':    { loc: 'front',        size: 'xl',          cx: 0.50, cy: 0.58, label: 'Oversized Front',   desc: '~18" chest to waist',   sil:'shirt-front', rect:{x:9, y:12,w:24,h:28} },
    'back-top':     { loc: 'back',         size: 'small',       cx: 0.50, cy: 0.22, label: 'Top Back',          desc: 'Under collar, ~5"',     sil:'shirt-back',  rect:{x:15,y:10,w:12,h:5}  },
    'back-across':  { loc: 'back',         size: 'large',       cx: 0.50, cy: 0.42, label: 'Across Back',       desc: '~12" upper back',       sil:'shirt-back',  rect:{x:11,y:15,w:20,h:16} },
    'back-full':    { loc: 'back',         size: 'xl',          cx: 0.50, cy: 0.55, label: 'Full Back',         desc: '~18" full panel',       sil:'shirt-back',  rect:{x:9, y:12,w:24,h:28} },
    'left-sleeve':  { loc: 'left-sleeve',  size: 'left-chest',  cx: 0.78, cy: 0.32, label: 'Left Sleeve',       desc: 'Bicep, small hit',      sil:'shirt-front', rect:{x:35,y:13,w:4, h:5}  },
    'right-sleeve': { loc: 'right-sleeve', size: 'right-chest', cx: 0.22, cy: 0.32, label: 'Right Sleeve',      desc: 'Bicep, small hit',      sil:'shirt-front', rect:{x:3, y:13,w:4, h:5}  },
    'hood':         { loc: 'front',        size: 'small',       cx: 0.50, cy: 0.12, label: 'Hood',              desc: 'On the hood itself',    sil:'hoodie',      rect:{x:17,y:1, w:8, h:4}  },
    // Inside-neck tag. A real placement so it gets a chip, an artwork slot and
    // a preview through the same code as every other location — but `addon`
    // marks it as priced by its own flat per-piece rate, NOT by the placement
    // machinery. dmczPricingPlacements() strips it before anything reaches
    // /api/pricing, or the engine would bill it as a print side and look up an
    // embroidery multiplier it has no business having.
    'neck-tag':     { loc: 'neck',         size: 'small',       cx: 0.50, cy: 0.30, label: 'Inside Neck Tag',   desc: 'Printed inside the collar, not stitched', sil:'shirt-back',  rect:{x:16,y:6, w:10,h:5}, addon: 'neck_tag' },
    'cap-front':       { loc: 'front', size: 'medium',      cx: 0.50, cy: 0.45, label: 'Cap Front',        desc: 'Front panel, ~3"',     sil:'cap', rect:{x:16,y:18,w:10,h:7} },
    'cap-left-side':   { loc: 'front', size: 'left-chest',  cx: 0.80, cy: 0.45, label: 'Left Side Panel',  desc: 'Side hit, ~2"',        sil:'cap', rect:{x:30,y:22,w:6, h:5} },
    'cap-right-side':  { loc: 'front', size: 'right-chest', cx: 0.20, cy: 0.45, label: 'Right Side Panel', desc: 'Side hit, ~2"',        sil:'cap', rect:{x:6, y:22,w:6, h:5} },
    'cap-back':        { loc: 'back',  size: 'small',       cx: 0.50, cy: 0.45, label: 'Back Panel',       desc: 'Behind closure',       sil:'cap', rect:{x:18,y:25,w:6, h:4} },
    'cap-brim':        { loc: 'front', size: 'small',       cx: 0.50, cy: 0.85, label: 'Brim',             desc: 'Underside / top edge', sil:'cap', rect:{x:16,y:29,w:10,h:3} },
    'bag-front':       { loc: 'front', size: 'medium',      cx: 0.50, cy: 0.45, label: 'Front of Bag',  desc: 'Main panel print',     sil:'bag', rect:{x:13,y:22,w:16,h:14} },
    'bag-back':        { loc: 'back',  size: 'medium',      cx: 0.50, cy: 0.45, label: 'Back of Bag',   desc: 'Reverse panel',        sil:'bag', rect:{x:13,y:22,w:16,h:14} },
    'bag-pocket':      { loc: 'front', size: 'small',       cx: 0.50, cy: 0.65, label: 'Front Pocket',  desc: 'Small logo, ~3"',      sil:'bag', rect:{x:17,y:35,w:8, h:6}  },
    'leg-left-hip':    { loc: 'front', size: 'small',       cx: 0.35, cy: 0.20, label: 'Left Hip',      desc: 'Small logo at hip',    sil:'pants', rect:{x:13,y:9, w:6, h:4} },
    'leg-right-hip':   { loc: 'front', size: 'small',       cx: 0.65, cy: 0.20, label: 'Right Hip',     desc: 'Small logo at hip',    sil:'pants', rect:{x:23,y:9, w:6, h:4} },
    'leg-back-pocket': { loc: 'back',  size: 'small',       cx: 0.40, cy: 0.30, label: 'Back Pocket',   desc: 'Back-pocket logo',     sil:'pants', rect:{x:14,y:14,w:6, h:4} },
    'leg-side':        { loc: 'front', size: 'medium',      cx: 0.35, cy: 0.55, label: 'Leg Side',      desc: 'Vertical stripe',      sil:'pants', rect:{x:13,y:18,w:5, h:18} },
    'apron-chest':     { loc: 'front', size: 'medium',      cx: 0.50, cy: 0.20, label: 'Chest',         desc: 'Upper bib area',       sil:'apron', rect:{x:14,y:12,w:14,h:8}  },
    'apron-pocket':    { loc: 'front', size: 'small',       cx: 0.50, cy: 0.55, label: 'Pocket',        desc: 'On the front pocket',  sil:'apron', rect:{x:16,y:28,w:10,h:6}  },
    'apron-full':      { loc: 'front', size: 'large',       cx: 0.50, cy: 0.50, label: 'Full Front',    desc: 'Large front panel',    sil:'apron', rect:{x:12,y:16,w:18,h:22} }
  };

  var DMCZ_PLACEMENT_GROUPS_BY_GARMENT = {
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
      { label: 'Front',   ids: ['left-chest', 'center-chest'] },
      { label: 'Back',    ids: ['back-across', 'back-full'] },
      { label: 'Add-ons', ids: ['neck-tag'] }
    ],
    hoodie: [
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
      { label: 'Front',   ids: ['left-chest'] },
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
      { label: 'Front', ids: ['left-chest', 'center-chest', 'full-front'] },
      { label: 'Back',  ids: ['back-top', 'back-across', 'back-full'] }
    ],
    coverall: [
      { label: 'Front',   ids: ['left-chest', 'center-chest', 'full-front'] },
      { label: 'Back',    ids: ['back-top', 'back-across', 'back-full'] },
      { label: 'Sleeves', ids: ['left-sleeve', 'right-sleeve'] },
      { label: 'Leg',     ids: ['leg-left-hip', 'leg-right-hip'] }
    ],
    hat: [
      { label: 'Cap', ids: ['cap-front', 'cap-left-side', 'cap-right-side', 'cap-back', 'cap-brim'] }
    ],
    tote: [
      { label: 'Bag', ids: ['bag-front', 'bag-back', 'bag-pocket'] }
    ],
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
    apron: [
      { label: 'Apron', ids: ['apron-chest', 'apron-full', 'apron-pocket'] }
    ]
  };

  function dmczPlacementGroupsFor(garmentType) {
    return DMCZ_PLACEMENT_GROUPS_BY_GARMENT[garmentType] || DMCZ_PLACEMENT_GROUPS_BY_GARMENT.tshirt;
  }
  function dmczDefaultPlacementFor(garmentType) {
    var groups = dmczPlacementGroupsFor(garmentType);
    if (groups && groups.length && groups[0].ids && groups[0].ids.length) {
      return groups[0].ids[0];
    }
    return 'center-chest';
  }

  // Placements we hide/disallow when Embroidery is the chosen method —
  // these are too large for an embroidery hoop.
  var EMB_DISALLOWED = { 'oversized':1, 'back-full':1 };

  // Placements priced as flat per-piece add-ons rather than through the
  // placement/sides machinery. Value = the /api/pricing query flag.
  var DMCZ_ADDON_PLACEMENTS = { 'neck-tag': 'neck_tag' };
  function dmczIsAddon(pid) { return !!DMCZ_ADDON_PLACEMENTS[pid]; }
  function dmczPricingPlacements(list) {
    return (list || []).filter(function(pid){ return !dmczIsAddon(pid); });
  }
  function dmczAddonParams(list) {
    return (list || []).filter(dmczIsAddon)
      .map(function(pid){ return '&' + DMCZ_ADDON_PLACEMENTS[pid] + '=1'; }).join('');
  }

  // 2026-07-31 — embroidery talks in hoop sizes, not ink coverage. The market
  // sells three bands (small 4x4 / medium 7x7 / large 11x7) and prices one
  // size step exactly like one extra location, which is what the engine's
  // placement multipliers encode (1 / 1.5 / 2). Print descriptions like
  // "~11\" chest panel" are meaningless on a stitched job, so swap the copy
  // when Embroidery is the active method.
  var EMB_PLACEMENT_DESC = {
    'left-chest':   '4\" x 4\" - logo / pocket',
    'center-chest': '7\" x 7\" - medium crest',
    'full-front':   '11\" x 7\" - large crest',
    'back-top':     '4\" x 4\" - under collar',
    'back-across':  '11\" x 7\" - large upper back',
    'left-sleeve':  '4\" x 4\" - bicep',
    'right-sleeve': '4\" x 4\" - bicep'
  };

  // Three customer-facing methods. Map onto the pricing API's
  // decoration_method: Embroidery → 'embroidery', everything else → 'dtf'.
  // 2026-07-31 — DTF retired from the customer-facing picker (jerseys keep
  // it via their own flow). Both print methods still map to the engine's
  // 'dtf' decoration_method: same press, same per-side cost.
  // 2026-12-15 — Fabric Print (DTG) is the default and costs more; Film
  // Print (DTF) is the cheaper option ("Save $X"). Each has its own price on
  // the engine: 'dtg' adds the Fabric Print premium, 'dtf' does not. The
  // state id 'DTG' is kept so saved shares and carts still read.
  var DMCZ_METHODS = [
    { id: 'DTG',         name: 'Fabric Print', desc: 'Soft, ink in the cotton', method: 'dtg', badge: 'Recommended',
      info: "The ink goes into the cotton, so it's soft and you can't feel it. Looks and feels like a retail tee. Great for full-colour and big prints on cotton." },
    { id: 'DTF',         name: 'Film Print',   desc: 'Bold, works on any fabric', method: 'dtf',
      info: 'Printed on a film and heat-pressed on. Bold colours, very durable, works on any fabric. You can feel a thin layer on top.' },
    { id: 'Embroidery',  name: 'Embroidery',   desc: 'Stitched, premium',       method: 'embroidery',
      info: 'Your logo stitched in thread. Raised, premium and built to last. Best for small logos on polos, hoodies, jackets and hats. No setup fee.' }
  ];
  // "Save $7" / "Économisez 7 $".
  function spSaveText(word, n) {
    var v = n % 1 ? n.toFixed(2) : String(n);
    return /^fr/i.test(document.documentElement.lang || '') ? word + ' ' + v.replace('.', ',') + ' $' : word + ' $' + v;
  }
  // Can this product take Fabric Print? /api/catalog says so in print_methods
  // (a polyester or blend blank is Film Print and embroidery only).
  // Products the engine refused Fabric Print for, remembered for the visit:
  // the product object is replaced when its full record loads, and the
  // refusal must outlive that.
  var _dmczNoFabric = {};
  function dmczFabricOk(p) {
    if (p && _dmczNoFabric[p.product_id]) return false;
    var pm = p && p.print_methods;
    return !Array.isArray(pm) || pm.indexOf('dtg') >= 0;
  }
  // What Film Print saves per piece, from the last priced line (0 = unknown).
  var _dmczFilmSave = 0;
  function dmczMethodApi(id) {
    var m = DMCZ_METHODS.filter(function(x){ return x.id === id; })[0];
    return (m && m.method) || 'dtg';
  }

  // ── Embroider one spot (2026-11) ─────────────────────────────────────
  // With DTG chosen and a chest logo picked, one line under the Front options
  // offers to stitch that logo and print the rest. _dmczState.embSpot holds
  // the spot while it is ticked. The cart row this adds is the quote page's
  // own shape: decoration_type 'mixed' + placement_methods (or plain
  // 'embroidery' when the logo is the only decoration), with emb_offer set so
  // the row shows the same line ticked.
  function dmczOfferSpot() {
    var pl = dmczPricingPlacements(_dmczState.placements);
    return ['left-chest', 'center-chest'].filter(function (p) { return pl.indexOf(p) >= 0; })[0] || '';
  }
  function dmczOfferFits() {
    if (dmSingleNow()) return false;   // a single is printed only
    return (_dmczState.method === 'DTG' || _dmczState.method === 'DTF') && !dmczEmbroideryOnly(_detailProduct) && !!dmczOfferSpot();
  }
  // The spot that is stitched right now, or ''.
  function dmczEmbSpot() {
    var spot = dmczOfferFits() ? dmczOfferSpot() : '';
    return (spot && _dmczState.embSpot === spot) ? spot : '';
  }
  // What the window prices as with `spot` stitched ('' = nothing stitched):
  // the engine method, and for a real mix the placement_methods map.
  function dmczVariant(spot) {
    var pl = dmczPricingPlacements(_dmczState.placements);
    var base = dmczMethodApi(_dmczState.method);
    if (!spot || pl.indexOf(spot) < 0) return { method: base, map: null, param: '' };
    if (pl.length === 1) return { method: 'embroidery', map: null, param: '' };
    var map = {};
    pl.forEach(function (p) { map[p] = (p === spot) ? 'embroidery' : (base === 'dtf' ? 'dtf' : 'dtg'); });
    return { method: base, map: map, param: Object.keys(map).sort().map(function (k) { return k + ':' + map[k]; }).join(',') };
  }
  function dmczMixParamOf(map) {
    return Object.keys(map || {}).sort().map(function (k) { return k + ':' + map[k]; }).join(',');
  }
  // The presses a cart row runs on, for pooling: both for a mixed row.
  function dmczRowPresses(it) {
    var m = String((it && (it.decoration_type || it.decoration_method)) || 'dtf').toLowerCase();
    if (m === 'mixed') {
      var e = 0, p = 0, pm = (it && it.placement_methods) || {};
      (Array.isArray(it.placements) ? it.placements : []).forEach(function (pl) {
        if (pl === 'neck-tag') return;
        if (pm[pl] === 'embroidery' && !EMB_DISALLOWED[pl]) e++; else p++;
      });
      return { embroidery: e > 0, dtf: p > 0 };
    }
    return m === 'embroidery' ? { embroidery: true, dtf: false } : { embroidery: false, dtf: true };
  }
  function dmczToggleEmbOffer() {
    var spot = dmczOfferFits() ? dmczOfferSpot() : '';
    if (!spot) return;
    _dmczState.embSpot = (_dmczState.embSpot === spot) ? '' : spot;
    renderDmczPlacements();
    refreshDmczPrice();
  }
  // Fills the slot under the group holding the logo spot. Unticked, the line
  // only shows once the engine has priced both ways and stitching costs more.
  function dmczPaintOffer() {
    var slot = document.getElementById('dmczOfferSlot');
    if (!slot) return;
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    var spot = dmczOfferFits() ? dmczOfferSpot() : '';
    var on = !!(spot && dmczEmbSpot() === spot);
    var o = _dmczState.offer || {};
    var delta = (o.spot === spot && typeof o.delta === 'number') ? o.delta : null;
    if (!spot || (!on && !(delta > 0))) { slot.innerHTML = ''; return; }
    var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var label = function (p) { return (DMCZ_placementPresets[p] || { label: p }).label; };
    var others = dmczPricingPlacements(_dmczState.placements).filter(function (p) { return p !== spot; }).map(label);
    var price = delta > 0 ? '+$' + (delta % 1 === 0 ? delta.toFixed(0) : delta.toFixed(2)) + (t('quote.cart.emb.perpc') || '/pc') : '';
    var sub = t('quote.cart.emb.sub') || 'Stitched in thread instead of printed.';
    if (others.length === 1) {
      sub += ' ' + (t('quote.cart.emb.stays1') || 'The {p} stays printed.').replace('{p}', others[0]);
    } else if (others.length > 1) {
      var last = others.pop();
      sub += ' ' + (t('quote.cart.emb.staysn') || '{p} stay printed.')
        .replace('{p}', others.join(', ') + ' ' + (t('quote.cart.emb.and') || 'and') + ' ' + last);
    }
    slot.innerHTML = '<button type="button" class="dmcz__offer' + (on ? ' is-on' : '') + '" role="checkbox" aria-checked="' + (on ? 'true' : 'false') + '">' +
      '<span class="dmcz__offer-box" aria-hidden="true">' + (on ? '\u2713' : '') + '</span>' +
      '<span class="dmcz__offer-body"><span class="dmcz__offer-title">' +
        esc((t('quote.cart.emb.title') || 'Embroider the {p} logo').replace('{p}', label(spot))) +
        (price ? ' <span class="dmcz__offer-price">' + esc(price) + '</span>' : '') +
      '</span><span class="dmcz__offer-sub">' + esc(sub) + '</span></span></button>';
    slot.firstChild.addEventListener('click', dmczToggleEmbOffer);
  }

  // Live customizer state — reset every time the modal opens.
  // boxes: { placementId:{x,y,w} } (% of stage), removeBg: white-knockout blend,
  // activePreview: which placement the inline canvas is currently showing.
  // Module-level translator.
  //
  // `t` in this file is a LOCAL, redeclared inside renderDmczMethods,
  // renderDmczUploads, dmczHandleUpload, renderDmczPreview and
  // refreshDmczPrice. Any new code that reaches for it from a function
  // WITHOUT that local throws ReferenceError — and because the product modal
  // builds its markup in one pass, a single throw took the whole modal down:
  // clicking any catalog card did nothing. Ten call sites across three
  // functions were affected (2026-07-31).
  //
  // Same contract as `t` — returns '' when there's no translation, so the
  // existing `|| 'fallback'` idiom keeps working — but it can't depend on
  // scope, so this class of bug can't recur.
  function dmczT(key) {
    try { return (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : ''; }
    catch (_) { return ''; }
  }

  // bgKey mirrors the quote builder's control: 'off' | 'white' | 'black' |
  // 'auto'. removeBg stays as the derived boolean because the compose API,
  // the cart item and the CRM row all still speak in that flag.
  var DMCZ_BG_KEYS = ['off', 'white', 'black', 'auto'];

  // 2026-08-01 — the key-out mode is PER PLACEMENT.
  //
  // It used to be two scalars on _dmczState (bgKey + the derived removeBg)
  // while `uploads` and `boxes` were keyed by placement id. So choosing
  // "remove black" while looking at the back print silently applied it to the
  // front one as well, and the add-to-cart loop handed the same flag to every
  // placement's compose job. Reported from production: one design gets keyed
  // out and all of them come back knocked out.
  //
  // Keyed exactly like uploads/boxes, and read through these three functions
  // everywhere, so the three maps cannot drift apart again.
  function dmczBgKeyFor(pid) {
    if (!pid) return 'off';
    var k = _dmczState.bgKeys && _dmczState.bgKeys[pid];
    return DMCZ_BG_KEYS.indexOf(k) >= 0 ? k : 'off';
  }
  function dmczRemoveBgFor(pid) { return dmczBgKeyFor(pid) !== 'off'; }
  function dmczSetBgKeyFor(pid, k) {
    if (!pid) return;
    _dmczState.bgKeys = _dmczState.bgKeys || {};
    _dmczState.bgKeys[pid] = DMCZ_BG_KEYS.indexOf(k) >= 0 ? k : 'off';
  }

  var _dmczState = { method: 'DTG', placements: [], uploads: {}, priceSeq: 0, boxes: {}, bgKeys: {}, activePreview: null };

  // 2026-08-02 - a design opened from a /d/<token> share is FIXED.
  //
  // The recipient was sent a finished garment, not a starting point, and the
  // edit controls were not merely inert on it - they were destructive.
  //
  // A shared design renders from `_dmczPreviewUrl[placement]`, the mockup the
  // sharer already baked. When that exists, renderDmczPreview paints it as the
  // WHOLE garment image and emits no #dmczArt overlay at all. But the size
  // slider and the remove-background buttons both call
  // dmczInvalidatePreview(), which deletes exactly that URL - and the only
  // thing they could re-render from is `uploads[p].signed_url`, which a share
  // deliberately never carries (the GET projection returns storage keys, not
  // signed URLs, so a recipient cannot download someone else's artwork).
  //
  // Net effect: touch the slider or any of Off/White/Black/Auto and the design
  // you were sent disappears, replaced by a blank garment, with no way back
  // except reloading the link. That is what "the buttons do not work" actually
  // was.
  //
  // So on a share we hide both controls and the remove-X on the artwork, and
  // offer the two things a recipient genuinely wants instead: start their own
  // design on this garment, or go pick a different one.
  var _dmczSharedLock = false;

  // Initialize the customizer for the product the modal just opened on.
  // Reveal/hide the full customizer behind the yellow button. The modal opens
  // in a simple state (button collapsed); clicking expands method/placements/
  // artwork with a grid-rows animation.
  function dmczToggleCustomize() {
    var body = document.getElementById('dmczCustomizeBody');
    var btn = document.getElementById('dmczCustomizeToggle');
    var bar = document.getElementById('dmczCustomizeBar');
    if (!body) return;
    var open = body.classList.toggle('open');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (bar) { bar.classList.toggle('open', open); bar.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    // Opening the drawer is the earliest honest signal that this customer is
    // going to customize. Anything already selected (Left Chest by default,
    // plus whatever carried over) can start warming now.
    if (open) { try { dmczWarmSelectedBlanks(); } catch (_) {} }
    // Scroll the bar (the drawer's origin) into view so the reveal is visible.
    if (open) setTimeout(function(){ try { (bar || body).scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {} }, 120);
  }

  // Collapse the customizer back to the simple state (called when a product
  // modal opens so every product starts simple).
  function dmczResetCustomizeToggle() {
    var body = document.getElementById('dmczCustomizeBody');
    var btn = document.getElementById('dmczCustomizeToggle');
    var bar = document.getElementById('dmczCustomizeBar');
    if (body) body.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (bar) { bar.classList.remove('open'); bar.setAttribute('aria-expanded', 'false'); }
  }

  // Caps and hats are embroidery-only on the shop's press. quote.js has said
  // so since the method picker landed there (EMBROIDERY_ONLY_GARMENTS, "Caps
  // are embroidery-only on our press") and snaps a cap to embroidery the
  // moment it reaches the cart — but this modal still opened every cap on
  // DTG and priced it as print. Measured on production 2026-10-17, Richardson
  // 112 at one piece: modal $36.95 (DTF), quote page $40.95 (embroidery). The
  // customer saw one number and was asked for another four dollars on the
  // next page. The list is the same words as quote.js's; keep them in
  // step, and keep them in step with EMBROIDERY_ONLY_GARMENTS in the CRM's
  // lib/domain/registry.
  // The list itself lives inside the SP_PRICE_LOCKUP block below
  // (SP_EMBROIDERY_ONLY), because the card's price needs it too and that
  // block is extracted and run on its own by two checkers.
  function dmczEmbroideryOnly(p) {
    var gt = String((p && p.garment_type) || '').toLowerCase();
    // The search index carries the supplier's garment_type (a quarter-zip
    // reads 'crewneck'); the corrected category says quarter_zip.
    var cat = String((p && (p.category_effective || p.category)) || '').toLowerCase();
    return !!SP_EMBROIDERY_ONLY[gt] || !!SP_EMBROIDERY_ONLY[cat];
  }

  // The embroidery minimum, per garment, from the engine (GET /api/v1/
  // registry: the lowest rung of each ladder). Fetched once per page; five
  // until it answers, which is what every ladder reads today. quote.js
  // reads the same endpoint for the same reason.
  var _spEmbMin = { overall: 10, by: {} };   // the site minimum (2026-12-07) until the registry answers
  (function () {
    try {
      fetch('https://singhsprint-crm.vercel.app/api/v1/registry', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j) return;
          // The SITE's embroidered minimum since 2026-12-07 (flat, every
          // garment). The ladder's own minimums stay for hand quotes.
          if (typeof j.site_min_embroidered === 'number' && j.site_min_embroidered > 0) { _spEmbMin.overall = j.site_min_embroidered; _spEmbMin.by = {}; }
          else {
            if (typeof j.embroidery_min_qty === 'number' && j.embroidery_min_qty > 0) _spEmbMin.overall = j.embroidery_min_qty;
            if (j.embroidery_min_qty_by_garment && typeof j.embroidery_min_qty_by_garment === 'object') _spEmbMin.by = j.embroidery_min_qty_by_garment;
          }
        }).catch(function () {});
    } catch (_) {}
  })();
  function dmczEmbMinFor(p) {
    var gt = String((p && p.garment_type) || '').toLowerCase();
    return _dmczEmbMinQty || _spEmbMin.by[gt] || _spEmbMin.overall || 5;
  }
  // The smallest quantity this modal will let the line be. For an
  // embroidery-only garment that is the embroidery minimum less whatever of
  // the same run is already in the cart — the owner's rule, 2026-10-17: open
  // a cap at five and do not let it go lower. For everything else, one; the
  // ORDER minimum is counted across the cart, not on a line.
  // The least this line can be when it is not a sample (2026-12-07): the
  // product's site minimum (5 printed, 10 embroidered or mixed) less what the
  // cart already holds of the same product decorated the same way, never
  // under 2. One piece is always allowed: it is a sample.
  function dmczIsEmbroideredWindow(p) {
    if (dmczEmbroideryOnly(p)) return true;
    try {
      var v = dmczVariant(dmczEmbSpot());
      return v.method === 'embroidery' || !!v.param;
    } catch (_) { return false; }
  }
  // ── Singles in the product window (owner, 2026-12-14) ──────────────────
  // Under 6 pieces a singles blank opens in this same window: qty down to 1,
  // DTG, a front and/or a back, the flat singles price. The colours we keep
  // on hand say "ready in 2-4 business days"; every other colour keeps the
  // regular wording. No separate builder.
  function dmSingleCfg(p) {
    var s = spSinglesNow();
    if (!s || !p || !Array.isArray(s.products)) return null;
    for (var i = 0; i < s.products.length; i++) if (s.products[i].product_id === String(p.product_id)) return s.products[i];
    return null;
  }
  function dmSingleQty() {
    try { if (_dmMulti) return dmMultiTotal(); } catch (_) {}
    return dmczCurrentQty();
  }
  /** The singles entry when the window is a single right now, else null. */
  function dmSingleNow() {
    var sp = dmSingleCfg(_detailProduct);
    if (!sp) return null;
    var s = spSinglesNow() || {}, n = dmSingleQty();
    if (!(n >= 1 && n <= (Number(s.max_qty) || 5))) return null;
    if (_dmczState && _dmczState.method === 'Embroidery') return null;
    return sp;
  }
  function dmSingleSpots(sp) {
    var s = spSinglesNow() || {}, area = (sp && sp.print_area) || 'chest';
    return {
      fronts: (s.placements && s.placements[area]) || (area === 'tote' ? ['bag-front'] : ['left-chest', 'full-front', 'oversized']),
      backs: (s.back_placements && s.back_placements[area]) || (area === 'tote' ? [] : ['back-top', 'back-across', 'back-full'])
    };
  }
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
  function dmSingleAllowed(sp, pid) {
    var sp2 = dmSingleSpots(sp);
    return sp2.fronts.indexOf(pid) >= 0 || sp2.backs.indexOf(pid) >= 0;
  }
  function dmSingleInStock(sp, colorId) { return !!(sp && (sp.in_stock_color_ids || []).indexOf(colorId) >= 0); }
  function dmSingleLead() {
    var s = spSinglesNow() || {};
    var a = Number(s.lead_days_in_stock_min) || Number(s.lead_days_in_stock) || 2, b = Number(s.lead_days_in_stock) || 4;
    return a < b ? a + '-' + b : String(b);
  }
  /** The pill on a colour we keep on hand: "2-4 days". */
  function spFastLabel() {
    var tt = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function () { return ''; };
    return (tt('cat.detail.single.fast') || '{d} days').replace('{d}', dmSingleLead());
  }
  /** Per piece, from the singles table (the OS prices it again at checkout). */
  function dmSingleUnit(sp, n, pls) {
    var s = spSinglesNow() || {}, sp2 = dmSingleSpots(sp);
    var hasFront = pls.some(function (x) { return sp2.fronts.indexOf(x) >= 0; });
    var back = pls.filter(function (x) { return sp2.backs.indexOf(x) >= 0; })[0];
    var base = n <= 1 ? Number(sp.price_1) : Number(sp.price_2_5);
    var ff = pls.indexOf('full-front') >= 0 ? Number(s.full_front_add || 0) : (pls.indexOf('oversized') >= 0 ? Number(s.oversized_add != null ? s.oversized_add : 6) : 0);
    var bk = (hasFront && back && s.back_adds) ? Number(s.back_adds[back] || 0) : 0;
    return Math.round((base + ff + bk) * 100) / 100;
  }
  /** One is a Sample only on products that are not singles. */
  function dmSampleOk() { return spSamplesOnNow() && !dmSingleCfg(_detailProduct); }
  // Entering or leaving singles: drop spots a single cannot print and repaint.
  var _dmSingleWas = null;
  function dmSingleSync() {
    var sp = dmSingleNow(), key = sp ? sp.product_id : '';
    if (sp) {
      var keep = _dmczState.placements.filter(function (pid) { return dmSingleAllowed(sp, pid); });
      if (keep.length !== _dmczState.placements.length) {
        _dmczState.placements.forEach(function (pid) { if (keep.indexOf(pid) < 0) { delete _dmczState.uploads[pid]; delete _dmczState.boxes[pid]; } });
        _dmczState.placements = keep.length ? keep : [dmSingleSpots(sp).fronts[0]];
        _dmczState.activePreview = null;
        _dmSingleWas = null;   // force the repaint below
      }
      _dmczState.embSpot = '';
      // A single is Fabric Print: Film Print at 1-5 priced as Fabric Print and
      // the price never moved when it was picked (owner, 2026-12-16).
      if (_dmczState.method === 'DTF' && dmczFabricOk(_detailProduct)) { _dmczState.method = 'DTG'; _dmSingleWas = null; }
    }
    if (key === _dmSingleWas) return;
    _dmSingleWas = key;
    try { renderDmczMethods(); } catch (_) {}
    try { renderDmczPlacements(); renderDmczUploads(); renderDmczPreview(); renderDetailModalSwatches(); } catch (_) {}
  }

  function dmczMinLineQty(p) {
    if (!p) return 2;
    // A singles blank printed (not stitched) goes down to one piece.
    if (dmSingleCfg(p) && !dmczIsEmbroideredWindow(p)) return 1;
    var emb = dmczIsEmbroideredWindow(p);
    var min = emb ? (window.SP_MIN_EMBROIDERED || 12) : (window.SP_MIN_PRINTED || 6);
    var inCart = 0;
    try {
      SinghsCart.read().items.forEach(function (it) {
        if (!it || it.is_sample === true || String(it.product_id || '') !== String(p.product_id || '')) return;
        if ((window.spIsEmbroideredLine ? window.spIsEmbroideredLine(it) : false) !== emb) return;
        inCart += window.spSitePieces ? window.spSitePieces(it) : (Number(it.qty) || 0);
      });
    } catch (_) {}
    return Math.max(2, min - inCart);
  }

  function initDmczCustomizer(p) {
    var gt = (p && p.garment_type) || 'tshirt';
    _dmczFilmSave = 0;   // a new product: no saving known until it is priced
    _dmczState = {
      method: dmczEmbroideryOnly(p) ? 'Embroidery' : (dmczFabricOk(p) ? 'DTG' : 'DTF'),
      placements: [dmczDefaultPlacementFor(gt)],
      uploads: {},          // { placementId: { path, signed_url, filename } }
      priceSeq: 0,
      boxes: {},            // { placementId: { x, y, w } } — % of the preview stage
      bgKeys: {},           // { placementId: 'off'|'white'|'black'|'auto' } — per placement, like boxes
      activePreview: null,  // placement the inline canvas is showing/editing
      garmentView: 'front'  // which blank-garment photo to show (front/back/side)
    };
    _dmczNeckTagPerUnit = null;
    _dmczRunNote = null;
    _dmSingleWas = null;   // a new window paints its singles state afresh
    dmczSetAddBlocked(false);   // a refusal on the last product must not follow this one
    // Opening any product is a fresh, unlocked session. spApplySharedDesign
    // re-arms the lock ~700ms later when the modal was opened from a share.
    _dmczSharedLock = false;
    // The customizer is always expanded now (no accordion) — just render the
    // method picker, placements, uploads, and the live preview.
    renderDmczMethods();
    renderDmczPlacements();
    renderDmczUploads();
    renderDmczPreview();
    refreshDmczPrice();
    dmczLoadDeltas();             // pull live per-placement $ from the CRM → repaints chip hints
    dmczResetCustomizeToggle();   // every product opens in the simple state
  }

  // Embroidery minimum for the open product, as reported by /api/pricing.
  // null = unknown or none. Never hardcoded here: the engine owns the number
  // (it comes from embroidery_qty_tiers), so what the customer is told cannot
  // drift from what is enforced.
  var _dmczEmbMinQty = null;
  var _dmczRunNote = null;   // { inCart, run } when the line is priced as part of a run
  var _dmczAddBlocked = false;
  function dmczSetAddBlocked(blocked, why) {
    _dmczAddBlocked = !!blocked;
    var btn = document.getElementById('detailModalAddBtn');
    if (!btn) return;
    // Never fight the mockup composer, which disables the button itself
    // while it works and re-enables through this same flag when done.
    if (btn.dataset.composing === '1') return;
    btn.disabled = _dmczAddBlocked;
    btn.style.opacity = _dmczAddBlocked ? '0.5' : '';
    btn.title = _dmczAddBlocked ? (why || '') : '';
  }

  function dmczCurrentQty() {
    // MUST be the modal's own input. Falling back to state.qty here would
    // reintroduce the very bug this fixes - the catalogue's quantity standing
    // in for the line's - so the fallback is 1, not state.qty.
    var el = document.getElementById('detailModalQtyInput');
    var n = el ? parseInt(el.value, 10) : NaN;
    return Number.isFinite(n) && n > 0 ? n : 1;
  }

  // Render the three method cards.
  function renderDmczMethods() {
    var host = document.getElementById('dmczMethods');
    if (!host) return;
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    var qty = dmczCurrentQty();
    // The embroidery minimum is judged against the RUN (same item, same
    // placements, any colour, across the cart), not this line alone.
    try {
      var _pl = dmczPricingPlacements(_dmczState.placements).slice().sort().join(',');
      qty = spCartRunQty(SinghsCart.read().items, _detailProduct && _detailProduct.product_id, 'embroidery', _pl, qty).run;
    } catch (_) {}
    host.innerHTML = DMCZ_METHODS.map(function(m){
      var on = (_dmczState.method === m.id);
      var name = t('cat.detail.method.' + m.id.toLowerCase()) || m.name;
      var desc = t('cat.detail.methoddesc.' + m.id.toLowerCase()) || m.desc;
      // Embroidery below the minimum: disabled, and it says how many more are
      // needed rather than just "unavailable". Before this the option was
      // selectable, /api/pricing answered 400, and the modal fell back to the
      // catalogue's own price - $9.95 on a Gildan 5000 at qty 7, the 500-unit
      // rate. Reported from production 2026-08-01.
      // A Sample (one piece) can be stitched: never blocked (2026-12-07).
      var blocked = (m.id === 'Embroidery' && _dmczEmbMinQty != null && qty < _dmczEmbMinQty && dmczCurrentQty() !== 1);
      if (blocked) {
        var need = _dmczEmbMinQty - qty;
        desc = (t('cat.detail.embmin') || 'Needs {min}+ · add {n} more')
                 .replace('{min}', _dmczEmbMinQty).replace('{n}', need);
      }
      // The print card on a cap: shown, so the customer learns why, never
      // selectable. Same sentence the quote page uses.
      if (m.id !== 'Embroidery' && dmczEmbroideryOnly(_detailProduct)) {
        blocked = true;
        desc = /quarter_zip/.test(String((_detailProduct && (_detailProduct.category_effective || _detailProduct.category || _detailProduct.garment_type)) || '').toLowerCase())
          ? (t('cat.detail.qzembonly') || 'Quarter-zips are embroidery only')
          : (t('cat.detail.capembonly') || 'We only embroider caps');
      } else if (m.id !== 'DTG' && dmSingleNow()) {
        // 1-5 pieces is a single: Fabric Print only. Film Print and
        // Embroidery start at 6 (owner, 2026-12-16).
        blocked = true;
        desc = t('cat.detail.single.six') || 'From 6 pieces';
      } else if (m.id === 'DTG' && !dmczFabricOk(_detailProduct)) {
        // Polyester or a blend: the ink has no cotton to sit in.
        blocked = true;
        desc = t('cat.detail.fabriccotton') || 'Needs a cotton garment';
      }
      var info = t('cat.detail.methodinfo.' + m.id.toLowerCase()) || m.info || '';
      var badge = '';
      if (m.id === 'DTG' && !blocked) badge = '<span class="dmcz__method-badge">' + (t('cat.detail.recommended') || m.badge) + '</span>';
      if (m.id === 'DTF' && !blocked && _dmczFilmSave > 0 && dmczFabricOk(_detailProduct)) {
        badge = '<span class="dmcz__method-badge dmcz__method-badge--save">' + spSaveText(t('cat.detail.save') || 'Save', _dmczFilmSave) + '</span>';
      }
      return '<div class="dmcz__method-wrap">' +
             '<button type="button" class="dmcz__method' + (blocked ? ' is-blocked' : '') + '"' +
             ' data-method="' + m.id + '" aria-pressed="' + on + '"' +
             (blocked ? ' disabled aria-disabled="true"' : '') + '>' +
             '<span class="dmcz__method-head"><span class="dmcz__method-name">' + name + '</span>' + badge + '</span>' +
             '<span class="dmcz__method-desc">' + desc + '</span>' +
             '</button>' +
             (info ? spInfoTipHtml(info, name, spMethodArt(m.method)) : '') +
             '</div>';
    }).join('');
    host.querySelectorAll('.dmcz__method').forEach(function(btn){
      if (btn.disabled) return;
      btn.addEventListener('click', function(){ dmczSelectMethod(btn.getAttribute('data-method')); });
    });
    spWireInfoTips(host);
  }

  // ── Method "i" tooltips (2026-12-15) ─────────────────────────────────
  // One per method box. Desktop: hover or focus shows it. Phone: press and
  // hold the "i" (or tap it) to show it; it hides on release / tap elsewhere.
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
  window.spInfoTipHtml = spInfoTipHtml;
  window.spWireInfoTips = spWireInfoTips;

  function dmczSelectMethod(id) {
    if (id !== 'Embroidery' && dmczEmbroideryOnly(_detailProduct)) id = 'Embroidery';
    if (id === 'DTG' && !dmczFabricOk(_detailProduct)) id = 'DTF';
    _dmczState.method = id;
    _dmczState.embSpot = '';
    try { if (window.spShowTurnaround) window.spShowTurnaround(id); } catch (e) {}
    // Embroidery: drop disallowed placements from the current selection.
    if (id === 'Embroidery') {
      _dmczState.placements = _dmczState.placements.filter(function(pid){ return !EMB_DISALLOWED[pid]; });
      Object.keys(_dmczState.uploads).forEach(function(pid){
        if (EMB_DISALLOWED[pid]) delete _dmczState.uploads[pid];
      });
      if (_dmczState.placements.length === 0) {
        var gt = (_detailProduct && _detailProduct.garment_type) || 'tshirt';
        var def = dmczDefaultPlacementFor(gt);
        if (!EMB_DISALLOWED[def]) _dmczState.placements = [def];
      }
    }
    renderDmczMethods();
    renderDmczPlacements();
    renderDmczUploads();
    // Embroidery can drop a spot (full back, oversized). The stage kept
    // showing that spot's side and artwork until the next colour change.
    try { renderDmczPreview(); } catch (e) {}
    refreshDmczPrice();
    dmczLoadDeltas();  // embroidery vs dtf can carry different placement deltas
  }

  // Placement chip prices, from the pricing engine (owner, 2026-12-08).
  //
  // The chips used to be worked out here from fixed per-placement deltas and
  // a per-side rate, and on an embroidered ATCF6700 at 24 they read Left Chest
  // -$5 / Left Sleeve +$10 while the cart charged $37.95 and $43.95. Every
  // chip now comes from /api/pricing/placement-deltas, which prices each
  // selection the chip would make through the same engine checkout uses, all
  // chips in one request:
  //   first front pick       "Included"
  //   swap in the same spot  difference against now ("+$5/ea", may be "−$2/ea")
  //   extra placement        what it adds ("+$6/ea"); never negative once picked
  //   inside neck tag        what the engine charges for it, as an add-on
  // Nothing about placement prices is kept on this page.
  var _dmczChips = { key: '', chips: {}, unit: null };
  var _dmczChipsTimer = null;
  var _dmczChipsWant = '';

  // The chips on screen for this garment and method, and their spot (loc).
  // ── One price per side (2026-12-15) ──────────────────────────────────
  // For a print (Fabric or Film) the Front and Back groups are ONE box each:
  // the price is the same whatever the size, so Left Chest / Center Chest /
  // Full Front / Oversized are not choices the customer has to make. The box
  // stands for the side's full print area (full front / full back); the art
  // is sized and positioned on the preview. Embroidery and singles keep the
  // detailed spots, because their price still depends on the size.
  function dmczSidesCollapsed() {
    // Singles too (owner, 2026-12-16): a single is Front and/or Back.
    return _dmczState.method !== 'Embroidery' && !dmczEmbroideryOnly(_detailProduct);
  }
  function dmczSideIdOf(g) {
    var pref = /back/i.test(g.label) ? 'back-full' : 'full-front';
    return g.ids.indexOf(pref) >= 0 ? pref : g.ids[g.ids.length - 1];
  }
  // Front and Back become one row of two boxes. g.sides: box id -> the
  // spots it stands for; g.names: box id -> 'Front' / 'Back'.
  function dmczShownGroups(gt) {
    var groups = dmczPlacementGroupsFor(gt);
    if (!dmczSidesCollapsed()) return groups;
    var out = [], row = null;
    groups.forEach(function (g) {
      var isSide = /^(front|back)$/i.test(g.label) && g.ids.length >= 2;
      if (!isSide) { out.push(g); return; }
      if (!row) { row = { label: 'Print', ids: [], side: true, sides: {}, names: {} }; out.push(row); }
      var id = dmczSideIdOf(g);
      row.ids.push(id);
      row.sides[id] = g.ids;
      row.names[id] = /back/i.test(g.label) ? 'back' : 'front';
    });
    return out;
  }
  // What a spot is called on screen: 'Front' / 'Back' for a side box while
  // sides are collapsed, else its own label.
  function dmczSpotLabel(pid) {
    var pre = DMCZ_placementPresets[pid] || { label: pid };
    if (!dmczSidesCollapsed()) return pre.label;
    var gt = (_detailProduct && _detailProduct.garment_type) || 'tshirt';
    var name = '';
    dmczShownGroups(gt).forEach(function (g) { if (g.side && g.names[pid]) name = g.names[pid]; });
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    if (name === 'front') return t('cat.detail.side.front') || 'Front';
    if (name === 'back') return t('cat.detail.side.back') || 'Back';
    return pre.label;
  }
  // Move any picked spot onto its side's box, artwork and all.
  function dmczCollapseSides() {
    if (!dmczSidesCollapsed()) return;
    var gt = (_detailProduct && _detailProduct.garment_type) || 'tshirt';
    dmczShownGroups(gt).forEach(function (row) {
      if (!row.side) return;
      Object.keys(row.sides).forEach(function (to) {
      var all = row.sides[to];
      var next = [];
      _dmczState.placements.forEach(function (pid) {
        if (all.indexOf(pid) >= 0 && pid !== to) {
          if (_dmczState.uploads[pid] && !_dmczState.uploads[to]) _dmczState.uploads[to] = _dmczState.uploads[pid];
          if (_dmczState.bgKeys && _dmczState.bgKeys[pid] && !_dmczState.bgKeys[to]) _dmczState.bgKeys[to] = _dmczState.bgKeys[pid];
          delete _dmczState.uploads[pid];
          if (_dmczState.boxes) delete _dmczState.boxes[pid];
          if (_dmczState.activePreview === pid) _dmczState.activePreview = to;
          pid = to;
        }
        if (next.indexOf(pid) < 0) next.push(pid);
      });
      _dmczState.placements = next;
      });
    });
  }

  function dmczChipIds() {
    var gt = (_detailProduct && _detailProduct.garment_type) || 'tshirt';
    var emb = (_dmczState.method === 'Embroidery');
    var out = [];
    dmczShownGroups(gt).forEach(function (g) {
      g.ids.forEach(function (pid) { if (!(emb && EMB_DISALLOWED[pid]) && out.indexOf(pid) < 0) out.push(pid); });
    });
    return out;
  }

  function dmczChipsRequest() {
    var p = _detailProduct; if (!p || !p.product_id) return null;
    var ids = dmczChipIds(); if (!ids.length) return null;
    var groups = {};
    ids.forEach(function (pid) {
      var pre = DMCZ_placementPresets[pid] || {};
      if (pre.loc && !dmczIsAddon(pid)) groups[pid] = pre.loc;
    });
    var v = dmczVariant(dmczEmbSpot());
    var color = dmczCurrentColor();
    return {
      product_id: p.product_id,
      color_id: color.color_id || null,
      qty: dmczCurrentQty(),
      decoration_method: v.method,
      placement_methods: v.map,
      selected: _dmczState.placements.slice(),
      candidates: ids,
      groups: groups
    };
  }

  // Debounced: one request per pause, keyed by everything a chip depends on.
  function dmczLoadDeltas() {
    var body = dmczChipsRequest(); if (!body) return;
    var key = JSON.stringify(body);
    if (_dmczChips.key === key || _dmczChipsWant === key) return;
    _dmczChipsWant = key;
    clearTimeout(_dmczChipsTimer);
    _dmczChipsTimer = setTimeout(function () {
      fetch('https://singhsprint-crm.vercel.app/api/pricing/placement-deltas', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: key
      })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (_dmczChipsWant !== key) return;              // something changed since
          _dmczChips = { key: key, chips: (d && d.ok && d.chips) || {}, unit: d && d.ok ? d.unit_price : null };
          renderDmczPlacements();
        })
        .catch(function () { if (_dmczChipsWant === key) { _dmczChips = { key: key, chips: {}, unit: null }; renderDmczPlacements(); } });
    }, 250);
  }

  // The chip's label for the CURRENT selection, or '' while it is being priced.
  function dmczChipHint(pid) {
    var body = dmczChipsRequest();
    if (!body || _dmczChips.key !== JSON.stringify(body)) return '';
    var c = _dmczChips.chips[pid];
    return c && c.label ? c.label : '';
  }

  // Render the placement groups for the current garment, with disallowed
  // (embroidery) presets hidden when Embroidery is selected.
  function renderDmczPlacements() {
    var host = document.getElementById('dmczPlacements');
    if (!host) return;
    var gt = (_detailProduct && _detailProduct.garment_type) || 'tshirt';
    var emb = (_dmczState.method === 'Embroidery');
    var tE = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    var offerSpotNow = dmczOfferFits() ? dmczOfferSpot() : '';
    var embSpotNow = dmczEmbSpot();
    dmczCollapseSides();
    var groups = dmczShownGroups(gt);
    var html = groups.map(function(g){
      var ids = g.ids.filter(function(pid){ return !(emb && EMB_DISALLOWED[pid]); });
      var _sgl = dmSingleNow();
      // A single shows only Front / Back; sleeves, neck tag and the rest are
      // not offered at all (owner, 2026-12-16).
      if (_sgl) ids = ids.filter(function (pid) { return dmSingleAllowed(_sgl, pid); });
      if (!ids.length) return '';
      var chips = ids.map(function(pid){
        var pre = DMCZ_placementPresets[pid] || { label: pid, desc: '' };
        var desc = (emb && EMB_PLACEMENT_DESC[pid]) || pre.desc || '';
        if (g.side) {
          pre = { label: g.names[pid] === 'back' ? (tE('cat.detail.side.back') || 'Back') : (tE('cat.detail.side.front') || 'Front') };
          desc = tE('cat.detail.anysize') || 'Any size, up to 12.5 \u00d7 18"';
        }
        var on = _dmczState.placements.indexOf(pid) >= 0;
        if (_sgl && !dmSingleAllowed(_sgl, pid)) {
          return '<button type="button" class="dmcz__chip is-blocked" data-pid="' + pid + '" aria-pressed="false" disabled aria-disabled="true">' +
                 '<span class="dmcz__chip-name">' + pre.label + '</span>' +
                 '</button>';
        }
        if (_sgl) {
          // Singles (owner, 2026-12-16): the side picked alone is "Included";
          // the other side shows what adding it costs.
          var _sgLbl = spSingleChipLabel(_sgl, pid, _dmczState.placements, dmSingleSpots(_sgl), spSinglesNow() || {});
          return '<button type="button" class="dmcz__chip" data-pid="' + pid + '" aria-pressed="' + on + '">' +
                 '<span class="dmcz__chip-name">' + pre.label + (_sgLbl ? '<span class="dmcz__chip-price' + (_sgLbl.charAt(0) === '+' ? '' : ' dmcz__chip-price--free') + '">' + (_sgLbl === 'Included' ? (tE('cat.detail.included') || 'Included') : _sgLbl) + '</span>' : '') + '</span>' +
                 '</button>';
        }
        var hint = dmczChipHint(pid);
        // One price per side: swapping a logo for a full print costs nothing.
        if (!emb && (hint === '+$0/ea' || hint === '\u2212$0/ea')) hint = tE('cat.detail.sameprice') || 'Same price';
        var stitchedSpot = on && pid === embSpotNow;
        var hintHtml = stitchedSpot
          ? '<span class="dmcz__chip-price dmcz__chip-emb">' + (tE('quote.cart.emb.tag') || 'embroidered') + '</span>'
          : hint
          ? '<span class="dmcz__chip-price' +
              (hint === 'Included' ? ' dmcz__chip-price--free' : '') +
              (hint.charAt(0) === '\u2212' ? ' dmcz__chip-price--down' : '') +
            '">' + hint + '</span>'
          : '';
        return '<button type="button" class="dmcz__chip" data-pid="' + pid + '" aria-pressed="' + on + '">' +
               '<span class="dmcz__chip-name">' + pre.label + hintHtml + '</span>' +
               '</button>';
      }).join('');
      var _sleeveNote = (!emb && /sleeve/i.test(g.label)) ? '<div class="dmcz__group-note">' + (tE('cat.detail.sleevefilm') || 'Sleeves are always Film Print.') + '</div>' : '';
      return '<div class="dmcz__group' + (g.side ? ' dmcz__group--sides' : '') + '">' + (g.side ? '' : '<div class="dmcz__group-label">' + g.label + '</div>') + _sleeveNote +
             '<div class="dmcz__chips">' + chips + '</div>' +
             ((offerSpotNow && ids.indexOf(offerSpotNow) >= 0) ? '<div class="dmcz__offer-slot" id="dmczOfferSlot"></div>' : '') +
             '</div>';
    }).join('');
    host.innerHTML = html;
    dmczLoadDeltas();             // re-prices the chips when anything they depend on moved
    dmczPaintOffer();
    // "Where to print" reads wrong on a stitched job.
    var head = document.querySelector('.dmcz__sub[data-i18n="cat.detail.whereprint"]');
    if (head) head.textContent = emb ? 'Where to stitch' : 'Where to print';
    host.querySelectorAll('.dmcz__chip:not([disabled])').forEach(function(btn){
      btn.addEventListener('click', function(){ dmczTogglePlacement(btn.getAttribute('data-pid')); });
    });
  }

  /** The colour the modal is currently showing, or {} before one is picked. */
  function dmczCurrentColor() {
    return (_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {};
  }

  /**
   * Kick off generation of one placement's colour-matched blank and repaint
   * when it lands. Safe to call repeatedly: dmczSleeveBlank memoises both the
   * result and the in-flight promise, so extra calls cost nothing.
   */
  function dmczWarmBlank(pid, color) {
    try {
      var view = dmczBlankView(pid);
      if (!view || !color || !color.color_id) return;
      var side = dmczSleeveSide(pid);
      var key  = color.color_id + '|' + side + '|' + view;
      if (_dmczSleevePending[key]) return;
      if (Object.prototype.hasOwnProperty.call(_dmczSleeveBlanks, key)) return;  // already have it
      _dmczSleevePending[key] = true;
      dmczSleeveBlank(color.color_id, side, view).then(function () {
        delete _dmczSleevePending[key];
        try { renderDmczPreview(); } catch (_) {}
      });
    } catch (_) {}
  }

  /**
   * Warm EVERY selected placement that needs a generated blank.
   *
   * Selecting a placement used to be the only trigger, which left a hole the
   * customer walked straight into: pick a colour, and only the placement you
   * happen to be *looking at* ever warms. Switch tabs to the other one you
   * already selected and it generates from scratch, in the foreground, with
   * you watching. Changing colour re-opened the same hole for every
   * placement at once, since the cache is keyed per colour.
   *
   * Scope is deliberately the SELECTED placements only. Speculatively
   * generating the ones the customer has not chosen would be a real image-gen
   * bill per colour per view across a 4,000-product catalogue, to save a wait
   * most shoppers never reach.
   */
  function dmczWarmSelectedBlanks(color) {
    var c = color || dmczCurrentColor();
    if (!c || !c.color_id) return;
    for (var i = 0; i < _dmczState.placements.length; i++) {
      dmczWarmBlank(_dmczState.placements[i], c);
    }
  }

  // One preset per location: selecting a preset replaces any other selected
  // preset that shares the same .loc. Re-selecting the active one removes it.
  // A spot with artwork always has a box, whether or not it has been on the
  // stage yet: the cart and the quote page redraw from it.
  function dmczSeedBox(pid) {
    if (_dmczState.boxes[pid]) return;
    var pr = DMCZ_placementPresets[pid] || {};
    _dmczState.boxes[pid] = {
      x: Math.round((typeof pr.cx === 'number' ? pr.cx : 0.5) * 100),
      y: Math.round((typeof pr.cy === 'number' ? pr.cy : 0.4) * 100),
      w: 26
    };
  }
  function dmczTogglePlacement(pid) {
    var pre = DMCZ_placementPresets[pid];
    if (!pre) return;
    // Warm the colour-matched sleeve blank NOW, not when they finally upload
    // artwork. First request for a given colour+side is a fresh AI generation
    // (~12-17s, once per colour ever); starting it here overlaps that wait
    // with choosing and uploading a design, so it's usually done by the time
    // the stage needs it.
    if (dmczBlankView(pid) && _dmczState.placements.indexOf(pid) < 0) {
      dmczWarmBlank(pid, dmczCurrentColor());
    }
    var idx = _dmczState.placements.indexOf(pid);
    // The last print spot stays: a shirt with nothing on it has no price and
    // nothing to make (same rule as the quote page). Add-ons do not count.
    if (idx >= 0 && !dmczIsAddon(pid) && dmczPricingPlacements(_dmczState.placements).length <= 1) return;
    if (idx >= 0) {
      _dmczState.placements.splice(idx, 1);
      delete _dmczState.uploads[pid];
      delete _dmczState.boxes[pid];
      if (_dmczState.activePreview === pid) _dmczState.activePreview = null;
    } else {
      // Drop any existing preset in the same location. Its logo moves to the
      // new spot (owner, 2026-12-14): Left Chest -> Full Front is the same
      // logo somewhere else, not a reason to upload it again. The box does not
      // move - it is a size and position for the old spot.
      var _carry = null, _carryKey = null, _wasActive = false;
      _dmczState.placements = _dmczState.placements.filter(function(other){
        var op = DMCZ_placementPresets[other];
        if (op && op.loc === pre.loc) {
          if (!_carry && _dmczState.uploads[other] && !_dmczSharedLock) {
            _carry = _dmczState.uploads[other];
            _carryKey = (_dmczState.bgKeys || {})[other];
          }
          delete _dmczState.uploads[other];
          delete _dmczState.boxes[other];
          if (_dmczState.bgKeys) delete _dmczState.bgKeys[other];
          try { dmczInvalidatePreview(other); } catch (_) {}
          if (_dmczState.activePreview === other) { _dmczState.activePreview = null; _wasActive = true; }
          return false;
        }
        return true;
      });
      _dmczState.placements.push(pid);
      if (_carry && !_dmczState.uploads[pid]) {
        _dmczState.uploads[pid] = _carry;
        if (_carryKey != null) { _dmczState.bgKeys = _dmczState.bgKeys || {}; _dmczState.bgKeys[pid] = _carryKey; }
        if (_wasActive) _dmczState.activePreview = pid;
        dmczSeedBox(pid);
      }
    }
    renderDmczPlacements();
    renderDmczUploads();
    renderDmczPreview();
    refreshDmczPrice();
  }

  // One upload zone per selected placement. Upload happens immediately on
  // file pick; the stored result feeds the cart item later.
  /**
   * The two ways out of a shared design.
   *
   * Rendered only while the lock is on, and deliberately phrased as choices
   * about what to make next rather than as "clear" or "reset" - the design on
   * screen is someone else's work, and the recipient is being offered their
   * own, not asked to destroy it.
   */
  function spSharedLockActions() {
    if (!_dmczSharedLock) return '';
    return '<div class="dmcz__shared-exit">' +
      '<div class="dmcz__shared-exit-lead">' +
        esc(dmczT('cat.share.exitlead') || 'This design was sent to you. Want to make your own?') +
      '</div>' +
      '<div class="dmcz__shared-exit-row">' +
        '<button type="button" class="dmcz__shared-exit-btn" data-sharedexit="new">' +
          esc(dmczT('cat.share.startnew') || 'Start a new design') +
        '</button>' +
        '<button type="button" class="dmcz__shared-exit-btn dmcz__shared-exit-btn--ghost" data-sharedexit="browse">' +
          esc(dmczT('cat.share.browse') || 'Pick another product') +
        '</button>' +
      '</div>' +
    '</div>';
  }

  /**
   * mode 'new'    - same garment, same colour, blank canvas. They clicked
   *                 through to this product and stayed, so the garment is a
   *                 signal; only the artwork goes.
   * mode 'browse' - close the modal and hand them back the catalog.
   *
   * Both strip ?design= from the URL first, so a refresh (or the back button
   * landing on this entry) does not silently re-apply the share they just
   * chose to leave.
   */
  function spExitSharedDesign(mode) {
    _dmczSharedLock = false;
    try {
      var u = new URL(location.href);
      if (u.searchParams.has('design')) {
        u.searchParams.delete('design');
        history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
      }
    } catch (_) {}

    var banner = document.getElementById('spSharedBanner');
    if (banner && banner.parentNode) banner.parentNode.removeChild(banner);

    if (mode === 'browse') {
      try { closeProductDetail(); } catch (_) {}
      if (window.spTrack) window.spTrack('share_exit_browse', {});
      return;
    }

    // Clear every trace of the shared artwork, including the baked mockups -
    // leaving those behind would put someone else's design back on screen the
    // moment this customer picked a colour.
    _dmczState.uploads = {};
    _dmczState.boxes = {};
    _dmczState.bgKeys = {};
    _dmczState.activePreview = null;
    try { dmczInvalidatePreview(); } catch (_) {}
    try {
      renderDmczPlacements(); renderDmczUploads(); renderDmczPreview(); refreshDmczPrice();
    } catch (_) {}
    if (window.spTrack) window.spTrack('share_exit_new_design', {});
  }

  function renderDmczUploads() {
    var host = document.getElementById('dmczUploads');
    if (!host) return;
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    if (!_dmczState.placements.length) {
      host.innerHTML = '<div class="dmcz__upload-status">' +
        (t('cat.detail.noplacement') || 'Pick a placement above to add artwork.') + '</div>';
      return;
    }
    host.innerHTML = _dmczState.placements.map(function(pid){
      var pre = DMCZ_placementPresets[pid] || { label: pid };
      var up = _dmczState.uploads[pid];
      var inner;
      if (up && up.filename) {
        // Removing the artwork is the one thing a recipient must not be able
        // to do: it strands them on a blank they never chose, with the link
        // they were sent now showing nothing. Starting over is an explicit
        // choice below, not a stray tap on an X.
        inner = _dmczSharedLock
          ? '<span class="dmcz__file dmcz__file--locked">' +
              '<span class="dmcz__file-name">' + up.filename + '</span>' +
            '</span>'
          : '<span class="dmcz__file"><span class="dmcz__file-name">' + up.filename + '</span>' +
            '<button type="button" class="dmcz__file-remove" data-remove="' + pid + '" aria-label="Remove">✕</button></span>';
      } else {
        inner = '<label class="dmcz__upload-btn">' +
                (t('cat.detail.uploadbtn') || 'Upload artwork') +
                '<input type="file" accept="image/*,application/pdf,.ai,.eps,.svg" data-upload="' + pid + '"></label>' +
                '<span class="dmcz__upload-status" data-status="' + pid + '"></span>';
      }
      return '<div class="dmcz__upload" data-zone="' + pid + '">' +
             '<div class="dmcz__upload-head"><span class="dmcz__upload-title">' + dmczSpotLabel(pid) + '</span></div>' +
             '<div class="dmcz__upload-row">' + inner + '</div></div>';
    }).join('') + spSharedLockActions();
    host.querySelectorAll('input[data-upload]').forEach(function(inp){
      inp.addEventListener('change', function(){ dmczHandleUpload(inp.getAttribute('data-upload'), inp); });
    });
    host.querySelectorAll('[data-sharedexit]').forEach(function(btn){
      btn.addEventListener('click', function(){
        spExitSharedDesign(btn.getAttribute('data-sharedexit'));
      });
    });
    host.querySelectorAll('[data-remove]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var rid = btn.getAttribute('data-remove');
        delete _dmczState.uploads[rid];
        delete _dmczState.boxes[rid];
        if (_dmczState.activePreview === rid) _dmczState.activePreview = null;
        renderDmczUploads();
        renderDmczPreview();
      });
    });
    dmczRenderContactAsk();
  }

  // ===== SP_UPLOAD_CONTACT_START
  // "Where should we send your mockup?" under the artwork, once a logo is in
  // (2026-12-11). 31 of 33 unfinished uploads in the last 30 days had nobody
  // to contact: the question was only ever asked on the quote page, and most
  // logos are uploaded here. Optional, never in the way of "Add to quote".
  // The answer goes through SP_UPLOADS.setContact (components.js), which
  // stores it on this browser's uploads in the OS, and into the same session
  // keys the quote form prefills from, so it is not asked twice.
  var _dmczContactSaved = false;
  function dmczContactKnown() {
    try { if (window.SP_UPLOADS && typeof window.SP_UPLOADS.contact === 'function' && window.SP_UPLOADS.contact()) return true; } catch (e) {}
    try { if (sessionStorage.getItem('sp_lead_email') || sessionStorage.getItem('sp_lead_phone')) return true; } catch (e) {}
    return false;
  }
  function dmczRenderContactAsk() {
    var host = document.getElementById('dmczUploads');
    if (!host || !host.parentNode) return;
    var box = document.getElementById('dmczContactAsk');
    var hasArt = Object.keys(_dmczState.uploads || {}).some(function (k) { return _dmczState.uploads[k] && _dmczState.uploads[k].path; });
    var canSave = !!(window.SP_UPLOADS && typeof window.SP_UPLOADS.setContact === 'function');
    var show = hasArt && canSave && !_dmczSharedLock && (_dmczContactSaved || !dmczContactKnown());
    if (!show) { if (box) box.hidden = true; return; }
    if (!box) {
      box = document.createElement('form');
      box.id = 'dmczContactAsk';
      box.className = 'dmcz-contact';
      box.setAttribute('novalidate', '');
      host.parentNode.insertBefore(box, host.nextSibling);
      box.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var inp = box.querySelector('input');
        var err = box.querySelector('[data-err]');
        var v = String((inp && inp.value) || '').trim();
        var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        var isPhone = !isEmail && v.replace(/\D/g, '').length >= 10;
        if (!isEmail && !isPhone) {
          if (err) err.textContent = dmczT('cat.contact.bad') || 'Enter a valid email or phone number.';
          if (inp) inp.focus();
          return;
        }
        var saved = null;
        try { saved = window.SP_UPLOADS.setContact(isEmail ? { email: v } : { phone: v }); } catch (e) {}
        if (!saved) { if (err) err.textContent = dmczT('cat.contact.bad') || 'Enter a valid email or phone number.'; return; }
        try { sessionStorage.setItem(isEmail ? 'sp_lead_email' : 'sp_lead_phone', v); } catch (e) {}
        _dmczContactSaved = true;
        if (window.spTrack) { try { window.spTrack('catalog_upload_contact', { kind: isEmail ? 'email' : 'phone' }); } catch (e) {} }
        dmczRenderContactAsk();
      });
    }
    box.hidden = false;
    if (_dmczContactSaved) {
      box.innerHTML = '<p class="dmcz-contact__ok">&#10003; ' + esc(dmczT('cat.contact.saved') || 'Got it. Your mockup is safe with us.') + '</p>';
      return;
    }
    if (box.querySelector('input')) return;   // already showing; keep what they typed
    box.innerHTML =
      '<label class="dmcz-contact__h" for="dmczContactInput">' + esc(dmczT('cat.contact.h') || 'Where should we send your mockup?') + '</label>' +
      '<p class="dmcz-contact__sub">' + esc(dmczT('cat.contact.sub') || 'Optional. Your email or number, so we can get it to you if the page closes.') + '</p>' +
      '<div class="dmcz-contact__row">' +
        '<input id="dmczContactInput" type="text" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="200" placeholder="' + esc(dmczT('cat.contact.ph') || 'Email or phone number') + '">' +
        '<button type="submit">' + esc(dmczT('cat.contact.go') || 'Save') + '</button>' +
      '</div>' +
      '<div class="dmcz-contact__err" data-err role="alert"></div>';
  }
  // ===== SP_UPLOAD_CONTACT_END

  /**
   * Put one artwork file into the designs bucket and resolve {path, signed_url}.
   *
   * Files go DIRECT to Supabase via a signed upload URL rather than through
   * /api/inbound/upload. That relay is a Vercel serverless function, and
   * Vercel caps serverless request bodies at 4.5 MB — measured on production
   * 2026-08-01, a 4 MB upload returned 201 and a 5 MB upload was refused at
   * the edge before the function ran. The storefront meanwhile advertised
   * 15 MB, so every file between ~4.5 and 15 MB failed with a bare "Upload
   * failed" and no way forward. That is most AI-generated PNG exports and
   * most phone photos.
   *
   * The server still mints the path, enforces the MIME allowlist, the size
   * ceiling and the per-IP rate limit — only the bytes skip the function.
   *
   * Falls back to the old relay if the signed-URL step fails for any reason
   * (older deploy, transient 5xx), so a small file always has a route in.
   */
  // What this window shows right now, kept with the artwork in the OS so an
  // upload that never becomes a request still says which garment, colour,
  // method and placement it was for (2026-12-17; components.js SP_UPLOADS).
  function dmczUploadContext() {
    try {
      var p = _detailProduct || {}, col = dmczCurrentColor(), st = _dmczState || {}, ups = st.uploads || {};
      var qEl = document.getElementById('detailModalQtyInput');
      return {
        product_id: p.product_id || null, style: p.style_number || null, brand: p.brand || null, product_name: p.name || null,
        color_id: col.color_id || null, color: String(col.color_name || '').replace(/_\d+$/, '') || null,
        method: ({ DTG: 'dtg', DTF: 'dtf', Embroidery: 'embroidery' })[st.method] || null,
        placements: (st.placements || []).map(function (id) { var u = ups[id] || {}; return { id: id, path: u.path || null, file: u.filename || null }; }),
        qty: qEl ? (parseInt(qEl.value, 10) || null) : null,
        page: location.href.slice(0, 500), lang: /^fr/i.test(document.documentElement.lang || '') ? 'fr' : 'en'
      };
    } catch (e) { return null; }
  }
  // Called on every change in the window (refreshDmczPrice): debounced there.
  function dmczSyncUploadContext() {
    try {
      if (!window.SP_UPLOADS || typeof window.SP_UPLOADS.setContext !== 'function') return;
      var ups = (_dmczState && _dmczState.uploads) || {}, paths = [];
      Object.keys(ups).forEach(function (k2) { if (ups[k2] && ups[k2].path) paths.push(ups[k2].path); });
      if (paths.length) window.SP_UPLOADS.setContext(dmczUploadContext(), paths);
    } catch (e) {}
  }
  function dmczPutArtwork(file) {
    // 2026-11-18: through SP_UPLOADS (components.js) when it is there: the
    // same file from this browser is stored once, and the OS links this
    // browser's uploads to the request it later sends. Same result shape.
    if (window.SP_UPLOADS && typeof window.SP_UPLOADS.upload === 'function') {
      return window.SP_UPLOADS.upload(file, { page: 'catalog', context: dmczUploadContext() }).then(function (r) {
        if (!r || !r.path) throw new Error('no path');
        return { path: r.path, signed_url: r.signed_url || URL.createObjectURL(file) };
      }).catch(function () { return dmczPutArtworkDirect(file); });
    }
    return dmczPutArtworkDirect(file);
  }
  function dmczPutArtworkDirect(file) {
    var meta = { filename: file.name || 'design', mime: file.type || 'application/octet-stream', bytes: file.size };
    return fetch('https://singhsprint-crm.vercel.app/api/inbound/upload-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(meta),
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.upload_url) throw new Error('no signed url');
        return fetch(d.upload_url, {
          method: 'PUT',
          headers: { 'Content-Type': meta.mime, 'x-upsert': 'false' },
          body: file,
        }).then(function (put) {
          if (!put.ok) throw new Error('storage put ' + put.status);
          // The upload URL is minted BEFORE the object exists, so Supabase
          // cannot sign a read URL alongside it and d.signed_url is empty.
          // Sign now that the bytes are there — the storefront treats a
          // missing signed_url as "no artwork", so skipping this would show
          // an empty stage after a perfectly good upload.
          return fetch('https://singhsprint-crm.vercel.app/api/inbound/upload-url/sign', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: d.path }),
          })
            .then(function (sr) { return sr.ok ? sr.json() : null; })
            .then(function (sj) {
              return {
                path: d.path,
                // Local object URL is the last resort: it renders the preview
                // correctly and costs no egress, and design_path (not the URL)
                // is what the server composites from.
                signed_url: (sj && sj.signed_url) || d.signed_url || URL.createObjectURL(file),
              };
            });
        });
      })
      .catch(function () {
        // Legacy relay. Only viable under ~4.5 MB, which is exactly the range
        // it still serves correctly, so this is a real fallback and not a
        // retry that is guaranteed to fail.
        var fd = new FormData();
        fd.append('file', file);
        fd.append('kind', 'design');
        return fetch('https://singhsprint-crm.vercel.app/api/inbound/upload', { method: 'POST', body: fd })
          .then(function (r) { return r.ok ? r.json() : null; });
      });
  }

  // Upload one file to the CRM inbound endpoint. 15MB cap; friendly error
  // on failure but never blocks the customer from continuing.
  function dmczHandleUpload(pid, inp) {
    var file = inp && inp.files && inp.files[0];
    if (!file) return;
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    var statusEl = document.querySelector('[data-status="' + pid + '"]');
    var setStatus = function(msg, isErr) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = 'dmcz__upload-status' + (isErr ? ' dmcz__upload-status--err' : '');
    };
    if (file.size > 15 * 1024 * 1024) {
      setStatus(t('cat.detail.toolarge') || 'File too large (max 15MB).', true);
      inp.value = '';
      return;
    }
    setStatus(t('cat.detail.uploading') || 'Uploading…', false);
    var _st0 = _dmczState;
    dmczPutArtwork(file)
      .then(function(d){
        // The upload outlived its spot: the window moved to another product,
        // or the spot was unticked while the file was on its way. Landing it
        // anyway put artwork on a spot the customer no longer has selected
        // (and it went to the cart that way).
        if (_dmczState !== _st0) return;
        if (_dmczState.placements.indexOf(pid) < 0) {
          // Swapped for another spot in the same place while uploading: the
          // file follows the swap. Otherwise it has nowhere to go.
          var _loc = (DMCZ_placementPresets[pid] || {}).loc;
          var _to = _dmczState.placements.filter(function (q) {
            return (DMCZ_placementPresets[q] || {}).loc === _loc && !_dmczState.uploads[q];
          })[0];
          if (!_to || !_loc) return;
          pid = _to;
        }
        if (!d || !d.path) {
          setStatus(t('cat.detail.uploadfail') || 'Upload failed - you can try again.', true);
          return;
        }
        _dmczState.uploads[pid] = { path: d.path, signed_url: d.signed_url || '', filename: file.name, file: file };
        // Capture the artwork's aspect ratio (h/w). The canvas box only stores
        // a width; the center→top-left conversion needs the true half-HEIGHT,
        // which is (w * ar) / 2 — assuming square art shifts non-square logos
        // vertically in the baked mockup.
        (function(u){
          try {
            var probe = new Image();
            var ourl = URL.createObjectURL(file);
            probe.onload = function(){
              if (probe.naturalWidth > 0) u.ar = probe.naturalHeight / probe.naturalWidth;
              URL.revokeObjectURL(ourl);
            };
            probe.onerror = function(){ URL.revokeObjectURL(ourl); };
            probe.src = ourl;
          } catch(_) {}
        })(_dmczState.uploads[pid]);
        // Seed a starting box for this placement from its preset (cx/cy → %),
        // make it the active preview, and paint it onto the garment live.
        if (!_dmczState.boxes[pid]) {
          var pr = DMCZ_placementPresets[pid] || {};
          _dmczState.boxes[pid] = {
            x: Math.round((typeof pr.cx === 'number' ? pr.cx : 0.5) * 100),
            y: Math.round((typeof pr.cy === 'number' ? pr.cy : 0.4) * 100),
            w: 26
          };
        }
        _dmczState.activePreview = pid;
        renderDmczUploads();
        renderDmczPreview();
        // Art uploaded while a key-out mode is already selected: compute it now
        // so the stage never shows one frame of un-keyed artwork.
        if (dmczRemoveBgFor(pid)) {
          dmczArtSrc(pid, function (src) {
            var a = document.getElementById('dmczArt');
            if (a && src) a.src = src;
          });
        }
      })
      .catch(function(){
        setStatus(t('cat.detail.uploadfail') || 'Upload failed - you can try again.', true);
      });
  }

  // ---- Inline live preview canvas (replaces the popup mockup composer) ----
  // The customer drags their uploaded artwork onto the garment photo and
  // scales it with a slider, exactly like the jersey builder's #czStage. The
  // box {x,y,w} (% of the stage) is stored per placement in _dmczState.boxes
  // and threaded onto the cart item as design_boxes.

  // Which placement ids currently have uploaded artwork (drives tabs + stage).
  // Artwork that lives ONLY server-side — a design restored from /d/<token>,
  // where the read projection hands over a storage key and never a
  // downloadable URL. The local canvas has no bitmap to draw, so the only way
  // to show it is a fresh composite. Called from renderDmczPreview, so ANY
  // state change that reaches the stage self-heals: change the colour, the
  // placement, the print method, the background key, and the design re-renders
  // on the new blank instead of going stale or vanishing.
  //
  // Normal uploads keep their signed_url and redraw locally, so they are
  // deliberately NOT re-baked here — that would be a server round trip on
  // every swatch click for people who don't need one.
  var _dmczRebaking = {};
  function dmczEnsureSharedComposites() {
    var color = (_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {};
    if (!color.color_id) return;
    (_dmczState.placements || []).forEach(function (pid) {
      var u = _dmczState.uploads[pid];
      if (!u || !u.path || u.signed_url) return;      // nothing to do, or drawable locally
      if (_dmczPreviewUrl[pid]) return;               // already have one for this colour
      var key = pid + '|' + color.color_id + '|' + dmczBgKeyFor(pid);
      if (_dmczRebaking[key]) return;                 // in flight
      _dmczRebaking[key] = true;
      var b = _dmczState.boxes[pid] || { x: 50, y: 40, w: 26 };
      var halfH = (b.w / 100) * (u.ar || 1) / 2;
      function c01(v) { return Math.max(0, Math.min(1, v)); }
      fetch(DMCZ_COMPOSE_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          color_id: color.color_id,
          placement: pid,
          design_path: u.path,
          box: { x: c01((b.x - b.w / 2) / 100), y: c01(b.y / 100 - halfH), w: c01(b.w / 100) },
          remove_bg: dmczRemoveBgFor(pid),
          remove_bg_color: dmczRemoveBgFor(pid) ? dmczBgKeyFor(pid) : null,
          session_id: (function () { try { return localStorage.getItem('singhsCartId_v1'); } catch (e) { return null; } })()
        })
      }).then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) {
          delete _dmczRebaking[key];
          var url = j && (j.mockup_url || j.url);
          if (!url) return;
          // Guard against a slow response landing after the customer has moved
          // on — only accept it if the colour it was rendered for is still the
          // one on screen.
          var now = (_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {};
          if (now.color_id !== color.color_id) return;
          _dmczPreviewUrl[pid] = url;
          renderDmczPreview();
        })
        .catch(function () { delete _dmczRebaking[key]; });
    });
  }

  function dmczPlacementsWithArt() {
    return (_dmczState.placements || []).filter(function(pid){
      var u = _dmczState.uploads[pid];
      if (!u) return false;
      // signed_url  → a live upload: we can draw it and let them drag it.
      // baked mockup → the artwork is already burned into the garment image,
      //                so it is visible with nothing to overlay.
      // A design restored from /d/<token> only ever has the second: the read
      // projection deliberately withholds a downloadable artwork URL. Without
      // this clause the recipient of a shared design landed on a BARE BLANK
      // captioned "Upload artwork to see it here" — the exact opposite of what
      // was sent to them.
      return !!(u.signed_url || (u.path && _dmczPreviewUrl[pid]));
    });
  }

  // Pick the garment photo for a placement's side. front-ish presets → front
  // image, back → back image, sleeve/side → side image; fall back front → hero.
  // The colour-matched side blank the sleeve pipeline composites on, cached
  // server-side per (colour, side). Until 2026-07-31 this file staged sleeve
  // art on /images/sleeve-left.png — a generic white crop the server stopped
  // using when sleeve rendering moved to the AI pipeline. Customers dragged
  // their logo around one image and got back another.
  var DMCZ_SLEEVE_BLANK_API = 'https://singhsprint-crm.vercel.app/api/shop/sleeve-blank';
  var _dmczSleeveBlanks   = {};   // "<colorId>|<side>" -> {url,marker} | null
  var _dmczSleeveBlankReq = {};
  var _dmczSleevePending  = {};   // "<colorId>|<side>" -> true while generating
  function dmczSleeveSide(pid) { return /right/i.test(pid || '') ? 'right' : 'left'; }
  /** Which generated view a placement needs, or null if it needs neither. */
  function dmczBlankView(pid) {
    if (pid === 'neck-tag') return 'neck';
    return /sleeve/i.test(pid || '') ? 'sleeve' : null;
  }
  function dmczSleeveBlank(colorId, side, view) {
    if (!colorId) return Promise.resolve(null);
    view = view || 'sleeve';
    var key = colorId + '|' + side + '|' + view;
    if (Object.prototype.hasOwnProperty.call(_dmczSleeveBlanks, key)) return Promise.resolve(_dmczSleeveBlanks[key]);
    if (_dmczSleeveBlankReq[key]) return _dmczSleeveBlankReq[key];
    var pr = fetch(DMCZ_SLEEVE_BLANK_API + '?color_id=' + encodeURIComponent(colorId) + '&side=' + side + '&view=' + view)
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){
        var v = (j && j.url) ? { url: j.url, marker: j.marker || null } : null;
        // Only memoise a SUCCESS. A 404 (deploy skew) or a generation blip
        // used to be cached as a permanent null, so one bad moment pinned the
        // customizer to the placeholder for the rest of the session.
        if (v) _dmczSleeveBlanks[key] = v; else delete _dmczSleeveBlankReq[key];
        return v;
      })
      .catch(function(){ delete _dmczSleeveBlankReq[key]; return null; });
    _dmczSleeveBlankReq[key] = pr;
    return pr;
  }
  // Kick off the fetch for a sleeve placement; repaint (and seed the box on
  // the real print zone) once it lands.
  //
  // The primed latch is load-bearing. This runs from inside
  // renderDmczPreview(), and its .then() calls renderDmczPreview() again.
  // Once the blank is memoised, dmczSleeveBlank() resolves synchronously, so
  // without the latch every paint schedules another paint — an unbounded
  // microtask loop that locks the tab. It only bites after the first
  // successful fetch, which is why it showed up as "freezes when I upload".
  // Set BEFORE the await so re-entry during the in-flight request is
  // covered too.
  var _dmczSleevePrimed = {};
  function dmczPrimeSleeveBlank(pid, color) {
    var view = dmczBlankView(pid);
    if (!view || !color || !color.color_id) return;
    var pkey = color.color_id + '|' + dmczSleeveSide(pid) + '|' + view;
    if (_dmczSleevePrimed[pkey]) return;
    _dmczSleevePrimed[pkey] = true;
    dmczSleeveBlank(color.color_id, dmczSleeveSide(pid), view).then(function(info) {
      if (!info || !info.url) return;
      if (info.marker && !_dmczBoxTouched[pid]) {
        _dmczState.boxes[pid] = {
          x: Math.round((info.marker.x + info.marker.w / 2) * 100),
          y: Math.round((info.marker.y + info.marker.h / 2) * 100),
          w: Math.round(info.marker.w * 100)
        };
      }
      try { renderDmczPreview(); } catch (_) {}
    });
  }

  // ── Neutral inside-collar placeholder ────────────────────────────────
  // No catalog photo shows the inside of a collar, and the AI blank takes
  // ~15s the first time anyone picks a colour. Falling back to the FRONT
  // photo for that window was actively misleading: customers saw a chest
  // shot while placing a neck label. This draws a plain, level, colour-
  // matched inside-back-neck instead — instant, no network, and obviously
  // the same view the real render will replace it with.
  function dmczShade(hex, amt) {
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
  var _dmczNeckPh = {};
  function dmczNeckPlaceholder(color) {
    var hex = (color && color.hex_code) || '#cccccc';
    if (_dmczNeckPh[hex]) return _dmczNeckPh[hex];
    var panel = dmczShade(hex, 0.08);   // interiors read a touch lighter
    var lo    = dmczShade(hex, -0.06);  // falloff toward the hem
    var band  = dmczShade(hex, -0.16);  // ribbed collar band
    var rib   = dmczShade(hex, 0.12);
    var edge  = 'rgba(0,0,0,.13)';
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
    _dmczNeckPh[hex] = url;
    return url;
  }

  function dmczGarmentSideUrl(pid, color) {
    var pre = DMCZ_placementPresets[pid] || {};
    var loc = pre.loc || 'front';
    var front = color.mockup_front_url || (_detailProduct && _detailProduct.hero_image_url);
    if (loc === 'back') return color.mockup_back_url || front;
    if (loc === 'neck') {
      // No catalog photo shows the inside of a collar — always the generated
      // blank. The front photo is only a holding image while it loads.
      var nk = color.color_id ? _dmczSleeveBlanks[color.color_id + '|left|neck'] : null;
      return (nk && nk.url) ? nk.url : dmczNeckPlaceholder(color);
    }
    if (loc === 'left-sleeve' || loc === 'right-sleeve' || loc === 'side') {
      // The AI blank, then the static placeholder only while it loads or if
      // generation failed. Never the front photo — a logo on the chest reads
      // wrong for a sleeve hit.
      //
      // color.mockup_side_url used to win here. It can't: /api/shop/compose
      // sends every sleeve through the AI pipeline and never looks at the
      // catalog photo, so preferring it meant the customer dragged their
      // artwork around a three-quarter full-body shot and got back a bicep
      // close-up with the logo somewhere else entirely. The catalog side
      // photo is still the right image for the gallery — just not for
      // staging a print.
      var cached = color.color_id ? _dmczSleeveBlanks[color.color_id + '|' + dmczSleeveSide(pid) + '|sleeve'] : null;
      if (cached && cached.url) return cached.url;
      return (loc === 'right-sleeve') ? '/images/sleeve-right.png?v=2' : '/images/sleeve-left.png?v=2';
    }
    return front;  // front, hood, cap, bag, apron, leg → front view
  }

  // ── In-modal preview state ────────────────────────────────────────────
  // Before this, the catalog composed mockups only when you pressed Add to
  // quote, and swallowed every failure — so you could add an item with no
  // mockup and no warning. Now you can see the real composite first.
  var DMCZ_COMPOSE_API   = 'https://singhsprint-crm.vercel.app/api/shop/compose';
  var _dmczPreviewUrl    = {};   // placement -> composed mockup URL
  var _dmczPreviewMsg    = '';   // status / error line under the stage
  var _dmczSleeveNote    = '';   // "generating your colour" line, sleeve only
  var _dmczPreviewBusy   = false;
  var _dmczBoxTouched    = {};   // placement -> customer has moved/resized it

  // Garment srcs we have already painted once. Without this every repaint
  // re-applied .dmcz__stage--loading and the stage shimmered blank for a
  // frame — including on the repaint that starts a composite render, which
  // is exactly when the customer needs to keep seeing their layout.
  var _dmczImgSeen = {};
  window.dmczImgSeen = function (img) {
    try { _dmczImgSeen[img.getAttribute('data-key') || img.src] = 1; } catch (_) {}
    if (img.parentNode) img.parentNode.classList.remove('dmcz__stage--loading');
  };

  /**
   * Header price block. Two lines — the figure, then the qualifier — because
   * the header is a fixed-height row and the old single inline string
   * ("From $22.45 /unit · 1-side print") wrapped to three lines there.
   */
  // The pricing ladder's break points. Quantities BETWEEN two breaks are one
  // flat tier — 1-4 all cost the same — so changing the qty inside that band
  // legitimately does not move the price. Verified against /api/pricing:
  // Comfort Colors 1567 is $69.95 at qty 1,2,3 and 4, then $62.95 at 5.
  // That is correct, but a customer typing a new number and seeing nothing
  // happen reads it as a dead control, so the band and the next break are now
  // stated under the price.
  // Must match pricing_configs.qty_tiers — the engine's ladder tops out at
  // 200. This listed a 500 break that has never existed, so the hint promised
  // "add N more for $X each" at a quantity where the price does not change:
  // a savings promise the engine cannot keep. Mirrors QTY_TIER_FLOORS in the
  // CRM domain registry (GET /api/v1/registry).
  // 2026-12-08: the breaks moved to 5-11 / 12-23 / 24-69 / 70-149 / 150-299 / 300+.
  // 2026-12-09: 6-11 / 12-23 / 24-49 / 50-99 / 100-149 / 150-199 / 200+.
  var DMCZ_BREAKS = [6, 12, 24, 50, 100, 150, 200];
  var _dmczBreakPrice = {};   // cache key -> unit price at the next break

  function dmczNextBreak(qty) {
    for (var i = 0; i < DMCZ_BREAKS.length; i++) if (DMCZ_BREAKS[i] > qty) return DMCZ_BREAKS[i];
    return null;   // already at or past the top break
  }

  // One fetch per (product, method, sides, break) — not per keystroke. Typing
  // 1, 2, 3, 4 all resolve to the same break and reuse the first answer.
  function dmczRenderBreakHint(p, qty, method, embPlac, sides, mixParam) {
    // Lives INSIDE #detailModalPrice, under the "/unit · 1-side print" line.
    // As a sibling it became a flex item in the modal header and sat beside
    // the price, crowding the SHARE button.
    var priceEl = document.getElementById('detailModalPrice');
    if (!priceEl) return;
    var host = priceEl.querySelector('.detail-modal__break-hint');
    if (!host) {
      host = document.createElement('div');
      host.className = 'detail-modal__break-hint';
      priceEl.appendChild(host);
    }
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    var next = dmczNextBreak(qty);
    if (!next) { host.textContent = ''; return; }
    // Same colour rule as the main price fetch below — and the colour has to
    // be in the CACHE KEY as well as the query string. Keying without it
    // would hand a Black break-price to a customer who has switched to the
    // clearance colourway, which is the same substitution bug one layer up.
    var breakColorId = ((_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {}).color_id;
    var key = [p.product_id, breakColorId || '', mixParam ? 'mix~' + mixParam : method, embPlac, sides, next].join('|');
    var show = function (unit) {
      if (!unit) { host.textContent = ''; return; }
      // One idea, not two. "Same price to 99 · $11.95 each at 100+" was
      // explaining the tier AND advertising the break in the same breath and
      // read as noise. The break alone answers "what do I get if I order
      // more", and implies the tier without spelling it out.
      host.textContent = (t('cat.detail.nextbreak') || '${p} each at {n}+')
        .replace('{p}', Number(unit).toFixed(2))
        .replace('{n}', next);
    };
    if (Object.prototype.hasOwnProperty.call(_dmczBreakPrice, key)) { show(_dmczBreakPrice[key]); return; }
    host.textContent = '';
    fetch('https://singhsprint-crm.vercel.app/api/pricing?product_id=' + encodeURIComponent(p.product_id) +
          (breakColorId ? '&color_id=' + encodeURIComponent(breakColorId) : '') +
          '&qty=' + next + '&decoration_method=' + encodeURIComponent(mixParam ? 'dtg' : method) +
          (embPlac ? '&embroidery_placements=' + encodeURIComponent(embPlac) : '') +
          (mixParam ? '&placement_methods=' + encodeURIComponent(mixParam) : '') +
          // `sides` — NOT `print_sides`. /api/pricing reads `sides`
          // (route.ts:63); an unknown param silently defaults to 1, so this
          // break hint quoted the ONE-SIDE price for a multi-location job:
          // $14.95 instead of $21.95 on a 3-location tee at qty 25.
          '&sides=' + sides
          // No `supplier_units` here on purpose: the hint prices a DIFFERENT
          // quantity, and the supplier fee amortises over units, so a count
          // gathered for this qty would misprice the break.
          )
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var u = j && (j.unit_price || j.price_per_unit || j.unit);
        _dmczBreakPrice[key] = (typeof u === 'number' && u > 0) ? u : null;
        // Only paint if the customer is still in the same band.
        if (dmczNextBreak(dmczCurrentQty()) === next) show(_dmczBreakPrice[key]);
      })
      .catch(function () { _dmczBreakPrice[key] = null; });
  }

  function dmczPriceMarkup(unit, perUnit, sideWord) {
    return '<strong>$' + Number(unit).toFixed(2) + '</strong>' +
           '<span class="detail-modal__price-sub">' + esc(perUnit) +
           (sideWord ? ' \u00b7 ' + esc(sideWord) : '') + '</span>';
  }

  /**
   * Browser twin of the server's remove-bg 'global' colour key
   * (lib/mockups/remove-bg.ts, mode:'global'). Same constants, same maths, so
   * what the customer drags around IS what compose will paint. Mutates in place.
   *
   * The old preview faked this with mix-blend-mode:multiply, which only ever
   * approximated a WHITE knockout — on a navy tee with a black-boxed logo it
   * just darkened the box and the customer had to press "Preview on garment"
   * to find out what they were actually buying.
   */
  var DMCZ_BG_HARD = 55;
  var DMCZ_BG_SOFT = 140;
  function dmczBgTarget(key, data, w, h) {
    if (key === 'white') return { r: 255, g: 255, b: 255 };
    if (key === 'black') return { r: 0, g: 0, b: 0 };
    // 'auto' — average the four corners, exactly as the server does.
    var c = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
    return {
      r: (data[c[0]]     + data[c[1]]     + data[c[2]]     + data[c[3]])     / 4,
      g: (data[c[0] + 1] + data[c[1] + 1] + data[c[2] + 1] + data[c[3] + 1]) / 4,
      b: (data[c[0] + 2] + data[c[1] + 2] + data[c[2] + 2] + data[c[3] + 2]) / 4
    };
  }
  function dmczKeyOut(data, w, h, key) {
    var t = dmczBgTarget(key, data, w, h);
    var band = Math.max(1, DMCZ_BG_SOFT - DMCZ_BG_HARD);
    for (var p = 0; p < data.length; p += 4) {
      var dr = data[p] - t.r, dg = data[p + 1] - t.g, db = data[p + 2] - t.b;
      var d = Math.sqrt(dr * dr + dg * dg + db * db);
      if (d <= DMCZ_BG_HARD) data[p + 3] = 0;
      else if (d < DMCZ_BG_SOFT) data[p + 3] = Math.round(data[p + 3] * ((d - DMCZ_BG_HARD) / band));
    }
  }
  /**
   * Resolve the image src for a placement under the current bg mode, then call
   * back. Reads pixels from the original File via a blob URL rather than the
   * signed URL — same-origin, so the canvas is never tainted, and it costs no
   * storage egress. Result is memoised per (placement, mode).
   */
  function dmczArtSrc(pid, cb) {
    var up = _dmczState.uploads[pid];
    if (!up) return cb('');
    var key = dmczBgKeyFor(pid);
    if (key === 'off' || !up.file) return cb(up.signed_url || '');
    up._keyed = up._keyed || {};
    if (up._keyed[key]) return cb(up._keyed[key]);
    var img = new Image();
    var ourl = URL.createObjectURL(up.file);
    img.onload = function () {
      try {
        var c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        var g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        var id = g.getImageData(0, 0, c.width, c.height);
        dmczKeyOut(id.data, c.width, c.height, key);
        g.putImageData(id, 0, 0);
        up._keyed[key] = c.toDataURL('image/png');
      } catch (_) { up._keyed[key] = up.signed_url || ''; }
      URL.revokeObjectURL(ourl);
      cb(up._keyed[key]);
    };
    img.onerror = function () { URL.revokeObjectURL(ourl); cb(up.signed_url || ''); };
    img.src = ourl;
  }

  /** One line explaining what the selected key-out mode will do. */
  function dmczBgHelp() {
    var t = dmczT;
    switch (dmczBgKeyFor(_dmczState.activePreview)) {
      case 'white': return t('cat.detail.bg.help.white') || 'Knocks out white everywhere in the artwork.';
      case 'black': return t('cat.detail.bg.help.black') || 'Knocks out black everywhere in the artwork.';
      case 'auto':  return t('cat.detail.bg.help.auto')  || 'Knocks out the colour sampled from the artwork corners.';
      default:      return t('cat.detail.bg.help.off')   || 'Artwork kept as-is.';
    }
  }

  // Any edit invalidates a baked preview: it was rendered from the old box.
  function dmczInvalidatePreview(pid) {
    if (pid) delete _dmczPreviewUrl[pid]; else _dmczPreviewUrl = {};
  }

  function dmczPreviewOnGarment() {
    var pid   = _dmczState.activePreview;
    var up    = _dmczState.uploads[pid];
    var color = (_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {};
    if (!up || !up.path)   { _dmczPreviewMsg = dmczT('cat.detail.prevneedart')  || 'Upload artwork for this placement first.'; renderDmczPreview(); return; }
    if (!color.color_id)   { _dmczPreviewMsg = dmczT('cat.detail.prevneedcolor')|| 'Pick a garment colour first.'; renderDmczPreview(); return; }
    var b = _dmczState.boxes[pid] || { x: 50, y: 40, w: 26 };
    var halfH = (b.w / 100) * (up.ar || 1) / 2;
    function c01(v) { return Math.max(0, Math.min(1, v)); }
    _dmczPreviewBusy = true;
    _dmczPreviewMsg  = dmczT('cat.detail.prevbusy') || 'Rendering your mockup…';
    renderDmczPreview();
    fetch(DMCZ_COMPOSE_API, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        color_id: color.color_id, placement: pid,
        design_path: up.path, design_url: up.signed_url || null,
        box: { x: c01((b.x - b.w / 2) / 100), y: c01(b.y / 100 - halfH), w: c01(b.w / 100) },
        remove_bg: dmczRemoveBgFor(pid),
        remove_bg_color: dmczRemoveBgFor(pid) ? dmczBgKeyFor(pid) : null,
        session_id: (function(){ try { return localStorage.getItem('singhsCartId_v1'); } catch (_) { return null; } })()
      })
    }).then(function(r){ return r.json().then(function(j){ return { ok: r.ok, j: j }; }); })
      .then(function(res){
        var url = res.ok && res.j ? (res.j.mockup_url || res.j.url) : null;
        if (!url) {
          _dmczPreviewBusy = false;
          _dmczPreviewMsg  = (dmczT('cat.detail.prevfail') || 'Preview failed') + ': ' + ((res.j && res.j.error) || 'unknown error');
          renderDmczPreview();
          return;
        }
        // Hold the staged view (dimmed, spinner) until the composite has
        // actually DECODED, not merely arrived. Swapping the <img> src the
        // moment the JSON lands tore the stage down to a shimmer for however
        // long the PNG took to fetch — the customer lost sight of their own
        // layout at the one moment they are checking it. Preloading means the
        // swap is a single clean frame.
        var pre  = new Image();
        var done = false;
        var land = function () {
          if (done) return;
          done = true;
          _dmczImgSeen[url]    = 1;
          _dmczPreviewBusy     = false;
          _dmczPreviewUrl[pid] = url;
          _dmczPreviewMsg      = '';
          renderDmczPreview();
        };
        pre.onload = pre.onerror = land;
        // Never strand the spinner on a stalled image request.
        setTimeout(land, 12000);
        pre.src = url;
      })
      .catch(function(e){
        _dmczPreviewBusy = false;
        _dmczPreviewMsg  = (dmczT('cat.detail.prevfail') || 'Preview failed') + ': ' + ((e && e.message) || e);
        renderDmczPreview();
      });
  }

  // Make the #dmczArt overlay draggable around #dmczStage; mutates the active
  // box's x/y (% of stage), clamped 4–96%. Mirrors jerseys' makeDragEl.
  function dmczMakeDragEl(box) {
    var stage = document.getElementById('dmczStage');
    var el = document.getElementById('dmczArt');
    if (!stage || !el || !box) return;
    var dragging = false;
    el.addEventListener('pointerdown', function(e){ dragging = true; try { el.setPointerCapture(e.pointerId); } catch(_){} e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('pointermove', function(e){
      if (!dragging) return;
      var r = stage.getBoundingClientRect();
      box.x = Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100));
      box.y = Math.max(4, Math.min(96, ((e.clientY - r.top) / r.height) * 100));
      el.style.left = box.x + '%'; el.style.top = box.y + '%';
    });
    var end = function(e){ dragging = false; try { el.releasePointerCapture(e.pointerId); } catch(_){} };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  // Build the inline stage: garment photo + draggable artwork overlay, with
  // per-placement tabs when more than one placement has art, plus a size
  // slider and a "remove white background" toggle below.
  function renderDmczPreview() {
    var host = document.getElementById('dmczPreviewWrap');
    if (!host) return;
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    // Fill in any composite the local canvas cannot draw (restored shares),
    // for whatever colour / placement / background is selected right now.
    try { dmczEnsureSharedComposites(); } catch (e) {}
    var withArt = dmczPlacementsWithArt();
    var hasArt = withArt.length > 0;
    var color = (_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {};

    // Always render the garment. When art exists, show it on the active
    // placement's side (and let the customer drag/scale it). When nothing's
    // uploaded yet, show the bare garment front with a caption prompting an
    // upload — no separate "hint-only" empty state.
    // Available blank-garment photos for this colour (front / back / side).
    var views = _galleryViewsForColor(color, _detailProduct && _detailProduct.hero_image_url);

    var active, garment, up, box, artImg;
    if (hasArt) {
      // Keep activePreview pointing at a placement that still has art.
      if (withArt.indexOf(_dmczState.activePreview) < 0) _dmczState.activePreview = withArt[0];
      active = _dmczState.activePreview;
      // Fetch the real sleeve blank if this placement needs one (no-op for
      // chest/back, and a no-op once cached).
      dmczPrimeSleeveBlank(active, color);
      // A baked composite for this placement IS the garment view — it already
      // contains the artwork, so the draggable overlay is hidden below.
      var baked = _dmczPreviewUrl[active] || null;
      garment = baked ? baked : imgUrl(dmczGarmentSideUrl(active, color));
      up = _dmczState.uploads[active] || {};
      // Still generating this colour's sleeve view? Say so. Sitting silently
      // on the white placeholder reads as broken, and it's the one moment
      // the wait is real.
      var _vw = dmczBlankView(active);
      if (!baked && _vw && color.color_id
          && _dmczSleevePending[color.color_id + '|' + dmczSleeveSide(active) + '|' + _vw]) {
        _dmczSleeveNote = t('cat.detail.sleevewarm')
          || 'Matching this sleeve view to your garment colour - about 15 seconds, and only the first time anyone picks this colour.';
      } else {
        _dmczSleeveNote = '';
      }
      if (!_dmczState.boxes[active]) {
        var pr = DMCZ_placementPresets[active] || {};
        _dmczState.boxes[active] = {
          x: Math.round((typeof pr.cx === 'number' ? pr.cx : 0.5) * 100),
          y: Math.round((typeof pr.cy === 'number' ? pr.cy : 0.4) * 100),
          w: 26
        };
      }
      box = _dmczState.boxes[active];
      // Paint with whatever key-out state we already have; if this mode hasn't
      // been computed yet the callback below swaps the src in once it is.
      var keyedNow = (dmczRemoveBgFor(active) && up._keyed)
        ? up._keyed[dmczBgKeyFor(active)] : null;
      artImg = baked ? '' : '<img id="dmczArt" src="' + esc(keyedNow || up.signed_url || '') + '" alt="" draggable="false" ' +
        'style="position:absolute;top:' + box.y + '%;left:' + box.x + '%;width:' + box.w + '%;' +
        'transform:translate(-50%,-50%);object-fit:contain;cursor:move;touch-action:none;' +
        'filter:drop-shadow(0 1px 2px rgba(0,0,0,.2))">';
    } else {
      // Bare garment — show whichever view the customer picked (front by
      // default), so they can browse front/back/side before customizing.
      if (!views.some(function(v){ return v.key === _dmczState.garmentView; })) {
        _dmczState.garmentView = (views[0] && views[0].key) || 'front';
      }
      var curView = views.filter(function(v){ return v.key === _dmczState.garmentView; })[0] || views[0];
      garment = curView ? curView.url : imgUrl(dmczGarmentSideUrl(null, color));
      artImg = '';
    }

    // Sleeve and inside-neck views do not exist as catalog photography — we
    // generate them, colour-matched, per garment colour. That is fine as a
    // placement guide and misleading as a product shot, so say which one the
    // customer is looking at. Chest and back views are real supplier photos
    // and get no badge.
    var renderBadge = (hasArt && dmczBlankView(active))
      ? '<span class="dmcz__render-tag" title="' +
          esc(t('cat.detail.rendertip') || 'This view is generated to show placement. The garment colour is matched to your pick; it is not a photograph of the printed item.') +
        '">' + esc(t('cat.detail.rendertag') || 'Render - placement guide') + '</span>'
      : '';

    // Front/back/side thumbnail switcher — only in the blank state (when art is
    // present the placement tabs already drive which side shows).
    var viewStrip = '';
    if (!hasArt && views.length > 1) {
      viewStrip = '<div class="dmcz__views">' + views.map(function(v){
        return '<button type="button" class="dmcz__view" data-view="' + esc(v.key) + '" aria-pressed="' + (v.key === _dmczState.garmentView) + '" title="' + esc(v.label) + '">' +
          '<img src="' + esc(v.url) + '" alt="' + esc(v.label) + '" loading="lazy" decoding="async">' +
        '</button>';
      }).join('') + '</div>';
    }

    // Tabs (only when 2+ placements have art).
    var tabs = '';
    if (withArt.length > 1) {
      tabs = '<div class="dmcz__preview-tabs">' + withArt.map(function(pid){
        var pre = DMCZ_placementPresets[pid] || { label: pid };
        return '<button type="button" class="dmcz__preview-tab" data-prevtab="' + esc(pid) + '" aria-pressed="' + (pid === active) + '">' + esc(dmczSpotLabel(pid)) + '</button>';
      }).join('') + '</div>';
    }

    // Caption shown only when there's no artwork yet.
    var caption = hasArt ? '' :
      '<div class="detail-modal__preview-cap">' +
      (t('cat.detail.uploadtosee') || 'Upload artwork to see it here') + '</div>';

    // Size slider + remove-bg toggle only apply when artwork is present -
    // and never on a shared design. Both invalidate the baked mockup, which on
    // a share is the ONLY thing rendering the artwork (see _dmczSharedLock),
    // so using either wipes the design off the garment. Hidden rather than
    // disabled: a greyed-out slider still says "this is yours to adjust", and
    // it is not.
    var sharedLock = hasArt && _dmczSharedLock;
    // BOTH conditions, and hasArt FIRST. `box` is only assigned in the hasArt
    // branch above (it is declared undefined alongside active/garment/up), so
    // Math.round(box.w) throws on a product with no artwork — which is every
    // product the moment you open it. The original code never hit that because
    // the whole string lived inside `hasArt ? ... : ''` and was therefore never
    // evaluated; pulling these two rows out of that ternary to gate them on the
    // share lock lost the laziness. Shipped 2026-08-02, took the catalog modal
    // down on every click, reverted within the hour.
    var showEdits = hasArt && !sharedLock;
    var sizeRow = !showEdits ? '' :
        '<div class="dmcz__size-row">' +
          '<span data-i18n="cat.detail.designsize">' + (t('cat.detail.designsize') || 'Size') + '</span>' +
          '<input type="range" id="dmczSize" min="10" max="80" step="1" value="' + Math.round(box.w) + '">' +
        '</div>';
    var bgBlock = !showEdits ? '' :
        '<div class="dmcz__bg">' +
          '<div class="dmcz__bg-label">' + esc(t('cat.detail.removebg') || 'Remove background colour') + '</div>' +
          '<div class="dmcz__bg-seg" role="group">' +
            DMCZ_BG_KEYS.map(function(k){
              return '<button type="button" class="dmcz__bg-btn' + (k === dmczBgKeyFor(active) ? ' is-on' : '') +
                     '" data-bg="' + k + '" aria-pressed="' + (k === dmczBgKeyFor(active)) + '">' +
                     esc(t('cat.detail.bg.' + k) || (k.charAt(0).toUpperCase() + k.slice(1))) +
                     '</button>';
            }).join('') +
          '</div>' +
          '<p class="dmcz__bg-help">' + esc(dmczBgHelp()) + '</p>' +
        '</div>';
    var controls = hasArt ?
      '<div class="dmcz__controls">' +
        sizeRow +
        bgBlock +
        (sharedLock
          ? '<p class="dmcz__shared-note">' +
              esc(dmczT('cat.share.fixednote') ||
                  'The artwork is fixed as it was sent. Colour, placement and quantity are still yours to change.') +
            '</p>'
          : '') +
        // No "Preview on garment" button. The stage now applies the SAME
        // colour key the server will, so what the customer sees is already the
        // mockup — a button that re-renders it server-side was asking them to
        // pay a round trip to confirm what was in front of them. The real
        // composite is still produced on Add to quote (see composeJobs).
        '<div class="dmcz__preview-row">' +
          (_dmczSleeveNote ? '<span class="dmcz__preview-msg">' + esc(_dmczSleeveNote) + '</span>' : '') +
          (_dmczPreviewMsg ? '<span class="dmcz__preview-msg">' + esc(_dmczPreviewMsg) + '</span>' : '') +
        '</div>' +
      '</div>' : '';

    host.innerHTML = tabs +
      '<div class="dmcz__stage' +
        (_dmczImgSeen[garment] ? '' : ' dmcz__stage--loading') +
        (_dmczPreviewBusy ? ' dmcz__stage--busy' : '') +
        (hasArt ? '' : ' dmcz__stage--zoom') + '" id="dmczStage">' +
        '<img class="dmcz__stage-garment" src="' + esc(garment) + '" data-key="' + esc(garment) + '" alt="" loading="eager" decoding="async" onload="dmczImgSeen(this)">' +
        artImg +
        renderBadge +
      '</div>' +
      viewStrip +
      caption +
      controls;

    // Blank state: clicking the garment opens it full-size in the lightbox,
    // and the thumbnail strip swaps which view (front/back/side) is shown.
    if (!hasArt) {
      var gimg = host.querySelector('.dmcz__stage-garment');
      if (gimg) gimg.addEventListener('click', function(){ openImgLightbox(gimg.getAttribute('src')); });
      host.querySelectorAll('[data-view]').forEach(function(b){
        b.addEventListener('click', function(){ _dmczState.garmentView = b.getAttribute('data-view'); renderDmczPreview(); });
      });
    }

    // Tab switching.
    host.querySelectorAll('[data-prevtab]').forEach(function(b){
      b.addEventListener('click', function(){ _dmczState.activePreview = b.getAttribute('data-prevtab'); renderDmczPreview(); });
    });
    if (hasArt) {
      // Size slider: live-resize the artwork without a full re-render.
      var size = document.getElementById('dmczSize');
      if (size) size.addEventListener('input', function(){
        box.w = parseInt(this.value, 10) || 26;
        _dmczBoxTouched[active] = true;
        dmczInvalidatePreview(active);   // baked from the old size
        var a = document.getElementById('dmczArt');
        if (a) a.style.width = box.w + '%';
      });
      // Dragging invalidates a baked preview too — but only once the pointer
      // actually goes down, so a repaint doesn't clear it spuriously.
      var artEl = document.getElementById('dmczArt');
      if (artEl) artEl.addEventListener('pointerdown', function(){
        _dmczBoxTouched[active] = true;
        dmczInvalidatePreview(active);
      });
      // Background key-out. Same four modes as the quote builder so a customer
      // sees one control wherever they customize.
      host.querySelectorAll('.dmcz__bg-btn').forEach(function(b){
        b.addEventListener('click', function(){
          var k = b.getAttribute('data-bg');
          var act = _dmczState.activePreview;
          if (!act || k === dmczBgKeyFor(act)) return;
          dmczSetBgKeyFor(act, k);
          // Only THIS placement's bake is stale now. Clearing the whole map
          // (what the global flag forced) threw away every other placement's
          // composite and re-fetched them all for a change they didn't share.
          dmczInvalidatePreview(act);
          if (act) dmczArtSrc(act, function (src) {
            var a = document.getElementById('dmczArt');
            if (a && src) a.src = src; else renderDmczPreview();
          });
          renderDmczPreview();
        });
      });
      // Drag the artwork around the garment.
      dmczMakeDragEl(box);
    }
  }

  // Live all-in price for the current method/placements/qty. Guarded
  // against races (only the latest request applies, and only if the modal
  // is still on the same product).
  var _dmczNeckTagPerUnit = null;   // last value the API reported, for the label

  function refreshDmczPrice() {
    var p = _detailProduct;
    if (!p) return;
    dmczSyncUploadContext();
    var priceEl = document.getElementById('detailModalPrice');
    if (!priceEl) return;
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    var qtyInput = document.getElementById('detailModalQtyInput');
    var ownQty = Math.max(1, parseInt(qtyInput && qtyInput.value, 10) || (state && state.qty) || 25);
    dmSingleSync();
    var _single = dmSingleNow();
    if (_single) {
      // Singles: the flat table, painted the same way as every other price.
      ++_dmczState.priceSeq;
      var _pls = dmczPricingPlacements(_dmczState.placements);
      var _n = dmSingleQty();
      var _unit = dmSingleUnit(_single, _n, _pls);
      var _sw = _pls.length > 1 ? _pls.length + (t('cat.detail.sideprint') || '-side print') : (t('cat.card.oneside') || '1-side print');
      priceEl.innerHTML = dmczPriceMarkup(_unit, t('cat.card.perunit') || '/unit', _sw) +
        (_n <= 1 ? '<div class="detail-modal__break-hint">' + esc((t('cat.detail.nextbreak') || '${p} each at {n}+').replace('{p}', dmSingleUnit(_single, 2, _pls).toFixed(2)).replace('{n}', 2)) + '</div>' : '');
      dmczSetAddBlocked(false);
      try { spAvailPaintPromise(); } catch (_) {}
      return;
    }
    if (ownQty === 1 && dmSampleOk()) {
      // A sample (2026-12-07): no price here or anywhere. It goes in the
      // cart as a sample line and through the request checkout.
      ++_dmczState.priceSeq;
      priceEl.innerHTML = '<strong>' + (t('cat.detail.sample') || 'Sample') + '</strong> <span style="color:#666;font-weight:500">' +
        (t('cat.detail.sample.note') || 'One decorated piece. No price shown, we confirm it with you.') + '</span>';
      dmczSetAddBlocked(false);
      return;
    }
    var placements = dmczPricingPlacements(_dmczState.placements);
    var addonParams = dmczAddonParams(_dmczState.placements);
    var sides = placements.length || 1;
    // Price the RUN, not the line, once the run clears five — the same rule
    // the quote page and checkout apply (five of one item and one design
    // across colours). Two white caps here with three black ones already in
    // the cart are a five-piece embroidery run, not a two-piece refusal.
    //
    // 2026-11: the window can be priced two ways when the logo offer applies,
    // with that spot stitched and with it printed. variantOf() works out the
    // method, the mix and the run for either, so the price shown and the
    // offer's "+$X/pc" come from the same code.
    var embSpot = dmczEmbSpot();
    var variantOf = function (spot) {
      var v = dmczVariant(spot);
      var plKey = placements.slice().sort().join(',');
      var run = { inCart: 0, run: ownQty };
      try {
        if (v.param) {
          // The run a mixed line joins is the same garment mixed the same way.
          var inCartMix = 0;
          SinghsCart.read().items.forEach(function (it) {
            if (!it || it.is_byo || String(it.product_id || '') !== String(p.product_id || '')) return;
            if (String(it.decoration_type || '').toLowerCase() !== 'mixed') return;
            var ipl = Array.isArray(it.placements) ? it.placements.filter(function (x) { return x !== 'neck-tag'; }).slice().sort().join(',') : '';
            if (ipl !== plKey || dmczMixParamOf(it.placement_methods) !== v.param) return;
            inCartMix += Number(it.qty) || 0;
          });
          run = { inCart: inCartMix, run: inCartMix + ownQty };
        } else {
          run = spCartRunQty(SinghsCart.read().items, p.product_id, v.method, plKey, ownQty);
        }
      } catch (_) {}
      v.qty = run.run >= 5 ? run.run : ownQty;
      v.runNote = (v.qty > ownQty) ? { inCart: run.inCart, run: run.run } : null;
      return v;
    };
    var cur = variantOf(embSpot);
    var method = cur.method, mixParam = cur.param, qty = cur.qty;
    _dmczRunNote = cur.runNote;
    // Send placements for EVERY method, not just embroidery (2026-06-11).
    // Despite its name, embroidery_placements is /api/pricing's generic
    // placements channel: for dtf/dtg it drives the per-placement matrix
    // surcharge (Center Chest +$1, Full Front +$3, Oversized +$4, …).
    // Only sending it for embroidery meant switching placements in the
    // catalog modal never changed the estimate — while the quote page
    // (which always sends it) repriced correctly.
    var embPlac = placements.join(',');
    var seq = ++_dmczState.priceSeq;
    var pidForGuard = p.product_id;

    // Only for NETWORK failures. A 400 from /api/pricing means the engine
    // refused this exact configuration, and falling back to p.price_from
    // then was the bug behind the production report on 2026-08-01: that
    // value is the CATALOGUE's price at the CATALOGUE's quantity, so a
    // Gildan 5000 showed $9.95/unit - the 500-unit rate - while the modal
    // said QTY 7 with embroidery selected. Showing a stale, much lower price
    // for a combination we will not honour is worse than showing none.
    var fallback = function() {
      priceEl.innerHTML = (typeof p.price_from === 'number' && p.price_from > 0)
        ? dmczPriceMarkup(p.price_from, t('cat.card.perunit') || '/unit', '')
        : '<strong>' + (t('cat.card.quote-on-request') || 'Quote on request') + '</strong>';
    };

    // The engine refused. Say so, in the customer's terms, and never price it.
    var refuse = function(info) {
      // A polyester / blend blank asked for as Fabric Print: switch to Film
      // Print and say nothing more (the Fabric box now reads why).
      if (info && info.reason === 'fabric_print_needs_cotton' && _detailProduct) {
        _detailProduct.print_methods = ['dtf'];
        _dmczNoFabric[_detailProduct.product_id] = 1;
        _dmczFilmSave = 0;
        if (_dmczState.method === 'DTG') { dmczSelectMethod('DTF'); return; }
        try { renderDmczMethods(); } catch (_) {}
      }
      var msg;
      if (info && info.reason === 'below_product_minimum' && info.min_qty) {
        msg = (t('cat.detail.minprice') || 'Minimum {min} of this item, or pick Sample')
                .replace('{min}', info.min_qty);
        if (info.embroidered) { _dmczEmbMinQty = info.min_qty; try { renderDmczMethods(); } catch (_) {} }
      } else if (info && info.reason === 'below_embroidery_minimum' && info.min_qty) {
        _dmczEmbMinQty = info.min_qty;
        var need = Math.max(0, info.min_qty - (info.qty || 0));
        msg = (t('cat.detail.embminprice') || 'Embroidery needs {min}+ · add {n} more')
                .replace('{min}', info.min_qty).replace('{n}', need);
        try { renderDmczMethods(); } catch (_) {}
      } else {
        msg = t('cat.card.quote-on-request') || 'Quote on request';
      }
      priceEl.innerHTML = '<strong class="dmcz-price--blocked">' + msg + '</strong>';
      // Nothing to add at a quantity the engine will not price. Until now
      // the card went red and the Add button stayed live, so one embroidered
      // cap could be put in the cart and refused at checkout instead.
      dmczSetAddBlocked(true, msg);
    };

    // Combined-order volume pricing: the cart pools lines of 5+ pieces into one
    // tier, and /quote has always sent that pool as tier_qty. This modal did
    // not, so opening a product while items sat in the cart quoted a HIGHER
    // price than the same configuration in the cart — the customer saw the
    // number go down when they added it, which reads as a pricing glitch.
    //
    // Pooling is scoped to matching decoration method: a DTF tee run and an
    // embroidered cap run share no setup or press time, so they do not earn a
    // combined break. dtg and dtf share a press and pool together, matching
    // what the engine does when it collapses dtg -> dtf.
    //
    // A mixed line is on both presses, so it pools on both: tier_qty is the
    // stitched pool and print_tier_qty the printed one. Cart rows count on
    // every press they run on.
    var poolFor = function (v, press) {
      try {
        var sum = SinghsCart.read().items.reduce(function (acc, it) {
          // Customer-supplied garments never pool (2026-09-08). They carry a
          // decoration_type so their own decoration prices correctly, which is
          // exactly what made them pool here by accident: 60 BYO hoodies at dtf
          // dragged a 50-piece tee line into the 100+ tier and this modal
          // quoted $11.95 instead of $13.95. Pooling is meant to reflect a
          // bigger blank purchase, and we buy nothing on a BYO line.
          // quote.js/spCartPoolQty makes the same exclusion for the cart total.
          if (it.is_byo) return acc;
          var on = dmczRowPresses(it);
          // Lines in THIS line's run are already inside the run count above;
          // counting them again would pool a five-piece run as ten.
          if (v.runNote && String(it.product_id || '') === String(p.product_id || '') && on[press]) return acc;
          var q = Number(it.qty) || 0;
          if (q < 5) return acc;
          return on[press] ? acc + q : acc;
        }, 0);
        // Include the line being viewed, then only send it if it actually
        // raises the tier — the engine ignores tier_qty <= qty anyway.
        var q = Number(v.qty) || 0;
        var pooled = sum + (q >= 5 ? q : 0);
        return (q >= 5 && pooled > q) ? pooled : null;
      } catch (e) { return null; }
    };
    var pressOf = function (v) {
      return v.param ? 'embroidery' : (String(v.method).toLowerCase() === 'embroidery' ? 'embroidery' : 'dtf');
    };

    // Units already in the cart from THIS product's supplier.
    //
    // The supplier's order fee is charged once per PO, not once per style:
    // one Blanks.ca order costs the same whether it carries one style or
    // four, and it is spread over every unit riding on it. So the fee this
    // line owes depends on the whole ORDER — and this modal is looking at one
    // product. We send the count and nothing more: the amortisation is the
    // server's, in /api/pricing -> supplierFeeFor(), the same function the
    // cart prices through. Computing it here would put a second copy of one
    // pricing decision in a place that cannot see the cart, which is exactly
    // how the modal and checkout came to disagree by $21/unit on 2026-08-16.
    //
    // Carts saved before supplier_code was added carry no supplier at all. A
    // missing one counts as NOT this supplier — over-counting would spread
    // the fee too thin and quote below what checkout bills.
    var supplierUnits = (function () {
      try {
        var mine = String((p && p.supplier_code) || '').trim().toLowerCase();
        if (!mine) return 0;
        return SinghsCart.read().items.reduce(function (acc, it) {
          var sc = String((it && it.supplier_code) || '').trim().toLowerCase();
          if (!sc || sc !== mine) return acc;
          return acc + (Number(it.qty) || 0);
        }, 0);
      } catch (e) { return 0; }
    })();

    // The COLOUR the customer is looking at. Colourways of one style differ at
    // the supplier by real money — Athletic Knit A1845 spans $15.25 (a
    // clearance colour) to $36.34 — so a price fetched without one is a price
    // for some other garment. This modal never sent it: /api/pricing resolved
    // product_id to the cheapest variant and quoted $27.95 at qty 50 against a
    // $33.88 blank on 22 of 23 colourways. The cart path below has always sent
    // color_id; only the pricing path did not.
    var priceColorId = ((_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {}).color_id;

    var urlFor = function (v) {
      var tierQty = poolFor(v, pressOf(v));
      var printTierQty = v.param ? poolFor(v, 'dtf') : null;
      return 'https://singhsprint-crm.vercel.app/api/pricing?product_id=' +
              encodeURIComponent(p.product_id) +
              (priceColorId ? '&color_id=' + encodeURIComponent(priceColorId) : '') +
              '&qty=' + encodeURIComponent(v.qty) +
              '&sides=' + encodeURIComponent(sides) +
              '&decoration_method=' + encodeURIComponent(v.param ? 'dtg' : v.method) +
              '&embroidery_placements=' + encodeURIComponent(embPlac) + addonParams +
              (v.param ? '&placement_methods=' + encodeURIComponent(v.param) : '') +
              (printTierQty ? '&print_tier_qty=' + encodeURIComponent(printTierQty) : '') +
              (tierQty ? '&tier_qty=' + encodeURIComponent(tierQty) : '') +
              (supplierUnits > 0 ? '&supplier_units=' + encodeURIComponent(supplierUnits) : '') +
              // The site minimum is per product across colours and designs:
              // tell the server what the cart already holds of this product.
              '&product_qty=' + encodeURIComponent(productQty);
    };
    var productQty = ownQty;
    try {
      SinghsCart.read().items.forEach(function (it) {
        if (!it || it.is_sample === true || it.is_byo || String(it.product_id || '') !== String(p.product_id || '')) return;
        productQty += Number(it.qty) || 0;
      });
    } catch (_) {}
    var url = urlFor(cur);

    // The offer's figure: this window priced the other way, minus this way.
    var offerSpot = dmczOfferFits() ? dmczOfferSpot() : '';
    var curUnit = null, altUnit = null, curDone = false, altDone = !offerSpot;
    var settleOffer = function () {
      if (seq !== _dmczState.priceSeq) return;
      if (!_detailProduct || _detailProduct.product_id !== pidForGuard) return;
      if (!offerSpot) { _dmczState.offer = null; dmczPaintOffer(); return; }
      if (!curDone || !altDone) return;
      var delta = null;
      if (curUnit != null && altUnit != null) {
        delta = Math.round(((embSpot ? curUnit : altUnit) - (embSpot ? altUnit : curUnit)) * 100) / 100;
      }
      _dmczState.offer = { spot: offerSpot, delta: delta };
      dmczPaintOffer();
    };
    if (offerSpot) {
      var alt = variantOf(embSpot ? '' : offerSpot);
      fetch(urlFor(alt), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          altUnit = (d && typeof d.unit_price === 'number' && (!alt.param || d.mixed)) ? d.unit_price : null;
          altDone = true; settleOffer();
        })
        .catch(function () { altDone = true; settleOffer(); });
    } else {
      settleOffer();
    }

    fetch(url, { cache: 'no-store' })
      .then(function(r){
        // Keep the BODY of a 4xx: it carries the refusal reason and the
        // minimum. Collapsing it to null is what forced the stale-price
        // fallback that produced the wrong number.
        return r.json().then(function(j){ return { ok: r.ok, body: j }; })
                       .catch(function(){ return { ok: r.ok, body: null }; });
      })
      .then(function(res){
        // Race / product-switch guard.
        if (seq !== _dmczState.priceSeq) return;
        if (!_detailProduct || _detailProduct.product_id !== pidForGuard) return;
        if (!res.ok) { curDone = true; settleOffer(); refuse(res.body); return; }
        var d = res.body;
        var unit = d && typeof d.unit_price === 'number' ? d.unit_price : null;
        // A mix the engine did not price as a mix is not this garment's price.
        if (mixParam && !(d && d.mixed)) unit = null;
        if (unit === null || isNaN(unit)) { curDone = true; settleOffer(); refuse(d); return; }
        curUnit = unit; curDone = true; settleOffer();
        // A price came back, so nothing is blocked at this qty.
        if (_dmczEmbMinQty != null && (d.qty == null || d.qty >= _dmczEmbMinQty)) {
          // leave the known minimum in place; renderDmczMethods re-evaluates
          // it against the current qty on every render.
        }
        // Remember the tag rate so the checkbox can show it. It's qty-tiered,
        // so it changes as they move the quantity.
        // neck_tag_rate is what it WOULD cost at this qty, selected or not.
        // It's qty-tiered, so it moves as they change quantity.
        if (d && typeof d.neck_tag_rate === 'number'
            && d.neck_tag_rate !== _dmczNeckTagPerUnit) {
          _dmczNeckTagPerUnit = d.neck_tag_rate;
          try { renderDmczPlacements(); } catch (_) {}
        }
        // Film Print's "Save $X": the same line both ways, from the engine.
        if (d && typeof d.film_unit_price === 'number' && typeof d.fabric_unit_price === 'number') {
          var _save = Math.round((d.fabric_unit_price - d.film_unit_price) * 100) / 100;
          if (_save !== _dmczFilmSave) { _dmczFilmSave = _save > 0 ? _save : 0; try { renderDmczMethods(); } catch (_) {} }
        }
        // "print" on a stitched cap is the wrong word in the one place the
        // customer reads the number. Say what is being made.
        var _emb = (String(method).toLowerCase() === 'embroidery');
        var sideWord = mixParam
          ? (t('cat.detail.mix.word') || '{e} embroidered + {p} printed').replace('{e}', 1).replace('{p}', sides - 1)
          : sides === 1
          ? (_emb ? (t('cat.detail.oneloc.emb') || '1 embroidered location') : (t('cat.card.oneside') || '1-side print'))
          : sides + (_emb ? (t('cat.detail.locs.emb') || ' embroidered locations') : (t('cat.detail.sideprint') || '-side print'));
        dmczSetAddBlocked(false);
        if (_dmczRunNote) {
          sideWord += ' \u00b7 ' + (t('cat.detail.runnote') || 'run of {run} with the {n} already in your order')
            .replace('{run}', _dmczRunNote.run).replace('{n}', _dmczRunNote.inCart);
        }
        if (!_emb && !mixParam) {
          var _mName = String(method).toLowerCase() === 'dtf' ? (t('cat.detail.method.dtf') || 'Film Print') : (t('cat.detail.method.dtg') || 'Fabric Print');
          sideWord = _mName + ' \u00b7 ' + sideWord;
        }
        priceEl.innerHTML = dmczPriceMarkup(unit, t('cat.card.perunit') || '/unit', sideWord);
        // Say what the number is doing, so an unchanged price still reads as
        // a live control rather than a broken one.
        try { dmczRenderBreakHint(p, qty, method, embPlac, sides, mixParam); } catch (_) {}
        // The line above replaced #detailModalPrice's innerHTML, which took
        // the promise node with it. Repaint it from the answer already held —
        // this re-renders a stored server string and asks nothing new.
        try { spAvailPaintPromise(); } catch (_) {}
      })
      .catch(function(){
        if (seq !== _dmczState.priceSeq) return;
        if (!_detailProduct || _detailProduct.product_id !== pidForGuard) return;
        fallback();
      });
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SP-AVAIL-START — per-size availability, and the one promise sentence
  // ═══════════════════════════════════════════════════════════════════════
  //
  // WHY THIS IS HERE. The size line under the swatches has always read
  // "Sizes in stock: S, M, L, XL…", and it has never known. It is built from
  // catalog_public.sizes_in_stock, which is `stock_qty > 0` — and for
  // Blanks.ca stock_qty is a 999/0 "listed" sentinel written by the variant
  // sync, not a count. Measured 2026-08-16 on Athletic Knit A1845:
  //
  //     253 size rows across 23 colourways
  //     238 with stock
  //      15 at zero  — every one of which this page called "in stock"
  //
  // Fifteen of 253 sounds survivable until you look at where they sit. They
  // CONCENTRATE: red-royal-white alone is 8 of its 11 sizes at zero. That is
  // not a stray size, it is an entire size run a customer orders and the shop
  // cannot fill — and they find out after the deposit, because the only
  // signal this page had was always optimistic.
  //
  // WHAT THIS FILE IS NOT ALLOWED TO DO. It does not decide anything. The
  // server owns the whole question: GET /api/shop/availability runs the same
  // transitRangeForLine() the CRM schedules against, and hands back a basis
  // per size plus ONE ready-made sentence. No transit table lives here, no
  // "5-10 business days" string lives here, and no quantity is ever sent to
  // this browser — the shop's stock depth is not public. This code paints
  // what it is given, and when it is given nothing it paints nothing.
  //
  // THE THREE RENDERING RULES, in the order they get broken:
  //   1. `backorder` is MARKED and stays SELECTABLE. Shop policy 2026-08-16:
  //      those sizes remain sellable, quoted at the real 22-day supplier
  //      backorder rather than hidden. Hiding them loses the order; quoting
  //      them at the in-stock window loses the customer.
  //   2. `unknown` is NOT marked and NOT claimed. Most Blanks.ca variants
  //      have never been measured, and a stale count is not evidence. It is
  //      shown plainly, and the neutral "Sizes:" label replaces "Sizes in
  //      stock:" the moment the server answers, because that old label was a
  //      claim about all of them.
  //   3. A FAILED FETCH RENDERS NOTHING NEW. No promise line, no markers, the
  //      existing wording left exactly as it was. A network error must never
  //      be able to produce a delivery promise — that is how a page ends up
  //      quoting a date nobody agreed to.
  var SP_AVAIL_API  = 'https://singhsprint-crm.vercel.app/api/shop/availability';
  var _spAvail      = null;   // last server answer: { sizes:[…], promise:{…}|null }
  var _spAvailKey   = '';     // 'product_id|color_id' that answer belongs to
  var _spAvailSeq   = 0;      // race guard, same pattern as the price fetch

  function spAvailT(key, fallback) {
    var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : null;
    return (t && t(key)) || fallback;
  }

  /** The legacy size line, unchanged, from the catalogue payload alone. This
   *  is what a customer sees before the server answers and after it fails. */
  function renderDetailSizesLegacy() {
    var el = document.getElementById('detailModalSelectedSizes');
    if (!el) return;
    var c = ((_detailProduct && _detailProduct.colors) || [])[_detailColorIdx] || {};
    var stale = document.getElementById('spStockChip');
    if (stale && stale.remove) stale.remove();
    var sizes = Array.isArray(c.sizes_in_stock) ? c.sizes_in_stock : [];
    el.textContent = sizes.length
      ? (spAvailT('cat.detail.sizes', 'Sizes in stock:')) + ' ' + sizes.join(', ')
      : (spAvailT('cat.detail.sizes', 'Sizes in stock:')) + ' ' + (spAvailT('cat.detail.contactus', 'contact us'));
  }

  /** Wipe anything the server told us. Called on a failed or abandoned fetch,
   *  and on every colour change before the new answer lands — a marker from
   *  the previous colourway is worse than no marker, because the stock-outs
   *  concentrate in ONE colourway and the customer would be reading another
   *  colour's answer. */
  function spAvailClear() {
    _spAvail = null;
    _spAvailKey = '';
    var host = document.getElementById('detailModalPrice');
    var node = host && host.querySelector ? host.querySelector('.detail-modal__promise') : null;
    if (node && node.remove) node.remove();
    // The chip lives outside #detailModalPrice now, so clearing the price node
    // no longer takes it with it. A stale "not confirmed" left over another
    // colour's answer is exactly the wrong thing to leave on screen.
    var chip = document.getElementById('spStockChip');
    if (chip && chip.remove) chip.remove();
    renderDetailSizesLegacy();
    // A singles colour on hand still says its 2-4 days with no server answer.
    try { spAvailPaintPromise(); } catch (_) {}
  }

  /** Paint the server's sentence under the price. Idempotent, and re-callable
   *  after the price block re-renders (it replaces its own innerHTML, which
   *  takes this node with it — same reason dmczRenderBreakHint re-creates its
   *  host every time). */
  function spAvailPaintPromise() {
    var host = document.getElementById('detailModalPrice');
    if (!host || !host.querySelector) return;
    var node = host.querySelector('.detail-modal__promise');
    var promise = _spAvail && _spAvail.promise;
    // Singles, a colour we keep on hand: 2-4 business days. Every other
    // colour keeps the regular sentence below.
    var _sgl = dmSingleNow();
    if (_sgl && dmSingleInStock(_sgl, dmczCurrentColor().color_id)) {
      var _tp = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      promise = { sentence: (_tp('cat.detail.single.lead') || 'In stock · ready in {d} business days').replace('{d}', dmSingleLead()) };
    }
    // No answer, or an answer with no sentence: render NOTHING. Never a
    // placeholder, never a default window — the server returning null means
    // the data could not answer, and this browser is not entitled to guess.
    if (!promise || !promise.sentence) {
      if (node && node.remove) node.remove();
      return;
    }
    if (!node) {
      node = document.createElement('div');
      node.className = 'detail-modal__promise';
      node.setAttribute('style', 'display:block;font-size:.68rem;color:#4a4a4a;font-weight:500;margin-top:3px;line-height:1.3');
      host.appendChild(node);
    }
    // The sentence is the server's, verbatim. The caveat rides with it and is
    // never dropped: `unknown` reads exactly like `in_stock` by design, and
    // the caveat is the ONLY thing that distinguishes "we have these" from
    // "we have not confirmed these".
    // The header carries the SENTENCE only. The caveat moved to the size row
    // on 2026-08-17: it is a statement about sizes, and it was sitting beside
    // the price with the size list 700px away under the garment. On a long
    // name ("Augusta Sportswear 710 - Unisex 50/50 Ringer T-Shirt") the title
    // was squeezed into four lines while 90 characters of amber prose ran the
    // full width beside it.
    //
    // It is MOVED, never dropped. `unknown` reads exactly like `in_stock` by
    // design, so this is the only thing separating "we have these" from "we
    // have not confirmed these" -- see spAvailPaintStockChip.
    node.innerHTML = esc(promise.sentence);
    spAvailPaintStockChip();
  }

  /** The stock caveat, as a chip under the size row.
   *
   *  Short label on screen, full sentence in the title attribute, and the
   *  untouched sentence still rides onto the quote. Rendered next to the sizes
   *  because that is what it qualifies -- and because the modal body collapses
   *  to one column at 760px, that keeps them together on a phone too, where
   *  the header has the least room to spare. */
  function spAvailPaintStockChip() {
    var host = document.getElementById('detailModalSelectedSizes');
    if (!host || !host.parentNode) return;
    var existing = document.getElementById('spStockChip');
    var caveat = _spAvail && _spAvail.promise && _spAvail.promise.caveat;
    // Jerico (owner, 2026-12-08): there is no stock sync for this supplier yet,
    // so EVERY Jerico size is uncounted and the chip said "not yet confirmed"
    // on every one of its products. That is a fact about our sync, not about
    // the garment, so it is not shown. A real backorder still is.
    var _basis0 = _spAvail && _spAvail.promise && _spAvail.promise.basis;
    if (caveat && _basis0 !== 'backorder' && /jerico/i.test(String((_detailProduct && _detailProduct.supplier_code) || ''))) caveat = null;
    if (!caveat) { if (existing && existing.remove) existing.remove(); return; }
    var chip = existing;
    if (!chip) {
      chip = document.createElement('div');
      chip.id = 'spStockChip';
      chip.className = 'detail-modal__stockchip';
      host.parentNode.insertBefore(chip, host.nextSibling);
    }
    chip.setAttribute('title', caveat);
    // The chip carries the caveat's SHAPE, so it has to follow which caveat
    // this is. The label was hardcoded to the unconfirmed wording while the
    // title attribute got the real sentence, so a fully-backordered colourway
    // -- every size confirmed empty and confirmed backorderable -- was
    // labelled "not yet confirmed". That is the opposite of what we know, and
    // it sat directly under a size list already saying "on backorder".
    var basis = _spAvail && _spAvail.promise && _spAvail.promise.basis;
    var label = basis === 'backorder'
      ? spAvailT('cat.detail.stockbackorder', 'Some sizes are on backorder')
      : spAvailT('cat.detail.stockunconfirmed', 'Stock not yet confirmed on all sizes');
    chip.innerHTML = '<span class="detail-modal__stockchip-dot"></span>' + esc(label);
  }

  /** The swatch image, or the garment photo when there is no real swatch.
   *
   *  `c.swatch_image_url || c.mockup_front_url` looked like it already did
   *  this, and never once fired. Magento answers "no swatch configured" with
   *  a URL rather than a null:
   *
   *      https://www.blanks.ca/media/catalog/product/no_selection
   *
   *  That string is truthy, so `||` took it every time and the <img> resolved
   *  to nothing -- the swatch rendered IMAGE IS MISSING while the very same
   *  colour's full-size photo loaded two inches to the left.
   *
   *  Counted in the database 2026-08-18: 3,387 of 29,194 active colourways
   *  (11.6%) carry the placeholder, and every single one of them has a
   *  mockup_front_url. The fallback that was already intended just needs to
   *  recognise the placeholder as the absence it represents. */
  function spSwatchUrl(c) {
    var s = c && c.swatch_image_url;
    if (typeof s === 'string' && s && !/\/no_selection\/?$/i.test(s)) return s;
    return (c && c.mockup_front_url) || '';
  }

  /** Paint the size row from the server's per-size bases. */
  function spAvailPaintSizes() {
    var el = document.getElementById('detailModalSelectedSizes');
    if (!el) return;
    var sizes = (_spAvail && _spAvail.sizes) || [];
    if (!sizes.length) { renderDetailSizesLegacy(); return; }
    // Neutral label. "Sizes in stock:" was a claim covering every size in the
    // list, and `unknown` sizes are in that list — they are shown, but they
    // are not asserted.
    // GROUPED BY MARKER, one clause each -- not a marker per size.
    //
    // Each size used to carry its own suffix and the whole lot was joined with
    // commas, which failed in both directions:
    //
    //   "Sizes: S, M, 4XL · on backorder — about a month"
    //        Is 4XL backordered, or all three? The marker trails a comma list,
    //        so it reads as governing the list. A customer cannot tell whether
    //        the S and M they want are a month out. Seen on Jerzees 996 /
    //        Black Heather, 2026-08-18, where ONLY 4XL is backordered.
    //
    //   "Sizes: S · on backorder — about a month, M · on backorder — about a
    //    month, L · on backorder — ..."
    //        Every size backordered repeats the phrase six times. Seen on the
    //        same product in SAFETY GREEN.
    //
    // One clause per state, on its own line, fixes both: the sizes in a clause
    // are exactly the sizes that clause describes, and the phrase appears once.
    // THE STATE IS DRAWN ON THE SIZE.
    //
    // Two earlier attempts put it in the prose beside the list -- trailing it,
    // then leading it -- and both depended on where the text happened to wrap
    // in a 330px column. Read off the live site 2026-08-18:
    //
    //     Sizes: S, M, L, XL, 2XL,
    //     3XL · on backorder — about a month
    //
    // which says "only 3XL" to any reader, while all six sizes were at zero.
    // A chip cannot come adrift from its size at any width, because it IS the
    // size. Order no longer carries meaning, so the sizes stay in the server's
    // order rather than being regrouped.
    //
    // Shape carries the state as well as colour -- filled for backorder,
    // outlined for low -- so the two remain distinguishable to the ~1 in 12
    // men who cannot separate these ambers, and in a black-and-white printout
    // of a quote.
    var backTxt = spAvailT('cat.detail.backorder', 'on backorder - about a month');
    var lowTxt  = spAvailT('cat.detail.lowstock', 'only a few left');
    var hasBack = false, hasLow = false;
    var chips = sizes.map(function (s) {
      var name = esc(s.size || '');
      if (!name) return '';
      // Same precedence as before: backorder outranks low, because it is the
      // stronger and more actionable fact.
      if (s.basis === 'backorder') {
        hasBack = true;
        return '<span class="szchip szchip--back" title="' + esc(name + ' - ' + backTxt) +
               '" aria-label="' + esc(name + ', ' + backTxt) + '">' + name + '</span>';
      }
      if (s.low === true) {
        hasLow = true;
        return '<span class="szchip szchip--low" title="' + esc(name + ' - ' + lowTxt) +
               '" aria-label="' + esc(name + ', ' + lowTxt) + '">' + name + '</span>';
      }
      // in_stock and unknown look identical on purpose. Marking `unknown` as
      // available would re-introduce the optimistic error this replaced;
      // marking it as a problem would bury 124,316 never-measured Blanks.ca
      // variants under a warning nobody could act on. The order caveat above
      // carries the honest version once.
      return '<span class="szchip">' + name + '</span>';
    }).join('');
    var html = '<div class="szrow"><span class="szrow-lead">' +
               esc(spAvailT('cat.detail.sizeslabel', 'Sizes:')) + '</span>' + chips + '</div>';
    // Legend, and only for the states actually on screen. A key explaining a
    // colour nothing is using is noise.
    if (hasLow)  html += '<div class="szlegend"><span class="szlegend-dot szlegend-dot--low"></span>' + esc(lowTxt) + '</div>';
    if (hasBack) html += '<div class="szlegend"><span class="szlegend-dot"></span>' + esc(backTxt) + '</div>';
    el.innerHTML = html;
  }

  /** Ask the server about the product+colour the modal is showing. */
  function spAvailRefresh() {
    var p = _detailProduct;
    var color = ((p && p.colors) || [])[_detailColorIdx] || {};
    var pid = p && p.product_id;
    var cid = color.color_id;
    // The endpoint refuses a product without a colour, and rightly: stock-outs
    // concentrate in one colourway, so an answer averaged over 23 of them
    // would erase the signal. Nothing to ask, nothing to show.
    if (!pid || !cid) { spAvailClear(); return; }
    var key = pid + '|' + cid;
    if (_spAvailKey === key && _spAvail) { spAvailPaintSizes(); spAvailPaintPromise(); return; }
    spAvailClear();
    var seq = ++_spAvailSeq;
    fetch(SP_AVAIL_API + '?product_id=' + encodeURIComponent(pid) + '&color_id=' + encodeURIComponent(cid),
          { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (seq !== _spAvailSeq) return;                 // customer moved on
        if (!j || j.ok !== true || !Array.isArray(j.sizes)) { spAvailClear(); return; }
        _spAvail = { sizes: j.sizes, promise: j.promise || null };
        _spAvailKey = key;
        spAvailPaintSizes();
        spAvailPaintPromise();
      })
      .catch(function () {
        if (seq !== _spAvailSeq) return;
        // THE RULE. A failed fetch produces no promise and no markers — it
        // restores the wording that was already on the page. There is no
        // fallback claim here and there must never be one.
        spAvailClear();
      });
  }
  // ═══════════════════════════════════════════════════════════════════════
  // SP-AVAIL-END
  // ═══════════════════════════════════════════════════════════════════════

  function openProductDetail(p, initialColorIdx) {
    dmMultiReset();   // every window opens on one colour
    if (typeof spCloseSharePop === 'function') spCloseSharePop();
    _detailProduct = p;
    _detailColorIdx = (Number.isFinite(initialColorIdx) && initialColorIdx >= 0 && initialColorIdx < (p.colors || []).length)
      ? initialColorIdx : 0;
    _detailGalleryIdx = 0;  // always start gallery on front view when opening a new product

    // The product object we have right now is the SLIM Algolia hit — it
    // lacks mockup_back_url, mockup_side_url, the full size arrays per
    // color, etc. Refetch the full row by product_id so the gallery thumb
    // strip (front / back / side) and the detail color grid have real
    // data. We render twice: once with the slim data for instant first
    // paint, then a second paintDetailHero() once the fat payload lands.
    if (p && p.product_id) {
      fetch('https://singhsprint-crm.vercel.app/api/catalog?product_id=' +
            encodeURIComponent(p.product_id) + '&limit=1', { cache: 'no-store' })
        .then(function(r) { return r.ok ? r.json() : null; })
        .then(function(d) {
          var full = (d && d.products && d.products[0]) || null;
          if (!full || _detailProduct !== p) return;     // modal closed / moved on
          // Preserve the user's currently-selected color across the swap.
          var selectedName = ((p.colors || [])[_detailColorIdx] || {}).color_name;
          _detailProduct = full;
          if (selectedName) {
            var ni = (full.colors || []).findIndex(function(c){ return c.color_name === selectedName; });
            if (ni >= 0) _detailColorIdx = ni;
          }
          // Re-render whatever the modal exposes from the fatter payload.
          paintDetailHero();
          if (typeof renderDetailModalSwatches === 'function') renderDetailModalSwatches();
          if (typeof renderDetailModalSpecs    === 'function') renderDetailModalSpecs();
          // The live preview is the garment view now — refresh it so it picks
          // up the fuller mockup set (back/side URLs) from the fat payload.
          if (typeof renderDmczPreview === 'function') renderDmczPreview();
          // The fat payload can renumber the colour array, so the colour the
          // availability answer belongs to may no longer be the selected one.
          // spAvailRefresh() keys on product+colour and repaints from cache
          // when they match, so this costs nothing when they do.
          try { spAvailRefresh(); } catch (_) {}
        })
        .catch(function(){ /* keep the slim view */ });
    }
    document.getElementById('detailModalBrand').textContent = (p.brand || '').toUpperCase() + ' · ' + (p.style_number || '');
    document.getElementById('detailModalTitle').textContent = p.name || '';
    const _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    document.getElementById('detailModalPrice').innerHTML = (typeof p.price_from === 'number' && p.price_from > 0)
      ? dmczPriceMarkup(p.price_from, _t('cat.card.perunit') || '/unit', _t('cat.card.oneside') || '1-side print')
      : '<strong>' + (_t('cat.card.quote-on-request') || 'Quote on request') + '</strong>';
    const metaBits = [];
    if (p.weight_oz)     metaBits.push(p.weight_oz + ' oz');
    if (p.fabric)        metaBits.push(p.fabric);
    if (p.gender)        metaBits.push(p.gender);
    if (p.category || p.garment_type)  metaBits.push((p.category || p.garment_type).replace(/_/g, ' '));
    if (p.colors)        metaBits.push(p.colors.length + ' color' + (p.colors.length === 1 ? '' : 's'));
    document.getElementById('detailModalMeta').textContent = metaBits.join('  ·  ');
    document.getElementById('detailModalCount').textContent = (p.colors || []).length;

    // Tech specs panel — called twice: once with slim Algolia data
    // (description is plain text, no <li> tags so this hides the panel),
    // and again after the /api/catalog?product_id=… refetch lands with
    // the raw HTML description from the supplier.
    renderDetailModalSpecs();

    // Seed the qty stepper from the catalog page's current slider value.
    // The floor is computed AFTER initDmczCustomizer() below has set this
    // product's placements, or the run lookup compares against the previous
    // product's and three black caps in the cart seed a white one at five
    // instead of two (measured 2026-10-17). See the seed after the init call.
    const qtyInput = document.getElementById('detailModalQtyInput');
    qtyInput.value = state.qty || 25;
    syncDetailAddBtn();

    // Full color grid with names underneath. Wrapped in a function so we
    // can re-render after the fat product_id fetch lands with the full
    // color array + back/side mockups.
    renderDetailModalSwatches();
    paintDetailHero();
    // Ask the server what it knows about this colourway's sizes, and what it
    // is willing to say about timing. Nothing is computed here — see
    // SP-AVAIL-START. If it never answers, the modal keeps the wording it
    // already has.
    try { spAvailRefresh(); } catch (_) {}
    // Boot the in-modal customizer: method=DTF, default placement, no
    // uploads, then render the method picker + placements + upload zones
    // and fetch the live all-in price.
    initDmczCustomizer(p);
    // Seed the quantity at this line's floor now that the customizer knows
    // the product's placements (see the note above).
    {
      const lineFloor = dmczMinLineQty(p);
      // The catalogue's Sample stays a sample in the window.
      const seeded = (state.qty === 1 && dmSampleOk()) ? 1 : Math.max(lineFloor, state.qty || 25);
      const lifted = seeded !== (parseInt(qtyInput.value, 10) || 0);
      qtyInput.value = seeded;
      qtyInput.min = (dmSampleOk() || lineFloor === 1) ? '1' : String(lineFloor);   // 1 is a sample, when samples are on
      syncDetailAddBtn();
      // initDmczCustomizer() already asked the engine for a price at the
      // slider's quantity. If the floor lifted it, ask again — otherwise a
      // cap opened from a slider at 1 sits on "Embroidery needs 5+" with the
      // box reading 5 until something else nudges it (measured 2026-10-17).
      if (lifted) {
        try { refreshDmczPrice(); } catch (_) {}
        try { renderDmczMethods(); } catch (_) {}
      }
    }
    document.getElementById('detailOverlay').classList.add('open');
    document.getElementById('detailModal').classList.add('open');
    document.body.style.overflow = 'hidden';
    // JS fallback for the CSS :has() rule that hides the sitewide sticky
    // CTA bar. Older Safari/Android don't yet support :has() — this body
    // class gives us a deterministic hook for the same CSS rule.
    document.body.classList.add('sp-detail-modal-open');
    // If FR is active, machine-translate the dynamic strings (title,
    // selected color, color names in the grid, spec bullets).
    maybeTranslateDetailModal();
  }

  // Build the list of available image views for THIS color. S&S gives us
  // up to 3 mockups (front, back, side) per color but coverage varies —
  // some hats only have a front shot, some tees have all three. We
  // filter to whatever's actually populated so the thumb strip doesn't
  // surface dead placeholders.
  function _galleryViewsForColor(c, fallback) {
    const out = [];
    if (c && c.mockup_front_url) out.push({ key: 'front', label: 'Front', url: imgUrl(c.mockup_front_url) });
    if (c && c.mockup_back_url)  out.push({ key: 'back',  label: 'Back',  url: imgUrl(c.mockup_back_url) });
    if (c && c.mockup_side_url)  out.push({ key: 'side',  label: 'Side',  url: imgUrl(c.mockup_side_url) });
    if (out.length === 0 && fallback) out.push({ key: 'hero', label: 'Front', url: imgUrl(fallback) });
    return out;
  }

  // Render the tech-specs panel from _detailProduct.description. Two
  // shapes from suppliers:
  //   1. Structured: <ul><li>5.3 oz/yd²</li><li>Classic fit</li>…</ul>
  //      → parseSpecBullets() lifts each <li> as a bullet.
  //   2. Plain text: "5.3 oz./yd² (US), 8.0 oz/L (CA), 100% cotton…"
  //      → split on sentence-like boundaries to make ad-hoc bullets, OR
  //      fall back to a single paragraph if nothing splits cleanly. Goal
  //      is that EVERY product with description text shows something —
  //      no more invisible specs panel.
  function _adhocSpecLines(text) {
    if (!text) return [];
    text = _stripSpecCode(text);
    var cleaned = String(text).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    // Try newlines first — some suppliers wedge \n between facts.
    if (/\n/.test(text)) {
      return text.split('\n').map(function(s){ return s.replace(/<[^>]+>/g,' ').trim(); }).filter(function(s){ return s && !_isSpecNoise(s); });
    }
    // Heuristic: split on common bullet separators. We won't blindly
    // split on every period (would break "5.3 oz"). Look for capital
    // letter starts after a period+space.
    var parts = cleaned.split(/(?<=\.)\s+(?=[A-Z])/);
    if (parts.length >= 2) return parts.map(function(s){ return s.trim(); }).filter(function(s){ return s && !_isSpecNoise(s); });
    // Last resort: one big paragraph.
    return [cleaned];
  }

  function renderDetailModalSpecs() {
    const p = _detailProduct; if (!p) return;
    let specs = parseSpecBullets(p.description);
    let kind  = 'bullets';
    if (specs.length === 0) {
      specs = _adhocSpecLines(p.description);
      kind  = specs.length === 1 ? 'paragraph' : 'bullets';
    }
    const specsWrap = document.getElementById('detailModalSpecsWrap');
    const specsList = document.getElementById('detailModalSpecs');
    const specsToggle = document.getElementById('detailModalSpecsToggle');
    if (!specsWrap || !specsList || !specsToggle) return;
    if (specs.length === 0) {
      specsWrap.style.display = 'none';
      return;
    }
    specsWrap.style.display = 'block';
    if (kind === 'paragraph') {
      // No bullet structure exists — render as a single muted paragraph.
      const esc = specs[0].replace(/</g, '&lt;');
      specsList.innerHTML = '<li style="padding-left:0;color:#444;line-height:1.55" data-flat="1">' + esc + '</li>';
      specsList.querySelectorAll('li[data-flat="1"]').forEach(li => {
        // Hide the round bullet for the paragraph case.
        li.style.setProperty('list-style', 'none');
      });
      specsToggle.style.display = 'none';
      return;
    }
    const PREVIEW = 4;
    specsList.innerHTML = specs.map((s, i) =>
      `<li${i >= PREVIEW ? ' data-extra="1" style="display:none"' : ''}>${s.replace(/</g, '&lt;')}</li>`
    ).join('');
    if (specs.length > PREVIEW) {
      specsToggle.style.display = 'inline-block';
      var _ts = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      specsToggle.textContent = (_ts('cat.detail.showall') || 'Show all') + ' ' + specs.length + ' ' + (_ts('cat.detail.specs-suffix') || 'specs ▾');
      specsToggle.dataset.expanded = '0';
    } else {
      specsToggle.style.display = 'none';
    }
  }

  // Render (or re-render) the color grid inside the detail modal. Called
  // by openProductDetail with the slim Algolia data, then called again
  // when the full /api/catalog?product_id=… payload arrives so the
  // entire colorway (with names, swatch images, full size arrays) lands.

  // ── SEVERAL COLOURS OF ONE BLANK (owner, 2026-12-08) ────────────────────
  // A pill on the "All colors" line. Off, the window is what it always was:
  // one colour, one quantity. On, the swatches take ticks, each ticked colour
  // gets its own quantity, and one Add puts a line per colour in the cart.
  //
  // What does NOT multiply: the design. The logo is uploaded and placed once;
  // every colour's line carries the same placements, artwork and design_boxes,
  // so the print sits in the same place on each. The photoreal mockup is made
  // once, on the colour on screen; the other colours do not get their own.
  //
  // The hidden quantity box holds the TOTAL while this is on, so the price,
  // the minimum and the embroidery floor all read the whole run, which is how
  // the shop counts it (per product, across colours).
  let _dmMulti = false;
  let _dmPicked = {};          // colour index -> pieces
  const DM_MULTI_START = 5;    // what a newly ticked colour starts at
  function dmMultiT(k, d) { var t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(k) : ''; return t || d; }
  function dmMultiIdxs() { return Object.keys(_dmPicked).map(Number).sort(function (a, b) { return a - b; }); }
  function dmMultiTotal() { return dmMultiIdxs().reduce(function (t, i) { return t + (Number(_dmPicked[i]) || 0); }, 0); }
  function dmMultiName(i) { var c = ((_detailProduct && _detailProduct.colors) || [])[i] || {}; return (c.color_name || '').replace(/_\d+$/, '') || ' - '; }
  function dmMultiReset() { _dmMulti = false; _dmPicked = {}; }
  function dmMultiMount() {
    var host = document.getElementById('detailModalSwatches');
    if (!host) return;
    var label = host.previousElementSibling;
    if (label && !document.getElementById('dmMultiToggle')) {
      // Keep "All colors (43)" together as one piece: as loose children of a
      // flex row its words and brackets were spread across the line.
      var words = document.createElement('span');
      while (label.firstChild) words.appendChild(label.firstChild);
      label.appendChild(words);
      label.classList.add('dm-multi-head');
      var btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'dmMultiToggle'; btn.className = 'dm-multi-toggle';
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = '<span class="dm-multi-toggle__mark" aria-hidden="true">+</span><span class="dm-multi-toggle__label"></span>';
      btn.addEventListener('click', function () { dmMultiSet(!_dmMulti); });
      label.appendChild(btn);
    }
    if (!document.getElementById('dmMultiList')) {
      var list = document.createElement('div');
      list.id = 'dmMultiList'; list.className = 'dm-multi-list'; list.hidden = true;
      host.insertAdjacentElement('afterend', list);
    }
    var qty = document.querySelector('.detail-modal__foot .detail-modal__qty');
    if (qty && !document.getElementById('dmMultiTotal')) {
      var tot = document.createElement('div');
      tot.id = 'dmMultiTotal'; tot.className = 'dm-multi-total'; tot.hidden = true;
      qty.insertAdjacentElement('beforebegin', tot);
    }
  }
  function dmMultiSet(on) {
    var inp = document.getElementById('detailModalQtyInput');
    if (on) {
      // Start from what they already had: this colour, at the quantity in the box.
      _dmPicked = {};
      _dmPicked[_detailColorIdx] = Math.max(1, parseInt(inp && inp.value, 10) || DM_MULTI_START);
    } else {
      // Back to one colour: the one on screen, with the whole run.
      if (inp) inp.value = Math.max(1, dmMultiTotal());
      _dmPicked = {};
    }
    _dmMulti = !!on;
    dmMultiPaint();
    try { clampDetailQtyIfSingle(); } catch (_) {}
  }
  function clampDetailQtyIfSingle() { if (!_dmMulti) clampDetailQty(); }
  function dmMultiSetQty(i, n) {
    if (_dmPicked[i] == null) return;
    _dmPicked[i] = Math.max(1, Math.min(10000, Math.trunc(Number(n) || 1)));
    dmMultiPaint();
  }
  function dmMultiDrop(i) {
    if (dmMultiIdxs().length <= 1) return;      // one colour always stays
    delete _dmPicked[i];
    if (_detailColorIdx === i) dmMultiShow(dmMultiIdxs()[0]);
    dmMultiPaint();
  }
  // Put a colour on screen, with everything a colour change has always done.
  function dmMultiShow(i) {
    _detailColorIdx = i; _detailGalleryIdx = 0;
    paintDetailHero();
    dmczSyncUploadContext();
    try { spAvailRefresh(); } catch (_) {}
    try { dmczWarmSelectedBlanks(); } catch (_) {}
    try { dmczInvalidatePreview(); } catch (_) {}
    if (typeof renderDmczPreview === 'function') renderDmczPreview();
  }
  // A swatch tap while several colours are on. Returns true when it handled the tap.
  function dmMultiTap(i) {
    if (!_dmMulti) return false;
    var first = dmMultiIdxs().length === 1;
    if (_dmPicked[i] == null) { _dmPicked[i] = DM_MULTI_START; dmMultiShow(i); }
    else if (_detailColorIdx !== i) { dmMultiShow(i); }          // a ticked colour off screen: look at it
    else if (dmMultiIdxs().length > 1) { delete _dmPicked[i]; dmMultiShow(dmMultiIdxs()[0]); }
    dmMultiPaint();
    // On a phone the list sits under the swatches, below the fold: bring it up
    // the first time a second colour is ticked.
    if (first && dmMultiIdxs().length === 2) {
      // After the photo and the price have settled, or the list lands half under the footer.
      setTimeout(function () {
        try { document.getElementById('dmMultiList').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {}
      }, 350);
    }
    return true;
  }
  function dmMultiPaint() {
    dmMultiMount();
    var inner = document.querySelector('#detailModal .detail-modal__inner');
    if (inner) inner.classList.toggle('is-multi', _dmMulti);
    var btn = document.getElementById('dmMultiToggle');
    if (btn) {
      btn.setAttribute('aria-pressed', _dmMulti ? 'true' : 'false');
      btn.querySelector('.dm-multi-toggle__mark').textContent = _dmMulti ? '✓' : '+';
      btn.querySelector('.dm-multi-toggle__label').textContent = _dmMulti ? dmMultiT('cat.detail.multi.on', 'Several colours') : dmMultiT('cat.detail.multi.off', 'Add more colours');
      // One colour on file: nothing to add.
      btn.hidden = ((_detailProduct && _detailProduct.colors) || []).length < 2;
    }
    var idxs = dmMultiIdxs(), total = dmMultiTotal();
    // Swatches: every ticked colour reads as selected and carries its count.
    var host = document.getElementById('detailModalSwatches');
    if (host) host.querySelectorAll('.detail-modal__swatch').forEach(function (s) {
      var i = parseInt(s.dataset.idx, 10) || 0;
      var on = _dmMulti ? _dmPicked[i] != null : i === _detailColorIdx;
      s.setAttribute('aria-selected', on ? 'true' : 'false');
      s.classList.toggle('is-shown', _dmMulti && i === _detailColorIdx);
      var badge = s.querySelector('.dm-multi-badge');
      if (_dmMulti && _dmPicked[i] != null) {
        if (!badge) { badge = document.createElement('span'); badge.className = 'dm-multi-badge'; s.appendChild(badge); }
        badge.textContent = String(_dmPicked[i]);
      } else if (badge) badge.remove();
    });
    var list = document.getElementById('dmMultiList');
    if (list) {
      list.hidden = !_dmMulti;
      list.innerHTML = !_dmMulti ? '' :
        '<div class="dm-multi-rows">' + idxs.map(function (i) {
          var c = ((_detailProduct && _detailProduct.colors) || [])[i] || {};
          var sw = spSwatchUrl(c);
          var bg = (!c.hex_code && sw) ? 'url(' + imgUrl(sw, 64) + ') center/cover #f3f1ea' : (c.hex_code || '#ccc');
          var nm = dmMultiName(i).replace(/</g, '&lt;');
          // The name is a button: tap it to see the mockup on that colour.
          return '<div class="dm-multi-row' + (i === _detailColorIdx ? ' is-shown' : '') + '" data-idx="' + i + '">' +
            '<button type="button" class="dm-multi-row__name" data-act="show" aria-pressed="' + (i === _detailColorIdx ? 'true' : 'false') + '"><span class="dm-multi-row__dot" style="background:' + bg + '"></span><span>' + nm + '</span>' +
              (i === _detailColorIdx ? '<span class="dm-multi-row__eye">' + dmMultiT('cat.detail.multi.showing', 'showing') + '</span>' : '') + '</button>' +
            '<span class="dm-multi-row__ctl">' +
              '<button type="button" class="detail-modal__qty-btn" data-act="dec" aria-label="' + dmMultiT('cat.detail.multi.fewer', 'Fewer') + ' ' + nm + '">−</button>' +
              '<input type="number" inputmode="numeric" min="1" max="10000" class="detail-modal__qty-input dm-multi-row__qty" value="' + _dmPicked[i] + '" aria-label="' + nm + '">' +
              '<button type="button" class="detail-modal__qty-btn" data-act="inc" aria-label="' + dmMultiT('cat.detail.multi.more', 'More') + ' ' + nm + '">+</button>' +
              '<button type="button" class="dm-multi-row__x" data-act="drop" aria-label="' + dmMultiT('cat.detail.multi.remove', 'Remove') + ' ' + nm + '"' + (idxs.length <= 1 ? ' disabled' : '') + '>✕</button>' +
            '</span></div>';
        }).join('') + '</div>' +
        '<div class="dm-multi-note">' + dmMultiT('cat.detail.multi.note', 'Same logo on every colour. The price is for all {n} together.').replace(/\{n\}/g, total) + '</div>';
      if (_dmMulti && !list.dataset.wired) {
        list.dataset.wired = '1';
        list.addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-act]'); if (!b) return;
          var i = parseInt(b.closest('.dm-multi-row').dataset.idx, 10);
          if (b.dataset.act === 'show') { if (i !== _detailColorIdx) { dmMultiShow(i); dmMultiPaint(); } }
          else if (b.dataset.act === 'drop') dmMultiDrop(i);
          else dmMultiSetQty(i, (Number(_dmPicked[i]) || 0) + (b.dataset.act === 'inc' ? 1 : -1));
        });
        list.addEventListener('change', function (ev) {
          var inp = ev.target.closest('.dm-multi-row__qty'); if (!inp) return;
          dmMultiSetQty(parseInt(inp.closest('.dm-multi-row').dataset.idx, 10), inp.value);
        });
      }
    }
    // Footer: the stepper gives way to the total, and the hidden box holds it.
    var qtyWrap = document.querySelector('.detail-modal__foot .detail-modal__qty');
    if (qtyWrap) qtyWrap.hidden = _dmMulti;
    var tot = document.getElementById('dmMultiTotal');
    if (tot) {
      tot.hidden = !_dmMulti;
      tot.innerHTML = !_dmMulti ? '' :
        '<span class="dm-multi-total__label">' + dmMultiT('cat.detail.multi.total', 'Total') + '</span>' +
        '<strong>' + total + '</strong>' +
        '<span class="dm-multi-total__sub">' + (idxs.length === 1
          ? dmMultiT('cat.detail.multi.across.one', 'in 1 colour')
          : dmMultiT('cat.detail.multi.across', 'across {n} colours').replace(/\{n\}/g, idxs.length)) + '</span>';
    }
    var cap = document.getElementById('detailModalSelectedColor');
    if (cap && _dmMulti && idxs.length > 1) {
      cap.textContent = dmMultiT('cat.detail.multi.colors', 'Colors:') + ' ' + (idxs.length > 2
        ? dmMultiT('cat.detail.multi.picked', '{n} picked').replace(/\{n\}/g, idxs.length)
        : idxs.map(dmMultiName).join(' + '));
    }
    if (_dmMulti) {
      var inp = document.getElementById('detailModalQtyInput');
      if (inp && String(inp.value) !== String(total)) {
        inp.value = total;
        try { if (typeof dmczLoadDeltas === 'function') dmczLoadDeltas(); } catch (_) {}
        try { if (typeof refreshDmczPrice === 'function') refreshDmczPrice(); } catch (_) {}
        try { if (typeof renderDmczMethods === 'function') renderDmczMethods(); } catch (_) {}
      }
      syncDetailAddBtn();
    }
  }

  function renderDetailModalSwatches() {
    const p = _detailProduct; if (!p) return;
    const host = document.getElementById('detailModalSwatches');
    if (!host) return;
    // Singles (1-5): the colours on hand first, each with a pill.
    const _sgl = dmSingleNow();
    const _fast = (_sgl && _sgl.in_stock_color_ids) || [];
    const _order = (p.colors || []).map((c, i) => i);
    if (_fast.length) _order.sort((a, b) => (_fast.indexOf(p.colors[a].color_id) >= 0 ? 0 : 1) - (_fast.indexOf(p.colors[b].color_id) >= 0 ? 0 : 1) || a - b);
    host.innerHTML = _order.map((i) => {
      const c = p.colors[i];
      const fast = _fast.indexOf(c.color_id) >= 0;
      // No hex? Try the swatch thumbnail first, then the front mockup
      // (Blanks.ca colors often have only the latter), then grey as a
      // last resort. Route via imgUrl() so S&S URLs go through proxy.
      const hex     = c.hex_code;
      const swatch  = spSwatchUrl(c);
      const bg      = (!hex && swatch) ? `url(${imgUrl(swatch, 64)}) center/cover #f3f1ea` : (hex || '#ccc');
      const hasStock = Array.isArray(c.sizes_in_stock) && c.sizes_in_stock.length > 0;
      const cleanName = (c.color_name || '').replace(/_\d+$/, '');
      const oosCls = hasStock ? '' : 'detail-modal__swatch--oos';
      const isSelected = i === _detailColorIdx;
      return `<button type="button" class="detail-modal__swatch ${oosCls}" data-idx="${i}" aria-selected="${isSelected ? 'true' : 'false'}" title="${cleanName}${hasStock ? '' : ' (out of stock)'}">
        <span class="detail-modal__swatch-dot" style="background:${bg}"></span>
        <span class="detail-modal__swatch-name">${cleanName || ' - '}</span>${fast ? `<span class="detail-modal__swatch-fast">${esc(spFastLabel())}</span>` : ''}
      </button>`;
    }).join('');
    host.querySelectorAll('.detail-modal__swatch').forEach(s => {
      s.addEventListener('click', () => {
        // Several colours on: a tap ticks, looks at, or unticks a colour.
        if (dmMultiTap(parseInt(s.dataset.idx, 10) || 0)) return;
        _detailColorIdx = parseInt(s.dataset.idx, 10) || 0;
        _detailGalleryIdx = 0;
        dmczSyncUploadContext();
        host.querySelectorAll('.detail-modal__swatch').forEach(x => x.setAttribute('aria-selected', 'false'));
        s.setAttribute('aria-selected', 'true');
        paintDetailHero();
        // A new colourway is a new stock question. The stock-outs concentrate
        // in one colour — red-royal-white is 8 of 11 sizes at zero while its
        // 22 siblings are nearly full — so the previous colour's answer is
        // not an approximation of this one, it is the wrong answer.
        try { spAvailRefresh(); } catch (_) {}
        // The blank cache is keyed per colour, so every selected sleeve /
        // neck view just went cold. Start them all now, in the background,
        // rather than when the customer next switches tabs.
        try { dmczWarmSelectedBlanks(); } catch (_) {}
        // Every baked composite was rendered ON THE OLD COLOUR. Without this
        // the stage kept showing the previous colour's mockup while the swatch
        // and the price said otherwise — silently wrong rather than visibly
        // broken, and true for any customer who previewed and then switched
        // colour, not just for a shared design.
        try { dmczInvalidatePreview(); } catch (_) {}
        // Refresh the in-modal customizer preview so the garment switches to
        // the newly-picked colour too (it reads the live _detailColorIdx).
        if (typeof renderDmczPreview === 'function') renderDmczPreview();
      });
    });
    dmMultiPaint();
  }

  function paintDetailHero() {
    const p = _detailProduct; if (!p) return;
    const c = (p.colors || [])[_detailColorIdx] || {};
    const _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };

    // Compute available views for this color + clamp the gallery index.
    const views = _galleryViewsForColor(c, p.hero_image_url);
    if (_detailGalleryIdx >= views.length) _detailGalleryIdx = 0;
    const currentView = views[_detailGalleryIdx] || { url: '', label: 'Front' };

    // Main image
    const mainImg = document.getElementById('detailModalImg');
    if (mainImg) {
      mainImg.src = currentView.url;
      mainImg.alt = (p.brand || '') + ' ' + (p.style_number || '') + ' - ' + ((c.color_name || '').replace(/_\d+$/, '')) + ' (' + currentView.label + ')';
    }
    // Main image click → open lightbox with the current full-size view
    const mainBtn = document.getElementById('detailModalMainBtn');
    if (mainBtn) {
      mainBtn.onclick = function(ev) {
        ev.preventDefault();
        openImgLightbox(currentView.url);
      };
    }

    // Thumbnail strip — one button per available view. Hidden entirely
    // when there's only one image so the UI doesn't show a single useless
    // thumb (most caps land here).
    const thumbsHost = document.getElementById('detailModalThumbs');
    if (thumbsHost) {
      if (views.length <= 1) {
        thumbsHost.innerHTML = '';
      } else {
        thumbsHost.innerHTML = views.map(function(v, i) {
          const active = (i === _detailGalleryIdx) ? ' is-active' : '';
          return '<button type="button" class="detail-modal__thumb' + active + '" data-gi="' + i + '" aria-label="' + v.label + '">' +
                 '<img src="' + v.url + '" alt="' + v.label + '" loading="lazy"/></button>';
        }).join('');
        thumbsHost.querySelectorAll('.detail-modal__thumb').forEach(function(b) {
          b.addEventListener('click', function() {
            _detailGalleryIdx = parseInt(b.dataset.gi, 10) || 0;
            paintDetailHero();
          });
        });
      }
    }

    document.getElementById('detailModalSelectedColor').textContent = (_t('cat.detail.color') || 'Color:') + ' ' + ((c.color_name || '').replace(/_\d+$/, '') || ' - ');
    // The size line has two possible sources and the SERVER's wins. Until it
    // answers — and again if it fails — this stays the catalogue's own list,
    // untouched. See SP-AVAIL-START for why that list is not evidence on its
    // own: it is built from a 999/0 "listed" sentinel, and it called all 15
    // of A1845's zero-stock size rows available.
    if (_spAvail && _spAvail.sizes && _spAvail.sizes.length) spAvailPaintSizes();
    else renderDetailSizesLegacy();
  }

  function closeProductDetail() {
    if (typeof spCloseSharePop === 'function') spCloseSharePop();
    document.getElementById('detailOverlay').classList.remove('open');
    document.getElementById('detailModal').classList.remove('open');
    document.body.style.overflow = '';
    document.body.classList.remove('sp-detail-modal-open');
  }

  // ---------------------------------------------------------------------
  // Image lightbox — full-viewport zoom on the detail modal's main image
  // ---------------------------------------------------------------------
  function openImgLightbox(url) {
    if (!url) return;
    const lb  = document.getElementById('imgLightbox');
    const img = document.getElementById('imgLightboxImg');
    if (!lb || !img) return;
    img.src = url;
    lb.classList.add('open');
    // Don't double-lock body scroll — the detail modal already did it,
    // we just stack the lightbox above it. If the lightbox is opened
    // standalone (no modal open), still lock scroll.
    if (!document.body.classList.contains('sp-detail-modal-open')) {
      document.body.style.overflow = 'hidden';
    }
    if (window.spTrack) window.spTrack('catalog_lightbox_open', { src: url });
  }
  function closeImgLightbox(ev, force) {
    // Only close on backdrop click or explicit close button — not on
    // the image itself (so a wandering click inside the image area
    // doesn't fight the user's zoom).
    if (!force && ev && ev.target && ev.target.tagName === 'IMG') return;
    const lb = document.getElementById('imgLightbox');
    if (!lb) return;
    lb.classList.remove('open');
    if (!document.body.classList.contains('sp-detail-modal-open')) {
      document.body.style.overflow = '';
    }
  }
  // ESC closes the lightbox first, then the modal. Reuses the existing
  // body-class hook so we don't conflict with the modal's own ESC path.
  document.addEventListener('keydown', function(ev) {
    if (ev.key !== 'Escape') return;
    const lb = document.getElementById('imgLightbox');
    if (lb && lb.classList.contains('open')) {
      closeImgLightbox(ev, true);
      ev.stopPropagation();
    }
  });

  // Sync the Add-button label to the qty input. Does NOT clamp the
  // input value during typing — that prevented users from erasing the
  // "1" to type their own number. Clamping happens only on blur and
  // when the customer actually hits "Add to quote".
  function syncDetailAddBtn() {
    const inp = document.getElementById('detailModalQtyInput');
    if (!inp) return;
    const raw = inp.value;
    const n = parseInt(raw, 10);
    // Label shows the typed value (or blank if mid-edit / invalid).
    const label = document.getElementById('detailModalAddQty');
    const _tt = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
    if (label) label.textContent = (raw === '' || isNaN(n)) ? '' : ((n === 1 && dmSampleOk()) ? (_tt('cat.detail.sample') || 'Sample') : String(n));
    if (typeof renderOrderMeter === 'function') renderOrderMeter();
  }
  // Final clamp — called on blur and on Add click.
  function clampDetailQty() {
    const inp = document.getElementById('detailModalQtyInput');
    if (!inp) return 1;
    // Several colours on: the box is the sum of the colours. It is not clamped
    // (the Add handler refuses a short total and says why).
    if (_dmMulti) return Math.max(1, dmMultiTotal());
    const typed = parseInt(inp.value, 10);
    let n = typed;
    const floor = dmczMinLineQty(_detailProduct);
    // 1 is a sample; 2 up to the floor goes up to the floor (2026-12-07).
    if (!n || n < 1) n = floor;
    else if ((n > 1 || !dmSampleOk()) && n < floor) n = floor;   // samples off: 1 goes up too
    if (n > 10000) n = 10000;
    inp.value = n;
    syncDetailAddBtn();
    // A clamp is a quantity change the input listener never saw: re-price,
    // or a cap typed to 1 and blurred would sit at "Embroidery needs 5+"
    // with the box reading 5.
    if (n !== typed) {
      try { if (typeof refreshDmczPrice === 'function') refreshDmczPrice(); } catch (_) {}
      try { if (typeof renderDmczMethods === 'function') renderDmczMethods(); } catch (_) {}
    }
    return n;
  }

  // Wire the modal's Add button, qty stepper, specs toggle, Esc-to-close.
  document.addEventListener('DOMContentLoaded', () => {
    // Qty stepper
    const qtyInp   = document.getElementById('detailModalQtyInput');
    const qtyMinus = document.getElementById('detailModalQtyMinus');
    const qtyPlus  = document.getElementById('detailModalQtyPlus');
    if (qtyMinus) qtyMinus.addEventListener('click', () => {
      // Down from the minimum is a Sample, not 4 (2026-12-07).
      const _cur = parseInt(qtyInp.value, 10) || 1, _floor = dmczMinLineQty(_detailProduct);
      qtyInp.value = _cur <= _floor ? (dmSampleOk() ? 1 : _floor) : _cur - 1;
      syncDetailAddBtn();
      if (typeof dmczLoadDeltas === 'function') dmczLoadDeltas();  // refresh chip $ hints across the qty-50 break
      if (typeof refreshDmczPrice === 'function') refreshDmczPrice();
      // Re-evaluate the embroidery minimum so the card enables/disables and
      // the "add N more" count tracks the stepper, not just typed input.
      if (typeof renderDmczMethods === 'function') renderDmczMethods();
    });
    if (qtyPlus) qtyPlus.addEventListener('click', () => {
      // Up from a Sample is the minimum, not 2 (2026-12-07).
      const _curUp = parseInt(qtyInp.value, 10) || 0;
      qtyInp.value = (_curUp <= 1 && dmSampleOk()) ? dmczMinLineQty(_detailProduct) : Math.min(10000, Math.max(dmczMinLineQty(_detailProduct), _curUp + 1));
      syncDetailAddBtn();
      if (typeof dmczLoadDeltas === 'function') dmczLoadDeltas();
      if (typeof refreshDmczPrice === 'function') refreshDmczPrice();
      // Re-evaluate the embroidery minimum so the card enables/disables and
      // the "add N more" count tracks the stepper, not just typed input.
      if (typeof renderDmczMethods === 'function') renderDmczMethods();
    });
    // While typing: don't clamp. Just update the label.
    if (qtyInp) qtyInp.addEventListener('input', syncDetailAddBtn);
    // Debounced live-price refresh as the customer types a new qty.
    if (qtyInp) {
      let _dmczQtyTimer = null;
      qtyInp.addEventListener('input', () => {
        clearTimeout(_dmczQtyTimer);
        _dmczQtyTimer = setTimeout(() => {
          if (typeof dmczLoadDeltas === 'function') dmczLoadDeltas();
          if (typeof refreshDmczPrice === 'function') refreshDmczPrice();
          // Re-evaluate the embroidery minimum against the new qty so the
          // card enables/disables and the "add N more" count stays truthful.
          if (typeof renderDmczMethods === 'function') renderDmczMethods();
        }, 350);
      });
    }
    // On blur / leave: NOW clamp.
    if (qtyInp) qtyInp.addEventListener('blur',  clampDetailQty);
    // Select-all on focus so a tap-then-type replaces "1" cleanly.
    if (qtyInp) qtyInp.addEventListener('focus', (e) => e.target.select());

    // Mobile: the on-screen keyboard covers the footer (qty input sits at the
    // bottom of the modal). While the qty field is focused, lift the modal
    // inner above the keyboard using the visualViewport API so the customer
    // can see what they're typing. Resets on blur.
    if (qtyInp && window.visualViewport) {
      const vv = window.visualViewport;
      const innerEl = () => document.querySelector('.detail-modal__inner');
      let qtyFocused = false;
      const liftForKeyboard = () => {
        const el = innerEl(); if (!el) return;
        if (qtyFocused) {
          const overlap = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height));
          el.style.transform = overlap > 4 ? `translateY(-${overlap}px)` : '';
        } else {
          el.style.transform = '';
        }
      };
      vv.addEventListener('resize', liftForKeyboard);
      vv.addEventListener('scroll', liftForKeyboard);
      qtyInp.addEventListener('focus', () => { qtyFocused = true; setTimeout(liftForKeyboard, 150); });
      qtyInp.addEventListener('blur',  () => { qtyFocused = false; const el = innerEl(); if (el) el.style.transform = ''; });
    }

    // Specs "Show more / Show fewer" toggle
    const specsToggle = document.getElementById('detailModalSpecsToggle');
    if (specsToggle) specsToggle.addEventListener('click', () => {
      const expanded = specsToggle.dataset.expanded === '1';
      document.querySelectorAll('#detailModalSpecs li[data-extra="1"]').forEach(li => {
        li.style.display = expanded ? 'none' : '';
      });
      specsToggle.dataset.expanded = expanded ? '0' : '1';
      const allCount = document.querySelectorAll('#detailModalSpecs li').length;
      var _ts2 = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      specsToggle.textContent = expanded
        ? (_ts2('cat.detail.showall') || 'Show all') + ' ' + allCount + ' ' + (_ts2('cat.detail.specs-suffix') || 'specs ▾')
        : (_ts2('cat.detail.showfewer') || 'Show fewer specs ▴');
    });

    // Add → cart, using the modal's own qty (not the page slider).
    const addBtn = document.getElementById('detailModalAddBtn');
    if (addBtn) addBtn.addEventListener('click', () => {
      const p = _detailProduct; if (!p) return;
      const c = (p.colors || [])[_detailColorIdx] || {};
      // The line floor applies on Add too: a typed 2 on a cap is clamped
      // here, not carried into the cart to be refused at checkout.
      const n = clampDetailQty();
      // Several colours: the minimum is on the total. Short of it, say so
      // (the meter above the buttons names the number) and add nothing.
      if (_dmMulti) {
        let _floor = 0;
        try { _floor = dmczMinLineQty(p); } catch (_) {}
        if (_floor && dmMultiTotal() < _floor) { try { renderOrderMeter(); } catch (_) {} return; }
      }

      // Pull the customizer state. Default placement + DTF still apply
      // even if the customer skipped customizing entirely.
      const st = (typeof _dmczState === 'object' && _dmczState) ? _dmczState : { method: 'DTG', placements: [], uploads: {} };
      // The tag is an add-on, not a print location. Keeping it out of
      // `placements` is what stops quote.js pricing it as an extra side; the
      // neck_tag flag below carries it instead. Its ARTWORK still rides along
      // in placement_designs, keyed by 'neck-tag'.
      let placements = dmczPricingPlacements(st.placements || []);
      if (!placements.length) {
        placements = [dmczDefaultPlacementFor(p.garment_type || 'tshirt')];
      }
      // The logo offer ticked: a real mix goes in as the cart's 'mixed' row
      // with the map of which spot is which; a lone stitched logo is simply
      // an embroidered line. emb_offer lets the cart row show the line ticked.
      const embVariant = dmczVariant(dmczEmbSpot());
      const mixedLine = !!embVariant.param;
      const _single = dmSingleNow();   // read before the window closes
      const decoration_type = mixedLine ? 'mixed' : (dmczEmbSpot() ? embVariant.method : dmczMethodApi(st.method || 'DTG'));   // 'dtf' | 'embroidery' | 'mixed'
      const uploads = st.uploads || {};
      // Per-placement upload map for ALL uploaded artwork.
      const placement_designs = {};
      Object.keys(uploads).forEach(function(pid){
        const u = uploads[pid];
        if (u && u.path) placement_designs[pid] = { path: u.path, signed_url: u.signed_url || '', filename: u.filename || '' };
      });
      // Primary artwork = first selected placement that actually has an
      // upload (for back-compat with /quote + the CRM).
      let design_path = null, design_url = null;
      for (let i = 0; i < placements.length; i++) {
        const u = uploads[placements[i]];
        if (u && u.path) { design_path = u.path; design_url = u.signed_url || null; break; }
      }

      // ---- Bake photoreal mockups for every placement that has art ----------
      // The inline canvas stores boxes as 0–100 CENTER coords; /api/shop/compose
      // wants 0–1 TOP-LEFT. Convert per the formula below, clamped to [0,1].
      const SHOP_COMPOSE_API = 'https://singhsprint-crm.vercel.app/api/shop/compose';
      const color = (_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {};
      function clamp01(v) { return Math.max(0, Math.min(1, v)); }
      // ar = artwork aspect ratio (naturalHeight / naturalWidth), captured at
      // upload time. The box height on the canvas is w * ar (the art img only
      // sets width), so the top edge is center.y minus HALF that — not w/2,
      // which is only correct for square art.
      function dmczBoxToCompose(b, ar) {
        var halfH = (b.w / 100) * (ar || 1) / 2;
        return {
          x: clamp01((b.x - b.w / 2) / 100),
          y: clamp01(b.y / 100 - halfH),
          w: clamp01(b.w / 100)
        };
      }
      const composeJobs = [];
      const composeFails = [];
      (st.placements || []).forEach(function(pid) {
        const up = uploads[pid];
        if (!up || !up.path) return;
        // Already previewed this exact placement in the modal? That render is
        // the same call with the same box — reuse it instead of paying for a
        // second one (a cold sleeve blank is a paid AI generation).
        if (_dmczPreviewUrl[pid]) {
          composeJobs.push(Promise.resolve({ placement: pid, url: _dmczPreviewUrl[pid] }));
          return;
        }
        const b = (st.boxes && st.boxes[pid]) || { x: 50, y: 40, w: 26 };
        const composeBox = dmczBoxToCompose(b, up.ar);
        const job = fetch(SHOP_COMPOSE_API, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            color_id:    color.color_id,
            placement:   pid,
            design_path: up.path,
            design_url:  up.signed_url || null,
            box:         composeBox,
            remove_bg:   dmczRemoveBgFor(pid),
            remove_bg_color: dmczRemoveBgFor(pid) ? dmczBgKeyFor(pid) : null,
            session_id:  (localStorage.getItem('singhsCartId_v1') || null)
          })
        }).then(function(r) { return r.json().then(function(j) { return { ok: r.ok, j: j }; }); })
          .then(function(res) {
            var url = (res.ok && res.j) ? (res.j.mockup_url || res.j.url) : null;
            if (url) return { placement: pid, url: url };
            composeFails.push({ placement: pid, reason: (res.j && res.j.error) || ('HTTP ' + (res.ok ? '200' : 'error')) });
            return null;
          })
          .catch(function(e) {
            // Still never block the add — but stop pretending it worked. This
            // returned a silent null before, so items landed in the cart with
            // no mockup and nobody knew until production asked for one.
            composeFails.push({ placement: pid, reason: (e && e.message) || 'network error' });
            return null;
          });
        composeJobs.push(job);
      });

      // Disable the Add button + show a "Generating mockup…" state while baking.
      const _tAdd = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      const _origAddHTML = addBtn.innerHTML;
      const _generatingTxt = _tAdd('cat.detail.adding') || 'Generating mockup…';
      if (composeJobs.length) {
        addBtn.dataset.composing = '1';
        addBtn.disabled = true;
        addBtn.style.opacity = '0.7';
        addBtn.style.cursor = 'wait';
        addBtn.textContent = _generatingTxt;
      }

      Promise.all(composeJobs).then(function(results) {
        const mockups = results.filter(Boolean);
        if (composeJobs.length) {
          delete addBtn.dataset.composing;
          addBtn.disabled = _dmczAddBlocked;
          addBtn.style.opacity = _dmczAddBlocked ? '0.5' : '';
          addBtn.style.cursor = '';
          addBtn.innerHTML = _origAddHTML;
        }
        if (composeFails.length) {
          console.warn('[catalog] mockup compose failed:', composeFails);
          _dmczPreviewMsg =
            (dmczT('cat.detail.prevpartial') || 'Added to your quote, but we could not render a mockup for') + ' ' +
            composeFails.map(function(f){
              return (DMCZ_placementPresets[f.placement] || {}).label || f.placement;
            }).join(', ') + '. ' +
            (dmczT('cat.detail.prevpartial2') || 'Our team will produce it before printing.');
          try { renderDmczPreview(); } catch (_) {}
        }
        // One line per colour. The design rides on every one of them unchanged
        // (placements, artwork, design_boxes); the mockup baked above is of
        // the colour on screen and goes on that colour's line only.
        const _addOne = function (c, n, _withMockups, _multi) { addToCart(p.product_id, {
          multi_colour: _multi || undefined,
          color_id:     c.color_id || null,
          color_name:   (c.color_name || ''),
          brand:        p.brand || '',
          style_number: p.style_number || '',
          name:         p.name || '',
          // A quarter-zip goes in the cart as quarter_zip (its pricing type), so
          // the quote page and the OS treat it as stitched only; the index
          // carries the supplier's garment_type ('crewneck').
          garment_type: String(p.category_effective || p.category || '').toLowerCase() === 'quarter_zip' ? 'quarter_zip' : (p.garment_type || null),
          // Whose PO this blank comes off. The supplier order fee is charged
          // once per supplier per order, so the cart has to know which lines
          // share a PO — the modal counts these units and sends them to
          // /api/pricing as supplier_units.
          supplier_code: p.supplier_code || null,
          hero_url:     imgUrl(c.mockup_front_url || p.hero_image_url, 480),
          qty:          n,
          // ---- Decoration carried up-front from the modal ----
          placements:        placements,
          sides:             placements.length,
          decoration_type:   decoration_type,
          placement_methods: mixedLine ? embVariant.map : undefined,
          // 'dtf' is Film Print since 2026-12-15 (print_v 2); and whether the
          // blank takes Fabric Print at all, for the quote page's chips.
          print_v:           2,
          print_methods:     Array.isArray(p.print_methods) ? p.print_methods : undefined,
          emb_offer:         dmczEmbSpot() || undefined,
          // Add-on, not a placement — it never enters `placements`, so it
          // can't pick up a print side or an embroidery multiplier. The quote
          // page reads this back and passes neck_tag=1 to /api/pricing.
          // placements is the PRICING axis — the tag must not appear in it or
          // quote.js would bill it as a print side. The flag carries it.
          neck_tag:          (st.placements || []).indexOf('neck-tag') >= 0,
          design_path:       design_path,
          design_url:        design_url,
          placement_designs: placement_designs,
          // Inline live-preview output: per-placement box stored in the
          // editor's 0–1 TOP-LEFT format (converted from the canvas's 0–100
          // CENTER coords), matching what /quote's customizer expects.
          design_boxes:      (function(){
            if (!st.boxes) return null;
            var out = {};
            Object.keys(st.boxes).forEach(function(pid){
              if (st.boxes[pid]) out[pid] = dmczBoxToCompose(st.boxes[pid], (uploads[pid] || {}).ar);
            });
            return out;
          })(),
          // Per placement, matching design_boxes above. The scalar pair below
          // could only ever describe ONE print, so a tee with a keyed-out
          // front and an untouched back reached /quote claiming both.
          //
          // design_remove_bg stays a BOOLEAN. quote.js reads it as one, and
          // carts already sitting in a customer's sessionStorage carry the old
          // shape — changing its type would make `!!{}` true for every line.
          // The map is a new field alongside it; readers prefer the map and
          // fall back to the pair.
          design_bg_keys:    (function () {
            var out = {};
            (st.placements || []).forEach(function (pid) {
              if (dmczRemoveBgFor(pid)) out[pid] = dmczBgKeyFor(pid);
            });
            return Object.keys(out).length ? out : undefined;
          })(),
          design_remove_bg:      (st.placements || []).some(function (pid) { return dmczRemoveBgFor(pid); }),
          design_remove_bg_color: (function () {
            var hit = (st.placements || []).filter(function (pid) { return dmczRemoveBgFor(pid); })[0];
            return hit ? dmczBgKeyFor(hit) : undefined;
          })(),
          // Photoreal mockups baked above (empty when no art was uploaded).
          mockups:           (_withMockups && mockups.length) ? mockups : undefined,
          ...(function () {
            if (!_single) return {};
            const _ss = spSinglesNow() || {};
            const _tot = _dmMulti ? dmMultiTotal() : n;
            const _u = dmSingleUnit(_single, _tot, placements);
            const _stock = dmSingleInStock(_single, c.color_id);
            return {
              is_single: true,
              print_ready: st.printReady || undefined,
              single_unit_price: _u,
              single_line_total: Math.round(_u * n * 100) / 100,
              single_print_ready_fee: st.printReady ? Number(_ss.print_ready_fee || 0) : 0,
              single_in_stock: _stock,
              single_lead: _stock ? dmSingleLead() : '5-10',
            };
          })(),
        }); };
        if (_dmMulti) {
          dmMultiIdxs().forEach(function (i) {
            const ci = (p.colors || [])[i] || {};
            _addOne(ci, _dmPicked[i], i === _detailColorIdx, true);
          });
        } else {
          _addOne(c, n, true, false);
        }
        closeProductDetail();
        // The add is confirmed by the "Added to your quote" card (spShowAdded,
        // called from addToCart for each line).
      });
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      // Innermost thing first — same ordering the image lightbox relies on.
      // Escape out of the share popover must not also close the modal.
      const pop = document.getElementById('spSharePop');
      if (pop && !pop.hidden) {
        spCloseSharePop();
        const btn = document.getElementById('spShareBtn');
        if (btn) btn.focus();
        return;
      }
      if (document.getElementById('detailModal').classList.contains('open')) {
        closeProductDetail();
      }
    });
  });

  // ?placement=<id>: start the window on that spot if it offers it (a /b/ or
  // ?open link from the OS). Anything else is ignored.
  function spApplyUrlPlacement(full) {
    var pl = String(getQueryParam('placement') || '').toLowerCase();
    if (!pl || !DMCZ_placementPresets[pl] || !_dmczState || _dmczState.placements.indexOf(pl) >= 0) return;
    var offered = dmczPlacementGroupsFor((full && full.garment_type) || 'tshirt').some(function (g) { return g.ids.indexOf(pl) >= 0; });
    var sgl = dmSingleNow();
    if (!offered || (sgl && !dmSingleAllowed(sgl, pl))) return;
    _dmczState.placements = [pl];
    _dmczState.activePreview = null;
    try { renderDmczPlacements(); renderDmczUploads(); renderDmczPreview(); refreshDmczPrice(); } catch (_) {}
  }
  // Under 6 the window needs the singles settings to open as a single, or it
  // opens at the minimum. Wait for them (3s at most).
  function spWhenSinglesKnown(fn) {
    if (!(state.qty >= 1 && state.qty <= 5) || window.__spRegistrySeen) { fn(); return; }
    var t0 = Date.now();
    (function wait() { if (window.__spRegistrySeen || Date.now() - t0 > 3000) fn(); else setTimeout(wait, 100); })();
  }

  // ?open=<product_id>: open that product's window on arrival. The quote
  // page's "1" tiles land here (owner, 2026-12-14: singles use the normal
  // product window). A singles blank opens on its first colour on hand.
  document.addEventListener('DOMContentLoaded', function () {
    var pid = getQueryParam('open');
    if (!pid || !/^[0-9a-f-]{36}$/i.test(pid)) return;
    fetch('https://singhsprint-crm.vercel.app/api/catalog?product_id=' + encodeURIComponent(pid) + '&limit=1', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var full = d && d.products && d.products[0];
        if (!full) return;
        var go = function () {
          var sp = dmSingleCfg(full), idx = -1;
          // ?color=<id or name> (a /p/ page or a singles link). Ignored if unknown.
          var want = String(getQueryParam('color') || '').trim().toLowerCase();
          if (want) idx = (full.colors || []).findIndex(function (c) { return c.color_id === want || String(c.color_name || '').replace(/_\d+$/, '').toLowerCase() === want; });
          if (idx < 0 && sp && state.qty <= 5) idx = (full.colors || []).findIndex(function (c) { return (sp.in_stock_color_ids || []).indexOf(c.color_id) >= 0; });
          openProductDetail(full, idx >= 0 ? idx : 0);
          spApplyUrlPlacement(full);
        };
        // Wait (briefly) for the registry, so a 1-5 lands as a single.
        var t0 = Date.now();
        (function wait() { if (spSinglesNow() || Date.now() - t0 > 3000) go(); else setTimeout(wait, 100); })();
      })
      .catch(function () {});
  });

  // Adds the currently-selected product to the cart with the qty from the
  // slider. Called from each card's "+ Add" button.
  function addToCart(productId, payload) {
    var qty = Math.max(1, parseInt(payload.qty, 10) || state.qty || 50);
    // Decoration carried up-front from the detail modal (when present).
    // Whole-card "+ Add" clicks omit these → fall back to a bare item
    // (default placement, dtf, no uploads) so /quote stays editable.
    var placements = Array.isArray(payload.placements) && payload.placements.length
      ? payload.placements.slice() : null;
    var sides = placements ? placements.length : (payload.sides || 1);
    SinghsCart.add({
      product_id:   productId,
      color_id:     payload.color_id || null,
      color_name:   payload.color_name || '',
      brand:        payload.brand || '',
      style_number: payload.style_number || '',
      name:         payload.name || '',
      garment_type: payload.garment_type || null,
      // Carried so a later modal can count how many units the cart already
      // holds from this supplier (the order fee is per PO, spread over all of
      // them). Older cart entries predate this field and read as null.
      supplier_code: payload.supplier_code || null,
      hero_url:     payload.hero_url || '',
      // Modal can override the page-slider qty per-item; fall back to the
      // catalog slider value (state.qty) for whole-card clicks.
      qty:          qty,
      // One piece is a SAMPLE (2026-12-07): no price, request checkout.
      is_sample:    (qty === 1 && spSamplesOnNow() && !payload.multi_colour && !payload.is_single) ? true : undefined,
      // A single (1-5 on a singles blank): read by quote.js and the OS.
      is_single:              payload.is_single || undefined,
      print_ready:            payload.print_ready || undefined,
      sizes:                  payload.sizes || undefined,
      single_unit_price:      payload.is_single ? payload.single_unit_price : undefined,
      single_line_total:      payload.is_single ? payload.single_line_total : undefined,
      single_print_ready_fee: payload.is_single ? payload.single_print_ready_fee : undefined,
      single_in_stock:        payload.is_single ? payload.single_in_stock : undefined,
      single_lead:            payload.is_single ? payload.single_lead : undefined,
      sides:        sides,
      // Up-front decoration (read by /quote + the CRM). All optional —
      // omitted on bare whole-card adds.
      placements:        placements || undefined,
      decoration_type:   payload.decoration_type || undefined,
      print_v:           payload.print_v || undefined,
      print_methods:     payload.print_methods || undefined,
      // This list is a whitelist: a field not named here never reaches the
      // cart. Without these two a mixed line would arrive as 'mixed' with no
      // map and the quote page would price the stitched logo as ink.
      placement_methods: (payload.decoration_type === 'mixed' && payload.placement_methods) || undefined,
      emb_offer:         payload.emb_offer || undefined,
      design_path:       payload.design_path || undefined,
      design_url:        payload.design_url || undefined,
      placement_designs: payload.placement_designs || undefined,
      design_boxes:      payload.design_boxes || undefined,
      design_bg_keys:    payload.design_bg_keys || undefined,
      design_remove_bg:  payload.design_remove_bg || undefined,
      design_remove_bg_color: payload.design_remove_bg_color || undefined,
      mockups:           payload.mockups || undefined,
    });
    // Funnel analytics — the strongest signal of intent on this page.
    if (window.spTrack) window.spTrack('catalog_add_to_quote', {
      product_id: productId,
      brand: payload.brand || '',
      style_number: payload.style_number || '',
      garment_type: payload.garment_type || null,
      color_name: payload.color_name || '',
      qty: qty
    });
    spShowAdded(payload, qty);
    // Visual confirmation on the card itself
    const btn = document.querySelector('button[data-add-id="' + productId + '"]');
    if (btn) {
      var _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
      btn.classList.add('added');
      btn.textContent = _t('cat.toast.added') || '✓ Added';
      setTimeout(function(){ btn.classList.remove('added'); btn.textContent = _t('cat.card.add-to-quote') || '+ Add to quote'; }, 1400);
    }
  }

  // ===========================================================================
  // /popular — the blanks customers actually reorder.
  //
  // Not a filter and not a curation: /api/catalog?popular=1 counts how many
  // PLACED orders each product appears in (shipped, delivered, in production,
  // accepted quote) and returns the top 25. Quotes that went cold do not
  // count. If the measured set is ever shorter than 25 the page is shorter
  // than 25 -- it never pads, because the only thing this page has to offer
  // is that the order is true.
  //
  // It reuses the catalog's cards, prices, colour swatches, detail modal and
  // add-to-quote wholesale. The only differences are where the products come
  // from, that there is one page of them, and that the filter and sort
  // controls are hidden: filtering a 25-item page down to nothing is not a
  // feature.
  // ===========================================================================
  // /popular, /fr/popular and /fr/populaires all land on this file via the
  // rewrites in vercel.json. The first version matched only /popular, so the
  // French page would have rendered the ordinary catalog under a French
  // "most ordered" nav link.
  const POPULAR = getQueryParam('popular') === '1'
               || /^\/(?:fr\/)?(?:popular|populaires)(?:\/|$)/.test(location.pathname);

  if (POPULAR) {
    document.documentElement.classList.add('is-popular');
    // The hero copy is swapped here rather than in a second HTML file so the
    // two pages cannot drift apart. lang.js owns the strings; data-i18n is
    // rewritten before it runs, so the French mirror gets French.
    document.addEventListener('DOMContentLoaded', function () {
      var h1 = document.querySelector('.cat-hero h1'),
          p  = document.querySelector('.cat-hero p');
      if (h1) { h1.setAttribute('data-i18n', 'pop.hero.h1'); h1.textContent = 'What people order most'; }
      if (p)  { p.hidden = false; p.setAttribute('data-i18n', 'pop.hero.p');   p.innerHTML = 'The tees, hoodies, crews, caps and polos that come back most often in orders.'; }
      var meta = document.querySelectorAll('.cat-hero .meta span');
      if (meta.length >= 5) {
        meta[0].setAttribute('data-i18n', 'pop.hero.meta1'); meta[0].innerHTML = 'Ordered by <strong>what actually sells</strong>';
        meta[2].setAttribute('data-i18n', 'cat.hero.meta2');
        meta[4].setAttribute('data-i18n', 'cat.hero.meta3');
      }
      document.title = 'Popular blanks \u00b7 Singhs Print';
    });
  }

  const state = {
    pageIndex: Math.max(0, (parseInt(getQueryParam('page'), 10) || 1) - 1),
    totalPages: 1,
    serverPaged: false,
    filters: {                       // active filter state — drives Algolia query
      type: getQueryParam('type') || null,
      brand: [],
      // Made in Canada tab. Hydrated from `?canadian=1` so it deep-links.
      // History: until 2026-09-17 this filtered to one supplier (Rue
      // Saint-Patrick) and went empty when that line was delisted. It now
      // reads each product's own is_canadian_made (CRM migration 20261111a),
      // which Jerico's Canadian-made styles carry; delisted suppliers are
      // dropped by the Algolia sync and /api/catalog before this sees them.
      canadian: getQueryParam('canadian') === '1',
      // Hydrate from `?csa=1` so the nav's "Hi-vis & CSA" deep link actually
      // filters. Was hardcoded false, which silently ignored the param and
      // dumped the whole catalog onto the Workwear landing. 2026-07-22.
      csa: getQueryParam('csa') === '1',
      // Hydrate from `?q=` so deep links from the nav's search dropdown
      // (e.g. /catalog?q=hoodies) actually pre-filter the catalog instead
      // of landing on the unfiltered list with the search param ignored.
      q: getQueryParam('q') || '',
      inStockOnly: true,             // default ON — hide fully OOS items
      // Derived facet filters (2026-05-19). Each is an array because the
      // panel UI is multi-select within a category (e.g. show me red OR blue
      // products). Empty arrays = no constraint.
      colorFamilies:   [],
      // Hydrate from `?gender=youth` so the nav's Youth tab deep-links into a
      // pre-filtered catalog. Youth is a CROSS-CATEGORY facet, not a category:
      // ~673 products carry gender:youth across tees, hoodies, jerseys,
      // shorts and more, so it has to stack with ?type= rather than replace
      // it. Accepts a comma list for symmetry with the filter panel.
      genders:         (getQueryParam('gender') || '').split(',').map(function (g) {
                         return g.trim().toLowerCase();
                       }).filter(function (g) {
                         return ['youth', 'womens', 'mens', 'unisex'].indexOf(g) >= 0;
                       }),
      fabricFamilies:  [],
      weightClasses:   [],
      sizes:           [],
      // Price range (CAD per piece, at qty=50). null = unbounded that side.
      priceMin:        null,
      priceMax:        null,
    },
    sort:    getQueryParam('sort') || 'bestseller',
    // Qty used to compute every card's "From $X" and the qty pre-filled
    // when a customer adds a product to their quote. 50 is the middle
    // tier in QTY_TIERS — realistic for the typical team / event order
    // and avoids cart accumulation when first-time shoppers add a few
    // items quickly. Bulk shoppers can drag the slider up. The URL can
    // pre-select any tier via ?qty=N.
    // A link with ?qty=3 lands on the printed minimum; ?qty=1 is the Sample.
    // ?qty=1..5 is kept until the registry answers (spPaintSamplesSwitch): singles keep it, else it goes up to the minimum.
    qty:     (function () { var q = Math.max(1, Math.min(10000, parseInt(getQueryParam('qty') || '50', 10) || 50)); return q <= 5 ? q : Math.max(catMinOrder(), q); })(),
    products: [],
    page: 0,
    loading: false,
    done: false
  };

  // =========================================================================
  // Qty control — slider snaps to canonical pricing tiers; the number input
  // lets the customer override to any qty in between. Both write into
  // state.qty and refetch the catalog (debounced).
  // =========================================================================
  // index = slider step. 1 = the "1-4" micro-run mode (2026-08-01).
  //
  // The engine's sub-5 price is FLAT across 1, 2, 3 and 4 - verified on
  // production for every category - so one stop covers the whole mode and
  // there is no 2/3/4 to put on the slider. Crossing to 5 is a price DROP,
  // which is why the stop sits at the cheap-looking end but is the most
  // expensive per unit.
  //
  // No client-side price plumbing was needed: hitToProduct() already resolves
  // a qty to the largest tier <= it, so once the Algolia sync emits a `1` cell
  // (PRICE_TIERS in api/cron/sync-algolia) a qty of 1-4 lands on it by itself.
  // 2026-12-08: the engine's breaks (5-11 / 12-23 / 24-69 / 70-149 / 150-299 / 300+).
  // The 500 stop is gone: nothing gets cheaper past 300.
  // 2026-12-09: 6-11 / 12-23 / 24-49 / 50-99 / 100-149 / 150-199 / 200+.
  // 2026-12-14: 1 and 2 are the singles rungs (2 shows the 2-5 price).
  const QTY_TIERS = [1, 6, 12, 24, 50, 100];   // owner, 2026-12-14: 24 added back (a real price break); Custom covers the rest
  let _qtyDebounce = null;

  // Retained as a no-op: the slider is gone, but a browser holding a cached
  // catalog.html from before this deploy would still have the inline
  // oninput handler and would throw on first drag.
  function onQtySliderChanged() { /* slider removed 2026-08-01 */ }
  /** The order minimum, from the one place that owns it. */
  // The printed minimum per product (2026-12-07; components.js owns it).
  // Named for its old job so every caller keeps working.
  function catMinOrder() {
    return (typeof window !== 'undefined' && typeof window.SP_MIN_PRINTED === 'number'
            && window.SP_MIN_PRINTED > 0) ? window.SP_MIN_PRINTED : 6;
  }
  function catMinEmb() {
    return (typeof window !== 'undefined' && typeof window.SP_MIN_EMBROIDERED === 'number'
            && window.SP_MIN_EMBROIDERED > 0) ? window.SP_MIN_EMBROIDERED : 12;
  }

  function onQtyInputChanged(val) {
    const n = parseInt(val, 10);
    if (!Number.isFinite(n) || n < 1) return;
    // 2026-12-07: the minimum is per PRODUCT again (5 printed, 10
    // embroidered) and one piece is a Sample. A typed 1 stays 1 and reads as
    // Sample; 2 to 4 go up to the printed minimum. Embroidered cards tag
    // their own minimum (priceLockup), since this one box serves every card.
    setQty(spUnderMinOk(n) ? n : ((n <= 1 && spSamplesOnNow()) ? 1 : Math.min(10000, Math.max(catMinOrder(), n))));
  }
  function setQty(n, opts) {
    // Nothing under the minimum unless singles (1-5) or samples (1) are on.
    if (n < catMinOrder() && !spUnderMinOk(n) && !(typeof spSinglesNow === 'function' && n <= 5 && !window.__spRegistrySeen)) n = catMinOrder();
    state.qty = n;
    const singlesMode = n <= 5 && !!spSinglesNow();
    try { const _bar = document.getElementById('qtyPricingBar'); if (_bar) _bar.classList.toggle('sp-singles-on', singlesMode); } catch (_) {}
    const few = n === 1 && !singlesMode;   // the Sample rung (2026-12-07)

    // Ladder: mark the active tier. A custom number that isn't a tier lands
    // on the tier it actually prices at (largest tier <= n), which is the
    // same rule hitToProduct() uses to resolve the price - so the highlight
    // can never disagree with the number on the card.
    // A button lights up only for its own number, and 100+ for 100 and up.
    // Anything else (2-5, 30, 75...) is in the Custom box and no button lights.
    const active = n >= 100 ? 100 : (QTY_TIERS.indexOf(n) >= 0 ? n : -1);
    document.querySelectorAll('.qty-tier').forEach(b => {
      b.setAttribute('aria-pressed', String(parseInt(b.dataset.qty, 10) === active));
    });

    // The note is the only thing that changes voice between the two regimes.
    // Below 5 the useful facts are that the price is flat and there's no
    // minimum; above it, that the price shown is per unit.
    const note = document.getElementById('qtyNote');
    if (note) {
      const _t = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function () { return ''; };
      note.setAttribute('data-i18n', few ? 'cat.qty.note.sample' : 'cat.qty.note.bulk');
      // Through the translator, not a literal: this wrote "5-piece minimum"
      // straight into the node and applyLang() only runs on a language
      // switch, so the per-item wording survived the per-order rewrite.
      note.innerHTML = few
          ? (_t('cat.qty.note.sample') || 'Sample: one decorated piece, no price shown')
          : (_t('cat.qty.note.bulk') || 'Per-unit price \u00b7 1 print side');
    }

    const input = document.getElementById('qtyInput');
    if (input && document.activeElement !== input) input.value = n;

    // Reflect in URL so deep links carry the qty
    const url = new URL(location.href);
    if (n === 50) url.searchParams.delete('qty'); else url.searchParams.set('qty', String(n));
    history.replaceState(null, '', url.toString());

    document.querySelectorAll('.card .price').forEach(p => p.style.opacity = '.4');
    if (_qtyDebounce) clearTimeout(_qtyDebounce);
    // The boot call just paints the slider at its starting value; it is not a
    // customer changing the quantity, and the refetch it used to schedule
    // landed in resetAndFetch() and threw away the page a ?page=3 link had
    // asked for -- then rewrote the URL so the evidence was gone too.
    if (opts && opts.silent) return;
    _qtyDebounce = setTimeout(() => resetAndFetch(), 100);
  }

  // Garment types we surface in the filter panel + chips, with friendly labels
  // matching the seed in pricing_configs. Keep in sync if a new garment_type
  // ever ships in the CRM.
  // 2026-06-10: switched from the old garment_type buckets to the corrected
  // `category` taxonomy (catalog re-tag). The sidebar now reads p.category and
  // the chips send ?type=<category> (the API maps it to category_effective).
  const GARMENT_TYPES = [
    ['tshirt','T-shirts'], ['longsleeve','Long sleeves'], ['tank','Tank tops'],
    ['performance_shirt','Performance / tech'], ['polo','Polos'], ['woven_shirt','Button-up shirts'],
    ['hoodie','Hoodies'], ['crewneck','Crewnecks'], ['quarter_zip','Quarter-zips'],
    ['sweater','Sweaters'], ['cardigan','Cardigans'], ['jacket','Jackets & outerwear'],
    ['vest','Vests'], ['joggers','Joggers'], ['sweatpants','Sweatpants'],
    ['shorts','Shorts'], ['pants','Pants'], ['leggings','Leggings'],
    ['jersey','Sports jerseys'], ['coverall','Coveralls'], ['scrubs','Scrubs'],
    ['bodysuit','Bodysuits / onesies'], ['bib','Baby bibs'],
    ['apron','Aprons'], ['hat','Hats / caps'], ['beanie','Beanies / toques'],
    ['visor','Visors'], ['bag','Bags / backpacks'], ['scarf','Scarves'],
    ['gloves','Gloves'], ['socks','Socks'], ['headband','Headbands'],
    ['blanket','Blankets'], ['towel','Towels'], ['other','Other'],
  ];

  // Catalog API endpoint — singhsprint-crm Vercel project
  const CATALOG_API = 'https://singhsprint-crm.vercel.app/api/catalog';
  const IMAGE_PROXY = 'https://singhsprint-crm.vercel.app/api/image-proxy';

  // S&S Activewear started 403'ing direct hotlinks from external pages, so
  // every supplier image is routed through our /api/image-proxy endpoint
  // (server-side fetch with auth + 24h edge cache). Local /images/* URLs and
  // anything already on singhsprint.com is passed through untouched.
  // Both S&S and Blanks.ca started 403'ing direct hotlinks from external
  // referrers, so every supplier image gets routed through our
  // /api/image-proxy (server-side fetch with auth + 24h edge cache).
  // Local /images/* paths and anything already on singhsprint.com get
  // passed through untouched.
  const PROXIED_HOSTS = ['ssactivewear.com', 'blanks.ca', 'sanmarcanada.com'];
  // Optional `w` asks the proxy to downscale + re-encode to WebP (clamped
  // 32–2000 server-side, 30-day edge cache per width). Thumbnails/swatches
  // pass a width so the grid stops pulling full-res 200–300KB supplier
  // photos; omit `w` where full resolution matters.
  function imgUrl(raw, w) {
    if (!raw) return '/images/product-tshirt-white.jpg';
    if (raw.startsWith('/') || raw.indexOf('singhsprint.com') >= 0) return raw;
    if (PROXIED_HOSTS.some(h => raw.indexOf(h) >= 0)) {
      return IMAGE_PROXY + '?url=' + encodeURIComponent(raw) + (w ? '&w=' + w : '');
    }
    if (/^https:\/\/cdn\.shopify\.com\//.test(raw)) return shopifySized(raw, w || 1600);
    return raw;
  }
  // Jerico's photos are Shopify CDN originals: 2000x2500 to 4000x5000, 0.8-1.5 MB
  // each. Measured 2026-11-11 on /catalog?canadian=1: 162 images, 56 MB, for a
  // grid that shows them ~270px wide. Shopify's CDN resizes on request
  // (?width=N; 800 KB -> 21 KB at 400px, WebP when the browser accepts it), so
  // ask it for the size the page draws instead of the original.
  function shopifySized(raw, w) {
    const base = raw.replace(/([?&])width=\d+&?/, '$1').replace(/[?&]$/, '');
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'width=' + w;
  }

  function getQueryParam(name) {
    const m = new URLSearchParams(location.search).get(name);
    return m || null;
  }

  // =========================================================================
  // Fetch
  // =========================================================================
  async function fetchPage() {
    if (state.loading || state.done) return;
    state.loading = true;
    document.getElementById('catLoading').style.display = state.products.length ? 'block' : 'none';

    // POPULAR PATH. One call, 25 products, already in order. Deliberately not
    // routed through Algolia: order history is not in the index, and putting
    // it there would mean the page could only be as fresh as the last reindex.
    if (POPULAR) {
      try {
        const r  = await fetch(CATALOG_API + '?popular=1&limit=25&qty=' + encodeURIComponent(state.qty));
        const j  = await r.json();
        state.products    = Array.isArray(j.products) ? j.products : [];
        state.serverPaged = true;   // the server decided the order and the length
        state.totalPages  = 1;
        state.pageIndex   = 0;
        state.done        = true;
        render();
      } catch (e) {
        console.error('popular fetch failed:', e);
        state.products = [];
        render();
      } finally {
        state.loading = false;
        document.getElementById('catLoading').style.display = 'none';
      }
      return;
    }

    // SINGLES PATH (owner, 2026-12-14): at 1-5 pieces the catalogue shows
    // only the singles blanks, in the OS's order. Filters do not apply.
    const _sg = state.qty <= 5 ? spSinglesNow() : null;
    if (_sg && Array.isArray(_sg.products) && _sg.products.length) {
      try {
        const got = await Promise.all(_sg.products.map(function (sp) {
          return fetch(CATALOG_API + '?product_id=' + encodeURIComponent(sp.product_id) + '&limit=1&qty=' + encodeURIComponent(state.qty))
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (j) { return (j && j.products && j.products[0]) || null; })
            .catch(function () { return null; });
        }));
        // Search and the type chips still work at 1-5: they narrow these
        // blanks. When nothing under 6 matches, show what was asked for at
        // the minimum instead of five unrelated blanks.
        var _list = got.filter(Boolean);
        var _f = state.filters || {};
        var _q = String(_f.q || '').trim().toLowerCase();
        var _narrow = !!(_q || _f.type || (_f.brand && _f.brand.length));
        if (_narrow) {
          var _hit = _list.filter(function (p) {
            var hay = [p.brand, p.style_number, p.name, p.garment_type, p.category_effective, p.category].join(' ').toLowerCase();
            if (_q && !_q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return false;
            if (_f.type && String(p.category_effective || p.category || p.garment_type || '').toLowerCase() !== String(_f.type).toLowerCase() && String(p.garment_type || '').toLowerCase() !== String(_f.type).toLowerCase()) return false;
            if (_f.brand && _f.brand.length && _f.brand.map(function (b) { return String(b).toLowerCase(); }).indexOf(String(p.brand || '').toLowerCase()) < 0) return false;
            return true;
          });
          if (!_hit.length) {
            state.loading = false;
            setQty(catMinOrder());   // refetches through the normal path
            return;
          }
          _list = _hit;
        }
        state.products      = _list;
        state.serverPaged   = true;
        state.totalPages    = 1;
        state.pageIndex     = 0;
        state.done          = true;
        state._algoliaFacets = null;
        state._algoliaTotal  = state.products.length;
        render();
      } catch (e) {
        console.error('singles fetch failed:', e);
        state.products = [];
        render();
      } finally {
        state.loading = false;
        document.getElementById('catLoading').style.display = 'none';
        if (state._again) { state._again = false; resetAndFetch(); }
      }
      return;
    }

    // ----------------------------------------------------------------------
    // ALGOLIA PATH — when /catalog-algolia.js has loaded with valid config,
    // route through Algolia's hosted index. Each request pulls 30 hits
    // server-side-filtered, so the browser never holds more than a couple
    // hundred products in memory even on the deepest scroll. The scroll
    // handler at the bottom of this file already calls fetchPage() on
    // approach to the bottom, which acts as natural infinite-scroll.
    // ----------------------------------------------------------------------
    if (window.SPCatalog) {
      try {
        const r = await window.SPCatalog.search({
          type:           state.filters.type,
          brands:         state.filters.brand,
          canadian:       state.filters.canadian,
          csa:            state.filters.csa,
          inStockOnly:    state.filters.inStockOnly,
          q:              state.filters.q,
          // "Search instead for <what I typed>" turns the word reader off
          // for that exact query (see spRenderDidYouMean).
          _asTyped:       !!state.filters.q && state._asTypedQ === state.filters.q,
          // New derived facet filters.
          colorFamilies:  state.filters.colorFamilies,
          genders:        state.filters.genders,
          fabricFamilies: state.filters.fabricFamilies,
          weightClasses:  state.filters.weightClasses,
          sizes:          state.filters.sizes,
          priceMin:       state.filters.priceMin,
          priceMax:       state.filters.priceMax,
          page:           state.pageIndex,
          hitsPerPage:    PER_PAGE,
          qty:            state.qty,    // bridge resolves prices_by_qty[qty]
        });
        const fresh = r.products || [];
        // REPLACE. Appending is what made this infinite: every fetch grew the
        // list and the grid never shrank.
        state.products   = fresh;
        state.serverPaged = true;
        state.totalPages = Math.max(1, r.totalPages || 1);
        state.done       = true;
        state._algoliaFacets = r.facets;
        state._algoliaTotal  = r.total;
        state._corrected     = r.corrected || null;
        render();
        // The panel's lists and counts come from this response: redraw it if
        // it is open, keeping its scroll position and the brand search box.
        try {
          var _fp = document.getElementById('filterPanel'), _fb = document.getElementById('filterBody');
          if (_fp && _fb && _fp.classList.contains('open')) {
            var _top = _fb.scrollTop, _bs = document.getElementById('brandSearch'), _q = _bs ? _bs.value : '',
                _bl = document.getElementById('brandList'), _blTop = _bl ? _bl.scrollTop : 0, _had = document.activeElement === _bs;
            renderFilterPanel();
            _fb.scrollTop = _top;
            var _bs2 = document.getElementById('brandSearch'), _bl2 = document.getElementById('brandList');
            if (_bs2 && _q) { _bs2.value = _q; if (window.filterBrandList) window.filterBrandList(_q); }
            if (_bl2) _bl2.scrollTop = _blTop;
            if (_had && _bs2) _bs2.focus();
          }
        } catch (e) {}
      } catch (e) {
        console.error('Algolia search failed; falling back to empty state:', e);
        state.products = [];
        render();
      } finally {
        state.loading = false;
        document.getElementById('catLoading').style.display = 'none';
        if (state._again) { state._again = false; resetAndFetch(); }
      }
      return;
    }

    // ----------------------------------------------------------------------
    // LEGACY PATH — direct /api/catalog two-phase fetch. Kept as a fallback
    // when /catalog-algolia.js fails to load or window.SP_ALGOLIA_CONFIG is
    // intentionally cleared.
    //   phase 1 — limit=120 (~520 KB) renders the first ~5 rows quickly
    //   phase 2 — fires in the background after first paint completes,
    //             pulls the full set (limit=20000, paginated server-side) and appends.
    // ----------------------------------------------------------------------
    const params = new URLSearchParams();
    if (state.filters.type)        params.set('type', state.filters.type);
    if (state.filters.q)           params.set('q', state.filters.q);
    if (state.filters.canadian)    params.set('canadian', '1');
    if (state.filters.csa)         params.set('csa', '1');
    state.filters.brand.forEach(b => params.append('brand', b));
    const FIRST_PAGE = 120;
    params.set('limit', String(FIRST_PAGE));
    // Drive the "From $X" cards by the customer-chosen qty (default 50).
    if (state.qty && state.qty !== 50) params.set('qty', String(state.qty));

    try {
      // Prefer the early-fired fetch kicked off from <head>. Only valid
      // on the very first paint (state.page===0). Saves ~150-300 ms vs
      // starting the fetch after the main script parses.
      let data;
      if (state.pageIndex === 0 && window.__SP_EARLY_CATALOG__) {
        data = await window.__SP_EARLY_CATALOG__;
        window.__SP_EARLY_CATALOG__ = null;
      }
      if (!data) {
        const res = await fetch(`${CATALOG_API}?${params.toString()}`);
        if (!res.ok) throw new Error(res.status);
        data = await res.json();
      }
      const fresh = data.products || [];
      state.products = fresh;
      // If we got the full set in one shot (filtered view smaller than
      // the page), mark done. Otherwise schedule the backfill.
      state.done = fresh.length < FIRST_PAGE;
      render();

      // Phase 2: backfill the rest in the background. Only when there's
      // likely more (we hit the page limit). Doesn't block first paint —
      // schedule via requestIdleCallback when available, setTimeout
      // otherwise.
      if (!state.done) {
        const bgToken = (state._bgFetchToken = (state._bgFetchToken || 0) + 1);
        const runBackfill = () => {
          const p2 = new URLSearchParams(params);
          p2.set('limit', '20000');
          fetch(`${CATALOG_API}?${p2.toString()}`)
            .then(r => r.ok ? r.json() : null)
            .then(d2 => {
              // Discard if a newer fetch has started since (filter change).
              if (state._bgFetchToken !== bgToken) return;
              const all = (d2 && d2.products) || [];
              if (all.length > state.products.length) {
                state.products = all;
                state.done = true;
                render();
              }
            })
            .catch(() => { /* best-effort */ });
        };
        if (typeof requestIdleCallback === 'function') {
          requestIdleCallback(runBackfill, { timeout: 2000 });
        } else {
          setTimeout(runBackfill, 800);
        }
      }
    } catch (e) {
      // Empty-state fallback — until the S&S sync runs, render a curated mock so
      // the page isn't broken in front of customers.
      if (state.products.length === 0) {
        state.products = mockProducts();
        state.done = true;
        render();
      }
      console.warn('catalog fetch failed:', e);
    } finally {
      state.loading = false;
      document.getElementById('catLoading').style.display = 'none';
    }
  }

  // =========================================================================
  // Render
  // =========================================================================
  // Number of cards to inject synchronously on first paint. Above the
  // fold + a little buffer so the user sees a full grid immediately
  // instead of skeletons → flash → real cards. Remainder is rendered
  // in idle chunks below (requestIdleCallback) so the main thread isn't
  // pegged for 200 ms while 200 cards build their swatch grids.
  // 25 products a page, pages you click through. Was infinite scroll:
  // 30 hits appended on approach to the bottom, forever.
  const PER_PAGE       = 25;
  const INITIAL_RENDER = 24;
  const CHUNK_SIZE     = 12;

  // Emit an ItemList of Product JSON-LD entries for the currently visible
  // catalog. Google indexes JS-injected JSON-LD reliably and this is the
  // cheapest way to surface 1,100 individual blanks as searchable Product
  // entities without spinning up a separate URL per SKU. Re-injected on
  // every render so filter/sort changes refresh the structured data too.
  function emitCatalogJsonLd(visible) {
    try {
      var prev = document.getElementById('catalog-itemlist-jsonld');
      if (prev) prev.remove();
      if (!Array.isArray(visible) || visible.length === 0) return;
      // Cap the entity count so the page doesn't bloat for huge result sets.
      // Google only really uses the first ~100 anyway.
      var slice = visible.slice(0, 100);
      var BASE = 'https://www.singhsprint.com';
      // Brand-level enrichment reused across every emitted Product entity so
      // Google's "Product snippet" + "Merchant listing" rich-results validate.
      // Mirrors the values in scripts/generate-product-pages.mjs — edit both.
      var SHIPPING_DETAILS = {
        '@type': 'OfferShippingDetails',
        'shippingRate':        { '@type': 'MonetaryAmount',  'value': '0', 'currency': 'CAD' },
        'shippingDestination': { '@type': 'DefinedRegion',   'addressCountry': 'CA' },
        'deliveryTime': {
          '@type': 'ShippingDeliveryTime',
          'handlingTime': { '@type': 'QuantitativeValue', 'minValue': 7, 'maxValue': 10, 'unitCode': 'DAY' },
          'transitTime':  { '@type': 'QuantitativeValue', 'minValue': 1, 'maxValue': 5,  'unitCode': 'DAY' }
        }
      };
      var RETURN_POLICY = {
        '@type': 'MerchantReturnPolicy',
        'applicableCountry':    'CA',
        'returnPolicyCategory': 'https://schema.org/MerchantReturnFiniteReturnWindow',
        'merchantReturnDays':   14,
        'returnMethod':         'https://schema.org/ReturnByMail',
        'returnFees':           'https://schema.org/FreeReturn'
      };
      // No aggregateRating / review here (2026-10-30). This stamped a 5.0
      // from 23 reviews -- a number the shop never had, the real one is 4.7
      // from 37 on Google -- onto every product in the list, and Google's
      // review-snippet rules forbid ratings that are not about the item or
      // that come from another site. scripts/check-url-canonical.mjs fails if
      // an AggregateRating comes back.

      var list = slice.map(function(p, i) {
        var heroColor = (p.colors || [])[0] || {};
        var heroImg = imgUrl(heroColor.mockup_front_url || p.hero_image_url || '');
        var prod = {
          '@type': 'Product',
          'name': ((p.brand || '') + ' ' + (p.style_number || '') + ' - ' + (p.name || '')).replace(/\s+/g, ' ').trim(),
          'brand': { '@type': 'Brand', 'name': p.brand || '' },
          'sku': p.style_number || p.product_id,
          'mpn': p.style_number || undefined,
          'image': heroImg ? [heroImg] : undefined,
          'description': (p.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500) || ((p.brand || '') + ' ' + (p.name || '') + ' decorated by Singhs Print Montreal - DTG, DTF, embroidery or screen.'),
          'category': p.garment_type || 'Custom Apparel',
          'url': BASE + '/catalog?product=' + encodeURIComponent(p.product_id || ''),
          'offers': (typeof p.price_from === 'number' && p.price_from > 0) ? {
            '@type': 'Offer',
            'priceCurrency': 'CAD',
            'price': p.price_from.toFixed(2),
            'availability': (p.in_stock === false) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
            'priceValidUntil': new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            'seller': { '@id': BASE + '/#business' },
            'url': BASE + '/catalog?product=' + encodeURIComponent(p.product_id || ''),
            'shippingDetails':         SHIPPING_DETAILS,
            'hasMerchantReturnPolicy': RETURN_POLICY
          } : undefined
        };
        // Strip undefined keys so the JSON stays clean.
        Object.keys(prod).forEach(function(k){ if (prod[k] === undefined) delete prod[k]; });
        return { '@type': 'ListItem', 'position': i + 1, 'item': prod };
      });
      var payload = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        '@id': BASE + '/catalog.html#itemlist',
        'name': 'Singhs Print blank apparel catalog',
        'itemListOrder': 'https://schema.org/ItemListOrderAscending',
        'numberOfItems': slice.length,
        'itemListElement': list
      };
      var s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = 'catalog-itemlist-jsonld';
      s.textContent = JSON.stringify(payload);
      document.head.appendChild(s);
    } catch (e) { /* never break the page over a schema emit */ }
  }

  function render() {
    const grid  = document.getElementById('catGrid');
    const empty = document.getElementById('catEmpty');

    // Chip strip always re-renders so toggle state reflects current
    // filters even when the result set is empty. Previously this lived
    // below the early-return for empty.products, which left the
    // Canadian-made / Hi-Vis-CSA / brand chips visually stuck on
    // their previous state when a filter narrowed to zero hits.
    renderChips();
    document.getElementById('resultCount').textContent = (state._algoliaTotal != null
      ? state._algoliaTotal
      : state.products.length).toLocaleString();
    spRenderDidYouMean();

    // Every render supersedes the one before it. The token is read by the
    // chunked tail below, which is the only asynchronous part of drawing.
    const gen = (state._renderGen = (state._renderGen || 0) + 1);

    if (state.products.length === 0) {
      reconcileGrid(grid, [], renderOpts(gen));
      empty.style.display = 'block';
      spRenderNeedForm(empty);
      return;
    }
    empty.style.display = 'none';

    let visible = state.filters.inStockOnly
      ? state.products.filter(p => p.in_stock !== false)
      : state.products.slice();
    // POPULAR arrives already ordered by how many orders each blank appears
    // in, and that order IS the page. Running the default sort over it put
    // the curated picks back on top and quietly turned the most-ordered page
    // into a second copy of the catalog's first page.
    // The default sort on the Algolia path is ALREADY the page's order: the
    // index ranks picks, then stock, then cotton-faced blanks (customRanking).
    // Re-sorting those 30 hits here used the fallback keys instead -- S&S
    // first, then colour count -- because Algolia hits carry no pick_rank or
    // cotton_rank, so page one came out reshuffled (measured 2026-11-06:
    // Gildan 2000 at #4, CVC 6210 above the ATC ring-spun picks). Explicit
    // sorts (price, name, brand) still run.
    const serverOrdered = state.serverPaged && (state.sort || 'bestseller') === 'bestseller';
    if (!POPULAR && !serverOrdered) visible = sortProducts(visible, state.sort);

    // The Algolia path already asked for exactly this page. The API fallback
    // holds the whole filtered set in memory, so it is sliced here. Both end
    // up drawing at most PER_PAGE cards.
    if (!state.serverPaged) {
      state.totalPages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
      if (state.pageIndex > state.totalPages - 1) state.pageIndex = state.totalPages - 1;
      visible = visible.slice(state.pageIndex * PER_PAGE, state.pageIndex * PER_PAGE + PER_PAGE);
    }

    emitCatalogJsonLd(visible);
    reconcileGrid(grid, visible, renderOpts(gen));
    renderPager();
  }

  /** The DOM-shaped half of a render, kept separate so reconcileGrid below
   *  stays free of this file's closures and can be exercised by
   *  scripts/check-catalog-reconcile.mjs against a fake grid. */
  function renderOpts(gen) {
    const ric = window.requestIdleCallback || function (cb) { return setTimeout(cb, 16); };
    return {
      keyOf:        function (node) { return node.getAttribute('data-product-id'); },
      isCard:       function (node) { return node.nodeType === 1 && node.hasAttribute && node.hasAttribute('data-product-id'); },
      keyOfProduct: function (p) { return p.product_id; },
      mountedCards: function (grid) { return Array.prototype.slice.call(grid.querySelectorAll('[data-product-id]')); },
      makeCard:     function (p, i) { return productCard(p, { eager: i < 6 }); },
      updateCard:   function (node, p) { repriceCard(node, p, state.qty, catMinOrder(), catMinEmb(), spSinglesNow()); },
      makeTailCard: function () { return byoCard(); },
      isTailCard:   function (node) { return node.classList && node.classList.contains('card-byo'); },
      initialCount: INITIAL_RENDER,
      chunkSize:    CHUNK_SIZE,
      schedule:     ric,
      isCurrent:    function () { return state._renderGen === gen; },
      onSettled:    function () {
        if (typeof SP_LANG !== 'undefined' && SP_LANG.applyLang) SP_LANG.applyLang();
        maybeTranslateCatalog();
      },
    };
  }

  // ===== SP_RECONCILE_START =========================================
  /**
   * Draw `visible` into `grid` by MOVING what is already there, never by
   * clearing it.
   *
   * ---------------------------------------------------------------------
   * WHY THIS IS NOT `grid.innerHTML = ''`
   * ---------------------------------------------------------------------
   * It used to be. Infinite scroll appends a page and then re-renders, and a
   * re-render that starts by emptying the grid destroys every card on the
   * page in order to add thirty. Measured on the live catalogue, at the
   * moment the 5th page landed:
   *
   *     cards removed      61
   *     document height    14,284px  ->  6,319px
   *     scroll position    13,506    ->  5,541   (the new maximum)
   *
   * The document lost 7,965px in one frame, so the browser clamped the
   * scroll to the new bottom and the customer was thrown into the footer.
   * The chunked re-append then grew the page back underneath them and left
   * them stranded mid-list, looking at products they had already scrolled
   * past. That bounce is the whole bug, and it is not a scrolling bug — the
   * fetching was always correct.
   *
   * Two more symptoms had the same root. lazyRenderRemainder() held its own
   * `rest` array and `i`, and nothing cancelled it, so a page arriving
   * mid-pump left two pumps appending into one grid: 152 cards, 120 unique,
   * thirty products drawn twice in a contiguous run starting at exactly
   * INITIAL_RENDER. And scrolling fast enough could strand the grid at 24
   * cards, header still reading "4,287 products", "Loading more..." showing
   * forever, with no "bring your own" card because that only ever appended
   * when a pump ran to completion.
   *
   * ---------------------------------------------------------------------
   * WHAT IT DOES INSTEAD
   * ---------------------------------------------------------------------
   * A keyed reconcile, the same shape a virtual DOM uses. Walk `visible` in
   * order against the nodes already mounted:
   *
   *   - already mounted and already in the right place -> touch nothing
   *   - already mounted, wrong place                   -> move it
   *   - not mounted                                    -> build it
   *
   * An append is therefore the cheap case by construction: the first N nodes
   * are already where they belong, so the loop walks past them without a
   * single DOM write, and only the new cards are inserted. Nothing is
   * removed, so the document can only grow, so the scroll cannot be clamped.
   * A sort change still works — those nodes move rather than being rebuilt —
   * and that is why this is a reconcile and not an `appendOnly()` special
   * case that would be wrong the moment the ordering changed.
   *
   * Cards that have left the result set are detached at the END OF THE
   * SYNCHRONOUS PASS, not when the chunked tail finishes. A filter that
   * narrows the list has to look narrowed immediately; waiting would leave
   * stale products on screen for as long as the tail takes.
   *
   * Only the creation of cards beyond `initialCount` is deferred, and every
   * deferred chunk re-checks `isCurrent()` first. A superseded render stops
   * writing on its next tick, which is what makes the duplicates impossible
   * rather than merely unlikely.
   *
   * Everything it needs from the page arrives through `opts`, so
   * scripts/check-catalog-reconcile.mjs can run it against a fake grid and
   * assert the properties above numerically.
   */
  function reconcileGrid(grid, visible, opts) {
    var keyOf        = opts.keyOf;
    var keyOfProduct = opts.keyOfProduct;
    var initialCount = opts.initialCount;
    var chunkSize    = opts.chunkSize;

    // The grid does not start empty. catalog.html ships twelve `.skel`
    // placeholder cards and the inline <script> that built them, so the page
    // has something to show for the ~1.4s the catalogue API takes -- and its
    // comment says "JS replaces these the moment products arrive", which was
    // only ever true because innerHTML = '' swept them away as a side effect.
    // A reconciler has to do it on purpose. Skipping this shipped twelve grey
    // placeholders parked after the last product, forever.
    //
    // Whitespace text nodes go too: `cursor` is compared by identity against
    // the node we expect next, and a text node sitting between two cards
    // never matches, so every card would be re-inserted rather than walked
    // past -- the churn this function exists to avoid.
    for (var scan = grid.firstChild, nextScan; scan; scan = nextScan) {
      nextScan = scan.nextSibling;
      if (!opts.isCard(scan) && !opts.isTailCard(scan)) scan.remove();
    }

    // Everything currently drawn, by key. Entries are deleted as they are
    // claimed, so what remains at the end of the sync pass is "mounted but
    // not asked for".
    var mounted = new Map();
    var cards = opts.mountedCards(grid);
    for (var m = 0; m < cards.length; m++) mounted.set(keyOf(cards[m]), cards[m]);

    var wanted = new Set();
    for (var w = 0; w < visible.length; w++) wanted.add(keyOfProduct(visible[w]));

    // The cursor is the node we expect to find next. When the DOM already
    // agrees with `visible` it simply walks forward and no write happens.
    var cursor = grid.firstChild;

    function place(product, index) {
      var key  = keyOfProduct(product);
      var node = mounted.get(key);
      if (node) {
        mounted.delete(key);
        // A reused node carries whatever it was built with. Anything that can
        // change WITHOUT changing the product id — the catalogue quantity is
        // the one that bit us — leaves it stale, so every reuse is refreshed.
        // Called unconditionally, not `if (opts.updateCard)`: reusing a node
        // and not refreshing it is not a mode this function offers.
        opts.updateCard(node, product, index);
      } else {
        node = opts.makeCard(product, index);
      }
      if (node === cursor) cursor = cursor.nextSibling;
      else grid.insertBefore(node, cursor);
    }

    // ---- Synchronous pass -------------------------------------------------
    // Reusing a node is free, so an append walks the whole existing grid here
    // and only `initialCount` NEW cards are built before yielding.
    //
    // Two rules decide when to stop. The budget counts only cards that must
    // be BUILT, because moving one that already exists is nearly free and
    // charging it would make a 600-card grid defer 570 reused nodes on every
    // append. And the pass refuses to yield with less than a chunk left:
    // scheduling an idle callback to build six cards costs more than the six
    // cards, and it leaves an asynchronous pump in flight for a race to land
    // in. So appending one 30-product page always finishes synchronously,
    // and only a genuinely large first paint is deferred.
    var i = 0, built = 0;
    for (; i < visible.length; i++) {
      var isNew = !mounted.has(keyOfProduct(visible[i]));
      if (isNew && built >= initialCount && (visible.length - i) > chunkSize) break;
      if (isNew) built++;
      place(visible[i], i);
    }

    // Detach what the result set no longer contains — now, not at settle.
    // Nodes still needed by the deferred tail are in `wanted` and survive.
    mounted.forEach(function (node, key) {
      if (!wanted.has(key)) { node.remove(); mounted.delete(key); }
    });

    if (i >= visible.length) { settle(); return; }

    // ---- Deferred tail ----------------------------------------------------
    (function pump() {
      opts.schedule(function () {
        if (!opts.isCurrent()) return;   // a newer render owns the grid now
        var end = Math.min(i + chunkSize, visible.length);
        for (; i < end; i++) place(visible[i], i);
        if (i < visible.length) pump();
        else settle();
      });
    })();

    function settle() {
      // No generation check here, deliberately. settle() is reachable two
      // ways: synchronously, when the whole list fit in the sync pass and the
      // render is current by construction; or from the last chunk, which
      // already returned early if it was superseded. A guard was written here
      // and then removed when no mutation of it could be made to fail — an
      // unreachable guard reads like protection and is not.
      //
      // The "bring your own blank" card is a permanent fixture that must end
      // up last. Move the existing one rather than rebuilding it, so it does
      // not flicker on every append.
      var tail = null;
      for (var c = grid.firstChild; c; c = c.nextSibling) {
        if (opts.isTailCard(c)) { tail = c; break; }
      }
      if (visible.length === 0) { if (tail) tail.remove(); }
      else grid.appendChild(tail || opts.makeTailCard());
      if (opts.onSettled) opts.onSettled();
    }
  }
  // ===== SP_RECONCILE_END ===========================================

  // ===== AI translate overlay for dynamic catalog content =====
  // Translates product names + color names on cards (and inside the
  // detail modal) when SP_LANG is 'fr'. Static UI strings still go
  // through lang.js. We use data-orig-en attributes so flipping back
  // to EN is instant — no network.
  function isAITranslateActive() {
    return typeof SP_LANG !== 'undefined' && SP_LANG.getLang && SP_LANG.getLang() === 'fr';
  }
  function maybeTranslateCatalog() {
    var grid = document.getElementById('catGrid');
    var badge = document.getElementById('aiTransBadge');
    if (!window.AITranslate || !grid) return;
    if (!isAITranslateActive()) {
      window.AITranslate.restoreContainer(grid);
      if (badge) badge.style.display = 'none';
      return;
    }
    // The notice is built here, only when French is active. It used to sit in
    // catalog.html (hidden), which put a French sentence about machine
    // translation in the English page's source for every crawler to read.
    if (!badge) {
      var heroMeta = document.querySelector('.meta');
      if (heroMeta && heroMeta.parentNode) {
        badge = document.createElement('div');
        badge.id = 'aiTransBadge';
        badge.style.cssText = 'margin-top:12px;padding:8px 12px;background:#fef9c3;border:1px solid #f7d77a;border-radius:10px;font-size:.78rem;color:#5b4500;max-width:fit-content;line-height:1.4';
        var strong = document.createElement('strong');
        strong.textContent = '🌐 Traduction automatique active';
        badge.appendChild(strong);
        badge.appendChild(document.createTextNode(' - les noms de produits et couleurs sont traduits automatiquement depuis l\'anglais. Le reste du site est en français professionnel.'));
        heroMeta.parentNode.insertBefore(badge, heroMeta);
      }
    }
    if (badge) badge.style.display = 'block';
    // Translate product names + currently-selected color labels on each card.
    window.AITranslate.translateContainer(grid,
      ['.card .name', '.card .selected-color-name'], 'fr', 6);
  }
  function maybeTranslateDetailModal() {
    var modal = document.getElementById('detailModal');
    if (!window.AITranslate || !modal) return;
    if (!isAITranslateActive()) {
      window.AITranslate.restoreContainer(modal);
      return;
    }
    window.AITranslate.translateContainer(modal,
      ['#detailModalTitle', '.detail-modal__swatch-name',
       '#detailModalSelectedColor', '#detailModalSpecs li'],
      'fr', 6);
  }
  // Re-translate whenever the language toggles.
  document.addEventListener('sp-lang-change', function () {
    maybeTranslateCatalog();
    maybeTranslateDetailModal();
  });

  /**
   * Two prices, always.
   *
   * Baymard's listing-page research is blunt: 86% of sites show only a
   * multi-quantity price, and shoppers abandon rather than do the arithmetic.
   * So the selected tier is the headline and the single-item price sits under
   * it permanently - no mode, no hover, nothing hidden. Wherever the ladder is
   * set, someone ordering the minimum can always see what the minimum costs.
   *
   * Hierarchy is size + weight only, never colour: colour here would read as a
   * discount badge and cheapen the card.
   *
   * The sub-line is omitted rather than faked when the ladder is unavailable
   * (the legacy /api/catalog fallback doesn't carry prices_by_qty) or when it
   * would only repeat the headline.
   */
  // ===== SP_PRICE_LOCKUP_START ======================================
  // Garments decorated only by embroidery on this press (owner, 2026-10-17).
  // Same two words as quote.js's EMBROIDERY_ONLY_GARMENTS and the CRM's
  // registry; check-embroidery-minimum C1 holds the two pages together.
  var SP_EMBROIDERY_ONLY = { hat: 1, cap: 1 };   // quarter-zips can be printed again (2026-12-09)
  /**
   * The price on a catalogue card.
   *
   * -----------------------------------------------------------------------
   * WHY EVERY NUMBER HERE SAYS "FROM"
   * -----------------------------------------------------------------------
   * Colourways of one style are not the same price -- Q-Tees Q800 Black is
   * $17.95 at 50 while Natural is $16.95, because the blanks cost $3.48 and
   * $2.38 -- and 738 of 4,515 priced products (16.3%) have a spread like it.
   *
   * The card cannot know which one it is showing. /api/catalog prices each
   * colour ONLY on the single-product fetch; the LIST fetch that fills this
   * grid returns colors[].price_from = null for every colour and one
   * product-level number, which is the CHEAPEST colourway. The route's own
   * comment explains the reason -- pricing every colour of every product on
   * the list is ~46,000 engine calls -- and that is still true.
   *
   * So the card used to print the cheapest colour's price directly under the
   * name of whichever colour you had clicked. Pick Black, read $16.95, open
   * the card, and the modal -- which DOES fetch per-colour prices -- says
   * $17.95. Nothing was miscalculated; the card was answering a question it
   * had not been asked.
   *
   * "From" is what this number has always meant. sync-algolia.mjs says so at
   * the point it builds the field ("the 'From $X /unit' lockup customers see
   * at first paint") and lang.js has carried a translated `cat.card.from`
   * this whole time. The word was simply never rendered.
   *
   * It is applied unconditionally rather than only where colours differ,
   * because the list has no way to tell those cases apart -- and a floor
   * labelled as a floor is honest on a single-price product too, where it
   * merely happens to be the only price.
   *
   * `qty` is a parameter rather than a read of state.qty so
   * scripts/check-price-lockup.mjs can exercise every branch.
   */
  function priceLockup(p, qty, minOrder, minEmb, singles) {
    // SINGLES (owner, 2026-12-14): at 1 to max_qty pieces, a singles product
    // (Settings > Singles, registry.singles) shows its flat price, and every
    // other product says it starts at 6. `singles` arrives as an argument like
    // the minimums. Without it (singles off) the old rules below apply.
    if (singles && Array.isArray(singles.products) && qty >= 1 && qty <= (Number(singles.max_qty) || 5)) {
      let sp = null;
      for (let i = 0; i < singles.products.length; i++) {
        if (singles.products[i].product_id === String(p.product_id)) { sp = singles.products[i]; break; }
      }
      if (!sp) {
        return `<strong data-i18n="cat.card.from6">From 6 pieces</strong>` +
          `<span class="price-sub"><span data-i18n="cat.card.from6-sub">Opens at 6</span></span>`;
      }
      const each = Number(qty <= 1 ? sp.price_1 : sp.price_2_5);
      return (qty <= 1 ? `<span class="price-from" data-i18n="cat.card.from">From</span> ` : '') +
        `<strong>$${each.toFixed(2)}</strong><span data-i18n="cat.card.perunit">/unit</span>` +
        `<span class="price-sub"><span data-i18n="cat.card.single-sub">Front, back or both</span></span>`;
    }
    // ONE PIECE IS A SAMPLE (owner, 2026-12-07). It has no price anywhere on
    // the site, so the card shows none: not the qty-1 rung the index still
    // carries, not a "from". It is decided before anything else, a missing
    // price included, so no branch below can put a number beside it.
    if (qty === 1) {
      return `<strong data-i18n="cat.card.sample">Sample</strong>` +
        `<span class="price-sub"><span data-i18n="cat.card.sample-sub">One decorated piece \u00b7 no price shown</span></span>`;
    }
    if (!(typeof p.price_from === 'number' && p.price_from > 0)) {
      return `<strong data-i18n="cat.card.quote-on-request">Quote on request</strong>`;
    }
    // The minimums arrive as ARGUMENTS, not from window. This block is
    // extracted and eval'd on its own by check-price-lockup.mjs and
    // check-catalog-reprice.mjs, which forbid it reaching for state., window.
    // or document. The fallbacks are the shop's numbers: a value the caller
    // forgot to pass must not become zero and make every quantity look fine.
    //
    // Since 2026-12-07 the site sells at least 5 of a printed product and 10
    // of an embroidered one. A card asked about fewer is still LISTED (owner,
    // 2026-10-17: never make an item disappear at a quantity, tag it): it
    // shows the price at its minimum and says so.
    const embOnly = !!SP_EMBROIDERY_ONLY[String(p.garment_type || '').toLowerCase()]
      || !!SP_EMBROIDERY_ONLY[String(p.category_effective || p.category || '').toLowerCase()];   // quarter-zips index as 'crewneck'
    const floor = embOnly ? (minEmb || 12) : (minOrder || 6);
    // The server says so too: /api/catalog sets price_min_qty when the price
    // it returned is for a larger quantity than was asked. Either signal tags
    // the card.
    const serverMin = Number(p.price_min_qty) || 0;
    const short = qty < floor || serverMin > qty;
    const tagQty = Math.max(floor, serverMin > qty ? serverMin : 0);
    const from = `<span class="price-from" data-i18n="cat.card.from">From</span> `;

    // The price at the smallest quantity we sell of THIS product. Exact key
    // first, then the lowest rung at or above it, so this survives a minimum
    // that is not a tier boundary. Never a rung below it: the index still
    // carries a qty-1 rung (the engine prices 1-4 for hand quotes).
    const ladder = p.prices_by_qty || null;
    let single = null;
    if (ladder) {
      single = ladder[tagQty] != null ? ladder[tagQty] : ladder[String(tagQty)];
      if (!(typeof single === 'number' && single > 0)) {
        const rungs = Object.keys(ladder)
          .map(Number)
          .filter((k) => Number.isFinite(k) && k >= tagQty && ladder[k] > 0)
          .sort((a, b) => a - b);
        single = rungs.length ? ladder[rungs[0]] : null;
      }
    }

    const headline = (short && typeof single === 'number' && single > 0) ? single : p.price_from;
    const main = from + `<strong>$${headline.toFixed(2)}</strong>` +
      `<span data-i18n="cat.card.perunit">/unit</span>`;

    let sub;
    if (short) {
      sub = embOnly
        ? `<span class="price-tag price-tag--min">Minimum ${tagQty} \u00b7 <span data-i18n="cat.card.emb-word">embroidery</span></span>`
        : `<span class="price-tag price-tag--min">Minimum ${tagQty}</span>`;
    } else if (typeof single === 'number' && single > 0 && single !== p.price_from) {
      // This rung is the cheapest colourway's price, so it keeps "from".
      sub = `${tagQty} <span data-i18n="cat.card.justone-from">from</span> <b>$${single.toFixed(2)}</b>`;
    } else {
      sub = `<span data-i18n="cat.card.oneside">1-side print</span>`;
    }
    // Fabric Print is the card price on a cotton blank; Film Print, the
    // cheaper option, gets its own line at the SAME quantity as the headline
    // (the minimum's rung when the card is tagged short).
    let film = null;
    const filmLadder = p.film_prices_by_qty || null;
    if (short && filmLadder) {
      film = filmLadder[tagQty] != null ? filmLadder[tagQty] : filmLadder[String(tagQty)];
      if (!(typeof film === 'number' && film > 0)) {
        const rungs = Object.keys(filmLadder).map(Number)
          .filter((k) => Number.isFinite(k) && k >= tagQty && filmLadder[k] > 0)
          .sort((a, b) => a - b);
        film = rungs.length ? filmLadder[rungs[0]] : null;
      }
    } else if (!short) {
      film = p.film_price_from;
    }
    const filmLine = (typeof film === 'number' && film > 0 && film < headline)
      ? `<span class="price-sub price-sub--film"><span data-i18n="cat.card.filmfrom">Film Print</span> $${film.toFixed(2)}</span>`
      : '';
    return `${main}<span class="price-sub">${sub}</span>${filmLine}`;
  }

  /**
   * The whole contents of a card's `.price` cell.
   *
   * Extracted 2026-08-27 so there is ONE definition of that markup. It used
   * to be spelled out inline in productCard(), which was fine while the only
   * way a card could get a new price was to be rebuilt from scratch — and
   * stopped being fine the moment reconcileGrid started reusing nodes.
   */
  function priceCellHtml(p, qty, minOrder, minEmb, singles) {
    return priceLockup(p, qty, minOrder, minEmb, singles) +
      (p.weight_oz ? ' \u00b7 <span class="price-meta">' + p.weight_oz + ' oz</span>' : '');
  }

  /**
   * Bring an ALREADY MOUNTED card's price up to date.
   *
   * -----------------------------------------------------------------------
   * WHY THIS EXISTS
   * -----------------------------------------------------------------------
   * setQty() dims every `.price` to opacity .4 and refetches. The dimming is
   * undone by the card being REBUILT — which is what happened back when
   * render() was `grid.innerHTML = ''`. reconcileGrid reuses a node whenever
   * the product id is unchanged, and a quantity change never changes a
   * product id, so after the switch to reconcile every card in the grid kept
   * its old markup: the previous quantity's price, still dimmed.
   *
   * Measured on production at the 50 -> 100 switch, three cards deep:
   *   node identity unchanged, price text unchanged, style.opacity "0.4"
   *   shown:  From $19.95 / $13.95 / $19.95   (the qty-50 numbers)
   *   truth:  From $17.95 / $11.95 / $17.95   (a fresh load at ?qty=100)
   * So it was not merely "stuck loading". It quoted two dollars a unit over
   * the engine's price, greyed out, indefinitely.
   *
   * Reusing a node is only sound if the node is then made to say what a
   * freshly built one would. reconcileGrid calls this on EVERY reuse.
   */
  /**
   * The line under "View details & add": the quantity the card is priced at,
   * or, below the order minimum, the per-order rule. One definition, used by
   * productCard() on build and by repriceCard() on reuse — it used to live
   * only in productCard, so a card reused across a quantity change kept
   * saying "50 units" over a price computed for 1.
   */
  function ctaSubHtml(qty, minOrder, p, singles) {
    // A single: "1 unit · ships in 2-4 days" (singles.js owns the rest).
    if (p && singles && Array.isArray(singles.products) && qty >= 1 && qty <= (Number(singles.max_qty) || 5)) {
      const sp = singles.products.filter((x) => x.product_id === String(p.product_id))[0];
      if (!sp) return '<span data-i18n="cat.card.from6-cta">From 6 pieces</span>';
      const a = Number(singles.lead_days_in_stock_min) || Number(singles.lead_days_in_stock) || 5;
      const b = Number(singles.lead_days_in_stock) || 5;
      return '<span class="card-cta__qty">' + qty + '</span> <span data-i18n="' + (qty === 1 ? 'cat.card.single-unit' : 'cat.card.single-units') + '">' + (qty === 1 ? 'unit' : 'units') + '</span> \u00b7 <span data-i18n="cat.card.ships-in">ships in</span> ' + (a < b ? a + '-' + b : b) + ' <span data-i18n="cat.card.days">days</span>';
    }
    return qty === 1
      ? '<span data-i18n="cat.card.sample-cta">Sample \u00b7 request it with your cart</span>'
      : '<span class="card-cta__qty">' + qty + '</span> <span data-i18n="cat.card.units-at-tier">units \u00b7 adjust qty later</span>';
  }

  function repriceCard(node, p, qty, minOrder, minEmb, singles) {
    var cell = node.querySelector && node.querySelector('.price');
    if (!cell) return;
    cell.innerHTML = priceCellHtml(p, qty, minOrder, minEmb, singles);
    var sub = node.querySelector('.card-cta__sub');
    if (sub) sub.innerHTML = ctaSubHtml(qty, minOrder, p, singles);
    if (node.classList) node.classList.toggle('card--single', !!spCardSingle(p, qty, singles));
    // setQty() painted this on to say "a new number is coming". The number
    // has arrived, so the dimming comes off here — never on a timer, which
    // would clear it whether or not the price actually updated.
    cell.style.opacity = '';
  }

  /** Pure. The singles entry this card sells at this quantity, or null. */
  function spCardSingle(p, qty, singles) {
    if (!p || !singles || !Array.isArray(singles.products) || !(qty >= 1 && qty <= (Number(singles.max_qty) || 5))) return null;
    return singles.products.filter((x) => x.product_id === String(p.product_id))[0] || null;
  }

  // ===== SP_PRICE_LOCKUP_END ========================================

  function productCard(p, opts) {
    // Card is now a clickable surface (not an anchor). Whole-card click =
    // "add to cart with the currently-selected color". Swatches inside it
    // act as a color picker for THIS card — clicking one selects the color
    // without adding to the cart. A small "Details" link in the corner
    // still allows the legacy single-product flow.
    //
    // opts.eager = first row cards get fetchpriority="high" + loading="eager"
    // so the LCP image starts coming down before the rest of the JS runs.
    opts = opts || {};
    const card = document.createElement('div');
    card.className = 'card card--clickable';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    // Tagged so the program-catalog filter (in /account/program-catalog-filter.js)
    // can hide / show cards based on the signed-in user's program whitelist.
    if (p.product_id) card.setAttribute('data-product-id', p.product_id);
    if (p.in_stock === false) card.classList.add('card--oos');

    // Track the selected color INDEX per card.
    //   1) If a Color filter is active, prefer a colorway whose family matches
    //      one of the selected filters — so picking "Red" makes every card
    //      actually show its red colorway, not whatever happened to be first.
    //   2) Otherwise, default to the first in-stock color.
    //   3) Otherwise, index 0.
    const filterIdx     = pickColorByFilter(p, state.filters.colorFamilies);
    const firstInStockIdx = (p.colors || []).findIndex(c => Array.isArray(c.sizes_in_stock) && c.sizes_in_stock.length > 0);
    // Singles: the card opens on the first colour we keep on hand ("Ivory · in stock").
    const _spSingle = spCardSingle(p, state.qty, spSinglesNow());
    const singleIdx = _spSingle ? (p.colors || []).findIndex(c => _spSingle.in_stock_color_ids.indexOf(c.color_id) >= 0) : -1;
    card._selectedColorIdx = filterIdx >= 0
      ? filterIdx
      : (singleIdx >= 0 ? singleIdx : (firstInStockIdx >= 0 ? firstInStockIdx : 0));

    let badge = '';
    if (p.in_stock === false)                                            badge = `<div class="badge badge--oos" data-i18n="cat.card.oos">Out of stock</div>`;
    // REMOVED 2026-08-17: a "Low stock" badge driven by `color_count <= 2`.
    // It counted COLOURWAYS, not inventory -- a style offered in two colours
    // with 5,000 units of each was badged low, while one in thirty colours
    // with three units total was not. Measured before deleting: it was firing
    // on 1,198 products, 18.2% of the catalogue, none of it about stock.
    //
    // It is the same mistake as "Most popular", which ranks by colour count
    // and has never measured popularity. That one is a vanity sort; this one
    // told a customer something false about availability, so it goes rather
    // than getting a footnote.
    //
    // The honest signal is per SIZE and lives in the detail modal, where the
    // availability endpoint reports it from real on-hand counts. The grid has
    // no per-size data to work from -- /api/catalog would need to carry a
    // low-stock aggregate before a card badge could tell the truth.
    else if (p.bestseller)                                               badge = `<div class="badge badge--bestseller" data-i18n="cat.card.bestseller">★ Bestseller</div>`;
    else if (p.is_canadian_made)                                         badge = `<div class="badge badge--canadian" data-i18n="cat.card.madeincanada">🇨🇦 Made in Canada</div>`;
    else if (p.has_csa_cert)                                             badge = `<div class="badge badge--csa" data-i18n="cat.card.csa">CSA Hi-Vis</div>`;

    // Catalog cards display up to 24 swatches in a 2-row wrap (16px × 2 rows
    // fits inside max-height:44px). Anything past 24 surfaces as "+N" so giant
    // colorways like Gildan 18500 (75 colors) still get accurate signal —
    // before this we capped at 8 and a 75-color blank showed "8 + 67".
    // Card view shows a tidy row of 8 swatches with a "+N more" indicator
    // past that — turning a 75-color Gildan 5000 card into a wall of
    // chips drowns out the product photo and price. The detail modal
    // (click the card) shows EVERY color in a proper grid with names,
    // which is the right UX for browsing colorways anyway.
    const SWATCH_LIMIT = 8;
    // Singles (1-5): the colours on hand come first, ringed.
    const _fastIds = (_spSingle && _spSingle.in_stock_color_ids) || [];
    const _swOrder = (p.colors || []).map((c, i) => i);
    if (_fastIds.length) _swOrder.sort((a, b) => (_fastIds.indexOf(p.colors[a].color_id) >= 0 ? 0 : 1) - (_fastIds.indexOf(p.colors[b].color_id) >= 0 ? 0 : 1) || a - b);
    const renderSwatches = () => {
      return _swOrder.slice(0, SWATCH_LIMIT).map((i) => {
        const c = p.colors[i];
        // Multi-tone colorways ("BLACK/GRAPHITE", "Black/Red", most
        // Blanks.ca complex shades, all hi-vis stripe patterns) have no
        // parseable single hex — but they always have a swatch_image_url
        // or mockup_front_url we can drop in as a background image.
        // Falling back to that keeps the chip looking like the actual
        // colorway instead of a generic grey #ccc placeholder.
        const hex     = c.hex_code;
        const swatch  = spSwatchUrl(c);
        const useImg  = !hex && swatch;
        const light   = hex ? isLight(hex) : false;
        const bg      = useImg ? `url(${imgUrl(swatch, 64)}) center/cover #f3f1ea` : (hex || '#ccc');
        const hasStock = Array.isArray(c.sizes_in_stock) && c.sizes_in_stock.length > 0;
        const oosCls = hasStock ? '' : 'swatch--oos';
        const selected = i === card._selectedColorIdx ? 'swatch--selected' : '';
        const cleanName = (c.color_name || '').replace(/_\d+$/, '');
        const fast = _fastIds.indexOf(c.color_id) >= 0;
        return `<button type="button" class="swatch ${light ? 'is-light' : ''} ${oosCls} ${selected}${fast ? ' swatch--fast' : ''}" style="background:${bg}" title="${cleanName}${hasStock ? '' : ' (out of stock)'}${fast ? ' \u00b7 ' + esc(spFastLabel()) : ''}" data-idx="${i}" aria-label="${cleanName}"></button>`;
      }).join('');
    };
    const extra = p.colors.length > SWATCH_LIMIT ? `<span class="more">+${p.colors.length - SWATCH_LIMIT}</span>` : '';

    const repaintCard = () => {
      const c = (p.colors || [])[card._selectedColorIdx] || {};
      const photoUrl = imgUrl(c.mockup_front_url || p.hero_image_url, 480);
      const img = card.querySelector('.photo img');
      if (img) img.src = photoUrl;
      const colorLabel = card.querySelector('.selected-color-name');
      if (colorLabel) colorLabel.textContent = (c.color_name || '').replace(/_\d+$/, '');
      // Update swatch selection state
      card.querySelectorAll('.swatch').forEach((s) => {
        s.classList.toggle('swatch--selected', parseInt(s.dataset.idx, 10) === card._selectedColorIdx);
      });
    };

    const heroColor = (p.colors || [])[card._selectedColorIdx] || {};
    const photoUrl = imgUrl(heroColor.mockup_front_url || p.hero_image_url, 480);

    if (spCardSingle(p, state.qty, spSinglesNow())) card.classList.add('card--single');
    card.innerHTML = `
      ${badge}
      ${(_spSingle && !_spSingle.in_stock_color_ids.length) ? '<span class="sp-single-pill" data-i18n="cat.card.single-pill-nostock">Order from 1</span>' : '<span class="sp-single-pill" data-i18n="cat.card.single-pill">In stock \u00b7 Order from 1</span>'}
      <div class="photo"><img src="${esc(photoUrl)}" alt="${esc((p.brand || '') + ' ' + (p.style_number || ''))}" loading="${opts.eager ? 'eager' : 'lazy'}" decoding="async"${opts.eager ? ' fetchpriority="high"' : ''}/><button type="button" class="sp-card-share" aria-label="${esc(spShareT('cat.share.aria', 'Share this blank'))}" title="${esc(spShareT('cat.share.aria', 'Share this blank'))}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M9.5 14.5l5-5"/><path d="M12.5 7.5l1.6-1.6a3.4 3.4 0 014.8 4.8L17.3 12.3"/><path d="M11.5 16.5l-1.6 1.6a3.4 3.4 0 01-4.8-4.8L6.7 11.7"/></svg></button></div>
      <div class="body">
        <div class="brand-row">${esc((p.brand || '').toUpperCase())} · ${esc(p.style_number || '')}</div>
        <div class="name">${esc(p.name)}</div>
        ${pickNoteHtml(p)}
        <div class="swatches">${renderSwatches()}${extra}</div>
        <div class="selected-color-name" style="font-size:.72rem;color:var(--soft);min-height:1em;margin-bottom:6px">${esc((heroColor.color_name || '').replace(/_\d+$/, ''))}</div>
        <div class="price">${priceCellHtml(p, state.qty, catMinOrder(), catMinEmb(), spSinglesNow())}</div>
        <div class="card-cta">
          <span class="card-cta__main" data-i18n="cat.card.view-details-cta">View details &amp; add</span>
          <span class="card-cta__sub">${ctaSubHtml(state.qty, catMinOrder(), p, spSinglesNow())}</span>
        </div>
      </div>
    `;

    // Swatch clicks pick a color, don't trigger the whole-card add.
    card.querySelectorAll('.swatch').forEach(s => {
      s.addEventListener('click', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        const idx = parseInt(s.dataset.idx, 10);
        if (Number.isFinite(idx)) {
          card._selectedColorIdx = idx;
          repaintCard();
        }
      });
    });

    // Share glyph. Stops propagation because the card itself is a
    // role=button that opens the detail modal, and a share must not.
    const shareBtn = card.querySelector('.sp-card-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', (ev) => spShareCard(ev, p, card._selectedColorIdx));
    }

    // "View details ↗" opens the full-product modal — and crucially stops
    // propagation so clicking it doesn't also fire the whole-card add.
    const detailsBtn = card.querySelector('.card-details-link');
    if (detailsBtn) {
      detailsBtn.addEventListener('click', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        openProductDetail(p);
      });
    }

    // Whole-card click → open the detail modal (where the customer can
    // browse front/back/side mockups, zoom them, switch colors, and add
    // to quote). Used to add-to-quote on click, but that hid the rest of
    // the product's images behind a second click — now everyone goes
    // through the detail view as the canonical product surface.
    const openDetail = (ev) => {
      ev.preventDefault();
      // Singles (1-5): an eligible product opens the singles builder; any
      // other product opens its normal window at 6 (build prompt 2.1).
      // Singles (1-5): a singles blank opens its normal window at that
      // quantity; any other product opens at the minimum.
      if (state.qty <= 5 && spSinglesNow() && !spCardSingle(p, state.qty, spSinglesNow())) setQty(catMinOrder());
      openProductDetail(p, card._selectedColorIdx);
    };
    card.addEventListener('click', openDetail);
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') openDetail(ev);
    });

    return card;
  }

  // HTML-escape helper for values interpolated into innerHTML templates.
  // Catalog data comes from the S&S supplier feed via /api/catalog; escaping
  // is defense-in-depth against a malicious product name/brand/colour string
  // (added 2026-06-05 security audit).
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function byoCard() {
    const a = document.createElement('a');
    a.className = 'card card-byo';
    a.href = '/quote.html?source=byo';
    a.innerHTML = `
      <div class="add">+</div>
      <strong data-i18n="cat.byo.title">Bring your own blank</strong>
      <span data-i18n="cat.byo.sub">Got a SKU or tech pack? Send it over - we'll source and quote it.</span>
    `;
    return a;
  }

  function isLight(hex) {
    if (!hex) return false;
    const h = hex.replace('#','');
    const r = parseInt(h.substr(0,2),16), g = parseInt(h.substr(2,2),16), b = parseInt(h.substr(4,2),16);
    return (r*299 + g*587 + b*114) / 1000 > 200;
  }

  // ---------------------------------------------------------------------------
  // Client-side color-family bucketing — mirrors the sync-time helper in
  // scripts/sync-algolia.mjs. Used to find a colorway whose hex maps to the
  // currently-active Color filter so we can pre-select the matching swatch
  // (and use its mockup as the card hero) instead of just showing whatever
  // color happened to come first in the colors[] array.
  // ---------------------------------------------------------------------------
  function hexToColorFamily(hex) {
    if (typeof hex !== 'string') return null;
    const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return null;
    const num = parseInt(m[1], 16);
    const r = (num >> 16) & 0xff, g = (num >> 8) & 0xff, b = num & 0xff;
    const rn = r/255, gn = g/255, bn = b/255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    const L = (max + min) / 2;
    const D = max - min;
    const S = D === 0 ? 0 : D / (1 - Math.abs(2 * L - 1));
    let H = 0;
    if (D !== 0) {
      if      (max === rn) H = 60 * (((gn - bn) / D) % 6);
      else if (max === gn) H = 60 * ((bn - rn) / D + 2);
      else                 H = 60 * ((rn - gn) / D + 4);
      if (H < 0) H += 360;
    }
    if (L >= 0.92) return 'white';
    if (L <= 0.08) return 'black';
    if (S <  0.12) return 'grey';
    if (H < 15)   return 'red';
    if (H < 45)   return L < 0.4 ? 'brown' : 'orange';
    if (H < 70)   return 'yellow';
    if (H < 170)  return 'green';
    if (H < 200)  return 'teal';
    if (H < 255)  return 'blue';
    if (H < 290)  return 'purple';
    if (H < 335)  return 'pink';
    return 'red';
  }
  function colorFamilyOf(c) {
    if (!c) return null;
    const fam = hexToColorFamily(c.hex_code);
    if (fam) return fam;
    const n = String(c.color_name || '').toLowerCase();
    if (/(black|onyx|jet|coal)/.test(n))           return 'black';
    if (/(white|ivory|cream|natural|bone)/.test(n)) return 'white';
    if (/(red|crimson|cherry|burgundy|maroon|wine)/.test(n)) return 'red';
    if (/(orange|rust|tangerine|copper)/.test(n))  return 'orange';
    if (/(yellow|gold|mustard|lemon)/.test(n))     return 'yellow';
    if (/(green|olive|forest|mint|kelly|sage|hunter)/.test(n)) return 'green';
    if (/(teal|turquoise|aqua|cyan)/.test(n))      return 'teal';
    if (/(blue|navy|royal|cobalt|denim|indigo|sapphire)/.test(n)) return 'blue';
    if (/(purple|violet|lavender|plum|orchid|lilac)/.test(n)) return 'purple';
    if (/(pink|fuchsia|magenta|rose|salmon|coral)/.test(n)) return 'pink';
    if (/(brown|tan|khaki|chocolate|mocha|sand|camel|beige)/.test(n)) return 'brown';
    if (/(grey|gray|charcoal|silver|graphite|heather|smoke|steel)/.test(n)) return 'grey';
    return null;
  }
  // Given a product and a set of selected color-family filters, find the
  // first in-stock colorway whose family matches. Returns -1 if none.
  function pickColorByFilter(p, filters) {
    if (!filters || !filters.length) return -1;
    const colors = p.colors || [];
    const want = new Set(filters);
    // Prefer in-stock matches; fall back to any match if none have stock.
    let firstAnyMatch = -1;
    for (let i = 0; i < colors.length; i++) {
      const fam = colorFamilyOf(colors[i]);
      if (!fam || !want.has(fam)) continue;
      const inStock = Array.isArray(colors[i].sizes_in_stock) && colors[i].sizes_in_stock.length > 0;
      if (inStock) return i;
      if (firstAnyMatch < 0) firstAnyMatch = i;
    }
    return firstAnyMatch;
  }

  // =========================================================================
  // Sort
  // =========================================================================
  // A page-one pick carries one line of copy under its name. The text is
  // generated in the CRM from the product's OWN description (weight, fibre in
  // the record's own words, yarn count, colour count) plus one short clause
  // from a fixed vocabulary -- see src/lib/catalog/picks.ts there. Nothing is
  // written by hand, so a note cannot claim a spec the catalogue does not
  // carry. Unpicked products get nothing, which is most of them.
  function pickNoteHtml(p) {
    var n = p && p.pick_note;
    if (!n) return '';
    // SP_LANG is lang.js's module object, not a string -- getLang() is the
    // accessor. Comparing the object to 'fr' silently left the French mirror
    // showing English notes, which is exactly the failure the fold had.
    var lang = 'en';
    try {
      if (typeof SP_LANG !== 'undefined' && SP_LANG && typeof SP_LANG.getLang === 'function') {
        lang = SP_LANG.getLang() === 'fr' ? 'fr' : 'en';
      } else if (/^\/fr(\/|$)/.test(location.pathname)) { lang = 'fr'; }
    } catch (e) { lang = /^\/fr(\/|$)/.test(location.pathname) ? 'fr' : 'en'; }
    var txt = n[lang] || n.en || '';
    if (!txt) return '';
    return '<div class="pick-note">' + esc(txt) + '</div>';
  }

  function sortProducts(list, mode) {
    const arr = list.slice();
    switch (mode) {
      case 'price_asc':  return arr.sort((a, b) => (a.price_from ?? 9e9) - (b.price_from ?? 9e9));
      case 'price_desc': return arr.sort((a, b) => (b.price_from ?? -1)   - (a.price_from ?? -1));
      case 'name_asc':   return arr.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      case 'brand_asc':  return arr.sort((a, b) => (a.brand || '').localeCompare(b.brand || '') || (a.style_number || '').localeCompare(b.style_number || ''));
      case 'bestseller':
      default:
        // Heuristic, and it has never measured popularity — it ranks by how
        // many colourways a style has, on the theory that more options means a
        // more-ordered SKU. Worth knowing before trusting the label: the CRM
        // holds real order history and a genuine popularity sort is available
        // whenever someone wires it.
        //
        // S&S FIRST (shop decision, 2026-08-16). S&S is the only supplier that
        // carries no per-order cost and the only one that can be rushed, so
        // the default view should lead with what the shop can quote cheapest
        // and promise fastest. This is a merchandising choice, not a claim
        // about what sells — the tie-breakers below still do the ranking
        // within each group.
        //
        // in_stock stays the first key. It is currently driven by a 999/0
        // sentinel that means "enabled", not a quantity — measured wrong for
        // 15 of 253 A1845 size rows, always in the optimistic direction — so
        // this key gets sharper for free once the per-size stock sync lands.
        return arr.sort((a, b) => {
          // The 25 curated picks for this category first, in the order they
          // were chosen. Algolia already does this server-side via
          // desc(_rank_pick); doing it here too means the API fallback path
          // draws the SAME first page instead of a different one. 0 for the
          // ~4,150 products that are not picked, so they fall through to the
          // keys below exactly as before.
          // A product whose only photo is the supplier's "image is missing"
          // placeholder goes after everything that has one, so no category
          // opens on a row of blank cards (the Joggers tab did, 2026-11-30).
          // The CRM finds them (image_missing); Algolia ranks on the same
          // thing first (_rank_has_image), so both paths draw the same page.
          const ia = a.image_missing ? 1 : 0, ib = b.image_missing ? 1 : 0;
          if (ia !== ib) return ia - ib;
          const pa = a.pick_rank || 0, pb = b.pick_rank || 0;
          if (pa !== pb) return pb - pa;
          const sa = a.in_stock === false ? 1 : 0;
          const sb = b.in_stock === false ? 1 : 0;
          if (sa !== sb) return sa - sb;
          // Cotton-faced blanks next, in tees / hoodies / crewnecks / long
          // sleeves / sweatpants (owner, 2026-11-06). The API sets cotton_rank
          // from each product's own fibre statement; Algolia ranks on the same
          // number (_rank_cotton), so both paths draw the same page.
          const ka = a.cotton_rank || 0, kb = b.cotton_rank || 0;
          if (ka !== kb) return kb - ka;
          const na = a.supplier_code === 'ss_activewear' ? 0 : 1;
          const nb = b.supplier_code === 'ss_activewear' ? 0 : 1;
          if (na !== nb) return na - nb;
          const ca = a.color_count || 0, cb = b.color_count || 0;
          if (ca !== cb) return cb - ca;
          return (a.brand || '').localeCompare(b.brand || '');
        });
    }
  }
  function setSort(mode) { state.sort = mode; render(); }

  // =========================================================================
  // Filter panel — populated from the products already loaded so we don't need
  // a separate facets API. Brand list, garment-type list, and Canadian/CSA
  // toggles all live here. Apply re-runs render() (or refetches if needed).
  // =========================================================================
  function renderFilterPanel() {
    const body = document.getElementById('filterBody');
    if (!body) return;

    // Build brand list from the currently-loaded products. Suppliers store
    // the same brand under inconsistent strings: "NIKE", "Nike®", and
    // "Nike" all appear as separate rows in raw data. We collapse them by
    // a normalized key (lowercase, strip ®/™/©) and keep the cleanest
    // display label. The API's ilike search is case-insensitive so a
    // single "Nike" filter still catches every casing variant in the DB.
    function normBrand(s) {
      return (s || '').replace(/[®™©]/g, '').toLowerCase().trim();
    }
    function brandLabelScore(s) {
      let sc = 0;
      if (/[®™©]/.test(s))            sc -= 3;   // trademark marks: ugly
      if (s === s.toUpperCase() && s.length > 3) sc -= 2; // ALL CAPS: shouty
      if (/^[A-Z][a-z]/.test(s))      sc += 2;   // Title Case: clean
      return sc;
    }
    const brandMap = new Map();
    state.products.forEach(p => {
      if (!p.brand) return;
      const k = normBrand(p.brand);
      if (!k) return;
      const cur = brandMap.get(k);
      if (!cur) {
        brandMap.set(k, { label: p.brand, count: 1 });
      } else {
        cur.count++;
        if (brandLabelScore(p.brand) > brandLabelScore(cur.label)) cur.label = p.brand;
      }
    });

    const typeCounts = {};
    state.products.forEach(p => {
      const cat = p.category || p.garment_type;
      if (!cat) return;
      typeCounts[cat] = (typeCounts[cat] || 0) + 1;
    });

    // Sort types by count desc, then alphabetically — most populous shows
    // first. Sort brands by count desc too (already does — but capped at
    // 200 so the search-box filter below has room to shine).
    // 2026-12-08: the lists come from the SEARCH's own facets, not from the
    // 25 cards on screen. Built from the cards, the panel offered only the
    // types and brands that happened to be on page one ("T-shirts 2"), and
    // its brand labels ("ATC™") were not the values the search filters on.
    // A type or brand filter narrows its own facet to itself, so the full list
    // is remembered from the last search made without that filter; counts are
    // shown only while they are current.
    const catFacet   = (state._algoliaFacets || {}).category_effective || null;
    const brandFacet = (state._algoliaFacets || {}).brand_norm || null;
    if (catFacet && !state.filters.type)            state._typeFacetAll  = catFacet;
    if (brandFacet && !state.filters.brand.length)  state._brandFacetAll = brandFacet;
    const typeAll  = state._typeFacetAll  || null;
    const brandAll = state._brandFacetAll || null;
    const typeCountsLive  = !state.filters.type;
    const brandCountsLive = !state.filters.brand.length;

    const orderedTypes = typeAll
      ? GARMENT_TYPES
          .filter(([gt]) => typeAll[gt] || gt === state.filters.type)
          .sort((a, b) => (typeAll[b[0]] || 0) - (typeAll[a[0]] || 0))
      : GARMENT_TYPES.filter(([gt]) => typeCounts[gt] || gt === state.filters.type || !state.products.length);
    const typeCountOf = (gt) => typeAll ? (typeCountsLive ? (typeAll[gt] || '') : '') : (typeCounts[gt] || '');

    let orderedBrands;
    if (brandAll) {
      const seen = Object.assign({}, brandAll);
      state.filters.brand.forEach(b => { if (!(b in seen)) seen[b] = 0; });
      orderedBrands = Object.keys(seen)
        .sort((a, b) => (seen[b] - seen[a]) || a.localeCompare(b))
        .slice(0, 200)
        .map(b => [b, brandCountsLive ? seen[b] : '']);
    } else {
      orderedBrands = Array.from(brandMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 200)
        .map(b => [b.label, b.count]);
    }

    body.innerHTML = `
      <div style="padding:18px 22px">
        <div class="filter-group" style="margin-bottom:24px">
          <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--soft);margin-bottom:12px">Garment type</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            ${orderedTypes.map(([gt, label]) => {
              const active = state.filters.type === gt;
              return `
              <button type="button" data-type="${gt}"
                onclick="toggleType('${gt}')"
                style="font-size:.84rem;padding:8px 14px;border-radius:50px;border:1px solid ${active ? 'var(--ink)' : 'var(--line)'};background:${active ? 'var(--ink)' : '#fff'};color:${active ? '#fff' : 'var(--ink)'};cursor:pointer;font-family:inherit;font-weight:${active ? 600 : 500};display:inline-flex;align-items:center;gap:8px;transition:all .15s">
                <span>${label}</span>
                <span style="font-size:.74rem;color:${active ? 'rgba(255,255,255,.65)' : 'var(--soft)'};font-weight:500">${typeCountOf(gt)}</span>
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="filter-group" style="margin-bottom:24px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
            <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--soft)">Brand</div>
            <span style="font-size:.74rem;color:var(--soft)">${orderedBrands.length} total</span>
          </div>
          <input type="text" id="brandSearch" placeholder="Search brands…" oninput="filterBrandList(this.value)"
            style="width:100%;padding:9px 12px;border:1px solid var(--line);border-radius:8px;font-size:.86rem;font-family:inherit;margin-bottom:10px;background:#fafaf7"/>
          <div id="brandList" style="display:flex;flex-direction:column;max-height:300px;overflow-y:auto;border-top:1px solid var(--line)">
            ${orderedBrands.map(([b, n]) => `
              <label data-brand-row="${esc(b.toLowerCase())}" style="display:flex;align-items:center;gap:10px;font-size:.88rem;cursor:pointer;padding:8px 2px;border-bottom:1px solid #f0eee7">
                <input type="checkbox" ${state.filters.brand.includes(b) ? 'checked' : ''}
                  onchange="toggleBrand('${b.replace(/'/g, "\\'")}', this.checked)" style="accent-color:var(--ink);width:15px;height:15px"/>
                <span style="flex:1">${esc(b)}</span>
                <span style="color:var(--soft);font-size:.78rem">${n}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="filter-group" style="margin-bottom:8px">
          <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--soft);margin-bottom:12px">Special</div>
          <label style="display:flex;align-items:center;gap:10px;font-size:.9rem;cursor:pointer;padding:8px 0;border-bottom:1px solid #f0eee7">
            <input type="checkbox" ${state.filters.inStockOnly ? 'checked' : ''} onchange="state.filters.inStockOnly = this.checked; resetAndFetch()" style="accent-color:var(--ink);width:15px;height:15px"/>
            <span>In stock only</span>
          </label>
          <label style="display:flex;align-items:center;gap:10px;font-size:.9rem;cursor:pointer;padding:8px 0;border-bottom:1px solid #f0eee7">
            <input type="checkbox" ${state.filters.canadian ? 'checked' : ''} onchange="state.filters.canadian = this.checked; commitFilters()" style="accent-color:var(--ink);width:15px;height:15px"/>
            <span>🇨🇦 Made in Canada</span>
          </label>
          <label style="display:flex;align-items:center;gap:10px;font-size:.9rem;cursor:pointer;padding:8px 0">
            <input type="checkbox" ${state.filters.csa ? 'checked' : ''} onchange="state.filters.csa = this.checked; commitFilters()" style="accent-color:var(--ink);width:15px;height:15px"/>
            <span>CSA / Hi-vis certified</span>
          </label>
        </div>

        ${renderColorFamilyGroup()}
        ${renderGenderGroup()}
        ${renderFabricGroup()}
        ${renderSizesGroup()}
        ${renderWeightGroup()}
        ${renderPriceGroup()}
      </div>
    `;
  }

  // =========================================================================
  // Filter panel — derived facet sections.
  //
  // Each renderer pulls counts from state._algoliaFacets when it's available
  // (set on every Algolia response in fetchPage), so chip rows show "(214)"
  // next to each option for the currently-active filter set. When facets
  // haven't been fetched yet, the counts are dropped quietly rather than
  // showing 0s.
  // =========================================================================
  // Visual swatch hex per color family — same buckets the sync emits.
  const COLOR_FAMILY_SWATCHES = {
    red:    '#d63a3a', orange: '#e8862a', yellow: '#efc52b',
    green:  '#2f9e44', teal:   '#0c9d96', blue:   '#1f6fd6',
    purple: '#7e5ad6', pink:   '#e060a3', brown:  '#735239',
    black:  '#111111', white:  '#fafafa', grey:   '#9a9a9a',
  };
  const COLOR_FAMILY_ORDER = ['red','orange','yellow','green','teal','blue','purple','pink','brown','black','white','grey'];

  function facetCounts(field) {
    const f = (state._algoliaFacets || {})[field] || {};
    return f;  // { value: count }
  }

  function chipRow(field, options, isActiveFn, toggleFn) {
    const counts = facetCounts(field);
    return options.map(opt => {
      const [val, label, hex] = Array.isArray(opt) ? opt : [opt, opt, null];
      const active = isActiveFn(val);
      const c = counts[val];
      const swatch = hex
        ? `<span style="width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.12);background:${hex};display:inline-block"></span>`
        : '';
      const cap = (label || val).toString();
      const labelHtml = cap.charAt(0).toUpperCase() + cap.slice(1);
      return `<button type="button"
        onclick="${toggleFn}('${val.replace(/'/g,"\\'")}')"
        style="font-size:.84rem;padding:7px 12px;border-radius:50px;border:1px solid ${active ? 'var(--ink)' : 'var(--line)'};background:${active ? 'var(--ink)' : '#fff'};color:${active ? '#fff' : 'var(--ink)'};cursor:pointer;font-family:inherit;font-weight:${active ? 600 : 500};display:inline-flex;align-items:center;gap:6px;transition:all .15s">
          ${swatch}<span>${labelHtml}</span>${typeof c === 'number' ? `<span style="font-size:.72rem;color:${active ? 'rgba(255,255,255,.65)' : 'var(--soft)'};font-weight:500">${c}</span>` : ''}
        </button>`;
    }).join('');
  }

  function filterSection(title, body) {
    return `<div class="filter-group" style="margin-bottom:24px">
      <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--soft);margin-bottom:12px">${title}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">${body}</div>
    </div>`;
  }

  function renderColorFamilyGroup() {
    const opts = COLOR_FAMILY_ORDER.map(c => [c, c, COLOR_FAMILY_SWATCHES[c]]);
    return filterSection('Color',
      chipRow('color_families', opts, v => state.filters.colorFamilies.includes(v), 'toggleColor')
    );
  }
  function renderGenderGroup() {
    const opts = [['mens','Men'], ['womens','Women'], ['unisex','Unisex'], ['youth','Youth']];
    return filterSection('Gender',
      chipRow('gender', opts, v => state.filters.genders.includes(v), 'toggleGender')
    );
  }
  function renderFabricGroup() {
    const opts = [
      ['cotton','100% cotton'], ['cotton-blend','Cotton blend'],
      ['tri-blend','Tri-blend'], ['polyester','Polyester'],
      ['performance','Performance / wicking'], ['fleece','Fleece'], ['canvas','Canvas'],
    ];
    return filterSection('Fabric',
      chipRow('fabric_family', opts, v => state.filters.fabricFamilies.includes(v), 'toggleFabric')
    );
  }
  function renderWeightGroup() {
    const opts = [
      ['light','Light (≤4.5 oz)'], ['mid','Mid-weight'],
      ['heavy','Heavyweight'], ['outerwear','Outerwear'],
    ];
    return filterSection('Weight',
      chipRow('weight_class', opts, v => state.filters.weightClasses.includes(v), 'toggleWeight')
    );
  }
  function renderSizesGroup() {
    // Pull every size that appears in any loaded product, sorted by the
    // canonical SIZE_ORDER (mirrors the one used in the sync helper).
    const SIZE_ORDER = ['NB','3M','6M','12M','18M','24M','2T','3T','4T','5T',
      'YXS','YS','YM','YL','YXL','XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL','7XL',
      '28','29','30','31','32','33','34','35','36','38','40','42','44','46','48','50','52','OS'];
    const counts = facetCounts('sizes_available');
    const all = Object.keys(counts);
    if (!all.length) return '';
    all.sort((a, b) => {
      const ai = SIZE_ORDER.indexOf(a), bi = SIZE_ORDER.indexOf(b);
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
    return filterSection('Sizes available',
      chipRow('sizes_available', all, v => state.filters.sizes.includes(v), 'toggleSize')
    );
  }
  function renderPriceGroup() {
    const min = state.filters.priceMin ?? '';
    const max = state.filters.priceMax ?? '';
    return `<div class="filter-group" style="margin-bottom:24px">
      <div style="font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--soft);margin-bottom:12px">Price per unit (CAD)</div>
      <div style="display:flex;gap:10px;align-items:center">
        <input type="number" min="0" step="1" placeholder="Min" value="${min}"
          oninput="state.filters.priceMin = this.value ? Number(this.value) : null; commitFiltersDebounced()"
          style="width:90px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font-size:.86rem;font-family:inherit;background:#fafaf7"/>
        <span style="color:var(--soft);font-size:.86rem">to</span>
        <input type="number" min="0" step="1" placeholder="Max" value="${max}"
          oninput="state.filters.priceMax = this.value ? Number(this.value) : null; commitFiltersDebounced()"
          style="width:90px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font-size:.86rem;font-family:inherit;background:#fafaf7"/>
        <span style="color:var(--soft);font-size:.78rem">at qty 50</span>
      </div>
    </div>`;
  }

  // Multi-select toggle helpers — flip the chosen value in/out of the
  // matching state.filters array. resetAndFetch reloads with the new set.
  function multiToggle(arrName, val) {
    const cur = state.filters[arrName] || [];
    state.filters[arrName] = cur.includes(val) ? cur.filter(x => x !== val) : cur.concat([val]);
  }
  window.toggleColor   = function (v) { multiToggle('colorFamilies',  v); renderFilterPanel(); commitFilters(); };
  window.toggleGender  = function (v) { multiToggle('genders',        v); renderFilterPanel(); commitFilters(); };
  window.toggleFabric  = function (v) { multiToggle('fabricFamilies', v); renderFilterPanel(); commitFilters(); };
  window.toggleWeight  = function (v) { multiToggle('weightClasses',  v); renderFilterPanel(); commitFilters(); };
  window.toggleSize    = function (v) { multiToggle('sizes',          v); renderFilterPanel(); commitFilters(); };

  // Brand search inside the filter panel — purely client-side; toggles
  // visibility of the label rows by substring match on lowercased brand name.
  window.filterBrandList = function (q) {
    const needle = (q || '').toLowerCase().trim();
    document.querySelectorAll('[data-brand-row]').forEach(el => {
      const hit = !needle || el.getAttribute('data-brand-row').includes(needle);
      el.style.display = hit ? '' : 'none';
    });
  }

  // 2026-12-08: these two only changed state. The Apply button that used to
  // commit them is gone (filters apply live), so picking a garment type or a
  // brand in the panel did nothing at all. They commit like every other control.
  function toggleType(gt) {
    state.filters.type = (state.filters.type === gt) ? null : gt;
    renderFilterPanel(); commitFilters();
  }
  function toggleBrand(brand, on) {
    state.filters.brand = on
      ? Array.from(new Set([...state.filters.brand, brand]))
      : state.filters.brand.filter(b => b !== brand);
    commitFilters();
  }
  window.toggleType = toggleType; window.toggleBrand = toggleBrand;

  // =========================================================================
  // Chips (top of page)
  // =========================================================================
  function renderChips() {
    const row = document.getElementById('chipRow');
    row.innerHTML = '';
    // Type chips sit in a STABLE order. Active state transforms the chip in
    // place rather than jumping it to the front — way less disorienting.
    // No "Hi-Vis" type chip — the "Hi-Vis / CSA" qualifier chip below
    // (which filters on the broader is_hivis_or_csa Algolia facet)
    // already covers everything the strict garment_type=hivis bucket
    // would catch, plus the products whose hi-vis flag wasn't set at
    // import time but whose name contains hi-vis/csa/ansi.
    const types = [
      ['tshirt','T-Shirts'], ['hoodie','Hoodies'], ['crewneck','Crewnecks'],
      ['polo','Polos'], ['longsleeve','Long Sleeves'], ['hat','Hats / Caps'],
      ['bag','Tote Bags']
    ];
    types.forEach(([t, label]) => {
      const isActive = state.filters.type === t;
      row.appendChild(makeChip(label, isActive ? 'active' : 'passive', () => {
        state.filters.type = isActive ? null : t;
        resetAndFetch();
      }));
    });

    // Youth is a qualifier, not a type — it stacks with the type chips, so
    // "Youth" + "Hoodies" gives the 86 youth hoodies rather than replacing
    // the type filter. Sits first among the qualifiers because kidswear is a
    // whole shopping mode (school, team, daycare), not a nice-to-have facet.
    const youthOn = state.filters.genders.indexOf('youth') >= 0;
    row.appendChild(makeChip('Youth / Kids', youthOn ? 'active' : 'passive', () => {
      const i = state.filters.genders.indexOf('youth');
      if (i >= 0) state.filters.genders.splice(i, 1);
      else        state.filters.genders.push('youth');
      resetAndFetch();
    }));

    // Qualifier toggle — Made in Canada. Stacks like Youth: "Made in Canada"
    // + "Hoodies" is the Canadian-made hoodies, not every Canadian item.
    const madeLabel = (typeof SP_LANG !== 'undefined' && SP_LANG.t && SP_LANG.t('cat.chip.madeincanada')) || '🇨🇦 Made in Canada';
    row.appendChild(makeChip(madeLabel, state.filters.canadian ? 'active' : 'passive', () => {
      state.filters.canadian = !state.filters.canadian; resetAndFetch();
    }));

    // Qualifier toggle — Hi-Vis
    row.appendChild(makeChip('Hi-Vis / CSA', state.filters.csa ? 'active' : 'passive', () => {
      state.filters.csa = !state.filters.csa; resetAndFetch();
    }));

    // Brand chips when a brand filter is selected from the panel.
    state.filters.brand.forEach(b => {
      row.appendChild(makeChip(b, 'active', () => {
        state.filters.brand = state.filters.brand.filter(x => x !== b);
        resetAndFetch();
      }));
    });

    // Stock toggle — last position, distinct label depending on state so
    // it reads as a state rather than a filter.
    //
    // Both branches must call resetAndFetch(), not render(). render() only
    // re-renders the products already in state.products; the in-stock
    // filter is applied SERVER-SIDE in the Algolia query (catalog-algolia.js
    // line 92), so flipping the toggle has to re-fetch to surface the
    // previously-filtered-out items. Earlier this called render() and
    // toggling off the chip silently did nothing — bug surfaced when a
    // user searched "scrub" (1 in-stock, 22 OOS) and couldn't expand.
    if (state.filters.inStockOnly) {
      row.appendChild(makeChip('In stock only', 'active', () => {
        state.filters.inStockOnly = false; resetAndFetch();
      }));
    } else {
      row.appendChild(makeChip('Show out of stock', 'passive', () => {
        state.filters.inStockOnly = true; resetAndFetch();
      }));
    }

    // "Clear filters" link on the right — only when something's active.
    const anyActive =
      state.filters.type ||
      state.filters.canadian ||
      state.filters.csa ||
      state.filters.brand.length > 0 ||
      state.filters.q;
    if (anyActive) {
      row.appendChild(makeChip('Clear filters', 'clear', () => clearAllFilters()));
    }
  }

  // =========================================================================
  // PAGER
  // Numbered pages rather than a Load-more button: a customer comparing
  // blanks needs to be able to go BACK to the one they saw four screens ago,
  // and infinite scroll has no address for it. The page is in the URL for the
  // same reason -- it is linkable, shareable, and the back button works.
  // =========================================================================
  function writePageParam() {
    try {
      const u = new URL(window.location.href);
      if (state.pageIndex > 0) u.searchParams.set('page', String(state.pageIndex + 1));
      else u.searchParams.delete('page');
      if (u.href !== window.location.href) history.pushState({ p: state.pageIndex }, '', u.href);
    } catch (e) {}
  }

  function goToPage(i) {
    const target = Math.max(0, Math.min(i, state.totalPages - 1));
    if (target === state.pageIndex) return;
    state.pageIndex = target;
    writePageParam();
    const grid = document.getElementById('catGrid');
    if (grid) {
      const top = grid.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    if (state.serverPaged) fetchPage(); else render();
  }

  /** 1 … 4 5 [6] 7 8 … 20 — never more than 7 numbers, always with the
   *  first and last reachable in one click. */
  function pageWindow(cur, total) {
    const out = [];
    const push = (v) => { if (out[out.length - 1] !== v) out.push(v); };
    push(0);
    for (let i = cur - 2; i <= cur + 2; i++) if (i > 0 && i < total - 1) push(i);
    if (total > 1) push(total - 1);
    const withGaps = [];
    out.forEach((v, k) => {
      if (k && v - out[k - 1] > 1) withGaps.push('gap');
      withGaps.push(v);
    });
    return withGaps;
  }

  function renderPager() {
    let host = document.getElementById('catPager');
    if (!host) {
      const grid = document.getElementById('catGrid');
      if (!grid || !grid.parentNode) return;
      host = document.createElement('nav');
      host.id = 'catPager';
      host.className = 'cat-pager';
      host.setAttribute('aria-label', 'Catalog pages');
      const after = document.getElementById('catLoading') || grid;
      after.parentNode.insertBefore(host, after.nextSibling);
    }
    const total = Math.max(1, state.totalPages || 1);
    if (total <= 1) { host.innerHTML = ''; host.style.display = 'none'; return; }
    host.style.display = '';

    const t = (k, fb) => { try { return (window.SP_LANG && SP_LANG.t && SP_LANG.t(k)) || fb; } catch (e) { return fb; } };
    const btn = (label, page, opts) => {
      const o = opts || {};
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat-pager__btn' + (o.current ? ' is-current' : '');
      b.textContent = label;
      if (o.current) b.setAttribute('aria-current', 'page');
      if (o.disabled) { b.disabled = true; b.className += ' is-disabled'; }
      else b.addEventListener('click', () => goToPage(page));
      return b;
    };

    host.innerHTML = '';
    host.appendChild(btn(t('cat.pager.prev', 'Previous'), state.pageIndex - 1,
                         { disabled: state.pageIndex === 0 }));
    pageWindow(state.pageIndex, total).forEach((v) => {
      if (v === 'gap') {
        const g = document.createElement('span');
        g.className = 'cat-pager__gap'; g.textContent = '\u2026';
        host.appendChild(g);
        return;
      }
      host.appendChild(btn(String(v + 1), v, { current: v === state.pageIndex }));
    });
    host.appendChild(btn(t('cat.pager.next', 'Next'), state.pageIndex + 1,
                         { disabled: state.pageIndex >= total - 1 }));

    const shown = document.createElement('p');
    shown.className = 'cat-pager__count';
    const totalItems = state._algoliaTotal != null ? state._algoliaTotal : state.products.length;
    const first = state.pageIndex * PER_PAGE + 1;
    const last  = Math.min(totalItems, (state.pageIndex + 1) * PER_PAGE);
    shown.textContent = t('cat.pager.showing', 'Showing')
      + ' ' + first.toLocaleString() + '\u2013' + last.toLocaleString()
      + ' ' + t('cat.pager.of', 'of') + ' ' + totalItems.toLocaleString();
    host.appendChild(shown);
  }

  function makeChip(label, klass, onClick) {
    const c = document.createElement('span');
    c.className = `chip ${klass}`;
    c.textContent = label;
    c.onclick = onClick;
    return c;
  }

  // A search that found nothing gets the "Tell us what you need" form
  // (components.js SPNeed) under the empty message. Only for a search: an
  // over-filtered browse still just says to remove a filter.
  function spRenderNeedForm(empty) {
    var q = (state.filters.q || '').trim();
    var host = document.getElementById('spNeedHost');
    if (!q || !window.SPNeed) { if (host) host.remove(); return; }
    if (host && host.getAttribute('data-q') === q) return;   // keep what they are typing
    if (!host) {
      host = document.createElement('div');
      host.id = 'spNeedHost';
      host.style.cssText = 'max-width:520px;margin:18px auto 0';
      empty.appendChild(host);
    }
    host.setAttribute('data-q', q);
    host.innerHTML = window.SPNeed.html(q);
  }

  // "Showing results for gildan hoodie. Search instead for gilden hoddie."
  // Shown under the result count when search-words.js fixed the spelling.
  function spRenderDidYouMean() {
    var host = document.getElementById('spDidYouMean');
    var row = document.querySelector('.cat-meta-row');
    if (!host && row && row.parentNode) {
      host = document.createElement('div');
      host.id = 'spDidYouMean';
      // Same column as the count row above it, not the full width of the page.
      host.style.cssText = 'display:none;box-sizing:border-box;max-width:1200px;margin:-8px auto 14px;padding:0 24px;font-size:.85rem;color:#555';
      row.parentNode.insertBefore(host, row.nextSibling);
    }
    if (!host) return;
    var fixed = state._corrected, typed = state.filters.q;
    if (!fixed || !typed) { host.style.display = 'none'; host.textContent = ''; return; }
    var fr = /^\/fr(\/|$)/.test(location.pathname);
    host.textContent = '';
    host.appendChild(document.createTextNode(fr ? 'Résultats pour ' : 'Showing results for '));
    var strong = document.createElement('strong');
    strong.style.color = '#1a1a1a';
    strong.textContent = fixed;
    host.appendChild(strong);
    host.appendChild(document.createTextNode(fr ? '. Chercher plutôt ' : '. Search instead for '));
    var link = document.createElement('a');
    link.href = '#';
    link.style.cssText = 'color:#1a1a1a;text-decoration:underline';
    link.textContent = typed;
    link.addEventListener('click', function (e) {
      e.preventDefault();
      state._asTypedQ = state.filters.q;
      resetAndFetch();
    });
    host.appendChild(link);
    host.style.display = 'block';
  }

  function resetAndFetch() {
    // A new filter means a new result set; staying on page 7 of the old one
    // would show an empty grid for no visible reason.
    //
    // ...but NOT on the way in. setQty() runs from DOMContentLoaded and its
    // 100ms debounce lands here, so an unguarded reset threw away the page a
    // ?page=3 link had just asked for -- and rewrote the URL to hide it.
    state.products = []; state.done = false;
    state.pageIndex = 0; state.totalPages = 1; writePageParam();
    if (window.SPCatalog && window.SPCatalog.clearCache) window.SPCatalog.clearCache();
    // A search already in flight was asked with the OLD filters, and fetchPage
    // ignores a second call while one is loading. Without this, a second
    // filter tapped during a load was dropped: the pill counted it and the
    // results did not have it. Ask again when the running one lands.
    if (state.loading) state._again = true;
    fetchPage();
  }

  // =========================================================================
  // Filter panel + search
  // =========================================================================
  function openFilterPanel()  {
    renderFilterPanel();   // build the panel UI from current state + loaded products
    document.getElementById('filterPanel').classList.add('open');
    document.getElementById('filterOverlay').classList.add('open');
  }
  function closeFilterPanel() { document.getElementById('filterPanel').classList.remove('open'); document.getElementById('filterOverlay').classList.remove('open'); }
  function clearAllFilters()  {
    state.filters = {
      type: null, brand: [], canadian: false, csa: false, q: '', inStockOnly: true,
      colorFamilies: [], genders: [], fabricFamilies: [], weightClasses: [], sizes: [],
      priceMin: null, priceMax: null,
    };
    document.getElementById('searchInput').value='';
    closeFilterPanel();
    resetAndFetch();
  }
  function updateFilterPill() {
    const activeCount =
      (state.filters.type ? 1 : 0) +
      state.filters.brand.length +
      (state.filters.canadian ? 1 : 0) +
      (state.filters.csa ? 1 : 0) +
      state.filters.colorFamilies.length +
      state.filters.genders.length +
      state.filters.fabricFamilies.length +
      state.filters.weightClasses.length +
      state.filters.sizes.length +
      ((state.filters.priceMin != null || state.filters.priceMax != null) ? 1 : 0);
    const pill = document.getElementById('filterCount');
    if (pill) {
      pill.textContent = activeCount;
      pill.style.display = activeCount ? 'inline-block' : 'none';
    }
  }
  // Filters now apply LIVE — there's no Apply button. Every panel control
  // commits immediately so results refresh as the customer refines. Exposed
  // on window because inline on* handlers run in global scope (they can't see
  // top-level const/let bindings).
  function commitFilters() { updateFilterPill(); resetAndFetch(); }
  window.commitFilters = commitFilters;
  window.commitFiltersDebounced = debounce(commitFilters, 250);
  // Back-compat shim — anything still calling applyFilters() commits + closes.
  function applyFilters() { updateFilterPill(); closeFilterPanel(); resetAndFetch(); }

  document.getElementById('searchInput').addEventListener('input', debounce(function(e) {
    state.filters.q = e.target.value.trim();
    resetAndFetch();
  }, 250));

  // Pre-fill the search input from `?q=...` so the customer can see exactly
  // what's being searched (and edit it inline) when they arrive via the
  // nav's "See all results" CTA / Enter key.
  (function hydrateSearchFromUrl() {
    if (!state.filters.q) return;
    var input = document.getElementById('searchInput');
    if (input) input.value = state.filters.q;
  })();

  function debounce(fn, ms) { let t; return function(...a){ clearTimeout(t); t = setTimeout(()=>fn.apply(this,a), ms); }; }

  // Infinite scroll removed 2026-10-06 — the catalog is paged now. The
  // handler fired fetchPage() on approach to the bottom, which appended
  // another 30 and moved the bottom further away, forever.
  window.addEventListener('popstate', function () {
    const p = Math.max(0, (parseInt(getQueryParam('page'), 10) || 1) - 1);
    if (p === state.pageIndex) return;
    state.pageIndex = p;
    if (state.serverPaged) fetchPage(); else render();
  });

  // =========================================================================
  // Mock data — used until S&S sync populates the catalog. Curated to look
  // right next to real data when it lands.
  // =========================================================================
  function mockProducts() {
    return [
      { product_id:'demo-bc3001', brand:'Bella+Canvas', style_number:'3001', name:'Unisex Jersey Short Sleeve Tee', weight_oz:4.2, price_from:9.95, bestseller:true,
        hero_image_url:'/images/product-tshirt-black.jpg',
        colors:[
          {color_id:'c-black',  color_name:'Black',    hex_code:'#111111', mockup_front_url:'/images/product-tshirt-black.jpg'},
          {color_id:'c-navy',   color_name:'Navy',     hex_code:'#1B365D'},
          {color_id:'c-white',  color_name:'White',    hex_code:'#ffffff', mockup_front_url:'/images/product-tshirt-white.jpg'},
          {color_id:'c-red',    color_name:'Red',      hex_code:'#8B2D27'},
          {color_id:'c-olive',  color_name:'Olive',    hex_code:'#5b6e3f'},
          {color_id:'c-tan',    color_name:'Tan',      hex_code:'#c2b66f'}
        ]},
      { product_id:'demo-as5026', brand:'AS Colour', style_number:'5026', name:'Staple Tee - Premium Cotton', weight_oz:6.5, price_from:13.95, is_canadian_made:false,
        hero_image_url:'/images/product-tshirt-studio.jpg',
        colors:[
          {color_id:'c-as-black', color_name:'Black', hex_code:'#111111'},
          {color_id:'c-as-white', color_name:'White', hex_code:'#ffffff'},
          {color_id:'c-as-grey',  color_name:'Grey',  hex_code:'#666666'},
          {color_id:'c-as-camel', color_name:'Camel', hex_code:'#d8a36b'}
        ]},
      { product_id:'demo-g500', brand:'Gildan', style_number:'G500', name:'Heavy Cotton Adult T-Shirt', weight_oz:5.3, price_from:6.95,
        hero_image_url:'/images/product-tshirt-modavie.jpg',
        colors:[
          {color_id:'c-g-black', color_name:'Black',      hex_code:'#111111'},
          {color_id:'c-g-white', color_name:'White',      hex_code:'#ffffff'},
          {color_id:'c-g-navy',  color_name:'Navy',       hex_code:'#1B365D'},
          {color_id:'c-g-red',   color_name:'Red',        hex_code:'#8B2D27'},
          {color_id:'c-g-green', color_name:'Forest',     hex_code:'#2c4d2f'},
          {color_id:'c-g-grey',  color_name:'Sport Grey', hex_code:'#a8a8a8'}
        ]},
      { product_id:'demo-cc1717', brand:'Comfort Colors', style_number:'1717', name:'Garment-Dyed Heavyweight Tee', weight_oz:6.1, price_from:14.95,
        hero_image_url:'/images/product-tshirt-heart.jpg',
        colors:[
          {color_id:'c-cc-ivory', color_name:'Ivory',     hex_code:'#d4c69c'},
          {color_id:'c-cc-sage',  color_name:'Sage',      hex_code:'#a8c099'},
          {color_id:'c-cc-camel', color_name:'Camel',     hex_code:'#d8a36b'},
          {color_id:'c-cc-mauve', color_name:'Mauve',     hex_code:'#9b8eaf'}
        ]},
      { product_id:'demo-bc3719', brand:'Bella+Canvas', style_number:'3719', name:'Unisex Sponge Fleece Pullover Hoodie', weight_oz:8.0, price_from:29.95,
        hero_image_url:'/images/product-hoodie-concordia.jpg',
        colors:[
          {color_id:'c-bch-black',   color_name:'Black',          hex_code:'#111111'},
          {color_id:'c-bch-heather', color_name:'Heather Forest', hex_code:'#3a4a3a'},
          {color_id:'c-bch-navy',    color_name:'Navy',           hex_code:'#1B365D'},
          {color_id:'c-bch-cream',   color_name:'Cream',          hex_code:'#f4eddb'}
        ]},
      { product_id:'demo-fl-csa', brand:'Forcefield', style_number:'FF-403', name:'Class 2 Hi-Vis Safety Vest (CSA Z96)', price_from:14.95, has_csa_cert:true,
        hero_image_url:'/images/product-tshirt-white.jpg',
        colors:[
          {color_id:'c-hv-yellow', color_name:'Lime Yellow', hex_code:'#dfff00'},
          {color_id:'c-hv-orange', color_name:'Hi-Vis Orange', hex_code:'#ff6a00'}
        ]}
    ];
  }

  // =========================================================================
  // Init
  // =========================================================================
  // =========================================================================
  // Share a blank  (2026-08-01)
  // =========================================================================
  // Two entry points — a glyph on each card, and a control in the detail
  // modal's header — and three possible behaviours, chosen in spShareInvoke:
  //
  //   navigator.share available  → hand off to the OS share sheet. Nothing we
  //                                could build beats the sheet the customer
  //                                already knows, and it is the only path that
  //                                reaches iMessage / WhatsApp directly.
  //   else, from the modal, ≥560px → the preview popover. It shows what the
  //                                RECIPIENT will see, not the raw URL: the
  //                                link is server-rendered (api/share/blank.js)
  //                                for its Open Graph tags, and this popover is
  //                                the only place that work is visible to the
  //                                person doing the sharing.
  //   else                       → straight to the clipboard.
  //
  // The link itself is /b/<brand-style>/<colour>[/<qty>] — qty omitted at the
  // default 50, matching setQty()'s "delete the default from the URL" habit.
  // A raw ?product= deep link already opens the right modal, but every one of
  // them unfurls as catalog.html's static OG tags: the same stock photo and
  // "Apparel Catalog — Singhs Print" no matter which blank was sent.
  // =========================================================================

  // Byte-identical twin of slugify() in api/share/blank.js. The client builds
  // the URL and that route takes it apart again; any drift 302s every link
  // silently back to the bare catalog.
  function spSlug(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  var SP_SHARE_DEFAULT_QTY = 50;

  // One copy of the glyph. Deliberately a link/chain and not the iOS
  // share arrow, which is the download icon mirrored and reads as "save".
  var SP_SHARE_ICON =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M9.5 14.5l5-5"/>' +
    '<path d="M12.5 7.5l1.6-1.6a3.4 3.4 0 014.8 4.8L17.3 12.3"/>' +
    '<path d="M11.5 16.5l-1.6 1.6a3.4 3.4 0 01-4.8-4.8L6.7 11.7"/></svg>';

  function spPlacementLabel(pid) {
    var pre = (typeof DMCZ_placementPresets !== 'undefined') ? DMCZ_placementPresets[pid] : null;
    return (pre && pre.label) || String(pid || '').replace(/-/g, ' ');
  }

  function spShareT(key, fallback) {
    var v = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t(key) : '';
    return v || fallback;
  }

  // Everything the share surfaces need, derived from a product + a colour.
  function spSharePayload(p, colorIdx, qty) {
    if (!p) return null;
    var slug = spSlug(p.brand) + '-' + spSlug(p.style_number);
    var colors = p.colors || [];
    var color  = colors[colorIdx] || colors[0] || null;
    var colorName = ((color && color.color_name) || '').replace(/_\d+$/, '');
    var isFr = /^\/fr(\/|$)/.test(location.pathname);

    var parts = [slug];
    if (colorName) parts.push(spSlug(colorName));
    if (qty && qty !== SP_SHARE_DEFAULT_QTY) parts.push(String(qty));

    var path = (isFr ? '/fr' : '') + '/b/' + parts.map(encodeURIComponent).join('/');
    return {
      url:       location.origin + path,
      pretty:    location.host.replace(/^www\./, '') + path,
      title:     [(p.brand || '') + ' ' + (p.style_number || ''), p.name || ''].join(' · ').replace(/\s+/g, ' ').trim(),
      colorName: colorName,
      qty:       qty || SP_SHARE_DEFAULT_QTY,
      // spSwatchUrl, not the raw column: a no_selection placeholder here
      // would ride onto the quote as the line's image.
      image:     (color && (color.mockup_front_url || spSwatchUrl(color))) || p.hero_image_url || '',
      productId: p.product_id,
      priceFrom: (typeof p.price_from === 'number' && p.price_from > 0) ? p.price_from : null
    };
  }

  // navigator.clipboard needs a secure context AND, on some browsers, a very
  // fresh user gesture. Fall back to the old selection trick rather than
  // failing silently — a share button that does nothing is worse than none.
  function spCopy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (e) { reject(e); }
    });
  }

  function spCanNativeShare(payload) {
    if (!navigator.share) return false;
    if (navigator.canShare && !navigator.canShare({ url: payload.url })) return false;
    return true;
  }

  function spNativeShare(payload) {
    return navigator.share({
      title: payload.title,
      text:  [payload.title, payload.colorName].filter(Boolean).join(' - '),
      url:   payload.url
    });
  }

  // ---- sharing a CUSTOMIZED design ---------------------------------------
  // /b/ carries product + colour + qty. Someone who uploaded artwork and
  // placed it in the customizer was sharing the naked blank — the least
  // interesting version of what they were looking at. /d/<token> carries the
  // design, and unfurls with the mockup /api/shop/compose already baked.
  //
  // The email gate sits on the SHARER, not the recipient: they have shown real
  // intent by uploading artwork, and a gate on the recipient is how a shared
  // link stops being opened. It buys the design a home on their contact record.

  var SP_SHARE_EMAIL_KEY = 'sp_share_email_v1';

  function spRememberedEmail() {
    try { return localStorage.getItem(SP_SHARE_EMAIL_KEY) || ''; } catch (e) { return ''; }
  }

  // Whatever the customizer currently has that is worth sharing, or null.
  //
  // The trigger is ARTWORK, not a cached mockup. This used to also require
  // _dmczPreviewUrl[pid], which is only written by dmczPreviewOnGarment() —
  // an explicit action — and which dmczInvalidatePreview() wipes on every
  // edit: dragging the art, the size slider, the background key, changing
  // placement. So a customer who had clearly customized a garment saw no
  // "With my design" tab at all, because whether a mockup happens to be baked
  // is an implementation detail they cannot see. Missing bakes are now filled
  // in on demand when the tab is opened (spBakeDesign below).
  function spCurrentDesign() {
    if (typeof _dmczState === 'undefined' || !_dmczState) return null;
    var st = _dmczState;
    var out = [];
    (st.placements || []).forEach(function (pid) {
      var up = (st.uploads || {})[pid];
      if (!up || !up.path) return;
      var mock = _dmczPreviewUrl[pid] || null;
      var b = (st.boxes || {})[pid];
      var box = null;
      if (b && typeof b.w === 'number') {
        // Canvas stores 0–100 CENTER coords; the CRM (and compose) speak 0–1
        // TOP-LEFT. Same conversion as dmczBoxToCompose in the add handler.
        var halfH = (b.w / 100) * (up.ar || 1) / 2;
        var c01 = function (v) { return Math.max(0, Math.min(1, v)); };
        box = { x: c01((b.x - b.w / 2) / 100), y: c01(b.y / 100 - halfH), w: c01(b.w / 100) };
      }
      out.push({
        placement: pid, design_path: up.path, mockup_url: mock, box: box,
        ar: up.ar || 1, signed_url: up.signed_url || null,
        // Per design. The row-level remove_bg below stays populated for
        // readers that predate this, but it can only describe one print.
        remove_bg: dmczRemoveBgFor(pid),
        remove_bg_color: dmczRemoveBgFor(pid) ? dmczBgKeyFor(pid) : null
      });
    });
    if (!out.length) return null;
    return {
      designs: out,
      unbaked: out.filter(function (d) { return !d.mockup_url; }).length,
      decoration_method: st.method || 'DTG',
      placements: (st.placements || []).slice(),
      // Legacy row-level fields — the FIRST keyed placement, so a reader that
      // only understands one flag gets a true statement about one of the
      // prints rather than a made-up one about all of them.
      remove_bg: out.some(function (d) { return d.remove_bg; }),
      remove_bg_color: (out.find(function (d) { return d.remove_bg; }) || {}).remove_bg_color || null
    };
  }

  // Compose the placements that have artwork but no baked mockup. Same
  // endpoint and same box maths the Add-to-quote path uses, so a share and an
  // order produce byte-identical renders (the cache path is a hash of the
  // inputs, so this is usually a cache hit rather than fresh sharp work).
  function spBakeDesign(design) {
    var color = (_detailProduct && _detailProduct.colors || [])[_detailColorIdx] || {};
    if (!color.color_id) return Promise.reject(new Error('no colour'));
    var jobs = design.designs.map(function (d) {
      if (d.mockup_url) return Promise.resolve(d);
      return fetch(DMCZ_COMPOSE_API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          color_id: color.color_id,
          placement: d.placement,
          design_path: d.design_path,
          design_url: d.signed_url || null,
          box: d.box || { x: 0.37, y: 0.28, w: 0.26 },
          remove_bg: design.remove_bg,
          remove_bg_color: design.remove_bg_color,
          session_id: (function () { try { return localStorage.getItem('singhsCartId_v1'); } catch (e) { return null; } })()
        })
      }).then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) {
          var url = j && (j.mockup_url || j.url);
          if (!url) throw new Error((j && j.error) || 'compose failed');
          // Cache it the same place the preview does, so Add to quote reuses
          // this render instead of paying for it twice.
          _dmczPreviewUrl[d.placement] = url;
          d.mockup_url = url;
          return d;
        });
    });
    return Promise.all(jobs).then(function () { return design; });
  }

  function spDesignShareUrl(token) {
    var isFr = /^\/fr(\/|$)/.test(location.pathname);
    return location.origin + (isFr ? '/fr' : '') + '/d/' + encodeURIComponent(token);
  }

  // POST the design, get a token back. Resolves { url } or rejects with a
  // message already in the customer's language.
  function spCreateDesignShare(payload, design, email, name) {
    return fetch('https://singhsprint-crm.vercel.app/api/shop/design-share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: payload.productId,
        color_id: (function () {
          var p = _detailProduct, c = (p && p.colors || [])[_detailColorIdx];
          return c ? c.color_id : null;
        })(),
        // Denormalised for the unfurl. /d/ must be able to title itself from
        // the share row alone — /api/catalog is too slow on a cold lambda for
        // a link-preview crawler to wait on.
        brand: (_detailProduct && _detailProduct.brand) || null,
        style_number: (_detailProduct && _detailProduct.style_number) || null,
        product_name: (_detailProduct && _detailProduct.name) || null,
        color_name: (function () {
          var p = _detailProduct, c = (p && p.colors || [])[_detailColorIdx];
          return c ? String(c.color_name || '').replace(/_\d+$/, '') : null;
        })(),
        qty: payload.qty,
        decoration_method: design.decoration_method,
        placements: design.placements,
        // The API refuses a share with no mockup, by design. Anything still
        // unbaked at this point failed to compose and would be a hollow entry.
        designs: design.designs
          .filter(function (d) { return !!d.mockup_url; })
          .map(function (d) {
            return { placement: d.placement, design_path: d.design_path, mockup_url: d.mockup_url, box: d.box };
          }),
        remove_bg: design.remove_bg,
        remove_bg_color: design.remove_bg_color,
        email: email,
        contact_name: name || null,
        session_id: (function () { try { return localStorage.getItem('singhsCartId_v1'); } catch (e) { return null; } })()
      })
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j || {} }; })
                     .catch(function () { return { ok: r.ok, j: {} }; });
    }).then(function (res) {
      if (res.ok && res.j.token) {
        try { localStorage.setItem(SP_SHARE_EMAIL_KEY, email); } catch (e) {}
        return { url: spDesignShareUrl(res.j.token), token: res.j.token };
      }
      var reason = res.j.reason;
      var msg = reason === 'email_required'
        ? spShareT('cat.share.bademail', 'That email doesn’t look right.')
        : reason === 'rate_limited'
          ? spShareT('cat.share.toomany', 'Too many links just now - try again shortly.')
          : spShareT('cat.share.failed', 'Could not create the link. Try again.');
      throw new Error(msg);
    });
  }

  // Restore a shared design into the modal. "View, then quote it": placements,
  // colour, qty and the baked mockups come back so the recipient can add it to
  // a quote, but the raw artwork is never handed over — the GET projection
  // returns storage keys, not signed URLs, so there is nothing to re-download
  // and nothing to reposition.
  function spApplySharedDesign(share) {
    if (!share || !Array.isArray(share.designs)) return;
    // From here the customizer is in shared mode: no resize, no key-out, no
    // remove-X on the artwork. Cleared by initDmczCustomizer (another product)
    // or by spExitSharedDesign (the recipient chose to start their own).
    _dmczSharedLock = true;
    var label = spShareT('cat.share.shareddesign', 'Shared design');
    _dmczState.method = dmczEmbroideryOnly(_detailProduct) ? 'Embroidery' : (share.decoration_method || 'DTG');
    _dmczState.placements = (share.placements || []).slice();
    _dmczState.bgKeys = {};
    share.designs.forEach(function (d) {
      if (!d || !d.placement) return;
      // Per-design when the share carries it; otherwise fall back to the
      // row-level pair, which is all an older share has.
      var dk = d.remove_bg
        ? (d.remove_bg_color || 'auto')
        : (d.remove_bg === false ? 'off'
           : (share.remove_bg ? (share.remove_bg_color || 'auto') : 'off'));
      dmczSetBgKeyFor(d.placement, dk);
      if (_dmczState.placements.indexOf(d.placement) < 0) _dmczState.placements.push(d.placement);
      // Seeding uploads + _dmczPreviewUrl is what makes the rest of the modal
      // work unchanged: Add to quote builds placement_designs from uploads[],
      // and skips a fresh compose because the preview URL is already there.
      if (d.design_path) {
        _dmczState.uploads[d.placement] = { path: d.design_path, signed_url: '', filename: label, ar: 1 };
      }
      if (d.mockup_url) _dmczPreviewUrl[d.placement] = d.mockup_url;
      // Seed the box, or the design MOVES the first time anything re-bakes.
      // The share stores compose-space coords (0–1, TOP-LEFT); the canvas and
      // every re-bake read _dmczState.boxes, which is 0–100 CENTER. Without
      // this the restored share showed its baked mockup in the right place,
      // and then the moment the recipient changed colour it re-composed from
      // renderDmczPreview's DEFAULT preset box — so the artwork jumped to the
      // preset position and stayed there. Exact inverse of dmczBoxToCompose.
      if (d.box && typeof d.box.w === 'number') {
        var wC = d.box.w * 100;
        _dmczState.boxes[d.placement] = {
          x: d.box.x * 100 + wC / 2,
          y: d.box.y * 100 + (wC * 1) / 2,   // ar is 1 for a restored share: we
                                             // have no bitmap to measure, and
                                             // the bake carries the true shape.
          w: wC
        };
      }
    });
    // Say plainly that this is somebody's design, not a blank they happened
    // to land on. Without it the recipient sees a normal product modal that
    // just happens to have artwork on it, and nothing connects it to the link
    // they were sent.
    try {
      var head = document.querySelector('.detail-modal__head') ||
                 (document.getElementById('detailModalTitle') || {}).parentNode;
      if (head && !document.getElementById('spSharedBanner')) {
        var tS = (typeof SP_LANG !== 'undefined' && SP_LANG.t) ? SP_LANG.t : function(){ return ''; };
        var who = share.designs.filter(function (d) { return d && d.mockup_url; })[0] || {};
        var bar = document.createElement('div');
        bar.id = 'spSharedBanner';
        bar.className = 'sp-shared-banner';
        bar.innerHTML =
          (who.mockup_url ? '<img class="sp-shared-banner__thumb" src="' + esc(who.mockup_url) + '" alt="">' : '') +
          '<div class="sp-shared-banner__txt">' +
            '<div class="sp-shared-banner__t">' + esc(tS('cat.share.sharedwithyou') || 'A design was shared with you') + '</div>' +
            '<div class="sp-shared-banner__s">' + esc(tS('cat.share.sharedwithyousub') || 'Change the colour, placement or quantity - the artwork stays as it was sent.') + '</div>' +
          '</div>';
        head.parentNode.insertBefore(bar, head.nextSibling);
      }
    } catch (e) {}

    // Point the stage at a placement we can actually show a composite for, so
    // the design is on screen the moment the modal opens.
    var firstBaked = (share.designs.filter(function (d) { return d && d.mockup_url; })[0] || {}).placement;
    if (firstBaked) _dmczState.activePreview = firstBaked;
    try { renderDmczMethods(); renderDmczPlacements(); renderDmczUploads(); renderDmczPreview(); refreshDmczPrice(); } catch (e) {}
    // Open the drawer — the design IS the thing they were sent, so it should
    // not be behind a click.
    try {
      var body = document.getElementById('dmczCustomizeBody');
      if (body && !body.classList.contains('open')) dmczToggleCustomize();
    } catch (e) {}
  }

  // ---- the preview popover ------------------------------------------------

  var _spSharePayload = null;

  function spPriceLine(payload, price) {
    var bits = [];
    if (payload.colorName) bits.push(payload.colorName);
    if (price != null) {
      bits.push(spShareT('cat.share.fromunit', 'from ${p}/unit at {n}')
                  .replace('{p}', '$' + price.toFixed(2))
                  .replace('{n}', String(payload.qty)));
    }
    return bits.join(' · ');
  }

  function spRenderSharePop(payload) {
    var pop = document.getElementById('spSharePop');
    if (!pop) return;
    var design = spCurrentDesign();
    var mode = (payload._mode === 'design' && design) ? 'design' : 'blank';
    payload._mode = mode;

    // The choice only exists when there is something to choose. A customer who
    // hasn't uploaded artwork never sees a tab strip explaining an option they
    // don't have.
    var tabs = design
      ? '<div class="sp-sharepop__tabs" role="tablist">' +
          '<button type="button" role="tab" class="sp-sharepop__tab' + (mode === 'blank' ? ' is-on' : '') + '" data-mode="blank" aria-selected="' + (mode === 'blank') + '">' +
            esc(spShareT('cat.share.tab.blank', 'This blank')) + '</button>' +
          '<button type="button" role="tab" class="sp-sharepop__tab' + (mode === 'design' ? ' is-on' : '') + '" data-mode="design" aria-selected="' + (mode === 'design') + '">' +
            esc(spShareT('cat.share.tab.design', 'With my design')) + '</button>' +
        '</div>'
      : '';

    var shared = payload._designUrl || null;

    // Artwork present but not yet composed: bake before showing the preview,
    // rather than hiding the option. One-shot per open — payload._baking stops
    // the re-render this triggers from starting a second round.
    if (mode === 'design' && design.unbaked && !payload._bakeFailed) {
      if (!payload._baking) {
        payload._baking = true;
        spBakeDesign(design).then(function () {
          payload._baking = false;
          if (_spSharePayload === payload) spRenderSharePop(payload);
        }).catch(function (e) {
          payload._baking = false;
          payload._bakeFailed = (e && e.message) || 'compose failed';
          if (_spSharePayload === payload) spRenderSharePop(payload);
        });
      }
      pop.innerHTML = tabs +
        '<div class="sp-sharepop__k">' + esc(spShareT('cat.share.theyllsee', "They'll see this")) + '</div>' +
        '<div class="sp-prev sp-prev--busy">' +
          '<div class="sp-prev__spin" aria-hidden="true"></div>' +
          '<div class="sp-prev__txt"><div class="sp-prev__t">' +
            esc(spShareT('cat.share.baking', 'Preparing your mockup…')) + '</div>' +
            '<div class="sp-prev__s">' + esc(spShareT('cat.share.bakingsub', 'Rendering your artwork onto the garment.')) + '</div>' +
          '</div>' +
        '</div>';
      pop.querySelectorAll('.sp-sharepop__tab').forEach(function (b) {
        b.addEventListener('click', function () {
          payload._mode = b.getAttribute('data-mode');
          spRenderSharePop(payload);
        });
      });
      return;
    }

    var img, sub, urlLine, title;
    if (mode === 'design') {
      var first = design.designs.filter(function (d) { return !!d.mockup_url; })[0] || design.designs[0];
      img   = (first && first.mockup_url) || payload.image;
      title = payload.title + ' - ' + spShareT('cat.share.customized', 'customized');
      sub   = design.designs.map(function (d) { return spPlacementLabel(d.placement); }).join(' + ');
      urlLine = shared || (location.host.replace(/^www\./, '') + '/d/…');
    } else {
      img = imgUrl(payload.image, 160);
      title = payload.title;
      sub = spPriceLine(payload, payload.priceFrom);
      urlLine = payload.pretty;
    }

    var preview =
      '<div class="sp-sharepop__k">' + esc(spShareT('cat.share.theyllsee', "They'll see this")) + '</div>' +
      '<div class="sp-prev">' +
        (img ? '<img class="sp-prev__img" src="' + esc(img) + '" alt="" loading="lazy">' : '') +
        '<div class="sp-prev__txt">' +
          '<div class="sp-prev__t">' + esc(title) + '</div>' +
          '<div class="sp-prev__s" id="spPrevSub">' + esc(sub) + '</div>' +
          '<div class="sp-prev__d" id="spPrevUrl">' + esc(urlLine) + '</div>' +
        '</div>' +
      '</div>';

    var action;
    if (mode === 'design' && !shared) {
      var remembered = spRememberedEmail();
      action =
        (payload._bakeFailed
          ? '<div class="sp-gate__err">' + esc(spShareT('cat.share.bakefail', 'Could not render the mockup. Share the blank instead, or try again.')) + '</div>'
          : '') +
        '<label class="sp-gate__lab" for="spShareEmail">' + esc(spShareT('cat.share.emaillabel', 'Your email')) + '</label>' +
        '<input class="sp-gate__in" id="spShareEmail" type="email" inputmode="email" autocomplete="email" ' +
          'placeholder="you@company.com" value="' + esc(remembered) + '">' +
        '<div class="sp-gate__why">' + esc(spShareT('cat.share.emailwhy', 'So we can save this design to your file and pick it up when you order.')) + '</div>' +
        '<div class="sp-gate__err" id="spShareErr" role="alert" hidden></div>' +
        '<button type="button" class="sp-sharepop__copy" id="spShareCreate">' +
          '<span>' + esc(spShareT('cat.share.createlink', 'Create link')) + '</span></button>';
    } else {
      // No "More sharing options" row. This popover only ever renders on
      // desktop, and Chrome on macOS — Chrome 150, tested on the shop's own
      // machine — reports navigator.share as a function, answers
      // canShare({url}) with true, accepts the call, and RESOLVES the promise
      // without ever presenting a share sheet. The page cannot even detect the
      // failure: a resolve is indistinguishable from a real share. A control
      // that silently does nothing is worse than no control, and on desktop
      // the clipboard is the honest primitive anyway. Phones still get the
      // real OS sheet — they never open this popover.
      action =
        '<button type="button" class="sp-sharepop__copy" id="spShareCopy">' + SP_SHARE_ICON +
          '<span>' + esc(spShareT('cat.share.copy', 'Copy link')) + '</span></button>';
    }

    pop.innerHTML = tabs + preview + action;

    pop.querySelectorAll('.sp-sharepop__tab').forEach(function (b) {
      b.addEventListener('click', function () {
        payload._mode = b.getAttribute('data-mode');
        spRenderSharePop(payload);
      });
    });

    var copyBtn = document.getElementById('spShareCopy');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var btn = this;
        spCopy(mode === 'design' ? shared : payload.url).then(function () {
          btn.classList.add('is-done');
          btn.querySelector('span').textContent = spShareT('cat.share.copied', 'Link copied');
          clearTimeout(spRenderSharePop._tid);
          spRenderSharePop._tid = setTimeout(spCloseSharePop, 1100);
        }).catch(function () {});
      });
    }

    var create = document.getElementById('spShareCreate');
    if (create) {
      create.addEventListener('click', function () {
        var input = document.getElementById('spShareEmail');
        var err   = document.getElementById('spShareErr');
        var email = (input && input.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          if (err) { err.textContent = spShareT('cat.share.bademail', 'That email doesn’t look right.'); err.hidden = false; }
          if (input) input.focus();
          return;
        }
        if (err) err.hidden = true;
        create.disabled = true;
        create.querySelector('span').textContent = spShareT('cat.share.creating', 'Creating…');
        spCreateDesignShare(payload, design, email, null).then(function (r) {
          payload._designUrl = r.url;
          spRenderSharePop(payload);
        }).catch(function (e) {
          create.disabled = false;
          create.querySelector('span').textContent = spShareT('cat.share.createlink', 'Create link');
          if (err) { err.textContent = (e && e.message) || spShareT('cat.share.failed', 'Could not create the link. Try again.'); err.hidden = false; }
        });
      });
    }

    // Only the blank pane quotes a price, and only it can drift: p.price_from
    // was computed at whatever qty the catalog last fetched at, not at the
    // shared one. Correct it from the endpoint /b/ will itself use, so the
    // preview and the real unfurl cannot disagree.
    if (mode !== 'blank') return;
    fetch('https://singhsprint-crm.vercel.app/api/catalog?product_id=' +
          encodeURIComponent(payload.productId) + '&qty=' + encodeURIComponent(payload.qty) + '&limit=1')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var fresh = d && d.products && d.products[0];
        if (!fresh || _spSharePayload !== payload) return;
        var sub2 = document.getElementById('spPrevSub');
        if (sub2 && typeof fresh.price_from === 'number' && fresh.price_from > 0) {
          sub2.textContent = spPriceLine(payload, fresh.price_from);
        }
      })
      .catch(function () {});
  }

  function spCloseSharePop() {
    var pop = document.getElementById('spSharePop');
    var btn = document.getElementById('spShareBtn');
    if (pop) { pop.classList.remove('open'); pop.hidden = true; }
    if (btn) btn.setAttribute('aria-expanded', 'false');
    _spSharePayload = null;
    document.removeEventListener('click', spShareOutsideClick, true);
  }

  function spShareOutsideClick(e) {
    var pop = document.getElementById('spSharePop');
    var btn = document.getElementById('spShareBtn');
    if (!pop || pop.hidden) return;
    if (pop.contains(e.target) || (btn && btn.contains(e.target))) return;
    spCloseSharePop();
  }

  function spOpenSharePop(payload) {
    var pop = document.getElementById('spSharePop');
    var btn = document.getElementById('spShareBtn');
    if (!pop) return;
    _spSharePayload = payload;
    spRenderSharePop(payload);
    pop.hidden = false;
    // Flush layout, then add the class in the SAME tick. This used to sit in
    // requestAnimationFrame, which never fires while the tab is backgrounded
    // or occluded — so a click on SHARE left the popover hidden=false with no
    // .open class: invisible, and the next click read !hidden and closed it,
    // meaning two clicks did nothing. Reading offsetWidth gives the
    // transition a start value without depending on a frame being produced.
    void pop.offsetWidth;
    pop.classList.add('open');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    // Capture phase: the modal's own handlers stopPropagation in places.
    document.addEventListener('click', spShareOutsideClick, true);
  }

  // ---- entry points -------------------------------------------------------

  // Morph a button in place: matches how #qtyNote swaps between two states —
  // rewrite data-i18n AND write the text, so a later applyLang() agrees.
  function spFlashCopied(btn) {
    var label = btn.querySelector('span');
    if (!label) return;
    var oldKey = label.getAttribute('data-i18n');
    label.setAttribute('data-i18n', 'cat.share.copied');
    label.innerHTML = spShareT('cat.share.copied', 'Link copied');
    btn.classList.add('is-done');
    clearTimeout(spFlashCopied._tid);
    spFlashCopied._tid = setTimeout(function () {
      if (oldKey) label.setAttribute('data-i18n', oldKey);
      label.innerHTML = spShareT('cat.share.cta', 'Share');
      btn.classList.remove('is-done');
    }, 1600);
  }

  // showCartToast() hardcodes the "✓ Added to quote" lockup, so borrowing it
  // for a share produced "✓ Added to quote · Link copied" — which claims
  // something that did not happen. Same element, same CSS, own message.
  function spShareToast(msg) {
    var t = document.getElementById('cartToast');
    if (!t) return;
    t.innerHTML = '<strong>' + esc(msg) + '</strong>';
    t.classList.add('show');
    clearTimeout(showCartToast._tid);
    clearTimeout(spShareToast._tid);
    spShareToast._tid = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  // Decided by the DEVICE, not by whether navigator.share exists. Safari on
  // macOS implements the Web Share API, so keying off the API alone sent every
  // Mac straight to the system sheet — meaning the preview popover, the whole
  // point of this design, would never once have appeared on the machine the
  // shop actually works from.
  function spIsHandheld() {
    if (window.matchMedia && window.matchMedia('(hover:none) and (pointer:coarse)').matches) return true;
    return window.innerWidth < 560;
  }

  function spShareInvoke(payload, opts) {
    opts = opts || {};
    var handheld = spIsHandheld();
    // 2026-08-02 — a design is a CHOICE, and the OS sheet cannot present one.
    //
    // The handheld shortcut below returned before the popover was ever
    // considered, so on a phone the share button handed iOS payload.url — the
    // blank product page — even when the customer was looking at their own
    // artwork on the garment. The design-share feature (/d/<token>, the email
    // gate, the whole unfurl) was unreachable from a phone, which is where
    // most people share from. Reported with a screenshot of the iOS sheet
    // offering "Gildan 64000 · Unisex Softstyle" while a donkey design sat on
    // the shirt behind it.
    //
    // So the shortcut now yields when there is something to choose between.
    // Same principle spRenderSharePop already applies to its tab strip: the
    // choice only exists when there is a choice. Nothing changes for a
    // customer who hasn't uploaded anything — still straight to the OS sheet.
    var hasDesign = false;
    try { hasDesign = !!spCurrentDesign(); } catch (_) {}
    var needsChoice = hasDesign && !!opts.popover;

    // Phone: the OS sheet beats anything we could build, and it is the only
    // path that reaches iMessage / WhatsApp directly.
    if (handheld && spCanNativeShare(payload) && !needsChoice) {
      spNativeShare(payload).catch(function () {});
      return;
    }
    // From the modal: the preview. On a phone this is now reached only when a
    // design exists — the popover's own action still hands the CHOSEN url to
    // the native sheet, so the iMessage/WhatsApp path is kept, just after the
    // customer has said which thing they meant to send.
    if (opts.popover && (!handheld || needsChoice)) { spOpenSharePop(payload); return; }
    spCopy(payload.url).then(function () {
      if (opts.button) spFlashCopied(opts.button);
      else spShareToast('✓ ' + spShareT('cat.share.copied', 'Link copied'));
    }).catch(function () {});
  }

  // Modal header.
  function spShareToggle(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var btn = document.getElementById('spShareBtn');
    var pop = document.getElementById('spSharePop');
    if (pop && !pop.hidden) { spCloseSharePop(); return; }
    var p = (typeof _detailProduct !== 'undefined') ? _detailProduct : null;
    if (!p) return;
    var idx = (typeof _detailColorIdx !== 'undefined') ? _detailColorIdx : 0;
    // The modal's own quantity, never the catalogue's — the same distinction
    // dmczCurrentQty() exists to enforce.
    var el = document.getElementById('detailModalQtyInput');
    var n  = el ? parseInt(el.value, 10) : NaN;
    var qty = (Number.isFinite(n) && n > 0) ? n : SP_SHARE_DEFAULT_QTY;
    var payload = spSharePayload(p, idx, qty);
    if (payload) spShareInvoke(payload, { popover: true, button: btn });
  }
  window.spShareToggle = spShareToggle;

  // Card glyph — a quick grab, so no popover: native sheet or clipboard.
  function spShareCard(e, p, colorIdx) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var payload = spSharePayload(p, colorIdx, (typeof state !== 'undefined' && state.qty) || SP_SHARE_DEFAULT_QTY);
    if (payload) spShareInvoke(payload, { popover: false });
  }


  document.addEventListener('DOMContentLoaded', () => {
    // Initialise the qty slider from state.qty (may have been seeded from ?qty=…)
    setQty(state.qty, { silent: true });
    // Show the floating cart bar if items were added in a previous tab visit.
    renderCartBar();
    fetchPage();
    // Deep-link: ?product=<id> opens that product's detail modal directly, so a
    // click from the Designed-in-Montreal / Canadian collection lands on the
    // actual product card inside the catalog — not just the filtered list.
    (function openProductFromUrl() {
      try {
        var params = new URLSearchParams(location.search);
        var pid = params.get('product');
        // ?design=<token> is a shared CUSTOMIZED garment: the token knows its
        // own product, colour and qty, so resolve it first and let it supply
        // them. Falls through to the plain ?product= path if it 404s.
        var dtok = params.get('design');
        if (dtok && /^[A-Za-z0-9_-]{12,64}$/.test(dtok)) {
          fetch('https://singhsprint-crm.vercel.app/api/shop/design-share/' + encodeURIComponent(dtok))
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (share) {
              if (!share || !share.product_id) return;
              if (share.qty) { state.qty = share.qty; try { setQty(share.qty); } catch (e) {} }
              return fetch('https://singhsprint-crm.vercel.app/api/catalog?product_id=' +
                           encodeURIComponent(share.product_id) + '&qty=' + (share.qty || state.qty) + '&limit=1')
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (d) {
                  var p = d && d.products && d.products[0];
                  if (!p) return;
                  var idx = 0;
                  if (share.color_id) {
                    var f = (p.colors || []).findIndex(function (c) { return String(c.color_id) === String(share.color_id); });
                    if (f >= 0) idx = f;
                  }
                  openProductDetail(p, idx);
                  // After openProductDetail's own fat refetch has settled, or
                  // the seeded state gets overwritten by the reset it does.
                  setTimeout(function () { try { spApplySharedDesign(share); } catch (e) {} }, 700);
                });
            })
            .catch(function () {});
          return;
        }
        if (!pid) return;
        var wantColor = params.get('color') || '';
        fetch('https://singhsprint-crm.vercel.app/api/catalog?product_id=' + encodeURIComponent(pid) + '&qty=' + state.qty + '&limit=1')
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            var p = d && d.products && d.products[0];
            if (!p) return;
            // ?color= carries the colour a share link was created in. Match on
            // color_id first (what /b/ redirects with), then on the colour-name
            // slug so a hand-written link works too. Never on index: the slim
            // Algolia colors[] and this fat one are ordered differently, which
            // is the same reason openProductDetail re-finds by name after its
            // own refetch.
            var idx = 0;
            if (wantColor) {
              var want = spSlug(wantColor);
              var found = (p.colors || []).findIndex(function (c) {
                return String(c.color_id) === wantColor || spSlug(c.color_name) === want;
              });
              if (found >= 0) idx = found;
            }
            // A /b/ link at 1-5 opens as a single once the settings are in.
            spWhenSinglesKnown(function () {
              if (state.qty >= 1 && state.qty <= 5 && spSinglesNow()) { try { setQty(state.qty, { silent: true }); } catch (_) {} }
              openProductDetail(p, idx);
              spApplyUrlPlacement(p);
            });
          })
          .catch(function () {});
      } catch (e) {}
    })();
  });
