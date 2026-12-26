// Aldea: chat, gremios, intercambios, combates contra otros jugadores y liga con Alto Mando.
// De momento todo es local con jugadores simulados. "SERVIDOR" agrupa lo que más adelante irá a internet.

const NPC_NOMBRES = ['Kaizo', 'Mirta', 'Zorrongo', 'Lunaria', 'Takeshi', 'Brisa', 'Vortex', 'Nayeli', 'Grumo', 'Sakura', 'Tifón', 'Ojeda', 'Rayko', 'Melva', 'Tanuki', 'Iker', 'Yuna', 'Bastian', 'Kira', 'Pumba', 'Sonia', 'Drako', 'Aitana', 'Neko', 'Ruperta', 'Hiro', 'Leire', 'Gorka', 'Miyu', 'Fausto', 'Noa', 'Kenji', 'Valkiria', 'Tito', 'Akane', 'Bruno', 'Esme', 'Ryu', 'Carmela', 'Zeta'];
const FRASES = ['¿Alguien cambia un Kizuna de agua?', 'Acabo de evolucionar a mi primer Kizuna de tres formas', 'El jefe del acto 2 pega fortísimo', '¿Qué runas subís primero?', 'Busco gremio activo', 'Cambio Kizuna repetidos, mirad mis ofertas', '¿Alguien para un combate?', 'El Alto Mando está imposible esta semana', 'Un huevo con dos mutaciones, no me lo creo', 'Buenas a todos', 'Las auras de jefe son una pasada', '¿Cuánta amistad hace falta para evolucionar?', 'Mi Selvatrón ya es nivel 30', 'Racha de 7 victorias, a por el cofre'];
const GREMIOS_NPC = ['Garras de Ámbar', 'Los Tormenta', 'Orden del Alba', 'Raíz Profunda', 'Marea Roja'];
const LOGROS_GREMIO = [
  { id: 'caza', nombre: 'Cazadores', desc: 'Derrotar 2.000 enemigos entre todos', meta: 2000, premio: { oro: 20000 } },
  { id: 'duelos', nombre: 'Duelistas', desc: 'Ganar 50 combates de liga entre todos', meta: 50, premio: { runas: 5 } },
  { id: 'fases', nombre: 'Exploradores', desc: 'Superar 100 fases entre todos', meta: 100, premio: { piedras: 2 } },
];

// ---------- estado guardado de la Aldea ----------
function semillaAldea() {
  const r = rngSem(7), jug = NPC_NOMBRES.map((nombre, i) => {
    const nivel = 2 + Math.floor(r() * 30), ids = Object.keys(LINEAS);
    const equipo = Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ linea: ids[Math.floor(r() * ids.length)], nivel: Math.max(1, nivel - Math.floor(r() * 4)), genes: { vida: Math.floor(r() * 15), atq: Math.floor(r() * 15), def: Math.floor(r() * 15), vel: Math.floor(r() * 15) }, rangos: 1 + Math.floor(r() * 6) }));
    return { id: 'npc' + i, nombre, nivel, puntos: 800 + Math.floor(r() * 1400) + nivel * 20, gremio: GREMIOS_NPC[i % GREMIOS_NPC.length], equipo };
  });
  return { jugadores: jug, chat: { general: [], gremio: [] }, gremio: null, logros: {}, cobrados: {}, ofertas: [], liga: { puntos: 1000, racha: 0, ganados: 0, perdidos: 0, defensas: [] }, aporte: { dia: '', kills: 0, cobrado: '' } };
}
E.aldea = E.aldea || semillaAldea();
const A = E.aldea;
const hoy = () => diaLocal();
const npc = (id) => A.jugadores.find((j) => j.id === id);

const SERVIDOR = {
  decir(canal, autor, txt) { const c = A.chat[canal]; c.push({ autor, txt, t: Date.now() }); if (c.length > 60) c.shift(); },
  ranking() { return [...A.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, puntos: j.puntos, gremio: j.gremio })), { id: 'yo', nombre: 'Tú', puntos: A.liga.puntos, gremio: A.gremio && A.gremio.nombre }].sort((a, b) => b.puntos - a.puntos); },
};

// ---------- actividad simulada ----------
/* A un gremio fundado por ti va entrando gente: el primero enseguida y cada vez más despacio, hasta 50. Antes te quedabas solo para siempre. */
function entranAlGremio(n) { const g = A.gremio, libres = A.jugadores.filter((j) => !j.gremio); let nuevos = 0;
  for (let i = 0; i < n && g.miembros.length < 50 && libres.length; i++) if (Math.random() < 1 / (1 + 3 * g.miembros.length)) { const j = libres.splice(Math.floor(Math.random() * libres.length), 1)[0]; j.gremio = g.nombre; g.miembros.push(j.id); if (++nuevos < 4) SERVIDOR.decir('gremio', j.nombre, elige(['¡Hola a todos! Acabo de entrar', 'Gracias por aceptarme', 'Buenas, ¿qué tal por aquí?'])); } }
