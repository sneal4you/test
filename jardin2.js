// Jardín en 4 zonas: Criadero, Zona de juego (minijuegos de amistad), Comedero (comida: estadísticas y amistad) y Casa (modo construcción).
PEST.juego = 'Zona de juego'; PEST.comida = 'Comedero'; PEST.casa = 'Casa'; PEST.almacen = 'Almacén';
window.SOLO_JARDIN = ['juego', 'comida', 'casa', 'almacen']; // no salen en la barra de menús: se abren desde el jardín
window.VISTAS_EXTRA = { juego: () => pJuego(), comida: () => pComida(), casa: () => pCasa(), almacen: () => pAlmacen() };
// ---------- iconos propios del jardín: vectoriales, con el mismo trazo que iconos.js (los de antes eran dibujos de píxeles ampliados) ----------
{ const deg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const svg = (defs, cuerpo) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="144" height="144"><defs>${defs}</defs><g stroke="#1a1024" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${cuerpo}</g></svg>`);
  const chispa = (x, y, r, col, extra = '') => { const q = r * 0.14, p = (a, b) => (x + a).toFixed(1) + ' ' + (y + b).toFixed(1); return `<path d="M${p(0, -r)}Q${p(q, -q)} ${p(r, 0)}Q${p(q, q)} ${p(0, r)}Q${p(-q, q)} ${p(-r, 0)}Q${p(-q, -q)} ${p(0, -r)}z" fill="${col}" ${extra}/>`; };
  const estrella5 = (x, y, r1, r2) => Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, r = i % 2 ? r2 : r1; return (x + Math.sin(a) * r).toFixed(1) + ',' + (y - Math.cos(a) * r).toFixed(1); }).join(' ');
  const brillo = (d, w = 3, o = 0.85) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" opacity="${o}"/>`;
  const doble = (d, col, w = 4.8, borde = 9.6) => `<path d="${d}" fill="none" stroke-width="${borde}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
  const gajos = (cols) => { const P = [18.5, 13.5], n = cols.length, R = 19.5, en = (t) => [24 + Math.cos(t) * R, 24 + Math.sin(t) * R], giro = -1.75; /* pelota de playa: gajos curvos que salen del mismo punto */
    const curva = (t) => { const [x, y] = en(t), mx = (P[0] + x) / 2, my = (P[1] + y) / 2, dx = x - P[0], dy = y - P[1]; return [mx - dy * 0.16, my + dx * 0.16]; }, f = (v) => v.map((q) => q.toFixed(1)).join(' ');
    return cols.map((c, i) => { const a = giro + (i / n) * 2 * Math.PI, b = giro + ((i + 1) / n) * 2 * Math.PI; return `<path d="M${f(P)}Q${f(curva(a))} ${f(en(a))}A${R} ${R} 0 0 1 ${f(en(b))}Q${f(curva(b))} ${f(P)}z" fill="${c}" stroke-width="1.6"/>`; }).join(''); };
  Object.assign(ICO_SVG, {
    jFruta: svg(deg('a', '#ff9384', '#cf2438') + deg('b', '#c8f58a', '#3fa83c', 1, 1), '<path d="M24 15.500C20 10.500 6.500 11 6.500 24.500 6.500 35.500 14 44 19.500 44c2 0 2.800-1 4.500-1s2.500 1 4.500 1C34 44 41.500 35.500 41.500 24.500 41.500 11 28 10.500 24 15.500z" fill="url(#a)"/>' + doble('M23.800 15.500c0-4 .7-6.500 3-9', '#a5683a', 2.6, 6.4) + '<path d="M26.500 11.500c1.500-5.500 8-8 14-6.500-1 6-7.500 9.500-14 6.500z" fill="url(#b)"/>' + brillo('M12 25a8 8 0 0 1 4.500-7.500')),
    jCarne: svg(deg('a', '#ffb56b', '#a03d18') + deg('b', '#fffaf0', '#e6d3b0'), '<path d="M29 29l9 9" stroke-width="11.500"/><circle cx="41.300" cy="36.800" r="4.300" fill="url(#b)"/><circle cx="36.800" cy="41.300" r="4.300" fill="url(#b)"/><path d="M29 29l9.500 9.500" stroke="#fff6e4" stroke-width="6.200"/><path d="M18.500 4.500C28.500 4 37 11.500 37 21c0 7.500-4.500 13.200-11 14.800C14.500 38.500 4.500 31 4.500 20 4.500 11 10.500 5 18.500 4.500z" fill="url(#a)"/><path d="M17 26.500l9.500-6.500M20.500 31l8.500-6" stroke="#6d230c" stroke-width="2.800" opacity=".65"/>' + brillo('M10.500 18c.8-4.500 3.500-7.200 7.500-8', 3.2, 0.7)),
    jNuez: svg(deg('a', '#f0bd7c', '#8a4f22') + deg('b', '#dbe3f5', '#6a7596'), '<path d="M8.500 21c0 12 7 21.500 15.500 23.500C32.500 42.500 39.500 33 39.500 21z" fill="url(#a)"/><path d="M24 9V4.500" stroke-width="6.500"/><path d="M24 9V4.500" stroke="#8d97b5" stroke-width="2.600"/><path d="M4.500 22.500C4.500 13 13 8 24 8s19.500 5 19.500 14.500c-4 2.500-11.500 3.500-19.500 3.500S8.500 25 4.500 22.500z" fill="url(#b)"/><path d="M15 25l3.500-16M33 25l-3.500-16M6 19.500c11 3.500 25 3.500 36 0" fill="none" stroke="#4c5676" stroke-width="1.800" opacity=".75"/>' + brillo('M14 31c1.200 3.500 3 6 5.500 8', 2.8, 0.55)),
    jBaya: svg(deg('a', '#a9dcff', '#3450d8') + deg('b', '#c8f58a', '#3fa83c', 1, 1), doble('M17 19c1-6 4-10 9-13.500M31 21c-.5-6-2-11-5-15.500', '#5fae3c', 2.4, 6) + '<path d="M26 6.500C30 2 38 2 43.500 6 40.500 12 31.500 13 26 6.500z" fill="url(#b)"/><circle cx="33" cy="31.500" r="11" fill="url(#a)"/><circle cx="15.800" cy="30" r="12.300" fill="url(#a)"/><path d="M12.500 24l3.300 2.600 3.300-2.600-.8 4.200 3.700 1.800-4 1.200-.3 4.200-2.500-3.300-4 1.200 2-3.600-2.500-3.300 3.700.5z" fill="#1f2f9a" stroke="none" opacity=".75"/>' + brillo('M7.500 29a9 9 0 0 1 4-6.500', 2.8, 0.8) + brillo('M37 25a7 7 0 0 1 2.500 3', 2.6, 0.7)),
    jEstrella: svg(deg('a', '#fffbd0', '#ff9f1c'), `<polygon points="${estrella5(24, 25.5, 21.5, 11)}" fill="url(#a)" stroke-width="3"/><path d="M24 11.500l3.600 8.300-3.600 5.700z" fill="#fff" opacity=".6" stroke="none"/><path d="M8 19.800l10 1.200 6 4.500z" fill="#fff" opacity=".35" stroke="none"/><path d="M36 41l-6-8.700-6-6.800z" fill="#c25f00" opacity=".25" stroke="none"/>`),
    jPelota: svg('<radialGradient id="s" cx=".35" cy=".28" r=".85"><stop offset=".45" stop-color="#1a1024" stop-opacity="0"/><stop offset="1" stop-color="#1a1024" stop-opacity=".5"/></radialGradient>', gajos(['#ff5f5a', '#fff6e4', '#3fb6f0', '#ffd24a', '#6fd070', '#fff6e4']) + '<circle cx="24" cy="24" r="19.500" fill="url(#s)" stroke-width="2.600"/><circle cx="18.500" cy="13.500" r="3" fill="#fff6e4" stroke-width="1.600"/>' + brillo('M9.500 22a15 15 0 0 1 3.500-7.500', 3)),
    jCriadero: svg(deg('a', '#fffaf0', '#f0cf9a') + deg('b', '#d99a56', '#7a4720'), '<path d="M24 3.500c7 0 12.500 9.500 12.500 18S31 35 24 35s-12.500-5-12.500-13.500S17 3.500 24 3.500z" fill="url(#a)"/><g fill="#ff9f5a" stroke="none"><circle cx="19" cy="15" r="2.600"/><circle cx="29" cy="12.500" r="2"/><circle cx="29.500" cy="22" r="3"/></g><path d="M3.500 25.500C8 29 15 30.500 24 30.500s16-1.500 20.500-5C45.500 37 38 44.500 24 44.500S2.500 37 3.500 25.500z" fill="url(#b)"/><path d="M8 32.500c4 3 9 4.500 13 4.500M40 32.500c-4 3-9 4.500-13 4.500M14 41c3-2 6-3 10-3.500M34 41c-2.500-1.800-5-2.500-7-3" fill="none" stroke="#f7d592" stroke-width="2"/>' + brillo('M17 12a12 12 0 0 1 3.500-4.500', 2.6, 0.9)),
    jComedero: svg(deg('a', '#7ff0dc', '#1f8f92') + deg('b', '#ff9384', '#cf2438') + deg('c', '#ffd98a', '#e0862a'), '<circle cx="17" cy="16" r="8" fill="url(#b)"/><path d="M17 8.500c0-2 .5-3.500 2-5" fill="none" stroke-width="2.600"/><circle cx="31.500" cy="16.500" r="7" fill="url(#c)"/><circle cx="24.500" cy="19" r="5" fill="#7a6cf0"/><path d="M5.500 24h37c0 12-7 20-18.500 20S5.500 36 5.500 24z" fill="url(#a)"/><rect x="3" y="21" width="42" height="7" rx="3.500" fill="#c4fff2"/><path d="M24 40c-4.500-2.700-6-4.700-6-6.800a3.100 3.100 0 0 1 6-1.200 3.100 3.100 0 0 1 6 1.200c0 2.100-1.500 4.100-6 6.800z" fill="#fff" stroke="none" opacity=".9"/>'),
    jAlmacen: svg(deg('a', '#ff8f72', '#b52f34') + deg('b', '#c7a6ff', '#5f43b0'), '<path d="M7 20.500h34V43.500H7z" fill="url(#a)"/><path d="M24 4 11.500 9.500 3.500 21h41l-8-11.500z" fill="url(#b)"/><path d="M14.500 26.500h19v17h-19z" fill="#fff0d4"/><path d="M14.500 26.500l19 17M33.500 26.500l-19 17" stroke="#b5743a" stroke-width="2.600"/><path d="M14.500 26.500h19v17h-19z" fill="none"/><circle cx="24" cy="14" r="3.600" fill="#ffe597"/>'),
    jCasa: svg(deg('a', '#8fc4ff', '#3f62d8') + deg('b', '#fff6e0', '#e8c48a'), '<path d="M33.500 8.500H39v9h-5.500z" fill="#c98a6a"/><path d="M9 21.500 24 9l15 12.500V43.500H9z" fill="url(#b)"/><path d="M24 4 3 22.500l4.200 4.700L24 12.500l16.800 14.700 4.200-4.700z" fill="url(#a)"/><path d="M19.500 43.500V34a4.500 4.500 0 0 1 9 0v9.500z" fill="#8a5230"/><path d="M24 27.200c-3.300-2-4.400-3.400-4.400-5a2.300 2.300 0 0 1 4.400-.9 2.300 2.300 0 0 1 4.400.9c0 1.600-1.100 3-4.400 5z" fill="#ff6a92" stroke-width="1.400"/>'),
    jMemoria: svg(deg('a', '#b79bff', '#5a3fc0') + deg('b', '#fffdf2', '#ffdf9a'), '<g transform="rotate(-12 17 26)"><rect x="6" y="9" width="22" height="31" rx="4.500" fill="url(#a)"/><path d="M17 17.500l5 7-5 7-5-7z" fill="#e6d9ff" stroke="none" opacity=".85"/></g><g transform="rotate(10 31 25)"><rect x="19.500" y="9" width="22" height="31" rx="4.500" fill="url(#b)"/>' + chispa(30.5, 24.5, 9, '#ff8a3a', 'stroke-width="1.800"') + '</g>'),
    jMacho: svg(deg('a', '#b5dcff', '#3f86f0'), '<circle cx="19" cy="29.500" r="11" fill="none" stroke-width="10.500"/>' + '<path d="M27.500 21 40 8.500M28.500 7.500H41V20" fill="none" stroke-width="10.500"/><circle cx="19" cy="29.500" r="11" fill="none" stroke="#8cc4ff" stroke-width="5.600"/><path d="M27.500 21 40 8.500M28.500 7.500H41V20" fill="none" stroke="#8cc4ff" stroke-width="5.600"/>'),
    jHembra: svg('', '<circle cx="24" cy="17.500" r="11" fill="none" stroke-width="10.500"/><path d="M24 29v15M16.500 37h15" fill="none" stroke-width="10.500"/><circle cx="24" cy="17.500" r="11" fill="none" stroke="#ff9ac4" stroke-width="5.600"/><path d="M24 29v15M16.500 37h15" fill="none" stroke="#ff9ac4" stroke-width="5.600"/>'),
    jIncubadora: svg(deg('a', '#8f7be0', '#43347e') + deg('b', '#fffaf0', '#f0cf9a') + deg('c', '#e4f7ff', '#8fd0f0'), '<path d="M9 34.500V20.500a15 15 0 0 1 30 0v14z" fill="url(#c)"/><path d="M24 13c5 0 8.800 6.500 8.800 12.200S29 34.500 24 34.500s-8.800-3.600-8.800-9.300S19 13 24 13z" fill="url(#b)" stroke-width="2"/><g fill="#ff9f5a" stroke="none"><circle cx="20.500" cy="21" r="1.900"/><circle cx="27.500" cy="26" r="2.300"/></g><path d="M6.500 34h35l2.500 10H4z" fill="url(#a)"/><circle cx="13" cy="39" r="2.200" fill="#7ef08a" stroke-width="1.400"/><path d="M20 39h15" stroke="#ffcf5a" stroke-width="3"/>' + brillo('M13.500 24v-4a10.500 10.500 0 0 1 4-8.200', 2.8, 0.95)),
    jLuna: svg(deg('a', '#e6ecff', '#7f92f0'), '<path d="M27 5A19.500 19.500 0 1 0 43 31.500 16.500 16.500 0 0 1 27 5z" fill="url(#a)"/><path d="M33.500 8.500h7.500l-7.500 8.500h7.500" fill="none" stroke-width="6"/><path d="M33.500 8.500h7.500l-7.500 8.500h7.500" fill="none" stroke="#fff" stroke-width="2.600"/>' + brillo('M12.500 24.500a13 13 0 0 1 5-9.500', 2.8, 0.75)),
    jMutacion: svg(deg('a', '#f4dcff', '#a24af5'), chispa(22, 25, 20, 'url(#a)') + chispa(39.5, 9.5, 7, '#ffd9ff', 'stroke-width="1.900"') + '<path d="M22 13q.9 7.600 2.200 9.400" stroke="#fff" stroke-width="2" opacity=".9" fill="none"/>'),
    jVida: svg(deg('a', '#c4ffb0', '#35b04a'), '<path d="M24 43C9 33 4.500 25.500 4.500 18A10.700 10.700 0 0 1 24 12a10.700 10.700 0 0 1 19.500 6C43.500 25.500 39 33 24 43z" fill="url(#a)"/><path d="M24 18v13M17.500 24.500h13" stroke="#fff" stroke-width="5"/>'),
    jAtq: svg(deg('a', '#ffffff', '#ffb0a0'), '<path d="M42.500 4.500 41 14.500 20.500 35l-7.500-7.500L33 7z" fill="url(#a)"/><path d="M37.500 10 20 27.500" stroke="#e0503c" stroke-width="2.400"/><path d="M8.500 25.500 22.500 39.500" stroke-width="8"/><path d="M8.500 25.500 22.500 39.500" stroke="#ffcf4a" stroke-width="3.600"/><path d="M13.500 34.500 6.500 41.500" stroke-width="8.500"/><path d="M13.500 34.500 6.500 41.500" stroke="#d8533c" stroke-width="4"/>'),
    jDef: svg(deg('a', '#c9e6ff', '#3f7be0'), '<path d="M24 4c5.500 4 11 5.500 17.500 5.500v14C41.500 34 34.500 40.500 24 44.500 13.500 40.500 6.500 34 6.500 23.500v-14C13 9.500 18.500 8 24 4z" fill="url(#a)"/><path d="M24 10.500v27.500C16.500 34.500 12.500 30 12.500 23v-8c4.500-.3 8-1.800 11.500-4.500z" fill="#fff" opacity=".45" stroke="none"/>'),
    jVel: svg(deg('a', '#fffbd0', '#ffb52b'), '<path d="M29.500 3.500 9.500 27H21l-4.500 17.500L38.500 20H26.500z" fill="url(#a)"/><path d="M3.500 14.500h9M2.500 22h6" stroke="#ffd84a" stroke-width="3"/>'),
    jSi: svg(deg('a', '#a6f0a0', '#2f9f4c'), '<circle cx="24" cy="24" r="19.500" fill="url(#a)"/><path d="M14.500 24.500l6.500 6.500L34 17.500" fill="none" stroke="#fff" stroke-width="5.600"/>'),
    jNo: svg(deg('a', '#ffb49a', '#d2403a'), '<circle cx="24" cy="24" r="19.500" fill="url(#a)"/><path d="M24 12.500v13.500M24 34.500v.2" stroke="#fff" stroke-width="5.600"/>'),
  }); }

// Almacén: los Kizuna guardados en el jardín; se meten en el equipo o se cambian por uno del equipo
let almSel = null, almVer = null;
/* Ficha completa de un Kizuna guardado: datos, genes, lo que lleva puesto y sus habilidades (que también se pueden subir desde aquí). */
function fichaAlmacen(c, meter) {
  const L = LINEAS[c.linea], el = elemDe(c), Q = ELEMENTOS[el], s = st(c), i = E.caja.indexOf(c.id), f = formaDe(c), ir = (d) => { almSel = almVer = E.caja[(i + d + E.caja.length) % E.caja.length]; S.visitaHab = (S.visitaHab || 0) + 1; pintarPanel(); };
  const num = (v) => String(Math.round(v * 10) / 10).replace('.', ','), dato = (n, v) => h('div', { class: 'alm-dato' }, h('small', null, n), h('b', null, v)), puestas = Object.values(c.eq || {}).filter(Boolean), g = fichaGenes(c);
  g.lastElementChild.remove(); g.firstElementChild.remove(); g.classList.add('alm-genes'); // sin el botón Cerrar ni la cabecera, que aquí ya está arriba
  const foto = `sprites-hd-w/perfil/${f._linea}-${(f._idx != null ? f._idx : f._fila || 0) + 1}.webp`, dibujo = window.MOVIL && imagenArte(foto) && imagenArte(foto).naturalWidth ? h('img', { class: 'alm-foto', src: foto, alt: '' }) : retrato(f);
  return [
    h('div', { class: 'alm-barra' }, h('button', { onclick: () => { almVer = null; pintarPanel(); } }, h('img', { class: 'ico-btn', src: ICO_SVG.izq, alt: '' }), 'Volver'), h('small', null, `${i + 1} de ${E.caja.length}`), E.caja.length > 1 ? h('span', null, h('button', { onclick: () => ir(-1) }, h('img', { class: 'ico-btn', src: ICO_SVG.izq, alt: 'Anterior' })), h('button', { onclick: () => ir(1) }, h('img', { class: 'ico-btn', src: ICO_SVG.der, alt: 'Siguiente' }))) : null),
    h('div', { class: 'alm-hoja', style: `--c:${Q.color}` }, dibujo, h('div', null, h('h2', null, nombreDe(c), c.brilla ? h('img', { class: 'n-brilla', src: ICO_SVG.brillo, alt: 'Brillante' }) : null), h('span', { class: 'tipo', style: `background:${Q.color}` }, Q.nombre), h('p', null, h('b', null, `Nivel ${c.nivel}`), ` · ♥ ${Math.floor(c.afinidad || 0)}`), h('p', null, `${c.sexo === 'H' ? '♀ Hembra' : '♂ Macho'} · etapa ${(c.etapa || 0) + 1} de ${L.formas.length}`), botonEvo(c))),
    h('div', { class: 'alm-acc' }, E.equipo.length < huecosEquipo() ? h('button', { class: 'activo', onclick: () => { almVer = null; meter(null); } }, 'Meter en el equipo') : null, E.equipo.map((id) => h('button', { class: window.MOVIL && rindeMas(c, E.cr[id]) ? 'activo' : '', onclick: () => { almVer = null; meter(id); } }, `Cambiar por ${nombreDe(E.cr[id])}`))),
    h('div', { class: 'alm-datos' }, dato('Daño', fmt(Math.round(s.atq))), dato('Vida', fmt(Math.round(s.vida))), dato('Resistencia', fmt(Math.round(s.def))), dato('Golpes por s', num(1 / s.cad)), dato('Crítico', num(s.crit) + ' %'), dato('Regeneración', num((s.regen || 0) * 100) + ' %')),
    g,
    puestas.length ? h('h3', null, 'Lleva puesto') : null, puestas.length ? h('div', { class: 'rejilla inv10' }, puestas.map((it) => h('div', { class: 'obj', style: fondoR(it), title: `${it.nombre}\n${textoStats(it.s)}`, onclick: () => verObjeto(it, c, 'eq') }, iconoObjeto(it)))) : null,
    h('h3', null, 'Habilidades'), RASGO_TIPO[el] ? h('p', { class: 'mini' }, `Rasgo ${Q.nombre}: ${RASGO_TIPO[el].txt}.`) : null, window.MOVIL ? traerRunas(el) : null, filasHab(c)];
}
function pAlmacen() {
  if (almVer && !E.caja.includes(almVer)) almVer = null;
  if (almSel && !E.caja.includes(almSel)) almSel = null;
  const fila = E.caja.map((id) => { const k = E.cr[id], el = elemDe(k), gen = Object.values(k.genes || {}).reduce((a, b) => a + b, 0), abre = () => { almSel = almVer = id; S.visitaHab = (S.visitaHab || 0) + 1; pintarPanel(); const ct = document.getElementById('contenido'); if (ct) ct.scrollTop = 0; };
    return window.MOVIL ? h('button', { class: 'alm-carta' + (E.equipo.some((q) => rindeMas(k, E.cr[q])) ? ' mejor' : ''), style: `--ct:${ELEMENTOS[el].color}`, onclick: abre }, h('span', { class: 'alm-cara' }, retrato(formaDe(k)), h('img', { src: icoTipo(el), alt: ELEMENTOS[el].nombre }), k.brilla ? h('img', { class: 'n-brilla', src: ICO_SVG.brillo, alt: 'Brillante' }) : null, h('i', null, `nv. ${k.nivel}`)), h('b', null, nombreDe(k)), h('small', null, `${k.sexo === 'H' ? '♀' : '♂'} genes ${gen}`)) : h('div', { class: 'mini-ficha' + (id === almSel ? ' sel' : ''), title: `${nombreDe(k)} nv. ${k.nivel}`, onclick: abre }, retrato(formaDe(k)), h('b', null, k.nivel)); });
  const meter = (sale) => { const j = E.caja.indexOf(almSel); if (j < 0 || (sale && !E.equipo.includes(sale)) || (!sale && E.equipo.length >= huecosEquipo())) return pintarPanel(); /* lo elegido ya no está: antes se perdía un Kizuna */ if (sale) saleDelEquipo(E.cr[sale]); E.caja.splice(j, 1); if (sale) { E.equipo[E.equipo.indexOf(sale)] = almSel; E.caja.splice(j, 0, sale); } else E.equipo.push(almSel); verStats++; entraEnEquipo(E.cr[almSel]); aviso(`${nombreDe(E.cr[almSel])} entra en el equipo`, '#8fffb0'); const entra = E.cr[almSel]; almSel = null; pintarPanel(); if (sale) relevo(E.cr[sale], entra); };
  if (almVer) return fichaAlmacen(E.cr[almVer], meter);
  return [h('p', { class: 'tenue mini' }, `Kizuna guardados: ${E.caja.length} de ${MAX_CAJA}. Toca uno para ver todos sus datos, subir sus habilidades o meterlo en el equipo.`),
    h('div', { class: window.MOVIL ? 'alm-rejilla' : 'rejilla almacen' }, fila.length ? fila : h('p', { class: 'tenue' }, 'No tienes Kizuna guardados.'))];
}
const kizunaJardin = () => [...E.equipo, ...E.caja].map((id) => E.cr[id]).filter((c) => c && elemDe(c) === S.jardEl);
const darAfinidad = (c, n) => { c.afinidad = Math.min(100, (c.afinidad || 0) + n * (1 + 0.1 * mej('afinidad')) * (1 + confortCasa() / 100)); };
/* El Criadero y la Casa se abren más tarde que el jardín (NIV_DESB, en ui.js): hasta entonces su botón sale apagado, con el candado y la fase, y al tocarlo lo dice. */
const ZONAS_TARDE = { cria: 'El Criadero', casa: 'La Casa' }, zonaCerrada = (k) => !!ZONAS_TARDE[k] && !nivDesb(k), faseZona = (k) => REQ_TXT[k].replace(/^.*fase /, ''), avisoZona = (k) => aviso(`${ZONAS_TARDE[k]} se abre en la fase ${faseZona(k)}`, '#ffd36b');
{ const f = abrirCria; abrirCria = function () { return zonaCerrada('cria') ? avisoZona('cria') : f(); }; }
const abrirZona = (k) => { if (zonaCerrada(k)) return avisoZona(k); pest = k; almVer = null; if (!panelAbierto) abrirPanel(true); else pintarPanel(); };
// ---------- piezas comunes del jardín ----------
const GENES_J = [['vida', 'Vida', '#7ee07a', 'jVida'], ['atq', 'Daño', '#ff7a6a', 'jAtq'], ['def', 'Resist.', '#7ab8ff', 'jDef'], ['vel', 'Veloc.', '#ffd84a', 'jVel']];
const icoJ = (k, clase) => h('img', { class: 'j-ico' + (clase ? ' ' + clase : ''), src: ICO_SVG[k], alt: '', draggable: 'false' });
const ponJ = (nodo, txt) => { if (nodo._t !== txt) { nodo._t = txt; nodo.textContent = junta(txt); } }; // solo se toca el texto que cambia: nada parpadea
const estrellasJ = (total) => { const n = Math.min(5, Math.floor(total / 8)); return h('span', { class: 'j-estr' }, '★'.repeat(n), h('i', null, '★'.repeat(5 - n))); };
const rutaPerfil = (f) => `sprites-hd-w/perfil/${f._linea}-${(f._idx != null ? f._idx : f._fila || 0) + 1}.webp`; // la ilustración en alta de una forma
const caraJ = (c) => { const r = retrato(formaDe(c)); r.classList.add('j-cara'); return r; };
const descansaJ = (c) => Math.max(0, ((c.criaHasta || 0) - ahoraCria()) / 1000); // segundos que le quedan de descanso tras criar
/* El jardín es de un tipo cada vez: estos botones cambian de jardín desde cualquiera de sus menús (en el móvil no había forma de hacerlo). `lista(el)`: true si allí hay algo que hacer ya. */
const cambiaJardin = (el) => { S.jardEl = el; criaP = criaM = selComida = null; verLiberar = false; const b = document.getElementById('bTipoJ'); if (b) b.textContent = ELEMENTOS[el].nombre; pintarPanel(); };
function tiposJardin(lista) {
  const n = {}; for (const id of [...E.equipo, ...E.caja]) { const c = E.cr[id]; if (c) n[elemDe(c)] = (n[elemDe(c)] || 0) + 1; }
  const L = Object.keys(ELEMENTOS).filter((el) => n[el] || el === S.jardEl); if (L.length < 2) return null;
  return h('div', { class: 'j-tipos' }, L.map((el) => h('div', { class: 'j-tipo' + (el === S.jardEl ? ' sel' : ''), 'data-el': el, title: 'Jardín de ' + ELEMENTOS[el].nombre, onclick: () => { if (el !== S.jardEl) cambiaJardin(el); } }, h('img', { src: icoTipo(el), alt: ELEMENTOS[el].nombre, draggable: 'false' }), h('b', null, n[el] || 0), lista && lista(el) ? h('i') : null)));
}

// ---------- Huevos: lo que enseñan los nidos, el Criadero y la ficha ----------
const huevosOrden = () => [...E.huevos].sort((a, b) => a.t - b.t); // primero el que antes nace
const esperaSitio = (hv) => hv.t <= 20 && E.equipo.length >= huecosEquipo() && E.caja.length >= MAX_CAJA; // jardín lleno: el huevo aguarda en el nido
const tiempoDe = (hv) => (esperaSitio(hv) ? 'Sin sitio' : textoTiempo(hv.t).replace(/ h 0 min$/, ' h'));
const avanceDe = (hv) => lim(1 - hv.t / (hv.dur || hv.t || 1), 0, 1);
const relojDe = (s) => { s = Math.max(0, Math.ceil(s)); const d = (n) => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${d(Math.floor((s % 3600) / 60))}:${d(s % 60)}`; };
const horaNace = (s) => { const d = new Date(Date.now() + s * 1000), dia = (n) => new Date(Date.now() + n * 864e5).toDateString() === d.toDateString(); return `${dia(0) ? 'Hoy' : dia(1) ? 'Mañana' : 'El ' + d.getDate() + '/' + (d.getMonth() + 1)} a la${d.getHours() === 1 ? '' : 's'} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
/* Lo que nacerá: los mismos datos que usa el juego al abrirse el huevo. Los de premio nacen a un nivel que depende del equipo en ese momento. */
function datosHuevo(hv) {
  prepararHuevo(hv); const g = hv.genes || hv.genesFijos, nivel = hv.nivel || nivelCompi(), etapa = etapaDe({ linea: hv.linea, nivel }), forma = LINEAS[hv.linea].formas[etapa];
  return { g, nivel, etapa, forma, el: LINEAS[hv.linea].elem, cria: !!hv.genes, total: g.vida + g.atq + g.def + g.vel, mut: (hv.genes && hv.genes.mut) || 0, vista: !!E.dex[hv.linea + ':' + etapa] };
}
const nombreHuevo = (d) => (d.vista ? d.forma.nombre : '???');
/* Tarjeta de un huevo en el Criadero: el nodo se guarda y solo cambian el texto y la barra, así no parpadea al repintarse el menú. */
const _tarjetas = new WeakMap();
function tarjetaHuevo(hv) {
  let n = _tarjetas.get(hv);
  if (!n) {
    const d = datosHuevo(hv), t = h('b'), i = h('i'), pie = h('small');
    n = h('div', { class: 'j-hue', style: `--c:${ELEMENTOS[d.el].color}`, onclick: () => fichaHuevo(hv) }, h('img', { src: `iconos/huevos/${d.el}.webp`, alt: 'Huevo de ' + ELEMENTOS[d.el].nombre, draggable: 'false' }), t, h('span', { class: 'j-hbar' }, i), pie);
    n._pon = () => { ponJ(t, tiempoDe(hv)); ponJ(pie, nombreHuevo(datosHuevo(hv))); i.style.width = (avanceDe(hv) * 100).toFixed(1) + '%'; n.classList.toggle('ya', hv.t < 60); };
    _tarjetas.set(hv, n);
  }
  n._pon(); return n;
}
/* Ficha de un huevo: se abre desde los nidos y desde el Criadero. Va fuera del menú, así que el repintado del menú no la toca; su reloj es propio. */
function fichaHuevo(hv) {
  document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove()); if (!E.huevos.includes(hv)) return;
  const cerrar = () => { clearInterval(reloj); caja.remove(); fondo.remove(); }, fondo = h('div', { class: 'fo-fondo', onclick: () => cerrar() }), caja = h('div', { class: 'ficha-obj de-huevo' });
  let vivo;
  const ir = (n) => { const l = huevosOrden(), i = l.indexOf(hv); ver(l[(i + n + l.length) % l.length]); };
  const ver = (x) => {
    hv = x; const d = datosHuevo(hv), Q = ELEMENTOS[d.el], l = huevosOrden(), primera = LINEAS[hv.linea].formas[0], sabe = !!E.dex[hv.linea + ':0'], tope = Math.max(32, ...GENES_J.map(([k]) => d.g[k] || 0));
    const cuenta = h('b', { class: 'hu-reloj' }), nace = h('small'), barra = h('i'), total = Object.values(hv.mutados || {}).reduce((a, b) => a + b, 0);
    const foto = h('img', { class: 'hu-cara' + (d.vista ? '' : ' silueta'), src: rutaPerfil(d.forma), alt: '', draggable: 'false' });
    const gen = ([k, n, col, ic]) => { const v = d.g[k] || 0, m = 2 * ((hv.mutados || {})[k] || 0), o = hv.origen ? hv.origen[k] : null, de = o === 'M' ? ['jMacho', 'Del padre'] : o === 'H' ? ['jHembra', 'De la madre'] : null;
      return h('div', { class: 'gen-fila' }, icoJ(ic), h('small', null, n), h('div', { class: 'gen-barra' }, h('i', { style: `width:${((v - m) / tope) * 100}%;background:${col}` }), m ? h('i', { class: 'mutado', style: `width:${(m / tope) * 100}%` }) : null), h('b', null, v), hv.origen ? h('span', { class: 'hu-de', title: de ? de[1] : 'Igual en los dos' }, de ? icoJ(de[0]) : '=') : null); };
    const padre = (p) => { const f = LINEAS[p.linea] ? LINEAS[p.linea].formas[Math.min(p.etapa || 0, LINEAS[p.linea].formas.length - 1)] : null, r = f ? retrato(f) : null; if (r) r.classList.add('j-cara'); return h('div', { class: 'hu-padre' }, r, h('div', null, h('small', null, icoJ(p.sexo === 'M' ? 'jMacho' : 'jHembra'), p.sexo === 'M' ? 'Padre' : 'Madre'), h('b', null, p.n), h('small', null, `nv. ${p.nivel}`))); };
    caja.style.setProperty('--c', Q.color);
    caja.replaceChildren(...[
      h('div', { class: 'hu-cab' }, l.length > 1 ? h('button', { class: 'hu-ir izq', 'aria-label': 'Huevo anterior', onclick: () => ir(-1) }) : null, h('div', null, h('b', null, 'Huevo de ' + Q.nombre), h('small', null, (d.cria ? 'De tu cría' : 'De premio') + (l.length > 1 ? ` · ${l.indexOf(hv) + 1} de ${l.length}` : ''))), l.length > 1 ? h('button', { class: 'hu-ir der', 'aria-label': 'Huevo siguiente', onclick: () => ir(1) }) : null),
      h('div', { class: 'hu-hoja' + (hv.brilla ? ' brilla' : '') }, h('img', { class: 'hu-huevo', src: `iconos/huevos/${d.el}.webp`, alt: '', draggable: 'false' }), h('span', { class: 'hu-flecha' }), foto,
        h('div', { class: 'hu-que' }, h('b', null, nombreHuevo(d)), h('span', { class: 'hu-tipo' }, h('img', { src: icoTipo(d.el), alt: '' }), Q.nombre), h('small', null, `Nace a nivel ${d.nivel}`))),
      hv.brilla ? h('p', { class: 'hu-nota brilla' }, h('img', { class: 'n-brilla', src: ICO_SVG.brillo, alt: '' }), 'Algo brilla dentro…') : null,
      d.vista ? null : h('p', { class: 'hu-nota' }, sabe ? `Es la siguiente forma de ${primera.nombre}: aún no la has visto.` : 'Todavía no está en tu Kizunadex: sabrás quién es cuando nazca.'),
      h('div', { class: 'hu-tiempo' }, h('span', null, icoJ('reloj'), cuenta, nace), h('div', { class: 'j-hbar' }, barra)),
      h('div', { class: 'hu-genes' }, h('h4', null, 'Genes', h('span', null, h('b', null, d.total), estrellasJ(d.total))), GENES_J.map(gen),
        h('p', { class: 'hu-mut' }, icoJ('jMutacion'), d.mut ? `${d.mut} ${d.mut === 1 ? 'mutación' : 'mutaciones'}` + (hv.mutados ? (total ? ` (${total === 1 ? 'una nueva, en violeta' : total + ' nuevas, en violeta'})` : ' (de sus padres)') : '') : 'Sin mutaciones'), hv.hereda ? h('p', { class: 'hu-mut' }, icoJ('jComedero'), 'Nace ya con ' + [hv.hereda.n ? `${hv.hereda.n} ${hv.hereda.n === 1 ? 'comida' : 'comidas'}` : '', hv.hereda.afin ? `♥ ${hv.hereda.afin}` : ''].filter(Boolean).join(' y ')) : null),
      hv.padres ? h('div', { class: 'hu-padres' }, hv.padres.map(padre)) : d.cria ? null : h('p', { class: 'hu-nota' }, 'Los huevos de premio nacen por debajo del nivel de tu equipo, a nivel 5 como mucho.'),
      h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar'))].filter(Boolean));
    vivo = () => { const sin = esperaSitio(hv); ponJ(cuenta, sin ? 'Listo' : relojDe(hv.t)); ponJ(nace, sin ? 'El jardín está lleno: libera a un Kizuna para que nazca' : horaNace(hv.t)); barra.style.width = (avanceDe(hv) * 100).toFixed(2) + '%'; }; vivo();
  };
  const reloj = setInterval(() => { if (!caja.isConnected) return clearInterval(reloj); if (!E.huevos.includes(hv)) return cerrar(); /* ha nacido */ vivo(); }, 250);
  ver(hv); document.body.append(fondo, caja);
}

// ---------- botones de las 4 zonas, sobre la escena del jardín ----------
const ZONAS_J = [['cria', 'jCriadero', 'Criadero'], ['juego', 'jPelota', 'Zona de juego'], ['comida', 'jComedero', 'Comedero'], ['casa', 'jCasa', 'Casa']];
{ const z = document.createElement('div'); z.id = 'zonasJ'; z.innerHTML = '<div class="cartelJ"><span></span></div>' + ZONAS_J.map(([k, i, t]) => `<button data-z="${k}"><img src="${ICO_SVG[i]}" alt="">${t}</button>`).join(''); document.body.append(z);
  setInterval(() => { const c = z.querySelector('.cartelJ span'); if (c && S.jardEl) c.textContent = 'Jardín de ' + ELEMENTOS[S.jardEl].nombre; }, 500);
  z.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.z; window.panoJ = [...z.querySelectorAll('button')].indexOf(b) / 3; if (k === 'cria') abrirCria(); else abrirZona(k); }); // el panorama se desliza hasta su zona
  setInterval(() => { z.classList.toggle('ver', !!S.verJardin && !panelAbierto && S.fase !== 'nacer' && !(window.tuto && window.tuto.activo && !['jardin', 'cria', 'casa'].includes(window.tuto.k))); }, 250);
  setInterval(() => { for (const b of document.querySelectorAll('#zonasEsc [data-z], #zonasJ [data-z]')) { const k = b.dataset.z, si = zonaCerrada(k); if (!!b._cerrada === si) continue; b._cerrada = si; b._w = 0; /* cambia de ancho: movil.js lo mide otra vez */ b.classList.toggle('cerrada', si); if (!window.MOVIL) b.style.opacity = si ? 0.6 : '';
    const q = b.querySelector('.z-fase'); if (q) q.remove(); if (si) b.append(h('i', { class: 'z-fase' }, h('img', { src: ICO_SVG.candado, alt: 'Cerrado', style: 'width:11px;height:11px' }), faseZona(k))); } }, 400); }
/* «¡Nuevo!» al abrirse el Criadero o la Casa, como los menús de arriba (movil.js): su dibujo sale en grande en el combate y vuela al botón del Jardín; el tutorial espera a que llegue. */
{ let vistas = null, mia = null; const nuevas = () => (vistas && window.MOVIL ? Object.keys(ZONAS_TARDE).filter((k) => !vistas.has(k) && nivDesb(k)) : []);
  setInterval(() => { if (!window.MOVIL || E.tutosV !== 3) return; /* primero se ponen al día las partidas de antes (migraTutos) */ if (!vistas) vistas = new Set(Object.keys(ZONAS_TARDE).filter((k) => nivDesb(k))); /* lo que ya estaba abierto al cargar no vuela */
    if (window._vuelaPend !== mia) { const f = window._vuelaPend; window._vuelaPend = mia = () => !!(f && f()) || nuevas().length > 0; } /* movil.js carga después: se engancha aquí */
    const k = nuevas()[0]; if (!k || window.ESPERA_TOQUE || window.vueltaPendiente || window.escenaViva || panelAbierto || S.fase === 'nacer' || (window.tuto && window.tuto.activo) || document.querySelector('.vuelta, .desb-vuela, .registro, .fo-fondo')) return; vistas.add(k);
    const b = document.getElementById('bJardinM'); if (S.verJardin || !b || !b.getBoundingClientRect().width) return; /* en el jardín ya se ve abrirse el botón */ window._vuelaHasta = Date.now() + 2300;
    const v = h('div', { class: 'desb-vuela' }, h('img', { src: ICO_SVG[ZONAS_J.find((q) => q[0] === k)[1]], alt: '' }), h('b', null, '¡Nuevo!'), h('small', null, PEST[k])); document.body.append(v); if (TURBO === 1) sfx('registro');
    setTimeout(() => { const r = b.getBoundingClientRect(), q = v.querySelector('img').getBoundingClientRect(); v.classList.add('va'); v.style.transform = `translate(${r.left + r.width / 2 - q.left - q.width / 2}px, ${r.top + r.height / 2 - q.top - q.height / 2}px) scale(.2)`; }, 1300);
    setTimeout(() => { v.remove(); b.animate([{ transform: 'none' }, { transform: 'scale(1.18)' }, { transform: 'none' }], 450); }, 2000); }, 300); }

// ---------- Comedero ----------
const COMIDAS = [
  { k: 'vida', n: 'Fruta jugosa', ico: 'jFruta', d: '+1 % de vida' }, { k: 'atq', n: 'Carne asada', ico: 'jCarne', d: '+1 % de daño' },
  { k: 'def', n: 'Nuez de roca', ico: 'jNuez', d: '+1 % de resistencia' }, { k: 'vel', n: 'Baya veloz', ico: 'jBaya', d: '+0,5 % de velocidad' },
];
const MAX_NUT = 20, ESPERA_COMIDA = 10 * 60 * 1000;
const costeComida = (c) => Math.round(400 * Math.pow(1.35, Object.values(c.nut || {}).reduce((a, b) => a + b, 0)) * (1 + c.nivel / 20));
let selComida = null;
/* Comedero del móvil: quién come, cómo está y las cuatro comidas en tarjetas. Los números (precio, topes y espera) son los de siempre. */
function sinKizunaJ() { return [tiposJardin(), h('div', { class: 'j-vacio' }, h('img', { src: icoTipo(S.jardEl), alt: '' }), h('b', null, 'Aquí no vive nadie'), h('small', null, `No tienes Kizuna de ${ELEMENTOS[S.jardEl].nombre}. Elige otro jardín con los botones de arriba.`))]; }
const hambreJ = (c) => Math.max(0, (c.comio || 0) + ESPERA_COMIDA - Date.now()); // milisegundos hasta que pueda volver a comer
const conHambre = (el) => [...E.equipo, ...E.caja].some((id) => { const c = E.cr[id]; return c && elemDe(c) === el && !hambreJ(c) && COMIDAS.some((f) => ((c.nut || {})[f.k] || 0) < MAX_NUT); });
function pComidaM() {
  const L = kizunaJardin(); if (!L.length) return sinKizunaJ();
  const c = L.find((x) => x.id === selComida) || L[0]; selComida = c.id; c.nut = c.nut || {};
  const coste = costeComida(c), am = c.afinidad || 0, faltaB = h('b'), faltaI = h('i'), Q = ELEMENTOS[elemDe(c)], espera = hambreJ(c) > 0;
  const pon = () => { const q = hambreJ(c); if (espera && !q) { sucio = true; return; } /* ya puede comer: se repinta */ ponJ(faltaB, q ? 'Vuelve a comer en ' + textoTiempo(q / 1000) : 'Tiene hambre'); faltaI.style.width = (1 - q / ESPERA_COMIDA) * 100 + '%'; }; pon(); vivos.push(pon);
  const come = (f) => { E.oro -= coste; c.nut[f.k] = (c.nut[f.k] || 0) + 1; c.comio = Date.now(); darAfinidad(c, 3); verStats++; sucio = true; if (TURBO === 1) sfx('come', { c }); aviso(`${nombreDe(c)} come ${f.n.toLowerCase()} (${f.d})`, '#8fffb0'); pintarPanel(); };
  return [tiposJardin(conHambre),
    L.length > 1 ? h('div', { class: 'j-quien' }, L.map((x) => h('div', { class: 'j-uno' + (x.id === c.id ? ' sel' : '') + (hambreJ(x) ? ' lleno' : ''), title: nombreDe(x), onclick: () => { selComida = x.id; pintarPanel(); } }, caraJ(x), h('b', null, x.nivel)))) : null,
    h('div', { class: 'j-come', style: `--c:${Q.color}` }, caraJ(c), h('div', null, h('h2', null, nombreDe(c), h('small', null, `nv. ${c.nivel}`)), h('div', { class: 'j-am' }, icoJ('corazon'), h('span', null, h('i', { style: `width:${am}%` })), h('b', null, `${Math.floor(am)} / 100`)),
      h('div', { class: 'j-hambre' + (espera ? ' espera' : '') }, icoJ(espera ? 'reloj' : 'jComedero'), h('div', null, faltaB, h('span', null, faltaI))))),
    h('div', { class: 'j-menu' }, COMIDAS.map((f) => { const n = c.nut[f.k] || 0, tope = n >= MAX_NUT, puede = !tope && !espera && E.oro >= coste;
      return h('div', { class: 'j-plato' + (tope ? ' tope' : '') }, icoJ(f.ico), h('b', null, f.n), h('small', null, f.d), h('div', { class: 'j-veces' }, h('span', null, h('i', { style: `width:${(n / MAX_NUT) * 100}%` })), h('em', null, `${n}/${MAX_NUT}`)),
        h('button', { class: (puede ? 'activo' : '') + (coste >= 1e10 ? ' largo' : ''), /* precio de 14 cifras: se salía del botón */ disabled: !puede, onclick: () => come(f) }, tope ? 'Al máximo' : espera ? 'Está lleno' : [h('img', { src: ICO_SVG.moneda, alt: 'oro' }), fmt(coste)])); })),
    h('p', { class: 'j-nota' }, 'Cada comida mejora al Kizuna para siempre (hasta 20 veces por estadística) y sube su amistad. Come una vez cada 10 minutos y cada comida cuesta algo más que la anterior.')];
}
function pComida() {
  if (window.MOVIL) return pComidaM();
  const L = kizunaJardin(); if (!L.length) return [h('p', { class: 'tenue' }, 'No hay Kizuna en este jardín.')];
  const c = L.find((x) => x.id === selComida) || L[0]; selComida = c.id; c.nut = c.nut || {};
  const espera = Math.max(0, (c.comio || 0) + ESPERA_COMIDA - Date.now()), coste = costeComida(c);
  return [h('p', { class: 'mini' }, 'La comida sube una estadística para siempre (hasta 20 veces cada una) y da amistad. Cada Kizuna puede comer una vez cada 10 minutos.'),
    h('div', window.MOVIL ? { class: 'rejilla almacen' } : { class: 'fila', style: 'justify-content:center' }, L.map((x) => h('div', { class: 'mini-ficha' + (x.id === c.id ? ' sel' : ''), title: nombreDe(x), onclick: () => { selComida = x.id; pintarPanel(); } }, retrato(formaDe(x)), window.MOVIL ? h('b', null, x.nivel) : null))),
    h('h3', null, `${nombreDe(c)} · ♥ ${Math.floor(c.afinidad || 0)}`),
    ...COMIDAS.map((f) => { const n = c.nut[f.k] || 0, lleno = n >= MAX_NUT;
      return h('div', { class: 'linea' }, h('img', { class: 'ico-j', src: ICO_SVG[f.ico], alt: '' }), h('div', null, h('b', null, f.n), h('small', { class: 'tenue' }, ` ${f.d} · ${n}/${MAX_NUT}`)),
        h('button', { class: !lleno && !espera && E.oro >= coste ? 'activo' : '', disabled: lleno || espera > 0 || E.oro < coste, onclick: () => { E.oro -= coste; c.nut[f.k] = n + 1; c.comio = Date.now(); darAfinidad(c, 3); verStats++; sucio = true; aviso(`${nombreDe(c)} come ${f.n.toLowerCase()} (${f.d})`, '#8fffb0'); pintarPanel(); } },
          lleno ? 'Al máximo' : espera ? `Espera ${Math.ceil(espera / 60000)} min` : `${fmt(coste)} oro`)); })];
}

// ---------- Zona de juego: minijuegos ----------
const ESPERA_JUEGO = 5 * 60 * 1000; E.minij = E.minij || {};
let juegoActivo = null; // { vista }: mientras dura, la Zona de juego enseña siempre los mismos nodos (al rehacerlos en cada repintado, la estrella iba a saltos)
const JUEGOS_J = [{ k: 'estrella', ico: 'jEstrella', n: 'Atrapa la estrella', d: 'Toca la estrella tantas veces como puedas en 10 segundos.', ir: () => empezarEstrella() }, { k: 'memoria', ico: 'jMemoria', n: 'Memoria', d: 'Fíjate en qué orden se encienden los símbolos y repítelo.', ir: () => empezarMemoria() }];
const esperaJuego = (k) => Math.max(0, (E.minij[k] || 0) + ESPERA_JUEGO - Date.now()), extraAmistad = () => (1 + 0.1 * mej('afinidad')) * (1 + confortCasa() / 100), masAmistad = (n) => '+' + String(Math.round(n * extraAmistad() * 10) / 10).replace('.', ',') + ' ♥'; /* lo que de verdad se gana (con Cariño y el confort de la Casa) */
function pJuego() {
  if (juegoActivo) return [juegoActivo.vista()];
  const L = kizunaJardin(); if (!L.length) return window.MOVIL ? sinKizunaJ() : [h('p', { class: 'tenue' }, 'No hay Kizuna en este jardín.')];
  const boton = (j) => { const e = esperaJuego(j.k), b = h('button', { class: e ? '' : 'activo', disabled: e > 0, onclick: j.ir }, e ? '' : 'Jugar'); if (e) { const pon = () => { const q = esperaJuego(j.k); if (!q) { sucio = true; return; } ponJ(b, 'Espera ' + textoTiempo(q / 1000)); }; pon(); vivos.push(pon); } return b; };
  if (!window.MOVIL) return [h('p', { class: 'mini' }, `Jugar sube la amistad de todos los Kizuna de este jardín (${L.length}).`), ...JUEGOS_J.map((j) => h('div', { class: 'linea' }, h('img', { class: 'ico-j', src: ICO_SVG[j.ico], alt: '' }), h('div', null, h('b', null, j.n), h('small', { class: 'tenue' }, ' ' + j.d)), boton(j)))];
  return [tiposJardin(),
    h('div', { class: 'j-juegan' }, h('div', null, L.slice(0, 4).map(caraJ), L.length > 4 ? h('b', null, '+' + (L.length - 4)) : null), h('p', null, h('b', null, L.length === 1 ? `Juega ${nombreDe(L[0])}` : `Juegan los ${L.length} Kizuna de ${ELEMENTOS[S.jardEl].nombre}`), h('small', null, 'Lo que consigas sube la amistad de todos a la vez.'))),
    ...JUEGOS_J.map((j) => h('div', { class: 'j-juego' }, h('span', { class: 'j-gico' }, icoJ(j.ico)), h('div', null, h('b', null, j.n), h('small', null, j.d), h('em', null, `Hasta ${masAmistad(8)} para cada uno`)), boton(j))),
    h('p', { class: 'j-nota' }, 'Cada juego se puede repetir a los 5 minutos. La amistad hace falta para evolucionar y mejora las crías.' + (zonaCerrada('casa') ? '' : ' Cuanto más acogedora sea la Casa, más sube.'))];
}
/* El tablero: el jardín de ese tipo de fondo, el marcador arriba y, al acabar, el resultado encima. */
const tableroJ = (clase, ...hijos) => h('div', { class: 'minij j-tablero ' + clase, style: `--c:${ELEMENTOS[S.jardEl].color}` }, window.MOVIL ? h('div', { class: 'j-fondo', style: `background-image:url(jardin-hd-w/${S.jardEl}/fondo.webp)` }) : null, ...hijos);
function premioJuego(k, puntos, tablero) {
  E.minij[k] = Date.now(); const L = kizunaJardin(), n = Math.min(8, puntos * 0.5); for (const c of L) darAfinidad(c, n); sucio = true; juegoActivo = null;
  const texto = `${masAmistad(n)} ${L.length === 1 ? 'a ' + nombreDe(L[0]) : 'a cada uno de los ' + L.length + ' Kizuna'}`; const enTablero = window.MOVIL && tablero && panelAbierto && pest === 'juego'; if (!enTablero) aviso(`¡${puntos} punto${puntos === 1 ? '' : 's'}! ${texto}`, '#ff8ab0');
  if (enTablero) { if (TURBO === 1) sfx(puntos ? 'mision' : 'fallo'); const yo = juegoActivo = { vista: () => tablero }, sale = () => { if (juegoActivo === yo) { juegoActivo = null; if (panelAbierto && pest === 'juego') pintarPanel(); } }; setTimeout(sale, 7000); tablero.classList.add('fin'); tablero.append(h('div', { class: 'j-fin' }, h('b', null, puntos === 1 ? '¡1 punto!' : puntos ? `¡${puntos} puntos!` : '¡Casi!'), h('span', null, puntos ? icoJ('corazon') : null, puntos ? texto : 'Esta vez no sube la amistad'), h('button', { class: 'activo', onclick: sale }, 'Vale'))); }
  pintarPanel();
}
function empezarEstrella() {
  const est = { pts: 0, fin: Date.now() + 10000, x: 50, y: 50, vx: 50, vy: 50 }, pts = h('b', null, '0'), seg = h('span'), barra = h('i'); let ult = performance.now();
  const s = h('div', { class: 'estrella j-estrella', style: 'transition:none', onpointerdown: (e) => { e.stopPropagation(); if (juegoActivo !== yo || Date.now() >= est.fin) return; est.pts++; ponJ(pts, String(est.pts)); if (TURBO === 1) sfx('toca', { i: Math.min(12, est.pts) }); const r = h('i', { class: 'j-mas', style: `left:${est.vx}%;top:${12 + est.vy * 0.84}%` }, '+1'); tab.append(r); setTimeout(() => r.remove(), 600); est.vx = est.x = 8 + Math.random() * 84; est.vy = est.y = 8 + Math.random() * 80; poner(); } }, h('img', { src: ICO_SVG.jEstrella, alt: 'Estrella', width: 62, height: 62, draggable: 'false' }));
  const poner = () => { s.style.left = est.vx.toFixed(2) + '%'; s.style.top = (12 + est.vy * 0.84).toFixed(2) + '%'; /* por debajo del marcador */ }, tab = tableroJ('de-estrella', h('div', { class: 'marcador j-marca' }, h('span', null, icoJ('jEstrella'), pts), h('span', null, icoJ('reloj'), seg)), h('div', { class: 'j-crono' }, barra), s);
  const yo = juegoActivo = { vista: () => tab }; poner(); ponJ(seg, '10 s');
  const t = setInterval(() => { if (Date.now() >= est.fin) { clearInterval(t); s.remove(); ponJ(seg, '0 s'); if (juegoActivo === yo) premioJuego('estrella', est.pts, tab); else E.minij.estrella = Date.now(); } else { est.x = Math.max(4, Math.min(92, est.x + (Math.random() - 0.5) * 18)); est.y = Math.max(4, Math.min(86, est.y + (Math.random() - 0.5) * 18)); } }, 450);
  const paso = (q) => { if (juegoActivo !== yo || Date.now() >= est.fin) return; const v = 1 - Math.pow(0.0008, Math.min(0.1, (q - ult) / 1000)); ult = q; est.vx += (est.x - est.vx) * v; est.vy += (est.y - est.vy) * v; poner(); const f = est.fin - Date.now(); ponJ(seg, Math.max(0, Math.ceil(f / 1000)) + ' s'); barra.style.width = f / 100 + '%'; requestAnimationFrame(paso); };
  requestAnimationFrame(paso); pintarPanel();
}
function empezarMemoria() {
  const tipos = Object.keys(ELEMENTOS).slice(0, 4), m = { sec: [elige(tipos), elige(tipos), elige(tipos)], i: 0, mostrando: true, ronda: 1 }, orden = h('b'), ronda = h('span'), puntos = h('div', { class: 'j-pasos' }), bot = {};
  const luz = (t, ms) => bot[t].animate([{ opacity: 1, filter: 'brightness(1.9) saturate(1.2)', transform: 'scale(1.07)' }, { opacity: 1, filter: 'brightness(1.9) saturate(1.2)', transform: 'scale(1.07)', offset: 0.7 }, { filter: 'none', transform: 'none' }], { duration: ms, easing: 'ease-out' });
  const pon = () => { ponJ(orden, m.mostrando ? 'Mira el orden' : 'Te toca'); ponJ(ronda, `Ronda ${Math.min(5, m.ronda)} de 5`); puntos.replaceChildren(...m.sec.map((_, j) => h('i', { class: !m.mostrando && j < m.i ? 'si' : '' }))); tab.classList.toggle('mira', m.mostrando); };
  const mostrar = () => { m.mostrando = true; m.i = 0; pon(); m.sec.forEach((t, j) => setTimeout(() => { if (juegoActivo === yo) { luz(t, 430); if (TURBO === 1 && panelAbierto) sfx('placa', { i: tipos.indexOf(t) }); } }, 450 + j * 600)); setTimeout(() => { m.mostrando = false; if (juegoActivo === yo) pon(); }, 900 + m.sec.length * 600); };
  const toca = (t) => { if (m.mostrando || juegoActivo !== yo) return; luz(t, 220);
    if (t !== m.sec[m.i]) { m.mostrando = true; bot[t].classList.add('mal'); luz(m.sec[m.i], 700); /* se ve cuál era */ if (TURBO === 1) sfx('fallo'); setTimeout(() => { if (juegoActivo === yo) premioJuego('memoria', (m.ronda - 1) * 4, tab); }, 800); return; }
    if (TURBO === 1) sfx('placa', { i: tipos.indexOf(t) }); m.i++; if (m.i < m.sec.length) return pon(); m.ronda++; if (m.ronda > 5) return premioJuego('memoria', 20, tab); pon(); m.mostrando = true; m.sec.push(elige(tipos)); setTimeout(() => { if (juegoActivo === yo) mostrar(); }, 450); };
  const tab = tableroJ('memoria', h('div', { class: 'marcador j-marca' }, orden, ronda), puntos, h('div', { class: 'botones-mem' }, tipos.map((t) => (bot[t] = h('button', { style: `--c:${ELEMENTOS[t].color};background:${ELEMENTOS[t].color};color:#1a1420`, 'aria-label': ELEMENTOS[t].nombre, onclick: () => toca(t) }, h('img', { src: icoTipo(t), alt: '', width: 34, height: 34, draggable: 'false' }), h('small', null, ELEMENTOS[t].nombre))))));
  const yo = juegoActivo = { vista: () => tab }; mostrar(); pintarPanel();
}

