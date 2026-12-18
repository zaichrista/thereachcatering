// Builds every page in deploy/ from one set of shared parts (header, footer, section patterns).
// Run after editing copy:        node scripts/build-pages.mjs
// Client-facing preview build:   PREVIEW=1 node scripts/build-pages.mjs  (the normal build hides open notes)
// Sources: the client's "Website Development – Business Information, Menus, Pricing & Operations" answers,
// over The_Reach_Catering_Co_Website_Copy_Draft_1.md. Anything still open is written C('...') and highlighted.
// Deliberately NOT published: internal portion guidelines, hygiene rating,
// insurance or certification claims. The journal, responsible catering and clients pages are held back until written.
import { writeFileSync, readFileSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import legalPages from './legal-pages.mjs';
import { PHOTOS, ALT } from './photo-map.mjs';
const META = JSON.parse(readFileSync(new URL('./photos.json', import.meta.url), 'utf8'));

const OUT = new URL('../deploy/', import.meta.url);
const SITE = 'https://www.thereachcatering.com/';
const V = '20261218a';
const NAME = 'The Reach Catering Co.';
// Picture shown when a page is shared (WhatsApp, LinkedIn, Facebook, X).
const SHARE_PHOTO = 'dips';
const SHARE = `${SITE}images/photos/${SHARE_PHOTO}-1600.webp`;
const LASTMOD = new Date().toISOString().slice(0, 10);
const TAGLINE = 'Restaurant-quality catering. Wherever you gather.';
const PHONE = '07501 283001';
const TEL = 'tel:+447501283001';
const EMAIL = 'info@thereachcatering.com';
const C = (t) => `[CONFIRM: ${t}]`;
const BOOK = 'https://www.thereachriverside.com/booking';
const HOURS = 'Monday–Friday: 9am–6pm<br>Saturday: 10am–4pm<br>Sunday: by arrangement';

/* ---------------- prices (all supplied excluding VAT) ---------------- */
const VAT = 1.2;
const money = (n) => '£' + (Number.isInteger(n) ? n.toLocaleString('en-GB') : n.toFixed(2));
const inc = (n) => money(Math.round(n * VAT * 100) / 100);
const price = (n, unit = 'per person') => `From ${money(n)} ${unit} + VAT (${inc(n)} inc. VAT)`;
const slot = (name) => (name ? ` data-slot="${name}"` : '');
const priceTable = (first, rows, name) => `<div class="table" data-reveal><table><thead><tr><th scope="col">${first}</th><th scope="col">From, excl. VAT</th><th scope="col">Inc. VAT</th></tr></thead><tbody${slot(name)}>${rows.map(([t, n]) => `<tr><td>${t}</td><td>${money(n)}</td><td>${inc(n)}</td></tr>`).join('')}</tbody></table></div>`;
const table = (cols, rows, name) => `<div class="table" data-reveal><table><thead><tr>${cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody${slot(name)}>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const PRICE_NOTE = 'All menu prices are starting prices per person for the food and drinks listed. Delivery, staffing, private chefs, crockery, cutlery, glassware, drinks and equipment are quoted separately unless included. Menus are subject to seasonal availability and advance confirmation.';

/* ---------------- small parts ---------------- */
const btn = (label, href, kind = '') => `<a class="b${kind ? ' b--' + kind : ''}" href="${href}">${label}</a>`;
const actions = (...a) => `<div class="actions">${a.join('')}</div>`;
const CTA = 'Request a proposal';
const ask = (type = '', kind = '') => btn(CTA, 'enquiry.html' + (type ? '?type=' + encodeURIComponent(type) : ''), kind);
// An image space: the photo named in photo-map.mjs, or a visible placeholder if there is none yet.
const SIZES = [[/phero/, '100vw'], [/drop__ph/, '80px'], [/panel__ph|dishes/, '300px'], [/.*/, '(max-width: 699px) 100vw, 50vw']];
const ph = (label, cls = '') => {
  const hit = PHOTOS[label];
  if (!hit) return `<div class="ph ${cls}" role="img" aria-label="Image placeholder: ${label}"><span><b>Image</b>${label}</span></div>`;
  const [name, focus = '50% 50%'] = hit, m = META[name];
  const sizes = SIZES.find(([re]) => re.test(cls))[1];
  const thumb = /drop__ph/.test(cls);
  return `<div class="ph ph--photo ${cls}"><img src="images/photos/${name}-${m.widths.find((w) => w >= 960) || m.w}.webp" srcset="${m.widths.map((w) => `images/photos/${name}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${thumb ? '' : ALT[name]}" style="object-position:${focus}" ${/phero/.test(cls) ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
};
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
const menus = (list, cols = 3, name) => `<div class="mcards mcards--${cols}"${slot(name)}>${list.map(([t, p, groups, note, id]) => `<article class="mc"${id ? ` id="${id}"` : ''} data-reveal><h3>${t}</h3>${p ? `<p class="mc__price">${p}</p>` : ''}${groups.map(([g, items]) => `${g ? `<h4>${g}</h4>` : ''}${ul(items)}`).join('')}${note ? `<p class="mc__note">${note}</p>` : ''}</article>`).join('')}</div>`;
const chips = (items, name) => `<ul class="chips"${slot(name)}>${items.map((i) => `<li data-reveal>${i}</li>`).join('')}</ul>`;
const panel = (title, body, buttons, image) =>
  sec('white', `<div class="panel" data-reveal><div class="panel__text"><h2>${title}</h2><p>${body}</p>${buttons}</div>${image && (PREVIEW || PHOTOS[image]) ? ph(image, 'panel__ph') : ''}</div>`);
const acc = (qa) => `<div class="acc">${qa.map(([q, a]) => `<details data-reveal><summary><span>${q}</span><em aria-hidden="true"></em></summary><div class="acc__a"><p>${a}</p></div></details>`).join('')}</div>`;
const closing = (title, body, buttons, images, tone = 'tint') =>
  sec(tone, `${head(title)}<div class="trio">${images.map((i) => `<div class="trio__i" data-reveal>${ph(i)}</div>`).join('')}</div><div class="head head--after" data-reveal><p>${body}</p>${buttons}</div>`, 'closer');
const plan = (images, tone = 'tint') => closing("Let's plan your next event", 'Whether you are organising a working lunch for ten guests, a conference for hundreds or an intimate celebration at home, we would love to hear from you. Tell us your requirements for a personalised quotation.', actions(ask(), btn(`Call ${PHONE}`, TEL, 'line')), images, tone);
// Customer reviews, carried over word for word from the previous website.
const REVIEWS = [
  ['The food was exceptional, and the team were professional, attentive and very accommodating of our dietary requirements. Everything was well organised, and they were wonderfully flexible when we needed to reschedule our celebration.', 'Marsha Hernandez', 'Birthday Celebration'],
  ['Delicious food, beautifully presented, with excellent service throughout. The team were incredibly professional and organised, managing every detail and keeping everything running smoothly, even with a tight schedule.', 'Stephanie from London', 'Group Event'],
  ['A wonderful experience from start to finish. The food was fresh and beautifully presented, and the team looked after everything so seamlessly. It made the whole evening feel effortless.', 'Amelia Harrisson', 'Business Dinner'],
];
const quotes = (tone = 'white') => sec(tone, `${head('What our clients say')}
<div class="quotes">${REVIEWS.map(([q, n, o]) => `<figure class="quote" data-reveal><p class="stars" aria-hidden="true">★★★★★</p><blockquote>“${q}”</blockquote><figcaption><b>${n}</b><span>${o}</span></figcaption></figure>`).join('')}</div>`);

// Icons from Lucide (lucide.dev), ISC licence, copied unchanged: see deploy/lucide-LICENSE.txt.
const ICONS = {
  veg: '<path d="M15 16a1 1 0 0 0-7-7q-4 4-5.987 12.385a.5.5 0 0 0 .602.602Q11 20 15 16l-3-3" /><path d="M15 9q4 4 7 0-3-4-7 0 4-4 0-7-4 3 0 7" /><path d="m8 15-2.58-2.58" />', // carrot
  vegan: '<path d="M16 8q6 0 6-6-6 0-6 6" /><path d="M17.41 3.59a10 10 0 1 0 3 3" /><path d="M2 2a26.6 26.6 0 0 1 10 20c.9-6.82 1.5-9.5 4-14" />', // vegan
  other: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" />', // utensils
  list: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" />', // clipboard-check
  early: '<path d="M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z" /><path d="M20 16a8 8 0 1 0-16 0" /><path d="M12 4v4" /><path d="M10 4h4" />', // concierge-bell
};
const icons = (list) => `<ul class="icons">${list.map(([i, t]) => `<li data-reveal><span class="icons__i"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[i]}</svg></span><b>${t}</b></li>`).join('')}</ul>`;
const DIET = [['veg', 'Vegetarian'], ['vegan', 'Vegan'], ['other', 'Other dietary needs'], ['list', 'Allergen information'], ['early', 'Tell us early']];
const dietary = (tone = 'white') => sec(tone, `${head('Everyone eats', 'We accommodate vegetarian, vegan and other dietary requirements with advance notice, and provide allergen information for our menus. Tell us about allergies before you confirm your order.', 'Dietary and allergens')}${after(btn('Dietary and allergens', 'allergens.html'))}${icons(DIET)}`);

