const $=id=>document.getElementById(id);
let tr=(localStorage.lang||navigator.language).startsWith('tr');
const t=(a,b)=>tr?a:b;
const target=Number(location.hash.slice(1));
const labels={
 local:['Yerel işleme','Local processing'],eyebrow:['SOHBET ARŞİVİ','CONVERSATION ARCHIVE'],
 title:['Geçmişinden devam et.','Pick up where you left off.'],
 intro:['ChatGPT arşivini tara, ihtiyacın olan konuşmaları seç ve yeni sohbetin için dosya hazırla.','Browse your ChatGPT archive, select conversations and prepare files for your next chat.'],
 drag:['ZIP veya JSON dosyalarını buraya bırak','Drop ZIP or JSON files here'],
 open:['Arşiv seç','Choose archive'],hint:['ChatGPT ZIP • conversations.json • numaralı JSON parçaları','ChatGPT ZIP • conversations.json • numbered JSON parts'],
 libraryTitle:['Sohbetlerini seç','Choose conversations'],reset:['Arşivi kapat','Close archive'],
 selectAll:['Sonuçların tümü','All results'],preview:['ÖNİZLEME','PREVIEW'],
 mask:['Hassas bilgileri maskele','Mask common identifiers'],
 warning:['E-posta, uzun sayı dizileri ve bazı anahtarlar maskelenir. Adlar ve başka özel bilgiler kalabilir. Paylaşmadan önce incele.','Masks email, long numbers and some keys. Names and other sensitive data may remain. Review before sharing.'],
 prepare:['Markdown hazırla','Prepare Markdown'],files:['Aktarım dosyaları','Transfer files'],back:['Seçime dön','Back to selection'],
 download:['Dosyayı indir','Download file'],send:['ChatGPT’ye ekle','Attach to ChatGPT'],
 save:['Kaldığım dosyayı bu cihazda hatırla','Remember this file position on this device'],
 scope:['Bağımsız araç • Yalnızca etkin dalın metnini işler. Sohbet listesini geri yüklemez.','Independent tool • Active conversation text only. Does not restore chat history.'],
 forget:['İlerlemeyi sil','Clear progress']
};
const topics=[['Yazılım','Araştırma','Tasarım','Yazı ve dil','İş ve finans','Diğer'],['Software','Research','Design','Writing','Business','Other']];
let rows=[],selected=new Set(),matches=[],page=0,focusRow=0,parts=[],pos=0,key='',skipped=0,worker;
const clean=s=>$('redact').checked?mask(s):s;
const filename=()=>'chatbridge-'+String(pos+1).padStart(4,'0')+'.md';
function language(){
 document.documentElement.lang=tr?'tr':'en';
 for(const [id,v] of Object.entries(labels))$(id).textContent=t(...v);
 $('lang').textContent=tr?'EN':'TR';
 $('search').placeholder=t('Başlıkta ve metinde ara','Search titles and text');
 const old=$('topic').selectedIndex;
 $('topic').replaceChildren(...[t('Tüm konular','All topics'),...topics[tr?0:1]].map(n=>new Option(n)));
 $('topic').selectedIndex=Math.max(0,old);
 if(rows.length)render();
 if(parts.length)showFile();
}
function screen(name){
 for(const id of ['start','library','transfer'])$(id).hidden=name!==id;
 window.scrollTo(0,0);
}
function load(files){
 if(!files.length||worker)return;
 $('loading').hidden=false;$('open').disabled=true;
 $('status').textContent=t('Arşiv okunuyor…','Reading archive…');
 worker=new Worker('reader.js');
 worker.onerror=()=>finish({error:'format'});
 worker.onmessage=e=>{
   if(e.data.done)$('status').textContent=e.data.done+t(' sohbet okundu',' chats processed');
   else finish(e.data);
 };
 worker.postMessage(files);
}
function finish(data){
 worker?.terminate();worker=null;$('open').disabled=false;$('loading').hidden=true;
 $('status').textContent='';
 if(data.error){
   $('status').textContent=data.error==='limit'?t('Sınır aşıldı. Her ZIP en fazla 512 MB, toplam JSON 200 MB. JSON parçalarını ayrı açabilirsin.','Limit exceeded. Each ZIP may be up to 512 MB, JSON up to 200 MB total. Open JSON parts separately.'):t('Okunabilir sohbet bulunamadı. Orijinal ZIP veya conversations JSON dosyalarını seç.','No readable chats. Select your original ZIP or conversation JSON files.');
   return;
 }
 rows=data.rows;skipped=data.skipped;filter();screen('library');
}
function filter(){
 const q=$('search').value.trim().toLocaleLowerCase(tr?'tr':'en'),topic=$('topic').selectedIndex-1;
 matches=[];
 rows.forEach((r,i)=>{
   if((topic<0||topic===r.topic)&&(!q||(r.title+'\n'+r.body).toLocaleLowerCase(tr?'tr':'en').includes(q)))matches.push(i);
 });
 page=0;focusRow=matches[0];render();
}
function stats(){
 const count=matches.reduce((n,i)=>n+Number(selected.has(i)),0);
 $('summary').textContent=matches.length+t(' sonuç · ',' results · ')+selected.size+t(' seçili',' selected');
 $('all').checked=count>0&&count===matches.length;
 $('all').indeterminate=count>0&&count<matches.length;
 $('all').disabled=!matches.length;
 $('prepare').disabled=!selected.size;
 $('note').textContent=skipped+t(' yinelenen veya metinsiz kayıt atlandı. Konular tahminidir. Filtre dışında seçili sohbetler de dahil edilir.',' duplicate or empty entries skipped. Topics are estimates. Selected chats outside the filter are included.');
}
function render(){
 const list=$('list');list.replaceChildren();
 for(const i of matches.slice(page*25,page*25+25)){
   const r=rows[i],div=document.createElement('div'),cb=document.createElement('input'),btn=document.createElement('button'),meta=document.createElement('span');
   div.className='item'+(i===focusRow?' selected':'');
   cb.type='checkbox';cb.checked=selected.has(i);cb.setAttribute('aria-label',clean(r.title));
   cb.onchange=()=>{cb.checked?selected.add(i):selected.delete(i);stats()};
   meta.textContent=topics[tr?0:1][r.topic]+'   ·   '+r.date;
   btn.textContent=clean(r.title);btn.append(meta);
   btn.onclick=()=>{focusRow=i;render()};
   div.append(cb,btn);list.append(div);
 }
 const row=rows[focusRow];
 $('name').textContent=row?clean(row.title):t('Eşleşme yok','No results');
 $('body').textContent=row?clean(row.body):'';$('body').scrollTop=0;
 $('prev').disabled=!page;$('next').disabled=(page+1)*25>=matches.length;
 $('page').textContent=(page+1)+' / '+Math.max(1,Math.ceil(matches.length/25));stats();
}
function remember(){
 if($('remember').checked)localStorage.setItem(key,String(pos));
 else localStorage.removeItem(key);
}
function showFile(){
 $('current').textContent=filename();
 $('total').textContent=(pos+1)+' / '+parts.length;
 $('bar').max=parts.length;$('bar').value=pos+1;
 $('sample').textContent=parts[pos];$('sample').scrollTop=0;
 $('before').disabled=!pos;$('after').disabled=pos+1===parts.length;
 $('result').textContent='';$('send').disabled=!target;
 $('target').textContent=target?t('Hedef, uzantıyı açtığın ChatGPT sekmesi. Ekleme dosyayı iletebilir. Göndermeden önce yüklemeyi kontrol et.','Target is the ChatGPT tab where you opened the extension. Attaching may upload the file. Verify it before sending.'):t('İndirip elle ekle veya ChatGPT sekmesinden uzantıyı aç.','Download and attach manually or reopen from a ChatGPT tab.');
 remember();
}
$('prepare').onclick=async()=>{
 const next=chunks(rows.filter((_,i)=>selected.has(i)),$('redact').checked);
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(next.join('')));
 parts=next;key='step:'+Array.from(new Uint8Array(hash)).join('.');
 $('remember').checked=localStorage.getItem(key)!==null;
 pos=Math.min(Number(localStorage.getItem(key))||0,parts.length-1);
 showFile();screen('transfer');
};
$('remember').onchange=remember;
$('forget').onclick=()=>{
 Object.keys(localStorage).filter(k=>k.startsWith('step:')).forEach(k=>localStorage.removeItem(k));
 $('remember').checked=false;$('forget').textContent=t('Silindi','Cleared');
};
$('download').onclick=()=>{
 const a=document.createElement('a');
 a.download=filename();a.href=URL.createObjectURL(new Blob([parts[pos]],{type:'text/markdown'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('send').onclick=async()=>{
 const error=t('Ek doğrulanamadı. Hedefi kontrol et. Gerekirse dosyayı indirip elle ekle.','Attachment unconfirmed. Check the target. Download and attach manually if necessary.');
 const button=$('send'),index=pos,ref=parts;
 button.disabled=true;
 try{
   const tab=await chrome.tabs.get(target);
   if(!tab.url?.startsWith('https://chatgpt.com/'))throw Error();
   if(!confirm(t('Hedef sekme: ','Target tab: ')+tab.title+'\n'+filename()+'\n'+t('Hesabı kontrol ettin mi? Dosya ChatGPT’ye aktarılabilir.','Verified the account? This may upload the file to ChatGPT.')))return;
   const [out]=await chrome.scripting.executeScript({target:{tabId:target},func:attach,args:[filename(),parts[index],tab.url]});
   if(parts===ref&&pos===index)$('result').textContent=out.result?t('Dosya adı görünüyor. Hedef sekmede yükleme durumunu kontrol et.','Filename detected. Verify upload in the target tab.'):error;
 }catch{$('result').textContent=error}finally{button.disabled=false}
};
$('open').onclick=()=>$('file').click();
$('file').onchange=e=>{load([...e.target.files]);e.target.value=''};
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')};
$('drop').ondragleave=()=>$('drop').classList.remove('over');
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');load([...e.dataTransfer.files])};
$('reset').onclick=()=>location.reload();
$('prev').onclick=()=>{page--;focusRow=matches[page*25];render();$('list').scrollTop=0};
$('next').onclick=()=>{page++;focusRow=matches[page*25];render();$('list').scrollTop=0};
$('before').onclick=()=>{pos--;showFile()};
$('after').onclick=()=>{pos++;showFile()};
$('back').onclick=()=>{parts=[];$('sample').textContent='';screen('library')};
$('search').oninput=filter;$('topic').onchange=filter;
$('all').onchange=()=>{for(const i of matches)$('all').checked?selected.add(i):selected.delete(i);render()};
$('redact').onchange=render;
$('lang').onclick=()=>{tr=!tr;localStorage.lang=tr?'tr':'en';language()};
$('theme').onclick=()=>{localStorage.theme=document.documentElement.classList.toggle('dark')?'dark':'light'};
document.documentElement.classList.toggle('dark',localStorage.theme==='dark');
language();
