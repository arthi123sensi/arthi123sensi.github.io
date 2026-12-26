'use strict';
(()=>{
const $=id=>document.getElementById(id),{poses,mix,walk,draw}=Character;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const INK='#12302a',MAIN='#0f5a4b',GOLD='#d8971c',WASH='#fbf1da',LEAF='#2f8f6b';
const calm=matchMedia('(prefers-reduced-motion: reduce)'),low=matchMedia('(max-height: 480px)');

/* ---------- World layout: 1 unit is about 1% of the character's height; up is negative.
   Every chapter is a floor. Positions below are relative to that floor. ---------- */
const HALF=240,DROP=150;
const shops=[[-150,-118,'Textiles',MAIN],[0,-150,'Vessels',GOLD],[150,-124,'Grocery',LEAF]];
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
drop(-1,-150,shops[0][1]);
chapter('traders',()=>{add('stand',.3);for(const [cx,cy] of shops.slice(1)){add('jump',.55,{x:cx,y:cy,h:40});add('stand',.25)}add('jump',.5,{x:224,y:0,h:24})});
drop(1,-190);
chapter('temple',()=>{add('stand',.3);add('walk',.45,{x:-62});fix=add('reach',1);add('stand',.4);add('walk',.5,{x:-222})});
drop(-1,-190);
chapter('nature',()=>{add('stand',.2);add('walk',.35,{x:-30});ask=add('present',1.2);add('stand',.3);add('walk',.6,{x:222})});
drop(1,85);
chapter('journey',()=>{for(let i=0;i<=LAST;i++){if(i)add('jump',.5,{...step(i),h:34});stops.push(i?segs.at(-1).t0+.25:t);cam(step(i).y+100);add('stand',.55);cam(step(i).y+100)}});
drop(-1,-200);
chapter('harmony',()=>{open={t0:t};add('stand',.3);add('walk',.6,{x:-50});open.t1=t;add('present',.8);add('walk',.6,{x:222})});
drop(1,-200);
chapter('contact',()=>{add('stand',.15);add('walk',.5,{x:-85});add('greet',.8)});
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
// A market stall whose roof is at y=0 and whose floor is h below.
const stall=(label,c,h)=>rect(-58,20,116,h-20,WASH,0,`stroke="${INK}" stroke-width="2.5"`)+rect(-50,h-36,100,36,INK,3)+[-34,-12,12,34].map((q,i)=>`<circle cx="${q}" cy="${h-44}" r="${i%2?8:10}" fill="${i%2?GOLD:LEAF}"/>`).join('')+rect(-66,0,132,28,c,4)+[0,1,2,3,4,5].map(i=>`<path d="M${-66+i*22} 26h22v5a11 9 0 0 1-22 0Z" fill="${i%2?c:'#fff'}" stroke="${INK}" stroke-width="1.5"/>`).join('')+text(0,19,label,16,'#fff');
const floors=chapters.map(()=>'');let p='';
const floor=(i,s,grass=[])=>floors[i]=(i===4?'':island()+grass.map(tuft).join(''))+s;
floor(0,palm(178,.8)+palm(214,.55),[-190,-110,60,100]);
shops.forEach(([cx,cy,l,c])=>p+=at(cx,cy,stall(l,c,-cy)));floor(1,p,[-225,-75,75,225]);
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
// Church with a Christmas star
floor(5,at(80,0,rect(-72,-96,144,96,MAIN,2)+`<path d="M-84 -94L0 -156L84 -94Z" fill="${INK}"/><path d="M0 -156V-184M-9 -174H9" stroke="${INK}" stroke-width="4.5"/><path d="M-16 0V-30A16 16 0 0 1 16 -30V0Z" fill="${WASH}"/><circle class="win" cy="-112" r="11" fill="#24483f"/>`+
  [-52,-32,32,52].map(q=>`<path class="win" d="M${q-7} -30V-60A7 8 0 0 1 ${q+7} -60V-30Z" fill="#24483f"/>`).join(''))+
  `<g id="sign"><path d="M0 -20L5 -6L20 -6L8 3L12 18L0 9L-12 18L-8 3L-20 -6L-5 -6Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/></g>`,[-215,-110,195]);
// The shop
const pot=(x,s,c)=>`<path transform="translate(${x} 0) scale(${s})" d="M-7 -22H7L5 -18Q14 -12 11 -4Q9 0 0 0Q-9 0 -11 -4Q-14 -12 -5 -18Z" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;
floor(6,at(80,0,rect(-112,-140,224,140,WASH,3,`stroke="${INK}" stroke-width="3"`)+rect(-120,-172,240,40,MAIN,5)+text(0,-145,'Gopal Chettiyar',22,'#fff')+rect(-98,-62,130,6,INK)+at(0,-62,pot(-78,1,GOLD)+pot(-46,1.2,'#fff')+pot(-12,1,GOLD)+pot(16,.8,'#fff'))+rect(-98,-8,130,8,INK)+at(0,-8,pot(-76,1.4,'#fff')+pot(-36,1.6,GOLD)+pot(6,1.3,'#fff'))+rect(48,-100,50,100,INK,3)+`<circle cx="57" cy="-50" r="3" fill="${GOLD}"/>`),[-215,-140,215]);
$('props').innerHTML=floors.map(s=>`<g class="floor">${s}</g>`).join('');
const brolly=`<path d="M0 4V-46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-46 -42Q-40 -80 0 -82Q40 -80 46 -42Q34 -50 23 -42Q12 -50 0 -42Q-12 -50 -23 -42Q-34 -50 -46 -42Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
const can=`<path d="M-6 0H10V13H-6Z" fill="${MAIN}"/><path d="M10 9L20 2" stroke="${MAIN}" stroke-width="3.5" stroke-linecap="round"/><path d="M22 6V12M26 8V15" stroke="#5aa9c9" stroke-width="2" stroke-linecap="round"/>`;

/* ---------- State at a point on the timeline ---------- */
const find=v=>segs.find(s=>v<=s.t1)||segs.at(-1);
const prog=(s,v)=>clamp((v-s.t0)/(s.t1-s.t0));
function actor(v,dir,time){
  const s=find(v),u=prog(s,v);const ax=FX[s.f0]+s.x0,bx=FX[s.f1]+s.x1,ay=FY[s.f0]+s.y0,by=FY[s.f1]+s.y1;let px=lerp(ax,bx,u),py=lerp(ay,by,u),pose=poses.stand,tool='';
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
    pose=mix(poses.stand,poses.glide,Math.min(ease(u/.12),ease((1-u)/.1)));if(u>.03&&u<.97)tool=brolly;
  }else if(s.kind==='reach'){
    const r={...poses.reach};r.lf+=Math.sin(u*16)*.08;pose=hold('',r);
  }else if(s.kind==='wave'){
    const w={...poses.wave};w.rf+=Math.sin(time*5)*.32;pose=mix(poses.stand,w,ease((1-u)/.35));
  }else if(s.kind==='greet'){
    const w={...poses.wave};w.rf+=Math.sin(time*5)*.32;pose=mix(poses.stand,w,ease(u/.2));
  }else if(s.kind==='present'){pose=hold('present');if(s===ask&&u>.08&&u<.92)tool=can}
  if(s.kind==='stand')pose={...pose,la:pose.la+Math.sin(time*1.8)*.04,ra:pose.ra-Math.sin(time*1.8)*.04};
  return {x:px,y:py,pose,tool,flip:['greet','reach','present','wave','glide'].includes(s.kind)?1:s.face*dir};
}
// The camera only ever travels up and down.
function camera(v){
  let i=cams.findIndex(c=>c.t>v);if(i<0)i=cams.length-1;const b=cams[i],a=cams[Math.max(0,i-1)];
  return lerp(FY[a.f]+a.y,FY[b.f]+b.y,b.t>a.t?ease((v-a.t)/(b.t-a.t)):1);
}

/* ---------- Drawing ---------- */
let W,H,S,phone,FX=[],FY=[],on=false,pos=0,dir=1,shown='';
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
  const body=draw(a.pose,{tool:a.tool});
  $('hero').innerHTML=`<g transform="translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${a.flip} 1)">${body}</g>`;
  $('mini').innerHTML=`<g transform="scale(${a.flip} 1)">${draw(a.pose)}</g>`;$('mini').style.top=pos*100+'%';
  const f=ease(prog(fix,v)*1.15);
  set('piece','transform',`translate(${lerp(-50,85,ease(f*1.4-.4))} ${lerp(-100,-206,ease(f*1.5))-Math.sin(Math.PI*f)*14})`);
  $('piece').setAttribute('opacity',ease(prog(fix,v)*6));
  glows.forEach((l,i)=>l.setAttribute('fill',prog(fix,v)>.8+i*.008?'#ffe08a':'#24483f'));
  set('sapling','transform',`scale(${lerp(.22,1.95,ease(prog(ask,v)*1.05))})`);
  const w=prog(open,v);wins.forEach((l,i)=>l.setAttribute('fill',w>.15+i*.06?'#ffe08a':'#24483f'));
  set('sign','transform',`translate(80 ${lerp(-150,-212,ease(w*1.4))})`);set('sign','opacity',ease(w*3));
  // Text panels
  let cur=0;
  chapters.forEach((ch,i)=>{const top=FY[i]+ch.y0,end=FY[i]+ch.y1,dy=(c<top?top-c:c>end?end-c:0)*S,n=panels[i];
    n.style.translate=`0 ${dy.toFixed(1)}px`;n.classList.toggle('on',Math.abs(dy)<H*.5);if(v>=ch.t0-.6)cur=i});
  let k=0;stops.forEach((q,i)=>{if(v>=q)k=i});cards.forEach((n,i)=>n.classList.toggle('on',i===k));
  mark(chapters[cur].id);
}
const navFor={};
function mark(id){if(id===shown)return;shown=id;
  document.querySelectorAll('.top nav a').forEach(n=>n.dataset.go===(navFor[id]||id)?n.setAttribute('aria-current','true'):n.removeAttribute('aria-current'));
  document.querySelectorAll('#track a').forEach(n=>n.dataset.go===id?n.setAttribute('aria-current','true'):n.removeAttribute('aria-current'));
}
// Plain version: a still character introduces each section.
function still(show){
  document.querySelectorAll('.still').forEach(n=>n.remove());if(!show)return;
  const pick=['wave','stand','reach','present','stand','present','wave'];
  panels.forEach((n,i)=>{n.style.translate='';n.insertAdjacentHTML('afterbegin',`<svg class="still" viewBox="-32 -112 64 116" aria-hidden="true">${draw(poses[pick[i]])}</svg>`)});
}

/* ---------- Scrolling and navigation ---------- */
const spot=id=>{const c=chapters.find(c=>c.id===id);return id==='home'?0:id==='contact'?1:(c.t0+Math.min(.3,(c.t1-c.t0)/2))/total};
function go(id,smooth=true){
  if(!on){$(id).scrollIntoView();return}
  const y=spot(id)*span();scrollTo({top:y,behavior:smooth&&Math.abs(y-scrollY)<innerHeight*6?'smooth':'instant'});
}
const labels={home:'Home',traders:'Traders',temple:'Temple',nature:'Nature',journey:'Journey',harmony:'Harmony',contact:'Contact'};
$('track').insertAdjacentHTML('beforeend',chapters.map(c=>`<a href="#${c.id}" data-go="${c.id}" aria-label="${labels[c.id]}" title="${labels[c.id]}" style="top:${spot(c.id)*100}%"></a>`).join(''));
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
    if(Math.abs(d)*total>.004)dir=d>0?1:-1;else if(Math.abs(d)*total<.0008)dir=1;
    pos=Math.abs(d)*total>6?target:pos+d*(1-Math.exp(-dt*10));render(ms/1000)}
  last=ms;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
