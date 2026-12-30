(function(scope){
  'use strict';
  const C=typeof module!=='undefined'&&module.exports?require('./core.js'):scope.EEGPlannerEngine;
  const VERSION='0.10.0';
  const DISTRIBUTION=scope.EEGPlannerDistribution||{edition:'public',publicEntryPoint:'https://bahadircertel.github.io/EEG-method-planner/'};
  const METHOD_FIELDS={software:'Yazılım / araç anımı',feature:'EEG özellik ailesi',output_role:'Çıktı rolü',self_report:'Öznel ölçüm anımı'};
  const DEFAULTS={...C.DEFAULTS,software:'',feature:'',outputRole:'',selfReport:'',algorithm:'',profile:''};
  function defaults(input={}){const a={...DEFAULTS};for(const k in a)if(typeof input[k]==='string')a[k]=input[k].slice(0,160);return a;}
  function filterReports(bundle,input){
    const a=defaults(input);
    return C.filterReports(bundle.reports,a).filter(r=>(!a.software||r.methods.software.includes(a.software))&&(!a.feature||r.methods.feature.includes(a.feature))&&(!a.outputRole||r.methods.output_role.includes(a.outputRole))&&(!a.selfReport||r.methods.self_report.includes(a.selfReport))&&(!a.algorithm||r.methods.model.includes(a.algorithm)));
  }
  function distribution(rows,field){
    const counts=new Map();let known=0;
    for(const r of rows){const labels=field in METHOD_FIELDS?r.methods[field]:[r[field]];const valid=[...new Set(labels.filter(x=>x!==null&&x!==undefined&&x!==''))];if(valid.length)known++;for(const v of valid)counts.set(v,(counts.get(v)||0)+1);}
    return {total:rows.length,known,missing:rows.length-known,multilabel:field in METHOD_FIELDS,items:[...counts.entries()].map(([label,count])=>({label,count,percent:rows.length?100*count/rows.length:null})).sort((a,b)=>b.count-a.count||String(a.label).localeCompare(String(b.label),'tr'))};
  }
  function matrix(rows){
    const themes=Object.keys(C.TOPICS),presentations=Object.keys(C.PRESENTATIONS);
    return {themes,presentations,total:rows.length,cells:themes.map(t=>presentations.map(p=>rows.filter(r=>r.topics.includes(t)&&r.p===p).length))};
  }
  function relaxations(bundle,input){
    const a=defaults(input);return ['topic','presentation','posture','window','family','software','feature','outputRole','selfReport','algorithm'].filter(k=>a[k]).map(key=>({key,value:a[key],count:filterReports(bundle,{...a,[key]:''}).length})).sort((a,b)=>b.count-a.count);
  }
  function candidates(bundle,input,rows){
    const a=defaults(input),frequencies=new Map(C.counts(rows,'family'));
    let ps=C.deviceProfiles(bundle.profiles,bundle.reports,a).map(p=>({...p,familyReports:frequencies.get(p.family)||0}));
    if(a.family)ps=ps.filter(p=>p.family===a.family);
    const rank={'pair-present':0,'montage-check':1,unchecked:2,'pair-absent':3};
    return ps.sort((x,y)=>(rank[x.check]??2)-(rank[y.check]??2)||x.name.localeCompare(y.name,'en',{numeric:true,sensitivity:'base'}));
  }
  function plan(bundle,input){
    const a=defaults(input),rows=filterReports(bundle,a),base=C.plan(a,rows);
    if(a.software||a.feature||a.outputRole||a.selfReport||a.algorithm)base.notices.push({id:'method-precode',kind:'scope',text:'Analiz filtreleri arşiv notlarından çıkarılan olumlu ön kodları kullanır. Kod bulunmaması yöntemin uygulanmadığını göstermez; ayrıntılı kodlar için bağımsız doğrulama yapılmadı.',sources:[]});
    if(a.profile&&a.family&&bundle.profiles.find(p=>p.name===a.profile)?.family!==a.family)base.notices.push({id:'profile-family-conflict',kind:'constraint',text:'Seçilen nominal model ile literatür ailesi filtresi farklı. Karşılaştırmayı sürdürüyorsanız iki seçimin farklı birimleri temsil ettiğini planınızda açıklayın.',sources:[]});
    const selected=bundle.profiles.find(x=>x.name===a.profile);
    const selectedProfile=selected?C.deviceProfiles([selected],bundle.reports,a).map(x=>({...x,familyReports:rows.filter(r=>r.family===x.family).length}))[0]:null;
    return {...base,selectedProfile,version:VERSION,answers:a,reportIds:rows.map(r=>r.id),profiles:candidates(bundle,a,rows),distributions:{family:distribution(rows,'family'),presentation:distribution(rows,'p'),activity:distribution(rows,'a'),software:distribution(rows,'software'),feature:distribution(rows,'feature'),output:distribution(rows,'output_role'),selfReport:distribution(rows,'self_report')},matrix:matrix(rows),relaxations:relaxations(bundle,a),sample:C.sample(rows,'n0'),analysisSample:C.sample(rows,'n1'),provenance:bundle.provenance};
  }
  function exportPlan(bundle,input){
    const p=plan(bundle,input);
    const {not_publicly_deployed:archivedDeploymentFlag,...sourceVersion}=bundle.provenance;
    const conditional=[...(p.goal?['goal:'+p.answers.goal]:[]),...p.requirements.map(x=>x.id),...p.notices.map(x=>x.id),'data-path:'+(p.answers.dataAccess||'unknown')];
    const policies=['policy:filter-intersection','policy:frequency','policy:coverage','policy:profile-order','policy:sample','policy:export'];
    if(p.answers.window==='separate'||(p.answers.window==='during'&&p.answers.posture))policies.push('policy:activity-map');
    if(p.relaxations.length)policies.push('policy:empty-relaxations');
    if(p.answers.profile)policies.push('policy:profile-selection');
    if(p.answers.goal==='faa'&&p.answers.pair)policies.push('policy:montage-check');
    return {schema:'eeg-method-plan/0.5',applicationVersion:VERSION,createdAt:new Date().toISOString(),answers:p.answers,matchedReportIds:p.reportIds,denominator:p.reportIds.length,ruleCatalogueVersion:VERSION,
      deviceOrdering:'target-pair status, then model name; family frequencies do not determine order',
      appliedRuleIds:[...new Set([...conditional,...policies])],
      ruleTraceScope:'Conditional guidance and active general policies for the evaluated/exported plan; an identifier records execution, not scientific validation.',
      sourceVersion,
      provenanceNote:'Source-data version and application version are separate. Historical deployment fields are omitted from sourceVersion; the immutable source-bundle checksum identifies the archive.',
      distribution:{mode:'static web or offline file',edition:DISTRIBUTION.edition,publicEntryPoint:DISTRIBUTION.publicEntryPoint,currentHostStatus:'not inferred by the offline engine'},
      sourceCounts:{mappedReports:bundle.reports.length,bibliographicCatalogue:bundle.provenance.full_catalogue,auxiliaryOnlineDocuments:Object.keys(bundle.sources).length-bundle.provenance.full_catalogue,sourceObjects:Object.keys(bundle.sources).length},
      goal:p.goal,platforms:p.platforms,requirements:p.requirements,notices:p.notices,selectedDeviceCheck:p.selectedProfile?{name:p.selectedProfile.name,family:p.selectedProfile.family,check:p.selectedProfile.check,reason:p.selectedProfile.reason,sources:p.selectedProfile.sources,observedFamilyReports:p.selectedProfile.familyReports}:null,deviceChecks:p.profiles.map(x=>({name:x.name,check:x.check,reason:x.reason,sources:x.sources,observedFamilyReports:x.familyReports})),sample:p.sample,analysisSample:p.analysisSample,interpretation:'Frequencies describe the selected report corpus; no validated suitability probability or sample-size recommendation.'};
  }
  function csv(rows){const quote=x=>'"'+String(x??'').replace(/^[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';const header=['ID','Yazar/yıl','Başlık','Cihaz ailesi','Cihaz/sistem','Sunum kodu','Etkinlik kodu','Başlangıç n','Analiz n','Kanal','DOI/URL'];return '\uFEFF'+[header,...rows.map(r=>[r.id,r.label,r.title,r.family,r.device,r.p,r.a,r.n0,r.n1,r.channels,r.url])].map(r=>r.map(quote).join(';')).join('\r\n');}
  const api={...C,VERSION,DEFAULTS,METHOD_FIELDS,defaults,filterReports,distribution,matrix,relaxations,candidates,plan,exportPlan,csv};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  scope.EEGDecision=api;
})(typeof globalThis!=='undefined'?globalThis:this);
