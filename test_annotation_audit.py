from pathlib import Path
from collections import defaultdict
import importlib.util,json,hashlib,subprocess,sys,tempfile,shutil
A=Path(__file__).resolve().parent
def load(p):return json.loads(p.read_text(encoding='utf8'))
spec=importlib.util.spec_from_file_location('annotation_engine',A/'annotation_audit.py');M=importlib.util.module_from_spec(spec);spec.loader.exec_module(M)
B=load(A/'data/active_bundle.json');V8=load(A/'data/active_v031.json');F=load(A/'data/bundle.json');audit=load(A/'data/annotation_audit.json');cases=[]
def check(name,ok):
 assert ok,name
 cases.append(name)
negative=[('SAM','SAM kullanılmamış.'),('SAM','SAM bildirilmedi.'),('SAM','SAM yalnız gelecek çalışmalar için önerilmiş.'),('SAM','Girişte anılan PANAS, SAM ve BDI uygulanmış ölçekler olarak kodlanmamıştır.'),('NASA-TLX','SAM, NASA-TLX veya öznel puan bildirilmemiş.'),('SAM','Anketin kuramsal dayanağı SAM uygulandığı anlamına gelmez.'),('ICA','ICA YAPILMAMIŞ.'),('ICA','ICA kullanılmamış.'),('EEGLAB','EEGLAB/CARTOOL kaynakçada geçmesi kullanılmış olduklarını kanıtlamıyor.'),('R / RStudio','R–R ile EEG saat eşleme/gecikmesi NR.')]
positive=[('SAM','Gerçek SAM valans/uyarılma uygulanmış; bağımsız EEG tahmini değildir.'),('PANAS','PANAS pozitif ve negatif duygu alt ölçekleri.'),('MNE-Python','MNE 1–80/50 notch/kötükanal, ICA YAPILMAMIŞ.'),('STAI','STAI durum/sürekli kaygı; SAM yok.'),('EEGLAB','EEGLAB ile işleme yapılmış; kesin sürümü NR.'),('SAM','SAM9 basamak kullanılmış.'),('R / RStudio','R 4.3.1 LMM; EEG yazılımı NR.')]
for label,t in negative:check('literal qualifier: '+label+' / '+t,M.classify_text(label,t)=='qualified')
for label,t in positive:check('literal positive control: '+label+' / '+t,M.classify_text(label,t)=='named')
for t in ['Alfa 8–13/beta 13–30 mutlak gücü dB olarak raporlanmış.','Theta/alfa/beta/gamma ortalama enerjisi.','PSD delta 1–4/theta 4–8/alfa 8–13/beta 13–30.','Cronbach alfa/McDonald omega/ICC ve faktör analizi.','AlfaPSD ve PRS/nabız/tansiyon; eşli t testi.']:
 check('band-list negative control: '+t,not M.ratio_support(t))
for t in ['Alfa/beta oranı RAB.','β/α stres ve θ/β katılım vekilleri.','(theta+alfa)/beta göz yorgunluğu vekili.','FAA=log(F4 alfa)−log(F3 alfa).','Bağıl alfa/delta.','Göreli theta=PSD(4–8)/PSD(1–30).','Alfa 8–13/beta 13–28 oranları; ret parametreleri açık değil.','Alfa 8–13 Hz baz −700…−200 ms göre dB.']:
 check('power-operation positive control: '+t,M.ratio_support(t))
reports={r['id']:r for r in B['reports']};before={r['id']:r for r in V8['reports']}
for d in load(A/'data/annotation_adjudications.json')['decisions']:
 check('curated exclusion: '+d['report_id']+'/'+d['domain']+'/'+d['label'],d['label'] not in reports[d['report_id']]['methods'][d['domain']])
for rid,domain,label in [('R02398','self_report','SAM'),('R01171','self_report','SAM'),('R01859','self_report','SD / anlamsal farklılaştırma'),('R02398','software','BrainVision Analyzer'),('R01148','software','BrainVision Analyzer'),('R02591','software','R / RStudio'),('ARCH09423','software','MNE-Python'),('ARCH02765','output_role','Dış veri kümesinden özbildirim etiketi'),('ARCH09127','self_report','PRS — kaynakta farklı açılım'),('R01347','feature','Bağlantısallık / eşzamanlılık'),('R01149','feature','Bağlantısallık / eşzamanlılık'),('R01698','preprocessing','Normalizasyon / ölçekleme')]:check('supported retained/added control '+rid+'/'+label,label in reports[rid]['methods'][domain])
check('included sample corrected from source',reports['R02398']['n0']==79 and reports['R02398']['n1']==74)
check('membership unchanged',[r['id'] for r in B['reports']]==[r['id'] for r in V8['reports']])
for key in ['topics','p','a','label','title','family','device','channels','hz','n0']:
 check('common field retained '+key,all(r[key]==before[r['id']][key] for r in B['reports']))
check('only sourced n1 changes',[(r['id'],r['n1']) for r in B['reports'] if r['n1']!=before[r['id']]['n1']]==[('R02398',74)])
positive_witness={(e['id'],e['domain'],e['label']) for e in B['evidence'] if e['state']=='Notta adlandırılmış'}
check('all exported positives have named support',all((r['id'],'device' if domain=='device_names' else domain,label) in positive_witness for r in B['reports'] for domain,labels in r['methods'].items() for label in labels))
check('evidence IDs unique',len(B['evidence'])==len({e['evidence_id'] for e in B['evidence']}))
check('all previous witnesses screened',len([r for r in audit['evidence_review'] if r['before']!='no witness'])==len(V8['evidence']))
check('source notes unchanged',B['source_notes']==V8['source_notes'])
check('full immutable archive unchanged',hashlib.sha256((A/'data/bundle.json').read_bytes()).hexdigest()=='6e9884d6a0f56075ada11758f9093ea5f0eb5bb984084e5d570a590c7cec2373')
expected=hashlib.sha256((A/'data/active_bundle.json').read_bytes()).hexdigest();expected_audit=hashlib.sha256((A/'data/annotation_audit.json').read_bytes()).hexdigest()
with tempfile.TemporaryDirectory(prefix='eeg-v09-repro-') as td:
 p=Path(td)/'active_v031.json';r=subprocess.run([sys.executable,str(A/'apply_corrections.py'),'--output',str(p)],capture_output=True,text=True);check('v031 generation runs',r.returncode==0)
 check('previous active byte identity',hashlib.sha256(p.read_bytes()).hexdigest()==hashlib.sha256((A/'data/active_v031.json').read_bytes()).hexdigest())
 r=subprocess.run([sys.executable,str(A/'annotation_audit.py')],capture_output=True,text=True);check('v032 generation runs',r.returncode==0)
 check('active byte reproducibility',hashlib.sha256((A/'data/active_bundle.json').read_bytes()).hexdigest()==expected)
 check('audit register byte reproducibility',hashlib.sha256((A/'data/annotation_audit.json').read_bytes()).hexdigest()==expected_audit)
out={'version':'0.9.0','checks':len(cases),'failed':0,'passed':True,'cases':cases,'active_sha256':expected,'audit_sha256':expected_audit,'scope':'Developer extraction-layer regression and archive consistency checks; not independent scientific accuracy estimation.'}
(A/'annotation_audit_tests.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print(json.dumps({k:v for k,v in out.items() if k!='cases'},indent=2))
