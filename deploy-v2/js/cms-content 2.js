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
 if(collection==='MenuPrices')for(const el of document.querySelectorAll('[data-cms-meta-prices]'))for(const [key] of JSON.parse(el.dataset.cmsMetaPrices))if(!keys.includes(key))keys.push(key);
 const records=new Map();
 for(let start=0;start<keys.length;start+=100){
  const result=await queryItems(collection,{filters:[{field:'key',op:'in',value:keys.slice(start,start+100)}],limit:100});
  for(const item of result.items)records.set(item.key,item);
 }
 return {nodes,records};
}
// Only safe formatting is accepted from the rich text menu editor.
function menuItems(html) {
 const doc=new DOMParser().parseFromString('<!doctype html><html><body>'+String(html)+'</body></html>','text/html');
 const out=document.createDocumentFragment();
 const allowed=new Set(['H2','H3','H4','H5','P','UL','OL','LI','STRONG','B','EM','I','BR','A']);
 function append(source,target){
  for(const node of source.childNodes){
   if(node.nodeType===3){target.append(document.createTextNode(node.textContent));continue;}
   if(node.nodeType!==1 || ['SCRIPT','STYLE','IFRAME','OBJECT','IMG','SVG'].includes(node.tagName))continue;
   if(!allowed.has(node.tagName)){append(node,target);continue;}
   const el=document.createElement(/^H[2-5]$/.test(node.tagName)?'h4':node.tagName.toLowerCase());
   if(el.tagName==='A' && safeURL(node.getAttribute('href')??''))el.setAttribute('href',node.getAttribute('href'));
   if(node.classList.contains('mc__note'))el.className='mc__note';
   append(node,el);target.append(el);
  }
 }
 append(doc.body,out);return out;
}

async function prices(){
 const {nodes,records}=await readFor('MenuPrices','[data-cms-price]','cmsPrice');
 let missing=false;
 for(const el of nodes){
  const item=records.get(el.dataset.cmsPrice);
  if(!item || typeof item.price!=='number' || !Number.isFinite(item.price) || item.price<0 || typeof item.vatRate!=='number' || !Number.isFinite(item.vatRate) || item.vatRate<0){priceUnavailable(el);missing=true;continue;}
  el.textContent=el.dataset.cmsField==='title'?(item.title===el.dataset.cmsOriginalName?el.dataset.cmsOriginal:item.title):money(el.dataset.cmsField==='vat'?Math.round(item.price*(1+item.vatRate/100)*100)/100:item.price);
  el.dataset.cmsReady='true';
 }
 if(missing)notice('Some prices are being updated. Please contact us for a current quotation.');
 return records;
}
async function copy(){
 const {nodes,records}=await readFor('WebsiteCopy','[data-cms-copy],[data-cms-attributes]','cmsCopy');
 for(const el of nodes){
  if(el.dataset.cmsAttributes){for(const [attribute,key] of Object.entries(JSON.parse(el.dataset.cmsAttributes))){const item=records.get(key);if(!item)throw Error('Missing label');el.setAttribute(attribute,item.text??'');}continue;}
  const item=records.get(el.dataset.cmsCopy);if(!item)throw Error('Missing website copy');
  if(el.tagName==='META')el.content=item.text??'';else el.textContent=item.text??'';
  if(typeof item.link==='string' && safeURL(item.link)){const a=el.closest('a');if(a)a.setAttribute('href',item.link);}
 }
}
async function menus(){
 const {nodes,records}=await readFor('MenuContents','[data-cms-menu]','cmsMenu');
 for(const el of nodes){const item=records.get(el.dataset.cmsMenu);if(!item)throw Error('Missing menu contents');el.replaceChildren(menuItems(item.items??''));}
}
async function images(){
 const {nodes,records}=await readFor('WebsiteImages','[data-cms-image]','cmsImage');
 for(const el of nodes){
  const item=records.get(el.dataset.cmsImage);if(!item)throw Error('Missing website photo');
  if(item.src && safeURL(item.src) && el.getAttribute('src')!==item.src){el.src=item.src;el.removeAttribute('srcset');}
  if(el.tagName==='VIDEO'){if(item.poster && safeURL(item.poster))el.poster=item.poster;}else el.alt=item.alt??'';
 }
}
let refreshing=false;
async function refresh(){
 if(refreshing)return;refreshing=true;
 try {
  await accessToken();
  const results=await Promise.allSettled([prices(),copy(),menus(),images()]);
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
