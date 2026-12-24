// Versión móvil en vertical. De arriba abajo: notificaciones, menú abierto, juego y barra de menús. Arte en ui-movil/ y fondos-movil/.
(function () {
  const $ = (id) => document.getElementById(id);
  const RECORTE_X = 196, RECORTE_AN = 368; // trozo de la escena (760 de ancho) que se ve en vertical: el combate
  const fondoM = document.createElement('canvas'); fondoM.id = 'fondoM'; document.body.prepend(fondoM);
  const frenteM = document.createElement('canvas'); frenteM.id = 'frenteM'; document.body.append(frenteM); // la capa más cercana a la cámara, por DELANTE de los Kizuna
  const barra = document.createElement('div'); barra.id = 'barraM'; document.body.append(barra);
  const juegoM = document.createElement('div'); juegoM.id = 'juegoM'; juegoM.innerHTML = '<span id="mZona"></span><img id="mClima" alt=""><div id="mBarra"><div class="relleno"></div><div class="marcas"></div></div><span id="mOro"></span><i class="saltoM"></i><button id="bJardinM"></button>'; document.body.append(juegoM);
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
  // Jardín: también se desplaza arrastrando con el ratón (y con el dedo fuera de la franja)
  window.addEventListener('contextmenu', (e) => { if (vert) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); // mantener pulsado en Android lanza «clic derecho»: vendía el objeto sin preguntar
  { let x0 = null, p0 = 0, movido = false;
    document.addEventListener('pointerdown', (e) => { movido = false; /* un arrastre anterior no se come este toque */ if (!vert || !S.verJardin || panelAbierto || (e.target.closest && e.target.closest('button, #panel, #tuto, #pestanas'))) return; x0 = e.clientX; p0 = window.panoJ || 0; movido = false; });
    document.addEventListener('pointermove', (e) => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) movido = true; if (movido) window.panoJ = Math.max(0, Math.min(1, p0 - dx / window.innerWidth / 1.5)); });
    window.addEventListener('pointerup', () => { x0 = null; }, true); /* antes que el bloqueo del tutorial */
    document.addEventListener('click', (e) => { if (movido) { movido = false; e.stopPropagation(); e.preventDefault(); } }, true); } // si arrastró, no es un toque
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
    // De arriba abajo (en unidades de una pantalla de 720 de ancho): cofres 140, barra de menús 140 y el juego hasta abajo. Un menú abierto ocupa todo lo de debajo de la barra de menús.
    const u = W / 720, k = W / an, h = 96 * k, barH = Math.round(140 * u), navH = Math.round(140 * u), juegoH = Math.round(380 * u);
    document.body.style.setProperty('--barH', '0px'); document.body.style.setProperty('--navH', navH + 'px'); /* sin franja de cofres: la barra de menús va arriba del todo */ document.body.style.setProperty('--u', u);
    const sueloY = H - Math.round(130 * u), top = Math.round(sueloY - 81 * k);
    geo = { top, h, k, x0, u, sueloY }; { const f = $('filaBotin'); if (f) { ['top', 'bottom', 'left', 'right', 'transform'].forEach((p) => f.style.removeProperty(p)); f.style.setProperty('zoom', (barH * 0.8 / 74).toFixed(3), 'important'); } } $('log').style.setProperty('width', 'auto', 'important');
    fr.style.transform = `translate(${-x0 * k}px, ${top}px) scale(${k})`;
    if (!panelAbierto) { document.body.classList.remove('menu-alto'); const c0 = $('contenido'); if (c0 && c0.style.zoom) c0.style.zoom = ''; }
    const alto = panelAbierto && document.body.classList.contains('menu-alto'); /* un menú que no cabe ocupa también el hueco del combate */
    const panTop = navH + (document.body.classList.contains('con-tuto') ? parseFloat(document.body.style.getPropertyValue('--tutoH')) || 0 : 0), panBot = 4; /* con tutorial, el menú acaba encima de su caja */ document.body.style.setProperty('--panTop', panTop + 'px'); document.body.style.setProperty('--panBot', panBot + 'px');
    const jt = navH; Object.assign(juegoM.style, { top: jt + 'px', height: (H - jt) + 'px' }); juegoM.classList.remove('marco'); juegoM.style.visibility = panelAbierto ? 'hidden' : ''; document.body.classList.toggle('menu-lleno', !!panelAbierto); /* con un menú abierto no se ve la batalla */
    // El marco del menú ocupa justo su hueco y se ve entero (las cuatro esquinas); lo que no cabe se desplaza DENTRO del marco.
    const kb = Math.min(1.6, W / 440), kp = kb, hueco = H - panTop - panBot, v = panel.querySelector('.ventana:not(.arcon)'), extra = panel.querySelector('.ventana.arcon');
    document.body.style.setProperty('--altoV', Math.floor(hueco / kp) + 'px'); // alto exacto del marco del menú (sin zoom)
    panel.classList.toggle('con-extra', !!extra);
    if (Math.abs(kp - (parseFloat(document.body.style.getPropertyValue('--kp')) || 0)) > 0.005) document.body.style.setProperty('--kp', kp.toFixed(3));
  }

  // Fondo de pantalla completa: el cielo y las montañas de la zona en grande detrás de la franja, y el suelo continuado debajo.
  const fundidoM = document.createElement('div'); fundidoM.id = 'fundidoM'; document.body.append(fundidoM);
  const veloM = document.createElement('div'); veloM.id = 'veloM'; document.body.append(veloM); // con un menú abierto el paisaje se apaga y solo destacan los Kizuna // el fundido al cambiar de fase cubre toda la escena, no solo la franja
  const panos = {}, capasJard = {};
  let panoV = 0;
  // Jardín por capas (de lejos a cerca): cielo, fondo lejano, fondo cercano, camino de los Kizuna y, delante de ellos, el suelo más cercano.
  const PROF_J = [['cielo', 0.6], ['lejos', 0.8], ['medio', 0.92], ['suelo', 1], ['frente', 1]];
  function capasJ(el) { const k = el || 'planta'; let l = capasJard[k]; if (!l) l = capasJard[k] = PROF_J.map(([n, f]) => { const im = new Image(); im.src = `jardin-movil/panorama/${k}/${n}.png`; return [n, im, f]; }); return l.every(([, im]) => im.complete && im.naturalWidth) ? l : null; }
  function pintaFrente(pinta) { const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(3, window.devicePixelRatio || 1); if (frenteM.width !== Math.round(W * dpr) || frenteM.height !== Math.round(H * dpr)) { frenteM.width = Math.round(W * dpr); frenteM.height = Math.round(H * dpr); frenteM.style.width = W + 'px'; frenteM.style.height = H + 'px'; } const fg = frenteM.getContext('2d'); fg.setTransform(dpr, 0, 0, dpr, 0, 0); fg.clearRect(0, 0, W, H); fg.imageSmoothingEnabled = false; pinta(fg); }
  function limpiaFrente() { if (frenteM.width) frenteM.getContext('2d').clearRect(0, 0, frenteM.width, frenteM.height); }
  const frentes = {}; function frenteJ(el) { const k = el || 'planta'; let im = frentes[k]; if (!im) { im = frentes[k] = new Image(); im.src = `jardin-movil/panorama/${k}/frente.png`; } return im.complete && im.naturalWidth ? im : null; }
  /* Fondos HD en memoria: solo los últimos (cada capa ocupa de 16 a 33 MB ya descomprimida); al salir de la lista se suelta su imagen. */
  const recordar = (M, k, v, tope) => { if (M.get(k) !== v || M.size > 1) { M.delete(k); M.set(k, v); } while (M.size > tope) { const [k0, v0] = M.entries().next().value; M.delete(k0); for (const [, im] of v0) im.src = ''; } };
  const jardHD = new Map(); function jardinHD(el) { const k = el || 'planta'; let l = jardHD.get(k); if (!l) { l = ['cielo', 'muy-fondo', 'fondo', 'suelo'].map((n) => { const im = new Image(); im.onerror = () => { if (im.getAttribute('src')) l.mal = 1; }; im.src = `jardin-hd-w/${k}/${n}.webp`; return [n, im]; }); l.ims = l.map(([, im]) => im); } recordar(jardHD, k, l, 1); jardinHD.mal = !!l.mal; return l.ims.every((im) => im.complete && im.naturalWidth) ? l.ims : null; }
  function panoramaJ(el) { const k = el || 'planta'; let im = panos[k]; if (!im) { im = panos[k] = new Image(); im.src = `jardin-movil/panorama/${k}/panorama.png`; } if (im.complete && im.naturalWidth) return im; let r = panos._; if (!r) { r = panos._ = new Image(); r.src = 'jardin-movil/panorama/panorama.png'; } return r.complete && r.naturalWidth ? r : null; }
  function pintarFondoM() {
    requestAnimationFrame(pintarFondoM);
    veloM.classList.toggle('on', !!(vert && panelAbierto));
    fundidoM.style.opacity = vert && window.FONDO_FUERA && S.fundido > 0 ? Math.min(1, S.fundido).toFixed(2) : '0';
    if (!vert) { limpiaFrente(); return; }
    if (panelAbierto && document.body.classList.contains('menu-lleno')) return; // con un menú a pantalla completa el fondo no se ve: no se pinta
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(3, window.devicePixelRatio || 1); // a la resolución real de la pantalla, para que no se vea estirado
    if (fondoM.width !== Math.round(W * dpr) || fondoM.height !== Math.round(H * dpr)) { fondoM.width = Math.round(W * dpr); fondoM.height = Math.round(H * dpr); fondoM.style.width = W + 'px'; fondoM.style.height = H + 'px'; } // en px reales: 100vh no cuenta las barras del navegador
    const g = fondoM.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
    if (S.verJardin) { // jardín panorámico de su tipo (2880x1280, suelo a 900): se desplaza con el dedo de la zona del Criadero a la de la Casa
      const jh = jardinHD(S.jardEl), cj = !jh && window.CAPAS_JARDIN_LIMPIAS ? capasJ(S.jardEl) : null, pm = cj || jh || !jardinHD.mal ? null : panoramaJ(S.jardEl); /* la imagen entera (1,8 MB) solo si el HD no existe: antes se bajaba siempre mientras llegaba el HD */
      if (!jh && !cj && !jardinHD.mal) { window.FONDO_FUERA = true; g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H); limpiaFrente(); return; } /* el HD está llegando: un instante de fondo oscuro, sin bajar otro fondo provisional */ /* las capas del jardín traen recortes estirados: hasta tenerlas limpias, imagen entera + suelo cercano delante */
      if (cj || pm || jh) { window.FONDO_FUERA = true; const s = Math.max(geo.u, geo.sueloY / 900, (H - geo.sueloY) / 380), y0 = Math.round(geo.sueloY - 900 * s), ancho = 2880 * s, pj = window.panoJ = window.panoJ == null ? 0 : window.panoJ; panoV += (pj - panoV) * 0.15;
        const X = (f) => Math.round(-(ancho - W) / 2 - (panoV - 0.5) * (ancho - W) * f); // cada capa se desplaza según su distancia: el cielo casi nada, el camino entero
        window.panoPt = (px, py) => ({ x: X(1) + px * s, y: y0 + py * s, s }); // de un punto del panorama a la pantalla
        g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H);
        if (jh) { // jardín HD: el cielo va al contrario y se mueve solo; luego muy fondo, fondo (donde están las zonas) y suelo
          const [cielo, muy, fondoJ, suelo] = jh; g.filter = 'brightness(.62) saturate(.85)';
          pintarCapaCombate(g, cielo, -X(0.25) * 0 + (panoV - 0.5) * (ancho - W) * -0.12 - performance.now() * 0.012 * s, s, dpr, W, y0);
          g.drawImage(muy, X(0.8), y0, ancho, 1280 * s); g.drawImage(fondoJ, X(1), y0, ancho, 1280 * s); g.drawImage(suelo, X(1), y0, ancho, 1280 * s);
          g.filter = 'none'; window.jardinEsHD = true; huevosEnNidos(g); limpiaFrente(); return; }
        if (!cj) { g.filter = 'brightness(.62) saturate(.85)'; window.jardinEsHD = false; g.drawImage(pm, X(1), y0, ancho, 1280 * s); g.filter = 'none'; huevosEnNidos(g); const fr = frenteJ(S.jardEl); if (fr) pintaFrente((fg) => { fg.filter = 'brightness(.62) saturate(.85)'; fg.drawImage(fr, X(1), y0 + 40 * s, ancho, 1280 * s); fg.filter = 'none'; }); else limpiaFrente(); return; }
        for (const [n, im, f] of cj) if (n !== 'frente') g.drawImage(im, X(f), y0, ancho, 1280 * s);
        pintaFrente((fg) => { const fr = cj.find(([n]) => n === 'frente'); fg.drawImage(fr[1], X(fr[2]), y0, ancho, 1280 * s); }); return; }
    }
    const zi = S.verJardin && typeof TIPO_BIOMA !== 'undefined' ? TIPO_BIOMA.indexOf(S.jardEl) : -1;
    const capas = capasMovil(S.verJardin ? zi + 1 || 1 : 0);
    window.FONDO_FUERA = true;
    g.fillStyle = '#0e0a16';
    g.fillRect(0, 0, W, H);
    if (!capas) { limpiaFrente(); return; }

    const scale = Math.max(geo.u, geo.sueloY / 900, (H - geo.sueloY) / 380);
    const y0 = geo.sueloY - 900 * scale;
    const cam = S.verJardin ? 0 : S.cam || 0;
    let frenteC = null, velo = 0;
    for (const [nombre, im, vel] of capas) {
      const offset = nombre === 'cielo' ? -cam * 0.12 * scale - performance.now() * 0.012 * scale : cam * vel * 0.45 * scale; /* las nubes van al contrario que el mapa y avanzan solas aunque los Kizuna estén quietos */
      if (nombre === 'frente') {
        frenteC = [im, offset];
      } else {
        velo = 1; pintarCapaCombate(g, im, offset, scale, dpr, W, nombre === 'suelo' && im._hd ? y0 - 6 * scale : y0); /* el camino HD solapa un poco el fondo: sin rendija entre capas */
      }
    }
    if (velo) velar(g, 0.42); /* el fondo, más apagado (los Kizuna son los protagonistas): un velo oscuro en una pasada; antes un filtro por capa en cada fotograma, caro en el móvil */
    const cl = S.verJardin ? null : climaActual();
    if (cl) climaLejos(g, cl, W, H, cam);
    pintaFrente((fg) => { if (frenteC) { pintarCapaCombate(fg, frenteC[0], frenteC[1], scale, dpr, W, y0); velar(fg, 0.42); } if (cl) climaCerca(fg, cl, W, H, cam); });
  }

  // Huevos en los nidos del panorama (dos nidos junto al árbol); los de cría primero
  const NIDOS_P = [[270, 722], [450, 722]];
  function huevosEnNidos(g) { if (!window.panoPt || typeof pintarHuevo !== 'function') return; const L = E.huevos || [], NP = window.jardinEsHD ? [[285, 858], [450, 858]] : NIDOS_P; L.slice(0, 8).forEach((hv, i) => { const n = NP[i % 2], k = Math.floor(i / 2), p = panoPt(n[0] + (k % 2 ? 26 : -26) * (k > 0 ? 1 : 0) + (k > 1 ? (k - 1) * 14 : 0), n[1] - 4 - k * 6), sc = p.s * 2.4; g.save(); g.translate(p.x, p.y); g.scale(sc, sc); pintarHuevo(g, LINEAS[hv.linea].elem, 0, 0, T, { agita: hv.t < 10 ? 1 : 0, e: 1 }); g.restore(); }); }
  // Botones de cada zona, encima de su sitio en el dibujo del jardín
  const ZONA_P = { cria: [360, 770, 'Criadero'], juego: [990, 720, 'Zona de juego'], almacen: [1960, 830, 'Almacén'], comida: [1640, 830, 'Comedero'], casa: [2500, 760, 'Casa'] };
  const zonasEsc = document.createElement('div'); zonasEsc.id = 'zonasEsc'; document.body.append(zonasEsc);
  for (const k in ZONA_P) { const b = document.createElement('button'); b.dataset.z = k; b.textContent = ZONA_P[k][2]; zonasEsc.append(b); }
  zonasEsc.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.z; if (k === 'cria') abrirCria(); else abrirZona(k); });
  function colocarZonas() { const ver = vert && S.verJardin && !panelAbierto && window.panoPt && S.fase !== 'nacer'; zonasEsc.style.display = ver ? 'block' : 'none'; if (!ver) return;
    for (const b of zonasEsc.children) { const [px, py0] = ZONA_P[b.dataset.z], py = window.jardinEsHD ? 885 : py0, p = panoPt(px, py); /* en el jardín HD, todos a la altura del camino */ const mw = (b._w || (b._w = b.offsetWidth) || 80) / 2 + 4; /* el ancho se mide una vez: leerlo en cada fotograma forzaba un reflujo por botón */ b.style.left = Math.round(Math.max(mw, Math.min(window.innerWidth - mw, p.x))) + 'px'; b.style.top = Math.round(p.y) + 'px'; /* sin salirse por los bordes */ b.style.visibility = p.x < -40 || p.x > window.innerWidth + 40 ? 'hidden' : ''; } }
  (function bucleZonas() { requestAnimationFrame(bucleZonas); colocarZonas(); })();

  // ---------- Clima: cada bioma tiene los suyos y cambian cada pocos minutos ----------
  // Capa lejana detrás de los Kizuna y capa cercana delante; extras: salpicaduras, rayos, copos, hojas y brasas.
  const CLIMA_BIOMA = [['lluvia', 'viento'], ['arena', 'viento'], ['lluvia', 'tormenta', 'niebla'], ['nieve', 'ventisca', 'niebla'], ['ceniza'], ['viento', 'lluvia'], ['nieve', 'ventisca'], ['niebla', 'viento'], ['niebla', 'ceniza'], ['tormenta', 'viento']];
  // velocidad de cada capa en px/s (x, y) y opacidad
  const MOV_CLIMA = { lluvia: [-120, 900, .55, .8], tormenta: [-260, 1100, .6, .85], nieve: [-15, 70, .95, 1], ventisca: [-520, 160, .6, .85], viento: [-380, 10, .5, .7], niebla: [-14, 0, .5, .55], arena: [-420, 30, .55, .75], ceniza: [-10, 45, .6, .85] };
  const imgsClima = {}; const imClima = (r) => { let im = imgsClima[r]; if (!im) { im = imgsClima[r] = new Image(); im.src = 'efectos-movil/clima/' + r + '.png'; } return im.complete && im.naturalWidth ? im : null; };
  let climaE = { k: null, hasta: 0, zona: -1 };
  function climaActual() {
    const z = Math.floor((E.prof || 0) / PLANTAS_POR_ZONA) % CLIMA_BIOMA.length, ahora = Date.now();
    if (z !== climaE.zona || ahora > climaE.hasta) { const L = CLIMA_BIOMA[z]; climaE = { zona: z, hasta: ahora + (120 + Math.random() * 120) * 1000, k: Math.random() < 0.35 ? null : L[(Math.random() * L.length) | 0], t0: performance.now() }; }
    if (window.CLIMA_FORZADO !== undefined) climaE.k = window.CLIMA_FORZADO; // para probar
    const ic = $('mClima'); if (ic) { const src = 'iconos-movil/clima/' + (climaE.k || 'despejado') + '.png'; if (!ic.src.endsWith(src)) ic.src = src; ic.title = climaE.k ? 'Clima: ' + climaE.k : 'Despejado'; }
    return climaE.k;
  }
  window.climaActual = climaActual;
  // una capa en mosaico desplazada con el tiempo (y un poco con la cámara)
  function mosaico(g, im, W, H, dx, dy, alfa, esc) {
    const w = im.naturalWidth * esc, hh = im.naturalHeight * esc; g.globalAlpha = alfa;
    const ox = ((dx % w) + w) % w, oy = ((dy % hh) + hh) % hh;
    for (let x = ox - w; x < W; x += w) for (let y = oy - hh; y < H; y += hh) g.drawImage(im, Math.round(x), Math.round(y), Math.ceil(w) + 1, Math.ceil(hh) + 1);
    g.globalAlpha = 1;
  }
  function climaLejos(g, k, W, H, cam) {
    const im = imClima(k + '/lejos'); if (!im) return; const t = performance.now() / 1000, [vx, vy, a] = MOV_CLIMA[k], u = geo.u || W / 720;
    if (k === 'niebla') { mosaico(g, im, W, Math.round(geo.sueloY + 40 * u), vx * t * u - cam * 0.2 * u, geo.sueloY - 520 * u, a, u); return; }
    mosaico(g, im, W, H, (vx * 0.6 * t - cam * 0.25) * u, vy * 0.6 * t * u, a, u);
  }
  const partC = []; let rayo = { t: 0, prox: 0, i: 0, x: 0 };
  let climaPrevio = null;
  function climaCerca(fg, k, W, H, cam) {
    if (k !== climaPrevio) { climaPrevio = k; partC.length = 0; } // al cambiar de clima se van las partículas del anterior
    const t = performance.now() / 1000, [vx, vy, , a] = MOV_CLIMA[k], u = geo.u || W / 720, im = imClima(k + '/cerca');
    if (im) { if (k === 'niebla') mosaico(fg, im, W, H, vx * 1.6 * t * u - cam * 0.5 * u, geo.sueloY - 380 * u, a, u * 1.2); else mosaico(fg, im, W, H, (vx * t - cam * 0.6) * u, vy * t * u, a, u * 1.15); }
    // salpicaduras en el suelo
    if (k === 'lluvia' || k === 'tormenta') { const sp = imClima(k + '/salpicadura'); if (sp) { if (Math.random() < (k === 'tormenta' ? 0.5 : 0.3)) partC.push({ im: sp, x: Math.random() * W, y: geo.sueloY + (Math.random() * 60 - 10) * u, t0: t, dur: 0.4, n: 8, fs: 64, s: 0.8 + Math.random() * 0.5 }); } }
    // partículas sueltas que cruzan la pantalla
    const part = { nieve: 'nieve/copo', viento: (Math.floor((E.prof || 0) / PLANTAS_POR_ZONA) % 10) === 5 ? 'viento/hoja-otono' : 'viento/hoja', ceniza: 'ceniza/brasa' }[k];
    if (part && partC.filter((p) => p.vuela).length < 7 && Math.random() < 0.03) { const pi = imClima(part); if (pi) { const sube = k === 'ceniza'; partC.push({ im: pi, vuela: 1, x: k === 'viento' ? W + 20 : Math.random() * W, y: sube ? geo.sueloY : k === 'viento' ? geo.sueloY - Math.random() * 400 * u : -20, vx: k === 'viento' ? -(160 + Math.random() * 120) * u : (Math.random() - 0.5) * 30 * u, vy: sube ? -(30 + Math.random() * 30) * u : k === 'viento' ? (Math.random() - 0.5) * 40 * u : (40 + Math.random() * 30) * u, t0: t, dur: 9, n: 8, fs: 32, s: 1.4 + Math.random() }); } }
    for (let i = partC.length - 1; i >= 0; i--) { const p = partC[i], e = t - p.t0; if (e > p.dur || p.x < -60 || p.y > H + 40 || p.y < -60) { partC.splice(i, 1); continue; }
      const f = p.vuela ? Math.floor(e * 10) % p.n : Math.min(p.n - 1, Math.floor((e / p.dur) * p.n)), x = p.vuela ? p.x + p.vx * e : p.x, y = p.vuela ? p.y + p.vy * e + Math.sin(e * 2 + p.x) * 8 * u : p.y, sz = p.fs * p.s * u * 1.4;
      fg.drawImage(p.im, f * p.fs, 0, p.fs, p.fs, Math.round(x - sz / 2), Math.round(y - sz / 2), Math.round(sz), Math.round(sz)); }
    // rayos de la tormenta: destello y rayo cada pocos segundos
    if (k === 'tormenta') { const r = imClima('tormenta/rayo'); if (!rayo.prox) rayo.prox = t + 4 + Math.random() * 8;
      if (t > rayo.prox) { rayo = { t, prox: t + 5 + Math.random() * 10, i: (Math.random() * 4) | 0, x: Math.random() * (W - 120 * u) }; }
      const e = t - rayo.t; if (e < 0.35) { fg.globalAlpha = Math.max(0, 0.35 - e) * 1.6; fg.fillStyle = '#dfe8ff'; fg.fillRect(0, 0, W, H); fg.globalAlpha = e < 0.06 || (e > 0.12 && e < 0.2) ? 1 : 0; if (r) fg.drawImage(r, rayo.i * 240, 0, 240, 1280, rayo.x, geo.sueloY - 900 * u, 240 * u, 1280 * u * 0.82); fg.globalAlpha = 1; } }
  }

  // Cada plano tiene su propia velocidad. El espejo une los bordes sin inventar
  // píxeles en pantalla y se alinea a píxeles físicos para evitar líneas entre copias.
  function velar(ctx, a) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.18)'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(14,10,24,${a})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); } /* oscurece solo lo ya pintado */
  function pintarCapaCombate(ctx, im, offset, scale, dpr, viewport, y0) {
    scale *= 1280 / im.naturalHeight; // las HD (1920 de alto) se dibujan al mismo tamaño que las de siempre (1280)
    const ancho = im.naturalWidth * scale;
    const origen = (viewport - ancho) / 2 - (offset % (2 * ancho));
    const primero = Math.floor(-origen / ancho);
    const alto = Math.round(im.naturalHeight * scale * dpr) / dpr;
    const arriba = Math.round(y0 * dpr) / dpr;
    for (let i = primero; ; i++) {
      const izquierda = Math.round((origen + i * ancho) * dpr) / dpr;
      if (izquierda >= viewport) break;
      const derecha = Math.round((origen + (i + 1) * ancho) * dpr) / dpr;
      if (i % 2 === 0 || im._hd) {
        ctx.drawImage(im, izquierda, arriba, derecha - izquierda, alto);
      } else {
        ctx.save();
        ctx.translate(derecha, arriba);
        ctx.scale(-1, 1);
        ctx.drawImage(im, 0, 0, derecha - izquierda, alto);
        ctx.restore();
      }
    }
  }

  const BRILLO_CAPA = { cielo: 'brightness(.55) saturate(.75)', lejos: 'brightness(.6) saturate(.8)', cerca: 'brightness(.62) saturate(.82)', suelo: 'brightness(.6) saturate(.82)' };
  const VEL_COMBATE = { cielo: 0.04, lejos: 0.18, cerca: 0.54, suelo: 1, frente: 1.24 };
  const biomasMovil = new Map(), biomasHD = new Map();
  function capasMovil(fija) {
    if (!fija && (typeof fondo === 'undefined' || !fondo)) return null;
    const i = fija ? fija - 1 : ZONAS.indexOf(fondo.zona);
    const n = i < 0 ? 1 : (i % 10) + 1;
    let hd = biomasHD.get(n);
    if (!hd) { const nuevo = hd = [['cielo', 'cielo'], ['lejos', 'muy-fondo'], ['cerca', 'fondo'], ['suelo', 'suelo']].map(([nombre, arch]) => { const im = new Image(); im._hd = 1; im.onerror = () => { if (im.getAttribute('src')) nuevo.mal = 1; }; im.src = `fondos-hd-w/combate/${n}/${arch}.webp`; return [nombre, im, VEL_COMBATE[nombre]]; }); }
    recordar(biomasHD, n, hd, 2);
    if (hd.every(([, im]) => im.complete && im.naturalWidth)) return hd; // en HD en cuanto ha cargado (sin pedir las normales: antes se volvían a crear en cada fotograma)
    if (!hd.mal) return null; /* el HD está llegando: las capas normales (0,9 MB por bioma) solo se piden si el HD no existe */
    let capas = biomasMovil.get(n);
    if (!capas) capas = Object.entries(VEL_COMBATE).map(([nombre, velocidad]) => { const im = new Image(); im.src = `fondos-movil/combate/${n}-${nombre}.png`; return [nombre, im, velocidad]; });
    recordar(biomasMovil, n, capas, 2);
    return capas.every(([, im]) => im.complete && im.naturalWidth) ? capas : null;
  }
  requestAnimationFrame(pintarFondoM);

  // Botón jardín / aventura en la zona del juego (el jardín es el de tu primer Kizuna; se cambia de tipo desde el propio jardín).
  setInterval(() => { const b = $('bJardinM'); if (!b) return; const ver = nivDesb('jardin') || S.verJardin || (window.tuto && window.tuto.activo && window.tuto.k === 'jardin'); b.style.display = ver && S.fase !== 'elegir' && S.fase !== 'nacer' ? '' : 'none'; b.textContent = S.verJardin ? '⚔ Aventura' : '🌿 Jardín'; }, 300);
  document.addEventListener('click', (e) => { if (e.target && e.target.closest && e.target.closest('#bJardinM')) { /* también al tocar el icono o el texto de dentro */ if (!S.verJardin && E.equipo.length) S.jardEl = S.jardEl && [...E.equipo, ...E.caja].some((id) => elemDe(E.cr[id]) === S.jardEl) ? S.jardEl : elemDe(E.cr[E.equipo[0]]); S.verJardin = !S.verJardin; if (!S.verJardin && panelAbierto && (pest === "cria" || (window.SOLO_JARDIN || []).includes(pest))) abrirPanel(false); } });
  // Fase y oro en la zona del juego.
  function pintarBarra() {
    { const b = $('mBarra'), N = PLANTAS_POR_ZONA, ver = !S.verJardin && !S.modoLiga && !S.duelo && S.fase !== 'elegir' && S.fase !== 'nacer'; b.style.visibility = ver ? '' : 'hidden';
      if (ver) { const f = E.prof % N, m = b.lastChild, paso = N / 10; const M = 10; /* solo 10 marcas por acto (una cada dos fases): con 20 no se distinguían */ if (m.children.length !== M) m.replaceChildren(...Array.from({ length: M }, (_, j) => { const d = document.createElement('i'), i = (j + 1) * paso - 1; d._i = i; d.style.left = (i / (N - 1)) * 100 + '%'; if (j === M - 1) d.className = 'jefe'; return d; }));
        if (b._f !== f) { b._f = f; [...m.children].forEach((d, j) => { const tramo = Math.floor(f / paso); d.classList.toggle('hecha', j < tramo); d.classList.toggle('actual', j === tramo); }); /* cada marca son dos fases: late la del tramo en curso */ b.firstChild.style.width = (f / (N - 1)) * 100 + '%'; } b.classList.toggle('jefe-activo', (S.enemigos || []).some((e) => e.c && e.c.jefe && e.c.vida > 0)); } } // barra del acto: se llena fase a fase hasta el jefe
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
      if (b.classList.contains('bloq')) { const nv = b.querySelector('.nv-bloq'); b.replaceChildren(Object.assign(document.createElement('img'), { src: `ui-movil/icono-${k}.png`, className: 'ico-m' }), nv || ''); }
      else b.replaceChildren(Object.assign(document.createElement('img'), { src: `ui-movil/icono-${k}.png`, className: 'ico-m' }));
      b.style.removeProperty('background');
    });
  }
  new MutationObserver(vestirPestanas).observe(pes, { childList: true });

  // Tarjeta de nuevo registro en la Kizunadex: una cada vez y solo cuando no hay tutorial ni menú en pantalla (antes se montaba con todo).
  if (typeof mostrarRegistro === 'function') { const orig = mostrarRegistro, cola = []; let libreDesde = 0;
    mostrarRegistro = function () { if (!vert) return orig(); if (!cola.includes(S.nace)) cola.push(S.nace); };
    window.registrosPendientes = () => cola.length > 0;
    setInterval(() => { if (!vert) return;
      for (const v of document.querySelectorAll('.registro')) if (panelAbierto && v._linea) { v.remove(); if (!cola.includes(v._linea)) cola.unshift(v._linea); } // se abre un menú con la tarjeta puesta: se retira y sale entera al cerrarlo (con un tutorial no hace falta: su caja va arriba y la tarjeta en el centro)
      if (!cola.length) return; const ocupado = panelAbierto || (window.tuto && window.tuto.activo) || window.ESPERA_TOQUE || document.querySelector('.registro, .vuelta');
      if (ocupado) { libreDesde = 0; return; } if (!libreDesde) { libreDesde = Date.now(); return; } if (Date.now() - libreDesde < 700) return; // medio segundo de calma antes de enseñarla
      const antes = S.nace, ln = cola.shift(); S.nace = ln; try { orig(); const nueva = [...document.querySelectorAll('.registro')].pop(); if (nueva) nueva._linea = ln; } finally { if (S.fase !== 'nacer') S.nace = antes; } libreDesde = 0; }, 300); }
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
      const im = document.createElement('img'); im.src = 'iconos-movil/cofres/' + (r === 5 ? 'cofre-mitico' : ICONO_GRADO[r]) + '.png'; im.onerror = () => { im.onerror = null; im.src = 'iconos/cofre-' + Math.min(4, r) + '.png'; };
      const n = document.createElement('b'); n.textContent = g[r].length; d.append(im, n);
      d.onclick = () => { // abre todos los cofres de ese grado a la vez; cada objeto sale con su animación, en abanico
        if (Date.now() < bloqC) return; const mios = (E.cofresP || []).filter((o) => o.r === r); if (!mios.length) return;
        E.cofresP = E.cofresP.filter((o) => o.r !== r); if (typeof contar === 'function') contar('cofres', mios.length); bloqC = Date.now() + 600;
        const rc = d.getBoundingClientRect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2, n = mios.length; /* centro del cofre en pantalla (la fila se recoloca al quitarlo) */
        mios.forEach((o, k) => {
          abrirObjeto(o);
          const a = document.createElement('div'); a.className = 'sale-objeto'; a.style.setProperty('--c', RAREZAS[o.r].color);
          const dx = n > 1 ? (k - (n - 1) / 2) * Math.min(26, 160 / n) : 0; a.style.left = (cx + dx) + 'px'; a.style.top = cy + 'px'; a.style.animationDelay = (k * 0.07) + 's'; /* sale del sitio del cofre, en la franja de arriba */
          const t = document.createElement('small'); t.textContent = n > 1 ? '' : o.nombre; a.append(iconoObjeto(o), t); a.classList.add('sale-fijo'); document.body.append(a); setTimeout(() => a.remove(), 1600 + k * 70);
        });
        if (n > 4) aviso(`${n} objetos ${RAREZAS[r].nombre.toLowerCase()}s obtenidos`, RAREZAS[r].color);
        sucio = true; pintarCofres(); if (panelAbierto) pintarPanel(); pintarCofresM();
      };
      cofresM.append(d);
    }
  }
  // Colocación: centrados en la pantalla; si así tocarían el botón del jardín (a la derecha), se corren a la izquierda lo justo y, si aun así no caben, se encogen.
  function ajustarCofres() { if (!vert) return; const n = cofresM.querySelectorAll('.cm').length; if (!n) return;
    const W = window.innerWidth, u = parseFloat(document.body.style.getPropertyValue('--u')) || 0.57, gap = 14 * u, b = document.getElementById('bJardinM'), conBoton = b && b.offsetWidth > 0, tope = conBoton ? b.getBoundingClientRect().left - 8 : W - 8;
    let tam = Math.min(70 * u, (W - 24) / n - gap); const anchoDe = (t) => n * t + (n - 1) * gap, libre = 2 * (tope - W / 2); /* ancho que cabe centrado sin tocar el botón */
    if (anchoDe(tam) > libre) { const t2 = (libre - (n - 1) * gap) / n; if (t2 >= 32) tam = t2; } // un poco más pequeños antes que descentrados
    let ancho = anchoDe(tam), x0 = (W - ancho) / 2;
    if (x0 + ancho > tope) { x0 = Math.max(8, tope - ancho); if (x0 + ancho > tope) { tam = Math.max(26, (tope - 8 - (n - 1) * gap) / n); ancho = anchoDe(tam); x0 = 8; } }
    cofresM.style.setProperty('--tam', tam.toFixed(1) + 'px'); cofresM.style.transform = `translateX(${Math.round(x0 - (W - ancho) / 2)}px)`; }
  setInterval(() => { pintarCofresM(); ajustarCofres(); }, 300);
  // Cofre nuevo: en el móvil no sale el cartel de abajo; su casilla de la barra de arriba destella.
  let cofreNuevo = { r: -1, hasta: 0 };
  { const avisoAntes = aviso; aviso = function (t, c, baja) { if (vert && typeof t === 'string' && t.startsWith('¡Cofre ')) { const o = (E.cofresP || [])[E.cofresP.length - 1]; if (o) { cofreNuevo = { r: o.r, hasta: Date.now() + 1300 }; firmaC = ''; pintarCofresM(); } return; } return avisoAntes(t, c, baja); }; }

  // Al cambiar de pestaña o abrir el menú, se empieza por arriba (si no, se queda el desplazamiento de la anterior y no se ve la cabecera).
  { let pv = null, ab = false; setInterval(() => { if (!vert) return; if (pest !== pv || panelAbierto !== ab) { if (panelAbierto) { panel.scrollTop = 0; const ct = document.getElementById('contenido'); if (ct) ct.scrollTop = 0; } pv = pest; ab = panelAbierto; } }, 100); }

  // Botón de sonido: la música arranca dentro del toque (lo que el navegador siempre permite) o se silencia.
  const bSon = document.createElement('button'); bSon.id = 'bSonido'; document.body.append(bSon); // abajo a la derecha, junto a Flotar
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

  // Cada menú se ve entero sin desplazar: si no cabe, el marco crece hasta la barra de menús y, si aún no cabe, el contenido se encoge.
  let ajustando = false;
  function ajustarMenu() {
    const c = $('contenido'); if (ajustando || !c || !vert || !panelAbierto || panel.querySelector('.ventana.arcon')) return;
    const firma = () => pest + '|' + c.scrollHeight + '|' + c.clientHeight + '|' + c.style.zoom + '|' + document.body.classList.contains('con-tuto') + document.body.style.getPropertyValue('--tutoH') + '|' + window.innerWidth + 'x' + window.innerHeight; if (firma() === ultAjuste) return; ajustando = true; // si nada ha cambiado desde el último ajuste, no se rehace (antes se recolocaba todo con cada repintado)
    try {
      c.style.zoom = ''; document.body.classList.remove('menu-alto'); colocar();
      if (c.scrollHeight > c.clientHeight + 2) {
        document.body.classList.add('menu-alto'); colocar();
        let z = 1; for (let i = 0; i < 10 && c.scrollHeight > c.clientHeight + 2 && z > 0.6; i++) { z = Math.max(0.6, z * Math.max(0.8, Math.min(0.98, c.clientHeight / c.scrollHeight))); c.style.zoom = z.toFixed(3); }
      }
    } finally { ajustando = false; ultAjuste = firma(); }
  }
  let ultAjuste = '';
  window.ajustarMenu = ajustarMenu;
  { let pend = false; new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; ajustarMenu(); }); }).observe(panel, { childList: true, subtree: true }); }

  // El combate se dibuja a la resolución real de la pantalla (no a 760x96 ampliado): así se ven los Kizuna en HD
  { const esc = document.getElementById('escena'); let RES = 1;
    const d0 = dibujar; dibujar = function () { const R = vert ? Math.max(2, Math.min(4, Math.round((geo.k || 1) * Math.min(3, window.devicePixelRatio || 1)))) : 1;
      if (R !== RES || esc.width !== 760 * R) { RES = R; esc.width = 760 * R; esc.height = 96 * R; esc.style.width = '760px'; esc.style.height = '96px'; }
      g.setTransform(RES, 0, 0, RES, 0, 0); d0(); }; }

  // Flotar: el combate en una ventanita de vídeo (imagen en imagen) que se ve encima de otras apps.
  { const b = document.createElement('button'); b.id = 'bFlotarM'; b.title = 'Flotar: el juego en una ventanita encima de otras apps'; document.body.append(b); const mix = document.createElement('canvas'); mix.width = 640; mix.height = 360; const mx = mix.getContext('2d'); let vid = null, bucle = null;
    if (!document.pictureInPictureEnabled) b.style.display = 'none';
    const pinta = () => { // copia lo que se ve del combate: un recorte 16:9 alrededor del suelo, con todas sus capas
      const W = window.innerWidth, ch = W * 9 / 16, cy = Math.max(0, (geo.sueloY || window.innerHeight * 0.7) - ch * 0.72), kx = mix.width / W;
      mx.fillStyle = '#0e0c16'; mx.fillRect(0, 0, mix.width, mix.height);
      for (const c of [fondoM, ...fr.querySelectorAll('canvas'), frenteM]) { const r = c.getBoundingClientRect(); if (!r.width || !c.width) continue; try { mx.drawImage(c, r.left * kx, (r.top - cy) * kx, r.width * kx, r.height * kx); } catch (e) {} }
    };
    b.onclick = async () => {
      try {
        if (document.pictureInPictureElement) { await document.exitPictureInPicture(); return; }
        pinta(); clearInterval(bucle); bucle = setInterval(pinta, 50);
        if (!vid) { vid = document.createElement('video'); vid.muted = true; vid.playsInline = true; vid.srcObject = mix.captureStream(20); vid.style.cssText = 'position:fixed;width:2px;height:2px;opacity:0;pointer-events:none'; document.body.append(vid); vid.addEventListener('leavepictureinpicture', () => clearInterval(bucle)); }
        await vid.play(); await vid.requestPictureInPicture();
      } catch (err) { clearInterval(bucle); aviso('Este navegador no deja sacar el juego flotando', '#ff8a7a'); }
    }; }

  // Árbol de mejoras: pellizcar con dos dedos acerca o aleja.
  { let d0 = 0, z0 = 1; const dist = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    document.addEventListener('touchstart', (e) => { if (e.touches.length === 2 && e.target.closest && e.target.closest('canvas.cielo')) { d0 = dist(e); z0 = arbolZoom; } }, { passive: true });
    document.addEventListener('touchmove', (e) => { if (d0 && e.touches.length === 2) { arbolZoom = Math.max(0.2, Math.min(1.6, z0 * dist(e) / d0)); e.preventDefault(); } }, { passive: false });
    document.addEventListener('touchend', (e) => { if (e.touches.length < 2) d0 = 0; }, { passive: true }); }

  // Las pestañas existen aunque el menú esté cerrado; se rehacen al subir de nivel.
  let nivVisto = -1;
  setInterval(() => { colocar(); pintarBarra(); if (vert && !panelAbierto && typeof nivelMax === 'function' && nivelMax() + '|' + E.profMax !== nivVisto) { nivVisto = nivelMax() + '|' + E.profMax; try { pintarPanel(); } catch (e) {} } }, 250);
  window.addEventListener('resize', colocar);
  // Pantalla «Toca para empezar»: el toque desbloquea el sonido y arranca la intro y la música a la vez.
  if (window.ESPERA_TOQUE) {
    // Portada con barra de carga: se precargan las imágenes del principio y luego se puede tocar para empezar.
    const t = document.createElement('div'); t.id = 'toque'; t.innerHTML = '<div class="toque-txt">Cargando…</div><div class="carga"><i></i></div>'; document.body.append(t);
    // Solo lo que se ve al empezar: la portada, los marcos de la interfaz, el fondo de la zona en la que estás y, si ya tienes partida, las hojas de tu equipo. Lo demás se pide cuando hace falta.
    const zonaN = (() => { try { const i = E.equipo.length ? ZONAS.indexOf(zonaDe(E.prof)) : 0; return i < 0 ? 1 : (i % 10) + 1; } catch (e) { return 1; } })();
    capasMovil(zonaN); /* crea ya las capas HD de esa zona: son las mismas imágenes que luego pinta el juego */
    const LISTA = [...['ui-movil/portada.jpg', ...['boton', 'boton-on', 'menu-marco', 'menu-cabecera', 'fase', 'oro', 'juego-marco', 'notif-fondo', 'pestana-on', 'pestana-bloq', 'casilla'].map((n) => 'ui-movil/' + n + '.png')].map((src) => { const im = new Image(); im.src = src; return im; }),
      ...(biomasHD.get(zonaN) || []).map(([, im]) => im), ...E.equipo.map((id) => E.cr[id]).filter((c) => c && LINEAS[c.linea]).map((c) => { const r = hojaHD(formaDe(c)); imagenArte(r); return ARTE[r]; })];
    let hechas = 0, listo = false; const t0 = Date.now(), barra = t.querySelector('.carga i'), txt = t.querySelector('.toque-txt');
    const avanza = () => { hechas++; barra.style.width = Math.round((hechas / LISTA.length) * 100) + '%'; if (hechas >= LISTA.length) setTimeout(() => { listo = true; t.classList.add('listo'); txt.textContent = 'Toca para empezar'; }, Math.max(0, 1200 - (Date.now() - t0))); };
    LISTA.forEach((im) => { if (im.complete && im.naturalWidth) return avanza(); im.addEventListener('load', avanza, { once: true }); im.addEventListener('error', avanza, { once: true }); });
    setTimeout(() => { if (!listo) { listo = true; t.classList.add('listo'); barra.style.width = '100%'; txt.textContent = 'Toca para empezar'; } }, 8000); // con mala conexión no se queda cargando para siempre
    const empezar = () => { if (!window.ESPERA_TOQUE || !listo) return; (window.__acs || []).forEach((c) => c.state === 'suspended' && c.resume()); window.ESPERA_TOQUE = false; t.remove(); (window._colaToque || []).splice(0).forEach((f) => f()); };
    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => t.addEventListener(ev, empezar));
  }
  colocar(); vestirPestanas(); requestAnimationFrame(() => document.documentElement.classList.remove('pre')); // ya está colocado: se enseña

  // Punto rojo en los botones del menú cuando hay algo que hacer dentro (objeto mejor o evolución, estrella pagable, habilidad que subir, misión que cobrar).
  setInterval(() => { if (!vert || typeof E === 'undefined' || !E.equipo || !E.equipo.length) return; const eq = E.equipo.map((id) => E.cr[id]).filter(Boolean);
    const cuenta = {
      equipo: () => E.inv.filter((it) => eq.some((c) => (it.nivel || 1) <= c.nivel && it.poder > ((c.eq[it.tipo] || {}).poder || 0))).length + eq.filter((c) => { const q = requisitosEvo(c); return q && q.okNivel && q.okAfin && q.okPiedra; }).length,
      mejoras: () => (typeof NODOS !== 'undefined' && NODOS.some((n) => abiertoNodo(n) && nivelNodo(n) < n.max && E.oro >= costeNodo(n)) ? 1 : 0),
      hab: () => (E.autoHab ? 0 : eq.some((c) => (HABS[elemDe(c)] || []).some((d) => rangoHab(c, d.k) < RANGO_MAX && (E.runas[elemDe(c) + ':' + d.k] || 0) >= costeRuna(rangoHab(c, d.k)))) ? 1 : 0),
      misiones: () => (E.mis ? [...(E.mis.diarias || []), ...(E.mis.semanales || [])].filter((m) => !m.hecha && (E.cuenta[m.k] || 0) - m.base >= m.meta).length : 0),
    };
    for (const k in cuenta) { const b = document.querySelector(`#pestanas button[data-k="${k}"]`); if (!b) continue; let n = 0; try { n = desbloqueada(k) && !(panelAbierto && pest === k) ? cuenta[k]() : 0; } catch (e) { n = 0; }
      let p = b.querySelector('.punto'); if (!n) { if (p) p.remove(); continue; } if (!p) { p = document.createElement('i'); p.className = 'punto'; b.append(p); } const t = n > 9 ? '9+' : k === 'equipo' || k === 'misiones' ? String(n) : ''; if (p.textContent !== t) p.textContent = t; } }, 1000);

  // Al volver tras un rato fuera: ventana con lo ganado (el oro sube contando) y Recoger. Espera a que se toque la portada; los tutoriales y la tarjeta de registro esperan a que se cierre.
  window.mostrarVuelta = (q) => { const ver = () => { if (window.ESPERA_TOQUE || !vert) return setTimeout(ver, 400); document.querySelectorAll('.vuelta, .vuelta-fondo').forEach((x) => x.remove());
      const h_ = Math.floor(q.seg / 3600), m_ = Math.floor((q.seg % 3600) / 60), tiempo = (h_ ? h_ + ' h ' : '') + m_ + ' min' + (q.seg >= 8 * 3600 ? ' (máximo: 8 h)' : '');
      const fondo = document.createElement('div'); fondo.className = 'vuelta-fondo'; const v = document.createElement('div'); v.className = 'vuelta';
      v.innerHTML = `<b class="vt-tit">¡Has vuelto!</b><small>Tu equipo ha seguido luchando ${tiempo}</small>
        <div class="vt-fila"><span>Oro</span><b class="vt-oro">+0</b></div>
        <div class="vt-fila"><span>Experiencia</span><b>+${fmt(q.exp)}${q.niveles > 0 ? ` <em>(+${q.niveles} nivel${q.niveles > 1 ? 'es' : ''})</em>` : ''}</b></div>
        ${q.cofres ? `<div class="vt-fila"><span>Cofres</span><b>+${q.cofres}</b></div>` : ''}<button data-a="recoger">Recoger</button>`;
      document.body.append(fondo, v); if (typeof sfx === 'function' && TURBO === 1) sfx('registro');
      const oroEl = v.querySelector('.vt-oro'), t0 = performance.now(); const cuenta = (t) => { const u = Math.min(1, (t - t0) / 1200); oroEl.textContent = '+' + fmt(Math.round(q.oro * (1 - Math.pow(1 - u, 3)))); if (u < 1 && v.isConnected) requestAnimationFrame(cuenta); }; requestAnimationFrame(cuenta);
      const cerrar = () => { v.classList.add('fuera'); fondo.remove(); setTimeout(() => v.remove(), 250); sucio = true; };
      v.querySelector('[data-a=recoger]').onclick = cerrar; fondo.onclick = cerrar; };
    ver(); };

  // Menú recién abierto: su icono sale en grande en el centro con un destello y vuela a su sitio en la barra (el tutorial espera a que llegue).
  { let vistos = null; const abierto = (k) => E.desb[k] === 2 || (!E.desb[k] && typeof desbloqueada === 'function' && desbloqueada(k)); /* también lo recién abierto que aún no tiene su marca */
    const pendientes = () => (vistos && typeof E !== 'undefined' && E.desb ? [...ICONOS_M].filter((k) => !vistos.has(k) && abierto(k)) : []);
    window._vuelaPend = () => !!(vert && pendientes().length);
    setInterval(() => { if (!vert || typeof E === 'undefined' || !E.desb) return;
      if (!vistos) { vistos = new Set([...ICONOS_M].filter((k) => E.desb[k] || abierto(k))); return; } /* lo que ya estaba abierto al cargar no vuela */
      const k = pendientes()[0]; if (!k || window.ESPERA_TOQUE || panelAbierto || S.fase === 'nacer' || (window.tuto && window.tuto.activo) || document.querySelector('.vuelta')) return; vistos.add(k); /* nunca encima de un tutorial; lo que no tiene botón (runas) se da por visto */
      const b = document.querySelector(`#pestanas button[data-k="${k}"]`); if (!b) return; window._vuelaHasta = Date.now() + 2300; b.classList.add('espera-vuelo');
      const v = document.createElement('div'); v.className = 'desb-vuela'; v.innerHTML = `<img src="ui-movil/icono-${k}.png" alt=""><b>¡Nuevo!</b><small>${PEST[k]}</small>`; document.body.append(v);
      if (typeof sfx === 'function' && TURBO === 1) sfx('registro');
      setTimeout(() => { const r = b.getBoundingClientRect(), rv = v.querySelector('img').getBoundingClientRect(); v.classList.add('va'); v.style.transform = `translate(${r.left + r.width / 2 - (rv.left + rv.width / 2)}px, ${r.top + r.height / 2 - (rv.top + rv.height / 2)}px) scale(${(r.width / rv.width).toFixed(3)})`; }, 1300);
      setTimeout(() => { v.remove(); const b2 = document.querySelector(`#pestanas button[data-k="${k}"]`) || b; b.classList.remove('espera-vuelo'); b2.classList.remove('espera-vuelo'); b2.classList.add('llega'); setTimeout(() => b2.classList.remove('llega'), 700); }, 2000); }, 300); }

  // Sin pantalla completa forzada al tocar: Android muestra un aviso cada vez. Instalada como app ya se abre a pantalla completa.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

