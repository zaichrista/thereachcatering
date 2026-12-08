"""Annotate the existing static pages without reserializing or changing their layout.
Re-run after build-pages.mjs. This produces migration inputs, never overwrites live CMS edits.
"""
from html.parser import HTMLParser
from html import unescape, escape
from pathlib import Path
import hashlib, json, re
ROOT=Path(__file__).resolve().parent.parent
POLICY=json.loads((ROOT/'cms'/'price-policy.json').read_text())
COLLECTIONS={k:{} for k in ['MenuPrices','MenuContents','WebsiteCopy','WebsiteImages']}
def key(s): return hashlib.sha256(s.encode()).hexdigest()[:24]
def plain(s): return unescape(re.sub('<[^>]+>','',s)).strip()
ALIASES={
 'the continental breakfast':'Continental Breakfast','the premium breakfast':'Premium Breakfast',
 'tea and coffee':'Tea & Coffee','light refreshments with biscuits':'Light Refreshments',
 'continental breakfast':'Continental Breakfast','premium breakfast':'Premium Breakfast',
 'canapé reception, six pieces':'Six canapés','canapé reception, six pieces':'Six canapés',
 'refreshments with mini pastries or cakes':'Morning Refreshments','bowl food reception, three bowls':'Three bowls','drinks reception, one standard drink per guest':'Drinks reception',
}
DEFAULT={5:'Tea & Coffee',7.5:'Light Refreshments',12:'Morning Refreshments',15:'Light Working Lunch',24:'Complete Hot Buffet',26:'Six canapés',45:'Mediterranean Sharing Feast',65:'Premium Three-Course Private Dining',10:'Drinks reception',23.5:'Riverside Lunch — two courses',28.4:'Riverside Lunch — three courses',75:'Minimum order — Collection',100:'Minimum order — Delivery',250:'Minimum order — Delivery with setup',500:'Minimum order — Staffed catering',2000:'Complimentary tasting — qualifying event value'}
class Node:
 def __init__(self,tag='',attrs=(),start=0,end=0,parent=None):
  self.tag=tag; self.attrs=dict(attrs); self.start=start; self.openend=end; self.end=end; self.close=start; self.parent=parent; self.children=[]; self.texts=[]
 def ancestors(self):
  n=self
  while n: yield n; n=n.parent
 def descendants(self):
  for c in self.children: yield c; yield from c.descendants()
class Parser(HTMLParser):
 def __init__(self,s):
  super().__init__(convert_charrefs=False); self.s=s; self.lines=[0]+[m.end() for m in re.finditer('\n',s)]; self.root=Node(); self.stack=[self.root]; self.nodes=[]; self.feed(s)
 def pos(self):
  a,b=self.getpos(); return self.lines[a-1]+b
 def handle_starttag(self,t,a):
  p=self.pos(); n=Node(t,a,p,p+len(self.get_starttag_text()),self.stack[-1]); n.parent.children.append(n); self.nodes.append(n)
  if t not in ['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']: self.stack.append(n)
 def handle_startendtag(self,t,a): self.handle_starttag(t,a)
 def handle_endtag(self,t):
  for i in range(len(self.stack)-1,0,-1):
   if self.stack[i].tag==t:
    n=self.stack[i]; n.close=self.pos(); n.end=n.close+len(t)+3; self.stack=self.stack[:i]; break
 def handle_data(self,d): self.stack[-1].texts.append((self.pos(),self.pos()+len(d)))
 def handle_entityref(self,n): self.handle_data('&'+n+';')
 def handle_charref(self,n): self.handle_data('&#'+n+';')

