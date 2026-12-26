// Progreso a largo plazo: nivel del cubo (sus funciones se abren al subirlo) y nivel de los objetos a la vista.

// ---------- cubo con nivel ----------
{ const cuboAntes = pCubo; pCubo = function () {
  const C = E.cubo, abre = (k) => C.nv >= (NV_CUBO[k] || 1);
  if (!abre(cuboModo)) cuboModo = 'obj';
  const r = cuboAntes();
  // botones de modo: los que aún no se pueden usar salen con candado y el nivel que piden
  const nombres = { Objetos: 'obj', Runas: 'runa', Materiales: 'mat', Mejorar: 'nivel', Romper: 'romper' };
  r[0].querySelectorAll('button').forEach((b) => { const k = nombres[b.textContent]; if (k && !abre(k)) { b.disabled = true; b.classList.add('bloq'); b.textContent = junta(`🔒 ${b.textContent} · nv ${NV_CUBO[k]}`); b.title = `Se abre con el cubo a nivel ${NV_CUBO[k]}`; } });
  const cab = h('div', { class: 'cubo-nv' }, h('b', null, `Cubo · nivel ${C.nv}`), medidor(C.xp / xpCubo(C.nv), '#c8a0ff'), h('small', { class: 'tenue' }, `Sube usándolo: sintetizar, romper, runas, materiales y mejorar. +${Math.round((bonoCubo() - 1) * 100)} % al oro de romper.`));
  return [cab, ...r];
}; }

// ---------- nivel de los objetos ----------
// Cada objeto tiene el nivel de la fase donde cayó (más poder cuanto más alto) y su mejora +1 a +10 del cubo.
{ const titulo = (it) => `${it.nombre}\nNivel de objeto ${it.nivel || 1}${nivelObj(it) > 1 ? ' · mejora +' + (nivelObj(it) - 1) : ''} · ${RAREZAS[it.r].nombre}`;
  const iconoAntes = iconoObjeto; iconoObjeto = function (it) { const n = iconoAntes(it); if (it && n && n.setAttribute) { n.dataset.nvo = it.nivel || 1; } return n; };
  // el número de nivel del objeto se pinta en la esquina de cada casilla
  let pend = false; new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; document.querySelectorAll('#panel [data-nvo]').forEach((ic) => { const c = ic.closest('.obj'); if (!c || c.querySelector('.nvo')) return; const t = document.createElement('small'); const sel = typeof selId !== 'undefined' && E.cr[selId]; t.className = 'nvo' + (sel && +ic.dataset.nvo > sel.nivel ? ' alto' : ''); t.textContent = (window.MOVIL ? '' : 'Nv. ') + ic.dataset.nvo; c.append(t); }); }); }).observe(document.getElementById('panel'), { childList: true, subtree: true });
  window.tituloObjeto = titulo;
}

// ---------- dificultades (como en TBH: al terminar los 10 actos se abre la siguiente) ----------
const DIFS = [{ n: 'Normal', col: '#c8c0b0' }, { n: 'Difícil', col: '#7fd4ff' }, { n: 'Infernal', col: '#ff6a4a' }, { n: 'Hardcore', col: '#ff2a5a' }];
const FIN_DIF = ZONAS.length * PLANTAS_POR_ZONA - 1; // última fase del acto 10
E.dif = E.dif || 0; E.difMax = E.difMax || 0; E.profD = E.profD || {};
{ const f = premioFase; premioFase = function (d) { const r = f(d); if (d === FIN_DIF && E.dif === E.difMax && E.difMax < DIFS.length - 1) { E.difMax++; aviso(`¡Dificultad ${DIFS[E.difMax].n} desbloqueada! Cámbiala en el mapa.`, DIFS[E.difMax].col); } return r; }; }
function cambiarDificultad(k) {
  if (k === E.dif || k > E.difMax) return; if (S.duelo || S.modoLiga) return aviso('Termina antes el combate de la Liga o de la mazmorra', '#ff8a7a'); /* el botón no hacía nada y no decía por qué */ actoSel = mapaTop = null; /* el mapa pasa al acto de esa dificultad */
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
const USOS_MAZ = 3, oroFund = (nv) => Math.round(Math.max(1500 * Math.pow(nv, 1.7) * (1 + (E.dif || 0)), oroFaseRef() * Math.min(3, 0.5 + 0.1 * nv))); /* sigue al oro de las fases: desde que se abre tras el acto 10, daba 3.000 cuando una fase da 17 millones */
E.maz2 = E.maz2 || { dia: '', usos: {}, nv: { oro: 1, rec: 1 }, max: { oro: 1, rec: 1 } }; E.maz2.nv.jefe = E.maz2.nv.jefe || 1; E.maz2.max.jefe = E.maz2.max.jefe || 1;
const hoyMaz = () => window.DIA_SIM != null ? 'd' + window.DIA_SIM : diaLocal(); // DIA_SIM: días de juego en las simulaciones
const usosMaz = (k) => { if (E.maz2.dia !== hoyMaz()) { E.maz2.dia = hoyMaz(); E.maz2.usos = {}; } return k === 'jefe' ? 99 : USOS_MAZ - (E.maz2.usos[k] || 0); }; // la Guarida no tiene límite diario: la limita la llave
function entrarMazmorra(k) {
  if (S.duelo || S.modoLiga || S.fase === 'elegir' || S.fase === 'nacer' || usosMaz(k) <= 0) return;
  if (k === 'jefe') { if ((E.materiales.llave || 0) < 1) return aviso('No tienes llaves de jefe'); E.materiales.llave--; E.llaveEnUso = 1; /* si se cierra la app en pleno duelo, se devuelve al volver */ const ln = elige(zonaDe(Math.min(FIN_DIF, Math.max(0, E.prof - 1))).salvajes), nvj = Math.max(5, nivelProf(E.prof) + 3 + 3 * E.maz2.nv.jefe);
    return retar({ maz: k, nivelMaz: E.maz2.nv.jefe, nombre: MAZMORRAS[k].n, elo: 0, jefeLinea: ln, equipo: [{ linea: ln, nivel: nvj, genes: { vida: 25, atq: 12, def: 12, vel: 4 } }] }); }
  const nv = E.maz2.nv[k], lineas = zonaDe(Math.min(FIN_DIF, (nv - 1) * 8)).salvajes, niv = 4 + 4 * nv + 50 * (E.dif || 0);
  const j = { maz: k, nivelMaz: nv, nombre: MAZMORRAS[k].n, elo: 0, equipo: [0, 1, 2].map((i) => ({ linea: lineas[i % lineas.length], nivel: niv, genes: { vida: 4 + nv, atq: 4 + nv, def: 4 + nv, vel: 2 + Math.floor(nv / 2) } })) };
  E.maz2.usos[k] = (E.maz2.usos[k] || 0) + 1; E.maz2.enUso = k; /* la entrada se gasta al entrar (antes al acabar: recargando a media pelea no se gastaba) */
  retar(j);
}
/* El móvil cerró el juego a media Fundición o Santuario: se devuelve la entrada, una vez al día por mazmorra (más, y cerrando y abriendo no se perdería nunca). La Guarida devuelve su llave aparte. */
{ const m = E.maz2, k = m && m.enUso; if (k) { m.enUso = 0; usosMaz(k); m.dev = m.dev && m.dev.dia === m.dia ? m.dev : { dia: m.dia }; if (!m.dev[k] && m.usos[k] > 0) { m.dev[k] = 1; m.usos[k]--; } } }
{ const f = finDuelo; finDuelo = function (gano) { E.llaveEnUso = 0; if (E.maz2) E.maz2.enUso = 0;
  const j = S.duelo; if (!j || !j.maz) return f(gano);
  S.duelo = null; const k = j.maz, nv = j.nivelMaz;
  if (gano) {
    if (k === 'jefe') { const ln = j.jefeLinea, tenia = Object.values(E.cr).some((x) => x.linea === ln); if (tenia && Math.random() < 0.5) { const it = forzarRareza(nivelProf(E.prof), Math.min(RAREZAS.length - 1, 2 + Math.floor(nv / 2)), Math.random() < 0.5 ? 'anillo' : 'colgante'); aMochila(it); aviso(`Guarida del Jefe: ${it.nombre}`, RAREZAS[it.r].color); } else if (E.equipo.length >= huecosEquipo() && E.caja.length >= MAX_CAJA) { E.materiales.llave = (E.materiales.llave || 0) + 1; aviso('El jardín está lleno: te devuelvo la llave', '#ff8a7a'); } else { const nueva = E.dex[ln + ':0'] !== 2 /* antes de crearlo, que ya lo apunta */, c = crearCriatura(ln, nivelCompi()); (E.equipo.length < huecosEquipo() ? E.equipo : E.caja).push(c.id); aviso(`¡Has capturado a ${nombreDe(c)}!`, ELEMENTOS[elemDe(c)].color); if (nueva && typeof mostrarRegistro === 'function') { S.nace = ln; mostrarRegistro(); } } }
    else if (k === 'oro') { const o = oroFund(nv); E.oro += o; aviso(`${MAZMORRAS[k].n} nv. ${nv}: +${fmt(o)} oro`, MAZMORRAS[k].col); }
    else { const M = E.materiales; M.polvo = (M.polvo || 0) + 4 + 2 * nv; M.escama = (M.escama || 0) + 1 + Math.floor(nv / 2); M.nucleo = (M.nucleo || 0) + Math.floor(nv / 3); for (let i = 0; i < 1 + Math.floor(nv / 3); i++) darRuna(); aviso(`${MAZMORRAS[k].n} nv. ${nv}: materiales y runas`, MAZMORRAS[k].col); }
    if (nv >= E.maz2.max[k]) E.maz2.max[k] = nv + 1;
  } else aviso(`Has perdido en ${MAZMORRAS[k].n} nv. ${nv}`, '#ff8a7a');
  E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; }); sigueFase(); sucio = true; // vuelve al camino donde estaba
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
    const mov = window.MOVIL, premio = k === 'oro' ? `+${fmt(oroFund(nv))} oro` : k === 'rec' ? [`${4 + 2 * nv} polvo`, `${1 + Math.floor(nv / 2)} ${nv < 2 ? 'escama' : 'escamas'}`, nv >= 3 ? `${Math.floor(nv / 3)} ${nv < 6 ? 'núcleo' : 'núcleos'}` : null, `${1 + Math.floor(nv / 3)} ${nv < 3 ? 'runa' : 'runas'}`].filter(Boolean).join(' · ') : null;
    return h('div', { class: 'maz', style: `border-color:${M.col};--ct:${M.col}` }, mov ? h('img', { class: 'maz-ico', src: { oro: ICO_SVG.moneda, rec: 'iconos/materiales/nucleo.png', jefe: ICO_SVG.calavera }[k], alt: '' }) : null, h('b', { style: `color:${M.col}` }, M.n), h('small', { class: 'tenue' }, M.desc + (k === 'jefe' ? '' : ` · entradas hoy: ${u} / ${USOS_MAZ}`)), mov && premio ? h('small', { class: 'maz-premio' }, `Premio del nivel ${nv}: `, h('b', null, premio)) : null,
      k === 'jefe' ? h('div', { class: 'fila' }, h('small', null, `Llaves: ${E.materiales.llave || 0} · fragmentos de alma: ${E.materiales.alma || 0} / ${fragLlave()}`), h('button', { disabled: (E.materiales.alma || 0) < fragLlave(), onclick: () => { fabricarLlave(); pintarPanel(); } }, 'Fabricar llave')) : null,
      h('div', { class: 'fila' }, h('button', { disabled: nv <= 1, onclick: () => { E.maz2.nv[k]--; pintarPanel(); } }, mov ? h('img', { class: 'ico-btn', src: ICO_SVG.izq, alt: 'Nivel anterior' }) : '◀'), h('b', null, `Nivel ${nv}`), h('button', { disabled: nv >= E.maz2.max[k], onclick: () => { E.maz2.nv[k]++; pintarPanel(); } }, mov ? h('img', { class: 'ico-btn', src: ICO_SVG.der, alt: 'Nivel siguiente' }) : '▶'),
        (() => { const sinLlave = k === 'jefe' && !(E.materiales.llave > 0); return h('button', { class: u > 0 && !sinLlave ? 'activo' : '', disabled: u <= 0 || !!S.duelo || !!S.modoLiga || sinLlave, onclick: () => entrarMazmorra(k) }, sinLlave ? 'Sin llave' : u <= 0 ? 'Mañana' : S.duelo || S.modoLiga ? 'Luchando' : 'Entrar'); })())); }))].filter(Boolean);
}; }
// La mazmorra se abre en la constelación del Explorador, justo después del mapa.
if (!MEJORAS.some((m) => m.id === 'desb_maz')) MEJORAS.push({ id: 'desb_maz', nombre: 'Mazmorras', desc: 'Desbloquea las mazmorras del mapa (oro y recursos)', max: 1 });

