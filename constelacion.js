// Constelaciones: todo el progreso pasa por aquí. Sin ellas solo hay lo básico (1 Kizuna, 30 huecos, objetos comunes...).
// Ocho constelaciones salen del origen y cada una sirve para UNA cosa; de su primera estrella salen caminos y cada camino sube un solo bono, que no se repite en ninguna otra.

// ---------- mejoras nuevas (las demás ya existen en datos.js) ----------
const NUEVAS = [
  ['oro_bicho', 'Oro de enemigos', '+15 % de oro por cada enemigo'], ['oro_jefe', 'Oro de jefes', '+20 % de oro por cada jefe'],
  ['oro_fase', 'Oro de fases', '+15 % de oro al superar una fase'], ['oro_acto', 'Oro de actos', '+25 % de oro al completar un acto'],
  ['exp_bicho', 'Exp. de enemigos', '+15 % de experiencia por cada enemigo'], ['exp_jefe', 'Exp. de jefes', '+20 % de experiencia por cada jefe'],
  ['exp_fase', 'Exp. de fases', '+15 % de experiencia al superar una fase'], ['exp_acto', 'Exp. de actos', '+25 % de experiencia al completar un acto'],
  ['grado_gema', 'Armas y armaduras', '+1 grado máximo de las armas, escudos, cascos, armaduras, guantes y botas que caen'], ['grado_pildora', 'Anillos', '+1 grado máximo de los anillos que caen'],
  ['grado_aura', 'Colgantes', '+1 grado máximo de los colgantes que caen'], ['forja', 'Forja', '−6 % al coste de mejorar objetos en el Cubo'],
  ['mochila', 'Mochila', '+6 huecos de mochila: una fila entera (hasta 120)'], ['arconEsp', 'Huecos de arcón', '+6 huecos por página del arcón (hasta 120) y más sitio para sus runas y materiales'],
  ['arconPest', 'Pestañas de arcón', '+1 pestaña en el arcón (hasta 5 extra)'],
  ['auto_runas', 'Runas automáticas', 'Las runas que caen suben solas las habilidades'], ['auto_equipo', 'Equipo automático', 'Los objetos mejores se equipan solos'], ['auto_cofres', 'Cofres automáticos', 'Los cofres se abren solos'],
  ['union', 'Unión', '+1 % de daño y de vida por cada compañero que luche a su lado'],
  ['descanso', 'Descanso', '+15 % de lo que ganas sin jugar'], ['alm_runas', 'Almacén de runas', 'Guarda más runas'], ['alm_mat', 'Almacén de materiales', 'Guarda más materiales, piedras e incubadoras'],
];
for (const [id, nombre, desc] of NUEVAS) if (!MEJORAS.some((m) => m.id === id)) MEJORAS.push({ id, nombre, desc, max: 99 });
// Las mismas palabras que en la ficha del Kizuna (Daño, Vida, Resistencia, Crítico, Velocidad).
{ const pon = { fuerza: ['Daño', '+5 % de daño'], critico: ['Crítico', '+1 % de golpes críticos'], reflejos: ['Velocidad', '+3 % de velocidad de ataque'], cazador: ['Daño a jefes', '+5 % de daño a los jefes'], zancada: ['Marcha', '+6 % de velocidad al caminar entre combates'], afinidad: ['Amistad', '+10 % de amistad en el jardín'], vinculo: ['Hueco de equipo', 'Un Kizuna más en el equipo (2.º y 3.º)'], vitalidad: ['Vida', '+5 % de vida'], coraza: ['Resistencia', '+5 % de resistencia'], curacion: ['Curación', '+6 % a las curas'], escudos: ['Escudos', '+6 % a los escudos'],
  codicia: ['Todo el oro', '+8 % de oro de enemigos, de jefes y sin jugar'], sabiduria: ['Toda la exp.', '+8 % de experiencia de enemigos, de jefes y sin jugar'], botin: ['Más cofres', '+8 % de cofres de los enemigos'], runico: ['Más runas', '+8 % de runas'], piedra: ['Piedras', '+10 % de piedras de evolución de los jefes'] };
  for (const m of MEJORAS) if (pon[m.id]) [m.nombre, m.desc] = pon[m.id]; }
