// Fondos procedurales con capas de profundidad (parallax). Cada zona genera una vez sus capas,
// repetibles en horizontal, y luego solo se desplazan a distinta velocidad.

const FW = 512, FH = 96, HORIZ = 72;

function rngSem(s) {
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function capaNueva(w) { const c = document.createElement('canvas'); c.width = w || FW; c.height = FH; return c; }
function endurecer(c) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 128 ? 255 : 0;
  g.putImageData(im, 0, 0);
}
// Dibuja una forma y su copia al otro lado para que la capa se repita sin costura.
const rep = (x, fn) => { fn(x); fn(x - FW); };

const FORMAS = {
  mesetas(g, r, q) {
    for (let i = 0; i < 7; i++) {
      const x = r() * FW, an = 34 + r() * 50, al = 12 + r() * 20;
      rep(x, (X) => {
        poli(g, [X, HORIZ, X + an * 0.14, HORIZ - al, X + an * 0.86, HORIZ - al, X + an, HORIZ], q.col);
        poli(g, [X, HORIZ, X + an * 0.14, HORIZ - al, X + an * 0.32, HORIZ - al, X + an * 0.22, HORIZ], q.col2);
        g.fillStyle = q.col3; g.fillRect(X + an * 0.24, HORIZ - al * 0.5, an * 0.66, 1);
      });
    }
  },
  picos(g, r, q) {
    for (let i = 0; i < 8; i++) {
      const x = r() * FW, an = 40 + r() * 50, al = 20 + r() * 26, pic = 0.35 + r() * 0.3;
      rep(x, (X) => {
        poli(g, [X, HORIZ, X + an * pic, HORIZ - al, X + an, HORIZ], q.col);
        poli(g, [X + an * pic, HORIZ - al, X + an, HORIZ, X + an * 0.72, HORIZ], q.col3);
        poli(g, [X + an * pic * 0.72, HORIZ - al * 0.72, X + an * pic, HORIZ - al, X + an * (pic + (1 - pic) * 0.28), HORIZ - al * 0.72, X + an * pic, HORIZ - al * 0.6], q.col2);
      });
    }
  },
  islas(g, r, q) {
    g.fillStyle = q.mar; g.fillRect(0, 54, FW, 20); g.fillStyle = q.col2; g.fillRect(0, 54, FW, 1);
    for (let i = 0; i < 14; i++) { g.fillStyle = q.col2; g.fillRect(r() * FW, 57 + r() * 13, 4 + r() * 8, 1); }
    for (let i = 0; i < 5; i++) { const x = r() * FW, an = 14 + r() * 22; rep(x, (X) => { g.fillStyle = q.col; g.beginPath(); g.ellipse(X, 55, an, 3 + r() * 4, 0, Math.PI, 0); g.fill(); }); }
  },
  colinas(g, r, q) {
    for (let i = 0; i < 8; i++) {
      const x = r() * FW, rx = 30 + r() * 46, ry = 8 + r() * 12;
      rep(x, (X) => { elip(g, X, HORIZ + 1, rx, ry, q.col); elip(g, X - rx * 0.12, HORIZ - ry * 0.2, rx * 0.72, ry * 0.62, q.col2); });
    }
  },
  pilares(g, r, q) {
    for (let i = 0; i < 10; i++) {
      const x = r() * FW, an = 5 + r() * 8, al = 16 + r() * 30, roca = r() < 0.4;
      rep(x, (X) => {
        X = Math.round(X);
        g.fillStyle = q.col; g.fillRect(X, HORIZ - al, an, al + 2); g.fillRect(X - 1, HORIZ - al - 2, an + 2, 3);
        g.fillStyle = q.col2; g.fillRect(X, HORIZ - al, 2, al + 2);
        g.fillStyle = q.col3; for (let y = HORIZ - al + 6; y < HORIZ; y += 7) g.fillRect(X + 2, y, an - 2, 1);
        if (roca) { elip(g, X + an / 2, HORIZ - al - 5, an * 0.75, 3.5, q.col); elip(g, X + an / 2 - 1, HORIZ - al - 6, an * 0.4, 1.5, q.col2); }
      });
    }
  },
  islotes(g, r, q) {
    for (let i = 0; i < 5; i++) {
      const x = r() * FW, an = 16 + r() * 16, al = 5 + r() * 5;
      rep(x, (X) => {
        elip(g, X, HORIZ - 1, an, 3, q.col2); g.fillStyle = q.col; g.beginPath(); g.ellipse(X, HORIZ - 2, an * 0.72, al, 0, Math.PI, 0); g.fill();
        trazo(g, [X + 2, HORIZ - al - 1, X + 5, HORIZ - al - 9], '#b98a5a', 1.4);
        for (let k = 0; k < 5; k++) elip(g, X + 5 + Math.cos(k * 1.3 - 0.3) * 4, HORIZ - al - 9 - Math.sin(k * 0.8) * 1.5, 4.5, 1.3, q.col3, k * 0.65 - 1.2);
      });
    }
  },
  pinos(g, r, q) {
    const n = q.grande ? 9 : 22;
    for (let i = 0; i < n; i++) {
      const x = r() * FW, al = q.grande ? 20 + r() * 14 : 9 + r() * 9, an = al * 0.42, by = q.grande ? HORIZ + 4 : HORIZ + 1;
      rep(x, (X) => {
        for (let k = 0; k < 3; k++) { const y = by - al * (k * 0.27), w2 = an * (1 - k * 0.22); poli(g, [X - w2, y, X, y - al * 0.5, X + w2, y], q.col); if (q.grande) poli(g, [X - w2 * 0.45, y - al * 0.27, X, y - al * 0.5, X + w2 * 0.3, y - al * 0.3], q.col2); }
      });
    }
  },
  volcanes(g, r, q) {
    for (let i = 0; i < 4; i++) {
      const x = r() * FW, an = 60 + r() * 50, al = 22 + r() * 18;
      rep(x, (X) => {
        poli(g, [X, HORIZ, X + an * 0.36, HORIZ - al, X + an * 0.64, HORIZ - al, X + an, HORIZ], q.col);
        poli(g, [X, HORIZ, X + an * 0.36, HORIZ - al, X + an * 0.46, HORIZ - al, X + an * 0.3, HORIZ], q.col2);
        g.fillStyle = q.col3; g.fillRect(X + an * 0.36, HORIZ - al, an * 0.28, 2);
        poli(g, [X + an * 0.5, HORIZ - al + 2, X + an * 0.54, HORIZ - al + 2, X + an * 0.62, HORIZ, X + an * 0.57, HORIZ], q.col3);
        g.globalAlpha = 0.5; elip(g, X + an * 0.52, HORIZ - al - 6, 7, 4, q.col2); elip(g, X + an * 0.58, HORIZ - al - 13, 5, 3, q.col2); g.globalAlpha = 1;
      });
    }
  },
  arbolbola(g, r, q) {
    for (let i = 0; i < 7; i++) {
      const x = r() * FW, al = 12 + r() * 12, rr = 5 + r() * 3.5, doble = r() < 0.5;
      rep(x, (X) => {
        X = Math.round(X); g.fillStyle = q.col; g.fillRect(X, HORIZ + 4 - al, 2, al);
        if (doble) { trazo(g, [X + 1, HORIZ - al * 0.45, X + 7, HORIZ - al * 0.7], q.col, 1.4); elip(g, X + 8, HORIZ - al * 0.75, rr * 0.6, rr * 0.6, q.col2); elip(g, X + 7, HORIZ - al * 0.75 - 1.2, rr * 0.25, rr * 0.2, q.col3); }
        elip(g, X + 1, HORIZ + 4 - al, rr, rr, q.col2); elip(g, X - rr * 0.3, HORIZ + 4 - al - rr * 0.35, rr * 0.42, rr * 0.34, q.col3);
      });
    }
  },
  rocas(g, r, q) {
    for (let i = 0; i < 8; i++) {
      const x = r() * FW, an = 10 + r() * 18, al = 6 + r() * 14;
      rep(x, (X) => {
        poli(g, [X, HORIZ + 4, X + 2, HORIZ + 4 - al, X + an * 0.55, HORIZ + 2 - al, X + an, HORIZ + 4 - al * 0.5, X + an + 2, HORIZ + 4], q.col);
        poli(g, [X + 2, HORIZ + 4 - al, X + an * 0.55, HORIZ + 2 - al, X + an * 0.4, HORIZ + 4 - al * 0.55, X + 3, HORIZ + 4 - al * 0.6], q.col2);
      });
    }
  },
  palmeras(g, r, q) {
    for (let i = 0; i < 6; i++) {
      const x = r() * FW, al = 16 + r() * 12, inc = (r() - 0.5) * 12;
      rep(x, (X) => {
        g.strokeStyle = q.col; g.lineWidth = 2.2; g.beginPath(); g.moveTo(X, HORIZ + 4); g.quadraticCurveTo(X + inc * 0.2, HORIZ - al * 0.5, X + inc, HORIZ + 4 - al); g.stroke();
        for (let k = 0; k < 6; k++) { const an = k * 1.05 - 0.4; elip(g, X + inc + Math.cos(an) * 6, HORIZ + 4 - al + Math.abs(Math.sin(an)) * 2.5, 7, 1.8, k % 2 ? q.col2 : q.col3, an * 0.6); }
      });
    }
  },
};

