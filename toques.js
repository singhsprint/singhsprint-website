/* =========================================================================
 * /toques (FR /fr/tuques): the toque mailing's landing page (2026-12-04)
 * -------------------------------------------------------------------------
 * The page is a shell. Its headline, line, photos, deal banner and colours
 * come from the OS (GET /api/public/landing/toques), where the owner edits
 * them on the "Landing pages" screen (or Claude does, with the MCP tools).
 * The colours are the blank's in-stock colours by name; the OS never sends
 * the brand, style number or supplier, and neither does this page.
 *
 * A page turned off in the OS says it isn't up right now and links on.
 *
 * The order box (2026-12-04): under the deal banner, "Ends December 19 · 15
 * days left" (worked out here from the deal's last day, Montreal time, so a
 * cached page is right on the day; gone once the deal ends). Then a quantity
 * picker (from the OS: least 5, starts at 10) with "You get N toques" and one
 * line: green "[n] free included", amber "Add [x] more and get [n] free" or
 * grey "Get to 10 for a free one" (offerFor, the same rule as the OS's
 * lib/landing/spec offerFor). The button ("Get my mockup") fills the form's
 * quantity and takes them to it. All the words come from the OS.
 *
 * Visits: every load reports utm_* and ?mr= to /api/public/landing/toques/
 * visit. mr is the mailing recipient id the OS's mailing sender adds to our
 * links, so the mailing report can say who clicked.
 *
 * The form: name, email, how many (5 minimum), logo. Same wiring as
 * get-a-price.js: the logo uploads the moment it is picked (SP_UPLOADS, signed
 * URL, relay as fallback); the request goes to /api/inbound with
 * meta.source 'landing:toques', so the OS makes a lead ("Toque page: 25 pcs")
 * and tags the contact "Toque mailing"; then SP_LEAD.afterInbound for the
 * ad platforms. Honeypot sp_hp_7f3, sent as `website`.
 *
 * Pure helpers are on window.SP_TOQUES for scripts/check-toques-page.mjs.
 * ========================================================================= */
