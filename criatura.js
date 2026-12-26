// Dibujo procedural de criaturas: cuerpo de gelatina (elipsoide) con rasgos colocados en 3D y proyectados
// según el ángulo de giro (yaw). 0 = de frente a la cámara, +PI/2 = mirando a la derecha.
// Se pinta en un lienzo pequeño, se endurecen los bordes y se añade un contorno de 1 píxel (aspecto pixel art).

const SPR = 112, SPR_BASE = 100;
const lienzoSpr = document.createElement('canvas');
lienzoSpr.width = lienzoSpr.height = SPR;
const gs = lienzoSpr.getContext('2d', { willReadFrequently: true });
const TINTA = '#1a1420';

function tono(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f <= 1) { r *= f; g *= f; b *= f; } else { const k = f - 1; r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
function elip(g, x, y, rx, ry, col, rot) {
  if (rx <= 0 || ry <= 0) return;
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); g.fill();
}
function poli(g, p, col) {
  g.fillStyle = col; g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath(); g.fill();
}
function trazo(g, p, col, ancho) {
  g.strokeStyle = col; g.lineWidth = ancho || 1; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}
function llama(g, x, y, h, t, c1, c2) {
  const fl = Math.sin(t * 11) * 0.9;
  g.fillStyle = c1; g.beginPath(); g.moveTo(x - h * 0.5, y);
  g.quadraticCurveTo(x - h * 0.65, y - h * 0.55, x + fl * 0.7, y - h * 1.3);
  g.quadraticCurveTo(x + h * 0.65, y - h * 0.55, x + h * 0.5, y); g.closePath(); g.fill();
  g.fillStyle = c2; g.beginPath(); g.moveTo(x - h * 0.25, y);
  g.quadraticCurveTo(x - h * 0.32, y - h * 0.3, x - fl * 0.4, y - h * 0.72);
  g.quadraticCurveTo(x + h * 0.32, y - h * 0.3, x + h * 0.25, y); g.closePath(); g.fill();
}

// Bordes duros + contorno. blanco = destello (toda la figura en blanco).
function rematar(colLinea, blanco) {
  const im = gs.getImageData(0, 0, SPR, SPR), d = im.data, n = SPR * SPR, m = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const a = d[i * 4 + 3] >= 110; m[i] = a ? 1 : 0; d[i * 4 + 3] = a ? 255 : 0;
    if (a && blanco) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255;
  }
  const c = parseInt(colLinea.slice(1), 16), r = c >> 16, g2 = (c >> 8) & 255, b = c & 255;
  for (let y = 1; y < SPR - 1; y++) for (let x = 1; x < SPR - 1; x++) {
    const i = y * SPR + x;
    if (!m[i] && (m[i - 1] || m[i + 1] || m[i - SPR] || m[i + SPR])) { const k = i * 4; d[k] = r; d[k + 1] = g2; d[k + 2] = b; d[k + 3] = 255; }
  }
  gs.putImageData(im, 0, 0);
}
function volcar(dest, px, py, o) {
  const e = o.esc || 1;
  if (o.alfa != null) dest.globalAlpha = o.alfa;
  dest.drawImage(lienzoSpr, Math.round(px - (SPR / 2) * e), Math.round(py - SPR_BASE * e), SPR * e, SPR * e);
  dest.globalAlpha = 1;
}
const lineaDe = (f) => { const n = parseInt(f.col.slice(1), 16); const h = (v) => ((v * 0.3) | 0).toString(16).padStart(2, '0'); return '#' + h(n >> 16) + h((n >> 8) & 255) + h(n & 255); };