function crearFondo(z) {
  const r = rngSem(z.semilla), F = { zona: z, capas: [] };
  // Cielo en bandas planas con tramado de 1 píxel entre ellas.
  const ci = capaNueva(1024), g = ci.getContext('2d'), n = z.cielo.length;
  for (let i = 0; i < n; i++) {
    const y0 = Math.round((HORIZ * i) / n), y1 = i === n - 1 ? FH : Math.round((HORIZ * (i + 1)) / n);
    g.fillStyle = z.cielo[i]; g.fillRect(0, y0, 1024, y1 - y0);
    if (i) for (let x = 0; x < 1024; x += 2) { g.fillStyle = z.cielo[i]; g.fillRect(x, y0 - 1, 1, 1); g.fillStyle = z.cielo[i - 1]; g.fillRect(x + 1, y0, 1, 1); }
  }
    F.cielo = ci;

  const nub = capaNueva(), gn = nub.getContext('2d');
  for (let i = 0; i < 7; i++) {
    const x = r() * FW, y = 12 + r() * 32, an = 24 + r() * 36, bolas = [];
    for (let k = 0; k < 6; k++) bolas.push({ dx: (k / 5) * an, rr: 4 + r() * 5 * Math.sin(((k + 0.5) / 6) * 3.14) + 2 });
    rep(x, (X) => {
      gn.save(); gn.beginPath(); gn.rect(X - 12, y - 30, an + 24, 30); gn.clip();
      for (const b of bolas) elip(gn, X + b.dx, y - b.rr * 0.45, b.rr, b.rr, z.nube[1]);
      for (const b of bolas) elip(gn, X + b.dx, y - b.rr * 0.45 - 2, b.rr - 1, b.rr - 1, z.nube[0]);
      gn.restore();
    });
  }
  endurecer(nub); F.capas.push({ lienzo: nub, vel: 0.05, deriva: 1.5 });

  for (const [clave, vel] of [['lejos', 0.14], ['medio', 0.34], ['cerca', 0.68]]) {
    const c = capaNueva(), q = z[clave];
    FORMAS[q.tipo](c.getContext('2d'), r, q); endurecer(c); F.capas.push({ lienzo: c, vel });
  }

  // Suelo
  const su = capaNueva(), gsu = su.getContext('2d');
  gsu.fillStyle = z.suelo[0]; gsu.fillRect(0, HORIZ + 2, FW, FH); gsu.fillStyle = z.suelo[1]; gsu.fillRect(0, HORIZ + 2, FW, 2);
  gsu.fillStyle = z.suelo[2]; gsu.fillRect(0, 90, FW, 6);
  for (let i = 0; i < 90; i++) { const y = HORIZ + 5 + r() * 18; gsu.fillStyle = z.suelo[r() < 0.5 ? 1 : 2]; gsu.fillRect((r() * FW) | 0, y | 0, 2 + ((r() * 5) | 0), 1); }
  F.capas.push({ lienzo: su, vel: 1, suelo: true });

  // Primer plano: matas que pasan por delante
  const fr = capaNueva(), gf = fr.getContext('2d');
  for (let i = 0; i < 9; i++) { const x = r() * FW, al = 4 + r() * 6; rep(x, (X) => { for (let k = -1; k <= 1; k++) poli(gf, [X + k * 3 - 1.5, FH, X + k * 4.5, FH - al * (k ? 0.7 : 1), X + k * 3 + 1.5, FH], z.frente); }); }
  endurecer(fr); F.frente = fr;
  return F;
}

