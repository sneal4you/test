const MENU_ARTE = { misiones: 'misiones', aldea: 'aldea', equipo: 'bicho', hab: 'habilidades', cubo: 'cubo', mejoras: 'mejoras', mapa: 'mapa', dex: 'dex' };
// Interfaz: HUD de la franja, selección del huevo inicial y panel de menús (equipo, mochila, mejoras, mapa, bichodex).

const $ = (id) => document.getElementById(id);
function h(tag, props, ...hijos) {
  const e = document.createElement(tag);
  for (const k in props || {}) {
    if (k === 'class') e.className = props[k]; else if (k === 'style') e.style.cssText = props[k];
    else if (k.startsWith('on')) e[k] = props[k]; else if (props[k] != null && props[k] !== false) e.setAttribute(k, props[k]);
  }
  for (const x of hijos.flat(3)) if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(junta(x)));
  return e;
}
function lienzo(w, hh, clase) { const c = h('canvas', { width: w, height: hh, class: clase }); c.getContext('2d').imageSmoothingEnabled = false; return c; }
const HOJAS = { objetos: [5, 5], menu: [6, 1], habilidades: [3, 4], mejoras: [10, 1], varios: [4, 1] };
function hojaIcono(hoja, col, fila, tam) {
  if (window.MOVIL && hoja === 'varios' && !col && !fila) return h('img', { class: 'icono', src: ICO_SVG.moneda, alt: 'Oro', style: `width:${tam || 32}px;height:${tam || 32}px` });
  tam = tam || 32; const [c, f] = HOJAS[hoja];
  return h('span', { class: 'icono', style: `width:${tam}px;height:${tam}px;background:url(iconos/${hoja}.png) -${col * tam}px -${fila * tam}px/${c * tam}px ${f * tam}px` });
}
function iconoObjeto(it) {
  if (window.MOVIL) {
    const carpetas = { arma: 'piezas/arma', escudo: 'piezas/escudo', casco: 'piezas/casco', armadura: 'piezas/armadura', guantes: 'piezas/guantes', botas: 'piezas/botas', anillo: 'piezas/anillo', colgante: 'piezas/colgante' }; // arte nuevo (ChatGPT); si falta, el clásico
    const carpeta = carpetas[it.tipo];
    if (carpeta && Number.isInteger(it.r) && it.r >= 0 && it.r < RAREZAS.length) {
      const im = h('img', { class: 'icono objeto-movil', width: 32, height: 32, alt: '', draggable: 'false' });
      const prov = { arma: 'gemas/norte', guantes: 'gemas/norte', armadura: 'gemas/sur', casco: 'gemas/sur', escudo: 'gemas/este', botas: 'gemas/oeste', anillo: 'pildoras', colgante: 'auras' }[it.tipo]; // provisional hasta tener el arte de las piezas
      im.onerror = () => { if (prov && !im._prov) { im._prov = 1; im.src = `iconos-movil/${prov}/${it.r}.webp`; } else im.replaceWith(iconoObjetoClasico(it)); };
      im.src = `iconos-movil/${carpeta}/${it.r}.webp`;
      return im;
    }
  }
  return iconoObjetoClasico(it);
}
function iconoObjetoClasico(it) {
  const DIR = { cristal_n: 'norte', cristal_s: 'sur', cristal_e: 'este', cristal_o: 'oeste' }, ruta0 = DIR[it.tipo] ? `iconos/gemas/${DIR[it.tipo]}-` : `iconos/${it.tipo}-`, ruta = imagenArte(ruta0 + it.r + '.png') ? ruta0 + it.r + '.png' : ruta0 + Math.min(4, it.r) + '.png', ia = imagenArte(ruta);
  if (ia) { const s = h('span', { class: 'icono', style: `width:32px;height:32px;background:url(${ruta}) center/contain no-repeat;image-rendering:auto` }); return s; }
  if (it.tipo.startsWith('cristal')) {
    const c = lienzo(96, 96), x = c.getContext('2d'), col = TIPOS_OBJ[it.tipo].color; x.scale(3, 3); c.classList.add('gema');
    const R = Math.min(4, it.r), F = [[7, 7, 25, 7, 25, 25, 7, 25], [16, 4, 29, 27, 3, 27], [16, 2, 28, 9, 28, 23, 16, 30, 4, 23, 4, 9], [16, 1, 29, 14, 16, 31, 3, 14], [16, 1, 20, 11, 31, 12, 22, 19, 25, 30, 16, 24, 7, 30, 10, 19, 1, 12, 12, 11]][R], sz = [0.6, 0.72, 0.84, 0.94, 1][R];
    const capa = (esc, dy, color) => { x.save(); x.translate(16, 16 + dy); x.scale(sz * esc, sz * esc); x.translate(-16, -16); poli(x, F, color); x.restore(); };
    capa(1, 0, tono(col, 0.4)); capa(0.78, 0, col); capa(0.4, -3, tono(col, 1.6));
    x.fillStyle = '#fff'; x.fillRect(13, 10, 2, 2); if (R >= 3) { x.fillRect(26, 4, 2, 2); x.fillRect(4, 24, 1, 1); x.fillRect(27, 22, 1, 1); }
    return c;
  }
  const e = hojaIcono('objetos', Math.min(4, it.r), it.tipo === 'aura' ? 3 : 0);
  if (it.tpl) e.style.background = `url(iconos/obj/${it.tpl}.png) 0 0/32px 32px no-repeat, ` + e.style.background;
  return e;
  const c = lienzo(16, 16), x = c.getContext('2d'), col = RAREZAS[it.r].color, osc = tono(col, 0.55);
  if (it.tipo === 'foco') { poli(x, [8, 1, 14, 8, 8, 15, 2, 8], osc); poli(x, [8, 3, 12, 8, 8, 13, 4, 8], col); poli(x, [8, 3, 10, 6, 8, 8, 6, 6], '#fff'); }
  else if (it.tipo === 'coraza') { poli(x, [2, 2, 14, 2, 14, 9, 8, 15, 2, 9], osc); poli(x, [4, 4, 12, 4, 12, 8, 8, 12, 4, 8], col); x.fillStyle = '#fff'; x.fillRect(5, 5, 2, 3); }
  else { x.strokeStyle = '#d8c070'; x.lineWidth = 1.5; x.beginPath(); x.arc(8, 5, 4, 0, 6.3); x.stroke(); elip(x, 8, 11, 3.5, 3.5, osc); elip(x, 8, 11, 2.3, 2.3, col); x.fillStyle = '#fff'; x.fillRect(7, 10, 1, 1); }
  return c;
}
const medidor = (f, col) => h('div', { class: 'medidor' }, h('i', { style: `width:${lim(f, 0, 1) * 100}%;background:${col}` }));
const textoStats = (s) => Object.keys(s).filter((k) => k !== 'txt').map((k) => `+${String(s[k]).replace('.', ',')} ${NOMBRE_STAT[k]}`).join(' · ') + (s.txt ? '\n' + s.txt : '');

let panelAbierto = false, pest = 'equipo', selId = null, refGiro = null, refMapa = null, vivos = [], tHud = 0;
const PEST = { equipo: 'Bicho', hab: 'Habilidades', cubo: 'Cubo', mejoras: 'Constelaciones', mapa: 'Mapa', dex: 'Bichodex' }, ICO = { equipo: '✦', hab: '✪', mejoras: '▲', fusion: '▣', mapa: '◈', dex: '❖' };

function abrirPanel(b) {
  panelAbierto = b; if (!b) { pestVista = null; if (window.MOVIL) { arconAbierto = false; moverVarios = false; } } $('panel').classList.toggle('abierto', b); $('bMenu').classList.toggle('activo', b);
  ipcRenderer.send('panel', b, anchoPanel()); if (b) pintarPanel();
}
let pestVista = null; // la última pestaña que se vio abierta
function pintarPanel() {
  if (pest === 'mejoras' && pestVista !== 'mejoras' && typeof arbolCam !== 'undefined') { arbolAjustar = true; nodoArbol = 'origen'; } /* las constelaciones se abren viendo el cielo entero */
  if (pest === 'mapa' && pestVista !== 'mapa') actoSel = mapaTop = null; /* el mapa se abre por donde vas: se quedaba en el último acto mirado */ if (pest === 'hab' && pestVista !== 'hab') S.visitaHab = (S.visitaHab || 0) + 1;
  if (pest === 'equipo' && pestVista !== 'equipo' && panelAbierto) ordenaSolo();
  pestVista = panelAbierto ? pest : null; if (panelAbierto && E.desb && E.desb[pest] === 2) E.desb[pest] = 3;
  sucio = false; refGiro = refMapa = null; vivos = [];
  const cont = $('contenido'), sc = cont.scrollTop, dl0 = cont.querySelector('.dex-lista'), scDex = dl0 ? dl0.scrollTop : 0; /* la lista de la Kizunadex tiene su propio desplazamiento: se conserva al repintar */
  if (window.MOVIL && window.barraMenu) barraMenu(); else $('pestanas').replaceChildren(...Object.keys(PEST).filter((k) => k !== 'cria' && !(window.SOLO_JARDIN || []).includes(k)).sort((a, b) => (a === 'equipo' ? -1 : b === 'equipo' ? 1 : (NIV_DESB[a] || 99) - (NIV_DESB[b] || 99))).map((k) => desbloqueada(k) ? h('button', { title: PEST[k], class: (k === pest ? 'activo' : '') + (E.desb && E.desb[k] === 2 && !(panelAbierto && k === pest) ? ' nuevo' : ''), onclick: () => { pest = k; pintarPanel(); } }, (k === 'misiones' && !imagenArte('ui/menu-misiones.png') ? h('b', { style: 'font-size:18px;color:#2a1404' }, '✦') : k === 'aldea' && !imagenArte('ui/menu-aldea.png') ? h('b', { style: 'font-size:20px;color:#2a1404' }, '⌂') : k === 'runas' ? (() => { const r = lienzo(28, 28); pintarRuna(r.getContext('2d'), 14, 14, 26, 'fuego', 'h1'); return r; })() : (k === 'fusion' ? hojaIcono('varios', 2, 0, 28) : (imagenArte(`ui/menu-${MENU_ARTE[k]}.png`) ? h('span', { class: 'icono', style: `width:30px;height:30px;background:url(ui/menu-${MENU_ARTE[k]}.png) center/contain no-repeat` }) : hojaIcono('menu', ['equipo', 'hab', 'mejoras', 'cubo', 'mapa', 'dex'].indexOf(k), 0, 28)))), h('span', null, PEST[k])) : h('button', { class: 'bloq', title: `${PEST[k]} · se desbloquea ${REQ_TXT[k] || 'más adelante'}`, onclick: () => aviso(`${PEST[k]}: se desbloquea ${REQ_TXT[k] || 'más adelante'} (vas por la ${Math.floor((faseHist() - 1) / 20) + 1}-${(faseHist() - 1) % 20 + 1})`, '#ffd36b') }, h('i', { class: 'candado' }, '🔒'), h('b', { class: 'nv-bloq' }, NIV_DESB[k] && NIV_DESB[k] < 999 ? `${Math.floor((NIV_DESB[k] - 1) / 20) + 1}-${(NIV_DESB[k] - 1) % 20 + 1}` : '★'))));
  $('titulo').textContent = PEST[pest].toUpperCase(); document.querySelectorAll('#pestanas button').forEach((b) => { const s = b.querySelector('span.icono'); const m = s && /ui\/menu-[a-z]+\.png/.exec(s.style.background); if (m) { b.style.background = 'url(' + m[0] + ') center / 100% 100% no-repeat'; b.classList.add('arte'); s.remove(); } }); document.querySelector('.ventana').classList.toggle('ancha', pest === 'equipo');
  const vv = cont.firstElementChild, viva = vv && vv._vivo && vv._pest === pest; /* una vista viva (la casa) se conserva entre repintados: solo se le avisa */
  if (viva) vv._vivo(); else cont.replaceChildren(...{ equipo: pEquipo, hab: pHab, fusion: pFusion, runas: pRunas, cubo: pCubo, mejoras: pMejoras, mapa: pMapa, dex: pDex, aldea: () => pAldea(), cria: () => pCria(), misiones: () => pMisiones(), ...(window.VISTAS_EXTRA || {}) }[pest]().flat(3).filter((x) => x != null && x !== false));
  cont.querySelectorAll('.mini.tenue').forEach((m) => { const p = m.parentElement.closest('.linea, .mejora'); if (p) { p.title = m.textContent; m.remove(); } });
  cont.scrollTop = sc; { const dl = cont.querySelector('.dex-lista'); if (dl && scDex) dl.scrollTop = scDex; }
  let av = $('arcon');
  if (arconAbierto && pest === 'equipo' && !window.MOVIL) { /* en el móvil el arcón es una pestaña junto a la mochila */
    if (!av) { av = h('div', { id: 'arcon', class: 'ventana arcon' }); $('panel').prepend(av); }
    av.replaceChildren(h('div', { class: 'cab' }, h('span', { class: 'tit' }, 'ARCÓN')), h('button', { class: 'cerrar-arcon', onclick: () => { arconAbierto = false; pintarPanel(); } }),
      h('div', { class: 'cont-arcon' },
        // Tres apartados: equipo (con sus páginas), runas y materiales
        h('div', { class: 'subtabs pags-arcon' }, [['eq', 'Equipo'], ['runas', 'Runas'], ['mat', 'Materiales']].map(([k, t]) => h('button', { class: (k === 'eq' ? typeof arconPag === 'number' : arconPag === k) ? 'activo' : '', onclick: () => { arconPag = k === 'eq' ? 0 : k; pintarPanel(); } }, t))),
        typeof arconPag === 'number' && paginasArcon() > 1 ? h('div', { class: 'subtabs pags-arcon' }, Array.from({ length: paginasArcon() }, (_, p) => h('button', { class: arconPag === p ? 'activo' : '', onclick: () => { arconPag = p; pintarPanel(); } }, 'Página ' + (p + 1)))) : null,
        arconPag === 'mat' ? h('div', { class: 'mats' }, Object.keys(MATERIALES).map((k) => h('div', { class: 'mat' }, h('b', { style: `color:${MATERIALES[k].col}` }, fmt(E.materiales[k] || 0)), h('small', null, MATERIALES[k].nombre))))
        : arconPag === 'runas' ? h('div', { class: 'mats' }, Object.keys(E.runas).filter((k) => E.runas[k] > 0).sort().map((k) => { const [el, hk] = k.split(':'), d = (HABS[el] || []).find((x) => x.k === hk); return h('div', { class: 'mat' }, h('b', { style: `color:${ELEMENTOS[el].color}` }, fmt(E.runas[k])), h('small', null, d ? d.nombre : k)); }).concat(h('small', { class: 'tenue' }, `Caben ${capRunas()} runas`)))
        : soltarEn(h('div', { class: 'rejilla inv8' }, ordenar(E.arcon, capArcon()).slice(maxArcon() * Math.min(+arconPag || 0, paginasArcon() - 1), maxArcon() * (Math.min(+arconPag || 0, paginasArcon() - 1) + 1)).map((it, i) => casilla(it, i + maxArcon() * Math.min(+arconPag || 0, paginasArcon() - 1), 'arcon', /* posición absoluta: en la página 2 se colocaba en la 1 */ it && { onclick: () => { if (window.MOVIL && E.cr[selId]) return verObjeto(it, E.cr[selId], 'arcon'); tomarArcon(it); pintarPanel(); } }))), (a) => { if (a.src === 'inv') guardarArcon(a.it); else if (a.src === 'eq') { if (E.arcon.length >= capArcon()) return aviso('El arcón está lleno'); const c = E.cr[selId]; if (!c || c.eq[a.it.tipo] !== a.it) return; /* si el equipo automático cambió esa ranura durante el arrastre, no se toca */ c.eq[a.it.tipo] = null; verStats++; c.vida = Math.min(c.vida, st(c).vida); E.arcon.push(a.it); sucio = true; } } /* del equipo al arcón sin pasar por la mochila */),
        h('div', { class: 'subtabs' }, h('button', { onclick: () => { [...E.arcon].forEach(tomarArcon); pintarPanel(); } }, 'Tomar todo'), h('button', { onclick: () => { [...E.inv].forEach(guardarArcon); ordenarLista(E.arcon); pintarPanel(); } }, 'Guardar todo'))));
  } else if (av) av.remove();
  let jv = $('jardinv');
  if (jardinAbierto && pest === 'equipo') {
    if (!jv) { jv = h('div', { id: 'jardinv', class: 'ventana arcon' }); $('panel').append(jv); }
    jv.replaceChildren(h('div', { class: 'cab' }, h('span', { class: 'tit' }, 'JARDÍN')), h('button', { class: 'cerrar-arcon', onclick: () => { jardinAbierto = false; pintarPanel(); } }),
      h('div', { class: 'cont-arcon' }, h('div', { class: 'rejilla jard' },
        E.caja.map((id) => { const c = E.cr[id]; return h('div', { class: 'obj' + (id === selId ? ' sel' : ''), title: `${nombreDe(c)} ${c.sexo === 'M' ? '♂' : '♀'} · nv. ${c.nivel} · ♥ ${Math.floor(c.afinidad || 0)}\nGenes: vida ${c.genes.vida} · daño ${c.genes.atq} · resist. ${c.genes.def} · veloc. ${c.genes.vel}\nClic: ver · Clic derecho: al equipo`, onclick: () => { if (criaSel) { criaSel.push(c); if (criaSel.length === 2) { criar(criaSel[0], criaSel[1]); criaSel = null; } } else selId = id; pintarPanel(); },
          oncontextmenu: () => { if (E.equipo.length < huecosEquipo()) { E.caja.splice(E.caja.indexOf(id), 1); E.equipo.push(id); entraEnEquipo(c); } else aviso('El equipo está completo'); pintarPanel(); } }, retrato(formaDe(c)), h('small', null, c.nivel)); }),
        Array.from({ length: Math.max(0, MAX_CAJA - E.caja.length) }, () => h('div', { class: 'obj vacio' }))), h('div', { class: 'subtabs' }, h('button', { onclick: () => { E.caja.sort((x, y) => E.cr[y].nivel - E.cr[x].nivel); pintarPanel(); } }, 'Por nivel'), h('button', { onclick: () => { const R = Object.keys(ELEMENTOS); E.caja.sort((x, y) => R.indexOf(elemDe(E.cr[x])) - R.indexOf(elemDe(E.cr[y])) || E.cr[y].nivel - E.cr[x].nivel); pintarPanel(); } }, 'Por tipo'))));
  } else if (jv) jv.remove();
  ipcRenderer.send('panel', panelAbierto, anchoPanel());
}

// ---------- Equipo ----------
function ficha(c) {
  return h('div', { class: 'ficha' + (c.id === selId ? ' sel' : ''), onclick: () => { selId = c.id; pintarPanel(); } },
    retrato(formaDe(c)), h('b', { style: `color:${ELEMENTOS[elemDe(c)].color}` }, nombreDe(c)), h('div', { class: 'tenue' }, `nv. ${c.nivel}`));
}

// ---------- Mochila ----------

// ---------- Mejoras ----------

// ---------- Mapa ----------

// ---------- Bichodex ----------

// ---------- franja ----------
function alCuadro(dt) {
  tHud -= dt;
  if (tHud <= 0) {
    tHud = 0.25;
    $('hOro').textContent = fmt(E.oro);
    $('hZona').textContent = S.modoLiga ? 'Liga' : S.duelo && S.duelo.maz ? { oro: 'Fundición', rec: 'Santuario', jefe: 'Guarida', grieta: 'Nivel ' + S.duelo.nivelMaz }[S.duelo.maz] : S.fase === 'elegir' || S.verJardin ? '' : `${Math.floor(E.prof / PLANTAS_POR_ZONA) + 1}-${(E.prof % PLANTAS_POR_ZONA) + 1}`;
    $('hModo').textContent = S.fase === 'elegir' ? '' : (E.repetir ? '↻ repitiendo' : '▲ avanzando') + (E.huevos.length ? ` · ${E.huevos.length} huevo${E.huevos.length > 1 ? 's' : ''}` : '');
    if (panelAbierto) { if (sucio && !inicio && !(document.activeElement && document.activeElement.matches && document.activeElement.matches('input, textarea'))) pintarPanel(); for (const f of vivos) f(); } // mientras escribes (chat, gremio) no se repinta: borraba lo escrito
  }
  if (!panelAbierto) return;
  if (refGiro && E.cr[refGiro.c.id] && refGiro.lienzo.isConnected) { /* con el retrato HD el lienzo no está en pantalla: no se dibuja */ const x = refGiro.lienzo.getContext('2d'); x.clearRect(0, 0, 192, 192); pintarCriatura(x, formaDe(refGiro.c), 96, 190, T * 1.1, T, { e: 3 }); }
  if (refMapa && E.maz) {
    const x = refMapa.getContext('2d'); x.clearRect(0, 0, 560, 300);
    const pos = S.paso ? { x: S.paso.de.x + (S.paso.a.x - S.paso.de.x) * S.paso.t, y: S.paso.de.y + (S.paso.a.y - S.paso.de.y) * S.paso.t } : E.maz.pos;
    pintarMinimapa(x, E.maz, 280, 150, 2, T, { x: (MW - 1) / 2, y: (MH - 1) / 2 }, 0, pos, true);
  }
}
$('bCerrar').onclick = () => abrirPanel(false); document.querySelector('.ventana').append($('bCerrar'));
{ const o = h('div', { id: 'oroFranja' }, hojaIcono('varios', 0, 0, 12), $('hOro')); $('franja').append(o); }
$('bMenu').onclick = () => abrirPanel(!panelAbierto);

