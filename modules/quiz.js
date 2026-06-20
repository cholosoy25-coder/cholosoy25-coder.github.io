// ===== ZONA QUIZ =====
const Quiz = {
  current: 0,

  render(){
    UI.showHud(true);
    this.current = State.data.quizAnswered.length;
    if(this.current >= CONFIG.quiz.length){ this.summary(); return; }
    const q = CONFIG.quiz[this.current];
    UI.render(`
      <div class="screen">
        <div class="zone-header">
          <button class="zone-back" id="back">←</button>
          <h2 class="zone-title">Preguntas sobre nosotros 💭</h2>
        </div>
        ${UI.progressBarHTML(this.current/CONFIG.quiz.length, `Pregunta ${this.current+1}/${CONFIG.quiz.length}`)}
        <div class="quiz-card">
          <div class="quiz-q">${q.q}</div>
          ${q.opts.map((o,i)=>`<button class="quiz-opt" data-i="${i}">${o}</button>`).join('')}
        </div>
      </div>
    `);
    document.getElementById('back').onclick=()=>{Sound.click();Router.go('hub');};
    document.querySelectorAll('.quiz-opt').forEach(btn=>{
      btn.addEventListener('click', ()=>this.answer(+btn.dataset.i, q));
    });
  },

  answer(i, q){
    const correct = i===q.correct;
    document.querySelectorAll('.quiz-opt').forEach((b,idx)=>{
      b.disabled = true;
      if(idx===q.correct) b.classList.add('correct');
      if(idx===i && !correct) b.classList.add('wrong');
    });
    State.answerQuiz(this.current, correct);
    if(correct){ State.addLove(15); Sound.heartPop(); }
    setTimeout(()=>this.render(), 900);
  },

  summary(){
    UI.render(`
      <div class="screen">
        <h2 class="zone-title" style="margin-bottom:10px;">¡Completaste el quiz! 💭</h2>
        <p style="opacity:.8;margin-bottom:20px;">Respondiste bien ${State.data.quizCorrect}/${CONFIG.quiz.length}. Nos conocemos cada día un poco más.</p>
        <button class="btn" id="backHub">Volver al mapa</button>
      </div>
    `);
    document.getElementById('backHub').onclick=()=>{Sound.click();Router.go('hub');};
  }
};
