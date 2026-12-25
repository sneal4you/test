// Iconos vectoriales del menú y de los botones: se ven nítidos a cualquier tamaño (los de antes eran dibujos de píxeles ampliados).
// ICO_SVG[nombre] es una dirección data: que sirve tanto para un <img> como para un fondo de CSS.
const ICO_SVG = (() => {
  const deg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const svg = (defs, cuerpo, linea = '#1a1024') => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="144" height="144"><defs>${defs}</defs><g stroke="${linea}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${cuerpo}</g></svg>`);
  const chispa = (x, y, r, col, extra = '') => { const q = r * 0.14, p = (a, b) => (x + a).toFixed(1) + ' ' + (y + b).toFixed(1); return `<path d="M${p(0, -r)}Q${p(q, -q)} ${p(r, 0)}Q${p(q, q)} ${p(0, r)}Q${p(-q, q)} ${p(-r, 0)}Q${p(-q, -q)} ${p(0, -r)}z" fill="${col}" ${extra}/>`; };
  const picos = (x, y, r1, r2, n, giro = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = giro + (i * Math.PI) / n, r = i % 2 ? r2 : r1; return (x + Math.sin(a) * r).toFixed(1) + ',' + (y - Math.cos(a) * r).toFixed(1); }).join(' ');
  return {
    equipo: svg(deg('a', '#fff0a8', '#ff9f1c'), '<path d="M9.5 6.5h10v11.8L28.8 6.5h12.4L28.9 21.8l13 19.7H30l-8-12.6-2.5 3v9.6h-10z" fill="url(#a)"/><path d="M12.4 9.4h4.2v8.2h-4.2z" fill="#fff" opacity=".7" stroke="none"/><path d="M30.4 9.4h4.4l-5 6.2z" fill="#fff" opacity=".55" stroke="none"/>'),
    mejoras: svg(deg('a', '#fffbe0', '#ffb52b'), '<path d="M9 40 24 24 40.5 8.5" stroke="#8fb8ff" stroke-width="2" stroke-dasharray="1.5 4" fill="none"/>' + chispa(24, 24, 20.5, 'url(#a)') + chispa(40, 9, 6.4, '#bfe0ff', 'stroke-width="1.8"') + chispa(8.6, 39.6, 6.4, '#d9c6ff', 'stroke-width="1.8"') + '<path d="M24 11.5q.9 8.6 2.4 10.3" stroke="#fff" stroke-width="1.8" opacity=".9" fill="none"/>'),
    hab: svg(deg('a', '#ffb347', '#e23a2e') + deg('b', '#ffffff', '#ffe14a'), `<polygon points="${picos(24, 24, 21.5, 14.5, 10)}" fill="url(#a)"/><path d="M27.6 7.5 13.2 26.8h8.6L19 40.5 35 20.4h-9.2z" fill="url(#b)"/>`),
    mapa: svg(deg('a', '#8fdc7a', '#3f9f56') + deg('b', '#c9f2a8', '#69bf66'), '<path d="M4.5 12.5 17 7.8v29.4L4.5 42z" fill="url(#a)"/><path d="M17 7.8l14 4.8V42l-14-4.8z" fill="url(#b)"/><path d="M31 12.6 43.5 7.8v29.4L31 42z" fill="url(#a)"/><path d="M9 34.5c4-7 8-1.5 11.5-6.5S26 23 29 24.5" stroke="#fff7d8" stroke-width="2.6" stroke-dasharray=".1 5" fill="none"/><path d="M33.5 30.500c-5.6-7-8.2-10.5-8.2-14.600a8.2 8.2 0 0 1 16.4 0c0 4.1-2.6 7.6-8.2 14.600z" fill="#ff5a4d"/><circle cx="33.5" cy="15.8" r="3.1" fill="#fff" stroke="none"/>'),
    dex: svg(deg('a', '#4fd6e8', '#1c7fb8', 1, 1), '<path d="M9.5 9.500a5 5 0 0 1 5-5H39v33.500H14.500a5 5 0 0 0-5 5z" fill="url(#a)"/><path d="M9.5 43a5 5 0 0 1 5-5H39v5.500H14.500a5 5 0 0 1-5-.500z" fill="#fff3d6"/><path d="M14.8 6.500v29.2" stroke="#0d4f7d" stroke-width="2" opacity=".6"/><g fill="#fff" stroke="none"><ellipse cx="27" cy="25.6" rx="6" ry="5"/><circle cx="19.6" cy="19.4" r="2.7"/><circle cx="24.3" cy="14.8" r="2.9"/><circle cx="30" cy="14.8" r="2.9"/><circle cx="34.5" cy="19.4" r="2.7"/></g>'),
    misiones: svg(deg('a', '#d99a56', '#8f5628') + deg('b', '#fffdf2', '#f1dfb4'), '<rect x="7.5" y="7.5" width="33" height="36" rx="5" fill="url(#a)"/><rect x="12" y="13" width="24" height="26" rx="2" fill="url(#b)" stroke-width="1.8"/><rect x="16.5" y="4" width="15" height="8.5" rx="3.5" fill="#c9d4e6"/><g fill="none" stroke="#33a852" stroke-width="3"><path d="m15.5 20.5 2.2 2.2 3.8-4.4"/><path d="m15.5 30.5 2.2 2.2 3.8-4.4"/></g><path d="M25.5 21h7M25.5 31h7" stroke="#a58a5c" stroke-width="2.6"/>'),
    cubo: svg(deg('a', '#f0c8ff', '#b06cf5') + deg('b', '#8f45e0', '#5a1fae') + deg('c', '#6d2cc4', '#3d1080'), '<path d="M24 4 42 13.5 24 23.5 6 13.500z" fill="url(#a)"/><path d="M6 13.5 24 23.500V44L6 33.500z" fill="url(#b)"/><path d="M42 13.5 24 23.500V44l18-10.500z" fill="url(#c)"/><path d="m24 8.5 9 4.8-9 5-9-5z" fill="#fff" opacity=".55" stroke="none"/>' + chispa(15, 29, 6, '#ffd9ff', 'stroke="none"') + chispa(33.5, 29, 4.5, '#e7b8ff', 'stroke="none"')),
    aldea: svg(deg('a', '#ff8d6b', '#cf3f3a') + deg('b', '#fff4d8', '#eccb92'), '<path d="M33 9.500h5.500v9H33z" fill="#b9826a"/><path d="M9.5 21.5 24 9l14.5 12.500V42h-29z" fill="url(#b)"/><path d="M24 4.5 3.8 22.300l4 4.200L24 12.200l16.2 14.3 4-4.200z" fill="url(#a)"/><path d="M19.8 42V31.500a4.2 4.2 0 0 1 8.4 0V42z" fill="#8a5230"/><rect x="31" y="27.5" width="5" height="6" rx="1" fill="#8fe0ff" stroke-width="1.8"/><rect x="12" y="27.5" width="5" height="6" rx="1" fill="#8fe0ff" stroke-width="1.8"/>'),
    candado: svg(deg('a', '#ffe08a', '#d9912a'), '<path d="M14.5 22v-6.500a9.5 9.5 0 0 1 19 0V22" fill="none" stroke-width="8"/><path d="M14.5 22v-6.500a9.5 9.5 0 0 1 19 0V22" fill="none" stroke="#cfd6e6" stroke-width="3.8"/><rect x="8.5" y="21" width="31" height="22.5" rx="5" fill="url(#a)"/><path d="M24 29v7" stroke-width="4.5"/>'),
    moneda: svg(deg('a', '#fff2a8', '#f0a01e'), '<circle cx="24" cy="24" r="19.5" fill="url(#a)"/><circle cx="24" cy="24" r="13.5" fill="none" stroke="#b86f10" stroke-width="2.2"/>' + chispa(24, 24, 9.5, '#fff8d8', 'stroke="#b86f10" stroke-width="1.6"')),
    jardin: svg(deg('a', '#b6f07a', '#3fa83c', 1, 1), '<path d="M41.5 6.500C20 6 7.5 15 8.5 30.500c.3 4.3 2.3 7.3 4 9 14 3.5 28.5-6 29-33z" fill="url(#a)"/><path d="M7.5 43C13 31 21 22.5 32 16.500M17.5 27.500l1-8.500M24 21.500l9.5 1M14.5 32.500l12 .5" fill="none" stroke="#1f6a2a" stroke-width="2.2"/>'),
    aventura: svg(deg('a', '#ffffff', '#a9b9d6'), '<path d="M8 6.500l22.5 22-4 4L5 10z" fill="url(#a)"/><path d="M40 6.500l-22.5 22 4 4L43 10z" fill="url(#a)"/><path d="m23.5 35.5 9-9M24.5 35.500l-9-9" stroke-width="6.5"/><path d="m23.5 35.5 9-9M24.5 35.500l-9-9" stroke="#ffcf4a" stroke-width="3"/><path d="m31 33.5 7 7M17 33.500l-7 7" stroke-width="7"/><path d="m31 33.5 7 7M17 33.500l-7 7" stroke="#a5622f" stroke-width="3.5"/>'),
    izq: svg('', '<path d="M30 9 15 24l15 15" stroke-width="11" fill="none"/><path d="M30 9 15 24l15 15" stroke="#fff" stroke-width="6" fill="none"/>'),
    der: svg('', '<path d="M18 9l15 15-15 15" stroke-width="11" fill="none"/><path d="M18 9l15 15-15 15" stroke="#fff" stroke-width="6" fill="none"/>'),
    sonido: svg('', '<path d="M7 18.5h8L26 9v30l-11-9.5H7z" fill="#fff"/><path d="M32 17.5a9 9 0 0 1 0 13M36.5 12a17 17 0 0 1 0 24" fill="none" stroke-width="7"/><path d="M32 17.5a9 9 0 0 1 0 13M36.5 12a17 17 0 0 1 0 24" fill="none" stroke="#fff" stroke-width="3.5"/>'),
    mudo: svg('', '<path d="M7 18.5h8L26 9v30l-11-9.5H7z" fill="#cfc8e0"/><path d="m32 19 10 10M42 19 32 29" stroke-width="8"/><path d="m32 19 10 10M42 19 32 29" stroke="#ff7a6a" stroke-width="4"/>'),
    flotar: svg('', '<rect x="6" y="10" width="36" height="28" rx="5" fill="#fff"/><rect x="22" y="23" width="16" height="11" rx="2.5" fill="#7a5fd0"/>'),
    corazon: svg(deg('a', '#ff9ab8', '#f0407a'), '<path d="M24 42C9 32 4.5 24.5 4.5 17.5A10.5 10.5 0 0 1 24 12a10.5 10.5 0 0 1 19.5 5.5C43.5 24.5 39 32 24 42z" fill="url(#a)"/><path d="M11 17.5a5.5 5.5 0 0 1 4.5-5" fill="none" stroke="#fff" stroke-width="3"/>'),
    mano: svg('', '<path d="M17.5 26V9.5a3.8 3.8 0 0 1 7.6 0V21l9.5 2.2a5.5 5.5 0 0 1 4.2 6.3L37.3 38a6.5 6.5 0 0 1-6.400 5.5h-7.400a8 8 0 0 1-6.3-3L8.5 30.6a3.5 3.5 0 0 1 5-4.900z" fill="#fff"/>'),
    pico: svg(deg('a', '#f4f8ff', '#9fb0cc'), '<path d="M27 19 9.5 40.5" stroke-width="8.5"/><path d="M27 19 9.5 40.5" stroke="#b9773f" stroke-width="4.5"/><path d="M11 12.5C20 4.5 34 5.5 41.5 15.5c1.5 6 1.2 11-.5 15C38.5 22 33 16.5 24.5 14.5 19.5 13.3 15 12.8 11 12.5z" fill="url(#a)"/>'),
    girar: svg('', '<path d="M38 15.5A17 17 0 1 0 41 25" fill="none" stroke-width="9"/><path d="M38 15.5A17 17 0 1 0 41 25" fill="none" stroke="#fff" stroke-width="4.5"/><path d="M41.5 5v13.5H28z" fill="#fff"/>'),
    deshacer: svg('', '<path d="M14 19h16a10.5 10.5 0 0 1 0 21H18" fill="none" stroke-width="9.5"/><path d="M14 19h16a10.5 10.5 0 0 1 0 21H18" fill="none" stroke="#fff" stroke-width="4.8"/><path d="M19.5 7.5v23L5.5 19z" fill="#fff"/>'),
    vista: svg(deg('a', '#c9b8ff', '#7a5fd0'), '<path d="M24 5 43 15.5 24 26 5 15.5z" fill="url(#a)"/><path d="M8 26c1 7 8 12 16.5 12" fill="none" stroke-width="8"/><path d="M8 26c1 7 8 12 16.5 12" fill="none" stroke="#fff" stroke-width="4"/><path d="M23 30v15.5L34 38z" fill="#fff"/>'),
    ampliar: svg('', '<path d="M5.5 5.5H20L14.5 11l7 7-3.5 3.5-7-7-5.5 5.5zM42.5 42.5H28l5.5-5.5-7-7 3.5-3.5 7 7 5.5-5.5zM42.5 5.5V20L37 14.5l-7 7-3.5-3.5 7-7L28 5.5zM5.5 42.5V28l5.5 5.5 7-7 3.5 3.5-7 7 5.5 5.5z" fill="#fff"/>'),
    bloque: svg(deg('a', '#a6e06a', '#5fae3c'), '<path d="M24 4.5 42.5 14 24 23.5 5.5 14z" fill="url(#a)"/><path d="M5.5 14 24 23.5V44L5.5 34z" fill="#9a6a42"/><path d="M42.5 14 24 23.5V44l18.5-10z" fill="#7a5030"/><path d="M5.5 14 24 23.5v5l-5-2.5-4 2-5-3.5-4.5 1zM42.5 14 24 23.5v5l5-2 4.5 1 5-4 4 .5z" fill="#5fae3c" stroke-width="1.5"/>'),
    mueble: svg(deg('a', '#8fb8ff', '#4a72d0'), '<path d="M10 20v-7a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v7z" fill="url(#a)"/><path d="M9 38v4M39 38v4" stroke-width="5"/><path d="M4.5 23a4.5 4.5 0 0 1 9 0v5h21v-5a4.5 4.5 0 0 1 9 0v15h-39z" fill="url(#a)"/>'),
    adorno: svg(deg('a', '#9ae070', '#3f9a45'), '<path d="M24 28C14 28 7 21 7 11c9 0 16 5 17 13 1-10 7-17 17-18 1 13-6 21-17 22z" fill="url(#a)"/><path d="M12 29h24l-3.5 15h-17z" fill="#d9774a"/>'),
    suelo: svg('', '<path d="M24 9 46 21.5 24 34 2 21.5z" fill="#d9a066"/><path d="M13 15.2 35 27.8M35 15.2 13 27.8" stroke-width="2"/><path d="M2 21.5 24 34v6L2 27.5zM46 21.5 24 34v6l22-12.5z" fill="#a56f3f"/>'),
    pared: svg('', '<rect x="5" y="7" width="38" height="34" rx="2" fill="#d97b5a"/><path d="M5 18.3h38M5 29.6h38M18 7v11.3M31 7v11.3M11.5 18.3v11.3M24.5 18.3v11.3M37 18.3v11.3M18 29.6V41M31 29.6V41" stroke="#f3dcc8" stroke-width="2.2"/>'),
    reloj: svg('', '<circle cx="24" cy="24" r="18.5" fill="#fff"/><path d="M24 13v11.5l8 4.5" fill="none" stroke-width="4"/>'),
    cerrar: svg('', '<path d="M14 14l20 20M34 14 14 34" stroke="#fff" stroke-width="6.5" fill="none"/>'),
    calavera: svg(deg('a', '#ffffff', '#c9c2dc'), '<path d="M24 5C13 5 6.5 12.5 6.5 22c0 5.5 2.4 9.500 6 12v6.500a2.500 2.500 0 0 0 2.500 2.500h18a2.500 2.500 0 0 0 2.500-2.500V34c3.600-2.500 6-6.500 6-12C41.500 12.500 35 5 24 5z" fill="url(#a)"/><circle cx="16.500" cy="23" r="4.800" fill="#2a1038" stroke="none"/><circle cx="31.500" cy="23" r="4.800" fill="#2a1038" stroke="none"/><path d="M24 28.500l-2.200 4.500h4.400z" fill="#2a1038" stroke="none"/><path d="M19.500 37v5.500M24 37v5.500M28.500 37v5.500" stroke-width="2"/>'),
    trofeo: svg(deg('a', '#fff0a0', '#f0a01e'), '<path d="M13 10H5.500c0 8 3 13 9.500 14M35 10h7.500c0 8-3 13-9.500 14" fill="none" stroke-width="7.500"/><path d="M13 10H5.500c0 8 3 13 9.500 14M35 10h7.500c0 8-3 13-9.500 14" fill="none" stroke="#ffc94a" stroke-width="3.200"/><path d="M12 5.500h24V17c0 8-5 13.500-12 13.500S12 25 12 17z" fill="url(#a)"/><path d="M21 30h6v6h-6z" fill="#e0912a"/><path d="M14.500 36h19v7h-19z" fill="#8a5230"/><path d="M17.500 9.500v8" stroke="#fff" stroke-width="3" opacity=".85"/>'),
    huevo: svg(deg('a', '#fffaf0', '#f0cf9a'), '<path d="M24 4c8.500 0 15.500 12 15.500 22.500S32.500 44 24 44 8.500 37 8.500 26.500 15.500 4 24 4z" fill="url(#a)"/><g fill="#ff9f5a" stroke="none"><circle cx="17" cy="20" r="3.400"/><circle cx="29.500" cy="15.500" r="2.600"/><circle cx="31" cy="29" r="4"/><circle cx="19" cy="33.500" r="2.800"/></g><path d="M16 13.500a14 14 0 0 1 4-4.500" fill="none" stroke="#fff" stroke-width="3"/>'),
    cofre: svg(deg('a', '#d99550', '#8f5628') + deg('b', '#ffe597', '#eaa02c'), '<path d="M5.500 22v-4C5.500 11 10 6.500 17 6.500h14c7 0 11.500 4.500 11.500 11.500v4z" fill="url(#a)"/><path d="M5.500 22h37v19.500h-37z" fill="url(#a)"/><path d="M5.500 20h37v5h-37zM12 7.500v34M36 7.500v34" fill="none" stroke="#1a1024" stroke-width="6"/><path d="M5.500 22.500h37M12 7.500v34M36 7.500v34" fill="none" stroke="#ffc94a" stroke-width="3"/><rect x="18.500" y="17.500" width="11" height="12.500" rx="3" fill="url(#b)"/><path d="M24 22.500v3" stroke-width="3.400"/>'),
    evolucion: svg(deg('a', '#c8ffd8', '#35c06a'), '<path d="M24 4.500 39 21h-8v8H17v-8H9z" fill="url(#a)"/><path d="M17 33.500h14v4H17zM17 41h14v2.500H17z" fill="#8df0b0"/>'),
    cambio: svg(deg('a', '#9fe0ff', '#3f8fe0') + deg('b', '#ffe597', '#f0a01e'), '<path d="M5 16h24V8l14 12.500H5z" fill="url(#a)"/><path d="M43 32H19v8L5 27.500h38z" fill="url(#b)"/>'),
    chat: svg(deg('a', '#ffffff', '#cbbdf5'), '<path d="M11 7h26a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H24l-10.500 9V33H11a6 6 0 0 1-6-6V13a6 6 0 0 1 6-6z" fill="url(#a)"/><g fill="#6a50b8" stroke="none"><circle cx="15.500" cy="20" r="2.800"/><circle cx="24" cy="20" r="2.800"/><circle cx="32.500" cy="20" r="2.800"/></g>'),
    gremio: svg(deg('a', '#ff8d6b', '#c93050') + deg('b', '#fff', '#ffd98a'), '<path d="M8 5h32v24c0 7-7 11.500-16 15.500C15 40.500 8 36 8 29z" fill="url(#a)"/><path d="M24 11l3.700 7.600 8.300 1.200-6 5.900 1.400 8.300L24 30l-7.400 4 1.400-8.300-6-5.900 8.300-1.200z" fill="url(#b)" stroke-width="1.800"/>'),
    bandera: svg(deg('a', '#ff9a7a', '#dc3d44'), '<path d="M12 4.500V44" stroke-width="7"/><path d="M12 4.500V44" stroke="#d9dff0" stroke-width="3"/><path d="M13.500 7c8-4 13 4 26 0v18c-13 4-18-4-26 0z" fill="url(#a)"/>'),
  };
})();

