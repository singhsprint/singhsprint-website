#!/usr/bin/env python3
"""
build_business_pages.py - writes the business-facing landing pages.

  /businesses, the five /industries pages and the service pages share one
  look (business-pages.css + business-pages.js), built from the homepage fold
  and the catalogue cards. This script owns their HTML: edit copy here, then

      python3 scripts/build_business_pages.py
      node scripts/generate-fr-mirror.mjs

Rules the copy follows (Dec 2026):
  - printed from 6 pieces, embroidered from 12 (site_rules)
  - 5-10 business days from mockup approval; rush on printed 4 days +25% or
    3 days +50%, embroidered 5 days +50%, only when blanks are in stock
  - 50% deposit to start, Net 30 for repeat accounts
  - mockups are digital, nothing is stitched or printed as a sample first
  - no "in-house" claims (embroidery and some printing are done by partners)
  - prices come from the pricing engine (price_configuration), dated below
  - hyphens, no em dashes; no account-area promises (paused)
The og:image of each page is kept from the file being replaced.
"""
import html, json, os, re
from urllib.parse import quote as q

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://www.singhsprint.com'
PRICED = 'December 2026'

def proxy(u):
    return 'https://singhsprint-crm.vercel.app/api/image-proxy?url=' + q(u, safe='')

SS = 'https://www.ssactivewear.com/Images/Color/%s_f_fm.jpg'
# Catalogue cards. Prices: pricing engine, one logo, per piece at 24 pcs.
P = {
 'tee64000':  dict(img=proxy(SS % '29881'), brand='Gildan · 64000', name='Softstyle tee', href='/p/gildan-64000', price='<strong>$15.95</strong> each at 24, printed'),
 'tee1717':   dict(img=proxy(SS % '31074'), brand='Comfort Colors · 1717', name='Heavyweight garment-dyed tee', href='/p/comfort-colors-1717', price='<strong>$23.95</strong> each at 24, printed'),
 'hood18500': dict(img=proxy(SS % '19746'), brand='Gildan · 18500', name='Heavy Blend hoodie', href='/p/gildan-18500', price='<strong>$29.95</strong> printed · <strong>$36.95</strong> stitched, at 24'),
 'hood18500e':dict(img=proxy(SS % '19746'), brand='Gildan · 18500 · stitched', name='Heavy Blend hoodie', href='/p/gildan-18500', price='<strong>$36.95</strong> each at 24'),
 'hood1567':  dict(img=proxy(SS % '46538'), brand='Comfort Colors · 1567', name='Premium garment-dyed hoodie', href='/p/comfort-colors-1567', price='<strong>$59.95</strong> each at 24, printed'),
 'crew18000': dict(img=proxy('https://www.blanks.ca/media/catalog/product/s/s/ssrefresh_33331_605_d8d01cc8ca7516f2cd27d9b49ab7d56e052a6dd8b92df0645046e8d2a6d18645.jpg'), brand='Gildan · 18000', name='Heavy Blend crewneck', href='/p/gildan-18000', price='<strong>$27.95</strong> each at 24, printed'),
 'polo8800':  dict(img=proxy(SS % '18507'), brand='Gildan · 8800 · stitched', name='DryBlend staff polo', href='/p/gildan-8800', price='<strong>$26.95</strong> each at 24'),
 'capvc300a': dict(img=proxy(SS % '20492'), brand='Valucap · VC300A · stitched', name='Classic dad hat', href='/p/valucap-vc300a', price='<strong>$19.95</strong> each at 24'),
 'capc130':   dict(img=proxy('https://media.sanmarcanada.com/catalog/product/c/1/c130_black_flat_front_010912_1.jpg'), brand='ATC · C130 · stitched', name='Structured twill cap', href='/p/atc-everyday-collection-c130', price='<strong>$20.95</strong> each at 24'),
 'toteq800':  dict(img=proxy(SS % '44985'), brand='Q-Tees · Q800', name='Cotton tote', href='/p/q-tees-q800', price='<strong>$17.95</strong> each at 24, printed'),
 'apron':     dict(img=proxy('https://www.blanks.ca/media/catalog/product/l/0/l08480_bla_1.png'), brand='Canada Sportswear · L08480', name='Waist apron', href='/p/canada-sportswear-l08480', price='<strong>$32.95</strong> each at 24, stitched'),
}

