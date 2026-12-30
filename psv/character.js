'use strict';
/* The man is a flip book: frames.js holds a complete drawing for every moment of each movement, and this file picks
   the right one. He is about 108 units tall, with his soles on y=0, and faces right. */
const Character=(()=>{
  const F=FRAMES,SIZE=.8, // his size in the scenes; 1 = 108 units tall
    cut=q=>Math.min(1,Math.max(0,q));
  // One pass through a movement, q from 0 to 1
  const strip=(set,q)=>F[set][Math.round(cut(q)*(F[set].length-1))];
  // A repeating movement; phase 1 = once round
  const loop=(set,phase)=>F[set][Math.floor((phase%1+1)%1*F[set].length)%F[set].length];
  // Walk or run over a distance D, d covered so far: turn from the front into the first step, stride, turn back.
  // The strides are fitted to the distance so that he always arrives on a full step.
  function gait(set,d,D){
    const r=Math.min((set==='run'?36:24)*SIZE,D/4),n=Math.max(1,Math.round((D-2*r)/((set==='run'?150:92)*SIZE)*2))/2;
    if(d<r)return strip(set+'A',d/r);
    if(D-d<r)return strip(set+(n%1?'B':'A'),(D-d)/r);
    return loop(set,(d-r)/(D-2*r)*n);
  }
  // Hold a raised arm: up, stay, down
  const hold=(up,q,stay)=>q<.2?strip(up,q/.2):q>.8?strip(up,(1-q)/.2):stay||strip(up,1);
  const pic=(d,size=SIZE)=>`<path fill="#0b0b0b" fill-rule="evenodd" transform="scale(${size/10})" d="${d}"/>`;
  const draw=name=>pic(name==='reach'?strip('reach',1):name==='wave'?F.wave[0]:F.idle[0]);
  function mount(node,size){
    node.innerHTML=`<g>${pic(F.idle[0],size)}</g>`;const g=node.firstChild,p=g.firstChild;let old='';
    return (at,d)=>{g.setAttribute('transform',at);if(d!==old)p.setAttribute('d',old=d)};
  }
  return {strip,loop,gait,hold,draw,mount};
})();
