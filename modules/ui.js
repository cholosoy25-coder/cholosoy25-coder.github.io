// ===== UI HELPERS =====
const UI = {
  root: null,

  init(){
    this.root = document.getElementById('app');
    document.getElementById('hudHome').addEventListener('click', ()=>{ Sound.click(); Router.go('hub'); });
    document.getElementById('musicBtn').addEventListener('click', ()=>Sound.toggleMusic());
    document.getElementById('resetBtn').addEventListener('click', ()=>{
      Sound.click();
      if(confirm('¿Reiniciar todo el progreso desde cero?')){
        State.reset();
        Router.go('intro');
      }
    });
    this.updateHud();
  },

  render(html){
    this.root.innerHTML = html;
    window.scrollTo(0,0);
  },

  showHud(show){
    document.getElementById('hudBar').classList.toggle('hidden', !show);
  },

  updateHud(){
    const el = document.getElementById('loveCount');
    if(el) el.textContent = State.data.love;
  },

  progressBarHTML(ratio, caption){
    return `<div class="hub-progress-wrap">
      <div class="progress-track"><div class="progress-fill" style="width:${Math.round(ratio*100)}%"></div></div>
      <div class="progress-caption">${caption}</div>
    </div>`;
  },

  // efecto de corazones flotantes
  spawnHeartParticles(n=1){
    const layer = document.getElementById('particles');
    for(let i=0;i<n;i++){
      const h = document.createElement('div');
      h.className='particle-heart';
      h.textContent = ['💗','💕','✨','💛'][Math.floor(Math.random()*4)];
      h.style.left = (40+Math.random()*20)+'%';
      h.style.bottom = '10%';
      h.style.animationDelay = (Math.random()*.3)+'s';
      layer.appendChild(h);
      setTimeout(()=>h.remove(), 3500);
    }
  },

  confettiBurst(count=60){
    const colors=['#E8B86D','#F4A8B8','#FFF8EF','#D97B95'];
    const layer = document.getElementById('particles');
    for(let i=0;i<count;i++){
      const c = document.createElement('div');
      c.className='confetti';
      c.style.left = Math.random()*100+'%';
      c.style.background = colors[Math.floor(Math.random()*colors.length)];
      c.style.animationDuration = (2+Math.random()*2)+'s';
      c.style.position='fixed';
      layer.appendChild(c);
      setTimeout(()=>c.remove(), 4500);
    }
  },

  // efecto maquina de escribir, devuelve promesa
  typewriter(el, text, speed=35){
    return new Promise(resolve=>{
      el.textContent='';
      let i=0;
      const cursor=document.createElement('span');
      cursor.className='typewriter-cursor';
      const tick=()=>{
        if(i<=text.length){
          el.textContent = text.slice(0,i);
          el.appendChild(cursor);
          i++;
          setTimeout(tick, speed);
        }else{ resolve(); }
      };
      tick();
    });
  },

  toast(text, ms=2600){
    let t = document.querySelector('.memory-toast');
    if(!t){
      t = document.createElement('div');
      t.className='memory-toast';
      document.body.appendChild(t);
    }
    t.textContent = '"'+text+'"';
    requestAnimationFrame(()=>t.classList.add('show'));
    clearTimeout(t._hideT);
    t._hideT = setTimeout(()=>t.classList.remove('show'), ms);
  },

  // modal con foto + texto para recuerdos/cartas importantes
  showMemoryModal(text, img){
    const old = document.querySelector('.modal-overlay');
    if(old) old.remove();
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-card">
        ${img ? `<img class="modal-img" src="${img}" alt="">` : `<div class="modal-img modal-img-placeholder">💗</div>`}
        <p class="modal-text">${text}</p>
        <button class="btn btn-sm" id="modalCloseBtn">Cerrar</button>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(()=>overlay.classList.add('show'));
    const close = ()=>{ overlay.classList.remove('show'); setTimeout(()=>overlay.remove(), 300); };
    overlay.addEventListener('click', e=>{ if(e.target===overlay) close(); });
    document.getElementById('modalCloseBtn').onclick = close;
  }
};

// ===== SONIDO =====
const Sound = {
  music: null, click_: null, heart: null,
  init(){
    this.music = document.getElementById('bgMusic');
    this.click_ = document.getElementById('sfxClick');
    this.heart = document.getElementById('sfxHeart');
    if(this.music){
      this.music.preload = 'auto';
      this.music.src = 'music/AmorGia.mp3';
      this.music.load();
      this.music.volume = .35;
      this.music.muted = false;
      console.log('bgMusic src', this.music.src, 'canPlayType', this.music.canPlayType('audio/mpeg'));
      this.music.addEventListener('error', ()=>{
        console.error('Error al cargar bgMusic:', this.music.error);
      });
      this.music.addEventListener('canplaythrough', ()=>{
        console.log('bgMusic cargada y lista para reproducir');
      });
    }
  },
  toggleMusic(){
    State.data.musicOn = !State.data.musicOn;
    State.save();
    this.applyMusicState();
  },
  applyMusicState(){
    const btn = document.getElementById('musicBtn');
    if(State.data.musicOn){
      if(this.music){
        this.music.currentTime = this.music.currentTime || 0;
        this.music.play().catch((error)=>{
          console.warn('No se pudo reproducir la música:', error);
        });
      }
      if(btn) btn.textContent='🔊';
    }else{
      if(this.music) this.music.pause();
      if(btn) btn.textContent='🔇';
    }
  },
  click(){ try{ this.click_.currentTime=0; this.click_.play().catch(()=>{}); }catch(e){} },
  heartPop(){ try{ this.heart.currentTime=0; this.heart.play().catch(()=>{}); }catch(e){} }
};
