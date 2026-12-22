// Versión móvil en vertical: escenario a pantalla completa, barra arriba, pestañas abajo y los menús como una hoja que sube.
(function () {
  const $ = (id) => document.getElementById(id);
  const RECORTE_X = 240, RECORTE_AN = 280; // trozo de la escena (760 de ancho) que se ve en vertical: el combate
  const fondoM = document.createElement('canvas'); fondoM.id = 'fondoM'; document.body.prepend(fondoM);
  const barra = document.createElement('div'); barra.id = 'barraM'; barra.innerHTML = '<span id="mZona"></span><span id="mOro"></span><span id="mBotones"></span>'; document.body.append(barra);
  const pes = $('pestanas'), panel = $('panel'), fr = $('franja'), elegir = $('elegir');
  let panX = 190; // en el jardín y la liga se ve la mitad de la escena y se desliza con el dedo
  let geo = { top: 0, h: 96, k: 1, x0: RECORTE_X }, vert = null;

  // Pestañas: tocar una abre el menú en ella; tocar la activa lo cierra.
  pes.addEventListener('click', (e) => {
    if (!document.body.classList.contains('movil')) return; const b = e.target.closest('button'); if (!b || b.classList.contains('bloq')) return;
    if (b.classList.contains('activo') && panelAbierto) { e.stopImmediatePropagation(); e.preventDefault(); abrirPanel(false); }
  }, true);
  pes.addEventListener('click', (e) => { if (document.body.classList.contains('movil') && !panelAbierto) { const b = e.target.closest('button'); if (b && !b.classList.contains('bloq')) abrirPanel(true); } });

  { let x = null, px = 0;
    fr.addEventListener('touchstart', (e) => { if (vert && (S.verJardin || S.modoLiga)) { x = e.touches[0].clientX; px = panX; } }, { passive: true });
    fr.addEventListener('touchmove', (e) => { if (x == null) return; panX = Math.max(0, Math.min(380, px - (e.touches[0].clientX - x) / geo.k)); colocar(); }, { passive: true });
    fr.addEventListener('touchend', () => { x = null; }, { passive: true }); }
  function colocar() {
    const m = window.innerHeight > window.innerWidth; window.MOVIL = m; document.body.classList.toggle('movil', m);
    const raiz = $('raiz');
    if (m !== vert) {
      vert = m;
      if (m) { document.body.append(pes); document.body.append(elegir); }
      else { const v = panel.querySelector('.ventana:not(.arcon)'); if (v) v.append(pes); fr.append(elegir); fr.style.transform = ''; }
    }
    if (!m) { // horizontal: la franja de siempre, escalada para que quepa
      const w = raiz.offsetWidth || 760, hh = raiz.offsetHeight || 140, k = Math.min(2.5, window.innerWidth / w, (window.innerHeight - 10) / hh);
      Object.assign(raiz.style, { left: '50%', right: 'auto', width: 'max-content', transformOrigin: 'bottom center', transform: 'translateX(-50%) scale(' + k + ')' });
      return;
    }
    const W = window.innerWidth, H = window.innerHeight, ancha = S.verJardin || S.modoLiga, an = ancha ? 380 : RECORTE_AN; if (!ancha) panX = 190; const x0 = ancha ? panX : RECORTE_X;
    // De arriba abajo (en unidades de una pantalla de 720 de ancho): notificaciones 140, menú, juego 380, barra de menús 140. El suelo queda a 280 del borde de abajo.
    const u = W / 720, k = W / an, h = 96 * k, barH = Math.round(140 * u), navH = Math.round(140 * u), juegoH = Math.round(380 * u);
    document.body.style.setProperty('--barH', barH + 'px'); document.body.style.setProperty('--navH', navH + 'px');
    const sueloY = H - Math.round(280 * u), top = Math.round(sueloY - 81 * k);
    geo = { top, h, k, x0 }; { const f = $('filaBotin'); if (f) ['top', 'bottom', 'left', 'right', 'transform'].forEach((p) => f.style.removeProperty(p)); } $('log').style.setProperty('width', 'auto', 'important');
    fr.style.transform = `translate(${-x0 * k}px, ${top}px) scale(${k})`;
    const panTop = barH, panBot = navH + juegoH; document.body.style.setProperty('--panTop', panTop + 'px'); document.body.style.setProperty('--panBot', panBot + 'px');
    const kp = Math.max(0.8, Math.min(1.6, W / 400)); document.body.style.setProperty('--kp', kp);
    const v = panel.querySelector('.ventana:not(.arcon)'); if (v) v.style.minHeight = Math.floor((H - panBot - panTop) / kp) + 'px';
    barra.classList.toggle('con-cofre', !!document.querySelector('#filaBotin .botin'));
  }

  // Fondo de pantalla completa: el cielo y las montañas de la zona en grande detrás de la franja, y el suelo continuado debajo.
  let colSuelo = '#2a2a20', colJardin = null, tCol = 0; const coloresArriba = new Map();
  const colorArriba = (im, abajo) => { let c = coloresArriba.get(abajo ? im.src : im); if (!c) { const cv = document.createElement('canvas'); cv.width = 1; cv.height = 1; const x = cv.getContext('2d'); x.drawImage(im, 0, abajo ? im.naturalHeight - 4 : 0, im.naturalWidth, 2, 0, 0, 1, 1); let d = [40, 60, 110]; try { d = x.getImageData(0, 0, 1, 1).data; } catch (e) {} c = [d[0], d[1], d[2]]; coloresArriba.set(abajo ? im.src : im, c); } return `rgb(${c})`; };
  const mezclar = (rgb, f) => rgb.replace(/\d+/g, (n) => Math.round(n * f));
  function pintarFondoM() {
    requestAnimationFrame(pintarFondoM);
    if (!vert) return;
    const W = window.innerWidth, H = window.innerHeight;
    if (fondoM.width !== W || fondoM.height !== H) { fondoM.width = W; fondoM.height = H; }
    const g = fondoM.getContext('2d'); g.imageSmoothingEnabled = false;
    const esc = $('escena');
    if (performance.now() - tCol > 500 && esc) { tCol = performance.now(); if (S.verJardin) try { const d = esc.getContext('2d').getImageData(0, 94, 760, 1).data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 16) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } colSuelo = `rgb(${r / n | 0},${gg / n | 0},${b / n | 0})`; } catch (e) {} }
    const cieloH = geo.top + geo.h * 0.5;
    g.fillStyle = '#0e0a16'; g.fillRect(0, 0, W, cieloH);
    if (S.verJardin) { if (!colJardin && esc) { colJardin = 'rgb(110,80,120)'; try { const d = esc.getContext('2d').getImageData(380, 2, 1, 1).data; if (d[3]) colJardin = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (e) {} } const gj = g.createLinearGradient(0, 0, 0, geo.top + geo.h * 0.3); gj.addColorStop(0, '#0e0a16'); gj.addColorStop(1, colJardin); g.fillStyle = gj; g.fillRect(0, 0, W, geo.top + geo.h * 0.3); } else colJardin = null;
    let l = null; try { l = typeof fondo !== 'undefined' && fondo && !S.verJardin ? listas(fondo) : null; } catch (e) {}
    if (l) { // capas lejanas un poco más grandes que la franja, apoyadas en ella: dan profundidad sin pixelarse demasiado
      const s = geo.k * 2.3, hh = 96 * s, yb = cieloH - hh, cam = (typeof S !== 'undefined' && S.cam) || 0, t = typeof T !== 'undefined' ? T : 0;
      for (const c of l) {
        if (!['cielo', 'lejos', 'medio'].includes(c.n) || !c.im.naturalWidth) continue;
        const w = 480 * s; let off = ((cam * c.vel * 0.6 + (c.n === 'cielo' ? t * 1.5 : 0)) * s) % w; if (off < 0) off += w;
        for (let x = -off; x < W; x += w) g.drawImage(c.im, x, yb, w, hh);
        if (c.n === 'cielo') { const col = colorArriba(c.im); if (yb > 0) { const gf = g.createLinearGradient(0, 0, 0, yb); gf.addColorStop(0, mezclar(col, 0.55)); gf.addColorStop(1, col); g.fillStyle = gf; g.fillRect(0, 0, W, yb + 1); } }
      }
      g.fillStyle = 'rgba(8,6,20,.3)'; g.fillRect(0, 0, W, cieloH);
      const su = l.find((c) => c.n === 'suelo'); if (su && su.im.naturalWidth) colSuelo = mezclar(colorArriba(su.im, true), 0.74);
    }
    const y0 = geo.top + geo.h - 2, gr = g.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, colSuelo); gr.addColorStop(1, '#0a080e');
    g.fillStyle = gr; g.fillRect(0, y0, W, H - y0);
  }
  requestAnimationFrame(pintarFondoM);

  // Barra de arriba: zona y oro; aquí van también los botones (Flotar).
  function pintarBarra() {
    const z = $('hZona'), o = $('hOro'); $('mZona').textContent = (z && z.textContent) || ''; $('mOro').textContent = ((o && o.textContent) || '').trim() ? o.textContent + ' oro' : '';
    const fl = $('bFlotar'); if (fl && vert && fl.parentNode !== $('mBotones')) $('mBotones').append(fl); if (fl && !vert && fl.parentNode === $('mBotones')) $('botones').prepend(fl);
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

  // Las pestañas existen aunque el menú esté cerrado; se rehacen al subir de nivel.
  let nivVisto = -1;
  setInterval(() => { colocar(); pintarBarra(); if (vert && !panelAbierto && typeof nivelMax === 'function' && nivelMax() !== nivVisto) { nivVisto = nivelMax(); try { pintarPanel(); } catch (e) {} } }, 250);
  window.addEventListener('resize', colocar);
  colocar();

  // Pantalla completa y vertical al primer toque (en Android).
  const completa = () => { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen && !matchMedia('(display-mode: fullscreen)').matches) d.requestFullscreen({ navigationUI: 'hide' }).then(() => { try { screen.orientation.lock('portrait').catch(() => {}); } catch (e) {} }).catch(() => {}); };
  document.addEventListener('touchend', completa, { passive: true });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