function cuerpo(g, tipo, cx, cy, w, b, t) {
  if (tipo === 'gota' || tipo === 'llama') { const px = tipo === 'llama' ? cx + Math.sin(t * 6) * w * 0.25 : cx, py = cy - b * 1.3;
    g.moveTo(px, py); g.quadraticCurveTo(cx + w * 1.05, cy - b * 0.35, cx + w, cy + b * 0.1); g.ellipse(cx, cy + b * 0.1, w, b * 0.9, 0, 0, Math.PI); g.quadraticCurveTo(cx - w * 1.05, cy - b * 0.35, px, py); }
  else if (tipo === 'pera') { g.moveTo(cx + w * 1.08, cy + b * 0.15); g.ellipse(cx, cy + b * 0.15, w * 1.08, b * 0.85, 0, 0, Math.PI); g.ellipse(cx, cy + b * 0.15, w * 0.82, b * 1.15, 0, Math.PI, 2 * Math.PI); }
  else if (tipo === 'caja') g.roundRect(cx - w, cy - b, w * 2, b * 2, Math.min(w, b) * 0.6);
  else g.ellipse(cx, cy, w, b, 0, 0, 6.2832);
}
function luzEspera(g, f, px, py, t) { const L = LINEAS[f._linea.replace('~', '')], el = ELEMENTOS[L ? L.elem : 'fisico'], r = 24 + Math.sin(t * 7) * 3, y = py - 26; g.save(); const q = g.createRadialGradient(px, y, 1, px, y, r); q.addColorStop(0, '#ffffffcc'); q.addColorStop(0.35, el.claro + '99'); q.addColorStop(1, el.color + '00'); g.fillStyle = q; g.fillRect(px - r, y - r, r * 2, r * 2); g.restore(); }
function pintarCriatura(dest, f, px, py, yaw, t, o) {
  o = o || {};
  if (f._img && f._img.complete && f._img.naturalWidth) return pintarSprite(dest, f, px, py, yaw, t, o);
  if (window.MOVIL && 'anim' in o && f._linea && pintarSpriteMovil(dest, f, px, py, yaw, t, o)) return; /* móvil: la hoja buena no espera a que llegue el dibujo pequeño */
  if (window.MOVIL && f._linea) { if ('anim' in o) luzEspera(dest, f, px, py, t); return; } /* aún no ha bajado: una luz de su color hasta que aparece, nunca otro bicho */
  const g = gs; g.clearRect(0, 0, SPR, SPR);
  const cs = Math.cos(yaw), sn = Math.sin(yaw), fase = o.fase || 0, ko = o.anim === 'ko';
  const K = o.k || 1;
  let sy = 1 + Math.sin(t * 3 + fase) * 0.04, salto = 0;
  if (o.anim === 'andar') { const s = Math.abs(Math.sin(t * 7 + fase)); salto = s * 3 * K; sy = 0.88 + s * 0.2; }
  else if (o.anim === 'festejo') { const s = Math.abs(Math.sin(t * 9 + fase)); salto = s * 5 * K; sy = 0.88 + s * 0.22; }
  else if (o.anim === 'ataque') sy = 1.12;
  else if (ko) sy = 0.42;
  const sx = 1 / Math.sqrt(sy), R0 = f.t * K, TO = f.torso || 0, R = TO ? R0 * 0.72 : R0;
  const a = R * f.rx * sx, c = R * f.rz * sx, b = R * f.ry * sy, w = Math.hypot(a * cs, c * sn);
  const Q = f.plan === 'cuadrupedo', ta = Q ? R0 * 0.62 * sx : TO ? R0 * 0.8 * f.rx * sx : a, tc = Q ? R0 * 1.05 * TO * sx : TO ? R0 * 0.75 * sx : c, tb = Q ? R0 * 0.5 * sy : TO ? R0 * TO * 0.62 * sy : b, tw = Math.hypot(ta * cs, tc * sn);
  const pierna = TO && f.pies ? R0 * (Q ? 0.42 : 0.32) * TO : 0;
  const cx = SPR / 2, tcy = SPR_BASE - (f.pies ? 1.5 * K : 0) - pierna - tb - salto, cy = Q ? tcy - tb * 0.6 - b * 0.35 : TO ? tcy - tb * 0.7 - b * 0.7 : tcy, HX = Q ? tc * 0.95 * sn : 0;
  const Pb = (x, y, z) => ({ x: cx + x * cs + z * sn, y: tcy - y, d: z * cs - x * sn });
  const P = (x, y, z) => ({ x: cx + x * cs + z * sn, y: cy - y, d: z * cs - x * sn });
  const sup = (x, y) => c * Math.sqrt(Math.max(0, 1 - (x * x) / (a * a) - (y * y) / (b * b)));
  const cara = (x, y, z) => { const nx = x / (a * a), ny = y / (b * b), nz = z / (c * c); return (nz * cs - nx * sn) / Math.hypot(nx, ny, nz); };
  const osc = tono(f.col, 0.82), lin = lineaDe(f), lado = sn >= 0 ? 1 : -1;

  const cola = () => {
    const q = f.cola; if (!q) return;
    const p0 = Pb(0, -tb * 0.35, -tc * 0.85), L = R0 * q.tam * (TO ? 0.85 : 1);
    const tx = p0.x - sn * L * 0.95 + (1 - Math.abs(sn)) * L * 0.7, ty = p0.y - L * 0.5 + Math.sin(t * 4 + fase) * 0.8;
    g.strokeStyle = osc; g.lineWidth = Math.max(1.6, R * 0.17); g.lineCap = 'round';
    g.beginPath(); g.moveTo(p0.x, p0.y); g.quadraticCurveTo((p0.x + tx) / 2, p0.y + 2, tx, ty); g.stroke();
    if (q.tipo === 'llama') llama(g, tx, ty + 1.5, L * 0.55, t + fase, q.c1, q.c2);
    else if (q.tipo === 'bola') elip(g, tx, ty, L * 0.32, L * 0.32, q.c1);
    else if (q.tipo === 'hoja') elip(g, tx, ty - 1, L * 0.52, L * 0.26, q.c1, -0.7 * lado);
    else if (q.tipo === 'aleta') poli(g, [tx + lado * 1, ty + 1, tx - lado * L * 0.5, ty - L * 0.55, tx - lado * L * 0.55, ty + L * 0.45], q.c1);
    else if (q.tipo === 'rayo') trazo(g, [tx, ty, tx - lado * L * 0.3, ty - L * 0.35, tx + lado * L * 0.1, ty - L * 0.45, tx - lado * L * 0.25, ty - L * 0.85], q.c1, 1.8);
  };
  const orejas = () => {
    const q = f.orejas; if (!q) return;
    for (const s of [-1, 1]) {
      const p = P(s * a * 0.55, b * 0.72, 0), h = R * q.tam, k = s * cs;
      if (q.tipo === 'punta') { poli(g, [p.x - h * 0.42, p.y + 2, p.x + k * h * 0.45, p.y - h, p.x + h * 0.42, p.y + 2], f.col); poli(g, [p.x - h * 0.18, p.y + 1, p.x + k * h * 0.38, p.y - h * 0.6, p.x + h * 0.18, p.y + 1], f.col2); }
      else if (q.tipo === 'larga') elip(g, p.x + k * h * 0.4, p.y - h * 0.1, h * 0.26, h * 0.72, q.c1 || f.col, k * 0.95);
      else if (q.tipo === 'antena') {
        const ex = p.x + k * h * 0.25, ey = p.y - h * 0.75;
        trazo(g, [p.x, p.y + 1, ex, ey], osc, 1.5);
        if (q.ojo) { elip(g, ex, ey, 2.4 * K, 2.4 * K, '#fff'); if (ko) trazo(g, [ex - K, ey - K, ex + K, ey + K], TINTA, 1); else elip(g, ex + sn * 0.9 * K, ey + 0.3, 1.2 * K, 1.4 * K, TINTA); }
        else elip(g, ex, ey, 1.6, 1.6, f.col3);
      }
    }
  };
  const cuernos = () => {
    const q = f.cuernos; if (!q) return;
    for (const s of [-1, 1]) { const p = P(s * a * 0.5, b * 0.8, c * 0.1), h = R * q.tam * 0.62; poli(g, [p.x - h * 0.32, p.y + 1.5, p.x + s * cs * h * 0.55, p.y - h, p.x + h * 0.32, p.y + 1.5], q.c1); }
  };
  const top = P(0, b * 0.93, 0);
  const crestaAntes = () => {
    const q = f.cresta; if (!q) return;
    const h = R * q.tam, vai = Math.sin(t * 3 + fase) * 0.12;
    if (q.tipo === 'llama') llama(g, top.x, top.y + 2.5, h * 0.75, t + fase, q.c1, q.c2);
    else if (q.tipo === 'hoja') {
      trazo(g, [top.x, top.y + 1, top.x, top.y - h * 0.45], q.c1, 1.4);
      elip(g, top.x - h * 0.36, top.y - h * 0.62, h * 0.44, h * 0.21, q.c1, 0.55 + vai);
      elip(g, top.x + h * 0.36, top.y - h * 0.62, h * 0.44, h * 0.21, q.c2 || q.c1, -0.55 - vai);
    } else if (q.tipo === 'flor') {
      const fy = top.y - h * 0.45;
      for (let i = 0; i < 5; i++) { const an = i * 1.2566 + t * 0.6; elip(g, top.x + Math.cos(an) * h * 0.34, fy + Math.sin(an) * h * 0.3, h * 0.24, h * 0.22, q.c1); }
      elip(g, top.x, fy, h * 0.2, h * 0.18, q.c2);
    } else if (q.tipo === 'gota') {
      g.fillStyle = q.c1; g.beginPath(); g.moveTo(top.x + vai * 6, top.y - h);
      g.quadraticCurveTo(top.x + h * 0.55, top.y - h * 0.1, top.x, top.y + 2); g.quadraticCurveTo(top.x - h * 0.55, top.y - h * 0.1, top.x + vai * 6, top.y - h); g.fill();
    } else if (q.tipo === 'rayo') {
      trazo(g, [top.x, top.y + 1, top.x + 1.6, top.y - h * 0.35, top.x - 1.2, top.y - h * 0.55, top.x + 1, top.y - h * 0.95], q.c1, 1.5);
      elip(g, top.x + 1, top.y - h * 0.95, 1.7, 1.7, Math.sin(t * 9 + fase) > 0 ? '#fff' : q.c1);
    } else if (q.tipo === 'puas') {
      const n = q.n || 3;
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : i / (n - 1), z = c * (0.45 - u * 1.1), y = b * Math.sqrt(Math.max(0.05, 1 - (z * z) / (c * c))) * 0.93;
        const p = P(0, y, z), hh = h * (0.5 + 0.25 * Math.sin(u * 3.14));
        poli(g, [p.x - h * 0.24, p.y + 2, p.x - sn * hh * 0.3, p.y - hh, p.x + h * 0.24, p.y + 2], q.c1);
      }
    }
  };
  const crestaDespues = () => {
    const q = f.cresta; if (!q) return;
    if (q.tipo === 'seta') {
      const rx = w * 1.32 * q.tam, ry = b * 0.8 * q.tam, y0 = cy - b * 0.38;
      g.fillStyle = q.c1; g.beginPath(); g.ellipse(cx, y0, rx, ry, 0, Math.PI, 0); g.closePath(); g.fill();
      elip(g, cx, y0, rx, Math.max(1, ry * 0.16), tono(q.c1, 0.68));
      for (let i = 0; i < 5; i++) { const an = i * 1.2566 + yaw, k = Math.cos(an); if (k > 0.15) elip(g, cx + Math.sin(an) * rx * 0.68, y0 - ry * (0.32 + 0.26 * (i % 2)), R * 0.17 * k, R * 0.15, '#fff'); }
      elip(g, cx, y0 - ry * 0.82, R * 0.16, R * 0.11, '#fff');
    } else if (q.tipo === 'nube') {
      const pu = [];
      for (let i = 0; i < 5; i++) { const an = i * 1.2566 + yaw; pu.push({ x: cx + Math.sin(an) * w * 0.72, y: cy - b * 0.72 - (i % 2) * 1.6, d: Math.cos(an) }); }
      pu.sort((p, r) => p.d - r.d);
      for (const p of pu) elip(g, p.x, p.y, R * 0.44 * q.tam, R * 0.4 * q.tam, p.d < 0 ? tono(q.c1, 0.88) : q.c1);
      elip(g, cx, cy - b * 0.95, R * 0.5 * q.tam, R * 0.42 * q.tam, q.c1);
    }
  };
  const brazo = (s) => {
    const q = f.brazos; if (!q || Q) return;
    const p = Pb(s * ta * 0.95, -tb * 0.12, tc * 0.2), k = p.x >= cx ? 1 : -1, tm = (q.tam || 1) * (TO ? 1.25 : 1);
    const mov = o.anim === 'andar' ? Math.sin(t * 7 + fase + s) : o.anim === 'ataque' ? -1.5 : 0;
    if (q.tipo === 'munon' || q.tipo === 'garra') {
      elip(g, p.x + k * 0.6, p.y + mov, R * 0.2 * tm, R * 0.28 * tm, osc);
      if (q.tipo === 'garra') { g.fillStyle = '#fff'; g.fillRect(Math.round(p.x + k * 0.6 - 1), Math.round(p.y + mov + R * 0.22), 1, 2); g.fillRect(Math.round(p.x + k * 0.6 + 1), Math.round(p.y + mov + R * 0.22), 1, 2); }
    } else if (q.tipo === 'pinza') {
      const qx = p.x + k * R * 0.28 * tm, qy = p.y - R * 0.08 + mov, rr = R * 0.34 * tm;
      elip(g, qx, qy, rr, rr * 0.9, q.c1);
      poli(g, [qx + k * rr * 1.1, qy - rr * 0.25, qx + k * rr * 0.1, qy, qx + k * rr * 1.1, qy + rr * 0.25], lin);
    } else if (q.tipo === 'ala') {
      const fl = Math.sin(t * (o.anim === 'andar' ? 14 : 5) + fase) * 0.3;
      poli(g, [p.x, p.y - R * 0.25, p.x + k * R * 0.95 * tm, p.y - R * (0.55 + fl) * tm, p.x + k * R * 0.8 * tm, p.y, p.x + k * R * 0.55 * tm, p.y + R * 0.3, p.x, p.y + R * 0.3], q.c1);
    } else if (q.tipo === 'aleta') poli(g, [p.x, p.y - R * 0.22, p.x + k * R * 0.75 * tm, p.y + R * 0.3 + mov, p.x, p.y + R * 0.32], q.c1);
    else if (q.tipo === 'hoja') elip(g, p.x + k * R * 0.38 * tm, p.y + mov, R * 0.48 * tm, R * 0.2 * tm, q.c1, k * 0.5);
  };
  const rostro = () => {
    const q = f.ojos, ey = b * (q ? q.alt : 0.1);
    if (q) for (const s of [-1, 1]) {
      const x = s * a * q.sep, z = sup(x, ey), fc = cara(x, ey, z);
      if (fc < 0.1) continue;
      const p = P(x, ey, z), rx = q.tam * K * Math.min(1, 0.35 + fc * 0.9), ry = q.tam * K * 1.25, k = s * (cs >= 0 ? 1 : -1);
      if (ko) { trazo(g, [p.x - 1.2, p.y - 1.2, p.x + 1.2, p.y + 1.2], TINTA, 1); trazo(g, [p.x + 1.2, p.y - 1.2, p.x - 1.2, p.y + 1.2], TINTA, 1); }
      else if (o.anim === 'festejo' || ((t + fase * 1.7) % 3.4) < 0.12) { g.strokeStyle = q.col || TINTA; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y + 0.8, Math.max(1, rx), Math.PI, 0); g.stroke(); }
      else {
        elip(g, p.x, p.y, rx, ry, q.col || TINTA);
        g.fillStyle = '#fff'; g.fillRect(Math.round(p.x - rx * 0.7), Math.round(p.y - ry * 0.7), 2, 2); g.fillRect(Math.round(p.x + rx * 0.3), Math.round(p.y + ry * 0.35), 1, 1);
        if (q.tipo === 'fiero') trazo(g, [p.x + k * rx * 1.5, p.y - ry * 1.35, p.x - k * rx * 1.1, p.y - ry * 0.4], lin, 1.5);
      }
    }
    const my = ey - R * 0.4, mz = sup(0, my), fm = cara(0, my, mz);
    if (f.boca && fm > 0.15) {
      const p = P(0, my, mz), mw = R * 0.2 * fm + 0.6;
      if (f.boca === 'pico') poli(g, [p.x - (1.6 * fm + 0.4) * K, p.y - 1.4 * K, p.x + (1.6 * fm + 0.4) * K, p.y - 1.4 * K, p.x + sn * R * 0.45, p.y + 1.9 * K], '#ff8a1f');
      else if (f.boca === 'o') elip(g, p.x, p.y, (fm + 0.3) * K, 1.2 * K, TINTA);
      else if (f.boca === 'linea') trazo(g, [p.x - mw, p.y, p.x + mw, p.y], TINTA, 1);
      else {
        g.strokeStyle = TINTA; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y - 0.8, mw, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
        if (f.boca === 'colmillo') { g.fillStyle = '#fff'; g.fillRect(Math.round(p.x + mw * 0.45), Math.round(p.y), 1, 2); g.fillRect(Math.round(p.x - mw * 0.45 - 1), Math.round(p.y), 1, 2); }
      }
    }
    if (f.mejillas && !ko) for (const s of [-1, 1]) {
      const x = s * a * 0.64, y = ey - R * 0.22, z = sup(x, y), fc = cara(x, y, z);
      if (fc > 0.3) { const p = P(x, y, z); g.globalAlpha = 0.6; elip(g, p.x, p.y, R * 0.16 * fc, R * 0.1, '#ff8fa8'); g.globalAlpha = 1; }
    }
  };

  // --- orden de pintado (de atrás hacia delante) ---
  const detras = cs >= 0;                     // la cola queda detrás salvo vista de espaldas
  if (detras) cola();
  const dIzq = tc * 0.2 * cs + ta * 0.95 * sn, dDer = tc * 0.2 * cs - ta * 0.95 * sn;   // profundidad de cada brazo
  if (dIzq < 0) brazo(-1);
  if (dDer < 0) brazo(1);
  if (f.pies) for (const s of [-1, 1]) for (const zz of Q ? [0.6, -0.6] : [0.3]) { const p = Pb(s * ta * 0.45, -tb * 0.9 - pierna, tc * zz); if (pierna) { g.fillStyle = osc; g.fillRect(Math.round(p.x - R0 * 0.13), Math.round(p.y - pierna - 2), Math.max(2, Math.round(R0 * 0.26)), Math.round(pierna + 2)); } elip(g, p.x, p.y + 0.6, R0 * 0.3, R0 * 0.17, tono(f.col, 0.6)); }
  if (TO) { g.save(); g.beginPath(); g.ellipse(cx, tcy, tw, tb, 0, 0, 6.2832); g.fillStyle = f.col; g.fill(); g.clip(); elip(g, cx, tcy + tb * 0.8, tw * 1.2, tb * 0.5, osc); if (f.panza && cs > 0.05) elip(g, cx + tc * sn * 0.6, tcy + tb * 0.1, tw * 0.6 * (0.35 + 0.65 * cs), tb * 0.75, f.col2); g.restore(); }
  g.save(); g.translate(HX, 0); orejas(); cuernos(); crestaAntes();
  g.save(); g.beginPath(); cuerpo(g, f.forma, cx, cy, w, b, t + fase); g.fillStyle = f.col; g.fill(); g.clip();
  elip(g, cx, cy + b * 0.85, w * 1.2, b * 0.5, osc);
  if (f.panza && !TO && cs > 0.05) elip(g, cx + c * sn * 0.72, cy + b * 0.32, w * 0.62 * (0.35 + 0.65 * cs), b * 0.56, f.col2);
  if (f.manchas) for (const [ux, uy, uz] of [[0.6, 0.45, -0.55], [-0.6, 0.45, -0.55], [0, 0.72, -0.5], [0.8, -0.1, -0.4], [-0.8, -0.1, -0.4]].slice(0, f.manchas + 2)) {
    const fc = cara(ux * a, uy * b, uz * c); if (fc > 0.1) { const p = P(ux * a, uy * b, uz * c); elip(g, p.x, p.y, R * 0.2 * fc, R * 0.18, f.col3); }
  }
  g.restore();
  g.globalAlpha = 0.8; elip(g, cx - w * 0.38, cy - b * 0.45, Math.max(1, w * 0.2), Math.max(1, b * 0.13), '#fff', -0.5); g.globalAlpha = 1;
  crestaDespues();
  rostro(); g.restore();
  if (dIzq >= 0) brazo(-1);
  if (dDer >= 0) brazo(1);
  if (!detras) cola();
  rematar(lin, o.blanco);
  volcar(dest, px, py, o);
}

