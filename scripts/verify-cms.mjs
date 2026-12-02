// Run with a temporary linkedom install (no app dependency), against live public Wix data.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {parseHTML,DOMParser} from '/private/tmp/reach-cms-check/node_modules/linkedom/esm/index.js';
import {queryItems} from '../deploy/js/wix/items.js';
const all={};
for(const collection of ['MenuPrices','MenuContents','WebsiteCopy','WebsiteImages']){
 all[collection]=[];
 for(let skip=0;;skip+=100){const r=await queryItems(collection,{limit:100,skip});all[collection].push(...r.items);if(!r.hasNext)break;}
 const keys=all[collection].slice(0,3).map(i=>i.key);
 const filtered=await queryItems(collection,{filters:[{field:'key',op:'in',value:keys}],limit:100});
 assert.deepEqual(filtered.items.map(i=>i.key).sort(),keys.sort(),'Live filtered public query: '+collection);
}
let source=readFileSync('scripts/cms-content.js','utf8').replace("import { queryItems } from './wix/items.js';",'const queryItems = globalThis.cmsQuery;').replace("import { accessToken } from './wix/client.js';",'const accessToken = async () => "test";');
globalThis.cmsQuery=async(collection,q)=>({items:all[collection].filter(i=>q.filters[0].value.includes(i.key))});
let run=0;
async function render(file){
 const {document,window}=parseHTML(readFileSync('deploy/'+file,'utf8'));
 const initialText=document.body.textContent.replace(/\s+/g,' ').trim();
 Object.assign(globalThis,{document,window,DOMParser,location:{href:'https://example.com/'+file}});
 await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64')+'#'+run++);
 assert.equal(document.documentElement.dataset.cmsState,'ready',file+': ready');
 if(run<=23){const actual=document.body.textContent.replace(/\s+/g,' ').trim();if(actual!==initialText){let i=0;while(actual[i]===initialText[i])i++;throw Error(file+': content mismatch at '+i+'; actual: '+actual.slice(i-50,i+100)+'; expected: '+initialText.slice(i-50,i+100));}}
 assert.equal(document.getElementById('cms-notice'),null,file+': no missing CMS data');
 assert.equal(document.querySelectorAll('[data-cms-price]:not([data-cms-ready])').length,0,file+': all prices loaded');
 return document;
}
const policy=JSON.parse(readFileSync('cms/price-policy.json'));
assert.equal(all.MenuPrices.length,49);
assert(!all.MenuPrices.some(item=>policy.removedStandaloneDishes.includes(item.title)),'No standalone buffet-dish prices');
assert.equal(all.MenuContents.length,35,'Whole menus replace fragmented sections');
const files=readdirSync('deploy').filter(f=>f.endsWith('.html'));
for(const file of files)await render(file);
const tea=all.MenuPrices.find(i=>i.title==='Tea & Coffee');const original=tea.price;tea.price=6.25;
for(const file of ['pricing.html','morning-table.html','conference.html','index.html']){
 const d=await render(file), els=[...d.querySelectorAll(`[data-cms-price="${tea.key}"]`)];
 assert(els.length,file+': tea reference present');
 for(const el of els){if(el.dataset.cmsField==='price')assert.equal(el.textContent,'£6.25');if(el.dataset.cmsField==='vat')assert.equal(el.textContent,'£7.50');}
}
tea.price=original;
const menu=all.MenuContents.find(i=>i.page==='morning-table');const saved=menu.items;
menu.items='<ul><li>New client menu item</li><li><img src=x onerror=alert(1)>Safe text</li></ul>';
let d=await render('morning-table.html');let list=d.querySelector(`[data-cms-menu="${menu.key}"]`);
assert.equal(list.querySelectorAll('li').length,2);assert.equal(list.querySelector('img'),null);assert.match(list.textContent,/New client menu item/);menu.items=saved;
const oldQuery=globalThis.cmsQuery;globalThis.cmsQuery=async(collection,q)=>{if(collection==='MenuPrices')throw Error('Simulated outage');return oldQuery(collection,q);};
// The error path intentionally emits a console diagnostic.
const {document,window}=parseHTML(readFileSync('deploy/pricing.html','utf8'));Object.assign(globalThis,{document,window});
const originalError=console.error;console.error=()=>{};
await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64')+'#failure');console.error=originalError;
assert.equal(document.documentElement.dataset.cmsState,'error');assert(document.getElementById('cms-notice'));assert.equal(document.querySelectorAll('[data-cms-price][data-cms-field="price"]:not([data-cms-ready])').length,0);
assert([...document.querySelectorAll('[data-cms-field="price"]')].every(e=>e.textContent==='Please enquire'));
console.log(`Passed: public CMS reads and filters; ${files.length} rendered pages; shared price changes + VAT on 4 pages; editable menu lists; HTML safety; outage behavior.`);
