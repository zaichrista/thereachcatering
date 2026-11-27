// Builds every page in deploy/ from one set of shared parts (header, footer, section patterns).
// Run after editing copy: node scripts/build-pages.mjs
// All words come from The_Reach_Catering_Co_Website_Copy_Draft_1.md. [CONFIRM: ...] placeholders are
// highlighted automatically. The home hero is held in HERO below and is unchanged from the previous site.
import { writeFileSync, readFileSync } from 'node:fs';

const OUT = new URL('../deploy/', import.meta.url);
const SITE = 'https://www.thereachcatering.com/';
const V = '20261127a';
const NAME = 'The Reach Catering Co.';
const PHONE = '020 8167 7999';
const TEL = 'tel:+442081677999';
const C = (t) => `[CONFIRM: ${t}]`;

/* ---------------- small parts ---------------- */
const btn = (label, href, kind = '') => `<a class="b${kind ? ' b--' + kind : ''}" href="${href}">${label}</a>`;
const actions = (...a) => `<div class="actions">${a.join('')}</div>`;
// Image placeholder. To use a photo: replace the whole <div class="ph ..."> with <img class="..." src="images/..." alt="...">
const ph = (label, cls = '') => `<div class="ph ${cls}" role="img" aria-label="Image placeholder: ${label}"><span><b>Image</b>${label}</span></div>`;
const head = (title, sub = '', eyebrow = '', tag = 'h2') => `<div class="head" data-reveal>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<${tag}>${title}</${tag}>${sub ? `<p>${sub}</p>` : ''}</div>`;
const sec = (tone, inner, cls = '', id = '') => `<section class="s s--${tone}${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;
const checks = (items) => `<ul class="checks">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const split = (tone, { eyebrow = '', title, body = '', list, buttons = '', image, flip = false, tag = 'h2', id = '', extra = '' }) =>
  sec(tone, `<div class="split${flip ? ' split--flip' : ''}"><div class="split__text" data-reveal>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<${tag}>${title}</${tag}>${body}${list ? checks(list) : ''}${extra}${buttons}</div><div class="split__media" data-reveal>${ph(image)}</div></div>`, '', id);
const card = ({ image, title, sub, body, buttons, wide = false }) =>
  `<article class="card${wide ? ' card--wide' : ''}" data-reveal>${ph(image, 'card__ph')}<div class="card__body"><h3>${title}</h3>${sub ? `<p class="card__sub">${sub}</p>` : ''}${body ? `<p>${body}</p>` : ''}${buttons ? actions(buttons) : ''}</div></article>`;
const cards = (list, cols = 2) => `<div class="cards cards--${cols}">${list.map(card).join('')}</div>`;
const steps = (list, cols = 2) => `<ol class="steps steps--${cols}">${list.map(([t, p], i) => `<li data-reveal><span class="steps__n" aria-hidden="true">${i + 1}</span><h3>${t}</h3>${p ? `<p>${p}</p>` : ''}</li>`).join('')}</ol>`;
const boxes = (list) => `<div class="boxes">${list.map(([t, p]) => `<div class="box" data-reveal><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>`;
const panel = (title, body, buttons, image) =>
  sec('white', `<div class="panel" data-reveal><div class="panel__text"><h2>${title}</h2><p>${body}</p>${buttons}</div>${image ? ph(image, 'panel__ph') : ''}</div>`);
const acc = (qa) => `<div class="acc">${qa.map(([q, a]) => `<details data-reveal><summary><span>${q}</span><em aria-hidden="true"></em></summary><div class="acc__a"><p>${a}</p></div></details>`).join('')}</div>`;
const closing = (title, body, buttons, images, tone = 'tint') =>
  sec(tone, `${head(title)}<div class="trio">${images.map((i) => `<div class="trio__i" data-reveal>${ph(i)}</div>`).join('')}</div><div class="head head--after" data-reveal><p>${body}</p>${buttons}</div>`, 'closer');
const quotes = (tone = 'white') => sec(tone, `${head('Our guests say', `Rated 4.7 on Google by 98 guests at the restaurant. ${C('re-check number before publishing')}`)}
<div class="quotes">${[1, 2, 3].map(() => `<figure class="quote" data-reveal><p class="stars" aria-hidden="true">★★★★★</p><blockquote>“${C('approved quote')}”</blockquote><figcaption><b>[name]</b><span>[role/occasion]</span></figcaption></figure>`).join('')}</div>`);

const ICONS = {
  veg: '<path d="M50 74C30 70 24 54 27 34c20 1 30 14 25 36M52 70c-3-24 8-38 24-40 3 24-8 37-24 40M50 76V58"/>',
  vegan: '<path d="M50 76V46M50 52C36 52 26 43 26 27c15 0 24 9 24 25M50 46c0-14 9-23 24-23 0 15-10 23-24 23"/>',
  gf: '<path d="M50 78V38M50 38c-7-5-7-13 0-19 7 6 7 14 0 19M50 52c-9 0-15-5-15-13 9 0 15 5 15 13M50 52c9 0 15-5 15-13-9 0-15 5-15 13M50 67c-9 0-15-5-15-13 9 0 15 5 15 13M50 67c9 0 15-5 15-13-9 0-15 5-15 13M24 24l52 52"/>',
  list: '<path d="M32 24h36v52H32zM40 38h20M40 50h20M40 62h12"/>',
  early: '<circle cx="50" cy="50" r="26"/><path d="M50 34v17l11 7"/>',
};
const icons = (list) => `<ul class="icons">${list.map(([i, t]) => `<li data-reveal><span class="icons__i"><svg viewBox="0 0 100 100" aria-hidden="true">${ICONS[i]}</svg></span><b>${t}</b></li>`).join('')}</ul>`;
const DIET = [['veg', 'Vegetarian'], ['vegan', 'Vegan'], ['gf', 'Gluten-free'], ['list', 'Allergens listed'], ['early', 'Tell us early']];

const photoHero = (title, body, buttons, image) => `<section class="phero">${ph(image, 'phero__ph')}<div class="wrap phero__text"><h1>${title}</h1><p>${body}</p>${buttons || ''}</div></section>`;
const splitHero = (title, body, buttons, image) => split('mid', { title, tag: 'h1', body: `<p>${body}</p>`, buttons: buttons || '', image });
const band = (tone, title, body, buttons = '') => sec(tone, `<div class="head" data-reveal><h2>${title}</h2><p>${body}</p>${buttons}</div>`);

/* ---------------- header + footer ---------------- */
const NAV = [
  { key: 'catering', label: 'Catering', href: 'catering.html', drop: [
    ['office-catering.html', 'Office &amp; Meeting Catering', 'Sharing platters and hot dishes for the team.'],
    ['events.html', 'Events &amp; Celebrations', 'Canapés or sharing tables.'],
    ['private.html', 'Private &amp; family catering', `Birthdays at home. ${C('offered? Delete if not')}`],
    ['enquiry.html', 'Catering enquiry', 'Tell us about your event.'],
  ] },
  { key: 'about', label: 'About', href: 'about.html', drop: [
    ['about.html', 'Our story', 'Family-run, by the river.'],
    ['responsible.html', 'Responsible business', 'What we can show you.'],
  ] },
  { key: 'menus', label: 'Menus', href: 'menus.html' },
  { key: 'resources', label: 'Resources', href: 'resources.html', drop: [
    ['pricing.html', 'Prices &amp; how to order', 'Prices, plainly.'],
    ['allergens.html', 'Dietary &amp; allergens', 'Everyone eats.'],
    ['faq.html', 'FAQs', 'Getting started, booking, service, food.'],
    ['choosing-a-caterer.html', 'Choosing a caterer', 'Seven things worth asking.'],
    ['journal.html', 'Journal', 'Short guides for whoever is booking the food.'],
  ] },
  { key: 'enquiry', label: 'Contact', href: 'enquiry.html' },
];
const WORDMARK = '<a class="mark" href="index.html" aria-label="The Reach Catering Co., home"><span class="mark__t">the</span><span class="mark__r">REACH</span><span class="mark__c">catering co.</span></a>';

const header = (active, home) => `<header class="hdr${home ? ' hdr--home' : ''}"><div class="wrap hdr__in">
  ${home ? '' : WORDMARK}
  <div class="hdr__right">
    <a class="hdr__cta" href="enquiry.html">Ask about catering</a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
    <nav class="nav" id="nav" aria-label="Main"><ul>${NAV.map((n) => `<li class="nav__i${n.drop ? ' has-drop' : ''}"><a class="nav__a" href="${n.href}"${n.key === active ? ' aria-current="true"' : ''}>${n.label}</a>${n.drop ? `<button class="nav__t" type="button" aria-expanded="false" aria-label="${n.label} menu"></button><div class="drop"><ul>${n.drop.map(([h, t, d]) => `<li><a href="${h}">${ph(t, 'drop__ph')}<span><b>${t}</b><small>${d}</small></span></a></li>`).join('')}</ul></div>` : ''}</li>`).join('')}</ul></nav>
  </div>
