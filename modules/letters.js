// ===== ZONA CARTAS =====
const Letters = {
  render(){
    UI.showHud(true);
    UI.render(`
      <div class="screen">
        <div class="zone-header">
          <button class="zone-back" id="back">←</button>
          <h2 class="zone-title">Cartas para ti 💌</h2>
        </div>
        <div class="letters-list">
          ${CONFIG.letters.map(l=>`
            <div class="letter-card" data-id="${l.id}">
              <div class="letter-row">
                <!-- CAMBIAR POR FOTO REAL -->
                ${l.img ? `<img class="letter-thumb" src="${l.img}" alt="">` : `<div class="letter-thumb letter-thumb-placeholder">💌</div>`}
                <div class="letter-content">
                  <h3>${l.title} ${State.data.lettersRead.includes(l.id)?'· leída ✓':''}</h3>
                  <p class="letter-preview" style="font-family:var(--f-body);font-size:14px;opacity:.8;">${State.data.lettersRead.includes(l.id)?l.text:'Toca para abrir...'}</p>
                </div>
              </div>
            </div>`).join('')}
        </div>
      </div>
    `);
    document.getElementById('back').onclick=()=>{Sound.click();Router.go('hub');};
    document.querySelectorAll('.letter-card').forEach(c=>{
      c.addEventListener('click', ()=>{
        const id=c.dataset.id;
        const letter = CONFIG.letters.find(l=>l.id===id);
        if(!State.data.lettersRead.includes(id)){
          State.readLetter(id);
          State.addLove(5);
          Sound.click();
        }
        c.querySelector('.letter-preview').textContent = letter.text;
        c.querySelector('.letter-preview').style.fontFamily="var(--f-hand)";
        c.querySelector('.letter-preview').style.fontSize="18px";
        c.querySelector('h3').textContent = letter.title+' · leída ✓';
      });
    });
  }
};
