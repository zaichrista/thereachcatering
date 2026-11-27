// Builds every page in deploy/ from one set of shared parts (header, footer, section patterns).
// Run after editing copy:        node scripts/build-pages.mjs
// Client-facing preview build:   PREVIEW=1 node scripts/build-pages.mjs
// Sources: the client's "Website Development – Business Information, Menus, Pricing & Operations" answers,
// over The_Reach_Catering_Co_Website_Copy_Draft_1.md. Anything still open is written C('...') and highlighted.
// Deliberately NOT published: internal portion guidelines, the owner's mobile number, hygiene rating,
// insurance or certification claims, and client names or logos (permission needed).
import { writeFileSync, readFileSync } from 'node:fs';

const OUT = new URL('../deploy/', import.meta.url);
const SITE = 'https://www.thereachcatering.com/';
const V = '20261127b';
const NAME = 'The Reach Catering Co.';
const TAGLINE = 'Restaurant-quality catering. Wherever you gather.';
const PHONE = '020 8167 7999';
const TEL = 'tel:+442081677999';
const EMAIL = 'enquiries@thereachcatering.com';
const C = (t) => `[CONFIRM: ${t}]`;
const HOURS = 'Monday–Friday: 9am–6pm<br>Saturday: 10am–4pm<br>Sunday: by arrangement';

