// Jardín en 4 zonas: Criadero, Zona de juego (minijuegos de amistad), Comedero (comida: estadísticas y amistad) y Casa (modo construcción).
PEST.juego = 'Zona de juego'; PEST.comida = 'Comedero'; PEST.casa = 'Casa'; PEST.almacen = 'Almacén';
window.SOLO_JARDIN = ['juego', 'comida', 'casa', 'almacen']; // no salen en la barra de menús: se abren desde el jardín
window.VISTAS_EXTRA = { juego: () => pJuego(), comida: () => pComida(), casa: () => pCasa(), almacen: () => pAlmacen() };
// Almacén: los Kizuna guardados en el jardín; se meten en el equipo o se cambian por uno del equipo
let almSel = null;
function pAlmacen() {
  if (almSel && !E.caja.includes(almSel)) almSel = null; const c = E.cr[almSel];
  const fila = E.caja.map((id) => { const k = E.cr[id]; return h('div', { class: 'mini-ficha' + (id === almSel ? ' sel' : ''), title: `${nombreDe(k)} nv. ${k.nivel}`, onclick: () => { almSel = id; pintarPanel(); } }, retrato(formaDe(k)), h('b', null, k.nivel)); });
  const meter = (sale) => { const j = E.caja.indexOf(almSel); if (j < 0 || (sale && !E.equipo.includes(sale)) || (!sale && E.equipo.length >= huecosEquipo())) return pintarPanel(); /* lo elegido ya no está: antes se perdía un Kizuna */ if (sale) saleDelEquipo(E.cr[sale]); E.caja.splice(j, 1); if (sale) { E.equipo[E.equipo.indexOf(sale)] = almSel; E.caja.splice(j, 0, sale); } else E.equipo.push(almSel); verStats++; entraEnEquipo(E.cr[almSel]); aviso(`${nombreDe(E.cr[almSel])} entra en el equipo`, '#8fffb0'); almSel = null; pintarPanel(); };
  return [h('p', { class: 'tenue mini' }, `Kizuna guardados: ${E.caja.length} de ${MAX_CAJA}. Toca uno para meterlo en el equipo.`),
    h('div', { class: 'rejilla almacen' }, fila.length ? fila : h('p', { class: 'tenue' }, 'No tienes Kizuna guardados.')),
    c ? h('div', { class: 'cambio-eq' }, h('small', null, `${nombreDe(c)} · ${ELEMENTOS[elemDe(c)].nombre} · nv. ${c.nivel}`),
      E.equipo.length < huecosEquipo() ? h('button', { class: 'activo', onclick: () => meter(null) }, 'Meter en el equipo') : null,
      E.equipo.map((id) => h('button', { onclick: () => meter(id) }, `Cambiar por ${nombreDe(E.cr[id])}`))) : null];
}
const kizunaJardin = () => [...E.equipo, ...E.caja].map((id) => E.cr[id]).filter((c) => c && elemDe(c) === S.jardEl);
const darAfinidad = (c, n) => { c.afinidad = Math.min(100, (c.afinidad || 0) + n * (1 + 0.1 * mej('afinidad')) * (1 + confortCasa() / 100)); };
const abrirZona = (k) => { pest = k; if (!panelAbierto) abrirPanel(true); else pintarPanel(); };

// ---------- botones de las 4 zonas, sobre la escena del jardín ----------
const ZONAS_J = [['cria', 'criadero', 'Criadero'], ['juego', 'juego', 'Zona de juego'], ['comida', 'comedero', 'Comedero'], ['casa', 'casa', 'Casa']];
{ const z = document.createElement('div'); z.id = 'zonasJ'; z.innerHTML = '<div class="cartelJ"><span></span></div>' + ZONAS_J.map(([k, i, t]) => `<button data-z="${k}"><img src="jardin-movil/zona-${i}.png" alt="">${t}</button>`).join(''); document.body.append(z);
  setInterval(() => { const c = z.querySelector('.cartelJ span'); if (c && S.jardEl) c.textContent = 'Jardín de ' + ELEMENTOS[S.jardEl].nombre; }, 500);
  z.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.z; window.panoJ = [...z.querySelectorAll('button')].indexOf(b) / 3; if (k === 'cria') abrirCria(); else abrirZona(k); }); // el panorama se desliza hasta su zona
  setInterval(() => { z.classList.toggle('ver', !!S.verJardin && !panelAbierto && S.fase !== 'nacer' && !(window.tuto && window.tuto.activo && window.tuto.k !== 'jardin')); }, 250); }

