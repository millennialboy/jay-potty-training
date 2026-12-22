/* Part 1: the film version of Jay's body alarm. Voice, questions: alarm.js, alarm-audio.js.
   Footage: Pexels (free licence). Boy: Pavel Danilyuk 5184433, 5183601, 5184346, 5184352. Bathroom: 15887134. Toilet lid: 7593981.
   Toilet times: 7555164 (clock), 7749078 (bed), 8107405 (cereal), 6114429 (lamp). No face is shown. */
FILM.lesson((K,cartoon,dir)=>{
const {addG,tx,setT,op,toiletIcon}=K,{shots,label}=FILM;
FILM.clips(dir,['game','hands','walk','path','door','inside','toilet','lid','clock','bed','meal','leave','night']);
const dark=(root,o)=>{const g=addG(root,'<rect width="1600" height="900" fill="#0b1016"/>'),S={o};return{S,draw(){op(g,S.o)}}};
/* what is on the phone, drawn large: the game runs, and stops when it is paused */
const phone=(root,x,y)=>{const g=addG(root,`<rect x="-232" y="-132" width="464" height="264" rx="34" fill="#1b2026" stroke="#fff" stroke-width="6"/><rect x="-196" y="-112" width="392" height="224" rx="14" fill="#7fd0ff"/><rect x="-196" y="62" width="392" height="50" fill="#5bbf6a"/><circle cx="150" cy="-70" r="22" fill="#ffe27a"/><g class="co"><circle r="12" fill="#ffc928" stroke="#e0a400" stroke-width="3"/></g><g class="he"><rect x="-16" y="-34" width="32" height="34" rx="8" fill="#ff7a45"/><circle cy="-44" r="14" fill="#ffd2a8"/></g><g class="pz"><rect x="-196" y="-112" width="392" height="224" rx="14" fill="rgba(0,0,0,.6)"/><rect x="-26" y="-70" width="20" height="74" rx="6" fill="#fff"/><rect x="10" y="-70" width="20" height="74" rx="6" fill="#fff"/>${tx(0,66,42,'Paused','#fff',800)}</g>`);
 const q=c=>g.querySelector(c),he=q('.he'),co=q('.co'),pz=q('.pz'),S={s:1,p:0,at:null};
 return{S,draw(t){if(S.p&&S.at==null)S.at=t;if(!S.p)S.at=null;const T=S.p?S.at:t;setT(g,`translate(${x} ${y}) scale(${S.s})`);setT(he,`translate(${-150+(T*80)%270} ${62-Math.abs(Math.sin(T*4))*56})`);setT(co,`translate(${160-(T*110)%320} 0) scale(${Math.abs(Math.cos(T*3))} 1)`);op(pz,S.p)}}};
const rings=(root,x,y)=>{const g=addG(root,[0,1,2].map(()=>'<circle r="70" fill="none" stroke="#ff7a45" stroke-width="12"/>').join('')),A={on:0};return{A,draw(t){[...g.children].forEach((r,k)=>{const p=(t*.8+k/3)%1;setT(r,`translate(${x} ${y}) scale(${.4+p*1.3})`);op(r,A.on*(1-p))})}}};
const pic=(root,x,y,html)=>{const g=addG(root,html),S={s:0};return{g,S,draw(){setT(g,`translate(${x} ${y}) scale(${S.s})`)}}};
const SIGN=`<rect x="-120" y="-140" width="240" height="280" rx="28" fill="#fff" stroke="#2563eb" stroke-width="10"/><g transform="translate(-2 -18) scale(1.45)">${toiletIcon(1,'#2563eb')}</g>${tx(0,112,42,'Toilet','#2563eb',800)}`;
const LOCK='<g fill="none" stroke="#2563eb" stroke-width="9"><path d="M-14 -4 V-18 A14 14 0 0 1 14 -18 V-4"/></g><rect x="-24" y="-6" width="48" height="38" rx="8" fill="#2563eb"/>';
return [
FILM.intro(K,dir,{title:"Jay's Body Alarm",sub:'Part 1: know when to go',lines:['t1','t2','t3'],shots:[{v:'walk'},{v:'game',line:1,plus:-.2},{v:'door',line:2,plus:-.2,from:3}]}),

{key:'Feel the signal',build(root,b){
 const a=b.say('a1a',.6),c=b.say('a1b'),d=b.say('a1c');
 const F=shots(K,root,b,dir,[{v:'game',at:0}]);
 const P=phone(root,1290,320),R=rings(root,760,260);
 b.to(P.S,{s:0},.3,c+.7).to(R.A,{on:1},.4,c+.9).fx('rumble',c+.9);
 const L=['Full and heavy','Tummy rumble','Wiggly'].map((w,k)=>label(K,root,1290,230+k*120,w,{w:420}));
 [1.6,3.3,4.6].forEach((o,k)=>b.to(L[k].S,{s:1},.35,d+o,'back'));b.fx('rumble',d+3.3);
 return t=>{F.draw(t);P.draw(t);R.draw(t);L.forEach(l=>l.draw())}}},

{key:'Pause, go now',build(root,b){
 const a=b.say('a2a',.5),c=b.say('a2b');
 const F=shots(K,root,b,dir,[{v:'hands',at:0},{v:'walk',at:c-.1,fade:0}]);
 const P=phone(root,1290,320),R=rings(root,740,230);b.set(R.A,{on:1},0).set(P.S,{p:1},a+1.4).fx('click',a+1.4).to(P.S,{s:1.12},.2,a+1.4).to(P.S,{s:1},.2,a+1.7).to(P.S,{s:0},.2,c-.35).to(R.A,{on:0},.2,c-.35);
 return t=>{F.draw(t);P.draw(t);R.draw(t)}}},

{key:'Say it',build(root,b){
 const a=b.say('a3a',.4),c=b.say('a3b');
 const F=shots(K,root,b,dir,[{v:'walk',at:0,from:4}]);
 const B=pic(root,1110,215,`<path d="M-370 -92 H370 Q410 -92 410 -52 V52 Q410 92 370 92 H-300 L-440 140 L-392 70 Q-410 62 -410 44 V-52 Q-410 -92 -370 -92Z" fill="#fff" stroke="#11313a" stroke-width="6"/>${tx(0,22,64,'"I need the toilet."')}`);
 const C=pic(root,1210,530,`<g transform="rotate(4)"><rect x="-112" y="-130" width="240" height="280" rx="28" fill="#000" opacity=".25"/>${SIGN}</g>`),O=pic(root,950,470,`<circle r="50" fill="#ffc928"/>${tx(0,14,40,'or','#11313a')}`);
 b.to(B.S,{s:1},.45,a+3,'back').fx('pop',a+3).to(O.S,{s:1},.3,c,'back').to(C.S,{s:1},.45,c+.6,'back').fx('ding',c+.8);
 return t=>{F.draw(t);B.draw();O.draw();C.draw()}}},

{key:'Walk there',build(root,b){
 const a=b.say('a4a',.4),c=b.say('a4b');
 const F=shots(K,root,b,dir,[{v:'path',at:0},{v:'door',at:c-.2}]),D=dark(root,0);b.to(D.S,{o:.5},.3,c-.2);
 [0,1,2,3,4,5].forEach(k=>b.fx('step',a+.3+k*.62));
 const G=pic(root,480,430,`<rect x="-216" y="-306" width="432" height="612" rx="10" fill="#8d7a63"/><rect x="-200" y="-290" width="400" height="596" rx="6" fill="#f4efe6"/><rect x="-150" y="70" width="300" height="200" rx="8" fill="none" stroke="#dcd3c4" stroke-width="8"/><circle cx="160" cy="40" r="17" fill="#8f8a80"/><g class="sg">${SIGN}</g>`),sg=G.g.querySelector('.sg'),Z={s:1},W=label(K,root,1240,690,"Walk, don't run",{w:440,tick:1});
 b.to(W.S,{s:1},.35,a+2.6,'back').to(W.S,{s:0},.2,c-.4).to(G.S,{s:1},.45,c+.5,'back').fx('sparkle',c+2).to(Z,{s:1.15},.25,c+2).to(Z,{s:1},.25,c+2.4);
 return t=>{F.draw(t);D.draw();G.draw();setT(sg,`translate(0 -110) scale(${Z.s})`);W.draw()}}},

{key:'Light on, door shut',build(root,b){
 const a=b.say('a5a',.4),c=b.say('a5b');
 const F=shots(K,root,b,dir,[{v:'door',at:0,from:4},{v:'inside',at:a+2.6,fade:.4}]),D=dark(root,.5);
 b.set(D.S,{o:.5},0).fx('switch',a+1.8).to(D.S,{o:0},.18,a+1.8);
 const L=[label(K,root,520,680,'Light on',{tick:1}),label(K,root,900,680,'Door shut',{tick:1})];
 const V=pic(root,800,240,`<rect x="-250" y="-56" width="500" height="112" rx="28" fill="#fff"/><g transform="translate(-190 -2)">${LOCK}</g>${tx(34,16,46,'Private place','#2563eb',800)}`);
 b.to(L[0].S,{s:1},.35,a+2,'back').fx('door',c+.5).to(L[1].S,{s:1},.35,c+.7,'back').to(V.S,{s:1},.4,c+1.9,'back');
 return t=>{F.draw(t);D.draw();L.forEach(l=>l.draw());V.draw()}}},

{key:'Lift the lid',build(root,b){
 const a=b.say('a6a',.4),c=b.say('a6b');
 const F=shots(K,root,b,dir,[{v:'toilet',at:0},{v:'lid',at:a+1.2,fade:0}]);
 const L=[label(K,root,245,330,'Lid up',{tick:1}),label(K,root,245,450,'Seat down, dry',{tick:1,w:410})];
 b.fx('clack',a+3.2).to(L[0].S,{s:1},.35,a+2.8,'back').to(L[1].S,{s:1},.35,a+4.2,'back').fx('sparkle',c+.3);
 return t=>{F.draw(t);L.forEach(l=>l.draw())}}},

{key:'Toilet times',build(root,b){
 const a=b.say('a7a',.4),ids=['a7b','a7c','a7d','a7e'],at=ids.map(id=>b.say(id,b.c+.15,.75)),f=b.say('a7f',b.c+.2);
 const F=shots(K,root,b,dir,[{v:'clock',at:0},...['bed','meal','leave','night'].map((v,k)=>({v,at:at[k]-.2,fade:.2,from:[0,0,1.8,1.6][k]})),{v:'toilet',at:f-.2}]);
 const names=['Wake up','After meals','Before going out','Before bed'],L=names.map(n=>label(K,root,800,680,n,{w:n.length*26+110}));
 L.forEach((l,k)=>{b.to(l.S,{s:1},.3,at[k],'back').to(l.S,{s:0},.15,(at[k+1]||f)-.35)});
 const T=pic(root,560,680,`<rect x="-230" y="-56" width="460" height="112" rx="28" fill="#fff"/><g transform="translate(-170 0) scale(.72)"><path d="M-30 -50 H30 L4 0 L30 50 H-30 L-4 0Z" fill="#bde3f5" stroke="#4a6870" stroke-width="6" stroke-linejoin="round"/><path d="M-16 40 H16 L0 18Z" fill="#ffb347"/></g>${tx(36,14,40,'A few minutes')}`),Y=label(K,root,1010,680,'You tried!',{tick:1});
 b.to(T.S,{s:1},.4,f,'back').to(Y.S,{s:1},.4,f+3.4,'back').fx('ding',f+3.4);
 return t=>{F.draw(t);L.forEach(l=>l.draw());T.draw();Y.draw()}}},

FILM.recap(K,dir,{bg:'game',items:[['game','Feel the alarm','<g fill="none" stroke="#ff7a45" stroke-width="7"><circle cx="-20" cy="-30" r="22"/><circle cx="-20" cy="-30" r="42" opacity=".7"/></g>'],['hands','Pause','<circle r="44" fill="rgba(0,0,0,.65)"/><rect x="-18" y="-22" width="12" height="44" rx="4" fill="#fff"/><rect x="6" y="-22" width="12" height="44" rx="4" fill="#fff"/>'],['walk','Say it','<path d="M-70 -50 H50 Q62 -50 62 -38 V4 Q62 16 50 16 H-10 L-34 42 L-32 16 H-70 Q-82 16 -82 4 V-38 Q-82 -50 -70 -50Z" fill="#fff" stroke="#11313a" stroke-width="4"/><text x="-10" y="-6" font-size="28" font-weight="800" text-anchor="middle" fill="#2563eb" font-family="Lexend,sans-serif">Toilet</text>'],['path','Walk there'],['inside','Light, door'],['lid','Lid up'],['clock','Toilet times']],ids:['r1','r2','r3','r4','r5','r6','r7'],intro:'e1',outro:['e2']})
]},{snapAt:{2:4,7:3}});
