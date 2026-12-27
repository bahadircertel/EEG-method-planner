(function (scope) {
  'use strict';
  const VERSION = '0.7.0';
  const TOPICS = {G:'Geometri, biçim ve mekânsal ölçek',L:'Işık, renk, pencere ve açıklık',N:'Doğa, biyofili, peyzaj ve malzeme',U:'Kent, kamusal ve kültürel çevre',W:'Yön bulma ve mekânsal bellek',S:'Isıl, akustik, kokusal ve çokduyulu koşullar',P:'İş, öğrenme, performans ve tasarım üretimi',A:'Duygulanım, estetik ve tercih'};
  const PRESENTATIONS = {REAL:'Fiziksel ortam / nesne',HMD:'Başa takılan VR / AR / MR',MON:'Monitör / projeksiyon / ekran',MIX:'Birden fazla sunum / karşılaştırma',CAVE:'Çok yüzeyli projeksiyon',AUD:'İşitsel sunum',DES:'Tasarım üretimi / araç kullanımı',VU:'Sanal içerik; aygıt kesinleşmedi',UNK:'Sunum aygıtı kesinleşmedi'};
  const ACTIVITIES = {D:'Sabit EEG kaydı',H:'Yürüme / koşma sırasında EEG',M:'Diğer bedensel / motor görev',K:'Hareketli ve sabit evreler',S:'Ana etkinlikten ayrı EEG evresi',U:'Kayıt / analiz etkinliği kesinleşmedi'};
  const DEFAULTS = {topic:'',goal:'',pair:'',task:'',design:'',presentation:'',posture:'',window:'',dataAccess:'',experience:'',matlab:'',family:'',model:'',budget:''};
  const GOALS = {
    preference:{name:'Beğeni ve tercih',output:'Tercih puanı veya seçim davranışı; EEG özellikleriyle ilişkisi. Tercih tahmini isteniyorsa ayrıca etiketli ve bağımsız test edilen model.',channels:'Hedef EEG özelliğine göre montaj seçilmeli; tercih sorusu tek başına belirli bir kanal listesi tanımlamaz.',analysis:'Önce tercih ölçütü ve karşılaştırma tanımlanır; ardından gerekçeli bant, olay yanıtı veya tahmin modeli seçilir.',validation:'Koşul etiketi ile kişinin gerçek tercihini ayırın; aynı kişinin tekrarlarını bağımsız katılımcı saymayın.',sources:['EK1225','EK1244']},
    va:{name:'Hoşluk–uyarılma boyutları',output:'Özbildirilen valans–uyarılma koordinatları; EEG’den kestirim isteniyorsa ayrıca tanımlanmış ve doğrulanmış eşleme/model.',channels:'Önce EEG özelliği seçilir. Asimetri için iki taraflı hedef çift; başka özellikler için ilgili konumlar kontrol edilir.',analysis:'SAM veya gerekçeli ölçek ile boyutları etiketleyin. EEG gücünü doğrudan Russell koordinatı olarak adlandırmayın.',validation:'Özbildirim gösterimi ve EEG’den tahmin ayrı sonuçlardır; tahmin modelini görülmemiş kişi/veride değerlendirin.',sources:['EXT-RUSSELL','EXT-SAM','EXT-FAA','EK1244']},
    emotion:{name:'Duygu sınıfları',output:'Önceden tanımlanmış duygu sınıfları için model kestirimi ve sınıf bazında değerlendirme.',channels:'Sınıflar tek bir zorunlu montaj tanımlamaz; özellikler, sinyal kalitesi ve etiketleme tasarımı birlikte seçilir.',analysis:'Etiket kaynağını, özellik çıkarımını, eğitim/test ayrımını ve karşılaştırma yöntemini tanımlayın.',validation:'Aynı kişinin örtüşen pencerelerini eğitim ve teste dağıtarak kişi bağımsız başarı iddia etmeyin.',sources:['EK1244','EK1245']},
    cognition:{name:'Dikkat veya iş yükü',output:'Tanımlanmış EEG gücü/oranı ve bağımsız görev performansı ya da özbildirimle karşılaştırma.',channels:'Kanal ve referans, seçilen özellik ve göreve göre belirlenir. Cihazın toplam kanal sayısı tek başına yeterli değildir.',analysis:'Bandı, oranı, pay/paydayı, pencereyi ve başlangıç düzeyini açıklayın; tek bir evrensel dikkat/iş yükü formülü atamayın.',validation:'Bir oranı veya üretici katılım puanını bağımsız dikkat/öğrenme kanıtı olarak sunmayın.',sources:['EXT-ENGAGEMENT','EK1225']},
    faa:{name:'Frontal alfa asimetrisi',output:'Tanımlı sağ–sol alfa gücü farkı veya logaritmik fark; psikolojik yorum için bağımsız ölçüt.',channels:'İki taraflı hedef frontal çift gerekir; F3/F4 yaygın bir örnektir. Fp1/Fp2 aynı montaj olarak adlandırılamaz.',analysis:'Çifti, referansı, alfa sınırlarını, dönüşümü ve çıkarma yönünü önceden tanımlayın.',validation:'Asimetri işaretini formülle birlikte raporlayın; bunu tek başına valans veya duygu sınıfı saymayın.',sources:['EXT-FAA','STD-10-20']},
    erp:{name:'Uyaran veya olaya zamanlı yanıt',output:'Tanımlanmış olay çevresinde ERP genliği/gecikmesi veya zaman-frekans değişimi.',channels:'Hedef yanıtın dağılımını kapsayan konumlar gerekir; olay türü ve zaman penceresi olmadan evrensel kanal listesi verilemez.',analysis:'Kanal zaman serisi, güvenilir olay işaretleri ve yeterli temiz tekrar gerekir; başlangıç düzeyi/düzeltme seçimi ve zaman penceresi gerekçelendirilir.',validation:'Uyaran, göz kırpma, karar ve geçiş olaylarını ayırın; zamanlama hatasını ve analizde kalan tekrarları ölçün.',sources:['EK1223','EK1243','STD-10-20']},
    connect:{name:'Bağlantısallık veya durum örüntüleri',output:'Tanımlı sinyal düzeyinde bağlantısallık veya durumun süresi, sıklığı ve geçişleri.',channels:'Araştırılan konumları kapsayan dağıtık montaj gerekir. Kaynak analizi ayrıca konum ve baş modeli bilgisi ister.',analysis:'Tahminleyiciyi, referansı, temiz süreyi ve ortak kaynakların ele alınışını belirtin.',validation:'İşlevsel ilişkiyi nedensel iletişim veya duygu sınıfı olarak yorumlamayın.',sources:['EK1225','S10']}
  };
  function defaults(input) { const out={...DEFAULTS};for(const k in out)if(typeof input?.[k]==='string')out[k]=input[k];return out; }
  function activity(a) {
    if(a.window==='separate')return 'S';
    if(a.window!=='during')return '';
    if(['sitting','standing','lying'].includes(a.posture))return 'D';
    return ({walking:'H',motor:'M',mixed:'K'})[a.posture]||'';
  }
  function filterReports(reports,a) { const code=activity(a);return reports.filter(r=>(!a.topic||r.topics.includes(a.topic))&&(!a.presentation||r.p===a.presentation)&&(!code||r.a===code)&&(!a.family||r.family===a.family)); }
  function counts(rows,key) { const map=new Map();rows.forEach(r=>map.set(r[key],(map.get(r[key])||0)+1));return [...map.entries()].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),'tr')); }
  function median(numbers) { if(!numbers.length)return null;const s=[...numbers].sort((a,b)=>a-b),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2; }
  function sample(rows,key) { const v=rows.map(r=>r[key]).filter(x=>x!==null);return {available:v.length,total:rows.length,median:median(v),min:v.length?Math.min(...v):null,max:v.length?Math.max(...v):null}; }
  function deviceProfiles(profiles,rows,a) {
    const families=new Map(counts(rows,'family'));
    return profiles.filter(p=>families.has(p.family)).map(p=>{
      let state='unchecked',reason='Profilin fiilî montajı, veri erişimi ve deneydeki sinyal kalitesi ayrıca doğrulanmalı.';
      if(a.goal==='faa'&&a.pair){
        const pair=a.pair.split('/');
        if(p.sites){const ok=pair.every(x=>p.sites.includes(x));state=ok?'pair-present':'pair-absent';reason=ok?'Seçilen elektrot çifti sabit montajda bulunur; referans, ham veri/bant erişimi ve yorum koşulları ayrıca kontrol edilmeli.':'Seçilen elektrot çifti bu sabit montajda bulunmaz; bu çifti kaydetmek için uygun seçenek değildir.';}
        else {state='montage-check';reason='Bu profil için seçilen elektrot çiftinin fiilî montajda kurulabildiği ayrıca doğrulanmalı; kanal sayısından varsayılmadı.';}
      }
      return {...p,check:state,reason,familyReports:families.get(p.family)};
    }).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true,sensitivity:'base'}));
  }
  function plan(a,rows) {
    const goal=GOALS[a.goal]||null, notices=[], requirements=[], platforms=[];
    const add=(id,kind,text,sources=[])=>notices.push({id,kind,text,sources});
    if(!goal)add('goal-open','open','Ölçüm hedefi açık kaldığı için belirli bir EEG çıktısı ve kanal listesi seçilmedi. Beğeni, boyutsal duygulanım ve duygu sınıfı farklı hedeflerdir.',['EK1225','EXT-RUSSELL']);
    if(!rows.length)add('no-match','open','Bu kodlanmış arşivde filtrelerin birlikte görüldüğü rapor bulunmadı. Bu sonuç literatürde böyle bir araştırma bulunmadığını göstermez. Filtreler kendiliğinden değiştirilmedi; teknik koşullar gösterilmeye devam ediyor.');
    if(rows.length&&rows.length<5)add('small-set','open','Bu seçim çok az rapora dayanıyor. Küçük paydadaki yüzdeleri genel kullanım sıklığı olarak yorumlamayın.');
    if(['sitting','standing','lying'].includes(a.posture)&&a.window==='during')add('posture-resolution','scope','Dağılımda sabit kayıt üst kategorisi kullanıldı; yalnızca seçtiğiniz kesin postürde yapılmış raporlar olarak yorumlanamaz.');
    if(a.window==='separate')add('separate-window','scope','Ana etkinlikten ayrı EEG penceresi seçildi. Hareket sırasında sinyal kalitesi ve eşzamanlı olay yanıtı bu kayıttan gösterilemez.',['N01']);
    if(a.posture&&!a.window)add('window-open','open','Postür seçildi, EEG kayıt/analiz evresi açık kaldı. Postürün hangi EEG aralığına ait olduğu bilinmediğinden sayımlara etkinlik filtresi uygulanmadı.',['N01']);
    if(a.posture==='walking'&&a.window==='during')requirements.push({id:'walking','text':'Yürüyüşte temas kararlılığı, hareket/kas artefaktı, kayıt kaybı ve olay/konum eşlemesi pilotta ölçülmeli. Kablosuz cihaz adı tek başına yeterli değildir.',sources:['N01']});
    if(a.presentation==='HMD')requirements.push({id:'hmd','text':'HMD ile elektrot ve başlık teması, kablo güzergâhı, görüş/göz hareketleri ve gerçek lokomosyon birlikte kontrol edilmeli.',sources:['N01']});
    if(a.task==='wayfinding')requirements.push({id:'wayfinding','text':'İpucu, karar ve geçiş zamanlarını; rota süresi/hatasını ve gerçek hareketi ayrı kaydedin.',sources:['N01']});
    if(a.design==='within')requirements.push({id:'within','text':'Koşul sırası, tekrar, yorgunluk ve taşıma etkilerini planlayın; kişi içi bağımlılığı analizde koruyun.',sources:[]});
    if(a.design==='mixed')requirements.push({id:'mixed',text:"Karma desende kişi içi koşulları ve gruplar arası etkenleri ayrı tanımlayın. Koşul sırasını, grup atamasını ve başlangıç farklılıklarını planlayın; tekrarlı ölçümlerde kişi içi bağımlılığı ve etkileşimleri analizde koruyun.",sources:[]});
    if(a.design==='between')requirements.push({id:'between','text':'Grup ataması ve başlangıç farklılıklarını planlayın; tekrarlı EEG pencerelerini bağımsız kişi olarak saymayın.',sources:[]});
    if(a.dataAccess==='raw') {
      platforms.push({name:'MNE-Python',status:a.experience==='python'?'Tercihle uyumlu aday':'Ham veriyle koşullu aday',text:'Kayıt formatının okuyucusu, olaylar ve kanal konumları kontrol edilirse açık bir iş akışı kurulabilir; her cihaz modeli için otomatik uyumluluk doğrulanmadı.',sources:['EK1243','MNE-DOC']});
      platforms.push({name:'EEGLAB',status:a.experience==='matlab'?'Tercihle uyumlu aday':'Ham veriyle koşullu aday',text:'Kayıt formatının yerel veya eklentiyle aktarımı, olaylar ve kanal bilgisi kontrol edilmeli; MATLAB/çalışma ortamına erişim ayrıca değerlendirilir.',sources:['EK1223','EEGLAB-DOC']});
      if(a.experience==='matlab')platforms.reverse();
      if(a.experience==='gui'){platforms.find(p=>p.name==='EEGLAB').status='Arayüz tercihine göre koşullu aday';platforms.reverse();}
      if(a.matlab==='no')add('matlab-access','open','MATLAB erişimi olmadığı bildirildi. EEGLAB için uygun çalışma ortamı kurulmadan bu yol hazır sayılmaz; Python tercihi de veri uyumunu tek başına kanıtlamaz.',['EEGLAB-DOC']);
    } else if(a.dataAccess==='features') {
      platforms.push({name:'Özellik tablosu ile istatistik / modelleme',status:'Özellik düzeyinde aday',text:'Dışa aktarılan bant/kanal özellikleri, hesap tanımı ve zaman damgasıyla analiz edilebilir. Bu katman ham EEG temizleme veya ERP yeniden üretimi sağlamaz.',sources:['EK1225']});
      add('features-only','constraint','EEGLAB/MNE için ham sinyal işleme yolu doğrulanmadı. Kanal bazlı bant özelliği ile üretici psikolojik indisi aynı veri katmanı değildir.',['EK1225']);
    } else if(a.dataAccess==='vendor') {
      platforms.push({name:'Cihazın sağladığı algoritma / yazılım',status:'Üretici çıktısıyla sınırlı',text:'Yalnızca fiilen dışa aktarılan indisleri; isim, sürüm, zaman aralığı ve tanımlarıyla inceleyin. Ham EEG’ye dayalı bağımsız analiz önerilmedi.',sources:['EK1225']});
      add('vendor-only','constraint','Üretici indisleri, doğrulanmış valans–uyarılma koordinatı veya duygu sınıfı olarak otomatik kabul edilmez.',['EXT-RUSSELL','EK1245']);
    } else {
      platforms.push({name:'EEGLAB / MNE-Python',status:'Ham veri erişimi doğrulanırsa',text:'Önce hangi veri katmanının, hangi formatta ve hangi lisansla alınabildiği belirlenmeli; şu anda kesin platform kararı verilmedi.',sources:['EEGLAB-DOC','MNE-DOC']});
      add('data-open','open','Ham veri, bant özellikleri ve üretici puanlarından hangisine erişileceği henüz belirlenmedi.',['EK1225']);
    }
    if(['erp','connect'].includes(a.goal)&&['features','vendor'].includes(a.dataAccess))add('target-data-conflict','constraint','Seçilen hedefin bağımsız yeniden analizi için gereken ham EEG bu veri erişimiyle doğrulanmadı. Hedef veya veri edinim yolu yeniden değerlendirilmeli.',goal.sources);
    if(a.goal==='faa'&&a.dataAccess==='features')add('faa-feature-condition','constraint','Asimetri ancak iki taraflı hedef kanallara ait uygun alfa güçleri ve hesap tanımı dışa aktarılıyorsa özellik düzeyinde kurulabilir. Genel bant özeti yeterli sayılmaz.',['EXT-FAA']);
    if(a.goal==='faa'&&a.dataAccess==='vendor')add('faa-vendor-conflict','constraint','Yalnızca üretici indisi, iki taraflı alfa gücünden bağımsız asimetri hesabını karşılamaz.',['EXT-FAA']);
    const epocx=/\bepoc\s*x\b/i.test(a.model);
    if(epocx){
      if(a.family&&a.family!=='Emotiv')add('model-family-mismatch','constraint','Yazılan EPOC X modeli ile seçilen cihaz ailesi uyuşmuyor. Aile filtresi model adına göre sessizce değiştirilmedi.',['TEK-epocx']);
      else add('epoc-x-montage','scope','EPOC X teknik belgesinde F3/F4 ve O1/O2 bulunur; C3/C4/Cz bulunmaz. Bu bilgi bütün Emotiv modellerine genellenmedi; bir kanalı içerme durumu hedef ölçümün doğrulanması değildir.',['TEK-epocx']);
    }
    if(a.budget)add('cost-open','open','Bu sürüm güncel fiyat, abonelik veya dışa aktarım lisansı karşılaştırması yapmıyor; bütçe tercihi cihaz sıklığına uygulanmadı.');
    add('goal-not-frequency-filter','scope','Ölçüm hedefi, görev, deney deseni ve yazılım tercihi yöntem koşullarını düzenler; 370 raporun tamamında aynı ayrıntıyla kodlanmadıkları için kullanım yüzdelerinin filtresi değildir.');
    return {version:VERSION,goal,requirements,platforms,notices,counts:counts(rows,'family'),sample:sample(rows,'n0'),analysisSample:sample(rows,'n1')};
  }
  const api={VERSION,TOPICS,PRESENTATIONS,ACTIVITIES,DEFAULTS,GOALS,defaults,activity,filterReports,counts,median,sample,deviceProfiles,plan};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.EEGPlannerEngine=api;
})(typeof window!=='undefined'?window:globalThis);
