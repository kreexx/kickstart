(() => {
'use strict';
const $=id=>document.getElementById(id);
const worlds=[
{name:'INFERNO',desc:'Molten caverns · eruption fields',color:'#ff704d',bg1:'#431923',bg2:'#100b19',ground:'#8f342b',item:'AMBER',glyph:'◆',hint:'TIME YOUR HOPS · AVOID THE ERUPTIONS',speed:1},
{name:'DUNE',desc:'Sunken ruins · shifting sands',color:'#f2bd69',bg1:'#8a5428',bg2:'#251525',ground:'#b8793d',item:'SCARAB',glyph:'✦',hint:'HOT WINDS PUSH YOU OFF COURSE',speed:1.05},
{name:'CANOPY',desc:'Ancient plateau · living forest',color:'#8ee0a0',bg1:'#245a4a',bg2:'#10252b',ground:'#397d58',item:'LEAF',glyph:'✿',hint:'WATCH THE MOVING VINES',speed:1.10},
{name:'ABYSS',desc:'Sunken world · ocean currents',color:'#5de2ee',bg1:'#07516b',bg2:'#07182e',ground:'#126d83',item:'DROPLET',glyph:'●',hint:'CURRENTS ALTER YOUR ARC',speed:1.15},
{name:'ALPINE',desc:'Frozen ridges · blue ice',color:'#c3eaff',bg1:'#3d6687',bg2:'#14223d',ground:'#779db7',item:'FROST',glyph:'✧',hint:'ICE PLATFORMS ARE SLIPPERY',speed:1.20},
{name:'NEON',desc:'After-dark skyline · laser lanes',color:'#ff83d9',bg1:'#42205d',bg2:'#10132e',ground:'#7042a2',item:'PRISM',glyph:'◇',hint:'READ THE LASER PATTERNS',speed:1.25},
{name:'AURORA',desc:'Electric skies · shifting gravity',color:'#8af3d0',bg1:'#15556a',bg2:'#211744',ground:'#397e91',item:'FLUX',glyph:'✦',hint:'GRAVITY WAVES CHANGE YOUR ARC',speed:1.30},
{name:'COSMOS',desc:'Deep space · drifting fragments',color:'#b8a5ff',bg1:'#21194f',bg2:'#080b20',ground:'#554d9c',item:'STARDUST',glyph:'✧',hint:'LOW GRAVITY · FLOATING DEBRIS',speed:1.35},
{name:'SINGULARITY',desc:'Event horizon · warped reality',color:'#ff9cda',bg1:'#30103b',bg2:'#070611',ground:'#713b89',item:'VOID',glyph:'◉',hint:'THE EVENT HORIZON PULLS BACK',speed:1.40}
];
const defaults={sound:true,volume:65,difficulty:'normal',reduced:false};
let settings={...defaults},progress={unlocked:0,completed:[],best:0,scores:{},items:{}};
try{settings={...settings,...JSON.parse(localStorage.getItem('oh-settings')||'{}')};progress={...progress,...JSON.parse(localStorage.getItem('oh-progress')||'{}')};}catch(e){}
const save=()=>{try{localStorage.setItem('oh-settings',JSON.stringify(settings));localStorage.setItem('oh-progress',JSON.stringify(progress));}catch(e){}};
const screens=['homeScreen','worldScreen','settingsScreen','gameScreen'];
function show(id){screens.forEach(s=>$(s).classList.toggle('active',s===id));if(id==='settingsScreen')renderSettings();if(id==='worldScreen')renderWorlds();if(id==='homeScreen')renderHome();}
function renderHome(){$('homeWorldCount').textContent=String(Math.min(9,(progress.unlocked||0)+1)).padStart(2,'0')+' / 09';$('homeBest').textContent=Math.floor(progress.best||0).toLocaleString();}
function renderWorlds(){let g=$('worldGrid');g.innerHTML='';worlds.forEach((w,i)=>{let unlocked=i<=(progress.unlocked||0),done=(progress.completed||[]).includes(i),c=document.createElement('button');c.className='world-card'+(unlocked?'':' locked');c.style.setProperty('--world',w.color);c.innerHTML=`<span class="num">${String(i+1).padStart(2,'0')} / 09</span><h3>${w.name}</h3><p>${w.desc}</p><span class="state">${done?'✓ COMPLETED':unlocked?'UNLOCKED':'LOCKED'}</span>`;if(unlocked)c.onclick=()=>startGame(i);g.appendChild(c);});}
function renderSettings(){$('soundToggle').checked=!!settings.sound;$('volumeSlider').value=settings.volume;$('difficultySelect').value=settings.difficulty;$('reducedToggle').checked=!!settings.reduced;let done=(progress.completed||[]).length;$('progressLevel').textContent=String(Math.min(9,(progress.unlocked||0)+1)).padStart(2,'0');$('progressCompleted').textContent=done+'/9';$('progressBest').textContent=Math.floor(progress.best||0).toLocaleString();$('progressFill').style.width=done/9*100+'%';$('progressList').innerHTML=worlds.map((w,i)=>`<span class="progress-chip ${(progress.completed||[]).includes(i)?'done':''}">${(progress.completed||[]).includes(i)?'✓ ':i<=(progress.unlocked||0)?'◉ ':'🔒 '}${w.name}</span>`).join('');}
function setSetting(k,v){settings[k]=v;save();}
$('openSettings').onclick=()=>show('settingsScreen');$('soundQuick').onclick=()=>{setSetting('sound',!settings.sound);$('soundQuick').textContent=settings.sound?'♫':'♪';if(settings.sound)audio.init();};$('playBtn').onclick=()=>startGame(Math.min(progress.unlocked||0,8));$('worldsBtn').onclick=()=>show('worldScreen');document.querySelectorAll('[data-go="home"]').forEach(b=>b.onclick=()=>show('homeScreen'));
$('soundToggle').onchange=e=>setSetting('sound',e.target.checked);$('volumeSlider').oninput=e=>setSetting('volume',+e.target.value);$('difficultySelect').onchange=e=>setSetting('difficulty',e.target.value);$('reducedToggle').onchange=e=>setSetting('reduced',e.target.checked);
$('fullscreenBtn').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();};
$('resetProgressBtn').onclick=()=>{if(confirm('Reset all local progress, collectibles and best score?')){progress={unlocked:0,completed:[],best:0,scores:{},items:{}};save();renderSettings();renderHome();}};
const audio={ctx:null,init(){if(!settings.sound)return;try{this.ctx=this.ctx||new(window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume();}catch(e){}},tone(f=440,d=.08,type='sine',v=.05){if(!settings.sound||!this.ctx)return;let o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v*settings.volume/100,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+d);o.connect(g);g.connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+d);},hop(){this.tone(390,.08,'triangle',.07)},collect(){this.tone(720,.07,'sine',.06);this.tone(980,.11,'sine',.035)},boost(){this.tone(520,.12,'sawtooth',.045);this.tone(840,.18,'sine',.04)},hit(){this.tone(110,.25,'sawtooth',.08)},clear(){this.tone(520,.12);setTimeout(()=>this.tone(780,.2),100)}};
const canvas=$('gameCanvas'),ctx=canvas.getContext('2d');let running=false,paused=false,raf=0,last=0,overlayMode='start',worldIndex=0,score=0,worldScore=0,ball,platforms=[],hazards=[],pickups=[],boosts=[],particles=[],floatTexts=[],camera=0,gravity=.48,hopPower=-9.6,gameOver=false,bonusLife=false,usedLastChance=false,stageDistance=0,combo=0,comboTimer=0,boostTimer=0,shield=0,magnetTimer=0,worldItems=0,baseSpeed=2.2,grounded=false,runTime=0,jumpBuffer=0,coyoteTime=0;
function resize(){let oldW=canvas.clientWidth,oldH=canvas.clientHeight,relY=ball&&oldH?ball.y/oldH:.5,r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);if(ball&&oldH){ball.y=Math.max(ball.r+8,Math.min(r.height-ball.r-8,relY*r.height));ball.x=Math.max(ball.r+8,Math.min(r.width*.35,ball.x/oldW*r.width));}}
window.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>setTimeout(resize,120));if(window.visualViewport)visualViewport.addEventListener('resize',resize);
function dimensions(){return{w:canvas.clientWidth,h:canvas.clientHeight};}
function difficulty(){return settings.difficulty==='chill'?{gap:0.78,hazard:.62,gravity:.94,jump:1.02}:{spicy: {gap:1.2,hazard:1.5,gravity:1.07,jump:1.08}}[settings.difficulty]||{gap:1,hazard:1,gravity:1,jump:1};}
let nextSpawnX=0;
function startGame(i){
  worldIndex=Math.max(0,Math.min(8,Number(i)||0));
  running=false; paused=false; cancelAnimationFrame(raf); raf=0;
  show('gameScreen'); resize(); audio.init();
  score=0; worldScore=0; stageDistance=0; runTime=0; camera=0;
  gameOver=false; overlayMode='start'; usedLastChance=false; grounded=false; jumpBuffer=0; coyoteTime=0; combo=0; comboTimer=0; jumpBuffer=0; coyoteTime=0;
  boostTimer=0; magnetTimer=0; shield=0; worldItems=0;
  const d=dimensions(),df=difficulty();
  ball={x:Math.min(110,d.w*.24),y:d.h*.55,r:12,vy:0,vx:0,rot:0,trail:[]};
  gravity=.48*df.gravity; hopPower=-9.8*df.jump;
  platforms=[]; hazards=[]; pickups=[]; boosts=[]; particles=[]; floatTexts=[];
  const firstY=d.h*.72;
  platforms.push({x:-40,y:firstY,w:330,h:24,type:'start',gap:0});
  nextSpawnX=290;
  while(nextSpawnX<d.w+650) spawnSegment();
  baseSpeed=2.15*worlds[worldIndex].speed;
  updateHud();
  $('gameHint').textContent=worlds[worldIndex].hint;
  $('overlayEyebrow').textContent='WORLD '+String(worldIndex+1).padStart(2,'0');
  $('overlayTitle').textContent=worlds[worldIndex].name;
  $('overlayText').textContent='Tap once to jump. Land, dodge hazards and collect '+worlds[worldIndex].item.toLowerCase()+'. Holding does not make you jump again.';
  $('overlayAction').textContent='START RUN ↗';
  $('overlaySecondary').classList.add('hidden');
  $('gameOverlay').classList.remove('hidden');
  $('lifeText').textContent=bonusLife?'✦ LAST CHANCE BANKED':'STAGE 01 / 01';
  show('gameScreen'); resize();
}
function spawnSegment(){
  const d=dimensions(),df=difficulty(),w=worlds[worldIndex];
  const x=nextSpawnX;
  const gap=(70+Math.random()*70)*df.gap;
  const py=d.h*(.66+(Math.random()-.5)*.19);
  const pw=105+Math.random()*65;
  const p={x,y:py,w:pw,h:18,type:'normal',slide:0,gap};
  platforms.push(p);
  const hx=x+pw+gap*.48;
  if(Math.random()<Math.min(.9,.68*df.hazard)){
    hazards.push({x:hx,y:py-17,w:20+Math.random()*13,h:17,type:worldIndex===5?'laser':'spike',phase:Math.random()*6});
  }
  const px=x+pw*.48+(Math.random()-.5)*30;
  pickups.push({x:px,y:py-48-Math.random()*20,r:10,got:false,spin:Math.random()*6});
  if(Math.random()<.14){
    boosts.push({x:x+pw*.72,y:py-75,r:13,type:['double','magnet','shield'][Math.floor(Math.random()*3)],got:false});
  }
  nextSpawnX=x+pw+gap;
}
function performJump(){
  if(!ball)return;
  ball.vy=worldIndex===8?hopPower*.82:hopPower;
  grounded=false;coyoteTime=0;jumpBuffer=0;
  audio.hop();for(let n=0;n<5;n++)burst(ball.x,ball.y+ball.r,worlds[worldIndex].color,1.8);
}
function hop(){
  if(!running||paused||gameOver)return;
  jumpBuffer=8;
  if(grounded||coyoteTime>0)performJump();
}
function input(e){if(e?.target?.closest('button'))return;if(e?.type==='keydown'){if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();hop();}}else hop();}
canvas.addEventListener('pointerdown',input);window.addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)&&$('gameScreen').classList.contains('active'))input(e);if(e.code==='Escape'&&$('gameScreen').classList.contains('active'))togglePause();});
function togglePause(){if(!running||gameOver)return;paused=!paused;overlayMode=paused?'pause':'running';if(paused)cancelAnimationFrame(raf);$('overlayEyebrow').textContent=paused?'PAUSED':'BACK IN';$('overlayTitle').textContent=paused?'TAKE A BREATHER':'LET’S GO';$('overlayText').textContent=paused?'Your run is paused.':'Tap to continue.';$('overlayAction').textContent='RESUME';$('gameOverlay').classList.toggle('hidden',!paused);if(!paused){last=performance.now();raf=requestAnimationFrame(loop);}}
$('pauseBtn').addEventListener('click',togglePause);
$('exitGame').addEventListener('click',()=>{running=false;paused=false;cancelAnimationFrame(raf);raf=0;show('homeScreen');});
function handleOverlayAction(e){
  if(e){e.preventDefault();e.stopPropagation();}
  if(paused){paused=false;$('gameOverlay').classList.add('hidden');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);return;}
  if(overlayMode==='lastchance'){
    overlayMode='running';gameOver=false;ball.y=dimensions().h*.55;ball.vy=0;ball.vx=0;grounded=false;shield=0;running=true;
    $('gameOverlay').classList.add('hidden');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);return;
  }
  if(overlayMode==='retry'){startGame(worldIndex);return;}
  if(overlayMode==='next'){startGame(worldIndex===8?8:worldIndex+1);return;}
  audio.init();overlayMode='running';running=true;gameOver=false;$('gameOverlay').classList.add('hidden');
  last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}