</div></header>`;

const subnav = (title, links) => `<div class="sub"><div class="wrap sub__in"><p>${title}</p><nav aria-label="${title}">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="b b--sm" href="enquiry.html">Enquire</a></nav></div></div>`;

const arrow = (h, t) => `<li><a class="arrow" href="${h}">${t}</a></li>`;
const footer = `<footer class="ftr"><div class="wrap">
  <div class="ftr__top">
    <div>${WORDMARK}<p class="ftr__tag">A family-run kitchen at The Reach Riverside</p></div>
    <div><h3>Address</h3><address>Goldhurst House<br>Parr's Way<br>London W6 9AN</address><p><a href="${TEL}">${PHONE}</a></p><p>${C('one catering email')}</p></div>
    <div><h3>Hours</h3><p>${C('hours')}</p></div>
  </div>
  <div class="ftr__mid">
    <div><h3>About</h3><ul>${arrow('about.html', 'Our story')}${arrow('responsible.html', 'Responsible business')}${arrow('enquiry.html', 'Talk to the kitchen')}</ul></div>
    <div><h3>Catering</h3><ul class="ftr__two">${arrow('office-catering.html', 'Office &amp; Meeting')}${arrow('events.html', 'Events &amp; Celebrations')}${arrow('private.html', 'Private &amp; family')}${arrow('menus.html', 'See the menus')}${arrow('pricing.html', 'Prices, plainly')}${arrow('faq.html', 'FAQs')}</ul></div>
    <span class="ftr__r" aria-hidden="true">R</span>
  </div>
  <ul class="ftr__legal">
    <li><a href="${SITE}accessibility-statement">Accessibility</a></li>
    <li><a href="${SITE}privacy-policy">Privacy Policy</a></li>
    <li><a href="${SITE}terms-conditions">Terms</a></li>
    <li><span>Cookies ${C('page')}</span></li>
  </ul>
  <p class="ftr__c">© 2026 The Reach Catering Co.</p>
</div></footer>`;

/* ---------------- document ---------------- */
// Wrap every placeholder that sits in page text (never inside tags, <head> or <script>) in a visible mark.
const mark = (html) => html.split(/(<script[\s\S]*?<\/script>|<[^>]+>)/).map((part, i) =>
  i % 2 ? part : part.replace(/(£\s?)?\[(?:CONFIRM[^\]]*| |first name|name|name, role\/occasion|role\/occasion|name to confirm|menus page)\]/g, '<mark class="tbc">$&</mark>')).join('');
const plain = (s) => s.replace(/"/g, '&quot;');
// PREVIEW=1 builds the client-facing version: internal drafting notes become short "To confirm" labels.
// A normal build keeps the notes exactly as the copy draft has them.
const PREVIEW = process.env.PREVIEW === '1';
const TIDY = {
  'all dishes, prices, which travel well': 'dishes and prices',
  'catering produced in the restaurant kitchen or a separate unit': 'which kitchen cooks the catering',
  "e.g. one working day": 'quote time',
  "e.g. within one working day": 'reply time',
  "e.g. we don't currently cater weddings / over N guests": 'events we don\'t take',
  'each against real kitchen practice': 'our kitchen practice',
  'each item included': "what's included",
  'each with proof': 'supporting documents',
  'honest next steps. Start with one real, small, named action': 'our next step',
  'living wage, training, anything evidenced': 'pay and training',
  'named suppliers or regions, only if real': 'suppliers or regions',
  'offered? Delete if not': 'availability',
  'offered? If not, delete this block': 'availability',
  'offered?': 'availability',
  'regular programme offered?': 'regular orders',
  'only keep if true and no delivery partners are used': 'delivery arrangements',
  'owner / hosts / head chef / catering lead, with consent': 'names and roles',
  're-check number before publishing': 'latest figure',
  're-check': 'latest figure',
  "the real moment, in the family's words. e.g. the first office that asked, the first birthday, the first order that left the building. One true scene": "our story, in the family's words",
  'with kitchen and environmental health officer wording before publishing': 'final wording',
  'portions with the chef': 'portion guidance',
  'with kitchen': 'kitchen guidance',
  'write after pricing is confirmed': 'worked example',
  'what actually happens': 'waste and packaging',
  'to be written': 'coming soon',
  'deposit?': 'deposit',
  'setup / serveware included?': 'setup and serveware',
  'bread included? price': 'bread and price',
  'bread included': 'bread',
};
const tidy = (html) => html
  .replace(/\[CONFIRM: ([^\]]*)\]/g, (_, n) => `[To confirm: ${TIDY[n] || n}]`)
  .replace(/\[ \]/g, '[To confirm]')
  .replace(/\[name to confirm\]/g, '[To confirm: name]')
  .replace(/\[name\]/g, '[Guest name]')
  .replace(/\[role\/occasion\]/g, '[Role or occasion]');

function page(file, { title, desc, active = '', body, home = false, module = false }) {
  const url = SITE + (home ? '' : file);
  const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  ${desc ? `<meta name="description" content="${plain(desc)}">` : ''}
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#C8102E">
  <link rel="icon" href="favicon.png" type="image/png" sizes="256x256">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${NAME}">
  <meta property="og:title" content="${plain(title)}">
  <meta property="og:url" content="${url}">
  <meta property="og:locale" content="en_GB">
  ${home ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CateringBusiness', name: NAME, url: SITE, telephone: '+442081677999', address: { '@type': 'PostalAddress', streetAddress: "Goldhurst House, Parr's Way", addressLocality: 'London', postalCode: 'W6 9AN', addressCountry: 'GB' }, servesCuisine: 'Mediterranean' })}</script>` : ''}
  <link rel="preconnect" href="https://use.typekit.net" crossorigin>
  <link rel="preconnect" href="https://p.typekit.net" crossorigin>
  <!-- Adobe Fonts kit nyc5qch: Sets Grotesk M. Allowed domains are managed at fonts.adobe.com > Web Projects -->
  <link rel="stylesheet" href="https://use.typekit.net/nyc5qch.css">
  <link rel="stylesheet" href="css/site.css?v=${V}">
  <script>document.documentElement.classList.add('js');</script>
