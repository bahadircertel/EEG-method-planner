from pathlib import Path
from collections import Counter,defaultdict
import csv,hashlib,json,re
import codebook as C

W=Path(__file__).parent
ROOT=W
S=W/'inputs'
OUT=W/'replay_output'
OUT.mkdir(parents=True,exist_ok=True)
(W/'checkpoints').mkdir(exist_ok=True)
def read(name):
    with (S/name).open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
common=read('S08_ortak_kodlama_370.csv')
notes={r['ID']:r for r in read('S07_yontem_cikarimlari_443.csv')}
roles={r['Kaynak kimliği']:r for r in read('KAYNAK_ROLLERI_VE_ATIF_ESLESTIRME_494_V33.csv')}
model_notes={r['ID']:r for r in read('S10_model_rolleri_63.csv')}
assert len(common)==370 and len({r['ID'] for r in common})==370
assert {r['ID'] for r in common if r['Cihaz ailesi']=='Çeşitli adlandırılmış sistemler'}==set(C.NAMED_SYSTEMS)

raw=[];evidence=[];records=[]
code_entries={}
for domain,entries in [('software',C.SOFTWARE),('preprocessing',C.PREPROCESS),('feature',C.FEATURES),('model',C.MODELS),('statistical_method',C.STATISTICS),('self_report',C.SCALES),('device',C.DEVICE_MODELS)]:
    for index,entry in enumerate(entries,1):
        label,pattern=entry[:2]
        code_entries[(domain,label)]={'code':domain[:3].upper()+f'{index:03}','domain':domain,'label':label,'pattern':pattern,'definition':C.DOMAIN_DEFINITIONS[domain]}

def source(rec,field,value,table,locator):
    key=hashlib.sha1((rec['id']+'|'+table+'|'+field).encode()).hexdigest()[:12]
    note={'note_id':key,'id':rec['id'],'catalogue':rec['catalogue'],'table':table,'field':field,'text':value,'locator':locator,'doi':rec['doi']}
    raw.append(note);return note

def clause(text,start,end):
    breaks=list(re.finditer(r'[;|\n]|(?<=[.!?])\s+(?!\d)',text))
    left=max([m.end() for m in breaks if m.end()<=start],default=0)
    right=min([m.start() for m in breaks if m.start()>=end],default=len(text))
    return text[left:right].strip()

def qualifier(text,m,domain):
    after=text[m.end():m.end()+125]
    before=text[max(0,m.start()-45):m.start()]
    if re.match(r'\s*(?:ile\s+)?(?:kullanılmad|uygulanmad|yapılmad|yok\b|raporlanm|bildirilmem|belirtilmem)',after,re.I):return 'Olumsuz / belirsiz anım'
    if re.match(r'\s*(?:adı|sürümü|yazılımı|paketi|modeli|hattı|ayrıntısı|bilgisi|parametreleri)\s*(?:notta\s*)?(?:açık\s*değil|yok|NR\b|verilmem|belirtilmem|raporlanm|bildirilmem)',after,re.I):return 'Olumsuz / belirsiz anım'
    if re.search(r'(?:öneril|varsayıl|örneğin|e\.g\.)\s*$',before,re.I):return 'Örnek / öneri anımı'
    if re.match(r'.{0,22}(?:kullanılabilir|aktarılabilir|yapılabilir)',after,re.I):return 'Olanak anlatımı; fiilî kullanım kesinleşmedi'
    cl=clause(text,m.start(),m.end())
    if domain!='software' and re.search(r'(?:değil(?:dir)?|yok(?:tur)?|kullanılmıyor|uygulanmamış|raporlanmamış|belirtilmemiş)[.!?]?\s*$',cl,re.I):
        return 'Olumsuz / belirsiz anım'
    if domain!='software' and re.search(r'(?:\bNR\b|açık değil)[.!?]?\s*$',cl,re.I) and not re.search(r'kullanılmış|uygulanmış|hesaplanmış|denmiş|yapılmış',cl,re.I):return 'Açıklık kontrolü gerekli'
    return 'Notta adlandırılmış'

