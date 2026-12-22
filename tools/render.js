// node tools/render.js <lesson> <out.mp4>  (needs python3 tools/serve.py running in the repo; film lessons: <lesson>-film)
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
(async()=>{const [id,out]=process.argv.slice(2);const FPS=25;
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
 p.on('pageerror',e=>console.error('pageerror',e.message));
 await p.goto(`http://localhost:8765/${id}.html?rec`);await p.waitForTimeout(800);
 await p.addStyleTag({content:'.stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:9999;aspect-ratio:auto!important}body{overflow:hidden}'});
 const total=await p.evaluate(()=>window.__R.init());console.log(id,'seconds',total.toFixed(1));await p.evaluate(()=>window.FILM&&FILM.ready());
 const vtmp=`/tmp/${id}_v.mp4`;
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','24','-pix_fmt','yuv420p',vtmp]);
 let n=0;for(;;){const r=await p.evaluate(async dt=>{const r=window.__R.step(dt);if(window.FILM)await FILM.sync();return r},1/FPS);const jpg=await p.screenshot({type:'jpeg',quality:88});if(!ff.stdin.write(jpg))await new Promise(r=>ff.stdin.once('drain',r));n++;if(r==='end'||n>FPS*600)break;if(n%500===0)console.log(id,n)}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));
 const b64=await p.evaluate(()=>window.__R.audio());const pcm=Buffer.from(b64,'base64');
 const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(44100*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
 fs.writeFileSync(`/tmp/${id}.wav`,Buffer.concat([h,pcm]));await b.close();
 await new Promise(r=>spawn('ffmpeg',['-y','-loglevel','error','-i',vtmp,'-i',`/tmp/${id}.wav`,'-c:v','copy','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',out],{stdio:'inherit'}).on('close',r));
 console.log(id,'done frames',n);
})();
