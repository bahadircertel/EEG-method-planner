from pathlib import Path
import json,hashlib,sys
A=Path(__file__).resolve().parent
anonymous='--anonymous' in sys.argv
out=Path(sys.argv[sys.argv.index('--output')+1]) if '--output' in sys.argv else A/'index.html'
compact=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
items={'__DATA__':compact(json.loads((A/'data/active_bundle.json').read_text(encoding='utf8'))),'__TRANSLATIONS__':compact(json.loads((A/'data/translations.en.json').read_text(encoding='utf8'))),'__DOCS__':compact(json.loads((A/'data/planning_docs.json').read_text(encoding='utf8'))),'__DISTRIBUTION__':compact({'edition':'anonymous-review' if anonymous else 'public','publicEntryPoint':None if anonymous else 'https://bahadircertel.github.io/EEG-method-planner/'})}
for key,name in [('__CORE__','core.js'),('__ENGINE__','engine.js'),('__I18N__','i18n.js'),('__APP__','app.js'),('__METHODS__','methods.js')]:
 value=(A/'src'/name).read_text(encoding='utf8')
 if anonymous:value=value.replace('https://bahadircertel.github.io/EEG-method-planner/','')
 items[key]=value
t=(A/'src/index.template.html').read_text(encoding='utf8')
for key,value in items.items():
 assert t.count(key)==1,key
 t=t.replace(key,value)
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(t,encoding='utf8')
print(hashlib.sha256(out.read_bytes()).hexdigest())