function latidoAldea() {
  if (Math.random() < 0.5) { const j = elige(A.jugadores); SERVIDOR.decir('general', j.nombre, elige(FRASES)); }
  if (A.gremio && Math.random() < 0.3) { const j = npc(elige(A.gremio.miembros)); if (j) SERVIDOR.decir('gremio', j.nombre, elige(FRASES)); }
  if (A.gremio) { /* el gremio sigue a lo suyo mientras no estás: se cuentan los ratos de 15 s que han pasado desde la última vez, hasta una semana */
    const n = Math.max(1, Math.min(40320, Math.round((Date.now() - (A.tGremio || Date.now())) / 15000))), m = A.gremio.miembros.length, q = Math.min(1, m / 50), suma = (p) => (n > 1 ? Math.round(n * p * q) : Math.random() < p * q ? 1 : 0); A.tGremio = Date.now();
    A.logros.caza = (A.logros.caza || 0) + m * 2 * n; A.logros.fases = (A.logros.fases || 0) + suma(0.2); A.logros.duelos = (A.logros.duelos || 0) + suma(0.05); if (A.gremio.creado) entranAlGremio(n); }
  else A.tGremio = 0;
  ponerOfertas(); mirarMiOferta();
  // si estás en el Alto Mando, te retan
  const pos = SERVIDOR.ranking().findIndex((x) => x.id === 'yo');
  if (pos < 5 && Math.random() < 0.15) { const j = elige(A.jugadores), gana = poderEquipo(E.equipo.map((id) => E.cr[id])) * (0.8 + Math.random() * 0.5) > poderNpc(j); A.liga.defensas.unshift({ rival: j.nombre, gana, t: Date.now() }); A.liga.defensas.length = Math.min(A.liga.defensas.length, 8); A.liga.puntos += gana ? 8 : -12; }
  if (panelAbierto && pest === 'aldea') sucio = true;
}
setInterval(latidoAldea, 15000);
// aporte diario al gremio
const _muere = muereEnemigo;
muereEnemigo = function (e) { if (S.duelo && !S.duelo.maz) return; cierraDiaG(); A.aporte.kills++; if (A.gremio) A.logros.caza = (A.logros.caza || 0) + 1; if (S.duelo) return; /* en las mazmorras y la Grieta la baja cuenta, pero no da oro ni experiencia: su premio va aparte */ return _muere(e); };
/* El premio de los 50 enemigos que se quedó hecho y sin cobrar se da al empezar el día siguiente: antes se perdía. */
function cierraDiaG() { const a = A.aporte; if (a.dia === hoy()) return; A.aporte = { dia: hoy(), kills: 0, cobrado: a.cobrado }; if (!A.gremio || a.kills < 50 || a.cobrado === a.dia) return; const p = premioDiaG(); E.oro += p.oro; for (let k = 0; k < p.runas; k++) darRuna(); aviso(`Premio del gremio sin cobrar: +${fmt(p.oro)} de oro y 1 runa`, '#ffd36b'); }
{ const _pf = premioFase; premioFase = function (d) { if (A.gremio) A.logros.fases = (A.logros.fases || 0) + 1; return _pf(d); }; } /* «Superad N fases»: las tuyas también cuentan (antes, solo las de los demás) */

// ---------- combates asíncronos contra copias de equipos ----------
function poderEquipo(lista) { return lista.reduce((a, c) => { const s = st(c); return a + s.atq * s.vida / s.cad; }, 0); }
function copiaNpc(b) { return { npc: true, linea: b.linea, nivel: b.nivel, genes: b.genes, etapa: LINEAS[b.linea].formas.length - 1 > 0 && b.nivel >= 20 ? Math.min(2, LINEAS[b.linea].formas.length - 1) : b.nivel >= 8 ? Math.min(1, LINEAS[b.linea].formas.length - 1) : 0, afinidad: 30, hab: Object.fromEntries(HABS[LINEAS[b.linea].elem].map((d, i) => [d.k, i < 4 ? b.rangos : 0])), eq: {} }; }
function poderNpc(j) { return poderEquipo(j.equipo.map(copiaNpc)); }
function retar(j) {
  if (S.duelo) return aviso('Termina antes el combate', '#ff8a7a'); /* antes el botón no hacía nada ni decía por qué */ if (S.fase === 'elegir') return;
  S.duelo = j; S.dueloCamino = false; S.proy = []; S.prop = null; S.paso = null; if (typeof limpiarEstados === 'function') limpiarEstados();
  S.nComb = (S.nComb || 0) + 1; // número de combate (para el detector de atasco)
  S.enemigos = j.equipo.map((b, k) => { const c = copiaNpc(b); c.vida = st(c).vida; return { c, n: 90 + k, x: AN / 2 + 300, yaw: 0, flash: 0, anim: null, tAnim: 0, tAtq: 1 + k * 0.3, tH1: 5, tH2: 9, ko: 0, entra: 1, cds: {} }; });
  E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; });
  S.fase = 'combate'; S.t = 0; if (typeof precargaCombate === 'function') precargaCombate(); aviso(j.maz ? `${j.nombre}, nivel ${j.nivelMaz}` : `¡Combate contra ${j.nombre}!`, '#ffd36b'); abrirPanel(false); // S.t: reloj del combate (límite LIMITE_COMBATE)
}
const _vic = victoria, _der = derrota;
victoria = function () { if (S.duelo) return finDuelo(true); return _vic(); };
derrota = function () { if (S.duelo) return finDuelo(false); return _der(); };