$('overlayAction').addEventListener('click',handleOverlayAction);
$('overlaySecondary').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();running=false;paused=false;cancelAnimationFrame(raf);show('worldScreen');});
function burst(x,y,color,n=8){if(settings.reduced)return;for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,s=.6+Math.random()*2.5;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:24+Math.random()*20,max:44,color,r:1+Math.random()*2});}}
function popup(x,y,text,color){floatTexts.push({x,y,text,color,life:48});}
function updateHud(){$('hudIndex').textContent=String(worldIndex+1).padStart(2,'0');$('hudWorld').textContent=worlds[worldIndex].name;let mult=boostTimer>0?2:1;$('scoreValue').textContent=Math.floor(score).toLocaleString();$('collectValue').textContent=worldItems;$('collectName').textContent=worlds[worldIndex].item;$('comboValue').textContent='×'+Math.max(1,combo);$('boostValue').textContent=boostTimer>0?'2X':magnetTimer>0?'MAGNET':shield>0?'SHIELD':'—';$('worldProgress').style.width=Math.min(100,stageDistance/2900*100)+'%';}
function collect(p){p.got=true;worldItems++;combo=Math.min(9,combo+1);comboTimer=150;let points=(10+combo*2)*(boostTimer>0?2:1);score+=points;worldScore+=points;audio.collect();burst(p.x-camera,p.y,worlds[worldIndex].color,12);popup(p.x-camera,p.y-14,'+'+points+'  ×'+combo,worlds[worldIndex].color);progress.items[worldIndex]=(progress.items[worldIndex]||0)+1;}
function getHit(){if(shield>0){shield=0;burst(ball.x,ball.y,'#9cf7ff',18);popup(ball.x,ball.y-25,'SHIELD SAVED','#9cf7ff');audio.boost();return;}endRun();}
function endRun(){if(!running&&gameOver)return;running=false;gameOver=true;audio.hit();progress.best=Math.max(progress.best||0,Math.floor(score));save();if(bonusLife&&!usedLastChance){overlayMode='lastchance';usedLastChance=true;bonusLife=false;$('lifeText').textContent='LAST CHANCE USED';$('overlayEyebrow').textContent='ONE MORE SHOT';$('overlayTitle').textContent='NOT DONE YET.';$('overlayText').textContent='Your world-clear reward gives you one final save.';$('overlayAction').textContent='USE LAST CHANCE';overlayMode='lastchance';}else{overlayMode='retry';$('overlayEyebrow').textContent='RUN OVER';$('overlayTitle').textContent='ORBIT INTERRUPTED';$('overlayText').textContent='Score '+Math.floor(score).toLocaleString()+' · '+worldItems+' '+worlds[worldIndex].item.toLowerCase()+' collected · Best '+Math.floor(progress.best).toLocaleString();$('overlayAction').textContent='RETRY WORLD';overlayMode='retry';$('overlaySecondary').classList.remove('hidden');} $('gameOverlay').classList.remove('hidden');renderHome();}
function completeWorld(){running=false;gameOver=true;overlayMode='next';let arr=progress.completed||[];if(!arr.includes(worldIndex))arr.push(worldIndex);progress.completed=arr;progress.unlocked=Math.max(progress.unlocked||0,Math.min(8,worldIndex+1));progress.best=Math.max(progress.best||0,Math.floor(score));progress.scores[worldIndex]=Math.max(progress.scores[worldIndex]||0,Math.floor(worldScore));progress.items[worldIndex]=(progress.items[worldIndex]||0);bonusLife=true;save();audio.clear();$('overlayEyebrow').textContent='WORLD CLEARED';$('overlayTitle').textContent='CLEAN HOP.';$('overlayText').textContent=worldIndex===8?'You reached the Singularity. Expedition complete.':'You cleared '+worlds[worldIndex].name+'. '+worldItems+' '+worlds[worldIndex].item+' collected. Next world unlocked + one last-chance save.';$('overlayAction').textContent=worldIndex===8?'PLAY AGAIN':'NEXT WORLD ↗';overlayMode='next';$('overlaySecondary').classList.remove('hidden');$('gameOverlay').classList.remove('hidden');renderHome();}
function worldForce(dt){let w=worldIndex,d=dimensions();if(w===1)ball.vx=(ball.vx||0)+Math.sin(runTime*.0015)*.018*dt;if(w===3)ball.vy+=Math.sin(runTime*.002+ball.y*.01)*.035*dt;if(w===4&&grounded)ball.vx=(ball.vx||0)*.94;if(w===6)ball.vy+=Math.sin(runTime*.0017)*.045*dt;if(w===7)ball.vy+=Math.sin(runTime*.0012)*.035*dt;if(w===8){ball.vy+=Math.sin(runTime*.001)*.025*dt;if(ball.y<d.h*.25)ball.vy+=.12*dt;}}
function update(dt,t){let d=dimensions(),w=worldIndex,df=difficulty();runTime=t;let speed=baseSpeed*(1+Math.min(.14,stageDistance/2900*.14))*(boostTimer>0?1.15:1);camera+=speed*dt;stageDistance+=speed*dt;score+=speed*.075*dt*(boostTimer>0?2:1);if(comboTimer>0){comboTimer-=dt;if(comboTimer<=0)combo=0;}if(boostTimer>0)boostTimer-=dt;if(magnetTimer>0)magnetTimer-=dt;
 let g=gravity;if(w===8)g=-gravity*.72;if(jumpBuffer>0)jumpBuffer-=dt;if(grounded)coyoteTime=6;else coyoteTime=Math.max(0,coyoteTime-dt);ball.vy+=g*dt;worldForce(dt);ball.y+=ball.vy*dt;ball.x=Math.max(ball.r+10,Math.min(d.w*.38,ball.x+(ball.vx||0)*dt));ball.vx=(ball.vx||0)*.96;ball.rot+=.09*dt;ball.trail.push({x:ball.x,y:ball.y});if(ball.trail.length>9)ball.trail.shift();
 while(nextSpawnX-camera<d.w+420) spawnSegment();
 platforms=platforms.filter(p=>p.x-camera>-220);hazards=hazards.filter(h=>h.x-camera>-100);pickups=pickups.filter(p=>!p.got&&p.x-camera>-60);boosts=boosts.filter(p=>!p.got&&p.x-camera>-60);
 grounded=false;let landed=false;for(let p of platforms){let sx=p.x-camera;if(ball.x+ball.r>sx&&ball.x-ball.r<sx+p.w&&ball.vy>=0&&ball.y+ball.r>=p.y&&ball.y+ball.r<=p.y+p.h+Math.max(0,ball.vy*dt)+5){ball.y=p.y-ball.r;ball.vy=0;grounded=true;landed=true;if(w===4)ball.vx=(ball.vx||0)+.12;if(w===2&&Math.random()<.02)burst(ball.x,ball.y+ball.r,'#a4e9a5',2);}}
 if(!landed&&!grounded)coyoteTime=Math.max(0,coyoteTime-dt);if(landed&&jumpBuffer>0)performJump();
 for(let h of hazards){let hx=h.x-camera,hy=h.y;if(ball.x+ball.r>hx&&ball.x-ball.r<hx+h.w&&ball.y+ball.r>hy&&ball.y-ball.r<hy+h.h){getHit();return;}}
 for(let p of pickups){let px=p.x-camera,py=p.y;if(magnetTimer>0){let dx=ball.x-px,dy=ball.y-py,dist=Math.hypot(dx,dy);if(dist<155){p.x+=dx*.09;p.y+=dy*.09;px=p.x-camera;py=p.y;}}if(Math.hypot(ball.x-px,ball.y-py)<ball.r+p.r+7)collect(p);}
 for(let b of boosts){let bx=b.x-camera;if(Math.hypot(ball.x-bx,ball.y-b.y)<ball.r+b.r+5&&!b.got){b.got=true;audio.boost();if(b.type==='double')boostTimer=420;if(b.type==='magnet')magnetTimer=480;if(b.type==='shield')shield=1;score+=35;popup(bx,b.y,'POWER +35','#fff0a6');burst(bx,b.y,'#fff0a6',15);}}
 if(ball.y>d.h+45||ball.y<-60){getHit();return;}if(w!==8&&ball.y+ball.r>d.h*.88){getHit();return;}if(w===8&&ball.y+ball.r>d.h*.88){ball.y=d.h*.88-ball.r;ball.vy=-Math.abs(ball.vy)*.75;}
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.04*dt;p.life-=dt;});particles=particles.filter(p=>p.life>0);floatTexts.forEach(p=>{p.y-=.7*dt;p.life-=dt;});floatTexts=floatTexts.filter(p=>p.life>0);
 if(stageDistance>=2900){completeWorld();return;}updateHud();}
