/* Morning and bedtime, Part 2: the film version of the bedtime routine. Voice, questions: bedtime.js, bedtime-audio.js.
   Footage: Pexels (free licence). Bedroom at night: Nino Souza 7164570, Max Vakhtbovych 7749078 (darkened). Tablet: cottonbro studio 7341924
   (the game on the screen is drawn). Laundry: Ketut Subiyanto 4555174. Toothbrush: kaboompics 5422184, 5422186. Bathroom: 15887134.
   Clothes: Ron Lach 8346823 (reversed). Lamp: Artem Podrez 4623153. Changing and brushing use the cartoon. No face is shown. */
FILM.lesson((K,cartoon,dir)=>{
const {addG,tx,setT,op,clamp,RM}=K,{shots,label}=FILM;
FILM.clips(dir,['night','room','tablet','tabletoff','basket','door','toilet','sink','wet','paste','rinse','lay','lamp','dark']);
const frame=(root,b,i,x,y,w)=>{const g=addG(root,''),d=FILM.cartoon(K,g,b,cartoon[i],x,y,w),S={o:0};return{S,draw(t){op(g,S.o);d(t)}}};
const shade=(root,o)=>{const g=addG(root,'<rect width="1600" height="900" fill="#0b1016"/>'),S={o};return{S,draw(){op(g,S.o)}}};
const TEE=c=>`<path d="M-60 -100 L-125 -72 L-160 -8 L-108 14 L-92 -18 V115 H92 V-18 L108 14 L160 -8 L125 -72 L60 -100 Q0 -50 -60 -100Z" fill="${c}"/>`,TROUS=c=>`<path d="M-90 -120 H90 L108 130 H24 L0 -10 L-24 130 H-108Z" fill="${c}"/>`;
const ITEMS=[['Underwear','<path d="M-100 -60 H100 L92 0 Q50 10 26 64 H-26 Q-50 10 -92 0Z" fill="#fff" stroke="#c9d3da" stroke-width="5"/><rect x="-102" y="-66" width="204" height="24" rx="8" fill="#5b8def"/>'],['Trousers',TROUS('#2f4572')],['Socks','<path d="M-30 -110 H30 V30 Q30 60 60 64 L110 70 Q140 76 136 104 Q132 126 100 124 L-10 120 Q-40 116 -40 80 Z" fill="#ff7a45"/>'],['T-shirt',TEE('#b5602c')]];
const cards=(root,x,y)=>{const P=ITEMS.map(([w,h],k)=>({s:0,x:x+k*250,g:addG(root,`<rect x="-112" y="-112" width="224" height="236" rx="26" fill="#fff"/><rect x="-96" y="-96" width="192" height="156" rx="18" fill="#dcecf3"/><g transform="translate(0 -18) scale(.5)">${h}</g>${tx(0,102,32,w,'#11313a',700)}`)}));return{P,draw(){P.forEach(p=>setT(p.g,`translate(${p.x} ${y}) scale(${p.s})`))}}};
const MOON='<path d="M20 -50 A56 56 0 1 0 20 50 A44 44 0 1 1 20 -50Z" fill="#ffc928"/>';
const pop=(root,x,y,h)=>{const g=addG(root,h),S={s:0};return{S,draw(){setT(g,`translate(${x} ${y}) scale(${S.s})`)}}};
/* pyjamas, for the recap picture */
const PJ=`<rect x="-150" y="-84" width="300" height="169" fill="#0d1b3a" opacity=".45"/><g transform="translate(-52 0) scale(.55)">${TEE('#9ad8c8')}</g><g transform="translate(72 0) scale(.5)">${TROUS('#7cc4b4')}</g>`;

return [
FILM.intro(K,dir,{title:'Bedtime',sub:'Morning and bedtime, Part 2',lines:['t1','t2','t3'],shots:[{v:'room'},{v:'sink',line:1,plus:-.1},{v:'dark',line:1,plus:2.2},{v:'night',line:2,plus:-.4}]}),

{key:'Screens off',build(root,b){
 const a=b.say('b1a',.4),c=b.say('b1b');
 const F=shots(K,root,b,dir,[{v:'tablet',at:0},{v:'tabletoff',at:6.87,fade:0}]);
 const M=pop(root,1330,250,`<rect x="-210" y="-100" width="420" height="200" rx="30" fill="#fff"/><g transform="translate(-130 0) scale(1.1)">${MOON}</g>${tx(55,-4,44,'30 minutes','#11313a',800)}${tx(55,46,34,'before bed','#11313a',600)}`);
 const L=label(K,root,1290,250,'Screens off',{tick:1}),T=label(K,root,1290,370,'See you tomorrow',{w:460});
 b.to(M.S,{s:1},.4,a+1.6,'back').to(M.S,{s:0},.2,6.4).fx('click',4.5).fx('click',6.9).to(L.S,{s:1},.35,7,'back').to(T.S,{s:1},.35,c+4.1,'back');
 return t=>{F.draw(t);M.draw();L.draw();T.draw()}}},

{key:'Pyjamas on',build(root,b){
 const c=.4+K.dur('b2a')+.75;
 const F=shots(K,root,b,dir,[{v:'night',at:0},{v:'basket',at:c-.15}]);
 const fr=frame(root,b,2,590,120,960);
 const tee=addG(root,TEE('#3f7cf4')),T={p:0,o:0},L=label(K,root,420,560,"Today's clothes: in the basket",{w:680});
 b.set(fr.S,{o:1},0).to(fr.S,{o:0},.2,c-.2).to(T,{o:1},.2,c+.2).to(T,{p:1},.8,c+.6,'in').to(T,{o:0},.35,c+1.45).to(L.S,{s:1},.35,c+.9,'back').wait(.8);
 return t=>{F.draw(t);fr.draw(t);const p=T.p;setT(tee,`translate(${620+560*p} ${290-260*p*(1-p)*1.6+100*p}) rotate(${70*p}) scale(${1.1-.35*p})`);op(tee,T.o);L.draw()}}},

{key:'Brush your teeth',build(root,b){
 const a=.4,c=a+K.dur('b3a')+.75,d=c+K.dur('b3b')+.75;
 const F=shots(K,root,b,dir,[{v:'wet',at:0},{v:'paste',at:a+2,fade:0},{v:'sink',at:c-.5},{v:'rinse',at:d+1.7}]);
 const fr=frame(root,b,3,475,115,1070);
 const P=pop(root,420,620,`<rect x="-260" y="-56" width="520" height="112" rx="26" fill="#fff"/><circle cx="-194" cy="0" r="24" fill="#4fc3a1"/>${tx(40,14,40,'A pea-sized bit','#11313a',700)}`),L=label(K,root,1180,250,'Rinse your brush',{tick:1});
 b.to(P.S,{s:1},.35,a+2.6,'back').to(P.S,{s:0},.2,c-.6).to(fr.S,{o:1},.25,c-.4).to(fr.S,{o:0},.25,d+1.6).to(L.S,{s:1},.35,d+1.9,'back').wait(.4);
 return t=>{F.draw(t);P.draw();fr.draw(t);L.draw()}}},

{key:'Last toilet trip',build(root,b){
 const a=b.say('b4a',.4),c=b.say('b4b');
 const F=shots(K,root,b,dir,[{v:'door',at:0},{v:'toilet',at:a+2.1},{v:'dark',at:c-.2}]);
 const D=shade(root,.6),L=label(K,root,1100,250,"Go, even if you don't feel it",{w:660}),N=pop(root,800,330,`<rect x="-250" y="-90" width="500" height="180" rx="30" fill="#fff"/><g transform="translate(-160 0)">${MOON}</g>${tx(60,16,46,'Dry all night','#11313a',800)}`);
 b.fx('switch',a+1).to(D.S,{o:.12},.18,a+1).to(L.S,{s:1},.35,a+2.5,'back').to(L.S,{s:0},.2,c-.3).to(D.S,{o:0},.2,c-.2).to(N.S,{s:1},.35,c+.3,'back').fx('sparkle',c+.6).wait(.6);
 return t=>{F.draw(t);D.draw();L.draw();N.draw()}}},

{key:'Lay out tomorrow',build(root,b){
 const a=b.say('b5a',.4),c=b.say('b5b');
 const F=shots(K,root,b,dir,[{v:'lay',at:0}]),C=cards(root,480,270),L=label(K,root,1130,470,'Ready for the morning',{tick:1});
 [2.75,3.5,4.3,5].forEach((d,k)=>b.to(C.P[k],{s:1},.35,a+d,'back').fx('pop',a+d));b.to(L.S,{s:1},.35,c+.3,'back').fx('ding',c+.3).wait(.4);
 return t=>{F.draw(t);C.draw();L.draw()}}},

{key:'Lights out',build(root,b){
 const a=b.say('b6a',.4),c=b.say('b6b');
 const F=shots(K,root,b,dir,[{v:'night',at:0},{v:'lamp',at:a+1.5,from:1.7},{v:'dark',at:a+3.1,fade:.5}]);
 const nl=addG(root,'<defs><radialGradient id="nlg"><stop offset="0" stop-color="#ffc561" stop-opacity=".75"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".3"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs><circle cx="330" cy="700" r="330" fill="url(#nlg)"/><path d="M296 736 V694 A34 34 0 0 1 364 694 V736Z" fill="#ffe2a0"/><rect x="288" y="732" width="84" height="14" rx="6" fill="#d9c39a"/>');
 const br=addG(root,`<circle r="160" fill="#bcd7ff" opacity=".22"/><circle r="124" fill="#bcd7ff" opacity=".35"/>`),bt=addG(root,tx(0,13,36,'Slow breaths','#fff',700)),S={n:0,b:0},L=label(K,root,470,330,'Night light is fine',{tick:1});
 b.fx('switch',a+2.6).to(S,{n:1},.4,a+3.4).to(L.S,{s:1},.35,a+3.6,'back').to(L.S,{s:0},.25,c-.1).to(S,{b:1},.5,c+.8).fx('inhale',c+1.2).fx('exhale',c+2.9).wait(1);
 return t=>{F.draw(t);op(nl,S.n);const p=RM?.5:.5-.5*Math.cos((K.sceneT-c-1.2)*Math.PI/1.75);setT(br,`translate(800 330) scale(${1+.32*p})`);op(br,S.b);setT(bt,'translate(800 330)');op(bt,S.b);L.draw()}}},

FILM.recap(K,dir,{bg:'dark',items:[['tabletoff','Screens off'],['night','Pyjamas on',PJ],['wet','Brush teeth'],['toilet','Last toilet'],['lay','Lay out clothes'],['dark','Lights out']],ids:['r1','r2','r3','r4','r5','r6'],intro:'e1',outro:['e2']})
]},{snapAt:{2:2.8,3:1,4:4.5,5:6.5,6:4.9}});