# Work photos (our own jobs). (src, alt, client, what)
W = {
 'cd_back':   ('/images/business/church-dwight-zip-hoodie-back.jpg', 'Navy zip hoodie with a full-colour back print for Church &amp; Dwight', 'Church &amp; Dwight', 'Zip hoodie · printed back'),
 'cd_front':  ('/images/business/church-dwight-zip-hoodie-front.jpg', 'Navy zip hoodie with an embroidered chest logo for Church &amp; Dwight', 'Church &amp; Dwight', 'Zip hoodie · stitched chest'),
 'lambo':     ('/images/business/lamborghini-tee.jpg', 'Black tee printed with tan chest logos for Lamborghini Montréal', 'Lamborghini Montréal', 'Dealership · printed tee'),
 'cd_real':   ('/images/business/church-dwight-hoodie-embroidery.jpg', 'Navy zip hoodie with an embroidered chest logo for Church &amp; Dwight', 'Church &amp; Dwight', 'Zip hoodie · stitched chest'),
 'sante':     ('/images/business/sante-quebec-hoodie.jpg', 'Blue hoodie embroidered for Santé Québec preceptors, with a sleeve logo', 'Santé Québec', 'Hoodie · stitched back and sleeve'),
 'c4':        ('/images/business/c4-energy-tee.jpg', 'Black tee printed with the yellow C4 Energy logo', 'C4 Energy', 'Printed tee'),
 'tevere':    ('/images/business/place-tevere-tee.jpg', 'Red staff tee printed for Place Tevere', 'Place Tevere', 'Restaurant · staff tee'),
 'animalsci': ('/images/business/mcgill-animal-science-hoodie.jpg', 'Hoodie printed for McGill Animal Science', 'McGill Animal Science', 'Printed hoodie'),
 'artcap':    ('/images/industries/construction-cap-artwood.jpg', 'Cap embroidered for Artwood Construction', 'Artwood Construction', 'Stitched cap'),
 'artls':     ('/images/industries/construction-longsleeve-artwood.jpg', 'Long sleeve printed for Artwood Construction', 'Artwood Construction', 'Printed long sleeve'),
 'durante':   ('/images/industries/construction-hero-paysagiste-tee.jpg', 'Green crew tee printed for Durante &amp; Sons landscaping', 'Durante &amp; Sons', 'Printed crew tee'),
 'hivis':     ('/images/industries/construction-hivis-tee-peel.jpg', 'Hi-vis safety tee with a printed logo', 'Hi-vis tee', 'Printed on polyester'),
 'jkpolo':    ('/images/industries/corporate-polo-jk-detail.jpg', 'Polo embroidered for J&amp;K Detail', 'J&amp;K Detail', 'Stitched polo'),
 'apron':     ('/images/industries/hospitality-apron-piecrazy.jpg', 'Apron with a logo for Pie Crazy', 'Pie Crazy', 'Restaurant · apron'),
 'fevere':    ('/images/industries/hospitality-tee-fevere.jpg', 'Staff tee printed for a restaurant', 'Staff tee', 'Restaurant · printed'),
 'mcgill':    ('/images/industries/schools-hoodie-mcgill.jpg', 'Grey hoodie embroidered for McGill University', 'McGill University', 'Stitched hoodie'),
 'mcgillcap': ('/images/industries/schools-cap-mcgill.jpg', 'Cap embroidered for McGill', 'McGill University', 'Stitched cap'),
 'alleyns':   ('/images/industries/schools-tee-alleyns.jpg', 'School tee printed for Alleyn', 'School team', 'Printed tee'),
 'pacer':     ('/images/industries/charity-tee-pacer.jpg', 'Charity run tee printed for Pacer', 'Pacer', 'Charity run tee'),
 'mtlstaff':  ('/images/industries/charity-tee-montreal-staff.jpg', 'Event staff tee', 'Event staff', 'Printed tee'),
 'antsy':     ('/images/industries/corporate-cap-antsy.jpg', 'Cap embroidered for Antsy', 'Antsy', 'Stitched cap'),
 'concordia': ('/images/product-hoodie-concordia.jpg', 'Black hoodie with a large back print for Concordia', 'Concordia', 'Printed back'),
 'boxing':    ('/images/product-tshirt-mcgill-boxing.jpg', 'Tee printed for the McGill Boxing Club', 'McGill Boxing Club', 'Printed tee'),
 'pizza':     ('/images/product-tshirt-mcgill-pizza.jpg', 'Tee printed for a McGill club', 'McGill club', 'Full-colour print'),
 'modavie':   ('/images/product-tshirt-modavie.jpg', 'Tee printed for Modavie', 'Modavie', 'Full-colour print'),
 'conc_tee':  ('/images/product-tshirt-concordia.jpg', 'Tee printed for Concordia', 'Concordia', 'Printed tee'),
 'tote':      ('/images/product-tote-mcgill-sororities.jpg', 'Tote bags printed for McGill sororities', 'McGill sororities', 'Printed totes'),
}