def annotate(path):
 s=path.read_text(); s=re.sub(r'<script type="module" src="js/cms-content.js[^>]*></script>','',s)
 if 'data-cms-' in s: raise RuntimeError('Already annotated: rebuild source pages before preparing CMS')
 p=Parser(s); edits=[]; excluded=set(); context=''; page=path.stem
 def inner(n): return s[n.openend:n.close]
 def attr(n,v): edits.append((n.openend-1,n.openend-1,' '+v))
 def price_record(name,amount):
  name=ALIASES.get(name.lower(),name)
  if name not in POLICY['allowedPriceNames']: raise RuntimeError('Unapproved price name: '+name)
  k=key('price:'+name.lower()); old=COLLECTIONS['MenuPrices'].get(k)
  if old and old['price']!=amount: raise RuntimeError(f'Conflicting price for {name}: {amount} vs {old["price"]}')
  COLLECTIONS['MenuPrices'][k]={'key':k,'title':name,'price':amount,'vatRate':0 if name.startswith('Riverside Lunch') or name.startswith('Complimentary tasting') else 20}
  return k
 def context_of(n):
  for a in n.ancestors():
   if a.tag=='tr': return plain(inner(a.children[0]))
   if a.tag=='article' and 'mc' in a.attrs.get('class','').split():
    return next((plain(inner(c)) for c in a.children if c.tag=='h3'),'')
   if a.tag=='li' and a.parent and 'tiles' in a.parent.attrs.get('class','').split():
    return next((plain(inner(c)) for c in a.descendants() if c.tag=='h3'),'')
  return ''
 # Price table cells share one source of truth. Table titles and names remain editable.
 for n in p.nodes:
  if n.tag=='tr' and len(n.children)>=3:
   cells=n.children
   if re.fullmatch(r'£[\d,.]+',plain(inner(cells[1]))) and re.fullmatch(r'£[\d,.]+',plain(inner(cells[2]))):
    name=plain(inner(cells[0])); name='Minimum order — '+name if name in ['Collection','Delivery','Delivery with setup','Staffed catering'] else name; amount=float(plain(inner(cells[1]))[1:].replace(',','')); k=price_record(name,amount)
    for i,c in enumerate(cells[:3]):
     attr(c,f'data-cms-price="{k}" data-cms-field="{["title","price","vat"][i]}"'+(f' data-cms-original="{escape(plain(inner(c)),quote=True)}" data-cms-original-name="{escape(COLLECTIONS["MenuPrices"][k]["title"],quote=True)}"' if i==0 else '')); excluded.add(id(c))
 # A complete menu card is ONE CMS record, including its headings and bullet lists.
 for n in p.nodes:
  if n.tag!='article' or 'mc' not in n.attrs.get('class','').split(): continue
  lists=[c for c in n.children if c.tag=='ul']
  if not lists: continue
  heading=context_of(n); first=lists[0]
  previous=[c for c in n.children if c.start<first.start and c.tag=='h4']
  group=plain(inner(previous[-1])) if previous else ''
  # Reuse the first section's stable binding and CMS item ID.
  k=key('menu:'+heading+':'+group+':'+inner(first))
  start=previous[-1].start if previous else first.start
  contents=s[start:n.close]
  section=next((a for a in n.ancestors() if a.tag=='section'),None)
  section_title=next((plain(inner(c)) for c in section.descendants() if c.tag=='h2'),'') if section else ''
  title=heading
  if page=='conference': title='The Conference — '+heading
  elif page=='long-table': title=section_title+' — '+heading
  elif page=='reception': title='Canapés — '+heading
  COLLECTIONS['MenuContents'][k]={'key':k,'title':title,'items':contents,'page':page}
  edits.append((start,start,f'<div data-cms-menu="{k}">'))
  edits.append((n.close,n.close,'</div>'))
  for c in n.children:
   if c.start>=start: excluded.add(id(c))
 # Preserve every text node, including inline markup and navigation. No layout wrappers change.
 for n in p.nodes:
  if any(id(a) in excluded or a.tag in ['script','style','svg','title','textarea'] for a in n.ancestors()): continue
  if n.tag in ['h1','h2','h3']: context=plain(inner(n))
  # Merge adjacent data/entity callbacks into one editable text run.
  runs=[]
  for a,b in n.texts:
   if runs and runs[-1][1]==a: runs[-1]=(runs[-1][0],b)
   else: runs.append((a,b))
  previous=None
  for start,end in runs:
   raw=s[start:end]
   if not plain(raw): continue
   if n.tag in ['option']: # no spans inside native select options
    k=key('copy:'+raw); COLLECTIONS['WebsiteCopy'][k]={'key':k,'title':plain(raw)[:100],'text':unescape(raw),'page':page,'section':context}; attr(n,f'data-cms-copy="{k}"'); continue
   chunks=[]; last=0
   for m in re.finditer(r'£((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)',raw):
    if m.start()>last: chunks.append(('text',raw[last:m.start()]))
    amount=float(m[1].replace(',','')); suffix=raw[m.end():m.end()+20]
    is_vat=previous is not None and abs(amount-previous[1]*1.2)<.011 and ('inc' in suffix or '(' in raw[last:m.start()])
    if is_vat: k=previous[0]
    else:
     name=context_of(n) or ('Fulham Reach and immediate surroundings' if amount==15 and 'Delivery from' in raw[:m.start()] else 'Buffet setup service' if amount==75 and context=='Delivery with buffet setup' else 'Staff member per hour' if amount==30 and context=='Part-staffed service' else DEFAULT.get(amount)) or f'{context or page} — {amount:g}'
     # Card names containing no named prices still get their own price record.
     k=price_record(name,amount); previous=(k,amount)
    chunks.append(('price',f'<span data-cms-price="{k}" data-cms-field="{"vat" if is_vat else "price"}">{m[0]}</span>')); last=m.end()
   if last<len(raw): chunks.append(('text',raw[last:]))
   out=''
   for kind,value in chunks:
    if kind=='price': out+=value; continue
    if not plain(value): out+=value; continue
    href=n.attrs.get('href','') if n.tag=='a' else ''
    k=key('copy:'+value+':'+href); data={'key':k,'title':plain(value)[:100],'text':unescape(value),'page':page,'section':context}
    if href: data['link']=href
    COLLECTIONS['WebsiteCopy'].setdefault(k,data)
    out+=f'<span data-cms-copy="{k}">{value}</span>'
   edits.append((start,end,out))
 # Form prompts and accessibility labels are editable too.
 for n in p.nodes:
  if any(a.tag=='svg' for a in n.ancestors()): continue
  fields={}
  for field in ['placeholder','aria-label']:
   if not n.attrs.get(field): continue
   value=n.attrs[field]; k=key('attribute:'+field+':'+value)
   COLLECTIONS['WebsiteCopy'][k]={'key':k,'title':field+' — '+value,'text':value,'page':page,'section':'Labels and form prompts'}; fields[field]=k
  if fields: attr(n,'data-cms-attributes="'+escape(json.dumps(fields),quote=True)+'"')
 # Photos and accessibility text; URLs can be replaced with Media Manager URLs.
 for n in p.nodes:
  if n.tag in ['img','video']:
   src=n.attrs.get('src',''); alt=n.attrs.get('alt',n.attrs.get('aria-label','')); k=key('image:'+src+':'+alt)
   COLLECTIONS['WebsiteImages'][k]={'key':k,'title':alt or src.split('/')[-1],'src':src,'alt':alt,'page':page}; 
   if n.tag=='video': COLLECTIONS['WebsiteImages'][k]['poster']=n.attrs.get('poster','')
   attr(n,f'data-cms-image="{k}"')
  if n.tag=='title' or (n.tag=='meta' and (n.attrs.get('name')=='description' or n.attrs.get('property') in ['og:title','og:description'])):
   value=unescape(inner(n)) if n.tag=='title' else n.attrs.get('content',''); k=key('meta:'+page+':'+n.tag+':'+n.attrs.get('property',''))
   COLLECTIONS['WebsiteCopy'][k]={'key':k,'title':page+' — '+('Page title' if n.tag=='title' else n.attrs.get('property','description')),'text':value,'page':page,'section':'Search and sharing'}; attr(n,f'data-cms-copy="{k}"')
 # Keep advertised prices in page descriptions connected to the numeric price fields.
 for n in p.nodes:
  if n.tag!='meta' or not n.attrs.get('content'): continue
  refs=[]; previous=None
  for m in re.finditer(r'£((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)',n.attrs['content']):
   amount=float(m[1].replace(',','')); vat=previous is not None and abs(amount-previous[1]*1.2)<.011
   if vat: k=previous[0]
   elif amount in DEFAULT:
    k=price_record(DEFAULT[amount],amount);previous=(k,amount)
   else: continue
   refs.append([k,'vat' if vat else 'price'])
  if refs: attr(n,'data-cms-meta-prices="'+escape(json.dumps(refs),quote=True)+'"')
 for a,b,v in sorted(edits,reverse=True): s=s[:a]+v+s[b:]
 s=s.replace('</head>','<style>[data-cms-price][data-cms-field="price"]:not([data-cms-ready]),[data-cms-price][data-cms-field="vat"]:not([data-cms-ready]){visibility:hidden}</style>\n</head>')
 s=s.replace('<main id="main">','<main id="main"><noscript><p>Please contact us for current menu prices.</p></noscript>')
 s=s.replace('</body>','<script type="module" src="js/cms-content.js?v=2"></script>\n</body>')
 path.write_text(s)

