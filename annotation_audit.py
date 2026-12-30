"""Versioned active-layer audit. The immutable historical archive is not modified."""
from pathlib import Path
from copy import deepcopy
from collections import defaultdict,Counter
import json,re,hashlib

A=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text(encoding='utf8'))
def write(p,v):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()

def ratio_support(text):
 """Require an explicit ratio, relative-power normalization or power contrast, not a band list."""
 t=text.casefold()
 if re.search(r'\b(?:rab|bar|abr|tbr|tar|atr|bbr|dtr|dar|fber|ri[v]?|ai[v]?)\b',t):return True
 if re.search(r'(?:göreli|bağıl|normalize)\s*(?:güç|bant|delta|theta|teta|alfa|alpha|beta|gamma|gama)|(?:alfa|alpha|beta|theta)[^.;]{0,25}göreli güç|(?:baz|taban)[^.;]{0,45}(?:göre\s*d[bB]|güç farkı)|(?:görev|dinlenme)[^.;]{0,45}değişim yüzdesi',t):return True
 if re.search(r'(?:oran(?:ı|ları|larda|lar| seti)?|ratio|payda|normali[sz]e.*asimet|güç farkı|alfa farkı|alfa-minus-theta)',t):
  return not re.search(r'oran değil',t) or bool(re.search(r'p\s*=|göreli|fark',t))
 if re.search(r'[αβθδγ](?:high|low)?\s*/\s*(?:[αβθδγ]|\()',t):return True
 if re.search(r'\b(?:beta|alfa|alpha|theta|teta|smr)[^.;\n]{0,12}/\([^.;\n]{0,30}(?:beta|alfa|alpha|theta|teta)',t):return True
 if re.search(r'\b(?:valence|arousal|cli|cpi|eeg-mwi|faa)\s*=',t):return True
 if re.search(r'log[^.;]{0,50}[−-][^.;]{0,30}(?:log|f[34])|logaritma[^.;]{0,45}eksi|\(sağ[−-]sol\)/|sol[−-]sağ.*alfa farkı|asimetrilog[rfl0-9]+[−-]log',t):return True
 if re.search(r'\)[\s]*/[\s]*\([^.;]{0,50}(?:alfa|alpha|beta|theta)|psd\([^)]*\)\s*/\s*psd',t):return True
 if re.search(r'\)\s*/\s*(?:theta|teta|alfa|alpha|beta|delta|[αβθδγ])',t):return True
 pairs=re.findall(r'\b(?:alfa|alpha|beta|theta|teta|delta|gamma|gama)\s*/\s*(?:alfa|alpha|beta|theta|teta|delta|gamma|gama)\b',t)
 chain=re.search(r'\b(?:alfa|alpha|beta|theta|teta|delta|gamma|gama)(?:\s*/\s*(?:alfa|alpha|beta|theta|teta|delta|gamma|gama)){2,}',t)
 if len(pairs)>=2 and not chain:return True
 if re.search(r'beta\s*/\s*(?:alfa|alpha)|frontal\s*(?:göreli\s*)?theta\s*/\s*parietal\s*(?:göreli\s*)?(?:alfa|alpha)',t):return True
 if pairs and re.search(r'valence|valans|arousal|indeks|indisi|vekil',t) and not chain:return True
 return False