function pasarCapa(g, lienzo, off) {
  off = ((off % FW) + FW) % FW;
  g.drawImage(lienzo, -off, 0);
  for (let x = FW - off; x < 1024; x += FW) g.drawImage(lienzo, x, 0);
}
// frontal 0..1: cuánto se camina "en profundidad" (líneas de suelo que avanzan hacia la cámara).
var pintarFondo = function (g, F, cam, t, frontal, rot) {
  rot = rot || 0; g.drawImage(F.cielo, 0, 0);
  const A = F.zona.astro, ax = ((((A.x - rot) % 1200) + 1200) % 1200) - 60;
  g.globalAlpha = 0.3; elip(g, ax, A.y, A.r + 4, A.r + 4, A.col); g.globalAlpha = 1; elip(g, ax, A.y, A.r, A.r, A.col);
  for (const c of F.capas) {
    pasarCapa(g, c.lienzo, cam * c.vel + (c.deriva || 0) * t + rot);
    if (c.suelo && frontal > 0.02) {
      g.fillStyle = `rgba(0,0,0,${0.13 * frontal})`;
      for (let k = 0; k < 6; k++) { const f = (k + ((t * 0.9) % 1)) / 6; g.fillRect(0, Math.round(HORIZ + 3 + 21 * f * f), 1024, 1 + Math.round(f * 2)); }
    }
  }
}
var pintarFrente = function (g, F, cam) { pasarCapa(g, F.frente, cam * 1.5); }