/* ---------------- prices (all supplied excluding VAT) ---------------- */
const VAT = 1.2;
const money = (n) => '£' + (Number.isInteger(n) ? n.toLocaleString('en-GB') : n.toFixed(2));
const inc = (n) => money(Math.round(n * VAT * 100) / 100);
const price = (n, unit = 'per person') => `From ${money(n)} ${unit} + VAT (${inc(n)} inc. VAT)`;
const priceTable = (first, rows) => `<div class="table" data-reveal><table><thead><tr><th scope="col">${first}</th><th scope="col">From, excl. VAT</th><th scope="col">Inc. VAT</th></tr></thead><tbody>${rows.map(([t, n]) => `<tr><td>${t}</td><td>${money(n)}</td><td>${inc(n)}</td></tr>`).join('')}</tbody></table></div>`;
const table = (cols, rows) => `<div class="table" data-reveal><table><thead><tr>${cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const PRICE_NOTE = 'All menu prices are starting prices per person for the food and drinks listed. Delivery, staffing, private chefs, crockery, cutlery, glassware, drinks and equipment are quoted separately unless included. Menus are subject to seasonal availability and advance confirmation.';

/* ---------------- small parts ---------------- */
const btn = (label, href, kind = '') => `<a class="b${kind ? ' b--' + kind : ''}" href="${href}">${label}</a>`;
const actions = (...a) => `<div class="actions">${a.join('')}</div>`;
const ask = (type = '', label = 'Request a quote', kind = '') => btn(label, 'enquiry.html' + (type ? '?type=' + encodeURIComponent(type) : ''), kind);
// Image placeholder. To use a photo: replace the whole <div class="ph ..."> with <img class="..." src="images/..." alt="...">
const ph = (label, cls = '') => `<div class="ph ${cls}" role="img" aria-label="Image placeholder: ${label}"><span><b>Image</b>${label}</span></div>`;
const head = (title, sub = '', eyebrow = '', tag = 'h2') => `<div class="head" data-reveal>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<${tag}>${title}</${tag}>${sub ? `<p>${sub}</p>` : ''}</div>`;
const after = (...a) => `<div class="head__btn">${a.join(' ')}</div>`;
const sec = (tone, inner, cls = '', id = '') => `<section class="s s--${tone}${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;
const checks = (items) => `<ul class="checks">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const split = (tone, { eyebrow = '', title, body = '', list, buttons = '', image, flip = false, tag = 'h2', id = '', extra = '' }) =>
  sec(tone, `<div class="split${flip ? ' split--flip' : ''}"><div class="split__text" data-reveal>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<${tag}>${title}</${tag}>${body}${list ? checks(list) : ''}${extra}${buttons}</div><div class="split__media" data-reveal>${ph(image)}</div></div>`, '', id);
const card = ({ image, title, sub, body, buttons, wide = false }) =>
  `<article class="card${wide ? ' card--wide' : ''}" data-reveal>${ph(image, 'card__ph')}<div class="card__body"><h3>${title}</h3>${sub ? `<p class="card__sub">${sub}</p>` : ''}${body ? `<p>${body}</p>` : ''}${buttons ? actions(buttons) : ''}</div></article>`;
const cards = (list, cols = 2) => `<div class="cards cards--${cols}">${list.map(card).join('')}</div>`;
const steps = (list, cols = 2) => `<ol class="steps steps--${cols}">${list.map(([t, p], i) => `<li data-reveal><span class="steps__n" aria-hidden="true">${i + 1}</span><h3>${t}</h3>${p ? `<p>${p}</p>` : ''}</li>`).join('')}</ol>`;
const boxes = (list, cols = 2) => `<div class="boxes boxes--${cols}">${list.map(([t, p]) => `<div class="box" data-reveal><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>`;
const ul = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
// Menu cards: [title, price line, [[group heading, [items]]], note]
const menus = (list, cols = 3) => `<div class="mcards mcards--${cols}">${list.map(([t, p, groups, note, id]) => `<article class="mc"${id ? ` id="${id}"` : ''} data-reveal><h3>${t}</h3>${p ? `<p class="mc__price">${p}</p>` : ''}${groups.map(([g, items]) => `${g ? `<h4>${g}</h4>` : ''}${ul(items)}`).join('')}${note ? `<p class="mc__note">${note}</p>` : ''}</article>`).join('')}</div>`;
const chips = (items) => `<ul class="chips">${items.map((i) => `<li data-reveal>${i}</li>`).join('')}</ul>`;
const panel = (title, body, buttons, image) =>
  sec('white', `<div class="panel" data-reveal><div class="panel__text"><h2>${title}</h2><p>${body}</p>${buttons}</div>${image ? ph(image, 'panel__ph') : ''}</div>`);
const acc = (qa) => `<div class="acc">${qa.map(([q, a]) => `<details data-reveal><summary><span>${q}</span><em aria-hidden="true"></em></summary><div class="acc__a"><p>${a}</p></div></details>`).join('')}</div>`;
const closing = (title, body, buttons, images, tone = 'tint') =>
  sec(tone, `${head(title)}<div class="trio">${images.map((i) => `<div class="trio__i" data-reveal>${ph(i)}</div>`).join('')}</div><div class="head head--after" data-reveal><p>${body}</p>${buttons}</div>`, 'closer');
const plan = (images, tone = 'tint') => closing("Let's plan your next event", 'Whether you are organising a working lunch for ten guests, a conference for hundreds or an intimate celebration at home, we would love to hear from you. Tell us your requirements for a personalised quotation.', actions(ask(), btn(`Call ${PHONE}`, TEL, 'line')), images, tone);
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
const DIET = [['veg', 'Vegetarian'], ['vegan', 'Vegan'], ['gf', 'Other dietary needs'], ['list', 'Allergen information'], ['early', 'Tell us early']];
const dietary = (tone = 'white') => sec(tone, `${head('Everyone eats', 'We accommodate vegetarian, vegan and other dietary requirements with advance notice, and provide allergen information for our menus. Tell us about allergies before you confirm your order.', 'Dietary and allergens')}${after(btn('Dietary and allergens', 'allergens.html'))}${icons(DIET)}`);

const photoHero = (title, body, buttons, image) => `<section class="phero">${ph(image, 'phero__ph')}<div class="wrap phero__text"><h1>${title}</h1><p>${body}</p>${buttons || ''}</div></section>`;
const splitHero = (title, body, buttons, image) => split('mid', { title, tag: 'h1', body: `<p>${body}</p>`, buttons: buttons || '', image });
const band = (tone, title, body, buttons = '') => sec(tone, `<div class="head" data-reveal><h2>${title}</h2><p>${body}</p>${buttons}</div>`);

/* ---------------- the six collections ---------------- */
const COLL = [
  ['morning-table.html', 'The Morning Table', 'Breakfasts and refreshments', 'Beautifully presented breakfasts and refreshments for business meetings, corporate conferences and special occasions.', 5, 'Breakfast pastries, yoghurt pots and fruit'],
  ['working-lunch.html', 'The Working Lunch', 'Office lunches and hot buffets', 'Fresh, thoughtfully prepared lunches that bring restaurant-quality dining into the workplace.', 15, 'A hot buffet set up in an office'],
  ['conference.html', 'The Conference', 'Full-day corporate catering', 'Complete catering for corporate conferences, exhibitions, training days and business events.', 5, 'A conference catering station'],
  ['long-table.html', 'The Long Table', 'Sharing feasts and private dining', 'Generous sharing dishes, beautifully presented and designed to bring people together.', 45, 'A Mediterranean sharing feast'],
  ['reception.html', 'The Reception', 'Canapés, bowl food and drinks receptions', 'Elegant bites, beautifully presented food and drinks for memorable occasions.', 10, 'Canapés being passed'],
  ['celebration.html', 'The Celebration', 'Weddings, birthdays and special occasions', "Personalised catering for life's most memorable occasions.", null, 'A celebration table'],
];
const collCards = (skip = []) => cards(COLL.filter((c) => !skip.includes(c[1])).map(([href, title, sub, body, from, image]) => ({ image, title, sub, body: `${body}<br><br><b>${from ? `From ${money(from)} per person + VAT (${inc(from)} inc. VAT)` : 'Bespoke quotations on request'}</b>`, buttons: btn(`See ${title}`, href) })), 3);
const BUFFETS = [
  ['The Italian Table', 24, 'italian'], ['The Lebanese Table', 26, 'lebanese'], ['The Asian Table', 26, 'asian'],
  ['The Mediterranean Table', 32, 'mediterranean'], ['The British Table', 28, 'british'], ['The Plant-Based Table', 24, 'plant-based'],
];
const buffetTiles = () => `<ul class="tiles tiles--6">${BUFFETS.map(([t, n, id]) => `<li data-reveal><a href="working-lunch.html#${id}">${ph(t, 'tiles__ph')}<h3>${t}</h3><p>From ${money(n)} + VAT<br>(${inc(n)} inc. VAT)</p></a></li>`).join('')}</ul>`;

/* ---------------- header + footer ---------------- */
const NAV = [
  { key: 'catering', label: 'Catering', href: 'catering.html', drop: [
    ['office-catering.html', 'Office &amp; Meeting Catering', 'Lunches, breakfasts and training days.'],
    ['conference.html', 'The Conference', 'Full-day corporate catering.'],
    ['events.html', 'Events &amp; Service Levels', 'From collection to fully staffed.'],
    ['celebration.html', 'The Celebration', 'Weddings, birthdays and special occasions.'],
  ] },
  { key: 'conference', label: 'Conferences', href: 'conference.html' },
  { key: 'menus', label: 'Menus', href: 'menus.html', drop: COLL.map(([h, t, s]) => [h, t, s + '.']) },
  { key: 'about', label: 'About', href: 'about.html', drop: [
    ['about.html', 'Our story', 'From our restaurant kitchen to your table.'],
    ['clients.html', 'Our clients &amp; events', 'What we have catered.'],
    ['responsible.html', 'Responsible catering', 'What we commit to.'],
  ] },
  { key: 'resources', label: 'Resources', href: 'resources.html', drop: [
    ['pricing.html', 'Prices &amp; how to order', 'Starting prices, delivery and terms.'],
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
    <div>${WORDMARK}<p class="ftr__tag">${TAGLINE}</p></div>
    <div><h3>Address</h3><address>Goldhurst House<br>Parr's Way<br>London W6 9AN</address><p><a href="${TEL}">${PHONE}</a></p><p><a href="mailto:${EMAIL}">${EMAIL}</a><br>${C('email address once the mailbox is tested')}</p></div>
    <div><h3>Enquiry hours</h3><p>${HOURS}</p><p>Events and deliveries can run outside these hours.</p><p>${C('phone number and hours')}</p></div>
  </div>
  <div class="ftr__mid">
    <div><h3>About</h3><ul>${arrow('about.html', 'Our story')}${arrow('clients.html', 'Clients &amp; events')}${arrow('responsible.html', 'Responsible catering')}${arrow('enquiry.html', 'Talk to the kitchen')}</ul></div>
    <div><h3>Catering</h3><ul class="ftr__two">${COLL.map(([h, t]) => arrow(h, t)).join('')}${arrow('pricing.html', 'Prices &amp; terms')}${arrow('faq.html', 'FAQs')}</ul></div>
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
  i % 2 ? part : part.replace(/\[(?:CONFIRM[^\]]*|name|role\/occasion)\]/g, '<mark class="tbc">$&</mark>')).join('');
const plain = (s) => s.replace(/"/g, '&quot;');
// PREVIEW=1: internal drafting notes become short "To confirm" labels.
const PREVIEW = process.env.PREVIEW === '1';
const TIDY = { 're-check number before publishing': 'latest figure', 'to be written': 'coming soon' };
const tidy = (html) => html
  .replace(/\[CONFIRM: ([^\]]*)\]/g, (_, n) => `[To confirm: ${TIDY[n] || n}]`)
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
  ${home ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'CateringBusiness', name: NAME, slogan: TAGLINE, url: SITE, telephone: '+442081677999', address: { '@type': 'PostalAddress', streetAddress: "Goldhurst House, Parr's Way", addressLocality: 'London', postalCode: 'W6 9AN', addressCountry: 'GB' }, areaServed: ['West London', 'Central London', 'Greater London'], servesCuisine: ['Mediterranean', 'Lebanese', 'Italian', 'British'] })}</script>` : ''}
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
  PAGES.push(file);
}
const PAGES = [];

/* ---------------- shared facts ---------------- */
const GUESTS = [['Office meetings and lunches', '5', '250'], ['Breakfast catering', '5', '250'], ['Canapé receptions', '15', '300'], ['Buffet catering', '15', '300'], ['Private dining and sharing tables', '10', 'Subject to venue'], ['Large corporate events', '50', '300+ by arrangement']];
const NOTICE = [['Small office orders', '24–48 hours'], ['Larger office orders', '48–72 hours'], ['Private parties', '5–7 days'], ['Large corporate events', '7–14 days'], ['Weddings', 'Preferably four weeks or more']];
const DELIVERY = [['Fulham Reach and immediate surroundings', 15], ['Hammersmith, Fulham, Chiswick and Kensington', 25], ['Wider West London', 35], ['Central London', 45]];
const MINIMUMS = [['Collection', 75], ['Delivery', 100], ['Delivery with setup', 250], ['Staffed catering', 500]];
const START = [['Tea &amp; Coffee', 5], ['Light Refreshments', 7.5], ['Morning Refreshments', 12], ['Afternoon Refreshments', 12], ['Continental Breakfast', 16], ['Premium Breakfast', 22], ['Light Working Lunch', 15], ['Classic Working Lunch', 18], ['Hot Working Lunch', 18], ['Complete Hot Buffet', 24], ['Premium Hot Buffet', 30], ['Executive Buffet', 35], ['Canapé Reception, six pieces', 26], ['Bowl Food Reception, three bowls', 30], ['Mediterranean Sharing Feast', 45], ['Classic Three-Course Private Dining', 55], ['Premium Three-Course Private Dining', 65], ['Luxury Four-Course Private Dining', 85]];
const FORMATS = [
  ['Collection', `Order and collect from our kitchen at Goldhurst House. Minimum order ${money(75)} + VAT (${inc(75)} inc. VAT).`],
  ['Delivery', `Delivered to you. Delivery from ${money(15)} + VAT (${inc(15)}), minimum order ${money(100)} + VAT (${inc(100)}).`],
  ['Delivery with buffet setup', `Food presentation, buffet setup, food and allergen labelling and preparation of the agreed service area. From ${money(75)} + VAT (${inc(75)}). Transport and equipment quoted separately.`],
  ['Part-staffed service', `Buffet setup, food service, replenishment and basic clearing. From ${money(30)} per staff member per hour + VAT (${inc(30)}), minimum four hours.`],
  ['Fully staffed event service', 'Event supervisor, waiting staff, bartenders, private chefs where required, food and drink service, setup, clearing and event coordination. Bespoke quotation.'],
];
const DRINKS = ['Champagne and Prosecco', 'Red, white and rosé wines', 'Beer', 'Classic and signature cocktails', 'Mocktails', 'Soft drinks and juices', 'Mineral water', 'Tea and coffee stations', 'Mobile bars and cocktail stations'];
const LICENCE = 'Alcoholic drinks service is subject to the appropriate licensing arrangements at the event venue, confirmed before we accept the booking.';
const EQUIPMENT = ['Crockery and cutlery', 'Glassware', 'Serving platters', 'Chafing dishes', 'Buffet display equipment', 'Tea and coffee stations', 'Table linen', 'Bar equipment', 'Setup and clearing', 'Equipment collection'];
const TASTING = 'Complimentary menu tastings are available by appointment for qualifying weddings, larger corporate events and substantial private celebrations: up to two decision-makers for events of £2,000 or more. For smaller events a tasting fee may apply, which can be deducted from your final bill if you book.';
const WHY = [
  ['Restaurant-quality food', 'Freshly prepared dishes from an experienced professional restaurant kitchen.'],
  ['Menus inspired by the world', 'Mediterranean, Lebanese, Italian, British and internationally inspired menus, with vegetarian and plant-based alternatives.'],
  ['Flexible catering', 'From simple office deliveries to fully staffed corporate events and private celebrations.'],
  ['Personalised service', 'Every event is different. We work closely with you to suit your occasion, preferences and budget.'],
  ['Professional presentation', 'Thoughtfully presented food, quality equipment and attentive service.'],
  ['Corporate catering expertise', 'From small business meetings to large conferences, flexible catering throughout the day.'],
];
const XMAS = 'Christmas catering runs through November and December, subject to availability.';
const XMAS_ORDER = `Proposed final order date for Christmas Eve and Christmas Day: 18 December. ${C('Christmas operating schedule')}`;

/* ================= HOME ================= */
// The hero is kept from the previous home page (only its enquiry link points at the new page).
const HERO = readFileSync(new URL('./hero.html', import.meta.url), 'utf8').trim();

page('index.html', {
  home: true,
  title: 'The Reach Catering Co. | Corporate &amp; Event Catering, West London',
  desc: `${TAGLINE} Working lunches, corporate conferences, receptions and celebrations across West and Central London.`,
  body: [
    HERO,
    sec('tint', `<div class="head head--big" data-reveal><h2>Christmas catering is open.</h2><p>${XMAS}<br>${XMAS_ORDER}</p>${ask('Christmas party', 'Plan Christmas')}</div>`, 'notice'),
    split('mid', { title: TAGLINE, body: '<p class="lead">From working lunches and corporate conferences to elegant receptions and private celebrations, we bring exceptional food and thoughtful hospitality to your table.</p><p>Freshly prepared in West London. Beautifully presented. Personally delivered.</p>', buttons: `<div class="actions actions--stack">${ask()}${btn('See our menus', 'menus.html', 'line')}</div>`, image: 'Video or photo: our food at a client event' }).replace('class="split"', 'class="split split--wide"'),
    sec('tint', `${head('The Conference', 'Complete catering for corporate conferences, exhibitions, training days and business events, from morning registration through to evening networking.', 'Corporate catering')}${steps([
      ['Morning arrival', 'Breakfast, pastries, yoghurt, fruit, tea, coffee and juices.'], ['Mid-morning', 'Coffee and tea with biscuits, pastries or sweet treats.'],
      ['Lunch', 'Working lunches, hot buffets and international buffet menus.'], ['Afternoon', 'Tea and coffee with biscuits, cakes or fruit.'], ['Evening', 'Canapés, bowl food and a drinks reception.'],
    ], 5)}${after(btn('See The Conference', 'conference.html'), ask('Conference or exhibition', 'Quote my conference', 'line'))}`, 'feature'),
    sec('white', head('Six catering collections', 'Pick a starting point, or ask for a bespoke quotation.') + collCards()),
    sec('mid', `${head('Complete hot buffets', `Six themed menus, or a bespoke one. Complete hot buffet ${price(24).toLowerCase()}.`, 'Signature menus')}${buffetTiles()}${after(btn('See the buffet menus', 'working-lunch.html#buffets'))}`),
    sec('tint', `${head('Breakfast and refreshments', 'The Morning Table, for meetings, conferences and special occasions.')}${priceTable('Package', START.slice(0, 6))}${after(btn('See The Morning Table', 'morning-table.html'))}`),
    panel('Always happy to quote bespoke', 'Our menus show what we can do, not the limit of it. Tell us the date, the headcount and the budget and we will build a quotation around your event.', actions(ask(), btn('Prices and terms', 'pricing.html', 'line')), 'A single plate, shot from above'),
    sec('white', `${head('Why choose The Reach Catering Co.?')}${boxes(WHY, 3)}`),
    dietary('tint'),
    sec('white', `${head('Our clients &amp; events', 'Full-day corporate conferences, breakfast catering, hot buffet lunches, afternoon refreshments, drinks receptions, canapés, bowl food and professionally staffed events.')}<div class="trio">${['Our event photo: conference', 'Our event photo: buffet', 'Our event photo: reception'].map((i) => `<div class="trio__i" data-reveal>${ph(i)}</div>`).join('')}</div>${after(btn('See our clients and events', 'clients.html'))}`.replace('class="head__btn"', 'class="head__btn head__btn--below"')),
    quotes('white'),
    split('tint', { eyebrow: 'Our story', title: 'From our restaurant kitchen to your table', body: '<p>The Reach Catering Co. was born from The Reach Riverside, our independent restaurant on the banks of the Thames in Fulham Reach.</p>', extra: `<dl class="stats"><div><dt>5 to 300+</dt><dd>guests, depending on the event</dd></div><div><dt>Next day</dt><dd>we aim to reply by the next working day</dd></div><div><dt>5</dt><dd>ways to cater, from collection to fully staffed</dd></div></dl>`, buttons: actions(btn('Read our story', 'about.html')), image: 'The Reach Riverside on the Thames' }),
    plan(['Dips and bread', 'A hot buffet', 'A reception table'], 'mid'),
  ].join('\n'),
});

/* ================= CATERING HUB ================= */
page('catering.html', {
  active: 'catering',
  title: 'Corporate &amp; Event Catering, West London | The Reach Catering Co.',
  desc: 'Office lunches, conferences, receptions, weddings and private celebrations across West and Central London.',
  body: [
    photoHero('Catering for the people you look after', 'From small office meetings to large conferences, weddings and special celebrations, the same restaurant kitchen cooks it.', ask(), 'Wide shot: a full buffet at one of our events'),
    sec('tint', `${head('What we cater for', "If your plan doesn't fit any of these, ask us anyway.")}${boxes([
      ['Office lunches and business meetings', '<a href="office-catering.html">Office &amp; Meeting Catering</a>'], ['Breakfast meetings and training days', '<a href="morning-table.html">The Morning Table</a>'], ['Corporate conferences and exhibitions', '<a href="conference.html">The Conference</a>'],
      ['Product launches and networking receptions', '<a href="reception.html">The Reception</a>'], ['Private dining at home', '<a href="long-table.html">The Long Table</a>'], ['Weddings, birthdays and family celebrations', '<a href="celebration.html">The Celebration</a>'],
      ['Christmas parties', `${XMAS} <a href="enquiry.html?type=Christmas%20party">Plan Christmas</a>`], ['Regular weekly corporate catering', 'Preferential rates for regular orders. <a href="enquiry.html?type=Regular%20weekly%20catering">Ask us</a>'], ['Celebration of life receptions', '<a href="celebration.html">The Celebration</a>'],
    ], 3)}`),
    sec('mid', `${head('Five ways to cater', 'Choose the level of service that suits your requirements, venue and budget.')}${steps(FORMATS, 3)}`),
    sec('white', head('Our collections') + collCards()),
    sec('tint', `${head('Guest numbers', 'Larger events are subject to menu requirements, staffing, venue facilities and availability.')}${table(['Catering type', 'Minimum', 'Maximum'], GUESTS)}`),
    dietary(),
    plan(['Platters ready to leave', 'A meeting lunch', 'A reception table']),
  ].join('\n'),
});

/* ================= OFFICE ================= */
page('office-catering.html', {
  active: 'catering',
  title: 'Office Lunch &amp; Meeting Catering, Hammersmith &amp; Fulham | The Reach',
  desc: `Working lunches, hot buffets and breakfasts for 5 to 250 people. ${price(15)}.`,
  body: [
    subnav('Office &amp; Meeting Catering', [['#table', "What's on the table"], ['#how', 'How it works'], ['#faq', 'FAQ']]),
    photoHero('Lunch for the team, from a kitchen you can name', 'Breakfasts, working lunches and hot buffets for meetings, training days and team lunches across West and Central London.', ask('Office lunch', 'Ask for a quote'), 'Team lunch on a meeting table'),
    split('mid', { id: 'table', title: "What's on the table", body: '<p>Artisan sandwiches and wraps, fresh salads, hot mains, themed buffets and desserts. Tell us your headcount and we will help you order the right amount.</p>', list: ['<b>Good for:</b> board lunches, client meetings, training days, team lunches and regular weekly catering.', '<b>Group size:</b> 5 to 250.', `<b>Working lunches:</b> ${price(15).toLowerCase()}.`], buttons: actions(btn('See The Working Lunch', 'working-lunch.html'), btn('Breakfasts', 'morning-table.html', 'line')), image: 'Platters from above' }),
    sec('mid', `${head('How it works', '', 'Four steps')}${steps([
      ['Tell us', 'The date, headcount, address and anything dietary.'],
      ['We quote', 'We aim to reply by the next working day, with your food, delivery and any extras listed.'],
      ['You confirm', 'Final numbers are needed 3 working days before for up to 30 guests, 5 for 31 to 100, and 7 for more than 100.'],
      ['We deliver', 'Collection, delivery, buffet setup or staff, as agreed.'],
    ])}${after(ask('Office lunch', 'Ask for a quote'))}`, '', 'how'),
    panel('An honest limit', 'Small office orders need 24 to 48 hours, larger ones 48 to 72. Same-day and last-minute catering may be available for selected menus, subject to the kitchen. Call us and we will tell you plainly.', actions(btn(`Call ${PHONE}`, TEL), ask('Office lunch', 'Ask online', 'line')), 'The kitchen pass'),
    split('tint', { title: 'Prefer to come to us?', body: `<p>The Riverside Lunch, Mon to Fri 12 to 3pm: two courses £23.50, three courses £28.40, drinks not included. ${C('Riverside Lunch prices still current')} Groups and corporate bookings by phone on ${PHONE}.</p>`, buttons: actions(btn('Book lunch at the restaurant', TEL), btn('Dietary and allergens', 'allergens.html', 'line')), image: 'Lunch by the river', flip: true }),
    dietary(),
    sec('mid', `${head('Questions about office catering', '', 'FAQ')}${acc([
      ["What's the minimum order?", `Collection ${money(75)}, delivery ${money(100)}, delivery with setup ${money(250)}, staffed catering ${money(500)}, all + VAT.`],
      ['How much notice do you need?', 'Small office orders 24 to 48 hours; larger office orders 48 to 72 hours.'],
      ['Do you deliver to us?', 'Our main areas are West and Central London. Greater London and further afield by arrangement.'],
      ['Can we change numbers?', 'Increases may be accommodated subject to availability. Reductions after the deadline may still be charged.'],
      ['Do you supply plates and cutlery?', 'Standard food packaging is included where appropriate. Crockery, cutlery and glassware are available at extra cost.'],
      ['Can we taste first?', TASTING],
    ])}`, '', 'faq'),
    quotes(),
    plan(['Dips and bread', 'Sandwiches and wraps', 'Salads']),
  ].join('\n'),
});

/* ================= EVENTS & SERVICE ================= */
page('events.html', {
  active: 'catering',
  title: 'Event Catering &amp; Staffing, West London | The Reach Catering Co.',
  desc: 'Event catering from collection and delivery to fully staffed service, for launches, receptions and celebrations.',
  body: [
    subnav('Events &amp; Service Levels', [['#served', "How it's served"], ['#help', 'Service levels'], ['#drinks', 'Drinks'], ['#faq', 'FAQ']]),
    photoHero('Launches, receptions and long tables', 'Canapés for standing evenings. Sharing tables for sit-down ones. Cooked by the kitchen at The Reach Riverside.', ask('Product launch', 'Plan your event'), 'Evening reception'),
    sec('tint', `${head("Choose how it's served")}${cards([
      { image: 'Canapés on a tray', title: 'Canapés and bowl food', sub: price(26), body: 'For standing receptions, launches and networking.', buttons: btn('See The Reception', 'reception.html') },
      { image: 'Sharing table, plates in the middle', title: 'Sharing feasts and dining', sub: price(45), body: 'Plates in the middle, or served course by course.', buttons: btn('See The Long Table', 'long-table.html') },
      { image: 'A hot buffet', title: 'Hot buffets', sub: price(24), body: 'Themed international menus or your own.', buttons: btn('See the buffets', 'working-lunch.html#buffets') },
    ], 3)}`, '', 'served'),
    sec('mid', `${head('Choose how much help you want', `Staffed catering has a minimum order of ${money(500)} + VAT (${inc(500)} inc. VAT).`)}${steps(FORMATS, 3)}`, '', 'help'),
    split('tint', { id: 'drinks', title: 'Drinks and cocktail stations', body: `<p>${LICENCE}</p>`, list: ['Champagne and Prosecco, wine and beer', 'Classic and signature cocktails, and mocktails', 'Soft drinks, juices, tea and coffee stations', 'Mobile bars and cocktail stations'], buttons: actions(ask('Networking or drinks reception', 'Ask about drinks')), image: 'Cocktails by the river', flip: true }),
    sec('white', `${head('Equipment we can bring', 'Standard food packaging is included where appropriate. These are available at extra cost or within a bespoke package.')}${chips(EQUIPMENT)}`),
    sec('mid', `${head('Plan it in four lines')}${steps([['Date and venue', ''], ['Headcount', 'A range is fine.'], ['Mood', 'Standing, seated, relaxed.'], ['Dietary needs', 'As early as you have them.']], 4)}`),
    panel('An honest limit', 'Events of 300 guests or more can be considered with advance planning and extra resources. We are a restaurant kitchen, so availability also depends on the menu and our existing commitments.', actions(ask('', 'Check your date')), 'A long table, set'),
    sec('mid', `${head('Event questions', '', 'FAQ')}${acc([
      ['How far ahead should we book?', 'Private parties 5 to 7 days, large corporate events 7 to 14 days, weddings preferably four weeks or more.'],
      ['When do you need final numbers?', '3 working days before for up to 30 guests, 5 for 31 to 100, 7 for more than 100.'],
      ['What happens if it rains on an outdoor event?', C('wet-weather plans')],
      ['Can you serve alcohol?', LICENCE],
      ['How many staff will we need?', `We recommend a team for your event in your quotation. ${C('staffing ratios')}`],
      ['What about deposits and cancellation?', 'See <a href="pricing.html#terms">deposits and cancellation</a>.'],
    ])}`, '', 'faq'),
    quotes(),
    plan(['A launch', 'A celebration', 'A long table']),
  ].join('\n'),
});

/* ================= MENUS HUB ================= */
page('menus.html', {
  active: 'menus',
  title: 'Catering Menus &amp; Packages | The Reach Catering Co.',
  desc: 'Six catering collections: breakfasts, working lunches, conferences, sharing feasts, receptions and celebrations.',
  body: [
    photoHero('What we cook', 'Six collections, built to travel. Every menu is a starting point, and a bespoke quotation is always an option.', ask(), 'The full menu on one table'),
    sec('tint', head('Our catering collections') + collCards()),
    sec('mid', `${head('Signature hot buffet menus', 'Choose a themed menu or work with us to create your own.')}${buffetTiles()}`),
    sec('white', `${head('Before you order', PRICE_NOTE + ' Preferential rates are available for larger events and regular catering.')}${after(btn('See all prices and terms', 'pricing.html'))}`),
    panel('Christmas menus', `Festive office lunches, Christmas buffets, canapé receptions, roast turkey dinners, Mediterranean festive sharing menus and parties, corporate or private. ${XMAS} ${XMAS_ORDER}`, actions(ask('Christmas party', 'Plan Christmas')), 'A festive table'),
  ].join('\n'),
});

/* ================= 1. THE MORNING TABLE ================= */
const HOT = ['Freshly brewed coffee', 'Selection of teas'];
const CONT = ['Miniature breakfast pastries', 'Yoghurt and granola pots', 'Fresh seasonal fruit platters or skewers', ...HOT, 'Apple juice', 'Orange juice', 'Water'];
page('morning-table.html', {
  active: 'menus',
  title: 'Breakfast &amp; Refreshment Catering | The Morning Table',
  desc: `Business breakfasts and refreshments. ${price(5)}.`,
  body: [
    splitHero('The Morning Table', 'Beautifully presented breakfasts and refreshments for business meetings, corporate conferences and special occasions.', actions(ask('Breakfast', 'Order breakfast')), 'A breakfast spread'),
    sec('tint', `${head('Refreshments')}${menus([
      ['Tea &amp; Coffee', price(5), [['', ['Freshly brewed coffee', 'Selection of teas', 'Milk, sugar and sweeteners']]]],
      ['Light Refreshments', price(7.5), [['', [...HOT, 'Assorted biscuits']]]],
      ['Morning Refreshments', price(12), [['', [...HOT, 'Three to four assorted miniature pastries per guest']]], 'Pastries may include mini croissants, pain au chocolat, Danish pastries and other miniature sweet treats.'],
      ['Afternoon Refreshments', price(12), [['', [...HOT, 'Three to four miniature cakes, pastries or sweet treats per guest']]], 'Selections may include mini brownies, muffins, fruit tartlets and miniature cakes.'],
    ], 2)}`),
    sec('mid', `${head('Breakfasts', 'For 5 to 250 guests.')}${menus([
      ['The Continental Breakfast', price(16), [['', CONT]]],
      ['The Premium Breakfast', price(22), [['', CONT], ['And', ['Savoury breakfast rolls, mini sandwiches or bagels']]], 'Savoury options may include smoked salmon and cream cheese bagels, egg and avocado rolls, breakfast sandwiches and vegetarian alternatives.'],
    ], 2)}`),
    sec('tint', `${head('Breakfast additions')}${priceTable('Per person', [['Yoghurt and granola pot', 3.5], ['Fresh fruit skewers', 3.5], ['Fresh fruit platter', 4], ['Apple or orange juice', 2.5], ['Mini savoury breakfast roll', 4], ['Smoked salmon and cream cheese mini bagel', 5.5], ['Additional mini pastry', 1.75], ['Overnight oats pot', 4]])}<div class="head head--after"><p>Tea and coffee are provided for one scheduled service period. Continuous refreshments and full-day drinks stations are available on request.</p><p>${PRICE_NOTE}</p></div>`),
    plan(['Pastries', 'Fruit and yoghurt', 'Coffee service']),
  ].join('\n'),
});

/* ================= 2. THE WORKING LUNCH ================= */
const buffet = (id, name, n, groups, alt) => [name, price(n), groups, alt ? `Alternatives: ${alt}.` : '', id];
page('working-lunch.html', {
  active: 'menus',
  title: 'Working Lunches &amp; Hot Buffets | The Reach Catering Co.',
  desc: `Office lunches and complete hot buffets. ${price(15)}.`,
  body: [
    subnav('The Working Lunch', [['#packages', 'Packages'], ['#buffets', 'Hot buffets'], ['#sandwiches', 'Sandwiches'], ['#mains', 'Mains and desserts']]),
    splitHero('The Working Lunch', 'Fresh, thoughtfully prepared lunches that bring restaurant-quality dining into the workplace.', actions(ask('Office lunch', 'Order lunch')), 'A working lunch buffet'),
    sec('tint', `${head('Lunch packages')}${menus([
      ['Light Working Lunch', price(15), [['', ['A selection of freshly prepared artisan sandwiches and wraps']]]],
      ['Classic Working Lunch', price(18), [['', ['Artisan sandwiches and wraps', 'Fresh seasonal salad', 'Fresh fruit or dessert']]]],
      ['Hot Working Lunch', price(18), [['', ['A freshly prepared hot main course with appropriate accompaniments']]]],
      ['Complete Hot Buffet', price(24), [['', ['Two hot main-course choices, including a vegetarian or vegan option', 'Appropriate accompaniments', 'Fresh salad', 'Bread', 'Dessert']]]],
      ['Premium Hot Buffet', price(30), [['', ['Premium main-course selections', 'Vegetarian or vegan alternatives', 'Fresh salads', 'Seasonal vegetables and accompaniments', 'Bread', 'Dessert']]]],
      ['Executive Buffet', price(35), [['', ['Premium meat or fish', 'Vegetarian alternatives', 'Multiple accompaniments', 'Salads and desserts']]]],
    ])}`, '', 'packages'),
    sec('mid', `${head('Signature hot buffet menus', 'Choose a themed menu or work with us to create your own. Buffets cater for 15 to 300 guests.')}${menus([
      buffet('italian', 'The Italian Table', 24, [['Salad and bread', ['Mediterranean salad', 'Fresh bread rolls and butter']], ['Mains', ['Penne alla polpette: pasta with beef meatballs in tomato sauce', 'Penne arrabbiata: pasta with a gently spiced tomato sauce']], ['Dessert', ['Classic Italian tiramisu']]], 'beef lasagne, aubergine parmigiana, mushroom risotto, roasted Mediterranean vegetables and Caprese salad'),
      buffet('lebanese', 'The Lebanese Table', 26, [['Starters and salads', ['Traditional hummus', 'Fattoush salad', 'Lebanese flatbread']], ['Mains', ['Marinated grilled chicken skewers', 'Lebanese aubergine and chickpea moussaka', 'Vermicelli rice']], ['Dessert', ['Selection of Lebanese baklava']]], 'beef kafta stew, grilled halloumi, tabbouleh, moutabal, falafel and Lebanese savoury pastries'),
      buffet('asian', 'The Asian Table', 26, [['Starter', ['Vegetable spring rolls']], ['Mains', ['Thai green chicken curry', 'Thai green vegetable curry', 'Fragrant jasmine rice']], ['Dessert', ["Chef's dessert selection"]]], 'Indian vegetable curry, chicken tikka, onion bhajis, Asian noodle salads and vegetable stir-fry'),
      buffet('mediterranean', 'The Mediterranean Table', 32, [['Salad and bread', ['Fresh Mediterranean salad', 'Artisan bread and butter']], ['Mains', ['Grilled salmon', 'Mediterranean marinated chicken', 'Roasted seasonal vegetables', 'Herb-roasted baby potatoes']], ['Dessert', ["Chef's dessert selection"]]]).map((v, i) => (i === 3 ? 'Vegetarian and vegan alternatives are available by arrangement.' : v)),
      buffet('british', 'The British Table', 28, [['Starter and bread', ['Seasonal salad', 'Fresh bread rolls and butter']], ['Mains', ['Herb-roasted chicken', 'Mushroom and vegetable pie', 'Roasted potatoes', 'Seasonal vegetables']], ['Dessert', ['Traditional apple crumble']]], "slow-cooked beef, roast turkey, shepherd's pie and seasonal British classics"),
      buffet('plant-based', 'The Plant-Based Table', 24, [['Starters and salads', ['Hummus and flatbread', 'Fresh seasonal salad']], ['Mains', ['Lebanese aubergine and chickpea moussaka', 'Moorish vegetable couscous', 'Roasted seasonal vegetables']], ['Dessert', ['Seasonal fruit or plant-based dessert']]]).map((v, i) => (i === 3 ? 'All dishes in this collection are prepared using verified plant-based ingredients.' : v)),
    ])}`, '', 'buffets'),
    sec('tint', `${head('Sandwiches and wraps', 'Selections can be tailored to dietary requirements.')}${chips(['Chicken Caesar wraps', 'Smoked salmon and cream cheese bagels', 'Grilled chicken and avocado sandwiches', 'Roasted vegetable focaccia', 'Mozzarella, tomato and basil sandwiches', 'Halloumi and roasted pepper wraps', 'Falafel and hummus wraps', 'Tuna and cucumber sandwiches', 'Egg mayonnaise sandwiches', 'Roast beef and horseradish sandwiches'])}`, '', 'sandwiches'),
    sec('mid', `${head('Individual hot mains', 'Single main-course portions with the stated accompaniments, rather than complete buffet packages.')}${priceTable('Main course, per person', [['Penne alla polpette', 14], ['Penne arrabbiata', 12], ['Italian beef lasagne', 15], ['Aubergine parmigiana', 14], ['Lebanese chicken skewers with rice', 16], ['Beef kafta stew with rice', 16], ['Lebanese vegetable moussaka with rice', 13], ['Thai green chicken curry with jasmine rice', 15], ['Thai vegetable curry with jasmine rice', 13], ['Indian vegetable curry with rice', 13], ['Moorish vegetable couscous', 13], ['Grilled salmon with seasonal vegetables', 19]])}`, '', 'mains'),
    sec('tint', `${head('Salads and accompaniments')}${chips(['Mediterranean salad', 'Fattoush', 'Tabbouleh', 'Greek salad', 'Caprese salad', 'Seasonal green salad', 'Roasted Mediterranean vegetables', 'Herb-roasted baby potatoes', 'Jasmine rice', 'Vermicelli rice', 'Fresh bread rolls and butter', 'Lebanese flatbreads', 'Hummus and moutabal'])}`),
    sec('mid', `${head('Desserts')}${priceTable('Dessert, per person', [['Seasonal fresh fruit', 4], ['Chocolate brownies', 4.5], ['Lebanese baklava', 5], ['Tiramisu', 6], ['Cheesecake', 6], ['Mini dessert selection', 6]])}<div class="head head--after"><p>${PRICE_NOTE}</p></div>`),
    plan(['The Italian Table', 'The Lebanese Table', 'The British Table']),
  ].join('\n'),
});

/* ================= 3. THE CONFERENCE ================= */
page('conference.html', {
  active: 'conference',
  title: 'Conference Catering London | The Conference',
  desc: 'Full-day corporate catering for conferences, exhibitions and training days, from breakfast to networking reception.',
  body: [
    subnav('The Conference', [['#day', 'Your day'], ['#prices', 'Prices'], ['#scale', 'Capacity']]),
    photoHero('The Conference', 'Complete catering for corporate conferences, exhibitions, training days and business events, from morning registration through to evening networking.', ask('Conference or exhibition', 'Quote my conference'), 'Our conference catering, mid-service'),
    sec('tint', `${head('Catering throughout the day', '', 'Your day')}${menus([
      ['Morning arrival', '', [['', ['Continental or premium breakfast', 'Miniature pastries', 'Yoghurt and granola pots', 'Fresh fruit platters or skewers', 'Tea and coffee', 'Fruit juices and water']]]],
      ['Mid-morning refreshments', '', [['', [...HOT, 'Biscuits, pastries or sweet treats, depending on the package']]]],
      ['Lunch', '', [['', ['Classic Working Lunch', 'Hot Working Lunch', 'Complete Hot Buffet', 'Premium or Executive Buffet', 'Themed international buffet menus']]]],
      ['Afternoon refreshments', '', [['', ['Tea and coffee', 'Biscuits', 'Miniature cakes, pastries or sweet treats', 'Fresh fruit, if requested']]]],
      ['Evening networking reception', '', [['', ['Canapés', 'Bowl food', 'Sandwich selections', 'Wine, beer and soft drinks', 'Champagne and Prosecco', 'Cocktail and mocktail stations']]], LICENCE],
      ['Your conference', 'Individually quoted', [['', ['Guest numbers', 'Menu selection', 'Staffing', 'Equipment', 'Event duration']]], 'Continuous tea and coffee stations can be arranged and quoted separately.'],
    ])}`, '', 'day'),
    sec('mid', `${head('Individual conference pricing', 'Full-day packages are individually quoted. Preferential rates for larger conferences and regular business catering.')}${priceTable('Service, per person', [['Tea and coffee', 5], ['Light refreshments with biscuits', 7.5], ['Refreshments with mini pastries or cakes', 12], ['Continental breakfast', 16], ['Premium breakfast', 22], ['Classic Working Lunch', 18], ['Complete Hot Buffet', 24], ['Premium Hot Buffet', 30], ['Drinks reception, one standard drink per guest', 10], ['Canapé reception, six pieces', 26]])}${after(ask('Conference or exhibition', 'Quote my conference'))}`, '', 'prices'),
    split('tint', { id: 'scale', title: 'Capacity and planning', body: '<p>We can accommodate substantial corporate events of around 200 to 250 guests, subject to menu requirements and existing restaurant commitments. Events of 300 or more can be considered with advance planning and extra resources.</p>', list: ['<b>Notice:</b> large corporate events 7 to 14 days.', '<b>Final numbers:</b> 7 working days before for more than 100 guests.', '<b>Staff:</b> from delivery with setup to a fully staffed event team.', '<b>Payment:</b> corporate invoices, and purchase orders for approved clients.'], buttons: actions(btn('Service levels', 'events.html#help')), image: 'Our team setting up a conference lunch' }),
    sec('white', `${head('Breakfast, lunch and everything between')}<div class="trio">${['Morning arrival', 'The lunch buffet', 'Evening reception'].map((i) => `<div class="trio__i" data-reveal>${ph('Our event photo: ' + i.toLowerCase())}</div>`).join('')}</div>`),
    quotes('tint'),
    plan(['Registration coffee', 'Conference lunch', 'Networking drinks'], 'mid'),
  ].join('\n'),
});

/* ================= 4. THE LONG TABLE ================= */
page('long-table.html', {
  active: 'menus',
  title: 'Sharing Feasts &amp; Private Dining | The Long Table',
  desc: `Mediterranean sharing feasts and private dining. ${price(45)}.`,
  body: [
    splitHero('The Long Table', 'Generous sharing dishes, beautifully presented and designed to bring people together.', actions(ask('Private dining', 'Plan your table')), 'Plates in the middle of the table'),
    sec('tint', `${head('Mediterranean Sharing Feast', price(45))}${menus([
      ['Cold mezze', '', [['', ['Hummus', 'Moutabal', 'Tabbouleh', 'Fattoush', 'Olives and flatbreads']]]],
      ['Hot mezze', '', [['', ['Lebanese savoury pastries', 'Grilled halloumi', 'Falafel']]]],
      ['Main courses', '', [['', ['Marinated grilled chicken', 'Beef kafta', 'Lebanese vegetable moussaka']]]],
      ['Accompaniments', '', [['', ['Vermicelli rice', 'Seasonal vegetables', 'Fresh flatbread']]]],
      ['Dessert', '', [['', ["Lebanese baklava or chef's dessert selection"]]]],
    ])}`),
    sec('mid', `${head('Private dining', 'For intimate dinner parties, executive dinners, family celebrations and weddings. From 10 guests, subject to venue.')}${priceTable('Experience, food per person', [['Mediterranean Sharing Feast', 45], ['Classic Three-Course Private Dining', 55], ['Premium Three-Course Private Dining', 65], ['Luxury Four-Course Private Dining', 85]])}<div class="head head--after"><p>Bespoke fine dining is individually quoted.</p><p><b>Private dining prices are for food only.</b> Private chefs, waiting staff, bartenders, transport, crockery, cutlery, glassware, drinks and equipment are quoted separately.</p></div>`),
    sec('tint', `${head('Example premium three-course menu', price(65))}${menus([
      ['Starters', 'Choice of', [['', ['Burrata with heritage tomatoes and basil oil', 'Smoked salmon with lemon and dill', 'Wild mushroom arancini']]]],
      ['Main courses', 'Choice of', [['', ['Slow-braised beef with creamy mashed potatoes, seasonal vegetables and red wine jus', 'Pan-seared salmon with seasonal vegetables', 'Wild mushroom risotto']]]],
      ['Desserts', 'Choice of', [['', ['Chocolate fondant with vanilla ice cream', 'Classic tiramisu', 'Vanilla panna cotta with seasonal berries']]]],
    ])}<div class="head head--after"><p>Premium ingredients such as beef fillet, lobster, rack of lamb and selected seafood may carry a supplement. Menus can be tailored to your preferences and dietary requirements.</p></div>`),
    plan(['Cold mezze', 'From the grill', 'Something sweet'], 'mid'),
  ].join('\n'),
});

/* ================= 5. THE RECEPTION ================= */
page('reception.html', {
  active: 'menus',
  title: 'Canapé, Bowl Food &amp; Drinks Receptions | The Reception',
  desc: `Canapés, bowl food and drinks receptions for 15 to 300 guests. Canapés ${price(26).toLowerCase()}.`,
  body: [
    splitHero('The Reception', 'Elegant bites, beautifully presented food and drinks for memorable occasions.', actions(ask('Networking or drinks reception', 'Plan a reception')), 'Canapés being passed'),
    sec('tint', `${head('Canapé packages', 'For 15 to 300 guests.')}${priceTable('Package, per person', [['Six canapés', 26], ['Eight canapés', 34], ['Ten canapés', 42]])}`),
    sec('mid', `${menus([
      ['Meat and poultry', '', [['', ['Mini beef sliders', 'Marinated chicken skewers', 'Mini chicken shawarma wraps', 'Lebanese meat pastries', 'Beef kafta bites']]]],
      ['Seafood', '', [['', ['King prawn skewers', 'Smoked salmon blinis', 'Smoked salmon and cream cheese bites']]]],
      ['Vegetarian and plant-based', '', [['', ['Tricolore skewers', 'Arancini', 'Croquetas', 'Lebanese cheese cigars', 'Mini vegetable quiches', 'Falafel bites', 'Vegetable spring rolls', 'Onion bhajis', 'Patatas bravas', 'Mini halloumi sliders', 'Lebanese spinach pastries']]], 'Dietary classifications are confirmed according to the ingredients used.'],
    ])}`),
    sec('tint', `${head('Bowl food', 'For networking events and standing receptions where guests want something more substantial.')}${priceTable('Package, per person', [['Three bowls', 30], ['Four bowls', 38]])}<div class="gap"></div>${chips(['Thai green chicken curry with jasmine rice', 'Thai vegetable curry with jasmine rice', 'Penne alla polpette', 'Penne arrabbiata', 'Lebanese chicken and vermicelli rice', 'Beef kafta stew', 'Lebanese vegetable moussaka', 'Moorish vegetable couscous', 'Indian vegetable curry with rice', 'Grilled salmon with seasonal vegetables'])}`),
    sec('mid', `${head('Drinks receptions', `Bespoke drinks packages. A reception with one standard drink per guest is ${price(10).toLowerCase()}.`)}${chips(DRINKS)}<div class="head head--after"><p>${LICENCE}</p>${ask('Networking or drinks reception', 'Ask about drinks')}</div>`),
    plan(['Canapés', 'Bowl food', 'A cocktail station']),
  ].join('\n'),
});

/* ================= 6. THE CELEBRATION ================= */
page('celebration.html', {
  active: 'catering',
  title: 'Wedding &amp; Private Event Catering | The Celebration',
  desc: 'Personalised catering for weddings, birthdays, anniversaries, family gatherings and celebration of life receptions.',
  body: [
    photoHero('The Celebration', "Personalised catering for life's most memorable occasions, tailored to your preferences, dietary requirements and budget.", ask('Birthday or family celebration', 'Plan your celebration'), 'A celebration table'),
    sec('tint', `${head('Suitable for')}${chips(['Weddings', 'Engagement parties', 'Anniversaries', 'Birthdays', 'Family gatherings', 'Christmas celebrations', 'Private parties', 'Celebration of life receptions'])}`),
    sec('mid', `${head('Choose how you eat')}${cards([
      { image: 'Sharing feast', title: 'Sharing feasts and formal dining', sub: price(45), body: 'Mediterranean sharing feasts and three or four course dining. Food only; staff and equipment quoted separately.', buttons: btn('See The Long Table', 'long-table.html') },
      { image: 'Themed buffet', title: 'Themed buffets', sub: price(24), body: 'Italian, Lebanese, Asian, Mediterranean, British and plant-based.', buttons: btn('See the buffets', 'working-lunch.html#buffets') },
      { image: 'Canapé reception', title: 'Canapés and bowl food', sub: price(26), body: 'For standing receptions and drinks.', buttons: btn('See The Reception', 'reception.html') },
    ], 3)}`),
    split('tint', { title: 'Staffed, from setup to clearing', body: '<p>Choose delivery with setup, part-staffed service or a fully staffed team with private chefs, waiting staff and bartenders.</p>', list: ['<b>Notice:</b> private parties 5 to 7 days; weddings preferably four weeks or more.', '<b>Deposit:</b> a proposed 30% to secure private events.', '<b>Tastings:</b> complimentary for qualifying weddings and substantial celebrations.'], buttons: actions(btn('Service levels', 'events.html#help'), btn('Deposits and terms', 'pricing.html#terms', 'line')), image: 'Our team serving at a private event' }),
    plan(['A wedding table', 'A birthday at home', 'A family gathering'], 'mid'),
  ].join('\n'),
});

/* ================= ENQUIRY / CONTACT ================= */
const field = (name, label, attrs = '', cls = '') => `<label class="field ${cls}"><span>${label}</span><input name="${name}" ${attrs}></label>`;
const select = (name, label, opts) => `<label class="field"><span>${label}</span><select name="${name}"><option value="">Choose one</option>${opts.map((o) => `<option>${o}</option>`).join('')}</select></label>`;
page('enquiry.html', {
  active: 'enquiry', module: true,
  title: 'Catering Enquiry | The Reach Catering Co.',
  desc: 'Request a catering quotation. We aim to reply by the next working day.',
  body: [
    splitHero('Tell us about your event', `We aim to reply by the next working day, and you'll have a named point of contact for your menu, quotation and event. Urgent or last-minute? Call <a href="${TEL}">${PHONE}</a>.`, '', 'Plates ready to leave the kitchen'),
    sec('white', '<ul class="strip"><li><b>5 to 300+</b><span>guests</span></li><li><b>Next working day</b><span>reply</span></li><li><b>Five service levels</b><span>collection to fully staffed</span></li><li><b>West and Central London</b><span>and further by arrangement</span></li></ul>', 's--tight'),
    sec('mid', `<div class="formcard" data-reveal><h2>Request a quotation</h2><p>Tell us the date, the headcount and the mood.</p>
<form id="contact-form" class="form" novalidate>
  <div class="form__grid">
    ${field('name', 'Name *', 'autocomplete="name" required maxlength="100"')}
    ${field('email', 'Email *', 'type="email" autocomplete="email" required maxlength="200"')}
    ${field('phone', 'Phone *', 'type="tel" autocomplete="tel" required maxlength="40"')}
    ${field('company', 'Company (optional)', 'autocomplete="organization" maxlength="120"')}
    ${field('date', 'Date', 'type="date"')}
    ${field('guests', 'Headcount (range fine)', 'maxlength="40"')}
    ${field('venue', 'Venue or postcode', 'maxlength="160"')}
    ${select('event', 'Type', ['Office lunch', 'Meeting', 'Breakfast', 'Conference or exhibition', 'Product launch', 'Networking or drinks reception', 'Birthday or family celebration', 'Private dining', 'Wedding', 'Christmas party', 'Regular weekly catering', 'Celebration of life', 'Other'])}
    ${select('service', 'Service', ['Collection', 'Delivery', 'Delivery with buffet setup', 'Part-staffed', 'Fully staffed', 'Not sure yet'])}
    ${field('budget', 'Budget range (optional)', 'maxlength="80"')}
    ${field('dietary', 'Dietary needs and allergies', 'maxlength="300"', 'field--wide')}
    <label class="field field--wide"><span>Anything else</span><textarea name="message" rows="4" maxlength="2000"></textarea></label>
  </div>
  <label class="check"><input type="checkbox" name="consent" required> <span>I agree The Reach Catering Co. can use these details to answer my enquiry. <a href="${SITE}privacy-policy">Privacy Policy</a></span></label>
  <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <button class="b" type="submit">Send enquiry</button>
  <p class="form__status" id="form-status" role="status" aria-live="polite"></p>
</form></div>`),
    sec('mid', `${head('Talk to the kitchen.', '', 'Contact')}<ul class="ways"><li data-reveal><h3>Phone</h3><p><a href="${TEL}">${PHONE}</a></p><p>${C('catering phone number')}</p></li><li data-reveal><h3>Email</h3><p><a href="mailto:${EMAIL}">${EMAIL.replace('@', '@<wbr>')}</a></p><p>${C('email address once the mailbox is tested')}</p></li><li data-reveal><h3>Where we are</h3><p>Goldhurst House, Parr's Way, London W6 9AN</p><p><a class="arrow" href="https://www.google.com/maps/search/?api=1&query=Goldhurst+House+Parr%27s+Way+London+W6+9AN">Map</a></p></li><li data-reveal><h3>Enquiry hours</h3><p>${HOURS}</p><p>${C('hours')}</p></li></ul>`),
    quotes(),
  ].join('\n'),
});

