const fs=require('fs'),path=require('path'),assert=require('assert');
const W=__dirname,A=__dirname;
const E=require(path.join(A,'src/engine.js')),B=JSON.parse(fs.readFileSync(path.join(A,'data/bundle.json'),'utf8'));
const definitions=[
 {id:'Q1',name:{en:'Combined light/color/window/openness category with an FAA mention',tr:'Işık/renk/pencere/açıklık kategorisinde FAA anımı'},base:{topic:'L'},filter:{feature:'Frontal alfa asimetrisi'},domain:'feature'},
 {id:'Q2',name:{en:'Walking wayfinding with an EEGLAB mention',tr:'Yürüyerek yön bulmada EEGLAB anımı'},base:{topic:'W',posture:'walking',window:'during'},filter:{software:'EEGLAB'},domain:'software'},
 {id:'Q3',name:{en:'Affect/aesthetics/preference category with a dimensional-prediction mention',tr:'Duygulanım/estetik/tercih kategorisinde boyutsal kestirim anımı'},base:{topic:'A'},filter:{outputRole:'Boyutsal duygulanım için model kestirimi anlatımı'},domain:'output_role'},
 {id:'Q4',name:{en:'Nature/biophilia/landscape/material category with a SAM mention',tr:'Doğa/biyofili/peyzaj/malzeme kategorisinde SAM anımı'},base:{topic:'N'},filter:{selfReport:'SAM'},domain:'self_report'}
];
const queryFields=['software','feature','outputRole','selfReport','algorithm'];
const cases=[];function check(group,name,fn){fn();cases.push({group,name,passed:true});}
const sensitivity=[];
for(const q of definitions){
 const baseline=E.filterReports(B,q.base),selected=E.filterReports(B,{...q.base,...q.filter});
 const key=Object.values(q.filter)[0],selectedIds=selected.map(r=>r.id);
 const unclassified=baseline.filter(r=>!r.methods[q.domain].length),other=baseline.filter(r=>r.methods[q.domain].length&&!r.methods[q.domain].includes(key));
 check('sensitivity',q.id+' membership from separate predicate',()=>{const code=E.activity({...E.DEFAULTS,...q.base});const direct=B.reports.filter(r=>(!q.base.topic||r.topics.includes(q.base.topic))&&(!q.base.presentation||r.p===q.base.presentation)&&(!code||r.a===code)&&r.methods[q.domain].includes(key)).map(r=>r.id);assert.deepEqual(selectedIds,direct);});
 check('sensitivity',q.id+' disjoint partition',()=>{assert.equal(baseline.length,selected.length+unclassified.length+other.length);assert.equal(new Set([...selectedIds,...unclassified.map(r=>r.id),...other.map(r=>r.id)]).size,baseline.length);});
 check('sensitivity',q.id+' filters do not change original fields',()=>{const a=E.plan(B,{...q.base,...q.filter});assert.equal(a.reportIds.length,selected.length);for(const k of queryFields)if(!q.filter[k])assert.equal(a.answers[k],'');});
 sensitivity.push({...q,positiveLabel:key,baselineCount:baseline.length,filteredCount:selected.length,retainedFraction:baseline.length?selected.length/baseline.length:null,withoutPositiveCodeCount:unclassified.length,otherPositiveOnlyCount:other.length,baselineReportIds:baseline.map(r=>r.id),filteredReportIds:selectedIds,withoutPositiveCodeIds:unclassified.map(r=>r.id),otherPositiveOnlyIds:other.map(r=>r.id)});
}
const conflict={family:'OpenBCI',profile:'EMOTIV Insight',goal:'faa',pair:'F3/F4',dataAccess:'raw'};
check('regression','selected check exported beyond family filter',()=>{const x=E.exportPlan(B,conflict);assert.equal(x.selectedDeviceCheck.name,'EMOTIV Insight');assert.equal(x.selectedDeviceCheck.check,'pair-absent');assert(!x.deviceChecks.some(v=>v.name==='EMOTIV Insight'));});
check('regression','selected model has consistent UI and export check',()=>{const p=E.plan(B,conflict),x=E.exportPlan(B,conflict);assert.equal(p.selectedProfile.check,x.selectedDeviceCheck.check);assert.equal(p.selectedProfile.reason,x.selectedDeviceCheck.reason);});
check('regression','matching family selection remains independent object',()=>{const x=E.exportPlan(B,{...conflict,family:'Emotiv',profile:'EMOTIV EPOC X'});assert.equal(x.selectedDeviceCheck.check,'pair-present');assert(x.deviceChecks.some(v=>v.name===x.selectedDeviceCheck.name));});
check('regression','selected check retained at zero matches',()=>{const x=E.exportPlan(B,{...conflict,topic:'W',presentation:'AUD',software:'EEGLAB'});assert.equal(x.denominator,0);assert.equal(x.selectedDeviceCheck.check,'pair-absent');assert.equal(x.selectedDeviceCheck.observedFamilyReports,0);});
check('regression','no chosen model exports null',()=>assert.equal(E.exportPlan(B,{}).selectedDeviceCheck,null));
check('regression','selected check sources are resolvable',()=>assert(E.exportPlan(B,conflict).selectedDeviceCheck.sources.every(id=>B.sources[id])));
check('regression','mixed design has both dependency dimensions',()=>{const p=E.plan(B,{design:'mixed'}),r=p.requirements.find(x=>x.id==='mixed');assert(r.text.includes('kişi içi'));assert(r.text.includes('gruplar arası'));assert(r.text.includes('etkileşim'));});
check('regression','mixed design exports rule identifier',()=>assert(E.exportPlan(B,{design:'mixed'}).appliedRuleIds.includes('mixed')));
check('regression','within and between branches retained',()=>{assert.deepEqual(E.plan(B,{design:'within'}).requirements.map(x=>x.id),['within']);assert.deepEqual(E.plan(B,{design:'between'}).requirements.map(x=>x.id),['between']);});
check('regression','unknown design adds no design requirement',()=>assert.deepEqual(E.plan(B,{}).requirements,[]));
check('regression','export schema and immutable source version',()=>{const x=E.exportPlan(B,conflict);assert.equal(x.schema,'eeg-method-plan/0.5');assert.equal(x.applicationVersion,'0.7.0');assert.equal(x.sourceVersion.version,'0.3.0');});
check('regression','positive scenario has met pair and no target-data conflict',()=>{const s=JSON.parse(fs.readFileSync(path.join(W,'scenarios.json'),'utf8')).find(x=>x.id==='S4'),p=E.plan(B,s.answers),x=E.exportPlan(B,s.answers);assert.equal(p.reportIds.length,17);assert.equal(x.selectedDeviceCheck.check,'pair-present');assert(!p.notices.some(x=>/conflict|mismatch/.test(x.id)));});
const sensitivityResult={version:E.VERSION,purpose:'Bounded effect of four explicit provisional-code filters on coded-archive retrieval. No recoding, recall/precision estimate or inference of method non-use.',selection:'Four illustrative queries, one per provisional domain. No claim that they represent all queries or were preregistered.',queries:sensitivity};
const out={version:E.VERSION,checks:cases.length,failed:0,groups:Object.fromEntries(['regression','sensitivity'].map(g=>[g,cases.filter(x=>x.group===g).length])),cases,passed:true};
for(const [name,value] of [['sensitivity_results.json',sensitivityResult],['v07_results.json',out]]){fs.writeFileSync(path.join(W,name),JSON.stringify(value,null,2));fs.writeFileSync(path.join(A,name),JSON.stringify(value,null,2));}
console.log(JSON.stringify({checks:out.checks,groups:out.groups,sensitivity:sensitivity.map(x=>({id:x.id,baseline:x.baselineCount,filtered:x.filteredCount,unclassified:x.withoutPositiveCodeCount,other:x.otherPositiveOnlyCount})),passed:true},null,2));
