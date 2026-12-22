/* Toilets away from home, Part 1: the film version of Find the toilet. Voice, questions: out.js, out-audio.js.
   Footage: Pexels (free licence). Boy: Pavel Danilyuk 5183601. Shopping centre: Anvar Tushakov 4750061, 4750084.
   Watch: 9130464. Shop counter: 6685167. Photos with a slow camera move: sign 16978884, lift sign 10386682, stalls 13181569.
   Door signs, hanging sign and locks are drawn. No face is shown; nobody is in the toilet room. */
FILM.lesson((K,cartoon,dir)=>{
const {addG,tx,setT,op,toiletIcon,manIcon,womanIcon,wheelIcon,arrowIcon,toiletSign,bubble,check,cross,RM}=K,{shots,label}=FILM;
FILM.clips(dir,['walk','mall','path','watch','soft','staff','sign','lift','stalls']);
const pop=(root,html,x,y)=>{const g=addG(root,html);const S={s:0,x,y};return{S,draw(){setT(g,`translate(${S.x} ${S.y}) scale(${S.s})`)}}};
const watchSign=(root,x,y)=>pop(root,`<rect x="-150" y="-150" width="300" height="300" rx="66" fill="#1b2026"/><rect x="-128" y="-128" width="256" height="256" rx="48" fill="#8fd2f7"/><g transform="translate(-4 -6) scale(1.35)">${toiletIcon(1,'#11313a')}</g>${tx(0,106,34,'Toilet time','#11313a',800)}`,x,y);
/* the sign that hangs from the ceiling of the shopping centre */
const hang=w=>`<path d="M${-w/2+50} -400 V-68 M${w/2-50} -400 V-68" stroke="#59646c" stroke-width="7"/><rect x="${-w/2-6}" y="-76" width="${w+12}" height="152" rx="26" fill="#fff"/>${toiletSign(1,w)}`;
const doorSign=(ic,name,col)=>`<rect x="-190" y="-235" width="380" height="470" rx="26" fill="#fff"/><rect x="-174" y="-219" width="348" height="438" rx="16" fill="${col}"/><rect x="-120" y="-180" width="240" height="250" rx="22" fill="#fff"/><g transform="translate(0 -48)">${ic}</g>${tx(0,160,48,name,'#fff',800)}`;
const EVERY=`<g transform="translate(-68 0) scale(.95)">${manIcon('#11313a')}</g><g transform="translate(-4 0) scale(.95)">${womanIcon('#11313a')}</g><g transform="translate(66 4) scale(.9)">${wheelIcon('#11313a')}</g>`;
/* a stall lock, close up */
const lock=(free)=>`<rect x="-230" y="-210" width="460" height="430" rx="34" fill="#fff"/><rect x="-196" y="-178" width="392" height="250" rx="125" fill="#c9d1d6"/><rect x="-196" y="-178" width="392" height="250" rx="125" fill="none" stroke="#98a4ab" stroke-width="7"/><path d="M-130 -58 A130 100 0 0 1 130 -58Z" fill="${free?'#2fa65c':'#e5484d'}" stroke="#5d686f" stroke-width="5"/><rect x="-92" y="-34" width="184" height="52" rx="26" fill="#eef2f4" stroke="#98a4ab" stroke-width="5"/><rect x="${free?-14:-60}" y="-30" width="28" height="44" rx="10" fill="#7d8990"/>${tx(0,140,48,free?'Green = free':'Red = busy',free?'#1f7f43':'#c5333a',800)}${tx(0,190,31,free?'You can go in':'Someone is inside','#11313a',600)}`;
return [
FILM.intro(K,dir,{title:'Find the Toilet',sub:'Toilets away from home, Part 1',lines:['t1','t2','t3'],shots:[{v:'walk'},{v:'mall',line:1,plus:-.1},{v:'path',line:2,plus:-.2}]}),

{key:'At the shops',build(root,b){
 const a=b.say('m1a',.4),c=b.say('m1b');
 const F=shots(K,root,b,dir,[{v:'path',at:0,from:1.2},{v:'watch',at:c-.2,fade:0},{v:'mall',at:c+5.2,from:1.5}]);const S=watchSign(root,520,300);
 b.fx('vibrate',c+.6).set(F.st,{shake:1},c+.6).set(F.st,{shake:0},c+1.4).to(S.S,{s:1},.4,c+2.3,'back').set(S.S,{x:1330,y:320},c+5.2);
 return t=>{F.draw(t);S.draw()}}},

{key:'Look for the sign',build(root,b){
 const a=b.say('m2a',.4),c=b.say('m2b'),d=b.say('m2c');
 const F=shots(K,root,b,dir,[{v:'soft',at:0}]);
 const H=addG(root,`<g>${hang(560)}</g><rect class="gl" x="-300" y="-96" width="600" height="192" rx="40" fill="none" stroke="#ffc928" stroke-width="14"/>`),gl=H.querySelector('.gl');const Q={y:-200,g:0,ar:0};
 const tile=(h)=>`<rect x="-190" y="-165" width="380" height="330" rx="34" fill="#fff"/><rect x="-172" y="-147" width="344" height="294" rx="22" fill="#1f4fbf"/>${h}`;
 const T=[pop(root,tile(`<g transform="translate(-6 8) scale(1.6)">${toiletIcon(1,'#fff')}</g>`),370,510),pop(root,tile(`<g transform="translate(-68 0) scale(1.45)">${manIcon('#fff')}</g><g transform="translate(68 0) scale(1.45)">${womanIcon('#fff')}</g>`),800,510),pop(root,tile(`${tx(0,-10,72,'Toilets','#fff',800)}${tx(0,92,88,'WC','#ffc928',800)}`),1230,510)];
 const ring=addG(root,'<circle r="66" fill="none" stroke="#ffc928" stroke-width="13"/>'),big=addG(root,arrowIcon('#ffc928',1,3.2));
 b.to(Q,{y:220},.8,a+1,'out').fx('ding',a+1.9).to(Q,{g:1},.3,a+1.8).to(Q,{g:0},.4,c-.2);
 [c,c+1.7,c+4.4].forEach((at,k)=>b.to(T[k].S,{s:1},.4,at,'back').fx('pop',at));
 T.forEach(x=>b.to(x.S,{s:0},.3,d-.1,'in'));b.to(Q,{ar:1},.4,d+.9,'back').fx('tick',d+.9);
 return t=>{F.draw(t);setT(H,`translate(800 ${Q.y})`);op(gl,Q.g);T.forEach(x=>x.draw());op(ring,Q.ar);setT(ring,'translate(1030 220)');op(big,Q.ar);setT(big,`translate(${800+(RM?0:Math.sin(t*5)*26)} 500)`)}}},

{key:'Follow the arrows',build(root,b){
 const a=b.say('m3a',.4);
 const F=shots(K,root,b,dir,[{v:'path',at:0},{v:'sign',at:a+3.7,from:1}]);b.wait(1.6);
 const H=addG(root,hang(500).replace('scale(.8)','rotate(-90) scale(.8)'));const fl=[0,1,2].map(k=>addG(root,arrowIcon('#ffc928',1,1.7))),A={o:0};
 b.to(A,{o:1},.4,a+.5).to(A,{o:0},.3,a+3.5);
 return t=>{F.draw(t);op(H,A.o);setT(H,'translate(500 220)');fl.forEach((g,k)=>{op(g,A.o*(RM?1:.35+.65*Math.max(0,Math.cos(t*4-k*1.1))));setT(g,`translate(${680-k*22} ${650-k*125}) scale(1 ${.8-k*.08}) rotate(-97)`)})}}},

{key:'Ask for help',build(root,b){
 const a=b.say('m4a',.4),c=b.say('m4b'),d=b.say('m4c'),e=b.say('m4d');
 const F=shots(K,root,b,dir,[{v:'soft',at:0,from:3},{v:'staff',at:a+1.9,fade:0},{v:'lift',at:d+.1,fade:0},{v:'staff',at:e-.1,from:9.6,fade:0}]);b.wait(.8);
 const qm=pop(root,`<circle r="120" fill="#fff"/><g transform="translate(-4 4) scale(1.1)">${toiletIcon(1,'#11313a')}</g><circle cx="98" cy="-88" r="52" fill="#ff7a45"/>${tx(98,-66,64,'?','#fff',800)}`,800,400);
 const badge=pop(root,`<path d="M-118 18 L-262 -4" stroke="#ffc928" stroke-width="10" stroke-linecap="round"/><circle cx="-280" cy="-6" r="18" fill="none" stroke="#ffc928" stroke-width="10"/><rect x="-130" y="-78" width="290" height="170" rx="20" fill="#fff" stroke="#1f4fbf" stroke-width="8"/><rect x="-130" y="-78" width="290" height="58" rx="20" fill="#1f4fbf"/>${tx(15,-36,34,'STAFF','#fff',800)}${tx(15,46,46,'Sam','#11313a',800)}`,1330,280);
 const pin=addG(root,`<rect x="-44" y="-24" width="88" height="50" rx="8" fill="#fff" stroke="#1f4fbf" stroke-width="5"/>${tx(0,10,28,'Sam','#11313a',800)}`),PN={o:0};
 const B1=bubble(root,'Excuse me, where is the toilet, please?',-1);B1.S.x=490;B1.S.y=190;const B2=bubble(root,'Thank you!',-1);B2.S.x=430;B2.S.y=190;
 b.to(qm.S,{s:1},.4,a+.5,'back').to(qm.S,{s:0},.2,a+1.6).set(PN,{o:1},a+1.9).to(badge.S,{s:1},.4,a+4,'back').fx('ding',a+4).to(badge.S,{s:0},.25,c-.1).to(B1.S,{s:1},.4,c+.4,'back').fx('pop',c+.4).set(B1.S,{s:0},d+.05).set(PN,{o:0},d+.1).set(PN,{o:1},e-.1).to(B2.S,{s:1},.4,e+.5,'back').fx('pop',e+.5);
 return t=>{F.draw(t);op(pin,PN.o);setT(pin,'translate(1045 270) rotate(2)');qm.draw();badge.draw();B1.draw();B2.draw()}}},

{key:'The right door',build(root,b){
 const a=b.say('m5a',.4),c=b.say('m5b'),d=b.say('m5c');b.wait(.6);
 const F=shots(K,root,b,dir,[{v:'sign',at:0},{v:'soft',at:a+1.9}]);
 const D=[[`<g transform="scale(1.45)">${manIcon('#1f4fbf')}</g>`,'MEN','#2f62d9'],[`<g transform="scale(1.45)">${womanIcon('#c03060')}</g>`,'WOMEN','#c9577a'],[EVERY,'EVERYONE','#2b8f80']].map(([i,n,col],k)=>pop(root,doorSign(i,n,col),340+k*460,420));
 const M=[1,0,1].map((ok,k)=>pop(root,`<circle r="68" fill="#fff"/>${ok?check(56,'#2563eb'):cross(56)}`,500+k*460,210));const O={o:0},W=[1,1,1].map(()=>({o:1}));
 [2.2,3.3,5.2].forEach((x,k)=>b.to(D[k].S,{s:1},.4,a+x,'back').fx('pop',a+x));
 b.to(M[0].S,{s:1},.4,c+.8,'back').fx('ding',c+.8).to(D[0].S,{s:1.06},.3,c+.8).to(M[1].S,{s:1},.4,c+4.9,'back').to(D[0].S,{s:1},.3,d).to(M[2].S,{s:1},.4,d+.7,'back').fx('ding',d+.7).to(D[2].S,{s:1.06},.3,d+.7);
 return t=>{F.draw(t);D.forEach(x=>x.draw());M.forEach(x=>x.draw())}}},

{key:'Pick a free stall',build(root,b){
 const a=b.say('m6a',.4),c=b.say('m6b');b.wait(.7);
 const F=shots(K,root,b,dir,[{v:'stalls',at:0}]);
 const G=pop(root,lock(1),500,410),R=pop(root,lock(0),1100,410),ok=pop(root,`<circle r="62" fill="#fff"/>${check(50,'#2563eb')}`,700,215),L=label(K,root,800,620,'Stall = little room with a door',{w:720});
 b.to(L.S,{s:1},.4,a+3.2,'back').to(L.S,{s:0},.2,c-.2).to(G.S,{s:1},.4,c+1.2,'back').fx('ding',c+1.2).to(R.S,{s:1},.4,c+2.9,'back').fx('click',c+2.9).to(ok.S,{s:1},.4,c+5.9,'back').to(G.S,{s:1.06},.3,c+5.9).fx('ding',c+5.9);
 return t=>{F.draw(t);L.draw();G.draw();R.draw();ok.draw()}}},

FILM.recap(K,dir,{bg:'soft',items:[['soft','Look for the sign',`<g transform="translate(0 -6) scale(.72)">${toiletSign(0,420)}</g>`],['path','Follow the arrows',`<g transform="scale(1.9)">${arrowIcon('#ffc928',1,1)}</g>`],['staff','Ask for help'],['sign','The right door'],['stalls','Green stall','<circle r="46" fill="#fff"/><circle r="36" fill="#2fa65c"/>']],ids:['r1','r2','r3','r4','r5'],intro:'e1',outro:['e2']})
]},{snapAt:{1:7,2:3.2,3:3,4:10,5:10,6:15.5}});
