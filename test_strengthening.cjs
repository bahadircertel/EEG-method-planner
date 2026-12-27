const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm');
const W=__dirname,P={app:__dirname},A=P.app;
const E=require(path.join(A,'src/engine.js')),B=JSON.parse(fs.readFileSync(path.join(A,'data/bundle.json'),'utf8'));
const m=(software=[],feature=[],output_role=[],self_report=[])=>({software,feature,output_role,self_report,model:[]});
// Synthetic specifications and literal expected IDs are author-defined here, not read from the real archive.
const rows=[
 {id:'T1',topics:['L','G'],p:'MON',a:'D',family:'Emotiv',n0:12,n1:10,methods:m(['EEGLAB'],['FAA'],['valence'],['SAM'])},
 {id:'T2',topics:['L'],p:'HMD',a:'H',family:'Muse',n0:null,n1:null,methods:m(['MNE-Python'],['PSD'])},
 {id:'T3',topics:['W'],p:'REAL',a:'H',family:'OpenBCI',n0:20,n1:18,methods:m(['EEGLAB'],['ERP'],['ERP'])},
 {id:'T4',topics:['W','G'],p:'AUD',a:'D',family:'Emotiv',n0:8,n1:6,methods:m()},
 {id:'T5',topics:['N'],p:'REAL',a:'S',family:'Muse',n0:10,n1:8,methods:m(['EEGLAB'],['PSD'],[],['SAM'])},
 {id:'T6',topics:['L','W'],p:'MIX',a:'K',family:'OpenBCI',n0:16,n1:12,methods:m([],['FAA','PSD'],['emotion'],['SAM'])}
];
const fixture={...B,reports:rows};
const specifications=[
 ['unanswered',{},['T1','T2','T3','T4','T5','T6']],['light',{topic:'L'},['T1','T2','T6']],
 ['light-screen',{topic:'L',presentation:'MON'},['T1']],['wayfinding-real',{topic:'W',presentation:'REAL'},['T3']],
 ['wayfinding-walking',{topic:'W',posture:'walking',window:'during'},['T3']],['light-walking',{topic:'L',posture:'walking',window:'during'},['T2']],
 ['separate-natural',{topic:'N',posture:'walking',window:'separate'},['T5']],['geometry-stationary',{topic:'G',posture:'sitting',window:'during'},['T1','T4']],
 ['method-eeglab',{software:'EEGLAB'},['T1','T3','T5']],['method-sam',{selfReport:'SAM'},['T1','T5','T6']],
 ['light-faa-code',{topic:'L',feature:'FAA'},['T1','T6']],['vendor-does-not-filter',{dataAccess:'vendor'},['T1','T2','T3','T4','T5','T6']],
 ['empty-light-audio',{topic:'L',presentation:'AUD'},[]],['posture-alone',{posture:'walking'},['T1','T2','T3','T4','T5','T6']],
 ['family-and-method',{family:'Muse',software:'EEGLAB'},['T5']],['mixed-phase',{posture:'mixed',window:'during'},['T6']]
];
const cases=[];
function check(group,name,fn){fn();cases.push({group,name,passed:true});}
const ids=(eng,a)=>eng.plan(fixture,a).reportIds;
for(const [name,a,want] of specifications)check('synthetic-fixture',name,()=>assert.deepEqual(ids(E,a),want));
check('synthetic-fixture','software numerator/denominator',()=>{const d=E.plan(fixture,{}).distributions.software;assert.equal(d.known,4);assert.equal(d.missing,2);assert.equal(d.items.find(x=>x.label==='EEGLAB').percent,50);});
check('synthetic-fixture','multilabel feature coverage',()=>{const d=E.plan(fixture,{}).distributions.feature;assert.equal(d.known,5);assert.equal(d.items.find(x=>x.label==='PSD').count,3);});
check('synthetic-fixture','sample missing values excluded',()=>{const p=E.plan(fixture,{});assert.equal(p.sample.available,5);assert.equal(p.sample.median,12);assert.equal(p.analysisSample.median,10);});
check('synthetic-fixture','explicit matrix counts',()=>{const x=E.plan(fixture,{}).matrix;assert.equal(x.cells.flat().reduce((a,b)=>a+b,0),9);assert.equal(x.cells[x.themes.indexOf('W')][x.presentations.indexOf('AUD')],1);});
check('synthetic-fixture','empty result has no imputation',()=>{const p=E.plan(fixture,{topic:'L',presentation:'AUD'});assert.equal(p.sample.median,null);assert(p.notices.some(x=>x.id==='no-match'));});
check('synthetic-fixture','unknown inputs retained',()=>{const p=E.exportPlan(fixture,{topic:'L'});assert.equal(p.answers.goal,'');assert.equal(p.answers.profile,'');assert.equal(p.denominator,3);});
const targetTokens={preference:['Tercih','gerçek tercihini'],va:['Özbildirilen','görülmemiş'],emotion:['duygu sınıfları','eğitim ve teste'],cognition:['gücü/oranı','bağımsız'],faa:['sağ–sol','formülle'],erp:['ERP','zamanlama'],connect:['bağlantısallık','nedensel']};
for(const [goal,tokens] of Object.entries(targetTokens))for(const access of ['raw','features','vendor','']){
 check('target-behavior',goal+'/'+(access||'unknown'),()=>{
  const p=E.plan(fixture,{goal,dataAccess:access});assert.equal(p.reportIds.length,6);assert(p.goal.output.includes(tokens[0]),goal);assert(p.goal.validation.includes(tokens[1]),goal);
  assert(E.exportPlan(fixture,{goal,dataAccess:access}).appliedRuleIds.includes('goal:'+goal));
  if(access==='raw')assert.deepEqual(p.platforms.map(x=>x.name),['MNE-Python','EEGLAB']);
  if(access==='vendor')assert(!p.platforms.some(x=>['MNE-Python','EEGLAB'].includes(x.name)));
  assert.equal(p.notices.some(x=>x.id==='target-data-conflict'),['erp','connect'].includes(goal)&&['features','vendor'].includes(access));
  assert.equal(p.notices.some(x=>x.id==='faa-feature-condition'),goal==='faa'&&access==='features');
  assert.equal(p.notices.some(x=>x.id==='faa-vendor-conflict'),goal==='faa'&&access==='vendor');
 });
}
const catalogue=JSON.parse(fs.readFileSync(path.join(W,'rule_catalogue.json'),'utf8')),catalogueIds=new Set(catalogue.rules.map(x=>x.id));
check('export-trace','all active baseline policies recorded',()=>{const x=E.exportPlan(B,{});for(const id of ['policy:filter-intersection','policy:frequency','policy:coverage','policy:sample','policy:export','policy:profile-order'])assert(x.appliedRuleIds.includes(id));});
check('export-trace','conditional policies and unique IDs',()=>{const x=E.exportPlan(B,{topic:'L',posture:'walking',window:'during',goal:'faa',pair:'F3/F4',profile:'EMOTIV Insight'});for(const id of ['policy:activity-map','policy:empty-relaxations','policy:profile-selection','policy:montage-check'])assert(x.appliedRuleIds.includes(id));assert.equal(new Set(x.appliedRuleIds).size,x.appliedRuleIds.length);assert(x.appliedRuleIds.every(id=>catalogueIds.has(id)));});
check('export-trace','inactive conditional policies absent',()=>{const x=E.exportPlan(B,{});for(const id of ['policy:activity-map','policy:empty-relaxations','policy:profile-selection','policy:montage-check'])assert(!x.appliedRuleIds.includes(id));});
check('export-trace','archived deployment flag omitted without bundle mutation',()=>{const before=JSON.stringify(B.provenance),x=E.exportPlan(B,{});assert(!('not_publicly_deployed' in x.sourceVersion));assert.equal(JSON.stringify(B.provenance),before);assert.equal(B.provenance.not_publicly_deployed,true);});
check('export-trace','catalogue and auxiliary documents distinguished',()=>assert.deepEqual(E.exportPlan(B,{}).sourceCounts,{mappedReports:370,bibliographicCatalogue:494,auxiliaryOnlineDocuments:2,sourceObjects:496}));
check('export-trace','application/data/schema versions separated',()=>{const x=E.exportPlan(B,{});assert.equal(x.applicationVersion,'0.7.0');assert.equal(x.sourceVersion.version,'0.3.0');assert.equal(x.schema,'eeg-method-plan/0.5');});
const core=fs.readFileSync(path.join(A,'src/core.js'),'utf8'),engine=fs.readFileSync(path.join(A,'src/engine.js'),'utf8');
function load(cs=core,es=engine){const c={module:{exports:{}},exports:{}};vm.runInNewContext(cs,c);const e={module:{exports:{}},exports:{},require:n=>{assert.equal(n,'./core.js');return c.module.exports;}};vm.runInNewContext(es,e);return e.module.exports;}
function change(text,old,next){assert(text.includes(old),old);return text.replace(old,next);}
const mutants=[
 ['presentation ignored','engine',"C.filterReports(bundle.reports,a)","C.filterReports(bundle.reports,{...a,presentation:''})",q=>assert.equal(JSON.stringify(q.plan(fixture,{topic:'L',presentation:'MON'}).reportIds),JSON.stringify(['T1']))],
 ['denominator changed to known','engine','100*count/rows.length','100*count/known',q=>assert.equal(q.plan(fixture,{}).distributions.software.items.find(x=>x.label==='EEGLAB').percent,50)],
 ['walking mapped to stationary','core',"walking:'H'","walking:'D'",q=>assert.equal(JSON.stringify(q.plan(fixture,{topic:'L',posture:'walking',window:'during'}).reportIds),JSON.stringify(['T2']))],
 ['pair requires only one site','core','pair.every(','pair.some(',q=>{const b={...fixture,profiles:[{name:'TEST partial',family:'Emotiv',sites:['F3']}]};assert.equal(q.plan(b,{goal:'faa',pair:'F3/F4'}).profiles[0].check,'pair-absent');}],
 ['ERP conflict removed','core',"['erp','connect'].includes(a.goal)","['connect'].includes(a.goal)",q=>assert(q.plan(fixture,{goal:'erp',dataAccess:'vendor'}).notices.some(x=>x.id==='target-data-conflict'))],
 ['frequency trace omitted','engine',"'policy:filter-intersection','policy:frequency','policy:coverage'","'policy:filter-intersection','policy:coverage'",q=>assert(q.exportPlan(fixture,{}).appliedRuleIds.includes('policy:frequency'))],
 ['stale deployment field restored','engine','      sourceVersion,','      sourceVersion:bundle.provenance,',q=>assert(!('not_publicly_deployed' in q.exportPlan(fixture,{}).sourceVersion))],
 ['empty intersection replaced','engine','rows=filterReports(bundle,a),base=','rows=(filterReports(bundle,a).length?filterReports(bundle,a):bundle.reports),base=',q=>assert.equal(q.plan(fixture,{topic:'L',presentation:'AUD'}).reportIds.length,0)],
 ['missing sample imputed as zero','core','.filter(x=>x!==null);return {available:','.map(x=>x===null?0:x);return {available:',q=>assert.equal(q.plan(fixture,{}).sample.median,12)]
];
const mutationResults=[];
for(const [name,target,from,to,oracle] of mutants){const q=load(target==='core'?change(core,from,to):core,target==='engine'?change(engine,from,to):engine);let detected=false;try{oracle(q);}catch(e){if(e.code==='ERR_ASSERTION'||e.name==='AssertionError')detected=true;else throw e;}assert(detected,'Not detected: '+name);mutationResults.push({name,detected:true});}
const result={version:E.VERSION,checks:cases.length,failed:0,groups:Object.fromEntries(['synthetic-fixture','target-behavior','export-trace'].map(g=>[g,cases.filter(x=>x.group===g).length])),cases,mutations:{introduced:mutants.length,detected:mutationResults.length,cases:mutationResults},scope:'Developer-authored technical fixtures and mutation checks. Expected synthetic memberships are literal specifications separate from the real coded archive. They do not establish scientific source coding accuracy or user utility.',passed:true};
fs.writeFileSync(path.join(W,'strengthening_results.json'),JSON.stringify(result,null,2));fs.writeFileSync(path.join(W,'synthetic_fixture.json'),JSON.stringify({records:rows,expectedMemberships:specifications.map(([name,answers,expectedIds])=>({name,answers,expectedIds}))},null,2));console.log(JSON.stringify({...result,cases:undefined,mutations:{introduced:mutants.length,detected:mutationResults.length}},null,2));
