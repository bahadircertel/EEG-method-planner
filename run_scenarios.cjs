const fs=require('fs'),path=require('path'),assert=require('assert');
const W=__dirname,P={app:__dirname},E=require(path.join(P.app,'src/engine.js')),B=JSON.parse(fs.readFileSync(path.join(P.app,'data/bundle.json'),'utf8')),S=JSON.parse(fs.readFileSync(path.join(W,'scenarios.json'),'utf8'));
const results=[];
for(const s of S){
 const p=E.plan(B,s.answers),x=E.exportPlan(B,s.answers),checks=[];
 function check(name,fn){fn();checks.push({criterion:name,passed:true});}
 check('expected report count',()=>assert.equal(p.reportIds.length,s.expected_count));
 const direct=B.reports.filter(r=>s.id==='S1'?r.topics.includes('L'):s.id==='S2'?r.topics.includes('W')&&r.a==='H':s.id==='S3'?r.topics.includes('W')&&r.p==='AUD'&&r.methods.software.includes('EEGLAB'):r.topics.includes('L')&&r.p==='MON'&&r.a==='D').map(r=>r.id).sort();
 check('report IDs match a separate coded-record scan',()=>assert.deepEqual([...p.reportIds].sort(),direct));
 check('declared inputs retained',()=>{for(const [k,v] of Object.entries(s.answers))assert.equal(p.answers[k],v);});
 check('required experimental reminders',()=>{for(const id of s.required_requirements)assert(p.requirements.some(x=>x.id===id),id);});
 check('required notices',()=>{for(const id of s.required_notices)assert(p.notices.some(x=>x.id===id),id);});
 check('exported matched IDs and source version',()=>{assert.deepEqual(x.matchedReportIds,p.reportIds);assert.equal(x.sourceVersion.workbook_sha256,B.provenance.workbook_sha256);assert.equal(x.ruleCatalogueVersion,'0.7.0');});
 if(s.id==='S1'){
  check('fixed EPOC X target pair present',()=>assert.equal(p.profiles.find(x=>x.name==='EMOTIV EPOC X').check,'pair-present'));
  check('Insight and Muse 2 pair absent',()=>{for(const name of ['EMOTIV Insight','Muse 2'])assert.equal(p.profiles.find(x=>x.name===name).check,'pair-absent');});
  check('conditional raw-data platforms',()=>assert.deepEqual(p.platforms.map(x=>x.name),['MNE-Python','EEGLAB']));
  check('presentation and phase remain open',()=>{assert.equal(p.answers.presentation,'');assert.equal(p.answers.window,'');assert.equal(p.answers.profile,'EMOTIV Insight');});
 }
 if(s.id==='S2'){
  check('walking phase is explicitly retained',()=>{assert.equal(p.answers.posture,'walking');assert.equal(p.answers.window,'during');});
  check('unspecified ERP montage is not positively approved',()=>assert(p.profiles.every(x=>x.check==='unchecked')));
  check('event-related goal retains timing/clean-trial requirements',()=>{assert(p.goal.analysis.includes('olay işaretleri'));assert(p.goal.validation.includes('zamanlama'));});
  check('raw-data platforms remain conditional',()=>assert.deepEqual(p.platforms.map(x=>x.name),['MNE-Python','EEGLAB']));
 }
 if(s.id==='S3'){
  check('no independent raw-processing platform offered',()=>{assert(!p.platforms.some(x=>['EEGLAB','MNE-Python'].includes(x.name)));});
  check('zero is exported without imputation',()=>{assert.deepEqual(x.matchedReportIds,[]);assert.equal(x.sample.median,null);});
  check('relaxations are explicit and leave the original state intact',()=>{assert(p.relaxations.some(x=>x.count>0));for(const [k,v] of Object.entries(s.answers))assert.equal(p.answers[k],v);});
  check('all nominal family counts remain zero',()=>assert(p.profiles.every(x=>x.familyReports===0)));
 }
 if(s.id==='S4'){
  check('nominal selected pair present and exported',()=>{assert.equal(p.selectedProfile.check,'pair-present');assert.equal(x.selectedDeviceCheck.name,'EMOTIV EPOC X');assert.equal(x.selectedDeviceCheck.check,'pair-present');});
  check('no data or model-family conflict',()=>assert(!p.notices.some(x=>/conflict|mismatch/.test(x.id))));
  check('mixed-design dependence guidance retained',()=>{assert(p.requirements.some(x=>x.id==='mixed'));assert(x.appliedRuleIds.includes('mixed'));});
  check('raw-data platforms remain conditional',()=>{assert.deepEqual(p.platforms.map(x=>x.name),['MNE-Python','EEGLAB']);assert(p.platforms.every(x=>x.text.includes('kontrol')));});
 }
 results.push({id:s.id,answers:s.answers,expected_count:s.expected_count,actual_count:p.reportIds.length,matchedReportIds:p.reportIds,notices:p.notices.map(x=>({id:x.id,text:x.text})),requirements:p.requirements,platforms:p.platforms,selectedDeviceCheck:x.selectedDeviceCheck,profile_checks:p.profiles.map(x=>({name:x.name,check:x.check,familyReports:x.familyReports})),relaxations:p.relaxations,appliedRuleIds:x.appliedRuleIds,checks,passed:true});
}
const result={version:E.VERSION,design:'Developer-defined acceptance scenarios evaluated against the existing coded archive; no human participants, expert agreement, device performance or decision-quality outcome.',checks:results.reduce((n,x)=>n+x.checks.length,0),failed:0,scenarios:results,passed:true};fs.writeFileSync(path.join(W,'scenario_results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({...result,scenarios:results.map(x=>({id:x.id,count:x.actual_count,checks:x.checks.length,relaxations:x.relaxations.filter(x=>x.count>0)}))},null,2));
