/* Jay & Rollie cartoon engine, shared by the lessons in the series.
   A lesson page sets window.LESSON = {scenes:K=>[...], chart:[...], onReady:K=>{}} and loads
   music.js, its own audio file (window.CLIPS) and this file. */
(function(){
const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
const CL=Object.assign(window.CLIPS||{},window.QCLIPS||{});
// the child's own name (Make it yours): typed name for words, recorded name for Rollie's voice
let nameBufs=null;const PZ=window.PERSONAL;const kidName=()=>PZ&&!REC?PZ.name():'';
// Another language (zh/ pages set window.I18N = {jay, t: cartoon words, ui: page words}); English pages have none.
const I18=window.I18N||null;const T=s=>(I18&&I18.ui&&I18.ui[s])||s;const F=(s,o)=>T(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]);
const TT=s=>{if(!I18||!s)return s;const k=s.replace(/\s+/g,' ').trim();if(I18.t[k]!=null)return I18.t[k];for(const [re,to] of (I18.re||[])){const m=k.match(new RegExp(re));if(m)return k.replace(new RegExp(re),to)}return s};
const JAYRE=I18&&I18.jay?new RegExp(I18.jay,'g'):/\bJay\b/g;
const withName=t=>{const n=kidName();return n&&t?t.replace(JAYRE,n):t};
// words drawn in the cartoon: put into the page's language (English pages: no change)
function trTree(root){if(!I18)return;root.querySelectorAll('text,tspan').forEach(t=>{if(!t.children.length&&/[A-Za-z]/.test(t.textContent)){const v=TT(t.textContent);if(v!==t.textContent){t.textContent=v;if(I18.font)t.setAttribute('font-family',I18.font)}}})}
// the child's name: Rollie's clips {s,m,x,f} (said for that spot in a line) or {all} = a parent recording
const nb=k=>nameBufs&&(nameBufs[k]||nameBufs.all);
const named=id=>!!(nameBufs&&CL[id]&&CL[id].n&&CL[id].n.every(p=>!p.startsWith('NAME')||nb(p.slice(5))));
// what actually plays for a list of clip ids: [buffer, start offset from the previous one's end]
function plan(list){const out=[];let prev=null;
 for(const id of list.flatMap(id=>named(id)?CL[id].n:[id])){const isN=id.startsWith('NAME');const b=isN?nb(id.slice(5)):bufs[id];if(!b)continue;
  const join=prev!==null&&(isN||prev);  // a join inside one line, next to the name
  out.push([b,prev===null?0:join?(nameBufs&&nameBufs.all?.1:-.004):.35]);prev=isN}
 return out}
const dur=id=>!CL[id]?1:named(id)?plan([id]).reduce((a,[b,g])=>a+b.duration+g,0):CL[id].d;
const capOf=id=>CL[id]?withName(CL[id].c):'';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const E={lin:p=>p,io:p=>p<.5?2*p*p:1-(((-2*p+2)**2)/2),out:p=>1-((1-p)**3),in:p=>p*p*p,back:p=>{const c=1.70158;return 1+(c+1)*((p-1)**3)+c*((p-1)**2)}};
const REC=/[?&]rec\b/.test(location.search);
const RM=!REC&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let talkAmp=0,speaker='R',playing=false,sceneT=0,renderT=0;

/* ---------- timeline ---------- */
function TL(){return{tw:[],calls:[],end:0,sorted:false}}
function tstep(tl,t,silent){
 if(!tl.sorted){tl.tw.sort((a,b)=>a.t0-b.t0);tl.calls.sort((a,b)=>a.t-b.t);tl.sorted=true}
 for(const w of tl.tw){if(t<w.t0)break;if(typeof w.to!=='number'){w.o[w.k]=w.to;continue}if(w.from===undefined)w.from=w.o[w.k];const p=w.d?clamp((t-w.t0)/w.d):1;w.o[w.k]=w.from+(w.to-w.from)*E[w.e](p)}
 for(const c of tl.calls){if(c.t>t)break;if(!c.done){c.done=true;c.f(silent)}}
}
function B(tl){const b={c:.4,
 to(o,p,d=.6,at=b.c,e='io'){for(const k in p)tl.tw.push({o,k,to:p[k],t0:at,d,e});tl.end=Math.max(tl.end,at+d);return b},
 set(o,p,at=b.c){return b.to(o,p,0,at)},
 call(f,at=b.c){tl.calls.push({t:at,f});tl.end=Math.max(tl.end,at);return b},
 say(id,at=b.c,gap=.75){b.call(s=>{if(!s){caption(capOf(id));speaker=(CL[id]&&CL[id].v)||'R';voice(id)}},at);b.c=at+dur(id)+gap;tl.end=Math.max(tl.end,b.c);return at},
 fx(n,at=b.c){return b.call(s=>{if(!s)sfx(n)},at)},
 wait(s){b.c+=s;tl.end=Math.max(tl.end,b.c);return b}};return b}

/* ---------- shared drawings ---------- */
const PORC='#8fa6b3';
function bathBG(){
 let tiles='';for(let x=90;x<1600;x+=90)tiles+=`<line x1="${x}" y1="434" x2="${x}" y2="760"/>`;for(const y of [520,610,700])tiles+=`<line x1="0" y1="${y}" x2="1600" y2="${y}"/>`;
 let fl='';for(let x=-400;x<=2000;x+=140){const x2=800+(x-800)*1.304;fl+=`<line x1="${x}" y1="760" x2="${x2.toFixed(0)}" y2="900"/>`}
 const leaves=[[-30,-40,-30],[0,-58,0],[30,-42,30],[-14,-30,-60],[16,-28,55]].map(([x,y,r])=>`<ellipse cx="${210+x}" cy="${268+y}" rx="16" ry="38" transform="rotate(${r} ${210+x} ${268+y})" fill="#3fae7c"/>`).join('');
 return `<rect width="1600" height="900" fill="url(#gWall)"/>
<rect y="430" width="1600" height="330" fill="#a4dbd2"/><g stroke="#bfe8e1" stroke-width="4">${tiles}</g><rect y="418" width="1600" height="18" fill="#f6fcfb"/><rect y="432" width="1600" height="6" fill="rgba(0,60,60,.06)"/>
<rect y="760" width="1600" height="140" fill="url(#gFloor)"/><g stroke="rgba(120,80,40,.12)" stroke-width="3">${fl}<line x1="0" y1="808" x2="1600" y2="808"/><line x1="0" y1="862" x2="1600" y2="862"/></g><rect y="756" width="1600" height="8" fill="rgba(0,50,50,.12)"/>
<g transform="translate(1170 100)"><rect width="270" height="240" rx="16" fill="#fff"/><rect x="16" y="16" width="238" height="208" rx="8" fill="url(#gGlass)"/><path d="M135 16V224M16 120H254" stroke="#fff" stroke-width="10"/><path d="M40 60 L90 30 M50 90 L120 46" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/></g>
<path d="M1186 340 L1436 340 L1180 760 L820 760Z" fill="#fff" opacity=".12"/>
<rect x="120" y="330" width="250" height="14" rx="6" fill="#f6fcfb"/><rect x="120" y="342" width="250" height="6" fill="rgba(0,50,50,.08)"/>${leaves}<path d="M178 330 L242 330 L234 272 L186 272Z" fill="#ff8a65"/><rect x="182" y="270" width="56" height="10" rx="4" fill="#ff9d7d"/>
<rect x="290" y="272" width="36" height="58" rx="10" fill="#8ab4ff"/><rect x="300" y="258" width="16" height="16" rx="3" fill="#6b8fd6"/>
<rect x="1250" y="470" width="210" height="10" rx="5" fill="#aab6bf"/><path d="M1270 476 H1440 V650 Q1355 664 1270 650Z" fill="#ff8a65"/><path d="M1270 476 H1296 V654 Q1282 653 1270 650Z" fill="rgba(0,0,0,.08)"/><rect x="1270" y="604" width="170" height="14" fill="#fff" opacity=".55"/>`;
}
function closeBG(c1='#d8f2ed',c2='#bfe6df'){
 let t='';for(let x=0;x<=1600;x+=200)t+=`<line x1="${x}" y1="0" x2="${x}" y2="900"/>`;for(let y=0;y<=900;y+=200)t+=`<line x1="0" y1="${y}" x2="1600" y2="${y}"/>`;
 return `<rect width="1600" height="900" fill="${c1}"/><g stroke="${c2}" stroke-width="8">${t}</g><rect width="1600" height="900" fill="url(#gVig)"/>`;
}
function toiletSVG(){return `<ellipse cx="610" cy="766" rx="220" ry="16" fill="rgba(30,60,70,.18)"/>
<rect x="380" y="330" width="140" height="244" rx="22" fill="url(#gPorc)"/><rect x="386" y="340" width="24" height="226" rx="12" fill="rgba(60,90,110,.07)"/>
<rect class="t-btn" x="478" y="298" width="34" height="16" rx="6" fill="#c9d3da"/>
<rect x="366" y="308" width="168" height="32" rx="13" fill="#fff"/><rect x="366" y="330" width="168" height="10" rx="4" fill="rgba(60,90,110,.1)"/>
<path d="M486 588 L792 588 C790 664 738 696 686 706 L668 762 L548 762 L554 706 C506 686 486 646 486 588Z" fill="url(#gPorc)"/>
<path d="M486 588 C486 646 506 686 554 706 L548 762 L578 762 L584 702 C540 680 520 640 520 588Z" fill="rgba(60,90,110,.09)"/>
<path d="M560 730 Q610 740 660 730" stroke="rgba(60,90,110,.12)" stroke-width="4" fill="none"/>
<rect x="474" y="566" width="326" height="24" rx="12" fill="#fff"/><rect x="474" y="582" width="326" height="8" rx="4" fill="rgba(60,90,110,.12)"/><ellipse cx="745" cy="764" rx="80" ry="8" fill="rgba(30,60,70,.15)"/><path d="M690 730 L700 760 M800 730 L790 760" stroke="#e0913f" stroke-width="12" stroke-linecap="round"/><rect x="676" y="716" width="138" height="20" rx="8" fill="#ffb347"/><rect x="676" y="728" width="138" height="8" rx="4" fill="rgba(0,0,0,.1)"/>`}
function lidSVG(){return `<g class="t-lid"><rect x="-12" y="-286" width="24" height="286" rx="12" fill="#fff"/><rect x="-12" y="-286" width="8" height="286" rx="4" fill="rgba(60,90,110,.1)"/></g>`}
function padSVG(x,y,w,h,dirt=0,r=0){
 let m='';
 if(dirt>=2)m=`<path d="M${x+w*.2} ${y+h*.55} C${x+w*.35} ${y+h*.25} ${x+w*.7} ${y+h*.3} ${x+w*.82} ${y+h*.5} C${x+w*.6} ${y+h*.72} ${x+w*.35} ${y+h*.7} ${x+w*.2} ${y+h*.55}Z" fill="#8b5a2b" opacity=".5"/><ellipse cx="${x+w*.42}" cy="${y+h*.68}" rx="${w*.07}" ry="${h*.06}" fill="#8b5a2b" opacity=".4"/>`;
 else if(dirt===1)m=`<ellipse cx="${x+w*.56}" cy="${y+h*.52}" rx="${w*.07}" ry="${h*.06}" fill="#8b5a2b" opacity=".45"/>`;
 return `<g transform="rotate(${r} ${x+w/2} ${y+h/2})"><rect x="${x+7}" y="${y+7}" width="${w}" height="${h}" rx="6" fill="#e9eef1"/><rect x="${x+3.5}" y="${y+3.5}" width="${w}" height="${h}" rx="6" fill="#f4f7f9"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff"/><path d="M${x+w*.12} ${y+h*.2} H${x+w*.88} M${x+w*.12} ${y+h*.8} H${x+w*.88}" stroke="#eef2f5" stroke-width="${Math.max(2,h*.04)}" stroke-dasharray="2 ${w*.05}"/>${m}</g>`;
}
function handUp(){return `<path d="M-34 40 L-30 260 L30 260 L34 40Z" fill="var(--top)"/><path d="M14 40 L18 260 L30 260 L34 40Z" fill="rgba(0,0,30,.12)"/><rect x="-38" y="34" width="76" height="24" rx="9" fill="var(--top)"/><rect x="-38" y="34" width="76" height="24" rx="9" fill="rgba(0,0,30,.18)"/>
<path d="M-30 40 C-34 0 -30 -30 -24 -42 L24 -42 C30 -30 34 0 30 40Z" fill="var(--skin)"/>
${[-19,-6,7,20].map((x,k)=>`<rect x="${x-7}" y="${-70+(k===0||k===3?6:0)}" width="14" height="40" rx="7" fill="var(--skin)"/>`).join('')}
<path d="M-28 12 C-50 2 -54 -26 -42 -36 C-32 -30 -26 -14 -22 -2Z" fill="var(--skin)"/>
<path d="M12 -42 L24 -42 C30 -30 34 0 30 40 L18 40 C22 0 20 -30 12 -42Z" fill="rgba(120,50,20,.13)"/>`}
const handG=(x=0,y=0,r=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${handUp()}</g>`;
const tx=(x,y,s,t,f='#11313a',w=800,a='middle')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" text-anchor="${a}" fill="${f}" font-family="Lexend,system-ui,sans-serif">${t}</text>`;
const setT=(el,v)=>{if(el)el.setAttribute('transform',v)};
const op=(el,v)=>{if(el)el.setAttribute('opacity',clamp(v).toFixed(3))};
const blinkAt=(g,seed)=>{const p=(g+seed)%4.3;return p<.13?Math.abs(p-.065)/.065:1};
const addG=(root,html)=>{const g=document.createElementNS(NS,'g');g.innerHTML=html;root.appendChild(g);return g};
const chip=(w,fill='#ff7a45',W=200,fs=32)=>`<g><rect x="${-W/2}" y="-40" width="${W}" height="80" rx="22" fill="${fill}"/>${tx(0,13,fs,w,'#fff',700)}</g>`;
const check=(r=62,fill='#2563eb')=>`<circle r="${r}" fill="${fill}"/><path d="M${-r*.48} 0 L${-r*.13} ${r*.35} L${r*.55} ${-r*.35}" fill="none" stroke="#fff" stroke-width="${r*.24}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cross=(r=62)=>`<circle r="${r}" fill="#d64045"/><path d="M${-r*.38} ${-r*.38} L${r*.38} ${r*.38} M${r*.38} ${-r*.38} L${-r*.38} ${r*.38}" stroke="#fff" stroke-width="${r*.24}" stroke-linecap="round"/>`;

/* ---------- Jay rig ---------- */
function jay(parent,init){
 const g=document.createElementNS(NS,'g');parent.appendChild(g);
 const BL='#263a61',DN='#2f4572';
 const bunch=`<rect x="-16" y="-31" width="36" height="62" rx="15" fill="${DN}"/><path d="M-4 -26 V26 M8 -28 V28" stroke="${BL}" stroke-width="3"/><rect x="-24" y="-27" width="11" height="54" rx="5" fill="#fff"/><rect x="-24" y="-27" width="11" height="54" rx="5" fill="none" stroke="#cfd8de" stroke-width="2"/>`;
 const item=(init&&init.item)||'';
 g.innerHTML=`<g class="j-root">
 <g class="j-far" style="filter:brightness(.8)"> <g class="j-th">
  <path d="M-14 -27 C60 -31 120 -27 168 -21 C186 -17 188 17 168 23 C120 27 60 29 -14 29Z" fill="var(--skin)"/>
  <path d="M-14 14 C60 20 120 20 168 18 C180 16 186 10 186 2 C188 16 182 22 168 23 C120 27 60 29 -14 29Z" fill="rgba(120,50,20,.14)"/>
  <rect class="j-thc" x="0" y="-30" width="0" height="60" rx="12" fill="${DN}"/>
  <g class="j-tb">${bunch}</g>
  <g class="j-sh">
   <path d="M-8 -23 C50 -23 120 -17 172 -14 L172 14 C120 17 50 21 -8 23Z" fill="var(--skin)"/>
   <circle r="23" fill="var(--skin)"/>
   <path d="M20 10 C80 14 130 14 172 12 L172 14 C120 17 50 21 -8 23Z" fill="rgba(120,50,20,.12)"/>
   <rect x="146" y="-16" width="28" height="32" rx="7" fill="#fff"/>
   <rect class="j-shc" x="0" y="-25" width="0" height="50" rx="11" fill="${DN}"/>
   <g class="j-sb">${bunch}</g>
   <g class="j-shoe"><path d="M-24 -6 C-24 -26 6 -30 22 -20 L60 -8 C76 -3 78 14 64 19 L-24 19Z" fill="#e5484d"/><path d="M-24 4 L70 6 C76 10 74 16 64 19 L-24 19Z" fill="rgba(0,0,0,.12)"/><rect x="-26" y="13" width="94" height="11" rx="5.5" fill="#fff"/><path d="M2 -18 L12 -4 M14 -22 L24 -8" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>
  </g>
 </g>
 </g>
 <g class="j-near"> <g class="j-th">
  <path d="M-14 -27 C60 -31 120 -27 168 -21 C186 -17 188 17 168 23 C120 27 60 29 -14 29Z" fill="var(--skin)"/>
  <path d="M-14 14 C60 20 120 20 168 18 C180 16 186 10 186 2 C188 16 182 22 168 23 C120 27 60 29 -14 29Z" fill="rgba(120,50,20,.14)"/>
  <rect class="j-thc" x="0" y="-30" width="0" height="60" rx="12" fill="${DN}"/>
  <g class="j-tb">${bunch}</g>
  <g class="j-sh">
   <path d="M-8 -23 C50 -23 120 -17 172 -14 L172 14 C120 17 50 21 -8 23Z" fill="var(--skin)"/>
   <circle r="23" fill="var(--skin)"/>
   <path d="M20 10 C80 14 130 14 172 12 L172 14 C120 17 50 21 -8 23Z" fill="rgba(120,50,20,.12)"/>
   <rect x="146" y="-16" width="28" height="32" rx="7" fill="#fff"/>
   <rect class="j-shc" x="0" y="-25" width="0" height="50" rx="11" fill="${DN}"/>
   <g class="j-sb">${bunch}</g>
   <g class="j-shoe"><path d="M-24 -6 C-24 -26 6 -30 22 -20 L60 -8 C76 -3 78 14 64 19 L-24 19Z" fill="#e5484d"/><path d="M-24 4 L70 6 C76 10 74 16 64 19 L-24 19Z" fill="rgba(0,0,0,.12)"/><rect x="-26" y="13" width="94" height="11" rx="5.5" fill="#fff"/><path d="M2 -18 L12 -4 M14 -22 L24 -8" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>
  </g>
 </g>
 </g>
 <g class="j-torso">
  <path d="M-40 -190 C-80 -196 -88 -148 -60 -124 C-52 -148 -46 -170 -40 -190Z" fill="var(--top)"/><path d="M-40 -190 C-80 -196 -88 -148 -60 -124 C-52 -148 -46 -170 -40 -190Z" fill="rgba(0,0,30,.2)"/>
  <path d="M-66 22 C-84 -50 -78 -150 -42 -198 C-22 -218 34 -218 48 -198 C74 -150 76 -60 62 22 C20 32 -24 32 -66 22Z" fill="var(--top)"/>
  <path d="M-66 22 C-84 -50 -78 -150 -42 -198 C-52 -150 -58 -60 -42 26 C-52 26 -60 24 -66 22Z" fill="rgba(0,0,30,.15)"/>
  <path d="M-66 22 C-24 32 20 32 62 22 L62 6 C20 16 -24 16 -68 6Z" fill="rgba(0,0,30,.13)"/>
  <path d="M8 -72 L60 -72 C64 -42 64 -22 62 -8 L14 -8Z" fill="rgba(0,0,30,.1)"/>
  <path d="M32 -194 C34 -172 32 -152 36 -136" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="36" cy="-134" r="4" fill="#fff"/>
  <g class="j-head">
   <path d="M-8 4 L-4 30 L24 30 L22 4Z" fill="var(--skin)"/><path d="M-8 4 L-4 30 L6 30 L2 4Z" fill="rgba(120,50,20,.2)"/>
   <g transform="scale(.6) translate(-200 -292)">
   <circle cx="200" cy="175" r="122" fill="var(--skin)"/><path d="M78 175 C78 250 130 297 200 297 C150 290 100 250 96 175Z" fill="rgba(150,70,30,.14)"/>
   <circle cx="84" cy="190" r="22" fill="var(--skin)"/><path d="M80 178 C92 182 92 198 80 202" stroke="rgba(150,70,30,.14)" stroke-width="5" fill="none"/>
   <path d="M74 170 C66 90 130 40 205 44 C268 46 316 86 322 140 C300 120 270 112 250 120 C236 100 206 94 186 108 C166 100 136 110 126 130 C112 124 96 138 98 160 C90 160 80 166 74 170Z" fill="#4a2f1d"/>
   <path d="M190 46 C180 16 206 2 222 12 C208 16 204 30 210 46Z" fill="#4a2f1d"/><path d="M120 76 C160 54 220 50 270 66" stroke="#6e4a30" stroke-width="9" fill="none" stroke-linecap="round"/>
   <g transform="translate(232 182) scale(1)"><g class="j-eye"><ellipse rx="19" ry="23" fill="#fff"/><g class="j-pup"><circle cx="3" cy="3" r="15" fill="#7a4a28"/><circle cx="3" cy="3" r="8.5" fill="#1b1410"/><circle cx="9" cy="-4" r="5.5" fill="#fff"/><circle cx="-3" cy="10" r="2.6" fill="#fff"/></g><path d="M-20 -6 C-14 -26 14 -27 20 -9" stroke="#2a1a10" stroke-width="5" fill="none" stroke-linecap="round"/></g></g><g transform="translate(292 180) scale(0.85)"><g class="j-eye"><ellipse rx="19" ry="23" fill="#fff"/><g class="j-pup"><circle cx="3" cy="3" r="15" fill="#7a4a28"/><circle cx="3" cy="3" r="8.5" fill="#1b1410"/><circle cx="9" cy="-4" r="5.5" fill="#fff"/><circle cx="-3" cy="10" r="2.6" fill="#fff"/></g><path d="M-20 -6 C-14 -26 14 -27 20 -9" stroke="#2a1a10" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>
   <circle cx="232" cy="182" r="31" fill="rgba(255,255,255,.12)" stroke="#2b2b3a" stroke-width="6"/><circle cx="292" cy="180" r="26" fill="rgba(255,255,255,.12)" stroke="#2b2b3a" stroke-width="6"/><path d="M263 180 Q264 172 267 178" stroke="#2b2b3a" stroke-width="6" fill="none"/><path d="M201 178 L178 172" stroke="#2b2b3a" stroke-width="6" stroke-linecap="round"/>
   <g class="j-brow"><path d="M210 136 Q232 124 254 136" stroke="#4a2f1d" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M276 134 Q293 124 310 134" stroke="#4a2f1d" stroke-width="7" fill="none" stroke-linecap="round"/></g>
   <ellipse cx="270" cy="214" rx="9" ry="7" fill="rgba(150,70,30,.14)"/><ellipse cx="206" cy="228" rx="16" ry="10" fill="#ff8a80" opacity=".5"/><ellipse cx="310" cy="224" rx="12" ry="7.5" fill="#ff8a80" opacity=".5"/>
   <g transform="translate(262 250) scale(1.6)">
    <path data-m="smile" d="M-12 -3 Q0 10 12 -3" stroke="#7a2e2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g data-m="grin"><path d="M-15 -4 Q0 13 15 -4" stroke="#7a2e2a" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M-17 -7 Q-15 -3 -13 -2 M17 -7 Q15 -3 13 -2" stroke="#7a2e2a" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <g data-m="open"><ellipse cy="2" rx="7" ry="9" fill="#7a2e2a"/><ellipse cy="7" rx="4.5" ry="2.8" fill="#e46a6a"/></g>
    <ellipse data-m="hmm" rx="6" ry="7.5" fill="#7a2e2a"/>
    <path data-m="oops" d="M-13 2 Q-6 -5 0 2 Q6 8 13 0" stroke="#7a2e2a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path data-m="calm" d="M-9 0 Q0 4 9 0" stroke="#7a2e2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g data-m="puff"><ellipse rx="5" ry="4" fill="#7a2e2a"/></g>
   </g>
   </g>
  </g>
  <g class="j-ua">
   <path d="M-19 -8 C-22 30 -18 70 -15 102 L15 102 C18 70 22 30 19 -8 C10 -19 -10 -19 -19 -8Z" fill="var(--top)"/>
   <path d="M5 -12 C14 30 16 70 15 102 L4 102 C6 70 6 30 -4 -16Z" fill="rgba(0,0,30,.13)"/>
   <g class="j-fa">
    <circle r="16" fill="var(--top)"/>
    <path d="M-15 0 L-12 76 L12 76 L15 0Z" fill="var(--top)"/><path d="M4 0 L5 76 L12 76 L15 0Z" fill="rgba(0,0,30,.1)"/>
    <rect x="-15" y="66" width="30" height="15" rx="6" fill="var(--top)"/><rect x="-15" y="66" width="30" height="15" rx="6" fill="rgba(0,0,30,.2)"/>
    <g transform="translate(0 94)">
     <g class="j-pad">${padSVG(-30,-2,60,38,0)}</g><g class="j-padd">${padSVG(-30,-2,60,38,2)}</g><g class="j-item">${item}</g>
     <ellipse rx="15" ry="16" fill="var(--skin)"/>
     <path d="M-13 4 C-15 20 -6 27 0 25 C8 27 15 18 13 4Z" fill="var(--skin)"/>
     <ellipse cx="13" cy="-4" rx="6" ry="11.5" transform="rotate(-25 13 -4)" fill="var(--skin)"/>
     <path d="M-8 10 L-8 19 M0 11 L0 21 M7 10 L7 18" stroke="rgba(120,50,20,.25)" stroke-width="2"/>
    </g>
   </g>
  </g>
 </g></g>`;
 const q=s=>g.querySelector(s);
 const J=Object.assign({x:600,y:560,s:.8,f:1,lean:0,head:0,ua:-25,fa:-58,th:0,sh:88,look:0,lookY:0,brow:0,mouth:'smile',pad:0,dirt:0,pu:0,wave:0,jump:0,o:1,breathe:1,back:0,it:0,walk:0,shake:0},init||{});
 const el={root:q('.j-root'),torso:q('.j-torso'),head:q('.j-head'),ua:q('.j-ua'),fa:q('.j-fa'),eyes:[...g.querySelectorAll('.j-eye')],pups:[...g.querySelectorAll('.j-pup')],brow:q('.j-brow'),pad:q('.j-pad'),padd:q('.j-padd'),item:q('.j-item'),ms:[...g.querySelectorAll('[data-m]')]};
 J.g=g;
 const legs=['.j-near','.j-far'].map(w=>{const W=g.querySelector(w),f=c=>W.querySelector(c);return{th:f('.j-th'),sh:f('.j-sh'),shoe:f('.j-shoe'),thc:f('.j-thc'),shc:f('.j-shc'),tb:f('.j-tb'),sb:f('.j-sb')}});
 J.draw=t=>{
  const br=RM?0:Math.sin(t*2.1)*J.breathe;
  const wk=J.walk&&!RM?J.walk:0,ph=t*8.5,wp=Math.sin(ph),wc=Math.cos(ph),SW=24*wk;
  const drop=wk?337*(1-Math.cos(SW*Math.abs(wp)*Math.PI/180))*J.s:0,shk=J.shake&&!RM?Math.sin(t*38)*5*J.shake:0;
  setT(el.root,`translate(${J.x+shk} ${J.y-J.jump+drop}) scale(${J.s*J.f} ${J.s})`);op(el.root,J.o);
  setT(el.torso,`rotate(${J.lean+br*.7+wk*3})`);
  setT(el.head,`translate(10 -222) rotate(${J.head-br*.6+(RM?0:Math.sin(t*.8)*2.5)}) scale(1.22)`);
  const wv=J.wave&&!RM?Math.sin(t*9)*22*J.wave:0;
  setT(el.ua,`translate(14 -178) rotate(${J.ua+wp*18*wk})`);setT(el.fa,`translate(0 100) rotate(${J.fa+wv})`);
  legs.forEach((L,k)=>{const sg=k?1:-1,th=J.th+sg*wp*SW,sh=J.sh+Math.max(0,-sg*wc)*42*wk;
   setT(L.th,`rotate(${th})`);setT(L.sh,`translate(165 0) rotate(${sh})`);setT(L.shoe,`translate(172 0) rotate(${-(th+sh)})`)});
  const bk=`scale(1 ${RM?1:blinkAt(t,1.7)})`;el.eyes.forEach(e=>setT(e,bk));const wd=RM?0:1,pt=`translate(${J.look*5+wd*Math.sin(t*.9)*2} ${J.lookY*5+wd*Math.sin(t*1.3)*1.5})`;el.pups.forEach(e=>setT(e,pt));setT(el.brow,`translate(0 ${-J.brow*12-(wd&&((t%6)<.6)?7:0)})`);
  el.ms.forEach(m=>m.style.display=m.dataset.m===J.mouth?'':'none');
  if(J.back!==J._b){J._b=J.back;if(J.back)el.torso.insertBefore(el.ua,el.torso.firstChild);else el.torso.appendChild(el.ua)}
  op(el.pad,J.pad*(J.dirt<1?1:0));op(el.padd,J.pad*(J.dirt>=1?1:0));op(el.item,J.it);
  const pos=30+J.pu*320;
  legs.forEach(el=>{
  if(pos<=172){el.shc.setAttribute('x',172-pos);el.shc.setAttribute('width',pos);setT(el.sb,`translate(${172-pos} 0) scale(${1-J.pu*.55})`);op(el.sb,1);el.thc.setAttribute('width',0);op(el.tb,0)}
  else{el.shc.setAttribute('x',-26);el.shc.setAttribute('width',198);op(el.sb,0);const tp=pos-172;el.thc.setAttribute('x',172-tp);el.thc.setAttribute('width',tp);setT(el.tb,`translate(${172-tp} 0) scale(${1-J.pu*.55})`);op(el.tb,J.pu>.97?0:1)}});
 };
 return J;
}
const STAND={y:471,th:90,sh:0,pu:1,ua:8,fa:-12};
const SEAT={ua:-25,fa:-58};

/* ---------- Rollie rig ---------- */
function rollie(parent,init){
 const g=document.createElementNS(NS,'g');parent.appendChild(g);
 let perf='';for(let k=1;k<5;k++)perf+=`<line class="r-pf" x1="-62" x2="62" y1="${52+30+108*k}" y2="${52+30+108*k}" stroke="#c9d3da" stroke-width="3" stroke-dasharray="6 6"/>`;
 g.innerHTML=`<g class="r-root">
  <g class="r-hold"><rect x="-98" y="-8" width="196" height="12" rx="6" fill="#aab6bf"/><rect x="-108" y="-34" width="18" height="68" rx="7" fill="#c6d0d7"/><rect x="90" y="-34" width="18" height="68" rx="7" fill="#c6d0d7"/></g>
  <g class="r-body">
   <rect x="-76" y="-62" width="152" height="124" rx="16" fill="url(#gRoll)"/>
   <path d="M-62 -44 H54 M-62 44 H54" stroke="#edf1f4" stroke-width="3"/>
   <ellipse cx="76" cy="0" rx="15" ry="62" fill="#eef2f5" stroke="#d3dbe1" stroke-width="2"/><ellipse cx="76" cy="0" rx="6" ry="22" fill="#c9a57a"/>
   <g class="r-sheet"><rect class="r-sr" x="-64" y="50" width="128" height="30" fill="#fff"/><rect class="r-sh2" x="-64" y="50" width="10" height="30" fill="rgba(60,90,110,.07)"/>${perf}</g>
   <g class="r-face">
    <ellipse cx="-46" cy="14" rx="11" ry="6.5" fill="#ff8fa0" opacity=".5"/><ellipse cx="46" cy="14" rx="11" ry="6.5" fill="#ff8fa0" opacity=".5"/>
    <g transform="translate(-26 -10)"><g class="r-eye"><ellipse rx="10" ry="13.5" fill="#24313b"/><circle cx="3.5" cy="-5" r="3.8" fill="#fff"/></g><path class="r-sq" d="M-11 2 Q0 -10 11 2" stroke="#24313b" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <g transform="translate(26 -10)"><g class="r-eye"><ellipse rx="10" ry="13.5" fill="#24313b"/><circle cx="3.5" cy="-5" r="3.8" fill="#fff"/></g><path class="r-sq" d="M-11 2 Q0 -10 11 2" stroke="#24313b" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <path class="r-brow" d="M-38 -36 Q-27 -43 -16 -37 M16 -37 Q27 -43 38 -36" stroke="#24313b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path class="r-mouth" fill="#7a2e2a"/>
   </g>
  </g></g>`;
 const q=s=>g.querySelector(s);
 const R=Object.assign({x:960,y:520,s:.62,bob:0,sq:0,spin:0,look:0,sqz:0,len:30,o:1,brow:0,talk:1,hop:0,hold:1},init||{});
 const el={root:q('.r-root'),body:q('.r-body'),hold:q('.r-hold'),eyes:[...g.querySelectorAll('.r-eye')],sqs:[...g.querySelectorAll('.r-sq')],brow:q('.r-brow'),mouth:q('.r-mouth'),sr:q('.r-sr'),sh2:q('.r-sh2'),pf:[...g.querySelectorAll('.r-pf')]};
 R.draw=t=>{
  const a=R.talk&&speaker==='R'?talkAmp:0;const idle=RM?0:Math.sin(t*2.6)*3;const hop=R.hop&&!RM?Math.abs(Math.sin(t*7))*18*R.hop:0;
  setT(el.root,`translate(${R.x} ${R.y}) scale(${R.s})`);op(el.root,R.o);op(el.hold,R.hold);
  setT(el.body,`translate(0 ${-R.bob-idle*.4-hop-a*4}) rotate(${R.spin+(RM?0:Math.sin(t*1.3)*1.5)}) scale(${1+R.sq*.1+a*.03} ${1-R.sq*.1-a*.02})`);
  const bl=RM?1:blinkAt(t,.4);
  el.eyes.forEach(e=>{setT(e,`translate(${R.look*4} 0) scale(1 ${Math.max(.02,bl*(1-R.sqz))})`)});el.sqs.forEach(s=>op(s,R.sqz));
  setT(el.brow,`translate(0 ${-R.brow*6-a*4})`);
  const h=3+a*26+R.sqz*8,w=15+a*5;el.mouth.setAttribute('d',`M${-w} 18 Q0 ${18+h*1.6} ${w} 18 Q0 ${20+h*.3} ${-w} 18Z`);
  el.sr.setAttribute('height',Math.max(0,R.len));el.sh2.setAttribute('height',Math.max(0,R.len));
  el.pf.forEach((p,k)=>op(p,(30+108*(k+1))<R.len-4?1:0));
 };
 return R;
}

/* ---------- Sudsy, the soap pump ---------- */
function sudsy(parent,init){
 const g=document.createElementNS(NS,'g');parent.appendChild(g);
 g.innerHTML=`<g class="s-root"><ellipse cx="0" cy="104" rx="70" ry="12" fill="rgba(0,40,60,.15)"/>
 <g class="s-body">
  <path d="M-62 -40 C-66 30 -64 80 -50 100 L50 100 C64 80 66 30 62 -40 C40 -58 -40 -58 -62 -40Z" fill="#ff9ec0"/>
  <path d="M-62 -40 C-66 30 -64 80 -50 100 L-30 100 C-44 70 -48 20 -44 -48 C-52 -46 -58 -43 -62 -40Z" fill="rgba(160,30,80,.12)"/>
  <path d="M36 -30 C46 0 46 40 40 70" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".6"/>
  <rect x="-24" y="-74" width="48" height="26" rx="6" fill="#c45a85"/>
  <g class="s-pump"><rect x="-9" y="-118" width="18" height="48" fill="#e8e8ef"/><path d="M-30 -132 H40 Q56 -132 56 -120 V-112 H40 V-118 H-30Z" fill="#f4f4f8" stroke="#c9ccd8" stroke-width="3"/></g>
  <g class="s-bubs"><circle cx="-40" cy="-90" r="12" fill="#fff" stroke="#b8e2f4" stroke-width="3"/><circle cx="-58" cy="-62" r="8" fill="#fff" stroke="#b8e2f4" stroke-width="3"/><circle cx="52" cy="-84" r="9" fill="#fff" stroke="#b8e2f4" stroke-width="3"/></g>
  <ellipse cx="-40" cy="38" rx="11" ry="6.5" fill="#ff5f8f" opacity=".45"/><ellipse cx="40" cy="38" rx="11" ry="6.5" fill="#ff5f8f" opacity=".45"/>
  <g transform="translate(-22 14)"><g class="s-eye"><ellipse rx="9" ry="12" fill="#3a2240"/><circle cx="3" cy="-4" r="3.4" fill="#fff"/></g></g>
  <g transform="translate(22 14)"><g class="s-eye"><ellipse rx="9" ry="12" fill="#3a2240"/><circle cx="3" cy="-4" r="3.4" fill="#fff"/></g></g>
  <path class="s-brow" d="M-32 -6 Q-22 -13 -12 -7 M12 -7 Q22 -13 32 -6" stroke="#3a2240" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path class="s-mouth" fill="#8a2a4a"/>
 </g></g>`;
 const q=s=>g.querySelector(s);
 const S=Object.assign({x:1200,y:420,s:1,o:1,hop:0,sq:0,spin:0,pump:0,brow:0,talk:1},init||{});
 const el={root:q('.s-root'),body:q('.s-body'),pump:q('.s-pump'),bubs:q('.s-bubs'),eyes:[...g.querySelectorAll('.s-eye')],brow:q('.s-brow'),mouth:q('.s-mouth')};
 S.draw=t=>{
  const a=S.talk&&speaker==='S'?talkAmp:0,idle=RM?0:Math.sin(t*2.2+1)*3,hop=S.hop&&!RM?Math.abs(Math.sin(t*7))*16*S.hop:0;
  setT(el.root,`translate(${S.x} ${S.y}) scale(${S.s})`);op(el.root,S.o);
  setT(el.body,`translate(0 ${-idle*.5-hop-a*3}) rotate(${S.spin+(RM?0:Math.sin(t*1.1)*1.5)}) scale(${1+S.sq*.08+a*.03} ${1-S.sq*.08-a*.02})`);
  setT(el.pump,`translate(0 ${S.pump*16})`);setT(el.bubs,`translate(0 ${RM?0:Math.sin(t*2)*4})`);
  const bl=RM?1:blinkAt(t,2.1);el.eyes.forEach(e=>setT(e,`scale(1 ${Math.max(.05,bl)})`));
  setT(el.brow,`translate(0 ${-S.brow*5-a*3})`);
  const h=3+a*22,w=12+a*4;el.mouth.setAttribute('d',`M${-w} 40 Q0 ${40+h*1.6} ${w} 40 Q0 ${42+h*.3} ${-w} 40Z`);
 };
 return S;
}

/* ---------- places ---------- */
function room(root,opt={}){
 root.innerHTML=bathBG()+toiletSVG();
 const lidG=document.createElementNS(NS,'g');root.appendChild(lidG);lidG.innerHTML=lidSVG();
 const L={a:opt.lid===undefined?-7:opt.lid,btn:0};const lid=lidG.firstChild,btn=root.querySelector('.t-btn');
 const R=rollie(root,opt.r);const J=jay(root,opt.j);
 const drawRoom=t=>{setT(lid,`translate(494 570) rotate(${L.a})`);setT(btn,`translate(0 ${L.btn*6})`);R.draw(t);J.draw(t)};
 return{J,R,L,drawRoom};
}
function sinkBG(){return closeBG('#e3f2fb','#cde4f2')+`<rect x="460" y="40" width="680" height="250" rx="30" fill="#cfe8f6" stroke="#fff" stroke-width="12"/><path d="M520 240 L640 90 M600 250 L720 100" stroke="#fff" stroke-width="16" opacity=".5" stroke-linecap="round"/>
 <rect x="0" y="540" width="1600" height="360" fill="#f1e2cf"/><rect x="0" y="520" width="1600" height="40" fill="#fbf6ef"/><rect x="0" y="556" width="1600" height="8" fill="rgba(0,0,0,.08)"/>
 <ellipse cx="800" cy="560" rx="300" ry="40" fill="#e1e8ec"/><path d="M500 560 Q510 760 800 770 Q1090 760 1100 560Z" fill="#fff"/><path d="M500 560 Q510 760 800 770 Q620 740 560 560Z" fill="rgba(60,90,110,.08)"/>
 <path d="M800 470 L800 400 Q800 360 840 360 L880 360" stroke="url(#gChrome)" stroke-width="34" fill="none" stroke-linecap="round"/><rect x="770" y="460" width="60" height="70" rx="12" fill="url(#gChrome)"/>`}


/* ---------- more places (shared with the newer lessons) ---------- */
function lounge(){
 let boards='';for(let y=740;y<900;y+=40)boards+=`<line x1="0" y1="${y}" x2="1600" y2="${y}"/>`;
 return `<defs><linearGradient id="gLW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4e6"/><stop offset="1" stop-color="#f6dfc4"/></linearGradient></defs>
 <rect width="1600" height="900" fill="url(#gLW)"/>
 <g opacity=".5" fill="#f2d3b0">${Array.from({length:9},(_,k)=>`<rect x="${k*190-20}" y="0" width="70" height="720"/>`).join('')}</g>
 <rect y="720" width="1600" height="180" fill="#d7ae84"/><g stroke="rgba(110,60,20,.14)" stroke-width="3">${boards}</g><rect y="712" width="1600" height="14" fill="#fff"/><rect y="724" width="1600" height="6" fill="rgba(80,40,10,.12)"/>
 <g transform="translate(60 90)"><rect width="230" height="260" rx="12" fill="#fff"/><rect x="14" y="14" width="202" height="232" rx="6" fill="url(#gGlass)"/><path d="M115 14V246M14 130H216" stroke="#fff" stroke-width="9"/><path d="M-20 -10 Q20 140 -10 300 L-34 300 L-34 -10Z" fill="#ff8a65"/><path d="M250 -10 Q210 140 240 300 L264 300 L264 -10Z" fill="#ff8a65"/><rect x="-40" y="-18" width="310" height="12" rx="6" fill="#b5835a"/></g>
 <ellipse cx="640" cy="800" rx="420" ry="40" fill="#c94f4f" opacity=".25"/>
 <g><rect x="300" y="380" width="470" height="210" rx="40" fill="#5b8def"/><rect x="300" y="380" width="470" height="50" rx="25" fill="rgba(255,255,255,.12)"/>
 <rect x="270" y="470" width="80" height="230" rx="34" fill="#4f7fe0"/><rect x="300" y="560" width="470" height="140" rx="26" fill="#4a78d8"/><rect x="330" y="548" width="430" height="44" rx="20" fill="#6c9bf5"/>
 <rect x="318" y="690" width="22" height="30" rx="6" fill="#7a5233"/><rect x="730" y="690" width="22" height="30" rx="6" fill="#7a5233"/></g>
 <g transform="translate(990 600)"><ellipse cx="0" cy="0" rx="90" ry="16" fill="#c08a5a"/><rect x="-10" y="0" width="20" height="112" fill="#a8744a"/><ellipse cx="0" cy="114" rx="50" ry="9" fill="#a8744a"/></g>
 <rect x="1120" y="560" width="420" height="160" rx="16" fill="#b5835a"/><rect x="1140" y="590" width="180" height="100" rx="10" fill="#a8744a"/><rect x="1340" y="590" width="180" height="100" rx="10" fill="#a8744a"/>
 <rect x="1300" y="520" width="60" height="44" fill="#2b2f38"/>`;
}
function toiletIcon(s=1,fill='#2563eb'){return `<g transform="scale(${s})"><rect x="-40" y="-70" width="34" height="56" rx="8" fill="${fill}"/><path d="M-22 -16 H44 C44 18 22 34 2 36 L6 60 H-20 L-16 32 C-26 20 -22 0 -22 -16Z" fill="${fill}"/></g>`}
function hallBG(){
 let boards='';for(let x=-100;x<1700;x+=120)boards+=`<line x1="${x}" y1="740" x2="${x-60}" y2="900"/>`;
 return `<rect width="1600" height="900" fill="#e8f1fb"/><rect y="720" width="1600" height="180" fill="#c9a37b"/><g stroke="rgba(110,60,20,.12)" stroke-width="3">${boards}</g><rect y="712" width="1600" height="14" fill="#fff"/>
 ${[150,420,690,960].map(x=>`<rect x="${x}" y="120" width="160" height="110" rx="10" fill="#fff" opacity=".8"/><rect x="${x+12}" y="132" width="136" height="86" rx="6" fill="#bde3f5"/>`).join('')}
 <g><rect x="260" y="300" width="200" height="420" rx="8" fill="#b98a5e"/><circle cx="430" cy="520" r="11" fill="#e8d26a"/></g>
 <g><rect x="1240" y="290" width="230" height="430" rx="10" fill="#fff"/><rect x="1252" y="302" width="206" height="418" rx="6" fill="#8fc7e8"/><circle cx="1428" cy="520" r="12" fill="#e8d26a"/>
 <rect x="1280" y="340" width="150" height="150" rx="22" fill="#fff"/><g transform="translate(1356 440) scale(.95)">${toiletIcon(1,'#2563eb')}</g></g>`;
}

/* ---------- out and about (shared by the "Toilets away from home" lessons) ---------- */
function manIcon(fill='#2563eb',s=1){return `<g transform="scale(${s})" fill="${fill}"><circle cx="0" cy="-62" r="15"/><path d="M-22 -42 H22 Q30 -42 30 -32 V4 Q30 10 24 10 L18 10 L16 66 H3 L0 18 L-3 66 H-16 L-18 10 L-24 10 Q-30 10 -30 4 V-32 Q-30 -42 -22 -42Z"/></g>`}
function womanIcon(fill='#d64045',s=1){return `<g transform="scale(${s})" fill="${fill}"><circle cx="0" cy="-62" r="15"/><path d="M-16 -42 H16 Q24 -42 27 -32 L40 18 H16 L14 66 H3 L0 22 L-3 66 H-14 L-16 18 H-40 L-27 -32 Q-24 -42 -16 -42Z"/></g>`}
function wheelIcon(fill='#11313a',s=1){return `<g transform="scale(${s})"><circle cx="-6" cy="-60" r="13" fill="${fill}"/><path d="M-10 -42 L-8 0 L26 0 L40 40" stroke="${fill}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 -22 L20 -22" stroke="${fill}" stroke-width="11" stroke-linecap="round"/><path d="M-26 -14 A36 36 0 1 0 22 30" stroke="${fill}" stroke-width="10" fill="none" stroke-linecap="round"/></g>`}
function arrowIcon(fill='#fff',dir=1,s=1){return `<g transform="scale(${dir*s} ${s})"><path d="M-40 -12 H8 V-34 L44 0 L8 34 V12 H-40Z" fill="${fill}"/></g>`}
/* hanging or wall sign: man + woman + "Toilets" + optional arrow */
function toiletSign(arrow=1,w=420){return `<rect x="${-w/2}" y="-70" width="${w}" height="140" rx="22" fill="#1f4fbf"/><rect x="${-w/2+8}" y="-62" width="${w-16}" height="124" rx="16" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>
 <g transform="translate(${-w/2+62} 6) scale(.62)">${manIcon('#fff')}</g><g transform="translate(${-w/2+122} 6) scale(.62)">${womanIcon('#fff')}</g>
 ${tx(arrow?-w/2+250:-w/2+270,18,48,'Toilets','#fff',800)}${arrow?`<g transform="translate(${w/2-50} 0) scale(.8)">${arrowIcon('#ffc928',arrow)}</g>`:''}`}
function mallBG(o={}){
 let tiles='';for(let x=-200;x<1800;x+=160)tiles+=`<line x1="${x}" y1="720" x2="${800+(x-800)*1.5}" y2="900"/>`;
 const shop=(x,c,name,goods)=>`<g transform="translate(${x} 0)"><rect x="0" y="190" width="420" height="530" fill="#fff"/><rect x="20" y="300" width="380" height="420" fill="#d9eef7"/><path d="M20 300 L120 300 L60 720 L20 720Z" fill="#fff" opacity=".35"/>
  <path d="M-10 190 H430 V250 H-10Z" fill="${c}"/>${Array.from({length:7},(_,k)=>`<path d="M${-10+k*63} 250 q31 34 63 0" fill="${c}"/>`).join('')}${Array.from({length:4},(_,k)=>`<rect x="${10+k*110}" y="190" width="50" height="60" fill="#fff" opacity=".25"/>`).join('')}
  ${tx(210,236,40,name,'#fff',800)}${goods}<rect x="20" y="600" width="380" height="24" fill="#c7dbe5"/></g>`;
 const shirts=[60,160,260].map((x,k)=>`<path d="M${x} 410 l30 -20 h40 l30 20 l-16 26 l-14 -8 v80 h-60 v-80 l-14 8z" fill="${['#ff7a45','#3fae7c','#ffc928'][k]}"/>`).join('');
 const toys=`<circle cx="110" cy="540" r="44" fill="#ff8fa0"/><path d="M66 540 H154 M110 496 V584" stroke="#fff" stroke-width="6"/><rect x="200" y="470" width="90" height="110" rx="12" fill="#5b8def"/><rect x="216" y="486" width="58" height="40" rx="6" fill="#bfe3ff"/><circle cx="330" cy="430" r="26" fill="#ffc928"/><path d="M330 456 V580" stroke="#aab6bf" stroke-width="4"/>`;
 const books=[0,1,2,3,4,5].map(k=>`<rect x="${60+k*52}" y="${430+(k%2)*20}" width="40" height="${150-(k%2)*20}" rx="4" fill="${['#d64045','#2563eb','#3fae7c','#ffc928','#8a5cf6','#ff7a45'][k]}"/>`).join('');
 return `<rect width="1600" height="900" fill="#f3efe8"/><rect width="1600" height="120" fill="#e6e0d6"/>
 ${[200,600,1000,1400].map(x=>`<rect x="${x-70}" y="104" width="140" height="16" rx="8" fill="#fffbe6"/><path d="M${x-70} 120 L${x-160} 260 L${x+160} 260 L${x+70} 120Z" fill="#fffbe6" opacity=".25"/>`).join('')}
 ${shop(40,'#ff7a45','SHOES',shirts)}${shop(590,'#3fae7c','TOYS',toys)}${shop(1140,'#8a5cf6','BOOKS',books)}
 <rect y="720" width="1600" height="180" fill="#e9e2d6"/><g stroke="rgba(110,90,60,.12)" stroke-width="3">${tiles}<line x1="0" y1="780" x2="1600" y2="780"/><line x1="0" y1="850" x2="1600" y2="850"/></g><rect y="712" width="1600" height="12" fill="#d7cfc2"/>
 <ellipse cx="520" cy="760" rx="60" ry="10" fill="rgba(0,0,0,.08)"/><rect x="500" y="640" width="40" height="110" rx="8" fill="#b5835a"/><circle cx="520" cy="620" r="46" fill="#3fae7c"/><circle cx="490" cy="600" r="30" fill="#4cc48c"/><circle cx="552" cy="596" r="28" fill="#36a070"/>`;
}
function corridorBG(){
 let tiles='';for(let x=-200;x<1800;x+=160)tiles+=`<line x1="${x}" y1="720" x2="${800+(x-800)*1.5}" y2="900"/>`;
 const door=(x,col,sign,label)=>`<g transform="translate(${x} 0)"><rect x="-150" y="250" width="300" height="470" rx="8" fill="#fff"/><rect x="-136" y="264" width="272" height="456" rx="6" fill="${col}"/><rect x="-136" y="264" width="30" height="456" fill="rgba(0,0,0,.06)"/><rect x="90" y="470" width="16" height="70" rx="8" fill="#dfe6ea"/>
  <rect x="-90" y="300" width="180" height="200" rx="20" fill="#fff"/><g transform="translate(0 404)">${sign}</g>${tx(0,580,30,label,'#fff',800)}</g>`;
 return `<rect width="1600" height="900" fill="#eef3f6"/><rect width="1600" height="200" fill="#e1e9ee"/><rect y="190" width="1600" height="12" fill="#d0dbe2"/>
 ${door(300,'#3f7cf4',`<g transform="scale(.95)">${manIcon('#1f4fbf')}</g>`,'MEN')}
 ${door(800,'#e06a8a',`<g transform="scale(.95)">${womanIcon('#c03060')}</g>`,'WOMEN')}
 ${door(1300,'#3fae9c',`<g transform="translate(-46 0) scale(.6)">${manIcon('#11313a')}</g><g transform="translate(0 0) scale(.6)">${womanIcon('#11313a')}</g><g transform="translate(50 6) scale(.6)">${wheelIcon('#11313a')}</g>`,'EVERYONE')}
 <rect y="720" width="1600" height="180" fill="#dfe5e9"/><g stroke="rgba(60,80,100,.1)" stroke-width="3">${tiles}<line x1="0" y1="790" x2="1600" y2="790"/></g><rect y="712" width="1600" height="12" fill="#c9d3da"/>`;
}
/* inside a public restroom: three stall doors with lock indicators (classes .ind0..2) */
function restroomBG(){
 let tl='';for(let x=0;x<1600;x+=80)tl+=`<line x1="${x}" y1="0" x2="${x}" y2="720"/>`;for(let y=80;y<720;y+=80)tl+=`<line x1="0" y1="${y}" x2="1600" y2="${y}"/>`;
 const stall=(x,k)=>`<g transform="translate(${x} 0)"><rect x="-8" y="150" width="16" height="540" fill="#9fb0bb"/><rect x="12" y="170" width="236" height="500" rx="6" fill="#6f8796"/><rect x="12" y="170" width="236" height="16" fill="rgba(255,255,255,.18)"/><rect x="200" y="400" width="14" height="60" rx="7" fill="#dfe6ea"/>
  <rect x="170" y="340" width="56" height="30" rx="8" fill="#22313a"/><rect class="ind${k}" x="176" y="345" width="44" height="20" rx="6" fill="#3fbf6a"/></g>`;
 return `<rect width="1600" height="900" fill="#dce8ee"/><g stroke="#c9dae3" stroke-width="3">${tl}</g>
 ${[0,1,2].map(k=>stall(80+k*260,k)).join('')}<rect x="852" y="150" width="16" height="540" fill="#9fb0bb"/>
 <rect x="1000" y="140" width="520" height="220" rx="12" fill="#bfe0ef" stroke="#fff" stroke-width="10"/><path d="M1060 330 L1170 170 M1130 340 L1240 180" stroke="#fff" stroke-width="14" opacity=".5" stroke-linecap="round"/>
 <rect x="980" y="470" width="560" height="40" rx="8" fill="#f4f7f9"/><ellipse cx="1130" cy="476" rx="90" ry="14" fill="#cfd9df"/><ellipse cx="1390" cy="476" rx="90" ry="14" fill="#cfd9df"/>
 <path d="M1130 456 V420 Q1130 404 1146 404 H1166" stroke="url(#gChrome)" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M1390 456 V420 Q1390 404 1406 404 H1426" stroke="url(#gChrome)" stroke-width="18" fill="none" stroke-linecap="round"/>
 <rect x="980" y="506" width="560" height="160" fill="#e7edf0"/>
 <rect y="720" width="1600" height="180" fill="#b9c7cf"/><g stroke="rgba(0,40,60,.1)" stroke-width="3">${Array.from({length:12},(_,k)=>`<line x1="${k*160-200}" y1="720" x2="${(k*160-200-800)*1.5+800}" y2="900"/>`).join('')}</g><rect y="712" width="1600" height="12" fill="#a3b4be"/>`;
}
/* inside a stall: grey partitions, toilet (toiletSVG), door on the right with a lock (.lockInd) and hook */
function stallBG(){
 let tl='';for(let x=0;x<1600;x+=80)tl+=`<line x1="${x}" y1="0" x2="${x}" y2="760"/>`;for(let y=80;y<760;y+=80)tl+=`<line x1="0" y1="${y}" x2="1600" y2="${y}"/>`;
 return `<rect width="1600" height="900" fill="#dce8ee"/><g stroke="#c9dae3" stroke-width="3">${tl}</g>
 <rect x="0" y="120" width="120" height="600" fill="#8aa0ad"/><rect x="104" y="120" width="16" height="600" fill="#7790a0"/>
 <rect y="760" width="1600" height="140" fill="#b9c7cf"/><rect y="752" width="1600" height="10" fill="#a3b4be"/>
 <g><rect x="1180" y="100" width="300" height="640" rx="6" fill="#6f8796"/><rect x="1180" y="100" width="300" height="16" fill="rgba(255,255,255,.18)"/><rect x="1180" y="100" width="30" height="640" fill="rgba(0,0,0,.08)"/>
 <rect x="1230" y="420" width="16" height="70" rx="8" fill="#dfe6ea"/>
 <rect x="1226" y="330" width="90" height="44" rx="10" fill="#22313a"/><rect class="lockInd" x="1234" y="337" width="74" height="30" rx="7" fill="#3fbf6a"/><rect class="lockBolt" x="1236" y="344" width="30" height="16" rx="5" fill="#dfe6ea"/>
 <path d="M1380 220 V250 Q1380 270 1400 270 Q1420 270 1420 252" stroke="#dfe6ea" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="1368" y="206" width="24" height="24" rx="6" fill="#dfe6ea"/></g>`;
}
/* a corner circle with Rollie in it, for scenes away from the bathroom */
function rollieInset(root,x=1470,y=200,glasses=0){
 addG(root,`<circle cx="${x}" cy="${y}" r="112" fill="#fff" stroke="#ffc928" stroke-width="8"/>`);
 const R=rollie(root,{x,y:y+10,s:.62,hold:0,len:14});
 if(glasses)root.lastChild.querySelector('.r-face').insertAdjacentHTML('beforeend','<g><path d="M-48 -22 H-6 Q-4 4 -26 4 Q-48 4 -48 -22Z M6 -22 H48 Q48 4 26 4 Q4 4 6 -22Z" fill="#1b2430"/><path d="M-6 -18 H6" stroke="#1b2430" stroke-width="5"/><path d="M-40 -16 L-30 -16" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>');
 return R;
}
/* speech bubble for Jay's words (he doesn't speak aloud; the words are shown) */
function bubble(root,text,tailX=-1){const w=Math.max(220,text.length*21+70);
 const g=addG(root,`<g><path d="M${-w/2} -60 H${w/2} Q${w/2+30} -60 ${w/2+30} -30 V30 Q${w/2+30} 60 ${w/2} 60 H${tailX<0?-w/2+90:w/2-50} L${tailX<0?-w/2+40:w/2-10} 104 L${tailX<0?-w/2+50:w/2-90} 60 H${-w/2} Q${-w/2-30} 60 ${-w/2-30} 30 V-30 Q${-w/2-30} -60 ${-w/2} -60Z" fill="#fff" stroke="#11313a" stroke-width="5"/>${tx(0,14,40,text,'#11313a',700)}</g>`);
 const S={s:0,x:0,y:0};return{S,draw(){setT(g,`translate(${S.x} ${S.y}) scale(${S.s})`)}}}
/* a grown-up: shop staff (badge) or Jay's grown-up. Speaks as voice 'H' when talk=1 */
function person(parent,init){
 const P=Object.assign({x:1200,y:740,s:1,f:-1,shirt:'#2f9e6e',pants:'#3a4250',hair:'#2a1a10',skin:'#d9a37a',badge:1,pa:0,o:1,talk:1,look:0},init||{});
 const g=document.createElementNS(NS,'g');parent.appendChild(g);
 g.innerHTML=`<g class="p-root"><ellipse cx="0" cy="4" rx="110" ry="14" fill="rgba(0,0,0,.1)"/>
  <rect x="-52" y="-330" width="46" height="330" rx="16" fill="${P.pants}"/><rect x="6" y="-330" width="46" height="330" rx="16" fill="${P.pants}"/><path d="M-60 -16 h60 v16 h-64z M0 -16 h66 v16 h-62z" fill="#2b2f38"/>
  <g class="p-arm2"><rect x="-18" y="0" width="36" height="200" rx="18" fill="${P.shirt}"/><circle cx="0" cy="206" r="20" fill="${P.skin}"/></g>
  <path d="M-80 -300 Q-84 -520 -40 -560 H40 Q84 -520 80 -300Z" fill="${P.shirt}"/><path d="M-30 -560 L0 -520 L30 -560" fill="#fff" opacity=".85"/>
  ${P.badge?`<g transform="translate(36 -470) scale(${P.f} 1)"><rect x="-30" y="-16" width="60" height="38" rx="6" fill="#fff"/><rect x="-30" y="-16" width="60" height="12" rx="4" fill="#ffc928"/>${tx(0,16,13,'STAFF','#11313a',800)}</g>`:''}
  <g class="p-head" transform="translate(0 -640)"><rect x="-18" y="40" width="36" height="50" fill="${P.skin}"/><ellipse cx="0" cy="0" rx="72" ry="80" fill="${P.skin}"/>
   <path d="M-74 -6 Q-80 -86 0 -92 Q80 -86 74 -6 Q60 -50 0 -56 Q-60 -50 -74 -6Z" fill="${P.hair}"/>
   <g class="p-eyes"><ellipse cx="-26" cy="4" rx="8" ry="10" fill="#24313b"/><ellipse cx="26" cy="4" rx="8" ry="10" fill="#24313b"/></g>
   <path d="M-40 -22 Q-26 -30 -12 -22 M12 -22 Q26 -30 40 -22" stroke="${P.hair}" stroke-width="6" fill="none" stroke-linecap="round"/>
   <ellipse cx="-44" cy="30" rx="12" ry="7" fill="#ff8a80" opacity=".4"/><ellipse cx="44" cy="30" rx="12" ry="7" fill="#ff8a80" opacity=".4"/>
   <path class="p-mouth" fill="#7a2e2a"/></g>
  <g class="p-arm" transform="translate(-60 -540)"><rect x="-18" y="0" width="36" height="200" rx="18" fill="${P.shirt}"/><circle cx="0" cy="206" r="20" fill="${P.skin}"/><rect x="-6" y="206" width="12" height="40" rx="6" fill="${P.skin}" class="p-finger"/></g>
 </g>`;
 const q=s=>g.querySelector(s);const el={root:q('.p-root'),arm:q('.p-arm'),arm2:q('.p-arm2'),mouth:q('.p-mouth'),eyes:q('.p-eyes'),head:q('.p-head')};
 P.draw=t=>{const a=P.talk&&speaker==='H'?talkAmp:0;
  setT(el.root,`translate(${P.x} ${P.y}) scale(${P.s*P.f} ${P.s})`);op(el.root,P.o);
  setT(el.arm,`translate(-60 -540) rotate(${12+P.pa*120+(RM?0:Math.sin(t*1.5)*2)})`);setT(el.arm2,`translate(60 -540) rotate(${-10+(RM?0:Math.sin(t*1.5+1)*2)})`);
  setT(el.head,`translate(0 ${-640-(RM?0:Math.sin(t*2)*2)}) rotate(${RM?0:Math.sin(t*.9)*2})`);
  setT(el.eyes,`translate(${P.look*5} 0) scale(1 ${RM?1:blinkAt(t,3.1)})`);
  const h=2+a*24,w=16+a*4;el.mouth.setAttribute('d',`M${-w} 38 Q0 ${38+h*1.4} ${w} 38 Q0 ${42+h*.3} ${-w} 38Z`)};
 return P;
}

function bedroomBG(){ /* also used by the routine lessons */
 let boards='';for(let y=740;y<900;y+=40)boards+=`<line x1="0" y1="${y}" x2="1600" y2="${y}"/>`;
 return `<rect width="1600" height="900" fill="#efe9fb"/><rect y="720" width="1600" height="180" fill="#d7ae84"/><g stroke="rgba(110,60,20,.14)" stroke-width="3">${boards}</g><rect y="712" width="1600" height="14" fill="#fff"/>
 <g transform="translate(1180 110)"><rect width="260" height="250" rx="12" fill="#fff"/><rect x="14" y="14" width="232" height="222" rx="6" fill="#ffe9b8"/><circle cx="180" cy="80" r="34" fill="#ffc928"/><path d="M14 190 Q80 150 140 186 T246 176 V236 H14Z" fill="#9ad8a0"/><path d="M130 14V236M14 120H246" stroke="#fff" stroke-width="9"/></g>
 <rect x="1340" y="380" width="200" height="340" rx="14" fill="#b5835a"/><rect x="1356" y="396" width="80" height="300" rx="8" fill="#c99566"/><rect x="1444" y="396" width="80" height="300" rx="8" fill="#c99566"/><circle cx="1428" cy="550" r="8" fill="#e8d26a"/><circle cx="1452" cy="550" r="8" fill="#e8d26a"/>
 <rect x="240" y="300" width="50" height="420" rx="14" fill="#8a5cf6"/><rect x="240" y="580" width="880" height="80" rx="20" fill="#fff"/><rect x="260" y="560" width="860" height="40" rx="18" fill="#cfe3ff"/><path d="M640 560 H1120 V620 Q880 640 640 620Z" fill="#8fb8f5"/><rect x="280" y="530" width="180" height="50" rx="24" fill="#fff"/>
 <rect x="270" y="650" width="26" height="70" rx="8" fill="#7a5233"/><rect x="1080" y="650" width="26" height="70" rx="8" fill="#7a5233"/>`;
}

/* confetti burst helper: returns draw(t) */
function confetti(root,n=70){
 const conf=addG(root,Array.from({length:n},(_,k)=>`<rect x="-7" y="-12" width="14" height="24" rx="3" fill="${['#ff7a45','#ffc928','#2563eb','#3fae7c','#ff8fa0'][k%5]}"/>`).join(''));const CF=[...conf.children];
 const st={cf:-1};
 return{st,draw(){const ct=st.cf<0?-1:sceneT-st.cf;CF.forEach((c2,k)=>{if(ct<0||ct>4||RM){op(c2,0);return}const x=(k*97)%1600,v=260+(k*53)%220,y=-30+ct*v-((k*31)%200);setT(c2,`translate(${x+Math.sin(ct*3+k)*30} ${y}) rotate(${ct*200+k*40})`);op(c2,1)})}};
}

/* Standard opening: title card, Rollie pops in, Jay waves. lines = clip ids Rollie says. */
function introScene(o){return{key:'',label:'Intro',build(root,b){
 const {J,R,drawRoom}=room(root,{j:{x:1130,f:-1,...STAND,mouth:'smile'},r:{s:0}});
 const T=addG(root,`<rect x="60" y="72" width="900" height="200" rx="34" fill="#fff" opacity=".9"/>${tx(100,160,o.title.length>18?66:80,o.title,'#11313a',800,'start')}${tx(104,232,38,o.sub,'#2a6b6f',600,'start')}`);const TT={o:0,y:30};
 b.to(TT,{o:1,y:0},.9,.2,'out');b.fx('pop',.5).to(R,{s:.62},.6,.5,'back');
 const [l1,...rest]=o.lines;
 b.say(l1,1.1);b.to(R,{spin:-8},.3,1.2).to(R,{spin:0},.4,1.5);
 let SD=null;if(o.sudsy){SD=sudsy(root,{...o.sudsy,s:0})}
 rest.forEach((id,k)=>{const at=b.say(id);if(SD&&CL[id]&&CL[id].v==='S'){b.to(SD,{s:o.sudsy.s||1},.5,at-.3,'back').fx('pop',at-.3);b.to(SD,{hop:1},.2,at+.5).to(SD,{hop:0},.2,at+2)}if(k===0)b.to(J,{ua:-150,fa:-20,wave:1,mouth:'grin'},.5,at+.6,'out').to(J,{ua:8,fa:-12,wave:0},.6,at+2.6);
  if(k===rest.length-1){b.to(R,{hop:1},.2,at).fx('sparkle',at).to(J,{jump:30,mouth:'open'},.25,at,'out').to(J,{jump:0,mouth:'grin'},.35,at+.25,'in');b.to(R,{hop:0},.2,at+1.2)}});
 return t=>{setT(T,`translate(0 ${TT.y})`);op(T,TT.o);drawRoom(t);if(SD)SD.draw(t)}}}}

/* Standard ending: celebration + recap chips, each read out. */
function recapScene(o){return{key:o.key||'You did it!',label:'Done',build(root,b){
 const {J,R,drawRoom}=room(root,{j:{x:1300,...STAND,mouth:'grin'}});
 const n=o.words.length,per=n>4?Math.ceil(n/2):n,W=Math.min(230,Math.floor(1000/per)-12);
 const panel=addG(root,`<rect x="60" y="40" width="1080" height="${n>per?300:180}" rx="30" fill="#fff" opacity=".92"/>`+o.words.map(w=>`<g class="rc"><rect x="${-W/2}" y="-36" width="${W}" height="72" rx="18" fill="#ff7a45"/>${tx(0,9,Math.min(26,Math.floor(W*1.55/w.length)),w,'#fff',700)}</g>`).join(''));const RC=[...panel.querySelectorAll('.rc')];const pp={o:0};
 const SD=o.sudsy?sudsy(root,o.sudsy):null;
 const C=confetti(root);
 const rs=o.words.map(()=>({s:0}));
 const a=b.say(o.intro);b.to(J,{ua:-165,fa:-10,jump:40},.4,a+.2,'out').to(J,{jump:0},.35,a+.6,'in').fx('cheer',a+.2).set(C.st,{cf:a+.2},a+.2).to(pp,{o:1},.4,a+1.6);
 for(let k=0;k<n;k++){const at=b.c;b.to(rs[k],{s:1},.35,at,'back');b.say(o.ids[k],at,.25)}
 (o.outro||[]).forEach((id,k,arr)=>{const e=b.say(id,b.c+.3);if(k===arr.length-1){const d=dur(id);b.to(J,{ua:-150,fa:-20,wave:1},.4,e+.5).to(R,{hop:1},.2,e+.6).to(R,{spin:360},1.2,e+d-.6,'io').fx('sparkle',e+d-.6).set(C.st,{cf:e+d-.6},e+d-.6).to(J,{jump:40,wave:0},.3,e+d-.6,'out').to(J,{jump:0},.3,e+d-.3,'in').to(R,{hop:0},.2,e+d+.6).wait(1.6)}});
 const x0=600-(per-1)*(W+12)/2;
 return t=>{drawRoom(t);op(panel,pp.o);RC.forEach((g2,k)=>{const row=k<per?0:1,col=row?k-per:k;setT(g2,`translate(${x0+col*(W+12)} ${n>per?(row?250:130):130}) scale(${rs[k].s})`)});if(SD)SD.draw(t);C.draw()}}}}

/* ---------- tricky moments (shared by the social-story lessons) ---------- */
/* a classroom: window, whiteboard, clock. Desks (desk()) and classmates (kid()) go on top */
function classroomBG(){
 let boards='';for(let y=740;y<900;y+=40)boards+=`<line x1="0" y1="${y}" x2="1600" y2="${y}"/>`;
 return `<rect width="1600" height="900" fill="#fdf1dc"/><rect y="560" width="1600" height="160" fill="#f6e2c2"/><rect y="552" width="1600" height="12" fill="#fff"/>
 <rect y="720" width="1600" height="180" fill="#c9a37b"/><g stroke="rgba(110,60,20,.12)" stroke-width="3">${boards}</g><rect y="712" width="1600" height="14" fill="#fff"/>
 <g transform="translate(50 120)"><rect width="240" height="280" rx="12" fill="#fff"/><rect x="14" y="14" width="212" height="252" rx="6" fill="url(#gGlass)"/><path d="M120 14V266M14 140H226" stroke="#fff" stroke-width="9"/></g>
 <g transform="translate(420 90)"><rect width="700" height="310" rx="14" fill="#9fb0bb"/><rect x="14" y="14" width="672" height="282" rx="8" fill="#fff"/><rect x="40" y="300" width="620" height="14" rx="6" fill="#9fb0bb"/><rect x="420" y="290" width="60" height="12" rx="5" fill="#2563eb"/><rect x="500" y="290" width="60" height="12" rx="5" fill="#d64045"/>
  ${tx(220,150,88,'2 + 3 = 5','#2563eb',800)}${tx(520,120,40,'Monday','#3fae7c',700)}<path d="M450 200 Q520 170 600 210 T 640 250" stroke="#ff7a45" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="520" cy="240" r="22" fill="#ffc928"/></g>
 <g transform="translate(355 150) scale(.75)"><circle r="62" fill="#fff" stroke="#2563eb" stroke-width="10"/><path d="M0 0 V-38 M0 0 L28 14" stroke="#11313a" stroke-width="9" stroke-linecap="round"/><circle r="7" fill="#11313a"/></g>
 <g transform="translate(1460 300)"><rect x="-80" width="160" height="260" rx="10" fill="#b5835a"/>${[0,1,2].map(k=>`<rect x="-66" y="${20+k*80}" width="132" height="60" rx="4" fill="#c99566"/>`).join('')}${[0,1,2,3,4].map(k=>`<rect x="${-60+k*24}" y="30" width="18" height="50" rx="3" fill="${['#d64045','#2563eb','#3fae7c','#ffc928','#8a5cf6'][k]}"/>`).join('')}</g>`;
}
/* the front of a school desk (drawn after the child, so it hides the legs) */
function desk(x,y=560,w=320){return `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="24" rx="8" fill="#e0b27e"/><rect x="0" y="18" width="${w}" height="10" fill="rgba(80,40,10,.15)"/><rect x="14" y="24" width="18" height="${720-y-24}" rx="6" fill="#8aa0ad"/><rect x="${w-32}" y="24" width="18" height="${720-y-24}" rx="6" fill="#8aa0ad"/><rect x="30" y="-12" width="120" height="14" rx="3" fill="#fff"/><rect x="40" y="-22" width="90" height="12" rx="3" fill="#7fc8ea"/></g>`}
/* a classmate seen from the side at a desk: simple shapes, no face detail */
function kid(x,y=560,top='#3fae7c',hair='#2a1a10',skin='#e8b48a'){return `<g transform="translate(${x} ${y})"><rect x="-40" y="-150" width="80" height="150" rx="34" fill="${top}"/><circle cx="0" cy="-196" r="50" fill="${skin}"/><path d="M-52 -196 Q-56 -256 0 -254 Q50 -252 50 -214 Q20 -232 -16 -226 Q-40 -220 -52 -196Z" fill="${hair}"/><circle cx="26" cy="-198" r="6" fill="#24313b"/><path d="M14 -170 Q26 -164 36 -172" stroke="#7a2e2a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 -110 L110 -40" stroke="${top}" stroke-width="30" stroke-linecap="round"/></g>`}
/* ear defenders on Jay's head; returns the group (set its opacity) */
function earDefenders(J){const h=J.g.querySelector('.j-head');const g=document.createElementNS(NS,'g');
 g.innerHTML='<path d="M-84 -62 C-100 -170 30 -200 58 -142" stroke="#2b2f38" stroke-width="16" fill="none" stroke-linecap="round"/><ellipse cx="-74" cy="-58" rx="30" ry="38" fill="#ff7a45" stroke="#2b2f38" stroke-width="6"/><ellipse cx="-80" cy="-58" rx="12" ry="20" fill="rgba(0,0,0,.15)"/>';
 h.appendChild(g);return g}
/* a car on the road, cut away so Jay shows through the back window and a grown-up through the front.
   carScene(root,{jay,adult}) -> {J,P,S,draw}; S.v = road speed, S.sign = 0..1 motorway sign slides in */
function carScene(root,o={}){
 root.innerHTML=`<rect width="1600" height="900" fill="#bfe6ff"/><circle cx="1380" cy="140" r="70" fill="#ffe27a"/>
 <path d="M0 560 Q200 470 420 540 T 860 520 T 1300 540 T 1600 520 V700 H0Z" fill="#9ad8a0"/><rect y="700" width="1600" height="200" fill="#5b6470"/><rect y="700" width="1600" height="10" fill="#7e8794"/>`;
 const far=addG(root,'');let trees='';for(let k=0;k<8;k++)trees+=`<g transform="translate(${k*260} 0)"><rect x="-8" y="560" width="16" height="70" fill="#8a5a33"/><circle cy="540" r="46" fill="#3fae7c"/><circle cx="-24" cy="560" r="30" fill="#36a070"/></g>`;far.innerHTML=trees;
 const lines=addG(root,Array.from({length:10},(_,k)=>`<rect x="${k*220}" y="820" width="120" height="14" rx="6" fill="#fff"/>`).join(''));
 const sign=addG(root,`<rect x="-6" y="380" width="14" height="330" fill="#9aa6b2"/><rect x="-170" y="230" width="340" height="170" rx="16" fill="#1f8f4e" stroke="#fff" stroke-width="6"/>${tx(0,290,40,'SERVICES','#fff',800)}<g transform="translate(-90 352) scale(.5)">${toiletIcon(1,'#fff')}</g>${tx(50,368,34,'1 mile','#fff',700)}`);
 const P=person(root,Object.assign({x:960,y:770,s:.5,f:1,badge:0,shirt:'#8a5cf6',hair:'#1b1410',talk:1},o.adult||{}));
 const J=jay(root,Object.assign({x:560,y:620,s:.7,f:1,th:0,sh:88,pu:1,ua:-30,fa:-50,mouth:'smile'},o.jay||{}));
 const body=addG(root,`<path fill-rule="evenodd" fill="#e5484d" d="M180 768 L180 570 Q190 520 250 512 L400 500 Q470 300 560 292 L1060 292 Q1150 300 1240 492 L1390 520 Q1440 532 1440 600 L1440 720 Z M450 500 L545 316 L790 316 L790 500 Z M820 500 L820 316 L1040 316 Q1100 320 1190 500 Z"/>
  <path d="M180 640 H1440" stroke="rgba(0,0,0,.12)" stroke-width="6"/><path d="M800 300 V700" stroke="rgba(0,0,0,.18)" stroke-width="6"/><rect x="700" y="560" width="60" height="12" rx="6" fill="#fff" opacity=".7"/><rect x="1080" y="560" width="60" height="12" rx="6" fill="#fff" opacity=".7"/>
  <rect x="1400" y="560" width="44" height="30" rx="8" fill="#ffe27a"/><rect x="176" y="560" width="30" height="30" rx="8" fill="#ff9e9e"/>`);
 const wh=addG(root,[380,1240].map(x=>`<g transform="translate(${x} 724)"><circle r="76" fill="#2b2f38"/><circle r="38" fill="#cfd8de"/><g class="sp"><path d="M-34 0 H34 M0 -34 V34" stroke="#9aa6b2" stroke-width="8"/></g></g>`).join(''));const SP=[...wh.querySelectorAll('.sp')];
 const S={v:1,sign:0,dist:0,bump:1};let lt=null;
 const draw=t=>{const dt=lt===null?0:Math.min(.05,Math.max(0,t-lt));lt=t;S.dist+=dt*S.v;const d=S.dist;
  setT(far,`translate(${-((d*160)%260)} 0)`);setT(lines,`translate(${-((d*700)%220)} 0)`);SP.forEach(s=>setT(s,`rotate(${-d*400})`));
  setT(sign,`translate(${1900-S.sign*560} 0)`);
  const bb=RM?0:Math.sin(t*14)*2*S.v*S.bump;setT(body,`translate(0 ${bb})`);J.y=(o.jay&&o.jay.y||620)+bb;P.y=770+bb;P.draw(t);J.draw(t)};
 return{J,P,S,draw};
}
/* the tiny toilet on a train: metal walls, a rail, a window with fields rushing by. The whole room sways (S.sway) */
function trainLoo(root,o={}){
 const wrap=addG(root,'');
 wrap.innerHTML=`<rect x="-100" y="-100" width="1800" height="1100" fill="#cfd8de"/>
 <g transform="translate(160 120)"><rect width="420" height="260" rx="40" fill="#9aa6b2"/><rect x="18" y="18" width="384" height="224" rx="30" fill="#bfe6ff"/><g class="fields" clip-path="url(#trW)"></g></g>
 <defs><clipPath id="trW"><rect x="18" y="18" width="384" height="224" rx="30"/></clipPath></defs>
 <rect y="760" width="1600" height="140" fill="#8a96a2"/><rect y="752" width="1600" height="10" fill="#6f7c88"/>
 <path d="M120 480 H360" stroke="url(#gChrome)" stroke-width="22" stroke-linecap="round"/><rect x="130" y="470" width="16" height="40" rx="6" fill="#aab6bf"/><rect x="334" y="470" width="16" height="40" rx="6" fill="#aab6bf"/>
 <g><rect x="1180" y="100" width="300" height="660" rx="10" fill="#aab6bf"/><rect x="1180" y="100" width="30" height="660" fill="rgba(0,0,0,.08)"/><rect x="1230" y="420" width="16" height="70" rx="8" fill="#dfe6ea"/>
 <rect x="1226" y="330" width="90" height="44" rx="10" fill="#22313a"/><rect class="lockInd" x="1234" y="337" width="74" height="30" rx="7" fill="#3fbf6a"/><rect class="lockBolt" x="1236" y="344" width="30" height="16" rx="5" fill="#dfe6ea"/></g>
 <g transform="translate(500 380)"><rect x="-26" y="-60" width="52" height="40" rx="8" fill="#9aa6b2"/><path d="M-60 -20 H60 V0 H-60Z" fill="#dfe6ea"/>${tx(0,-30,22,'FLUSH','#fff',800)}</g>`+toiletSVG();
 const lidG=document.createElementNS(NS,'g');wrap.appendChild(lidG);lidG.innerHTML=lidSVG();const lid=lidG.firstChild;
 const fields=wrap.querySelector('.fields');fields.innerHTML=`<g class="fl">${Array.from({length:6},(_,k)=>`<path d="M${k*200} 242 L${k*200+60} 150 L${k*200+130} 242Z" fill="#9ad8a0"/><rect x="${k*200+150}" y="190" width="10" height="52" fill="#8a5a33"/><circle cx="${k*200+155}" cy="180" r="24" fill="#3fae7c"/>`).join('')}</g>`;const FL=fields.firstChild;
 const ind=wrap.querySelector('.lockInd'),bolt=wrap.querySelector('.lockBolt');
 const J=jay(wrap,Object.assign({x:820,...STAND,f:-1,mouth:'smile'},o.j||{}));
 const L={lock:0,a:-7};const S={sway:1};
 const draw=t=>{setT(wrap,`rotate(${RM?0:Math.sin(t*2.2)*1.2*S.sway} 800 800) translate(${RM?0:Math.sin(t*3.1)*6*S.sway} 0)`);setT(FL,`translate(${-((t*260)%200)} 0)`);
  ind.setAttribute('fill',L.lock>.5?'#e5484d':'#3fbf6a');bolt.setAttribute('x',1236+L.lock*36);setT(lid,`translate(494 570) rotate(${L.a})`);J.draw(t)};
 return{J,L,S,draw,wrap};
}

/* ---------- audio ---------- */
let ctx=null,bufs={},envs={},musicBuf=null,vbus,an,abuf,mbus,sbus,musicOn=true,live=[],voiceActive=0,waterNode=null,vlist=[];
const now=()=>REC?renderT:ctx.currentTime;
function b64buf(s){const b=atob(s.split(',')[1]);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function decode(s){return new Promise(res=>{try{ctx.decodeAudioData(b64buf(s),bf=>res(bf),()=>res(null))}catch(e){res(null)}})}
function envOf(bf){const d=bf.getChannelData(0),step=Math.floor(bf.sampleRate/50),out=[];for(let i=0;i<d.length;i+=step){let s=0;for(let j=i;j<Math.min(d.length,i+step);j+=4)s+=d[j]*d[j];out.push(Math.sqrt(s/(step/4)))}return out}
async function setupAudio(AC){
 vbus=ctx.createGain();vbus.connect(ctx.destination);if(!REC){an=ctx.createAnalyser();an.fftSize=512;abuf=new Float32Array(an.fftSize);vbus.connect(an)}
 mbus=ctx.createGain();mbus.gain.value=musicOn&&(playing||REC)?.16:0;mbus.connect(ctx.destination);sbus=ctx.createGain();sbus.gain.value=.35;sbus.connect(ctx.destination);
 const ids=Object.keys(CL);let done=0;
 await Promise.all(ids.map(async id=>{bufs[id]=await decode(CL[id].s);if(id.includes('~'))bufs[id]=alignPiece(bufs[id],CL[id]);if(REC&&bufs[id])envs[id]=envOf(bufs[id]);done++;if(!REC)$('startTxt').textContent='Loading '+Math.round(done/ids.length*100)+'%'}));
 if(window.MUSIC)musicBuf=await decode(window.MUSIC);
 if(musicBuf){const m=ctx.createBufferSource();m.buffer=musicBuf;m.loop=true;m.loopStart=.05;m.loopEnd=Math.min(musicBuf.duration,21.868);m.connect(mbus);m.start(0)}
 if(!REC)$('startTxt').textContent=T('Watch');
}
async function initAudio(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();await setupAudio();if(typeof loadName==='function')await loadName()}
function voice(id){if(!REC&&named(id)){seq(CL[id].n);return}if(!ctx||!bufs[id])return;const s=ctx.createBufferSource();s.buffer=bufs[id];s.connect(vbus);s.start(now());live.push(s);
 if(REC){vlist.push({id,t0:renderT,end:renderT+bufs[id].duration});return}
 voiceActive++;duck();s.onended=()=>{voiceActive=Math.max(0,voiceActive-1);duck();live=live.filter(x=>x!==s)}}
function duck(){if(!mbus)return;mbus.gain.setTargetAtTime(musicOn&&(playing||REC)?(voiceActive>0?.06:.16):0,now(),.15)}
function stopVoices(){live.forEach(s=>{try{s.onended=null;s.stop(now())}catch(e){}});live=[];if(REC)vlist=vlist.map(v=>({...v,end:Math.min(v.end,renderT)}));voiceActive=0;if(ctx)duck();stopWater()}
function noise(d){const n=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*d)),ctx.sampleRate);const a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=ctx.createBufferSource();s.buffer=n;return s}
function env(g,t,a,peak,dcy){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dcy)}
function tone(f1,f2,d,type='sine',v=.5,delay=0){const t=now()+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,.01,v,d);o.connect(g);g.connect(sbus);o.start(t);o.stop(t+d+.05)}
function nz(d,ftype,f1,f2,v,delay=0,q=1){const t=now()+delay,s=noise(d),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type=ftype;f.Q.value=q;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,.02,v,d);s.connect(f);f.connect(g);g.connect(sbus);s.start(t);s.stop(t+d+.05)}
function stopWater(){if(waterNode){try{waterNode.stop(now())}catch(e){}waterNode=null}}
function sfx(n){if(!ctx||(!REC&&ctx.state!=='running'))return;
 if(n==='pop')tone(300,900,.14,'sine',.6);
 if(n==='tick')tone(1200,900,.06,'triangle',.35);
 if(n==='rip'){nz(.35,'bandpass',800,3500,.9,0,2);nz(.2,'highpass',2000,4000,.4,.08)}
 if(n==='swish')nz(.3,'bandpass',600,2400,.5,0,1.5);
 if(n==='plop'){tone(700,140,.22,'sine',.7);nz(.15,'lowpass',1500,400,.3,.03)}
 if(n==='boing')tone(180,420,.3,'triangle',.4);
 if(n==='ding'){tone(1320,1320,.6,'sine',.35);tone(1760,1760,.8,'sine',.25,.12)}
 if(n==='sparkle')[1568,1976,2349,3136].forEach((f,k)=>tone(f,f,.25,'sine',.18,k*.07));
 if(n==='cheer')[523,659,784,1047].forEach((f,k)=>tone(f,f,.35,'triangle',.25,k*.09));
 if(n==='zip')nz(.5,'bandpass',900,3000,.35,0,4);
 if(n==='clack'){tone(220,120,.12,'square',.25);nz(.08,'highpass',1500,1500,.3)}
 if(n==='squirt')nz(.25,'bandpass',1500,500,.5,0,3);
 if(n==='flush'){nz(2.4,'lowpass',2400,300,.9,0,.8);nz(1.6,'bandpass',500,1500,.35,.3,1)}
 if(n==='water'){stopWater();const s=noise(2);s.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;f.Q.value=.6;const g=ctx.createGain();g.gain.value=.18;s.connect(f);f.connect(g);g.connect(sbus);s.start(now());waterNode=s}
 if(n==='trickle'){stopWater();const s=noise(2);s.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=3200;f.Q.value=2.5;const g=ctx.createGain();g.gain.value=.12;s.connect(f);f.connect(g);g.connect(sbus);s.start(now());waterNode=s}
 if(n==='waterOff')stopWater();
 if(n==='rumble'){tone(70,55,.5,'sine',.8);tone(90,60,.4,'triangle',.4,.35);tone(65,50,.5,'sine',.6,.7)}
 if(n==='click')tone(1800,1200,.04,'square',.2);
 if(n==='door'){tone(160,90,.18,'triangle',.5);nz(.12,'lowpass',900,300,.35,.02)}
 if(n==='step'){tone(140,90,.07,'sine',.35)}
 if(n==='inhale')nz(1.4,'bandpass',600,1400,.18,0,.8);
 if(n==='exhale')nz(1.8,'bandpass',1200,500,.2,0,.8);
 if(n==='dryer'){nz(2.4,'bandpass',700,900,.55,0,.6);nz(2.4,'lowpass',400,300,.5,0,.7)}
 if(n==='bigflush'){nz(1.2,'lowpass',3000,800,1,0,.7);nz(2.6,'lowpass',2000,300,.9,.2,.8);tone(90,50,.8,'sine',.6)}
 if(n==='vibrate'){[0,.42].forEach(d=>{tone(168,164,.3,'triangle',.5,d);tone(84,82,.3,'sine',.5,d);nz(.3,'lowpass',420,380,.12,d)})}
 if(n==='switch'){nz(.03,'bandpass',2600,1800,.5,0,1.2);tone(320,180,.05,'triangle',.3,.012)}
 if(n==='bookdown'){nz(.09,'lowpass',700,220,.6);tone(120,70,.1,'sine',.35)}
 if(n==='buzz'){[0,.25].forEach(d=>tone(150,150,.18,'sawtooth',.18,d))}
 if(n==='knock'){[0,.2,.4].forEach(d=>{tone(170,110,.09,'triangle',.6,d);nz(.06,'lowpass',900,400,.35,d)})}
}
function sfxLive(n){if(playing||REC)sfx(n)}
function caption(t){$('cap').textContent=t}

/* ---------- player ---------- */
const L=window.LESSON;
/* ---- close-up: Jay's face in the mirror, brushing teeth zone by zone ---- */
const BZ=[{o:0,bx:20,by:105,bd:0,row:0},{o:1,bx:0,by:96,bd:-1,row:0},{o:0,bx:20,by:134,bd:0,row:1},{o:1,bx:0,by:144,bd:1,row:1},{o:1,bx:-58,by:144,bd:1,row:2}];
function brushFace(parent,{x=560,y=400,s=1,shirt='var(--top)'}={}){
 const g=addG(parent,`<g class="bf-body"><rect x="-55" y="190" width="110" height="90" fill="var(--skin)"/><path d="M-60 222 Q0 262 60 222" stroke="rgba(150,70,30,.18)" stroke-width="10" fill="none"/><path d="M-330 520 Q-320 270 -70 250 Q0 290 70 250 Q320 270 330 520Z" fill="${shirt}"/></g>
 <circle cx="-222" cy="20" r="42" fill="var(--skin)"/><circle cx="222" cy="20" r="42" fill="var(--skin)"/>
 <ellipse rx="222" ry="242" fill="var(--skin)"/>
 <path d="M-218 -40 C-236 -200 -110 -262 0 -262 C110 -262 236 -200 218 -40 C196 -110 150 -150 90 -150 C60 -175 -40 -178 -70 -150 C-130 -150 -190 -120 -218 -40Z" fill="#4a2f1d"/><path d="M-12 -258 C-26 -300 12 -318 30 -300 C12 -296 6 -280 10 -258Z" fill="#4a2f1d"/>
 <g class="bf-eyes">${[-82,82].map(ex=>`<g transform="translate(${ex} -28)"><ellipse rx="34" ry="40" fill="#fff"/><circle cy="4" r="25" fill="#7a4a28"/><circle cy="4" r="14" fill="#1b1410"/><circle cx="9" cy="-7" r="8" fill="#fff"/><circle cx="-6" cy="13" r="3.5" fill="#fff"/></g>`).join('')}</g>
 ${[-82,82].map(ex=>`<circle cx="${ex}" cy="-28" r="56" fill="rgba(255,255,255,.12)" stroke="#2b2b3a" stroke-width="9"/>`).join('')}<path d="M-26 -32 Q0 -46 26 -32" stroke="#2b2b3a" stroke-width="9" fill="none"/><path d="M-138 -36 L-200 -48 M138 -36 L200 -48" stroke="#2b2b3a" stroke-width="9" stroke-linecap="round"/>
 <path d="M-120 -104 Q-82 -122 -44 -104 M44 -104 Q82 -122 120 -104" stroke="#4a2f1d" stroke-width="11" fill="none" stroke-linecap="round"/>
 <ellipse cy="42" rx="16" ry="11" fill="rgba(150,70,30,.18)"/><ellipse cx="-150" cy="70" rx="34" ry="20" fill="#ff8a80" opacity=".45"/><ellipse cx="150" cy="70" rx="34" ry="20" fill="#ff8a80" opacity=".45"/>
 <g class="bf-mouth"></g><g class="bf-hi"></g><g class="bf-brush"></g>`);
 const q=c=>g.querySelector(c),mouth=q('.bf-mouth'),hi=q('.bf-hi'),br=q('.bf-brush');
 const S={x,y,s,o:0,c:1,bx:150,by:330,bd:-1,paste:0,scrub:0,row:-1,show:1,glow:0};
 const teeth=(y0,h,n=8,w=150)=>{let p='';const tw=w*2/n;for(let i=0;i<n;i++){const cx=-w+tw*i;const k=Math.abs(i-(n-1)/2)/(n/2);p+=`<rect x="${cx+1.5}" y="${y0+k*3}" width="${tw-3}" height="${h-k*6}" rx="6" fill="#fff"/>`}return p};
 function drawMouth(){if(S.c){mouth.innerHTML='<path d="M-80 100 Q0 160 80 100" stroke="#7a2e2a" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M-92 92 Q-86 102 -78 104 M92 92 Q86 102 78 104" stroke="#7a2e2a" stroke-width="8" fill="none" stroke-linecap="round"/>';hi.innerHTML='';return}const o=S.o,h=64+o*70,top=120-h/2,bot=120+h/2,w=150+o*6;
  let m=`<path d="M${-w-14} ${top+10} Q0 ${top-14} ${w+14} ${top+10} Q${w+22} ${bot-6} 0 ${bot+8} Q${-w-22} ${bot-6} ${-w-14} ${top+10}Z" fill="#7a2e2a"/>`;
  if(o>.25)m+=`<ellipse cy="${bot-18}" rx="${90*o}" ry="${28*o}" fill="#e46a6a"/>`;
  m+=teeth(top+4,26,8,w-8)+teeth(bot-30,26,8,w-12);
  m+=`<path d="M${-w-14} ${top+10} Q0 ${top-14} ${w+14} ${top+10} Q${w+22} ${bot-6} 0 ${bot+8} Q${-w-22} ${bot-6} ${-w-14} ${top+10}Z" fill="none" stroke="#c9625e" stroke-width="10" stroke-linejoin="round"/>`;
  mouth.innerHTML=m;
  if(S.row>=0&&S.glow>0){const ry=S.row===0?top+4:bot-30;const xs=S.row===2?[-w+4,-40]:[-w+2,w-2];hi.innerHTML=`<rect x="${xs[0]-8}" y="${ry-8}" width="${xs[1]-xs[0]+16}" height="42" rx="16" fill="none" stroke="#3fae7c" stroke-width="7" opacity="${S.glow}"/>`}else hi.innerHTML=''}
 function drawBrush(t){if(!S.show){br.innerHTML='';return}
  const dx=S.scrub&&!RM?Math.sin(t*15)*12:0,dy=S.scrub&&!RM?Math.cos(t*15)*4:0,bx=S.bx+dx,by=S.by+dy,bd=S.bd;
  let h=`<g transform="translate(${bx} ${by})">`;
  h+=`<path d="M40 0 L330 70" stroke="#3f7cf4" stroke-width="24" stroke-linecap="round"/><path d="M70 2 L300 58" stroke="#7fb0ff" stroke-width="6" stroke-linecap="round"/>`;
  if(bd===0)h+=`<rect x="-48" y="-20" width="100" height="40" rx="14" fill="#3f7cf4"/><path d="M-36 -6 H40 M-36 6 H40" stroke="#7fb0ff" stroke-width="5" stroke-linecap="round"/>`;
  else{const sy=bd<0?-30:12;h+=`<rect x="-48" y="-12" width="100" height="24" rx="10" fill="#3f7cf4"/><rect x="-42" y="${sy}" width="88" height="18" rx="4" fill="#fff"/>${[...Array(7)].map((_,i)=>`<path d="M${-36+i*12.5} ${sy} v18" stroke="#9fdcf2" stroke-width="4"/>`).join('')}`;
   if(S.paste>0)h+=`<g transform="translate(2 ${bd<0?sy-10:sy+28}) scale(${S.paste})"><ellipse rx="22" ry="13" fill="#7fe0c8"/><ellipse cx="-6" cy="-4" rx="8" ry="4" fill="#d6fff4"/></g>`}
  h+=`<g transform="translate(300 64)"><path d="M10 30 L240 330" stroke="${shirt}" stroke-width="110" stroke-linecap="round"/><circle r="50" fill="var(--skin)"/><path d="M-36 -20 Q-10 -48 24 -36" stroke="rgba(150,70,30,.25)" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-40 4 H10 M-38 24 H12" stroke="rgba(150,70,30,.22)" stroke-width="6" stroke-linecap="round"/></g></g>`;
  br.innerHTML=h}
 return{g,S,zone(b,k,at,d=.5){const z=BZ[k];b.set(S,{c:0},at);b.to(S,{o:z.o,bx:z.bx,by:z.by,glow:1},d,at,'io').set(S,{bd:z.bd,row:z.row},at+d*.5)},
  draw(t){setT(g,`translate(${S.x} ${S.y}) scale(${S.s})`);drawMouth();drawBrush(t)}}}
/* ---------- picture answers for the play-along questions ---------- */
const icons=(()=>{const ic=(bg,b)=>`<svg viewBox="-34 0 268 150" aria-hidden="true"><rect x="-34" width="268" height="150" fill="${bg}"/>${b}</svg>`;
 const tee=(c,extra='')=>`<path d="M60 30 L84 20 Q100 32 116 20 L140 30 L162 58 L142 70 L136 60 V132 H64 V60 L58 70 L38 58Z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="3"/>${extra}`;
 const tap=c=>`<path d="M60 40 H120 Q140 40 140 60 V70 H120 V60 H60Z" fill="#9aa6b2"/><rect x="80" y="24" width="30" height="16" rx="6" fill="${c}"/>`;
 return{
 toilet:ic('#e3f4f1',`<rect x="62" y="20" width="76" height="40" rx="10" fill="#fff" stroke="#9fb7c0" stroke-width="4"/><path d="M48 66 H152 Q150 104 112 110 L118 134 H82 L88 110 Q50 104 48 66Z" fill="#fff" stroke="#9fb7c0" stroke-width="4"/><ellipse cx="100" cy="68" rx="44" ry="9" fill="#cfe7ef"/>`),
 cookie:ic('#fff4e0',`<circle cx="100" cy="75" r="50" fill="#d79a52"/><circle cx="80" cy="60" r="8" fill="#5b3a1e"/><circle cx="118" cy="70" r="7" fill="#5b3a1e"/><circle cx="92" cy="96" r="7" fill="#5b3a1e"/><circle cx="122" cy="98" r="5" fill="#5b3a1e"/>`),
 yes:ic('#e6f6ea',`<path d="M62 128 V74 H84 L108 26 Q124 26 122 46 L116 70 H150 Q164 72 160 88 L150 120 Q146 130 134 130 Z" fill="#ffc928" stroke="#d99a00" stroke-width="5" stroke-linejoin="round"/><rect x="38" y="72" width="26" height="60" rx="6" fill="#3fae7c"/>`),
 no:ic('#fde8e8',`<circle cx="100" cy="75" r="52" fill="#d64045"/><path d="M76 51 L124 99 M124 51 L76 99" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`),
 sad:ic('#fde8e8',`<circle cx="100" cy="75" r="52" fill="#ffd36b"/><circle cx="82" cy="64" r="7" fill="#11313a"/><circle cx="118" cy="64" r="7" fill="#11313a"/><path d="M76 104 Q100 84 124 104" stroke="#11313a" stroke-width="7" fill="none" stroke-linecap="round"/>`),
 smile:ic('#e6f6ea',`<circle cx="100" cy="75" r="52" fill="#ffd36b"/><circle cx="82" cy="64" r="7" fill="#11313a"/><circle cx="118" cy="64" r="7" fill="#11313a"/><path d="M74 88 Q100 112 126 88" stroke="#11313a" stroke-width="7" fill="none" stroke-linecap="round"/>`),
 star:ic('#fff6d6',`<path d="M100 16l17 37 40 4-30 27 9 40-36-21-36 21 9-40-30-27 40-4z" fill="#ffc928" stroke="#e0a400" stroke-width="5" stroke-linejoin="round"/>`),
 none:ic('#eef1f4',`<circle cx="100" cy="75" r="46" fill="none" stroke="#9aa6b2" stroke-width="10"/><path d="M68 107 L132 43" stroke="#9aa6b2" stroke-width="10" stroke-linecap="round"/>`),
 watch:ic('#eef4ff',`<rect x="80" y="6" width="40" height="138" rx="12" fill="#2b2f38"/><rect x="62" y="38" width="76" height="76" rx="20" fill="#2b2f38"/><rect x="70" y="46" width="60" height="60" rx="14" fill="#9fd3ff"/><circle cx="100" cy="76" r="14" fill="#fff"/>`),
 wait:ic('#f1ecfa',`<circle cx="70" cy="48" r="22" fill="#d9a37a"/><path d="M36 140 Q36 80 70 76 Q104 80 104 140Z" fill="#2f9e6e"/><circle cx="148" cy="66" r="34" fill="#fff" stroke="#6b5aa6" stroke-width="7"/><path d="M148 66 V44 M148 66 L164 74" stroke="#6b5aa6" stroke-width="7" stroke-linecap="round"/>`),
 game:ic('#eef4ff',`<path d="M40 60 Q40 40 64 40 H136 Q160 40 160 60 L170 110 Q172 126 156 126 Q146 126 136 110 H64 Q54 126 44 126 Q28 126 30 110Z" fill="#3a4250"/><path d="M66 64 V92 M52 78 H80" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="128" cy="70" r="7" fill="#ff7a45"/><circle cx="144" cy="86" r="7" fill="#3fae7c"/>`),
 clock:ic('#eef4ff',`<circle cx="100" cy="75" r="56" fill="#fff" stroke="#2563eb" stroke-width="9"/><path d="M100 75 V38 M100 75 L126 88" stroke="#11313a" stroke-width="8" stroke-linecap="round"/>`),
 bed:ic('#eef1fb',`<rect x="26" y="40" width="18" height="96" rx="6" fill="#7a4a28"/><rect x="156" y="70" width="18" height="66" rx="6" fill="#7a4a28"/><rect x="40" y="84" width="124" height="30" fill="#8fb8f5"/><ellipse cx="66" cy="78" rx="22" ry="12" fill="#fff"/><circle cx="66" cy="66" r="14" fill="#e8b48a"/><text x="130" y="56" font-size="26" font-weight="800" fill="#6b5aa6" font-family="Lexend,sans-serif">z z</text>`),
 screen:ic('#eef4ff',`<rect x="34" y="24" width="132" height="84" rx="10" fill="#2b2f38"/><rect x="42" y="32" width="116" height="68" rx="4" fill="#57b0ff"/><rect x="88" y="108" width="24" height="16" fill="#2b2f38"/><rect x="66" y="124" width="68" height="8" rx="4" fill="#2b2f38"/>`),
 soap:ic('#e8f6ff',`<rect x="62" y="58" width="76" height="76" rx="18" fill="#7fd1c3"/><rect x="90" y="30" width="20" height="30" fill="#9aa6b2"/><path d="M90 30 H132" stroke="#9aa6b2" stroke-width="10" stroke-linecap="round"/><circle cx="150" cy="56" r="12" fill="#fff" stroke="#9fd3ff" stroke-width="4"/><circle cx="160" cy="88" r="8" fill="#fff" stroke="#9fd3ff" stroke-width="4"/>`),
 drop:ic('#e8f6ff',`<path d="M100 22 Q140 76 140 96 A40 40 0 0 1 60 96 Q60 76 100 22Z" fill="#57b0ff"/>`),
 hot:ic('#fde8e8',tap('#d64045')+`<path d="M78 82 Q70 100 82 112 M100 82 Q92 100 104 112 M122 82 Q114 100 126 112" stroke="#d64045" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M82 128 Q100 108 118 128" fill="#ff7a45"/>`),
 warm:ic('#e6f6ea',tap('#3fae7c')+`<path d="M86 80 v10 M100 84 v14 M114 80 v10 M93 102 v12 M107 102 v12" stroke="#57b0ff" stroke-width="6" stroke-linecap="round"/>`),
 down:ic('#e6f6ea',`<path d="M100 20 V112 M64 80 L100 118 L136 80" stroke="#3fae7c" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
 up:ic('#fde8e8',`<path d="M100 130 V38 M64 70 L100 32 L136 70" stroke="#d64045" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
 paper3:ic('#f4f7f8',[0,1,2].map(i=>`<rect x="${40+i*42}" y="44" width="36" height="62" rx="4" fill="#fff" stroke="#9fb7c0" stroke-width="4"/>`).join('')+`<text x="100" y="138" font-size="26" font-weight="800" text-anchor="middle" fill="#11313a" font-family="Lexend,sans-serif">1 2 3</text>`),
 pile:ic('#fde8e8',[...Array(9)].map((_,i)=>`<rect x="${30+(i%5)*30+(i>4?15:0)}" y="${i>4?40:70}" width="44" height="56" rx="6" fill="#fff" stroke="#c9b8b8" stroke-width="3" transform="rotate(${(i*37)%30-15} ${52+(i%5)*30} ${i>4?68:98})"/>`).join('')),
 undies:ic('#eef4ff',`<path d="M50 40 H150 V62 Q128 70 116 110 H84 Q72 70 50 62Z" fill="#fff" stroke="#9fb7c0" stroke-width="5" stroke-linejoin="round"/>`),
 pants:ic('#eef1f4',`<path d="M62 20 H138 L148 132 H112 L100 60 L88 132 H52Z" fill="#2f4572"/><rect x="62" y="20" width="76" height="12" fill="#263a61"/>`),
 lock:ic('#e6f6ea',`<rect x="58" y="66" width="84" height="66" rx="12" fill="#3fae7c"/><path d="M74 66 V46 A26 26 0 0 1 126 46 V66" stroke="#3fae7c" stroke-width="12" fill="none"/><circle cx="100" cy="96" r="9" fill="#fff"/>`),
 open:ic('#fde8e8',`<rect x="56" y="14" width="88" height="124" fill="#11313a"/><path d="M56 14 L110 26 V150 L56 138Z" fill="#b07a4a"/><circle cx="100" cy="86" r="5" fill="#ffd36b"/>`),
 sign:ic('#e8efff',`<rect x="30" y="34" width="140" height="82" rx="14" fill="#1f4fbf"/><g transform="translate(78 96) scale(.48)">${manIcon('#fff')}</g><g transform="translate(122 96) scale(.48)">${womanIcon('#fff')}</g>`),
 exit:ic('#e9f7ee',`<rect x="30" y="44" width="140" height="62" rx="10" fill="#1f8f4e"/><text x="100" y="88" font-size="34" font-weight="800" text-anchor="middle" fill="#fff" font-family="Lexend,sans-serif">EXIT</text>`),
 ask:ic('#fff6d6',`<path d="M40 30 H160 Q172 30 172 42 V94 Q172 106 160 106 H90 L66 128 L70 106 H40 Q28 106 28 94 V42 Q28 30 40 30Z" fill="#fff" stroke="#ffc928" stroke-width="6"/><text x="100" y="80" font-size="44" font-weight="800" text-anchor="middle" fill="#ff7a45" font-family="Lexend,sans-serif">?</text>`),
 man:ic('#e8efff',`<g transform="translate(100 82) scale(.9)">${manIcon('#2563eb')}</g>`),
 woman:ic('#fde8ee',`<g transform="translate(100 82) scale(.9)">${womanIcon('#d64045')}</g>`),
 green:ic('#e6f6ea',`<rect x="40" y="40" width="120" height="70" rx="14" fill="#fff" stroke="#9aa6b2" stroke-width="4"/><rect x="60" y="56" width="80" height="38" rx="10" fill="#3fae7c"/>`),
 red:ic('#fde8e8',`<rect x="40" y="40" width="120" height="70" rx="14" fill="#fff" stroke="#9aa6b2" stroke-width="4"/><rect x="60" y="56" width="80" height="38" rx="10" fill="#d64045"/>`),
 tagBack:ic('#e6f6ea',tee('#3f7cf4',`<rect x="92" y="24" width="16" height="12" fill="#fff"/><path d="M100 36 V50" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/><text x="100" y="104" font-size="22" font-weight="800" text-anchor="middle" fill="#fff" font-family="Lexend,sans-serif">BACK</text>`)),
 tagFront:ic('#fde8e8',tee('#3f7cf4',`<rect x="92" y="60" width="16" height="12" fill="#fff"/><text x="100" y="104" font-size="22" font-weight="800" text-anchor="middle" fill="#fff" font-family="Lexend,sans-serif">FRONT</text>`)),
 shirt:ic('#e6f6ea',tee('#3fae7c','<path d="M150 20 l6 12 12 2 -9 8 2 12 -11 -6 -11 6 2 -12 -9 -8 12 -2z" fill="#ffc928"/>')),
 dirty:ic('#fde8e8',tee('#9aa6b2','<circle cx="86" cy="84" r="10" fill="#7a5a3a" opacity=".6"/><circle cx="118" cy="104" r="13" fill="#7a5a3a" opacity=".6"/><path d="M150 30 q6 -10 12 0 M160 46 q6 -10 12 0" stroke="#9aa6b2" stroke-width="4" fill="none"/>')),
 shoes:ic('#eef1f4',`<path d="M30 110 Q32 80 60 78 L80 84 Q96 96 100 110Z" fill="#d64045"/><path d="M100 110 Q102 80 130 78 L150 84 Q166 96 170 110Z" fill="#d64045"/><rect x="28" y="108" width="74" height="10" rx="4" fill="#fff"/><rect x="98" y="108" width="74" height="10" rx="4" fill="#fff"/>`),
 tooth:ic('#e8f6ff',`<path d="M70 40 Q100 26 130 40 Q140 70 128 100 Q122 126 114 126 Q108 100 100 100 Q92 100 86 126 Q78 126 72 100 Q60 70 70 40Z" fill="#fff" stroke="#9fb7c0" stroke-width="5"/>`),
 hold:ic('#fde8e8',`<circle cx="100" cy="75" r="52" fill="#ffd36b"/><path d="M80 62 l10 6 M120 62 l-10 6" stroke="#11313a" stroke-width="7" stroke-linecap="round"/><path d="M82 100 H118" stroke="#11313a" stroke-width="7" stroke-linecap="round"/><path d="M40 30 q6 10 0 20 M160 30 q-6 10 0 20" stroke="#57b0ff" stroke-width="6" fill="none"/>`)}})();
const K={NS,$,dur,capOf,clamp,E,RM,PORC,bathBG,closeBG,toiletSVG,lidSVG,padSVG,handUp,handG,tx,setT,op,blinkAt,addG,chip,check,cross,jay,rollie,sudsy,room,sinkBG,confetti,lounge,hallBG,toiletIcon,introScene,recapScene,manIcon,womanIcon,wheelIcon,arrowIcon,toiletSign,mallBG,corridorBG,restroomBG,stallBG,rollieInset,bubble,person,bedroomBG,brushFace,icons,classroomBG,desk,kid,earDefenders,carScene,trainLoo,get talk(){return talkAmp},get playing(){return playing},REC,STAND,SEAT,sfx,sfxLive,get sceneT(){return sceneT}};
const scenes=L.scenes(K);if(I18)scenes.forEach(s=>{if(s.key)s.key=TT(s.key);if(s.label)s.label=T(s.label)});
const NSTEP=scenes.length-2;
const svgRoot=$('root');let cur=0,inst=null,gT=0,lastF=0,started=false,earned=false;
function build(i,root){root.innerHTML='';const tl=TL();const b=B(tl);const draw=scenes[i].build(root,b);trTree(root);if(kidName())root.querySelectorAll('text,tspan').forEach(t=>{if(!t.children.length&&JAYRE.test(t.textContent))t.textContent=withName(t.textContent);JAYRE.lastIndex=0});return{tl,draw}}
function go(i,autoplay){
 document.querySelectorAll('.yt').forEach(e=>e.remove());stopVoices();cur=clamp(i,0,scenes.length-1);inst=build(cur,svgRoot);sceneT=0;caption('');
 const s=scenes[cur];$('pill').textContent=s.key;$('pill').classList.toggle('hide',!s.key);
 $('cnt').textContent=s.label||F('Step {a} of {b}',{a:cur,b:NSTEP});$('cnt').classList.toggle('btn',!!s.label);if(s.label){$('cnt').setAttribute('role','button');$('cnt').tabIndex=0}else{$('cnt').removeAttribute('role');$('cnt').removeAttribute('tabindex')}
 [...$('steps').children].forEach((b2,k)=>{b2.classList.toggle('on',k===cur);b2.classList.toggle('done',k<cur)});
 tstep(inst.tl,0,true);inst.draw(gT);
 if(autoplay)setPlay(true);
}
function setPlay(p){playing=p;$('play').textContent=T(p?'Pause':'Play');if(ctx&&!REC){if(p)ctx.resume();else ctx.suspend();duck()}}
function finish(){stopVoices();setPlay(false);document.querySelectorAll('.yt').forEach(e=>e.remove());caption('');$('start').classList.remove('hide');$('startTxt').textContent=T('Watch again')}
function advance(dt){
 if(playing&&inst){sceneT+=dt;gT+=dt;tstep(inst.tl,sceneT,false)}
 if(REC){let amp=0,act=0;for(const v of vlist){if(renderT>=v.t0&&renderT<v.end){act++;const e=envs[v.id];if(e){const i=Math.floor((renderT-v.t0)*50);amp=Math.max(amp,e[i]||0)}}}
  if(act!==voiceActive){voiceActive=act;duck()}talkAmp+=(clamp(amp*5)-talkAmp)*.5}
 else if(an&&voiceActive>0){an.getFloatTimeDomainData(abuf);let s=0;for(let i=0;i<abuf.length;i+=4)s+=abuf[i]*abuf[i];const r=Math.sqrt(s/(abuf.length/4));talkAmp+=(clamp(r*5)-talkAmp)*.5}else talkAmp*=.7;
 if(inst){inst.draw(gT);if(I18)trTree(svgRoot)}
 if(playing&&inst&&sceneT>inst.tl.end+.9){if(cur<scenes.length-1){if(quizFor(cur)){showQuiz(cur);return 'quiz'}go(cur+1,true);return 'next'}else{setPlay(false);if(!earned){earned=true;addStar(3);if(JP)JP.watched(L.id)}$('start').classList.remove('hide');$('startTxt').textContent=T('Watch again');return 'end'}}
}
function frame(t){const dt=Math.min(.05,(t-lastF)/1000||0);lastF=t;advance(dt);requestAnimationFrame(frame)}
function wake(){$('start').classList.add('hide');if(!started){started=true;return initAudio().catch(()=>{})}return Promise.resolve()}
$('start').onclick=async()=>{if(phone()&&innerHeight>innerWidth&&!fsOn)setFS(true);const again=$('startTxt').textContent===T('Watch again');$('start').classList.remove('hide');await wake();$('start').classList.add('hide');if(JP&&(again||cur===0))JP.started(L.id);go(again?0:cur,true);earned=again?false:earned};
$('play').onclick=async()=>{if(!started){$('start').click();return}if(!playing&&inst&&sceneT>inst.tl.end){go(cur===scenes.length-1?0:cur+1,true);return}setPlay(!playing)};
const jump=async i=>{await wake();go(i,true)};

/* ---------- full screen for phones ---------- */
const tvEl=document.querySelector('.tv');let fsOn=false,hadReal=false;
const phone=()=>matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<820;
function setFS(on){fsOn=on;tvEl.classList.toggle('fs',on);document.body.classList.toggle('fsopen',on);$('fsTxt').textContent=T(on?'Exit':'Full screen');
 const real=document.fullscreenElement||document.webkitFullscreenElement;
 if(on){const de=document.documentElement,rq=de.requestFullscreen||de.webkitRequestFullscreen;let p=null;try{p=rq&&rq.call(de)}catch(e){}
  const lock=()=>{try{const q=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape');if(q&&q.catch)q.catch(()=>{})}catch(e){}};
  if(p&&p.then)p.then(lock).catch(()=>{});else lock();
  tvEl.classList.add('rot')}
 else{tvEl.classList.remove('rot');if(real){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}}}
function fsChange(){const real=document.fullscreenElement||document.webkitFullscreenElement;if(real)hadReal=true;else if(fsOn&&hadReal){hadReal=false;setFS(false)}}
document.addEventListener('fullscreenchange',fsChange);document.addEventListener('webkitfullscreenchange',fsChange);
$('fsb').onclick=()=>setFS(!fsOn);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fsOn)setFS(false)});
$('cnt').onclick=()=>{if(scenes[cur].label&&started)finish()};$('cnt').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('cnt').click()}};
$('next').onclick=()=>jump(cur+1);$('back').onclick=()=>jump(cur-1);$('again').onclick=()=>jump(cur);
$('mus').onclick=()=>{musicOn=!musicOn;$('mus').textContent=T(musicOn?'Music on':'Music off');$('mus').setAttribute('aria-pressed',musicOn);if(ctx)duck()};
document.addEventListener('keydown',e=>{if(e.target.closest('input,select,button'))return;if(e.key==='ArrowRight')$('next').click();if(e.key==='ArrowLeft')$('back').click()});
$('steps').innerHTML=scenes.map((s,k)=>`<button data-k="${k}">${k&&k<=NSTEP?`<b>${k}</b>`:''}${s.key||T('Intro')}</button>`).join('');
[...$('steps').children].forEach(b2=>b2.onclick=()=>jump(+b2.dataset.k));

