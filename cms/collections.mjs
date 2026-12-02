// Client-facing CMS labels. Connection keys and automatic settings are internal Wix fields.
export const definitions={
 MenuPrices:{name:'1. Change prices',hidden:['key','vatRate'],fields:[['title','Menu or package','TEXT'],['price','Price (£, before VAT)','NUMBER'],['key','Website connection','TEXT'],['vatRate','Automatic VAT rate','NUMBER']]},
 MenuContents:{name:'2. Edit menus',hidden:['key','page'],fields:[['title','Menu name','TEXT'],['items','Edit the menu here','RICH_TEXT'],['key','Website connection','TEXT'],['page','Page','TEXT']]},
 WebsiteCopy:{name:'3. Edit page wording',hidden:['key','link'],fields:[['title','Find this wording','TEXT'],['text','Change the wording here','TEXT'],['page','Page','TEXT'],['section','Section','TEXT'],['key','Website connection','TEXT'],['link','Link destination','TEXT']]},
 WebsiteImages:{name:'4. Change photos',hidden:['key','page'],fields:[['title','Photo name','TEXT'],['src','Photo or video URL','TEXT'],['alt','Describe the photo','TEXT'],['poster','Video cover photo (video only)','TEXT'],['key','Website connection','TEXT'],['page','Page','TEXT']]}
};
export function fieldsFor(def){return def.fields.map(([key,displayName,type])=>({key,displayName,type,...(def.hidden.includes(key)?{plugins:[{type:'CMS',cmsOptions:{internal:true}}]}:{})}));}