/* ================= PRICING + HOW TO ORDER ================= */
page('pricing.html', {
  active: 'resources',
  title: 'Catering Prices &amp; How to Order | The Reach Catering Co.',
  desc: 'Starting prices per person, delivery charges, minimum orders, deposits and cancellation terms.',
  body: [
    subnav('Prices &amp; how to order', [['#prices', 'Prices'], ['#delivery', 'Delivery'], ['#book', 'How to book'], ['#terms', 'Terms']]),
    splitHero('Prices, plainly', "You'll know the cost before you commit, and what it covers.", actions(ask()), 'A priced platter'),
    sec('tint', `${head('Starting prices', 'Per person.')}${priceTable('Package', START)}<div class="head head--after"><p>${PRICE_NOTE}</p><p>Preferential rates are available for large corporate bookings and regular catering orders.</p><p>${C('final menu prices')}</p></div>`, '', 'prices'),
    sec('mid', `${head('Delivery areas and charges', 'Our main areas are West and Central London, including Hammersmith, Fulham, Chiswick, Kensington, Chelsea and Shepherd\'s Bush. Greater London and beyond by arrangement.')}${table(['Area', 'From, excl. VAT', 'Inc. VAT'], [...DELIVERY.map(([a, n]) => [a, money(n), inc(n)]), ['Outside London', 'Bespoke quotation', '']])}<div class="head head--after"><p>Additional transport, parking, congestion charges and equipment collection may apply.</p><p>${C('proposed delivery charges')}</p></div>`, '', 'delivery'),
    sec('tint', `${head('Minimum order values')}${table(['Service', 'Excl. VAT', 'Inc. VAT'], MINIMUMS.map(([a, n]) => [a, money(n), inc(n)]))}<div class="head head--after"><p>${C('proposed minimum orders')}</p></div>`),
    sec('mid', `${head('Service levels', '')}${steps(FORMATS, 3)}<div class="head head--after"><p>${C('proposed staffing and private chef rates')}</p></div>`),
    sec('tint', `${head('How to book')}${steps([['Enquire', 'Form or phone. We aim to reply by the next working day.'], ['Receive your quotation', 'Built around your menu, numbers, location and service level.'], ['Confirm', 'Deposit, full payment or a purchase order, depending on the booking.'], ['Final numbers', 'By the deadline for your event size.'], ['We deliver or serve', 'As agreed.']], 3)}${after(ask())}`, '', 'book'),
    sec('mid', `${head('Notice we need', 'Same-day and last-minute catering may be available for selected menus, subject to the kitchen.')}${table(['Order', 'Notice'], NOTICE)}`),
    sec('tint', `${head('Final guest numbers')}${table(['Event size', 'Needed by'], [['Up to 30 guests', '3 working days before'], ['31–100 guests', '5 working days before'], ['Over 100 guests', '7 working days before']])}<div class="head head--after"><p>Increases may be accommodated subject to availability. Reductions after the deadline may still be charged at the confirmed number.</p></div>`, '', 'terms'),
    sec('mid', `${head('Deposits and cancellation', 'Private events: a proposed 30% deposit secures the booking, with the balance due seven days before. Small orders may need full payment on confirmation. Approved corporate clients may confirm with an official purchase order.')}${table(['Cancellation notice (larger events)', 'Proposed charge'], [['More than 30 days', 'Reasonable committed costs'], ['15–30 days', 'Up to 30%'], ['7–14 days', 'Up to 50%'], ['Less than 7 days', 'Up to 100%']])}<div class="head head--after"><p>${C('deposit, cancellation and payment terms, subject to final review')}</p></div>`),
    sec('tint', boxes([['Payment', 'Debit and credit cards, bank transfers, secure payment links and corporate invoices. Approved corporate customers may be offered 14-day terms, with 30 days by prior agreement.'], ['Tastings', `${TASTING} ${C('proposed tasting policy')}`]])),
    panel('Tell us the date, the headcount and the mood.', "We'll tell you what we can do, and what it costs, plainly.", actions(ask(), btn(`Call ${PHONE}`, TEL, 'line')), 'A single plate, shot from above'),
  ].join('\n'),
});

