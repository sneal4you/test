// Novedades repartidas por los actos (25-12-2026): entre la Aldea (fase 2-1) y el final de Normal no se abría nada nuevo en unas veinte horas de juego.
// Aquí están el cofre del acto, los logros, los equipos guardados, las expediciones, la Grieta, las reliquias y los Kizuna brillantes. Sus estilos: herramientas/novedades.css.
// Para quitar una: poner su «f» (la fase en que se abre) a 99999. Solo salen en la versión móvil.
window.NOVEDADES = {
  logros: { f: 26, n: 'Logros', ico: 'trofeo', en: () => pestBtn('misiones') },
  equipos: { f: 36, n: 'Equipos', ico: 'nEquipos', en: () => pestBtn('equipo') },
  expe: { f: 41, n: 'Expediciones', ico: 'nExpe', en: () => $('bJardinM') },
  grieta: { f: 61, n: 'La Grieta', ico: 'nGrieta', en: () => pestBtn('mapa') },
  reli: { f: 81, n: 'Reliquias', ico: 'nReli', en: () => pestBtn('equipo') },
};
const faseTxt = (n) => `${Math.floor((n - 1) / PLANTAS_POR_ZONA) + 1}\u2060-\u2060${((n - 1) % PLANTAS_POR_ZONA) + 1}`; /* con uniones invisibles: «4-20» no se parte al final de una línea */
for (const k in NOVEDADES) { Object.defineProperty(NIV_DESB, k, { enumerable: true, get: () => (window.MOVIL ? NOVEDADES[k].f : 99999) }); REQ_TXT[k] = 'al llegar a la fase ' + faseTxt(NOVEDADES[k].f); }

// ---------- iconos ----------
{ const deg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const rad = (id, a, b) => `<radialGradient id="${id}" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const svg = (defs, cuerpo) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="144" height="144"><defs>${defs}</defs><g stroke="#1a1024" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${cuerpo}</g></svg>`);
  const chispa = (x, y, r, col, extra = '') => { const q = r * 0.14, p = (a, b) => (x + a).toFixed(1) + ' ' + (y + b).toFixed(1); return `<path d="M${p(0, -r)}Q${p(q, -q)} ${p(r, 0)}Q${p(q, q)} ${p(0, r)}Q${p(-q, q)} ${p(-r, 0)}Q${p(-q, -q)} ${p(0, -r)}z" fill="${col}" ${extra}/>`; };
  const luz = (d, w = 2.6, o = 0.75) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" opacity="${o}"/>`;
  Object.assign(ICO_SVG, {
    nEquipos: svg(deg('a', '#9fd0ff', '#3f78e0') + deg('b', '#ffe08a', '#f0951f'), '<circle cx="13" cy="19" r="8.500" fill="url(#a)"/><circle cx="35" cy="19" r="8.500" fill="url(#a)"/><path d="M3.500 41c0-7 4-11 9.500-11s9 3 9.500 8M44.500 41c0-7-4-11-9.500-11s-9 3-9.500 8" fill="url(#a)"/><circle cx="24" cy="16" r="10" fill="url(#b)"/><path d="M11 44c0-9.500 5.500-14.500 13-14.500S37 34.500 37 44z" fill="url(#b)"/>' + luz('M18.500 13.500a6 6 0 0 1 4-3.500')),
    nExpe: svg(deg('a', '#fff6da', '#e9c98c') + deg('b', '#c98a4a', '#7d4a22') + deg('c', '#ff7a5a', '#c92f2f'), '<circle cx="24" cy="25.500" r="18.500" fill="url(#b)"/><circle cx="24" cy="25.500" r="13.500" fill="url(#a)" stroke-width="2"/><path d="M20 2.500h8v5h-8z" fill="url(#b)"/><path d="M31.500 17.500 27 28.500 20.500 22z" fill="url(#c)" stroke-width="1.800"/><path d="M16.500 33.500 21 22.500l6.500 6.500z" fill="#5a6fd0" stroke-width="1.800"/><circle cx="24" cy="25.500" r="1.900" fill="#fff" stroke="none"/>' + luz('M9.500 21.500a15.500 15.500 0 0 1 7-8.500')),
    nGrieta: svg(rad('a', '#ffd9ff', '#8a2be8') + deg('b', '#4a2a90', '#1a0b3c'), '<path d="M24 2.500C33 7 41 14 41 25S33 42 24 45.500C15 42 7 36 7 25S15 7 24 2.500z" fill="url(#b)"/><path d="M27 7.500c-3 5-9 7-9 13 0 4 5 5 5 9 0 5-5 6-4 12 4-3 11-6 11-13 0-5-5-6-5-10s5-6 2-11z" fill="url(#a)" stroke-width="1.800"/>' + chispa(12.5, 17, 4.500, '#e6b8ff', 'stroke-width="1.400"') + chispa(35.5, 33, 5, '#b8d0ff', 'stroke-width="1.400"')),
    nReli: svg(deg('a', '#ffe9a0', '#d98a1e') + rad('b', '#c9fff0', '#1f9f8f'), '<path d="M10 4c1 9 6 13 14 13S37 13 38 4" fill="none" stroke-width="6.500"/><path d="M10 4c1 9 6 13 14 13S37 13 38 4" fill="none" stroke="#e8b84a" stroke-width="2.800"/><circle cx="24" cy="30" r="14.500" fill="url(#a)"/><path d="M24 20.500l8 9.500-8 9.500-8-9.500z" fill="url(#b)" stroke-width="2"/><path d="M24 20.500v19M16 30h16" stroke="#fff" stroke-width="1.200" opacity=".55"/>' + luz('M13 27a11.500 11.500 0 0 1 5-7')),
    esencia: svg(rad('a', '#ffe3ff', '#b04af0') + deg('b', '#8f5af0', '#4a1aa8'), '<path d="M24 3.500 38 18 31 44H17L10 18z" fill="url(#b)"/><path d="M24 3.500 31 18l-7 26-7-26z" fill="url(#a)" stroke-width="1.800"/><path d="M10 18h28" stroke-width="1.800"/>' + luz('M21.500 13 18 19.500', 2.2)),
    brillo: svg(deg('a', '#fffbe0', '#ffc23a'), chispa(21, 26, 19, 'url(#a)') + chispa(39, 10, 7.500, '#fff', 'stroke-width="1.900"') + chispa(39.5, 38, 5, '#ffe9a0', 'stroke-width="1.700"') + luz('M21 14q.8 7.500 2 9.500', 2.2, 0.95)),
    rColmillo: svg(deg('a', '#fffdf0', '#d9b98a') + deg('b', '#ffd86a', '#b8741a'), '<path d="M14 13c17-3 29 7 27 20-.6 5-3 9-7 12 1-12-6-19-20-19z" fill="url(#a)"/><path d="M6 9.500 17 7.500l1.500 21-11 1.500z" fill="url(#b)"/><path d="M7 16.500l11-1.500M7.500 23l11-1.300" stroke-width="1.800"/>' + luz('M24 16.500c7 1 11.500 6 12.500 12', 2.4)),
    rRoca: svg(deg('a', '#c9c4d6', '#5f5877') + rad('b', '#ffb0a0', '#e0342a'), '<path d="M24 44 9 33 4 20l5-10 9-3 6 5 6-5 9 3 5 10-5 13z" fill="url(#a)"/><path d="M9 10l7 10-7 13M39 10l-7 10 7 13M16 20h16M16 20l8 24 8-24M24 12v8" fill="none" stroke-width="1.700" opacity=".55"/><path d="M24 34c-5-3.500-7.500-6.500-7.500-9.700a4 4 0 0 1 7.500-1.900 4 4 0 0 1 7.500 1.900c0 3.200-2.500 6.200-7.500 9.700z" fill="url(#b)" stroke-width="1.900"/>'),
    rArena: svg(deg('a', '#ffd98a', '#c97a24') + deg('b', '#eafcff', '#9fd4e8'), '<path d="M14 9h20c0 9-7 11-7 15s7 6 7 15H14c0-9 7-11 7-15s-7-6-7-15z" fill="url(#b)"/><path d="M17.500 16h13c-1.500 3-4.500 5-5.500 8h-2c-1-3-4-5-5.500-8zM16 38c.5-5 5-6 8-9 3 3 7.500 4 8 9z" fill="#f0b03a" stroke="none"/><rect x="9.500" y="3.500" width="29" height="6.500" rx="3" fill="url(#a)"/><rect x="9.500" y="38" width="29" height="6.500" rx="3" fill="url(#a)"/>' + luz('M18 13v2.500', 2.4)),
    rMoneda: svg(deg('a', '#ffef9a', '#d08512') + rad('b', '#ff9a8a', '#a8182a'), '<circle cx="24" cy="24" r="20" fill="url(#a)"/><circle cx="24" cy="24" r="14.500" fill="none" stroke="#8a5210" stroke-width="2"/><path d="M12.500 24C16 18 20 16 24 16s8 2 11.500 8C32 30 28 32 24 32s-8-2-11.500-8z" fill="#fff6d8" stroke-width="2"/><circle cx="24" cy="24" r="5.500" fill="url(#b)" stroke-width="1.600"/><path d="M24 20.500v7" stroke-width="2.400"/>' + luz('M8.500 19a16.500 16.500 0 0 1 6-8.500')),
    rLibro: svg(deg('a', '#6fb0ff', '#2a4fc0') + deg('b', '#fffdf2', '#ecd9a8'), '<path d="M24 11C19 7 11 6.500 4.500 8v31C11 37.500 19 38 24 42c5-4 13-4.500 19.500-3V8C37 6.500 29 7 24 11z" fill="url(#a)"/><path d="M24 13C19.500 9.500 13 9 8.500 10v24.500C13 34 19.500 34.500 24 38c4.500-3.500 11-4 15.500-3.500V10C35 9 28.500 9.500 24 13z" fill="url(#b)" stroke-width="1.800"/><path d="M24 13v25" stroke-width="1.900"/>' + chispa(32, 21.500, 5.500, '#ffb52b', 'stroke-width="1.400"') + '<path d="M12.500 17.500c3-.4 5.500 0 7.500 1M12.500 23c3-.4 5.500 0 7.500 1M12.500 28.500c3-.4 5.500 0 7.500 1" fill="none" stroke="#a58a5c" stroke-width="1.900"/>'),
    rCuerno: svg(deg('a', '#f6e3c0', '#a8703a') + deg('b', '#ffe08a', '#c9861c'), '<path d="M5 31c0-6 5-8.500 11-9 11-1 17-6 22-17 4 6 6.500 12 5 20-2 11-12 18-23 18C10.500 43 5 38 5 31z" fill="url(#a)"/><path d="M34 11.500c2 5 5 9 9.500 11.500M20 21.500c-1 7 0 14 3.500 21M11 23.500c-1.500 5.500-1 11.500 1.500 17" fill="none" stroke="#6a3f18" stroke-width="2.200"/><path d="M36 9.500 38 5c4 6 6.500 12 5 20l-2.500-2c-3-3-4.500-8-4.500-13.500z" fill="url(#b)"/>' + luz('M12 29c1-2 4-3 8-3.500', 2.2)),
    rAbanico: svg(deg('a', '#c8f6ff', '#3fa0d8') + deg('b', '#ffd86a', '#b8741a'), '<path d="M24 41 3.500 21C9 11.500 16 7 24 7s15 4.500 20.500 14z" fill="url(#a)"/><path d="M24 41 11 13.500M24 41 24 7M24 41l13-27.500" stroke-width="1.900" opacity=".7"/><path d="M8 24.500C13 17 18 14 24 14s11 3 16 10.500" fill="none" stroke="#fff" stroke-width="2.600" opacity=".8"/><circle cx="24" cy="40" r="4.500" fill="url(#b)"/>'),
    rTrebol: svg(deg('a', '#d6ff9a', '#3aa03a') + deg('b', '#ffe89a', '#d9961e'), '<path d="M25 25c1 8 0 14 4 19" fill="none" stroke-width="6.500"/><path d="M25 25c1 8 0 14 4 19" fill="none" stroke="#4aa83f" stroke-width="2.800"/><g fill="url(#a)"><path d="M23 23C13 23 6.500 19 6.500 12.500 6.500 8.500 9 6 12 6c1.500 0 3 .6 4 2 0-3 2-5 4.500-5C25 3 27 9 23 23z"/><path d="M24 23C24 12 28 5.500 34.500 5.500c4 0 6.500 2.500 6.500 5.500 0 1.500-.6 3-2 4 3 0 5 2 5 4.500C44 24 38 27 24 23z"/><path d="M24 24c10 0 16 4 16 10 0 3.500-2.500 6-5.500 6-1.500 0-3-.7-4-2 0 2.500-1.500 4-3.500 4-4.500-1-6-8-3-18z"/><path d="M23 24c0 10-4 16-10 16-3.500 0-6-2.500-6-5.500 0-1.500.7-3 2-4-2.500 0-4.500-1.500-4.500-4C5 22 12 20.500 23 24z"/></g><circle cx="23.500" cy="23.500" r="3" fill="url(#b)" stroke-width="1.700"/>'),
    rFarol: svg(deg('a', '#5a6486', '#262c44') + rad('b', '#fffbe0', '#ff9a1e'), '<path d="M17 9.500C17 5.500 20 3.500 24 3.500s7 2 7 6" fill="none" stroke-width="5.500"/><path d="M17 9.500C17 5.500 20 3.500 24 3.500s7 2 7 6" fill="none" stroke="#8f9ac0" stroke-width="2"/><path d="M12 10h24l3 7H9z" fill="url(#a)"/><path d="M12.500 17h23l-2 20h-19z" fill="url(#b)"/><path d="M24 22c4 4 5 6.500 5 9a5 5 0 0 1-10 0c0-2.500 1.500-3.500 2.500-5.500.8 1 1.200 1.500 1.700 2.500.8-2 1-4 .8-6z" fill="#ff5a2a" stroke="none"/><path d="M18 17l1 20M30 17l-1 20" stroke-width="1.800" opacity=".6"/><rect x="10.500" y="37" width="27" height="7" rx="2.500" fill="url(#a)"/>'),
    rIman: svg(deg('a', '#ff8d7a', '#c9242f') + deg('b', '#f4f7ff', '#a8b4d0'), '<path d="M6 8h11v16a7 7 0 0 0 14 0V8h11v16a18 18 0 0 1-36 0z" fill="url(#a)"/><path d="M6 8h11v8H6zM31 8h11v8H31z" fill="url(#b)"/>' + luz('M9.500 21v3.500a14 14 0 0 0 3 8', 2.6) + chispa(24, 9, 6, '#ffe45a', 'stroke-width="1.700"')),
    rMascara: svg(deg('a', '#e9fbff', '#6fb8e8') + deg('b', '#b48cff', '#5a34c0'), '<path d="M6 9c6 2 12 .5 18-3 6 3.500 12 5 18 3 1.500 14-3 28-18 36C9 37 4.500 23 6 9z" fill="url(#a)"/><path d="M12 20c4-2.500 7.500-1.500 9.500 2-3.500 2.500-7 2-9.500-2zM36 20c-4-2.500-7.500-1.500-9.500 2 3.500 2.500 7 2 9.500-2z" fill="#2a1a4a" stroke-width="1.600"/><path d="M24 6v11M17 33c4 3 10 3 14 0" fill="none" stroke-width="2.200"/><path d="M24 6l-3 5 3 6 3-6z" fill="url(#b)" stroke-width="1.700"/>' + luz('M10 14c.2 5 1.500 10 4 14', 2.4)),
    rSemilla: svg(deg('a', '#e8c088', '#8a5226') + deg('b', '#d0ff9a', '#37a03f', 1, 1), '<path d="M23 26c0-6 0-10 2-15" fill="none" stroke-width="6.500"/><path d="M23 26c0-6 0-10 2-15" fill="none" stroke="#5ab84a" stroke-width="2.800"/><path d="M24 14C16 15.500 8.500 12 7.500 4.500 16 3.500 23 6.500 24 14zM25 12c.5-6 7-10.500 16.500-9C41.500 10.500 34 16 25 12z" fill="url(#b)"/><path d="M24 23c9 0 14 6 14 12.500S32 45 24 45s-14-3-14-9.500S15 23 24 23z" fill="url(#a)"/><path d="M24 27c3 5 3 10 0 15" fill="none" stroke="#5a3214" stroke-width="2"/>' + luz('M15 34c.5-3 2-5 4.500-6', 2.4)),
  }); }

