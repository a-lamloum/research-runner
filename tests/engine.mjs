import assert from 'node:assert/strict';
import {Run,runnerX,scoreWins,readBest,speed} from '../docs/engine.js';
import {stages} from '../docs/content.js';
for(const width of [380,720]){
 for(const initial of [0,20]){
  let seed=341;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const r=new Run(width,rand);r.approved=initial;
  const seen=new Set(),encounters=new Set();
  for(let i=0;i<120*200&&r.approved===initial;i++){
   seen.add(stages[r.stage][0]);
   const h=r.hazards.find(h=>h.x+24>runnerX-9);
   if(h){encounters.add(h.label);let t=(h.x-runnerX)/speed(r.approved);
    r.duck=h.air&&t<.42;
    if(!h.air&&t<.33&&t>.08&&!r.y)r.jump();
   }
   r.step(1/120);assert.notEqual(r.mode,'over',h?.label);
  }
  assert.equal(seen.size,8);assert.equal(r.approved,initial+1);assert.equal(r.mode,'celebrating');
  for(let i=0;i<160;i++)r.step(1/120);
  assert.equal(r.mode,'running');assert.equal(r.stage,0);assert.equal(r.approved,initial+1);
  console.log(width,'px, program',initial+1,': eight stages passed,',encounters.size,'hazard types');
 }
}
for(const air of [true,false]){
 const r=new Run(380);r.hazards=[{x:runnerX,air,line:'collision'}];r.step(.001);assert.equal(r.mode,'over');
}
assert.equal(speed(100),319);assert(scoreWins([2,0],[1,7]));assert(scoreWins([2,5],[2,4]));assert(!scoreWins([0,5],[1,0]));
for(const value of ['bad','[0,8]','null','[1,-1]'])assert.equal(readBest({getItem:()=>value}),null);
assert.equal(readBest({getItem(){throw Error();}}),null);
