// Constelaciones: todo el progreso pasa por aquí. Sin ellas solo hay lo básico (1 Kizuna, 30 huecos, objetos comunes...).
// Siete constelaciones salen del origen; cada estrella sube una mejora y abre las siguientes de su rama.

// ---------- mejoras nuevas (las demás ya existen en datos.js) ----------
const NUEVAS = [
  ['oro_bicho', 'Botín menor', '+15 % de oro por cada enemigo'], ['oro_jefe', 'Botín de jefe', '+20 % de oro por cada jefe'],
  ['oro_fase', 'Premio de fase', '+15 % de oro al superar una fase'], ['oro_acto', 'Premio de acto', '+25 % de oro al completar un acto'],
  ['exp_bicho', 'Aprendiz', '+15 % de exp por cada enemigo'], ['exp_jefe', 'Veterano', '+20 % de exp por cada jefe'],
  ['exp_fase', 'Estudioso', '+15 % de exp al superar una fase'], ['exp_acto', 'Maestro', '+25 % de exp al completar un acto'],
  ['grado_gema', 'Forja de grados', '+1 grado máximo de armas, escudos, cascos, armaduras, guantes y botas que caen'], ['grado_pildora', 'Anillos', '+1 grado máximo de los anillos que caen'],
  ['grado_aura', 'Colgantes', '+1 grado máximo de los colgantes que caen'], ['forja', 'Forja', '−6 % al coste de mejorar objetos'],
  ['mochila', 'Mochila', '+2 huecos de mochila (hasta 50)'], ['arconEsp', 'Arcón amplio', '+2 huecos por pestaña del arcón (hasta 50)'],
  ['arconPest', 'Pestaña de arcón', '+1 pestaña en el arcón (hasta 5 extra)'], ['arconMat', 'Arcón de materiales', 'Pestaña de materiales en el arcón'],
  ['desb_hab', 'Habilidades', 'Desbloquea las habilidades y las runas'], ['desb_mapa', 'Mapa', 'Desbloquea el mapa'],
  ['desb_cubo', 'Cubo', 'Desbloquea el cubo (síntesis y mejora de objetos)'], ['desb_aldea', 'Aldea', 'Desbloquea la aldea'],
  ['desb_jardin', 'Jardín', 'Desbloquea el jardín: jugar, dar de comer y criar'], ['desb_arcon', 'Arcón', 'Desbloquea el arcón'],
  ['auto_runas', 'Runas automáticas', 'Las runas que caen suben solas las habilidades'], ['auto_equipo', 'Equipo automático', 'Los objetos mejores se equipan solos'], ['auto_cofres', 'Cofres automáticos', 'Los cofres se abren solos'],
  ['descanso', 'Descanso', '+15 % de lo que se gana sin jugar'], ['alm_runas', 'Arcón de runas', 'Guarda más runas (20 → 40, y +30 por nivel)'], ['alm_mat', 'Arcón de materiales', 'Guarda más materiales, piedras e incubadoras'], ['desb_maz', 'Mazmorras', 'Desbloquea las mazmorras del mapa (oro y recursos)'],
];
for (const [id, nombre, desc] of NUEVAS) if (!MEJORAS.some((m) => m.id === id)) MEJORAS.push({ id, nombre, desc, max: 99 });
{ const v = MEJORAS.find((m) => m.id === 'vinculo'); if (v) v.desc = 'Desbloquea un hueco más en el equipo (2.º y 3.er Kizuna)'; }
// Total que da una mejora con n niveles (para la lista de bonos).
const TOTAL_MEJORA = {
  alm_runas: (n) => `${n ? 40 + 30 * (n - 1) : 20} runas`, alm_mat: (n) => `${n ? 60 + 60 * (n - 1) : 30} de cada material`,
  fuerza: (n) => `+${5 * n} % de daño`, vitalidad: (n) => `+${5 * n} % de vida`, coraza: (n) => `+${5 * n} % de resistencia`, reflejos: (n) => `+${3 * n} % de cadencia`,
  critico: (n) => `+${n} % de crítico`, cazador: (n) => `+${5 * n} % de daño a jefes`, curacion: (n) => `+${6 * n} % a las curaciones`, escudos: (n) => `+${6 * n} % a las protecciones`,
  codicia: (n) => `+${8 * n} % de oro`, sabiduria: (n) => `+${8 * n} % de exp`, oro_bicho: (n) => `+${15 * n} % de oro por enemigo`, oro_jefe: (n) => `+${20 * n} % de oro por jefe`,
  oro_fase: (n) => `+${15 * n} % de oro por fase`, oro_acto: (n) => `+${25 * n} % de oro por acto`, exp_bicho: (n) => `+${15 * n} % de exp por enemigo`, exp_jefe: (n) => `+${20 * n} % de exp por jefe`,
  exp_fase: (n) => `+${15 * n} % de exp por fase`, exp_acto: (n) => `+${25 * n} % de exp por acto`, botin: (n) => `+${8 * n} % de cofres`, runico: (n) => `+${8 * n} % de runas`,
  piedra: (n) => `+${10 * n} % de piedras`, forja: (n) => `−${6 * n} % al mejorar objetos`, afinidad: (n) => `+${10 * n} % de amistad`, zancada: (n) => `+${6 * n} % de marcha`,
  descanso: (n) => `+${15 * n} % sin jugar`, grado_gema: (n) => `Armas y armaduras hasta ${RAREZAS[Math.min(9, n)].nombre.toLowerCase()}`, grado_pildora: (n) => `Anillos hasta ${RAREZAS[Math.min(9, n)].nombre.toLowerCase()}`,
  grado_aura: (n) => `Colgantes hasta ${RAREZAS[Math.min(9, n)].nombre.toLowerCase()}`, mochila: (n) => `${30 + 2 * Math.min(10, n)} huecos de mochila`, arconEsp: (n) => `${30 + 2 * Math.min(10, n)} huecos por pestaña del arcón`,
  arconPest: (n) => `${1 + Math.min(5, n)} pestañas de arcón`, vinculo: (n) => `${1 + Math.min(2, n)} Kizuna en el equipo`,
};
for (const k in TOTAL_MEJORA) { const f = TOTAL_MEJORA[k]; TOTAL_MEJORA[k] = (n) => String(f(n)).replace(/\d+\.\d+/g, (x) => String(Math.round(parseFloat(x) * 10) / 10).replace('.', ',')); } // las estrellas eternas suman fracciones: «+1,5 %» y no «+1.5000000000000002 %»

