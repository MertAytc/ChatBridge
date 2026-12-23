importScripts('zip.js');
const match=/(^|\/)conversations(?:[. _-]?\d+)?\.json$/i;
const topics=[
 /python|react\b|github|typescript|javascript|docker|coding|yazılım|programlama|flutter|\bsql\b/i,
 /research|paper\b|araştırma|makale|literatür|thesis|\btez\b|academic|dataset/i,
 /tasarım|logo|görsel|image|design|illustrat|video|animasyon/i,
 /translate|çeviri|çevir|english|ingilizce|writing|yazı|grammar/i,
 /business|bütçe|finance|marketing|satış|yatırım|iş planı|pazarlama/i
];
function extract(chat){
 const m=chat.mapping;
 if(!m||typeof m!=='object')throw Error('format');
 let id=chat.current_node;
 const path=[],seen=new Set();
 if(!Object.hasOwn(m,id)){
   const ends=Object.keys(m).filter(k=>!m[k].children?.length);
   id=ends.sort((a,b)=>(m[b].message?.create_time||0)-(m[a].message?.create_time||0))[0];
 }
 while(id&&Object.hasOwn(m,id)&&!seen.has(id)){
   seen.add(id);
   const node=m[id],msg=node.message,role=msg?.author?.role;
   if(['user','assistant'].includes(role)&&!msg.metadata?.is_visually_hidden_from_conversation){
     const c=msg.content||{};
     const text=(Array.isArray(c.parts)?c.parts:[c.text]).map(p=>typeof p==='string'?p:typeof p?.text==='string'?p.text:'').join('\n').trim();
     if(text)path.push((role==='user'?'### User\n':'### ChatGPT\n')+text);
   }
   id=node.parent;
 }
 if(!path.length)return null;
 const title=String(chat.title||'—'),body=path.reverse().join('\n\n');
 let topic=topics.findIndex(r=>r.test(title));
 if(topic<0)topic=topics.findIndex(r=>r.test(body.slice(0,2000)));
 const date=new Date(Number(chat.create_time)*1000);
 return {title,body,topic:topic<0?5:topic,date:chat.create_time&&isFinite(date)?date.toISOString().slice(0,10):''};
}
onmessage=async({data:files})=>{
 try{
   const decoder=new TextDecoder('utf-8',{fatal:true});
   let total=0,skipped=0,done=0;
   const unique=new Map();
   function budget(n){
     total+=n;
     if(total>200000000)throw Error('limit');
   }
   function parse(buf){
     const chats=JSON.parse(decoder.decode(buf));
     if(!Array.isArray(chats))throw Error('format');
     for(const chat of chats){
       const row=extract(chat);
       if(row){
         const key=chat.conversation_id||chat.id||Symbol();
         const stamp=Number(chat.update_time||0);
         if(unique.has(key))skipped++;
         if(!unique.has(key)||unique.get(key).stamp<stamp)unique.set(key,{row,stamp});
       }else skipped++;
       if(++done%25===0)postMessage({done});
     }
   }
   for(const f of files){
     if(f.size>512000000)throw Error('limit');
     if(/\.zip$/i.test(f.name)){
       const parts=Zip.unzipSync(new Uint8Array(await f.arrayBuffer()),{filter:e=>{
         if(!match.test(e.name))return false;
         budget(Math.max(e.originalSize,e.size));return true;
       }});
       if(!Object.keys(parts).length)throw Error('format');
       for(const part of Object.values(parts))parse(part);
     }else{
       budget(f.size);parse(await f.arrayBuffer());
     }
   }
   if(!unique.size)throw Error('format');
   postMessage({rows:[...unique.values()].map(x=>x.row).sort((a,b)=>b.date.localeCompare(a.date)),skipped});
 }catch(e){postMessage({error:e.message==='limit'?'limit':'format'})}
};
