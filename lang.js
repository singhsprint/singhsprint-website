// ==============================
// Singhs Print - Bilingual System
// ==============================
// Usage: Add data-i18n="key" to any element. Text will swap on toggle.
// For inputs: data-i18n-placeholder="key" swaps placeholder text.
// The toggle button is injected by components.js.

var SP_LANG = (function() {
  // Two flavors of pages exist:
  //   1) Pages with a /fr mirror (have <link rel="alternate" hreflang="fr">
  //      pointing to a different URL). On these, trust the doc's lang
  //      attribute, because the user is already on the right mirror.
  //   2) Pages WITHOUT a mirror (like /account/*). These are bilingual
  //      via data-i18n attributes only, so trust localStorage so the
  //      user's preference from the previous page carries over.
  var docLang = (document.documentElement.lang || '').toLowerCase().slice(0, 2);
  var storedLang = localStorage.getItem('sp-lang');
  var hasMirror = (function() {
    var alts = document.querySelectorAll('link[rel="alternate"][hreflang]');
    for (var i = 0; i < alts.length; i++) {
      var hl = (alts[i].getAttribute('hreflang') || '').toLowerCase();
      if (hl !== 'x-default' && alts[i].getAttribute('href') &&
          alts[i].getAttribute('href') !== location.href) {
        return true;
      }
    }
    return false;
  })();
  var currentLang;
  if (hasMirror) {
    currentLang = (docLang === 'fr' || docLang === 'en') ? docLang : (storedLang || 'en');
  } else {
    currentLang = (storedLang === 'fr' || storedLang === 'en')
      ? storedLang
      : ((docLang === 'fr' || docLang === 'en') ? docLang : 'en');
  }

  var translations = {
    // ===== NAV / PROMO =====
    'promo': {
      en: 'FREE TOTE with your first order. Get your code.',
      fr: 'SAC GRATUIT avec votre première commande. Obtenez votre code.'
    },
    'promo.link': { en: 'Get your quote', fr: 'Obtenir votre soumission' },
    'promo.link.code': { en: 'Get your code', fr: 'Obtenir votre code' },
    'nav.products': { en: 'Products', fr: 'Produits' },
    'nav.services': { en: 'Services', fr: 'Services' },
    'nav.howitworks': { en: 'How It Works', fr: 'Comment ça marche' },
    'nav.portfolio': { en: 'Portfolio', fr: 'Portfolio' },
    'nav.drops': { en: 'Drops', fr: 'Drops' },
    'nav.inkwear': { en: 'Inkwear', fr: 'Inkwear' },
    'nav.youth': { en: 'Youth Initiative', fr: 'Initiative Jeunesse' },
    // Catalog tab for kids/baby blanks. Deliberately a different key from
    // 'nav.youth' above, which is the community programme.
    'nav.youthbaby': { en: 'Youth', fr: 'Enfants' },
    'nav.businesses': { en: 'For Businesses', fr: 'Pour entreprises' },
    'nav.about': { en: 'About', fr: 'À propos' },
    'nav.guides': { en: 'Guides', fr: 'Guides' },
    'nav.login': { en: 'Login', fr: 'Connexion' },
    'nav.quote': { en: 'Get a Quote', fr: 'Soumission' },

    // ===== FOOTER =====
    'footer.brand': {
      en: "Custom apparel printing in Montreal's West Island. DTG, DTF & Embroidery for brands, creators, and businesses. Open Mon-Fri 10am-4pm, Sat-Sun 12-4pm. Call before visiting.",
      fr: "Impression de vêtements personnalisés dans l'Ouest-de-l'Île de Montréal. DTG, DTF et broderie pour marques, créateurs et entreprises. Ouvert du lundi au vendredi de 10 h à 16 h, samedi et dimanche de 12 h à 16 h. Appelez avant de passer."
    },
    'footer.pages': { en: 'Pages', fr: 'Pages' },
    'footer.home': { en: 'Home', fr: 'Accueil' },
    'footer.getquote': { en: 'Get a Quote', fr: 'Soumission' },
    'footer.portfolio': { en: 'Portfolio', fr: 'Portfolio' },
    'footer.inkwear': { en: 'Inkwear', fr: 'Inkwear' },
    'footer.businesses': { en: 'For Businesses', fr: 'Pour entreprises' },
    'footer.about': { en: 'About', fr: 'À propos' },
    'footer.youth': { en: 'Youth Initiative', fr: 'Initiative Jeunesse' },
    'footer.services': { en: 'Services', fr: 'Services' },
    'footer.dtg': { en: 'DTG Printing', fr: 'Impression DTG' },
    'footer.dtf': { en: 'DTF Transfers', fr: 'Transferts DTF' },
    'footer.embroidery': { en: 'Embroidery', fr: 'Broderie' },
    'footer.designstudio': { en: 'Design Studio', fr: 'Studio de design' },
    'footer.contact': { en: 'Contact', fr: 'Contact' },
    'footer.location': { en: 'West Island, Montreal', fr: 'Ouest-de-l\'Île, Montréal' },
    'footer.rights': { en: '2026 Singhs Print. All rights reserved.', fr: '2026 Singhs Print. Tous droits réservés.' },
    'footer.tagline': { en: 'Custom Apparel Printing | Montreal, QC', fr: 'Impression de vêtements personnalisés | Montréal, QC' },
    // Mailing list (popup, footer form, quote/checkout boxes). The opt-in
    // sentences are sent to the CRM verbatim as the CASL consent record, so
    // keep them in step with CONSENT_TEXT in the CRM's lib/mailing/optin.ts.
    'mail.optin.email': { en: "Yes, email me deals and new drops from Singhs Print. Unsubscribe anytime.", fr: "Oui, envoyez-moi les promos et nouveautés de Singhs Print par courriel. Désabonnement en tout temps." },
    'mail.optin.sms':   { en: "Yes, text me deals from Singhs Print. A few texts a month. Reply STOP to opt out. Msg & data rates may apply.", fr: "Oui, envoyez-moi les promos de Singhs Print par texto. Quelques textos par mois. Répondez STOP pour vous désabonner. Des frais peuvent s'appliquer." },
    'mail.phone.ph':    { en: 'Mobile number (optional)', fr: 'Cellulaire (facultatif)' },
    'footer.news.h':    { en: 'Deals and new drops', fr: 'Promos et nouveautés' },
    'footer.news.p':    { en: 'A couple of emails a month. Unsubscribe anytime.', fr: 'Quelques courriels par mois. Désabonnement en tout temps.' },
    'footer.news.cta':  { en: 'Sign up', fr: "S'inscrire" },
    'footer.news.ok':   { en: "You're in. Check your inbox soon.", fr: 'Vous êtes inscrit. À bientôt dans votre boîte.' },
    'footer.news.err':  { en: "That didn't go through. Try again?", fr: "Ça n'a pas fonctionné. Réessayer ?" },
    'footer.privacy': { en: 'Privacy', fr: 'Confidentialité' },
    'footer.cookies': { en: 'Cookies', fr: 'Témoins' },
    'footer.terms': { en: 'Terms', fr: 'Conditions' },
    'footer.accessibility': { en: 'Accessibility', fr: 'Accessibilité' },
    'footer.cookieprefs': { en: 'Cookie preferences', fr: 'Préférences de témoins' },

    // ===== INDEX / HOME =====
    'home.badge': { en: '7 days 9–6 | West Island, Montreal', fr: 'Lun–Sam 9h–18h | Ouest-de-l\'Île, Montréal' },
    'home.hero.h1': {
      en: 'Custom T-Shirt &amp; Hoodie<br>Printing + Embroidery<br>in <span class="accent">Montreal</span>',
      fr: 'Impression de t-shirts<br>et hoodies + broderie<br>à <span class="accent">Montréal</span>'
    },
    // Legacy hero keys — superseded by home.hero.h1 (2026-06-11), kept for
    // any cached pages still referencing them.
    'home.hero.h1a': { en: "West Island's", fr: "L'Ouest-de-l'Île," },
    'home.hero.h1b': { en: 'custom apparel printing studio.', fr: 'votre studio d\'impression personnalisée.' },
    'home.hero.sub': {
      en: "DTG, DTF, embroidery, and bulk apparel printing from our Sainte-Anne-de-Bellevue studio. From {ordermin} pieces, fast turnaround, local pickup, and a mockup you approve before we print.",
      fr: "DTG, DTF et broderie depuis notre studio de Sainte-Anne-de-Bellevue. \u00c0 partir de {ordermin} pi\u00e8ces, ramassage local, et une maquette que vous approuvez avant l'impression. Sac gratuit avec votre premi\u00e8re commande."
    },
    'home.hero.cta1': { en: 'Get a Free Quote', fr: 'Soumission gratuite' },
    'home.hero.cta2': { en: 'See Our Work', fr: 'Voir nos réalisations' },
    'home.hero.guarantee': { en: 'Quality guarantee: if we misprint it, we reprint it.', fr: 'Garantie qualité : une erreur d\'impression, on réimprime.' },
    // Inline hero social-proof line (replaces old hero-stats block)
    'home.stats.orders': { en: 'Orders Completed', fr: 'Commandes complétées' },
    'home.stats.turnaround': { en: 'Day Avg Turnaround', fr: 'Jours délai moyen' },
    'home.stats.rating': { en: 'Google Rating', fr: 'Note Google' },
    // ===== THE FOLD =====
    // Added when the new hero shipped. Without these the French home page
    // rendered the entire fold in English -- check-home-client-proof caught it.
    'fold.addr':        { en: '83 rue Sainte-Anne, West Island, Montreal', fr: '83 rue Sainte-Anne, West Island, Montr\u00e9al' },
    'fold.h1a':         { en: 'Custom T&#8209;Shirt &amp; Hoodie', fr: 'Impression de t&#8209;shirts' },
    'fold.h1b':         { en: 'Printing + Embroidery',             fr: 'et hoodies + broderie' },
    'fold.h1c':         { en: 'in <em>Montreal</em>',              fr: '\u00e0 <em>Montr\u00e9al</em>' },
    'fold.lede':        { en: '<strong>Retail&#8209;grade work.</strong>',
                          fr: '<strong>Un travail de qualit\u00e9 commerciale.</strong>' },
    'fold.printingfor': { en: 'Printing for',  fr: 'On imprime pour' },
    'fold.start':       { en: 'Start a quote', fr: 'Demander une soumission' },
    'fold.garment':     { en: 'Garment',    fr: 'V\u00eatement' },
    'fold.pieces':      { en: 'Pieces',     fr: 'Quantit\u00e9' },
    'fold.decoration':  { en: 'Decoration', fr: 'D\u00e9coration' },
    'fold.cta':         { en: 'Start my quote', fr: 'Demander ma soumission' },
    'fold.subcta':      { en: 'No payment, no account. We reply within the hour, 9am&ndash;6pm.',
                          fr: 'Aucun paiement, aucun compte. On vous r\u00e9pond en moins d\u2019une heure, 9h&ndash;18h.' },
    'fold.opt.tshirt':    { en: 'T&#8209;shirts',        fr: 'T&#8209;shirts' },
    'fold.opt.hoodie':    { en: 'Hoodies',               fr: 'Hoodies' },
    'fold.opt.crewneck':  { en: 'Crewnecks',             fr: 'Cols ronds' },
    'fold.opt.polo':      { en: 'Polo shirts',           fr: 'Polos' },
    'fold.opt.hat':       { en: 'Hats &amp; caps',       fr: 'Chapeaux et casquettes' },
    'fold.opt.longsleeve':{ en: 'Long sleeve',           fr: 'Manches longues' },
    'fold.opt.joggers':   { en: 'Joggers / sweatpants',  fr: 'Joggers / pantalons' },
    'fold.opt.tote':      { en: 'Tote bags',             fr: 'Sacs fourre&#8209;tout' },
    'fold.opt.hivis':     { en: 'Hi&#8209;vis vests',    fr: 'Dossards haute visibilit\u00e9' },
    'fold.opt.other':     { en: 'Something else',        fr: 'Autre chose' },
    'fold.opt.byo':       { en: 'I already have the garments', fr: 'J\u2019ai d\u00e9j\u00e0 les v\u00eatements' },
    'fold.opt.b6':   { en: '6&ndash;11',      fr: '6&ndash;11' },
    'fold.opt.b12':  { en: '12&ndash;23',     fr: '12&ndash;23' },
    'fold.opt.b24':  { en: '24&ndash;49',     fr: '24&ndash;49' },
    'fold.opt.b50':  { en: '50&ndash;99',     fr: '50&ndash;99' },
    'fold.opt.b100': { en: '100&ndash;149',   fr: '100&ndash;149' },
    'fold.opt.b150': { en: '150&ndash;199',   fr: '150&ndash;199' },
    'fold.opt.b200': { en: '200+',     fr: '200+' },
    'fold.opt.printed': { en: 'Printed',  fr: 'Imprim\u00e9' },
    'fold.opt.stitched':{ en: 'Stitched', fr: 'Brod\u00e9' },
    'fold.opt.notsure': { en: 'Not sure yet', fr: 'Je ne sais pas encore' },
    // the live rule line under the selects, assembled in index.html
    'fold.note.tee':    { en: '<b>Free tee</b> included at this quantity - same design, added automatically.',
                          fr: '<b>T&#8209;shirt gratuit</b> inclus \u00e0 cette quantit\u00e9 - m\u00eame design, ajout\u00e9 automatiquement.' },
    'fold.note.tee15':  { en: 'Order <b>15 or more</b> and a free tee is added automatically.',
                          fr: 'Commandez <b>15 ou plus</b> et un t&#8209;shirt gratuit est ajout\u00e9 automatiquement.' },
    'fold.note.nomin':  { en: 'From {ordermin} pieces, any method.', fr: '\u00c0 partir de {ordermin} pi\u00e8ces, toute m\u00e9thode.' },
    'fold.note.byo':    { en: 'You ship the garments - we quote decoration only.',
                          fr: 'Vous fournissez les v\u00eatements - on cote la d\u00e9coration seulement.' },
    'home.trust.seework': { en: 'See the work \u2192', fr: 'Voir nos r\u00e9alisations \u2192' },
    'home.trust': {
      en: 'Trusted by brands & businesses across the West Island & Montreal',
      fr: 'La confiance des marques et entreprises de l\'Ouest-de-l\'Île et Montréal'
    },
    'home.products.h2': { en: 'What we print on', fr: 'Sur quoi on imprime' },
    'home.products.sub': {
      en: 'Premium blanks, printed or embroidered exactly how you want them.',
      fr: 'Des vêtements de qualité, imprimés ou brodés exactement comme vous le souhaitez.'
    },
    // Visit / contact section (replaced the closing "Ready to get started?" CTA, 2026-12-12)
    'home.visit.h2':    { en: 'Come see us in Sainte-Anne-de-Bellevue', fr: 'Venez nous voir à Sainte-Anne-de-Bellevue' },
    'home.visit.addr':  { en: '83 rue Sainte-Anne, Sainte-Anne-de-Bellevue, QC H9X 1L9', fr: '83 rue Sainte-Anne, Sainte-Anne-de-Bellevue, QC H9X 1L9' },
    'home.visit.note':  { en: 'Call about 30 minutes before you come by. We\'re usually printing in the back.', fr: 'Appelez environ 30 minutes avant de passer. On est souvent à l\'arrière en train d\'imprimer.' },
    'home.visit.call':  { en: 'Call (438) 544-3800', fr: 'Appelez le (438) 544-3800' },
    'home.visit.quote': { en: 'Get a quote', fr: 'Obtenir une soumission' },
    'home.stats.orderqty': { en: 'Order any qty', fr: 'Toute quantité' },
    // Proof bar
    'home.proof.oneshop':     { en: 'Every method, one shop', fr: 'Toutes les méthodes, un seul atelier' },
    'home.proof.methods':     { en: 'DTG, DTF and embroidery', fr: 'DTG, DTF et broderie' },
    'home.proof.mockup':      { en: 'Mockup before we print', fr: 'Maquette avant l\'impression' },
    'home.proof.mockup.sub':  { en: 'Every single order',  fr: 'Pour chaque commande' },
    'home.proof.artwork':     { en: 'Free artwork cleanup', fr: 'Retouche de visuel gratuite' },
    'home.proof.artwork.sub': { en: 'Print-ready, not your problem', fr: 'Prêt à imprimer, on s\'en occupe' },
    // Why us
    'home.diff.label': { en: 'The print shop problem', fr: 'Le problème des imprimeries' },
    'home.diff.h2': { en: "Most print shops make you pay to find out if they're any good.", fr: 'La plupart des imprimeries vous font payer pour découvrir si elles sont bonnes.' },
    'home.diff.sub': { en: "If you've ordered shirts before, you know the drill. Here's how we made it obsolete.", fr: 'Si vous avez déjà commandé des chandails, vous connaissez le refrain. Voici comment on l\'a rendu obsolète.' },
    'home.diff.r1.them': { en: '&ldquo;Call for pricing&rdquo;', fr: '« Appelez pour les prix »' },
    'home.diff.r1.us': { en: 'Live prices on 4,600 products, before you talk to anyone', fr: 'Prix en direct sur 4 600 produits, avant même de parler à quelqu\'un' },
    'home.diff.r2.them': { en: '24-piece minimums', fr: 'Minimums de 24 pièces' },
    'home.diff.r2.us': { en: '{ordermin}-piece minimum, not 24', fr: 'Minimum de {ordermin} pi\u00e8ces, pas 24' },
    'home.diff.r3.them': { en: 'First look at pickup, fingers crossed', fr: 'Premier aperçu au ramassage, on croise les doigts' },
    'home.diff.r3.us': { en: 'Mockup in ~1 hour you approve before the run', fr: 'Maquette en ~1 heure que vous approuvez avant la production' },
    'home.diff.r4.them': { en: 'Setup fees discovered on the invoice', fr: 'Frais de montage découverts sur la facture' },
    'home.diff.r4.us': { en: 'The quote price is the price you pay', fr: 'Le prix de la soumission est le prix que vous payez' },
    'home.diff.r5.them': { en: 'Outsourced to who-knows-where', fr: 'Sous-traité on ne sait où' },
    'home.diff.r5.us': { en: 'Every single order is processed by us. If a machine breaks, it\'s our problem, not yours.', fr: 'Chaque commande est traitée par nous. Si une machine brise, c\'est notre problème, pas le vôtre.' },
    'home.diff.r6.them': { en: '&ldquo;That\'s how the file came out&rdquo;', fr: '« C\'est le fichier qui était comme ça »' },
    'home.diff.r6.us': { en: 'Wrong print? We reprint or replace it.', fr: 'Impression ratée ? On la réimprime ou on la remplace.' },
    'home.diff.kicker': { en: 'Worst case: you get a free mockup and a firm number, and walk away knowing what this should cost. We put the risk on our side of the table on purpose.', fr: 'Au pire : vous repartez avec une maquette gratuite et un prix ferme, en sachant exactement combien ça devrait coûter. On a mis le risque de notre côté de la table, et c\'est voulu.' },
    'home.diff.cta': { en: 'Get a Free Quote', fr: 'Soumission gratuite' },
    'home.diff.more': { en: 'See the full comparison &rarr;', fr: 'Voir la comparaison complète &rarr;' },
    // FAQ
    'home.faq.h2':    { en: 'Common questions', fr: 'Questions fréquentes' },
    'home.faq.q1': { en: 'What printing services do you offer?', fr: 'Quels services d\'impression offrez-vous ?' },
    'home.faq.a1': { en: 'We specialize in <a href="/dtg-printing-montreal">DTG (Direct-to-Garment)</a>, <a href="/dtf-printing-montreal">DTF (Direct-to-Film)</a>, and <a href="/embroidery-montreal">embroidery</a>. Custom t-shirts, hoodies, crewnecks, uniforms, hats, and more, all decorated to the same standard in Montreal.', fr: 'On se spécialise en <a href="/fr/dtg-printing-montreal">DTG (impression directe sur vêtement)</a>, <a href="/fr/dtf-printing-montreal">DTF (transfert sur film)</a> et <a href="/fr/embroidery-montreal">broderie</a>. T-shirts, hoodies, crewnecks, uniformes, casquettes et plus - tout décoré selon la même norme à Montréal.' },
    'home.faq.q2': { en: 'Is there a minimum order?', fr: 'Y a-t-il une commande minimum ?' },
    'home.faq.a2': { en: '6 printed pieces of an item (12 embroidered), any mix of colours. Most shops start at 24. Want to see one first? Ask for a sample.', fr: '6 pièces imprimées d\'un article (12 brodées), toutes couleurs confondues. La plupart des ateliers commencent à 24. Vous voulez en voir un d\'abord? Demandez un échantillon.' },
    'home.faq.q3': { en: 'How fast can you complete an order?', fr: 'En combien de temps pouvez-vous compléter une commande ?' },
    'home.faq.a3': { en: "Standard turnaround is 5-10 business days from approved artwork. Rush is available on in-stock items: printed orders in 4 business days for 25% extra or 3 business days for 50% extra, embroidered orders in 5 business days for 50% extra. You'll get an exact timeline at the quote stage.", fr: "Le délai standard est de 5 à 10 jours ouvrables après l'approbation du visuel. Un service accéléré est offert sur les articles en stock : commandes imprimées en 4 jours ouvrables pour 25 % de plus ou en 3 jours ouvrables pour 50 % de plus, commandes brodées en 5 jours ouvrables pour 50 % de plus. On vous donne un échéancier précis à l'étape de la soumission." },
    'home.faq.q4': { en: 'Can you supply the blank apparel?', fr: 'Pouvez-vous fournir les vêtements vierges ?' },
    'home.faq.a4': { en: "Yes. We carry Gildan, Bella+Canvas, Comfort Colors, Champion, Next Level, Independent, American Apparel, Hanes, and dozens more. Or bring your own garments and we'll print on anything.", fr: 'Oui. On offre Gildan, Bella+Canvas, Comfort Colors, Champion, Next Level, Independent, American Apparel, Hanes et des dizaines d\'autres. Ou apportez vos propres vêtements et on imprime sur n\'importe quoi.' },
    'home.faq.q5': { en: 'What file types do you accept?', fr: 'Quels formats de fichier acceptez-vous ?' },
    'home.faq.a5': { en: "PNG, JPG, PDF, AI, PSD, SVG. Transparent PNG or vector recommended. Don't have print-ready art? We offer free design help.", fr: 'PNG, JPG, PDF, AI, PSD, SVG. PNG transparent ou vectoriel recommandé. Pas de visuel prêt pour l\'impression ? Notre studio de design vous aide gratuitement.' },
    'home.faq.q9': { en: 'What areas do you serve?', fr: 'Quels secteurs desservez-vous ?' },
    'home.faq.a9': { en: "We decorate in Sainte-Anne-de-Bellevue and deliver across Montreal's West Island (Pointe-Claire, Dorval, Kirkland, Beaconsfield, Pierrefonds, Baie-d'Urfé, L'Île-Bizard), greater Montreal, Laval, and the South Shore. Canada-wide shipping available for larger orders.", fr: "On décore à Sainte-Anne-de-Bellevue et livre dans tout l'Ouest-de-l'Île de Montréal (Pointe-Claire, Dorval, Kirkland, Beaconsfield, Pierrefonds, Baie-d'Urfé, L'Île-Bizard), le grand Montréal, Laval et la Rive-Sud. Expédition partout au Canada pour les commandes plus importantes." },
    'home.popup.h3':     { en: 'Get a free tote with your first order', fr: 'Un sac gratuit avec votre première commande' },
    'home.popup.p':      { en: 'Enter your email for your code. We print your logo on a tote and add it to your order, on us.', fr: 'Entrez votre courriel pour obtenir votre code. On imprime votre logo sur un sac et on l\'ajoute à votre commande, c\'est offert.' },
    'home.popup.codeh':  { en: 'Your code', fr: 'Votre code' },
    'home.popup.codep':  { en: 'It is saved for you. Add your items and the tote is waiting on your quote.', fr: 'Il est enregistré pour vous. Ajoutez vos articles et le sac vous attend sur votre soumission.' },
    'home.popup.go':     { en: 'Start my order', fr: 'Commencer ma commande' },
    'home.popup.phone':    { en: 'Mobile number', fr: 'Numéro de cellulaire' },
    'home.popup.emailopt': { en: 'Email (optional)', fr: 'Courriel (facultatif)' },
    'home.popup.optin':    { en: 'Yes, send me deals from Singhs Print.', fr: 'Oui, envoyez-moi les promos de Singhs Print.' },
    'home.popup.fine':     { en: 'We will also email you deals from Singhs Print now and then. Unsubscribe anytime.', fr: 'On vous enverra aussi des offres de Singhs Print de temps en temps. Désabonnement en tout temps.' },
    'home.popup.cta':    { en: 'Get my free tote', fr: 'Obtenir mon sac gratuit' },
    'home.popup.skip':   { en: 'Maybe later', fr: 'Plus tard' },
    // Unused after slice "popup → quote builder", kept so older cached pages
    // don't blank out the placeholder text if they reference these keys.
    'home.popup.name':   { en: 'Your name', fr: 'Votre nom' },
    'home.popup.email':  { en: 'Email', fr: 'Courriel' },
    'home.popup.submit': { en: 'Get my free tote', fr: 'Obtenir mon sac gratuit' },
    // Sticky mobile CTA
    'home.sticky.label': { en: 'Free tote with your first order', fr: 'Sac gratuit avec votre première commande' },
    'home.sticky.cta':   { en: 'Get Quote', fr: 'Soumission' },
    // Sitewide sticky CTA (injected by components.js on every page except /quote and /order)
    'sticky.label': { en: 'Ready when you are', fr: 'On est prêts' },
    'sticky.sub':   { en: 'From {ordermin} pieces \u00b7 5-10 day turnaround', fr: '\u00c0 partir de {ordermin} pi\u00e8ces \u00b7 d\u00e9lai de 5 \u00e0 10 jours' },
    'sticky.cta':   { en: 'Get a Quote →', fr: 'Soumission →' },
    // Mid-page CTA injected by components.js on long-form pages
    'midcta.eyebrow': { en: 'Quick check',                                       fr: 'Petite question' },
    'midcta.title':   { en: 'Got a project like this in mind?',                  fr: 'Vous avez un projet similaire en tête ?' },
    'midcta.copy':    { en: "Send us the details and we'll come back with a quote, mockup timeline, and price within the hour.", fr: 'Envoyez-nous les détails - soumission, échéancier de maquette et prix dans l\'heure.' },
    'midcta.btn':     { en: 'Get a free quote →',                                fr: 'Soumission gratuite →' },
    'midcta.alt':     { en: 'or call 438-544-3800',                              fr: 'ou appelez le 438-544-3800' },
    // Product category cards
    'home.badge.popular':    { en: 'Popular',     fr: 'Populaire' },
    'home.badge.bestseller': { en: 'Best Seller', fr: 'Best-seller' },
    'home.price.startingat': { en: 'Starting at', fr: 'À partir de' },
    'home.price.perunit':    { en: '/unit',       fr: ' / unité' },
    'home.cat.tshirts':      { en: 'Custom T-Shirts',        fr: 'T-shirts personnalisés' },
    'home.cat.hoodies':      { en: 'Custom Hoodies',         fr: 'Hoodies personnalisés' },
    'home.cat.crewnecks':    { en: 'Custom Crewnecks',       fr: 'Crewnecks personnalisés' },
    'home.cat.hats':         { en: 'Hats & Caps',            fr: 'Casquettes et chapeaux' },
    'home.cat.totes':        { en: 'Tote Bags',              fr: 'Sacs tote' },
    'home.cat.longsleeve':   { en: 'Long Sleeves',           fr: 'Manches longues' },
    'home.cat.polos':        { en: 'Polos',                  fr: 'Polos' },
    'home.cat.joggers':      { en: 'Joggers & Sweatpants',   fr: 'Joggers et pantalons molletonnés' },
    'home.products.bulknote':      { en: 'Bulk pricing available. The more you order, the less you pay per unit.', fr: 'Prix de volume disponibles. Plus vous commandez, moins vous payez à l\'unité.' },
    'home.products.browsecatalog': { en: 'Browse the full catalog - 4,600 blanks from Gildan, Bella+Canvas, Comfort Colors & more →', fr: 'Parcourez le catalogue complet - 4 600 vêtements vierges de Gildan, Bella+Canvas, Comfort Colors et plus →' },
    // Brand strip
    'home.brands.label': { en: 'The blanks we print on', fr: 'Les vêtements sur lesquels on imprime' },
    // Services
    // Service tags
    // Recent work
    'home.recent.h':       { en: 'Fresh off the press', fr: 'Tout juste sortis de presse' },
    'home.recent.viewall': { en: 'View all',            fr: 'Voir tout' },
    // Reviews
    'home.reviews.h':            { en: 'What customers say on Google', fr: 'Ce que nos clients disent sur Google' },
    'home.reviews.avg':          { en: '4.7/5 (37 reviews) average',    fr: '4,7/5 (37 avis) en moyenne' },
    'home.reviews.readall':      { en: 'Read all reviews',              fr: 'Lire tous les avis' },
    'home.reviews.author.label': { en: 'Google Review',                  fr: 'Avis Google' },

    // ===== ABOUT =====
    'footer.whyus': { en: 'Why us', fr: 'Pourquoi nous' },
    // ===== /why-us — the honest comparison page =====
    'whyus.hero.eyebrow': { en: 'The honest comparison', fr: 'La comparaison honnête' },
    'whyus.hero.h1': { en: "Most print shops make you pay to find out if they're any good.", fr: 'La plupart des imprimeries vous font payer pour découvrir si elles sont bonnes.' },
    'whyus.hero.p': { en: 'You send your logo, wait a week for a price, pay up front, and the first time you see your shirt is at pickup. We built Singhs Print to be the opposite of that. Judge for yourself.', fr: 'Vous envoyez votre logo, attendez une semaine pour un prix, payez d\'avance, et la première fois que vous voyez votre chandail, c\'est au ramassage. On a bâti Singhs Print pour être l\'exact contraire. Jugez par vous-même.' },
    'whyus.hero.cta': { en: 'Get a Free Quote &rarr;', fr: 'Soumission gratuite &rarr;' },
    'whyus.cmp.h2': { en: 'What sucks about ordering custom apparel, and what we did about it', fr: 'Ce qui est pénible quand on commande des vêtements personnalisés, et ce qu\'on a fait pour y remédier' },
    'whyus.cmp.sub': { en: "If you've ordered custom shirts before, you've lived the left column.", fr: 'Si vous avez déjà commandé des chandails personnalisés, vous avez vécu la colonne de gauche.' },
    'whyus.cmp.them': { en: 'The usual experience', fr: 'L\'expérience habituelle' },
    'whyus.cmp.us': { en: 'At Singhs Print', fr: 'Chez Singhs Print' },
    'whyus.cmp.r1.them': { en: '&ldquo;Call for pricing.&rdquo; Two emails, four days, then a PDF you have to decode.', fr: '« Appelez pour les prix. » Deux courriels, quatre jours, puis un PDF à décoder.' },
    'whyus.cmp.r1.us': { en: '<strong>Live prices on 4,600 products.</strong> See your number before you ever talk to a human.', fr: '<strong>Prix en direct sur 4 600 produits.</strong> Voyez votre chiffre avant même de parler à un humain.' },
    'whyus.cmp.r2.them': { en: "24-piece minimum before they'll even open your file.", fr: 'Minimum de 24 pièces avant même d\'ouvrir votre fichier.' },
    'whyus.cmp.r2.us': { en: '<strong>{ordermin} pieces.</strong> Not 24, not 48 - and six get the same care as a thousand.', fr: '<strong>{ordermin} pi\u00e8ces.</strong> Pas 24, pas 48 - et six re\u00e7oivent le m\u00eame soin que mille.' },
    'whyus.cmp.r3.them': { en: 'The first time you see your shirt is at pickup. Fingers crossed.', fr: 'La première fois que vous voyez votre chandail, c\'est au ramassage. On croise les doigts.' },
    'whyus.cmp.r3.us': { en: '<strong>Photoreal mockup in about an hour</strong> that you approve before we print.', fr: '<strong>Maquette photoréaliste en environ une heure</strong> que vous approuvez avant l\'impression.' },
    'whyus.cmp.r4.them': { en: 'Setup fee. Art fee. Rush fee. All discovered on the invoice.', fr: 'Frais de montage. Frais de graphisme. Frais d\'urgence. Tous découverts sur la facture.' },
    'whyus.cmp.r4.us': { en: '<strong>The price on the quote is the price you pay.</strong> Taxes and shipping shown at checkout, not after.', fr: '<strong>Le prix de la soumission est le prix que vous payez.</strong> Taxes et livraison affichées au paiement, pas après.' },
    'whyus.cmp.r5.them': { en: "Production outsourced to a shop you'll never see, on a timeline nobody controls.", fr: 'Production sous-traitée à un atelier que vous ne verrez jamais, sur un échéancier que personne ne contrôle.' },
    'whyus.cmp.r5.us': { en: '<strong>Every single order is processed by us, start to finish.</strong> In this industry a machine can break. When it happens here, we tell you and we fix it. There is no third party to chase.', fr: '<strong>Chaque commande est traitée par nous, du début à la fin.</strong> Dans ce métier, une machine peut briser. Quand ça arrive chez nous, on vous le dit et on règle le problème. Aucun tiers à courir après.' },
    'whyus.cmp.r6.them': { en: "Print came out wrong? &ldquo;That's how the file was.&rdquo;", fr: 'Impression ratée ? « C\'est le fichier qui était comme ça. »' },
    'whyus.cmp.r6.us': { en: '<strong>Print issue or defect? We reprint or replace it. Period.</strong> No form, no fight.', fr: '<strong>Défaut d\'impression ? On réimprime ou on remplace. Point.</strong> Pas de formulaire, pas de chicane.' },
    'whyus.risk.h2': { en: "Here's the worst that can happen.", fr: 'Voici le pire qui puisse arriver.' },
    'whyus.risk.p1': { en: "You request a quote. A real human answers within the hour, 9am&ndash;6pm, 7 days a week. You get a photoreal mockup of your actual design on your actual garment, and a real number. If you don't like it, you walk away having spent nothing, knowing exactly what this should cost anywhere.", fr: 'Vous demandez une soumission. Un vrai humain répond en moins d\'une heure, de 9 h à 18 h, 7 jours sur 7. Vous recevez une maquette photoréaliste de votre design sur votre vêtement, et un vrai prix. Si ça ne vous convient pas, vous repartez sans avoir dépensé un sou, en sachant exactement combien ça devrait coûter, partout.' },
    'whyus.risk.p2': { en: 'If you do order: a free tote with your first order, and a fix-it-free promise on any misprint.', fr: 'Si vous commandez : un sac gratuit avec votre première commande, et une promesse de correction gratuite en cas d\'erreur d\'impression.' },
    'whyus.risk.kicker': { en: "The risk lives on our side of the table. That's on purpose.", fr: 'Le risque est de notre côté de la table. C\'est voulu.' },
    'whyus.proof.rating': { en: '(37 reviews) on Google', fr: '(37 avis) sur Google' },
    'whyus.proof.orders': { en: 'orders delivered', fr: 'commandes livrées' },
    'whyus.proof.days': { en: 'day standard turnaround', fr: 'jours de délai standard' },
    'whyus.proof.lang': { en: 'service in both languages', fr: 'service dans les deux langues' },
    'whyus.cta.h2': { en: 'Stop emailing print shops. Start seeing prices.', fr: 'Arrêtez d\'écrire aux imprimeries. Commencez à voir les prix.' },
    'whyus.cta.p': { en: 'Browse 4,600 blanks with live pricing, or send us your design and get a mockup within the hour.', fr: 'Parcourez 4 600 vêtements avec prix en direct, ou envoyez-nous votre design et recevez une maquette en moins d\'une heure.' },
    'whyus.cta.b1': { en: 'Get a Free Quote &rarr;', fr: 'Soumission gratuite &rarr;' },
    'whyus.cta.b2': { en: 'Browse the catalog', fr: 'Parcourir le catalogue' },
    'about.hero.h1': { en: 'Montreal\'s custom apparel studio,<br>built in Sainte-Anne-de-Bellevue.', fr: 'L\'imprimerie de vêtements personnalisés de Montréal,<br>née à Sainte-Anne-de-Bellevue.' },
    'about.hero.p': {
      en: 'Imprimerie Singhs Print is a family-run apparel decorator on the West Island of Montreal. DTG, DTF and embroidery for student organizations, local businesses, and Net-30 corporate accounts, with 4,600 blank styles, a 1-hour quote turnaround during business hours, and a real human reply every time.',
      fr: 'Imprimerie Singhs Print est un décorateur de vêtements familial dans l\'Ouest-de-l\'Île de Montréal. DTG, DTF et broderie pour les organisations étudiantes, les entreprises locales et les comptes corporatifs Net-30, avec 4 600 styles de vêtements vierges, une soumission en 1 heure pendant les heures d\'ouverture et une vraie réponse humaine à chaque fois.'
    },
    'about.image.studio':  { en: 'The studio · Sainte-Anne-de-Bellevue', fr: 'Le studio · Sainte-Anne-de-Bellevue' },
    'about.image.methods': { en: 'DTG · DTF · Embroidery',                fr: 'DTG · DTF · Broderie' },
    'about.image.work':    { en: 'Recent client work',                    fr: 'Travaux clients récents' },
    'about.hero.chip.local':     { en: 'West Island, Montreal',       fr: 'Ouest-de-l\'Île, Montréal' },
    'about.hero.chip.bilingual': { en: 'EN · FR',                     fr: 'EN · FR' },
    'about.hero.chip.neq':       { en: 'NEQ 1181573313',              fr: 'NEQ 1181573313' },
    'about.hero.chip.net30':     { en: 'Net-30 for repeat accounts',  fr: 'Net-30 pour comptes récurrents' },

    'about.who.label': { en: 'Who we are', fr: 'Qui sommes-nous' },
    'about.who.h2': { en: 'A West Island studio that takes your order personally', fr: 'Un studio de l\'Ouest-de-l\'Île qui prend votre commande personnellement' },
    'about.who.p1': {
      en: 'Singhs Print was started by a small family team in Sainte-Anne-de-Bellevue because we were tired of seeing custom apparel done sloppily: slow turnarounds, inconsistent quality, and shops that treated small orders like a nuisance.',
      fr: 'Singhs Print a été lancée par une petite équipe familiale à Sainte-Anne-de-Bellevue parce qu\'on en avait assez de voir l\'impression personnalisée mal faite : délais lents, qualité incohérente et ateliers qui traitaient les petites commandes comme un dérangement.'
    },
    'about.who.p2': {
      en: 'Every order, whether it\'s 5 t-shirts for a birthday or 500 hoodies for a brand launch, runs through the same mockup-and-approve process. Every order runs the same route through our Montreal studio, from artwork prep to final QC. We\'re Quebec-registered (Imprimerie Singhs Print · NEQ 1181573313), and GST and QST compliant. Important if you\'re a procurement-led organization or just like knowing the people printing your gear aren\'t trading out of a parking lot.',
      fr: 'Chaque commande, que ce soit 5 t-shirts pour un anniversaire ou 500 hoodies pour un lancement de marque, passe par le même processus de maquette et d\'approbation. Chaque commande suit le même parcours dans notre studio de Montréal, de la préparation du fichier au CQ final. Nous sommes immatriculés au Québec (Imprimerie Singhs Print · NEQ 1181573313), conformes à la TPS et à la TVQ. Important si vous êtes une organisation pilotée par les achats ou si vous aimez simplement savoir que les gens qui impriment vos vêtements ne travaillent pas depuis un stationnement.'
    },

    'about.stats.orders':  { en: 'Orders decorated',                fr: 'Commandes décorées' },
    'about.stats.rating':  { en: 'Google rating · 37 reviews',      fr: 'Note Google · 37 avis' },
    'about.stats.blanks':  { en: 'Blank styles in catalog',         fr: 'Styles vierges au catalogue' },
    'about.stats.quote':   { en: 'Typical quote turnaround',        fr: 'Délai typique de soumission' },

    'about.what.label': { en: 'What we do', fr: 'Ce qu\'on fait' },
    'about.what.h2': { en: 'DTG, DTF and embroidery, handled end to end', fr: 'DTG, DTF et broderie, pris en charge de bout en bout' },
    'about.what.p1': {
      en: 'Having every method on the table means we recommend the right one for your project instead of forcing everything through one machine. Cotton tees? DTG. Polyester athleisure and dark blends? DTF. Logo embroidery on caps, polos, and jackets? Stitched to spec.',
      fr: 'Avoir toutes les méthodes à notre disposition nous permet de recommander la bonne pour votre projet plutôt que de tout forcer à travers une seule machine. T-shirts en coton ? DTG. Athleisure en polyester et mélanges foncés ? DTF. Broderie de logos sur casquettes, polos et vestes ? Cousue selon vos specs.'
    },
    'about.what.p2': {
      en: 'We carry 4,600 blank styles from S&S Activewear, SanMar and AlphaBroder. Every major mill from Gildan and Bella+Canvas to Comfort Colors, Champion, Next Level, Independent and American Apparel. Bring your own garments if you\'d prefer, and we\'ll decorate yours at the same per-piece rate.',
      fr: 'Nous offrons plus de 1 100 styles vierges chez S&S Activewear, SanMar et AlphaBroder. Toutes les grandes marques, de Gildan et Bella+Canvas à Comfort Colors, Champion, Next Level, Independent et American Apparel. Apportez vos propres vêtements si vous préférez, et nous décorerons les vôtres au même tarif par pièce.'
    },

    'about.clients.label': { en: 'Who we work with', fr: 'Avec qui on travaille' },
    'about.clients.h2': { en: 'From McGill clubs to construction crews to Saturday markets', fr: 'Des clubs McGill aux équipes de construction en passant par les marchés du samedi' },
    'about.clients.p1': {
      en: 'Our work goes out to McGill student organizations (sororities, fraternities, sport clubs), Concordia associations, West Island restaurants and gyms, construction and landscaping outfits, Quebec institutions like the Morgan Arboretum, and content creators launching merch drops. Sigma Chi, McGill Pizza, Old Soul, Montreal Pinball, CUSEC, Artwood Construction, Durante Landscapers, CANAUST and dozens more.',
      fr: 'Notre travail part vers des organisations étudiantes de McGill (sororités, fraternités, clubs sportifs), des associations de Concordia, des restaurants et gyms de l\'Ouest-de-l\'Île, des entreprises de construction et d\'aménagement paysager, des institutions québécoises comme l\'Arboretum Morgan, et des créateurs de contenu qui lancent des drops merch. Sigma Chi, McGill Pizza, Old Soul, Montreal Pinball, CUSEC, Artwood Construction, Durante Landscapers, CANAUST et des dizaines d\'autres.'
    },
    'about.clients.p2': {
      en: 'Our minimum is 6 printed pieces of an item, or 12 embroidered, any mix of colours, which is lower than most decorators in the city. No judgment for first-timers, no extra friction for repeat clients. Standing accounts move onto Net-30 terms after a couple of clean orders, and procurement-led organizations can sign an MSA and submit RFPs through our intake form.',
      fr: 'Notre minimum est de {ordermin} pi\u00e8ces imprim\u00e9es d\u2019un article, ou 12 brod\u00e9es, toutes couleurs confondues, ce qui est plus bas que la plupart des d\u00e9corateurs de la ville. Pas de jugement pour les nouveaux clients, pas de friction supplémentaire pour les habitués. Les comptes récurrents passent aux modalités Net-30 après quelques commandes propres, et les organisations pilotées par les achats peuvent signer une entente-cadre et soumettre des appels d\'offres via notre formulaire d\'admission.'
    },

    'about.values.h2': { en: 'How we work', fr: 'Comment on travaille' },
    'about.values.sub': {
      en: 'Six things we promise on every order. The same way for a sorority tee run as for a 1,000-piece corporate rollout.',
      fr: 'Six engagements sur chaque commande. Autant pour un lot de t-shirts de sororité que pour un déploiement corporatif de 1 000 pièces.'
    },
    'about.values.transparent.h': { en: 'Transparent pricing', fr: 'Prix transparents' },
    'about.values.transparent.p': {
      en: 'A firm written quote upfront with no hidden fees. Bulk tiers kick in at 6+ of the same item and design, any colours. Net-30 terms for approved repeat accounts.',
      fr: 'Une soumission écrite ferme dès le départ, sans frais cachés. Les paliers volume commencent à 6 pièces et plus du même article avec le même visuel, toutes couleurs confondues. Net-30 pour les comptes récurrents approuvés.'
    },
    'about.values.sample.h': { en: 'Mockup-first approach', fr: 'Approche maquette d\'abord' },
    'about.values.sample.p': {
      en: 'You approve a photoreal mockup before we print anything - colors, placement and sizing.',
      fr: 'Vous approuvez une maquette photoréaliste avant qu\'on imprime quoi que ce soit - couleurs, placement et taille.'
    },
    'about.values.turnaround.h': { en: 'Real turnaround times', fr: 'De vrais délais de livraison' },
    'about.values.turnaround.p': {
      en: 'Orders run 5-10 business days from approved artwork. Rush is available on in-stock items: printed orders in 4 business days for 25% extra or 3 business days for 50% extra, embroidered orders in 5 business days for 50% extra. We don\'t quote timelines we can\'t hit.',
      fr: 'Les commandes prennent de 5 à 10 jours ouvrables après l\'approbation du visuel. Un service accéléré est offert sur les articles en stock : commandes imprimées en 4 jours ouvrables pour 25 % de plus ou en 3 jours ouvrables pour 50 % de plus, commandes brodées en 5 jours ouvrables pour 50 % de plus. On ne promet pas de délais qu\'on ne peut pas tenir.'
    },
    'about.values.qc.h': { en: 'Quality control', fr: 'Contrôle de qualité' },
    'about.values.qc.p': {
      en: 'Every piece inspected before it ships, so we catch issues while we can still fix them.',
      fr: 'Chaque pièce inspectée avant l\'expédition, pour repérer les problèmes pendant qu\'on peut encore les corriger.'
    },
    'about.values.design.h': { en: 'Free design help', fr: 'Aide au design gratuite' },
    'about.values.design.p': {
      en: 'Don\'t have print-ready artwork? Our in-studio designers handle cleanups, mockups and brand prep at no extra charge.',
      fr: 'Votre visuel n\'est pas prêt pour l\'impression ? Nos designers en studio s\'occupent des retouches, maquettes et préparation de marque sans frais supplémentaires.'
    },
    'about.values.delivery.h': { en: 'Local pickup + Canada-wide ship', fr: 'Ramassage local + expédition pancanadienne' },
    'about.values.delivery.p': {
      en: 'Free pickup at our Sainte-Anne-de-Bellevue studio, courier delivery across the West Island and Montreal, and Canada-wide shipping.',
      fr: 'Ramassage gratuit à notre studio de Sainte-Anne-de-Bellevue, livraison par messagerie dans l\'Ouest-de-l\'Île et à Montréal, et expédition partout au Canada.'
    },

    'about.creds.h2': { en: 'Boring details that matter', fr: 'Détails ennuyants qui comptent' },
    'about.creds.sub': {
      en: 'The legitimacy paperwork that procurement asks about before they cut a PO.',
      fr: 'La paperasse de légitimité que les services d\'achats demandent avant d\'émettre un bon de commande.'
    },
    'about.creds.legal.h':     { en: 'Imprimerie Singhs Print',                fr: 'Imprimerie Singhs Print' },
    'about.creds.legal.p':     {
      en: '95558110 QUEBEC INC · Quebec-registered NEQ 1181573313 · 83 rue Sainte-Anne, Sainte-Anne-de-Bellevue, QC H9X 1L9',
      fr: '95558110 QUÉBEC INC · Immatriculée au Québec NEQ 1181573313 · 83 rue Sainte-Anne, Sainte-Anne-de-Bellevue, QC H9X 1L9'
    },
    'about.creds.tax.h':       { en: 'GST & QST registered',                  fr: 'Inscrite à la TPS et à la TVQ' },
    'about.creds.tax.p':       {
      en: 'GST 71581 7169 RT0001 · QST 1233348101 TQ0001. Properly remitted, invoices are PO-ready.',
      fr: 'TPS 71581 7169 RT0001 · TVQ 1233348101 TQ0001. Correctement remises, factures prêtes pour les bons de commande.'
    },
    'about.creds.terms.h':     { en: 'Net-30 for approved accounts',          fr: 'Net-30 pour comptes approuvés' },
    'about.creds.terms.p':     {
      en: 'Full payment to start production. Net-30 after the first couple of clean orders. Standing programs negotiate from there.',
      fr: 'Paiement complet pour démarrer la production. Net-30 après quelques commandes propres. Les programmes récurrents se négocient à partir de là.'
    },
    'about.creds.msa.h':       { en: 'MSA & RFP intake',                      fr: 'Entente-cadre et appels d\'offres' },
    'about.creds.msa.p':       {
      en: 'Procurement-led organizations can sign a Master Service Agreement and submit per-line RFPs through our intake form. We turn them around inside one business day.',
      fr: 'Les organisations pilotées par les achats peuvent signer une entente-cadre de service et soumettre des appels d\'offres ligne par ligne via notre formulaire d\'admission. On les retourne en un jour ouvrable.'
    },
    'about.creds.bilingual.h': { en: 'Bilingual EN / FR',                     fr: 'Bilingue EN / FR' },
    'about.creds.bilingual.p': {
      en: 'Quotes, invoices, samples and emails available in both official languages. Bill 96-aligned for Quebec-based clients.',
      fr: 'Soumissions, factures, échantillons et courriels disponibles dans les deux langues officielles. Conforme à la Loi 96 pour les clients québécois.'
    },

    'about.map.h2': { en: 'Visit our studio', fr: 'Visitez notre studio' },
    'about.map.p': {
      en: '83 rue Sainte-Anne, Sainte-Anne-de-Bellevue · Montreal\'s West Island. Open Mon-Fri 10am-4pm, Sat-Sun 12-4pm. Call 438-544-3800 before you come by. Production runs all day and we like to set aside time for visitors.',
      fr: '83 rue Sainte-Anne, Sainte-Anne-de-Bellevue · Ouest-de-l\'Île de Montréal. Ouvert du lundi au vendredi de 10 h à 16 h, samedi et dimanche de 12 h à 16 h. Appelez au 438-544-3800 avant de passer. La production tourne toute la journée et on aime garder du temps pour les visiteurs.'
    },
    'about.cta.h2': { en: 'Ready to get started?', fr: 'Prêt à commencer ?' },
    'about.cta.p': {
      en: 'Send us your spec and we\'ll come back with a firm quote, mockup timeline and Net-30 paperwork, usually within the hour during business hours.',
      fr: 'Envoyez-nous votre devis et on revient avec une soumission ferme, un échéancier de maquette et la paperasse Net-30, généralement en moins d\'une heure pendant les heures d\'ouverture.'
    },
    'about.cta.btn': { en: 'Get a Free Quote', fr: 'Soumission gratuite' },

    // ===== PORTFOLIO =====
    'portfolio.h1': { en: 'Our work', fr: 'Nos réalisations' },
    'portfolio.sub': {
      en: 'Recent prints, merch drops, uniforms, and creative projects, all out of our Montreal studio.',
      fr: 'Impressions recentes, lancements de merch, uniformes et projets creatifs, le tout réalisé dans notre studio de Montréal.'
    },
    'portfolio.filter.all': { en: 'All', fr: 'Tout' },
    'portfolio.filter.dtg': { en: 'DTG', fr: 'DTG' },
    'portfolio.filter.dtf': { en: 'DTF', fr: 'DTF' },
    'portfolio.filter.embroidery': { en: 'Embroidery', fr: 'Broderie' },
    'portfolio.cta.h2': { en: 'Like what you see?', fr: 'Vous aimez ce que vous voyez ?' },
    'portfolio.cta.p': {
      en: 'Let\'s make something great for your brand, team, or next event.',
      fr: 'Créons quelque chose de génial pour votre marque, équipe ou prochain événement.'
    },
    'portfolio.cta.btn': { en: 'Get a Free Quote', fr: 'Soumission gratuite' },

    // ===== INKWEAR =====
    'inkwear.label': { en: 'By Singhs Print', fr: 'Par Singhs Print' },
    'inkwear.tagline': { en: 'Turning tattoo art into wearable designs.', fr: 'Transformer l\'art du tatouage en designs portables.' },
    'inkwear.sub': {
      en: 'A merch partnership for tattoo studios. Your clients already invest in personal art. That connection doesn\'t have to end at the chair.',
      fr: 'Un partenariat merch pour les studios de tatouage. Vos clients investissent déjà dans l\'art personnel. Ce lien ne doit pas se terminer au fauteuil.'
    },
    'inkwear.hero.cta1': { en: 'See How It Works', fr: 'Voir comment ça marche' },
    'inkwear.hero.cta2': { en: 'Partner With Us', fr: 'Devenez partenaire' },
    'inkwear.what.label': { en: 'What We Do', fr: 'Ce qu\'on fait' },
    'inkwear.what.h2': { en: 'We help tattoo studios monetize their artwork', fr: 'On aide les studios de tatouage a monetiser leur art' },
    'inkwear.what.sub': {
      en: 'No equipment. No production headaches. We handle design prep, printing, and fulfillment from our West Island studio.',
      fr: 'Aucun équipement. Aucun mal de tété de production. On gere la préparation, l\'impression et la livraison depuis notre studio de l\'Ouest-de-l\'Île.'
    },
    'inkwear.stream1.tag': { en: 'Revenue Stream 1', fr: 'Source de revenus 1' },
    'inkwear.stream1.h': { en: 'Post-Tattoo Upsell', fr: 'Vente après-tatouage' },
    'inkwear.stream1.p': {
      en: 'Offer clients apparel featuring their tattoo design, printed or embroidered immediately after their session. It captures the excitement of the moment and gives them a personalized extension of their new art.',
      fr: 'Offrez a vos clients des vêtements avec leur design de tatouage, imprimés ou brodés juste après leur session. Cela capture l\'excitation du moment et prolonge leur nouvel art.'
    },
    'inkwear.stream2.tag': { en: 'Revenue Stream 2', fr: 'Source de revenus 2' },
    'inkwear.stream2.h': { en: 'In-Shop Merch Shelf', fr: 'Étagère merch en boutique' },
    'inkwear.stream2.p': {
      en: 'Sell artist-designed apparel directly in your studio. Showcase your artists\' flash sheets and custom designs on premium garments for walk-ins and loyal clients. Build a brand beyond the chair.',
      fr: 'Vendez des vêtements designes par vos artistes directement en studio. Présentez vos flash sheets et designs personnalisés sur des vêtements haut de gamme. Construisez une marque au-dela du fauteuil.'
    },
    'inkwear.statement': {
      en: 'Tattoo clients already spend hundreds on designs they connect with emotionally. Now they can wear them too.',
      fr: 'Les clients de tatouage dépensent déjà des centaines de dollars pour des designs auxquels ils s\'attachent. Maintenant, ils peuvent aussi les porter.'
    },
    'inkwear.why.label': { en: 'Why It Works', fr: 'Pourquoi ça marche' },
    'inkwear.why.h2': { en: 'Everyone wins', fr: 'Tout le monde y gagne' },
    'inkwear.why.studios': { en: 'Tattoo Studios', fr: 'Studios de tatouage' },
    'inkwear.why.artists': { en: 'Artists', fr: 'Artistes' },
    'inkwear.why.sp': { en: 'Singhs Print', fr: 'Singhs Print' },
    'inkwear.hiw.label': { en: 'How It Works', fr: 'Comment ça marche' },
    'inkwear.hiw.h2': { en: 'Simple for you, seamless for your clients', fr: 'Simple pour vous, transparent pour vos clients' },
    'inkwear.hiw.step1.h': { en: 'Send us the artwork', fr: 'Envoyez-nous le visuel' },
    'inkwear.hiw.step1.p': {
      en: 'Share the tattoo design, flash sheet, or sketch. We prep it for print at no extra charge.',
      fr: 'Partagez le design de tatouage, la feuille flash ou le croquis. On le prépare pour l\'impression sans frais supplémentaires.'
    },
    'inkwear.hiw.step2.h': { en: 'We print a sample', fr: 'On imprimé un échantillon' },
    'inkwear.hiw.step2.p': {
      en: 'You approve the sample before anything goes into production. Pick your blanks, colors, and placements.',
      fr: 'Vous approuvez l\'échantillon avant la production. Choisissez vos vêtements, couleurs et emplacements.'
    },
    'inkwear.hiw.step3.h': { en: 'Sell in your studio', fr: 'Vendez dans votre studio' },
    'inkwear.hiw.step3.p': {
      en: 'Stock your merch shelf or offer it as a post-session add-on. We handle reorders and scaling when you\'re ready.',
      fr: 'Garnissez votre étagère merch ou offrez-le en ajout après la session. On gere les recommandés et la croissance quand vous êtes prêts.'
    },
    'inkwear.cta.tagline': { en: 'Let\'s start small. One design. One product.', fr: 'Commencons petit. Un design. Un produit.' },
    'inkwear.cta.h2': { en: 'If it works, we scale.', fr: 'Si ça marché, on grandit.' },
    'inkwear.cta.sub': {
      en: 'Get in touch to set up your first sample run. No commitment, and {min} pieces is enough.',
      fr: 'Contactez-nous pour votre premier \u00e9chantillon. Aucun engagement, et {min} pi\u00e8ces suffisent.'
    },
    'inkwear.cta.email': { en: 'Email sales@singhsprint.com', fr: 'Écrire à sales@singhsprint.com' },
    'inkwear.cta.or': { en: '- or -', fr: '- ou -' },
    'inkwear.form.studio':  { en: 'Studio name (e.g. Maison Tattoo)', fr: 'Nom du studio (ex. Maison Tattoo)' },
    'inkwear.form.name':    { en: 'Your name', fr: 'Votre nom' },
    'inkwear.form.email':   { en: 'Email', fr: 'Courriel' },
    'inkwear.form.what':    { en: 'What you\'d like to sell (flash sheets, signature designs, post-tattoo upsell tees, ...)', fr: 'Ce que vous voulez vendre (planches flash, designs signatures, t-shirts post-tatouage, ...)' },
    'inkwear.form.submit':  { en: 'Start the conversation →', fr: 'Démarrer la conversation →' },
    'inkwear.form.missing': { en: 'Please fill every field.', fr: 'Veuillez remplir tous les champs.' },
    'inkwear.form.sending': { en: 'Sending…', fr: 'Envoi en cours…' },
    'inkwear.form.thanks':  { en: '✓ Thanks - we\'ll reach out within one business day.', fr: '✓ Merci - on vous répond en un jour ouvrable.' },
    'inkwear.form.error':   { en: 'Couldn\'t send - please email sales@singhsprint.com directly.', fr: 'Envoi impossible - écrivez à sales@singhsprint.com.' },

    // ===== BUSINESSES =====
    'biz.label': { en: 'For Businesses', fr: 'Pour entreprises' },
    'biz.hero.h1': { en: 'Custom apparel at<br>volume pricing', fr: 'Vêtements personnalisés<br>a prix de volume' },
    'biz.hero.sub': {
      en: 'Staff uniforms, corporate swag, event merch, team gear. Transparent bulk pricing, dedicated account support, and everything printed in-house at our West Island studio.',
      fr: 'Uniformes d\'équipe, swag corporatif, merch événementiel, vêtements d\'équipe. Prix de volume transparents, support dédié et tout imprimé sur place dans notre studio de l\'Ouest-de-l\'Île.'
    },
    'biz.hero.cta1': { en: 'See Volume Pricing', fr: 'Voir les prix de volume' },
    'biz.hero.cta2': { en: 'Get a Custom Quote', fr: 'Obtenir une soumission' },
    'biz.who.label': { en: 'Who We Serve', fr: 'Qui on sert' },
    'biz.who.h2': { en: 'Built for businesses of every size', fr: 'Concu pour les entreprises de toute taille' },
    'biz.who.sub': {
      en: 'From a 10-person cafe team to a 500-unit corporate order, we treat every account with the same care and quality.',
      fr: 'D\'une équipe de 10 personnes dans un café a une commande corporative de 500 unites, on traite chaque compte avec le même soin et la même qualité.'
    },
    'biz.seg1.h': { en: 'Gyms, Cafes & Restaurants', fr: 'Gyms, cafés et restaurants' },
    'biz.seg1.p': {
      en: 'Branded staff uniforms and merchandise that represent your brand every day.',
      fr: 'Uniformes d\'équipe et produits de marque qui representent votre entreprise chaque jour.'
    },
    'biz.seg2.h': { en: 'Schools, Universities & Clubs', fr: 'Écoles, universites et clubs' },
    'biz.seg2.p': {
      en: 'Team gear, event merch, and student org apparel with fast turnaround.',
      fr: 'Vêtements d\'équipe, merch événementiel et vêtements d\'association etudiante avec un délai rapide.'
    },
    'biz.seg3.h': { en: 'Corporate & Startups', fr: 'Corporatif et startups' },
    'biz.seg3.p': {
      en: 'Company swag, onboarding kits, conference giveaways, and branded everything.',
      fr: 'Swag d\'entreprise, kits d\'accueil, cadeaux de conference et tout ce qui est de marque.'
    },
    'biz.why.label': { en: 'Why Businesses Choose Us', fr: 'Pourquoi les entreprises nous choisissent' },
    'biz.why.h2': { en: 'More than just a print shop', fr: 'Plus qu\'une simple imprimerie' },
    'biz.why.pricing.h': { en: 'Transparent Volume Pricing', fr: 'Prix de volume transparents' },
    'biz.why.pricing.p': {
      en: 'No surprises. See your exact per-unit cost upfront based on quantity and print sides.',
      fr: 'Pas de surprises. Voyez votre coût exact par unite selon la quantité et les côtés d\'impression.'
    },
    'biz.why.sample.h': { en: 'Mockup Before Production', fr: 'Maquette avant production' },
    'biz.why.sample.p': {
      en: 'You approve a photoreal mockup before we print the full run.',
      fr: 'Vous approuvez une maquette photoréaliste avant la production complète.'
    },
    'biz.why.turnaround.h': { en: '5-10 Day Turnaround', fr: 'Délai de 5 à 10 jours' },
    'biz.why.turnaround.p': {
      en: 'Most orders ready in 5-10 business days. Rush is available on in-stock items: printed orders in 4 business days for 25% extra or 3 business days for 50% extra, embroidered orders in 5 business days for 50% extra.',
      fr: 'La plupart des commandes prêtes en 5 à 10 jours ouvrables. Un service accéléré est offert sur les articles en stock : commandes imprimées en 4 jours ouvrables pour 25 % de plus ou en 3 jours ouvrables pour 50 % de plus, commandes brodées en 5 jours ouvrables pour 50 % de plus.'
    },
    'biz.why.design.h': { en: 'Free Design Help', fr: 'Aide au design gratuite' },
    'biz.why.design.p': {
      en: 'Our in-house design studio preps your artwork for production at no extra charge.',
      fr: 'Notre studio de design prépare votre visuel pour la production sans frais supplémentaires.'
    },
    'biz.why.delivery.h': { en: 'Free Delivery (25+ Units)', fr: 'Livraison gratuite (25+ unites)' },
    'biz.why.delivery.p': {
      en: 'Free delivery across Montreal on orders of 25+ units. Canada-wide shipping available.',
      fr: 'Livraison gratuite à Montréal pour les commandes de 25+ unites. Expedition partout au Canada.'
    },
    'biz.why.reorder.h': { en: 'Easy Reorders', fr: 'Recommandés faciles' },
    'biz.why.reorder.p': {
      en: 'We keep your artwork and specs on file. Reordering is as simple as sending a message.',
      fr: 'On conserve vos visuels et spécifications. Recommander est aussi simple que d\'envoyer un message.'
    },
    'biz.statement.h2': { en: 'The bigger the order, the better the price. No hidden fees, ever.', fr: 'Plus la commande est grande, meilleur est le prix. Aucuns frais cachés.' },
    'biz.statement.p': { en: 'All prices include printing. What you see is what you pay.', fr: 'Tous les prix incluent l\'impression. Ce que vous voyez est ce que vous payez.' },
    'biz.pricing.label': { en: 'Volume Pricing', fr: 'Prix de volume' },
    'biz.pricing.h2': { en: 'Print prices per unit', fr: 'Prix d\'impression par unite' },
    'biz.pricing.note': {
      en: 'Prices shown are based on Gildan-quality blanks and include printing. Premium blanks (Bella+Canvas, Comfort Colors, American Apparel, etc.) may vary, and final cost depends on the size of the print. Select a product to see the full breakdown by quantity and print sides.',
      fr: 'Les prix affiches sont bases sur des vêtements de qualité Gildan et incluent l\'impression. Les marques premium (Bella+Canvas, Comfort Colors, American Apparel, etc.) peuvent varier, et le coût final dépend de la taille de l\'impression. Sélectionnez un produit pour voir la ventilation par quantite et cotes d\'impression.'
    },
    'biz.pricing.qty': { en: 'Quantity', fr: 'Quantité' },
    'biz.hiw.label': { en: 'How It Works', fr: 'Comment ça marche' },
    'biz.hiw.h2': { en: 'From first contact to delivery', fr: 'Du premier contact à la livraison' },
    'biz.hiw.step1.h': { en: 'Tell us what you need', fr: 'Dites-nous ce qu\'il vous faut' },
    'biz.hiw.step1.p': {
      en: 'Fill out a quick quote form or email us. Include your garment type, quantity, and any artwork you have.',
      fr: 'Remplissez un formulaire de soumission ou ecrivez-nous. Incluez le type de vêtement, la quantité et votre visuel.'
    },
    'biz.hiw.step2.h': { en: 'Get your quote', fr: 'Recevez votre soumission' },
    'biz.hiw.step2.p': {
      en: 'We respond within hours with a clear price breakdown. No back-and-forth, no hidden fees.',
      fr: 'On répond en quelques heures avec une ventilation claire des prix. Pas de va-et-vient, pas de frais cachés.'
    },
    'biz.hiw.step3.h': { en: 'Approve a mockup', fr: 'Approuvez une maquette' },
    'biz.hiw.step3.p': {
      en: 'You approve a photoreal mockup - colors, placement, and sizing - before full production.',
      fr: 'Vous approuvez une maquette photoréaliste - couleurs, placement et taille - avant la production complète.'
    },
    'biz.hiw.step4.h': { en: 'We deliver', fr: 'On livre' },
    'biz.hiw.step4.p': {
      en: 'Full order ready in 5-10 business days. Free delivery across Montreal for 25+ units.',
      fr: 'Commande complète prête en 5 à 10 jours ouvrables. Livraison gratuite à Montréal pour 25+ unités.'
    },
    'biz.cta.h2': { en: 'Ready to outfit your team?', fr: 'Prêt à habiller votre équipe ?' },
    'biz.cta.sub': {
      en: 'Get a volume quote in hours, not days. From {min} pieces, no commitments.',
      fr: 'Obtenez une soumission de volume en heures, pas en jours. \u00c0 partir de {min} pi\u00e8ces, aucun engagement.'
    },
    'biz.cta.btn': { en: 'Get a Business Quote', fr: 'Soumission entreprise' },

    // ===== QUOTE FORM =====
    'quote.h1': { en: 'Build your custom order', fr: 'Créez votre commande personnalisée' },
    'quote.sub': {
      en: 'Design your mockup, pick your options, and request a quote in minutes. No account needed.',
      fr: 'Créez votre maquette, choisissez vos options et demandez une soumission en quelques minutes. Aucun compte requis.'
    },
    // Phone-only one-liner — see .page-header__short in quote.css.
    'quote.sub.short': {
      en: 'Free quote in minutes. No account needed.',
      fr: 'Soumission gratuite en quelques minutes. Aucun compte requis.'
    },
    'quote.step1.h': { en: 'Choose your product', fr: 'Choisissez votre produit' },
    'quote.step1.desc': { en: 'Pick your product, placements, and sizes - all in one place.', fr: 'Choisissez votre produit, les emplacements et les tailles - tout au même endroit.' },
    'quote.step2.h': { en: 'Upload your design & sizes', fr: 'Visuel et tailles' },
    'quote.step2.desc': { en: 'Drop your artwork to preview it on the mockup, then tell us how many of each size you need.', fr: 'Déposez votre visuel pour le prévisualiser sur la maquette, puis indiquez les quantités par taille.' },
    'quote.step3.h': { en: 'How do we reach you?', fr: 'Comment vous joindre ?' },
    'quote.step3.desc': { en: 'We\'ll send your quote by email, usually the same day.', fr: 'Nous vous enverrons votre soumission par courriel, souvent la même journée.' },
    'quote.step4.h': { en: 'Get your quote', fr: 'Obtenez votre soumission' },
    'quote.step4.desc': { en: 'Review and submit. We\'ll get back to you within hours.', fr: 'Révisez et soumettez. On vous répond en quelques heures.' },
    'quote.next': { en: 'Next', fr: 'Suivant' },
    'quote.back': { en: 'Back', fr: 'Retour' },
    'quote.submit': { en: 'Submit Quote Request', fr: 'Soumettre la demande' },
    'quote.order.button': { en: 'Order & Pay Now - secure checkout', fr: 'Commander et payer - paiement sécurisé' },
    'quote.order.note': { en: 'Know exactly what you want? Pay securely by card or Affirm and skip the back-and-forth.', fr: 'Vous savez déjà exactement ce que vous voulez? Payez en toute sécurité par carte ou Affirm et évitez les échanges.' },
    'quote.lead.note': { en: 'No payment now - we\'ll send your quote within an hour during business hours.', fr: 'Aucun paiement maintenant - nous vous enverrons votre soumission en moins d\'une heure pendant les heures d\'ouverture.' },
    'quote.order.or': { en: 'or', fr: 'ou' },
    'quote.order.quoteinstead': { en: 'Get my free quote', fr: 'Obtenir ma soumission gratuite' },
    'quote.order.minqty.note': { en: '6 printed or 12 embroidered of an item, any mix of colours. Or pick Sample.', fr: '6 imprimées ou 12 brodées d\'un article, toutes couleurs confondues. Ou choisissez Échantillon.' },
    'quote.tiers.h': { en: 'Blank quality', fr: 'Qualité du vêtement' },
    'quote.tiers.sub': { en: 'Pick a quality tier - we handle the blank. Price updates live; you can order right away.', fr: 'Choisissez un niveau de qualité - on s\'occupe du vêtement. Le prix se met à jour en direct; vous pouvez commander immédiatement.' },
    'quote.tiers.standard': { en: 'Standard', fr: 'Standard' },
    'quote.tiers.plus': { en: 'Plus', fr: 'Plus' },
    'quote.tiers.premium': { en: 'Premium', fr: 'Premium' },
    'quote.tiers.from': { en: 'From', fr: 'À partir de' },
    'quote.tiers.perunit': { en: '/unit', fr: '/unité' },
    'quote.tiers.fivefor': { en: '6 for', fr: '6 pour' },
    'quote.tiers.each': { en: 'each', fr: 'chacun' },
    'quote.strip.pickqty': { en: 'Pick a quantity', fr: 'Choisissez une quantité' },
    'quote.tiers.colors': { en: 'colours', fr: 'couleurs' },
    'quote.qty.h': { en: 'How many do you need?', fr: 'Il vous en faut combien ?' },
    'quote.qty.k': { en: 'Quantity', fr: 'Quantité' },
    'quote.qty.sub': { en: 'A rough count is fine - you\'ll fine-tune exact sizes later. Quantity drives your per-unit price.', fr: 'Un nombre approximatif suffit - vous préciserez les tailles plus tard. La quantité détermine votre prix unitaire.' },
    'quote.qty.pcs': { en: 'pcs', fr: 'pcs' },
    'quote.qty.popular': { en: 'Most popular', fr: 'Le plus populaire' },
    'quote.qty.save': { en: 'Save', fr: 'Économisez' },
    'quote.qty.each': { en: '/ea', fr: '/un.' },
    'quote.byo.link': { en: 'Bringing your own garments? Decoration-only pricing →', fr: 'Vous apportez vos propres vêtements ? Prix impression seulement →' },
    'quote.byo.short': { en: 'Your own garments - decoration only', fr: 'Vos propres vêtements - impression seulement' },
    'quote.byo.ctanote': { en: 'Decoration-only orders are confirmed by quote - we reply within the hour (9am–6pm), any quantity welcome.', fr: 'Les commandes impression seulement sont confirmées par soumission - réponse en moins d\'une heure (9 h à 18 h), toute quantité acceptée.' },
    'quote.tiers.tag.standard': { en: 'Reliable everyday quality', fr: 'Qualité fiable au quotidien' },
    'quote.tiers.tag.plus': { en: 'Retail fit & feel', fr: 'Coupe et toucher boutique' },
    'quote.tiers.tag.premium': { en: 'Heavyweight, premium feel', fr: 'Épais, toucher haut de gamme' },
    'quote.strip.units': { en: 'units', fr: 'unités' },
    'quote.strip.side': { en: 'side', fr: 'face' },
    'quote.strip.sides': { en: 'sides', fr: 'faces' },
    'quote.strip.startingat': { en: 'starting at', fr: 'à partir de' },
    'quote.strip.enterbelow': { en: 'enter sizes below', fr: 'saisissez les tailles ci-dessous' },
    'quote.strip.est': { en: 'est.', fr: 'est.' },
    'quote.ux.edit': { en: 'Edit', fr: 'Modifier' },
    'quote.placement.more': { en: 'More placement options', fr: 'Plus d\'emplacements' },
    'quote.social.reviews': { en: 'Google reviews', fr: 'avis Google' },
    'quote.social.trusted': { en: 'Trusted by McGill Sororities, CUSEC, Concordia SSA & Montreal teams big and small', fr: 'La confiance des sororités de McGill, CUSEC, Concordia SSA et d\'équipes montréalaises de toutes tailles' },
    'quote.social.trustedby': { en: 'Trusted by', fr: 'Ils nous font confiance :' },
    'quote.social.tail': { en: '+ Montreal teams big and small', fr: '+ des équipes montréalaises de toutes tailles' },
    'quote.draft.back': { en: 'Welcome back - we saved your draft', fr: 'Bon retour - votre brouillon est sauvegardé' },
    'quote.draft.resume': { en: 'Resume', fr: 'Reprendre' },
    'quote.draft.fresh': { en: 'Start fresh', fr: 'Recommencer' },
    'quote.teaser.drop': { en: 'Drop your logo here - see it on the garment', fr: 'Déposez votre logo ici - voyez-le sur le vêtement' },
    'quote.teaser.edit': { en: 'Logo added - tap to adjust it on the garment', fr: 'Logo ajouté - touchez pour l\'ajuster sur le vêtement' },
    'quote.other.hint': { en: 'Aprons, workwear, anything at all - describe it in the notes on the next step and we\'ll quote it.', fr: 'Tabliers, vêtements de travail, n\'importe quoi - décrivez-le dans les notes à l\'étape suivante et on vous fait un prix.' },
    'quote.order.minqty.alert': { en: '<strong>The minimum is {ordermin} pieces of an item</strong> and you have {n}. Add {short} more, or pick Sample.', fr: '<strong>Le minimum est de {ordermin} pièces d\'un article</strong> et vous en avez {n}. Ajoutez-en {short}, ou choisissez Échantillon.' },
    'quote.order.noqty.alert': { en: '<strong>How many do you need?</strong> Pick a quantity above - {ordermin} or more of an item, or a sample.', fr: '<strong>Combien en voulez-vous?</strong> Choisissez une quantité ci-dessus - {ordermin} ou plus d\'un article, ou un échantillon.' },
    'quote.garmentcolor': { en: 'Garment Color', fr: 'Couleur du vêtement' },
    'quote.placement': { en: 'Print Placement', fr: 'Emplacement de l\'impression' },
    'quote.placement.front': { en: 'Front', fr: 'Avant' },
    'quote.placement.back': { en: 'Back', fr: 'Arrière' },
    'quote.placement.rightchest': { en: 'Right Chest', fr: 'Poitrine droite' },
    'quote.placement.sleeve': { en: 'Sleeve', fr: 'Manche' },
    'quote.method': { en: 'Print Method', fr: 'Méthode d\'impression' },
    'quote.method.dtg': { en: 'DTG (Direct to Garment)', fr: 'DTG (directement sur vêtement)' },
    'quote.method.dtf': { en: 'DTF (Direct to Film)', fr: 'DTF (direct sur film)' },
    'quote.method.embroidery': { en: 'Embroidery', fr: 'Broderie' },
    'quote.method.notsure': { en: 'Not sure (we\'ll recommend)', fr: 'Pas certain (on vous conseille)' },
    'quote.garmentsource': { en: 'Garment Source', fr: 'Source du vêtement' },
    'quote.byo.section': { en: 'Already have garments?', fr: 'Vous avez déjà les vêtements ?' },
    'quote.garmentsource.wesupply': { en: 'We Supply', fr: 'On fournit' },
    'quote.garmentsource.bringyourown': { en: 'Bring Your Own', fr: 'Apportez le vôtre' },
    'quote.blankbrand': { en: 'Blank Brand', fr: 'Marque du vêtement' },
    'quote.blankbrand.any': { en: 'Any / Let us recommend', fr: 'Au choix / On recommande' },
    'quote.quantity': { en: 'Quantity', fr: 'Quantité' },
    'quote.sizes': { en: 'Sizes Needed', fr: 'Tailles requises' },
    'quote.timeline': { en: 'Timeline', fr: 'Délai' },
    'quote.timeline.standard': { en: 'Standard (5-10 business days)', fr: 'Standard (5 à 10 jours ouvrables)' },
    'quote.timeline.rush': { en: 'Rush (3 to 5 business days, in-stock items)', fr: 'Accéléré (3 à 5 jours ouvrables, articles en stock)' },
    'quote.timeline.flexible': { en: 'Flexible / No rush', fr: 'Flexible / Pas presse' },
    'quote.upload': { en: 'Upload Your Design', fr: 'Téléversez votre design' },
    'quote.notes': { en: 'Additional Notes', fr: 'Notes supplémentaires' },
    'quote.name': { en: 'Full Name', fr: 'Nom complet' },
    'quote.email': { en: 'Email', fr: 'Courriel' },
    'quote.phone': { en: 'Phone', fr: 'Téléphone' },
    'quote.summary': { en: 'Order Summary', fr: 'Résumé de la commande' },
    'quote.summary.product': { en: 'Product', fr: 'Produit' },
    'quote.summary.color': { en: 'Color', fr: 'Couleur' },
    'quote.summary.placement': { en: 'Placement', fr: 'Emplacement' },
    'quote.summary.method': { en: 'Method', fr: 'Méthode' },
    'quote.summary.qty': { en: 'Qty', fr: 'Qté' },
    'quote.designhere': { en: 'Your design appears here', fr: 'Votre design apparaît ici' },

    // Method info cards
    'quote.method.dtg.title': { en: 'DTG', fr: 'DTG' },
    'quote.method.dtg.desc': { en: 'Direct-to-garment printing for vibrant, detailed full-color designs', fr: 'Impression directe sur vêtement pour des designs colores et détaillés' },
    'quote.method.dtg.best': { en: 'Best for:', fr: 'Ideal pour :' },
    'quote.method.dtg.use': { en: 'Photo prints, gradients, complex artwork', fr: 'Photos, degrades, illustrations complexes' },
    'quote.method.dtf.title': { en: 'DTF', fr: 'DTF' },
    'quote.method.dtf.desc': { en: 'Heat transfer film for durability on any fabric type', fr: 'Transfert thermique pour durabilite sur tout type de tissu' },
    'quote.method.dtf.best': { en: 'Best for:', fr: 'Ideal pour :' },
    'quote.method.dtf.use': { en: 'Dark fabrics, athletic wear, blended materials', fr: 'Tissus fonces, vêtements sport, materiaux melanges' },
    'quote.method.emb.title': { en: 'Embroidery', fr: 'Broderie' },
    'quote.method.emb.desc': { en: 'Stitched logos and text for a premium, professional look', fr: 'Logos et textes brodés pour un look professionnel haut de gamme' },
    'quote.method.emb.best': { en: 'Best for:', fr: 'Ideal pour :' },
    'quote.method.emb.use': { en: 'Logos, corporate branding, structured garments', fr: 'Logos, image de marque, vêtements structures' },

    // Pricing section
    'quote.pricing': { en: 'Pricing', fr: 'Tarification' },
    'quote.pricing.small': { en: 'Small Order', fr: 'Petite commande' },
    'quote.pricing.bulk': { en: 'Bulk', fr: 'En gros' },
    'quote.pricing.total': { en: 'Total estimate:', fr: 'Estimation totale :' },
    // Shipping line under the running total. JS swaps the value to
    // "FREE — In-store pickup", "FREE — Greater Montreal $500+", or
    // the selected paid rate once a postal code estimate completes.
    'quote.pricing.shipping': { en: 'Shipping:', fr: 'Livraison :' },
    'quote.pricing.shipping.prompt': { en: 'Enter postal code below to get shipping estimate', fr: 'Entrez votre code postal ci-dessous pour une estimation' },
    'quote.pricing.discount': { en: 'Volume discount!', fr: 'Rabais de volume !' },
    'quote.pricing.note': { en: 'Estimated price \u2022 Final quote may vary', fr: 'Prix estime \u2022 La soumission finale peut varier' },
    // Says WHICH five: the order minimum is five of anything, the bulk band is
    // five of one item with one design. Written as "5+ units" it read as the
    // former, and a five-single cart expected the latter.
    'quote.pricing.b2bnote': { en: 'Bulk pricing starts at 6+ of the same item and design', fr: 'Les prix en gros commencent à 6 pièces et plus du même article, même visuel' },

    // Payment section
    'quote.payment.button': { en: 'Pay & Order Now', fr: 'Payer et commander' },
    'quote.payment.note': { en: 'Pay securely by card or Affirm - taxes and shipping shown at checkout.', fr: 'Paiement sécurisé par carte ou Affirm - taxes et livraison affichées au paiement.' },

    // Mockup download
    'quote.mockup.download': { en: '\ud83d\udcf7 Download Mockup', fr: '\ud83d\udcf7 Télécharger la maquette' },

    // Canvas editor - Print area
    'quote.printarea': { en: 'Print area:', fr: 'Zone d\'impression :' },
    'quote.printarea.small': { en: 'Small (10×10cm)', fr: 'Petite (10×10cm)' },
    'quote.printarea.medium': { en: 'Medium (20×15cm)', fr: 'Moyenne (20×15cm)' },
    'quote.printarea.large': { en: 'Large (20×30cm)', fr: 'Grande (20×30cm)' },
    'quote.printarea.xl': { en: 'XL (30×40cm)', fr: 'XL (30×40cm)' },

    // Canvas editor - Toolbar
    'quote.toolbar.upload': { en: 'Upload Design', fr: 'Télécharger le design' },
    'quote.toolbar.center': { en: 'Center', fr: 'Centrer' },
    'quote.toolbar.delete': { en: 'Delete Design', fr: 'Supprimer le design' },
    'quote.toolbar.flip': { en: 'Flip Horizontal', fr: 'Retourner horizontalement' },

    // Canvas editor - Info
    'quote.canvas': { en: 'Design canvas', fr: 'Canevas de design' },
    'quote.canvas.info': { en: 'Click to select • Drag to move • Corner handles to resize & rotate', fr: 'Cliquez pour sélectionner • Glissez pour deplacer • Coins pour redimensionner et tourner' },

    // ===== NAV ADDITIONS =====
    'nav.catalog': { en: 'Catalog', fr: 'Catalogue' },
    // Category dropdowns on the two-row site header (components.js loadNav).
    'nav.tshirts':  { en: 'T-Shirts',             fr: 'T-shirts' },
    'nav.hoodies':  { en: 'Hoodies',              fr: 'Hoodies' },
    'nav.polos':    { en: 'Polos',               fr: 'Polos' },
    'nav.jackets':  { en: 'Jackets',             fr: 'Vestes' },
    'nav.bottoms':  { en: 'Bottoms',             fr: 'Bas' },
    'nav.workwear': { en: 'Workwear',             fr: 'Vêtements de travail' },
    'nav.accessories': { en: 'Accessories',       fr: 'Accessoires' },
    'nav.bags':     { en: 'Bags',                 fr: 'Sacs' },
    'nav.hats':     { en: 'Hats',                 fr: 'Chapeaux' },
    'nav.jerseys':  { en: 'Jerseys',              fr: 'Maillots' },
    'nav.gifts':    { en: 'Gift boxes',           fr: 'Boîtes-cadeaux' },
    'nav.madeincanada': { en: 'Made in Canada',   fr: 'Fabriqué au Canada' },
    'nav.gifts.how':       { en: 'How it works',          fr: 'Comment ça marche' },
    'nav.gifts.build':     { en: 'Build your box',        fr: 'Composez votre boîte' },
    'nav.gifts.concierge': { en: 'Have us build it',      fr: "On s'en occupe" },
    'nav.gifts.starter':   { en: 'Starter · from $80',    fr: 'Essentiel · dès 80 $' },
    'nav.gifts.signature': { en: 'Signature · from $165', fr: 'Signature · dès 165 $' },
    'nav.gifts.premium':   { en: 'Premium · from $195',   fr: 'Premium · dès 195 $' },
    'nav.jerseys.hockey':     { en: 'Hockey',     fr: 'Hockey' },
    'nav.jerseys.soccer':     { en: 'Soccer',     fr: 'Soccer' },
    'nav.jerseys.basketball': { en: 'Basketball', fr: 'Basketball' },
    'nav.jerseys.baseball':   { en: 'Baseball',   fr: 'Baseball' },
    'nav.jerseys.football':   { en: 'Football',   fr: 'Football' },
    'nav.jerseys.volleyball': { en: 'Volleyball', fr: 'Volleyball' },
    // Compact label on the mobile collapsed bar — "Quote" instead of "Get a Quote".
    'nav.quote.short':       { en: 'Quote',                  fr: 'Devis' },
    // Header search field placeholder.
    'nav.search.placeholder':{ en: 'Search 4,600 blanks',   fr: 'Chercher parmi 4 600 vêtements' },

    // ===== SHARED FR-ONLY NOTICE (industries + guides) =====
    'page.fr-notice': {
      en: 'The detailed content of this article is available in English. A full French version is coming soon - contact us at 438-544-3800 for any questions.',
      fr: 'Le contenu détaillé de cet article est disponible en anglais. Une version française intégrale arrive bientôt - contactez-nous au 438-544-3800 pour toute question.'
    },

    // ===== CATALOG =====
    'cat.hero.h1': { en: 'Shop blanks', fr: 'Vêtements vierges' },
    // ===== POPULAR (/popular) =====
    'pop.hero.h1': { en: 'What people order most', fr: 'Ce qu\u2019on commande le plus' },
    'pop.hero.p': {
      en: 'The tees, hoodies, crews, caps and polos that come back most often in orders.',
      fr: 'Les t-shirts, hoodies, crewnecks, casquettes et polos qui reviennent le plus souvent en commande.'
    },
    'pop.hero.meta1': { en: 'Ordered by <strong>what actually sells</strong>',
                        fr: 'Class\u00e9 selon <strong>ce qui se vend vraiment</strong>' },
    'pop.nav': { en: 'Popular', fr: 'Populaires' },
    'cat.hero.meta1': { en: '<strong>Stock + prices</strong> refresh daily', fr: '<strong>Stock et prix</strong> mis à jour chaque jour' },
    'cat.hero.meta2': { en: '<strong>5-10 day</strong> typical turnaround', fr: 'Délai habituel de <strong>5 à 10 jours</strong>' },
    'cat.hero.meta3': { en: '<strong>From 6 pieces of an item</strong> - 12 for embroidery, or one sample', fr: '<strong>À partir de 6 pièces d\'un article</strong> - 12 en broderie, ou un échantillon' },

    // ===== SPORTS JERSEYS HUB (jerseys.html) =====
    'jersey.title':   { en: 'Custom Team Jerseys', fr: 'Maillots d\'équipe personnalisés' },
    'jersey.hero.h1': { en: 'Custom team jerseys, built name by name', fr: 'Maillots d\'équipe, personnalisés joueur par joueur' },
    'jersey.hero.p': {
      en: 'Pick a jersey blank for your sport, then build your roster - every player gets their <strong>name, number, and a team font</strong>. We print or stitch the whole team and send one quote.',
      fr: 'Choisissez un maillot pour votre sport, puis montez votre alignement - chaque joueur obtient son <strong>nom, son numéro et une police d\'équipe</strong>. On imprime ou brode toute l\'équipe et on envoie une seule soumission.'
    },
    'jersey.hero.cta':    { en: 'Choose your sport', fr: 'Choisissez votre sport' },
    'jersey.pick.title':  { en: 'Pick your sport', fr: 'Choisissez votre sport' },
    'jersey.all':         { en: 'All jerseys', fr: 'Tous les maillots' },
    'jersey.count':       { en: 'jerseys', fr: 'maillots' },
    'jersey.empty':       { en: 'No jerseys found for this sport yet - call us at 438-544-3800 and we will source them.', fr: 'Aucun maillot trouvé pour ce sport - appelez-nous au 438-544-3800 et on s\'en occupe.' },
    'jersey.loading':     { en: 'Loading jerseys…', fr: 'Chargement des maillots…' },
    'jersey.card.cta':    { en: 'Customize this jersey', fr: 'Personnaliser ce maillot' },
    'jersey.from':        { en: 'From', fr: 'À partir de' },
    'jersey.perunit':     { en: '/unit', fr: '/unité' },
    // Customizer
    'jersey.cz.title':    { en: 'Build your team', fr: 'Montez votre équipe' },
    'jersey.cz.color':    { en: 'Jersey color', fr: 'Couleur du maillot' },
    'jersey.cz.frontextra':   { en: 'Front of jersey (optional)', fr: 'Devant du maillot (optionnel)' },
    'jersey.cz.frontnum':     { en: 'Player number on front', fr: 'Numero du joueur au devant' },
    'jersey.cz.frontname':    { en: 'Team name on front', fr: 'Nom de l\'equipe au devant' },
    'jersey.cz.teamnameph':   { en: 'Team name (e.g. Thunder)', fr: 'Nom de l\'equipe (ex. Thunder)' },
    'jersey.cz.fronthint':    { en: 'Drag the number and name on the front preview to place them, then Save layout.', fr: 'Glissez le numero et le nom sur l\'apercu avant pour les placer, puis Enregistrer la disposition.' },
    'jersey.cz.frontnumsize': { en: 'Front number size', fr: 'Taille du numero avant' },
    'jersey.cz.frontnamesize':{ en: 'Team name size', fr: 'Taille du nom' },
    'jersey.cz.savelayout':   { en: 'Save layout', fr: 'Enregistrer la disposition' },
    'jersey.cz.layoutsaved':  { en: 'Layout saved', fr: 'Disposition enregistree' },
    'jersey.sort.label':      { en: 'Sort', fr: 'Trier' },
    'jersey.sort.featured':   { en: 'Featured', fr: 'En vedette' },
    'jersey.sort.priceasc':   { en: 'Price: Low to High', fr: 'Prix : croissant' },
    'jersey.sort.pricedesc':  { en: 'Price: High to Low', fr: 'Prix : décroissant' },
    'jersey.sort.name':       { en: 'Name: A-Z', fr: 'Nom : A-Z' },
    'jersey.cz.goalie':       { en: 'Goalie', fr: 'Gardien' },
    'jersey.cz.goalies':      { en: 'goalies', fr: 'gardiens' },
    'jersey.cz.libero':       { en: 'Libero', fr: 'Libéro' },
    'jersey.cz.liberos':      { en: 'liberos', fr: 'libéros' },
    'jersey.cz.goaliecolor':  { en: 'Goalie color', fr: 'Couleur du gardien' },
    'jersey.cz.liberocolor':  { en: 'Libero color', fr: 'Couleur du libéro' },
    'jersey.cz.goaliehint':   { en: 'Tick the box next to a player to give them this color.', fr: 'Cochez la case à côté d\'un joueur pour lui donner cette couleur.' },
    'jersey.cz.font':     { en: 'Team font', fr: 'Police d\'équipe' },
    'jersey.cz.decoration': { en: 'Decoration', fr: 'Décoration' },
    'jersey.cz.deco.print':  { en: 'Printed', fr: 'Imprimé' },
    'jersey.cz.deco.twill':  { en: 'Sewn twill', fr: 'Twill cousu' },
    'jersey.cz.deco.heat':   { en: 'Heat-press vinyl', fr: 'Vinyle thermocollé' },
    'jersey.cz.roster':   { en: 'Roster', fr: 'Alignement' },
    'jersey.cz.name':     { en: 'Player name', fr: 'Nom du joueur' },
    'jersey.cz.number':   { en: 'No.', fr: 'N°' },
    'jersey.cz.size':     { en: 'Size', fr: 'Taille' },
    'jersey.cz.addrow':   { en: '+ Add player', fr: '+ Ajouter un joueur' },
    'jersey.cz.paste':    { en: 'Paste a list', fr: 'Coller une liste' },
    'jersey.cz.paste.hint': { en: 'One player per line: Name, Number, Size', fr: 'Un joueur par ligne : Nom, Numéro, Taille' },
    'jersey.cz.preview':  { en: 'Live preview', fr: 'Aperçu en direct' },
    'jersey.cz.players':  { en: 'players', fr: 'joueurs' },
    'jersey.cz.add':      { en: 'Add team to quote', fr: 'Ajouter l\'équipe à la soumission' },
    'jersey.cz.added':    { en: 'Team added to your quote', fr: 'Équipe ajoutée à votre soumission' },
    'jersey.cz.viewquote':{ en: 'Review quote', fr: 'Voir la soumission' },
    'jersey.cz.close':    { en: 'Close', fr: 'Fermer' },
    'jersey.cz.remove':   { en: 'Remove', fr: 'Retirer' },
    'jersey.cz.empty':    { en: 'Add at least one player to continue.', fr: 'Ajoutez au moins un joueur pour continuer.' },
    'jersey.cz.fontnote': { en: 'All fonts are free Google Fonts - your printed lettering uses the exact font shown here.', fr: 'Toutes les polices sont des polices Google gratuites - votre lettrage imprimé utilise exactement la police affichée ici.' },
    // Decoration model: names/numbers always DTF; optional front logo DTF or embroidery.
    'jersey.cz.namesnumbers': { en: 'Names & numbers', fr: 'Noms et numéros' },
    'jersey.cz.dtfstd':       { en: 'DTF print',       fr: 'Impression DTF' },
    'jersey.cz.frontlogo':    { en: 'Front logo (optional)', fr: 'Logo avant (optionnel)' },
    'jersey.cz.logoplace':    { en: 'Logo placement',  fr: 'Emplacement du logo' },
    'jersey.cz.uploadlogo':   { en: 'Upload logo',     fr: 'Téléverser le logo' },
    'jersey.cz.logo.none':    { en: 'No logo',         fr: 'Aucun logo' },
    'jersey.cz.logo.dtf':     { en: 'DTF print',       fr: 'Impression DTF' },
    'jersey.cz.logo.emb':     { en: 'Embroidery',      fr: 'Broderie' },
    'jersey.cz.place.left':   { en: 'Left chest',      fr: 'Poitrine gauche' },
    'jersey.cz.place.center': { en: 'Center chest',    fr: 'Centre poitrine' },
    'jersey.cz.place.full':   { en: 'Full front',      fr: 'Plein devant' },
    'jersey.cz.adding':       { en: 'Pricing…',        fr: 'Calcul du prix…' },
    'jersey.cz.uploading':    { en: 'Uploading…',      fr: 'Téléversement…' },
    'jersey.cz.uploadfail':   { en: 'upload failed, we will collect it with your quote', fr: 'échec du téléversement, nous le récupérerons avec votre soumission' },
    'jersey.cz.nologo':       { en: 'No file chosen yet', fr: 'Aucun fichier choisi' },
    'jersey.cz.front':        { en: 'Front',            fr: 'Devant' },
    'jersey.cz.back':         { en: 'Back',             fr: 'Dos' },
    'jersey.cz.sizes':        { en: 'Sizes',            fr: 'Tailles' },
    'jersey.cz.logosize':     { en: 'Logo size',        fr: 'Taille du logo' },
    'jersey.cz.removebg':     { en: 'Remove background', fr: 'Retirer le fond' },
    'jersey.cz.draghint':     { en: 'Drag the logo on the jersey to position it.', fr: 'Glissez le logo sur le maillot pour le positionner.' },
    // Own-design mode: skip names/numbers and upload finished artwork —
    // same design for the whole team, or one per jersey.
    'jersey.cz.mode':               { en: 'Personalization', fr: 'Personnalisation' },
    'jersey.cz.mode.names':         { en: 'Names & numbers', fr: 'Noms et numéros' },
    'jersey.cz.mode.custom':        { en: 'Upload your design', fr: 'Téléversez votre design' },
    'jersey.cz.design':             { en: 'Your design', fr: 'Votre design' },
    'jersey.cz.design.place':       { en: 'Where does it go?', fr: 'Où va-t-il?' },
    'jersey.cz.design.front':       { en: 'Front', fr: 'Avant' },
    'jersey.cz.design.back':        { en: 'Back', fr: 'Arrière' },
    'jersey.cz.design.both':        { en: 'Front & back', fr: 'Avant et arrière' },
    'jersey.cz.design.same':        { en: 'Same design for every jersey', fr: 'Même design pour tous les maillots' },
    'jersey.cz.design.rowhint':     { en: "Upload each jersey's design in the roster below.", fr: "Téléversez le design de chaque maillot dans l'alignement ci-dessous." },
    'jersey.cz.design.uploadfront': { en: 'Upload front design', fr: 'Téléverser le design avant' },
    'jersey.cz.design.uploadback':  { en: 'Upload back design', fr: 'Téléverser le design arrière' },
    'jersey.cz.design.upload':      { en: 'Upload', fr: 'Téléverser' },
    'jersey.cz.design.col':         { en: 'Design', fr: 'Design' },
    'jersey.cz.design.nameph':      { en: 'Player name (optional)', fr: 'Nom du joueur (optionnel)' },
    'jersey.cz.design.size':        { en: 'Design size', fr: 'Taille du design' },
    'jersey.cz.design.draghint':    { en: 'Drag the design on the jersey to position it.', fr: 'Glissez le design sur le maillot pour le positionner.' },
    'jersey.cz.design.frontph':     { en: 'Your front design', fr: 'Votre design avant' },
    'jersey.cz.design.backph':      { en: 'Your back design', fr: 'Votre design arrière' },
    'jersey.cz.design.plainback':   { en: 'Plain back', fr: 'Dos uni' },
    'jersey.cz.design.toobig':      { en: 'Design file is over 15 MB. Please compress it or email sales@singhsprint.com.', fr: 'Le fichier dépasse 15 Mo. Compressez-le ou écrivez à sales@singhsprint.com.' },
    'jersey.cz.design.missing':     { en: 'Please upload your design first (one file per printed side).', fr: "Veuillez d'abord téléverser votre design (un fichier par côté imprimé)." },
    'jersey.cz.design.missingrows': { en: 'Some jerseys are missing a design - row(s):', fr: "Des maillots n'ont pas de design - ligne(s) :" },
    // Jersey line item on the quote page.
    'quote.cart.jersey.subtotal':     { en: 'subtotal',     fr: 'sous-total' },
    'quote.cart.jersey.quoted':       { en: 'Priced with your quote', fr: 'Chiffré avec votre soumission' },
    'quote.cart.jersey.namesnumbers': { en: 'Names & numbers', fr: 'Noms et numéros' },
    'quote.cart.jersey.logo':         { en: 'Front logo',   fr: 'Logo avant' },
    'quote.cart.jersey.font':         { en: 'Font',         fr: 'Police' },
    'quote.cart.jersey.edit':         { en: 'Edit on jerseys page', fr: 'Modifier sur la page maillots' },
    'quote.cart.jersey.roster':       { en: 'Roster',       fr: 'Alignement' },
    'quote.cart.jersey.customizelogo':{ en: 'Customize logo on garment', fr: 'Positionner le logo sur le vêtement' },
    'quote.cart.jersey.customdesign': { en: 'Custom design', fr: 'Design personnalisé' },
    'quote.cart.jersey.perjersey':    { en: 'one design per jersey', fr: 'un design par maillot' },
    'cat.search.placeholder': { en: 'Search by brand, style number, fabric…', fr: 'Rechercher par marque, numéro de style, tissu…' },
    'cat.btn.filters': { en: 'Filters', fr: 'Filtres' },
    'cat.qty.label': { en: 'Pricing for', fr: 'Prix pour' },
    'cat.qty.units': { en: 'units', fr: 'unités' },
    'cat.qty.note.bulk': { en: 'Per-unit price · 1 print side', fr: 'Prix unitaire · 1 côté imprimé' },
    'cat.qty.note.few': { en: 'Sample: one decorated piece, no price shown', fr: 'Échantillon : une pièce décorée, sans prix affiché' },
    'cat.qty.oneside': { en: '· 1 print side', fr: '· 1 côté imprimé' },
    'cat.qty.custom': { en: 'Custom', fr: 'Personnalisé' },
    'cat.results.products': { en: 'products', fr: 'produits' },
    'cat.sort.label': { en: 'Sort:', fr: 'Trier :' },
    'cat.sort.bestseller': { en: 'Bestseller', fr: 'Populaires' },
    'cat.sort.price_asc': { en: 'Price ↑ (low → high)', fr: 'Prix ↑ (bas → haut)' },
    'cat.sort.price_desc': { en: 'Price ↓ (high → low)', fr: 'Prix ↓ (haut → bas)' },
    'cat.sort.name_asc': { en: 'Name A → Z', fr: 'Nom A → Z' },
    'cat.sort.brand_asc': { en: 'Brand A → Z', fr: 'Marque A → Z' },
    'cat.empty.h3': { en: 'No matches', fr: 'Aucun résultat' },
    'cat.empty.p': { en: 'Try removing a filter or check our "Bring your own blank" option.', fr: 'Essayez de retirer un filtre ou utilisez l\'option « Apportez le vôtre ».' },
    'cat.pager.prev':    { en: 'Previous', fr: 'Pr\u00e9c\u00e9dent' },
    'cat.pager.next':    { en: 'Next',     fr: 'Suivant' },
    'cat.pager.showing': { en: 'Showing',  fr: 'Affichage de' },
    'cat.pager.of':      { en: 'of',       fr: 'sur' },
    'cat.loading': { en: 'Loading…', fr: 'Chargement…' },
    'cat.cart.units': { en: 'units in your quote', fr: 'unités dans votre soumission' },
    'cat.cart.units.short': { en: 'in cart', fr: 'au panier' },
    'cat.cart.cta': { en: 'Continue to quote →', fr: 'Continuer vers la soumission →' },
    'cat.cart.cta.short': { en: 'Quote →', fr: 'Soumission →' },
    'cat.toast.added': { en: '✓ Added to quote', fr: '✓ Ajouté à la soumission' },
    'cat.added.h': { en: 'Added to your quote', fr: 'Ajouté à votre soumission' },
    'cat.added.pcs': { en: 'pcs', fr: 'pièces' },
    'cat.added.mockup': { en: 'Your mockup is saved with it', fr: 'Votre maquette est enregistrée avec' },
    'cat.added.incart': { en: '{n} items in your quote now', fr: '{n} articles dans votre soumission' },
    'cat.added.finish': { en: 'Finish my quote', fr: 'Terminer ma soumission' },
    'cat.added.keep': { en: 'Keep shopping', fr: 'Continuer à magasiner' },
    'cat.added.fine': { en: 'No payment needed to get your quote.', fr: 'Aucun paiement requis pour obtenir votre soumission.' },
    'cat.contact.h': { en: 'Where should we send your mockup?', fr: 'Où devons-nous envoyer votre maquette?' },
    'cat.contact.sub': { en: 'Optional. Your email or number, so we can get it to you if the page closes.', fr: 'Facultatif. Votre courriel ou votre numéro, pour vous la renvoyer si la page se ferme.' },
    'cat.contact.ph': { en: 'Email or phone number', fr: 'Courriel ou téléphone' },
    'cat.contact.go': { en: 'Save', fr: 'Enregistrer' },
    'cat.contact.bad': { en: 'Enter a valid email or phone number.', fr: 'Entrez un courriel ou un numéro de téléphone valide.' },
    'cat.contact.saved': { en: 'Got it. Your mockup is safe with us.', fr: 'Bien reçu. Votre maquette est en sécurité chez nous.' },
    'cat.byo.title': { en: 'Bring your own blank', fr: 'Apportez votre propre vêtement' },
    'cat.byo.sub': { en: 'Got a SKU or tech pack? Send it over - we\'ll source and quote it.', fr: 'Vous avez un SKU ou un dossier technique ? Envoyez-le-nous - on le source et on vous fait une soumission.' },
    'cat.filter.refine': { en: 'Refine results', fr: 'Affiner les résultats' },
    'cat.browseall':     { en: 'Browse all 4,600 products alphabetically →', fr: 'Parcourir les 4 600 produits par ordre alphabétique →' },
    'cat.filter.clear': { en: 'Clear all', fr: 'Tout effacer' },
    'cat.filter.apply': { en: 'Apply', fr: 'Appliquer' },
    'cat.filter.done': { en: 'Done', fr: 'Terminé' },
    'cat.detail.customize': { en: 'Customize', fr: 'Personnaliser' },
    'cat.detail.customizecta': { en: 'Customize this product', fr: 'Personnaliser ce produit' },
    'cat.detail.customizehdr': { en: 'Customization', fr: 'Personnalisation' },
    'cat.detail.customizehint': { en: 'Add your logo or text', fr: 'Ajoutez votre logo ou texte' },
    'cat.detail.mockupcta': { en: 'Customize & preview on the garment', fr: 'Personnaliser et prévisualiser sur le vêtement' },
    'cat.detail.uploadtopreview': { en: 'Upload artwork to preview it on the garment.', fr: 'Téléversez un visuel pour le voir sur le vêtement.' },
    'cat.detail.uploadtosee': { en: 'Upload artwork to see it here', fr: 'Téléversez un visuel pour le voir ici' },
    'cat.detail.designsize': { en: 'Size', fr: 'Taille' },
    'cat.detail.removebg': { en: 'Remove background', fr: 'Retirer le fond' },
    'cat.detail.printmethod': { en: 'Print method', fr: 'Méthode d\'impression' },
    'cat.detail.whereprint': { en: 'Where to print', fr: 'Emplacements' },
    'cat.detail.artwork': { en: 'Your artwork', fr: 'Votre visuel' },
    'cat.detail.specs': { en: 'Tech specs', fr: 'Spécifications techniques' },
    'cat.detail.allcolors': { en: 'All colors', fr: 'Toutes les couleurs' },
    'cat.detail.qty': { en: 'Qty', fr: 'Qté' },
    'cat.card.view-details': { en: 'View details ↗', fr: 'Voir les détails ↗' },
    'cat.card.view-details-cta': { en: 'View details & add', fr: 'Voir les détails et ajouter' },
    'cat.card.add-to-quote': { en: '+ Add to quote', fr: '+ Ajouter à la soumission' },
    'cat.card.units-at-tier': { en: 'units · adjust qty later', fr: 'unités · qté ajustable ensuite' },
    'cat.card.oneside': { en: '1-side print', fr: 'Impression 1 côté' },
    // Fabric Print / Film Print (2026-12-15)
    'cat.card.filmfrom': { en: 'Film Print', fr: 'Impression film' },
    'cat.detail.method.dtg': { en: 'Fabric Print', fr: 'Impression tissu' },
    'cat.detail.method.dtf': { en: 'Film Print', fr: 'Impression film' },
    'cat.detail.method.embroidery': { en: 'Embroidery', fr: 'Broderie' },
    'cat.detail.methoddesc.dtg': { en: 'Soft, ink in the cotton', fr: 'Douce, l\u2019encre dans le coton' },
    'cat.detail.methoddesc.dtf': { en: 'Bold, works on any fabric', fr: 'Vive, sur tous les tissus' },
    'cat.detail.methoddesc.embroidery': { en: 'Stitched, premium', fr: 'Brodée, haut de gamme' },
    'cat.detail.methodinfo.dtg': { en: "The ink goes into the cotton, so it's soft and you can't feel it. Looks and feels like a retail tee. Great for full-colour and big prints on cotton.", fr: "L'encre p\u00e9n\u00e8tre le coton : c'est doux et on ne la sent pas. L'aspect et le toucher d'un t-shirt de boutique. Id\u00e9al pour la pleine couleur et les grands imprim\u00e9s sur coton." },
    'quote.one.method.fabric.info': { en: "The ink goes into the cotton, so it's soft and you can't feel it. Looks and feels like a retail tee. Great for full-colour and big prints on cotton.", fr: "L'encre p\u00e9n\u00e8tre le coton : c'est doux et on ne la sent pas. L'aspect et le toucher d'un t-shirt de boutique. Id\u00e9al pour la pleine couleur et les grands imprim\u00e9s sur coton." },
    'cat.detail.methodinfo.dtf': { en: 'Printed on a film and heat-pressed on. Bold colours, very durable, works on any fabric. You can feel a thin layer on top.', fr: "Imprim\u00e9 sur un film puis press\u00e9 \u00e0 chaud. Couleurs vives, tr\u00e8s durable, sur tous les tissus. On sent une fine couche sur le dessus." },
    'quote.one.method.film.info': { en: 'Printed on a film and heat-pressed on. Bold colours, very durable, works on any fabric. You can feel a thin layer on top.', fr: "Imprim\u00e9 sur un film puis press\u00e9 \u00e0 chaud. Couleurs vives, tr\u00e8s durable, sur tous les tissus. On sent une fine couche sur le dessus." },
    'cat.detail.methodinfo.embroidery': { en: 'Your logo stitched in thread. Raised, premium and built to last. Best for small logos on polos, hoodies, jackets and hats. No setup fee.', fr: "Votre logo brod\u00e9 au fil. En relief, haut de gamme et fait pour durer. Id\u00e9al pour les petits logos sur polos, hoodies, vestes et casquettes. Sans frais de montage." },
    'quote.one.method.emb.info': { en: 'Your logo stitched in thread. Raised, premium and built to last. Best for small logos on polos, hoodies, jackets and hats. No setup fee.', fr: "Votre logo brod\u00e9 au fil. En relief, haut de gamme et fait pour durer. Id\u00e9al pour les petits logos sur polos, hoodies, vestes et casquettes. Sans frais de montage." },
    'cat.detail.recommended': { en: 'Recommended', fr: 'Recommand\u00e9' },
    'cat.detail.save': { en: 'Save', fr: '\u00c9conomisez' },
    'cat.detail.fabriccotton': { en: 'Needs a cotton garment', fr: 'Demande un v\u00eatement en coton' },
    'cat.detail.sameprice': { en: 'Same price', fr: 'M\u00eame prix' },
    'cat.detail.included': { en: 'Included', fr: 'Inclus' },
    'cat.detail.sleevefilm': { en: 'Sleeves are always Film Print.', fr: 'Les manches sont toujours en impression film.' },
    'cat.detail.art.fabric': { en: 'Ink soaks into the cotton', fr: "L'encre pénètre le coton" },
    'cat.detail.art.film': { en: 'Film pressed on top', fr: 'Film pressé sur le dessus' },
    'cat.detail.art.emb': { en: 'Thread stitched in', fr: 'Fil brodé dans le tissu' },
    'cat.detail.side.front': { en: 'Front', fr: 'Devant' },
    'cat.detail.side.back': { en: 'Back', fr: 'Dos' },
    'cat.detail.anysize': { en: 'Any size, up to 12.5 \u00d7 18"', fr: 'Toute taille, jusqu\u2019\u00e0 12,5 \u00d7 18 po' },
    'quote.one.method.fabric': { en: 'Fabric Print', fr: 'Impression tissu' },
    'quote.one.method.film': { en: 'Film Print', fr: 'Impression film' },
    'quote.one.method.recommended': { en: 'Recommended', fr: 'Recommand\u00e9' },
    'quote.one.method.save': { en: 'Save', fr: '\u00c9conomisez' },
    'quote.one.method.nofabric': { en: 'Fabric Print needs a cotton garment', fr: "L'impression tissu demande un v\u00eatement en coton" },
    'quote.one.method.unsurefoot': { en: "Not sure? Pick Fabric Print, or ask us and we'll recommend one.", fr: "Pas s\u00fbr? Choisissez l'impression tissu, ou demandez-nous et on vous conseille." },
    'cat.detail.oneloc.emb': { en: '1 embroidered location', fr: '1 emplacement brod\u00e9' },
    'cat.detail.locs.emb': { en: ' embroidered locations', fr: ' emplacements brod\u00e9s' },
    'cat.detail.mix.word': { en: '{e} embroidered + {p} printed', fr: '{e} brod\u00e9 + {p} imprim\u00e9' },
    'cat.card.from': { en: 'From', fr: 'À partir de' },
    'cat.card.perunit': { en: '/unit', fr: '/unité' },
    'cat.card.pereach': { en: '/each', fr: '/chacun' },
    'cat.card.justone': { en: '{ordermin} pieces', fr: '{ordermin} pi\u00e8ces' },
    // The quantity is written beside it by the card (5, or 10 for a cap).
    'cat.card.justone-from': { en: 'from', fr: '\u00e0 partir de' },
    'cat.card.embmin': { en: 'Minimum {minemb} · embroidery', fr: 'Minimum {minemb} · broderie' },
    'cat.card.flat-no-min': { en: 'Flat price at this tier', fr: 'Prix fixe \u00e0 ce palier' },
    'cat.detail.embmin': { en: 'Needs {min}+ · add {n} more', fr: 'Minimum {min} · ajoutez-en {n}' },
    'cat.detail.runnote': { en: 'run of {run} with the {n} already in your order', fr: 's\u00e9rie de {run} avec les {n} d\u00e9j\u00e0 dans votre commande' },
    'cat.detail.capembonly': { en: 'We only embroider caps', fr: 'Les casquettes sont seulement brod\u00e9es' },
    'cat.detail.qzembonly': { en: 'Quarter-zips are embroidery only', fr: 'Les chandails quart-zip sont brod\u00e9s seulement' },
    'cat.detail.embminprice': { en: 'Embroidery needs {min}+ · add {n} more', fr: 'Broderie : minimum {min} · ajoutez-en {n}' },
    'cat.card.few-at-tier': { en: 'Sample · request it with your cart', fr: 'Échantillon · demandez-le avec votre panier' },
    // The floating cart bar while the order is still under the floor. The CTA
    // keeps navigating to /quote; only the words change.
    'cat.cart.meter': { en: '<strong>{n}</strong> of {ordermin} pieces', fr: '<strong>{n}</strong> pièces sur {ordermin}' },
    'cat.cart.meter.short': { en: 'Add {short} more', fr: 'Ajoutez-en {short}' },
    'cat.cart.meter.phone': { en: '<strong>{n}</strong>/{ordermin} pieces', fr: '<strong>{n}</strong>/{ordermin} pièces' },
    'cat.cart.met': { en: '\u00b7 minimum of {ordermin} met \u2713', fr: '\u00b7 minimum de {ordermin} atteint \u2713' },
    'cat.cart.meter.cta': { en: 'Add {short} more of anything \u2192', fr: 'Ajoutez {short} de plus, n\u2019importe quoi \u2192' },
    // The detail modal's meter: the order as it would stand AFTER this add.
    'cat.detail.meter.short': { en: 'This item needs <strong>{ordermin}</strong> or more, or pick 1 for a sample.', fr: 'Cet article demande <strong>{ordermin}</strong> pièces ou plus, ou choisissez 1 pour un échantillon.' },
    // Said next to the meter only while THIS line is under five: the two
    // fives are different rules and the customer deserves both in one breath.
    'cat.detail.meter.bulk': { en: '{bulk}+ of this item with one design gets the bulk rate.', fr: '{bulk} et plus de cet article avec un seul visuel : tarif de volume.' },
    'cat.card.quote-on-request': { en: 'Quote on request', fr: 'Sur demande' },
    'cat.card.oos': { en: 'Out of stock', fr: 'En rupture' },
    'cat.card.low': { en: 'Low stock', fr: 'Stock faible' },
    // Per-SIZE low stock in the detail modal, from real on-hand counts.
    // Deliberately carries no number: the server sends a boolean, because the
    // shop's stock depth is not public. Safe to translate for the same reason
    // -- there is no figure here for a translation to distort, which is why
    // cat.detail.backorder ("about a month") is still left to fall back.
    'cat.detail.lowstock': { en: 'only a few left', fr: 'plus que quelques-uns' },

    // ── The artwork-upload flow (added 2026-08-17) ───────────────────────
    //
    // Audited with scripts/check-i18n-keys.mjs: 19 keys were USED by
    // catalog.js/quote.js and DEFINED nowhere, so every one of them fell back
    // to English. They are not scattered chrome -- together they are the whole
    // customise-a-garment journey, which meant a French customer uploading
    // artwork read English from the button to the error message.
    'cat.detail.uploadbtn':  { en: 'Upload artwork', fr: 'Téléverser un visuel' },
    'cat.detail.uploading':  { en: 'Uploading…', fr: 'Téléversement…' },
    'cat.detail.uploadfail': { en: 'Upload failed - you can try again.', fr: 'Échec du téléversement - vous pouvez réessayer.' },
    // "Mo", not "MB": the unit is written differently in French, and a size
    // limit a customer misreads is a failed upload they blame on the site.
    'cat.detail.toolarge':   { en: 'File too large (max 15MB).', fr: 'Fichier trop volumineux (max 15 Mo).' },
    'cat.detail.noplacement':{ en: 'Pick a placement above to add artwork.', fr: 'Choisissez un emplacement ci-dessus pour ajouter un visuel.' },
    'cat.detail.rendertag':  { en: 'Render - placement guide', fr: 'Rendu - guide de positionnement' },
    // Load-bearing: it is the sentence that stops a generated preview being
    // read as a photograph of the finished garment. Translated faithfully --
    // it makes exactly the same disclaimer, no softer.
    'cat.detail.rendertip':  { en: 'This view is generated to show placement. The garment colour is matched to your pick; it is not a photograph of the printed item.', fr: 'Cette vue est générée pour illustrer le positionnement. La couleur du vêtement correspond à votre choix; ce n\u2019est pas une photo de l\u2019article imprimé.' },
    'cat.detail.sleevewarm': { en: 'Matching this sleeve view to your garment colour - about 15 seconds, and only the first time anyone picks this colour.', fr: 'Ajustement de la vue de manche à la couleur du vêtement - environ 15 secondes, et seulement la première fois.' },
    'cat.detail.sizeslabel': { en: 'Sizes:', fr: 'Tailles :' },
    // The short form of cat.detail.backorder's sibling caveat, shown as a chip
    // under the size row. The FULL sentence is still what reaches a quote and
    // what sits in the chip's title attribute -- this is the on-screen label
    // only, which is why it can be short without softening the claim.
    'cat.detail.stockunconfirmed': { en: 'Stock not yet confirmed on all sizes', fr: 'Stock non confirmé pour toutes les tailles' },
    // The chip has TWO states and only ever showed one of them. When the
    // promise basis is `backorder` we HAVE confirmed every size -- they are
    // confirmed empty and backorderable -- so "not yet confirmed" was the
    // opposite of true, and it contradicted the backorder line right above it.
    // Seen on Jerzees 996 / SAFETY GREEN, 2026-08-18.
    'cat.detail.stockbackorder': { en: 'Some sizes are on backorder', fr: 'Certaines tailles sont en rupture' },
    // Rendered as `sides + suffix`, so the French cannot lead with the verb
    // the way 'cat.card.oneside' does ("Impression 1 côté"). It reads
    // "2 côtés" beside the unit price, which is grammatical and clear in
    // place; matching the singular would mean changing catalog.js, not
    // lang.js, and that was not worth a code change to the price line.
    'cat.detail.sideprint':  { en: '-side print', fr: ' côtés' },
    // Background removal. DMCZ_BG_KEYS = ['off','white','black','auto'] in
    // catalog.js -- every member needs a key here or the button shows the raw
    // capitalised English word.
    'cat.detail.bg.off':     { en: 'Off', fr: 'Aucun' },
    'cat.detail.bg.white':   { en: 'White', fr: 'Blanc' },
    'cat.detail.bg.black':   { en: 'Black', fr: 'Noir' },
    'cat.detail.bg.auto':    { en: 'Auto', fr: 'Auto' },
    'cat.detail.bg.help.off':   { en: 'Artwork kept as-is.', fr: 'Visuel conservé tel quel.' },
    'cat.detail.bg.help.white': { en: 'Knocks out white everywhere in the artwork.', fr: 'Élimine le blanc partout dans le visuel.' },
    'cat.detail.bg.help.black': { en: 'Knocks out black everywhere in the artwork.', fr: 'Élimine le noir partout dans le visuel.' },
    'cat.detail.bg.help.auto':  { en: 'Knocks out the colour sampled from the artwork corners.', fr: 'Élimine la couleur échantillonnée dans les coins du visuel.' },
    'quote.cart.item.tierloading': { en: 'Loading tier pricing…', fr: 'Chargement des prix par palier…' },
    // Kept faithful, INCLUDING the lead time. "about a month" is a delivery
    // claim that predates this file and is shown in English today; translating
    // it changes the language, not the promise. Whether the shop wants to make
    // that claim at all is a separate question and a separate change.
    'cat.detail.backorder':  { en: 'on backorder - about a month', fr: 'en rupture - environ un mois' },
    'cat.card.bestseller': { en: '★ Bestseller', fr: '★ Populaire' },
    'cat.card.csa': { en: 'CSA Hi-Vis', fr: 'CSA hi-vis' },
    'cat.card.madeincanada': { en: '🇨🇦 Made in Canada', fr: '🇨🇦 Fabriqué au Canada' },
    'cat.chip.madeincanada': { en: '🇨🇦 Made in Canada', fr: '🇨🇦 Fabriqué au Canada' },
    'cat.detail.color': { en: 'Color:', fr: 'Couleur :' },
    'cat.detail.sizes': { en: 'Sizes in stock:', fr: 'Tailles disponibles :' },
    'cat.detail.contactus': { en: 'contact us', fr: 'contactez-nous' },
    'cat.detail.showall': { en: 'Show all', fr: 'Tout afficher' },
    'cat.detail.showfewer': { en: 'Show fewer specs ▴', fr: 'Afficher moins ▴' },
    'cat.detail.specs-suffix': { en: 'specs ▾', fr: 'specs ▾' },
    // Share a blank (2026-08-01). 'cat.share.cta' also swaps to
    // 'cat.share.copied' in place when the button morphs — both keys must
    // exist or applyLang() leaves the wrong word on screen.
    'cat.share.cta': { en: 'Share', fr: 'Partager' },
    'cat.share.aria': { en: 'Share this blank', fr: 'Partager ce vêtement' },
    'cat.share.copied': { en: 'Link copied', fr: 'Lien copié' },
    'cat.share.theyllsee': { en: "They'll see this", fr: 'Voici ce qu\'ils verront' },
    'cat.share.copy': { en: 'Copy link', fr: 'Copier le lien' },
    'cat.share.fromunit': { en: 'from {p}/unit at {n}', fr: 'à partir de {p}/unité pour {n}' },
    // Design share — /d/<token>. The email gate is on the sharer; the copy
    // has to earn the field, hence 'emailwhy' rather than a bare label.
    'cat.share.tab.blank': { en: 'This blank', fr: 'Ce vêtement' },
    'cat.share.tab.design': { en: 'With my design', fr: 'Avec mon design' },
    'cat.share.customized': { en: 'customized', fr: 'personnalisé' },
    'cat.share.emaillabel': { en: 'Your email', fr: 'Votre courriel' },
    'cat.share.emailwhy': { en: 'So we can save this design to your file and pick it up when you order.', fr: 'Pour enregistrer ce design à votre dossier et le retrouver lors de votre commande.' },
    'cat.share.createlink': { en: 'Create link', fr: 'Créer le lien' },
    'cat.share.creating': { en: 'Creating…', fr: 'Création…' },
    'cat.share.bademail': { en: 'That email doesn\u2019t look right.', fr: 'Ce courriel semble incorrect.' },
    'cat.share.toomany': { en: 'Too many links just now - try again shortly.', fr: 'Trop de liens à la fois - réessayez sous peu.' },
    'cat.share.failed': { en: 'Could not create the link. Try again.', fr: 'Impossible de créer le lien. Réessayez.' },
    'cat.share.shareddesign': { en: 'Shared design', fr: 'Design partagé' },
    'cat.share.sharedwithyou': { en: 'A design was shared with you', fr: 'Un design a été partagé avec vous' },
    'cat.share.sharedwithyousub': { en: 'Change the colour, placement or quantity - the artwork stays as it was sent.', fr: 'Changez la couleur, l\u2019emplacement ou la quantité - le visuel reste tel qu\u2019envoyé.' },
    'cat.detail.nextbreak': { en: '${p} each at {n}+', fr: '{p}$ ch. dès {n}' },
    'cat.share.baking': { en: 'Preparing your mockup…', fr: 'Préparation de votre maquette…' },
    'cat.share.bakingsub': { en: 'Rendering your artwork onto the garment.', fr: 'Rendu de votre visuel sur le vêtement.' },
    'cat.share.bakefail': { en: 'Could not render the mockup. Share the blank instead, or try again.', fr: 'Impossible de rendre la maquette. Partagez le vêtement, ou réessayez.' },

    // ===== QUOTE ADDITIONS =====
    'quote.step.label1': { en: '1 · Product, sizes &amp; design', fr: '1 · Produit, tailles et design' },
    'quote.step.label2': { en: '2 · Sizes &amp; quantity', fr: '2 · Tailles et quantité' },
    'quote.step.label3': { en: '2 · Your details', fr: '2 · Vos coordonnées' },
    'quote.cart.addmore': { en: '+ Add another item from catalog', fr: '+ Ajouter un autre article du catalogue' },
    'quote.cart.change': { en: 'Change product', fr: 'Changer de produit' },
    'quote.lc.addanother': { en: 'Add another item', fr: 'Ajouter un autre article' },
    'quote.lc.search.ph': { en: 'Search a brand, style or product (e.g. Gildan 5000)', fr: 'Cherchez une marque, un style ou un produit (ex. Gildan 5000)' },
    'quote.lc.browse': { en: 'Or browse the full catalog →', fr: 'Ou parcourez tout le catalogue →' },
    'quote.lc.searching': { en: 'Searching…', fr: 'Recherche…' },
    'quote.lc.noresults': { en: 'Nothing found. Try a brand or style number, or browse the catalog.', fr: 'Aucun résultat. Essayez une marque ou un numéro de style, ou parcourez le catalogue.' },
    'quote.lc.from': { en: 'From', fr: 'À partir de' },
    'quote.lc.edit': { en: 'Edit', fr: 'Modifier' },
    'quote.lc.done': { en: 'Done', fr: 'Terminé' },
    'quote.lc.pcs': { en: 'pcs', fr: 'mcx' },
    'quote.lc.color': { en: 'Color:', fr: 'Couleur :' },
    'quote.lc.pickone': { en: 'pick one', fr: 'à choisir' },
    'quote.lc.allcolors': { en: 'All colors', fr: 'Toutes les couleurs' },
    'quote.lc.colors': { en: 'colors', fr: 'couleurs' },
    'quote.lc.addcolour': { en: 'Add more colours', fr: 'Ajouter des couleurs' },
    'quote.lc.loadingcolors': { en: 'Loading colours…', fr: 'Chargement des couleurs…' },
    'quote.lc.custom': { en: 'Customization', fr: 'Personnalisation' },
    'quote.lc.preview': { en: 'Preview my logo on it', fr: 'Voir mon logo dessus' },
    'quote.lc.uploadhint': { en: 'Upload artwork to see it here', fr: 'Téléversez votre logo pour le voir ici' },
    'quote.lc.sizes': { en: 'Sizes:', fr: 'Tailles :' },
    'quote.lc.specs': { en: 'Tech specs', fr: 'Fiche technique' },
    'quote.lc.needcolour': { en: 'Pick a colour to save this item', fr: 'Choisissez une couleur pour enregistrer cet article' },
    'quote.lc.unit': { en: '/unit · {n}-side print', fr: '/unité · impression {n} côté(s)' },
    'quote.lc.subtotal': { en: 'Subtotal', fr: 'Sous-total' },
    'quote.lc.sizesbar': { en: 'Sizes', fr: 'Tailles' },
    'quote.one.title': { en: 'Your quote', fr: 'Votre soumission' },
    'quote.one.sub': { en: 'Free quote in minutes. No account needed.', fr: 'Une soumission gratuite en quelques minutes. Aucun compte requis.' },
    'quote.one.order': { en: 'Your order', fr: 'Votre commande' },
    'quote.one.details': { en: 'Your details', fr: 'Vos coordonnées' },
    'quote.one.more': { en: 'More details (optional)', fr: 'Plus de détails (facultatif)' },
    'quote.one.logo.h': { en: 'One logo for your whole order', fr: 'Un logo pour toute la commande' },
    'quote.one.logo.sub': { en: 'Goes on every item.', fr: 'Il va sur chaque article.' },
    'quote.one.logo.upload': { en: 'Upload your logo', fr: 'Téléversez votre logo' },
    'quote.one.logo.replace': { en: 'Upload one logo for everything', fr: 'Téléverser un logo pour tout' },
    'quote.one.logo.some': { en: 'It goes on the items that have no artwork yet.', fr: 'Il va sur les articles qui n\'ont pas encore de visuel.' },
    'quote.one.logo.allset': { en: 'Your items already have artwork.', fr: 'Vos articles ont déjà leur visuel.' },
    'quote.one.logo.onall': { en: 'on every item', fr: 'sur chaque article' },
    'quote.one.logo.change': { en: 'Change', fr: 'Changer' },
    'quote.one.logo.uploading': { en: 'Uploading your logo…', fr: 'Téléversement de votre logo…' },
    'quote.one.logo.err': { en: "That didn't upload. Try again, or email it to sales@singhsprint.com.", fr: "Le téléversement n'a pas fonctionné. Réessayez, ou envoyez-le à sales@singhsprint.com." },
    'quote.one.logo.using': { en: 'Logo: {f} (your order logo)', fr: 'Logo : {f} (logo de la commande)' },
    'quote.one.logo.attached': { en: 'Artwork attached', fr: 'Visuel joint' },
    'quote.one.method.print': { en: 'Print', fr: 'Impression' },
    'quote.one.method.emb': { en: 'Embroidery', fr: 'Broderie' },
    'quote.one.method.unsure': { en: 'Not sure', fr: 'Pas sûr' },
    'quote.one.logo.sec': { en: 'Logo', fr: 'Logo' },
    'quote.one.logo.ownscope': { en: 'This item only.', fr: 'Cet article seulement.' },
    'quote.one.logo.usingorder': { en: 'Using your order logo', fr: 'Logo de la commande utilisé' },
    'quote.one.logo.addorder': { en: 'Add one logo for the whole order', fr: 'Ajouter un logo pour toute la commande' },
    'quote.one.logo.justthis': { en: 'or upload one for this item only', fr: 'ou en téléverser un pour cet article seulement' },
    'quote.one.logo.onsome': { en: 'on {a} of {n} items · {o} with its own logo', fr: 'sur {a} de {n} articles · {o} avec son propre logo' },
    'quote.one.logo.onone': { en: 'on your item', fr: 'sur votre article' },
    'quote.one.logo.onalln': { en: 'on all {n} items', fr: 'sur les {n} articles' },
    'quote.one.tag.order': { en: 'Order logo', fr: 'Logo de la commande' },
    'quote.one.tag.own': { en: 'Logo added', fr: 'Logo ajouté' },
    // The free tote (2026-12-13)
    'quote.tote.h': { en: 'Free tote with your first order', fr: 'Un sac gratuit avec votre première commande' },
    'quote.tote.sub': { en: 'Enter your email and we add a printed tote to this order, on us.', fr: 'Entrez votre courriel et on ajoute un sac imprimé à cette commande, c\'est offert.' },
    'quote.tote.go': { en: 'Get my free tote', fr: 'Obtenir mon sac gratuit' },
    'quote.tote.busy': { en: 'One moment...', fr: 'Un instant...' },
    'quote.tote.consent': { en: 'We will also email you deals from Singhs Print now and then. Unsubscribe anytime.', fr: 'On vous enverra aussi des offres de Singhs Print de temps en temps. Désabonnement en tout temps.' },
    'quote.tote.h2': { en: 'Your free tote', fr: 'Votre sac gratuit' },
    'quote.tote.name': { en: 'Promotional Tote', fr: 'Sac promotionnel' },
    'quote.tote.natural': { en: 'Natural', fr: 'Naturel' },
    'quote.tote.code': { en: 'Code {code} applied', fr: 'Code {code} appliqué' },
    'quote.tote.free': { en: 'Free', fr: 'Gratuit' },
    'quote.tote.placed': { en: 'Placed on your tote', fr: 'Placé sur votre sac' },
    'quote.tote.baking': { en: 'Making your mockup...', fr: 'Création de votre maquette...' },
    'quote.tote.offagain': { en: 'We took the free tote off this order. Tap Pay now again to continue.', fr: 'On a retiré le sac gratuit de cette commande. Touchez Payer maintenant de nouveau pour continuer.' },
    'quote.tote.have': { en: 'Have a promo code?', fr: 'Vous avez un code promo?' },
    'quote.tote.codelabel': { en: 'Promo code', fr: 'Code promo' },
    'quote.tote.apply': { en: 'Apply', fr: 'Appliquer' },
    'quote.tote.nocode': { en: 'No code?', fr: 'Pas de code?' },
    'quote.tote.getone': { en: 'Get a free tote code', fr: 'Obtenir un code pour un sac gratuit' },
    'quote.tote.badcode': { en: 'That code does not look right. It looks like TOTE-ABC234.', fr: 'Ce code ne semble pas valide. Il ressemble à TOTE-ABC234.' },
    'quote.tote.notplaced': { en: 'Not placed yet', fr: 'Pas encore placé' },
    'quote.tote.adjust': { en: 'Adjust on the tote', fr: 'Ajuster sur le sac' },
    'quote.tote.place': { en: 'Place it on the tote', fr: 'Le placer sur le sac' },
    'quote.tote.change': { en: 'Use a different logo', fr: 'Utiliser un autre logo' },
    'quote.tote.up': { en: 'Upload a logo for your tote', fr: 'Téléverser un logo pour votre sac' },
    'quote.tote.upother': { en: 'or upload a different logo', fr: 'ou téléverser un autre logo' },
    'quote.tote.uploading': { en: 'Adding your logo...', fr: 'Ajout de votre logo...' },
    'quote.tote.remove': { en: 'Remove the tote', fr: 'Retirer le sac' },
    'quote.tote.bademail': { en: 'Enter a valid email address.', fr: 'Entrez une adresse courriel valide.' },
    'quote.tote.fail': { en: 'That did not work. Try again in a moment.', fr: 'Ça n\'a pas fonctionné. Réessayez dans un instant.' },
    'quote.tote.emailmismatch': { en: 'Your free tote code was made for {email}. Order with that email, or remove the tote.', fr: 'Votre code de sac gratuit a été créé pour {email}. Commandez avec ce courriel, ou retirez le sac.' },
    'quote.one.logo.same': { en: 'Use same logo', fr: 'Utiliser le même logo' },
    'quote.one.logo.pick': { en: 'Use a logo you already uploaded', fr: 'Utiliser un logo déjà téléversé' },
    'quote.one.tag.none': { en: 'No logo yet', fr: 'Pas encore de logo' },
    'quote.one.tag.add': { en: '+ Add your logo', fr: '+ Ajouter votre logo' },
    'quote.one.logo.none': { en: 'No logo yet', fr: 'Pas encore de logo' },
    'quote.one.logo.diff': { en: 'Use a different logo on this item only', fr: 'Utiliser un autre logo sur cet article seulement' },
    'quote.one.logo.item': { en: 'Logo for this item', fr: 'Logo pour cet article' },
    'quote.one.where': { en: 'Where to print', fr: 'Où imprimer' },
    'quote.one.save': { en: 'Save', fr: 'Enregistrer' },
    'quote.one.minimize': { en: 'Minimize', fr: 'Réduire' },
    'quote.one.close': { en: 'Close', fr: 'Fermer' },
    'quote.one.pickcolour': { en: 'Pick a colour', fr: 'Choisissez une couleur' },
    'quote.one.perpc': { en: '/pc', fr: '/mcx' },
    'quote.one.pay': { en: 'Pay now', fr: 'Payer' },
    'quote.one.quote': { en: 'Get my quote', fr: 'Obtenir ma soumission' },
    'quote.one.yourtotal': { en: 'Your total', fr: 'Votre total' },
    'quote.one.beforetax': { en: 'before tax', fr: 'avant taxes' },
    'quote.one.freetee': { en: 'Free tee', fr: 'T-shirt gratuit' },
    'quote.one.note': { en: 'No payment needed for a quote.', fr: 'Aucun paiement requis pour une soumission.' },
    'quote.one.sizes.h': { en: 'What sizes do you need?', fr: 'De quelles tailles avez-vous besoin ?' },
    'quote.one.sizes.sub': { en: 'Tell us how many of each size. They should add up to your quantity.', fr: 'Dites-nous combien de chaque taille. Le total doit égaler votre quantité.' },
    'quote.one.sizes.go': { en: 'Continue to secure payment', fr: 'Continuer vers le paiement sécurisé' },
    'quote.one.sizes.fine': { en: 'Card or Affirm. Taxes and delivery shown at checkout.', fr: 'Carte ou Affirm. Taxes et livraison affichées au paiement.' },
    'quote.help.q': { en: 'Questions? Call or text', fr: 'Des questions ? Appelez ou textez' },
    'quote.help.sub': { en: 'We reply within the hour, 9am-6pm, with a mockup you approve before we print.', fr: 'On répond en moins d\'une heure, de 9 h à 18 h, avec une maquette à approuver avant l\'impression.' },
    'quote.bar.pcs': { en: 'pcs', fr: 'mcx' },
    'quote.lc.addlogo': { en: 'add your logo or text', fr: 'ajoutez votre logo ou texte' },
    'quote.lc.sizes.none': { en: 'Needed to order - how many of each size?', fr: 'Requis pour commander - combien de chaque taille ?' },
    'quote.lc.specs.suffix': { en: 'specs', fr: 'caractéristiques' },
    'quote.lc.specs.less': { en: 'Show fewer', fr: 'Afficher moins' },
    'quote.lc.method.emb': { en: 'Embroidery', fr: 'Broderie' },
    'quote.lc.method.mixed': { en: 'Print + embroidery', fr: 'Impression + broderie' },
    'quote.lc.method.print': { en: 'Printed', fr: 'Imprimé' },
    'quote.lc.method.unsure': { en: 'Method: not sure yet', fr: 'Méthode : pas encore choisie' },
    'quote.lc.gp.tshirt': { en: 'T-shirts', fr: 'T-shirts' },
    'quote.lc.gp.hoodie': { en: 'Hoodies', fr: 'Kangourous' },
    'quote.lc.gp.crewneck': { en: 'Crewnecks', fr: 'Cols ronds' },
    'quote.lc.gp.longsleeve': { en: 'Long sleeves', fr: 'Manches longues' },
    'quote.lc.gp.polo': { en: 'Polos', fr: 'Polos' },
    'quote.lc.gp.hat': { en: 'Hats', fr: 'Casquettes' },
    'quote.lc.gp.tote': { en: 'Totes', fr: 'Sacs fourre-tout' },
    'quote.lc.gp.joggers': { en: 'Joggers', fr: 'Joggings' },
    'quote.lc.gp.hivis': { en: 'Hi-vis', fr: 'Haute visibilité' },
    'quote.lc.g.tshirt': { en: 't-shirt', fr: 't-shirt' },
    'quote.lc.g.hoodie': { en: 'hoodie', fr: 'kangourou' },
    'quote.lc.g.crewneck': { en: 'crewneck', fr: 'col rond' },
    'quote.lc.g.longsleeve': { en: 'long sleeve', fr: 'manches longues' },
    'quote.lc.g.polo': { en: 'polo', fr: 'polo' },
    'quote.lc.g.hat': { en: 'hat', fr: 'casquette' },
    'quote.lc.g.tote': { en: 'tote', fr: 'sac fourre-tout' },
    'quote.lc.g.joggers': { en: 'joggers', fr: 'jogging' },
    'quote.lc.g.quarter_zip': { en: 'quarter-zip', fr: 'quart de zip' },
    'quote.cart.empty.title': { en: 'Start with a product type below', fr: 'Commencez par un type de produit ci-dessous' },
    'quote.cart.empty.sub': {
      en: 'Pick your garment and we\'ll show the best-selling Bella+Canvas, Gildan, Berne and Adidas blanks in each tier, with live pricing as you change qty / sides - right here, no catalog trip needed.',
      fr: 'Choisissez votre vêtement et on affiche les meilleurs vendeurs Bella+Canvas, Gildan, Berne et Adidas dans chaque gamme, avec le prix en direct selon la quantité et les faces - ici même, sans passer par le catalogue.'
    },
    'quote.cart.empty.cta': { en: 'or browse all 4,600 styles', fr: 'ou parcourir les 4 600 modèles' },
    'quote.cart.item.color': { en: 'Color:', fr: 'Couleur :' },
    'quote.cart.item.pickcolor': { en: 'Choose a colour →', fr: 'Choisissez une couleur →' },
    'quote.color.choose': { en: 'Choose a colour', fr: 'Choisissez une couleur' },
    'quote.cart.item.qty': { en: 'Qty', fr: 'Qté' },
    'quote.cart.item.sides': { en: 'Sides', fr: 'Côtés' },
    'quote.cart.item.remove': { en: 'Remove', fr: 'Retirer' },
    'quote.cart.item.priceloading': { en: 'Price loading…', fr: 'Chargement du prix…' },
    // Embroider one spot (2026-11): the offer line, the pill tag and the
    // Printed / Embroidered choice on a cart row.
    'quote.cart.emb.title': { en: 'Embroider the {p} logo', fr: 'Broder le logo ({p})' },
    'quote.cart.emb.perpc': { en: '/pc', fr: '/pc' },
    'quote.cart.emb.sub': { en: 'Stitched in thread instead of printed.', fr: 'Brodé au fil plutôt qu’imprimé.' },
    'quote.cart.emb.stays1': { en: 'The {p} stays printed.', fr: '{p} reste imprimé.' },
    'quote.cart.emb.staysn': { en: '{p} stay printed.', fr: '{p} restent imprimés.' },
    'quote.cart.emb.and': { en: 'and', fr: 'et' },
    'quote.cart.emb.tag': { en: 'embroidered', fr: 'brodé' },
    'quote.cart.emb.printed': { en: 'Printed', fr: 'Imprimé' },
    'quote.cart.emb.embroidered': { en: 'Embroidered', fr: 'Brodé' },
    'quote.cart.emb.toobig': { en: 'Too big to embroider', fr: 'Trop grand pour la broderie' },
    'quote.cart.combo': { en: 'Volume pricing unlocked: {n} pieces combined across your order - every item gets the {n}-piece rate.', fr: 'Prix de volume débloqué : {n} pièces combinées dans votre commande - chaque article obtient le tarif de {n} pièces.' },
    // Per-press variants, used only when the cart mixes printing and
    // embroidery — the two never pool, so "every item" would be a lie there.
    'quote.cart.combo.dtf': { en: 'Volume pricing unlocked: {n} printed pieces combined - every printed item gets the {n}-piece rate.', fr: 'Prix de volume débloqué : {n} pièces imprimées combinées - chaque article imprimé obtient le tarif de {n} pièces.' },
    'quote.cart.combo.emb': { en: 'Volume pricing unlocked: {n} embroidered pieces combined - every embroidered item gets the {n}-piece rate.', fr: 'Prix de volume débloqué : {n} pièces brodées combinées - chaque article brodé obtient le tarif de {n} pièces.' },
    'quote.cart.item.comborate': { en: '{n}-pc rate', fr: 'tarif {n} pcs' },
    // Shown when a line's own pieces are under the bulk floor but the same
    // item + design reaches it across colours — the customer needs to see
    // WHY a 3-piece line is priced at the 5-piece rate.
    'quote.cart.item.grouprate': { en: '{n}-pc rate', fr: 'tarif {n} pcs' },
    'quote.cart.item.swatches.more': { en: '+ {n} more ▾', fr: '+ {n} autres ▾' },
    'quote.cart.item.swatches.fewer': { en: 'Show fewer ▴', fr: 'Voir moins ▴' },
    'quote.product.type': { en: 'Product type', fr: 'Type de produit' },
    'quote.placement.title': { en: 'Where do you want the design?', fr: 'Où voulez-vous le design ?' },
    'quote.placement.badge.one': { en: '1 location', fr: '1 emplacement' },
    'quote.placement.group.front': { en: 'Front', fr: 'Avant' },
    'quote.placement.group.back': { en: 'Back', fr: 'Arrière' },
    'quote.placement.group.sleeves': { en: 'Sleeves', fr: 'Manches' },
    'quote.placement.leftchest.l': { en: 'Left Chest', fr: 'Poitrine gauche' },
    'quote.placement.leftchest.d': { en: '~3-4" - logo / pocket', fr: '~3 à 4 po - logo / poche' },
    'quote.placement.centerchest.l': { en: 'Center Chest', fr: 'Poitrine centrale' },
    'quote.placement.centerchest.d': { en: '~7" mid-chest', fr: '~7 po milieu de poitrine' },
    'quote.placement.fullfront.l': { en: 'Full Front', fr: 'Avant complet' },
    'quote.placement.fullfront.d': { en: '~11" chest panel', fr: '~11 po sur la poitrine' },
    'quote.placement.oversized.l': { en: 'Oversized', fr: 'Surdimensionné' },
    'quote.placement.oversized.d': { en: '~14" chest to waist', fr: '~14 po de la poitrine à la taille' },
    'quote.placement.backtop.l': { en: 'Top Back', fr: 'Haut du dos' },
    'quote.placement.backtop.d': { en: 'Under collar, ~5"', fr: 'Sous le col, ~5 po' },
    'quote.placement.backacross.l': { en: 'Across Back', fr: 'Travers du dos' },
    'quote.placement.backacross.d': { en: '~12" upper back', fr: '~12 po haut du dos' },
    'quote.placement.backfull.l': { en: 'Full Back', fr: 'Dos complet' },
    'quote.placement.backfull.d': { en: '~14" full panel', fr: '~14 po panneau complet' },
    'quote.placement.leftsleeve.l': { en: 'Left Sleeve', fr: 'Manche gauche' },
    'quote.placement.leftsleeve.d': { en: 'Bicep, small hit', fr: 'Biceps, petit motif' },
    'quote.placement.rightsleeve.l': { en: 'Right Sleeve', fr: 'Manche droite' },
    'quote.placement.rightsleeve.d': { en: 'Bicep, small hit', fr: 'Biceps, petit motif' },
    'quote.placement.summary': { en: 'Center Chest selected. Each placement is one print, billed per location.', fr: 'Poitrine centrale sélectionnée. Chaque emplacement est une impression, facturée par emplacement.' },
    'quote.method.dtg.short': { en: 'Fabric Print', fr: 'Impression tissu' },
    'quote.method.dtg.descshort': { en: "The ink goes into the cotton, so it's soft and you can't feel it. Full-colour, photo-quality detail.", fr: "L'encre pénètre le coton : douce, on ne la sent pas. Pleine couleur, qualité photo." },
    'quote.method.dtf.short': { en: 'Film Print', fr: 'Impression film' },
    'quote.method.dtf.descshort': { en: 'Printed on a film and heat-pressed on. Bold, durable, works on any fabric. Costs less.', fr: 'Imprimé sur un film puis pressé à chaud. Vive, durable, sur tous les tissus. Coûte moins cher.' },
    'quote.method.dtf.bestshort': { en: 'Best for: polyester, blends, tight budgets', fr: 'Idéal pour : polyester, mélanges, petits budgets' },
    'quote.method.dtg.bestshort': { en: 'Best for: photos, gradients, complex artwork', fr: 'Idéal pour : photos, dégradés, illustrations complexes' },
    'quote.method.emb.short': { en: 'Embroidery', fr: 'Broderie' },
    'quote.method.emb.descshort': { en: 'Stitched logos and text for a premium, tactile, professional finish.', fr: 'Logos et textes brodés pour un fini haut de gamme, tactile et professionnel.' },
    'quote.method.emb.bestshort': { en: 'Best for: caps, polos, corporate uniforms', fr: 'Idéal pour : casquettes, polos, uniformes corporatifs' },
    'quote.method.notsure.short': { en: 'Not sure yet', fr: 'Pas certain' },
    'quote.method.notsure.descshort': { en: 'We\'ll recommend the best method when we follow up with your quote.', fr: 'On vous recommandera la meilleure méthode avec votre soumission.' },
    'quote.method.recommended': { en: '★ Recommended for this product', fr: '★ Recommandé pour ce produit' },
    'quote.method.we_supply.l': { en: 'We Supply', fr: 'On fournit' },
    'quote.method.we_supply.s': { en: 'We source the blank', fr: 'On source le vêtement' },
    'quote.method.byo.l': { en: 'Bring Your Own', fr: 'Apportez le vôtre' },
    'quote.method.byo.s': { en: 'You provide garments', fr: 'Vous fournissez les vêtements' },
    'quote.size.surcharge': { en: '2XL &amp; up add a <strong>$3/pc</strong> surcharge - standard industry rate.', fr: '2XL et plus : supplément de <strong>3 $/pièce</strong> - tarif standard de l\'industrie.' },
    'quote.size.total': { en: 'Total units:', fr: 'Total d\'unités :' },
    'quote.byo.tag': { en: 'Decoration only · Bring-your-own', fr: 'Décoration seulement · Apportez le vôtre' },
    'quote.byo.per': { en: '/garment', fr: '/vêtement' },

    // BYO line builder (2026-09-08) — customer-supplied garments as first-class
    // cart lines, mixable with catalog blanks in the same quote.
    'quote.product.byo':          { en: 'Bring Your Own',  fr: 'Apportez les vôtres' },
    'quote.product.byo.sub':      { en: 'You ship the garments', fr: 'Vous fournissez les vêtements' },
    'quote.byoline.title':        { en: 'Tell us about your garments', fr: 'Parlez-nous de vos vêtements' },
    'quote.byoline.sub':          { en: "You ship them to us, we decorate them. Describe what you're sending and we'll price the decoration.", fr: 'Vous nous les envoyez, nous les décorons. Décrivez ce que vous envoyez et nous chiffrons la décoration.' },
    'quote.byoline.desc':         { en: 'Garment type', fr: 'Type de vêtement' },
    'quote.byoline.material':     { en: 'Material', fr: 'Matière' },
    'quote.byoline.qty':          { en: 'How many', fr: 'Combien' },
    'quote.byoline.method':       { en: 'Decoration method', fr: 'Méthode de décoration' },
    'quote.byoline.dtg.l':        { en: 'Fabric Print', fr: 'Impression tissu' },
    'quote.byoline.dtg.s':        { en: 'Soft, on cotton', fr: 'Douce, sur coton' },
    'quote.byoline.dtf.l':        { en: 'Film Print', fr: 'Impression film' },
    'quote.byoline.dtf.s':        { en: 'Bold, any fabric', fr: 'Vive, tous les tissus' },
    'quote.byoline.emb.l':        { en: 'Embroidery', fr: 'Broderie' },
    'quote.byoline.emb.s':        { en: 'Stitched', fr: 'Brodé' },
    'quote.byoline.unsure.l':     { en: 'Not sure', fr: 'Je ne sais pas' },
    'quote.byoline.unsure.s':     { en: "We'll advise", fr: 'On vous conseille' },
    'quote.byoline.est':          { en: 'Decoration only · estimate', fr: 'Décoration seulement · estimation' },
    'quote.byoline.linetotal':    { en: 'Line total', fr: 'Total de la ligne' },
    'quote.byoline.note':         { en: 'Final number depends on artwork complexity, print size and deadline. Blanks are yours, so this covers decoration only.', fr: 'Le prix final dépend de la complexité du visuel, de la taille et du délai. Les vêtements sont les vôtres : ceci couvre la décoration seulement.' },
    'quote.byoline.add':          { en: 'Add these garments to my quote', fr: 'Ajouter ces vêtements à ma soumission' },
    'quote.byoline.multi':        { en: 'Add as many different garments as you need - and you can still add blanks from our catalog to the same quote.', fr: 'Ajoutez autant de vêtements différents que nécessaire - vous pouvez aussi ajouter des vêtements de notre catalogue à la même soumission.' },
    'quote.byoline.badge':        { en: 'Your garments', fr: 'Vos vêtements' },
    'quote.byoline.pending':      { en: 'Decoration priced with your quote', fr: 'Décoration chiffrée avec votre soumission' },
    'quote.byoline.where':       { en: 'Where does it go?', fr: 'O\u00f9 \u00e7a va ?' },
    'quote.byoline.pl.left-chest':  { en: 'Left chest',   fr: 'C\u0153ur' },
    'quote.byoline.pl.center-chest': { en: 'Center chest', fr: 'Centre poitrine' },
    'quote.byoline.pl.full-front':  { en: 'Full front',   fr: 'Devant complet' },
    'quote.byoline.pl.back-top':    { en: 'Upper back',   fr: 'Haut du dos' },
    'quote.byoline.pl.back-full':   { en: 'Full back',    fr: 'Dos complet' },
    'quote.byoline.pl.left-sleeve': { en: 'Sleeve',       fr: 'Manche' },
    'quote.byoline.embplacement': { en: 'A full back is printed, not stitched - pick an upper back for embroidery.',
                                    fr: 'Un dos complet s\u2019imprime, il ne se brode pas - choisissez le haut du dos pour la broderie.' },
    'quote.byoline.nocheckout.short': { en: 'Your own garments are quoted, not paid for up front - we confirm the count when the box arrives.',
                                        fr: 'Vos propres v\u00eatements sont chiffr\u00e9s, pas pay\u00e9s d\u2019avance - on confirme la quantit\u00e9 \u00e0 la r\u00e9ception.' },
    'quote.byoline.err.embmin': { en: 'Embroidery needs {min}+ pieces - add {n} more, or switch to Fabric Print or Film Print',
                                  fr: 'La broderie exige {min} pi\u00e8ces ou plus - ajoutez-en {n}, ou passez \u00e0 l\u2019impression tissu ou film' },
    'quote.byoline.err.qtymax': { en: 'That is more than {max} pieces - give us a call and we will quote it properly.',
                                  fr: 'C\u2019est plus de {max} pi\u00e8ces - appelez-nous et on vous fera une vraie soumission.' },
    'quote.liveprice.sofar':    { en: 'Priced so far', fr: 'Chiffr\u00e9 jusqu\u2019ici' },
    'quote.byoline.err.desc':     { en: 'Tell us what the garments are so we can price the decoration.', fr: 'Dites-nous de quels vêtements il s’agit pour chiffrer la décoration.' },
    'quote.byoline.err.qty':      { en: 'How many garments are you sending?', fr: 'Combien de vêtements envoyez-vous ?' },
    'quote.byoline.err.addfirst': { en: 'Add your garments to the quote first - the button under the estimate.', fr: 'Ajoutez d\'abord vos vêtements à la soumission - le bouton sous l\'estimation.' },
    'quote.byoline.err.ordmin':   { en: 'Orders start at {min} pieces - add {n} more', fr: 'Les commandes commencent à {min} pièces - ajoutez-en {n}' },
    'quote.min.order': {
      en: 'The minimum is {ordermin} pieces of an item and you have {n}. Add {short} more, or pick Sample.',
      fr: 'Le minimum est de {ordermin} pi\u00e8ces d\u2019un article et vous en avez {n}. Ajoutez-en {short}, ou choisissez \u00c9chantillon.' },
    // ── Samples switched off (2026-12-07): the same lines without the Sample
    // way out. t() serves a '<key>.nosample' entry when samples are off.
    'quote.order.minqty.note.nosample': { en: '6 printed or 12 embroidered of an item, any mix of colours.', fr: '6 imprimées ou 12 brodées d\'un article, toutes couleurs confondues.' },
    'quote.order.minqty.alert.nosample': { en: '<strong>The minimum is {ordermin} pieces of an item</strong> and you have {n}. Add {short} more.', fr: '<strong>Le minimum est de {ordermin} pièces d\'un article</strong> et vous en avez {n}. Ajoutez-en {short}.' },
    'quote.order.noqty.alert.nosample': { en: '<strong>How many do you need?</strong> Pick a quantity above - {ordermin} or more of an item.', fr: '<strong>Combien en voulez-vous?</strong> Choisissez une quantité ci-dessus - {ordermin} ou plus d\'un article.' },
    'cat.hero.meta3.nosample': { en: '<strong>From 6 pieces of an item</strong> - 12 for embroidery', fr: '<strong>À partir de 6 pièces d\'un article</strong> - 12 en broderie' },
    'cat.detail.meter.short.nosample': { en: 'This item needs <strong>{ordermin}</strong> or more.', fr: 'Cet article demande <strong>{ordermin}</strong> pièces ou plus.' },
    'quote.min.order.nosample': { en: 'The minimum is {ordermin} pieces of an item and you have {n}. Add {short} more.', fr: 'Le minimum est de {ordermin} pièces d\'un article et vous en avez {n}. Ajoutez-en {short}.' },
    'cat.cart.meter.item.cta.nosample': { en: 'Add {short} more of it →', fr: 'Ajoutez-en {short} →' },
    'cat.detail.minprice.nosample': { en: 'Minimum {min} of this item', fr: 'Minimum {min} de cet article' },
    'cat.detail.meter.min.nosample': { en: 'Add at least <strong>{min}</strong> of this item (the minimum counts every colour already in your cart).', fr: 'Ajoutez au moins <strong>{min}</strong> de cet article (le minimum compte toutes les couleurs déjà dans votre panier).' },
    'home.faq.a2.nosample': { en: '6 printed pieces of an item (12 embroidered), any mix of colours. Most shops start at 24.', fr: '6 pièces imprimées d\'un article (12 brodées), toutes couleurs confondues. La plupart des ateliers commencent à 24.' },
    // ── Several colours of one blank (2026-12-08) ──
    'cat.detail.multi.off': { en: 'Add more colours', fr: 'Ajouter des couleurs' },
    'cat.detail.multi.on': { en: 'Several colours', fr: 'Plusieurs couleurs' },
    'cat.detail.multi.note': { en: 'Same logo on every colour. The price is for all {n} together.', fr: 'Même logo sur chaque couleur. Le prix vaut pour les {n} ensemble.' },
    'cat.detail.multi.total': { en: 'Total', fr: 'Total' },
    'cat.detail.multi.across': { en: 'across {n} colours', fr: 'en {n} couleurs' },
    'cat.detail.multi.across.one': { en: 'in 1 colour', fr: 'en 1 couleur' },
    'cat.detail.multi.colors': { en: 'Colors:', fr: 'Couleurs :' },
    'cat.detail.multi.picked': { en: '{n} picked', fr: '{n} choisies' },
    'cat.detail.multi.fewer': { en: 'Fewer', fr: 'Moins de' },
    'cat.detail.multi.more': { en: 'More', fr: 'Plus de' },
    'cat.detail.multi.remove': { en: 'Remove', fr: 'Retirer' },
    'cat.detail.multi.showing': { en: 'showing', fr: 'affichée' },
    // ── Site minimums and samples (2026-12-07) ──
    'quote.sample.nocheckout': { en: 'Your cart has a sample, so it goes in as a sample request instead of checkout. Tap “Get my free quote” and we\'ll get back to you within the hour.', fr: 'Votre panier contient un échantillon, alors il part comme demande d’échantillon plutôt qu’au paiement. Touchez « Obtenir ma soumission gratuite » et nous revenons vers vous dans l’heure.' },
    'quote.min.product.title': { en: 'Below the minimum.', fr: 'Sous le minimum.' },
    'quote.cart.item.sample': { en: 'Sample', fr: 'Échantillon' },
    'quote.cart.item.sample_noprice': { en: 'one decorated piece, no price shown', fr: 'une pièce décorée, sans prix affiché' },
    'quote.cart.item.make_sample': { en: 'Just a sample', fr: 'Juste un échantillon' },
    'quote.cart.item.order_min': { en: 'Order {min}+ instead', fr: 'Commander {min}+ à la place' },
    'quote.cart.sample.one': { en: '1 sample, no price', fr: '1 échantillon, sans prix' },
    'quote.cart.sample.many': { en: '{n} samples, no price', fr: '{n} échantillons, sans prix' },
    'quote.cart.sample.title.one': { en: '1 sample', fr: '1 échantillon' },
    'quote.cart.sample.title.many': { en: '{n} samples', fr: '{n} échantillons' },
    'quote.cart.sample.noprice': { en: 'Samples have no price here. We confirm them with you.', fr: 'Les échantillons n’ont pas de prix ici. Nous les confirmons avec vous.' },
    'cat.qty.sample': { en: 'Sample', fr: 'Échantillon' },
    'cat.qty.note.sample': { en: 'Sample: one decorated piece, no price shown', fr: 'Échantillon : une pièce décorée, sans prix affiché' },
    // Singles: 1-5 pieces (2026-12-14). FR drafts, flagged for review.
    'cat.detail.single.lead': { en: 'In stock · ready in {d} business days', fr: 'En stock · prêt en {d} jours ouvrables' },
    'cat.detail.single.fast': { en: '{d} days', fr: '{d} jours' },
    'quote.single.sizeadd': { en: 'Larger sizes cost more: {list} each. Included in your total ({t}).', fr: 'Les grandes tailles coûtent plus cher : {list} chacune. Inclus dans votre total ({t}).' },
    'cat.detail.single.six': { en: 'From 6 pieces', fr: 'À partir de 6 pièces' },
    'cat.detail.single.pr': { en: 'Make my file print-ready +${f}', fr: 'Préparer mon fichier pour l\'impression +{f} $' },
    'cat.detail.single.prsub': { en: 'We bring your file up to 1200 dpi and colour-correct it for the highest quality print.', fr: 'Nous montons votre fichier à 1200 ppp et corrigeons les couleurs pour une impression de la plus haute qualité.' },
    'cat.hero.meta3.singles': { en: '<strong>From 1 piece</strong> on in-stock Comfort Colors \u00b7 6 on everything else', fr: '<strong>Dès 1 pièce</strong> en Comfort Colors en stock \u00b7 6 pour tout le reste' },
    'cat.card.single-pill': { en: 'In stock \u00b7 Order from 1', fr: 'En stock \u00b7 Dès 1 pièce' },
    'cat.card.single-pill-nostock': { en: 'Order from 1', fr: 'Dès 1 pièce' },
    'cat.card.single-sub': { en: 'Front, back or both', fr: 'Devant, dos ou les deux' },
    'cat.card.from6': { en: 'From 6 pieces', fr: 'À partir de 6 pièces' },
    'cat.card.from6-sub': { en: 'Opens at 6', fr: 'S\'ouvre à 6' },
    'cat.card.from6-cta': { en: 'From 6 pieces', fr: 'À partir de 6 pièces' },
    'cat.card.single-unit': { en: 'unit', fr: 'unité' },
    'cat.card.single-units': { en: 'units', fr: 'unités' },
    'cat.card.ships-in': { en: 'ships in', fr: 'expédié en' },
    'cat.card.days': { en: 'days', fr: 'jours' },
    'cat.card.sample': { en: 'Sample', fr: 'Échantillon' },
    'cat.card.sample-sub': { en: 'One decorated piece · no price shown', fr: 'Une pièce décorée · sans prix affiché' },
    'cat.card.sample-cta': { en: 'Sample · request it with your cart', fr: 'Échantillon · demandez-le avec votre panier' },
    'cat.card.emb-word': { en: 'embroidery', fr: 'broderie' },
    'cat.cart.meter.item': { en: '{item}: <strong>{n}</strong> of {min}', fr: '{item} : <strong>{n}</strong> sur {min}' },
    'cat.cart.meter.item.phone': { en: '<strong>{n}</strong>/{min}', fr: '<strong>{n}</strong>/{min}' },
    'cat.cart.meter.item.cta': { en: 'Add {short} more of it, or make it a sample →', fr: 'Ajoutez-en {short}, ou faites-en un échantillon →' },
    'cat.cart.met.items': { en: '· minimums met ✓', fr: '· minimums atteints ✓' },
    'cat.cart.sample.one': { en: '1 sample', fr: '1 échantillon' },
    'cat.cart.sample.many': { en: '{n} samples', fr: '{n} échantillons' },
    'cat.detail.sample': { en: 'Sample', fr: 'Échantillon' },
    'cat.detail.sample.note': { en: 'One decorated piece. No price shown, we confirm it with you.', fr: 'Une pièce décorée. Sans prix affiché, nous la confirmons avec vous.' },
    'cat.detail.minprice': { en: 'Minimum {min} of this item, or pick Sample', fr: 'Minimum {min} de cet article, ou choisissez Échantillon' },
    'cat.detail.meter.sample': { en: '<strong>Sample:</strong> one decorated piece, no price shown. It goes in as a sample request with your cart.', fr: '<strong>Échantillon :</strong> une pièce décorée, sans prix affiché. Il part comme demande d’échantillon avec votre panier.' },
    'cat.detail.meter.min': { en: 'Add at least <strong>{min}</strong> of this item (the minimum counts every colour already in your cart), or pick 1 for a sample.', fr: 'Ajoutez au moins <strong>{min}</strong> de cet article (le minimum compte toutes les couleurs déjà dans votre panier), ou choisissez 1 pour un échantillon.' },
    'quote.byoline.nocheckout':   { en: 'Orders with your own garments are quoted, not checked out - we confirm the count and the blanks when they arrive. Tap “Get my free quote” and we\'ll come back within the hour.', fr: 'Les commandes avec vos propres vêtements sont chiffrées, pas payées en ligne - nous confirmons la quantité et les vêtements à leur arrivée. Touchez « Obtenir ma soumission gratuite » et nous revenons vers vous dans l’heure.' },
    'quote.byo.sides1': { en: '1 side', fr: '1 côté' },
    'quote.byo.qty': { en: 'Qty', fr: 'Qté' },
    'quote.byo.total': { en: 'Total decoration', fr: 'Total décoration' },
    'quote.byo.note': {
      en: 'You ship us the garments, we print/embroider. Final number depends on artwork complexity, deadline, and decoration method. Pick a print method below to refresh.',
      fr: 'Vous nous envoyez les vêtements, on imprime ou brode. Le prix final dépend de la complexité du visuel, du délai et de la méthode. Choisissez une méthode plus bas pour rafraîchir.'
    },
    'quote.liveprice.tag': { en: 'Live estimate', fr: 'Estimation en direct' },
    'quote.liveprice.unitsuffix': { en: '/unit', fr: '/unité' },
    'quote.liveprice.pickqty': { en: 'enter sizes below', fr: 'saisissez les tailles ci-dessous' },
    'quote.liveprice.total': { en: 'Total', fr: 'Total' },
    'quote.liveprice.note': {
      en: 'Final quote may vary based on artwork complexity, decoration method, and delivery deadline.',
      fr: 'La soumission finale peut varier selon la complexité du visuel, la méthode et le délai.'
    },
    'quote.canadian.label': { en: 'Montreal-designed blanks', fr: 'Vêtements conçus à Montréal' },
    'quote.canadian.surcharge': { en: '+$2/unit', fr: '+2 $/unité' },
    'quote.bulk.label': { en: 'See bulk pricing for', fr: 'Voir les prix en gros pour' },
    'quote.bulk.product': { en: 'your product', fr: 'votre produit' },
    'quote.bulk.expand': { en: 'tap to expand ⌄', fr: 'cliquez pour développer ⌄' },
    'quote.bulk.note': {
      en: 'Prices are per unit and include standard blank + printing. {ordermin} pieces is our minimum, and the per-unit price drops as the quantity rises.',
      fr: 'Les prix sont par unité et incluent vêtement standard + impression. Notre minimum est de {ordermin} pièces, et le prix unitaire baisse quand la quantité monte.'
    },
    'quote.bulk.canadianadd': { en: 'Montreal-designed blanks add $2/unit on T-shirts and Long Sleeves.', fr: 'Les vêtements conçus à Montréal ajoutent 2 $/unité sur les T-shirts et manches longues.' },
    'quote.purpose.label': { en: 'What\'s this for?', fr: 'Pour quoi est-ce ?' },
    'quote.purpose.opt0': { en: 'Select...', fr: 'Sélectionnez...' },
    'quote.purpose.opt1': { en: 'Business / brand merch', fr: 'Merch entreprise / marque' },
    'quote.purpose.opt2': { en: 'Team uniforms', fr: 'Uniformes d\'équipe' },
    'quote.purpose.opt3': { en: 'Event or conference', fr: 'Événement ou conférence' },
    'quote.purpose.opt4': { en: 'Content creator / influencer', fr: 'Créateur de contenu / influenceur' },
    'quote.purpose.opt5': { en: 'Personal / gift', fr: 'Personnel / cadeau' },
    'quote.purpose.opt6': { en: 'Resale / store', fr: 'Revente / boutique' },
    'quote.purpose.opt7': { en: 'Other', fr: 'Autre' },
    'quote.notes.placeholder': { en: 'Colors, placement notes, deadline, or anything that helps us quote accurately.', fr: 'Couleurs, notes d\'emplacement, délai ou tout autre détail qui aide à la soumission.' },
    'quote.contact.namelabel': { en: 'Full name *', fr: 'Nom complet *' },
    'quote.contact.name.ph': { en: 'Your name', fr: 'Votre nom' },
    'quote.contact.companylabel': { en: 'Company / brand', fr: 'Entreprise / marque' },
    'quote.contact.company.ph': { en: 'Optional', fr: 'Facultatif' },
    'quote.contact.emaillabel': { en: 'Email', fr: 'Courriel' },
    'quote.contact.either': { en: 'Email or phone - one is enough.', fr: 'Courriel ou téléphone - un seul suffit.' },
    'quote.contact.either.bad': { en: 'Add an email or a phone number so we can send your quote.', fr: 'Ajoutez un courriel ou un numéro de téléphone pour recevoir votre soumission.' },
    'quote.success.p.phone': { en: 'We\'ll text or call you with your quote within an hour during business hours (9am-6pm).', fr: 'Nous vous enverrons votre soumission par texto ou par téléphone en moins d\'une heure pendant les heures d\'ouverture (9 h à 18 h).' },
    'quote.contact.email.ph': { en: 'you@example.com', fr: 'vous@exemple.com' },
    'quote.contact.phonelabel': { en: 'Phone', fr: 'Téléphone' },
    'quote.contact.phone.ph': { en: '514-xxx-xxxx', fr: '514-xxx-xxxx' },
    'quote.contact.phone.invalid': { en: 'Please add a phone number we can reach you on - it’s the fastest way to confirm sizes and artwork.', fr: 'Veuillez indiquer un numéro de téléphone où vous joindre - c’est le moyen le plus rapide de confirmer les tailles et le visuel.' },
    'quote.contact.delivery': { en: 'Delivery preference', fr: 'Préférence de livraison' },
    'quote.contact.delivery.opt1': { en: 'Local pickup (West Island)', fr: 'Ramassage local (Ouest-de-l\'Île)' },
    'quote.contact.delivery.opt2': { en: 'Montreal delivery', fr: 'Livraison à Montréal' },
    'quote.contact.delivery.opt3': { en: 'Shipping (Canada-wide)', fr: 'Expédition (partout au Canada)' },
    'quote.contact.needby': { en: 'When do you need these by? <span style="color:#888;font-weight:400">(optional)</span>', fr: 'Pour quand en avez-vous besoin ? <span style="color:#888;font-weight:400">(facultatif)</span>' },
    'quote.contact.needby.hint': { en: 'The day you need them in hand. Standard orders are ready 5 to 10 business days after you approve your mockup.', fr: 'Le jour où il vous les faut en main. Les commandes standards sont prêtes de 5 à 10 jours ouvrables après l\'approbation de votre maquette.' },
    'quote.contact.rushlabel': { en: 'Need it sooner?', fr: 'Besoin plus vite ?' },
    'quote.contact.rush': { en: 'Rush - call me about a faster date', fr: 'Urgent - appelez-moi pour une date plus rapide' },
    // Rush mode on the order step (2026-10-24): a rush cannot be paid online.
    // The pay button goes away; the quote button becomes the request, and the
    // note says we call. No date and no price are promised here — the call is
    // where both get confirmed.
    // Rush bought on the page (2026-12-13): the OS says which tiers this cart
    // may buy; {days} and {pct} come from its answer.
    'quote.rush.opt': { en: 'Rush - ready in {days} business days (+{pct}%)', fr: 'Accéléré - prêt en {days} jours ouvrables (+{pct} %)' },
    'quote.singles.h1': { en: 'Order a custom piece', fr: 'Commandez une pièce personnalisée' },
    'quote.singles.sub': { en: 'Pick a piece, upload your logo, see it instantly and check out. No quote, no waiting.', fr: 'Choisissez une pièce, téléversez votre logo, voyez-le tout de suite et payez. Pas de soumission, pas d\'attente.' },
    'quote.singles.step2': { en: '2 · Checkout', fr: '2 · Paiement' },
    'quote.rush.sameday': { en: 'Rush - ready same day (+{pct}%)', fr: 'Service accéléré - prêt le jour même (+{pct} %)' },
    // Singles lines in the cart (singles.js, 2026-12-14). FR drafts, flagged for review.
    'quote.single.tag': { en: 'Single', fr: 'À l\'unité' },
    'quote.single.lc': { en: 'Left chest', fr: 'Poitrine gauche' },
    'quote.single.ff': { en: 'Full front', fr: 'Devant complet' },
    'quote.single.bag': { en: 'Front of bag', fr: 'Devant du sac' },
    'quote.single.backtop': { en: 'Top back', fr: 'Haut du dos' },
    'quote.single.backfull': { en: 'Full back', fr: 'Dos complet' },
    'quote.single.back': { en: 'Back', fr: 'Dos' },
    'quote.single.pr': { en: 'Print-ready file', fr: 'Fichier préparé' },
    'quote.single.ships': { en: 'In stock · ships in {d} business days', fr: 'En stock · expédié en {d} jours ouvrables' },
    'quote.single.ships.other': { en: 'Ships in {d} business days', fr: 'Expédié en {d} jours ouvrables' },
    'quote.rush.standard.single': { en: 'Standard - {d} business days', fr: 'Standard - {d} jours ouvrables' },
    'quote.rush.fine.single': { en: 'Business days count from the day you pay. Rush is for the colours we keep on hand.', fr: 'Les jours ouvrables comptent à partir du jour où vous payez. Le service accéléré est offert dans les couleurs qu\'on a en stock.' },
    'quote.rush.standard': { en: 'Standard - 5 to 10 business days', fr: 'Standard - 5 à 10 jours ouvrables' },
    'quote.rush.fine': { en: 'Business days count from the day you approve your mockup. Rush is only offered when every item is in stock.', fr: 'Les jours ouvrables comptent à partir du jour où vous approuvez votre maquette. Le service accéléré est offert seulement quand tous les articles sont en stock.' },
    'quote.rush.callhint': { en: 'Rush is 3 to 5 business days when the blanks are in stock. Tick this and we call you to confirm the date and the price.', fr: 'Le service accéléré prend de 3 à 5 jours ouvrables quand les vêtements sont en stock. Cochez ceci et on vous appelle pour confirmer la date et le prix.' },
    'quote.rush.sum': { en: 'Rush adds {amt}. New total {total} before tax.', fr: 'Le service accéléré ajoute {amt}. Nouveau total {total} avant taxes.' },
    'quote.rush.late': { en: 'Too slow for {date}', fr: 'Trop lent pour le {date}' },
    'quote.rush.needs': { en: 'To have them by {date} you need the {days}-day rush.', fr: 'Pour les avoir le {date}, il faut le service accéléré en {days} jours.' },
    'quote.rush.toosoon': { en: '{date} is sooner than our fastest rush. Call us at {phone} and we will see what we can do.', fr: 'Le {date}, c\'est plus tôt que notre service le plus rapide. Appelez-nous au {phone} et on verra ce qu\'on peut faire.' },
    'quote.rush.sooner': { en: '{date} is sooner than our standard 5 to 10 business days.', fr: 'Le {date}, c\'est plus tôt que notre délai standard de 5 à 10 jours ouvrables.' },
    'quote.rush.quotebtn': { en: 'Send my rush request - we\'ll call you', fr: 'Envoyer ma demande urgente - on vous appelle' },
    'quote.rush.note': { en: 'Send this and we\'ll call you at the first chance we get to confirm the rush date and the price.', fr: 'Envoyez ceci et on vous appelle à la première occasion pour confirmer la date accélérée et le prix.' },
    'quote.rush.blocked': { en: 'This rush is confirmed by phone - send the request and we\'ll call you to confirm the date and the price.', fr: 'Ce service accéléré se confirme par téléphone - envoyez la demande et on vous appelle pour confirmer la date et le prix.' },
    'quote.cart.addmore.hint': { en: 'Each item can have its own print method and sizes - mix DTG and embroidery freely.', fr: 'Chaque article peut avoir sa propre méthode d\'impression et ses tailles - combinez DTG et broderie librement.' },
    'quote.promoApplied.body': { en: 'Enter your email below for your code and put your logo on the tote.', fr: 'Entrez votre courriel plus bas pour obtenir votre code et placez votre logo sur le sac.' },
    'quote.contact.hear': { en: 'How did you hear about us?', fr: 'Comment avez-vous entendu parler de nous ?' },
    'quote.contact.hear.opt1': { en: 'Google search', fr: 'Recherche Google' },
    'quote.contact.hear.opt2': { en: 'Instagram', fr: 'Instagram' },
    'quote.contact.hear.opt3': { en: 'Facebook', fr: 'Facebook' },
    'quote.contact.hear.opt4': { en: 'Friend / referral', fr: 'Ami / référence' },
    'quote.contact.hear.opt5': { en: 'Repeat customer', fr: 'Client habitué' },
    'quote.contact.hear.opt6': { en: 'Other', fr: 'Autre' },
    'quote.success.h2': { en: 'Quote request sent!', fr: 'Demande de soumission envoyée !' },
    'quote.success.p': { en: 'We\'ll send your quote by email within an hour during business hours (9am-6pm). Check your inbox - and spam, just in case.', fr: 'Nous enverrons votre soumission par courriel en moins d\'une heure pendant les heures d\'ouverture (9 h à 18 h). Vérifiez votre boîte de réception - et le pourriel, au cas où.' },
    'quote.success.btn': { en: 'Back to Home', fr: 'Retour à l\'accueil' },
    'quote.reassure.tag': { en: 'Included with your quote', fr: 'Inclus avec votre soumission' },
    'quote.reassure.title': { en: 'A photoreal mockup, made for you', fr: 'Une maquette photoréaliste, créée pour vous' },
    'quote.reassure.copy': { en: 'Fill in your details below. Within an hour our team renders a printed-quality preview on the exact garment + colour you picked - no fake-looking SVG, no guesswork - and emails it to you with the price.', fr: 'Remplissez vos détails plus bas. En moins d\'une heure, notre équipe rend un aperçu de qualité impression sur le vêtement et la couleur exacts que vous avez choisis - pas de SVG factice, aucune supposition - et vous l\'envoie avec le prix par courriel.' },
    'quote.reassure.step1': { en: 'You submit your design &amp; details', fr: 'Vous soumettez votre design et vos détails' },
    'quote.reassure.step2': { en: 'We render the mockup &amp; price the order', fr: 'On rend la maquette et on fixe le prix' },
    'quote.reassure.step3': { en: 'You approve - we print &amp; ship', fr: 'Vous approuvez - on imprime et expédie' },
    'quote.reassure.foot': { en: 'Usually back within the hour, 9am–6pm.', fr: 'Habituellement en moins d\'une heure, 9 h à 18 h.' },
    'quote.sidebar.shipping.h':    { en: 'Shipping', fr: 'Expédition' },
    'quote.sidebar.shipping.sub':  { en: 'Enter your postal/zip code for a live shipping quote.', fr: 'Entrez votre code postal pour une estimation en direct.' },
    'quote.sidebar.shipping.btn':  { en: 'Estimate', fr: 'Estimer' },
    'quote.sidebar.shipping.note': { en: 'Indicative rate via Chit Chats. Orders $500+ in Greater Montreal ship free. Final shipping confirmed on your formal quote.', fr: 'Tarif indicatif via Chit Chats. Commandes 500 $+ dans la région du Grand Montréal : livraison gratuite. Tarif final confirmé sur votre soumission.' },
    // Pickup / delivery pill toggle + pickup-mode body copy.
    'quote.sidebar.fulfill.pickup':   { en: 'In-store pickup', fr: 'Cueillette en magasin' },
    'quote.sidebar.fulfill.delivery': { en: 'Delivery',        fr: 'Livraison' },
    'quote.sidebar.pickup.free': { en: 'FREE - In-store pickup', fr: 'GRATUIT - Cueillette en magasin' },
    'quote.sidebar.pickup.note': { en: 'We\u2019ll text or email you when your order is ready for pickup.', fr: 'Nous vous écrirons ou vous appellerons quand votre commande sera prête.' },
    'quote.sidebar.next.h': { en: 'What happens next?', fr: 'Et la suite ?' },
    'quote.sidebar.next.p1': { en: 'We review your request and send a detailed quote - usually within an hour during business hours (9am–6pm).', fr: 'On examine votre demande et on envoie une soumission détaillée - habituellement en moins d\'une heure pendant les heures d\'ouverture (9 h à 18 h).' },
    'quote.sidebar.next.p2': { en: 'You approve a mockup before we print.', fr: 'Vous approuvez une maquette avant l\'impression.' },
    'quote.sidebar.talk.h': { en: 'Prefer to talk?', fr: 'Préférez-vous parler ?' },
    'quote.sidebar.talk.hours': { en: 'Open Mon-Fri 10am-4pm, Sat-Sun 12-4pm. Call before visiting.', fr: 'Ouvert du lundi au vendredi de 10 h à 16 h, samedi et dimanche de 12 h à 16 h. Appelez avant de passer.' },
    'quote.freetee.nudge':    { en: 'Add {n} more and the 16th tee is on us.', fr: 'Encore {n} et le 16e t-shirt est offert.' },
    'quote.freetee.included': { en: 'Free tee included - same design. We\'ll confirm your size.', fr: 'T-shirt gratuit inclus - m\u00eame design. On confirmera votre taille.' },
    'quote.freetee.cartline': { en: 'Free tee - same design, on us', fr: 'T-shirt gratuit - m\u00eame design, offert' },
    'quote.sidebar.promo.h': { en: 'Free tote with your first order', fr: 'Sac gratuit avec votre première commande' },
    'quote.sidebar.promo.p': { en: 'Added automatically once your order reaches 15 units. Same design, no code needed.', fr: 'Ajouté automatiquement dès que votre commande atteint 15 unités. Même design, aucun code requis.' },
    'quote.alert.product': { en: 'Please select a product from the catalog.', fr: 'Veuillez sélectionner un produit du catalogue.' },
    'quote.alert.method': { en: 'Please select a printing method.', fr: 'Veuillez sélectionner une méthode d\'impression.' },
    'quote.alert.upload.imageonly':   { en: 'Please upload an image file (PNG, JPG, SVG)', fr: 'Veuillez téléverser un fichier image (PNG, JPG, SVG).' },
    'quote.alert.upload.failed':      { en: 'Could not load your image. Try a different file.', fr: 'Impossible de charger votre image. Essayez un autre fichier.' },
    'quote.alert.submit.failed':      { en: 'Something went wrong. Please call us at 438-544-3800 or email sales@singhsprint.com.', fr: 'Une erreur est survenue. Appelez-nous au 438-544-3800 ou écrivez à sales@singhsprint.com.' },
    'quote.alert.submit.connection':  { en: 'Connection error. Please call us at 438-544-3800 or email sales@singhsprint.com.', fr: 'Erreur de connexion. Appelez-nous au 438-544-3800 ou écrivez à sales@singhsprint.com.' },
    'quote.summary.live': { en: 'Live Preview', fr: 'Aperçu en direct' },
    'quote.summary.product.label': { en: 'Product', fr: 'Produit' },
    'quote.summary.totalunits': { en: 'Total units', fr: 'Total d\'unités' },
    'quote.summary.pickstep1': { en: 'Pick in step 1', fr: 'Choisir à l\'étape 1' },
    'quote.summary.setstep2': { en: 'Set in step 1', fr: 'À l\'étape 1' },
    'quote.view.front': { en: 'Front', fr: 'Avant' },
    'quote.view.back': { en: 'Back', fr: 'Arrière' },
    'quote.foot.approx': { en: 'Approximate preview. Final placement confirmed during production.', fr: 'Aperçu approximatif. Emplacement final confirmé lors de la production.' },

    // ===== RFP =====
    'rfp.label': { en: 'For Procurement &amp; Operations Teams', fr: 'Pour les équipes d\'approvisionnement et d\'opérations' },
    'rfp.h1': { en: 'Request procurement pricing', fr: 'Demander des prix d\'approvisionnement' },
    'rfp.sub': { en: 'Tell us about the program. We\'ll come back with a quote, mockup timeline, and term sheet - usually within an hour during business hours.', fr: 'Parlez-nous du programme. On revient avec une soumission, un échéancier de maquette et une fiche de modalités - habituellement en moins d\'une heure pendant les heures d\'ouverture.' },
    'rfp.sect.company': { en: 'Company', fr: 'Entreprise' },
    'rfp.sect.order': { en: 'The order', fr: 'La commande' },
    'rfp.sect.terms': { en: 'Terms &amp; compliance', fr: 'Modalités et conformité' },
    'rfp.label.company': { en: 'Company / organization', fr: 'Entreprise / organisation' },
    'rfp.ph.company': { en: 'Acme Construction Ltd.', fr: 'Construction Acme Ltée' },
    'rfp.label.industry': { en: 'Industry', fr: 'Industrie' },
    'rfp.opt.industry0': { en: 'Select your sector', fr: 'Sélectionnez votre secteur' },
    'rfp.opt.industry1': { en: 'Construction &amp; Trades', fr: 'Construction et métiers' },
    'rfp.opt.industry2': { en: 'Restaurant &amp; Hospitality', fr: 'Restauration et hôtellerie' },
    'rfp.opt.industry3': { en: 'Corporate / Tech / Office', fr: 'Corporatif / techno / bureau' },
    'rfp.opt.industry4': { en: 'Charity / Non-profit / Event', fr: 'Charité / OBNL / événement' },
    'rfp.opt.industry5': { en: 'School / University / Sports League', fr: 'École / université / ligue sportive' },
    'rfp.opt.industry6': { en: 'Healthcare / Clinic', fr: 'Santé / clinique' },
    'rfp.opt.industry7': { en: 'Retail / E-commerce brand', fr: 'Détail / marque e-commerce' },
    'rfp.opt.industry8': { en: 'Government / Public sector', fr: 'Gouvernement / secteur public' },
    'rfp.opt.industry9': { en: 'Other', fr: 'Autre' },
    'rfp.label.name': { en: 'Your name', fr: 'Votre nom' },
    'rfp.label.role': { en: 'Your role', fr: 'Votre rôle' },
    'rfp.opt.role0': { en: 'Select your role', fr: 'Sélectionnez votre rôle' },
    'rfp.opt.role1': { en: 'HR / People Operations', fr: 'RH / opérations RH' },
    'rfp.opt.role2': { en: 'Procurement / Purchasing', fr: 'Approvisionnement / achats' },
    'rfp.opt.role3': { en: 'Operations / Ops Manager', fr: 'Opérations / gestionnaire' },
    'rfp.opt.role4': { en: 'Founder / Owner', fr: 'Fondateur / propriétaire' },
    'rfp.opt.role5': { en: 'Marketing / Brand', fr: 'Marketing / marque' },
    'rfp.opt.role6': { en: 'Event coordinator', fr: 'Coordonnateur d\'événement' },
    'rfp.opt.role7': { en: 'Office manager', fr: 'Gestionnaire de bureau' },
    'rfp.opt.role8': { en: 'Other', fr: 'Autre' },
    'rfp.label.email': { en: 'Work email', fr: 'Courriel professionnel' },
    'rfp.ph.email': { en: 'you@company.com', fr: 'vous@entreprise.com' },
    'rfp.label.phone': { en: 'Phone', fr: 'Téléphone' },
    // Mockup customizer — background key-out control. Same four modes and the
    // same wording as the operator modal (CustomizeMockupModal.tsx).
    'quote.cz.bg.label': { en: 'Remove background colour', fr: 'Retirer la couleur d\u2019arri\u00e8re-plan' },
    'quote.cz.bg.off': { en: 'Off', fr: 'Aucun' },
    'quote.cz.bg.white': { en: 'White', fr: 'Blanc' },
    'quote.cz.bg.black': { en: 'Black', fr: 'Noir' },
    'quote.cz.bg.auto': { en: 'Auto', fr: 'Auto' },
    'quote.cz.bg.help.off': { en: 'Artwork kept as-is.', fr: 'Visuel conserv\u00e9 tel quel.' },
    'quote.cz.bg.help.auto': { en: 'Knocks out the colour sampled from the artwork corners, everywhere.', fr: 'Retire partout la couleur \u00e9chantillonn\u00e9e dans les coins du visuel.' },
    'quote.cz.bg.help.white': { en: 'Knocks out white everywhere in the artwork.', fr: 'Retire le blanc partout dans le visuel.' },
    'quote.cz.bg.help.black': { en: 'Knocks out black everywhere in the artwork.', fr: 'Retire le noir partout dans le visuel.' },
    'quote.cz.bg.restage': { en: 'Background mode changed - tap \u201cPreview on garment\u201d again.', fr: 'Mode d\u2019arri\u00e8re-plan modifi\u00e9 - touchez de nouveau \u00ab\u00a0Aper\u00e7u sur le v\u00eatement\u00a0\u00bb.' },
    'rfp.label.firstqty': { en: 'How many pieces in this first order?', fr: 'Combien de pièces pour cette première commande ?' },
    'rfp.ph.firstqty': { en: 'e.g. 120', fr: 'ex. 120' },
    'rfp.hint.firstqty': { en: 'Total pieces across all garments and sizes for the order you\u2019re quoting now - not your annual program. A rough number is fine.', fr: 'Nombre total de pièces, tous vêtements et tailles confondus, pour la commande que vous faites soumissionner maintenant - pas votre programme annuel. Une estimation suffit.' },
    'rfp.label.volume': { en: 'Annual unit volume', fr: 'Volume annuel d\'unités' },
    'rfp.vol.500': { en: 'Under 500 units', fr: 'Moins de 500 unités' },
    'rfp.vol.500-2000': { en: '500 – 2,000', fr: '500 à 2 000' },
    'rfp.vol.2000-10000': { en: '2,000 – 10,000', fr: '2 000 à 10 000' },
    'rfp.vol.10000+': { en: '10,000+', fr: '10 000+' },
    'rfp.label.cadence': { en: 'Order pattern', fr: 'Modèle de commande' },
    'rfp.cad.onetime': { en: 'One-time order', fr: 'Commande unique' },
    'rfp.cad.quarterly': { en: 'Quarterly refresh', fr: 'Renouvellement trimestriel' },
    'rfp.cad.annual': { en: 'Annual program', fr: 'Programme annuel' },
    'rfp.cad.ongoing': { en: 'Ongoing / reorder-driven', fr: 'Continu / réapprovisionnement' },
    'rfp.label.garments': { en: 'What are you ordering?', fr: 'Que commandez-vous ?' },
    'rfp.ph.garments': { en: 'E.g. 80 hi-vis t-shirts (cotton blend, embroidered logo left chest), 40 fleece hoodies for winter. Include any spec you have.', fr: 'Ex. 80 t-shirts hi-vis (coton mélangé, logo brodé poitrine gauche), 40 hoodies en molleton pour l\'hiver. Incluez toute spécification utile.' },
    'rfp.label.needed': { en: 'Needed by', fr: 'Requis pour le' },
    'rfp.hint.turnaround': { en: 'Standard turnaround is 5-10 business days from mockup approval. Rush is available on in-stock items: printed orders in 4 business days for 25% extra or 3 business days for 50% extra, embroidered orders in 5 business days for 50% extra.', fr: 'Délai standard de 5 à 10 jours ouvrables après l\'approbation de la maquette. Un service accéléré est offert sur les articles en stock : commandes imprimées en 4 jours ouvrables pour 25 % de plus ou en 3 jours ouvrables pour 50 % de plus, commandes brodées en 5 jours ouvrables pour 50 % de plus.' },
    'rfp.label.terms': { en: 'Preferred payment terms', fr: 'Modalités de paiement souhaitées' },
    'rfp.terms.prepaid': { en: 'Prepaid (2% discount)', fr: 'Prépayé (rabais de 2 %)' },
    'rfp.terms.full': { en: 'Pay in full', fr: 'Paiement complet' },
    'rfp.terms.net30': { en: 'Full Net 30', fr: 'Net 30 complet' },
    'rfp.terms.net60': { en: 'Net 60 / custom', fr: 'Net 60 / sur mesure' },
    'rfp.hint.terms': { en: 'New accounts pay in full to start. Net 30 once we\'ve worked together.', fr: 'Les nouveaux comptes paient en entier pour commencer. Net 30 une fois qu\'on a travaillé ensemble.' },
    'rfp.label.compliance': { en: 'Required compliance / certifications', fr: 'Conformité / certifications requises' },
    'rfp.comp.csa': { en: 'CSA-compliant hi-vis', fr: 'Hi-vis conforme CSA' },
    'rfp.comp.oeko': { en: 'OEKO-TEX certified', fr: 'Certifié OEKO-TEX' },
    'rfp.comp.union': { en: 'Montreal-based supplier', fr: 'Fournisseur montréalais' },
    'rfp.comp.gots': { en: 'Organic / GOTS', fr: 'Biologique / GOTS' },
    'rfp.comp.none': { en: 'None required', fr: 'Aucune requise' },
    'rfp.label.brandfile': { en: 'Brand guidelines / sample artwork (optional)', fr: 'Charte graphique / visuel d\'exemple (facultatif)' },
    'rfp.upload.text': { en: 'Attach brand guidelines, existing artwork, or a previous sample', fr: 'Joignez la charte graphique, un visuel existant ou un échantillon antérieur' },
    'rfp.upload.sub': { en: 'PDF, AI, PSD, PNG, JPG - up to 15 MB', fr: 'PDF, AI, PSD, PNG, JPG - jusqu\'à 15 Mo' },
    'rfp.label.extra': { en: 'Anything else we should know?', fr: 'Autre chose qu\'on devrait savoir ?' },
    'rfp.ph.extra': { en: 'Sizing data, attrition rate, existing supplier (and what\'s missing), specific compliance audit windows, etc.', fr: 'Données de taille, taux d\'attrition, fournisseur actuel (et ce qui manque), fenêtres d\'audit de conformité, etc.' },
    'rfp.compliance.line': { en: 'By submitting, you agree we may contact you with quote details. No spam, no list-sharing. We respond within an hour during business hours.', fr: 'En soumettant, vous acceptez qu\'on vous contacte avec les détails de la soumission. Aucun pourriel, aucun partage de liste. On répond en moins d\'une heure pendant les heures d\'ouverture.' },
    'rfp.submit': { en: 'Send RFP →', fr: 'Envoyer la demande →' },
    'rfp.success.h2': { en: 'RFP received', fr: 'Demande reçue' },
    'rfp.success.p': { en: 'We\'ll be in touch with quoted pricing, a mockup timeline, and proposed payment terms - usually within the hour during business hours, otherwise first thing next business day.', fr: 'On vous reviendra avec les prix, un échéancier de maquette et les modalités de paiement proposées - habituellement en moins d\'une heure pendant les heures d\'ouverture, sinon dès le prochain jour ouvrable.' },
    'rfp.rail.next.h': { en: 'What happens after you submit', fr: 'Et la suite après votre envoi' },
    'rfp.rail.next.li1': { en: 'We reply within the hour during business hours with quoted bulk pricing.', fr: 'On répond en moins d\'une heure pendant les heures d\'ouverture avec des prix de gros.' },
    'rfp.rail.next.li2': { en: 'You approve a photoreal mockup before any production run.', fr: 'Vous approuvez une maquette photoréaliste avant toute production.' },
    'rfp.rail.next.li3': { en: 'An approved mockup kicks off production. Standard turnaround is 5-10 business days.', fr: 'Une maquette approuvée lance la production. Délai standard de 5 à 10 jours ouvrables.' },
    'rfp.rail.next.li4': { en: 'Reorders for new hires or program refreshes go through your dedicated account manager.', fr: 'Les recommandes pour nouveaux employés ou renouvellements passent par votre gestionnaire de compte attitré.' },
    'rfp.rail.terms.h': { en: 'Standard terms', fr: 'Modalités standards' },
    'rfp.rail.terms.li1': { en: 'Full payment to start production. Net 30 from invoice date for repeat accounts.', fr: 'Paiement complet pour démarrer la production. Net 30 à partir de la date de facture pour les comptes réguliers.' },
    'rfp.rail.terms.li2': { en: 'Custom terms available for repeat accounts and standing programs.', fr: 'Modalités sur mesure pour les comptes habituels et les programmes permanents.' },
    'rfp.rail.terms.li3': { en: 'Free quote - no obligation, no commitment until you approve the mockup.', fr: 'Soumission gratuite - sans obligation, aucun engagement avant l\'approbation de la maquette.' },
    'rfp.rail.terms.li4': { en: '4.7 stars on Google from 37 Montreal reviews.', fr: '4,7 étoiles sur Google, 37 avis de clients montréalais.' },
    'rfp.rail.quote.body': { en: 'Perfect quality and excellent service. Definitely worth checking out!', fr: 'Qualité parfaite et excellent service. Vaut vraiment la peine d\'essayer !' },
    'rfp.rail.quote.attr': { en: '- Bavneet Kaur, verified Google review (4.7 / 37 on Google)', fr: '- Bavneet Kaur, avis Google vérifié (4,7 / 37 sur Google)' },

    // ===== INDUSTRIES =====
    // Construction
    'ind.construction.label': { en: 'For Construction &amp; Trades', fr: 'Pour la construction et les métiers' },
    'ind.construction.h1': { en: 'Branded workwear for Montreal construction crews', fr: 'Vêtements de travail marqués pour les équipes de construction à Montréal' },
    'ind.construction.sub': { en: 'Hi-vis tees and hoodies, embroidered crew uniforms, branded coveralls. Built to survive the job site, the wash cycle, and the next hire. Volume pricing from 5 units, mockup-first production, dedicated account manager.', fr: 'T-shirts et hoodies hi-vis, uniformes brodés, salopettes marquées. Conçus pour survivre au chantier, au lavage et au prochain embauché. Prix de volume à partir de 5 unités, production avec maquette, gestionnaire de compte attitré.' },
    'ind.construction.cta1': { en: 'Request crew pricing', fr: 'Demander des prix d\'équipe' },
    'ind.construction.h2.challenges': { en: 'The three things that actually matter', fr: 'Les trois choses qui comptent vraiment' },
    'ind.construction.h2.products': { en: 'Workwear we print for Montreal contractors', fr: 'Vêtements de travail qu\'on imprime pour les entrepreneurs montréalais' },
    'ind.construction.h2.pricing': { en: 'What a 50-person crew uniform actually costs', fr: 'Ce que coûte vraiment l\'uniforme d\'une équipe de 50 personnes' },
    'ind.construction.h2.bulk': { en: 'Hi-vis T-Shirt - per unit by quantity', fr: 'T-shirt hi-vis - prix unitaire selon la quantité' },
    'ind.construction.h2.process': { en: 'From RFP to delivered crew uniforms', fr: 'De la demande aux uniformes livrés' },
    'ind.construction.h2.faq': { en: 'Questions construction procurement leads ask us', fr: 'Questions des responsables d\'approvisionnement en construction' },
    'ind.construction.cta.h2': { en: 'Ready to outfit the crew?', fr: 'Prêt à habiller votre équipe ?' },
    'ind.construction.cta.sub': { en: 'Submit a 2-minute RFP. We\'ll quote your crew within the hour during business hours.', fr: 'Soumettez une demande de 2 minutes. On vous fait une soumission en moins d\'une heure pendant les heures d\'ouverture.' },

    // Restaurant / Hospitality
    'ind.hospitality.label': { en: 'For Restaurants &amp; Hospitality', fr: 'Pour la restauration et l\'hôtellerie' },
    'ind.hospitality.h1': { en: 'Staff uniforms for Montreal restaurants &amp; hospitality groups', fr: 'Uniformes pour les restaurants et groupes hôteliers de Montréal' },
    'ind.hospitality.sub': { en: 'Embroidered aprons, branded polos, chef coats, and front-of-house tees. Built for high-turnover staffing, fast reorders for new hires, and embroidery that survives the dish pit.', fr: 'Tabliers brodés, polos marqués, vestes de chef et t-shirts pour la salle. Conçus pour le roulement de personnel, les recommandes rapides et une broderie qui survit à la plonge.' },
    'ind.hospitality.cta1': { en: 'Request staff uniform pricing', fr: 'Demander des prix d\'uniforme' },
    'ind.hospitality.h2.challenges': { en: 'Restaurant ops problems we solve', fr: 'Problèmes d\'opérations qu\'on règle' },
    'ind.hospitality.h2.products': { en: 'Staff apparel we print for Montreal restaurants', fr: 'Vêtements d\'équipe qu\'on imprime pour les restaurants montréalais' },
    'ind.hospitality.h2.pricing': { en: 'What a 25-person team uniform actually costs', fr: 'Ce que coûte vraiment un uniforme pour une équipe de 25 personnes' },
    'ind.hospitality.h2.process': { en: 'From RFP to staff in uniform', fr: 'De la demande à l\'équipe en uniforme' },
    'ind.hospitality.h2.faq': { en: 'Questions restaurant operators ask us', fr: 'Questions des exploitants de restaurants' },
    'ind.hospitality.cta.h2': { en: 'Ready to outfit the team?', fr: 'Prêt à habiller l\'équipe ?' },
    'ind.hospitality.cta.sub': { en: 'Submit a 2-minute RFP. We\'ll quote within the hour during business hours.', fr: 'Soumettez une demande de 2 minutes. On vous fait une soumission en moins d\'une heure pendant les heures d\'ouverture.' },

    // Corporate / Tech
    'ind.corporate.label': { en: 'For Corporate &amp; Tech Teams', fr: 'Pour les équipes corporatives et techno' },
    'ind.corporate.h1': { en: 'Branded apparel for Montreal startups, agencies &amp; corporate offices', fr: 'Vêtements de marque pour startups, agences et bureaux corporatifs de Montréal' },
    'ind.corporate.sub': { en: 'Onboarding hoodie kits, branded tees for the team, embroidered polos for client-facing roles, conference swag that doesn\'t land in the hotel trash. Volume pricing, account manager, Net 30 on standing programs.', fr: 'Kits hoodies d\'accueil, t-shirts de marque pour l\'équipe, polos brodés pour les rôles client, swag de conférence qui ne finit pas à la poubelle de l\'hôtel. Prix de volume, gestionnaire de compte, Net 30 sur les programmes permanents.' },
    'ind.corporate.cta1': { en: 'Request team swag pricing', fr: 'Demander des prix de swag d\'équipe' },
    'ind.corporate.h2.challenges': { en: 'Three real problems with company swag', fr: 'Trois vrais problèmes avec le swag d\'entreprise' },
    'ind.corporate.h2.products': { en: 'Tech &amp; corporate apparel we print', fr: 'Vêtements techno et corporatifs qu\'on imprime' },
    'ind.corporate.h2.pricing': { en: 'What a 40-person team swag drop costs', fr: 'Ce que coûte un drop de swag pour 40 personnes' },
    'ind.corporate.h2.process': { en: 'From RFP to team in branded gear', fr: 'De la demande à l\'équipe en tenue de marque' },
    'ind.corporate.h2.faq': { en: 'Questions HR &amp; office managers ask us', fr: 'Questions des RH et gestionnaires de bureau' },
    'ind.corporate.cta.h2': { en: 'Ready to swag the team?', fr: 'Prêt à équiper l\'équipe ?' },
    'ind.corporate.cta.sub': { en: 'Submit a 2-minute RFP. We\'ll quote within the hour during business hours.', fr: 'Soumettez une demande de 2 minutes. On vous fait une soumission en moins d\'une heure pendant les heures d\'ouverture.' },

    // Charity
    'ind.charity.label': { en: 'For Charity Runs, Events &amp; Fundraisers', fr: 'Pour les courses caritatives, événements et collectes de fonds' },
    'ind.charity.h1': { en: 'Custom apparel for charity runs, fundraisers &amp; community events', fr: 'Vêtements personnalisés pour courses caritatives, collectes et événements communautaires' },
    'ind.charity.sub': { en: 'Race shirts, volunteer apparel, multi-sponsor logo placement, event merch you can sell on the day. Scalable from a 50-person fundraiser to a 5,000-runner charity race. 2-week turnaround with the right lead time.', fr: 'T-shirts de course, vêtements de bénévoles, placement de logos multi-commanditaires, marchandise vendable le jour J. De la collecte de 50 personnes à la course caritative de 5 000 coureurs. Délai de 2 semaines avec le bon préavis.' },
    'ind.charity.cta1': { en: 'Request event pricing', fr: 'Demander des prix d\'événement' },
    'ind.charity.h2.challenges': { en: 'Three things that go wrong at event-shirt distribution', fr: 'Trois choses qui dérapent à la distribution des t-shirts d\'événement' },
    'ind.charity.h2.products': { en: 'Event apparel we print for Montreal organizers', fr: 'Vêtements d\'événement qu\'on imprime pour les organisateurs montréalais' },
    'ind.charity.h2.pricing': { en: 'What a 200-runner race shirt order costs', fr: 'Ce que coûte une commande de t-shirts pour 200 coureurs' },
    'ind.charity.h2.timeline': { en: 'The 6-week ideal timeline', fr: 'L\'échéancier idéal de 6 semaines' },
    'ind.charity.h2.faq': { en: 'Questions event coordinators ask us', fr: 'Questions des coordonnateurs d\'événement' },
    'ind.charity.cta.h2': { en: 'Ready to outfit the event?', fr: 'Prêt à habiller l\'événement ?' },
    'ind.charity.cta.sub': { en: 'Submit a 2-minute RFP. We\'ll quote within the hour during business hours.', fr: 'Soumettez une demande de 2 minutes. On vous fait une soumission en moins d\'une heure pendant les heures d\'ouverture.' },

    // Schools / Sports
    'ind.schools.label': { en: 'For Schools, Universities &amp; Sports Leagues', fr: 'Pour les écoles, universités et ligues sportives' },
    'ind.schools.h1': { en: 'School &amp; team apparel for Montreal academic and athletic programs', fr: 'Vêtements d\'école et d\'équipe pour les programmes académiques et sportifs de Montréal' },
    'ind.schools.sub': { en: 'Embroidered crest hoodies, custom team jerseys, graduation merch, parent-association store apparel. Built for annual reorder cycles, recurring grad-class orders, and league-wide jersey programs.', fr: 'Hoodies à écusson brodé, chandails d\'équipe personnalisés, merch de graduation, vêtements pour les boutiques d\'associations de parents. Pensés pour les cycles de recommande annuels et les programmes de chandails à l\'échelle d\'une ligue.' },
    'ind.schools.cta1': { en: 'Request school pricing', fr: 'Demander des prix scolaires' },
    'ind.schools.h2.challenges': { en: 'Three things that make school apparel orders messy', fr: 'Trois choses qui compliquent les commandes pour écoles' },
    'ind.schools.h2.products': { en: 'School &amp; team apparel we print', fr: 'Vêtements scolaires et d\'équipe qu\'on imprime' },
    'ind.schools.h2.pricing': { en: 'What a 60-person grad class hoodie order costs', fr: 'Ce que coûte une commande de hoodies pour 60 finissants' },
    'ind.schools.h2.process': { en: 'From order list to delivered apparel', fr: 'De la liste de commande aux vêtements livrés' },
    'ind.schools.h2.faq': { en: 'Questions schools and league organizers ask us', fr: 'Questions des écoles et organisateurs de ligues' },
    'ind.schools.cta.h2': { en: 'Ready to outfit the program?', fr: 'Prêt à habiller votre programme ?' },
    'ind.schools.cta.sub': { en: 'Submit a 2-minute RFP. We\'ll quote within the hour during business hours.', fr: 'Soumettez une demande de 2 minutes. On vous fait une soumission en moins d\'une heure pendant les heures d\'ouverture.' },

    // ===== GUIDES =====
    // Charity run timeline
    'guide.charity.label': { en: 'Guide · Event apparel', fr: 'Guide · Vêtements d\'événement' },
    'guide.charity.h1': { en: 'Charity run t-shirt timeline: from sponsor approval to event day', fr: 'Échéancier pour t-shirt de course caritative : de l\'approbation des commanditaires au jour J' },
    'guide.charity.lede': { en: 'Six weeks is the ideal lead time for a charity run shirt order. Here\'s what to do in each of them so race-day distribution doesn\'t fall apart at the volunteer table.', fr: 'Six semaines est le délai idéal pour une commande de t-shirts de course caritative. Voici ce qu\'il faut faire chaque semaine pour que la distribution le jour J ne s\'effondre pas à la table des bénévoles.' },
    'guide.charity.h2.timeline': { en: 'The six-week ideal timeline', fr: 'L\'échéancier idéal de six semaines' },
    'guide.charity.h2.compressed': { en: 'What goes wrong when you compress to 2 weeks', fr: 'Ce qui dérape quand on comprime à 2 semaines' },
    'guide.charity.h2.related': { en: 'Related guides &amp; industry programs', fr: 'Guides et programmes connexes' },
    'guide.charity.cta.h3': { en: 'Planning a charity run or community event?', fr: 'Vous planifiez une course caritative ou un événement communautaire ?' },
    'guide.charity.cta.btn': { en: 'Request event quote →', fr: 'Demander une soumission d\'événement →' },

    // Construction crew cost
    'guide.crew.label': { en: 'Guide · Cost analysis', fr: 'Guide · Analyse des coûts' },
    'guide.crew.h1': { en: 'What does it actually cost to outfit a 50-person construction crew?', fr: 'Combien coûte vraiment équiper une équipe de construction de 50 personnes ?' },
    'guide.crew.lede': { en: 'Most "uniform cost" articles quote the unit price and stop. The real number includes sizing-day labor, sample approvals, reorder budget, and year-2 attrition. Here\'s the actual math.', fr: 'La plupart des articles sur le coût d\'uniforme donnent juste le prix unitaire. Le vrai chiffre inclut la journée de prise des tailles, les approbations d\'échantillon, le budget de recommande et l\'attrition de l\'an 2. Voici le calcul réel.' },
    'guide.crew.h2.scenario': { en: 'The scenario', fr: 'Le scénario' },
    'guide.crew.h2.initial': { en: 'Initial outfit cost - the unit-price math', fr: 'Coût initial - le calcul au prix unitaire' },
    'guide.crew.h2.hidden': { en: 'The four hidden costs nobody quotes', fr: 'Les quatre coûts cachés que personne ne mentionne' },
    'guide.crew.h2.year1': { en: 'The full year-1 cost', fr: 'Le coût complet de l\'an 1' },
    'guide.crew.h2.year2': { en: 'Year-2 onward - the steady-state cost', fr: 'À partir de l\'an 2 - le coût en régime permanent' },
    'guide.crew.h2.savings': { en: 'Where the savings come from', fr: 'D\'où viennent les économies' },
    'guide.crew.h2.formula': { en: 'Recommended budget formula', fr: 'Formule budgétaire recommandée' },
    'guide.crew.h2.related': { en: 'Related guides &amp; industry programs', fr: 'Guides et programmes connexes' },
    'guide.crew.cta.h3': { en: 'Quote your crew, not someone else\'s', fr: 'Faites évaluer votre équipe, pas celle d\'un autre' },
    'guide.crew.cta.btn': { en: 'Quote my crew →', fr: 'Évaluer mon équipe →' },

    // Decoration durability
    'guide.deco.label': { en: 'Guide · Decoration methods', fr: 'Guide · Méthodes de décoration' },
    'guide.deco.h1': { en: 'Screen print vs DTG vs embroidery: which lasts longest on staff uniforms?', fr: 'Sérigraphie vs DTG vs broderie : laquelle dure le plus longtemps sur les uniformes ?' },
    'guide.deco.lede': { en: 'A side-by-side durability comparison written for the HR lead or operations manager about to order 50+ uniforms and trying to figure out which decoration method to specify.', fr: 'Une comparaison de durabilité côte à côte, écrite pour le RH ou le gestionnaire des opérations qui s\'apprête à commander 50 uniformes ou plus et veut savoir quelle méthode spécifier.' },
    'guide.deco.h2.methods': { en: 'The four methods, briefly', fr: 'Les quatre méthodes, brièvement' },
    'guide.deco.h2.compare': { en: 'Side-by-side comparison', fr: 'Comparaison côte à côte' },
    'guide.deco.h2.tree': { en: 'Decision tree by use case', fr: 'Arbre de décision par cas d\'usage' },
    'guide.deco.h2.ignore': { en: 'What we tell HR managers to ignore', fr: 'Ce qu\'on dit aux RH d\'ignorer' },
    'guide.deco.h2.choose': { en: 'How we recommend you choose', fr: 'Comment on vous recommande de choisir' },
    'guide.deco.h2.related': { en: 'Related industry programs', fr: 'Programmes connexes' },
    'guide.deco.cta.h3': { en: 'Need help speccing the decoration on your uniform order?', fr: 'Besoin d\'aide pour spécifier la décoration sur votre commande ?' },
    'guide.deco.cta.btn': { en: 'Request RFP →', fr: 'Faire une demande →' },

    // Procurement checklist
    'guide.proc.label': { en: 'Guide · Procurement', fr: 'Guide · Approvisionnement' },
    'guide.proc.h1': { en: 'How to spec a uniform program for 50–500 employees: a procurement checklist', fr: 'Comment spécifier un programme d\'uniforme pour 50 à 500 employés : une liste d\'approvisionnement' },
    'guide.proc.lede': { en: 'A six-step procurement framework for HR and operations leads building a uniform program from scratch. Avoids the three things that make uniform programs fail.', fr: 'Un cadre d\'approvisionnement en six étapes pour les responsables RH et opérations qui bâtissent un programme d\'uniforme. Évite les trois choses qui font échouer un programme.' },
    'guide.proc.h2.step1': { en: 'Step 1 - Define the wear policy', fr: 'Étape 1 - Définir la politique de port' },
    'guide.proc.h2.step2': { en: 'Step 2 - Pick the base garments', fr: 'Étape 2 - Choisir les vêtements de base' },
    'guide.proc.h2.step3': { en: 'Step 3 - Standardize decoration method and placement', fr: 'Étape 3 - Standardiser la méthode et l\'emplacement de la décoration' },
    'guide.proc.h2.step4': { en: 'Step 4 - Capture sizes once, then maintain', fr: 'Étape 4 - Prendre les tailles une fois, puis maintenir' },
    'guide.proc.h2.step5': { en: 'Step 5 - Design the reorder workflow', fr: 'Étape 5 - Concevoir le flux de recommande' },
    'guide.proc.h2.step6': { en: 'Step 6 - Evaluate suppliers on the right criteria', fr: 'Étape 6 - Évaluer les fournisseurs sur les bons critères' },
    'guide.proc.h2.rfp': { en: 'What an actual RFP looks like', fr: 'À quoi ressemble une vraie demande de prix' },
    'guide.proc.h2.related': { en: 'Related industry programs', fr: 'Programmes connexes' },
    'guide.proc.cta.h3': { en: 'Build the program with us', fr: 'Bâtissons le programme ensemble' },
    'guide.proc.cta.btn': { en: 'Start your RFP →', fr: 'Démarrer votre demande →' },

    // ===== ACCOUNT =====
    'account.back.home':       { en: '← Back to homepage',  fr: '← Retour à l\'accueil' },
    'account.back.account':    { en: '← Back to account',   fr: '← Retour au compte' },
    'account.signout':         { en: 'Sign out',            fr: 'Déconnexion' },
    'account.business.badge':  { en: 'Business',            fr: 'Entreprise' },

    // Sign in
    'account.signin.h1':       { en: 'Sign in', fr: 'Connexion' },
    'account.signin.sub':      { en: 'We\'ll send you a 6-digit code - no password needed.', fr: 'Nous vous enverrons un code à 6 chiffres - aucun mot de passe requis.' },
    'account.signin.tab.email':{ en: 'Email', fr: 'Courriel' },
    'account.signin.tab.phone':{ en: 'Phone', fr: 'Téléphone' },
    'account.signin.label.email':{ en: 'Email address', fr: 'Adresse courriel' },
    'account.signin.label.phone':{ en: 'Phone number',  fr: 'Numéro de téléphone' },
    'account.signin.send':     { en: 'Send code',       fr: 'Envoyer le code' },
    'account.signin.code':     { en: 'Enter the 6-digit code', fr: 'Entrez le code à 6 chiffres' },
    'account.signin.verify':   { en: 'Verify and sign in', fr: 'Vérifier et se connecter' },
    'account.signin.resend':   { en: 'Resend code', fr: 'Renvoyer le code' },
    'account.signin.different':{ en: '← Use a different address', fr: '← Utiliser une autre adresse' },
    'account.signin.help':     { en: 'Saving a card later? You\'ll be asked to set a payment password so only you can use it at checkout.', fr: 'Vous voulez enregistrer une carte plus tard ? Nous vous demanderons un mot de passe de paiement pour qu\'elle ne soit utilisable que par vous au moment du paiement.' },

    // Dashboard
    'account.dash.h1':            { en: 'My account', fr: 'Mon compte' },
    'account.dash.stat.active':   { en: 'Active quotes', fr: 'Demandes en cours' },
    'account.dash.stat.active.sub':{ en: 'In review or being contacted', fr: 'En révision ou en contact' },
    'account.dash.stat.past':     { en: 'Past orders', fr: 'Commandes passées' },
    'account.dash.stat.past.sub': { en: 'Reorder with one click', fr: 'Recommandez en un clic' },
    'account.dash.stat.credit':   { en: 'Credit balance', fr: 'Solde de crédit' },
    'account.dash.stat.credit.sub':{ en: 'From referrals and rewards', fr: 'Provenant des parrainages et récompenses' },
    'account.dash.stat.ref':      { en: 'Referrals', fr: 'Parrainages' },
    'account.dash.stat.ref.sub':  { en: 'People who signed up with your code', fr: 'Personnes inscrites avec votre code' },
    'account.dash.card.orders':   { en: 'Quotes &amp; orders', fr: 'Demandes et commandes' },
    'account.dash.card.orders.sub':{ en: 'See pending quote requests, track current orders, and reorder anything you\'ve printed with us before.', fr: 'Consultez vos demandes en attente, suivez vos commandes actuelles et recommandez ce que vous avez déjà imprimé avec nous.' },
    'account.dash.card.ref':      { en: 'Referrals &amp; credit', fr: 'Parrainages et crédit' },
    'account.dash.card.ref.sub':  { en: 'Share your code, earn $25 for every friend whose order ships, and apply credits at checkout.', fr: 'Partagez votre code, gagnez 25 $ pour chaque ami dont la commande est expédiée, et appliquez vos crédits au paiement.' },
    'account.dash.card.biz':      { en: 'Business account', fr: 'Compte entreprise' },
    'account.dash.card.biz.sub':  { en: 'Submitted an RFP? Request business pricing, net-30 terms, multi-user teams, and the artwork library.', fr: 'Vous avez soumis un appel d\'offres ? Demandez les tarifs entreprise, les conditions net 30, les comptes d\'équipe et la bibliothèque graphique.' },
    'account.dash.card.programs': { en: 'Programs', fr: 'Programmes' },
    'account.dash.card.programs.sub':{ en: 'Institutional ordering with cohorts, gated catalogs, and spending allowances.', fr: 'Achats institutionnels avec cohortes, catalogue restreint et plafonds de dépenses.' },
    'account.dash.card.settings': { en: 'Settings', fr: 'Paramètres' },
    'account.dash.card.settings.sub':{ en: 'Profile info, payment password, saved cards, and sign out.', fr: 'Profil, mot de passe de paiement, cartes enregistrées et déconnexion.' },
    'account.cta.view':        { en: 'View →',   fr: 'Voir →' },
    'account.cta.share':       { en: 'Share →',  fr: 'Partager →' },
    'account.cta.open':        { en: 'Open →',   fr: 'Ouvrir →' },
    'account.cta.manage':      { en: 'Manage →', fr: 'Gérer →' },
    'account.cta.apply':       { en: 'Apply →',  fr: 'Demander →' },

    // Shared mockups ("My designs")
    'account.dash.mockups.h2':      { en: 'My designs', fr: 'Mes maquettes' },
    'account.dash.mockups.sub':     { en: 'Mockups our team has shared with you. Tap to download a full-size preview.', fr: 'Maquettes que notre équipe a partagées avec vous. Touchez pour télécharger un aperçu en taille réelle.' },
    'account.dash.mockups.loading': { en: 'Loading…', fr: 'Chargement…' },

    // Orders
    'account.orders.h1':       { en: 'Quotes &amp; orders', fr: 'Demandes et commandes' },
    'account.orders.sub':      { en: 'Track active requests and reorder past prints.', fr: 'Suivez vos demandes en cours et recommandez vos impressions précédentes.' },
    'account.orders.active':   { en: 'Active', fr: 'En cours' },
    'account.orders.past':     { en: 'Past orders', fr: 'Commandes passées' },
    'account.orders.empty.active':{ en: 'No active quotes. <a href="/quote">Start a new one →</a>', fr: 'Aucune demande en cours. <a href="/quote">Démarrer une nouvelle →</a>' },
    'account.orders.empty.past':{ en: 'No past orders yet - they\'ll show up here after your first one ships.', fr: 'Aucune commande passée - elles apparaîtront ici après l\'expédition de votre première.' },
    'account.orders.btn.track':{ en: 'Track',   fr: 'Suivre' },
    'account.orders.btn.reorder':{ en: 'Reorder', fr: 'Recommander' },

    // Referrals
    'account.ref.h1':          { en: 'Referrals &amp; credit', fr: 'Parrainages et crédit' },
    'account.ref.sub':         { en: 'Share your code, earn credit when friends order.', fr: 'Partagez votre code, gagnez du crédit quand vos amis commandent.' },
    'account.ref.code.h2':     { en: 'Your referral code', fr: 'Votre code de parrainage' },
    'account.ref.copy.code':   { en: 'Copy code', fr: 'Copier le code' },
    'account.ref.copy.link':   { en: 'Copy link', fr: 'Copier le lien' },
    'account.ref.stat.signups':{ en: 'Signed up', fr: 'Inscriptions' },
    'account.ref.stat.qual':   { en: 'Qualifying orders', fr: 'Commandes admissibles' },
    'account.ref.stat.paid':   { en: 'Paid out', fr: 'Versés' },
    'account.ref.bal.h2':      { en: 'Credit balance', fr: 'Solde de crédit' },
    'account.ref.bal.applies': { en: 'applies at checkout', fr: 'appliqué au paiement' },
    'account.ref.redeem.h2':   { en: 'Have a referral code?', fr: 'Vous avez un code de parrainage ?' },
    'account.ref.redeem.btn':  { en: 'Apply', fr: 'Appliquer' },
    'account.ref.redeem.ph':   { en: 'ENTER CODE', fr: 'ENTREZ LE CODE' },

    // Business
    'account.biz.h1':          { en: 'Business account', fr: 'Compte entreprise' },
    'account.biz.sub':         { en: 'Net-30 invoicing, multi-user teams, an artwork library, and volume pricing for repeat buyers.', fr: 'Facturation net 30, comptes d\'équipe, bibliothèque graphique et tarifs de volume pour les acheteurs réguliers.' },
    'account.biz.request.h2':  { en: 'Request business status', fr: 'Demander le statut entreprise' },
    'account.biz.team.h2':     { en: 'Team',     fr: 'Équipe' },
    'account.biz.artwork.h2':  { en: 'Artwork library', fr: 'Bibliothèque graphique' },
    'account.biz.invoices.h2': { en: 'Invoices', fr: 'Factures' },
    'account.biz.terms.h2':    { en: 'Payment terms &amp; pricing', fr: 'Conditions de paiement et tarifs' },
    'account.biz.invite.btn':  { en: 'Send invite', fr: 'Envoyer l\'invitation' },
    'account.biz.invite.ph':   { en: 'teammate@acme.com', fr: 'collègue@acme.com' },
    'account.biz.upload.btn':  { en: 'Upload', fr: 'Téléverser' },

    // Programs
    'account.prog.h1':         { en: 'Programs', fr: 'Programmes' },
    'account.prog.sub':        { en: 'Institutional ordering - cohorts, catalog whitelists, spending allowances, reporting.', fr: 'Achats institutionnels - cohortes, listes de catalogues, plafonds de dépenses, rapports.' },
    'account.prog.your':       { en: 'Your program', fr: 'Votre programme' },
    'account.prog.shop':       { en: 'Shop your catalog →', fr: 'Voir votre catalogue →' },
    'account.prog.allowance':  { en: 'Allowance', fr: 'Plafond' },
    'account.prog.spent':      { en: 'Spent', fr: 'Dépensé' },
    'account.prog.remaining':  { en: 'Remaining', fr: 'Restant' },
    'account.prog.new.btn':    { en: '+ New program', fr: '+ Nouveau programme' },
    'account.prog.export.csv': { en: 'Export CSV', fr: 'Exporter CSV' },
    'account.prog.banner.full':{ en: 'View full catalog →', fr: 'Voir le catalogue complet →' },

    // ===== QUOTE PAGE — ACCOUNT INTEGRATION =====
    'quote.account.signedin':  { en: 'Signed in as', fr: 'Connecté en tant que' },
    'quote.account.changeacct':{ en: 'Use a different account', fr: 'Utiliser un autre compte' },
    // 2026-05-24 — Shortened from a 157-char paragraph per operator
    // feedback on mobile rendering. Full pitch now lives in the
    // post-submit confirmation panel + the OTP email so the form stays
    // scannable on iPhone.
    'quote.account.signup':    {
      en: '<strong>Create an account</strong> to track this quote and reorder later - we\'ll email you a sign-in link.',
      fr: '<strong>Créer un compte</strong> pour suivre cette soumission et recommander plus tard - nous vous enverrons un lien de connexion par courriel.'
    }
  };

  function samplesOff() {
    return !(typeof window !== 'undefined' && typeof window.spSamplesOn === 'function' && window.spSamplesOn());
  }
  function t(key) {
    var entry = (samplesOff() && translations[key + '.nosample']) || translations[key];
    if (!entry) return '';
    var v = entry[currentLang] || entry['en'] || '';
    // {ordermin} is the shop's order minimum, filled here so no page can
    // promise a number that checkout does not enforce. It is deliberately
    // NOT {min}: that token belongs to the EMBROIDERY minimum, which comes
    // from the pricing engine, is a different number whenever the config
    // moves, and is filled by its own caller. Two minimums, two tokens.
    // {minprint} / {minemb}: the per-product minimums since 2026-12-07
    // (components.js SP_MIN_PRINTED / SP_MIN_EMBROIDERED).
    // {singlesdays}: how fast an in-stock single ships ("2-4"), from the OS registry.
    if (v.indexOf('{singlesdays}') !== -1) {
      var sg = (typeof window !== 'undefined' && window.SP_SINGLES) || {};
      var la = Number(sg.lead_days_in_stock_min) || Number(sg.lead_days_in_stock) || 5, lb = Number(sg.lead_days_in_stock) || 5;
      v = v.replace(/\{singlesdays\}/g, la < lb ? la + '-' + lb : String(lb));
    }
    if (v.indexOf('{minprint}') !== -1 || v.indexOf('{minemb}') !== -1) {
      var mp = (typeof window !== 'undefined' && window.SP_MIN_PRINTED > 0) ? window.SP_MIN_PRINTED : 6;
      var me = (typeof window !== 'undefined' && window.SP_MIN_EMBROIDERED > 0) ? window.SP_MIN_EMBROIDERED : 12;
      v = v.replace(/\{minprint\}/g, String(mp)).replace(/\{minemb\}/g, String(me));
    }
    if (v.indexOf('{ordermin}') !== -1) {
      var m = (typeof window !== 'undefined' && typeof window.SP_MIN_ORDER === 'number'
               && window.SP_MIN_ORDER > 0) ? window.SP_MIN_ORDER : 6;
      v = v.replace(/\{ordermin\}/g, String(m));
    }
    return v;
  }

  function applyLang() {
    // Swap all data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach(function(el) {
      var key = el.getAttribute('data-i18n');
      var val = t(key);
      if (val) el.innerHTML = val;
    });
    // Swap all placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
      var key = el.getAttribute('data-i18n-placeholder');
      var val = t(key);
      if (val) el.placeholder = val;
    });
    // Update lang attribute
    document.documentElement.lang = currentLang;
    // Update toggle button text
    var btn = document.getElementById('langToggle');
    if (btn) btn.textContent = currentLang === 'en' ? 'FR' : 'EN';
    // Notify listeners (catalog AI-translate overlay, etc.) so they can
    // translate dynamic/supplier-fed content that lang.js can't reach.
    try {
      document.dispatchEvent(new CustomEvent('sp-lang-change', { detail: { lang: currentLang } }));
    } catch (e) {}
  }

  // Toggle the active language.
  //
  // Two flavours of localization in play across the site:
  //   1. Pages that translate in-place via `data-i18n` attributes (most
  //      single-file marketing pages, e.g. /index, /catalog).
  //   2. Pages that have a separate French HTML file at /fr/<path>
  //      (e.g. /quote ↔ /fr/quote, /about ↔ /fr/about,
  //      /youth-initiative ↔ /fr/youth-initiative).
  //
  // Flavour 2 doesn't use data-i18n attributes on its hardcoded copy, so
  // calling applyLang() in place does nothing visible. We detect those
  // pages by looking for a `<link rel="alternate" hreflang="<target>">`
  // tag in <head> and navigate there. Falls back to in-place swap when
  // no hreflang alternate is declared.
  function toggleLang() {
    var next = currentLang === 'en' ? 'fr' : 'en';
    // Look up the hreflang alternate for the target language. Pages
    // that ship a separate /fr/ HTML file declare these in <head>.
    var alt = document.querySelector('link[rel="alternate"][hreflang="' + next + '"]');
    if (alt) {
      var href = alt.getAttribute('href');
      if (href) {
        // Persist the preference BEFORE navigating so the destination
        // boots with the right currentLang and doesn't flicker EN-first
        // before reading localStorage.
        try { localStorage.setItem('sp-lang', next); } catch (e) {}
        window.location.href = href;
        return;
      }
    }
    // No mirror — fall back to in-place data-i18n swap.
    currentLang = next;
    try { localStorage.setItem('sp-lang', currentLang); } catch (e) {}
    applyLang();
  }

  function getLang() {
    return currentLang;
  }

  // Auto-apply when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    // Small delay to let components.js inject nav/footer first
    setTimeout(applyLang, 50);
  });

  return { t: t, applyLang: applyLang, toggleLang: toggleLang, getLang: getLang };
})();
