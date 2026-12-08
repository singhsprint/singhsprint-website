#!/usr/bin/env node
/**
 * check-toques-page.mjs — /toques and /fr/tuques, the toque mailing page.
 *
 * Holds:
 *   T1-T6  the two pages: noindex, each other's hreflang, same structure
 *          (every id on one is on the other), the shop number and email,
 *          no French page left in English.
 *   B1-B3  never the blank's brand, style number or supplier, never a
 *          supplier image host, never the wrong number or "honestly".
 *   P1-P9  toques.js: the OS content API, the visit beacon with utm_* and
 *          mr, the request it sends to /api/inbound (landing:toques, the
 *          quantity, the logo, the mailing recipient), and the checks on
 *          name, email, quantity (5+) and logo.
 *   O1-O9  the order box: the owner's free-toque table at 5-27 (same rule as
 *          the OS), the countdown and when it hides, the button text,
 *          the picker (min 10, starts at 10), the quantity it sends.
 *   W1-W3  the French mirror skips toques.html, the sticky bar skips the
 *          page, no French mirror of it at fr/toques.html.
 *
 * Run: node scripts/check-toques-page.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8')
let pass = 0, fail = 0
const ok = (id, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ok  ${id}`) } else { fail++; console.log(`FAIL  ${id}${detail ? ' — ' + detail : ''}`) }
}

const en = read('toques.html'), fr = read('fr/tuques.html'), js = read('toques.js')
const ids = (h) => [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).sort().join(',')
const visible = (h) => h.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')

ok('T1 both pages are noindex', /<meta name="robots" content="noindex/.test(en) && /<meta name="robots" content="noindex/.test(fr))
ok('T2 hreflang pairs /toques with /fr/tuques on both', [en, fr].every((h) => h.includes('hreflang="en" href="https://www.singhsprint.com/toques"') && h.includes('hreflang="fr" href="https://www.singhsprint.com/fr/tuques"')))
ok('T3 canonicals', en.includes('rel="canonical" href="https://www.singhsprint.com/toques"') && fr.includes('rel="canonical" href="https://www.singhsprint.com/fr/tuques"'))
ok('T4 same structure in both languages', ids(en) === ids(fr), `${ids(en)} vs ${ids(fr)}`)
ok('T5 sales@ and (438) 544-3800 on both', [en, fr].every((h) => h.includes('mailto:sales@singhsprint.com') && h.includes('(438) 544-3800') && h.includes('tel:4385443800')))
const enWords = ['Send your logo', 'How it works', 'Your name', 'How many?', 'Minimum 5 toques', 'We send you a mockup', 'Or email your logo']
ok('T6 no English copy left on the French page', enWords.every((w) => !visible(fr).includes(w)), enWords.filter((w) => visible(fr).includes(w)).join(', '))
ok('T7 lang attributes', /<html lang="en">/.test(en) && /<html lang="fr">/.test(fr))

const all = en + fr + js
ok('B1 no brand, style number or supplier', !/\bC100\b|\bATC\b|sanmar|blanks\.ca|everyday knit/i.test(all))
ok('B2 no supplier image host', !/sanmarcanada|media\.sanmar|cdn\.ssactivewear/i.test(all))
ok('B3 never the wrong number, never "honestly", no em dash in the copy', !/829-5223|8295223/.test(all) && !/honestly/i.test(all) && !/—/.test(visible(en) + visible(fr)))

// toques.js, loaded with a stub window (mount() needs #tq, which is absent)
const win = {}
vm.runInNewContext(js, { window: win, document: { readyState: 'complete', getElementById: () => null, documentElement: { lang: 'en' } }, URLSearchParams, setTimeout, Promise, console })
const S = win.SP_TOQUES
ok('P1 loads and exposes its helpers', !!(S && S.buildPayload && S.attributionFrom))
ok('P2 reads its content from the OS landing API', js.includes("CRM + '/api/public/landing/' + SLUG") && js.includes("var SLUG = 'toques'"))
ok('P3 reports each visit', js.includes("CONTENT_API + '/visit'") && /fetch\(VISIT_API/.test(js))
const att = S.attributionFrom('?utm_source=mailing&utm_campaign=toques&mr=0b6f9a2e-1111-4222-8333-444455556666', null)
ok('P4 utm_* and mr are picked up from the link', att.utm_source === 'mailing' && att.utm_campaign === 'toques' && att.mr === '0b6f9a2e-1111-4222-8333-444455556666')
const vb = S.visitBody(att, 'fr', '/fr/tuques', '')
ok('P5 the visit carries utm, mr and the language', vb.utm_source === 'mailing' && vb.utm_campaign === 'toques' && vb.mr === att.mr && vb.lang === 'fr' && vb.path === '/fr/tuques')
const p = S.buildPayload({ lang: 'en', name: 'Sam', email: 'sam@cafe.ca', qty: 25, uploads: [{ path: 'designs/x.png', signed_url: 'https://s' }], logoPicked: true, attribution: att, href: 'https://www.singhsprint.com/toques', path: '/toques', dealShown: true, honeypot: null })
ok('P6 the request: landing:toques, the slug, the quantity', p.meta.source === 'landing:toques' && p.meta.landing_slug === 'toques' && p.total_qty === 25 && p.kind === 'quote' && p.service === 'embroidery')
ok('P7 the logo and the mailing recipient travel with it', p.design_path === 'designs/x.png' && p.designs.length === 1 && p.meta.mailing_recipient === att.mr && p.meta.attribution.utm_campaign === 'toques')
ok('P8 notes say where it came from and that they saw the deal', /Toque page/.test(p.notes) && /Quantity: 25/.test(p.notes) && /deal banner/.test(p.notes))
ok('P9 checks: email, 10 minimum (embroidery, 2026-12-07), whole numbers', S.validEmail('a@b.ca') && !S.validEmail('a@b') && S.validQty(10) && !S.validQty(9) && !S.validQty(10.5) && S.validQty(250))
ok('P10 posts to /api/inbound with the honeypot as website', js.includes("CRM + '/api/inbound'") && /website: s\.honeypot/.test(js) && en.includes('name="sp_hp_7f3"'))
ok('P11 a page turned off in the OS says so', /d\.enabled === false/.test(js) && S.T.en.off && S.T.fr.off)
ok('P12 both languages have every message', Object.keys(S.T.en).every((k) => k in S.T.fr))

ok('W1 the French mirror skips toques.html', /'toques\.html'/.test(read('scripts/generate-fr-mirror.mjs')))
ok('W2 the sticky bar skips both pages', /path === '\/toques' \|\| path === '\/fr\/tuques'/.test(read('components.js')))
ok('W3 no mirrored fr/toques.html', !fs.existsSync(path.join(ROOT, 'fr/toques.html')))

// ── the order box (2026-12-04) ──────────────────────────────────────────────
const want = [[5, 0, 'grey', 'Get to 10 for a free one'], [6, 0, 'grey', 'Get to 10 for a free one'], [7, 0, 'amber', 'Add 3 more and get 1 free'],
  [9, 0, 'amber', 'Add 1 more and get 1 free'], [10, 1, 'green', '1 free included'], [16, 1, 'green', '1 free included'],
  [17, 1, 'amber', 'Add 3 more and get 2 free'], [20, 2, 'green', '2 free included'], [26, 2, 'green', '2 free included'], [27, 2, 'amber', 'Add 3 more and get 3 free']]
const badRows = want.filter(([q, free, tone, line]) => { const o = S.offerFor(q, 10, true); const l = S.offerLines(o, S.COPY.en); return o.free !== free || o.tone !== tone || l.line !== line || l.you_get !== `You get ${q + free} toques` })
ok('O1 the owner\'s table at 5-27: free, colour, line, "You get"', badRows.length === 0, badRows.map((r) => r[0]).join(','))
ok('O2 deal off: no free ones and no line', (() => { const o = S.offerFor(20, 10, false); return o.free === 0 && S.offerLines(o, S.COPY.en).line === '' && S.offerLines(o, S.COPY.en).you_get === 'You get 20 toques' })())
const at = (d) => new Date(`${d}T17:00:00Z`)
ok('O3 countdown: 15 days, 1 day, last day, then hidden',
  S.countdownText('2026-12-19', true, S.COPY.en, 'en', at('2026-12-04')) === 'Ends December 19 · 15 days left'
  && S.countdownText('2026-12-19', true, S.COPY.en, 'en', at('2026-12-18')) === 'Ends December 19 · 1 day left'
  && S.countdownText('2026-12-19', true, S.COPY.en, 'en', at('2026-12-19')) === 'Ends today'
  && S.countdownText('2026-12-19', true, S.COPY.en, 'en', at('2026-12-20')) === ''
  && S.countdownText('2026-12-19', false, S.COPY.en, 'en', at('2026-12-04')) === '')
ok('O4 French countdown and lines', S.countdownText('2026-12-19', true, S.COPY.fr, 'fr', at('2026-12-04')) === 'Se termine le 19 décembre · 15 jours restants'
  && S.offerLines(S.offerFor(17, 10, true), S.COPY.fr).line === 'Ajoutez-en 3 et obtenez-en 2 en cadeau', S.countdownText('2026-12-19', true, S.COPY.fr, 'fr', at('2026-12-04')))
ok('O5 the main button and the submit button say "Get my mockup" / "Recevoir ma maquette"',
  /id="tqJump" href="#send">Get my mockup</.test(en) && /id="tqBtn" type="submit">Get my mockup</.test(en)
  && /id="tqJump" href="#send">Recevoir ma maquette</.test(fr) && /id="tqBtn" type="submit">Recevoir ma maquette</.test(fr) && S.T.en.send === 'Get my mockup' && S.T.fr.send === 'Recevoir ma maquette')
ok('O6 the picker sits above the button: min 10, starts at 10, with the countdown under the banner',
  [en, fr].every((h) => /id="tqDeal" hidden><\/p>\s*<p class="tq-count" id="tqCount" hidden><\/p>\s*<div class="tq-order"/.test(h) && /id="tqPick" type="number" inputmode="numeric" min="10" step="1" value="10"/.test(h) && h.indexOf('id="tqPick"') < h.indexOf('id="tqJump"')))
ok('O7 the button fills the form\'s quantity and goes to the form', /jump\.addEventListener\('click'[\s\S]{0,200}setQty\(pickQty\(\)\)[\s\S]{0,200}getElementById\('send'\)/.test(js) && /if \(fq && from !== 'form'\) fq\.value = String\(n\)/.test(js))
const pay = S.buildPayload({ lang: 'en', name: 'A', email: 'a@b.co', qty: 20, free: 2, uploads: [], path: '/toques' })
ok('O8 the request carries the quantity and the free ones (the OS works them out again itself)', pay.total_qty === 20 && pay.meta.quantity === 20 && pay.meta.free_qty === 2 && /Free with the deal: 2 \(22 total\)/.test(pay.notes))
ok('O9 the words, picker and step come from the OS when it answers', /d\.order \|\| \{\}/.test(js) && /d\.deal\.every/.test(js) && /copy\[k\] = \(typeof c\[k\] === 'string' && c\[k\]\)/.test(js))

ok('O10 the form shows "You get N toques" and the free line under "How many?"', [en, fr].every((h) => /id="tqQty"[^>]*>\s*<span class="tq-err"[^>]*><\/span>\s*<span class="tq-formget" id="tqFormGet"/.test(h))
  && /getElementById\('tqFormGet'\)[\s\S]{0,120}esc\(l\.you_get\)/.test(js))

console.log(`\n${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