// Lo que da cada nivel, en corto: va escrito en el cielo debajo de cada estrella.
const CORTO_MEJORA = { vinculo: '+1 Kizuna', union: '+1 % por amigo', afinidad: '+10 % amistad', piedra: '+10 % piedras', runico: '+8 % runas', fuerza: '+5 % daño', critico: '+1 % crítico', reflejos: '+3 % velocidad', cazador: '+5 % daño',
  vitalidad: '+5 % vida', coraza: '+5 % resistencia', curacion: '+6 % curas', escudos: '+6 % escudos', exp_bicho: '+15 % exp', exp_jefe: '+20 % exp', exp_fase: '+15 % exp', exp_acto: '+25 % exp', sabiduria: '+8 % exp',
  oro_bicho: '+15 % oro', oro_jefe: '+20 % oro', oro_fase: '+15 % oro', oro_acto: '+25 % oro', codicia: '+8 % oro', botin: '+8 % cofres', grado_gema: '+1 grado', grado_pildora: '+1 grado', grado_aura: '+1 grado', forja: '−6 % coste',
  mochila: '+6 huecos', arconEsp: '+6 huecos', arconPest: '+1 pestaña', alm_mat: '+60 huecos', alm_runas: '+30 huecos', zancada: '+6 % marcha', descanso: '+15 % sin jugar', auto_runas: 'suben solas', auto_equipo: 'se ponen solos', auto_cofres: 'se abren solos' };
// Total que da una mejora con n niveles (para la lista de bonos).
const TOTAL_MEJORA = {
  alm_runas: (n) => `${40 + 30 * n} runas`, alm_mat: (n) => `${n ? 60 + 60 * (n - 1) : 30} de cada material`,
  union: (n) => `+${n} % de daño y vida por compañero`, fuerza: (n) => `+${5 * n} % de daño`, vitalidad: (n) => `+${5 * n} % de vida`, coraza: (n) => `+${5 * n} % de resistencia`, reflejos: (n) => `+${3 * n} % de velocidad`,
  critico: (n) => `+${n} % de crítico`, cazador: (n) => `+${5 * n} % de daño a jefes`, curacion: (n) => `+${6 * n} % a las curas`, escudos: (n) => `+${6 * n} % a los escudos`,
  codicia: (n) => `+${8 * n} % de oro`, sabiduria: (n) => `+${8 * n} % de exp`, oro_bicho: (n) => `+${15 * n} % de oro por enemigo`, oro_jefe: (n) => `+${20 * n} % de oro por jefe`,
  oro_fase: (n) => `+${15 * n} % de oro por fase`, oro_acto: (n) => `+${25 * n} % de oro por acto`, exp_bicho: (n) => `+${15 * n} % de exp por enemigo`, exp_jefe: (n) => `+${20 * n} % de exp por jefe`,
  exp_fase: (n) => `+${15 * n} % de exp por fase`, exp_acto: (n) => `+${25 * n} % de exp por acto`, botin: (n) => `+${8 * n} % de cofres`, runico: (n) => `+${8 * n} % de runas`,
  piedra: (n) => `+${10 * n} % de piedras`, forja: (n) => `−${6 * n} % al mejorar objetos`, afinidad: (n) => `+${10 * n} % de amistad`, zancada: (n) => `+${6 * n} % de marcha`,
  descanso: (n) => `+${15 * n} % sin jugar`, grado_gema: (n) => `Armas y armaduras hasta ${RAREZAS[Math.min(9, n)].nombre.toLowerCase()}`, grado_pildora: (n) => `Anillos hasta ${RAREZAS[Math.min(9, n)].nombre.toLowerCase()}`,
  grado_aura: (n) => `Colgantes hasta ${RAREZAS[Math.min(9, n)].nombre.toLowerCase()}`, mochila: (n) => `${30 + 6 * Math.min(15, n)} huecos de mochila`, arconEsp: (n) => `${30 + 6 * Math.min(15, n)} huecos por página del arcón`,
  arconPest: (n) => `${1 + Math.min(5, n)} ${n ? 'pestañas' : 'pestaña'} de arcón`, vinculo: (n) => `${1 + Math.min(2, n)} Kizuna en el equipo`,
};
for (const k in TOTAL_MEJORA) { const f = TOTAL_MEJORA[k]; TOTAL_MEJORA[k] = (n) => String(f(n)).replace(/\d+\.\d+/g, (x) => String(Math.round(parseFloat(x) * 10) / 10).replace('.', ',')); } // las estrellas eternas suman fracciones: «+1,5 %» y no «+1.5000000000000002 %»

