// Adds page-group fields to Menus / PriceList and the dish lists that were not menu cards.
// Safe to rerun: only fills fields that are still unset and never rewrites prices or dishes.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const token=execFileSync('npx',['-y','@wix/cli@latest','token','--site','ad663de3-c86e-4019-a673-c9ffda494cd8'],{encoding:'utf8'}).trim();
const api=async(p,body,method)=>{const r=await fetch('https://www.wixapis.com'+p,{method:method??(body?'POST':'GET'),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body&&JSON.stringify(body)});if(!r.ok)throw Error(p+' '+r.status+' '+(await r.text()).slice(0,600));return r.json();};
const all=async id=>{const out=[];for(let offset=0;;offset+=100){const r=await api('/wix-data/v2/items/query',{dataCollectionId:id,query:{paging:{limit:100,offset}}});out.push(...r.dataItems.map(i=>i.data));if(r.dataItems.length<100)return out;}};
const decode=s=>s.replace(/<[^>]+>/g,'').replace(/&#x27;|&#39;|&apos;|&rsquo;/g,m=>m==='&rsquo;'?'’':"'").replaceAll('&quot;','"').replaceAll('&amp;','&').trim();

const FIELDS=[['section','Page group','TEXT'],['hidden','Hidden from website','BOOLEAN'],['onPricing','Show on Pricing page','BOOLEAN'],['listName','Label on Pricing page','TEXT'],['priceName','Name used in page text','TEXT']];
for(const id of ['Menus','PriceList']){
 const r=await api('/wix-data/v2/collections/'+id);const schema=r.collection??r.dataCollection;
 for(const [key,displayName,type] of FIELDS)if(!schema.fields.some(f=>f.key===key))
  await api('/wix-data/v2/collections/create-field',{dataCollectionId:id,field:{key,displayName,type,plugins:[{type:'CMS',cmsOptions:{internal:true}}]}});
}

function menuFields(m){
 const section={Breakfast:'breakfast','Mid-morning':'mid-morning',Lunch:m.order<=6?'lunch-packages':'lunch-buffets','Canapés':'canapes',Dinner:m.order<=5?'dinner-feast':'dinner-courses',Conference:'conference'}[m.tab];
 const out={section,hidden:false,onPricing:['breakfast','mid-morning','lunch-packages'].includes(section)};
 if(section==='breakfast')Object.assign(out,{title:'The '+m.title.replace(/^The /,''),priceName:m.title.replace(/^The /,''),listName:m.title.replace(/^The /,'')});
 return out;
}
function priceFields(p){
 const t=p.title;
 const section=p.tab==='Breakfast'?'breakfast-extras':p.tab==='Dinner'?'dining':p.tab==='Canapés'?(/canapés$/.test(t)?'canape-packages':/bowls$/.test(t)?'bowl-packages':'drinks-price')
  :t.startsWith('Minimum order')?'minimums':/Fulham Reach|Hammersmith|West London|Central London/.test(t)?'delivery':'service';
 const listName={'Six canapés':'Canapé Reception, six pieces','Three bowls':'Bowl Food Reception, three bowls'}[t]??(section==='minimums'?t.replace('Minimum order — ',''):undefined);
 return {section,hidden:false,onPricing:section==='dining'||['Six canapés','Three bowls'].includes(t),...(listName?{listName}:{})};
}
for(const [id,derive] of [['Menus',menuFields],['PriceList',priceFields]]){
 for(const item of await all(id)){
  if(item.section)continue;
  const fields=derive(item);
  await api('/wix-data/v2/items/'+item._id,{dataCollectionId:id,patch:{dataItemId:item._id,fieldModifications:Object.entries(fields).map(([fieldPath,value])=>({fieldPath,action:'SET_FIELD',setFieldOptions:{value}}))}},'PATCH');
 }
}

// Dish lists that live on the pages as chips or one-column tables.
const lunch=readFileSync('deploy/lunch.html','utf8'), canapes=readFileSync('deploy/canapes.html','utf8');
const slot=(html,name)=>{
 const m=html.match(new RegExp(`<(ul|tbody)[^>]*data-slot="${name}"[^>]*>([\\s\\S]*?)</\\1>`));assert(m,'No slot '+name);
 return [...m[2].matchAll(m[1]==='ul'?/<li[^>]*>([\s\S]*?)<\/li>/g:/<tr[^>]*>\s*<td[^>]*>([\s\S]*?)<\/td>/g)].map(x=>decode(x[1]));
};
const LISTS=[['lunch-sandwiches','Sandwiches and wraps','Lunch',lunch],['lunch-mains','Hot mains','Lunch',lunch],['lunch-salads','Salads and accompaniments','Lunch',lunch],['lunch-desserts','Desserts','Lunch',lunch],['bowl-dishes','Bowl food dishes','Canapés',canapes],['drinks','Drinks','Canapés',canapes]];
const have=new Set((await all('Menus')).map(m=>m.section));
const add=LISTS.filter(([s])=>!have.has(s)).map(([section,title,tab,html])=>{const dishes=slot(html,section);assert(dishes.length,'Empty list '+section);return {data:{title,tab,section,order:1,key:'list-'+section,hidden:false,onPricing:false,dishes1:dishes.join('\n')}};});
if(add.length)await api('/wix-data/v2/bulk/items/insert',{dataCollectionId:'Menus',dataItems:add,returnEntity:false});

const menus=await all('Menus'), prices=await all('PriceList');
assert.equal(menus.length,41);assert.equal(prices.length,29);
assert(menus.concat(prices).every(i=>i.section));
const tally=rows=>rows.reduce((a,r)=>(a[r.section]=(a[r.section]??0)+1,a),{});
console.log('Menus',tally(menus));console.log('PriceList',tally(prices));
console.log('On Pricing page:',menus.concat(prices).filter(i=>i.onPricing).length);
