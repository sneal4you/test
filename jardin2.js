// Jardín en 4 zonas: Criadero, Zona de juego (minijuegos de amistad), Comedero (comida: estadísticas y amistad) y Casa (modo construcción).
PEST.juego = 'Zona de juego'; PEST.comida = 'Comedero'; PEST.casa = 'Casa';
window.SOLO_JARDIN = ['juego', 'comida', 'casa']; // no salen en la barra de menús: se abren desde el jardín
window.VISTAS_EXTRA = { juego: () => pJuego(), comida: () => pComida(), casa: () => pCasa() };
const kizunaJardin = () => [...E.equipo, ...E.caja].map((id) => E.cr[id]).filter((c) => c && elemDe(c) === S.jardEl);
const darAfinidad = (c, n) => { c.afinidad = Math.min(100, (c.afinidad || 0) + n * (1 + 0.1 * mej('afinidad')) * (1 + confortCasa() / 100)); };
const abrirZona = (k) => { pest = k; if (!panelAbierto) abrirPanel(true); else pintarPanel(); };

// ---------- botones de las 4 zonas, sobre la escena del jardín ----------
const ZONAS_J = [['cria', '🥚', 'Criadero'], ['juego', '🎾', 'Zona de juego'], ['comida', '🍖', 'Comedero'], ['casa', '🏠', 'Casa']];
{ const z = document.createElement('div'); z.id = 'zonasJ'; z.innerHTML = ZONAS_J.map(([k, i, t]) => `<button data-z="${k}"><span>${i}</span>${t}</button>`).join(''); document.body.append(z);
  z.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.z; if (k === 'cria') abrirCria(); else abrirZona(k); });
  setInterval(() => { z.classList.toggle('ver', !!S.verJardin && !panelAbierto && S.fase !== 'nacer' && !(window.tuto && window.tuto.activo)); }, 250); }

// ---------- Comedero ----------
const COMIDAS = [
  { k: 'vida', n: 'Fruta jugosa', i: '🍎', d: '+1 % de vida' }, { k: 'atq', n: 'Carne asada', i: '🍖', d: '+1 % de daño' },
  { k: 'def', n: 'Nuez de roca', i: '🌰', d: '+1 % de resistencia' }, { k: 'vel', n: 'Baya veloz', i: '🫐', d: '+0,5 de velocidad' },
];
const MAX_NUT = 20, ESPERA_COMIDA = 10 * 60 * 1000;
const costeComida = (c) => Math.round(400 * Math.pow(1.35, Object.values(c.nut || {}).reduce((a, b) => a + b, 0)) * (1 + c.nivel / 20));
let selComida = null;
function pComida() {
  const L = kizunaJardin(); if (!L.length) return [h('p', { class: 'tenue' }, 'No hay Kizuna en este jardín.')];
  const c = L.find((x) => x.id === selComida) || L[0]; selComida = c.id; c.nut = c.nut || {};
  const espera = Math.max(0, (c.comio || 0) + ESPERA_COMIDA - Date.now()), coste = costeComida(c);
  return [h('p', { class: 'mini' }, 'La comida sube una estadística para siempre (hasta 20 veces cada una) y da amistad. Cada Kizuna puede comer una vez cada 10 minutos.'),
    h('div', { class: 'fila', style: 'justify-content:center' }, L.map((x) => h('div', { class: 'mini-ficha' + (x.id === c.id ? ' sel' : ''), title: nombreDe(x), onclick: () => { selComida = x.id; pintarPanel(); } }, retrato(formaDe(x))))),
    h('h3', null, `${nombreDe(c)} · ♥ ${Math.floor(c.afinidad || 0)}`),
    ...COMIDAS.map((f) => { const n = c.nut[f.k] || 0, lleno = n >= MAX_NUT;
      return h('div', { class: 'linea' }, h('span', { style: 'font-size:26px' }, f.i), h('div', null, h('b', null, f.n), h('small', { class: 'tenue' }, ` ${f.d} · ${n}/${MAX_NUT}`)),
        h('button', { class: !lleno && !espera && E.oro >= coste ? 'activo' : '', disabled: lleno || espera > 0 || E.oro < coste, onclick: () => { E.oro -= coste; c.nut[f.k] = n + 1; c.comio = Date.now(); darAfinidad(c, 3); verStats++; sucio = true; aviso(`${nombreDe(c)} come ${f.n.toLowerCase()} (${f.d})`, '#8fffb0'); pintarPanel(); } },
          lleno ? 'Al máximo' : espera ? `Espera ${Math.ceil(espera / 60000)} min` : `${fmt(coste)} oro`)); })];
}

