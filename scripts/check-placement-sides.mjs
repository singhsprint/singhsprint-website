// A left-chest logo sits on the WEARER's left: the right-hand side of a front
// photo, as the OS renders it (owner, 2026-12-14: uploads were landing on the
// right chest). node scripts/check-placement-sides.mjs
import { readFileSync } from 'fs'
let pass = 0, fail = 0
const ok = (n, c) => { if (c) { pass++; console.log('  ok   ' + n) } else { fail++; console.log('  FAIL ' + n) } }
for (const f of ['quote.js', 'catalog.js']) {
  const s = readFileSync(f, 'utf8')
  const m = s.match(/'left-chest':\s*\{[^}]*cx:\s*([0-9.]+)[^}]*rect:\{x:(\d+),y:\d+,w:(\d+)/)
  ok(`${f}: left chest is on the right of the front picture (cx > 0.5)`, !!m && Number(m[1]) > 0.5)
  ok(`${f}: the little placement icon shows it on the right too`, !!m && Number(m[2]) + Number(m[3]) / 2 > 21)
  const side = (id) => { const r = s.match(new RegExp(`'${id}':\\s*\\{\\s*loc:[^}]*cx:\\s*([0-9.]+)[^}]*rect:\\{x:\\s*(\\d+),\\s*y:\\s*\\d+,\\s*w:(\\d+)`)); return r ? { cx: Number(r[1]), mid: Number(r[2]) + Number(r[3]) / 2 } : null }
  for (const [l, r] of [['left-sleeve', 'right-sleeve'], ['cap-left-side', 'cap-right-side']]) {
    const L = side(l), R = side(r)
    ok(`${f}: ${l} on the right of the picture, ${r} on the left (picture and icon)`, !!L && !!R && L.cx > 0.5 && R.cx < 0.5 && L.mid > 21 && R.mid < 21)
  }
}
ok('quote.js: the sleeve tab fallback puts the left sleeve on the right too', /'left-sleeve':\s*\{cx: 0\.78/.test(readFileSync('quote.js', 'utf8')))
const q = readFileSync('quote.js', 'utf8')
ok('cart thumbnails agree (left chest at 61%)', /'left-chest': \[61, 31, 15\]/.test(q))
console.log(`\n${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