// ---------- clima: nube, sol, viento… con trazo grueso para que se entienda a 26 px ----------
const ICO_CLIMA = (() => {
  const svg = (d, c) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><defs>${d}</defs><g stroke="#1a1024" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${c}</g></svg>`);
  const nube = (a, b, y = 0) => [`<linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, `<path transform="translate(0 ${y})" d="M13.5 30a8.500 8.500 0 0 1-.8-16.950 12 12 0 0 1 22.600-1.200A9.300 9.300 0 0 1 35 30z" fill="url(#n)"/>`];
  const raya = (d, col, w = 4) => `<path d="${d}" fill="none" stroke-width="${w + 4}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`, bola = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke-width="2"/>`;
  const copo = (x, y) => raya(`M${x} ${y - 4}v8M${x - 3.6} ${y - 2}l7.200 4M${x - 3.6} ${y + 2}l7.200-4`, '#fff', 1.8), blanca = nube('#ffffff', '#b9cdf0'), gris = nube('#aeb6d2', '#6b7398'), alta = nube('#ffffff', '#b9cdf0', -3);
  const aire = 'M5 17h22a5.500 5.500 0 1 0-5.500-5.500M5 25.500h32a6 6 0 1 1-6 6M5 34h14a5 5 0 1 1-5 5';
  return {
    despejado: svg('<radialGradient id="a"><stop offset="0" stop-color="#fff8c8"/><stop offset="1" stop-color="#ffb62e"/></radialGradient>', raya('M24 3.500v5M24 39.500v5M3.500 24h5M39.500 24h5M9.500 9.500l3.500 3.500M35 35l3.500 3.500M38.500 9.500 35 13M13 35l-3.500 3.500', '#ffc94a', 3.4) + '<circle cx="24" cy="24" r="11.500" fill="url(#a)"/>'),
    lluvia: svg(blanca[0], blanca[1] + raya('M15 35l-2.500 7M24.500 35 22 42M34 35l-2.500 7', '#5ec4ff', 3.4)),
    tormenta: svg(gris[0], gris[1] + '<path d="M26 23 16.500 35.500h6.500L20 46l12-14.500h-6.500L29 23z" fill="#ffe14a"/>'),
    nieve: svg(blanca[0], blanca[1] + copo(13.5, 38) + copo(24.5, 41) + copo(35.500, 38)),
    ventisca: svg('', raya(aire, '#e8f4ff', 3.6) + copo(40, 13) + copo(32, 42)),
    niebla: svg(alta[0], alta[1] + raya('M7 34h30M12 41.500h28', '#d5dcf0', 3.6)),
    viento: svg('', raya(aire, '#c8f2e4', 3.6)),
    arena: svg('', raya('M4 14c7-6 12 5 20 0s13 4 20 0M4 24c7-6 12 5 20 0s13 4 20 0', '#ffc879', 3.8) + bola(9, 35, 2.6, '#ffdc9c') + bola(20, 40, 2.6, '#f0b05a') + bola(30, 34.500, 2.600, '#ffdc9c') + bola(39, 41, 2.6, '#f0b05a')),
    ceniza: svg(gris[0], gris[1] + bola(13, 37, 2.8, '#ff9a4a') + bola(24, 41.500, 2.800, '#ffcf6a') + bola(35, 36.500, 2.800, '#ff7a3a')),
  };
})();

// ---------- símbolos de cada tipo, iconos de habilidad y runas ----------
// La runa lleva grabado el mismo dibujo que la habilidad que sube: así se reconoce de un vistazo cuál va con cuál.
const SIMBOLO_TIPO = {
  fuego: { d: 'M24.5 2.500c1.5 9 12.5 13.5 12.5 26a13 13 0 0 1-26 0c0-6 3-9.5 5-14 1.2 4.2 2.6 5.8 4.6 6.800C20.5 15.5 21.5 9 24.5 2.500z', x: '<path d="M24.2 27c1 4 5 5.2 5 9.200a5.2 5.2 0 0 1-10.4 0c0-4 4.4-5.2 5.4-9.200z" fill="#fff" opacity=".85" stroke="none"/>' },
  agua: { d: 'M24 2.500c7 10.2 13.5 17.5 13.5 26a13.5 13.5 0 0 1-27 0C10.5 20 17 12.7 24 2.500z', x: '<path d="M16.5 29a7.8 7.8 0 0 0 5.6 7.4" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>' },
  planta: { d: 'M41 6C20 6 7.5 16.5 8.7 30.500c.4 4 2 7.2 4.1 8.900C27 42.5 41.5 32 41 6z', x: '<path d="M7.5 43.500C13 32 21 23 32 16" fill="none" stroke="#fff" stroke-width="2.8" opacity=".85"/>' },
  rayo: { d: 'M29.5 2.5 9.5 27H21l-4.5 18.500L38.5 20H26.500z', x: '' },
  tierra: { d: 'M6.5 34 13 16.5 23.5 6 36 12.5 42.5 28 35 40.500H14z', x: '<path d="m13 16.5 10 8.5 13-12.500M23 25l-3.5 15.500M23 25l19.5 3" fill="none" stroke="#fff" stroke-width="2.2" opacity=".6"/>' },
  aire: { linea: 'M5 17.500h23.500a6.2 6.2 0 1 0-6.2-6.200M5 26h32a6.5 6.5 0 1 1-6.5 6.500M5 34.500h13a5.2 5.2 0 1 1-5.2 5.2' },
  psiquico: { d: 'M2.5 24C9 13 16 8.5 24 8.500S39 13 45.5 24C39 35 32 39.5 24 39.500S9 35 2.5 24z', x: '<circle cx="24" cy="24" r="9" fill="#2a1030" stroke="none"/><circle cx="24" cy="24" r="4.6" fill="#fff" stroke="none"/><circle cx="28.5" cy="19.5" r="2" fill="#fff" stroke="none"/>' },
  sagrado: { d: 'M24 1.500l4.6 9.3 9.8-3.6-3.6 9.8 9.3 4.600v4.800l-9.3 4.6 3.6 9.8-9.8-3.600L24 46.500l-4.6-9.3-9.8 3.6 3.6-9.8-9.3-4.600v-4.800l9.3-4.6-3.6-9.8 9.8 3.600z', x: '<circle cx="24" cy="24" r="7.5" fill="#fff" opacity=".9" stroke="none"/>' },
  oscuro: { d: 'M31.5 4A20.5 20.5 0 1 0 44 31.5 17 17 0 0 1 31.5 4z', x: '<path d="M12.5 22a13 13 0 0 1 7-10.5" fill="none" stroke="#fff" stroke-width="2.8" opacity=".8"/>' },
  fisico: { d: 'M42.5 4.500l-1.3 9.300L22 33l3.6 3.6-3.3 3.3-5.3-5.3-6.6 6.600a3.2 3.2 0 0 1-4.6-4.600l6.6-6.6-5.3-5.3 3.3-3.300L14 25 33.2 5.800z', x: '<path d="M37 9.5 18.5 28" fill="none" stroke="#fff" stroke-width="2.2" opacity=".85"/>' },
};
const _icoHecho = {};
function _simbolo(el, x, y, tam, giro) { // el dibujo del tipo, centrado en (x, y)
  const q = SIMBOLO_TIPO[el], k = tam / 48, b = (3.2 / k).toFixed(2), t = `<g transform="translate(${x} ${y}) rotate(${giro || 0}) scale(${k.toFixed(3)}) translate(-24 -24)">`;
  if (q.linea) return `${t}<path d="${q.linea}" fill="none" stroke="#120a1c" stroke-width="${4.6 + 2 * b}"/><path d="${q.linea}" fill="none" stroke="url(#s)" stroke-width="4.6"/></g>`;
  return `${t}<path d="${q.d}" fill="url(#s)" stroke="#120a1c" stroke-width="${b}"/>${q.x}</g>`;
}
function _dibujoHab(el, k) { // la composición de cada habilidad, en un cuadro de 96
  const s = (x, y, t, g) => _simbolo(el, x, y, t, g), forma = (d, w = 3.4) => `<path d="${d}" fill="url(#s)" stroke="#120a1c" stroke-width="${w}"/>`;
  const aro = (y, rx, ry) => `<ellipse cx="48" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#120a1c" stroke-width="10"/><ellipse cx="48" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="url(#s)" stroke-width="5"/>`;
  const medio = (y, rx, ry) => { const d = `M${48 - rx} ${y}a${rx} ${ry} 0 0 0 ${2 * rx} 0`; return `<path d="${d}" fill="none" stroke="#120a1c" stroke-width="10"/><path d="${d}" fill="none" stroke="url(#s)" stroke-width="5"/>`; }; /* la parte de delante del aro, por encima del dibujo */
  const mas = (x, y, t) => { const a = t * 0.17, b = t / 2; return forma(`M${x - a} ${y - b}h${2 * a}v${b - a}h${b - a}v${2 * a}h${a - b}v${b - a}h${-2 * a}v${a - b}h${a - b}v${-2 * a}h${b - a}z`); };
  const esc = (x, y, t) => { const e = t / 48; return forma(`M${x} ${y - 24 * e}c${6 * e} ${5 * e} ${12 * e} ${6.5 * e} ${19 * e} ${6.5 * e}v${15 * e}c0 ${12 * e}${-8 * e} ${20 * e}${-19 * e} ${26 * e}c${-11 * e}${-6 * e}${-19 * e}${-14 * e}${-19 * e}${-26 * e}v${-15 * e}c${7 * e} 0 ${13 * e}${-1.5 * e} ${19 * e}${-6.5 * e}z`); };
  const flecha = (x, y, a) => forma(`M${x} ${y}l${a} ${a * 1.15}h${-a * 0.52}v${a * 1.5}h${-a * 0.96}v${-a * 1.5}h${-a * 0.52}z`);
  const estela = (d) => `<path d="${d}" fill="none" stroke="#120a1c" stroke-width="9"/><path d="${d}" fill="none" stroke="url(#s)" stroke-width="4.5"/>`;
  return {
    golpe: () => estela('M14 82 36 60M14 62l12-12M34 82l12-12') + s(59, 37, 54, el === 'fisico' ? 0 : 38),
    rafaga: () => s(48, 27, 37) + s(27, 64, 37) + s(69, 64, 37),
    zona: () => aro(71, 36, 13) + s(48, 41, 53) + medio(71, 36, 13),
    cond: () => '<circle cx="48" cy="48" r="35" fill="none" stroke="#120a1c" stroke-width="10"/><circle cx="48" cy="48" r="35" fill="none" stroke="url(#s)" stroke-width="5" stroke-dasharray="38 17"/>' + s(48, 48, 43),
    condz: () => aro(71, 36, 13) + s(23, 45, 27) + s(73, 45, 27) + s(48, 34, 36) + medio(71, 36, 13),
    cura: () => mas(48, 48, 68) + s(48, 48, 25),
    curaz: () => aro(71, 36, 13) + mas(48, 41, 54) + medio(71, 36, 13),
    escudo: () => esc(48, 47, 74) + `<g opacity=".95">${s(48, 46, 31)}</g>`,
    escudoz: () => aro(71, 36, 13) + esc(48, 40, 56) + s(48, 39, 23) + medio(71, 36, 13),
    poder: () => flecha(23, 40, 13) + flecha(73, 40, 13) + flecha(48, 16, 20),
  }[k]();
}
const _defsS = (el) => `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tono(ELEMENTOS[el].claro, 1.35)}"/><stop offset=".45" stop-color="${ELEMENTOS[el].claro}"/><stop offset="1" stop-color="${tono(ELEMENTOS[el].color, 1.12)}"/></linearGradient>`;
const _svg96 = (defs, c) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="192" height="192"><defs>${defs}</defs><g stroke-linejoin="round" stroke-linecap="round">${c}</g></svg>`);
function icoHab(el, k) { // habilidad: chapa del color de su tipo
  const id = 'h' + el + k; if (_icoHecho[id]) return _icoHecho[id]; const c = ELEMENTOS[el].color;
  return (_icoHecho[id] = _svg96(_defsS(el) + `<radialGradient id="f" cx=".5" cy=".3" r=".85"><stop offset="0" stop-color="${tono(c, 0.72)}"/><stop offset="1" stop-color="${tono(c, 0.2)}"/></radialGradient>`,
    `<rect x="2.5" y="2.5" width="91" height="91" rx="22" fill="url(#f)" stroke="#120a1c" stroke-width="5"/><rect x="5.5" y="5.5" width="85" height="85" rx="19" fill="none" stroke="${tono(c, 1.25)}" stroke-width="2.2" opacity=".85"/><path d="M10 26Q12 10 27 9.500h42Q84 10 86 26 66 18 48 18T10 26z" fill="#fff" opacity=".16"/><g transform="translate(48 48) scale(.86) translate(-48 -48)">${_dibujoHab(el, k)}</g>`));
}
function icoRuna(el, k) { // runa: piedra tallada con el dibujo encendido
  const id = 'r' + el + k; if (_icoHecho[id]) return _icoHecho[id]; const c = ELEMENTOS[el].color, piedra = 'M31 4.5 66 3l20 16.5 6 31L78.5 81 50 93 20 83.5 4 53.500l5-31z', dentro = 'M33.5 13 63 12l15.5 13 4.5 25-10.5 23.500L50 82.5 26.5 75 13.5 51.5 17.5 27z';
  return (_icoHecho[id] = _svg96(_defsS(el) + `<linearGradient id="p" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#d9d3e6"/><stop offset=".45" stop-color="#8d86a4"/><stop offset="1" stop-color="#4b4560"/></linearGradient><radialGradient id="i" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${tono(c, 0.8)}"/><stop offset=".62" stop-color="${tono(c, 0.34)}"/><stop offset="1" stop-color="${tono(c, 0.16)}"/></radialGradient>`,
    `<path d="${piedra}" fill="url(#p)" stroke="#120a1c" stroke-width="4.5"/><path d="M9 22.5 31 4.5 66 3l20 16.5" fill="none" stroke="#fff" stroke-width="2.2" opacity=".7"/><path d="m86 19.5-7.5 5.500M92 50.5 83 50M78.5 81l-6-7.500M50 93V82.500M20 83.500l6.5-8.500M4 53.500l9.5-2M9 22.500l8.5 4.500M31 4.500l2.5 8.5" stroke="#2a2438" stroke-width="1.8" opacity=".55" fill="none"/><path d="${dentro}" fill="url(#i)" stroke="#1c1428" stroke-width="3"/><path d="${dentro}" fill="none" stroke="${tono(c, 1.3)}" stroke-width="1.5" opacity=".75"/><g transform="translate(48 47.5) scale(.72) translate(-48 -48)">${_dibujoHab(el, k)}</g>`));
}
function icoTipo(el) { // solo el símbolo del tipo
  const id = 't' + el; return _icoHecho[id] || (_icoHecho[id] = _svg96(_defsS(el), _simbolo(el, 48, 48, 88)));
}
