// Kizunadex del móvil: lista con el progreso, filtros y tarjetas, y una ficha a todo el menú de cada Kizuna. En el escritorio sigue la de ui.js.
// El menú se crea una sola vez y después solo cambia lo que haya cambiado de verdad: aunque se repinte varias veces por segundo no parpadea, no pierde el sitio y las animaciones no vuelven a empezar.
(function () {
  const dexEscritorio = pDex, pintarBase = pintarPanel, abrirBase = abrirPanel;

  // ---------- dibujos propios (mismo estilo que iconos.js) ----------
  const deg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const svg = (defs, c) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="144" height="144"><defs>${defs}</defs><g stroke="#1a1024" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${c}</g></svg>`);
  const picos = (r1, r2, n) => Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n, r = i % 2 ? r2 : r1; return (24 + Math.sin(a) * r).toFixed(1) + ',' + (24 - Math.cos(a) * r).toFixed(1); }).join(' ');
  const medalla = (a, b, estrella = '#fff') => svg(deg('a', a, b) + deg('b', b, a), `<polygon points="${picos(22, 18.6, 12)}" fill="url(#a)"/><circle cx="24" cy="24" r="13.6" fill="url(#b)" stroke-width="1.6"/><polygon points="${picos(10.4, 4.6, 5)}" fill="${estrella}" stroke-width="1.5"/>`);
  const DIB = {
    ok: svg(deg('a', '#a4f7b8', '#27a657'), '<circle cx="24" cy="24" r="20" fill="url(#a)"/><path d="m14.5 24.500 7 7 12.500-14" fill="none" stroke-width="9.5"/><path d="m14.5 24.500 7 7 12.500-14" fill="none" stroke="#fff" stroke-width="5"/>'),
    ojo: svg(deg('a', '#ffffff', '#d5cbf2'), '<path d="M3.5 24C10 14 16.5 9.5 24 9.5S38 14 44.5 24C38 34 31.5 38.5 24 38.5S10 34 3.5 24z" fill="url(#a)"/><circle cx="24" cy="24" r="8.8" fill="#7a5fd0"/><circle cx="24" cy="24" r="3.8" fill="#1a1024" stroke="none"/><circle cx="27.6" cy="20.2" r="2.4" fill="#fff" stroke="none"/>'),
    fuerte: svg(deg('a', '#b6ffc4', '#2fb45e'), '<path d="M24 4.500 41 23H31.500v20h-15V23H7z" fill="url(#a)"/>'),
    debil: svg(deg('a', '#ffb3a4', '#dd3b3f'), '<path d="M24 43.500 41 25H31.500V5h-15v20H7z" fill="url(#a)"/>'),
    lupa: svg(deg('a', '#dff4ff', '#8fc4f0'), '<path d="m30 30 12.500 12.500" stroke-width="10"/><path d="m30 30 12.500 12.500" stroke="#c98a4a" stroke-width="5"/><circle cx="20.5" cy="20.5" r="14.5" fill="url(#a)"/><path d="M12.500 20.500a8 8 0 0 1 6-7.500" fill="none" stroke="#fff" stroke-width="3"/>'),
  };
  const ico = (src, clase) => h('img', { class: clase || 'kd-i', src, alt: '', draggable: 'false' });
  const boton = (clase, toca, ...hijos) => h('div', { class: clase, role: 'button', onclick: toca }, ...hijos);

  // ---------- datos ----------
  const FORMAS = []; for (const L of ordenDex()) L.formas.forEach((f, i) => FORMAS.push({ n: FORMAS.length + 1, L, i, f, el: L.elem })); // una entrada por forma: su sitio es su número
  const estado = (q) => E.dex[q.L.id + ':' + q.i] || 0; // 0 sin ver, 1 visto, 2 conseguido
  { const f = retar; retar = function (j) { f(j); if (j.maz && S.duelo === j) for (const e of S.enemigos) { const k = e.c.linea + ':' + etapaDe(e.c); if (!E.dex[k]) E.dex[k] = 1; } }; } // los rivales de las mazmorras también cuentan como vistos
  const num = (n) => '#' + String(n).padStart(3, '0'), foto = (L, i, b) => `sprites-hd-w/perfil/${L.id}${b ? '~' : ''}-${i + 1}.webp`; let verBrilla = null; const tieneB = (L) => !!(window.MOVIL && E.brillos && E.brillos[L.id]), conB = (L) => verBrilla === L.id && tieneB(L); /* la ficha puede enseñar los colores del brillante */
  const silueta = (L, i) => (window.rutaCuerpo && rutaCuerpo(L.formas[i])) || null, dibujo = (L, i, v) => { const s = v ? null : silueta(L, i); return h('img', { class: s ? 'sil' : '', src: s || foto(L, i, conB(L)), alt: '', draggable: 'false' }); }; // sin descubrir: la sombra de cuerpo entero (los retratos son solo la cabeza, cortada por un lado)
  // Medallas de la colección: cada una da un 3 % de daño y de vida a todos tus Kizuna, para siempre (BONO_MEDALLA, en juego.js).
  const HITOS = [[10, 'bronce', '#ffd3a8', '#a95f2a'], [25, 'plata', '#ffffff', '#8b99bf'], [50, 'oro', '#fff4ac', '#ec9a1a'], [75, 'diamante', '#d9fcff', '#2f9fdc'], [FORMAS.length, 'Kizuna', '#ffd9fb', '#a63df0']];
  window.medallasDex = () => { let n = 0; for (const q of FORMAS) if (E.dex[q.L.id + ':' + q.i] === 2) n++; return HITOS.filter(([m]) => n >= m).length; }; verStats++; // al cargar, las estadísticas aún no las contaban
  const premio = (n) => `+${Math.round(n * BONO_MEDALLA * 100)}\u00a0% de daño y vida`;
  // Dónde vive cada especie: se le pregunta al propio juego (aplicarEspecies) en cada dificultad y se deja todo como estaba. Cada sitio es [dificultad, acto].
  let sitios = null;
  function viveEn(id) {
    if (!sitios) {
      sitios = {}; const dif = E.dif, antes = ZONAS.map((z) => [z.salvajes, z.tipo]);
      try { for (let d = 0; d < DIFS.length; d++) { E.dif = d; aplicarEspecies(); for (let a = 0; a < 10; a++) { for (const x of ZONAS[a].salvajes) (sitios[x] = sitios[x] || []).push([d, a]); } } }
      finally { E.dif = dif; ZONAS.forEach((z, i) => { [z.salvajes, z.tipo] = antes[i]; }); }
    }
    return sitios[id] || [];
  }
  const tramoDe = (L) => (INICIALES.includes(L.id) ? 0 : 1 + Math.min(...viveEn(L.id).map(([d]) => d), DIFS.length - 1)); // los iniciales van aparte; los demás, por la dificultad en la que viven
  const deViaje = () => (E.expe || []).flatMap((q) => (q ? q.ids : [])), suyos = (L) => [...E.equipo, ...E.caja, ...deViaje()].map((id) => E.cr[id]).filter((c) => c && c.linea === L.id);

  // ---------- estado del menú (dura mientras está abierto) ----------
  let raiz = null, lista, filtros, filaTipos, ficha, hoja, sel = 0 /* número de la ficha abierta */, tocada = 0 /* por cuál se entró */, posLista = 0, posHoja = 0, firmaL = '', firmaT = '';
  let filtro = { estado: 'todos', tipo: null }; const cartas = [], tramos = [], R = {};
  const pasa = (q, v) => (!filtro.tipo || q.el === filtro.tipo) && (filtro.estado === 'todos' || v === { tengo: 2, vistos: 1, faltan: 0 }[filtro.estado]);

  // ---------- lista ----------
  function construir() {
    R.medalla = ico('', 'kd-medalla'); R.tengo = h('b'); R.vistos = h('b'); R.falta = h('div', { class: 'kd-falta' }); R.iV = h('i', { class: 'v' }); R.iT = h('i', { class: 't' });
    R.hitos = HITOS.map(([n]) => { const im = ico(''); return { im, nodo: h('div', { class: 'kd-hito', style: `left:${((n / FORMAS.length) * 100).toFixed(2)}%` }, im, h('span', null, n)) }; });
    R.cab = h('div', { class: 'kd-cab' }, R.medalla,
      h('div', { class: 'kd-cuenta' }, h('div', { class: 'kd-cifra' }, R.tengo, h('span', null, `de ${FORMAS.length} conseguidos`)), R.falta),
      h('div', { class: 'kd-vistos' }, ico(DIB.ojo), R.vistos, h('span', null, 'vistos')),
      h('div', { class: 'kd-barra' }, h('div', { class: 'kd-carril' }, R.iV, R.iT), R.hitos.map((x) => x.nodo)));
    R.est = [['todos', 'Todos'], ['tengo', 'Conseguidos'], ['vistos', 'Solo vistos'], ['faltan', 'Por descubrir']].map(([k, t]) => { const n = h('b'); return { k, n, nodo: boton('kd-est e-' + k, () => filtrar({ estado: k }), n, h('span', null, t)) }; });
    R.tipos = [null, ...Object.keys(ELEMENTOS)].map((k) => ({ k, nodo: boton('kd-tipo' + (k ? '' : ' todos'), () => filtrar({ tipo: filtro.tipo === k ? null : k }), k ? ico(icoTipo(k)) : null, h('span', null, k ? ELEMENTOS[k].nombre : 'Todos')) })); R.tipos.forEach((x) => x.k && x.nodo.style.setProperty('--c', ELEMENTOS[x.k].color));
    filaTipos = h('div', { class: 'kd-tipos' }, R.tipos.map((x) => x.nodo)); filtros = h('div', { class: 'kd-filtros' }, h('div', { class: 'kd-ests' }, R.est.map((x) => x.nodo)), filaTipos);
    [['Iniciales', '#ffcf5a'], ...DIFS.map((d) => [d.n, d.col])].forEach(([nombre, col], t) => { const suyas = FORMAS.filter((q) => tramoDe(q.L) === t); if (!suyas.length) return;
      const cuenta = h('b', { class: 'kd-tr-n' }), nota = h('p', { class: 'kd-tr-nota' });
      for (const q of suyas) { const nom = h('b', { class: 'kd-nom' }), im = h('img', { class: 'kd-foto', loading: 'lazy', decoding: 'async', alt: '', draggable: 'false' }); // la imagen la pone ponLista: depende de si ya lo has visto
        const c = boton('kd-carta', () => { tocada = q.n; ver(q.n); }, h('i', { class: 'suelo' }), im, h('span', { class: 'kd-num' }, num(q.n)), ico(icoTipo(q.el), 'kd-tp'), nom, h('i', { class: 'kd-marca' }));
        c.style.setProperty('--c', ELEMENTOS[q.el].color); Object.assign(c, { _foto: im, _nom: nom, _v: -1, _si: true }); cartas[q.n - 1] = c; }
      tramos.push({ t, suyas, cuenta, nota, nodo: h('div', { class: 'kd-tramo', style: `--d:${col}` }, h('div', { class: 'kd-tr-cab' }, h('b', { class: 'kd-tr-nom' }, nombre), h('span', null, `del ${suyas[0].n} al ${suyas[suyas.length - 1].n}`), cuenta), nota, h('div', { class: 'kd-rejilla' }, suyas.map((q) => cartas[q.n - 1]))) }); });
    R.nada = h('div', { class: 'kd-nada' }, ico(DIB.lupa), h('b'), h('span'));
    lista = h('div', { class: 'kd-lista' }, R.cab, filtros, tramos.map((t) => t.nodo), R.nada);
    filaTipos.addEventListener('scroll', bordes, { passive: true });
    lista.addEventListener('scroll', () => { if (!sel) posLista = lista.scrollTop; }, { passive: true });
    lista.addEventListener('load', (e) => { if (e.target.classList.contains('kd-foto')) e.target.classList.add('ya'); }, true); // cada retrato aparece suave en cuanto llega
    if ('IntersectionObserver' in window) { const cerca = new IntersectionObserver((L) => { for (const x of L) if (x.isIntersecting) { x.target._foto.loading = 'eager'; cerca.unobserve(x.target); } }, { root: lista, rootMargin: '420px 0px' }); cartas.forEach((c) => cerca.observe(c)); } /* los retratos se piden un poco antes de asomar; los demás esperan */
    hacerFicha(); raiz = h('div', { class: 'kd' }, lista, ficha); for (const k of ['ok', 'ojo']) raiz.style.setProperty('--kd-' + k, `url("${DIB[k]}")`);
  }
  function bordes() { const f = filaTipos, x = f.scrollLeft; f.classList.toggle('kd-antes', x > 6); f.classList.toggle('kd-sigue', f.scrollWidth - f.clientWidth - x > 6); } // la fila de tipos se difumina por el lado en el que quedan más
  function filtrar(x) { Object.assign(filtro, x); ponLista(); lista.scrollTop = Math.min(lista.scrollTop, R.cab.offsetHeight + 10); posLista = lista.scrollTop; } // los resultados se ven desde el primero, con los filtros en su sitio
  function ponLista() {
    const est = FORMAS.map(estado), firma = est.join('') + filtro.estado + filtro.tipo + (E.difMax || 0) + '|' + Object.keys(E.brillos || {}).length; if (firma === firmaL) return; firmaL = firma;
    const total = FORMAS.length, tengo = est.filter((v) => v === 2).length, solo = est.filter((v) => v === 1).length, k = HITOS.filter(([n]) => tengo >= n).length, sig = HITOS[k], gris = medalla('#9a8cca', '#57498c', '#d8cdf6');
    R.tengo.textContent = tengo; R.vistos.textContent = tengo + solo; R.iT.style.width = (tengo / total) * 100 + '%'; R.iV.style.width = ((tengo + solo) / total) * 100 + '%';
    R.falta.replaceChildren(!sig ? '¡La tienes completa!' : `A ${sig[0] - tengo} de ${sig[0] === total ? 'completarla' : 'la medalla de ' + sig[1]}`, h('span', { class: 'kd-premio' + (k ? ' si' : '') }, k ? `Tus medallas: ${premio(k)}` : `Cada una: ${premio(1)}`));
    HITOS.forEach(([, , a, b], j) => { const x = R.hitos[j], si = j < k; x.im.src = si ? medalla(a, b) : gris; x.nodo.className = 'kd-hito' + (si ? ' si' : j === k ? ' sig' : ''); });
    R.medalla.src = k ? medalla(HITOS[k - 1][2], HITOS[k - 1][3]) : gris; R.cab.classList.toggle('llena', !sig);
    const cu = { todos: total, tengo, vistos: solo, faltan: total - tengo - solo }; for (const x of R.est) { x.n.textContent = cu[x.k]; x.nodo.classList.toggle('on', filtro.estado === x.k); }
    for (const x of R.tipos) x.nodo.classList.toggle('on', filtro.tipo === x.k);
    if (firmaT !== String(filtro.tipo)) { firmaT = String(filtro.tipo); const x = R.tipos.find((y) => y.k === filtro.tipo).nodo; if (x.offsetWidth) filaTipos.scrollTo({ left: x.offsetLeft - filaTipos.offsetLeft - (filaTipos.clientWidth - x.offsetWidth) / 2, behavior: 'smooth' }); } // el elegido se lleva al centro de la fila
    FORMAS.forEach((q, j) => { const c = cartas[j], v = est[j], si = pasa(q, v);
      if (c._v !== v) { c._v = v; c.className = 'kd-carta ' + ['nada', 'visto', 'tengo'][v]; c._nom.textContent = v ? q.f.nombre : '???'; { const s = v ? null : silueta(q.L, q.i); c._foto.classList.toggle('sil', !!s); c._foto.classList.remove('ya'); c._foto.src = s || foto(q.L, q.i); } c.setAttribute('aria-label', `${v ? q.f.nombre : 'Sin descubrir'}, número ${q.n}, ${['sin ver', 'visto', 'conseguido'][v]}`); }
      c.classList.toggle('kd-br', tieneB(q.L)); if (c._si !== si) { c._si = si; c.hidden = !si; } });
    for (const t of tramos) { const suyas = t.suyas.filter((q) => !filtro.tipo || q.el === filtro.tipo), n = suyas.filter((q) => est[q.n - 1] === 2).length, d = t.t - 1; t.nodo.hidden = !t.suyas.some((q) => cartas[q.n - 1]._si); t.cuenta.textContent = `${n} / ${suyas.length}`; t.nodo.classList.toggle('lleno', n === suyas.length); t.nodo.classList.toggle('cerrado', d > (E.difMax || 0));
      const v = t.t ? null : viveEn(INICIALES[0])[0]; t.nota.textContent = !t.t ? `Eliges uno al empezar${v ? `; el resto, en ${DIFS[v[0]].n}, acto ${v[1] + 1}` : ''}.` : d > (E.difMax || 0) ? `Se abre al completar el acto 10 en ${DIFS[d - 1].n}.` : ''; }
    const hay = tramos.some((t) => !t.nodo.hidden); R.nada.hidden = hay; if (!hay) { const ti = filtro.tipo ? ' de ' + ELEMENTOS[filtro.tipo].nombre : '', T0 = { tengo: ['Todavía no tienes ninguno' + ti, 'Vence a los jefes: a veces se unen a ti.'], vistos: ['Nada por aquí', 'Los que veas en combate y aún no tengas saldrán en esta lista.'], faltan: ['¡Los has visto todos' + ti + '!', 'No queda ninguno por descubrir.'], todos: ['Nada por aquí', ''] }[filtro.estado]; R.nada.children[1].textContent = T0[0]; R.nada.children[2].textContent = T0[1]; }
    if (panelAbierto && pest === 'dex' && k > (E.hitoDex || 0)) { E.hitoDex = k; setTimeout(() => celebrar(k - 1), 450); } // una sola vez por medalla (E.hitoDex: la última celebrada)
  }
  function celebrar(j) {
    if (!raiz || !raiz.isConnected || !panelAbierto || pest !== 'dex') return; const [n, nom, a, b] = HITOS[j], c = h('div', { class: 'kd-fiesta', onclick: () => c.remove() }, h('i', { class: 'rayos' }), ico(medalla(a, b), 'gr'), h('b', null, j === HITOS.length - 1 ? '¡Kizunadex completa!' : `¡Medalla de ${nom}!`), h('span', null, `${n} Kizuna conseguidos`), h('span', { class: 'kd-premio si' }, `${premio(1)} para todos tus Kizuna`));
    raiz.append(c); if (TURBO === 1) sfx('registro'); setTimeout(() => c.classList.add('fuera'), 2600); setTimeout(() => c.remove(), 3000);
  }

  // ---------- ficha ----------
  const MOTAS = { fuego: 'sube', agua: 'sube', oscuro: 'sube', planta: 'cae', tierra: 'cae', aire: 'cruza', rayo: 'brilla', sagrado: 'brilla', psiquico: 'brilla', fisico: 'brilla' }; // cómo se mueven las motas de cada tipo
  const CORTO = { golpe: () => 'Daño a uno', zona: () => 'Daño a todos', rafaga: () => 'Tres golpes', cond: (d) => 'Daño y ' + d.cond, condz: (d) => d.cond[0].toUpperCase() + d.cond.slice(1) + ' a todos', cura: () => 'Cura a uno', curaz: () => 'Cura a todos', escudo: () => 'Escudo a uno', escudoz: () => 'Escudo a todos', poder: () => 'Más daño al equipo' };
  function hacerFicha() {
    R.heroe = h('div', { class: 'kd-heroe' }); R.fijo = h('div', { class: 'kd-fijo' }); R.sec = {};
    const sec = (k, icono, titulo) => { const extra = h('span', { class: 'kd-s-x' }), caja = h('div', { class: 'kd-s-c' }); R.sec[k] = { extra, caja, nodo: h('div', { class: 'kd-sec s-' + k }, h('div', { class: 'kd-s-t' }, ico(icono), h('b', null, titulo), extra), caja) }; return R.sec[k].nodo; };
    hoja = h('div', { class: 'kd-hoja' }, R.heroe, h('div', { class: 'kd-cuerpo' }, sec('historia', ICO_SVG.dex, 'Historia'), sec('evo', ICO_SVG.evolucion || ICO_SVG.mejoras, 'Evolución'), sec('vive', ICO_SVG.mapa, 'Dónde vive'), sec('tipos', ICO_SVG.aventura, 'Fuerte y débil'), sec('mios', ICO_SVG.equipo, 'Tus ejemplares'), sec('hab', ICO_SVG.hab, 'Habilidades')));
    ficha = h('div', { class: 'kd-ficha' }, hoja, R.fijo, boton('kd-volver', volver, ico(ICO_SVG.izq)));
    hoja.addEventListener('scroll', () => { posHoja = hoja.scrollTop; const b = posHoja > R.heroe.offsetHeight * 0.55; if (b !== !!ficha._b) { ficha._b = b; ficha.classList.toggle('bajado', b); } }, { passive: true });
    // deslizar el dedo a los lados pasa al anterior o al siguiente
    let g0 = null, fin = 0;
    ficha.addEventListener('pointerdown', (e) => { if (e.isPrimary) g0 = { x: e.clientX, y: e.clientY, t: Date.now(), va: false }; });
    ficha.addEventListener('pointermove', (e) => { if (!g0 || !e.isPrimary) return; const dx = e.clientX - g0.x, dy = e.clientY - g0.y;
      if (!g0.va) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g0 = null; return; } if (Math.abs(dx) < 12) return; g0.va = true; hoja.classList.remove('de-1', 'de1', 'suelta'); }
      hoja.style.transform = `translateX(${(dx * 0.6).toFixed(1)}px)`; hoja.style.opacity = Math.max(0.35, 1 - Math.abs(dx) / 420).toFixed(2); });
    const soltar = (e) => { if (!g0) return; const g = g0; g0 = null; if (!g.va) return; fin = Date.now(); const dx = e.clientX - g.x; hoja.style.transform = hoja.style.opacity = '';
      if (e.type === 'pointerup' && (Math.abs(dx) > 70 || (Math.abs(dx) > 28 && Date.now() - g.t < 260))) mover(dx < 0 ? 1 : -1); else hoja.classList.add('suelta'); };
    ficha.addEventListener('pointerup', soltar); ficha.addEventListener('pointercancel', soltar);
    ficha.addEventListener('click', (e) => { if (Date.now() - fin < 350) { e.stopPropagation(); e.preventDefault(); } }, true); // el final de un deslizamiento no es un toque
  }
  function ver(n, dir) {
    sel = n; const q = FORMAS[n - 1]; dexSel = q.L.id; if (window.EFE && estado(q)) EFE.voz(q.L.id, { et: q.i }); /* su voz, como en las enciclopedias de siempre */ ficha._b = false; ficha.classList.remove('bajado'); ponerAlDia(); hoja.scrollTop = posHoja = 0; /* ya a la vista: escondida no hace caso */
    hoja.classList.remove('de-1', 'de1', 'suelta'); if (dir) { void hoja.offsetWidth; hoja.classList.add('de' + dir); }
    for (const d of [1, -1]) { const v = vecino(d); if (v) { new Image().src = foto(v.L, v.i); new Image().src = paisaje(v.el); } } // los de al lado, ya pedidos
  }
  const paisaje = (el) => `ui-movil/biomas/${TIPO_BIOMA.indexOf(el) + 1}.webp`;
  function vecino(d) { const L = FORMAS.filter((q) => pasa(q, estado(q)) || q.n === sel); return L.length > 1 ? L[(L.findIndex((q) => q.n === sel) + d + L.length) % L.length] : null; } // dentro de lo que se está filtrando
  function mover(d) { const v = vecino(d); if (v) ver(v.n, d); }
  function volver() {
    const c = cartas[sel - 1], otra = sel !== tocada; sel = 0; dexSel = null; ponerAlDia(); lista.scrollTop = posLista; if (!c || c.hidden) return;
    const L = lista.getBoundingClientRect(), a = c.getBoundingClientRect(), z = L.width / lista.offsetWidth || 1, arriba = filtros.getBoundingClientRect().bottom; if (otra && (a.top < arriba || a.bottom > L.bottom)) { lista.scrollTop += (a.top + a.height / 2 - (arriba + L.bottom) / 2) / z; posLista = lista.scrollTop; } // si has ido pasando fichas, la lista te deja en la última que has visto
    c.classList.remove('vuelve'); void c.offsetWidth; c.classList.add('vuelve');
  }
  const poner = (nodo, firma, hijos) => { if (nodo._f === firma) return; nodo._f = firma; nodo.replaceChildren(...hijos().flat(3).filter((x) => x != null && x !== false)); };
  const pie = (t, clase) => h('p', { class: 'kd-pie' + (clase ? ' ' + clase : '') }, t);
  function ponFicha() {
    const q = FORMAS[sel - 1], v = estado(q), { L, f, el } = q, Q = ELEMENTOS[el], vistas = L.formas.map((_, i) => E.dex[L.id + ':' + i] || 0), nom = v ? f.nombre : '???', S1 = R.sec;
    if (ficha._v !== el + v) { ficha._v = el + v; ficha.style.setProperty('--c', Q.color); ficha.style.setProperty('--k', Q.claro); ficha.dataset.v = v; }
    poner(R.fijo, q.n + '|' + v, () => [h('span', null, num(q.n)), h('b', null, nom)]);
    poner(R.heroe, q.n + '|' + v + '|' + tieneB(L) + conB(L), () => [
      h('div', { class: 'kd-paisaje', style: `background-image:url(${paisaje(el)})` }), h('div', { class: 'kd-velo' }),
      h('div', { class: 'kd-motas m-' + MOTAS[el] }, Array.from({ length: 11 }, (_, i) => h('i', { style: `background-image:url("${icoTipo(el)}");left:${(i * 37 + 9) % 96}%;top:${(i * 53 + 14) % 78}%;--t:${13 + ((i * 7) % 12)}px;animation-duration:${(3.6 + ((i * 5) % 7) * 0.55).toFixed(2)}s;animation-delay:${(-i * 0.83).toFixed(2)}s` }))),
      h('div', { class: 'kd-datos' }, h('span', { class: 'kd-n' }, num(q.n)), h('span', { class: 'kd-t' }, ico(icoTipo(el)), Q.nombre)), h('b', { class: 'kd-nombre' + (nom.length > 9 ? ' largo' : '') }, nom),
      h('div', { class: 'kd-figura' }, h('i', { class: 'halo' }), h('i', { class: 'sombra' }), dibujo(L, q.i, v)),
      h('span', { class: 'kd-sello' }, ico(v === 2 ? DIB.ok : v ? DIB.ojo : DIB.lupa), v === 2 ? 'Conseguido' : v ? 'Visto, aún no lo tienes' : 'Sin descubrir'),
      tieneB(L) ? boton('kd-brilla' + (conB(L) ? ' on' : ''), () => { verBrilla = conB(L) ? null : L.id; ponFicha(); }, ico(ICO_SVG.brillo), 'Brillante') : null,
      boton('kd-pasa ant', () => mover(-1), ico(ICO_SVG.izq)), boton('kd-pasa sig', () => mover(1), ico(ICO_SVG.der))]);
    poner(S1.historia.caja, L.id + '|' + !!v, () => [h('p', null, v ? L.historia || `Criatura de tipo ${Q.nombre.toLowerCase()}.` : 'Nadie sabe mucho de él todavía. Cuando lo veas en combate, su historia quedará apuntada aquí.')]);
    // evolución: cada forma y lo que pide cada paso
    poner(S1.evo.extra, L.formas.length, () => [L.formas.length > 1 ? `${L.formas.length} formas` : null]);
    poner(S1.evo.caja, L.id + '|' + q.i + '|' + vistas.join('') + conB(L), () => (L.formas.length === 1 ? [h('p', null, 'No evoluciona: es único tal como es.')] : [
      h('div', { class: 'kd-cadena n' + L.formas.length }, L.formas.map((x, k) => [
        k ? h('div', { class: 'kd-paso' }, h('span', null, 'Nv. ' + (x.nivel || EVO[k - 1])), h('span', null, ico(ICO_SVG.corazon), afinEvo(k)), h('span', null, ico(`iconos/piedras/${el}.png`, 'kd-i piedra'), 1), ico(ICO_SVG.der, 'kd-fl')) : null,
        boton('kd-eslabon ' + ['nada', 'visto', 'tengo'][vistas[k]] + (k === q.i ? ' aqui' : ''), () => { if (k !== q.i) ver(q.n - q.i + k, k > q.i ? 1 : -1); }, h('i', null, dibujo(L, k, vistas[k])), h('b', null, vistas[k] ? x.nombre : '???'))])),
      pie(`Cada paso pide nivel, amistad y una piedra de tipo ${Q.nombre}. Con 60 de amistad evoluciona antes; con 100, mucho antes.`)]));
    // dónde vive y cómo se consigue
    const vive = viveEn(L.id), dif = vive.length ? vive[0][0] : 0, cerrada = dif > (E.difMax || 0), suBioma = TIPO_BIOMA.indexOf(el);
    poner(S1.vive.extra, dif + '|' + cerrada, () => (vive.length ? [h('em', { style: `--d:${DIFS[dif].col}` }, cerrada ? ico(ICO_SVG.candado) : null, DIFS[dif].n)] : []));
    poner(S1.vive.caja, L.id + '|' + cerrada + '|' + (v === 2) + (q.i ? vistas.slice(0, q.i).includes(2) : ''), () => [
      h('div', { class: 'kd-sitios' }, vive.map(([, a]) => h('div', { class: 'kd-sitio', style: `background-image:url(ui-movil/biomas/${a + 1}.webp)` }, h('span', null, 'Acto ' + (a + 1)), h('b', null, ZONAS[a].nombre)))),
      cerrada ? pie(`La dificultad ${DIFS[dif].n} se abre al completar el acto 10 en ${DIFS[dif - 1].n}.`) : null,
      INICIALES.includes(L.id) ? pie('Es uno de los cuatro iniciales: eliges uno al empezar y a los demás los encuentras aquí.') : vive.some(([, a]) => a === suBioma) ? null : pie(`A veces asoma también por ${ZONAS[suBioma].nombre}, el bioma del tipo ${Q.nombre}.`),
      v === 2 ? null : pie(q.i ? (vistas.slice(0, q.i).includes(2) ? 'Para conseguir esta forma, haz evolucionar al que ya tienes.' : 'Esta forma llega al evolucionar: antes necesitas a su primera forma.') : 'Para conseguirlo, vence a los jefes de sus actos: a veces se unen a ti. También sale de huevos de recompensa y en los Cambios de la Aldea.' /* cualquiera de sus especies puede ser el jefe, también las de una o dos formas */, 'pista')]);
    // contra quién va bien y contra quién mal
    const lado = (clase, dib, t, sub, L2) => h('div', { class: 'kd-lado ' + clase }, h('div', { class: 'kd-l-t' }, ico(dib), h('b', null, t)), h('div', { class: 'kd-l-s' }, sub), L2.map((x) => h('span', { style: `--c:${ELEMENTOS[x].color}` }, ico(icoTipo(x)), ELEMENTOS[x].nombre)));
    poner(S1.tipos.caja, el, () => [h('div', { class: 'kd-lados' }, lado('f', DIB.fuerte, 'Fuerte contra', 'les hace doble daño', FUERTE[el]), lado('d', DIB.debil, 'Débil contra', 'le hacen doble daño', Object.keys(FUERTE).filter((x) => FUERTE[x].includes(el))))]);
    // los tuyos, de toda la especie: primero los del equipo y después los mejores
    const viaje = deViaje(), enEq = (c) => E.equipo.includes(c.id), mios = suyos(L).sort((a, b) => enEq(b) - enEq(a) || b.nivel - a.nivel || sumaGenes(b) - sumaGenes(a)), TOPE = 5; { const no = !mios.length && v < 2; if (S1.mios.nodo.hidden !== no) S1.mios.nodo.hidden = no; }
    poner(S1.mios.caja, L.id + '|' + mios.map((c) => [c.id, c.nivel, etapaDe(c), sumaGenes(c), enEq(c), viaje.includes(c.id), evoLista(c)].join()).join('/'), () => (!mios.length ? [h('p', null, 'Ahora mismo no tienes ninguno.')] : [
      h('div', { class: 'kd-tres' }, [['Tienes', mios.length], ['Mejor nivel', Math.max(...mios.map((c) => c.nivel))], ['Mejores genes', Math.max(...mios.map(sumaGenes))]].map(([t, n]) => h('div', null, h('b', null, n), h('span', null, t)))),
      mios.slice(0, TOPE).map((c) => h('div', { class: 'kd-mio' + (enEq(c) ? ' eq' : '') }, h('i', null, h('img', { src: foto(L, etapaDe(c), c.brilla), alt: '', draggable: 'false' })), h('div', null, h('b', null, `${nombreDe(c)} ${c.sexo === 'H' ? '♀' : c.sexo === 'M' ? '♂' : ''}`), h('span', null, `Nivel ${c.nivel} · genes ${sumaGenes(c)}`), evoLista(c) ? h('span', { class: 'ya' }, 'Ya puede evolucionar') : null),
        enEq(c) ? boton('kd-ir', () => { selId = c.id; pest = 'equipo'; pintarPanel(); }, 'Ver ficha') : h('em', null, viaje.includes(c.id) ? 'De expedición' : 'En el jardín'))),
      mios.length > TOPE ? pie(`Y ${mios.length - TOPE} más.`) : null]));
    // habilidades de su tipo
    poner(S1.hab.extra, el, () => ['de ' + Q.nombre]);
    poner(S1.hab.caja, el, () => [h('p', { class: 'kd-rasgo' }, h('b', null, `Rasgo de ${Q.nombre}: `), RASGO_TIPO[el].txt[0].toLowerCase() + RASGO_TIPO[el].txt.slice(1) + '.'),
      h('div', { class: 'kd-habs' }, HABS[el].map((d) => h('div', null, ico(icoHab(el, d.k)), h('div', null, h('b', null, d.nombre), h('span', null, CORTO[d.k](d)))))), pie(`Se aprenden y se suben de nivel con runas de ${Q.nombre}.`)]);
  }

  // ---------- enlace con el menú ----------
  function ponerAlDia() {
    if (!dexSel) sel = 0; else if (!sel || FORMAS[sel - 1].L.id !== dexSel) { const F = FORMAS.filter((q) => q.L.id === dexSel), m = (v) => F.filter((q) => estado(q) >= v).pop(); sel = (m(2) || m(1) || F[0]).n; } // si otro menú pide una especie (dexSel), se abre su mejor forma
    raiz.classList.toggle('con-ficha', !!sel); ponLista(); if (sel) ponFicha();
  }
  function reiniciar() { filtro = { estado: 'todos', tipo: null }; sel = 0; dexSel = null; posLista = posHoja = 0; ponerAlDia(); lista.scrollTop = 0; filaTipos.scrollLeft = 0; }
  pDex = function () { if (!window.MOVIL) return dexEscritorio(); if (!raiz) construir(); ponerAlDia(); return [raiz]; };
  pintarPanel = function () {
    if (window.MOVIL && panelAbierto && pest === 'dex' && pestVista === 'dex' && raiz && raiz.parentNode === $('contenido')) { sucio = false; refGiro = refMapa = null; vivos = []; if (window.barraMenu) barraMenu(); ponerAlDia(); return; } // ya está puesta: no se quita y se vuelve a poner
    pintarBase(); if (window.MOVIL && pest === 'dex' && raiz) { lista.scrollTop = posLista; hoja.scrollTop = posHoja; bordes(); } /* al volver de otro menú, en el mismo sitio */
  };
  abrirPanel = function (b) { abrirBase(b); if (!b && raiz) setTimeout(() => { if (!panelAbierto) reiniciar(); }, 260); }; // los filtros y la ficha duran lo que el menú está abierto
})();
