// contact sheet of every scene of a film lesson, using record mode: node shoot.js <page id> <step seconds>
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [id,every]=process.argv.slice(2);const dir='/home/user/film/shots/'+id;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:640,height:360}});
 p.on('pageerror',e=>console.error('pageerror',e.message));p.on('console',m=>m.type()==='error'&&console.error(m.text()));
 await p.goto(`http://localhost:8765/${id}.html?rec`);
 await p.addStyleTag({content:'.stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:9999;aspect-ratio:auto!important}body{overflow:hidden}'});
 console.log('canplay h264',await p.evaluate(()=>document.createElement('video').canPlayType('video/mp4; codecs="avc1.64001f"')));
 const total=await p.evaluate(()=>window.__R.init());await p.evaluate(()=>window.FILM&&FILM.ready());console.log('seconds',total);
 let n=0,t=0,k=0;for(;;){const r=await p.evaluate(()=>window.__R.step(.1));t+=.1;k++;
  if(k%Math.round(every*10)===0){await p.evaluate(async()=>{window.__R.step(0);await FILM.sync()});await p.screenshot({path:`${dir}/${String(n++).padStart(3,'0')}.jpg`,type:'jpeg',quality:80})}
  if(r==='end'||t>400)break}
 console.log('frames',n);await b.close()})();
