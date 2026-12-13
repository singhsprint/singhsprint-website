// The free tote promo (2026-12-13). Source checks: the tote is never a cart
// item, the code goes to checkout and to a request, and the free tee is gone.
import { readFileSync } from 'node:fs'
const r = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')
let fail = 0
const ok = (n, c) => { console.log((c ? '  ✓ ' : '  ✗ ') + n); if (!c) fail++ }
const q = r('quote.js'), pop = r('offer-popup.js'), lang = r('lang.js'), html = r('quote.html'), fr = r('fr/quote.html')
ok('the tote is the Q800 in Natural', /product_id: '51c531ae-05ec-4dd9-bf34-1a7678b6347f'/.test(q) && /color_id: '259f6c75-948e-4424-b5d2-e4a4e3e4e611'/.test(q))
ok('the tote is kept beside the items, never in them', /c\.promo_tote = Object\.assign/.test(q) && !/items\.push\([^)]*promo_tote/.test(q))
ok('the code comes from the OS, by email', /api\/promo\/tote-code/.test(q) && /body: JSON\.stringify\(\{ email: email, lang: lang \}\)/.test(q))
ok('the card only shows while a free-tote promo is active', /slug\.indexOf\('free-tote'\) === 0/.test(q))
ok('the email joins the mailing list, and the form says so', /SP_MAILING\.subscribe\(\{ source: 'quote_form', email: email, email_optin: true \}\)/.test(q) && /quote\.tote\.consent/.test(q) && /Unsubscribe anytime/.test(lang))
ok('checkout carries the code and the tote', /promo_code:\s+\(spTotePayload\(\) \|\| \{\}\)\.code/.test(q) && /promo_tote:\s+\(spTotePayload\(\) \|\| \{\}\)\.tote/.test(q))
ok('a request carries the code, the email and the tote', /promo_email:/.test(q) && /promo_tote:\s+\(typeof spTotePayload/.test(q))
ok('the tote uses the same mockup editor', /function spToteCustomize\(\)[\s\S]{0,400}spOpenCustomizer\(/.test(q))
ok('the tote mocks itself up with the logo on the order, no tap', /function spToteAuto\(\)[\s\S]{0,700}spLogoList\(\)\[0\]/.test(q) && /try \{ spToteAuto\(\); \} catch/.test(q) && /SHOP_COMPOSE_API[\s\S]{0,300}placement: SP_TOTE\.spot/.test(q))
ok('a logo taken off the tote on purpose is not put back', /if \(t\.logo_cleared\) return;/.test(q) && /logo_cleared: true/.test(q))
ok('a different order email is caught before paying', /quote\.tote\.emailmismatch/.test(q))
ok('every tote string has French', (lang.match(/'quote\.tote\.[a-z0-9]+': \{ en: '[^\n]*', fr: '[^\n]+' \}/g) || []).length >= 22)
ok('the pop-up asks for an email and shows the code', /name="email"[^>]*required/.test(pop) && /sp-op-code/.test(pop) && !/name="phone"/.test(pop))
ok('the pop-up only shows while the tote promo runs', /if \(!toteRunning\) return;/.test(pop))
ok('no free tee left in customer copy', ![r('index.html'), r('components.js'), pop, r('get-a-price.js'), r('why-us.html'), r('custom-t-shirts-montreal.html')].some((s) => /free tee on orders|FREE TEE|Claim my free tee|qualifies for a free tee/.test(s)))
ok('both quote pages load the same script versions', (html.match(/quote\.js\?v=(\w+)/) || [])[1] === (fr.match(/quote\.js\?v=(\w+)/) || [])[1])
console.log(fail ? `\n${fail} FAILED` : '\nall tote promo checks passed')
process.exit(fail ? 1 : 0)
