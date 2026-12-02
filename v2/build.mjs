// Version 2 mock-up. Builds deploy-v2/ from the pages already approved in deploy/.
// No copy lives here: every word comes from deploy/*.html, so this version only changes presentation.
//   node v2/build.mjs      then      npm run preview:v2
import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const SRC = root('deploy'), OUT = root('deploy-v2');

rmSync(OUT, { recursive: true, force: true });
cpSync(SRC, OUT, { recursive: true });
cpSync(root('v2/site.css'), `${OUT}/css/site.css`);

// The burger menu takes over at a wider screen than before.
const js = readFileSync(`${OUT}/js/site.js`, 'utf8');
if (!js.includes('(min-width: 961px)')) throw new Error('site.js: menu breakpoint not found');
writeFileSync(`${OUT}/js/site.js`, js.replace('(min-width: 961px)', '(min-width: 1181px)'));

const swap = (html, find, put, file, what) => {
  const out = html.replace(find, put);
  if (out === html) throw new Error(`${file}: ${what} not found`);
  return out;
};

// Official logo: the artwork already used in the home hero.
const LOGO = readFileSync(root('scripts/hero.html'), 'utf8').match(/<svg class="hf__logo"[\s\S]*?<\/svg>/)[0]
  .replace('class="hf__logo"', 'class="logo" aria-hidden="true"').replace(/<title>.*?<\/title>/, '');
const BRAND = `<a class="brand" href="index.html" aria-label="The Reach Catering Co., home">${LOGO}</a>`;

function header(html, file) {
  html = html.replace(/\s*<a class="mark"[\s\S]*?<\/a>/, '').replace('<header class="hdr hdr--home">', '<header class="hdr">');
  html = swap(html, /<div class="hdr__right">\s*<a class="hdr__cta" href="enquiry.html">[\s\S]*?<\/a>/,
    `${BRAND}\n  <a class="b b--sm hdr__cta" href="enquiry.html">Ask about catering</a>`, file, 'header button');
  return swap(html, /<\/nav>\s*<\/div>\s*<\/div><\/header>/, '</nav>\n</div></header>', file, 'header end');
}

// Page headings: a closing full stop (added by CSS) and a smaller size for long ones.
function headings(html) {
  return html.replace(/<h1(?![^>]*visually-hidden)([^>]*)>([\s\S]*?)<\/h1>/g, (_, attrs, text) => {
    const plain = text.replace(/<[^>]+>/g, '').trim();
    const cls = [plain.length > 26 && 'h--long', !/[.?!]$/.test(plain) && 'stop'].filter(Boolean).join(' ');
    return `<h1${attrs}${cls ? ` class="${cls}"` : ''}>${text}</h1>`;
  });
}

// Give each band a colour and a layout according to what it holds.
function bands(html, file) {
  let splits = 0;
  return html.replace(/<section class="s s--(tint|mid|white)([^"]*)"([^>]*)>([\s\S]*?)<\/section>/g, (_, tone, extra, attrs, inner) => {
    const has = (s) => inner.includes(s);
    let colour = 'cream';
    const add = [];
    if (has('class="panel"')) { colour = 'cherry'; add.push('statement'); }
    else if (has('class="quotes"')) colour = 'deep';
    else if (extra.includes('notice') || has('class="strip"') || has('class="icons"') || has('tiles--6') || has('class="allergens"')) colour = 'butter';
    if (has('class="acc"') && !has('<h1')) add.push('s--faq');
    if (extra.includes('closer')) add.push('s--closer', 'statement');
    if (has('class="split')) {
      if (has('<h1')) add.push('s--intro');
      else {
        add.push('s--alt');
        if (splits++ % 2) { colour = 'butter'; inner = inner.replace('class="split"', 'class="split split--flip"'); }
      }
    }
    if (has('<h1') && has('class="head"')) add.push('s--title');
    return `<section class="s s--${colour}${extra}${add.length ? ' ' + add.join(' ') : ''}"${attrs}>${inner}</section>`;
  });
}

// Home: the existing headline line becomes the large page heading above the film; the logo now lives in the header.
function home(html) {
  html = swap(html, /\s*<div class="hf__notch">[\s\S]*?<\/div>(?=\s*<div class="hf__over">)/, '', 'index.html', 'hero logo');
  const tag = html.match(/\s*<p class="hf__tag"[\s\S]*?<\/p>/);
  if (!tag) throw new Error('index.html: hero line not found');
  html = html.replace(tag[0], '');
  return swap(html, '<div class="hf__img">', `${tag[0].trim()}\n        <div class="hf__img">`, 'index.html', 'hero film');
}

// Menus: pill controls for the collections, and an editorial gallery.
function menus(html) {
  const names = [];
  html = html.replace(/<article class="card"([^>]*)>([\s\S]*?<h3>(.*?)<\/h3>)/g, (_, attrs, rest, name) => {
    const id = name.replace(/<[^>]+>/g, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
    names.push([id, name]);
    return `<article class="card" id="${id}"${attrs}>${rest}`;
  });
  if (names.length !== 6) throw new Error(`menus.html: expected 6 collections, found ${names.length}`);
  // The pills repeat the approved collection names and jump to each card.
  const pills = `<nav class="pills" aria-label="Our catering collections">${names.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')}</nav>`;
  return swap(html, /(<h2>.*?Our catering collections.*?<\/h2><\/div>)(<div class="cards cards--3">[\s\S]*?<\/article><\/div>)/,
    `$1${pills}<div class="gallery">$2</div>`, 'menus.html', 'collection grid');
}

// Request a proposal: introduction and photograph on the left, form on the right.
function enquiry(html) {
  const intro = html.match(/<section class="s s--mid"><div class="wrap"><div class="split"><div class="split__text" data-reveal>([\s\S]*?)<\/div><div class="split__media" data-reveal>([\s\S]*?)<\/div><\/div><\/div><\/section>\s*/);
  const strip = html.match(/<section class="s s--white s--tight">[\s\S]*?<\/section>\s*/);
  const form = html.match(/<section class="s s--mid"><div class="wrap">(<div class="formcard"[\s\S]*?<\/form><\/div>)<\/div><\/section>\s*/);
  if (!intro || !strip || !form) throw new Error('enquiry.html: sections not found');
  const block = `<section class="s s--cream"><div class="wrap enquiry"><div class="enquiry__intro">${intro[1]}</div><div class="enquiry__form">${form[1]}</div><div class="enquiry__photo">${intro[2]}</div></div></section>\n`;
  return html.replace(intro[0], block).replace(form[0], '').replace(strip[0], strip[0].replace('s--white', 's--mid'));
}

const files = readdirSync(OUT).filter((f) => f.endsWith('.html'));
for (const file of files) {
  let html = readFileSync(`${OUT}/${file}`, 'utf8');
  html = header(html, file);
  if (file === 'index.html') html = home(html);
  if (file === 'menus.html') html = menus(html);
  if (file === 'enquiry.html') html = enquiry(html);
  html = bands(headings(html), file);
  html = html.replace(/(css\/site\.css|js\/site\.js)\?v=[\w]+/g, '$1?v=v2').replace('content="#C8102E"', 'content="#590C16"');
  writeFileSync(`${OUT}/${file}`, html);
}
console.log('Built', files.length, 'pages into deploy-v2/');