def normalize_metadata(bundle, audit):
 """One final schema pass, after all curated state changes and added witnesses."""
 allowed=set(load(A/'data/evidence_schema.json')['qualification_types'])
 records={e['evidence_id']:e for e in bundle['evidence']}
 for row in audit:
  e=records[row['evidence_id']];rule=row['rule'];state=e['state']
  if state=='Notta adlandırılmış':kind='supported_named_mention'
  elif rule=='band-list-is-not-ratio':kind='ambiguous_operation'
  elif rule=='qualified-or-negative':kind='not_applied' if re.search(r'kullanılmam|kullanılmad|uygulanmam|uygulanmad|yapılmam|hesaplanamaz',row['note'],re.I) else 'not_reported'
  else:kind=rule
  assert kind in allowed,(e['evidence_id'],kind)
  e['qualification_type']=kind
  row.update(after=state,qualification_type=kind)
  assert (kind=='supported_named_mention')==(state=='Notta adlandırılmış')
 ref=load(A/'data/v032_metadata_reference.json')
 changes=[{'evidence_id':e['evidence_id'],'report_id':e['id'],'previous_type':ref['qualification_types'].get(e['evidence_id']),'current_type':e['qualification_type']} for e in bundle['evidence'] if ref['qualification_types'].get(e['evidence_id'])!=e['qualification_type']]
 return {'schema_version':'1.0','parent_version':'0.3.2','current_version':'0.3.3','checked_evidence':len(records),'updated_evidence':len(changes),'changes':changes,'scope':'State/type metadata reconciliation only; report membership, methods and evidence states unchanged.'}