// ---------- Zona de juego: minijuegos ----------
const ESPERA_JUEGO = 5 * 60 * 1000; E.minij = E.minij || {};
let juegoActivo = null;
function pJuego() {
  const L = kizunaJardin(); if (!L.length) return [h('p', { class: 'tenue' }, 'No hay Kizuna en este jardín.')];
  if (juegoActivo) return [juegoActivo.vista()];
  const fila = (k, i, t, d, empezar) => { const espera = Math.max(0, (E.minij[k] || 0) + ESPERA_JUEGO - Date.now());
    return h('div', { class: 'linea' }, h('span', { style: 'font-size:26px' }, i), h('div', null, h('b', null, t), h('small', { class: 'tenue' }, ' ' + d)),
      h('button', { class: espera ? '' : 'activo', disabled: espera > 0, onclick: empezar }, espera ? `Espera ${Math.ceil(espera / 60000)} min` : 'Jugar')); };
  return [h('p', { class: 'mini' }, `Jugar sube la amistad de todos los Kizuna de este jardín (${L.length}).`),
    fila('estrella', '⭐', 'Atrapa la estrella', 'Toca la estrella tantas veces como puedas en 10 s.', () => empezarEstrella()),
    fila('memoria', '🧠', 'Memoria', 'Repite la secuencia de tipos.', () => empezarMemoria())];
}
function premioJuego(k, puntos) {
  E.minij[k] = Date.now(); juegoActivo = null; const L = kizunaJardin(), n = Math.min(8, puntos * 0.5);
  for (const c of L) darAfinidad(c, n); aviso(`¡${puntos} puntos! +${n.toFixed(1)} ♥ a los Kizuna del jardín`, '#ff8ab0'); sucio = true; pintarPanel();
}
function empezarEstrella() {
  const est = { pts: 0, fin: Date.now() + 10000, x: 50, y: 50 };
  juegoActivo = { vista: () => {
    const caja = h('div', { class: 'minij' }); const s = h('button', { class: 'estrella', style: `left:${est.x}%;top:${est.y}%`, onclick: (e) => { e.stopPropagation(); est.pts++; est.x = 8 + Math.random() * 84; est.y = 8 + Math.random() * 80; pintarPanel(); } }, '⭐');
    caja.append(s, h('div', { class: 'marcador' }, `${est.pts} · ${Math.max(0, Math.ceil((est.fin - Date.now()) / 1000))} s`)); return caja; } };
  const t = setInterval(() => { if (Date.now() >= est.fin) { clearInterval(t); premioJuego('estrella', est.pts); } else if (pest === 'juego') { est.x = Math.max(4, Math.min(92, est.x + (Math.random() - 0.5) * 18)); est.y = Math.max(4, Math.min(86, est.y + (Math.random() - 0.5) * 18)); pintarPanel(); } }, 450);
  pintarPanel();
}
function empezarMemoria() {
  const tipos = Object.keys(ELEMENTOS).slice(0, 4), m = { sec: [elige(tipos), elige(tipos), elige(tipos)], i: 0, mostrando: true, ronda: 1 };
  const mostrar = () => { m.mostrando = true; m.i = 0; pintarPanel(); setTimeout(() => { m.mostrando = false; pintarPanel(); }, 900 + m.sec.length * 600); };
  juegoActivo = { vista: () => h('div', { class: 'minij memoria' },
    h('div', { class: 'marcador' }, m.mostrando ? 'Mira: ' + m.sec.map((t) => ELEMENTOS[t].nombre).join(' → ') : `Repite la secuencia (${m.i}/${m.sec.length})`),
    h('div', { class: 'botones-mem' }, tipos.map((t) => h('button', { style: `background:${ELEMENTOS[t].color};color:#1a1420`, disabled: m.mostrando, onclick: () => {
      if (t !== m.sec[m.i]) return premioJuego('memoria', (m.ronda - 1) * 4);
      m.i++; if (m.i >= m.sec.length) { m.ronda++; if (m.ronda > 5) return premioJuego('memoria', 20); m.sec.push(elige(tipos)); mostrar(); } else pintarPanel(); } }, ELEMENTOS[t].nombre)))) };
  mostrar();
}

