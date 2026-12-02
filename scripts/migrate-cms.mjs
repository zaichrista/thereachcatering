// One-time, additive migration. Existing CMS items are never overwritten.
// Contracts: wix-manage/references/cms/{cms-schema-management,cms-data-items-crud}.md
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const {siteId}=JSON.parse(readFileSync('wix.config.json','utf8'));
const source=JSON.parse(readFileSync('cms/migration.json','utf8'));
const token=execFileSync('npx',['-y','@wix/cli@latest','token','--site',siteId],{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
async function api(path,body,method=body?'POST':'GET') {
 const r=await fetch('https://www.wixapis.com'+path,{method,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 const j=await r.json(); if(!r.ok)throw Error(`${r.status} ${path}: ${JSON.stringify(j)}`);return j;
}
import {definitions,fieldsFor} from '../cms/collections.mjs';
const existing=await api('/wix-data/v2/collections');
for(const [id,def] of Object.entries(definitions)) {
 const current=(existing.collections??existing.dataCollections??[]).find(c=>c.id===id);
 if(current?.plugins?.some(p=>p.type!=='EDITABLE_PAGE_LINK'))throw Error(`Review collection plugins before migration: ${id}`);
 if(!current)await api('/wix-data/v2/collections',{collection:{id,displayName:def.name,displayField:'title',fields:fieldsFor(def),permissions:{insert:'ADMIN',update:'ADMIN',remove:'ADMIN',read:'ANYONE'}}});
 if(current)for(const [key,displayName,type] of def.fields)if(!(current.fields??[]).some(f=>f.key===key))await api('/wix-data/v2/collections/create-field',{dataCollectionId:id,field:{key,displayName,type}});
 const keys=new Set();
 for(let offset=0;;offset+=100){
  const r=await api('/wix-data/v2/items/query',{dataCollectionId:id,query:{paging:{limit:100,offset}}});
  if(!Array.isArray(r.dataItems))throw Error('Invalid query response');
  r.dataItems.forEach(i=>keys.add(i.data.key)); if(r.dataItems.length<100)break;
 }
 const missing=source[id].filter(i=>!keys.has(i.key));
 for(let offset=0;offset<missing.length;offset+=100){
  const r=await api('/wix-data/v2/bulk/items/insert',{dataCollectionId:id,dataItems:missing.slice(offset,offset+100).map(data=>({data})),returnEntity:true});
  if(r.bulkActionMetadata?.totalFailures || r.results?.some(x=>x.error))throw Error(JSON.stringify(r));
 }
 console.log(`${id}: ${missing.length} added; ${keys.size} existing records preserved`);
}