// ---------- música de fondo: la melodía de la intro sigue sonando en bucle durante el juego ----------
// (en el móvil no puede sonar hasta el primer toque; por eso espera a que haya habido uno)
{ let tocado = false; ['pointerdown', 'touchend', 'keydown'].forEach((t) => document.addEventListener(t, () => { tocado = true; }, { capture: true, passive: true }));
  setInterval(() => { if (!tocado || E.mudo || S.fase === 'nacer' || S.eclosion) return; if (!musica || musica.parado) { musica = null; musicaIntro(); } }, 3000); }

// ---------- almacenes: runas y materiales tienen tope; se amplían (caro) en la constelación ----------
const capRunas = () => 40 + 30 * mej('alm_runas');            // total de runas (antes 20: con tres Kizuna de tipos distintos hay 30 runas diferentes y no cabía ni una de cada)
const capMat = () => mej('alm_mat') > 0 ? 60 + 60 * (mej('alm_mat') - 1) : 30;                   // de cada material
const capPiedras = () => 3 + 3 * mej('alm_mat');                                                  // de cada tipo de piedra
const capIncub = () => 2 + mej('alm_mat');
if (!E.almV) { // partidas que ya existían: se regala el almacén justo para lo que ya tienen
  E.almV = 1; E.mejoras = E.mejoras || {}; const tr = Object.values(E.runas).reduce((a, b) => a + b, 0), tm = Math.max(0, ...Object.values(E.materiales || {}));
  if (tr > 40) E.mejoras.alm_runas = Math.max(E.mejoras.alm_runas || 0, Math.ceil((tr - 40) / 30));
  if (tm > 30) E.mejoras.alm_mat = Math.max(E.mejoras.alm_mat || 0, 1 + Math.ceil(Math.max(0, tm - 60) / 60));
}
// Arcón de runas y materiales (E.arconR y E.arconM; las piedras van como «piedra:fuego»). Se amplía con la misma estrella que los huecos del arcón.
E.arconR = E.arconR || {}; E.arconM = E.arconM || {};
const capArconR = () => 40 + 15 * Math.min(15, mej('arconEsp')), capArconM = (k) => (k.startsWith('piedra:') ? 10 + 3 * Math.min(15, mej('arconEsp')) : 60 + 30 * Math.min(15, mej('arconEsp')));
const totRunas = (o) => Object.values(o).reduce((a, b) => a + b, 0);
/* Pasa n (o todas las que quepan) de un sitio a otro; devuelve cuántas se han movido. */
function moverRuna(k, n, alArcon) { const de = alArcon ? E.runas : E.arconR, a = alArcon ? E.arconR : E.runas, m = Math.max(0, Math.min(n, de[k] || 0, (alArcon ? capArconR() : capRunas()) - totRunas(a))); if (m) { de[k] -= m; a[k] = (a[k] || 0) + m; sucio = true; } return m; }
function moverMat(k, n, alArcon) { const pie = k.startsWith('piedra:'), suyo = pie ? E.piedras : E.materiales, q = pie ? k.slice(7) : k, cabe = alArcon ? capArconM(k) - (E.arconM[k] || 0) : (pie ? capPiedras() : capMat()) - (suyo[q] || 0), m = Math.max(0, Math.min(n, alArcon ? suyo[q] || 0 : E.arconM[k] || 0, cabe)); if (m) { suyo[q] = (suyo[q] || 0) + (alArcon ? -m : m); E.arconM[k] = (E.arconM[k] || 0) + (alArcon ? m : -m); sucio = true; } return m; }
/* En Habilidades: si en el arcón hay runas de ese tipo, un botón las trae sin tener que ir a buscarlas. */
function traerRunas(el) { const ks = Object.keys(E.arconR).filter((k) => k.startsWith(el + ':') && E.arconR[k] > 0), n = ks.reduce((t, k) => t + E.arconR[k], 0); return n ? h('button', { class: 'traer-runas', onclick: () => { let m = 0; for (const k of ks) m += moverRuna(k, 999, false); aviso(m ? `${m} ${m === 1 ? 'runa traída' : 'runas traídas'} del arcón` : 'No caben más runas en la mochila', m ? '#8fffb0' : '#ffb070'); pintarPanel(); } }, `Traer del arcón ${n} ${n === 1 ? 'runa' : 'runas'} de ${ELEMENTOS[el].nombre}`) : null; }
{ let avisado = 0; setInterval(() => { // lo que no cabe va al arcón (si ya está abierto) y, si tampoco cabe allí, se convierte en oro
  { const q = (E.sinVender || 0) - Date.now(); if (q > 0 && q <= 600000) return; } /* recién reseteadas las estrellas: diez minutos para volver a ampliar el almacén antes de vender nada */
  let oro = 0; const que = new Set(), vende = (q, n, v) => { que.add(q); oro += Math.round(n * v * nivelProf(E.prof)); }, tot = Object.values(E.runas).reduce((a, b) => a + b, 0); let sobra = tot - capRunas();
  if (sobra > 0) for (; sobra > 0; sobra--) { /* de una en una: primero las que no usa nadie y, entre las demás, la que más le sobra a quien la usa (lo que pasa de su próxima subida). Antes se iba el montón más pequeño: justo las que menos tenías */ const k = Object.keys(E.runas).filter((x) => E.runas[x] > 0).sort((a, b) => utilRuna(a) - utilRuna(b) || sobraRuna(b) - sobraRuna(a) || E.runas[b] - E.runas[a])[0]; if (!k) break; if (utilRuna(k) && nivDesb('arcon') && moverRuna(k, 1, true)) continue; E.runas[k]--; vende('runas', 1, 50); }
  for (const k in E.materiales) { let x = E.materiales[k] - capMat(); if (x > 0 && nivDesb('arcon')) x -= moverMat(k, x, true); if (x > 0) { E.materiales[k] -= x; vende('materiales', x, 20); } }
  for (const k in E.piedras) { let x = E.piedras[k] - capPiedras(); if (x > 0 && nivDesb('arcon')) x -= moverMat('piedra:' + k, x, true); if (x > 0) { E.piedras[k] -= x; vende('piedras', x, 200); } }
  { const x = (E.incubadoras || 0) - capIncub(); if (x > 0) { E.incubadoras -= x; vende('incubadoras', x, 300); } }
  if (oro) { E.oro += oro; if (Date.now() > avisado) { avisado = Date.now() + (window.MOVIL ? 300000 : 20000); const l = [...que], u = l.pop(); aviso(`Sin sitio para más ${l.length ? l.join(', ') + ' ni ' : ''}${u}: +${fmt(oro)} de oro. Amplía el Almacén.`, '#ffb070'); /* dice qué sobra: con una incubadora de más hablaba de runas */ } }
}, 1000); }