function pintarHuevo(dest, elem, px, py, t, o) {
  const hv = imagenArte(`iconos/huevos/${elem}.webp`); if (!hv) return; /* sin huevo viejo de reserva: se espera a que cargue el nuevo */ if (hv) { o = o || {}; const k = (o.k || 1) * 26, ag = Math.sin(t * (o.agita ? 22 : 2)) * (o.agita ? 0.14 * o.agita : 0.03); dest.save(); dest.imageSmoothingEnabled = hv.naturalWidth > k * 1.2; dest.imageSmoothingQuality = 'high'; dest.translate(px, py); dest.rotate(ag); /* huevos en alta: se reducen suavizados */ dest.drawImage(hv, -k / 2, -k, k, k); dest.restore(); return; }
  o = o || {};
  const g = gs, col = ELEMENTOS[elem].color; g.clearRect(0, 0, SPR, SPR);
  g.save(); g.translate(SPR / 2, SPR_BASE); g.scale(o.k || 1, o.k || 1); g.rotate(Math.sin(t * (o.agita ? 22 : 2)) * (o.agita ? 0.14 * o.agita : 0.03));
  g.beginPath(); g.ellipse(0, -9.5, 7.5, 9.5, 0, 0, 6.2832); g.fillStyle = '#fff6e0'; g.fill(); g.clip();
  elip(g, -3, -13, 2.4, 2.4, col); elip(g, 3.5, -7.5, 2.8, 2.8, col); elip(g, -3, -3.5, 2, 2, col); elip(g, 4, -15, 1.4, 1.4, col);
  elip(g, 0, 0.5, 10, 4.5, 'rgba(120,80,40,.3)');
  g.globalAlpha = 0.9; elip(g, -3, -15.5, 1.6, 1, '#fff', -0.5); g.globalAlpha = 1;
  g.restore();
  rematar('#5a4a30', o.blanco);
  volcar(dest, px, py, o);
}