def stages(software,kind,note,match):
    field=note['field'];cl=clause(note['text'],match.start(),match.end())
    if kind=='Sunum / deney':return ['Sunum / deney'],'Yazılım türü ve kaynak alanı'
    if 'İstatistik' in kind:return ['İstatistik'],'Yazılım türü; fiilî istatistik ayrıntısı kaynakta'
    if 'Modelleme' in kind:return ['Modelleme'],'Yazılım / kütüphane türü; EEG girdi rolü ayrıca kontrol'
    if kind=='EEG ön işleme yordamı':return ['Ön işleme'],'Yordam adı'
    if 'Üretici indis' in kind:return ['Üretici çıktısı / arayüz'],'Arayüz adı; algoritma açıklığı ayrı'
    if field.startswith('Model') and software in ['MATLAB','Python']:return ['Modelleme'],'Odaklı model notundaki alan'
    if field=='Sunum ve fiziksel etkinlik' and software in ['MATLAB','Python']:return ['Sunum / görev bağlamı'],'Kaynak alanı; EEG analizi varsayılmadı'
    if kind in ['Kayıt / veri alımı','Kayıt / üretici yazılımı','Veri erişimi / arayüz','Eşzamanlama / veri aktarımı','Üretici arayüzü','Kayıt / bant çıktısı arayüzü','Üretici veri / indis arayüzü']:
        return ['Kayıt / aktarım / üretici arayüzü'],'Yazılım türü; kayıt ile algoritma aynı değil'
    if field in ['Ön işleme ve analiz','EEG özelliği ve çıktı']:
        # A semicolon often separates the named package from the shared pipeline.
        # This is a contextual assignment, never an assertion that every named package ran every operation.
        context=note['text'] if field=='Ön işleme ve analiz' and kind in ['EEG işleme / analiz','Genel hesaplama ortamı','Fizyolojik kayıt / analiz','Çoklu ölçüm / analiz platformu'] else cl
        found=[]
        if re.search(r'filtr|filter|notch|çentik|\bICA\b|\bASR\b|enterpol|artefakt|\bFIR\b|\bIIR\b|referans',context,re.I):found.append('Ön işleme')
        if re.search(r'\bFFT\b|\bPSD\b|Welch|bant|asimet|\bERP\b|spektr|bağlantısall|mikrodurum',context,re.I):found.append('Özellik çıkarımı / EEG analizi')
        if re.search(r'\b(?:CNN|SVM|LSTM|EEGNet)\b|sınıflandır|regresyon modeli',cl,re.I):found.append('Modelleme')
        if re.search(r'\bANOVA\b|Wilcoxon|Kruskal|\bt[-\s]*test',cl,re.I):found.append('İstatistik')
        return found or ['Aşama nottan ayrılmadı'],'Ortak işlem anlatımının bağlamı; araç–alt işlem eşlemesi ön koddur'
    return ['Aşama nottan ayrılmadı'],'Ad anımı var; işlem aşaması açık kodlanmadı'

def add(rec,domain,label,note,start,end,state='Notta adlandırılmış',extra=None):
    key=hashlib.sha1((rec['id']+'|'+domain+'|'+label+'|'+note['note_id']+'|'+str(start)+'|'+str(end)).encode()).hexdigest()[:14]
    item={'evidence_id':key,'id':rec['id'],'domain':domain,'label':label,'note_id':note['note_id'],'field':note['field'],
          'start':start,'end':end,'matched_text':note['text'][start:end],'context':note['text'][max(0,start-80):min(len(note['text']),end+110)],
          'state':state,'basis':'Önceki tam metin inceleme notu; bu turda özgün PDF yeniden doğrulanmadı'}
    if extra:item.update(extra)
    evidence.append(item);rec['evidence_ids'].append(key);return item

