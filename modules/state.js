// ===== ESTADO GLOBAL =====
const STORAGE_KEY = 'amorGameState_v1';

// Pon esto en false cuando le entregues el juego a tu enamorada,
// asi su progreso se guarda y no se borra si cierra la pagina.
// Mientras lo estes probando tu, dejalo en true para empezar siempre en 0.
const RESET_ON_LOAD = true;

const DEFAULT_STATE = {
  love: 0,
  screen: 'intro',
  memoriesFound: [],      // ids de recuerdos descubiertos
  gamesCompleted: [],     // ids: 'hearts','runner','puzzle'
  quizAnswered: [],       // indices respondidos
  quizCorrect: 0,
  lettersRead: [],
  musicOn: false,
  endingUnlocked: false,
  signed: false
};

const State = {
  data: null,

  load(){
    if(RESET_ON_LOAD){
      try{ localStorage.removeItem(STORAGE_KEY); }catch(e){}
      this.data = {...DEFAULT_STATE};
      return this.data;
    }
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      this.data = raw ? {...DEFAULT_STATE, ...JSON.parse(raw)} : {...DEFAULT_STATE};
    }catch(e){ this.data = {...DEFAULT_STATE}; }
    return this.data;
  },
  reset(){
    try{ localStorage.removeItem(STORAGE_KEY); }catch(e){}
    this.data = {...DEFAULT_STATE};
  },
  save(){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); }catch(e){}
  },
  addLove(n){
    this.data.love += n;
    this.save();
    UI.updateHud();
    UI.spawnHeartParticles(2);
  },
  unlockMemory(id){
    if(!this.data.memoriesFound.includes(id)){
      this.data.memoriesFound.push(id);
      this.save();
    }
  },
  completeGame(id){
    if(!this.data.gamesCompleted.includes(id)){
      this.data.gamesCompleted.push(id);
      this.save();
    }
  },
  answerQuiz(idx, correct){
    if(!this.data.quizAnswered.includes(idx)){
      this.data.quizAnswered.push(idx);
      if(correct) this.data.quizCorrect++;
      this.save();
    }
  },
  readLetter(id){
    if(!this.data.lettersRead.includes(id)){
      this.data.lettersRead.push(id);
      this.save();
    }
  },
  // progreso total requerido para desbloquear el final
  progressRatio(){
    const total = CONFIG.memories.length + CONFIG.games.length + CONFIG.quiz.length;
    const done = this.data.memoriesFound.length + this.data.gamesCompleted.length + this.data.quizAnswered.length;
    return Math.min(done/total, 1);
  },
  isComplete(){
    return this.data.memoriesFound.length >= CONFIG.memories.length &&
           this.data.gamesCompleted.length >= CONFIG.games.length &&
           this.data.quizAnswered.length >= CONFIG.quiz.length;
  }
};

// ===== CONTENIDO EDITABLE (reemplazar libremente) =====
const CONFIG = {
  names: { me:'Alexandro', her:'Gianella' },

  memories: [
    // CAMBIAR "img" POR FOTOS REALES (deja null si no quieres foto en ese recuerdo)
    {id:'m1', x:'18%', y:'22%', icon:'⭐', text:'Me encanta cómo me haces reír mi amor.', img:null},
    {id:'m2', x:'70%', y:'18%', icon:'⭐', text:'Siento que pensamos igual. O los dos estamos mal de la cabeza', img:null},
    {id:'m3', x:'30%', y:'58%', icon:'📖', text:'Contigo todo es más fácil. Almenos para mi JAJAAJAJAA', img:null},
    {id:'m4', x:'75%', y:'65%', icon:'💪', text:'Nunca olvido que nos conocimos en el gimnasio... ese día mi rutina de pesas terminó siendo la mejor decisión de mi vida.', img:null},
    {id:'m5', x:'50%', y:'82%', icon:'⭐', text:'Cada día contigo se siente como un capítulo nuevo que quiero seguir leyendo.', img:null}
  ],
  // imagen de fondo de la escena - CAMBIAR POR FOTO REAL
  sceneImg: 'img/FONDOQ.png',
  // foto de portada (pantalla de inicio) - CAMBIAR POR FOTO REAL, o deja null para el diseño sin foto
  coverImg: 'img/GIayYO.png',
  // foto para la pantalla de celebracion final - CAMBIAR POR FOTO REAL
  endingImg: 'img/casaop.png',

  games: ['hearts','runner','puzzle'],

  puzzlePhrase: ['Contigo','el tiempo','no se mide,','se disfruta.'],

  quiz: [
    {q:'¿Dónde nos conocimos?', opts:['En el gimnasio','En la universidad','En una fiesta'], correct:0},
    {q:'¿Qué es lo que más me gusta de ti?', opts:['Tu sonrisa','Tu paciencia conmigo','Todo lo anterior'], correct:2},
    {q:'¿Qué tan bueno soy recordando fechas?', opts:['Excelente','Pésimo, pero lo intento','Regular'], correct:1},
    {q:'¿Qué siento cuando estoy contigo?', opts:['Que todo es más fácil','Nervios','Aburrimiento'], correct:0},
    {q:'¿Qué quiero seguir escribiendo contigo?', opts:['Una lista de tareas','Esta historia','Nada'], correct:1}
  ],

  letters: [
    // CAMBIAR "img" POR FOTOS REALES (deja null si no quieres foto en esa carta)
    {id:'l1', title:'Carta 1 · Para los días difíciles', text:'Si algún día sientes que el mundo pesa demasiado, recuerda que tienes a alguien que eligió quedarse, sin condiciones.', img:null},
    {id:'l2', title:'Carta 2 · Sobre nosotros', text:'No recuerdo exactamente cuándo empezó todo... pero sí recuerdo que desde que apareciste, todo se siente diferente.', img:null},
    {id:'l3', title:'Carta 3 · Una promesa pequeña', text:'Prometo seguir siendo malo con las fechas, pero bueno recordando cómo me haces sentir.', img:null}
  ]
};