function fotogramaAnim2(o, t) {
  const fase = o.fase || 0;
  const paso = (n, p) => Math.min(n - 1, Math.max(0, Math.floor(p * n)));
  if (o.anim === 'ko') return 19 + paso(6, (o.koTiempo == null ? 0.68 : o.koTiempo) / 0.68);
  if (o.aparece != null && o.aparece < 1) return 29 + paso(3, o.aparece);
  if (o.blanco) return 16 + paso(3, 1 - (o.flashTiempo ?? 0.12) / 0.12);
  if (o.anim === 'festejo') return 25 + Math.floor(t * 9 + fase) % 4;
  if (o.anim === 'andar') return 4 + Math.floor(t * 12 + fase) % 6;
  if (o.anim === 'ataque' || o.anim === 'hab1' || o.anim === 'hab2') {
    const duracion = o.anim === 'ataque' ? 0.22 : o.anim === 'hab1' ? 0.4 : 0.5;
    return 10 + paso(6, 1 - (o.u || 0) / duracion);
  }
  return Math.floor(t * 5 + fase) % 4;
}

// Hojas nuevas del móvil (ChatGPT): 32 fotogramas de 128 por forma, pies a 8 px del borde; tamaños 64/88/112 px.
const SPR_MOVIL = new Proxy({}, { get: () => 1 }); /* todas las líneas tienen ya su hoja nueva */
// Hoja HD de una forma: sprites-hd-w/f/<línea>-<forma>.webp, 4096x512 (las genera herramientas/hojas-forma.py). Una por forma: el móvil solo baja y descomprime la que se ve (8 MB en memoria en vez de 25).
const hojaHD = (f) => `sprites-hd-w/f/${f._linea}-${f._idx != null ? f._idx : f._fila}.webp`;
function pintarSpriteMovil(dest, f, px, py, yaw, t, o) {
  const fila = f._idx != null ? f._idx : f._fila; /* su número de forma (la fila del dibujo pequeño puede ser la de un sustituto mientras carga) */
  const rHD = hojaHD(f), rMv = `sprites-movil/${f._linea.replace('~', '')}.png`, hd = imagenArte(rHD), im = hd || (ARTE[rMv] || ARTE[rHD]._mal ? imagenArte(rMv) : null); if (!im) return false; /* la hoja HD de esta forma; la pequeña solo si ya estaba en memoria o si la HD no existe (antes se bajaban siempre las dos: 1,6 MB por especie) */
  const cel = hd ? hd.naturalWidth / 16 : im.naturalWidth / 32, s = Math.sin(yaw), fr = fotogramaAnim2(o, t), H = 128 * 0.62 * 1.2 * (o.e || 1); /* un 20 % más grandes para que luzca el HD (con 6 en combate no caben más) */
  let dx = 0; const u = o.u || 0, dir = s < 0 ? -1 : 1;
  if (o.anim === 'ataque') dx = Math.sin((1 - u / 0.22) * Math.PI) * 5; else if (o.anim === 'hab1' || o.anim === 'hab2') dx = Math.sin((1 - u / 0.45) * Math.PI) * 9;
  dest.save(); dest.imageSmoothingEnabled = im === hd; dest.imageSmoothingQuality = 'high'; /* el HD se suaviza al reducir; el píxel no */
  if (o.alfa != null) dest.globalAlpha = o.alfa;
  const golpe = hd && o.blanco && o.flashTiempo > 0; /* al recibir un golpe brilla un instante, pero se le sigue viendo: en blanco entero, con tres atacando, el jefe estaba casi siempre tapado */
  if (o.blanco && !golpe) dest.filter = 'brightness(0) invert(1)'; else if (!(window.FINO > 1)) dest.filter = 'drop-shadow(0 0 1px #000) saturate(1.1)'; /* a tamaño fino el dibujo ya trae su contorno, y el filtro costaría nueve veces más */
  dest.translate(Math.round(px + dx * dir), Math.round(py + H * 8 / 128)); if (s < 0) dest.scale(-1, 1);
  if (hd) dest.drawImage(hd, (fr % 16) * cel, (fr >> 4) * cel, cel, cel, -H / 2, -H, H, H); /* hoja por forma: 16 fotogramas x 2 filas */ else dest.drawImage(im, fr * cel, fila * cel, cel, cel, -H / 2, -H, H, H);
  if (golpe) { dest.globalCompositeOperation = 'lighter'; dest.globalAlpha = Math.min(1, o.flashTiempo / 0.12) * 0.4; /* la hoja ya trae su fotograma aclarado */ dest.drawImage(hd, (fr % 16) * cel, (fr >> 4) * cel, cel, cel, -H / 2, -H, H, H); }
  dest.restore(); return true;
}
function pintarSprite(dest, f, px, py, yaw, t, o) {
  if (window.MOVIL && 'anim' in o && f._linea && SPR_MOVIL[f._linea] && pintarSpriteMovil(dest, f, px, py, yaw, t, o)) return;
  const s = Math.sin(yaw), cs = Math.cos(yaw), as = Math.abs(s), col = cs < 0 && as < 0.6 ? 0 : as < 0.35 ? 0 : as < 0.8 ? 1 : 2, fase = o.fase || 0;
  let sy = 1, salto = Math.round(Math.max(0, Math.sin(t * 2.5 + fase)) * 1) * 0.5;
  // Andar: en vez de fotogramas de paso, la figura quieta avanza a botecitos, como una bola (se aplasta al tocar el suelo).
  const bote = o.anim === 'andar'; let sx = 1;
  if (bote) { const p = (t * 3.2 + fase) % 1; salto = Math.sin(p * Math.PI) * 6; const aplast = Math.max(0, 1 - Math.min(p, 1 - p) / 0.12); sy = 1 - 0.16 * aplast + 0.06 * Math.sin(p * Math.PI); sx = 1 + 0.14 * aplast; o = Object.assign({}, o, { anim: 'quieto' }); }
  else if (o.anim === 'festejo') salto = Math.round(Math.abs(Math.sin(t * 9 + fase)) * 5) * 0.5;
  else if (o.anim === 'ataque') salto = -0.5; else if (o.anim === 'ko') sy = 0.5;
  let dx = 0, brillo = 0; const u = o.u || 0, dir = s < 0 ? -1 : 1;
  if (o.anim === 'ataque') dx = Math.sin((1 - u / 0.22) * Math.PI) * 4;
  else if (o.anim === 'hab1') { const p = 1 - u / 0.4; dx = p < 0.4 ? -p * 8 : Math.sin(((p - 0.4) / 0.6) * Math.PI) * 8; brillo = p < 0.5; }
  else if (o.anim === 'hab2') { const p = 1 - u / 0.5; salto = Math.sin(p * Math.PI) * 14; brillo = 1; }
  const animado = 'anim' in o && f._linea;
  const pequeno = animado && typeof E !== 'undefined' && !E.grande ? imagenArte(`sprites/peq/${f._linea}.png`) : null;
  const base = pequeno || f._img, prefijo = pequeno ? 'sprites/peq' : 'sprites', filas = f._nf || 3;
  const cel = base.naturalHeight / filas;
  const larga = null; /* las hojas largas (anim2) ya no existen: pedirlas era un error 404 por especie */
  const celLarga = larga ? larga.naturalHeight / filas : 0;
  const extendida = !!(larga && celLarga > 0 && larga.naturalWidth === 32 * celLarga);
  if (extendida && !bote) { salto = 0; sy = 1; dx = 0; }
  let e = (o.e || (pequeno || (typeof E !== 'undefined' && E.grande) ? 1 : 1.3));
  // Franja pequeña: en la escena todos los Kizuna miden lo mismo de alto para que se vean bien.
  if (!pequeno && !o.e && 'anim' in o && typeof E !== 'undefined' && !E.grande && typeof cajaForma === 'function') { const b = cajaAnim(f) || cajaForma(f); if (b) e = window.MOVIL ? escMovil(f) : 1.4; }
  const W = 64 * e * sx, H = 64 * e * sy;
  dest.save(); dest.imageSmoothingEnabled = cel > 64; dest.imageSmoothingQuality = 'high';
  if (o.alfa != null) dest.globalAlpha = o.alfa;
  if (o.blanco) dest.filter = 'brightness(0) invert(1)'; else if (brillo) dest.filter = 'brightness(1.6) saturate(1.6)'; else if ('anim' in o) dest.filter = 'drop-shadow(0 0 1px #000) drop-shadow(0 0 1px #000) saturate(1.15)';
  dest.translate(Math.round(px + dx * dir), Math.round(py - salto)); if (s < 0) dest.scale(-1, 1);
  const an = animado && !extendida && col !== 0 ? imagenArte(`${prefijo}/anim/${f._linea}.png`) : null;
  if (extendida) {
    dest.filter = 'none';
    dest.drawImage(larga, fotogramaAnim2(o, t) * celLarga, f._fila * celLarga, celLarga, celLarga, -W / 2, -H, W, H);
  } else if (an) {
    const ca = an.naturalHeight / (f._nf || 3), fase = o.fase || 0, ani = o.anim || '';
    const k = o.blanco ? 6 : ani === 'festejo' ? 7 : /ataque|hab1|hab2/.test(ani) ? 4 + ((o.u || 0) < 0.15 ? 1 : 0) : ani === 'andar' ? 2 + (Math.floor(t * 6 + fase) % 2) : Math.floor(t * 1.5 + fase) % 2;
    dest.drawImage(an, k * ca, f._fila * ca, ca, ca, -W / 2, -H, W, H);
  } else { const colA = base.naturalWidth / cel >= 4 && /ataque|hab1|hab2/.test(o.anim || '') ? 3 : col; dest.drawImage(base, colA * cel, f._fila * cel, cel, cel, -W / 2, -H, W, H); }
  dest.restore();
}

