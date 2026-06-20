// ===== ZONA RECUERDOS =====
const Memories = {
  render(){
    UI.showHud(true);
    const found = State.data.memoriesFound;
    UI.render(`
      <div class="screen">
        <div class="zone-header">
          <button class="zone-back" id="back">←</button>
          <h2 class="zone-title">Cielo de recuerdos ⭐</h2>
        </div>
        <p style="opacity:.75;font-size:13px;margin-bottom:14px;">Toca cada punto brillante para revivir un momento</p>
        <div class="scene" id="scene">
          <!-- CAMBIAR POR FOTO REAL -->
          <img class="scene-bg" src="${CONFIG.sceneImg}" alt="">
          <div class="scene-veil"></div>
          ${CONFIG.memories.map(m=>`
            <div class="hotspot ${found.includes(m.id)?'found':''}" data-id="${m.id}" style="left:${m.x};top:${m.y}">${found.includes(m.id)?'✓':m.icon}</div>
          `).join('')}
        </div>
        ${UI.progressBarHTML(found.length/CONFIG.memories.length, `${found.length}/${CONFIG.memories.length} recuerdos descubiertos`)}
      </div>
    `);

    document.getElementById('back').onclick = ()=>{ Sound.click(); Router.go('hub'); };

    document.querySelectorAll('.hotspot').forEach(h=>{
      h.addEventListener('click', ()=>this.reveal(h.dataset.id, h));
    });
  },

  reveal(id, el){
    const mem = CONFIG.memories.find(m=>m.id===id);
    if(!mem) return;
    if(!State.data.memoriesFound.includes(id)){
      State.unlockMemory(id);
      State.addLove(10);
      Sound.heartPop();
      el.classList.add('found');
      el.textContent='✓';
    }
    UI.showMemoryModal(mem.text, mem.img);
  }
};
