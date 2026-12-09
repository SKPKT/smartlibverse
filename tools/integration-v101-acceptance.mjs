// Run against the built project on localhost. All progress belongs to disposable browser contexts.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4287/smartlibverse/');
const shelf = new URL('library/flipbooks/index.html', base).href;
const output = 'test-results/integration-v101';
const browser = await chromium.launch();
const issues = [];
await mkdir(output, {recursive:true});
async function context(blocked=false) {
  const ctx = await browser.newContext({viewport:{width:850,height:380}});
  ctx.setDefaultTimeout(12000);
  await ctx.route('https://fonts.**', route=>route.abort());
  if (blocked) await ctx.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError');}}));
  ctx.on('page', page=>{
    page.on('pageerror',error=>issues.push(error.message));
    page.on('response',res=>{if(res.url().startsWith(base.origin)&&res.status()>=400)issues.push(res.url()+' '+res.status());});
  });
  return ctx;
}
async function bookshelf(){
  const ctx=await context(), page=await ctx.newPage();
  await page.goto(shelf);
  const cards=page.locator('#catalog [data-book]');
  await cards.first().waitFor();
  assert.equal(await cards.count(),7);
  for(const [width,height,columns] of [[360,800,2],[390,844,2],[850,380,4],[768,1024,4],[1440,900,6]]){
    await page.setViewportSize({width,height});
    assert.equal(await page.locator('#catalog').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),columns);
    for(const img of await cards.locator('img').all()){
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(async el=>{await el.decode();if(getComputedStyle(el).objectFit!=='contain')throw Error('Cover cropped');});
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:output+'/shelf-'+width+'.png'});
  }
  const books=await cards.evaluateAll(els=>els.map(el=>({id:el.dataset.book,url:el.querySelector('.read-link').href,pages:Number(el.querySelector('.book-progress').textContent.split('/')[1].split(' ')[0])})));
  assert.equal(new Set(books.map(b=>b.url)).size,7);
  await ctx.close();return books;
}
async function finishBooks(books,blocked){
  const ctx=await context(blocked);
  for(const {id,url,pages} of books){
    const p=await ctx.newPage(); if(!blocked)await p.setViewportSize({width:390,height:844});
    await p.goto(url); const done=p.locator('#done');
    const legacy=['roket','kompos'].includes(id);
    const next=p.locator(legacy?'#next':'#next-page');
    await next.waitFor();await done.click();
    assert.match(await p.locator('#finish-status').innerText(),new RegExp('Baki '+(pages-1)));
    if(!blocked){
      await p.locator(id==='roket'?'#fullscreen':id==='kompos'?'#fullscreen-btn':'#full-btn').click();
      await p.waitForFunction(()=>!!document.fullscreenElement);
    }
    for(let n=1;n<pages;n++){
      if(id==='kompos'&&n===3)await p.locator('#skip-activity').click();else await next.click();
      if(!legacy)await p.waitForFunction(n=>document.querySelector('#position').textContent.startsWith(n+' /'),n+1);
    }
    await done.click();
    if(blocked){
      assert.match(await p.locator('#finish-status').innerText(),/tidak dapat disimpan/);
      await p.locator('#finish-status a').click();
    }else{
      await p.waitForURL('**/index.html?selesai=1');assert.equal(await p.evaluate(()=>document.fullscreenElement),null);
      const progress=p.locator('[data-book="'+id+'"] .book-progress');
      await progress.waitFor();assert.equal(await progress.innerText(),pages+'/'+pages+' halaman');
      await p.reload();await progress.waitFor();assert.equal(await progress.innerText(),pages+'/'+pages+' halaman');
      await p.locator('[data-book="'+id+'"] .read-link').click();await done.click();await p.waitForURL('**/index.html?selesai=1');
    }
    await p.locator('#catalog').waitFor();
    if(blocked)assert.equal(await p.locator('[data-book="'+id+'"] .book-progress').innerText(),'0/'+pages+' halaman');
    await p.close();console.log('PASS',id,blocked?'blocked storage / safe return':'complete / reload / repeat / fullscreen');
  }
  await ctx.close();
}
async function game(){
  const ctx=await context(),p=await ctx.newPage();
  await p.goto(new URL('library/discovery/',base).href);
  assert.equal(await p.locator('#materials > *').count(),6);
  const labels=await p.evaluate(async()=> (await import('./stations.mjs')).stations.map(s=>s.name));
  assert.deepEqual(labels,['Misi Pengembara Huruf','Dunia Nombor','Sains','English Quest','Bumi Kita','Knowledge Garden']);
  await p.locator('#materials a[data-id="alphabet-quest"]').click();
  await p.frameLocator('#game').locator('#bookMenu').waitFor();
  await p.goBack({waitUntil:'domcontentloaded'});await p.locator('#materials a[data-id="alphabet-quest"]').waitFor();
  await p.locator('#materials a[data-id="alphabet-quest"]').click();const inside=p.frameLocator('#game');
  for(let n=1;n<=6;n++){
    if(n>1){await inside.locator('#bookMenu').click();await inside.locator('#bookChooser [data-page="'+n+'"]').click();}
    const frame=await p.waitForEvent('framenavigated',{predicate:f=>f.url().includes('/halaman-'+n+'/'),timeout:400}).catch(()=>p.frames().find(f=>f.url().includes('/halaman-'+n+'/')));
    assert(frame,'Chapter '+n);
    await inside.locator('#skipBtn').click();
    const initial=await frame.evaluate(()=>window.__demoTest.getState());
    assert(await frame.evaluate(()=>window.__demoTest.blocked(0,0)));
    await frame.evaluate(()=>window.__demoTest.inspectObject()); // Same callback as the canvas object hitbox.
    await inside.locator('#guideNext').waitFor({timeout:45000});
    const arrived=await frame.evaluate(()=>window.__demoTest.getState());
    assert(Math.hypot(initial.ali.x-arrived.ali.x,initial.ali.y-arrived.ali.y)>0);
    assert(await frame.evaluate(()=>{const d=window.__demoTest,s=d.getState();return !d.blocked(s.ali.x,s.ali.y)&&s.camera.viewW>0;}));
    await inside.locator('#guideNext').click();
    if(n<6){
      await inside.locator('#traceDemo').click();
      if(n===1){
        const arc=Array.from({length:31},(_,i)=>{const a=-Math.PI/4-1.5*Math.PI*i/30;return [115+62*Math.cos(a),145+66*Math.sin(a)];});
        for(const [which,points] of [['upper',[[48,235],[135,32]]],['upper',[[135,32],[224,235]]],['upper',[[82,160],[188,160]]],['lower',arc],['lower',[[173,84],[173,217]]]]){
          const canvas=inside.locator('#'+which);await canvas.scrollIntoViewIfNeeded();const rect=await canvas.boundingBox();
          for(const [i,[x,y]] of points.entries()){
            await p.mouse.move(rect.x+x*rect.width/270,rect.y+y*rect.height/270,{steps:i&&points.length===2?12:1});
            if(!i)await p.mouse.down();
          }
          await p.mouse.up();
        }
        assert(await frame.evaluate(()=>window.__demoTest.getState().successful),'Completed both A and a by drawing');
        assert(await inside.locator('#confetti .piece').count()>0);
      }else await inside.locator('#traceSkip').click();
      await inside.locator('#traceFinish').click();await inside.locator('#guideNext').click();
      assert.equal((await frame.evaluate(()=>window.__demoTest.getState())).phase,'done');
    }else{
      for(const letter of 'ABCDE'){
        await inside.getByRole('button',{name:letter,exact:true}).click();
        assert(await inside.locator('#confetti .piece').count()>0);
        await inside.getByRole('button',{name:/Soalan Seterusnya|Teruskan/}).click();
      }
      await inside.getByRole('button',{name:/Mula Padanan BIM/}).click();
      for(let i=0;i<5;i++){
        await inside.getByRole('button',{name:'Tunjuk Jawapan',exact:true}).click();
        await inside.locator('.letters .right').click();
        await inside.getByRole('button',{name:'Seterusnya →'}).click();
      }
      await inside.getByRole('heading',{name:/Merah Ditemui/}).waitFor();
    }
    console.log('PASS Ali & Abu',n);
  }
  await ctx.close();
}
async function navigation(){
 const ctx=await context(),p=await ctx.newPage();
 await p.setViewportSize({width:1366,height:768});
 await p.goto(base.href);
 await p.getByText('Navigasi Bantuan',{exact:true}).click();
 await p.locator('[data-hotspot="portal2"]').click();
 await p.locator('[data-zone=academy]').click({timeout:20000});
 await p.waitForURL('**/library/discovery/');
 await p.screenshot({path:output+'/portal-penemuan.png'});
 await ctx.addInitScript(()=>{
   const start=AudioBufferSourceNode.prototype.start;
   window.rewardSounds=0;
   AudioBufferSourceNode.prototype.start=function(...args){window.rewardSounds++;return start.apply(this,args);};
 });
 await p.locator('#materials a[data-id="alphabet-quest"]').click();
 const game=p.frameLocator('#game');
 await game.locator('#soundBtn').click();await game.locator('#soundBtn').click();
 const chapter=p.frames().find(f=>f.url().includes('/halaman-1/'));
 await chapter.waitForFunction(()=>window.rewardSounds>0);
 await game.locator('#fullscreenBtn').click();await chapter.waitForFunction(()=>!!document.fullscreenElement);
 await game.locator('#fullscreenBtn').click();await chapter.waitForFunction(()=>!document.fullscreenElement);
 await p.goBack({waitUntil:'domcontentloaded'});await p.locator('#materials a[data-id="alphabet-quest"]').waitFor();
 await p.getByRole('link',{name:'Kembali ke Plaza'}).click();await p.waitForURL(base.href);
 await p.goto(shelf);await p.locator('#search').fill('roket');
 await p.locator('[data-book="roket"] .read-link').click();await p.locator('#next').click();await p.reload();
 await p.locator('#done').click();assert.match(await p.locator('#finish-status').innerText(),/Baki 3/);
 await p.getByRole('link',{name:'Rak Buku Digital'}).click();await p.waitForURL('**/index.html?q=roket');
 await p.locator('[data-book="roket"] .read-link').click();
 for(let i=0;i<4;i++)await p.locator('#next').click();
 await p.locator('#done').click();await p.waitForURL('**/index.html?q=roket&selesai=1');
 await p.getByText('Bacaan selesai. Kemajuan telah disimpan pada pelayar ini.',{exact:true}).waitFor();
 assert.equal(await p.locator('.book-card').count(),1);await ctx.close();
 console.log('PASS portal navigation, filtered return, partial Roket reload, completion notice');
}
try {
 await navigation();
 if(!process.argv.includes('--routes')){
 const books=await bookshelf();
 await finishBooks(books,false);await finishBooks(books,true);await game();
 }
 assert.deepEqual(issues,[]);console.log('PASS integration V1.0.1');
}finally{await browser.close();}
