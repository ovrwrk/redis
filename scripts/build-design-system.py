"""Rebuild all exported collections and the SVG sprite using only local sources."""
from pathlib import Path
import json,re,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
data=json.loads((ROOT/'assets/tokens/Redis_variables.json').read_text())
def slug(s):
 s=re.sub(r'(^|/),',r'\g<1>0,',s.lower()).replace('с','c')
 return re.sub(r'[^a-z0-9]+','-',s).strip('-')
variables=[(c,v) for c in data['collections'] for g in c['groups'] for v in g['variables']]
byname={v['name']:'--'+slug(c['name'])+'-'+slug(v['name']) for c,v in variables}
assert len(byname)==len(variables)
manifest=[]
def value(v,m):
 x=v['valuesByMode'][m]
 if x['isAlias'] and not byname[x['aliasName']].startswith('--core-'): return 'var('+byname[x['aliasName']]+')'
 val=x['value']
 if v['type']=='COLOR':
  rgb=val['rgba'];return 'rgb('+ ' '.join(str(round(rgb[k]*255,4)) for k in 'rgb')+' / '+str(round(rgb['a'],6))+')'
 if v['type']=='STRING':return json.dumps(val,ensure_ascii=False)
 if v['type']=='BOOLEAN':return '1' if val else '0'
 return str(val)+('' if v['name'].startswith(('opacity/','font-weight/')) else 'px')
css=['/* Generated from Redis_variables.json. Do not edit. Aliases remain CSS references. */']
queries={'sm':'(width < 1200px)','tablet':'(width <= 768px)','mobile':'(width <= 576px)'}
for c in data['collections']:
 if c['name']=='core': continue  # Figma-only workarounds are not a web design-token collection.
 vs=[v for cc,v in variables if cc==c]
 for i,m in enumerate(c['modes']):
  rules='\n'.join('  '+byname[v['name']]+': '+value(v,m['modeId'])+';' for v in vs)
  if i==0:selector=':root'
  else:selector='[data-'+{'color':'color-mode','breakpoint':'breakpoint'}.get(c['name'],c['name'])+'="'+m['name']+'"]'
  css.append(selector+' {\n'+rules+'\n}')
  if c['name']=='breakpoint' and i:css.append('@media '+queries[m['name']]+' {\n  :root {\n'+rules+'\n  }\n}')
 for v in vs:manifest.append({'id':v['id'],'collection':c['name'],'name':v['name'],'css':byname[v['name']],'type':v['type']})
(ROOT/'tokens.css').write_text('\n\n'.join(css)+'\n')
(ROOT/'assets/tokens/manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
ET.register_namespace('','http://www.w3.org/2000/svg')
ns='{http://www.w3.org/2000/svg}'
sprite=ET.Element(ns+'svg');defs=ET.SubElement(sprite,ns+'defs')
for path in sorted((ROOT/'assets/icons/source').glob('*.svg')):
 source=ET.fromstring(path.read_text());name='icon-'+slug(path.stem)
 symbol=ET.SubElement(defs,ns+'symbol',{'id':name,'viewBox':source.get('viewBox','0 0 16 16')})
 ids={el.get('id'):name+'-'+el.get('id') for el in source.iter() if el.get('id')}
 for el in source.iter():
  for attr,val in list(el.attrib.items()):
   if attr=='id':el.set(attr,ids[val]);continue
   for old,new in ids.items():
    val=val.replace('url(#'+old+')','url(#'+new+')')
    if val=='#'+old:val='#'+new
   if path.stem not in ['max','tg','vk'] and val.lower() in ['#242a33','#242a33ff']:val='currentColor'
   el.set(attr,val)
 for child in source:symbol.append(child)
serialized=ET.tostring(sprite,encoding='unicode')
(ROOT/'assets/icons/sprite.svg').write_text(serialized)
html=(ROOT/'index.html').read_text();html=re.sub(r'\n?<!-- SVG SPRITE START -->[\s\S]*?<!-- SVG SPRITE END -->','',html)
inline=serialized.replace('<svg ','<svg class="svg-sprite" aria-hidden="true" focusable="false" ',1)
html=html.replace('<body>','<body>\n<!-- SVG SPRITE START -->'+inline+'<!-- SVG SPRITE END -->')
(ROOT/'index.html').write_text(html)
print(f'Generated {len(manifest)} web tokens and {len(list(defs))} symbols')
