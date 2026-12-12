// The homepage after the 2026-12-12 restructure. Static checks on index.html
// (and its French mirror), lang.js and quote.js.
// Run: node scripts/check-home-structure.mjs
import { readFileSync } from 'node:fs'
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const html = read('index.html'), fr = read('fr/index.html'), lang = read('lang.js'), quote = read('quote.js')
let pass = 0; const fails = []
const ok = (name, cond, extra) => { if (cond) pass++; else fails.push(name + (extra ? ' - ' + extra : '')) }
const pos = (s, needle) => s.indexOf(needle)

for (const [name, page] of [['index.html', html], ['fr/index.html', fr]]) {
  const order = ['id="pricing-calculator"', 'id="recent-work"', 'class="section reviews-section"', 'id="why-switch"', 'id="faq"', 'id="visit"', 'id="footer-placeholder"'].map((n) => pos(page, n))
  ok(`A1 ${name}: calculator, recent work, reviews, comparison, FAQ, visit, footer - in that order`,
     order.every((v) => v > 0) && order.every((v, i) => i === 0 || v > order[i - 1]), order.join(','))
  ok(`A2 ${name}: services and how-it-works are gone`, !/id="services"|id="how-it-works"|class="service-card|class="process-step/.test(page))
  ok(`A3 ${name}: six work tiles in the fallback, each with a caption`, (page.match(/<figure class="work-tile fade-up">/g) || []).length === 6 && (page.match(/<figcaption>[^<]+<\/figcaption>/g) || []).length === 6)
  ok(`A4 ${name}: six FAQ items`, (page.match(/class="faq-item"/g) || []).length === 6)
  ok(`A5 ${name}: the visit section gives the shop number and no opening hours`,
     /href="tel:4385443800"[^>]*data-i18n="home\.visit\.call"/.test(page) && !/438-829-5223/.test(page) &&
     !/\d\s?(am|pm)\b|\d{1,2}\s?h\s?\d{0,2}\b/i.test(page.slice(pos(page, 'id="visit"'), pos(page, 'id="footer-placeholder"'))))
}

// FAQPage structured data = the six on the page, word for word.
const strip = (t) => t.replace(/<[^>]+>/g, '').replace(/&rsquo;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const qa = [...html.matchAll(/<button class="faq-q" data-i18n="home\.faq\.q\d">(.*?)<\/button><div class="faq-a"><p data-i18n="home\.faq\.a\d">(.*?)<\/p>/g)].map((m) => [strip(m[1]), strip(m[2])])
let ld = null
try { ld = JSON.parse(html.match(/<script type="application\/ld\+json" id="sp-schema-home-en">([\s\S]*?)<\/script>/)[1]) } catch (e) { /* reported below */ }
const faq = ld && ld['@graph'].find((n) => n['@type'] === 'FAQPage')
ok('B1 the homepage JSON-LD parses and has a FAQPage', !!faq)
ok('B2 its questions and answers are exactly the six on the page',
   !!faq && JSON.stringify(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])) === JSON.stringify(qa))

// The calculator's static numbers are what its script renders for 50 t-shirts.
const tiers = html.match(/tshirt:\s*(\[\[.*?\]\]),/)
let per = null
try { per = JSON.parse(tiers[1]).find((t) => 50 >= t[0] && 50 <= t[1])[2] } catch (e) { /* reported below */ }
ok('C1 the fallback per-unit price is the 50-piece t-shirt tier', per != null && html.includes(`<strong id="sp-calc-perunit">$${per.toFixed(2)}</strong>`), String(per))
ok('C2 the fallback total is 50 x that', per != null && html.includes(`<strong id="sp-calc-total">$${(per * 50).toFixed(2)}</strong>`))
ok('C3 the button carries the default selection before the script runs', /id="sp-calc-cta" href="quote\.html\?garment=tshirt&amp;qty=50"/.test(html))
ok('C4 the quote page understands the calculator link (short garment names, numeric qty)',
   /var ALIAS = \{ tshirt: 'T-Shirt', hoodie: 'Hoodie'/.test(quote) && /qty = 'b' \+ parseInt\(qty, 10\)/.test(quote))
ok('C5 no box inside the calculator card', /\.sp-calc__result\{[^}]*border-top:1px solid #e8e6df[^}]*\}/.test(html) && !/\.sp-calc__result\{[^}]*background:/.test(html))

for (const k of ['home.visit.h2', 'home.visit.addr', 'home.visit.note', 'home.visit.call', 'home.visit.quote']) {
  ok(`D1 ${k} is in both languages`, new RegExp("'" + k.replace(/\./g, '\\.') + "':\\s*\\{ en: .*fr: ").test(lang))
}
for (const k of ['home.cta.h2', 'home.cta.btn', 'home.hiw.h2', 'home.svc.dtg.h', 'home.services.h2', 'home.faq.q6', 'home.faq.q7', 'home.faq.q8']) {
  ok(`D2 ${k} is gone from lang.js`, !lang.includes("'" + k + "'"))
}

console.log(`${pass} passed, ${fails.length} failed`)
if (fails.length) { fails.forEach((f) => console.log('  ✗ ' + f)); process.exit(1) }