// ---------- Casa: modo construcción ----------
const MUEBLES = [
  { k: 'cama', n: 'Cama', i: '🛏️', c: 2000, conf: 4 }, { k: 'mesa', n: 'Mesa', i: '🪑', c: 1200, conf: 2 }, { k: 'lampara', n: 'Lámpara', i: '💡', c: 800, conf: 1 },
  { k: 'alfombra', n: 'Alfombra', i: '🟫', c: 600, conf: 1 }, { k: 'planta', n: 'Planta', i: '🪴', c: 900, conf: 2 }, { k: 'cuadro', n: 'Cuadro', i: '🖼️', c: 1500, conf: 2 },
  { k: 'estanteria', n: 'Estantería', i: '📚', c: 2500, conf: 3 }, { k: 'cofre', n: 'Baúl', i: '🧰', c: 3000, conf: 3 }, { k: 'chimenea', n: 'Chimenea', i: '🔥', c: 8000, conf: 6 },
];
const CASA_N = 6; E.casa = E.casa || { t: {} };
const confortCasa = () => Math.min(60, Object.values(E.casa.t).reduce((a, k) => a + ((MUEBLES.find((m) => m.k === k) || {}).conf || 0), 0)); // % extra de amistad, máx. 60
let muebleSel = 'cama';
function pCasa() {
  const m = MUEBLES.find((x) => x.k === muebleSel);
  const rejilla = h('div', { class: 'casa-rejilla' }, Array.from({ length: CASA_N * CASA_N }, (_, i) => { const k = E.casa.t[i], mu = k && MUEBLES.find((x) => x.k === k);
    return h('button', { class: 'celda' + (mu ? ' llena' : ''), title: mu ? `${mu.n} · toca para quitarlo (+${fmt(Math.round(mu.c / 2))} oro)` : `Poner ${m.n} (${fmt(m.c)} oro)`, onclick: () => {
      if (mu) { delete E.casa.t[i]; E.oro += Math.round(mu.c / 2); } else { if (E.oro < m.c) return aviso('No hay oro suficiente'); E.oro -= m.c; E.casa.t[i] = m.k; }
      sucio = true; pintarPanel(); } }, mu ? mu.i : ''); }));
  return [h('p', { class: 'mini' }, `Elige un mueble y toca una casilla para ponerlo; toca un mueble para quitarlo (devuelve la mitad). Confort: +${confortCasa()} % de amistad (máx. 60 %).`),
    h('div', { class: 'casa-muebles' }, MUEBLES.map((x) => h('button', { class: x.k === muebleSel ? 'activo' : '', title: `${x.n} · ${fmt(x.c)} oro · confort ${x.conf}`, onclick: () => { muebleSel = x.k; pintarPanel(); } }, x.i))),
    h('div', { class: 'tenue mini', style: 'text-align:center' }, `${m.n} · ${fmt(m.c)} oro · confort +${m.conf}`), rejilla];
}