/* ================= ABOUT ================= */
page('about.html', {
  active: 'about',
  title: 'About The Reach Catering Co. | From Fulham Reach',
  desc: 'Born from The Reach Riverside, our independent restaurant on the Thames in Fulham Reach.',
  body: [
    photoHero('From our restaurant kitchen to your table', 'The Reach Catering Co. was born from The Reach Riverside, our independent restaurant on the banks of the Thames in Fulham Reach, West London, which opened in December 2025.', '', 'The restaurant and the river'),
    band('mid', 'Beyond our restaurant walls', 'Drawing on years of experience in hospitality and restaurant operations, we wanted to bring the same quality of food, warm hospitality and attention to detail beyond our restaurant walls.'),
    sec('tint', cards([{ wide: true, image: 'Our catering at a client event', title: 'The same approach, every time', body: 'From intimate business meetings and working lunches to large corporate conferences, drinks receptions and private celebrations: freshly prepared food, thoughtful presentation and genuinely personal service.<br><br>Today we bring restaurant-quality catering to offices, homes and event spaces across London, wherever you choose to gather.', buttons: ask() }], 1)),
    sec('white', `${head('Why choose us')}${boxes(WHY, 3)}`),
    sec('tint', `${head('The people', C('owner, hosts, head chef and catering lead: names, photos and consent'))}<ul class="team">${['Owner', 'Host', 'Head chef', 'Catering lead'].map((r) => `<li data-reveal>${ph('Portrait: ' + r.toLowerCase(), 'team__ph')}<h3>${C('name')}</h3><p class="card__sub">${r}</p></li>`).join('')}</ul>`),
    split('mid', { title: 'Where we cook', body: `<p>Our food is freshly prepared in the professional restaurant kitchen at The Reach Riverside, Goldhurst House, Parr's Way, W6 9AN, and transported with appropriate food transport equipment and temperature-control procedures.</p><p>${C('food business registration and external catering arrangements')}</p>`, image: 'The kitchen at Goldhurst House' }),
    quotes(),
    closing('Come for lunch, then ask us about your event.', 'The Riverside Lunch, Mon to Fri, 12 to 3pm: two courses £23.50.', actions(btn('Book lunch', TEL), ask('', 'Ask about catering', 'line')), ['Lunch by the river', 'The dining room', 'The team']),
  ].join('\n'),
});

