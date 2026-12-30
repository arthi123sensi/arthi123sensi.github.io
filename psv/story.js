'use strict';
(()=>{
const $=id=>document.getElementById(id),{poses,mix,walk,draw}=Character;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const INK='#12302a',MAIN='#0f5a4b',GOLD='#d8971c',WASH='#fbf1da',LEAF='#2f8f6b';
const calm=matchMedia('(prefers-reduced-motion: reduce)'),low=matchMedia('(max-height: 480px)');

/* ---------- World layout: 1 unit is about 1% of the character's height; up is negative.
   Every chapter is a floor. Positions below are relative to that floor. ---------- */
const HALF=240,DROP=150;
// The bazaar building in the traders scene; the character walks along the street in front of it.
const SHOP={w:246,h:221};
const names=['Nature movement', 'Ayyappan Trust', 'Vanigar Day', 'Vanigar Peravai', 'Kumbabishekam', 'Mariamman Vizha', 'Trichy District', 'Christmas guest'],whens=['Jan 2025', 'Apr 2025', 'Jun 2025', 'Nov 2025', 'Jan 2026', 'Jun 2026', 'Dec 2026', 'Dec 2026'],LAST=names.length-1;
const step=i=>({x:i%2?-85:85,y:i*DROP});

/* ---------- Timeline, measured in screens of scrolling ---------- */
const segs=[],chapters=[],cams=[];let t=0,x=-40,y=0,f=0,face=1;
const add=(kind,len,to={})=>{
  if(to.x!==undefined&&to.x!==x&&kind!=='glide')face=Math.sign(to.x-x);
  const s={kind,t0:t,t1:t+len,x0:x,y0:y,x1:to.x??x,y1:to.y??y,f0:f,f1:to.f??f,h:to.h,out:to.out,face};
  if(kind==='glide')face=1;
  segs.push(s);t=s.t1;x=s.x1;y=s.y1;f=s.f1;return s};
const cam=y=>cams.push({t,f,y});
const chapter=(id,run)=>{const c={id,t0:t,y0:id==='journey'?100:0};cam(c.y0);run();c.t1=t;c.y1=id==='journey'?LAST*DROP+100:0;chapters.push(c);if(id!=='journey')cam(0)};
// Step off the inner edge (out = -1 left, 1 right) and float down to the next floor.
const drop=(out,x,y=0)=>add('glide',1.25,{x,y,f:f+1,out});
let fix,ask,open;const stops=[];
chapter('home',()=>{add('wave',.5);add('walk',.45,{x:-222})});
drop(-1,-205);
chapter('traders',()=>{add('stand',.4);add('walk',.85,{x:0});add('greet',.75);add('walk',.9,{x:222})});
drop(1,-190);
chapter('temple',()=>{add('stand',.3);add('walk',.45,{x:-62});fix=add('reach',1);add('stand',.4);add('walk',.5,{x:-222})});
drop(-1,-190);
chapter('nature',()=>{add('stand',.2);add('walk',.35,{x:-30});ask=add('present',1.2);add('stand',.3);add('walk',.6,{x:222})});
drop(1,85);
chapter('journey',()=>{for(let i=0;i<=LAST;i++){if(i)add('jump',.5,{...step(i),h:34});stops.push(i?segs.at(-1).t0+.25:t);cam(step(i).y+100);add('stand',.55);cam(step(i).y+100)}});
drop(-1,-200);
chapter('harmony',()=>{open={t0:t};add('stand',.3);add('walk',.9,{x:0});open.t1=t;add('greet',.9);add('walk',.6,{x:222})});
drop(1,-200);
chapter('contact',()=>{add('stand',.15);add('walk',.5,{x:-92});add('greet',.8)});
const total=t;

/* ---------- Scenery ---------- */
const el=(tag,a,s='')=>`<${tag} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}>${s}</${tag}>`;
const rect=(x,y,w,h,f,r=0,m='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${m}/>`;
const text=(x,y,s,size=14,f=INK,m='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" data-size="${size}" ${m}>${s}</text>`;
const at=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
const tree=(x,s=1)=>`<g transform="translate(${x} 0) scale(${s})"><path d="M-3 0L-2 -40H2L3 0Z" fill="${INK}"/><circle cy="-58" r="24" fill="${INK}"/><circle cx="-17" cy="-44" r="15" fill="${INK}"/><circle cx="17" cy="-46" r="16" fill="${INK}"/></g>`;
const island=()=>`<path d="M${-HALF} -1.5H${HALF}Q${HALF-34} 17 ${HALF-96} 19Q70 40 6 31Q-70 42 -136 21Q${-HALF+40} 19 ${-HALF} -1.5Z" fill="${INK}"/>`;
const tuft=x=>`<path d="M${x-8} 0Q${x-6} -8 ${x-9} -12Q${x-2} -8 ${x-1} 0Q${x} -10 ${x+3} -15Q${x+4} -7 ${x+4} 0Q${x+8} -6 ${x+12} -9Q${x+9} -4 ${x+9} 0Z" fill="${INK}"/>`;
const palm=(x,s=1)=>`<g transform="translate(${x} 0) scale(${s})"><path d="M-5 0Q4 -50 -2 -104L4 -104Q12 -50 6 0Z" fill="${INK}"/>${[-160,-125,-80,-35,0,20,-185].map(a=>`<path d="M0 0Q22 -16 50 4Q24 -4 0 5Z" fill="${LEAF}" transform="translate(1 -104) rotate(${a})"/>`).join('')}</g>`;
const floors=chapters.map(()=>'');let p='';
const floor=(i,s,grass=[])=>floors[i]=(i===4?'':island()+grass.map(tuft).join(''))+s;
// ---- Cartoon shops (bazaar in the traders scene, his own shop in the contact scene) ----
const RED='#c23a3a',CREAM='#f6e3bd',BLUE='#2d6fa8',STEEL='#c9d4d8',edge=`stroke="${INK}" stroke-width="2" stroke-linejoin="round"`,thin=`stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"`;
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const dot=(x,y,r,f,m='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`;
const logo=(x,y,s)=>`<image href="assets/vr-watermark.webp" x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}"/>`;
// Striped awning with a scalloped edge: x = left, y = top, n = number of stripes
const awning=(x,y,w,h,n,c)=>many(n,i=>{const q=w/n,a=x+i*q;return `<path d="M${a+4*(1-2*i/n)} ${y}H${a+q+4*(1-2*(i+1)/n)}L${a+q} ${y+h}a${q/2} ${q/2.4} 0 0 1 ${-q} 0Z" fill="${i%2?'#fff':c}" ${thin}/>`});
const pot=(x,y,s,c=STEEL)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -15H6L4 -12Q12 -9 10 -3Q8 0 5 0H-5Q-8 0 -10 -3Q-12 -9 -4 -12Z" fill="${c}" ${thin}/><path d="M-5 -8Q-7 -5 -5 -3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></g>`;
const heap=(x,y,c)=>[[-8,0],[0,0],[8,0],[-4,-6],[4,-6],[0,-12]].map(([a,b])=>dot(x+a,y+b,4.6,c,thin)).join('');
const crate=(x,y,c)=>heap(x,y-13,c)+rect(x-15,y-12,30,12,'#b9793a',1,thin)+`<path d="M${x-15} ${y-6}H${x+15}" stroke="${INK}" stroke-width="1"/>`;
const shopper=(x,c,skin,hair,sari)=>at(x,0,`<g transform="scale(1.5)">`+(sari?`<path d="M-6 -36L-11 0H11L6 -36Z" fill="${c}" ${thin}/><path d="M-6 -36L6 -20L9 -4" fill="none" stroke="${GOLD}" stroke-width="2.5"/>`:rect(-6,-20,5,20,INK)+rect(1,-20,5,20,INK)+rect(-7,-38,14,20,c,4,thin))+dot(0,-45,6.5,skin,thin)+`<path d="M-7 -44Q-8 -54 0 -53Q8 -54 7 -45Q3 -50 -3 -49Z" fill="${hair}"/>`+(sari?dot(-7,-44,3.2,hair):'')+'</g>');
const bunting=(x0,x1,y)=>`<path d="M${x0} ${y}Q${(x0+x1)/2} ${y+14} ${x1} ${y}" fill="none" stroke="${INK}" stroke-width="1.2"/>`+many(11,i=>{const t=(i+.5)/11,x=x0+(x1-x0)*t,q=y+28*t*(1-t);return `<path d="M${x-5} ${q}H${x+5}L${x} ${q+10}Z" fill="${[RED,GOLD,LEAF,BLUE][i%4]}"/>`});
// One stall: dark opening, counter and awning
const stall=(x,c,goods)=>rect(x-37,-104,74,104,'#24483f',0,edge)+goods+awning(x-40,-116,80,20,8,c);
const bazaar=()=>{const L=-SHOP.w/2,w=SHOP.w,h=SHOP.h;return rect(L,-h,w,h,CREAM,2,edge)+rect(L-5,-h,w+10,9,RED,2,edge)+
  // upper floor: a row of windows
  [-95,-57,-19,19,57,95].map(x=>rect(x-13,-196,26,38,MAIN,2,thin)+`<path d="M${x} -196V-158M${x-13} -178H${x+13}" stroke="${CREAM}" stroke-width="2"/>`+rect(x-16,-158,32,5,GOLD,1,thin)).join('')+
  rect(L+4,-146,w-8,26,MAIN,3,edge)+text(0,-128,'குளித்தலை பஜார்',15,'#fff')+
  stall(-80,RED,rect(-112,-62,64,4,GOLD)+pot(-102,-62,1)+pot(-80,-62,1.1,GOLD)+pot(-58,-62,1)+rect(-112,-34,64,4,GOLD)+pot(-100,-34,1.1,'#d98a4a')+pot(-76,-34,1)+pot(-56,-34,.9,GOLD)+pot(-94,0,1.5)+pot(-62,0,1.6,GOLD))+
  stall(0,LEAF,many(5,i=>dot(-26+i*13,-78,4,'#ffd35a')+`<path d="M${-26+i*13} -92V-82" stroke="#fff" stroke-width="1"/>`)+crate(-19,-30,'#d9483b')+crate(17,-30,'#f0a02c')+rect(-36,-30,72,5,'#8c5a2b',1,thin)+crate(-19,0,'#6aa84f')+crate(17,0,'#8e4585'))+
  stall(80,GOLD,rect(48,-88,64,3,STEEL)+[[54,RED],[67,BLUE],[80,GOLD],[93,LEAF],[106,'#8e4585']].map(([x,c])=>`<path d="M${x-6} -86H${x+6}L${x+5} -42H${x-5}Z" fill="${c}" ${thin}/><path d="M${x-5} -50H${x+5}" stroke="#fff" stroke-width="2"/>`).join('')+many(4,i=>rect(50+i%2*4,-9-i*8,56,8,[BLUE,RED,GOLD,LEAF][i],3,thin)))+bunting(L+2,-L-2,-212)};
const vendor=x=>at(x,0,`<path d="M-26 -72V-22M26 -72V-22" stroke="${INK}" stroke-width="3"/>`+awning(-34,-84,68,14,6,RED)+heap(-14,-39,'#f0a02c')+heap(13,-39,'#6aa84f')+rect(-32,-34,64,16,'#b9793a',2,edge)+[-18,18].map(q=>dot(q,-9,9,'#fff',edge)+dot(q,-9,2,INK)).join(''));
// His own shop, drawn from the real one: striped awning, product board, brooms, shutter, balcony and cycles
const cycle=(x,c)=>at(x,0,[-13,13].map(q=>dot(q,-10,9.5,'none',edge)+dot(q,-10,1.8,INK)).join('')+`<path d="M-13 -10L-5 -25H9L13 -10M-5 -25L1 -10H-13M1 -10L9 -25L7 -32H13" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M-10 -28H-1" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`);
const goods=[
  `<path d="M-6 5V-4H6V5M-6 1H6" fill="none" stroke="#fff" stroke-width="2"/>`,rect(-4,-7,8,14,RED,1)+`<path d="M-4 -2H4" stroke="#fff"/>`,
  `<g transform="translate(0 6)">${pot(0,0,.75)}</g>`,rect(-7,-5,14,9,'#fff',1)+rect(-5,-3,10,5,INK),
  dot(0,-2,5,'none','stroke="#fff" stroke-width="1.5"')+`<path d="M0 -2V7M-4 7H4M-4 -2H4" stroke="#fff" stroke-width="1.5"/>`,rect(-6,-6,12,12,'#fff',1)+dot(0,1,3.5,BLUE)];
const hexes=(x,y)=>many(9,i=>{const r=Math.floor(i/3),a=x+(i%3-1)*25,b=y+r*27;return at(a,b,`<path d="M0 -13L11.500 -6.500V6.500L0 13L-11.500 6.500V-6.500Z" fill="${BLUE}" stroke="#fff" stroke-width="1.8"/>`+goods[(i*2+r)%6])});
const myShop=()=>rect(-136,-221,272,221,CREAM,3,edge)+rect(-140,-224,280,9,BLUE,2,edge)+
  // upper floor
  rect(-128,-210,38,44,'#6a62b5',1,thin)+many(6,i=>dot(-118+i%3*10,-200+Math.floor(i/3)*20,2.6,'#fff'))+rect(-88,-210,18,44,RED,1,thin)+rect(62,-208,66,42,'#a9b8bd',1,thin)+`<path d="M84 -208V-166M106 -208V-166" stroke="${INK}" stroke-width="1.2"/>`+
  many(4,i=>`<path d="M-132 ${-196+i*8}H-70M60 ${-196+i*8}H132" stroke="${INK}" stroke-width="1.3"/>`)+rect(-136,-168,72,7,'#8fa6b3',1,thin)+rect(56,-168,80,7,'#8fa6b3',1,thin)+
  // name board
  rect(-128,-152,256,27,'#fff',3,edge)+text(0,-131.500,'VR கோபால் செட்டியார் சன்',21,RED)+
  // product board, entrance, shutter
  rect(-130,-104,86,104,'#7dbb3c',2,edge)+hexes(-87,-76)+
  rect(-40,-104,78,104,'#1f2b28',0,edge)+[[14,RED],[19,GOLD],[24,LEAF],[29,BLUE]].map(([x,c],i)=>`<path d="M${x} 0L${x+(i-1.5)*2} -72" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`).join('')+rect(-34,-46,20,46,STEEL,2,thin)+`<path d="M-34 -30H-14M-18 -42V-34M-18 -26V-14" stroke="${INK}" stroke-width="1.3"/>`+pot(-2,0,1.3,GOLD)+pot(-2,-19,.9)+
  rect(42,-104,90,104,BLUE,2,edge)+rect(54,-88,66,88,STEEL,0,thin)+many(10,i=>`<path d="M54 ${-80+i*8}H120" stroke="#8b9a9f" stroke-width="1.3"/>`)+
  awning(-134,-122,176,20,14,RED)+logo(0,-190,66)+cycle(62,RED)+cycle(101,LEAF);
floor(0,palm(178,.8)+palm(214,.55),[-190,-110,60,100]);
floor(1,vendor(-178)+bazaar()+shopper(-122,BLUE,'#8c5330','#1d1a18')+shopper(150,RED,'#a8673f','#1d1a18',1),[-222,-134,180,225]);
// Temple gopuram. The golden kalasam rises to the top while the character reaches up.
const tier=(y,w,h,c)=>`<path d="M${-w/2} ${y}L${-w/2+7} ${y-h}H${w/2-7}L${w/2} ${y}Z" fill="${c}"/>`+rect(-w/2-4,y-4,w+8,6,GOLD,2)+Array.from({length:Math.floor(w/22)},(_,i,k=Math.floor(w/22))=>`<path class="glow" d="M${(i-(k-1)/2)*20-5} ${y-7}v-${h-20}a5 6 0 0 1 10 0v${h-20}Z" fill="#24483f"/>`).join('');
floor(2,at(85,0,rect(-84,-52,168,52,INK,2)+rect(-90,-58,180,8,GOLD,2)+`<path d="M-17 0V-28A17 17 0 0 1 17 -28V0Z" fill="${WASH}"/>`+[-62,-40,40,62].map(q=>rect(q-4,-48,8,48,'#24483f')).join('')+
  tier(-58,148,38,MAIN)+tier(-96,122,34,INK)+tier(-130,96,32,MAIN)+tier(-162,72,30,INK)+`<path d="M-32 -192Q0 -222 32 -192Z" fill="${GOLD}"/>`)+
  `<g id="piece"><path d="M-8 0Q-14 -9 -5 -14L-3 -18H3L5 -14Q14 -9 8 0Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/><path d="M-3 -18L0 -28L3 -18Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.2"/></g>`,[-215,-120,195]);
// A sapling that grows into a tree
floor(3,`<g transform="translate(75 0)"><ellipse rx="26" ry="5" fill="${INK}"/><g id="sapling"><path d="M-3 0L-2 -44H2L3 0Z" fill="${INK}"/><circle cy="-62" r="25" fill="${LEAF}"/><circle cx="-18" cy="-47" r="16" fill="${MAIN}"/><circle cx="18" cy="-49" r="17" fill="${LEAF}"/></g></g>`+tree(190,.6)+tree(-205,.5),[-150,-90,20,140]);
// Milestones
p=rect(-4,-34,8,LAST*DROP+110,INK,4);
for(let i=0;i<=LAST;i++){const s=step(i);p+=rect(s.x<0?-20:0,s.y+34,20,8,INK)+at(s.x,s.y,rect(-75,0,150,60,INK,5)+rect(-75,0,150,28,i%2?GOLD:MAIN,5)+text(0,19.5,names[i],15,i%2?INK:'#fff')+text(0,49,whens[i],15,'#fff'))}
floor(4,p);
// Temple, mosque and church side by side; their windows light up one after another
const lit=s=>s.replace(/class="glow"/g,'class="win"'),DIM='#24483f';
const mandir=rect(-84,-52,168,52,INK,2)+rect(-90,-58,180,8,GOLD,2)+`<path d="M-17 0V-28A17 17 0 0 1 17 -28V0Z" fill="${WASH}"/>`+lit(tier(-58,148,38,MAIN)+tier(-96,122,34,INK)+tier(-130,96,32,MAIN)+tier(-162,72,30,INK))+`<path d="M-32 -192Q0 -222 32 -192Z" fill="${GOLD}"/><path d="M-7 -206Q-12 -214 -4 -219L0 -232L4 -219Q12 -214 7 -206Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
const minaret=x=>rect(x-6,-124,12,124,MAIN)+rect(x-9,-98,18,5,GOLD,1)+rect(x-9,-126,18,5,GOLD,1)+`<path d="M${x-7} -126Q${x-9} -138 ${x} -148Q${x+9} -138 ${x+7} -126Z" fill="${LEAF}"/><path d="M${x} -148V-156" stroke="${GOLD}" stroke-width="2.5"/>`;
const masjid=rect(-50,-66,100,66,LEAF,2)+rect(-54,-70,108,7,GOLD,2)+`<path d="M-31 -70Q-46 -98 -16 -116Q-5 -122 0 -132Q5 -122 16 -116Q46 -98 31 -70Z" fill="${MAIN}"/><path d="M0 -132V-140" stroke="${GOLD}" stroke-width="2.5"/><path d="M4 -155A8 8 0 1 0 8 -144A7 7 0 1 1 4 -155Z" fill="${GOLD}"/><path d="M-13 0V-28Q-13 -40 0 -48Q13 -40 13 -28V0Z" fill="${WASH}"/>`+[-34,34].map(q=>`<path class="win" d="M${q-7} -16V-38Q${q-7} -46 ${q} -51Q${q+7} -46 ${q+7} -38V-16Z" fill="${DIM}"/>`).join('')+minaret(-60)+minaret(60);
const church=rect(-72,-96,144,96,WASH,2,`stroke="${INK}" stroke-width="3"`)+`<path d="M-84 -94L0 -156L84 -94Z" fill="${INK}"/><path d="M0 -156V-188M-10 -177H10" stroke="${INK}" stroke-width="5"/><path d="M-16 0V-30A16 16 0 0 1 16 -30V0Z" fill="${MAIN}"/><circle class="win" cy="-112" r="11" fill="${DIM}"/>`+[-52,-32,32,52].map(q=>`<path class="win" d="M${q-7} -30V-60A7 8 0 0 1 ${q+7} -60V-30Z" fill="${DIM}"/>`).join('');
floor(5,`<g transform="translate(-152 0) scale(.66)">${mandir}</g>${masjid}<g transform="translate(150 0) scale(.78)">${church}</g>`+
  `<g id="sign"><path d="M0 14C-30 -6 -17 -26 0 -12C17 -26 30 -6 0 14Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/></g>`,[-225,-78,80,225]);
// His shop
floor(6,at(74,0,myShop()),[-225,-150,228]);
$('props').innerHTML=floors.map(s=>`<g class="floor">${s}</g>`).join('');
const brolly=`<path d="M0 4V-46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-46 -42Q-40 -80 0 -82Q40 -80 46 -42Q34 -50 23 -42Q12 -50 0 -42Q-12 -50 -23 -42Q-34 -50 -46 -42Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
// A hot air balloon carries the character back up when the visitor scrolls up. He stands in the basket:
// the envelope and ropes are drawn behind him, the basket front over his legs. y=0 is under his feet.
const airship=time=>{
  const f=1+Math.sin(time*17)*.14+Math.sin(time*29)*.1,skin='M-15 -146C-26 -168 -72 -186 -72 -232C-72 -274 -40 -300 0 -300C40 -300 72 -274 72 -232C72 -186 26 -168 15 -146Z';
  const gore=(o,i,c)=>`<path d="M0 -300C${o*1.33} -300 ${o*1.33} -186 ${o*.2} -146H${i*.2}C${i*1.33} -186 ${i*1.33} -300 0 -300Z" fill="${c}"/>`;
  return {back:`<path d="M-27 -34L-14 -146M27 -34L14 -146M-19 -36L-7 -146M19 -36L7 -146" stroke="${INK}" stroke-width="1.8"/>`+
      `<path d="${skin}" fill="${MAIN}"/>${gore(54,-54,GOLD)}${gore(33,-33,WASH)}${gore(13,-13,LEAF)}`+
      `<path d="M-68 -211Q0 -190 68 -211" fill="none" stroke="${INK}" stroke-width="5"/><path d="${skin}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`+
      `<path d="M-46 -262Q-38 -280 -22 -287" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`+
      `<g transform="translate(0 -122) scale(1 ${f.toFixed(2)})"><path d="M-7 0Q-10 -12 0 -27Q10 -12 7 0Z" fill="${GOLD}"/><path d="M-3.500 0Q-5 -7 0 -15Q5 -7 3.500 0Z" fill="#fff3c4"/></g>`+
      `<path d="M-17 -119H17" stroke="${INK}" stroke-width="2.5"/>`+rect(-8,-123,16,8,INK,2)+rect(-27,-36,54,8,'#6b4420',3),
    front:`<path d="M-29 -34H29L24 3Q23 6 19 6H-19Q-23 6 -24 3Z" fill="#b9793a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`+
      `<path d="M-27 -22H27M-26 -12H26M-25 -2H25M-15 -33L-13 5M0 -33V5M15 -33L13 5" stroke="#7a4c20" stroke-width="1.8"/>`+rect(-32,-39,64,8,'#8c5a2b',4,`stroke="${INK}" stroke-width="1.8"`)};
};
const can=`<path d="M-6 0H10V13H-6Z" fill="${MAIN}"/><path d="M10 9L20 2" stroke="${MAIN}" stroke-width="3.5" stroke-linecap="round"/><path d="M22 6V12M26 8V15" stroke="#5aa9c9" stroke-width="2" stroke-linecap="round"/>`;

/* ---------- State at a point on the timeline ---------- */
const find=v=>segs.find(s=>v<=s.t1)||segs.at(-1);
const prog=(s,v)=>clamp((v-s.t0)/(s.t1-s.t0));
function actor(v,dir,time){
  const s=find(v),u=prog(s,v);const ax=FX[s.f0]+s.x0,bx=FX[s.f1]+s.x1,ay=FY[s.f0]+s.y0,by=FY[s.f1]+s.y1;let px=lerp(ax,bx,u),py=lerp(ay,by,u),pose=poses.stand,tool='',ride=0;
  // Held poses ease in and out so nothing snaps at a boundary.
  const hold=(name,to)=>mix(poses.stand,to||poses[name],Math.min(ease(u/.2),s===segs.at(-1)?1:ease((1-u)/.2)));
  if(s.kind==='walk'){
    const d=Math.abs(px-ax),e=Math.abs(bx-px),amp=ease(Math.min(d,e)/26);
    pose=mix(poses.stand,walk(dir*s.face*(px-ax)/15,1),amp);
  }else if(s.kind==='jump'){
    const a=clamp((u-.18)/.64),m=ease(a);px=lerp(ax,bx,m);py=lerp(ay,by,m)-s.h*4*m*(1-m);
    pose=u<.18?mix(poses.stand,poses.crouch,ease(u/.18)):u<.82?mix(poses.crouch,poses.air,Math.min(ease(a/.25),ease((1-a)/.25))):mix(poses.crouch,poses.stand,ease((u-.82)/.18));
  }else if(s.kind==='glide'){
    const edge=ax+s.out*(s.f0===4?100:20),v=clamp((u-.1)/.9);
    px=u<.2?lerp(ax,edge,ease(u/.2)):lerp(edge,bx,ease((u-.2)/.65));
    py=lerp(ay,by,lerp(v,ease(v),.75))-Math.sin(Math.PI*clamp(u/.22))*22;
    const w={...poses.wave};w.rf+=Math.sin(time*5)*.32;
    pose=mix(poses.stand,mix(poses.glide,w,lift),Math.min(ease(u/.12),ease((1-u)/.1)));
    ride=lift*Math.min(ease(u/.1),ease((1-u)/.1));
    if(phone)px=lerp(px,clamp(px,-190,190),ride); // keep the whole balloon on a narrow screen
    if(u>.03&&u<.97&&lift<.98)tool=`<g transform="scale(${(1-lift).toFixed(3)})">${brolly}</g>`;
  }else if(s.kind==='reach'){
    const r={...poses.reach};r.lf+=Math.sin(u*16)*.08;pose=hold('',r);
  }else if(s.kind==='wave'){
    const w={...poses.wave};w.rf+=Math.sin(time*5)*.32;pose=mix(poses.stand,w,ease((1-u)/.35));
  }else if(s.kind==='greet'){
    const w={...poses.wave};w.rf+=Math.sin(time*5)*.32;pose=hold('',w);
  }else if(s.kind==='present'){pose=hold('present');if(s===ask&&u>.08&&u<.92)tool=can}
  if(s.kind==='stand')pose={...pose,la:pose.la+Math.sin(time*1.8)*.04,ra:pose.ra-Math.sin(time*1.8)*.04};
  return {x:px,y:py,pose,tool,ride,flip:['greet','reach','present','wave','glide'].includes(s.kind)?1:s.face*dir};
}
// The camera only ever travels up and down.
function camera(v){
  let i=cams.findIndex(c=>c.t>v);if(i<0)i=cams.length-1;const b=cams[i],a=cams[Math.max(0,i-1)];
  return lerp(FY[a.f]+a.y,FY[b.f]+b.y,b.t>a.t?ease((v-a.t)/(b.t-a.t)):1);
}

/* ---------- Drawing ---------- */
let W,H,S,phone,FX=[],FY=[],on=null,pos=0,dir=1,way=1,lift=0,shown='';
const set=(id,k,v)=>$(id).setAttribute(k,v),panels=chapters.map(c=>$(c.id)),cards=[...document.querySelectorAll('article')];
const glows=[...document.querySelectorAll('.glow')],wins=[...document.querySelectorAll('.win')];
function layout(){
  const want=!calm.matches&&!low.matches;
  if(want!==on){on=want;document.documentElement.classList.toggle('story',on);$('story').style.height='';still(!on)}
  W=innerWidth;H=innerHeight;phone=W<=900;S=phone?Math.min(W/540,H/900):Math.min(H/610,W/1000);
  // Scenes alternate right and left on wide screens; floors sit just over one screen apart.
  const gap=Math.max(780,H/S*.86+60);let fy=0;
  chapters.forEach((c,i)=>{FX[i]=phone?0:(i%2?-.23:.23)*W/S;FY[i]=fy;fy+=gap+(c.id==='journey'?LAST*DROP:0)});
  document.querySelectorAll('.floor').forEach((n,i)=>n.setAttribute('transform',`translate(${FX[i]} ${FY[i]})`));

  if(on)$('story').style.height=`calc(${total*100}vh + 100svh)`;
}
const span=()=>$('story').offsetHeight-$('stage').offsetHeight;
function render(time){
  const v=pos*total,a=actor(v,dir,time),c=camera(v);
  $('world').setAttribute('transform',`translate(${(W/2).toFixed(1)} ${(H*(phone?.9:.85)-c*S).toFixed(1)}) scale(${S.toFixed(4)})`);
  let body=draw(a.pose,{tool:a.tool});
  if(a.ride>.01){const b=airship(time),g=s=>`<g transform="scale(${a.ride.toFixed(3)})">${s}</g>`;body=g(b.back)+body+g(b.front)}
  $('hero').innerHTML=`<g transform="translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${a.flip} 1)">${body}</g>`;
  $('mini').innerHTML=`<g transform="scale(${a.flip} 1)">${draw(a.pose)}</g>`;$('mini').style.top=pos*100+'%';
  const f=ease(prog(fix,v)*1.15);
  set('piece','transform',`translate(${lerp(-50,85,ease(f*1.4-.4))} ${lerp(-100,-206,ease(f*1.5))-Math.sin(Math.PI*f)*14})`);
  $('piece').setAttribute('opacity',ease(prog(fix,v)*6));
  glows.forEach((l,i)=>l.setAttribute('fill',prog(fix,v)>.8+i*.008?'#ffe08a':'#24483f'));
  set('sapling','transform',`scale(${lerp(.22,1.95,ease(prog(ask,v)*1.05))})`);
  const w=prog(open,v);wins.forEach((l,i)=>l.setAttribute('fill',w>.2+.7*i/wins.length?'#ffe08a':'#24483f'));
  set('sign','transform',`translate(0 ${lerp(-150,-190,ease(w*2-1))})`);set('sign','opacity',ease(w*2-1));
  // Text panels
  let cur=0;
  chapters.forEach((ch,i)=>{const top=FY[i]+ch.y0,end=FY[i]+ch.y1,dy=(c<top?top-c:c>end?end-c:0)*S,n=panels[i];
    n.style.translate=`0 ${dy.toFixed(1)}px`;n.classList.toggle('on',Math.abs(dy)<H*.5);if(v>=ch.t0-.6)cur=i});
  let k=0;stops.forEach((q,i)=>{if(v>=q)k=i});cards.forEach((n,i)=>n.classList.toggle('on',i===k));
  mark(chapters[cur].id);
}
const navFor={};
function mark(id){if(id===shown)return;shown=id;document.documentElement.dataset.page=id;
  document.querySelectorAll('.top nav a').forEach(n=>n.dataset.go===(navFor[id]||id)?n.setAttribute('aria-current','true'):n.removeAttribute('aria-current'));
  document.querySelectorAll('#track a').forEach(n=>n.dataset.go===id?n.setAttribute('aria-current','true'):n.removeAttribute('aria-current'));
}
// Plain version: a still character introduces each section.
function still(show){
  document.querySelectorAll('.still').forEach(n=>n.remove());if(!show)return;
  // Phones held sideways and visitors with animations off still get every scene, as a still picture.
  const spots=[[-60,'wave',125],[0,'wave',235],[-70,'reach',240],[-40,'present',215],null,[0,'wave',235],[-92,'wave',235]];
  panels.forEach((n,i)=>{n.style.translate='';const q=spots[i];if(!q)return;
    const art=floors[i].replace('font-size="21"','font-size="13.5"').replace('id="piece"','transform="translate(85 -206)"').replace('id="sapling"','transform="scale(1.95)"').replace('id="sign"','transform="translate(0 -190)"').replace(/(class="(?:glow|win)"[^>]*fill=")#24483f/g,'$1#ffe08a');
    n.insertAdjacentHTML('beforeend',`<svg class="still" viewBox="-242 ${-q[2]} 484 ${q[2]+44}" aria-hidden="true">${art}<g transform="translate(${q[0]} 0)">${draw(poses[q[1]])}</g></svg>`)});
}

/* ---------- Scrolling and navigation ---------- */
const spot=id=>{const c=chapters.find(c=>c.id===id);return id==='home'?0:id==='contact'?1:(c.t0+Math.min(.3,(c.t1-c.t0)/2))/total};
function go(id,smooth=true){
  if(!on){$(id).scrollIntoView();return}
  const y=spot(id)*span();scrollTo({top:y,behavior:smooth&&Math.abs(y-scrollY)<innerHeight*6?'smooth':'instant'});
}
const labels={home:'Home',traders:'Traders',temple:'Temple',nature:'Nature',journey:'Journey',harmony:'Harmony',contact:'Contact'};
$('track').insertAdjacentHTML('beforeend',chapters.map(c=>`<a href="#${c.id}" data-go="${c.id}" aria-label="${labels[c.id]}" title="${labels[c.id]}" style="top:${spot(c.id)*100}%"></a>`).join(''));
const menu=$('menu'),openMenu=v=>{menu.setAttribute('aria-expanded',v);document.querySelector('.top').classList.toggle('open',v)};
menu.addEventListener('click',()=>openMenu(menu.getAttribute('aria-expanded')!=='true'));
addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))openMenu(false)});
document.addEventListener('click',e=>{const n=e.target.closest('[data-go]');if(!n||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();history.replaceState(null,'','#'+n.dataset.go);go(n.dataset.go)});
// Tabbing to a link in another chapter brings that chapter into view.
panels.forEach(n=>n.addEventListener('focusin',()=>{if(on&&!n.classList.contains('on'))go(n.id,false)}));
cards.forEach((n,i)=>n.addEventListener('focusin',e=>{if(on&&!n.classList.contains('on')){e.stopPropagation();scrollTo({top:(stops[i]+.3)/total*span(),behavior:'instant'})}}));
addEventListener('resize',layout);calm.addEventListener('change',layout);low.addEventListener('change',layout);
layout();
if(location.hash&&$(location.hash.slice(1)))requestAnimationFrame(()=>go(location.hash.slice(1),false));
let last=0;
function frame(ms){
  if(on){const dt=Math.min(.05,(ms-last)/1000),target=clamp(scrollY/Math.max(1,span())),d=target-pos;
    if(Math.abs(d)*total>.004)dir=way=d>0?1:-1;else if(Math.abs(d)*total<.0008)dir=1;
    lift+=((way<0?1:0)-lift)*(1-Math.exp(-dt*9)); // blends umbrella and hot air balloon
    pos=Math.abs(d)*total>6?target:pos+d*(1-Math.exp(-dt*10));render(ms/1000)}
  last=ms;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