/* ---------- stars, chart, look ---------- */
const S={skin:'#e8b48a',top:'#3f7cf4',stars:0};try{Object.assign(S,JSON.parse(localStorage.getItem('jay-set')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('jay-set',JSON.stringify(S))}catch(e){}};
const JP=(!REC&&window.JP)||null; // progress.js: stars by day, lessons and questions, kept on this device only
function addStar(n){S.stars+=n;$('starN').textContent=S.stars;save();if(JP)JP.star(L.id,n);if(!REC&&L.id){try{const d=JSON.parse(localStorage.getItem('jay-done')||'{}');d[L.id]=1;localStorage.setItem('jay-done',JSON.stringify(d))}catch(e){}}}
K.addStar=addStar;
$('starN').textContent=S.stars;
function snap(k,t,gt=3.3){const sv=document.createElementNS(NS,'svg');sv.setAttribute('viewBox','0 0 1600 900');sv.setAttribute('preserveAspectRatio','xMidYMid slice');const g=document.createElementNS(NS,'g');sv.appendChild(g);
 try{const r=build(k,g);tstep(r.tl,t===undefined?r.tl.end+5:t,true);r.draw(gt);trTree(g)}catch(e){console.error(e)}return sv.outerHTML}
K.snap=snap;K.T=T;
function renderChart(){if(!$('chart'))return;const out=[];for(let k=1;k<=NSTEP;k++){const at=L.snapAt&&L.snapAt[k];out.push(`<figure class="thumb">${snap(k,at)}<figcaption><b>${k}</b>${scenes[k].key}</figcaption></figure>`)}$('chart').innerHTML=out.join('')}
const skins=['#f6d0b1','#e8b48a','#b9784c','#7a4a2c'],tops=['#3f7cf4','#ff7a45','#d64045','#4b5563'];
function applyLook(){const r=document.documentElement.style;r.setProperty('--skin',S.skin);r.setProperty('--top',S.top)}
function swatches(id,list,key){if(!$(id))return;$(id).innerHTML=list.map(c=>`<button class="sw ${S[key]===c?'on':''}" style="background:${c}" aria-label="${T('Colour')} ${c}" data-c="${c}"></button>`).join('');[...$(id).children].forEach(b2=>b2.onclick=()=>{S[key]=b2.dataset.c;save();applyLook();swatches(id,list,key)})}
applyLook();swatches('skinSw',skins,'skin');swatches('topSw',tops,'top');
go(0,false);tstep(inst.tl,inst.tl.end+5,true);inst.draw(0);caption('');
renderChart();if(L.onReady)L.onReady(K);
window.__snap=snap;window.__end=k=>build(k,document.createElementNS(NS,'g')).tl.end;window.__n=scenes.length;

/* ---------- practice: what comes next? ---------- */
if($('nqNow')&&NSTEP>2){
 let qk=0,busy=false;const thumbs={};const th=k=>thumbs[k]||(thumbs[k]=snap(k,L.snapAt&&L.snapAt[k]));
 function nq(){busy=false;let k;do{k=1+Math.floor(Math.random()*(NSTEP-1))}while(k===qk);qk=k;
  let w;do{w=1+Math.floor(Math.random()*NSTEP)}while(w===k+1||w===k);
  const opts=Math.random()<.5?[k+1,w]:[w,k+1];
  $('nqNow').innerHTML=`<figure class="thumb">${th(k)}<figcaption><b>${k}</b>${scenes[k].key}</figcaption></figure>`;
  $('nqOpts').innerHTML=opts.map(o=>`<button class="nqo" data-o="${o}" aria-label="${scenes[o].key}"><figure class="thumb">${th(o)}<figcaption>${scenes[o].key}</figcaption></figure></button>`).join('');
  $('nqFb').textContent='';
  [...$('nqOpts').children].forEach(bt=>bt.onclick=()=>{if(busy)return;const o=+bt.dataset.o;
   if(o===k+1){busy=true;bt.classList.add('right');addStar(1);$('nqFb').textContent=F('Yes! After "{a}" comes "{b}". Star!',{a:scenes[k].key,b:scenes[o].key});if(ctx)sfx('ding');setTimeout(nq,1800)}
   else{bt.classList.add('wrong');$('nqFb').textContent=withName(F('Not yet. Look again: what does Jay do right after "{a}"?',{a:scenes[k].key}))}})}
 nq();
}

/* ---------- your turn: questions inside the cartoon (not in videos) ---------- */
const QZ=(!REC&&L.quiz)?L.quiz(K):{};let quizOn=Object.keys(QZ).length>0;const asked={};
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
const YES=['qyes1','qyes2','qyes3'],NO=['qno1','qno2'];

// cut the silence a decoder adds around a name clip (names have no pauses of their own)
function trimEdges(b,th=.002){const d=b.getChannelData(0);let i=0,j=d.length-1;while(i<j&&Math.abs(d[i])<th)i++;while(j>i&&Math.abs(d[j])<th)j--;
 i=Math.max(0,i-48);j=Math.min(d.length-1,j+48);if(j-i<240)return b;const o=ctx.createBuffer(1,j-i+1,b.sampleRate);o.getChannelData(0).set(d.subarray(i,j+1));return o}
// a piece of a line: line it up with the original by its first sound (z = quiet samples it starts with, N = length)
function alignPiece(b,c){if(!b||c.z==null||!c.N)return b;const d=b.getChannelData(0),th=.002;let i=0;while(i<d.length&&Math.abs(d[i])<th)i++;
 const r=b.sampleRate/24000,sh=Math.max(0,i-Math.round(c.z*r)),n=Math.min(d.length-sh,Math.round(c.N*r));if(n<=0)return b;const o=ctx.createBuffer(1,n,b.sampleRate);o.getChannelData(0).set(d.subarray(sh,sh+n));return o}
const dec=ab=>new Promise((res,rej)=>ctx.decodeAudioData(ab.slice(0),res,rej));
async function loadName(){nameBufs=null;if(!ctx||!PZ||REC)return;try{const a=await PZ.audio();if(!a)return;const o={};
 if(a.kinds){for(const k in a.kinds)o[k]=trimEdges(await dec(a.kinds[k]))}else o.all=await dec(a.buf);nameBufs=o}catch(e){nameBufs=null}}
if(PZ)PZ.onChange(loadName);
// play clips one after another; a line with the child's name plays as its pieces with the name in the gap. Returns seconds.
function seq(list){const pl=plan(list);if(!ctx||!pl.length)return 0;let t=now()+.03;const t0=t;
 pl.forEach(([b,g],i)=>{if(i)t+=g;const sN=ctx.createBufferSource();sN.buffer=b;sN.connect(vbus);sN.start(Math.max(now(),t));live.push(sN);voiceActive++;sN.onended=()=>{voiceActive=Math.max(0,voiceActive-1);duck();live=live.filter(z=>z!==sN)};t+=b.duration});
 duck();return t-t0}
function talk(x){const ids=(Array.isArray(x)?x:[x]).filter(id=>CL[id]&&bufs[id]);if(!ctx||!ids.length)return 0;stopVoices();ctx.resume();speaker='R';
 caption(ids.map(capOf).join(' '));return seq(ids)}
const praise=()=>named('qn_yes1')?[pickOne(['qn_yes1','qn_yes2','qn_yes3'])]:[pickOne(YES)];
function quizFor(k){return quizOn&&QZ[k]&&!asked[k]?QZ[k]:null}
function showQuiz(k){const Q=QZ[k];asked[k]=1;playing=false;$('play').textContent=T('Play');duck();
 const ov=document.createElement('div');ov.className='yt';ov.setAttribute('role','dialog');ov.setAttribute('aria-label',T('Your turn'));
 const opts=Q.opts.map((o,i)=>({...o,i})).sort(()=>Math.random()-.5);
 ov.innerHTML=`<div class="yt-box"><div class="yt-top"><span class="yt-tag">${T('Your turn')}${kidName()?T(', ')+kidName().replace(/[<>&"]/g,''):''}${T('!')}</span><button class="yt-hear" aria-label="${T('Hear the question again')}"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 010 8M18.5 5.5a9 9 0 010 13" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg></button></div>
  <div class="yt-q">${capOf(Q.q)}</div>
  <div class="yt-opts">${opts.map(o=>`<button class="yt-o" data-ok="${o.ok?1:0}"><span class="yt-pic">${o.pic}</span><b>${TT(o.label)}</b></button>`).join('')}</div>
  <button class="yt-skip">${T('Skip')}</button></div>`;
 trTree(ov);$('stage').appendChild(ov);caption('');
 const close=()=>{ov.remove();go(cur+1,true)};
 const qt=CL[Q.q]?CL[Q.q].c:'';let wrong=0;
 ov.querySelector('.yt-hear').onclick=()=>talk(Q.q);ov.querySelector('.yt-skip').onclick=()=>{stopVoices();if(JP)JP.skipped(L.id,k,qt,wrong);close()};
 let done=false;
 [...ov.querySelectorAll('.yt-o')].forEach(bt=>bt.onclick=()=>{if(done)return;
  if(bt.dataset.ok==='1'){done=true;if(JP)JP.answered(L.id,k,qt,wrong===0,wrong);bt.classList.add('right');ov.classList.add('win');addStar(1);sfx('ding');sfx('sparkle');const d=talk(Q.yes||praise());setTimeout(close,Math.max(1800,d*1000+700))}
  else{wrong++;bt.classList.add('wrong');sfx('boing');talk(Q.no||pickOne(NO));setTimeout(()=>bt.classList.remove('wrong'),700)}});
 setTimeout(()=>talk(named('qn_turn')?['qn_turn',Q.q]:Q.q),250)}
window.__quiz=k=>{if(QZ[k])showQuiz(k)};
// every word the cartoon can show, for translation (tools/zh/words.js): scene names, quiz answers, drawn text
window.__words=()=>{const w=new Set(scenes.flatMap(s=>[s.key,s.label]).filter(Boolean));Object.values(QZ).forEach(q=>q.opts.forEach(o=>{w.add(o.label);const d=document.createElement('div');d.innerHTML=o.pic;d.querySelectorAll('text,tspan').forEach(t=>{if(!t.children.length)w.add(t.textContent)})}));
 for(let i=0;i<scenes.length;i++){const g=document.createElementNS(NS,'g');try{const r=build(i,g);for(const f of [0,.25,.5,.75,1]){tstep(r.tl,r.tl.end*f,true);r.draw(r.tl.end*f);g.querySelectorAll('text,tspan').forEach(t=>{if(!t.children.length)w.add(t.textContent)})}}catch(e){}}
 return [...w].map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>/[A-Za-z]/.test(x))};window.__qk=()=>Object.keys(QZ);