<script id="wix-site-script" src="https://manage.wix.com/_api/headless-business-setup/v1/headless-business/site-script.js" data-client-id="c28402c7-a0e5-4d0b-9ce9-03b6578555e1" async></script></head>
<body${home ? ' class="page-home"' : ''}>
  <a class="skip" href="#main">Skip to content</a>
  ${header(active, home)}
  <main id="main">
${body}
  </main>
  ${footer}
  <script src="js/site.js?v=${V}"></script>${module ? '\n  <script type="module" src="js/forms.js?v=' + V + '"></script>' : ''}
</body>
</html>
`;
  const out = mark(html);
  writeFileSync(new URL(file, OUT), PREVIEW ? tidy(out).replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <meta name="robots" content="noindex">') : out);
}

/* ================= HOME ================= */
// The hero is kept from the previous home page (only its enquiry link points at the new page).
const HERO = readFileSync(new URL('./hero.html', import.meta.url), 'utf8').trim();

page('index.html', {
  home: true,
  title: 'Catering from a Fulham Reach Restaurant | The Reach Catering Co.',
  desc: `Mediterranean sharing plates for offices, launches and celebrations, from the family-run kitchen at The Reach Riverside. Ask for a plain price. ${C('areas covered')}`,
  body: [
    HERO,
    sec('tint', `<div class="head head--big" data-reveal><h2>Christmas catering dates are open.</h2><p>Ask early, ${C('last order date')}.</p>${btn('Plan Christmas', 'enquiry.html')}</div>`, 'notice'),
    split('mid', { title: 'Same kitchen. Your venue.', body: '<p class="lead">If you\'ve liked the food and wished it would simply turn up, it can. The Reach Catering Co. brings the family-run kitchen at The Reach Riverside to your office, your launch or your long table.</p>', buttons: `<div class="actions actions--stack">${btn('Ask about catering', 'enquiry.html')}${btn('See what we cook', 'menus.html', 'line')}</div>`, image: 'Video or photo: plates going into the middle of the table', flip: false }).replace('class="split"', 'class="split split--wide"'),
    sec('tint', `${head('What we cook for', 'Plates for the middle of the table. Wherever the table is.')}${cards([
      { image: 'Office lunch: sharing platters on a meeting table', title: 'Office lunches and meetings', sub: 'Sharing platters and hot dishes for the team', body: `Delivered ${C('delivery area / lead time')}. Dips, grilled meats, salads, bread, and a vegetarian main that isn't an afterthought.`, buttons: btn('See office catering', 'office-catering.html') + btn('Ask about catering', 'enquiry.html', 'line') },
      { image: 'Launch evening: canapés being passed', title: 'Launches and celebrations', sub: 'Canapés or sharing tables', body: `For ${C('guest range')}, with or without our staff.`, buttons: btn('See event catering', 'events.html') + btn('Plan your event', 'enquiry.html', 'line') },
      { image: 'Long table at home with shared plates', title: 'Family parties and long tables at home', sub: 'Plates for the middle of the table', body: `${C('offered? If not, delete this block')} Birthdays to anniversaries.`, buttons: btn('Ask about private catering', 'private.html') },
      { image: 'The Reach Riverside, tables by the river', title: 'The restaurant behind the catering', sub: 'The Riverside Lunch, two courses £23.50', body: "The Reach Riverside, Goldhurst House, Parr's Way, W6 9AN. Mediterranean sharing plates and cocktails by the river, family-run. Come for lunch first if you'd like to taste before you book.", buttons: btn('Our story', 'about.html') + btn(`Call ${PHONE}`, TEL, 'line') },
    ])}`),
    panel('Plates for the middle of the table', "Sharing is how we cook at the restaurant, so it's how we cater. Plates go in the middle, people help themselves, nobody queues for a tray. Tell us how hungry the room is and we'll build the amount with you, so you don't over-order or run short.", actions(btn('Ask about catering', 'enquiry.html'), btn('See the menus', 'menus.html', 'line')), 'A single plate, shot from above'),
    sec('white', `${head('Everyone eats', "Vegetarian, vegan and gluten-free plates are planned into every menu and labelled. Allergens are listed for each dish. We can't promise any dish is free of every trace, and we'll tell you why when you ask.", 'Dietary and allergens')}<div class="head__btn">${btn('Dietary and allergens', 'allergens.html')}</div>${icons(DIET)}`),
    sec('white', `${head('Three dishes people ask for by name')}<ul class="dishes">${[['Lamb chops', C('catering format and price')], ['The dips trio', C('bread included? price')], ["Goat's cheese salad", C('price')]].map(([t, p]) => `<li data-reveal>${ph(t, 'dishes__ph')}<h3>${t}</h3><p>${p}</p></li>`).join('')}</ul>`, 's--tight'),
    quotes(),
    split('tint', { eyebrow: 'The sums, upfront', title: 'Run by a family, answered by a person', body: `<p>You'll deal with ${C('named catering lead')} from first message to last plate. Not a call centre, not a form that vanishes. We reply ${C('response time')}.</p>`, extra: `<dl class="stats"><div><dt>From £${C('price')}</dt><dd>a head for ${C('office lunch format')}</dd></div><div><dt>${C('min')} to ${C('max')}</dt><dd>guests</dd></div><div><dt>${C('e.g. one working day')}</dt><dd>for a plain written quote</dd></div></dl><p>Ask us by phone: <a href="${TEL}">${PHONE}</a> ${C('catering line / hours')}</p>`, image: 'The named catering lead in the kitchen' }),
    split('mid', { eyebrow: 'Family-run, by the river', title: 'What we promise', list: ["<b>The food you'd get at the restaurant,</b> packed to arrive well.", '<b>A price</b> you can read.', '<b>A person</b> who answers.', '<b>A straight word</b> when something can\'t be done.'], buttons: actions(btn('Ask about catering', 'enquiry.html')), image: 'The family at The Reach Riverside' }),
    closing('Tell us the date, the headcount and the mood.', "We'll tell you what we can do, and what it costs, plainly.", btn('Ask about catering', 'enquiry.html'), ['Dips and bread', 'From the grill', 'A table mid-meal'], 'tint'),
  ].join('\n'),
});

