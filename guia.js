/* guia.js · «Siguiente paso»: una pastilla en el combate que dice siempre qué conviene hacer ahora y, al tocarla, lleva al sitio exacto.
   No hay una lista fija: mira la partida y elige, así que sirve igual a los cinco minutos que a las ochenta horas.
   Sale de una partida real del 25-12-2026: una hora jugada, perdiendo en la 2-4, con 69.000 de oro, 16 runas y 6 objetos mejores sin usar.
   Para quitarla: sacar 'guia.js' y 'guia.css' de JS_M y CSS_M en web.js. Se prueba con pruebas/guia.js. */
(() => {
  const $q = (s) => document.querySelector(s), eq = () => E.equipo.map((id) => E.cr[id]).filter(Boolean), abierto = (k) => desbloqueada(k), reloj = () => (TURBO === 1 ? Date.now() : T * 1000);
  E.guia = E.guia || {}; const DESCANSA = {}; /* hasta cuándo no se repite cada clase de paso */

  // ---------- qué se puede hacer ----------
  const subibles = () => { let n = 0, de = null; for (const c of eq()) { const el = elemDe(c), k = (HABS[el] || []).filter((d) => rangoHab(c, d.k) < RANGO_MAX && (E.runas[el + ':' + d.k] || 0) >= costeRuna(rangoHab(c, d.k))).length; if (k && !de) de = c.id; n += k; } return { n, de }; };
  const rangos = () => eq().reduce((t, c) => t + Object.values(c.hab || {}).reduce((a, b) => a + (+b || 0), 0), 0), encendidas = () => NODOS.reduce((t, q) => t + (q.id === 'origen' ? 0 : nivelNodo(q)), 0);
  const VALE = { vinculo: 99, fuerza: 4, vitalidad: 3, reflejos: 3, union: 3, coraza: 2.5, critico: 2, cazador: 2 }; /* a igual precio, antes lo que ayuda a ganar */
  const pagables = () => { const L = NODOS.filter((q) => q.id !== 'origen' && abiertoNodo(q) && nivelNodo(q) < q.max && costeNodo(q) <= E.oro); let oro = E.oro, n = 0; for (const c of L.map(costeNodo).sort((a, b) => a - b)) if (oro >= c) { oro -= c; n++; } return { n, q: L.sort((a, b) => (VALE[b.ef] || 1) / costeNodo(b) - (VALE[a.ef] || 1) / costeNodo(a))[0] }; };
  const sinPoner = () => { let n = 0, de = null; for (const c of eq()) { const k = mejorasMochila(c).length; if (k && !de) de = c.id; n += k; } return { n, de }; };
  const relevoDe = () => { let m = null; for (const c of eq()) for (const id of E.caja) { const x = E.cr[id], r = x ? rindeMas(x, c) : 0; if (r && (!m || r > m.r)) m = { c, x, r }; } return m; };
  const porCobrar = () => (E.mis ? [...(E.mis.diarias || []), ...(E.mis.semanales || [])].filter((m) => !m.hecha && progreso(m) >= m.meta).length : 0) + (window.NOV ? NOV.porCobrar() : 0);
  const usosCubo = () => E.cubo.nv * 1e6 + E.cubo.xp, comidasDe = (c) => Object.values(c.nut || {}).reduce((a, b) => a + b, 0);

  // ---------- premios ----------
  const oro = (k) => ({ k: 'oro', n: Math.max(50, Math.round(premioDeFase(Math.max(0, faseTope() - 1)).oro * k)) }), piedra = (el) => ({ k: 'piedra', el, n: 1 });
  const fotoPremio = (r) => (r.k === 'oro' ? ICO_SVG.moneda : r.k === 'piedra' ? `iconos/piedras/${r.el}.png` : r.k === 'runas' ? icoHab(elemDe(eq()[0]), 'golpe') : `iconos/materiales/${r.k}.png`);
  function paga(r) { if (!r) return; if (r.k === 'oro') E.oro += r.n; else if (r.k === 'runas') for (let i = 0; i < r.n; i++) darRuna(); else if (r.k === 'piedra') E.piedras[r.el] = (E.piedras[r.el] || 0) + r.n; else E.materiales[r.k] = (E.materiales[r.k] || 0) + r.n; sucio = true; }

  // ---------- la meta de fondo: la próxima fase redonda ----------
  const dMax = () => E.difMax || 0, faseTope = () => ((E.dif || 0) === dMax() ? E.profMax : ((E.profD || {})[dMax()] || {}).profMax || 0);
  function nuevaMeta() { /* las fases, como se ven: la 1-1 es la 1 y la 2-4, la 24 */
    const a = faseTope() + 1, fin = ZONAS.length * PLANTAS_POR_ZONA; if (a >= fin) return null; let m = (Math.floor(a / 5) + 1) * 5; if (m - a < 2) m += 5; m = Math.min(m, fin);
    const c = eq().find((x) => { const q = requisitosEvo(x); return q && !q.okPiedra && x.nivel >= q.nivel - 3; }); /* si a alguien le falta la piedra para evolucionar, ese es el premio */
    return { k: 'fase', d: dMax(), n0: a, m, t: dMax() ? `Llega a ${DIFS[dMax()].n} ${faseTxt(m)}` : `Llega a la ${faseTxt(m)}`, pr: c ? piedra(elemDe(c)) : oro(1) }; }

  // ---------- los pasos, por orden de lo que más ayuda ----------
  /* mira(): el paso, si toca; n(p): cuánto lleva; vale(p): si aún se puede hacer; va(p): lleva allí. Sin m, es de una sola vez. */
  const PASOS = {
    evo: { menu: 'equipo', mira: () => { const c = eq().find(evoLista); return c && { q: c.id, e: c.etapa || 0, t: `Evoluciona a ${nombreDe(c)}` }; }, n: (p) => (((E.cr[p.q] || {}).etapa || 0) > p.e ? 1 : 0), vale: (p) => !!E.cr[p.q] && E.equipo.includes(p.q) && evoLista(E.cr[p.q]), va: (p) => { selId = p.q; menu('equipo', '#contenido button.evo.activo'); } },
    misiones: { menu: 'misiones', mira: () => { const n = abierto('misiones') ? porCobrar() : 0; return n && { t: n === 1 ? 'Cobra una misión' : `Cobra ${n} misiones` }; }, n: () => (porCobrar() ? 0 : 1), va: () => { if (window.NOV && NOV.porCobrar() && !(E.mis && [...E.mis.diarias, ...E.mis.semanales].some((m) => !m.hecha && progreso(m) >= m.meta))) NOV.tabs('logros'); else if (window.NOV) NOV.tabs('mis'); menu('misiones', () => conTexto('#contenido button', 'Cobrar')); } },
    hueco: { menu: 'mejoras', mira: () => { if (!abierto('mejoras')) return; const q = NODOS.find((x) => x.ef === 'vinculo' && nivelNodo(x) < x.max); return q && abiertoNodo(q) && E.oro >= costeNodo(q) && { q: q.id, e: huecosEquipo(), t: E.caja.length ? 'Mete otro Kizuna en el equipo' : 'Abre otro hueco en el equipo' }; }, n: (p) => (huecosEquipo() > p.e ? 1 : 0), vale: (p) => { const q = NODOS.find((x) => x.id === p.q); return q && E.oro >= costeNodo(q); }, va: (p) => aEstrella(p.q) },
    amistad: { jardin: 1, ico: () => ICO_SVG.corazon, mira: () => { if (!abierto('jardin')) return; const c = eq().find((x) => { const q = requisitosEvo(x); return q && !q.okAfin && x.nivel >= q.nivel - 1; }); if (!c) return; const q = requisitosEvo(c); return { q: c.id, m: q.afinidad, n0: 0, t: `Mima a ${nombreDe(c)} para que evolucione`, pr: q.okPiedra ? oro(0.5) : piedra(elemDe(c)) }; }, n: (p) => Math.floor((E.cr[p.q] || {}).afinidad || 0), vale: (p) => E.equipo.includes(p.q), va: (p) => alJardin(E.cr[p.q]) },
    cofres: { mira: () => (E.cofresP || []).length >= (E.profMax < 20 && !E.difMax ? 4 : MAX_COFRES - 1) /* en el primer acto traen las piezas que faltan */ && { t: 'Abre tus cofres', e: E.cofresP.length }, n: (p) => ((E.cofresP || []).length <= p.e / 2 ? 1 : 0), va: () => { const c = $q('#cofresM .cm:not(.acto)'); if (c) c.click(); } },
    relevo: { menu: 'equipo', mira: () => { const m = E.caja.length ? relevoDe() : null; return m && { q: m.c.id, x: m.x.id, t: m.c.linea === m.x.linea ? `Otro ${nombreDe(m.x)} mejor te espera` : `${nombreDe(m.x)} mejora a ${nombreDe(m.c)}` }; }, n: (p) => (E.equipo.includes(p.x) ? 1 : 0), vale: (p) => E.equipo.includes(p.q) && E.caja.includes(p.x), va: (p) => { selId = p.q; cambioEquipo = E.equipo.indexOf(p.q); menu('equipo', () => document.querySelectorAll('#contenido .cambio-eq .mini-ficha')[E.caja.indexOf(p.x)]); } }, /* uno guardado del mismo tipo que lo haría mejor: al cambiarlo se queda con las piezas y las habilidades (relevo, en ui.js) */
    objetos: { menu: 'equipo', mira: () => { const { n } = sinPoner(); return n > 1 && { t: `Ponte ${n} objetos mejores` }; }, n: () => (sinPoner().n ? 0 : 1), va: () => { const { de } = sinPoner(); if (de) selId = de; menu('equipo', '#contenido .poner-mejor'); } },
    runas: { menu: 'hab', mira: () => { const { n } = abierto('hab') && !E.autoHab ? subibles() : { n: 0 }, k = Math.min(3, n); return k && { m: rangos() + k, n0: rangos(), eq: E.equipo.join(), t: k === 1 ? 'Sube una habilidad' : `Sube ${k} habilidades`, pr: oro(0.25) }; }, n: rangos, vale: (p) => p.eq === E.equipo.join(), sigue: () => subibles().n > 0, va: () => { const { de } = subibles(); if (de) selId = de; menu('hab', '#contenido button.mas.puede'); } },
    estrellas: { menu: 'mejoras', mira: () => { const { n } = abierto('mejoras') ? pagables() : { n: 0 }, k = Math.min(n > 8 ? 5 : 3, n), a = encendidas(); return k && { m: a + k, n0: a, t: k === 1 ? 'Enciende una estrella' : `Enciende ${k} estrellas`, pr: a + k > (E.guia.rec || 0) ? { k: 'runas', n: a < 40 ? 2 : 1 } : null }; }, n: encendidas, vale: (p) => encendidas() >= p.n0 /* al resetear las estrellas se quedaba pidiendo las de antes, en 0 */, sigue: () => pagables().n > 0, va: () => { const { q } = pagables(); if (q) aEstrella(q.id); else menu('mejoras'); } },
    cria: { jardin: 1, ico: () => ICO_SVG.huevo, mira: () => { if (!nivDesb('cria') || (E.incubadoras || 0) <= huevosCria().length) return; for (const el of Object.keys(ELEMENTOS)) { if (!parejaLista(el)) continue; const L = [...E.equipo, ...E.caja].map((id) => E.cr[id]).filter((c) => c && elemDe(c) === el && puedeCriar(c)).sort((a, b) => sumaGenes(b) - sumaGenes(a) || b.nivel - a.nivel), a = L.find((c) => c.sexo === 'M'), b = L.find((c) => c.sexo === 'H'); if (a && b && !motivoNoCria(a, b) && E.oro > 3 * costeCria(a)) return { el, a: a.id, b: b.id, e: huevosCria().length, t: nombreDe(a) === nombreDe(b) ? `Cría con dos ${nombreDe(a)}` : `Cría con ${nombreDe(a)} y ${nombreDe(b)}` }; } }, n: (p) => (huevosCria().length > p.e ? 1 : 0), vale: (p) => !!E.cr[p.a] && !!E.cr[p.b] && puedeCriar(E.cr[p.a]) && puedeCriar(E.cr[p.b]), va: (p) => { S.jardEl = p.el; S.verJardin = true; criaP = p.a; criaM = p.b; pest = 'cria'; if (panelAbierto) pintarPanel(); else abrirPanel(true); senala('.j-criar.activo'); } }, /* con la mejor pareja ya elegida */
    cubo: { menu: 'cubo', mira: () => abierto('cubo') && E.inv.length >= huecosMochila() * 0.6 && grupoSintesis(E.inv.filter((x) => x.tipo && !x.equipado), true) && { e: usosCubo(), t: E.cubo.nv >= 6 ? 'Sintetiza lo que te sobra' : 'Junta 3 objetos en el Cubo', pr: { k: 'polvo', n: 2 } }, n: (p) => (usosCubo() > p.e ? 1 : 0), va: () => { cuboModo = 'obj'; menu('cubo', () => $q('#contenido [data-cubo="todo"]:not([aria-disabled])') || $q('#contenido [data-cubo="rellenar"]'), '#contenido [data-cubo="sint"]:not([aria-disabled])'); } },
    trueque: { menu: 'cubo', mira: () => { if (!abierto('cubo') || E.cubo.nv < NV_CUBO.runa) return; /* las runas del Cubo se abren a nivel 2 */ const mios = new Set([...E.equipo, ...E.caja].map((id) => E.cr[id] && elemDe(E.cr[id]))), n = Object.keys(E.runas).reduce((a, k) => a + (mios.has(k.split(':')[0]) ? 0 : E.runas[k]), 0); return n >= 8 && { e: usosCubo(), t: 'Cambia 5 runas que no usas' }; }, n: (p) => (usosCubo() > p.e ? 1 : 0), va: () => { cuboModo = 'runa'; cuboEl = elemDe(eq()[0]); menu('cubo', '#contenido [data-cubo="rellenar"]', '#contenido [data-cubo="sint"]:not([aria-disabled])'); } }, /* las de tipos que no tiene ninguno de tus Kizuna */
    comida: { jardin: 1, mira: () => { if (!abierto('jardin')) return; const c = eq().find((x) => !hambreJ(x) && COMIDAS.some((f) => ((x.nut || {})[f.k] || 0) < 20) && E.oro > 10 * costeComida(x)); return c && { q: c.id, e: comidasDe(c), t: `Dale de comer a ${nombreDe(c)}` }; }, n: (p) => (E.cr[p.q] && comidasDe(E.cr[p.q]) > p.e ? 1 : 0), vale: (p) => E.equipo.includes(p.q), va: (p) => { alJardin(E.cr[p.q]); selComida = p.q; pest = 'comida'; abrirPanel(true); pintarPanel(); senala('.j-plato button.activo'); } },
    gremio: { menu: 'aldea', mira: () => { if (!abierto('aldea')) return; return A.gremio ? porCobrarG() && { t: 'Cobra el premio del gremio' } : { u: 1, t: 'Únete a un gremio' }; }, n: (p) => ((p.u ? A.gremio : !porCobrarG()) ? 1 : 0), va: () => { aldeaTab = 'gremio'; menu('aldea', () => conTexto('#contenido button', A.gremio ? 'Cobrar' : 'Unirse')); } }, /* el último: solo sale cuando no hay nada que ayude más */
  };
  const PAUSA = { cofres: 60, relevo: 600, objetos: 45, runas: 25, estrellas: 25, cubo: 400, trueque: 900, comida: 700, amistad: 30, cria: 900, gremio: 900 }; /* segundos hasta volver a pedir lo mismo: entre medias se ve la meta de la fase */
  const SEGUIDOS = ['runas', 'estrellas', 'objetos'], calma = () => Math.min(8, 1 + (faseTope() + 200 * dMax()) / 25); /* los que se repiten sin parar se van espaciando: al principio, algo cada medio minuto engancha; en el acto 2 ya cansaba */

  // ---------- llevar al sitio ----------
  function senala(sel, luego) { if (!sel || TURBO !== 1) return; const t0 = Date.now(); let t1 = 0, ult = null;
    const i = setInterval(() => { const a = Date.now(), el = typeof sel === 'function' ? sel() : $q(sel); if (t1 ? a - t1 > 2700 : a - t0 > 1800) { clearInterval(i); if (ult) ult.classList.remove('guia-foco'); return; }
      if (!el || el === ult || !el.getBoundingClientRect().width) return; if (!t1) { t1 = a; el.scrollIntoView({ block: 'nearest' }); } ult = el; el.classList.add('guia-foco'); /* si el menú se repinta mientras tanto (en combate, casi cada segundo), la señal pasa al botón nuevo */
      if (luego) el.addEventListener('click', () => { clearInterval(i); el.classList.remove('guia-foco'); setTimeout(() => senala(luego), 200); }, { once: true }); /* al tocarlo, la señal pasa a lo siguiente */ }, 90); }
  function menu(k, sel, luego) { S.verJardin = false; pest = k; if (panelAbierto) pintarPanel(); else abrirPanel(true); senala(sel, luego); }
  function aEstrella(id) { const q = NODOS.find((x) => x.id === id); if (!q) return; nodoArbol = q.id; arbolCam = { x: q.x, y: q.y }; arbolZoom = 1.4; arbolAjustar = false; verBonos = false; pestVista = 'mejoras'; /* si no, al abrir vuelve al Origen */ menu('mejoras'); }
  function alJardin(c) { if (!c) return; if (panelAbierto) abrirPanel(false); S.jardEl = elemDe(c); S.verJardin = true; const centra = (n) => { const j = jard[c.id], p = j && window.kizunaPt && kizunaPt(c.id); if (!S.verJardin) return; if (p && window.irZonaJ) irZonaJ(((j.x - 190) * (window.innerWidth / 380)) / p.s); else if (n) setTimeout(() => centra(n - 1), 250); }; setTimeout(() => centra(8), 350); }
  window.guiaMenu = menu; window.guiaJardin = alJardin;

  // ---------- elegir y dar por hecho ----------
  const cola = () => (E.guia.cobrar = E.guia.cobrar || []);
  function piensa() {
    const g = (E.guia = E.guia || {}), a = reloj(); if (!E.equipo.length) return;
    if (g.meta && g.meta.d === dMax() && faseTope() + 1 >= g.meta.m) { cola().push({ t: `¡Has llegado a la ${faseTxt(g.meta.m)}!`, pr: g.meta.pr }); g.meta = null; }
    if (!g.meta || g.meta.d !== dMax()) g.meta = nuevaMeta();
    let p = g.paso, P = p && PASOS[p.k];
    if (p && (!P || (P.vale && P.n(p) < (p.m || 1) && !P.vale(p)))) p = g.paso = null;
    if (p) { const n = P.n(p); if (n >= (p.m || 1) || (P.sigue && n > p.n0 && !P.sigue())) { /* también si ha hecho parte y ya no queda con qué seguir */
        DESCANSA[p.k] = a + (PAUSA[p.k] || 5) * 1000 * (SEGUIDOS.includes(p.k) ? calma() : 1); g.paso = null; g.n = (g.n || 0) + 1; if (p.k === 'estrellas') g.rec = Math.max(g.rec || 0, encendidas()); if (p.pr) cola().push({ t: '¡Conseguido!', pr: p.pr }); else hecho = Date.now() + 1300; p = null; sucio = true; }
      else if (P.sigue && !P.sigue()) p = g.paso = null; /* se ha quedado sin con qué: no se pide lo que no se puede */
      else if (p.ul !== n) { p.ul = n; p.vis = 0; }
      else if (p.vis > 80) { DESCANSA[p.k] = a + 240000; p = g.paso = null; } } /* lleva un rato a la vista sin que le hagan caso: que pase el siguiente */
    if (!p && !(hecho > Date.now())) for (const k in PASOS) { if ((DESCANSA[k] || 0) > a) continue; const q = PASOS[k].mira(); if (q) { g.paso = Object.assign({ k, vis: 0, ul: PASOS[k].n(q) }, q); break; } }
    while (cola().length > 3) paga(cola().shift().pr);
  }

  // ---------- la pastilla ----------
  let caja = null, firma = '', hecho = 0, espera = 0, apuro = 0;
  const estorba = () => window.ESPERA_TOQUE || panelAbierto || S.duelo || S.modoLiga || S.grieta || window.escenaViva || S.eclosion || (window.tuto && tuto.activo) || !E.tutos || !E.tutos.mejoras || S.fase === 'elegir' || S.fase === 'nacer' || document.body.classList.contains('inicio') || !!$q('.fo-fondo, .vuelta, body > .registro');
  function vuelan(img, n, a) { const r0 = caja.getBoundingClientRect(), b = (a && a.getBoundingClientRect()) || r0; for (let i = 0; i < n; i++) { const m = document.createElement('img'), x = r0.right - 40 + (Math.random() - 0.5) * 40, y = r0.top + r0.height / 2 - 12, x1 = b.left + Math.min(20, b.width / 2) - 12, y1 = b.top + b.height / 2 - 12; m.src = img; m.alt = ''; m.className = 'guia-vuela'; document.body.append(m);
    m.animate([{ transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 }, { transform: `translate(${x + (Math.random() - 0.5) * 70}px,${y + 14 + Math.random() * 34}px) scale(1.15)`, opacity: 1, offset: 0.35 }, { transform: `translate(${x1}px,${y1}px) scale(.55)`, opacity: 0.9 }], { duration: 640, delay: i * 45, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'backwards' }).onfinish = () => m.remove(); } }
  function cobra() { const c = cola().shift(); if (!c) return; paga(c.pr); espera = 0; if (caja && c.pr) { vuelan(fotoPremio(c.pr), c.pr.k === 'oro' ? 7 : Math.min(3, c.pr.n), c.pr.k === 'oro' ? $q('#mOro') : $q(`#pestanas button[data-k="${c.pr.k === 'runas' ? 'hab' : c.pr.k === 'piedra' ? 'equipo' : 'cubo'}"]`)); if (TURBO === 1) sfx('mision'); if (window.vibra) vibra(12); } pinta(); }
  function toca() { if (!caja || caja.classList.contains('fuera')) return; if (cola().length) return cobra(); const p = E.guia.paso; if (window.vibra) vibra(8); if (p && PASOS[p.k]) { p.vis = 0; return PASOS[p.k].va(p); } if (E.guia.meta && abierto('mapa')) menu('mapa'); }
  const icoMenu = (k) => { const i = $q(k === 'jardin' ? '#bJardinM img' : `#pestanas button[data-k="${k}"] img`); return i ? i.src : ''; };
  function pinta() {
    if (!window.MOVIL || typeof E === 'undefined') return; const g = (E.guia = E.guia || {}), p = g.paso, P = p && PASOS[p.k];
    const fuera = !!estorba() || (S.verJardin && !(cola().length || p || hecho > Date.now())) /* en el jardín también guía (antes, al acabar allí un paso, te quedabas sin saber por dónde seguir); solo la meta de la fase espera a la aventura */ || (!cola().length && !p && !g.meta && !(hecho > Date.now()));
    if (!caja) { caja = document.createElement('button'); caja.id = 'guia'; caja.className = 'fuera'; caja.innerHTML = '<img class="g-ico" alt=""><span class="g-txt"><small></small><b></b></span><span class="g-pr"><img alt=""><i></i></span><u><i></i></u>'; caja.addEventListener('click', toca); document.body.append(caja); }
    if (fuera) { if (!caja.classList.contains('fuera')) caja.classList.add('fuera'); return; }
    const c = cola()[0], corto = !c && hecho > Date.now(), x = c || (corto ? { t: '¡Hecho!' } : p || g.meta), n = c || corto ? 1 : p ? P.n(p) : faseTope() + 1, m = c || corto ? 1 : x.m || 1, n0 = c || corto ? 0 : x.n0 || 0, hay = m - n0 > 1 && !c && !corto, van = Math.max(0, n - n0), de = m - n0;
    const txt = p && !c && !corto && p.k === 'amistad' && S.verJardin ? `Toca a ${nombreDe(E.cr[p.q])}` : x.t, ico = c ? fotoPremio(c.pr) : corto ? '' : p ? (p.k === 'cofres' ? (($q('#cofresM .cm:not(.acto) img') || {}).src || '') : P.ico ? P.ico(p) : icoMenu(P.jardin ? 'jardin' : P.menu)) : icoMenu('mapa');
    const f = [txt, van, de, ico, c ? 'c' : corto ? 'h' : '', x.pr ? x.pr.k + x.pr.n : '', apuro > Date.now()].join('|'), nuevo = firma.split('|')[0] !== txt; if (nuevo) espera = 0;
    if (c && (espera += 0.5) > 14) return cobra(); /* si no se toca, se cobra solo: nunca se queda atascada */
    if (p && !c) p.vis += 0.5;
    if (f !== firma) { firma = f; caja.classList.toggle('lista', !!c); caja.classList.toggle('hecha', corto);
      const [im, tx, pr, ba] = caja.children; im.style.display = ico ? '' : 'none'; if (ico && im.src !== ico) im.src = ico; tx.firstChild.textContent = c ? 'Toca para cobrar' : corto ? '' : apuro > Date.now() ? 'Para ganar aquí' : 'Siguiente paso'; tx.lastChild.textContent = txt + (hay && p ? ` ${p.k === 'amistad' ? '♥ ' : ''}${Math.min(van, de)}/${de}` : '');
      pr.style.display = x.pr ? '' : 'none'; if (x.pr) { pr.firstChild.src = fotoPremio(x.pr); pr.lastChild.textContent = '+' + fmt(x.pr.n); } ba.style.display = hay ? '' : 'none'; ba.firstChild.style.width = Math.min(100, (100 * van) / de) + '%';
      if (nuevo) { caja.classList.remove('entra'); void caja.offsetWidth; caja.classList.add('entra'); } }
    caja.classList.remove('fuera');
  }
  setInterval(() => { if (!window.MOVIL || TURBO !== 1 || document.hidden || typeof E === 'undefined' || !E.equipo) return; if (!estorba() || S.verJardin || panelAbierto) piensa(); /* también dentro de los menús: al cerrarlos ya está puesto lo siguiente */ pinta(); }, 500);
  { const f = abrirPanel; abrirPanel = function () { const r = f.apply(this, arguments); if (window.MOVIL && caja) pinta(); return r; }; } /* se quita en cuanto se abre un menú */
  { const f = nuevaPlanta; nuevaPlanta = function () { const r = f.apply(this, arguments); if (TURBO !== 1 && window.MOVIL && E.tutos) { piensa(); while (cola().length) paga(cola().shift().pr); } return r; }; } /* en las simulaciones se cobra al empezar cada fase */
  // Tras dos derrotas seguidas en la misma fase se fija en la pastilla (progreso.js): devuelve false si solo queda seguir luchando.
  window.GUIA = { llama: () => { piensa(); if (!E.guia.paso) return false; apuro = Date.now() + 12000; if (caja) { caja.classList.remove('llama'); void caja.offsetWidth; caja.classList.add('llama'); } return true; }, toca, piensa, cobra, estado: () => ({ paso: E.guia.paso || null, meta: E.guia.meta || null, cobrar: cola().length, fuera: !caja || caja.classList.contains('fuera') }), PASOS };

  // ---------- ficha de evolución: qué falta y cómo se consigue ----------
  window.verEvo = (c) => {
    const q = requisitosEvo(c); if (!q) return; document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove()); const el = elemDe(c), am = Math.floor(c.afinidad || 0), pd = E.piedras[el] || 0;
    const fila = (ok, img, nom, van, de, como) => h('div', { class: 'ge-fila' + (ok ? ' ok' : '') }, h('img', { src: img, alt: '' }), h('div', null, h('b', null, nom, h('span', null, ok ? '✓' : `${van}/${de}`)), ok ? null : h('u', null, h('i', { style: `width:${Math.min(100, (100 * van) / de)}%` })), ok ? null : h('small', null, como)));
    const fondo = h('div', { class: 'fo-fondo', onclick: () => cierra() }), cierra = () => { hoja.remove(); fondo.remove(); }, enJardin = !q.okAfin && abierto('jardin');
    const hoja = h('div', { class: 'ficha-obj ge-hoja', style: `--c:${ELEMENTOS[el].color}` }, h('div', { class: 'ge-cab' }, h('div', { class: 'ge-cara' }, retrato(formaDe(c), 1)), h('span', null, '›'), h('div', { class: 'ge-cara' }, retrato(q.forma)), h('div', null, h('small', null, 'Evoluciona a'), h('b', null, q.forma.nombre))),
      fila(q.okNivel, icoMenu('equipo'), `Nivel ${q.nivel}`, c.nivel, q.nivel, 'Sube luchando.'), fila(q.okAfin, ICO_SVG.corazon, `Amistad ${q.afinidad}`, am, q.afinidad, abierto('jardin') ? 'Mímalo, juega con él o dale de comer en el jardín.' : 'Se consigue en el jardín, que se abre muy pronto.'), fila(q.okPiedra, `iconos/piedras/${el}.png`, `Piedra de ${ELEMENTOS[el].nombre}`, pd, 1, 'La sueltan los jefes.'),
      h('div', { class: 'fo-bot' }, enJardin ? h('button', { class: 'principal', onclick: () => { cierra(); alJardin(c); } }, 'Ir a mimarlo') : null, h('button', { 'data-a': 'cerrar', onclick: () => cierra() }, 'Cerrar')));
    document.body.append(fondo, hoja); };
})();