/* ================= CLIENTS & EVENTS ================= */
page('clients.html', {
  active: 'about',
  title: 'Our Clients &amp; Events | The Reach Catering Co.',
  desc: 'Conferences, breakfasts, buffets, receptions and staffed events catered by The Reach Catering Co.',
  body: [
    photoHero('Our clients &amp; events', 'Full-day corporate conferences, breakfast catering, hot buffet lunches, afternoon refreshments, drinks receptions, canapés, bowl food and professionally staffed events.', ask(), 'Our event photo: a full room'),
    sec('tint', `${head('Events we have catered')}${cards(['Full-day corporate conferences', 'Breakfast catering', 'Hot buffet lunches', 'Afternoon refreshments', 'Drinks receptions, canapés and bowl food', 'Professionally staffed events'].map((t) => ({ image: 'Our event photo: ' + t.toLowerCase(), title: t, body: C('short case study, with permission') })), 3)}`),
    sec('mid', `${head('Who we have worked with', C('client names and logos, once permission is given'))}<ul class="trio">${[1, 2, 3].map(() => `<li class="trio__i" data-reveal>${ph('Client logo, with permission')}</li>`).join('')}</ul>`),
    quotes(),
    plan(['A conference', 'A buffet lunch', 'A reception']),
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
      ['Who are you?', 'The catering company born from The Reach Riverside, our independent restaurant on the Thames in Fulham Reach.'],
      ['What do you cook?', 'Breakfasts, working lunches, hot buffets, sharing feasts, private dining, canapés and bowl food. See the <a href="menus.html">menus</a>.'],
      ['Where do you cover?', 'Mainly West and Central London. Greater London and outside London by arrangement.'],
      ['How many people can you feed?', 'From 5 for office meetings and breakfasts, up to 300 and more by arrangement.'],
      ['Can we taste before booking?', TASTING],
    ]),
    group('tint', 'Booking and changes', [
      ['How much notice do you need?', 'Small office orders 24 to 48 hours; larger office orders 48 to 72; private parties 5 to 7 days; large corporate events 7 to 14 days; weddings preferably four weeks or more.'],
      ['How fast will you reply?', 'We aim to reply by the next working day. If it is urgent, please phone.'],
      ['When do you need final numbers?', '3 working days before for up to 30 guests, 5 for 31 to 100, 7 for more than 100.'],
      ['What if we cancel?', 'See <a href="pricing.html#terms">deposits and cancellation</a>.'],
      ['How do we pay?', 'Debit and credit cards, bank transfer, secure payment links or corporate invoice.'],
      ['Is VAT included?', 'We show prices both excluding and including VAT.'],
    ]),
    group('tint', 'Service', [
      ['Do you provide staff?', 'Yes. Part-staffed and fully staffed service, or delivery with buffet setup. See <a href="events.html#help">service levels</a>.'],
      ['Plates, cutlery, serveware?', 'Standard food packaging is included where appropriate. Crockery, cutlery, glassware and equipment are available at extra cost.'],
      ['Can you provide drinks or a bar?', `Yes, including cocktail stations. ${LICENCE}`],
      ['What if something goes wrong?', 'Confirmed bookings get a direct number for their event coordinator.'],
    ]),
    group('tint', 'Food and diets', [
      ['Vegetarian and vegan?', 'Yes, with advance notice.'],
      ['Halal / kosher?', 'Halal meat options may be available, subject to supplier certification and confirmation. Our kitchen is not halal-certified, and we do not offer kosher-certified catering.'],
      ['Can you guarantee allergen-free?', 'No. See the <a href="allergens.html">allergens page</a>.'],
      ['Do you do Christmas catering?', `${XMAS} ${XMAS_ORDER}`],
    ]),
    panel('Talk to the kitchen.', 'Tell us the date, the headcount and the mood.', actions(ask(), btn(`Call ${PHONE}`, TEL, 'line')), 'A single plate, shot from above'),
  ].join('\n'),
});