def scan(rec,domain,patterns,note):
    mentions=[]
    for entry in patterns:
        label,pattern=entry[:2]
        for m in re.finditer(pattern,note['text'],re.I):
            if domain=='software' and label=='Python' and any(x['label']=='MNE-Python' and x['start']<=m.start() and x['end']>=m.end() for x in mentions):continue
            state=qualifier(note['text'],m,domain)
            extra={}
            if domain=='software':
                stage,basis=stages(label,entry[2],note,m)
                extra={'software_kind':entry[2],'stages':stage,'stage_basis':basis}
            item=add(rec,domain,label,note,m.start(),m.end(),state,extra);mentions.append(item)
    return mentions

def output_role(rec,label,note,pattern):
    for m in re.finditer(pattern,note['text'],re.I):
        state=qualifier(note['text'],m,'output_role')
        return add(rec,'output_role',label,note,m.start(),m.end(),state)

KEEP_FIELDS=['Ön işleme ve analiz','EEG özelliği ve çıktı','Öznel ve yardımcı ölçüm','Ham veri ve örnekleme','Sunum ve fiziksel etkinlik','Deney tasarımı','Doğrulama ve bulgu','Sınırlılık']
for index,row in enumerate(common):
    rid=row['ID'];n=notes[rid];r=roles[rid]
    rec={'id':rid,'catalogue':r['Katalog kodu'],'author_year':r['Harita etiketi'],'year':r['Yıl'],'title':row['Başlık'],'doi':row['DOI'],
         'family_archived':row['Cihaz ailesi'],'review_code':row['İnceleme kodu'],'presentation':row['Sunum kodu'],'activity':row['Etkinlik kodu'],
         'n_start':row['EEG başlangıç n'],'n_analysis':row['EEG analiz n'],'active_channels':row['EEG kanal sayısı'],
         'raw_hz':row['EEG ham örnekleme Hz'],'analysis_hz':row['EEG analiz örnekleme Hz'],'evidence_ids':[],
         'model_target_archived':model_notes.get(rid,{}).get('Model hedefi ve etiket',''),
         'model_role_archived':model_notes.get(rid,{}).get('Model rolü notu',''),
         'model_family_codes_archived':model_notes.get(rid,{}).get('Model ailesi kodları','')}
    locator=row['PDF kaynak konumu']
    dnote=source(rec,'Kaynakta cihaz / elektrot',row['Kaynakta cihaz / elektrot'],'S08',locator)
    ns={field:source(rec,field,n[field],'S07',n['Kaynak konumu']) for field in KEEP_FIELDS}
    mns={}
    if rid in model_notes:
        for f in ['Model hedefi ve etiket','Model','Model rolü notu']:
            mns[f]=source(rec,f,model_notes[rid][f],'S10',model_notes[rid]['Kaynak sayfası'])
    if rid in C.NAMED_SYSTEMS:
        name,level=C.NAMED_SYSTEMS[rid]
        start=dnote['text'].find('Kaynak kontrolü:')
        start=start+len('Kaynak kontrolü:') if start>=0 else 0
        end=dnote['text'].find('Sınır:',start)
        if end<0:end=min(len(dnote['text']),start+240)
        add(rec,'device',name,dnote,start,end,extra={'identity_level':level,'label_basis':'Önceki cihaz kontrol notunun adlandırması; standartlaştırılmış etiket'})
    elif row['Cihaz ailesi']=='Model belirsiz' or rid=='ARCH07073':
        rec['device_identity_status']='Ürün / kesin model kimliği bu turda atanmadı'
        rec['device_identity_reason']=dnote['text']
    else:
        device_hits=[]
        for label,pattern,level in C.DEVICE_MODELS:
            pattern=pattern[2:] if pattern.startswith(r'\b') else pattern
            for m in re.finditer(pattern,dnote['text'],re.I):
                if any(x['start']<=m.start() and x['end']>=m.end() for x in device_hits):continue
                state=qualifier(dnote['text'],m,'device')
                item=add(rec,'device',label,dnote,m.start(),m.end(),state,{'identity_level':level,'label_basis':'Notta geçen ad / model dizgesi'})
                device_hits.append(item)
    # Software names are read from method fields; limits are preserved but never treated as application evidence.
    for note in [dnote]+[ns[f] for f in ['Ön işleme ve analiz','EEG özelliği ve çıktı','Ham veri ve örnekleme','Sunum ve fiziksel etkinlik','Deney tasarımı']]+[mns[k] for k in ['Model'] if k in mns]:
        scan(rec,'software',C.SOFTWARE,note)
    scan(rec,'preprocessing',C.PREPROCESS,ns['Ön işleme ve analiz'])
    for note in [ns['Ön işleme ve analiz'],ns['EEG özelliği ve çıktı']]:
        scan(rec,'feature',C.FEATURES,note)
        scan(rec,'model',C.MODELS,note)
        scan(rec,'statistical_method',C.STATISTICS,note)
    if 'Model' in mns:scan(rec,'model',C.MODELS,mns['Model'])
    scan(rec,'self_report',C.SCALES,ns['Öznel ve yardımcı ölçüm'])
    output_role(rec,'Özbildirim / öznel ölçek',ns['Öznel ve yardımcı ölçüm'],r'\bSAM\b|\bPANAS\b|özbildirim|öznel.*(?:puan|anket|ölçek|valans|arousal)|anlamsal farklı')
    output_role(rec,'Üretici indisi / hazır metrik',ns['Ön işleme ve analiz'],r'hazır.*(?:çıktı|puan|metrik)|performance\s*metric|attention|meditation|üretici.*(?:indis|metrik|puan)')
    output_role(rec,'Üretici indisi / hazır metrik',ns['EEG özelliği ve çıktı'],r'hazır.*(?:çıktı|puan|metrik)|performance\s*metric|üretici.*(?:indis|metrik|puan)')
    output_role(rec,'EEG özelliğine psikolojik vekil yorumu anımı',ns['EEG özelliği ve çıktı'],r'vekil')
    # Dimensional terms do not establish an EEG-derived coordinate. Explicit mappings below were checked in the archived note text.
    output_role(rec,'Boyutsal duygulanım terimi; veri kökeni ayrıca kontrol',ns['EEG özelliği ve çıktı'],r'valans|valence|arousal|Russell|duygulanım koordinat')
    dimensional_mappings={'ARCH03598','ARCH03984','ARCH09488','ARCH11629','N03','WEB-03','R01464','R01959','R01942','R01943'}
    if rid in dimensional_mappings:
        output_role(rec,'Boyutsal eşleme / gösterim; formül ve doğrulama ayrı',ns['EEG özelliği ve çıktı'],r'valans|valence|arousal|Russell|EmotionMap')
    if rid in {'ARCH02765','ARCH06573','ARCH07095'}:
        output_role(rec,'Boyutsal duygulanım için model kestirimi anlatımı',ns['EEG özelliği ve çıktı'],r'arousal|uyarılma|valence|valans')
    if 'Model hedefi ve etiket' in mns:
        note=mns['Model hedefi ve etiket'];output_role(rec,'Odaklı model hedefi; rol kaynak notuyla sınırlı',note,r'.+')
    evids=[e for e in evidence if e['id']==rid]
    accepted=[e for e in evids if e['state']=='Notta adlandırılmış']
    rec['device_names']=list(dict.fromkeys(e['label'] for e in accepted if e['domain']=='device'))
    rec['device_levels']=list(dict.fromkeys(e['identity_level'] for e in accepted if e['domain']=='device'))
    if 'device_identity_status' not in rec:
        rec['device_identity_status']='Ad / seri / sistem nottan ayrıştırıldı' if rec['device_names'] else 'Aile kaydı var; kesin model bu kurallarla ayrıştırılmadı'
        rec['device_identity_reason']='Nominal kapasite ve elektrot başlığı yükselteç modeline dönüştürülmedi.'
    for domain in ['software','preprocessing','feature','model','statistical_method','self_report','output_role']:
        rec[domain]=list(dict.fromkeys(e['label'] for e in accepted if e['domain']==domain))
    rec['software_by_stage']={}
    for e in accepted:
        if e['domain']=='software':
            for stage in e['stages']:
                rec['software_by_stage'].setdefault(stage,[])
                if e['label'] not in rec['software_by_stage'][stage]:rec['software_by_stage'][stage].append(e['label'])
    rec['needs_context_review']=any(e['state']!='Notta adlandırılmış' for e in evids)
    rec['coding_status']='Kaynak notuna dayalı ön kodlama'
    rec['primary_text_rechecked_this_pass']=False
    rec['human_check_status']=None
    records.append(rec)
    if (index+1)%6==0 or index+1==len(common):
        checkpoint={'processed':index+1,'total':370,'last_ids':[r['id'] for r in records[-6:]],'records':records,'evidence':evidence,'source_notes':raw}
        (W/'checkpoints/latest.json').write_text(json.dumps(checkpoint,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
        with (W/'checkpoints/batches.jsonl').open('a',encoding='utf-8') as f:f.write(json.dumps({k:checkpoint[k] for k in ['processed','total','last_ids']},ensure_ascii=False)+'\n')

note_map={r['note_id']:r for r in raw}
next_code=Counter(e['domain'] for e in code_entries.values())
for item in evidence:
    key=(item['domain'],item['label'])
    if key not in code_entries:
        next_code[item['domain']]+=1
        code_entries[key]={'code':item['domain'][:3].upper()+f'{next_code[item["domain"]]:03}',
          'domain':item['domain'],'label':item['label'],'pattern':'Kaynak notu / kayıt kimliğine bağlı adlandırma',
          'definition':C.DOMAIN_DEFINITIONS[item['domain']]}
    item['code']=code_entries[key]['code']
for rec in records:
    rec['codes_by_domain']={}
    for e in evidence:
        if e['id']==rec['id'] and e['state']=='Notta adlandırılmış':
            rec['codes_by_domain'].setdefault(e['domain'],[])
            if e['code'] not in rec['codes_by_domain'][e['domain']]:rec['codes_by_domain'][e['domain']].append(e['code'])
assert len({e['evidence_id'] for e in evidence})==len(evidence)
assert all(note_map[e['note_id']]['text'][e['start']:e['end']]==e['matched_text'] for e in evidence)
bundle={'version':'0.2.0-data','date':'2026-12-08','source_release':'V33','records':records,'evidence':evidence,'source_notes':raw,
        'codebook':list(code_entries.values()),'domain_definitions':C.DOMAIN_DEFINITIONS,
        'provenance':{'record_unit':'Publication report, not independent study or sample.','mapped_reports':370,'analytical_sources':452,
         'database_search':'2026-11-07','new_full_text_review_performed':False,'human_decisions_fabricated':False,
         'absence_policy':'No match in archived notes is not evidence of absence or not-reported status in the original publication.',
         'role_policy':'Names and roles are distinct. Stage assignments from shared processing sentences are provisional contextual codes.',
         'source_sha256':{name:hashlib.sha256((S/name).read_bytes()).hexdigest() for name in ['S08_ortak_kodlama_370.csv','S07_yontem_cikarimlari_443.csv','S10_model_rolleri_63.csv','KAYNAK_ROLLERI_VE_ATIF_ESLESTIRME_494_V33.csv']}}}
(OUT/'YAPILANDIRILMIS_YONTEMLER_370_V02.json').write_text(json.dumps(bundle,ensure_ascii=False,indent=2),encoding='utf-8')
summary={'reports':len(records),'evidence_items':len(evidence),'raw_notes':len(raw),'codebook_entries':len(code_entries),'records_with_device_name':sum(bool(r['device_names']) for r in records),
 'records_with_software_name':sum(bool(r['software']) for r in records),'records_with_feature_code':sum(bool(r['feature']) for r in records),'records_with_model_name':sum(bool(r['model']) for r in records),
 'records_with_self_report_name':sum(bool(r['self_report']) for r in records),'records_requiring_mention_context_review':sum(r['needs_context_review'] for r in records),
 'mention_states':dict(Counter(e['state'] for e in evidence)),
 'software_mentions':dict(Counter(name for r in records for name in r['software'])),
 'device_statuses':dict(Counter(r['device_identity_status'] for r in records)),
 'checkpoint_batches':(len(records)+5)//6,'source_unchanged':True,'scientific_validation_claimed':False}
(W/'extraction_summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(summary,ensure_ascii=False,indent=2))