// Runa: tablilla de piedra con un glifo luminoso del elemento (h1, h2 o pasiva).
function pintarRuna(g, x, y, tam, elem, k) {
  const ri = imagenArte(icoRuna(elem, k)); if (ri) { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(ri, x - tam / 2, y - tam / 2, tam, tam); g.restore(); return; }
  const w = tam * 0.72, h = tam * 0.95, col = ELEMENTOS[elem].color;
  g.save(); g.translate(x, y);
  g.fillStyle = '#2a2420'; g.beginPath(); g.roundRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2, tam * 0.16); g.fill();
  g.fillStyle = '#8c7e6c'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, tam * 0.14); g.fill();
  g.fillStyle = '#a99a84'; g.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, Math.max(1, tam * 0.06));
  g.strokeStyle = col; g.lineWidth = Math.max(1.5, tam * 0.08); g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = tam * 0.25;
  const u = tam * 0.22; g.beginPath();
  if (k === 'h1') { g.moveTo(0, u * 1.4); g.lineTo(0, -u * 1.4); g.moveTo(-u, -u * 0.5); g.lineTo(0, -u * 1.4); g.lineTo(u, -u * 0.5); }
  else if (k === 'h2') { g.moveTo(-u, -u * 1.3); g.lineTo(-u, u * 1.3); g.moveTo(u, -u * 1.3); g.lineTo(u, u * 1.3); g.moveTo(-u, 0); g.lineTo(u, 0); g.moveTo(-u, -u * 1.3); g.lineTo(u, u * 1.3); }
  else if (k === 'p') { g.arc(0, 0, u, 0, 6.2832); g.moveTo(0, -u * 1.5); g.lineTo(0, u * 1.5); }
  else { let hs = 0; for (const ch of k + elem) hs = (hs * 31 + ch.charCodeAt(0)) >>> 0; const pts = [[0, -1.4], [-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6], [0, 1.4], [0, 0]];
    let a = pts[hs % 7]; g.moveTo(a[0] * u, a[1] * u); for (let i = 0; i < 4; i++) { hs = (hs * 1103515245 + 12345) >>> 0; a = pts[(hs >>> 8) % 7]; g.lineTo(a[0] * u, a[1] * u); } }
  g.stroke(); g.restore();
}
function pintarCofre(g, x, y, tam, col) {
  const w = tam, h = tam * 0.7; g.save(); g.translate(x, y);
  g.fillStyle = '#1a1420'; g.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
  g.fillStyle = col; g.fillRect(-w / 2, -h / 2 + h * 0.35, w, h * 0.65);
  g.fillStyle = tono(col, 1.3); g.fillRect(-w / 2, -h / 2, w, h * 0.35);
  g.fillStyle = tono(col, 0.55); g.fillRect(-w / 2, -h / 2 + h * 0.33, w, 2); g.fillRect(-w / 2 + w * 0.12, -h / 2, 2, h); g.fillRect(w / 2 - w * 0.12 - 2, -h / 2, 2, h);
  g.fillStyle = '#ffd23d'; g.fillRect(-3, -h / 2 + h * 0.25, 6, 7);
  g.restore();
}