// ---------- intercambios ----------
const sumaGenes = (c) => { const g = (c && c.genes) || {}; return (g.vida || 0) + (g.atq || 0) + (g.def || 0) + (g.vel || 0); };
// De los tuyos de esa especie se entrega el de peores genes (a igualdad, el de menos nivel): antes se iba el primero del jardín, aunque fuera el bueno, y sin decir cuál.
const elegidoCambio = (o) => E.caja.map((id) => E.cr[id]).filter((c) => c && c.linea === o.pide && !c.brilla) /* un brillante no se entrega por una oferta corriente */.sort((a, b) => sumaGenes(a) - sumaGenes(b) || a.nivel - b.nivel)[0];
// En los cambios se dan y se reciben Kizuna (los huevos son cosa de la cría). El que llega viene en su primera forma y al mismo nivel que el que entregas.
const OFERTAS_MAX = 5, OFERTA_CADA = 12 * 60000, OFERTA_DURA = 8 * 3600000; // una oferta nueva cada 12 min, también con el juego cerrado; cada una dura 8 h
const paraCambios = () => { const l = []; for (let d = 0; d <= (E.difMax || 0); d++) l.push(...especiesDif(d)); return l.filter((id) => LINEAS[id] && seConsigue(id)); }; // especies de las dificultades que tienes abiertas
function nuevaOferta(t) {
  const dar = paraCambios(), mias = [...new Set(E.caja.map((id) => E.cr[id]).filter(Boolean).map((c) => c.linea))], pide = mias.length && Math.random() < 0.6 ? elige(mias) : elige(dar), l = dar.filter((x) => x !== pide && !A.ofertas.some((o) => o.da === x)); /* más de la mitad piden algo que tienes en el jardín: antes casi ninguna se podía aceptar */
  if (l.length) A.ofertas.push({ id: 'o' + t + Math.random().toString(36).slice(2, 6), de: elige(A.jugadores).id, da: elige(l), pide, genes: genesAlAzar(), t });
}
function ponerOfertas() {
  const ya = Date.now(); if (A.ofSig > ya + OFERTA_CADA) A.ofSig = ya + OFERTA_CADA; /* con el reloj del móvil puesto hacia atrás, no llegaba ninguna hasta la hora de antes */ A.ofertas = (A.ofertas || []).filter((o) => LINEAS[o.da] && LINEAS[o.pide] && npc(o.de) && seConsigue(o.da) && ya - (o.t = Math.min(o.t || ya, ya)) < OFERTA_DURA); for (const o of A.ofertas) o.genes = o.genes || genesAlAzar();
  if (!A.ofSig) { A.ofSig = ya + OFERTA_CADA; while (A.ofertas.length < 4) { const n = A.ofertas.length; nuevaOferta(ya); if (A.ofertas.length === n) break; } } // la primera vez ya hay donde elegir
  if (A.ofertas.length >= OFERTAS_MAX) A.ofSig = Math.max(A.ofSig, ya + OFERTA_CADA);
  for (let n = 0; n < OFERTAS_MAX && A.ofertas.length < OFERTAS_MAX && ya >= A.ofSig; n++) { nuevaOferta(A.ofSig); A.ofSig = Math.max(A.ofSig + OFERTA_CADA, ya - OFERTAS_MAX * OFERTA_CADA); }
}
function entregar(c) { devuelveRunas(c); for (const t in c.eq) if (c.eq[t]) desequipar(c, t); /* su equipo vuelve a la mochila, y las runas que llevaba gastadas */ E.caja.splice(E.caja.indexOf(c.id), 1); delete E.cr[c.id]; }
let cambioHecho = null; // lo último que has recibido, para enseñarlo arriba
function recibir(linea, genes, nivel) {
  const nueva = E.dex[linea + ':0'] !== 2, c = crearCriatura(linea, 1); c.nivel = nivel; c.genes = { vida: genes.vida, atq: genes.atq, def: genes.def, vel: genes.vel }; verStats++; c.vida = st(c).vida; E.caja.push(c.id);
  cambioHecho = { c: c.id, t: Date.now() }; if (TURBO === 1) sfx('registro'); if (nueva && typeof mostrarRegistro === 'function') { S.nace = linea; mostrarRegistro(); } sucio = true; return c;
}
function aceptarOferta(o) {
  const mio = elegidoCambio(o); if (!A.ofertas.includes(o)) return; if (!mio) return aviso('No tienes ese Kizuna en el jardín');
  const nv = mio.nivel; if (A.mia && A.mia.c === mio.id) A.mia = null; /* lo has entregado tú: sin el aviso de que se retira, que tapaba el del cambio */ entregar(mio); A.ofertas = A.ofertas.filter((x) => x !== o); if (A.ofertas.length === OFERTAS_MAX - 1) A.ofSig = Date.now() + OFERTA_CADA;
  const c = recibir(o.da, o.genes, nv); aviso(`Cambio hecho: ${nombreDe(c)} llega a tu jardín`, '#8fffb0');
}
// Tu oferta: el Kizuna sigue en tu jardín hasta que aceptas; al rato (de 6 a 20 min) alguien propone uno suyo con genes parecidos y decides.
const esperaOferta = () => Date.now() + (6 + Math.random() * 14) * 60000;
function publicarOferta(c) { if (!c || !E.caja.includes(c.id) || A.mia) return; A.mia = { c: c.id, t: esperaOferta(), prop: null }; aviso(`Ofreces a ${nombreDe(c)}: te avisamos cuando alguien responda`, '#8fffb0'); sucio = true; }
function mirarMiOferta() {
  const m = A.mia; if (!m) return; const c = E.cr[m.c]; if (!c || !E.caja.includes(m.c)) { A.mia = null; sucio = true; aviso(`Se retira tu oferta: ${c ? nombreDe(c) : 'ese Kizuna'} ya no está en el jardín`, '#ffb070'); return; } // antes se retiraba sin decir nada y se seguía esperando
  if (!m.prop && m.t > Date.now() + 20 * 60000) m.t = esperaOferta(); // reloj hacia atrás: nunca más de los 20 minutos que dice
  if (m.prop && !(LINEAS[m.prop.da] && npc(m.prop.de))) m.prop = null;
  if (!m.prop && Date.now() >= m.t) { const mis = sumaGenes(c), l = paraCambios().filter((id) => id !== c.linea); if (!l.length) return; const cerca = (g) => Math.abs(sumaGenes({ genes: g }) - mis); m.prop = { de: elige(A.jugadores).id, da: elige(l), genes: [0, 1, 2, 3].map(() => genesAlAzar()).sort((a, b) => cerca(a) - cerca(b))[0] }; aviso(`${npc(m.prop.de).nombre} te ofrece ${LINEAS[m.prop.da].formas[0].nombre} por tu ${nombreDe(c)}`, '#8fffb0'); sucio = true; }
}
function responderOferta(si) { const m = A.mia, c = m && E.cr[m.c]; if (!m || !m.prop || !c || !E.caja.includes(m.c)) return; const p = m.prop; if (!si) { m.prop = null; m.t = esperaOferta(); aviso('Oferta rechazada: seguimos buscando', '#c8c0d8'); sucio = true; return; } const nv = c.nivel; A.mia = null; entregar(c); aviso(`Cambio hecho: ${nombreDe(recibir(p.da, p.genes, nv))} llega a tu jardín`, '#8fffb0'); }

