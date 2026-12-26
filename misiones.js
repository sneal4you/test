// Misiones diarias y semanales y evento semanal por tipo (el pase de temporada se quitó).

E.cuenta = E.cuenta || {};        // contadores totales: kills, fases, runas, duelos, crias, jefes
E.mis = E.mis || { dia: '', semana: '', diarias: [], semanales: [] };
E.pase = E.pase || { xp: 0, cobrado: 0, temporada: 1 };
const contar = (k, n) => { if (typeof nivDesb === 'function' && !nivDesb('misiones')) return; /* las misiones no cuentan hasta que se abre su menú */ E.cuenta[k] = (E.cuenta[k] || 0) + (n || 1); E.pase.xp += { kills: 1, jefes: 15, fases: 25, runas: 5, duelos: 20, crias: 30 }[k] * (n || 1) || 0; };

// ---------- enganches con el juego ----------
{ const f = muereEnemigo; muereEnemigo = function (e) { if (S.duelo && S.duelo.maz) { contar('kills'); if (S.duelo.maz === 'jefe') contar('jefes'); } /* los de las mazmorras y la Grieta también son enemigos, y el de la Guarida, un jefe: antes no contaban */ if (!S.duelo) { contar('kills'); if (e.c.jefe) contar('jefes'); if (eventoTipo() === elemDe(e.c) && Math.random() < 0.05) { const d = runaAlAzar(eventoTipo()), k = eventoTipo() + ':' + d.k; E.runas[k] = (E.runas[k] || 0) + 1; aviso('Runa del evento: ' + d.nombre, ELEMENTOS[eventoTipo()].color); } } return f(e); }; }
{ const f = premioFase; premioFase = function (d) { contar('fases'); return f(d); }; }
{ const f = subirHabilidad; subirHabilidad = function (c, k) { const a = rangoHab(c, k); f(c, k); if (rangoHab(c, k) > a) contar('runas', costeRuna(a)); }; } // cuenta las runas gastadas (desde el rango 10 cada subida cuesta varias)
{ const f = criar; criar = function (a, b) { const n = E.huevos.length; f(a, b); if (E.huevos.length > n) contar('crias'); }; }
{ const f = finDuelo; finDuelo = function (g) { if (g) contar('duelos'); return f(g); }; }
{ const f = evolucionar; evolucionar = function (c) { const e = c.etapa; f(c); if (c.etapa > e) contar('evos'); }; }

// ---------- evento semanal: un tipo protagonista ----------
const semanaActual = () => window.DIA_SIM != null ? Math.floor(window.DIA_SIM / 7) : Math.floor(((Date.now() - desfaseLocal()) / 86400000 + 3) / 7); /* la semana cambia el lunes a medianoche de aquí */
const eventoTipo = () => Object.keys(ELEMENTOS)[semanaActual() % 10];
{ const f = entrarSala; entrarSala = function (cel) {
  const z = zonaDe(E.prof), orig = z.salvajes, ev = invitadas(eventoTipo());
  if (Math.random() < 0.35 && ev.length && E.prof >= PLANTAS_POR_ZONA && (E.dif || E.prof >= 2 * PLANTAS_POR_ZONA || cel.tipo !== 'jefe')) z.salvajes = ev; /* en el acto 2, los jefes tampoco: con dos Kizuna, una semana en contra lo dejaba atascado; y no en el primer acto: el arranque de un jugador nuevo no depende de la semana (en una semana de Agua el inicial de fuego no pasaba de la 1-15) */ const r = f(cel); z.salvajes = orig; return r; }; }