// Arte opcional: se carga si existe; si no, se sigue dibujando por código.
const ARTE = {};
// Cuando una imagen termina de cargar, se repinta el menú abierto (si no, quedarían los dibujos provisionales).
let _repintoArte = null;
const _alCargarArte = () => { clearTimeout(_repintoArte); _repintoArte = setTimeout(() => { if (typeof sucio !== 'undefined') sucio = true; }, 150); }; /* con «sucio» y no pintando a mano: así se respeta que el menú no se repinte mientras se escribe en el chat */
// Una imagen que falla (cobertura que se corta a media partida) se vuelve a pedir hasta dos veces, a los 8 y a los 16 s; si no existe, se queda marcada y ya no se pide más.
const _fallosArte = {};
const _falloArte = (src, im) => { if (!im.getAttribute('src')) return; /* hoja soltada a propósito: no cuenta como fallo */ im._mal = 1; const n = _fallosArte[src] = (_fallosArte[src] || 0) + 1; if (n <= 2 && im.getAttribute('src')) setTimeout(() => { if (ARTE[src] === im) delete ARTE[src]; }, 8000 * n); };
// Las láminas de animación (4096x512) y las tiras de efectos solo se pintan en un lienzo, y ahí el navegador las descomprime en el primer fotograma en que salen: un tirón de hasta una décima con cada Kizuna nuevo.
// Se piden como mapa de bits, que se descomprime fuera del hilo del juego. Donde no se puede (abierto desde un archivo, navegador antiguo) se usa la imagen normal.
const _EN_MAPA = /^(sprites-hd-w\/f|efectos-movil)\//, _hayMapa = location.protocol.startsWith('http') && typeof createImageBitmap === 'function';
function _cargaArte(src, fin) {
  const im = ARTE[src] = new Image(); im._uso = Date.now();
  const normal = () => { im.onload = () => { if (fin) fin(); _alCargarArte(); }; im.onerror = () => { _falloArte(src, im); if (fin) fin(); }; im.src = src; };
  if (!_hayMapa || !_EN_MAPA.test(src)) { normal(); return im; }
  fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => createImageBitmap(b)).then((m) => {
    if (ARTE[src] !== im) { m.close(); if (fin) fin(); return; }
    m.naturalWidth = m.width; m.naturalHeight = m.height; m.complete = true; m._uso = im._uso; ARTE[src] = m; im.dispatchEvent(new Event('load')); /* la barra de carga espera a esta */ if (fin) fin(); _alCargarArte();
  }, normal);
  return im;
}
function imagenArte(src) { let im = ARTE[src]; if (im) im._uso = Date.now(); else im = _cargaArte(src); return im.complete && im.naturalWidth ? im : null; }
// Precarga en segundo plano: lo que va a verse enseguida (rivales de la zona, efectos del equipo…) se pide de 3 en 3, sin quitarle la red a lo que ya está en pantalla.
// Antes el juego pedía todo su arte al abrirse (38 MB en el móvil); ahora cada imagen se pide cuando hace falta o un poco antes.
const _colaArte = []; let _bajandoArte = 0;
function precargar(lista) { for (const s of lista) { if (!s) continue; if (ARTE[s]) ARTE[s]._uso = Date.now(); /* va a hacer falta: que no se suelte */ else if (!_colaArte.includes(s)) _colaArte.push(s); } _sigArte(); }
function _sigArte() {
  while (_bajandoArte < 3 && _colaArte.length) {
    const s = _colaArte.shift(); if (ARTE[s]) continue;
    let libre = false; const fin = () => { if (libre) return; libre = true; _bajandoArte--; _sigArte(); };
    _bajandoArte++; setTimeout(fin, 20000); /* una descarga colgada no para la cola */ _cargaArte(s, fin);
  }
}
// Las hojas HD de los Kizuna ocupan 8 MB cada una ya descomprimidas, y los efectos de los diez tipos suman más de 300: lo que lleva minuto y medio sin usarse se suelta (si vuelve a hacer falta, sale de la caché del navegador).
setInterval(() => { const ya = Date.now(); for (const k in ARTE) { const im = ARTE[k]; if (ya - (im._uso || 0) < 90000) continue; if (im.close) { im.naturalWidth = 0; im.close(); } else if (k.startsWith('sprites-hd-w/') && !k.includes('/perfil/')) im.src = ''; else continue; delete ARTE[k]; } }, 20000);