// ---------- interfaz ----------
PEST.aldea = 'Aldea';
let aldeaTab = 'chat', ofertaSel = null;
const _desb = desbloqueada;
desbloqueada = function (k) { return k === 'aldea' ? E.profMax >= 20 : _desb(k); };
function pAldea() {
  const tabs = h('div', { class: 'actos' }, [['chat', 'Chat', 'chat'], ['gremio', 'Gremio', 'gremio'], ['liga', 'Liga', 'trofeo'], ['cambio', 'Cambios', 'cambio']].map(([k, t, ic]) => h('button', { class: aldeaTab === k ? 'activo' : '', onclick: () => { aldeaTab = k; pintarPanel(); } }, window.MOVIL ? h('img', { class: 'ico-pest', src: ICO_SVG[ic], alt: '' }) : null, t, k === 'cambio' && A.mia && A.mia.prop && aldeaTab !== k ? h('i', { class: 'aviso-pest' }, '1') : k === 'gremio' && aldeaTab !== k && porCobrarG() ? h('i', { class: 'aviso-pest' }, String(porCobrarG())) : null)));
  return [tabs, ...({ chat: aChat, gremio: aGremio, liga: aLiga, cambio: aCambio }[aldeaTab]())];
}
let canalSel = 'general', confirmaSalir = 0;
function aChat() {
  if (!A.gremio) canalSel = 'general'; /* al salir del gremio te quedabas escribiendo en un canal vacío */
  const caja = h('div', { class: 'chat' }, A.chat[canalSel].slice(-40).map((m) => h('div', null, h('b', { style: m.autor === 'Tú' ? 'color:#8fffb0' : '' }, m.autor + ': '), m.txt)));
  setTimeout(() => (caja.scrollTop = 1e6), 0);
  const entrada = h('input', { class: 'entrada', placeholder: 'Escribe un mensaje…', maxlength: 120, onkeydown: (e) => { if (e.key === 'Enter' && entrada.value.trim()) { SERVIDOR.decir(canalSel, 'Tú', entrada.value.trim()); entrada.value = ''; pintarPanel(); } } });
  const EMO = ['😀', '😂', '😍', '😎', '😭', '😡', '👍', '👎', '🔥', '💧', '🌿', '⚡', '🥚', '🏆', '❤️', '✨'];
  const emojis = h('div', { class: 'emojis' }, EMO.map((x) => h('span', { onclick: () => { entrada.value += x; entrada.focus(); } }, x)));
  return [h('div', { class: 'subtabs' }, h('button', { class: canalSel === 'general' ? 'activo' : '', onclick: () => { canalSel = 'general'; pintarPanel(); } }, 'General'), h('button', { class: canalSel === 'gremio' ? 'activo' : '', disabled: !A.gremio, onclick: () => { canalSel = 'gremio'; pintarPanel(); } }, 'Gremio')), caja, h('div', { class: 'fila-chat' }, entrada, h('button', { onclick: () => { if (entrada.value.trim()) { SERVIDOR.decir(canalSel, 'Tú', entrada.value.trim()); entrada.value = ''; pintarPanel(); } } }, 'Enviar')), emojis, h('p', { class: 'tenue' }, 'De momento, a los demás los mueve el juego: todavía no hay otras personas conectadas.')];
}
function aGremio() {
  if (!A.gremio) {
    return [h('p', { class: 'tenue' }, 'Únete a un gremio: da un premio cada día y otros más grandes entre todos.'),
      h('input', { id: 'nomGremio', class: 'entrada', placeholder: 'Nombre del gremio nuevo', maxlength: 24 }), h('button', { disabled: E.oro < 5000, onclick: () => { const n = (document.getElementById('nomGremio').value || '').trim(); if (!n) return aviso('Escribe un nombre'); E.oro -= 5000; A.gremio = { nombre: n.slice(0, 24), miembros: [], creado: true }; pintarPanel(); } }, 'Fundar gremio (5.000 oro)'),
      h('h3', null, 'Gremios abiertos'),
      ...GREMIOS_NPC.map((g) => h('div', { class: 'linea' }, h('div', null, h('b', null, g), h('small', { class: 'tenue' }, ` · ${A.jugadores.filter((j) => j.gremio === g).length} miembros`)), h('button', { onclick: () => { A.gremio = { nombre: g, miembros: A.jugadores.filter((j) => j.gremio === g).map((j) => j.id) }; pintarPanel(); } }, 'Unirse')))];
  }
  const dia = A.aporte.dia === hoy() ? Math.min(50, A.aporte.kills) : 0, pieza = (ico, t) => h('span', { class: 'mi-p' }, h('img', { src: ICO_SVG[ico], alt: '' }), t);
  const ficha = (ico, txt, v, meta, p, alCobrar, hecha) => { const lista = !hecha && v >= meta; /* igual que las misiones: qué hacer, cuánto llevas y qué da */
    return h('div', { class: 'linea mision' + (lista ? ' lista' : '') }, h('img', { class: 'mi-ico', src: ICO_SVG[ico], alt: '' }),
      h('div', null, h('b', null, txt), h('div', { class: 'mi-barra' }, medidor(Math.min(1, v / meta), lista || hecha ? '#6fe08a' : '#ffd36b'), h('span', null, `${fmt(Math.min(v, meta))} / ${fmt(meta)}`)), h('div', { class: 'mi-premio' }, p.oro ? pieza('moneda', fmt(p.oro)) : null, p.runas ? pieza('hab', p.runas + (p.runas > 1 ? ' runas' : ' runa')) : null, p.piedras ? pieza('evolucion', p.piedras + ' piedras') : null)),
      lista ? h('button', { class: 'activo', onclick: () => { alCobrar(); E.oro += p.oro || 0; for (let k = 0; k < (p.runas || 0); k++) darRuna(); for (let k = 0; k < (p.piedras || 0); k++) darPiedra(); pintarPanel(); } }, 'Cobrar') : h('span', { class: 'mi-pct' }, hecha ? 'Cobrado' : Math.floor((100 * v) / meta) + ' %')); };
  return [h('h3', null, `${A.gremio.nombre} · ${A.gremio.miembros.length + 1} miembro${A.gremio.miembros.length ? 's' : ''}`),
    ficha('aventura', 'Derrota 50 enemigos hoy', dia, 50, premioDiaG(), () => { A.aporte.cobrado = hoy(); }, A.aporte.cobrado === hoy()),
    h('h3', null, 'Entre todos'),
    ...LOGROS_GREMIO.map((l) => ficha(l.ico, l.txt(fmt(metaG(l))), Math.floor(A.logros[l.id] || 0), metaG(l), premioG(l), () => { A.cobrados[l.id] = nivelG(l) + 1; })),
    h('h3', null, 'Miembros'), h('div', { class: 'mini tenue' }, ['Tú', ...A.gremio.miembros.map((id) => npc(id)).filter(Boolean).slice(0, window.MOVIL ? 9 : 999).map((j) => j.nombre)].join(' · ') + (window.MOVIL && A.gremio.miembros.length > 9 ? ` y ${A.gremio.miembros.length - 9} más` : '') + (A.gremio.creado && A.gremio.miembros.length < 50 ? '. Cada poco entra alguien.' : '')),
    h('button', { class: Date.now() < confirmaSalir ? 'activo' : '', onclick: () => { if (Date.now() < confirmaSalir) { confirmaSalir = 0; if (A.gremio.creado) for (const id of A.gremio.miembros) { const j = npc(id); if (j) j.gremio = null; } A.gremio = null; A.chat.gremio = []; /* si no, en el gremio siguiente salía la charla del anterior */ } else { confirmaSalir = Date.now() + 4000; setTimeout(() => { if (panelAbierto && pest === 'aldea') sucio = true; }, 4100); } /* fundar uno cuesta 5000 de oro: un toque sin querer lo perdía */ pintarPanel(); } }, Date.now() < confirmaSalir ? (A.gremio.creado ? '¿Seguro? Se pierde el gremio que fundaste' : '¿Seguro?') : 'Salir del gremio')];
}
function aLiga() {
  const rk = SERVIDOR.ranking(), yo = rk.findIndex((x) => x.id === 'yo'), L = A.liga;
  const fila = (x, i) => h('div', { class: 'linea' + (x.id === 'yo' ? ' sel' : '') }, h('b', { style: 'width:28px' }, i < 5 ? '★' + (i + 1) : '#' + (i + 1)),
    h('div', null, h('b', null, x.nombre), h('small', { class: 'tenue' }, ` · ${fmt(x.puntos)} pts${x.gremio ? ' · ' + x.gremio : ''}`)),
    x.id === 'yo' ? null : h('button', { onclick: () => retar(npc(x.id)) }, 'Retar'));
  return [h('p', { class: 'mini' }, `Tu puesto: ${yo + 1} · ${fmt(L.puntos)} puntos · racha ${L.racha} (cada 10 victorias seguidas, cofre especial) · ${L.ganados} G / ${L.perdidos} P`),
    h('h3', null, 'Alto Mando'), ...rk.slice(0, 5).map(fila),
    h('h3', null, 'Clasificación'), ...rk.slice(5, 25).map((x, i) => fila(x, i + 5)),
    L.defensas.length ? h('h3', null, 'Defensas del Alto Mando') : null,
    ...L.defensas.map((d) => h('div', { class: 'mini' }, `${d.gana ? '✓ Defendiste contra' : '✗ Perdiste contra'} ${d.rival}`))];
}
// ---------- Liga con ELO, clasificación completa y camino del Alto Mando ----------
(() => { // más jugadores simulados para la clasificación
  const r = rngSem(99), ids = Object.keys(LINEAS), sil = ['ka', 'mi', 'ro', 'zu', 'ta', 'ne', 'lo', 'ri', 'sa', 'go', 'ya', 'ki', 'du', 'pe', 'xa'];
  while (A.jugadores.length < 400) {
    const i = A.jugadores.length, nombre = (sil[Math.floor(r() * 15)] + sil[Math.floor(r() * 15)] + (r() < 0.5 ? sil[Math.floor(r() * 15)] : '')).replace(/^./, (c) => c.toUpperCase()) + (r() < 0.3 ? Math.floor(r() * 99) : '');
    const nivel = 1 + Math.floor(Math.pow(r(), 1.8) * 45);
    A.jugadores.push({ id: 'npc' + i, nombre, nivel, puntos: 0, gremio: r() < 0.6 ? GREMIOS_NPC[i % 5] : null, equipo: Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ linea: ids[Math.floor(r() * ids.length)], nivel, genes: { vida: Math.floor(r() * 15), atq: Math.floor(r() * 15), def: Math.floor(r() * 15), vel: Math.floor(r() * 15) }, rangos: 1 + Math.floor(r() * 6) })) });
  }
  for (const j of A.jugadores) if (j.elo == null) j.elo = Math.round(800 + j.nivel * 22 + (hashTxt(j.id) % 200));
  if (A.liga.elo == null) A.liga.elo = 1000;
  A.liga.camino = A.liga.camino || null;
})();
// Partidas antiguas: los rivales y las ofertas guardados pueden apuntar a especies que ya no existen (rompían la Liga y los Cambios al pintarse).
{ const ids = Object.keys(LINEAS), vale = (l) => (LINEAS[l] ? l : ids[hashTxt(String(l)) % ids.length]); for (const j of A.jugadores) for (const b of j.equipo || []) b.linea = vale(b.linea); A.ofertas = (A.ofertas || []).filter((o) => LINEAS[o.da] && LINEAS[o.pide]); }
SERVIDOR.ranking = () => [...A.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, elo: j.elo, gremio: j.gremio })), { id: 'yo', nombre: 'Tú', elo: A.liga.elo, gremio: A.gremio && A.gremio.nombre }].sort((a, b) => b.elo - a.elo);
const esperado = (a, b) => 1 / (1 + Math.pow(10, (b - a) / 400));
function finDuelo(gano) {
  const j = S.duelo; S.duelo = null; const L = A.liga, K = 32, ea = esperado(L.elo, j.elo), d = Math.round(K * ((gano ? 1 : 0) - ea)), esCamino = !!(S.dueloCamino && L.camino), yaCampeon = L.diaCampeon === hoy(); S.dueloCamino = false; /* esCamino: solo cuentan para el Alto Mando los duelos contra el asiento que toca (antes valía ganar a cualquiera de la Clasificación con el camino abierto) */
  L.elo += d; j.elo -= d;
  if (gano) { L.ganados++; const cuenta = d >= 4 || (esCamino && !yaCampeon); if (cuenta) L.racha++; /* contra rivales muy flojos (casi no dan ELO) la racha no sube: si no, el cofre especial se farmeaba sin límite */ if (A.gremio) A.logros.duelos = (A.logros.duelos || 0) + 1; aviso(`Has ganado a ${j.nombre} (${d >= 0 ? '+' : ''}${d} ELO)` + (cuenta ? '' : ' · rival demasiado flojo: no suma racha'), '#8fffb0');
    if (cuenta && L.racha % 10 === 0) { darObjeto(forzarRareza(nivelProf(E.prof) + 5, 4)); darRuna(); darRuna(); darPiedra(); aviso(`¡Racha de ${L.racha}! Cofre especial de liga`, '#ffd36b'); } }
  else { L.perdidos++; L.racha = 0; aviso(`${j.nombre} te ha ganado (${d} ELO)`, '#ff9a8a'); }
  if (esCamino) { if (gano) { L.camino.paso++; if (L.camino.paso >= 5) { L.campeon = (L.campeon || 0) + 1; L.camino = null; if (yaCampeon) aviso('¡Has vencido otra vez al Alto Mando! El premio de campeón es uno al día', '#ffd36b'); else { L.diaCampeon = hoy(); aviso('¡Has vencido al Alto Mando! Eres campeón', '#ffd36b'); darObjeto(forzarRareza(nivelProf(E.prof) + 8, 4)); darPiedra(); darPiedra(); } /* un premio de campeón al día: el Alto Mando no sube de nivel y se podía repetir sin límite */ } else aviso(`Avanzas: te enfrentas al puesto ${5 - L.camino.paso}`, '#ffd36b'); } else { aviso('Quedas fuera del Alto Mando', '#ff9a8a'); L.camino = null; } }
  E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; }); sucio = true; if (L.camino && S.modoLiga /* con un camino a medias de otro día, un duelo suelto te metía en el Alto Mando sin arena */) { S.fase = 'liga'; S.enemigos = []; setTimeout(() => { if (A.liga.camino && S.fase === 'liga') retarSiguiente(); }, 2500); } else salirLiga();
}
let ligaTab = 'mando', confirmaLiga = 0, quietaLiga = 0; // quietaLiga: hasta entonces no vale el segundo toque de un doble toque
/* Los cinco asientos se fijan al entrar: a quien ganas le baja el ELO y, si se volvían a calcular, salía «vencido» uno contra el que no habías luchado. */
function altoMando() { const rk = SERVIDOR.ranking().filter((x) => x.id !== 'yo'), c = A.liga.camino, de = (ids) => ids.map((id) => rk.find((x) => x.id === id)).filter(Boolean); if (!c) return rk.slice(0, 5); if (!c.ids || de(c.ids).length < 5) c.ids = rk.slice(0, 5).map((x) => x.id); return de(c.ids); }
aLiga = function () {
  const rk = SERVIDOR.ranking(), yo = rk.findIndex((x) => x.id === 'yo'), L = A.liga, top5 = altoMando();
  const sub = h('div', { class: 'subtabs' }, h('button', { class: ligaTab === 'mando' ? 'activo' : '', onclick: () => { ligaTab = 'mando'; pintarPanel(); } }, 'Alto Mando'), h('button', { class: ligaTab === 'rank' ? 'activo' : '', onclick: () => { ligaTab = 'rank'; pintarPanel(); } }, 'Clasificación'));
  const cab = h('p', { class: 'mini' }, `Tu ELO: ${L.elo} · puesto ${yo + 1} de ${rk.length} · racha ${L.racha} (cofre a las ${10 * Math.floor(L.racha / 10) + 10}) · ${L.ganados}\u00a0G\u00a0/\u00a0${L.perdidos}\u00a0P${L.campeon ? ' · campeón ×' + L.campeon : ''}`);
  if (ligaTab === 'mando') {
    const paso = L.camino ? L.camino.paso : -1;
    const asientos = [4, 3, 2, 1, 0].map((pos, k) => { const x = top5[pos], j = npc(x.id), act = paso === k, hecho = paso > k;
      return h('div', { class: 'asiento' + (act ? ' actual' : '') + (hecho ? ' hecho' : '') }, window.MOVIL ? h('b', null, x.nombre, h('small', null, pos === 0 ? 'Campeón' : 'Alto Mando ' + (pos + 1)), h('small', null, `${x.elo}\u00a0ELO`)) : h('b', null, `${pos === 0 ? 'Campeón' : 'Alto Mando ' + (pos + 1)}`), h('div', { class: 'eq-mando' }, j.equipo.map((b) => { const cara = retrato(LINEAS[b.linea].formas[Math.min(LINEAS[b.linea].formas.length - 1, b.nivel >= 20 ? 2 : b.nivel >= 8 ? 1 : 0)]); return window.MOVIL ? h('i', { class: 'cara-liga', style: `--ct:${ELEMENTOS[LINEAS[b.linea].elem].color}` }, cara) : cara; })), window.MOVIL ? null : h('span', null, `${x.nombre} · ${x.elo} ELO`),
        act ? h('button', { class: 'activo', onclick: () => { if (S.duelo) return S.modoLiga ? abrirPanel(false) : aviso('Termina antes el combate', '#ff8a7a'); /* con el combate en marcha no hacía nada: ahora lo enseña */ if (S.fase === 'elegir' || S.fase === 'nacer') return; if (!S.modoLiga) { S.modoLiga = true; fondoAventura = fondo; fondo = crearFondo(ZONA_LIGA); S.enemigos = []; S.proy = []; S.prop = null; S.paso = null; S.fase = 'liga'; } /* camino que quedó a medias al cerrar el juego: se vuelve a la arena */ retarSiguiente(); } }, S.duelo && S.modoLiga ? 'Ver el combate' : 'Luchar') : hecho ? h('small', null, '✓ vencido') : null); });
    return [sub, cab, h('p', { class: 'tenue mini' }, 'Vence uno tras otro del 5.º al Campeón. Si pierdes, vuelves a empezar. ' + (L.diaCampeon === hoy() ? 'El premio de hoy ya es tuyo: mañana, otro.' : `Premio, una vez al día: objeto ${RAREZAS[4].nombre.toLowerCase()} y 2 piedras de evolución.`)),
      paso < 0 ? h('button', { class: 'activo', onclick: () => { entrarLiga(); quietaLiga = Date.now() + 700; pintarPanel(); } }, 'Entrar en la Liga') : h('button', { class: Date.now() < confirmaLiga ? 'activo' : '', onclick: () => { if (Date.now() < quietaLiga) return; /* «Abandonar» sale donde estaba «Entrar»: con un doble toque se entraba y se salía */
        if (Date.now() >= confirmaLiga) { confirmaLiga = Date.now() + 4000; quietaLiga = Date.now() + 450; setTimeout(() => { if (panelAbierto && pest === 'aldea') sucio = true; }, 4100); return pintarPanel(); } /* un toque sin querer costaba el combate y la racha */ confirmaLiga = 0;
        if (S.duelo && S.modoLiga) finDuelo(false); /* abandonar en pleno duelo es perderlo (antes el duelo seguía en marcha y se daba por ganado con la primera sala de salvajes). Si el combate es de una mazmorra, no se toca: se perdía, con su llave */ if (L.camino) { L.camino = null; if (S.modoLiga) salirLiga(); } pintarPanel(); } }, Date.now() >= confirmaLiga ? 'Abandonar la Liga' : S.duelo && S.modoLiga ? `¿Seguro? Pierdes el combate${L.racha ? ' y la racha' : ''}` : '¿Seguro? Pierdes lo avanzado'), h('div', { class: 'camino-liga' }, asientos)];
  }
  const fila = (x, i) => h('div', { class: 'linea' + (x.id === 'yo' ? ' sel' : '') }, h('b', { style: 'width:40px' }, '#' + (i + 1)), h('div', null, h('b', null, x.nombre), h('small', { class: 'tenue' }, ` · ${x.elo} ELO${x.gremio ? ' · ' + x.gremio : ''}`)), x.id === 'yo' ? null : h('button', { onclick: () => retar(npc(x.id)) }, 'Retar'));
  return [sub, cab, h('h3', null, 'Cerca de ti'), ...rk.slice(Math.max(0, yo - 5), yo + 6).map((x) => fila(x, rk.indexOf(x))), h('h3', null, 'Top 100'), ...rk.slice(0, 100).map(fila)];
};
// ---------- Cambios: qué recibes, qué entregas, genes y confirmación ----------
let ofertaConf = null, confDesde = 0;
function aCambio() {
  ponerOfertas(); mirarMiOferta();
  const mios = E.caja.map((id) => E.cr[id]).filter(Boolean), nom = (l) => LINEAS[l].formas[0].nombre, es = (id) => E.cr[id] && E.cr[id].linea, sum = (g) => sumaGenes({ genes: g });
  const genes = (g) => h('div', { class: 'cam-genes' }, h('b', null, `Genes ${sum(g)}`), [['Vida', g.vida], ['Daño', g.atq], ['Resist.', g.def], ['Veloc.', g.vel]].map(([n, v]) => h('span', null, n + ' ', h('b', null, v))));
  const lado = (tit, el, cara, nombre, sub, clase) => h('div', { class: 'cam-lado ' + (clase || ''), style: `--ct:${ELEMENTOS[el].color}` }, h('small', null, tit), h('div', { class: 'cam-cara' }, cara, h('img', { src: icoTipo(el), alt: ELEMENTOS[el].nombre })), h('b', null, nombre), h('small', null, sub));
  const trato = (de, da, g, mio, pide, pie, nota) => h('div', { class: 'cambio' }, h('div', { class: 'cam-cab' }, h('b', null, de), h('small', null, nota)), h('div', { class: 'cam-fila' }, lado('Recibes', LINEAS[da].elem, retrato(LINEAS[da].formas[0]), nom(da), mio ? `nv. ${mio.nivel}` : 'al nivel del tuyo'), h('img', { class: 'cam-flecha', src: ICO_SVG.cambio, alt: '' }),
    mio ? lado('Entregas', elemDe(mio), retrato(formaDe(mio)), nombreDe(mio), `nv. ${mio.nivel} · genes ${sumaGenes(mio)}`) : lado('Pide', LINEAS[pide].elem, retrato(LINEAS[pide].formas[0]), nom(pide), E.equipo.some((id) => es(id) === pide) ? 'está en tu equipo' : mios.some((c) => c.linea === pide) ? 'el tuyo es brillante' : (E.expe || []).some((q) => q && q.ids.some((id) => es(id) === pide)) ? 'está de expedición' : 'no lo tienes' /* antes decía «no lo tienes» también con el tuyo en el equipo */, 'falta')), genes(g), pie);
  const r = [h('p', { class: 'nota' }, 'Entregas un Kizuna de tu jardín y recibes otro del mismo nivel, en su primera forma.')];
  const nuevo = cambioHecho && Date.now() - cambioHecho.t < 60000 && E.cr[cambioHecho.c]; if (nuevo) r.push(h('div', { class: 'cambio hecho' }, h('div', { class: 'cam-fila' }, lado('Ha llegado a tu jardín', elemDe(nuevo), retrato(formaDe(nuevo)), nombreDe(nuevo), `nv. ${nuevo.nivel}`)), genes(nuevo.genes)));
  const m = A.mia, mc = m && E.cr[m.c];
  if (mc) r.push(h('h3', null, 'Tu oferta'), m.prop ? trato(`${npc(m.prop.de).nombre} te propone`, m.prop.da, m.prop.genes, mc, mc.linea, h('div', { class: 'cam-pie' }, h('button', { onclick: () => { responderOferta(false); pintarPanel(); } }, 'Rechazar'), h('button', { class: 'activo', onclick: () => { responderOferta(true); pintarPanel(); $('contenido').scrollTop = 0; } }, 'Aceptar')), '')
    : h('div', { class: 'cambio espera' }, h('div', { class: 'cam-fila' }, lado('Ofreces', elemDe(mc), retrato(formaDe(mc)), nombreDe(mc), `nv. ${mc.nivel} · genes ${sumaGenes(mc)}`), h('div', { class: 'cam-texto' }, h('b', null, 'Buscando a alguien'), h('small', null, 'La respuesta tarda entre 6 y 20 minutos. Hasta que aceptes, sigue siendo tuyo; si sale del jardín, la oferta se retira.'), h('button', { onclick: () => { A.mia = null; pintarPanel(); } }, 'Retirar la oferta')))));
  r.push(h('h3', null, 'Ofertas de otros jugadores'), A.ofertas.length ? null : h('p', { class: 'tenue mini' }, 'Ahora mismo no hay ninguna. Llega una nueva cada pocos minutos.'));
  const caduca = (o) => { const m = (o.t + OFERTA_DURA - Date.now()) / 60000; return 'caduca en ' + (m >= 60 ? Math.floor(m / 60) + '\u00a0h' : Math.max(1, Math.round(m)) + '\u00a0min'); };
  const orden = A.ofertas.map((o) => [o, elegidoCambio(o)]).sort((a, b) => !!b[1] - !!a[1]); // primero las que puedes aceptar
  for (const [o, mio] of orden) { const conf = ofertaConf === o.id && !!mio;
    r.push(trato(npc(o.de).nombre, o.da, o.genes, mio, o.pide, !mio ? null : conf ? h('div', { class: 'cam-pie' }, h('button', { onclick: () => { ofertaConf = null; pintarPanel(); } }, 'Cancelar'), h('button', { class: 'activo', onclick: () => { if (Date.now() - confDesde < 450) return; /* un doble toque en «Cambiar» caía aquí y lo entregaba sin preguntar */ aceptarOferta(o); ofertaConf = null; pintarPanel(); $('contenido').scrollTop = 0; /* arriba está el que acaba de llegar */ } }, `Entregar a ${nombreDe(mio)}`)) : h('div', { class: 'cam-pie' }, h('button', { class: 'activo', onclick: () => { ofertaConf = o.id; confDesde = Date.now(); pintarPanel(); } }, 'Cambiar')), caduca(o))); }
  if (!mc) { const sel = E.caja.includes(ofertaSel) ? E.cr[ofertaSel] : null;
    r.push(h('h3', null, 'Ofrecer uno de tu jardín'), !mios.length ? h('p', { class: 'tenue mini' }, 'No tienes Kizuna guardados en el jardín.') : h('div', { class: 'rejilla almacen' }, mios.map((c) => h('div', { class: 'mini-ficha' + (ofertaSel === c.id ? ' sel' : ''), title: `${nombreDe(c)} nv. ${c.nivel}\nGenes ${c.genes.vida}/${c.genes.atq}/${c.genes.def}/${c.genes.vel}`, onclick: () => { ofertaSel = c.id; pintarPanel(); } }, retrato(formaDe(c)), window.MOVIL ? h('b', null, c.nivel) : null, c.brilla && window.MOVIL ? h('img', { class: 'n-brilla', src: ICO_SVG.brillo, alt: 'Brillante' }) : null))),
      sel ? genes(sel.genes) : null, h('button', { class: 'cam-publicar ' + (sel ? 'activo' : ''), disabled: !sel, onclick: () => { publicarOferta(sel); ofertaSel = null; pintarPanel(); } }, sel ? `Ofrecer a ${nombreDe(sel)}` : 'Elige uno para ofrecerlo')); }
  return r;
}
// misiones de gremio más difíciles, por niveles: al cobrar una sale la siguiente, tres veces mayor y con más premio. El oro sigue al de las fases (los 50.000 fijos no valían nada a las veinte horas)
LOGROS_GREMIO.length = 0;
LOGROS_GREMIO.push(
  { id: 'caza', ico: 'calavera', txt: (n) => `Derrotad ${n} enemigos`, meta: 50000, premio: { oro: 50000 } },
  { id: 'duelos', ico: 'trofeo', txt: (n) => `Ganad ${n} combates de Liga`, meta: 1000, premio: { runas: 10 } },
  { id: 'fases', ico: 'bandera', txt: (n) => `Superad ${n} fases`, meta: 2000, premio: { piedras: 5 } },
);
const nivelG = (l) => +A.cobrados[l.id] || 0, metaG = (l) => l.meta * 3 ** nivelG(l), premioDiaG = () => ({ oro: Math.round(Math.max(2000 + nivelProf(E.prof) * 100, oroFaseRef() * 0.5)), runas: 1 });
const premioG = (l) => { const n = nivelG(l), p = l.premio; return { oro: p.oro ? Math.round(Math.max(p.oro, oroFaseRef() * 6) * (1 + 0.5 * n)) : 0, runas: p.runas ? p.runas + 5 * n : 0, piedras: p.piedras ? p.piedras + 2 * n : 0 }; };
function porCobrarG() { return A.gremio ? (A.aporte.dia === hoy() && A.aporte.kills >= 50 && A.aporte.cobrado !== hoy() ? 1 : 0) + LOGROS_GREMIO.filter((l) => (A.logros[l.id] || 0) >= metaG(l)).length : 0; }

