function mask(s){
 return s.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'[email]')
 .replace(/\b(?:sk-|ghp_|github_pat_)[\w-]{12,}/g,'[token]')
 .replace(/(?<!\d)(?:\+?\d[\s().-]*){9,14}\d(?!\d)/g,'[number]');
}
function chunks(rows,hide,limit=1000000){
 const enc=new TextEncoder(),dec=new TextDecoder(),files=[];
 let parts=[],size=0;
 function flush(){
   if(parts.length)files.push(parts.join(''));
   parts=[];size=0;
 }
 for(const r of rows){
   const text='# '+r.title+'\n'+r.date+'\n\n'+r.body+'\n\n---\n\n';
   const bytes=enc.encode(hide?mask(text):text);
   if(size+bytes.length>limit)flush();
   let i=0;
   while(bytes.length-i>limit){
     let end=i+limit;
     while((bytes[end]&192)===128)end--;
     for(let j=end-1;j>i+limit/2;j--)if(bytes[j]===10){end=j+1;break}
     files.push(dec.decode(bytes.subarray(i,end)));i=end;
   }
   parts.push(dec.decode(bytes.subarray(i)));size+=bytes.length-i;
 }
 flush();return files;
}
async function attach(name,text,expectedUrl){
 if(location.origin!=='https://chatgpt.com'||location.href!==expectedUrl)return false;
 const visible=n=>n.getClientRects().length&&!n.closest('[aria-hidden=true]');
 const candidates=[...document.querySelectorAll('main [contenteditable=true], main textarea, [contenteditable=true][role=textbox], textarea[placeholder]')].filter(visible);
 const editor=[...document.querySelectorAll('#prompt-textarea, [contenteditable=true].ProseMirror')].find(visible)
   ||(candidates.length===1?candidates[0]:null);
 if(!editor?.getClientRects().length)return false;
 const area=editor.closest('form')||editor.closest('main')||editor.parentElement;
 if(area.innerText.includes(name))return false;
 const dt=new DataTransfer();
 dt.items.add(new File([text],name,{type:'text/markdown'}));
 const input=[...document.querySelectorAll('input[type=file]')].find(n=>!n.disabled&&!n.webkitdirectory&&(area.contains(n)||['upload-files','upload-documents'].includes(n.id))&&(!n.accept||/\.md\b|text\/markdown|\*\/\*/.test(n.accept)));
 if(input){
   input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));
 }else{
   editor.focus();editor.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));
 }
 for(let i=0;i<12;i++){
   await new Promise(r=>setTimeout(r,300));
   if(area.innerText.includes(name)||[...area.querySelectorAll('[title],[aria-label]')].some(el=>(el.title||'').includes(name)||(el.getAttribute('aria-label')||'').includes(name)))return true;
 }
 return false;
}
