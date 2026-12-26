// Únicos, Guaridas, Lazos, familias de piezas y Pactos (26-12-2026): lo que se va abriendo desde Difícil hasta el Abismo.
// Antes, a partir de la hora 15 no quedaba nada nuevo por descubrir: solo subían los números. Estilos: herramientas/unicos.css. Se prueba con pruebas/unicos.js.
// Cada cosa se abre por actos completados entre todas las dificultades (NOV.actoN(), de 0 a 40): los números están en ABRE y en la «a» de cada Guarida. Para quitar algo, ponerlo a 999. Solo en el móvil.
(() => {
  const ABRE = { lazos: 10, traspaso: 10, uni: 11, fam3: 14, uni2: 26, fam6: 29, uni3: 36, pactos: 38 };
  const FASE_P = () => (ABRE.pactos - 30) * PLANTAS_POR_ZONA; /* desde qué fase de Hardcore cuentan los Pactos: la primera del acto en que se abren */
  const $q = (s) => document.querySelector(s), on = (k) => !!window.MOVIL && NOV.actoN() >= ABRE[k], nu = (v) => String(Math.round(v * 100) / 100).replace('.', ','), pc = (v) => String(Math.round(v * 1000) / 10).replace('.', ',') + ' %';
  const { hoja, icoN, caraN, extra, DA, abrePremio } = NOV, fase1 = (g) => NOV.actoTxt(g).replace(/ /g, '\u00a0'), /* «Infernal 10-1» no se parte en dos renglones */ efe = (k) => { if (window.EFE && TURBO === 1) EFE(k); }, polvoHay = () => (E.materiales.polvo || 0) + ((E.arconM || {}).polvo || 0);
  function gastaPolvo(n) { if (polvoHay() < n) return false; const a = Math.min(n, E.materiales.polvo || 0); E.materiales.polvo -= a; if (n > a) E.arconM.polvo -= n - a; sucio = true; return true; } // primero el de la mochila

  // ---------- datos ----------
  // k: clave; t: hueco; ic: dibujo; g y v: la Guarida y la victoria que lo dan; b: lo que vale normal y despierto; p: a quién le va mejor (0, el de delante; 1, el que más pega; 2, uno que tenga a otro delante).
  const UNICOS = [
    { k: 'rompe', n: 'Rompecáscaras', t: 'arma', ic: 2, g: 1, v: 1, p: 1, b: [1, 1.5], x: (v) => `Pega ×${nu(1 + v)} a los escudos y, al romperlos, aturde 2 s` },
    { k: 'concha', n: 'Concha del Rezagado', t: 'escudo', ic: 3, g: 1, v: 4, p: 0, b: [0.35, 0.5], x: (v) => `Si es el más herido, recibe un ${pc(v)} menos` },
    { k: 'terco', n: 'Corona del Testarudo', t: 'casco', ic: 6, g: 2, v: 1, p: 0, b: [0.35, 0.6], x: (v) => `Una vez por combate, en vez de caer, se cura un ${pc(v)}` },
    { k: 'puntillas', n: 'Botas de Puntillas', t: 'botas', ic: 1, g: 2, v: 4, p: 1, b: [0.08, 0.14], x: (v) => `Nadie le pega si queda otro en pie. +${pc(v)} de daño` },
    { k: 'pocos', n: 'Manto de Pocos', t: 'armadura', ic: 8, g: 3, v: 1, p: 1, b: [0.25, 0.35], x: (v) => `Por cada compañero que falte, +${pc(v)} de daño y −15 % recibido` },
    { k: 'copion', n: 'Anillo Copión', t: 'anillo', ic: 1, g: 3, v: 4, p: 2, b: [0.35, 0.5], x: (v) => `Copia los únicos del compañero de delante, al ${pc(v)}` },
    { k: 'deuda', n: 'Anillo de la Deuda', t: 'anillo', ic: 8, g: 4, v: 1, p: 1, b: [1, 1.3], x: (v) => `No se regenera: por cada 1 % de vida/s, +${pc(v / 100)} de daño` },
    { k: 'savia', n: 'Savia Sobrante', t: 'colgante', ic: 0, g: 4, v: 4, p: 0, b: [0.2, 0.3], x: (v) => `La cura que sobra se hace escudo, hasta un ${pc(v)}` },
    { k: 'madruga', n: 'Botas Madrugadoras', t: 'botas', ic: 6, g: 5, v: 1, p: 1, b: [0.4, 0.6], x: (v) => `Al empezar, lanza gratis todos sus ataques, al ${pc(v)}` },
    { k: 'bocado', n: 'Primer Bocado', t: 'arma', ic: 7, g: 5, v: 4, p: 1, b: [0.5, 0.7], x: (v) => `+${pc(v)} de daño a enemigos con más del 70 % de vida` },
    { k: 'aguijon', n: 'Aguijón Paciente', t: 'arma', ic: 3, g: 6, v: 1, p: 1, b: [1, 1.5], x: (v) => `Los estados del equipo duran el doble y se suman, hasta ×${nu(1 + v)}` },
    { k: 'farol', n: 'Candil Contagioso', t: 'colgante', ic: 8, g: 6, v: 4, p: 1, b: [2, 3], x: (v) => `Al caer un enemigo, su estado pasa a los demás, ×${nu(v)}` },
    { k: 'eco', n: 'Zarpas del Eco', t: 'guantes', ic: 3, g: 7, v: 1, p: 1, b: [0.25, 0.35], x: (v) => `Cada 10 golpes normales repite su última habilidad, al ${pc(v)}` },
    { k: 'alparga', n: 'Alpargatas del Vendaval', t: 'botas', ic: 0, g: 7, v: 4, p: 1, b: [0.07, 0.1], x: (v) => `Por cada 100 % de velocidad, +${pc(v)} de daño` },
    { k: 'camaleon', n: 'Manto Camaleón', t: 'armadura', ic: 6, g: 8, v: 1, p: 1, b: [0.03, 0.04], x: (v) => `Cuenta también como el tipo de sus compañeros. +${pc(v)} de daño` },
    { k: 'exceso', n: 'Manoplas del Exceso', t: 'guantes', ic: 0, g: 8, v: 4, p: 1, b: [0.7, 1], x: (v) => `El crítico por encima del 80 % va al daño crítico${v < 1 ? `, al ${pc(v)}` : ''}` },
    { k: 'orquesta', n: 'Diadema de Orquesta', t: 'casco', ic: 8, g: 9, v: 1, p: 2, b: [0.2, 0.25], x: (v) => `Repite los ataques del compañero de delante, al ${pc(v)}` },
    { k: 'solista', n: 'Medallón del Dúo', t: 'colgante', ic: 4, g: 9, v: 4, p: 1, b: [0.25, 0.3], x: (v) => `Con dos habilidades puestas o menos, pega un ${pc(v)} más` },
    { k: 'racha', n: 'Yelmo de la Racha', t: 'casco', ic: 2, g: 10, v: 1, p: 1, b: [0.2, 0.25], x: (v) => `+1 % por golpe al mismo enemigo, hasta un ${pc(v)}` },
    { k: 'respondon', n: 'Escudo Respondón', t: 'escudo', ic: 5, g: 10, v: 4, p: 0, b: [0.25, 0.4], x: (v) => `Con escudo, contesta con su primer ataque, al ${pc(v)}` },
  ], deU = Object.fromEntries(UNICOS.map((u) => [u.k, u])), rutaU = (u) => `iconos-movil/piezas/${u.t}/${u.ic}.webp`;
  // a: actos completados que la abren; ln: el jefe; k: su vida según lo que alarga su regla, para que ninguna pase del minuto con un equipo a la altura (se mide con MIDE=3 pruebas/unicos.js). Hay que ganar la anterior. Con 1 y 4 victorias da sus dos únicos; con 8 mejoran los dos.
  const GUARIDAS = [
    { n: 'Cáscara', de: 'de la', a: 11, k: 0.8, ln: 'ladrillojo', r: 'Cada 12 s se pone un escudo' },
    { n: 'Encrucijada', de: 'de la', a: 15, k: 0.8, ln: 'pinamono', r: 'Pega siempre al último de la fila' },
    { n: 'Duelo', de: 'del', a: 18, k: 0.5, ln: 'muflante', r: 'Solo luchan tus dos primeros' },
    { n: 'Sequía', de: 'de la', a: 21, k: 0.7, ln: 'culebrasa', r: 'Tus curas valen la mitad' },
    { n: 'Chispazo', de: 'del', a: 25, k: 0.65, ln: 'vibrajo', r: 'Cada 10 s pega un 20 % más' },
    { n: 'Enjambre', de: 'del', a: 27, k: 0.4, ln: 'zumbal', r: 'Cada 15 s llegan dos crías' },
    { n: 'Escarcha', de: 'de la', a: 28, k: 0.3, ln: 'sifonin', r: 'Tus habilidades tardan el doble' },
    { n: 'Prisma', de: 'del', a: 31, k: 0.3, ln: 'umbrelin', r: 'Oscuro y psíquico pegan entero; los demás, menos de la mitad' },
    { n: 'Reflejo', de: 'del', a: 35, k: 0.6, ln: 'pulsuria', r: 'Cada habilidad tuya le da escudo' },
    { n: 'Zarza', de: 'de la', a: 37, k: 0.75, ln: 'castanin', r: 'Tienes 75 segundos' },
  ], nomG = (i) => `Guarida ${GUARIDAS[i - 1].de} ${GUARIDAS[i - 1].n}`;
  // Los diez tipos en corro: dos vecinos en el equipo hacen un Lazo.
  const LAZOS = {
    'fuego-aire': ['Incendio', 'Daño por estado ×2'], 'aire-rayo': ['Tormenta', 'Cada 10 s, el primero ataca gratis'], 'rayo-agua': ['Conductor', '+10 % a enemigos lentos o aturdidos'], 'agua-planta': ['Vergel', 'Vida +8 % y curas +30 %'], 'planta-tierra': ['Raíces', 'El primero recibe un 20 % menos'],
    'tierra-fisico': ['Cantera', '+12 % de daño a jefes'], 'fisico-oscuro': ['Emboscada', '+25 % de daño los primeros 8 s'], 'oscuro-psiquico': ['Pesadilla', '+20 % a enemigos por debajo del 40 % de vida'], 'psiquico-sagrado': ['Clarividencia', 'Habilidades +8 %'], 'sagrado-fuego': ['Amanecer', 'El primero que cae se levanta una vez'],
  }, CLAVES_L = Object.keys(LAZOS);
  // La familia es el adjetivo de la pieza («Espada tenaz»). f: lo que vale tener 3 o 6, para que «Ponerse lo mejor» no rompa una que compensa (las de ataque, medidas con FAM=1 MIDE=2 pruebas/unicos.js; las otras, de sus propias cuentas).
  const FAMILIAS = {
    tenaz: { n: 'Tenaz', col: '#ff8f6a', re: /^tena(z|ces)$/, f: [1.08, 1.22], a: 'Vida +8 %', b: 'Recibe un 12 % menos' },
    vivaz: { n: 'Vivaz', col: '#ffd84a', re: /^viva(z|ces)$/, f: [1.08, 1.2], a: 'Cada 10 golpes normales, uno ×4', b: 'Ese golpe pega ×8' },
    sereno: { n: 'Serena', col: '#6fc8ff', re: /^seren[oa]s?$/, f: [1.04, 1.13], a: 'Habilidades +6 %', b: 'Habilidades +10 % más' },
    antiguo: { n: 'Antigua', col: '#c9a06a', re: /^antigu[oa]s?$/, f: [1.07, 1.2], a: 'Vida y resistencia +5 %', b: 'Empieza con escudo del 25 %' },
    reluciente: { n: 'Reluciente', col: '#ffffff', re: /^relucientes?$/, f: [1.06, 1.18], a: 'Daño crítico +10 %', b: 'Daño crítico +20 % más' },
    astuto: { n: 'Astuta', col: '#7fe08a', re: /^astut[oa]s?$/, f: [1.06, 1.14], a: '+7 % a enemigos con estado', b: '+11 % más' },
    audaz: { n: 'Audaz', col: '#ff6fae', re: /^auda(z|ces)$/, f: [1.04, 1.1], a: '+8 % de daño a jefes', b: '+12 % más' },
    errante: { n: 'Errante', col: '#b79cff', re: /^errantes?$/, f: [1.04, 1.12], a: 'Daño por estado ×1,6', b: 'Daño por estado ×3' },
  }, CLAVES_F = Object.keys(FAMILIAS), TIP6 = ['arma', 'escudo', 'casco', 'armadura', 'guantes', 'botas'], POLVO_FAM = 40;
  // Desde el acto 9 de Hardcore (ABRE.pactos): se elige uno de tres, dura 20 fases nuevas y al acabarlas da su premio.
  const PACTOS = [
    { t: 'Sin curarte entre salas', p: '+3 niveles de reliquia', ico: 'nReli' }, { t: 'Enemigos con escudo', p: '5 llaves de Guarida', ico: 'iconos/materiales/llave.png' }, { t: 'Solo luchan dos', p: 'Mejora los dos únicos de una Guarida', ico: 'uUnico' }, { t: 'Enemigos con +30 % de ataque', p: '+1 % de daño para siempre', ico: 'aventura' },
    { t: 'Un enemigo más por sala', p: 'Una pieza del mejor grado', ico: 'equipo' }, { t: 'Solo dos habilidades', p: '40 runas', ico: 'hab' }, { t: '60 segundos por combate', p: 'Un huevo brillante', ico: 'huevo' }, { t: 'Tu tipo más repetido pega la mitad', p: '+1 % de vida para siempre', ico: 'corazon' },
  ], DURA_P = 20, SALAS_A = 14, VIDA_G = 1.6, ATQ_G = 1.2;

  // ---------- iconos ----------
  { const deg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, svg = (d, c) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="144" height="144"><defs>${d}</defs><g stroke="#1a1024" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${c}</g></svg>`);
    const aro = (x, y, a, b) => `<circle cx="${x}" cy="${y}" r="10.500" fill="none" stroke-width="9"/><circle cx="${x}" cy="${y}" r="10.500" fill="none" stroke="${a}" stroke-width="4.600"/><path d="M${x - 8} ${y - 6}a10 10 0 0 1 6-4" fill="none" stroke="${b}" stroke-width="2"/>`, rombo = (x, y, r, f) => `<path d="M${x} ${y - r}l${r} ${r}-${r} ${r}-${r}-${r}z" fill="${f}"/>`;
    Object.assign(ICO_SVG, {
      uUnico: svg(deg('a', '#fff0a8', '#f0951f') + deg('b', '#ffb0a0', '#d0283c'), '<path d="M24 3.500l6.200 12.700 14 2-10.100 9.800 2.400 13.900L24 35.400 11.500 41.900l2.400-13.900L3.800 18.200l14-2z" fill="url(#a)"/><path d="M24 16.500l6.500 7-6.500 8-6.500-8z" fill="url(#b)" stroke-width="1.800"/><path d="M21.500 9.500l-2.600 6" stroke="#fff" stroke-width="2.200" opacity=".8" fill="none"/>'),
      uLazo: svg('', aro(17, 25, '#ff9a4a', '#ffe0b8') + aro(31, 25, '#5ab4ff', '#d8f0ff') + '<path d="M26.300 20.200a10.500 10.500 0 0 1-1 11.300" fill="none" stroke-width="9"/><path d="M26.300 20.200a10.500 10.500 0 0 1-1 11.300" fill="none" stroke="#ff9a4a" stroke-width="4.600"/>'),
      uFam: svg(deg('a', '#b8f0a0', '#3a9a52'), '<path d="M24 15v9M14 34l10-10 10 10" fill="none" stroke-width="5.500"/><path d="M24 15v9M14 34l10-10 10 10" fill="none" stroke="#8fd87a" stroke-width="2"/>' + rombo(24, 12, 8.5, 'url(#a)') + rombo(12, 35, 8.5, 'url(#a)') + rombo(36, 35, 8.5, 'url(#a)')),
      uPacto: svg(deg('a', '#fff6da', '#e3c083') + deg('b', '#ff8a7a', '#b8182c'), '<path d="M13 5h24a6 6 0 0 1 6 6v5h-8v21a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6v-4h10z" fill="url(#a)"/><path d="M35 16v-5a6 6 0 0 1 2-6M13 33v4a4 4 0 0 1-4 6" fill="none" stroke-width="1.800"/><path d="M18 13h11M18 19h11M18 25h6" stroke="#a5804a" stroke-width="2.200"/><circle cx="29" cy="30" r="6.500" fill="url(#b)"/><path d="M29 27v6M26 30h6" stroke="#ffd9c8" stroke-width="1.800"/>'),
      uGuar: svg(deg('a', '#a892d8', '#4a3a7c'), '<path d="M3.500 43C3.500 30 8 20 13 13l5 3 5-11 7 9 5-3c6 8 9.500 19 9.500 32z" fill="url(#a)"/><path d="M13 43c0-13 4-21 11-21s11 8 11 21z" fill="#150a24"/><path d="M18.500 32.500l4 2M29.500 32.500l-4 2" stroke="#ffce3a" stroke-width="3"/>'),
    }); }

  // ---------- estado guardado ----------
  // guar: victorias en cada Guarida. uni: quién lleva cada único (0: aún nadie; −1: se lo has quitado tú). lazos: los ya descubiertos. abismo: el pacto y lo ganado con ellos.
  E.guar = E.guar || {}; E.uni = E.uni || {}; E.lazos = E.lazos || {}; E.guarF = E.guarF || {}; E.abismo = Object.assign({ p: null, q: 0, of: null, n: 0, dano: 0, vida: 0, reli: 0 }, E.abismo);
  for (const k of Object.keys(E.uni)) if (!deU[k]) delete E.uni[k];
  const vic = (g) => E.guar[g] || 0, abierta = (i) => !!window.MOVIL && NOV.actoN() >= GUARIDAS[i - 1].a && (i === 1 || vic(i - 1) > 0), despierto = (u) => vic(u.g) >= 8, tengoU = (k) => E.uni[k] != null;
  const valU = (u) => u.b[despierto(u) ? 1 : 0]; /* los nueve mejores a la vez y ya mejorados no llegan a doblar el daño (pruebas/unicos.js con MIDE=1) */
  const huecosU = () => (!on('uni') ? 0 : on('uni3') ? 3 : on('uni2') ? 2 : 1), puestosU = (id) => Object.keys(E.uni).filter((k) => E.uni[k] === id), pactoP = () => (E.abismo.p != null && window.MOVIL && !S.duelo && !S.modoLiga && E.dif === 3 && E.prof >= FASE_P() ? E.abismo.p : -1), guarida = () => (S.duelo && S.duelo.guar) || 0;

  // ---------- lo que lleva cada uno, calculado una vez y guardado hasta que algo cambia ----------
  let ver = -1, e0, e1, e2, tablas = {}, lazosT = null;
  function fresca() { const Q = E.equipo; if (ver === verStats && e0 === Q[0] && e1 === Q[1] && e2 === Q[2]) return; ver = verStats; e0 = Q[0]; e1 = Q[1]; e2 = Q[2]; tablas = {}; lazosT = null; }
  const _fam = new WeakMap(), famDe = (it) => { if (!it || !it.nombre || !TIP6.includes(it.tipo)) return null; let q = _fam.get(it); if (!q || q.n !== it.nombre) { const p = it.nombre.replace(/ \+\d+$/, '').split(' ').pop(); q = { n: it.nombre, f: CLAVES_F.find((k) => FAMILIAS[k].re.test(p)) || null }; _fam.set(it, q); } return q.f; };
  const cuentaF = (eq) => { const n = {}; for (const t of TIP6) { const f = famDe(eq[t]); if (f) n[f] = (n[f] || 0) + 1; } return n; }, gradoF = (n) => (n >= 6 && on('fam6') ? 2 : n >= 3 ? 1 : 0), valF = (eq, c) => { const n = cuentaF(eq); let v = 1; for (const f in n) { const g = gradoF(n[f]); if (!g) continue; if (f === 'reluciente' && c) { const k = Math.min(1, st(c).crit / 100); v *= 1 + ([0, 0.18, 0.54][g] * k) / (1 + 0.8 * k); /* el daño crítico vale según cuánto crítico lleve */ } else v *= FAMILIAS[f].f[g - 1]; } return v; };
  function tabla(c) {
    fresca(); let t = tablas[c.id]; if (t) return t; t = tablas[c.id] = { u: {}, f: {}, vel: 0, reg: 0 }; const i = E.equipo.indexOf(c.id); if (i < 0 || !window.MOVIL) return t;
    if (huecosU()) { for (const k in E.uni) if (E.uni[k] === c.id) t.u[k] = valU(deU[k]); if (t.u.copion && i > 0) for (const k in E.uni) if (E.uni[k] === E.equipo[i - 1] && k !== 'copion') t.u[k] = Math.max(t.u[k] || 0, valU(deU[k]) * t.u.copion); }
    if (on('fam3')) { const n = cuentaF(c.eq || {}); for (const f in n) { const g = gradoF(n[f]); if (g) t.f[f] = g; } }
    t.sola = activasDe(c).length < 3; return t;
  }
  const mio = (c) => !!c && c.id != null && !c.salvaje && !c.npc && !c.fijas, FU = (c, k) => (mio(c) && tabla(c).u[k]) || 0;
  function lazosYa() { fresca(); if (lazosT) return lazosT; lazosT = {}; if (on('lazos')) { const els = E.equipo.map((id) => E.cr[id] && elemDe(E.cr[id])); for (const k of CLAVES_L) { const [a, b] = k.split('-'); if (els.includes(a) && els.includes(b)) lazosT[k] = 1; } } return lazosT; }
  const LZ = (k) => lazosYa()[k];
  { const f = alternarActiva; alternarActiva = function () { const r = f.apply(this, arguments); verStats++; return r; }; } // el Solista mira cuántas lleva puestas

  // ---------- quién lleva cada único ----------
  const cabe = (u, id) => { const P = puestosU(id); return P.length < huecosU() && !P.some((k) => deU[k].t === u.t); }, pega = (id) => { const s = st(E.cr[id]); return s.atq / s.cad; };
  function sitioU(u) { const L = E.equipo.filter((id) => cabe(u, id) && (u.p !== 2 || id !== E.equipo[0])); if (!L.length) return 0; return u.p === 0 ? L[0] : L.sort((a, b) => pega(b) - pega(a))[0]; }
  /* Si quien lo llevaba sale del equipo, pasa solo a quien entra en su sitio (o a otro con hueco): un único en el jardín no sirve de nada. Los que has quitado tú se quedan quitados. */
  function sigueEquipo() {
    if (!huecosU()) return; const ant = E.uniEq || []; let c = 0;
    for (const k in E.uni) { const id = E.uni[k]; if (id > 0 && !E.equipo.includes(id)) { const n = E.equipo[ant.indexOf(id)]; E.uni[k] = 0; E.uni[k] = n != null && !ant.includes(n) && cabe(deU[k], n) ? n : sitioU(deU[k]); c = 1; } }
    for (const k in E.uni) if (E.uni[k] === 0) { const id = sitioU(deU[k]); if (id) { E.uni[k] = id; c = 1; } }
    if (ant.join() !== E.equipo.join()) E.uniEq = [...E.equipo]; if (c) { verStats++; sucio = true; }
  }
  /* Un toque lo pone y otro lo quita. Si ya va lleno, sale el que ocupa ese hueco (o el primero que se puso) y busca sitio en otro. */
  function ponU(k, id) {
    const u = deU[k]; if (!tengoU(k)) return false; if (E.uni[k] === id) E.uni[k] = -1; else { const P = puestosU(id).filter((x) => x !== k), q = P.find((x) => deU[x].t === u.t) || (P.length >= huecosU() ? P[0] : null); if (q) E.uni[q] = 0; E.uni[k] = id; }
    verStats++; sucio = true; sigueEquipo(); for (const x of E.equipo) { const c = E.cr[x]; c.vida = Math.min(c.vida, st(c).vida); } return true;
  }
  const repone = (m) => { if (!m) return; for (const k in E.uni) if (m[k] != null) E.uni[k] = E.equipo.includes(m[k]) ? m[k] : m[k] < 0 ? -1 : 0; const n = {}; for (const k in E.uni) if (E.uni[k] > 0 && (n[E.uni[k]] = (n[E.uni[k]] || 0) + 1) > huecosU()) E.uni[k] = 0; verStats++; sigueEquipo(); }; // al recuperar un equipo guardado

  // ---------- estadísticas ----------
  { const f = resonancia; resonancia = function (c) { const q = E.uni.camaleon; if (!(q > 0) || !huecosU() || !E.equipo.includes(q) || !E.equipo.includes(c.id)) return f(c);
    const L = E.equipo.map((id) => E.cr[id]).filter(Boolean), el = elemDe(c), n = c.id === q ? Math.max(1, ...L.filter((x) => x.id !== q).map((x) => 1 + L.filter((y) => y.id !== q && elemDe(y) === elemDe(x)).length)) : L.filter((x) => x.id === q || elemDe(x) === el).length; return n >= 3 ? 0.15 : n === 2 ? 0.06 : 0; }; }
  { const f = stats; stats = function (c) {
    const s = f(c); if (!mio(c) || !window.MOVIL || !E.equipo || !E.equipo.includes(c.id)) return s; const t = tabla(c), u = t.u, A = E.abismo, n = on('fam3') ? cuentaF(c.eq || {}) : {}; let atq = 1 + 0.01 * A.dano, vida = 1 + 0.01 * A.vida, def = 1;
    if (!(c.eq && c.eq.prueba)) { t.vel = Math.max(0, LINEAS[c.linea].base.cad / (s.cad * RITMO) - 1); t.reg = s.regen; } /* efectosEq pone una pieza de prueba enorme para medir: con lo que da de verdad, no con eso */
    atq += (u.puntillas || 0) + (u.camaleon || 0) + (u.alparga || 0) * t.vel + (u.deuda || 0) * t.reg; if (u.deuda) s.regen = 0;
    if (LZ('agua-planta')) vida += 0.08; if (gradoF(n.tenaz)) vida += 0.08; if (gradoF(n.antiguo)) { vida += 0.05; def += 0.05; }
    s.atq *= atq; s.vida = Math.round(s.vida * vida); s.def *= def; return s; }; }
  const gana0 = gana; /* sin contar familias */
  gana = function (it, c) {
    let r = gana0(it, c); const a = c.eq[it.tipo]; if (a === it || !window.MOVIL) return r;
    if (huecosU() && E.equipo.includes(c.id)) { const t = tabla(c), v = t.u.alparga || 0, d = t.u.deuda || 0; if (v || d) { st(c); const de = (k) => ((it.s[k] || 0) - ((a && a.s[k]) || 0)) / 100, m = 1 + v * t.vel + d * t.reg; r = (1 + r) * (m + v * de('vel') + d * de('regen')) / m - 1; } } /* con esos dos únicos, la velocidad y la regeneración de una pieza también son daño */
    if (!TIP6.includes(it.tipo) || !on('fam3') || famDe(it) === famDe(a)) return r; const v = valF({ ...c.eq, [it.tipo]: it }, c) / valF(c.eq, c); return v === 1 ? r : (1 + r) * v - 1; };

  // ---------- combate ----------
  const conEst = (e) => !!(e.dot && e.dot.t > 0) || T < (e.lentoHasta || 0) || T < (e.debilHasta || 0) || T < (e.atHasta || 0), vivosE = () => S.enemigos.filter((e) => e.c.vida > 0), luchan = () => { let n = 0; for (const id of E.equipo) { const c = E.cr[id]; if (c.vida > 0 && !RT(id).banco) n++; } return n; }, primeroV = () => E.equipo.find((id) => E.cr[id].vida > 0 && !RT(id).banco);
  /* El nombre de lo que acaba de actuar, sobre su Kizuna: como mucho uno cada cuatro segundos por Kizuna. */
  function dice(c, txt) { if (TURBO !== 1 || S.verJardin || panelAbierto) return; const r = RT(c.id); if (r.x == null || T - (r.dijo == null ? -9 : r.dijo) < 4 && T >= r.dijo) return; r.dijo = T; flotar(r.x, SUELO - 64 + (r.dy || 0), txt, '#ffe9a0', 11); }
  const diceU = (c, k) => { const id = E.uni[k], d = E.cr[id]; dice(c, d === c || !d ? deU[k].n : deU.copion.n); };
  /* Lanza una habilidad de ataque sin gastar su espera (como en turnoDe), a la fuerza que se diga. */
  function lanzaHab(c, d, rg, fr) {
    const V = vivosE().filter((e) => !(e.entra > 0.05)), r = RT(c.id); if (!V.length || !d || !d.mult || c.vida <= 0 || r.x == null) return false; const s = st(c), el = elemDe(c), RS = RASGO_TIPO[el] || {}, H = hitosHab(rg), m = fuerzaHab(rg) * fr, golpes = (d.golpes || 1) + (d.zona ? 0 : RS.golpeExtra || 0) + (d.dot ? 0 : H.x);
    const at = { x: r.x + S.lado * 10, y: SUELO - altoDe(c) + (r.dy || 0), elem: el, atq: s.atq * (1 + (r.buff > 0 ? r.buffV : 0)) * (T < (r.debilHasta || 0) ? 0.75 : 1), crit: s.crit + (RS.crit || 0), c };
    for (const o of d.zona ? V : [V[0]]) for (let gl = 0; gl < golpes; gl++) lanzar(at, o, d.mult * (RS.mult || 1) * m * (gl >= (d.golpes || 1) ? 0.5 : 1), { arriba: d.zona, grande: true, dot: d.dot ? d.dot * m * (RS.dot || 1) : 0, dur: (d.dur || 0) + 2 * H.x, cond: d.cond, retardo: gl * 0.15, k: d.k, rg, gl, roba: RS.robo || 0, eco: 1 });
    if (d.zona && fxMovil(el, d.k)) efectoM(el, d.k, V.reduce((a, e) => a + e.x, 0) / V.length, SUELO, true, 1, rg); return true;
  }
  const ataques = (c) => skillsDe(c).filter((x) => x.d.mult), quitaBanco = () => { for (const id in rts) if (rts[id].banco) rts[id].banco = 0; };
  let C = { n: -1 };
  function empieza() {
    const G = guarida(), P = pactoP(), dos = G === 3 || P === 2; C = { n: S.nComb, on: !!window.MOVIL && NOV.actoN() >= 10, G, P, cas: 12, cria: 15, torm: 10, chis: 0, tl: G === 10 ? 75 : P === 6 ? 60 : 0 }; quitaBanco();
    if (C.on) sigueEquipo(); E.equipo.forEach((id, i) => { const r = RT(id); if (dos && i > 1) r.banco = 1; r.nB = 0; r.ult = null; r.terco = 0; r.resp = -9; }); if (!C.on) return;
    for (const id of E.equipo) { const c = E.cr[id], r = RT(id); if (tabla(c).f.antiguo === 2) r.escudo = Math.max(r.escudo || 0, st(c).vida * 0.25); }
    if (P === 1) for (const e of S.enemigos) e.escudo = Math.max(e.escudo || 0, st(e.c).vida * 0.1);
    if (P === 7) { const n = {}; let m = null; for (const id of E.equipo) { const el = elemDe(E.cr[id]); n[el] = (n[el] || 0) + 1; if (!m || n[el] > n[m]) m = el; } C.floja = m; } // con tres tipos distintos, el del primero
    const L = lazosYa(); for (const k in L) if (!E.lazos[k]) { descubreL(k); break; } // de uno en uno
    if (S.enemigos.some((e) => e.c.jefe)) { const k = Object.keys(L)[0]; if (k) { const el = k.split('-'), c = E.equipo.map((id) => E.cr[id]).find((x) => el.includes(elemDe(x)) && !RT(x.id).banco); if (c) dice(c, LAZOS[k][0]); } }
  }
  function descubreL(k) { E.lazos[k] = 1; sucio = true; const el = k.split('-')[0]; E.piedras[el] = (E.piedras[el] || 0) + 1; if (TURBO !== 1) return; if (window.cartel) cartel({ son: 'lazo', tit: `¡Lazo ${LAZOS[k][0]}!`, sub: LAZOS[k][1], sig: `Una piedra de ${ELEMENTOS[el].nombre} por descubrirlo`, col: ELEMENTOS[el].color }, 900); }
  function reloj(dt) { // lo que pasa con el tiempo; devuelve true si el combate se acaba aquí
    if (C.tl && S.t > C.tl) { C.tl = 0; aviso('Se acabó el tiempo', '#ff9a8a'); derrota(); return true; }
    const V = vivosE(); if (!V.length) return false; const j = V.find((e) => e.c.jefe), listos = V.some((e) => !(e.entra > 0.05));
    if (listos && !C.mad && S.t > 0.4) { C.mad = 1; for (const id of E.equipo) { const c = E.cr[id], v = !RT(id).banco && c.vida > 0 && FU(c, 'madruga'); if (v) { for (const x of ataques(c)) lanzaHab(c, x.d, x.rango, v); diceU(c, 'madruga'); } } }
    if (LZ('aire-rayo') && (C.torm -= dt) <= 0) { C.torm = 10; const c = E.cr[primeroV()], x = c && ataques(c)[0]; if (x && lanzaHab(c, x.d, x.rango, 1)) dice(c, 'Tormenta'); }
    if (j && C.G === 1 && (C.cas -= dt) <= 0) { C.cas = 12; j.escudo = Math.max(j.escudo || 0, st(j.c).vida * 0.05); if (TURBO === 1) onda(j.x, SUELO - 16, '#a8e8ff', 'escudo'); }
    if (j && C.G === 5 && Math.floor(S.t / 10) > C.chis) { C.chis++; if (TURBO === 1) { chispas(j.x, SUELO - 20, '#ffe14d', 14, 60); flotar(j.x, SUELO - 70, '+20 %', '#ffb070', 11); } }
    if (j && C.G === 6 && (C.cria -= dt) <= 0) { C.cria = 15; const f = st(j.c), n = V.length - 1; for (let q = 0; q < 2 && n + q < 4; q++) { const c = { linea: j.c.linea, nivel: j.c.nivel, salvaje: true, parte: 0.2, forzarEtapa: 0, hab: {}, eq: {}, fijas: { ...f, vida: Math.round(f.vida * 0.03), atq: f.atq * 0.3 } }; c.vida = c.fijas.vida; S.enemigos.push({ c, n: 91 + (C.nc = (C.nc || 0) + 1), x: AN / 2 + 300, yaw: 0, flash: 0, anim: null, tAnim: 0, tAtq: 0.8 + q * 0.3, tH1: 5, tH2: 9, ko: 0, entra: 1, cds: {} }); } }
    return false;
  }
  { const f = combate; combate = function (dt) { if (C.n !== S.nComb) empieza(); if (C.on && reloj(dt)) return; return f(dt); }; }
  window.BLANCO = (R, jug) => { if (jug || !C.on) return null; if (C.G === 2) return R[R.length - 1]; const q = E.uni.puntillas, L = q > 0 && huecosU() ? R.filter((r) => r.c.id !== q) : R; return L.length === R.length || !L.length ? null : L.length > 1 && Math.random() < 0.25 ? elige(L) : L[0]; };
  window.SALVA = (c, r) => { // en vez de caer
    if (!C.on || C.n !== S.nComb) return false; const v = FU(c, 'terco'); if (v && !r.terco) { r.terco = 1; c.vida = Math.max(1, st(c).vida * v); r.dot = null; diceU(c, 'terco'); if (TURBO === 1) onda(r.x, SUELO - 14, '#7fffa0', 'cura'); return true; }
    if (LZ('sagrado-fuego') && !C.aman) { C.aman = 1; c.vida = Math.max(1, st(c).vida * 0.3); r.dot = null; dice(c, 'Amanecer'); if (TURBO === 1) onda(r.x, SUELO - 14, '#ffe9a0', 'cura'); return true; } return false; };
  { const f = impacto; impacto = function (p) {
    const e = p.ref, d = e && e.c, c = p.at.c; if (!C.on || !d || d.vida <= 0) return f(p);
    if (e.jug) { // le pegan a uno de los tuyos
      const t = tabla(d), u = t.u; let m = 1; if (u.concha && E.equipo.every((id) => { const x = E.cr[id]; return x === d || x.vida <= 0 || x.vida / st(x).vida >= d.vida / st(d).vida; })) m *= 1 - Math.min(0.8, u.concha);
      if (u.pocos) m *= Math.pow(0.85, Math.max(0, 3 - luchan())); if (t.f.tenaz === 2) m *= 0.88; if (LZ('planta-tierra') && primeroV() === d.id) m *= 0.8; if (C.P === 3) m *= 1.3; if (C.G === 5) m *= 1 + 0.2 * Math.floor(S.t / 10);
      p.mult *= m; if (p.o.dot) p.o.dot *= m; const esc = e.escudo > 0, r = f(p); if (u.respondon && esc && d.vida > 0 && !(T - e.resp < 3 && T >= e.resp)) { e.resp = T; const x = ataques(d)[0]; if (x && lanzaHab(d, x.d, x.rango, u.respondon)) diceU(d, 'respondon'); } return r;
    }
    if (!mio(c)) return f(p); const t = tabla(c), u = t.u, F = t.f, q = d.vida / st(d).vida, hab = !!p.o.k; let m = 1, x = 0, dt = 1;
    if (u.bocado && q > 0.7) { m += u.bocado; if (hab) diceU(c, 'bocado'); } if (u.racha) { const R = (e.golpes = e.golpes || {}), n = R[c.id] || 0; m += Math.min(u.racha, 0.01 * n); R[c.id] = n + 1; if (n + 1 === Math.round(u.racha * 100)) diceU(c, 'racha'); }
    if (u.pocos) m += u.pocos * Math.max(0, 3 - luchan()); if (u.solista && (t.sola || C.P === 5)) m += u.solista; if (u.exceso) x += Math.max(0, p.at.crit - 80) / 100 * u.exceso;
    if (hab && LZ('psiquico-sagrado')) m += 0.08; if (d.jefe && LZ('tierra-fisico')) m += 0.12; if (S.t < 8 && LZ('fisico-oscuro')) m += 0.25; if (q < 0.4 && LZ('oscuro-psiquico')) m += 0.2; if (LZ('rayo-agua') && (T < (e.lentoHasta || 0) || T < (e.atHasta || 0))) m += 0.1; if (LZ('fuego-aire')) dt += 1;
    if (hab && F.sereno) m += [0, 0.06, 0.16][F.sereno]; if (F.reluciente) x += [0, 0.1, 0.3][F.reluciente] * 1.8; if (F.astuto && conEst(e)) m += [0, 0.07, 0.18][F.astuto]; if (F.audaz && d.jefe) m += [0, 0.08, 0.2][F.audaz]; if (F.errante) dt += [0, 0.6, 2][F.errante];
    if (C.G === 8 && p.at.elem !== 'oscuro' && p.at.elem !== 'psiquico') { m *= 0.4; dt *= 0.4; } if (C.P === 7 && p.at.elem === C.floja) { m *= 0.5; dt *= 0.5; }
    p.mult *= m; p.cx = x; let ag = 0; if (p.o.dot) { p.o.dot *= dt; if (E.uni.aguijon > 0) for (const id of E.equipo) if (E.cr[id].vida > 0) ag = Math.max(ag, FU(E.cr[id], 'aguijon')); if (ag) p.o.dur = 2 * (p.o.dur || 5); } const kE = 1 + (u.rompe || 0), habia = e.escudo > 0, dot0 = e.dot; if (habia && kE > 1) e.escudo /= kE; const r = f(p); if (habia && kE > 1) { e.escudo *= kE; if (e.escudo < 1) { e.escudo = 0; aturde(e, 2); diceU(c, 'rompe'); } }
    if (ag && e.dot && dot0 && dot0 !== e.dot && dot0.t > 0) { const n = e.dot.v, b = Math.max(n, dot0.b || dot0.v); e.dot.v = Math.min(b * (1 + ag), n + dot0.v); e.dot.b = b; } return r; /* sin él, cada estado pisa al anterior */
  }; }
  function aturde(e, s) { e.gcd = Math.max(e.gcd || 0, s); e.tAtq = Math.max(e.tAtq || 0, s); e.atHasta = T + s; if (TURBO === 1) flotar(e.x, SUELO - 40, '¡Aturdido!', '#ffe14d', 11); }
  { const f = turnoDe; turnoDe = function (c, r, o, R, jug) {
    if (!C.on || !jug) return f(c, r, o, R, jug); const a = {}; for (const k in r.cds) a[k] = r.cds[k]; const n0 = S.proy.length, v = f(c, r, o, R, jug), t = tabla(c); let k = null; if (r.anim !== 'ataque') for (const q in r.cds) if (r.cds[q] > (a[q] || 0) + 0.3) { k = q; break; }
    if (!k) { r.nB = (r.nB || 0) + 1; const F = t.f.vivaz; if (r.nB % 10 === 0) { if (F && S.proy.length > n0) { S.proy[S.proy.length - 1].mult *= F === 2 ? 8 : 4; dice(c, 'Vivaz'); } if (t.u.eco && r.ult && lanzaHab(c, r.ult.d, r.ult.rg, t.u.eco)) diceU(c, 'eco'); } return v; }
    const d = HABS[elemDe(c)].find((x) => x.k === k), rg = rangoHab(c, k); if (C.G === 7) r.cds[k] *= 2; if (C.G === 9) { const j = S.enemigos.find((e) => e.c.jefe && e.c.vida > 0); if (j) j.escudo = (j.escudo || 0) + st(j.c).vida * 0.004; }
    if (d && d.mult) { r.ult = { d, rg }; if (RASGO_TIPO[elemDe(c)] && RASGO_TIPO[elemDe(c)].aturde) for (const e of R) if (e.gcd >= 1.19) e.atHasta = T + 1.2; /* aturdidos por el rayo */ const id = E.equipo[E.equipo.indexOf(c.id) + 1], s = id != null && E.cr[id]; if (s && s.vida > 0 && !RT(id).banco) { const w = FU(s, 'orquesta'); if (w && lanzaHab(s, d, rg, w)) diceU(s, 'orquesta'); } }
    return v; }; }
  { const f = curar; curar = function (c, n) {
    if (!C.on || !mio(c) || !E.equipo.includes(c.id)) return f(c, n); if (S.fase === 'andar' && pactoP() === 0) return; if (C.G === 4 && guarida()) n *= 0.5; if (LZ('agua-planta')) n *= 1.3;
    const v = S.fase === 'combate' && c.vida > 0 ? FU(c, 'savia') : 0; if (!v) return f(c, n); const V = st(c).vida, sobra = c.vida + n - V, r = RT(c.id), tope = V * v; f(c, n); if (sobra > 0 && (r.escudo || 0) < tope) r.escudo = Math.min(tope, (r.escudo || 0) + sobra); }; }
  { const f = muereEnemigo; muereEnemigo = function (e) { const q = e && e.dot, r = f(e); if (!C.on || !q || !(q.v > 0) || S.fase !== 'combate') return r; let w = 0, c = null; for (const id of E.equipo) { const x = E.cr[id], v = x.vida > 0 && !RT(id).banco ? FU(x, 'farol') : 0; if (v > w) { w = v; c = x; } }
    if (!w) return r; let n = 0; for (const s of S.enemigos) if (s !== e && s.c.vida > 0 && !(s.dot && s.dot.t > 0 && s.dot.v > q.v * w)) { s.dot = { ...q, v: q.v * w, t: Math.max(0, q.t) + 6 }; n++; } if (n) diceU(c, 'farol'); return r; }; }
  { const f = skillsDe; skillsDe = function (c) { if (c.salvaje && guarida()) return f(c).filter((x) => !x.d.esc); /* en las Guaridas el jefe no se protege por su cuenta: con uno cada 10 s, un combate justo no acababa nunca (hasta un cuarto de hora) */ const L = f(c); return C.P === 5 && mio(c) && !S.duelo ? L.slice(0, 2) : L; }; }
  { const f = victoria; victoria = function () { if (pactoP() !== 0) return f(); const v = E.equipo.map((id) => [E.cr[id], E.cr[id].vida]), r = f(); for (const [c, x] of v) if (x > 0) c.vida = Math.min(x, st(c).vida); return r; }; } // el pacto de no curarse entre salas
  { const f = entrarSala; entrarSala = function (cel) { const r = f.apply(this, arguments); if (pactoP() === 4 && S.fase === 'combate' && S.enemigos.length && !S.enemigos.some((e) => e.c.jefe)) { const o = S.enemigos[S.enemigos.length - 1], c = { ...o.c, _v: null, _s: null }; c.vida = st(c).vida; S.enemigos.push({ ...o, c, n: 50 + S.enemigos.length, tAtq: o.tAtq + 0.25, cds: {} }); } return r; }; }
  { const f = dibujarEnte; dibujarEnte = function (c, r, jug) { if (jug && r.banco) return; return f(c, r, jug); }; } // el que espera fuera no se dibuja en la fila
  { const f = generarMazmorra; generarMazmorra = function (prof) { if (!window.MOVIL || E.dif !== 3 || prof < 200) return f(prof); const s = salasTope; salasTope = Math.min(s, SALAS_A); try { return f(prof); } finally { salasTope = s; } }; } // en el Abismo, fases más cortas

  // ---------- Guaridas ----------
  /* Tan duro como el jefe de acto más duro hasta el acto que la abre (cada dificultad empieza más floja que como acaba la anterior), y algo más. Sale de las cuentas de siempre, así sigue al equilibrio del juego; la especie no cuenta (base media), que hay bichos con el doble de vida que otros. */
  let media = null;
  function jefeG(i) {
    const G = GUARIDAS[i - 1], B = LINEAS[G.ln].base, e = LINEAS[G.ln].formas.length - 1, d0 = E.dif, p0 = E.prof, q = { linea: G.ln, salvaje: true, jefe: true, forzarEtapa: e, hab: {}, eq: {} }; let s = null, nv = 1, v = 0, at = 0;
    if (!media) { const L = Object.values(LINEAS).filter((l) => l.formas.length > 2), m = (k) => L.reduce((a, l) => a + l.base[k], 0) / L.length; media = { vida: m('vida'), atq: m('atq') }; } const igual = (k) => (media[k] * ETAPA_MULT[2]) / (B[k] * ETAPA_MULT[e]);
    try { for (let n = G.a - 4; n <= G.a; n++) { E.dif = Math.floor(n / 10); E.prof = (n % 10) * PLANTAS_POR_ZONA + PLANTAS_POR_ZONA - 1; nv = nivelProf(E.prof) + 2; s = stats({ ...q, nivel: nv }); v = Math.max(v, s.vida); at = Math.max(at, s.atq); } } finally { E.dif = d0; E.prof = p0; }
    const c = { ...q, nivel: nv, fijas: { ...s, vida: Math.round(v * igual('vida') * VIDA_G * (G.k || 1) * (1 + 0.08 * vic(i))), atq: at * igual('atq') * ATQ_G } }; c.vida = c.fijas.vida; return c;
  }
  function entra(i) {
    if (NOV.ocupado() || S.grieta || !abierta(i)) return false; if (vic(i)) { if (!(E.materiales.llave > 0)) { aviso('Te falta una llave. Se fabrican con fragmentos de alma', '#ffd36b'); return false; } E.materiales.llave--; E.llaveEnUso = 1; } /* la primera victoria es gratis; después, una llave que vuelve si pierdes */
    const G = GUARIDAS[i - 1], c = jefeG(i), k = c.linea + ':' + etapaDe(c); if (!E.dex[k]) E.dex[k] = 1; S.duelo = { maz: 'jefe', guar: i, nombre: nomG(i), nivelMaz: 1, elo: 0, jefeLinea: G.ln, equipo: [] }; S.dueloCamino = false; S.prop = S.paso = null; S.verJardin = false;
    for (const id of E.equipo) { const x = E.cr[id]; x.vida = st(x).vida; } abrirPanel(false); S.fundido = 1; limpiarEstados(); S.nComb = (S.nComb || 0) + 1; S.proy = []; S.atasco = null;
    S.enemigos = [{ c, n: 90, x: AN / 2 + 300, yaw: 0, flash: 0, anim: null, tAnim: 0, tAtq: 0.7, tH1: 5, tH2: 9, ko: 0, entra: 1, cds: {} }]; if (i === 1) S.enemigos[0].escudo = c.vida * 0.05; S.fase = 'combate'; S.t = 0; precargaCombate(); efe('guarida'); if (TURBO === 1 && window.cartel) cartel({ son: '', tit: nomG(i), sub: G.r, col: ELEMENTOS[elemDe(c)].color, forma: formaDe(c) }, 250); return true;
  }
  const casillaU = (u, sub) => extra('unico', rutaU(u), u.n, { prio: 3, r: 9, col: '#ffb52b', sub, lineas: [u.x(valU(u))] });
  function ganaU(k) { if (tengoU(k)) return; E.uni[k] = 0; verStats++; sigueEquipo(); sucio = true; }
  { const f = finDuelo; finDuelo = function (gano) {
    const i = guarida(), j = S.duelo; if (!i) return f(gano); quitaBanco(); C.n = -1; C.G = 0;
    if (!gano) { const ll = E.llaveEnUso; if (ll) E.materiales.llave = (E.materiales.llave || 0) + 1; E.guarF[i] = NOV.actoN(); return cierra(ll ? 'Has perdido. Recuperas la llave' : 'Has perdido. Vuelve cuando seas más fuerte'); }
    const v = (E.guar[i] = vic(i) + 1), dos = UNICOS.filter((u) => u.g === i), u = dos.find((x) => x.v === v); delete E.guarF[i]; verStats++;
    if (!u && v !== 8) { j.nivelMaz = 2 * (NOV.gradoActo(Math.min(39, NOV.actoN())) - 2); return f(gano); } /* las demás victorias, lo de siempre: el jefe se une a ti o deja un anillo o un colgante */
    contar('kills'); for (const x of dos) if (x === u) ganaU(x.k); cierra(); efe(u ? 'unico' : 'despierta'); const da = () => abrePremio(null, { r: 9, col: '#ffc83d', tit: u ? '¡Pieza única!' : '¡Han mejorado!' }, [], (u ? [u] : dos).map((x) => casillaU(x, u ? 'Única' : 'Ahora vale más'))); if (TURBO > 1) da(); else setTimeout(da, 600);
    if (u && TURBO === 1) setTimeout(() => { const c = E.cr[E.uni[u.k]]; aviso(c ? `${u.n}: lo lleva ${nombreDe(c)}` : `${u.n} te espera en Reliquias`, '#ffe08a'); }, 5200); if (v === 1 && i < 10 && abierta(i + 1) && TURBO === 1) setTimeout(() => aviso(`Se abre la ${nomG(i + 1)}`, '#ffd36b'), 8600); }; }
  /* Salir a medias: como perder, pero sin que la guía deje de proponerla. Un combate muy igualado puede durar minutos. */
  function sal() { if (!guarida()) return false; const ll = E.llaveEnUso; if (ll) E.materiales.llave = (E.materiales.llave || 0) + 1; quitaBanco(); C.n = -1; C.G = 0; cierra(ll ? 'Has salido. Recuperas la llave' : 'Has salido de la Guarida'); return true; }
  function cierra(txt) { E.llaveEnUso = 0; S.duelo = null; limpiarEstados(); for (const id of E.equipo) { const c = E.cr[id]; c.vida = st(c).vida; } sigueFase(); sucio = true; if (txt) aviso(txt, '#ffb070'); }

  // ---------- traspaso de habilidades a otro tipo ----------
  const costeT = (a, b) => (elemDe(a) === elemDe(b) ? 0 : Math.ceil(runasEn(a) / 25)), puedeT = (a, b) => elemDe(a) === elemDe(b) || on('traspaso'); /* al mismo tipo, gratis como siempre; a otro, polvo de romper piezas */
  function traspasa(a, b) { const n = costeT(a, b); if (!puedeT(a, b) || !gastaPolvo(n)) return false; cambiaHab(a, b); if (n) { efe('traspaso'); E.traspasos = (E.traspasos || 0) + 1; } return true; }

  // ---------- familias ----------
  function ponFam(it, f) { const q = / \+\d+$/.exec(it.nombre), suf = q ? q[0] : '', base = suf ? it.nombre.slice(0, -suf.length) : it.nombre, i = base.lastIndexOf(' '), pieza = famDe(it) && i > 0 ? base.slice(0, i) : base; it.nombre = `${pieza} ${concuerda(pieza, f)}${suf}`; verStats++; sucio = true; }
  function cambiaFam(it, f) { if (!it || famDe(it) === f || !gastaPolvo(POLVO_FAM)) return false; const L = E.equipo.map((id) => [E.cr[id], { ...tabla(E.cr[id]).f }]); ponFam(it, f); if (L.some(([c, a]) => (tabla(c).f[f] || 0) > (a[f] || 0))) efe('familia'); return true; }
  /* La familia que más le haría ganar a un Kizuna con lo que lleva y lo que hay en la mochila, o null si no compensa. */
  function mejorConj(c) {
    if (!on('fam3')) return null; const base = valF(c.eq, c); let m = null; for (const f of CLAVES_F) { const L = TIP6.map((t) => { const a = c.eq[t]; if (famDe(a) === f) return { t, it: a, g: 1 }; let b = null; for (const it of E.inv) if (it.tipo === t && (it.nivel || 1) <= c.nivel && famDe(it) === f) { const g = 1 + gana0(it, c); if (!b || g > b.g) b = { t, it, g }; } return b; }).filter(Boolean).sort((a, b) => b.g - a.g);
      for (const n of on('fam6') ? [3, 6] : [3]) { if (L.length < n) continue; const X = L.slice(0, n), eq = { ...c.eq }; let v = 1; for (const x of X) { v *= x.g; eq[x.t] = x.it; } v *= valF(eq, c) / base; if (v > 1.02 && (!m || v > m.v)) m = { f, n, v, L: X.filter((x) => c.eq[x.t] !== x.it).map((x) => x.it) }; } }
    return m && m.L.length ? m : null; }
  function ponConj(c, m) { for (const it of m.L) equipar(c, it); efe('familia'); aviso(`${nombreDe(c)} completa la familia ${FAMILIAS[m.f].n}`, FAMILIAS[m.f].col); }
  { const f = equipar; let den = 0; equipar = function (c, it) { if (den || !on('fam3') || !it || !TIP6.includes(it.tipo)) return f(c, it); const n0 = gradoF(cuentaF(c.eq)[famDe(it)] || 0), r = f(c, it), q = famDe(it), n1 = q ? gradoF(cuentaF(c.eq)[q] || 0) : 0; if (n1 > n0 && TURBO === 1 && E.equipo.includes(c.id)) { efe('familia'); setTimeout(() => aviso(`${nombreDe(c)}: familia ${FAMILIAS[q].n}. ${n1 === 2 ? FAMILIAS[q].b : FAMILIAS[q].a}`, FAMILIAS[q].col), 900); } return r; }; }

  // ---------- Pactos del Abismo ----------
  const ofrece = () => { const A = E.abismo; if (!A.of) { A.of = [0, 1, 2].map((i) => (3 * A.n + i) % 8); sucio = true; } return A.of; };
  function eligeP(i) { const A = E.abismo; if (!on('pactos') || A.p != null || !ofrece().includes(i)) return false; A.p = i; A.q = 0; A.of = null; C.n = -1; verStats++; sucio = true; efe('pacto'); return true; }
  function dejaP() { const A = E.abismo; if (A.p == null) return false; A.p = null; A.q = 0; C.n = -1; verStats++; sucio = true; return true; } /* sin premio; vuelven a salir los mismos tres. Sin esto, un equipo que no llega a los 60 segundos se quedaba parado */
  function premiaP(i) {
    const A = E.abismo; if (i === 0) A.reli += 3; else if (i === 3) A.dano++; else if (i === 7) A.vida++;
    if (i === 2) { const g = GUARIDAS.map((_, k) => k + 1).filter((k) => vic(k) > 0 && vic(k) < 8).sort((a, b) => vic(b) - vic(a))[0]; if (g) { E.guar[g] = 8; for (const u of UNICOS) if (u.g === g) ganaU(u.k); } else A.dano++; } /* si ya están todos mejorados, un 1 % de daño */
    verStats++; sucio = true; const uno = (t, sub) => [extra('pacto', ICO_SVG[PACTOS[i].ico] || PACTOS[i].ico, t, { prio: 2, r: 8, col: '#c04a5a', sub })];
    const x = i === 1 ? DA.mat('llave', 5) : i === 5 ? DA.runas(40) : i === 6 ? (() => { const Z = paraCambios(); E.huevos.push(prepararHuevo({ linea: elige(Z), t: 3600, brilla: 1 })); return [extra('huevo', ICO_SVG.huevo, 'Huevo brillante', { prio: 2, r: 8, col: '#d9a02a', sub: 'Nace en el jardín' })]; })() : i === 4 ? [] : uno(PACTOS[i].p, 'Para siempre'), obj = i === 4 ? NOV.piezasFlojas(1, nivelProf(E.prof) + 4, 9) : [];
    A.debe = obj.length ? obj : null; const da = () => { A.debe = null; abrePremio(null, { r: 8, col: '#ff8a7a', tit: '¡Pacto cumplido!' }, obj, x); }; if (TURBO > 1) da(); else setTimeout(da, 1500); } /* debe: si se cierra el juego en ese segundo y medio, se entrega al volver */
  if (E.abismo.debe) for (const it of E.abismo.debe.splice(0)) aMochila(it);
  { const f = premioFase; premioFase = function (d) { const r = f(d), A = E.abismo; if (A.p != null && E.dif === 3 && d >= FASE_P() && window.MOVIL && ++A.q >= DURA_P) { const i = A.p; A.p = null; A.q = 0; A.n++; premiaP(i); } return r; }; }

  // ---------- pantallas ----------
  const icoU = (u, cl) => h('span', { class: 'u-ico' + (tengoU(u.k) ? (despierto(u) ? ' desp' : '') : ' no') + (cl ? ' ' + cl : '') }, h('img', { src: rutaU(u), alt: '' })), retG = (i) => { const L = LINEAS[GUARIDAS[i - 1].ln]; return h('img', { src: `sprites-hd-w/perfil/${GUARIDAS[i - 1].ln}-${L.formas.length}.webp`, alt: '' }); }, colG = (i) => ELEMENTOS[LINEAS[GUARIDAS[i - 1].ln].elem].color;
  const PEST_U = [['reli', 'Reliquias', () => NOV.huecosR() > 0, () => NOV.verReliquias()], ['uni', 'Únicos', () => on('uni'), () => verUnicos()], ['laz', 'Lazos', () => on('lazos'), () => verLazos()], ['fam', 'Familias', () => on('fam3'), () => verFamilias()]];
  const pestU = (k) => { const L = PEST_U.filter((q) => q[2]()); return L.length < 2 ? null : h('div', { class: 'u-pest' }, L.map((q) => h('button', { class: q[0] === k ? 'activo' : '', 'data-p': q[0], onclick: () => { if (q[0] !== k) q[3](); } }, q[1]))); };
  const pie = (cerrar, ...b) => h('div', { class: 'fo-bot' }, ...b, h('button', { 'data-a': 'cerrar', onclick: () => { cerrar(); if (panelAbierto) pintarPanel(); } }, 'Cerrar'));
  const puntos = (v) => h('div', { class: 'u-puntos' }, Array.from({ length: 8 }, (_, i) => h('i', { class: (i < v ? 'on' : '') + (i === 0 || i === 3 ? ' pieza' : i === 7 ? ' fin' : '') })));
  let selU = null, selF = null;
  function verUnicos(k) {
    if (k) selU = k; if (!selU) selU = Object.keys(E.uni)[0] || 'rompe'; sigueEquipo();
    hoja('de-uni u-hoja', (otra, cerrar) => { const u = deU[selU], ya = tengoU(u.k), v = vic(u.g), N = huecosU(), solo = ya && E.uni[u.k] === E.equipo[0] && u.p === 2;
      return [pestU('uni'),
        h('div', { class: 'u-ficha' + (ya ? '' : ' no') }, h('div', { class: 'u-fcab' }, icoU(u, 'gr'), h('div', null, h('b', null, u.n), h('p', null, u.x(valU(u))))),
          ya ? h('div', { class: 'u-quien' }, E.equipo.map((id) => { const c = E.cr[id], P = puestosU(id); return h('button', { class: E.uni[u.k] === id ? 'on' : '', 'data-c': id, onclick: () => { ponU(u.k, id); if (TURBO === 1) sfx('brillo'); otra(); } }, caraN(c, 'gr'), h('span', null, Array.from({ length: N }, (_, i) => h('i', { class: P[i] ? 'on' : '' })))); }), h('small', null, solo ? 'Va el primero: no tiene a nadie delante' : N > 1 ? `Cada uno lleva hasta\u00a0${N}` : 'Cada uno lleva uno'))
            : h('div', { class: 'u-donde' }, h('span', null, nomG(u.g), h('small', null, u.v === 1 ? 'Con la primera victoria' : 'Con 4 victorias')), abierta(u.g) ? h('button', { class: 'u-ir', onclick: () => verGuarida(u.g) }, 'Ir') : h('small', null, fase1(GUARIDAS[u.g - 1].a))),
          ya ? h('div', { class: 'u-mejora' }, puntos(Math.min(8, v)), h('small', null, despierto(u) ? 'Mejorado' : 'Con 8 victorias, mejora')) : null),
        h('div', { class: 'n-lista u-rej5' }, UNICOS.map((x) => { const c = E.cr[E.uni[x.k]]; return h('button', { class: 'u-una' + (x.k === selU ? ' sel' : '') + (c && E.equipo.includes(c.id) ? ' puesto' : ''), 'data-u': x.k, onclick: () => { selU = x.k; otra(); } }, icoU(x), c && E.equipo.includes(c.id) ? h('img', { class: 'u-cara', src: carita(c), alt: '' }) : null); })), pie(cerrar)]; });
  }
  const carita = (c) => { const f = formaDe(c); return `sprites-hd-w/perfil/${f._linea}-${(f._idx || 0) + 1}.webp`; };
  function verLazos() { hoja('de-laz u-hoja', (otra, cerrar) => { const L = lazosYa(), n = Object.keys(E.lazos).length; return [pestU('laz'), h('p', { class: 'u-nota' }, 'Lleva a la vez dos tipos vecinos. ', n < 10 ? h('b', null, 'Cada Lazo nuevo da una piedra') : ''),
    h('div', { class: 'n-lista u-lazos' }, CLAVES_L.map((k) => { const [a, b] = k.split('-'), q = LAZOS[k]; return h('div', { class: 'u-lazo' + (L[k] ? ' on' : E.lazos[k] ? '' : ' no'), 'data-l': k, style: `--a:${ELEMENTOS[a].color};--b:${ELEMENTOS[b].color}` }, h('span', { class: 'u-par' }, icoN(icoTipo(a), ''), icoN(icoTipo(b), '')), h('span', { class: 'u-lt' }, h('b', null, q[0]), h('small', null, q[1])), L[k] ? h('em', null, 'Activo') : E.lazos[k] ? null : h('em', { class: 'nuevo' }, icoN(`iconos/piedras/${a}.png`, ''))); })), pie(cerrar)]; }); }
  function verFamilias(id) {
    if (id && E.cr[id]) selF = id; if (!E.equipo.includes(selF)) selF = E.equipo.includes(selId) ? selId : E.equipo[0];
    hoja('de-fam u-hoja', (otra, cerrar) => { const c = E.cr[selF], n = cuentaF(c.eq), seis = on('fam6'), m = mejorConj(c), L = [...CLAVES_F].sort((a, b) => (n[b] || 0) - (n[a] || 0));
      return [pestU('fam'), h('div', { class: 'u-quien fam' }, E.equipo.map((x) => h('button', { class: x === selF ? 'on' : '', 'data-c': x, onclick: () => { selF = x; otra(); } }, caraN(E.cr[x], 'gr'), h('span', null, Object.keys(tabla(E.cr[x]).f).map((f) => h('i', { class: 'on', style: `background:${FAMILIAS[f].col}` })))))),
        seis ? null : h('p', { class: 'u-nota fam' }, `Con 3 piezas ya cuenta. Con 6, desde ${fase1(ABRE.fam6)}`), h('div', { class: 'n-lista u-fams' }, L.map((f) => { const F = FAMILIAS[f], q = Math.min(6, n[f] || 0), g = gradoF(q); return h('div', { class: 'u-fam' + (g ? ' on' : ''), 'data-f': f, style: `--fam:${F.col}` }, h('div', { class: 'u-fn' }, h('b', null, F.n), h('div', { class: 'u-pips' }, Array.from({ length: 6 }, (_, i) => h('i', { class: (i < q ? 'on' : '') + (i === 2 || i === 5 ? ' corte' : '') })))), h('div', { class: 'u-fb' }, h('span', { class: q >= 3 ? 'si' : '' }, h('i', null, '3'), F.a), h('span', { class: g === 2 ? 'si' : seis ? '' : 'cerrado' }, h('i', null, '6'), F.b, seis ? null : icoN('candado', '')))); })),
        pie(cerrar, m ? h('button', { class: 'principal', 'data-a': 'conj', onclick: () => { ponConj(c, m); otra(); } }, `Ponerle la ${FAMILIAS[m.f].n}`) : null)]; });
  }
  /* Cambiar la familia de una pieza (Cubo, Mejorar). */
  function verCambio(it) { let f = famDe(it); const f0 = f; hoja('de-cam', (otra, cerrar) => [h('div', { class: 'r-cab' }, h('b', null, 'Cambiar la familia'), h('span', { class: 'u-polvo' }, icoN('iconos/materiales/polvo.png', ''), fmt(polvoHay()))), h('p', { class: 'u-nota' }, it.nombre),
    h('div', { class: 'u-ocho' }, CLAVES_F.map((k) => h('button', { class: k === f ? 'on' : '', 'data-f': k, style: `--fam:${FAMILIAS[k].col}`, onclick: () => { f = k; otra(); } }, h('b', null, FAMILIAS[k].n), h('small', null, FAMILIAS[k].a)))),
    h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar'), h('button', { class: 'principal', 'data-a': 'cambiar', disabled: f === f0 || polvoHay() < POLVO_FAM, onclick: () => { if (cambiaFam(it, f)) { if (TURBO === 1) sfx('nivel'); cerrar(); pintarPanel(); } } }, f === f0 ? 'Elige otra' : polvoHay() < POLVO_FAM ? `Faltan ${POLVO_FAM - polvoHay()}` : 'Cambiar', f === f0 ? null : icoN('iconos/materiales/polvo.png', ''), f === f0 ? null : String(POLVO_FAM)))]); }
  function verGuarida(i) {
    const G = GUARIDAS[i - 1], c = jefeG(i), el = elemDe(c); hoja('de-guar', (otra, cerrar) => { const v = vic(i), ll = E.materiales.llave || 0, falta = v > 0 && !ll, buenos = Object.keys(ELEMENTOS).filter((k) => multElemento(k, el) > 1);
      return [h('div', { class: 'u-gcab', style: `--ct:${ELEMENTOS[el].color}` }, h('span', { class: 'u-gran' }, retG(i)), h('div', null, h('b', null, nomG(i)), h('span', { class: 'u-bien' }, h('small', null, 'Es'), icoN(icoTipo(el), ''), buenos.length ? [h('small', null, 'Van bien'), buenos.map((k) => icoN(icoTipo(k), ''))] : null))),
        h('p', { class: 'u-regla' }, G.r), UNICOS.filter((u) => u.g === i).map((u) => h('div', { class: 'u-prem' + (tengoU(u.k) ? ' ya' : '') }, icoU(u), h('span', null, h('b', null, u.n), h('small', null, u.x(valU(u)))), h('em', null, tengoU(u.k) ? 'Tuyo' : u.v === 1 ? '1.ª' : '4.ª'))),
        h('div', { class: 'u-mejora' }, puntos(Math.min(8, v)), h('small', null, v >= 8 ? `Mejorados · ${v} victorias` : 'Con 8, mejoran los dos')),
        h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar'), h('button', { class: 'principal', 'data-a': 'entrar', disabled: falta || NOV.ocupado(), onclick: () => { cerrar(); entra(i); } }, falta ? 'Te falta una llave' : NOV.ocupado() ? 'Termina el combate' : 'Entrar', falta || NOV.ocupado() ? null : v ? [icoN('iconos/materiales/llave.png', ''), '1'] : h('small', null, 'gratis')))]; });
  }
  function tarjetaG() {
    const M = E.materiales, fr = fragLlave(), al = M.alma || 0; return h('div', { class: 'maz u-guar', style: '--ct:#ffb04a' }, icoN('uGuar', 'maz-ico'), h('b', { style: 'color:#ffd98a' }, 'Guaridas'), h('small', { class: 'tenue' }, 'Diez jefes, cada uno con su regla y dos piezas únicas'),
      h('div', { class: 'u-rej' }, GUARIDAS.map((G, j) => { const i = j + 1, ab = abierta(i), v = vic(i); return h('button', { class: 'u-jefe' + (ab ? (v >= 8 ? ' oro' : v ? ' ya' : ' nueva') : ' no'), 'data-g': i, style: `--ct:${colG(i)}`, onclick: () => (ab ? verGuarida(i) : aviso(NOV.actoN() < G.a ? `Se abre en ${fase1(G.a)}` : `Gana antes la ${nomG(i - 1)}`, '#ffd36b')) }, retG(i), h('small', null, ab ? (v ? `${Math.min(v, 8)}/8` : 'Nueva') : icoN('candado', ''))); })),
      h('div', { class: 'u-llave' }, h('span', null, icoN('iconos/materiales/llave.png', ''), h('b', null, M.llave || 0), h('small', null, (M.llave || 0) === 1 ? 'llave' : 'llaves')), h('span', null, icoN('iconos/materiales/alma.png', ''), h('b', null, `${al}/${fr}`)), h('button', { disabled: al < fr, 'data-a': 'llave', onclick: () => { fabricarLlave(); pintarPanel(); } }, 'Hacer llave')));
  }
  function verPactos() { let sel = null, seguro = false; hoja('de-pacto', (otra, cerrar) => { const A = E.abismo, P = A.p != null && PACTOS[A.p]; return [h('div', { class: 'fo-cab' }, h('div', { class: 'n-gran' }, icoN('uPacto', '')), h('div', null, h('b', null, P ? 'Pacto en marcha' : 'Elige un pacto'), h('small', null, P ? `Fases nuevas: ${A.q} de ${DURA_P}` : `Dura ${DURA_P} fases nuevas y al final da su premio`))),
    (P ? [A.p] : ofrece()).map((i) => h('button', { class: 'u-pacto' + (sel === i || P ? ' on' : ''), 'data-i': i, onclick: () => { if (!P) { sel = i; otra(); } } }, icoN(PACTOS[i].ico, ''), h('span', null, h('b', null, PACTOS[i].t), h('small', null, PACTOS[i].p)))), h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar'), P ? h('button', { 'data-a': 'dejar', class: seguro ? 'peligro' : '', onclick: () => { if (A.q && !seguro) { seguro = true; otra(); return; } dejaP(); sel = null; seguro = false; otra(); if (panelAbierto) pintarPanel(); } }, seguro ? `Perder ${A.q} ${A.q === 1 ? 'fase' : 'fases'}` : 'Dejarlo') : h('button', { class: 'principal', 'data-a': 'elegir', disabled: sel == null, onclick: () => { if (eligeP(sel)) { cerrar(); aviso(`Pacto: ${PACTOS[sel].t[0].toLowerCase() + PACTOS[sel].t.slice(1)}`, '#ff9a8a'); if (panelAbierto) pintarPanel(); } } }, 'Elegir'))]; }); }
  // Mapa: las Guaridas ocupan el sitio de la antigua Guarida del Jefe; y, cuando se abren, el pacto.
  { const f = pMapa; pMapa = function () { const r = f(); if (!window.MOVIL) return r; const m = r.find((x) => x && x.classList && x.classList.contains('mazs')); if (m && on('uni') && m.children.length === 3 && !m.querySelector('.n-grieta')) { m.lastElementChild.remove(); m.prepend(tarjetaG()); }
    if (!m && on('pactos') && E.dif === 3) { const A = E.abismo, P = A.p != null && PACTOS[A.p], i = r.findIndex((x) => x && x.classList && x.classList.contains('subtabs')); r.splice(i + 1, 0, h('button', { class: 'u-fila-pacto' + (P ? '' : ' nueva'), 'data-a': 'pacto', onclick: verPactos }, icoN('uPacto', ''), h('span', null, P ? P.t : 'Elige un pacto'), P ? h('b', null, `${A.q}/${DURA_P}`) : null)); } return r; }; }
  // Kizuna: una fila con lo que lleva activo, y una estrella en la ranura de cada único.
  const actF = (c) => Object.keys(tabla(c).f), chip = (ico, t, k, al, cl) => h('button', { class: 'u-chip' + (cl ? ' ' + cl : ''), 'data-p': k, onclick: al }, icoN(ico, ''), h('span', null, t));
  { const f = pEquipo; pEquipo = function () { const r = f(); if (!window.MOVIL || !on('lazos')) return r; const i = r.findIndex((x) => x && x.classList && x.classList.contains('equipo3')), c = E.cr[selId]; if (i < 0 || !c) return r; sigueEquipo(); const T1 = [], en = E.equipo.includes(c.id), P = puestosU(c.id);
    if (on('uni') && Object.keys(E.uni).length) T1.push(chip('uUnico', en ? `Únicos ${P.length}/${huecosU()}` : 'Únicos', 'uni', () => verUnicos(P[0]), P.length ? 'on' : '')); { const L = Object.keys(lazosYa()); T1.push(chip('uLazo', L.length > 1 ? `${L.length} Lazos` : L.length ? LAZOS[L[0]][0] : 'Lazos', 'laz', verLazos, L.length ? 'on' : '')); }
    if (on('fam3')) { const F = en ? actF(c) : []; T1.push(chip('uFam', F.length ? F.map((x) => FAMILIAS[x].n).join(' y ') : 'Familias', 'fam', () => verFamilias(c.id), F.length ? 'on' : '')); }
    r.splice(i + 1, 0, h('div', { class: 'u-tira n' + T1.length }, T1)); const eq = r.map((x) => x && x.querySelector && x.querySelector('.eq2:not(.datos2)')).find(Boolean); if (eq && en) for (const k of P) { const o = eq.children[Object.keys(TIPOS_OBJ).indexOf(deU[k].t)]; if (o) { o.classList.add('u-con'); o.append(h('img', { class: 'u-estrella', src: ICO_SVG.uUnico, alt: '' })); } } return r; }; }
  { const f = verObjeto; verObjeto = function (it, c, donde) { const r = f.apply(this, arguments), caja = [...document.querySelectorAll('.ficha-obj')].pop(); if (!window.MOVIL || !caja) return r; const antes = caja.querySelector('.fo-bot'), q = famDe(it);
    if (q && on('fam3')) { const F = FAMILIAS[q], eq = donde === 'eq' ? c.eq : { ...c.eq, [it.tipo]: it }, n = cuentaF(eq)[q] || 0, g = gradoF(n); antes.before(h('div', { class: 'u-lin', style: `--fam:${F.col}` }, h('i', { class: 'u-pto' }), h('span', null, h('b', null, `Familia ${F.n}: ${n} de ${n > 3 && on('fam6') ? 6 : 3}`), h('small', null, n > 3 && on('fam6') ? F.b : F.a)), g ? h('em', null, 'Activa') : null)); }
    if (donde === 'eq') { const k = puestosU(c.id).find((x) => deU[x].t === it.tipo); if (k) antes.before(h('button', { class: 'u-lin u-luni', onclick: () => verUnicos(k) }, icoU(deU[k]), h('span', null, h('b', null, deU[k].n), h('small', null, deU[k].x(valU(deU[k])))))); } return r; }; }
  { const f = iconoObjeto; iconoObjeto = function (it) { const n = f(it), q = on('fam3') && famDe(it); if (q && n && n.dataset) n.dataset.fam = q; return n; }; } // un punto del color de su familia en la casilla (unicos.css)
  { const f = pCubo; pCubo = function () { const r = f(); if (!window.MOVIL || !on('fam3') || cuboModo !== 'nivel') return r; const it = [...Object.values(E.cr).flatMap((c) => Object.values(c.eq || {})), ...E.inv, ...E.arcon].find((o) => o && o.id === mejSel && TIP6.includes(o.tipo)), z = it && r.flat(3).map((x) => x && x.querySelector && (x.classList.contains('kc-mej') ? x : x.querySelector('.kc-mej'))).find(Boolean); if (!z || z.classList.contains('vacia')) return r;
    const q = famDe(it); z.append(h('button', { class: 'u-cambia', 'data-a': 'familia', style: `--fam:${q ? FAMILIAS[q].col : '#8a7ab8'}`, onclick: () => verCambio(it) }, h('i', { class: 'u-pto' }), h('span', null, q ? `Familia ${FAMILIAS[q].n}` : 'Sin familia'), h('b', null, 'Cambiar'))); return r; }; }
  // La regla de la Guarida (y el tiempo que queda) a la vista mientras se lucha.
  { let hud = null; setInterval(() => { if (!window.MOVIL) return; document.body.classList.toggle('u-fam-on', on('fam3')); const i = guarida(), P = !i && C.P === 6 && S.fase === 'combate' && !S.duelo && !S.verJardin, si = (i || P) && !panelAbierto && !window.escenaViva /* el cartel de entrada ya dice la regla */ && S.fase === 'combate'; if (!si) { if (hud) { hud.remove(); hud = null; } return; } if (!hud) { hud = h('div', { id: 'uRegla' }, h('span'), h('button', { onclick: sal }, 'Salir')); document.body.append(hud); } const t = C.tl ? `${Math.max(0, Math.ceil(C.tl - S.t))} s` : ''; const x = i && i !== 10 ? GUARIDAS[i - 1].r : t ? `Te quedan ${t}` : ''; if (hud.firstChild.textContent !== x) hud.firstChild.textContent = x; hud.classList.toggle('sale', i > 0 && S.t > 15) /* si va para largo, se puede salir */; hud.classList.toggle('bajo', !i); hud.classList.toggle('poco', !!C.tl && C.tl - S.t < 15); }, 200); }

  // ---------- logros ----------
  NOV.LOGROS.push(
    { k: 'lazos', ico: 'uLazo', t: (n) => (n === 1 ? 'Descubre un Lazo' : `Descubre ${n} Lazos`), v: () => Object.keys(E.lazos).length, m: [1, 3, 6, 10], si: () => on('lazos') },
    { k: 'guar', ico: 'uGuar', t: (n) => (n === 1 ? 'Gana en una Guarida' : `Gana en ${n} Guaridas distintas`), v: () => GUARIDAS.filter((_, j) => vic(j + 1)).length, m: [1, 3, 6, 10], si: () => on('uni') },
    { k: 'unicos', ico: 'uUnico', t: (n) => (n === 1 ? 'Consigue una pieza única' : `Consigue ${n} piezas únicas`), v: () => Object.keys(E.uni).length, m: [1, 5, 10, 15, 20], si: () => on('uni') },
    { k: 'mejorados', ico: 'uUnico', t: (n) => `Mejora ${n} piezas únicas`, v: () => UNICOS.filter((u) => tengoU(u.k) && despierto(u)).length, m: [2, 8, 14, 20], si: () => UNICOS.some((u) => tengoU(u.k)) },
    { k: 'pactos', ico: 'uPacto', t: (n) => (n === 1 ? 'Cumple un pacto' : `Cumple ${n} pactos`), v: () => E.abismo.n, m: [1, 3, 8, 16], si: () => on('pactos') });

  // ---------- lo próximo, los tutoriales y la pastilla «Siguiente paso» ----------
  NOV.EXTRAS_D.unshift([10, 'Lazos y Traspaso', 'uLazo'], [11, 'Guaridas y piezas únicas', 'uGuar'], [14, 'Familias de piezas', 'uFam'], [26, 'Dos únicos por Kizuna', 'uUnico'], [29, 'Familias de seis piezas', 'uFam'], [36, 'Tres únicos por Kizuna', 'uUnico'], [38, 'Pactos', 'uPacto'], ...GUARIDAS.slice(1).map((G, i) => [G.a, nomG(i + 2), 'uGuar', () => vic(i + 1) > 0])); /* cada Guarida pide haber ganado la anterior: si no, no se anuncia */ NOV.EXTRAS_D.sort((a, b) => a[0] - b[0]); /* si coinciden en un acto, antes lo de aquí */
  const en = (k) => () => panelAbierto && pest === k, senala = (k, s) => () => (panelAbierto && pest === k && $q(s)) || pestBtn(k), /* si lo que se señala aún no está a la vista (menú cerrado o sin repintar), el botón de su menú */ hayT = () => E.equipo.some((id) => { const c = E.cr[id]; return E.caja.some((x) => E.cr[x] && elemDe(E.cr[x]) !== elemDe(c) && runasEn(E.cr[x]) > runasEn(c) + 20 && polvoHay() >= costeT(E.cr[x], c)); });
  const LISTO = { lazos: () => on('lazos'), guarida: () => on('uni') && !vic(1), unico: () => Object.keys(E.uni).length > 0, familias: () => on('fam3'), pactos: () => on('pactos') && E.dif === 3, traspaso: () => on('traspaso') && hayT() };
  for (const [k, n, ico] of [['lazos', 'Lazos', 'uLazo'], ['guarida', 'Guaridas', 'uGuar'], ['unico', 'Piezas únicas', 'uUnico'], ['familias', 'Familias', 'uFam'], ['pactos', 'Pactos', 'uPacto'], ['traspaso', 'Traspaso', 'hab']]) { NOVEDADES[k] = { f: 99999, n, ico, en: () => pestBtn(k === 'guarida' || k === 'pactos' ? 'mapa' : k === 'traspaso' ? 'hab' : 'equipo') }; Object.defineProperty(NIV_DESB, k, { enumerable: false, get: () => 99999 }); REQ_TXT[k] = ''; ORDEN_TUTOS.push(k); }
  Object.assign(TUTOS, {
    lazos: [{ t: '¡Nuevo: Lazos!', d: 'Dos Kizuna de tipos vecinos se ayudan entre sí. Abre tu Kizuna.', el: () => pestBtn('equipo'), hecho: en('equipo') }, { t: 'Lazos', d: 'Aquí ves los diez. Prueba parejas: cada Lazo nuevo da una piedra.', el: senala('equipo', '.u-chip[data-p=laz]'), hecho: () => !!$q('.de-laz'), botonTras: 15 }],
    guarida: [{ t: '¡Nuevo: Guaridas!', d: 'Diez jefes con piezas únicas. Abre el Mapa.', ini: () => { verMaz = true; NOV.tabs(null, null, false); }, el: () => pestBtn('mapa'), hecho: en('mapa') }, { t: 'La primera', d: 'Cada jefe tiene su regla. La primera victoria es gratis. Tócalo.', el: senala('mapa', '.u-jefe.nueva'), hecho: () => !!$q('.de-guar'), botonTras: 15 }],
    unico: [{ t: '¡Tu primera pieza única!', d: 'Va encima de la pieza normal. Abre tu Kizuna.', el: () => pestBtn('equipo'), hecho: en('equipo') }, { t: 'Únicos', d: 'Aquí decides quién lo lleva, con un toque.', el: senala('equipo', '.u-chip[data-p=uni]'), hecho: () => !!$q('.de-uni'), botonTras: 15 }],
    familias: [{ t: '¡Nuevo: Familias!', d: 'Tres piezas con el mismo apellido dan un extra. Abre tu Kizuna.', el: () => pestBtn('equipo'), hecho: en('equipo') }, { t: 'Familias', d: 'El punto de color de cada pieza dice cuál es la suya.', el: senala('equipo', '.u-chip[data-p=fam]'), hecho: () => !!$q('.de-fam'), botonTras: 15 }],
    pactos: [{ t: '¡Nuevo: Pactos!', d: 'Juega con una pega durante 20 fases y gana un gran premio. Abre el Mapa.', ini: () => { verMaz = false; NOV.tabs(null, null, false); }, el: () => pestBtn('mapa'), hecho: en('mapa') }, { t: 'Elige uno', d: 'Hay tres. Cuando lo cumplas, vendrán otros.', el: senala('mapa', '.u-fila-pacto'), hecho: () => !!$q('.de-pacto'), botonTras: 15 }],
    traspaso: [{ t: '¡Nuevo: Traspaso!', d: 'Las habilidades ya pueden pasar a otro tipo. Ábrelas.', el: () => pestBtn('hab'), ini: () => { const c = E.equipo.map((id) => E.cr[id]).find((x) => E.caja.some((y) => E.cr[y] && runasEn(E.cr[y]) > runasEn(x) + 20)); if (c) selId = c.id; }, hecho: en('hab') }, { t: 'Traspaso', d: 'Cuesta polvo y no se pierde ninguna runa: se intercambian.', el: senala('hab', '#contenido .traer-runas'), hecho: () => (E.traspasos || 0) > 0 || !panelAbierto, permitir: '#bCerrar, #contenido button', botonTras: 6 }],
  });
  let ultU = 0; { const f = acabarTutorial; acabarTutorial = function () { ultU = Date.now(); return f.apply(this, arguments); }; } { const f = window.novedadLista; window.novedadLista = (k) => (LISTO[k] ? LISTO[k]() && !S.duelo && !S.grieta && Date.now() - ultU > 90000 : f(k)); } // de uno en uno, con minuto y medio de respiro después de cualquier otro tutorial
  const espera = {}, descansa = (k, s) => { espera[k] = Date.now() + s * 1000; }, listo = (k) => (espera[k] || 0) < Date.now();
  { const ya = setInterval(() => { if (!window.GUIA || !GUIA.PASOS) return; clearInterval(ya); const P = GUIA.PASOS, mios = {
      pacto: { menu: 'mapa', ico: () => ICO_SVG.uPacto, mira: () => on('pactos') && E.dif === 3 && E.abismo.p == null && listo('pacto') && { t: 'Elige un pacto' }, n: () => (E.abismo.p != null ? 1 : 0), va: () => { descansa('pacto', 600); if (panelAbierto) abrirPanel(false); verPactos(); } },
      guarida: { menu: 'mapa', ico: () => ICO_SVG.uGuar, mira: () => { if (!on('uni') || !listo('guarida')) return; const i = GUARIDAS.findIndex((G, j) => abierta(j + 1) && !vic(j + 1) && E.guarF[j + 1] !== NOV.actoN()) + 1; if (i) return { g: i, v: 0, t: i === 1 ? 'Entra en la primera Guarida' : `Entra en la ${nomG(i)}` }; if (!(E.materiales.llave > 0)) return; const k = GUARIDAS.map((_, j) => j + 1).filter((j) => abierta(j) && vic(j) && vic(j) < 8 && E.guarF[j] !== NOV.actoN()).sort((a, b) => ((4 - vic(a) + 8) % 8) - ((4 - vic(b) + 8) % 8))[0]; return k && { g: k, v: vic(k), t: `Usa tu llave en la ${nomG(k)}` }; }, n: (p) => (vic(p.g) > p.v ? 1 : 0), vale: (p) => E.guarF[p.g] !== NOV.actoN() && (!p.v || E.materiales.llave > 0), va: (p) => { descansa('guarida', 240); verMaz = true; NOV.tabs(null, null, false); guiaMenu('mapa', `.u-jefe[data-g="${p.g}"]`); } }, /* si la pierdes, no vuelve a pedirla hasta el acto siguiente */
      lazo: { menu: 'equipo', ico: () => ICO_SVG.uLazo, mira: () => { if (!on('lazos') || !listo('lazo') || Object.keys(lazosYa()).length) return; for (const id of E.caja) { const x = E.cr[id]; if (!x) continue; for (const q of E.equipo) { const c = E.cr[q], els = E.equipo.filter((y) => y !== q).map((y) => elemDe(E.cr[y])), k = CLAVES_L.find((w) => { const [a, b] = w.split('-'), e = elemDe(x); return (e === a && els.includes(b)) || (e === b && els.includes(a)); }); if (k && x.nivel >= c.nivel - 6 && potencia(x, c, x.nivel) > 0.85 * potencia(c, c, c.nivel)) return { t: `${nombreDe(x)} haría un Lazo`, x: id }; } } }, n: () => (Object.keys(lazosYa()).length ? 1 : 0), va: () => { descansa('lazo', 1500); if (panelAbierto) abrirPanel(false); verLazos(); } },
      familia: { menu: 'equipo', ico: () => ICO_SVG.uFam, mira: () => { if (!on('fam3') || !listo('familia')) return; for (const id of E.equipo) { const m = mejorConj(E.cr[id]); if (m) return { q: id, f: m.f, t: `Familia ${FAMILIAS[m.f].n} para ${nombreDe(E.cr[id])}` }; } }, n: (p) => (mejorConj(E.cr[p.q] || E.cr[E.equipo[0]]) ? 0 : 1), vale: (p) => E.equipo.includes(p.q), va: (p) => { descansa('familia', 180); if (panelAbierto) abrirPanel(false); verFamilias(p.q); } },
    }, orden = ['evo', 'misiones', 'hueco', 'amistad', 'cofres', 'pacto', 'guarida', 'relevo', 'objetos', 'familia', 'lazo']; const todos = { ...P, ...mios }; for (const k in P) delete P[k]; for (const k of [...orden, ...Object.keys(todos)]) if (todos[k] && !P[k]) P[k] = todos[k]; }, 300); }

  window.UNI = { ABRE, UNICOS, GUARIDAS, LAZOS, FAMILIAS, PACTOS, on, vic, abierta, entra, sal, jefeG, tengo: tengoU, ponU, valU, huecosU, puestosU, repone, sigueEquipo, tabla, lazosYa, famDe, cuentaF, valF, mejorConj, ponConj, cambiaFam, ponFam, costeT, puedeT, traspasa, polvoHay, ofrece, eligeP, dejaP, premiaP, pactoP, pest: pestU, verUnicos, verLazos, verFamilias, verGuarida, verPactos, verCambio, lanzaHab, ganaU, gana0, estado: () => C, reinicia: () => { C.n = -1; }, empieza, reloj };
})();
