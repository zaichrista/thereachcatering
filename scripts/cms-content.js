import { queryItems } from './wix/items.js';
import { accessToken } from './wix/client.js';

const money = n => '£' + new Intl.NumberFormat('en-GB', {minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n);
const safeURL = value => {
 try { return ['http:','https:','tel:','mailto:'].includes(new URL(value,location.href).protocol); } catch { return false; }
};
function notice(message) {
 let el=document.getElementById('cms-notice');
 if(!el){el=document.createElement('p');el.id='cms-notice';el.setAttribute('role','status');el.style.cssText='padding:12px 20px;margin:0;background:#fff4d2;color:#211b19;text-align:center;font:inherit';document.querySelector('main')?.prepend(el);}
 el.textContent=message;
}
function priceUnavailable(el){el.textContent=el.dataset.cmsField==='title'?el.textContent:'Please enquire';el.dataset.cmsReady='true';}
async function readFor(collection,selector,attribute) {
 const nodes=[...document.querySelectorAll(selector)];
 const keys=[...new Set(nodes.flatMap(el=>el.dataset.cmsAttributes && attribute==='cmsCopy'?Object.values(JSON.parse(el.dataset.cmsAttributes)):[el.dataset[attribute]]))];
 const records=new Map();
 for(let start=0;start<keys.length;start+=100){
  const result=await queryItems(collection,{filters:[{field:'key',op:'in',value:keys.slice(start,start+100)}],limit:100});
  for(const item of result.items)records.set(item.key,item);
 }
 return {nodes,records};
}
// Menus and prices come from the two tables the owner edits on the "Menus & Prices" dashboard page.
// Elements with data-slot are filled from the rows of that page group; other prices in the page text
// are matched by their data-cms-price key.
const GROUPS=['mid-morning','breakfast','lunch-packages','lunch-buffets','canapes','canape-packages','bowl-packages','dining','dinner-feast','dinner-courses','conference'];
const rank=row=>{const i=GROUPS.indexOf(row.section);return i<0?GROUPS.length:i;};
const byOrder=(a,b)=>rank(a)-rank(b)||(a.order??0)-(b.order??0);
const isPrice=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const incVat=r=>Math.round(r.price*(1+(isPrice(r.vatRate)?r.vatRate:20)/100)*100)/100;
const priceKey=r=>r.priceKey||r.key;
const lines=text=>String(text??'').split('\n').map(l=>l.trim()).filter(Boolean);
const make=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;};

// Remember which row each element already on the page stands for, before anything is replaced.
const slots=[...document.querySelectorAll('[data-slot]')];
for(const slot of slots)for(const child of slot.children){
 const key=child.tagName==='ARTICLE'?child.querySelector('[data-cms-menu]')?.dataset.cmsMenu:child.querySelector('td[data-cms-price]')?.dataset.cmsPrice;
 if(key)child.dataset.item=key;
}

async function readAll(collection){
 const items=[];
 for(let skip=0;;skip+=100){const page=await queryItems(collection,{limit:100,skip});items.push(...page.items);if(!page.hasNext)return items;}
}

function menuBody(row){
 const out=document.createDocumentFragment();
 for(const n of [1,2,3]){
  const dishes=lines(row['dishes'+n]);if(!dishes.length)continue;
  if(row['heading'+n])out.append(make('h4',row['heading'+n]));
  const ul=make('ul');ul.append(...dishes.map(d=>make('li',d)));out.append(ul);
 }
 if(row.note)out.append(make('p',row.note,'mc__note'));
 return out;
}
function card(row,old){
 const el=old??make('article',undefined,'mc');
 el.dataset.item=row.key;
 let title=el.querySelector('h3');if(!title){title=make('h3');el.append(title);}
 title.textContent=row.title;
 let body=el.querySelector('[data-cms-menu]');
 if(!body){
  if(isPrice(row.price)){
   const line=make('p',undefined,'mc__price');
   const amount=(text,field)=>{const span=make('span',text);span.dataset.cmsPrice=priceKey(row);span.dataset.cmsField=field;span.dataset.cmsReady='true';return span;};
   line.append('From ',amount(money(row.price),'price'),' per person + VAT (',amount(money(incVat(row)),'vat'),' inc. VAT)');
   el.append(line);
  }
  body=make('div');body.dataset.cmsMenu=row.key;el.append(body);
 }
 body.replaceChildren(menuBody(row));
 return el;
}
function tableRow(row,old,label){
 const el=old??make('tr');
 while(el.children.length<3)el.append(make('td'));
 el.dataset.item=priceKey(row);
 const valid=isPrice(row.price);
 [label,valid?money(row.price):'Please enquire',valid?money(incVat(row)):''].forEach((text,i)=>{
  const cell=el.children[i];cell.textContent=text;
  delete cell.dataset.cmsPrice;delete cell.dataset.cmsField;
 });
 return el;
}

