// Progreso a largo plazo: nivel del cubo (sus funciones se abren al subirlo) y nivel de los objetos a la vista.

// ---------- cubo con nivel ----------
{ const cuboAntes = pCubo; pCubo = function () {
  const C = E.cubo, abre = (k) => C.nv >= (NV_CUBO[k] || 1);
  if (!abre(cuboModo)) cuboModo = 'obj';
  const r = cuboAntes();
  // botones de modo: los que aún no se pueden usar salen con candado y el nivel que piden
  const nombres = { Objetos: 'obj', Runas: 'runa', Materiales: 'mat', Mejorar: 'nivel', Romper: 'romper' };
  r[0].querySelectorAll('button').forEach((b) => { const k = nombres[b.textContent]; if (k && !abre(k)) { b.disabled = true; b.classList.add('bloq'); b.textContent = `🔒 ${b.textContent} · nv ${NV_CUBO[k]}`; b.title = `Se abre con el cubo a nivel ${NV_CUBO[k]}`; } });
  const cab = h('div', { class: 'cubo-nv' }, h('b', null, `Cubo · nivel ${C.nv}`), medidor(C.xp / xpCubo(C.nv), '#c8a0ff'), h('small', { class: 'tenue' }, `Sube usándolo: sintetizar, romper, runas, materiales y mejorar. +${Math.round((bonoCubo() - 1) * 100)} % al oro de romper.`));
  return [cab, ...r];
}; }

// ---------- nivel de los objetos ----------
// Cada objeto tiene el nivel de la fase donde cayó (más poder cuanto más alto) y su mejora +1 a +10 del cubo.
{ const titulo = (it) => `${it.nombre}\nNivel de objeto ${it.nivel || 1}${nivelObj(it) > 1 ? ' · mejora +' + (nivelObj(it) - 1) : ''} · ${RAREZAS[it.r].nombre}`;
  const iconoAntes = iconoObjeto; iconoObjeto = function (it) { const n = iconoAntes(it); if (it && n && n.setAttribute) { n.dataset.nvo = it.nivel || 1; } return n; };
  // el número de nivel del objeto se pinta en la esquina de cada casilla
  let pend = false; new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; document.querySelectorAll('#panel [data-nvo]').forEach((ic) => { const c = ic.closest('.obj'); if (!c || c.querySelector('.nvo')) return; const t = document.createElement('small'); const sel = typeof selId !== 'undefined' && E.cr[selId]; t.className = 'nvo' + (sel && +ic.dataset.nvo > sel.nivel ? ' alto' : ''); t.textContent = 'Nv. ' + ic.dataset.nvo; c.append(t); }); }); }).observe(document.getElementById('panel'), { childList: true, subtree: true });
  window.tituloObjeto = titulo;
}

// ---------- dificultades (como en TBH: al terminar los 10 actos se abre la siguiente) ----------
const DIFS = [{ n: 'Normal', col: '#c8c0b0' }, { n: 'Difícil', col: '#7fd4ff' }, { n: 'Infernal', col: '#ff6a4a' }, { n: 'Hardcore', col: '#ff2a5a' }];
const FIN_DIF = ZONAS.length * PLANTAS_POR_ZONA - 1; // última fase del acto 10
E.dif = E.dif || 0; E.difMax = E.difMax || 0; E.profD = E.profD || {};
{ const f = premioFase; premioFase = function (d) { const r = f(d); if (d === FIN_DIF && E.dif === E.difMax && E.difMax < DIFS.length - 1) { E.difMax++; aviso(`¡Dificultad ${DIFS[E.difMax].n} desbloqueada! Cámbiala en el mapa.`, DIFS[E.difMax].col); } return r; }; }
function cambiarDificultad(k) {
  if (k === E.dif || k > E.difMax || S.duelo || S.modoLiga) return;
  E.profD[E.dif] = { prof: E.prof, profMax: E.profMax }; const v = E.profD[k] || { prof: 0, profMax: 0 };
  E.dif = k; E.profMax = v.profMax; aplicarEspecies(); /* antes de crear la fase: si no, se precargaban las especies de la dificultad anterior */ nuevaPlanta(v.prof); aviso(`Dificultad: ${DIFS[k].n}`, DIFS[k].col); sucio = true;
}

// ---------- mazmorras: Fundición de Oro y Santuario de Recursos ----------
// Combates especiales con nivel elegible; 3 entradas al día en cada una. Se desbloquean en la constelación.
const MAZMORRAS = {
  oro: { n: 'Fundición de Oro', desc: 'Mucho oro', col: '#ffd36b' },
  rec: { n: 'Santuario de Recursos', desc: 'Polvo, escamas, núcleos y runas', col: '#c8a0ff' },
  jefe: { n: 'Guarida del Jefe', desc: 'Gasta 1 llave de jefe. Si ganas, capturas al jefe (si ya lo tienes, a veces deja un anillo o un colgante)', col: '#ff7a5a' },
};
// Llaves de jefe (idea de las Piedras del Alma de TBH): los jefes sueltan fragmentos de alma y con 3 + dificultad se fabrica una llave.
const fragLlave = () => 3 + (E.difMax || 0); /* según la dificultad más alta abierta (antes, la puesta en ese momento: se fabricaban en Normal y se gastaban en Hardcore) */
function fabricarLlave() { const M = E.materiales; if ((M.alma || 0) < fragLlave()) return aviso(`Necesitas ${fragLlave()} fragmentos de alma (los sueltan los jefes)`); M.alma -= fragLlave(); M.llave = (M.llave || 0) + 1; aviso('Has fabricado una llave de jefe', '#ff7a5a'); sucio = true; }
{ const f = muereEnemigo; muereEnemigo = function (e) { const r = f(e); if (e && e.c && e.c.jefe && !S.duelo && Math.random() < 0.4) { E.materiales.alma = (E.materiales.alma || 0) + 1; } return r; }; }
const USOS_MAZ = 3;
E.maz2 = E.maz2 || { dia: '', usos: {}, nv: { oro: 1, rec: 1 }, max: { oro: 1, rec: 1 } }; E.maz2.nv.jefe = E.maz2.nv.jefe || 1; E.maz2.max.jefe = E.maz2.max.jefe || 1;
const hoyMaz = () => window.DIA_SIM != null ? 'd' + window.DIA_SIM : diaLocal(); // DIA_SIM: días de juego en las simulaciones
const usosMaz = (k) => { if (E.maz2.dia !== hoyMaz()) { E.maz2.dia = hoyMaz(); E.maz2.usos = {}; } return k === 'jefe' ? 99 : USOS_MAZ - (E.maz2.usos[k] || 0); }; // la Guarida no tiene límite diario: la limita la llave
function entrarMazmorra(k) {
  if (S.duelo || S.modoLiga || S.fase === 'elegir' || S.fase === 'nacer' || usosMaz(k) <= 0) return;
  if (k === 'jefe') { if ((E.materiales.llave || 0) < 1) return aviso('No tienes llaves de jefe'); E.materiales.llave--; E.llaveEnUso = 1; /* si se cierra la app en pleno duelo, se devuelve al volver */ const ln = elige(zonaDe(Math.min(FIN_DIF, Math.max(0, E.prof - 1))).salvajes), nvj = Math.max(5, nivelProf(E.prof) + 3 + 3 * E.maz2.nv.jefe);
    return retar({ maz: k, nivelMaz: E.maz2.nv.jefe, nombre: MAZMORRAS[k].n, elo: 0, jefeLinea: ln, equipo: [{ linea: ln, nivel: nvj, genes: { vida: 25, atq: 12, def: 12, vel: 4 } }] }); }
  const nv = E.maz2.nv[k], lineas = zonaDe(Math.min(FIN_DIF, (nv - 1) * 8)).salvajes, niv = 4 + 4 * nv + 50 * (E.dif || 0);
  const j = { maz: k, nivelMaz: nv, nombre: MAZMORRAS[k].n, elo: 0, equipo: [0, 1, 2].map((i) => ({ linea: lineas[i % lineas.length], nivel: niv, genes: { vida: 4 + nv, atq: 4 + nv, def: 4 + nv, vel: 2 + Math.floor(nv / 2) } })) };
  E.maz2.usos[k] = (E.maz2.usos[k] || 0) + 1; /* la entrada se gasta al entrar (antes al acabar: recargando a media pelea no se gastaba) */
  retar(j);
}
{ const f = finDuelo; finDuelo = function (gano) { E.llaveEnUso = 0;
  const j = S.duelo; if (!j || !j.maz) return f(gano);
  S.duelo = null; const k = j.maz, nv = j.nivelMaz;
  if (gano) {
    if (k === 'jefe') { const ln = j.jefeLinea, tenia = Object.values(E.cr).some((x) => x.linea === ln); if (tenia && Math.random() < 0.5) { const it = forzarRareza(nivelProf(E.prof), Math.min(RAREZAS.length - 1, 2 + Math.floor(nv / 2)), Math.random() < 0.5 ? 'anillo' : 'colgante'); aMochila(it); aviso(`Guarida del Jefe: ${it.nombre}`, RAREZAS[it.r].color); } else { const c = crearCriatura(ln, 5); if (E.equipo.length < huecosEquipo()) E.equipo.push(c.id); else if (E.caja.length < MAX_CAJA) E.caja.push(c.id); else { delete E.cr[c.id]; E.materiales.llave = (E.materiales.llave || 0) + 1; aviso('El jardín está lleno: te devuelvo la llave', '#ff8a7a'); } if (E.cr[c.id]) { aviso(`¡Has capturado a ${nombreDe(c)}!`, ELEMENTOS[elemDe(c)].color); if (E.dex[ln + ':0'] !== 2 && typeof mostrarRegistro === 'function') { S.nace = ln; mostrarRegistro(); } } } }
    else if (k === 'oro') { const o = Math.round(1500 * Math.pow(nv, 1.7) * (1 + (E.dif || 0))); E.oro += o; aviso(`${MAZMORRAS[k].n} nv. ${nv}: +${fmt(o)} oro`, MAZMORRAS[k].col); }
    else { const M = E.materiales; M.polvo = (M.polvo || 0) + 4 + 2 * nv; M.escama = (M.escama || 0) + 1 + Math.floor(nv / 2); M.nucleo = (M.nucleo || 0) + Math.floor(nv / 3); for (let i = 0; i < 1 + Math.floor(nv / 3); i++) darRuna(); aviso(`${MAZMORRAS[k].n} nv. ${nv}: materiales y runas`, MAZMORRAS[k].col); }
    if (nv >= E.maz2.max[k]) E.maz2.max[k] = nv + 1;
  } else aviso(`Has perdido en ${MAZMORRAS[k].n} nv. ${nv}`, '#ff8a7a');
  E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; }); nuevaPlanta(E.prof); sucio = true; // vuelve al camino donde estaba
}; }

