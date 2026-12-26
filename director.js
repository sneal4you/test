// Director de la banda sonora (26-12-2026): mira qué pasa en el juego y decide qué canción suena, cómo se pasa de una a otra y a qué volumen. Las partituras están en bso.js y los instrumentos en sonido.js.
(() => {
  if (!window.SON || !window.BSO_T) return;
  const { mesa, pista, compila, pide, usa, dB, olvida } = SON, T = BSO_T;
  // Cada acto tiene su tema y dos acompañantes: tres vueltas del suyo (cada vuelta cambia de arreglo), dos de otro, y así no cansa en horas de juego.
  const ACTOS = [['llanura', 'bosque', 'kizuna'], ['canon', 'templo', 'mar'], ['mar', 'llanura', 'kizuna'], ['cumbres', 'glaciar', 'bosque'], ['crater', 'canon', 'mazmorra'], ['bosque', 'cumbres', 'kizuna'], ['glaciar', 'cumbres', 'abismo'], ['templo', 'canon', 'glaciar'], ['abismo', 'crater', 'glaciar'], ['cima', 'kizuna', 'abismo']];
  // La misma melodía en cada dificultad: en Difícil más aguda y viva; en Infernal y Hardcore, en su versión oscura.
  const DIF = [{}, { tr: 2, vel: 1.03 }, { oscuro: 1, tr: -1 }, { oscuro: 1, tr: 1, vel: 1.06 }];
  const NOMBRES = { kizuna: 'Kizuna', llanura: 'Llanura Esmeralda', canon: 'Cañón Bermejo', mar: 'Archipiélago Turquesa', cumbres: 'Cumbres Malva', crater: 'Cráter Escarlata', bosque: 'Bosque Ámbar', glaciar: 'Glaciar Celeste', templo: 'Templo Dorado', abismo: 'Abismo Violeta', cima: 'Cima del Dragón', jefe: 'Jefe de acto', final: 'Jefe final', liga: 'Liga', jardin: 'Jardín', casa: 'Casa', grieta: 'La Grieta', mazmorra: 'Mazmorras' };
  let c = null, M = null, P = null, K0, turno = 0, jing = null, jingP = 0, prueba = null, nivel = -1, tapado = null, espera = 0, agach = 0, agachN = 0; const hechas = new Map(), sitio = {}, lista = { a: '', i: 0, v: 0, k: '' };
  const vol = (k) => { const v = E.vol && E.vol[k] != null ? E.vol[k] : 0.8; return v <= 0 ? 0 : Math.pow(v / 0.8, 1.6); };
  const clave = (q) => q.k + (q.tr ? '+' + q.tr : '') + (q.oscuro ? 'o' : '') + (q.vel ? 'v' : '');
  function partitura(q) { const k = clave(q); let K = hechas.get(k); if (!K) { K = compila(T[q.k], q); if (hechas.size > 5) hechas.delete(hechas.keys().next().value); hechas.set(k, K); } return K; }
  const jefeVivo = () => S.enemigos.find((e) => e.c.jefe && e.c.vida > 0), vidaJ = (e) => { try { return e.c.vida / st(e.c).vida; } catch (x) { return 1; } };
  /* Qué tendría que sonar ahora. null = silencio. corta: entra de golpe. tensa: suena también la capa de tambores y cuerdas. */
  function quiere() {
    if (prueba) return prueba; if (S.fase === 'nacer' || S.eclosion) return null; if (!E.equipo.length) return { k: 'kizuna', n: 'elige' };
    if (panelAbierto && pest === 'casa') return { k: 'casa' };
    if (S.duelo && !S.verJardin) { const m = S.duelo.maz, j = jefeVivo(); if (m === 'grieta') return { k: 'grieta', tensa: S.grieta && S.grieta.t < 25 }; if (m === 'jefe') return { k: S.duelo.guar >= 10 ? 'final' : 'jefe', corta: 1, tensa: j && vidaJ(j) < 0.35 }; if (m) return { k: 'mazmorra', tensa: !!j }; return { k: 'liga', tensa: S.enemigos.filter((e) => e.c.vida > 0).length === 1 }; }
    if (S.modoLiga) return { k: 'liga' }; if (S.verJardin) return { k: 'jardin' };
    const n = Math.floor(E.prof / 20), fin = E.prof % 20 === 19, j = S.fase === 'combate' && jefeVivo(), op = DIF[E.dif || 0] || {};
    if (j && fin) return Object.assign({ k: n % 10 === 9 ? 'final' : 'jefe', corta: 1, tensa: vidaJ(j) < 0.35 }, E.dif ? { tr: [0, 1, -2, 2][E.dif] } : null);
    const L = ACTOS[n < 10 ? n : (n * 7 + 3) % 10], a = n + ':' + (E.dif || 0); if (lista.a !== a) { lista.a = a; lista.i = 0; lista.k = ''; } const k = L[[0, 1, 0, 2][lista.i % 4]];
    return Object.assign({ k, tensa: !!j, zona: 1 }, k === 'kizuna' ? null : op); }
  function cambia(q, k) { const viejo = P, t = c.currentTime, mio = ++turno; K0 = k; P = null; if (viejo) { if (viejo.k !== 'kizuna') sitio[viejo.k] = { p: viejo.donde(t), u: Date.now(), v: viejo.vuelta }; viejo.quita(q && q.corta ? 0.25 : 1.1); } if (!q) return; olvida(26e6);
    const K = partitura(q); pide(usa(K, 1), () => { if (mio !== turno) return; const s = sitio[k], sigue = !!(s && !q.corta && Date.now() - s.u < 9e5), a = c.currentTime, N = pista(M, K); N.k = k; N.pon(a + (viejo ? (q.corta ? 0.12 : 0.45) : 0.15), sigue ? Math.floor(s.p / (K.C.c || 16)) * (K.C.c || 16) : q.desde || 0); N.vuelta = sigue ? s.v : 0; if (q.zona && lista.k !== k) { lista.k = k; lista.v = N.vuelta; } N.sube(1, sigue ? 1.5 : 0.06, a); if (q.tensa) N.tension(1, 0.1); P = N; N.programa(a + 0.8); adelanta(); if (q.zona && !(E.oidas = E.oidas || {})[q.k] && !panelAbierto && !(window.tuto && window.tuto.activo)) { E.oidas[q.k] = 1; aviso(`Suena «${T[q.k].t}»`, '#ffd36b'); } /* el título, solo la primera vez que se oye cada tema */ }); } // al volver de un menú o del jardín, el tema sigue por donde iba
  /* Lo que seguramente sonará después, ya hecho: el jefe del acto no puede entrar tarde. */
  function adelanta() { const L = !E.equipo.length ? ['nace', 'llanura'] : E.prof % 20 >= 18 ? [Math.floor(E.prof / 20) % 10 === 9 ? 'final' : 'jefe', 'victoria'] : []; for (const k of L) pide(usa(partitura({ k }))); }
  let saludo = false;
  function tick() { if (!c || c.state !== 'running') return; const t = c.currentTime; if (!saludo) { saludo = true; if (E.equipo.length && !prueba && window.EFE && EFE('entrada')) jingP = t + 1.1; } /* al volver a una partida: Ki-zu-na, y entra la canción */ if (P) P.programa(t + 0.8);
    if (jing) { jing.programa(t + 0.8); if (t > jing.hasta) { jing.quita(0.4); jing = null; } }
    const q = quiere(), k = q ? clave(q) : null;
    if (jing || jingP > t) { if (k !== K0) { if (P) { P.quita(0.5); P = null; } K0 = undefined; } } /* hasta que acabe la sintonía no entra la canción siguiente: empieza por su principio */
    else if (q && q.zona && P && P.k === k && P.vuelta - lista.v >= (lista.i % 2 ? 2 : 3)) { lista.i++; lista.k = ''; return; } /* cada canción de la lista, sus vueltas */
    else if (k === K0) espera = 0; else if (++espera > (K0 === undefined || (q && q.corta) ? 0 : 3)) { espera = 0; cambia(q, k); } /* medio segundo de margen: hay estados que duran un instante */
    if (P && q) P.tension(q.tensa ? 1 : 0, q.tensa ? 0.7 : 2.4);
    // volumen: más bajo con un menú abierto, en las escenas y mientras suena una sintonía
    const menu = panelAbierto && pest !== 'casa', esc = !!(window.escenaViva || window.escenaTapa), m = jing ? 0 : vol('m') * dB(t < agach ? agachN : esc ? -7 : menu ? -3.5 : 0); if (Math.abs(m - nivel) > 0.003 || (m === 0) !== (nivel === 0)) { const baja = m < nivel; nivel = m; for (const g of [M.mus, M.musS, M.musE]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(m, t, baja ? 0.07 : 0.45); } }
    if (tapado !== menu) { tapado = menu; M.tapa.frequency.setTargetAtTime(menu ? 3200 : 18000, t, 0.12); } }
  /* Una sintonía corta (victoria, evolución, nacimiento): calla la canción mientras suena. */
  function sintonia(k, q) { if (!c || E.mudo || c.state !== 'running') return; const K = partitura(Object.assign({ k }, q)); jingP = c.currentTime + 1.5; /* pedida: se espera a que estén sus instrumentos */ pide(usa(K), () => { jingP = 0; if (jing) jing.quita(0.1); const J = pista({ c, gan: M.gan, pan: M.pan, mus: M.jin, musS: M.jinS, musE: M.jinE, ecoT() {} }, K), a = c.currentTime; J.pon(a + 0.06); J.sube(vol('m'), 0.01, a); J.hasta = a + K.L * K.seg + (q && q.cola != null ? q.cola : 0.6); jing = J; J.programa(a + 0.8); }); }
  const D = window.BSO = { NOMBRES, titulo: (k) => T[k].t, vol, partitura,
    get c() { return c; }, get M() { return M; }, get suena() { return P && P.k; }, get pista() { return P; }, get jing() { return jing; }, sintonia, quiere, tick,
    /* Se llama dentro de un toque: antes el navegador no deja sonar nada. */
    arranca() { if (E.mudo || TURBO !== 1) return; if (!c) { try { acSfx = acSfx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } c = acSfx; M = mesa(c); M.efe.gain.value = M.efeS.gain.value = M.efeE.gain.value = vol('e'); setInterval(tick, 120); } if (c.state !== 'running') { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } },
    nivela() { if (!c) return; for (const g of [M.efe, M.efeS, M.efeE]) g.gain.setTargetAtTime(vol('e'), c.currentTime, 0.05); },
    agacha(db, s) { if (c) { agach = c.currentTime + s; agachN = db; } },
    /* Gramola: una canción a elegir, con sus variantes; sin nada, vuelve la del juego. */
    pon(k, op) { prueba = k ? Object.assign({ k }, op) : null; if (k) delete sitio[clave(prueba)]; if (!k) nivel = -1; },
    get puesta() { return prueba && prueba.k; },
    callaS(s) { if (jing) { jing.quita(s || 0.4); jing = null; } },
    /* Al saltarse la intro, el tema entra ya. */
    entra() { if (!c || !P || P.k !== 'kizuna') return; const t = c.currentTime, K = P.K; if ((K.ini - P.donde(t)) * K.seg < 1.6) return; const v = P; P = pista(M, K); P.k = v.k; v.quita(0.5); P.pon(t + 0.3, K.ini); P.sube(1, 0.05, t); P.programa(t + 0.8); },
    /* Acorde que suena ahora y tono de la canción: los efectos se afinan con ellos. */
    acorde() { return (P && c && P.acorde(c.currentTime)) || { r: 2, i: [0, 4, 7], b: 2 }; }, tono() { let K = P && P.K; if (!K) { const q = quiere(); K = q ? partitura(q) : null; } /* aún no suena nada: el de la canción que viene */ return K ? { t: K.ton, m: K.menor } : { t: 2, m: false }; } };
  // Sustituye a la música de la intro de ui.js: quien la llamaba (el primer toque, el botón de sonido) arranca ahora la banda sonora.
  musicaIntro = function () { D.arranca(); musica = { parado: false, enCompas() {}, melodia() { D.entra(); }, parar() {} }; };
  for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) document.addEventListener(e, () => { if (!E.mudo && (!c || c.state !== 'running')) musicaIntro(); }, { capture: true, passive: true });
  // Mientras se mira la portada se van haciendo los instrumentos de lo primero que va a sonar.
  setTimeout(() => { if (E.mudo) return; const q = quiere(); if (!q) return; pide(usa(partitura(q), 1)); if (E.equipo.length && window.EFE) EFE.prepara('entrada'); }, 600);
})();
