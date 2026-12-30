const fs=require('fs'),path=require('path'),assert=require('assert');
const {chromium}=require('playwright');
const W=__dirname,P={app:__dirname};
const reviewFile=process.env.EEG_REVIEW_HTML||path.join(W,'review/index.html');
if(!fs.existsSync(reviewFile)){const r=require('child_process').spawnSync(process.env.EEG_PYTHON||'python',[path.join(W,'rebuild.py'),'--anonymous','--output',reviewFile],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr||r.stdout);}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.EEG_CHROME_PATH||undefined}),checks=[],errors=[],states=[];
 try{
  for(const anonymous of [false,true]){
   const c=await browser.newContext({viewport:{width:1024,height:850},offline:true,acceptDownloads:true}),p=await c.newPage();
   p.on('pageerror',e=>errors.push(e.message));const requests=[];p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
   const file=anonymous?reviewFile:path.join(P.app,'index.html');
   await p.goto('file:///'+file.replaceAll('\\','/'));
   assert((await p.locator('body').innerText()).includes('v0.10.0'));assert.equal(await p.evaluate(()=>EEG_APP.bundle.provenance.version),'0.3.3');checks.push((anonymous?'review':'public')+' version and active data');
   await p.locator('[data-open-docs="guide"]').click();assert.equal(await p.locator('[data-trace-id]').count(),4);assert((await p.locator('#source-dialog').innerText()).includes('4,810'));checks.push((anonymous?'review':'public')+' source traces, code definitions and snapshots visible');
   await p.locator('[data-load-trace="ET01"]').click();assert.equal(await p.locator('body').getAttribute('data-match-count'),'4');checks.push((anonymous?'review':'public')+' corrected FAA query returns four');
   await p.locator('[data-open-docs="guide"]').click();await p.locator('[data-trace-source="R01509"]').first().click();assert((await p.locator('#source-dialog').innerText()).includes('FAA hesaplanmamış'));await p.locator('[data-close]').click();checks.push((anonymous?'review':'public')+' original qualified note retained');
   await p.locator('[data-open-docs="guide"]').click();await p.locator('#language-select').selectOption('tr');assert((await p.locator('#source-dialog').innerText()).includes('Ortak alan kodları'));await p.locator('[data-close]').click();await p.locator('#language-select').selectOption('en');checks.push((anonymous?'review':'public')+' bilingual guide refresh retains choices');
   await p.evaluate(()=>EEG_APP.setState(EEG_METHOD_DOCS.data.scenarios.find(s=>s.id==='S4').answers,5));
   const data=await p.evaluate(()=>EEG_APP.engine.exportPlan(EEG_APP.bundle,EEG_APP.getState().answers));assert.equal(data.denominator,17);assert.equal(data.selectedDeviceCheck.check,'pair-present');assert.equal(data.distribution.edition,anonymous?'anonymous-review':'public');assert.equal(data.distribution.publicEntryPoint,anonymous?null:'https://bahadircertel.github.io/EEG-method-planner/');checks.push((anonymous?'review':'public')+' plan export has correct edition');
   if(anonymous)assert(!JSON.stringify(data).includes('bahadircertel'));
   const normalized=JSON.parse(JSON.stringify(data));delete normalized.createdAt;delete normalized.distribution;states.push(normalized);
   await p.setViewportSize({width:390,height:844});await p.locator('[data-open-docs="guide"]').click();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:path.join(W,'v08_guide_'+(anonymous?'anonymous':'public')+'.png')});checks.push((anonymous?'review':'public')+' mobile guide has no page overflow');
   assert.equal(requests.length,0);checks.push((anonymous?'review':'public')+' tested offline paths make no network request');await c.close();
  }
  assert.deepEqual(states[0],states[1]);assert.deepEqual(errors,[]);
  const r={version:'0.10.0',checks,edition_semantics_equal:true,errors,passed:true,scope:'Developer checks of packaging, corrected annotations, guides and export equivalence; not scientific annotation accuracy or user utility.'};fs.writeFileSync(path.join(W,'v08_browser_results.json'),JSON.stringify(r,null,2));console.log(JSON.stringify({checks:checks.length,edition_semantics_equal:true,passed:true},null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