// Every page except home opens in the heavy lettering of the closing line, in sentence case.
const hero = (title, body, buttons, image) => `<section class="bhero"><div class="wrap"><h1><span>${title}</span></h1><div class="bhero__row"><p>${body}</p>${buttons || ''}</div>${image ? ph(image, 'phero__ph bhero__ph') : ''}</div></section>`;
const photoHero = hero, splitHero = hero;
const band = (tone, title, body, buttons = '') => sec(tone, `<div class="head" data-reveal><h2>${title}</h2><p>${body}</p>${buttons}</div>`);

/* ---------------- the five services ---------------- */
const SERVICES = [
  ['breakfast.html', 'Breakfast', 'Pastries, yoghurt pots, fruit and coffee to start the day.', 'Breakfast pastries, yoghurt pots and fruit', 'Breakfast'],
  ['mid-morning.html', 'Mid-morning', 'Coffee, tea, pastries and sweet treats between meetings.', 'Coffee service', 'Meeting'],
  ['lunch.html', 'Lunch', 'Working lunches and hot buffets, set up where you are.', 'A hot buffet set up in an office', 'Office lunch'],
  ['canapes.html', 'Canapés', 'Bites, bowl food and drinks for receptions and networking.', 'Canapés being passed', 'Networking or drinks reception'],
  ['dinner.html', 'Dinner', 'Sharing feasts and served courses for the evening.', 'A Mediterranean sharing feast', 'Private dining'],
];
const services = (skip = '') => `<ul class="svcs svcs--${skip ? 4 : 5}">${SERVICES.filter((s) => s[1] !== skip).map(([h, t, d, image]) => `<li data-reveal><a class="svc" href="${h}">${ph(image, 'svc__ph')}<h3>${t}</h3><p>${d}</p></a></li>`).join('')}</ul>`;
// Detail that most visitors do not need stays folded, so each page is short.
const folds = (tone, list, id = '') => sec(tone, `<div class="folds">${list.map(([t, html]) => `<details class="fold"><summary>${t}</summary><div class="fold__in">${html.replace(/^<section[^>]*><div class="wrap">/, '').replace(/<\/div><\/section>$/, '')}</div></details>`).join('')}</div>`, 's--tight', id);
const more = (current) => sec('mid', `${head('Also on the table')}${services(current)}`);

const NAV = [
  { key: 'catering', label: 'Catering', href: 'catering.html', drop: [
    ['catering.html#day', 'Cater by time of day', 'Breakfast, mid-morning, lunch, canapés and dinner.'],
    ['events.html', 'Cater by event', 'Conferences, launches, parties and weddings.'],
  ] },
  { key: 'about', label: 'About', href: 'about.html' },
  { key: 'resources', label: 'Resources', href: 'resources.html', drop: [
    ['pricing.html', 'Prices &amp; how to order', 'Starting prices, delivery and terms.'],
    ['allergens.html', 'Dietary &amp; allergens', 'Everyone eats.'],
    ['faq.html', 'FAQs', 'Getting started, booking, service, food.'],
    ['choosing-a-caterer.html', 'Choosing a caterer', 'Seven things worth asking.'],
  ] },
  { key: 'enquiry', label: 'Contact', href: 'enquiry.html' },
];
const WORDMARK = '<a class="mark" href="index.html" aria-label="The Reach Catering Co., home"><span class="mark__t">the</span><span class="mark__r">REACH</span><span class="mark__c">catering co.</span></a>';

const OCCASIONS = [['office-catering.html', 'Office catering'], ['conference.html', 'Conference catering'], ['weddings.html', 'Wedding catering']];

const header = (active, home) => `<header class="hdr${home ? ' hdr--home' : ''}"><div class="wrap hdr__in">
  ${home ? '' : WORDMARK}
  <div class="hdr__right">
    <a class="hdr__cta" href="enquiry.html">Request a proposal</a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
    <nav class="nav" id="nav" aria-label="Main"><ul>${NAV.map((n) => `<li class="nav__i${n.drop ? ' has-drop' : ''}"><a class="nav__a" href="${n.href}"${n.key === active ? ' aria-current="true"' : ''}>${n.label}</a>${n.drop ? `<button class="nav__t" type="button" aria-expanded="false" aria-label="${n.label} menu"></button><div class="drop"><ul>${n.drop.map(([h, t, d]) => `<li><a href="${h}">${ph(t, 'drop__ph')}<span><b>${t}</b><small>${d}</small></span></a></li>`).join('')}</ul></div>` : ''}</li>`).join('')}</ul></nav>
  </div>
</div></header>`;

const subnav = (title, links) => `<div class="sub"><div class="wrap sub__in"><p>${title}</p><nav aria-label="${title}">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a class="b b--sm" href="enquiry.html">Request a proposal</a></nav></div></div>`;

const link = (h, t) => `<li><a href="${h}">${t}</a></li>`;
// "Who's hungry?" banner, deep red footer, then the closing line the footer scrolls up off.
const footer = `<section class="hungry" aria-label="Who's hungry?"><p class="hungry__t">Who&rsquo;s hungry?</p><a class="btn" href="enquiry.html">Request a proposal</a></section>
  <footer class="ftr">
  <div class="ftr__cols">
    <div><h3>Find us in Hammersmith</h3><address>Goldhurst House, Parr's Way<br>London W6 9AN</address><p><a href="${TEL}">${PHONE}</a><br><a href="mailto:${EMAIL}">${EMAIL}</a></p></div>
    <div><h3>Enquiry hours</h3><p>${HOURS}</p><p>Events and deliveries can run outside these hours.</p></div>
    <div><h3>Catering</h3><ul>${SERVICES.map(([h, t]) => link(h, t)).join('')}${link('events.html', 'Events')}${OCCASIONS.map(([h, t]) => link(h, t)).join('')}</ul></div>
    <div><h3>About</h3><ul>${link('about.html', 'Our story')}${link('pricing.html', 'Prices &amp; terms')}${link('faq.html', 'FAQs')}${link('enquiry.html', 'Request a proposal')}</ul></div>
  </div>
  <ul class="ftr__legal">
    <li><a href="accessibility.html">Accessibility</a></li>
    <li><a href="privacy-policy.html">Privacy Policy</a></li>
    <li><a href="terms.html">Terms</a></li>
    <li><a href="cookies.html">Cookie Policy</a></li>
    <li>© 2026 ${NAME}</li>
  </ul>
</footer>
  <div class="closing"><p class="closing__t"><span>Catering, done right.</span></p></div>`;

/* ---------------- document ---------------- */
// Wrap every placeholder that sits in page text (never inside tags, <head> or <script>) in a visible mark.
const mark = (html) => html.split(/(<script[\s\S]*?<\/script>|<[^>]+>)/).map((part, i) =>
  i % 2 ? part : part.replace(/\[(?:CONFIRM[^\]]*|name|role\/occasion)\]/g, '<mark class="tbc">$&</mark>')).join('');
