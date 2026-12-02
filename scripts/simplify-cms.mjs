// Scope: simplify CMS presentation, merge split menu sections, remove the 18 rejected dish prices.
// Read contracts: wix-manage CMS CRUD/schema and official Update Data Collection Field docs.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {isDeepStrictEqual} from 'node:util';
import {definitions,fieldsFor} from '../cms/collections.mjs';
const source=JSON.parse(readFileSync('cms/migration.json'));
const policy=JSON.parse(readFileSync('cms/price-policy.json'));
const {siteId}=JSON.parse(readFileSync('wix.config.json'));
const token=execFileSync('npx',['-y','@wix/cli@latest','token','--site',siteId],{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
async function api(path,body,method=body?'POST':'GET'){
 const r=await fetch('https://www.wixapis.com'+path,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 const j=await r.json();if(!r.ok)throw Error(`${r.status} ${path}: ${JSON.stringify(j)}`);
 if(j.bulkActionMetadata?.totalFailures || j.results?.some(x=>x.itemMetadata?.success===false || x.error))throw Error('Bulk operation failed: '+JSON.stringify(j));return j;
}
async function read(id){let out=[];for(let offset=0;;offset+=100){const r=await api('/wix-data/v2/items/query',{dataCollectionId:id,query:{paging:{limit:100,offset}}});if(!Array.isArray(r.dataItems))throw Error('Invalid query');out.push(...r.dataItems);if(r.dataItems.length<100)return out;}}
const before={};
for(const id of Object.keys(definitions)){
 const r=await api('/wix-data/v2/collections/'+id);const schema=r.collection??r.dataCollection;
 if(!schema || schema.plugins?.some(p=>p.type!=='EDITABLE_PAGE_LINK'))throw Error('Review collection workflow: '+id);
 before[id]={schema,items:await read(id)};
}
writeFileSync('cms/simplification-safety-copy.json',JSON.stringify(before,null,2));
// Reject a race with client edits before regrouping existing menus.
const baseline=JSON.parse(readFileSync('cms/before-simplification.json'));
for(const id of ['MenuPrices','MenuContents']){
 const prior=new Map(baseline.items[id].map(i=>[i.id,i.data]));
 for(const item of before[id].items){const old=prior.get(item.id);if(!old || !isDeepStrictEqual(old,item.data))throw Error('CMS edited during preparation; re-read before regrouping '+id);}
}
for(const [id,def] of Object.entries(definitions)){
 await api('/wix-data/v2/collections/'+id,{dataCollection:{id,displayName:def.name,displayField:'title'}},'PATCH');
 for(const field of fieldsFor(def)){
  const current=before[id].schema.fields.find(f=>f.key===field.key);
  if(!current)throw Error('Missing field '+field.key);
  await api('/wix-data/v2/collections/update-field',{dataCollectionId:id,field:{...field,...(current.typeMetadata?{typeMetadata:current.typeMetadata}:{}),...(current.required?{required:true}:{}),plugins:[...(current.plugins??[]).filter(p=>p.type!=='CMS'),...(field.plugins??[])]}});
 }
 console.log(id+': readable labels; internal fields hidden');
}
// Existing bindings retain their IDs. Merge full menus into the first retained section.
const keep=new Set(source.MenuContents.map(i=>i.key));
for(const data of source.MenuContents){
 const item=before.MenuContents.items.find(i=>i.data.key===data.key);if(!item)throw Error('Missing retained menu');
 const changed=['title','items'].filter(k=>item.data[k]!==data[k]);if(!changed.length)continue;
 await api('/wix-data/v2/items/'+item.id,{dataCollectionId:'MenuContents',patch:{dataItemId:item.id,fieldModifications:changed.map(k=>({fieldPath:k,action:'SET_FIELD',setFieldOptions:{value:data[k]}}))}},'PATCH');
}
const redundant=before.MenuContents.items.filter(i=>!keep.has(i.data.key));
// Verify every removed list is contained in a retained complete menu before removing duplicates.
for(const item of redundant){if(!source.MenuContents.some(i=>i.items.includes(item.data.items)))throw Error('Menu content not retained: '+item.data.title);}
if(redundant.length)await api('/wix-data/v2/bulk/items/remove',{dataCollectionId:'MenuContents',dataItemIds:redundant.map(i=>i.id)});
const rejected=before.MenuPrices.items.filter(i=>policy.removedStandaloneDishes.includes(i.data.title));
if(rejected.length!==18)throw Error('Expected exactly the 18 rejected standalone dishes');
await api('/wix-data/v2/bulk/items/remove',{dataCollectionId:'MenuPrices',dataItemIds:rejected.map(i=>i.id)});
const after={};for(const id of Object.keys(definitions))after[id]=await read(id);
if(after.MenuPrices.some(i=>policy.removedStandaloneDishes.includes(i.data.title)))throw Error('Rejected prices still present');
for(const item of after.MenuPrices){const old=before.MenuPrices.items.find(i=>i.id===item.id);if(item.data.price!==old.data.price)throw Error('Unexpected price change');}
writeFileSync('cms/after-simplification.json',JSON.stringify(after,null,2));
console.log(JSON.stringify({removedStandalonePrices:rejected.map(i=>i.data.title),menusBefore:before.MenuContents.items.length,menusAfter:after.MenuContents.length,pricesRemaining:after.MenuPrices.length}));
