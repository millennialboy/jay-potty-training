/* Dressing myself, Part 2: the film version of Zips and buttons. Voice, questions: zip.js, zip-audio.js.
   Footage: Pexels (free licence). Boy: Pavel Danilyuk 5182804, 5182806 (bag), 5184433 (shoes). Jeans: 7792882. White zip: 4201601. Straps: 8994976.
   The waistband, the trouser button, the trouser zip and the pin use the cartoon. No face is shown. */
FILM.lesson((K,cartoon,dir)=>{
const {addG,op}=K,{shots,label}=FILM;
FILM.clips(dir,['room','bag','shoes','jeans','zipup','press','rip']);
const STAR=r=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+(Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q).toFixed(1)}return `<path d="${d}Z" fill="#ffc928" stroke="#e0a400" stroke-width="3" stroke-linejoin="round"/>`};
/* a step shown by the cartoon in a frame, over a calm shot */
const framed=(key,k,v)=>({key,build(root,b){const F=shots(K,root,b,dir,[{v,at:0}]);addG(root,'<rect width="1600" height="900" fill="#0d2026" opacity=".25"/>');const C=FILM.cartoon(K,root,b,cartoon[k],300,142,1030);return t=>{F.draw(t);C(t)}}});
return [
FILM.intro(K,dir,{title:'Zips and Buttons',sub:'Dressing myself, Part 2',lines:['t1','t2','t3'],shots:[{v:'bag'},{v:'shoes',line:2,plus:-.2}]}),
framed('Stretch and pull',1,'room'),
framed('Push the button',2,'jeans'),
framed('Zip up slowly',3,'jeans'),

/* the cartoon shows the pin and the box; then a real zip goes up */
{key:'Pin in the box',build(root,b){
 const at={},say=b.say;b.say=(id,...r)=>at[id]=say.call(b,id,...r);
 const list=[{v:'room',at:0}];
 const G=addG(root,'<rect width="1600" height="900" fill="#0d2026" opacity=".25"/>'),C=FILM.cartoon(K,G,b,cartoon[4],300,142,1030);b.say=say;
 const s=at.z4b+1.5;list.push({v:'zipup',at:s,fade:0});
 const F=shots(K,root,b,dir,list),S={o:1},L=label(K,root,1270,690,'Pull the zip up',{tick:1});
 b.set(S,{o:0},s).to(L.S,{s:1},.35,s+.4,'back').wait(.3);
 return t=>{F.draw(t);C(t);op(G,S.o);L.draw()}}},

{key:'Pull and press',build(root,b){
 const a=b.say('z5a',.4),c=b.say('z5b');
 const F=shots(K,root,b,dir,[{v:'shoes',at:0,from:2},{v:'press',at:a+1.3,fade:0},{v:'rip',at:c,fade:0},{v:'press',at:c+1.8,fade:0,from:1.5}]);
 const L=[['Pull it tight',520],['Press it down',1010]].map(([w,x])=>label(K,root,x,680,w,{tick:1})),M=[['Open',520],['Close',1010]].map(([w,x])=>label(K,root,x,680,w,{w:230}));
 b.to(L[0].S,{s:1},.35,a+1.5,'back').to(L[1].S,{s:1},.35,a+2.7,'back').fx('clack',a+3.2);L.forEach(l=>b.to(l.S,{s:0},.15,c-.2));
 b.fx('rip',c+.2).to(M[0].S,{s:1},.3,c+.3,'back').to(M[1].S,{s:1},.3,c+1.9,'back').fx('clack',c+2.7);
 return t=>{F.draw(t);L.forEach(l=>l.draw());M.forEach(l=>l.draw())}}},

{key:'Practice, no rush',build(root,b){
 const a=b.say('z6a',.4),c=b.say('z6b');
 const F=shots(K,root,b,dir,[{v:'bag',at:0}]);
 const g=addG(root,[0,1,2,3,4].map(k=>`<g transform="translate(${560+k*120} 180)">${STAR(48)}</g>`).join('')),N={n:0};
 [0,1,2,3,4].forEach(k=>b.set(N,{n:k+1},c+.4+k*.5).fx('pop',c+.4+k*.5));
 return t=>{F.draw(t);[...g.children].forEach((e,k)=>op(e,k<N.n?1:0))}}},

FILM.recap(K,dir,{bg:'room',items:[['c1','Stretch and pull'],['c2','Push the button'],['c3','Zip up slowly'],['c4','Pin in the box'],['press','Pull and press'],['bag','Practice, no rush']],ids:['r1','r2','r3','r4','r5','r6'],intro:'e1',outro:['e2']})
]},{snapAt:{1:4,2:9.8,3:6,4:4.5,5:3.4,6:10}});
