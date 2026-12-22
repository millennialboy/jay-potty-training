/* Film lessons: real footage behind the same player, questions, captions and voice as the cartoons.
   A film lesson page loads its cartoon lesson first, then a <id>-film.js that calls FILM.lesson().
   Clips are short silent MP4s in film/<id>/ with a JPG of the same name (first frame), used for the
   thumbnails, while a clip loads, and if a phone refuses to play it. */
(()=>{
const NS='http://www.w3.org/2000/svg';
let layer=null,pool={},seeks=[];
const stage=()=>document.getElementById('stage');
function video(dir,name){
 if(pool[name])return pool[name];
 if(!layer){layer=document.createElement('div');layer.className='film';stage().prepend(layer)}
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.disableRemotePlayback=true;
 v.preload='none';v.poster=dir+name+'.jpg';v.src=dir+name+'.mp4';v.style.opacity=0;layer.append(v);return pool[name]=v}

/* A film scene. shots = [{v:clip name, at: second in the scene, from: second in the clip, fade}].
   Returns draw(); st.shake jitters the picture (a buzz). In thumbnails the JPG stands in for the clip. */
function shots(K,root,b,dir,list){
 const live=root.id==='root',st={k:0,shake:0};
 list.forEach((s,k)=>{if(k)b.set(st,{k},s.at)});
 if(!live){const im=document.createElementNS(NS,'image');im.setAttribute('width',1600);im.setAttribute('height',900);im.setAttribute('preserveAspectRatio','xMidYMid slice');root.prepend(im);
  let was='';return{st,draw(){const h=dir+list[st.k].v+'.jpg';if(h!==was)im.setAttribute('href',was=h)}}}
 return{st,draw(t){
  const T=K.sceneT,k=st.k,s=list[k],prev=k?list[k-1]:null,fade=s.fade==null?.3:s.fade;
  const o=prev&&fade&&prev.v!==s.v?K.clamp((T-s.at)/fade):1;
  const j=st.shake&&!K.RM?`translate(${Math.sin(t*190)*.22*st.shake}%,${Math.cos(t*170)*.16*st.shake}%) scale(1.01)`:'';
  for(const n in pool){const v=pool[n],cur=n===s.v,out=prev&&n===prev.v&&o<1;
   v.style.opacity=cur?o:out?1:0;v.style.zIndex=cur?2:out?1:0;v.style.transform=cur?j:'';
   if(!cur&&!out){if(!v.paused)v.pause();continue}
   const q=cur?s:prev,want=Math.max(0,T-(q.at||0))+(q.from||0);
   if(K.REC){const d=v.duration||99,w=Math.min(want,d-.05);if(Math.abs(v.currentTime-w)>.001){seeks.push(new Promise(r=>v.addEventListener('seeked',r,{once:true})));v.currentTime=w}continue}
   const end=v.duration&&want>=v.duration-.05;
   if(!K.playing||end){if(!v.paused)v.pause();if(v.readyState&&Math.abs(v.currentTime-Math.min(want,(v.duration||99)-.05))>.2&&!v.seeking)v.currentTime=Math.min(want,(v.duration||99)-.05);continue}
   if(v.readyState&&Math.abs(v.currentTime-want)>.35&&!v.seeking)v.currentTime=want;
   if(v.paused)v.play().catch(()=>{})}
 }}}

/* parts drawn over the film */
const label=(K,root,x,y,text,o={})=>{const w=o.w||text.length*24+110;const g=K.addG(root,`<rect x="${-w/2}" y="-46" width="${w}" height="92" rx="24" fill="#fff"/>${o.tick?`<g transform="translate(${-w/2+48} 0)">${K.check(24)}</g>`:''}${K.tx(o.tick?26:0,13,38,text,'#11313a',700)}`);const S={s:0};return{S,draw(){K.setT(g,`translate(${x} ${y}) scale(${S.s})`)}}};
/* a scene of the cartoon lesson, playing in a framed picture over the film (private steps) */
function cartoon(K,root,b,scene,x,y,w){
 const h=w*9/16;K.addG(root,`<rect x="${x-10}" y="${y-10}" width="${w+20}" height="${h+20}" rx="30" fill="#fff"/>`);
 const sv=document.createElementNS(NS,'svg');for(const [k,v] of Object.entries({x,y,width:w,height:h,viewBox:'0 0 1600 900',preserveAspectRatio:'xMidYMid slice'}))sv.setAttribute(k,v);
 const g=document.createElementNS(NS,'g');sv.append(g);root.append(sv);return scene.build(g,b)}

/* Rollie in a warm circle, so the white roll shows up over real film */
function rollie(K,root,x,y){K.addG(root,`<circle cx="${x}" cy="${y}" r="118" fill="#ffd98a" stroke="#fff" stroke-width="10"/>`);return K.rollie(root,{x,y:y+8,s:.8,hold:0,len:14})}
/* Opening: title card over the first shots, Rollie talking in a corner. */
function intro(K,dir,o){return{key:'',label:'Intro',build(root,b){
 const at=[];let F;const R0=[];
 const list=o.shots;b.c=.9;o.lines.forEach(id=>at.push(b.say(id)));
 F=shots(K,root,b,dir,list.map(s=>({...s,at:s.line==null?0:at[s.line]+(s.plus||0)})));
 const w=o.tw||620;const T=K.addG(root,`<rect x="50" y="60" width="${w}" height="160" rx="28" fill="#fff" opacity=".93"/>${K.tx(84,134,Math.min(60,Math.floor((w-68)*1.75/o.title.length)),o.title,'#11313a',800,'start')}${K.tx(86,188,32,o.sub,'#2a6b6f',600,'start')}`);
 const TT={o:0};b.to(TT,{o:1},.6,.2,'out').to(TT,{o:0},.5,at[1]-.4);
 const R=rollie(K,root,1430,250);b.to(R,{hop:.5},.2,at[2]||at[1]).to(R,{hop:0},.2,(at[2]||at[1])+.6);
 return t=>{F.draw(t);K.op(T,TT.o);R.draw(t)}}}}
/* Ending: a picture of every step from the film, each named and read out. */
function recap(K,dir,o){return{key:'You did it!',label:'Done',build(root,b){
 const F=shots(K,root,b,dir,[{v:o.bg,at:0}]);
 const n=o.items.length,per=n>4?Math.ceil(n/2):n,W=n>6?262:350,H=W*9/16,gap=n>6?30:26,P=[];
 K.addG(root,'<rect width="1600" height="900" fill="#0d2026" opacity=".5"/>');
 o.items.forEach(([v,w,over],k)=>{const g=K.addG(root,`<rect x="${-W/2-8}" y="${-H/2-8}" width="${W+16}" height="${H+76}" rx="20" fill="#fff"/><image href="${dir+v}.jpg" x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>${over||''}${K.tx(0,H/2+44,Math.min(32,Math.floor(W*1.7/w.length)),w,'#11313a',700)}`);P.push({g,s:0,hi:0})});
 const R=rollie(K,root,1430,250),C=K.confetti(root);
 const a=b.say(o.intro,.4);b.fx('cheer',a).set(C.st,{cf:a},a).to(R,{hop:1},.2,a).to(R,{hop:0},.2,a+1);
 o.ids.forEach((id,k)=>{const at=b.c;b.to(P[k],{s:1,hi:1},.35,at,'back').to(P[k],{hi:0},.3,at+K.dur(id)+.1);b.say(id,at,.25)});
 o.outro.forEach(id=>{const e=b.say(id,b.c+.3);b.fx('sparkle',e+K.dur(id)-.5).set(C.st,{cf:e+K.dur(id)-.5},e+K.dur(id)-.5).wait(1.2)});
 return t=>{F.draw(t);R.draw(t);P.forEach((p,k)=>{const row=k<per?0:1,col=row?k-per:k;K.setT(p.g,`translate(${(n>6?640:660)+(col-(per-1)/2)*(W+gap)} ${n>per?(row?590:250):400}) scale(${p.s*(1+.05*p.hi)})`)});C.draw()}}}}

window.FILM={shots,label,cartoon,intro,recap,
 /* build = (K, cartoonScenes, dir) => scenes. Questions, order game and voice come from the cartoon lesson. */
 lesson(build,o={}){const base=window.LESSON,dir=`film/${base.id}/`;
  window.LESSON={...base,snapAt:o.snapAt||{},film:1,scenes:K=>{const sc=build(K,base.scenes(K),dir);
   return sc},
   onReady(K){if(base.onReady)base.onReady(K)}}},
 clips(dir,names){for(const n of names)video(dir,n);
  const load=()=>{for(const n of names){const v=pool[n];if(v.preload!=='auto'){v.preload='auto';v.load()}}};
  if(/[?&]rec\b/.test(location.search))load();else document.addEventListener('click',e=>{if(e.target.closest('.stage,.ctl,.steps'))load()},{capture:true})},
 ready:()=>Promise.all(Object.values(pool).map(v=>v.readyState>=4?0:new Promise(r=>v.addEventListener('canplaythrough',r,{once:true})))),
 async sync(){const s=seeks;seeks=[];await Promise.all(s)}};
})();
