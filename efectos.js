// Efectos de sonido (26-12-2026). Se tocan con los mismos instrumentos que la música y se afinan con el acorde que suena en ese momento: golpes, monedas y cofres hacen música con la canción.
// La firma del juego son tres notas, Ki-zu-na (sol-do-re; las mismas con las que empieza el tema principal): suenan al subir de nivel, al superar una fase, al nacer y al evolucionar.
(() => {
  if (!window.SON || !window.BSO) return;
  const { toca, dB, pide, compila } = SON, D = BSO, az = (a, b) => a + Math.random() * (b - a), ult = {}; let denso = 0, denT = 0, cta = 0, ultimo = 0;
  // La melodía del tema principal, nota a nota: cada estrella o runa que compras toca la siguiente.
  const MEL = (() => { const K = compila(BSO_T.kizuna), a = K.ini, b = a + 256, L = K.ev.filter((e) => e.v === 'fl' && e.t >= a - 4 && e.t < b).map((e) => e.m - 62); return L.length ? L : [-5, 0, 2, 9, 7, 4]; })(); let iMel = 0, tMel = 0;
  function paleta(M, t0) { const c = M.c; if (!M.bus) { const ruido = c.createBuffer(1, c.sampleRate, c.sampleRate), d = ruido.getChannelData(0); let s = 5; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823.5 - 1) * 0.6; } M.ruido = ruido; M.bus = {}; for (const [k, r, e] of [['s', 0.12, 0], ['m', 0.45, 0], ['g', 0.95, 0], ['e', 0.6, 0.4]]) { const g = (M.bus[k] = M.gan(1, M.efe)); g.connect(M.gan(r, M.efeS)); if (e) g.connect(M.gan(e, M.efeE)); } }
    const A = D.acorde(), To = D.tono(), base = 62 + ((To.t - 2 + 12) % 12) - (((To.t - 2 + 12) % 12) > 6 ? 12 : 0), tri = A.i.filter((i) => i < 10).slice(0, 3), menor = (s) => { const g = ((s % 12) + 12) % 12; return To.m && (g === 4 || g === 9 || g === 11) ? s - 1 : s; };
    const L = [], X = { M, c, L, kv: 1, /* kv: volumen de todo lo que se apunte a partir de aquí */ // primero se apunta todo y luego se toca de una vez: si falta algún instrumento, se espera a tenerlo
      n(i, m, dt, dur, v, b, o) { v *= X.kv; if (v > 0.01) L.push([i, m, (t) => toca(c, i, m, t + dt, dur, v, M.bus[b || 's'], o)]); },
      /* soplo: ruido que barre de una frecuencia a otra (aire, fuego, agua, explosiones) */
      soplo(dt, dur, f1, f2, v, q, b) { v *= X.kv; L.push([null, 0, (t0) => { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = t0 + dt; s.buffer = M.ruido; s.loop = true; fl.type = 'bandpass'; fl.Q.value = q || 0.8; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * Math.min(8, Math.sqrt((22050 * (q || 0.8)) / Math.sqrt(f1 * f2))), t + Math.min(0.05, dur * 0.25)); /* el filtro deja pasar menos cuanto más estrecho y grave: se compensa */ g.gain.exponentialRampToValueAtTime(0.0005, t + dur); s.connect(fl); fl.connect(g); g.connect(M.bus[b || 's']); s.start(t, Math.random() * 0.7); s.stop(t + dur + 0.03); }]); },
      suelta() { const pedido = c.currentTime; pide(L.filter((q) => q[0]).map((q) => [q[0], q[1]]), () => { const a = c.currentTime; if (a - pedido > 0.7) return; /* demasiado tarde para que cuadre con lo que se ve */ const t = Math.max(t0, a + 0.004); for (const q of L) q[2](t); }); },
      ac: (k) => { const r = 60 + ((A.r + 12) % 12); return r + tri[((k % 3) + 3) % 3] + 12 * Math.floor(k / 3); }, // notas del acorde que suena, de grave a agudo
      gr: (s) => base + menor(s), // semitonos desde la nota principal de la canción
      sigue() { const t = Date.now(); if (t - tMel > 25000) iMel = 0; tMel = t; return base + menor(MEL[iMel++ % MEL.length]); },
      firma(dt, i, v, b, o) { [[-5, 0, 0.1], [0, 0.1, 0.1], [2, 0.2, 0.45]].forEach(([s, t, d]) => X.n(i, X.gr(s) + (o || 0), dt + t, d, v, b)); } };
    return X; }
  // ---------- por tipo: a qué suena cada elemento. f = fuerza (0,2 un golpe; 0,5 una habilidad)
  const TIPO = {
    fisico: (x, f) => { x.n('tomA', 60, 0, 0.1, f, 's', { tono: az(0.92, 1.12) }); x.n('palmas', 60, 0.004, 0.1, f * 0.3); },
    fuego: (x, f) => { x.soplo(0, 0.14 + f * 0.5, 1700, 260, f * 0.55, 0.6, 'm'); x.n('congaB', 60, 0, 0.1, f * 0.7, 's', { tono: 0.8 }); },
    agua: (x, f) => { const m = x.ac(3); x.n('marimba', m, 0, 0.1, f * 0.8, 'm', { de: m - 9, deT: 0.06 }); x.soplo(0.01, 0.1 + f * 0.4, 2600, 700, f * 0.25, 0.7); if (f > 0.3) x.n('marimba', m + 7, 0.09, 0.1, f * 0.5, 'm', { de: m - 2, deT: 0.05 }); },
    planta: (x, f) => { x.n('caja_china', 60, 0, 0.1, f * 0.5, 's', { tono: az(0.7, 0.9) }); x.n('maraca', 60, 0, 0.1, f * 0.9); if (f > 0.3) { x.n('maraca', 60, 0.07, 0.1, f * 0.8); x.n('pizz', x.ac(1), 0, 0.2, f * 0.7, 'm'); } },
    rayo: (x, f) => { const m = x.ac(5); x.n('pulso', m, 0, 0.05, f * 0.28, 's', { de: m + 17, deT: 0.045 }); x.soplo(0, 0.06 + f * 0.25, 7000, 1800, f * 0.5, 1.2); if (f > 0.3) x.n('pulso', m - 5, 0.07, 0.05, f * 0.25, 's', { de: m + 12, deT: 0.04 }); },
    tierra: (x, f) => { x.n('taiko', 60, 0, 0.1, f * 0.8, 's', { tono: az(0.95, 1.2) }); x.soplo(0, 0.12 + f * 0.5, 480, 130, f * 0.6, 0.8); },
    aire: (x, f) => x.soplo(0, 0.18 + f * 0.6, 650, 3400, f * 0.6, 1.5, 'm'),
    psiquico: (x, f) => { const m = x.ac(4); x.n('cristal', m, 0, 0.15, f * 0.42, 'e', { de: m - 3, deT: 0.12 }); if (f > 0.3) x.n('cristal', m + 5, 0.08, 0.15, f * 0.3, 'e'); },
    oscuro: (x, f) => { const m = x.ac(0) - 12; x.n('sinte', m, 0, 0.14, f * 0.6, 'm', { de: m + 9, deT: 0.12 }); x.soplo(0, 0.14 + f * 0.5, 900, 180, f * 0.35, 1, 'm'); },
    sagrado: (x, f) => { x.n('glock', x.ac(5), 0, 0.2, f * 0.5, 'g'); if (f > 0.3) { x.n('glock', x.ac(7), 0.07, 0.2, f * 0.4, 'g'); x.n('coro', x.ac(1), 0, 0.35, f * 0.35, 'g'); } } };
  /* Medido con pruebas/efectos.js: así todos los elementos se oyen igual de fuerte. */
  const NIV_T = { agua: 1.33, planta: 2.3, rayo: 2.6, tierra: 0.9, aire: 2.2, psiquico: 2.3, oscuro: 1.75, sagrado: 2.2 }, tipo = (x, el, f) => { x.kv = NIV_T[el] || 1; (TIPO[el] || TIPO.fisico)(x, f); x.kv = 1; };
  const monedas = (x, dt, n, v) => { for (let i = 0; i < n; i++) x.n('glock', x.ac(6 + ((i * 2) % 5)), dt + i * 0.045, 0.1, v * (i ? 0.8 : 1), 's'); };
  /* Lo que en una partida avanzada pasa cada veinte segundos (jefe, fase superada) solo suena entero de vez en cuando; entre medias, su versión corta. */
  const enteras = {}, seguido = (k, s) => { const t = performance.now(); if (t - (enteras[k] || -1e9) < s * 1000) return true; enteras[k] = t; return false; };
  // ---------- la lista. min: segundos que tienen que pasar para que se repita
  const EF = {
    // menús
    clic: [0.05, (x) => x.n('kalimba', x.ac(3 + (cta++ % 4)), 0, 0.1, 0.27)],
    abre: [0.15, (x) => { x.n('arpa', x.gr(-5), 0, 0.2, 0.32, 'm'); x.n('arpa', x.gr(0), 0.06, 0.3, 0.36, 'm'); x.soplo(0, 0.2, 500, 1900, 0.07, 0.8); }],
    cierra: [0.15, (x) => { x.n('arpa', x.gr(0), 0, 0.2, 0.28, 'm'); x.n('arpa', x.gr(-5), 0.06, 0.2, 0.24, 'm'); }],
    pestana: [0.05, (x) => { x.n('kalimba', x.ac(4), 0, 0.1, 0.24); x.n('caja_china', 60, 0, 0.1, 0.07); }],
    no: [0.2, (x) => { x.n('marimba', x.gr(-12), 0, 0.1, 0.4); x.n('marimba', x.gr(-13), 0.09, 0.15, 0.36); }],
    compra: [0.03, (x) => { const m = x.sigue(); x.n('celesta', m + 12, 0, 0.5, 0.42, 'g'); x.n('arpa', m, 0, 0.5, 0.4, 'm'); x.n('glock', m + 12, 0.01, 0.4, 0.14, 'g'); D.agacha(-9, 1.6); }], // estrella encendida: la siguiente nota del tema
    runa: [0.03, (x) => { const m = x.sigue(); x.n('koto', m, 0, 0.4, 0.5, 'm'); x.n('celesta', m + 12, 0.02, 0.4, 0.2, 'g'); x.n('taiko', 60, 0, 0.1, 0.16, 's', { tono: 1.6 }); D.agacha(-9, 1.6); }],
    hito: [0.3, (x) => { x.firma(0, 'trompeta', 0.42, 'm'); x.firma(0, 'celesta', 0.36, 'g', 12); x.n('taiko', 60, 0.2, 0.1, 0.45, 'm'); D.agacha(-9, 1.6); }],
    equipa: [0.06, (x) => { x.n('guitarra', x.ac(0), 0, 0.2, 0.3); x.n('yunque', 60, 0.01, 0.1, 0.07, 's', { tono: 1.5 }); x.n('maraca', 60, 0.05, 0.1, 0.2); }],
    quita: [0.06, (x) => { x.n('guitarra', x.ac(0) - 5, 0, 0.15, 0.24); x.n('maraca', 60, 0, 0.1, 0.18); }],
    vende: [0.1, (x) => monedas(x, 0, 4, 0.2)],
    mision: [0.15, (x) => { [0, 1, 2, 3].forEach((k, i) => x.n('marimba', x.ac(k + 2), i * 0.06, 0.2, 0.42, 'm')); monedas(x, 0.24, 5, 0.2); }],
    registro: [0.5, (x) => { [[-5, 0], [0, 0.1], [2, 0.2], [9, 0.42], [7, 0.54], [4, 0.72]].forEach(([s, t], i) => { x.n('trompeta', x.gr(s), t, i === 2 ? 0.2 : i === 5 ? 0.5 : 0.09, 0.42, 'm'); x.n('glock', x.gr(s) + 12, t, 0.3, 0.2, 'g'); }); x.n('arpa', x.gr(-8), 0.72, 0.6, 0.3, 'm'); x.n('arpa', x.gr(0), 0.75, 0.6, 0.3, 'm'); D.agacha(-10, 1.9); }], // el motivo entero: especie nueva, menú nuevo, logro
    novedad: [0.5, (x) => { for (let i = 0; i < 9; i++) x.n('arpa', x.ac(i), i * 0.035, 0.3, 0.2 + i * 0.012, 'm'); x.firma(0.34, 'celesta', 0.4, 'g', 12); D.agacha(-8, 1.5); }],
    // combate
    golpe: [0.05, (x, o) => tipo(x, o.el, (o.mio ? 0.2 : 0.26) * o.k)],
    critico: [0.09, (x, o) => { const k = 3 + (o.n % 6); tipo(x, o.el, 0.26 * o.k); x.n('glock', x.ac(k), 0.01, 0.3, 0.28 * o.k, 'm'); x.n('caja', 60, 0, 0.1, 0.2 * o.k, 's'); }], // críticos seguidos: suben por el acorde
    habilidad: [0.12, (x, o) => { tipo(x, o.el, 0.4 * (o.k || 1)); x.n(o.jefe ? 'metales' : 'arpa', o.jefe ? x.ac(0) - 12 : x.ac(2), 0, 0.25, 0.26 * (o.k || 1), 'm'); if (!o.jefe) x.n('arpa', x.ac(4), 0.05, 0.3, 0.24 * (o.k || 1), 'm'); }],
    zona: [0.25, (x, o) => { x.n('taiko', 60, 0, 0.1, 0.4, 'm'); x.soplo(0, 0.5, 1800, 140, 0.34, 0.6, 'm'); tipo(x, o.el, 0.36); }],
    cura: [0.3, (x) => [3, 4, 5].forEach((k, i) => x.n('arpa', x.ac(k), i * 0.05, 0.4, 0.22, 'g'))],
    escudo: [0.3, (x) => { x.n('cristal', x.ac(2), 0, 0.4, 0.16, 'g'); x.n('cristal', x.ac(4), 0.03, 0.4, 0.14, 'g'); }],
    fuerza: [0.3, (x) => { x.n('trompa', x.ac(0), 0, 0.1, 0.26, 'm'); x.n('trompa', x.ac(2), 0.1, 0.3, 0.3, 'm'); }],
    muere: [0.07, (x, o) => { x.kv = o.k || 1; const m = x.ac(2); x.n('marimba', m, 0, 0.1, 0.3, 's', { de: m - 12, deT: 0.05 }); monedas(x, 0.05, o.n || 2, 0.13); }],
    jefe: [1, (x, o) => { if (o && o.corta) { [0, 0.14, 0.28].forEach((t, i) => x.n('timbal', x.gr(-24) + (i === 2 ? 0 : 5), t, 0.2, 0.36 + i * 0.08, 'm')); return; } x.n('gong', 60, 0, 1, 0.5, 'm'); [0, 0.14, 0.28].forEach((t, i) => x.n('timbal', x.gr(-24) + (i === 2 ? 0 : 5), t, 0.2, 0.5 + i * 0.12, 'm')); x.n('trompa', x.gr(-12), 0.28, 0.35, 0.34, 'm'); x.n('trompa', x.gr(-11), 0.62, 0.5, 0.32, 'm'); }],
    jefeCae: [0.6, (x) => { x.n('taiko', 60, 0, 0.1, 0.8, 'm'); x.n('plato', 60, 0, 1, 0.4, 'm'); x.soplo(0, 0.8, 2600, 120, 0.3, 0.6, 'g'); for (let i = 0; i < 8; i++) x.n('arpa', x.ac(i), 0.06 + i * 0.04, 0.4, 0.3, 'm'); monedas(x, 0.3, 6, 0.18); D.agacha(-6, 1.2); }],
    fase: [1, (x, o) => { if (o && o.corta) { x.firma(0, 'arpa', 0.4, 'm'); x.firma(0, 'glock', 0.16, 'g', 12); x.n('cuerdas', x.gr(-1 + 8), 0.2, 0.4, 0.14, 'g'); D.agacha(-5, 0.9); return; } [[-5, 0, 0.09], [0, 0.1, 0.09], [2, 0.2, 0.2], [9, 0.42, 0.09], [7, 0.52, 0.09], [4, 0.62, 0.2], [12, 0.84, 0.7]].forEach(([s, t, d], i) => { x.n('trompeta', x.gr(s), t, d, i === 6 ? 0.52 : 0.42, 'm'); if (i > 2) x.n('trompeta', x.gr(s - (s === 12 ? 5 : s === 7 ? 3 : 4)), t, d, 0.26, 'm'); }); [0, 4, 7].forEach((s) => x.n('cuerdas', x.gr(s), 0.84, 0.7, 0.2, 'g')); x.n('timbal', x.gr(-24), 0.84, 0.4, 0.5, 'm'); x.n('caja', 60, 0.62, 0.1, 0.2); x.n('caja', 60, 0.73, 0.1, 0.26); x.n('plato', 60, 0.84, 1, 0.24, 'm'); D.agacha(-10, 1.9); }],
    derrota: [1, (x) => { [[4, 0], [2, 0.22], [0, 0.44], [-5, 0.72]].forEach(([s, t], i) => { x.n('clarinete', x.gr(s), t, i === 3 ? 0.6 : 0.2, 0.36, 'm'); x.n('pizz', x.gr(s) - 12, t, 0.2, 0.34, 'm'); }); D.agacha(-9, 1.8); }],
    nivel: [3, (x) => { x.firma(0, 'celesta', 0.4, 'g', 12); x.firma(0, 'arpa', 0.36, 'm'); x.n('trompeta', x.gr(2), 0.2, 0.3, 0.16, 'm'); }],
    botin: [0.35, (x, o) => { const r = o.r || 0; for (let i = 0; i <= Math.min(4, 1 + (r >> 1)); i++) x.n(r > 3 ? 'glock' : 'kalimba', x.ac(3 + i), i * 0.05, 0.2, 0.15 + r * 0.012, 'm'); }],
    entrada: [5, (x) => { x.firma(0, 'arpa', 0.5, 'g'); x.firma(0, 'celesta', 0.42, 'g', 12); [0, 4, 7].forEach((s) => x.n('coro', x.gr(s), 0.2, 0.8, 0.16, 'g')); }], // al volver a una partida guardada
    vuelta: [2, (x) => { EF.registro[1](x); monedas(x, 1.05, 8, 0.2); }],
    cubo: [0.2, (x, o) => { const d = Math.max(0.3, o.d || 0.8), N = Math.round(d * 13); x.soplo(0, d, 300, 2600, 0.2, 1.1, 'm'); for (let i = 0; i < N; i++) { const u = i / N; x.n('koto', x.ac(Math.floor(u * 8)), d * (1 - Math.pow(1 - u, 1.6)), 0.1, 0.16 + u * 0.16, 'm'); } }], // gira cada vez más deprisa hasta que sale el resultado
    fusion: [0.2, (x) => { x.n('taiko', 60, 0, 0.1, 0.5, 'm'); x.n('yunque', 60, 0, 0.1, 0.12, 'g', { tono: 1.3 }); [2, 3, 4, 5].forEach((k, i) => { x.n('celesta', x.ac(k), i * 0.035, 0.5, 0.32, 'g'); x.n('koto', x.ac(k) - 12, i * 0.035, 0.4, 0.28, 'm'); }); D.agacha(-6, 1); }],
    // cofres: niv 0-3
    cofre_sale: [0.1, (x) => x.soplo(0, 0.28, 420, 1700, 0.28, 0.8)],
    cofre_cae: [0.1, (x, o) => { x.n('tomB', 60, 0, 0.1, 0.5, 's', { tono: 1.1 - o.niv * 0.12 }); x.n(o.niv > 1 ? 'yunque' : 'caja_china', 60, 0.01, 0.1, 0.16, 'm', { tono: 0.7 }); }],
    cofre_late: [0.1, (x, o) => { x.n('taiko', 60, 0, 0.1, 0.34 + o.i * 0.1, 'm', { tono: 1.1 + o.i * 0.12 }); x.n('kalimba', x.gr([-5, 0, 2][o.i] || 0), 0, 0.2, 0.34, 'm'); x.n('maraca', 60, 0.05, 0.1, 0.3); }], // los tres golpes de la tapa dicen Ki-zu-na
    cofre_abre: [0.1, (x, o) => { const N = [[0, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6, 7, 8]][o.niv]; x.soplo(0, 0.3 + o.niv * 0.1, 2800, 380, 0.2 + o.niv * 0.04, 0.6, 'm'); N.forEach((k, i) => { x.n(o.niv > 1 ? 'arpa' : 'marimba', x.ac(k + 1), 0.02 + i * 0.05, 0.4, 0.4, 'm'); x.n('glock', x.ac(k + 4), 0.02 + i * 0.05, 0.3, 0.12 + o.niv * 0.03, 'g'); }); const f = 0.04 + N.length * 0.05; if (o.niv > 0) [0, 1, 2].forEach((k) => x.n('cuerdas', x.ac(k), f, 0.5 + o.niv * 0.2, 0.14 + o.niv * 0.03, 'g')); if (o.niv > 1) { x.n('taiko', 60, 0, 0.1, 0.5, 'm'); x.n('plato', 60, f, 1, 0.22, 'm'); [0, 2, 4].forEach((k) => x.n('coro', x.ac(k), f, 0.9, 0.2, 'g')); } if (o.niv > 2) { x.firma(f + 0.1, 'trompeta', 0.5, 'm'); x.n('timbal', x.gr(-24), f, 0.4, 0.5, 'm'); } }],
    cofre_item: [0.03, (x, o) => x.n('kalimba', x.ac(2 + o.i), 0, 0.15, 0.34, 'm')],
    cofre_mejor: [0.1, (x, o) => { x.n('tomB', 60, 0, 0.1, 0.4); [3, 4, 5].forEach((k, i) => { x.n('celesta', x.ac(k), i * 0.03, 0.5, 0.3, 'g'); x.n('arpa', x.ac(k) - 12, i * 0.03, 0.5, 0.26, 'm'); }); }],
    cofre_vuela: [0.1, (x) => x.soplo(0, 0.3, 500, 2600, 0.28, 1)],
    cofre_llega: [0.03, (x, o) => (o.oro ? monedas(x, 0, 3, 0.2) : x.n('glock', x.ac(5 + (o.i % 4)), 0, 0.2, 0.24, 'm'))],
    premio: [0.5, (x, o) => { x.n('taiko', 60, 0, 0.1, 0.6, 'm'); x.n('plato', 60, 0, 1, 0.24, 'm'); [[-5, 0, 0.1], [0, 0.11, 0.1], [2, 0.22, 0.26], [9, 0.5, 0.1], [7, 0.61, 0.1], [4, 0.72, o.gran ? 0.26 : 0.8]].concat(o.gran ? [[7, 1, 0.1], [12, 1.11, 1]] : []).forEach(([s, t, d]) => { x.n('trompeta', x.gr(s), t, d, 0.46, 'm'); x.n('glock', x.gr(s) + 12, t, 0.3, 0.16, 'g'); }); const f = o.gran ? 1.11 : 0.72; [0, 4, 7].forEach((s) => { x.n('cuerdas', x.gr(s), f, 0.9, 0.2, 'g'); x.n('coro', x.gr(s), f, 0.9, 0.18, 'g'); }); x.n('timbal', x.gr(-24), f, 0.4, 0.5, 'm'); D.agacha(-14, o.gran ? 2.6 : 2); }],
    lluvia: [0.3, (x) => monedas(x, 0, 9, 0.2)],
    // huevo: los tres golpes del cascarón son la firma; al nacer, la melodía completa (sintonía «nace»)
    tambaleo: [0.1, (x) => { x.n('marimba', x.gr(-17), 0, 0.1, 0.34, 'm'); x.n('marimba', x.gr(-19), 0.2, 0.1, 0.3, 'm'); }],
    golpecito: [0.1, (x, o) => { x.n('xilo', x.gr([-5, 0, 2][o.i % 3]), 0, 0.1, 0.3, 'g'); x.n('caja_china', 60, 0, 0.1, 0.24, 'm', { tono: 0.75 + o.i * 0.1 }); x.n('congaA', 60, 0, 0.1, 0.24); }],
    grieta: [0.1, (x) => { x.n('aro', 60, 0, 0.1, 0.3, 'm'); x.soplo(0, 0.12, 2600, 1400, 0.24, 1.5); x.soplo(0.07, 0.1, 3800, 2000, 0.18, 1.5); x.n('barrido', 60, 0, 1, 0.12, 'm'); }],
    rotura: [0.1, (x) => { x.n('caja', 60, 0, 0.1, 0.26, 'm'); x.soplo(0, 0.4, 5200, 900, 0.24, 0.7, 'g'); for (let i = 0; i < 8; i++) x.n('arpa', x.ac(i), i * 0.03, 0.3, 0.22, 'm'); }],
    aparicion: [0.5, () => D.sintonia('nace', { cola: 0.3 })],
    nace: [0.5, (x) => { for (let i = 0; i < 7; i++) x.n('arpa', x.ac(i), i * 0.035, 0.3, 0.26, 'm'); x.firma(0.22, 'celesta', 0.44, 'g', 12); x.n('glock', x.gr(21), 0.6, 0.5, 0.2, 'g'); D.agacha(-9, 1.6); }], // los demás huevos
    // evolución
    evo_empieza: [0.3, (x) => { x.n('arpa', x.gr(0), 0, 0.5, 0.36, 'g'); x.n('arpa', x.gr(7), 0.12, 0.5, 0.34, 'g'); x.soplo(0, 0.6, 300, 1200, 0.12, 0.8, 'm'); D.agacha(-26, 14); }],
    evo_energia: [0.3, (x, o) => { const d = o.d || 3, N = 26; for (let i = 0; i < N; i++) { const u = i / N; x.n('arpa', 57 + Math.round(u * 26 / 2) * 2, d * (1 - Math.pow(1 - u, 1.7)), 0.2, 0.12 + u * 0.24, 'm'); } [0, 7, 12].forEach((s) => x.n('coro', 57 + s, 0.2, d - 0.2, 0.2, 'g')); x.n('barrido', 60, Math.max(0, d - 1.9), 1, 0.3, 'm'); }], // sube cada vez más deprisa
    evo_late: [0.05, (x, o) => { x.n('bombo', 60, 0, 0.1, 0.5 + o.i * 0.02, 's', { tono: 0.9 }); x.n('taiko', 60, 0, 0.1, 0.3, 'm'); }],
    evo_junta: [0.1, (x) => x.soplo(0, 0.26, 260, 5200, 0.36, 0.9, 'm')],
    evo_blanco: [0.3, (x) => { x.n('gong', 60, 0, 1, 0.6, 'm'); x.n('taiko', 60, 0, 0.1, 1, 'm', { tono: 0.85 }); x.n('plato', 60, 0, 1, 0.5, 'g'); x.soplo(0, 1.1, 3600, 140, 0.4, 0.5, 'g'); [62, 69, 74, 78].forEach((m) => x.n('coro', m, 0, 0.8, 0.2, 'g')); }],
    evo_suelo: [0.2, (x) => { x.n('taiko', 60, 0, 0.1, 0.9, 'm'); x.n('tomB', 60, 0, 0.1, 0.5, 'm', { tono: 0.8 }); x.soplo(0, 0.3, 700, 160, 0.3, 0.7); }],
    evo_nombre: [0.5, () => D.sintonia('evoluciona', { cola: 0.2 })],
    evo_fila: [0.05, (x, o) => { for (let k = 0; k < 4; k++) x.n('kalimba', 74 + [0, 4, 7, 12][k] + (o.i % 3) * 2 - 2, k * 0.05, 0.1, 0.2, 'm'); }],
    // final del juego
    guarida: [1, (x) => { EF.jefe[1](x); x.n('coro', x.gr(-12), 0.3, 1.2, 0.3, 'g'); x.n('coro', x.gr(-9), 0.3, 1.2, 0.26, 'g'); D.agacha(-6, 1.4); }],
    unico: [0.8, (x) => { EF.premio[1](x, { gran: 1 }); for (let i = 0; i < 14; i++) x.n('arpa', x.ac(i % 9), i * 0.035, 0.3, 0.2, 'm'); }],
    despierta: [0.8, (x) => { x.n('gong', 60, 0, 1, 0.4, 'm'); for (let i = 0; i < 9; i++) x.n('celesta', x.ac(i), i * 0.05, 0.4, 0.26, 'g'); x.firma(0.45, 'trompeta', 0.5, 'm'); x.firma(0.45, 'coro', 0.3, 'g'); D.agacha(-10, 1.8); }],
    lazo: [0.8, (x) => { x.n('koto', x.gr(0), 0, 0.4, 0.44, 'm'); x.n('koto', x.gr(7), 0.09, 0.4, 0.44, 'm'); x.n('yunque', 60, 0.2, 0.1, 0.14, 'g', { tono: 1.3 }); x.firma(0.24, 'celesta', 0.4, 'g', 12); D.agacha(-8, 1.5); }],
    familia: [0.8, (x) => { [0, 4, 7, 12].forEach((s, i) => x.n('marimba', x.gr(s), i * 0.07, 0.2, 0.42, 'm')); x.n('yunque', 60, 0.28, 0.1, 0.16, 'g'); x.n('cuerdas', x.gr(0), 0.28, 0.5, 0.2, 'g'); x.n('cuerdas', x.gr(7), 0.28, 0.5, 0.2, 'g'); }],
    pacto: [0.8, (x) => { x.n('gong', 60, 0, 1, 0.5, 'm'); x.n('campana', x.gr(-12), 0.05, 1, 0.4, 'g'); x.n('coro', x.gr(-5), 0.1, 1, 0.26, 'g'); x.n('coro', x.gr(-1), 0.1, 1, 0.24, 'g'); }],
    traspaso: [0.5, (x) => { for (let i = 0; i < 6; i++) { x.n('koto', x.ac(i), i * 0.05, 0.2, 0.3, 'm'); x.n('koto', x.ac(5 - i), 0.02 + i * 0.05, 0.2, 0.26, 'm'); } }],
    // jardín
    come: [0.2, (x) => { [0, 0.13, 0.27].forEach((t) => { x.n('caja_china', 60, t, 0.1, 0.24, 's', { tono: az(0.6, 0.8) }); x.soplo(t, 0.06, 1500, 700, 0.14, 1); }); x.n('kalimba', x.ac(3), 0.4, 0.2, 0.3, 'm'); x.n('kalimba', x.ac(5), 0.48, 0.3, 0.3, 'm'); }],
    amistad: [0.3, (x) => [2, 4, 5].forEach((k, i) => x.n('cajita', x.ac(k), i * 0.07, 0.3, 0.3, 'g'))],
    huevo_pon: [0.3, (x) => { x.n('marimba', x.gr(-12), 0, 0.1, 0.34, 'm'); x.firma(0.12, 'cajita', 0.34, 'g', 12); }],
    toca: [0.04, (x, o) => { x.n('xilo', x.ac(3 + ((o && o.i) || cta++ % 5)), 0, 0.1, 0.32, 'm'); }],
    placa: [0.05, (x, o) => { x.n('kalimba', x.gr([0, 4, 7, 9, 12, 14][o.i % 6]), 0, 0.4, 0.5, 'm'); x.n('cristal', x.gr([0, 4, 7, 9, 12, 14][o.i % 6]), 0, 0.3, 0.12, 'g'); }], // memoria: cada placa tiene su nota
    gira: [0.2, (x) => { x.soplo(0, 0.7, 300, 2400, 0.24, 1.2, 'm'); for (let i = 0; i < 10; i++) x.n('marimba', x.ac(i % 6), 0.7 * (1 - Math.pow(1 - i / 10, 1.8)), 0.1, 0.16 + i * 0.015, 's'); }],
    rompe: [0.1, (x) => { x.n('caja', 60, 0, 0.1, 0.26); x.soplo(0, 0.25, 3600, 700, 0.3, 0.7, 'm'); x.n('tomB', 60, 0, 0.1, 0.3); }],
    fallo: [0.3, (x) => { x.n('tomB', 60, 0, 0.1, 0.3); x.n('clarinete', x.gr(-5), 0.05, 0.15, 0.3, 'm'); x.n('clarinete', x.gr(-6), 0.22, 0.35, 0.3, 'm'); }],
  };
  // casa: cada material suena a lo suyo
  const MAT = { madera: (x, v) => { x.n('marimba', x.ac(0) - 12 + az(-1, 1), 0, 0.1, v * 1.1); x.n('caja_china', 60, 0, 0.1, v * 0.4, 's', { tono: az(0.6, 0.75) }); }, piedra: (x, v) => { x.n('tomA', 60, 0, 0.1, v * 0.7, 's', { tono: az(0.8, 0.95) }); x.n('aro', 60, 0, 0.1, v * 0.35, 's', { tono: 0.7 }); x.soplo(0, 0.07, 1700, 700, v * 0.3, 1); }, tierra: (x, v) => { x.soplo(0, 0.12, 520, 200, v * 0.6, 0.7); x.n('taiko', 60, 0, 0.1, v * 0.4, 's', { tono: 1.5 }); }, hoja: (x, v) => { x.n('maraca', 60, 0, 0.1, v); x.n('escobilla', 60, 0.02, 0.1, v * 0.7); }, tela: (x, v) => { x.soplo(0, 0.12, 700, 350, v * 0.45, 0.7); x.n('congaB', 60, 0, 0.1, v * 0.4, 's', { tono: 0.8 }); }, cristal: (x, v) => { x.n('cristal', x.ac(5), 0, 0.3, v * 0.7, 'm'); x.n('triangulo', 60, 0, 0.3, v * 0.2, 'm'); }, metal: (x, v) => { x.n('yunque', 60, 0, 0.2, v * 0.55, 'm', { tono: az(0.95, 1.05) }); x.n('campana', x.ac(3), 0, 0.3, v * 0.5, 'm'); } };
  const CASA = { poner: (x, m) => MAT[m](x, 0.42), romper: (x, m) => { MAT[m](x, 0.4); x.soplo(0.03, 0.18, m === 'cristal' ? 6000 : 1600, 500, 0.12, 0.7); if (m === 'cristal') [6, 4, 7].forEach((k, i) => x.n('glock', x.ac(k), i * 0.03, 0.2, 0.2, 'm')); }, moneda: (x) => monedas(x, 0.04, 3, 0.2), no: (x) => EF.no[1](x), clic: (x) => EF.clic[1](x), coger: (x) => x.n('kalimba', x.ac(3), 0, 0.1, 0.28, 's', { de: x.ac(3) - 5, deT: 0.05 }), girar: (x) => { x.soplo(0, 0.1, 900, 2000, 0.16, 1); x.n('kalimba', x.ac(4), 0.05, 0.1, 0.22); }, pop: (x) => { const m = x.ac(4); x.n('marimba', m, 0, 0.1, 0.3, 'm', { de: m - 12, deT: 0.05 }); }, mimo: (x) => EF.amistad[1](x), corazon: (x) => { EF.amistad[1](x); x.n('celesta', x.ac(7), 0.21, 0.4, 0.26, 'g'); }, deseo: (x) => EF.novedad[1](x), vista: (x) => { x.soplo(0, 0.25, 500, 1500, 0.2, 0.9, 'm'); x.n('arpa', x.ac(2), 0.05, 0.3, 0.26, 'm'); }, obra: (x) => { [0, 1, 2, 3].forEach((k, i) => { x.n('marimba', x.ac(k), i * 0.08, 0.2, 0.4, 'm'); x.n('caja_china', 60, i * 0.08, 0.1, 0.2, 's', { tono: 0.7 }); }); x.n('tomB', 60, 0.34, 0.1, 0.4); } };

  const listo = () => !E.mudo && !document.hidden && TURBO === 1 && D.vol('e') > 0 && D.c && D.c.state === 'running';
  /* Toca un efecto por su nombre. Devuelve true si ha sonado. */
  function EFE(k, o) { const f = EF[k]; if (!f) return false; if (!listo()) return false; if (D.jing && /^(registro|novedad|nivel|fase|hito|nace)$/.test(k)) return true; /* ya está sonando una sintonía: una fanfarria encima sería ruido */ const t = D.c.currentTime; if (t - (ult[k] == null ? -99 : ult[k]) < f[0]) return false; ult[k] = t; if (k !== 'clic') ultimo = performance.now(); try { const x = paleta(D.M, t + 0.006); f[1](x, o || {}); x.suelta(); } catch (e) { console.error('efecto ' + k + ': ' + e.message); } return true; }
  EFE.casa = (k, m) => { if (!listo() || !CASA[k]) return; const t = D.c.currentTime, q = 'casa' + k; if (t - (ult[q] || -9) < 0.04) return; ult[q] = t; ultimo = performance.now(); try { const x = paleta(D.M, t + 0.006); CASA[k](x, m || 'madera'); x.suelta(); } catch (e) { console.error('casa ' + k + ': ' + e.message); } };
  /* La voz de un Kizuna. o.k volumen, o.tono altura, o.dt retraso. Se afina con el acorde. */
  EFE.voz = (c, o) => { o = o || {}; const id = typeof c === 'string' ? c : c && c.linea; if (!id || !LINEAS[id] || !listo()) return; const et = o.et != null ? o.et : typeof etapaDe === 'function' && typeof c === 'object' ? etapaDe(c) : 0, nom = '@' + id + '.' + et + '.' + LINEAS[id].elem, t = D.c.currentTime; if (t - (ult.voz || -9) < 0.35) return; ult.voz = t; const x = paleta(D.M, t + 0.006); x.n(nom, 69, o.dt || 0, 1, 0.42 * (o.k || 1), 'm', { tono: o.tono || 1 }); x.suelta(); };
  /* Para las pruebas: el efecto a un trozo de sonido, sin altavoces. */
  EFE.render = async (k, o, seg) => { const c = new OfflineAudioContext(2, Math.round((seg || 3) * 44100), 44100), M = SON.mesa(c), x = paleta(M, 0.02); if (k[0] === '@') x.n(k, 69, 0, 1, 0.42, 'm'); else if (k.startsWith('casa_')) CASA[k.split('_')[1]](x, k.split('_')[2] || 'madera'); else EF[k][1](x, o || {}); for (const q of x.L) if (q[0]) SON.muestra(q[0], q[1]); for (const q of x.L) q[2](0.02); return [await c.startRendering(), x.L.length]; };
  /* Pide ya los instrumentos de un efecto que va a sonar pronto. */
  EFE.prepara = (k, o) => { const x = paleta({ c: { currentTime: 0 }, bus: {} }, 0); EF[k][1](x, o || {}); pide(x.L.filter((q) => q[0]).map((q) => [q[0], q[1]])); };
  EFE.lista = EF; EFE.listaCasa = CASA; EFE.paleta = paleta; EFE.TIPO = TIPO; window.EFE = EFE;
  /* Los instrumentos de los efectos, hechos de antemano y sin prisa. */
  const PRE = ['kalimba', 'arpa', 'celesta', 'glock', 'marimba', 'trompeta', 'xilo', 'koto', 'cristal', 'cajita', 'cuerdas', 'coro', 'trompa', 'timbal', 'pizz', 'clarinete'], PER = ['tomA', 'tomB', 'palmas', 'congaA', 'congaB', 'caja_china', 'maraca', 'taiko', 'caja', 'plato', 'gong', 'yunque', 'aro', 'bombo', 'escobilla', 'triangulo'];
  setTimeout(() => { if (!E.mudo) pide([...PRE.slice(0, 6).flatMap((i) => [62, 69, 74, 81, 86].map((m) => [i, m])), ...PER.map((i) => [i, 60])]); }, 5000);

  // ============================================================ dónde suena cada uno
  const MAPA = { golpe: 'toca', crack: 'rompe', brillo: 'amistad', estallido: 'rotura', nacer: 'aparicion', registro: 'registro' };
  { const antes = sfx; sfx = function (t, o) { if (!EFE(MAPA[t] || t, o) && !D.c) antes(t); if (t === 'come' && o) EFE.voz(o.c, { dt: 0.55, k: 0.9 }); }; }
  sonEclosion = function (n) { if (n.startsWith('golpecito')) EFE('golpecito', { i: (+n.slice(-1) || 1) - 1 }); else if (n !== 'aparicion') EFE(n); else if (S.fase === 'nacer') { EFE('aparicion'); setTimeout(() => EFE.voz(S.nace, { et: 0, k: 1.2 }), 1500); } /* el primero de todos: con su melodía entera */ else EFE('nace'); };
  if (window.FXG) { const F = FXG, w = (k, f) => { const a = F[k]; F[k] = function () { const r = a.apply(this, arguments); try { f.apply(this, arguments); } catch (e) {} return r; }; }; let nCrit = 0;
    const cal = () => { const t = performance.now() / 1000; denso = denso * Math.exp(-(t - denT) / 1.5) + 1; denT = t; return (1 / (1 + 0.09 * denso)) * (S.verJardin ? 0 : panelAbierto ? 0.45 : 1); }; // cuantos más golpes por segundo, más flojo cada uno
    w('golpe', (p, dn, crit) => { const k = cal(); if (k < 0.05) return; if (crit) { nCrit++; EFE('critico', { el: p.elem, n: nCrit, k }); } else { nCrit = 0; EFE('golpe', { el: p.elem, mio: !p.ref.jug, k }); } });
    w('habilidad', (c, d, rg, el) => { if (S.verJardin) return; const k = panelAbierto ? 0.5 : 1; if (d.cura) EFE('cura'); else if (d.esc) EFE('escudo'); else if (d.buff) EFE('fuerza'); else if (d.zona) EFE('zona', { el }); else EFE('habilidad', { el, k, jefe: c.jefe }); if (c.jefe && Math.random() < 0.4) EFE.voz(c, { tono: 0.8, k: 0.8 * k }); });
    w('muere', (e) => { if (S.verJardin) return; EFE(e.c.jefe ? 'jefeCae' : 'muere', { k: (panelAbierto ? 0.5 : 1) / (1 + 0.05 * denso) }); }); w('nivel', () => EFE('nivel'));
    w('jefe', () => { if (S.verJardin) return; const fin = E.prof % 20 === 19 && !S.duelo; if (!fin && !(S.duelo && S.duelo.guar)) /* la Guarida ya tiene su entrada */ EFE('jefe', { corta: seguido('jefe', 75) }); const j = S.enemigos.find((e) => e.c.jefe); if (j) EFE.voz(j.c, { tono: 0.78, k: 1.3, dt: 0.5 }); }); }
  { const v = victoria; victoria = function () { const d = !!S.duelo, g = d && S.duelo.guar, propia = g && window.UNI && [0, 3, 7].includes(UNI.vic(g)) /* esa victoria trae su propia fanfarria: la de pieza única. Se mira antes, que al acabar ya no hay duelo */, ac = E.prof % 20 === 19, cel = !d && E.maz && celdaEn(E.maz, E.maz.pos), jf = cel && cel.tipo === 'jefe', r = v.apply(this, arguments); if (TURBO === 1 && !S.verJardin) { if (d) { if (!propia) EFE('fase'); } else if (jf) { if (ac) D.sintonia('victoria'); else setTimeout(() => EFE('fase', { corta: seguido('fase', 75) }), 450); } } return r; }; }
  { const v = derrota; derrota = function () { const r = v.apply(this, arguments); if (!S.verJardin) EFE('derrota'); return r; }; }
  { const v = comprarNodo; comprarNodo = function (n) { const a = nivelNodo(n), r = v.apply(this, arguments); if (panelAbierto) EFE(nivelNodo(n) > a ? 'compra' : 'no'); return r; }; /* las que se compran solas, en silencio */ }
  { const v = subirHabilidad; subirHabilidad = function (c, k) { const a = rangoHab(c, k), sf = sfx; let hito = false; sfx = (t) => { hito = t === 'registro'; }; try { v.apply(this, arguments); } finally { sfx = sf; } if (rangoHab(c, k) > a && panelAbierto) EFE(hito ? 'hito' : 'runa'); }; }
  { const v = equipar; equipar = function () { const r = v.apply(this, arguments); if (panelAbierto && r !== false) EFE('equipa'); return r; }; const q = desequipar; desequipar = function () { q.apply(this, arguments); if (panelAbierto) EFE('quita'); }; }
  { const v = darObjeto; darObjeto = function (it) { const r = v.apply(this, arguments); if (it && it.r > 1 && !panelAbierto && !S.verJardin && !window.escenaViva) EFE('botin', { r: it.r }); return r; }; }
  { const v = darRuna; darRuna = function () { const r = v.apply(this, arguments); if (!panelAbierto && !S.verJardin && !window.escenaViva) EFE('botin', { r: 4 }); return r; }; }
  { const v = acaricia; acaricia = function (c) { const r = v.apply(this, arguments); EFE('amistad'); EFE.voz(c, { dt: 0.15 }); return r; }; }
  { const v = relevo; relevo = function (s, e) { EFE.voz(e); return v.apply(this, arguments); }; } // el que entra al equipo saluda
  { const v = cobrarMision; cobrarMision = function (m) { const a = m.hecha, r = v.apply(this, arguments); if (!a && m.hecha) EFE('mision'); return r; }; }
  { const v = mostrarRegistro; mostrarRegistro = function () { const r = v.apply(this, arguments); if (S.nace) EFE.voz(S.nace, { et: 0, dt: 1.1 }); return r; }; }
  { const v = abrirPanel; abrirPanel = function (b) { const a = panelAbierto, r = v.apply(this, arguments); if (a !== panelAbierto) EFE(panelAbierto ? 'abre' : 'cierra'); return r; }; }
  /* Cualquier botón suena, salvo que lo que hace ya tenga su sonido. */
  let pestA = null; document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button, .obj, .casilla, .n-tab, summary, [role=tab]'); if (!b || b.id === 'toque') return; const t = performance.now(), p0 = pest; setTimeout(() => { if (ultimo >= t - 4) return; EFE(b.disabled ? 'no' : pest !== pestA || b.closest('.subtabs, #pestanas, .n-tabs') ? 'pestana' : 'clic'); pestA = pest; }, 0); }, true);
})();
