// ===== ZONA FINAL =====
const Ending = {
  render(){
    UI.showHud(false);
    this.cinematic();
  },

  async cinematic(){
    const lines = [
      'Después de todo este camino…',
      'No recuerdo las fechas exactas… pero sí lo que siento…',
      'Y lo que siento… es que quiero seguir esta historia contigo…'
    ];
    UI.render(`<div class="cine"><div class="cine-text" id="cineText"></div></div>`);
    const el = document.getElementById('cineText');
    for(const line of lines){
      el.classList.remove('show');
      await this.wait(300);
      el.textContent = line;
      requestAnimationFrame(()=>el.classList.add('show'));
      await this.wait(2600);
    }
    el.classList.remove('show');
    await this.wait(400);
    document.querySelector('.cine').innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;gap:20px;">
        <div class="cine-text show" style="font-size:20px;">💫</div>
        <button class="btn" id="discoverBtn">Descubrir lo que sigue…</button>
      </div>`;
    document.getElementById('discoverBtn').onclick=()=>{ Sound.click(); this.acta(); };
  },

  wait(ms){ return new Promise(r=>setTimeout(r,ms)); },

  acta(){
    const {me, her} = CONFIG.names;
    UI.render(`
      <div class="screen" style="padding-top:30px;">
        <div class="acta-wrap">
          <div class="acta-seal">— Documento del Corazón —</div>
          <!-- CAMBIAR POR FOTO REAL -->
          <div class="polaroid">
            ${CONFIG.endingImg ? `<img src="${CONFIG.endingImg}" alt="">` : `<span class="cover-placeholder">📷</span>`}
          </div>
          <div class="acta-h">Acta de Matrimonio Civil</div>
          <div class="acta-sub">Ministerio del Amor · Registro Único de Sentimientos</div>
          <div class="acta-body">
            Yo, <b>${me}</b>, quien no recuerda fechas pero sí lo que siente, declaro ante quien quiera escuchar (y ante ti, ${her}, mi amor) que desde aquel día en el gimnasio —entre pesas, espejos y un poco de suerte— algo cambió para siempre.<br><br>
            Declaro también que pienso seguir riendo de mis propios chistes malos solo para verte sonreír, y que entre todas las rutinas posibles, elegir quedarme contigo es la única que de verdad quiero repetir todos los días.
          </div>
          <div class="acta-question">¿Aceptas casarte conmigo?</div>

          <div class="acta-sign-label">Firma aquí:</div>
          <canvas id="signCanvas" class="acta-sign-canvas"></canvas>
          <div style="display:flex;justify-content:center;gap:10px;margin-top:6px;">
            <button class="btn btn-ghost btn-sm" id="clearSign">Borrar</button>
          </div>

          <div class="fingerprint-zone" id="fingerZone">👆</div>
          <div style="text-align:center;">
            <button class="btn btn-ghost btn-sm" id="fingerBtn" style="margin-top:10px;">Colocar huella</button>
          </div>

          <div class="acta-decision" id="decisionZone">
            <button class="btn" id="acceptBtn">Acepto 💍</button>
            <button class="btn btn-ghost btn-sm" id="noBtn">No</button>
          </div>
        </div>
      </div>
    `);

    // canvas firma
    const canvas = document.getElementById('signCanvas');
    const ctx = canvas.getContext('2d');
    const fitCanvas=()=>{
      const r = canvas.getBoundingClientRect();
      canvas.width = r.width; canvas.height = r.height;
    };
    fitCanvas();
    ctx.strokeStyle = '#3A2817'; ctx.lineWidth = 2.4; ctx.lineCap='round';
    let drawing=false, hasSignature=false;

    const pos = (e)=>{
      const r = canvas.getBoundingClientRect();
      const cx = e.touches? e.touches[0].clientX : e.clientX;
      const cy = e.touches? e.touches[0].clientY : e.clientY;
      return {x:cx-r.left, y:cy-r.top};
    };
    const start=(e)=>{ drawing=true; hasSignature=true; const p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y); e.preventDefault(); };
    const move=(e)=>{ if(!drawing) return; const p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke(); e.preventDefault(); };
    const end=()=>{ drawing=false; };
    canvas.addEventListener('mousedown',start); canvas.addEventListener('mousemove',move); window.addEventListener('mouseup',end);
    canvas.addEventListener('touchstart',start,{passive:false}); canvas.addEventListener('touchmove',move,{passive:false}); canvas.addEventListener('touchend',end);

    document.getElementById('clearSign').onclick=()=>{ ctx.clearRect(0,0,canvas.width,canvas.height); hasSignature=false; };

    let fingerprintPlaced=false;
    document.getElementById('fingerBtn').onclick=()=>{
      Sound.click();
      const zone = document.getElementById('fingerZone');
      zone.innerHTML = '<div class="fingerprint-mark"></div>';
      fingerprintPlaced = true;
    };

    document.getElementById('acceptBtn').onclick=()=>{
      if(!hasSignature){ UI.toast('Falta tu firma para que sea oficial 😉'); return; }
      Sound.click();
      State.data.signed = true; State.save();
      this.celebrate();
    };

    // boton "No" que escapa como broma
    const decisionZone = document.getElementById('decisionZone');
    const noBtn = document.getElementById('noBtn');
    const teases = ['¡No tan rápido! 😏','Eso no estaba en las opciones reales 💍','El amor no acepta un "no" 😄','Inténtalo de nuevo... o mejor no 😏'];
    let teaseI = 0;
    const dodge = ()=>{
      const rect = decisionZone.getBoundingClientRect();
      const bw = noBtn.offsetWidth || 60, bh = noBtn.offsetHeight || 40;
      const maxX = Math.max(rect.width - bw, 10);
      const maxY = Math.max(rect.height - bh, 10);
      noBtn.style.position = 'absolute';
      noBtn.style.margin = '0';
      noBtn.style.left = (Math.random()*maxX) + 'px';
      noBtn.style.top = (Math.random()*maxY) + 'px';
      UI.toast(teases[teaseI % teases.length]);
      teaseI++;
    };
    noBtn.addEventListener('mouseenter', dodge);
    noBtn.addEventListener('touchstart', e=>{ e.preventDefault(); dodge(); }, {passive:false});
    noBtn.addEventListener('click', e=>{ e.preventDefault(); dodge(); });
  },

  celebrate(){
    UI.render(`
      <div class="screen" style="position:relative;overflow:hidden;">
        <div style="font-size:60px;">💍✨</div>
        <h2 class="final-msg">Ahora sí… oficialmente<br>esta historia es nuestra 💖</h2>
        <!-- CAMBIAR POR FOTO REAL -->
        <div class="ending-photo-frame">
          ${CONFIG.endingImg ? `<img src="${CONFIG.endingImg}" alt="">` : `<span class="cover-placeholder">📷</span>`}
        </div>
        <p style="opacity:.8;max-width:400px;margin-top:14px;">Gracias por decir que sí, mi amor. Esto recién empieza.</p>
        <div class="acta-stamp show" style="margin-top:24px;">Aprobado por el Ministerio del Amor 💖</div>
        <button class="btn btn-ghost btn-sm" id="replayBtn" style="margin-top:30px;">Volver al mapa</button>
      </div>
    `);
    State.addLove(100);
    Sound.heartPop();
    if(Sound) { Sound.music.volume = .6; }
    UI.confettiBurst(70);
    const heartInterval = setInterval(()=>UI.spawnHeartParticles(2), 250);
    setTimeout(()=>clearInterval(heartInterval), 4000);
    document.getElementById('replayBtn').onclick=()=>{ Sound.click(); Router.go('hub'); };
  }
};