/* ================= CATERING HUB ================= */
page('catering.html', {
  active: 'catering',
  title: 'Corporate &amp; Event Catering, West London | The Reach Catering Co.',
  body: [
    photoHero('Catering for the people you look after', 'From a Thursday team lunch to a launch evening, the same kitchen cooks it. Pick the one that sounds like your week.', btn('Ask about catering', 'enquiry.html'), 'Wide shot: a full sharing spread'),
    sec('tint', `${head('What we cook for', "Each page tells you what's included, what it costs and how to book. If your plan doesn't fit any of them, ask us anyway.")}${cards([{ wide: true, image: 'Office lunch laid out', title: 'Office &amp; Meeting Catering', body: 'Sharing platters and hot dishes for meetings, training days and team lunches.', buttons: btn('See office catering', 'office-catering.html') }], 1)}${cards([
      { image: 'Canapés at a launch', title: 'Events &amp; Celebrations', body: 'Canapés for standing evenings. Sharing tables for sit-down ones.', buttons: btn('See event catering', 'events.html') },
      { image: 'Birthday table at home', title: 'Private &amp; family catering', body: `Birthdays at home, and no washing up. ${C('offered? Delete if not')}`, buttons: btn('Ask about private catering', 'private.html') },
    ])}`),
    split('mid', { eyebrow: 'The sums, upfront', title: 'Plates for the middle of the table', body: '<p>Sharing is how we cook at the restaurant, so it\'s how we cater.</p>', list: [`<b>From £${C('price')} a head</b> for ${C('office lunch format')}`, `<b>${C('min')} to ${C('max')}</b> guests`, `<b>A plain written quote</b> within ${C('e.g. one working day')}`, `<b>Ask us by phone:</b> ${PHONE} ${C('catering line / hours')}`], image: 'Hands reaching into shared plates' }),
    sec('tint', `${head('Not sure where to start?')}${boxes([
      ['Feeding a meeting or the whole office?', '<a href="office-catering.html">Office &amp; Meeting Catering.</a>'],
      ['Hosting guests, launching something, marking an occasion?', '<a href="events.html">Events &amp; Celebrations.</a>'],
      ['Planning a party at home?', `<a href="private.html">Private catering</a> ${C('offered?')}.`],
      ['Want a regular order?', `Tell us how often and we'll quote it ${C('regular programme offered?')}.`],
    ])}`),
    sec('white', `${head('Everyone eats', 'Vegetarian, vegan and gluten-free plates are planned into every menu and labelled.')}<div class="head__btn">${btn('Dietary and allergens', 'allergens.html')}</div>${icons(DIET)}`),
    quotes(),
    closing('Tell us what you\'re feeding and when.', "We'll quote plainly.", btn('Ask about catering', 'enquiry.html'), ['Platters ready to leave', 'A meeting lunch', 'A reception table']),
  ].join('\n'),
});

/* ================= OFFICE ================= */
page('office-catering.html', {
  active: 'catering',
  title: 'Office Lunch &amp; Meeting Catering, Hammersmith &amp; Fulham | The Reach',
  desc: `Sharing platters and hot dishes for meetings and team lunches, from £${C('price')} a head. Family-run kitchen, plain quotes. ${C('delivery area')}`,
  body: [
    subnav('Office &amp; Meeting Catering', [['#table', "What's on the table"], ['#how', 'How it works'], ['#faq', 'FAQ']]),
    photoHero('Lunch for the team, from a kitchen you can name', `Sharing platters and hot dishes for meetings, training days and team lunches, delivered ${C('area')} by ${C('how')}.`, btn('Ask for a quote', 'enquiry.html'), 'Team lunch on a meeting table'),
    split('mid', { id: 'table', title: "What's on the table", body: `<p>Dips and bread, grilled meats, salads, a vegetarian main, something sweet. Platters are sized by headcount, and we'll tell you if you're ordering too much. Menus are on the <a href="menus.html">menus page</a>.</p>`, list: ['<b>Good for:</b> board lunches, client meetings, training days, Friday team lunches, away-days in the office.', `<b>Group size:</b> ${C('min')} to ${C('max')}.`, `<b>Price:</b> from £${C('price')} per head + VAT.`], buttons: actions(btn('See the menus', 'menus.html')), image: 'Platters from above' }),
    sec('mid', `${head('How it works', '', 'Four steps')}${steps([
      ['Tell us', 'The date, headcount, address and anything dietary.'],
      ['We quote', `Plainly, within ${C('time')}. Price per head, delivery, anything extra, all listed.`],
      ['You confirm', `Change numbers up to ${C('cut-off')} before.`],
      ['We deliver', `At ${C('window')}, labelled and ready to put in the middle of the table. ${C('setup / serveware included?')}`],
    ])}<div class="head__btn">${btn('Ask for a quote', 'enquiry.html')}</div>`, '', 'how'),
    panel('An honest limit', `We're a restaurant kitchen, not a sandwich factory. ${C('minimum lead time, max orders per day')}. If we can't do it well, we'll say so and point you elsewhere.`, actions(btn('Ask about catering', 'enquiry.html')), 'The kitchen pass'),
    split('tint', { title: 'Prefer to come to us?', body: `<p>The Riverside Lunch, Mon to Fri 12 to 3pm: two courses £23.50, three courses £28.40, drinks not included. Groups and corporate bookings by phone on ${PHONE}, so numbers can be confirmed.</p>`, buttons: actions(btn('Book lunch at the restaurant', TEL), btn('Dietary and allergens', 'allergens.html', 'line')), image: 'Lunch by the river', flip: true }),
    sec('white', `${head('Everyone eats', 'Vegetarian, vegan and gluten-free plates are labelled on every order. See the full allergen information.')}<div class="head__btn">${btn('See allergen information', 'allergens.html')}</div>${icons(DIET)}`),
    sec('mid', `${head('Questions about office catering', '', 'FAQ')}${acc([
      ["What's the minimum order?", C('minimum order')],
      ['How much notice do you need?', C('notice period')],
      ['Do you deliver to us?', `${C('postcodes')}. Outside that, ask.`],
      ['Can we change numbers?', `Yes, up to ${C('cut-off')} before.`],
      ['Do you supply plates and cutlery?', C('plates and cutlery')],
      ['Can we taste first?', `${C('tasting policy')} Otherwise, lunch at the restaurant is the quickest way to try us.`],
    ])}`, '', 'faq'),
    quotes(),
    closing("Tell us what you're feeding and when.", "We'll quote plainly.", btn('Ask about catering', 'enquiry.html'), ['Dips and bread', 'Grilled meats', 'Salads']),
  ].join('\n'),
});

