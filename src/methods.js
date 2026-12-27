(function(){
'use strict';
const D=JSON.parse(document.getElementById('planning-docs').textContent),B=window.EEG_APP.bundle;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=(en,tr)=>window.EEGI18n.language==='en'?en:tr;
const val=x=>typeof x==='object'?(x[window.EEGI18n.language]||x.en):x;
const dialog=document.getElementById('source-dialog'),content=document.getElementById('source-content');let mode=null,selectedRule=null;
function links(ids){return ids.filter(id=>B.sources[id]).map(id=>{const x=B.sources[id],url=/^https?:\/\//.test(x.url||'')?x.url:'#';return `<p class="rule-meta"><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(id)} ↗</a> ${esc(x.citation||x.name)}</p>`;}).join('');}
function sourceChecks(ids=[]){return ids.map(id=>{const s=(D.catalogue.source_audits||[]).find(x=>x.id===id);if(!s)return '';return `<section class="source-check" data-source-check="${esc(id)}"><p><strong>${esc(id)} — ${L('Source-passage check','Kaynak pasajı kontrolü')}</strong> (${esc(s.checked_date)})</p><p>${esc(val(s.locator))}</p><p>${esc(val(s.checked_clause))}</p><p class="rule-meta">${esc(val(s.condition))}</p><p class="rule-meta">${esc(val(s.review_status))}</p><p><a href="${esc(/^https?:\/\//.test(s.url)?s.url:'#')}" target="_blank" rel="noopener noreferrer">${L('Open checked source ↗','Kontrol edilen kaynağı aç ↗')}</a></p></section>`;}).join('');}
function show(which,ruleId=null){
 mode=which;selectedRule=ruleId;
 const head=`<div class="dialog-top"><h2 id="source-title">${which==='catalogue'?L('Rule catalogue','Kural kataloğu'):L('Three developer-defined planning examples','Yazarların tanımladığı üç planlama örneği')}</h2><button type="button" data-close>${L('Close ×','Kapat ×')}</button></div>`;
 let html=head;
 if(which==='catalogue'){
  html+=`<p>${L('The catalogue documents implemented conditions and their grounds. Source links enable inspection; they do not establish independent scientific validation. Author-defined software policies and general planning synthesis are identified explicitly.','Katalog, uygulanan koşulları ve dayanaklarını belgeler. Kaynak bağlantıları incelemeye olanak verir; bağımsız bilimsel doğrulama anlamına gelmez. Yazarların tanımladığı yazılım kuralları ve genel planlama sentezi açıkça ayrılır.')}</p><div class="toolbar docs-toolbar"><button type="button" data-download-docs="catalogue">${L('Download catalogue JSON','Kataloğu JSON indir')}</button></div>`;
  html+=D.catalogue.rules.map(r=>`<details class="details" data-rule-id="${esc(r.id)}"${r.id===ruleId?' open':''}><summary>${esc(r.id)} — ${esc(val(r.title))}</summary><p><strong>${L('Trigger:','Tetikleyici:')}</strong> ${esc(val(r.trigger))}</p><p><strong>${L('Effect:','Sonuç:')}</strong> ${esc(val(r.effect))}</p><p><strong>${L('Basis:','Dayanak türü:')}</strong> ${esc(val(r.basis))}</p><p><strong>${L('Limit:','Sınır:')}</strong> ${esc(val(r.limit))}</p><p class="rule-meta">${L('Implementation:','Uygulama:')} ${esc(r.implementation)}</p><p class="rule-meta">${L('Source location:','Kaynak konumu:')} ${esc(val(r.locator_status))}</p>${links(r.source_ids)}${sourceChecks(r.source_check_ids)}</details>`).join('');
 }else{
  html+=`<p>${L('These are developer-defined examples and acceptance scenarios. They demonstrate software behavior; no participant performance, expert agreement or improvement in decision quality was measured. Loading an example replaces the current choices.','Bunlar yazarların tanımladığı örnekler ve kabul senaryolarıdır. Yazılım davranışını gösterir; katılımcı başarısı, uzman uyumu veya karar kalitesindeki iyileşme ölçülmemiştir. Bir örneği yüklemek mevcut seçimlerin yerine geçer.')}</p>`;
  html+=D.scenarios.map(s=>{const p=window.EEG_APP.engine.plan(B,s.answers);return `<section class="details" data-example-id="${esc(s.id)}"><h3>${esc(s.id)} — ${esc(val(s.title))}</h3><p>${esc(val(s.question))}</p><p><strong>${L('Acceptance conditions:','Kabul ölçütleri:')}</strong> ${esc(val(s.acceptance_summary))}</p><p><strong>${L('Current matching reports:','Güncel eşleşen rapor:')}</strong> ${p.reportIds.length}</p><p>${esc(val(s.boundary))}</p><button type="button" data-load-example="${esc(s.id)}">${L('Load this example','Bu örneği yükle')}</button></section>`;}).join('');
 }
 content.innerHTML=`<div data-locale-rendered>${html}</div>`;
 if(!dialog.open)dialog.showModal();
 if(ruleId)content.querySelector(`[data-rule-id="${CSS.escape(ruleId)}"]`)?.scrollIntoView({block:'nearest'});
}
function downloadCatalogue(){const text=JSON.stringify(D.catalogue,null,2),u=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='EEG_rule_catalogue_v060.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.openDocs)show(b.dataset.openDocs);if(b.dataset.ruleRef)show('catalogue',b.dataset.ruleRef);if(b.dataset.downloadDocs)downloadCatalogue();if(b.dataset.loadExample){const s=D.scenarios.find(x=>x.id===b.dataset.loadExample);if(s){dialog.close();window.EEG_APP.setState(s.answers,5);document.getElementById('step-title').focus();}}});
dialog.addEventListener('close',()=>{mode=null;selectedRule=null;});
document.addEventListener('eeg-language-change',()=>{if(dialog.open&&mode)show(mode,selectedRule);});
window.EEG_METHOD_DOCS={data:D,show};
})();
