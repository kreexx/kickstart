(() => {
  'use strict';
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const startBtn = document.getElementById('startBtn');
  const panelTitle = document.getElementById('panelTitle');
  const panelText = document.getElementById('panelText');
  const eyebrow = document.getElementById('eyebrow');
  const scoreEl = document.getElementById('score');
  const stageEl = document.getElementById('stageName');
  const toast = document.getElementById('toast');

  const W = canvas.width, H = canvas.height;
  const stages = [
    { name:'LAVA FIELDS', bg:'#24151b', accent:'#ff704f', glow:'#ff4d37', floor:'#e64d38', gravity:0.34, jump:-8.2, hazard:'lava', message:'THE FLOOR IS NOT YOUR FRIEND' },
    { name:'GREENLAND', bg:'#12251f', accent:'#b8ff62', glow:'#7bdb63', floor:'#426d48', gravity:0.34, jump:-8.2, hazard:'spikes', message:'SAFE GROUND. SHARP SURPRISES.' },
    { name:'HIGH PLATEAU', bg:'#24202d', accent:'#e6adff', glow:'#bd83ef', floor:'#71617f', gravity:0.32, jump:-8.5, hazard:'blocks', message:'WATCH THE GAPS' },
    { name:'BLUE ABYSS', bg:'#102638', accent:'#69dcff', glow:'#3ab9ed', floor:'#237ba1', gravity:0.23, jump:-7.3, hazard:'water', message:'FLOAT LIGHT. MOVE RIGHT.' },
    { name:'ZERO-G SPACE', bg:'#10152b', accent:'#c6c8ff', glow:'#9d9cff', floor:'#333c69', gravity:0.19, jump:-6.8, hazard:'space', message:'GRAVITY IS ABOUT TO FLIP' }
  ];
  let state = 'ready', score = 0, stageIndex = 0, frame = 0, stageClock = 0;
  let orb, obstacles = [], particles = [], stars = [], lastObstacle = 0, toastTimer = 0;
  let best = Number(localStorage.getItem('orbithop-best') || 0);

  function reset() {
    score = 0; stageIndex = 0; frame = 0; stageClock = 0; lastObstacle = 0;
    obstacles = []; particles = [];
    orb = { x: W * .28, y: H * .58, r: 13, vy: 0, rot: 0 };
    stars = Array.from({length:65}, () => ({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.7+.3,a:Math.random()*.55+.2}));
    scoreEl.textContent = '00'; stageEl.textContent = stages[0].name;
  }
  function start() { reset(); state = 'playing'; overlay.classList.add('hidden'); }
  function endGame() {
    state = 'over';
    if (score > best) { best = score; localStorage.setItem('orbithop-best', String(best)); }
    eyebrow.textContent = 'RUN COMPLETE';
    panelTitle.innerHTML = 'NICE<br><em>TRY.</em>';
    panelText.textContent = `You scored ${score}. Best run: ${best}. Every bounce gets you further.`;
    startBtn.innerHTML = 'PLAY AGAIN <span>↗</span>';
    overlay.classList.remove('hidden');
  }
  function hop() {
    if (state !== 'playing') return;
    const s = stages[stageIndex];
    orb.vy = s.jump;
    burst(orb.x, orb.y, s.accent, 5);
  }
  function burst(x,y,color,count) {
    for (let i=0;i<count;i++) particles.push({x,y,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,life:25,color});
  }
  function showToast(text) {
    toast.textContent = text; toast.classList.add('show'); toastTimer = 95;
  }
  function nextStage() {
    stageIndex = Math.min(stages.length-1, stageIndex+1);
    stageClock = 0; obstacles = []; lastObstacle = 0;
    stageEl.textContent = stages[stageIndex].name;
    showToast(stages[stageIndex].name);
    burst(W*.5,H*.5,stages[stageIndex].accent,30);
  }
  function spawnObstacle() {
    const s = stages[stageIndex];
    const gapY = 155 + Math.random()*330;
    const width = 34 + Math.random()*22;
    if (s.hazard === 'lava') obstacles.push({x:W+35,y:H-70,w:width,h:70,type:'lava-rock'});
    else if (s.hazard === 'spikes') obstacles.push({x:W+35,y:H-105,w:width,h:105,type:'spike'});
    else if (s.hazard === 'blocks') obstacles.push({x:W+35,y:gapY,w:width,h:115+Math.random()*60,type:'block'});
    else if (s.hazard === 'water') obstacles.push({x:W+35,y:gapY,w:width,h:130,type:'bubble'});
    else obstacles.push({x:W+35,y:gapY,w:width,h:115,type:'meteor'});
  }
  function update() {
    if (state !== 'playing') return;
    frame++; stageClock++;
    const s = stages[stageIndex];
    const inSpace = stageIndex === 4;
    const flip = inSpace && Math.floor(stageClock/170)%2 === 1;
    const gravity = s.gravity * (flip ? -1 : 1);
    orb.vy += gravity;
    if (stageIndex === 3) orb.vy += Math.sin(frame*.045)*.045;
    orb.vy = Math.max(-9.5, Math.min(9.5, orb.vy));
    orb.y += orb.vy; orb.rot += orb.vy*.025;
    if (inSpace) {
      if (!flip && orb.y > H-55) { orb.y = H-55; orb.vy = -1.2; }
      if (flip && orb.y < 55) { orb.y = 55; orb.vy = 1.2; }
    } else if (orb.y + orb.r > H-38) {
      if (stageIndex === 0) { endGame(); return; }
      orb.y = H-38-orb.r; orb.vy = Math.min(orb.vy,0) - (stageIndex===3 ? .8 : 1.7);
    }
    if (orb.y - orb.r < 45) { orb.y = 45+orb.r; orb.vy = Math.max(orb.vy,0); }
    if (frame-lastObstacle > 95) { spawnObstacle(); lastObstacle=frame; }
    const speed = 3.1 + stageIndex*.28;
    for (let i=obstacles.length-1;i>=0;i--) {
      const o=obstacles[i]; o.x-=speed;
      if (o.x+o.w<0) { obstacles.splice(i,1); score++; scoreEl.textContent=String(score).padStart(2,'0'); continue; }
      const hitX = orb.x+orb.r>o.x && orb.x-orb.r<o.x+o.w;
      const hitY = orb.y+orb.r>o.y && orb.y-orb.r<o.y+o.h;
      if (hitX && hitY) { endGame(); return; }
    }
    if (stageIndex < stages.length-1 && stageClock > 850) nextStage();
    if (stageIndex === stages.length-1 && stageClock%170===0) showToast(flip?'GRAVITY: DOWN':'GRAVITY: UP');
    for (let i=particles.length-1;i>=0;i--) { const p=particles[i]; p.x+=p.vx; p.y+=p.vy; p.life--; if(p.life<=0)particles.splice(i,1); }
    if (toastTimer>0 && --toastTimer===0) toast.classList.remove('show');
  }
  function drawBackground(s) {
    ctx.fillStyle=s.bg; ctx.fillRect(0,0,W,H);
    if (stageIndex===4) {
      stars.forEach(st=>{ctx.globalAlpha=st.a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
    } else {
      for(let i=0;i<7;i++) { ctx.globalAlpha=.035;ctx.fillStyle=s.accent;ctx.beginPath();ctx.arc((i*103+frame*.12)%W,130+i*85,35+i*5,0,Math.PI*2);ctx.fill(); }ctx.globalAlpha=1;
    }
    ctx.strokeStyle='rgba(255,255,255,.055)';ctx.lineWidth=1;
    for(let y=85;y<H;y+=70){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    if(stageIndex===0){ctx.fillStyle=s.floor;ctx.fillRect(0,H-34,W,34);ctx.fillStyle='#ffb05d';for(let x=0;x<W;x+=28){ctx.beginPath();ctx.arc(x+(frame%28),H-34,8,Math.PI,0);ctx.fill();}}
    else if(stageIndex===3){ctx.fillStyle='rgba(48,184,231,.22)';ctx.fillRect(0,H-48,W,48);ctx.strokeStyle=s.accent;ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=W;x+=8){const y=H-48+Math.sin(x*.035+frame*.06)*7;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
    else {ctx.fillStyle=s.floor;ctx.fillRect(0,H-28,W,28);ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(0,H-28,W,2);}
    if(stageIndex===4){ctx.save();ctx.translate(W-70,110);ctx.strokeStyle='rgba(198,200,255,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,34,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,23,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  function draw() {
    const s=stages[stageIndex];drawBackground(s);
    obstacles.forEach(o=>{
      ctx.save();ctx.shadowBlur=15;ctx.shadowColor=s.glow;ctx.fillStyle=s.accent;
      if(o.type==='spike'){ctx.beginPath();ctx.moveTo(o.x,o.y+o.h);ctx.lineTo(o.x+o.w/2,o.y);ctx.lineTo(o.x+o.w,o.y+o.h);ctx.closePath();ctx.fill();}
      else if(o.type==='meteor'){ctx.beginPath();ctx.arc(o.x+o.w/2,o.y+o.h/2,o.w*.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(20,20,35,.5)';ctx.beginPath();ctx.arc(o.x+o.w*.35,o.y+o.h*.4,6,0,Math.PI*2);ctx.fill();}
      else if(o.type==='bubble'){ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(o.x+o.w/2,o.y+o.h/2,o.w*.65,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=s.accent;ctx.lineWidth=2;ctx.stroke();}
      else {ctx.fillRect(o.x,o.y,o.w,o.h);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(o.x+5,o.y+5,4,o.h-10);}
      ctx.restore();
    });
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/25);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
    if(orb){ctx.save();ctx.translate(orb.x,orb.y);ctx.rotate(orb.rot);ctx.shadowBlur=24;ctx.shadowColor=s.glow;ctx.fillStyle=s.accent;ctx.beginPath();ctx.arc(0,0,orb.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(-4,-5,4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,orb.r-3,0,Math.PI*2);ctx.stroke();ctx.restore();}
    if(state==='playing' && stageIndex===4){ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText(Math.floor(stageClock/170)%2?'GRAVITY ↓':'GRAVITY ↑',W/2,68);}
  }
  function loop(){update();draw();requestAnimationFrame(loop);}
  startBtn.addEventListener('click',start);
  canvas.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='playing')hop();});
  window.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(state==='playing')hop();else start();}});
  reset();loop();
})();
