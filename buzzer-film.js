/* Going on my own, Part 1: the film version of Jay's toilet buzzer. Voice, questions: buzzer.js, buzzer-audio.js.
   Footage: Pexels (free licence). Room and boy: Pavel Danilyuk 5182804, 5182688, 5182803, 5182805, 5182683.
   Watch: 9130464. Bathroom: 15887134. The private step uses the cartoon. No face is shown. */
FILM.lesson((K,cartoon,dir)=>{
const {addG,tx,setT,op,toiletIcon,RM}=K,{shots,label}=FILM;
FILM.clips(dir,['room','read','page','watch','down','write','door','inside','toilet','sink']);
const STAR=r=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+(Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q).toFixed(1)}return `<path d="${d}Z" fill="#ffc928" stroke="#e0a400" stroke-width="3" stroke-linejoin="round"/>`};
/* the toilet picture that the watch shows, drawn large beside it */
const sign=(root,x,y)=>{const g=addG(root,`<rect x="-150" y="-150" width="300" height="300" rx="66" fill="#1b2026"/><rect x="-128" y="-128" width="256" height="256" rx="48" fill="#8fd2f7"/><g transform="translate(-4 -6) scale(1.35)">${toiletIcon(1,'#11313a')}</g>${tx(0,106,34,'Toilet time','#11313a',800)}`);const S={s:0};return{S,draw(){setT(g,`translate(${x} ${y}) scale(${S.s})`)}}};
/* the bathroom before the light is on */
const dark=(root,o)=>{const g=addG(root,'<rect width="1600" height="900" fill="#0b1016"/>'),S={o};return{S,draw(){op(g,S.o)}}};
return [
FILM.intro(K,dir,{title:"Jay's Toilet Buzzer",sub:'Going on my own, Part 1',lines:['t1','t2','t3'],shots:[{v:'room'},{v:'watch',line:1,plus:3.1},{v:'page',line:2,plus:-.4}]}),

{key:'Buzz! Toilet time',build(root,b){
 const a=b.say('o1a',.5),c=b.say('o1b');
 const F=shots(K,root,b,dir,[{v:'read',at:0},{v:'watch',at:a+3.1,fade:0}]);const S=sign(root,520,300);
 b.fx('vibrate',a+3.5).set(F.st,{shake:1},a+3.5).set(F.st,{shake:0},a+4.3).to(S.S,{s:1},.4,c+.2,'back').fx('vibrate',c+3.4).set(F.st,{shake:1},c+3.4).set(F.st,{shake:0},c+4.2);
 return t=>{F.draw(t);S.draw()}}},

{key:'Stop and go',build(root,b){
 const a=b.say('o2a',.5),c=b.say('o2b');
 const F=shots(K,root,b,dir,[{v:'read',at:0,from:4},{v:'down',at:a+.7,fade:0},{v:'door',at:c-.2}]);
 const D=dark(root,.5);b.set(D.S,{o:0},0).fx('bookdown',a+2.3).to(D.S,{o:.5},.3,c-.2);
 return t=>{F.draw(t);D.draw()}}},

{key:'Go by yourself',build(root,b){
 const a=b.say('o3a',.4),c=b.say('o3b');
 const F=shots(K,root,b,dir,[{v:'door',at:0,from:3.5},{v:'inside',at:c-.1,fade:0},{v:'toilet',at:c+1.85,fade:0}]);
 const D=dark(root,.5);
 const L=[label(K,root,420,680,'Light on',{tick:1}),label(K,root,800,680,'Door shut',{tick:1}),label(K,root,1180,680,'Lid up',{tick:1})];
 const up=addG(root,'<path d="M640 610 Q600 440 740 380" fill="none" stroke="#ffc928" stroke-width="16" stroke-linecap="round"/><path d="M712 350 L770 366 L738 418Z" fill="#ffc928" stroke="#ffc928" stroke-width="8" stroke-linejoin="round"/>');const U={o:0};
 b.fx('switch',c+.15).to(D.S,{o:0},.18,c+.15);[.1,1,1.9].forEach((d,k)=>b.to(L[k].S,{s:1},.35,c+d,'back'));b.fx('door',c+1.05).to(U,{o:1},.3,c+2).to(U,{o:0},.4,c+4.4);
 return t=>{F.draw(t);D.draw();op(up,U.o);L.forEach(l=>l.draw())}}},

{key:'Sit and try',build(root,b){
 const F=shots(K,root,b,dir,[{v:'toilet',at:0}]);
 const C=FILM.cartoon(K,root,b,cartoon[4],590,120,960);
 return t=>{F.draw(t);C(t)}}},

{key:'Get a star',build(root,b){
 const a=b.say('o5a',.4),c=b.say('o5b');
 const F=shots(K,root,b,dir,[{v:'room',at:0,from:2}]);
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],full=[[1,1,0,1],[1,1,1,0]];let cells='';
 days.forEach((d,i)=>{cells+=tx(-360+i*120,-150,28,d,'#4a6870',700);for(let r=0;r<4;r++){cells+=`<rect x="${-408+i*120}" y="${-130+r*102}" width="96" height="90" rx="14" fill="#fff" stroke="#e6d6ab" stroke-width="3"/>`;if(full[i]&&full[i][r])cells+=`<g transform="translate(${-360+i*120} ${-85+r*102})">${STAR(30)}</g>`}});
 const shade=addG(root,'<rect width="1600" height="900" fill="#0d2026" opacity=".38"/>');
 const card=addG(root,`<rect x="-452" y="-282" width="920" height="600" rx="22" fill="#000" opacity=".22"/><rect x="-460" y="-290" width="920" height="600" rx="22" fill="#fffdf6"/>${tx(0,-208,46,'My star chart')}${cells}`);
 const S=addG(root,`<circle class="gl" r="62" fill="#ffe27a" opacity=".7"/>${STAR(30)}`),gl=S.firstChild;
 const Q={y:1300},st={x:1290,y:250,s:0,g:0};
 b.to(Q,{y:430},.8,a+.3,'out').to(st,{s:2.4},.35,a+1.7,'back').to(st,{x:680,y:345,s:1},.8,a+2.3,'io').fx('pop',a+3.1).to(st,{g:1,s:1.35},.3,c+.9,'back').fx('sparkle',c+.9).to(st,{s:1.1},.3,c+1.4);
 return t=>{F.draw(t);setT(card,`translate(800 ${Q.y}) rotate(-1)`);setT(S,`translate(${st.x} ${st.y}) scale(${st.s})`);op(gl,st.g*(RM?.7:.55+.2*Math.sin(t*5)))}}},