TERMS = [('50% to start', 'Net 30 for repeat accounts'), ('Mockup before we print', 'Every order'),
         ('5-10 business days', 'Most orders'), ('4.7★ · 37 reviews', 'On Google')]


GARMENTS = [('T-Shirt','T-shirts'),('Hoodie','Hoodies'),('Crewneck','Crewnecks'),('Polo','Polo shirts'),('Hat/Cap','Hats &amp; caps'),
            ('Long Sleeve','Long sleeve'),('Joggers/Sweatpants','Joggers / sweatpants'),('Tote Bag','Tote bags'),('Hi-Vis Vest','Hi-vis vests'),
            ('Other','Something else'),('Bring Your Own','I already have the garments')]
BANDS = [('b6','6-11'),('b12','12-23'),('b24','24-49'),('b50','50-99'),('b100','100-149'),('b150','150-199'),('b200','200+')]
METHODS = [('DTG','Printed'),('Embroidery','Stitched'),('Not Sure','Not sure yet')]

def opts(items, sel):
    return ''.join('<option value="%s"%s>%s</option>' % (v, ' selected' if v == sel else '', l) for v, l in items)

# Business-facing pages (/businesses, /industries/*, bulk) sell volume:
# no 6 or 12 bands, prices shown at 50, product cards go straight to a quote.
def is_vol(pg):
    return pg['file'] == 'businesses.html' or pg['file'].startswith('industries/') or pg['file'].startswith('bulk-')

# garment, method, price line at 50 pcs (pricing engine, Dec 2026)
VOL = {
 'tee64000':  ('T-Shirt', 'DTG', '<strong>$14.95</strong> each at 50, printed'),
 'tee1717':   ('T-Shirt', 'DTG', '<strong>$22.95</strong> each at 50, printed'),
 'hood18500': ('Hoodie', 'Not Sure', '<strong>$27.95</strong> printed · <strong>$35.95</strong> stitched, at 50'),
 'hood18500e':('Hoodie', 'Embroidery', '<strong>$35.95</strong> each at 50'),
 'hood1567':  ('Hoodie', 'DTG', '<strong>$57.95</strong> each at 50, printed'),
 'crew18000': ('Crewneck', 'DTG', '<strong>$24.95</strong> each at 50, printed'),
 'polo8800':  ('Polo', 'Embroidery', '<strong>$23.95</strong> each at 50'),
 'capvc300a': ('Hat/Cap', 'Embroidery', '<strong>$17.95</strong> each at 50'),
 'toteq800':  ('Tote Bag', 'DTG', '<strong>$16.95</strong> each at 50, printed'),
 'apron':     ('Other', 'Embroidery', '<strong>$25.95</strong> each at 50, stitched'),
 'capc130':   ('Hat/Cap', 'Embroidery', None),
}