PAGES=[f for f in sorted((ROOT/'deploy').glob('*.html')) if 'http-equiv="refresh"' not in f.read_text()]
for path in PAGES: annotate(path)
(ROOT/'cms'/'migration.json').write_text(json.dumps({k:list(v.values()) for k,v in COLLECTIONS.items()},ensure_ascii=False,indent=2)+'\n')
# A package name is connected to the same record as its price everywhere it is displayed.
prices={v['title'].lower():k for k,v in COLLECTIONS['MenuPrices'].items()}
used=set()
for path in PAGES:
 s=path.read_text()
 for k,record in COLLECTIONS['WebsiteCopy'].items():
  name=ALIASES.get(record['text'].strip().lower(),record['text'].strip()).lower()
  if name in prices and record.get('section')!='Search and sharing':
   s=s.replace('data-cms-copy="'+k+'"','data-cms-price="'+prices[name]+'" data-cms-field="title" data-cms-original="'+escape(record['text'],quote=True)+'" data-cms-original-name="'+escape(COLLECTIONS['MenuPrices'][prices[name]]['title'],quote=True)+'"')
 used.update(re.findall(r'data-cms-copy="([a-f0-9]+)"',s)); used.update(k for k,v in COLLECTIONS['WebsiteCopy'].items() if v['section']=='Labels and form prompts');path.write_text(s)
COLLECTIONS['WebsiteCopy']={k:v for k,v in COLLECTIONS['WebsiteCopy'].items() if k in used}
(ROOT/'cms'/'migration.json').write_text(json.dumps({k:list(v.values()) for k,v in COLLECTIONS.items()},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:len(v) for k,v in COLLECTIONS.items()}))
