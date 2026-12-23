const pw=require('playwright-core'),fs=require('node:fs');
(async()=>{
 const b=await pw.chromium.launch({executablePath:process.env.CHROME});
 try{
 const p=await b.newPage();
 for(const size of [16,32,48,128]){
  await p.setViewportSize({width:size,height:size});
  await p.setContent('<style>body{margin:0}</style>'+fs.readFileSync('docs/mark.svg','utf8'));
  await p.screenshot({omitBackground:true,path:'extension/icon'+size+'.png'});
 }
 }finally{await b.close()}
})();