def ticket(g, qty, m, vol=False):
    bands = BANDS[2:] if vol else BANDS
    return f'''<form class="ticket" novalidate{' data-volume="1"' if vol else ''}>
            <div class="ticket__head"><b>Start a quote</b><span class="tix">No. SP-0000</span></div>
            <div class="fields">
              <div class="f f--full"><label for="q-garment">Garment</label><select id="q-garment" class="q-garment">{opts(GARMENTS, g)}</select></div>
              <div class="f"><label for="q-qty">Pieces</label><select id="q-qty" class="q-qty">{opts(bands, qty)}</select></div>
              <div class="f"><label for="q-method">Decoration</label><select id="q-method" class="q-method">{opts(METHODS, m)}</select></div>
            </div>
            <p class="note" aria-live="polite"></p>
            <a class="fold-cta" href="/quote">Start my quote</a>
            <p class="subbtn">No payment, no account. A real person replies within the hour during business hours.</p>
          </form>'''

def tile(k, wide=False):
    src, alt, who, what = W[k]
    return f'<figure class="tile{" tile--wide" if wide else ""}"><img src="{src}" alt="{alt}" loading="eager" width="600" height="{300 if wide else 600}"><figcaption><span>{what}</span><b>{who}</b></figcaption></figure>'

def collage(keys):
    wide = len(keys) == 3
    return '<div class="collage">' + ''.join(tile(k, wide and i == 0) for i, k in enumerate(keys)) + '</div>'

def fold(pg):
    names = '<i></i>'.join(f'<span>{n}</span>' for n in pg['clients'])
    side = f'\n          <p class="side-link"><a href="{pg["side"][1]}">{pg["side"][0]}</a></p>' if pg.get('side') else ''
    return f'''  <section class="bp-fold">
    <div class="wrap">
      <div class="pf-row">
        <span class="pf-lbl">Printing for</span>
        <div class="pf-names">{names}</div>
        <a class="pf-more" href="/portfolio">See the work &rarr;</a>
      </div>
      <div class="fold-grid">
        <div>
          <p class="eyebrow">{pg['eyebrow']}</p>
          <h1>{pg['h1']}</h1>
          <p class="lede">{pg['lede']}</p>
          {ticket(*pg['ticket'], vol=is_vol(pg))}{side}
        </div>
        {collage(pg['hero'])}
      </div>
    </div>
  </section>
'''

def proof(items):
    return '  <section class="proof"><div class="wrap">' + ''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a, b in items) + '</div></section>\n'

def head(lbl, h2, link=None):
    l = f'<a class="more" href="{link[1]}">{link[0]} &rarr;</a>' if link else ''
    return f'<p class="eyebrow">{lbl}</p><div class="sec__head"><h2>{h2}</h2>{l}</div>'

def pcard(k, badge=None, vol=False):
    # Cards go to a quote, never to the product page: that page leads with
    # the 1-piece singles price (owner, 2026-12-15).
    p = dict(P[k])
    g, m, price = VOL[k]
    p['href'] = f'/quote?garment={g.replace("/", "%2F").replace(" ", "+")}&amp;qty={"b50" if vol else "b24"}&amp;method={m.replace(" ", "+")}'
    if vol:
        p['price'] = price
    b = f'<div class="pcard__badge">{badge}</div>' if badge else ''
    return (f'<a class="pcard" href="{p["href"]}"><div class="pcard__img">{b}<img src="{p["img"]}" alt="{p["brand"]} {p["name"]}" loading="lazy" width="400" height="400"></div>'
            f'<div class="pcard__body"><div class="pcard__brand">{p["brand"]}</div><div class="pcard__name">{p["name"]}</div><div class="pcard__price">{p["price"]}</div></div></a>')