/* ================= EVENTS ================= */
page('events.html', {
  active: 'catering',
  title: 'Event &amp; Canapé Catering, West London | The Reach Catering Co.',
  desc: `Canapés and sharing tables for launches, receptions and celebrations, ${C('guest range')} guests. Staffed or drop-off. Plain quotes.`,
  body: [
    subnav('Events &amp; Celebrations', [['#served', "How it's served"], ['#help', 'Service levels'], ['#price', 'Price'], ['#faq', 'FAQ']]),
    photoHero('Launches, receptions and long tables', 'Canapés for standing evenings. Sharing tables for sit-down ones. Cooked by the family kitchen at The Reach Riverside.', btn('Plan your event', 'enquiry.html'), 'Evening reception'),
    sec('tint', `${head("Choose how it's served")}${cards([
      { image: 'Canapés on a tray', title: 'Canapés', body: `For standing receptions and launches. ${C('pieces per head guidance')}`, buttons: btn('Plan your event', 'enquiry.html') },
      { image: 'Sharing table, plates in the middle', title: 'Sharing tables', body: 'Plates in the middle, people serve themselves. Our house style.', buttons: btn('Plan your event', 'enquiry.html') },
      { image: 'Grazing platters', title: 'Grazing and platters', body: 'For informal evenings and open days.', buttons: btn('Plan your event', 'enquiry.html') },
    ], 3)}`, '', 'served'),
    split('mid', { id: 'help', title: 'Choose how much help you want', list: ['<b>Drop-off.</b> Food delivered, labelled, ready to serve. You handle the rest.', `<b>Part-staffed.</b> Setup and ${C('hours')} of service from our team.`, '<b>Fully staffed.</b> Our team serves, clears and leaves things as found.'], extra: `<p>${C('which levels offered')}</p>`, buttons: actions(btn('Plan your event', 'enquiry.html')), image: 'Our team serving at an event' }),
    split('tint', { title: 'Add the bar?', body: `<p>The restaurant's cocktails are what guests mention most, so ask about a cocktail station or a welcome drink. ${C('licence, bar service, pricing')}</p>`, buttons: actions(btn('Ask about catering', 'enquiry.html')), image: 'Cocktails by the river', flip: true }),
    band('mid', "What's included, and what it costs", `Food, delivery, setup, serveware, labelling, staff (by level), clearing. ${C('each item included')}<br>Packages from £${C('price')} per head + VAT, or a custom quote. We list what's in and what isn't.`, btn('See prices', 'pricing.html')).replace('<section', '<section id="price"'),
    sec('tint', `${head('Plan it in four lines')}${steps([['Date and venue', ''], ['Headcount', 'A range is fine.'], ['Mood', 'Standing, seated, relaxed.'], ['Dietary needs', 'As early as you have them.']], 4)}`),
    panel('An honest limit', C("e.g. we don't currently cater weddings / over N guests"), actions(btn('Ask about catering', 'enquiry.html')), 'A long table, set'),
    sec('mid', `${head('Event questions', '', 'FAQ')}${acc([
      ['How far ahead should we book?', C('booking lead time')],
      ['Can we change numbers?', C('changing numbers')],
      ['What happens if it rains on an outdoor event?', C('wet-weather plans')],
      ['How do you collect dietary needs?', C('dietary collection')],
      ['Are you licensed?', C('licence')],
      ['How many staff will we need?', C('staffing ratios')],
      ['What about deposits and cancellation?', C('deposits and cancellation')],
    ])}`, '', 'faq'),
    quotes(),
    closing("Planning something that isn't at the restaurant?", 'Start here.', btn('Enquire', 'enquiry.html'), ['A launch', 'A celebration', 'A long table']),
  ].join('\n'),
});

/* ================= PRIVATE ================= */
page('private.html', {
  active: 'catering',
  title: 'Private &amp; Family Catering | The Reach Catering Co.',
  body: [
    photoHero('Birthdays at home, and no washing up', `Plates for the middle of the table, delivered or staffed. Tell us how many, how hungry and what you like, and we'll build it with you. From £${C('price')} a head. ${C('min guests, areas')}`, btn('Ask about private catering', 'enquiry.html'), 'A birthday table at home'),
    split('mid', { title: 'Plates for the middle of the table', body: `<p>${C('offered? Delete if not')}</p><p>Sharing is how we cook at the restaurant, so it's how we cater. Plates go in the middle, people help themselves, nobody queues for a tray.</p>`, buttons: actions(btn('See the menus', 'menus.html')), image: 'Family sharing plates' }),
    closing('Tell us the date, the headcount and the mood.', "We'll tell you what we can do, and what it costs, plainly.", btn('Ask about catering', 'enquiry.html'), ['Dips and bread', 'From the grill', 'Something sweet']),
  ].join('\n'),
});

/* ================= ENQUIRY / CONTACT ================= */
const field = (name, label, attrs = '', cls = '') => `<label class="field ${cls}"><span>${label}</span><input name="${name}" ${attrs}></label>`;
page('enquiry.html', {
  active: 'enquiry', module: true,
  title: 'Catering Enquiry | The Reach Catering Co.',
  body: [
    splitHero('Tell us about your event', `We reply ${C('e.g. within one working day')} with a plain quote. Prefer to talk? Call <a href="${TEL}">${PHONE}</a> ${C('hours')}.`, '', 'Plates ready to leave the kitchen'),
    sec('white', `<ul class="strip"><li><b>From £${C('price')}</b><span>a head</span></li><li><b>${C('min')} to ${C('max')}</b><span>guests</span></li><li><b>4.7 on Google</b><span>from 98 guests ${C('re-check')}</span></li><li><b>${C('e.g. one working day')}</b><span>for a written quote</span></li></ul>`, 's--tight'),
    sec('mid', `<div class="formcard" data-reveal><h2>Catering enquiry</h2><p>Tell us the date, the headcount and the mood.</p>
<form id="contact-form" class="form" novalidate>
  <div class="form__grid">
    ${field('name', 'Name *', 'autocomplete="name" required maxlength="100"')}
    ${field('email', 'Email *', 'type="email" autocomplete="email" required maxlength="200"')}
    ${field('phone', 'Phone *', 'type="tel" autocomplete="tel" required maxlength="40"')}
    ${field('company', 'Company (optional)', 'autocomplete="organization" maxlength="120"')}
    ${field('date', 'Date', 'type="date"')}
    ${field('guests', 'Headcount (range fine)', 'maxlength="40"')}
    ${field('venue', 'Venue or postcode', 'maxlength="160"')}
    <label class="field"><span>Type</span><select name="event"><option value="">Choose one</option><option>Office lunch</option><option>Meeting</option><option>Launch</option><option>Celebration</option><option>Other</option></select></label>
    ${field('dietary', 'Dietary needs', 'maxlength="300"', 'field--wide')}
    ${field('budget', 'Budget range (optional)', 'maxlength="80"', 'field--wide')}
    <label class="field field--wide"><span>Anything else</span><textarea name="message" rows="4" maxlength="2000"></textarea></label>
  </div>
  <label class="check"><input type="checkbox" name="consent" required> <span>I agree The Reach Catering Co. can use these details to answer my enquiry. <a href="${SITE}privacy-policy">Privacy Policy</a></span></label>
  <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <button class="b" type="submit">Send enquiry</button>
  <p class="form__status" id="form-status" role="status" aria-live="polite"></p>
</form></div>`),
    sec('mid', `${head('Talk to the kitchen.', '', 'Contact')}<ul class="ways"><li data-reveal><h3>Phone</h3><p><a href="${TEL}">${PHONE}</a></p><p>${C('catering line / hours')}</p></li><li data-reveal><h3>Email</h3><p>${C('one catering email')}</p></li><li data-reveal><h3>Where we are</h3><p>Goldhurst House, Parr's Way, London W6 9AN</p><p><a class="arrow" href="https://www.google.com/maps/search/?api=1&query=Goldhurst+House+Parr%27s+Way+London+W6+9AN">Map</a></p></li><li data-reveal><h3>Hours</h3><p>${C('hours')}</p></li></ul>`),
    quotes(),
  ].join('\n'),
});