const plain = (s) => s.replace(/"/g, '&quot;');
// PREVIEW=1 shows open notes as short "To confirm" labels. The normal (release) build leaves them out.
const PREVIEW = process.env.PREVIEW === '1';
const tidy = (html) => html
  .replace(/\[CONFIRM: ([^\]]*)\]/g, (_, n) => `[To confirm: ${n}]`);
const omit = (html) => html.replace(/\s*\[CONFIRM: [^\]]*\]/g, '').replace(/<p>\s*<\/p>/g, '');

/* ---------------- structured data (no prices: the owner edits those in the dashboard) ---------------- */
const BIZ = SITE + '#business';
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const business = {
  '@type': 'CateringBusiness', '@id': BIZ, name: NAME, slogan: TAGLINE, url: SITE,
  telephone: TEL.slice(4), email: EMAIL, image: SHARE,
  address: { '@type': 'PostalAddress', streetAddress: "Goldhurst House, Parr's Way", addressLocality: 'London', postalCode: 'W6 9AN', addressCountry: 'GB' },
  areaServed: ['Hammersmith', 'Fulham', 'Chiswick', 'Kensington', 'Chelsea', "Shepherd's Bush", 'West London', 'Central London'],
  servesCuisine: ['Mediterranean', 'Lebanese', 'Italian', 'British'],
  parentOrganization: { '@type': 'Restaurant', name: 'The Reach Riverside', url: 'https://www.thereachriverside.com/' },
};
function schema(url, title, { home, service, faq }) {
  const graph = [home ? business : { '@type': 'CateringBusiness', '@id': BIZ, name: NAME, url: SITE, telephone: TEL.slice(4) }];
  if (!home) graph.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', SITE], [text(title.split(' | ')[0]), url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  if (service) graph.push({ '@type': 'Service', name: service, serviceType: service, url, provider: { '@id': BIZ }, areaServed: business.areaServed });
  if (faq) graph.push({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: text(q), acceptedAnswer: { '@type': 'Answer', text: text(a) } })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function page(file, { title, desc, active = '', body, home = false, module = false, service, faq }) {
  const here = (part) => (body.includes('id="proposal"') && file !== 'enquiry.html' ? part.replace(/(class="(?:hdr__cta|btn)" href=")enquiry\.html"/g, '$1#proposal"') : part);
  const url = SITE + (home ? '' : file);
  const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  ${desc ? `<meta name="description" content="${plain(desc)}">` : ''}
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#5C0A17">
  <link rel="icon" href="favicon.png" type="image/png" sizes="256x256">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${NAME}">
  <meta property="og:title" content="${plain(title)}">
  <meta property="og:url" content="${url}">
  <meta property="og:locale" content="en_GB">
  ${desc ? `<meta property="og:description" content="${plain(desc)}">` : ''}
  <meta property="og:image" content="${SHARE}">
  <meta property="og:image:alt" content="${plain(ALT[SHARE_PHOTO])}">
  <meta name="twitter:card" content="summary_large_image">
  ${file === '404.html' ? '' : `<script type="application/ld+json">${schema(url, title, { home, service, faq })}</script>`}
  ${home ? '<link rel="preload" as="image" href="images/hero.jpg" fetchpriority="high">' : ''}
  <link rel="preconnect" href="https://use.typekit.net" crossorigin>
  <link rel="preconnect" href="https://p.typekit.net" crossorigin>
  <!-- Adobe Fonts kit nyc5qch: Sets Grotesk M. Allowed domains are managed at fonts.adobe.com > Web Projects -->
  <link rel="stylesheet" href="https://use.typekit.net/nyc5qch.css">
  <link rel="stylesheet" href="css/site.css?v=${V}">
  <script>document.documentElement.classList.add('js');</script>
<script id="wix-site-script" src="https://manage.wix.com/_api/headless-business-setup/v1/headless-business/site-script.js" data-client-id="c28402c7-a0e5-4d0b-9ce9-03b6578555e1" async></script></head>
<body${home ? ' class="page-home"' : ''}>
  <a class="skip" href="#main">Skip to content</a>
  ${here(header(active, home))}
  <main id="main">
${body}
  </main>
  ${here(footer)}
  <script src="js/site.js?v=${V}"></script>${module ? '\n  <script type="module" src="js/forms.js?v=' + V + '"></script>' : ''}
</body>
</html>
`;
  const html2 = file === '404.html' ? html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <meta name="robots" content="noindex">') : html;
  writeFileSync(new URL(file, OUT), PREVIEW ? tidy(mark(html2)).replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <meta name="robots" content="noindex">') : omit(html2));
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
const XMAS_CLOSED = 'Christmas orders for this year are now closed.';

/* ================= HOME ================= */
// The hero is kept from the previous home page (only its enquiry link points at the new page).
const HERO = readFileSync(new URL('./hero.html', import.meta.url), 'utf8').trim();

page('index.html', {
  home: true,
  title: 'The Reach Catering Co. | Corporate &amp; Event Catering, West London',
  desc: `${TAGLINE} Working lunches, corporate conferences, receptions and celebrations across West and Central London.`,
  body: [
    HERO,
    split('tint', { title: TAGLINE, body: '<p class="lead">Freshly prepared in our West London restaurant kitchen. Beautifully presented. Personally delivered.</p>', buttons: actions(ask()), image: 'Video or photo: our food at a client event' }),
    sec('white', `${head('Catering for the working day', 'Office lunches, client meetings, training days, conferences and exhibitions, from morning registration to evening networking.', 'Corporate catering')}${services()}${after(ask('Conference or exhibition'), btn('Corporate catering', 'catering.html#corporate', 'line'))}`),
    panel('Always happy to quote bespoke', 'Tell us the date, the headcount and the budget and we will build a quotation around your event.', actions(ask(), btn('Prices and terms', 'pricing.html', 'line')), 'A single plate, shot from above'),
    sec('mid', `${head('Why choose The Reach Catering Co.?')}${boxes(WHY, 3)}`),
    dietary('white'),
    quotes('tint'),
    plan(['Dips and bread', 'A hot buffet', 'Individual desserts'], 'mid'),
  ].join('\n'),
});

const buffet = (id, name, n, groups, alt) => [name, price(n), groups, alt ? `Alternatives: ${alt}.` : '', id];
const HOT = ['Freshly brewed coffee', 'Selection of teas'];
const CONT = ['Miniature breakfast pastries', 'Yoghurt and granola pots', 'Fresh seasonal fruit platters or skewers', ...HOT, 'Apple juice', 'Orange juice', 'Water'];

const field = (name, label, attrs = '', cls = '') => `<label class="field ${cls}"><span>${label}</span><input name="${name}" ${attrs}></label>`;
const select = (name, label, opts, chosen) => `<label class="field"><span>${label}</span><select name="${name}"><option value="">Choose one</option>${opts.map((o) => `<option${o === chosen ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`;
// The same short form closes the contact page and every service page; each service page fills in its own type.
const proposal = (type = '') => sec('white', `<div class="formcard" data-reveal><h2>Your event</h2><p>A few details are enough to get started.</p>
<form id="contact-form" class="form" novalidate>
  <div class="form__grid">
    ${field('name', 'Name *', 'autocomplete="name" required maxlength="100"')}
    ${field('email', 'Email *', 'type="email" autocomplete="email" required maxlength="200"')}
    ${field('phone', 'Phone *', 'type="tel" autocomplete="tel" required maxlength="40"')}
    ${field('date', 'Date', 'type="date"')}
    ${field('guests', 'Headcount (range fine)', 'maxlength="40"')}
    ${select('event', 'Type', ['Office lunch', 'Meeting', 'Breakfast', 'Conference or exhibition', 'Product launch', 'Networking or drinks reception', 'Birthday or family celebration', 'Private dining', 'Wedding', 'Christmas party', 'Regular weekly catering', 'Celebration of life', 'Other'], type)}
    <label class="field field--wide"><span>Message</span><textarea name="message" rows="4" maxlength="2000"></textarea></label>
  </div>
  <details class="form__more"><summary>Add more detail (optional)</summary>
  <div class="form__grid">
    ${field('company', 'Company', 'autocomplete="organization" maxlength="120"')}
    ${field('venue', 'Venue or postcode', 'maxlength="160"')}
    ${select('service', 'Service', ['Collection', 'Delivery', 'Delivery with buffet setup', 'Part-staffed', 'Fully staffed', 'Not sure yet'])}
    ${field('budget', 'Budget range', 'maxlength="80"')}
    ${field('dietary', 'Dietary needs and allergies', 'maxlength="300"', 'field--wide')}
  </div>
  </details>
  <label class="check"><input type="checkbox" name="consent" required> <span>I agree The Reach Catering Co. can use these details, including any dietary or allergy information I give, to answer my enquiry. <a href="privacy-policy.html">Privacy Policy</a></span></label>
  <div class="hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
  <button class="b form__send" type="submit">Request a proposal</button>
  <p class="form__status" id="form-status" role="status" aria-live="polite"></p>
</form>
<div class="thanks" id="form-thanks" hidden>
  <h2 tabindex="-1"><span>Thank you</span><span data-thanks="name"></span></h2>
  <p>Your request is with us. We aim to reply by the next working day.</p>
  <dl>${[['event', 'Type'], ['date', 'Date'], ['guests', 'Headcount'], ['email', 'Email'], ['phone', 'Phone']].map(([k, l]) => `<div><dt>${l}</dt><dd data-thanks="${k}"></dd></div>`).join('')}</dl>
  <p>Urgent or last-minute? Call <a href="${TEL}">${PHONE}</a>.</p>
</div></div>`, '', 'proposal');

/* ================= CATERING HUB ================= */
page('catering.html', {
  active: 'catering',
  title: 'Corporate &amp; Event Catering, West London | The Reach Catering Co.',
  desc: 'Office lunches, conferences, receptions, weddings and private celebrations across West and Central London.',
  body: [
    hero('Catering', 'Five ways to feed your people. Choose one, or book the whole day.', ask()),
    sec('tint', `${head('Cater by time of day')}${services()}`, '', 'day'),
    sec('white', `${head('Meetings, training days and conferences', 'One kitchen and one point of contact, from registration coffee to the networking reception. Single deliveries, regular weekly orders or a fully staffed event.', 'Corporate catering')}${after(ask('Conference or exhibition'))}`, '', 'corporate'),
    folds('white', [['A full conference day', sec('tint', `${head('Catering throughout the day', '', 'Your day')}${menus([
      ['Morning arrival', '', [['', ['Continental or premium breakfast', 'Miniature pastries', 'Yoghurt and granola pots', 'Fresh fruit platters or skewers', 'Tea and coffee', 'Fruit juices and water']]]],
      ['Mid-morning refreshments', '', [['', [...HOT, 'Biscuits, pastries or sweet treats, depending on the package']]]],
      ['Lunch', '', [['', ['Classic Working Lunch', 'Hot Working Lunch', 'Complete Hot Buffet', 'Premium or Executive Buffet', 'Themed international buffet menus']]]],
      ['Afternoon refreshments', '', [['', ['Tea and coffee', 'Biscuits', 'Miniature cakes, pastries or sweet treats', 'Fresh fruit, if requested']]]],
      ['Evening networking reception', '', [['', ['Canapés', 'Bowl food', 'Sandwich selections', 'Wine, beer and soft drinks', 'Champagne and Prosecco', 'Cocktail and mocktail stations']]], LICENCE],
      ['Your conference', 'Individually quoted', [['', ['Guest numbers', 'Menu selection', 'Staffing', 'Equipment', 'Event duration']]], 'Continuous tea and coffee stations can be arranged and quoted separately.'],
    ], 3, 'conference')}`, '', 'day')]]),
    sec('mid', `${head('Planning an occasion?', 'Conferences, launches, seasonal parties, weddings and birthdays.')}${after(...OCCASIONS.map(([h, t]) => btn(t, h, 'line')), btn('Cater by event', 'events.html', 'line'))}`),
  ].join('\n'),
});

/* ================= BREAKFAST ================= */
page('breakfast.html', {
  service: 'Breakfast catering',
  active: 'catering', module: true,
  title: 'Breakfast Catering, West London | The Reach Catering Co.',
  desc: 'Business breakfasts for meetings, conferences and training days.',
  body: [
    hero('Breakfast', 'Beautifully presented breakfasts for meetings, conferences and training days.', btn(CTA, '#proposal'), 'A breakfast spread'),
    sec('mid', `${head('Breakfasts', 'For 5 to 250 guests.')}${menus([
      ['The Continental Breakfast', price(16), [['', CONT]]],
      ['The Premium Breakfast', price(22), [['', CONT], ['And', ['Savoury breakfast rolls, mini sandwiches or bagels']]], 'Savoury options may include smoked salmon and cream cheese bagels, egg and avocado rolls, breakfast sandwiches and vegetarian alternatives.'],
    ], 2, 'breakfast')}`),
    folds('tint', [['Breakfast additions', sec('tint', `${head('Breakfast additions')}${priceTable('Per person', [['Yoghurt and granola pot', 3.5], ['Fresh fruit skewers', 3.5], ['Fresh fruit platter', 4], ['Apple or orange juice', 2.5], ['Mini savoury breakfast roll', 4], ['Smoked salmon and cream cheese mini bagel', 5.5], ['Additional mini pastry', 1.75], ['Overnight oats pot', 4]], 'breakfast-extras')}<div class="head head--after"><p>Tea and coffee are provided for one scheduled service period. Continuous refreshments and full-day drinks stations are available on request.</p><p>${PRICE_NOTE}</p></div>`)]]),
    more('Breakfast'),
    proposal('Breakfast'),
  ].join('\n'),
});

/* ================= MID-MORNING ================= */
page('mid-morning.html', {
  service: 'Meeting refreshments',
  active: 'catering', module: true,
  title: 'Mid-morning Refreshments | The Reach Catering Co.',
  desc: `Tea, coffee, pastries and sweet treats for meetings. ${price(5)}.`,
  body: [
    hero('Mid-morning', 'Coffee, tea, pastries and sweet treats to keep a meeting going, morning or afternoon.', btn(CTA, '#proposal'), 'Coffee service'),
    sec('tint', `${head('Refreshments')}${menus([
      ['Tea &amp; Coffee', price(5), [['', ['Freshly brewed coffee', 'Selection of teas', 'Milk, sugar and sweeteners']]]],
      ['Light Refreshments', price(7.5), [['', [...HOT, 'Assorted biscuits']]]],
      ['Morning Refreshments', price(12), [['', [...HOT, 'Three to four assorted miniature pastries per guest']]], 'Pastries may include mini croissants, pain au chocolat, Danish pastries and other miniature sweet treats.'],
      ['Afternoon Refreshments', price(12), [['', [...HOT, 'Three to four miniature cakes, pastries or sweet treats per guest']]], 'Selections may include mini brownies, muffins, fruit tartlets and miniature cakes.'],
    ], 2, 'mid-morning')}`),
    more('Mid-morning'),
    proposal('Meeting'),
  ].join('\n'),
});

/* ================= LUNCH ================= */
page('lunch.html', {
  service: 'Office lunch catering',
  active: 'catering', module: true,
  title: 'Working Lunches &amp; Hot Buffets | The Reach Catering Co.',
  desc: `Office lunches and complete hot buffets. ${price(15)}.`,
  body: [
    hero('Lunch', 'Fresh working lunches and hot buffets that bring restaurant-quality food into the workplace.', btn(CTA, '#proposal'), 'A working lunch buffet'),
    sec('tint', `${head('Lunch packages')}${menus([
      ['Light Working Lunch', price(15), [['', ['A selection of freshly prepared artisan sandwiches and wraps']]]],
      ['Classic Working Lunch', price(18), [['', ['Artisan sandwiches and wraps', 'Fresh seasonal salad', 'Fresh fruit or dessert']]]],
      ['Hot Working Lunch', price(18), [['', ['A freshly prepared hot main course with appropriate accompaniments']]]],
      ['Complete Hot Buffet', price(24), [['', ['Two hot main-course choices, including a vegetarian or vegan option', 'Appropriate accompaniments', 'Fresh salad', 'Bread', 'Dessert']]]],
      ['Premium Hot Buffet', price(30), [['', ['Premium main-course selections', 'Vegetarian or vegan alternatives', 'Fresh salads', 'Seasonal vegetables and accompaniments', 'Bread', 'Dessert']]]],
      ['Executive Buffet', price(35), [['', ['Premium meat or fish', 'Vegetarian alternatives', 'Multiple accompaniments', 'Salads and desserts']]]],
    ], 3, 'lunch-packages')}`, '', 'packages'),
    folds('tint', [['Themed buffet menus', sec('mid', `${head('Signature hot buffet menus', 'Choose a themed menu or work with us to create your own. Buffets cater for 15 to 300 guests.')}${menus([
      buffet('italian', 'The Italian Table', 24, [['Salad and bread', ['Mediterranean salad', 'Fresh bread rolls and butter']], ['Mains', ['Penne alla polpette: pasta with beef meatballs in tomato sauce', 'Penne arrabbiata: pasta with a gently spiced tomato sauce']], ['Dessert', ['Classic Italian tiramisu']]], 'beef lasagne, aubergine parmigiana, mushroom risotto, roasted Mediterranean vegetables and Caprese salad'),
      buffet('lebanese', 'The Lebanese Table', 26, [['Starters and salads', ['Traditional hummus', 'Fattoush salad', 'Lebanese flatbread']], ['Mains', ['Marinated grilled chicken skewers', 'Lebanese aubergine and chickpea moussaka', 'Vermicelli rice']], ['Dessert', ['Selection of Lebanese baklava']]], 'beef kafta stew, grilled halloumi, tabbouleh, moutabal, falafel and Lebanese savoury pastries'),
      buffet('asian', 'The Asian Table', 26, [['Starter', ['Vegetable spring rolls']], ['Mains', ['Thai green chicken curry', 'Thai green vegetable curry', 'Fragrant jasmine rice']], ['Dessert', ["Chef's dessert selection"]]], 'Indian vegetable curry, chicken tikka, onion bhajis, Asian noodle salads and vegetable stir-fry'),
      buffet('mediterranean', 'The Mediterranean Table', 32, [['Salad and bread', ['Fresh Mediterranean salad', 'Artisan bread and butter']], ['Mains', ['Grilled salmon', 'Mediterranean marinated chicken', 'Roasted seasonal vegetables', 'Herb-roasted baby potatoes']], ['Dessert', ["Chef's dessert selection"]]]).map((v, i) => (i === 3 ? 'Vegetarian and vegan alternatives are available by arrangement.' : v)),
      buffet('british', 'The British Table', 28, [['Starter and bread', ['Seasonal salad', 'Fresh bread rolls and butter']], ['Mains', ['Herb-roasted chicken', 'Mushroom and vegetable pie', 'Roasted potatoes', 'Seasonal vegetables']], ['Dessert', ['Traditional apple crumble']]], "slow-cooked beef, roast turkey, shepherd's pie and seasonal British classics"),
      buffet('plant-based', 'The Plant-Based Table', 24, [['Starters and salads', ['Hummus and flatbread', 'Fresh seasonal salad']], ['Mains', ['Lebanese aubergine and chickpea moussaka', 'Moorish vegetable couscous', 'Roasted seasonal vegetables']], ['Dessert', ['Seasonal fruit or plant-based dessert']]]).map((v, i) => (i === 3 ? 'All dishes in this collection are prepared using verified plant-based ingredients.' : v)),
    ], 3, 'lunch-buffets')}`, '', 'buffets')], ['Sandwiches and wraps', sec('tint', `${head('Sandwiches and wraps', 'Selections can be tailored to dietary requirements.')}${chips(['Chicken Caesar wraps', 'Smoked salmon and cream cheese bagels', 'Grilled chicken and avocado sandwiches', 'Roasted vegetable focaccia', 'Mozzarella, tomato and basil sandwiches', 'Halloumi and roasted pepper wraps', 'Falafel and hummus wraps', 'Tuna and cucumber sandwiches', 'Egg mayonnaise sandwiches', 'Roast beef and horseradish sandwiches'], 'lunch-sandwiches')}`, '', 'sandwiches')], ['Hot mains', sec('mid', `${head('Hot mains')}${table(['Main course', '', ''], ['Penne alla polpette', 'Penne arrabbiata', 'Italian beef lasagne', 'Aubergine parmigiana', 'Lebanese chicken skewers with rice', 'Beef kafta stew with rice', 'Lebanese vegetable moussaka with rice', 'Thai green chicken curry with jasmine rice', 'Thai vegetable curry with jasmine rice', 'Indian vegetable curry with rice', 'Moorish vegetable couscous', 'Grilled salmon with seasonal vegetables'].map(name => [name, '', '']), 'lunch-mains')}`, '', 'mains')], ['Salads and accompaniments', sec('tint', `${head('Salads and accompaniments')}${chips(['Mediterranean salad', 'Fattoush', 'Tabbouleh', 'Greek salad', 'Caprese salad', 'Seasonal green salad', 'Roasted Mediterranean vegetables', 'Herb-roasted baby potatoes', 'Jasmine rice', 'Vermicelli rice', 'Fresh bread rolls and butter', 'Lebanese flatbreads', 'Hummus and moutabal'], 'lunch-salads')}`)], ['Desserts', sec('mid', `${head('Desserts')}${table(['Dessert', '', ''], ['Seasonal fresh fruit', 'Chocolate brownies', 'Lebanese baklava', 'Tiramisu', 'Cheesecake', 'Mini dessert selection'].map(name => [name, '', '']), 'lunch-desserts')}<div class="head head--after"><p>${PRICE_NOTE}</p></div>`)]]),
    more('Lunch'),
    proposal('Office lunch'),
  ].join('\n'),
});

/* ================= CANAPÉS ================= */
page('canapes.html', {
  service: 'Canapé and drinks reception catering',
  active: 'catering', module: true,
  title: 'Canapé &amp; Drinks Receptions | The Reach Catering Co.',
  desc: `Canapés, bowl food and drinks receptions for 15 to 300 guests. Canapés ${price(26).replace(/^From/, "from")}.`,
  body: [
    hero('Canapés', 'Elegant bites, bowl food and drinks for receptions, launches and networking.', btn(CTA, '#proposal'), 'Canapés being passed'),
    sec('tint', `${head('Canapé packages', 'For 15 to 300 guests.')}${priceTable('Package, per person', [['Six canapés', 26], ['Eight canapés', 34], ['Ten canapés', 42]], 'canape-packages')}`),
    folds('mid', [['See the canapés', sec('mid', `${menus([
      ['Meat and poultry', '', [['', ['Mini beef sliders', 'Marinated chicken skewers', 'Mini chicken shawarma wraps', 'Lebanese meat pastries', 'Beef kafta bites']]]],
      ['Seafood', '', [['', ['King prawn skewers', 'Smoked salmon blinis', 'Smoked salmon and cream cheese bites']]]],
      ['Vegetarian and plant-based', '', [['', ['Tricolore skewers', 'Arancini', 'Croquetas', 'Lebanese cheese cigars', 'Mini vegetable quiches', 'Falafel bites', 'Vegetable spring rolls', 'Onion bhajis', 'Patatas bravas', 'Mini halloumi sliders', 'Lebanese spinach pastries']]], 'Dietary classifications are confirmed according to the ingredients used.'],
    ], 3, 'canapes')}`)], ['Bowl food', sec('tint', `${head('Bowl food', 'For networking events and standing receptions where guests want something more substantial.')}${priceTable('Package, per person', [['Three bowls', 30], ['Four bowls', 38]], 'bowl-packages')}<div class="gap"></div>${chips(['Thai green chicken curry with jasmine rice', 'Thai vegetable curry with jasmine rice', 'Penne alla polpette', 'Penne arrabbiata', 'Lebanese chicken and vermicelli rice', 'Beef kafta stew', 'Lebanese vegetable moussaka', 'Moorish vegetable couscous', 'Indian vegetable curry with rice', 'Grilled salmon with seasonal vegetables'], 'bowl-dishes')}`)], ['Drinks receptions', sec('mid', `${head('Drinks receptions', `Bespoke drinks packages. A reception with one standard drink per guest is ${price(10).toLowerCase()}.`)}${chips(DRINKS, 'drinks')}<div class="head head--after"><p>${LICENCE}</p>${ask('Networking or drinks reception')}</div>`)]]),
    more('Canapés'),
    proposal('Networking or drinks reception'),
  ].join('\n'),
});

/* ================= DINNER ================= */
page('dinner.html', {
  service: 'Private dining catering',
  active: 'catering', module: true,
  title: 'Dinner Catering &amp; Private Dining | The Reach Catering Co.',
  desc: `Sharing feasts and served dinners. ${price(45)}.`,
  body: [
    hero('Dinner', 'Sharing feasts and served courses for client dinners, team evenings and private tables.', btn(CTA, '#proposal'), 'Plates in the middle of the table'),
    sec('mid', `${head('Private dining', 'For intimate dinner parties, executive dinners, family celebrations and weddings. From 10 guests, subject to venue.')}${priceTable('Experience, food per person', [['Mediterranean Sharing Feast', 45], ['Classic Three-Course Private Dining', 55], ['Premium Three-Course Private Dining', 65], ['Luxury Four-Course Private Dining', 85]], 'dining')}<div class="head head--after"><p>Bespoke fine dining is individually quoted.</p><p><b>Private dining prices are for food only.</b> Private chefs, waiting staff, bartenders, transport, crockery, cutlery, glassware, drinks and equipment are quoted separately.</p></div>`),
    split('white', { title: 'To finish', body: '<p class="lead">Chocolate fondant, classic tiramisu or vanilla panna cotta with seasonal berries.</p>', image: 'Individual desserts', flip: true }).replace('class="split ', 'class="split split--tall '),
    folds('tint', [['Mediterranean Sharing Feast', sec('tint', `${head('Mediterranean Sharing Feast', price(45))}${menus([
      ['Cold mezze', '', [['', ['Hummus', 'Moutabal', 'Tabbouleh', 'Fattoush', 'Olives and flatbreads']]]],
      ['Hot mezze', '', [['', ['Lebanese savoury pastries', 'Grilled halloumi', 'Falafel']]]],
      ['Main courses', '', [['', ['Marinated grilled chicken', 'Beef kafta', 'Lebanese vegetable moussaka']]]],
      ['Accompaniments', '', [['', ['Vermicelli rice', 'Seasonal vegetables', 'Fresh flatbread']]]],
      ['Dessert', '', [['', ["Lebanese baklava or chef's dessert selection"]]]],
    ], 3, 'dinner-feast')}`)], ['Example three-course menu', sec('tint', `${head('Example premium three-course menu', price(65))}${menus([
      ['Starters', 'Choice of', [['', ['Burrata with heritage tomatoes and basil oil', 'Smoked salmon with lemon and dill', 'Wild mushroom arancini']]]],
      ['Main courses', 'Choice of', [['', ['Slow-braised beef with creamy mashed potatoes, seasonal vegetables and red wine jus', 'Pan-seared salmon with seasonal vegetables', 'Wild mushroom risotto']]]],
      ['Desserts', 'Choice of', [['', ['Chocolate fondant with vanilla ice cream', 'Classic tiramisu', 'Vanilla panna cotta with seasonal berries']]]],
    ], 3, 'dinner-courses')}<div class="head head--after"><p>Premium ingredients such as beef fillet, lobster, rack of lamb and selected seafood may carry a supplement. Menus can be tailored to your preferences and dietary requirements.</p></div>`)]]),
    more('Dinner'),
    proposal('Private dining'),
  ].join('\n'),
});

/* ================= EVENTS ================= */
page('events.html', {
  service: 'Event catering',
  active: 'catering', module: true,
  title: 'Event Catering &amp; Staffing, West London | The Reach Catering Co.',
  desc: 'Event catering from collection and delivery to fully staffed service, for launches, receptions and celebrations.',
  body: [
    hero('Events', 'Conferences, launches, parties and weddings, cooked by the same restaurant kitchen.', btn(CTA, '#proposal')),
    sec('tint', `${head('Cater by event')}${chips(['Conferences', 'Training days', 'Product launches', 'Networking receptions', 'Christmas parties', 'Weddings', 'Engagement parties', 'Anniversaries', 'Birthdays', 'Family gatherings', 'Private parties', 'Celebration of life receptions'])}`),
    proposal(),
  ].join('\n'),
});

/* ================= OFFICE, CONFERENCE AND WEDDING PAGES ================= */
const questions = (qa) => sec('tint', `${head('Questions we are asked')}${acc(qa)}`, 's--tight');
const starting = (names) => START.filter(([n]) => names.includes(n));
const answer = (tone, title, body, links) => sec(tone, `${head(title, body)}${after(...links.map(([t, h]) => btn(t, h, 'line')))}`);

const OFFICE_QA = [
  ['How much notice do you need for office catering?', 'Small office orders need 24 to 48 hours and larger office orders 48 to 72 hours.'],
  ['What is the minimum order?', `For delivery, ${money(100)} + VAT (${inc(100)} inc. VAT). Collection and staffed service have their own minimums, shown on our <a href="pricing.html">prices page</a>.`],
  ['Can you cater for a regular weekly order?', 'Yes. Single deliveries, regular weekly orders and fully staffed events are all possible.'],
  ['Where do you deliver?', "Hammersmith, Fulham, Chiswick, Kensington, Chelsea, Shepherd's Bush and across West and Central London."],
];
page('office-catering.html', {
  active: 'catering', module: true, service: 'Office catering', faq: OFFICE_QA,
  title: 'Office Catering in Hammersmith &amp; West London | The Reach Catering Co.',
  desc: 'Office breakfasts and working lunches for 5 to 250 people in Hammersmith, Fulham, Chiswick, Kensington and across West and Central London.',
  body: [
    hero('Office catering', 'Breakfasts and working lunches for 5 to 250 people, cooked in our Hammersmith restaurant kitchen and delivered across West and Central London.', btn(CTA, '#proposal'), 'Team lunch on a meeting table'),
    sec('tint', `${head('Starting prices', 'Per person.')}${priceTable('Package', starting(['Continental Breakfast', 'Premium Breakfast', 'Light Working Lunch', 'Classic Working Lunch', 'Hot Working Lunch', 'Complete Hot Buffet']))}<div class="head head--after"><p>${PRICE_NOTE}</p></div>`),
    answer('mid', 'Choose your menu', 'See what comes in each package.', [['Breakfast', 'breakfast.html'], ['Lunch', 'lunch.html'], ['Mid-morning', 'mid-morning.html'], ['Delivery charges', 'pricing.html#delivery']]),
    questions(OFFICE_QA),
    proposal('Office lunch'),
  ].join('\n'),
});

const CONF_QA = [
  ['How many delegates can you feed?', 'Large corporate events start at 50 guests and go to 300 and more by arrangement. Smaller meetings and training days are welcome from 5.'],
  ['How much notice do you need for a conference?', 'Large corporate events need 7 to 14 days.'],
  ['When do you need final numbers?', '3 working days before for up to 30 guests, 5 for 31 to 100, 7 for more than 100.'],
  ['Can you staff the event?', 'Yes. Part-staffed and fully staffed service, or delivery with buffet setup. See <a href="pricing.html#service">service levels</a>.'],
];
page('conference.html', {
  active: 'catering', module: true, service: 'Conference catering', faq: CONF_QA,
  title: 'Conference &amp; Training Day Catering, London | The Reach Catering Co.',
  desc: 'Conference and training day catering in West and Central London: morning arrival, refreshments, lunch and the evening reception from one kitchen.',
  body: [
    hero('Conference catering', 'Morning arrival, refreshments, lunch and the evening reception from one kitchen with one point of contact, across West and Central London.', btn(CTA, '#proposal'), 'Our conference catering, mid-service'),
    sec('tint', `${head('Your conference day')}${steps([['Morning arrival', 'Continental or premium breakfast, tea, coffee, fruit juices and water.'], ['Refreshments', 'Coffee and tea with biscuits, pastries or sweet treats, morning and afternoon.'], ['Lunch', 'Working lunches, hot buffets and themed international buffet menus.'], ['Networking reception', 'Canapés, bowl food and drinks. Alcohol is subject to venue licensing.']], 2)}`),
    answer('mid', 'Menus and prices', 'Conferences are individually quoted around your numbers, menu, staffing and equipment.', [['Lunch', 'lunch.html'], ['Canapés', 'canapes.html'], ['Prices and terms', 'pricing.html']]),
    questions(CONF_QA),
    proposal('Conference or exhibition'),
  ].join('\n'),
});

const WED_QA = [
  ['How much notice do you need for a wedding?', 'Preferably four weeks or more.'],
  ['Can we taste the menu first?', TASTING],
  ['What does the price per person cover?', 'Private dining prices are for food only. Private chefs, waiting staff, bartenders, transport, crockery, cutlery, glassware, drinks and equipment are quoted separately.'],
  ['Can you serve drinks?', `Yes, including cocktail stations. ${LICENCE}`],
];
page('weddings.html', {
  active: 'catering', module: true, service: 'Wedding catering', faq: WED_QA,
  title: 'Wedding Caterers in West London | The Reach Catering Co.',
  desc: 'Mediterranean sharing feasts, served courses and canapé receptions for weddings and engagement parties in West and Central London.',
  body: [
    hero('Wedding catering', 'Mediterranean sharing feasts, served courses and canapé receptions for weddings and engagement parties across West and Central London.', btn(CTA, '#proposal'), 'A wedding table'),
    sec('tint', `${head('Starting prices', 'Food per person.')}${priceTable('Experience', starting(['Mediterranean Sharing Feast', 'Classic Three-Course Private Dining', 'Premium Three-Course Private Dining', 'Luxury Four-Course Private Dining']))}<div class="head head--after"><p>Bespoke fine dining is individually quoted.</p></div>`),
    answer('mid', 'Plan the food', 'See the sharing feast, an example three-course menu and our canapés.', [['Dinner', 'dinner.html'], ['Canapés', 'canapes.html'], ['Dietary and allergens', 'allergens.html']]),
    questions(WED_QA),
    proposal('Wedding'),
  ].join('\n'),
});

/* ================= ENQUIRY / CONTACT ================= */
page('enquiry.html', {
  active: 'enquiry', module: true,
  title: 'Catering Enquiry | The Reach Catering Co.',
  desc: 'Request a catering quotation. We aim to reply by the next working day.',
  body: [
    hero('Request a proposal', `We aim to reply by the next working day, and you'll have a named point of contact. Urgent or last-minute? Call <a href="${TEL}">${PHONE}</a>.`, ''),
    proposal(),
    sec('mid', `${head('Talk to the kitchen.', '', 'Contact')}<ul class="ways"><li data-reveal><h3>Phone</h3><p><a href="${TEL}">${PHONE}</a></p></li><li data-reveal><h3>Email</h3><p><a href="mailto:${EMAIL}">${EMAIL.replace('@', '@<wbr>')}</a></p></li><li data-reveal><h3>Where we are</h3><p>Goldhurst House, Parr's Way, London W6 9AN</p><p><a class="arrow" href="https://www.google.com/maps/search/?api=1&query=Goldhurst+House+Parr%27s+Way+London+W6+9AN">Map</a></p></li><li data-reveal><h3>Enquiry hours</h3><p>${HOURS}</p></li></ul>`),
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
    sec('tint', `${head('Starting prices', 'Per person.')}${priceTable('Package', START, 'starting')}<div class="head head--after"><p>${PRICE_NOTE}</p><p>Preferential rates are available for large corporate bookings and regular catering orders.</p></div>`, '', 'prices'),
    sec('mid', `${head('Delivery areas and charges', 'Our main areas are West and Central London, including Hammersmith, Fulham, Chiswick, Kensington, Chelsea and Shepherd\'s Bush. Greater London and beyond by arrangement.')}${table(['Area', 'From, excl. VAT', 'Inc. VAT'], [...DELIVERY.map(([a, n]) => [a, money(n), inc(n)]), ['Outside London', 'Bespoke quotation', '']], 'delivery')}<div class="head head--after"><p>Additional transport, parking, congestion charges and equipment collection may apply.</p></div>`, '', 'delivery'),
    sec('tint', `${head('Minimum order values')}${table(['Service', 'Excl. VAT', 'Inc. VAT'], MINIMUMS.map(([a, n]) => [a, money(n), inc(n)]), 'minimums')}`),
    sec('mid', `${head('Service levels', '')}${steps(FORMATS, 3)}`, '', 'service'),
    sec('tint', `${head('How to book')}${steps([['Enquire', 'Form or phone. We aim to reply by the next working day.'], ['Receive your quotation', 'Built around your menu, numbers, location and service level.'], ['Confirm', 'Deposit, full payment or a purchase order, depending on the booking.'], ['Final numbers', 'By the deadline for your event size.'], ['We deliver or serve', 'As agreed.']], 3)}${after(ask())}`, '', 'book'),
    sec('mid', `${head('Notice we need', 'Same-day and last-minute catering may be available for selected menus, subject to the kitchen.')}${table(['Order', 'Notice'], NOTICE)}`),
    sec('tint', `${head('Final guest numbers')}${table(['Event size', 'Needed by'], [['Up to 30 guests', '3 working days before'], ['31–100 guests', '5 working days before'], ['Over 100 guests', '7 working days before']])}<div class="head head--after"><p>Increases may be accommodated subject to availability. Reductions after the deadline may still be charged at the confirmed number.</p></div>`, '', 'terms'),
    sec('mid', `${head('Deposits and cancellation', 'Private events: a 30% deposit secures the booking, with the balance due seven days before. Small orders may need full payment on confirmation. Approved corporate clients may confirm with an official purchase order.')}${table(['Cancellation notice (larger events)', 'Charge'], [['More than 30 days', 'Reasonable committed costs'], ['15–30 days', 'Up to 30%'], ['7–14 days', 'Up to 50%'], ['Less than 7 days', 'Up to 100%']])}`),
    sec('tint', boxes([['Payment', `Debit and credit cards, bank transfers, secure payment links and corporate invoices. Approved corporate customers are offered 30-day payment terms.`], ['Tastings', `${TASTING}`]])),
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
    split('mid', { title: 'Where we cook', body: `<p>Our food is freshly prepared in the professional restaurant kitchen at The Reach Riverside, Goldhurst House, Parr's Way, W6 9AN, and transported with appropriate food transport equipment and temperature-control procedures.</p>`, image: 'The kitchen at Goldhurst House' }),
    quotes(),
  ].join('\n'),
});

/* ================= FAQ ================= */
const group = (tone, title, qa) => sec(tone, `${head(title)}${acc(qa)}`, 's--tight');
const FAQ = [
  ['Getting started', [
      ['Who are you?', 'The catering company born from The Reach Riverside, our independent restaurant on the Thames in Fulham Reach.'],
      ['What do you cook?', 'Breakfasts, working lunches, hot buffets, sharing feasts, private dining, canapés and bowl food. See the <a href="catering.html">menus</a>.'],
      ['Where do you cover?', 'Mainly West and Central London. Greater London and outside London by arrangement.'],
      ['How many people can you feed?', 'From 5 for office meetings and breakfasts, up to 300 and more by arrangement.'],
      ['Can we taste before booking?', TASTING],
  ]],
  ['Booking and changes', [
      ['How much notice do you need?', 'Small office orders 24 to 48 hours; larger office orders 48 to 72; private parties 5 to 7 days; large corporate events 7 to 14 days; weddings preferably four weeks or more.'],
      ['How fast will you reply?', 'We aim to reply by the next working day. If it is urgent, please phone.'],
      ['When do you need final numbers?', '3 working days before for up to 30 guests, 5 for 31 to 100, 7 for more than 100.'],
      ['What if we cancel?', 'See <a href="pricing.html#terms">deposits and cancellation</a>.'],
      ['How do we pay?', 'Debit and credit cards, bank transfer, secure payment links or corporate invoice.'],
      ['Is VAT included?', 'We show prices both excluding and including VAT.'],
  ]],
  ['Service', [
      ['Do you provide staff?', 'Yes. Part-staffed and fully staffed service, or delivery with buffet setup. See <a href="pricing.html#service">service levels</a>.'],
      ['Plates, cutlery, serveware?', 'Standard food packaging is included where appropriate. Crockery, cutlery, glassware and equipment are available at extra cost.'],
      ['Can you provide drinks or a bar?', `Yes, including cocktail stations. ${LICENCE}`],
      ['What if something goes wrong?', 'Confirmed bookings get a direct number for their event coordinator.'],
  ]],
  ['Food and diets', [
      ['Vegetarian and vegan?', 'Yes, with advance notice.'],
      ['Halal / kosher?', 'Halal meat options may be available, subject to supplier certification and confirmation. Our kitchen is not halal-certified, and we do not offer kosher-certified catering.'],
      ['Can you guarantee allergen-free?', 'No. See the <a href="allergens.html">allergens page</a>.'],
      ['Do you do Christmas catering?', `${XMAS_CLOSED}`],
  ]],
];
page('faq.html', {
  faq: FAQ.flatMap(([, qa]) => qa),
  active: 'resources',
  title: 'Catering FAQs | The Reach Catering Co.',
  desc: 'Notice, numbers, staffing, drinks and allergens: answers to the questions we are asked most about catering in West and Central London.',
  body: [
    splitHero('Catering FAQs', 'Getting started, booking and changes, service, food and diets.', '', 'A table of shared plates'),
    ...FAQ.map(([title, qa]) => group('tint', title, qa)),
    panel('Talk to the kitchen.', 'Tell us the date, the headcount and the mood.', actions(ask(), btn(`Call ${PHONE}`, TEL, 'line')), 'A single plate, shot from above'),
  ].join('\n'),
});

/* ================= ALLERGENS ================= */
const ALL = ['Celery', 'Cereals containing gluten', 'Crustaceans', 'Eggs', 'Fish', 'Lupin', 'Milk', 'Molluscs', 'Mustard', 'Peanuts', 'Sesame', 'Soybeans', 'Sulphur dioxide and sulphites', 'Tree nuts'];
page('allergens.html', {
  active: 'resources',
  title: 'Allergens &amp; Dietary Requirements | The Reach Catering Co.',
  desc: 'How we handle allergens, vegetarian, vegan and other dietary needs, and the 14 allergens we label. Tell us early and we will plan for it.',
  body: [
    splitHero("Everyone eats. Here's how we plan for it.", 'We accommodate vegetarian, vegan and other dietary requirements with advance notice, and provide allergen information for our menus.', actions(ask()), 'Labelled dishes'),
    band('tint', 'The straight bit', `We take care, and we can't promise any dish is free of every trace. Tell us about allergies and dietary requirements before you confirm your order.`),
    sec('mid', `${head('How we handle it')}${steps([['Allergen information', 'Provided for our menus.'], ['Labelling', 'Food and allergen labelling with our setup service.'], ['Told early', 'Requirements confirmed before your order.']], 3)}`),
    sec('tint', `${head('The 14 allergens', '', 'UK law')}<ul class="allergens">${ALL.map((a) => `<li data-reveal>${a}</li>`).join('')}</ul>`),
    sec('white', boxes([['Halal', 'Halal meat options may be available, subject to supplier certification and confirmation. Our kitchen is not halal-certified.'], ['Kosher', 'We do not offer kosher-certified catering.']])),
    dietary('tint'),
  ].join('\n'),
});

/* ================= RESOURCES + GUIDES ================= */
page('resources.html', {
  active: 'resources',
  title: 'Catering Guides | The Reach Catering Co.',
  desc: 'Short guides for whoever is booking the food: how to order, choosing a caterer, allergens and FAQs.',
  body: [
    photoHero('Helpful, not salesy', 'Short guides for whoever is booking the food.', '', 'Someone planning a lunch order'),
    sec('tint', `${cards([
      { image: 'An order being packed', title: 'How to order', body: 'Enquire, receive your quotation, confirm.', buttons: btn('How to order', 'pricing.html#book') },
      { image: 'A caterer answering questions', title: 'Choosing a caterer', body: 'Seven things worth asking.', buttons: btn('Read the guide', 'choosing-a-caterer.html') },
      { image: 'Labelled dishes', title: 'Dietary and allergens', body: 'How we plan for it.', buttons: btn('See allergen information', 'allergens.html') },
    ], 3)}${cards([
      { wide: true, image: 'A question over lunch', title: 'FAQs', body: 'Getting started, booking and changes, service, food and diets.', buttons: btn('Read the FAQs', 'faq.html') },
    ], 1)}`),
    plan(['Dips and bread', 'From the grill', 'Salads']),
  ].join('\n'),
});

page('choosing-a-caterer.html', {
  active: 'resources',
  title: 'Choosing a Caterer | The Reach Catering Co.',
  desc: 'Seven questions worth asking any caterer before you book: who you will speak to, what the price includes, allergens, numbers and tasting.',
  body: [
    splitHero('Choosing a caterer', "Seven things worth asking. We try to answer all seven on our own pages. If we can't answer one, we'll say so.", '', 'Two people talking over plates'),
    sec('white', steps([
      ['Who will I speak to?', 'A named person, every time.'], ['What does the price include?', 'Ask for it listed: food, delivery, setup, staff, serveware, VAT.'],
      ['Where is the food cooked, and when?', 'Then ask about the kitchen.'], ['How do you handle allergies?', 'If the answer is "we can guarantee", be careful. Nobody honestly can.'],
      ['What happens if numbers change?', 'Get the cut-off in writing.'], ['What happens if something goes wrong?', 'Ask for an event-day number.'], ['Can I taste first?', 'A good caterer will find a way.'],
    ], 1)),
    panel('Talk to the kitchen.', 'Tell us the date, the headcount and the mood.', actions(ask()), 'A single plate, shot from above'),
  ].join('\n'),
});

page('404.html', {
  title: 'Page not found | The Reach Catering Co.',
  body: band('mid', "Wrong turn. The river's this way.", '', btn('Home', 'index.html')).replace('<h2>', '<h1>').replace('</h2>', '</h1>').replace('<p></p>', ''),
});

legalPages({ page, band, sec, table, C, PHONE, TEL, EMAIL, NAME });

/* ---------------- sitemap ---------------- */
const urls = PAGES.filter((f) => f !== '404.html').map((f) => (f === 'index.html' ? '' : f));
writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${LASTMOD}</lastmod></url>`).join('\n')}\n</urlset>\n`);
// Wix builds the live sitemap from this page registry (same shape as the entry Wix wrote for "/").
writeFileSync(new URL('_wix/pages.json', OUT), JSON.stringify(urls.map((u) => ({ path: '/' + u, static: true }))));
console.log('Built', PAGES.length, 'pages');

// Old addresses forward to their new homes; the CMS step skips these.
const MOVED = { menus: 'catering.html', 'morning-table': 'breakfast.html', 'working-lunch': 'lunch.html', reception: 'canapes.html', 'long-table': 'dinner.html', celebration: 'events.html' };
for (const [from, to] of Object.entries(MOVED)) writeFileSync(new URL(`${from}.html`, OUT), `<!doctype html>\n<html lang="en-GB"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${to}"><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${to.split('#')[0]}"><title>This page has moved</title></head><body><p><a href="${to}">This page has moved.</a></p></body></html>\n`);

// CMS bindings are regenerated from the approved content; this never writes to Wix.
copyFileSync(new URL('./cms-content.js', import.meta.url), new URL('../deploy/js/cms-content.js', import.meta.url));
execFileSync('python3', [fileURLToPath(new URL('./prepare-cms.py', import.meta.url))], { stdio: 'inherit' });
