// ===== ZONA MINIJUEGOS =====
const Games = {
  render(){
    UI.showHud(true);
    const done = State.data.gamesCompleted;
    const list = [
      {id:'hearts', icon:'💗', name:'Atrapa corazones'},
      {id:'runner', icon:'🏃', name:'Esquiva la distancia'},
      {id:'puzzle', icon:'🧩', name:'Ordena la frase'}
    ];
    UI.render(`
      <div class="screen">
        <div class="zone-header">
          <button class="zone-back" id="back">←</button>
          <h2 class="zone-title">Minijuegos 🎮</h2>
        </div>
        ${UI.progressBarHTML(done.length/CONFIG.games.length, `${done.length}/${CONFIG.games.length} completados`)}
        <div class="hub-grid">
          ${list.map(g=>`
            <div class="hub-zone" data-g="${g.id}">
              ${done.includes(g.id)?'<div class="hub-zone-badge">✓</div>':''}
              <div class="hub-zone-icon">${g.icon}</div>
              <div class="hub-zone-name">${g.name}</div>
            </div>`).join('')}
        </div>
      </div>
    `);
    document.getElementById('back').onclick=()=>{Sound.click();Router.go('hub');};
    document.querySelectorAll('[data-g]').forEach(c=>{
      c.addEventListener('click',()=>{Sound.click(); this.start(c.dataset.g);});
    });
  },

  start(id){
    if(id==='hearts') this.heartsGame();
    if(id==='runner') this.runnerGame();
    if(id==='puzzle') this.puzzleGame();
  },

  finishGame(id, msg){
    State.completeGame(id);
    State.addLove(25);
    UI.toast(msg);
  },

  backBtn(){
    return `<button class="btn btn-ghost btn-sm" id="gameBack" style="margin-top:14px;">← Volver a minijuegos</button>`;
  },
  bindBack(){
    document.getElementById('gameBack').onclick=()=>{Sound.click();this.render();};
  },

  // ---------- JUEGO 1: ATRAPA CORAZONES ----------
  heartsGame(){
    UI.render(`
      <div class="screen">
        <h2 class="zone-title" style="margin-bottom:12px;">Atrapa los corazones 💗</h2>
        <div class="game-canvas-wrap">
          <div class="game-score" id="hScore">0 / 15</div>
          <canvas id="heartsCanvas" width="480" height="600"></canvas>
        </div>
        ${this.backBtn()}
      </div>
    `);
    this.bindBack();

    const canvas = document.getElementById('heartsCanvas');
    const ctx = canvas.getContext('2d');
    let W=canvas.width,H=canvas.height;
    const resize=()=>{ const r=canvas.getBoundingClientRect(); canvas.width=r.width; canvas.height=r.height; W=canvas.width; H=canvas.height; };
    resize(); window.addEventListener('resize',resize);

    let score=0, target=15, speed=1.4, running=true, hearts=[], basketX=W/2;
    const basketW=70, basketH=22;

    function spawnHeart(){
      hearts.push({x:Math.random()*(W-30)+15, y:-20, r:14, v: speed + Math.random()*0.6});
    }
    let spawnTimer=0;

    function pointerMove(x){
      const rect = canvas.getBoundingClientRect();
      basketX = Math.min(Math.max(x-rect.left, basketW/2), W-basketW/2);
    }
    canvas.addEventListener('touchmove', e=>{ pointerMove(e.touches[0].clientX); e.preventDefault(); }, {passive:false});
    canvas.addEventListener('mousemove', e=>pointerMove(e.clientX));

    function drawHeart(x,y,r,color){
      ctx.save(); ctx.translate(x,y); ctx.fillStyle=color;
      ctx.beginPath();
      ctx.moveTo(0,r*0.3);
      ctx.bezierCurveTo(0,-r*0.4,-r,-r*0.4,-r,r*0.1);
      ctx.bezierCurveTo(-r,r*0.6,0,r*0.9,0,r*1.3);
      ctx.bezierCurveTo(0,r*0.9,r,r*0.6,r,r*0.1);
      ctx.bezierCurveTo(r,-r*0.4,0,-r*0.4,0,r*0.3);
      ctx.fill(); ctx.restore();
    }

    function loop(){
      if(!running) return;
      ctx.clearRect(0,0,W,H);
      // fondo sutil
      ctx.fillStyle='rgba(255,255,255,.03)';
      for(let i=0;i<6;i++) ctx.fillRect((i*W/6),0,1,H);

      spawnTimer++;
      if(spawnTimer> Math.max(18, 40-score)){ spawnHeart(); spawnTimer=0; }

      hearts.forEach(h=>h.y+=h.v);
      // canasta
      ctx.fillStyle='#E8B86D';
      ctx.beginPath();
      ctx.roundRect(basketX-basketW/2, H-40, basketW, basketH, 10);
      ctx.fill();

      for(let i=hearts.length-1;i>=0;i--){
        const h=hearts[i];
        drawHeart(h.x,h.y,h.r,'#F4A8B8');
        if(h.y > H-44 && h.y < H-10 && Math.abs(h.x-basketX)<basketW/2){
          hearts.splice(i,1); score++; speed+=0.02;
          document.getElementById('hScore').textContent = `${score} / ${target}`;
          UI.spawnHeartParticles(1);
          if(score>=target){ endGame(true); return; }
          continue;
        }
        if(h.y>H+20) hearts.splice(i,1);
      }
      requestAnimationFrame(loop);
    }
    function endGame(win){
      running=false;
      const wrap = canvas.parentElement;
      const ov = document.createElement('div');
      ov.className='game-overlay';
      ov.innerHTML = `<h3>¡Atrapaste ${score} corazones! 💗</h3><button class="btn" id="hContinue">Continuar</button>`;
      wrap.appendChild(ov);
      document.getElementById('hContinue').onclick=()=>{
        Games.finishGame('hearts','Cada corazón atrapado es un poquito más de cariño guardado.');
        Games.render();
      };
    }
    requestAnimationFrame(loop);
  },

  // ---------- JUEGO 2: RUNNER ----------
  runnerGame(){
    UI.render(`
      <div class="screen">
        <h2 class="zone-title" style="margin-bottom:12px;">Esquiva la distancia 🏃</h2>
        <p style="font-size:13px;opacity:.75;margin-bottom:10px;">Toca la pantalla para saltar. Tienes 3 vidas, ¡tómalo con calma!</p>
        <div class="game-canvas-wrap">
          <div class="game-score" id="rScore">0 m</div>
          <div class="lives-display" id="rLives">❤️❤️❤️</div>
          <canvas id="runnerCanvas" width="480" height="280"></canvas>
        </div>
        ${this.backBtn()}
      </div>
    `);
    this.bindBack();

    const canvas = document.getElementById('runnerCanvas');
    const ctx = canvas.getContext('2d');
    const resize=()=>{ const r=canvas.getBoundingClientRect(); canvas.width=r.width; canvas.height=160; };
    resize(); window.addEventListener('resize',resize);

    let player = {x:40,y:0,vy:0,size:26,onGround:true};
    let obstacles=[], frame=0, speed=2.6, distance=0, targetDist=180, running=true;
    let lives=3, invuln=0;
    const labels=['tristeza','distancia','duda'];

    function jump(){
      if(player.onGround){ player.vy=-10.5; player.onGround=false; }
    }
    canvas.addEventListener('touchstart', e=>{ jump(); e.preventDefault(); }, {passive:false});
    canvas.addEventListener('mousedown', jump);
    window.addEventListener('keydown', e=>{ if(e.code==='Space'||e.code==='ArrowUp') jump(); });

    function spawnObstacle(){
      obstacles.push({x:canvas.width+10, w:22, h:24, label:labels[Math.floor(Math.random()*labels.length)]});
    }

    function loop(){
      if(!running) return;
      const W=canvas.width, H=canvas.height;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle='rgba(255,255,255,.08)';
      ctx.fillRect(0,groundY(H)+player.size,W,2);

      frame++;
      // intervalo de aparicion mas largo = mas facil
      if(frame > 0 && frame % Math.max(75, 110-Math.floor(distance/8)) === 0) spawnObstacle();

      player.vy += 0.5;
      player.y += player.vy;
      if(player.y>=0){ player.y=0; player.vy=0; player.onGround=true; }

      const px=player.x, py=groundY(H)+player.y;
      if(invuln>0){ invuln--; }
      ctx.globalAlpha = invuln>0 && invuln%6<3 ? 0.4 : 1;
      ctx.fillStyle='#E8B86D';
      ctx.beginPath(); ctx.arc(px,py,player.size/2,0,7); ctx.fill();
      ctx.globalAlpha = 1;

      distance += speed*0.05;
      document.getElementById('rScore').textContent = Math.floor(distance)+' m';
      speed += 0.0007; // aumento de velocidad mas suave

      for(let i=obstacles.length-1;i>=0;i--){
        const o=obstacles[i];
        o.x -= speed;
        const oy = groundY(H)-o.h+player.size/2;
        ctx.fillStyle='#2D1B4E';
        ctx.fillRect(o.x, oy, o.w, o.h);
        ctx.fillStyle='#fff';
        ctx.font='10px Quicksand';
        ctx.textAlign='center';
        ctx.fillText(o.label, o.x+o.w/2, oy-4);

        // colision con margen generoso (mas facil)
        const hit = px+player.size/2-12 > o.x && px-player.size/2+12 < o.x+o.w && py+player.size/2-10 > oy;
        if(hit && invuln<=0){
          lives--;
          document.getElementById('rLives').textContent = '❤️'.repeat(Math.max(lives,0)) + '🖤'.repeat(3-Math.max(lives,0));
          invuln = 60;
          obstacles.splice(i,1);
          if(lives<=0){ endGame(false); return; }
          continue;
        }
        if(o.x< -40) obstacles.splice(i,1);
      }

      if(distance>=targetDist){ endGame(true); return; }
      requestAnimationFrame(loop);
    }
    function groundY(H){ return H-30; }

    function endGame(win){
      running=false;
      const wrap=canvas.parentElement;
      const ov=document.createElement('div');
      ov.className='game-overlay';
      ov.innerHTML = win
        ? `<h3>¡Superaste la distancia! 🏃‍♂️💨</h3><button class="btn" id="rContinue">Continuar</button>`
        : `<h3>Se acabaron las vidas... ¡pero el amor no se rinde! Inténtalo de nuevo 💪</h3><button class="btn" id="rRetry">Reintentar</button>`;
      wrap.appendChild(ov);
      if(win){
        document.getElementById('rContinue').onclick=()=>{
          Games.finishGame('runner','Lo importante es que nunca dejamos que la distancia nos detuviera.');
          Games.render();
        };
      }else{
        document.getElementById('rRetry').onclick=()=>Games.runnerGame();
      }
    }
    requestAnimationFrame(loop);
  },

  // ---------- JUEGO 3: PUZZLE DE FRASE ----------
  puzzleGame(){
    const correctOrder = CONFIG.puzzlePhrase;
    let shuffled = [...correctOrder].sort(()=>Math.random()-.5);
    let placed = [];

    const renderState = ()=>{
      UI.render(`
        <div class="screen">
          <h2 class="zone-title" style="margin-bottom:10px;">Ordena la frase 🧩</h2>
          <p style="font-size:13px;opacity:.75;margin-bottom:16px;">Toca las palabras en el orden correcto</p>
          <div class="puzzle-slots" id="slots">
            ${placed.map(w=>`<span class="puzzle-slot-chip">${w}</span>`).join('')}
          </div>
          <p style="height:14px;"></p>
          <div class="puzzle-bank" id="bank">
            ${shuffled.map((w,i)=>`<span class="puzzle-chip" data-i="${i}">${w}</span>`).join('')}
          </div>
          <button class="btn btn-ghost btn-sm" id="puzzleReset" style="margin-top:10px;">Reiniciar</button>
          ${Games.backBtn()}
        </div>
      `);
      Games.bindBack();
      document.getElementById('puzzleReset').onclick=()=>{
        shuffled=[...correctOrder].sort(()=>Math.random()-.5); placed=[]; renderState();
      };
      document.querySelectorAll('.puzzle-chip').forEach(chip=>{
        chip.addEventListener('click', ()=>{
          const i = +chip.dataset.i;
          placed.push(shuffled[i]);
          shuffled.splice(i,1);
          if(placed.length===correctOrder.length){
            checkAnswer();
          } else {
            renderState();
          }
        });
      });
    };

    function checkAnswer(){
      const win = placed.every((w,i)=>w===correctOrder[i]);
      UI.render(`
        <div class="screen">
          <h2 class="zone-title" style="margin-bottom:14px;">${win?'¡Frase completa! 💞':'Casi... inténtalo de nuevo'}</h2>
          <div class="puzzle-slots">${placed.map(w=>`<span class="puzzle-slot-chip">${w}</span>`).join('')}</div>
          <button class="btn" id="puzzleNext" style="margin-top:20px;">${win?'Continuar':'Reintentar'}</button>
        </div>
      `);
      document.getElementById('puzzleNext').onclick=()=>{
        if(win){
          Games.finishGame('puzzle','Contigo el tiempo no se mide, se disfruta.');
          Games.render();
        }else{
          shuffled=[...correctOrder].sort(()=>Math.random()-.5); placed=[]; renderState();
        }
      };
    }

    renderState();
  }
};
