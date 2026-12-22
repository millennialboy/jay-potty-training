// plays a film lesson for real (sound clock, quiz, pause, name): node live.js <page> <seconds of play> 
const {chromium,devices}=require('playwright');
(async()=>{const [id,phone]=process.argv.slice(2);const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext(phone?{...devices['iPhone 13'],defaultBrowserType:undefined}:{viewport:{width:1100,height:900}});const p=await c.newPage();
 const err=[];p.on('pageerror',e=>err.push(e.message));p.on('response',r=>r.status()>=400&&err.push(r.status()+' '+r.url()));
 await p.goto(`http://localhost:8765/${id}.html`);await p.waitForTimeout(600);await p.screenshot({path:`/home/user/film/shots/${id}-page${phone?'-m':''}.jpg`,type:'jpeg',quality:70,fullPage:!phone});
 await p.fill('#meName','Mia').catch(()=>{});await p.keyboard.press('Tab');
 await p.click('#start');await p.waitForTimeout(3500);
 const st=()=>p.evaluate(()=>({cap:document.getElementById('cap').textContent,v:[...document.querySelectorAll('.film video')].filter(v=>+v.style.opacity>0).map(v=>v.src.split('/').pop()+' '+v.currentTime.toFixed(2)+(v.paused?' paused':' playing')+' rs'+v.readyState),yt:!!document.querySelector('.yt'),stars:document.getElementById('starN').textContent}));
 console.log('playing',JSON.stringify(await st()));
 await p.click('#play');await p.waitForTimeout(500);const a=await st();await p.waitForTimeout(800);console.log('paused holds',JSON.stringify(a.v)===JSON.stringify((await st()).v),JSON.stringify(a.v));
 await p.click('#play');if(!phone){await p.click('#steps button:nth-child(2)');}else await p.click('#next');
 const t0=Date.now();while(Date.now()-t0<(+process.argv[4]||30)*1000){if((await st()).yt)break;await p.waitForTimeout(300)}
 console.log('question after s',(Date.now()-t0)/1000,JSON.stringify(await st()));await p.waitForTimeout(600);await p.screenshot({path:`/home/user/film/shots/${id}-quiz${phone?'-m':''}.jpg`,type:'jpeg',quality:75});
 const n=await p.locator('.yt-o').count();for(let i=0;i<n;i++){await p.locator('.yt-o').nth(i).click({timeout:1500}).catch(()=>{});await p.waitForTimeout(400);if(await p.locator('.yt-o.right').count())break}
 await p.waitForTimeout(6000);console.log('after answer',JSON.stringify(await st()));
 console.log('errors',err);await b.close()})();
