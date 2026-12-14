'use strict';
/* =====================================================================
   ADIVINA EL ANIMAL POR SU SONIDO
   Todo corre en el navegador: Web Audio (sonidos), speechSynthesis (voz)
   y localStorage (progreso). No necesita base de datos.
   ===================================================================== */

/* ---------- 1. SONIDOS DE ARCHIVO (OPCIONAL) ----------
   Para usar un .mp3 propio, coloca el archivo en sounds/ dentro de tu
   carpeta pública y escribe aquí su ruta. Si falla o no existe, se usa
   el sonido sintetizado.                                             */
const SOUND_FILES = {
  perro:       'sounds/perro.mp3',
  vaca:        'sounds/vaca.mp3',
  cerdo:       'sounds/cerdo.mp3',
  oveja:       'sounds/oveja.mp3',
  gato:        'sounds/gato.mp3',
  gallo:       'sounds/gallo.mp3',
  leon:        'sounds/leon.mp3',
  elefante:    'sounds/elefante.mp3',
  mono:        'sounds/mono.mp3',
  lobo:        'sounds/lobo.mp3',
  rana:        'sounds/rana.mp3',
  buho:        'sounds/buho.mp3',
  ballena:     'sounds/ballena.mp3',
  delfin:      'sounds/delfin.mp3',
  foca:        'sounds/foca.mp3',
  pinguino:    'sounds/pinguino.mp3',
  nutria:      'sounds/nutria.mp3',
  gaviota:     'sounds/gaviota.mp3',
  tigre:       'sounds/tigre.mp3',
  gorila:      'sounds/gorila.mp3',
  orangutan:   'sounds/orangutan.mp3',
  rinoceronte: 'sounds/rinoceronte.mp3',
  jaguar:      'sounds/jaguar.mp3',
  panda:       'sounds/panda.mp3'
};

/* ---------- 2. DATOS DE ANIMALES ----------
   snd = lista de "notas" sintetizadas:
   t=tipo de onda | f=[frecuencia inicial, final] | s=inicio (seg) | d=duración
   v=volumen | lp=filtro pasa-bajos | vib=[velocidad Hz, profundidad]      */
