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
  if (k === E.dif || k > E.difMax || S.duelo) return;
  E.profD[E.dif] = { prof: E.prof, profMax: E.profMax }; const v = E.profD[k] || { prof: 0, profMax: 0 };
  E.dif = k; E.profMax = v.profMax; nuevaPlanta(v.prof); aviso(`Dificultad: ${DIFS[k].n}`, DIFS[k].col); sucio = true;
}

// ---------- mazmorras: Fundición de Oro y Santuario de Recursos ----------
// Combates especiales con nivel elegible; 3 entradas al día en cada una. Se desbloquean en la constelación.
const MAZMORRAS = {
  oro: { n: 'Fundición de Oro', desc: 'Mucho oro', col: '#ffd36b' },
  rec: { n: 'Santuario de Recursos', desc: 'Polvo, escamas, núcleos y runas', col: '#c8a0ff' },
};
const USOS_MAZ = 3;
E.maz2 = E.maz2 || { dia: '', usos: {}, nv: { oro: 1, rec: 1 }, max: { oro: 1, rec: 1 } };
const hoyMaz = () => window.DIA_SIM != null ? 'd' + window.DIA_SIM : new Date().toISOString().slice(0, 10); // DIA_SIM: días de juego en las simulaciones
const usosMaz = (k) => { if (E.maz2.dia !== hoyMaz()) { E.maz2.dia = hoyMaz(); E.maz2.usos = {}; } return USOS_MAZ - (E.maz2.usos[k] || 0); };
function entrarMazmorra(k) {
  if (S.duelo || S.fase === 'elegir' || usosMaz(k) <= 0) return;
  const nv = E.maz2.nv[k], lineas = zonaDe(Math.min(FIN_DIF, (nv - 1) * 8)).salvajes, niv = 4 + 4 * nv + 50 * (E.dif || 0);
  const j = { maz: k, nivelMaz: nv, nombre: MAZMORRAS[k].n, elo: 0, equipo: [0, 1, 2].map((i) => ({ linea: lineas[i % lineas.length], nivel: niv, genes: { vida: 4 + nv, atq: 4 + nv, def: 4 + nv, vel: 2 + Math.floor(nv / 2) } })) };
  retar(j);
}
{ const f = finDuelo; finDuelo = function (gano) {
  const j = S.duelo; if (!j || !j.maz) return f(gano);
  S.duelo = null; const k = j.maz, nv = j.nivelMaz; E.maz2.usos[k] = (E.maz2.usos[k] || 0) + 1;
  if (gano) {
    if (k === 'oro') { const o = Math.round(1500 * Math.pow(nv, 1.7) * (1 + (E.dif || 0))); E.oro += o; aviso(`${MAZMORRAS[k].n} nv ${nv}: +${fmt(o)} oro`, MAZMORRAS[k].col); }
    else { const M = E.materiales; M.polvo = (M.polvo || 0) + 4 + 2 * nv; M.escama = (M.escama || 0) + 1 + Math.floor(nv / 2); M.nucleo = (M.nucleo || 0) + Math.floor(nv / 3); for (let i = 0; i < 1 + Math.floor(nv / 3); i++) darRuna(); aviso(`${MAZMORRAS[k].n} nv ${nv}: materiales y runas`, MAZMORRAS[k].col); }
    if (nv >= E.maz2.max[k]) E.maz2.max[k] = nv + 1;
  } else aviso(`Has perdido en ${MAZMORRAS[k].n} nv ${nv}`, '#ff8a7a');
  E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; }); nuevaPlanta(E.prof); sucio = true; // vuelve al camino donde estaba
}; }

// ---------- pestaña Mapa: selector de dificultad y pestaña de mazmorras ----------
let verMaz = false;
{ const mapaAntes = pMapa; pMapa = function () {
  const difs = E.difMax > 0 ? h('div', { class: 'actos difs' }, DIFS.slice(0, E.difMax + 1).map((d, k) => h('button', { class: k === E.dif ? 'activo' : '', style: `color:${d.col}`, onclick: () => { cambiarDificultad(k); pintarPanel(); } }, d.n))) : null;
  const tab = mej('desb_maz') > 0 ? h('div', { class: 'subtabs' }, h('button', { class: !verMaz ? 'activo' : '', onclick: () => { verMaz = false; pintarPanel(); } }, 'Actos'), h('button', { class: verMaz ? 'activo' : '', onclick: () => { verMaz = true; pintarPanel(); } }, 'Mazmorras')) : null;
  if (!verMaz || !mej('desb_maz')) return [difs, tab, ...mapaAntes()].filter(Boolean);
  return [difs, tab, h('div', { class: 'mazs' }, Object.keys(MAZMORRAS).map((k) => { const M = MAZMORRAS[k], nv = E.maz2.nv[k], u = usosMaz(k);
    return h('div', { class: 'maz', style: `border-color:${M.col}` }, h('b', { style: `color:${M.col}` }, M.n), h('small', { class: 'tenue' }, M.desc + ` · entradas hoy: ${u} / ${USOS_MAZ}`),
      h('div', { class: 'fila' }, h('button', { disabled: nv <= 1, onclick: () => { E.maz2.nv[k]--; pintarPanel(); } }, '◀'), h('b', null, `Nivel ${nv}`), h('button', { disabled: nv >= E.maz2.max[k], onclick: () => { E.maz2.nv[k]++; pintarPanel(); } }, '▶'),
        h('button', { class: u > 0 ? 'activo' : '', disabled: u <= 0 || !!S.duelo, onclick: () => entrarMazmorra(k) }, 'Entrar'))); }))].filter(Boolean);
}; }
// La mazmorra se abre en la constelación del Explorador, justo después del mapa.
if (!MEJORAS.some((m) => m.id === 'desb_maz')) MEJORAS.push({ id: 'desb_maz', nombre: 'Mazmorras', desc: 'Desbloquea las mazmorras del mapa (oro y recursos)', max: 1 });

// ---------- música de fondo: la melodía de la intro sigue sonando en bucle durante el juego ----------
// (en el móvil no puede sonar hasta el primer toque; por eso espera a que haya habido uno)
{ let tocado = false; ['pointerdown', 'touchend', 'keydown'].forEach((t) => document.addEventListener(t, () => { tocado = true; }, { capture: true, passive: true }));
  setInterval(() => { if (!tocado || S.fase === 'nacer' || S.eclosion) return; if (!musica || musica.parado) { musica = null; musicaIntro(); } }, 3000); }
