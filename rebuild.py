from pathlib import Path
import json,hashlib
A=Path(__file__).resolve().parent
compact=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
items={'__DATA__':compact(json.loads((A/'data/bundle.json').read_text(encoding='utf8'))),'__TRANSLATIONS__':compact(json.loads((A/'data/translations.en.json').read_text(encoding='utf8'))),'__DOCS__':compact(json.loads((A/'data/planning_docs.json').read_text(encoding='utf8')))}
for key,name in [('__CORE__','core.js'),('__ENGINE__','engine.js'),('__I18N__','i18n.js'),('__APP__','app.js'),('__METHODS__','methods.js')]:items[key]=(A/'src'/name).read_text(encoding='utf8')
t=(A/'src/index.template.html').read_text(encoding='utf8')
for key,value in items.items():
 assert t.count(key)==1,key
 t=t.replace(key,value)
(A/'index.html').write_text(t,encoding='utf8')
print(hashlib.sha256((A/'index.html').read_bytes()).hexdigest())
