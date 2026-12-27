(function(scope){
'use strict';
const dictionary=JSON.parse(document.getElementById('translations').textContent),normalise=s=>String(s??'').trim().replace(/\s+/g,' ');
let lang='en';try{const stored=localStorage.getItem('eeg-method-planner-language-v04');if(['en','tr'].includes(stored))lang=stored;}catch(_){}
const originals=new WeakMap(),attributeOriginals=new WeakMap(),lastValues=new WeakMap();
const ordered=Object.keys(dictionary).filter(k=>k!==dictionary[k]).sort((a,b)=>b.length-a.length);
const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const replacements=ordered.map(k=>[new RegExp('(?<![\\p{L}\\p{N}])'+escaped(k)+'(?![\\p{L}\\p{N}])','gu'),dictionary[k]]);
function en(value){
 const s=normalise(value);if(!s)return s;if(Object.hasOwn(dictionary,s))return dictionary[s];
 let m;
 if((m=s.match(/^Adım (\d+) \/ 6$/)))return `Step ${m[1]} / 6`;
 if((m=s.match(/^Payda: (\d+) rapor\.\s*(.*)$/)))return `Denominator: ${m[1]} reports. ${m[2].replace('Çoklu kodlama: yüzdeler toplamı %100’ü aşabilir.','Multiple coding: percentages may total more than 100%.').replace(/(\d+) raporda bu alanda olumlu kod \/ değer yok\./,'$1 reports have no positive code / value in this field.')}`.trim();
 if((m=s.match(/^Bu seçili kümede cihaz ailesi: (\d+)\/(\d+) rapor\. Bu sayı modelin kullanım sayısı değildir\.$/)))return `Device family in this subset: ${m[1]}/${m[2]} reports. This is not a model-specific usage count.`;
 if((m=s.match(/^Diğer (\d+) nominal profili karşılaştır$/)))return `Compare the other ${m[1]} nominal profiles`;
 if((m=s.match(/^Hücreler seçili (\d+) rapor içindeki birlikte kodlanma sayılarıdır\./)))return `Cells count co-occurrences within the ${m[1]} selected reports. A report can have multiple themes. Select a cell to inspect its sources.`;
 if((m=s.match(/^Eşleşen yayınları ve kaynak notlarını incele \((\d+)\)$/)))return `Inspect matched reports and source notes (${m[1]})`;
 if((m=s.match(/^(\d+) eşleşme/)))return `${m[1]} matches${s.includes('ilk 24')?'; showing the first 24. Refine your search or download the complete CSV.':'.'}`;
 if((m=s.match(/^(.+) filtresini kaldır → (\d+)$/)))return `Remove ${en(m[1])} filter → ${m[2]}`;
 if((m=s.match(/^(.+) filtresini kaldır$/)))return `Remove ${en(m[1])} filter`;
 if((m=s.match(/^(\d+)\/(\d+) raporda veri var$/)))return `data in ${m[1]}/${m[2]} reports`;
 if((m=s.match(/^Payda: (\d+)\. Sıklıklar bu seçili rapor kümesini tanımlar\.$/)))return `Denominator: ${m[1]}. Frequencies describe this selected report subset.`;
 if((m=s.match(/^(\d+) dayanak kaydı;/)))return `${m[1]} evidence records. Provisional codes are not a new independent full-text verification. Negative and uncertain mentions are excluded from positive frequencies.`;
 if((m=s.match(/^Hedef çıktı: (.+)$/)))return `Target output: ${en(m[1])}`;
 if((m=s.match(/^EEG yöntem planı · v(.+)$/)))return `EEG method plan · v${m[1]}`;
 if((m=s.match(/^Başlangıç n: (.+) · Analiz n: (.+) · EEG kanalı: (.+)$/)))return `Initial n: ${m[1]} · Analyzed n: ${m[2]} · EEG channels: ${m[3]}`;
 let out=s;for(const [pattern,replacement] of replacements)out=out.replace(pattern,()=>replacement);
 out=out.replace(/: (\d+) rapor$/,': $1 reports').replace(/ · Not: /g,' · Note: ');
 return out;
}
function refresh(root=document.body){
 if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){
  const p=n.parentElement;if(!p||p.closest('script,style,pre,[data-source-original],[data-language-control],[data-locale-rendered]'))continue;
  const current=n.textContent;if(!originals.has(n)||lastValues.get(n)!==current)originals.set(n,current);
  const raw=originals.get(n),trim=normalise(raw);if(!trim)continue;
  const translated=lang==='en'?en(trim):trim;const next=raw.replace(raw.trim(),translated);
  if(current!==next)n.textContent=next;lastValues.set(n,next);
 }
 for(const el of root.querySelectorAll('[aria-label],[title],[placeholder]')){
  if(el.closest('pre,[data-source-original],[data-language-control],[data-locale-rendered]'))continue;
  let map=attributeOriginals.get(el);if(!map){map={};attributeOriginals.set(el,map);}
  for(const key of ['aria-label','title','placeholder'])if(el.hasAttribute(key)){
   if(!map[key])map[key]={raw:el.getAttribute(key),last:null};const item=map[key],now=el.getAttribute(key);if(item.last!==null&&now!==item.last)item.raw=now;
   const next=lang==='en'?en(item.raw):item.raw;if(now!==next)el.setAttribute(key,next);item.last=next;
  }
 }
 document.documentElement.lang=lang;document.title=lang==='en'?'EEG Method Planner — Architectural Research':'EEG Yöntem Planlayıcı — Mimari Araştırma';
 const control=document.getElementById('language-select');if(control)control.value=lang;
}
function setLanguage(next){if(!['en','tr'].includes(next))return;lang=next;try{localStorage.setItem('eeg-method-planner-language-v04',lang);}catch(_){}
 if(scope.EEG_APP){const s=scope.EEG_APP.getState();scope.EEG_APP.setState(s.answers,s.step);}refresh();document.dispatchEvent(new CustomEvent('eeg-language-change',{detail:{language:lang}}));}
function localiseExport(value,key=''){
 if(key==='answers'||key==='sourceVersion')return value;
 if(typeof value==='string')return lang==='en'?en(value):value;
 if(Array.isArray(value))return value.map(x=>localiseExport(x));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,localiseExport(v,k)]));return value;
}
document.addEventListener('change',ev=>{if(ev.target.id==='language-select')setLanguage(ev.target.value);});
scope.EEGI18n={en,refresh,setLanguage,localiseExport,get language(){return lang;},get locale(){return lang==='en'?'en-US':'tr-TR';},dictionary};
const observer=new MutationObserver(()=>refresh());observer.observe(document.body,{subtree:true,childList:true,characterData:true});refresh();
})(window);