/* ================= PRICING + HOW TO ORDER ================= */
page('pricing.html', {
  active: 'resources',
  title: 'Catering Prices &amp; How to Order | The Reach Catering Co.',
  body: [
    splitHero('Prices, plainly', "You'll know the cost before you commit, and what it covers.", actions(btn('Ask about catering', 'enquiry.html')), 'A priced platter'),
    band('tint', 'How we price', "Per head, because that's how you budget. Five things move the price: headcount, menu, how it's served, how much staff help you want, and where it's going."),
    sec('tint', `${head('Starting points', `${C('all prices')} All + VAT.`)}<div class="table" data-reveal><table><thead><tr><th>You're feeding</th><th>What it looks like</th><th>From</th></tr></thead><tbody>
<tr><td>A team meeting</td><td>Sharing platters, ${C('headcount')} people</td><td>£[ ] per head</td></tr>
<tr><td>A team lunch</td><td>Hot dish, salads, dips and bread</td><td>£[ ] per head</td></tr>
<tr><td>A reception</td><td>${C('pieces')} canapés, drop-off</td><td>£[ ] per head</td></tr>
<tr><td>A sit-down sharing table</td><td>Plates in the middle, part-staffed</td><td>£[ ] per head</td></tr></tbody></table></div>`, 's--flush'),
    split('mid', { title: "What's included, and what isn't", list: [`<b>What's included:</b> ${C('list')}.`, `<b>What isn't:</b> ${C('list')}.`], body: "<p>If something might add cost (extra hours, awkward access, late changes), we tell you before you book.</p>", image: 'Packed order, labelled' }),
    split('tint', { title: 'Order direct', body: `<p>You're talking to the kitchen, not a platform taking a cut. ${C('only keep if true and no delivery partners are used')}</p><h3>Worked example</h3><p>Lunch for 25, delivered to W6: £[ ] a head, £[ ] delivery, £[ ] total + VAT. ${C('write after pricing is confirmed')}</p>`, image: 'Delivery leaving the restaurant', flip: true }),
    sec('mid', `${head('How to book')}${steps([['Enquire', 'Form or phone.'], ['Receive your quote', ''], ['Confirm', C('deposit?')], ['We confirm in writing', 'We confirm the details in writing the week before.'], ['We deliver or serve', '']], 2)}<div class="head__btn">${btn('Ask about catering', 'enquiry.html')}</div>`, '', 'book'),
    sec('tint', boxes([['Changes and cancellations', `${C('terms')}, written in one paragraph, no small print.`], ['Payment', C('invoice / card / bank transfer')]])),
    panel('Tell us the date, the headcount and the mood.', "We'll tell you what we can do, and what it costs, plainly.", actions(btn('Ask about catering', 'enquiry.html'), btn(`Call ${PHONE}`, TEL, 'line')), 'A single plate, shot from above'),
  ].join('\n'),
});

/* ================= ABOUT ================= */
page('about.html', {
  active: 'about',
  title: 'About The Reach Catering Co. | Family-Run, Fulham Reach',
  body: [
    photoHero('Family-run, by the river', `The Reach Riverside opened ${C('year')} as a family restaurant at Fulham Reach: Mediterranean sharing plates and cocktails, with the river outside the window.`, '', 'The restaurant and the river'),
    band('mid', 'A catering arm around the same kitchen', 'People started asking whether the food could come to them. So we built a catering arm around the same kitchen.'),
    sec('tint', cards([{ wide: true, image: 'The first order that left the building', title: 'Why catering', body: C("the real moment, in the family's words. e.g. the first office that asked, the first birthday, the first order that left the building. One true scene"), buttons: btn('Ask about catering', 'enquiry.html') }], 1)),
    sec('white', `${head('What we promise')}${steps([['The same food', "The food you'd get at the restaurant, packed to arrive well."], ['A price', 'A price you can read.'], ['A person', 'A person who answers.'], ['A straight word', "A straight word when something can't be done."]])}`),
    sec('tint', `${head('The people', C('owner / hosts / head chef / catering lead, with consent'))}<ul class="team">${['Owner', 'Host', 'Head chef', 'Catering lead'].map((r) => `<li data-reveal>${ph('Portrait: ' + r.toLowerCase(), 'team__ph')}<h3>${C('name')}</h3><p class="card__sub">${r}</p><p>${C('one line')}</p></li>`).join('')}</ul>`),
    split('mid', { title: 'Where we cook', body: `<p>The kitchen at Goldhurst House, Parr's Way, W6 9AN. ${C('catering produced in the restaurant kitchen or a separate unit')}</p><p>4.7 on Google from 98 guests, ${C('re-check')}, with "family run" among the things they mention most.</p>`, image: 'The kitchen at Goldhurst House' }),
    quotes(),
    closing('Come for lunch, then ask us about your event.', 'The Riverside Lunch, Mon to Fri, 12 to 3pm: two courses £23.50.', actions(btn('Book lunch', TEL), btn('Ask about catering', 'enquiry.html', 'line')), ['Lunch by the river', 'The dining room', 'The family']),
  ].join('\n'),
});