/* ================= ALLERGENS ================= */
const ALL = ['Celery', 'Cereals containing gluten', 'Crustaceans', 'Eggs', 'Fish', 'Lupin', 'Milk', 'Molluscs', 'Mustard', 'Peanuts', 'Sesame', 'Soybeans', 'Sulphur dioxide and sulphites', 'Tree nuts'];
page('allergens.html', {
  active: 'resources',
  title: 'Allergens &amp; Dietary Requirements | The Reach Catering Co.',
  body: [
    splitHero("Everyone eats. Here's how we plan for it.", 'We accommodate vegetarian, vegan and other dietary requirements with advance notice, and provide allergen information for our menus.', actions(ask('', 'Tell us your needs')), 'Labelled dishes'),
    band('tint', 'The straight bit', `We take care, and we can't promise any dish is free of every trace. Tell us about allergies and dietary requirements before you confirm your order. ${C('wording with the kitchen and environmental health officer')}`),
    sec('mid', `${head('How we handle it', C('our allergen management procedures'))}${steps([['Allergen information', 'Provided for our menus.'], ['Labelling', 'Food and allergen labelling with our setup service.'], ['Told early', 'Requirements confirmed before your order.']], 3)}`),
    sec('tint', `${head('The 14 allergens', '', 'UK law')}<ul class="allergens">${ALL.map((a) => `<li data-reveal>${a}</li>`).join('')}</ul>`),
    sec('white', boxes([['Halal', 'Halal meat options may be available, subject to supplier certification and confirmation. Our kitchen is not halal-certified.'], ['Kosher', 'We do not offer kosher-certified catering.']])),
    dietary('tint'),
  ].join('\n'),
});

