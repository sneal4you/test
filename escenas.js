// Escenas a pantalla completa: apertura de cofres y evolución.
// Un solo motor para las dos: un lienzo que solo existe mientras hay escena; al acabar se va con su bucle, sus escuchas y sus dibujos.
(function () {
  const calma = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); // quien pide menos movimiento: sin temblores y con destellos suaves
  const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a), i2 = (a, b) => (Math.random() < 0.5 ? a : b), u01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), mez = (a, b, u) => a + (b - a) * u, tramo = (t, a, b) => u01((t - a) / (b - a));
  // Curvas: sale (frena al llegar), entra (arranca despacio), suave (las dos), pasa (se pasa un poco y vuelve), muelle (se aplasta al caer y vuelve).
  const sale = (u) => 1 - Math.pow(1 - u, 3), entra = (u) => u * u * u, suave = (u) => u * u * (3 - 2 * u);
  const pasa = (u, k) => { const c = k || 1.7, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; }, muelle = (t) => (t < 0 ? 0 : Math.exp(-7.5 * t) * Math.cos(t * 23));
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, con = (h, a) => `rgba(${rgb(h).join()},${a})`;
  const hacia = (h, q, k) => { const b = rgb(q); return '#' + rgb(h).map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); }, clara = (h, k) => hacia(h, '#ffffff', k), osc = (h, k) => hacia(h, '#0b0518', k);
  const LETRA = '"Segoe UI", sans-serif';

  // ---------- motor ----------
  let cv = null, g = null, W = 0, H = 0, R = 1, esc = null, raf = 0, antesE = 0, lentos = 0, sx = 0, sy = 0;
  const base = () => g.setTransform(R, 0, 0, R, sx * R, sy * R), fino = (si) => { g.imageSmoothingQuality = si ? 'high' : 'medium'; } /* el suavizado caro, solo para los dibujos con detalle: las luces ya son borrosas */, DEDO = ['pointerdown', 'pointerup', 'pointercancel'];
  function dedo(e) { if (!esc) return; if (esc.tapa) e.stopPropagation(); esc.abajo = e.type === 'pointerdown'; if (!esc.abajo) esc.tSuelta = esc.real; else if (esc.toque) esc.toque(e); }
  function abre(q) {
    if (esc) { if (esc.tapa && !q.tapa) return; cierra(true); } // la que hubiera acaba al momento (un cofre no corta una evolución)
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'escenaM'; g = cv.getContext('2d'); document.body.append(cv); R = Math.min(2.5, window.devicePixelRatio || 1);
      for (const ev of ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend']) cv.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
      for (const ev of DEDO) window.addEventListener(ev, dedo, true);
    }
    cv.classList.toggle('tapa', !!q.tapa); cv.style.opacity = '';
    esc = Object.assign({ t: 0, real: 0, vel: 1, P: [], O: [], temblor: 0 }, q); antesE = 0; window.escenaViva = true; cancelAnimationFrame(raf); bucleEscena(performance.now()); // el primer fotograma, ya: entre el toque y la escena no se ve nada raro debajo
  }
  function cierra(sigue) {
    const q = esc; esc = null; window.escenaViva = false; sx = sy = 0;
    if (!sigue) { cancelAnimationFrame(raf); raf = 0; for (const ev of DEDO) window.removeEventListener(ev, dedo, true); if (cv) { cv.remove(); cv.width = cv.height = 0; } cv = g = null; SP.clear(); }
    if (q && q.fin) q.fin();
  }
  function bucleEscena(ts) {
    raf = 0; if (!esc) return; const dt = antesE ? Math.min(0.1, Math.max(0, (ts - antesE) / 1000)) : 0; antesE = ts;
    if (dt > 0.03) { if (++lentos > 12 && R > 1.3) { R = Math.max(1.25, R * 0.75); lentos = 0; } } else if (lentos) lentos--; // si el móvil no llega, menos resolución: antes fluido que fino
    W = window.innerWidth; H = window.innerHeight; { const w = Math.round(W * R), h = Math.round(H * R); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
    try {
      esc.real += dt; esc.d = dt * esc.vel; if (esc.paso(esc.d, dt)) return cierra();
      if (esc.temblor > 0.3) { sx = az(-0.6, 0.6) * esc.temblor; sy = az(-0.5, 0.5) * esc.temblor; esc.temblor *= Math.pow(0.004, dt); } else sx = sy = 0;
      g.imageSmoothingEnabled = true; fino(false); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); base();
      esc.pinta(esc.t);
    } catch (e) { console.error('escena: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); return cierra(); } // un fallo aquí nunca deja la pantalla tapada
    if (esc && !raf) raf = requestAnimationFrame(bucleEscena);
  }
  const tiembla = (n) => { if (!calma && esc) esc.temblor = Math.min(18, Math.max(esc.temblor, n)); };
  function pon(im, x, y, w, h, a, giro) { // una imagen centrada en (x, y)
    if (!im || !(a > 0.004)) return; g.globalAlpha = a > 1 ? 1 : a;
    if (giro) { const c = Math.cos(giro) * R, s = Math.sin(giro) * R; g.setTransform(c, s, -s, c, (x + sx) * R, (y + sy) * R); g.drawImage(im, -w / 2, -h / 2, w, h); base(); } else g.drawImage(im, x - w / 2, y - h / 2, w, h);
  }
  const suma = (si) => { g.globalCompositeOperation = si ? 'lighter' : 'source-over'; }, tapaTodo = (c, a) => { if (a <= 0.004) return; g.globalAlpha = Math.min(1, a); g.fillStyle = c; g.fillRect(-30, -30, W + 60, H + 60); };
  // Cada cosa que pasa una sola vez en una escena, a su hora.
  const agenda = () => { const S1 = new Set(); const ev = (k, t, f) => { if (esc.t >= t && !S1.has(k)) { S1.add(k); f(); } }; ev.ya = (k) => S1.has(k); ev.salta = (...K) => K.forEach((k) => S1.add(k)); return ev; };

  // Partículas: {x, y, vx, vy, gr: gravedad, fr: freno, bal: balanceo, giro, vg, sigue: apunta hacia donde va, tam, tam1, dur, im, luz: se suma a lo de debajo, a}. Un «t» negativo es una espera.
  function suelta(p) { const L = esc.P; if (L.length >= 320) L.splice(0, 12); p.t = p.t || 0; p.giro = p.giro || 0; p.fase = Math.random() * TAU; L.push(p); }
  function mueveP(dt) { const L = esc.P; let k = 0; for (const p of L) { p.t += dt; if (p.t >= p.dur) continue; if (p.t > 0) { const f = p.fr ? Math.exp(-p.fr * dt) : 1; p.vy = (p.vy + (p.gr || 0) * dt) * f; p.vx *= f; p.x += (p.vx + (p.bal ? Math.sin(p.t * 4 + p.fase) * p.bal : 0)) * dt; p.y += p.vy * dt; if (p.vg) p.giro += p.vg * dt; else if (p.sigue != null) p.giro = Math.atan2(p.vy, p.vx) + p.sigue; } L[k++] = p; } L.length = k; }
  function pintaP(luzosas) { suma(luzosas); for (const p of esc.P) { if (!!p.luz !== luzosas || p.t < 0) continue; const u = p.t / p.dur, s = p.tam1 == null ? p.tam : mez(p.tam, p.tam1, u); pon(p.im, p.x, p.y, s * (p.ancho || 1), s, (p.a == null ? 1 : p.a) * (u < 0.1 ? u * 10 : u > 0.55 ? (1 - u) / 0.45 : 1), p.giro); } suma(false); }
  function estalla(x, y, n, v, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, k = az(0.25, 1) * v, q = o(i); suelta(Object.assign({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - (q.sube || 0), dur: az(0.4, 0.8), tam: az(6, 14), tam1: 0 }, q)); } }
  // Ondas expansivas (con «dentro», al revés: se cierran sobre el centro).
  const ondea = (x, y, col, r, dur, o) => esc.O.push(Object.assign({ x, y, col, r, dur, t: 0, achata: 1, a: 1 }, o));
  function pintaO() {
    const L = esc.O; let k = 0; suma(true);
    for (const o of L) { o.t += esc.d; if (o.t >= o.dur) continue; L[k++] = o; if (o.t <= 0) continue; const u = o.t / o.dur, r = o.r * (o.dentro ? 1 - entra(u) : sale(u)), q = o.dentro ? Math.sin(u * Math.PI) : 1 - u, w = (o.gr || 9) * (0.15 + 0.85 * q);
      g.setTransform(R, 0, 0, R * o.achata, (o.x + sx) * R, (o.y + sy) * R); g.beginPath(); g.arc(0, 0, Math.max(0.5, r), 0, TAU); for (const [m, c, al] of [[3.4, o.col, 0.13], [1.7, o.col, 0.3], [0.5, '#ffffff', 0.8]]) { g.globalAlpha = al * o.a * Math.min(1, q * 1.6); g.strokeStyle = c; g.lineWidth = Math.max(0.7, w * m); g.stroke(); } }
    L.length = k; base(); suma(false);
  }

  // ---------- dibujos de luz: se hacen una vez y se sueltan al acabar la escena ----------
  const SP = new Map();
  function hecho(k, w, h, pinta) { let c = SP.get(k); if (!c) { c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); pinta(c.getContext('2d'), w, h); SP.set(k, c); } return c; }
  function radial(x, r, P) { const q = x.createRadialGradient(r, r, 0, r, r, r); for (const [p, c] of P) q.addColorStop(p, c); x.fillStyle = q; x.fillRect(0, 0, r * 2, r * 2); }
  const luz = (c) => hecho('luz' + c, 64, 64, (x) => radial(x, 32, [[0, '#ffffff'], [0.18, con(clara(c, 0.4), 0.95)], [0.45, con(c, 0.35)], [1, con(c, 0)]]));
  const halo = (c) => hecho('halo' + c, 256, 256, (x) => radial(x, 128, [[0, con(c, 0.9)], [0.22, con(c, 0.55)], [0.5, con(c, 0.19)], [0.75, con(c, 0.05)], [1, con(c, 0)]]));
  const vineta = () => hecho('vineta', 128, 128, (x) => radial(x, 64, [[0, 'rgba(5,2,14,0)'], [0.5, 'rgba(5,2,14,0)'], [1, 'rgba(5,2,14,.9)']]));
  // Rayos que salen del centro, con el borde blando y deshechos hacia fuera.
  const rayos = (c, n, hueco) => hecho('rayos' + c + n + (hueco ? 'h' : ''), 512, 512, (x) => { x.translate(256, 256); x.fillStyle = '#ffffff'; x.globalAlpha = 0.27; for (let i = 0; i < n; i++) { const a = ((i + Math.sin(i * 12.9898) * 0.28) / n) * TAU, w = (0.16 + 0.26 * Math.abs(Math.sin(i * 78.233))) * (TAU / n); for (let k = 1; k <= 5; k++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, a - (w * k) / 5, a + (w * k) / 5); x.fill(); } } x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-in'; radial(x, 256, hueco ? [[0, con(c, 0)], [0.1, con(c, 0.05)], [0.3, con(clara(c, 0.3), 0.85)], [0.6, con(c, 0.4)], [1, con(c, 0)]] : [[0, '#ffffff'], [0.14, con(clara(c, 0.5), 0.95)], [0.5, con(c, 0.45)], [1, con(c, 0)]]); });
  // Columna de luz: fuerte abajo y en el centro.
  const columna = (c) => hecho('columna' + c, 128, 256, (x) => { let q = x.createLinearGradient(0, 0, 128, 0); for (const [p, k] of [[0, con(c, 0)], [0.25, con(c, 0.25)], [0.5, con(clara(c, 0.55), 0.9)], [0.75, con(c, 0.25)], [1, con(c, 0)]]) q.addColorStop(p, k); x.fillStyle = q; x.fillRect(0, 0, 128, 256); x.globalCompositeOperation = 'destination-in'; q = x.createLinearGradient(0, 256, 0, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.035, 'rgba(0,0,0,.45)'); q.addColorStop(0.09, '#000'); q.addColorStop(0.35, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 256); });
  // Trazo de luz: cometas, chispas largas y líneas de velocidad (la punta, a la derecha).
  const trazo = (c) => hecho('trazo' + c, 128, 16, (x) => { let q = x.createLinearGradient(0, 0, 128, 0); q.addColorStop(0, con(c, 0)); q.addColorStop(0.7, con(c, 0.8)); q.addColorStop(0.96, '#ffffff'); q.addColorStop(1, con(c, 0)); x.fillStyle = q; x.fillRect(0, 0, 128, 16); x.globalCompositeOperation = 'destination-in'; q = x.createLinearGradient(0, 0, 0, 16); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.5, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 16); });
  const estrella = (c) => { const d = halo(c); return hecho('estrella' + c, 96, 96, (x) => { x.globalAlpha = 0.7; x.drawImage(d, 12, 12, 72, 72); x.globalAlpha = 1; x.translate(48, 48); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, -46); x.quadraticCurveTo(4, -4, 46, 0); x.quadraticCurveTo(4, 4, 0, 46); x.quadraticCurveTo(-4, 4, -46, 0); x.quadraticCurveTo(-4, -4, 0, -46); x.fill(); }); };
  const caja = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  // Un texto con su borde, ya dibujado a la densidad de la pantalla. «col» puede ser [arriba, abajo]; si no cabe en «max», se encoge.
  function letra(txt, tam, col, o) {
    o = o || {}; const k = ['letra', txt, tam, col, o.peso, o.borde, o.max, R].join('|'); let c = SP.get(k); if (c) return c;
    c = document.createElement('canvas'); let x = c.getContext('2d'); const fuente = (t) => `${o.peso || 900} ${t}px ${LETRA}`; x.font = fuente(tam); let an = x.measureText(txt).width; if (o.max && an > o.max) { tam *= o.max / an; an = o.max; }
    const gr = o.borde == null ? Math.max(3, tam * 0.2) : o.borde, m = gr / 2 + 3, w = an + m * 2 + 2, h = tam * 1.4 + m * 2; c.width = Math.ceil(w * R); c.height = Math.ceil(h * R); c._w = w; c._h = h;
    x = c.getContext('2d'); x.scale(R, R); x.font = fuente(tam); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (gr) { x.lineWidth = gr; x.strokeStyle = o.colB || '#150b26'; if (o.sombra) x.strokeText(txt, w / 2, h / 2 + o.sombra); x.strokeText(txt, w / 2, h / 2); }
    if (Array.isArray(col)) { const q = x.createLinearGradient(0, h / 2 - tam * 0.45, 0, h / 2 + tam * 0.4); q.addColorStop(0, col[0]); q.addColorStop(1, col[1]); x.fillStyle = q; } else x.fillStyle = col;
    x.fillText(txt, w / 2, h / 2); SP.set(k, c); return c;
  }
  const ponLetra = (c, x, y, a, k) => pon(c, x, y, c._w * (k || 1), c._h * (k || 1), a);
  const anchoDe = (txt, tam, peso) => { const x = hecho('mide', 1, 1, () => {}).getContext('2d'); x.font = `${peso} ${tam}px ${LETRA}`; return x.measureText(txt).width; };
  function enLineas(T, tam, peso, max) { const L = []; for (const p of T) { const u = L.length ? L[L.length - 1] + ' · ' + p : p; if (L.length && anchoDe(u, tam, peso) <= max) L[L.length - 1] = u; else L.push(p); } return L; } // junta los trozos en renglones que quepan

  // ---------- sonido: el mismo contexto que sfx() ----------
  function suena(f) { if (E.mudo) return null; try { acSfx = acSfx || new (window.AudioContext || window.webkitAudioContext)(); if (acSfx.state === 'suspended') acSfx.resume(); return f(acSfx, acSfx.currentTime + 0.005) || null; } catch (e) { return null; } }
  const salida = (ac) => { if (!ac._sal) { ac._sal = ac.createGain(); ac._sal.gain.value = 0.5; ac._sal.connect(ac.destination); } return ac._sal; }; // volumen de las escenas, al nivel de los demás efectos
  function nota(ac, f, t0, d, tipo, v, f2) { const o = ac.createOscillator(), q = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d); q.gain.setValueAtTime(0.0001, t0); q.gain.linearRampToValueAtTime(v, t0 + 0.012); q.gain.exponentialRampToValueAtTime(0.0004, t0 + d); o.connect(q); q.connect(salida(ac)); o.start(t0); o.stop(t0 + d + 0.03); }
  function soplo(ac, t0, d, f1, f2, v, q) { // ruido filtrado: del aire de un vuelo al estallido
    if (!ac._soplo) { const b = ac._soplo = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), gn = ac.createGain(); s.buffer = ac._soplo; s.loop = true; fl.type = 'bandpass'; fl.Q.value = q || 0.8; fl.frequency.setValueAtTime(f1, t0); fl.frequency.exponentialRampToValueAtTime(f2, t0 + d); gn.gain.setValueAtTime(0.0001, t0); gn.gain.linearRampToValueAtTime(v, t0 + Math.min(0.03, d * 0.2)); gn.gain.exponentialRampToValueAtTime(0.0004, t0 + d); s.connect(fl); fl.connect(gn); gn.connect(salida(ac)); s.start(t0); s.stop(t0 + d + 0.03); }
  const ESCALA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349];

  // ---------- cofres ----------
  // Sobre el dibujo de 256 px de cada cofre (por grado): el borde de la boca (izquierda, esquina, derecha) y lo que se queda en la base al saltar la tapa (gema, cerradura, alas).
  const BOCA = [
    [[16, 97, 174, 122, 240, 86]],
    [[16, 94, 176, 117, 240, 93], [107, 55, 118, 70, 128, 92, 130, 112, 112, 140, 96, 162, 80, 140, 56, 106, 64, 94, 82, 80]],
    [[16, 101, 176, 124, 240, 97], [106, 78, 118, 98, 132, 121, 112, 142, 95, 161, 80, 142, 66, 116, 88, 98]],
    [[16, 94, 176, 119, 240, 86], [95, 96, 114, 107, 115, 150, 92, 161, 75, 148, 75, 107]],
    [[16, 106, 178, 126, 240, 103], [106, 76, 116, 92, 133, 86, 141, 104, 143, 122, 128, 150, 95, 174, 72, 150, 56, 118, 60, 90, 80, 98], [207, 84, 218, 108, 214, 150, 204, 140, 197, 112]],
    [[16, 106, 178, 126, 240, 103], [106, 76, 116, 92, 133, 86, 141, 104, 143, 122, 128, 150, 95, 174, 72, 150, 56, 118, 60, 90, 80, 98], [207, 84, 218, 108, 214, 150, 204, 140, 197, 112]],
    [[16, 104, 175, 126, 240, 103], [104, 80, 116, 100, 128, 122, 93, 170, 62, 118, 84, 98], [205, 96, 214, 114, 205, 130, 195, 116]],
    [[16, 101, 178, 117, 240, 91], [96, 78, 118, 84, 134, 102, 138, 121, 130, 142, 112, 158, 96, 163, 76, 158, 60, 142, 54, 121, 60, 102, 76, 84]],
    [[18, 110, 173, 127, 236, 108], [106, 74, 122, 92, 134, 96, 148, 114, 132, 150, 100, 174, 78, 150, 68, 122, 84, 98], [168, 126, 174, 104, 194, 78, 226, 60, 226, 86, 219, 112, 206, 134, 180, 140]],
    [[20, 124, 168, 142, 228, 114], [90, 92, 104, 110, 114, 134, 92, 184, 64, 134, 78, 112], [20, 128, 23, 76, 51, 40, 54, 70, 60, 106, 64, 132], [126, 146, 134, 108, 160, 84, 206, 40, 214, 62, 213, 90, 201, 120, 170, 144]],
  ];
  const rutaCofre = (r) => `iconos-movil/cofres/${r === 5 ? 'cofre-mitico' : ICONO_GRADO[r]}.png`, rutaPieza = (o) => `iconos-movil/piezas/${o.tipo}/${o.r}.png`;
  // El cofre partido en base y tapa.
  function partido(r) {
    const im = imagenArte(rutaCofre(r)); if (!im) return null; const [M, ...fijos] = BOCA[r], [ax, ay, bx, by, cx, cy] = M;
    const molde = hecho('molde' + r, 256, 256, (x) => { x.beginPath(); x.moveTo(0, 0); x.lineTo(256, 0); x.lineTo(256, cy); x.lineTo(cx, cy); x.lineTo(bx, by); x.lineTo(ax, ay); x.lineTo(0, ay); x.fill(); x.globalCompositeOperation = 'destination-out'; for (const q of fijos) { x.beginPath(); for (let i = 0; i < q.length; i += 2) x.lineTo(q[i], q[i + 1]); x.fill(); } });
    const trozo = (k, op) => hecho(k + r, 256, 256, (x) => { x.drawImage(im, 0, 0, 256, 256); x.globalCompositeOperation = op; x.drawImage(molde, 0, 0); });
    return { M, im, tapa: trozo('tapa', 'destination-in'), base: trozo('base', 'destination-out') };
  }
  const PIE_C = 238; // los pies del cofre dentro de su dibujo
  // q: cofre partido; (x, pie): dónde se apoya; o: giro, ax y ay (aplastado), hueco (lo que se levanta la tapa), luz (0 a 1), abierto, a (opacidad).
  function pintaCofre(q, x, pie, tam, col, o) {
    const k = tam / 256, a = o.a == null ? 1 : o.a, [ax, ay, bx, by, cx, cy] = q.M, dx = ax + cx - bx, dy = ay + cy - by, mx = (ax + cx) / 2, my = (ay + cy) / 2, cl = clara(col, 0.6);
    if (a <= 0) return; g.save(); fino(true); g.translate(x, pie); g.rotate(o.giro || 0); g.scale(k * (o.ax || 1), k * (o.ay || 1)); g.translate(-128, -PIE_C);
    if (!o.abierto && !(o.hueco > 0.2)) { g.globalAlpha = a; g.drawImage(q.im, 0, 0, 256, 256); g.restore(); return; }
    g.globalAlpha = a; g.fillStyle = osc(col, 0.8); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.lineTo(dx, dy); g.fill(); // el interior
    suma(true); g.globalAlpha = a * o.luz; g.drawImage(halo(cl), mx - 130, my - 62, 260, 124); g.globalAlpha = a * o.luz * 0.8; g.drawImage(luz(cl), mx - 74, my - 34, 148, 68); suma(false);
    g.globalAlpha = a; g.drawImage(q.base, 0, 0);
    if (!o.abierto) { // la rendija
      suma(true); g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, c, al] of [[16, col, 0.35], [8, cl, 0.6], [3, '#ffffff', 1]]) { g.globalAlpha = a * o.luz * al; g.strokeStyle = c; g.lineWidth = w * (0.4 + 0.6 * o.luz); g.beginPath(); g.moveTo(ax + 4, ay - o.hueco / 2); g.lineTo(bx, by - o.hueco / 2); g.lineTo(cx - 3, cy - o.hueco / 2); g.stroke(); } suma(false);
      g.globalAlpha = a; g.drawImage(q.tapa, 0, -o.hueco);
    }
    g.restore();
  }
  const aQuien = (o) => { let m = null; for (const id of E.equipo) { const c = E.cr[id]; if (!c) continue; const p = (c.eq[o.tipo] || {}).poder || 0, ya = (o.nivel || 1) <= c.nivel; if (o.poder > p && (!m || ya > m.ya || (ya === m.ya && p < m.p))) m = { c, p, ya }; } return m; }; // a quién de tu equipo mejora (antes quien ya puede llevarlo)
  // Casillas, en unidades y con el centro en (0, 0): la primera ocupa 2x2 en el medio, después los lados y después filas por debajo y por encima.
  function rejilla(n) {
    const C = [{ x: 0, y: 0, s: 2 }], k = n - 1, uno = (x, y) => C.push({ x, y, s: 1 }); let cols = 2, arriba = 0, abajo = 0;
    if (k === 1) { uno(0, 1.5); abajo = 1; }
    else if (k > 1 && k < 4) { uno(-1.5, 0); uno(1.5, 0); cols = 4; if (k === 3) { uno(0, 1.5); abajo = 1; } }
    else if (k >= 4) { cols = k > 12 ? 6 : 4; for (const x of cols === 6 ? [1.5, 2.5] : [1.5]) for (const y of [-0.5, 0.5]) { uno(-x, y); uno(x, y); }
      const resto = n - C.length, F = Math.ceil(resto / cols); for (let f = 0; f < F; f++) { const m = Math.floor(resto / F) + (f < resto % F ? 1 : 0), y = f % 2 ? -1.5 - arriba++ : 1.5 + abajo++; for (let i = 0; i < m; i++) uno(i - (m - 1) / 2, y); } }
    for (const c of C) c.y += (arriba - abajo) / 2; return { C, cols, filas: 2 + arriba + abajo };
  }
  function sitioDe(sel) { const b = document.querySelector(sel), q = b && b.getBoundingClientRect(); return q && q.width ? { x: q.left + q.width / 2, y: q.top + q.height / 2, b } : null; }
  let ultLate = 0; function late(q, fuerza) { const t = performance.now(), im = q && q.b && (q.b.querySelector('img') || q.b); if (!im || !im.animate || t - ultLate < 70) return; ultLate = t; im.animate([{ transform: 'scale(1)' }, { transform: `scale(${fuerza || 1.28})`, filter: 'brightness(1.5)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); }
  const KIZ = '#pestanas button[data-k="equipo"]';
  let veloUlt = 0; // lo oscuro que estaba el fondo: si se abre otro cofre encima, sigue desde ahí

  function cofres(r, rc, X) {
    const n = X.length, uno = n === 1, niv = r >= 5 ? 3 : r >= 3 ? 2 : r ? 1 : 0, col = RAREZAS[r].color, cla = clara(col, 0.55), velo0 = veloUlt, ev = agenda();
    X.sort((a, b) => !!a.vendido - !!b.vendido || !!b.quien - !!a.quien || b.o.poder - a.o.poder); // el mejor, al centro
    const V = X.slice(0, 30), mas = n - V.length, mejoran = X.filter((q) => q.quien && !q.vendido).length, nV = X.filter((q) => q.vendido).length, oro = X.reduce((s, q) => s + (q.vendido ? valorVenta(q.o) : 0), 0), rej = rejilla(V.length + (mas ? 1 : 0));
    // Tiempos: vuela hasta tV, tiembla hasta tA, se abre, el mejor llega a su sitio en tM y en tI todo se va a la barra.
    const tV = 0.3, tA = tV + [0.18, 0.26, 0.36, 0.6, 0.68, 0.8, 0.86, 0.92, 0.96, 1][r], tanda = uno ? 0 : Math.min(0.72, 0.12 + V.length * 0.05), tM = tA + tanda + (uno ? 0 : 0.44);
    const tI = uno ? tA + [0.86, 0.96, 1.02, 1.16, 1.28, 1.4, 1.45, 1.5, 1.5, 1.5][r] : tM + 0.75 + 0.05 * r, paso1 = Math.min(0.03, 0.4 / V.length), tF = tI + 0.36 + (uno ? 0 : paso1 * V.length);
    const VELO = Math.min(0.84, [0.5, 0.55, 0.6, 0.7, 0.73, 0.76, 0.78, 0.79, 0.8, 0.8][r] + (uno ? 0 : 0.06));
    V.forEach((q, i) => { const j = V.length - 1 - i; q.tR = tI + (uno ? 0 : j * paso1); q.tS = tA + 0.03 + (i ? (tanda * j) / V.length : tanda); q.tL = q.tS + 0.4; q.ang = (j % 2 ? 1 : -1) * mez(0.25, 1.15, ((j * 7) % V.length) / V.length); }); // salen en abanico, a un lado y a otro; el mejor, el último
    let espera = 0, K = null, bolsa = null, G = {}, chis = 0, freno = 0, tAb = -9; const tapaA = Math.random() < 0.5 ? -1 : 1;
    const o1 = V[0].o, quien = V[0].quien, puesto = V[0].puesto, listo = () => partido(r) && V.every((q) => imagenArte(rutaPieza(q.o)));
    const verde = V[0].vendido ? null : puesto ? `Se lo pone ${nombreDe(puesto)}` : quien ? (quien.ya ? `Mejora a ${nombreDe(quien.c)}` : `Mejora a ${nombreDe(quien.c)} al nivel ${o1.nivel}`) : null;
    function medidas() { // todo se coloca según el tamaño de la pantalla
      if (G.W === W && G.H === H) return; const tam = Math.min(W * 0.47, H * 0.25, 200), pie = H * 0.45 + tam * 0.44, tam2 = tam * 0.8; G = { W, H, tam, tam2, pie, xO: W / 2 };
      if (uno) { G.tamO = Math.min(W * 0.47, H * 0.235, 200); G.yO = G.yB = H * 0.31; G.yT = G.yO + G.tamO * 0.5 + 30; G.L = enLineas(textoStats(o1.s).split('\n')[0].split(' · '), 15, 700, W - 40).slice(0, 3); G.yL = G.yT + 49; G.yP = G.yL + G.L.length * 20 + 9; G.pie2 = Math.min(H - 14, G.yP + 30 + tam2 * 0.9); return; }
      const u = G.u = Math.min(76, (W - 30) / rej.cols, (H * 0.46) / rej.filas), yO = G.yO = H * 0.4, fin = yO + (rej.filas * u) / 2; G.yT = fin + 30; G.pie2 = Math.min(H - 20, Math.max(H * 0.8, fin + 40 + tam * 0.72));
      V.forEach((q, i) => { const c = rej.C[i]; q.x = W / 2 + c.x * u; q.y = yO + c.y * u; q.s = c.s * u - (i ? 7 : 9); }); G.yB = V[0].y;
    }
    // Dónde está el cofre y cómo, en cada momento.
    function cofre(t) {
      const c = { x: W / 2, pie: G.pie, tam: G.tam, giro: 0, ax: 1, ay: 1, hueco: 0, luz: 0, a: 1 };
      if (t < tV) { const u = t / tV, x0 = rc.left + rc.width / 2; c.x = mez(x0, W / 2, sale(u)); c.pie = mez(rc.top + rc.height, G.pie, Math.pow(u, 1.9)) - Math.sin(u * Math.PI) * H * 0.045; c.tam = mez(rc.width, G.tam, sale(u)); c.giro = Math.sin(u * Math.PI) * (x0 < W / 2 ? -0.35 : 0.35); c.ay = 1 + 0.12 * u; c.ax = 1 - 0.08 * u; return c; }
      if (t < tA) { const u = (t - tV) / (tA - tV), m = muelle(t - tV), q = u * u, f = 0.018 + q * (0.05 + niv * 0.016); c.ay = 1 - 0.24 * m; c.ax = 1 + 0.17 * m; c.luz = u01(q * 1.1); c.hueco = q * (6 + niv * 3); c.giro = Math.sin(esc.real * 58) * f; c.x += Math.sin(esc.real * 47) * f * 60;
        if (niv > 1) { c.pie -= Math.abs(Math.sin(u * Math.PI * 2.5)) * 9 * q; c.ay *= 1 + 0.05 * Math.sin(u * 40) * q; } if (u > 0.86) { const v = (u - 0.86) / 0.14; c.ay *= 1 - 0.16 * v; c.ax *= 1 + 0.1 * v; } /* coge impulso */ return c; }
      const u = sale(tramo(t, tA + 0.06, tA + 0.42)), m = muelle(t - tA); c.abierto = 1; c.pie = mez(G.pie, G.pie2, u); c.tam = mez(G.tam, G.tam2, u); c.ay = 1 + 0.2 * m; c.ax = 1 - 0.12 * m; c.luz = 1 - 0.25 * tramo(t, tA, tA + 0.5); c.a = 1 - (uno ? tramo(t, tI, tI + 0.2) : tramo(t, tM - 0.12, tM + 0.14)); return c;
    }
    const boca = (c) => c.pie - c.tam * 0.53, saca = (x, y, n1, v) => { for (let i = 0; i < n1; i++) suelta({ x: x + az(-6, 6), y: y + az(-6, 6), vx: az(-v, v), vy: az(-v, v), dur: az(0.25, 0.5), tam: az(5, 12), tam1: 0, im: luz(i % 2 ? col : cla), luz: 1 }); };
    // De donde esté a la barra, en arco.
    const alaBarra = (x, y, q, u) => { const e = Math.pow(u, 1.7), a = 1 - e, px = mez(x, q.x, 0.35) + W * 0.2, py = Math.min(y, mez(y, q.y, 0.3)) - H * 0.02; return [a * a * x + 2 * a * e * px + e * e * q.x, a * a * y + 2 * a * e * py + e * e * q.y]; };
    return {
      fin() { veloUlt = 0; if (!ev.ya('vuelve')) late(sitioDe(KIZ)); }, // cortada por otro cofre: los objetos ya estaban guardados
      toque(e) { // un toque lleva deprisa a lo siguiente (la apertura, la recogida o el final)
        const b = e.target && e.target.closest ? e.target : document.body, q = esc; if (b.closest('#cofresM .cm')) return; /* otro cofre: su propio toque acaba esta escena */
        if (b.closest('button, #panel, #pestanas')) { ev.salta('cae', 'late0', 'late1', 'late2', 'abre'); q.t = Math.max(q.t, tI); q.vel = 2.5; return; } // si vas a un menú, se aparta sin fogonazo
        q.hasta = q.t < tA ? tA : q.t < tI ? tI : tF; q.prisa = Math.max(3, (q.hasta - q.t) / 0.13); },
      paso(dt, dtR) {
        medidas(); const e = esc; if (freno > 0) { freno -= dtR; dt *= 0.12; } let t = e.t + dt * (e.hasta ? e.prisa : 1); if (e.hasta && t >= e.hasta) { t = e.hasta; e.hasta = 0; }
        if (t >= tA && !ev.ya('abre') && espera < 0.8 && !listo()) { espera += dtR; t = Math.max(e.t, tA - 0.02); } /* sigue temblando hasta que llega el dibujo */ e.t = t; mueveP(dt); const c = cofre(t);
        ev('sale', 0, () => suena((ac, z) => soplo(ac, z, 0.26, 420, 1500, 0.1)));
        if (t < tV) { chis += dt; while (chis > 0.02) { chis -= 0.02; suelta({ x: c.x + az(-8, 8), y: c.pie - c.tam * 0.4 + az(-8, 8), vx: 0, vy: 0, dur: 0.3, tam: c.tam * 0.3, tam1: 0, im: luz(col), luz: 1, a: 0.6 }); } }
        ev('cae', tV, () => { tiembla(3 + niv * 1.6); ondea(W / 2, G.pie, cla, G.tam * 0.95, 0.4, { achata: 0.26, a: 0.75 }); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; suelta({ x: W / 2 + s * G.tam * az(0.2, 0.42), y: G.pie - 4, vx: s * az(60, 210), vy: az(-46, -6), fr: 3.4, dur: az(0.35, 0.6), tam: az(16, 28), tam1: 46, im: halo('#cbbde6'), a: 0.4 }); } suena((ac, z) => { nota(ac, 128, z, 0.2, 'sine', 0.26, 48); soplo(ac, z, 0.09, 700, 300, 0.2); }); });
        if (t >= tV && t < tA) { const u = (t - tV) / (tA - tV); if (niv) [0.34, 0.62, 0.86].slice(0, niv).forEach((q, i) => ev('late' + i, tV + (tA - tV) * q, () => { ondea(W / 2, G.pie - G.tam * 0.5, col, G.tam * (0.7 + 0.2 * i), 0.4, { a: 0.55 }); saca(W / 2, boca(c), 5 + 3 * i, 150); tiembla(2 + i * 1.5); suena((ac, z) => { nota(ac, 74 + i * 14, z, 0.2, 'sine', 0.24, 40); nota(ac, ESCALA[i * 2], z, 0.16, 'triangle', 0.035); }); }));
          chis += dt * (0.4 + u * (1 + niv)); while (chis > 0.05) { chis -= 0.05; const s = az(-0.42, 0.42); suelta({ x: W / 2 + s * G.tam, y: boca(c) + az(-4, 8), vx: s * 120, vy: az(-170, -50), gr: 240, dur: az(0.3, 0.55), tam: az(4, 9), tam1: 0, im: luz(i2(col, cla)), luz: 1 }); } }
        ev('abre', tA, () => { const y = boca(c), x = W / 2; tAb = esc.real; freno = niv > 1 ? 0.04 + niv * 0.015 : 0; tiembla([4, 5.5, 7, 10, 11.5, 13, 14, 15, 16, 17][r]); if (niv > 1 && window.FXG) FXG.temblar(4 + niv * 3);
          ondea(x, y, cla, W * (0.42 + 0.06 * r), 0.5); if (niv > 1) { ondea(x, y, col, W * (0.75 + 0.05 * r), 0.7, { t: -0.07 }); ondea(x, G.pie, cla, W * 0.8, 0.6, { achata: 0.22, a: 0.7 }); } if (niv > 2) ondea(x, y, '#ffffff', W * 1.3, 0.8, { t: -0.15, a: 0.8 });
          estalla(x, y, 12 + r * 5, 250 + r * 34, (i) => ({ sube: 130, gr: 420, dur: az(0.45, 0.95), tam: az(6, 15), im: luz(i % 3 ? col : '#ffffff'), luz: 1 })); estalla(x, y, 5 + r * 2, 200 + r * 26, () => ({ sube: 110, gr: 130, fr: 1.2, dur: az(0.6, 1.2), tam: az(14, 30), im: estrella(cla), luz: 1, vg: az(-3, 3) })); if (niv) estalla(x, y, 6 + r * 2, 480 + r * 40, () => ({ fr: 1.4, dur: az(0.25, 0.45), tam: 7, tam1: 3, ancho: 9, sigue: 0, im: trazo(cla), luz: 1 }));
          suena((ac, z) => { soplo(ac, z, 0.28 + 0.03 * r, 2600, 380, 0.16 + 0.018 * r, 0.6); if (niv > 1) nota(ac, 96, z, 0.5, 'sine', 0.3, 34); const N = [[0, 3], [0, 2, 3], [0, 2, 3, 5], [0, 2, 3, 5, 7, 8]][niv]; N.forEach((k, i) => nota(ac, ESCALA[k], z + 0.03 + i * 0.065, 0.4 + 0.05 * r, 'triangle', 0.075)); if (niv > 1) N.slice(-3).forEach((k) => nota(ac, ESCALA[k], z + 0.05 + N.length * 0.065, 0.9, 'sine', 0.05)); }); });
        if (t >= tA && t < tI) { // brillos alrededor del objeto (o del mejor)
          chis += dt * (uno ? 1 : 0.8) * (1 + niv * 0.55); while (chis > 0.09) { chis -= 0.09; const a = Math.random() * TAU, d = (uno ? G.tamO : V[0].s) * az(0.42, 0.8); if (uno || t > tM) suelta({ x: G.xO + Math.cos(a) * d, y: G.yB + Math.sin(a) * d * 0.9, vx: 0, vy: -16, dur: az(0.35, 0.7), tam: az(10, niv > 1 ? 26 : 18), tam1: 0, im: estrella(cla), luz: 1, vg: 1.5 }); }
          if (!uno) V.forEach((q, i) => { ev('s' + i, q.tS, () => { if (V.length < 13 || i % 2) suena((ac, z) => nota(ac, ESCALA[Math.min(9, Math.floor(((V.length - i) * 9) / V.length))], z, 0.13, 'triangle', 0.045)); }); ev('l' + i, q.tL, () => { if (i) return saca(q.x, q.y, V.length > 14 ? 2 : 4, 90); tiembla(5 + niv * 2); ondea(q.x, q.y, cla, q.s * 1.25, 0.34, { a: 0.8, gr: 7 }); saca(q.x, q.y, 12, 230); suena((ac, z) => { nota(ac, 150, z, 0.18, 'sine', 0.22, 60); [5, 7, 8].forEach((k) => nota(ac, ESCALA[k], z, 0.5, 'triangle', 0.04)); }); }); }); }
        ev('vuelve', tI, () => { K = sitioDe(KIZ) || { x: W / 2, y: -30 }; bolsa = sitioDe('#mOro') || K; suena((ac, z) => soplo(ac, z, 0.3, 500, 2400, 0.09)); });
        if (t >= tI) V.forEach((q, i) => { const t0 = q.tR, a = q.vendido ? bolsa : K; if (t > t0 && t < t0 + 0.34) suelta({ x: q.px || a.x, y: q.py || a.y, vx: 0, vy: 0, dur: 0.3, tam: uno ? 58 : 30, tam1: 4, im: halo(q.vendido ? '#ffd23d' : col), luz: 1, a: 0.6 }); ev('f' + i, t0 + 0.34, () => { late(a, i ? 1.2 : 1.36); saca(a.x, a.y, uno ? 12 : 4, uno ? 170 : 120); if (uno || i % 3 === 0) suena((ac, z) => nota(ac, q.vendido ? 1320 : ESCALA[Math.min(11, 7 + (i % 5))], z, 0.14, 'triangle', 0.06)); }); });
        return t >= tF + 0.22 && !e.P.length;
      },
      pinta(t) {
        const c = cofre(t), fuera = 1 - tramo(t, tI + 0.04, tF), ab = t >= tA, q = partido(r), carga = t < tV ? 0 : ab ? 1 : Math.pow((t - tV) / (tA - tV), 2);
        const velo = veloUlt = mez(velo0, VELO, sale(tramo(t, 0, 0.24))) * fuera, foco = ab ? mez(boca(c), G.yB, sale(tramo(t, tA, tA + 0.3))) : c.pie - c.tam * 0.45; tapaTodo('#0d0620', velo);
        suma(true); { const z = Math.max(W * 1.9, H * 1.05); pon(halo(col), W / 2, foco, z, z, [0.1, 0.2, 0.26, 0.42, 0.46, 0.5, 0.52, 0.54, 0.56, 0.5][r] * (0.25 + 0.75 * carga) * fuera * tramo(t, 0, 0.2)); } // color de fondo: más cuanto más alto el grado
        if (ab) { const u = sale(tramo(t, tA, tA + 0.34)), z = (uno ? G.tamO * (2.5 + 0.12 * r) : V[0].s * 2.6 + W * 0.25) * u, al = [0.22, 0.36, 0.42, 0.62, 0.66, 0.72, 0.74, 0.76, 0.78, 0.7][r] * fuera; pon(rayos(col, 13), W / 2, foco, z, z, al, esc.real * 0.55); if (niv) pon(rayos(cla, 9), W / 2, foco, z * 0.8, z * 0.8, al * 0.75, -esc.real * 0.8); }
        else if (carga > 0.05) { const z = c.tam * (1.5 + niv * 0.35) * carga * 1.5; pon(rayos(cla, 13), W / 2, boca(c), z, z, carga * 0.7, esc.real * 1.4); }
        suma(false); if (niv > 1) pon(vineta(), W / 2, H / 2, W * 1.35, H * 1.3, (0.75 * velo) / VELO);
        pon(halo('#05020e'), c.x, ab ? c.pie : G.pie, c.tam * 1.05, c.tam * 0.24, 0.85 * c.a * tramo(t, tV * 0.5, tV)); // su sombra en el suelo
        if (ab && c.a > 0) { suma(true); const y = boca(c), hh = Math.max(40, y - foco + (uno ? 0 : 60)); pon(columna(col), c.x, y - hh / 2 + 8 + hh * 0.05, c.tam * 0.95, hh, c.a * fuera * (0.55 + 0.12 * niv) * tramo(t, tA, tA + 0.12)); suma(false); }
        if (q) pintaCofre(q, c.x, c.pie, c.tam, col, c);
        if (ab && q && t < tA + 1) { const s = t - tA, z = G.tam * (1 + s * 0.9), y0 = G.pie + (128 - PIE_C) * (G.tam / 256); pon(q.tapa, W / 2 + tapaA * (W * 0.95 + r * 12) * s, y0 - H * (1.12 + r * 0.03) * s + H * 1.35 * s * s, z, z, 1 - tramo(s, 0.5, 0.8), tapaA * s * (8 + niv)); } // la tapa salta por los aires
        pintaP(false); if (uno) this.unico(t); else this.varios(t); pintaP(true); pintaO();
        if (ab && esc.real < tAb + 1) { // fogonazo: blanco un instante y después del color del grado
          const u = esc.real - tAb, f = Math.exp(-u * (niv > 1 ? 6 : 11)), z = G.tam * (2.2 + r * 0.5) * (0.7 + u * 2.4), q = calma ? 0.3 : 1; tapaTodo('#ffffff', q * [0.12, 0.2, 0.3, 0.8, 0.85, 0.9, 0.95, 1, 1, 1][r] * Math.exp(-Math.max(0, u - 0.02) * 24));
          suma(true); pon(luz(cla), W / 2, boca(c), z, z * 0.8, f); if (niv > 1) { pon(halo(cla), W / 2, boca(c), H * 1.7, H * 1.7, f * 0.8); tapaTodo(col, q * 0.4 * Math.exp(-u * 7)); } suma(false); }
        if (uno) this.textos(t); else this.resumen(t);
      },
      // Un solo objeto: sube girando desde el cofre y se queda flotando.
      unico(t) {
        if (t < tA) return; const q = V[0], im = imagenArte(rutaPieza(q.o)), u = tramo(t, tA + 0.02, tA + 0.44); let s = G.tamO * mez(0.16, 1, sale(tramo(t, tA + 0.02, tA + 0.4))) * (1 + 0.03 * Math.sin(esc.real * 3)), x = W / 2, y = mez(boca(cofre(t)), G.yO, pasa(u, 1.5)) + Math.sin(esc.real * 2.4) * 5 * u, giro = Math.sin(esc.real * 1.7) * 0.05 * u;
        if (t >= tI && K) { const v = tramo(t, tI, tI + 0.34); if (v >= 1) return; [x, y] = alaBarra(x, y, q.vendido ? bolsa : K, v); s = mez(s, 24, sale(v)); giro += v * 5; } q.px = x; q.py = y;
        suma(true); pon(halo(col), x, y, s * 2.1, s * 2.1, 0.75); pon(halo('#ffffff'), x, y, s * 1.25, s * 1.25, 0.28); if (!im) pon(luz(cla), x, y, s, s, 1); suma(false); if (!im) return;
        const an = Math.abs(Math.cos((1 - sale(tramo(t, tA, tA + 0.72))) * TAU * 1.5)), w = s * Math.max(0.08, an), br = Math.max(1 - tramo(t, tA + 0.05, tA + 0.5), 0.4 * (1 - an));
        fino(true); pon(im, x, y, w, s, 1, giro); if (br > 0.01) { suma(true); pon(im, x, y, w, s, br, giro); suma(false); } fino(false);
        if (t < tA + 0.4) suelta({ x: x + az(-10, 10), y: y + s * 0.3, vx: az(-20, 20), vy: 60, dur: 0.4, tam: s * 0.3, tam1: 0, im: luz(col), luz: 1, a: 0.6 });
      },
      textos(t) {
        const u = (d) => tramo(t, tA + 0.16 + d, tA + 0.36 + d), va = 1 - tramo(t, tI - 0.02, tI + 0.12); if (va <= 0 || t < tA) return; const x = W / 2, sube = (1 - va) * -14, un = (k, y, l, q) => { const v = u(k); if (v > 0) ponLetra(l, x, y + sube + (1 - sale(v)) * 12, v * va, q ? mez(1.35, 1, sale(v)) : 1); };
        un(0, G.yT, letra(o1.nombre, 29, [clara(col, 0.45), col], { max: W - 36, sombra: 2 }), 1);
        un(0.08, G.yT + 26, letra(`${RAREZAS[r].nombre} · ${TIPOS_OBJ[o1.tipo].nombre} · Nivel ${o1.nivel || 1}`, 13.5, '#cfc4ee', { peso: 700, borde: 3.5 }));
        G.L.forEach((l, i) => un(0.14 + i * 0.05, G.yL + i * 20, letra(l, 15, '#ffffff', { peso: 700, borde: 4, max: W - 30 })));
        const v = u(0.26), p = v <= 0 ? null : verde ? pildora(verde, '#3fa85a', '#1d6a36', '#b4ffc4', 'sube') : V[0].vendido ? pildora(`Vendido por ${fmt(valorVenta(o1))} de oro`, '#8a6420', '#5a3c0e', '#ffe28a', 'oro') : null; if (p) ponLetra(p, x, G.yP + sube, va * u01(v * 2), pasa(v, 2.4));
      },
      varios(t) {
        const y0 = boca(cofre(Math.min(t, tM)));
        for (let i = V.length - 1; i >= 0; i--) { // el mejor se pinta el último: por encima
          const q = V[i]; if (t < q.tS) continue; const im = imagenArte(rutaPieza(q.o)); let x = q.x, y = q.y, s = q.s; q.px = x; q.py = y;
          if (t < q.tL) { const v = (t - q.tS) / 0.4, e = sale(v), b = 1 - e, d = H * (i ? 0.3 : 0.36), cx = W / 2 + Math.sin(q.ang) * d * 1.15, cy = y0 - Math.cos(q.ang) * d; x = b * b * (W / 2) + 2 * b * e * cx + e * e * q.x; y = b * b * y0 + 2 * b * e * cy + e * e * q.y; s = q.s * mez(0.3, i ? 1 : 1.25, e); suma(true); pon(luz(col), x, y, s * 1.7, s * 1.7, 0.75); suma(false); pon(im, x, y, s * 0.84 * Math.max(0.12, Math.abs(Math.cos(b * TAU * 1.25))), s * 0.84, 1, b * (q.ang > 0 ? 2 : -2)); if (!i || V.length < 14) suelta({ x, y, vx: 0, vy: 0, dur: 0.26, tam: s * 0.55, tam1: 0, im: luz(col), luz: 1, a: 0.5 }); continue; }
          const g0 = t - q.tL; let k = 1 + 0.22 * muelle(g0) * (i ? 1 : 1.2) + (i ? 0 : 0.018 * Math.sin(esc.real * 4));
          if (t >= tI && K) { const v = tramo(t, q.tR, q.tR + 0.34); if (v >= 1) continue; if (v > 0) { [x, y] = alaBarra(x, y, q.vendido ? bolsa : K, v); k *= mez(1, 22 / s, sale(v)); q.px = x; q.py = y; } }
          if (!i) { suma(true); pon(halo(col), x, y, s * 2 * k, s * 2 * k, 0.8); suma(false); } const cl = celda(q, s), z = (s + 12) * k; pon(cl, x, y, z, z, 1); if (g0 < 0.22) { suma(true); pon(cl, x, y, z, z, (1 - g0 / 0.22) * 0.9); suma(false); }
          if (q.quien && !q.vendido) { const v = tramo(t, tM + 0.06 + i * 0.03, tM + 0.24 + i * 0.03), f = (i ? Math.max(18, s * 0.36) : 34) * pasa(v, 2.6) * Math.min(1, k); if (v > 0) pon(flecha(), x + (s / 2 - 3) * k, y - (s / 2 - 3) * k, f, f, 1); }
        }
        const c = mas && rej.C[V.length], v = mas ? tramo(t, tM - 0.1, tM + 0.1) * (1 - tramo(t, tI, tI + 0.14)) : 0; if (v > 0) { const s = G.u - 7; pon(hecho(['mas', s, R].join('|'), s * R, s * R, (x) => { x.scale(R, R); caja(x, 1.5, 1.5, s - 3, s - 3, s * 0.2); x.fillStyle = 'rgba(48,38,90,.92)'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#8f7fd0'; x.stroke(); }), W / 2 + c.x * G.u, G.yO + c.y * G.u, s, s, v); ponLetra(letra('+' + mas, Math.min(20, s * 0.42), '#ffffff', { borde: 3 }), W / 2 + c.x * G.u, G.yO + c.y * G.u, v); }
      },
      resumen(t) {
        const v = tramo(t, tM, tM + 0.2), va = 1 - tramo(t, tI, tI + 0.14); if (v <= 0 || va <= 0) return; const y = G.yT + (1 - sale(v)) * 12, a = v * va, l1 = letra(`${n} objetos`, 21, '#ffffff', { borde: 5 }), l2 = mejoran ? letra(`· ${mejoran} mejora${mejoran > 1 ? 'n' : ''} a tu equipo`, 17, '#93f5a6', { peso: 800, borde: 4.5 }) : null, an = l1._w + (l2 ? l2._w - 6 : 0);
        ponLetra(l1, W / 2 - an / 2 + l1._w / 2, y, a); if (l2) ponLetra(l2, W / 2 + an / 2 - l2._w / 2, y + 1, a * tramo(t, tM + 0.12, tM + 0.3));
        if (nV) ponLetra(letra(`${nV} vendido${nV > 1 ? 's' : ''} por ${fmt(oro)} de oro`, 14, '#ffdf85', { peso: 700, borde: 4 }), W / 2, y + 27, a * tramo(t, tM + 0.2, tM + 0.35));
      },
    };
  }
  // Casilla del color del grado con su objeto, dibujada una vez.
  function celda(q, s) {
    const im = imagenArte(rutaPieza(q.o)); return hecho(['celda', q.o.tipo, q.o.r, Math.round(s), !!im, !!q.vendido, R].join('|'), (s + 12) * R, (s + 12) * R, (x) => {
      const c = COLOR_CASILLA[q.o.r], rr = s * 0.2, lw = Math.max(1.5, s * 0.03); x.scale(R, R); x.translate(6, 6); x.fillStyle = 'rgba(8,4,20,.55)'; caja(x, 0, 3, s, s, rr); x.fill();
      let d = x.createLinearGradient(0, 0, 0, s); d.addColorStop(0, clara(c, 0.14)); d.addColorStop(1, osc(c, 0.52)); x.fillStyle = d; caja(x, 0, 0, s, s, rr); x.fill(); x.save(); x.clip(); d = x.createRadialGradient(s / 2, s * 0.42, 0, s / 2, s * 0.42, s * 0.62); d.addColorStop(0, 'rgba(255,255,255,.42)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, s, s);
      x.imageSmoothingQuality = 'high'; if (im) x.drawImage(im, s * 0.07, s * 0.07, s * 0.86, s * 0.86); if (q.vendido) { x.fillStyle = 'rgba(12,7,26,.55)'; x.fillRect(0, 0, s, s); } x.restore();
      x.lineWidth = lw; x.strokeStyle = clara(c, 0.55); caja(x, lw / 2, lw / 2, s - lw, s - lw, rr - lw / 2); x.stroke();
      if (q.vendido) { const m = imagenArte(ICO_SVG.moneda), z = Math.max(16, s * 0.4); if (m) x.drawImage(m, s - z * 0.86, s - z * 0.86, z, z); } });
  }
  const punta = (x, a, b, k) => { x.fillStyle = '#ffffff'; x.beginPath(); for (const [p, q] of [[0, -9], [8.5, 0.5], [3.4, 0.5], [3.4, 8.5], [-3.4, 8.5], [-3.4, 0.5], [-8.5, 0.5]]) x.lineTo(a + p * k, b + q * k); x.closePath(); x.fill(); };
  const flecha = () => hecho('flecha' + R, 40 * R, 40 * R, (x) => { x.scale(R, R); x.translate(20, 20); x.beginPath(); x.arc(0, 0, 18, 0, TAU); x.fillStyle = '#0f3a1c'; x.fill(); x.beginPath(); x.arc(0, 0, 15.5, 0, TAU); const d = x.createLinearGradient(0, -16, 0, 16); d.addColorStop(0, '#7df08f'); d.addColorStop(1, '#2f9a4a'); x.fillStyle = d; x.fill(); punta(x, 0, 0, 1); });
  function pildora(txt, c1, c2, borde, ico) {
    const w = anchoDe(txt, 14.5, 800) + 50, h = 31, m = ico === 'oro' ? imagenArte(ICO_SVG.moneda) : null, c = hecho(['pildora', txt, !!m, R].join('|'), (w + 6) * R, (h + 6) * R, (x) => { x.scale(R, R); x.translate(3, 3); const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, c1); d.addColorStop(1, c2); caja(x, 0, 0, w, h, h / 2); x.fillStyle = d; x.fill(); x.lineWidth = 1.6; x.strokeStyle = borde; x.stroke(); if (m) x.drawImage(m, 8, 5.5, 20, 20); else if (ico === 'sube') punta(x, 20, h / 2, 0.95); x.font = `800 14.5px ${LETRA}`; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText(txt, 35, h / 2 + 0.5); }); c._w = w + 6; c._h = h + 6; return c;
  }
  // Se llama antes de guardar los objetos (para apuntar a quién mejora cada uno) y devuelve la función que empieza la escena, ya con todo guardado: si se corta a la mitad, no se pierde nada.
  window.escenaCofres = function (r, rc, L) {
    const X = L.map((o) => { imagenArte(rutaPieza(o)); return { o, quien: aQuien(o) }; });
    return () => { for (const q of X) { q.puesto = E.equipo.map((id) => E.cr[id]).find((c) => c && c.eq[q.o.tipo] === q.o) || null; q.vendido = !q.puesto && !E.inv.includes(q.o); } if (X.some((q) => q.vendido)) imagenArte(ICO_SVG.moneda); abre(cofres(r, { left: rc.left, top: rc.top, width: rc.width, height: rc.height }, X)); };
  };
  // El dibujo de lo que hay dentro se baja en cuanto cae el cofre: al abrirlo no hay que esperar.
  { const f0 = pintarCofres; pintarCofres = function () { const v = f0.apply(this, arguments); if (window.MOVIL && TURBO === 1) precargar((E.cofresP || []).flatMap((o) => [rutaCofre(o.r), rutaPieza(o)])); return v; }; }

  // ---------- evolución ----------
  // Por tipo: f = [fondo hondo, fondo, luz, resplandor de la silueta] y cómo se mueven sus partículas (gr: caen o suben; bal: se mecen; vg: giran; sigue: apuntan hacia donde van).
  const TIPO_EVO = {
    fuego: { f: ['#160305', '#97250f', '#ff9440', '#ff5a10'], gr: -150, bal: 50, sigue: Math.PI / 2 }, agua: { f: ['#020d26', '#0d4c9e', '#58c0ff', '#1a86ff'], gr: 560, sigue: -Math.PI / 2 }, planta: { f: ['#03140a', '#1b6d33', '#8df07a', '#2fb846'], gr: 80, bal: 80, vg: 2 },
    rayo: { f: ['#150b02', '#7f5207', '#ffe04a', '#ffae00'], gr: 60, vg: 3 }, tierra: { f: ['#140903', '#734519', '#f0b566', '#d2741c'], gr: 820, vg: 5 }, aire: { f: ['#04152a', '#26789a', '#a6f0ff', '#22a6dc'], gr: -40, bal: 110, vg: 1.4 },
    sagrado: { f: ['#140f07', '#8a7038', '#fff2c0', '#f0bf4a'], gr: 50, bal: 20, vg: 1.6 }, oscuro: { f: ['#070218', '#401c7c', '#b678ff', '#7a2cf0'], gr: -70, bal: 60, vg: 1.2 }, psiquico: { f: ['#18031c', '#8a2170', '#ff84d6', '#ee2f9a'], gr: -60, bal: 60, vg: 2.6 }, fisico: { f: ['#080c1a', '#3c4a72', '#d6e0ff', '#4f74e6'], gr: 700, vg: 7 },
  };
  // Partícula propia del tipo: llama, gota, hoja, rayo, roca, viento, espiral, estrella, luna o esquirla.
  const pizca = (el) => hecho('pizca' + el, 96, 96, (x) => {
    const Q = ELEMENTOS[el], L = TIPO_EVO[el].f[2], s = SIMBOLO_TIPO[el], d = x.createLinearGradient(0, 3, 0, 45); d.addColorStop(0, clara(L, 0.55)); d.addColorStop(1, el === 'fuego' ? '#ff5a1e' : Q.color); x.scale(2, 2); x.lineCap = x.lineJoin = 'round'; x.fillStyle = x.strokeStyle = d;
    if (el === 'psiquico') { x.lineWidth = 4.4; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.21, r = 2 + i * 0.29; x.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); } x.stroke(); }
    else if (el === 'fisico') { x.beginPath(); for (const [a, b] of [[24, 2], [30, 19], [45, 25], [28, 30], [21, 46], [18, 28], [4, 20], [20, 17]]) x.lineTo(a, b); x.closePath(); x.fill(); }
    else if (s.linea) { x.lineWidth = 4.2; x.stroke(new Path2D(s.linea)); }
    else { x.translate(3, 3); x.scale(0.875, 0.875); const p = new Path2D(s.d); x.fill(p); x.lineWidth = 1.8; x.strokeStyle = 'rgba(255,255,255,.7)'; x.stroke(p); }
  });
  // Círculo de luz del suelo (se pinta tumbado).
  const circulo = (c) => hecho('circulo' + c, 512, 512, (x) => {
    x.translate(256, 256); x.strokeStyle = x.fillStyle = clara(c, 0.35); x.shadowColor = c; x.shadowBlur = 16; const aro = (r, w) => { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }; aro(238, 7); aro(212, 3); aro(136, 4);
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, r0 = i % 4 ? 224 : 214; x.lineWidth = i % 4 ? 2.5 : 6; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * 236, Math.sin(a) * 236); x.stroke(); }
    x.lineWidth = 3.5; for (let q = 0; q < 2; q++) { x.beginPath(); for (let i = 0; i < 5; i++) { const a = (i / 4) * TAU + (q * TAU) / 8; x.lineTo(Math.cos(a) * 206, Math.sin(a) * 206); } x.stroke(); } for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; x.beginPath(); x.arc(Math.cos(a) * 174, Math.sin(a) * 174, 9, 0, TAU); x.fill(); } });
  const FINO_EVO = { alto: [[200], [128, 200], [128, 176, 224]] }, altoF = (f) => (FINO_EVO.alto[LINEAS[f._linea].formas.length - 1] || [])[f._idx] || 190; // alto del cuerpo dentro de su celda de 256
  // De dónde sale el cuerpo: el dibujo grande sin escalones (lo hace herramientas/cuerpos-evo.py) o, en las líneas que ya son ilustración y mientras no haya llegado el grande, la hoja animada del combate.
  const LISAS = ['ascuo', 'brotin', 'gotin', 'chispi'], rutaCuerpo = (f) => (LISAS.includes(f._linea) || (f._linea === 'voltin' && !f._idx) ? null : `sprites-hd-w/perfil/cuerpo/${f._linea}-${f._idx}.webp`), grandeDe = (f) => { const r = rutaCuerpo(f); return r && imagenArte(r); };
  window.rutaCuerpo = rutaCuerpo; /* la Kizunadex los usa de silueta */
  const fuente = (f) => { const b = grandeDe(f); if (b) return { im: b, c: b.naturalWidth, fija: true }; const h = imagenArte(hojaHD(f)); return h && { im: h, c: h.naturalWidth / 16 }; }, llegada = (f) => (rutaCuerpo(f) ? grandeDe(f) : imagenArte(hojaHD(f)));
  // Siluetas de una forma: blanca, del color de la luz y su resplandor.
  function siluetas(f, col) {
    const q0 = fuente(f); if (!q0) return null; const { im, c, fija } = q0, Z = fija ? 512 : 256, k = f._linea + f._idx + (fija ? 'g' : ''), tinta = (n, q) => hecho('sil' + n + k, Z, Z, (x) => { x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c, c, 0, 0, Z, Z); x.globalCompositeOperation = 'source-in'; x.fillStyle = q; x.fillRect(0, 0, Z, Z); });
    const blanca = tinta('b', '#ffffff'), color = tinta('c', col); const chica = (n) => hecho('aura' + n + k, n, n, (x) => { x.imageSmoothingQuality = 'high'; for (const d of [-1, 0, 1]) { const m = n / 336, z = 1 + d * 0.05; x.globalAlpha = 0.75; x.drawImage(color, (168 - 128 * z) * m, (168 - 128 * z) * m, 256 * z * m, 256 * z * m); } }); // se desenfoca reduciéndola y ampliándola
    return { blanca, color, aura: hecho('aura' + k, 168, 168, (x) => { x.imageSmoothingQuality = 'high'; x.globalAlpha = 0.5; x.drawImage(chica(12), -10, -10, 188, 188); x.globalAlpha = 0.55; x.drawImage(chica(21), 0, 0, 168, 168); x.globalAlpha = 0.6; x.drawImage(chica(42), 0, 0, 168, 168); }) };
  }
  const datosCon = (c, f) => { const v = c.forzarEtapa; c.forzarEtapa = f._idx; const s = stats(c); if (v == null) delete c.forzarEtapa; else c.forzarEtapa = v; return s; }; // sus estadísticas con otra forma

  const cola = []; let esperaEvo = 0, retiene = false; // evoluciones pendientes; mientras se oscurece la pantalla, el menú no se repinta (enseñaría ya la forma nueva)
  const despejado = () => !document.hidden && !window.vueltaPendiente && !panelAbierto && !(window.tuto && window.tuto.activo) && !window.ESPERA_TOQUE && !S.eclosion && S.fase !== 'nacer' && S.fase !== 'elegir' && !document.querySelector('body > .registro, .vuelta'), libre = () => !esc && despejado();
  function sigueCola(seguida) { clearTimeout(esperaEvo); esperaEvo = 0; if (!cola.length || (esc && esc.tapa)) return; if (!cola[0].ya && !libre()) { esperaEvo = setTimeout(sigueCola, 300); return; } abre(evolucion(cola.shift(), seguida === true)); }
  // De dónde sale: su retrato de la ficha o su sitio en el combate.
  function origenDe(c) {
    const b = panelAbierto && document.querySelector('#panel .ficha-heroe .retrato'), q = b && b.getBoundingClientRect(); if (q && q.width) return { x: q.left + q.width / 2, y: q.bottom - q.height * 0.12, k: (q.height * 0.8) / 200 };
    if (panelAbierto || S.verJardin || !E.equipo.includes(c.id) || !window.geoM) return null; const m = window.geoM(), r = RT(c.id); return m && m.k ? { x: (r.x - m.x0) * m.k, y: m.top + SUELO * m.k, k: (95 * m.k) / 256 } : null;
  }

  function evolucion(q, seguida) {
    const { c, vieja, nueva } = q, el = elemDe(c), Q = TIPO_EVO[el], [FON, MED, LUZ, AUR] = Q.f, cla = clara(LUZ, 0.5), ev = agenda(), o0 = origenDe(c), Z = [], ecos = [], sA = datosCon(c, vieja), sB = datosCon(c, nueva);
    for (const f of [vieja, nueva]) { imagenArte(hojaHD(f)); grandeDe(f); }
    const T = { energia: 0.85, late: 2.3, junta: 4, estalla: 4.25, cae: 4.68, suelo: 4.95, nombre: 5.08, cifras: 5.32, fin: 6.1 };
    const cambios = []; for (let t = T.late, d = 0.38; t < T.junta - 0.05; d = Math.max(calma ? 0.22 : 0.06, d * 0.83)) { cambios.push(t); t += d; } // cada vez más seguidos
    let espera = 0, sale0 = 0, golpe = 0, chis = 0, lluvia = 0, ult = 0, nVeces = 0, calla = null, tCierra = 0; const G = {};
    const filas = [['Daño', sA.atq, sB.atq], ['Vida', sA.vida, sB.vida], ['Resistencia', sA.def, sB.def]];
    function medidas() { G.pie = H * 0.535; G.cx = W / 2; G.k = Math.min((W * 0.82) / 225, (H * 0.36) / 225, 1.6); G.yN = G.pie + Math.max(68, H * 0.1); G.anP = Math.min(W - 40, 326); G.yP = G.yN + 60; }
    const alza = (t) => suave(tramo(t, 1.05, 3.3)) * 30 * G.k + Math.sin(esc.real * 2.6) * 4 * tramo(t, 1.05, 1.8);
    // Un cuerpo entero, apoyado en (x, pie). o: fr (fotograma de su hoja), ax y ay (aplastado), blanco (0 a 1), a, brillo, fiesta. El dibujo grande es uno solo: respira y se balancea aquí.
    function cuerpo(f, x, pie, k, o) {
      const q0 = fuente(f), fija = q0 && q0.fija, aire = fija ? 0.013 * Math.sin(esc.real * 5.4) : 0, ax = (o.ax || 1) * (1 - aire * 0.8), ay = (o.ay || 1) * (1 + aire), z = 256 * k, s = siluetas(f, AUR), X = x - (z / 2) * ax, Y = pie - z * (240 / 256) * ay, a = o.a == null ? 1 : o.a, b = o.blanco || 0; if (a <= 0) return;
      if (!q0 || !s) { g.globalAlpha = a; pintarCriatura(g, f, x, pie, 0.6, T0(), { anim: null, e: z / 95, blanco: b > 0.5 }); base(); return; } // sin la hoja grande, el dibujo de siempre
      const m = z / 256; if (o.brillo > 0.01) for (const q of [0.95, 0.4]) { g.globalAlpha = Math.min(1, o.brillo) * a * q; g.drawImage(s.aura, X - 40 * m * ax, Y - 40 * m * ay, 336 * m * ax, 336 * m * ay); suma(q > 0.5); }
      const c0 = q0.c, fr = fija ? 0 : o.fr || 0; g.save(); fino(true); if (fija && o.fiesta) { g.translate(x, pie); g.rotate(Math.sin(esc.real * 12) * 0.055); g.translate(-x, -pie); }
      if (b < 1) { g.globalAlpha = a; g.drawImage(q0.im, (fr % 16) * c0, (fr >> 4) * c0, c0, c0, X, Y, z * ax, z * ay); } if (b > 0) { g.globalAlpha = a * b; g.drawImage(s.blanca, X, Y, z * ax, z * ay); } g.restore();
    }
    const rotuloN = () => letra(nueva.nombre, 52, ['#ffffff', LUZ], { max: W * 0.86, sombra: 3, borde: 11, colB: hacia(FON, '#000000', 0.2) });
    const antesDe = [() => circulo(LUZ), () => siluetas(vieja, AUR), () => rayos(LUZ, 15, 1), () => rayos(cla, 11, 1), () => pizca(el), () => columna(LUZ), () => { estrella(LUZ); luz(cla); trazo(LUZ); trazo(cla); halo(cla); }, () => rotuloN(), () => siluetas(nueva, AUR)]; // lo que más cuesta dibujar, al principio y de uno en uno: así no hay tirones en el momento grande
    const T0 = () => esc.real, centro = (t, f) => G.pie - alza(t) - (altoF(f) * G.k) / 2;
    const brota = (x, y, n, v, o) => estalla(x, y, n, v, () => Object.assign({ gr: Q.gr, bal: Q.bal, vg: Q.vg ? az(-Q.vg, Q.vg) : 0, sigue: Q.vg ? null : Q.sigue, giro: Q.vg ? az(0, TAU) : 0, im: pizca(el), tam: az(18, 46), tam1: 8, dur: az(0.9, 1.9), fr: 0.9 }, o));
    function llueve() { const sube = Q.gr < 0, aire = el === 'aire'; suelta({ x: aire ? -20 : az(-10, W + 10), y: aire ? az(0, H * 0.8) : sube ? H + 16 : -16, vx: aire ? az(120, 260) : az(-14, 14), vy: aire ? az(-20, 20) : sube ? -az(90, 210) : az(70, 170), gr: Q.gr * 0.16, bal: Q.bal ? Q.bal * 0.5 : 0, vg: Q.vg ? az(-Q.vg, Q.vg) * 0.6 : 0, sigue: Q.vg ? null : Q.sigue, giro: az(0, TAU), im: pizca(el), tam: az(13, 34), dur: az(2.2, 3.6), a: az(0.55, 1) }); }
    return {
      tapa: true,
      fin() { if (calla) calla(); window.pausaEscena = window.escenaTapa = retiene = false; document.body.classList.remove('escena-evo'); sucio = true; if (q.alAcabar) try { q.alAcabar(); } catch (e) { console.error(e.message); } sigueCola(true); },
      toque() { const e = esc; if (tCierra) return; if (e.t >= T.fin) { tCierra = e.real; return; } e.hasta = e.t < T.estalla ? T.estalla : T.fin; e.prisa = e.prisa ? 12 : 3.4; }, // el primer toque la acelera; el segundo la lleva casi al momento
      paso(dt, dtR) {
        medidas(); const e = esc; ev('empieza', 0, () => { window.pausaEscena = retiene = true; document.body.classList.add('escena-evo'); suena((ac, z) => { nota(ac, 392, z, 0.7, 'sine', 0.06, 784); soplo(ac, z, 0.5, 300, 900, 0.06); }); });
        let t = e.t + dt * (e.hasta ? e.prisa : 1); if (e.hasta && t >= e.hasta) { t = e.hasta; e.hasta = 0; e.prisa = 0; }
        if (t >= T.late && !ev.ya('late0') && espera < 2.5 && !llegada(nueva)) { espera += dtR; t = Math.min(t, T.late - 0.01); } /* la forma nueva aún se está bajando: sigue llegando energía */ e.t = t; mueveP(dt); golpe *= Math.pow(0.02, dt); for (const x of ecos) x.t += dt; while (ecos.length && ecos[0].t > 0.55) ecos.shift();
        if (t > 0.1 && antesDe.length && (antesDe.length > 1 || llegada(nueva))) antesDe.shift()();
        if ((t > 0.45 || seguida) && !tCierra) { window.escenaTapa = true; if (retiene) { retiene = false; sucio = true; } } // ya no se ve nada detrás
        const cy = centro(t, t < T.estalla ? vieja : nueva);
        // energía de su tipo, en espiral desde todos los lados
        if (t > T.energia && t < T.junta - 0.35) { sale0 += dt * mez(30, 84, tramo(t, T.energia, T.late + 0.8)); while (sale0 > 1) { sale0--; Z.push({ a: az(0, TAU), r: az(0.4, 0.66) * Math.hypot(W, H), g: az(1.5, 2.9), t: 0, d: az(0.8, 1.25), s: az(13, 30), p: Math.random() < 0.6 }); } }
        for (let i = Z.length - 1; i >= 0; i--) { const p = Z[i]; p.t += dt * (t > T.junta ? 2.5 : 1); if (p.t >= p.d) { Z.splice(i, 1); golpe = Math.min(1, golpe + 0.14); } }
        ev('energia', T.energia, () => { calla = suena((ac, z) => { // acorde que sube
          const d = T.junta - T.energia, fl = ac.createBiquadFilter(), gn = ac.createGain(), O = []; fl.type = 'lowpass'; fl.Q.value = 3; fl.frequency.setValueAtTime(260, z); fl.frequency.exponentialRampToValueAtTime(3400, z + d); gn.gain.setValueAtTime(0.0001, z); gn.gain.linearRampToValueAtTime(0.05, z + 0.5); gn.gain.linearRampToValueAtTime(0.085, z + d); gn.gain.linearRampToValueAtTime(0.0001, z + d + 1.6); fl.connect(gn); gn.connect(salida(ac));
          for (const f of [131, 165, 196, 262.5]) for (const k of [1, 1.006]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k, z); o.frequency.exponentialRampToValueAtTime(f * k * 2, z + d); o.connect(fl); o.start(z); o.stop(z + d + 1.7); O.push(o); }
          return () => { try { const n = ac.currentTime; gn.gain.cancelScheduledValues(n); gn.gain.setTargetAtTime(0.0001, n, 0.04); O.forEach((o) => o.stop(n + 0.3)); } catch (x) {} calla = null; }; }); });
        cambios.forEach((x, i) => ev('late' + i, x, () => { ult = t; nVeces = i + 1; golpe = 1; ecos.push({ f: i % 2 ? nueva : vieja, t: 0 }); tiembla(1.5 + i * 0.75); if (i < 9 || i % 2) suena((ac, z) => { nota(ac, 84 + i * 7, z, 0.18, 'sine', 0.24, 42); nota(ac, ESCALA[Math.min(11, i)] / 2, z, 0.16, 'triangle', 0.05); }); if (i % 2 === 0) ondea(G.cx, cy, LUZ, W * (0.32 + i * 0.03), 0.45, { a: 0.55, gr: 6 }); }));
        if (t > T.late && t < T.estalla) e.temblor = calma ? 0 : Math.max(e.temblor, 1 + 7 * Math.pow(tramo(t, T.late, T.junta), 2));
        ev('junta', T.junta, () => { if (calla) calla(); for (let i = 0; i < 26; i++) { const a = az(0, TAU), d = az(0.55, 0.9) * W; suelta({ x: G.cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: -Math.cos(a) * d * 3.6, vy: -Math.sin(a) * d * 3.6, dur: 0.25, tam: 9, tam1: 3, ancho: 11, sigue: 0, im: trazo(cla), luz: 1 }); } ondea(G.cx, cy, cla, W * 0.8, 0.25, { dentro: 1 }); suena((ac, z) => soplo(ac, z, 0.25, 260, 5200, 0.22)); });
        ev('estalla', T.estalla, () => { tiembla(18); const y = cy; ondea(G.cx, y, cla, W * 1.25, 0.7, { gr: 22 }); ondea(G.cx, y, LUZ, W * 1.7, 0.95, { gr: 14, t: -0.09 }); ondea(G.cx, G.pie, LUZ, W * 1.1, 0.8, { achata: 0.24, t: -0.05, gr: 14 });
          brota(G.cx, y, 46, W * 1.25, {}); estalla(G.cx, y, 40, W * 1.5, (i) => ({ gr: 120, fr: 1.6, dur: az(0.6, 1.3), tam: az(8, 20), im: luz(i % 2 ? LUZ : cla), luz: 1 })); estalla(G.cx, y, 22, W * 1.2, () => ({ gr: 60, fr: 1.5, dur: az(0.8, 1.6), tam: az(18, 40), im: estrella(LUZ), luz: 1, vg: az(-3, 3) })); estalla(G.cx, y, 26, W * 2.6, () => ({ fr: 1.6, dur: az(0.35, 0.6), tam: 9, tam1: 3, ancho: 12, sigue: 0, im: trazo(cla), luz: 1 }));
          suena((ac, z) => { soplo(ac, z, 1.1, 3400, 160, 0.42, 0.5); nota(ac, 116, z, 0.9, 'sine', 0.38, 28); [0, 3, 5, 8].forEach((k, i) => nota(ac, ESCALA[k] * 2, z + 0.05 + i * 0.05, 0.9, 'sine', 0.035)); }); });
        if (t < T.estalla) { chis += dt * 16; while (chis > 1) { chis--; suelta({ x: az(0, W), y: H * az(0.35, 1.02), vx: az(-8, 8), vy: -az(24, 70), bal: 16, dur: az(1.2, 2.4), tam: az(3, 9), im: luz(LUZ), luz: 1, a: az(0.35, 0.9) }); } }
        if (t > T.estalla) { lluvia += dt * (t < T.fin ? 30 : 9); while (lluvia > 1) { lluvia--; llueve(); } }
        ev('suelo', T.suelo, () => { tiembla(10); ondea(G.cx, G.pie, cla, W * 0.55, 0.5, { achata: 0.25, gr: 13 }); for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; suelta({ x: G.cx + s * az(20, 90) * G.k, y: G.pie - 2, vx: s * az(90, 300), vy: az(-60, -8), fr: 3.2, dur: az(0.4, 0.75), tam: az(20, 34), tam1: 60, im: halo(clara(LUZ, 0.4)), a: 0.4 }); } brota(G.cx, G.pie, 16, 260, { sube: 190 }); suena((ac, z) => { nota(ac, 130, z, 0.26, 'sine', 0.34, 40); soplo(ac, z, 0.14, 800, 240, 0.26); }); });
        ev('nombre', T.nombre, () => { tiembla(5); suena((ac, z) => { [[0, 0], [2, 0.1], [3, 0.2], [5, 0.3], [3, 0.42], [5, 0.52]].forEach(([k, d]) => { nota(ac, ESCALA[k], z + d, 0.2, 'triangle', 0.11); nota(ac, ESCALA[k] / 2, z + d, 0.2, 'square', 0.025); }); [262, 523, 659, 784, 1047].forEach((f) => nota(ac, f, z + 0.54, 1.5, 'triangle', 0.06)); }); });
        filas.forEach((f, i) => ev('fila' + i, T.cifras + i * 0.13, () => suena((ac, z) => { for (let k = 0; k < 5; k++) nota(ac, ESCALA[2 + i * 2] * (1 + k * 0.03), z + k * 0.07, 0.05, 'triangle', 0.025); nota(ac, ESCALA[5 + i], z + 0.4, 0.25, 'sine', 0.05); })));
        if (!tCierra && (t >= T.fin && e.real - (e.tFin = e.tFin || e.real) > 9 || e.real > 26)) tCierra = e.real; // sola a los pocos segundos: el juego nunca se queda parado aquí
        if (tCierra) { const u = e.real - tCierra; if (cola.length && (cola[0].ya || despejado())) return !e.abajo || u > 2; /* la siguiente, al soltar el dedo, sin abrir el telón ni reanudar el combate */ window.escenaTapa = window.pausaEscena = false; cv.style.opacity = (1 - u01(u / 0.3)).toFixed(2); return u > 0.32 && ((!e.abajo && e.real - (e.tSuelta || 0) > 0.07) || u > 2); } // se queda hasta soltar el dedo: ese toque no pulsa lo de debajo
        return false;
      },
      pinta(t) {
        const antes = t < T.estalla, dt1 = t - T.estalla, junta = tramo(t, T.junta, T.estalla), carga = tramo(t, T.energia, T.junta), cx = G.cx, pie = G.pie, cy = centro(t, antes ? vieja : nueva), velo = seguida ? 1 : sale(tramo(t, 0, 0.36)), R1 = esc.real;
        // fondo del color de su tipo
        g.globalAlpha = velo; g.drawImage(hecho('fondoevo', 8, 256, (x) => { const d = x.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, FON); d.addColorStop(0.5, hacia(FON, MED, 0.62)); d.addColorStop(1, FON); x.fillStyle = d; x.fillRect(0, 0, 8, 256); }), -20, -20, W + 40, H + 40);
        suma(true); const fulgor = antes ? 0.34 + 0.4 * carga + 0.12 * golpe : 0.7 + 0.6 * Math.exp(-dt1 * 2), z = Math.max(W * 2, H * 1.15); pon(halo(MED), cx, cy, z, z, velo * fulgor); pon(halo(AUR), cx, cy, W * (0.9 + 0.5 * carga), W * (0.9 + 0.5 * carga), velo * fulgor * 0.5);
        const ra = antes ? Math.pow(tramo(t, 1.5, T.junta), 1.5) * 0.75 * (1 - junta * 0.8) : 0.34 + 0.66 * Math.exp(-dt1 * 1.6), rz = Math.max(W, H * 0.6) * (antes ? 1.3 + 0.9 * carga : 2.3), rv = antes ? 0.4 + carga * 1.6 : 0.22; esc.ang = (esc.ang || 0) + rv * esc.d; pon(rayos(LUZ, 15, 1), cx, cy, rz, rz, ra * velo, esc.ang); pon(rayos(cla, 11, 1), cx, cy, rz * 0.82, rz * 0.82, ra * 0.7 * velo, -esc.ang * 1.3);
        if (antes) { suma(false); pon(halo(FON), cx, cy, 520 * G.k, 520 * G.k, 0.95 * carga * (1 - junta)); suma(true); } // algo de sombra alrededor de la silueta: si no, se la come la luz
        // el suelo: círculo de luz tumbado y columna que sube de él
        const cz = 330 * Math.max(G.k, 0.8) * (antes ? 0.75 + 0.25 * carga : 1.08), ca = velo * (antes ? 0.3 + 0.65 * carga : 0.85) * tramo(t, 0.2, 0.7); g.globalAlpha = ca; { const a = R1 * (antes ? 0.3 + carga * 1.4 : 0.35), k = (cz / 512) * R, cs = Math.cos(a) * k, sn = Math.sin(a) * k; g.setTransform(cs, sn * 0.27, -sn, cs * 0.27, (cx + sx) * R, (pie + sy) * R); g.drawImage(circulo(LUZ), -256, -256); base(); } pon(halo(AUR), cx, pie, cz * 1.15, cz * 0.36, ca * 0.75);
        const col = antes ? carga * 0.6 * (1 - junta) : 0.17 + 0.6 * Math.exp(-dt1 * 2.2); pon(columna(LUZ), cx, pie - H * 0.3 + H * 0.035, cz * 0.72, H * 0.6, col * velo); suma(false); pon(vineta(), W / 2, H / 2, W * 1.4, H * 1.25, velo * 0.8); pon(halo('#04010c'), cx, pie, 170 * G.k, 34 * G.k, 0.8 * velo * (antes ? 1 - 0.55 * tramo(t, 1.05, 3.3) - junta : tramo(t, T.cae, T.suelo)));
        // energía: cada una con su estela
        const espiral = (p, u) => { const r = p.r * (1 - Math.pow(u, 1.7)), a = p.a + p.g * u * u; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.96]; };
        suma(true); for (const p of Z) { const u = p.t / p.d, [x, y] = espiral(p, u), a = Math.min(1, u * 5); for (const [d, s, al] of [[0.05, 0.6, 0.95], [0.12, 0.42, 0.5]]) { const [x0, y0] = espiral(p, Math.max(0, u - d)), l = Math.hypot(x - x0, y - y0); pon(trazo(LUZ), (x + x0) / 2, (y + y0) / 2, l * 1.15 + 6, p.s * s, a * al, Math.atan2(y - y0, x - x0)); } pon(luz(LUZ), x, y, p.s * 1.5, p.s * 1.5, a * 0.8); } suma(false);
        for (const p of Z) if (p.p) { const u = p.t / p.d, [x, y] = espiral(p, u), s = p.s * (1.25 - u * 0.5); pon(pizca(el), x, y, s, s, Math.min(1, u * 5), p.a + u * 6); }
        pintaP(false);
        if (antes) { // la forma vieja se eleva y se vuelve luz; después late entre las dos, cada vez más deprisa
          const u = o0 ? suave(tramo(t, 0, 0.5)) : 1, zoom = mez(1.3, 1, suave(tramo(t, 1.1, 2.6))) * (1 + 0.1 * tramo(t, T.late, T.junta)), esN = nVeces % 2 === 1, f = esN ? nueva : vieja, blanco = suave(tramo(t, 1.45, 2.2)), pul = nVeces ? Math.exp(-(t - ult) * 11) : 0, k = G.k * zoom * (1 + 0.1 * pul) * (1 - 0.95 * entra(junta)), salta = Math.sin(tramo(t, 0.6, 0.92) * Math.PI), py = pie - alza(t) - salta * 26 * G.k - junta * altoF(f) * G.k * 0.45;
          if (junta > 0) tapaTodo('#04010c', 0.6 * junta * junta);
          for (const x of ecos) { const s = siluetas(x.f, AUR); if (!s) continue; const v = x.t / 0.55, m = G.k * (1 + 0.75 * sale(v)), h = altoF(x.f); suma(true); g.globalAlpha = 0.5 * (1 - v) * (1 - junta); g.drawImage(s.color, cx - 128 * m, pie - alza(t) - (h * G.k) / 2 - (240 - h / 2) * m, 256 * m, 256 * m); suma(false); }
          if (o0 && t < 0.5) { suma(true); pon(luz(cla), o0.x, o0.y - 90 * o0.k, 260 * o0.k + 60, 260 * o0.k + 60, 1 - t / 0.5); suma(false); }
          cuerpo(f, o0 ? mez(o0.x, cx, u) : cx, o0 ? mez(o0.y, py, u) - Math.sin(u * Math.PI) * 30 : py, o0 ? mez(o0.k, k, u) : k * pasa(tramo(t, 0, 0.35)), { fr: Math.floor(R1 * 5) % 4 * (blanco < 0.9 ? 1 : 0), blanco, brillo: Math.max(0.25 * tramo(t, T.energia, 1.6), blanco * 0.6 + golpe * 0.4), ay: (1 + 0.05 * Math.sin(R1 * 9) * carga) * (1 - 0.13 * muelle(t - 0.92)), ax: 1 + 0.1 * muelle(t - 0.92) });
          if (junta > 0) { suma(true); const s = mez(120, 300, junta) * G.k * 0.8; pon(halo(LUZ), cx, cy, s * 2.2, s * 2.2, junta); pon(luz(cla), cx, cy, s, s, 1); pon(luz('#ffffff'), cx, cy, s * 2.6 * junta, s * 0.16, junta); pon(luz('#ffffff'), cx, cy, s * 0.12, s * 1.5 * junta, junta); suma(false); }
        } else { // la forma nueva: aparece en el aire, cae, aterriza con peso y lo celebra
          const aire = suave(1 - 0.16 * tramo(t, T.estalla, T.cae)) * 92 * G.k * (1 - Math.pow(tramo(t, T.cae, T.suelo), 2.2)), m = muelle(t - T.suelo), f0 = tramo(t, T.suelo + 0.3, T.suelo + 1.35), bote = f0 > 0 && f0 < 1 ? Math.abs(Math.sin(f0 * Math.PI * 2)) : 0, fest = t > T.suelo + 0.25 && t < T.suelo + 2.2, cayendo = t > T.cae && t < T.suelo, k = G.k * mez(0.35, 1, pasa(tramo(t, T.estalla, T.estalla + 0.3), 2.4)), blanco = 1 - tramo(dt1, 0.1, 0.36), sq = f0 > 0 && f0 < 1 ? 0.07 * (1 - bote * 2) : 0;
          cuerpo(nueva, cx, pie - aire - bote * 26 * G.k, k, { fr: fest ? 25 + (Math.floor(R1 * 9) % 4) : Math.floor(R1 * 5) % 4, fiesta: fest, blanco, brillo: 0.35 + 0.65 * Math.exp(-dt1 * 2.2), ax: 1 + 0.19 * m + sq - (cayendo ? 0.06 : 0), ay: 1 - 0.25 * m - sq + (cayendo ? 0.09 : 0) });
        }
        pintaP(true); pintaO();
        if (!antes && dt1 < 1.4) { const f = Math.exp(-Math.max(0, dt1 - 0.06) * 6), z1 = H * (1.5 + dt1); suma(true); pon(luz(LUZ), cx, cy, z1 * 1.5, z1 * 1.5, f); pon(halo(cla), cx, cy, z1, z1, f); suma(false); tapaTodo('#ffffff', (calma ? 0.4 : 1) * Math.exp(-Math.max(0, dt1 - 0.05) * 26)); suma(true); tapaTodo(LUZ, (calma ? 0.25 : 0.7) * Math.exp(-Math.max(0, dt1 - 0.05) * 7)); suma(false); }
        this.rotulos(t, junta);
      },
      rotulos(t, junta) {
        const cx = G.cx, a = tramo(t, 0.3, 0.55) * (1 - junta); if (a > 0 && t < T.estalla) ponLetra(letra(`¡${vieja.nombre} está evolucionando!`, 25, ['#ffffff', cla], { max: W - 34, sombra: 2, borde: 6.5 }), cx, G.pie + Math.max(84, H * 0.13) + Math.sin(esc.real * 2.4) * 2, a);
        if (t < T.nombre) return; const u = tramo(t, T.nombre, T.nombre + 0.2), s = mez(2.3, 1, 1 - Math.pow(1 - u, 2)); ponLetra(rotuloN(), cx, G.yN, u01(u * 1.6), s * (1 + 0.012 * Math.sin(esc.real * 3)));
        if (u >= 1) { const b = Math.exp(-(t - T.nombre - 0.2) * 5); if (b > 0.02) { suma(true); pon(halo(LUZ), cx, G.yN, W * 1.2, 150, b); suma(false); } }
        const v = tramo(t, T.nombre + 0.2, T.nombre + 0.4); ponLetra(letra(`${vieja.nombre} ha evolucionado a ${nueva.nombre}`, 15.5, '#ffffff', { peso: 700, borde: 4.5, max: W - 30 }), cx, G.yN + 37, v);
        const w = G.anP, h = 101, x0 = cx - w / 2, y0 = G.yP, p = tramo(t, T.cifras - 0.12, T.cifras + 0.1); if (p > 0) pon(hecho(['tablaevo', w, R].join('|'), w * R, h * R, (x) => { x.scale(R, R); caja(x, 1, 1, w - 2, h - 2, 17); x.fillStyle = 'rgba(14,8,32,.74)'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = con(LUZ, 0.7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.09)'; x.fillRect(16, 34.5, w - 32, 1); x.fillRect(16, 65.5, w - 32, 1); }), cx, y0 + h / 2, w, h, p);
        filas.forEach(([n, a0, b0], i) => { const t0 = T.cifras + i * 0.13, f = tramo(t, t0 - 0.05, t0 + 0.12); if (f <= 0) return; const y = y0 + 19.5 + i * 31, val = mez(a0, b0, sale(tramo(t, t0 + 0.05, t0 + 0.5))), listo = t > t0 + 0.5, dx = (1 - sale(f)) * 16; g.globalAlpha = f; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `700 14.5px ${LETRA}`; g.fillStyle = '#d9cff5'; g.fillText(n, x0 + 17 + dx, y);
          g.textAlign = 'right'; g.font = `600 15px ${LETRA}`; g.fillStyle = '#b3a6db'; g.fillText(fmt(a0), x0 + w * 0.61 + dx, y); g.fillStyle = LUZ; const fx = x0 + w * 0.67 + dx; g.beginPath(); g.moveTo(fx - 5, y - 1.3); g.lineTo(fx + 3, y - 1.3); g.lineTo(fx + 3, y - 5); g.lineTo(fx + 10, y); g.lineTo(fx + 3, y + 5); g.lineTo(fx + 3, y + 1.3); g.lineTo(fx - 5, y + 1.3); g.fill();
          const g1 = 1 + 0.25 * Math.max(0, 1 - Math.abs(t - t0 - 0.52) / 0.14); g.font = `900 ${19 * g1}px ${LETRA}`; g.fillStyle = listo ? '#8ff5a0' : '#ffffff'; g.fillText(fmt(val), x0 + w - 17 + dx, y); });
        if (t >= T.fin) ponLetra(letra('Toca para continuar', 15, '#ffffff', { peso: 700, borde: 4 }), cx, Math.min(H - 26, y0 + h + Math.max(34, H * 0.05)), 0.55 + 0.45 * Math.sin((esc.real - (esc.tFin || 0)) * 4.4 - 1));
      },
    };
  }
  // c: el Kizuna; formas de LINEAS[…].formas. Sale en el momento (o detrás de la que haya en marcha) y al cerrarse llama a «alAcabar».
  window.escenaEvolucion = function (c, formaVieja, formaNueva, alAcabar) { cola.push({ c, vieja: formaVieja, nueva: formaNueva, alAcabar, ya: true }); sigueCola(); };
  const conEscena = () => TURBO === 1 && window.MOVIL;
  // Al tocar Evolucionar sale en el momento, también con el menú abierto. La que llega sola al subir de nivel espera a que no haya nada delante (menú, tutorial, tarjeta o pantalla de vuelta).
  { const f0 = evolucionar; evolucionar = function (c) { const v = formaDe(c); f0(c); const n = formaDe(c); if (n === v || !conEscena()) return; if (S.evoPend) delete S.evoPend[c.id]; escenaEvolucion(c, v, n); }; }
  { const f0 = darExp; darExp = function (c, n) { f0(c, n); const v = S.evoPend && S.evoPend[c.id]; if (!v || !conEscena()) return; delete S.evoPend[c.id]; cola.push({ c, vieja: v, nueva: formaDe(c) }); sigueCola(); }; }
  { const f0 = pintarPanel; pintarPanel = function () { if (retiene) { sucio = true; return; } return f0.apply(this, arguments); }; }
  { const f0 = botonEvo; botonEvo = function (c) { const q = requisitosEvo(c); if (q && q.okNivel && q.okAfin && window.MOVIL) precargar([hojaHD(q.forma), rutaCuerpo(q.forma), rutaCuerpo(formaDe(c))]); return f0(c); }; } // la forma nueva, bajada antes de que haga falta
  // ---------- nacimiento ----------
  // Los huevos nacen en el cielo, por encima del combate: se ve quién es y adónde va sin parar la pelea (antes salían entre los que luchaban y no se entendía). En el jardín, si se está mirando, nacen en su nido (movil.js).
  // Con un menú, un tutorial u otra escena delante esperan su turno; si nacen varios a la vez (al volver tras horas fuera), van de uno en uno y más deprisa.
  const nacidos = []; let esperaNace = 0;
  const libreN = () => libre() && !cola.length && !document.querySelector('.desb-vuela');
  function sigueNace() { clearTimeout(esperaNace); esperaNace = 0; if (!nacidos.length) return; if (!libreN()) { esperaNace = setTimeout(sigueNace, 350); return; } abre(nace(nacidos.shift())); }
  window.nacePendiente = () => nacidos.length > 0 || hitos.length > 0;
  window.escenaHuevo = function (c, linea) { if (!conEscena() || (S.verJardin && !panelAbierto)) return false; nacidos.push({ c, linea }); if (nacidos.length > 6) nacidos.shift(); setTimeout(sigueNace, 0); return true; };
  // Sitio libre del cielo: entre los botones de arriba (y los cofres) y las barras de vida de los que luchan.
  function cielo() { const b = document.getElementById('bJardinM'), rb = b && b.offsetWidth ? b.getBoundingClientRect() : null, c = document.querySelector('#cofresM .cm'), rc = c && c.offsetWidth ? c.getBoundingClientRect() : null, m = window.geoM && window.geoM(), arr = Math.max(rb ? rb.bottom : H * 0.17, rc ? rc.bottom + 6 : 0) + 8, aba = m && m.k && !S.verJardin ? m.top - 24 * m.k : H * 0.6; return { rb, arr, alto: Math.max(190, aba - arr) }; }
  function nace(q) {
    const { c, linea } = q, f = formaDe(c), el = LINEAS[linea].elem, Q = TIPO_EVO[el], LUZ = Q.f[2], AUR = Q.f[3], cla = clara(LUZ, 0.5), ev = agenda(), T = { cae: 0.42, grieta: 1.05, rompe: 2.15, nombre: 2.45, va: 5, fin: 5.55 }, total = sumaGenes(c), nE = Math.min(5, Math.floor(total / 8)), nuevo = Object.values(E.cr).filter((x) => x.linea === linea).length === 1, tx = 74 + (nE ? 22 : 0) + (nuevo ? 22 : 0), G = {}; let espera = 0; // nuevo: el primero que tienes de su especie
    const tira = () => imagenArte(`efectos-movil/eclosion/${el}.png`), casc = () => imagenArte(`efectos-movil/eclosion/${el}-cascara.png`), arte = () => tira() && casc() && llegada(f); arte(); casc(); llegada(f); // se piden las tres
    function medidas() {
      const { rb, arr, alto } = cielo();
      G.z = Math.min(W * 0.42, (alto - tx) * 0.84, 210); G.cx = W / 2; G.pie = arr + (alto - tx - G.z) * 0.55 + G.z; G.cy = G.pie - G.z / 2; G.d = (E.equipo.includes(c.id) && origenDe(c)) || (rb ? { x: rb.left + rb.width / 2, y: rb.top + rb.height / 2 } : { x: W / 2, y: H + 40 });
    }
    return {
      fin() { if (this.t < T.nombre) nacidos.unshift(q); /* cortada (un menú, un cofre) antes de verse quién es: sale otra vez, entera */ esperaNace = setTimeout(sigueNace, 450); },
      paso(dt) {
        medidas(); const e = esc; if (panelAbierto) return true;
        if (e.t > 0.5 && e.t < T.grieta && !arte() && espera < 4) espera += dt; else e.t += dt * (nacidos.length ? 1.5 : 1); mueveP(dt); const t = e.t, { cx, cy, pie, z } = G;
        ev('cae', T.cae, () => { sonEclosion('golpecito-1', 0.5); ondea(cx, pie, LUZ, z * 0.75, 0.45, { achata: 0.25, gr: 6, a: 0.7 }); });
        ev('grieta', T.grieta, () => sonEclosion('grieta', 0.5));
        if (t > T.grieta && t < T.rompe && Math.random() < dt * 26) { const a = az(0, TAU); suelta({ x: cx + Math.cos(a) * z * 0.9, y: cy + Math.sin(a) * z * 0.9, vx: -Math.cos(a) * z * 1.5, vy: -Math.sin(a) * z * 1.5, dur: 0.5, tam: az(10, 20), tam1: 3, im: luz(LUZ), luz: 1 }); }
        ev('rompe', T.rompe, () => { sonEclosion('rotura', 0.5); ondea(cx, cy, cla, z * 1.35, 0.55, { gr: 12 }); ondea(cx, cy, LUZ, z * 1.8, 0.75, { gr: 7, t: -0.08 });
          estalla(cx, cy, 22, z * 3.4, () => ({ gr: Q.gr, bal: Q.bal, vg: Q.vg ? az(-Q.vg, Q.vg) : 0, sigue: Q.vg ? null : Q.sigue, giro: Q.vg ? az(0, TAU) : 0, im: pizca(el), tam: az(14, 30), tam1: 6, dur: az(0.7, 1.3), fr: 1.2 }));
          estalla(cx, cy, 16, z * 4, (i) => ({ gr: 90, fr: 1.6, dur: az(0.5, 1), tam: az(8, 16), im: i % 2 ? luz(cla) : estrella(LUZ), luz: 1 })); });
        ev('nombre', T.nombre, () => sonEclosion('aparicion', 0.45));
        ev('va', T.va, () => suena((ac, h) => { soplo(ac, h, 0.5, 500, 2200, 0.05); }));
        if (t > T.va && t < T.fin) { const p = G.p; if (p) suelta({ x: p.x, y: p.y, vx: az(-14, 14), vy: az(-10, 26), dur: az(0.3, 0.55), tam: p.s * 0.5, tam1: 0, im: luz(LUZ), luz: 1, a: 0.8 }); }
        ev('llega', T.fin, () => { estalla(G.d.x, G.d.y, 12, 150, (i) => ({ fr: 2, dur: az(0.3, 0.55), tam: az(8, 18), im: i % 2 ? estrella(LUZ) : luz(cla), luz: 1 })); suena((ac, h) => { nota(ac, 1047, h, 0.16, 'triangle', 0.06); nota(ac, 1568, h + 0.07, 0.3, 'triangle', 0.05); }); });
        return t > T.fin + 0.55;
      },
      pinta(t) {
        const { cx, cy, pie, z } = G, v = sale(tramo(t, 0, 0.3)), roto = t >= T.rompe, d1 = t - T.rompe, carga = tramo(t, T.grieta, T.rompe), va = suave(tramo(t, T.va, T.fin)), queda = 1 - tramo(t, T.va, T.va + 0.3), hala = roto ? 0.35 + 0.65 * Math.exp(-d1 * 1.6) : 0.2 + 0.5 * carga;
        pon(halo('#070312'), cx, cy + 14, z * 3.3, z * 3.3, 0.85 * v * queda); suma(true); pon(halo(AUR), cx, cy, z * 2.3, z * 2.3, hala * v * queda); pon(rayos(LUZ, 15, 1), cx, cy, z * 3.1, z * 3.1, (roto ? 0.28 + 0.6 * Math.exp(-d1 * 2) : 0.45 * carga) * queda, esc.real * 0.45); suma(false); pintaP(false);
        if (!roto) {
          const im = tira(); if (im) { const sz = im.naturalHeight, cae = 1 - tramo(t, 0, T.cae), m = muelle(t - T.cae), golpe = Math.max(0, Math.sin((t - 0.7) * 7.5)) * tramo(t, 0.65, 0.8), ag = Math.sin(esc.real * 34) * (0.035 + 0.085 * carga) * golpe;
            g.save(); fino(true); g.globalAlpha = v; g.translate(cx, pie - cae * cae * z * 0.8); g.rotate(ag); g.scale(1 + 0.12 * m, 1 - 0.15 * m); g.drawImage(im, Math.min(6, Math.floor(carga * 7)) * sz, 0, sz, sz, -z / 2, -z * 0.953, z, z); g.restore(); fino(false); }
        } else {
          pon(casc(), cx, pie - z * 0.453, z, z, 1 - tramo(d1, 0.7, 1.2));
          const q0 = fuente(f), s = siluetas(f, AUR), k = ((z * 1.02) / altoF(f)) * mez(0.3, 1, pasa(tramo(d1, 0, 0.32), 2.2)) * mez(1, 0.14, va), d2 = Math.max(0, d1 - 0.42), bote = Math.abs(Math.sin(d2 * 5.2)) * Math.exp(-d2 * 0.7) * z * 0.13, x = mez(cx, G.d.x, va), y = mez(pie - bote, G.d.y + 256 * k * 0.3, va) - Math.sin(va * Math.PI) * z * 0.3, zz = 256 * k, blanco = 1 - tramo(d1, 0.14, 0.46);
          G.p = { x, y: y - zz * 0.4, s: zz * 0.6 };
          if (t < T.fin) { if (q0 && s) { const c0 = q0.c, fr = q0.fija ? 0 : d1 > 0.42 && d1 < 2.6 ? 25 + (Math.floor(esc.real * 9) % 4) : Math.floor(esc.real * 5) % 4, X = x - zz / 2, Y = y - zz * (240 / 256); g.globalAlpha = 0.5; g.drawImage(s.aura, X - (40 * zz) / 256, Y - (40 * zz) / 256, (336 * zz) / 256, (336 * zz) / 256); fino(true); g.globalAlpha = 1; g.drawImage(q0.im, (fr % 16) * c0, (fr >> 4) * c0, c0, c0, X, Y, zz, zz); if (blanco > 0) { g.globalAlpha = blanco; g.drawImage(s.blanca, X, Y, zz, zz); } fino(false); }
            else { g.save(); pintarCriatura(g, f, x, y, 0.6, esc.real, { anim: null, e: zz / 95, blanco: blanco > 0.5 }); g.restore(); base(); } }
          if (d1 < 0.8) { const u = Math.exp(-d1 * 7); suma(true); pon(luz(cla), cx, cy, z * (2.6 + d1 * 3), z * (2.6 + d1 * 3), u); pon(halo(cla), cx, cy, z * 3, z * 3, u * 0.8); suma(false); }
          const u = tramo(t, T.nombre, T.nombre + 0.2), w = tramo(t, T.nombre + 0.14, T.nombre + 0.32); if (u > 0 && queda > 0) { ponLetra(letra(f.nombre, 32, ['#ffffff', LUZ], { max: W * 0.8, sombra: 2, borde: 7 }), cx, pie + 25, u01(u * 1.6) * queda, mez(1.7, 1, sale(u)));
            ponLetra(letra(`${c.sexo === 'M' ? '♂' : '♀'} · nv. ${c.nivel} · genes ${total}${c.mut ? ` · mutación ✦${c.mut}` : ''}`, 14.5, '#ffffff', { peso: 700, borde: 4.5, max: W - 30 }), cx, pie + 52, w * queda); if (nE) ponLetra(letra('★'.repeat(nE), 17, ['#fff2b0', '#ffc02e'], { borde: 4.5 }), cx, pie + 74, w * queda, mez(1.5, 1, sale(w)));
            if (nuevo) { const n1 = tramo(t, T.nombre + 0.4, T.nombre + 0.6); ponLetra(letra('¡Nuevo en la Kizunadex!', 15.5, ['#fff2b0', '#ffc02e'], { peso: 800, borde: 4.5 }), cx, pie + (nE ? 97 : 75), n1 * queda, mez(1.6, 1, sale(n1))); } }
        }
        pintaP(true); pintaO();
      },
    };
  }
  // ---------- acto completado y dificultad nueva ----------
  // Cartel en el cielo con lo ganado, sin parar el combate (antes solo salía un aviso pequeño abajo, también al abrirse Difícil).
  const hitos = []; let esperaHito = 0;
  function sigueHito() { clearTimeout(esperaHito); esperaHito = 0; if (!hitos.length) return; if (!libreN()) { esperaHito = setTimeout(sigueHito, 350); return; } abre(hito(hitos.shift())); }
  { const f0 = premioFase; premioFase = function (d) {
    const oro = E.oro, m0 = E.difMax || 0, exp = Math.round(200 * nivelProf(d) * (1 + 0.25 * mej('exp_acto'))), r = f0(d); if (!conEscena() || (d + 1) % PLANTAS_POR_ZONA || d > FIN_DIF) return r;
    const a = Math.floor(d / PLANTAS_POR_ZONA), fin = d === FIN_DIF, abierta = E.difMax > m0 ? DIFS[E.difMax] : null, todo = fin && E.dif === DIFS.length - 1; if (hitos.length > 1) hitos.shift();
    hitos.push({ tit: todo ? '¡Has completado Kizuna!' : fin ? `¡${DIFS[E.dif].n} completado!` : `¡Acto ${a + 1} completado!`, sub: todo ? 'Las cuatro dificultades, de principio a fin' : ZONAS[a].nombre, oro: E.oro - oro, exp, col: abierta ? abierta.col : '#ffc83d',
      sig: todo ? 'Gracias por jugar' : abierta ? `Se abre ${abierta.n}` : fin ? '' : `Ahora: ${ZONAS[a + 1].nombre}`, pie: abierta ? [`25 Kizuna nuevos${E.difMax === 1 ? ', las Mazmorras y los cuatro iniciales' : ''}`, 'Entra tocando su nombre en el Mapa'] : null, gran: fin });
    setTimeout(sigueHito, 900); return r; }; } // cuando ya ha caído el jefe
  function hito(q) {
    const col = q.col, cla = clara(col, 0.5), ev = agenda(), T = { golpe: 0.3, sub: 0.55, premio: 0.85, sig: 1.45, pie: 1.8, va: q.gran ? 6 : 3.7 }, G = {}, cae = () => ({ gr: 620, fr: 0.6, vg: az(-7, 7), dur: az(1.1, 1.8), tam: az(13, 22), tam1: 10 });
    return {
      fin() { if (this.t < T.pie) hitos.unshift(q); esperaHito = setTimeout(sigueHito, 450); },
      paso(dt) {
        const e = esc; if (panelAbierto) return true; e.t += dt; mueveP(dt); const t = e.t, c = cielo(), alto = q.gran ? 206 : 138; G.y = c.arr + Math.max(0, (c.alto - alto) * 0.42) + 26; const y = G.y;
        ev('golpe', T.golpe, () => { tiembla(q.gran ? 11 : 6); ondea(W / 2, y, cla, W * 0.75, 0.6, { achata: 0.42, gr: 13 }); ondea(W / 2, y, col, W * 1.05, 0.85, { achata: 0.42, gr: 8, t: -0.08 }); estalla(W / 2, y, q.gran ? 34 : 22, W * 1.1, (i) => ({ gr: 130, fr: 1.5, dur: az(0.7, 1.4), tam: az(9, 22), im: i % 2 ? luz(i % 4 ? col : cla) : estrella(cla), luz: 1, vg: az(-3, 3) }));
          suena((ac, h) => { soplo(ac, h, 0.4, 2400, 240, 0.2); nota(ac, 131, h, 0.4, 'sine', 0.2, 52); (q.gran ? [[0, 0], [2, 0.12], [3, 0.24], [5, 0.36], [3, 0.52], [5, 0.64], [7, 0.8]] : [[0, 0], [2, 0.1], [3, 0.2], [5, 0.32]]).forEach(([k, d]) => { nota(ac, ESCALA[k], h + d, 0.24, 'triangle', 0.1); nota(ac, ESCALA[k] / 2, h + d, 0.22, 'square', 0.02); }); [262, 523, 659, 784].forEach((f) => nota(ac, f, h + (q.gran ? 0.82 : 0.34), 1.1, 'triangle', 0.045)); }); });
        ev('premio', T.premio, () => { const m = imagenArte(ICO_SVG.moneda); if (m) estalla(W / 2, y + 60, q.gran ? 22 : 13, 210, () => Object.assign(cae(), { im: m, sube: 230 })); suena((ac, h) => { for (let k = 0; k < 6; k++) nota(ac, ESCALA[4 + k], h + k * 0.05, 0.07, 'triangle', 0.035); }); });
        ev('sig', T.sig, () => { if (q.pie) { tiembla(7); ondea(W / 2, y + 100, col, W * 0.8, 0.6, { achata: 0.35, gr: 11 }); estalla(W / 2, y + 100, 20, W, () => ({ gr: 90, fr: 1.6, dur: az(0.6, 1.1), tam: az(8, 18), im: luz(col), luz: 1 })); } });
        return t > T.va + 0.4;
      },
      pinta(t) {
        const y = G.y, x = W / 2, va = 1 - tramo(t, T.va, T.va + 0.38), v = sale(tramo(t, 0, 0.3)) * va, u = tramo(t, 0.05, T.golpe), z = Math.min(W, 520), sube = (1 - va) * -26, de = (a) => tramo(t, a, a + 0.18) * va, pasa1 = (a) => mez(1.5, 1, sale(tramo(t, a, a + 0.18)));
        pon(halo('#070312'), x, y + 44, W * 1.7, (q.gran ? 520 : 400), 0.92 * v); suma(true); pon(halo(col), x, y, z * 1.25, z * 0.7, 0.4 * v); pon(rayos(col, 15, 1), x, y, z * 1.25, z * 1.25, 0.5 * v * tramo(t, T.golpe, T.golpe + 0.2), esc.real * 0.3); suma(false); pintaP(false);
        if (u > 0) ponLetra(letra(q.tit, 38, [clara(col, 0.72), col], { max: W * 0.9, sombra: 3, borde: 8.5 }), x, y + sube, u * va, mez(2.4, 1, u * u) * (1 + 0.05 * muelle(t - T.golpe)));
        ponLetra(letra(q.sub, 16, '#ffffff', { peso: 700, borde: 5, max: W - 36 }), x, y + 33 + sube, de(T.sub));
        const p = de(T.premio); if (p > 0) { const m = pildora(`+${fmt(q.oro)}`, '#8a6420', '#5a3c0e', '#ffe28a', 'oro'), e = letra(`+${fmt(q.exp)} exp.`, 15.5, '#a8e6ff', { peso: 800, borde: 4.5 }), an = m._w + 8 + e._w, k = pasa1(T.premio); ponLetra(m, x - an / 2 + m._w / 2, y + 66 + sube, p, k); ponLetra(e, x + an / 2 - e._w / 2, y + 66 + sube, p, k); }
        if (q.sig) ponLetra(q.pie ? letra(q.sig, 27, [clara(col, 0.6), col], { max: W - 40, sombra: 2, borde: 6.5 }) : letra(q.sig, 15.5, '#e6dcff', { peso: 700, borde: 4.5, max: W - 40 }), x, y + (q.pie ? 107 : 97) + sube, de(T.sig), pasa1(T.sig));
        if (q.pie) q.pie.forEach((l, i) => ponLetra(letra(l, 14.5, i ? '#ffe28a' : '#ffffff', { peso: 700, borde: 4.5, max: W - 30 }), x, y + 136 + i * 22 + sube, de(T.pie + i * 0.35)));
        pintaP(true); pintaO();
      },
    };
  }
})();
