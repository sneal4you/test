// Cosas del propio móvil (25-12-2026): la pantalla no se apaga mientras se juega, vibra en los momentos grandes y botón «Instalar» en la portada.
// Para quitarlo: sacar aparato.js de JS_M y de la lista de scripts de herramientas/web.js.
(() => {
  let tocado = Date.now(); ['pointerdown', 'touchstart'].forEach((t) => window.addEventListener(t, () => { tocado = Date.now(); if (!llave) setTimeout(revisa, 0); }, { capture: true, passive: true }));
  // ---------- pantalla encendida ----------
  /* Con la pantalla apagada el juego se para, así que dejarlo puesto se cortaba al minuto. Se mantiene encendida mientras esté a la vista; a la media hora sin tocar nada se suelta, para no gastar la batería de un móvil olvidado. */
  const MEDIA = 30 * 60000; let llave = null, pidiendo = false;
  async function revisa() {
    if (!navigator.wakeLock || pidiendo) return; const quiero = !document.hidden && !window.ESPERA_TOQUE && Date.now() - tocado < MEDIA;
    if (!quiero) { const l = llave; llave = null; if (l) l.release().catch(() => {}); return; } if (llave) return;
    pidiendo = true; try { const l = await navigator.wakeLock.request('screen'); llave = l; l.addEventListener('release', () => { if (llave === l) llave = null; }); } catch (e) {} /* con el ahorro de batería el móvil dice que no */ pidiendo = false;
  }
  setInterval(revisa, 10000); document.addEventListener('visibilitychange', revisa);
  // ---------- ritmo del dibujo ----------
  /* Los bucles que dibujan (combate, fondo, golpes, escenas) pasan por un solo reloj:
     - en pantallas de 120 o 144 Hz se dibuja uno de cada dos: no se nota y gasta la mitad;
     - en un móvil que nadie toca en dos minutos, 30 por segundo hasta el próximo toque;
     - si el móvil va justo (menos de 37 por segundo durante 12 s) se baja la resolución de los lienzos; si no mejora con eso (el ahorro de batería del iPhone los limita a 30), se deja como estaba, y si luego va bien un minuto se prueba una vez a volver a la entera.
     Para quitarlo: borrar este bloque. */
  { const rafV = window.requestAnimationFrame.bind(window), dedo = matchMedia('(pointer: coarse)'); let cola = new Map(), curso = null, nId = 1, pide = 0, ultT = 0;
    const quieto = () => dedo.matches && Date.now() - tocado > 120000 && !window.escenaViva && !S.eclosion;
    let real = null, tope = 9, desde = 0, n = 0, lentas = 0, bien = 0, sube = 0, probado = false, empieza = 0, intento = null, fin = false; try { const g = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio').get; real = () => g.call(window) || 1; real(); Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => Math.min(real(), tope) }); } catch (e) { fin = true; }
    const mide = (t) => { if (fin) return; if (t - ultT > 500 || document.hidden || panelAbierto || TURBO !== 1 || window.ESPERA_TOQUE || window.escenaViva || quieto()) { desde = 0; return; } if (!empieza) empieza = t; if (t - empieza < 20000) return; /* al entrar está bajando el arte */ if (!desde) { desde = t; n = 0; return; } n++; if (t - desde < 4000) return; const ms = (t - desde) / n; desde = 0; if (sube) { if (ms >= 27) tope = sube; sube = 0; return; }
      if (intento) { if (ms < intento.ms * 0.85) intento = null; else if (++intento.veces >= 2) { tope = intento.antes; fin = true; } return; }
      if (ms < 27) { lentas = 0; if (tope < 9 && !probado && ++bien >= 15) { probado = true; sube = tope; tope = 9; } return; } bien = 0; if (++lentas < 3) return; lentas = 0; const r = Math.min(3, real(), tope); if (r <= 1.5) { fin = true; return; } intento = { ms, antes: tope, veces: 0 }; tope = r > 2 ? 2 : 1.5; };
    const tic = (t) => { pide = 0; if (t - ultT < (quieto() ? 28 : 10)) { pide = rafV(tic); return; } mide(t); ultT = t; curso = cola; cola = new Map(); curso.forEach((f) => { try { f(t); } catch (e) { setTimeout(() => { throw e; }); } }); curso = null; };
    window.requestAnimationFrame = (f) => { const id = nId++; cola.set(id, f); if (!pide) pide = rafV(tic); return id; }; window.cancelAnimationFrame = (id) => { cola.delete(id); if (curso) curso.delete(id); };
    window.ritmoM = () => ({ tope, fin, intento, lentas, quieto: quieto() }); /* para las pruebas */
  }
  // ---------- letra ----------
  /* Los textos de los lienzos no esperan a la letra (letra.css): se pide entera al empezar, o los primeros números y nombres saldrían con la del sistema. */
  try { for (const f of ['16px', 'italic 16px']) document.fonts.load(f + ' "Segoe UI"', 'Aa1♥').then(() => { sucio = true; }, () => {}); } catch (e) {}
  // ---------- dos ventanas ----------
  /* Si el juego se abre en otra pestaña, esta ya no guarda (juego.js, esMia). Al volver a ella se recarga con lo último guardado; si se ven las dos a la vez, se para y lo dice. */
  const vieja = () => { if (esMia() || document.hidden || document.querySelector('.otra-v')) return; cuadro = () => {}; E.mudo = true; (window.__acs || []).forEach((c) => { try { c.suspend(); } catch (e) {} });
    document.body.append(h('div', { class: 'fo-fondo otra-v', style: 'z-index:9998' }), h('div', { class: 'ficha-obj pa-hoja otra-v', style: 'z-index:9999' }, h('div', { class: 'fo-cab' }, h('img', { class: 'pa-ico', src: 'icono-192.png', alt: '', style: 'border-radius:12px' }), h('div', null, h('b', null, 'Abierto en otra ventana'), h('small', null, 'Aquí se ha parado para no pisar tu partida'))), h('div', { class: 'fo-bot' }, h('button', { class: 'principal', 'data-a': 'aqui', onclick: () => location.reload() }, 'Jugar aquí')))); };
  const alVolver = () => { if (!document.hidden && !esMia()) location.reload(); }; window.addEventListener('storage', (e) => { if (e.key === DUENA) vieja(); }); document.addEventListener('visibilitychange', alVolver); window.addEventListener('pageshow', (e) => { if (e.persisted) alVolver(); });
  // ---------- vibración ----------
  /* La llama la sacudida de las escenas (escenas.js): cofres raros, evolución y jefes de acto. Solo si se está jugando (un toque en el último minuto): un móvil en la mesa no debe zumbar solo. Sin sonido, tampoco vibra. */
  window.vibra = (p) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive) /* el navegador no deja vibrar antes del primer toque */ && TURBO === 1 && !E.mudo && !window.ESPERA_TOQUE && !document.hidden && Date.now() - tocado < 60000) navigator.vibrate(p); } catch (e) {} };
  // ---------- instalar ----------
  /* Instalado se abre a pantalla completa, tiene su icono y el navegador no borra la partida. Chrome avisa cuando se puede; así tampoco saca su barra encima del juego. */
  let ofrece = null; const pinta = () => { const fila = document.querySelector('#toque .pa-fila'), ya = document.querySelector('.pa-instalar'); if (!ofrece || !fila) { if (ya) ya.remove(); return; } if (ya) return;
    const b = document.createElement('button'); b.className = 'pa-boton pa-instalar'; b.textContent = 'Instalar'; for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) b.addEventListener(ev, (e) => { e.stopPropagation(); if (ev === 'click' && ofrece) { const o = ofrece; if (!o.queda) { ofrece = null; pinta(); } o.prompt(); } }, { passive: true }); fila.append(b); };
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ofrece = e; pinta(); }); window.addEventListener('appinstalled', () => { ofrece = null; pinta(); });
  /* iPhone y iPad: Safari no avisa de que se puede instalar, y puede borrar lo que guarda una página si pasa una semana sin que se entre. En la pantalla de inicio no, pero ese icono guarda su partida aparte: quien ya tenga una se la lleva con la copia. `navigator.standalone` solo existe allí. */
  if ('standalone' in navigator) {
    document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false }); /* Safari no hace caso de user-scalable=no: con dos dedos se agrandaba la página entera */
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    if (!navigator.standalone) { ofrece = { queda: true, prompt: () => { const quita = () => { f.remove(); c.remove(); }, hay = typeof E !== 'undefined' && E.equipo && E.equipo.length > 0, li = (t, cl) => h('p', { class: 'fo-linea' + (cl ? ' ' + cl : '') }, t), f = h('div', { class: 'fo-fondo', onclick: quita }),
      c = h('div', { class: 'ficha-obj pa-hoja' }, h('div', { class: 'fo-cab' }, h('img', { class: 'pa-ico', src: 'icono-192.png', alt: '', style: 'border-radius:12px' }), h('div', null, h('b', null, 'Ponlo en tu pantalla'), h('small', null, 'Se juega a pantalla completa'))), hay ? li('1. Guarda una copia de tu partida: el icono nuevo empieza sin ella.') : null, li(`${hay ? 2 : 1}. En Safari, toca Compartir y «Añadir a pantalla de inicio».`), li(hay ? '3. Ábrelo desde allí y carga la copia.' : '2. Ábrelo siempre desde allí.'), li('En Safari la partida se puede borrar si pasas una semana sin entrar.', 'falta'), h('div', { class: 'fo-bot' }, h('button', { class: 'principal', 'data-a': 'cerrar', onclick: quita }, 'Entendido'))); document.body.append(f, c); } }; pinta(); }
  }
})();