def products(pg):
    s = pg['products']
    cards = ''.join(pcard(k, s.get('badges', {}).get(k), is_vol(pg)) for k in s['keys'])
    n = len(s['keys']); cls = 'grid grid--3' if n in (3, 6) else 'grid grid--4'
    return (f'  <section class="sec sec--cream"><div class="wrap">{head("From the catalogue", s["h2"], (s.get("link","Browse the catalogue"), s.get("href","/catalog")))}'
            f'<div class="{cls}">{cards}</div><p class="sec__note">{s.get("note","Prices include your logo in one spot, from our pricing engine, " + PRICED + ". Your quote is priced live.")}</p></div></section>\n')

def cards3(pg):
    s = pg['cards']
    c = ''.join(f'<div class="tcard"><p class="eyebrow">{i:02d}</p><h3>{h}</h3><p>{t}</p></div>' for i, (h, t) in enumerate(s['items'], 1))
    return f'  <section class="sec"><div class="wrap">{head(s["label"], s["h2"])}<div class="grid grid--3 grid--text">{c}</div></div></section>\n'

def methods(pg):
    s = pg['methods']
    c = ''.join(f'<div class="mcard"><img src="{W[k][0]}" alt="{W[k][1]}" loading="lazy"><div><p class="eyebrow">{lbl}</p><h3>{h}</h3><p>{t}</p></div></div>' for k, lbl, h, t in s['items'])
    return f'  <section class="sec"><div class="wrap">{head(s["label"], s["h2"])}<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">{c}</div></div></section>\n'

def example(pg):
    s = pg['example']
    rows = ''.join(f'<div class="prow"><span>{a}</span><strong>{b}</strong></div>' for a, b in s['rows'])
    return f'''  <section class="sec"><div class="wrap split">
    <div><p class="eyebrow">Example order</p><h2>{s['h2']}</h2><p class="body">{s['body']}</p><a class="btn-dark" href="/quote">{s['cta']}</a></div>
    <div class="pricebox"><div class="pricebox__head"><b>{s['title']}</b><span>No. SP-EXAMPLE</span></div>{rows}
      <div class="prow"><span class="m">Mockup + setup</span><span class="m">Included</span></div>
      <div class="prow prow--total"><strong>{s['total'][0]}</strong><strong>{s['total'][1]}</strong></div></div>
  </div></section>
'''

TIERS = {
 'tee':    ('Gildan 64000 tee · printed', [('6 pieces','$19.95'),('12 pieces','$17.95'),('24 pieces','$15.95'),('50 pieces','$14.95'),('100 pieces','$12.95'),('200+ pieces','$10.95')], 'T-shirts'),
 'hoodie': ('Gildan 18500 hoodie · printed', [('6 pieces','$37.95'),('12 pieces','$33.95'),('24 pieces','$29.95'),('50 pieces','$27.95'),('100 pieces','$26.95'),('200+ pieces','$24.95')], 'Hoodies'),
 'hoodie_e': ('Gildan 18500 hoodie · stitched', [('12 pieces','$40.95'),('24 pieces','$36.95'),('50 pieces','$35.95'),('100 pieces','$32.95'),('200+ pieces','$30.95')], 'Stitched hoodies'),
 'polo':   ('Gildan 8800 polo · stitched', [('12 pieces','$31.95'),('24 pieces','$26.95'),('50 pieces','$23.95'),('100 pieces','$20.95'),('200+ pieces','$19.95')], 'Polos'),
 'cap':    ('Valucap VC300A cap · stitched', [('12 pieces','$21.95'),('24 pieces','$19.95'),('50 pieces','$17.95'),('100 pieces','$16.95'),('200+ pieces','$14.95')], 'Caps'),
 'tote':   ('Q-Tees Q800 tote · printed', [('6 pieces','$21.95'),('12 pieces','$19.95'),('24 pieces','$17.95'),('50 pieces','$16.95'),('100 pieces','$14.95'),('200+ pieces','$12.95')], 'Totes'),
}

TIERS_FR = {'tee': 'T-shirt Gildan 64000 · imprimé', 'hoodie': 'Hoodie Gildan 18500 · imprimé', 'hoodie_e': 'Hoodie Gildan 18500 · brodé',
            'polo': 'Polo Gildan 8800 · brodé', 'cap': 'Casquette Valucap VC300A · brodée', 'tote': 'Sac Q-Tees Q800 · imprimé'}