// ---------- el cielo: 7 constelaciones ----------
// Cada rama: [mejora, niveles]. El orden es el camino: lo básico y barato primero.
const CIELO = [
  { nombre: 'Explorador', col: '#ffb070', b: 60, efs: [['vinculo', 1], ['desb_hab', 1], ['alm_runas', 1], ['mochila', 2], ['alm_mat', 1], ['desb_cubo', 1], ['vinculo', 1], ['desb_jardin', 1], ['desb_mapa', 1], ['desb_maz', 1], ['desb_arcon', 1], ['arconEsp', 3], ['mochila', 3], ['arconPest', 2], ['alm_mat', 1], ['arconEsp', 4], ['mochila', 3], ['desb_aldea', 1], ['arconPest', 3], ['arconEsp', 3], ['mochila', 2]] },
  { nombre: 'Fortuna', col: '#ffd36b', b: 70, efs: [['oro_bicho', 3], ['oro_fase', 3], ['codicia', 3], ['oro_jefe', 3], ['oro_acto', 3], ['oro_bicho', 5], ['oro_fase', 5], ['codicia', 5], ['oro_jefe', 5], ['oro_acto', 5], ['codicia', 7]] },
  { nombre: 'Sabio', col: '#8fffb0', b: 70, efs: [['exp_bicho', 3], ['exp_fase', 3], ['sabiduria', 3], ['exp_jefe', 3], ['exp_acto', 3], ['exp_bicho', 5], ['exp_fase', 5], ['sabiduria', 5], ['exp_jefe', 5], ['exp_acto', 5], ['sabiduria', 7]] },
  { nombre: 'Guerrero', col: '#ff7a6a', b: 90, efs: [['fuerza', 3], ['critico', 2], ['reflejos', 2], ['cazador', 3], ['fuerza', 5], ['critico', 3], ['reflejos', 3], ['cazador', 5], ['fuerza', 5], ['critico', 5], ['reflejos', 4], ['cazador', 5], ['fuerza', 7], ['critico', 5]] },
  { nombre: 'Guardián', col: '#7fd4ff', b: 90, efs: [['vitalidad', 3], ['coraza', 3], ['curacion', 3], ['escudos', 3], ['vitalidad', 5], ['coraza', 5], ['curacion', 5], ['escudos', 5], ['vitalidad', 7], ['coraza', 7], ['curacion', 6], ['escudos', 6]] },
  { nombre: 'Tesoro', col: '#ff9ad8', b: 110, efs: [['botin', 3], ['grado_gema', 1], ['grado_pildora', 1], ['grado_aura', 1], ['runico', 3], ['grado_gema', 2], ['grado_pildora', 2], ['grado_aura', 2], ['botin', 5], ['grado_gema', 3], ['grado_pildora', 3], ['grado_aura', 3], ['runico', 5], ['piedra', 5], ['grado_gema', 3], ['grado_pildora', 3], ['grado_aura', 3], ['forja', 5], ['alm_runas', 9], ['alm_mat', 9], ['auto_cofres', 1]] },
  { nombre: 'Vínculo', col: '#c8a0ff', b: 100, efs: [['afinidad', 3], ['zancada', 3], ['descanso', 3], ['afinidad', 4], ['zancada', 5], ['descanso', 5], ['afinidad', 3], ['descanso', 7], ['auto_equipo', 1], ['auto_runas', 1]] },
];
// Antes de rehacer el árbol: lo gastado en el árbol antiguo se devuelve en oro y se regalan los desbloqueos que ya se tenían.
const NODOS_VIEJOS = NODOS.slice();
if (E.constV !== 2) {
  let vuelta = 0; for (const n of NODOS_VIEJOS) for (let l = 0; l < (E.arbol[n.id] || 0); l++) vuelta += Math.round(n.base * Math.pow(1.5, l));
  const nv = E.equipo.reduce((a, id) => a + (E.cr[id] ? E.cr[id].nivel : 0), 0), tenia = (k) => nv >= (NIV_DESB[k] || 99);
  E.mejoras = E.mejoras || {}; E.mejoras.vinculo = Math.max(E.mejoras.vinculo || 0, Math.min(2, E.equipo.length - 1));
  for (const k of ['hab', 'mapa', 'cubo', 'aldea', 'jardin', 'arcon']) if (tenia(k) || (k === 'jardin' && E.caja.length) || (k === 'arcon' && E.arcon.length)) E.mejoras['desb_' + k] = 1;

  if (E.inv.length > 30) E.mejoras.mochila = Math.max(E.mejoras.mochila || 0, Math.ceil((E.inv.length - 30) / 2));
  if (E.arcon.length > 30) E.mejoras.arconEsp = Math.max(E.mejoras.arconEsp || 0, Math.ceil((E.arcon.length - 30) / 2));
  E.arbol = {}; E.oro += vuelta; E.constV = 2; if (vuelta) setTimeout(() => aviso(`Constelaciones nuevas: te devolvemos ${fmt(vuelta)} oro del árbol anterior`, '#ffd36b'), 3000);
}
CIELO.forEach((R) => R.efs.forEach((e) => { if (e[0].startsWith('desb_')) e[0] = 'codicia'; })); // los menús se abren por nivel: las estrellas que los abrían dan oro
RAMAS.length = 0; NODOS.length = 1; // se queda el origen
CIELO.forEach((R, ri) => {
  R.ang = -Math.PI / 2 + (ri * 2 * Math.PI) / CIELO.length; RAMAS.push(R);
  let padre = 'origen', px = 0, py = 0, lad = null;
  R.efs.forEach(([ef, max], i) => {
    // Cada 4 estrellas: una sigue el camino, otra abre rama a la izquierda, otra continúa esa rama y otra abre rama a la derecha.
    const t = i % 4, base = t === 2 && lad ? lad : { id: padre, x: px, y: py }, a = R.ang + Math.sin(i * 0.9 + ri * 2) * 0.22 + [0, -1.0, -0.6, 1.0][t], dist = (t === 0 ? 72 : 62) + (hashTxt(ri + '-' + i) % 14); /* más separadas: los nombres no se pisan */
    const x = base.x + Math.cos(a) * dist, y = base.y + Math.sin(a) * dist, id = `c${ri}-${i}`, lado = t === 0 ? 0 : 1;
    const vk = ef === 'vinculo' ? (R.efs.slice(0, i).some(([e]) => e === 'vinculo') ? 3000 : 60) : 0; /* los huecos del equipo tienen precio propio: el 3.º Kizuna llega hacia el minuto 40-60 */
    // Precio: x2,35 por estrella hasta la 12.ª y x1,5 desde ahí (antes el final del Explorador y del Tesoro costaba miles de horas); las de 9 niveles suben x1,35 por nivel en vez de x2.
    NODOS.push({ id, ef, x, y, padre: base.id, max, base: vk || Math.round(R.b * Math.pow(2.35, Math.min(i, 12)) * Math.pow(1.5, Math.max(0, i - 12))), crec: max >= 9 ? 1.35 : undefined, rama: ri, _viejo: vk || Math.round(R.b * Math.pow(2.35, i)) });
    if (t === 0) { padre = id; px = x; py = y; } else if (t === 1) lad = { id, x, y };
  });
});
// Estrella eterna al final de cada constelación: hasta 200 niveles, +1 % de lo suyo por nivel. Da salida al oro sobrante.
const ETERNAS = [['zancada', 1 / 12, 'marcha'], ['codicia', 1 / 16, 'oro'], ['sabiduria', 1 / 16, 'experiencia'], ['fuerza', 1 / 10, 'daño'], ['vitalidad', 1 / 10, 'vida'], ['botin', 1 / 16, 'cofres'], ['afinidad', 1 / 20, 'amistad']]; // cada nivel: +0,5 %
CIELO.forEach((R, ri) => {
  const cadena = NODOS.filter((n) => n.rama === ri), ult = cadena.filter((n) => !cadena.some((q) => q.padre === n.id)).pop() || cadena[cadena.length - 1], id = 'eterna' + ri, ef = 'eterna_' + ri, [aQue, , txt] = ETERNAS[ri];
  NODOS.push({ id, ef, x: ult.x + Math.cos(R.ang) * 60, y: ult.y + Math.sin(R.ang) * 60, padre: ult.id, max: 200, base: 60000, crec: 1.13, rama: ri, eterna: true });
  if (!MEJORAS.some((m) => m.id === ef)) MEJORAS.push({ id: ef, nombre: 'Estrella eterna de ' + R.nombre, desc: `+0,5 % de ${txt} (hasta 200 niveles)`, max: 200 });
  TOTAL_MEJORA[ef] = (n) => `+${String(n / 2).replace('.', ',')} % de ${txt}`;
});
{ const base = mejArbol; mejArbol = function (id) { let t = base(id); ETERNAS.forEach(([q, k], ri) => { if (q === id) t += (E.arbol['eterna' + ri] || 0) * k; }); return t; }; }
/* Separar las estrellas que se pisan: cada una necesita hueco para el punto y su nombre (más ancho que alto). Se empujan de dos en dos hasta que ninguna invade el óvalo de otra; el Origen no se mueve. */
{ const RX = 66, RY = 40; for (let v = 0; v < 400; v++) { let mov = 0; for (let i = 0; i < NODOS.length; i++) for (let j = i + 1; j < NODOS.length; j++) { const A = NODOS[i], B = NODOS[j]; let dx = B.x - A.x, dy = B.y - A.y; if (!dx && !dy) { dx = 0.5; dy = 0.3; } const q = Math.hypot(dx / RX, dy / RY); if (q >= 1) continue; const k = (1 / q - 1) * 0.5 + 0.02, fa = A.id === 'origen' ? 0 : B.id === 'origen' ? 1 : 0.5; A.x -= dx * k * fa; A.y -= dy * k * fa; B.x += dx * k * (1 - fa); B.y += dy * k * (1 - fa); mov++; } if (!mov) break; } }
NODOS[0].base = 40; E.arbol.origen = 1;
if (E.costesV !== 2) { let vuelta = 0; for (const n of NODOS) { if (n._viejo == null) continue; for (let l = 0; l < (E.arbol[n.id] || 0); l++) vuelta += Math.round(n._viejo * Math.pow(2, l)) - Math.round(n.base * Math.pow(n.crec || 2, l)); }
  E.costesV = 2; if (vuelta > 0) { E.oro += vuelta; setTimeout(() => aviso(`Las estrellas caras han bajado de precio: te devolvemos ${fmt(vuelta)} oro`, '#ffd36b'), 3500); } } // lo comprado a precio antiguo se compensa // el origen viene encendido: desde él se abren las siete constelaciones