// ---------- pestaña Mapa: selector de dificultad y pestaña de mazmorras ----------
let verMaz = false;
{ const mapaAntes = pMapa; pMapa = function () {
  // Las cuatro dificultades siempre a la vista (las bloqueadas dicen qué falta)
  const difs = h('div', { class: 'actos difs' }, DIFS.map((d, k) => k <= E.difMax ? h('button', { class: k === E.dif ? 'activo' : '', style: `color:${d.col}`, onclick: () => { cambiarDificultad(k); pintarPanel(); } }, d.n) : h('button', { class: 'bloq', title: `Completa el acto 10 en ${DIFS[k - 1].n}`, onclick: () => aviso(`${d.n}: se abre al completar el acto 10 en ${DIFS[k - 1].n}`, '#ffd36b') }, '🔒 ' + d.n)));
  const tab = h('div', { class: 'subtabs' }, h('button', { class: !verMaz ? 'activo' : '', onclick: () => { verMaz = false; pintarPanel(); } }, 'Actos'), h('button', { class: (verMaz ? 'activo' : '') + (nivDesb('maz') ? '' : ' bloq'), onclick: () => { verMaz = true; pintarPanel(); } }, nivDesb('maz') ? 'Mazmorras' : '🔒 Mazmorras'));
  if (verMaz && !nivDesb('maz')) return [difs, tab, h('div', { class: 'maz-bloq' }, h('b', null, 'Mazmorras'), h('p', null, 'Se abren al completar el acto 10 en dificultad Normal. Dentro: la Fundición de Oro, el Santuario de Recursos y la Guarida del Jefe.'))];
  const volver = E.profMax >= ZONAS.length * PLANTAS_POR_ZONA && E.prof < E.profMax ? h('button', { class: 'activo', onclick: () => { if (S.duelo || S.modoLiga) return aviso('Termina antes el combate de la Liga o de la mazmorra', '#ff8a7a'); nuevaPlanta(E.profMax); pintarPanel(); } }, `Volver a ${nombrePlanta(E.profMax)}`) : null; /* más allá del acto 10 el mapa no llega: sin esto había que rehacer todas las fases */
  if (!verMaz) return [difs, tab, volver, ...mapaAntes()].filter(Boolean);
  return [difs, tab, h('div', { class: 'mazs' }, Object.keys(MAZMORRAS).map((k) => { const M = MAZMORRAS[k], nv = E.maz2.nv[k], u = usosMaz(k);
    return h('div', { class: 'maz', style: `border-color:${M.col}` }, h('b', { style: `color:${M.col}` }, M.n), h('small', { class: 'tenue' }, M.desc + (k === 'jefe' ? '' : ` · entradas hoy: ${u} / ${USOS_MAZ}`)),
      k === 'jefe' ? h('div', { class: 'fila' }, h('small', null, `Llaves: ${E.materiales.llave || 0} · fragmentos de alma: ${E.materiales.alma || 0} / ${fragLlave()}`), h('button', { disabled: (E.materiales.alma || 0) < fragLlave(), onclick: () => { fabricarLlave(); pintarPanel(); } }, 'Fabricar llave')) : null,
      h('div', { class: 'fila' }, h('button', { disabled: nv <= 1, onclick: () => { E.maz2.nv[k]--; pintarPanel(); } }, '◀'), h('b', null, `Nivel ${nv}`), h('button', { disabled: nv >= E.maz2.max[k], onclick: () => { E.maz2.nv[k]++; pintarPanel(); } }, '▶'),
        (() => { const sinLlave = k === 'jefe' && !(E.materiales.llave > 0); return h('button', { class: u > 0 && !sinLlave ? 'activo' : '', disabled: u <= 0 || !!S.duelo || !!S.modoLiga || sinLlave, onclick: () => entrarMazmorra(k) }, sinLlave ? 'Sin llave' : 'Entrar'); })())); }))].filter(Boolean);
}; }
// La mazmorra se abre en la constelación del Explorador, justo después del mapa.
if (!MEJORAS.some((m) => m.id === 'desb_maz')) MEJORAS.push({ id: 'desb_maz', nombre: 'Mazmorras', desc: 'Desbloquea las mazmorras del mapa (oro y recursos)', max: 1 });

// ---------- música de fondo: la melodía de la intro sigue sonando en bucle durante el juego ----------
// (en el móvil no puede sonar hasta el primer toque; por eso espera a que haya habido uno)
{ let tocado = false; ['pointerdown', 'touchend', 'keydown'].forEach((t) => document.addEventListener(t, () => { tocado = true; }, { capture: true, passive: true }));
  setInterval(() => { if (!tocado || E.mudo || S.fase === 'nacer' || S.eclosion) return; if (!musica || musica.parado) { musica = null; musicaIntro(); } }, 3000); }

// ---------- almacenes: runas y materiales tienen tope; se amplían (caro) en la constelación ----------
const capRunas = () => mej('alm_runas') > 0 ? 40 + 30 * (mej('alm_runas') - 1) : 20;            // total de runas
const capMat = () => mej('alm_mat') > 0 ? 60 + 60 * (mej('alm_mat') - 1) : 30;                   // de cada material
const capPiedras = () => 3 + 3 * mej('alm_mat');                                                  // de cada tipo de piedra
const capIncub = () => 2 + mej('alm_mat');
if (!E.almV) { // partidas que ya existían: se regala el almacén justo para lo que ya tienen
  E.almV = 1; E.mejoras = E.mejoras || {}; const tr = Object.values(E.runas).reduce((a, b) => a + b, 0), tm = Math.max(0, ...Object.values(E.materiales || {}));
  if (tr > 20) E.mejoras.alm_runas = Math.max(E.mejoras.alm_runas || 0, 1 + Math.ceil(Math.max(0, tr - 40) / 30));
  if (tm > 30) E.mejoras.alm_mat = Math.max(E.mejoras.alm_mat || 0, 1 + Math.ceil(Math.max(0, tm - 60) / 60));
}
{ let avisado = 0; setInterval(() => { // lo que no cabe se convierte en oro
  let oro = 0; const tot = Object.values(E.runas).reduce((a, b) => a + b, 0); let sobra = tot - capRunas();
  if (sobra > 0) for (const k of Object.keys(E.runas).sort((a, b) => E.runas[a] - E.runas[b])) { /* se vende primero el montón más pequeño: antes se iba el que estabas ahorrando para subir una habilidad */ while (sobra > 0 && E.runas[k] > 0) { E.runas[k]--; sobra--; oro += 50 * nivelProf(E.prof); } }
  for (const k in E.materiales) { const x = E.materiales[k] - capMat(); if (x > 0) { E.materiales[k] -= x; oro += x * 20 * nivelProf(E.prof); } }
  for (const k in E.piedras) { const x = E.piedras[k] - capPiedras(); if (x > 0) { E.piedras[k] -= x; oro += x * 200 * nivelProf(E.prof); } }
  { const x = (E.incubadoras || 0) - capIncub(); if (x > 0) { E.incubadoras -= x; oro += x * 300 * nivelProf(E.prof); } }
  if (oro) { E.oro += oro; if (Date.now() > avisado) { avisado = Date.now() + 20000; aviso(`Almacén de runas y materiales lleno: lo que no cabe se vende (+${fmt(oro)} oro). Amplíalo en las constelaciones.`, '#ffb070'); } }
}, 1000); }