// ---------- inventario con tres vistas: equipo, runas y materiales (todo lo que tienes, a la vista) ----------
{ const eqAntes = pEquipo; pEquipo = function () {
  const r = eqAntes(); const i = r.findIndex((n) => n && n.querySelector && (n.classList.contains('inv10') || n.querySelector('.inv10'))); if (i < 0) return r;
  const casilla2 = (src, n, titulo, fallback, acciones, rapido) => { const d = h('div', { class: 'obj especial', title: titulo, onclick: () => { if (window.MOVIL && moverVarios && rapido) { rapido(); return pintarPanel(); } if (window.MOVIL && typeof verInfo === 'function') verInfo(d, titulo, acciones); } }); /* en el móvil no hay título al pasar el ratón: se enseña en una ficha */ if (src) { const im = new Image(); im.src = src; im.onerror = () => { im.replaceWith(fallback ? fallback() : ''); }; d.append(im); } else if (fallback) d.append(fallback()); d.append(h('b', { class: 'cnt' }, fmt(n))); return d; };
  if (window.MOVIL) return [...r.slice(0, i), ...bolsaMovil(E.cr[selId], r[i], casilla2)];
  // Un solo inventario: objetos, y debajo las runas y los materiales que tienes (sin subpestañas)
    const ks = Object.keys(E.runas).filter((k) => E.runas[k] > 0).sort();
    const gRunas = ks.length ? h('div', { class: 'rejilla inv10' }, ks.map((k) => { const [el, hk] = k.split(':'), d = (HABS[el] || []).find((x) => x.k === hk); return casilla2(icoRuna(el, hk), E.runas[k], `${d ? d.nombre : k}\n${ELEMENTOS[el].nombre} · tienes ${E.runas[k]}` + (d && d.et ? `\nEnseña la habilidad: ${d.et}\nSe gasta en Habilidades, en un Kizuna de ${ELEMENTOS[el].nombre}` : ''), () => { const c = lienzo(40, 40); pintarRuna(c.getContext('2d'), 20, 20, 36, el, hk); return c; }); })) : null;
  const M = E.materiales, l = [];
  const USO = { polvo: 'En el Cubo (Materiales): 25 dan una incubadora. Sale al liberar Kizuna y al romper objetos.', escama: 'En el Cubo (Materiales): 5 dan una piedra de evolución. La sueltan los jefes.', nucleo: 'En el Cubo (Materiales): 3 dan una runa. A veces la sueltan los jefes.', alma: 'Juntando varios se fabrica una llave de jefe (Mapa, Mazmorras).', llave: 'Abre la Guarida del Jefe: lucha contra él y puedes capturarlo.' };
  for (const k of Object.keys(MATERIALES)) if (M[k]) l.push(casilla2(`iconos/materiales/${k}.png`, M[k], `${MATERIALES[k].nombre}\nTienes ${M[k]} de ${capMat()}` + (USO[k] ? '\n' + USO[k] : '')));
  if (E.incubadoras) l.push(casilla2((window.MOVIL && ICO_SVG.incubadora) || 'iconos/incubadora.png', E.incubadoras, `Incubadora\nPara criar en el jardín · tienes ${E.incubadoras} de ${capIncub()}`));
  for (const el of Object.keys(ELEMENTOS)) if (E.piedras[el]) l.push(casilla2(`iconos/piedras/${el}.png`, E.piedras[el], `Piedra de evolución de ${ELEMENTOS[el].nombre}\nTienes ${E.piedras[el]} de ${capPiedras()}\nHace evolucionar a un Kizuna de ${ELEMENTOS[el].nombre} que tenga el nivel y la amistad (botón Evolucionar de su ficha).`));
  const nR = Object.values(E.runas).reduce((a, b) => a + b, 0);
  const cS = E.cr[selId], nMej = cS ? mejorasMochila(cS).length : 0, nSob = E.inv.length >= huecosMochila() * 0.7 ? sobrantesMochila().length : 0;
  r.splice(i, 1, h('h3', { class: 'cab-inv' + (window.MOVIL && nMej && nSob ? ' dos' : '') }, h('span', null, 'Inventario'), window.MOVIL && nMej ? h('button', { class: 'poner-mejor', onclick: () => { ponerLoMejor(cS); pintarPanel(); } }, `Ponerse lo mejor (${nMej})`) : null, window.MOVIL && nSob ? h('button', { class: 'vender-sobra', onclick: () => { venderSobrantes(); pintarPanel(); } }, `Vender lo que sobra (${nSob})`) : null), r[i], h('h3', { class: 'cab-inv' }, `Runas ${nR}/${capRunas()}`), gRunas || h('p', { class: 'tenue mini' }, 'Aún no tienes runas.'), h('h3', { class: 'cab-inv' }, 'Materiales'), l.length ? h('div', { class: 'rejilla inv10' }, l) : h('p', { class: 'tenue mini' }, 'Aún no tienes materiales.'));
  return r;
}; }

// ---------- mochila y arcón en el móvil: dos pestañas justo debajo de la ficha, con las mismas tres partes (objetos, runas y materiales) ----------
const USO_MAT = { polvo: 'En el Cubo (Materiales): 25 dan una incubadora. Sale al liberar Kizuna y al romper objetos.', escama: 'En el Cubo (Materiales): 5 dan una piedra de evolución. La sueltan los jefes.', nucleo: 'En el Cubo (Materiales): 3 dan una runa. A veces la sueltan los jefes.', alma: 'Juntando varios se fabrica una llave de jefe (Mapa, Mazmorras).', llave: 'Abre la Guarida del Jefe: lucha contra él y puedes capturarlo.' };
function bolsaMovil(c, rejInv, casilla2) {
  const abierto = nivDesb('arcon'), enArcon = abierto && arconAbierto, R = enArcon ? E.arconR : E.runas, nR = totRunas(R), pag = Math.min(+arconPag || 0, paginasArcon() - 1);
  const noCabe = () => aviso(enArcon ? 'No cabe más en la mochila' : 'No cabe más en el arcón', '#ffb070'), mueve = (n) => { if (!n) noCabe(); };
  const acc = (tengo, f) => (abierto ? [[enArcon ? 'A la mochila' : 'Al arcón', () => mueve(f(1))], tengo > 1 ? [`Todas (${tengo})`, () => mueve(f(999))] : null].filter(Boolean) : []);
  // runas
  const runas = Object.keys(R).filter((k) => R[k] > 0).sort().map((k) => { const [el, hk] = k.split(':'), d = (HABS[el] || []).find((x) => x.k === hk), f = (n) => moverRuna(k, n, !enArcon);
    return casilla2(icoRuna(el, hk), R[k], `${d ? d.nombre : k}\n${ELEMENTOS[el].nombre} · ${enArcon ? 'en el arcón' : 'tienes'} ${R[k]}` + (d && d.et ? `\nEnseña la habilidad: ${d.et}\nSe gasta en Habilidades, en un Kizuna de ${ELEMENTOS[el].nombre}` : ''), () => { const q = lienzo(40, 40); pintarRuna(q.getContext('2d'), 20, 20, 36, el, hk); return q; }, acc(R[k], f), () => mueve(f(999))); });
  // materiales, incubadoras y piedras
  const mats = [], cuanto = (k) => (enArcon ? E.arconM[k] || 0 : k.startsWith('piedra:') ? E.piedras[k.slice(7)] || 0 : E.materiales[k] || 0), tope = (k) => (enArcon ? capArconM(k) : k.startsWith('piedra:') ? capPiedras() : capMat());
  for (const k of Object.keys(MATERIALES)) { const n = cuanto(k), f = (m) => moverMat(k, m, !enArcon); if (n) mats.push(casilla2(`iconos/materiales/${k}.png`, n, `${MATERIALES[k].nombre}\nTienes ${n} de ${tope(k)}` + (USO_MAT[k] ? '\n' + USO_MAT[k] : ''), null, acc(n, f), () => mueve(f(999)))); }
  if (!enArcon && E.incubadoras) mats.push(casilla2((window.MOVIL && ICO_SVG.incubadora) || 'iconos/incubadora.png', E.incubadoras, `Incubadora\nPara criar en el jardín · tienes ${E.incubadoras} de ${capIncub()}`));
  for (const el of Object.keys(ELEMENTOS)) { const k = 'piedra:' + el, n = cuanto(k), f = (m) => moverMat(k, m, !enArcon); if (n) mats.push(casilla2(`iconos/piedras/${el}.png`, n, `Piedra de evolución de ${ELEMENTOS[el].nombre}\nTienes ${n} de ${tope(k)}\nHace evolucionar a un Kizuna de ${ELEMENTOS[el].nombre} que tenga el nivel y la amistad (botón Evolucionar de su ficha).`, null, acc(n, f), () => mueve(f(999)))); }
  // objetos
  const lista = enArcon ? E.arcon : E.inv, por = E.ordenInv || 'r';
  const rejArcon = () => { const n = maxArcon(), todo = ordenar(E.arcon, capArcon()).slice(n * pag, n * (pag + 1)); return h('div', { class: 'rejilla inv10' }, todo.map((it, j) => casilla(it, j + n * pag, 'arcon', it && { onclick: () => { if (moverVarios) { tomarArcon(it); return pintarPanel(); } verObjeto(it, c, 'arcon'); } }))); };
  const nMej = enArcon ? 0 : mejorasMochila(c).length, nSob = !enArcon && E.inv.length >= huecosMochila() * 0.7 ? sobrantesMochila().length : 0;
  const faltan = (ef) => NODOS.some((q) => q.ef === ef && nivelNodo(q) < q.max), amplia = (ef, t) => (desbloqueada('mejoras') && faltan(ef) ? h('button', { class: 'ampliar', onclick: () => irAEstrella(ef) }, h('b', null, '+'), t) : null);
  return [
    h('div', { class: 'subtabs bolsa' }, h('button', { class: enArcon ? '' : 'activo', onclick: () => { arconAbierto = false; pintarPanel(); } }, `Mochila ${E.inv.length}/${huecosMochila()}`),
      abierto ? h('button', { class: enArcon ? 'activo' : '', onclick: () => { arconAbierto = true; pintarPanel(); } }, `Arcón ${E.arcon.length}/${capArcon()}`) : h('button', { class: 'bloq', onclick: () => aviso(`El Arcón se desbloquea ${REQ_TXT.arcon}`, '#ffd36b') }, '🔒 Arcón · ' + REQ_TXT.arcon.replace('al llegar a la ', ''))),
    nMej || nSob ? h('div', { class: 'fila-bolsa grandes' }, nMej ? h('button', { class: 'poner-mejor', onclick: () => { ponerLoMejor(c); ordenaSolo(); pintarPanel(); } }, `Ponerse lo mejor (${nMej})`) : null, nSob ? h('button', { class: 'vender-sobra', onclick: () => { venderSobrantes(); pintarPanel(); } }, `Vender lo que sobra (${nSob})`) : null) : null,
    h('div', { class: 'fila-bolsa' }, h('small', null, 'Ordenar'), Object.keys(ORDENES).map((k) => h('button', { class: 'chip-b' + (por === k ? ' on' : ''), onclick: () => { E.ordenInv = k; ordenarLista(lista, k); pintarPanel(); } }, ORDENES[k])),
      abierto ? h('button', { class: 'chip-b mover' + (moverVarios ? ' on' : ''), onclick: () => { moverVarios = !moverVarios; if (!moverVarios) { if (window.MOVIL) ordenaSolo(); else if (E.ordenInv) { ordenarLista(E.inv, por); ordenarLista(E.arcon, por); } } /* al terminar se cierran los huecos (mientras tanto nada cambia de sitio bajo el dedo) */ pintarPanel(); } }, 'Mover varios') : null),
    moverVarios ? h('p', { class: 'pista-mover' }, enArcon ? 'Toca lo que quieras llevarte a la mochila.' : 'Toca lo que quieras guardar en el arcón.', h('button', { class: 'chip-b', onclick: () => { if (enArcon) [...E.arcon].forEach((it) => E.inv.length < huecosMochila() && tomarArcon(it)); else [...E.inv].forEach((it) => E.arcon.length < capArcon() && guardarArcon(it)); if ((enArcon ? E.arcon : E.inv).length) aviso(enArcon ? 'La mochila está llena' : 'El arcón está lleno', '#ffb070'); /* no han cabido todos */ pintarPanel(); } }, 'Todos los objetos')) : null,
    enArcon && paginasArcon() > 1 ? h('div', { class: 'fila-bolsa' }, h('small', null, 'Página'), Array.from({ length: paginasArcon() }, (_, p) => h('button', { class: 'chip-b' + (p === pag ? ' on' : ''), onclick: () => { arconPag = p; pintarPanel(); } }, p + 1))) : null,
    enArcon ? rejArcon() : rejInv, amplia(enArcon ? 'arconEsp' : 'mochila', enArcon ? 'Ampliar el arcón' : 'Ampliar la mochila'),
    h('h3', { class: 'cab-inv' }, h('span', null, `Runas ${nR}/${enArcon ? capArconR() : capRunas()}`)), runas.length ? h('div', { class: 'rejilla inv10' }, runas) : h('p', { class: 'tenue mini' }, enArcon ? 'No has guardado runas.' : 'Aún no tienes runas.'), enArcon ? null : amplia('alm_runas', 'Ampliar las runas'),
    h('h3', { class: 'cab-inv' }, h('span', null, 'Materiales')), mats.length ? h('div', { class: 'rejilla inv10' }, mats) : h('p', { class: 'tenue mini' }, enArcon ? 'No has guardado materiales.' : 'Aún no tienes materiales.'),
  ];
}