const ANIMALS = {
  perro:   { emoji:'🐶', name:'Perro',    say:'¡Guau, guau!',
    fact:'Los perros pueden oír sonidos que las personas no escuchamos.',
    snd:[{t:'sawtooth',f:[420,200],s:0,d:.16,v:.4,lp:1800},{t:'sawtooth',f:[440,190],s:.28,d:.18,v:.4,lp:1800},{t:'noise',s:0,d:.12,v:.15,lp:2500},{t:'noise',s:.28,d:.12,v:.15,lp:2500}]},
  gato:    { emoji:'🐱', name:'Gato',     say:'¡Miauuu!',
    fact:'Los gatos pasan durmiendo más de la mitad del día.',
    snd:[{t:'sawtooth',f:[500,950],s:0,d:.3,v:.25,lp:2600,vib:[6,15]},{t:'sawtooth',f:[950,480],s:.3,d:.45,v:.25,lp:2200,vib:[6,15]}]},
  vaca:    { emoji:'🐮', name:'Vaca',     say:'¡Muuuuu!',
    fact:'Una vaca puede tomar más de 100 litros de agua al día.',
    snd:[{t:'sawtooth',f:[140,120],s:0,d:1.3,v:.45,lp:650,vib:[5,6]},{t:'sine',f:[70,60],s:0,d:1.3,v:.35}]},
  gallo:   { emoji:'🐔', name:'Gallo',    say:'¡Kikirikí!',
    fact:'¡El gallo canta al amanecer para avisar que sale el sol!',
    snd:[{t:'sawtooth',f:[600,800],s:0,d:.16,v:.28,lp:3000},{t:'sawtooth',f:[800,1000],s:.2,d:.14,v:.28,lp:3000},{t:'sawtooth',f:[1000,800],s:.38,d:.12,v:.28,lp:3000},{t:'sawtooth',f:[850,1100],s:.55,d:.7,v:.28,lp:3000,vib:[9,25]}]},
  cerdo:   { emoji:'🐷', name:'Cerdo',    say:'¡Oinc, oinc!',
    fact:'Los cerdos son muy inteligentes y les encanta revolcarse en el lodo para refrescarse.',
    snd:[{t:'sawtooth',f:[220,130],s:0,d:.22,v:.4,lp:900,vib:[40,25]},{t:'sawtooth',f:[210,120],s:.32,d:.24,v:.4,lp:900,vib:[40,25]},{t:'noise',s:0,d:.2,v:.12,lp:700}]},
  oveja:   { emoji:'🐑', name:'Oveja',    say:'¡Beee, beee!',
    fact:'La lana de una oveja se usa para hacer suéteres calientitos.',
    snd:[{t:'sawtooth',f:[380,340],s:0,d:.9,v:.3,lp:1400,vib:[28,45]}]},
  leon:    { emoji:'🦁', name:'León',     say:'¡Roaaar!',
    fact:'El rugido de un león se puede escuchar a 8 kilómetros de distancia.',
    snd:[{t:'sawtooth',f:[110,60],s:0,d:1.6,v:.5,lp:700,vib:[22,18]},{t:'noise',s:0,d:1.6,v:.3,lp:500}]},
  elefante:{ emoji:'🐘', name:'Elefante', say:'¡Prrruuuu!',
    fact:'Los elefantes usan su trompa como manguera, como mano y hasta como trompeta.',
    snd:[{t:'sawtooth',f:[300,750],s:0,d:.25,v:.35,lp:2200,vib:[14,25]},{t:'sawtooth',f:[750,520],s:.25,d:.9,v:.35,lp:2200,vib:[14,25]}]},
  mono:    { emoji:'🐵', name:'Mono',     say:'¡Uh uh, ah ah!',
    fact:'Los monos se comunican con gestos, gritos y ¡hasta con caras graciosas!',
    snd:[{t:'triangle',f:[500,800],s:0,d:.12,v:.4},{t:'triangle',f:[500,800],s:.2,d:.12,v:.4},{t:'triangle',f:[800,550],s:.42,d:.15,v:.4},{t:'triangle',f:[800,550],s:.62,d:.15,v:.4},{t:'triangle',f:[500,850],s:.9,d:.12,v:.4},{t:'triangle',f:[500,850],s:1.1,d:.12,v:.4}]},
  lobo:    { emoji:'🐺', name:'Lobo',     say:'¡Auuuuu!',
    fact:'Los lobos aúllan para comunicarse con su manada, incluso a kilómetros de distancia.',
    snd:[{t:'sine',f:[350,800],s:0,d:1.0,v:.45,vib:[5,10]},{t:'sine',f:[800,500],s:1.0,d:1.2,v:.45,vib:[6,14]}]},
  rana:    { emoji:'🐸', name:'Rana',     say:'¡Crooac, crooac!',
    fact:'Las ranas pueden saltar hasta veinte veces el largo de su cuerpo.',
    snd:[{t:'square',f:[220,420],s:0,d:.1,v:.25,lp:1100,vib:[40,40]},{t:'square',f:[220,420],s:.18,d:.1,v:.25,lp:1100,vib:[40,40]},{t:'square',f:[200,380],s:.5,d:.12,v:.25,lp:1100,vib:[40,40]},{t:'square',f:[200,380],s:.7,d:.12,v:.25,lp:1100,vib:[40,40]}]},
  buho:    { emoji:'🦉', name:'Búho',     say:'¡Uuu, uuu!',
    fact:'Los búhos pueden girar la cabeza casi por completo para ver hacia atrás.',
    snd:[{t:'sine',f:[380,320],s:0,d:.4,v:.5,lp:700},{t:'sine',f:[380,320],s:.6,d:.4,v:.5,lp:700},{t:'sine',f:[380,300],s:1.2,d:.6,v:.5,lp:700}]},
  /* ---- Animales del mar ---- */
  ballena:  { emoji:'🐋', name:'Ballena',  say:'¡Uuuuuuh!',
    fact:'La ballena azul es el animal más grande que ha existido, y su canto se oye desde muy lejos.',
    snd:[{t:'sine',f:[90,230],s:0,d:1.4,v:.5,vib:[.8,18]},{t:'sine',f:[230,110],s:1.4,d:1.6,v:.5,vib:[.8,22]},{t:'sine',f:[180,460],s:.3,d:1.2,v:.12}]},
  delfin:   { emoji:'🐬', name:'Delfín',   say:'¡Iii, ii, ii!',
    fact:'Los delfines se llaman entre ellos con silbidos propios, como si cada uno tuviera su nombre.',
    snd:[{t:'sine',f:[1800,3200],s:0,d:.25,v:.2},{t:'sine',f:[3200,1500],s:.3,d:.3,v:.2},{t:'sine',f:[2000,3500],s:.75,d:.22,v:.2},{t:'square',f:[4200,4200],s:1.1,d:.04,v:.08,lp:6000},{t:'square',f:[4200,4200],s:1.2,d:.04,v:.08,lp:6000},{t:'square',f:[4200,4200],s:1.3,d:.04,v:.08,lp:6000}]},
  foca:     { emoji:'🦭', name:'Foca',     say:'¡Ouf, ouf!',
    fact:'Las focas pueden aguantar la respiración mucho tiempo mientras nadan bajo el agua.',
    snd:[{t:'sawtooth',f:[280,170],s:0,d:.3,v:.4,lp:900,vib:[30,22]},{t:'sawtooth',f:[270,160],s:.45,d:.32,v:.4,lp:900,vib:[30,22]},{t:'noise',s:0,d:.25,v:.1,lp:700}]},
  pinguino: { emoji:'🐧', name:'Pingüino', say:'¡Aaah, aaah!',
    fact:'Los pingüinos no vuelan, pero nadan rapidísimo. ¡Los papás reconocen a su cría por la voz!',
    snd:[{t:'sawtooth',f:[420,520],s:0,d:.25,v:.3,lp:2000,vib:[25,30]},{t:'sawtooth',f:[520,320],s:.28,d:.35,v:.3,lp:2000,vib:[25,30]},{t:'sawtooth',f:[420,520],s:.8,d:.25,v:.3,lp:2000,vib:[25,30]},{t:'sawtooth',f:[520,320],s:1.08,d:.35,v:.3,lp:2000,vib:[25,30]}]},
  nutria:   { emoji:'🦦', name:'Nutria',   say:'¡Iik, iik!',
    fact:'Las nutrias marinas duermen tomadas de la mano para que el mar no las separe.',
    snd:[{t:'triangle',f:[1200,1900],s:0,d:.12,v:.35},{t:'triangle',f:[1200,1900],s:.2,d:.12,v:.35},{t:'triangle',f:[1300,2000],s:.4,d:.12,v:.35},{t:'triangle',f:[1900,1100],s:.65,d:.2,v:.35}]},
  gaviota:  { emoji:'🐦', name:'Gaviota',  say:'¡Kiau, kiau!',
    fact:'Las gaviotas pueden beber agua salada porque su cuerpo saca la sal por el pico.',
    snd:[{t:'sawtooth',f:[1100,1700],s:0,d:.25,v:.25,lp:3500,vib:[12,40]},{t:'sawtooth',f:[1700,900],s:.25,d:.35,v:.25,lp:3500,vib:[12,40]},{t:'sawtooth',f:[1100,1700],s:.8,d:.25,v:.25,lp:3500,vib:[12,40]},{t:'sawtooth',f:[1700,900],s:1.05,d:.35,v:.25,lp:3500,vib:[12,40]}]},
  /* ---- Animales en peligro de extinción ---- */
  tigre:    { emoji:'🐯', name:'Tigre',    say:'¡Grrraaar!',
    fact:'Quedan pocos tigres salvajes en el mundo. Cuidar sus selvas ayuda a salvarlos.',
    snd:[{t:'sawtooth',f:[150,85],s:0,d:1.3,v:.5,lp:900,vib:[24,14]},{t:'noise',s:0,d:1.3,v:.25,lp:650}]},
  gorila:   { emoji:'🦍', name:'Gorila',   say:'¡Uh, uh, uh!',
    fact:'Los gorilas viven en familia, y cuando se emocionan se golpean el pecho como si fuera un tambor.',
    snd:[{t:'sine',f:[220,170],s:0,d:.3,v:.45,lp:700},{t:'sine',f:[220,170],s:.4,d:.3,v:.45,lp:700},{t:'sine',f:[220,160],s:.8,d:.35,v:.45,lp:700},{t:'sine',f:[90,50],s:1.4,d:.08,v:.5},{t:'sine',f:[90,50],s:1.52,d:.08,v:.5},{t:'sine',f:[90,50],s:1.64,d:.08,v:.5},{t:'sine',f:[90,50],s:1.76,d:.08,v:.5},{t:'sine',f:[90,50],s:1.88,d:.08,v:.5}]},
  orangutan:{ emoji:'🦧', name:'Orangután',say:'¡Uuuh, aaah!',
    fact:'Los orangutanes construyen un nido nuevo en los árboles cada noche. Sus selvas están desapareciendo.',
    snd:[{t:'sawtooth',f:[150,420],s:0,d:.7,v:.3,lp:1500,vib:[18,25]},{t:'sawtooth',f:[420,180],s:.7,d:.8,v:.3,lp:1500,vib:[18,25]},{t:'sawtooth',f:[160,300],s:1.6,d:.5,v:.3,lp:1200,vib:[22,20]}]},
  rinoceronte:{ emoji:'🦏', name:'Rinoceronte', say:'¡Fuuff, grrr!',
    fact:'El cuerno del rinoceronte es de queratina, igual que nuestras uñas. Hay que protegerlos de los cazadores.',
    snd:[{t:'noise',s:0,d:.35,v:.35,lp:900},{t:'noise',s:.5,d:.3,v:.3,lp:800},{t:'sawtooth',f:[110,70],s:1.0,d:.6,v:.4,lp:600,vib:[26,10]}]},
  jaguar:   { emoji:'🐆', name:'Jaguar',   say:'¡Grrr, rraaa!',
    fact:'El jaguar es el felino más grande de América y en México está en peligro de extinción.',
    snd:[{t:'sawtooth',f:[200,110],s:0,d:.3,v:.4,lp:1000,vib:[32,10]},{t:'sawtooth',f:[200,110],s:.4,d:.3,v:.4,lp:1000,vib:[32,10]},{t:'sawtooth',f:[210,90],s:.8,d:.7,v:.4,lp:1000,vib:[32,12]},{t:'noise',s:.8,d:.5,v:.12,lp:700}]},
  panda:    { emoji:'🐼', name:'Panda',    say:'¡Beee, beee!',
    fact:'Gracias a que lo cuidaron, el panda ya está mejor que antes. ¡Pasa casi todo el día comiendo bambú!',
    snd:[{t:'sawtooth',f:[520,440],s:0,d:.6,v:.3,lp:1800,vib:[28,35]},{t:'sawtooth',f:[500,420],s:.8,d:.6,v:.3,lp:1800,vib:[28,35]}]}
};

