// offer-popup.js — the free tote claim, on every page that matters.
// 2026-12-13: the free tee ended. The offer is a free tote with a first
// order: the visitor gives an email, the OS answers with a code, the code is
// shown here and waits for them on the quote page (localStorage sp_tote_claim).
// It only shows while a free-tote promo is the active one in the OS.
//
// 2026-11-15: phone first, email optional. A claim with a number or an email
// is a LEAD in the OS ("Free tee claim"), not a newsletter signup: five went
// unanswered in November because they were filed as signups. It fires the
// custom Meta event FreeTeeClaim, never Lead (Lead is a quote request).
//
// Was inline in index.html and nowhere else, so it only ever ran on the
// homepage: 33 captures in five months, not because it converted badly but
// because almost nobody was shown it. The Meta ads point at the landing
// pages, and those had no capture at all.
//
// Self-contained on purpose: injects its own CSS and markup so a page only
// has to include the script. Copy comes from lang.js (data-i18n) and can be
// overridden by the CRM promo row (data-promo), exactly as the inline
// version did — this is a move, not a rewrite of the wiring.
//
// Trigger is the earliest of: dwell, half-page scroll, or exit intent.
// On /quote it is exit-intent only — someone mid-build must never have a
// modal thrown over the form they are filling in.
//
// Opt out per page with <body data-no-offer-popup>.