$('bSalir').onclick = () => { guardar(); ipcRenderer.send('salir'); };
if (!E.equipo.length) {
  const caja = $('elegir'); caja.style.display = 'flex';
  for (const id of INICIALES) {
    const L = LINEAS[id], c = lienzo(256, 256); // lienzo grande: el huevo de 384 se ve con detalle
    if (!window.ESPERA_TOQUE) pintarHuevo(c.getContext('2d'), L.elem, 128, 256, 0, { k: 256 / 26 }); // la imagen de 64 a tamaño exacto: nítida (en el móvil se piden tras la portada y los pinta el repaso de abajo)
    caja.append(h('button', { class: 'huevo', onclick: () => elegirInicial(id) }, c, h('b', { style: `color:${ELEMENTOS[L.elem].color}` }, ELEMENTOS[L.elem].nombre)));
  }
}

// ---------- menús sencillos al estilo ventana de héroe ----------
const COLOR_CASILLA = ['#c8c8c8', '#3a7fe0', '#9a4ae0', '#3fae3a', '#e8b42a', '#f07a1c', '#e03a3a', '#3ad8d0', '#ff6ad0', '#fff6c8']; // fondo de las casillas: blanco, azul, morado, verde, dorado, naranja, rojo (y los tres grados más altos)
const fondoR = (it) => { const c = COLOR_CASILLA[it.r] || RAREZAS[it.r].color; return `background: linear-gradient(${tono(c, 0.9)}, ${tono(c, 0.62)} 45%, ${tono(c, 0.42)}); border: 2px solid ${tono(c, 0.2)}; box-shadow: inset 0 0 0 1px ${tono(c, 1.35)}66, inset 0 -3px 0 ${tono(c, 0.3)}; border-radius: 3px; image-rendering: pixelated;`; }; // casilla rellena del color de su grado, como en los RPG de píxel

// Habilidades: solo suben con runas.

// ---------- ventana del bicho, compacta (estilo ficha de héroe) ----------
let subTab = 'inv', cambioEquipo = null, verGenes = false;
// Ficha ampliada del Kizuna: genes con barras, mutaciones, amistad, comida y datos
function fichaGenes(c) {
  const G = c.genes || {}, N = c.nut || {}, barra = (n, v, max, col) => h('div', { class: 'gen-fila' }, h('small', null, n), h('div', { class: 'gen-barra' }, h('i', { style: `width:${Math.min(100, (v / max) * 100)}%;background:${col}` })), h('b', null, v));
  const gen = (n, k, col) => { const v = G[k] || 0, x = N[k] || 0; return h('div', { class: 'gen-fila' }, h('small', null, n), h('div', { class: 'gen-barra' }, h('i', { style: `width:${Math.min(100, (v / 32) * 100)}%;background:${col}` }), x ? h('i', { class: 'extra', style: `width:${Math.min(100, (x / 32) * 100)}%` }) : null), h('b', null, v, x ? h('em', null, ` +${x}`) : null)); }, comida = ['vida', 'atq', 'def', 'vel'].reduce((t, k) => t + (N[k] || 0), 0);
  const L = LINEAS[c.linea], el = ELEMENTOS[elemDe(c)];
  return h('div', { class: 'ficha-genes' },
    h('div', { class: 'fg-cab' }, h('b', null, `${nombreDe(c)} · ${el.nombre}`), h('small', null, `${c.sexo === 'H' ? '♀ hembra' : '♂ macho'} · etapa ${(c.etapa || 0) + 1} de ${L.formas.length}`)),
    h('h4', null, 'Genes'),
    gen('Vida', 'vida', '#7ee07a'), gen('Daño', 'atq', '#ff7a6a'), gen('Resist.', 'def', '#7ab8ff'), gen('Veloc.', 'vel', '#ffd84a'),
    h('small', { class: 'tenue' }, 'Los salvajes nacen con 0 a 10; criando se heredan los mejores. ', h('em', { class: 'mas-comida' }, comida ? `En dorado, lo que ha ganado comiendo (+${comida}).` : 'Con la comida del jardín cada uno sube hasta un 20 % más (la velocidad, un 10 %).')),
    h('small', { class: 'tenue linea-mut' }, `Mutaciones: ${c.mut || 0} (cada una suma +2 a un gen)`),
    h('h4', null, 'Amistad y nivel'),
    barra('Amistad', Math.floor(c.afinidad || 0), 100, '#ff8ab0'), barra('Exp.', Math.floor((c.exp / expNec(c.nivel)) * 100), 100, '#7fb4ff'),
    h('small', { class: 'tenue' }, `Nivel ${c.nivel} · ${fmt(c.exp)} / ${fmt(expNec(c.nivel))} de experiencia` + (resonancia(c) ? ` · resonancia +${Math.round(resonancia(c) * 100)} %` : '')),
    h('button', { onclick: () => { verGenes = false; pintarPanel(); } }, 'Cerrar'));
}
// Lleva a las constelaciones, centrado en la primera estrella de ese efecto que falte por encender
function irAEstrella(ef) { const S1 = NODOS.filter((q) => q.ef === ef), meta = S1.find((q) => nivelNodo(q) < q.max && abiertoNodo(q)) || S1.find((q) => nivelNodo(q) < q.max) || S1[0]; if (!meta) return; let n = meta; for (let p; !abiertoNodo(n) && (p = NODOS.find((q) => q.id === n.padre)); ) n = p; /* si aún está cerrada, lleva a la que hay que encender para llegar: decía «dale dos toques» y no se dejaba */ pest = 'mejoras'; pestVista = 'mejoras'; nodoArbol = n.id; arbolCam = { x: n.x, y: n.y }; arbolZoom = 1.4; arbolAjustar = false; aviso(n === meta ? 'Se desbloquea en esta estrella: dale dos toques para subirla' : 'Enciende esta primero: abre el camino a la que buscas', '#ffd36b'); if (!panelAbierto) abrirPanel(true); else pintarPanel(); }
function pEquipo() {
  const todos = [...E.equipo, ...E.caja];
  if (!E.cr[selId]) selId = E.equipo[0];
  const c = E.cr[selId], s = st(c), el = ELEMENTOS[elemDe(c)], enEquipo = E.equipo.includes(c.id), idx = todos.indexOf(c.id);
  refGiro = { lienzo: lienzo(192, 192, 'giro'), c };
  const ir = (d) => { selId = todos[(idx + d + todos.length) % todos.length]; pintarPanel(); };
  const ranura = (t) => soltarEn(rawRanura(t), (a) => { if (a.it.tipo !== t) return; if (a.src === 'arcon') tomarArcon(a.it); if (E.inv.includes(a.it)) equipar(c, a.it); });
  const rawRanura = (t) => { const it = c.eq[t]; return it ? h('div', { class: 'obj', style: fondoR(it), title: `${it.nombre}\n${textoStats(it.s)}\nClic: quitar`, onclick: () => { if (window.MOVIL) return verObjeto(it, c, 'eq'); quitarPieza(c, t); pintarPanel(); }, ...arrastrable('eq', it) }, iconoObjeto(it)) : h('div', { class: 'obj vacio ranura-vacia', 'data-pieza': t, title: TIPOS_OBJ[t].nombre }, h('span', { class: 'nom-ranura' }, TIPOS_OBJ[t].nombre)); };
  const dato = (n, v) => h('div', { class: 'dato' }, h('small', null, n), h('b', null, v));
  const hueco = (i) => { const id = E.equipo[i]; if (id) return h('div', { class: 'mini-ficha' + (id === selId ? ' sel' : ''), title: 'Toca otra vez para cambiarlo por uno del almacén', onclick: () => { if (id === selId && E.caja.length) cambioEquipo = cambioEquipo === i ? null : i; else { selId = id; cambioEquipo = null; } pintarPanel(); } }, retrato(formaDe(E.cr[id])), window.MOVIL && pest === 'equipo' && mejorasMochila(E.cr[id]).length ? h('i', { class: 'mf-n' }, String(mejorasMochila(E.cr[id]).length)) : null);
    if (i < huecosEquipo()) return h('div', { class: 'mini-ficha', title: 'Hueco libre: toca para meter uno del almacén', onclick: () => { cambioEquipo = cambioEquipo === i ? null : i; pintarPanel(); } });
    return h('div', { class: 'mini-ficha cerrado', title: 'Se desbloquea en una estrella de las constelaciones', onclick: () => irAEstrella('vinculo') }, h('div', { class: 'candado-niv' }, '🔒', h('small', null, '★'))); };
  // elegir del almacén para el hueco tocado
  const elegirAlmacen = cambioEquipo == null ? null : h('div', { class: 'cambio-eq' }, h('small', null, E.equipo[cambioEquipo] ? 'Cámbialo por:' : 'Mete en el equipo a:'), E.caja.map((id) => h('div', { class: 'mini-ficha' + (window.MOVIL && E.equipo[cambioEquipo] && rindeMas(E.cr[id], E.cr[E.equipo[cambioEquipo]]) ? ' mejor' : ''), title: `${nombreDe(E.cr[id])} nv. ${E.cr[id].nivel}`, onclick: () => { const j = E.caja.indexOf(id), sale = E.equipo[cambioEquipo]; if (j < 0) { cambioEquipo = null; return pintarPanel(); } if (sale) saleDelEquipo(E.cr[sale]); E.caja.splice(j, 1); if (sale) { E.equipo[cambioEquipo] = id; E.caja.splice(j, 0, sale); } else if (E.equipo.length < huecosEquipo()) E.equipo.push(id); else { E.caja.splice(j, 0, id); cambioEquipo = null; return pintarPanel(); } verStats++; entraEnEquipo(E.cr[id]); selId = id; cambioEquipo = null; pintarPanel(); if (sale) relevo(E.cr[sale], E.cr[id]); } }, retrato(formaDe(E.cr[id])), h('b', null, E.cr[id].nivel))));
  const lista = subTab === 'inv'
    ? ordenar(E.inv, Math.max(huecosMochila(), E.inv.length)).map((it, i) => casilla(it, i, 'inv', it && { class: 'obj' + ((it.nivel || 1) > c.nivel ? ' pide-nivel' : gana(it, c) > 0 ? ' sube' : ''), /* flecha verde: mejora lo que lleva puesto; en rojo, pide más nivel */ title: `${it.nombre}\n${textoStats(it.s)}\nArrastra para mover · Clic: equipar · Clic derecho: ${arconAbierto ? 'al arcón' : 'vender'}`, onclick: () => { if (window.MOVIL && moverVarios) { guardarArcon(it); return pintarPanel(); } if (window.MOVIL) return verObjeto(it, c, 'inv'); equipar(c, it); pintarPanel(); }, oncontextmenu: () => { if (arconAbierto) guardarArcon(it); else vender(it); pintarPanel(); } }))
    : [...E.caja.map((id) => h('div', { class: 'obj' + (id === selId ? ' sel' : ''), title: `${nombreDe(E.cr[id])} nv. ${E.cr[id].nivel}`, onclick: () => { selId = id; pintarPanel(); } }, retrato(formaDe(E.cr[id])))),
       ...Array.from({ length: Math.max(0, MAX_CAJA - E.caja.length) }, () => h('div', { class: 'obj vacio' }))];
  return [
    
    h('div', { class: 'fila equipo3 arriba' }, [0, 1, 2].map(hueco)), elegirAlmacen, // el equipo, en pequeño, encima de la ficha
    h('div', { class: 'ficha-heroe' },
      h('div', { class: 'col-eq' }, h('div', { class: 'nv-eq', title: `Genes: vida ${c.genes.vida} · daño ${c.genes.atq} · resist. ${c.genes.def} · veloc. ${c.genes.vel}` }, `Nv. ${c.nivel} · ♥ ${Math.floor(c.afinidad || 0)}`, resonancia(c) ? h('div', { class: 'reson', title: 'Resonancia: 2 del mismo tipo en el equipo +6 % de daño y +3 % de vida; 3 del mismo tipo, +15 % y +7,5 %' }, `Resonancia +${Math.round(resonancia(c) * 100)} %`) : null, h('div', { class: 'adn', onclick: () => { if (window.MOVIL) return verGenesFicha(c); verGenes = !verGenes; pintarPanel(); }, title: `Genes: vida ${c.genes.vida} · daño ${c.genes.atq} · resist. ${c.genes.def} · veloc. ${c.genes.vel}\nSalvajes de 0 a 10; criando se juntan los mejores y las mutaciones suman +2.\nMutaciones: ${c.mut || 0}` }, `Genes ${c.genes.vida + c.genes.atq + c.genes.def + c.genes.vel}` + ((n) => (n ? ` +${n}` : ''))(Object.values(c.nut || {}).reduce((a, b) => a + b, 0)) + (c.mut ? ` · ✦${c.mut}` : '') + ' ' + '★'.repeat(Math.min(5, Math.floor((c.genes.vida + c.genes.atq + c.genes.def + c.genes.vel) / 8))))), h('div', { class: 'eq2' }, ranura('arma'), ranura('escudo'), ranura('casco'), ranura('armadura'), ranura('guantes'), ranura('botas'), ranura('anillo'), ranura('colgante')), h('div', { class: 'oro' }, hojaIcono('varios', 0, 0, 14), fmt(E.oro))),
      h('div', { class: 'retrato' },
        h('div', { class: 'nombre' }, h('button', { onclick: () => ir(-1) }, '◀'), h('b', { style: `color:${el.claro}` }, c.brilla ? h('img', { class: 'n-brilla', src: ICO_SVG.brillo, alt: 'Brillante' }) : null, nombreDe(c)), h('button', { onclick: () => ir(1) }, '▶')),
        (() => { const f = formaDe(c), pf = window.MOVIL && imagenArte(`sprites-hd-w/perfil/${f._linea}-${(f._idx != null ? f._idx : f._fila || 0) + 1}.webp`); return pf && pf.naturalWidth ? h('img', { class: 'retrato-hd', src: pf.src, alt: '' }) : refGiro.lienzo; })(), botonEvo(c), // ilustración HD si está

        enEquipo ? h('button', { disabled: E.equipo.length < 2 || E.caja.length >= MAX_CAJA, title: E.caja.length >= MAX_CAJA ? 'El jardín está lleno' : '', onclick: () => { saleDelEquipo(c); E.equipo.splice(E.equipo.indexOf(c.id), 1); E.caja.push(c.id); pintarPanel(); } }, 'Al jardín')
          : h('button', { disabled: E.equipo.length >= huecosEquipo(), onclick: () => { E.caja.splice(E.caja.indexOf(c.id), 1); E.equipo.push(c.id); entraEnEquipo(c); pintarPanel(); } }, 'Al equipo')),
      h('div', { class: 'eq2 datos2' }, dato('Daño', s.atq.toFixed(0)), dato('Vida', s.vida), dato('Resist.', s.def.toFixed(0)), dato('Veloc.', (1 / s.cad).toFixed(2).replace('.', ',')))),
    verGenes ? fichaGenes(c) : null, // más información al tocar los genes
    soltarEn(h('div', { class: 'rejilla inv10' }, lista), (a) => { if (a.src === 'arcon') tomarArcon(a.it); else if (a.src === 'eq') quitarPieza(c, a.it.tipo); }),
    h('div', { class: 'subtabs' }, [['inv', `Arcón ${E.arcon.length}/${capArcon()}`]].map(([k, t]) => /* el almacén de Kizuna está en el jardín */ (k === 'inv' ? nivDesb('arcon') : nivDesb('jardin')) ? h('button', { class: (k === 'inv' ? arconAbierto : jardinAbierto) ? 'activo' : '', onclick: () => { if (k === 'inv') arconAbierto = !arconAbierto; else jardinAbierto = !jardinAbierto; pintarPanel(); } }, t) : h('button', { class: 'bloq', title: 'Se desbloquea ' + REQ_TXT[k === 'inv' ? 'arcon' : 'jardin'], onclick: () => aviso(`${k === 'inv' ? 'El Arcón' : 'El jardín'} se desbloquea ${REQ_TXT[k === 'inv' ? 'arcon' : 'jardin']}`, '#ffd36b') }, '🔒 ' + (k === 'inv' ? 'Arcón' : 'Jardín') + ' · ' + REQ_TXT[k === 'inv' ? 'arcon' : 'jardin'].replace('al llegar a la ', '')))),
  ];
}

// ---------- Estado y habilidades (pergamino + árbol por nivel) ----------
// ---------- Runas: tablillas de piedra por elemento ----------
// ---------- Arcón ----------
function pFusion() {
  return [h('div', { class: 'rejilla inv7' },
      E.inv.map((it) => h('div', { class: 'obj', style: fondoR(it), title: `${it.nombre}\n${textoStats(it.s)}\nClic derecho: vender (${fmt(valorVenta(it))})`, oncontextmenu: () => { vender(it); pintarPanel(); } }, iconoObjeto(it))),
      Array.from({ length: Math.max(0, Math.max(35, huecosMochila()) - E.inv.length) }, () => h('div', { class: 'obj vacio' }))),
    h('div', { class: 'subtabs' }, h('button', { onclick: () => { pest = 'cubo'; pintarPanel(); } }, 'Ir al cubo'),
      h('button', { onclick: () => { E.inv.filter((x) => x.r === 0).forEach(vender); pintarPanel(); } }, 'Vender blancos'))];
}

// ---------- Cubo de síntesis ----------
let cubo = [];
// ---------- Mapa por actos ----------
let actoSel = null; const PERG = new Image(); PERG.src = 'ui/pergamino.png';
// Fases sobre el camino de cada mapa (en el móvil, sacadas del propio dibujo de cada acto)
const NODOS_MAPA = [[[146,575],[209,547],[239,519],[221,491],[163,463],[99,435],[61,407],[73,379],[127,351],[195,323],[238,295],[239,267],[193,239],[127,211],[76,183],[68,155],[109,127],[176,99],[213,71],[231,43]],[[247,575],[217,547],[153,519],[93,491],[67,463],[72,435],[131,407],[198,379],[233,351],[220,323],[170,295],[104,267],[62,239],[67,211],[118,183],[185,155],[236,127],[242,99],[201,71],[136,43]],[[120,575],[68,547],[56,519],[94,491],[159,463],[219,435],[242,407],[216,379],[155,351],[94,323],[50,295],[70,267],[129,239],[196,211],[235,183],[228,155],[178,127],[112,99],[66,71],[65,43]],[[70,575],[116,547],[185,519],[238,491],[247,463],[210,435],[126,407],[68,379],[50,351],[82,323],[161,295],[224,267],[231,239],[211,211],[152,183],[88,155],[52,127],[67,99],[123,71],[190,43]],[[188,575],[232,547],[228,519],[181,491],[115,463],[66,435],[62,407],[105,379],[172,351],[229,323],[244,295],[212,267],[148,239],[88,211],[65,183],[93,155],[154,127],[198,99],[231,71],[215,43]],[[226,575],[171,547],[107,519],[68,491],[77,463],[129,435],[198,407],[224,379],[226,351],[183,323],[124,295],[71,267],[60,239],[100,211],[166,183],[225,155],[246,127],[218,99],[156,71],[96,43]],[[78,575],[52,547],[74,519],[134,491],[200,463],[237,435],[227,407],[174,379],[109,351],[65,323],[60,295],[108,267],[177,239],[228,211],[235,183],[196,155],[132,127],[76,99],[60,71],[94,43]],[[96,575],[160,547],[222,519],[247,491],[224,463],[163,435],[100,407],[69,379],[64,351],[123,323],[206,295],[228,267],[222,239],[174,211],[107,183],[60,155],[58,127],[102,99],[170,71],[225,43]],[[220,575],[232,547],[197,519],[132,491],[74,463],[54,435],[85,407],[148,379],[212,351],[242,323],[227,295],[169,267],[105,239],[67,211],[79,183],[133,155],[180,127],[226,99],[227,71],[181,43]],[[188,575],[123,547],[72,519],[66,491],[108,463],[174,435],[232,407],[249,379],[218,351],[136,323],[83,295],[58,267],[84,239],[144,211],[210,183],[245,155],[232,127],[177,99],[112,71],[71,43]]];
const nodosActo = (a) => window.MOVIL && NODOS_MAPA[a] ? NODOS_MAPA[a] : Array.from({ length: PLANTAS_POR_ZONA }, (_, j) => [Math.round(150 + Math.sin(j * 0.75 + a * 1.7) * 92 + ((hashTxt('n' + a + j) % 21) - 10)), 575 - j * 28]);
function pMapa() {
  const maxActo = Math.min(ZONAS.length - 1, Math.floor(E.profMax / PLANTAS_POR_ZONA));
  if (actoSel == null || actoSel > maxActo) actoSel = Math.min(maxActo, Math.floor(E.prof / PLANTAS_POR_ZONA));
  const pt = parseFloat(document.body.style.getPropertyValue('--panTop')) || 160, VH = window.MOVIL ? Math.max(260, Math.min(600, Math.round((300 * (window.innerHeight - pt - 210)) / (window.innerWidth - 40)))) : 260;
  const K = window.MOVIL ? Math.min(3, Math.ceil(window.devicePixelRatio || 1)) : 1, cv = lienzo(300 * K, VH * K); cv._k = K; /* a la resolución de la pantalla: a 300 px salía borroso */ cv.className = 'mapa-acto'; dibujarActo(cv, actoSel);
  cv.onclick = (ev) => { const b = cv.getBoundingClientRect(), x = ((ev.clientX - b.left) * 300) / b.width, y = ((ev.clientY - b.top) * 260) / b.height;
    nodosActo(actoSel).forEach((n, j) => { const d = actoSel * PLANTAS_POR_ZONA + j; if (Math.hypot(n[0] - x, n[1] - y) < 14 && d <= E.profMax) { if (S.duelo || S.modoLiga) return aviso('Termina antes el combate de la Liga o de la mazmorra', '#ff8a7a'); /* antes, cambiar de fase en pleno duelo lo dejaba colgado y se ganaba contra los salvajes */ nuevaPlanta(d); pintarPanel(); } }); };
  const conm = (txt, k) => h('button', { class: E[k] ? 'activo' : '', onclick: () => { E[k] = !E[k]; pintarPanel(); } }, `${txt}: ${E[k] ? 'sí' : 'no'}`);
  // Los 10 actos siempre a la vista: los que faltan, con candado
  return [h('div', { class: 'actos actos10' }, ZONAS.map((z, i) => i <= maxActo ? h('button', { class: i === actoSel ? 'activo' : '', title: z.nombre, onclick: () => { actoSel = i; mapaTop = null; pintarPanel(); } }, `Acto ${i + 1}`) : h('button', { class: 'bloq', title: z.nombre, onclick: () => aviso(`El acto ${i + 1} (${z.nombre}) se abre al completar el acto ${i}`, '#ffd36b') }, `🔒 ${i + 1}`))),
    h('div', { class: 'marco-mapa' }, h('div', { class: 'cinta' }, `Acto ${actoSel + 1} · ${ZONAS[actoSel].nombre}`), cv,
      h('button', { class: 'repetir-mapa' + (E.repetir ? ' activo' : ''), title: 'Repetir la fase en la que estás en vez de avanzar', onclick: () => { E.repetir = !E.repetir; pintarPanel(); } }, E.repetir ? '⟳ Repitiendo fase' : '⟳ Repetir fase')),
    null];
}