// ---------- misiones ----------
const MOLDES_MISION = [
  { k: 'kills', txt: (n) => `Derrota ${n} enemigos`, d: 250, s: 1800 },
  { k: 'jefes', txt: (n) => `Derrota ${n} jefes`, d: 10, s: 80 },
  { k: 'fases', txt: (n) => `Supera ${n} fases nuevas`, d: 2, s: 10 },
  { k: 'runas', txt: (n) => `Gasta ${n} runas en habilidades`, d: 3, s: 25 },
  { k: 'duelos', txt: (n) => `Gana ${n} combates de liga`, d: 3, s: 20 },
  { k: 'crias', txt: (n) => `Cría ${n} ${n === 1 ? "huevo" : "huevos"}`, d: 1, s: 2 },
  { k: 'cofres', txt: (n) => `Abre ${n} cofres`, d: 8, s: 60 },
  { k: 'evos', txt: (n) => `Evoluciona ${n} Kizuna`, d: 1, s: 2 },
];
// Solo salen misiones que se pueden cumplir en lo que queda de día o de semana. Antes bastaba con tener una pareja, aunque la madre descansara hasta mañana o no quedara incubadora, y con que faltara una evolución, aunque fuera a veinte niveles.
const quedaMs = (dia) => { const D = 86400000, x = Date.now() - desfaseLocal(); return window.DIA_SIM != null ? (dia ? D : (7 - window.DIA_SIM % 7) * D) : (dia ? D : (7 - Math.floor(x / D + 3) % 7) * D) - x % D; };
/* Huevos que da tiempo a poner: cada madre (nivel 10, con macho de su tipo) pone uno y descansa 24 h, y cada huevo ocupa una incubadora. */
const criasPosibles = (dia) => { const D = 86400000, r = quedaMs(dia), L = [...E.equipo, ...E.caja].map((id) => E.cr[id]).filter((c) => c && c.nivel >= 10), n = E.incubadoras || 0;
  const puestas = L.filter((a) => a.sexo === 'H' && L.some((b) => b.sexo === 'M' && elemDe(b) === elemDe(a))).reduce((t, a) => t + Math.max(0, Math.ceil((r - Math.max(0, (a.criaHasta || 0) - ahoraCria())) / D)), 0);
  return Math.min(puestas, dia ? n - huevosCria().filter((h) => h.t * 1000 > r).length : n * Math.ceil(r / D)); };
/* Evoluciones a tiro: a 3 niveles como mucho para hoy y a 10 para la semana. */
const evosPendientes = (dia) => [...E.equipo, ...E.caja].reduce((n, id) => { const c = E.cr[id]; return n + (c ? LINEAS[c.linea].formas.filter((f, i) => i > (c.etapa || 0) && nivelEvo(f.nivel || EVO[i - 1], c.afinidad || 0) <= c.nivel + (dia ? 3 : 10)).length : 0); }, 0);
const misionPosible = (q, meta, dia) => (q.k !== 'duelos' || desbloqueada('aldea')) && (q.k !== 'crias' || (nivDesb('cria') && criasPosibles(dia) >= meta)) && (q.k !== 'evos' || evosPendientes(dia) >= meta);
// Oro de las misiones: sigue al premio de las fases (antes una diaria a nivel 50 daba lo que un minuto de juego).
const oroFaseRef = () => Math.round(premioDeFase(Math.max(0, E.profMax - 1)).oro * 0.6);
const hoyM = () => window.DIA_SIM != null ? 'd' + window.DIA_SIM : diaLocal();
function renovarMisiones() {
  const M = E.mis, usados = {}, mk = (tipo, i) => { const r = rngSem(hashTxt(tipo + (tipo === 'd' ? hoyM() : semanaActual()) + i)), ok = MOLDES_MISION.filter((q) => !(usados[tipo] || []).includes(q.k) && misionPosible(q, Math.max(1, Math.round((tipo === 'd' ? q.d : q.s) * 1.3)), tipo === 'd')), m = ok[Math.floor(r() * ok.length)] || MOLDES_MISION[0]; (usados[tipo] = usados[tipo] || []).push(m.k); const meta = Math.max(1, Math.round((tipo === 'd' ? m.d : m.s) * 1.3)); /* algo más difíciles que antes */
    return { k: m.k, meta, base: E.cuenta[m.k] || 0, txt: m.txt(meta), premio: tipo === 'd' ? { oro: Math.max(300 + nivelProf(E.prof) * 60, Math.round(oroFaseRef() * 0.25)), xp: 150 } : { oro: Math.max(3000 + nivelProf(E.prof) * 400, Math.round(oroFaseRef() * 1.5)), runas: 3, mat: 'nucleo', xp: 1200 }, hecha: false }; };
  const malas = (l) => !l || l.length < 5 || new Set(l.map((m) => m.k)).size < l.length || l.some((m) => (m.k === 'duelos' && !desbloqueada('aldea')) || (m.k === 'kills' && m.meta > 2500));
  if (!M.hechasD && malas(M.diarias) && M.diarias && M.diarias.every((m) => !m.hecha)) M.dia = null; if (!M.hechasS && malas(M.semanales) && M.semanales && M.semanales.every((m) => !m.hecha)) M.semana = null; // solo si aún no se ha cobrado ninguna: antes una sustituta con meta alta reiniciaba la semana entera
  const dNuevo = M.dia !== hoyM(), sNueva = M.semana !== String(semanaActual()); if (dNuevo || sNueva) { pagaViejas([...(dNuevo ? M.diarias : []), ...(sNueva ? M.semanales : [])]); sucio = true; }
  if (dNuevo) { M.dia = hoyM(); M.diarias = [0, 1, 2, 3, 4].map((i) => mk('d', i)); M.hechasD = 0; }
  if (sNueva) { M.semana = String(semanaActual()); M.semanales = [0, 1, 2, 3, 4].map((i) => mk('s', i)); M.hechasS = 0; }
}
/* Lo que se quedó hecho y sin cobrar se paga solo al cambiar de día o de semana: antes se perdía. */
function pagaViejas(l) { const q = l.filter((m) => m && !m.hecha && progreso(m) >= m.meta); if (!q.length || !E.equipo.length) return; const a = q.reduce((t, m) => t + m.premio.oro, 0), n = q.filter((m) => m.premio.mat).length; q.forEach((m) => { m.hecha = true; pagaMision(m.premio); });
  const di = () => (window.ESPERA_TOQUE || window.vueltaPendiente || document.querySelector('.vuelta') ? setTimeout(di, 1500) : aviso(`Misiones sin cobrar: +${fmt(a)} de oro${n ? `, ${3 * n} runas y ${n} ${n > 1 ? 'núcleos' : 'núcleo'}` : ''}`, '#ffd36b')); if (TURBO === 1) di(); /* espera a la portada y al «¡Has vuelto!» */ }
