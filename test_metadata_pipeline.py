"""End-to-end contracts over a fresh execution of the actual production entry point."""
from pathlib import Path
import json,hashlib,subprocess,sys,tempfile,shutil
A=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text(encoding='utf8'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
digest=lambda v:hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
cases=[]
def check(name,condition):assert condition,name;cases.append(name)
with tempfile.TemporaryDirectory(prefix='eeg-production-') as td:
 T=Path(td);(T/'data').mkdir()
 for n in ['annotation_audit.py','apply_corrections.py']:shutil.copy2(A/n,T/n)
 for n in ['bundle.json','v031_coding_corrections.json','v031_evidence_traces.json','annotation_adjudications.json','audit_candidate_ids.json','v032_metadata_reference.json','evidence_schema.json']:shutil.copy2(A/'data'/n,T/'data'/n)
 r=subprocess.run([sys.executable,str(T/'annotation_audit.py')],capture_output=True,text=True,encoding='utf8');assert r.returncode==0,r.stderr
 B=load(T/'data/active_bundle.json');audit=load(T/'data/annotation_audit.json');reports={r['id']:r for r in B['reports']};E={e['evidence_id']:e for e in B['evidence']};ref=load(T/'data/v032_metadata_reference.json');schema=load(T/'data/evidence_schema.json')
 negatives=[('ARCH01422','self_report','SAM'),('ARCH01422','self_report','PANAS'),('R01698','self_report','SAM'),('ARCH09423','preprocessing','ICA'),('R01752','preprocessing','ICA'),('R01597','software','EEGLAB'),('R01597','software','CARTOOL'),('R01190','software','R / RStudio'),('R02591','software','EEGLAB'),('R01464','self_report','SAM')]
 positives=[('R02398','self_report','SAM'),('R01171','self_report','SAM'),('R01859','self_report','SD / anlamsal farklılaştırma'),('R02398','software','BrainVision Analyzer'),('ARCH09423','software','MNE-Python'),('R01752','software','EEGLAB'),('R02591','software','R / RStudio')]
 check('production negatives: ten known non-applied/background/reference/lexical cases',all(label not in reports[rid]['methods'][domain] for rid,domain,label in negatives))
 check('production positives: seven retained applied scales/software aliases',all(label in reports[rid]['methods'][domain] for rid,domain,label in positives))
 check('all 4,291 produced records have a permitted qualification type',len(E)==4291 and all(e.get('qualification_type') in schema['qualification_types'] for e in E.values()))
 check('positive state and supported qualification are equivalent',all((e['state']=='Notta adlandırılmış')==(e['qualification_type']=='supported_named_mention') for e in E.values()))
 prs=[e for e in E.values() if e['id']=='ARCH09127' and e['code']=='SEL006']
 check('both PRS witnesses remain qualified with the correct final type',len(prs)==2 and all(e['state']=='Açıklık kontrolü gerekli' and e['qualification_type']=='different-scale-expansion' for e in prs))
 added=[e for e in E.values() if e['evidence_id'].startswith('V09-')]
 check('all 72 added witnesses use the same positive-state schema',len(added)==72 and all(e['qualification_type']=='supported_named_mention' for e in added))
 check('all audit rows mirror produced final evidence state and type',len(audit['evidence_review'])==len(E) and all(row['after']==E[row['evidence_id']]['state'] and row['qualification_type']==E[row['evidence_id']]['qualification_type'] for row in audit['evidence_review']))
 changes=audit['metadata_refinement']['changes']
 check('74 metadata changes are explicit: 72 additions and two PRS types',len(changes)==74 and sum(c['previous_type'] is None for c in changes)==72 and {c['evidence_id'] for c in changes if c['previous_type'] is not None}=={e['evidence_id'] for e in prs})
 check('all 370 report objects, including method lists, are unchanged from 0.3.2',digest(B['reports'])==ref['reports_sha256'])
 check('all evidence IDs and scientific decision states are unchanged',digest([(e['evidence_id'],e['state']) for e in B['evidence']])==ref['evidence_states_sha256'])
 check('fresh active bundle and audit exactly reproduce delivered bytes',sha(T/'data/active_bundle.json')==sha(A/'data/active_bundle.json') and sha(T/'data/annotation_audit.json')==sha(A/'data/annotation_audit.json'))
 check('immutable archive bytes and all original notes survive production',sha(T/'data/bundle.json')==sha(A/'data/bundle.json') and B['source_notes']==load(T/'data/bundle.json')['source_notes'])
result={'version':'0.10.0','active_data_version':'0.3.3','checks':len(cases),'cases':cases,'passed':True,'failed':0,'producer':'annotation_audit.py main entry point in a fresh temporary source tree','scope':'Developer production-path, schema and consistency regressions; not independent scientific validation.'}
(A/'metadata_pipeline_results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print(json.dumps(result,ensure_ascii=False,indent=2))
