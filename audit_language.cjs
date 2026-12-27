const fs=require('fs'),path=require('path'),assert=require('assert');
const {chromium}=require('playwright');
(async()=>{
 const W=__dirname,P={app:__dirname};
 const browser=await chromium.launch({headless:true,...(process.env.EEG_CHROME_PATH?{executablePath:process.env.EEG_CHROME_PATH}:{})});
 const result={errors:[],untranslated:[],checks:[],views:0};
 const crypto=require('crypto');result.htmlSha256=crypto.createHash('sha256').update(fs.readFileSync(path.join(P.app,'index.html'))).digest('hex');
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2,offline:true,acceptDownloads:true});
  const page=await context.newPage();page.on('pageerror',e=>result.errors.push(e.message));await page.goto('file:///'+path.join(P.app,'index.html').replaceAll('\\','/'));
  await page.locator('#f-topic').waitFor();assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('body').getAttribute('data-match-count'),'370');result.checks.push('English default / 370 reports');
  await page.screenshot({path:path.join(W,'preview_start_en.png'),fullPage:true});
  const coverage=await page.evaluate(()=>{
   const app=EEG_APP,E=app.engine,out=new Set();let views=0;
   function collect(){views++;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest('script,style,pre,[data-source-original],[data-language-control]'))continue;let s=n.textContent.trim().replace(/\s+/g,' ');if(/[çğıöşüÇĞİÖŞÜ]/.test(s))out.add(s);}for(const el of document.querySelectorAll('[aria-label],[title],[placeholder]'))if(!el.closest('[data-source-original],[data-language-control]'))for(const k of ['aria-label','title','placeholder']){const s=el.getAttribute(k);if(s&&/[çğıöşüÇĞİÖŞÜ]/.test(s))out.add(s);}}
   for(let step=0;step<6;step++){app.setState({},step);collect();}
   for(const goal of Object.keys(E.GOALS))for(const dataAccess of ['','raw','features','vendor']){app.setState({goal,dataAccess,topic:'L',pair:'F3/F4',experience:'python'},5);collect();}
   for(const a of [{posture:'walking',window:'during',presentation:'HMD',task:'wayfinding',design:'within',budget:'limited'},{posture:'sitting',window:'during',design:'between'},{posture:'walking',window:'separate'},{posture:'standing'},{dataAccess:'raw',experience:'matlab',matlab:'no'},{dataAccess:'raw',experience:'gui'},{topic:'W',presentation:'AUD',software:'EEGLAB'},{presentation:'DES'},{profile:'EMOTIV EPOC X',family:'Muse'},{model:'EPOC X',family:'Muse'},{model:'EPOC X',family:'Emotiv'}]){app.setState(a,5);collect();}
   app.source('R01139');collect();document.getElementById('source-dialog').close();
   return {untranslated:[...out].sort(),views};
  });result.untranslated=coverage.untranslated;result.views=coverage.views;
  await page.evaluate(()=>EEG_APP.setState({topic:'L',goal:'faa',pair:'F3/F4',dataAccess:'raw',experience:'python',profile:'EMOTIV EPOC X'},5));
  await page.screenshot({path:path.join(W,'preview_plan_en.png'),fullPage:true});
  assert((await page.locator('#content').innerText()).includes('Frontal alpha asymmetry'));result.checks.push('English target and conditional paths');
  let event=page.waitForEvent('download');await page.locator('[data-download="plan"]').click();let dl=await event;await dl.saveAs(path.join(W,'downloaded_plan_en.json'));const plan=JSON.parse(fs.readFileSync(path.join(W,'downloaded_plan_en.json'),'utf8'));assert.equal(plan.uiLanguage,'en');assert.equal(plan.softwareVersion,'0.6.0');assert.equal(plan.matchedReportIds.length,85);assert.equal(plan.answers.pair,'F3/F4');assert.equal(plan.goal.name,'Frontal alpha asymmetry');result.checks.push('English JSON with canonical answers');
  event=page.waitForEvent('download');await page.locator('[data-download="csv"]').last().click();dl=await event;await dl.saveAs(path.join(W,'downloaded_reports_en.csv'));assert(fs.readFileSync(path.join(W,'downloaded_reports_en.csv'),'utf8').includes('Author/year'));result.checks.push('English CSV headers');
  const savedAnswers=await page.evaluate(()=>JSON.stringify(EEG_APP.getState().answers));
  await page.locator('#language-select').selectOption('tr');assert.equal(await page.locator('body').getAttribute('data-match-count'),'85');assert((await page.locator('#content').innerText()).includes('Frontal alfa asimetrisi'));assert.equal(await page.locator('body').getAttribute('data-step'),'5');assert.equal(await page.evaluate(()=>JSON.stringify(EEG_APP.getState().answers)),savedAnswers);result.checks.push('Turkish toggle retains canonical answers and step');
  await page.locator('#language-select').selectOption('en');await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await page.locator('body').getAttribute('data-match-count'),'85');result.checks.push('English preference and plan restored');
  assert(await page.evaluate(()=>{EEG_APP.source('R01139');const r=EEG_APP.bundle.reports.find(x=>x.id==='R01139');const exact=document.querySelector('#source-dialog pre').textContent===r.output;document.getElementById('source-dialog').close();return exact;}));result.checks.push('original archive excerpt preserved verbatim');
  await page.evaluate(()=>EEG_APP.setState({},4));await page.locator('#reports-details > summary').click();await page.locator('#report-search').fill('ARCHITECTURE');assert(await page.locator('#report-list .report-row').count()>0);await page.locator('#report-search').fill('');result.checks.push('uppercase English bibliography search');await page.screenshot({path:path.join(W,'preview_matrix_en.png'),fullPage:true});
  await page.setViewportSize({width:390,height:900});await page.evaluate(()=>EEG_APP.setState({topic:'W',posture:'walking',window:'during',goal:'erp',dataAccess:'raw'},5));await page.screenshot({path:path.join(W,'preview_mobile_en.png'),fullPage:true});
  result.passed=result.errors.length===0&&result.untranslated.length===0;
 }catch(e){result.failure=e.stack;result.passed=false;process.exitCode=1;}
 finally{await browser.close();fs.writeFileSync(path.join(W,'language_audit.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));}
})();