function drawLandscape(w,t,d){let sky=ctx.createLinearGradient(0,0,0,d.h);sky.addColorStop(0,worlds[w].bg1);sky.addColorStop(1,worlds[w].bg2);ctx.fillStyle=sky;ctx.fillRect(0,0,d.w,d.h);let par=(camera*.12)%d.w;
 const ridge=(color,base,amp,scale,offset)=>{ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,d.h);for(let x=0;x<=d.w+8;x+=8){let xx=x+par*offset;let y=base+Math.sin(xx*scale+t*.0003)*amp+Math.sin(xx*scale*2.3)*amp*.32;ctx.lineTo(x,y);}ctx.lineTo(d.w,d.h);ctx.closePath();ctx.fill();};
 if(w===1){ctx.fillStyle='#f8d48b';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(d.w*.78,d.h*.2,34,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ridge('#a96537',d.h*.59,30,.009,.5);ridge('#d08b48',d.h*.70,20,.015,.9);for(let i=0;i<12;i++){let x=(i*137-par*.7)%d.w;if(x<0)x+=d.w;let y=d.h*.73+Math.sin(i*3)*15;ctx.fillStyle='#e5ae64';ctx.fillRect(x,y,2,2);ctx.fillRect(x+8,y-3,1,1);}for(let i=0;i<5;i++){let x=(i*190-par*.45)%d.w;if(x<0)x+=d.w;ctx.fillStyle='#55372f';ctx.fillRect(x,d.h*.53,8,25);ctx.fillRect(x-7,d.h*.58,22,5);}}
 else if(w===3){ridge('#063a53',d.h*.52,25,.012,.3);ridge('#0a5970',d.h*.68,20,.02,.7);ctx.globalAlpha=.24;for(let i=0;i<7;i++){ctx.strokeStyle='#9ff7ff';ctx.lineWidth=2;ctx.beginPath();let y=d.h*(.2+i*.09)+Math.sin(t*.001+i)*12;ctx.moveTo(0,y);ctx.bezierCurveTo(d.w*.3,y-18,d.w*.7,y+18,d.w,y);ctx.stroke();}ctx.globalAlpha=1;}
 else if(w===0){ridge('#281722',d.h*.56,24,.018,.4);ridge('#642a2c',d.h*.71,15,.03,.9);ctx.fillStyle='#ff9b4a22';for(let i=0;i<8;i++){ctx.beginPath();ctx.arc((i*101+par)%d.w,d.h*.6+Math.sin(t*.001+i)*12,12+i%3*4,0,Math.PI*2);ctx.fill();}}
 else if(w===2){ridge('#153d39',d.h*.55,35,.012,.35);ridge('#245b46',d.h*.68,26,.019,.8);for(let i=0;i<10;i++){let x=(i*119-par*.9)%d.w;if(x<0)x+=d.w;ctx.fillStyle='#143c37';ctx.fillRect(x,d.h*.35,8,d.h*.4);ctx.beginPath();ctx.arc(x+4,d.h*.35,25,0,Math.PI*2);ctx.fill();}}
 else if(w===4){ridge('#426c8b',d.h*.61,55,.014,.3);ridge('#b6d8e9',d.h*.75,23,.026,.8);ctx.fillStyle='#fff';for(let i=0;i<36;i++){let x=(i*71+t*.02)%d.w,y=(i*43+t*.025)%d.h*.75;ctx.globalAlpha=.35;ctx.fillRect(x,y,2,3);}ctx.globalAlpha=1;}
 else if(w===5){for(let i=0;i<12;i++){let x=(i*73-par*.5)%d.w;if(x<0)x+=d.w;let hh=70+(i*37%130);ctx.fillStyle=i%2?'#211a48':'#291b52';ctx.fillRect(x,d.h*.7-hh,48,hh);ctx.fillStyle=w===5?'#ff83d977':'#fff';for(let yy=d.h*.7-hh+12;yy<d.h*.7-5;yy+=14)for(let xx=x+9;xx<x+40;xx+=13){ctx.fillStyle=(i+yy+xx)%3?'#ff82d866':'#6de5e077';ctx.fillRect(xx,yy,5,6);}}}
 else if(w===6){ctx.globalAlpha=.26;for(let k=0;k<4;k++){ctx.strokeStyle=['#68f0c8','#a98bff','#5de2ee','#ff80d0'][k];ctx.lineWidth=13;ctx.beginPath();for(let x=0;x<=d.w;x+=8){let y=d.h*.22+k*25+Math.sin(x*.012+t*.001+k)*19;if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}ctx.globalAlpha=1;}
 else if(w>=7){for(let i=0;i<70;i++){let x=(i*83-par*.18)%d.w;if(x<0)x+=d.w;let y=(i*47)%Math.floor(d.h*.75);ctx.fillStyle=i%4?'#d9d5ff88':'#fff';ctx.fillRect(x,y,1.5,1.5);}if(w===8){let x=d.w*.76,y=d.h*.38,r=65+Math.sin(t*.001)*4,gr=ctx.createRadialGradient(x,y,8,x,y,r*2.2);gr.addColorStop(0,'#05030b');gr.addColorStop(.35,'#5e237b');gr.addColorStop(.53,'#ff986f');gr.addColorStop(.7,'#7545bd');gr.addColorStop(1,'transparent');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r*2.2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#020108';ctx.beginPath();ctx.arc(x,y,r*.58,0,Math.PI*2);ctx.fill();}}
 // world-specific ambient particles / texture motifs
 if(!settings.reduced){for(let i=0;i<30;i++){let x=(i*97-t*.015*(i%3+1))%d.w;if(x<0)x+=d.w;let y=(i*61+t*.009*(i%4+1))%(d.h*.78);ctx.globalAlpha=.18+(i%3)*.08;ctx.fillStyle=worlds[w].color;if(w===1){ctx.fillRect(x,y,8,1);}else if(w===3){ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.fill();}else if(w===2){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.001+i));ctx.beginPath();ctx.ellipse(0,0,3,7,0,0,Math.PI*2);ctx.fill();ctx.restore();}else{ctx.fillRect(x,y,2,2);}}ctx.globalAlpha=1;}}
function draw(t){let d=dimensions(),w=worldIndex;drawLandscape(w,t,d); // distant ground glow
 let groundY=d.h*.88;let gg=ctx.createLinearGradient(0,groundY-35,0,d.h);gg.addColorStop(0,worlds[w].color+'22');gg.addColorStop(1,worlds[w].color+'05');ctx.fillStyle=gg;ctx.fillRect(0,groundY-35,d.w,d.h-groundY+35);
 for(let p of platforms){let x=p.x-camera;if(x<-150||x>d.w+150)continue;ctx.fillStyle=worlds[w].ground;ctx.shadowColor=worlds[w].color;ctx.shadowBlur=10;ctx.fillRect(x,p.y,p.w,p.h);ctx.shadowBlur=0;ctx.fillStyle=worlds[w].color;ctx.fillRect(x,p.y,p.w,3);ctx.fillStyle='#ffffff18';for(let k=0;k<p.w;k+=18)ctx.fillRect(x+k,p.y+7,7,2);}
 for(let h of hazards){let x=h.x-camera;ctx.save();ctx.translate(x+h.w/2,h.y+h.h/2);if(w===5){ctx.fillStyle='#ff5bc7';ctx.shadowColor='#ff5bc7';ctx.shadowBlur=13;ctx.fillRect(-h.w/2,-3,h.w,6);}else{ctx.fillStyle=w===0?'#ffb14f':worlds[w].hazard;ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(-h.w/2,h.h/2);ctx.lineTo(0,-h.h/2);ctx.lineTo(h.w/2,h.h/2);ctx.closePath();ctx.fill();}ctx.restore();}
 for(let p of pickups){let x=p.x-camera,y=p.y;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.004+p.spin)*.18);ctx.shadowColor=worlds[w].color;ctx.shadowBlur=15;ctx.fillStyle=worlds[w].color;ctx.beginPath();ctx.arc(0,0,p.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(worlds[w].glyph,0,0);ctx.restore();}
 for(let b of boosts){let x=b.x-camera;ctx.save();ctx.translate(x,b.y);ctx.shadowColor='#fff0a6';ctx.shadowBlur=16;ctx.fillStyle='#fff0a6';ctx.beginPath();ctx.arc(0,0,b.r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3b2a4b';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.type==='double'?'2×':b.type==='magnet'?'M':'S',0,0);ctx.restore();}
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;floatTexts.forEach(p=>{ctx.globalAlpha=p.life/48;ctx.fillStyle=p.color;ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(p.text,p.x,p.y);});ctx.globalAlpha=1;
 if(ball){for(let i=0;i<ball.trail.length;i++){let p=ball.trail[i];ctx.globalAlpha=i/ball.trail.length*.25;ctx.fillStyle=worlds[w].color;ctx.beginPath();ctx.arc(p.x,p.y,ball.r*(i/ball.trail.length)*.7,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;let grd=ctx.createRadialGradient(ball.x-5,ball.y-6,1,ball.x,ball.y,ball.r*1.8);grd.addColorStop(0,'#fff');grd.addColorStop(.25,'#c5fff8');grd.addColorStop(.65,worlds[w].color);grd.addColorStop(1,'#29234d');ctx.shadowColor=worlds[w].color;ctx.shadowBlur=shield?28:17;ctx.fillStyle=grd;ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(shield){ctx.strokeStyle='#a8f7ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r+7,0,Math.PI*2);ctx.stroke();}}
 // speed streaks
 if(!settings.reduced){ctx.globalAlpha=.13;ctx.strokeStyle=worlds[w].color;for(let i=0;i<5;i++){let y=(i*67+t*.06)%d.h;ctx.beginPath();ctx.moveTo(d.w*.62,y);ctx.lineTo(d.w*.62+30+baseSpeed*7,y);ctx.stroke();}ctx.globalAlpha=1;}}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&running&&!paused){
    paused=true;cancelAnimationFrame(raf);raf=0;
    overlayMode='pause';
    $('overlayEyebrow').textContent='PAUSED';
    $('overlayTitle').textContent='TAKE A BREATHER';
    $('overlayText').textContent='Your run is paused.';
    $('overlayAction').textContent='RESUME';
    $('gameOverlay').classList.remove('hidden');
  }
});
function loop(t){raf=0;if(!running||paused)return;let dt=Math.max(0.25,Math.min(1.5,(t-last)/16.67||1));last=t;update(dt,t);draw(t);if(running)raf=requestAnimationFrame(loop);}
$('overlaySecondary').onclick=()=>show('worldScreen');renderHome();renderSettings();resize();
})();
