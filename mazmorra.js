const elige = (l) => l[(Math.random() * l.length) | 0];
// Mazmorra en rejilla que se explora sala a sala, y automapa isométrico de líneas translúcidas.

const MW = 7, MH = 5;
const DIRS = { n: [0, -1, 's'], s: [0, 1, 'n'], e: [1, 0, 'o'], o: [-1, 0, 'e'] };
const clave = (x, y) => x + ',' + y;
const celdaEn = (m, p) => m.celdas[clave(p.x, p.y)];

function distancias(m, desde, soloVistas) {
  const d = { [clave(desde.x, desde.y)]: 0 }, cola = [desde], previo = {};
  while (cola.length) {
    const c = cola.shift(), cel = celdaEn(m, c);
    for (const k in cel.p) {
      const nx = c.x + DIRS[k][0], ny = c.y + DIRS[k][1], kk = clave(nx, ny);
      if (kk in d) continue;
      d[kk] = d[clave(c.x, c.y)] + 1; previo[kk] = c;
      if (!soloVistas || m.celdas[kk].visto) cola.push({ x: nx, y: ny });
    }
  }
  return { d, previo };
}

let salasTope = 99; /* tras una derrota, la fase se rehace con 10 salas como mucho (juego.js) */
function generarMazmorra(prof) {
  const total = Math.min(salasTope, Math.round(Math.min(28, 14 + Math.floor(prof / 2)) * (1 - 0.6 * (typeof arranque === 'function' ? arranque() : 0)))), celdas = {}; // el primer acto empieza con fases cortas // más salas por fase: más enemigos antes de cada jefe
  const nueva = (x, y) => (celdas[clave(x, y)] = { x, y, tipo: 'combate', visto: false, hecho: false, p: {}, w: 0.22 + Math.random() * 0.18, h: 0.22 + Math.random() * 0.18, f: elige(['rect', 'rect', 'redonda', 'oct']) });
  const ini = nueva((Math.random() * MW) | 0, (Math.random() * MH) | 0), lista = [ini];
  let cuenta = 1;
  while (cuenta < total && lista.length) {
    const i = Math.random() < 0.7 ? lista.length - 1 : (Math.random() * lista.length) | 0, c = lista[i];
    const libres = Object.keys(DIRS).filter((k) => { const nx = c.x + DIRS[k][0], ny = c.y + DIRS[k][1]; return nx >= 0 && ny >= 0 && nx < MW && ny < MH && !celdas[clave(nx, ny)]; });
    if (!libres.length) { lista.splice(i, 1); continue; }
    const k = libres[(Math.random() * libres.length) | 0], v = nueva(c.x + DIRS[k][0], c.y + DIRS[k][1]);
    c.p[k] = true; v.p[DIRS[k][2]] = true; lista.push(v); cuenta++;
  }
  const m = { prof, celdas, pos: { x: ini.x, y: ini.y }, jefeHecho: false };
  const { d } = distancias(m, ini);
  let lejos = ini;
  for (const k in celdas) if (d[k] > d[clave(lejos.x, lejos.y)]) lejos = celdas[k];
  let cofres = 0;
  for (const k in celdas) {
    const c = celdas[k];
    if (c === ini) { c.tipo = 'inicio'; c.visto = c.hecho = true; }
    else if (c === lejos) { c.tipo = 'jefe'; c.w = c.h = 0.42; c.f = 'oct'; }
    else { const r = Math.random(); }
  }
  return m;
}

// Camino (lista de celdas) hasta la sala sin explorar más cercana, pasando solo por salas ya vistas.
function rutaSiguiente(m) {
  const { d, previo } = distancias(m, m.pos, true);
  let mejor = null;
  for (const k in d) if (!m.celdas[k].visto && (!mejor || d[k] < d[mejor])) mejor = k;
  if (!mejor) return null;
  const ruta = [];
  for (let c = m.celdas[mejor]; c.x !== m.pos.x || c.y !== m.pos.y; c = previo[clave(c.x, c.y)]) ruta.unshift({ x: c.x, y: c.y });
  return ruta;
}