// ---------- Comedero ----------
const COMIDAS = [
  { k: 'vida', n: 'Fruta jugosa', i: 'fruta', d: '+1 % de vida' }, { k: 'atq', n: 'Carne asada', i: 'carne', d: '+1 % de daño' },
  { k: 'def', n: 'Nuez de roca', i: 'nuez', d: '+1 % de resistencia' }, { k: 'vel', n: 'Baya veloz', i: 'baya', d: '+0,5 de velocidad' },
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
      return h('div', { class: 'linea' }, h('img', { class: 'ico-j', src: `jardin-movil/comida-${f.i}.png` }), h('div', null, h('b', null, f.n), h('small', { class: 'tenue' }, ` ${f.d} · ${n}/${MAX_NUT}`)),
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
  for (const c of L) darAfinidad(c, n); aviso(`¡${puntos} puntos! +${(n * (1 + 0.1 * mej('afinidad')) * (1 + confortCasa() / 100)).toFixed(1).replace('.', ',')} ♥ a los Kizuna del jardín`, '#ff8ab0'); /* lo que de verdad se gana (con Cariño y el confort de la Casa) */ sucio = true; pintarPanel();
}
function empezarEstrella() {
  const est = { pts: 0, fin: Date.now() + 10000, x: 50, y: 50 };
  const yo = juegoActivo = { vista: () => {
    const caja = h('div', { class: 'minij' }); const s = h('img', { class: 'estrella', src: 'jardin-movil/estrella.png', style: `left:${est.x}%;top:${est.y}%`, onclick: (e) => { e.stopPropagation(); est.pts++; est.x = 8 + Math.random() * 84; est.y = 8 + Math.random() * 80; pintarPanel(); } });
    caja.append(s, h('div', { class: 'marcador' }, `${est.pts} · ${Math.max(0, Math.ceil((est.fin - Date.now()) / 1000))} s`)); return caja; } };
  const t = setInterval(() => { if (Date.now() >= est.fin) { clearInterval(t); if (juegoActivo === yo) premioJuego('estrella', est.pts); else { E.minij.estrella = Date.now(); } } else if (pest === 'juego') { est.x = Math.max(4, Math.min(92, est.x + (Math.random() - 0.5) * 18)); est.y = Math.max(4, Math.min(86, est.y + (Math.random() - 0.5) * 18)); pintarPanel(); } }, 450);
  pintarPanel();
}
function empezarMemoria() {
  const tipos = Object.keys(ELEMENTOS).slice(0, 4), m = { sec: [elige(tipos), elige(tipos), elige(tipos)], i: 0, mostrando: true, ronda: 1 };
  const mostrar = () => { m.mostrando = true; m.i = 0; pintarPanel(); setTimeout(() => { m.mostrando = false; pintarPanel(); }, 900 + m.sec.length * 600); };
  juegoActivo = { vista: () => h('div', { class: 'minij memoria' },
    h('div', { class: 'marcador' }, m.mostrando ? 'Mira: ' + m.sec.map((t) => ELEMENTOS[t].nombre).join(' → ') : `Repite la secuencia (${m.i}/${m.sec.length})`),
    h('div', { class: 'botones-mem' }, tipos.map((t) => h('button', { style: `--c:${ELEMENTOS[t].color};background:${ELEMENTOS[t].color};color:#1a1420`, disabled: m.mostrando, onclick: () => {
      if (t !== m.sec[m.i]) return premioJuego('memoria', (m.ronda - 1) * 4);
      m.i++; if (m.i >= m.sec.length) { m.ronda++; if (m.ronda > 5) return premioJuego('memoria', 20); m.sec.push(elige(tipos)); mostrar(); } else pintarPanel(); } }, ELEMENTOS[t].nombre)))) };
  mostrar();
}

// ---------- Casa: modo construcción ----------
const MUEBLES = [
  { k: 'cama', img: 'cama', n: 'Cama', i: '🛏️', c: 2000, conf: 4 }, { k: 'mesa', img: 'mesa', n: 'Mesa', i: '🪑', c: 1200, conf: 2 }, { k: 'lampara', img: 'lampara', n: 'Lámpara', i: '💡', c: 800, conf: 1 },
  { k: 'alfombra', img: 'alfombra', n: 'Alfombra', i: '🟫', c: 600, conf: 1 }, { k: 'planta', img: 'planta', n: 'Planta', i: '🪴', c: 900, conf: 2 }, { k: 'cuadro', img: 'cuadro', n: 'Cuadro', i: '🖼️', c: 1500, conf: 2 },
  { k: 'estanteria', img: 'estanteria', n: 'Estantería', i: '📚', c: 2500, conf: 3 }, { k: 'cofre', img: 'baul', n: 'Baúl', i: '🧰', c: 3000, conf: 3 }, { k: 'chimenea', img: 'chimenea', n: 'Chimenea', i: '🔥', c: 8000, conf: 6 },
];
const CASA_N = 6; E.casa = E.casa || { t: {} };
const confortCasa = () => Math.min(60, Object.values(E.casa.t).reduce((a, k) => a + ((MUEBLES.find((m) => m.k === k) || {}).conf || 0), 0)); // % extra de amistad, máx. 60
let muebleSel = 'cama';
function pCasa() {
  const m = MUEBLES.find((x) => x.k === muebleSel);
  const rejilla = h('div', { class: 'casa-rejilla' }, Array.from({ length: CASA_N * CASA_N }, (_, i) => { const k = E.casa.t[i], mu = k && MUEBLES.find((x) => x.k === k);
    return h('button', { class: 'celda' + (mu ? ' llena' : ''), title: mu ? `${mu.n} · toca para quitarlo (+${fmt(Math.round(mu.c / 2))} oro)` : `Poner ${m.n} (${fmt(m.c)} oro)`, onclick: () => {
      if (mu) { delete E.casa.t[i]; E.oro += Math.round(mu.c / 2); } else { if (E.oro < m.c) return aviso('No hay oro suficiente'); E.oro -= m.c; E.casa.t[i] = m.k; }
      sucio = true; pintarPanel(); } }, mu ? h('img', { src: `jardin-movil/mueble-${mu.img}.png` }) : ''); }));
  return [h('p', { class: 'mini' }, `Elige un mueble y toca una casilla para ponerlo; toca un mueble para quitarlo (devuelve la mitad). Confort: +${confortCasa()} % de amistad (máx. 60 %).`),
    h('div', { class: 'casa-muebles' }, MUEBLES.map((x) => h('button', { class: x.k === muebleSel ? 'activo' : '', title: `${x.n} · ${fmt(x.c)} oro · confort ${x.conf}`, onclick: () => { muebleSel = x.k; pintarPanel(); } }, h('img', { src: `jardin-movil/mueble-${x.img}.png` })))),
    h('div', { class: 'tenue mini', style: 'text-align:center' }, `${m.n} · ${fmt(m.c)} oro · confort +${m.conf}`), rejilla];
}

// ---------- adornos nuevos de la escena del jardín: comedero y pelota ----------
{ const platoAntes = pintarPlato; pintarPlato = function (x, lleno) { const im = imagenArte('jardin-movil/comedero.png'); if (!im) return platoAntes(x, lleno); if (x !== PLATOS[1]) return; g.save(); g.imageSmoothingEnabled = true; g.drawImage(im, x - 40, SUELO + 4 - 47, 80, 47); g.restore(); }; }
{ const pelotaAntes = pintarPelota; pintarPelota = function () { const im = imagenArte('jardin-movil/pelota.png'); if (!im) return pelotaAntes(); const x = Math.round(pelota.x), y = Math.round(SUELO + 2 - pelota.y);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 5 + Math.min(3, pelota.y / 8), SUELO + 3, 10 - Math.min(6, pelota.y / 6), 2); g.save(); g.imageSmoothingEnabled = true; g.drawImage(im, x - 7, y - 14, 14, 14); g.restore(); }; }
for (const n of ['nido', 'comedero', 'pelota', 'estrella', 'casa-suelo', 'casa-pared']) imagenArte(`jardin-movil/${n}.png`);