// Caja del dibujo real en el primer fotograma de la animación (es lo que se ve en la escena).
function cajaAnim(f) {
  const im = f._linea && imagenArte(`sprites/anim/${f._linea}.png`); if (!im) return null;
  if (f._cajaA && f._cajaA.img === im) return f._cajaA;
  const cel = im.naturalHeight / (f._nf || 3), cv = document.createElement('canvas'); cv.width = cv.height = cel; const x = cv.getContext('2d'); x.drawImage(im, 0, f._fila * cel, cel, cel, 0, 0, cel, cel);
  const d = x.getImageData(0, 0, cel, cel).data; let x0 = cel, y0 = cel, x1 = 0, y1 = 0;
  for (let y = 0; y < cel; y++) for (let k = 0; k < cel; k++) if (d[(y * cel + k) * 4 + 3] > 20) { if (k < x0) x0 = k; if (k > x1) x1 = k; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return (f._cajaA = x1 >= x0 ? { img: im, cel, w: x1 - x0 + 1, h: y1 - y0 + 1 } : null);
}

// Móvil: la franja es más baja que el dibujo a 1,4; se reduce lo justo para que quepa la barra de vida encima sin tocar al Kizuna.
function topeForma(f) { const b = typeof cajaForma === 'function' && f._img && f._img.naturalWidth ? cajaForma(f) : null; return b ? 1 - (b.y - f._fila * b.cel) / b.cel : 0.8; }
function escMovil(f) { return Math.min(1.4, (81 - 13) / (64 * topeForma(f))); }