// Automapa: vista cenital centrada en el grupo y girada para que el rumbo apunte a la derecha (como avanza la escena).
function pintarMinimapa(g, m, ox, oy, e, t, centro, ang, marca, grande) {
  const u = 26 * e, C = 0.09, OCT = [-0.6, -1, 0.6, -1, 1, -0.6, 1, 0.6, 0.6, 1, -0.6, 1, -1, 0.6, -1, -0.6];
  g.save();
  if (!grande) { g.beginPath(); g.arc(ox, oy, 62, 0, 6.2832); g.fillStyle = 'rgba(12,10,24,.5)'; g.fill(); g.strokeStyle = 'rgba(245,228,170,.55)'; g.lineWidth = 1.5; g.stroke(); g.clip(); }
  g.translate(ox, oy); g.rotate(-ang); g.translate(-centro.x * u, -centro.y * u);
  g.lineWidth = Math.max(1, e); g.lineCap = 'round'; g.lineJoin = 'round';
  const seg = (x0, y0, x1, y1) => { g.moveTo(x0 * u, y0 * u); g.lineTo(x1 * u, y1 * u); };
  for (const k in m.celdas) {
    const c = m.celdas[k], x = c.x, y = c.y;
    if (!c.visto) {
      if (Object.keys(c.p).some((q) => m.celdas[clave(x + DIRS[q][0], y + DIRS[q][1])].visto)) { g.fillStyle = 'rgba(240,220,160,.4)'; g.fillRect(x * u - 2 * e, y * u - 2 * e, 4 * e, 4 * e); }
      continue;
    }
    const rw = c.w || 0.36, rh = c.h || 0.36, aqui = Math.round(marca.x) === x && Math.round(marca.y) === y;
    g.beginPath();
    if (c.f === 'redonda') g.ellipse(x * u, y * u, rw * u, rh * u, 0, 0, 6.2832);
    else if (c.f === 'oct') { for (let i = 0; i < 16; i += 2) g[i ? 'lineTo' : 'moveTo']((x + OCT[i] * rw) * u, (y + OCT[i + 1] * rh) * u); g.closePath(); }
    else g.rect((x - rw) * u, (y - rh) * u, rw * 2 * u, rh * 2 * u);
    g.fillStyle = aqui ? 'rgba(255,240,180,.35)' : 'rgba(60,50,90,.45)'; g.fill();
    g.strokeStyle = 'rgba(245,228,170,.9)'; g.stroke();
    g.beginPath();
    for (const q in c.p) {
      const [dx, dy] = DIRS[q], nb = m.celdas[clave(x + dx, y + dy)];
      if (!(q === 'e' || q === 's' || !nb.visto)) continue;
      const r0 = dx ? rw : rh, r1 = nb.visto ? (dx ? nb.w || 0.36 : nb.h || 0.36) : 0.3;
      for (const s of [-C, C]) dx ? seg(x + dx * r0, y + s, x + dx * (1 - r1), y + s) : seg(x + s, y + dy * r0, x + s, y + dy * (1 - r1));
    }
    g.stroke();
    const col = { jefe: '#ff5a4a', cofre: '#ffd23d', fuente: '#5cc8ff', inicio: '#7be07b' }[c.tipo];
    if (col) { g.fillStyle = col; g.globalAlpha = c.hecho && c.tipo !== 'inicio' ? 0.45 : 1; g.fillRect(x * u - 2 * e, y * u - 2 * e, 4 * e, 4 * e); g.globalAlpha = 1; }
  }
  // Flecha del grupo, apuntando al rumbo.
  g.translate(marca.x * u, marca.y * u); g.rotate(S.ang);
  g.fillStyle = Math.sin(t * 8) > 0 ? '#ffffff' : '#7fd4ff'; g.beginPath(); g.moveTo(7 * e, 0); g.lineTo(-4 * e, -4.5 * e); g.lineTo(-2 * e, 0); g.lineTo(-4 * e, 4.5 * e); g.closePath(); g.fill();
  g.restore();
}
