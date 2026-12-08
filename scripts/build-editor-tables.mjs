// One-off: create the client-editor tables (Menus, PriceList) from the CURRENT live MenuContents + MenuPrices.
// Old collections are only read. Dry run by default; pass --write to create. Refuses to touch non-empty tables.
// cms/editor-tables.json records what was copied, for re-syncing before switch-over.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const SITE='ad663de3-c86e-4019-a673-c9ffda494cd8';
const token=execFileSync('npx',['-y','@wix/cli@latest','token','--site',SITE],{encoding:'utf8'}).trim();
const api=async(p,body)=>{const r=await fetch('https://www.wixapis.com'+p,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body&&JSON.stringify(body)});if(!r.ok)throw Error(p+' '+r.status+' '+(await r.text()).slice(0,600));return r.json();};
const all=async id=>{const out=[];for(let offset=0;;offset+=100){const r=await api('/wix-data/v2/items/query',{dataCollectionId:id,query:{paging:{limit:100,offset}}});out.push(...r.dataItems.map(i=>i.data));if(r.dataItems.length<100)return out;}};
const decode=s=>s.replaceAll('&nbsp;',' ').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replace(/&#x27;|&#39;|&apos;/g,"'").replaceAll('&amp;','&').trim();
const files={breakfast:'Breakfast','mid-morning':'Mid-morning',lunch:'Lunch',canapes:'Canapés',dinner:'Dinner',catering:'Conference'};
const pages=Object.entries(files).map(([f,tab])=>({tab,html:readFileSync(`deploy/${f}.html`,'utf8')}));
const extra=['pricing','faq'].map(f=>readFileSync(`deploy/${f}.html`,'utf8')).join('');

function parse(html){
 const sections=[];let note='',heading='';
 for(const m of html.matchAll(/<h4>([\s\S]*?)<\/h4>|<ul>([\s\S]*?)<\/ul>|<p class="mc__note">([\s\S]*?)<\/p>/g)){
  if(m[1]!==undefined)heading=decode(m[1]);
  else if(m[2]!==undefined){sections.push({heading,dishes:[...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x=>decode(x[1]))});heading='';}
  else note=decode(m[3]);
 }
 return {sections,note};
}
const squash=s=>decode(s.replace(/>\s+</g,'><'));
const rebuild=({sections,note})=>sections.map(s=>(s.heading?`<h4>${s.heading}</h4>`:'')+`<ul>${s.dishes.map(d=>`<li>${d}</li>`).join('')}</ul>`).join('')+(note?`<p class="mc__note">${note}</p>`:'');

const contents=await all('MenuContents'), prices=await all('MenuPrices');
const norm=s=>s.toLowerCase().replace(/^the /,'').trim();
const usedPrices=new Set(), menus=[];
for(const {tab,html} of pages){
 const keys=[...new Set([...html.matchAll(/data-cms-menu="(\w+)"/g)].map(m=>m[1]))];
 keys.forEach((key,i)=>{
  const c=contents.find(x=>x.key===key);assert(c,'No live menu for '+key);
  const parsed=parse(c.items);
  assert.equal(rebuild(parsed),squash(c.items),'Menu does not rebuild exactly: '+c.title);
  assert(parsed.sections.length<=3,'More than three sections: '+c.title);
  // Conference stages never take a price, even when a stage shares a package name.
  const p=tab==='Conference'?undefined:prices.find(x=>norm(x.title)===norm(c.title)&&html.includes(`data-cms-price="${x.key}"`));
  const row={title:(p?.title??c.title).replace(/^(The Conference|Canapés) — /,''),tab,order:i+1,note:parsed.note,key};
  [0,1,2].forEach(n=>{row['heading'+(n+1)]=parsed.sections[n]?.heading??'';row['dishes'+(n+1)]=parsed.sections[n]?.dishes.join('\n')??'';});
  if(p){usedPrices.add(p.key);Object.assign(row,{price:p.price,vatRate:p.vatRate,priceKey:p.key});}
  menus.push(row);
 });
}
// Every other price the pages show goes in the price list, under the first tab whose page shows it.
const priceList=[], order={};
const shown=[...pages.filter(p=>p.tab!=='Conference'),{tab:'Delivery & service',html:extra}];
for(const {tab,html} of shown)for(const m of html.matchAll(/data-cms-price="(\w+)"/g)){
 const p=prices.find(x=>x.key===m[1]);
 if(!p||usedPrices.has(p.key))continue;
 usedPrices.add(p.key);order[tab]=(order[tab]??0)+1;
 priceList.push({title:p.title,tab,order:order[tab],price:p.price,vatRate:p.vatRate,key:p.key});
}
const count=rows=>rows.reduce((a,r)=>(a[r.tab]=(a[r.tab]??0)+1,a),{});
console.log('Menus',menus.length,count(menus),'| priced',menus.filter(m=>m.price!==undefined).length);
console.log('PriceList',priceList.length,count(priceList));
console.log('Live prices left out (not on the new pages):',prices.filter(p=>!usedPrices.has(p.key)).map(p=>p.title));
if(!process.argv.includes('--write'))process.exit(0);

const field=([key,displayName,type,internal])=>({key,displayName,type,...(internal?{plugins:[{type:'CMS',cmsOptions:{internal:true}}]}:{})});
const common=[['title','Name','TEXT'],['tab','Tab','TEXT'],['order','Order','NUMBER'],['price','Price (£, before VAT)','NUMBER']];
const hidden=[['key','Website connection','TEXT',true],['vatRate','VAT rate','NUMBER',true]];
const schemas={
 Menus:{name:'Menus (use the Menus & Prices page)',rows:menus,fields:[...common,['heading1','Heading 1','TEXT'],['dishes1','Dishes 1','TEXT'],['heading2','Heading 2','TEXT'],['dishes2','Dishes 2','TEXT'],['heading3','Heading 3','TEXT'],['dishes3','Dishes 3','TEXT'],['note','Note','TEXT'],...hidden,['priceKey','Price connection','TEXT',true]]},
 PriceList:{name:'Price list (use the Menus & Prices page)',rows:priceList,fields:[...common,...hidden]}
};
const listed=await api('/wix-data/v2/collections');
const existing=(listed.collections??listed.dataCollections??[]).map(c=>c.id);
for(const [id,s] of Object.entries(schemas)){
 if(!existing.includes(id))await api('/wix-data/v2/collections',{collection:{id,displayName:s.name,displayField:'title',fields:s.fields.map(field),permissions:{insert:'ADMIN',update:'ADMIN',remove:'ADMIN',read:'ANYONE'}}});
 assert.equal((await all(id)).length,0,id+' already has items; not writing');
 await api('/wix-data/v2/bulk/items/insert',{dataCollectionId:id,dataItems:s.rows.map(data=>({data})),returnEntity:false});
 const stored=await all(id);
 assert.equal(stored.length,s.rows.length,id+' count mismatch');
 for(const row of s.rows){const got=stored.find(x=>x.key===row.key);for(const [k,v] of Object.entries(row))assert.equal(got?.[k]??'',v,`${id} ${row.title} ${k}`);}
 console.log(id,'created and verified:',stored.length);
}
writeFileSync('cms/editor-tables.json',JSON.stringify({menus,priceList},null,2)+'\n');