window.addEventListener('load', renovarMisiones); /* con todo cargado: antes se llamaba aquí mismo, cuando la Aldea aún salía cerrada en el acto 1 de Difícil, y al abrir el juego se cambiaban las diez misiones y se perdía lo avanzado */ setInterval(renovarMisiones, 60000);
const progreso = (m) => Math.min(m.meta, (E.cuenta[m.k] || 0) - m.base);
function pagaMision(p) { E.oro += p.oro; E.pase.xp += p.xp || 0; for (let i = 0; i < (p.runas || 0); i++) darRuna(); if (p.mat) E.materiales[p.mat] = (E.materiales[p.mat] || 0) + 1; }
function cobrarMision(m) {
  if (m.hecha || progreso(m) < m.meta) return; m.hecha = true; pagaMision(m.premio);
  aviso('Misión completada: +' + fmt(m.premio.oro) + ' oro', '#ffd36b'); sucio = true;
  // Al cobrar sale otra en su lugar, un poco más exigente y mejor pagada, hasta el tope del día o de la semana.
  const M = E.mis, d = M.diarias.includes(m), L = d ? M.diarias : M.semanales, i = L.indexOf(m), hechas = d ? (M.hechasD = (M.hechasD || 0) + 1) : (M.hechasS = (M.hechasS || 0) + 1);
  if (i >= 0 && hechas + L.filter((x) => !x.hecha).length < (d ? TOPE_DIA : TOPE_SEMANA)) L[i] = misionNueva(d, hechas, L);
}
const TOPE_DIA = 15, TOPE_SEMANA = 12; // misiones como máximo: con margen de sobra
function misionNueva(diaria, hechas, actuales) {
  const f = 1 + 0.25 * hechas, ok = MOLDES_MISION.filter((q) => !actuales.some((x) => x.k === q.k && !x.hecha) && misionPosible(q, Math.max(1, Math.round((diaria ? q.d : q.s) * f)), diaria));
  const m = ok[Math.floor(Math.random() * ok.length)] || MOLDES_MISION[0], meta = Math.max(1, Math.round((diaria ? m.d : m.s) * f)), g = 1 + 0.15 * hechas;
  return { k: m.k, meta, base: E.cuenta[m.k] || 0, txt: m.txt(meta), premio: diaria ? { oro: Math.round(Math.max(300 + nivelProf(E.prof) * 60, oroFaseRef() * 0.25) * g), xp: Math.round(150 * g) } : { oro: Math.round(Math.max(3000 + nivelProf(E.prof) * 400, oroFaseRef() * 1.5) * g), runas: 3, mat: 'nucleo', xp: Math.round(1200 * g) }, hecha: false };
}