// ---------- inventario con tres vistas: equipo, runas y materiales (todo lo que tienes, a la vista) ----------
{ const eqAntes = pEquipo; pEquipo = function () {
  const r = eqAntes(); const i = r.findIndex((n) => n && n.querySelector && (n.classList.contains('inv10') || n.querySelector('.inv10'))); if (i < 0) return r;
  const casilla2 = (src, n, titulo, fallback) => { const d = h('div', { class: 'obj especial', title: titulo, onclick: () => { if (window.MOVIL && typeof verInfo === 'function') verInfo(d, titulo); } }); /* en el móvil no hay título al pasar el ratón: se enseña en una ficha */ if (src) { const im = new Image(); im.src = src; im.onerror = () => { im.replaceWith(fallback ? fallback() : ''); }; d.append(im); } else if (fallback) d.append(fallback()); d.append(h('b', { class: 'cnt' }, fmt(n))); return d; };
  // Un solo inventario: objetos, y debajo las runas y los materiales que tienes (sin subpestañas)
    const ks = Object.keys(E.runas).filter((k) => E.runas[k] > 0).sort();
    const gRunas = ks.length ? h('div', { class: 'rejilla inv10' }, ks.map((k) => { const [el, hk] = k.split(':'), d = (HABS[el] || []).find((x) => x.k === hk); return casilla2(`iconos/runas/${el}-${hk}.png`, E.runas[k], `${d ? d.nombre : k}\n${ELEMENTOS[el].nombre} · tienes ${E.runas[k]}` + (d && d.et ? `\nEnseña la habilidad: ${d.et}\nSe gasta en Habilidades, en un Kizuna de ${ELEMENTOS[el].nombre}` : ''), () => { const c = lienzo(40, 40); pintarRuna(c.getContext('2d'), 20, 20, 36, el, hk); return c; }); })) : null;
  const M = E.materiales, l = [];
  const USO = { polvo: 'En el Cubo (Materiales): 25 dan una incubadora. Sale al liberar Kizuna y al romper objetos.', escama: 'En el Cubo (Materiales): 5 dan una piedra de evolución. La sueltan los jefes.', nucleo: 'En el Cubo (Materiales): 3 dan una runa. A veces la sueltan los jefes.', alma: 'Juntando varios se fabrica una llave de jefe (Mapa, Mazmorras).', llave: 'Abre la Guarida del Jefe: lucha contra él y puedes capturarlo.' };
  for (const k of Object.keys(MATERIALES)) if (M[k]) l.push(casilla2(`iconos/materiales/${k}.png`, M[k], `${MATERIALES[k].nombre}\nTienes ${M[k]} de ${capMat()}` + (USO[k] ? '\n' + USO[k] : '')));
  if (E.incubadoras) l.push(casilla2('iconos/incubadora.png', E.incubadoras, `Incubadora\nPara criar en el jardín · tienes ${E.incubadoras} de ${capIncub()}`));
  for (const el of Object.keys(ELEMENTOS)) if (E.piedras[el]) l.push(casilla2(`iconos/piedras/${el}.png`, E.piedras[el], `Piedra de evolución de ${ELEMENTOS[el].nombre}\nTienes ${E.piedras[el]} de ${capPiedras()}\nHace evolucionar a un Kizuna de ${ELEMENTOS[el].nombre} que tenga el nivel y la amistad (botón Evolucionar de su ficha).`));
  const nR = Object.values(E.runas).reduce((a, b) => a + b, 0);
  const cS = E.cr[selId], nMej = cS ? mejorasMochila(cS).length : 0, nSob = E.inv.length >= huecosMochila() * 0.7 ? sobrantesMochila().length : 0;
  r.splice(i, 1, h('h3', { class: 'cab-inv' }, 'Inventario', window.MOVIL && nMej ? h('button', { class: 'poner-mejor', onclick: () => { ponerLoMejor(cS); pintarPanel(); } }, `Ponerse lo mejor (${nMej})`) : null, window.MOVIL && nSob ? h('button', { class: 'vender-sobra', onclick: () => { venderSobrantes(); pintarPanel(); } }, `Vender lo que sobra (${nSob})`) : null), r[i], h('h3', { class: 'cab-inv' }, `Runas ${nR}/${capRunas()}`), gRunas || h('p', { class: 'tenue mini' }, 'Aún no tienes runas.'), h('h3', { class: 'cab-inv' }, 'Materiales'), l.length ? h('div', { class: 'rejilla inv10' }, l) : h('p', { class: 'tenue mini' }, 'Aún no tienes materiales.'));
  return r;
}; }