// ---------- eclosión nueva: el huevo se posa en el terreno y eclosiona ahí (arte y sonidos de efectos-movil / sonidos-movil) ----------
const SON_EC = {}; // sonidos reales y cortos de la eclosión
function sonEclosion(n, vol) { if (E.mudo || document.hidden) return; let a = SON_EC[n]; if (!a) { a = SON_EC[n] = new Audio(`sonidos-movil/eclosion/${n}.ogg`); a.preload = 'auto'; } const b = a.cloneNode(); b.volume = (vol == null ? 0.7 : vol) * 0.5; /* más suave */ b.play().catch(() => {}); }
/* Eclosión con sonidos sintetizados, suaves y redondos (los .ogg sonaban ásperos): toques de madera, un crujido corto y un carillón mágico al nacer. */
sonEclosion = function (n, vol) { if (E.mudo || document.hidden) return; let ac; try { ac = acSfx = acSfx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } if (ac.state === 'suspended') ac.resume();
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
  const tira = imagenArte(`efectos-movil/eclosion/${el}.webp`), sombra = imagenArte('efectos-movil/eclosion/sombra.webp'); if (!tira) return false;
  const d = D_HUEVO, sz = tira.naturalHeight; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (sombra) { const s = 1 - Math.min(0.6, caida / 60); g.globalAlpha = 0.8 * s; g.drawImage(sombra, x - d * 0.45 * s, y - d * 0.12, d * 0.9 * s, d * 0.24); g.globalAlpha = 1; }
  g.globalAlpha = alfaHuevo == null ? 1 : alfaHuevo; g.drawImage(tira, Math.min(11, fr) * sz, 0, sz, sz, x - d / 2, y - d - caida, d, d); g.restore(); return true;
}
function pintarCascara(el, x, y, alfa) { const c = imagenArte(`efectos-movil/eclosion/${el}-cascara.webp`); if (!c || alfa <= 0) return; g.save(); g.globalAlpha = alfa; g.imageSmoothingEnabled = true; g.drawImage(c, x - D_HUEVO / 2, y - D_HUEVO, D_HUEVO, D_HUEVO); g.restore(); }
// línea de tiempo (en segundos de escena) del primer nacimiento
const EC_TIEMPOS = { cae: 1.0, grieta: 3.2, rompe: 7.4, destello: 8.6, sale: 9.2 };
// El arte de la eclosión se pide cuando hace falta: si aún está bajando, la escena espera (hasta 6 s) en vez de empezar con la animación antigua y cambiar a la nueva a medias.
const esperaEclosion = (el) => { const im = ARTE[`efectos-movil/eclosion/${el}.webp`]; if (!im || im._mal || (im.complete && im.naturalWidth)) return false; im._t0 = im._t0 || Date.now(); return Date.now() - im._t0 < 6000; };
{ const pasoAntes = nacimientoPaso, dibAntes = dibujarNacimiento;
  nacimientoPaso = function () {
    const el = LINEAS[S.nace].elem; if (!imagenArte(`efectos-movil/eclosion/${el}.webp`)) { if (esperaEclosion(el)) { S.t = 0; return; } return pasoAntes(); }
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
    const el = LINEAS[S.nace].elem; if (!imagenArte(`efectos-movil/eclosion/${el}.webp`)) { if (esperaEclosion(el)) return; return dibAntes(); }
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
  const e = S.eclosion; if (!e) return; const el = LINEAS[e.linea].elem; if (!imagenArte(`efectos-movil/eclosion/${el}.webp`)) { if (esperaEclosion(el)) { e.u = 0; return; } return ecAntes(); }
  { const ah = performance.now(); e.t += Math.min(0.1, (ah - (e.u || ah)) / 1000) || 1 / 60; e.u = ah; } /* tiempo real: a 120 Hz iba al doble */ const nido = S.verJardin && window.MOVIL && window.nidoEclosion ? window.nidoEclosion() : null, x = nido ? nido.x : S.verJardin ? 46 : AN / 2, y = nido ? nido.y : SUELO + 8; /* en el jardín del móvil nace en su nido (el huevo lo pinta huevoNaciendo, en movil.js) y baja al suelo mientras crece */
  if (!e.son) e.son = {}; const una = (k, t0, fn) => { if (e.t > t0 && !e.son[k]) { e.son[k] = 1; fn(); } };
  una('a', 0.2, () => sonEclosion('golpecito-1', 0.6)); una('c', 0.9, () => sonEclosion('grieta', 0.6)); una('d', 1.3, () => sonEclosion('rotura', 0.6)); una('e', 1.45, () => sonEclosion('aparicion', 0.5));
  const col = ELEMENTOS[el].color, rompe = 1.3, fr = Math.min(6, Math.floor((e.t / rompe) * 7));
  if (nido) { una('f', rompe, () => { chispas(x, y, '#ffffff', 40, 80); chispas(x, y, col, 30, 60); }); if (e.t > rompe + 0.1) salidaKizuna(e.forma, x, y + (SUELO + 4 - y) * (1 - Math.pow(1 - lim(e.t - rompe - 0.1, 0, 1), 1.6)), e.t - rompe - 0.1, e.t > 2.6); if (e.t > 3.2) S.eclosion = null; return; }
  efectosHuevo(x, y - D_HUEVO * 0.45, col, e.t < rompe ? e.t / rompe : 0, e.t > rompe ? e.t - rompe : -1);
  if (e.t > rompe) pintarCascara(el, x, y, e.t < 2.6 ? 1 : Math.max(0, 1 - (e.t - 2.6) / 0.6));
  if (e.t > rompe + 0.1) salidaKizuna(e.forma, x, y, e.t - rompe - 0.1, e.t > 2.6);
  if (e.t < rompe) pintarEclosionNueva(el, x, y, fr, 0);
  if (e.t > 3.2) S.eclosion = null;
}; }
// se cargan ya, para que la eclosión nueva esté lista desde el primer fotograma
if (!window.ES_WEB) { for (const el of Object.keys(ELEMENTOS)) { imagenArte(`efectos-movil/eclosion/${el}.webp`); imagenArte(`efectos-movil/eclosion/${el}-cascara.webp`); } imagenArte('efectos-movil/eclosion/sombra.webp'); } /* en el navegador se piden con precargaEclosion (5,7 MB menos al abrir) */