// ---------- Casa: está en casa.js (habitación isométrica) ----------

// ---------- comedero y pelota de la escena, con los iconos del jardín ----------
{ const platoAntes = pintarPlato; pintarPlato = function (x, lleno) { const im = imagenArte(ICO_SVG.jComedero); if (!im) return platoAntes(x, lleno); g.save(); g.globalAlpha = lleno ? 1 : 0.55; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, x - 13, SUELO + 6 - 26, 26, 26); g.restore(); }; }
{ const pelotaAntes = pintarPelota; pintarPelota = function () { const im = imagenArte(ICO_SVG.jPelota); if (!im) return pelotaAntes(); const d = window.MOVIL ? 20 : 14, y = SUELO + 3 - pelota.y, a = Math.max(0.35, 1 - pelota.y / 90);
  g.save(); g.fillStyle = `rgba(0,0,0,${(0.34 * a).toFixed(2)})`; g.beginPath(); g.ellipse(pelota.x, SUELO + 3, d * 0.42 * a, d * 0.12 * a, 0, 0, 7); g.fill(); g.translate(pelota.x, y - d / 2); g.rotate(pelota.x / (d / 2)); /* rueda al moverse */ g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, -d / 2, -d / 2, d, d); g.restore(); }; }

// ---------- liberar Kizuna desde el Criadero (para hacer sitio a las crías) ----------
let confirmaLiberar = null;
function liberarKizuna(c) {
  const i = E.caja.indexOf(c.id); if (i < 0) return; // solo los del jardín (antes a uno del equipo se le quitaba el equipo sin liberarlo)
  for (const t in c.eq) if (c.eq[t]) desequipar(c, t);
  const n = devuelveRunas(c); E.caja.splice(i, 1); delete E.cr[c.id];
  const polvo = 2 + Math.floor(c.nivel / 10); E.materiales.polvo = (E.materiales.polvo || 0) + polvo; aviso(`${nombreDe(c)} vuelve a la naturaleza (+${polvo} polvo estelar${n ? ` y ${fmt(n)} ${n === 1 ? 'runa' : 'runas'}` : ''})`, '#8fffb0'); sucio = true;
}
// ---------- Criadero (móvil): huevos en marcha, pareja, qué hace falta, qué puede salir y Kizuna para elegir ----------
let verLiberar = false, verHuevos = false;
const sexoJ = (c) => (c.sexo === 'M' ? 'jMacho' : 'jHembra');
const puedeCriar = (c) => c.nivel >= 10 && !descansaJ(c);
const parejaLista = (el) => ['M', 'H'].every((s) => [...E.equipo, ...E.caja].some((id) => { const c = E.cr[id]; return c && c.sexo === s && elemDe(c) === el && puedeCriar(c); }));
/* Un Kizuna para elegir de padre o de madre: sus cuatro genes a la vista y, si no puede criar, por qué. */
function candidatoJ(c) {
  const macho = c.sexo === 'M', sel = (macho ? criaP : criaM) === c.id, des = descansaJ(c), total = sumaGenes(c), falta = des ? h('span') : null;
  if (des) { const pon = () => ponJ(falta, 'Descansa ' + textoTiempo(descansaJ(c))); pon(); vivos.push(pon); }
  return h('div', { class: 'j-cand' + (sel ? ' sel' : '') + (puedeCriar(c) ? '' : ' no'), onclick: () => { if (macho) criaP = sel ? null : c.id; else criaM = sel ? null : c.id; pintarPanel(); } },
    h('div', { class: 'j-cc' }, caraJ(c), h('div', null, h('b', null, nombreDe(c)), h('small', null, `nv. ${c.nivel} · ♥ ${Math.floor(c.afinidad || 0)}`), h('small', { class: 'j-tot' }, String(total), estrellasJ(total), c.mut ? h('em', null, `✦${c.mut}`) : null))),
    h('div', { class: 'j-g4' }, GENES_J.map(([k, n, col, ic]) => h('span', { title: n }, icoJ(ic), c.genes[k]))),
    des ? h('div', { class: 'j-pega' }, icoJ('jLuna'), falta) : c.nivel < 10 ? h('div', { class: 'j-pega' }, icoJ('jNo'), 'Necesita nivel 10') : null);
}
function padreJ(c, macho) {
  return h('div', { class: 'j-padre ' + (macho ? 'el' : 'ella') + (c ? '' : ' vacio'), onclick: () => { const l = document.querySelector('#contenido .j-cols'); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, /* tocarlo lleva a la lista */ h('span', { class: 'j-rol' }, icoJ(macho ? 'jMacho' : 'jHembra'), macho ? 'Padre' : 'Madre'),
    c ? caraJ(c) : icoJ(macho ? 'jMacho' : 'jHembra', 'j-hueco'), h('b', null, c ? nombreDe(c) : macho ? 'Elige un macho' : 'Elige una hembra'), h('small', null, c ? `nv. ${c.nivel} · ♥ ${Math.floor(c.afinidad || 0)}` : 'en la lista de abajo'));
}
/* Los genes de los dos, frente a frente, y la probabilidad de que la cría se quede con cada uno (la misma cuenta que hace criar). */
function duelogenesJ(P, M) {
  const pc = Math.round(azarCria(P, M).pMejor * 100), tope = Math.max(12, ...GENES_J.flatMap(([k]) => [P.genes[k], M.genes[k]]));
  return h('div', { class: 'j-duelo' }, GENES_J.map(([k, n, col, ic]) => { const a = P.genes[k], b = M.genes[k], pa = a === b ? null : a > b ? pc : 100 - pc;
    return h('div', { class: 'j-dg' }, h('em', { class: a > b ? 'mejor' : '' }, pa == null ? '' : pa + ' %'), h('b', { class: a > b ? 'mejor' : '' }, a), h('span', { class: 'j-db izq' }, h('i', { style: `width:${(a / tope) * 100}%;background:${col}` })), h('span', { class: 'j-dn' }, icoJ(ic), n), h('span', { class: 'j-db' }, h('i', { style: `width:${(b / tope) * 100}%;background:${col}` })), h('b', { class: b > a ? 'mejor' : '' }, b), h('em', { class: b > a ? 'mejor' : '' }, pa == null ? '' : 100 - pa + ' %')); }));
}
function previsionJ(P, M) {
  const { pMut } = azarCria(P, M), valen = [P, M].filter((c) => (c.mut || 0) < MUT_TOPE).length / 2, mut = (1 - Math.pow(1 - pMut * valen, 3)) * 100, num = (v) => (v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v)), nivel = Math.max(1, Math.floor(Math.min(P.nivel, M.nivel) * 0.95));
  const l = [...new Set([P.linea, M.linea])], hs = [...new Set(l.map((x) => tiempoHuevo(x) / 3600))].sort((a, b) => a - b), dato = (ic, n, v) => h('div', null, icoJ(ic), h('b', null, v), h('small', null, n));
  return h('div', { class: 'j-prev' }, h('div', { class: 'j-hijos' }, l.map((x) => { const e = etapaDe({ linea: x, nivel }), r = retrato(LINEAS[x].formas[e]); r.classList.add('j-cara'); if (!E.dex[x + ':' + e]) r.classList.add('silueta'); return h('div', null, r, h('b', null, l.length > 1 ? '50 %' : '100 %')); })),
    h('div', { class: 'j-datos' }, dato('evolucion', 'nivel al nacer', nivel), dato('reloj', 'tarda', hs.join(' o ') + ' h'), dato('jMutacion', 'mutación', num(mut) + ' %')));
}
function pCriaM() {
  const todos = kizunaJardin(), el = ELEMENTOS[S.jardEl], vale = (id) => (todos.some((c) => c.id === id) ? id : null) /* el elegido puede haberse ido de expedición */; criaP = vale(criaP); criaM = vale(criaM);
  const P = E.cr[criaP], M = E.cr[criaM], inc = E.incubadoras || 0, usa = huevosCria().length, libres = Math.max(0, inc - usa), L = huevosOrden(), TOPE_H = 8, salen = verHuevos ? L : L.slice(0, L.length > TOPE_H ? TOPE_H - 1 : TOPE_H);
  vivos.push(() => { for (const hv of salen) if (E.huevos.includes(hv)) tarjetaHuevo(hv); });
  const mejor = (a, b) => (puedeCriar(b) - puedeCriar(a)) || sumaGenes(b) - sumaGenes(a) || b.nivel - a.nivel, machos = todos.filter((c) => c.sexo === 'M').sort(mejor), hembras = todos.filter((c) => c.sexo === 'H').sort(mejor);
  const no = P && M ? (P.nivel < 10 || M.nivel < 10 ? 'Los dos tienen que ser de nivel 10 o más' : motivoNoCria(P, M)) : null, coste = P ? costeCria(P) : 0;
  const req = (si, t) => h('div', { class: si == null ? '' : si ? 'si' : 'no' }, si == null ? h('i') : icoJ(si ? 'jSi' : 'jNo'), h('span', null, t)), algun = P || M, los = [P, M].filter(Boolean);
  const lista = (c, sexo) => h('div', { class: 'j-col' }, h('h3', null, icoJ(sexo === 'M' ? 'jMacho' : 'jHembra'), sexo === 'M' ? 'Machos' : 'Hembras'), c.length ? c.map(candidatoJ) : h('p', { class: 'j-nada' }, `No tienes ${sexo === 'M' ? 'ningún macho' : 'ninguna hembra'} de ${el.nombre}.`));
  const viejos = E.caja.map((id) => E.cr[id]).filter((c) => c && elemDe(c) === S.jardEl).sort((a, b) => (a.brilla || 0) - (b.brilla || 0) || sumaGenes(a) - sumaGenes(b)); /* los brillantes, al final */
  return [
    h('div', { class: 'j-tit j-t-huevos' }, h('b', null, 'Huevos'), h('span', { class: 'j-inc' + (libres ? ' hay' : '') }, icoJ('jIncubadora'), inc ? `${libres} de ${inc} ${inc === 1 ? 'libre' : 'libres'}` : 'Sin incubadora')),
    h('div', { class: 'j-huevos' }, salen.map(tarjetaHuevo), L.length > salen.length ? h('div', { class: 'j-hue resto', onclick: () => { verHuevos = true; pintarPanel(); } }, h('b', null, '+' + (L.length - salen.length)), h('small', null, 'Ver todos')) : null,
      Array.from({ length: Math.min(libres, Math.max(0, 4 - salen.length % 4) % 4 || (L.length ? 0 : 4)) }, () => h('div', { class: 'j-hue libre' }, icoJ('jIncubadora'), h('small', null, 'Libre'))), !L.length && !inc ? h('div', { class: 'j-hue libre ancho' }, icoJ('jIncubadora'), h('small', null, 'Cada huevo de cría necesita una incubadora: las sueltan los enemigos (sobre todo los jefes) y también se crean en el Cubo.')) : null),
    h('p', { class: 'j-nota' }, L.length ? 'Toca un huevo para ver quién nacerá y con qué genes. ' + (inc ? 'Los de premio no ocupan incubadora.' : 'Para criar necesitas una incubadora: las sueltan los enemigos (sobre todo los jefes) y se crean en el Cubo.') : 'Aún no tienes huevos: cría una pareja aquí abajo o supera las fases 10 y 20 de un acto, que dan uno de premio.'),
    h('div', { class: 'j-tit' }, h('b', null, 'Criar'), h('small', null, 'Jardín de ' + el.nombre)), tiposJardin(parejaLista),
    h('div', { class: 'j-pareja' }, padreJ(P, true), h('span', { class: 'j-amor' + (P && M ? ' si' : '') }), padreJ(M, false)),
    P && M ? duelogenesJ(P, M) : null, P && M ? previsionJ(P, M) : null,
    h('div', { class: 'j-req' }, req(P && M ? true : null, `Macho y hembra de ${el.nombre}`), req(algun ? los.every((c) => c.nivel >= 10) : null, 'Nivel 10 o más'), req(libres > 0, inc ? `Incubadora libre (${libres} de ${inc})` : 'Una incubadora'), req(algun ? los.every((c) => !descansaJ(c)) : null, 'Los dos descansados')),
    h('button', { class: 'j-criar' + (P && M && !no ? ' activo' : ''), disabled: !P || !M || !!no, onclick: () => { const n = E.huevos.length; criarConCoste(P, M); if (E.huevos.length > n) { const t = tarjetaHuevo(E.huevos[E.huevos.length - 1]); t.classList.add('nuevo'); setTimeout(() => t.classList.remove('nuevo'), 1600); if (TURBO === 1) sfx('huevo_pon'); const c = document.getElementById('contenido'); if (c) c.scrollTop = 0; } pintarPanel(); } }, P && M ? (no ? no : ['Criar', h('span', null, h('img', { src: ICO_SVG.moneda, alt: 'oro' }), fmt(coste))]) : 'Elige un macho y una hembra'),
    h('p', { class: 'j-nota' }, 'La madre descansa 24 h y el padre, 1 h. La cría hereda lo que haya comido el mejor alimentado y la mitad de la amistad de los dos; con más amistad, además, saca mejores genes y más mutaciones (+2 a un gen).'),
    h('div', { class: 'j-cols' }, lista(machos, 'M'), lista(hembras, 'H')),
    h('div', { class: 'j-liberar' + (verLiberar ? ' ver' : '') }, h('div', { class: 'j-lcab', onclick: () => { verLiberar = !verLiberar; confirmaLiberar = null; pintarPanel(); } }, h('div', null, h('b', null, 'Hacer sitio'), h('small', null, `Jardín: ${E.caja.length} de ${MAX_CAJA} Kizuna guardados`)), h('i')),
      verLiberar ? h('p', { class: 'j-nota' }, viejos.length ? 'Libera a los que no te sirvan: dan polvo estelar y te devuelven sus runas. Los de peores genes salen primero.' : `No tienes Kizuna de ${el.nombre} guardados en el jardín (los del equipo no se pueden liberar).`) : null,
      verLiberar ? viejos.map((c) => h('div', { class: 'j-lib' }, caraJ(c), h('div', null, h('b', null, c.brilla ? h('img', { class: 'n-brilla', src: ICO_SVG.brillo, alt: 'Brillante' }) : null, nombreDe(c), icoJ(sexoJ(c))), h('small', null, `nv. ${c.nivel} · genes ${sumaGenes(c)}${c.mut ? ' · ✦' + c.mut : ''} · ♥ ${Math.floor(c.afinidad || 0)}`)),
        h('button', { class: confirmaLiberar === c.id ? 'activo' : '', onclick: () => { if (confirmaLiberar === c.id) { confirmaLiberar = null; liberarKizuna(c); } else { confirmaLiberar = c.id; setTimeout(() => { if (confirmaLiberar === c.id) { confirmaLiberar = null; if (panelAbierto && pest === 'cria') pintarPanel(); } }, 4000); } pintarPanel(); } }, confirmaLiberar === c.id ? '¿Seguro?' : 'Liberar'))) : null)];
}
{ const criaAntes = pCria; pCria = function () {
  if (window.MOVIL) return pCriaM();
  const r = criaAntes(), gsum = (c) => c.genes.vida + c.genes.atq + c.genes.def + c.genes.vel;
  const L = E.caja.map((id) => E.cr[id]).filter((c) => c && elemDe(c) === S.jardEl).sort((a, b) => gsum(a) - gsum(b));
  r.push(h('h3', null, `Liberar · jardín ${E.caja.length}/${MAX_CAJA}${E.huevos.length ? ` · ${E.huevos.length} ${E.huevos.length === 1 ? 'huevo' : 'huevos'} en el nido` : ''}`),
    h('p', { class: 'tenue mini' }, 'Libera a los que no te sirvan para hacer sitio a las crías (dan polvo estelar). Los de peores genes salen primero.'),
    ...L.map((c) => h('div', { class: 'linea' }, retrato(formaDe(c)), h('div', null, h('b', null, `${nombreDe(c)} ${c.sexo === 'M' ? '♂' : '♀'} · nv. ${c.nivel}`), h('small', { class: 'tenue' }, ` genes ${gsum(c)}${c.mut ? ' · ✦' + c.mut : ''} · ♥ ${Math.floor(c.afinidad || 0)}`)),
      h('button', { class: confirmaLiberar === c.id ? 'activo' : '', onclick: () => { if (confirmaLiberar === c.id) { confirmaLiberar = null; liberarKizuna(c); } else { confirmaLiberar = c.id; setTimeout(() => { if (confirmaLiberar === c.id) { confirmaLiberar = null; pintarPanel(); } }, 4000); } pintarPanel(); } }, confirmaLiberar === c.id ? '¿Seguro?' : 'Liberar'))));
  return r;
}; }