// Incluye todos los animales registrados en ANIMALS para Desafío Experto
const ALL = Object.keys(ANIMALS);

const LEVELS = {
  1:{ icon:'🐄', emojis:'🐄🐶', title:'Nivel 1: Granja y Mascotas', desc:'Animales de casa y de la granja',
      pool:['perro','gato','vaca','gallo','cerdo','oveja'] },
  2:{ icon:'🦁', emojis:'🦁🐵', title:'Nivel 2: Selva y Bosque', desc:'Animales salvajes',
      pool:['leon','elefante','mono','lobo','rana','buho'] },
  3:{ icon:'🐬', emojis:'🐬🐋', title:'Nivel 3: Animales del Mar', desc:'Ballenas, delfines y más',
      pool:['ballena','delfin','foca','pinguino','nutria','gaviota'] },
  4:{ icon:'🐼', emojis:'🐼🦏', title:'Nivel 4: En Peligro de Extinción', desc:'Animales que debemos proteger',
      pool:['tigre','gorila','orangutan','rinoceronte','jaguar','panda'] },
  5:{ icon:'🏆', emojis:'🏆', title:'Nivel 5: Desafío Experto', desc:'¡Todos los animales mezclados! Cuida tu racha',
      pool:ALL }
};
const ROUNDS = 6;
const UNLOCK_STARS = 2; // estrellas necesarias en el nivel anterior (pon 0 para abrir todos)