// Capas dibujadas: fondos/<zona>-<capa>.png (960x192, repetibles en horizontal). Si existen, sustituyen a las generadas.
const CAPAS_IMG = [['cielo', 0], ['lejos', 0.14], ['medio', 0.34], ['cerca', 0.68], ['suelo', 1], ['frente', 1.5]];
const imgsZona = [], capasZona = (i) => imgsZona[i] || (imgsZona[i] = CAPAS_IMG.map(([n, vel]) => { const z = ZONAS[i], im = new Image(); im.onerror = () => { im.onerror = null; im.src = `fondos/${(z.fondoDe != null ? z.fondoDe : i) + 1}-${n}.png`; }; im.src = `fondos/${i + 1}-${n}.png`; return { im, vel, n }; })); /* cada zona pide sus capas la primera vez que se pinta (antes se pedían las 60 al abrir, y el móvil ni las usa) */
const _pintarFondo = pintarFondo, _pintarFrente = pintarFrente;
const listas = (F) => { const i = ZONAS.indexOf(F.zona), l = F.zona._imgs || (i >= 0 ? capasZona(i) : null); return l && l[0].im.complete && l[0].im.naturalWidth ? l : null; };
function pasarImg(g, im, off) {
  const w = im.naturalWidth / 2, h = im.naturalHeight / 2; off = ((off % w) + w) % w;
  g.imageSmoothingEnabled = true; for (let x = -off; x < 1024; x += w) g.drawImage(im, x, 0, w, h); g.imageSmoothingEnabled = false;
}
pintarFondo = function (g, F, cam, t, frontal, rot) {
  const l = listas(F); if (!l) return _pintarFondo(g, F, cam, t, frontal, rot);
  for (const c of l) if (c.n !== 'frente' && c.im.naturalWidth) pasarImg(g, c.im, cam * c.vel + (c.n === 'cielo' ? t * 1.5 : 0));
};
pintarFrente = function (g, F, cam) { const l = listas(F); if (!l) return _pintarFrente(g, F, cam); if (l[5].im.naturalWidth) pasarImg(g, l[5].im, cam * 1.5); };
