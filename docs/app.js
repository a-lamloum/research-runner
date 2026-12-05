import {Run,scoreWins,readBest,runnerX,floor} from './engine.js';
import {stages} from './content.js';
const $=id=>document.getElementById(id);
const canvas=$('canvas'), ctx=canvas.getContext('2d');
const sprites={};
const footer=document.querySelector('footer');
let run=null,target='',best=null,paused=false,previous=0,pointer=null,firstAction=false;
try{best=readBest(localStorage);}catch{}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const palette=['#859ddd','#7cace3','#71c4d9','#74cfb5','#a2d287','#d1d279','#eac27a','#eaa986'];
for(const name of ['runner','ribbon-tiles']){
 const image=new Image();image.src='./assets/'+name+'.png';sprites[name]=image;
}
const tiles=[];
function buildTiles(){
 const src=sprites['ribbon-tiles'];
 for(const color of palette){
  const t=document.createElement('canvas');t.width=192;t.height=30;
  const c=t.getContext('2d');c.drawImage(src,0,0);
  c.globalCompositeOperation='source-atop';c.fillStyle=color;c.globalAlpha=.78;c.fillRect(0,0,192,30);tiles.push(t);
 }
}
for(const s of stages){const li=document.createElement('li');li.textContent=s[0];$('stages').append(li);}
for(const [title,ground,,air] of stages){
 const article=document.createElement('article');
 const heading=document.createElement('strong'), copy=document.createElement('p');
 heading.textContent=title;
 copy.textContent='Jump: '+ground+' · Duck: '+air;
 article.append(heading,copy);$('facts').append(article);
}
const fmt=b=>b?b[0]+' + '+stages[b[1]][0]:'—';
function fit(){
 canvas.width=innerWidth<=680?380:720;
 canvas.height=Math.round(canvas.width*canvas.clientHeight/canvas.clientWidth);
 if(run)run.width=canvas.width;
 draw();
}
function updateBest(){
 const score=[run.approved,run.stage];
 if(scoreWins(score,best)){best=score;try{localStorage.setItem('research-runner.best.v1',JSON.stringify(best));}catch{}}
}
function sync(){
 const end=run?.mode==='over',celebrate=run?.mode==='celebrating';
 $('hudTarget').textContent=target||'Untitled project';$('hudTarget').title=target;
 $('program').textContent=String(1+(run?.approved||0)).padStart(2,'0');
 $('approved').textContent=String(run?.approved||0).padStart(2,'0');$('best').textContent=fmt(best);
 $('status').textContent=!run?'Ready to start':end?'Run complete':paused?'Paused':celebrate?'Paper submitted!':stages[run.stage][0];
 $('pause').hidden=!run||end||paused;
 $('overlay').hidden=!(end||paused);
 if(end||paused){
  $('resultTag').textContent=end?stages[run.stage][0]+' · '+target:target;
  $('message').textContent=end?run.line:'Run paused';
  $('result').textContent=end?'Score '+fmt([run.approved,run.stage])+'   ·   Best '+fmt(best):'Resume when you’re ready.';
  $('retry').textContent=end?'Retry':'Resume';$('change').hidden=!end;
 }
 [...$('stages').children].forEach((el,i)=>{el.className=run?(i===run.stage?'current':i<run.stage?'done':''):'';});
 $('live').textContent=end?run.line:$('status').textContent;
}
function start(){
 run=new Run(canvas.width);firstAction=false;paused=false;previous=0;$('setup').hidden=true;sync();canvas.focus({preventScroll:true});
}
$('setup').onsubmit=e=>{
 e.preventDefault();const name=$('target').value.trim(),len=Array.from(name).length;
 if(len<1||len>40){$('error').textContent='Enter a working title between 1 and 40 characters.';$('target').focus();return;}
 $('error').textContent='';target=name;start();
};
function setPause(value){
 if(!run||run.mode==='over')return;
 paused=value;run.duck=false;previous=0;sync();
 if(value)$('retry').focus({preventScroll:true});else canvas.focus({preventScroll:true});
}
$('pause').onclick=()=>setPause(true);
$('retry').onclick=()=>paused?setPause(false):start();
$('change').onclick=()=>{run=null;target='';paused=false;$('setup').hidden=false;sync();$('target').focus();$('target').select();};
$('sourcesButton').onclick=()=>{if(run&&run.mode!=='over')setPause(true);$('science').showModal();};
$('close').onclick=()=>$('science').close();
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true);});
window.addEventListener('blur',()=>{if(run)run.duck=false;setPause(true);});
function playInput(){return run?.mode==='running'&&!paused&&!$('science').open;}
function jump(){if(playInput()){run.jump();firstAction=true;}}
function dip(){if(playInput()){run.duckTime=.75;firstAction=true;}}
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea')||$('science').open)return;
 if(e.code==='Escape'&&run&&run.mode!=='over'){setPause(!paused);return;}
 if(!playInput()||e.target.matches('button')&&e.code==='Space')return;
 if(['Space','ArrowUp','ArrowDown'].includes(e.code)){
  e.preventDefault();if(e.repeat)return;
  if(e.code==='ArrowDown'){run.duck=true;firstAction=true;}else jump();
 }
});
window.addEventListener('keyup',e=>{if(e.code==='ArrowDown'){if(run)run.duck=false;}});
canvas.onpointerdown=e=>{pointer={id:e.pointerId,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
canvas.onpointerup=e=>{if(pointer?.id===e.pointerId){e.clientY-pointer.y>20?dip():jump();pointer=null;}};
canvas.onpointercancel=()=>{pointer=null;};
$('jumpBtn').onclick=jump;$('duckBtn').onclick=dip;
function molecule(x,y,size){
 ctx.strokeStyle='#625170';ctx.fillStyle='#796886';ctx.lineWidth=1;ctx.beginPath();
 for(let i=0;i<7;i++){const a=i*Math.PI/3,px=x+Math.cos(a)*size,py=y+Math.sin(a)*size;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}
 ctx.moveTo(x+size,y);ctx.lineTo(x+size+8,y-5);ctx.stroke();
 for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.fillRect(Math.round(x+Math.cos(a)*size)-1,Math.round(y+Math.sin(a)*size)-1,3,3);}
}
function obstacle(h){
 const x=Math.round(h.x),bottom=floor-(h.air?39:0);
 if(h.air){
  ctx.fillStyle='#87dbdc';ctx.fillRect(x,bottom-16,24,16);
  ctx.strokeStyle='#306575';ctx.beginPath();ctx.moveTo(x,bottom-16);ctx.lineTo(x+12,bottom-6);
  ctx.lineTo(x+24,bottom-16);ctx.stroke();
 }else{
  for(let i=0;i<3;i++){
   const left=x+(i%2)*2,top=bottom-6*(i+1);
   ctx.fillStyle='#f0cca5';ctx.fillRect(left,top,22,5);
   ctx.fillStyle='#ab755f';ctx.fillRect(left,top+3,18,1);
  }
 }
 ctx.font='9px monospace';ctx.fillStyle='#e2ecda';ctx.textAlign='center';ctx.fillText(h.label,x+12,bottom-28);ctx.textAlign='left';
}
function draw(){
 const w=canvas.width,offset=run?.offset||0;ctx.imageSmoothingEnabled=false;
 const height=canvas.height;
 const ground=Math.round(height*(footer.offsetTop/canvas.clientHeight))-22;
 ctx.save();
 const sky=ctx.createLinearGradient(0,0,0,height);
 sky.addColorStop(0,'#101026');sky.addColorStop(.58,'#292043');sky.addColorStop(1,'#482b54');
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,height);
 // Fixed stars and slower-moving ridge lines give the track a sense of depth.
 for(let i=0;i<85;i++){
  const x=(i*173+19)%w,y=(i*i*31+29)%Math.max(1,ground);
  ctx.fillStyle=i%4?'#686182':'#b1a3bf';ctx.fillRect(x,y,1,1);
 }
 const moonX=Math.round(w*.81),moonY=Math.round(ground*.39),radius=Math.max(12,Math.round(w*.047));
 for(let row=-radius;row<=radius;row++){
  if(row>radius*.12&&row%5===0)continue;
  const half=Math.floor(Math.sqrt(radius*radius-row*row));
  ctx.fillStyle=row<0?'#dca4ad':'#bd80a0';ctx.fillRect(moonX-half,moonY+row,half*2,1);
 }
 for(let layer=0;layer<3;layer++){
  ctx.fillStyle=['#463452','#342b4c','#28233f'][layer];
  for(let x=0;x<w;x+=3){
   const phase=(x+offset*(.06+layer*.05))*.016+layer*7;
   const ridge=ground-16-(2-layer)*13+Math.sin(phase)*11+Math.sin(phase*2.7)*6;
   ctx.fillRect(x,Math.floor(ridge),3,height-ridge+1);
  }
 }
 ctx.translate(0,ground-floor);
 for(let i=0;i<4;i++)molecule(((110+i*164-offset*.08)%(w+100)+(w+100))%(w+100)-30,55+(i%3)*16,6+(i%3)*2);
 if(tiles.length){for(let pos=Math.floor(offset/64);pos<=(offset+w)/64;pos++){
  const color=Math.floor(pos/2)+(run?.approved||0)*2,kind=[0,2,1,2][pos%4];
  ctx.drawImage(tiles[color%8],kind*64,0,64,30,Math.floor(pos*64-offset),floor-2,64,30);
 }}
 for(const h of run?.hazards||[])obstacle(h);
 const frame=!run?0:run.mode==='over'?6:run.mode==='celebrating'?7:run.y>0?4:run.crouched?5:1+Math.floor(run.time*9)%3;
 if(sprites.runner.naturalWidth)ctx.drawImage(sprites.runner,frame*64,0,64,76,runnerX-32,floor-75-Math.round(run?.y||0),64,76);
 if(run?.mode==='running'&&!paused){
 ctx.fillStyle='#a5baa6';ctx.font='10px monospace';
 const caption=run.distance<150?'STAGE '+(run.stage+1)+'  /  '+stages[run.stage][0]:!firstAction?'Space to jump · ↓ to duck':'';
 ctx.fillText(caption,14,20);
 }
 if(run?.mode==='celebrating'){
 ctx.fillStyle='#c0f279';ctx.font='bold 17px monospace';ctx.fillText('Paper submitted!',110,69);
 if(!reduce.matches)for(let i=0;i<20;i++){ctx.fillStyle=palette[i%8];ctx.fillRect(82+i*13,18+(i*19+(1.25-run.celebration)*65)%75,2,3);}
 }
 ctx.restore();
}
function tick(t){
 const elapsed=previous?Math.min((t-previous)/1000,.08):0;previous=t;
 if(run&&!paused&&run.mode!=='over'){
  const before=run.stage,mode=run.mode;let left=elapsed;
  while(left>0){const step=Math.min(left,1/120);run.step(step);left-=step;}
  if(before!==run.stage||mode!==run.mode){updateBest();sync();if(run.mode==='over')$('retry').focus({preventScroll:true});}
 }
 draw();requestAnimationFrame(tick);
}
window.addEventListener('resize',fit);fit();sync();
Promise.all(Object.values(sprites).map(im=>im.decode())).then(()=>{buildTiles();requestAnimationFrame(tick);}).catch(()=>{$('status').textContent='Sprite loading failed. Reload to retry.';});
