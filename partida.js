// Copia de la partida (25-12-2026). Todo vive en el navegador: si se borran sus datos o se cambia de móvil, se pierden cien horas de juego.
// Desde la portada se guarda en un archivo y se vuelve a cargar. Para quitarlo: sacar partida.js de JS_M en herramientas/web.js.
(() => {
  /* El navegador puede borrar los datos de una página cuando le falta sitio: se le pide que estos no. Chrome lo decide sin preguntar; a los que preguntan (Firefox) no se les pide. */
  try { if (navigator.userAgentData && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  const portada = document.getElementById('toque'); if (!portada) return;
  const CUANDO = CLAVE + '-copia', ICO = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc4ff"/><stop offset="1" stop-color="#3a62d0"/></linearGradient></defs><g stroke="#1a1024" stroke-width="2.4" stroke-linejoin="round"><path d="M5 9a4 4 0 0 1 4-4h26l8 8v26a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="url(#a)"/><path d="M13 5h19v13H13z" fill="#f2f6ff"/><path d="M25 8h4v7h-4z" fill="#3a62d0" stroke-width="1.600"/><path d="M11 26h26v17H11z" fill="#fffdf2"/><path d="M16 32h16M16 37h11" stroke="#8a93b8" stroke-width="2.200" stroke-linecap="round"/></g></svg>');
  const kizunas = (e) => e.equipo.length + (e.caja || []).length, mayor = (e) => Math.max(1, ...Object.values(e.cr || {}).map((c) => c.nivel || 1));
  const resumen = (e) => { const d = e.difMax || 0, p = d === (e.dif || 0) ? e.profMax || 0 : ((e.profD || {})[d] || {}).profMax || 0; return `${DIFS[d].n} ${Math.floor(p / PLANTAS_POR_ZONA) + 1}-${(p % PLANTAS_POR_ZONA) + 1} · ${kizunas(e)} Kizuna · nivel ${mayor(e)}`; };
  const hace = (t) => { const n = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(+t).setHours(0, 0, 0, 0)) / 86400000 + 0.5); return n < 1 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`; }, ultima = () => { try { return +localStorage.getItem(CUANDO) || 0; } catch (e) { return 0; } };
  const hayPartida = () => typeof E !== 'undefined' && E.equipo && E.equipo.length > 0, hecha = () => { try { localStorage.setItem(CUANDO, Date.now()); } catch (e) {} etiqueta(); };
  const archivo = () => { const hoy2 = new Date(), dos = (n) => String(n).padStart(2, '0'); return new File([JSON.stringify({ kizuna: 1, fecha: Date.now(), partida: JSON.parse(localStorage.getItem(CLAVE)) })], `kizuna-${hoy2.getFullYear()}-${dos(hoy2.getMonth() + 1)}-${dos(hoy2.getDate())}.txt`, { type: 'text/plain' }); };
  const sePuedeEnviar = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['a'], 'a.txt', { type: 'text/plain' })] })); } catch (e) { return false; } };
  let caja = null, fondo = null; const cerrar = () => { [caja, fondo].forEach((x) => x && x.remove()); caja = fondo = null; };
  const cab = (tit, sub) => h('div', { class: 'fo-cab' }, h('img', { class: 'pa-ico', src: ICO, alt: '' }), h('div', null, h('b', null, tit), h('small', null, sub)));
  function hoja(...L) { cerrar(); fondo = h('div', { class: 'fo-fondo', onclick: cerrar }); caja = h('div', { class: 'ficha-obj pa-hoja' }, ...L); document.body.append(fondo, caja); }
  const linea = (t, cl) => h('p', { class: 'fo-linea' + (cl ? ' ' + cl : '') }, t), boton = (t, f, cl, a) => h('button', { class: cl || '', 'data-a': a, onclick: f }, t);
  function guarda() { try { const f = archivo(), u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); hecha(); abre('Copia guardada en tus descargas'); } catch (e) { abre('No se ha podido guardar la copia'); } }
  async function envia() { try { await navigator.share({ files: [archivo()] }); hecha(); abre('Copia enviada'); } catch (e) {} }
  /* Solo se acepta lo que de verdad es una partida; los textos llegan sin «<» para que nadie cuele nada dentro de un nombre. */
  function lee(txt) { try { const q = JSON.parse(txt, (k, v) => (typeof v === 'string' ? v.replace(/</g, '‹') : v)), e = q && (q.partida || q); return e && e.v === 2 && Array.isArray(e.equipo) && e.equipo.length && e.cr && e.equipo.every((id) => e.cr[id] && e.cr[id].linea) && Array.isArray(e.inv) ? { e, fecha: q.fecha || e.ultimo || Date.now() } : null; } catch (x) { return null; } }
  function carga(q) {
    window._arrancado = false; /* desde aquí no se guarda más: si no, al recargar se escribiría encima la partida de ahora */
    try { const ya = localStorage.getItem(CLAVE); if (ya && hayPartida()) localStorage.setItem(CLAVE + '-antes', ya); } catch (e) {}
    try { localStorage.setItem(CLAVE, JSON.stringify(q.e)); localStorage.setItem(CUANDO, q.fecha); } catch (e) { window._arrancado = true; return abre('El navegador no deja guardar esa partida'); } location.reload();
  }
  function elige() { const i = h('input', { type: 'file' }); i.style.display = 'none'; i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; const q = f.size < 8e6 ? lee(await f.text()) : null; if (!q) return abre('Ese archivo no es una copia de Kizuna');
      if (!hayPartida()) return carga(q); hoja(cab('¿Cargar esta copia?', 'Es del ' + new Date(q.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })), h('div', { class: 'pa-cambio' }, h('small', null, 'La copia'), h('b', null, resumen(q.e)), h('small', null, 'Sustituye a la de ahora'), h('b', { class: 'vieja' }, resumen(E))), h('div', { class: 'fo-bot' }, boton('Cancelar', () => abre(), '', 'no'), boton('Cargarla', () => carga(q), 'principal', 'si'))); }; document.body.append(i); i.click(); }
  function abre(nota) {
    const si = hayPartida(), u = ultima(); hoja(cab(si ? 'Tu partida' : '¿Ya tenías una partida?', si ? resumen(E) : 'Cárgala desde el archivo de tu copia'), si ? linea('Se guarda sola en este navegador. Con una copia no la pierdes si borras sus datos o cambias de móvil.') : null, nota ? linea(nota, /^(No|Ese|El)/.test(nota) ? 'falta' : 'ok') : si ? linea('Última copia: ' + (u ? hace(u) : 'nunca') + '.') : null,
      si ? h('div', { class: 'fo-bot' }, boton('Guardar copia', guarda, 'principal', 'guardar'), sePuedeEnviar() ? boton('Enviar', envia, '', 'enviar') : null) : null, h('div', { class: 'fo-bot' }, boton('Cargar una copia', elige, si ? '' : 'principal', 'cargar'), boton('Cerrar', cerrar, '', 'cerrar')));
  }
  const b = h('button', { class: 'pa-boton' }), etiqueta = () => { b.textContent = hayPartida() ? 'Copia de la partida' : 'Cargar una copia'; };
  for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click']) b.addEventListener(ev, (e) => { e.stopPropagation(); if (ev === 'click') abre(); }, { passive: true }); etiqueta(); portada.append(h('div', { class: 'pa-fila' }, b));
  new MutationObserver((l, o) => { if (!portada.isConnected) { cerrar(); o.disconnect(); } }).observe(document.body, { childList: true });
})();
