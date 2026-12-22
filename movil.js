// Versión móvil en vertical. De arriba abajo: notificaciones, menú abierto, juego y barra de menús. Arte en ui-movil/ y fondos-movil/.
(function () {
  const $ = (id) => document.getElementById(id);
  const RECORTE_X = 196, RECORTE_AN = 368; // trozo de la escena (760 de ancho) que se ve en vertical: el combate
  const fondoM = document.createElement('canvas'); fondoM.id = 'fondoM'; document.body.prepend(fondoM);
  const frenteM = document.createElement('canvas'); frenteM.id = 'frenteM'; document.body.append(frenteM); // la capa más cercana a la cámara, por DELANTE de los Kizuna
  const barra = document.createElement('div'); barra.id = 'barraM'; document.body.append(barra);
  const juegoM = document.createElement('div'); juegoM.id = 'juegoM'; juegoM.innerHTML = '<span id="mZona"></span><button id="bJardinM"></button><span id="mOro"></span>'; document.body.append(juegoM);
  window.FONDO_FUERA = true;
  const pes = $('pestanas'), panel = $('panel'), fr = $('franja'), elegir = $('elegir');
  let panX = 190; // en el jardín y la liga se ve la mitad de la escena y se desliza con el dedo
  let geo = { top: 0, h: 96, k: 1, x0: RECORTE_X }, vert = null;

  // Pestañas: tocar una abre el menú en ella; tocar la activa lo cierra.
  pes.addEventListener('click', (e) => {
    if (!document.body.classList.contains('movil')) return; const b = e.target.closest('button'); if (!b || b.classList.contains('bloq')) return;
    if (b.classList.contains('activo') && panelAbierto) { e.stopImmediatePropagation(); e.preventDefault(); abrirPanel(false); }
  }, true);
  pes.addEventListener('click', (e) => { if (document.body.classList.contains('movil') && !panelAbierto) { const b = e.target.closest('button'); if (b && !b.classList.contains('bloq')) abrirPanel(true); } });

  { let x = null, px = 0, p0 = 0;
    fr.addEventListener('touchstart', (e) => { if (vert && (S.verJardin || S.modoLiga)) { x = e.touches[0].clientX; px = panX; p0 = window.panoJ || 0; } }, { passive: true });
    fr.addEventListener('touchmove', (e) => { if (x == null) return; if (S.verJardin) { window.panoJ = Math.max(0, Math.min(1, p0 - (e.touches[0].clientX - x) / window.innerWidth / 1.5)); return; } panX = Math.max(0, Math.min(380, px - (e.touches[0].clientX - x) / geo.k)); colocar(); }, { passive: true });
    fr.addEventListener('touchend', () => { x = null; }, { passive: true }); }
  function colocar() {
    const m = window.innerHeight > window.innerWidth; window.MOVIL = m; document.body.classList.toggle('movil', m);
    const raiz = $('raiz');
    if (m !== vert) {
      vert = m;
      if (m) { document.body.append(pes); document.body.append(elegir); vestirPestanas(); }
      else { const v = panel.querySelector('.ventana:not(.arcon)'); if (v) v.append(pes); fr.append(elegir); fr.style.transform = ''; if (E.equipo.length) pintarPanel(); }
    }
    if (!m) { window.FONDO_FUERA = false; // horizontal: la franja de siempre (con su fondo), escalada para que quepa
      const w = raiz.offsetWidth || 760, hh = raiz.offsetHeight || 140, k = Math.min(2.5, window.innerWidth / w, (window.innerHeight - 10) / hh);
      Object.assign(raiz.style, { left: '50%', right: 'auto', width: 'max-content', transformOrigin: 'bottom center', transform: 'translateX(-50%) scale(' + k + ')' });
      return;
    }
    document.body.classList.toggle('jardin', !!S.verJardin); const W = window.innerWidth, H = window.innerHeight, ancha = S.verJardin || S.modoLiga, an = ancha ? 380 : RECORTE_AN; if (!ancha) panX = 190; const x0 = ancha ? panX : RECORTE_X;
    // De arriba abajo (en unidades de una pantalla de 720 de ancho): notificaciones 140, menú, juego 380 y barra de menús 140.
    const u = W / 720, k = W / an, h = 96 * k, barH = Math.round(140 * u), navH = Math.round(140 * u), juegoH = Math.round(380 * u);
    document.body.style.setProperty('--barH', barH + 'px'); document.body.style.setProperty('--navH', navH + 'px'); document.body.style.setProperty('--u', u);
    const sueloY = H - navH - Math.round(110 * u), top = Math.round(sueloY - 81 * k);
    geo = { top, h, k, x0, u, sueloY }; { const f = $('filaBotin'); if (f) { ['top', 'bottom', 'left', 'right', 'transform'].forEach((p) => f.style.removeProperty(p)); f.style.setProperty('zoom', (barH * 0.8 / 74).toFixed(3), 'important'); } } $('log').style.setProperty('width', 'auto', 'important');
    fr.style.transform = `translate(${-x0 * k}px, ${top}px) scale(${k})`;
    const panTop = barH, panBot = navH + Math.min(juegoH, Math.floor((H - barH - navH) * .44)); document.body.style.setProperty('--panTop', panTop + 'px'); document.body.style.setProperty('--panBot', panBot + 'px');
    const jt = panelAbierto ? H - panBot : barH; Object.assign(juegoM.style, { top: jt + 'px', height: (H - navH - jt) + 'px' }); juegoM.classList.toggle('marco', !!panelAbierto);
    // El marco del menú ocupa justo su hueco y se ve entero (las cuatro esquinas); lo que no cabe se desplaza DENTRO del marco.
    const kb = Math.min(1.6, W / 440), kp = kb, hueco = H - panTop - panBot, v = panel.querySelector('.ventana:not(.arcon)'), extra = panel.querySelector('.ventana.arcon');
    document.body.style.setProperty('--altoV', Math.floor(hueco / kp) + 'px'); // alto exacto del marco del menú (sin zoom)
    panel.classList.toggle('con-extra', !!extra);
    if (Math.abs(kp - (parseFloat(document.body.style.getPropertyValue('--kp')) || 0)) > 0.005) document.body.style.setProperty('--kp', kp.toFixed(3));
  }

  // Fondo de pantalla completa: el cielo y las montañas de la zona en grande detrás de la franja, y el suelo continuado debajo.
  let colSuelo = '#2a2a20', tCol = 0;
  const fundidoM = document.createElement('div'); fundidoM.id = 'fundidoM'; document.body.append(fundidoM);
  const veloM = document.createElement('div'); veloM.id = 'veloM'; document.body.append(veloM); // con un menú abierto el paisaje se apaga y solo destacan los Kizuna // el fundido al cambiar de fase cubre toda la escena, no solo la franja
  function pintarFondoM() {
    const panos = {}; let panoV = 0; const capasJard = {};
  // Jardín por capas (de lejos a cerca): cielo, fondo lejano, fondo cercano, camino de los Kizuna y, delante de ellos, el suelo más cercano.
  const PROF_J = [['cielo', 0.12], ['lejos', 0.35], ['medio', 0.65], ['suelo', 1], ['frente', 1]];
  function capasJ(el) { const k = el || 'planta'; let l = capasJard[k]; if (!l) l = capasJard[k] = PROF_J.map(([n, f]) => { const im = new Image(); im.src = `jardin-movil/panorama/${k}/${n}.png`; return [n, im, f]; }); return l.every(([, im]) => im.complete && im.naturalWidth) ? l : null; }
  function pintaFrente(pinta) { const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(3, window.devicePixelRatio || 1); if (frenteM.width !== Math.round(W * dpr) || frenteM.height !== Math.round(H * dpr)) { frenteM.width = Math.round(W * dpr); frenteM.height = Math.round(H * dpr); frenteM.style.width = W + 'px'; frenteM.style.height = H + 'px'; } const fg = frenteM.getContext('2d'); fg.setTransform(dpr, 0, 0, dpr, 0, 0); fg.clearRect(0, 0, W, H); fg.imageSmoothingEnabled = true; pinta(fg); }
  function limpiaFrente() { if (frenteM.width) frenteM.getContext('2d').clearRect(0, 0, frenteM.width, frenteM.height); }
  function panoramaJ(el) { const k = el || 'planta'; let im = panos[k]; if (!im) { im = panos[k] = new Image(); im.src = `jardin-movil/panorama/${k}/panorama.png`; } if (im.complete && im.naturalWidth) return im; let r = panos._; if (!r) { r = panos._ = new Image(); r.src = 'jardin-movil/panorama/panorama.png'; } return r.complete && r.naturalWidth ? r : null; }
  requestAnimationFrame(pintarFondoM);
    veloM.classList.toggle('on', !!(vert && panelAbierto));
    fundidoM.style.opacity = vert && window.FONDO_FUERA && S.fundido > 0 ? Math.min(1, S.fundido).toFixed(2) : '0';
    if (!vert) { limpiaFrente(); return; }
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(3, window.devicePixelRatio || 1); // a la resolución real de la pantalla, para que no se vea estirado
    if (fondoM.width !== Math.round(W * dpr) || fondoM.height !== Math.round(H * dpr)) { fondoM.width = Math.round(W * dpr); fondoM.height = Math.round(H * dpr); fondoM.style.width = W + 'px'; fondoM.style.height = H + 'px'; } // en px reales: 100vh no cuenta las barras del navegador
    const g = fondoM.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const esc = $('escena');
    if (performance.now() - tCol > 500 && esc) { tCol = performance.now(); if (S.verJardin) try { const d = esc.getContext('2d').getImageData(0, 94, 760, 1).data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 16) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } colSuelo = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`; } catch (e) {} }
    if (S.verJardin) { // jardín panorámico de su tipo (2880x1280, suelo a 900): se desplaza con el dedo de la zona del Criadero a la de la Casa
      const cj = capasJ(S.jardEl), pm = cj ? null : panoramaJ(S.jardEl);
      if (cj || pm) { window.FONDO_FUERA = true; const s = Math.max(geo.u, geo.sueloY / 900, (H - geo.sueloY) / 380), y0 = Math.round(geo.sueloY - 900 * s), ancho = 2880 * s, pj = window.panoJ = window.panoJ == null ? 0 : window.panoJ; panoV += (pj - panoV) * 0.15;
        const X = (f) => Math.round(-(ancho - W) / 2 - (panoV - 0.5) * (ancho - W) * f); // cada capa se desplaza según su distancia: el cielo casi nada, el camino entero
        g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H);
        if (!cj) { g.drawImage(pm, X(1), y0, ancho, 1280 * s); limpiaFrente(); return; }
        for (const [n, im, f] of cj) if (n !== 'frente') g.drawImage(im, X(f), y0, ancho, 1280 * s);
        pintaFrente((fg) => { const fr = cj.find(([n]) => n === 'frente'); fg.drawImage(fr[1], X(fr[2]), y0, ancho, 1280 * s); }); return; }
    }
    if (S.verJardin) { // el jardín usa el bioma de su tipo (planta → Llanura Esmeralda, fuego → Cráter Escarlata...)
      const zi = typeof TIPO_BIOMA !== 'undefined' ? TIPO_BIOMA.indexOf(S.jardEl) : -1, cj = capasMovil(zi >= 0 ? zi + 1 : 1);
      window.FONDO_FUERA = true; if (!cj) { g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H); return; }
      const s = Math.max(geo.u, geo.sueloY / 900, (H - geo.sueloY) / 380), y0 = Math.round(geo.sueloY - 900 * s), cache = capasListas(cj, s, dpr), w = 2 * cache.w / dpr;
      g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H); for (const [, cv] of cache.l) for (let x = (W - w / 2) / 2 - w; x < W; x += w) g.drawImage(cv, Math.round(x * dpr) / dpr, y0, w + 0.5, cache.h / dpr);
      return;
    }
    const capas = capasMovil(); if (!capas) { window.FONDO_FUERA = true; g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H); return; } // mientras carga el bioma: fondo oscuro, nunca la franja vieja
    window.FONDO_FUERA = true;
    // Fondo vertical (720x1280, suelo a 900): se escala para cubrir la pantalla con el suelo bajo los Kizuna.
    const s = Math.max(geo.u, geo.sueloY / 900, (H - geo.sueloY) / 380), y0 = Math.round(geo.sueloY - 900 * s), cam = S.cam || 0;
    const cache = capasListas(capas, s, dpr), w = 2 * cache.w / dpr; // periodo: original + espejo
    g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H);
    let delante = null;
    for (const [n, cv, vel] of cache.l) {
      let off = ((cam * vel * 0.45) * s) % w; if (off < 0) off += w;
      if (n === 'frente') { delante = [cv, off]; continue; }
      for (let x = (W - w / 2) / 2 - off - w; x < W; x += w) g.drawImage(cv, Math.round(x * dpr) / dpr, y0, w + 0.5, cache.h / dpr);
    }
    if (delante) pintaFrente((fg) => { const [cv, off] = delante; for (let x = (W - w / 2) / 2 - off - w; x < W; x += w) fg.drawImage(cv, Math.round(x * dpr) / dpr, y0, w + 0.5, cache.h / dpr); }); else limpiaFrente();
    // Viñeta y luz sobre el suelo: el fondo se oscurece por arriba y por los lados y los Kizuna quedan iluminados.
    const vg = g.createRadialGradient(W / 2, geo.sueloY - 30 * geo.u, 40 * geo.u, W / 2, geo.sueloY - 30 * geo.u, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(255,240,210,0.10)'); vg.addColorStop(0.35, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,18,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  // Capas ya escaladas y con su efecto, guardadas por zona y tamaño: las lejanas desenfocadas y apagadas (profundidad), el suelo nítido.
  const EFECTO = { cielo: 'blur(2px) saturate(.7) brightness(.72)', lejos: 'blur(1.6px) saturate(.75) brightness(.76)', medio: 'blur(1px) saturate(.85) brightness(.82)', cerca: 'saturate(.92) brightness(.9)', suelo: 'none', frente: 'none' };
  let cacheCapas = null;
  function capasListas(capas, s, dpr) {
    const w = Math.ceil(720 * s * dpr), h = Math.ceil(1280 * s * dpr);
    if (cacheCapas && cacheCapas.capas === capas && cacheCapas.w === w && cacheCapas.h === h) return cacheCapas;
    // Dos planos: el paisaje (cielo, lejos, medio y cerca juntos, tal como el cuadro original, algo desenfocado) y el suelo con lo de delante.
    // Las capas lejanas de ChatGPT traen recortes con zonas estiradas: separadas dejarían rastro al desplazarse.
    // Cada plano se repite en espejo (original + volteado): los bordes encajan siempre y no se nota el corte entre una copia y la siguiente.
    const espejo = (pinta) => { const c = document.createElement('canvas'); c.width = 2 * w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; pinta(x); x.save(); x.translate(2 * w, 0); x.scale(-1, 1); pinta(x); x.restore(); return c; };
    const pl = espejo((x) => { for (const [n, im] of capas) if (n !== 'suelo' && n !== 'frente') x.drawImage(im, 0, 0, w, h); });
    const pf = document.createElement('canvas'); pf.width = 2 * w; pf.height = h; const pxf = pf.getContext('2d'); pxf.filter = `blur(${(2.6 * dpr).toFixed(1)}px) saturate(.8) brightness(.8)`;
    for (const dx of [-2 * w, 0, 2 * w]) pxf.drawImage(pl, dx, 0); /* tres copias: el desenfoque no deja costuras al repetir */
    const l = [['paisaje', pf, 0.12]].concat(capas.filter(([n]) => n === 'suelo' || n === 'frente').map(([n, im, vel]) => [n, espejo((x) => x.drawImage(im, 0, 0, w, h)), vel]));
    return (cacheCapas = { capas, w, h, l });
  }
  const VEL = { cielo: 0, lejos: 0.06, medio: 0.16, cerca: 0.34, suelo: 1, frente: 1.5 }, imgsMovil = {};
  function capasMovil(fija) {
    if (!fija && (typeof fondo === 'undefined' || !fondo)) return null;
    const i = fija ? fija - 1 : ZONAS.indexOf(fondo.zona), n = i < 0 ? 1 : (i % 10) + 1; let l = imgsMovil[n];
    if (!l) l = imgsMovil[n] = Object.keys(VEL).map((c) => { const im = new Image(); im.src = `fondos-movil/${n}-${c}.png`; return [c, im, VEL[c]]; });
    return l.every(([, im]) => im.complete && im.naturalWidth) ? l : null;
  }
  requestAnimationFrame(pintarFondoM);
  setTimeout(() => { for (let z = 1; z <= 10; z++) capasMovil(z); }, 0); // los 10 biomas empiezan a cargar ya

  // Botón jardín / aventura en la zona del juego (el jardín es el de tu primer Kizuna; se cambia de tipo desde el propio jardín).
  setInterval(() => { const b = $('bJardinM'); if (!b) return; const ver = mej('desb_jardin') > 0 || S.verJardin || (window.tuto && window.tuto.activo); b.style.display = ver && S.fase !== 'elegir' && S.fase !== 'nacer' ? '' : 'none'; b.textContent = S.verJardin ? '⚔ Aventura' : '🌿 Jardín'; }, 300);
  document.addEventListener('click', (e) => { if (e.target && e.target.id === 'bJardinM') { if (!S.verJardin && E.equipo.length) S.jardEl = S.jardEl && [...E.equipo, ...E.caja].some((id) => elemDe(E.cr[id]) === S.jardEl) ? S.jardEl : elemDe(E.cr[E.equipo[0]]); S.verJardin = !S.verJardin; } });
  // Fase y oro en la zona del juego.
  function pintarBarra() {
    const z = $('hZona'), o = $('hOro'); $('mZona').textContent = (z && z.textContent) || ''; $('mOro').textContent = ((o && o.textContent) || '').trim() ? o.textContent : '';
    if (!vert) $('log').style.setProperty('width', AN + 'px', 'important');
  }

  // La intro, el aviso de nuevo Kizuna y el cofre salen fuera de la franja en vertical.
  function sacar() {
    if (!vert) return;
    const it = fr.querySelector('#intro'); if (it) document.body.append(it);
    document.querySelectorAll('#franja > .registro, #raiz > .registro').forEach((r) => { document.body.append(r); ['left', 'right', 'top', 'bottom'].forEach((p) => r.style.removeProperty(p)); });
  }
  new MutationObserver(sacar).observe(fr, { childList: true }); new MutationObserver(sacar).observe($('raiz'), { childList: true });

  // El cofre: lo coloca el CSS; se anula la colocación de escritorio.
  setTimeout(() => { if (typeof colocarFila === 'function') { const orig = colocarFila; colocarFila = function () { if (!vert) return orig(); const f = $('filaBotin'); if (f) ['top', 'bottom', 'left'].forEach((p) => f.style.removeProperty(p)); }; } }, 0);

  // Pestañas con el arte del móvil: fondo según estado e icono de cada sección.
  const ICONOS_M = new Set(['equipo', 'dex', 'mejoras', 'misiones', 'hab', 'mapa', 'cubo', 'runas', 'aldea']);
  function vestirPestanas() {
    if (!vert || typeof PEST === 'undefined') return;
    pes.querySelectorAll('button').forEach((b) => {
      if (b._vestido) return; b._vestido = 1; const t = b.title || ''; const k = Object.keys(PEST).find((q) => t === PEST[q] || t.startsWith(PEST[q] + ' ·'));
      if (!ICONOS_M.has(k)) { b.hidden = true; return; }
      b.classList.remove('arte'); b.classList.add('pm'); b.dataset.k = k;
      b.setAttribute('aria-label', t);
      if (b.classList.contains('bloq')) { const nv = b.querySelector('.nv-bloq'); b.replaceChildren(Object.assign(document.createElement('img'), { src: `ui-movil-v2/icono-${k}.png`, className: 'ico-m' }), nv || ''); }
      else b.replaceChildren(Object.assign(document.createElement('img'), { src: `ui-movil-v2/icono-${k}.png`, className: 'ico-m' }));
      b.style.removeProperty('background');
    });
  }
  new MutationObserver(vestirPestanas).observe(pes, { childList: true });

  // Cofres arriba, agrupados por grado: una casilla por tipo con su número; al tocarla se abre el más antiguo de ese tipo.
  const cofresM = document.createElement('div'); cofresM.id = 'cofresM'; barra.append(cofresM); let firmaC = '', bloqC = 0;
  function pintarCofresM() {
    if (!vert || typeof E === 'undefined') return; const L = E.cofresP || [], g = {};
    for (const o of L) (g[o.r] = g[o.r] || []).push(o);
    const rs = Object.keys(g).map(Number).sort((a, b) => b - a), firma = rs.map((r) => r + ':' + g[r].length).join(',');
    if (firma === firmaC) return; firmaC = firma;
    cofresM.querySelectorAll('.cm').forEach((x) => x.remove());
    for (const r of rs) {
      const d = document.createElement('div'); d.className = 'cm' + (r === cofreNuevo.r && Date.now() < cofreNuevo.hasta ? ' nuevo' : ''); d.style.setProperty('--c', RAREZAS[r].color); d.title = 'Cofre ' + RAREZAS[r].nombre.toLowerCase();
      const im = document.createElement('img'); im.src = 'iconos/cofre-' + r + '.png'; im.onerror = () => { im.onerror = null; im.src = 'iconos/cofre-' + Math.min(4, r) + '.png'; };
      const n = document.createElement('b'); n.textContent = g[r].length; d.append(im, n);
      d.onclick = () => { // abre todos los cofres de ese grado a la vez; cada objeto sale con su animación, en abanico
        if (Date.now() < bloqC) return; const mios = (E.cofresP || []).filter((o) => o.r === r); if (!mios.length) return;
        E.cofresP = E.cofresP.filter((o) => o.r !== r); bloqC = Date.now() + 600;
        const cx = d.offsetLeft + d.offsetWidth / 2, cy = d.offsetTop + d.offsetHeight / 2, n = mios.length;
        mios.forEach((o, k) => {
          abrirObjeto(o);
          const a = document.createElement('div'); a.className = 'sale-objeto'; a.style.setProperty('--c', RAREZAS[o.r].color);
          const dx = n > 1 ? (k - (n - 1) / 2) * Math.min(44, 300 / n) : 0; a.style.left = (cx + dx) + 'px'; a.style.top = cy + 'px'; // dentro de la franja de arriba, a la altura de los cofres a.style.animationDelay = (k * 0.07) + 's';
          const t = document.createElement('small'); t.textContent = n > 1 ? '' : o.nombre; a.append(iconoObjeto(o), t); cofresM.append(a); setTimeout(() => a.remove(), 1600 + k * 70);
        });
        if (n > 4) aviso(`${n} objetos ${RAREZAS[r].nombre.toLowerCase()}s obtenidos`, RAREZAS[r].color);
        sucio = true; pintarCofres(); if (panelAbierto) pintarPanel(); pintarCofresM();
      };
      cofresM.append(d);
    }
  }
  setInterval(pintarCofresM, 300);
  // Cofre nuevo: en el móvil no sale el cartel de abajo; su casilla de la barra de arriba destella.
  let cofreNuevo = { r: -1, hasta: 0 };
  { const avisoAntes = aviso; aviso = function (t, c) { if (vert && typeof t === 'string' && t.startsWith('¡Cofre ')) { const o = (E.cofresP || [])[E.cofresP.length - 1]; if (o) { cofreNuevo = { r: o.r, hasta: Date.now() + 1300 }; firmaC = ''; pintarCofresM(); } return; } return avisoAntes(t, c); }; }

  // Al cambiar de pestaña o abrir el menú, se empieza por arriba (si no, se queda el desplazamiento de la anterior y no se ve la cabecera).
  { let pv = null, ab = false; setInterval(() => { if (!vert) return; if (pest !== pv || panelAbierto !== ab) { if (panelAbierto) { panel.scrollTop = 0; const ct = document.getElementById('contenido'); if (ct) ct.scrollTop = 0; } pv = pest; ab = panelAbierto; } }, 100); }

  // Botón de sonido: la música arranca dentro del toque (lo que el navegador siempre permite) o se silencia.
  const bSon = document.createElement('button'); bSon.id = 'bSonido'; barra.append(bSon);
  const pintarSon = () => {
    bSon.setAttribute('aria-label', 'Sonido');
    bSon.setAttribute('aria-pressed', String(!E.mudo));
  };
  bSon.onclick = () => { E.mudo = !E.mudo; const acs = window.__acs || [];
    if (E.mudo) acs.forEach((c) => c.state === 'running' && c.suspend());
    else { acs.forEach((c) => c.state === 'suspended' && c.resume()); if (typeof musicaIntro === 'function' && (!musica || musica.parado)) { musica = null; musicaIntro(); } }
    pintarSon(); };
  pintarSon(); setInterval(() => { if (E.mudo) (window.__acs || []).forEach((c) => c.state === 'running' && c.suspend()); }, 1000);

  // Arcón y jardín: al abrirse se ven debajo del menú; se desplaza la hoja hasta ellos.
  new MutationObserver((ms) => { if (!vert) return; for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('arcon')) setTimeout(() => n.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }).observe(panel, { childList: true });

  const vestirBotonesMini = () => {
    panel.querySelectorAll('button').forEach((boton) => {
      if (['+', '◀', '▶'].includes(boton.textContent.trim())) boton.classList.add('mini-movil');
    });
  };
  new MutationObserver(vestirBotonesMini).observe(panel, { childList: true, subtree: true });

  // Árbol de mejoras: pellizcar con dos dedos acerca o aleja.
  { let d0 = 0, z0 = 1; const dist = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    document.addEventListener('touchstart', (e) => { if (e.touches.length === 2 && e.target.closest && e.target.closest('canvas.cielo')) { d0 = dist(e); z0 = arbolZoom; } }, { passive: true });
    document.addEventListener('touchmove', (e) => { if (d0 && e.touches.length === 2) { arbolZoom = Math.max(0.35, Math.min(1.6, z0 * dist(e) / d0)); e.preventDefault(); } }, { passive: false });
    document.addEventListener('touchend', (e) => { if (e.touches.length < 2) d0 = 0; }, { passive: true }); }

  // Las pestañas existen aunque el menú esté cerrado; se rehacen al subir de nivel.
  let nivVisto = -1;
  setInterval(() => { colocar(); pintarBarra(); if (vert && !panelAbierto && typeof nivelMax === 'function' && nivelMax() !== nivVisto) { nivVisto = nivelMax(); try { pintarPanel(); } catch (e) {} } }, 250);
  window.addEventListener('resize', colocar);
  // Pantalla «Toca para empezar»: el toque desbloquea el sonido y arranca la intro y la música a la vez.
  if (window.ESPERA_TOQUE) {
    const t = document.createElement('div'); t.id = 'toque'; t.innerHTML = '<div class="toque-logo">Kizuna</div><div class="toque-txt">Toca para empezar</div>'; document.body.append(t);
    const empezar = () => { if (!window.ESPERA_TOQUE) return; (window.__acs || []).forEach((c) => c.state === 'suspended' && c.resume()); window.ESPERA_TOQUE = false; t.remove(); (window._colaToque || []).splice(0).forEach((f) => f()); };
    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => t.addEventListener(ev, empezar));
  }
  colocar(); vestirPestanas(); requestAnimationFrame(() => document.documentElement.classList.remove('pre')); // ya está colocado: se enseña

  // Sin pantalla completa forzada al tocar: Android muestra un aviso cada vez. Instalada como app ya se abre a pantalla completa.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