(function () {
  'use strict';

  var PROMO_SLUG   = 'free-tote';
  var TOTE_API     = 'https://singhsprint-crm.vercel.app/api/promo/tote-code';
  var PROMO_API    = 'https://singhsprint-crm.vercel.app/api/promo';
  var toteRunning  = false;   // set once the OS says a free-tote promo is the active one
  var INBOUND_API  = 'https://singhsprint-crm.vercel.app/api/inbound';
  // 30s since 2026-12-11 (was 7s, and 15s before that). At 7s it asked for a
  // mobile number before the visitor had looked at one product. The scroll
  // trigger waits for SCROLL_AFTER_MS as well, for the same reason; exit
  // intent is unchanged and still fires at any time.
  var DWELL_MS     = 30000;
  var SCROLL_AFTER_MS = 12000;
  var SCROLL_PCT   = 0.5;
  var DISMISS_DAYS = 7;

  var path      = location.pathname.replace(/\/+$/, '') || '/';
  var isQuote   = /\/quote$/.test(path) || /\/quote\.html$/.test(path);
  var isFr      = path.indexOf('/fr/') === 0 || path === '/fr';
  var quoteHref = (isFr ? '/fr/quote' : '/quote');

  var optedOut = !!(document.body && document.body.hasAttribute('data-no-offer-popup'));

  // ---- dismissal -----------------------------------------------------
  function dismissed() {
    try {
      if (sessionStorage.getItem('popupClosed')) return true;
      var t = parseInt(localStorage.getItem('sp_popup_dismissed_at') || '0', 10);
      return !!t && (Date.now() - t) < DISMISS_DAYS * 24 * 3600 * 1000;
    } catch (_) { return false; }
  }
  // Already gave us an address this session? Then there is nothing to ask for.
  function alreadyCaptured() {
    try { return !!(sessionStorage.getItem('sp_lead_email') || sessionStorage.getItem('sp_lead_phone')); } catch (_) { return false; }
  }

  // Opened on demand (the quote page's "Get a free tote code"), even when it
  // would not open by itself: dismissed before, already captured, or on a
  // page that opts out of the automatic pop-up.
  var autoOk = !(dismissed() || alreadyCaptured());
  window.SP_TOTE_POPUP = {
    open: function () {
      if (!overlay) build();
      var f = overlay.querySelector('.sp-op-form'), d = overlay.querySelector('.sp-op-done'), sk = overlay.querySelector('.sp-op-skip');
      if (f && d && !d.hidden && !f.hidden) d.hidden = true;
      overlay.classList.add('show');
      var i = overlay.querySelector('input[name="email"]');
      if (i && f && !f.hidden) { try { i.focus(); } catch (_) {} }
      if (typeof window.spTrack === 'function') window.spTrack('popup_shown', { promo_slug: PROMO_SLUG, path: path, on_demand: true });
    }
  };

  // ---- styles --------------------------------------------------------
  var CSS = ''
    + '.sp-op-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:2147482000;display:none;align-items:center;justify-content:center;padding:24px}'
    + '.sp-op-overlay.show{display:flex}'
    + '.sp-op{background:#fff;color:#1a1a1a;border-radius:20px;max-width:480px;width:100%;padding:44px 36px;text-align:center;position:relative;font-family:Inter,-apple-system,system-ui,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.3)}'
    + '.sp-op-close{position:absolute;top:14px;right:14px;font-size:1.5rem;color:#aaa;cursor:pointer;background:none;border:none;line-height:1;padding:4px 8px}'
    + '.sp-op h3{font-family:"Playfair Display",Georgia,serif;font-size:1.7rem;font-weight:800;margin:0 0 8px;line-height:1.2}'
    + '.sp-op p{color:#666;font-size:.95rem;margin:0 0 22px;line-height:1.5}'
    + '.sp-op input{width:100%;padding:14px 16px;border:1.5px solid #e0e0e0;border-radius:12px;font-size:1rem;margin-bottom:12px;font-family:inherit;box-sizing:border-box}'
    + '.sp-op input:focus{outline:none;border-color:#1a1a1a}'
    + '.sp-op-cta{display:block;width:100%;text-align:center;padding:15px 24px;font-size:1.02rem;font-weight:700;border:none;border-radius:12px;background:#e8ff3c;color:#1a1a1a;cursor:pointer;font-family:inherit}'
    + '.sp-op-optin{display:flex;gap:10px;align-items:flex-start;text-align:left;font-size:.8rem;line-height:1.4;color:#555;margin:0 0 12px;cursor:pointer}'
    + '.sp-op-optin input{width:18px;height:18px;margin:1px 0 0;padding:0;flex:none;accent-color:#1a1a1a}'
    + '.sp-op-optin[hidden]{display:none}'
    + '.sp-op p.sp-op-fine{font-size:.72rem;color:#888;margin:-6px 0 12px;text-align:left;line-height:1.4}'
    + '.sp-op-err{font-size:.8rem;color:#c0392b;margin:-6px 0 10px;text-align:left}'
    + '.sp-op-err:empty{display:none}'
    + '.sp-op-done[hidden]{display:none}'
    + '.sp-op-skip[hidden],.sp-op-form[hidden]{display:none}'
    + '.sp-op p.sp-op-codeh{margin:0 0 4px;font-size:.78rem;text-transform:uppercase;letter-spacing:.08em;color:#888}'
    + '.sp-op p.sp-op-code{font-size:1.9rem;font-weight:800;letter-spacing:.06em;color:#15803d;margin:0 0 12px}'
    + '.sp-op a.sp-op-cta{text-decoration:none;box-sizing:border-box}'
    + '.sp-op-skip{display:block;margin:12px auto 0;font-size:.85rem;color:#aaa;cursor:pointer;background:none;border:none;font-family:inherit}'
    + '@media(max-width:520px){.sp-op{padding:36px 22px}.sp-op h3{font-size:1.42rem}}';

  // ---- markup --------------------------------------------------------
  var overlay;
  function build() {
    if (overlay) return;   // opened on demand before the timers armed
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    overlay = document.createElement('div');
    overlay.className = 'sp-op-overlay';
    overlay.id = 'popup';                       // keep the old id: closePopup() and any
    overlay.setAttribute('role', 'dialog');     // existing selectors still resolve
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML =
        '<div class="sp-op">'
      +   '<button class="sp-op-close" type="button" aria-label="Close">&times;</button>'
      +   '<h3 data-i18n="home.popup.h3" data-promo="popup-h3">Get a free tote with your first order</h3>'
      +   '<p data-i18n="home.popup.p">Enter your email for your code. We print your logo on a tote and add it to your order, on us.</p>'
      +   '<form class="sp-op-form" novalidate>'
      +     '<input type="email" name="email" placeholder="Email" data-i18n-placeholder="home.popup.email" aria-label="Email" required maxlength="200" autocomplete="email" inputmode="email">'
      +     '<div class="sp-op-err" role="alert"></div>'
      +     '<p class="sp-op-fine" data-i18n="home.popup.fine">We will also email you deals from Singhs Print now and then. Unsubscribe anytime.</p>'
      +     '<button type="submit" class="sp-op-cta" data-i18n="home.popup.cta" data-sp-track="popup_submit_lead">Get my free tote</button>'
      +   '</form>'
      +   '<div class="sp-op-done" hidden>'
      +     '<p class="sp-op-codeh" data-i18n="home.popup.codeh">Your code</p>'
      +     '<p class="sp-op-code"></p>'
      +     '<p data-i18n="home.popup.codep">It is saved for you. Add your items and the tote is waiting on your quote.</p>'
      +     '<a class="sp-op-cta sp-op-go" data-i18n="home.popup.go">Start my order</a>'
      +   '</div>'
      +   '<button class="sp-op-skip" type="button" data-i18n="home.popup.skip">Maybe later</button>'
      + '</div>';
    document.body.appendChild(overlay);

    overlay.querySelector('.sp-op-close').addEventListener('click', close);
    overlay.querySelector('.sp-op-skip').addEventListener('click', skip);
    overlay.querySelector('.sp-op-form').addEventListener('submit', submit);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('show')) close();
    });

    // Paint the slots this markup owns. It is injected after both lang.js
    // and promo.js have already swept the document, so neither would touch
    // it on its own: lang.js exposes applyLang(), and promo.js only re-runs
    // on the sp-lang-change event, which is the handle it gives us.
    try { if (window.SP_LANG && window.SP_LANG.applyLang) window.SP_LANG.applyLang(); } catch (_) {}
    try { document.dispatchEvent(new CustomEvent('sp-lang-change', {
      detail: { lang: (window.SP_LANG && window.SP_LANG.getLang) ? window.SP_LANG.getLang() : 'en' }
    })); } catch (_) {}
  }

  function show() {
    if (!overlay || overlay.classList.contains('show') || dismissed()) return;
    // Only while the free tote is the promo that is running.
    if (!toteRunning) return;
    // Someone already building a quote is not interrupted.
    if (isQuote) {
      try {
        var c = JSON.parse(sessionStorage.getItem('singhsCart_v1') || '{}');
        if (c && c.items && c.items.length) return;
      } catch (_) {}
    }
    overlay.classList.add('show');
    var i = overlay.querySelector('input[name="email"]');
    if (i && window.matchMedia && window.matchMedia('(min-width:768px)').matches) i.focus();
    if (typeof window.spTrack === 'function') {
      window.spTrack('popup_shown', { promo_slug: PROMO_SLUG, path: path });
    }
  }

  function close() {
    if (overlay) overlay.classList.remove('show');
    try {
      sessionStorage.setItem('popupClosed', '1');
      localStorage.setItem('sp_popup_dismissed_at', String(Date.now()));
    } catch (_) {}
  }

  // "Maybe later": nothing is attached. The same offer is on the quote page.
  function skip() { close(); }

  var busy = false;
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    var form  = e.target;
    var err   = form.querySelector('.sp-op-err');
    var btn   = form.querySelector('.sp-op-cta');
    var email = ((form.querySelector('input[name="email"]') || {}).value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (err) err.textContent = isFr ? 'Entrez une adresse courriel valide.' : 'Enter a valid email address.';
      return;
    }
    if (err) err.textContent = '';
    busy = true; if (btn) btn.disabled = true;
    var fail = function (msg) {
      busy = false; if (btn) btn.disabled = false;
      if (err) err.textContent = msg || (isFr ? 'Ça n\'a pas fonctionné. Réessayez dans un instant.' : 'That did not work. Try again in a moment.');
    };
    // The OS makes the code, and says no when the email has ordered before.
    fetch(TOTE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, lang: isFr ? 'fr' : 'en' }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok || !j.code) { fail(j && j.error); return; }
        busy = false;
        var slug = (document.body && document.body.getAttribute('data-promo-slug')) || PROMO_SLUG;
        try {
          sessionStorage.setItem('sp_lead_email', email);
          localStorage.setItem('sp_tote_claim', JSON.stringify({ code: String(j.code), email: email.toLowerCase(), at: Date.now() }));
        } catch (_) {}
        // Meta: a claim is its own event, never Lead. Pixel and server copy
        // share one event id so Meta counts it once.
        try {
          var claimId = (window.SP_META && window.SP_META.newEventId) ? window.SP_META.newEventId() : ('ftc-' + Date.now());
          var claimData = { content_name: 'Free tote claim', promo_slug: slug };
          if (typeof window.fbq === 'function') window.fbq('trackCustom', 'FreeToteClaim', claimData, { eventID: claimId });
          if (window.SP_META && window.SP_META.send) window.SP_META.send('FreeToteClaim', claimId, claimData);
        } catch (_) {}
        try {
          fetch(INBOUND_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind: 'other',
              email: email,
              phone: null,
              notes: 'Popup capture - visitor got a free tote code (first order).',
              cart_items: [],
              size_breakdown: {},
              meta: { popup_capture: true, promo_slug: slug, source: 'offer_popup', source_path: path },
              source_url: location.href
            }),
            keepalive: true
          }).catch(function () {});
        } catch (_) {}
        // Said on the form: this email also joins the mailing list.
        if (window.SP_MAILING) {
          window.SP_MAILING.subscribe({ source: 'popup', email: email, email_optin: true });
        }
        if (typeof window.spTrack === 'function') {
          window.spTrack('popup_submit', { promo_slug: slug, path: path, email_optin: true });
        }
        try { sessionStorage.setItem('popupClosed', '1'); } catch (_) {}
        // Show the code. On /quote they stay where they are; elsewhere the
        // button takes them to the quote page, where the code is waiting.
        form.hidden = true;
        var sk = overlay.querySelector('.sp-op-skip'); if (sk) sk.hidden = true;
        var done = overlay.querySelector('.sp-op-done');
        if (done) {
          done.hidden = false;
          done.querySelector('.sp-op-code').textContent = String(j.code);
          var go = done.querySelector('.sp-op-go');
          if (isQuote) {
            go.textContent = isFr ? 'Continuer' : 'Continue';
            var cp = done.querySelector('[data-i18n="home.popup.codep"]');
            if (cp) { cp.removeAttribute('data-i18n'); cp.textContent = isFr ? 'Le sac est ajouté à votre commande, avec votre logo.' : 'The tote is on your order now, with your logo on it.'; }
            go.removeAttribute('data-i18n');
            go.addEventListener('click', function (ev) { ev.preventDefault(); close(); });
            try { document.dispatchEvent(new CustomEvent('sp-tote-claim')); } catch (_) {}
          } else {
            go.setAttribute('href', quoteHref);
          }
        }
      })
      .catch(function () { fail(); });
  }

  // ---- triggers ------------------------------------------------------
  function arm() {
    build();
    var fired = false;
    // Someone with a product open, or with pieces already in the cart, is
    // mid-build exactly as much as someone on /quote — and /quote is
    // exit-intent only for that reason. Measured on production 2026-10-17:
    // the 7s dwell fired over an open product modal on the fourth add of a
    // five-piece order, and the customer had to find "Maybe later" before
    // they could press "Add to quote". So: with a product modal open, the
    // dwell and scroll triggers wait and try again; with anything in the
    // cart, they stand down and only exit intent remains.
    function midBuild() {
      try {
        var m = document.getElementById('detailModal');
        if (m && m.classList.contains('open')) return 'modal';
        var c = JSON.parse(sessionStorage.getItem('singhsCart_v1') || '{"items":[]}');
        if (c && c.items && c.items.length) return 'cart';
      } catch (_) {}
      return '';
    }
    function fire(viaExit) {
      if (fired) return;
      if (!viaExit) {
        var why = midBuild();
        if (why === 'cart') { teardownSoft(); return; }
        if (why === 'modal') { if (timer) clearTimeout(timer); timer = setTimeout(fire, DWELL_MS); return; }
      }
      fired = true; teardown(); show();
    }

    var timer = null;
    var armedAt = Date.now();
    function onScroll() {
      if (Date.now() - armedAt < SCROLL_AFTER_MS) return;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && (window.scrollY / h) >= SCROLL_PCT) fire();
    }
    function onExit(e) { if (e.clientY <= 0) fire(true); }
    function teardown() {
      teardownSoft();
      document.removeEventListener('mouseout', onExit);
    }
    // Drop dwell and scroll, keep exit intent.
    function teardownSoft() {
      if (timer) clearTimeout(timer);
      timer = null;
      window.removeEventListener('scroll', onScroll);
    }

    // Exit intent everywhere it exists; on /quote it is the ONLY trigger.
    document.addEventListener('mouseout', onExit);
    if (!isQuote) {
      timer = setTimeout(fire, DWELL_MS);
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  function start() {
    try {
      fetch(PROMO_API, { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var slug = String((j && j.promo && j.promo.slug) || '').toLowerCase();
        toteRunning = slug.indexOf('free-tote') === 0;
        if (toteRunning && autoOk && !optedOut) arm();
      }).catch(function () {});
    } catch (_) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
