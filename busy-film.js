/* Tricky moments, Part 3: the film version of Busy toilets. Voice, questions: busy.js, busy-audio.js.
   Footage: Pexels (free licence). Shopping centre: Anvar Tushakov 4750061. Queue: 6229552, 5699940. Flush: 854680. Hands: 856001.
   Boy with headphones: Pavel Danilyuk 5184434. Photos with a slow camera move: washroom and dryer 17461785, stalls 13181569, quiet door 6899539.
   Signs and locks are drawn; the knock on the door uses the cartoon. No face is shown; nobody is in the toilet room. */
FILM.lesson((K,cartoon,dir)=>{
const {addG,tx,setT,op,manIcon,womanIcon,wheelIcon,toiletSign,check,cross,RM,dur}=K,{shots,label}=FILM;
FILM.clips(dir,['crowd','wash','mall','queue','end','move','stalls','flush','dryer','ears','quiet','hands']);
const pop=(root,html,x,y)=>{const g=addG(root,html);const S={s:0,x,y};return{S,draw(){setT(g,`translate(${S.x} ${S.y}) scale(${S.s})`)}}};
const lock=(root,x)=>{const g=addG(root,`<rect x="-180" y="-170" width="360" height="330" rx="30" fill="#fff"/><rect x="-152" y="-142" width="304" height="196" rx="98" fill="#c9d1d6" stroke="#98a4ab" stroke-width="6"/><path class="w" d="M-102 -46 A102 82 0 0 1 102 -46Z" stroke="#5d686f" stroke-width="5"/><rect x="-72" y="-28" width="144" height="42" rx="21" fill="#eef2f4" stroke="#98a4ab" stroke-width="5"/><rect class="b" y="-25" width="24" height="36" rx="9" fill="#7d8990"/><g class="r">${tx(0,122,44,'Red: busy','#c5333a',800)}</g><g class="f">${tx(0,122,44,'Green: free','#1f7f43',800)}</g>`);
 const q=s=>g.querySelector(s),S={s:0,f:0};return{S,draw(){const f=S.f>.5;setT(g,`translate(${x} 400) scale(${S.s})`);q('.w').setAttribute('fill',f?'#2fa65c':'#e5484d');q('.b').setAttribute('x',f?-12:-46);op(q('.r'),f?0:1);op(q('.f'),f?1:0)}}};
/* a speech bubble under the boy, pointing up at him */
const say=(root,w,text,x,y)=>pop(root,`<path d="M-44 -48 L4 -120 L36 -48Z" fill="#fff"/><rect x="${-w/2}" y="-54" width="${w}" height="108" rx="34" fill="#fff"/>${tx(0,15,42,text,'#11313a',800)}`,x,y);
const HEAD='<path d="M-78 30 V-10 A78 78 0 0 1 78 -10 V30" fill="none" stroke="#2f62d9" stroke-width="20" stroke-linecap="round"/><rect x="-104" y="2" width="48" height="92" rx="22" fill="#1b2f66"/><rect x="56" y="2" width="48" height="92" rx="22" fill="#1b2f66"/>';
return [
FILM.intro(K,dir,{title:'Busy Toilets',sub:'Tricky moments, Part 3',lines:['t1','t2','t3'],shots:[{v:'crowd'},{v:'wash',line:1,plus:-.1},{v:'mall',line:2,plus:-.2}]}),

{key:'Join the end of the line',build(root,b){
 const a=b.say('u1a',.4),c=b.say('u1b'),d=b.say('u1c');
 const F=shots(K,root,b,dir,[{v:'queue',at:0},{v:'end',at:c-.1,fade:0},{v:'move',at:d-.1,fade:0}]);
 const S=pop(root,`<rect x="-216" y="-76" width="432" height="152" rx="26" fill="#fff"/>${toiletSign(0,420)}`,870,190),E=label(K,root,430,660,'End of the line',{tick:1}),N=label(K,root,1130,300,'Step, step',{w:340});
 b.to(S.S,{s:1},.4,a+2.2,'back').fx('pop',a+2.2).to(S.S,{s:0},.2,c-.3).to(E.S,{s:1},.4,c+1.6,'back').fx('ding',c+1.6).to(E.S,{s:0},.2,d-.3).to(N.S,{s:1},.35,d+2.8,'back').fx('step',d+2.9).fx('step',d+3.4);
 return t=>{F.draw(t);S.draw();E.draw();N.draw()}}},

{key:'Wait for green',build(root,b){
 const a=b.say('u2a',.4),c=b.say('u2b'),g=c+dur('u2b')-1.9;b.wait(1);
 const F=shots(K,root,b,dir,[{v:'stalls',at:0}]);
 const L=[380,800,1220].map(x=>lock(root,x)),no=pop(root,`<rect x="-310" y="-50" width="620" height="100" rx="28" fill="#fff"/><g transform="translate(-255 0)">${cross(28)}</g>${tx(30,13,36,"Don't knock. Don't peek.",'#11313a',700)}`,800,650),ok=pop(root,`<circle r="58" fill="#fff"/>${check(46,'#2563eb')}`,960,240);
 L.forEach((l,k)=>b.to(l.S,{s:1},.35,a+1+k*.25,'back'));b.fx('click',a+1.2).to(no.S,{s:1},.4,c+.2,'back').set(L[1].S,{f:1},g).fx('click',g).fx('ding',g+.15).to(L[1].S,{s:1.1},.3,g).to(ok.S,{s:1},.35,g+.4,'back').to(no.S,{s:0},.25,g);
 return t=>{F.draw(t);L.forEach(l=>l.draw());ok.draw();no.draw()}}},

{key:'Noisy? Ear defenders',build(root,b){
 const a=b.say('u3a',.4),c=b.say('u3b');b.wait(1);
 const F=shots(K,root,b,dir,[{v:'wash',at:0},{v:'flush',at:a+2.7,from:1.2,fade:0},{v:'dryer',at:a+3.9,fade:0},{v:'crowd',at:a+4.75,from:8,fade:0},{v:'ears',at:c-.1,fade:0}]);
 const W=[['FLUSH!',2.7,3.85,'#1d7fb0'],['ROAR!',3.9,4.7,'#c5333a'],['blah blah blah',4.75,5.9,'#6b46d6']].map(([w,s,e,col])=>{const p=pop(root,`<rect x="${-w.length*31-40}" y="-72" width="${w.length*62+80}" height="144" rx="40" fill="#fff"/>${tx(0,30,88,w,col,800)}`,1010,210);b.to(p.S,{s:1},.2,a+s,'back').to(p.S,{s:0},.1,a+e-.05);return p});
 b.fx('bigflush',a+2.7).fx('dryer',a+3.9);
 const P=pop(root,`<rect x="-190" y="-160" width="380" height="320" rx="34" fill="#fff"/><g transform="translate(0 -36)">${HEAD}</g>${tx(0,122,40,'Ear defenders','#11313a',800)}`,1310,300),ring=addG(root,`<circle r="100" fill="#fff" opacity=".85"/><circle r="100" fill="none" stroke="#2f9ec9" stroke-width="13"/>`),I=addG(root,tx(0,16,46,'In','#11313a',800)),O=addG(root,tx(0,16,46,'Out','#11313a',800)),B={o:0,s:.75,i:1},br=c+dur('u3b')-2.2;
 b.to(P.S,{s:1},.4,c+.3,'back').fx('pop',c+.3).to(B,{o:1},.3,br-.7).to(B,{s:1.15},1.2,br,'io').fx('inhale',br).set(B,{i:0},br+1.25).to(B,{s:.75},1.6,br+1.25,'io').fx('exhale',br+1.25);
 return t=>{F.draw(t);W.forEach(w=>w.draw());P.draw();setT(ring,`translate(1310 610) scale(${B.s})`);op(ring,B.o);[I,O].forEach((g,k)=>{setT(g,'translate(1310 610)');op(g,B.o*(k?1-B.i:B.i))})}}},

{key:"Knock? Someone's in here",build(root,b){
 const F=shots(K,root,b,dir,[{v:'stalls',at:0}]);
 const C=FILM.cartoon(K,root,b,cartoon[4],325,140,950);
 return t=>{F.draw(t);C(t)}}},

{key:'Too much? Ask for a quiet one',build(root,b){
 const a=b.say('u5a',.4),c=b.say('u5b');b.wait(.6);const q=a+dur('u5a')-2.6;
 const F=shots(K,root,b,dir,[{v:'mall',at:0},{v:'quiet',at:q}]);
 const BB=say(root,680,'Can we find a quiet toilet?',690,650);
 const D=pop(root,`<rect x="-250" y="-190" width="500" height="380" rx="34" fill="#fff"/><rect x="-232" y="-172" width="464" height="344" rx="22" fill="#2b8f80"/><rect x="-190" y="-138" width="380" height="200" rx="22" fill="#fff"/><g transform="translate(-105 -34) scale(1.15)">${manIcon('#11313a')}</g><g transform="translate(-10 -34) scale(1.15)">${womanIcon('#11313a')}</g><g transform="translate(95 -30) scale(1.1)">${wheelIcon('#11313a')}</g>${tx(0,134,56,'EVERYONE','#fff',800)}`,1010,350),N=pop(root,`<rect x="-300" y="-52" width="600" height="104" rx="28" fill="#fff"/><circle cx="-245" r="30" fill="#ff7a45"/>${tx(-245,14,42,'!','#fff',800)}${tx(35,13,36,"Don't hold it in for long",'#11313a',700)}`,1010,630);
 b.to(BB.S,{s:1},.4,a+1.8,'back').fx('pop',a+1.8).to(BB.S,{s:0},.2,q-.2).to(D.S,{s:1},.4,q+.6,'back').to(N.S,{s:1},.4,c+.5,'back').fx('ding',c+.5);
 return t=>{F.draw(t);BB.draw();D.draw();N.draw()}}},

{key:'Back to your grown-up',build(root,b){
 const a=b.say('u6a',.4),m=a+dur('u6a')-1.6;b.wait(3.6);
 const F=shots(K,root,b,dir,[{v:'wash',at:0,from:3},{v:'hands',at:a+2.75,from:.8,fade:0},{v:'mall',at:m}]);
 const L=['Pants up','Flush','Wash hands'].map((w,k)=>label(K,root,[430,770,1140][k],200,w,{tick:1,w:[320,260,380][k]})),BB=say(root,300,'All done!',735,640);
 [1.5,2.2,2.9].forEach((x,k)=>b.to(L[k].S,{s:1},.35,a+x,'back').fx('tick',a+x).to(L[k].S,{s:0},.2,m-.2));
 b.to(BB.S,{s:1},.4,m+2,'back').fx('sparkle',m+2);
 return t=>{F.draw(t);L.forEach(l=>l.draw());BB.draw()}}},

FILM.recap(K,dir,{bg:'crowd',items:[['queue','End of the line'],['stalls','Wait for green','<circle r="46" fill="#fff"/><circle r="36" fill="#2fa65c"/>'],['ears','Ear defenders'],['stalls',"Someone's in here",`<rect x="-130" y="-42" width="260" height="84" rx="26" fill="#fff" stroke="#11313a" stroke-width="4"/>${tx(0,11,32,'Knock, knock','#11313a',800)}`],['quiet','Ask for a quiet one',`<g transform="translate(50 0)"><rect x="-95" y="-62" width="190" height="124" rx="16" fill="#2b8f80"/><g transform="translate(-52 0) scale(.75)">${manIcon('#fff')}</g><g transform="translate(-2 0) scale(.75)">${womanIcon('#fff')}</g><g transform="translate(52 3) scale(.72)">${wheelIcon('#fff')}</g></g>`],['mall','Back to grown-up']],ids:['r1','r2','r3','r4','r5','r6'],intro:'e1',outro:['e2']})
]},{snapAt:{1:3.3,2:12.6,3:9,4:8.5,5:8.5,6:9.5}});
/* the question pictures: a clear moment of the step instead of its last frame */
{const quiz=LESSON.quiz;LESSON.quiz=K=>quiz({...K,snap:k=>K.snap(k,{1:10,3:9,4:8.5}[k])})}