def pricing(pg):
    s = pg['pricing']
    lo = 24 if is_vol(pg) else 0
    data = [dict(title=TIERS[k][0], title_fr=TIERS_FR[k], rows=[r for r in TIERS[k][1] if int(r[0].split()[0].rstrip('+')) >= lo]) for k in s['tabs']]
    first = data[0]
    rows = ''.join(f'<div class="prow{" prow--hl" if i == len(first["rows"]) - 1 else ""}"><span class="m">{a}</span><strong>{b}</strong></div>' for i, (a, b) in enumerate(first['rows']))
    tabs = ''.join(f'<button type="button" aria-pressed="{"true" if i == 0 else "false"}">{TIERS[k][2]}</button>' for i, k in enumerate(s['tabs']))
    cta = s.get('cta', '<a class="btn-dark" href="/quote">Get my price</a>')
    return f'''  <section class="sec" id="pricing"><div class="wrap split">
    <div><p class="eyebrow">Volume pricing</p><h2>{s['h2']}</h2><p class="body">{s['body']}</p>{cta}</div>
    <div class="pricebox" data-pricebox='{html.escape(json.dumps(data), quote=True)}'><div class="pricebox__head"><b>{first['title']}</b><span>Per piece</span></div><div class="rows">{rows}</div><div class="tabs">{tabs}</div></div>
  </div></section>
'''

def industries(pg):
    s = pg['industries']
    c = ''.join(f'<a class="icard" href="{href}"><img src="{W[k][0]}" alt="{W[k][1]}" loading="lazy" width="400" height="400"><div class="icard__body"><div class="icard__num">{i:02d} · {cat}</div><div class="icard__name">{name}</div><div class="icard__line">{line}</div><div class="icard__client">{client}</div></div></a>'
                for i, (k, href, cat, name, line, client) in enumerate(s, 1))
    return f'  <section class="sec"><div class="wrap">{head("Industry programs", "Pick your industry. See what we made for teams like yours.", ("All past work", "/portfolio"))}<div class="grid grid--5">{c}</div></div></section>\n'

def steps():
    items = [('Tell us what you need', 'Garment, rough count and your logo. Any file works.'),
             ('See your mockup', 'Your logo on the real garment, with the price per piece.'),
             ('Approve and pay the deposit', '50% to start. Net 30 for repeat accounts.'),
             ('Pick up or we ship', 'Most orders ready 5-10 business days after approval.')]
    c = ''.join(f'<div class="step"><b>{i}</b><h3>{h}</h3><p>{t}</p></div>' for i, (h, t) in enumerate(items, 1))
    return f'  <section class="sec sec--cream"><div class="wrap"><p class="eyebrow" style="text-align:center">How it works</p><h2 style="text-align:center">From first message to delivery</h2><div class="steps">{c}</div></div></section>\n'

def faq(pg):
    if is_vol(pg):
        pg['faq'] = [FAQ_VOL_MIN if x is FAQ_COMMON['min'] else x for x in pg['faq']]
    c = ''.join(f'<details><summary>{qq}</summary><p>{a}</p></details>' for qq, a in pg['faq'])
    return f'  <section class="sec"><div class="wrap"><div class="faq">{head("Questions", pg.get("faq_h2", "What people ask us"))}{c}</div></div></section>\n'

def related(pg):
    if not pg.get('related'): return ''
    c = ''.join(f'<a href="{h}">{t}</a>' for t, h in pg['related'])
    return f'  <section class="sec" style="padding-top:0"><div class="wrap"><p class="eyebrow">Related</p><div class="related">{c}</div></div></section>\n'

