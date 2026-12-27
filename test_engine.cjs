const fs=require('fs'),path=require('path'),assert=require('assert');
const W=__dirname,P={app:__dirname},A=P.app,E=require(path.join(A,'src/engine.js')),B=JSON.parse(fs.readFileSync(path.join(A,'data/bundle.json'),'utf8'));
let checks=0;const cases=[];
function test(name,fn){fn();checks++;cases.push(name);}
test('V47 complete unique corpus',()=>{assert.equal(B.reports.length,370);assert.equal(new Set(B.reports.map(r=>r.id)).size,370);assert.equal(B.profiles.length,21);assert.equal(Object.keys(B.sources).filter(k=>B.reports.some(r=>r.id===k)).length,370);});
test('All reports retained when answers unknown',()=>assert.equal(E.filterReports(B,E.defaults()).length,370));
test('Geometry and illumination known anchors',()=>{assert.equal(E.filterReports(B,{topic:'G'}).length,80);assert.equal(E.filterReports(B,{topic:'L'}).length,85);});
const act={D:['sitting','during'],H:['walking','during'],M:['motor','during'],K:['mixed','during'],S:['walking','separate']};
for(const topic of ['',...Object.keys(E.TOPICS)])for(const presentation of ['',...Object.keys(E.PRESENTATIONS)])for(const activity of ['',...Object.keys(act)]){
 const [posture,window]=act[activity]||['',''];
 test(`set ${topic}/${presentation}/${activity}`,()=>{const wanted=B.reports.filter(r=>(!topic||r.topics.includes(topic))&&(!presentation||r.p===presentation)&&(!activity||r.a===activity)).map(r=>r.id).sort();const got=E.filterReports(B,{topic,presentation,posture,window}).map(r=>r.id).sort();assert.deepEqual(got,wanted);});
}
for(const [field,answer] of [['software','software'],['feature','feature'],['output_role','outputRole'],['self_report','selfReport'],['model','algorithm']]){
 for(const label of [...new Set(B.reports.flatMap(r=>r.methods[field]))]){
  test(`positive method set ${field}/${label}`,()=>assert.deepEqual(E.filterReports(B,{[answer]:label}).map(r=>r.id).sort(),B.reports.filter(r=>r.methods[field].includes(label)).map(r=>r.id).sort()));
 }
}
test('EEGLAB anchor is preserved',()=>assert.equal(E.filterReports(B,{software:'EEGLAB'}).length,97));
for(const topic of ['',...Object.keys(E.TOPICS)]){
 const rows=E.filterReports(B,{topic});const p=E.plan(B,{topic});
 test(`distribution conservation ${topic}`,()=>{for(const k of ['family','presentation','activity']){const d=p.distributions[k];assert.equal(d.items.reduce((n,x)=>n+x.count,0),rows.length);assert.equal(d.known+d.missing,rows.length);}for(const k of ['software','feature','output','selfReport']){const d=p.distributions[k];assert.equal(d.known+d.missing,rows.length);for(const x of d.items){assert(x.count<=rows.length);assert(x.percent>=0&&x.percent<=100);}}});
 test(`matrix memberships ${topic}`,()=>assert.equal(p.matrix.cells.flat().reduce((x,y)=>x+y,0),rows.reduce((n,r)=>n+r.topics.length,0)));
}
test('All-topic matrix memberships 958',()=>assert.equal(E.matrix(B.reports).cells.flat().reduce((x,y)=>x+y,0),958));
test('Posture unknown keeps activity unfiltered',()=>{assert.equal(E.filterReports(B,{posture:'walking'}).length,370);assert(E.plan(B,{posture:'walking'}).notices.some(x=>x.id==='window-open'));});
test('Fixed postures are never presented as separate coded cohorts',()=>{for(const posture of ['sitting','standing','lying']){assert.equal(E.filterReports(B,{posture,window:'during'}).length,248);assert(E.plan(B,{posture,window:'during'}).notices.some(x=>x.id==='posture-resolution'));}});
test('Zero matches remain zero',()=>{const p=E.plan(B,{topic:'W',presentation:'AUD',software:'EEGLAB'});assert.equal(p.reportIds.length,0);assert.equal(p.sample.median,null);assert(p.notices.some(x=>x.id==='no-match'));assert(p.relaxations.every(x=>x.count>=0));assert(p.profiles.every(x=>x.familyReports===0));});
test('Sample field missingness preserved',()=>{assert.equal(E.sample(B.reports,'n0').available,333);assert.equal(E.sample(B.reports,'n1').available,146);assert.equal(E.sample([],'n0').median,null);});
test('Nominal F3/F4 checks: EPOC X versus Insight/Muse',()=>{const p=E.plan(B,{goal:'faa',pair:'F3/F4'});assert.equal(p.profiles.find(x=>x.name==='EMOTIV EPOC X').check,'pair-present');assert.equal(p.profiles.find(x=>x.name==='EMOTIV Insight').check,'pair-absent');assert.equal(p.profiles.find(x=>x.name==='Muse 2').check,'pair-absent');assert.equal(p.profiles.find(x=>x.name==='OpenBCI Cyton').check,'montage-check');});
test('Fp1/Fp2 is not substituted for F3/F4',()=>assert.equal(E.plan(B,{goal:'faa',pair:'Fp1/Fp2'}).profiles.find(x=>x.name==='EMOTIV EPOC X').check,'pair-absent'));
test('ERP and vendor indices conflict',()=>{const p=E.plan(B,{goal:'erp',dataAccess:'vendor'});assert(p.notices.some(x=>x.id==='target-data-conflict'));assert(!p.platforms.some(x=>x.name==='MNE-Python'));});
test('Raw EEG platforms remain conditional candidates',()=>{const p=E.plan(B,{goal:'erp',dataAccess:'raw'});assert.deepEqual(p.platforms.map(x=>x.name),['MNE-Python','EEGLAB']);});
test('Selected profile does not manufacture a report-level model filter',()=>assert.equal(E.filterReports(B,{profile:'EMOTIV Insight'}).length,370));
test('Profile family conflict explained',()=>assert(E.plan(B,{profile:'EMOTIV Insight',family:'Muse'}).notices.some(x=>x.id==='profile-family-conflict')));
test('Dataset versions distinguish common and derivative coding',()=>{assert.equal(B.provenance.source_release,'V47');assert(B.provenance.coding_scope.includes('provisional'));assert.equal(B.evidence.length,4218);assert.equal(B.source_notes.length,3519);});
const sourceIds=new Set(B.source_notes.map(n=>n.note_id)),recordIds=new Set(B.reports.map(r=>r.id));
test('All derivative evidence points to an existing report/note',()=>{for(const e of B.evidence){assert(recordIds.has(e.id));assert(sourceIds.has(e.note_id));}});
test('Negative mention retained but excluded from positive FAA labels',()=>{const r=B.reports.find(x=>x.id==='R01139');assert(B.evidence.some(e=>e.id===r.id&&/asimetri/i.test(e.label)));assert(!r.methods.feature.some(x=>/asimetr/i.test(x)));});
for(const goal of ['',...Object.keys(E.GOALS)])for(const dataAccess of ['','raw','features','vendor']){
 test(`rule source integrity ${goal}/${dataAccess}`,()=>{const p=E.plan(B,{goal,dataAccess});for(const object of [p.goal,...p.requirements,...p.notices,...p.platforms,...p.profiles])for(const id of object?.sources||[])assert(B.sources[id],id);});
}
test('JSON export preserves exact matched IDs and input',()=>{const a={topic:'L',goal:'faa',pair:'F3/F4',dataAccess:'raw'},x=E.exportPlan(B,a);assert.equal(x.schema,'eeg-method-plan/0.4');assert.deepEqual(x.matchedReportIds,E.filterReports(B,a).map(r=>r.id));assert.equal(x.sourceVersion.workbook_sha256,B.provenance.workbook_sha256);});
test('CSV handles quotes, semicolons and formula-like cells',()=>{const r={...B.reports[0],title:'=1+1',device:'A;B"C'};const text=E.csv([r]);assert(text.startsWith('\uFEFF'));assert(text.includes('"\'=1+1"'));assert(text.includes('"A;B""C"'));});
const scenarios={all:E.plan(B,{}).reportIds.length,geometry:E.plan(B,{topic:'G'}).reportIds.length,light:E.plan(B,{topic:'L'}).reportIds.length,wayfindingMoving:E.plan(B,{topic:'W',posture:'walking',window:'during'}).reportIds.length,lightFaaRaw:E.plan(B,{topic:'L',goal:'faa',pair:'F3/F4',dataAccess:'raw'}).reportIds.length,allEeglab:E.plan(B,{software:'EEGLAB'}).reportIds.length,empty:E.plan(B,{topic:'W',presentation:'AUD',software:'EEGLAB'}).reportIds.length};
const result={version:E.VERSION,checks,failed:0,scenarios,technical_scope:'Functional checks within this release; no independent scientific annotation, device performance or user utility validation.',cases};
fs.writeFileSync(path.join(W,'engine_results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({...result,cases:undefined},null,2));
