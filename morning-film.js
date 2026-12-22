/* Morning and bedtime, Part 1: the film version of the morning routine. Voice, questions: morning.js, morning-audio.js.
   Footage: Pexels (free licence). Boy and home: Pavel Danilyuk 5182805, 5183601. Bathroom: 15887134. Bed: Max Vakhtbovych 7749078.
   Alarm: Nino Souza 7164568, 7164569. Basin: Marcus Aurelius 9786447, 9786454. Clothes: Ron Lach 8346823. Breakfast: Ivan S 8503214,
   milk: Pixabay 855732. Toothbrush: kaboompics 5422184. Getting dressed and brushing use the cartoon. No face is shown. */
FILM.lesson((K,cartoon,dir)=>{
const {addG,tx,setT,op,check,toiletIcon,handG,RM}=K,{shots,label}=FILM;
FILM.clips(dir,['bed','ring','off','door','toilet','sink','towel','cup','splash','clothes','bowl','drink','wet','paste','pack','walk']);
/* a cartoon scene in a frame that can be hidden; shift = [seconds] moves its action after each voice line */
const frame=(root,b,i,x,y,w,shift=[])=>{const g=addG(root,'');let n=0;
 const p=new Proxy(b,{get:(o,k)=>k==='say'?(...a)=>o.say(...a)+(shift[n++]||0):o[k]});
 const d=FILM.cartoon(K,g,p,cartoon[i],x,y,w),S={o:0};return{S,draw(t){op(g,S.o);d(t)}}};
/* the bathroom before the light is on */
const dark=(root,o)=>{const g=addG(root,'<rect width="1600" height="900" fill="#0b1016"/>'),S={o};return{S,draw(){op(g,S.o)}}};
/* the clothes, drawn on cards */
const ITEMS=[['Underwear','<path d="M-100 -60 H100 L92 0 Q50 10 26 64 H-26 Q-50 10 -92 0Z" fill="#fff" stroke="#c9d3da" stroke-width="5"/><rect x="-102" y="-66" width="204" height="24" rx="8" fill="#5b8def"/>'],['Trousers','<path d="M-90 -120 H90 L108 130 H24 L0 -10 L-24 130 H-108Z" fill="#2f4572"/>'],['Socks','<path d="M-30 -110 H30 V30 Q30 60 60 64 L110 70 Q140 76 136 104 Q132 126 100 124 L-10 120 Q-40 116 -40 80 Z" fill="#ff7a45"/>'],['T-shirt','<path d="M-60 -100 L-125 -72 L-160 -8 L-108 14 L-92 -18 V115 H92 V-18 L108 14 L160 -8 L125 -72 L60 -100 Q0 -50 -60 -100Z" fill="#b5602c"/>']];
const cards=(root,x,y)=>{const P=ITEMS.map(([w,h],k)=>({s:0,x:x+k*250,g:addG(root,`<rect x="-112" y="-112" width="224" height="236" rx="26" fill="#fff"/><rect x="-96" y="-96" width="192" height="156" rx="18" fill="#dcecf3"/><g transform="translate(0 -18) scale(.5)">${h}</g>${tx(0,102,32,w,'#11313a',700)}`)}));return{P,draw(){P.forEach(p=>setT(p.g,`translate(${p.x} ${y}) scale(${p.s})`))}}};
/* the seven steps, as film pictures that get a tick */
const strip=(root,y)=>{const T=[['off','Up'],['toilet','Toilet'],['splash','Face'],['clothes','Dressed'],['bowl','Breakfast'],['wet','Teeth'],['pack','Bag']];
 const P=T.map(([v,w],k)=>{const g=addG(root,`<rect x="-100" y="-68" width="200" height="164" rx="18" fill="#fff"/><image href="${dir+v}.jpg" x="-92" y="-60" width="184" height="103" preserveAspectRatio="xMidYMid slice"/>${tx(0,80,29,w,'#11313a',700)}<g class="ck" transform="translate(76 -50)">${check(26)}</g>`);return{g,c:g.querySelector('.ck'),s:0,t:0,x:167+k*211}});
 return{P,draw(){P.forEach(p=>{setT(p.g,`translate(${p.x} ${y}) scale(${p.s})`);setT(p.c,`translate(76 -50) scale(${p.t})`)})}}};

return [
FILM.intro(K,dir,{title:'Good Morning!',sub:'Morning and bedtime, Part 1',lines:['t1','t2','t3'],shots:[{v:'bed'},{v:'splash',line:1,plus:-.1},{v:'bowl',line:1,plus:1.9},{v:'pack',line:1,plus:3.9,from:3.2},{v:'walk',line:2,plus:-.3}]}),

{key:'Alarm: up you get',build(root,b){
 const G={};const gF=addG(root,'');
 const fr=frame(root,b,1,590,120,960,[0,1.5]);
 const a=.4,c=a+K.dur('g1a')+.75;
 const F=shots(K,root,b,dir,[{v:'ring',at:0},{v:'off',at:c+.1,from:.1,fade:0},{v:'bed',at:c+2.1,fade:.2}]);
 b.set(F.st,{shake:1.6},a+1).set(F.st,{shake:0},a+2.6).fx('click',c+1).to(fr.S,{o:1},.25,c+2.2);
 return t=>{F.draw(t);fr.draw(t)}}},

{key:'Toilet first',build(root,b){
 const a=b.say('g2a',.4),c=b.say('g2b');
 const F=shots(K,root,b,dir,[{v:'door',at:0},{v:'toilet',at:a+2.1},{v:'sink',at:c+1.15}]);
 const D=dark(root,.5),L=label(K,root,1130,250,'Toilet first',{tick:1}),W=label(K,root,1130,250,'Wash your hands',{tick:1});
 b.fx('door',a+.2).fx('switch',a+1).to(D.S,{o:0},.18,a+1).to(L.S,{s:1},.35,a+.9,'back').to(L.S,{s:0},.2,c+1).fx('water',c+1.2).to(W.S,{s:1},.35,c+1.3,'back').fx('waterOff',c+2.9).wait(.4);
 return t=>{F.draw(t);D.draw();L.draw();W.draw()}}},

{key:'Wash your face',build(root,b){
 const a=b.say('g3a',.4),c=b.say('g3b');
 const F=shots(K,root,b,dir,[{v:'splash',at:0},{v:'cup',at:c-.2},{v:'towel',at:c+3.5}]);
 const face=addG(root,`<circle r="265" fill="#fff"/><circle r="250" fill="#d6f1fb"/><g transform="translate(0 10) scale(.72)"><circle cx="-222" cy="20" r="42" fill="var(--skin)"/><circle cx="222" cy="20" r="42" fill="var(--skin)"/><ellipse rx="222" ry="242" fill="var(--skin)"/><path d="M-218 -40 C-236 -200 -110 -262 0 -262 C110 -262 236 -200 218 -40 C196 -110 150 -150 90 -150 C60 -175 -40 -178 -70 -150 C-130 -150 -190 -120 -218 -40Z" fill="#4a2f1d"/><path d="M-120 -104 Q-82 -122 -44 -104 M44 -104 Q82 -122 120 -104" stroke="#4a2f1d" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-116 -30 Q-82 0 -48 -30 M48 -30 Q82 0 116 -30" stroke="#2b1d14" stroke-width="11" fill="none" stroke-linecap="round"/><ellipse cy="42" rx="16" ry="11" fill="rgba(150,70,30,.25)"/><path d="M-70 110 Q0 165 70 110" stroke="#7a2e2a" stroke-width="12" fill="none" stroke-linecap="round"/></g>
 <g class="hl" style="--top:#9ad8c8" stroke="#8a4a22" stroke-opacity=".55" stroke-width="5" stroke-linejoin="round"></g><g class="hr" style="--top:#9ad8c8" stroke="#8a4a22" stroke-opacity=".55" stroke-width="5" stroke-linejoin="round"></g><g class="dr">${Array.from({length:10},(_,k)=>`<path d="M0 -16 Q14 6 0 14 Q-14 6 0 -16Z" fill="#4db8e8" transform="translate(${Math.cos(k*.63)*205} ${Math.sin(k*.63)*205}) scale(1.4)"/>`).join('')}</g>`);
 const hl=addG(face.querySelector('.hl'),handG()).firstChild,hr=addG(face.querySelector('.hr'),handG()).firstChild,dr=face.querySelector('.dr');
 const S={s:0,d:0,h:1},L1=label(K,root,400,650,'Warm water',{tick:1,w:400}),L2=label(K,root,400,650,'Splash, splash',{tick:1}),L3=label(K,root,400,650,'Rub gently',{tick:1}),L4=label(K,root,400,650,'Pat dry',{tick:1});
 b.fx('water',.5).to(L1.S,{s:1},.35,a+2.3,'back').to(L1.S,{s:0},.2,c-.2).to(L2.S,{s:1},.35,c+.1,'back').to(S,{s:1},.35,c,'back').set(S,{d:1},c+.3).fx('swish',c+.3).to(S,{d:0},.4,c+.7).set(S,{d:1},c+1.1).fx('swish',c+1.1).to(S,{d:0},.4,c+1.5)
  .to(L2.S,{s:0},.15,c+1.6).to(L3.S,{s:1},.3,c+1.75,'back').fx('waterOff',c+3.3).to(L3.S,{s:0},.15,c+3.3).to(S,{s:0},.25,c+3.35).to(L4.S,{s:1},.35,c+3.6,'back').wait(.4);
 return t=>{F.draw(t);setT(face,`translate(1130 400) scale(${S.s})`);const w=RM?0:Math.sin(t*7)*22;setT(hl,`translate(${-104+w*.5} ${80+w}) rotate(24) scale(-.8 .8)`);setT(hr,`translate(${104-w*.5} ${80+w}) rotate(-24) scale(.8)`);op(dr,S.d);[L1,L2,L3,L4].forEach(l=>l.draw())}}},

{key:'Get dressed',build(root,b){
 const a=.4,c=a+K.dur('g4a')+.75;
 const F=shots(K,root,b,dir,[{v:'clothes',at:0},{v:'bed',at:c-.1}]);
 const fr=frame(root,b,4,640,120,900,[0,0]),C=cards(root,480,270);
 const L1=label(K,root,330,330,'Tag at the back',{tick:1}),L2=label(K,root,330,460,'Pants all the way up',{tick:1,w:570});
 C.P.forEach((p,k)=>b.to(p,{s:1},.35,a+1.2+k*.45,'back').fx('pop',a+1.2+k*.45).to(p,{s:0},.2,c-.3));
 b.to(fr.S,{o:1},.25,c-.05).to(L1.S,{s:1},.35,c+.3,'back').to(L2.S,{s:1},.35,c+1.4,'back').wait(.5);
 return t=>{F.draw(t);C.draw();fr.draw(t);L1.draw();L2.draw()}}},

{key:'Breakfast',build(root,b){
 const a=b.say('g5a',.4);
 const F=shots(K,root,b,dir,[{v:'bowl',at:0},{v:'drink',at:a+3}]);
 const L1=label(K,root,1220,250,'Eat slowly',{tick:1}),L2=label(K,root,1130,250,'Have a drink',{tick:1});
 b.to(L1.S,{s:1},.35,a+1.8,'back').to(L1.S,{s:0},.15,a+2.85).to(L2.S,{s:1},.35,a+3.2,'back').wait(1);
 return t=>{F.draw(t);L1.draw();L2.draw()}}},

{key:'Brush your teeth',build(root,b){
 const a=.4;const F=shots(K,root,b,dir,[{v:'wet',at:0},{v:'paste',at:a+1,fade:0},{v:'sink',at:a+2.6}]);
 const fr=frame(root,b,6,475,115,1070);b.fx('squirt',a+1.8).to(fr.S,{o:1},.25,a+2.6);
 return t=>{F.draw(t);fr.draw(t)}}},

{key:'Check the schedule',build(root,b){
 const a=b.say('g7a',.4),c=b.say('g7b');
 const F=shots(K,root,b,dir,[{v:'pack',at:0},{v:'walk',at:c+4.5}]);const S=strip(root,225);
 S.P.forEach((p,k)=>b.to(p,{s:1},.3,a+.7+k*.08,'back').to(p,{t:1},.25,c+.05+k*.52,'back').fx('tick',c+.05+k*.52));b.fx('zip',a+2.9).wait(1);
 return t=>{F.draw(t);S.draw()}}},

FILM.recap(K,dir,{bg:'bed',items:[['off','Alarm: up'],['toilet','Toilet first'],['splash','Wash face'],['clothes','Get dressed'],['bowl','Breakfast'],['wet','Brush teeth'],['pack','Check schedule']],ids:['r1','r2','r3','r4','r5','r6','r7'],intro:'e1',outro:['e2']})
]},{snapAt:{1:2,2:3.8,3:7.4,4:4.5,5:2.4,6:1,7:7.5}});