/* ================= FAQ ================= */
const group = (tone, title, qa) => sec(tone, `${head(title)}${acc(qa)}`, 's--tight');
page('faq.html', {
  active: 'resources',
  title: 'Catering FAQs | The Reach Catering Co.',
  body: [
    splitHero('Catering FAQs', 'Getting started, booking and changes, service, food and diets.', '', 'A table of shared plates'),
    group('tint', 'Getting started', [
      ['Who are you?', 'The catering arm of The Reach Riverside, a family-run Mediterranean sharing restaurant and cocktail bar at Fulham Reach.'],
      ['What do you cook?', 'Mediterranean-inspired sharing plates: dips, grilled meats, salads, vegetarian mains, desserts. Full menus on the <a href="menus.html">menus page</a>.'],
      ['Where do you cover?', `${C('postcodes / radius')}. Just outside? Ask.`],
      ['How many people can you feed?', `${C('min')} to ${C('max')}.`],
      ['Can we taste before booking?', `${C('tasting policy')}. Lunch at the restaurant (two courses £23.50) is the simplest way.`],
    ]),
    group('tint', 'Booking and changes', [
      ['How much notice do you need?', C('notice period')], ['How fast will you reply?', C('response time')], ['Can we change numbers?', C('cut-off')],
      ['What if we cancel?', C('terms')], ['How do we pay?', C('payment methods')], ['Is VAT included?', 'Prices are quoted + VAT.'],
    ]),
    group('tint', 'Service', [
      ['Do you provide staff?', `Yes at part or full service ${C('service levels')}.`], ['Plates, cutlery, serveware?', C('serveware')], ['Can you provide drinks or a bar?', C('licence and offer')],
      ['What if something goes wrong?', `Call ${PHONE} ${C('event-day number')}. We'll fix it or tell you what we can do.`],
    ]),
    group('tint', 'Food and diets', [
      ['Vegetarian, vegan, gluten-free?', 'Yes, planned into every menu and labelled.'], ['Halal / kosher?', C('sourcing and certification')],
      ['Can you guarantee allergen-free?', 'No. See the <a href="allergens.html">allergens page</a>.'],
    ]),
    panel('Talk to the kitchen.', 'Tell us the date, the headcount and the mood.', actions(btn('Ask about catering', 'enquiry.html'), btn(`Call ${PHONE}`, TEL, 'line')), 'A single plate, shot from above'),
  ].join('\n'),
});

/* ================= ALLERGENS ================= */
const ALL = ['Celery', 'Cereals containing gluten', 'Crustaceans', 'Eggs', 'Fish', 'Lupin', 'Milk', 'Molluscs', 'Mustard', 'Peanuts', 'Sesame', 'Soybeans', 'Sulphur dioxide and sulphites', 'Tree nuts'];
page('allergens.html', {
  active: 'resources',
  title: 'Allergens &amp; Dietary Requirements | The Reach Catering Co.',
  body: [
    splitHero("Everyone eats. Here's how we plan for it.", 'Vegetarian, vegan and gluten-free plates sit in every menu, labelled. We list the 14 major allergens against each dish.', actions(btn('Tell us your needs', 'enquiry.html')), 'Labelled dishes'),
    band('tint', 'The straight bit', `Our kitchen handles every major allergen. We take care, and we can't promise any dish is free of every trace. If someone in your group has a serious allergy, tell us when you enquire and we'll talk it through before you book. ${C('with kitchen and environmental health officer wording before publishing')}`),
    sec('mid', `${head('How we handle it', C('each against real kitchen practice'))}${steps([['Ingredient records', ''], ['Labelling at service', ''], ['Staff briefing', ''], ['Separate preparation where we can', ''], ['Allergen sheet', 'Dish-by-dish allergen sheet with your quote.']])}`),
    sec('tint', `${head('The 14 allergens', '', 'UK law')}<ul class="allergens">${ALL.map((a) => `<li data-reveal>${a}</li>`).join('')}</ul>`),
    sec('white', `${head('Tell us early', 'The earlier we know, the better the plate. Numbers of vegetarian, vegan, gluten-free and other needs are enough to start.')}<div class="head__btn">${btn('Ask about catering', 'enquiry.html')}</div>${icons(DIET)}`),
  ].join('\n'),
});

/* ================= MENUS ================= */
const tiles = [['Dips and bread', `The dips trio ${C('bread included')}`], ['From the grill', `Lamb chops ${C('catering format')}, ${C('chicken / fish option')}`], ['Salads and vegetables', `Goat's cheese salad ${C('price')}, ${C('dish')}`], ['Vegetarian and vegan mains', C('dishes')], ['Sweet', C('dishes')]];
page('menus.html', {
  active: 'menus',
  title: 'Catering Menus &amp; Packages | The Reach Catering Co.',
  body: [
    photoHero('What we cook', 'Mediterranean-inspired sharing plates, built to travel. Every dish is named, priced and labelled.', btn('Ask about catering', 'enquiry.html'), 'The full menu on one table'),
    sec('mid', `${head('Menu sections', C('all dishes, prices, which travel well'))}<ul class="tiles">${tiles.map(([t, p]) => `<li data-reveal>${ph(t, 'tiles__ph')}<h3>${t}</h3><p>${p}</p></li>`).join('')}</ul>`),
    split('tint', { eyebrow: 'On the menu', title: 'Grilled octopus, chorizo, garlic sauce', body: `<p>£[ ] per head. ${C('catering price')} ${C('dietary tags')}</p>`, buttons: actions(btn('Ask about catering', 'enquiry.html')), image: 'Grilled octopus, chorizo, garlic sauce' }),
    sec('tint', `${head('Packages', 'Every package is a starting point. Tell us what to change.')}${cards([
      { image: 'The Working Lunch', title: 'The Working Lunch', sub: `From £[ ] per head ${C('name')}`, body: `For meetings and team lunches. Sharing platters, a hot main, dips, bread, salad, something sweet. ${C('contents, min, lead time')}`, buttons: btn('Ask about catering', 'enquiry.html?type=Office+lunch') },
      { image: 'The Long Table', title: 'The Long Table', sub: `From £[ ] per head ${C('name')}`, body: 'Five or six plates in the middle, a vegetarian centrepiece, dessert. For sit-down gatherings and part-staffed events.', buttons: btn('Ask about catering', 'enquiry.html?type=Celebration') },
      { image: 'The Reception', title: 'The Reception', sub: `From £[ ] per head ${C('name')}`, body: `${C('number')} canapés per head, ${C('drinks option')}, staff included.`, buttons: btn('Ask about catering', 'enquiry.html?type=Launch') },
    ], 3)}`, 's--flush'),
    panel('Seasonal menus', `${C('seasonal plans; Christmas details')}`, actions(btn('Plan Christmas', 'enquiry.html'), btn('Dietary and allergens', 'allergens.html', 'line')), 'A seasonal plate'),
  ].join('\n'),
});