// ---------- qué se desbloquea aquí ----------
{ const prev = desbloqueada; desbloqueada = function (k) {
  if (k === 'equipo') return true; if (k === 'cria') return false;
  return nivDesb(k);
}; }
for (const k in NIV_DESB) REQ_TXT[k] = k === 'maz' ? 'al completar el acto 10 en Normal' : `al llegar a la fase ${Math.floor((NIV_DESB[k] - 1) / 20) + 1}-${(NIV_DESB[k] - 1) % 20 + 1}`;

// Cofres automáticos: si está desbloqueado y activado, se abre uno cada segundo y medio.
setInterval(() => { if (mej('auto_cofres') > 0 && E.autoCofres !== false && (E.cofresP || []).length && Date.now() > (S._abriendo || 0)) { abrirObjeto(E.cofresP.shift()); if (typeof contar === 'function') contar('cofres'); pintarCofres(); sucio = true; } }, 1500);
// Runas automáticas: solo si la estrella está comprada.
setInterval(() => { E.autoHab = mej('auto_runas') > 0; E.autoEq = mej('auto_equipo') > 0; E.autoCofres = mej('auto_cofres') > 0; }, 500); // los automáticos van solos en cuanto tienes su estrella (y no se quitan)

// ---------- recolocar estrellas: se apagan todas y se devuelve el 90 % del oro, para repartirlas de otra forma ----------
const oroEnEstrellas = () => NODOS.reduce((t, n) => { if (n.id === 'origen') return t; for (let l = 0; l < nivelNodo(n); l++) t += Math.round(n.base * Math.pow(n.crec || 2, l)); return t; }, 0);
function recolocarEstrellas() {
  const v = Math.round(oroEnEstrellas() * 0.9); if (!v) return;
  E.arbol = { origen: 1 }; E.oro += v; verStats++;
  while (E.equipo.length > huecosEquipo()) E.caja.push(E.equipo.pop()); // si se apagan los huecos, los que sobran van al jardín
  if (typeof cambioEquipo !== 'undefined') cambioEquipo = null; // el selector del almacén se cierra
  let vendidos = 0, oroV = 0; for (const [L, cap] of [[E.arcon, capArcon()], [E.inv, huecosMochila()]]) { if (L.length <= cap) continue; L.sort((a, b) => b.r - a.r || b.poder - a.poder); for (const it of L.splice(cap)) { if (L === E.arcon && E.inv.length < huecosMochila()) { E.inv.push(it); continue; } oroV += valorVenta(it); vendidos++; } } // lo que ya no cabe (la mochila y el arcón encogen) pasa a la mochila o se vende, en vez de quedarse invisible
  E.oro += oroV; aviso(`Estrellas apagadas: +${fmt(v + oroV)} oro` + (vendidos ? (vendidos === 1 ? ' (1 objeto no cabía y se ha vendido)' : ` (${vendidos} objetos no cabían y se han vendido)`) : ''), '#ffd36b'); sucio = true;
}
let confirmaRecolocar = 0;
// ---------- pestaña Mejoras: el cielo, la estrella elegida, los automáticos y la lista de bonos ----------
let verBonos = false; // la lista de bonos va plegada para que el menú se vea entero
{ const cieloBase = pMejoras; pMejoras = function () {
  const [, cv] = cieloBase(), n = NODOS.find((q) => q.id === nodoArbol) || NODOS[0], m = MEJORAS.find((x) => x.id === n.ef), lv = nivelNodo(n), tope = lv >= n.max, ab = abiertoNodo(n), coste = costeNodo(n), R = RAMAS[n.rama];
  const info = h('div', { class: 'info-estrella' + (tope ? ' llena' : '') },
    h('div', { class: 'ie-cab' }, h('b', { style: R ? `color:${R.col}` : '' }, n.rama < 0 ? 'Origen' : m.nombre), h('span', { class: 'ie-rama' }, R ? R.nombre : 'Centro del cielo')),
    h('div', { class: 'ie-desc' }, n.rama < 0 ? 'El inicio del cielo: +8 % de oro' : m.desc + (n.max > 1 ? ' (por nivel)' : '')),
    h('div', { class: 'ie-niv' }, Array.from({ length: n.max }, (_, i) => h('i', { class: i < lv ? 'on' : '' }))),
    h('div', { class: 'ie-coste' + (ab && !tope && E.oro >= coste ? ' puede' : '') }, tope ? 'Completa' : !ab ? 'Enciende antes la estrella anterior' : `Doble toque para subir · ${fmt(coste)} oro`)); // se sube solo con doble toque en la estrella
  const autos = [['auto_runas', 'autoHab', 'Usar runas solo'], ['auto_cofres', 'autoCofres', 'Abrir cofres solo']].filter(([id]) => mej(id) > 0);
  const bonos = [...new Set(NODOS.map((q) => q.ef))].filter((id) => mej(id) > 0).map((id) => { const mm = MEJORAS.find((x) => x.id === id), t = TOTAL_MEJORA[id]; return h('div', { class: 'bono' }, h('span', null, mm ? mm.nombre : id), h('b', null, t ? String(t(mej(id))).replace(/\d+\.\d+/g, (x) => String(Math.round(x * 10) / 10).replace('.', ',')) : '✓') /* con estrellas eternas salían cifras como 15.499999999999998 */); });
  const on = (k) => E[k] !== false && (k !== 'autoHab' || E.autoHab);
  const chips = h('div', { class: 'chips-cielo' },
    oroEnEstrellas() ? h('button', { class: Date.now() < confirmaRecolocar ? 'activo' : '', onclick: () => { if (Date.now() < confirmaRecolocar) { confirmaRecolocar = 0; recolocarEstrellas(); } else { confirmaRecolocar = Date.now() + 4000; aviso('Toca otra vez para apagar todas las estrellas (recuperas el 90 % del oro)', '#ffd36b'); } pintarPanel(); } }, Date.now() < confirmaRecolocar ? '¿Seguro?' : 'Apagar estrellas') : null,
    bonos.length ? h('button', { class: verBonos ? 'activo' : '', onclick: () => { verBonos = !verBonos; pintarPanel(); } }, `Puntos (${bonos.length})`) : null);
  if (window.MOVIL) { // todo dentro del cielo: chips arriba, la estrella elegida abajo y los bonos encima si se piden
    info.classList.add('integrada'); 
    return [h('div', { class: 'cielo-lleno' }, cv, chips, verBonos && bonos.length ? h('div', { class: 'bonos flotan' }, bonos) : null, info)];
  }
  return [h('div', { class: 'cab-const' }, h('b', null, 'Constelaciones'), h('small', { class: 'tenue' }, 'Arrastra · rueda para acercar')), cv, info, chips,
    h('h3', null, 'Bonos conseguidos'), bonos.length ? h('div', { class: 'bonos' }, bonos) : h('p', { class: 'tenue mini' }, 'Aún no has encendido ninguna estrella.')].filter(Boolean);
}; }