{key:'Body alarm too',build(root,b){
 const a=b.say('o6a',.5),c=b.say('o6b');
 const F=shots(K,root,b,dir,[{v:'write',at:0},{v:'down',at:c+3.1,fade:0},{v:'door',at:c+5,from:2}]);const D=dark(root,0);b.to(D.S,{o:.5},.3,c+5).fx('switch',c+5.9).to(D.S,{o:0},.18,c+5.9).wait(.9);
 const rings=addG(root,[0,1,2].map(()=>'<circle r="70" fill="none" stroke="#ff7a45" stroke-width="12"/>').join('')),A={on:0},L=label(K,root,800,680,'Body alarm = toilet time',{w:640});
 b.to(A,{on:1},.4,c+.2).fx('rumble',c+.3).to(L.S,{s:1},.4,c+1.2,'back').set(A,{on:0},c+3.05).to(L.S,{s:0},.2,c+3).fx('bookdown',c+4.7);
 return t=>{F.draw(t);[...rings.children].forEach((r,k)=>{const p=(t*.8+k/3)%1;setT(r,`translate(800 390) scale(${.4+p*1.5})`);op(r,A.on*(1-p))});L.draw();D.draw()}}},

FILM.recap(K,dir,{bg:'room',items:[['watch','Buzz = go'],['down','Stop and go'],['door','Go by yourself'],['toilet','Sit and try'],['room','Get a star',`<g transform="scale(2.2)">${STAR(30)}</g>`],['write','Body alarm too']],ids:['r1','r2','r3','r4','r5','r6'],intro:'e1',outro:['e2']})
]},{snapAt:{2:3.5,6:7}});