// ---------- Arcón: almacén aparte del inventario ----------
let arconAbierto = false, arconPag = 0, moverVarios = false; // moverVarios: cada toque pasa el objeto al otro lado sin abrir su ficha
const maxArcon = () => 30 + 6 * Math.min(15, mej('arconEsp')), paginasArcon = () => 1 + Math.min(5, mej('arconPest')), capArcon = () => maxArcon() * paginasArcon(); // todo se amplía en la constelación
let jardinAbierto = false;
const anchoPanel = () => 480 + (pest === 'equipo' ? (arconAbierto ? 410 : 0) + (jardinAbierto ? 420 : 0) : 0);
function quitarPieza(c, t) { if (E.inv.length >= huecosMochila()) { aviso('La mochila está llena: haz sitio antes de quitar la pieza', '#ff8a7a'); return false; } desequipar(c, t); return true; } // sin sitio, desequipar vendía lo peor de la mochila (a veces la propia pieza)
function guardarArcon(it) { if (E.arcon.length >= capArcon()) return aviso('El arcón está lleno'); const i = E.inv.indexOf(it); if (i >= 0) { E.inv.splice(i, 1); E.arcon.push(it); } }
function tomarArcon(it) { if (E.inv.length >= huecosMochila()) return aviso('La mochila está llena'); const i = E.arcon.indexOf(it); if (i >= 0) { E.arcon.splice(i, 1); E.inv.push(it); } }