def gate():
    return '''  <section class="sec sec--cream" id="price-sheet"><div class="wrap split">
    <div><p class="eyebrow">2026 price sheet</p><h2>Every price on one page, for your files</h2><p class="body">The blanks businesses order most, priced per piece from 24 to 200+, with rush, add-ons and terms. We'll email it and download it right away.</p></div>
    <div><form class="gate" id="pricingPdfForm"><label class="eyebrow" for="pricingPdfEmail" style="margin:0">Work email</label><input type="email" id="pricingPdfEmail" required placeholder="you@company.com" autocomplete="email"><button type="submit" class="btn-dark" style="justify-content:center">Email me the PDF</button><small>No spam. We don't share or sell your address.</small></form><p class="gate-ok" id="pricingPdfSuccess">Sent. Check your inbox in a minute.</p></div>
  </div></section>
'''

def close(pg):
    return f'''  <section class="close"><div class="wrap">
    <div><p class="eyebrow">Ready when you are</p><h2>{pg['close']}</h2><p>Send your logo and a rough count. We'll send back a mockup.</p></div>
    <div class="btns"><a class="go" href="/quote">Start my quote</a><a class="call" href="tel:+14385443800">Call (438) 544-3800</a></div>
  </div></section>
'''

def schema(pg):
    url = SITE + pg['path']
    crumbs = [('Home', SITE + '/')] + ([('For Businesses', SITE + '/businesses')] if pg['path'] != '/businesses' else []) + [(pg['crumb'], url)]
    graph = [
      {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate(crumbs, 1)]},
      {'@type': 'Service', 'name': pg['crumb'] + ' - Singhs Print', 'serviceType': pg.get('service_type', 'Custom apparel printing and embroidery'),
       'provider': {'@id': SITE + '/#business'}, 'areaServed': {'@type': 'City', 'name': 'Montreal'}, 'url': url, 'description': pg['desc']},
      {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': qq, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for qq, a in pg['faq']]},
    ]
    return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False) + '</script>'

def page(pg):
    path = pg['path']; url = SITE + path
    f = os.path.join(ROOT, pg['file'])
    old = open(f, encoding='utf-8').read() if os.path.exists(f) else ''
    m = re.search(r'<meta property="og:image" content="([^"]+)"', old)
    og = m.group(1) if m else SITE + '/images/og-card.png'
    e = lambda s: html.escape(s, quote=True)
    body = fold(pg) + proof(pg.get('proof', TERMS))
    for part in pg['order']:
        body += {'products': products, 'cards': cards3, 'methods': methods, 'example': example, 'pricing': pricing,
                 'industries': industries, 'steps': lambda p: steps(), 'faq': faq, 'related': related,
                 'gate': lambda p: gate()}[part](pg)
    body += close(pg)
    vc = json.dumps({'content_name': pg['vc'], 'content_category': pg.get('vc_cat', 'B2B')})
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="apple-touch-icon" href="/images/favicon-180.png">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{pg['title']}</title>
  <meta name="description" content="{e(pg['desc'])}">
  <meta name="robots" content="index,follow">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="en" href="{url}">
  <link rel="alternate" hreflang="fr" href="{SITE}/fr{path}">
  <link rel="alternate" hreflang="x-default" href="{url}">
  <meta property="og:title" content="{e(pg['og_title'])}">
  <meta property="og:description" content="{e(pg['desc'])}">
  <meta property="og:url" content="{url}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="{og}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="Singhs Print">
  <meta property="og:locale" content="en_CA">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{og}">
  <meta name="theme-color" content="#1a1a1a">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/business-pages.css">
  {schema(pg)}
  <!-- Generated by scripts/build_business_pages.py. Edit the script, not this file. -->
</head>
<body data-vc='{e(vc)}'>
  <div id="nav-placeholder"></div>
<main class="bp">
{body}</main>
  <div id="footer-placeholder"></div>
  <script src="/components.js" defer></script>
  <script src="/lang.js" defer></script>
  <script src="/business-pages.js" defer></script>
</body>
</html>
'''

from business_pages_content import PAGES, FAQ_COMMON, FAQ_VOL_MIN  # noqa: E402


if __name__ == '__main__':
    for pg in PAGES:
        out = page(pg)
        open(os.path.join(ROOT, pg['file']), 'w', encoding='utf-8').write(out)
        print('wrote', pg['file'], len(out))