// ---------- eclosión nueva: el huevo se posa en el terreno y eclosiona ahí (arte y sonidos de efectos-movil / sonidos-movil) ----------
const SON_EC = {}; // sonidos reales y cortos de la eclosión
function sonEclosion(n, vol) { if (E.mudo) return; let a = SON_EC[n]; if (!a) { a = SON_EC[n] = new Audio(`sonidos-movil/eclosion/${n}.ogg`); a.preload = 'auto'; } const b = a.cloneNode(); b.volume = (vol == null ? 0.7 : vol) * 0.5; /* más suave */ b.play().catch(() => {}); }
/* Eclosión con sonidos sintetizados, suaves y redondos (los .ogg sonaban ásperos): toques de madera, un crujido corto y un carillón mágico al nacer. */
sonEclosion = function (n, vol) { if (E.mudo) return; let ac; try { ac = acSfx = acSfx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } if (ac.state === 'suspended') ac.resume();
  const t = ac.currentTime, sal = ac.createGain(); sal.gain.value = 0.9 * (vol == null ? 0.7 : vol); sal.connect(ac.destination);
  const tono = (f, t0, d, tipo, v, f2) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0004, t0 + d); o.connect(g); g.connect(sal); o.start(t0); o.stop(t0 + d + 0.05); };
  const ruido = (t0, d, fc, q, v) => { const len = Math.ceil(ac.sampleRate * d), buf = ac.createBuffer(1, len, ac.sampleRate), x = buf.getChannelData(0); for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = buf; fl.type = 'bandpass'; fl.frequency.value = fc; fl.Q.value = q; g.gain.value = v; src.connect(fl); fl.connect(g); g.connect(sal); src.start(t0); };
  if (n === 'tambaleo') { tono(196, t, 0.22, 'sine', 0.07, 175); tono(185, t + 0.2, 0.22, 'sine', 0.06, 165); }
  else if (n.startsWith('golpecito')) { const k = +n.slice(-1) || 1; tono(620 + k * 70, t, 0.09, 'sine', 0.16, 330); tono(1500 + k * 120, t, 0.03, 'triangle', 0.03); ruido(t, 0.04, 1800, 3, 0.05); }
  else if (n === 'grieta') { ruido(t, 0.12, 2600, 2, 0.09); ruido(t + 0.07, 0.1, 3400, 2, 0.06); tono(880, t, 0.06, 'triangle', 0.03, 600); }
  else if (n === 'rotura') { tono(330, t, 0.14, 'sine', 0.12, 990); ruido(t, 0.22, 4200, 0.8, 0.07); }
  else if (n === 'aparicion') { [784, 988, 1175, 1568, 1976].forEach((f, i) => { tono(f, t + i * 0.075, 1.3 - i * 0.12, 'sine', 0.07); tono(f * 2, t + i * 0.075, 0.5, 'sine', 0.012); }); tono(523, t, 1.4, 'triangle', 0.035); }
};
const D_HUEVO = 70; // alto del huevo en la escena
function pintarEclosionNueva(el, x, y, fr, caida, alfaHuevo) {
  const tira = imagenArte(`efectos-movil/eclosion/${el}.png`), sombra = imagenArte('efectos-movil/eclosion/sombra.png'); if (!tira) return false;
  const d = D_HUEVO, sz = tira.naturalHeight; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (sombra) { const s = 1 - Math.min(0.6, caida / 60); g.globalAlpha = 0.8 * s; g.drawImage(sombra, x - d * 0.45 * s, y - d * 0.12, d * 0.9 * s, d * 0.24); g.globalAlpha = 1; }
  g.globalAlpha = alfaHuevo == null ? 1 : alfaHuevo; g.drawImage(tira, Math.min(11, fr) * sz, 0, sz, sz, x - d / 2, y - d - caida, d, d); g.restore(); return true;
}
function pintarCascara(el, x, y, alfa) { const c = imagenArte(`efectos-movil/eclosion/${el}-cascara.png`); if (!c || alfa <= 0) return; g.save(); g.globalAlpha = alfa; g.imageSmoothingEnabled = true; g.drawImage(c, x - D_HUEVO / 2, y - D_HUEVO, D_HUEVO, D_HUEVO); g.restore(); }
// línea de tiempo (en segundos de escena) del primer nacimiento
const EC_TIEMPOS = { cae: 1.0, grieta: 3.2, rompe: 7.4, destello: 8.6, sale: 9.2 };
// El arte de la eclosión se pide cuando hace falta: si aún está bajando, la escena espera (hasta 6 s) en vez de empezar con la animación antigua y cambiar a la nueva a medias.
const esperaEclosion = (el) => { const im = ARTE[`efectos-movil/eclosion/${el}.png`]; if (!im || im._mal || (im.complete && im.naturalWidth)) return false; im._t0 = im._t0 || Date.now(); return Date.now() - im._t0 < 6000; };
{ const pasoAntes = nacimientoPaso, dibAntes = dibujarNacimiento;
  nacimientoPaso = function () {
    const el = LINEAS[S.nace].elem; if (!imagenArte(`efectos-movil/eclosion/${el}.png`)) { if (esperaEclosion(el)) { S.t = 0; return; } return pasoAntes(); }
    const t = S.t * VEL_NAC, x = AN / 2, col = ELEMENTOS[el].color, ev = (k, cond, fn) => { if (cond && !nacEv[k]) { nacEv[k] = 1; fn(); } };
    ev('silencio', t > 0.1, () => { if (typeof musica !== 'undefined' && musica) musica.parar(); });
    ev('posa', t > EC_TIEMPOS.cae, () => sonEclosion('tambaleo', 0.6));
    [3.6, 4.9, 6.1].forEach((m, i) => ev('gol' + i, t > m, () => sonEclosion('golpecito-' + (1 + (i % 3)), 0.7)));
    ev('grieta', t > 6.9, () => sonEclosion('grieta', 0.8));
    ev('rotura', t > EC_TIEMPOS.rompe, () => { sonEclosion('rotura', 0.85); for (let i = 0; i < 10; i++) S.part.push({ x, y: SUELO - 30, vx: (Math.random() - 0.5) * 60, vy: -25 - Math.random() * 40, t: 1.6, col: i % 2 ? '#f4ecd8' : col, g: 70 }); });
    ev('aparece', t > EC_TIEMPOS.rompe + 0.2, () => sonEclosion('aparicion', 0.6));
    ev('registro', t > 12.6, () => { sfx('registro'); mostrarRegistro(); });
  };
  dibujarNacimiento = function () {
    const el = LINEAS[S.nace].elem; if (!imagenArte(`efectos-movil/eclosion/${el}.png`)) { if (esperaEclosion(el)) return; return dibAntes(); }
    if (!S.nacIni) { S.nacIni = 1; nacEv = {}; }
    const t = S.t * VEL_NAC, x = AN / 2, y = SUELO + 8, forma = LINEAS[S.nace].formas[0], Tm = EC_TIEMPOS, col = ELEMENTOS[el].color; // apoyado en mitad del camino
    let caida = 0; if (t < Tm.cae) { const u = t / Tm.cae; caida = 60 * (1 - u * u); } else if (t < Tm.cae + 0.25) caida = 6 * Math.sin(((t - Tm.cae) / 0.25) * Math.PI);
    const fr = t < Tm.grieta ? Math.floor(((t - Tm.cae) / (Tm.grieta - Tm.cae)) * 3) % 3 : 3 + Math.min(3, Math.floor(((t - Tm.grieta) / (Tm.rompe - Tm.grieta)) * 4));
    efectosHuevo(x, y - D_HUEVO * 0.45 - caida, col, t < Tm.rompe ? Math.max(0, (t - Tm.cae) / (Tm.rompe - Tm.cae)) : 0, t > Tm.rompe ? (t - Tm.rompe) : -1);
    if (t > Tm.rompe) pintarCascara(el, x, y, t < 13 ? 1 : Math.max(0, 1 - (t - 13) / 1.5));
    if (t > Tm.rompe + 0.15) salidaKizuna(forma, x, y, t - Tm.rompe - 0.15, t > 12);
    if (t < Tm.rompe) pintarEclosionNueva(el, x, y, fr, caida);
  };
}
// Efectos alrededor del huevo: aura que late cada vez más, chispas que suben, luz por las grietas; al romperse, destello y onda.
function efectosHuevo(x, y, col, carga, tras) {
  g.save();
  if (tras < 0) {
    const r = 26 + carga * 22 + Math.sin(T * (3 + carga * 9)) * 3 * carga, gl = g.createRadialGradient(x, y, 2, x, y, r);
    gl.addColorStop(0, col + Math.round(40 + carga * 140).toString(16).padStart(2, '0')); gl.addColorStop(1, col + '00'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (Math.random() < 0.15 + carga * 0.6) S.part.push({ x: x + (Math.random() - 0.5) * 40, y: y + 20 - Math.random() * 10, vx: (Math.random() - 0.5) * 6, vy: -18 - Math.random() * 18 * (1 + carga), t: 0.9, col: Math.random() < 0.5 ? col : '#ffffff', g: 0 });
    if (carga > 0.45) { g.globalAlpha = (carga - 0.45) * 1.6 * (0.7 + 0.3 * Math.sin(T * 20)); g.strokeStyle = '#fff8d8'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.32 + Math.sin(T * 2 + i) * 0.05, l = 18 + carga * 26; g.beginPath(); g.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
  } else if (tras < 1.2) {
    const u = tras / 1.2; g.globalAlpha = 1 - u; const gl = g.createRadialGradient(x, y, 0, x, y, 30 + u * 90); gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.35, col + 'cc'); gl.addColorStop(1, col + '00'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 30 + u * 90, 0, 7); g.fill();
    g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = '#ffffff'; g.lineWidth = 2.5 * (1 - u) + 0.5; g.beginPath(); g.ellipse(x, y + 18, 10 + u * 110, 3 + u * 14, 0, 0, 7); g.stroke();
    if (!efectosHuevo.estallo || efectosHuevo.estallo < T - 2) { efectosHuevo.estallo = T; chispas(x, y, '#ffffff', 40, 80); chispas(x, y, col, 30, 60); }
  }
  g.restore();
}
// Salida del Kizuna como antes: su silueta blanca crece desde el huevo y luego aparece con su color.
function salidaKizuna(forma, x, y, u, festejo) { const v = Math.min(1, u / 1.4), esc = 0.3 + 0.7 * (1 - Math.pow(1 - v, 3)); pintarCriatura(g, forma, x, y, festejo ? 0.3 : 0, T, { e: (E.grande ? 1 : 1.3) * esc, blanco: u < 1.0, anim: festejo ? 'festejo' : null }); }
// eclosión rápida de los huevos siguientes (en la escena o en el jardín)
{ const ecAntes = dibujarEclosion; dibujarEclosion = function () {
  const e = S.eclosion; if (!e) return; const el = LINEAS[e.linea].elem; if (!imagenArte(`efectos-movil/eclosion/${el}.png`)) { if (esperaEclosion(el)) { e.u = 0; return; } return ecAntes(); }
  { const ah = performance.now(); e.t += Math.min(0.1, (ah - (e.u || ah)) / 1000) || 1 / 60; e.u = ah; } /* tiempo real: a 120 Hz iba al doble */ const x = S.verJardin ? 46 : AN / 2, y = SUELO + 8;
  if (!e.son) e.son = {}; const una = (k, t0, fn) => { if (e.t > t0 && !e.son[k]) { e.son[k] = 1; fn(); } };
  una('a', 0.2, () => sonEclosion('golpecito-1', 0.6)); una('c', 0.9, () => sonEclosion('grieta', 0.6)); una('d', 1.3, () => sonEclosion('rotura', 0.6)); una('e', 1.45, () => sonEclosion('aparicion', 0.5));
  const col = ELEMENTOS[el].color, rompe = 1.3, fr = Math.min(6, Math.floor((e.t / rompe) * 7));
  efectosHuevo(x, y - D_HUEVO * 0.45, col, e.t < rompe ? e.t / rompe : 0, e.t > rompe ? e.t - rompe : -1);
  if (e.t > rompe) pintarCascara(el, x, y, e.t < 2.6 ? 1 : Math.max(0, 1 - (e.t - 2.6) / 0.6));
  if (e.t > rompe + 0.1) salidaKizuna(e.forma, x, y, e.t - rompe - 0.1, e.t > 2.6);
  if (e.t < rompe) pintarEclosionNueva(el, x, y, fr, 0);
  if (e.t > 3.2) S.eclosion = null;
}; }
// se cargan ya, para que la eclosión nueva esté lista desde el primer fotograma
if (!window.ES_WEB) { for (const el of Object.keys(ELEMENTOS)) { imagenArte(`efectos-movil/eclosion/${el}.png`); imagenArte(`efectos-movil/eclosion/${el}-cascara.png`); } imagenArte('efectos-movil/eclosion/sombra.png'); } /* en el navegador se piden con precargaEclosion (5,7 MB menos al abrir) */

// ---------- captura de jefes: al vencer a un jefe se une a ti en su forma base y a nivel 5 ----------
// Especie nueva: se captura el 35 % de las veces; repetida, el 8 % (y solo si cabe en el jardín, para poder criar).
function capturarJefe(c) {
  const linea = c.linea, tenia = Object.values(E.cr).some((x) => x.linea === linea), nuevaDex = E.dex[linea + ':0'] !== 2;
  const primera = Object.keys(E.cr).length === 1; /* el primer compañero llega seguro en cuanto acaba el tutorial (jefe de la fase 2 en adelante) y es de otra especie (con registro nuevo en la Kizunadex): es el gancho del principio */
  if (primera ? (E.prof < 1 || tenia) : Math.random() > (tenia ? 0.08 : 0.35) || (tenia && E.caja.length >= MAX_CAJA)) return; // especie nueva: 35 %; repetida: 8 %
  const k = crearCriatura(linea, 5);
  if (E.equipo.length < huecosEquipo()) E.equipo.push(k.id); else if (E.caja.length < MAX_CAJA) E.caja.push(k.id); else { delete E.cr[k.id]; return aviso('El jardín está lleno: no cabe el Kizuna capturado', '#ff8a7a'); }
  aviso(`¡Has capturado a ${nombreDe(k)}!`, ELEMENTOS[elemDe(k)].color); sucio = true;
  if (!E.equipo.includes(k.id) && huecosEquipo() < 2) setTimeout(() => aviso(`${nombreDe(k)} espera: ábrele un hueco en Constelaciones para que luche contigo`, '#ffd36b'), 2500);
  if (nuevaDex && typeof mostrarRegistro === 'function') { S.nace = linea; mostrarRegistro(); }
}
{ const f = muereEnemigo; muereEnemigo = function (e) { const r = f(e); if (e && e.c && e.c.jefe && !S.duelo && LINEAS[e.c.linea]) capturarJefe(e.c); return r; }; }

// huevos nuevos cargados desde el principio (sin huevo antiguo de reserva)
if (!window.ES_WEB) for (const el of Object.keys(ELEMENTOS)) imagenArte(`iconos/huevos/${el}.png`);

// ---------- evoluciones repartidas por la partida: 3 formas → nivel 8 y 30; 2 formas → nivel 18 ----------
for (const L of Object.values(LINEAS)) { const n = L.formas.length; L.formas.forEach((f, i) => { if (i) f.nivel = n >= 3 ? [0, 8, 30][i] : 18; }); } /* primera evolución a nivel 8 (antes 12: con el freno de experiencia llegaba pasada la media hora; ahora hacia el minuto 10, el gran momento del principio) */

// ---------- especies por dificultad y acto (orden de la Kizunadex) y tipo de cada bioma ----------
// Normal: Kizuna 1-25 · Difícil: 26-50 · Infernal: 51-75 · Hardcore: 76-100 (número de la Kizunadex de su primera forma).
// Dentro de cada dificultad, las primeras especies salen en el acto 1 y las últimas en el 10.
// Además, en cada bioma hay una probabilidad extra de encontrar Kizuna de su tipo: 5 %, 7,5 %, 10 % y 12,5 % según la dificultad.
const TIPO_BIOMA = ['planta', 'tierra', 'agua', 'aire', 'fuego', 'fisico', 'psiquico', 'sagrado', 'oscuro', 'rayo'];
const EXTRA_BIOMA = [0.05, 0.075, 0.10, 0.125];
const numDex = {}; { let n = 1; for (const L of ordenDex()) { numDex[L.id] = n; n += L.formas.length; } }
const especiesDif = (d) => Object.keys(numDex).filter((id) => numDex[id] > 25 * d && numDex[id] <= 25 * (d + 1)).sort((a, b) => numDex[a] - numDex[b]);
function aplicarEspecies() {
  const pool = especiesDif(E.dif || 0), n = pool.length;
  for (let i = 0; i < 10 && i < ZONAS.length; i++) {
    // ventana de unas 3 especies que avanza con los actos: las primeras al principio y las últimas al final
    const ini = Math.min(Math.max(0, n - 3), Math.floor((i * Math.max(0, n - 3)) / 9)), l = pool.slice(ini, ini + 3);
    ZONAS[i].salvajes = l.length ? l : ZONAS[i].salvajes; ZONAS[i].tipo = TIPO_BIOMA[i];
  }
}
aplicarEspecies();
{ const f = cambiarDificultad; cambiarDificultad = function (k) { f(k); aplicarEspecies(); }; }
function especieSalvaje(z, jefe) {
  const d = E.dif || 0;
  if (z.tipo && Math.random() < EXTRA_BIOMA[d]) { // extra del tipo del bioma: de su dificultad si hay, si no de cualquiera
    const deTipo = especiesDif(d).filter((id) => LINEAS[id].elem === z.tipo), todos = Object.keys(LINEAS).filter((id) => LINEAS[id].elem === z.tipo);
    if (deTipo.length || todos.length) return elige(deTipo.length ? deTipo : todos);
  }
  const grandes = z.salvajes.filter((id) => LINEAS[id].formas.length >= 3);
  return jefe ? elige(grandes.length ? grandes : z.salvajes) : elige(z.salvajes);
}

// ---------- tutoriales interactivos: un aro señala dónde tocar y el paso avanza al hacerlo ----------
// Cada paso: t (título), d (texto), el (qué señalar), ini (al empezar), hecho (avanza solo al cumplirse), boton (si se puede pasar sin hacerlo).
const $q = (sel) => document.querySelector(sel), pestBtn = (k) => $q(`#pestanas button[data-k="${k}"]`) || $q(`#pestanas button[title="${PEST[k]}"]`); // por data-k: el title se quita al pasar el ratón (para la etiqueta propia)
const evoLista = (c) => { const q = c && typeof requisitosEvo === 'function' ? requisitosEvo(c) : null; return !!(q && q.okNivel && q.okAfin && q.okPiedra); }, etapasEquipo = () => E.equipo.reduce((t, id) => t + ((E.cr[id] && E.cr[id].etapa) || 0), 0);
const rangosEquipo = () => E.equipo.reduce((t, id) => { const c = E.cr[id]; return t + (c && c.hab ? Object.values(c.hab).reduce((x, y) => x + (+y || 0), 0) : 0); }, 0);
const amistadEquipo = () => E.equipo.reduce((t, id) => t + ((E.cr[id] && E.cr[id].afinidad) || 0), 0);
const conTexto = (sel, txt) => [...document.querySelectorAll(sel)].find((b) => b.textContent.includes(txt));
// Tutorial corto de un menú nuevo: tocar su botón y ver qué hay dentro.
const tutoMenu = (k, titulo, texto) => [
  { t: `¡Nuevo: ${titulo}!`, d: 'Se ha abierto un menú nuevo. Tócalo.', el: () => pestBtn(k), hecho: () => panelAbierto && pest === k },
  { t: titulo, d: texto + ' Cuando lo hayas visto, ciérralo con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
];
// Paso que avanza al tocar lo señalado (sin botones)
const pasoToca = (sel) => ({ el: () => $q(sel), toca: true, hecho: (T2) => T2.tocado });
const TUTOS = {
  inicio: [
    { t: '¡Ha nacido tu primer Kizuna!', d: 'Tu Kizuna lucha solo contra los Kizuna salvajes. Mira cómo gana este combate.', ini: (T2) => { T2.p0 = E.prof; }, hecho: (T2) => (E.prof > T2.p0 || S.fase === 'festejo') && Date.now() - (T2.t0 || 0) > 4000 }, /* al menos 4 s para leerlo */
    { t: 'Cofres', d: 'Los enemigos sueltan cofres. Toca el cofre para abrirlo.', ini: (T2) => { if (!(E.cofresP || []).length) { window.cofreTuto = 1; darObjeto(forzarRareza(nivelProf(E.prof), 1)); window.cofreTuto = 0; } T2.c0 = (E.cofresP || []).length; }, el: () => $q('#cofresM .cm') || $q('#filaBotin .cofre-p'), hecho: (T2) => (E.cofresP || []).length < T2.c0 },
    { t: 'Tu Kizuna', d: 'Toca este botón para ver a tu Kizuna.', el: () => pestBtn('equipo'), hecho: () => panelAbierto && pest === 'equipo' },
    { t: 'Su ficha y su equipo', d: 'Aquí ves su nivel y sus estadísticas. El objeto del cofre está en su mochila: tócalo para ver qué da y pulsa Equipar.', ini: (T2) => { T2.it = E.inv[0] || null; }, el: () => $q('.ficha-obj [data-a=equipar]') || (panelAbierto && pest === 'equipo' ? $q('#panel .rejilla.inv10 .obj:not(.vacio)') : pestBtn('equipo')), /* en el móvil, el objeto abre su ficha y el aro pasa a Equipar */ hecho: (T2) => !T2.it || !E.inv.includes(T2.it), botonTras: 25 }, /* si el menú se ha cerrado, el aro vuelve a señalar el botón para abrirlo */
    { t: 'Cierra el menú', d: 'Toca la X para volver al combate.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
    { t: '¡A subir de nivel!', d: 'Cada fase que superes abre algo nuevo: estrellas, habilidades, el jardín… Te lo enseñaré cada vez que se abra.', boton: 'Entendido' },
  ],
  dex: tutoMenu('dex', 'Kizunadex', 'Aquí se apuntan todos los Kizuna que ves y capturas. Hay más de 100: ¡consíguelos todos!'),
  mejoras: [
    { t: '¡Nuevo: Constelaciones!', d: 'Se ha abierto el menú de las estrellas: con oro mejoras a tu equipo. Tócalo.', el: () => pestBtn('mejoras'), hecho: () => panelAbierto && pest === 'mejoras' },
    { t: 'Elige una estrella', d: 'Todo sale del Origen, en el centro, y cada estrella da una mejora. Empieza por «Hueco de equipo», justo encima: así luchan dos Kizuna a la vez.', el: () => $q('canvas.cielo'), hecho: () => nodoArbol !== 'origen' },
    { t: 'Enciéndela', d: 'Dale dos toques seguidos a la estrella para subirla (si tienes oro). Cada estrella encendida abre las siguientes.', ini: (T2) => { T2.e0 = Object.values(E.arbol).reduce((a, b) => a + b, 0); }, el: () => $q('canvas.cielo'), hecho: (T2) => Object.values(E.arbol).reduce((a, b) => a + b, 0) > T2.e0, botonTras: 20 },
    { t: 'Vuelve al combate', d: 'Cuando acabes, cierra el menú con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto }, // todos los tutoriales acaban igual: el siguiente espera a que cierres el menú
  ],
  misiones: tutoMenu('misiones', 'Misiones', 'Cada día y cada semana hay misiones nuevas. Cuando completes una, toca Cobrar para llevarte el premio.'),
  hab: [ /* que aprenda una de verdad, no solo ver el menú */
    { t: '¡Nuevo: Habilidades!', d: 'Tus Kizuna pueden aprender ataques especiales. Toca el menú.', ini: () => { const c = E.cr[E.equipo[0]]; if (!c) return; const el = elemDe(c), d = HABS[el] && HABS[el][0]; if (d) { const q = el + ':' + d.k; E.runas[q] = Math.max(E.runas[q] || 0, 1 + Math.floor(rangoHab(c, d.k) / 10)); } }, el: () => pestBtn('hab'), hecho: () => panelAbierto && pest === 'hab' }, /* le regala la runa justa por si aún no le había caído ninguna */
    { t: 'Enséñale una', d: 'Las runas que sueltan los enemigos enseñan habilidades. Toca + para gastar una: tu Kizuna la lanzará solo en combate.', ini: (T2) => { T2.r0 = rangosEquipo(); }, el: () => $q('#panel button.mas.puede'), hecho: (T2) => rangosEquipo() > T2.r0, botonTras: 15 },
    { t: 'Pruébala', d: 'Cierra el menú con la X y mira cómo la usa.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
  ],
  jardin: [
    { t: '¡Nuevo: el Jardín!', d: 'Tus Kizuna tienen un jardín. Toca Jardín para visitarlo.', el: () => $q('#bJardinM') || $q('#bJardin'), hecho: () => S.verJardin },
    { t: 'Mímalo', d: 'Toca a tu Kizuna para mimarlo: sube su amistad (♥), que hace falta para evolucionar.', ini: (T2) => { T2.a0 = amistadEquipo(); }, hecho: (T2) => amistadEquipo() > T2.a0, botonTras: 15, permitir: '#franja, #escena, #capa, #fondoM, #frenteM' }, /* sin #juegoM: dentro va el botón Aventura y, al salir del jardín en este paso, el siguiente se quedaba sin nada que tocar */
    { t: 'Las zonas del jardín', d: 'En el Comedero, la Zona de juego y la Casa sube la amistad; en el Criadero crías Kizuna. Toca el Comedero.', ini: () => { window.panoJ = 0.56; } /* lleva la vista hasta el Comedero */, el: () => { if (!S.verJardin) { window._tutoFueraJ = 1; return $q('#bJardinM') || $q('#bJardin'); } if (window._tutoFueraJ) { window._tutoFueraJ = 0; window.panoJ = 0.56; } return $q('#zonasEsc [data-z=comida]'); }, hecho: () => panelAbierto && pest === 'comida' }, /* fuera del jardín, el aro vuelve al botón del jardín */
    { t: 'El Comedero', d: 'Cada comida sube una estadística para siempre. Ciérralo con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
    { t: '¡A la aventura!', d: 'Toca Aventura para volver al camino.', el: () => $q('#bJardinM') || $q('#bJardin'), hecho: () => !S.verJardin },
  ],
  mapa: tutoMenu('mapa', 'Mapa', 'Aquí ves todos los actos y sus fases. Toca una fase ya superada para volver a ella, por ejemplo para subir de nivel.'),
  arcon: [
    { t: '¡Nuevo: el Arcón!', d: 'Ahora puedes guardar objetos en el arcón. Abre el menú de tu Kizuna.', el: () => pestBtn('equipo'), hecho: () => panelAbierto && pest === 'equipo' },
    { t: 'El Arcón', d: 'Toca Arcón para abrirlo: guarda lo que no quieras llevar encima.', el: () => conTexto('#contenido button', 'Arcón'), hecho: () => typeof arconAbierto !== 'undefined' && arconAbierto, botonTras: 15 },
    { t: 'Vuelve al combate', d: 'Cuando acabes, cierra el menú con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto }, // todos los tutoriales acaban igual: el siguiente espera a que cierres el menú
  ],
  maz: [
    { t: '¡Nuevo: Mazmorras!', d: 'En el mapa se han abierto las mazmorras. Toca el mapa.', el: () => pestBtn('mapa'), hecho: () => panelAbierto && pest === 'mapa' },
    { t: 'Mazmorras', d: 'Toca Mazmorras.', el: () => conTexto('#contenido button', 'Mazmorras'), hecho: () => typeof verMaz !== 'undefined' && verMaz, botonTras: 15 },
    { t: 'Mazmorras', d: 'Cada día puedes entrar 3 veces en cada una a ganar oro y materiales; con fragmentos de alma de los jefes fabricas llaves para la Guarida del Jefe. Ciérralo con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
  ],
  evo: [ /* la primera evolución es el gran momento del principio: que no pase desapercibida */
    { t: '¡Puede evolucionar!', d: 'Uno de tus Kizuna está listo para cambiar de forma. Abre su ficha.', el: () => pestBtn('equipo'), hecho: () => panelAbierto && pest === 'equipo' },
    { t: 'Evoluciona', d: 'Toca Evolucionar: se hace más fuerte y su nueva forma se apunta en la Kizunadex.', ini: (T2) => { T2.e0 = etapasEquipo(); const id = E.equipo.find((q) => evoLista(E.cr[q])); if (id && typeof selId !== 'undefined' && selId !== id) { selId = id; pintarPanel(); } }, el: () => $q('#contenido button.evo.activo'), hecho: (T2) => etapasEquipo() > T2.e0, botonTras: 20 },
    { t: '¡Mira qué cambio!', d: 'Cierra el menú con la X y vuelve al combate.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
  ],
  cubo: tutoMenu('cubo', 'Cubo', 'Junta 3 objetos del mismo tipo y grado y sintetízalos en uno mejor. También mete en el cubo lo que no te sirva y rómpelo para sacar polvo estelar.'),
  aldea: tutoMenu('aldea', 'Aldea', 'Habla con otros jugadores, únete a un gremio, compite en la Liga y cambia Kizuna.'),
};
// Tutorial guiado: mientras está activo solo se puede tocar lo que señala el aro (y la caja del tutorial). Nada se salta.
['click', 'pointerup', 'mousedown', 'mouseup', 'contextmenu'].forEach((ev) => /* solo los toques: desplazar con el dedo sigue funcionando (mousedown también: si no, se colaban arrastres de objetos, la comida y la pelota) */ document.addEventListener(ev, (e) => {
  const T2 = window.tuto; if (!T2 || !T2.activo || window.ESPERA_TOQUE) return;
  const p = TUTOS[T2.k] && TUTOS[T2.k][T2.i]; if (!p) return; const t = e.target; if (!t || !t.closest) return;
  if (t.closest('#tuto') || t.closest('.vuelta, .vuelta-fondo')) return; /* la ventana de vuelta se cierra siempre */
  if (T2.pausa) { e.stopImmediatePropagation(); e.preventDefault(); return; } // en el respiro entre pasos no se toca nada (un doble toque cerraba el menú recién abierto)
  const el = p.el && p.hecho ? p.el() : null; if (el && (el === t || el.contains(t))) { if (p.toca && (e.type === 'click' || e.type === 'pointerup')) { if (!T2.tocado && p.alTocar) p.alTocar(); T2.tocado = true; } return; }
  if (p.permitir && t.closest(p.permitir)) return;
  e.stopImmediatePropagation(); e.preventDefault();
}, { capture: true, passive: false }));
// En el tutorial de inicio el equipo no puede caer: todo sale siempre igual.
setInterval(() => { const T2 = window.tuto; if (T2 && T2.activo && T2.k === 'inicio' && typeof E !== 'undefined' && E.profMax < 6) E.equipo.forEach( /* solo en las primeras fases: dejando el tutorial sin tocar, el equipo era inmortal para siempre */(id) => { const c = E.cr[id]; if (c && c.vida < st(c).vida * 0.7) c.vida = st(c).vida; }); }, 200);
const ORDEN_TUTOS = ['mejoras', 'hab', 'dex', 'jardin', 'misiones', 'evo', 'cubo', 'mapa', 'arcon', 'maz', 'aldea'];
const tutoListo = (q) => q === 'evo' ? E.equipo.some((id) => evoLista(E.cr[id])) : nivDesb(q);
window.tuto = { activo: false, i: 0, k: 'inicio' };
function empezarTutorial(k = 'inicio') { if (k === 'inicio' ? E.tutoHecho : (E.tutos || {})[k]) return; if (k === 'inicio' && window.MOVIL && (document.querySelector('body > .registro') || (window.registrosPendientes && window.registrosPendientes()))) return; /* con la tarjeta de registro en pantalla espera (lo arranca el vigilante al irse) */ window.tuto = { activo: true, i: 0, k }; setTimeout(pintarTutorial, k === 'inicio' ? 1500 : 300); }
function acabarTutorial() { const T2 = window.tuto; T2.activo = false; T2.fin = Date.now(); if (T2.k === 'inicio') E.tutoHecho = true; else (E.tutos = E.tutos || {})[T2.k] = 1; sucio = true; pintarTutorial(); }
function pintarTutorial() {
  let d = document.getElementById('tuto'), aro = document.getElementById('tutoAro'); const T2 = window.tuto;
  if (!T2.activo) { if (d) d.remove(); if (aro) aro.remove(); apartaCofres(); if (document.body.classList.contains('con-tuto')) { document.body.classList.remove('con-tuto'); if (panelAbierto) { if (window.ajustarMenu) window.ajustarMenu(); setTimeout(() => { if (panelAbierto) pintarPanel(); }, 60); } } return; }
  const L = TUTOS[T2.k], p = L[T2.i]; if (!d) { d = document.createElement('div'); d.id = 'tuto'; document.body.append(d); }
  if (!aro) { aro = document.createElement('div'); aro.id = 'tutoAro'; document.body.append(aro); }
  if (p.ini) p.ini(T2); T2.t0 = Date.now(); T2.tocado = false; T2.visto = 0;
  d.innerHTML = `<b>${p.t}</b><div>${p.d}</div><div class="tuto-pie"><small>${T2.i + 1} / ${L.length}</small><span>${p.boton || !window.MOVIL || !p.el ? ` <button data-a="sig">${p.boton || 'Siguiente'}</button>` : ''}</span></div>`;
  d.onclick = (e) => { const a = e.target && e.target.dataset && e.target.dataset.a; if (!a) return; sigTutorial(); };
  colocarTutorial(); setTimeout(colocarTutorial, 120); setTimeout(colocarTutorial, 450); /* el menú se recoloca al aparecer la caja: el aro se vuelve a medir enseguida */
}
// Un paso con botonTras enseña «Siguiente» si pasados esos segundos aún no se ha hecho (para que nunca se quede atascado).
function sigTutorial() { const T2 = window.tuto; if (T2.pausa) return; if (T2.i >= TUTOS[T2.k].length - 1) return acabarTutorial();
  // un respiro entre pasos: se ve lo que acaba de pasar antes de la siguiente orden
  T2.pausa = true; const d = document.getElementById('tuto'), aro = document.getElementById('tutoAro'); if (d) d.classList.add('oculto'); if (aro) aro.style.display = 'none';
  setTimeout(() => { T2.pausa = false; if (!T2.activo) return; T2.i++; pintarTutorial(); const d2 = document.getElementById('tuto'); if (d2) d2.classList.remove('oculto'); }, 650); } /* respiro corto: con más se notaba parado */
// Cada cuarto de segundo: el aro sigue a lo señalado, la caja se aparta de ello y el paso avanza si ya se hizo.
function colocarTutorial() {
  if (window.tuto && window.tuto.pausa) return; // entre dos pasos no se recoloca nada
  const T2 = window.tuto, d = document.getElementById('tuto'), aro = document.getElementById('tutoAro'); if (!T2.activo || !d || !aro) return;
  const p = TUTOS[T2.k][T2.i], el = p.el && p.el(), r = el && el.getBoundingClientRect(), H = window.innerHeight;
  if (el && r && r.width && el.closest('#panel') && !T2.visto) { const pr = document.getElementById('panel').getBoundingClientRect(); if (r.bottom > Math.min(H, pr.bottom) - 4 || r.top < pr.top) { T2.visto = 1; el.scrollIntoView({ block: 'center' }); } } /* si queda fuera del trozo visible del menú, se lleva a la vista */ // si queda fuera de la vista, se lleva a ella
  if (r && r.width) { const m = 6; Object.assign(aro.style, { display: 'block', left: r.left - m + 'px', top: r.top - m + 'px', width: r.width + 2 * m + 'px', height: r.height + 2 * m + 'px' }); } else aro.style.display = 'none';
  { const enMenu = document.body.classList.contains('menu-lleno'), antes = document.body.classList.contains('con-tuto') + document.body.style.getPropertyValue('--tutoH'); document.body.classList.toggle('con-tuto', enMenu); if (enMenu) document.body.style.setProperty('--tutoH', (d.offsetHeight + 16) + 'px'); if (antes !== document.body.classList.contains('con-tuto') + document.body.style.getPropertyValue('--tutoH') && window.ajustarMenu) { window.ajustarMenu(); if (pest === 'mejoras') setTimeout(() => { if (panelAbierto) pintarPanel(); }, 60); } } /* el menú se reajusta al hueco que deja la caja */ // con un menú abierto, el menú acaba encima de la caja del tutorial
  if (window.MOVIL) { /* la caja va siempre arriba: bajo la barra de menús (con un menú abierto, el menú empieza debajo de ella) y, en combate, bajo la fila de la fase; espera a que se vaya la tarjeta de la Kizunadex y los cofres bajan para dejarle sitio */
    const enMenu = document.body.classList.contains('menu-lleno'), nav = document.getElementById('pestanas'), fila = document.getElementById('mZona'), cof = document.getElementById('cofresM');
    let y0 = Math.round(enMenu || !fila ? (nav ? nav.getBoundingClientRect().bottom : 64) + 2 : fila.getBoundingClientRect().bottom + 6);
    if (!enMenu) for (const id of ['mOro', 'bJardinM', 'mBarra']) { const o = document.getElementById(id); if (o && o.offsetParent) { const ro = o.getBoundingClientRect(); if (ro.height && ro.top < y0 + 40) y0 = Math.max(y0, Math.round(ro.bottom + 6)); } } /* debajo de todo lo de arriba (el botón del jardín va en una segunda fila) */
    { const bh = d.offsetHeight || 90; if (r && r.width && !(el.closest && el.closest('#cofresM')) && r.bottom > y0 && r.top < y0 + bh) y0 = Math.round(r.bottom + 10); } /* nunca tapa lo señalado: se pone justo debajo (los cofres no cuentan: son ellos los que bajan) */
    d.style.setProperty('bottom', 'auto', 'important'); d.style.setProperty('top', y0 + 'px', 'important'); d.style.visibility = document.querySelector('body > .registro') ? 'hidden' : '';
    apartaCofres();
    if (el && r && r.width) { const r2 = el.getBoundingClientRect(), m = 6; Object.assign(aro.style, { display: r2.width ? 'block' : 'none', left: r2.left - m + 'px', top: r2.top - m + 'px', width: r2.width + 2 * m + 'px', height: r2.height + 2 * m + 'px' }); } /* medido otra vez: el menú se acaba de mover para dejar sitio a la caja */
    return; }
  d.style.top = ''; d.style.bottom = ''; const bh = d.offsetHeight || 90, t0 = d.getBoundingClientRect().top, tapa = r && r.width && r.bottom > t0 && r.top < t0 + bh; /* solo se aparta si de verdad tapa lo señalado */ d.style.top = tapa ? Math.round(r.bottom + 10) + 'px' : ''; d.style.bottom = tapa ? 'auto' : ''; if (tapa && r.bottom + 10 + bh > H - 60) d.style.top = Math.max(4, Math.round(r.top - bh - 10)) + 'px'; // arriba, donde los cofres; si eso tapa lo señalado, se baja
}
/* Los cofres bajan si su sitio lo ocupa la tarjeta de la Kizunadex o la caja del tutorial: quedan justo debajo, centrados. */
function apartaCofres() { const cof = document.getElementById('cofresM'); if (!cof || !window.MOVIL) return; cof.style.translate = ''; if (document.body.classList.contains('menu-lleno')) return; /* translate y no transform: transform lo pone ajustarCofres */ const rc = cof.getBoundingClientRect(); if (!rc.height) return; let fin = 0; for (const o of [document.querySelector('body > .registro'), document.getElementById('tuto')]) { if (!o || o.style.visibility === 'hidden' || o.classList.contains('oculto')) continue; const ro = o.getBoundingClientRect(); if (ro.height && ro.top < rc.bottom + 4) fin = Math.max(fin, ro.bottom + 8); } if (fin > rc.top) cof.style.translate = `0 ${Math.round(fin - rc.top)}px`; }
setInterval(() => { const T2 = window.tuto; if (!T2.activo) { apartaCofres();
    if (window.ESPERA_TOQUE) return; // en la portada no empieza ningún tutorial
    if (!E.tutoHecho) { if (E.profMax > 20) { E.tutoHecho = true; return; } if (E.equipo.length && S.fase !== 'elegir' && S.fase !== 'nacer' && !S.duelo && Date.now() - (T2.fin || 0) > 3000 && !document.querySelector('body > .registro, .vuelta') && !(window.registrosPendientes && window.registrosPendientes())) empezarTutorial('inicio'); return; } /* tras la tarjeta de registro: con ella en pantalla la caja se ocultaba y el primer mensaje no se llegaba a ver */ // si la app se cerró en pleno tutorial de inicio, vuelve a empezar (antes no salía ningún tutorial más)
    if (!E.equipo.length || S.fase === 'elegir' || S.fase === 'nacer' || S.duelo || Date.now() - (T2.fin || 0) < 1500 || (window._vuelaHasta || 0) > Date.now() || (window._vuelaPend && window._vuelaPend())) return; /* ni mientras el icono del menú nuevo vuela a la barra */ /* nada más abrirse algo salta su tutorial */
    if (S.eclosion || document.querySelector('body > .registro, .vuelta') || (window.registrosPendientes && window.registrosPendientes())) return; /* sin eclosión ni tarjeta de registro en pantalla; el jefe ya no lo retrasa (el combate se para mientras el tutorial pide tocar algo) */
    E.tutos = E.tutos || {}; if (E.tutos.const) E.tutos.mejoras = 1;
    if (E.tutosV !== 2) { E.tutosV = 2; for (const k of ORDEN_TUTOS) if (nivDesb(k) && k !== 'mejoras') E.tutos[k] = 1; } // partidas de antes: no repetir lo que ya conocían
    const k = ORDEN_TUTOS.find((q) => tutoListo(q) && !E.tutos[q]); if (k) { if (panelAbierto && k !== 'arcon') return; /* espera a que cierres el menú (antes te lo cerraba de golpe) */ empezarTutorial(k); } return; }
  const p = TUTOS[T2.k][T2.i]; if (p.hecho && p.hecho(T2)) return sigTutorial(); if (!p.boton && Date.now() - T2.t0 > (p.botonTras || 60) * 1000) { /* red de seguridad: ningún paso se queda sin salida (a los 60 s sale «Siguiente» aunque el paso no lo tuviera previsto) */ const d = document.getElementById('tuto'); if (d && !d.querySelector('[data-a=sig]')) d.querySelector('.tuto-pie span').innerHTML = '<button data-a="sig">Siguiente</button>'; } colocarTutorial(); }, 250);
// Aviso, una vez por forma, cuando un Kizuna ya tiene nivel para evolucionar pero le falta algo: así se sabe qué buscar.
setInterval(() => { if (typeof E === 'undefined' || !E.equipo || typeof requisitosEvo !== 'function' || window.ESPERA_TOQUE || (window.tuto && window.tuto.activo)) return;
  for (const id of E.equipo) { const c = E.cr[id], q = c && requisitosEvo(c); if (!q || !q.okNivel || (q.okAfin && q.okPiedra) || c.avEvo === c.etapa || (!q.okAfin && !nivDesb('jardin'))) continue; c.avEvo = c.etapa; /* sin jardín abierto aún no hay cómo subir la amistad: espera */
    const falta = [!q.okAfin ? `amistad (♥ ${q.afinidad}: mímalo en el jardín)` : '', !q.okPiedra ? `una piedra de ${ELEMENTOS[elemDe(c)].nombre} (la sueltan los jefes)` : ''].filter(Boolean).join(' y ');
    aviso(`Para evolucionar, a ${nombreDe(c)} le falta ${falta}`, '#ffd36b'); break; } }, 3000);
// Atascado: a la segunda derrota seguida en la misma fase, una pista concreta de cómo hacerse más fuerte, y el botón de ese menú late (como los menús nuevos).
{ const f = derrota; derrota = function () { const r = f.apply(this, arguments); try {
    if (S.duelo || S.modoLiga) return r; const at = (window._atasco = window._atasco && window._atasco.p === E.prof ? window._atasco : { p: E.prof, n: 0 }); at.n++; if (at.n < 2 || at.dicho) return r; at.dicho = 1;
    const mejorObj = E.equipo.some((id) => { const c = E.cr[id]; return E.inv.some((it) => (it.nivel || 1) <= c.nivel && (!c.eq[it.tipo] || it.poder > c.eq[it.tipo].poder)); });
    const estrella = desbloqueada('mejoras') && NODOS.some((n) => abiertoNodo(n) && nivelNodo(n) < n.max && costeNodo(n) <= E.oro);
    const hab = desbloqueada('hab') && E.equipo.some((id) => { const c = E.cr[id]; return (HABS[elemDe(c)] || []).some((d) => (E.runas[elemDe(c) + ':' + d.k] || 0) >= 1 + Math.floor(rangoHab(c, d.k) / 10) && rangoHab(c, d.k) < RANGO_MAX); });
    const evo = E.equipo.some((id) => evoLista(E.cr[id]));
    const [txt, k] = evo ? ['Pista: uno de tus Kizuna puede evolucionar. Abre su ficha.', 'equipo'] : mejorObj ? ['Pista: tienes objetos mejores en la mochila. Abre la ficha de tu Kizuna y póntelos.', 'equipo'] : estrella ? ['Pista: tienes oro para encender estrellas en Constelaciones.', 'mejoras'] : hab ? ['Pista: tienes runas para subir habilidades.', 'hab'] : desbloqueada('mapa') ? ['Pista: vuelve a una fase anterior en el Mapa para entrenar y juntar oro.', 'mapa'] : ['Pista: deja que tu equipo entrene un poco: cada combate da experiencia y oro.', null];
    setTimeout(() => aviso(txt, '#ffd36b'), 1200); if (k && E.desb) { E.desb[k] = 2; sucio = true; }
  } catch (e) {} return r; }; }
{ const f = nuevaPlanta; nuevaPlanta = function (p) { if (window._atasco && p !== window._atasco.p) window._atasco = null; return f.apply(this, arguments); }; }