// ---------- Arrastrar objetos (inventario, arcón y huecos de equipo) ----------
let arr = null, fantasma = null, inicio = null, tapaClic = false;
// Arrastre propio (sin el arrastre nativo del navegador, que pone cursores de "mover" y "prohibido").
const arrastrable = (src, it) => ({ onmousedown: (e) => { if (e.button === 0) inicio = { x: e.clientX, y: e.clientY, src, it, el: e.currentTarget }; } });
function soltarEn(el, fn) { el._soltar = fn; return el; }
document.addEventListener('mousemove', (e) => {
  if (!inicio) return;
  if (!fantasma && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 4) {
    arr = { src: inicio.src, it: inicio.it };
    fantasma = copiaIcono(inicio.el.firstElementChild || inicio.el); Object.assign(fantasma.style, { position: 'fixed', pointerEvents: 'none', zIndex: 99, transform: 'translate(-50%, -50%)' });
    document.body.append(fantasma); inicio.el.style.opacity = 0.3; document.body.classList.add('arrastrando');
  }
  if (fantasma) {
    fantasma.style.left = e.clientX + 'px'; fantasma.style.top = e.clientY + 'px';
    document.querySelectorAll('.soltar').forEach((x) => x.classList.remove('soltar')); document.querySelectorAll('.previa').forEach((x) => x.remove());
    let d = document.elementFromPoint(e.clientX, e.clientY); while (d && !d._soltar) d = d.parentElement;
    if (d && d.classList.contains('obj')) { d.classList.add('soltar'); const p = copiaIcono(fantasma); p.classList.add('previa'); Object.assign(p.style, { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', visibility: 'visible', zIndex: 2 }); d.style.position = 'relative'; d.append(p); fantasma.style.visibility = 'visible'; } else { if (d) d.classList.add('soltar'); fantasma.style.visibility = 'visible'; }
  }
});
document.addEventListener('mouseup', (e) => {
  if (fantasma) {
    fantasma.remove(); fantasma = null; tapaClic = true; document.body.classList.remove('arrastrando'); document.querySelectorAll('.previa').forEach((x) => x.remove());
    let d = document.elementFromPoint(e.clientX, e.clientY); while (d && !d._soltar) d = d.parentElement;
    const a = arr; arr = null; if (inicio.el) inicio.el.style.opacity = '';
    if (d && a) d._soltar(a);
    pintarPanel();
  }
  inicio = null;
});
document.addEventListener('click', (e) => { if (tapaClic) { tapaClic = false; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('mousedown', () => { tapaClic = false; }, true); // en el móvil no llega ningún click tras soltar un arrastre: el bloqueo se quitaba con el toque siguiente y se lo comía
document.addEventListener('dragstart', (e) => e.preventDefault());

// Casillas con posición fija: cada objeto guarda su casilla (pos) y se puede soltar en cualquiera.
function ordenar(lista, n) {
  const c = Array(n).fill(null);
  for (const it of lista) if (it.pos != null && it.pos < n && !c[it.pos]) c[it.pos] = it;
  for (const it of lista) if (!c.includes(it)) { const i = c.indexOf(null); if (i >= 0) { c[i] = it; it.pos = i; } }
  return c;
}
/* Lo que mejora a un Kizuna en la mochila: por cada hueco, la pieza que puede llevar con la que más gana (gana, en juego.js). */
function mejorasMochila(c) { const m = {}; for (const it of E.inv) { if ((it.nivel || 1) > c.nivel) continue; const p = gana(it, c), y = m[it.tipo]; if (p > 0 && (!y || p > y.p)) m[it.tipo] = { it, p }; } return Object.values(m).map((x) => x.it); }
/* ¿Es de un equipo guardado (Equipos)? No se vende de golpe ni lo gasta el Cubo por su cuenta: al recuperar ese equipo faltaría. */
function enEquipoG(it) { return (E.equiposG || []).some((q) => q && Object.values(q.eq || {}).some((m) => Object.values(m).includes(it.id))); }
/* Lo que sobra en la mochila: comunes e inusuales que no mejoran a nadie del equipo (lo raro y mejor se queda, para el cubo). */
function sobrantesMochila() { const eq = E.equipo.map((id) => E.cr[id]).filter(Boolean); return E.inv.filter((it) => it.r <= 1 && !it.fijo && !enEquipoG(it) && !eq.some((c) => gana(it, c) > 0)); }
function venderSobrantes() { const l = sobrantesMochila(); let oro = 0; for (const it of l) { oro += valorVenta(it); vender(it); } if (l.length) aviso(`${l.length} objeto${l.length > 1 ? 's' : ''} vendido${l.length > 1 ? 's' : ''}: +${fmt(oro)} oro`, '#ffd36b'); ordenaSolo(); }
function ponerLoMejor(c) { const s0 = st(c), l = mejorasMochila(c).filter((it) => gana(it, c) > 0 && (equipar(c, it), true)) /* de una en una: cada pieza puesta cambia lo que aporta la siguiente */, s1 = st(c), d = [['Daño', s1.atq - s0.atq], ['Vida', s1.vida - s0.vida], ['Resist.', s1.def - s0.def], ['Veloc.', 100 * (s0.cad / s1.cad - 1), '%'], ['Crítico', s1.crit - s0.crit, '%'], ['vida por s', 100 * (s1.regen - s0.regen), '%']].filter((x) => Math.round(x[1])).sort((a, b) => (b[1] > 0) - (a[1] > 0)).slice(0, 4).map((x) => `${x[1] > 0 ? '+' : ''}${Math.round(x[1])}${x[2] ? ' ' + x[2] : ''} ${x[0]}`); if (!l.length) return; aviso(`${nombreDe(c)} se pone ${l.length} pieza${l.length > 1 ? 's' : ''}` + (d.length ? ': ' + d.join(', ') : ''), '#5fe07a'); }
/* Relevo: al cambiar a uno del equipo por otro, se le ofrece lo que llevaba el que sale: sus piezas (las que mejoran y su nivel permite) y, si son del mismo tipo, sus habilidades. */
const potencia = (x, c, nv) => { const s = stats({ ...x, id: c.id, nivel: nv, hab: c.hab, eq: {} }); return s.atq / s.cad * s.vida * (300 + s.def); }; /* lo que valdría x en el sitio de c, a nivel nv y con sus habilidades */
function rindeMas(x, c) { if (elemDe(x) !== elemDe(c)) return 0; const v = potencia(c, c, c.nivel), r = potencia(x, c, c.nivel) / v; return r > 1.08 && potencia(x, c, x.nivel) > 0.98 * v ? r : 0; } /* los guardados van unos niveles por detrás: cuenta si ya rinde como el que está y, al igualarse, lo hará mejor */
function relevo(sale, entra) {
  if (!window.MOVIL || !sale || !entra || TURBO > 1 || (window.tuto && window.tuto.activo)) return;
  const P = Object.keys(TIPOS_OBJ).filter((t) => { const a = sale.eq[t]; return a && (a.nivel || 1) <= entra.nivel && gana(a, entra) > 0; }), alto = Object.values(sale.eq).filter((a) => a && (a.nivel || 1) > entra.nivel).length, polvo = window.UNI ? UNI.costeT(sale, entra) : 0, r = elemDe(sale) === elemDe(entra) || (polvo && UNI.puedeT(sale, entra)) ? runasEn(sale) : 0, hab = r > runasEn(entra) && (!polvo || UNI.polvoHay() >= polvo); /* a otro tipo cuesta polvo (Traspaso, unicos.js) */ if (!P.length && !hab) return;
  document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove()); const cerrar = () => { caja.remove(); fondo.remove(); }, fila = (im, t) => h('div', { class: 'rv-fila' }, h('img', { src: im, alt: '' }), h('span', null, t));
  const dar = () => { cerrar(); const v = entra.vida / (st(entra).vida || 1); for (const t of P) { const a = sale.eq[t]; sale.eq[t] = entra.eq[t]; entra.eq[t] = a; } verStats++; if (hab) { if (polvo) UNI.traspasa(sale, entra); else cambiaHab(sale, entra); } entra.vida = v * st(entra).vida; sale.vida = Math.min(sale.vida, st(sale).vida); sfx('traspaso'); aviso(`${nombreDe(entra)} se queda con lo de ${nombreDe(sale)}`, '#8fffb0'); S.visitaHab = (S.visitaHab || 0) + 1; if (panelAbierto) pintarPanel(); };
  const fondo = h('div', { class: 'fo-fondo', onclick: () => cerrar() }), caja = h('div', { class: 'ficha-obj relevo' }, h('div', { class: 'rv-caras' }, retrato(formaDe(sale)), h('img', { src: ICO_SVG.der, alt: 'por' }), retrato(formaDe(entra))), h('b', { class: 'rv-tit' }, `¿${nombreDe(entra)} se queda con lo de ${nombreDe(sale)}?`),
    P.length ? fila(ICO_SVG.equipo, `${P.length} ${P.length === 1 ? 'pieza' : 'piezas'} de equipo` + (alto ? ` (${alto} más ${alto === 1 ? 'pide' : 'piden'} otro nivel)` : '')) : null, hab ? fila(ICO_SVG.hab, `Sus habilidades: ${fmt(r)} ${r === 1 ? 'runa' : 'runas'}${polvo ? `, por ${polvo} de polvo` : ''}`) : null,
    h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'No'), h('button', { class: 'principal', 'data-a': 'si', onclick: dar }, P.length && hab ? 'Sí, todo' : 'Sí')));
  document.body.append(fondo, caja);
}
/* En Habilidades: si hay guardado uno del mismo tipo con más runas gastadas, se pueden traer las suyas (se intercambian: nada se pierde). */
let confHab = 0;
function traerHab(c) {
  const U = window.UNI, q = E.caja.map((id) => E.cr[id]).filter((x) => x && (elemDe(x) === elemDe(c) || (U && U.puedeT(x, c)))).map((x) => ({ x, r: runasEn(x), n: U ? U.costeT(x, c) : 0 })).sort((a, b) => b.r * (b.n ? 1 : 1.25) - a.r * (a.n ? 1 : 1.25))[0]; if (!q || q.r <= runasEn(c)) return null; const seg = Date.now() < confHab, falta = q.n && U.polvoHay() < q.n; /* n: polvo que cuesta si es de otro tipo; a igualdad, antes el gratis */
  return h('button', { class: 'traer-runas' + (q.n ? ' otro' : ''), onclick: () => { if (falta) return aviso(`Cuesta ${q.n} de polvo estelar y tienes ${U.polvoHay()}. Sale al romper piezas en el Cubo`, '#ffd36b'); if (!seg) { confHab = Date.now() + 4000; setTimeout(() => { if (panelAbierto && pest === 'hab') pintarPanel(); }, 4100); return pintarPanel(); } confHab = 0; if (q.n) U.traspasa(q.x, c); else cambiaHab(c, q.x); S.visitaHab = (S.visitaHab || 0) + 1; sfx('traspaso'); aviso(`${nombreDe(c)} se queda con las habilidades de ${nombreDe(q.x)}`, '#8fffb0'); pintarPanel(); } }, seg ? '¿Seguro? Se intercambian' : `Traer las habilidades de ${nombreDe(q.x)} (${fmt(q.r)} ${q.r === 1 ? 'runa' : 'runas'})`, q.n ? h('span', { class: 'tr-polvo' + (falta ? ' falta' : '') }, h('img', { src: 'iconos/materiales/polvo.png', alt: 'polvo estelar' }), String(q.n)) : null);
}
/* Ficha de información (runas, materiales, piedras) en el móvil: el título de la casilla en grande, con su icono. */
/* En el móvil los genes salen en una ficha encima: dentro del menú no cabían y todo el menú se encogía. */
function verGenesFicha(c) {
  document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove());
  const f = fichaGenes(c); f.lastElementChild.remove(); /* el botón Cerrar de la versión de escritorio */
  const cerrar = () => { caja.remove(); fondo.remove(); }, fondo = h('div', { class: 'fo-fondo', onclick: () => cerrar() });
  const caja = h('div', { class: 'ficha-obj de-genes', style: '--c:' + ELEMENTOS[elemDe(c)].color }, f, h('div', { class: 'fo-bot' }, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar')));
  document.body.append(fondo, caja);
}
function verInfo(casillaEl, titulo, acciones) { document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove()); const [nom, ...resto] = String(titulo).split('\n'); let ico; if (casillaEl.tagName === 'CANVAS') ico = h('div', { class: 'obj fo-ico' }, casillaEl); else { ico = casillaEl.cloneNode(true); ico.className = 'obj fo-ico'; ico.onclick = null; } /* un retrato (lienzo) no se clona: perdería el dibujo */
  const fondo = h('div', { class: 'fo-fondo', onclick: () => cerrar() }), cerrar = () => { caja.remove(); fondo.remove(); };
  const caja = h('div', { class: 'ficha-obj', style: '--c:#8a7a5a' }, h('div', { class: 'fo-cab' }, ico, h('div', null, h('b', null, nom))), ...resto.filter((t) => t.trim()).map((t) => h('p', { class: 'fo-linea' + (t.startsWith('✓') ? ' ok' : t.startsWith('✗') ? ' falta' : '') }, t)), h('div', { class: 'fo-bot' }, ...(acciones || []).map(([t, f]) => h('button', { class: 'principal', onclick: () => { cerrar(); f(); pintarPanel(); } }, t)), h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar')));
  document.body.append(fondo, caja); }
/* Ficha de un objeto en el móvil (allí no hay ratón para ver el título): sus estadísticas, comparadas con lo que lleva puesto en ese hueco, y qué hacer con él. */
function verObjeto(it, c, donde) {
  document.querySelectorAll('.ficha-obj, .fo-fondo').forEach((x) => x.remove());
  const R = RAREZAS[it.r], puesto = donde === 'eq' ? null : c.eq[it.tipo], ps = (puesto && puesto.s) || {};
  const num = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  const ks = [...new Set([...Object.keys(it.s), ...Object.keys(ps)])].filter((k) => NOMBRE_STAT[k]);
  const ETQ = { atq: ['Daño', ''], vida: ['Vida', ''], def: ['Resistencia', ''], regen: ['Regeneración', ' % vida/s'], crit: ['Crítico', ' %'], vel: ['Velocidad', ' %'], oro: ['Oro', ' %'], exp: ['Experiencia', ' %'] };
  /* Las flechas dicen lo que cambia de verdad en su ficha, con sus estrellas, genes y amistad: la resta de los dos objetos se quedaba en la mitad, y al final del juego en la séptima parte. */
  const real = {}; if (donde !== 'eq') { const lleva = c.eq[it.tipo], con = (o) => { c.eq[it.tipo] = o; return { ...stats(c) }; }, a = con(puesto), b = con(it); c.eq[it.tipo] = lleva; for (const k of ['atq', 'vida', 'def']) real[k] = b[k] - a[k]; }
  const filas = ks.map((k) => { const v = it.s[k] || 0, d = real[k] != null ? real[k] : v - (ps[k] || 0), [et, u] = ETQ[k] || [NOMBRE_STAT[k], '']; return h('div', { class: 'fo-stat' }, h('span', null, et), h('b', null, v ? '+' + num(v) + u : '—'), donde !== 'eq' && Math.abs(d) >= 0.05 ? h('i', { class: d > 0 ? 'mas' : 'menos' }, (d > 0 ? '▲ +' : '▼ -') + (Math.abs(d) >= 100 ? fmt(Math.abs(d)) : num(Math.abs(d))) + (u.includes('%') ? ' %' : '')) : h('i')); });
  const fondo = h('div', { class: 'fo-fondo', onclick: () => cerrar() }), cerrar = () => { caja.remove(); fondo.remove(); };
  const acc = (t, f, a, cls) => h('button', { 'data-a': a, class: cls || '', onclick: () => { cerrar(); f(); pintarPanel(); } }, t);
  const pideNv = (it.nivel || 1) > c.nivel;
  const botones = donde === 'eq' ? [acc('Quitar', () => quitarPieza(c, it.tipo), 'quitar')]
    : donde === 'arcon' ? [acc('A la mochila', () => tomarArcon(it), 'tomar', 'principal')]
    : [pideNv ? h('button', { disabled: true }, `Pide nivel ${it.nivel}`) : acc('Equipar', () => equipar(c, it), 'equipar', 'principal'), window.MOVIL ? nivDesb('arcon') && acc('Al arcón', () => guardarArcon(it), 'arcon') : arconAbierto && acc('Al arcón', () => guardarArcon(it), 'arcon'), (window.MOVIL || !arconAbierto) && !it.fijo ? acc(`Vender +${fmt(valorVenta(it))}`, () => vender(it), 'vender') : null].filter(Boolean);
  /* candado: ni se vende, ni se rompe, ni lo gasta el Cubo */
  const cand = donde === 'eq' ? null : h('button', { class: 'fo-cand' + (it.fijo ? ' on' : ''), 'data-a': 'candado', 'aria-pressed': it.fijo ? 'true' : 'false', onclick: () => { if (it.fijo) delete it.fijo; else it.fijo = 1; sucio = true; pintarPanel(); verObjeto(it, c, donde); } }, h('img', { src: ICO_SVG.candado, alt: '' }), h('span', null, it.fijo ? 'Protegido' : 'Proteger'));
  const caja = h('div', { class: 'ficha-obj', style: `--c:${R.color}` },
    h('div', { class: 'fo-cab' }, h('div', { class: 'obj fo-ico', style: fondoR(it) }, iconoObjeto(it)), h('div', null, h('b', { style: `color:${R.color}` }, it.nombre), h('small', null, `${R.nombre} · ${TIPOS_OBJ[it.tipo].nombre} · `, h('span', { class: pideNv ? 'fo-rojo' : '' }, `nivel ${it.nivel || 1}`))), cand),
    h('small', { class: 'fo-vs' }, donde === 'eq' ? `Lo lleva puesto ${nombreDe(c)}` : puesto ? `▲▼ lo que cambia en ${nombreDe(c)} frente a ${puesto.nombre}` : `▲ lo que gana ${nombreDe(c)}: no lleva nada en este hueco`),
    ...filas, it.s.txt ? h('p', { class: 'fo-txt' }, it.s.txt) : null,
    h('div', { class: 'fo-bot' }, ...botones, h('button', { 'data-a': 'cerrar', onclick: () => cerrar() }, 'Cerrar')));
  document.body.append(fondo, caja);
}
function casilla(it, i, cont, extra) {
  const el = it ? h('div', Object.assign({ class: 'obj', style: fondoR(it), title: `${it.nombre}\n${textoStats(it.s)}` }, arrastrable(cont, it), extra || {}), iconoObjeto(it), it.fijo ? h('img', { class: 'cand', src: ICO_SVG.candado, alt: 'Protegido' }) : null) : h('div', { class: 'obj vacio' });
  return soltarEn(el, (a) => moverA(a, cont, i));
}
function moverA(a, dest, i) {
  const L = { inv: E.inv, arcon: E.arcon }, n = dest === 'inv' ? huecosMochila() : capArcon();
  if (a.src === 'eq') { if (!quitarPieza(E.cr[selId], a.it.tipo)) return; a = { src: 'inv', it: a.it }; }
  const ocup = ordenar(L[dest], n)[i];
  if (ocup === a.it) return;
  if (a.src === dest) { if (ocup) ocup.pos = a.it.pos; a.it.pos = i; if (window.MOVIL) E.ordenInv = 'mano'; /* colocado a mano: se respeta hasta elegir otro orden */ return; }
  const src = L[a.src]; if (!src) return; const k = src.indexOf(a.it); if (k < 0) return; // ya no está ahí: antes splice(-1) borraba el último objeto
  src.splice(k, 1); L[dest].push(a.it);
  if (ocup) { L[dest].splice(L[dest].indexOf(ocup), 1); src.push(ocup); ocup.pos = a.it.pos; }
  a.it.pos = i;
}

// Copia de un icono; los <canvas> no copian su dibujo con cloneNode, así que se redibujan.
function copiaIcono(n) {
  const c = n.cloneNode(true);
  if (n.tagName === 'CANVAS') c.getContext('2d').drawImage(n, 0, 0);
  const w = n.getBoundingClientRect(); if (w.width) { c.style.width = w.width + 'px'; c.style.height = w.height + 'px'; }
  return c;
}

const ORDEN_TIPO = Object.keys(TIPOS_OBJ);
const ORDENES = { r: 'Grado', tipo: 'Tipo', poder: 'Poder', nivel: 'Nivel' };
function ordenarLista(l, por) { const T = (a, b) => ORDEN_TIPO.indexOf(a.tipo) - ORDEN_TIPO.indexOf(b.tipo), f = { r: (a, b) => b.r - a.r || T(a, b) || b.poder - a.poder, tipo: (a, b) => T(a, b) || b.r - a.r || b.poder - a.poder, poder: (a, b) => b.poder - a.poder, nivel: (a, b) => (b.nivel || 1) - (a.nivel || 1) || b.r - a.r || b.poder - a.poder }[por] || ((a, b) => b.r - a.r || T(a, b) || b.poder - a.poder); l.sort(f); l.forEach((it, i) => (it.pos = i)); }

/* En el móvil el orden elegido (Grado si no se ha tocado) se mantiene solo: al abrir la ficha no quedan huecos ni lo nuevo por en medio. */
function ordenaSolo() { if (!window.MOVIL || E.ordenInv === 'mano') return; for (const l of [E.inv, E.arcon]) ordenarLista(l, E.ordenInv || 'r'); }

// ---------- Habilidades (10 por tipo) y runas ----------
let runaEl = null;
function pRunas() {
  if (!runaEl) runaEl = elemDe(E.cr[selId] || E.cr[E.equipo[0]]);
  const c = E.cr[selId] || E.cr[E.equipo[0]];
  return [h('div', { class: 'actos tipos' }, Object.keys(ELEMENTOS).map((el) => h('button', { class: el === runaEl ? 'activo' : '', title: ELEMENTOS[el].nombre, style: `color:${ELEMENTOS[el].color}`, onclick: () => { runaEl = el; pintarPanel(); } }, ELEMENTOS[el].nombre.slice(0, 3)))),
    h('div', { class: 'runas runas5' }, HABS[runaEl].map((d) => {
      const n = E.runas[runaEl + ':' + d.k] || 0, cv = lienzo(48, 48), usable = c && elemDe(c) === runaEl; pintarRuna(cv.getContext('2d'), 24, 24, 44, runaEl, d.k);
      return h('div', { class: 'runa' + (n ? '' : ' vacia'), title: `${d.nombre}\n${d.etiqueta}\nTienes ${n}${usable ? '\nClic: usar en ' + nombreDe(c) : ''}`, onclick: () => { if (usable) { subirHabilidad(c, d.k); pintarPanel(); } } }, cv, h('b', null, n));
    }))];
}

// ---------- Jardín en la franja, evolución, habilidades+runas, cubo, bichodex y libro de mejoras ----------
let criaSel = null;
$('botones').prepend(h('button', { id: 'bTipoJ', style: 'display:none', title: 'Cambiar de jardín', onclick: () => { const L = Object.keys(ELEMENTOS); S.jardEl = L[(L.indexOf(S.jardEl) + 1) % L.length]; $('bTipoJ').textContent = ELEMENTOS[S.jardEl].nombre; } }, 'Fuego'));
$('botones').prepend(h('button', { id: 'bJardin', style: 'display:none', onclick: () => { S.verJardin = !S.verJardin; $('bJardin').classList.toggle('activo', S.verJardin); $('bTipoJ').style.display = S.verJardin ? '' : 'none'; } }, 'Jardín'));
function botonEvo(c) {
  const q = requisitosEvo(c); if (!q) return null; const ok = q.okNivel && q.okAfin && q.okPiedra, el = elemDe(c);
  return h('button', { class: 'evo' + (ok ? ' activo' : ' off'), title: `Evoluciona a ${q.forma.nombre}\n${q.okNivel ? '✓' : '✗'} Nivel ${q.nivel}${q.nivel < q.nivelBase ? ` (era ${q.nivelBase}: la amistad lo adelanta)` : ''}\n${q.okAfin ? '✓' : '✗'} Amistad ${q.afinidad} (tiene ${Math.floor(c.afinidad || 0)}) · con 60 evoluciona antes y con 100, mucho antes\n${q.okPiedra ? '✓' : '✗'} ${PIEDRA} de ${ELEMENTOS[el].nombre} (tienes ${E.piedras[el] || 0})`, onclick: (e) => { if (ok) { evolucionar(c); pintarPanel(); } else if (window.MOVIL && window.verEvo) verEvo(c); else if (window.MOVIL && typeof retrato === 'function') verInfo(retrato(q.forma), e.currentTarget.title); } }, 'Evolucionar', window.MOVIL && !ok ? h('small', null, !q.okNivel ? `a nv. ${q.nivel}` : !q.okAfin ? `♥ ${Math.floor(c.afinidad || 0)}/${q.afinidad}` : 'falta la piedra') : null); /* en el móvil, si aún no puede, enseña qué le falta */
}
// Mantener pulsado el + sigue subiendo la misma runa, cada vez más deprisa, hasta soltar o quedarse sin runas.
let _mantiene = null;
function sueltaRuna() { clearTimeout(_mantiene); _mantiene = null; }
function mantenRuna(c, k) { sueltaRuna(); let n = 0; const sube = () => { const antes = rangoHab(c, k); subirHabilidad(c, k); if (rangoHab(c, k) === antes) return sueltaRuna(); pintarPanel(); _mantiene = setTimeout(sube, Math.max(60, 190 - 12 * n++)); }; _mantiene = setTimeout(sube, 420); }
for (const t of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(t, sueltaRuna, true);
// La cifra de una habilidad a un nivel y qué cambia entre dos: la cifra nueva y, si por el camino toca mejora grande, cuál.
const cifraHab = (d, q, el) => +(efectoHab(d, q, el).match(/(\d+) %/) || [0, 0])[1], porc = (n) => fmt(n) + ' %';
const cambioHab = (d, a, b, el) => { const x = HITOS_HAB.filter((n) => n > a && n <= b).pop(), u = cifraHab(d, a, el), v = cifraHab(d, b, el), t = x ? textoHito(d, x) : ''; return u === v ? (t ? t[0].toUpperCase() + t.slice(1) : `${porc(v)}, su máximo`) : `${porc(u)} → ${porc(v)}` + (t ? ' y ' + t : ''); }; /* la de Poder tiene tope: «30 % → 30 %» no decía nada */
/* Habilidades era el menú con más texto del juego (unas 220 palabras a la vista). Ahora cada fila dice en una línea lo que hace; lo que gana al subir y la próxima mejora grande salen al tocarla (una a la vez), y la explicación del rasgo y de las runas, al tocar el rasgo. */
let habVer = '', habInfo = 0, habRacha = null; // fila desplegada, explicación abierta y desde qué nivel se está subiendo la que se sube ahora
const habCorto = (d, rg, el) => { const v = porc(cifraHab(d, rg, el)), z = d.zona ? ' a todos' : '', g = (efectoHab(d, rg, el).match(/en \d+ golpes/) || [])[0]; return d.cura ? `Cura ${v}${z}` : d.esc ? `Escudo ${v}${z}` : d.buff ? `+${v} de daño al equipo` : d.dot ? `${v} y ${d.cond}${z}` : v + (z || ' ' + (g || 'de daño')); };
const RASGO_CORTO = { fuego: 'quemaduras +60 %', agua: 'enfrían y curan más', planta: 'al atacar, curan al equipo', tierra: 'más fuertes, pero más lentas', rayo: 'un golpe más y aturden', aire: 'vuelven un 28 % antes', fisico: 'más daño y más críticos', oscuro: 'roban vida al enemigo', psiquico: 'debilitan al enemigo', sagrado: 'curan más y dejan escudo' };
/* Orden de la lista: las que lleva puestas primero, luego las que puedes subir o aprender ya y, dentro de cada grupo, de más a menos nivel. Solo se recoloca al entrar, al cambiar de Kizuna o al poner y quitar una: si se moviera con cada runa, el botón + se iría de debajo del dedo. */
let ordHab = { f: '', l: [] };
function ordenHab(c, el) {
  const act = activasDe(c), f = [c.id, el, S.visitaHab, ...(c.activas ? act : act.slice().sort())].join('|');
  if (f !== ordHab.f) { const p = (d) => { const rg = rangoHab(c, d.k); return act.includes(d.k) ? 9 - act.indexOf(d.k) /* en el orden en que las usa */ : rg < RANGO_MAX && (E.runas[el + ':' + d.k] || 0) >= costeRuna(rg) ? 2 : rg ? 1 : 0; }; ordHab = { f, l: HABS[el].slice().sort((a, b) => p(b) - p(a) || rangoHab(c, b.k) - rangoHab(c, a.k) || HABS[el].indexOf(a) - HABS[el].indexOf(b)) }; }
  return ordHab.l;
}
// Al abrir su ficha o Habilidades desde la barra: si el Kizuna que tocaba no tiene nada que hacer y otro del equipo sí, se abre por ese (el aviso rojo no dice de quién es).
function elegirPorTarea(k) {
  const f = k === 'hab' ? (c) => (HABS[elemDe(c)] || []).some((d) => rangoHab(c, d.k) < RANGO_MAX && (E.runas[elemDe(c) + ':' + d.k] || 0) >= costeRuna(rangoHab(c, d.k)))
    : k === 'equipo' ? (c) => evoLista(c) || E.inv.some((it) => (it.nivel || 1) <= c.nivel && gana(it, c) > 0) : null; if (!f) return;
  const eq = E.equipo.map((id) => E.cr[id]).filter(Boolean), c = eq.find((x) => x.id === selId); if (c && f(c)) return; const q = eq.find(f); if (q) selId = q.id; }
function pHab() {
  if (!E.equipo.includes(selId)) selId = E.equipo[0]; // solo los del equipo: los del jardín no luchan
  const c = E.cr[selId], el = elemDe(c), todos = E.equipo, i = todos.indexOf(c.id), varios = todos.length > 1;
  const ir = (d) => { selId = todos[(i + d + todos.length) % todos.length]; pintarPanel(); }, corto = window.MOVIL && habInfo !== S.visitaHab, nota = h('div', { class: 'nota-runas' }, 'Cada runa sube la habilidad y, además, ', h('b', null, '+0,5 % de daño'), ' (ataques) o ', h('b', null, 'de vida'), ' (curas y escudos), la lleves puesta o no.');
  return [
    RASGO_TIPO[el] ? h('div', { class: 'rasgo-tipo' + (window.MOVIL ? ' toca' : '') + (corto ? '' : ' ver'), style: `border-color:${ELEMENTOS[el].color}`, onclick: () => { habInfo = corto ? S.visitaHab : 0; pintarPanel(); } }, h('b', { style: `color:${ELEMENTOS[el].claro}` }, corto ? 'Rasgo: ' : `Rasgo ${ELEMENTOS[el].nombre}: `), corto ? RASGO_CORTO[el] : RASGO_TIPO[el].txt, window.MOVIL && !corto ? nota : null) : null, // lo que hace distinto a este tipo; en el móvil, entero (y con lo de las runas) al tocarlo
    h('div', { class: 'cab-hab' }, varios ? h('button', { class: 'flecha-hab', onclick: () => ir(-1) }, window.MOVIL ? h('img', { class: 'ico-btn', src: ICO_SVG.izq, alt: 'Kizuna anterior' }) : '◀') : null, retrato(formaDe(c), 1), h('div', { style: 'flex:1' }, h('b', null, nombreDe(c)), h('small', null, `${ELEMENTOS[el].nombre} · nv. ${c.nivel}` + (window.MOVIL ? '' : ` · ♥ ${Math.floor(c.afinidad || 0)}`))), varios ? h('button', { class: 'flecha-hab', onclick: () => ir(1) }, window.MOVIL ? h('img', { class: 'ico-btn', src: ICO_SVG.der, alt: 'Kizuna siguiente' }) : '▶') : null),
    window.MOVIL ? medidorDano() : null,
    window.MOVIL ? null : nota,
    window.MOVIL ? traerHab(c) : null, window.MOVIL ? traerRunas(el) : null,
    filasHab(c)
  ]; // sin la rejilla de dibujos de runas: cuántas tienes se ve en cada fila
}
// Cuánto daño hace el equipo por segundo y qué parte pone cada uno (repartoDano, en juego.js)
function medidorDano() {
  const r = repartoDano(); if (!r) return null; let resto = 100; const l = r.l.map((x, i) => { const n = i === r.l.length - 1 ? resto : Math.min(resto, Math.round(x.p * 100)); resto -= n; return { ...x, n }; });
  return h('div', { class: 'med-dano' }, h('div', { class: 'md-cab' }, h('span', null, 'Daño del equipo'), h('b', null, `${fmt(Math.round(r.seg))}/s`)),
    l.length > 1 ? h('div', { class: 'md-barra' }, l.map((x) => { const c = E.cr[x.id], q = ELEMENTOS[elemDe(c)]; const cn = parseInt(q.color.slice(1), 16), clara = (cn >> 16) * 0.3 + ((cn >> 8) & 255) * 0.59 + (cn & 255) * 0.11 > 165; return h('div', { class: (x.id === selId ? 'este' : '') + (clara ? ' clara' : ''), style: `flex-grow:${Math.max(9, x.n)};--c:${q.color};--cl:${q.claro}` }, x.n >= 34 ? h('span', null, nombreDe(c)) : null, h('b', null, `${x.n}\u00a0%`)); })) : null);
}
function filasHab(c) {
  const el = elemDe(c), hs = S.habSube, pasa = hs ? Date.now() - hs.t : 1e9;
  if (hs && !(habRacha && habRacha.hs === hs)) { const q = habRacha; habRacha = { hs, de: q && q.hs.c === hs.c && q.hs.k === hs.k && hs.t - q.hs.t < 1400 ? q.de : rangoHab(E.cr[hs.c] || c, hs.k) - 1 }; } /* con el + mantenido, lo ganado se cuenta desde la primera */
  if (pasa < 1400) { clearTimeout(filasHab._t); filasHab._t = setTimeout(() => { if (panelAbierto && document.querySelector('#contenido .fila-hab.sube')) pintarPanel(); }, 1450 - pasa); } /* y la fila vuelve a lo suyo, aunque el combate esté parado */
  return h('div', { class: 'lista-hab' }, ordenHab(c, el).map((d) => {
      const rg = rangoHab(c, d.k), n = E.runas[el + ':' + d.k] || 0, coste = costeRuna(rg), seg = String(Math.round(recargaHab(d, Math.max(1, rg), el) * 10) / 10).replace('.', ',') + ' s', tope = rg >= RANGO_MAX, puede = n >= coste && !tope, on = activasDe(c).includes(d.k);
      const hito = HITOS_HAB.find((q) => q > rg), recien = !!hs && hs.c === c.id && hs.k === d.k && pasa < 1400, de = recien ? habRacha.de : rg, q = `${S.visitaHab}|${c.id}|${d.k}`, ver = habVer === q, dato = (a, b) => h('div', null, h('i', null, a), h('span', null, b));
      return h('div', { class: 'fila-hab' + (rg ? '' : ' apagada') + (on ? ' activa' : '') + (ver ? ' ver' : '') + (recien ? ' sube' : ''), style: (ver ? 'flex-wrap:wrap;' : '') + (recien ? `--ya:-${pasa}ms` : ''), title: `${d.nombre}\n${efectoHab(d, rg, el)}, cada ${seg}\nSubir cuesta ${coste} ${coste === 1 ? 'runa' : 'runas'}\nClic en la casilla: activar o desactivar (máximo 4)`,
        onclick: (e) => { if (e.target.closest('.check, .mas')) return; habVer = ver ? '' : q; pintarPanel(); const f = document.querySelector('#contenido .fila-hab.ver'); if (f) f.scrollIntoView({ block: 'nearest' }); } },
        h('span', { class: 'check' + (on ? ' on' : ''), 'data-n': on ? activasDe(c).indexOf(d.k) + 1 : null, onclick: () => { alternarActiva(c, d.k); pintarPanel(); } }, on && !window.MOVIL ? '✔' : ''), /* en el móvil la marca la pone guia.css */
        h('img', { class: 'icono', src: icoHab(el, d.k), alt: '' }),
        h('div', { class: 'fh-txt' },
          h('div', { class: 'fh-cab' }, h('b', null, d.nombre), h('span', { class: 'fh-niv' }, rg || window.MOVIL ? 'nv. ' + rg : 'sin aprender')),
          recien && de > 0 ? h('div', { class: 'fh-hace gana' }, cambioHab(d, de, rg, el)) : h('div', { class: 'fh-hace' }, h('span', null, habCorto(d, rg, el)), h('span', { class: 'fh-cd' }, (window.MOVIL ? '' : ' · ') + seg))),
        recien ? h('span', { class: 'fh-mas' }, rg - de > 1 && cifraHab(d, rg, el) > cifraHab(d, de, el) ? `+${porc(cifraHab(d, rg, el) - cifraHab(d, de, el))}` : hs.txt) : null,
        h('button', { class: 'mas' + (puede ? ' puede' : ''), disabled: !puede, onpointerdown: () => mantenRuna(c, d.k), onclick: () => { subirHabilidad(c, d.k); pintarPanel(); } }, h('b', null, tope ? '✔' : '+'), h('small', { class: 'n-runas' }, tope ? '' : `${n}/${coste}`)),
        ver ? h('div', { class: 'fh-det', style: 'flex:1 0 100%' }, dato(rg ? 'Ahora' : 'Al aprenderla', `${efectoHab(d, rg, el)}, cada ${seg}`), tope ? dato(`Nivel ${rg}`, 'Al máximo') : rg ? dato(`Nivel ${rg + 1}`, cambioHab(d, rg, rg + 1, el)) : null, rg && hito && hito !== rg + 1 ? dato(`Nivel ${hito}`, textoHito(d, hito)) : null, dato('Cada nivel', `+0,5 % de ${d.cura || d.esc ? 'vida' : 'daño'}, la lleves puesta o no`)) : null);
    }));
}
// Para qué sirve hoy: 2, la usa tu equipo; 1, uno del jardín; 0, nadie. El cubo y el almacén lleno gastan antes lo que no usa nadie.
const sobraRuna = (k) => { const [el, hk] = k.split(':'), n = E.runas[k] || 0; let falta = 0; for (const id of [...E.equipo, ...E.caja]) { const c = E.cr[id]; if (c && elemDe(c) === el && rangoHab(c, hk) < RANGO_MAX) falta = Math.max(falta, costeRuna(rangoHab(c, hk))); } return n - falta; }; /* cuántas pasan de las que pide la próxima subida */
const utilRuna = (k) => { const [el, hk] = k.split(':'), le = (id) => { const c = E.cr[id]; return c && elemDe(c) === el && rangoHab(c, hk) < RANGO_MAX; }; return E.equipo.some(le) ? 2 : E.caja.some(le) ? 1 : 0; };
const mejoraEquipo = (it) => E.equipo.some((id) => { const c = E.cr[id]; return c && gana(it, c) > 0; }); // mejor que lo que lleva alguno de tu equipo
let cuboModo = 'obj', cuboRunas = [], cuboEl = 'fuego'; const RUNAS_FUSION = 5; // runas que se fusionan en el cubo para sacar 1 del tipo elegido
// 9 objetos del mismo tipo y grado, los más flojos primero (del grado más bajo que lo permita).
// Grado máximo que el cubo puede sintetizar según su nivel (como en TBH): nivel 1 hasta Épico, +1 grado cada 5 niveles.
const gradoMaxCubo = () => Math.min(RAREZAS.length - 1, 3 + Math.floor(((E.cubo && E.cubo.nv) || 1) / 5));
// Gran éxito: a veces la síntesis da 2 objetos.
const granExito = () => 0.08 + 0.003 * ((E.cubo && E.cubo.nv) || 1);
// Lo que sale del cubo va a la mochila y, si está llena, al arcón (antes, con los tres del arcón y la mochila llena, se vendía lo peor: a veces, lo recién sacado).
function guardarDelCubo(it) { if (E.inv.length >= huecosMochila() && nivDesb('arcon') && E.arcon.length < capArcon()) { E.arcon.push(it); sucio = true; } else aMochila(it); }
function sintesisUna(cubo, quitar) { cubo.forEach(quitar); const nv = Math.max(...cubo.map((x) => x.nivel || 1)), r = cubo[0].r + 1, tipo = cubo[0].tipo, it = forzarRareza(nv, r, tipo), otro = Math.random() < granExito() ? forzarRareza(nv, r, tipo) : null; guardarDelCubo(it); if (otro) guardarDelCubo(otro); cuboXp(5 + 3 * it.r); return { it, doble: !!otro, otro }; }
const sinMejorar = (it) => (it.nv || 1) < 2; // con mejoras (+1 a +9) ya lleva oro y polvo gastados: el cubo lo coge el último y nunca por su cuenta
function grupoSintesis(todos, soloSinMejorar) { const g = {}; for (const x of todos) if (!x.fijo && !enEquipoG(x) && x.r < gradoMaxCubo() && (!soloSinMejorar || sinMejorar(x))) (g[x.tipo + ':' + x.r] = g[x.tipo + ':' + x.r] || []).push(x); const tres = (l) => l.sort((p, q) => sinMejorar(q) - sinMejorar(p) || p.poder - q.poder).slice(0, CUBO_N), ks = Object.keys(g).filter((q) => g[q].length >= CUBO_N).sort((a, b) => +a.split(':')[1] - +b.split(':')[1]), k = ks.find((q) => tres(g[q]).every(sinMejorar)) || ks[0]; return k ? tres(g[k]) : null; }
// Sintetizar todo: solo lo que llevas en la mochila (el arcón no se toca) y sin gastar nada mejorado.
function sintesisTodo(quitar) { const t = { n: 0, g: 0, mejor: null }; for (let k = 0; k < 200; k++) { const grupo = grupoSintesis(E.inv.filter((x) => x.tipo && !x.equipado), true); if (!grupo) break; const r = sintesisUna(grupo, quitar); t.n++; if (r.doble) t.g++; if (!t.mejor || r.it.r > t.mejor.r || (r.it.r === t.mejor.r && r.it.poder > t.mejor.poder)) t.mejor = r.it; } return t; }
const CUBO_N = 3; // 3 objetos iguales dan 1 del grado superior
// Romper: el objeto desaparece y da oro (más que venderlo) y a veces polvo estelar.
const valorRomper = (it) => Math.round(valorVenta(it) * 3 * bonoCubo()); // con el bono del cubo: lo que se muestra es lo que se cobra
function romperObjeto(it, oro) { let estaba = false; for (const L of [E.inv, E.arcon]) { const i = L.indexOf(it); if (i >= 0) { L.splice(i, 1); estaba = true; } } if (!estaba) return null; /* ya no está (vendido al llenarse la mochila): no se cobra dos veces */ if (oro == null) oro = valorRomper(it); const polvo = Math.random() < probPolvo(it) ? polvoDe(it) : 0; E.oro += oro; E.materiales.polvo = (E.materiales.polvo || 0) + polvo; cuboXp(1); sucio = true; return { oro, polvo }; } // romper también da polvo estelar, el material para mejorar objetos
const probPolvo = (it) => Math.min(1, 0.35 + 0.1 * it.r), polvoDe = (it) => 1 + Math.floor(it.r / 3);
// Rompe varios de golpe: el precio se fija antes (si el cubo sube de nivel a mitad, se cobra lo que ponía el botón) y devuelve lo que ha salido de verdad.
function romperVarios(l) { const precio = l.map((it) => valorRomper(it)), t = { n: 0, oro: 0, polvo: 0 }; l.forEach((it, i) => { const q = romperObjeto(it, precio[i]); if (q) { t.n++; t.oro += q.oro; t.polvo += q.polvo; } }); return t; }
let romperSel = [];
// Nivel del cubo (como en TBH): sube al usarlo y abre funciones nuevas.
E.cubo = E.cubo || { nv: 1, xp: 0 };
const xpCubo = (n) => Math.round(12 * Math.pow(n, 1.7)), NV_CUBO = { obj: 1, romper: 1, runa: 2, mat: 3, nivel: 4 };
let subeCubo = null; // lo que se ha abierto en la última tanda de subidas: se dice todo junto, un momento después de lo que has sacado
function cuboXp(n) {
  const C = E.cubo; C.xp += n;
  while (C.nv < 30 && C.xp >= xpCubo(C.nv)) {
    C.xp -= xpCubo(C.nv); C.nv++; if (!subeCubo) { subeCubo = []; setTimeout(() => { const l = subeCubo; subeCubo = null; aviso(`¡El cubo sube a nivel ${C.nv}!${l.length ? ' ' + l.join('. ') : ''}`, '#c8a0ff'); }, 1500); }
    const nuevo = Object.keys(NV_CUBO).find((k) => NV_CUBO[k] === C.nv); if (nuevo) subeCubo.push('Se abre ' + { runa: 'Runas', mat: 'Materiales', nivel: 'Mejorar' }[nuevo]); else if (C.nv === 6) subeCubo.push('Ya puedes sintetizar todo de una vez'); else if (C.nv % 5 === 0) subeCubo.push('Ya puedes sacar objetos de grado ' + RAREZAS[gradoMaxCubo()].nombre);
  }
}
const bonoCubo = () => 1 + 0.02 * (E.cubo.nv - 1); // cada nivel: +2 % al oro de romper y a las síntesis
function pCubo() {
  const modos = h('div', { class: 'actos' }, [['obj', 'Objetos'], ['runa', 'Runas']].map(([k, t]) => h('button', { class: cuboModo === k ? 'activo' : '', onclick: () => { cuboModo = k; pintarPanel(); } }, t)));
  if (cuboModo === 'obj') {
    const todos = [...E.inv, ...E.arcon]; cubo = cubo.filter((it) => todos.includes(it)); const r0 = cubo.length ? cubo[0].r : null, encaja = (it) => it.r < gradoMaxCubo() && (r0 == null || (it.r === r0 && it.tipo === cubo[0].tipo));
    const quitar = (it) => { for (const L of [E.inv, E.arcon]) { const i = L.indexOf(it); if (i >= 0) L.splice(i, 1); } };
    return [modos,
      h('div', { class: 'cubo' }, h('div', { class: 'rejilla3 fila3' }, Array.from({ length: CUBO_N }, (_, i) => { const it = cubo[i]; return it ? h('div', { class: 'obj', style: fondoR(it), onclick: () => { cubo.splice(i, 1); pintarPanel(); } }, iconoObjeto(it)) : h('div', { class: 'obj vacio' }); }))),
      h('div', { class: 'subtabs' }, h('button', { onclick: () => { cubo = grupoSintesis(todos) || []; if (!cubo.length) aviso('No tienes 3 objetos del mismo tipo y grado'); pintarPanel(); } }, 'Rellenar'),
        h('button', { disabled: cubo.length < CUBO_N, onclick: () => { if (cubo.length < CUBO_N || !cubo.every((x) => E.inv.includes(x) || E.arcon.includes(x))) return pintarPanel(); const { it, doble } = sintesisUna(cubo, quitar); cubo = []; aviso(`Síntesis: ${it.nombre}${doble ? ' · ¡GRAN ÉXITO! ×2' : ''}`, RAREZAS[it.r].color); pintarPanel(); } }, 'Sintetizar'),
        h('button', { disabled: E.cubo.nv < 6, title: 'Desde el nivel 6 del cubo. Usa solo lo que llevas en la mochila: el arcón no se toca', onclick: () => { const { n, g, mejor } = sintesisTodo(quitar); cubo = []; aviso(n ? `Síntesis por lotes: ${n} (gran éxito ${g})${mejor ? ' · mejor: ' + mejor.nombre : ''}` : 'No hay grupos de 3 para sintetizar', n ? '#ffd36b' : '#ffb070'); pintarPanel(); } }, E.cubo.nv < 6 ? 'Lotes (cubo nv. 6)' : 'Sintetizar todo')),
      h('div', { class: 'nota' }, `3 objetos del mismo tipo y del mismo grado dan 1 de grado superior. Gran éxito: ${Math.round(granExito() * 100)} % de sacar 2. Grado máximo con este nivel de cubo: ${RAREZAS[gradoMaxCubo()].nombre}.`),
      h('div', { class: 'rejilla inv10' }, todos.filter((x) => !cubo.includes(x)).map((it) => h('div', { class: 'obj', style: fondoR(it) + (encaja(it) ? '' : ';opacity:.35'), title: it.nombre, onclick: () => { if (it.r >= gradoMaxCubo()) return aviso(`Para subir un objeto ${RAREZAS[it.r].nombre} hace falta un cubo de más nivel`, '#ffb070'); if (cubo.length >= CUBO_N) return aviso('El cubo está lleno: sintetiza o saca uno', '#ffb070'); if (!encaja(it)) return aviso('Los 3 tienen que ser del mismo tipo y del mismo grado', '#ffb070'); cubo.push(it); pintarPanel(); } }, iconoObjeto(it))))];
  }
  { const q = {}; cuboRunas = cuboRunas.filter((k) => (q[k] = (q[k] || 0) + 1) <= (E.runas[k] || 0)); } /* las runas del cubo que ya se gastaron en otro menú salen de él (antes se restaban igual y quedaban en negativo) */
  const libre = (k) => (E.runas[k] || 0) - cuboRunas.filter((x) => x === k).length;
  const icono = (k, tam) => { const [el, hk] = k.split(':'), cv = lienzo(tam, tam); pintarRuna(cv.getContext('2d'), tam / 2, tam / 2, tam - 4, el, hk); return cv; };
  return [modos,
    h('div', { class: 'cubo' }, h('div', { class: 'rejilla3' }, Array.from({ length: RUNAS_FUSION }, (_, i) => { const k = cuboRunas[i]; return k ? h('div', { class: 'obj runa-cubo', onclick: () => { cuboRunas.splice(i, 1); pintarPanel(); } }, icono(k, 40)) : h('div', { class: 'obj vacio' }); }))),
    h('div', { class: 'actos tipos' }, Object.keys(ELEMENTOS).map((el) => h('button', { class: el === cuboEl ? 'activo' : '', style: `color:${ELEMENTOS[el].color}`, title: 'Sale una runa al azar de ' + ELEMENTOS[el].nombre, onclick: () => { cuboEl = el; pintarPanel(); } }, ELEMENTOS[el].nombre.slice(0, 3)))),
    h('div', { class: 'subtabs' }, h('button', { onclick: () => { cuboRunas = []; const l = Object.keys(E.runas).filter((k) => E.runas[k] > 0).sort((p, q) => utilRuna(p) - utilRuna(q) || E.runas[p] - E.runas[q]); /* antes empezaba por el montón más grande: el que estabas ahorrando */ for (const k of l) while (cuboRunas.length < RUNAS_FUSION && libre(k) > 0) cuboRunas.push(k); pintarPanel(); } }, 'Rellenar'),
      h('button', { disabled: cuboRunas.length < RUNAS_FUSION, onclick: () => { { const q = {}; if (cuboRunas.length < RUNAS_FUSION || cuboRunas.some((k) => (q[k] = (q[k] || 0) + 1) > (E.runas[k] || 0))) return pintarPanel(); } cuboRunas.forEach((k) => E.runas[k]--); cuboRunas = []; cuboXp(4); const d = runaAlAzar(cuboEl), k = cuboEl + ':' + d.k; E.runas[k] = (E.runas[k] || 0) + 1; aviso('Runa obtenida: ' + d.nombre, ELEMENTOS[cuboEl].color); pintarPanel(); } }, 'Sintetizar')),
    h('div', { class: 'nota' }, RUNAS_FUSION + ' runas cualesquiera dan 1 runa al azar del tipo elegido. Las habilidades más fuertes salen menos.'),
    h('div', { class: 'rejilla inv10' }, Object.keys(E.runas).filter((k) => libre(k) > 0).map((k) => h('div', { class: 'obj runa-cubo', title: HABS[k.split(':')[0]].find((x) => x.k === k.split(':')[1]).nombre + ' · ' + libre(k), onclick: () => { if (cuboRunas.length < RUNAS_FUSION) { cuboRunas.push(k); pintarPanel(); } } }, icono(k, 44), h('small', null, libre(k)))))];
}

// ---------- Mapa con zoom que sigue al grupo; solo se ve lo ya alcanzado ----------
function dibujarActo(cv, a) {
  const g = cv.getContext('2d'), ns = nodosActo(a), hasta = E.profMax - a * PLANTAS_POR_ZONA, aqui = Math.min(PLANTAS_POR_ZONA - 1, Math.max(0, (E.prof >= a * PLANTAS_POR_ZONA && E.prof < (a + 1) * PLANTAS_POR_ZONA ? E.prof - a * PLANTAS_POR_ZONA : Math.min(hasta, PLANTAS_POR_ZONA - 1))));
  const K = cv._k || 1; g.setTransform(K, 0, 0, K, 0, 0); if (window.MOVIL) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; }
  const VH = cv.height / K, top = mapaTop != null ? Math.max(0, Math.min(600 - VH, mapaTop)) : Math.max(0, Math.min(600 - VH, ns[aqui][1] - VH / 2)); cv._top = top; // el alto visible lo pone el lienzo
  g.clearRect(0, 0, 300, VH); g.save(); g.translate(0, -top);
  const rMW = `ui-movil/acto-${a + 1}.webp`, rMP = `ui-movil/acto-${a + 1}.png`, mapaMovil = window.MOVIL && (imagenArte(rMW) || ((ARTE[rMW] || {})._mal && imagenArte(rMP))); /* el mapa en WebP (0,3 MB en vez de 1,5); el PNG solo si no hay copia */
  const MA = mapaMovil || ((!window.MOVIL || (ARTE[rMP] || {})._mal) && imagenArte(`ui/acto-${a + 1}.png`)); /* en el móvil el mapa pequeño solo se pide si el suyo no existe */ if (MA) g.drawImage(MA, 0, 0, 300, 600); else if (PERG.complete && PERG.naturalWidth) { g.drawImage(PERG, 0, 0, 300, 300); g.drawImage(PERG, 0, 300, 300, 300); } else { g.fillStyle = '#e6d2a2'; g.fillRect(0, 0, 300, 600); }
  if (!mapaMovil) { g.fillStyle = ZONAS[a].cielo[1] + '40'; g.fillRect(0, 0, 300, 600); }
  // pueblo de salida
  const p0 = ns[0]; g.fillStyle = '#8a5a3a'; [[-26, 8], [-14, 14], [16, 10], [28, 4]].forEach(([dx, dy]) => { g.fillRect(p0[0] + dx - 5, p0[1] + dy - 5, 10, 8); g.fillStyle = '#b8402a'; g.beginPath(); g.moveTo(p0[0] + dx - 7, p0[1] + dy - 5); g.lineTo(p0[0] + dx, p0[1] + dy - 11); g.lineTo(p0[0] + dx + 7, p0[1] + dy - 5); g.fill(); g.fillStyle = '#8a5a3a'; });
  const vis = ns.filter((_, j) => j <= hasta);
  if (window.MOVIL) { const nuevas = window.NOV && NOV.abreEn ? NOV.abreEn(a) : {}; /* las fases que faltan, en pequeño, y el dibujo de lo que se abre en cada una: antes el camino se veía vacío */
    ns.forEach((n, j) => { if (j <= hasta) return; const q = nuevas[j], im = q && imagenArte(ICO_SVG[q[2]]); g.fillStyle = '#2a1a0ecc'; g.beginPath(); g.arc(n[0], n[1], q ? 13 : 5.5, 0, 7); g.fill(); if (!q) { g.fillStyle = '#d9c7a0'; g.beginPath(); g.arc(n[0], n[1], 3.4, 0, 7); g.fill(); return; } g.strokeStyle = '#ffd36b'; g.lineWidth = 1.8; g.stroke(); if (im) g.drawImage(im, n[0] - 9, n[1] - 9, 18, 18); g.font = 'bold 9px Segoe UI'; g.strokeStyle = '#211627'; g.lineWidth = 3; const an = g.measureText(q[1]).width, tx = n[0] + 16 + an > 292 ? n[0] - 16 - an : n[0] + 16; g.strokeText(q[1], tx, n[1] + 3); g.fillStyle = '#ffe9a8'; g.fillText(q[1], tx, n[1] + 3); }); }
  g.setLineDash([3, 4]); g.strokeStyle = '#5a3a18'; g.lineWidth = 2; g.beginPath(); vis.forEach((n, i) => g[i ? 'lineTo' : 'moveTo'](n[0], n[1])); g.stroke(); g.setLineDash([]);
  vis.forEach((n, j) => { const d = a * PLANTAS_POR_ZONA + j;
    g.fillStyle = '#3a2410'; g.beginPath(); g.arc(n[0], n[1], 9, 0, 7); g.fill();
    g.fillStyle = d === E.prof ? '#ffd36b' : d < E.profMax ? '#6fd06a' : '#fff6e0'; g.beginPath(); g.arc(n[0], n[1], 6.5, 0, 7); g.fill(); if (d < E.profMax && d !== E.prof) { g.strokeStyle = '#1a3a12'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(n[0] - 3, n[1]); g.lineTo(n[0] - 1, n[1] + 2.5); g.lineTo(n[0] + 3.5, n[1] - 2.5); g.stroke(); }
    g.font = 'bold 10px Segoe UI'; g.fillStyle = '#3a2410'; if (mapaMovil) { g.strokeStyle = '#211627'; g.lineWidth = 3; g.strokeText(`${a + 1}-${j + 1}`, n[0] + 11, n[1] + 4); g.fillStyle = '#fff0c8'; } g.fillText(`${a + 1}-${j + 1}`, n[0] + 11, n[1] + 4); });
  g.restore(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; g.strokeRect(2, 2, 296, VH - 4); /* el marco, al alto real del mapa */
}
const _pMapa = pMapa;
pMapa = function () {
  const r = _pMapa(), cv = r[1].querySelector('canvas');
  cv.onclick = (ev) => { const b = cv.getBoundingClientRect(), x = ((ev.clientX - b.left) * 300) / b.width, y = ((ev.clientY - b.top) * cv.height) / (cv._k || 1) / b.height + (cv._top || 0), L = nodosActo(actoSel), lejos = (n) => Math.hypot(n[0] - x, n[1] - y), cerca = L.reduce((m, n, i) => (lejos(n) < lejos(L[m]) ? i : m), 0);
    if (window.MOVIL && window.NOV && NOV.abreEn && actoSel * PLANTAS_POR_ZONA + cerca > E.profMax && lejos(L[cerca]) < 22) { const q = NOV.abreEn(actoSel)[cerca]; if (q) aviso(`En la ${actoSel + 1}-${cerca + 1} se abre: ${q[1]}`, '#ffd36b'); }
    [L[cerca]].forEach((n) => { const d = actoSel * PLANTAS_POR_ZONA + cerca; if (lejos(n) < (window.MOVIL ? 22 : 12) /* con el dedo vale la fase más cercana */ && d <= E.profMax) { if (S.duelo || S.modoLiga) return aviso('Termina antes el combate de la Liga o de la mazmorra', '#ff8a7a'); /* antes, cambiar de fase en pleno duelo lo dejaba colgado y se ganaba contra los salvajes */ nuevaPlanta(d); pintarPanel(); } }); };
  return r;
};
// ---------- Retratos: recorta el dibujo real y lo ajusta a la casilla ----------
function cajaForma(f) {
  if (f._caja && f._caja.img === f._img) return f._caja;
  const im = f._img, cel = f._nf ? im.naturalHeight / f._nf : im.naturalWidth / 3, c = document.createElement('canvas'); c.width = c.height = cel;
  const x = c.getContext('2d'); x.drawImage(im, cel, f._fila * cel, cel, cel, 0, 0, cel, cel);
  const d = x.getImageData(0, 0, cel, cel).data; let x0 = cel, y0 = cel, x1 = 0, y1 = 0;
  for (let y = 0; y < cel; y++) for (let k = 0; k < cel; k++) if (d[(y * cel + k) * 4 + 3] > 20) { if (k < x0) x0 = k; if (k > x1) x1 = k; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return (f._caja = x1 >= x0 ? { img: im, cel, x: cel + x0, y: f._fila * cel + y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } : null);
}
const _perfil128 = {};
function retrato(forma, grande) { /* grande: los que se ven a más de 64 puntos */
  if (window.MOVIL && forma._linea != null) { const ruta = `sprites-hd-w/perfil/${forma._linea}-${(forma._idx != null ? forma._idx : forma._fila || 0) + 1}.webp`, R = Math.max(128, Math.min(grande ? 256 : 160, Math.round((grande ? 104 : 64) * (window.devicePixelRatio || 1)))), c = lienzo(R, R); c.classList.add('perfil-hd');
    const pon = (pf) => { const kq = ruta + R; let m = _perfil128[kq]; if (!m) { m = _perfil128[kq] = document.createElement('canvas'); m.width = m.height = R; const y = m.getContext('2d'); y.imageSmoothingEnabled = true; y.imageSmoothingQuality = 'high'; y.drawImage(pf, 0, 0, R, R); } /* el reescalado se hace una vez por retrato, no en cada repintado del menú */ c.getContext('2d').drawImage(m, 0, 0); return c; };
    const pf = imagenArte(ruta); if (pf && pf.naturalWidth) return pon(pf); const im = ARTE[ruta]; if (im && !im._mal) { im.addEventListener('load', () => pon(im), { once: true }); im.addEventListener('error', () => { sucio = true; }, { once: true }); return c; } } /* retrato HD: si aún no ha llegado, vacío, y se rellena solo (antes salía otro Kizuna, y mal recortado) */
  const c = lienzo(64, 64), x = c.getContext('2d');
  if (forma._img && forma._img.complete && forma._img.naturalWidth) {
    const b = cajaForma(forma);
    if (b) { const kf = Math.min(62 / b.w, 62 / b.h, 2.4 * 64 / b.cel), k = b.cel > 64 ? kf : kf >= 2 ? 1.5 : 1, w = b.w * k, hh = b.h * k; x.imageSmoothingEnabled = b.cel > 64; x.drawImage(b.img, b.x, b.y, b.w, b.h, Math.round((64 - w) / 2), Math.round((64 - hh) / 2), w, hh); return c; }
  }
  pintarCriatura(x, forma, 32, 57, 0.5, 0, {}); return c;
}
// ---------- Bichodex: 100 especies, tipos alternos, ficha al hacer clic ----------
let dexSel = null;
function ordenDex() {
  const L = Object.values(LINEAS), ini = INICIALES.map((id) => LINEAS[id]);
  const grupos = {}; L.filter((x) => !INICIALES.includes(x.id) && !x.especial).sort((a, b) => (hashTxt(a.id) % 997) - (hashTxt(b.id) % 997)).forEach((x) => (grupos[x.elem] = grupos[x.elem] || []).push(x));
  const res = [...ini]; let prev = ini[ini.length - 1].elem;
  while (Object.values(grupos).some((g) => g.length)) {
    const ops = Object.keys(grupos).filter((e) => grupos[e].length && e !== prev).sort((a, b) => grupos[b].length - grupos[a].length);
    const e = ops[0] || Object.keys(grupos).find((k) => grupos[k].length); res.push(grupos[e].shift()); prev = e;
  }
  return [...res, ...L.filter((x) => x.especial)];
}
function pDex() {
  const lista = ordenDex();
  if (dexSel) {
    const L = LINEAS[dexSel], vistas = L.formas.map((_, i) => E.dex[L.id + ':' + i]), i = Math.max(0, vistas.lastIndexOf(2) >= 0 ? vistas.lastIndexOf(2) : vistas.lastIndexOf(1)), f = L.formas[i], cv = retrato(f);
    cv.style.cssText = 'width:160px;height:160px';
    return [h('button', { onclick: () => { dexSel = null; pintarPanel(); } }, '◀ Volver'),
      h('div', { class: 'dex-ficha' }, cv, h('h3', null, `#${String(lista.indexOf(L) + 1).padStart(3, '0')} ${f.nombre}`), h('span', { class: 'tipo', style: `background:${ELEMENTOS[L.elem].color}` }, ELEMENTOS[L.elem].nombre),
        h('p', null, f.diseno || ''), L.rasgo ? h('p', { class: 'tenue' }, L.rasgo) : null,
        h('p', { class: 'tenue' }, 'Evoluciones: ' + L.formas.map((x, k) => (vistas[k] ? x.nombre : '???')).join(' → ')))];
  }
  const cards = lista.map((L, n) => {
    const vistas = L.formas.map((_, i) => E.dex[L.id + ':' + i]), tiene = vistas.includes(2), visto = tiene || vistas.includes(1), i = Math.max(0, vistas.lastIndexOf(tiene ? 2 : 1)), f = L.formas[i];
    return h('div', { class: 'ficha dexf' + (tiene ? '' : visto ? ' visto' : ' sombra'), onclick: () => { if (visto) { dexSel = L.id; pintarPanel(); } } }, h('small', { class: 'num' }, '#' + String(n + 1).padStart(3, '0')), retrato(f), h('b', null, visto ? f.nombre : '???'), h('span', { class: 'tipo', style: `background:${ELEMENTOS[L.elem].color}` }, ELEMENTOS[L.elem].nombre));
  });
  const tengo = lista.filter((L) => L.formas.some((_, i) => E.dex[L.id + ':' + i] === 2)).length, vistos = lista.filter((L) => L.formas.some((_, i) => E.dex[L.id + ':' + i])).length;
  return [h('h3', null, `Bichodex · vistos ${vistos} · conseguidos ${tengo} de ${lista.length}`), h('div', { class: 'rejilla dex' }, cards)];
}

// ---------- Secciones que se desbloquean poco a poco ----------
E.desb = E.desb || { equipo: 1 };
function desbloqueada(k) { return { equipo: true, dex: E.profMax >= 1, mejoras: E.profMax >= 2, hab: E.profMax >= 3 || Object.values(E.runas).some((x) => x > 0), mapa: E.profMax >= 5, cubo: E.profMax >= 10 }[k]; }
setInterval(() => {
  for (const k in PEST) if (desbloqueada(k) && !E.desb[k]) { E.desb[k] = 2; /* 2 = recién abierta: su botón late hasta que se entra */ const j = (window.SOLO_JARDIN || []).indexOf(k); if (j < 1 && !window.MOVIL && !(window.tuto && window.tuto.activo)) /* en el móvil ya lo enseñan el icono que vuela a la barra y su tutorial */ aviso('Nueva sección desbloqueada: ' + (j ? PEST[k] : 'Jardín'), '#ffd36b'); /* las del jardín se abren a la vez: un solo aviso */ /* en pleno tutorial no: ya lo enseñará el suyo */ if (panelAbierto) pintarPanel(); }
  const j = $('bJardin'); if (j) j.style.display = S.verJardin || nivDesb('jardin') ? '' : 'none';
}, 1000);

for (const k in MENU_ARTE) imagenArte(`ui/menu-${MENU_ARTE[k]}.png`); if (!window.ES_WEB) { for (let a = 1; a <= 10; a++) imagenArte(`ui/acto-${a}.png`); for (const t of ['pildora', 'aura']) for (let r = 0; r < 5; r++) imagenArte(`iconos/${t}-${r}.png`); for (const d of ['norte', 'sur', 'este', 'oeste']) for (let r = 0; r < 5; r++) imagenArte(`iconos/gemas/${d}-${r}.png`); for (const el in HABS) HABS[el].forEach((x) => { imagenArte(`iconos/hab/${el}-${x.k}.png`); imagenArte(`iconos/runas/${el}-${x.k}.png`); }); } /* en el navegador: mapas, iconos de objetos y de habilidades se piden al abrir su menú (3,4 MB menos al abrir) */
// Mejoras: solo se ven las ramas abiertas; la siguiente aparece como aviso.
const _pMejoras = pMejoras;
pMejoras = function () {
  const r = _pMejoras(), libro = r[0]; let visto = false;
  [...libro.children].forEach((rama) => { if (rama.classList.contains('bloq')) { if (visto) rama.remove(); else { visto = true; rama.replaceChildren(rama.querySelector('.req') || ''); rama.classList.add('siguiente'); } } });
  return r;
};

// Mapa: arrastrar para desplazarlo.
let mapaTop = null;
const _pMapa2 = pMapa;
pMapa = function () {
  const r = _pMapa2(), cv = r[1].querySelector('canvas'), clic = cv.onclick; let arr = null, movido = false;
  cv.style.cursor = 'grab'; cv.onclick = null;
  cv.onmousedown = (e) => { arr = { y: e.clientY, top: cv._top }; movido = false; cv.style.cursor = 'grabbing'; };
  cv.onmousemove = (e) => { if (!arr) return; const dy = e.clientY - arr.y; if (Math.abs(dy) > 3) movido = true; mapaTop = arr.top - dy * (cv.height / (cv._k || 1) / cv.getBoundingClientRect().height); dibujarActo(cv, actoSel); };
  const soltar = (e) => { if (!arr) return; arr = null; cv.style.cursor = 'grab'; if (!movido && clic) clic(e); };
  cv.onmouseup = soltar; cv.onmouseleave = () => { arr = null; cv.style.cursor = 'grab'; };
  cv.onwheel = (e) => { mapaTop = cv._top + e.deltaY * 0.4; dibujarActo(cv, actoSel); };
  return r;
};

// Botones encima de la franja, fuera de la escena.
$('log').append($('botones'));

// ---------- Menú de cría ----------
PEST.cria = 'Criadero';
const _desb2 = desbloqueada; desbloqueada = function (k) { return k === 'cria' ? false : _desb2(k); };
function pCria() {
  const todos = [...E.equipo, ...E.caja].map((id) => E.cr[id]).filter((c) => elemDe(c) === S.jardEl); if (criaP && (!E.cr[criaP] || elemDe(E.cr[criaP]) !== S.jardEl)) criaP = null; if (criaM && (!E.cr[criaM] || elemDe(E.cr[criaM]) !== S.jardEl)) criaM = null; const P = E.cr[criaP], M = E.cr[criaM];
  const tabla = (c) => c ? h('div', { class: 'genes' }, ['vida', 'atq', 'def', 'vel'].map((k) => h('div', null, h('small', null, { vida: 'Vida', atq: 'Daño', def: 'Resist.', vel: 'Veloc.' }[k]), medidor(Math.min(1, c.genes[k] / 20), '#7fd4ff'), h('b', null, c.genes[k])))) : h('p', { class: 'tenue' }, 'Elige abajo');
  const hueco = (c, t) => h('div', { class: 'padre' }, h('h3', null, t), c ? retrato(formaDe(c)) : h('div', { class: 'obj vacio', style: 'width:64px;height:64px;margin:auto' }), h('b', null, c ? `${nombreDe(c)} · nv. ${c.nivel}` : '—'), tabla(c));
  const ok = P && M && elemDe(P) === elemDe(M) && P.nivel >= 10 && M.nivel >= 10;
  const lista = (sexo) => !todos.some((c) => c.sexo === sexo) ? h('p', { class: 'tenue mini' }, 'No tienes ninguno en este jardín.') : h('div', { class: 'rejilla almacen' }, todos.filter((c) => c.sexo === sexo).map((c) => h('div', { class: 'mini-ficha' + ((sexo === 'M' ? criaP : criaM) === c.id ? ' sel' : ''), title: `${nombreDe(c)} nv. ${c.nivel}\nGenes: ${c.genes.vida}/${c.genes.atq}/${c.genes.def}/${c.genes.vel}`, onclick: () => { if (sexo === 'M') criaP = c.id; else criaM = c.id; pintarPanel(); } }, retrato(formaDe(c)), window.MOVIL ? h('b', null, c.nivel) : null, (c.criaHasta || 0) > ahoraCria() ? h('small', { class: 'descansa' }, '💤 ' + textoTiempo((c.criaHasta - ahoraCria()) / 1000)) : null)));
  return [h('div', { class: 'cria' }, hueco(P, '♂ Padre'), hueco(M, '♀ Madre')),
    h('p', { class: 'mini' }, ok ? (() => { const am = ((P.afinidad || 0) + (M.afinidad || 0)) / 200; return `Amistad media ${Math.round(am * 100)} ♥: ${Math.round((0.55 + 0.2 * am) * 100)} % de heredar el mejor gen y ${(2.5 + am).toFixed(1).replace('.', ',')} % por tirada de mutación (3 tiradas, +2 cada una). Más amistad, mejores crías. Un padre con 20 mutaciones ya no transmite más.`; })() : 'Tienen que ser del mismo tipo y los dos de nivel 10 o más. La cría sale de la especie de uno de los dos.'),
    (() => { const no = ok ? motivoNoCria(P, M) : null, libres = Math.max(0, (E.incubadoras || 0) - huevosCria().length); return h('button', { class: ok && !no ? 'activo' : '', disabled: !ok || !!no, title: no || '', onclick: () => { criarConCoste(P, M); pintarPanel(); } }, ok ? (no || `Criar · ${fmt(costeCria(P))} oro · incubadoras libres ${libres}/${E.incubadoras || 0}`) : `Incubadoras libres: ${libres}/${E.incubadoras || 0}`); })(),
    h('h3', null, 'Machos de ' + ELEMENTOS[S.jardEl].nombre), lista('M'), h('h3', null, 'Hembras de ' + ELEMENTOS[S.jardEl].nombre), lista('H')];
}
// Bichodex: nunca dos del mismo tipo seguidos (los especiales al final, también alternados).
ordenDex = function () {
  const L = Object.values(LINEAS), esp = L.filter((x) => x.especial), ini = INICIALES.map((id) => LINEAS[id]);
  const grupos = {}; L.filter((x) => !INICIALES.includes(x.id) && !x.especial).sort((a, b) => (hashTxt(a.id) % 997) - (hashTxt(b.id) % 997)).forEach((x) => (grupos[x.elem] = grupos[x.elem] || []).push(x));
  const res = [...ini]; let prev = ini[ini.length - 1].elem;
  while (Object.values(grupos).some((g) => g.length)) {
    const ops = Object.keys(grupos).filter((e) => grupos[e].length && e !== prev).sort((a, b) => grupos[b].length - grupos[a].length);
    const e = ops[0] || Object.keys(grupos).find((k) => grupos[k].length); res.push(grupos[e].shift()); prev = e;
  }
  const quedan = [...esp];
  while (quedan.length) { const i = Math.max(0, quedan.findIndex((x) => x.elem !== prev)); const x = quedan.splice(i, 1)[0]; res.push(x); prev = x.elem; }
  return res;
};
// Bichodex con todas las formas: cada línea evolutiva seguida, numeradas como una enciclopedia.
const _pDexBase = pDex;
pDex = function () {
  if (dexSel) return _pDexBase();
  const lineas = ordenDex(); let n = 0, tengo = 0, vistos = 0; const cards = [];
  lineas.forEach((L, li) => L.formas.forEach((f, i) => {
    n++; const v = E.dex[L.id + ':' + i]; if (v === 2) tengo++; if (v) vistos++;
    const num = h('span', { class: 'num' }, '#' + String(n).padStart(3, '0'));
    if (!v) { cards.push(h('div', { class: 'dexl misterio' }, num, h('i', { class: 'hueco' }), h('div', null, h('b', null, '???')))); return; } // sin ver: solo el número
    const txt = (L.historia || f.diseno || '').replace(/\s+/g, ' '), corto = txt.length > 90 ? txt.slice(0, 88).replace(/\s\S*$/, '') + '…' : txt;
    cards.push(h('div', { class: 'dexl' + (v === 2 ? ' tengo' : ' visto'), onclick: () => { dexSel = L.id; pintarPanel(); } },
      num, retrato(f), h('div', null, h('b', null, f.nombre, ' ', h('span', { class: 'tipo', style: `background:${ELEMENTOS[L.elem].color}` }, ELEMENTOS[L.elem].nombre), v === 2 ? h('span', { class: 'lo-tengo' }, '✔') : null), h('small', null, corto))));
  }));
  return [h('div', { class: 'dex-cab' }, h('b', null, 'Kizunadex'), h('span', null, `Vistos ${vistos} · Conseguidos ${tengo} · Total ${n}`)), h('div', { class: 'dex-lista' }, cards)]; // lista compacta que se desplaza
};
// ---------- Mejoras estilo constelaciones (cielo estrellado, estrellas unidas por líneas) ----------
const CONSTELACIONES = [
  { nombre: 'El Guerrero', nodos: [['fuerza', 150, 230, null], ['critico', 90, 160, 'fuerza'], ['reflejos', 210, 165, 'fuerza'], ['cazador', 150, 80, 'critico'], ['vinculo', 240, 60, null]] },
  { nombre: 'El Guardián', nodos: [['vitalidad', 150, 235, null], ['coraza', 80, 170, 'vitalidad'], ['curacion', 220, 175, 'vitalidad'], ['escudos', 120, 90, 'coraza'], ['afinidad', 210, 70, 'curacion']] },
  { nombre: 'La Fortuna', nodos: [['codicia', 150, 235, null], ['botin', 95, 165, 'codicia'], ['sabiduria', 210, 160, 'codicia'], ['runico', 70, 80, 'botin'], ['piedra', 180, 75, 'sabiduria'], ['zancada', 250, 100, 'sabiduria']] },
];
let constSel = 0, nodoSel = null;
function pMejoras() {
  const C = CONSTELACIONES[constSel], cv = lienzo(300, 270); cv.className = 'cielo';
  const nodo = (id) => C.nodos.find((n) => n[0] === id), abierto = (n) => !n[3] || mej(n[3]) > 0;
  const pinta = () => {
    const g = cv.getContext('2d'), r = rngSem(31 + constSel);
    const gr = g.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, '#05060f'); gr.addColorStop(1, '#141634'); g.fillStyle = gr; g.fillRect(0, 0, 300, 270);
    for (let i = 0; i < 140; i++) { g.globalAlpha = 0.3 + r() * 0.7; g.fillStyle = r() < 0.15 ? '#cfd8ff' : '#ffffff'; const s = r() < 0.1 ? 2 : 1; g.fillRect(r() * 300, r() * 270, s, s); }
    g.globalAlpha = 0.12; g.fillStyle = '#8fa8ff'; g.beginPath(); g.ellipse(150, 150, 140, 40, -0.6, 0, 7); g.fill(); g.globalAlpha = 1;
    for (const n of C.nodos) if (n[3]) { const p = nodo(n[3]), on = mej(n[0]) > 0; g.strokeStyle = on ? 'rgba(200,220,255,.9)' : abierto(n) ? 'rgba(160,180,255,.45)' : 'rgba(120,130,170,.18)'; g.lineWidth = on ? 2 : 1; g.beginPath(); g.moveTo(p[1], p[2]); g.lineTo(n[1], n[2]); g.stroke(); }
    for (const n of C.nodos) {
      const m = MEJORAS.find((x) => x.id === n[0]), lv = mej(n[0]), ab = abierto(n), sel = nodoSel === n[0], rad = 5 + Math.min(6, lv / 3);
      const glow = g.createRadialGradient(n[1], n[2], 0, n[1], n[2], rad * 3); glow.addColorStop(0, lv ? 'rgba(220,235,255,.9)' : ab ? 'rgba(150,170,230,.5)' : 'rgba(90,100,140,.25)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(n[1], n[2], rad * 3, 0, 7); g.fill();
      g.fillStyle = lv ? '#ffffff' : ab ? '#9fb0e8' : '#4a5070'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, rr = k % 2 ? rad * 0.45 : rad; g.lineTo(n[1] + Math.cos(a) * rr, n[2] + Math.sin(a) * rr); } g.fill();
      if (sel) { g.strokeStyle = '#ffd36b'; g.lineWidth = 1.5; g.beginPath(); g.arc(n[1], n[2], rad + 6, 0, 7); g.stroke(); }
      g.font = '11px "Segoe UI"'; g.textAlign = 'center'; g.fillStyle = ab ? '#dfe6ff' : '#6a7090'; g.fillText(m.nombre, n[1], n[2] + rad + 13); if (lv) { g.fillStyle = '#ffd36b'; g.fillText(`${lv}/${m.max}`, n[1], n[2] - rad - 5); }
    }
  };
  pinta();
  cv.onclick = (e) => { const b = cv.getBoundingClientRect(), x = ((e.clientX - b.left) * 300) / b.width, y = ((e.clientY - b.top) * 270) / b.height; const n = C.nodos.find((q) => Math.hypot(q[1] - x, q[2] - y) < 16); if (n) { nodoSel = n[0]; pintarPanel(); } };
  const n = nodoSel && nodo(nodoSel), m = n && MEJORAS.find((x) => x.id === n[0]);
  let info = h('p', { class: 'tenue', style: 'text-align:center' }, 'Elige una estrella');
  if (m) {
    const lv = mej(m.id), tope = lv >= m.max, coste = tope ? 0 : costeMejora(m, lv), ab = abierto(n);
    info = h('div', { class: 'info-estrella' }, h('b', null, m.nombre), h('div', { class: 'tenue' }, m.desc), h('div', null, `Nivel ${lv} / ${m.max}`),
      !ab ? h('div', { class: 'tenue' }, `Requiere ${MEJORAS.find((x) => x.id === n[3]).nombre}`) : h('button', { class: 'activo', disabled: tope || E.oro < coste, onclick: () => { comprarMejora(m); pintarPanel(); } }, tope ? 'Completa' : `Mejorar · ${fmt(coste)} oro`));
  }
  return [h('div', { class: 'cab-const' }, h('button', { onclick: () => { constSel = (constSel + CONSTELACIONES.length - 1) % CONSTELACIONES.length; nodoSel = null; pintarPanel(); } }, '◀'), h('b', null, C.nombre), h('button', { onclick: () => { constSel = (constSel + 1) % CONSTELACIONES.length; nodoSel = null; pintarPanel(); } }, '▶')), cv, info];
}
// ---------- Árbol de runas de mejora (estilo TBH): un gran árbol que crece desde el centro ----------
const RAMAS = [
  { nombre: 'Ataque', ang: -Math.PI / 2, col: '#ff8a6a', efs: ['fuerza', 'critico', 'fuerza', 'reflejos', 'cazador', 'fuerza', 'critico', 'reflejos', 'cazador', 'fuerza', 'critico', 'cazador', 'fuerza', 'reflejos', 'critico'] },
  { nombre: 'Defensa', ang: 0, col: '#7fd4ff', efs: ['vitalidad', 'coraza', 'curacion', 'vitalidad', 'escudos', 'coraza', 'vitalidad', 'curacion', 'escudos', 'coraza', 'vitalidad', 'curacion', 'escudos', 'coraza', 'vitalidad'] },
  { nombre: 'Explorador', ang: Math.PI / 2, col: '#ffd36b', efs: ['codicia', 'sabiduria', 'botin', 'codicia', 'runico', 'sabiduria', 'piedra', 'botin', 'runico', 'codicia', 'sabiduria', 'botin', 'runico', 'piedra', 'codicia'] },
  { nombre: 'Criador', ang: Math.PI, col: '#c8a0ff', efs: ['afinidad', 'zancada', 'piedra', 'afinidad', 'zancada', 'zancada', 'afinidad', 'piedra', 'zancada', 'afinidad', 'zancada', 'piedra', 'afinidad', 'zancada', 'afinidad'] },
];
const NODOS = [{ id: 'origen', ef: 'codicia', x: 0, y: 0, padre: null, max: 1, base: 50, rama: -1 }];
RAMAS.forEach((R, ri) => {
  let padre = 'origen', px = 0, py = 0;
  R.efs.forEach((ef, i) => {
    const lado = i % 3 === 2 ? (i % 2 ? 1 : -1) : 0, a = R.ang + Math.sin(i * 0.9 + ri * 2) * 0.4 + lado * 0.8, dist = 46 + (hashTxt(ri + '-' + i) % 16);
    const x = px + Math.cos(a) * dist + Math.cos(R.ang + Math.PI / 2) * lado * 8, y = py + Math.sin(a) * dist + Math.sin(R.ang + Math.PI / 2) * lado * 8;
    const id = `${ri}-${i}`, esV = ef === 'vinculo';
    NODOS.push({ id, ef, x, y, padre, max: esV ? 1 : [1, 3, 5][i % 3], base: esV ? [1500, 25000][i ? 1 : 0] : Math.round(240 * Math.pow(1.9, i)), rama: ri });
    if (lado === 0) { padre = id; px = x; py = y; }
  });
});
E.arbol = E.arbol || {};
function mejArbol(id) { let t = 0; for (const n of NODOS) if (n.ef === id) t += E.arbol[n.id] || 0; return t; }
const nivelNodo = (n) => E.arbol[n.id] || 0, abiertoNodo = (n) => !n.padre || nivelNodo(n) > 0 || nivelNodo(NODOS.find((q) => q.id === n.padre)) > 0; // con niveles ya puestos (partidas anteriores) se puede seguir subiendo aunque la de antes esté apagada
const costeNodo = (n) => Math.round(n.base * Math.pow(n.crec || 2, nivelNodo(n)));
function comprarNodo(n) {
  if (!abiertoNodo(n) || nivelNodo(n) >= n.max) return; const c = costeNodo(n); if (E.oro < c) return aviso('No hay oro suficiente');
  E.oro -= c; E.arbol[n.id] = nivelNodo(n) + 1; verStats++; sucio = true; if (n.ef === 'vinculo' && E.caja.length && E.equipo.length < huecosEquipo()) E.equipo.push(E.caja.shift());
}
let arbolCam = { x: 0, y: 0 }, nodoArbol = 'origen', arbolZoom = 1.1, arbolAjustar = true, toqueArbol = 0; // se abre con zoom suficiente para leer cada estrella
pMejoras = function () {
  const pt = parseFloat(document.body.style.getPropertyValue('--panTop')) || 160, tH = document.body.classList.contains('con-tuto') ? parseFloat(document.body.style.getPropertyValue('--tutoH')) || 0 : 0, cont = $('contenido'), medido = cont && cont.clientHeight > 250 && cont.clientWidth > 100 ? Math.round((370 * (cont.clientHeight - 6)) / cont.clientWidth) : 0, H = window.MOVIL ? Math.max(320, medido || Math.round((370 * (window.innerHeight - pt - 110 - tH)) / (window.innerWidth - 40))) : 320; /* el cielo llena el hueco real del menú */ // en el móvil el cielo ocupa todo el menú
  const kc = Math.min(2, Math.max(1, Math.ceil(window.devicePixelRatio || 1))), cv = lienzo(370 * kc, H * kc); cv.className = 'cielo'; /* al doble de puntos en pantallas finas: los nombres se leen nítidos */
  if (arbolAjustar) { arbolAjustar = false; let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (const q of NODOS) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    arbolCam = { x: 0, y: 0 }; arbolZoom = 1.6; } // se abre con el zoom al máximo sobre el Origen; pellizcando se ve el cielo entero
  const W = 370, aPant = (n) => [W / 2 + (n.x - arbolCam.x) * arbolZoom, H / 2 + (n.y - arbolCam.y) * arbolZoom];
  const pinta = () => {
    const g = cv.getContext('2d'), r = rngSem(77), z = arbolZoom, elegida = NODOS.find((q) => q.id === nodoArbol); g.setTransform(kc, 0, 0, kc, 0, 0);
    const letra = (txt, x, y, tam, col, est) => { g.font = `${est || 'bold'} ${tam}px Segoe UI`; g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(5,6,15,.92)'; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); };
    const gr = g.createRadialGradient(W / 2 - arbolCam.x, H / 2 - arbolCam.y, 10, W / 2 - arbolCam.x, H / 2 - arbolCam.y, 420); gr.addColorStop(0, '#1c1f44'); gr.addColorStop(1, '#05060f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) { const sx = ((r() * 900 - arbolCam.x * 0.4) % 900 + 900) % 900 - 300, sy = ((r() * 900 - arbolCam.y * 0.4) % 900 + 900) % 900 - 300; g.globalAlpha = 0.25 + r() * 0.6; g.fillStyle = '#fff'; g.fillRect(sx, sy, 1, 1); } g.globalAlpha = 1;
    // líneas: cada camino lleva el color de su constelación también antes de encenderse, y el de la estrella elegida se ve entero
    for (const n of NODOS) if (n.padre) { const p = NODOS.find((q) => q.id === n.padre), [x1, y1] = aPant(p), [x2, y2] = aPant(n), on = nivelNodo(n) > 0, suyo = elegida && elegida.rama === n.rama && elegida.camino === n.camino; g.strokeStyle = RAMAS[n.rama].col + (on ? 'dd' : suyo ? 'bb' : abiertoNodo(n) ? '88' : '55'); g.lineWidth = on ? 1.8 : suyo ? 1.6 : 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    g.textAlign = 'center';
    for (const n of NODOS) {
      const [x, y] = aPant(n); if (x < -50 || y < -40 || x > W + 50 || y > H + 20) continue;
      const lv = nivelNodo(n), ab = abiertoNodo(n), col = n.rama < 0 ? '#ffffff' : RAMAS[n.rama].col, rad = (n.rama < 0 ? 7 : 4 + Math.min(4, lv * 0.9)) * Math.max(0.95, Math.min(1.3, z)); /* con el cielo entero a la vista las estrellas siguen viéndose */
      const pul = 0.75 + 0.25 * Math.sin(Date.now() / 350 + x), gr = rad * (lv ? 6 : 4.5); const gl = g.createRadialGradient(x, y, 0, x, y, gr); gl.addColorStop(0, lv ? col : ab ? 'rgba(220,230,255,' + 0.75 * pul + ')' : col + '77'); gl.addColorStop(0.35, lv ? col + '66' : ab ? 'rgba(200,215,255,' + 0.25 * pul + ')' : col + '22'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, gr, 0, 7); g.fill();
      const pag = ab && n.rama >= 0 && lv < n.max && E.oro >= costeNodo(n); /* aro dorado: la puedes pagar ya (también si le quedan niveles); gris: abierta, pero falta oro */
      if (pag) { g.strokeStyle = 'rgba(255,214,92,' + (0.78 + 0.22 * Math.sin(Date.now() / 300)) + ')'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, rad + 4.5, 0, 7); g.stroke(); } else if (ab && !lv) { g.strokeStyle = 'rgba(176,186,226,.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, rad + 3, 0, 7); g.stroke(); }
      g.fillStyle = lv ? '#ffffff' : ab ? '#e8eeff' : col + 'aa'; g.beginPath();
      for (let k = 0; k < 8; k++) { const an = (k * Math.PI) / 4, rr = k % 2 ? rad * 0.32 : rad * (k % 4 ? 1 : 1.7); g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
      g.closePath(); g.fill();
      if (nodoArbol === n.id) { g.strokeStyle = '#ffd36b'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, rad + 7, 0, 7); g.stroke(); }
      if (z < 0.8) continue; // con el cielo entero a la vista solo se leen las constelaciones
      // De cerca: qué sube, cuánto da cada nivel y los niveles que lleva. Alejando un poco, el nombre solo en la primera estrella de cada camino.
      const m2 = MEJORAS.find((q) => q.id === n.ef), nom = n.rama < 0 ? 'Origen' : (m2 ? m2.nombre.replace('Estrella eterna de ', '∞ ') : n.ef), cuenta = `${lv}/${n.max}`, gris = lv ? '#ffffff' : ab ? '#d8e0ff' : '#8a90b4', t1 = z > 1.35 ? 10 : 9;
      if (z > 1.15) { letra(nom, x, y + rad + 12, t1, gris); letra(n.rama < 0 ? '+8 % oro' : `${CORTO_MEJORA[n.ef] || ''} · ${cuenta}`, x, y + rad + 12 + t1 + 1, t1 - 1, lv ? col : ab ? '#b8c0e0' : '#7a80a4'); }
      else if (n.rama < 0 || !n.puesto) { letra(nom, x, y + rad + 11, 9, gris); if (n.rama >= 0) letra(cuenta, x, y + rad + 21, 8, lv ? col : '#9aa0c0'); }
      else letra(cuenta, x, y + rad + 11, 8, lv ? col : '#9aa0c0');
    }
    // El nombre de cada constelación y para qué sirve: encima de su primera estrella o, con el cielo entero a la vista, en medio de ella.
    CIELO.forEach((R, ri) => { const [x, y] = z < 0.8 ? aPant({ x: (Math.cos(R.ang) * 112) / z, y: (Math.sin(R.ang) * 150) / z }) : aPant(NODOS.find((q) => q.id === `k${ri}-0-0`)), y0 = z < 0.8 ? y + 8 : y - 16; letra(R.nombre, x, y0 - 11, 13, R.col, 'italic bold'); letra(R.para, x, y0, 10, '#ffffff'); if (z < 0.8) letra(llevaConstelacion(ri), x, y0 + 11, 9, '#a8b0d8'); });
  };
  pinta(); cv._pinta = pinta;
  let arr = null, mov = false;
  cv.onmousedown = (e) => { arr = { x: e.clientX, y: e.clientY, cx: arbolCam.x, cy: arbolCam.y }; mov = false; };
  cv.onmousemove = (e) => { if (!arr) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (Math.hypot(dx, dy) > 3) mov = true; arbolCam.x = lim(arr.cx - dx / arbolZoom, -RADIO_CIELO, RADIO_CIELO); arbolCam.y = lim(arr.cy - dy / arbolZoom, -RADIO_CIELO, RADIO_CIELO); pinta(); };
  cv.onwheel = (e) => { e.preventDefault(); arbolZoom = lim(arbolZoom * (e.deltaY > 0 ? 0.88 : 1.14), ZOOM_TODO, 1.6); pinta(); };
  cv.onmouseleave = () => (arr = null);
  cv.onmouseup = (e) => { const fue = mov; arr = null; if (fue) return; const b = cv.getBoundingClientRect(), x = ((e.clientX - b.left) * W) / b.width, y = ((e.clientY - b.top) * H) / b.height; let n = null, cerca = 24; for (const q of NODOS) { const [qx, qy] = aPant(q), d = Math.hypot(qx - x, qy + 5 - y); if (d < cerca) { cerca = d; n = q; } } /* la más cercana al dedo (antes había que acertar en 11 puntos) */ if (arbolZoom < 0.8) { const ri = CIELO.findIndex((R) => { const [tx, ty] = aPant({ x: (Math.cos(R.ang) * 112) / arbolZoom, y: (Math.sin(R.ang) * 150) / arbolZoom }); return Math.abs(tx - x) < 45 && Math.abs(ty - y) < 20; }); if (ri >= 0) return irAConstelacion(ri); } if (n) { if (n.id === nodoArbol && Date.now() - toqueArbol < 450 && abiertoNodo(n) && nivelNodo(n) < n.max) { comprarNodo(n); toqueArbol = 0; } else toqueArbol = Date.now(); /* doble toque: sube la estrella (sin oro, comprarNodo avisa); el tercer toque no cuenta como otro doble */ nodoArbol = n.id; pintarPanel(); { const f = document.querySelector('.info-estrella.integrada'), c2 = document.querySelector('canvas.cielo'); if (f && c2) { const a = f.getBoundingClientRect(), b2 = c2.getBoundingClientRect(), tapa = aPant(n)[1] + 44 - ((a.top - b2.top) * W) / b2.width; if (tapa > 0) arbolCam.y += tapa / arbolZoom; } } /* si la ficha de abajo la tapa, el cielo sube */ } };
  const n = NODOS.find((q) => q.id === nodoArbol), m = MEJORAS.find((x) => x.id === n.ef), lv = nivelNodo(n), tope = lv >= n.max, ab = abiertoNodo(n), coste = costeNodo(n);
  const info = h('div', { class: 'info-estrella' }, h('b', null, n.rama < 0 ? 'Origen' : `${m.nombre}`), h('div', { class: 'tenue' }, n.rama < 0 ? 'El inicio del árbol: +8 % de oro' : `${m.desc} por nivel · rama ${RAMAS[n.rama].nombre}`), h('div', null, `Nivel ${lv} / ${n.max}`),
    !ab ? h('div', { class: 'tenue' }, 'Mejora antes la runa anterior') : h('button', { class: 'activo', disabled: tope || E.oro < coste, onclick: () => { comprarNodo(n); pintarPanel(); } }, tope ? 'Completa' : `Mejorar · ${fmt(coste)} oro`));
  return [h('div', { class: 'cab-const' }, h('b', null, 'Árbol de runas'), h('small', { class: 'tenue' }, window.MOVIL ? 'Arrastra para moverte · pellizca para acercar o alejar' : 'Arrastra para moverte · rueda para acercar o alejar')), cv, info];
};

const _pDexLista = pDex;
pDex = function () {
  if (!dexSel) return _pDexLista();
  const lista = ordenDex(), L = LINEAS[dexSel], vistas = L.formas.map((_, i) => E.dex[L.id + ':' + i]);
  const i = Math.max(0, vistas.lastIndexOf(2) >= 0 ? vistas.lastIndexOf(2) : vistas.lastIndexOf(1)), f = L.formas[i], cv = retrato(f); cv.className = 'dex-grande';
  const hist = L.historia || f.diseno || L.formas.find((x) => x.diseno)?.diseno || `Criatura de tipo ${ELEMENTOS[L.elem].nombre.toLowerCase()} que vive en ${L.bioma || 'las tierras de los Kizuna'}.`;
  let num = 1; for (const x of lista) { if (x === L) break; num += x.formas.length; }
  return [h('button', { onclick: () => { dexSel = null; pintarPanel(); } }, '◀ Volver'),
    h('div', { class: 'dex-hoja' }, h('div', { class: 'dex-arriba' }, cv, h('div', null, h('small', { class: 'tenue' }, '#' + String(num + i).padStart(3, '0')), h('h2', null, f.nombre), h('span', { class: 'tipo', style: `background:${ELEMENTOS[L.elem].color}` }, ELEMENTOS[L.elem].nombre), L.bioma ? h('div', { class: 'mini tenue' }, 'Hábitat: ' + L.bioma) : null)),
      h('h3', null, 'Historia'), h('p', null, hist), L.rasgo ? h('p', { class: 'tenue mini' }, 'Rasgo: ' + L.rasgo) : null,
      h('h3', null, 'Evoluciones'), h('div', { class: 'evos' }, L.formas.map((x, k) => !vistas[k] ? null : [k ? h('span', { class: 'flecha' }, `→ nv. ${x.nivel || EVO[k - 1]} (antes con amistad) · ♥ ${afinEvo(k)} · piedra`) : null, h('div', { class: 'evo-f' }, retrato(x), h('small', null, x.nombre))])), L.formas.length === 1 ? h('p', { class: 'tenue mini' }, 'Esta especie no evoluciona: es única tal como es.') : L.formas.some((x, k) => !vistas[k]) ? h('p', { class: 'tenue mini' }, 'Hay evoluciones que aún no has visto.') : null, h('p', { class: 'tenue mini' }, 'Para evolucionar hace falta nivel, amistad (♥) y una piedra de su tipo. La amistad solo sube en el jardín: jugando, dándoles de comer o criando.'))];
};
const _pCuboBase = pCubo;
let receta = 'incubadora', runaMat = 'golpe';
pCubo = function () {
  const r = _pCuboBase(); r[0].append(h('button', { class: cuboModo === 'mat' ? 'activo' : '', onclick: () => { cuboModo = 'mat'; pintarPanel(); } }, 'Materiales'));
  if (cuboModo !== 'mat') return r;
  const M = E.materiales, tiene = (k, n) => (M[k] || 0) >= n;
  const RECETAS = [
    { id: 'incubadora', txt: '25 de polvo estelar → 1 incubadora', lleno: (E.incubadoras || 0) >= capIncub(), ok: tiene('polvo', 25), hacer: () => { M.polvo -= 25; E.incubadoras = (E.incubadoras || 0) + 1; aviso('Incubadora creada', '#ffd36b'); } },
    { id: 'piedra', txt: `5 escamas antiguas → piedra de evolución de ${ELEMENTOS[cuboEl].nombre}`, lleno: (E.piedras[cuboEl] || 0) >= capPiedras(), ok: tiene('escama', 5), hacer: () => { M.escama -= 5; E.piedras[cuboEl] = (E.piedras[cuboEl] || 0) + 1; aviso('Piedra de evolución creada', '#ffd36b'); } },
    { id: 'runa', txt: `3 núcleos de poder → runa elegida: ${HABS[cuboEl].find((x) => x.k === runaMat).nombre}`, lleno: Object.values(E.runas).reduce((a, b) => a + b, 0) >= capRunas(), ok: tiene('nucleo', 3), hacer: () => { M.nucleo -= 3; const k = cuboEl + ':' + runaMat; E.runas[k] = (E.runas[k] || 0) + 1; aviso('Runa creada', '#ffd36b'); } },
  ];
  return [r[0],
    h('div', { class: 'mats' }, Object.keys(MATERIALES).map((k) => h('div', { class: 'mat' }, h('img', { src: `iconos/materiales/${k}.png`, alt: '', width: 24, height: 24 }), h('b', null, M[k] || 0), h('small', null, MATERIALES[k].nombre)))),
    h('div', { class: 'actos tipos' }, Object.keys(ELEMENTOS).map((el) => h('button', { class: el === cuboEl ? 'activo' : '', style: `color:${ELEMENTOS[el].color}`, onclick: () => { cuboEl = el; pintarPanel(); } }, ELEMENTOS[el].nombre.slice(0, 3)))),
    h('div', { class: 'fila' }, h('small', { class: 'tenue' }, 'Runa a crear:'), HABS[cuboEl].map((x) => h('button', { class: x.k === runaMat ? 'activo' : '', style: 'font-size:10px;padding:1px 4px', onclick: () => { runaMat = x.k; pintarPanel(); } }, x.nombre))),
    ...RECETAS.map((q) => h('div', { class: 'linea' }, h('div', null, q.txt), h('button', { class: q.ok && !q.lleno ? 'activo' : '', disabled: !q.ok || q.lleno, title: q.lleno ? 'No cabe: amplía el almacén en las constelaciones' : '', onclick: () => { if (!q.ok || q.lleno) return; q.hacer(); cuboXp(3); pintarPanel(); } }, q.lleno ? 'Sin sitio' : 'Crear') /* sin sitio no se crea: antes se gastaba el material y lo creado se vendía solo al segundo */)),
    h('div', { class: 'nota' }, 'Los materiales caen de los enemigos: polvo de los normales, escamas y núcleos de los jefes.')];
};
const _pCria = pCria;
pCria = function () {
  const r = _pCria(), P = E.cr[criaP], M2 = E.cr[criaM];
  if (P && M2) r.splice(1, 0, h('div', { class: 'prevision' }, h('b', null, 'Cría posible: '), ['vida', 'atq', 'def', 'vel'].map((k) => { const lo = Math.min(P.genes[k], M2.genes[k]), hi = Math.max(P.genes[k], M2.genes[k]) + 2; /* +2 con una mutación (no hay tope) */ return h('span', null, `${({ vida: 'Vida', atq: 'Daño', def: 'Resist.', vel: 'Veloc.' })[k]} ${lo}–${hi}`); })));
  return r;
};

// Escala de la franja según la altura de la barra de tareas (la escena original mide 96 px).
{ const b = Number(new URLSearchParams(location.search).get('barra')); if (b) { const fr = $('franja'); fr.style.zoom = Math.min(1, b / 96); } }

// Oro y fase encima de la franja (fuera de la escena reducida) para que se lean bien.
{ const b = Number(new URLSearchParams(location.search).get('barra')); if (b && b < 96) { const inf = h('div', { id: 'infoArriba' }); inf.append($('hZona'), $('oroFranja')); $('log').append(inf); } }

// Barra superior: mover a la izquierda, luego oro y fase; Menú y cerrar a la derecha.
{ const mv = $('bMover'); $('log').append(mv); mv.classList.add('mover-izq'); }

// Repinta los huevos de la elección cuando ya han cargado sus imágenes.
// Cada uno se pinta una sola vez, en cuanto llega su imagen (en el móvil tarda): borrar y repintar sin parar los hacía parpadear en Firefox.
setInterval(() => { const el = document.getElementById('elegir'); if (!el || el.style.display === 'none') return; el.querySelectorAll('canvas').forEach((c, i) => { const elem = LINEAS[INICIALES[i]].elem; if (c._hecho || !imagenArte(`iconos/huevos/${elem}.webp`)) return; c._hecho = true; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); pintarHuevo(x, elem, c.width / 2, c.height, 0, { k: c.width / 26 }); }); }, 400);
// En el móvil el juego espera al primer toque (pantalla «Toca para empezar»): así la intro y la música arrancan juntas.
function esperarToque(f) { if (!window.ESPERA_TOQUE) return f(); (window._colaToque = window._colaToque || []).push(f); }
// ---------- Intro antes de elegir el primer huevo (en dos tiempos: historia y luego huevos) ----------
if (!E.equipo.length) {
  const el = $('elegir'), intro = h('div', { id: 'intro' }); el.style.display = 'none'; $('franja').append(intro);
  const frases = ['En un mundo lleno de criaturas…', 'los Kizuna nacen de huevos mágicos', 'y crecen unidos a quien los cuida.', 'Tu aventura empieza hoy.', 'Elige tu primer huevo:'];
  let i = /[?&]sinintro/.test(location.search) ? frases.length : 0, fin = false; /* ?sinintro: para las pruebas, va directo a elegir huevo */
  const terminar = () => { if (fin) return; fin = true; intro.remove(); if (S.fase === 'elegir') el.style.display = 'flex'; if (typeof musica !== 'undefined' && musica) musica.melodia(); };
  const paso = () => { if (fin) return; if (i >= frases.length) return terminar(); intro.textContent = frases[i]; intro.classList.remove('ver'); void intro.offsetWidth; intro.classList.add('ver'); i++; setTimeout(paso, 3800); }; /* algo más rápida que antes (4,8 s por frase) */
  esperarToque(() => { setTimeout(paso, 900); precargaIniciales(); setTimeout(() => { if (fin) return; const saltar = h('small', { class: 'saltar-intro' }, 'Toca para saltar'); document.body.append(saltar); const vig = setInterval(() => { if (fin || !document.getElementById('intro')) { saltar.remove(); clearInterval(vig); } }, 300); /* si la intro acaba sola, el rótulo se va con ella */ const fuera = () => { saltar.remove(); terminar(); }; document.addEventListener('pointerdown', function q(e) { if (fin) { document.removeEventListener('pointerdown', q, true); saltar.remove(); return; } document.removeEventListener('pointerdown', q, true); e.stopPropagation(); fuera(); }, true); }, 2500); }); /* a los 2,5 s se puede saltar con un toque; mientras pasa se piden los huevos y su eclosión */
}

// ---------- Música de la intro: melodía original generada en el momento (tranquila y con emoción) ----------
let musica = null;
function musicaIntro() {
  if (musica) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const ac = new AC(), sal = ac.createGain(); sal.gain.value = 0; sal.connect(ac.destination); sal.gain.linearRampToValueAtTime(0.48, ac.currentTime + 3);
  const eco = ac.createDelay(); eco.delayTime.value = 0.32; const ecoG = ac.createGain(); ecoG.gain.value = 0.28; eco.connect(ecoG); ecoG.connect(eco); ecoG.connect(sal);
  const nota = (f, t, d, tipo, vol, seco) => { const o = ac.createOscillator(), gn = ac.createGain(); o.type = tipo; o.frequency.value = f; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vol, t + 0.04); gn.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(gn); gn.connect(sal); if (!seco) gn.connect(eco); o.start(t); o.stop(t + d + 0.05); };
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // Progresión I - vi - IV - V (re mayor) con arpegio, colchón y una melodía sencilla que va creciendo.
  const acordes = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]];
  // Melodía de 8 compases (en corcheas, 8 por compás) sobre Re - Si m - Sol - La: notas del acorde en las partes fuertes.
  // La misma melodía, ajustada a 8 compases justos (antes duraba 11 y se solapaba con la siguiente vuelta).
  const melodia = [[74, 2], [76, 1], [78, 1], [81, 3], [78, 1], [76, 2], [74, 2], [73, 2], [74, 1], [76, 1], [78, 4], [74, 2], [78, 2], [83, 2], [81, 2], [76, 4]];
  const compas = 2.4; let t0 = ac.currentTime + 0.2, vuelta = 0, conMel = false, proxMel = Infinity; const base0 = t0;
  const tocarMelodia = (desde) => { let tm = desde; for (const [n, dur] of melodia) { const d = dur * (compas / 8) * 2; nota(hz(n), tm, d * 0.92, 'triangle', 0.03, true); nota(hz(n), tm, d * 0.92, 'sine', 0.05, true); tm += d; } };
  const programar = () => {
    for (let c = 0; c < 8; c++) { const ch = acordes[c % 4], t = t0 + c * compas;
      ch.forEach((n) => nota(hz(n - 12), t, compas * 0.98, 'sine', 0.05));
      for (let k = 0; k < 8; k++) nota(hz(ch[k % 3] + (k >= 3 ? 12 : 0)), t + k * (compas / 8), 0.5, 'triangle', 0.045);
      nota(hz(ch[0] - 24), t, compas * 0.9, 'sine', 0.07); }
    if (vuelta >= 1) tocarMelodia(t0);
    t0 += 8 * compas; vuelta++;
  };
  programar(); const id = setInterval(() => { if (ac.currentTime > t0 - 4) programar(); }, 1000);
  musica = { enCompas: () => {}, melodia: () => {}, parar: () => { if (musica.parado) return; musica.parado = true; sal.gain.linearRampToValueAtTime(0, ac.currentTime + 2.5); setTimeout(() => { clearInterval(id); ac.close(); }, 2800); } };
}

// La música arranca 1,2 s antes que la intro. 5 frases x 2 compases: los huevos salen en 25,2 s; la melodía entra a tempo en el compás 10 (24,2 s), justo un segundo antes.
if (!E.equipo.length) esperarToque(() => { musicaIntro(); if (musica) musica.enCompas(10); });

// Nombre del juego: Kizuna.
PEST.equipo = 'Kizuna'; PEST.dex = 'Kizunadex';

// La barra de encima mide lo mismo que la franja y va alineada con ella, también con el menú abierto.
{ const b = Number(new URLSearchParams(location.search).get('barra')); const z = b ? Math.min(1, b / 96) : 1; $('log').style.setProperty('width', Math.round(AN * z) + 'px', 'important'); $('log').style.marginLeft = 'auto'; }

// Barra de encima en fila: mover · fase y oro · aviso (ocupa el hueco) · Menú y cerrar.
{ const log = $('log'), txt = h('div', { id: 'logTxt' }); const inf = $('infoArriba'); log.append($('bMover')); if (inf) log.append(inf); log.append(txt, $('botones')); log.classList.add('barra-fila'); }

// Doble clic en la escena: alterna entre franja grande y franja del alto de la barra de tareas.
function aplicarTamano() {
  const b = Number(new URLSearchParams(location.search).get('barra')) || 96, z = E.grande ? 1 : Math.min(1, b / 96);
  $('franja').style.zoom = z; $('log').style.setProperty('width', Math.round(AN * z) + 'px', 'important'); ipcRenderer.send('tamano', !!E.grande);
}
$('franja').addEventListener('dblclick', (e) => { if (window.MOVIL || e.target.closest('button')) return; E.grande = !E.grande; aplicarTamano(); }); // en el móvil, dos toques seguidos (mimar, el tutorial) no cambian el tamaño de los Kizuna
if (E.grande == null) E.grande = true; // la grande es la normal: Kizuna nítidos
if (E.grande) aplicarTamano();

// Qué desbloquea cada cosa (se muestra en lo bloqueado).
const REQ_TXT = { dex: 'en la fase 1-2', mejoras: 'en la fase 1-3', misiones: 'en la fase 1-3', hab: 'en la fase 1-4 o con tu primera runa', mapa: 'en la fase 1-6', cubo: 'en la fase 1-11', aldea: 'en la fase 2-1' };

// ---------- Desbloqueos por fase alcanzada ----------
const NIV_DESB = { mejoras: 2, hab: 4, mapa: 5, dex: 6, jardin: 7, arcon: 8, misiones: 9, cubo: 11, cria: 12, casa: 16, aldea: 21, maz: 999 }; /* Criadero: justo después del primer huevo (lo da el jefe de la 1-10) y sin coincidir con el Cubo. Casa: a mitad del hueco que quedaba hasta la Aldea */ /* medido jugando: con esto sale una cosa nueva más o menos cada minuto (con fases seguidas se amontonaban tres tutoriales en 20 s) */ /* fase que hay que alcanzar para abrir cada cosa (antes era la suma de niveles: un Kizuna capturado a nivel 5 abría tres menús de golpe y al principio salían tres en un minuto). Uno nuevo cada fase o dos al principio, como en TBH: primero lo que da poder (estrellas, habilidades), luego colección y cuidados, y lo de gestión al final */
const faseHist = () => (E.faseHist = Math.max(E.faseHist || 0, (E.profMax || 0) + 1, (E.difMax || 0) >= 1 ? 999 : 0)); /* la fase más alta alcanzada (en otra dificultad, todo abierto) */
const nivDesb = (k) => k === 'maz' ? (E.difMax || 0) >= 1 : faseHist() >= (NIV_DESB[k] || 999) || !!(E.desb && E.desb[k]) || !!(E.tutos && E.tutos[k]); /* lo ya abierto en partidas de antes sigue abierto */
const nivelHist = () => (E.nivHist = Math.max(E.nivHist || 0, nivelMax())); // lo más alto que ha llegado a sumar el equipo: cambiar un Kizuna por una cría no vuelve a cerrar los menús
function nivelMax() { return E.equipo.reduce((n, id) => n + (E.cr[id] ? E.cr[id].nivel : 0), 0); } // solo el equipo (máximo 3)
desbloqueada = function (k) { if (k === 'equipo') return true; if (k === 'cria') return false; return nivDesb(k); };
for (const k in NIV_DESB) REQ_TXT[k] = `al llegar a la fase ${Math.floor((NIV_DESB[k] - 1) / 20) + 1}-${(NIV_DESB[k] - 1) % 20 + 1}`;
REQ_TXT.hab += ' o con tu primera runa';

// Más ramificaciones: de cada estrella de la rama principal salen pequeñas ramas laterales de 2 estrellas.
(() => {
  const base = NODOS.filter((n) => n.rama >= 0 && !/-f/.test(n.id));
  for (const n of base) {
    const R = RAMAS[n.rama], i = +n.id.split('-')[1]; if (i % 2) continue;
    const lado = (i / 2) % 2 ? 1 : -1, a1 = R.ang + lado * 1.15, a2 = R.ang + lado * 0.55;
    const efs = R.efs, e1 = efs[(i + 3) % efs.length], e2 = efs[(i + 5) % efs.length];
    const f1 = { id: n.id + '-f1', ef: e1, x: n.x + Math.cos(a1) * 40, y: n.y + Math.sin(a1) * 40, padre: n.id, max: 3, base: Math.round(n.base * 1.4), rama: n.rama };
    const f2 = { id: n.id + '-f2', ef: e2, x: f1.x + Math.cos(a2) * 36, y: f1.y + Math.sin(a2) * 36, padre: f1.id, max: 1, base: Math.round(n.base * 2.2), rama: n.rama };
    NODOS.push(f1, f2);
  }
})();

// Animación del cielo de mejoras (las estrellas laten).
setInterval(() => { if (!panelAbierto || pest !== 'mejoras') return; const c = document.querySelector('canvas.cielo'); if (c && c._pinta) c._pinta(); }, 80);

// Descripción emergente propia (sustituye al title nativo): primera línea como título.
(() => {
  const tip = document.createElement('div'); tip.id = 'tip'; document.body.append(tip); let act = null;
  const mover = (e) => { const w = tip.offsetWidth, hh = tip.offsetHeight; let x = e.clientX + 14, y = e.clientY + 16; if (x + w > innerWidth - 4) x = e.clientX - w - 10; if (y + hh > innerHeight - 4) y = e.clientY - hh - 10; tip.style.left = Math.max(4, x) + 'px'; tip.style.top = Math.max(4, y) + 'px'; };
  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest && e.target.closest('[title],[data-tip]'); if (!el) { tip.classList.remove('ver'); act = null; return; }
    if (el.hasAttribute('title')) { el.dataset.tip = el.getAttribute('title'); el.removeAttribute('title'); }
    const t = el.dataset.tip; if (!t) return; act = el;
    const [cab, ...resto] = t.split('\n'); tip.replaceChildren(); const b = document.createElement('b'); b.textContent = cab; tip.append(b); if (resto.length) tip.append(resto.join('\n')); else b.style.cssText = 'border:0;margin:0;padding:0';
    tip.classList.add('ver'); mover(e);
  });
  document.addEventListener('mousemove', (e) => { if (act) { if (!document.contains(act)) { tip.classList.remove('ver'); act = null; } else mover(e); } });
  document.addEventListener('mouseout', (e) => { if (act && !act.contains(e.relatedTarget)) { tip.classList.remove('ver'); act = null; } });
  document.addEventListener('mousedown', () => { tip.classList.remove('ver'); });
})();

// ---------- Niveles de objeto (1 a 10): mejorar en el Cubo, cada vez más caro y con menos probabilidad ----------
const PROB_NIVEL = [1, 0.9, 0.75, 0.6, 0.45, 0.32, 0.2, 0.11, 0.05]; // para pasar de nv. 1→2 … 9→10
const nivelObj = (it) => it.nv || 1;
const costeMejoraObj = (it) => { const n = nivelObj(it); return { oro: Math.round((60 + it.poder * 8) * Math.pow(n, 2.6) * Math.max(0.4, 1 - 0.06 * mej('forja'))), polvo: n >= 5 ? n - 3 : 0 }; };
// Estadísticas de un objeto con esa mejora: +9 % por nivel. Los valores pequeños llevan decimales (antes un +2 seguía en +2: pagabas y no cambiaba nada).
const conMejora = (s0, nv) => { const k = 1 + 0.09 * (nv - 1), s = {}; for (const q in s0) if (typeof s0[q] === 'number') { const d = s0[q] < 1 ? 100 : s0[q] < 12 ? 10 : 1; s[q] = Math.round(s0[q] * k * d) / d; } return s; };
const existeObj = (it) => E.inv.includes(it) || E.arcon.includes(it) || Object.values(E.cr).some((c) => Object.values(c.eq || {}).includes(it));
function mejorarObjeto(it) { // devuelve 'ok', 'fallo' o nada (no se ha intentado)
  const n = nivelObj(it); if (n >= 10) return; const c = costeMejoraObj(it), M = E.materiales;
  if (!existeObj(it)) return aviso('Ese objeto ya no lo tienes', '#ffb070'); /* vendido al llenarse la mochila o gastado en otro sitio: antes se cobraba igual */
  if (E.oro < c.oro || (M.polvo || 0) < c.polvo) return aviso('No tienes suficiente para mejorarlo');
  E.oro -= c.oro; M.polvo = (M.polvo || 0) - c.polvo; sucio = true;
  if (Math.random() >= PROB_NIVEL[n - 1]) { aviso(`La mejora ha fallado: ${it.nombre} sigue ${n > 1 ? 'en +' + (n - 1) : 'igual'}`, '#ff8a7a'); return 'fallo'; }
  if (!it.s0) { it.s0 = Object.assign({}, it.s); it.poder0 = it.poder; }
  it.nv = n + 1; const k = 1 + 0.09 * (it.nv - 1);
  Object.assign(it.s, conMejora(it.s0, it.nv));
  it.poder = Math.round(it.poder0 * k); verStats++;
  aviso(`¡${it.nombre} mejora a +${it.nv - 1}!`, '#8fffb0'); cuboXp(2); return 'ok';
}
let mejSel = null;
{
  const base = pCubo;
  pCubo = function () {
    const r = base(); r[0].append(h('button', { class: cuboModo === 'nivel' ? 'activo' : '', onclick: () => { cuboModo = 'nivel'; pintarPanel(); } }, 'Mejorar'), h('button', { class: cuboModo === 'romper' ? 'activo' : '', onclick: () => { cuboModo = 'romper'; romperSel = []; pintarPanel(); } }, 'Romper'));
    if (cuboModo === 'romper') {
      const todos = [...E.inv, ...E.arcon]; romperSel = romperSel.filter((x) => todos.includes(x)); const total = romperSel.reduce((a, x) => a + valorRomper(x), 0);
      return [r[0], h('div', { class: 'cubo' }, h('div', { class: 'rejilla3' }, Array.from({ length: 9 }, (_, i) => { const it = romperSel[i]; return it ? h('div', { class: 'obj', style: fondoR(it), title: 'Sacar del cubo', onclick: () => { romperSel.splice(i, 1); pintarPanel(); } }, iconoObjeto(it)) : h('div', { class: 'obj vacio' }); }))),
        h('div', { class: 'nota' }, 'Mete en el cubo hasta 9 objetos que no te sirvan y rómpelos: dan más oro que venderlos y a veces polvo estelar.'),
        h('div', { class: 'subtabs' }, h('button', { onclick: () => { romperSel = todos.filter((x) => x.r === 0 && !mejoraEquipo(x)).slice(0, 9); if (!romperSel.length) aviso(todos.some((x) => x.r === 0) ? 'Los comunes que te quedan mejoran a tu equipo: póntelos o mételos a mano' : 'No te quedan objetos comunes', '#ffb070'); pintarPanel(); } }, 'Meter comunes'), h('button', { onclick: () => { romperSel = []; pintarPanel(); } }, 'Vaciar'),
          h('button', { class: romperSel.length ? 'activo' : '', disabled: !romperSel.length, onclick: () => { const { n, oro, polvo } = romperVarios(romperSel); romperSel = []; aviso(`${n} ${n === 1 ? 'objeto roto' : 'objetos rotos'}: +${fmt(oro)} oro${polvo ? ` y ${polvo} de polvo estelar` : ''}`, '#ffd36b'); pintarPanel(); } }, romperSel.length ? `Romper ${romperSel.length} · +${fmt(total)} oro` : 'Romper')),
        h('div', { class: 'rejilla inv10' }, todos.filter((it) => !romperSel.includes(it)).map((it) => h('div', { class: 'obj', style: fondoR(it), title: `${it.nombre}\nRomper: +${fmt(valorRomper(it))} oro`, onclick: () => { if (romperSel.length < 9) { romperSel.push(it); pintarPanel(); } else aviso('El cubo está lleno: rompe o saca alguno'); } }, iconoObjeto(it))))];
    }
    if (cuboModo !== 'nivel') return r;
    const todos = [...Object.values(E.cr).flatMap((c) => Object.values(c.eq || {}).filter(Boolean)), ...E.inv, ...(E.arcon || [])];
    const it = todos.find((x) => x.id === mejSel), M = E.materiales;
    let ficha = h('div', { class: 'tenue', style: 'padding:10px;text-align:center' }, 'Elige un objeto para subirle el nivel (máximo 10).');
    if (it) {
      const n = nivelObj(it), c = costeMejoraObj(it), sig = conMejora(it.s0 || it.s, n + 1);
      ficha = h('div', { class: 'ficha-mejora' },
        h('div', { class: 'fila' }, iconoObjeto(it), h('div', null, h('b', { style: `color:${RAREZAS[it.r].color}` }, `${it.nombre}  nv. ${n}`), h('div', { class: 'mini tenue' }, RAREZAS[it.r].nombre))),
        h('div', { class: 'niveles' }, Array.from({ length: 10 }, (_, i) => h('i', { class: i < n ? 'on' : '' }))),
        h('p', null, textoStats(it.s)),
        n < 10 ? [h('p', { class: 'mini' }, `Nv. ${n + 1}: ${textoStats(sig)}`),
          h('p', { class: 'mini tenue' }, `Probabilidad de éxito: ${Math.round(PROB_NIVEL[n - 1] * 100)} % · si falla se pierde el coste`),
          h('button', { disabled: E.oro < c.oro || (M.polvo || 0) < c.polvo, onclick: () => { mejorarObjeto(it); pintarPanel(); } }, `Mejorar · ${fmt(c.oro)} oro${c.polvo ? ` + ${c.polvo} polvo estelar` : ''}`)]
          : h('p', { style: 'color:#ffd36b' }, 'Nivel máximo'));
    }
    return [r[0], ficha, h('div', { class: 'rejilla inv10' }, todos.map((x) => h('div', { class: 'obj' + (x.id === mejSel ? ' sel' : ''), style: fondoR(x), title: `${x.nombre} · nv. ${nivelObj(x)}\n${textoStats(x.s)}`, onclick: () => { mejSel = x.id; pintarPanel(); } }, iconoObjeto(x), nivelObj(x) > 1 ? h('span', { class: 'nv-obj' }, '+' + (nivelObj(x) - 1)) : null)))];
  };
}

// Sin menú durante la intro, la elección del huevo y el nacimiento.
setInterval(() => { const ini = S.fase === 'elegir' || S.fase === 'nacer' || !!document.getElementById('intro'); document.body.classList.toggle('inicio', ini); if (ini && panelAbierto) abrirPanel(false); }, 200);
