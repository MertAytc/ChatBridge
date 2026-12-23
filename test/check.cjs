const {chromium}=require('playwright-core'),path=require('node:path'),assert=require('node:assert/strict'),{zipSync,strToU8}=require('fflate');
const demo=['Araştırma soruları ve literatür taraması','Python ile dosya düzenleme','Logo tasarımında renk uyumu','İngilizce yazı çalışması','Pazarlama planı','Haftalık çalışma programı','Veri analizi için Python','Araştırma takvimi'];
function make(i,title=demo[i]){
 return {id:String(i),title,current_node:'b',create_time:1756000000-i*86400,mapping:{
 a:{message:{author:{role:'user'},content:{parts:['Literatür taramasına nasıl başlayabilirim? İletişim: ornek@example.org']}}},
 b:{parent:'a',message:{author:{role:'assistant'},content:{parts:['Önce araştırma sorunu tek bir cümleyle yaz. Ardından anahtar sözcüklerini ve eş anlamlılarını belirle.\n\n1. Veri tabanlarını seç.\n2. Yayın aralığını belirle.\n3. Dahil etme ölçütlerini tanımla.']}}},
 c:{parent:'a',message:{author:{role:'assistant'},content:{parts:['UNSELECTED BRANCH']}}}}};
}
(async()=>{
 const dir=path.resolve('extension');
 const ctx=await chromium.launchPersistentContext('',{executablePath:process.env.CHROME,headless:true,channel:'chromium',locale:'tr-TR',viewport:{width:1280,height:800},args:['--disable-extensions-except='+dir,'--load-extension='+dir]});
 try{
 const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker',{timeout:8000});
 const p=await ctx.newPage(),errors=[];
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(new URL('index.html',worker.url()).href);
 const file=async(buffer,name='demo.zip')=>p.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer:Buffer.from(buffer)});
 const snap=async name=>{if(process.env.SNAP)await p.screenshot({path:'docs/'+name+'.png'})};
 await snap('start');
 await file('invalid','broken.json');await p.waitForSelector('#status:not(:empty)');await p.waitForSelector('#open:enabled');
 assert.match(await p.innerText('#status'),/Okunabilir/);
 const pack=zipSync({'nested/conversations-000.json':strToU8(JSON.stringify(demo.map((t,i)=>make(i)))),'conversations-001.json':strToU8(JSON.stringify([make(0)])),'other.json':strToU8('invalid')});
 await file(pack);await p.waitForSelector('#library');
 assert.equal(await p.locator('.item').count(),8);
 assert(!(await p.innerText('#body')).includes('UNSELECTED'));
 assert((await p.innerText('#body')).includes('[email]'));
 await p.check('#all');await snap('library');
 await p.fill('#search','logo');assert.equal(await p.locator('.item').count(),1);
 await p.fill('#search','');await p.click('#theme');await p.click('#lang');await p.click('#prepare');await p.waitForSelector('#transfer');
 assert(!(await p.innerText('#sample')).includes('example.org'));
 assert(await p.isDisabled('#send'));
 const downloaded=p.waitForEvent('download');await p.click('#download');assert.equal((await downloaded).suggestedFilename(),'chatbridge-0001.md');
 await p.click('#back');await p.click('#reset');await p.waitForSelector('#start');
 const large=make(1);large.mapping.a.message.content.parts=['🌊'.repeat(300000)];
 const raw=JSON.stringify([large]);
 await file(raw,'conversations.json');await p.check('#all');await p.click('#prepare');await p.check('#remember');await p.click('#after');assert.equal(await p.innerText('#total'),'2 / 2');
 await p.reload();await file(raw,'conversations.json');await p.check('#all');await p.click('#prepare');await p.waitForSelector('#transfer');assert.equal(await p.innerText('#total'),'2 / 2');
 await p.click('#forget');
 assert(!JSON.stringify(await p.evaluate(()=>({...localStorage}))).includes('step:'));
 if(process.env.STRESS){await p.reload();await p.setInputFiles('#file',process.env.STRESS);await p.waitForSelector('#library',{timeout:30000});assert.match(await p.innerText('#summary'),/2000/)}
 const mock=await ctx.newPage();
 await mock.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<form><textarea id="prompt-textarea"></textarea><input type=file onchange="this.parentNode.append(this.files[0].name)"></form>'}));
 await mock.goto('https://chatgpt.com/');await mock.addScriptTag({path:'extension/core.js'});
 assert(!await mock.evaluate(()=>attach('part.md','demo',location.href+'c/other')));
 assert(await mock.evaluate(()=>attach('part.md','demo',location.href)));
 assert(!await mock.evaluate(()=>attach('part.md','demo',location.href)));
 await mock.evaluate(()=>{document.querySelector('textarea').remove();document.querySelector('form').insertAdjacentHTML('afterbegin','<div role="textbox" contenteditable="true">Test</div>')});
 assert(await mock.evaluate(()=>attach('fallback.md','demo',location.href)));
 await p.goto(require('node:url').pathToFileURL(path.resolve('docs/index.html')).href);
 await p.click('button');assert.equal(await p.locator('html').getAttribute('lang'),'en');
 await p.click('nav a');await p.waitForSelector('h1');
 assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await ctx.close()}
})();