// ---------- captura de jefes: al vencer a un jefe se une a ti en su forma base, por debajo del nivel de tu mejor Kizuna ----------
// Especie nueva: se captura el 35 % de las veces; repetida, el 8 % (y solo si cabe en el jardín, para poder criar).
function capturarJefe(c) {
  const linea = c.linea, tenia = Object.values(E.cr).some((x) => x.linea === linea), nuevaDex = E.dex[linea + ':0'] !== 2;
  const primera = Object.keys(E.cr).length === 1; /* el primer compañero llega seguro en cuanto acaba el tutorial (jefe de la fase 2 en adelante) y es de otra especie (con registro nuevo en la Kizunadex): es el gancho del principio */
  if (primera ? (E.prof < 1 || tenia) : !c.brilla && (Math.random() > (tenia ? 0.08 : 0.35) || (tenia && E.caja.length >= MAX_CAJA))) return; // especie nueva: 35 %; repetida: 8 %
  if (!c.brilla && E.equipo.length >= huecosEquipo() && E.caja.length >= MAX_CAJA) return aviso('El jardín está lleno: no cabe el Kizuna capturado', '#ff8a7a'); /* antes de crearlo: si no, la Kizunadex lo daba por conseguido */
  const k = crearCriatura(linea, nivelCompi()); if (c.brilla) k.brilla = 1; /* los brillantes se capturan siempre, aunque el jardín esté lleno */
  if (E.equipo.length < huecosEquipo()) E.equipo.push(k.id); else if (E.caja.length < MAX_CAJA || c.brilla) E.caja.push(k.id); else { delete E.cr[k.id]; return aviso('El jardín está lleno: no cabe el Kizuna capturado', '#ff8a7a'); }
  aviso(`¡Has capturado a ${nombreDe(k)}${c.brilla ? ' brillante' : ''}!`, c.brilla ? '#ffe27a' : ELEMENTOS[elemDe(k)].color); sucio = true; if (c.brilla && window.apuntaBrillo) apuntaBrillo(k, 'jefe');
  if (!E.equipo.includes(k.id) && huecosEquipo() < 2) setTimeout(() => aviso(`${nombreDe(k)} espera: ábrele un hueco en Constelaciones para que luche contigo`, '#ffd36b'), 2500);
  if (nuevaDex && typeof mostrarRegistro === 'function') { S.nace = linea; mostrarRegistro(); }
}
{ const f = muereEnemigo; muereEnemigo = function (e) { const r = f(e); if (e && e.c && e.c.jefe && !S.duelo && LINEAS[e.c.linea]) capturarJefe(e.c); return r; }; }

// huevos nuevos cargados desde el principio (sin huevo antiguo de reserva)
if (!window.ES_WEB) for (const el of Object.keys(ELEMENTOS)) imagenArte(`iconos/huevos/${el}.webp`);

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
// Especies de un tipo que salen de invitadas (evento de la semana, extra del bioma y la Grieta): de lo que ya tienes abierto o, como mucho, de la dificultad siguiente; si no hay ninguna, la primera de ese tipo. Antes, en Normal podían salir las de Hardcore.
const invitadas = (tipo) => { const L = Object.keys(numDex).filter((id) => LINEAS[id].elem === tipo && saleSalvaje(id)).sort((a, b) => numDex[a] - numDex[b]), cerca = L.filter((id) => numDex[id] <= 25 * ((E.difMax || 0) + 2)); return cerca.length ? cerca : L.slice(0, 1); };
function aplicarEspecies() {
  // Los iniciales no salen en Normal; en Difícil viven en el acto 1 (allí se consiguen) y el resto de especies empieza en el 2.
  const d = E.dif || 0, pool = especiesDif(d).filter((id) => !INICIALES.includes(id)), n = pool.length, salta = d === 1 ? 1 : 0; let antes = -1, veces = 0;
  for (let i = 0; i < 10 && i < ZONAS.length; i++) {
    // tres especies por acto: la más nueva avanza con los actos; si en un acto no estrena ninguna, cambia la compañía para que no sean las mismas tres
    const j = Math.max(0, i - salta), m = Math.min(n - 1, 2 + Math.ceil((j * Math.max(0, n - 3)) / (9 - salta))); veces = m === antes ? veces + 1 : 0; antes = m;
    const l = [...new Set([Math.max(0, m - 2 - veces), Math.max(0, m - 1), m])].map((q) => pool[q]).filter(Boolean);
    ZONAS[i].salvajes = i < salta ? INICIALES.filter((id) => LINEAS[id]) : l.length ? l : ZONAS[i].salvajes; ZONAS[i].tipo = TIPO_BIOMA[i];
  }
}
aplicarEspecies();
{ const f = cambiarDificultad; cambiarDificultad = function (k) { f(k); aplicarEspecies(); }; }
function especieSalvaje(z, jefe) {
  const d = E.dif || 0;
  if (z.tipo && Math.random() < EXTRA_BIOMA[d]) { // extra del tipo del bioma: de su dificultad si hay, si no de cualquiera
    const deTipo = especiesDif(d).filter((id) => LINEAS[id].elem === z.tipo && saleSalvaje(id)), todos = invitadas(z.tipo);
    if (deTipo.length || todos.length) return elige(deTipo.length ? deTipo : todos);
  }
  if (!jefe) return elige(z.salvajes);
  // Solo se capturan jefes, así que todas las especies del acto pueden serlo: triple probabilidad si aún no la tienes y algo más si tiene tres formas. Antes casi siempre eran de tres formas y quince especies no se conseguían nunca.
  const peso = (id) => (E.dex[id + ':0'] === 2 ? 1 : 3) * (LINEAS[id].formas.length >= 3 ? 1.5 : 1); let t = z.salvajes.reduce((a, id) => a + peso(id), 0) * Math.random();
  return z.salvajes.find((id) => (t -= peso(id)) < 0) || z.salvajes[0];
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
const estrellasT = () => Object.values(E.arbol).reduce((a, b) => a + b, 0), yaHueco = () => { const n = NODOS.find((q) => q.ef === 'vinculo'); return !!n && nivelNodo(n) > 0; }; /* «Hueco de equipo» ya encendido: quien lo compró por su cuenta no necesita que se lo pidan */
/* Jardín, Criadero y Casa: tres recorridos cortos, cada uno cuando se abre lo suyo. Antes era uno solo de 17 pasos en el minuto 2, que explicaba la cría (pide nivel 10) a quien iba por el 5, y después pasaban diez minutos sin nada nuevo.
   Cada paso mira cómo está el juego: si se ha cerrado un menú o se ha salido del jardín, el aro lleva de vuelta y el texto lo dice. Se montan la primera vez que se piden, porque casa.js carga después. */
let _recorridosJ = null;
function recorridosJ() { if (_recorridosJ) return _recorridosJ;
    const di = (txt) => { const d = $q('#tuto > div'), q = txt || TUTOS[window.tuto.k][window.tuto.i].d; if (d && d.textContent !== q) d.textContent = q; };
    const sinFichas = () => document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove()), bJ = () => $q('#bJardinM') || $q('#bJardin'), bX = () => $q('#bCerrar'), dentro = (k) => panelAbierto && pest === k;
    const boton = (k) => { if (window.irZonaJ && !window._irZona && !window._dedoJ && !zonaALaVista(k)) irZonaJ(k); if (window._irZona) return null; /* el aro sale cuando el mapa se para */ return (window.MOVIL ? $q(`#zonasEsc [data-z=${k}]`) : null) || $q(`#zonasJ [data-z=${k}]`); };
    const suelto = (el) => () => { sinFichas(); if (panelAbierto) { di('Cierra este menú con la X para seguir.'); return bX(); } if (!S.verJardin) { di('Vuelve al jardín para seguir.'); return bJ(); } di(); return el(); }; /* lo del paso, con el jardín a la vista */
    const con = (k, el) => () => { if (dentro(k)) { sinFichas(); di(); return el(); } return suelto(() => { di('Vuelve a abrirlo para seguir.'); return boton(k); })(); }; /* lo del paso, con ese menú abierto */
    const quita = () => { const m = document.getElementById('tutoMano'), q = document.getElementById('tutoDiana'); if (m) m.remove(); if (q) q.remove(); document.body.classList.remove('tuto-mimo', 'tuto-ficha'); }, empieza = (f) => (T2) => { if (T2.k === 'jardin') E.tutoJ = T2.i; quita(); if (f) f(T2); };
    const entra = (t, d, sigue) => ({ t, d, ini: () => { quita(); sinFichas(); }, el: bJ, hecho: (T2) => { if (!S.verJardin) return false; if (sigue) sigue(T2); return true; } });
    const abre = (k, t, d) => ({ t, d, ini: empieza(() => { if (window.irZonaJ && S.verJardin && !panelAbierto) irZonaJ(k); }), el: suelto(() => boton(k)), hecho: () => dentro(k), botonTras: 30 }), cierra = (t, d) => ({ t, d, ini: empieza(), el: () => { sinFichas(); return bX(); }, hecho: () => !panelAbierto, botonTras: 60 });
    const sale = (d) => ({ t: '¡A la aventura!', d, ini: empieza(), el: () => { sinFichas(); if (panelAbierto) return bX(); return bJ(); }, hecho: () => { if (S.verJardin) return false; if (window.tuto.k === 'jardin') delete E.tutoJ; quita(); return true; } });
    /* El aro sobre un Kizuna: un cuadro invisible que lo sigue (y él se queda quieto para que se le pueda tocar). */
    const diana = () => { const L = kizunaJardin().filter((c) => jard[c.id] && jard[c.id].x > -900); if (!L.length || !window.kizunaPt) return null; const c = L.find((x) => x.id === window.tuto.quien) || L[0], j = jard[c.id], p = kizunaPt(c.id); window.tuto.quien = c.id; j.vx = 0; j.t = 2; if (!p) return null;
      if (!window._irZona && !window._dedoJ && (p.x < 46 || p.x > window.innerWidth - 46)) irZonaJ(((j.x - 190) * (window.innerWidth / 380)) / p.s); /* siempre a la vista */ if (window._irZona) return null; let q = document.getElementById('tutoDiana'); if (!q) { q = document.createElement('div'); q.id = 'tutoDiana'; document.body.append(q); } const k = window.innerWidth / 380, al = [34, 48, 62][Math.min(2, etapaDe(c))] * k + 10; Object.assign(q.style, { left: p.x - 38 + 'px', top: p.y - al + 'px', width: '76px', height: al + 6 + 'px' }); return q; };
    const comidas = () => Object.values(E.cr).reduce((t, c) => t + Object.values(c.nut || {}).reduce((a, b) => a + b, 0), 0), planta = (T2) => `.casa-item[data-k="${T2.planta || 'planta'}"]`;
    const jardin = [
      entra('¡Nuevo: el Jardín!', 'Aquí viven tus Kizuna cuando no luchan. Toca Jardín para visitarlo.', (T2) => { if (E.tutoJ > 1 && E.tutoJ < jardin.length) T2.i = E.tutoJ - 1; }), /* si la app se cerró a medias, sigue por donde iba */
      { t: 'Dale mimos', d: 'Toca a tu Kizuna. Los mimos suben su amistad (♥), que hace falta para que evolucione.', ini: empieza(() => { document.body.classList.add('tuto-mimo'); /* los botones de las zonas se apartan: a veces tapan al Kizuna */ for (const id in jard) if (jard[id].mimo > 0) jard[id].mimo = 0; }), el: suelto(diana), hecho: () => S.verJardin && Object.keys(jard).some((id) => E.cr[id] && jard[id].mimo > 0), botonTras: 20, permitir: '#franja, #escena, #capa, #fondoM, #frenteM' }, /* sin #juegoM: dentro va el botón Aventura */
      { t: 'Pasea por el jardín', d: 'Es más grande de lo que se ve: arrastra con el dedo hacia la izquierda.', ini: empieza((T2) => { T2.p0 = null; const m = document.createElement('div'); m.id = 'tutoMano'; document.body.append(m); }), el: suelto(() => null), hecho: (T2) => { if (!S.verJardin || panelAbierto || window._irZona) return false; const p = window.panoJ || 0; if (T2.p0 == null) T2.p0 = p; return Math.abs(p - T2.p0) > 0.07; }, botonTras: 20 },
      abre('comida', 'Comedero', 'Aquí comen tus Kizuna. Tócalo.'),
      { t: 'Dale de comer', d: () => (window.tuto.regalo ? 'Invito yo: te he dado el oro justo. ' : '') + 'Cada comida mejora algo para siempre y da amistad.', ini: empieza((T2) => { const L = kizunaJardin().sort((a, b) => (a.comio || 0) - (b.comio || 0)), c = L.find((x) => x.id === selComida && !hambreJ(x)) || L[0]; T2.regalo = 0; T2.c0 = comidas(); if (!c) return; selComida = c.id; c.comio = 0; /* que tenga hambre, aunque acabe de comer */ if (E.oro < costeComida(c)) { E.oro = costeComida(c); T2.regalo = 1; } if (panelAbierto) pintarPanel(); }), el: con('comida', () => $q('.j-plato button.activo')), hecho: (T2) => comidas() > T2.c0, botonTras: 25 },
      cierra('¡Qué rico!', 'Cada Kizuna come una vez cada 10 minutos, hasta 20 veces de cada plato. Cierra con la X.'),
      sale('Vuelve a menudo a mimarlos, jugar y darles de comer: con amistad evolucionan. Toca Aventura para volver al camino.'),
    ];
    const hv = () => huevosOrden()[0]; /* el que antes nace: el primero llega con el jefe de la 1-10, así que al abrirse ya hay uno */
    const cria = [
      entra('¡Nuevo: el Criadero!', () => (hv() ? 'Tu huevo está en el jardín. Toca Jardín para verlo.' : 'Está en el jardín. Toca Jardín para verlo.')),
      abre('cria', 'Criadero', 'Aquí nacen los Kizuna nuevos. Tócalo.'),
      { t: () => (hv() ? 'Tu huevo' : 'Los huevos'), d: () => (hv() ? `Nace en ${textoTiempo(hv().t)}. Tócalo si quieres ver sus genes.` : 'Aquí verás cuánto le falta a cada huevo y, si lo tocas, sus genes.'), ini: empieza(), el: () => { const f = $q('.de-huevo [data-a=cerrar]'); document.body.classList.toggle('tuto-ficha', !!f); return f || con('cria', () => $q('.j-huevos .j-hue:not(.libre)') || $q('.j-huevos'))(); }, permitir: '.j-hue, .de-huevo, .fo-fondo', boton: 'Entendido' }, /* aquí se puede abrir la ficha del huevo: mientras, la caja del tutorial se esconde */
      cierra('Cómo se cría', 'Un macho y una hembra del mismo tipo, los dos de nivel 10, dan otro huevo. Cierra con la X.'),
      sale('Toca Aventura para volver al camino.'),
    ];
    const casa = [
      entra('¡Nuevo: la Casa!', 'Tus Kizuna ya tienen casa en el jardín. Toca Jardín para verla.'),
      abre('casa', 'Casa', 'La decoras tú, a tu gusto. Tócala.'),
      typeof casaRegalo === 'function' && { t: 'Coloca una planta', d: 'Te regalo una planta: elígela en Adornos y toca el sitio donde la quieras.', ini: empieza((T2) => { T2.c0 = casaPiezas(); T2.planta = casaRegalo() || 'planta'; if (panelAbierto) pintarPanel(); }), el: con('casa', () => { const T2 = window.tuto, pe = $q('.casa-pest[data-p="adornos"]'), it = $q(planta(T2)); if (!it) return pe; if (/\b(activo|sel)\b/.test(it.className)) return $q('.casa-lienzo') || it; const r = it.getBoundingClientRect(); if (r.left < 4 || r.right > window.innerWidth - 4) it.scrollIntoView({ inline: 'center', block: 'nearest' }); /* la lista se desplaza de lado */ return it; }), hecho: (T2) => casaPiezas() > T2.c0, botonTras: 25 },
      cierra('¡Ya es un hogar!', 'Cuanto más acogedora sea la Casa, más amistad ganan con los juegos y las comidas. Cierra con la X.'),
      sale('Toca Aventura para volver al camino.'),
    ].filter(Boolean);
    for (const L of [jardin, cria, casa]) for (const p of L) for (const q of ['t', 'd']) if (typeof p[q] === 'function') { const f = p[q]; Object.defineProperty(p, q, { get: f }); }
    return (_recorridosJ = { jardin, cria, casa }); }
