const fs=require('fs'),path=require('path'),assert=require('assert');
const {chromium}=require('playwright');
const W=__dirname,P={app:__dirname},url='file:///'+path.join(P.app,'index.html').replaceAll('\\','/');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.EEG_CHROME_PATH?{executablePath:process.env.EEG_CHROME_PATH}:{})});
 const result={checks:[],errors:[],externalRequests:[],viewports:[],browserVersion:browser.version()};
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1050},deviceScaleFactor:2,offline:true,acceptDownloads:true});
  const page=await context.newPage();page.on('pageerror',e=>result.errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))result.externalRequests.push(r.url());});
  await page.goto(url);await page.locator('#f-topic').waitFor();assert.equal(await page.locator('body').getAttribute('data-match-count'),'370');result.checks.push('offline initial load 370');
  await page.screenshot({path:path.join(W,'preview_start.png'),fullPage:true});
  await page.locator('#f-topic').selectOption('L');await page.locator('#f-goal').selectOption('faa');await page.locator('#f-pair').selectOption('F3/F4');
  assert.equal(await page.locator('body').getAttribute('data-match-count'),'85');
  await page.locator('#next').click();await page.locator('#f-design').selectOption('within');await page.locator('#f-posture').selectOption('sitting');assert((await page.locator('#content').innerText()).includes('Presentation settings'));assert((await page.locator('#content').innerText()).includes('Participant activity / EEG phase'));result.checks.push('presentation and activity distributions are visible during experiment selection');
  assert.equal(await page.locator('body').getAttribute('data-match-count'),'85');result.checks.push('posture without recording window does not filter');
  await page.locator('#next').click();await page.locator('#f-dataAccess').selectOption('raw');await page.locator('#f-experience').selectOption('python');
  await page.locator('#next').click();await page.locator('#f-profile').selectOption('EMOTIV EPOC X');
  assert((await page.locator('#content').innerText()).includes('Target pair present'));result.checks.push('device montage comparison');
  await page.locator('#show-plan').click();assert.equal(await page.locator('body').getAttribute('data-step'),'5');
  const planText=await page.locator('#content').innerText();assert(planText.includes('MNE-Python'));assert(planText.includes('EEGLAB'));assert(planText.includes('85'));assert(planText.includes('Target output: Frontal alpha asymmetry'));result.checks.push('stepwise plan with conditional platforms');
  await page.screenshot({path:path.join(W,'preview_plan.png'),fullPage:true});
  const paperPage=await context.newPage();await paperPage.goto(url);await paperPage.evaluate(()=>EEG_APP.setState({topic:'L',goal:'faa',pair:'F3/F4',dataAccess:'raw',experience:'python',profile:'EMOTIV EPOC X'},5));const box=await paperPage.locator('#content').boundingBox();await paperPage.screenshot({path:path.join(W,'paper_interface.png'),clip:{x:box.x,y:box.y,width:box.width,height:Math.min(750,box.height)}});await paperPage.close();
  let event=page.waitForEvent('download');await page.locator('[data-download="plan"]').click();let dl=await event;await dl.saveAs(path.join(W,'downloaded_plan.json'));
  const plan=JSON.parse(fs.readFileSync(path.join(W,'downloaded_plan.json'),'utf8'));assert.equal(plan.matchedReportIds.length,85);assert.equal(plan.answers.pair,'F3/F4');result.checks.push('JSON plan download');
  event=page.waitForEvent('download');await page.locator('[data-download="csv"]').last().click();dl=await event;await dl.saveAs(path.join(W,'downloaded_reports.csv'));assert(fs.readFileSync(path.join(W,'downloaded_reports.csv'),'utf8').includes('DOI/URL'));result.checks.push('CSV source download');
  await page.reload();assert.equal(await page.locator('body').getAttribute('data-step'),'5');assert.equal(await page.locator('body').getAttribute('data-match-count'),'85');result.checks.push('local state restored');
  await page.evaluate(()=>EEG_APP.setState({software:'EEGLAB'},4));assert.equal(await page.locator('body').getAttribute('data-match-count'),'97');
  await page.locator('#reports-details > summary').click();await page.locator('[data-report]').first().click();assert(await page.locator('#source-dialog').isVisible());assert((await page.locator('#source-dialog').innerText()).includes('V47 common-method record'));await page.locator('[data-close]').click();result.checks.push('provenance dialog and close');
  await page.evaluate(()=>EEG_APP.source('R01139'));assert((await page.locator('#source-dialog').textContent()).includes('Negative / uncertain mention'));await page.keyboard.press('Escape');result.checks.push('negative mention source kept and keyboard close');
  await page.evaluate(()=>EEG_APP.setState({topic:'W',presentation:'AUD',software:'EEGLAB'},4));assert.equal(await page.locator('body').getAttribute('data-match-count'),'0');assert(await page.locator('.empty').isVisible());result.checks.push('zero-match explanation without silent relaxation');
  await page.evaluate(()=>EEG_APP.setState({},4));await page.locator('[data-matrix-topic="G"][data-matrix-presentation="MON"]').click();assert(await page.locator('#reports-details').getAttribute('open')!==null);result.checks.push('matrix cell opens its report intersection');
  await page.evaluate(()=>EEG_APP.setState({topic:'W',posture:'walking',window:'during',dataAccess:'raw',goal:'erp'},5));assert.equal(await page.locator('body').getAttribute('data-match-count'),'18');result.checks.push('moving wayfinding scenario 18');
  for(const width of [1440,1024,768,390,320]){
   await page.setViewportSize({width,height:1000});await page.waitForTimeout(80);
   for(const step of [0,3,4,5]){await page.evaluate(s=>{const a=EEG_APP.getState().answers;EEG_APP.setState(a,s);},step);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);assert(!overflow,`page overflow ${width}/${step}`);}
   result.viewports.push({width,horizontalPageOverflow:false});
  }
  await page.setViewportSize({width:390,height:900});await page.screenshot({path:path.join(W,'preview_mobile.png'),fullPage:true});
  await page.evaluate(()=>EEG_APP.setState({topic:'L'},4));await page.setViewportSize({width:1440,height:1050});await page.screenshot({path:path.join(W,'preview_matrix.png'),fullPage:true});
  await page.locator('#reset').click();assert.equal(await page.locator('body').getAttribute('data-match-count'),'370');result.checks.push('reset clears current browser selections');
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.externalRequests,[]);result.checks.push('no script errors or external requests in tested paths');
  result.passed=true;result.scope='Technical browser interactions only; no expert or user-utility study.';
  fs.writeFileSync(path.join(W,'browser_results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