/* ================= RESPONSIBLE ================= */
page('responsible.html', {
  active: 'about',
  title: 'Sourcing &amp; Responsible Business | The Reach Catering Co.',
  body: [
    photoHero("What we can show you, and what we're still working on", "We'd rather list three real things than thirty promises.", '', 'Produce arriving at the kitchen'),
    sec('mid', `${head('In place today', C('each with proof'))}${steps([['Food hygiene rating', C('FSA rating and date')], ['Sourcing', C('named suppliers or regions, only if real')], ['Waste and packaging', C('what actually happens')], ['Our people', C('living wage, training, anything evidenced')]])}`),
    band('tint', 'Working on', C('honest next steps. Start with one real, small, named action')),
    panel('Need documents for procurement?', `Ask and we'll send what we have: hygiene certificate, allergen policy, insurance ${C('available documents')}.`, actions(btn('Talk to the kitchen', 'enquiry.html')), 'The kitchen, tidy and ready'),
  ].join('\n'),
});

/* ================= RESOURCES ================= */
page('resources.html', {
  active: 'resources',
  title: 'Catering Guides | The Reach Catering Co.',
  body: [
    photoHero('Helpful, not salesy', 'Short guides for whoever is booking the food.', '', 'Someone planning a lunch order'),
    sec('tint', `${cards([
      { image: 'An order being packed', title: 'How to order', body: 'Enquire, receive your quote, confirm.', buttons: btn('How to order', 'pricing.html#book') },
      { image: 'A caterer answering questions', title: 'Choosing a caterer', body: 'Seven things worth asking.', buttons: btn('Read the guide', 'choosing-a-caterer.html') },
      { image: 'Labelled dishes', title: 'Dietary and allergens', body: 'How we plan for it.', buttons: btn('See allergen information', 'allergens.html') },
    ], 3)}${cards([
      { wide: true, image: 'A question over lunch', title: 'FAQs', body: 'Getting started, booking and changes, service, food and diets.', buttons: btn('Read the FAQs', 'faq.html') },
      { wide: true, image: 'Behind the pass', title: 'Journal', body: 'Ordering lunch, portions, receptions and Christmas.', buttons: btn('Read the journal', 'journal.html') },
    ], 1)}`),
    closing('Tell us the date, the headcount and the mood.', "We'll tell you what we can do, and what it costs, plainly.", btn('Ask about catering', 'enquiry.html'), ['Dips and bread', 'From the grill', 'Salads']),
  ].join('\n'),
});

page('choosing-a-caterer.html', {
  active: 'resources',
  title: 'Choosing a Caterer | The Reach Catering Co.',
  body: [
    splitHero('Choosing a caterer: seven things worth asking', "We try to answer all seven on our own pages. If we can't answer one, we'll say so.", '', 'Two people talking over plates'),
    sec('tint', steps([
      ['Who will I speak to?', 'A named person, every time.'], ['What does the price include?', 'Ask for it listed: food, delivery, setup, staff, serveware, VAT.'],
      ['Where is the food cooked, and when?', 'Then ask about the kitchen.'], ['How do you handle allergies?', 'If the answer is "we can guarantee", be careful. Nobody honestly can.'],
      ['What happens if numbers change?', 'Get the cut-off in writing.'], ['What happens if something goes wrong?', 'Ask for an event-day number.'], ['Can I taste first?', 'A good caterer will find a way.'],
    ])),
    panel('Talk to the kitchen.', 'Tell us the date, the headcount and the mood.', actions(btn('Ask about catering', 'enquiry.html')), 'A single plate, shot from above'),
  ].join('\n'),
});

/* ================= JOURNAL ================= */
const posts = [
  ['How much food for 20? 40? 80?', `Portion guidance for sharing plates, so nobody goes hungry or throws it away. ${C('portions with the chef')}`],
  ['The case for plates in the middle of the table', 'Why sharing makes a meeting lunch livelier than boxes at desks.'],
  ['A canapé reception, step by step', `Pieces per head, timing, and the drinks-first twenty minutes. ${C('with kitchen')}`],
  ['Christmas for the office, planned in October', `Dates, dietary collection, what to decide first. ${C('Christmas offer')}`],
  ['Behind the pass', 'A short piece from the kitchen on how a restaurant dish becomes a catering dish.'],
];
page('journal.html', {
  active: 'resources',
  title: 'Journal | The Reach Catering Co.',
  body: [
    band('mid', 'Journal', 'Short guides for whoever is booking the food.').replace('<h2>', '<h1>').replace('</h2>', '</h1>'),
    sec('tint', cards([{ wide: true, image: 'A team lunch being ordered', title: 'Ordering lunch for the team? Start before the menu', body: 'Headcount, dietary needs, timing, budget. A five-minute checklist.', buttons: btn('Read the article', 'journal-ordering-lunch.html') }], 1)),
    sec('mid', cards(posts.map(([t, p]) => ({ image: t, title: t, body: p, buttons: `<span class="b b--line b--off">Article ${C('to be written')}</span>` })), 3)),
  ].join('\n'),
});
page('journal-ordering-lunch.html', {
  active: 'resources',
  title: 'Ordering Lunch for the Team? | The Reach Catering Co.',
  body: [
    splitHero('Ordering lunch for the team? Start before the menu', 'Most lunch orders go wrong before anyone opens a menu. Five questions fix it.', '', 'A team lunch being ordered'),
    sec('tint', steps([
      ['How many, really?', "Count the people in the room, then subtract the ones who always have meetings elsewhere. Give a range if you're unsure. We'd rather quote 18 to 22 than guess 25."],
      ['What does everyone eat?', 'Ask once, early. Vegetarian, vegan, gluten-free, anything else, then tell us the numbers. It takes two minutes and saves the person at the end of the table who gets crisps.'],
      ['How is it eaten?', "Plates in the middle, people helping themselves, works for a team lunch. A working meeting with laptops open wants things you can eat with one hand. Tell us which, and we'll build around it."],
      ["What's the real budget?", "Per head, including delivery and VAT. A plain number helps us suggest sensible options, and we'll say so if the first idea doesn't fit."],
      ["Who's on the door?", 'Name, phone number, time window, which entrance. Most late lunches are lost at the lobby.'],
    ], 1), 's--narrow'),
    panel('Ready?', "Tell us the date, the headcount and the mood. We'll quote plainly.", actions(btn('Ask about catering', 'enquiry.html')), 'A single plate, shot from above'),
  ].join('\n'),
});

page('404.html', {
  title: 'Page not found | The Reach Catering Co.',
  body: band('mid', "Wrong turn. The river's this way.", '', btn('Home', 'index.html')).replace('<h2>', '<h1>').replace('</h2>', '</h1>').replace('<p></p>', ''),
});

/* ---------------- sitemap ---------------- */
const urls = ['', 'catering.html', 'office-catering.html', 'events.html', 'private.html', 'menus.html', 'pricing.html', 'about.html', 'responsible.html', 'resources.html', 'faq.html', 'allergens.html', 'choosing-a-caterer.html', 'journal.html', 'journal-ordering-lunch.html', 'enquiry.html'];
writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>2026-11-27</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('Built', urls.length + 1, 'pages');