// ---------- pase de temporada ----------
const XP_NIVEL_PASE = 2000, NIVELES_PASE = 30;
const nivelPase = () => Math.min(NIVELES_PASE, Math.floor(E.pase.xp / XP_NIVEL_PASE));
function premioPase(n) { // n de 1 a 30
  if (n % 10 === 0) return { txt: 'Objeto legendario', dar: () => darObjeto(forzarRareza(nivelProf(E.prof) + 4, 4)) };
  if (n % 5 === 0) return { txt: 'Piedra de evolución', dar: () => darPiedra() };
  if (n % 3 === 0) return { txt: 'Incubadora', dar: () => { E.incubadoras = (E.incubadoras || 0) + 1; } };
  if (n % 2 === 0) return { txt: '2 runas', dar: () => { darRuna(); darRuna(); } };
  return { txt: (500 * n).toLocaleString('es-ES') + ' oro', dar: () => { E.oro += 500 * n; } };
}

// ---------- interfaz ----------
PEST.misiones = 'Misiones';
{ const f = desbloqueada; desbloqueada = function (k) { return k === 'misiones' ? E.profMax >= 2 : f(k); }; }
const ICO_MISION = { kills: 'aventura', jefes: 'calavera', fases: 'bandera', runas: 'hab', duelos: 'trofeo', crias: 'huevo', cofres: 'cofre', evos: 'evolucion' };
function pMisiones() {
  const fila = (m) => { const p = progreso(m), lista = p >= m.meta;
    return h('div', { class: 'linea mision' + (lista ? ' lista' : '') }, h('img', { class: 'mi-ico', src: ICO_SVG[ICO_MISION[m.k]] || ICO_SVG.misiones, alt: '' }),
      h('div', null, h('b', null, m.txt), h('div', { class: 'mi-barra' }, medidor(p / m.meta, lista ? '#6fe08a' : '#ffd36b'), h('span', null, `${fmt(p)} / ${fmt(m.meta)}`)), h('div', { class: 'mi-premio' }, h('span', { class: 'mi-p' }, h('img', { src: ICO_SVG.moneda, alt: 'Oro' }), fmt(m.premio.oro)), m.premio.runas ? h('span', { class: 'mi-p' }, h('img', { src: ICO_SVG.hab, alt: '' }), m.premio.runas + ' runas') : null, m.premio.mat ? h('span', { class: 'mi-p' }, h('img', { src: 'iconos/materiales/nucleo.png', alt: '' }), '1 núcleo') : null) /* cada premio entero en su línea: antes se partía «3 / runas» */),
      lista ? h('button', { class: 'activo', onclick: () => { cobrarMision(m); pintarPanel(); } }, 'Cobrar') : h('span', { class: 'mi-pct' }, Math.floor((100 * p) / m.meta) + ' %')); };
  const ord = (L) => L.filter((m) => !m.hecha).sort((a, b) => (progreso(b) >= b.meta) - (progreso(a) >= a.meta)); // las que ya se pueden cobrar, arriba
  const cab = (t, n, tope, resto) => h('div', { class: 'mi-cab' }, h('b', null, t), h('small', null, `${n} de ${tope} · ${resto}`));
  const ev = eventoTipo(), dia = 86400000, man = Math.max(1, Math.round((dia - ((Date.now() - desfaseLocal()) % dia)) / 3600000)), dSem = 7 - (Math.floor((Date.now() - desfaseLocal()) / dia + 3) % 7);
  return [h('div', { class: 'evento', style: `border-color:${ELEMENTOS[ev].color};color:${ELEMENTOS[ev].color}` }, h('img', { src: icoTipo(ev), alt: '' }), h('div', null, h('b', null, `Evento de la semana: ${ELEMENTOS[ev].nombre}`), h('small', null, E.prof >= PLANTAS_POR_ZONA ? 'Aparecen más Kizuna de este tipo y sueltan runas extra de su tipo.' : 'Desde el acto 2 aparecen más Kizuna de este tipo y sueltan runas extra de su tipo.'))),
    cab('Diarias', E.mis.hechasD || 0, TOPE_DIA, `nuevas en ${man} h`), ...ord(E.mis.diarias).map(fila), (E.mis.hechasD || 0) >= TOPE_DIA || !E.mis.diarias.some((m) => !m.hecha) ? h('p', { class: 'tenue mini' }, 'Has hecho todas las misiones de hoy. Mañana salen más.') : null,
    cab('Semanales', E.mis.hechasS || 0, TOPE_SEMANA, dSem === 1 ? 'acaban hoy' : `quedan ${dSem} días`), ...ord(E.mis.semanales).map(fila), !E.mis.semanales.some((m) => !m.hecha) ? h('p', { class: 'tenue mini' }, 'Has hecho todas las misiones de la semana.') : null].filter(Boolean);
}
