(() => {
'use strict';
const $ = id => document.getElementById(id);
const worlds = [
 {name:'INFERNO',desc:'Molten currents & volcanic gaps',color:'#ff784e',bg1:'#38151c',bg2:'#130d1c',ground:'#ff633d',hazard:'#ffd166',hint:'TIME YOUR HOPS ABOVE THE LAVA'},
 {name:'DUNE',desc:'Heat haze & shifting sand',color:'#f4bd62',bg1:'#65411e',bg2:'#1d1720',ground:'#d99a4a',hazard:'#ffe1a1',hint:'WATCH THE HOT WIND'},
 {name:'CANOPY',desc:'Quiet plateaus & drifting leaves',color:'#83d79a',bg1:'#173c36',bg2:'#101d29',ground:'#5aab79',hazard:'#d9f99d',hint:'KEEP YOUR RHYTHM'},
 {name:'ABYSS',desc:'Currents beneath the surface',color:'#55d9e8',bg1:'#083b59',bg2:'#07162c',ground:'#168eac',hazard:'#9ff7ff',hint:'RIDE THE CURRENT'},
 {name:'ALPINE',desc:'Cold winds & mountain ledges',color:'#b8e6ff',bg1:'#274b6b',bg2:'#101b34',ground:'#b7d5e8',hazard:'#f5fbff',hint:'MIND THE CROSSWINDS'},
 {name:'NEON',desc:'City lights & moving hazards',color:'#ff78d1',bg1:'#30154b',bg2:'#0d1028',ground:'#a65ad8',hazard:'#64f4ef',hint:'DODGE THE CITY FLOW'},
 {name:'AURORA',desc:'Electric skies of the ionosphere',color:'#8df5d0',bg1:'#103c55',bg2:'#151339',ground:'#4b8e9e',hazard:'#c5a4ff',hint:'FOLLOW THE LIGHT'},
 {name:'COSMOS',desc:'Drift through the open void',color:'#a99aff',bg1:'#17113f',bg2:'#080a1b',ground:'#6e65c7',hazard:'#f4b6ff',hint:'GRAVITY IS GETTING WEIRD'},
 {name:'SINGULARITY',desc:'The event horizon awaits',color:'#ff9bda',bg1:'#250d32',bg2:'#080611',ground:'#b45ad1',hazard:'#ffb66e',hint:'GRAVITY IS REVERSED'}
];
const defaults={sound:true,volume:65,difficulty:'normal',reduced:false};
let settings={...defaults}; let progress={unlocked:0,completed:[],best:0,scores:{}};
try{settings={...settings,...JSON.parse(localStorage.getItem('oh-settings')||'{}')};progress={...progress,...JSON.parse(localStorage.getItem('oh-progress')||'{}')};}catch(e){}
const save=()=>{localStorage.setItem('oh-settings',JSON.stringify(settings));localStorage.setItem('oh-progress',JSON.stringify(progress));};
const screens=['homeScreen','worldScreen','settingsScreen','gameScreen'];
function show(id){screens.forEach(s=>$(s).classList.toggle('active',s===id)); if(id==='settingsScreen')renderSettings(); if(id==='worldScreen')renderWorlds(); if(id==='homeScreen')renderHome();}
function renderHome(){$('homeWorldCount').textContent=String(Math.min(9,(progress.unlocked||0)+1)).padStart(2,'0')+' / 09';$('homeBest').textContent=progress.best||0;}
function renderWorlds(){const g=$('worldGrid');g.innerHTML='';worlds.forEach((w,i)=>{let unlocked=i<=(progress.unlocked||0);let done=(progress.completed||[]).includes(i);let c=document.createElement('button');c.className='world-card'+(unlocked?'':' locked');c.style.setProperty('--world',w.color);c.innerHTML=`<span class="num">${String(i+1).padStart(2,'0')} / 09</span><h3>${w.name}</h3><p>${w.desc}</p><span class="state">${done?'✓ COMPLETED':unlocked?'UNLOCKED':'🔒 LOCKED'}</span>`;if(unlocked)c.addEventListener('click',()=>startGame(i));g.appendChild(c);});}
function renderSettings(){ $('soundToggle').checked=!!settings.sound;$('volumeSlider').value=settings.volume;$('difficultySelect').value=settings.difficulty;$('reducedToggle').checked=!!settings.reduced;
 const completed=(progress.completed||[]).length;$('progressLevel').textContent=String(Math.min(9,(progress.unlocked||0)+1)).padStart(2,'0');$('progressCompleted').textContent=completed+'/9';$('progressBest').textContent=progress.best||0;$('progressFill').style.width=(completed/9*100)+'%';$('progressList').innerHTML=worlds.map((w,i)=>`<span class="progress-chip ${(progress.completed||[]).includes(i)?'done':''}">${(progress.completed||[]).includes(i)?'✓ ':i<=(progress.unlocked||0)?'◉ ':'🔒 '}${w.name}</span>`).join('');}
function setSetting(k,v){settings[k]=v;save();}
$('openSettings').onclick=()=>show('settingsScreen');$('soundQuick').onclick=()=>{setSetting('sound',!settings.sound);$('soundQuick').style.color=settings.sound?'var(--cyan)':'';if(settings.sound)audio.init();};$('playBtn').onclick=()=>startGame(Math.min(progress.unlocked||0,8));$('worldsBtn').onclick=()=>show('worldScreen');document.querySelectorAll('[data-go="home"]').forEach(b=>b.onclick=()=>show('homeScreen'));
$('soundToggle').onchange=e=>setSetting('sound',e.target.checked);$('volumeSlider').oninput=e=>setSetting('volume',+e.target.value);$('difficultySelect').onchange=e=>setSetting('difficulty',e.target.value);$('reducedToggle').onchange=e=>setSetting('reduced',e.target.checked);
$('fullscreenBtn').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();};
$('resetProgressBtn').onclick=()=>{if(confirm('Reset all local world progress and best score?')){progress={unlocked:0,completed:[],best:0,scores:{}};save();renderSettings();renderHome();}};
const audio={ctx:null,init(){if(!settings.sound)return;try{this.ctx=this.ctx||new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume();}catch(e){}},tone(freq=440,dur=.08,type='sine',gain=.05){if(!settings.sound||!this.ctx)return;let o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(gain*(settings.volume/100),this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+dur);o.connect(g);g.connect(this.ctx.destination);o.start();o.stop(this.ctx.currentTime+dur);},hop(){this.tone(430,.09,'triangle',.07);this.tone(650,.07,'sine',.025)},hit(){this.tone(130,.24,'sawtooth',.08)},clear(){this.tone(520,.12);setTimeout(()=>this.tone(780,.2),100)}};
const canvas=$('gameCanvas'),ctx=canvas.getContext('2d');let running=false,paused=false,raf=0,last=0,worldIndex=0,score=0,worldScore=0,ball,platforms=[],particles=[],camera=0,spawnX=0,gravity=0.48,hopPower=-9.5,gameOver=false,clearAward=false,usedLastChance=false,bonusLife=false;
function resize(){
 const oldW=canvas.clientWidth, oldH=canvas.clientHeight;
 const relY=(ball&&oldH>0)?ball.y/oldH:0.48;
 const r=canvas.getBoundingClientRect();
 const dpr=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.max(1,Math.round(r.width*dpr));
 canvas.height=Math.max(1,Math.round(r.height*dpr));
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(ball&&oldH>0){
   ball.y=Math.max(ball.r+8,Math.min(r.height-ball.r-8,relY*r.height));
   ball.x=Math.max(ball.r+8,Math.min(r.width*.35,ball.x/oldW*r.width));
 }
}
window.addEventListener('resize',()=>{resize();});
window.addEventListener('orientationchange',()=>{setTimeout(resize,120);});
if(window.visualViewport){window.visualViewport.addEventListener('resize',()=>{resize();});}
function dimensions(){return {w:canvas.clientWidth,h:canvas.clientHeight};}
function startGame(i){audio.init();worldIndex=i;score=0;worldScore=0;camera=0;spawnX=0;gameOver=false;clearAward=false;usedLastChance=false;let d=dimensions();ball={x:90,y:d.h*.48,r:11,vy:0,rotation:0};platforms=[];particles=[];let diff=settings.difficulty;gravity=diff==='chill'?.42:diff==='spicy'?.56:.48;hopPower=diff==='chill'?-9.1:diff==='spicy'?-10.2:-9.6;for(let x=0;x<d.w+500;x+=150)platforms.push(makePlatform(x));$('hudIndex').textContent=String(i+1).padStart(2,'0');$('hudWorld').textContent=worlds[i].name;$('scoreValue').textContent='0';$('gameHint').textContent=worlds[i].hint;$('lifeText').textContent='LAST CHANCE: READY';$('overlayEyebrow').textContent='WORLD '+String(i+1).padStart(2,'0');$('overlayTitle').textContent=worlds[i].name;$('overlayText').textContent='Tap, click or press SPACE to bounce. Clear the stage to unlock the next world.';$('overlayAction').textContent='START RUN ↗';$('overlayAction').onclick=()=>{audio.init();running=true;$('gameOverlay').classList.add('hidden');last=performance.now();raf=requestAnimationFrame(loop);};$('overlaySecondary').classList.add('hidden');$('gameOverlay').classList.remove('hidden');$('lifeText').textContent=bonusLife?'LAST CHANCE: BANKED':'LAST CHANCE: NOT EARNED';show('gameScreen');resize();}
function makePlatform(x){let d=dimensions(),diff=settings.difficulty;let gap=(diff==='spicy'?95:diff==='chill'?55:75)+Math.random()*65;let y=d.h*.68+(Math.random()-.5)*d.h*.28;return{x,y,w:75+Math.random()*55,h:12,gap};}
function hop(){if(!running||paused||gameOver)return;ball.vy=hopPower;audio.hop();for(let n=0;n<4;n++)particles.push({x:ball.x,y:ball.y+ball.r,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:20,color:worlds[worldIndex].color});}
function input(e){if(e&&e.target&&e.target.closest('button'))return;if(e&&e.type==='keydown'&&['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();hop();}else if(e&&e.type!=='keydown')hop();}
canvas.addEventListener('pointerdown',input);window.addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){if($('gameScreen').classList.contains('active'))input(e);}if(e.code==='Escape'&&$('gameScreen').classList.contains('active'))togglePause();});
function togglePause(){if(!running||gameOver)return;paused=!paused;$('overlayEyebrow').textContent=paused?'PAUSED':'BACK IN';$('overlayTitle').textContent=paused?'TAKE A BREATHER':'LET’S GO';$('overlayText').textContent=paused?'Your run is paused.':'Tap to continue bouncing.';$('overlayAction').textContent=paused?'RESUME':'RESUME';$('gameOverlay').classList.toggle('hidden',!paused);if(!paused)last=performance.now();}
$('pauseBtn').onclick=togglePause;$('exitGame').onclick=()=>{running=false;cancelAnimationFrame(raf);show('homeScreen');};
$('overlayAction').onclick=()=>{if(paused){paused=false;$('gameOverlay').classList.add('hidden');last=performance.now();return;}if(gameOver){startGame(worldIndex);return;}audio.init();running=true;$('gameOverlay').classList.add('hidden');last=performance.now();raf=requestAnimationFrame(loop);};
$('overlaySecondary').onclick=()=>show('worldScreen');
function worldVisual(w,x,y,t){let d=dimensions();if(settings.reduced)return;
 const add=(xx,yy,vx,vy,color,life=36)=>particles.push({x:xx,y:yy,vx,vy,color,life});
 if(w===0&&Math.random()<.16)add(Math.random()*d.w,d.h*.78+Math.random()*35,(Math.random()-.5)*1.4,-Math.random()*2-1,'#ff9b4a',35);
 if(w===1&&Math.random()<.1)add(Math.random()*d.w,d.h*.5+Math.random()*d.h*.3,1+Math.random()*1.2,-.2,'#f5c477',55);
 if(w===2&&Math.random()<.06)add(Math.random()*d.w,d.h*.3+Math.random()*d.h*.4,-.6+Math.random(),.8,'#b5f5a4',65);
 if(w===3&&Math.random()<.1)add(Math.random()*d.w,d.h*.6+Math.random()*d.h*.3,-.2,-1.2,'#8cf6ff',45);
 if(w===4&&Math.random()<.1)add(Math.random()*d.w,0,Math.random()-.5,1.5,'#d9f3ff',60);
 if(w===5&&Math.random()<.05)add(Math.random()*d.w,d.h*.25,0,0,'#ff70d0',18);
 if(w===6&&Math.random()<.025)add(Math.random()*d.w,Math.random()*d.h*.5,.2,0,'#7af5d0',90);
 if(w===7&&Math.random()<.07)add(Math.random()*d.w,Math.random()*d.h*.6,-.2,.2,'#b9a5ff',70);
 if(w===8&&Math.random()<.13)add(d.w*.72,d.h*.45,(Math.random()-.5)*2,(Math.random()-.5)*2,'#ff9ed9',40);
}
function drawBackground(w,t){let d=dimensions(),g=ctx.createLinearGradient(0,0,0,d.h);g.addColorStop(0,worlds[w].bg1);g.addColorStop(1,worlds[w].bg2);ctx.fillStyle=g;ctx.fillRect(0,0,d.w,d.h);
 // restrained stars / atmospheric lines
 for(let i=0;i<35;i++){let x=(i*97+(t*.008*(i%3+1)))%d.w,y=(i*53)%Math.max(1,d.h*.65);ctx.fillStyle=w===0?'#ffbd7a44':'#d9eaff44';ctx.fillRect(x,y,1.5,1.5);}
 if(w===6){ctx.globalAlpha=.22;for(let k=0;k<3;k++){ctx.beginPath();ctx.strokeStyle=['#69f2c5','#9e8aff','#4bd8ed'][k];ctx.lineWidth=13;for(let x=0;x<d.w;x+=8){let y=d.h*.22+k*25+Math.sin(x*.012+t*.001+k)*18; if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}ctx.globalAlpha=1;}
 if(w===8){let x=d.w*.76,y=d.h*.38;let r=48+Math.sin(t*.002)*4;let rg=ctx.createRadialGradient(x,y,12,x,y,r*2);rg.addColorStop(0,'#080611');rg.addColorStop(.35,'#6c2b8a');rg.addColorStop(.53,'#ff9e70');rg.addColorStop(.7,'#7d4ad1');rg.addColorStop(1,'transparent');ctx.fillStyle=rg;ctx.beginPath();ctx.arc(x,y,r*2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#03030a';ctx.beginPath();ctx.arc(x,y,r*.62,0,Math.PI*2);ctx.fill();}
}
function drawGround(w,t){let d=dimensions(),y=d.h*.82;ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=d.w;x+=8){let yy=y+Math.sin(x*.025+t*.0015)*4+(w===0?Math.sin(x*.06+t*.004)*5:0);ctx.lineTo(x,yy);}ctx.lineTo(d.w,d.h);ctx.lineTo(0,d.h);ctx.closePath();ctx.fillStyle=worlds[w].ground;ctx.fill();ctx.strokeStyle=worlds[w].hazard;ctx.lineWidth=2;ctx.stroke();}
function draw(t){let d=dimensions(),w=worldIndex;drawBackground(w,t);worldVisual(w,0,0,t);drawGround(w,t);
 // platforms
 platforms.forEach(p=>{let x=p.x-camera;if(x<-150||x>d.w+150)return;ctx.fillStyle=worlds[w].ground;ctx.shadowColor=worlds[w].color;ctx.shadowBlur=10;ctx.fillRect(x,p.y,p.w,p.h);ctx.shadowBlur=0;ctx.fillStyle=worlds[w].hazard;ctx.fillRect(x,p.y,p.w,2);});
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/60);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.1,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
 // ball
 let bx=ball.x,by=ball.y;let grd=ctx.createRadialGradient(bx-4,by-5,1,bx,by,ball.r*1.7);grd.addColorStop(0,'#ffffff');grd.addColorStop(.25,'#b8fff6');grd.addColorStop(.65,worlds[w].color);grd.addColorStop(1,'#33316c');ctx.shadowColor=worlds[w].color;ctx.shadowBlur=18;ctx.fillStyle=grd;ctx.beginPath();ctx.arc(bx,by,ball.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
}
function endRun(){running=false;gameOver=true;audio.hit();let hasChance=bonusLife&&!usedLastChance;if(hasChance){usedLastChance=true;bonusLife=false;$('lifeText').textContent='LAST CHANCE: USED';$('overlayEyebrow').textContent='ONE MORE SHOT';$('overlayTitle').textContent='NOT DONE YET.';$('overlayText').textContent='Your world-clear reward gives you one last chance. Run it back.';$('overlayAction').textContent='USE LAST CHANCE';$('overlayAction').onclick=()=>{gameOver=false;ball.y=dimensions().h*.48;ball.vy=0;running=true;$('gameOverlay').classList.add('hidden');last=performance.now();raf=requestAnimationFrame(loop);};}else{$('overlayEyebrow').textContent='RUN OVER';$('overlayTitle').textContent='THE ORBIT ENDS.';$('overlayText').textContent='Score: '+score+'. Take another shot or return to the worlds.';$('overlayAction').textContent='RETRY WORLD';$('overlayAction').onclick=()=>startGame(worldIndex);$('overlaySecondary').classList.remove('hidden');} $('gameOverlay').classList.remove('hidden');}
function completeWorld(){running=false;gameOver=true;clearAward=true;let arr=progress.completed||[];if(!arr.includes(worldIndex))arr.push(worldIndex);progress.completed=arr;progress.unlocked=Math.max(progress.unlocked||0,Math.min(8,worldIndex+1));progress.best=Math.max(progress.best||0,score);progress.scores[worldIndex]=Math.max(progress.scores[worldIndex]||0,worldScore);bonusLife=true;save();audio.clear();$('overlayEyebrow').textContent='WORLD CLEARED';$('overlayTitle').textContent='CLEAN HOP.';$('overlayText').textContent=worldIndex===8?'You reached the Singularity. The journey is complete.':'You cleared '+worlds[worldIndex].name+'. Your next world is unlocked — and you earned one last-chance save for the next run.';$('overlayAction').textContent=worldIndex===8?'RUN IT BACK':'NEXT WORLD ↗';$('overlayAction').onclick=()=>{if(worldIndex===8)startGame(8);else startGame(worldIndex+1);};$('overlaySecondary').classList.remove('hidden');$('gameOverlay').classList.remove('hidden');}
function loop(t){if(!running||paused)return;let dt=Math.min(2,(t-last)/16.67||1);last=t;let d=dimensions(),w=worldIndex;
 ball.vy+=gravity*dt;ball.y+=ball.vy*dt;ball.rotation+=.08*dt;camera+=2.0*dt;score+=dt;worldScore=Math.floor(score);$('scoreValue').textContent=score;
 // Gravity reversal in final world, plus zero-g pull in cosmos
 if(w===7)ball.vy+=Math.sin(t*.001)*.035*dt;
 if(w===8){gravity=-.48; if(ball.y<ball.r+5)ball.vy=Math.abs(ball.vy)*.7; if(ball.y>d.h-ball.r-5)ball.vy=-Math.abs(ball.vy)*.7;}
 // generate terrain in front of player
 let far=platforms[platforms.length-1];while(far&&far.x-camera<d.w+250){let p=makePlatform(far.x+far.w+far.gap);platforms.push(p);far=p;}
 platforms=platforms.filter(p=>p.x-camera>-180);
 // bounce off generated ledges
 for(let p of platforms){let sx=p.x-camera;if(ball.x+ball.r>sx&&ball.x-ball.r<sx+p.w&&ball.y+ball.r>=p.y&&ball.y+ball.r<=p.y+p.h+Math.max(0,ball.vy)&&ball.vy>0){ball.y=p.y-ball.r;ball.vy=hopPower*.72;}}
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;});particles=particles.filter(p=>p.life>0);
 // floor collision is fatal for all except final world, where the black-hole pull reverses
 if(w!==8&&ball.y+ball.r>d.h*.82+4){endRun();draw(t);return;}
 if(ball.y<-45||ball.y>d.h+55){endRun();draw(t);return;}
 // clear a world after a short survival distance; one world is one stage
 if(score>=(settings.difficulty==='chill'?720:settings.difficulty==='spicy'?1080:900)){completeWorld();draw(t);return;}
 draw(t);raf=requestAnimationFrame(loop);
}
$('overlaySecondary').onclick=()=>show('worldScreen');
renderHome();renderSettings();resize();
})();