(function () {
  'use strict';

  var CRM = 'https://singhsprint-crm.vercel.app';
  var SLUG = 'toques';
  var CONTENT_API = CRM + '/api/public/landing/' + SLUG;
  var VISIT_API = CONTENT_API + '/visit';
  var INBOUND_API = CRM + '/api/inbound';
  var UPLOAD_URL_API = CRM + '/api/inbound/upload-url';
  var UPLOAD_RELAY_API = CRM + '/api/inbound/upload';
  var UPLOAD_MAX_BYTES = 15 * 1024 * 1024;
  var UPLOAD_WAIT_MS = 45000;
  // Toques are embroidered: the site minimum for embroidery is 10 (owner,
  // 2026-12-07). The OS landing config can raise it, never lower it below
  // the site minimum (the OS clamps what it serves).
  var MIN = 10;
  var EMAIL = 'sales@singhsprint.com';
  var PHONE = '(438) 544-3800';
  var PHONE_HREF = '4385443800';

  var T = {
    en: {
      colours: 'Colours in stock',
      off: "This page isn't up right now.",
      offMore: 'Browse our blanks or ask for a price.',
      offCatalog: 'See the catalogue', offQuote: 'Get a price', catalog: '/catalog', quote: '/quote',
      needName: 'Add your name.', needEmail: 'Add your email so we can send the mockup.', badEmail: 'That email looks incomplete.',
      needQty: 'Minimum ' + MIN + '.', needLogo: 'Add your logo, or email it to ' + EMAIL + '.',
      tooBig: 'That file is over 15 MB. Email it to ' + EMAIL + ' instead.',
      send: 'Get my mockup', sending: 'Sending…', sendingLogo: 'Sending your logo…',
      failed: "That didn't send. Try again, or email your logo to <a href=\"mailto:" + EMAIL + "\">" + EMAIL + '</a>.',
      pick: 'PNG, JPG, PDF or AI', files: ' files',
      doneH: "Got it. We'll send you a mockup.",
      doneP: 'We usually reply within the hour (9am-6pm). Questions? Call or text ' + PHONE + '.',
      sent: 'What you sent', qty: 'How many', name: 'Name', email: 'Email', logo: 'Logo',
      attached: 'Attached', noLogo: "Didn't upload. Email it to " + EMAIL + '.', freeRow: ' + {free} free'
    },
    fr: {
      colours: 'Couleurs en stock',
      off: "Cette page n'est pas en ligne pour le moment.",
      offMore: 'Voyez nos vêtements ou demandez un prix.',
      offCatalog: 'Voir le catalogue', offQuote: 'Demander un prix', catalog: '/fr/catalog', quote: '/fr/quote',
      needName: 'Ajoutez votre nom.', needEmail: 'Ajoutez votre courriel pour recevoir la maquette.', badEmail: 'Ce courriel semble incomplet.',
      needQty: 'Minimum ' + MIN + '.', needLogo: 'Ajoutez votre logo, ou envoyez-le à ' + EMAIL + '.',
      tooBig: 'Ce fichier dépasse 15 Mo. Envoyez-le plutôt à ' + EMAIL + '.',
      send: 'Recevoir ma maquette', sending: 'Envoi…', sendingLogo: 'Envoi de votre logo…',
      failed: "Ça n'a pas fonctionné. Réessayez, ou envoyez votre logo à <a href=\"mailto:" + EMAIL + "\">" + EMAIL + '</a>.',
      pick: 'PNG, JPG, PDF ou AI', files: ' fichiers',
      doneH: 'C’est reçu. On vous envoie une maquette.',
      doneP: 'On répond habituellement en moins d’une heure (9 h à 18 h). Des questions? Appelez ou textez au ' + PHONE + '.',
      sent: 'Ce que vous avez envoyé', qty: 'Quantité', name: 'Nom', email: 'Courriel', logo: 'Logo',
      attached: 'Joint', noLogo: "Pas reçu. Envoyez-le à " + EMAIL + '.', freeRow: ' + {free} en cadeau'
    }
  };

  // The order box's words until the OS answers (the OS's COPY_DEFAULTS).
  var COPY = {
    en: {
      cta: 'Get my mockup', ends_line: 'Ends {date} · {days} days left', ends_line_one: 'Ends {date} · 1 day left', ends_today: 'Ends today',
      you_get: 'You get {total} toques', free_included: '{free} free included', add_more: 'Add {more} more and get {free} free', get_to_ten: 'Get to {every} for a free one'
    },
    fr: {
      cta: 'Recevoir ma maquette', ends_line: 'Se termine le {date} · {days} jours restants', ends_line_one: 'Se termine le {date} · 1 jour restant', ends_today: 'Se termine aujourd’hui',
      you_get: 'Vous recevez {total} tuques', free_included: '{free} en cadeau', add_more: 'Ajoutez-en {more} et obtenez-en {free} en cadeau', get_to_ten: 'Passez à {every} pour en avoir une en cadeau'
    }
  };
  var EVERY = 10;
  var START = 10;

  // ---- pure ---------------------------------------------------------------
  function fill(t, vars) {
    return String(t == null ? '' : t).replace(/\{\s*([a-z_]+)\s*\}/gi, function (m, k) { return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m; });
  }
  function montrealToday(now) {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now || new Date()); }
    catch (e) { var d = now || new Date(); return d.toISOString().slice(0, 10); }
  }
  function daysLeft(endsOn, today) {
    function at(s) { var p = String(s).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
    return Math.round((at(endsOn) - at(today)) / 86400000);
  }
  function formatDate(endsOn, lang) {
    var p = String(endsOn).split('-').map(Number);
    try { return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(p[0], p[1] - 1, p[2], 12))); }
    catch (e) { return endsOn; }
  }
  // "Ends December 19 · 15 days left", or '' when there is no deal showing or it has ended.
  function countdownText(endsOn, active, copy, lang, now) {
    if (!active || !endsOn || !/^\d{4}-\d{2}-\d{2}$/.test(endsOn)) return '';
    var days = daysLeft(endsOn, montrealToday(now));
    if (days < 0) return '';
    var vars = { date: formatDate(endsOn, lang), days: days };
    return fill(days === 0 ? copy.ends_today : days === 1 ? copy.ends_line_one : copy.ends_line, vars);
  }
  // Same rule as the OS (lib/landing/spec offerFor). every = 10:
  //   10+ and 0-6 past the last 10 -> green "n free included"
  //   7-9 past the last 10         -> amber "Add x more and get n free"
  //   under 10 and not 7-9         -> grey "Get to 10 for a free one"
  function offerFor(qtyIn, every, active) {
    var qty = Math.max(0, Math.floor(Number(qtyIn) || 0));
    var step = Math.max(2, Math.floor(every) || EVERY);
    var free = active ? Math.floor(qty / step) : 0;
    var o = { qty: qty, free: free, total: qty + free, tone: null, key: null, vars: { total: qty, free: 0, more: 0, every: step } };
    if (!active) return o;
    var past = qty % step, close = Math.min(3, step - 1);
    if (past >= step - close) { o.tone = 'amber'; o.key = 'add_more'; o.vars = { total: o.total, free: free + 1, more: step - past, every: step }; }
    else if (qty >= step) { o.tone = 'green'; o.key = 'free_included'; o.vars = { total: o.total, free: free, more: 0, every: step }; }
    else { o.tone = 'grey'; o.key = 'get_to_ten'; o.vars = { total: o.total, free: 0, more: step - past, every: step }; }
    return o;
  }
  function offerLines(o, copy) {
    return { you_get: fill(copy.you_get, o.vars), line: o.key ? fill(copy[o.key], o.vars) : '', tone: o.tone };
  }

  function langOf(doc) {
    var l = String((doc && doc.documentElement && doc.documentElement.lang) || 'en').slice(0, 2).toLowerCase();
    return l === 'fr' ? 'fr' : 'en';
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }
  function validQty(v, min) { var n = Number(v); return Number.isFinite(n) && Math.floor(n) === n && n >= (min || MIN) && n <= 100000; }

  // utm_*, fbclid, gclid and mr from the link (kept for the session, the
  // same sp_ keys quote.js reads).
  function attributionFrom(search, store) {
    var out = {}, p;
    try { p = new URLSearchParams(search || ''); } catch (e) { p = null; }
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'mr'].forEach(function (k) {
      var v = p && p.get(k);
      try {
        if (v && store) store.setItem('sp_' + k, v);
        else if (!v && store) v = store.getItem('sp_' + k);
      } catch (e) { /* storage blocked */ }
      if (v) out[k] = String(v).slice(0, 200);
    });
    return out;
  }

  function visitBody(att, lang, path, referrer) {
    return {
      utm_source: att.utm_source || null, utm_medium: att.utm_medium || null,
      utm_campaign: att.utm_campaign || null, utm_content: att.utm_content || null,
      mr: att.mr || null, lang: lang, path: path || null, referrer: referrer || null
    };
  }

  // s: { lang, name, email, qty, uploads[], logoPicked, attribution, href, path, dealShown, honeypot, browserSession, attemptId }
  function buildPayload(s) {
    var ups = (s.uploads || []).filter(function (u) { return u && u.path; });
    var notes = [
      'Toque page (singhsprint.com' + (s.path || '/toques') + ')',
      'Quantity: ' + s.qty,
      s.free ? 'Free with the deal: ' + s.free + ' (' + (s.qty + s.free) + ' total)' : null,
      s.logoPicked ? (ups.length ? 'Logo attached' : 'Logo did not upload - ask them to email it') : 'No logo attached',
      s.dealShown ? 'Saw the deal banner: one free for every 10' : null
    ].filter(Boolean).join('\n');
    var att = s.attribution || {};
    return {
      kind: 'quote',
      contact_name: s.name,
      email: s.email,
      phone: null,
      service: 'embroidery',
      garment_source: 'we_supply',
      total_qty: s.qty,
      num_sides: 1,
      estimated_total: 0,
      notes: notes,
      cart_items: [],
      size_breakdown: {},
      designs: ups.map(function (u) { return { placement: null, cart_item_index: null, path: u.path, signed_url: u.signed_url || null, mime: u.mime || null, bytes: u.bytes || null }; }),
      design_path: ups.length ? ups[0].path : null,
      design_url: ups.length ? (ups[0].signed_url || null) : null,
      meta: {
        source: 'landing:' + SLUG,
        landing_slug: SLUG,
        landing_page: s.path || '/toques',
        products: ['Toques'],
        quantity: s.qty,
        free_qty: s.free || 0,
        deal_shown: !!s.dealShown,
        mailing_recipient: att.mr || null,
        lang: s.lang,
        attribution: att
      },
      source_url: s.href || null,
      browser_session: s.browserSession || null,
      attempt_id: s.attemptId || null,
      website: s.honeypot || null
    };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  window.SP_TOQUES = { T: T, MIN: MIN, COPY: COPY, langOf: langOf, validEmail: validEmail, validQty: validQty, attributionFrom: attributionFrom, visitBody: visitBody, buildPayload: buildPayload,
    fill: fill, daysLeft: daysLeft, montrealToday: montrealToday, countdownText: countdownText, offerFor: offerFor, offerLines: offerLines };

  // ---- upload (same flow as get-a-price.js) ---------------------------------
  function uploadOne(file) {
    if (window.SP_UPLOADS && typeof window.SP_UPLOADS.upload === 'function') {
      return window.SP_UPLOADS.upload(file, { page: 'toques' }).catch(function () { return uploadOneDirect(file); });
    }
    return uploadOneDirect(file);
  }
  function uploadOneDirect(file) {
    return fetch(UPLOAD_URL_API, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name || 'logo', mime: file.type || 'application/octet-stream', bytes: file.size })
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.upload_url) throw new Error('no-signed-url');
        return fetch(d.upload_url, { method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' }, body: file })
          .then(function (put) {
            if (!put.ok) throw new Error('put ' + put.status);
            return fetch(UPLOAD_URL_API + '/sign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: d.path }) })
              .then(function (sr) { return sr.ok ? sr.json() : null; })
              .then(function (sj) { return { path: d.path, signed_url: (sj && sj.signed_url) || '', mime: d.mime || file.type || null, bytes: file.size }; });
          });
      })
      .catch(function () {
        var fd = new FormData();
        fd.append('file', file);
        fd.append('kind', 'design');
        return fetch(UPLOAD_RELAY_API, { method: 'POST', body: fd }).then(function (r) { if (!r.ok) throw new Error('relay ' + r.status); return r.json(); });
      });
  }

  // ---- page ----------------------------------------------------------------
  function mount() {
    var root = document.getElementById('tq');
    if (!root) return;
    var lang = langOf(document);
    var t = T[lang];
    var store = (function () { try { return window.sessionStorage; } catch (e) { return null; } })();
    var att = attributionFrom(location.search, store);
    var dealShown = false;
    // The order box. Defaults until the OS answers.
    var copy = COPY[lang];
    var minQty = MIN, every = EVERY, dealOn = false, touched = false;
    var pick = document.getElementById('tqPick');
    var btn = document.getElementById('tqBtn');
    var less = document.getElementById('tqLess');
    var more = document.getElementById('tqMore');
    var jump = document.getElementById('tqJump');
    function pickQty() { var n = Math.floor(Number(pick && pick.value)); return Number.isFinite(n) && n > 0 ? n : minQty; }
    function setQty(n, from) {
      n = Math.max(minQty, Math.min(100000, Math.floor(Number(n)) || minQty));
      if (pick && from !== 'pick') pick.value = String(n);
      var fq = document.getElementById('tqQty');
      if (fq && from !== 'form') fq.value = String(n);
      paintOffer(n);
    }
    function paintOffer(n) {
      var o = offerFor(n, every, dealOn), l = offerLines(o, copy);
      var g = document.getElementById('tqGet'), gl = document.getElementById('tqGetLine');
      if (g) g.textContent = l.you_get;
      if (gl) { gl.textContent = l.line; gl.className = l.tone ? 'tq-tone-' + l.tone : ''; }
      // The same under the form's "How many?", so they see it where they send the logo.
      var fg = document.getElementById('tqFormGet');
      if (fg) fg.innerHTML = esc(l.you_get) + (l.line ? '<span class="' + (l.tone ? 'tq-tone-' + l.tone : '') + '">' + esc(l.line) + '</span>' : '');
      if (less) less.disabled = n <= minQty;
    }
    if (pick) {
      pick.addEventListener('input', function () { touched = true; var n = Math.floor(Number(pick.value)); if (Number.isFinite(n) && n >= minQty) setQty(n, 'pick'); else paintOffer(Math.max(minQty, n || 0)); });
      pick.addEventListener('blur', function () { setQty(pickQty()); });
    }
    if (less) less.addEventListener('click', function () { touched = true; setQty(pickQty() - 1); });
    if (more) more.addEventListener('click', function () { touched = true; setQty(pickQty() + 1); });
    if (jump) jump.addEventListener('click', function (e) {
      // Open the logo form with their quantity in it.
      e.preventDefault();
      setQty(pickQty());
      var box = document.getElementById('send');
      try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) { location.hash = 'send'; }
      var nm = document.getElementById('tqName');
      if (nm) setTimeout(function () { try { nm.focus({ preventScroll: true }); } catch (e3) { nm.focus(); } }, 400);
    });
    setQty(START);

    // The visit, once per load. Never blocks or breaks the page.
    try {
      fetch(VISIT_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
        body: JSON.stringify(visitBody(att, lang, location.pathname, document.referrer)) }).catch(function () {});
    } catch (e) { /* ignore */ }

    fetch(CONTENT_API, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d) render(d); else root.classList.add('tq-ready'); })
      .catch(function () { root.classList.add('tq-ready'); });

    function render(d) {
      if (d.enabled === false) { offline(); return; }
      var copy = (d.copy && d.copy[lang]) || (d.copy && d.copy.en) || null;
      if (copy && copy.headline) document.getElementById('tqH1').textContent = copy.headline;
      if (copy && copy.line) document.getElementById('tqLine').textContent = copy.line;

      var hero = document.getElementById('tqHero');
      if (d.hero && d.hero.url) {
        hero.innerHTML = '<img src="' + esc(d.hero.url) + '" alt="' + esc(d.hero.alt || '') + '" fetchpriority="high">';
        hero.hidden = false;
      } else hero.hidden = true;

      var deal = document.getElementById('tqDeal');
      var dealTxt = d.deal && d.deal.active && d.deal.text ? (d.deal.text[lang] || d.deal.text.en) : '';
      if (dealTxt) { deal.textContent = dealTxt; deal.hidden = false; dealShown = true; } else deal.hidden = true;

      // The order box: words, the picker's bounds, the deal's step, the countdown.
      var c = (d.copy && d.copy[lang]) || {};
      copy = {};
      Object.keys(COPY[lang]).forEach(function (k) { copy[k] = (typeof c[k] === 'string' && c[k]) ? c[k] : COPY[lang][k]; });
      dealOn = !!dealTxt;
      every = (d.deal && Number(d.deal.every) >= 2) ? Math.floor(Number(d.deal.every)) : EVERY;
      var o = d.order || {};
      minQty = Number(o.min) >= 1 ? Math.max(MIN, Math.floor(Number(o.min))) : MIN;
      var start = Number(o.default) >= minQty ? Math.floor(Number(o.default)) : Math.max(minQty, START);
      if (pick) pick.min = String(minQty);
      var fq = document.getElementById('tqQty');
      if (fq) { fq.min = String(minQty); }
      var count = document.getElementById('tqCount');
      var cd = countdownText(d.deal && d.deal.ends_on, dealOn, copy, lang);
      if (count) { count.textContent = cd; count.hidden = !cd; }
      if (jump) jump.textContent = copy.cta;
      if (btn) btn.textContent = copy.cta;
      setQty(touched ? pickQty() : start);

      var gal = document.getElementById('tqGallery');
      var others = (d.photos || []).filter(function (p) { return !d.hero || p.url !== d.hero.url; });
      if (others.length) {
        gal.querySelector('.tq-grid').innerHTML = others.map(function (p) {
          return '<figure><img src="' + esc(p.url) + '" alt="' + esc(p.alt || '') + '" loading="lazy"></figure>';
        }).join('');
        gal.hidden = false;
      } else gal.hidden = true;

      var col = document.getElementById('tqColours');
      if (d.colours && d.colours.length) {
        col.querySelector('.tq-sw').innerHTML = d.colours.map(function (c) {
          return '<li><span class="dot" style="background:' + esc(c.hex || '#b9b9b4') + '"></span>' + esc(c.name) + '</li>';
        }).join('');
        col.querySelector('h2').textContent = t.colours;
        col.hidden = false;
      } else col.hidden = true;
      root.classList.add('tq-ready');
    }

    function offline() {
      root.innerHTML = '<div class="tq-off"><h1>' + esc(t.off) + '</h1><p>' + esc(t.offMore) + '</p>' +
        '<div class="tq-off-cta"><a href="' + t.catalog + '">' + esc(t.offCatalog) + '</a><a href="' + t.quote + '">' + esc(t.offQuote) + '</a></div></div>';
      root.classList.add('tq-ready');
    }

    // ---- the form ----
    var form = document.getElementById('tqForm');
    if (!form) return;
    var msg = document.getElementById('tqMsg');
    var fileInput = document.getElementById('tqLogo');
    var fileName = document.getElementById('tqLogoName');
    var uploads = [];
    var busy = false;

    function setErr(key, text) {
      var f = form.querySelector('[data-f="' + key + '"]');
      if (!f) return;
      f.classList.toggle('bad', !!text);
      var e = f.querySelector('.tq-err');
      if (e) e.textContent = text || '';
    }

    var formQty = document.getElementById('tqQty');
    if (formQty) formQty.addEventListener('input', function () { var n = Math.floor(Number(formQty.value)); if (Number.isFinite(n) && n >= minQty) { touched = true; setQty(n, 'form'); } });

    fileInput.addEventListener('change', function () {
      var files = Array.prototype.slice.call(fileInput.files || [], 0, 3);
      var big = files.filter(function (f) { return f.size > UPLOAD_MAX_BYTES; });
      files = files.filter(function (f) { return f.size <= UPLOAD_MAX_BYTES; });
      setErr('logo', big.length ? t.tooBig : '');
      uploads = files.map(function (f) {
        var u = { file: f, result: null, done: false };
        u.promise = uploadOne(f).then(function (r) { u.result = r; u.done = true; return r; }).catch(function () { u.done = true; return null; });
        return u;
      });
      fileName.textContent = files.length ? (files.length === 1 ? files[0].name : files.length + t.files) : t.pick;
    });

    window.addEventListener('beforeunload', function (e) {
      if (busy || uploads.some(function (u) { return !u.done; })) { e.preventDefault(); e.returnValue = ''; }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      msg.hidden = true;
      var name = document.getElementById('tqName').value.trim();
      var email = document.getElementById('tqEmail').value.trim();
      var qtyRaw = document.getElementById('tqQty').value.trim();
      var qty = Number(qtyRaw);
      setErr('name', name ? '' : t.needName);
      setErr('email', !email ? t.needEmail : (validEmail(email) ? '' : t.badEmail));
      setErr('qty', validQty(qty, minQty) ? '' : 'Minimum ' + minQty + '.');
      setErr('logo', uploads.length ? '' : t.needLogo);
      if (!name || !validEmail(email) || !validQty(qty, minQty) || !uploads.length) {
        var bad = form.querySelector('.tq-row.bad input');
        if (bad) bad.focus();
        return;
      }
      busy = true;
      btn.disabled = true;
      btn.textContent = uploads.some(function (u) { return !u.done; }) ? t.sendingLogo : t.sending;
      var SPU = window.SP_UPLOADS || null;
      var attemptId = (SPU && SPU.newAttemptId) ? SPU.newAttemptId() : null;
      try { if (SPU && SPU.setContact) SPU.setContact({ email: email, name: name }); } catch (e1) {}
      var payload;
      Promise.race([
        Promise.all(uploads.map(function (u) { return u.promise; })),
        new Promise(function (res) { setTimeout(res, UPLOAD_WAIT_MS + Math.max(0, uploads.length - 1) * 20000); })
      ])
        .then(function () {
          var ok = uploads.filter(function (u) { return u.result && u.result.path; }).map(function (u) { return u.result; });
          payload = buildPayload({
            lang: lang, name: name, email: email, qty: qty, free: offerFor(qty, every, dealOn).free, uploads: ok, logoPicked: uploads.length > 0,
            attribution: att, href: location.href, path: location.pathname, dealShown: dealShown,
            honeypot: (form.querySelector('input[name="sp_hp_7f3"]') || {}).value || null,
            browserSession: (SPU && SPU.session) ? SPU.session() : null, attemptId: attemptId
          });
          return fetch(INBOUND_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true });
        })
        .then(function (r) {
          if (!r || !r.ok) throw new Error('inbound ' + (r && r.status));
          return r.json().catch(function () { return {}; });
        })
        .then(function (j) {
          try {
            if (window.SP_LEAD) window.SP_LEAD.afterInbound(j, { contentName: 'Toques', contentCategory: 'Toque page', numItems: qty, form: 'toques', user: { email: email, name: name } });
          } catch (err) { /* tracking never breaks the thank-you */ }
          busy = false;
          uploads = uploads.filter(function (u) { return !u.done; });
          thanks({ name: name, email: email, qty: qty, free: offerFor(qty, every, dealOn).free, logos: (payload.designs || []).length });
        })
        .catch(function (err) {
          try {
            if (SPU && SPU.reportFailure) {
              var m = /inbound (\d+)/.exec(String(err && err.message || ''));
              SPU.reportFailure(m ? 'http_error' : 'network_error', { attempt_id: attemptId, form: 'toques', status_code: m ? Number(m[1]) : null,
                error: String((err && err.message) || err).slice(0, 300), contact_name: name, email: email, payload: payload || null });
            }
          } catch (e2) {}
          busy = false;
          btn.disabled = false;
          btn.textContent = copy.cta || t.send;
          msg.innerHTML = t.failed;
          msg.hidden = false;
        });
    });

    function thanks(s) {
      var box = document.getElementById('tqFormBox');
      var rows = [[t.qty, String(s.qty) + (s.free ? fill(t.freeRow, { free: s.free }) : '')], [t.name, s.name], [t.email, s.email], [t.logo, s.logos ? t.attached : t.noLogo]];
      box.innerHTML = '<div class="tq-done"><h2 tabindex="-1" id="tqDone">' + esc(t.doneH) + '</h2><p>' + esc(t.doneP) + '</p>' +
        '<div class="tq-sent"><h3>' + esc(t.sent) + '</h3><dl>' +
        rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') +
        '</dl></div><a class="tq-call" href="tel:' + PHONE_HREF + '">' + esc(PHONE) + '</a></div>';
      try { box.scrollIntoView({ block: 'start' }); document.getElementById('tqDone').focus(); } catch (e) {}
    }
  }

  if (typeof document === 'undefined') return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