(() => {
  const hay = (k) => !!window.MOVIL && nivDesb(k), $q = (s) => document.querySelector(s), icoN = (k, c) => h('img', { class: c || 'n-ico', src: ICO_SVG[k] || k, alt: '' });
  const quitaHojas = () => document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove()), ocupado = () => !!(S.duelo || S.modoLiga || S.fase === 'elegir' || S.fase === 'nacer');
  E.esencia = E.esencia || 0;

  // ---------- premios: cada función da algo y devuelve cómo enseñarlo en la escena de los cofres (escenas.js) ----------
  const extra = (tipo, img, nombre, o) => Object.assign({ extra: 1, tipo, img, nombre, r: 3, n: 0, poder: 0, prio: 0, sub: '', lineas: [] }, o), DA = {
    oro: (n) => { n = Math.round(n); E.oro += n; return [extra('oro', ICO_SVG.moneda, `${fmt(n)} de oro`, { txt: n < 1e5 ? fmt(n) : n < 1e6 ? Math.round(n / 1e3) + 'k' : (n / 1e6).toFixed(n < 1e7 ? 1 : 0).replace('.', ',') + 'M' /* la cifra entera no cabe en su casilla */, col: '#d9a02a' })]; },
    runas: (n) => { const cola = S.cofres.slice(), L = {}; for (let i = 0; i < n; i++) { darRuna(); const q = S.cofres[S.cofres.length - 1].runa.join(':'); L[q] = (L[q] || 0) + 1; } S.cofres.length = 0; for (const o of cola) S.cofres.push(o); /* sin sus avisos: ya se ven en la escena (su push es propio y solo admite uno) */
      return Object.keys(L).map((k) => { const [el, hk] = k.split(':'), d = HABS[el].find((x) => x.k === hk); return extra('runa', icoRuna(el, hk), 'Runa: ' + d.nombre, { n: L[k] > 1 ? L[k] : 0, col: ELEMENTOS[el].color, sub: ELEMENTOS[el].nombre }); }); },
    mat: (k, n) => { if (!n) return []; E.materiales[k] = (E.materiales[k] || 0) + n; return [extra('mat', `iconos/materiales/${k}.png`, MATERIALES[k].nombre, { n: n > 1 ? n : 0, col: '#6a5ab0', sub: 'Para el Cubo' })]; },
    piedra: (el, n) => { E.piedras[el] = (E.piedras[el] || 0) + n; return [extra('piedra', `iconos/piedras/${el}.png`, `Piedra de ${ELEMENTOS[el].nombre}`, { n: n > 1 ? n : 0, col: ELEMENTOS[el].color, sub: 'Para evolucionar' })]; },
    incub: (n) => { E.incubadoras = (E.incubadoras || 0) + n; return [extra('incub', ICO_SVG.incubadora, 'Incubadora', { n: n > 1 ? n : 0, col: '#4a8fd0', sub: 'Para criar en el jardín' })]; },
    esencia: (n) => { E.esencia += n; return [extra('esencia', ICO_SVG.esencia, 'Esencia', { n: n > 1 ? n : 0, col: '#9a4ae0', sub: 'Para mejorar las reliquias' })]; },
    huevo: (ln, br) => { E.huevos.push(prepararHuevo({ linea: ln, t: tiempoHuevo(ln), brillan: br || 0 })); return [extra('huevo', `iconos/huevos/${LINEAS[ln].elem}.webp`, 'Un huevo', { prio: 1, col: ELEMENTOS[LINEAS[ln].elem].color, sub: 'Nace en el jardín' })]; },
  };
  // Abre el cofre de estrellas con lo que toque: primero la escena apunta a quién mejora cada objeto y después se guardan.
  function abrePremio(rc, op, objetos, extras) {
    const q = Object.assign({ arte: 10, col: '#9db8ff', r: 7 }, op), sitio = rc || (($q('#mZona') || document.body).getBoundingClientRect()), esc = TURBO === 1 && window.MOVIL && window.escenaCofres ? escenaCofres(q.r, sitio, [...objetos, ...extras], q) : null;
    objetos.forEach((o) => abrirObjeto(o)); sucio = true; if (panelAbierto) pintarPanel(); if (esc) esc();
  }
  /* Los n huecos en los que peor va tu equipo, cada uno con un objeto del grado pedido que su dueño ya puede llevar. */
  function piezasFlojas(n, nv, r) {
    const L = []; for (const id of E.equipo) for (const t in TIPOS_OBJ) L.push({ c: E.cr[id], t, p: (E.cr[id].eq[t] || {}).poder || 0 }); L.sort((a, b) => a.p - b.p);
    const saca = (q) => forzarRareza(Math.max(1, Math.min(nv, q.c.nivel)), r, q.t), out = []; for (const q of L) { if (out.length === n) break; let o = saca(q); for (let i = 0; i < 5 && !(gana(o, q.c) > 0); i++) o = saca(q); if (gana(o, q.c) > 0) out.push(o); } while (out.length < n && L.length) out.push(saca(L[out.length % L.length])); return out;
  }
  // El tipo de piedra que hace falta: el primero de tu equipo que aún puede evolucionar y no tiene ninguna.
  const tipoUtil = () => { const c = E.equipo.map((id) => E.cr[id]).find((x) => (x.etapa || 0) < LINEAS[x.linea].formas.length - 1 && !(E.piedras[elemDe(x)] > 0)); return elemDe(c || E.cr[elige(E.equipo)]); };

  // ---------- cofre del acto ----------
  // La primera vez que se completa un acto (en cada dificultad) llega un cofre de estrellas. Su contenido es fijo y va a más: objetos para lo que peor lleva tu equipo, runas, piedra, núcleos y, desde el acto 4, una reliquia y Esencia.
  E.actosC = E.actosC || {}; E.cofresE = E.cofresE || [];
  const gradoActo = (n) => (n < 10 ? [2, 2, 3, 3, 4, 4, 4, 5, 5, 6][Math.max(0, n)] : n < 15 ? 6 : n < 28 ? 7 : n < 36 ? 8 : 9), /* como lo que lleva entonces un equipo cuidado: ayuda sin dejar atrás los cofres normales */ actosDe = (d) => Math.min(ZONAS.length, Math.floor((d === (E.dif || 0) ? E.profMax : ((E.profD[d] || {}).profMax || 0)) / PLANTAS_POR_ZONA));
  const actoN = () => Math.max(0, 10 * (E.difMax || 0) + actosDe(E.difMax || 0)); // actos completados en total (de 0 a 40)
  const actoTxt = (g) => `${g > 9 ? DIFS[Math.floor(g / 10)].n + ' ' : ''}${(g % 10) + 1}-1`; // el comienzo del acto g contando todas las dificultades: 22 → «Infernal 3-1»
  function apuntaActo(d, a) { const k = d + ':' + a; if (E.actosC[k] || !window.MOVIL) return; E.actosC[k] = 1; E.cofresE.push(k); sucio = true; if (TURBO > 1) return abreActo(); if (!E.avCofreE) { E.avCofreE = 1; setTimeout(() => aviso('¡Un cofre de acto! Tócalo arriba para abrirlo', '#b9ccff'), 6000); } }
  function abreActo(rc) {
    const k = E.cofresE.shift(); if (!k) return; const [d, a] = k.split(':').map(Number), n = a + 10 * d, obj = piezasFlojas(3, 3 + Math.floor((a * PLANTAS_POR_ZONA + PLANTAS_POR_ZONA - 1) / 4) + 50 * d, gradoActo(n)); if (typeof contar === 'function') contar('cofres');
    abrePremio(rc, { tit: `Cofre del acto ${a + 1}` }, obj, [...daReliquia(n), ...DA.runas(4 + (n >> 1)), ...DA.piedra(tipoUtil(), n > 9 ? 2 : 1), ...DA.mat('nucleo', 1 + Math.floor(n / 6)), ...(n > 2 ? DA.esencia(10 + 2 * n) : [])]);
  }
  window.abreActo = abreActo;
  { const f = premioFase; premioFase = function (d) { const r = f(d); if ((d + 1) % PLANTAS_POR_ZONA === 0 && d <= FIN_DIF) apuntaActo(E.dif || 0, Math.floor(d / PLANTAS_POR_ZONA)); return r; }; }
  { const ya = setInterval(() => { if (!window.MOVIL || !E.equipo.length) return; clearInterval(ya); for (let d = 0; d <= (E.difMax || 0); d++) for (let a = 0; a < actosDe(d); a++) apuntaActo(d, a); }, 400); } // partidas de antes: les esperan los cofres de los actos ya completados

  // ---------- logros ----------
  E.logros = E.logros || {};
  const LOGROS = [
    { k: 'actos', ico: 'bandera', t: (n) => `Completa ${n} ${n === 1 ? 'acto' : 'actos'}`, v: () => actoN(), m: [2, 4, 6, 8, 10, 15, 20, 30, 40] },
    { k: 'nivel', ico: 'jVel', t: (n) => `Sube un Kizuna al nivel ${n}`, v: () => Math.max(1, ...Object.values(E.cr).map((c) => c.nivel)), m: [10, 18, 26, 35, 50, 75, 100, 150, 200] },
    { k: 'kills', ico: 'aventura', t: (n) => `Derrota ${fmt(n)} enemigos`, v: () => E.cuenta.kills || 0, m: [500, 2000, 6000, 15000, 40000, 90000, 180000, 350000] },
    { k: 'jefes', ico: 'calavera', t: (n) => `Derrota ${fmt(n)} jefes`, v: () => E.cuenta.jefes || 0, m: [20, 75, 200, 500, 1200, 2500, 5000, 10000] },
    { k: 'dex', ico: 'dex', t: (n) => `Consigue ${n} formas de la Kizunadex`, v: () => Object.values(E.dex).filter((x) => x === 2).length, m: [5, 10, 18, 25, 40, 55, 75, 100] },
    { k: 'evos', ico: 'evolucion', t: (n) => (n === 1 ? 'Evoluciona a un Kizuna' : `Evoluciona Kizuna ${n} veces`), v: () => E.cuenta.evos || 0, m: [1, 4, 8, 15, 25, 40, 60] },
    { k: 'runas', ico: 'hab', t: (n) => `Gasta ${fmt(n)} runas en habilidades`, v: () => E.cuenta.runas || 0, m: [20, 100, 300, 700, 1500, 3000, 6000] },
    { k: 'cofres', ico: 'cofre', t: (n) => `Abre ${fmt(n)} cofres`, v: () => E.cuenta.cofres || 0, m: [30, 150, 500, 1500, 4000, 9000, 20000] },
    { k: 'estrellas', ico: 'mejoras', t: (n) => `Pon ${n} puntos en Constelaciones`, v: () => Object.values(E.arbol || {}).reduce((a, b) => a + b, 0), m: [15, 40, 80, 140, 220, 320, 450] },
    { k: 'crias', ico: 'huevo', t: (n) => (n === 1 ? 'Cría un huevo' : `Cría ${n} huevos`), v: () => E.cuenta.crias || 0, m: [1, 5, 15, 35, 70, 120] },
    { k: 'duelos', ico: 'trofeo', t: (n) => (n === 1 ? 'Gana un combate de Liga' : `Gana ${n} combates de Liga`), v: () => E.cuenta.duelos || 0, m: [1, 10, 30, 75, 150, 300], si: () => nivDesb('aldea') },
    { k: 'expe', ico: 'nExpe', t: (n) => (n === 1 ? 'Completa una expedición' : `Completa ${n} expediciones`), v: () => E.cuenta.expe || 0, m: [1, 8, 25, 60, 120, 250], si: () => hay('expe') },
    { k: 'grieta', ico: 'nGrieta', t: (n) => `Supera el nivel ${n} de la Grieta`, v: () => E.grieta.rec, m: [10, 20, 30, 40, 55, 70, 85, 100], si: () => hay('grieta') },
    { k: 'brillo', ico: 'brillo', t: (n) => (n === 1 ? 'Consigue un Kizuna brillante' : `Consigue ${n} especies brillantes`), v: () => Object.keys(E.brillos || {}).length, m: [1, 3, 6, 10, 15, 25], si: () => Object.keys(E.brillos || {}).length > 0 },
  ];
  const nivL = (L) => E.logros[L.k] || 0, listoL = (L) => nivL(L) < L.m.length && L.v() >= L.m[nivL(L)], hayL = (L) => !L.si || L.si(), porCobrar = () => (hay('logros') ? LOGROS.filter((L) => hayL(L) && listoL(L)).length : 0);
  const premioL = (i) => ({ oro: Math.round(oroFaseRef() * (0.25 + 0.1 * i)), runas: 1 + (i >> 1), esencia: hay('grieta') ? 3 + i : 0 });
  function cobraLogro(L, callado) { if (!listoL(L)) return 0; const p = premioL(nivL(L)); E.logros[L.k] = nivL(L) + 1; E.oro += p.oro; DA.runas(p.runas); E.esencia += p.esencia; sucio = true; if (!callado) { if (TURBO === 1) sfx('registro'); aviso(`Logro: +${fmt(p.oro)} de oro y ${p.runas} ${p.runas > 1 ? 'runas' : 'runa'}`, '#ffd36b'); } return 1; }
  function cobraTodos() { let n = 0; for (const L of LOGROS) if (hayL(L)) while (cobraLogro(L, true)) n++; if (n && TURBO === 1) { sfx('registro'); aviso(`${n} ${n === 1 ? 'logro cobrado' : 'logros cobrados'}`, '#ffd36b'); } return n; }
  let misTab = 'mis';
  function filaLogro(L) {
    const i = nivL(L), fin = i >= L.m.length, v = L.v(), meta = L.m[Math.min(i, L.m.length - 1)], ya = listoL(L), p = premioL(i);
    return h('div', { class: 'linea mision logro' + (ya ? ' lista' : '') + (fin ? ' hecho' : '') }, icoN(L.ico, 'mi-ico'),
      h('div', null, h('b', null, L.t(meta)), h('div', { class: 'mi-barra' }, medidor(fin ? 1 : v / meta, ya || fin ? '#6fe08a' : '#ffd36b'), h('span', null, fin ? 'Completado' : `${fmt(Math.min(v, meta))} / ${fmt(meta)}`)),
        fin ? null : h('div', { class: 'mi-premio' }, h('span', { class: 'mi-p' }, icoN('moneda', ''), fmt(p.oro)), h('span', { class: 'mi-p' }, icoN('hab', ''), p.runas + (p.runas > 1 ? ' runas' : ' runa')), p.esencia ? h('span', { class: 'mi-p' }, icoN('esencia', ''), String(p.esencia)) : null)),
      ya ? h('button', { class: 'activo', onclick: () => { cobraLogro(L); pintarPanel(); } }, 'Cobrar') : h('span', { class: 'lo-niv', title: 'Nivel del logro' }, h('b', null, i), h('small', null, 'de ' + L.m.length)));
  }
  { const f = pMisiones; pMisiones = function () {
    if (!hay('logros')) return f(); const n = porCobrar(), tab = (k, t, p) => h('button', { class: misTab === k ? 'activo' : '', onclick: () => { misTab = k; pintarPanel(); } }, t, p && misTab !== k ? h('i', { class: 'aviso-pest' }, String(p)) : null);
    const cab = h('div', { class: 'subtabs' }, tab('mis', 'Misiones', [...E.mis.diarias, ...E.mis.semanales].filter((m) => !m.hecha && progreso(m) >= m.meta).length), tab('logros', 'Logros', n)); if (misTab === 'mis') return [cab, ...f()];
    const Q = LOGROS.filter(hayL), tot = Q.reduce((a, L) => a + L.m.length, 0), van = Q.reduce((a, L) => a + nivL(L), 0), peso = (L) => (listoL(L) ? 2 : nivL(L) >= L.m.length ? -1 : L.v() / L.m[nivL(L)]);
    return [cab, h('div', { class: 'mi-cab' }, h('b', null, 'Logros'), h('small', null, `${van} de ${tot}`)), n > 1 ? h('button', { class: 'activo n-todo', onclick: () => { cobraTodos(); pintarPanel(); } }, `Cobrar todos`) : null, ...[...Q].sort((a, b) => peso(b) - peso(a)).map(filaLogro)].filter(Boolean);
  }; }

  // ---------- equipos guardados ----------
  E.equiposG = E.equiposG || [null, null, null];
  const caraN = (c, cl) => { const r = retrato(formaDe(c)); return h('span', { class: 'n-cara ' + (cl || ''), style: `--ct:${ELEMENTOS[elemDe(c)].color}` }, r, h('i', null, c.nivel), c.brilla ? icoN('brillo', 'n-brilla') : null); };
  const guardaEquipo = (i) => { E.equiposG[i] = { ids: [...E.equipo], eq: Object.fromEntries(E.equipo.map((id) => [id, Object.fromEntries(Object.keys(E.cr[id].eq).filter((t) => E.cr[id].eq[t]).map((t) => [t, E.cr[id].eq[t].id]))])), uni: Object.fromEntries(Object.entries(E.uni || {}).filter((q) => E.equipo.includes(q[1]))) }; sucio = true; }; /* uni: los únicos que lleva cada uno (unicos.js) */
  function buscaPieza(oid) { for (const id in E.cr) for (const t in E.cr[id].eq) { const x = E.cr[id].eq[t]; if (x && x.id === oid) return { c: E.cr[id], t }; } for (const L of [E.inv, E.arcon]) { const i = L.findIndex((x) => x.id === oid); if (i >= 0) return { L, i }; } return null; }
  /* Pone un objeto a un Kizuna esté donde esté; lo que llevaba ocupa el sitio que deja (nada se vende ni se pierde). */
  function ponPieza(c, t, oid) {
    const b = buscaPieza(oid); if (!b || b.c === c) return; const it = b.c ? b.c.eq[b.t] : b.L[b.i], viejo = c.eq[t]; if (it.tipo !== t || (it.nivel || 1) > c.nivel) return; c.eq[t] = it;
    if (b.c) { if (viejo && (viejo.nivel || 1) <= b.c.nivel) b.c.eq[b.t] = viejo; else { b.c.eq[b.t] = null; if (viejo) E.inv.push(viejo); } } else if (viejo) b.L[b.i] = viejo; else b.L.splice(b.i, 1);
  }
  function usaEquipo(i) {
    const q = E.equiposG[i]; if (!q) return false; if (ocupado()) { aviso('Termina antes el combate', '#ff8a7a'); return false; }
    const van = q.ids.filter((id) => E.cr[id] && (E.equipo.includes(id) || E.caja.includes(id))).slice(0, huecosEquipo()); if (!van.length) { aviso('Ninguno de ese equipo está en el jardín', '#ff8a7a'); return false; }
    const ids = [...van, ...E.equipo.filter((id) => !van.includes(id))].slice(0, Math.max(van.length, E.equipo.length)), sale = E.equipo.filter((id) => !ids.includes(id)), entra = ids.filter((id) => !E.equipo.includes(id)); // si falta alguno, su sitio lo ocupa uno de los que ya luchaban
    sale.forEach((id) => saleDelEquipo(E.cr[id])); E.caja = [...E.caja.filter((id) => !entra.includes(id)), ...sale]; E.equipo = ids; verStats++; entra.forEach((id) => entraEnEquipo(E.cr[id]));
    for (const id of van) for (const t in q.eq[id] || {}) ponPieza(E.cr[id], t, q.eq[id][t]); verStats++; for (const id in E.cr) { const c = E.cr[id]; c.vida = Math.min(c.vida, st(c).vida); } if (window.UNI) UNI.repone(q.uni); selId = E.equipo[0]; sucio = true; return true;
  }
  /* Hoja que sube desde abajo, como la de los objetos. `pinta` devuelve su contenido y se vuelve a llamar tras cada cambio. */
  function hoja(clase, pinta) { quitaHojas(); const cerrar = () => { caja.remove(); fondo.remove(); }, fondo = h('div', { class: 'fo-fondo', onclick: () => cerrar() }), caja = h('div', { class: 'ficha-obj n-hoja ' + clase }), otra = () => { const y = caja.querySelector('.n-lista'), s = y ? y.scrollTop : 0; caja.replaceChildren(...pinta(otra, cerrar).flat(3).filter(Boolean)); const z = caja.querySelector('.n-lista'); if (z) z.scrollTop = s; }; otra(); document.body.append(fondo, caja); return cerrar; }
  const cabHoja = (ico, tit, sub) => h('div', { class: 'fo-cab' }, h('div', { class: 'n-gran' }, icoN(ico, '')), h('div', null, h('b', null, tit), h('small', null, sub)));
  function verEquipos() { let pisa = { i: -1, t: 0 }; /* guardar encima de otro equipo pide un segundo toque */ hoja('de-equipos', (otra, cerrar) => [cabHoja('nEquipos', 'Tus equipos', 'Guardan a cada Kizuna con lo que lleva puesto'),
    ...E.equiposG.map((q, i) => { const van = q ? q.ids.filter((id) => E.cr[id]) : [], uso = van.length && van.length === E.equipo.length && van.every((id) => E.equipo.includes(id)), hace = () => (pisa.i === i ? Date.now() - pisa.t : 9999);
      const guarda = () => { if (van.length && !uso) { const t = hace(); if (t < 500) return; if (t > 4000) { pisa = { i, t: Date.now() }; setTimeout(otra, 4100); return otra(); } } pisa = { i: -1, t: 0 }; guardaEquipo(i); aviso('Equipo guardado', '#8fffb0'); otra(); }; // antes decía «Cambiar»: parecía que te lo ponía y lo que hacía era pisarlo
      return h('div', { class: 'n-equipo' + (uso ? ' uso' : '') }, h('div', { class: 'n-caras' }, van.length ? van.map((id) => caraN(E.cr[id], deExpe(id) ? 'lejos' : '')) : h('small', null, 'Hueco vacío')), h('div', { class: 'n-bots' }, h('button', { 'data-a': 'guardar', onclick: guarda }, hace() < 4000 ? '¿Seguro?' : 'Guardar'), van.length ? h('button', { class: 'principal', 'data-a': 'usar', onclick: () => { if (usaEquipo(i)) { cerrar(); const f = van.filter(deExpe).map((id) => nombreDe(E.cr[id])); aviso(f.length ? `Equipo cambiado sin ${f.join(' ni ')}: ${f.length > 1 ? 'están' : 'está'} de expedición` : 'Equipo cambiado', f.length ? '#ffd36b' : '#8fffb0'); if (panelAbierto) pintarPanel(); } } }, 'Usar') : null)); }),
    h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar'))]); }

  // ---------- expediciones ----------
  // Los del jardín salen a buscar cosas mientras tú sigues; también con el juego cerrado. Una a la vez desde la fase 3-1, dos desde la 6-1 y tres desde la 8-1.
  E.expe = E.expe || [null, null, null];
  const FASES_EXPE = [NOVEDADES.expe.f, 101, 141], huecosExpe = () => FASES_EXPE.filter((f) => faseHist() >= f).length || (hay('expe') ? 1 : 0);
  const DESTINOS = [
    { n: 'Bosque cercano', h: 1, r: 2, oro: 0.8, runas: 1, polvo: 4, escama: 1, nucleo: 0, piedra: 0.1, incub: 0, huevo: 0, esencia: 1, col: '#6fcf7a', pre: 'Runas y polvo' },
    { n: 'Ruinas antiguas', h: 4, r: 4, oro: 2.5, runas: 3, polvo: 6, escama: 3, nucleo: 1, piedra: 0.4, incub: 0.15, huevo: 0.04, esencia: 3, col: '#ffb84a', pre: 'Runas y quizá una piedra' },
    { n: 'Isla perdida', h: 8, r: 6, oro: 4.5, runas: 5, polvo: 10, escama: 5, nucleo: 2, piedra: 0.75, incub: 0.4, huevo: 0.12, esencia: 6, col: '#7fb8ff', pre: 'Muchas runas y quizá un huevo' },
    { n: 'Cima celeste', h: 12, r: 7, oro: 6, runas: 7, polvo: 12, escama: 5, nucleo: 3, piedra: 0.9, incub: 0.5, huevo: 0.4, esencia: 9, col: '#ff9ad0', pre: 'Quizá un huevo brillante', brillo: 1, desde: 12 }, // desde el acto 3 de Difícil
  ];
  const tiposVivos = () => { const s = new Set(); for (let d = 0; d <= (E.difMax || 0); d++) for (const id of especiesDif(d)) s.add(LINEAS[id].elem); return [...s]; }, tipoExpe = (d) => { const L = tiposVivos(); return L[Math.floor(rngSem(hashTxt('expe' + hoyM() + d))() * L.length)]; };
  const faltaExpe = (q) => { const t = ahoraCria(), max = DESTINOS[q.d].h * 3600000; if (q.fin - t > max) q.fin = t + max; /* si el reloj del móvil va hacia atrás, como mucho lo que tarda el viaje: antes podía pedir un año */ return Math.max(0, (q.fin - t) / 1000); }, deExpe = (id) => E.expe.some((q) => q && q.ids.includes(id)), vueltas = () => E.expe.filter((q) => q && !faltaExpe(q)).length, fueraN = () => E.expe.reduce((a, q) => a + (q ? q.ids.length : 0), 0);
  const libresExpe = () => E.caja.filter((id) => E.cr[id] && !(A.mia && A.mia.c === id)), fuerzaExpe = (ids, el) => [0, 0.5, 0.75, 1][Math.min(3, ids.length)] * (ids.some((id) => elemDe(E.cr[id]) === el) ? 1.5 : 1);
  function enviaExpe(d, ids) { const i = E.expe.findIndex((q, k) => !q && k < huecosExpe()); ids = ids.filter((id) => libresExpe().includes(id)).slice(0, 3); if (i < 0 || !ids.length) return false; const D = DESTINOS[d], el = tipoExpe(d); E.expe[i] = { d, ids, el, x: fuerzaExpe(ids, el), ini: ahoraCria(), fin: ahoraCria() + D.h * 3600000 }; E.caja = E.caja.filter((id) => !ids.includes(id)); verStats++; sucio = true; return true; }
  const vuelvenExpe = (i) => { const q = E.expe[i]; E.expe[i] = null; const L = q.ids.filter((id) => E.cr[id]); E.caja.push(...L); verStats++; sucio = true; return L; };
  function recogeExpe(i, rc) {
    const q = E.expe[i]; if (!q || faltaExpe(q)) return; const D = DESTINOS[q.d], m = q.x, L = vuelvenExpe(i), al = (p) => Math.random() < p * m, x = []; E.cuenta.expe = (E.cuenta.expe || 0) + 1;
    const exp = Math.round((D.h * 3600 / 9) * 0.4 * 8 * nivelProf(E.prof) * 0.6); for (const id of L) { darExp(E.cr[id], exp); darAfinidad(E.cr[id], [2, 5, 8, 10][q.d]); }
    if (al(D.huevo)) { const Z = new Set(), no = (id) => E.dex[id + ':0'] !== 2 && !INICIALES.includes(id); for (let a = 0; a <= Math.min(9, Math.floor(E.profMax / PLANTAS_POR_ZONA)); a++) for (const id of ZONAS[a].salvajes) Z.add(id); const nuevas = [...Z].filter(no); x.push(...DA.huevo(elige(nuevas.length ? nuevas : [...Z]), D.brillo)); }
    x.push(...DA.oro(oroFaseRef() * D.oro * m), ...DA.runas(Math.max(1, Math.round(D.runas * m)))); if (al(D.piedra)) x.push(...DA.piedra(tipoUtil(), 1)); if (al(D.incub)) x.push(...DA.incub(1));
    x.push(...DA.mat('polvo', Math.round(D.polvo * m)), ...DA.mat('escama', Math.round(D.escama * m)), ...DA.mat('nucleo', Math.round(D.nucleo * m))); if (hay('grieta')) x.push(...DA.esencia(Math.max(1, Math.round(D.esencia * m))));
    abrePremio(rc, { r: D.r, col: D.col, tit: D.n }, [], x);
  }
  function eligeExpe(d) { // hoja para escoger quién va: ya vienen puestos los mejores para ese destino
    const D = DESTINOS[d], el = tipoExpe(d), todos = libresExpe().map((id) => E.cr[id]).sort((a, b) => (elemDe(b) === el) - (elemDe(a) === el) || a.nivel - b.nivel); if (!todos.length) return aviso('No tienes Kizuna guardados en el jardín', '#ffd36b'); let sel = [todos[0].id, ...todos.slice(1).sort((a, b) => a.nivel - b.nivel).map((c) => c.id)].slice(0, 3);
    hoja('de-expe', (otra, cerrar) => [cabHoja('nExpe', D.n, `Tarda ${D.h} h · ${['elige hasta tres', 'con uno, medio premio', 'con dos, tres cuartos del premio', 'con tres, el premio entero'][sel.length]}` /* fuerzaExpe */), h('p', { class: 'fo-linea n-busca' + (sel.some((id) => elemDe(E.cr[id]) === el) ? ' ok' : '') }, icoN(icoTipo(el), ''), `Con uno de ${ELEMENTOS[el].nombre}, un 50 % más`),
      h('div', { class: 'n-lista' }, todos.map((c) => h('button', { class: 'n-quien' + (sel.includes(c.id) ? ' on' : ''), onclick: () => { sel = sel.includes(c.id) ? sel.filter((x) => x !== c.id) : [...sel, c.id].slice(-3); otra(); } }, caraN(c, 'gr'), h('b', null, nombreDe(c))))),
      h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cancelar'), h('button', { class: 'principal', 'data-a': 'enviar', disabled: !sel.length, onclick: () => { if (enviaExpe(d, sel)) { cerrar(); if (TURBO === 1) sfx('nivel'); aviso(`Salen hacia: ${D.n}`, '#8fffb0'); pintarPanel(); } } }, 'Enviar'))]);
  }
  let almTab = 'alm', deja = { i: -1, t: 0 }; // la expedición a la que se le ha pedido volver y cuándo
  function pExpe() {
    const n = huecosExpe(), van = E.expe.filter(Boolean).length, sig = FASES_EXPE[n], r = [];
    E.expe.forEach((q, i) => { if (!q) return; const D = DESTINOS[q.d], ya = !faltaExpe(q), falta = h('b', { class: 'n-falta' }), barra = h('i'), pon = () => { const s = faltaExpe(q); if (!s && !ya) { sucio = true; return; } const t = ya ? '¡Han vuelto!' : textoTiempo(s); if (falta.textContent !== t) falta.textContent = t; barra.style.width = Math.min(100, 100 * (1 - s / (D.h * 3600))) + '%'; }; pon(); if (!ya) vivos.push(pon);
      r.push(h('div', { class: 'maz n-expe' + (ya ? ' ya' : ''), style: `--ct:${D.col}` }, icoN('nExpe', 'maz-ico'), h('b', null, D.n), h('div', { class: 'n-caras' }, q.ids.filter((id) => E.cr[id]).map((id) => caraN(E.cr[id]))), h('div', { class: 'n-reloj' }, barra, falta),
        ya ? h('button', { class: 'activo', 'data-a': 'recoger', onclick: (e) => recogeExpe(i, e.currentTarget.getBoundingClientRect()) }, 'Recoger') : h('button', { class: 'n-volver', onclick: () => { const t = deja.i === i ? Date.now() - deja.t : 9999; if (t < 500) return; /* un doble toque sin querer perdía el premio */ if (t < 4000) { deja = { i: -1, t: 0 }; vuelvenExpe(i); aviso('Han vuelto sin premio', '#c8c0d8'); } else { deja = { i, t: Date.now() }; setTimeout(() => { if (panelAbierto && pest === 'almacen') sucio = true; }, 4100); } pintarPanel(); } }, deja.i === i && Date.now() - deja.t < 4000 ? '¿Seguro? Sin premio' : 'Que vuelvan ya'))); });
    if (van < n) r.push(h('div', { class: 'mi-cab' }, h('b', null, van ? 'Otra más' : 'Elige destino'), h('small', null, `${libresExpe().length} en el jardín`)), ...DESTINOS.map((D, d) => { if (D.desde && actoN() < D.desde) return null; const el = tipoExpe(d); return h('button', { class: 'n-destino', style: `--ct:${D.col}`, onclick: () => eligeExpe(d) }, h('span', { class: 'n-horas' }, h('b', null, D.h), 'h'), h('span', { class: 'n-que' }, h('b', null, D.n), h('small', null, D.pre)), h('span', { class: 'n-tipo' }, h('small', null, 'Busca'), icoN(icoTipo(el), ''))); }).filter(Boolean));
    if (sig) r.push(h('p', { class: 'tenue mini n-sig' }, `Podrás enviar ${n === 1 ? 'dos' : 'tres'} a la vez al llegar a la ${faseTxt(sig)}.`)); return r;
  }
  { const f = pAlmacen; pAlmacen = function () { if (!hay('expe') || almVer) return f(); const v = vueltas(), tab = (k, t, p) => h('button', { class: almTab === k ? 'activo' : '', onclick: () => { almTab = k; pintarPanel(); } }, t, p && almTab !== k ? h('i', { class: 'aviso-pest' }, String(p)) : null); return [h('div', { class: 'subtabs' }, tab('alm', 'Almacén'), tab('expe', 'Expediciones', v)), ...(almTab === 'expe' ? pExpe() : f())]; }; }
  { let av = -1; setInterval(() => { const n = hay('expe') ? vueltas() : 0; for (const b of [$('bJardinM'), $q('#zonasEsc button[data-z="almacen"]')]) if (b) b.classList.toggle('n-punto', n > 0); if (av >= 0 && n > av && TURBO === 1) aviso('¡Ha vuelto una expedición! Está en el jardín', '#8fffb0'); av = n; }, 1000); }

  // ---------- la Grieta ----------
  // 90 segundos contra el reloj: cada oleada sube un nivel. Se empieza ocho niveles por debajo de tu récord, los enemigos son del tipo de la semana y se entra dos veces al día.
  E.grieta = E.grieta || { rec: 0, dia: '', usos: 0 }; if (E.grieta.enUso) { E.grieta.enUso = 0; E.grieta.usos = Math.max(0, E.grieta.usos - 1); } // el juego se cerró a mitad: no gasta la entrada
  const TIEMPO_G = 90, maxG = () => (actoN() >= 28 ? 3 : 2) /* una entrada más desde el acto 9 de Infernal */, usosG = () => { if (E.grieta.dia !== hoyMaz()) { E.grieta.dia = hoyMaz(); E.grieta.usos = 0; } return maxG() - E.grieta.usos; };
  // Fuerza media de un salvaje a lo largo de las cuatro dificultades (medida): vida, daño por segundo, defensa y nivel. De ella sale la de cada nivel de la Grieta, que no tiene final.
  const TABLA_G = [[189, 20, 5, 6], [1174, 73, 8, 11], [5281, 201, 10, 16], [12840, 383, 13, 21], [24386, 617, 15, 26], [70503, 1398, 21, 33], [174574, 2707, 25, 41], [516714, 5901, 30, 50], [1361405, 14177, 57, 88], [3643231, 27988, 64, 100], [10082159, 43976, 111, 150], [26094118, 69758, 175, 200]];
  const VIDA_G = 2600, SUBE_G = 1.12; function fuerzaG(n) { const v = VIDA_G * Math.pow(SUBE_G, n - 1), M = TABLA_G; let i = 0; while (i < M.length - 2 && M[i + 1][0] < v) i++; const a = M[i], b = M[i + 1], u = Math.log(v / a[0]) / Math.log(b[0] / a[0]), q = (k) => a[k] * Math.pow(b[k] / a[k], u); return { vida: v, dps: q(1), def: q(2), nivel: Math.max(1, Math.round(q(3))) }; }
  function rivalG(ln, n, parte, jefe) { const F = fuerzaG(n), L = LINEAS[ln], cad = L.base.cad / RITMO, k = jefe ? 2.4 : 1, c = { linea: ln, nivel: F.nivel, salvaje: true, jefe: !!jefe, forzarEtapa: Math.min(L.formas.length - 1, F.nivel >= 30 || jefe ? 2 : F.nivel >= 10 ? 1 : 0), hab: {}, eq: {}, fijas: { vida: Math.round(F.vida * parte * k), atq: F.dps * parte * cad * (jefe ? 1.3 : 1), def: F.def, cad, crit: 5, regen: 0, oro: 0, exp: 0 } }; if (!jefe) c.parte = parte; c.vida = c.fijas.vida; return c; }
  function olaG() { const G = S.grieta, jefe = G.n % 5 === 0, m = jefe ? 1 : 1 + (G.n % 3), L = Array.from({ length: m }, (_, j) => rivalG(G.sp[(G.n + j) % G.sp.length], G.n, 1.5 / m, jefe)); for (const c of L) { const k = c.linea + ':' + etapaDe(c); if (!E.dex[k]) E.dex[k] = 1; } /* lo que se ve aquí también cuenta como visto en la Kizunadex */ limpiarEstados(); S.nComb = (S.nComb || 0) + 1; S.proy = []; S.atasco = null;
    S.enemigos = L.map((c, j) => ({ c, n: 90 + j, x: AN / 2 + 300, yaw: 0, flash: 0, anim: null, tAnim: 0, tAtq: 0.4 + j * 0.25, tH1: 5, tH2: 9, ko: 0, entra: 1, cds: {} })); S.fase = 'combate'; S.t = 0; if (typeof precargaCombate === 'function') precargaCombate(); }
  function entraG() {
    if (ocupado() || S.grieta || !hay('grieta')) return; if (usosG() <= 0) return aviso(`Hoy ya has entrado ${maxG()} veces: mañana, más`, '#ffd36b'); const g = E.grieta, sp = [...invitadas(eventoTipo())].sort(() => Math.random() - 0.5).slice(0, 3);
    g.usos++; g.enUso = 1; S.grieta = { n: Math.max(1, g.rec - 8), t: TIEMPO_G, sp }; S.grieta.ini = S.grieta.n; S.duelo = { maz: 'grieta', nombre: 'La Grieta', nivelMaz: S.grieta.n, elo: 0, equipo: [] }; S.dueloCamino = false; S.prop = S.paso = null; S.verJardin = false;
    E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; }); abrirPanel(false); S.fundido = 1; if (TURBO === 1) sfx('registro'); olaG();
  }
  function acabaG() { premiaG(); sigueFase(); return true; }
  function premiaG() { // reparte lo ganado y cierra la Grieta
    const G = S.grieta, g = E.grieta, rec0 = g.rec, hecho = G.n - 1, sup = G.n - G.ini, nuevo = sup > 0 && hecho > rec0; S.duelo = null; S.grieta = null; g.enUso = 0; if (nuevo) g.rec = hecho; E.cuenta.grieta = (E.cuenta.grieta || 0) + 1; limpiarEstados(); E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; });
    const x = [...DA.esencia((sup ? 6 + Math.round(hecho * 0.8) : 3) + (nuevo ? 2 * (hecho - rec0) : 0)), ...DA.runas(sup ? 2 + Math.floor(hecho / 10) : 1)]; x[0].prio = 1; const obj = nuevo && Math.floor(hecho / 5) > Math.floor(rec0 / 5) ? piezasFlojas(1, nivelProf(E.prof) + 4, gradoActo(Math.max(0, actoN() - 1))) : []; /* cada cinco niveles de récord, además, un objeto */
    const da = () => abrePremio(null, { r: nuevo ? 7 : 4, col: '#b98cff', tit: nuevo ? `¡Récord! Nivel ${hecho}` : sup ? `Nivel ${hecho} de la Grieta` : 'La Grieta' }, obj, x); if (TURBO > 1) da(); else setTimeout(da, 700);
  }
  { const f = finDuelo; finDuelo = function (gano) { const j = S.duelo; if (!j || j.maz !== 'grieta' || !S.grieta) return f(gano); if (!gano || S.grieta.t <= 0) return acabaG(); const G = S.grieta; G.n++; j.nivelMaz = G.n; for (const id of E.equipo) { const c = E.cr[id], v = st(c).vida; c.vida = c.vida <= 0 ? v * 0.25 : Math.min(v, c.vida + v * 0.12); } S.proy = []; S.fase = 'grieta'; S.t = 0; if (TURBO === 1) { flotar(AN / 2, SUELO - 74, 'Nivel ' + G.n, '#dcb4ff', 17); sfx('nivel'); } }; }
  { const f = combate; combate = function (dt) { if (S.grieta && (S.grieta.t -= dt) <= 0) return acabaG(); return f(dt); }; }
  { const f = actualizar; actualizar = function (dt) { f(dt); if (S.grieta && S.fase === 'grieta' && S.t > 0.35) olaG(); }; }
  { const f = nuevaPlanta; nuevaPlanta = function (p) { if (S.grieta) premiaG(); return f.apply(this, arguments); }; } // si vuelves al camino a mitad (repetir una fase, por ejemplo), también se cobra
  { let hud = null; setInterval(() => { const G = S.grieta, b = $('mBarra'); document.body.classList.toggle('en-grieta', !!G); if (!G || !b) { if (hud) { hud.remove(); hud = null; } return; } if (!hud) { hud = h('div', { class: 'g-reloj' }, h('i'), h('b')); b.insertBefore(hud, b.lastChild); } hud.firstChild.style.width = Math.max(0, 100 * G.t / TIEMPO_G) + '%'; hud.classList.toggle('poco', G.t < 15); const t = Math.max(0, Math.ceil(G.t)) + ' s'; if (hud.lastChild.textContent !== t) hud.lastChild.textContent = t; }, 100); }
  const buenosContra = (el) => Object.keys(ELEMENTOS).filter((k) => multElemento(k, el) > 1);
  function pGrieta() {
    const ev = eventoTipo(), u = usosG(), g = E.grieta, ini = Math.max(1, g.rec - 8), si = !ocupado() && u > 0, b = buenosContra(ev);
    return [h('div', { class: 'mazs' }, h('div', { class: 'maz n-grieta', style: '--ct:#a45cff' }, icoN('nGrieta', 'maz-ico'), h('b', { style: 'color:#d9b0ff' }, 'La Grieta'), h('small', { class: 'tenue' }, `${TIEMPO_G} segundos. Cada oleada sube un nivel.`),
      h('div', { class: 'g-datos' }, h('div', null, h('small', null, 'Tu récord'), h('b', null, g.rec ? 'Nivel ' + g.rec : '—')), h('div', null, h('small', null, 'Empiezas en'), h('b', null, 'Nivel ' + ini)), h('div', null, h('small', null, 'Hoy'), h('b', null, `${u} de ${maxG()}`))),
      h('div', { class: 'g-tipo' }, h('span', null, 'Esta semana', icoN(icoTipo(ev), '')), b.length ? h('span', null, 'Van bien', b.map((k) => icoN(icoTipo(k), ''))) : null),
      h('small', { class: 'maz-premio' }, 'Premio: ', h('b', null, 'Esencia y runas'), '. Si tu récord llega a 5, 10, 15…, un objeto.'), h('button', { class: si ? 'activo' : '', disabled: !si, 'data-a': 'grieta', onclick: () => entraG() }, u <= 0 ? 'Vuelve mañana' : ocupado() ? 'Termina antes el combate' : 'Entrar')))];
  }
  window.entraGrieta = entraG;

  // ---------- Mapa: pestaña de la Grieta y lo próximo que se abre ----------
  let verG = false; const EXTRAS_SIG = [[101, 'Segunda expedición', 'nExpe'], [121, 'Segunda reliquia', 'nReli'], [141, 'Tercera expedición', 'nExpe'], [161, 'Tercera reliquia', 'nReli'], [201, 'Mazmorras y Difícil', 'calavera']];
  /* Lo que se abre en las otras dificultades, por acto global (10 = Difícil 1-1). Sin esto, desde el final de Normal no había nada por delante y las reliquias tocaban techo a las 60 horas, con la Esencia sin uso. */
  const EXTRAS_D = [[12, 'Expedición de 12 h', 'nExpe'], [20, '25 Kizuna nuevos', 'dex'], [22, 'Cuarta reliquia', 'nReli'], [25, 'Reliquias al nivel 30', 'nReli'], [28, 'Otra entrada a la Grieta', 'nGrieta'], [30, '25 Kizuna nuevos', 'dex'], [33, 'Quinta reliquia', 'nReli'], [34, 'Reliquias al nivel 40', 'nReli']];
  const porAbrir = () => [...Object.keys(PEST).filter((k) => NIV_DESB[k] < 999).map((k) => [NIV_DESB[k], PEST[k], (ZONAS_J.find((q) => q[0] === k) || [])[1] || (ICO_SVG[k] ? k : 'mapa')]), [NIV_DESB.jardin, 'Jardín', 'jardin'], [NIV_DESB.arcon, 'Arcón', 'arcon'], ...Object.values(NOVEDADES).map((q) => [q.f, q.n, q.ico]), ...EXTRAS_SIG].filter((q) => q[0] > faseHist()).sort((a, b) => a[0] - b[0]);
  const abreEn = (a) => { const o = {}; if (!E.difMax && !E.dif) for (const q of porAbrir()) if (Math.floor((q[0] - 1) / 20) === a) o[(q[0] - 1) % 20] = q; return o; }; /* qué se abre en cada fase de un acto: el mapa lo dibuja en su sitio */
  function proximo() { if (E.difMax) { const q = EXTRAS_D.find((x) => x[0] > actoN() && (!x[3] || x[3]())); /* x[3]: si pide algo más que llegar (una Guarida, haber ganado la anterior) */ return q ? [q[0], q[1], q[2], actoTxt(q[0])] : null; } const q = porAbrir()[0]; return q ? [q[0], q[1], q[2], q[0] > 200 ? 'fin del acto 10' : faseTxt(q[0])] : null; }
  { const f = pMapa; pMapa = function () {
    if (!window.MOVIL) return f(); const abierta = hay('grieta'); if (!abierta) verG = false; const r = f(), tabs = r.find((x) => x && x.classList && x.classList.contains('subtabs')); if (!tabs) return r;
    if (abierta) { const b = h('button', { class: verG ? 'activo' : '', onclick: () => { verG = true; pintarPanel(); } }, 'Grieta', usosG() > 0 && !verG ? h('i', { class: 'aviso-pest' }, String(usosG())) : null); [...tabs.children].forEach((x) => { const g = x.onclick; x.onclick = () => { verG = false; g(); }; if (verG) x.classList.remove('activo'); }); tabs.children[0].after(b); if (verG) return [r[0], tabs, ...pGrieta()]; }
    const p = !verMaz && proximo(); if (!p) return r; const i = r.indexOf(tabs); r.splice(i + 1, 0, h('div', { class: 'n-prox' }, icoN(p[2], ''), h('span', null, 'Próximo: ', h('b', null, p[1])), h('b', { class: 'n-fase' }, p[3]))); return r;
  }; }
  { const f = premioFase; premioFase = function (d) { const r = f(d); if (window.MOVIL && TURBO === 1) { const L = E.dif ? ((d + 1) % PLANTAS_POR_ZONA === 0 ? EXTRAS_D.filter((x) => x[0] % 10 && x[0] === 10 * E.dif + (d + 1) / PLANTAS_POR_ZONA && (!x[3] || x[3]())) : []) : EXTRAS_SIG.filter((x) => x[0] === d + 2 && x[0] < 200).slice(0, 1); /* todo lo que abre ese acto, no solo lo primero */ if (L.length) setTimeout(() => aviso(`Nuevo: ${L.map((q) => q[1][0].toLowerCase() + q[1].slice(1)).join(' y ')}${E.dif ? '' : ' a la vez'}`, '#ffd36b'), 2600); } return r; }; }

  // ---------- reliquias ----------
  // Valen para todo el equipo y cada una tiene su pega. Llega una con cada cofre de acto (desde el 4) y se mejoran con Esencia. Una a la vez desde la fase 5-1, dos desde la 7-1, tres desde la 9-1, cuatro desde Infernal 3-1 y cinco desde Hardcore 3-1 (ACTOS_R). Suben hasta el nivel 20, 30 desde Infernal 6-1 y 40 desde Hardcore 6-1.
  const RELI = {
    colmillo: { n: 'Colmillo Salvaje', ico: 'rColmillo', col: '#ff8a5a', si: ['dano', 0.2, 'de daño'], no: ['vida', -0.12, 'de vida'] },
    roca: { n: 'Corazón de Roca', ico: 'rRoca', col: '#b9b2cc', si: ['vida', 0.3, 'de vida'], no: ['dano', -0.08, 'de daño'] },
    trebol: { n: 'Trébol de la Suerte', ico: 'rTrebol', col: '#7fe07a', si: ['cofre', 0.3, 'de cofres'], no: ['dano', -0.06, 'de daño'] },
    arena: { n: 'Reloj de Arena', ico: 'rArena', col: '#ffc86a', si: ['cd', 0.12, 'de espera entre habilidades', '−'], no: ['vida', -0.1, 'de vida'] },
    iman: { n: 'Imán de Runas', ico: 'rIman', col: '#ff6a6a', si: ['runa', 0.2, 'de runas'], no: ['oro', -0.15, 'de oro'] },
    cuerno: { n: 'Cuerno Cazajefes', ico: 'rCuerno', col: '#e0b070', si: ['jefe', 0.35, 'de daño a jefes'], no: ['resto', -0.1, 'de daño al resto'] },
    libro: { n: 'Libro del Sabio', ico: 'rLibro', col: '#6fa8ff', si: ['exp', 0.35, 'de experiencia'], no: ['oro', -0.2, 'de oro'] },
    moneda: { n: 'Moneda Maldita', ico: 'rMoneda', col: '#ffd34a', si: ['oro', 0.4, 'de oro'], no: ['exp', -0.15, 'de experiencia'] },
    abanico: { n: 'Abanico del Vendaval', ico: 'rAbanico', col: '#8fe0ff', si: ['grupo', 0.3, 'de daño a grupos'], no: ['jefe', -0.1, 'de daño a jefes'] },
    mascara: { n: 'Máscara de Cristal', ico: 'rMascara', col: '#b8d8ff', si: ['crit', 0.15, 'de probabilidad de crítico'], no: ['def', -0.2, 'de resistencia'] },
    semilla: { n: 'Semilla Vital', ico: 'rSemilla', col: '#a8e07a', si: ['regen', 0.012, 'de vida curada por segundo'], no: ['vel', -0.08, 'de velocidad'] },
    farol: { n: 'Farol de Viaje', ico: 'rFarol', col: '#ffb04a', si: ['fuera', 0.6, 'de lo que ganas sin jugar'], no: ['dano', -0.04, 'de daño'] },
  }, ORDEN_R = Object.keys(RELI), maxR = () => (actoN() >= 34 ? 40 : actoN() >= 25 ? 30 : 20) + ((E.abismo && E.abismo.reli) || 0), /* + lo ganado con un pacto (unicos.js) */ ACTOS_R = [(NOVEDADES.reli.f - 1) / PLANTAS_POR_ZONA, 6, 8, 22, 33], huecosR = () => (hay('reli') ? Math.max(1, ACTOS_R.filter((a) => actoN() >= a).length) : 0);
  E.reli = E.reli || { tengo: {}, pon: [] }; const nivR = (k) => E.reli.tengo[k] || 0, valorR = (k, n) => { n = Math.max(1, n == null ? nivR(k) : n); return RELI[k].si[1] * (1 + 0.05 * (Math.min(20, n) - 1) + 0.025 * Math.max(0, n - 20)); } /* +5 % por nivel hasta el 20 y +2,5 % después */, costeR = (n) => 8 * n;
  const pct = (v) => String(Math.round(v * 1000) / 10).replace('.', ','), /* con su decimal: si no, algunas mejoras parecían no subir nada */ textoSi = (k, n) => `${RELI[k].si[3] || '+'}${pct(valorR(k, n))} % ${RELI[k].si[2]}`, textoNo = (k) => `−${pct(-RELI[k].no[1])} % ${RELI[k].no[2]}`;
  function daReliquia(n) { const k = ORDEN_R[n - 3]; if (!k) return []; const era = nivR(k); if (!era) E.reli.tengo[k] = 1; else return []; cambiaR(); if (TURBO > 1 && E.reli.pon.length < huecosR()) ponR(k); return [extra('reli', ICO_SVG[RELI[k].ico], RELI[k].n, { prio: 3, r: 7, col: RELI[k].col, sub: 'Reliquia nueva' })]; }
  let _ex = null; const cambiaR = () => { _ex = null; verStats++; sucio = true; };
  /* Lo que suman las reliquias puestas (y los Kizuna brillantes) a cada cosa. Lo leen stats, impacto, turnoDe, muereEnemigo y premioAusencia (juego.js). */
  XT = function (q) { if (!_ex) { _ex = {}; if (window.MOVIL) { for (const k of E.reli.pon.slice(0, huecosR())) if (RELI[k] && nivR(k)) { _ex[RELI[k].si[0]] = (_ex[RELI[k].si[0]] || 0) + valorR(k); _ex[RELI[k].no[0]] = (_ex[RELI[k].no[0]] || 0) + RELI[k].no[1]; } const b = Object.keys(E.brillos || {}).length; _ex.oro = (_ex.oro || 0) + 0.01 * b; _ex.exp = (_ex.exp || 0) + 0.01 * b; } } return _ex[q] || 0; };
  setInterval(() => { const n = (window.MOVIL ? 1 : 0) + ':' + huecosR(); if (XT._n !== n) { XT._n = n; cambiaR(); } }, 700); // al abrirse otro hueco o pasar a vertical, se recalcula
  function ponR(k) { const P = E.reli.pon, i = P.indexOf(k); if (i >= 0) P.splice(i, 1); else { if (!huecosR()) return; while (P.length >= huecosR()) P.shift(); P.push(k); } cambiaR(); for (const id of E.equipo) { const c = E.cr[id]; c.vida = Math.min(c.vida, st(c).vida); } /* al quitar el Corazón de Roca sobraba vida */ }
  function subeR(k) { const n = nivR(k); if (!n || n >= maxR() || E.esencia < costeR(n)) return false; E.esencia -= costeR(n); E.reli.tengo[k] = n + 1; cambiaR(); return true; }
  let selR = null;
  function verReliquias() { selR = selR && nivR(selR) ? selR : E.reli.pon[0] || ORDEN_R.find(nivR) || null; hoja('de-reli', (otra, cerrar) => { const H = huecosR(), q = selR && RELI[selR], n = selR ? nivR(selR) : 0, puesta = E.reli.pon.includes(selR);
    return [window.UNI && UNI.pest('reli'), h('div', { class: 'r-cab' }, h('b', null, 'Reliquias'), h('span', null, icoN('esencia', ''), fmt(E.esencia))),
      h('div', { class: 'r-puestas' }, ACTOS_R.slice(0, Math.max(3, H + 1)).map((f, i) => { const k = i < H && E.reli.pon[i]; return h('button', { class: 'r-hueco' + (k ? '' : ' libre') + (i < H ? '' : ' cerrado'), style: k ? `--ct:${RELI[k].col}` : '', onclick: () => { if (k) { selR = k; otra(); } else if (i >= H) aviso(`Se abre al llegar a ${f > 9 ? '' : 'la '}${actoTxt(f)}`, '#ffd36b'); } }, k ? icoN(RELI[k].ico, '') : i < H ? '+' : [icoN('candado', ''), h('small', null, f > 9 ? ['', 'Dif. ', 'Inf. ', 'Hard. '][Math.floor(f / 10)] + ((f % 10) + 1) : actoTxt(f))]); })),
      q ? h('div', { class: 'r-ficha', style: `--ct:${q.col}` }, icoN(q.ico, ''), h('div', null, h('b', null, q.n), h('small', null, n < maxR() ? `Nivel ${n} de ${maxR()}` : n < 40 ? `Nivel ${n} · sigue en ${actoTxt(n < 30 ? 25 : 34)}` : 'Nivel máximo'), h('p', { class: 'si' }, textoSi(selR), n < maxR() ? h('i', null, ' → ' + pct(valorR(selR, n + 1)) + ' %') : null), h('p', { class: 'no' }, textoNo(selR)))) : h('p', { class: 'fo-linea' }, 'Aún no tienes ninguna: llega una con cada cofre de acto, desde el 4.'),
      q ? h('div', { class: 'fo-bot' }, n < maxR() ? h('button', { 'data-a': 'mejorar', class: 'r-mejora', disabled: E.esencia < costeR(n), onclick: () => { if (subeR(selR)) { if (TURBO === 1) sfx('nivel'); otra(); } } }, 'Mejorar', icoN('esencia', ''), String(costeR(n))) : null, h('button', { class: puesta ? '' : 'principal', 'data-a': 'poner', onclick: () => { ponR(selR); if (TURBO === 1) sfx('brillo'); otra(); } }, puesta ? 'Quitar' : 'Poner')) : null,
      h('div', { class: 'n-lista r-rejilla' }, ORDEN_R.map((k, i) => { const t = nivR(k), a = i + 3; return h('button', { class: 'r-una' + (t ? '' : ' no') + (k === selR ? ' sel' : '') + (E.reli.pon.includes(k) ? ' puesta' : ''), style: `--ct:${RELI[k].col}`, onclick: () => { if (t) { selR = k; otra(); } else aviso(`${RELI[k].n}: en el cofre del acto ${(a % 10) + 1}${a > 9 ? ' de Difícil' : ''}`, '#ffd36b'); } }, icoN(RELI[k].ico, ''), h('small', null, t ? 'Nv. ' + t : a > 9 ? `Dif. ${(a % 10) + 1}` : `Acto ${a + 1}`)); })),
      h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => { cerrar(); if (panelAbierto) pintarPanel(); } }, 'Cerrar'))]; }); }
  const reliSube = () => hay('reli') && (E.reli.pon.length < Math.min(huecosR(), Object.keys(E.reli.tengo).length) || E.reli.pon.some((k) => nivR(k) < maxR() && E.esencia >= costeR(nivR(k))));
  { const f = pEquipo; pEquipo = function () { const r = f(); if (!window.MOVIL) return r; const fila = r.find((x) => x && x.classList && x.classList.contains('equipo3')); if (!fila) return r; if (hay('equipos')) fila.prepend(h('button', { class: 'n-lado izq', 'data-a': 'equipos', title: 'Equipos guardados', onclick: verEquipos }, icoN('nEquipos', ''), h('small', null, 'Equipos'))); if (hay('reli')) fila.append(h('button', { class: 'n-lado der' + (reliSube() ? ' n-punto' : ''), 'data-a': 'reli', title: 'Reliquias', onclick: verReliquias }, icoN('nReli', ''), h('small', null, 'Reliquias'))); return r; }; }
  { const f = abrirPanel; abrirPanel = function (b) { if (!b) document.querySelectorAll('.n-hoja').forEach((x) => { x.remove(); document.querySelectorAll('.fo-fondo').forEach((y) => y.remove()); }); return f.apply(this, arguments); }; }

  // ---------- el jefe sigue herido ----------
  // Desde la segunda derrota seguida con el mismo jefe, empieza con un 6 % menos de vida por intento (hasta un 72 %): ningún muro dura para siempre y cada intento acerca a la victoria. Para quitarlo: HERIDA = 0.
  const HERIDA = 0.06; window.herida = () => { const q = E.herido; return window.MOVIL && q && q.p === E.prof && q.d === (E.dif || 0) ? Math.min(12, Math.max(0, q.n - 1)) * HERIDA : 0; }; window.flojera = () => { const q = E.herido; return window.MOVIL && q && q.p === E.prof && q.d === (E.dif || 0) ? Math.min(0.5, Math.max(0, q.n - 3) * 0.05) : 0; }; /* y desde la cuarta seguida también pega un 5 % menos por intento (hasta la mitad): en Hardcore había quien se quedaba dos horas y 21 derrotas con el mismo */
  { const f = derrota; derrota = function () { const z = !S.duelo && !S.modoLiga && E.maz && celdaEn(E.maz, E.maz.pos), q = E.herido, d = E.dif || 0; if (z && z.tipo === 'jefe') E.herido = q && q.p === E.prof && q.d === d ? { p: q.p, d, n: q.n + 1 } : { p: E.prof, d, n: 1 }; return f.apply(this, arguments); }; }
  { const f = premioFase, g = premioRepeticion; premioFase = function () { E.herido = null; return f.apply(this, arguments); }; premioRepeticion = function () { E.herido = null; return g.apply(this, arguments); }; } // ganada la fase, borrón y cuenta nueva

  // ---------- Kizuna brillantes ----------
  // La misma especie con otros colores (los dibuja herramientas/brillantes.py). Un jefe de cada 90 lo es y se captura seguro; si pierdes, te espera en esa fase. De un huevo, uno de cada 40; con un padre brillante, uno de cada 8, y con los dos, uno de cada 4. Cada especie brillante suma un 1 % de oro y experiencia.
  E.brillos = E.brillos || {}; for (const id of Object.keys(LINEAS)) Object.defineProperty(LINEAS, id + '~', { value: LINEAS[id], enumerable: false }); // sus formas llevan la especie con «~»: así se encuentra igual
  const P_JEFE = 1 / 90, P_HUEVO = [1 / 40, 1 / 8, 1 / 4], puedeB = () => !!window.MOVIL && faseHist() >= 12, esperaB = () => { const q = E.brillaJ; return q && q.p === E.prof && q.d === (E.dif || 0) && LINEAS[q.l] ? q : null; };
  window.tocaBrillo = (n) => puedeB() && Math.random() < P_HUEVO[Math.min(2, n)];
  window.lineaBrilla = () => { const q = window.MOVIL && esperaB(); return q ? q.l : null; };
  window.jefeBrilla = (c) => { if (!puedeB()) return; if (!esperaB()) { if (Math.random() >= P_JEFE) return; E.brillaJ = { p: E.prof, d: E.dif || 0, l: c.linea }; } c.brilla = 1; };
  window.apuntaBrillo = (c, de) => { const nueva = !E.brillos[c.linea]; E.brillos[c.linea] = (E.brillos[c.linea] || 0) + 1; if (de === 'jefe') E.brillaJ = null; cambiaR(); if (TURBO > 1) return;
    if (de === 'jefe' && window.cartel) { sfx('registro'); cartel({ tit: '¡Kizuna brillante!', sub: `${formaDe(c).nombre} se une a ti`, sig: nueva ? '+1 % de oro y experiencia para siempre' : '', col: '#ffd45a', forma: formaDe(c) }, 1100); } else if (nueva) setTimeout(() => aviso('Brillante nuevo: +1 % de oro y experiencia', '#ffe27a'), 7000); };
  { const f = entrarSala; entrarSala = function (cel) { const r = f.apply(this, arguments), e = (S.enemigos || [])[0]; if (cel && cel.tipo === 'jefe' && S.fase === 'combate' && e && e.c.brilla && TURBO === 1) { sfx('brillo'); setTimeout(() => aviso('¡Es brillante! Véncelo y será tuyo', '#ffe27a'), 600); } return r; }; }
  setInterval(() => { if (TURBO > 1 || !window.MOVIL || document.hidden || panelAbierto || S.verJardin || !S.part) return; for (const [c, r] of [...E.equipo.map((id) => [E.cr[id], RT(id)]), ...(S.enemigos || []).map((e) => [e.c, e])]) if (c && c.brilla && c.vida > 0 && r && r.x > 0 && r.x < AN) chispas(r.x + Math.random() * 34 - 17, SUELO - 12 - Math.random() * 40, Math.random() < 0.5 ? '#fff3b0' : '#ffffff', 2, 16); }, 380); // destellos a su alrededor

  // ---------- tutoriales: dos o tres pasos cada uno, como los demás ----------
  const X = () => $q('#bCerrar'), cerrado = () => !panelAbierto, en = (k) => () => panelAbierto && pest === k, pestana = (t) => () => conTexto('#contenido .subtabs button', t), abierta = (cl) => () => !!$q('.' + cl);
  Object.assign(TUTOS, {
    logros: [
      { t: '¡Nuevo: Logros!', d: 'Están dentro de Misiones. Tócalo.', el: () => pestBtn('misiones'), hecho: en('misiones') },
      { t: 'Logros', d: 'Toca esta pestaña.', el: pestana('Logros'), hecho: () => misTab === 'logros', botonTras: 15 },
      { t: 'Cobra y sigue', d: 'Cada logro tiene varios niveles, con mejor premio cada vez. Cuando acabes, cierra con la X.', el: X, permitir: '#contenido button', hecho: cerrado },
    ],
    equipos: [
      { t: '¡Nuevo: Equipos!', d: 'Ya puedes guardar tus equipos. Abre tu Kizuna.', el: () => pestBtn('equipo'), hecho: en('equipo') },
      { t: 'Tus equipos', d: 'Toca este botón.', el: () => $q('.n-lado.izq'), hecho: abierta('de-equipos'), botonTras: 15 },
      { t: 'Guarda el de ahora', d: 'Se guarda con lo que lleva puesto cada uno. Luego lo recuperas de un toque.', el: () => $q('.de-equipos [data-a=guardar]'), hecho: () => E.equiposG.some(Boolean), botonTras: 15 },
      { t: 'Listo', d: 'Prepara otro para los jefes, con otros Kizuna u otros objetos. Cierra con la X.', ini: () => setTimeout(quitaHojas, 700), el: X, hecho: cerrado },
    ],
    expe: [
      { t: '¡Nuevo: Expediciones!', d: 'Los Kizuna del jardín ya pueden salir a buscar cosas. Ve al jardín.', el: () => $q('#bJardinM'), hecho: () => S.verJardin },
      { t: 'El Almacén', d: 'Salen desde aquí. Tócalo.', el: () => { if (window.irZonaJ && !window._irZona && !window._dedoJ && !zonaALaVista('almacen')) irZonaJ('almacen'); return window._irZona ? null : $q('#zonasEsc [data-z=almacen]'); /* el mapa va hasta allí y el aro sale cuando se para */ }, hecho: en('almacen'), botonTras: 15 },
      { t: 'Expediciones', d: 'Toca esta pestaña.', el: pestana('Expediciones'), hecho: () => almTab === 'expe', botonTras: 15 },
      { t: 'Elige destino', d: 'Cuanto más tardan, más traen, y siguen con el juego cerrado. Envía a tres, o cierra con la X.', el: () => ($q('.de-expe [data-a=enviar]') || (E.expe.some(Boolean) ? X() : $q('.n-destino'))), permitir: '#contenido button, .de-expe, .fo-fondo, #bCerrar', hecho: cerrado, botonTras: 20 },
    ],
    grieta: [
      { t: '¡Nuevo: la Grieta!', d: 'Un reto contra el reloj. Abre el Mapa.', el: () => pestBtn('mapa'), hecho: en('mapa') },
      { t: 'La Grieta', d: 'Toca esta pestaña.', el: pestana('Grieta'), hecho: () => verG, botonTras: 15 },
      { t: '90 segundos', d: 'Cada oleada sube un nivel y mejora el premio. Entra ahora o cierra con la X.', el: () => $q('.n-grieta [data-a=grieta]'), permitir: '#bCerrar', hecho: () => !!S.grieta || !panelAbierto, botonTras: 20 },
    ],
    reli: [
      { t: '¡Nuevo: Reliquias!', d: 'Ha llegado la primera, en el cofre del acto. Abre tu Kizuna.', el: () => pestBtn('equipo'), hecho: en('equipo') },
      { t: 'Reliquias', d: 'Toca este botón.', el: () => $q('.n-lado.der'), hecho: abierta('de-reli'), botonTras: 15 },
      { t: 'Ponla', d: 'Vale para todo el equipo: da algo muy bueno a cambio de una pega. Toca Poner.', el: () => $q('.de-reli [data-a=poner]'), hecho: () => E.reli.pon.length > 0, botonTras: 15 },
      { t: 'Una más en cada acto', d: 'Se mejoran con la Esencia de la Grieta. Cierra con la X.', ini: () => setTimeout(quitaHojas, 700), el: X, hecho: cerrado },
    ],
  });
  ORDEN_TUTOS.push(...Object.keys(NOVEDADES));
  let ultT = 0; /* a una partida de antes se le abren varias de golpe: se enseñan de una en una, con minuto y medio entre medias */
  window.novedadLista = (k) => hay(k) && (k !== 'reli' || Object.keys(E.reli.tengo).length > 0) && (k !== 'expe' || libresExpe().length > 0) && !S.grieta && Date.now() - ultT > 90000;
  { const f = acabarTutorial; acabarTutorial = function () { const k = window.tuto.k; if (NOVEDADES[k]) ultT = Date.now(); return f.apply(this, arguments); }; }

  // Lo que necesitan otros archivos (movil.js) y las pruebas.
  window.NOV = { hoja, icoN, caraN, extra, DA, abrePremio, piezasFlojas, gradoActo, actoTxt, ocupado, EXTRAS_D, /* las usa unicos.js */ abreEn, actoN, huecosR, maxR, valorR, proximo, porCobrar, vueltas, reliSube, usosG, cobraTodos, enviaExpe, recogeExpe, entraG, usaEquipo, guardaEquipo, ponR, subeR, verReliquias, verEquipos, eligeExpe, abreActo, apuntaActo, fuerzaG, LOGROS, DESTINOS, RELI, XTcero: () => { _ex = null; }, tabs: (m, a, g) => { if (m) misTab = m; if (a) almTab = a; if (g != null) verG = g; } };
})();