function renderSlot(slot,menus,prices){
 const name=slot.dataset.slot, everything=[...menus,...prices];
 const rows=(name==='starting'?everything.filter(r=>r.onPricing&&isPrice(r.price)):everything.filter(r=>r.section===name)).sort(byOrder);
 if(!everything.length)return; // tables not set up: leave the page as built. An emptied area stays empty.
 const shown=rows.filter(r=>!r.hidden);
 const old=new Map([...slot.children].filter(c=>c.dataset.item).map(c=>[c.dataset.item,c]));
 // A plain list of dishes: one row of the table holds every line.
 if(slot.tagName==='UL'||(slot.tagName==='TBODY'&&name.startsWith('lunch-'))){
  const dishes=shown.flatMap(r=>lines(r.dishes1)), before=[...slot.children];
  slot.replaceChildren(...dishes.map((dish,i)=>{
   if(slot.tagName==='UL'){const li=before[i]??make('li');li.textContent=dish;return li;}
   const tr=before[i]??make('tr');tr.replaceChildren(make('td',dish),make('td',''),make('td',''));return tr;
  }));
  return;
 }
 const fixed=[...slot.children].filter(c=>!c.dataset.item); // e.g. "Outside London"
 const built=shown.map(row=>slot.tagName==='TBODY'
  ?tableRow(row,old.get(priceKey(row)),(name==='starting'||name==='minimums')&&row.listName?row.listName:row.title)
  :card(row,old.get(row.key)));
 slot.replaceChildren(...built,...fixed);
}

async function menusAndPrices(){
 const [menus,prices]=await Promise.all([readAll('Menus'),readAll('PriceList')]);
 for(const slot of slots)renderSlot(slot,menus,prices);
 const records=new Map();
 for(const row of [...menus,...prices])if(row.price!==undefined)records.set(priceKey(row),{title:row.priceName||row.title,price:row.price,vatRate:isPrice(row.vatRate)?row.vatRate:20});
 let missing=false;
 for(const el of document.querySelectorAll('[data-cms-price]')){
  const item=records.get(el.dataset.cmsPrice);
  if(!item||!isPrice(item.price)){priceUnavailable(el);missing=true;continue;}
  el.textContent=el.dataset.cmsField==='title'?(item.title===el.dataset.cmsOriginalName?el.dataset.cmsOriginal:item.title):money(el.dataset.cmsField==='vat'?incVat(item):item.price);
  el.dataset.cmsReady='true';
 }
 if(missing)notice('Some prices are being updated. Please contact us for a current quotation.');
 return records;
}
async function copy(){
 const {nodes,records}=await readFor('WebsiteCopy','[data-cms-copy],[data-cms-attributes]','cmsCopy');
 for(const el of nodes){
  if(el.dataset.cmsAttributes){for(const [attribute,key] of Object.entries(JSON.parse(el.dataset.cmsAttributes))){const item=records.get(key);if(!item)continue;el.setAttribute(attribute,item.text??'');}continue;}
  const item=records.get(el.dataset.cmsCopy);if(!item)continue;
  if(el.tagName==='META')el.content=item.text??'';else el.textContent=item.text??'';
  if(typeof item.link==='string' && safeURL(item.link)){const a=el.closest('a');if(a)a.setAttribute('href',item.link);}
 }
}
async function images(){
 const {nodes,records}=await readFor('WebsiteImages','[data-cms-image]','cmsImage');
 for(const el of nodes){
  const item=records.get(el.dataset.cmsImage);if(!item)continue;
  if(item.src && safeURL(item.src) && el.getAttribute('src')!==item.src){el.src=item.src;el.removeAttribute('srcset');}
  if(el.tagName==='VIDEO'){if(item.poster && safeURL(item.poster))el.poster=item.poster;}else el.alt=item.alt??'';
 }
}
let refreshing=false;
async function refresh(){
 if(refreshing)return;refreshing=true;
 try {
  await accessToken();
  const results=await Promise.allSettled([menusAndPrices(),copy(),images()]);
  if(results[0].status==='fulfilled')for(const el of document.querySelectorAll('[data-cms-meta-prices]')){const refs=JSON.parse(el.dataset.cmsMetaPrices);let i=0;el.content=el.content.replace(/£(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?/g,original=>{const ref=refs[i++];const item=ref&&results[0].value.get(ref[0]);return item?money(ref[1]==='vat'?Math.round(item.price*(1+item.vatRate/100)*100)/100:item.price):original;});}
  if(results[0].status==='rejected')document.querySelectorAll('[data-cms-price]').forEach(priceUnavailable);
  if(results.some(r=>r.status==='rejected')){
   results.forEach(r=>{if(r.status==='rejected')console.error('Website CMS:',r.reason);});
   notice('We could not load the latest website updates. Please contact us to confirm menu details and prices.');
   document.documentElement.dataset.cmsState='error';
  }else {document.documentElement.dataset.cmsState='ready';if(!document.querySelector('[data-cms-field="price"]') || ![...document.querySelectorAll('[data-cms-field="price"]')].some(el=>el.textContent==='Please enquire'))document.getElementById('cms-notice')?.remove();}
 }catch(e){document.querySelectorAll('[data-cms-price]').forEach(priceUnavailable);notice('Prices are temporarily unavailable. Please contact us for a quotation.');console.error('Website CMS:',e);document.documentElement.dataset.cmsState='error';}
 finally{refreshing=false;}
}
await refresh();
// Returning to an open tab also picks up dashboard edits; no stale content cache.
window.addEventListener('pageshow',event=>{if(event.persisted)refresh();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
