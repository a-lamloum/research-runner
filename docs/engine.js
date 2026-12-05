import {stages} from './content.js';
export const floor = 145, runnerX = 64;
export const speed = approvals => Math.min(319,215*Math.pow(1.12,approvals));
export function scoreWins(a,b){return !b || a[0]>b[0] || (a[0]===b[0] && a[1]>b[1]);}
export function readBest(storage){
 try {
  const b=JSON.parse(storage.getItem('research-runner.best.v1'));
  if(Array.isArray(b)&&b.length===2&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[1]<8)return b;
 }catch{}
 return null;
}
export class Run {
 constructor(width,random=Math.random){
  Object.assign(this,{width,random,stage:0,approved:0,time:0,distance:0,offset:0,y:0,vy:0,duck:false,duckTime:0,next:0.7,hazards:[],mode:'running',line:'',celebration:0});
 }
 jump(){if(this.mode==='running'&&this.y===0){this.vy=276;this.duck=false;this.duckTime=0;}}
 get crouched(){return this.y===0&&(this.duck||this.duckTime>0);}
 spawn(){
  const air=this.random()<0.45, stage=stages[this.stage];
  let label=stage[air?3:1],line=stage[air?4:2];
  if(this.approved>0&&this.random()<0.15){label=air?'Meeting invite':'Deadline clash';line=air?'My writing afternoon is now a meeting about writing.':'Both papers are due on the same Friday.';}
  this.hazards.push({x:this.width+10,air,label,line});
 }
 step(dt){
  if(this.mode==='celebrating'){
   this.celebration-=dt;
   if(this.celebration<=0){this.mode='running';this.next=0.7;}
   return;
  }
  if(this.mode!=='running')return;
  const v=speed(this.approved);
  this.time+=dt;this.offset+=v*dt;this.distance+=v*dt;this.next-=dt;
  this.duckTime=Math.max(0,this.duckTime-dt);
  this.vy-=700*dt;this.y=Math.max(0,this.y+this.vy*dt);if(!this.y)this.vy=0;
  if(this.next<=0&&this.distance<1200){this.spawn();this.next=1.65+this.random()*.38;}
  for(const h of this.hazards){
   h.x-=v*dt;
   const bottom = floor-this.y;
   const obstacleBottom=floor-(h.air?39:0);
   if(h.x+24>runnerX-9&&h.x<runnerX+10&&bottom>obstacleBottom-18&&bottom-(this.crouched?30:55)<obstacleBottom){
    this.mode='over';this.line=h.line;return;
   }
  }
  this.hazards=this.hazards.filter(h=>h.x>-35);
  if(this.distance>=1200&&this.hazards.every(h=>h.x<runnerX-40)){
   this.distance=0;this.next=.6;this.hazards=[];this.stage++;
   if(this.stage===8){this.stage=0;this.approved++;this.mode='celebrating';this.celebration=1.25;}
  }
 }
}
