const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../library/flipbooks/cerita-bergambar');
const registry=JSON.parse(fs.readFileSync(path.join(root,'registry.json'),'utf8'));
const b=JSON.parse(fs.readFileSync(path.join(root,'books/benih-ajaib-aiman.json'),'utf8'));
test('All approved BIM and story assets match the supplied SHA-256 manifest',()=>{
 const crypto=require('node:crypto');
 const lines=fs.readFileSync(path.join(root,'ASSET_SHA256SUMS.txt'),'utf8').trim().split(/\r?\n/);
 assert.equal(lines.length,23);
 for(const line of lines){const [expected,file]=line.split(/\s+/,2);const bytes=fs.readFileSync(path.join(__dirname,'..',file));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),expected,file);
 }
 for(const weight of [400,500,600,700,800])assert(fs.statSync(path.join(root,`assets/fonts/Urbanist-${weight}.ttf`)).size>1000);
 assert(fs.existsSync(path.join(root,'assets/fonts/OFL.txt')));
 assert.equal(registry.books[0].assetsReady,true);
});
test('BIM picture book uses approved five-page story and exact 17 unique vocabulary terms',()=>{
 assert.equal(b.pages.length,5);assert.deepEqual(b.pages.map(p=>p.bimVocabulary.length),[5,4,4,3,3]);
 assert.equal(new Set(b.pages.flatMap(p=>p.bimVocabulary)).size,17);
 assert.equal(b.pages.reduce((n,p)=>n+p.bimVocabulary.length,0),19);
 assert.equal(b.summary100Words.trim().split(/\s+/).length,100);
 assert.equal(b.comprehensionQuiz.length,5);
});
test('Publication gate never allows missing assets into public published catalogue',()=>{
 assert.equal(registry.showCategoryFilters,false);
 for(const entry of registry.books)if(entry.status==='published'){
  assert.equal(entry.assetsReady,true);
  const data=JSON.parse(fs.readFileSync(path.join(root,'books',entry.slug+'.json'),'utf8'));
  const paths=[entry.cover,...data.pages.map(p=>p.image),...data.pages.flatMap(p=>p.bimVocabulary.map(w=>'assets/bim/'+w+'.webp'))];
  paths.forEach(p=>assert(fs.existsSync(path.join(root,p)),'Missing image: '+p));
 }
});
test('Existing Virtual Library Cerita hotspot leads to BIM catalogue while Sains remains',()=>{
 const main=fs.readFileSync(path.join(__dirname,'../js/main.mjs'),'utf8');
 assert(main.includes("t.id==='cerita'")&&main.includes('cerita-bergambar/index.html'));
 assert(main.includes("t.id==='alam'")&&main.includes('library/flipbooks/index.html'));
 const css=fs.readFileSync(path.join(root,'bim.css'),'utf8');assert(css.includes('Urbanist'));assert(css.includes('scroll-snap-type:x proximity'));
});