if(quizOn&&$('mus')){const qb=document.createElement('button');qb.id='qz';qb.setAttribute('aria-pressed','true');qb.textContent=T('Questions on');qb.onclick=()=>{quizOn=!quizOn;qb.textContent=T(quizOn?'Questions on':'Questions off');qb.setAttribute('aria-pressed',quizOn)};$('mus').after(qb)}

/* ---------- practice: put the steps in order ---------- */
if(L.order&&NSTEP>2){
 const sec=document.createElement('section');sec.className='band quiz nq og';sec.id='order';
 sec.innerHTML=`<div class="wrap"><h2>${T('Put the steps in order')}</h2><p>${withName(T('Tap the pictures in order. What does Jay do first?'))}</p><div class="og-slots" id="ogSlots"></div><div class="og-pool" id="ogPool"></div><div class="fb" id="ogFb" aria-live="polite"></div><button id="ogAgain" class="og-again hide">${T('Play again')}</button></div>`;
 const anc=($('nqNow')&&$('nqNow').closest('section'))||document.querySelector('header.band').nextElementSibling;anc.before(sec);
 const thumbs={};const th=k=>thumbs[k]||(thumbs[k]=snap(k,L.snapAt&&L.snapAt[k]));
 let ogWrong=0;function og(){let nextK=1;ogWrong=0;$('ogFb').textContent='';$('ogAgain').classList.add('hide');
  $('ogSlots').innerHTML=[...Array(NSTEP)].map((_,i)=>`<div class="og-slot"><b>${i+1}</b></div>`).join('');
  let ks=[...Array(NSTEP)].map((_,i)=>i+1);do{ks.sort(()=>Math.random()-.5)}while(ks.every((v,i)=>v===i+1));
  $('ogPool').innerHTML=ks.map(k=>`<button class="nqo og-c" data-k="${k}" aria-label="${scenes[k].key}"><figure class="thumb">${th(k)}<figcaption>${scenes[k].key}</figcaption></figure></button>`).join('');
  [...$('ogPool').children].forEach(bt=>bt.onclick=async()=>{if(!started){started=true;await initAudio().catch(()=>{})}const k=+bt.dataset.k;
   if(k===nextK){const slot=$('ogSlots').children[k-1];slot.innerHTML=`<b>${k}</b><figure class="thumb">${th(k)}<figcaption>${scenes[k].key}</figcaption></figure>`;slot.classList.add('in');bt.remove();sfx('ding');
    if(nextK===NSTEP){addStar(3);if(JP)JP.ordered(L.id,ogWrong);talk(named('qn_done')?'qn_done':'qorderdone');$('ogFb').textContent=T('All in order')+(kidName()?T(', ')+kidName():'')+T('! 3 stars!');$('ogAgain').classList.remove('hide')}
    else{talk(praise());$('ogFb').textContent=T('Yes')+(kidName()?T(', ')+kidName():'')+F('! Step {a}. What comes next?',{a:k})}nextK++}
   else{ogWrong++;bt.classList.add('wrong');sfx('boing');talk(pickOne(NO));$('ogFb').textContent=F('Not that one yet. Which step is number {a}?',{a:nextK});setTimeout(()=>bt.classList.remove('wrong'),700)}})}
 $('ogAgain').onclick=og;og()}

/* ---------- video recording mode (?rec) ---------- */
if(REC){
 window.__R={
  async init(){
   let total=0;for(let i=0;i<scenes.length;i++){const g=document.createElementNS(NS,'g');const r=build(i,g);total+=r.tl.end+.9+1/25}
   ctx=new OfflineAudioContext(2,Math.ceil((total+2)*44100),44100);await setupAudio();
   $('start').classList.add('hide');started=true;earned=true;renderT=0;gT=0;go(0,true);return total},
  step(dt){renderT+=dt;return advance(dt)||''},
  async audio(){const buf=await ctx.startRendering();const n=buf.length,L0=buf.getChannelData(0),R0=buf.getChannelData(1);
   const out=new Int16Array(n*2);for(let i=0;i<n;i++){out[2*i]=Math.max(-1,Math.min(1,L0[i]))*32767;out[2*i+1]=Math.max(-1,Math.min(1,R0[i]))*32767}
   const u8=new Uint8Array(out.buffer);let s='';const CH=0x8000;for(let i=0;i<u8.length;i+=CH)s+=String.fromCharCode.apply(null,u8.subarray(i,i+CH));return btoa(s)}
 };
}else requestAnimationFrame(frame);
})();
