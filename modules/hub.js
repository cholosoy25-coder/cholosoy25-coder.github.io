// ===== HUB PRINCIPAL =====
const Hub = {
  render(){
    UI.showHud(true);
    const ratio = State.progressRatio();
    const done = State.data.memoriesFound.length + State.data.gamesCompleted.length + State.data.quizAnswered.length;
    const total = CONFIG.memories.length + CONFIG.games.length + CONFIG.quiz.length;
    const finalUnlocked = State.isComplete();

    UI.render(`
      <div class="screen">
        <h2 class="hub-title">Nuestro mundo 🌌</h2>
        <p class="hub-sub">Explora cada zona para reconstruir nuestra historia</p>
        ${UI.progressBarHTML(ratio, `Progreso: ${done}/${total} actividades completadas`)}

        <div class="hub-grid">
          ${this.zoneCard('memories','🌠','Recuerdos', State.data.memoriesFound.length, CONFIG.memories.length)}
          ${this.zoneCard('games','🎮','Minijuegos', State.data.gamesCompleted.length, CONFIG.games.length)}
          ${this.zoneCard('quiz','💭','Preguntas', State.data.quizAnswered.length, CONFIG.quiz.length)}
          ${this.zoneCard('letters','💌','Cartas', State.data.lettersRead.length, CONFIG.letters.length, true)}
          <div class="hub-zone final ${finalUnlocked?'':'locked'}" data-zone="ending">
            ${finalUnlocked?'':'<span class="lock-icon">🔒</span>'}
            <div class="hub-zone-icon">${finalUnlocked?'💍':'🔐'}</div>
            <div class="hub-zone-name">${finalUnlocked?'Algo nos espera...':'Final bloqueado'}</div>
          </div>
        </div>
      </div>
    `);

    this.root().querySelectorAll('.hub-zone').forEach(z=>{
      z.addEventListener('click', ()=>{
        const zone = z.dataset.zone;
        if(zone==='ending' && !finalUnlocked){
          Sound.click();
          UI.toast('Completa todas las zonas para descubrir el final...');
          return;
        }
        Sound.click();
        Router.go(zone);
      });
    });
  },

  zoneCard(zone, icon, name, count, total, optional=false){
    return `<div class="hub-zone" data-zone="${zone}">
      ${count>=total?`<div class="hub-zone-badge">✓</div>`:`<div class="hub-zone-badge">${count}/${total}</div>`}
      <div class="hub-zone-icon">${icon}</div>
      <div class="hub-zone-name">${name}${optional?' ✨':''}</div>
    </div>`;
  },

  root(){ return document.getElementById('app'); }
};