// ---------- liberar Kizuna desde el Criadero (para hacer sitio a las crías) ----------
let confirmaLiberar = null;
function liberarKizuna(c) {
  const i = E.caja.indexOf(c.id); if (i < 0) return; // solo los del jardín (antes a uno del equipo se le quitaba el equipo sin liberarlo)
  for (const t in c.eq) if (c.eq[t]) desequipar(c, t);
  E.caja.splice(i, 1); delete E.cr[c.id];
  const polvo = 2 + Math.floor(c.nivel / 10); E.materiales.polvo = (E.materiales.polvo || 0) + polvo; aviso(`${nombreDe(c)} vuelve a la naturaleza (+${polvo} polvo estelar)`, '#8fffb0'); sucio = true;
}
{ const criaAntes = pCria; pCria = function () {
  const r = criaAntes(), gsum = (c) => c.genes.vida + c.genes.atq + c.genes.def + c.genes.vel;
  const L = E.caja.map((id) => E.cr[id]).filter((c) => c && elemDe(c) === S.jardEl).sort((a, b) => gsum(a) - gsum(b));
  r.push(h('h3', null, `Liberar · jardín ${E.caja.length}/${MAX_CAJA}${E.huevos.length ? ` · ${E.huevos.length} ${E.huevos.length === 1 ? 'huevo' : 'huevos'} en el nido` : ''}`),
    h('p', { class: 'tenue mini' }, 'Libera a los que no te sirvan para hacer sitio a las crías (dan polvo estelar). Los de peores genes salen primero.'),
    ...L.map((c) => h('div', { class: 'linea' }, retrato(formaDe(c)), h('div', null, h('b', null, `${nombreDe(c)} ${c.sexo === 'M' ? '♂' : '♀'} · nv. ${c.nivel}`), h('small', { class: 'tenue' }, ` genes ${gsum(c)}${c.mut ? ' · ✦' + c.mut : ''} · ♥ ${Math.floor(c.afinidad || 0)}`)),
      h('button', { class: confirmaLiberar === c.id ? 'activo' : '', onclick: () => { if (confirmaLiberar === c.id) { confirmaLiberar = null; liberarKizuna(c); } else { confirmaLiberar = c.id; setTimeout(() => { if (confirmaLiberar === c.id) { confirmaLiberar = null; pintarPanel(); } }, 4000); } pintarPanel(); } }, confirmaLiberar === c.id ? '¿Seguro?' : 'Liberar'))));
  return r;
}; }
