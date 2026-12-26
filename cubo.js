// El Cubo en el móvil. Cinco opciones (Objetos, Runas, Materiales, Mejorar y Romper) y cada una enseña, en dibujos, lo que metes, lo que sale y lo que cuesta.
// Las cuentas (síntesis, romper, mejorar, nivel del cubo) están en ui.js y las comparte la versión de escritorio; aquí van la pantalla, el uso de lo guardado en el arcón y la animación al fabricar.
(function () {
  const antes = pCubo;

  // ---------- iconos propios (mismo estilo que iconos.js) ----------
  const deg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const svg = (defs, cuerpo) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="144" height="144"><defs>${defs}</defs><g stroke="#1a1024" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${cuerpo}</g></svg>`);
  const ICO = {
    objetos: svg(deg('a', '#9fd0ff', '#3f74d8') + deg('b', '#ffffff', '#b9c6de'), '<path d="M41.500 5.500 39 14.500 20 33.500l-5.500-5.500L33.500 9z" fill="url(#b)"/><path d="m12.500 25.500 10 10" stroke-width="6.500"/><path d="m12.500 25.500 10 10" stroke="#ffcf4a" stroke-width="3"/><path d="m14.500 33.500-7.500 7.500" stroke-width="7"/><path d="m14.500 33.500-7.500 7.500" stroke="#a5622f" stroke-width="3.500"/><path d="M30 20.500c4 2.700 8.300 3.500 13 3.500v7c0 6.500-5 11-13 14-8-3-13-7.500-13-14v-7c4.700 0 9-.8 13-3.500z" fill="url(#a)"/><path d="M30 25v15.500c-5-2.200-8.300-5-8.300-9.200v-3.700c3.100-.2 5.800-1 8.300-2.600z" fill="#fff" opacity=".45" stroke="none"/>'),
    materiales: svg(deg('a', '#ffd9a0', '#ff8a2a') + deg('b', '#c9b8ff', '#6d4fd0') + deg('c', '#a8f0ff', '#2f9fd8'), '<path d="M24 3.500 32.500 14v20L24 42.500 15.500 34V14z" fill="url(#b)"/><path d="M24 3.500v39M15.500 14 24 18l8.500-4" fill="none" stroke-width="1.600" opacity=".55"/><path d="M12 20.500 18 27v12l-6 6-6.500-6V27z" fill="url(#c)"/><path d="M36 20.500 42.500 27v12L36 45l-6-6V27z" fill="url(#a)"/><path d="M12 24.500v16M36 24.500v16" stroke="#fff" stroke-width="1.800" opacity=".65"/><path d="M20 15v14" stroke="#fff" stroke-width="2" opacity=".6"/>'),
    mejorar: svg(deg('a', '#d6ff9a', '#3fae3a') + deg('b', '#fff3b0', '#ffb52b'), '<path d="M24 4 41 21.500h-9V33H16V21.500H7z" fill="url(#a)"/><path d="M24 8.500 34 18.800" stroke="#fff" stroke-width="2.200" opacity=".7" fill="none"/><path d="M16 38h16v6H16z" fill="url(#b)"/>'),
    romper: svg(deg('a', '#eef3ff', '#8fa0c0'), '<path d="M27.500 21 9 41.500" stroke-width="9"/><path d="M27.500 21 9 41.500" stroke="#b9773f" stroke-width="4.800"/><path d="M21.500 9.500 31 3.500l13 13-6 9.500-4.500-1-10-10z" fill="url(#a)"/><path d="m25.500 10 6-3.500" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M34 33.500l4.500 3.500M31 38.500l1.500 5.500M38.500 30.500l6 .5" stroke="#ffcf4a" stroke-width="3"/>'),
    incubadora: svg(deg('a', '#e9fbff', '#7fc4e8') + deg('b', '#ffe08a', '#c9822a') + deg('c', '#fff8e4', '#f0c98a'), '<path d="M7.500 33V21.500a16.500 16.500 0 0 1 33 0V33z" fill="url(#a)" fill-opacity=".55"/><path d="M24 12.500c5.200 0 9 7.200 9 12.700a9 8.800 0 0 1-18 0c0-5.500 3.800-12.700 9-12.700z" fill="url(#c)"/><circle cx="21" cy="21.500" r="1.900" fill="#e8925a" stroke="none"/><circle cx="27" cy="26" r="2.300" fill="#e8925a" stroke="none"/><path d="M12.500 22a11.500 11.500 0 0 1 5-9.300" stroke="#fff" stroke-width="2.800" fill="none"/><path d="M4.500 33h39l-3.500 10.500H8z" fill="url(#b)"/><circle cx="24" cy="38.300" r="2.700" fill="#7fe0ff"/><path d="M12 36.500h5M31 36.500h5" stroke="#fff" stroke-width="1.800" opacity=".7"/>'),
    arcon: svg(deg('a', '#f0b060', '#a5602a') + deg('b', '#c98240', '#7a4218'), '<path d="M5 21a12 12 0 0 1 12-12h14a12 12 0 0 1 12 12v3H5z" fill="url(#a)"/><path d="M5 24h38v17H5z" fill="url(#b)"/><path d="M5 24h38" stroke-width="3"/><rect x="19" y="19" width="10" height="11" rx="2.500" fill="#ffdc6a"/><path d="M24 23.500v2.500" stroke-width="2.800"/>'),
    flecha: svg(deg('a', '#fff0a8', '#f0a01e'), '<path d="M5 17.500h20V7L44 24 25 41V30.500H5z" fill="url(#a)"/><path d="M8.500 21h19.500v-6" fill="none" stroke="#fff" stroke-width="2.200" opacity=".8"/>'),
    equipo: svg(deg('a', '#fff0a8', '#ff9f1c'), '<path d="m24 4 6.200 12.600L44 18.600l-10 9.700 2.400 13.700L24 35.500 11.600 42 14 28.300 4 18.600l13.800-2z" fill="url(#a)"/><path d="m24 9.500 4 8.500" stroke="#fff" stroke-width="2.200" opacity=".75"/>'),
  };
  ICO_SVG.incubadora = ICO.incubadora; /* también en la mochila: la imagen de antes es de 64 px y se veía borrosa */

  // ---------- piezas de pantalla ----------
  const img = (src, cls) => h('img', { src, class: cls, alt: '', draggable: 'false' });
  const colR = (r) => COLOR_CASILLA[r] || RAREZAS[r].color, nivelDe = (it) => it.nivel || 1, mejora = (it) => nivelObj(it) - 1;
  /* o.no: ahora no se puede; se ve apagado, pero al tocarlo dice por qué */
  const boton = (id, txt, al, o = {}) => h('button', { class: 'kc-b' + (o.cls ? ' ' + o.cls : '') + (o.no ? ' no' : ''), 'data-cubo': id, 'aria-disabled': o.no ? 'true' : null, onclick: al }, o.ico ? img(o.ico) : null, h('span', null, txt));
  const naranja = '#ffb070', dorado = '#ffd36b';
  // Casillas de la lista: se guardan y se reutilizan en cada repintado (con la mochila y el arcón llenos son cientos y el menú se repinta varias veces por segundo).
  const hechas = new WeakMap();
  function casillaObj(it, o = {}) {
    const f = [it.r, nivelDe(it), mejora(it), o.arcon ? 1 : 0, o.sube ? 1 : 0, it.fijo ? 1 : 0].join(); let c = o.suelta ? null : hechas.get(it);
    if (!c || c._f !== f) { c = h('div', { role: 'button', style: `--c:${colR(it.r)}` }, iconoObjeto(it), h('b', { class: 'kc-nv' }, nivelDe(it)), mejora(it) ? h('b', { class: 'kc-mas' }, '+' + mejora(it)) : null, o.sube ? h('i', { class: 'kc-sube' }) : null, o.arcon ? img(ICO.arcon, 'kc-arc') : null, it.fijo ? img(ICO_SVG.candado, 'kc-cand') : null); c._f = f; if (!o.suelta) hechas.set(it, c); }
    c.className = 'kc-cz' + (o.cls ? ' ' + o.cls : ''); c.setAttribute('aria-label', `${it.nombre}, ${RAREZAS[it.r].nombre}, nivel ${nivelDe(it)}`); c.onclick = o.al || null; return c;
  }
  const casillaRuna = (k, o = {}) => { const [el, hk] = k.split(':'); return h('div', { role: 'button', class: 'kc-cz rn' + (o.cls ? ' ' + o.cls : ''), style: `--c:${ELEMENTOS[el].color}`, 'aria-label': nomRuna(k), onclick: o.al || null }, img(icoRuna(el, hk)), o.n != null ? h('b', { class: 'kc-nv' }, '×' + o.n) : null, o.usa ? img(ICO.equipo, 'kc-usa') : null, o.arcon ? img(ICO.arcon, 'kc-arc') : null); };
  const hueco = (sil) => h('div', { class: 'kc-cz vacio' }, sil || null);
  const habDe = (k) => { const [el, hk] = k.split(':'); return HABS[el].find((x) => x.k === hk); }, nomRuna = (k) => `${habDe(k).nombre}, runa de ${ELEMENTOS[k.split(':')[0]].nombre}`;
  let ver = {}; const DE = 60; // cuántas casillas se enseñan de cada lista: con el arcón lleno son cientos y pintar el menú tardaba demasiado
  const seccion = (tit, sub, l, pinta, cls) => { if (!l.length) return null; const n = ver[tit] || DE, mas = Math.min(DE, l.length - n); return h('div', { class: 'kc-sec' }, h('div', { class: 'kc-sec-t' }, h('b', null, tit), sub ? h('span', null, sub) : null), h('div', { class: 'kc-rej' + (cls ? ' ' + cls : '') }, l.slice(0, n).map(pinta)), mas > 0 ? boton('mas', `Ver ${mas} más`, () => { ver[tit] = n + DE; pintarPanel(); }) : null); };
  /* la máquina: a la izquierda lo que metes, a la derecha lo que sale */
  const maquina = (cls, metes, pie, sale, desc) => h('div', { class: 'kc-maq ' + cls }, h('div', { class: 'kc-in' }, h('div', { class: 'kc-rot' }, 'Metes'), h('div', { class: 'kc-hue' }, metes), h('div', { class: 'kc-pie' }, pie)), img(ICO.flecha, 'kc-fle'), h('div', { class: 'kc-sale' }, h('div', { class: 'kc-rot' }, 'Sale'), sale, h('div', { class: 'kc-desc' }, desc)));

  const fijo = (...x) => h('div', { class: 'kc-fijo' }, x); // la máquina y sus botones no se van al bajar por la lista

  // ---------- lo guardado en el arcón también cuenta: se gasta primero lo de la mochila ----------
  const conArcon = () => nivDesb('arcon'), hayR = (k) => (E.runas[k] || 0) + (E.arconR[k] || 0), hayM = (k) => (E.materiales[k] || 0) + (E.arconM[k] || 0);
  function gastaRuna(k) { if (E.runas[k] > 0) E.runas[k]--; else if (E.arconR[k] > 0) E.arconR[k]--; }
  function gastaMat(k, n) { const a = Math.min(n, E.materiales[k] || 0); E.materiales[k] = (E.materiales[k] || 0) - a; if (n > a) E.arconM[k] = (E.arconM[k] || 0) - (n - a); }
  const sitioR = () => Math.max(0, capRunas() - totRunas(E.runas)) + (conArcon() ? Math.max(0, capArconR() - totRunas(E.arconR)) : 0);
  function ponRuna(k) { if (totRunas(E.runas) >= capRunas() && conArcon() && totRunas(E.arconR) < capArconR()) E.arconR[k] = (E.arconR[k] || 0) + 1; else E.runas[k] = (E.runas[k] || 0) + 1; }
  const sitioP = (el) => Math.max(0, capPiedras() - (E.piedras[el] || 0)) + (conArcon() ? Math.max(0, capArconM('piedra:' + el) - (E.arconM['piedra:' + el] || 0)) : 0);
  function ponPiedra(el) { const q = 'piedra:' + el; if ((E.piedras[el] || 0) >= capPiedras() && conArcon() && (E.arconM[q] || 0) < capArconM(q)) E.arconM[q] = (E.arconM[q] || 0) + 1; else E.piedras[el] = (E.piedras[el] || 0) + 1; }
  const conCandado = () => aviso('Tiene candado: quítaselo en su ficha, en la mochila', naranja);
  const sacaObj = (it) => { for (const L of [E.inv, E.arcon]) { const i = L.indexOf(it); if (i >= 0) L.splice(i, 1); } };

  // ---------- estado de la pantalla ----------
  let ult = null; // lo último que ha salido: se queda a la vista, a la derecha, hasta que metes otra cosa
  let puestoTipo = false, espera = 0; // espera: el segundo toque sin querer, justo después de fabricar, ni paga otra mejora ni tapa el resultado con un «mete 3»; si ya has vuelto a rellenar, sí vale
  const yaVa = () => Date.now() < espera, hecho = () => { espera = Date.now() + 400; };
  const cuenta = window.cuboCuenta = { sint: 0, runa: 0, mat: 0, mejora: 0, romper: 0 };
  const abre = (k) => E.cubo.nv >= (NV_CUBO[k] || 1), NOM = { obj: 'Objetos', runa: 'Runas', mat: 'Materiales', nivel: 'Mejorar', romper: 'Romper' };
  const falta = (n) => { let t = -E.cubo.xp; for (let q = E.cubo.nv; q < n; q++) t += xpCubo(q); return Math.max(0, t); }; // puntos que faltan para llegar a ese nivel
  const gradoCubo = (n) => Math.min(RAREZAS.length - 1, 3 + Math.floor(n / 5)), nivelGrado = (r) => Math.max(1, 5 * (r - 3)); // nivel de cubo que hace falta para sacar ese grado
  const hito = (n) => { const k = Object.keys(NV_CUBO).find((q) => NV_CUBO[q] === n && n > 1); return k ? 'se abre ' + NOM[k] : n === 6 ? 'sintetizar todo de golpe' : n % 5 === 0 && n <= 30 ? 'objetos de grado ' + RAREZAS[gradoCubo(n)].nombre : ''; };

  function cambia(k) {
    if (!abre(k)) return aviso(`${NOM[k]} se abre con el cubo a nivel ${NV_CUBO[k]}. Te faltan ${fmt(falta(NV_CUBO[k]))} puntos: usa el cubo para subirlo`, dorado);
    if (cuboModo !== k) { romperSel = []; ult = null; ver = {}; quitaFx(); const c = document.getElementById('contenido'); if (c) c.scrollTop = 0; } cuboModo = k; pintarPanel();
  }
  function infoCubo() {
    const nv = E.cubo.nv, l = [`Cubo · nivel ${nv}`, 'Se llena cada vez que lo usas: sintetizar, crear, mejorar o romper.', `✓ Saca objetos de hasta grado ${RAREZAS[gradoMaxCubo()].nombre}`, `✓ ${Math.round(granExito() * 100)} % de que una síntesis dé dos objetos`, `✓ +${Math.round((bonoCubo() - 1) * 100)} % de oro al romper`];
    let v = 0; for (let n = nv + 1; n <= 30 && v < 4; n++) if (hito(n)) { l.push(`Nivel ${n}: ${hito(n)}`); v++; }
    verInfo(h('div', null, img(ICO_SVG.cubo, 'kc-info')), l.join('\n'));
  }
  function cabecera() {
    const C = E.cubo, tope = C.nv >= 30, tot = xpCubo(C.nv); let n = C.nv + 1; while (n <= 30 && !hito(n)) n++;
    return h('div', { class: 'kc-cab', role: 'button', 'data-cubo': 'cab', onclick: infoCubo }, h('div', { class: 'kc-cubo' }, img(ICO_SVG.cubo)),
      h('div', { class: 'kc-cab-t' }, h('div', { class: 'kc-cab-f' }, h('b', null, `Nivel ${C.nv}`), h('span', null, tope ? 'Nivel máximo' : `Faltan ${fmt(Math.max(1, tot - C.xp))} para el ${C.nv + 1}`)),
        h('div', { class: 'kc-barra' }, h('i', { style: `width:${tope ? 100 : lim(C.xp / tot, 0, 1) * 100}%` }), h('span', null, tope ? 'Completo' : `${fmt(C.xp)} / ${fmt(tot)}`)),
        tope ? null : h('div', { class: 'kc-hito' }, h('b', null, `Nivel ${n}:`), ' ' + hito(n))));
  }
  const pestanas = () => h('div', { class: 'kc-pest' }, [['obj', ICO.objetos], ['runa', icoRuna('rayo', 'golpe')], ['mat', ICO.materiales], ['nivel', ICO.mejorar], ['romper', ICO.romper]].map(([k, ico]) => h('button', { class: 'kc-p' + (cuboModo === k ? ' on' : '') + (abre(k) ? '' : ' cerrada'), 'data-cubo': 'p-' + k, onclick: () => cambia(k) }, img(ico), h('span', null, NOM[k]), abre(k) ? null : h('span', { class: 'kc-cierre' }, img(ICO_SVG.candado), `Nivel ${NV_CUBO[k]}`))));

  // ---------- Objetos: 3 del mismo tipo y grado dan 1 de un grado más ----------
  const claveO = (it) => it.tipo + ':' + it.r, ORDEN_T = Object.keys(TIPOS_OBJ), enOrden = (a, b) => a.r - b.r || ORDEN_T.indexOf(a.tipo) - ORDEN_T.indexOf(b.tipo) || nivelObj(a) - nivelObj(b) || a.poder - b.poder;
  const descObj = (tipo, r, nv, extra) => [h('b', null, TIPOS_OBJ[tipo].nombre), h('b', { style: `color:${RAREZAS[r].color}` }, RAREZAS[r].nombre), h('span', null, `Nivel ${nv}`), extra ? h('span', { class: 'kc-prob' }, extra) : null];
  function sintetiza() {
    if (cubo.length < CUBO_N) return yaVa() ? undefined : aviso(cubo.length === 2 ? 'Falta 1 igual' : cubo.length ? 'Faltan 2 iguales' : 'Mete 3 objetos del mismo tipo y grado, o toca Rellenar', naranja);
    if (!cubo.every((x) => E.inv.includes(x) || E.arcon.includes(x))) { aviso('Uno de los objetos ya no está en la mochila', naranja); return pintarPanel(); }
    const pz = captura('.kc-in .kc-cz:not(.vacio)'), nv0 = E.cubo.nv, { it, doble, otro } = sintesisUna(cubo, sacaObj); cubo = []; ult = { m: 'obj', it, doble }; cuenta.sint++; hecho();
    aviso(`${it.nombre} (${RAREZAS[it.r].nombre})${doble ? ' · ¡Gran éxito: salen 2!' : ''}`, RAREZAS[it.r].color); pintarPanel();
    efecto({ pz, col: colR(it.r), sale: [it, otro].filter(Boolean).map((x) => casillaObj(x, { suelta: true })), tit: it.nombre, sub: doble ? '¡Gran éxito! Salen dos' : RAREZAS[it.r].nombre, colTit: RAREZAS[it.r].color, fuerte: doble, nv0 });
  }
  function todoDeGolpe() {
    if (E.cubo.nv < 6) return aviso(`Sintetizar todo de golpe se abre con el cubo a nivel 6. Te faltan ${fmt(falta(6))} puntos`, dorado);
    const nv0 = E.cubo.nv, { n, g, mejor } = sintesisTodo(sacaObj); if (!n) return yaVa() ? undefined : aviso(grupoSintesis(E.inv) ? 'Solo te quedan objetos mejorados (+1 o más): esos, a mano' : 'No llevas 3 iguales en la mochila', naranja);
    cubo = []; ult = { m: 'obj', it: mejor, doble: false }; cuenta.sint += n; hecho(); const t = `${n} ${n === 1 ? 'síntesis' : 'síntesis seguidas'}${g ? ` y ${g} ${g === 1 ? 'gran éxito' : 'grandes éxitos'}` : ''}`;
    aviso(`${t}. El mejor: ${mejor.nombre}`, dorado); pintarPanel(); efecto({ pz: [], col: colR(mejor.r), sale: [casillaObj(mejor, { suelta: true })], tit: mejor.nombre, sub: t, colTit: RAREZAS[mejor.r].color, fuerte: true, nv0 });
  }
  function rellenaObj() { // primero solo la mochila; si ahí no hay tres iguales, también el arcón
    const l = grupoSintesis(E.inv) || grupoSintesis([...E.inv, ...E.arcon]); if (!l) { cubo = []; pintarPanel(); return aviso('No tienes 3 objetos del mismo tipo y grado', naranja); } cubo = l; ult = null; pintarPanel();
  }
  function pObj() {
    const enArcon = new Set(E.arcon), todos = [...E.inv, ...E.arcon], hay = new Set(todos); cubo = cubo.filter((it) => hay.has(it) && !it.fijo);
    const max = gradoMaxCubo(), ref = cubo[0], lleno = cubo.length >= CUBO_N, n = {}; for (const it of todos) if (!it.fijo) n[claveO(it)] = (n[claveO(it)] || 0) + 1;
    const mete = (it) => {
      if (it.fijo) return conCandado();
      if (it.r >= max) return aviso(it.r >= RAREZAS.length - 1 ? 'Ya es del grado más alto' : `Para subir un objeto de grado ${RAREZAS[it.r].nombre} hace falta el cubo a nivel ${nivelGrado(it.r + 1)}`, naranja);
      if (lleno) return aviso('Ya hay 3: toca Sintetizar o saca uno', naranja); if (ref && claveO(ref) !== claveO(it)) return aviso(`Los 3 tienen que ser iguales: ${TIPOS_OBJ[ref.tipo].nombre} de grado ${RAREZAS[ref.r].nombre}`, naranja);
      cubo.push(it); ult = null; pintarPanel();
    };
    const cz = (it) => casillaObj(it, { arcon: enArcon.has(it), sube: mejoraEquipo(it), cls: it.fijo || it.r >= max || lleno || (ref && claveO(ref) !== claveO(it)) ? 'gris' : ref ? 'vale' : '', al: () => mete(it) });
    const fuera = new Set(cubo), libres = todos.filter((it) => !fuera.has(it)).sort(enOrden), listos = libres.filter((it) => !it.fijo && it.r < max && n[claveO(it)] >= CUBO_N), sueltos = libres.filter((it) => it.r < max && (it.fijo || !(n[claveO(it)] >= CUBO_N))), altos = libres.filter((it) => it.r >= max && it.r < RAREZAS.length - 1);
    const mej = cubo.find((it) => mejora(it));
    const pie = !ref ? '3 del mismo tipo y grado' : !lleno ? (cubo.length === 2 ? 'Falta 1 igual' : 'Faltan 2 iguales') : mej ? h('span', { class: 'kc-ojo' }, `Ojo: hay uno mejorado (+${mejora(mej)})`) : h('span', { class: 'kc-bien' }, '¡Todo a punto!');
    const metes = Array.from({ length: CUBO_N }, (_, i) => { const it = cubo[i]; return it ? casillaObj(it, { suelta: true, arcon: enArcon.has(it), al: () => { cubo.splice(i, 1); pintarPanel(); } }) : hueco(ref ? iconoObjeto(ref) : null); });
    const pr = `${Math.round(granExito() * 100)} %: salen 2`; let sale, desc;
    if (ref) { const r = ref.r + 1, nv = Math.max(...cubo.map(nivelDe)); sale = h('div', { class: 'kc-cz grande', style: `--c:${colR(r)}` }, iconoObjeto({ tipo: ref.tipo, r })); desc = descObj(ref.tipo, r, nv, pr); }
    else if (ult && ult.m === 'obj' && (hay.has(ult.it) || existeObj(ult.it))) { sale = casillaObj(ult.it, { suelta: true, cls: 'grande nuevo' }); desc = [h('b', null, ult.it.nombre), h('b', { style: `color:${RAREZAS[ult.it.r].color}` }, RAREZAS[ult.it.r].nombre), h('span', { class: 'kc-bien' }, ult.doble ? '¡Han salido 2!' : '¡Nuevo!'), enArcon.has(ult.it) ? h('span', null, 'Está en el arcón') : null]; }
    else { sale = h('div', { class: 'kc-cz grande nada' }, h('b', null, '?')); desc = [h('span', null, '1 del mismo tipo, un grado mejor'), h('span', { class: 'kc-prob' }, pr)]; }
    const uno = !!grupoSintesis(todos), seis = E.cubo.nv >= 6;
    return [fijo(maquina('m-obj', metes, pie, sale, desc),
      h('div', { class: 'kc-bots tres' }, boton('rellenar', 'Rellenar', rellenaObj, { no: !uno }), boton('sint', 'Sintetizar', sintetiza, { cls: 'pri', no: !lleno }), seis ? boton('todo', 'Sintetizar todo', todoDeGolpe, { no: !grupoSintesis(E.inv, true) }) : boton('todo', ['Todo', h('span', { class: 'kc-cierre' }, img(ICO_SVG.candado), 'Nivel 6')], todoDeGolpe, { no: true }))),
      !todos.length ? h('div', { class: 'kc-vacio' }, 'No tienes objetos. Los sueltan los enemigos en sus cofres.') : null,
      seccion('Listos para sintetizar', 'Tócalos para meterlos', listos, cz),
      seccion('Te faltan iguales', 'Hacen falta 3', sueltos, cz),
      seccion('Piden un cubo de más nivel', altos.length ? `${RAREZAS[altos[0].r].nombre}: nivel ${nivelGrado(altos[0].r + 1)}` : null, altos, cz), seccion('Ya son del grado más alto', null, libres.filter((it) => it.r === RAREZAS.length - 1), cz), /* antes salían entre los que piden más nivel, también con el cubo al máximo */
      libres.some((it) => enArcon.has(it)) || libres.some(mejoraEquipo) ? leyenda([libres.some(mejoraEquipo) ? [h('i', { class: 'kc-sube' }), 'Mejor que lo que lleva tu equipo'] : null, libres.some((it) => enArcon.has(it)) ? [img(ICO.arcon), 'Está en el arcón'] : null]) : null];
  }
  const leyenda = (l) => h('div', { class: 'kc-ley' }, l.filter(Boolean).map(([ic, t]) => h('span', null, ic, t)));

  // ---------- selector de tipo (Runas y Materiales comparten el elegido) ----------
  const selTipo = () => h('div', { class: 'kc-tipos' }, Object.keys(ELEMENTOS).map((el) => h('button', { class: 'kc-t' + (el === cuboEl ? ' on' : ''), style: `--c:${ELEMENTOS[el].color}`, 'data-tipo': el, onclick: () => { cuboEl = el; if (ult && ult.m !== 'obj') ult = null; pintarPanel(); } }, img(icoTipo(el)), h('span', null, ELEMENTOS[el].nombre))));

  // ---------- Runas: 5 cualesquiera dan 1 del tipo que elijas ----------
  function pRuna() {
    { const q = {}; cuboRunas = cuboRunas.filter((k) => (q[k] = (q[k] || 0) + 1) <= hayR(k)); } /* las que ya se hayan gastado en otro sitio salen del cubo */
    const den = (k) => cuboRunas.filter((x) => x === k).length, libre = (k) => hayR(k) - den(k), lleno = cuboRunas.length >= RUNAS_FUSION;
    const ks = [...new Set([...Object.keys(E.runas), ...Object.keys(E.arconR)])].filter((k) => hayR(k) > 0 && HABS[k.split(':')[0]] && habDe(k)), tot = ks.reduce((a, k) => a + hayR(k), 0);
    const sobra = (k) => libre(k) - ((E.runas[k] || 0) - sobraRuna(k)); /* las que quedan por encima de lo que pide la próxima subida de quien la usa */
    const rellena = () => { cuboRunas = []; ult = null; while (cuboRunas.length < RUNAS_FUSION) { const k = ks.filter((x) => libre(x) > 0).sort((a, b) => utilRuna(a) - utilRuna(b) || ((E.runas[b] || 0) > den(b)) - ((E.runas[a] || 0) > den(a)) || sobra(b) - sobra(a) || libre(b) - libre(a))[0]; if (!k) break; cuboRunas.push(k); } pintarPanel(); if (cuboRunas.length < RUNAS_FUSION) aviso(`Hacen falta ${RUNAS_FUSION} runas y tienes ${tot}`, naranja); };
    const crea = () => {
      if (cuboRunas.length < RUNAS_FUSION) return yaVa() ? undefined : aviso(cuboRunas.length === RUNAS_FUSION - 1 ? 'Falta 1 runa' : cuboRunas.length ? `Faltan ${RUNAS_FUSION - cuboRunas.length} runas` : `Mete ${RUNAS_FUSION} runas o toca Rellenar`, naranja);
      const q = {}; if (cuboRunas.some((k) => (q[k] = (q[k] || 0) + 1) > hayR(k))) return pintarPanel();
      const pz = captura('.kc-in .kc-cz:not(.vacio)'), nv0 = E.cubo.nv; cuboRunas.forEach(gastaRuna); cuboRunas = []; const d = runaAlAzar(cuboEl), k = cuboEl + ':' + d.k; ponRuna(k); cuboXp(4); sucio = true; ult = { m: 'runa', k }; cuenta.runa++; hecho();
      aviso(`Runa nueva: ${d.nombre}, de ${ELEMENTOS[cuboEl].nombre}`, ELEMENTOS[cuboEl].color); pintarPanel(); efecto({ pz, col: ELEMENTOS[cuboEl].color, sale: [casillaRuna(k)], tit: d.nombre, sub: 'Runa de ' + ELEMENTOS[cuboEl].nombre, colTit: ELEMENTOS[cuboEl].claro, nv0 });
    };
    const visto = {}, metes = Array.from({ length: RUNAS_FUSION }, (_, i) => { const k = cuboRunas[i]; if (!k) return hueco(); visto[k] = (visto[k] || 0) + 1; return casillaRuna(k, { arcon: visto[k] > (E.runas[k] || 0), usa: utilRuna(k) === 2, al: () => { cuboRunas.splice(i, 1); pintarPanel(); } }); });
    const usa = cuboRunas.filter((k) => utilRuna(k) === 2).length, T = ELEMENTOS[cuboEl], nueva = ult && ult.m === 'runa' && !cuboRunas.length ? ult.k : null;
    return [selTipo(),
      fijo(maquina('m-runa', metes, !cuboRunas.length ? '5 runas, las que sean' : usa ? h('span', { class: 'kc-ojo' }, `Ojo: ${usa === 1 ? 'una la usa' : usa + ' las usa'} tu equipo`) : lleno ? h('span', { class: 'kc-bien' }, '¡Todo a punto!') : cuboRunas.length === RUNAS_FUSION - 1 ? 'Falta 1' : `Faltan ${RUNAS_FUSION - cuboRunas.length}`,
        nueva ? casillaRuna(nueva, { cls: 'grande nuevo' }) : h('div', { class: 'kc-cz grande rn azar', style: `--c:${T.color}` }, img(icoTipo(cuboEl)), h('b', null, '?')), nueva ? [h('b', null, habDe(nueva).nombre), h('span', { class: 'kc-bien' }, '¡Nueva!'), h('span', null, `Tienes ${hayR(nueva)}`)] : [h('b', null, '1 runa de ' + T.nombre), h('span', null, 'al azar')]),
      h('div', { class: 'kc-bots' }, boton('rellenar', 'Rellenar', rellena, { no: tot < RUNAS_FUSION }), boton('sint', 'Crear runa', crea, { cls: 'pri', no: !lleno }))),
      seccion('Tus runas', `${tot} · tócalas para meterlas`, ks.filter((k) => libre(k) > 0).sort((a, b) => Object.keys(ELEMENTOS).indexOf(a.split(':')[0]) - Object.keys(ELEMENTOS).indexOf(b.split(':')[0]) || (a < b ? -1 : 1)), (k) => casillaRuna(k, { n: libre(k), usa: utilRuna(k) === 2, arcon: !((E.runas[k] || 0) > den(k)), cls: lleno ? 'gris' : '', al: () => { if (lleno) return aviso('Ya hay 5: toca Crear runa o saca una', naranja); cuboRunas.push(k); ult = null; pintarPanel(); } })),
      ks.length ? leyenda([ks.some((k) => utilRuna(k) === 2) ? [img(ICO.equipo), 'La usa tu equipo'] : null, ks.some((k) => E.arconR[k] > 0) ? [img(ICO.arcon), 'Está en el arcón'] : null]) : h('div', { class: 'kc-vacio' }, 'No tienes runas. Las sueltan los enemigos, sobre todo los jefes.'),
      seccion('Puede salir una de estas', 'Las más fuertes, menos', HABS[cuboEl], (d) => tarjRuna(cuboEl, d, false), 'cinco')];
  }
  const tarjRuna = (el, d, on, al) => { const k = el + ':' + d.k, n = hayR(k); return h(al ? 'button' : 'div', { class: 'kc-r' + (on ? ' on' : ''), style: `--c:${ELEMENTOS[el].color}`, 'data-runa': d.k, onclick: al || null }, img(icoRuna(el, d.k)), h('span', { class: 'kc-r-n' }, d.nombre), h('span', { class: 'kc-r-t' + (n ? '' : ' cero') }, `Tienes ${n}`)); };

  // ---------- Materiales: tres recetas ----------
  const RECETAS_M = () => {
    const el = cuboEl, T = ELEMENTOS[el], d = HABS[el].find((x) => x.k === runaMat) || HABS[el][0], kr = el + ':' + d.k;
    return {
      incubadora: { mat: 'polvo', n: 25, img: ICO.incubadora, col: '#7fd8ff', tit: 'Incubadora', para: 'Un huevo más a la vez en el Criadero', hay: E.incubadoras || 0, sitio: Math.max(0, capIncub() - (E.incubadoras || 0)), pon: () => { E.incubadoras = (E.incubadoras || 0) + 1; } },
      esencia: { mat: 'escama', n: 5, img: ICO_SVG.esencia, col: '#9a4ae0', tit: 'Esencia', para: 'Para mejorar las reliquias', hay: E.esencia || 0, sitio: 999, pon: () => { E.esencia = (E.esencia || 0) + 1; } }, /* las escamas sobraban a cientos en cuanto no quedaba nadie por evolucionar */
      piedra: { mat: 'escama', n: 5, img: `iconos/piedras/${el}.png`, col: T.color, tit: 'Piedra de ' + T.nombre, para: 'Para evolucionar Kizuna de ' + T.nombre, hay: (E.piedras[el] || 0) + (E.arconM['piedra:' + el] || 0), sitio: sitioP(el), pon: () => ponPiedra(el) },
      runa: { mat: 'nucleo', n: 3, img: icoRuna(el, d.k), col: T.color, tit: d.nombre, para: 'Runa de ' + T.nombre, hay: hayR(kr), sitio: sitioR(), pon: () => ponRuna(kr) },
    };
  };
  const deMat = (k, n) => (k === 'polvo' ? `${fmt(n)} de polvo estelar` : `${fmt(n)} ${k === 'escama' ? (n === 1 ? 'escama' : 'escamas') : n === 1 ? 'núcleo' : 'núcleos'}`), teFalta = (n) => (n === 1 ? 'Te falta ' : 'Te faltan ');
  let creado = ''; // la última receta hecha: un doble toque gastaba el material dos veces
  function creaMat(id, n) {
    if (yaVa() && creado === id) return;
    const q = RECETAS_M()[id], max = Math.min(Math.floor(hayM(q.mat) / q.n), q.sitio); if (max < 1) return aviso(q.sitio < 1 ? 'No te caben más: amplía el almacén en las Constelaciones' : teFalta(q.n - hayM(q.mat)) + deMat(q.mat, q.n - hayM(q.mat)), naranja);
    n = Math.min(n, max); const fila = document.querySelector(`#contenido [data-receta="${id}"] .kc-rec-f`), pz = captura(`[data-receta="${id}"] .kc-ing`), nv0 = E.cubo.nv; for (let i = 0; i < n; i++) { gastaMat(q.mat, q.n); q.pon(); } cuboXp(id === 'esencia' ? n : 3 * n); /* la Esencia no tiene tope: que no suba el cubo de golpe */ sucio = true; cuenta.mat += n; creado = id; hecho();
    aviso(`${n > 1 ? n + ' × ' : ''}${q.tit}: ${n > 1 ? 'creadas' : 'creada'}`, dorado); const en = fila && fila.getBoundingClientRect(); pintarPanel();
    efecto({ pz: pz.length ? [pz[0], pz[0], pz[0]] : [], en, col: q.col, sale: [h('div', { class: 'kc-cz rn', style: `--c:${q.col}` }, img(q.img), n > 1 ? h('b', { class: 'kc-nv' }, '×' + n) : null)], tit: q.tit, sub: n > 1 ? `Has creado ${n}` : '¡Creada!', colTit: '#ffe9b0', nv0 });
  }
  function receta1(id) {
    const q = RECETAS_M()[id], hay = hayM(q.mat), guard = E.arconM[q.mat] || 0, max = Math.min(Math.floor(hay / q.n), q.sitio), M = MATERIALES[q.mat];
    return h('div', { class: 'kc-rec', 'data-receta': id },
      h('div', { class: 'kc-rec-f' },
        h('div', { class: 'kc-rec-m' }, h('div', { class: 'kc-ing m-' + q.mat }, img(`iconos/materiales/${q.mat}.png`)), h('b', { class: hay >= q.n ? 'si' : 'nope' }, h('i', null, fmt(hay)), ` / ${q.n}`), h('span', null, M.nombre), guard ? h('span', { class: 'kc-guard' }, img(ICO.arcon), `${fmt(guard)} en el arcón`) : null),
        img(ICO.flecha, 'kc-fle'),
        h('div', { class: 'kc-rec-s' }, h('div', { class: 'kc-res', style: `--c:${q.col}` }, img(q.img)), h('b', null, q.tit), h('span', null, q.para), h('span', { class: 'kc-tienes' }, id === 'incubadora' ? `Tienes ${q.hay} de ${capIncub()}` : `Tienes ${fmt(q.hay)}`))),
      h('div', { class: 'kc-bots' }, max < 1 ? boton('crear-' + id, q.sitio < 1 ? 'No te caben más' : teFalta(q.n - hay) + deMat(q.mat, q.n - hay), () => creaMat(id, 1), { no: true }) : [boton('crear-' + id, 'Crear 1', () => creaMat(id, 1), { cls: 'pri' }), max > 1 ? boton('varios-' + id, `Crear ${fmt(max)}`, () => creaMat(id, max), {}) : null]));
  }
  function pMat() {
    const d = HABS[cuboEl].find((x) => x.k === runaMat) || HABS[cuboEl][0];
    return [receta1('incubadora'), window.NOV && nivDesb('grieta') ? receta1('esencia') : null,
      h('div', { class: 'kc-grupo' }, h('div', { class: 'kc-sec-t' }, h('b', null, 'Elige el tipo'), h('span', null, 'de la piedra y de la runa')), selTipo()),
      receta1('piedra'), receta1('runa'),
      h('div', { class: 'kc-grupo' }, h('div', { class: 'kc-sec-t' }, h('b', null, 'Runa a crear'), h('span', null, 'Toca la que quieras')),
        h('div', { class: 'kc-rej cinco' }, HABS[cuboEl].map((x) => tarjRuna(cuboEl, x, x.k === d.k, () => { runaMat = x.k; pintarPanel(); }))),
        h('div', { class: 'kc-ensena' }, img(icoHab(cuboEl, d.k)), h('div', null, h('b', null, `Enseña ${d.nombre}`), h('span', null, `${efectoHab(d, 1, cuboEl)}, cada ${String(+recargaHab(d, 1, cuboEl).toFixed(1)).replace('.', ',')} s`)))),
      h('div', { class: 'kc-ley' }, h('span', null, 'El polvo sale de los enemigos y al romper objetos; las escamas y los núcleos, de los jefes.'))];
  }

  // ---------- Mejorar: de +0 a +9 ----------
  const ETQ_S = { atq: ['Daño', ''], vida: ['Vida', ''], def: ['Resist.', ''], regen: ['Regen.', ' %/s'], crit: ['Crítico', ' %'], vel: ['Veloc.', ' %'], oro: ['Oro', ' %'], exp: ['Exp.', ' %'] }; // cortas: caben con cifras grandes
  const cifra = (v, u) => (v % 1 ? String(Math.round(v * 100) / 100).replace('.', ',') : fmt(v)) + u, cuesta = (it) => costeMejoraObj(it);
  function mejoraYa(it) {
    if (yaVa()) return; /* un doble toque pagaba dos mejoras */
    const c = cuesta(it), P = hayM('polvo'); if (E.oro < c.oro || P < c.polvo) return aviso(E.oro < c.oro ? `Te faltan ${fmt(c.oro - E.oro)} de oro` : teFalta(c.polvo - P) + deMat('polvo', c.polvo - P), naranja);
    if ((E.materiales.polvo || 0) < c.polvo) { const n = c.polvo - (E.materiales.polvo || 0); E.arconM.polvo -= n; E.materiales.polvo = (E.materiales.polvo || 0) + n; } /* lo que falte se coge del arcón */
    const pz = captura('.kc-coste img'), nv0 = E.cubo.nv, m0 = mejora(it), res = mejorarObjeto(it); if (!res) return pintarPanel(); hecho(); cuenta.mejora++;
    const col = res === 'ok' ? '#6fe08a' : '#ff7a6a', sale = casillaObj(it, { suelta: true }); pintarPanel(); const g = document.querySelector('#contenido .kc-mej .grande');
    efecto({ pz, en: g && g.getBoundingClientRect(), col: res === 'ok' ? colR(it.r) : '#5a5470', sale: [sale], tit: res === 'ok' ? `¡Mejora a +${mejora(it)}!` : 'Ha fallado', sub: res === 'ok' ? it.nombre : `Sigue en +${m0}`, colTit: col, fallo: res !== 'ok', nv0 });
  }
  function pNivel() {
    const enArcon = new Set(E.arcon), duenos = new Map(), ids = [...E.equipo, ...Object.keys(E.cr).filter((id) => !E.equipo.some((q) => String(q) === String(id)))], grupos = [];
    for (const id of ids) { const c = E.cr[id], l = c && c.eq ? ORDEN_T.map((t) => c.eq[t]).filter(Boolean) : []; if (l.length) { l.forEach((it) => duenos.set(it, c)); grupos.push([c, l]); } }
    const resto = [...E.inv, ...E.arcon].sort((a, b) => b.r - a.r || b.poder - a.poder), it = [...duenos.keys(), ...resto].find((x) => x.id === mejSel);
    const cz = (x) => casillaObj(x, { arcon: enArcon.has(x), sube: !duenos.has(x) && mejoraEquipo(x), cls: x.id === mejSel ? 'on' : '', al: () => { mejSel = x.id; pintarPanel(); } });
    let ficha;
    if (!it) ficha = h('div', { class: 'kc-mej vacia' }, h('div', { class: 'kc-cz grande nada' }, img(ICO.mejorar)), h('div', null, h('b', null, 'Elige un objeto de abajo'), h('span', null, 'Cada mejora le suma un 9 %, hasta +9. Cuesta oro y, desde +4, también polvo estelar.')));
    else {
      const n = nivelObj(it), tope = n >= 10, c = cuesta(it), P = hayM('polvo'), sig = tope ? {} : conMejora(it.s0 || it.s, n + 1), dueno = duenos.get(it), pr = tope ? 0 : Math.round(PROB_NIVEL[n - 1] * 100), da = E.oro >= c.oro && P >= c.polvo;
      const filas = Object.keys(it.s).filter((k) => ETQ_S[k] && typeof it.s[k] === 'number');
      ficha = h('div', { class: 'kc-mej' },
        h('div', { class: 'kc-mej-c' }, casillaObj(it, { suelta: true, cls: 'grande' }), h('div', { class: 'kc-mej-n' }, h('b', { style: `color:${RAREZAS[it.r].color}` }, it.nombre), h('span', null, `${RAREZAS[it.r].nombre} · nivel ${nivelDe(it)}`), dueno ? h('span', { class: 'kc-dueno' }, retrato(formaDe(dueno)), `Lo lleva ${nombreDe(dueno)}`) : h('span', null, enArcon.has(it) ? 'En el arcón' : 'En la mochila'), h('div', { class: 'kc-puntos' }, Array.from({ length: 9 }, (_, i) => h('i', { class: i < n - 1 ? 'on' : i === n - 1 ? 'sig' : '' })), h('b', null, '+' + (n - 1))))),
        h('div', { class: 'kc-stats' }, filas.map((k) => h('div', null, h('span', null, ETQ_S[k][0]), h('b', null, cifra(it.s[k], tope ? ETQ_S[k][1] : '')), tope ? null : [img(ICO.flecha), h('b', { class: sig[k] > it.s[k] ? 'kc-sig' : '' }, cifra(sig[k], ETQ_S[k][1]))]))),
        tope ? h('div', { class: 'kc-tope' }, '¡Mejora máxima!') : [
          h('div', { class: 'kc-exito' }, h('span', null, 'Éxito'), h('div', { class: 'kc-barra' }, h('i', { class: pr >= 60 ? 'v' : pr >= 30 ? 'a' : 'r', style: `width:${pr}%` })), h('b', null, `${pr} %`)),
          h('div', { class: 'kc-pagar' }, h('div', { class: 'kc-coste' }, h('span', { class: E.oro >= c.oro ? '' : 'no' }, img(ICO_SVG.moneda), fmt(c.oro)), c.polvo ? h('span', { class: P >= c.polvo ? '' : 'no' }, img('iconos/materiales/polvo.png'), `${c.polvo}`, h('i', null, ` (tienes ${fmt(P)})`)) : null), boton('mejorar', da ? `Mejorar a +${n}` : E.oro < c.oro ? 'Te falta oro' : 'Te falta polvo', () => mejoraYa(it), { cls: 'pri', no: !da })),
          pr < 100 ? h('div', { class: 'kc-nota' }, 'Si falla, pierdes lo que cuesta, pero el objeto se queda como está.') : null]);
    }
    return [fijo(ficha), ...grupos.map(([c, l]) => h('div', { class: 'kc-sec' }, h('div', { class: 'kc-sec-t' }, h('b', { class: 'kc-quien' }, retrato(formaDe(c)), nombreDe(c)), h('span', null, E.equipo.includes(c.id) ? 'En tu equipo' : 'En el jardín')), h('div', { class: 'kc-rej' }, l.map(cz)))),
      seccion('Sin poner', enArcon.size ? 'Mochila y arcón' : 'Mochila', resto, cz), !grupos.length && !resto.length ? h('div', { class: 'kc-vacio' }, 'No tienes objetos. Los sueltan los enemigos en sus cofres.') : null];
  }

  // ---------- Romper: hasta 9 objetos a cambio de oro y polvo estelar ----------
  const TOPE_R = 9, romperia = (it) => it.r === 0 && !it.fijo && !enEquipoG(it) && !mejora(it) && !mejoraEquipo(it);
  function rompeYa() {
    if (!romperSel.length) return yaVa() ? undefined : aviso('Mete lo que no te sirva o toca Meter comunes', naranja);
    const pz = captura('.kc-in .kc-cz:not(.vacio)'), nv0 = E.cubo.nv, t = romperVarios(romperSel); romperSel = []; if (!t.n) return pintarPanel(); hecho(); cuenta.romper += t.n; ult = { m: 'romper', t };
    aviso(`${t.n} ${t.n === 1 ? 'objeto roto' : 'objetos rotos'}: +${fmt(t.oro)} de oro${t.polvo ? ` y +${t.polvo} de polvo estelar` : ''}`, dorado); pintarPanel();
    efecto({ pz, col: '#ffcf5a', sale: [h('div', { class: 'kc-cz rn', style: '--c:#ffcf5a' }, img(ICO_SVG.moneda)), t.polvo ? h('div', { class: 'kc-cz rn', style: '--c:#9fb4ff' }, img('iconos/materiales/polvo.png'), h('b', { class: 'kc-nv' }, '+' + t.polvo)) : null].filter(Boolean), tit: `+${fmt(t.oro)} de oro`, sub: t.polvo ? `y ${t.polvo} de polvo estelar` : 'Esta vez, sin polvo', colTit: '#ffe08a', rompe: true, nv0 });
  }
  function pRomper() {
    const enArcon = new Set(E.arcon), todos = [...E.inv, ...E.arcon], hay = new Set(todos); romperSel = romperSel.filter((x) => hay.has(x) && !x.fijo);
    const n = romperSel.length, oro = romperSel.reduce((a, x) => a + valorRomper(x), 0), pol = romperSel.reduce((a, x) => a + probPolvo(x) * polvoDe(x), 0), mej = romperSel.find((x) => mejora(x)), sirve = romperSel.filter(mejoraEquipo).length;
    const cz = (it) => casillaObj(it, { arcon: enArcon.has(it), sube: mejoraEquipo(it), cls: it.fijo || n >= TOPE_R ? 'gris' : '', al: () => { if (it.fijo) return conCandado(); if (n >= TOPE_R) return aviso('Ya hay 9: toca Romper o saca alguno', naranja); romperSel.push(it); ult = null; pintarPanel(); } });
    const metes = Array.from({ length: TOPE_R }, (_, i) => { const it = romperSel[i]; return it ? casillaObj(it, { suelta: true, arcon: enArcon.has(it), sube: mejoraEquipo(it), al: () => { romperSel.splice(i, 1); pintarPanel(); } }) : hueco(); });
    const comunes = () => { const l = [...E.inv, ...E.arcon].filter(romperia).sort((a, b) => enArcon.has(a) - enArcon.has(b) || a.poder - b.poder).slice(0, TOPE_R); if (!l.length) return aviso(todos.some((x) => x.r === 0) ? 'Los comunes que te quedan mejoran a tu equipo: póntelos o mételos a mano' : 'No te quedan objetos comunes', naranja); romperSel = l; ult = null; pintarPanel(); };
    const u = ult && ult.m === 'romper' && !n ? ult.t : null, usados = new Set(romperSel), libres = todos.filter((x) => !usados.has(x)).sort(enOrden);
    return [fijo(maquina('m-romper', metes, !n ? 'Hasta 9, los que quieras' : mej ? h('span', { class: 'kc-ojo' }, `Ojo: hay uno mejorado (+${mejora(mej)})`) : sirve ? h('span', { class: 'kc-ojo' }, `Ojo: ${sirve === 1 ? 'uno mejora' : sirve + ' mejoran'} a tu equipo`) : `${n} de 9`,
        h('div', { class: 'kc-botin' + (n || u ? '' : ' nada') }, h('div', null, img(ICO_SVG.moneda), h('b', null, u ? '+' + fmt(u.oro) : n ? '+' + fmt(oro) : 'Oro')), h('div', null, img('iconos/materiales/polvo.png'), h('b', null, u ? '+' + u.polvo : !n ? 'Polvo' : pol >= 1.5 ? `unos ${Math.round(pol)}` : 'quizá 1'))),
        u ? h('span', { class: 'kc-bien' }, '¡Conseguido!') : h('span', null, 'Más oro que al venderlos y, a veces, polvo estelar')),
      h('div', { class: 'kc-bots tres' }, boton('meter', 'Meter comunes', comunes, { no: !todos.some(romperia) }), boton('romper', n ? `Romper ${n}` : 'Romper', rompeYa, { cls: 'pri rojo', no: !n }), boton('vaciar', 'Vaciar', () => { romperSel = []; pintarPanel(); }, { no: !n }))),
      seccion('Tus objetos', 'Toca los que no te sirvan', libres, cz), !todos.length ? h('div', { class: 'kc-vacio' }, 'No tienes objetos. Los sueltan los enemigos en sus cofres.') : null,
      libres.some(mejoraEquipo) || enArcon.size ? leyenda([libres.some(mejoraEquipo) ? [h('i', { class: 'kc-sube' }), 'Mejor que lo que lleva tu equipo'] : null, enArcon.size ? [img(ICO.arcon), 'Está en el arcón'] : null]) : null];
  }

  // ---------- animación al fabricar: lo que metes gira hacia el centro, destello y sale el resultado con su nombre ----------
  // Va en una capa propia encima del menú (el menú se repinta entero a menudo y se la llevaría). No se puede tocar y, si se repite, la nueva sustituye a la anterior.
  let fx = null, ultFx = 0; const calmado = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function quitaFx() { if (!fx) return; clearInterval(fx.v); clearTimeout(fx.t); clearTimeout(fx.s); fx.d.remove(); fx = null; }
  const captura = (sel) => (TURBO !== 1 ? [] : [...document.querySelectorAll('#contenido ' + sel)].map((n) => ({ n: n.cloneNode(true), r: n.getBoundingClientRect() })).filter((q) => q.r.width));
  function efecto(o) {
    quitaFx(); if (TURBO !== 1 || !panelAbierto || document.hidden) return; const maq = document.querySelector('#contenido .kc-maq'), rm = o.en || (maq && maq.getBoundingClientRect()); if (!rm) return;
    const seguido = Date.now() - ultFx < 700; ultFx = Date.now(); const cx = innerWidth / 2, cy = Math.max(150, Math.min(innerHeight - 150, rm.top + rm.height / 2)), quieto = calmado(), giro = quieto || !o.pz.length ? 0 : seguido ? 240 : 400;
    const d = h('div', { id: 'cuboFx', class: (o.fallo ? 'fallo' : '') + (o.fuerte ? ' fuerte' : ''), style: `--col:${o.col};--colt:${o.colTit || '#fff'};left:${cx}px;top:${cy}px` }), velo = h('div', { class: 'fx-velo' }), rayos = h('div', { class: 'fx-rayos' }), luz = h('div', { class: 'fx-luz' }), aroF = h('div', { class: 'fx-aro' });
    const sube = E.cubo.nv > o.nv0 ? E.cubo.nv : 0, abierto = sube ? Array.from({ length: sube - o.nv0 }, (_, i) => hito(o.nv0 + 1 + i)).filter(Boolean) : [];
    const sale = h('div', { class: 'fx-sale' }, h('div', { class: 'fx-cosas' }, o.sale), h('b', { class: 'fx-tit' }, o.tit), h('span', { class: 'fx-sub' }, o.sub), sube ? h('span', { class: 'fx-nivel' }, img(ICO_SVG.cubo), h('span', null, h('b', null, `¡Cubo a nivel ${sube}!`), abierto.length ? h('span', null, abierto.map((t) => t[0].toUpperCase() + t.slice(1)).join(' · ')) : null)) : null);
    d.append(velo, rayos, aroF, ...o.pz.map((p, i) => { const b = h('div', { class: 'fx-brazo' }); p.n = p.n.cloneNode(true); p.n.classList.add('fx-pieza'); Object.assign(p.n.style, { width: p.r.width + 'px', height: p.r.height + 'px', left: -p.r.width / 2 + 'px', top: -p.r.height / 2 + 'px' }); b.append(p.n); return b; }), luz, sale); document.body.append(d);
    const an = (el, k, op) => { try { return el.animate(k, Object.assign({ fill: 'both', easing: 'ease-out' }, op)); } catch (e) {} };
    const dura = (sube ? 2300 : o.fuerte ? 1500 : 1150) + giro;
    an(velo, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], { duration: dura, easing: 'linear' });
    d.querySelectorAll('.fx-brazo').forEach((b, i) => { const p = o.pz[i], x = p.r.left + p.r.width / 2 - cx, y = p.r.top + p.r.height / 2 - cy, rep = o.pz[0] === o.pz[1] ? i * 120 : 0; if (!giro) { b.remove(); return; }
      an(b, [{ transform: `rotate(${rep}deg)` }, { transform: `rotate(${rep + (o.rompe ? 200 : 420)}deg)` }], { duration: giro, easing: 'cubic-bezier(.45,0,.9,.55)' });
      an(b.firstChild, [{ transform: rep ? `translate(${Math.abs(x) || 70}px, 0) rotate(${-rep}deg) scale(.8)` : `translate(${x}px, ${y}px)`, opacity: 1 }, { transform: 'translate(0, 0) scale(.18)', opacity: 0.9 }], { duration: giro, easing: 'cubic-bezier(.55,.05,.9,.4)' }); });
    if (!o.fallo && !quieto) { an(rayos, [{ transform: 'scale(.2) rotate(0)', opacity: 0 }, { transform: 'scale(1) rotate(24deg)', opacity: 1, offset: 0.25 }, { transform: 'scale(1.04) rotate(70deg)', opacity: 0.9, offset: 0.8 }, { transform: 'scale(1.1) rotate(90deg)', opacity: 0 }], { duration: dura - giro, delay: giro, easing: 'linear' }); an(aroF, [{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: 460, delay: giro }); } else { rayos.remove(); aroF.remove(); }
    an(luz, [{ transform: 'scale(.1)', opacity: 0 }, { transform: 'scale(1.1)', opacity: o.fallo ? 0.45 : 1, offset: 0.35 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: quieto ? 1 : 380, delay: Math.max(0, giro - 90) });
    an(sale, o.fallo ? [{ transform: 'translateX(0)', opacity: 0 }, { transform: 'translateX(-9px)', opacity: 1, offset: 0.08 }, { transform: 'translateX(8px)', opacity: 1, offset: 0.16 }, { transform: 'translateX(-5px)', opacity: 1, offset: 0.24 }, { transform: 'none', opacity: 1, offset: 0.32 }, { transform: 'none', opacity: 1, offset: 0.85 }, { transform: 'none', opacity: 0 }] : [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: 0.13 }, { transform: 'scale(1)', opacity: 1, offset: 0.22 }, { transform: 'scale(1)', opacity: 1, offset: 0.85 }, { transform: 'scale(.94)', opacity: 0 }], { duration: dura - giro, delay: giro, easing: 'linear' });
    if (!quieto && !o.fallo) for (let i = 0; i < (o.fuerte ? 18 : 11); i++) { const c = h('i', { class: 'fx-chispa' }), a = Math.random() * 6.283, l = 70 + Math.random() * 90; d.append(c); an(c, [{ transform: 'translate(0,0) scale(1)', opacity: 0 }, { opacity: 1, offset: 0.05 }, { transform: `translate(${Math.cos(a) * l}px, ${Math.sin(a) * l * 0.8}px) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 360, delay: giro }); }
    if (!seguido && giro) sfx('cubo', { d: giro / 1000 }); const son = setTimeout(() => sfx(o.fallo ? 'fallo' : o.rompe ? 'crack' : o.fuerte || sube ? 'registro' : 'fusion'), giro);
    fx = { d, s: son, t: setTimeout(quitaFx, dura + 60), v: setInterval(() => { if (!panelAbierto || pest !== 'cubo') quitaFx(); }, 100) };
  }

  // ---------- el menú ----------
  pCubo = function () {
    if (!window.MOVIL) return antes();
    if (!abre(cuboModo)) cuboModo = 'obj'; if (!puestoTipo) { puestoTipo = true; const c = E.cr[E.equipo[0]]; if (c) cuboEl = elemDe(c); } /* de entrada, el tipo de tu primer Kizuna */
    return [cabecera(), pestanas(), ...{ obj: pObj, runa: pRuna, mat: pMat, nivel: pNivel, romper: pRomper }[cuboModo]()];
  };
  { const f = abrirPanel; abrirPanel = function (b) { if (!b) { romperSel = []; ult = null; ver = {}; quitaFx(); } return f.apply(this, arguments); }; } /* al cerrar, lo de romper sale del cubo (no se pierde nada: sigue en la mochila) */
})();