// ---------- el cielo: 8 constelaciones ----------
// Cada camino: estrellas [mejora, niveles, precio del primer nivel, cuánto se encarece cada nivel (x2 si no se dice)]. El primer camino empieza en la puerta de la constelación y los demás salen de ella.
// eterna: [mejora, parte de un nivel que da cada uno, texto, camino al que cierra, precio].
const CIELO = [
  { nombre: 'Vínculo', para: 'tu equipo', col: '#c8a0ff', eterna: ['afinidad', 1 / 20, 'amistad', 1, 80000], caminos: [
    [['vinculo', 1, 60], ['vinculo', 1, 3000]], /* los huecos del equipo: el 3.º Kizuna llega hacia el minuto 40-60; sigue con Unión */
    [['afinidad', 3, 100], ['afinidad', 4, 1300], ['afinidad', 3, 16800]],
    [['runico', 2, 600], ['runico', 3, 20000], ['runico', 3, 1500000]],
    [['piedra', 1, 900], ['piedra', 2, 30000], ['piedra', 2, 1500000]]] },
  { nombre: 'Guerrero', para: 'más daño', col: '#ff7a6a', eterna: ['fuerza', 1 / 10, 'daño', 0, 60000], caminos: [
    [['fuerza', 3, 90], ['fuerza', 5, 2750], ['fuerza', 5, 83700], ['fuerza', 7, 2550000]],
    [['critico', 2, 210], ['critico', 3, 6450], ['critico', 5, 197000], ['critico', 5, 3830000]],
    [['reflejos', 2, 500], ['reflejos', 3, 15200], ['reflejos', 4, 462000]],
    [['cazador', 3, 1170], ['cazador', 5, 35600], ['cazador', 5, 1090000]]] },
  { nombre: 'Guardián', para: 'más aguante', col: '#6fb4ff', eterna: ['vitalidad', 1 / 10, 'vida', 0, 100000], caminos: [
    [['vitalidad', 3, 90], ['vitalidad', 5, 2750], ['vitalidad', 7, 83700]],
    [['coraza', 3, 210], ['coraza', 5, 6450], ['coraza', 7, 197000]],
    [['curacion', 3, 500], ['curacion', 5, 15200], ['curacion', 6, 462000]],
    [['escudos', 3, 1170], ['escudos', 5, 35600], ['escudos', 6, 1090000]]] },
  { nombre: 'Sabio', para: 'más experiencia', col: '#8ff08a', eterna: ['sabiduria', 1 / 16, 'experiencia', 2, 60000], caminos: [
    [['exp_bicho', 3, 70], ['exp_bicho', 5, 5020]],
    [['exp_fase', 3, 165], ['exp_acto', 3, 2140], ['exp_fase', 5, 11800], ['exp_acto', 5, 153000]],
    [['sabiduria', 3, 390], ['sabiduria', 5, 27700], ['sabiduria', 7, 360000]],
    [['exp_jefe', 3, 910], ['exp_jefe', 5, 65100]]] },
  { nombre: 'Fortuna', para: 'más oro', col: '#ffd84a', eterna: ['codicia', 1 / 16, 'oro', 2, 60000], caminos: [
    [['oro_bicho', 3, 70], ['oro_bicho', 5, 5020]],
    [['oro_fase', 3, 165], ['oro_acto', 3, 2140], ['oro_fase', 5, 11800], ['oro_acto', 5, 153000]],
    [['codicia', 4, 140], ['codicia', 5, 4300], ['codicia', 6, 45000], ['codicia', 7, 250000]], /* aquí están también los siete niveles de oro que había sueltos en Explorador */
    [['oro_jefe', 3, 910], ['oro_jefe', 5, 65100]]] },
  { nombre: 'Tesoro', para: 'mejores objetos', col: '#ff8fd0', eterna: ['botin', 1 / 16, 'cofres', 0, 250000], caminos: [
    [['botin', 3, 110], ['botin', 5, 102000]],
    [['grado_gema', 1, 260], ['grado_gema', 2, 7880], ['grado_gema', 3, 240000], ['grado_gema', 3, 7020000]],
    [['grado_pildora', 1, 610], ['grado_pildora', 2, 18500], ['grado_pildora', 3, 565000], ['grado_pildora', 3, 10500000]],
    [['grado_aura', 1, 1430], ['grado_aura', 2, 43500], ['grado_aura', 3, 1330000], ['grado_aura', 3, 15800000]],
    [['forja', 2, 2000], ['forja', 3, 600000]]] },
  { nombre: 'Almacén', para: 'más sitio', col: '#5fe6d6', caminos: [
    [['mochila', 2, 120], ['mochila', 3, 2500], ['mochila', 3, 90000], ['mochila', 2, 3000000]],
    [['alm_runas', 1, 330], ['alm_runas', 3, 120000], ['alm_runas', 6, 4000000, 1.35]],
    [['alm_mat', 1, 1800], ['alm_mat', 3, 250000], ['alm_mat', 7, 6000000, 1.35]],
    [['arconEsp', 3, 4000], ['arconPest', 2, 60000], ['arconEsp', 4, 600000], ['arconPest', 3, 5000000], ['arconEsp', 3, 29000000]]] },
  { nombre: 'Explorador', para: 'más rápido y solo', col: '#ffa050', eterna: ['zancada', 1 / 12, 'marcha', 0, 120000], caminos: [
    [['zancada', 3, 100], ['zancada', 5, 3050]],
    [['descanso', 3, 550], ['descanso', 5, 7170], ['descanso', 7, 39600]],
    [['auto_equipo', 1, 93000], ['auto_runas', 1, 219000], ['auto_cofres', 1, 80000000]]] },
];
// Los caminos se alargan: cada estrella de varios niveles se reparte en dos seguidas (cada nivel cuesta lo mismo que antes) y al final de casi todos hay estrellas nuevas, las más caras. Los que acaban en una estrella eterna no crecen más: la eterna es su final.
const CAMINOS_V3 = CIELO.map((R) => R.caminos.map((c) => c.slice()));
const MAS_LEJOS = [
  { 0: [['union', 3, 45000], ['union', 4, 1500000], ['union', 3, 60000000]], 2: [['runico', 3, 60000000]], 3: [['piedra', 3, 40000000]] },
  { 1: [['critico', 4, 120000000]], 2: [['reflejos', 3, 12000000], ['reflejos', 3, 350000000]], 3: [['cazador', 6, 33000000]] },
  { 1: [['coraza', 6, 25000000]], 2: [['curacion', 5, 45000000]], 3: [['escudos', 5, 90000000]] },
  { 0: [['exp_bicho', 3, 900000], ['exp_bicho', 4, 40000000]], 1: [['exp_fase', 3, 5000000], ['exp_acto', 3, 70000000]], 3: [['exp_jefe', 3, 4500000], ['exp_jefe', 3, 300000000]] },
  { 0: [['oro_bicho', 3, 900000], ['oro_bicho', 4, 40000000]], 1: [['oro_fase', 3, 5000000], ['oro_acto', 3, 70000000]], 3: [['oro_jefe', 3, 4500000], ['oro_jefe', 3, 300000000]] },
  { 4: [['forja', 3, 40000000]] },
  { 0: [['mochila', 5, 60000000]], 1: [['alm_runas', 6, 80000000, 1.35]], 2: [['alm_mat', 6, 120000000, 1.35]], 3: [['arconEsp', 5, 250000000]] },
  { 1: [['descanso', 4, 8000000]] },
];
CIELO.forEach((R, ri) => { R.caminos = R.caminos.map((c, ci) => [...c, ...(MAS_LEJOS[ri][ci] || [])].flatMap(([ef, max, base, crec]) => { if (max < 2) return [[ef, max, base, crec]]; const a = Math.ceil(max / 2); return [[ef, a, base, crec], [ef, max - a, Math.round(base * Math.pow(crec || 2, a)), crec]]; })); });
// El cielo anterior (constV 2), solo para pasar las partidas: mejoras y niveles de cada estrella «c<rama>-<puesto>».
const CIELO_V2 = [
  { b: 60, efs: [['vinculo', 1], ['desb_hab', 1], ['alm_runas', 1], ['mochila', 2], ['alm_mat', 1], ['desb_cubo', 1], ['vinculo', 1], ['desb_jardin', 1], ['desb_mapa', 1], ['desb_maz', 1], ['desb_arcon', 1], ['arconEsp', 3], ['mochila', 3], ['arconPest', 2], ['alm_mat', 1], ['arconEsp', 4], ['mochila', 3], ['desb_aldea', 1], ['arconPest', 3], ['arconEsp', 3], ['mochila', 2]] },
  { b: 70, efs: [['oro_bicho', 3], ['oro_fase', 3], ['codicia', 3], ['oro_jefe', 3], ['oro_acto', 3], ['oro_bicho', 5], ['oro_fase', 5], ['codicia', 5], ['oro_jefe', 5], ['oro_acto', 5], ['codicia', 7]] },
  { b: 70, efs: [['exp_bicho', 3], ['exp_fase', 3], ['sabiduria', 3], ['exp_jefe', 3], ['exp_acto', 3], ['exp_bicho', 5], ['exp_fase', 5], ['sabiduria', 5], ['exp_jefe', 5], ['exp_acto', 5], ['sabiduria', 7]] },
  { b: 90, efs: [['fuerza', 3], ['critico', 2], ['reflejos', 2], ['cazador', 3], ['fuerza', 5], ['critico', 3], ['reflejos', 3], ['cazador', 5], ['fuerza', 5], ['critico', 5], ['reflejos', 4], ['cazador', 5], ['fuerza', 7], ['critico', 5]] },
  { b: 90, efs: [['vitalidad', 3], ['coraza', 3], ['curacion', 3], ['escudos', 3], ['vitalidad', 5], ['coraza', 5], ['curacion', 5], ['escudos', 5], ['vitalidad', 7], ['coraza', 7], ['curacion', 6], ['escudos', 6]] },
  { b: 110, efs: [['botin', 3], ['grado_gema', 1], ['grado_pildora', 1], ['grado_aura', 1], ['runico', 3], ['grado_gema', 2], ['grado_pildora', 2], ['grado_aura', 2], ['botin', 5], ['grado_gema', 3], ['grado_pildora', 3], ['grado_aura', 3], ['runico', 5], ['piedra', 5], ['grado_gema', 3], ['grado_pildora', 3], ['grado_aura', 3], ['forja', 5], ['alm_runas', 9], ['alm_mat', 9], ['auto_cofres', 1]] },
  { b: 100, efs: [['afinidad', 3], ['zancada', 3], ['descanso', 3], ['afinidad', 4], ['zancada', 5], ['descanso', 5], ['afinidad', 3], ['descanso', 7], ['auto_equipo', 1], ['auto_runas', 1]] },
];
// ---------- partidas anteriores (1): del árbol más antiguo se devuelve en oro lo gastado y se regalan los desbloqueos que ya se tenían ----------
const NODOS_VIEJOS = NODOS.slice(), arbolV2 = E.constV === 2 ? E.arbol : null;
if (E.constV !== 2 && E.constV !== 3 && E.constV !== 4) {
  let vuelta = 0; for (const n of NODOS_VIEJOS) for (let l = 0; l < (E.arbol[n.id] || 0); l++) vuelta += Math.round(n.base * Math.pow(1.5, l));
  const nv = E.equipo.reduce((a, id) => a + (E.cr[id] ? E.cr[id].nivel : 0), 0), tenia = (k) => nv >= (NIV_DESB[k] || 99);
  E.mejoras = E.mejoras || {}; E.mejoras.vinculo = Math.max(E.mejoras.vinculo || 0, Math.min(2, E.equipo.length - 1));
  for (const k of ['hab', 'mapa', 'cubo', 'aldea', 'jardin', 'arcon']) if (tenia(k) || (k === 'jardin' && E.caja.length) || (k === 'arcon' && E.arcon.length)) E.mejoras['desb_' + k] = 1;

  if (E.inv.length > 30) E.mejoras.mochila = Math.max(E.mejoras.mochila || 0, Math.ceil((E.inv.length - 30) / 6));
  if (E.arcon.length > 30) E.mejoras.arconEsp = Math.max(E.mejoras.arconEsp || 0, Math.ceil((E.arcon.length - 30) / 6));
  E.arbol = {}; E.oro += vuelta; if (vuelta) setTimeout(() => aviso(`Constelaciones nuevas: te devolvemos ${fmt(vuelta)} oro del árbol anterior`, '#ffd36b'), 3000);
}
// ---------- colocar las estrellas ----------
// La puerta de cada constelación va pegada al Origen y sus caminos se abren en carriles dentro de su trozo de cielo; los carriles vecinos van a medio paso para que los nombres no se pisen.
RAMAS.length = 0; NODOS.length = 1; // se queda el origen
const TROZO = (2 * Math.PI) / CIELO.length;
CIELO.forEach((R, ri) => {
  R.ang = -Math.PI / 2 + ri * TROZO; RAMAS.push(R);
  const nc = R.caminos.length, carriles = nc === 3 ? [1, 0, 2] : nc === 4 ? [1, 2, 0, 3] : [2, 1, 3, 0, 4], puerta = `k${ri}-0-0`;
  const sitio = (ci, k) => { const c = carriles[ci], a = R.ang + ((c - (nc - 1) / 2) * TROZO * 0.94) / nc, r = 166 + k * 70 + (c % 2 ? 35 : 0), g = a + 0.15 * Math.sin((r - 88) / 190); /* todos los caminos giran igual a la misma distancia: el cielo hace una curva suave y ninguno se cruza con otro */ return { x: Math.cos(g) * r, y: Math.sin(g) * r }; };
  R.caminos.forEach((cam, ci) => {
    let padre = ci ? puerta : 'origen';
    cam.forEach(([ef, max, base, crec], i) => {
      const id = `k${ri}-${ci}-${i}`, p = !ci && !i ? { x: Math.cos(R.ang) * 88, y: Math.sin(R.ang) * 88 } : sitio(ci, ci ? i : i - 1);
      NODOS.push({ id, ef, x: p.x, y: p.y, padre, max, base, crec, rama: ri, camino: ci, puesto: i }); padre = id;
    });
  });
  // Estrella eterna al final de un camino: hasta 200 niveles, +0,5 % de lo suyo por nivel. Da salida al oro sobrante.
  if (R.eterna) {
    const [da, , txt, ci, base] = R.eterna, n = R.caminos[ci].length, p = sitio(ci, ci ? n : n - 1), ef = 'eterna_' + ri;
    NODOS.push({ id: 'eterna-' + da, ef, da, x: p.x, y: p.y, padre: `k${ri}-${ci}-${n - 1}`, max: 200, base, crec: 1.13, rama: ri, camino: ci, puesto: n, eterna: true });
    if (!MEJORAS.some((m) => m.id === ef)) MEJORAS.push({ id: ef, nombre: 'Estrella eterna de ' + txt, desc: `+0,5 % de ${txt}`, max: 200 });
    CORTO_MEJORA[ef] = `+0,5 % ${txt}`; TOTAL_MEJORA[ef] = (n) => `+${String(n / 2).replace('.', ',')} % de ${txt}`;
  }
});
{ const base = mejArbol; mejArbol = function (id) { let t = base(id); CIELO.forEach((R) => { if (R.eterna && R.eterna[0] === id) t += (E.arbol['eterna-' + id] || 0) * R.eterna[1]; }); return t; }; }
/* Separar las estrellas que se pisan: cada una necesita hueco para el punto y su nombre (más ancho que alto). Se empujan de dos en dos hasta que ninguna invade el óvalo de otra; el Origen y las puertas no se mueven. */
{ const RX = 66, RY = 42, fija = (n) => n.id === 'origen' || n.padre === 'origen'; for (let v = 0; v < 400; v++) { let mov = 0; for (let i = 0; i < NODOS.length; i++) for (let j = i + 1; j < NODOS.length; j++) { const A = NODOS[i], B = NODOS[j]; let dx = B.x - A.x, dy = B.y - A.y; if (!dx && !dy) { dx = 0.5; dy = 0.3; } const q = Math.hypot(dx / RX, dy / RY); if (q >= 1 || (fija(A) && fija(B))) continue; const k = (1 / q - 1) * 0.5 + 0.02, fa = fija(A) ? 0 : fija(B) ? 1 : 0.5; A.x -= dx * k * fa; A.y -= dy * k * fa; B.x += dx * k * (1 - fa); B.y += dy * k * (1 - fa); mov++; } if (!mov) break; } }
NODOS[0].base = 40; E.arbol.origen = 1; // el origen viene encendido: desde él se abren las ocho constelaciones
// ---------- partidas anteriores (2): del cielo de siete constelaciones, cada mejora conserva sus niveles en las estrellas nuevas que la dan ----------
if (arbolV2) {
  const quedan = {}, nuevo = { origen: 1 }; let vuelta = 0;
  CIELO_V2.forEach((R, ri) => R.efs.forEach(([ef, max], i) => {
    const lv = Math.min(max, arbolV2[`c${ri}-${i}`] || 0), k = ef.startsWith('desb_') ? 'codicia' : ef; if (!lv) return; quedan[k] = (quedan[k] || 0) + lv;
    if (E.costesV !== 2 && ef !== 'vinculo') for (let l = 0; l < lv; l++) vuelta += Math.round(R.b * Math.pow(2.35, i) * Math.pow(2, l)) - Math.round(R.b * Math.pow(2.35, Math.min(i, 12)) * Math.pow(1.5, Math.max(0, i - 12)) * Math.pow(max >= 9 ? 1.35 : 2, l)); // quien compró a los precios de antes recupera la diferencia
  }));
  for (const n of NODOS) if (n.id !== 'origen' && !n.eterna) { const q = Math.min(n.max, quedan[n.ef] || 0); if (q) { nuevo[n.id] = q; quedan[n.ef] -= q; } }
  ['zancada', 'codicia', 'sabiduria', 'fuerza', 'vitalidad', 'botin', 'afinidad'].forEach((ef, ri) => { if (arbolV2['eterna' + ri]) nuevo['eterna-' + ef] = arbolV2['eterna' + ri]; });
  E.arbol = nuevo; if (vuelta > 0) E.oro += Math.round(vuelta);
  setTimeout(() => aviso('Constelaciones nuevas: cada una sirve para una cosa. Conservas todo lo que tenías', '#ffd36b'), 3500);
}
/* Del cielo corto (3) al largo (4): cada bono conserva sus niveles, repartidos desde el principio de su camino. */
if (E.constV === 3) {
  const quedan = {}, nuevo = { origen: 1 }; CAMINOS_V3.forEach((R, ri) => R.forEach((cam, ci) => cam.forEach(([ef, max], i) => { const lv = Math.min(max, E.arbol[`k${ri}-${ci}-${i}`] || 0); if (lv) quedan[ef] = (quedan[ef] || 0) + lv; })));
  for (const n of NODOS) if (n.id !== 'origen') { if (n.eterna) { if (E.arbol[n.id]) nuevo[n.id] = E.arbol[n.id]; continue; } const q = Math.min(n.max, quedan[n.ef] || 0); if (q) { nuevo[n.id] = q; quedan[n.ef] -= q; } }
  E.arbol = nuevo;
}
const RADIO_CIELO = Math.max(...NODOS.map((n) => Math.hypot(n.x, n.y))), ZOOM_TODO = Math.max(0.14, Math.min(0.5, 172 / RADIO_CIELO)); // con este zoom se ve el cielo entero
E.constV = 4; E.costesV = 2;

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
  while (E.equipo.length > huecosEquipo()) E.caja.unshift(E.equipo.pop()); // si se apagan los huecos, los que sobran van al jardín, los primeros: al volver a encenderlos entran ellos y no otros
  if (typeof cambioEquipo !== 'undefined') cambioEquipo = null; // el selector del almacén se cierra
  /* Nada se vende al resetear: lo que ya no cabe en el arcón pasa a la mochila (que enseña todo lo que lleva, aunque pase de su tope) y para las runas y los materiales hay diez minutos (progreso.js). Antes se vendía en el acto, también lo protegido con el candado. */
  if (E.arcon.length > capArcon()) { E.arcon.sort((a, b) => (b.fijo || 0) - (a.fijo || 0) || b.r - a.r || b.poder - a.poder); E.inv.push(...E.arcon.splice(capArcon())); }
  E.sinVender = Date.now() + 600000; const lleno = E.inv.length > huecosMochila() || Object.values(E.runas).reduce((a, b) => a + b, 0) > capRunas() || Object.values(E.materiales).some((x) => x > capMat()) || Object.values(E.piedras).some((x) => x > capPiedras());
  aviso(`Puntos reseteados: +${fmt(v)} oro` + (lleno ? '. Enciende pronto el Almacén: lo que no quepa se irá vendiendo' : ''), '#ffd36b'); sucio = true;
}
let confirmaRecolocar = 0;
// ---------- pestaña Mejoras: el cielo, la guía de constelaciones o la estrella elegida, y la lista de bonos ----------
let verBonos = false; // la lista de bonos va plegada para que el menú se vea entero
// Con el cielo entero a la vista, tocar el nombre de una constelación lleva a ella.
function irAConstelacion(ri) { const p = NODOS.find((q) => q.id === `k${ri}-0-0`), a = RAMAS[ri].ang; nodoArbol = p.id; arbolZoom = 1.2; arbolCam = { x: p.x + Math.cos(a) * 80, y: p.y + Math.sin(a) * 80 + (window.MOVIL ? 30 : 0) }; pintarPanel(); }
function llevaConstelacion(ri) { let v = 0, t = 0; for (const q of NODOS) if (q.rama === ri && !q.eterna) { v += nivelNodo(q); t += q.max; } return `${v}/${t}`; }
{ const cieloBase = pMejoras; pMejoras = function () {
  const [, cv] = cieloBase(), n = NODOS.find((q) => q.id === nodoArbol) || NODOS[0], m = MEJORAS.find((x) => x.id === n.ef), lv = nivelNodo(n), tope = lv >= n.max, ab = abiertoNodo(n), coste = costeNodo(n), R = RAMAS[n.rama];
  const total = (k) => (TOTAL_MEJORA[n.ef] ? TOTAL_MEJORA[n.ef](mej(n.ef) + k) : ''); // lo que llevas de ese bono y lo que tendrás con un nivel más
  const info = n.rama < 0
    ? h('div', { class: 'info-estrella' }, h('div', { class: 'ie-desc' }, arbolZoom < 0.8 ? 'Cada constelación sirve para una cosa. Toca su nombre para ir a ella.' : 'Cada constelación sirve para una cosa. ' + (window.MOVIL && NODOS.some((q) => q.rama >= 0 && abiertoNodo(q) && nivelNodo(q) < q.max && E.oro >= costeNodo(q)) ? 'Con tu oro ya puedes encender las del aro dorado: dales dos toques.' : 'Toca una estrella para ver qué da.')))
    : h('div', { class: 'info-estrella' + (tope ? ' llena' : '') },
      h('div', { class: 'ie-cab' }, h('b', { style: `color:${R.col}` }, m.nombre), h('span', { class: 'ie-rama' }, `${R.nombre}: ${R.para}`)),
      h('div', { class: 'ie-desc' }, m.desc + (n.max > 1 ? ' por nivel' : '')),
      total(1) ? h('div', { class: 'ie-ahora' }, h('span', null, 'Ahora'), h('em', null, mej(n.ef) || !/^[+−]/.test(total(0)) ? total(0) : 'nada' /* la mochila, las runas o el arcón ya traen huecos sin encender nada */), tope ? null : h('span', null, 'Al subir'), tope ? null : h('em', { class: 'sube' }, total(1))) : null,
      n.max > 12 ? h('div', { class: 'ie-desc' }, `Nivel ${lv} de ${n.max}`) : h('div', { class: 'ie-niv' }, Array.from({ length: n.max }, (_, i) => h('i', { class: i < lv ? 'on' : '' }))),
      h('div', { class: 'ie-coste' + (ab && !tope && E.oro >= coste ? ' puede' : '') }, tope ? 'Completa' : !ab ? 'Enciende antes la estrella anterior' : `Doble toque para subir · ${fmt(coste)} oro`)); // se sube solo con doble toque en la estrella
  // Bonos conseguidos, por constelación (las estrellas eternas ya van sumadas en el bono que suben).
  const grupos = RAMAS.map((Q, ri) => [Q, [...new Set(NODOS.filter((q) => q.rama === ri && !q.eterna).map((q) => q.ef))].filter((id) => mej(id) > 0)]).filter(([, l]) => l.length), cuantos = grupos.reduce((a, [, l]) => a + l.length, 0);
  const bonos = grupos.flatMap(([Q, l]) => [h('div', { class: 'bono-cab', style: `color:${Q.col}` }, `${Q.nombre}: ${Q.para}`), ...l.map((id) => { const mm = MEJORAS.find((x) => x.id === id), t = TOTAL_MEJORA[id]; return h('div', { class: 'bono' }, h('span', null, mm ? mm.nombre : id), h('b', null, t ? String(t(mej(id))) : '✓')); })]);
  const chipBonos = cuantos ? h('button', { class: verBonos ? 'activo' : '', onclick: () => { verBonos = !verBonos; pintarPanel(); } }, verBonos && window.MOVIL ? 'Cerrar bonos' : 'Mis bonos') : null;
  const chips = window.MOVIL && verBonos && cuantos ? h('div', { class: 'chips-cielo' }, chipBonos) /* con la lista abierta solo queda el botón que la cierra (antes la lista lo tapaba) */ : h('div', { class: 'chips-cielo' },
    h('button', { onclick: () => { const lejos = arbolZoom < 0.8; nodoArbol = 'origen'; if (lejos) arbolAjustar = true; else { arbolZoom = ZOOM_TODO; arbolCam = { x: 0, y: 0 }; } pintarPanel(); } }, arbolZoom < 0.8 ? 'Acercar' : 'Ver todas'), chipBonos,
    oroEnEstrellas() ? h('button', { class: Date.now() < confirmaRecolocar ? 'activo' : '', onclick: () => { if (Date.now() < confirmaRecolocar) { confirmaRecolocar = 0; recolocarEstrellas(); } else { confirmaRecolocar = Date.now() + 4000; aviso('Toca otra vez para resetear todos los puntos (recuperas el 90 % del oro)', '#ffd36b'); } pintarPanel(); } }, Date.now() < confirmaRecolocar ? '¿Seguro?' : 'Resetear puntos') : null);
  if (window.MOVIL) { // todo dentro del cielo: chips arriba, la guía o la estrella elegida abajo y los bonos encima si se piden
    info.classList.add('integrada');
    return [h('div', { class: 'cielo-lleno' }, cv, chips, verBonos && cuantos ? h('div', { class: 'bonos flotan' }, bonos) : info)];
  }
  return [h('div', { class: 'cab-const' }, h('b', null, 'Constelaciones'), h('small', { class: 'tenue' }, 'Arrastra · rueda para acercar')), cv, info, chips,
    h('h3', null, 'Bonos conseguidos'), cuantos ? h('div', { class: 'bonos' }, bonos) : h('p', { class: 'tenue mini' }, 'Aún no has encendido ninguna estrella.')].filter(Boolean);
}; }
