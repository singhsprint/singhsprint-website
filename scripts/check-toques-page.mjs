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
ok('P9 checks: email, 5 minimum, whole numbers', S.validEmail('a@b.ca') && !S.validEmail('a@b') && S.validQty(5) && !S.validQty(4) && !S.validQty(5.5) && S.validQty(250))
ok('P10 posts to /api/inbound with the honeypot as website', js.includes("CRM + '/api/inbound'") && /website: s\.honeypot/.test(js) && en.includes('name="sp_hp_7f3"'))
ok('P11 a page turned off in the OS says so', /d\.enabled === false/.test(js) && S.T.en.off && S.T.fr.off)
ok('P12 both languages have every message', Object.keys(S.T.en).every((k) => k in S.T.fr))

ok('W1 the French mirror skips toques.html', /'toques\.html'/.test(read('scripts/generate-fr-mirror.mjs')))
ok('W2 the sticky bar skips both pages', /path === '\/toques' \|\| path === '\/fr\/tuques'/.test(read('components.js')))
ok('W3 no mirrored fr/toques.html', !fs.existsSync(path.join(ROOT, 'fr/toques.html')))

console.log(`\n${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