/* ================= RESPONSIBLE ================= */
page('responsible.html', {
  active: 'about',
  title: 'Sustainability &amp; Responsible Catering | The Reach Catering Co.',
  body: [
    photoHero('Responsible catering', "We'd rather list a few real things than thirty promises.", '', 'Produce arriving at the kitchen'),
    sec('mid', `${head('What we commit to', C('each commitment matches how we actually work'))}${steps([['Less waste', 'Preparing food to confirmed guest numbers.'], ['More plants', 'A wide selection of vegetarian and plant-based dishes.'], ['Reusables', 'Reusable crockery, glassware and serving equipment where appropriate.'], ['Fewer journeys', 'Consolidating deliveries where practical.'], ['Packaging', 'Choosing recyclable food packaging where suitable.']], 3)}`),
    panel('Need documents for procurement?', `Ask us about hygiene, insurance, food safety and allergen documentation. ${C('documents gathered and verified')}`, actions(ask('', 'Talk to the kitchen')), 'The kitchen, tidy and ready'),
  ].join('\n'),
});

/* ================= RESOURCES + GUIDES + JOURNAL ================= */
page('resources.html', {
  active: 'resources',
  title: 'Catering Guides | The Reach Catering Co.',
  body: [
    photoHero('Helpful, not salesy', 'Short guides for whoever is booking the food.', '', 'Someone planning a lunch order'),
    sec('tint', `${cards([
      { image: 'An order being packed', title: 'How to order', body: 'Enquire, receive your quotation, confirm.', buttons: btn('How to order', 'pricing.html#book') },
      { image: 'A caterer answering questions', title: 'Choosing a caterer', body: 'Seven things worth asking.', buttons: btn('Read the guide', 'choosing-a-caterer.html') },
      { image: 'Labelled dishes', title: 'Dietary and allergens', body: 'How we plan for it.', buttons: btn('See allergen information', 'allergens.html') },
    ], 3)}${cards([
      { wide: true, image: 'A question over lunch', title: 'FAQs', body: 'Getting started, booking and changes, service, food and diets.', buttons: btn('Read the FAQs', 'faq.html') },
      { wide: true, image: 'Behind the pass', title: 'Journal', body: 'Ordering lunch, portions, receptions and Christmas.', buttons: btn('Read the journal', 'journal.html') },
    ], 1)}`),
    plan(['Dips and bread', 'From the grill', 'Salads']),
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
    panel('Talk to the kitchen.', 'Tell us the date, the headcount and the mood.', actions(ask()), 'A single plate, shot from above'),
  ].join('\n'),
});

const posts = [
  ['How much food for 20? 40? 80?', 'Portion guidance for sharing plates, so nobody goes hungry or throws it away.'],
  ['The case for plates in the middle of the table', 'Why sharing makes a meeting lunch livelier than boxes at desks.'],
  ['A canapé reception, step by step', 'Pieces per head, timing, and the drinks-first twenty minutes.'],
  ['Christmas for the office, planned in October', 'Dates, dietary collection, what to decide first.'],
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
    panel('Ready?', "Tell us the date, the headcount and the mood. We'll quote plainly.", actions(ask()), 'A single plate, shot from above'),
  ].join('\n'),
});

page('404.html', {
  title: 'Page not found | The Reach Catering Co.',
  body: band('mid', "Wrong turn. The river's this way.", '', btn('Home', 'index.html')).replace('<h2>', '<h1>').replace('</h2>', '</h1>').replace('<p></p>', ''),
});

/* ---------------- sitemap ---------------- */
const urls = PAGES.filter((f) => f !== '404.html').map((f) => (f === 'index.html' ? '' : f));
writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>2026-11-27</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('Built', PAGES.length, 'pages');
