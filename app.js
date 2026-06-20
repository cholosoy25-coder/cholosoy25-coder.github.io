// ===== ROUTER =====
const Router = {
  routes: {
    intro: ()=>Intro.render(),
    hub: ()=>Hub.render(),
    memories: ()=>Memories.render(),
    games: ()=>Games.render(),
    quiz: ()=>Quiz.render(),
    letters: ()=>Letters.render(),
    ending: ()=>Ending.render()
  },
  go(screen){
    State.data.screen = screen;
    State.save();
    (this.routes[screen]||this.routes.hub)();
  }
};

// ===== PANTALLA INTRO =====
const Intro = {
  async render(){
    UI.showHud(false);
    UI.render(`
      <div class="screen">
        <div class="cover-frame">
          <!-- CAMBIAR POR FOTO REAL -->
          ${CONFIG.coverImg ? `<img src="${CONFIG.coverImg}" alt="Foto de nosotros">` : `<span class="cover-placeholder">📷</span>`}
        </div>
        <h1 class="intro-title">El juego de<br>nuestro Amor</h1>
        <p class="intro-text" id="introText"></p>
        <div class="intro-actions hidden" id="introActions">
          <button class="btn" id="startBtn">Comenzar nuestra historia</button>
          <p class="intro-joke">De: Alexandro Para: Gianelilla (Asi lo digo yo ok >:c)</p>
        </div>
      </div>
    `);
    const text = 'No recuerdo exactamente cuándo empezó todo… pero sí recuerdo que desde que apareciste, todo se siente diferente. Esta es una pequeña historia hecha mapa, juego y carta… para ti, mi amor.... Gianelilla 💗';
    await UI.typewriter(document.getElementById('introText'), text, 28);
    document.getElementById('introActions').classList.remove('hidden');
    document.getElementById('startBtn').onclick = ()=>{
      Sound.click();
      if(!State.data.musicOn){ State.data.musicOn = true; State.save(); Sound.applyMusicState(); }
      Router.go('hub');
    };
  }
};

// ===== BOOT =====
window.addEventListener('DOMContentLoaded', ()=>{
  State.load();
  UI.init();
  Sound.init();
  Sound.applyMusicState();
  const hasProgress = State.data.love>0 || State.data.memoriesFound.length>0;
  let start = State.data.screen;
  if(!hasProgress || !start || start==='ending') start='intro';
  Router.go(start);
});