def run():
 previous=A/'data/active_v031.json'
 if not previous.exists():
  import subprocess,sys
  subprocess.run([sys.executable,str(A/'apply_corrections.py'),'--output',str(previous)],check=True)
 assert sha(previous)==load(A/'data/annotation_adjudications.json')['previous_active_sha256'],'Unexpected v0.3.1 input'
 B=deepcopy(load(previous));before=deepcopy(B);N={n['note_id']:n for n in B['source_notes']}
 for c in B['codebook']:
  if c['code']=='FEA002':
   c['definition']='An explicitly reported band-power ratio, relative-power normalization or defined subtraction/asymmetry. A band/frequency list, a statistical coefficient or an unspecified significance difference alone is insufficient. An incomplete formula remains qualified in its source context.'
   c['qualification_policy']='Historical regex candidate followed by ratio_support() and reviewed note-level adjudications in annotation_audit.py.'
  if c['code']=='OUT001':c['definition']='Reported local self-report/subjective measurement data origin. This does not imply EEG-derived affect, independent biological validation or a specific standardized scale.'
 adjudications=load(A/'data/annotation_adjudications.json')['decisions']
 decisions={(d['report_id'],d['domain'],d['label']):d for d in adjudications}
 candidates=set(load(A/'data/audit_candidate_ids.json')['evidence_ids'])
 audit=[]
 for e in B['evidence']:
  n=N[e['note_id']];old=e['state'];key=(e['id'],e['domain'],e['label']);rule='retain-existing-qualified' if old!='Notta adlandırılmış' else 'screen-retain'
  reason='Archived qualification retained.' if old!='Notta adlandırılmış' else 'No screened contradiction to this positive witness; interpretation remains note-based.'
  state=old
  if old=='Notta adlandırılmış' and key in decisions:
   d=decisions[key];state='Olumsuz / belirsiz anım';rule=d['category'];reason=d['reason']
  elif old=='Notta adlandırılmış' and e['code']=='FEA002' and not ratio_support(n['text']):
   state='Açıklık kontrolü gerekli';rule='band-list-is-not-ratio';reason='The note lists bands, frequencies or statistical coefficients without an explicit power ratio, relative-power normalization or defined power contrast. No positive ratio/contrast is inferred.'
  elif old=='Notta adlandırılmış' and e['evidence_id']=='907b18647d0fc0':
   state='Olumsuz / belirsiz anım';rule='task-specific-negation';reason='No CNN comparison in the math phase; other notes independently support the model in another task.'
  if state!=old:
   e['previous_active_state']=old;e['state']=state;e['review_note']=reason;e['review_rule']=rule
  e['audit_version']='0.3.3'
  qtype='supported_named_mention' if state=='Notta adlandırılmış' else ('ambiguous_operation' if rule=='band-list-is-not-ratio' else rule)
  if rule=='qualified-or-negative':
   qtype='not_applied' if re.search(r'kullanılmam|kullanılmad|uygulanmam|uygulanmad|yapılmam|hesaplanamaz',n['text'],re.I) else 'not_reported'
  e['qualification_type']=qtype
  audit.append({'evidence_id':e['evidence_id'],'report_id':e['id'],'domain':e['domain'],'label':e['label'],'note_id':e['note_id'],'field':n['field'],'source_locator':n.get('locator',''),'note':n['text'],'before':old,'after':state,'qualification_type':qtype,'rule':rule,'reason':reason,'context_reviewed':e['evidence_id'] in candidates or e['code']=='FEA002' or key in decisions})

 def add(rid,code,note,matched,reason):
  c=next(c for c in B['codebook'] if c['code']==code);m=re.search(matched,note['text'],re.I)
  if not m:return
  eid='V09-'+hashlib.sha256((rid+code+note['note_id']).encode()).hexdigest()[:14]
  item={'evidence_id':eid,'id':rid,'domain':c['domain'],'label':c['label'],'code':code,'note_id':note['note_id'],'field':note['field'],'start':m.start(),'end':m.end(),'matched_text':m.group(),'context':note['text'],'state':'Notta adlandırılmış','basis':'V09 explicit source-note adjudication; primary-text scope recorded separately','identity_level':'source-note','label_basis':reason,'audit_version':'0.3.3','review_rule':'supported-alias-or-role','review_note':reason}
  B['evidence'].append(item);audit.append({'evidence_id':eid,'report_id':rid,'domain':c['domain'],'label':c['label'],'note_id':note['note_id'],'field':note['field'],'source_locator':note.get('locator',''),'note':note['text'],'before':'no witness','after':'Notta adlandırılmış','rule':'supported-alias-or-role','reason':reason,'context_reviewed':True})
 # Keep ambiguous PRS expansions distinct, and public-dataset labels separate from local questionnaires.
 B['codebook'].extend([
  {'code':'SEL014','domain':'self_report','label':'PRS — kaynakta farklı açılım','pattern':'Explicit source-note adjudication','definition':'The source expands PRS differently from Perceived Restorativeness Scale; do not silently merge scales.'},
  {'code':'OUT008','domain':'output_role','label':'Dış veri kümesinden özbildirim etiketi','pattern':'Explicit source-note adjudication','definition':'Self-report labels inherited from an external training dataset; not administered to local participants.'}])
 sw=next(c for c in B['codebook'] if c['domain']=='software' and c['label']=='BrainVision Analyzer')
 sw['pattern']+='|Brain\\s+Analyzer\\s*2'
 for n in B['source_notes']:
  if n['field'] in ['Ön işleme ve analiz','EEG özelliği ve çıktı'] and n['id'] in ['R01777','R01347','ARCH03290','ARCH11742']:
   if re.search(r'AlfaPSD|Alfa\s*\d|Theta\s*\d|[δθαβγ]\s*\d',n['text'],re.I):add(n['id'],'FEA001',n,r'AlfaPSD|Alfa\s*\d|Theta\s*\d|[δθαβγ]\s*\d','Spectral band features are explicit despite a glued numeric suffix or Greek band label; a band list is not a ratio.')
  if n['id']=='R01347' and n['field']=='EEG özelliği ve çıktı':add(n['id'],'FEA006',n,r'Lagged phase synchronization','Lagged phase synchronization is a functional association; the causal/anatomical caveat does not negate its calculation.')
  if n['id']=='R01149' and n['field']=='EEG özelliği ve çıktı':add(n['id'],'FEA006',n,r'kanallar arası Pearson','Scalp-channel Pearson association is retained within the broad connectivity family; it is not equated to coherence or source connectivity.')
  if n['id']=='R01698' and n['field']=='Ön işleme ve analiz':
   norm=next(c for c in B['codebook'] if c['domain']=='preprocessing' and c['label']=='Normalizasyon / ölçekleme')
   add(n['id'],norm['code'],n,r'Güçler görev bazında standartlaştırılmış','The normalization operation is stated; its missing equation is a reproducibility limit, not non-use.')
  if n['field'] in ['Ön işleme ve analiz','Ham veri ve örnekleme'] and re.search(r'Brain\s+Analyzer\s*2',n['text'],re.I):add(n['id'],sw['code'],n,r'Brain\s+Analyzer\s*2','An explicitly named Brain Analyzer 2 alias is a processing environment, not an absent package.')
  if n['field']=='Öznel ve yardımcı ölçüm':
   if n['id']=='R01171':add(n['id'],'SEL001',n,r'SAM(?=9)','Explicit actual nine-step SAM; a numeric suffix is not a negation or a different scale.')
   if n['id']=='R01859':add(n['id'],'SEL008',n,r'SD(?=5)','Custom five-step semantic differential is retained as SD, not converted to SAM.')
   if n['id']=='ARCH09127':
    for e in B['evidence']:
     if e['id']==n['id'] and e['code']=='SEL006':e['previous_active_state']=e['state'];e['state']='Açıklık kontrolü gerekli';e['review_note']='The source explicitly calls PRS Perceived Recovery Scale; its expansion is retained separately.'
    add(n['id'],'SEL014',n,r'PRS','Source-specific Perceived Recovery Scale expansion retained separately.')
   if n['id']=='ARCH02765':add(n['id'],'OUT008',n,r'DEAP','External DEAP labels are not local self-report.')
   # These notes document a real custom rating/questionnaire despite negated SAM.
   if n['id'] in ['ARCH01422','R01698','R01821','R01859','R01008','R01469','R01400','R01811']:
    pat={'ARCH01422':'özbildirim örneği','R01698':'1–10 rahatsızlık','R01821':'Çevrimiçi anketler var','R01859':'Özel SD','R01008':'5,6/7','R01469':'anket kaynaklı değerler','R01400':'alan tercihi 1–7','R01811':'SBSOD'}[n['id']]
    add(n['id'],'OUT001',n,pat,'A documented custom self-report/presence/annoyance rating is retained; negated SAM is not the supporting witness.')
 # Every supported named local scale has a consistent self-report origin role.
 local_scale=defaultdict(list)
 for e in B['evidence']:
  if e['domain']=='self_report' and e['state']=='Notta adlandırılmış':local_scale[e['id']].append(e)
 for rid,ee in local_scale.items():
  if not any(e['id']==rid and e['code']=='OUT001' and e['state']=='Notta adlandırılmış' for e in B['evidence']):
   e=ee[0];add(rid,'OUT001',N[e['note_id']],re.escape(e['matched_text']),'A supported, applied local self-report scale provides the data-origin role; missing EEG validity is a separate issue.')
 # Make the source-specific PRS change visible in the evidence audit register.
 by_eid={e['evidence_id']:e for e in B['evidence']}
 for row in audit:
  e=by_eid[row['evidence_id']]
  if e['state']!=row['after']:row.update(after=e['state'],rule='different-scale-expansion',reason=e['review_note'],context_reviewed=True)

 accepted=defaultdict(list)
 for e in B['evidence']:
  if e['state']=='Notta adlandırılmış':accepted[e['id']].append(e)
 changes=[]
 for r in B['reports']:
  old=next(x for x in before['reports'] if x['id']==r['id']);ee=accepted[r['id']]
  r['methods']={d:list(dict.fromkeys(e['label'] for e in ee if e['domain']==('device' if d=='device_names' else d))) for d in r['methods']}
  r['method_codes']={d:list(dict.fromkeys(e['code'] for e in ee if e['domain']==d)) for d in dict.fromkeys(e['domain'] for e in ee)}
  r['software_by_stage']={}
  for e in ee:
   if e['domain']=='software':
    for stage in e.get('stages',['Aşama nottan ayrılmadı']):r['software_by_stage'].setdefault(stage,[]).append(e['label'])
  r['software_by_stage']={k:list(dict.fromkeys(v)) for k,v in r['software_by_stage'].items()}
  r['method_status']='V09 arşiv-notu denetimi uygulanmış kod; bağımsız içerik doğrulaması değildir'
  for domain in r['methods']:
   for label in sorted(set(old['methods'][domain])^set(r['methods'][domain])):
    relevant=[a for a in audit if a['report_id']==r['id'] and a['label']==label and a['domain']==('device' if domain=='device_names' else domain)]
    changes.append({'report_id':r['id'],'domain':domain,'label':label,'action':'add-positive' if label in r['methods'][domain] else 'remove-positive','before':int(label in old['methods'][domain]),'after':int(label in r['methods'][domain]),'evidence_ids':[x['evidence_id'] for x in relevant],'reasons':list(dict.fromkeys(x['reason'] for x in relevant))})
 r=next(r for r in B['reports'] if r['id']=='R02398');assert r['n0']==79 and r['n1'] is None;r['n1']=74
 common=[{'report_id':'R02398','field':'n1','before':None,'after':74,'source':'https://doi.org/10.1038/s41598-022-24637-0','locator':'PDF p.7 Results / Descriptive findings','reason':'Five of 79 recruits did not complete all sessions; the reported included sample is 74.','pdf_sha256':'ab0b6a32be78ff922e540918e393472da3c00d06b8a9c8da67b45cc157ed5fde'}]
 B['version']='0.3.3';B['date']='2026-12-30';B['provenance'].update(version='0.3.3',date='2026-12-30',derivation_input_version='0.3.1',derivation_input_sha256=sha(previous),previous_active_version='0.3.2',previous_active_sha256=load(A/'data/v032_metadata_reference.json')['bundle_sha256'],annotation_audit_version='0.3.3',coding_scope='Common fields inherited from the author-checked V47 map; one explicitly sourced analyzed-sample correction. All historical evidence screened; flagged contexts and interpretation-sensitive code families reviewed at note level with versioned decisions. Detailed annotations remain provisional. This AI-assisted audit is not independent second coding or a primary-PDF re-review of all reports.')
 B['provenance']['annotation_adjudications_sha256']=sha(A/'data/annotation_adjudications.json')
 summary={'version':'0.10.0','active_data_version':'0.3.3','reports':len(B['reports']),'historical_evidence_screened':len(before['evidence']),'active_evidence':len(B['evidence']),'notes':len(B['source_notes']),'context_reviewed_witnesses':sum(x['context_reviewed'] for x in audit),'existing_context_reviewed':sum(x['context_reviewed'] and x['before']!='no witness' for x in audit),'added_witnesses':sum(x['before']=='no witness' for x in audit),'changed_existing_states':sum(x['before']!=x['after'] and x['before']!='no witness' for x in audit),'report_label_changes':len(changes),'report_label_changes_by_action':dict(Counter(c['action'] for c in changes)),'affected_reports':len(set(c['report_id'] for c in changes)),'common_field_updates':common,'coverage_before':{d:sum(bool(r['methods'][d]) for r in before['reports']) for d in ['software','feature','output_role','self_report']},'coverage_after':{d:sum(bool(r['methods'][d]) for r in B['reports']) for d in ['software','feature','output_role','self_report']},'scope':'Corpus-wide rule screening of historical evidence plus AI-assisted adjudication of flagged notes and sensitive method families; no independent accuracy estimate or new participant data.'}
 metadata=normalize_metadata(B,audit)
 summary.update(metadata_updates=metadata['updated_evidence'],schema_checked_evidence=metadata['checked_evidence'])
 write(A/'data/active_bundle.json',B);write(A/'data/annotation_audit.json',{'summary':summary,'evidence_review':audit,'report_label_changes':changes,'common_field_updates':common,'metadata_refinement':metadata})
 print(json.dumps(summary,ensure_ascii=False,indent=2))
if __name__=='__main__':run()