const TUTOS = {
  inicio: [
    { t: '¡Ha nacido tu primer Kizuna!', d: 'Tu Kizuna lucha solo contra los Kizuna salvajes. Mira cómo gana este combate.', ini: (T2) => { T2.p0 = E.prof; T2.n0 = S.nComb || 0; }, hecho: (T2) => (E.prof > T2.p0 || (S.nComb || 0) > T2.n0 || S.fase === 'festejo') && Date.now() - (T2.t0 || 0) > 4000 }, /* al menos 4 s para leerlo */
    { t: 'Cofres', d: 'Los enemigos sueltan cofres. Toca el cofre para abrirlo.', ini: (T2) => { if (!(E.cofresP || []).length) { window.cofreTuto = 1; darObjeto(forzarRareza(nivelProf(E.prof), 1)); window.cofreTuto = 0; } T2.c0 = (E.cofresP || []).length; }, el: () => $q('#cofresM .cm') || $q('#filaBotin .cofre-p'), hecho: (T2) => (E.cofresP || []).length < T2.c0 },
    { t: 'Tu Kizuna', d: 'Toca este botón para ver a tu Kizuna.', el: () => pestBtn('equipo'), hecho: () => panelAbierto && pest === 'equipo' },
    { t: 'Su ficha y su equipo', d: 'Aquí ves su nivel y sus estadísticas. El objeto del cofre está en su mochila: tócalo para ver qué da y pulsa Equipar.', ini: (T2) => { T2.it = E.inv[0] || null; }, el: () => $q('.ficha-obj [data-a=equipar]') || (panelAbierto && pest === 'equipo' ? $q('#panel .rejilla.inv10 .obj:not(.vacio)') : pestBtn('equipo')), /* en el móvil, el objeto abre su ficha y el aro pasa a Equipar */ hecho: (T2) => !T2.it || !E.inv.includes(T2.it), botonTras: 25 }, /* si el menú se ha cerrado, el aro vuelve a señalar el botón para abrirlo */
    { t: 'Cierra el menú', d: 'Toca la X para volver al combate.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
    { t: '¡A subir de nivel!', d: 'Cada fase que superes abre algo nuevo: estrellas, habilidades, el jardín… Te lo enseñaré cada vez que se abra.', boton: 'Entendido' },
  ],
  dex: tutoMenu('dex', 'Kizunadex', 'Aquí se apuntan todos los Kizuna que ves y capturas. Hay más de 100: ¡consíguelos todos!'),
  mejoras: [
    { t: '¡Nuevo: Constelaciones!', d: 'Se ha abierto el menú de las estrellas: con oro mejoras a tu equipo. Tócalo.', el: () => pestBtn('mejoras'), hecho: () => panelAbierto && pest === 'mejoras' },
    { t: 'Elige una estrella', salta: yaHueco, d: 'Cada constelación sirve para una cosa: más daño, más vida, más oro… Empieza por «Hueco de equipo», justo encima del centro: así luchan dos Kizuna a la vez.', ini: (T2) => { T2.e0 = estrellasT(); const n = NODOS.find((q) => q.ef === 'vinculo' && nivelNodo(q) < q.max && abiertoNodo(q)); if (n && E.oro < costeNodo(n)) E.oro = costeNodo(n); /* que le llegue para la primera */ }, el: () => $q('canvas.cielo'), hecho: (T2) => nodoArbol !== 'origen' || estrellasT() > T2.e0 },
    { t: 'Enciéndela', d: 'Dale dos toques seguidos a la estrella para subirla (si tienes oro). Cada estrella encendida abre las siguientes.', salta: (T2) => yaHueco() || estrellasT() > T2.e0, /* quien ya le dio dos toques en el paso anterior no tiene que repetirlo (y ya no le quedaba oro) */ el: () => $q('canvas.cielo'), hecho: (T2) => yaHueco() || estrellasT() > T2.e0, botonTras: 20 },
    { t: 'Vuelve al combate', d: 'Cuando acabes, cierra el menú con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto }, // todos los tutoriales acaban igual: el siguiente espera a que cierres el menú
  ],
  misiones: tutoMenu('misiones', 'Misiones', 'Cada día y cada semana hay misiones nuevas. Cuando completes una, toca Cobrar para llevarte el premio.'),
  hab: [ /* que aprenda una de verdad, no solo ver el menú */
    { t: '¡Nuevo: Habilidades!', d: 'Tus Kizuna pueden aprender ataques especiales. Toca el menú.', ini: () => { const c = E.cr[E.equipo[0]]; if (!c) return; const el = elemDe(c), d = HABS[el] && HABS[el][0]; if (d) { const q = el + ':' + d.k; E.runas[q] = Math.max(E.runas[q] || 0, 1 + Math.floor(rangoHab(c, d.k) / 10)); } }, el: () => pestBtn('hab'), hecho: () => panelAbierto && pest === 'hab' }, /* le regala la runa justa por si aún no le había caído ninguna */
    { t: 'Enséñale una', d: 'Las runas que sueltan los enemigos enseñan habilidades. Toca + para gastar una: tu Kizuna la lanzará solo en combate.', ini: (T2) => { T2.r0 = rangosEquipo(); if (!$q('#panel button.mas.puede')) { elegirPorTarea('hab'); pintarPanel(); } /* la runa de regalo es del primero y el menú podía abrirse por otro: no había ningún + que tocar */ }, el: () => $q('#panel button.mas.puede'), hecho: (T2) => rangosEquipo() > T2.r0, botonTras: 15 },
    { t: 'Pruébala', d: 'Cierra el menú con la X y mira cómo la usa.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
  ],
  get jardin() { return recorridosJ().jardin; }, get cria() { return recorridosJ().cria; }, get casa() { return recorridosJ().casa; }, /* los tres recorridos del jardín, más arriba */
  mapa: tutoMenu('mapa', 'Mapa', 'Aquí ves todos los actos y sus fases. Toca una fase ya superada para volver a ella, por ejemplo para subir de nivel.'),
  arcon: [
    { t: '¡Nuevo: el Arcón!', d: 'Ahora puedes guardar objetos en el arcón. Abre el menú de tu Kizuna.', el: () => pestBtn('equipo'), hecho: () => panelAbierto && pest === 'equipo' },
    { t: 'El Arcón', d: 'Está al lado de la Mochila. Tócalo.', el: () => conTexto('#contenido button', 'Arcón'), hecho: () => typeof arconAbierto !== 'undefined' && arconAbierto, botonTras: 15 },
    { t: 'Guarda lo que quieras', d: 'Objetos, runas y materiales: en la Mochila, toca uno y elige «Al arcón». Con «Mover varios» pasan de un toque. Cierra con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto }, // todos los tutoriales acaban igual: el siguiente espera a que cierres el menú
  ],
  maz: [
    { t: '¡Nuevo: Mazmorras!', d: 'En el mapa se han abierto las mazmorras. Toca el mapa.', el: () => pestBtn('mapa'), hecho: () => panelAbierto && pest === 'mapa' },
    { t: 'Mazmorras', d: 'Toca Mazmorras.', el: () => conTexto('#contenido button', 'Mazmorras'), hecho: () => typeof verMaz !== 'undefined' && verMaz, botonTras: 15 },
    { t: 'Mazmorras', d: 'Cada día puedes entrar 3 veces en cada una a ganar oro y materiales; con fragmentos de alma de los jefes fabricas llaves para la Guarida del Jefe. Ciérralo con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
  ],
  evo: [ /* la primera evolución es el gran momento del principio: que no pase desapercibida */
    { t: '¡Puede evolucionar!', d: 'Uno de tus Kizuna está listo para cambiar de forma. Abre su ficha.', el: () => pestBtn('equipo'), hecho: () => panelAbierto && pest === 'equipo' },
    { t: 'Evoluciona', d: 'Toca Evolucionar: se hace más fuerte y su nueva forma se apunta en la Kizunadex.', ini: (T2) => { T2.e0 = etapasEquipo(); const id = E.equipo.find((q) => evoLista(E.cr[q])); if (id && typeof selId !== 'undefined') { selId = id; if (panelAbierto) pintarPanel(); } /* siempre: si subió de nivel con la ficha de un objeto abierta, el botón seguía apagado */ }, el: () => $q('#contenido button.evo.activo'), hecho: (T2) => etapasEquipo() > T2.e0, botonTras: 20 },
    { t: '¡Mira qué cambio!', d: 'Cierra el menú con la X y vuelve al combate.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
  ],
  cubo: (() => { /* guiado: rellenar, sintetizar, ver lo que sale, qué más se abre, Romper y cerrar */
    const dentro = () => panelAbierto && pest === 'cubo', usos = () => E.cubo.nv * 1e6 + E.cubo.xp;
    const busca = (id, txt) => $q(`#contenido [data-cubo="${id}"]`) || conTexto('#contenido button', txt); /* en el PC los botones del cubo no llevan data-cubo */
    const senala = (modo, id, txt) => (!dentro() ? pestBtn('cubo') : cuboModo !== modo ? busca('p-' + modo, modo === 'obj' ? 'Objetos' : 'Romper') : busca(id, txt)); /* si el menú se cierra a mitad, el aro vuelve al botón del Cubo */
    const regala = (T2) => { /* sin tres iguales no se puede hacer: se los regala, comunes y del tipo en el que peor va el equipo. Van directos a la mochila: aunque esté llena no se vende nada */
      if (grupoSintesis([...E.inv, ...E.arcon])) return; const poder = (t) => E.equipo.reduce((a, id) => a + ((E.cr[id] && E.cr[id].eq[t]) || { poder: 0 }).poder, 0), t = Object.keys(TIPOS_OBJ).sort((a, b) => poder(a) - poder(b))[0];
      for (let i = 0; i < CUBO_N; i++) E.inv.push(forzarRareza(nivelProf(E.prof), 0, t)); T2.regalo = 1; sucio = true; };
    return [
      { t: '¡Nuevo: el Cubo!', d: 'Convierte lo que te sobra en algo mejor. Tócalo.', ini: () => { cubo = []; cuboModo = 'obj'; }, el: () => pestBtn('cubo'), hecho: dentro },
      { t: 'Mete tres iguales', get d() { return (window.tuto.regalo ? 'Toma, tres de regalo. ' : '') + 'Con 3 objetos del mismo tipo y grado sale 1 mejor. Toca Rellenar y entran solos.'; }, ini: regala, el: () => { if (cubo.length < CUBO_N) regala(window.tuto); return senala('obj', 'rellenar', 'Rellenar'); }, hecho: () => dentro() && cubo.length >= CUBO_N, botonTras: 20 },
      { t: 'Sintetiza', d: 'A la derecha ves lo que va a salir. Toca Sintetizar.', ini: (T2) => { T2.u0 = usos(); }, el: () => (usos() > window.tuto.u0 ? null : cubo.length < CUBO_N ? senala('obj', 'rellenar', 'Rellenar') : senala('obj', 'sint', 'Sintetizar')), hecho: (T2) => usos() > T2.u0 && !document.getElementById('cuboFx'), /* espera a que acabe la animación: el aro la oscurecía */ botonTras: 20 },
      { t: '¡Conseguido!', d: 'Es de un grado más que los que has metido. Con suerte, salen dos.', el: () => (dentro() ? $q('#contenido .kc-sale') : pestBtn('cubo')), hecho: () => false, boton: 'Seguir' },
      { t: 'El cubo sube de nivel', d: 'Se llena cada vez que lo usas. Al subir se abren Runas, Materiales y Mejorar.', el: () => (dentro() ? $q('#contenido .kc-pest') : pestBtn('cubo')), hecho: () => false, boton: 'Entendido' },
      { t: 'Romper', d: 'Lo que no te sirva, rómpelo: da más oro que venderlo y, a veces, polvo estelar. Toca Romper.', el: () => (dentro() ? busca('p-romper', 'Romper') : pestBtn('cubo')), hecho: () => dentro() && cuboModo === 'romper', botonTras: 20 },
      { t: 'Ya lo tienes', d: 'Aquí metes lo que te sobre. Ahora cierra con la X.', el: () => $q('#bCerrar'), hecho: () => !panelAbierto },
    ]; })(),
  aldea: tutoMenu('aldea', 'Aldea', 'Habla con otros jugadores, únete a un gremio, compite en la Liga y cambia Kizuna.'),
};
/* Fichas (huevo, objeto, info): el tutorial no empieza con una abierta y nunca deja a nadie encerrado detrás de ella. El 25-12 saltó el del Cubo con la ficha de un huevo abierta: tapaba el icono y no se dejaba cerrar. */
function quitarFichas() { document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove()); }
/* ¿Hay algo encima de lo que se pide tocar? Una ficha se quita sola; con cualquier otra cosa, «Siguiente» sale a los 4 s. */
function tutoTapado(T2, p) {
  const el = !T2.pausa && !window.escenaViva && p.el && p.hecho ? p.el() : null, r = el && el.getBoundingClientRect(), q = r && r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
  if (!q || q === el || el.contains(q) || (q !== document.body && q.contains(el)) || q.closest('#tuto, #tutoAro') || getComputedStyle(el).pointerEvents === 'none') { T2.tapa = 0; return false; }
  T2.tapa = T2.tapa || Date.now(); if (Date.now() - T2.tapa > 700 && q.closest('.ficha-obj, .fo-fondo') && !/fo-fondo|ficha-obj/.test(p.permitir || '')) { quitarFichas(); T2.tapa = 0; }
  return !!T2.tapa && Date.now() - T2.tapa > 4000;
}
// Tutorial guiado: mientras está activo solo se puede tocar lo que señala el aro (y la caja del tutorial). Nada se salta.
['click', 'pointerup', 'mousedown', 'mouseup', 'contextmenu'].forEach((ev) => /* solo los toques: desplazar con el dedo sigue funcionando (mousedown también: si no, se colaban arrastres de objetos, la comida y la pelota) */ document.addEventListener(ev, (e) => {
  const T2 = window.tuto; if (!T2 || !T2.activo || window.ESPERA_TOQUE) return;
  const p = TUTOS[T2.k] && TUTOS[T2.k][T2.i]; if (!p) return; const t = e.target; if (!t || !t.closest) return;
  if (t.closest('#tuto') || t.closest('.vuelta, .vuelta-fondo')) return; /* la ventana de vuelta se cierra siempre */
  if (T2.pausa) { e.stopImmediatePropagation(); e.preventDefault(); return; } // en el respiro entre pasos no se toca nada (un doble toque cerraba el menú recién abierto)
  const el = p.el && p.hecho ? p.el() : null; if (el && (el === t || el.contains(t))) { if (p.toca && (e.type === 'click' || e.type === 'pointerup')) { if (!T2.tocado && p.alTocar) p.alTocar(); T2.tocado = true; } return; }
  if (p.permitir && t.closest(p.permitir)) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (e.type === 'click' && el && t.closest('.ficha-obj, .fo-fondo') && !el.closest('.ficha-obj, .fo-fondo')) quitarFichas();
}, { capture: true, passive: false }));
// En el tutorial de inicio el equipo no puede caer: todo sale siempre igual.
setInterval(() => { const T2 = window.tuto; if (T2 && T2.activo && T2.k === 'inicio' && typeof E !== 'undefined' && E.profMax < 6) E.equipo.forEach( /* solo en las primeras fases: dejando el tutorial sin tocar, el equipo era inmortal para siempre */(id) => { const c = E.cr[id]; if (c && c.vida < st(c).vida * 0.7) c.vida = st(c).vida; }); }, 200);
const ORDEN_TUTOS = ['mejoras', 'hab', 'mapa', 'dex', 'jardin', 'arcon', 'misiones', 'evo', 'cubo', 'cria', 'casa', 'maz', 'aldea'];
/* Partidas de antes: no repetir lo que ya conocían. Hasta la versión 2, el tutorial del Jardín enseñaba también el Criadero y la Casa: a quien lo hizo se le quedan abiertos, y quien lo dejó a medias (E.tutoJ, el paso por el que iba) sigue por el que le toca de los nuevos. */
function migraTutos() { const t = (E.tutos = E.tutos || {}), n = E.tutoJ; if (E.tutosV !== 2) for (const k of ORDEN_TUTOS) if (nivDesb(k) && k !== 'mejoras') t[k] = 1; E.tutosV = 3;
  if (t.jardin) t.cria = t.casa = 1; else if (n) { if (n > 9) t.casa = 1; if (n > 14) t.cria = 1; E.tutoJ = [0, 1, 2, 3, 3, 3, 4, 5][n] || 6; } }
const tutoListo = (q) => q === 'evo' ? E.equipo.some((id) => evoLista(E.cr[id])) : window.NOVEDADES && NOVEDADES[q] ? novedadLista(q) : nivDesb(q);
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
  const sigue = () => { if (window.escenaViva) return setTimeout(sigue, 150); /* el paso siguiente espera a que acabe la escena (cofre o evolución) */ T2.pausa = false; if (!T2.activo) return; T2.i++; { const L = TUTOS[T2.k]; while (T2.i < L.length - 1 && L[T2.i].salta && L[T2.i].salta(T2)) T2.i++; } pintarTutorial(); const d2 = document.getElementById('tuto'); if (d2) d2.classList.remove('oculto'); }; setTimeout(sigue, 650); } /* respiro corto: con más se notaba parado */
// Cada cuarto de segundo: el aro sigue a lo señalado, la caja se aparta de ello y el paso avanza si ya se hizo.
function colocarTutorial() {
  if (window.tuto && window.tuto.pausa) return; // entre dos pasos no se recoloca nada
  const T2 = window.tuto, d = document.getElementById('tuto'), aro = document.getElementById('tutoAro'); if (!T2.activo || !d || !aro) return;
  const p = TUTOS[T2.k][T2.i], el = p.el && p.el(), r = el && el.getBoundingClientRect(), H = window.innerHeight;
  if (el && r && r.width && el.closest('#panel') && (!T2.visto || (T2.visto < 6 && Date.now() - T2.vistoT < 1600))) { /* varias veces en el primer segundo y medio: la caja del tutorial empuja el menú hacia abajo después de colocar la vista, y lo señalado volvía a quedar fuera */ const pr = document.getElementById('panel').getBoundingClientRect(); if (r.bottom > Math.min(H, pr.bottom) - 4 || r.top < pr.top) { if (!T2.visto) T2.vistoT = Date.now(); T2.visto++; el.scrollIntoView({ block: 'center' }); } } /* si queda fuera del trozo visible del menú, se lleva a la vista */ // si queda fuera de la vista, se lleva a ella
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
setInterval(() => { const T2 = window.tuto; if (E.tutosV !== 3) migraTutos(); if (!T2.activo) { apartaCofres();
    if (window.ESPERA_TOQUE) return; // en la portada no empieza ningún tutorial
    if (!E.tutoHecho) { if (E.profMax > 20) { E.tutoHecho = true; return; } if (E.equipo.length && S.fase !== 'elegir' && S.fase !== 'nacer' && !S.duelo && Date.now() - (T2.fin || 0) > 3000 && !document.querySelector('body > .registro, .vuelta') && !(window.registrosPendientes && window.registrosPendientes())) empezarTutorial('inicio'); return; } /* tras la tarjeta de registro: con ella en pantalla la caja se ocultaba y el primer mensaje no se llegaba a ver */ // si la app se cerró en pleno tutorial de inicio, vuelve a empezar (antes no salía ningún tutorial más)
    if (!E.equipo.length || S.fase === 'elegir' || S.fase === 'nacer' || S.duelo || Date.now() - (T2.fin || 0) < 1500 || (window._vuelaHasta || 0) > Date.now() || (window._vuelaPend && window._vuelaPend())) return; /* ni mientras el icono del menú nuevo vuela a la barra */ /* nada más abrirse algo salta su tutorial */
    if (S.eclosion || window.escenaViva || window.vueltaPendiente || (window.nacePendiente && window.nacePendiente()) || document.querySelector('body > .registro, .vuelta, .ficha-obj, .fo-fondo') || (window.registrosPendientes && window.registrosPendientes())) return; /* sin fichas abiertas, eclosión ni tarjeta de registro en pantalla; el jefe ya no lo retrasa (el combate se para mientras el tutorial pide tocar algo) */
    E.tutos = E.tutos || {}; if (E.tutos.const || (!E.tutos.mejoras && yaHueco())) E.tutos.mejoras = 1; /* también si ya compró el primer hueco antes de que saltara el tutorial */
    const k = ORDEN_TUTOS.find((q) => tutoListo(q) && !E.tutos[q]); if (k) { if (panelAbierto && k !== 'arcon') return; /* espera a que cierres el menú (antes te lo cerraba de golpe) */ empezarTutorial(k); } return; }
  const p = TUTOS[T2.k][T2.i]; if (p.hecho && p.hecho(T2)) return sigTutorial(); const tapado = tutoTapado(T2, p); if (!p.boton && Date.now() - T2.t0 > (tapado ? 4 : p.botonTras || (p.el && !p.el() ? 15 : 30)) * 1000) { /* red de seguridad: ningún paso se queda sin salida (a los 30 s sale «Siguiente» aunque el paso no lo tuviera previsto) */ const d = document.getElementById('tuto'); if (d && !d.querySelector('[data-a=sig]')) d.querySelector('.tuto-pie span').innerHTML = '<button data-a="sig">Siguiente</button>'; } colocarTutorial(); }, 250);
// Aviso, una vez por forma, cuando un Kizuna ya tiene nivel para evolucionar pero le falta algo: así se sabe qué buscar.
setInterval(() => { if (typeof E === 'undefined' || !E.equipo || typeof requisitosEvo !== 'function' || window.ESPERA_TOQUE || (window.tuto && window.tuto.activo)) return;
  for (const id of E.equipo) { const c = E.cr[id], q = c && requisitosEvo(c); if (!q || !q.okNivel || (q.okAfin && q.okPiedra) || c.avEvo === c.etapa || (!q.okAfin && !nivDesb('jardin'))) continue; c.avEvo = c.etapa; /* sin jardín abierto aún no hay cómo subir la amistad: espera */
    const falta = [!q.okAfin ? `amistad (♥ ${q.afinidad}: mímalo en el jardín)` : '', !q.okPiedra ? `una piedra de ${ELEMENTOS[elemDe(c)].nombre} (la sueltan los jefes)` : ''].filter(Boolean).join(' y ');
    aviso(`Para evolucionar, a ${nombreDe(c)} le falta ${falta}`, '#ffd36b'); break; } }, 3000);
// Atascado: a la segunda derrota seguida en la misma fase, una pista concreta de cómo hacerse más fuerte, y el botón de ese menú late (como los menús nuevos).
{ const f = derrota; derrota = function () { const duelo = S.duelo || S.modoLiga /* antes de que acabe: después ya no se sabe, y dos duelos perdidos contaban como atasco */, r = f.apply(this, arguments); try {
    if (duelo) return r; const at = (window._atasco = window._atasco && window._atasco.p === E.prof ? window._atasco : { p: E.prof, n: 0 }); at.n++; if (at.n < 2 || at.dicho) return r; at.dicho = 1; if (window.MOVIL && window.GUIA && GUIA.llama()) return r; /* en el móvil lo dice la pastilla «Siguiente paso», que además lleva al sitio */
    const mejorObj = E.equipo.some((id) => { const c = E.cr[id]; return E.inv.some((it) => (it.nivel || 1) <= c.nivel && gana(it, c) > 0); });
    const estrella = desbloqueada('mejoras') && NODOS.some((n) => abiertoNodo(n) && nivelNodo(n) < n.max && costeNodo(n) <= E.oro);
    const hab = desbloqueada('hab') && E.equipo.some((id) => { const c = E.cr[id]; return (HABS[elemDe(c)] || []).some((d) => (E.runas[elemDe(c) + ':' + d.k] || 0) >= 1 + Math.floor(rangoHab(c, d.k) / 10) && rangoHab(c, d.k) < RANGO_MAX); });
    const evo = E.equipo.some((id) => evoLista(E.cr[id]));
    const [txt, k] = evo ? ['Pista: uno de tus Kizuna puede evolucionar. Abre su ficha.', 'equipo'] : mejorObj ? ['Pista: tienes objetos mejores en la mochila. Abre la ficha de tu Kizuna y póntelos.', 'equipo'] : estrella ? ['Pista: tienes oro para encender estrellas en Constelaciones.', 'mejoras'] : hab ? ['Pista: tienes runas para subir habilidades.', 'hab'] : desbloqueada('mapa') ? ['Pista: vuelve a una fase anterior en el Mapa para entrenar y juntar oro.', 'mapa'] : ['Pista: deja que tu equipo entrene un poco: cada combate da experiencia y oro.', null];
    setTimeout(() => aviso(txt, '#ffd36b'), 1200); if (k && E.desb) { E.desb[k] = 2; sucio = true; }
  } catch (e) {} return r; }; }
{ const f = nuevaPlanta; nuevaPlanta = function (p) { if (window._atasco && p !== window._atasco.p) window._atasco = null; return f.apply(this, arguments); }; }
