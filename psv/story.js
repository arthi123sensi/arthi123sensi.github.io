'use strict';
(()=>{
const $=id=>document.getElementById(id),{strip,loop,gait,hold,draw,mount}=Character;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const INK='#12302a',MAIN='#0f5a4b',GOLD='#d8971c',WASH='#fbf1da',LEAF='#2f8f6b';
const calm=matchMedia('(prefers-reduced-motion: reduce)'),low=matchMedia('(max-height: 480px)');

/* ---------- World layout: 1 unit is about 1% of the character's height; up is negative.
   Every chapter is a floor. Positions below are relative to that floor. ---------- */
const HALF=240,DROP=150,HAND=[20,-104]; // HAND: his raised hand, from his feet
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
// Leave from the edge (out = -1 left, 1 right): under an umbrella going down, in a hot air balloon coming back up.
const drop=(out,x,y=0)=>add('glide',1.25,{x,y,f:f+1,out});
let fix,ask,open,grow,show;const stops=[];
chapter('home',()=>{add('wave',.5);add('walk',.45,{x:-222})});
drop(-1,-205);
chapter('traders',()=>{add('stand',.4);add('walk',.85,{x:0});add('greet',.75);add('walk',.9,{x:222})});
drop(1,-190);
chapter('temple',()=>{add('stand',.3);add('walk',.45,{x:-62});fix=add('reach',1);add('stand',.4);add('walk',.5,{x:-222})});
drop(-1,-190);
chapter('nature',()=>{add('stand',.2);add('walk',.45,{x:-34});ask=add('kneel',.9);add('stand',.1);grow=add('run',1.5,{x:222})});
drop(1,85);
chapter('journey',()=>{for(let i=0;i<=LAST;i++){if(i)add('jump',.5,{...step(i),h:34});stops.push(i?segs.at(-1).t0+.25:t);cam(step(i).y+100);add('stand',.55);cam(step(i).y+100)}});
drop(-1,-200);
chapter('harmony',()=>{add('stand',.3);open=add('run',2,{x:222});add('stand',.35)});
drop(1,0);
chapter('gallery',()=>{show={t0:t};add('stand',.2);add('greet',2.6);show.t1=t;add('stand',.6);add('walk',.4,{x:70})});
drop(1,-200);
chapter('contact',()=>{add('stand',.15);add('walk',.5,{x:-92});add('greet',.8)});
const total=t;

/* ---------- Scenery ---------- */
const el=(tag,a,s='')=>`<${tag} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}>${s}</${tag}>`;
const rect=(x,y,w,h,f,r=0,m='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${m}/>`;
const text=(x,y,s,size=14,f=INK,m='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" data-size="${size}" ${m}>${s}</text>`;
const at=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
const rnd=seed=>()=>((seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;
const blades=(w,seed,big=1)=>{const r=rnd(seed);let d='';for(let x=-w;x<w;x+=2.1){const e=Math.min(1,(w-Math.abs(x))/(w*.32)),h=(2.5+r()*7*big+(r()>.93?7:0))*e,l=(r()-.5)*6;d+=`M${(x-.9).toFixed(1)} 1Q${(x+l*.2).toFixed(1)} ${(-h*.6).toFixed(1)} ${(x+l).toFixed(1)} ${(-h).toFixed(1)}Q${(x+l*.4+.8).toFixed(1)} ${(-h*.5).toFixed(1)} ${(x+1).toFixed(1)} 1Z`}return `<path d="${d}" fill="#23694a"/>`};
const soil=(w=HALF)=>`<radialGradient id="soil${w}" cx=".5" cy="0" r=".5" gradientTransform="translate(0 0) scale(1 2)"><stop offset=".45" stop-color="${INK}"/><stop offset=".72" stop-color="${INK}" stop-opacity=".62"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></radialGradient><rect x="${-w}" y="0" width="${2*w}" height="30" fill="url(#soil${w})"/>`+blades(w,w);
const island=()=>soil();
const tuft=x=>`<path d="M${x-8} 1Q${x-7} -9 ${x-12} -14Q${x-4} -9 ${x-3} 0Q${x-1} -13 ${x+2} -20Q${x+3} -8 ${x+3} 0Q${x+7} -8 ${x+13} -12Q${x+9} -5 ${x+8} 1Z" fill="${INK}"/>`;
// A branching tree. g is how far it has grown, 0 to 1.
const oak=(g,seed=11,size=1)=>{const r=rnd(seed),lv=Array(9).fill('');let leaf='';
  const go=(x,y,a,l,d)=>{const q=clamp(g*2.1-d*.13),ln=l*q,bend=(r()-.5)*.5,ex=x+Math.sin(a+bend*.4)*ln,ey=y-Math.cos(a+bend*.4)*ln,m=r(),k=r(),spread=.32+r()*.3;
    if(q>0)lv[d]+=`M${x.toFixed(1)} ${y.toFixed(1)}Q${(x+Math.sin(a-bend)*ln*.5).toFixed(1)} ${(y-Math.cos(a-bend)*ln*.5).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    const z=clamp(g*3.2-1.7-k*.5);
    if(d>4&&z>0)for(let i=0;i<4;i++){const u=ex+Math.sin(k*40+i*2.1)*7*size,v=ey+Math.cos(m*40+i*1.9)*6*size,c=(1.5+((k*7+i*.37)%1)*2.3)*z*size;leaf+=`M${(u-c).toFixed(1)} ${v.toFixed(1)}a${c.toFixed(1)} ${(c*.75).toFixed(1)} 0 1 0 ${(2*c).toFixed(1)} 0a${c.toFixed(1)} ${(c*.75).toFixed(1)} 0 1 0 ${(-2*c).toFixed(1)} 0`}
    if(d<8){go(ex,ey,a-spread*(.8+m*.5)+.02,l*(.72+k*.12),d+1);go(ex,ey,a+spread*(.8+k*.5),l*(.7+m*.14),d+1)}};
  go(0,2,.03,52*size,0);
  return lv.map((d,i)=>d&&`<path d="${d}" fill="none" stroke="#5a3d28" stroke-linecap="round" stroke-width="${(Math.max(.5,12*.62**i)*size*Math.min(1,.25+g)).toFixed(2)}"/>`).join('')+`<path d="${leaf}" fill="${LEAF}"/>`};
const FLOWERS=(()=>{const r=rnd(5);return Array.from({length:26},(_,i)=>[-205+i*16+r()*9,9+r()*11,['#e5484d','#f2b01e','#3e7be0','#d6569d','#f2b01e','#8b5bd6'][Math.floor(r()*6)],r()])})();
const blooms=g=>FLOWERS.map(([x,h,c,k])=>{const z=clamp(g*2.6-1.2-k*.4);return z?`<g transform="translate(${x.toFixed(1)} 0) scale(${z.toFixed(2)})"><path d="M0 1Q${(k*4-2).toFixed(1)} ${(-h/2).toFixed(1)} 0 ${(-h).toFixed(1)}M0 ${(-h*.4).toFixed(1)}l4 -4" fill="none" stroke="${INK}" stroke-width="1"/>${[0,72,144,216,288].map(a=>`<ellipse cy="-2.300" rx="1.500" ry="2.300" fill="${c}" transform="translate(0 ${(-h).toFixed(1)}) rotate(${a})"/>`).join('')}<circle cy="${(-h).toFixed(1)}" r="1.200" fill="#fff"/></g>`:''}).join('');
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
const stall=(x,c,goods)=>rect(x-37,-104,74,104,'#fff4d9',0,edge)+goods+awning(x-40,-116,80,20,8,c);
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
floor(0,`<g transform="translate(172 0)">${oak(1,17,.6)}</g>`,[-190,-110,60,100]);
floor(1,vendor(-178)+bazaar()+shopper(-122,BLUE,'#8c5330','#1d1a18')+shopper(150,RED,'#a8673f','#1d1a18',1),[-222,-134,180,225]);
// Temple gopuram. The golden kalasam rises to the top while the character reaches up.
const tier=(y,w,h,c)=>`<path d="M${-w/2} ${y}L${-w/2+7} ${y-h}H${w/2-7}L${w/2} ${y}Z" fill="${c}"/>`+rect(-w/2-4,y-4,w+8,6,GOLD,2)+Array.from({length:Math.floor(w/22)},(_,i,k=Math.floor(w/22))=>`<path class="glow" d="M${(i-(k-1)/2)*20-5} ${y-7}v-${h-20}a5 6 0 0 1 10 0v${h-20}Z" fill="#24483f"/>`).join('');
floor(2,at(85,0,rect(-84,-52,168,52,INK,2)+rect(-90,-58,180,8,GOLD,2)+`<path d="M-17 0V-28A17 17 0 0 1 17 -28V0Z" fill="${WASH}"/>`+[-62,-40,40,62].map(q=>rect(q-4,-48,8,48,'#24483f')).join('')+
  tier(-58,148,38,MAIN)+tier(-96,122,34,INK)+tier(-130,96,32,MAIN)+tier(-162,72,30,INK)+`<path d="M-32 -192Q0 -222 32 -192Z" fill="${GOLD}"/>`)+
  `<g id="piece"><path d="M-8 0Q-14 -9 -5 -14L-3 -18H3L5 -14Q14 -9 8 0Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/><path d="M-3 -18L0 -28L3 -18Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.2"/></g>`,[-215,-120,195]);
// He plants a seedling; it grows into a tree and the meadow flowers
floor(3,`<g id="tree" transform="translate(8 0)">${oak(1)}</g><g id="flowers">${blooms(1)}</g>`,[-225,-120,228]);
// Milestones
p=rect(-4,-34,8,LAST*DROP+110,INK,4);
for(let i=0;i<=LAST;i++){const s=step(i);p+=rect(s.x<0?-20:0,s.y+34,20,8,INK)+at(s.x,s.y,rect(-75,0,150,60,INK,5)+rect(-75,0,150,28,i%2?GOLD:MAIN,5)+text(0,19.5,names[i],15,i%2?INK:'#fff')+text(0,49,whens[i],15,'#fff'))}
floor(4,`<clipPath id="cut"><rect id="cutbox" x="-600" y="-999" width="1200" height="4000"/></clipPath><g clip-path="url(#cut)">${p}</g>`);
// Temple, mosque and church side by side; their windows light up one after another
const lit=s=>s.replace(/class="glow"/g,'class="win"'),DIM='#24483f';
const mandir=rect(-84,-52,168,52,INK,2)+rect(-90,-58,180,8,GOLD,2)+`<path d="M-17 0V-28A17 17 0 0 1 17 -28V0Z" fill="${WASH}"/>`+lit(tier(-58,148,38,MAIN)+tier(-96,122,34,INK)+tier(-130,96,32,MAIN)+tier(-162,72,30,INK))+`<path d="M-32 -192Q0 -222 32 -192Z" fill="${GOLD}"/><path d="M-7 -206Q-12 -214 -4 -219L0 -232L4 -219Q12 -214 7 -206Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
const minaret=x=>rect(x-6,-124,12,124,MAIN)+rect(x-9,-98,18,5,GOLD,1)+rect(x-9,-126,18,5,GOLD,1)+`<path d="M${x-7} -126Q${x-9} -138 ${x} -148Q${x+9} -138 ${x+7} -126Z" fill="${LEAF}"/><path d="M${x} -148V-156" stroke="${GOLD}" stroke-width="2.5"/>`;
const masjid=rect(-50,-66,100,66,LEAF,2)+rect(-54,-70,108,7,GOLD,2)+`<path d="M-31 -70Q-46 -98 -16 -116Q-5 -122 0 -132Q5 -122 16 -116Q46 -98 31 -70Z" fill="${MAIN}"/><path d="M0 -132V-140" stroke="${GOLD}" stroke-width="2.5"/><path d="M4 -155A8 8 0 1 0 8 -144A7 7 0 1 1 4 -155Z" fill="${GOLD}"/><path d="M-13 0V-28Q-13 -40 0 -48Q13 -40 13 -28V0Z" fill="${WASH}"/>`+[-34,34].map(q=>`<path class="win" d="M${q-7} -16V-38Q${q-7} -46 ${q} -51Q${q+7} -46 ${q+7} -38V-16Z" fill="${DIM}"/>`).join('')+minaret(-60)+minaret(60);
const church=rect(-72,-96,144,96,WASH,2,`stroke="${INK}" stroke-width="3"`)+`<path d="M-84 -94L0 -156L84 -94Z" fill="${INK}"/><path d="M0 -156V-188M-10 -177H10" stroke="${INK}" stroke-width="5"/><path d="M-16 0V-30A16 16 0 0 1 16 -30V0Z" fill="${MAIN}"/><circle class="win" cy="-112" r="11" fill="${DIM}"/>`+[-52,-32,32,52].map(q=>`<path class="win" d="M${q-7} -30V-60A7 8 0 0 1 ${q+7} -60V-30Z" fill="${DIM}"/>`).join('');
const lamp=`<path d="M-1.500 0V-74H1.500V0ZM-6 0H6V-4H-6ZM-6 -88L0 -96L6 -88L4 -74H-4Z" fill="${INK}"/>`,bench=`<path d="M-26 -24H26V-20H-26ZM-26 -16H26V-12H-26ZM-28 -11H28V-7H-28ZM-22 -24V0M22 -24V0" fill="${INK}" stroke="${INK}" stroke-width="3"/>`;
const RISE=[[-395,0,1,0,oak(1,23,.62)],[-255,-152,.98,.66,mandir],[-135,0,1,0,lamp],[0,0,1.12,.94,masjid],[140,0,1,0,bench],[262,150,1.12,.78,church],[395,0,1,0,oak(1,31,.6)]];
floor(5,`<g class="wideonly">${soil(470)}</g>`+RISE.map(([,x,,z,art])=>`<g class="rise" transform="translate(${x} 0) scale(${z})">${art}</g>`).join(''));
floor(6,'');
// His shop
floor(7,at(74,0,myShop()),[-225,-150,228]);
$('props').innerHTML=floors.map(s=>`<g class="floor">${s}</g>`).join('');
/* ---------- State at a point on the timeline ---------- */
const find=v=>segs.find(s=>v<=s.t1)||segs.at(-1);
const prog=(s,v)=>clamp((v-s.t0)/(s.t1-s.t0));
// He holds the umbrella (or the balloon's cord) with a raised hand; GRIP is that hand, from his feet.
// Between milestones he really jumps: bend the knees, leave the ground, rise a little, fall faster and faster, land bent.
function leap(u,ax,ay,bx,by){
  const u0=.24,u1=.7,h=30;
  if(u<=u0)return [ax,ay,strip('load',u/u0)];
  if(u>=u1)return [bx,by,strip('land',(u-u1)/(1-u1))];
  const a=(u-u0)/(u1-u0),D=by-ay,H0=D<0?h-D:h,k=2*H0+2*Math.sqrt(H0*H0+H0*D);
  return [lerp(ax,bx,a),ay-k*a+(D+k)*a*a,strip('air',a)];
}
const GRIP=[14,-93],bump=(a,k)=>Math.min(ease(a/k),ease((1-a)/k));
function actor(v,dir,time){
  const s=find(v),u=prog(s,v);const ax=FX[s.f0]+s.x0*(s.f0===5?wide:1),bx=FX[s.f1]+s.x1*(s.f1===5?wide:1),ay=FY[s.f0]+s.y0,by=FY[s.f1]+s.y1;let px=lerp(ax,bx,u),py=lerp(ay,by,u),pose=loop('idle',time/2.8),flip=1,open=0,air=0,hop=0;
  if(s.kind==='walk'||s.kind==='run'){pose=gait(s.kind,Math.abs(px-(dir>0?ax:bx)),Math.abs(bx-ax));flip=s.face*dir}
  else if(s.kind==='jump'){[px,py,pose]=leap(u,ax,ay,bx,by);hop=Math.sin(Math.PI*clamp((u-.24)/.46));flip=bx<ax?-1:1}
  else if(s.kind==='glide'){
    // u: arm up, umbrella opens, feet leave the ground, float, land, umbrella closes
    const a=clamp((u-.13)/.74),up=Math.min(u,1-u)/.07;air=bump(a,.16);open=clamp((Math.min(u,1-u)-.05)/.08);
    px=lerp(ax,bx,ease(a));py=lerp(ay,by,ease(a))-Math.sin(Math.PI*a)*lerp(80,phone?-25:30,lift);
    if(phone)px=lerp(px,clamp(px,-185,185),air); // keep the balloon on a narrow screen
    const g=air*(1-lift);pose=up<1?strip('grip',up):g<=0?strip('grip',1):g<1?strip('dangle',g):loop('hang',time/3.2)}
  else if(s.kind==='reach')pose=hold('reach',u);
  else if(s.kind==='wave')pose=u>.7?strip('raise',(1-u)/.3):loop('wave',time);
  else if(s.kind==='greet')pose=s===segs.at(-1)&&u>.5?loop('wave',time):hold('raise',u,loop('wave',time));
  else if(s.kind==='kneel')pose=strip('kneel',u);
  return {x:px,y:py,pose,flip,open,air,hop};
}
// The camera only ever travels up and down.
function camera(v){
  let i=cams.findIndex(c=>c.t>v);if(i<0)i=cams.length-1;const b=cams[i],a=cams[Math.max(0,i-1)];
  return lerp(FY[a.f]+a.y,FY[b.f]+b.y,b.t>a.t?ease((v-a.t)/(b.t-a.t)):1);
}

/* ---------- Drawing ---------- */
let W,H,S,phone,FX=[],FY=[],on=null,wide=1,way=1,lift=0,grown=-1,pos=0,dir=1,shown='';
const set=(id,k,v)=>$(id).setAttribute(k,v),panels=chapters.map(c=>$(c.id)),cards=[...document.querySelectorAll('article')];
const HEART='M0 10C-7 4 -11 0 -11 -4.500A5.600 5.600 0 0 1 0 -6.500A5.600 5.600 0 0 1 11 -4.500C11 0 7 4 0 10Z';
// Umbrella, drawn from the hand that holds it
const RIB=[-62,-37,-12.500,12.500,37,62],brolly=`<path d="M0 -92V7" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><g id="canopy">`+
  many(5,i=>{const a=RIB[i],b=RIB[i+1];return `<path d="M0 -88Q${a*.95} -86 ${a} -40Q${(a+b)/2} -49 ${b} -40Q${b*.95} -86 0 -88Z" fill="${i%2?MAIN:GOLD}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`})+`<path d="M0 -88V-97" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`;
// Hot air balloon: skin, ropes and burner behind him, the basket in front of his legs. y=0 is under his feet.
const SKIN='M-15 -146C-26 -168 -72 -186 -72 -232C-72 -274 -40 -300 0 -300C40 -300 72 -274 72 -232C72 -186 26 -168 15 -146Z',gore=(o,i,c)=>`<path d="M0 -300C${o*1.33} -300 ${o*1.33} -186 ${o*.2} -146H${i*.2}C${i*1.33} -186 ${i*1.33} -300 0 -300Z" fill="${c}"/>`;
const skin=`<path d="M-27 -34L-14 -146M27 -34L14 -146M-19 -36L-7 -146" stroke="${INK}" stroke-width="1.8"/><path d="${SKIN}" fill="${MAIN}"/>${gore(54,-54,GOLD)}${gore(33,-33,WASH)}${gore(13,-13,LEAF)}<path d="M-68 -211Q0 -190 68 -211" fill="none" stroke="${INK}" stroke-width="5"/><path d="${SKIN}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-46 -262Q-38 -280 -22 -287" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`+
  `<g transform="translate(0 -122)"><g id="flame"><path d="M-7 0Q-10 -12 0 -27Q10 -12 7 0Z" fill="${GOLD}"/><path d="M-3.500 0Q-5 -7 0 -15Q5 -7 3.500 0Z" fill="#fff3c4"/></g></g><path d="M-17 -119H17M8 -119L${GRIP}" stroke="${INK}" stroke-width="2.2"/>`+rect(-8,-123,16,8,INK,2)+rect(-27,-36,54,8,'#6b4420',3);
const basket=`<path d="M-29 -34H29L24 3Q23 6 19 6H-19Q-23 6 -24 3Z" fill="#b9793a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-27 -22H27M-26 -12H26M-25 -2H25M-15 -33L-13 5M0 -33V5M15 -33L13 5" stroke="#7a4c20" stroke-width="1.8"/>`+rect(-32,-39,64,8,'#8c5a2b',4,`stroke="${INK}" stroke-width="1.8"`);
const rig=k=>`<g id="${k}skin">${skin}</g><g id="${k}brolly">${brolly}</g><g id="${k}man"></g><g id="${k}basket">${basket}</g>`.replace('id="canopy"',`id="${k}canopy"`).replace('id="flame"',`id="${k}flame"`);
$('hero').innerHTML=rig('');$('mini').innerHTML=`<g id="ride">${rig('m')}</g>`+many(5,()=>`<path class="mheart" d="${HEART}" fill="#e0344a" opacity="0"/>`);
const prop=(id,on,at)=>{const n=$(id);n.style.display=on?'':'none';if(on)n.setAttribute('transform',at)};
const live=mount($('man')),small=mount($('mman')),glows=[...document.querySelectorAll('.glow')],wins=[...document.querySelectorAll('.win')],rises=[...document.querySelectorAll('#props .rise')];
/* ---------- Gallery: he sends up hearts, and each heart opens into a photo. Photos sit in a table, four above and three
   below, and he stands in the empty eighth place. Phones use two columns. The list is in gallery.js ---------- */
const heart=k=>`<svg class="heart ${k}" viewBox="-12 -11 24 22" aria-hidden="true"><path d="${HEART}"/></svg>`;
$('photos').innerHTML=PHOTOS.map(p=>`<img src="photos/${p.src}" width="${p.w}" height="${p.h}" alt="${p.alt||''}">`).join('')+PHOTOS.map(()=>heart('big')).join('')+heart('puff').repeat(6);
const shots=[...document.querySelectorAll('#photos img')],hearts=[...document.querySelectorAll('.big')],puffs=[...document.querySelectorAll('.puff')],minis=[...document.querySelectorAll('.mheart')];
let table;
function tabulate(){
  const N=shots.length,cols=phone?2:Math.ceil((N+1)/2),rows=Math.ceil((N+1)/cols),gap=phone?10:16,title=document.querySelector('#gallery h2'),
    x0=W*(phone?.05:.05),x1=W*(phone?.87:.93),y0=title.offsetTop+title.offsetHeight+(phone?12:18),y1=H*(phone?.9:.85)-10,
    w=Math.min((x1-x0-gap*(cols-1))/cols,((y1-y0-gap*(rows-1))/rows)*4/3),h=w*3/4,left=(x0+x1-w*cols-gap*(cols-1))/2,top=y1-h*rows-gap*(rows-1);
  const cell=i=>({x:left+(i%cols)*(w+gap),y:lerp(y0,top,.5)+Math.floor(i/cols)*(h+gap)});
  table={w,h,cell,man:cell(cols*rows-1).x+w/2};
  shots.forEach(n=>{n.style.width=w.toFixed(1)+'px';n.style.height=h.toFixed(1)+'px'});
}
function gallery(q,v,time){
  const {w,h,cell,man}=table,hx=man+HAND[0]*S,hy=H*(phone?.9:.85)+HAND[1]*S,gapT=.6/Math.max(1,shots.length-1);
  shots.forEach((n,i)=>{const c=cell(i),u=clamp((q-.1-i*gapT)/.18),e=ease((q-.24-i*gapT)/.1),cx=c.x+w/2,cy=c.y+h/2,b=hearts[i];
    // The heart climbs in a curve from his hand, swells, and the photo rises out of it
    const mx=lerp(hx,cx,.25),my=Math.min(hy,cy)-h*.35,x=(1-u)*(1-u)*hx+2*u*(1-u)*mx+u*u*cx,y=(1-u)*(1-u)*hy+2*u*(1-u)*my+u*u*cy,z=lerp(.12,.5,ease(u))*(1+e*.9);
    b.style.opacity=u>0?Math.min(1,u*8)*(1-e):0;b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(z*h/22).toFixed(3)}) rotate(${(Math.sin(u*9+i)*12*(1-u)).toFixed(1)}deg)`;
    n.style.opacity=ease(e*1.6);n.style.transform=`translate(${c.x.toFixed(1)}px,${(c.y+(1-e)*h*.22).toFixed(1)}px) scale(${lerp(.3,1,e).toFixed(3)})`});
  // Small hearts keep floating up while his hand is raised
  const on=ease((q-.06)/.06)*(1-ease((v-show.t1+.25)/.2));
  minis.forEach((n,i)=>{const k=(time*.45+i/minis.length)%1;n.setAttribute('opacity',(on*Math.min(1,k*6)*(1-k*.8)).toFixed(2));
    n.setAttribute('transform',`translate(${(14+Math.sin(k*5+i*2)*13).toFixed(1)} ${(-140-k*120).toFixed(1)}) scale(${(1+(i%3)*.35).toFixed(2)})`)});
  puffs.forEach((n,i)=>{const k=(time*.45+i/puffs.length)%1;n.style.opacity=on*Math.min(1,k*6)*(1-k);
    n.style.transform=`translate(${(hx+Math.sin(k*5+i*2)*14*S).toFixed(1)}px,${(hy-k*58*S).toFixed(1)}px) scale(${((.22+(i%3)*.09)*S*(.6+k*.6)).toFixed(3)})`});
}
function layout(){
  const want=!calm.matches&&!low.matches;
  if(want!==on){on=want;document.documentElement.classList.toggle('story',on);$('story').style.height='';still(!on)}
  W=innerWidth;H=innerHeight;phone=W<=900;S=phone?Math.min(W/540,H/900):Math.min(H/610,W/1000);
  // Scenes alternate right and left on wide screens; floors sit just over one screen apart.
  wide=phone?1:Math.min(2,(W/S/2-60)/222);
  const gap=Math.max(780,H/S*.86+60);let fy=0;
  chapters.forEach((c,i)=>{FX[i]=phone?0:[.23,-.23,.23,-.23,.23,0,0,.23][i]*W/S;FY[i]=fy;fy+=gap+(c.id==='journey'?LAST*DROP:0)});
  tabulate();FX[6]=(table.man-W/2)/S;
  document.querySelectorAll('.floor').forEach((n,i)=>n.setAttribute('transform',`translate(${FX[i]} ${FY[i]})`));

  if(on)$('story').style.height=`calc(${total*100}vh + 100svh)`;
}
const span=()=>$('story').offsetHeight-$('stage').offsetHeight;
// Show the umbrella (q1 open) and the balloon (q2 open); k is '' for the big man, 'm' for the small one
function gear(k,q1,q2,time){
  prop(k+'brolly',q1>.02,`translate(${GRIP}) scale(${Math.min(1,q1*3).toFixed(3)})`);if(q1>.02)set(k+'canopy','transform',`scale(${lerp(.12,1,ease(q1)).toFixed(3)} 1)`);
  prop(k+'skin',q2>.02,`scale(${ease(q2).toFixed(3)})`);prop(k+'basket',q2>.02,`scale(${ease(q2).toFixed(3)})`);
  if(q2>.02)set(k+'flame','transform',`scale(1 ${(1+Math.sin(time*17)*.14+Math.sin(time*29)*.1).toFixed(2)})`);
}
function render(time){
  const v=pos*total,a=actor(v,dir,time),c=camera(v);
  const view=`translate(${(W/2).toFixed(1)} ${(H*(phone?.9:.85)-c*S).toFixed(1)}) scale(${S.toFixed(4)})`;set('world','transform',view);set('air','transform',view);
  // Swing gently from the top of the umbrella, or rock with the balloon
  const swing=a.air*Math.sin(time*1.5)*lerp(5,1.6,lift),q1=a.open*(1-lift),q2=a.open*lift;
  set('hero','transform',`translate(${(a.x+a.air*Math.sin(time*.9)*5).toFixed(1)} ${(a.y+a.air*Math.sin(time*1.9)*3).toFixed(1)}) rotate(${swing.toFixed(2)} ${GRIP[0]} ${lerp(-170,-220,lift).toFixed(0)})`);
  live(`scale(${a.flip} 1)`,a.pose);gear('',q1,q2,time);
  // The small man on the side line does whatever the big man does
  small(`scale(${a.flip} 1)`,a.pose);
  set('ride','transform',`translate(0 ${(-a.hop*34).toFixed(1)}) scale(${lerp(1.25,1.02,a.open).toFixed(3)}) rotate(${swing.toFixed(2)} 14 -170)`);
  gear('m',q1,q2,time);$('mini').style.top=pos*100+'%';
  const f=ease(prog(fix,v)*1.15);
  set('piece','transform',`translate(${lerp(-50,85,ease(f*1.4-.4))} ${lerp(-100,-206,ease(f*1.5))-Math.sin(Math.PI*f)*14})`);
  $('piece').setAttribute('opacity',ease(prog(fix,v)*6));
  glows.forEach((l,i)=>l.setAttribute('fill',prog(fix,v)>.8+i*.008?'#ffe08a':'#24483f'));
  const g=clamp(prog(ask,v)*.12+ease(prog(grow,v)*1.1)*.88);
  if(Math.abs(g-grown)>.004||g!==grown&&(g===0||g===1)){grown=g;$('tree').innerHTML=oak(g);$('flowers').innerHTML=blooms(g)}
  // On phones the scenes lie in front of the text, so milestones already passed stop below it
  const cut=phone?(panels[4].offsetTop+panels[4].offsetHeight-H*.9)/S+clamp(c-FY[4],chapters[4].y0,chapters[4].y1):-999;
  set('cutbox','y',cut.toFixed(1));
  const w=prog(open,v),front=lerp(-222,222,w)*wide;
  rises.forEach((n,i)=>{const [x1,x2,z1,z2]=RISE[i],x=phone?x2:x1*wide/2,z=phone?z2:z1*Math.min(1,wide/1.7),q=ease((front-x+130)/150);n.setAttribute('transform',`translate(${x} ${lerp(6,0,q)}) scale(${z} ${(z*q).toFixed(3)})`)});
  wins.forEach(l=>l.setAttribute('fill','#ffe08a'));
  gallery(prog(show,v),v,time);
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
  document.querySelectorAll('.still').forEach(n=>n.remove());if(!show)return;shots.forEach(n=>n.removeAttribute('style'));
  // Phones held sideways and visitors with animations off still get every scene, as a still picture.
  const spots=[[-60,'wave',125],[0,'wave',235],[-70,'reach',240],[-150,'wave',250],null,[80,'wave',235],null,[-92,'wave',235]];
  panels.forEach((n,i)=>{n.style.translate='';const q=spots[i];if(!q)return;
    const art=floors[i].replace('font-size="21"','font-size="13.5"').replace('id="piece"','transform="translate(85 -206)"').replace(/(class="(?:glow|win)"[^>]*fill=")#24483f/g,'$1#ffe08a').replace(/<g class="wideonly">.*?<\/g>/,'');
    n.insertAdjacentHTML('beforeend',`<svg class="still" viewBox="-242 ${-q[2]} 484 ${q[2]+44}" aria-hidden="true">${art}<g transform="translate(${q[0]} 0)">${draw(q[1])}</g></svg>`)});
}

/* ---------- Scrolling and navigation ---------- */
const spot=id=>{const c=chapters.find(c=>c.id===id);return id==='home'?0:id==='contact'?1:(c.t0+Math.min(.3,(c.t1-c.t0)/2))/total};
function go(id,smooth=true){
  if(!on){$(id).scrollIntoView();return}
  const y=spot(id)*span();scrollTo({top:y,behavior:smooth&&Math.abs(y-scrollY)<innerHeight*6?'smooth':'instant'});
}
const labels={home:'Home',traders:'Traders',temple:'Temple',nature:'Nature',journey:'Journey',harmony:'Harmony',gallery:'Gallery',contact:'Contact'};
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
// The heading changes height when its font loads or the language changes; fit the photos under it again.
new ResizeObserver(layout).observe(document.querySelector('#gallery h2'));
if(location.hash&&$(location.hash.slice(1)))requestAnimationFrame(()=>go(location.hash.slice(1),false));
let last=0;
function frame(ms){
  if(on){const dt=Math.min(.05,(ms-last)/1000),target=clamp(scrollY/Math.max(1,span())),d=target-pos;
    if(Math.abs(d)*total>.004)dir=way=d>0?1:-1;else if(Math.abs(d)*total<.0008)dir=1;
    lift+=((way<0?1:0)-lift)*(1-Math.exp(-dt*9)); // changes umbrella into balloon and back
    pos=Math.abs(d)*total>6?target:pos+d*(1-Math.exp(-dt*10));render(ms/1000)}
  last=ms;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