/* ---------- 3. MOTOR DE AUDIO (Web Audio API) ---------- */
let ctx = null;
function ac(){
  if(!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if(ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function noiseBuffer(c){
  const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  return b;
}
/* Reproduce una "nota" sintetizada */
function note(n, base=0){
  const c = ac(), t0 = c.currentTime + base + (n.s||0), v = n.v||.3, end = t0 + n.d;
  const g = c.createGain();
  g.gain.setValueAtTime(.0001, t0);
  g.gain.exponentialRampToValueAtTime(v, t0+.02);
  g.gain.setValueAtTime(v, t0 + Math.max(.03, n.d-.08));
  g.gain.exponentialRampToValueAtTime(.0001, end);
  let src;
  if(n.t === 'noise'){
    src = c.createBufferSource(); src.buffer = noiseBuffer(c); src.loop = true;
  } else {
    src = c.createOscillator(); src.type = n.t || 'sawtooth';
    src.frequency.setValueAtTime(n.f[0], t0);
    src.frequency.exponentialRampToValueAtTime(n.f[1] || n.f[0], end);
    if(n.vib){ // modulación de frecuencia (vibrato)
      const l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = n.vib[0]; lg.gain.value = n.vib[1];
      l.connect(lg); lg.connect(src.frequency); l.start(t0); l.stop(end+.05);
    }
  }
  let out = src;
  if(n.lp){ const f = c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=n.lp; src.connect(f); out=f; }
  out.connect(g); g.connect(c.destination);
  src.start(t0); src.stop(end+.05);
}
const sfx = {
  good(){ [523,659,784,1047].forEach((f,i)=>note({t:'triangle',f:[f,f],s:i*.1,d:.18,v:.35})); },
  bad(){  note({t:'square',f:[220,160],s:0,d:.18,v:.2,lp:900}); note({t:'square',f:[170,110],s:.2,d:.3,v:.2,lp:900}); },
  win(){  [523,659,784,659,784,1047].forEach((f,i)=>note({t:'triangle',f:[f,f],s:i*.12,d:.22,v:.35})); }
};

/* ---------- 4. VOZ (speechSynthesis) ---------- */
function speak(text, opts={}){
  if(!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  const vs = speechSynthesis.getVoices();
  const v = vs.find(x=>x.lang==='es-MX') || vs.find(x=>x.lang==='es-US') || vs.find(x=>x.lang.startsWith('es'));
  if(v) u.voice = v;
  u.lang = v ? v.lang : 'es-MX';
  u.rate = opts.rate || 0.95; u.pitch = opts.pitch || 1.2;
  if(opts.cancel !== false) speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
if('speechSynthesis' in window) speechSynthesis.onvoiceschanged = ()=>{};

/* Sonido del animal: archivo .mp3 (si existe) o síntesis + onomatopeya */
let soundTimer = null;
function playAnimal(key){
  const a = ANIMALS[key];
  clearTimeout(soundTimer);
  if('speechSynthesis' in window) speechSynthesis.cancel();
  if(SOUND_FILES[key]){
    const au = new Audio(SOUND_FILES[key]);
    let fell = false; const fb = ()=>{ if(!fell){ fell = true; synth(key); } };
    au.addEventListener('error', fb);
    au.play().catch(fb);
    return;
  }
  synth(key);
  function synth(k){
    const notes = ANIMALS[k].snd;
    notes.forEach(n=>note(n));
    const total = Math.max(...notes.map(n=>(n.s||0)+n.d));
    // la onomatopeya se dice justo después del efecto de sonido
    soundTimer = setTimeout(()=>speak(a.say,{rate:.9,pitch:1.4}), total*1000+150);
  }
}

/* ---------- 5. PROGRESO (localStorage) ---------- */
const KEY = 'adivinaAnimalProgreso';
function loadProg(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } }
function saveProg(p){ try{ localStorage.setItem(KEY, JSON.stringify(p)); }catch(e){} }

/* ---------- 6. ESTADO Y PANTALLAS ---------- */
const $ = s => document.querySelector(s);
const shuffle = arr => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
let S = null; // estado de la partida

function show(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active', s.id===id));
  window.scrollTo(0,0);
}

/* Estrellas: la misma ⭐ siempre; las que faltan se ven en gris (CSS .off) */
const starsHTML = n => [0,1,2].map(i=>`<span class="star${i<n?'':' off'}">⭐</span>`).join('');

function updateTop(){
  const prog = loadProg(), n = Object.keys(LEVELS).length;
  const tot = Object.keys(LEVELS).reduce((a,k)=>a+(prog[k]||0),0);
  $('#totalPct').textContent = Math.round(tot/(n*3)*100);
}

function renderLevels(){
  const prog = loadProg();
  $('#levelList').innerHTML = '';
  Object.entries(LEVELS).forEach(([n,L])=>{
    const st = prog[n] || 0, open = +n === 1 || (prog[n-1]||0) >= UNLOCK_STARS;
    const pct = Math.round(st/3*100);
    const b = document.createElement('button');
    b.className = 'level lv'+n + (open ? '' : ' locked');
    b.setAttribute('aria-label', `${L.title}. ${open ? st+' de 3 estrellas' : 'Bloqueado'}`);
    b.innerHTML = `<span class="lvtop">${starsHTML(st)}</span>
      ${open ? (st===3 ? '<span class="badge">¡Perfecto!</span>' : st===0 ? '<span class="badge">¡Nuevo!</span>' : '') : ''}
      <span class="lvart">${L.emojis}</span>
      <span class="lvinfo"><b>${L.title}</b><small>${open ? L.desc : '¡Desbloquea jugando!'}</small>
        ${open && st>0 ? `<span class="meter"><span class="bar"><i style="width:${pct}%"></i></span><small>${pct}%</small></span>` : ''}</span>
      ${open ? '' : '<span class="lock">🔒</span>'}`;
    b.onclick = ()=>{
      if(open) return startLevel(+n);
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      speak('Primero gana estrellas en el nivel anterior');
    };
    $('#levelList').appendChild(b);
  });
  updateTop();
  show('levels');
}

function startLevel(n){
  const L = LEVELS[n];
  S = { n, pool:L.pool, queue:shuffle(L.pool).slice(0,ROUNDS), idx:0,
        firstTry:0, streak:0, best:0, stars:0, missed:false, locked:false, cur:null };
  $('#levelIco').textContent = L.icon;
  $('#levelTitle').innerHTML = `<small>Nivel ${n}:</small><b>${L.title.replace(/^Nivel \d+:\s*/,'')}</b>`;
  updateHud();
  show('game');
  nextRound();
  speak('Presiona el botón verde para escuchar el sonido', {pitch:1.2});
}

function updateHud(){
  $('#steps').innerHTML = Array.from({length:ROUNDS},(_,i)=>{
    const c = i < S.idx ? 'done' : i === S.idx ? 'cur' : '';
    return (i ? `<span class="ln${i <= S.idx ? ' done' : ''}"></span>` : '') + `<span class="st ${c}">${i < S.idx ? '⭐' : i+1}</span>`;
  }).join('');
  $('#streak').textContent = S.streak;
  $('#stars').textContent = S.stars;
}

function nextRound(){
  if(S.idx >= ROUNDS) return finish();
  S.cur = S.queue[S.idx]; S.missed = false; S.locked = false;
  const distract = shuffle(S.pool.filter(k=>k!==S.cur)).slice(0,3);
  const opts = shuffle([S.cur, ...distract]);
  const box = $('#cards'); box.innerHTML = '';
  opts.forEach((k,i)=>{
    const a = ANIMALS[k];
    const b = document.createElement('button');
    b.className = 'card c'+i;
    b.innerHTML = `<span class="em">${a.emoji}</span><span class="nm">${a.name}</span>`;
    b.onclick = ()=>choose(k, b);
    box.appendChild(b);
  });
  $('#hint').textContent = `Pregunta ${S.idx+1} de ${ROUNDS}: ¿qué animal hace este sonido?`;
  updateHud();
}

function choose(k, el){
  if(S.locked || el.disabled) return;
  if(k === S.cur){
    S.locked = true;
    el.classList.add('correct');
    sfx.good();
    if(!S.missed){ S.firstTry++; S.stars++; S.streak++; S.best = Math.max(S.best, S.streak); }
    updateHud();
    setTimeout(()=>{ speak('¡Muy bien! Es el ' + ANIMALS[k].name.toLowerCase()); showFact(k); }, 700);
  } else {
    S.missed = true; S.streak = 0; updateHud();
    el.classList.add('wrong'); el.disabled = true;
    sfx.bad();
    setTimeout(()=>speak('¡Casi! Inténtalo otra vez'), 400);
  }
}

function showFact(k){
  const a = ANIMALS[k];
  $('#factEmoji').textContent = a.emoji;
  $('#factTitle').textContent = a.name;
  $('#factSay').textContent = a.say;
  $('#factText').textContent = '💡 ' + a.fact;
  $('#factModal').classList.add('open');
  setTimeout(()=>speak('Dato curioso. ' + a.fact, {cancel:false}), 1800);
}

function finish(){
  const stars = S.firstTry >= 5 ? 3 : S.firstTry >= 3 ? 2 : 1;
  const prog = loadProg();
  if((prog[S.n]||0) < stars){ prog[S.n] = stars; saveProg(prog); }
  $('#resStars').innerHTML = starsHTML(stars);
  $('#resTitle').textContent = stars===3 ? '¡Eres un experto!' : stars===2 ? '¡Muy bien hecho!' : '¡Buen intento!';
  $('#resEmoji').textContent = stars===3 ? '🏆' : stars===2 ? '🎉' : '👏';
  $('#resText').textContent = `Acertaste ${S.firstTry} de ${ROUNDS} a la primera. Mejor racha: ${S.best} 🔥`;
  $('#btnNext').style.display = (S.n < Object.keys(LEVELS).length && (prog[S.n]||0) >= UNLOCK_STARS) ? '' : 'none';
  updateTop();
  show('result');
  sfx.win(); confetti();
  setTimeout(()=>speak(`¡Felicidades! Ganaste ${stars} ${stars===1?'estrella':'estrellas'}`), 900);
}

/* ---------- 7. CONFETI (canvas) ---------- */
function confetti(){
  const cv = $('#confetti'), g = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ff7a59','#ffd23f','#3bb8ff','#34c759','#ff4d6d','#b388ff'];
  const ps = Array.from({length:140},()=>({
    x:Math.random()*cv.width, y:-20-Math.random()*cv.height*.5,
    w:6+Math.random()*8, h:10+Math.random()*10, c:cols[Math.floor(Math.random()*cols.length)],
    vy:2+Math.random()*4, vx:-2+Math.random()*4, r:Math.random()*6, vr:-.2+Math.random()*.4 }));
  const t0 = performance.now();
  (function frame(t){
    g.clearRect(0,0,cv.width,cv.height);
    ps.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.r+=p.vr;
      g.save(); g.translate(p.x,p.y); g.rotate(p.r); g.fillStyle=p.c; g.fillRect(-p.w/2,-p.h/2,p.w,p.h); g.restore(); });
    if(t-t0 < 4000) requestAnimationFrame(frame); else g.clearRect(0,0,cv.width,cv.height);
  })(t0);
}

/* ---------- 8. EVENTOS ---------- */
$('#btnPlay').onclick = ()=>{ ac(); renderLevels(); speak('Elige un nivel'); };
$('#btnListen').onclick = ()=>{
  if(!S) return;
  const b = $('#btnListen'); b.classList.remove('speaking'); void b.offsetWidth; b.classList.add('speaking');
  playAnimal(S.cur);
};
$('#btnContinue').onclick = ()=>{ $('#factModal').classList.remove('open'); speechSynthesis.cancel(); S.idx++; nextRound(); };
$('#btnHome').onclick = ()=>{ speechSynthesis.cancel(); renderLevels(); };
$('#btnRestart').onclick = ()=>startLevel(S.n);
$('#btnAgain').onclick = ()=>startLevel(S.n);
$('#btnNext').onclick = ()=>startLevel(S.n+1);
$('#btnMenu').onclick = renderLevels;
$('#btnReset').onclick = ()=>{ if(confirm('¿Borrar todas tus estrellas y empezar de nuevo?')){ saveProg({}); renderLevels(); } };
updateTop();
