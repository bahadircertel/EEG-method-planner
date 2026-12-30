from pathlib import Path
from copy import deepcopy
import json,hashlib,sys,sys
A=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text(encoding='utf8'))
base=A/'data/bundle.json';changes=A/'data/v031_coding_corrections.json';C=load(changes)
assert hashlib.sha256(base.read_bytes()).hexdigest()==C['base_archive_sha256']
B=deepcopy(load(base));T=load(A/'data/v031_evidence_traces.json')['traces']
for t in T:
 r=next(r for r in B['reports'] if r['id']==t['report_id'])
 if t['action']=='remove-positive':
  assert t['label'] in r['methods'][t['domain']]
  r['methods'][t['domain']]=[x for x in r['methods'][t['domain']] if x!=t['label']]
  for values in r['method_codes'].values():
   if t['code'] in values:values.remove(t['code'])
  for e in B['evidence']:
   if e['id']==r['id'] and e['code']==t['code']:
    e['archived_state']=e['state'];e['state']='Olumsuz / belirsiz anım';e['review_trace_id']=t['id'];e['review_note']=t['reason']['en']
 else:
  r['methods'][t['domain']].append(t['label']);r['method_codes'].setdefault('feature',[]).append(t['code'])
  n=next(n for n in B['source_notes'] if n['note_id']==t['note_id'])
  B['evidence'].append({'evidence_id':'V08-'+t['id'],'id':r['id'],'domain':t['domain'],'label':t['label'],'note_id':t['note_id'],'field':n['field'],'start':None,'end':None,'matched_text':'ABR','context':n['text'],'state':'Notta adlandırılmış','basis':t['observation']['en'],'identity_level':'bounded primary-source check','label_basis':'V08 explicit correction','code':t['code'],'review_trace_id':t['id']})
B['version']='0.3.1';B['date']='2026-12-27';B['provenance']['version']='0.3.1';B['provenance']['base_archive_version']='0.3.0';B['provenance']['base_archive_sha256']=hashlib.sha256(base.read_bytes()).hexdigest();B['provenance']['coding_corrections_sha256']=hashlib.sha256(changes.read_bytes()).hexdigest();B['provenance']['coding_scope']+=' Four targeted V08 report-label corrections applied transparently; unreviewed detailed codes remain provisional.'
p=Path(sys.argv[sys.argv.index('--output')+1]) if '--output' in sys.argv else A/'data/active_v031.json';p.write_text(json.dumps(B,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(hashlib.sha256(p.read_bytes()).hexdigest())
