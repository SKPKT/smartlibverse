// Isolated synthetic pupils only; no official NILAM/AiNS records are touched.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:4196/smartlibverse/library/flipbooks/cerita-bergambar/';
const server=spawn(process.execPath,['tools/serve-test.mjs'],{env:{...process.env,PORT:'4196'},stdio:['ignore','pipe','inherit']});
await once(server.stdout,'data');
const browser=await chromium.launch({headless:true}),results=[];
const book=JSON.parse(await readFile('library/flipbooks/cerita-bergambar/books/benih-ajaib-aiman.json','utf8'));
const registry=JSON.parse(await readFile('library/flipbooks/cerita-bergambar/registry.json','utf8'));
await mkdir('test-results/bim',{recursive:true});
async function images(page,selector){return page.locator(selector).evaluateAll(async imgs=>{
 await Promise.all(imgs.map(img=>img.decode()));
 return imgs.map(img=>({width:img.naturalWidth,height:img.naturalHeight,fit:getComputedStyle(img).objectFit}));
});}
try{
 for(const [width,height] of [[360,800],[390,844],[768,1024],[820,1180],[1366,768],[1440,900]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<1024});
  // Bundled Urbanist must work without any Google Fonts request.
  await context.route('https://fonts.googleapis.com/**',r=>r.abort());
  await context.addInitScript(()=>{if(!localStorage.getItem('smartlibverse_demo_v1'))localStorage.setItem('smartlibverse_demo_v1','{"sentinel":"preserved"}');});
  const page=await context.newPage(),errors=[],bad=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.url());});
  await page.goto(base+'index.html');
  await page.waitForFunction(()=>document.querySelector('#status').textContent.endsWith(' buku'));
  assert.equal(await page.locator('.book-card').count(),registry.books.filter(b=>b.status==='published'&&b.assetsReady).length);
  await page.goto(base+'index.html?review=1');
  await page.getByRole('link',{name:'Baca Buku',exact:true}).click();
  await page.getByRole('heading',{name:book.title,exact:true}).first().waitFor();
  await images(page,'#coverImage');
  await page.locator('#startBook').click();
  for(let n=0;n<book.pages.length;n++){
   if(n)await page.locator('#nextPage').click();
   assert.equal(await page.locator('#pagePosition').innerText(),`${n+1} / 5`);
   await images(page,'#storyImage');
   const signs=await images(page,'#signList img');
   assert.equal(signs.length,book.pages[n].bimVocabulary.length);
   signs.forEach(s=>assert.deepEqual(s,{width:1200,height:960,fit:'contain'}));
   assert.equal(await page.locator('#storyImage').evaluate(img=>getComputedStyle(img).objectFit),'contain');
   const fit=await page.evaluate(()=>{const figure=document.querySelector('.story-figure').getBoundingClientRect(),image=document.querySelector('#storyImage').getBoundingClientRect();return {figure:figure.toJSON(),image:image.toJSON()};});
   assert(fit.image.top>=fit.figure.top-.5&&fit.image.bottom<=fit.figure.bottom+.5&&fit.image.left>=fit.figure.left-.5&&fit.image.right<=fit.figure.right+.5,'Story image stays within its specified container');
   const range=width<768?[240,340]:width<1024?[320,420]:[440,580];
   assert(fit.figure.height>=range[0]&&fit.figure.height<=range[1]);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Page overflow at ${width}`);
   const geo=await page.evaluate(()=>({side:document.querySelector('.bim-side').getBoundingClientRect().toJSON(),story:document.querySelector('.story-area').getBoundingClientRect().toJSON(),rail:getComputedStyle(document.querySelector('#signList')).display,text:getComputedStyle(document.querySelector('#storyText')).fontSize}));
   if(width<768){assert(geo.side.bottom<=geo.story.top);assert.equal(geo.rail,'flex');assert.equal(geo.text,'18px');}
   else{assert(geo.side.right<=geo.story.left);assert.equal(geo.text,width<1024?'20px':'22px');}
   for(let i=0;i<signs.length;i++){
    const card=page.locator('.sign-card').nth(i);await card.click();
    assert.equal(await page.locator('#signDialog').evaluate(d=>d.open),true);
    await images(page,'#signBig');
    await page.keyboard.press('Escape');
    assert.equal(await card.evaluate(el=>document.activeElement===el),true);
   }
   if(n===0){await page.locator('#signList').evaluate(rail=>rail.scrollLeft=0);await page.screenshot({path:`test-results/bim/reader-${width}.png`,fullPage:true});}
  }
  const urbanist=await page.evaluate(async()=>{await document.fonts.load('600 18px Urbanist');return [...document.fonts].some(f=>f.family==='Urbanist'&&f.status==='loaded');});
  assert.equal(urbanist,true,'Urbanist is actually loaded from bundled assets');
  assert.equal(await page.locator('#summary').isVisible(),true);
  await page.locator('#nextPage').click();
  await page.getByRole('heading',{name:'Kuiz · '+book.title,exact:true}).waitFor();
  await page.getByRole('button',{name:'Semak',exact:true}).click();
  await page.getByText('Pilih jawapan dahulu.',{exact:true}).waitFor();
  const wrong=(book.comprehensionQuiz[0].correctIndex+1)%3;
  await page.getByRole('button',{name:book.comprehensionQuiz[0].options[wrong],exact:true}).click();
  await page.getByRole('button',{name:'Semak',exact:true}).click();
  await page.getByText('Cuba lagi atau tekan Lihat Jawapan.',{exact:true}).waitFor();
  await page.getByRole('button',{name:book.comprehensionQuiz[0].options[0],exact:true}).click();
  await page.getByRole('button',{name:'Semak',exact:true}).click();
  await page.getByRole('button',{name:'Soalan seterusnya',exact:true}).click();
  // Reveal then Next without selecting any option is a required supported path.
  await page.getByRole('button',{name:'Lihat Jawapan',exact:true}).click();
  await page.getByRole('button',{name:'Soalan seterusnya',exact:true}).click();
  for(let i=0;i<3;i++)await page.getByRole('button',{name:'Langkau',exact:true}).click();
  await page.getByRole('heading',{name:'Tahniah! Bacaan selesai.',exact:true}).waitFor();
  await page.getByRole('button',{name:'Cuba Lagi',exact:true}).click();
  await page.getByText('Soalan 1 / 5',{exact:true}).waitFor();
  for(let i=0;i<5;i++)await page.getByRole('button',{name:'Langkau',exact:true}).click();
  await page.getByRole('link',{name:'Cerita Bergambar',exact:true}).last().click();
  await page.getByText('5/5 halaman',{exact:true}).waitFor();
  await page.getByRole('link',{name:'Baca Buku',exact:true}).click();
  await page.locator('#startBook').click();
  await page.locator('.keyword').first().click();await page.locator('#closeSign').click();
  assert.equal(await page.evaluate(()=>document.activeElement.className),'keyword');
  await page.setViewportSize({width:height,height:width});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Landscape overflow');
  const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('smartlibverse_demo_v1')));
  assert.equal(stored.sentinel,'preserved');assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  results.push({width,height,pages:5,signPlacements:19,urbanist:true,quiz:true,landscape:true});
  await context.close();
 }
 // Direct access to a draft reader stays gated outside local review.
 const gate=await browser.newContext(),gp=await gate.newPage();
 await gate.route('**/registry.json',r=>r.fulfill({json:{...registry,books:registry.books.map(b=>({...b,status:'draft'}))}}));
 await gp.goto(base+'reader.html?book=benih-ajaib-aiman');
 await gp.getByText('Buku belum diterbitkan atau gagal dimuatkan. Sila kembali ke Cerita Bergambar.',{exact:true}).waitFor();
 await gate.close();
 // A second data-only book reuses the same catalogue, reader and filters.
 const multi=await browser.newContext(),mp=await multi.newPage();
 const second={...book,slug:'ujian-buku-kedua',title:'Buku Kedua Ujian'};
 await multi.route('**/registry.json',r=>r.fulfill({json:{showCategoryFilters:true,books:[...registry.books,{...registry.books[0],slug:second.slug,title:second.title,bimEnabled:false}]}}));
 await multi.route('**/books/ujian-buku-kedua.json',r=>r.fulfill({json:second}));
 await mp.goto(base+'index.html?review=1');await mp.locator('.book-card').nth(1).waitFor();
 await mp.locator('#kind').selectOption('bim');assert.equal(await mp.locator('.book-card').count(),1);
 await mp.locator('#kind').selectOption('all');await mp.locator('.book-card').nth(1).getByRole('link',{name:'Baca Buku'}).click();
 await mp.getByRole('heading',{name:second.title,exact:true}).first().waitFor();
 await mp.locator('#startBook').click();
 const keys=await mp.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('smartlibverse_bim_books_v1'))));
 assert.deepEqual(keys,[second.slug]);await multi.close();
 // Session progress lets reading and quiz work when persistent storage is denied.
 const blocked=await browser.newContext();
 await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError');}}));
 const bp=await blocked.newPage();await bp.goto(base+'reader.html?book=benih-ajaib-aiman&review=1');
 await bp.getByRole('heading',{name:book.title,exact:true}).first().waitFor();await bp.locator('#startBook').click();
 for(let i=0;i<5;i++)await bp.locator('#nextPage').click();
 await bp.getByRole('button',{name:'Lihat Jawapan',exact:true}).waitFor();await blocked.close();
 await writeFile('test-results/bim/results.json',JSON.stringify({results,physicalDevicesTested:false,secondBook:true,storageFallback:true},null,2));
 console.log('BIM acceptance passed: 6 viewports, 30 pages, 114 sign placements, Urbanist, modal, quiz, landscape, second book and storage fallback.');
}finally{await browser.close();server.kill();}
