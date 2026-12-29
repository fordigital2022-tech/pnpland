const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
let playwright;
try { playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright'); }
catch { playwright = require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'); }
const root = path.resolve(__dirname, '..');
const server = spawn('python3', ['-m','http.server','3177','--bind','127.0.0.1','--directory','dist'], { cwd:root, stdio:'ignore' });
(async()=>{
 let browser;
 try {
  browser=await playwright.chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  const page=await browser.newPage();const failures=[],outbound=[];
  page.on('pageerror',e=>failures.push(e.message));page.on('response',r=>{if(r.status()>=400)failures.push(`${r.status()} ${r.url()}`);});
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:3177/'))outbound.push(r.url());});
  await page.goto('http://127.0.0.1:3177');await page.waitForSelector('h1');
  assert.equal(await page.locator('h1').count(),1);
  for(const [selector,count] of [['#services .card',5],['#prices .card',3],['.doctor',4],['.review',20],['#faq details',8],['.ratings a',5]])assert.equal(await page.locator(selector).count(),count,selector);
  assert.deepEqual(await page.locator('main>section,main>aside').evaluateAll(xs=>xs.map(x=>x.id)),['hero', 'steps', 'situations', 'protocol', 'services', 'prices', 'results', 'family', 'specialists', 'reviews', 'trust', 'promotion', 'license', 'faq', 'consult']);
  assert.equal(await page.locator('#hero .benefits li').count(),3);
  assert.equal(await page.locator('#trust .facts svg').count(),3);
  assert.equal(await page.locator('#steps li').count(),4);
  for(const width of [390,1360]){
   await page.setViewportSize({width,height:820});
   await page.locator('#steps').evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
   await page.waitForSelector('#steps .play');
   const delays=await page.locator('#steps svg').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).animationDelay));
   assert.deepEqual(delays,width===390 ? ['0s','0.5s','1s','1.5s'] : ['0s','0.85s','1.7s','2.55s']);
   assert.match(await page.locator('#steps li').nth(2).textContent(),/Осмотр и стабилизация состояния/);
   assert.equal(await page.locator('#steps svg').last().evaluate(el=>getComputedStyle(el).transform),'none');
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await page.locator('#steps svg').first().evaluate(el=>getComputedStyle(el).animationName),'none');
   await page.emulateMedia({reducedMotion:'no-preference'});
  }
  assert.deepEqual(await page.locator('#services summary strong,#prices summary strong').allTextContents(),
    ['1 600','3 400','4 900','3 650','14 800','3 400','6 700','11 350'].map(n=>'от '+n+' ₽'));
  assert.equal(await page.locator('#hero .offer strong').textContent(),'от 3 400 ₽');
  assert.equal(await page.locator('#prices summary small').count(),3);
  assert.equal(await page.locator('#prices li').filter({hasText:'в течение 5 минут'}).count(),3);
  assert.match(await page.locator('#steps li').last().textContent(),/Сопровождение после стабилизации/);
  assert.deepEqual(await page.locator('.benefits span').allTextContents(),['Строго конфиденциально','Собственный стационар','Опытные врачи']);
  const backgrounds=await page.locator('#hero .actions .button,#protocol,footer').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).backgroundColor));
  assert.equal(backgrounds.length,3);
  assert.equal(new Set(backgrounds).size,1);
  const expectedPackages=[8,10,10];
  for(let i=0;i<3;i++)assert.equal(await page.locator('#prices .card').nth(i).locator('li').count(),expectedPackages[i]);
  for(const width of [320,375,768,1440,1920]){
   await page.setViewportSize({width,height:1000});
   await page.evaluate(async()=>{for(const img of document.images)if(img.src)img.loading='eager';await Promise.all([...document.images].filter(x=>x.src).map(i=>i.decode()));});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`overflow at ${width}`);
  }
  console.log('PASS: section order, 5 services, full 3 packages, 4 field team members, 20 unique reviews, 5 ratings, 8 FAQs; images and responsive widths 320–1920.');
  await page.locator('details summary').first().focus();await page.keyboard.press('Enter');assert.equal(await page.locator('details').first().getAttribute('open'),'');
  const rail=page.locator('#team-rail');await rail.focus();await page.keyboard.press('ArrowRight');assert.ok(await rail.evaluate(el=>el.scrollLeft)>0);
  assert.equal(await page.locator('footer .license-open').count(),2);
  assert.equal(await page.locator('h1').textContent(),'Скорая наркологическая помощь');
  assert.equal(await page.locator('h1').evaluate(el=>getComputedStyle(el).color),'rgb(49, 87, 70)');
  assert.equal(await page.locator('#services h2').textContent(),'Стоимость');
  await page.locator('#license [data-sheet="1"]').click();
  assert.match(await page.locator('#license [data-license-page]').getAttribute('src'),/4ff7489b45/);
  for (const trigger of await page.locator('.license-zoom,footer .license-open').all()) {
   await trigger.click();
   await page.waitForSelector('#image-dialog[open]');
   for(const [index,pattern] of [[1,/4ff7489b45/],[0,/3c6bec797b/]]){
    await page.locator('#image-dialog [data-sheet="'+index+'"]').click();
    await page.locator('#image-dialog [data-license-page]').evaluate(img=>img.decode());
    assert.match(await page.locator('#image-dialog [data-license-page]').getAttribute('src'),pattern);
   }
   await page.keyboard.press('Escape');
   assert.ok(await trigger.evaluate(e=>e===document.activeElement));
  }
  assert.equal(await page.locator('form,#callback,[data-form],[data-callback]').count(),0);
  assert.ok(await page.locator('a.button[data-phone]').evaluateAll(xs=>xs.length>0&&xs.every(a=>a.getAttribute('href').startsWith('tel:'))));
  const trigger=page.locator('#consult [data-messenger]');await trigger.click();
  const dialog=page.locator('#messengers');assert.equal(await dialog.evaluate(e=>e.open),true);
  assert.equal(await dialog.locator('input,form,textarea,[type=submit]').count(),0);
  assert.equal(await dialog.locator('.messenger-links a').count(),2);
  assert.match(await dialog.locator('.messenger-links a').first().getAttribute('href'),/^https:\/\/api\.whatsapp\.com\/send\//);
  assert.equal(await dialog.locator('.messenger-links a').last().getAttribute('href'),'https://t.me/ps_klinika');
  await dialog.locator('.dialog-close').focus();await page.keyboard.press('Shift+Tab');assert.equal(await dialog.locator('.messenger-links a').last().evaluate(e=>e===document.activeElement),true);await page.keyboard.press('Tab');assert.equal(await dialog.locator('.dialog-close').evaluate(e=>e===document.activeElement),true);
  await page.keyboard.press('Escape');assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
  await page.evaluate(()=>window.pnp.updatePhone('+79990001122','+7 (999) 000-11-22'));
  assert.equal(await page.locator('a[href^="tel:"]').evaluateAll(xs=>xs.every(x=>x.getAttribute('href')==='tel:+79990001122')),true);
  await page.setViewportSize({width:375,height:900});await page.locator('.menu-toggle').click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'true');await page.locator('#main-nav a').first().click();assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
  assert.deepEqual(failures,[]);assert.deepEqual(outbound,[]);
  console.log('PASS: keyboard FAQ/sliders, license switching and zoom, messenger-only dialog, focus trap/restoration, Escape, no lead forms, direct calls, mobile menu, synchronized phones; no external requests.');
 } finally {if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