// ---------- Modo Liga: se para la aventura y se lucha en la arena ----------
let fondoAventura = null;
const ZONA_LIGA = Object.assign({}, ZONAS[3], { nombre: 'Liga', semilla: 501, cielo: ['#140a26', '#2a1548', '#46246a', '#6a3478', '#8a4060'], astro: { x: 240, y: 22, r: 12, col: '#ffd6f0' }, nube: ['#b89ad8', '#6a4a8a'], medio: { tipo: 'pilares', col: '#4a3a6a', col2: '#6a5a8a', col3: '#2a1a4a' }, cerca: { tipo: 'rocas', col: '#2a1a3a', col2: '#4a3a5a' }, suelo: ['#5a4a6a', '#7a6a8a', '#3a2a4a'], frente: '#1a1024' });
function entrarLiga() {
  if (S.duelo || S.fase === 'elegir' || S.fase === 'nacer') return aviso('Termina antes el combate', '#ff8a7a'); A.liga.camino = { paso: 0 }; altoMando(); S.modoLiga = true; fondoAventura = fondo; fondo = crearFondo(ZONA_LIGA);
  S.enemigos = []; S.proy = []; S.prop = null; S.paso = null; S.fase = 'liga'; S.fundido = 1; aviso('Entras en la Liga', '#ffd36b');
  setTimeout(() => { if (A.liga.camino && S.fase === 'liga' && !S.duelo) retarSiguiente(); }, 1500);
}
function retarSiguiente() { if (!A.liga.camino || S.duelo) return; retar(npc(altoMando()[4 - A.liga.camino.paso].id)); S.dueloCamino = !!S.duelo; }
function salirLiga() { S.modoLiga = false; if (fondoAventura) fondo = fondoAventura; fondoAventura = null; sigueFase(); }
// Red de seguridad: si la aventura se reanuda con un duelo a medias, el duelo se da por abandonado (antes seguía «en marcha» y la primera sala de salvajes ganada lo daba por ganado: Liga, mazmorras y Guarida gratis).
{ const f = nuevaPlanta; nuevaPlanta = function (p) { if (S.duelo) { S.duelo = null; S.dueloCamino = false; if (E.llaveEnUso) { E.materiales.llave = (E.materiales.llave || 0) + 1; E.llaveEnUso = 0; } } return f(p); }; }
{ const f = retar; retar = function (j) { const ab = panelAbierto; f(j); if (S.modoLiga && ab) abrirPanel(true); }; }
