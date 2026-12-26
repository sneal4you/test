// Versión móvil en vertical. De arriba abajo: notificaciones, menú abierto, juego y barra de menús. Arte en ui-movil/ y fondos-movil/.
(function () {
  const $ = (id) => document.getElementById(id);
  const RECORTE_X = 196, RECORTE_AN = 368; // trozo de la escena (760 de ancho) que se ve en vertical: el combate
  const fondoM = document.createElement('canvas'); fondoM.id = 'fondoM'; document.body.prepend(fondoM);
  const frenteM = document.createElement('canvas'); frenteM.id = 'frenteM'; document.body.append(frenteM); // la capa más cercana a la cámara, por DELANTE de los Kizuna
  const barra = document.createElement('div'); barra.id = 'barraM'; document.body.append(barra);
  const juegoM = document.createElement('div'); juegoM.id = 'juegoM'; juegoM.innerHTML = '<span id="mZona"></span><img id="mClima" alt=""><div id="mBarra"><div class="relleno"></div><div class="marcas"></div></div><span id="mOro"></span><i class="saltoM"></i><button id="bJardinM"></button>'; document.body.append(juegoM);
  window.FONDO_FUERA = true; window.geoM = () => geo; // para golpes.js: dónde cae cada punto de la escena en la pantalla
  const pes = $('pestanas'), panel = $('panel'), fr = $('franja'), elegir = $('elegir');
  let panX = 190; // en el jardín y la liga se ve la mitad de la escena y se desliza con el dedo
  let geo = { top: 0, h: 96, k: 1, x0: RECORTE_X }, vert = null;

  // Pestañas: tocar una abre el menú en ella; tocar la activa lo cierra.
  pes.addEventListener('click', (e) => {
    if (!document.body.classList.contains('movil')) return; const b = e.target.closest('button'); if (!b || b.classList.contains('bloq')) return;
    if (b.classList.contains('activo') && panelAbierto) { e.stopImmediatePropagation(); e.preventDefault(); abrirPanel(false); }
  }, true);
  pes.addEventListener('click', (e) => { if (document.body.classList.contains('movil') && !panelAbierto) { const b = e.target.closest('button'); if (b && !b.classList.contains('bloq')) abrirPanel(true); } });

  // Jardín: también se desplaza arrastrando con el ratón (y con el dedo fuera de la franja)
  window.addEventListener('contextmenu', (e) => { if (vert) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); // mantener pulsado en Android lanza «clic derecho»: vendía el objeto sin preguntar
  { let x0 = null, p0 = 0, movido = false, rastro = [];
    /* El mapa va pegado al dedo (un punto de dedo, un punto de mapa) y al soltar sigue un poco con la velocidad que llevaba. */
    const anchoJ = () => Math.max(1, 2880 * escJ() - window.innerWidth), tope = (v) => Math.max(0, Math.min(1, v));
    const tira = (x) => { if (x0 == null) return; const dx = x - x0; if (!movido && Math.abs(dx) > 6) { movido = true; window._tiraJ = true; } if (!movido) return; window.panoJ = tope(p0 - dx / anchoJ()); rastro.push([performance.now(), x]); if (rastro.length > 24) rastro.shift(); };
    const suelta = () => { if (x0 != null && movido) { const t = performance.now(), R = rastro.filter((r) => t - r[0] < 110), a = R[0], b = R[R.length - 1]; if (R.length > 1 && b[0] > a[0]) { const v = Math.max(-3, Math.min(3, (b[1] - a[1]) / (b[0] - a[0]))); if (Math.abs(v) > 0.08) { window.panoJ = tope((window.panoJ || 0) - (v * 320) / anchoJ()); suaveJ = 0.052; } } } x0 = null; rastro = []; window._dedoJ = window._tiraJ = false; };
    document.addEventListener('pointerdown', (e) => { movido = false; rastro = []; /* un arrastre anterior no se come este toque */ if (!vert || !S.verJardin || panelAbierto || (e.target.closest && e.target.closest('button, #panel, #tuto, #pestanas') && !e.target.closest('#zonasEsc'))) return; /* también se arrastra empezando sobre un huevo o el botón de una zona */ x0 = e.clientX; p0 = window.panoJ = panoV; /* si aún se deslizaba, se para donde está */ window._dedoJ = true; });
    document.addEventListener('pointermove', (e) => tira(e.clientX)); document.addEventListener('touchmove', (e) => tira(e.touches[0].clientX), { passive: true, capture: true });
    window.addEventListener('pointerup', suelta, true); window.addEventListener('pointercancel', (e) => { if (e.pointerType !== 'touch') suelta(); }, true); /* antes que el bloqueo del tutorial; con el dedo, el navegador «cancela» el puntero al empezar a deslizar, pero los touchmove siguen */
    for (const ev of ['touchend', 'touchcancel']) window.addEventListener(ev, suelta, { passive: true, capture: true });
    document.addEventListener('click', (e) => { if (movido) { movido = false; e.stopPropagation(); e.preventDefault(); } }, true); } // si arrastró, no es un toque
  // Cámara del combate: encuadra solo a los que luchan. Con un Kizuna se ve casi al doble de tamaño; se abre cuando crece el equipo y se acerca en los jefes.
  const camC = { an: RECORTE_AN, x0: RECORTE_X };
  function encuadre() { if (S.fase === 'nacer' || S.fase === 'elegir' || !E.equipo.length) return { an: RECORTE_AN, x0: RECORTE_X }; const jefe = S.enemigos.some((e) => e.c.jefe), m = jefe ? S.enemigos.length : E.prof < 4 && !S.duelo ? 2 : 3, n = S.enemigos.length, izq = XA(E.equipo.length - 1) - 42, der = XE(0) + (jefe ? 50 : 32) * (m - 1) + 42, an = Math.max(205, der - izq); if (n) camC.der = XE(n - 1) + 42; /* el zoom es siempre el mismo, pero el centro sale de los que hay ahora: con un enemigo quedaba un hueco a la derecha */ return { an, x0: (izq + Math.min(der, camC.der || der)) / 2 - an / 2 }; }
  function moverCamara(dt) { if (!vert || S.verJardin) return; const q = encuadre(), v = S.fase === 'nacer' || S.fase === 'elegir' ? 1 : 1 - Math.pow(0.03, dt); if (Math.abs(q.an - camC.an) + Math.abs(q.x0 - camC.x0) < 0.3) return;
    camC.an += (q.an - camC.an) * v; camC.x0 += (q.x0 - camC.x0) * v; geo.k = window.innerWidth / camC.an; geo.h = 96 * geo.k; geo.x0 = camC.x0; geo.top = Math.round(geo.sueloY - 81 * geo.k); fr.style.transform = `translate(${(-geo.x0 * geo.k).toFixed(1)}px, ${geo.top}px) scale(${geo.k.toFixed(4)})`; }
  /* En un móvil no hay versión apaisada: girado, se pide volver a ponerlo en vertical. Y con el teclado abierto la ventana encoge y queda más ancha que alta: sigue siendo vertical (antes pasaba a la versión de PC y no dejaba escribir). */
  const dedoM = matchMedia('(pointer: coarse)'), giraM = document.createElement('div'); giraM.id = 'giraM'; giraM.innerHTML = '<i></i><b>Gira el móvil</b><span>Kizuna se juega en vertical</span>'; document.body.append(giraM);
  document.addEventListener('focusout', () => setTimeout(colocar, 350));
  const segM = document.createElement('div'); segM.id = 'segM'; document.body.append(segM); let seg = segM.offsetHeight; for (const ev of ['resize', 'fullscreenchange', 'pageshow']) window.addEventListener(ev, () => { seg = segM.offsetHeight; }); /* hueco de la cámara: la barra de menús baja esa medida y con ella todo lo demás */
  function colocar() {
    const alta = window.innerHeight > window.innerWidth, escribe = !alta && vert && /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName), girado = !alta && !escribe && dedoM.matches && window.innerHeight < 600; document.body.classList.toggle('girado', girado);
    const m = alta || escribe || girado; window.MOVIL = m; document.body.classList.toggle('movil', m);
    const raiz = $('raiz');
    if (m !== vert) {
      vert = m;
      if (m) { document.body.append(pes); document.body.append(elegir); if (window.barraMenu) barraMenu(); if (panelAbierto) setTimeout(() => { if (panelAbierto) pintarPanel(); }, 0); /* el menú abierto se rehace con la forma del móvil */ }
      else { pes._firma = ''; const v = panel.querySelector('.ventana:not(.arcon)'); if (v) v.append(pes); fr.append(elegir); fr.style.transform = ''; if (E.equipo.length) pintarPanel(); }
    }
    if (!m) { window.FONDO_FUERA = false; // horizontal: la franja de siempre (con su fondo), escalada para que quepa
      const w = raiz.offsetWidth || 760, hh = raiz.offsetHeight || 140, k = Math.min(2.5, window.innerWidth / w, (window.innerHeight - 10) / hh);
      Object.assign(raiz.style, { left: '50%', right: 'auto', width: 'max-content', transformOrigin: 'bottom center', transform: 'translateX(-50%) scale(' + k + ')' });
      return;
    }
    document.body.classList.toggle('jardin', !!S.verJardin); const W = window.innerWidth, H = window.innerHeight, ancha = S.verJardin /* la Liga usa la misma cámara que el resto de combates */, an = ancha ? 380 : camC.an; if (!ancha) panX = 190; const x0 = ancha ? panX : camC.x0;
    // De arriba abajo (en unidades de una pantalla de 720 de ancho): cofres 140, barra de menús 140 y el juego hasta abajo. Un menú abierto ocupa todo lo de debajo de la barra de menús.
    const u = W / 720, k = W / an, h = 96 * k, barH = Math.round(140 * u), navH = Math.round(140 * u) + seg, juegoH = Math.round(380 * u);
    document.body.style.setProperty('--barH', '0px'); document.body.style.setProperty('--navH', navH + 'px'); /* sin franja de cofres: la barra de menús va arriba del todo */ document.body.style.setProperty('--u', u);
    const sueloY = H - Math.max(82, Math.round(130 * u)) /* en pantallas bajas, el aviso de dos líneas tapaba los niveles */, top = Math.round(sueloY - 81 * k);
    geo = { top, h, k, x0, u, sueloY }; { const f = $('filaBotin'); if (f) { ['top', 'bottom', 'left', 'right', 'transform'].forEach((p) => f.style.removeProperty(p)); f.style.setProperty('zoom', (barH * 0.8 / 74).toFixed(3), 'important'); } } $('log').style.setProperty('width', 'auto', 'important');
    fr.style.transform = `translate(${-x0 * k}px, ${top}px) scale(${k})`;
    if (!panelAbierto) { document.body.classList.remove('menu-alto'); const c0 = $('contenido'); if (c0 && c0.style.zoom) c0.style.zoom = ''; }
    const alto = panelAbierto && document.body.classList.contains('menu-alto'); /* un menú que no cabe ocupa también el hueco del combate */
    const panTop = navH + (document.body.classList.contains('con-tuto') ? parseFloat(document.body.style.getPropertyValue('--tutoH')) || 0 : 0), panBot = 4; /* con tutorial, el menú acaba encima de su caja */ document.body.style.setProperty('--panTop', panTop + 'px'); document.body.style.setProperty('--panBot', panBot + 'px');
    const jt = navH; Object.assign(juegoM.style, { top: jt + 'px', height: (H - jt) + 'px' }); juegoM.classList.remove('marco'); juegoM.style.visibility = panelAbierto ? 'hidden' : ''; document.body.classList.toggle('menu-lleno', !!panelAbierto); /* con un menú abierto no se ve la batalla */
    // El marco del menú ocupa justo su hueco y se ve entero (las cuatro esquinas); lo que no cabe se desplaza DENTRO del marco.
    const kb = Math.min(1.6, Math.max(W / 440, Math.min(0.936, W / 385))) /* en móviles estrechos no baja tanto: la letra se quedaba en 8 px */, kp = kb, hueco = H - panTop - panBot, v = panel.querySelector('.ventana:not(.arcon)'), extra = panel.querySelector('.ventana.arcon');
    document.body.style.setProperty('--altoV', Math.floor(hueco / kp) + 'px'); // alto exacto del marco del menú (sin zoom)
    panel.classList.toggle('con-extra', !!extra);
    if (Math.abs(kp - (parseFloat(document.body.style.getPropertyValue('--kp')) || 0)) > 0.005) document.body.style.setProperty('--kp', kp.toFixed(3));
  }

  // Fondo de pantalla completa: el cielo y las montañas de la zona en grande detrás de la franja, y el suelo continuado debajo.
  const fundidoM = document.createElement('div'); fundidoM.id = 'fundidoM'; document.body.append(fundidoM);
  const veloM = document.createElement('div'); veloM.id = 'veloM'; document.body.append(veloM); // con un menú abierto el paisaje se apaga y solo destacan los Kizuna // el fundido al cambiar de fase cubre toda la escena, no solo la franja
  const panos = {}, capasJard = {};
  let panoV = 0, panoF = -1, suaveJ = 0.22; /* suaveJ: lo que se acerca la vista a su sitio en cada fotograma de 60 Hz */
  /* El mapa del jardín avanza una sola vez por fotograma, lo pida antes el fondo o los Kizuna: así van clavados al suelo y no se retrasan al arrastrar. */
  const escJ = () => Math.max(geo.u, geo.sueloY / 900, (window.innerHeight - geo.sueloY) / 380);
  function pasoPano() { const f = document.timeline ? document.timeline.currentTime : performance.now(); if (f === panoF) return; const dt = Math.min(100, Math.max(1, f - panoF)); panoF = f; const pj = window.panoJ = window.panoJ == null ? 0 : window.panoJ, d = pj - panoV; panoV = window._tiraJ || Math.abs(d) < 0.0003 ? pj : panoV + d * (1 - Math.pow(1 - suaveJ, dt / 16.7)); if (panoV === pj) suaveJ = 0.22; }
  const x0J = () => { const W = window.innerWidth, a = 2880 * escJ(); return Math.round(-(a - W) / 2 - (panoV - 0.5) * (a - W)); };
  window.despJ = () => { if (!vert || !S.verJardin || !geo.sueloY) return 0; pasoPano(); return -x0J() / geo.k; };
  window.mundoJ = (px) => 190 + (px * escJ()) / (window.innerWidth / 380); // de un punto del dibujo del jardín a la escena
  // Jardín por capas (de lejos a cerca): cielo, fondo lejano, fondo cercano, camino de los Kizuna y, delante de ellos, el suelo más cercano.
  const PROF_J = [['cielo', 0.6], ['lejos', 0.8], ['medio', 0.92], ['suelo', 1], ['frente', 1]];
  function capasJ(el) { const k = el || 'planta'; let l = capasJard[k]; if (!l) l = capasJard[k] = PROF_J.map(([n, f]) => { const im = new Image(); im.src = `jardin-movil/panorama/${k}/${n}.png`; return [n, im, f]; }); return l.every(([, im]) => im.complete && im.naturalWidth) ? l : null; }
  function pintaFrente(pinta) { const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(3, window.devicePixelRatio || 1); if (frenteM.width !== Math.round(W * dpr) || frenteM.height !== Math.round(H * dpr)) { frenteM.width = Math.round(W * dpr); frenteM.height = Math.round(H * dpr); frenteM.style.width = W + 'px'; frenteM.style.height = H + 'px'; } const fg = frenteM.getContext('2d'); fg.setTransform(dpr, 0, 0, dpr, 0, 0); fg.clearRect(0, 0, W, H); fg.imageSmoothingEnabled = true; pinta(fg); }
  function limpiaFrente() { if (frenteM.width) frenteM.getContext('2d').clearRect(0, 0, frenteM.width, frenteM.height); }
  const frentes = {}; function frenteJ(el) { const k = el || 'planta'; let im = frentes[k]; if (!im) { im = frentes[k] = new Image(); im.src = `jardin-movil/panorama/${k}/frente.png`; } return im.complete && im.naturalWidth ? im : null; }
  /* Fondos HD en memoria: solo los últimos (cada capa ocupa de 16 a 33 MB ya descomprimida); al salir de la lista se suelta su imagen. */
  const recordar = (M, k, v, tope) => { if (M.get(k) !== v || M.size > 1) { M.delete(k); M.set(k, v); } while (M.size > tope) { const [k0, v0] = M.entries().next().value; M.delete(k0); for (const [, im] of v0) im.src = ''; } };
  const jardHD = new Map(); function jardinHD(el) { const k = el || 'planta'; let l = jardHD.get(k); if (!l) { l = ['cielo', 'muy-fondo', 'fondo', 'suelo'].map((n) => { const im = new Image(); im.onerror = () => { if (im.getAttribute('src')) l.mal = 1; }; im.src = `jardin-hd-w/${k}/${n}.webp`; return [n, im]; }); l.ims = l.map(([, im]) => im); } recordar(jardHD, k, l, 1); jardinHD.mal = !!l.mal; return l.ims.every((im) => im.complete && im.naturalWidth) ? l.ims : null; }
  function panoramaJ(el) { const k = el || 'planta'; let im = panos[k]; if (!im) { im = panos[k] = new Image(); im.src = `jardin-movil/panorama/${k}/panorama.png`; } if (im.complete && im.naturalWidth) return im; let r = panos._; if (!r) { r = panos._ = new Image(); r.src = 'jardin-movil/panorama/panorama.png'; } return r.complete && r.naturalWidth ? r : null; }
  let antesF = performance.now(), jarV = null, jarT = 0; const LUZ_J = 'brightness(.76) saturate(.94)'; /* luz del jardín: los Kizuna van a plena luz y así destacan */
  /* Los colores de cada bioma, de arriba abajo: se ven mientras llega su dibujo (al saltar con el mapa a un acto sin bajar, antes salía todo negro) y el dibujo entra fundiéndose con ellos */
  const COLOR_BIOMA = ['#3466a2 #70949e #778e82 #818555 #5a7049', '#896f85 #af8487 #b27c66 #ba815d #895b45', '#317291 #619ca2 #7f9481 #a59968 #73705b', '#6a4a67 #96677b #a7777d #ad8995 #8f738e', '#451c2a #662732 #823b39 #6f4740 #472426', '#74505a #ab653f #a16d4c #a47345 #724830', '#3a619b #6493c0 #709fc2 #a8bbd3 #769bb7', '#7a91b9 #98a6be #9e927d #b29663 #a88654', '#2a183f #412859 #5c3f6e #5b4465 #2c1e37', '#63657d #898292 #938376 #998b65 #6c5e4f'].map((x) => x.split(' '));
  let bioT = 0; function cieloLiso(g, n, W, H, a) { const c = COLOR_BIOMA[n]; if (!c) return false; const s = Math.max(geo.u, geo.sueloY / 900, (H - geo.sueloY) / 380), y0 = geo.sueloY - 900 * s, d = g.createLinearGradient(0, y0, 0, y0 + 1280 * s); [0.05, 0.3, 0.55, 0.72, 0.95].forEach((p, i) => d.addColorStop(p, c[i])); g.save(); g.globalAlpha = a; g.fillStyle = d; g.fillRect(0, 0, W, H); g.restore(); return true; }
  function pintarFondoM() {
    requestAnimationFrame(pintarFondoM); { const t = performance.now(); moverCamara(Math.min(0.1, (t - antesF) / 1000)); antesF = t; }
    veloM.classList.toggle('on', !!(vert && panelAbierto));
    fundidoM.style.opacity = vert && window.FONDO_FUERA && S.fundido > 0 && !S.verJardin /* la aventura cambia de fase por detrás: el jardín no se apaga */ ? Math.min(1, S.fundido).toFixed(2) : '0';
    if (!vert) { limpiaFrente(); return; }
    if (window.escenaTapa || (panelAbierto && document.body.classList.contains('menu-lleno'))) return; // con un menú (o una evolución) a pantalla completa el fondo no se ve: no se pinta
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(3, window.devicePixelRatio || 1); // a la resolución real de la pantalla, para que no se vea estirado
    if (fondoM.width !== Math.round(W * dpr) || fondoM.height !== Math.round(H * dpr)) { fondoM.width = Math.round(W * dpr); fondoM.height = Math.round(H * dpr); fondoM.style.width = W + 'px'; fondoM.style.height = H + 'px'; } // en px reales: 100vh no cuenta las barras del navegador
    const g = fondoM.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; /* los fondos ya no son pixelados: sin suavizar, a 3 píxeles por punto salían a dientes */
    if (S.verJardin) { // jardín panorámico de su tipo (2880x1280, suelo a 900): se desplaza con el dedo de la zona del Criadero a la de la Casa
      const jh = jardinHD(S.jardEl), cj = !jh && window.CAPAS_JARDIN_LIMPIAS ? capasJ(S.jardEl) : null, pm = cj || jh || !jardinHD.mal ? null : panoramaJ(S.jardEl); /* la imagen entera (1,8 MB) solo si el HD no existe: antes se bajaba siempre mientras llegaba el HD */
      if (!jh && !cj && !jardinHD.mal) { window.FONDO_FUERA = true; limpiaFrente(); return; } /* el HD está llegando: mientras, se queda lo último que se veía (antes, pantalla negra con los carteles flotando) */ /* las capas del jardín traen recortes estirados: hasta tenerlas limpias, imagen entera + suelo cercano delante */
      if (cj || pm || jh) { window.FONDO_FUERA = true; const s = Math.max(geo.u, geo.sueloY / 900, (H - geo.sueloY) / 380), y0 = Math.round(geo.sueloY - 900 * s), ancho = 2880 * s, _p = pasoPano();
        const X = (f) => Math.round(-(ancho - W) / 2 - (panoV - 0.5) * (ancho - W) * f); // cada capa se desplaza según su distancia: el cielo casi nada, el camino entero
        window.panoPt = (px, py) => ({ x: X(1) + px * s, y: y0 + py * s, s }); // de un punto del panorama a la pantalla
        if (jarV !== S.jardEl) { jarV = S.jardEl; jarT = performance.now(); } const funde = jh ? Math.min(1, 0.1 + (performance.now() - jarT) / 280) : 1; /* un jardín entra fundiéndose con lo que había */
        if (funde >= 1) { g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, H); }
        if (jh) { // jardín HD: el cielo va al contrario y se mueve solo; luego muy fondo, fondo (donde están las zonas) y suelo
          const [cielo, muy, fondoJ, suelo] = jh; g.filter = LUZ_J; g.globalAlpha = funde;
          pintarCapaCombate(g, cielo, -X(0.25) * 0 + (panoV - 0.5) * (ancho - W) * -0.12 - performance.now() * 0.012 * s, s, dpr, W, y0);
          g.drawImage(muy, X(0.8), y0, ancho, 1280 * s); g.drawImage(fondoJ, X(1), y0, ancho, 1280 * s); g.drawImage(suelo, X(1), y0, ancho, 1280 * s);
          g.filter = 'none'; g.globalAlpha = 1; window.jardinEsHD = true; cartelSuelo(g); huevosEnNidos(g, fondoJ); limpiaFrente(); return; }
        if (!cj) { g.filter = LUZ_J; window.jardinEsHD = false; g.drawImage(pm, X(1), y0, ancho, 1280 * s); g.filter = 'none'; huevosEnNidos(g); const fr = frenteJ(S.jardEl); if (fr) pintaFrente((fg) => { fg.filter = LUZ_J; fg.drawImage(fr, X(1), y0 + 40 * s, ancho, 1280 * s); fg.filter = 'none'; }); else limpiaFrente(); return; }
        for (const [n, im, f] of cj) if (n !== 'frente') g.drawImage(im, X(f), y0, ancho, 1280 * s);
        pintaFrente((fg) => { const fr = cj.find(([n]) => n === 'frente'); fg.drawImage(fr[1], X(fr[2]), y0, ancho, 1280 * s); }); return; }
    }
    jarV = null; const zi = S.verJardin && typeof TIPO_BIOMA !== 'undefined' ? TIPO_BIOMA.indexOf(S.jardEl) : -1;
    const capas = capasMovil(S.verJardin ? zi + 1 || 1 : 0);
    window.FONDO_FUERA = true;
    g.fillStyle = '#0e0a16';
    g.fillRect(0, 0, W, H);
    const nBio = zi >= 0 ? zi : typeof fondo !== 'undefined' && fondo ? Math.max(0, ZONAS.indexOf(fondo.zona)) % 10 : -1;
    if (!capas) { if (cieloLiso(g, nBio, W, H, 1)) { velar(g, 0.42); bioT = -1; } limpiaFrente(); return; }
    if (bioT < 0) bioT = performance.now();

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
    if (bioT) { const q = 1 - (performance.now() - bioT) / 450; if (q > 0) cieloLiso(g, nBio, W, H, q); else bioT = 0; }
    if (velo) velar(g, 0.42); /* el fondo, más apagado (los Kizuna son los protagonistas): un velo oscuro en una pasada; antes un filtro por capa en cada fotograma, caro en el móvil */
    const cl = S.verJardin ? null : climaActual();
    if (cl) climaLejos(g, cl, W, H, cam);
    pintaFrente((fg) => { if (frenteC) { pintarCapaCombate(fg, frenteC[0], frenteC[1], scale, dpr, W, y0); velar(fg, 0.42); } if (cl) climaCerca(fg, cl, W, H, cam); });
  }

  // Cartel del jardín: clavado en el suelo junto a la entrada, detrás de los Kizuna; se mueve con el mapa como todo lo demás. Se dibuja una vez por tipo y tamaño y se guarda.
  let cartelHecho = null;
  function dibujaCartel(el, s, dpr) { // en unidades del panorama: 0,0 = donde se clava
    const an = 210, al = 172, c = document.createElement('canvas'), k = s * dpr; c.width = Math.ceil(an * k); c.height = Math.ceil(al * k); const q = c.getContext('2d'); q.scale(k, k); q.translate(an / 2, al - 10);
    const linea = 3.2, caja = (x, y, w, h, r) => { q.beginPath(); q.roundRect(x, y, w, h, r); }, madera = (y, h, a, b) => { const d = q.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, a); d.addColorStop(1, b); return d; };
    q.lineJoin = 'round'; q.strokeStyle = '#1a1024'; q.lineWidth = linea; q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(0, 1, 82, 7, 0, 0, 7); q.fill();
    for (const x of [-68, 56]) { caja(x, -150, 13, 150, 3); q.fillStyle = madera(-150, 150, '#b87a48', '#6b4022'); q.fill(); q.stroke(); q.fillStyle = '#ffffff30'; q.fillRect(x + 3, -146, 2.5, 140); }
    caja(-95, -140, 190, 78, 12); q.fillStyle = madera(-140, 78, '#e0a869', '#a2683a'); q.fill(); q.stroke(); q.save(); caja(-93, -138, 186, 74, 10); q.clip(); q.fillStyle = '#ffffff40'; q.fillRect(-95, -139, 190, 4); q.strokeStyle = '#7a4a2466'; q.lineWidth = 2; for (const y of [-115, -90]) { q.beginPath(); q.moveTo(-95, y); q.lineTo(95, y); q.stroke(); } q.restore();
    for (const x of [-87, 87]) for (const y of [-131, -71]) /* en las esquinas: encima de «de» parecía una tilde */ { q.fillStyle = '#5a3418'; q.beginPath(); q.arc(x, y, 2.6, 0, 7); q.fill(); }
    q.fillStyle = '#17112b'; q.beginPath(); q.arc(-58, -101, 28, 0, 7); q.fill(); q.lineWidth = 3; q.strokeStyle = ELEMENTOS[el].color; q.stroke(); const ic = imagenArte(icoTipo(el)); if (ic) { q.imageSmoothingQuality = 'high'; q.drawImage(ic, -77, -120, 38, 38); }
    const letra = (t, y, tam, col) => { q.font = `900 ${tam}px "Segoe UI", sans-serif`; const w = q.measureText(t).width; if (w > 112) q.font = `900 ${(tam * 112) / w}px "Segoe UI", sans-serif`; q.fillStyle = 'rgba(255,236,196,.6)'; q.fillText(t, 31, y + 1.6); q.fillStyle = col; q.fillText(t, 31, y); };
    q.textAlign = 'center'; q.textBaseline = 'middle'; letra('Jardín de', -121, Math.max(19, 11 / s), '#5a3418'); letra(ELEMENTOS[el].nombre, -92, 30, '#2e1808');
    return { c, an: an * s, al: al * s, pie: 10 * s, lleno: !!ic };
  }
  function cartelSuelo(g) { if (!ELEMENTOS[S.jardEl]) return; const p = panoPt(112, 893), dpr = Math.min(3, window.devicePixelRatio || 1), k = S.jardEl + '|' + p.s.toFixed(4) + '|' + dpr; if (!cartelHecho || cartelHecho.k !== k || !cartelHecho.lleno) { cartelHecho = dibujaCartel(S.jardEl, p.s, dpr); cartelHecho.k = k; }
    const q = cartelHecho, x = p.x - q.an / 2; if (x > innerWidth || x + q.an < 0) return; g.save(); g.imageSmoothingEnabled = true; g.drawImage(q.c, x, p.y - q.al + q.pie, q.an, q.al); g.restore(); }
  /* Huevos dentro de los dos nidos del dibujo. Delante, los dos que antes nacen, cada uno con su cuenta atrás; detrás asoman los demás. El borde de cada nido se vuelve a pintar encima: así el huevo queda dentro. */
  const BOCA_NIDO = { a: [[303, 804, 49, 22], [440, 830, 42, 22]], b: [[298, 812, 54, 21], [440, 834, 44, 20]], c: [[290, 825, 51, 23], [442, 832, 43, 21]] }, NIDO_DE = { aire: 'b', fisico: 'b', fuego: 'c', oscuro: 'c', rayo: 'c', tierra: 'c' }; /* centro y radios de la boca, medidos en el dibujo de cada tipo */
  const nidosJ = () => (window.jardinEsHD ? BOCA_NIDO[NIDO_DE[S.jardEl] || 'a'] : [[270, 700, 44, 18], [450, 700, 44, 18]]);
  let bordes = { k: '' };
  function bordeNido(im, i, s, dpr) { const k = S.jardEl + '|' + s.toFixed(4) + '|' + dpr; if (bordes.k !== k) bordes = { k }; if (bordes[i]) return bordes[i];
    const [cx, cy, rx, ry] = nidosJ()[i], x0 = cx - rx - 4, an = 2 * rx + 8, al = ry + 26, f = im.naturalWidth / 2880, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = Math.ceil(an * s * dpr); c.height = Math.ceil(al * s * dpr); q.scale(s * dpr, s * dpr); q.imageSmoothingQuality = 'high';
    q.beginPath(); q.moveTo(0, 0); q.lineTo(4, 0); q.ellipse(rx + 4, 0, rx, ry, 0, Math.PI, 0, true); q.lineTo(an, 0); q.lineTo(an, al); q.lineTo(0, al); q.closePath(); q.clip(); q.filter = LUZ_J; q.drawImage(im, x0 * f, cy * f, an * f, al * f, 0, 0, an, al);
    return (bordes[i] = { c, x: x0, y: cy, an, al }); }
  const oscuros = {}, huevoOscuro = (im, k) => { let c = oscuros[k]; if (!c) { c = oscuros[k] = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, 256, 256); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(10,5,20,.36)'; q.fillRect(0, 0, 256, 256); } return c; }; /* los de detrás, en sombra */
  const huevosNidos = () => (S.eclosion ? [null, ...huevosOrden()] : huevosOrden()); /* mientras uno nace, su nido sigue siendo suyo */
  window.nidoEclosion = () => { const [cx, cy] = nidosJ()[0]; return { x: mundoJ(cx), y: SUELO - ((900 - cy - 4) * escJ()) / (window.innerWidth / 380) }; }; // de dónde sale el Kizuna, en la escena
  /* El huevo que se abre, dentro de su nido: tiembla, se agrieta, estalla en luz y queda la cáscara. Va en el lienzo del fondo (en el de la escena no cabía entero); el Kizuna que sale lo pinta dibujarEclosion. */
  function huevoNaciendo(g, x, y, t) { const e = S.eclosion, el = LINEAS[e.linea].elem, col = ELEMENTOS[el].color, cy = y - t * 0.45, u = e.t / 1.3, tira = imagenArte(`efectos-movil/eclosion/${el}.webp`), im = tira || imagenArte(`iconos/huevos/${el}.webp`);
    const luz = (r, a, c) => { const q = g.createRadialGradient(x, cy, 2, x, cy, r); q.addColorStop(0, c); q.addColorStop(0.4, col + 'aa'); q.addColorStop(1, col + '00'); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(x, cy, r, 0, 7); g.fill(); g.globalAlpha = 1; };
    if (u < 1) { luz(t * (0.55 + u * 0.45), 0.25 + u * 0.6, col); if (!im) return; const sz = im.naturalHeight; g.save(); g.translate(x, y); g.rotate(Math.sin(T * 26) * 0.1 * (0.5 + u)); g.drawImage(im, tira ? Math.min(6, Math.floor(u * 7)) * sz : 0, 0, sz, sz, -t / 2, -t * 0.953, t, t); g.restore(); return; }
    const cas = imagenArte(`efectos-movil/eclosion/${el}-cascara.webp`), v = (e.t - 1.3) / 1.1; if (v < 1) luz(t * (0.6 + v * 1.5), 1 - v, '#ffffff'); if (cas) { g.globalAlpha = lim((3.2 - e.t) / 0.6, 0, 1); g.drawImage(cas, x - t / 2, y - t * 0.953, t, t); g.globalAlpha = 1; } }
  function huevosEnNidos(g, fondo) { if (!window.panoPt || typeof huevosOrden !== 'function' || !(E.huevos.length || S.eclosion)) return; const L = huevosNidos(), dpr = Math.min(3, window.devicePixelRatio || 1); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    nidosJ().forEach(([cx, cy, rx, ry], i) => { const mios = L.filter((_, j) => j % 2 === i).slice(0, 3), abre = !i && S.eclosion; if (!abre && !mios.some(Boolean)) return; const p = panoPt(cx, cy), s = p.s; if (p.x < -90 || p.x > innerWidth + 90) return;
      g.fillStyle = 'rgba(12,6,16,.5)'; g.beginPath(); g.ellipse(p.x, p.y + 3 * s, rx * 0.9 * s, ry * 0.85 * s, 0, 0, 7); g.fill();
      for (let j = mios.length - 1; j >= 0; j--) { const hv = mios[j]; if (!hv) continue; const qe = LINEAS[hv.linea].elem, im = imagenArte(`iconos/huevos/${qe}.webp`); if (!im) continue; const t = rx * (j ? 1.95 : 2.35) * s, ag = hv.t < 10 ? Math.sin(T * 22) * 0.13 : Math.sin(T * 1.7 + i * 2 + j) * 0.025;
        g.save(); g.translate(p.x + (j ? (j === 1 ? -1 : 1) * rx * 0.46 * s : 0), p.y + (j ? ry * 0.45 : ry + 7) * s); g.rotate(ag + (j ? (j === 1 ? -0.16 : 0.16) : 0)); g.drawImage(j ? huevoOscuro(im, qe) : im, -t / 2, -t * 0.953, t, t); g.restore(); } if (abre) huevoNaciendo(g, p.x, p.y + (ry + 7) * s, rx * 2.35 * s);
      if (fondo) { const b = bordeNido(fondo, i, s, dpr), q = panoPt(b.x, b.y); g.drawImage(b.c, q.x, q.y, b.an * s, b.al * s); } }); g.restore(); }
  // Botones de cada zona, encima de su sitio en el dibujo del jardín
  const ZONA_P = { cria: [360, 770, 'Criadero', 'jCriadero'], juego: [990, 720, 'Zona de juego', 'jPelota'], almacen: [1960, 830, 'Almacén', 'jAlmacen'], comida: [1640, 830, 'Comedero', 'jComedero'], casa: [2500, 760, 'Casa', 'jCasa'] };
  const zonasEsc = document.createElement('div'); zonasEsc.id = 'zonasEsc'; document.body.append(zonasEsc);
  const zonasB = Object.keys(ZONA_P).map((k) => { const b = document.createElement('button'), im = document.createElement('img'); b.dataset.z = k; im.className = 'j-ico'; im.alt = ''; im.src = ICO_SVG[ZONA_P[k][3]]; b.append(im, ZONA_P[k][2]); zonasEsc.append(b); return b; });
  /* La chapa con la cuenta atrás de cada nido y, si hay más huevos, un «+3» que lleva al Criadero. */
  const nidosB = [0, 1].map((i) => { const b = document.createElement('button'); b.className = 'j-nido'; b.dataset.nido = i; b.innerHTML = '<span class="j-chapa"><b></b><i><u></u></i></span>'; b.style.display = 'none'; zonasEsc.append(b); return { b, ch: b.firstChild, t: b.querySelector('b'), u: b.querySelector('u') }; }), otrosB = document.createElement('button'); otrosB.className = 'j-otros'; otrosB.style.display = 'none'; zonasEsc.append(otrosB);
  zonasEsc.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b === otrosB) return abrirCria(); if (b._hv) { const id = e.target.closest('.j-chapa') ? null : kizunaBajo(e.clientX, e.clientY); if (!id) return fichaHuevo(b._hv); /* hay un Kizuna justo ahí delante: el mimo es para él */ const en = { clientX: kizunaPt(id).x, clientY: e.clientY, bubbles: true }, es = document.getElementById('escena'); es.dispatchEvent(new MouseEvent('mousedown', en)); es.dispatchEvent(new MouseEvent('mouseup', en)); return; } const k = b.dataset.z; if (k === 'cria') abrirCria(); else if (k) abrirZona(k); });
  /* El Kizuna del jardín que se ve en ese punto de la pantalla (su dibujo y el corazón de encima). */
  const kizunaBajo = (x, y) => { const r = document.getElementById('escena').getBoundingClientRect(), u = r.width / AN; return [...E.equipo, ...E.caja].filter((id) => E.cr[id] && elemDe(E.cr[id]) === S.jardEl && jard[id]).find((id) => { const p = kizunaPt(id), al = [36, 50, 64][Math.min(2, etapaDe(E.cr[id]))] * u; return p && y < p.y + 8 && ((Math.abs(x - p.x) < al * 0.62 && y > p.y - al) || (Math.abs(x - p.x) < 14 && y > p.y - al - 24 * u)); }); };
  window.kizunaPt = (id) => { const j = jard[id], s = escJ(); return window.MOVIL && j && j.x > -900 && window.panoPt ? panoPt(((j.x - 190) * (window.innerWidth / 380)) / s, 900) : null; }; // dónde pisa un Kizuna del jardín, en la pantalla
  let nidoT = 0;
  function colocarHuevos() { const L = E.huevos && typeof huevosOrden === 'function' ? huevosNidos() : [], W = window.innerWidth, ahora = performance.now(), pon = ahora - nidoT > 240; if (pon) nidoT = ahora; const xs = [];
    nidosJ().forEach(([cx, cy, rx, ry], i) => { const n = nidosB[i], hv = L[i]; if (!hv) { if (n.b.style.display !== 'none') { n.b.style.display = 'none'; n.b._hv = null; } return; }
      if (n.b._hv !== hv || pon) { if (n.b.style.display === 'none') n.b.style.display = ''; n.b._hv = hv; const t0 = n.t._t; ponJ(n.t, tiempoDe(hv)); if (t0 !== n.t._t) n.an = n.ch.offsetWidth; n.u.style.width = (avanceDe(hv) * 100).toFixed(1) + '%'; n.b.classList.toggle('ya', hv.t < 60); }
      const p = panoPt(cx, cy + ry + 2), an = Math.round(rx * 1.75 * p.s), al = Math.round(rx * 2.15 * p.s); xs[i] = { n, x: p.x, y: p.y, an, al }; });
    if (xs[0] && xs[1]) { const falta = ((xs[0].n.an || 80) + (xs[1].n.an || 80)) / 2 + 5 - (xs[1].x - xs[0].x); if (falta > 0) { xs[0].d = -falta / 2; xs[1].d = falta / 2; } } /* en pantallas estrechas las dos chapas se apartan lo justo */
    for (const q of xs) if (q && q.x > -30 && q.x < W + 30) { const m = (q.n.an || 80) / 2 + 4; q.d = Math.max(m, Math.min(W - m, q.x + (q.d || 0))) - q.x; } /* y ninguna se corta en el borde */
    for (const q of xs) if (q) { const st = q.n.b.style; st.left = Math.round(q.x) + 'px'; st.top = Math.round(q.y) + 'px'; st.width = q.an + 'px'; st.height = q.al + 'px'; st.visibility = q.x < -60 || q.x > W + 60 ? 'hidden' : ''; q.n.ch.style.marginLeft = Math.round(q.d || 0) + 'px'; q.n.ch.style.setProperty('--d', Math.round(-q.d || 0) + 'px'); }
    const mas = L.length - 2; if (mas > 0 && xs[1]) { const p0 = xs[0] || { x: panoPt(nidosJ()[0][0], 0).x, y: xs[1].y }; /* entre los dos nidos: se ve nada más entrar */ if (otrosB.style.display === 'none') otrosB.style.display = ''; if (pon) ponJ(otrosB, '+' + mas); const st = otrosB.style; st.left = Math.round((p0.x + xs[1].x) / 2 + 2) + 'px'; st.top = Math.round((p0.y + xs[1].y) / 2 - xs[1].al * 0.3) + 'px'; st.visibility = xs[1].x > W + 60 || xs[1].x < -90 ? 'hidden' : ''; } else if (otrosB.style.display !== 'none') otrosB.style.display = 'none'; }
  window.zonaALaVista = (k) => { if (!window.MOVIL || !window.panoPt) return true; const p = panoPt(ZONA_P[k][0], 885); return p.x > 40 && p.x < window.innerWidth - 40; };
  window.irZonaJ = (k) => { if (!window.MOVIL || !geo.sueloY) return; const W = window.innerWidth, a = 2880 * escJ(), px = typeof k === 'number' ? k : ZONA_P[k][0], hasta = Math.max(0, Math.min(1, (px * escJ() - W / 2) / (a - W))), de = window.panoJ || 0, t0 = performance.now(); // lleva la vista a una zona, despacio
    const paso = (t) => { const v = Math.min(1, (t - t0) / 900), q = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; if (window._irZona !== paso) return; window.panoJ = de + (hasta - de) * q; if (v < 1 || (Math.abs(panoV - hasta) > 0.003 && t - t0 < 2200)) requestAnimationFrame(paso); /* hasta que lo que se ve (que llega un poco después) también se para */ else window._irZona = null; }; window._irZona = paso; requestAnimationFrame(paso); };
  document.addEventListener('pointerdown', () => { window._irZona = null; }, true); /* si el jugador toca, manda él */
  function colocarZonas() { const ver = vert && S.verJardin && !panelAbierto && window.panoPt && S.fase !== 'nacer'; zonasEsc.style.display = ver ? 'block' : 'none'; if (!ver) return;
    for (const b of zonasB) { const [px, py0] = ZONA_P[b.dataset.z], hd = window.jardinEsHD, p = panoPt(px, hd ? 900 : py0); if (hd) p.y += 13; /* en el jardín HD, todos en el camino, justo debajo de los pies: antes tapaban a los Kizuna pequeños */ const mw = (b._w || (b._w = b.offsetWidth) || 80) / 2 + 4; /* el ancho se mide una vez: leerlo en cada fotograma forzaba un reflujo por botón */ b.style.left = Math.round(Math.max(mw, Math.min(window.innerWidth - mw, p.x))) + 'px'; b.style.top = Math.round(p.y) + 'px'; /* sin salirse por los bordes */ b.style.visibility = p.x < -40 || p.x > window.innerWidth + 40 ? 'hidden' : ''; } colocarHuevos(); }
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
    const ic = $('mClima'); if (ic) { const src = ICO_CLIMA[climaE.k || 'despejado']; if (ic.src !== src) ic.src = src; ic.title = climaE.k ? 'Clima: ' + climaE.k : 'Despejado'; }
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
  setInterval(() => { const b = $('bJardinM'); if (!b) return; const ver = nivDesb('jardin') || S.verJardin || (window.tuto && window.tuto.activo && window.tuto.k === 'jardin'); b.style.display = ver && S.fase !== 'elegir' && S.fase !== 'nacer' ? '' : 'none'; const q = S.verJardin ? 'aventura' : 'jardin'; if (b._q !== q) { b._q = q; b.replaceChildren(h('img', { src: ICO_SVG[q], alt: '' }), S.verJardin ? 'Aventura' : 'Jardín'); } }, 300);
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
  for (const k in ICO_SVG) document.documentElement.style.setProperty('--i-' + k, `url("${ICO_SVG[k]}")`); // para usarlos también como fondo en interfaz.css
  /* Los botones se crean una sola vez y después solo cambian de estado. Antes la barra se rehacía entera cada vez que se repintaba un menú (varias veces por segundo luchando): los iconos y sus avisos parpadeaban y desaparecían. */
  window.barraMenu = function () {
    if (!vert || typeof PEST === 'undefined' || typeof E === 'undefined') return;
    const ks = Object.keys(PEST).filter((k) => ICONOS_M.has(k) && ICO_SVG[k] && !(window.SOLO_JARDIN || []).includes(k)).sort((a, b) => (a === 'equipo' ? -1 : b === 'equipo' ? 1 : (NIV_DESB[a] || 99) - (NIV_DESB[b] || 99))), firma = ks.join();
    if (pes._firma !== firma || pes.children.length !== ks.length) { pes._firma = firma;
      pes.replaceChildren(...ks.map((k) => { const nv = NIV_DESB[k] || 0; return h('button', { class: 'pm', 'data-k': k, title: PEST[k], onclick: () => { if (desbloqueada(k)) { if (!panelAbierto || pest !== k) elegirPorTarea(k); pest = k; if (panelAbierto) pintarPanel(); else abrirPanel(true); } else aviso(`${PEST[k]}: se desbloquea ${REQ_TXT[k] || 'más adelante'} (vas por la ${Math.floor((faseHist() - 1) / 20) + 1}-${(faseHist() - 1) % 20 + 1})`, '#ffd36b'); } },
        h('img', { class: 'ico-m', src: ICO_SVG[k], alt: '' }), h('b', { class: 'nv-bloq' }, nv && nv < 999 ? `${Math.floor((nv - 1) / 20) + 1}-${(nv - 1) % 20 + 1}` : '')); })); }
    const pon = (b, c, si) => { if (b.classList.contains(c) !== si) b.classList.toggle(c, si); };
    for (const b of pes.children) { const k = b.dataset.k, si = desbloqueada(k), aqui = panelAbierto && k === pest; pon(b, 'bloq', !si); pon(b, 'activo', si && aqui); pon(b, 'nuevo', !!(si && !aqui && E.desb && E.desb[k] === 2)); }
    if (pes._visto !== (panelAbierto ? pest : '')) { pes._visto = panelAbierto ? pest : ''; if (window.avisosMenu) avisosMenu(); } // al entrar o salir de un menú, sus avisos se ponen al día en el momento
  };
  setInterval(() => window.barraMenu(), 300);

  // Tarjeta de nuevo registro en la Kizunadex: una cada vez y solo cuando no hay tutorial ni menú en pantalla (antes se montaba con todo).
  if (typeof mostrarRegistro === 'function') { const orig = mostrarRegistro, cola = []; let libreDesde = 0;
    mostrarRegistro = function () { if (!vert) return orig(); if (!cola.includes(S.nace)) cola.push(S.nace); };
    window.registrosPendientes = () => cola.length > 0;
    setInterval(() => { if (!vert) return;
      for (const v of document.querySelectorAll('.registro')) if (panelAbierto && v._linea) { v.remove(); if (!cola.includes(v._linea)) cola.unshift(v._linea); } // se abre un menú con la tarjeta puesta: se retira y sale entera al cerrarlo (con un tutorial no hace falta: su caja va arriba y la tarjeta en el centro)
      if (!cola.length) return; const ocupado = panelAbierto || (window.tuto && window.tuto.activo) || window.ESPERA_TOQUE || window.escenaViva || (window.nacePendiente && nacePendiente()) /* primero se ve nacer; la tarjeta, después */ || window.vueltaPendiente || document.querySelector('.registro, .vuelta, .desb-vuela'); /* tampoco a la vez que el icono de un menú nuevo */
      if (ocupado) { libreDesde = 0; return; } if (!libreDesde) { libreDesde = Date.now(); return; } if (Date.now() - libreDesde < 700) return; // medio segundo de calma antes de enseñarla
      const antes = S.nace, ln = cola.shift(); S.nace = ln; try { orig(); const nueva = [...document.querySelectorAll('.registro')].pop(); if (nueva) nueva._linea = ln; } finally { if (S.fase !== 'nacer') S.nace = antes; } libreDesde = 0; }, 300); }
  // Cofres arriba, agrupados por grado: una casilla por tipo con su número; al tocarla se abre el más antiguo de ese tipo.
  const cofresM = document.createElement('div'); cofresM.id = 'cofresM'; barra.append(cofresM); let firmaC = '', bloqC = 0;
  function pintarCofresM() {
    if (!vert || typeof E === 'undefined') return; const L = E.cofresP || [], g = {}, acto = (E.cofresE || []).length;
    for (const o of L) (g[o.r] = g[o.r] || []).push(o);
    const rs = Object.keys(g).map(Number).sort((a, b) => b - a), firma = acto + '|' + rs.map((r) => r + ':' + g[r].length).join(',');
    if (firma === firmaC) return; firmaC = firma;
    cofresM.querySelectorAll('.cm').forEach((x) => x.remove());
    if (acto) { const d = document.createElement('div'), im = document.createElement('img'), n = document.createElement('b'); d.className = 'cm acto'; d.title = 'Cofre del acto'; d.style.setProperty('--c', '#9db8ff'); im.src = rutaCofre(10); n.textContent = acto; d.append(im, n);
      d.onclick = () => { if (Date.now() < bloqC || !(E.cofresE || []).length) return; bloqC = Date.now() + 600; const rc = d.getBoundingClientRect(); abreActo(rc); pintarCofresM(); }; cofresM.append(d); } /* cofre del acto (novedades.js) */
    for (const r of rs) {
      const d = document.createElement('div'); d.className = 'cm' + (r === cofreNuevo.r && Date.now() < cofreNuevo.hasta ? ' nuevo' : ''); d.style.setProperty('--c', RAREZAS[r].color); d.title = 'Cofre ' + RAREZAS[r].nombre.toLowerCase();
      const im = document.createElement('img'); im.src = 'iconos-movil/cofres/' + (r === 5 ? 'cofre-mitico' : ICONO_GRADO[r]) + '.webp'; im.onerror = () => { im.onerror = null; im.src = 'iconos/cofre-' + Math.min(4, r) + '.png'; };
      const n = document.createElement('b'); n.textContent = g[r].length; d.append(im, n);
      d.onclick = () => { // abre todos los cofres de ese grado a la vez; la animación, a pantalla completa, está en escenas.js
        if (Date.now() < bloqC) return; const mios = (E.cofresP || []).filter((o) => o.r === r); if (!mios.length) return;
        E.cofresP = E.cofresP.filter((o) => o.r !== r); if (typeof contar === 'function') contar('cofres', mios.length); bloqC = Date.now() + 600;
        const n = mios.length, escena = TURBO === 1 && window.escenaCofres ? escenaCofres(r, d.getBoundingClientRect(), mios) : null; /* antes de guardarlos: apunta de dónde sale el cofre y a quién mejora cada objeto */
        mios.forEach((o) => abrirObjeto(o)); // primero se guardan: la escena solo los enseña
        if (n > 4) aviso(`${n} objetos ${RAREZAS[r].nombre.toLowerCase().replace(/[aeiou]$/, '$&s').replace(/ú?n$/, (q) => (q === 'ún' ? 'unes' : 'nes')).replace(/l$/, 'les')} obtenidos`, RAREZAS[r].color);
        sucio = true; pintarCofres(); if (panelAbierto) pintarPanel(); pintarCofresM(); if (escena) escena();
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
  { const avisoAntes = aviso; aviso = function (t, c, baja) { const cmb = vert && typeof t === 'string' && /cae agotado| cae por |se retira a|guarda la salida|sigue herido|^El combate no avanza|^La fuente|^Cofres llenos|^Runa del evento|^Fase \S+ superada|^Fase repetida/.test(t); if (cmb && (panelAbierto || S.verJardin)) return; /* con un menú abierto o en el jardín, lo del combate solo tapa */ if (vert && typeof t === 'string' && t.startsWith('¡Cofre ')) { const o = (E.cofresP || [])[E.cofresP.length - 1]; if (o) { cofreNuevo = { r: o.r, hasta: Date.now() + 1300 }; firmaC = ''; pintarCofresM(); } return; } const r = avisoAntes(t, c, baja); if (cmb) { const l = document.querySelectorAll('.linea-log'); if (l.length) l[l.length - 1].classList.add('cmb'); } return r; }; }

  // Al cambiar de pestaña o abrir el menú, se empieza por arriba (si no, se queda el desplazamiento de la anterior y no se ve la cabecera).
  { let pv = null, ab = false, vj = false; setInterval(() => { if (!vert) return; if ((panelAbierto && !ab) || (S.verJardin && !vj)) document.querySelectorAll('.linea-log.cmb, .linea-log.baja').forEach((x) => x.remove()); /* el aviso de la batalla no se queda encima del menú ni del jardín */ vj = !!S.verJardin; if (pest !== pv || panelAbierto !== ab) { if (panelAbierto) { panel.scrollTop = 0; const ct = document.getElementById('contenido'); if (ct) ct.scrollTop = 0; } pv = pest; ab = panelAbierto; } }, 100); }

  // Botón de sonido: la música arranca dentro del toque (lo que el navegador siempre permite) o se silencia.
  const bSon = document.createElement('button'); bSon.id = 'bSonido'; document.body.append(bSon); // abajo a la derecha, junto a Flotar
  const pintarSon = () => {
    bSon.setAttribute('aria-label', 'Sonido');
    bSon.setAttribute('aria-pressed', String(!E.mudo));
  };
  window.conmutaSonido = () => { E.mudo = !E.mudo; const acs = window.__acs || [];
    if (E.mudo) acs.forEach((c) => c.state === 'running' && c.suspend());
    else { acs.forEach((c) => c.state === 'suspended' && c.resume()); if (typeof musicaIntro === 'function' && (!musica || musica.parado)) { musica = null; musicaIntro(); } }
    pintarSon(); };
  bSon.onclick = () => (window.abreSonido ? abreSonido() : conmutaSonido()); // la hoja de sonido (gramola.js): encender, volúmenes y canciones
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
  const hayMas = () => { const c = $('contenido'); if (c) c.classList.toggle('hay-mas', c.scrollHeight - c.clientHeight - c.scrollTop > 6); }; /* difuminado abajo: queda contenido por ver */
  panel.addEventListener('scroll', hayMas, true);
  document.addEventListener('click', () => setTimeout(() => { if (vert && !!panelAbierto !== document.body.classList.contains('menu-lleno')) colocar(); }, 0), true); /* al abrir o cerrar un menú se recoloca en el acto: antes quedaba la pantalla en negro un cuarto de segundo */
  function ajustarMenu() {
    const c = $('contenido'); if (ajustando || !c || !vert || !panelAbierto || panel.querySelector('.ventana.arcon')) return;
    const firma = () => pest + '|' + c.scrollHeight + '|' + c.clientHeight + '|' + c.style.zoom + '|' + document.body.classList.contains('con-tuto') + document.body.style.getPropertyValue('--tutoH') + '|' + window.innerWidth + 'x' + window.innerHeight; if (firma() === ultAjuste) return; ajustando = true; // si nada ha cambiado desde el último ajuste, no se rehace (antes se recolocaba todo con cada repintado)
    try {
      c.style.zoom = ''; document.body.classList.remove('menu-alto'); colocar();
      if (c.scrollHeight > c.clientHeight + 2) {
        document.body.classList.add('menu-alto'); colocar();
        const zMin = pest === 'equipo' || pest === 'cubo' ? 1 : Math.min(1, Math.max(0.85, 0.9 / (parseFloat(document.body.style.getPropertyValue('--kp')) || 1))); /* se encoge solo mientras se pueda leer; si aún no cabe, se desplaza por dentro */
        let z = 1; for (let i = 0; i < 10 && c.scrollHeight > c.clientHeight + 2 && z > zMin; i++) { z = Math.max(zMin, z * Math.max(0.8, Math.min(0.98, c.clientHeight / c.scrollHeight))); c.style.zoom = z.toFixed(3); }
        if (z < 1 && pest !== 'mapa' && c.scrollHeight > c.clientHeight + 2) c.style.zoom = ''; /* si ni encogido cabe, hay que desplazarse igual: mejor a tamaño normal, que se lea bien */
        const mp = c.querySelector('canvas.mapa-acto'), caja = mp && mp.parentElement; if (caja) for (let i = 0; i < 4 && c.scrollHeight > c.clientHeight + 1; i++) { const h = caja.offsetHeight, f = Math.max(0.7, (h - (c.scrollHeight - c.clientHeight) - 2) / h) * (parseFloat(caja.style.width) || 100); if (f < 70) break; caja.style.width = f.toFixed(1) + '%'; caja.style.alignSelf = 'center'; caja.style.margin = '0 auto'; } /* el mapa se ve entero: se estrecha un poco */
      }
    } finally { ajustando = false; ultAjuste = firma(); hayMas(); }
  }
  let ultAjuste = '';
  window.ajustarMenu = ajustarMenu;
  { let pend = false; new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; ajustarMenu(); }); }).observe(panel, { childList: true, subtree: true }); }

  // El combate se dibuja a la resolución real de la pantalla (no a 760x96 ampliado): así se ven los Kizuna en HD
  { const esc = document.getElementById('escena'), cap = document.getElementById('capa'); let RES = 1, TEC = 0;
    const d0 = dibujar; dibujar = function () { const R = vert ? Math.max(2, Math.min(4, Math.round((geo.k || 1) * Math.min(3, window.devicePixelRatio || 1)))) : 1;
      const X = vert && !S.verJardin && S.fase !== 'nacer' && S.fase !== 'elegir' ? 78 : 0, Rc = vert ? Math.min(3, R) : 2; // X: sitio libre por encima de la escena, para la barra de vida de los que van detrás
      if (R !== RES || X !== TEC || esc.width !== 760 * R || esc.height !== (96 + X) * R) { RES = window.FINO = R; TEC = X; esc.width = 760 * R; esc.height = (96 + X) * R; cap.width = 760 * Rc; cap.height = (96 + X) * Rc; esc.style.width = '760px';
        for (const c of [esc, cap]) { c.style.setProperty('height', 96 + X + 'px', 'important'); c.style.setProperty('top', -X + 'px', 'important'); } }
      g.setTransform(RES, 0, 0, RES, 0, X * RES); go.setTransform(Rc / 2, 0, 0, Rc / 2, 0, X * Rc); if (X) { g.clearRect(0, -X, 760, X); go.clearRect(0, -2 * X, 1520, 2 * X); } d0(); }; }

  // Flotar: el combate en una ventanita de vídeo (imagen en imagen) que se ve encima de otras apps.
  { const b = document.createElement('button'); b.id = 'bFlotarM'; b.title = 'Flotar: el juego en una ventanita encima de otras apps'; document.body.append(b); const mix = document.createElement('canvas'); mix.width = 640; mix.height = 360; const mx = mix.getContext('2d'); let vid = null, bucle = null;
    if (!document.pictureInPictureEnabled) b.style.display = 'none';
    const pinta = () => { // copia lo que se ve del combate: un recorte 16:9 alrededor del suelo, con todas sus capas
      const W = window.innerWidth, ch = W * 9 / 16, cy = Math.max(0, (geo.sueloY || window.innerHeight * 0.7) - ch * 0.72), kx = mix.width / W;
      mx.fillStyle = '#0e0c16'; mx.fillRect(0, 0, mix.width, mix.height);
      for (const c of [fondoM, ...fr.querySelectorAll('canvas'), frenteM, document.getElementById('golpesM')]) { if (!c) continue; const r = c.getBoundingClientRect(); if (!r.width || !c.width) continue; try { mx.drawImage(c, r.left * kx, (r.top - cy) * kx, r.width * kx, r.height * kx); } catch (e) {} }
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
    document.addEventListener('touchmove', (e) => { if (d0 && e.touches.length === 2) { arbolZoom = Math.max(ZOOM_TODO, Math.min(1.6, z0 * dist(e) / d0)); e.preventDefault(); } }, { passive: false });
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
    const LISTA = [...['ui-movil/portada.webp'].map((src) => /* los marcos ya son CSS: no hay más imágenes de interfaz que esperar */ { const im = new Image(); im.src = src; return im; }),
      ...(biomasHD.get(zonaN) || []).map(([, im]) => im), ...E.equipo.map((id) => E.cr[id]).filter((c) => c && LINEAS[c.linea]).map((c) => { const r = hojaHD(formaDe(c)); imagenArte(r); return ARTE[r]; })];
    let hechas = 0, listo = false; const t0 = Date.now(), barra = t.querySelector('.carga i'), txt = t.querySelector('.toque-txt');
    const avanza = () => { hechas++; barra.style.width = Math.round((hechas / LISTA.length) * 100) + '%'; if (hechas >= LISTA.length) setTimeout(() => { listo = true; t.classList.add('listo'); txt.textContent = 'Toca para empezar'; }, Math.max(0, 1200 - (Date.now() - t0))); };
    LISTA.forEach((im) => { if (im.complete && im.naturalWidth) return avanza(); im.addEventListener('load', avanza, { once: true }); im.addEventListener('error', avanza, { once: true }); });
    setTimeout(() => { if (!listo) { listo = true; t.classList.add('listo'); barra.style.width = '100%'; txt.textContent = 'Toca para empezar'; } }, 8000); // con mala conexión no se queda cargando para siempre
    const empezar = () => { if (!window.ESPERA_TOQUE || !listo) return; (window.__acs || []).forEach((c) => c.state === 'suspended' && c.resume()); window.ESPERA_TOQUE = false; t.remove(); (window._colaToque || []).splice(0).forEach((f) => f()); };
    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach((ev) => t.addEventListener(ev, empezar));
  }
  colocar(); barraMenu(); requestAnimationFrame(() => document.documentElement.classList.remove('pre')); // ya está colocado: se enseña

  // Punto rojo en los botones del menú cuando hay algo que hacer dentro (objeto mejor o evolución, estrella pagable, habilidad que subir, misión que cobrar).
  window.avisosMenu = () => { if (!vert || typeof E === 'undefined' || !E.equipo || !E.equipo.length) return; const eq = E.equipo.map((id) => E.cr[id]).filter(Boolean);
    const cuenta = {
      equipo: () => E.inv.filter((it) => eq.some((c) => (it.nivel || 1) <= c.nivel && gana(it, c) > 0)).length + eq.filter((c) => { const q = requisitosEvo(c); return q && q.okNivel && q.okAfin && q.okPiedra; }).length + (window.NOV && NOV.reliSube() ? 1 : 0),
      mejoras: () => (typeof NODOS !== 'undefined' && NODOS.some((n) => abiertoNodo(n) && nivelNodo(n) < n.max && E.oro >= costeNodo(n)) ? 1 : 0),
      hab: () => (E.autoHab ? 0 : eq.some((c) => (HABS[elemDe(c)] || []).some((d) => rangoHab(c, d.k) < RANGO_MAX && (E.runas[elemDe(c) + ':' + d.k] || 0) >= costeRuna(rangoHab(c, d.k)))) ? 1 : 0),
      misiones: () => (E.mis ? [...(E.mis.diarias || []), ...(E.mis.semanales || [])].filter((m) => !m.hecha && (E.cuenta[m.k] || 0) - m.base >= m.meta).length : 0) + (window.NOV ? NOV.porCobrar() : 0),
      mapa: () => ((E.difMax || 0) > 0 && E.dif !== E.difMax && !E.profD[E.difMax] ? 1 : 0), /* dificultad nueva sin estrenar */
      aldea: () => (E.aldea && E.aldea.mia && E.aldea.mia.prop ? 1 : 0) + porCobrarG(), /* alguien responde a tu oferta de cambio, o hay premio del gremio */
    };
    for (const k in cuenta) { const b = document.querySelector(`#pestanas button[data-k="${k}"]`); if (!b) continue; let n = 0; try { n = desbloqueada(k) && !(panelAbierto && pest === k) ? cuenta[k]() : 0; } catch (e) { n = 0; }
      let p = b.querySelector('.punto'); if (!n) { if (p) p.remove(); continue; } if (!p) { p = document.createElement('i'); p.className = 'punto'; b.append(p); } const t = n > 9 ? '9+' : k === 'equipo' || k === 'misiones' ? String(n) : '!'; if (p.textContent !== t) p.textContent = t; } };
  setInterval(() => window.avisosMenu(), 1000);

  // Al volver tras un rato fuera: ventana con lo ganado (el oro sube contando) y Recoger. Espera a que se toque la portada; los tutoriales y la tarjeta de registro esperan a que se cierre.
  window.mostrarVuelta = (q) => { window.vueltaPendiente = true; /* hasta que salga, nada más se pone en medio (un huevo nacía encima de la ventana) */ const ver = () => { if (window.ESPERA_TOQUE || !vert) return setTimeout(ver, 400); window.vueltaPendiente = false; document.querySelectorAll('.vuelta, .vuelta-fondo').forEach((x) => x.remove());
      const h_ = Math.floor(q.seg / 3600), m_ = Math.floor((q.seg % 3600) / 60), tiempo = (h_ ? h_ + ' h ' : '') + m_ + ' min' + (q.seg >= 8 * 3600 ? ' (máximo: 8 h)' : '');
      const fondo = document.createElement('div'); fondo.className = 'vuelta-fondo'; const v = document.createElement('div'); v.className = 'vuelta';
      v.innerHTML = `<b class="vt-tit">¡Has vuelto!</b><small>Tu equipo ha seguido luchando ${tiempo}</small>
        <div class="vt-fila"><span>Oro</span><b class="vt-oro">+0</b></div>
        <div class="vt-fila"><span>Experiencia</span><b>+${fmt(q.exp)}${q.niveles > 0 ? ` <em>(+${q.niveles} nivel${q.niveles > 1 ? 'es' : ''})</em>` : ''}</b></div>
        ${q.cofres ? `<div class="vt-fila"><span>Cofres</span><b>+${q.cofres}</b></div>` : ''}${window.NOV && NOV.vueltas() ? `<div class="vt-fila"><span>Expediciones</span><b>${NOV.vueltas()} de vuelta</b></div>` : ''}<button data-a="recoger">Recoger</button>`;
      document.body.append(fondo, v); if (typeof sfx === 'function' && TURBO === 1) sfx(window.EFE ? 'vuelta' : 'registro');
      const oroEl = v.querySelector('.vt-oro'), t0 = performance.now(); const cuenta = (t) => { const u = Math.min(1, (t - t0) / 1200); oroEl.textContent = '+' + fmt(Math.round(q.oro * (1 - Math.pow(1 - u, 3)))); if (u < 1 && v.isConnected) requestAnimationFrame(cuenta); }; requestAnimationFrame(cuenta);
      const cerrar = () => { v.classList.add('fuera'); fondo.remove(); setTimeout(() => v.remove(), 250); sucio = true; };
      v.querySelector('[data-a=recoger]').onclick = cerrar; fondo.onclick = cerrar; };
    ver(); };

  // Menú recién abierto: su icono sale en grande en el centro con un destello y vuela a su sitio en la barra (el tutorial espera a que llegue).
  { let vistos = null; const abierto = (k) => E.desb[k] === 2 || (!E.desb[k] && typeof desbloqueada === 'function' && desbloqueada(k)); /* también lo recién abierto que aún no tiene su marca */
    const pendientes = () => (vistos && typeof E !== 'undefined' && E.desb ? [...ICONOS_M].filter((k) => !vistos.has(k) && abierto(k)) : []);
    window._vuelaPend = () => !!(vert && pendientes().length);
    setInterval(() => { if (!vert || typeof E === 'undefined' || !E.desb) return; { const v = document.querySelector('.desb-vuela'); if (v) v.style.visibility = panelAbierto ? 'hidden' : ''; } /* si abres un menú mientras vuela, no lo tapa */
      if (!vistos) { vistos = new Set([...ICONOS_M].filter((k) => E.desb[k] || abierto(k))); return; } /* lo que ya estaba abierto al cargar no vuela */
      const k = pendientes()[0]; if (!k || window.ESPERA_TOQUE || window.vueltaPendiente || window.escenaViva || panelAbierto || S.fase === 'nacer' || (window.tuto && window.tuto.activo) || document.querySelector('.vuelta, .desb-vuela, .registro, .fo-fondo')) return; vistos.add(k); /* de uno en uno */ /* nunca encima de un tutorial; lo que no tiene botón (runas) se da por visto */
      const b = document.querySelector(`#pestanas button[data-k="${k}"]`); if (!b) return; window._vuelaHasta = Date.now() + 2300; b.classList.add('espera-vuelo');
      const v = document.createElement('div'); v.className = 'desb-vuela'; v.innerHTML = `<img src="${ICO_SVG[k]}" alt=""><b>¡Nuevo!</b><small>${PEST[k]}</small>`; document.body.append(v);
      if (typeof sfx === 'function' && TURBO === 1) sfx('registro');
      setTimeout(() => { const r = b.getBoundingClientRect(), rv = v.querySelector('img').getBoundingClientRect(); v.classList.add('va'); v.style.transform = `translate(${r.left + r.width / 2 - (rv.left + rv.width / 2)}px, ${r.top + r.height / 2 - (rv.top + rv.height / 2)}px) scale(${(r.width / rv.width).toFixed(3)})`; }, 1300);
      setTimeout(() => { v.remove(); const b2 = document.querySelector(`#pestanas button[data-k="${k}"]`) || b; b.classList.remove('espera-vuelo'); b2.classList.remove('espera-vuelo'); b2.classList.add('llega'); setTimeout(() => b2.classList.remove('llega'), 700); }, 2000); }, 300); }

  // Botón y gesto «Atrás» del móvil: cierra lo que haya abierto (ficha, menú, jardín) en vez de salir del juego; en el combate hace falta repetirlo.
  // Cuatro entradas de más en el historial hacen de guardia y cada «Atrás» gasta una: ficha, menú, jardín y aviso. Se ponen todas al tocar la pantalla, porque el navegador se salta las que se ponen sin un toque de por medio.
  { const sitio = () => (history.state && history.state.kizuna) || 0; let mio = false;
    const armar = () => { if (!vert || !dedoM.matches) return; try { for (let n = sitio() + 1; n <= 4; n++) history.pushState({ kizuna: n }, ''); } catch (e) { /* sin historial, «Atrás» sale como siempre */ } };
    const cierra = () => {
      if (window.ESPERA_TOQUE) return false; if ((window.tuto && window.tuto.activo) || window.escenaViva || document.querySelector('.vuelta, #intro')) return true; /* un tutorial o una escena no se cortan a medias */
      const f = [...document.querySelectorAll('.fo-fondo')].pop(); if (f) { f.click(); return true; }
      const kv = panelAbierto && pest === 'dex' && dexSel && document.querySelector('#contenido .kd-volver'); if (kv) { kv.click(); return true; }
      if (panelAbierto) { abrirPanel(false); return true; }
      if (S.verJardin) { $('bJardinM').click(); return true; }
      return false; };
    window.addEventListener('pointerup', armar, true);
    window.addEventListener('popstate', () => { if (mio) { mio = false; return; } if (window.ESPERA_TOQUE) return; if (cierra()) { if (!sitio()) armar(); return; }
      aviso('Pulsa atrás otra vez para salir', '#ffd36b'); if (sitio()) { mio = true; history.go(-sitio()); } /* al principio del historial: el siguiente «Atrás» sale del juego; si en vez de eso se toca la pantalla, la guardia se vuelve a poner */ }); }

  // Sin pantalla completa forzada al tocar: Android muestra un aviso cada vez. Instalada como app ya se abre a pantalla completa.
  if ('serviceWorker' in navigator && /^http/.test(location.protocol)) { const nueva = !navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then((q) => { if (nueva) setTimeout(() => q.active.postMessage({ guarda: [...new Set(performance.getEntriesByType('resource').map((x) => x.name.split('#')[0]).filter((u) => u.startsWith(location.origin)))] }), 5000); }).catch(() => {}); } /* sw.js: abre sin conexión; en la primera visita se le pasa lo que se bajó antes de que arrancara */
})();

