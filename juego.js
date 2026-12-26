// Barrabichos: estado, exploración, combate a distancia y dibujo de la franja.
const { ipcRenderer } = require('electron');

const Q = new URLSearchParams(location.search);
const PASO = Math.min(6, Math.max(1, Number(Q.get('paso')) || 1)), TURBO = Math.max(1, Number(Q.get('turbo')) || 1), PRUEBA = Q.has('prueba');
const CLAVE = 'barrabichos-v2';
const AN = 760, AL = 96, SUELO = 81;          // escena a baja resolución (se amplía x2)
const MAX_CAJA = 30, MAX_NIDO = 3;
const YAW_LADO = 1.12, YAW_FRENTE = 0.42, KE = 1.5, ESC_JEFE = 1;      // giro en pasillos laterales / en pasillos "en profundidad"

const g = document.getElementById('escena').getContext('2d');
const go = document.getElementById('capa').getContext('2d');
g.imageSmoothingEnabled = false; go.scale(0.5, 0.5);

const fmt = (n) => Math.round(n).toLocaleString('es-ES');
const junta = (t) => String(t).replace(/(\d) (?=(?:%|s|h|min|oro|exp)(?![\p{L}\d]))/gu, '$1\u00a0').replace(/(nv\.?|nivel) (?=\d)/g, '$1\u00a0'); // la cifra y su unidad no se separan al partir la línea
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- estado guardado ----------
function estadoNuevo() {
  return { v: 2, tutosV: 2, oro: 0, prof: 0, profMax: 0, repetir: false, autoHab: true, autoEq: true, verMapa: true, sig: 1,
    equipo: [], caja: [], cr: {}, huevos: [], inv: [], mejoras: {}, dex: {}, maz: null, ultimo: Date.now() };
}
function cargar() { const txt = localStorage.getItem(CLAVE); try { const e = JSON.parse(txt); if (e && e.v === 2) return e; } catch {} if (txt) try { localStorage.setItem(CLAVE + '-roto', txt); } catch {} return null; } // si la partida no se puede leer, se guarda una copia antes de empezar otra (si no, el guardado de los 10 s la machacaba)
let _avisoGuardar = 0; /* si el navegador no deja guardar (almacenamiento lleno o modo privado), se avisa en vez de perder la partida en silencio */
/* El juego abierto dos veces (el icono y una pestaña, o varias pestañas del mismo enlace): manda la última que se abre y las demás dejan de guardar. Si no, volver a una vieja borraba todo lo avanzado en la nueva. aparato.js para la vieja y la recarga. */
const DUENA = CLAVE + '-duena', YO = Math.random().toString(36).slice(2), esMia = () => { if (!window.ES_WEB) return true; try { const d = localStorage.getItem(DUENA); return !d || d === YO; } catch (e) { return true; } };
if (window.ES_WEB) try { localStorage.setItem(DUENA, YO); } catch (e) {} /* antes de leer la partida: desde aquí la otra ya no escribe */
function guardar() { if (window.ES_WEB && (!window._arrancado || !esMia())) return; /* antes de arrancar no se guarda: si no, ocultar la página a media carga borraba el tiempo de ausencia */ if (!(window.ES_WEB && document.hidden && E.ultimo)) E.ultimo = Date.now(); /* en segundo plano la partida está parada: la hora se queda en la de ocultarla; antes se seguía apuntando y, si el móvil cerraba la app, ese rato no contaba como ausencia */ try { localStorage.setItem(CLAVE, JSON.stringify(E, (k, v) => (k[0] === '_' ? undefined : v))); } catch (e) { if (Date.now() > _avisoGuardar) { _avisoGuardar = Date.now() + 120000; if (typeof aviso === 'function') aviso('No se puede guardar la partida: el almacenamiento del navegador está lleno o bloqueado', '#ff8a7a'); } } }
let E = cargar() || estadoNuevo();
// Las conversiones de partidas antiguas van antes de los filtros de abajo: si no, los objetos y Kizuna de antes se borraban sin llegar a convertirse.
// Objetos de antes (gemas, píldoras y auras) pasan a las 8 piezas
{ const T = { cristal_n: 'arma', cristal_s: 'armadura', cristal_e: 'escudo', cristal_o: 'botas', pildora: 'anillo', aura: 'colgante' }, conv = (it) => { if (it && T[it.tipo]) { it.tipo = T[it.tipo]; const L = TIPOS_OBJ[it.tipo].nombres; it.nombre = (L[Math.min(L.length - 1, it.r)] || it.nombre) + (it.nombre.match(/ (\+\d+)$/) ? ' ' + it.nombre.match(/ (\+\d+)$/)[1] : ''); } };
  [E.inv, E.arcon, E.cofresP].forEach((L) => (L || []).forEach(conv));
  for (const id in E.cr) { const c = E.cr[id], eq = c.eq || (c.eq = {}); for (const k of Object.keys(eq)) if (T[k]) { const it = eq[k]; delete eq[k]; conv(it); if (it) eq[T[k]] = it; } for (const k of Object.keys(TIPOS_OBJ)) if (!(k in eq)) eq[k] = null; } }
// Nombres guardados sin concordancia («Espada astuto»)
{ const conc = (it) => { if (it && it.nombre) it.nombre = it.nombre.replace(/ brillante(s?)( \+\d+)?$/, ' reluciente$1$2'); const m = it && it.nombre && /^(.+?) (\S+)( \+\d+)?$/.exec(it.nombre); if (m && ADJETIVOS.includes(m[2])) it.nombre = m[1] + ' ' + concuerda(m[1], m[2]) + (m[3] || ''); };
  [E.inv, E.arcon, E.cofresP].forEach((L) => (L || []).forEach(conc)); for (const id in E.cr) for (const k in E.cr[id].eq) conc(E.cr[id].eq[k]); }
// Partidas antiguas: los bichos de líneas quitadas pasan a una línea elegida del mismo tipo; Voltín pierde su primera forma.
{
  const deTipo = (el) => Object.keys(LINEAS).filter((id) => LINEAS[id].elem === el), cambia = (id) => { const l = deTipo(LINEAS_QUITADAS[id]); return l[hashTxt(id) % l.length]; };
  if (!E.migr100) {
    for (const k in E.cr) { const c = E.cr[k]; if (LINEAS_QUITADAS[c.linea]) { c.linea = cambia(c.linea); c.etapa = Math.min(c.etapa || 0, LINEAS[c.linea].formas.length - 1); } else if (c.linea === 'voltin' && c.etapa) c.etapa--; }
    E.huevos.forEach((h) => { if (LINEAS_QUITADAS[h.linea]) h.linea = cambia(h.linea); });
    const dex = {}; for (const k in E.dex) { const [l, e] = k.split(':'); if (LINEAS_QUITADAS[l]) continue; if (l === 'voltin') { if (+e > 0) dex['voltin:' + (e - 1)] = E.dex[k]; } else dex[k] = E.dex[k]; } E.dex = dex;
    E.migr100 = 1;
  }
}
E.runas = E.runas || {};
E.arcon = (E.arcon || []).filter((it) => TIPOS_OBJ[it.tipo]);
for (const id in E.cr) if (!LINEAS[E.cr[id].linea]) delete E.cr[id];
E.equipo = E.equipo.filter((id) => E.cr[id]); E.caja = E.caja.filter((id) => E.cr[id]);
if (!E.equipo.length && E.caja.length) E.equipo.push(E.caja.shift());
E.huevos = E.huevos.filter((h) => LINEAS[h.linea]);
E.inv = E.inv.filter((it) => TIPOS_OBJ[it.tipo]);
for (const id in E.cr) { const c = E.cr[id]; const eq = {}; for (const t in TIPOS_OBJ) eq[t] = c.eq && c.eq[t] && TIPOS_OBJ[c.eq[t].tipo] ? c.eq[t] : null; c.eq = eq; }
let verStats = 1, sucio = true;                // sucio: la interfaz debe repintarse

// ---------- criaturas ----------
const mej = (id) => (E.mejoras[id] || 0) + (typeof mejArbol === 'function' ? mejArbol(id) : 0);
const etapaDe = (c) => { if (c.forzarEtapa != null) return c.forzarEtapa; if (!c.salvaje && c.etapa != null) return Math.min(c.etapa, LINEAS[c.linea].formas.length - 1); const F = LINEAS[c.linea].formas; let e = 0; for (let i = 1; i < F.length; i++) if (c.nivel >= (F[i].nivel || EVO[i - 1])) e = i; return e; };
const formaBrilla = (f) => f._br || (f._br = Object.assign(Object.create(f), { _linea: f._linea + '~', _brilla: 1 })); /* la misma forma con los colores de los brillantes: todas las rutas de dibujo salen de _linea */
const formaDe = (c) => { const f = LINEAS[c.linea].formas[etapaDe(c)]; return c.brilla && window.MOVIL ? formaBrilla(f) : f; };
const elemDe = (c) => LINEAS[c.linea].elem;
const nombreDe = (c) => (c.jefe ? 'Gran ' : '') + formaDe(c).nombre;
const expNec = (n) => Math.round(60 * Math.pow(n, 2.5)); // nivel 2 en pocos combates; después cuesta cada vez más
// Huecos de equipo por nivel total del equipo: 2.º hueco con nivel total 4, 3.º con 9.
const huecosEquipo = () => 1 + Math.min(2, mej('vinculo')); // el 2.º y 3.er hueco se desbloquean en la constelación
const huecosMochila = () => 30 + 6 * Math.min(15, mej('mochila')); // una fila más por nivel, hasta 120, con la constelación del Almacén
const nivelCompi = () => Math.max(1, Math.min(5, Math.max(1, ...E.equipo.map((id) => (E.cr[id] ? E.cr[id].nivel : 1))) - 1)); // los nuevos llegan a nivel 5 como mucho y siempre por debajo del mejor de tu equipo
let XT = () => 0; // lo que suman las reliquias y los Kizuna brillantes a cada cosa (novedades.js)
const nivelProf = (d) => 1 + Math.floor(d / 4) + 50 * (E.dif || 0); // cada dificultad empieza 50 niveles por encima
const zonaDe = (d) => ZONAS[Math.min(ZONAS.length - 1, Math.floor(d / PLANTAS_POR_ZONA))];
const nombrePlanta = (d) => { const z = Math.floor(d / PLANTAS_POR_ZONA); return z < ZONAS.length ? `${ZONAS[z].nombre} ${1 + (d % PLANTAS_POR_ZONA)}` : `Abismo ${d - ZONAS.length * PLANTAS_POR_ZONA + 1}`; };

// Multiplicador de la forma: la última vale x1,7 tenga la línea 3, 2 o 1 forma (antes las de 2 formas, como el inicial de rayo, se quedaban en x1,3 para siempre). Los salvajes no cambian.
// Números del equilibrio de los enemigos en un solo sitio (las simulaciones los cambian para comparar).
// Ajustado con simulaciones (23-12): desde Difícil la vida enemiga crece algo menos por fase y cada dificultad multiplica menos (antes x2,2 de vida y la partida se quedaba parada en Difícil);
// el oro de las fases ya no vuelve a casi cero al cambiar de dificultad, y caen más runas (las habilidades eran el cuello de botella). 25-12: cada dificultad tiene su fila en «difs» (v, a, d: cuánto más fuerte empieza; k: cuánto crece por fase). Antes las tres crecían igual: los cinco primeros actos se pasaban solos y el último era un muro (Infernal 10, 66 h). Medido con el jugador automático y dos semillas: Normal 23 h, Difícil 46 h, Infernal 84-96 h, Hardcore unas 210 h. Valores de antes: prVidaDif 1.019, prAtqDif 1.013, difVida 2.2, difAtq 1.7, difDef 1.5, runaBicho 0.008, runaJefe 0.25.
const AJUSTE = { prVida: 1.019, prAtq: 1.013, prVidaDif: 1.015, prAtqDif: 1.010, difs: [{ k: 1, v: 1, a: 1, d: 1 }, { k: 0.86, v: 4.8, a: 3.4, d: 1.2 }, { k: 0.55, v: 15.8, a: 5.8, d: 1.44 }, { k: 0.425, v: 21.5, a: 5.9, d: 1.73 }], /* en el móvil, con reliquias, cofres de acto, logros, expediciones y Grieta: rivales más fuertes para que la partida dure lo mismo */ movil: { prVida: 1.024, prAtq: 1.018, difs: [{ k: 1, v: 1, a: 1, d: 1 }, { k: 0.86, v: 9.8, a: 17, d: 1.2 }, { k: 0.5, v: 66, a: 36, d: 1.44 }, { k: 0.425, v: 120, a: 73, d: 1.73 }] } /* a (ataque) era 4, 8 y 8,7: de Difícil en adelante el equipo acababa los combates con el 99 % de la vida y la defensa y las curas no servían de nada. v sube porque la fase ya no se pierde al entrar en una mazmorra. Medido con pruebas/actos.py: 100 h en total. El 25-12, más en Infernal y Hardcore (eran 48/30 y 78/62): el equipo va mejor puesto (gana) y acababa en 91 h. El 26-12, con los únicos, las familias y los Lazos (unicos.js), de 9/58/99 y 13/33/71 a esto */, oroFaseDif: true, runaBicho: 0.024, runaJefe: 0.48, kDef: 6, atqEnem: 1, jefeRampa: 14, jefeVida: 40, premio: 0.66, runaVida: 2.2, runaAtq: 1.2, runaFin: 70 }; // kDef: defensa de tu equipo frente al nivel del atacante (0 = como antes: casi inmune desde Normal acto 5)
// Primeros jefes de verdad (fases 6 a jefeRampa, solo en Normal): en la fase 6 les llegan a la vez dos niveles más, la forma evolucionada, tres habilidades y un acompañante; para que ese escalón no tumbe al jugador en el minuto 3, su ataque empieza al 75 % y sube fase a fase hasta el 100 %.
// Desde la fase 5 los enemigos ganan aguante (hasta runaFin) y dan algo menos (hasta la 41): compensa las runas (ahora suben mucho el daño) y que hay más peleas por hora. El principio se queda ágil.
const rampaRunas = (fin) => (E.dif ? 1 : Math.min(1, Math.max(0, E.prof - 4) / (fin - 4)));
// Y su vida crece de x1,4 a x2,6 hasta la fase jefeVida (antes hasta la 20: en las primeras del acto 2, con solo dos Kizuna, el inicial de fuego perdía ocho o nueve veces seguidas).
const CURVA_JEFE = [[5, 0.76], [40, 0.7], [60, 0.6], [100, 0.6], [200, 1]]; /* móvil, dificultad Normal: cuánto pegan los jefes según la fase. En el acto 3, la segunda hora de juego, el equipo caía 27 veces */
const enCurva = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[L.length - 1][1]; };
const suaveJefe = () => (window.MOVIL ? (E.dif || E.prof < 5 ? 1 : enCurva(CURVA_JEFE, E.prof)) : !E.dif && AJUSTE.jefeRampa > 5 && E.prof >= 5 && E.prof < AJUSTE.jefeRampa ? 0.75 + 0.25 * (E.prof - 5) / (AJUSTE.jefeRampa - 5) : 1);
function multEtapa(c) { const F = LINEAS[c.linea].formas.length, e = etapaDe(c); if (c.salvaje && F === 1 && c.nivel < 30) return (c.nivel >= 8 ? 1.3 : 1) / 1.45; /* los de una sola forma tienen la base un 45 % más alta porque no evolucionan: como salvajes al principio pegaban de más; así van como los que sí evolucionan */ if (c.salvaje || F >= 3) return ETAPA_MULT[e]; return F === 2 ? [1.1, 1.7][e] : c.nivel >= 30 ? 1.7 / 1.45 : 1; }
const RITMO = 1.35; // los golpes básicos van un 35 % más seguidos y cada uno pega en proporción: el mismo daño por segundo, pero la pelea no se para
const BONO_MEDALLA = 0.03; // cada medalla de la Kizunadex: +3 % de daño y de vida para todos tus Kizuna, para siempre
function marcaDex(k) { if (E.dex[k] !== 2) { E.dex[k] = 2; verStats++; } } // conseguido (puede dar medalla: las estadísticas se recalculan)
const BONO_RUNA = 0.005; // por cada nivel de habilidad: +0,5 % de daño (ataques y potencia) o de vida (curas y escudos)
function stats(c) {
  if (c.fijas) return c.fijas; // rivales con la fuerza ya calculada (la Grieta)
  const L = LINEAS[c.linea], n = c.nivel, m = multEtapa(c);
  let vida = L.base.vida * (1 + 0.13 * (n - 1)) * m, atq = L.base.atq * (1 + 0.11 * (n - 1)) * m, def = L.base.def * (1 + 0.09 * (n - 1)) * m;
  let crit = 5, regen = 0, vel = 0, oro = 0, exp = 0, ritmoR = 1;
  if (c.salvaje) { const pr = Math.max(0, E.prof - 2), Q = window.MOVIL ? AJUSTE.movil : AJUSTE, D = Q.difs[E.dif || 0]; vida *= (c.jefe ? (!E.dif && E.prof < AJUSTE.jefeVida ? 1.4 + 1.2 * (E.prof / AJUSTE.jefeVida) : 2.6) : 0.7) * Math.pow(1.02, n) * Math.pow(Math.pow(1.06, Math.min(pr, 8)) * Math.pow(1.049, Math.max(0, Math.min(pr, 60) - 8)) * Math.pow(E.dif ? AJUSTE.prVidaDif : Q.prVida, Math.max(0, pr - 60)), D.k) * D.v; atq *= AJUSTE.atqEnem * (c.jefe ? (E.prof < 2 ? 0.55 : 0.7) * suaveJefe() : 0.5) * Math.pow(1.012, n) * Math.pow(Math.pow(1.04, Math.min(pr, 8)) * Math.pow(1.034, Math.max(0, Math.min(pr, 60) - 8)) * Math.pow(E.dif ? AJUSTE.prAtqDif : Q.prAtq, Math.max(0, pr - 60)), D.k) * D.a; def *= 0.7 * D.d; if (c.parte) { vida *= c.parte; atq *= c.parte; } /* en grupo, la fuerza se reparte */ if (c.flojo) atq *= 1 - c.flojo; /* jefe cansado tras muchos intentos (novedades.js) */ { const q = rampaRunas(AJUSTE.runaFin); vida *= 1 + (AJUSTE.runaVida - 1) * q; atq *= 1 + (AJUSTE.runaAtq - 1) * q; } } // las dos primeras fases son de aprendizaje; cada dificultad empieza más arriba (D.v, D.a, D.d) y crece menos por fase (D.k)
  else {
    for (const k in c.eq) { const it = c.eq[k]; if (!it) continue; const s = it.s; vida += s.vida || 0; atq += s.atq || 0; def += s.def || 0; crit += s.crit || 0; regen += (s.regen || 0) / 100; vel += s.vel || 0; oro += s.oro || 0; exp += s.exp || 0; }
    const p = c.hab.p || 0, el = L.elem;
    if (el === 'fuego') atq *= 1 + 0.06 * p; else if (el === 'agua') vida *= 1 + 0.07 * p; else if (el === 'planta') regen += 0.008 * p; else vel += 5 * p;
    if (!c.npc) { atq *= 1 + 0.05 * mej('fuerza'); vida *= 1 + 0.05 * mej('vitalidad'); vel += 3 * mej('reflejos'); def *= 1 + 0.05 * mej('coraza'); crit += mej('critico'); } // tus estrellas solo valen para tus Kizuna (antes los rivales de liga y mazmorra también las tenían)
    const G = c.genes || {}; vida *= 1 + 0.015 * (G.vida || 0); atq *= 1 + 0.015 * (G.atq || 0); def *= 1 + 0.015 * (G.def || 0); vel += 1 * (G.vel || 0); const N = c.nut || {}; vida *= 1 + 0.01 * (N.vida || 0); atq *= 1 + 0.01 * (N.atq || 0); def *= 1 + 0.01 * (N.def || 0); vel += 0.5 * (N.vel || 0); /* comedero */
    atq *= 1 + 0.002 * (c.afinidad || 0); if (LINEAS[c.linea].especial) { vida *= 1.3; atq *= 1.3; }
    { const r = resonancia(c); atq *= 1 + r; vida *= 1 + r / 2; } // resonancia: equipo del mismo tipo
    if (!c.npc && window.medallasDex) { const q = 1 + BONO_MEDALLA * medallasDex(); atq *= q; vida *= q; } // medallas de la Kizunadex
    { const u = c.npc ? 0 : mej('union'); if (u && E.equipo && E.equipo.includes(c.id)) { const q = 1 + 0.01 * u * (E.equipo.length - 1); atq *= q; vida *= q; } } // estrella Unión: por cada compañero que lucha a su lado
    if (!c.npc && E.equipo && E.equipo.includes(c.id)) { atq *= 1 + XT('dano'); vida *= 1 + XT('vida'); def *= 1 + XT('def'); ritmoR = 1 + XT('vel'); crit += 100 * XT('crit'); regen += XT('regen'); } // reliquias
    { let a = 0, v = 0; for (const d of HABS[el]) { const n2 = c.hab[d.k] || 0; if (d.mult || d.buff) a += n2; else v += n2; } atq *= 1 + BONO_RUNA * a; vida *= 1 + BONO_RUNA * v; } // cada runa gastada cuenta, también en las habilidades que no lleva puestas
  }
  return { vida: Math.round(vida), atq, def, cad: L.base.cad / (1 + vel / 100) / ritmoR / RITMO, crit, regen, oro, exp };
}
// Resonancia (idea de TBH): si en el equipo hay varios Kizuna del mismo tipo, ganan daño y vida.
function resonancia(c) { if (!E.equipo || !E.equipo.includes(c.id)) return 0; const el = elemDe(c), n = E.equipo.filter((id) => E.cr[id] && elemDe(E.cr[id]) === el).length; return n >= 3 ? 0.15 : n === 2 ? 0.06 : 0; }
function st(c) { const v = verStats + '|' + E.equipo.join(); if (c._v !== v) { c._s = stats(c); c._v = v; } return c._s; } /* la resonancia depende de quién va en el equipo */
function crearCriatura(lineaId, nivel) {
  const c = { id: E.sig++, linea: lineaId, nivel: nivel || 1, exp: 0, vida: 0, pts: 0, hab: { h1: 0, h2: 0, p: 0 }, eq: Object.fromEntries(Object.keys(TIPOS_OBJ).map((k) => [k, null])) };
  c.genes = genesAlAzar(); c.afinidad = 0; c.etapa = etapaDe(c);
  E.cr[c.id] = c; marcaDex(lineaId + ':' + etapaDe(c)); c.vida = st(c).vida; return c;
}
function curar(c, n) { if (c.vida > 0) c.vida = Math.min(st(c).vida, c.vida + n); }
function darExp(c, n) {
  c.exp += n;
  while (c.exp >= expNec(c.nivel)) {
    c.exp -= expNec(c.nivel);
    const et = etapaDe(c), vieja = formaDe(c);
    c.nivel++; c.pts++; verStats++;
    if (E.equipo.includes(c.id) && !S.verJardin && TURBO === 1) { const r = RT(c.id); if (r && r.x != null) { flotar(r.x, SUELO - 46, '¡Nivel ' + c.nivel + '!', '#ffe14d', 15); chispas(r.x, SUELO - 20, '#ffe14d', 14, 40); if (window.FXG) FXG.nivel(r.x); } sfx('nivel'); } /* se nota cada subida de nivel (antes pasaba en silencio) */
    equipaAlSubir(c); c.vida = st(c).vida; sucio = true;
    if (etapaDe(c) !== et) {
      marcaDex(c.linea + ':' + etapaDe(c));
      if (E.equipo.includes(c.id)) (S.evoPend = S.evoPend || {})[c.id] = vieja;
      aviso(`¡${vieja.nombre} evoluciona a ${formaDe(c).nombre}!`);
    }
  }
}

// ---------- objetos ----------
// Grado máximo que puede caer de cada clase de objeto: sin la constelación, todo cae básico (común).
const capGrado = (t) => Math.min(9, mej(t === 'anillo' ? 'grado_pildora' : t === 'colgante' ? 'grado_aura' : 'grado_gema')); // anillos y colgantes usan las estrellas que eran de píldoras y auras
/* Móvil, acto 1 de Normal: 4 de cada 5 cofres traen una pieza para un hueco vacío del equipo (contando lo que ya espera en la mochila y en los cofres). El primer cofre de un jugador nuevo eran unos guantes peores que los suyos y se vendían solos. Para quitarlo: que devuelva null. */
function piezaQueFalta() {
  if (!window.MOVIL || E.dif || (E.profMax || 0) >= 20 || Math.random() < 0.2) return null; const n = {};
  for (const id of E.equipo) for (const t in TIPOS_OBJ) if (E.cr[id] && !E.cr[id].eq[t]) n[t] = (n[t] || 0) + 1;
  for (const q of [...(E.cofresP || []), ...E.inv]) if (n[q.tipo]) n[q.tipo]--;
  const L = Object.keys(n).filter((t) => n[t] > 0); return L.length ? elige(L) : null;
}
function crearObjeto(nivel, suerte, forzado, rFija) { // rFija: grado exacto (síntesis y premios), sin el tope de la constelación
  let sabor = null; const tipo = forzado || (rFija == null && piezaQueFalta()) || elige(Object.keys(TIPOS_OBJ)), x = (Math.random() * 100) / (1 + (suerte || 0));
  const r = rFija != null ? rFija : Math.min(rarezaMax(), capGrado(tipo), [40, 15, 5, 1, 0.4, 0.15, 0.06, 0.02, 0.007].filter((u) => x < u).length), pres = (5 + nivel * 1.6) * RAREZAS[r].mult, s = {};
  // estadística base de cada pieza
  const B = { arma: { atq: 0.42 }, escudo: { def: 0.3, vida: 0.8 }, casco: { vida: 1.8 }, armadura: { vida: 2.2, def: 0.12 }, guantes: { atq: 0.2, crit: 0 }, botas: { def: 0.12, vel: 0 }, anillo: {}, colgante: {} }[tipo] || {};
  for (const k in B) if (B[k]) s[k] = Math.max(1, Math.round(pres * B[k]));
  if (tipo === 'guantes') s.crit = Math.round(3 * (1 + r * 0.4)); if (tipo === 'botas') s.vel = Math.round(4 * (1 + r * 0.45));
  if (tipo === 'anillo') { const k = elige(['atq', 'crit', 'oro', 'exp']); if (k === 'atq') s.atq = Math.max(1, Math.round(pres * 0.3)); else s[k] = Math.round({ crit: 4, oro: 8, exp: 8 }[k] * (1 + r * 0.5)); sabor = { atq: 'feroz', crit: 'certero', oro: 'del tesoro', exp: 'del sabio' }[k]; }
  if (tipo === 'colgante') { const k = elige(['vida', 'regen', 'def', 'exp']); if (k === 'vida') s.vida = Math.round(pres * 1.6); else if (k === 'def') s.def = Math.max(1, Math.round(pres * 0.3)); else s[k] = Math.round({ regen: 1, exp: 8 }[k] * (1 + r * 0.55) * 10) / 10; sabor = { vida: 'vital', regen: 'curativo', def: 'protector', exp: 'del sabio' }[k]; }
  // opciones aleatorias: más cuanto mejor es el grado, y valen más cuanto más alto es el nivel del objeto (como en TBH)
  const nOp = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5][r] || 0, bolsa = ['atq', 'vida', 'def', 'crit', 'vel', 'oro', 'exp', 'regen'].filter((k) => !(k in s)), ops = [];
  for (let i = 0; i < nOp && bolsa.length; i++) { const k = bolsa.splice((Math.random() * bolsa.length) | 0, 1)[0], f = 0.6 + Math.random() * 0.8;
    const v = k === 'atq' ? pres * 0.12 * f : k === 'vida' ? pres * 0.6 * f : k === 'def' ? pres * 0.08 * f : k === 'regen' ? 0.4 * (1 + r * 0.3) * f : ({ crit: 2.5, vel: 3, oro: 6, exp: 6 }[k]) * (1 + r * 0.35) * f;
    s[k] = (s[k] || 0) + (k === 'regen' ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v))); ops.push(k); }
  const tpls = OBJETOS.filter((o) => o.ranura === tipo && RAREZAS[r].nombre === o.rareza), tpl = tpls.length ? elige(tpls) : null;
  if (tpl) s.txt = tpl.efecto;
  return { id: E.sig++, tipo, r, nivel, s, poder: Math.round(pres), tpl: tpl && tpl.id, nombre: tpl ? tpl.nombre : `${TIPOS_OBJ[tipo].nombres[r]} ${sabor || concuerda(TIPOS_OBJ[tipo].nombres[r], elige(ADJETIVOS))}` };
}
const valorVenta = (it) => Math.round(it.poder * (1 + it.r) * 2);
function aMochila(it) {
  E.inv.push(it);
  if (E.inv.length > huecosMochila()) {
    E.inv.sort((a, b) => b.r - a.r || b.poder - a.poder);
    const enCubo = typeof cubo !== 'undefined' && panelAbierto && pest === 'cubo' ? [...cubo, ...romperSel] : []; let i = E.inv.length - 1; while (i >= 0 && (E.inv[i].fijo || (typeof enEquipoG === 'function' && enEquipoG(E.inv[i])) || enCubo.includes(E.inv[i]))) i--; /* no se vende nada con candado, ni de un equipo guardado ni, con el cubo abierto, lo que has metido en él */ if (i < 0) { sucio = true; return; } /* todo protegido: se queda de más hasta que hagas sitio */ const peor = E.inv.splice(i, 1)[0]; E.oro += valorVenta(peor); if (cadaTanto('llena', 180)) aviso(`Mochila llena: ${peor.nombre} vendido (+${fmt(valorVenta(peor))} oro)`);
  }
  sucio = true;
}
function equipar(c, it) {
  if ((it.nivel || 1) > c.nivel) { aviso(`${it.nombre}: necesita nivel ${it.nivel}`, '#ff8a7a'); return false; } // como en TBH: el objeto pide nivel
  const i = E.inv.indexOf(it); if (i >= 0) E.inv.splice(i, 1);
  const viejo = c.eq[it.tipo]; c.eq[it.tipo] = it; verStats++;
  if (viejo) aMochila(viejo);
  c.vida = Math.min(c.vida, st(c).vida); sucio = true;
}
function desequipar(c, tipo) { const it = c.eq[tipo]; if (!it) return; c.eq[tipo] = null; verStats++; aMochila(it); c.vida = Math.min(c.vida, st(c).vida); }
/* Cuánto gana un Kizuna cambiando la pieza que lleva por esta (25-12-2026). El «poder» solo mira nivel y grado: un anillo de oro valía lo mismo que uno de daño y «Ponerse lo mejor» o el equipo automático podían dejarlo peor. En el móvil se compara lo que pega y aguanta con una y con otra; el oro y la experiencia cuentan poco. Positivo: mejora. */
const _efectos = new WeakMap();
function efectosEq(c) { // sus características de ahora y cuánto sube cada una por punto que da una pieza
  const v = verStats + '|' + E.equipo.join() + '|' + c.nivel; let g = _efectos.get(c); if (g && g.v === v) return g; const s = stats(c), q = stats({ ...c, eq: { ...c.eq, prueba: { s: { vida: 1000, atq: 1000, def: 1000, crit: 1000, vel: 1000, regen: 1000 } } } });
  g = { v, s, K: 100 + AJUSTE.kDef * Math.max(0, c.nivel - 1), vida: (q.vida - s.vida) / 1000, atq: (q.atq - s.atq) / 1000, def: (q.def - s.def) / 1000, crit: (q.crit - s.crit) / 1000, vel: (1 / q.cad - 1 / s.cad) / 1000, regen: (q.regen - s.regen) / 1000 }; _efectos.set(c, g); return g;
}
function gana(it, c) {
  const a = c.eq[it.tipo]; if (!window.MOVIL) return it.poder - (a ? a.poder : 0); if (a === it) return 0;
  const g = efectosEq(c), n = it.s, o = a ? a.s : {}, d = (k) => (n[k] || 0) - (o[k] || 0), F = (s, x) => Math.max(1, s.atq + x * g.atq * d('atq')) * (1 + 0.008 * Math.min(100, s.crit + x * g.crit * d('crit'))) * Math.sqrt(Math.max(0.01, 1 / s.cad + x * g.vel * d('vel'))) * Math.max(1, s.vida + x * g.vida * d('vida')) * (g.K + 2.2 * (s.def + x * g.def * d('def'))) * (1 + 10 * (s.regen + x * g.regen * d('regen'))) * (1 + 0.0025 * ((s.oro || 0) + (s.exp || 0) + x * (d('oro') + d('exp'))));
  const r = F(g.s, 1) / F(g.s, 0) - 1; return Math.abs(r) < 0.003 ? 0 : r;
}
/* Equipo automático: el objeto va a quien más lo necesita y el que se quita se ofrece a los demás (volvía a la mochila aunque le viniera bien a otro). Devuelve quién se ha puesto qué. */
function ponSolo(it) {
  const hecho = []; for (let v = 0; v < 12 && it; v++) { let mejor = null; for (const id of E.equipo) { const c = E.cr[id], p = gana(it, c); if (p > 0 && (it.nivel || 1) <= c.nivel && (!mejor || p > mejor.p)) mejor = { c, p }; }
    if (!mejor) break; const viejo = mejor.c.eq[it.tipo]; equipar(mejor.c, it); hecho.push([mejor.c, it]); it = viejo && E.inv.includes(viejo) ? viejo : null; } return hecho;
}
/* Al subir de nivel ya puede llevar cosas que esperaban en la mochila. Solo las que piden justo ese nivel: lo que hayas cambiado tú a mano se respeta. */
function equipaAlSubir(c) {
  if (!E.autoEq || !E.equipo.includes(c.id)) return; const n = []; for (const it of E.inv.filter((x) => (x.nivel || 1) === c.nivel).sort((a, b) => gana(b, c) - gana(a, c))) if (E.inv.includes(it)) n.push(...ponSolo(it));
  if (n.length) aviso(n.length === 1 ? `${nombreDe(n[0][0])} se equipa ${n[0][1].nombre}` : `Nivel ${c.nivel}: ${n.length} objetos mejores puestos`, RAREZAS[Math.max(...n.map((q) => q[1].r))].color);
}
function darObjeto(it) {
  S.cofres.push({ col: RAREZAS[it.r].color, txt: it.nombre, t: 3 }); if (S.cofres.length > 3) S.cofres.shift();
  if (E.autoEq) {
    const q = ponSolo(it); if (q.length) return aviso(`${nombreDe(q[0][0])} se equipa ${it.nombre}`, RAREZAS[it.r].color);
  }
  if (it.r === 0 && !E.equipo.some((id) => gana(it, E.cr[id]) > 0)) { E.oro += valorVenta(it); if (cadaTanto('vende', 60)) aviso(`${it.nombre} vendido (+${fmt(valorVenta(it))} oro)`, '#c8c0d8'); return; } // solo se venden solos los comunes que no mejoran a nadie (antes se vendían todos y al principio los huecos se quedaban vacíos)
  const sirve = !window.MOVIL || E.equipo.some((id) => { const c = E.cr[id]; return (it.nivel || 1) <= c.nivel && gana(it, c) > 0; }) || it.r > Math.max(...E.equipo.map((id) => Math.max(...Object.values(E.cr[id].eq).map((x) => (x ? x.r : -1)))));
  aMochila(it); if (sirve) aviso(`Objeto: ${it.nombre} (${RAREZAS[it.r].nombre})`, RAREZAS[it.r].color); /* en el móvil solo se anuncia lo que mejora a alguien o es de un grado mejor que lo que lleváis: con los cofres automáticos el aviso no paraba */
}
function forzarRareza(nivel, r, tipo) { return crearObjeto(nivel, 0, tipo, Math.min(RAREZAS.length - 1, r)); }
function vender(it) { const i = E.inv.indexOf(it); if (i < 0 || it.fijo) return; E.inv.splice(i, 1); E.oro += valorVenta(it); sucio = true; }
function comprarMejora(m) {
  const n = mej(m.id); if (n >= m.max) return;
  const coste = costeMejora(m, n); if (E.oro < coste) return aviso('No hay oro suficiente');
  E.oro -= coste; E.mejoras[m.id] = n + 1; verStats++; sucio = true;
  if (m.id === 'vinculo' && E.caja.length) { E.equipo.push(E.caja.shift()); }
}

// ---------- escena (no se guarda) ----------
const S = { fase: 'elegir', t: 0, cam: 0, lado: 1, ladoObj: 1, yawMag: YAW_LADO, yawObj: YAW_LADO, frontal: 0, frontalObj: 0,
  cofres: [], imp: [], ang: 0, angObj: 0, angCam: 0, giro: 0, enemigos: [], proy: [], part: [], flot: [], avisos: [], ruta: [], paso: null, prop: null, fundido: 0, nace: null };
const rts = {};
function RT(id) { return rts[id] || (rts[id] = { x: AN / 2, yaw: 0, tAtq: Math.random(), tH1: 2, tH2: 4, flash: 0, anim: null, tAnim: 0, evo: 0 }); }
let T = 0, fondo = null;
// Día de calendario de aquí (no UTC): las misiones, las entradas de mazmorra y el aporte del gremio se renuevan a medianoche y no a la 1 o las 2 de la madrugada.
const desfaseLocal = () => new Date().getTimezoneOffset() * 60000, diaLocal = () => new Date(Date.now() - desfaseLocal()).toISOString().slice(0, 10);

function flotar(x, y, txt, col, tam) { S.flot.push({ x: x * 2, y: y * 2, txt: String(txt), col, tam: tam || 13, t: 0.9 }); }
function chispas(x, y, col, n, v) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, k = (0.3 + Math.random() * 0.7) * (v || 40); S.part.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - 15, t: 0.35 + Math.random() * 0.3, col, g: 90 }); }
}
const equipoVivo = () => E.equipo.map((id) => E.cr[id]).filter((c) => c.vida > 0 && !RT(c.id).banco); /* banco: no lucha en este combate (una Guarida o un Pacto, en unicos.js) */
// Descanso en el jardín: quien sale del equipo herido o caído no vuelve curado al momento; se recupera del todo tras DESCANSO segundos de juego fuera
// (antes, sacar y meter a un Kizuna en pleno jefe lo curaba y lo resucitaba gratis, sin límite).
const DESCANSO = 60, _salioT = {};
function saleDelEquipo(c) { if (c) _salioT[c.id] = { t: T, v: Math.max(0, c.vida || 0) / (st(c).vida || 1) }; }
function entraEnEquipo(c) { const q = _salioT[c.id], v = st(c).vida; delete _salioT[c.id]; if (!q || T - q.t >= DESCANSO || T < q.t) { c.vida = v; return; } c.vida = Math.min(v, v * (q.v + (1 - q.v) * (T - q.t) / DESCANSO)); if (c.vida < v * 0.99) aviso(`${nombreDe(c)} aún no se ha recuperado: en el jardín se cura del todo en un minuto`, '#ffb070'); }
const arranque = () => Math.max(0, 1 - (E.profMax || 0) / PLANTAS_POR_ZONA) * (E.dif ? 0 : 1); // 1 al empezar el juego y 0 al acabar el primer acto: el principio va más deprisa
const velMarcha = () => (1 + 0.06 * mej('zancada')) * (1 + 0.6 * arranque());
const altoDe = (c) => formaDe(c).t * formaDe(c).ry * KE * (c.jefe ? ESC_JEFE : 1);

// ---------- exploración ----------
function nuevaPlanta(prof) {
  const nueva = prof > E.profMax; E.prof = Math.max(0, prof); if (nueva) for (let d = E.profMax; d < E.prof; d++) premioFase(d); E.profMax = Math.max(E.profMax, E.prof);
  E.maz = generarMazmorra(E.prof); fondo = crearFondo(zonaDe(E.prof)); precargaZona(E.prof);
  S.enemigos = []; S.proy = []; S.prop = null; S.fundido = 1;
  aviso(`${nombrePlanta(E.prof)} · salvajes nv. ${nivelProf(E.prof)}`, '#ffd36b', !!window.MOVIL); /* en el móvil la fase ya sale arriba: no tapa una pista */ sucio = true;
  siguiente();
}
/* Al salir de una mazmorra, la Grieta o la Liga se sigue la fase por donde iba, como al abrir el juego. Antes empezaba de cero: en las fases largas se perdían hasta 20 minutos, y si el jefe acababa de caer, también esa victoria. */
function sigueFase() {
  const m = E.maz, cel = m && m.prof === E.prof && celdaEn(m, m.pos); if (!cel) return nuevaPlanta(E.prof);
  fondo = crearFondo(zonaDe(E.prof)); S.enemigos = []; S.proy = []; S.prop = null; S.paso = null; S.ruta = []; S.fundido = 1; sucio = true; if (cel.hecho) siguiente(); else entrarSala(cel);
}
function siguiente() {
  const m = E.maz, ruta = m.jefeHecho ? null : rutaSiguiente(m);
  if (!ruta) { if (m.jefeHecho && E.prof < E.profMax) premioRepeticion(E.prof); else if (m.jefeHecho && E.repetir) { premioFase(E.prof); E.profMax = E.prof + 1; } /* repitiendo la fase más alta: se cobra y se abre la siguiente (antes no) */ return nuevaPlanta(E.repetir ? E.prof : E.prof + 1); }
  if (ruta.length > 1) { const q = ruta[ruta.length - 2]; m.pos = { x: q.x, y: q.y }; } S.ruta = ruta.slice(-1); darPaso(); // las salas ya limpias no se vuelven a recorrer: cada pelea está a un paso de la anterior
}
function darPaso() {
  const m = E.maz, a = S.ruta.shift(), dx = a.x - m.pos.x;
  let d = Math.atan2(a.y - m.pos.y, dx) - S.angObj; d = Math.atan2(Math.sin(d), Math.cos(d));
  S.angObj += d; S.ang = S.angCam = S.angObj;
  S.paso = { de: { x: m.pos.x, y: m.pos.y }, a, t: 0 }; S.fase = 'andar'; S.prop = null;
}
// Cuántos salvajes salen juntos: el primero, solo; luego parejas y tríos, y desde el final del primer medio acto hasta cuatro. Entre todos suman lo que antes uno o dos, y dan lo mismo.
function tamGrupo() { const p = E.prof, r = Math.random; if (p === 0) return (S.nComb || 0) >= 2 && r() < 0.4 ? 2 : 1; if (p < 4) return 1 + (r() < 0.6 ? 1 : 0); if (p < 9) return 1 + (r() < 0.75 ? 1 : 0) + (r() < 0.35 ? 1 : 0); return 1 + (r() < 0.85 ? 1 : 0) + (r() < 0.55 ? 1 : 0) + (r() < 0.2 ? 1 : 0); }
function entrarSala(cel) {
  cel.visto = true; S.t = 0;
  if (cel.hecho || cel.tipo === 'inicio') { cel.hecho = true; return S.ruta.length ? darPaso() : siguiente(); }
  if (cel.tipo === 'cofre' || cel.tipo === 'fuente') cel.tipo = 'combate'; // ya no hay cofres ni fuentes en el suelo
  const z = zonaDe(E.prof), nv = nivelProf(E.prof), lista = [];
  const salvaje = (nivel, jefe) => { const grandes = z.salvajes.filter((id) => LINEAS[id].formas.length >= 3), lin = jefe && window.lineaBrilla && lineaBrilla() ? lineaBrilla() : typeof especieSalvaje === 'function' ? especieSalvaje(z, jefe) : jefe ? elige(grandes.length ? grandes : z.salvajes) : elige(z.salvajes); const c = { linea: lin, forzarEtapa: jefe && E.prof >= 5 ? Math.min(LINEAS[lin].formas.length - 1, LINEAS[lin].formas.filter((x, i) => i > 0 && nivel >= (x.nivel || EVO[i - 1])).length + 1) : null, nivel: Math.max(1, nivel), salvaje: true, jefe, hab: {}, eq: {} }; if (jefe && window.flojera) c.flojo = flojera(); if (jefe && window.jefeBrilla) jefeBrilla(c); c.vida = st(c).vida; if (jefe && window.herida) c.vida = Math.max(1, Math.round(c.vida * (1 - herida()))); /* sigue herido del intento anterior (novedades.js) */ const k = c.linea + ':' + etapaDe(c); if (!E.dex[k]) E.dex[k] = 1; return c; };
  if (cel.tipo === 'jefe') { lista.push(salvaje(nv + (E.prof < 5 ? 0 : 2), true)); if (E.prof >= 6) lista.push(salvaje(nv, false)); }
  else { const n = tamGrupo(), parte = Math.min(1, ((E.prof < 8 ? 1 : E.prof === 8 ? 1.3 : 1.7) * (1 + 0.06 * (n - 1))) / n); for (let i = 0; i < n; i++) { const c = salvaje(nv + ((Math.random() * 3) | 0) - 1, false); if (n > 1) { c.parte = parte; c._v = null; c.vida = st(c).vida; } lista.push(c); } }
  S.nComb = (S.nComb || 0) + 1; // número de combate (para el detector de atasco)
  S.enemigos = lista.map((c, j) => ({ c, n: 50 + j, x: AN / 2 + S.ladoObj * 300, yaw: 0, flash: 0, anim: null, tAnim: 0, tAtq: 0.5 + Math.random() * 0.5 + j * 0.25, tH1: 5, tH2: 9, ko: 0, entra: 1 }));
  S.enemigos.forEach((e) => { if (e.c.jefe && E.prof >= PLANTAS_POR_ZONA) e.escudo = st(e.c).vida * 0.25; }); // en el primer acto los jefes van sin escudo
  if (cel.tipo === 'jefe') { const he = window.herida ? herida() : 0; aviso(he ? `¡${nombreDe(lista[0])} sigue herido: ${Math.round(he * 100)} % menos de vida${window.flojera && flojera() ? ' y pega menos' : ''}!` : `¡${nombreDe(lista[0])} guarda la salida!`, he ? '#ffd36b' : '#ff7a6a'); if (window.FXG) FXG.jefe(nombreDe(lista[0])); }
  S.fase = 'combate'; precargaCombate();
}

// ---------- combate ----------
function lanzar(at, ref, mult, o) {
  o = o || {};
  const rayo = at.elem === 'rayo';
  const pr = { t0: o.retardo || 0, x0: o.arriba ? ref.x + (Math.random() - 0.5) * 30 : at.x, y0: o.arriba ? -6 : at.y, ref, t: 0, dur: rayo ? 0.14 : o.arriba ? 0.4 : 0.32, elem: at.elem, grande: o.grande, arriba: o.arriba, at, mult, o }; S.proy.push(pr); if (window.FXG) FXG.lanza(pr);
}
// Defensa: contra tu equipo se mide frente al nivel del enemigo que ataca (con mucha defensa ya no eras casi inmune desde el acto 5); el daño que haces tú sigue igual.
const defensaK = (p) => (p.ref.jug && p.at.c && p.at.c.salvaje ? 100 + AJUSTE.kDef * Math.max(0, (p.at.c.nivel || 1) - 1) : 100);
// Medidor de daño: qué parte hace cada uno y cuánto por segundo, contando sobre todo el último minuto de pelea. Se ve en Habilidades: así se nota lo que hace cada runa.
const _med = { t: 0, d: {} };
function apuntaDano(id, n) { if (id && E.cr[id]) _med.d[id] = (_med.d[id] || 0) + n; }
function pasoMedidor(dt) { const k = Math.exp(-dt / 45); _med.t = _med.t * k + dt; for (const id in _med.d) _med.d[id] *= k; }
function repartoDano() { const l = E.equipo.map((id) => ({ id, v: _med.d[id] || 0 })), tot = l.reduce((a, x) => a + x.v, 0); return _med.t < 5 || !tot ? null : { seg: tot / _med.t, l: l.map((x) => ({ id: x.id, p: x.v / tot })) }; }
function impacto(p) {
  const d = p.ref.c, at = p.at; if (d.vida <= 0) return;
  const me0 = multElemento(at.elem, elemDe(d)), me = E.prof < 4 ? (me0 > 1 ? 1.35 : me0 < 1 ? 0.8 : 1) : me0, crit = p.o.crit || Math.random() * 100 < at.crit;
  let dn = (p.ref.jug ? 1 : d.jefe ? 1 + 0.05 * mej('cazador') + XT('jefe') : 1 + XT('resto') + (d.parte ? XT('grupo') : 0)) * Math.max(1, Math.round(at.atq * p.mult * me * (0.9 + Math.random() * 0.2) * (crit ? 1.8 + (p.cx || 0) /* daño crítico de más: unicos.js */ : 1) * defensaK(p) / (defensaK(p) + st(d).def * 2.2)));
  if (p.ref.escudo > 0) { const ab = Math.min(p.ref.escudo, dn); p.ref.escudo -= ab; dn -= ab; p.abs = ab; }
  dn = Math.max(0, Math.round(dn));
  if (!p.ref.jug && at.c) apuntaDano(at.c.id, dn);
  d.vida = Math.max(0, d.vida - dn); p.ref.flash = 0.12;
  if (p.o.dot) onda(p.ref.x, SUELO - 12, ELEMENTOS[at.elem].color, 'nube');
  if (p.o.dot) p.ref.dot = { v: at.atq * p.o.dot * me * defensaK(p) / (defensaK(p) + st(d).def * 2.2), t: p.o.dur || 5, /* con defensa y tipo, como un golpe: si no, en las dificultades altas el daño por estado valía hasta diez golpes */ cond: p.o.cond || 'daño', col: ELEMENTOS[at.elem].color, de: at.c && at.c.id };
  const y = SUELO - altoDe(d) + (p.ref.dy || 0), pie = SUELO + (p.ref.dy || 0), grande = window.FXG && FXG.activo(); p.ref.x += (p.ref.jug ? -1 : 1) * S.lado * (crit || p.o.k ? 13 : 5); /* el golpe lo echa atrás y vuelve solo a su sitio */ if (grande) FXG.golpe(p, dn, crit, me);
  if (!grande) flotar(p.ref.x, y - altoDe(d) - 4, dn + (crit ? '!' : ''), crit ? '#ffe14d' : me > 1 ? '#ffb070' : me < 1 ? '#b0b8c8' : p.ref.jug ? '#ff8080' : '#ffffff', crit ? 16 : 13);
  chispas(p.ref.x, y, ELEMENTOS[at.elem].color, p.grande ? 6 : 3, 45); if (fxMovil(at.elem, 'impacto')) { if (p.o.k && !p.o.arriba && !(p.o.gl > 0)) efectoM(at.elem, p.o.k, p.ref.x, pie, false, 1, p.o.rg); else if (!p.o.k) efectoM(at.elem, 'impacto', p.ref.x, y + 20, false, 0.7); } else S.imp.push({ x: p.ref.x, y, el: at.elem, t: 0 });
  if (p.o.roba && at.c.vida > 0) curar(at.c, dn * p.o.roba);
  if (d.vida <= 0 && !(p.ref.jug && window.SALVA && SALVA(d, p.ref)) /* un único o un Lazo lo levanta */) (p.ref.jug ? (window.MOVIL && S.verJardin) || aviso(`${nombreDe(d)} cae agotado`, '#ff9a8a') : muereEnemigo(p.ref));
}
function muereEnemigo(e) {
  const c = e.c, parte = (c.parte || 1) * (1 + (AJUSTE.premio - 1) * rampaRunas(40)), vivos = equipoVivo(), bonoOro = vivos.reduce((a, x) => a + st(x).oro, 0), bonoExp = vivos.reduce((a, x) => a + st(x).exp, 0);
  let oro = Math.round(parte * 2.4 * c.nivel * (c.jefe ? 6 : 1) * (1 + (E.dif || 0)) * (1 + 0.08 * mej('codicia') + (c.jefe ? 0.2 * mej('oro_jefe') : 0.15 * mej('oro_bicho')) + bonoOro / 100) * (1 + XT('oro'))); /* las reliquias, aparte: sumadas a lo demás, un «+40 %» se quedaba en un 18 */
  let exp = Math.round(parte * 8 * c.nivel * (c.jefe ? 5 : 1) * (1 + 0.08 * mej('sabiduria') + (c.jefe ? 0.2 * mej('exp_jefe') : 0.15 * mej('exp_bicho')) + bonoExp / 100) * (1 + XT('exp')));
  const a = arranque(); { const k = 1 + 4 * a; oro = Math.round(oro * k); exp = Math.round(exp * k); } // primer acto: x5 que baja a x1
  /* experiencia de cada uno según su propio nivel: al principio cada nivel cuesta unos 10 combates, pero sin pasar de 2 niveles por encima de los salvajes; más allá, cada vez menos (antes se miraba el nivel más bajo del equipo y uno rezagado quitaba el freno a todos) */
  const expDe = (x) => { const sobra = x.nivel - c.nivel; let v = exp; if (a > 0 && sobra <= 2) v = Math.max(v, Math.round((expNec(x.nivel) / 10) * a * parte)); if (sobra > 2) v = Math.max(1, Math.round(v * Math.max(0.05, 1 - (sobra - 2) * 0.3))); return v; };
  if (window.FXG) FXG.muere(e, oro); e.sale = S.lado * (c.jefe ? 60 : 170); /* sale despedido */
  E.oro += oro; flotar(e.x, SUELO - 30, `+${fmt(oro)}`, '#ffd36b', 12);
  E.equipo.forEach((id) => darExp(E.cr[id], expDe(E.cr[id])));
  { const tope = Math.max(...E.equipo.map((id) => E.cr[id].nivel)); E.caja.forEach((id) => { const x = E.cr[id]; darExp(x, Math.round(expDe(x) * 0.5 * Math.max(1, (tope - x.nivel) / 3))); }); } // los del jardín crecen a la mitad, y mucho más rápido si van por detrás del equipo (las crías se ponen al día)
  const suerte = (E.prof + 200 * (E.dif || 0)) * 0.04; // la suerte sigue al avance total (antes volvía a 0 al empezar cada dificultad)
  darMaterial(c);
  if (Math.random() < (c.jefe ? 0.2 : 0.015 * parte)) { E.incubadoras = (E.incubadoras || 0) + 1; S.cofres.push({ col: '#ffd36b', txt: 'Incubadora', t: 3, icono: 'iconos/incubadora.png' }); aviso('¡Has encontrado una incubadora!', '#ffd36b'); }
  if (Math.random() < (c.jefe ? AJUSTE.runaJefe : AJUSTE.runaBicho * parte) * (1 + 0.08 * mej('runico')) * (1 + XT('runa'))) darRuna();
  if (c.jefe && Math.random() < 0.05) darRuna();
  // Objetos: las 8 piezas caen por igual (antes anillos y colgantes caían cinco veces más, de cuando eran píldoras y auras que se gastaban). La amistad no sube combatiendo: solo en el jardín.
  if (!c.jefe && Math.random() < 0.08 * parte * (1 + 0.08 * mej('botin')) * (1 + XT('cofre'))) darObjeto(crearObjeto(c.nivel, suerte));
  if (c.jefe) { darObjeto(crearObjeto(c.nivel, 2.5)); darObjeto(crearObjeto(c.nivel, Math.max(1, suerte))); if (Math.random() < 0.5) darObjeto(crearObjeto(c.nivel, 1)); if (Math.random() < 0.3 * (1 + 0.1 * mej('piedra'))) darPiedra();
    if (!E.piedra1 && E.prof >= 7 && E.equipo.length) { const c0 = E.cr[E.equipo[0]]; E.piedra1 = 1; if (c0 && !(E.piedras[elemDe(c0)] > 0) && requisitosEvo(c0)) { darPiedra(elemDe(c0)); aviso(`¡Piedra de evolución de ${ELEMENTOS[elemDe(c0)].nombre}! Con ella ${nombreDe(c0)} podrá evolucionar`, '#ffd36b'); } } } /* la primera piedra, asegurada hacia la fase 1-8: la primera evolución ya no depende de la suerte */
}
function combate(dt) {
  const enem = S.enemigos.filter((e) => e.c.vida > 0);
  const jug = E.equipo.map((id) => ({ c: E.cr[id], r: RT(id) })).filter((x) => x.c.vida > 0 && !x.r.banco);
  if (!enem.length) return victoria();
  if (!jug.length) return derrota();
  { const resto = enem.reduce((a, e) => a + e.c.vida + (e.escudo || 0), 0); /* combate atascado: si en 45 s los rivales no pierden al menos un 3 % de su vida (con escudos), el equipo se retira y vuelve a intentarlo; sin esto, un rival que no muere ni mata dejaba la partida parada para siempre */
    if (!S.atasco || S.atasco.n !== S.nComb || resto < S.atasco.v * 0.97) S.atasco = { v: resto, t: S.t, n: S.nComb }; // cada combate (sala o duelo) lleva su número: la lista de rivales se rehace en cada fotograma y no sirve para saberlo
    else if (S.t - S.atasco.t > LIMITE_ATASCO) { S.atasco = null; aviso('El combate no avanza: el equipo se retira a entrenar', '#ff9a8a'); return derrota(); } }
  const cand = [];
  const refJ = jug.map((x) => Object.assign(x.r, { c: x.c, jug: true }));
  for (const { c, r } of jug) {
    r.tH1 -= dt; r.tH2 -= dt; r.tAtq -= dt; tickEstado(r, dt); if (c.vida <= 0) continue;
    const s = st(c); if (s.regen) curar(c, s.vida * s.regen * dt);
    if (r.tAtq <= 0) cand.push({ t: r.tAtq, f: () => (r.tAtq = turnoDe(c, r, { x: r.x + S.lado * 10, y: SUELO - altoDe(c) + (r.dy || 0) }, enem, true)) });
  }
  for (const e of enem) {
    if (e.entra > 0.05) continue;
    e.tH1 -= dt; e.tH2 -= dt; e.tAtq -= dt; tickEstado(e, dt); if (e.c.vida <= 0) continue;
    if (e.tAtq <= 0) cand.push({ t: e.tAtq, f: () => (e.tAtq = turnoDe(e.c, e, { x: e.x - S.lado * 10, y: SUELO - altoDe(e.c) + (e.dy || 0) }, refJ, false)) });
  }
  // Turnos: solo actúa uno cada vez, el que más tiempo lleva esperando.
  S.turno = (S.turno || 0) - dt; S.bloqueoHab = (S.bloqueoHab || 0) - dt; if (S.turno <= 0 && cand.length) { cand.sort((a, b) => a.t - b.t)[0].f(); S.turno = 0.1; }
}
// Al acabar un combate se quitan los estados del equipo: antes la quemadura seguía quemando y la potencia se quedaba congelada para el siguiente.
function limpiarEstados() { for (const id of E.equipo) { const r = RT(id); r.dot = null; r.buff = 0; r.lentoHasta = 0; r.debilHasta = 0; r.escudo = 0; } }
function victoria() {
  limpiarEstados(); const cel = celdaEn(E.maz, E.maz.pos); cel.hecho = true;
  if (cel.tipo === 'jefe') E.maz.jefeHecho = true;
  E.equipo.forEach((id) => { const c = E.cr[id], v = st(c).vida; c.vida = E.prof < 4 ? v : c.vida <= 0 ? v * 0.3 : Math.min(v, c.vida + v * (E.prof < 20 ? 0.4 : 0.15)); });
  S.proy = []; S.fase = 'festejo'; S.t = 0; sucio = true;
}
const LIMITE_ATASCO = 45; // segundos sin hacer daño de verdad antes de retirarse
function derrota() { limpiarEstados(); S.fase = 'derrota'; S.t = 0; S.proy = []; aviso('El equipo se retira a descansar', '#ff9a8a'); }
// Repetir una fase ya superada da una parte de su premio (antes solo las bajas): entrenar sirve para algo.
function premioRepeticion(d) { const p = premioDeFase(d), oro = Math.round(p.oro * 0.6 * 0.2 * (1 + 0.15 * mej('oro_fase'))); E.oro += oro; const xf = Math.round(4 * nivelProf(d) * (1 + 0.15 * mej('exp_fase'))); E.equipo.forEach((id) => darExp(E.cr[id], xf)); aviso(`Fase repetida: +${fmt(oro)} oro`, '#ffd36b'); }

// ---------- actualización ----------
function actualizar(dt) {
  T += dt; S.t += dt;
  S.lado += lim(S.ladoObj - S.lado, -dt * 2.6, dt * 2.6);
  S.ang += (S.angObj - S.ang) * Math.min(1, dt * 3.5); if (S.giro <= 0) S.angCam += (S.ang - S.angCam) * Math.min(1, dt * 1.8); S.yawMag += (S.yawObj - S.yawMag) * Math.min(1, dt * 4); S.frontal += (S.frontalObj - S.frontal) * Math.min(1, dt * 4);
  if (S.fundido > 0) S.fundido -= dt * 2;
  for (const a of S.avisos) a.t -= dt; while (S.avisos.length && S.avisos[0].t <= 0) S.avisos.shift();
  for (const f of S.flot) { f.t -= dt; f.y -= 34 * dt; } S.flot = S.flot.filter((f) => f.t > 0);
  for (const p of S.part) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } S.part = S.part.filter((p) => p.t > 0);
  for (let i = S.cofres.length - 1; i >= 0; i--) { S.cofres[i].t -= dt; if (S.cofres[i].t <= 0) S.cofres.splice(i, 1); }
  if (S.temblor > 0) S.temblor -= dt;
  for (const o of S.ondas) o.t += dt; S.ondas = S.ondas.filter((o) => o.t < 0.7);
  for (const i of S.imp) i.t += dt; S.imp = S.imp.filter((i) => i.t < 0.36);
  for (const p of S.proy) { if (p.t0 > 0) { p.t0 -= dt; continue; } p.t += dt; if (p.t >= p.dur && !p.hecho) { p.hecho = true; impacto(p); } } S.proy = S.proy.filter((p) => p.t < p.dur + 0.1);
  if (S.fase === 'elegir') return;

  // huevos
  for (let i = E.huevos.length - 1; i >= 0; i--) {
    const h = E.huevos[i]; if (!h.dur) prepararHuevo(h); h.t -= dt; if (h.t < 20 && !h._pre) { h._pre = 1; precargaEclosion(h.linea, h.brilla); } /* su arte, pedido unos segundos antes */
    if (h.t > 0) continue;
    if (E.equipo.length >= huecosEquipo() && E.caja.length >= MAX_CAJA) { h.t = 20; if (!h.avisado) { h.avisado = 1; aviso('Jardín lleno: el huevo espera en el nido. Libera algún Kizuna en el Criadero.', '#ffb070'); } continue; } // no se pierde
    E.huevos.splice(i, 1);
    const c = crearCriatura(h.linea, h.nivel || nivelCompi()); /* las crías nacen al 95 % del nivel de sus padres (lo guarda el huevo); los demás, a nivel 5 como mucho */ if (h.brilla) { c.brilla = 1; if (window.apuntaBrillo) apuntaBrillo(c, 'huevo'); } S.eclosion = { linea: h.linea, t: 0, forma: formaDe(c), id: c.id }; { const gh = h.genes || h.genesFijos; /* genesFijos: los del huevo de un intercambio (no ocupa incubadora) */ if (gh) { const { mut, ...gg } = gh; c.genes = gg; c.mut = mut || 0; if (h.hereda) { c.nut = { ...h.hereda.nut }; c.afinidad = Math.max(c.afinidad || 0, h.hereda.afin); } verStats++; c.vida = st(c).vida; } }
    if (E.equipo.length < huecosEquipo()) E.equipo.push(c.id); else if (E.caja.length < MAX_CAJA) E.caja.push(c.id); else { delete E.cr[c.id]; E.oro += 200; }
    aviso(`¡Ha nacido un ${nombreDe(c)}!`, ELEMENTOS[elemDe(c)].color); if (window.escenaHuevo && escenaHuevo(c, h.linea)) S.eclosion = null; /* en el móvil nace en el cielo (escenas.js) */ sucio = true;
  }

  // posiciones y giro de cada criatura
  const festejo = S.fase === 'festejo';
  let ac = 46;
  E.equipo.forEach((id) => {
    const r = RT(id), yo = festejo || S.giro > 0 ? 0 : S.lado * S.yawMag, an = [14, 22, 30][etapaDe(E.cr[id])];
    ac += an; const dx = ac; ac += an + 4;
    r.x += (XA(E.equipo.indexOf(id)) - r.x) * Math.min(1, dt * 9); pasoPlano(r, E.equipo.indexOf(id), dt, E.cr[id]); r.yaw += (yo - r.yaw) * Math.min(1, dt * 9);
    if (S.evoPend && S.evoPend[id] && !(window.MOVIL && panelAbierto) && !S.verJardin) { r.formaVieja = S.evoPend[id]; delete S.evoPend[id]; r.evo = 2.6; chispas(r.x, SUELO - 14, '#ffffff', 30, 70); chispas(r.x, SUELO - 24, ELEMENTOS[elemDe(E.cr[id])].claro, 22, 55); flotar(r.x, SUELO - 50, '¡' + formaDe(E.cr[id]).nombre + '!', '#ffe14d', 16); if (TURBO === 1) sfx('registro'); } /* evolucionó con el menú tapando el combate: la animación sale al volver */
    r.flash -= dt; r.evo -= dt; r.tAnim -= dt; if (r.tAnim <= 0) r.anim = null;
  });
  S.enemigos = S.enemigos.filter((e) => e.c.vida > 0 || (e.ko += dt) < 0.7);
  ac = 52;
  S.enemigos.forEach((e) => {
    e.entra = Math.max(0, e.entra - dt * 2.8);
    const an = [14, 22, 30][etapaDe(e.c)] * (e.c.jefe ? 1.5 : 1); ac += an; const dx = ac; ac += an + 4;
    if (e.c.vida <= 0) e.x += (e.sale || 0) * dt; else e.x += (XE(S.enemigos.indexOf(e)) + e.entra * 190 - e.x) * Math.min(1, dt * 9); pasoPlano(e, S.enemigos.indexOf(e), dt, e.c);
    e.yaw += (-S.lado * S.yawMag - e.yaw) * Math.min(1, dt * 9);
    e.flash -= dt; e.tAnim -= dt; if (e.tAnim <= 0) e.anim = null;
  });

  if (S.fase === 'nacer') { nacimientoPaso(); if (S.t * VEL_NAC > NACER_DUR) { const c = E.cr[E.equipo[0]]; aviso(`¡Ha nacido ${nombreDe(c)}!`, ELEMENTOS[elemDe(c)].claro); nuevaPlanta(0); S.jardEl = elemDe(c); S.verJardin = !!E.tutoHecho; if (typeof empezarTutorial === 'function') empezarTutorial(); } /* tras nacer: el tutorial empieza en el combate y luego lleva al jardín */ return; }
  if (S.fase === 'andar') {
    const v = velMarcha();
    if (S.giro > 0) S.giro -= dt; else { S.paso.t += (dt * v) / 1.15; S.cam += S.lado * 105 * v * dt; }
    E.equipo.forEach((id) => { const c = E.cr[id]; if (c.vida <= 0) c.vida = 1; curar(c, st(c).vida * 0.1 * dt); });
    if (S.paso.t >= 1) { E.maz.pos = S.paso.a; S.paso = null; entrarSala(celdaEn(E.maz, E.maz.pos)); }
  } else if (S.fase === 'combate') { combate(dt); if (S.enemigos.some((e) => e.c.vida > 0)) pasoMedidor(dt); }
  else if (S.fase === 'festejo') { if (S.t > (E.maz.jefeHecho ? 1 : 0.4)) siguiente(); }
  else if (S.fase === 'evento') {
    const cel = celdaEn(E.maz, E.maz.pos), px = AN / 2 + S.lado * 58;
    if (!S.prop.abierto && S.t > 0.7) {
      S.prop.abierto = true;
      if (cel.tipo === 'cofre') { chispas(px, SUELO - 8, '#ffd36b', 14, 50); darObjeto(crearObjeto(nivelProf(E.prof), 0.4)); if (Math.random() < 0.5) { const o = 20 * nivelProf(E.prof); E.oro += o; flotar(px, SUELO - 24, `+${fmt(o)}`, '#ffd36b'); } }
      else { E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; chispas(RT(id).x, SUELO - 10, '#8fe8ff', 8, 30); }); aviso('La fuente restaura al equipo', '#8fe8ff'); }
    }
    if (S.t > 1.7) { cel.hecho = true; sucio = true; siguiente(); }
  } else if (S.fase === 'derrota') {
    if (S.t > 2) { E.equipo.forEach((id) => (E.cr[id].vida = st(E.cr[id]).vida)); if (window.MOVIL) salasTope = 11; nuevaPlanta(E.prof); salasTope = 99; } /* en el móvil se vuelve al jefe con 10 salas como mucho por delante (antes, otra vez las 28: hasta 14 minutos por derrota) */
  }
}

// ---------- dibujo ----------
function barra(x, y, w, f, col) {
  if (window.MOVIL) { // redondeada, con brillo arriba y el filo justo
    f = Math.max(0, Math.min(1, f)); g.fillStyle = '#130c20'; g.beginPath(); g.roundRect(x - 1.3, y - 1.3, w + 2.6, 5.8, 2.9); g.fill(); g.fillStyle = '#3d3556'; g.beginPath(); g.roundRect(x, y, w, 3.2, 1.6); g.fill();
    if (f > 0) { const a = Math.max(2.4, w * f), d = g.createLinearGradient(0, y, 0, y + 3.2); d.addColorStop(0, tono(col, 1.35)); d.addColorStop(0.5, col); d.addColorStop(1, tono(col, 0.72)); g.fillStyle = d; g.beginPath(); g.roundRect(x, y, a, 3.2, 1.6); g.fill(); } return;
  }
  g.fillStyle = '#0c0a12'; g.fillRect(x - 1, y - 1, w + 2, 5); g.fillStyle = '#3a3448'; g.fillRect(x, y, w, 3); f = Math.min(1, f); g.fillStyle = col; g.fillRect(x, y, Math.max(0, Math.round(w * f)), 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, Math.max(0, Math.round(w * f)), 1); }
function dibujarEnte(c, r, jug) {
  let f = formaDe(c), blanco = r.flash > 0;
  const esc = c.jefe ? ESC_JEFE : 1, muerto = c.vida <= 0;
  if (r.evo > 0.35) { blanco = true; if (Math.floor(r.evo * 12) % 2) f = r.formaVieja; }
  const anim = muerto ? 'ko' : r.anim || (jug ? (S.fase === 'andar' ? 'andar' : S.fase === 'festejo' ? 'festejo' : null) : r.entra > 0.05 ? 'andar' : null);
  const dy = window.MOVIL ? Math.round((r.dy || 0) * 4) / 4 : 0; g.save(); if (dy) g.translate(0, dy); // plano de atrás: todo sube menos su nivel, que va en la línea de abajo con los demás
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(r.x, SUELO + 1, f.t * 0.95 * esc * KE, 3, 0, 0, 7); g.fill();
  if (jug && c.eq && c.eq.colgante && !muerto) pintarAura(c, r); // el colgante da el aura visible
  if (c.jefe && !muerto) pintarAuraOscura(c, r);
  if (r.escudo > 0 && !muerto) { const hh = [29, 45, 60][Math.min(2, etapaDe(c))]; pintarEscudo(r.x, SUELO - hh * 0.5, hh * 0.62); }
  pintarCriatura(g, f, r.x, SUELO, r.yaw, T, { anim, u: r.tAnim, fase: (c.id || r.n) * 1.3, blanco, flashTiempo: r.flash, koTiempo: jug ? undefined : r.ko, aparece: !jug && r.entra > 0.05 ? Math.min(1, (1 - r.entra) / 0.6) : undefined, esc, k: KE, alfa: muerto ? (jug ? 0.6 : Math.max(0, 1 - r.ko * 1.6)) : 1 });
  if (!muerto) {
    const y = window.MOVIL && f._img && f._img.naturalWidth ? Math.max(2, Math.round(SUELO - 64 * escMovil(f) * topeForma(f) - 6)) : Math.max(8, Math.round(SUELO - (E.grande ? [29, 45, 60][etapaDe(c)] : 66) - 12)), w = c.jefe ? 40 : 30;
    barra(Math.round(r.x - w / 2), y, w, c.vida / st(c).vida, jug ? '#5fe06a' : '#ff5a5a');
    go.font = 'bold 20px "Segoe UI"'; go.textAlign = 'center'; go.lineWidth = 3; go.strokeStyle = '#1a1420'; go.fillStyle = jug ? '#eaffea' : '#ffe3df';
    
    go.font = `bold ${Math.round(17 * KT())}px "Segoe UI"`; if (c.jefe && window.MOVIL) { go.font = 'bold 21px "Segoe UI"'; go.lineWidth = 4; const gm = window.geoM && geoM(), an = go.measureText(nombreDe(c)).width / 2 + 8, xn = gm && gm.k ? Math.max(gm.x0 * 2 + an, Math.min((gm.x0 + innerWidth / gm.k) * 2 - an, r.x * 2)) : r.x * 2; /* los nombres largos se cortaban en el borde */ go.strokeText(nombreDe(c), xn, (y + dy - 4) * 2); go.fillStyle = '#ffb0a0'; go.fillText(nombreDe(c), xn, (y + dy - 4) * 2); go.lineWidth = 3; go.font = `bold ${Math.round(17 * KT())}px "Segoe UI"`; } /* en el móvil, el nombre del jefe va encima de su barra: abajo pisaba el nivel de su acompañante */ const lv = (c.jefe && !window.MOVIL ? nombreDe(c) + ' · ' : '') + 'lvl. ' + c.nivel; let lw = go.measureText(lv).width + 12; const lh = 20 * KT(), hueco = 2 * Math.abs(jug ? XA(0) - XA(1) : XE(0) - XE(1)) - 4; if (window.MOVIL && lw > hueco && hueco > 20 && (jug ? E.equipo.length : S.enemigos.length) > 1) { const k = Math.max(0.68, hueco / lw); go.font = `bold ${Math.floor(17 * KT() * k)}px "Segoe UI"`; lw = Math.min(hueco, go.measureText(lv).width + 8); } /* con niveles de tres cifras, la chapa se encoge para no pisar la del vecino */ let lx = r.x * 2; if (window.MOVIL) { for (const o of _chapas) { const m = (o.w + lw) / 2 + 3, d = lx - o.x; if (Math.abs(d) < m) lx = o.x + (d < 0 ? -m : m); } _chapas.push({ x: lx, w: lw }); } /* al moverse para atacar se juntaban y se leía «lvl. 77vl. 77» */ go.fillStyle = 'rgba(16,12,28,.78)'; go.beginPath(); go.roundRect(lx - lw / 2, (SUELO + 10) * 2 - lh + 5, lw, lh, 6); go.fill(); go.fillStyle = jug ? '#eaffea' : '#ffe3df'; go.strokeText(lv, lx, (SUELO + 10) * 2); go.fillText(lv, lx, (SUELO + 10) * 2);
  }
  g.restore();
}
function dibujarProp() {
  const x = Math.round(AN / 2 + S.lado * 58), y = SUELO;
  if (S.prop.tipo === 'cofre') {
    const ab = S.prop.abierto ? 4 : 0;
    g.fillStyle = '#1a1420'; g.fillRect(x - 9, y - 12 - ab, 18, 13 + ab);
    g.fillStyle = '#8a4a22'; g.fillRect(x - 8, y - 7, 16, 7); g.fillStyle = '#b56a30'; g.fillRect(x - 8, y - 11 - ab, 16, 4);
    g.fillStyle = '#ffd23d'; g.fillRect(x - 8, y - 7, 16, 1); g.fillRect(x - 1, y - 8, 2, 4); g.fillRect(x - 8, y - 11 - ab, 2, 4); g.fillRect(x + 6, y - 11 - ab, 2, 4);
    if (ab) { g.fillStyle = '#fff6b0'; g.fillRect(x - 7, y - 7 - ab, 14, ab); }
  } else {
    g.fillStyle = '#1a1420'; g.fillRect(x - 10, y - 6, 20, 7); g.fillStyle = '#a8b4c8'; g.fillRect(x - 9, y - 5, 18, 5); g.fillStyle = '#5cc8ff'; g.fillRect(x - 8, y - 5, 16, 2);
    g.fillStyle = '#d8e0ec'; g.fillRect(x - 1, y - 12, 2, 7);
    for (let i = 0; i < 5; i++) { const u = ((T * 1.4 + i / 5) % 1); g.fillStyle = '#9fe4ff'; g.fillRect(Math.round(x + (i % 2 ? 1 : -1) * u * 7), Math.round(y - 13 - Math.sin(u * 3.14) * 5 + u * 8), 1, 1); }
  }
}
// Efectos nuevos del móvil: efectos-movil/<tipo>/<runa>.webp (los saca herramientas/efectos-lisos.py de los .png, con los bordes suavizados), tiras de 8 fotogramas de 288 (los golpes sueltos, de 192), cada runa con su animación.
const FX_TIPOS_M = { fuego: 1, agua: 1, planta: 1, rayo: 1, tierra: 1, aire: 1, fisico: 1, psiquico: 1, sagrado: 1, oscuro: 1 }; S.fxM = [];
function fxMovil(el, k) { if (!window.MOVIL || !FX_TIPOS_M[el]) return null; const im = imagenArte(`efectos-movil/${el}/${k}.webp`); return im && im.naturalWidth ? im : null; }
function efectoM(el, k, x, y, zona, esc) { if (S.fxM.length > 60) S.fxM = S.fxM.filter((f) => T - f.t0 < f.dur).slice(-60); S.fxM.push({ el, k, x, y, zona, t0: T, dur: zona ? 0.75 : 0.5, esc: esc || 1 }); }
function dibujarFxM() {
  S.fxM = S.fxM.filter((f) => T - f.t0 < f.dur);
  for (const f of S.fxM) { const im = fxMovil(f.el, f.k); if (!im) continue; const n = Math.max(1, Math.round(im.naturalWidth / im.naturalHeight)), c = im.naturalHeight, fr = Math.min(n - 1, Math.floor((T - f.t0) / f.dur * n)), d = (f.zona ? 190 : 96) * f.esc;
    g.save(); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95; g.drawImage(im, fr * c, 0, c, c, Math.round(f.x - d / 2), Math.round(f.y - d * 0.9), d, d); g.restore(); }
}
// Los efectos se piden cuando van a verse: los del equipo y los de los rivales del combate que empieza (antes se bajaban los 120 de los diez tipos al abrir el juego: 16 MB).
function precargaCombate() { if (!window.MOVIL) return; const L = []; for (const c of [...E.equipo.map((id) => E.cr[id]), ...(S.enemigos || []).map((e) => e.c)]) { if (!c || !LINEAS[c.linea]) continue; const el = elemDe(c); L.push(hojaHD(formaDe(c)), `efectos-movil/${el}/basico.webp`, `efectos-movil/${el}/impacto.webp`); for (const x of skillsDe(c)) L.push(`efectos-movil/${el}/${x.d.k}.webp`); } precargar(L); }
// Al entrar en una fase se piden ya las especies que pueden salir en ella (unas tres por acto), los huevos que tengas y, lo último, el fondo de tu jardín.
function precargaZona(prof) { if (!window.MOVIL) return; const L = []; for (const id of zonaDe(prof).salvajes || []) { if (!LINEAS[id]) continue; void LINEAS[id].formas[0]._img; L.push(hojaHD(formaDe({ linea: id, nivel: nivelProf(prof), salvaje: true })), `efectos-movil/${LINEAS[id].elem}/basico.webp`, `efectos-movil/${LINEAS[id].elem}/impacto.webp`); } for (const hv of E.huevos || []) if (LINEAS[hv.linea]) L.push(`iconos/huevos/${LINEAS[hv.linea].elem}.webp`); if (prof % PLANTAS_POR_ZONA >= PLANTAS_POR_ZONA - 3) { const i = ZONAS.indexOf(zonaDe(prof + 3)); if (i >= 0) for (const n of ['cielo', 'muy-fondo', 'fondo', 'suelo']) L.push(`fondos-hd-w/combate/${(i % 10) + 1}/${n}.webp`); } /* al final de un acto, el fondo del siguiente */ if (S.jardEl) for (const n of ['cielo', 'muy-fondo', 'fondo', 'suelo']) L.push(`jardin-hd-w/${S.jardEl}/${n}.webp`); precargar(L); }
// Arte de la eclosión de un tipo (tira del huevo, cáscara y sombra) y la hoja del Kizuna que va a salir.
function precargaEclosion(linea, brilla) { if (!LINEAS[linea]) return; const el = LINEAS[linea].elem, f0 = brilla && window.MOVIL ? formaBrilla(LINEAS[linea].formas[0]) : LINEAS[linea].formas[0]; precargar([`efectos-movil/eclosion/${el}.webp`, `efectos-movil/eclosion/${el}-cascara.webp`, 'efectos-movil/eclosion/sombra.webp', window.MOVIL ? hojaHD(f0) : null, window.MOVIL ? `sprites-hd-w/perfil/${f0._linea}-${(f0._idx || 0) + 1}.webp` : null]); }
// Partida nueva: mientras pasa la intro se piden los cuatro huevos iniciales y el arte de su eclosión.
function precargaIniciales() { const L = INICIALES.map((id) => `iconos/huevos/${LINEAS[id].elem}.webp`); for (const id of INICIALES) L.push(`efectos-movil/eclosion/${LINEAS[id].elem}.webp`, `efectos-movil/eclosion/${LINEAS[id].elem}-cascara.webp`); L.push('efectos-movil/eclosion/sombra.webp'); precargar(L); }
function dibujarProyectil(p) {
  if (p.t0 > 0) return;
  { const imB = fxMovil(p.elem, 'basico'); if (imB) { if (p.o && p.o.k) return; const u = Math.min(1, p.t / p.dur); if (u >= 1) return; const tx = p.ref.x, ty = SUELO - altoDe(p.ref.c) + (p.ref.dy || 0), c = imB.naturalHeight, n = Math.round(imB.naturalWidth / c), fr = Math.floor(T * 14) % n, x = p.x0 + (tx - p.x0) * u, y = p.y0 + (ty - p.y0) * u - Math.sin(u * 3.14) * 9; g.save(); g.imageSmoothingEnabled = true; g.translate(x, y); if (tx < p.x0) g.scale(-1, 1); g.drawImage(imB, fr * c, 0, c, c, -24, -24, 48, 48); g.restore(); return; } }
  const u = Math.min(1, p.t / p.dur), E_ = ELEMENTOS[p.elem], tx = p.ref.x, ty = SUELO - altoDe(p.ref.c) + (p.ref.dy || 0);
  const im = fx(p.elem, p.arriba ? 'habilidad2' : p.grande ? 'habilidad1' : 'basico');
  if (im) {
    if (u >= 1) return;
    if (p.arriba) cuadroFx(im, Math.floor(u * 8), tx, ty - 6, false);
    else cuadroFx(im, Math.floor(T * 12), p.x0 + (tx - p.x0) * u, p.y0 + (ty - p.y0) * u - Math.sin(u * 3.14) * 9, tx < p.x0);
    return;
  }
  if (p.elem === 'rayo') {
    if (p.t > p.dur + 0.06) return;
    g.strokeStyle = Math.random() < 0.5 ? '#ffffff' : E_.claro; g.lineWidth = p.grande ? 2 : 1; g.beginPath(); g.moveTo(p.x0, p.y0);
    for (let i = 1; i < 6; i++) g.lineTo(p.x0 + ((tx - p.x0) * i) / 6 + (Math.random() - 0.5) * 7, p.y0 + ((ty - p.y0) * i) / 6 + (Math.random() - 0.5) * 7);
    g.lineTo(tx, ty); g.stroke(); return;
  }
  if (u >= 1) return;
  const x = p.x0 + (tx - p.x0) * u, y = p.y0 + (ty - p.y0) * u - (p.arriba ? 0 : Math.sin(u * 3.14) * 9), rr = p.grande ? 3.5 : 2.2;
  if (p.elem === 'planta') { elip(g, x, y, rr * 1.5, rr * 0.6, '#2f8a3a', p.t * 26); elip(g, x, y, rr, rr * 0.3, E_.claro, p.t * 26); }
  else { elip(g, x, y, rr, rr, p.elem === 'agua' ? '#2f7fd0' : '#e8402a'); elip(g, x, y, rr * 0.7, rr * 0.7, E_.color); elip(g, x - rr * 0.25, y - rr * 0.25, rr * 0.35, rr * 0.35, E_.claro); }
  if (Math.random() < 0.6) S.part.push({ x, y, vx: (Math.random() - 0.5) * 12, vy: (Math.random() - 0.5) * 12, t: 0.22, col: E_.color, g: p.elem === 'agua' ? 60 : -20 });
}
// Camino en el suelo proyectado en perspectiva: lateral al ir recto; al girar se mete hacia el fondo o hacia la cámara.
function dibujarCamino() {
  const r = S.ang - S.angCam, co = Math.cos(r), si = Math.sin(r), Z0 = 10, F = 300, H = 0.3, ws = 3.2, z = fondo.zona;
  const pr = (X, Z) => [AN / 2 + (X * F) / Z, 74 + (H * F) / Z];
  const borde = (lado) => { const l = []; for (let t = -70; t <= 70; t += 1) { const X = t * co - si * ws * lado, Z = Z0 + t * si + co * ws * lado; if (Z > 1.3) l.push(pr(X, Z)); } return l; };
  const a = borde(1), b = borde(-1).reverse(); if (a.length < 2 || b.length < 2) return;
  g.beginPath(); [...a, ...b].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath();
  g.fillStyle = 'rgba(255,236,190,.55)'; g.fill(); g.strokeStyle = 'rgba(60,40,30,.45)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = 'rgba(120,90,60,.5)'; const off = (S.cam * 0.05) % 4;
  for (let t = -68; t <= 68; t += 4) { const tt = t - off, Z = Z0 + tt * si; if (Z < 1.5) continue; const p = pr(tt * co, Z), k = Math.max(1, Math.round(10 / Z)); g.fillRect(Math.round(p[0] - k), Math.round(p[1]), k * 2, Math.max(1, k >> 1)); }
}
// Efectos dibujados: efectos/<elemento>-<tipo>.png, tiras de celdas de 64.
const FX = {};
const fx = (el, t) => { let im = FX[el + t]; if (!im) { im = FX[el + t] = new Image(); im.src = `efectos/${el}-${t}.png`; } return im.complete && im.naturalWidth ? im : null; }; /* cada tira se pide la primera vez que se usa */
if (!window.ES_WEB) for (const el in ELEMENTOS) for (const t of ['basico', 'impacto', 'habilidad1', 'habilidad2']) fx(el, t); /* en el PC, todas ya */
function cuadroFx(im, n, x, y, voltear) {
  const k = im.naturalWidth / 64; g.save(); g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); if (voltear) g.scale(-1, 1);
  g.drawImage(im, (Math.min(n, k - 1) | 0) * 64, 0, 64, 64, -16, -16, 32, 32); g.restore();
}
function dibujar() {
  if (S.part.length > 600) S.part.splice(0, S.part.length - 600); // con el combate en pausa (tutorial) las partículas no caducan: tope
  go.clearRect(0, 0, AN * 2, 192); _chapas.length = 0;
  if (!fondo) fondo = crearFondo(zonaDe(E.prof));
  g.save(); if (S.temblor > 0 && !S.verJardin) g.translate(Math.round((Math.random() - 0.5) * 4), Math.round((Math.random() - 0.5) * 3));
  const dj = S.verJardin && window.despJ ? window.despJ() : 0; if (dj) { g.clearRect(-8, -8, AN + 16, AL + 16); g.translate(-dj, 0); } /* en el móvil los Kizuna del jardín viven en un sitio del mapa: al arrastrarlo se van con él */
  if (S.verJardin) dibujarJardin(); else if (window.FONDO_FUERA) g.clearRect(-8, -8, AN + 16, AL + 16); else { pintarFondo(g, fondo, S.cam, T, S.frontal, 0); dibujarCamino(); g.fillStyle = 'rgba(8,6,20,.28)'; g.fillRect(0, 0, AN, AL); } // FONDO_FUERA: el móvil pinta su propio fondo detrás
  if (S.verJardin) {} else if (S.fase === 'nacer') dibujarNacimiento();
  else if (S.fase !== 'elegir') {
    if (S.prop) dibujarProp();
    for (const par of window.MOVIL ? [1, 0] : [-1]) { // primero los del plano de atrás
      for (let i = E.equipo.length - 1; i >= 0; i--) if (par < 0 || i % 2 === par) dibujarEnte(E.cr[E.equipo[i]], RT(E.equipo[i]), true);
      for (let j = S.enemigos.length - 1; j >= 0; j--) if (par < 0 || j % 2 === par) dibujarEnte(S.enemigos[j].c, S.enemigos[j], false);
    }
    for (const p of S.proy) dibujarProyectil(p);
    for (const o of S.ondas) dibujarOnda(o);
    dibujarEclosion(); dibujarFxM();
    for (const i of S.imp) { const im = fx(i.el, 'impacto'); if (im) cuadroFx(im, Math.floor(i.t / 0.06), i.x, i.y, false); }
  }
  for (const p of S.part) { g.fillStyle = p.col; if (window.MOVIL) { g.beginPath(); g.arc(p.x, p.y, p.t > 0.2 ? 1.15 : 0.7, 0, 6.29); g.fill(); } /* chispas redondas en el móvil */ else g.fillRect(Math.round(p.x), Math.round(p.y), p.t > 0.2 ? 2 : 1, p.t > 0.2 ? 2 : 1); }
  if (!S.verJardin && !window.FONDO_FUERA) pintarFrente(g, fondo, S.cam); g.restore();
  if (S.fundido > 0 && !window.FONDO_FUERA && !S.verJardin) { g.fillStyle = `rgba(10,8,20,${Math.min(1, S.fundido)})`; g.fillRect(0, 0, AN, AL); }

  go.textAlign = 'center';
  if (dj) { go.save(); go.translate(-dj * 2, 0); }
  for (const f of S.verJardin ? (window.MOVIL ? S.flot.filter((q) => q.txt[0] === '♥') : []) : S.flot) { go.globalAlpha = Math.min(1, f.t * 3); const gr = window.MOVIL && S.verJardin; /* en el jardín del móvil salía a 8 puntos y no se leía */ go.font = `${gr ? 900 : 'bold'} ${Math.round(f.tam * (gr ? 2.7 : 1.6) * KT())}px "Segoe UI"`; go.lineJoin = 'round'; go.lineWidth = gr ? 6 : 3; go.strokeStyle = '#1a1420'; go.strokeText(f.txt, f.x, f.y); go.fillStyle = f.col; go.fillText(f.txt, f.x, f.y); }
  if (dj) go.restore();
  go.globalAlpha = 1;
  S.avisos.forEach((a, i) => {
    go.globalAlpha = Math.min(1, a.t * 2); go.font = 'bold 22px "Segoe UI"';
    const w = go.measureText(a.txt).width + 24, y = 50 + i * 34;
    go.fillStyle = 'rgba(16,12,28,.72)'; go.fillRect(480 - w / 2, y - 24, w, 32); go.fillStyle = a.col; go.fillText(a.txt, 480, y);
  });
  go.globalAlpha = 1;
  go.globalAlpha = 1;
  if (E.verMapa && E.maz && S.fase !== 'elegir' && S.fase !== 'nacer') {
    const pos = S.paso ? { x: S.paso.de.x + (S.paso.a.x - S.paso.de.x) * S.paso.t, y: S.paso.de.y + (S.paso.a.y - S.paso.de.y) * S.paso.t } : E.maz.pos;

  }
}

// ---------- arranque, bucle y guardado ----------
function elegirInicial(lineaId) {
  const c = crearCriatura(lineaId, 1); E.equipo = [c.id]; // el primero empieza a nivel 1 y sube poco a poco (los demás nacen a nivel 5)
  S.nace = lineaId; S.fase = 'nacer'; S.t = 0; document.getElementById('elegir').style.display = 'none'; sucio = true;
  precargaEclosion(lineaId); precargaZona(0); /* mientras eclosiona se piden su hoja y los primeros rivales */
}
// Un huevo tarda 4 h en Normal, 8 en Difícil, 16 en Infernal y 24 en Hardcore (corre también con el juego cerrado).
// Incubación: 4, 8, 16 o 24 h según la dificultad a la que pertenece la especie (antes, según la dificultad puesta en ese momento: bastaba pasar a Normal antes de criar para que un huevo de Hardcore tardase 4 h).
function tiempoHuevo(linea) { let n = 0; try { n = (linea && numDex[linea]) || 0; } catch (e) { n = 0; } /* numDex (progreso.js): número de Kizunadex de la especie; 25 por dificultad */ return [4, 8, 16, 24][Math.min(3, n ? Math.floor((n - 1) / 25) : E.dif || 0)] * 3600; }
/* Todo lo que enseña la ficha de un huevo queda decidido y guardado desde que existe, para que nazca lo que se anuncia. `dur` es lo que tarda en total (para la barra). */
function prepararHuevo(hv) { if (!hv.genes && !hv.genesFijos) hv.genesFijos = genesAlAzar(); if (!hv.dur) hv.dur = Math.max(hv.t, tiempoHuevo(hv.linea)); if (hv.brilla == null && window.tocaBrillo) hv.brilla = tocaBrillo(hv.brillan || 0) ? 1 : 0; /* brillante o no: también decidido desde que existe */ return hv; }
const textoTiempo = (s) => { s = Math.max(0, Math.ceil(s)); const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60); return hh ? `${hh} h ${mm} min` : mm ? `${mm} min` : `${s} s`; };
/* Si el reloj del móvil se atrasa, las esperas guardadas quedaban en el futuro («vuelve a comer en 72 h»): ninguna puede pasar de lo que dura */
function ajustaEsperas() {
  if (window.DIA_SIM != null) return; const ya = Date.now(), tope = (o, k, max) => { if (o && o[k] > ya + max) o[k] = ya + max; };
  for (const id in E.cr) { const c = E.cr[id]; tope(c, 'criaHasta', c.sexo === 'H' ? 864e5 : 36e5); tope(c, 'comio', 0); tope(c, 'casaT', 0); }
  for (const k in E.minij || {}) tope(E.minij, k, 0);
  tope(E, 'jComida', 0); tope(E, 'jJuego', 0); tope(E.casa && E.casa.d, 't', 6e5);
  for (const q of E.expe || []) if (q && q.ini > ya) { q.fin -= q.ini - ya; q.ini = ya; }
}
function sinConexion() {
  ajustaEsperas();
  const fuera = Math.max(0, (Date.now() - (E.ultimo || Date.now())) / 1000);
  for (const hv of E.huevos || []) hv.t -= fuera; // los huevos siguen incubándose con el juego cerrado
  premioAusencia(fuera);
}
// Oro y experiencia por el tiempo que el juego no ha corrido (cerrado, o congelado por el móvil en segundo plano), hasta 8 h.
function premioAusencia(seg) {
  seg = Math.min(8 * 3600, seg);
  if (seg < 120 || !E.equipo.length) return;
  const nv = nivelProf(E.prof), bajas = (seg / 9) * 0.4 * (1 + 0.15 * mej('descanso'));
  const oro = Math.round(bajas * 4 * nv * (1 + 4 * arranque()) /* en el primer acto, el mismo empujón que las bajas; la experiencia no, o se subirían niveles durmiendo */ * (1 + 0.08 * mej('codicia')) * (1 + XT('fuera'))), exp = Math.round(bajas * 8 * nv * (1 + 0.08 * mej('sabiduria')) * (1 + XT('fuera')));
  const nv0 = E.equipo.reduce((t, id) => t + E.cr[id].nivel, 0);
  E.oro += oro; E.equipo.forEach((id) => darExp(E.cr[id], exp)); E.caja.forEach((id) => darExp(E.cr[id], Math.round(exp * 0.3)));
  const cofres = Math.min(6, Math.floor(bajas * 0.02)); for (let i = 0; i < cofres; i++) darObjeto(crearObjeto(nv, (E.prof + 200 * (E.dif || 0)) * 0.04)); /* y unos cofres para abrir al volver (hasta 6) */
  const niveles = E.equipo.reduce((t, id) => t + E.cr[id].nivel, 0) - nv0;
  if (window.MOVIL && typeof window.mostrarVuelta === 'function') window.mostrarVuelta({ seg, oro, exp, cofres, niveles });
  else aviso(`Mientras no estabas: +${fmt(oro)} oro y +${fmt(exp)} exp` + (cofres ? ` y ${cofres} cofres` : ''), '#ffd36b');
}
function arrancar() {
  if (!E.equipo.length) { S.fase = 'elegir'; return; }
  if (E.llaveEnUso) { E.materiales.llave = (E.materiales.llave || 0) + 1; E.llaveEnUso = 0; } /* duelo de la Guarida cortado al cerrar */
  fondo = crearFondo(zonaDe(E.prof)); sinConexion();
  E.equipo.forEach((id) => { const c = E.cr[id]; if (c.vida <= 0) c.vida = st(c).vida; });
  if (!E.maz) return nuevaPlanta(E.prof);
  const cel = celdaEn(E.maz, E.maz.pos); S.fundido = 1;
  if (cel.hecho) siguiente(); else entrarSala(cel);
}
let antes = performance.now();
{ let oculto = 0, tOculto = 0; document.addEventListener('visibilitychange', () => {
  if (document.hidden) { oculto = E.ultimo = Date.now(); tOculto = T; guardar(); return; } // en el móvil, cerrar la app desde aquí no avisa: se guarda al ocultarla
  if (!oculto) return; const falta = (Date.now() - oculto) / 1000 - (T - tOculto); oculto = 0; ajustaEsperas(); // solo el tiempo que el juego estuvo parado de verdad (en segundo plano puede seguir corriendo y ya contó los huevos)
  if (falta > 1) { E.huevos.forEach((h) => { h.t -= falta; }); premioAusencia(falta); }
}); window.addEventListener('pagehide', guardar); }
function cuadro() {
  try {
    const ahora = performance.now(), dt = PRUEBA ? 1 / 60 : Math.min(0.1, (ahora - antes) / 1000); antes = ahora;
    const pausaTuto = window.tuto && window.tuto.activo && window.MOVIL && (panelAbierto || S.verJardin || !!((TUTOS[window.tuto.k] || [])[window.tuto.i] || {}).el); /* y también mientras el tutorial te pide tocar algo: el combate solo corre en los pasos de mirar */ // en un tutorial, el combate espera mientras no lo miras
    const pausaDex = window.MOVIL && panelAbierto && pest === 'dex'; /* mirando la Kizunadex el combate espera */
    const freno = TURBO === 1 && ahora < (S.freno || 0) ? 0.12 : 1; // los golpes fuertes se clavan unas centésimas
    if (!pausaTuto && !pausaDex && !window.pausaEscena /* evolución a pantalla completa (escenas.js) */) { for (let i = 0; i < TURBO; i++) actualizar(dt * PASO * freno); if (freno < 1) for (const hv of E.huevos) if (hv.t > 25) hv.t -= dt * (1 - freno); /* un golpe clavado no retrasa la cuenta atrás de los huevos */ }
    else { if (S.fundido > 0) S.fundido -= dt * 2; /* el fundido entre fases termina siempre: si el tutorial paraba el combate a mitad, la pantalla (y luego el jardín entero) se quedaba casi negra */ for (const hv of E.huevos) if (hv.t > 25) hv.t -= dt; } /* el combate espera, pero la cuenta atrás de los huevos no se para (tampoco nacen a mitad de un tutorial) */
    const tapado = window.MOVIL && panelAbierto && document.body.classList.contains('menu-lleno') && !document.pictureInPictureElement; /* con un menú a pantalla completa no se ve la escena, pero se seguía dibujando entera debajo: al ir derecho al Criadero desde la pastilla, a 8 cuadros por segundo. En la ventanita flotante sí se ve */
    if (!window.escenaTapa && !tapado && (TURBO === 1 || (cuadro.n = (cuadro.n || 0) + 1) % 20 === 0)) dibujar(); // en las simulaciones casi no se dibuja: nadie lo ve (y con una escena tapándolo todo, tampoco)
    if (typeof alCuadro === 'function') alCuadro(dt);
  } catch (e) { console.error(e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : e); } // un fallo en un fotograma no debe parar el juego entero (se apunta dónde fue)
  if (!PRUEBA) requestAnimationFrame(cuadro);
}
window.addEventListener('load', () => {
  arrancar(); window._arrancado = true;
  if (PRUEBA) setInterval(cuadro, 16); else requestAnimationFrame(cuadro);
  setInterval(guardar, 10000);
});
window.addEventListener('beforeunload', guardar);

// ---------- Habilidades por runas: 10 por tipo ----------
const MAPA_VIEJO = { h1: 'golpe', h2: 'zona', p: 'escudo' };
for (const k in Object.assign({}, E.runas)) { const [el, v] = k.split(':'); if (MAPA_VIEJO[v]) { E.runas[el + ':' + MAPA_VIEJO[v]] = (E.runas[el + ':' + MAPA_VIEJO[v]] || 0) + E.runas[k]; delete E.runas[k]; } }
for (const id in E.cr) { const h = E.cr[id].hab || {}; for (const v in MAPA_VIEJO) if (h[v]) { h[MAPA_VIEJO[v]] = h[v]; delete h[v]; } E.cr[id].hab = h; }
const rangoHab = (c, k) => (c.hab && c.hab[k]) || 0;
function skillsDe(c) {
  const H = HABS[elemDe(c)];
  if (c.salvaje) return c.jefe ? (E.prof < 2 ? [] : E.prof < 5 ? [{ d: H[0], rango: 1 }] : [{ d: H[0], rango: 2 }, { d: H[1], rango: 2 }, { d: H[7], rango: 1 }]) : E.prof >= 3 && Math.random() < 0.5 ? [{ d: H[0], rango: 1 }] : [];
  const act = activasDe(c);
  return act.map((k) => H.find((d) => d.k === k)).filter((d) => d && rangoHab(c, d.k) > 0).map((d) => ({ d, rango: rangoHab(c, d.k) })); /* en el orden en que las has puesto: si hay dos listas, sale antes la primera (antes mandaba el orden de la tabla y elegir no cambiaba nada) */
}
const costeRuna = (rango) => 1 + Math.floor(rango / 10); // runas para subir un rango (la pestaña Habilidades usa lo mismo)
/* Relevo (25-12-2026): las runas se quedaban para siempre en quien las gastó (354 en el inicial a las 20 h), así que criar uno mejor no servía: empezaba de cero. Ahora quien entra en el equipo puede quedarse con lo de quien sale (relevo, en ui.js), Habilidades deja traer las de uno guardado del mismo tipo (traerHab) y, al liberarlo o entregarlo, vuelven. */
const costeRango = (r) => { let s = 0; for (let i = 0; i < r; i++) s += costeRuna(i); return s; }, runasEn = (c) => HABS[elemDe(c)].reduce((t, d) => t + costeRango(rangoHab(c, d.k)), 0);
function cambiaHab(a, b) { const v = [a, b].map((c) => c.vida / (st(c).vida || 1)), h1 = a.hab, q = a.activas; a.hab = b.hab; a.activas = b.activas; b.hab = h1; b.activas = q; verStats++; [a, b].forEach((c, i) => { c.vida = v[i] * st(c).vida; }); sucio = true; }
function devuelveRunas(c) { const el = elemDe(c); let n = 0; for (const d of HABS[el]) { const s = costeRango(rangoHab(c, d.k)); if (s) E.runas[el + ':' + d.k] = (E.runas[el + ':' + d.k] || 0) + s; n += s; } if (n && totRunas(E.runas) > capRunas()) E.sinVender = Math.max(E.sinVender || 0, Date.now() + 600000); /* diez minutos para gastarlas aunque no quepan */ return n; }
function subirHabilidad(c, k) {
  const clave = elemDe(c) + ':' + k, coste = costeRuna(rangoHab(c, k));
  if (!(E.runas[clave] >= coste) || rangoHab(c, k) >= RANGO_MAX) return;
  const v0 = st(c).vida; E.runas[clave] -= coste; const rg = (c.hab[k] = rangoHab(c, k) + 1), el = elemDe(c), d = HABS[el].find((x) => x.k === k), hito = rg > 1 && HITOS_HAB.includes(rg); if (rg === 1 && c.activas && !c.activas.includes(k) && activasDe(c).length < MAX_ACTIVAS) c.activas.push(k); /* recién aprendida y con hueco libre: se pone sola (antes, si habías tocado las casillas, se quedaba apagada sin avisar) */ verStats++; sucio = true;
  if (c.vida > 0) c.vida = Math.min(st(c).vida, c.vida + Math.max(0, st(c).vida - v0)); // la vida que gana la tiene ya
  if (TURBO > 1 || !d) return;
  const cifra = (q) => +(efectoHab(d, q, el).match(/(\d+) %/) || [0, 0])[1], sube = rg === 1 ? '¡Aprendida!' : cifra(rg) > cifra(rg - 1) ? `+${cifra(rg) - cifra(rg - 1)} %` : 'Nivel ' + rg;
  S.habSube = { c: c.id, k, t: Date.now(), txt: hito ? '¡Mejora!' : sube }; sfx(hito || rg === 1 ? 'registro' : 'nivel');
  if (hito) aviso(`¡${d.nombre} nivel ${rg}: ${textoHito(d, rg)}!`, '#ffd36b');
  else if (!panelAbierto) { const r = E.equipo.includes(c.id) && RT(c.id); if (r && r.x != null) flotar(r.x, SUELO - 58, `${d.nombre} nv. ${rg}`, '#ffd36b', 12); } // con las runas automáticas también se ve
}
function darRuna() {
  const c = E.cr[elige(E.equipo)], el = elemDe(c), d = runaAlAzar(el), clave = el + ':' + d.k;
  E.runas[clave] = (E.runas[clave] || 0) + 1;
  S.cofres.push({ col: '#e8302a', txt: 'Runa: ' + d.nombre, t: 3, runa: [el, d.k] }); if (S.cofres.length > 3) S.cofres.shift();
  if (E.autoHab && mej('auto_runas') > 0) { const x = E.equipo.map((id) => E.cr[id]).find((y) => elemDe(y) === el && rangoHab(y, d.k) < RANGO_MAX); if (x) subirHabilidad(x, d.k); }
  sucio = true;
}
function tickEstado(r, dt) {
  r.cds = r.cds || {}; for (const k in r.cds) r.cds[k] -= dt; if (r.gcd > 0) r.gcd -= dt;
  if (r.buff > 0) r.buff -= dt;
  if (r.dot && r.c && r.c.vida > 0) {
    if (!r.jug) apuntaDano(r.dot.de, Math.min(r.c.vida, r.dot.v * dt)); r.dot.t -= dt; r.c.vida = Math.max(0, r.c.vida - r.dot.v * dt);
    if (Math.random() < dt * 6) S.part.push({ x: r.x + (Math.random() - 0.5) * 14, y: SUELO - 8 - Math.random() * 20, vx: 0, vy: -20, t: 0.4, col: r.dot.col, g: 0 });
    if (r.c.vida <= 0 && !(r.jug && window.SALVA && SALVA(r.c, r))) { if (r.jug) aviso(nombreDe(r.c) + ' cae por ' + r.dot.cond, '#ff9a8a'); else muereEnemigo(r); }
    if (r.dot && r.dot.t <= 0) r.dot = null;
  }
}
function turnoDe(c, r, origen, rivales, esJugador) {
  const s = st(c), el = elemDe(c), at = { x: origen.x, y: origen.y, elem: el, atq: s.atq * (1 + (r.buff > 0 ? r.buffV : 0)) * (T < (r.debilHasta || 0) ? 0.75 : 1), crit: s.crit + ((RASGO_TIPO[el] || {}).crit || 0), c };
  r.cds = r.cds || {}; r.anim = 'ataque'; r.tAnim = 0.22;
  const aliados = esJugador ? equipoVivo().map((x) => Object.assign(RT(x.id), { c: x, jug: true })) : S.enemigos.filter((e) => e.c.vida > 0); // un Kizuna que entra al equipo en pleno combate (captura, huevo) aún no tenía .c y congelaba el juego
  const bajo = aliados.map((a) => ({ a, f: a.c.vida / st(a.c).vida })).sort((p, q) => p.f - q.f)[0];
  const listos = r.gcd > 0 || S.bloqueoHab > 0 ? [] : skillsDe(c).filter((x) => !(r.cds[x.d.k] > 0));
  const el2 = listos.find((x) => x.d.cura && bajo && bajo.f < 0.55) || listos.find((x) => x.d.esc && bajo && bajo.f < 0.8 && !(bajo.a.escudo > 0)) || listos.find((x) => x.d.buff && !(r.buff > 0)) || listos.find((x) => x.d.mult);
  const obj = (window.BLANCO && BLANCO(rivales, esJugador)) || (!esJugador && rivales.length > 1 && Math.random() < 0.25 ? elige(rivales) : rivales[0]); /* BLANCO: a quién se pega con ciertos únicos y Guaridas (unicos.js) */
  r.x += (esJugador ? 1 : -1) * S.lado * (el2 ? 15 : 8); // se lanza hacia delante al atacar y vuelve a su sitio
  if (!el2) { lanzar(at, obj, 1 / RITMO); return s.cad * (T < (r.lentoHasta || 0) ? 1.4 : 1); }
  const d = el2.d, RS = RASGO_TIPO[el] || {}, H = c.salvaje ? { cd: 0, x: 0 } : hitosHab(el2.rango), m = (c.salvaje ? 1 + 0.05 * (el2.rango - 1) : fuerzaHab(el2.rango)) * (d.cura || d.esc ? 1 + 0.25 * H.x : 1), dur = (d.dur || 0) + 2 * H.x; // los salvajes, como siempre: su fuerza ya sube con la fase
  const mult = (d.mult || 0) * (RS.mult || 1), golpes = (d.golpes || 1) + (d.mult && !d.zona ? RS.golpeExtra || 0 : 0) + (d.mult && !d.dot ? H.x : 0);
  r.cds[d.k] = d.cd * (RS.cd || 1) * (1 - 0.08 * H.cd) * (esJugador ? 1 - XT('cd') : 1); r.gcd = 0.8; S.bloqueoHab = 0.6; r.anim = d.zona ? 'hab2' : 'hab1'; r.tAnim = d.zona ? 0.5 : 0.4;
  if (window.FXG && FXG.activo()) FXG.habilidad(c, d, el2.rango, el, r, d.mult ? (d.zona ? rivales : [obj]) : d.zona ? aliados : [bajo ? bajo.a : r], esJugador); else flotar(origen.x, origen.y - 16, d.nombre, ELEMENTOS[el].claro, 12);
  if (!(window.MOVIL && window.FXG && FXG.activo())) aviso(`${nombreDe(c)} usa ${d.nombre}`, esJugador ? ELEMENTOS[el].claro : '#ff9a8a', true); // en el móvil el nombre del ataque ya sale sobre el Kizuna; prioridad baja: no tapa cofres, capturas ni nacimientos
  if (c.jefe) { onda(origen.x, SUELO - 20, '#b04aff', 'jefe'); S.temblor = 0.35; chispas(origen.x, SUELO - 20, '#ff3a6a', 18, 70); }
  onda(origen.x, SUELO - 14, ELEMENTOS[el].color, 'carga');
  if (d.mult) for (const o of d.zona ? rivales : [obj]) for (let gl = 0; gl < golpes; gl++) lanzar(at, o, mult * m * (gl >= (d.golpes || 1) ? 0.5 : 1), { arriba: d.zona, grande: true, dot: d.dot ? d.dot * m * (RS.dot || 1) : 0, dur, cond: d.cond, retardo: gl * 0.15, k: d.k, rg: el2.rango, gl, roba: RS.robo || 0 }); /* el golpe extra del rayo va a mitad de fuerza; el robo de vida se calcula sobre el daño que entra de verdad (en impacto) */
  if (d.mult && d.zona && fxMovil(el, d.k)) { const v = rivales.filter((e) => e.c.vida > 0); if (v.length) efectoM(el, d.k, v.reduce((a, e) => a + e.x, 0) / v.length, SUELO, true, 1, el2.rango); }
  const dest = d.zona ? aliados : [bajo ? bajo.a : r];
  if (d.cura) for (const a of dest) { const v = st(a.c).vida * d.cura * m * (RS.cura || 1) * (esJugador ? 1 + 0.06 * mej('curacion') : 1); /* las estrellas solo valen para tu equipo */ if (RS.curaEscudo) a.escudo = Math.max(a.escudo || 0, v * RS.curaEscudo); curar(a.c, v); chispas(a.x, SUELO - 12, '#8fffb0', 8, 30); onda(a.x, SUELO - 14, '#7fffa0', 'cura'); flotar(a.x, SUELO - 34 + (a.dy || 0), '+' + Math.round(v), '#8fffb0', 12); }
  if (d.esc) for (const a of dest) { a.escudo = st(a.c).vida * d.esc * m * (RS.esc || 1) * (esJugador ? 1 + 0.06 * mej('escudos') : 0.5); /* los enemigos, escudos a la mitad y sin tus estrellas: si no, un jefe se protegía más rápido de lo que se le podía hacer daño */ chispas(a.x, SUELO - 14, '#9fe4ff', 8, 30); onda(a.x, SUELO - 16, '#a8e8ff', 'escudo'); }
  if ((d.cura || d.esc || d.buff) && fxMovil(el, d.k)) { const L = d.zona ? aliados : dest; if (d.zona) efectoM(el, d.k, L.reduce((q, a) => q + a.x, 0) / L.length, SUELO, true, 1, el2.rango); else for (const a of L) efectoM(el, d.k, a.x, SUELO + (a.dy || 0), false, 1, el2.rango); }
  // rasgos que actúan al lanzar: savia, frío, mente y rayo (el robo de vida va en impacto)
  if (d.mult) {
    if (RS.savia) for (const a of aliados) curar(a.c, st(a.c).vida * RS.savia * (esJugador ? 1 : 0.5)); // los enemigos, a la mitad (como sus escudos)
    for (const o of d.zona ? rivales : [obj]) { if (RS.lento) o.lentoHasta = T + RS.lento; if (RS.debil) o.debilHasta = T + RS.debil; if (RS.aturde && Math.random() < RS.aturde) { o.gcd = Math.max(o.gcd || 0, 1.2); o.tAtq = Math.max(o.tAtq || 0, 1.2); /* aturdido: tampoco ataca */ flotar(o.x, SUELO - 40, '¡Aturdido!', '#ffe14d', 11); } } }
  if (d.buff) for (const a of aliados) { a.buff = dur; a.buffV = Math.min(TOPE_PODER, d.buff * m); chispas(a.x, SUELO - 14, '#ffd36b', 8, 30); onda(a.x, SUELO - 14, '#ffd36b', 'poder'); }
  return s.cad * (T < (r.lentoHasta || 0) ? 1.4 : 1); // el frío del agua ralentiza
}

// ---------- Genes, afinidad, piedras de evolución y cría ----------
E.piedras = E.piedras || {};
if (E.habV !== 2) { for (const id in E.cr) { const H = E.cr[id].hab || {}; for (const k in H) if (typeof H[k] === 'number' && H[k] > 1) H[k] = Math.min(RANGO_MAX, 1 + 5 * (H[k] - 1)); } E.habV = 2; } // las habilidades de antes (tope 15) pasan a la escala de 100 con la misma fuerza
function genesAlAzar() { const r = () => Math.floor(Math.random() * 11); return { vida: r(), atq: r(), def: r(), vel: r() }; }
for (const id in E.cr) { const c = E.cr[id]; if (!c.genes) c.genes = genesAlAzar(); if (c.afinidad == null) c.afinidad = 0; if (c.etapa == null) { const e = etapaDe(c); c.etapa = e; } }
function darPiedra(elFijo) {
  const el = elFijo || elemDe(E.cr[elige(E.equipo)]); E.piedras[el] = (E.piedras[el] || 0) + 1;
  S.cofres.push({ col: ELEMENTOS[el].color, txt: `${PIEDRA} (${ELEMENTOS[el].nombre})`, t: 3 }); if (S.cofres.length > 3) S.cofres.shift(); sucio = true;
}
const AFIN_EVO = [0, 10, 25, 40]; // amistad mínima para evolucionar; con más amistad evoluciona antes (ver nivelEvo)
const afinEvo = (k) => (window.MOVIL && k === 1 ? 5 : AFIN_EVO[k]); /* en el móvil la primera evolución pide 5: el tutorial del jardín deja con 5-7 y, con 10, un jugador de verdad llevaba una hora sin evolucionar */
// Con 60 de amistad evoluciona 1/6 antes (nivel 30 → 25) y con la amistad al máximo, 1/3 antes (30 → 20).
const nivelEvo = (base, afin) => Math.max(5, Math.round(base * (1 - (afin >= 100 ? 1 / 3 : afin >= 60 ? 1 / 6 : 0))));
function requisitosEvo(c) {
  const F = LINEAS[c.linea].formas, sig = c.etapa + 1; if (sig >= F.length) return null;
  const el = elemDe(c);
  const nv = nivelEvo(F[sig].nivel || EVO[sig - 1], c.afinidad || 0);
  return { forma: c.brilla && window.MOVIL ? formaBrilla(F[sig]) : F[sig], nivel: nv, nivelBase: F[sig].nivel || EVO[sig - 1], afinidad: afinEvo(sig), piedra: 1, okNivel: c.nivel >= nv, okAfin: (c.afinidad || 0) >= afinEvo(sig), okPiedra: (E.piedras[el] || 0) >= 1 };
}
function evolucionar(c) {
  const q = requisitosEvo(c); if (!q || !q.okNivel || !q.okAfin || !q.okPiedra) return;
  const vieja = formaDe(c); E.piedras[elemDe(c)]--; c.etapa++; verStats++; marcaDex(c.linea + ':' + c.etapa); c.vida = st(c).vida;
  if (E.equipo.includes(c.id)) (S.evoPend = S.evoPend || {})[c.id] = vieja;
  aviso(`¡${vieja.nombre} evoluciona a ${formaDe(c).nombre}!`); sucio = true;
}
/* La cría nacía sin nada de lo que habías puesto en sus padres: con genes casi perfectos (40 contra 15) rendía lo mismo que el del equipo y criar no compensaba. En el móvil hereda lo comido por el mejor alimentado de los dos (sin sumar, que juntar dos dietas saldría regalado) y la mitad de su amistad. */
const comidoPor = (c) => Object.values(c.nut || {}).reduce((x, y) => x + y, 0), herencia = (a, b) => { const m = comidoPor(b) > comidoPor(a) ? b : a, q = { nut: { ...(m.nut || {}) }, afin: Math.floor(((a.afinidad || 0) + (b.afinidad || 0)) / 4), n: comidoPor(m) }; return q.n || q.afin ? q : null; };
const azarCria = (a, b) => { const am = ((a.afinidad || 0) + (b.afinidad || 0)) / 200; return { pMejor: 0.55 + 0.2 * am, pMut: 0.025 + 0.01 * am }; }; /* lo usan criar() y la previsión del Criadero: que digan siempre lo mismo */
const MUT_TOPE = 20;
function criar(a, b) {
  if (elemDe(a) !== elemDe(b)) return aviso('Tienen que ser del mismo tipo');
  if (a === b) return aviso('Elige dos Kizuna distintos');
  if (a.nivel < 10 || b.nivel < 10) return aviso('Los dos tienen que tener al menos nivel 10');

  // Genética al estilo ARK: cada estadística viene de un padre (55 % el mejor); 3 tiradas de mutación del 2,5 % (+2 a una estadística al azar);
  // un padre con 20 mutaciones o más ya no transmite mutaciones nuevas.
  // la amistad de los padres ayuda: hasta 75 % de heredar el mejor gen y hasta 3,5 % por tirada de mutación
  const { pMejor, pMut } = azarCria(a, b);
  const genes = {}, origen = {}, mutados = {}, ks = ['vida', 'atq', 'def', 'vel']; for (const k of ks) { const hi = Math.max(a.genes[k], b.genes[k]), lo = Math.min(a.genes[k], b.genes[k]); genes[k] = Math.random() < pMejor ? hi : lo; origen[k] = hi === lo ? '' : (genes[k] === a.genes[k] ? a : b).sexo; } /* origen y mutados: solo para la ficha del huevo */
  let mut = 0; for (let i = 0; i < 3; i++) { const p = Math.random() < 0.5 ? a : b; if ((p.mut || 0) < MUT_TOPE && Math.random() < pMut) { const k = elige(ks); genes[k] += 2; mutados[k] = (mutados[k] || 0) + 1; mut++; } }
  genes.mut = (a.mut || 0) + (b.mut || 0) + mut; /* la mutación se dice en el aviso del huevo: con dos seguidos, el segundo borraba este */
  const lnH = Math.random() < 0.5 ? a.linea : b.linea; const padre = (c) => ({ n: nombreDe(c), linea: c.linea, etapa: c.etapa || 0, nivel: c.nivel, sexo: c.sexo }); E.huevos.push(prepararHuevo({ linea: lnH, t: tiempoHuevo(lnH), genes, brillan: (a.brilla ? 1 : 0) + (b.brilla ? 1 : 0), nivel: Math.max(1, Math.floor(Math.min(a.nivel, b.nivel) * 0.95)), padres: (a.sexo === 'M' ? [a, b] : [b, a]).map(padre), origen, mutados, ...(window.MOVIL ? { hereda: herencia(a, b) } : {}) })); const am = 5 * (1 + 0.1 * mej('afinidad')); /* lo que se gana de verdad, con Cariño */ for (const x of [a, b]) x.afinidad = Math.min(100, (x.afinidad || 0) + am); aviso((mut ? `¡Huevo con mutación! +${2 * mut} en los genes` : '¡Han puesto un huevo!') + ` (+${String(Math.round(am * 10) / 10).replace('.', ',')} ♥ a los padres)`, mut ? '#c77dff' : '#ffd36b'); sucio = true;
}
// Jardín: escena con los bichos sueltos; acariciarlos sube la afinidad.
/* Un mimo cuenta cada 25 s (cada 8 s al principio, hasta 10 de amistad: es lo que pide la primera evolución). Tocar antes de tiempo no reinicia la espera (antes sí: quien tocaba seguido no subía nunca) y dice cuánto falta. */
function acaricia(c, j) { const a = Date.now(), v = c.afinidad || 0, y = SUELO - (window.MOVIL ? [42, 56, 70][Math.min(2, etapaDe(c))] : 30); /* por encima de la cabeza */ j.mimo = 1.5; if (v >= 100) return; if (window.MOVIL) S.flot = S.flot.filter((f) => f.txt[0] !== '♥'); /* el último toque sustituye al texto anterior */
  if (j.espera > a) return flotar(j.x, y, `♥ en ${Math.ceil((j.espera - a) / 1000)} s`, '#e6d8ff', 11);
  c.afinidad = Math.min(100, v + 2 * (1 + 0.1 * mej('afinidad'))); j.espera = a + (c.afinidad < 10 ? 8000 : 25000); flotar(j.x, y, '♥ ' + Math.floor(c.afinidad), '#ff8ab0', 12); }
S.verJardin = false; const jard = {}; let fondoJardin = null;
// (la amistad ya no sube sola con el tiempo en el jardín: hay que jugar con ellos, darles de comer o criarlos)
function dibujarJardin() {
  if (!fondoJardin) fondoJardin = crearFondo(ZONAS[0]);
  pintarFondo(g, fondoJardin, 0, T, 0, 0);
  const ids = [...E.equipo, ...E.caja];
  ids.forEach((id, i) => {
    const c = E.cr[id]; let j = jard[id] || (jard[id] = { x: 30 + Math.random() * 420, vx: 0, t: Math.random() * 3, mimo: -30 });
    j.t -= 1 / 60; if (j.t <= 0) { j.vx = Math.random() < 0.4 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 10); j.t = 1 + Math.random() * 3; }
    j.x = lim(j.x + j.vx / 60, 16, 464); if (j.x <= 16 || j.x >= 464) j.vx = -j.vx; j.mimo -= 1 / 60;
    const y = SUELO + 6 - (i % 3) * 4;
    pintarCriatura(g, formaDe(c), j.x, y, j.vx < 0 ? -1.1 : 1.1, T, { anim: j.mimo > 0 ? 'festejo' : j.vx ? 'andar' : null, e: 0.55, fase: id });
    if (j.mimo > 0 && Math.random() < 0.15) S.part.push({ x: j.x, y: y - 20, vx: (Math.random() - 0.5) * 10, vy: -25, t: 0.6, col: '#ff6a9a', g: 0 });
  });
}
document.getElementById('escena').addEventListener('click', (e) => {
  return;
  const r = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - r.left) * AN) / r.width;
  let mejor = null; for (const id in jard) if (E.cr[id] && (!mejor || Math.abs(jard[id].x - x) < Math.abs(jard[mejor].x - x))) mejor = id;
  if (mejor && Math.abs(jard[mejor].x - x) < 20) { acaricia(E.cr[mejor], jard[mejor]); sucio = true; }
});

// ---------- Avisos encima de la franja, burbuja de cofre, brújula, aura, escudo, sexo y jardín por tipos ----------
let avisoFuerte = 0; // hora del último aviso importante: los de prioridad baja (habilidades en combate) no lo tapan
function cadaTanto(k, seg) { if (!window.MOVIL) return true; const v = cadaTanto.v || (cadaTanto.v = {}), t = Date.now(); if (t - (v[k] || 0) < seg * 1000) return false; v[k] = t; return true; } /* en el móvil, los avisos que se repiten solos salen como mucho cada tantos segundos */
/* Varios avisos importantes a la vez salen de uno en uno, cada uno el tiempo justo de leerlo: antes el último borraba a los demás (al pasar la fase 20, el de una habilidad tapaba el del huevo). Lo que responde a un toque sale al momento y el que estaba vuelve después. */
const AV = { cola: [], txt: '', col: '', desde: 0, hasta: 0, reloj: 0, dedo: 0, toque: false }; for (const ev of ['click', 'pointerup', 'touchend']) window.addEventListener(ev, () => { AV.dedo = Date.now(); }, true);
function avisoEnCola(txt, col) {
  const ya = Date.now(), toque = ya - AV.dedo < 80, dura = 1200 + Math.min(1400, Math.max(0, String(txt).length - 20) * 25), sigue = () => { clearTimeout(AV.reloj); if (AV.cola.length) AV.reloj = setTimeout(() => { const q = AV.cola.shift(); AV.hasta = 0; if (q) aviso(q[0], q[1]); }, Math.max(0, AV.hasta - Date.now())); };
  if (ya < AV.hasta && txt !== AV.txt) { if (!toque || ya - AV.desde < 250) { if (!AV.cola.some((q) => q[0] === txt)) AV.cola.push([txt, col]); if (AV.cola.length > 4) AV.cola.shift(); sigue(); return true; } if (!AV.toque && ya - AV.desde < 900) AV.cola.unshift([AV.txt, AV.col]); }
  Object.assign(AV, { txt, col, desde: ya, hasta: ya + dura, toque }); sigue(); return false;
}
function aviso(txt, col, baja) {
  if (TURBO > 1) return; // simulaciones: nadie lo lee y llenaba la memoria de nodos sueltos
  if (!baja && window.MOVIL && avisoEnCola(txt, col)) return;
  if (baja && window.MOVIL && (panelAbierto || S.verJardin)) return; /* con un menú abierto no se ve la batalla: sus líneas solo tapan botones */
  if (baja && Date.now() - avisoFuerte < 2500) return; if (!baja) avisoFuerte = Date.now() + Math.min(3400, Math.max(0, String(txt).length - 45) * 40); /* un aviso largo no lo tapa enseguida la línea del combate */
  const log = document.getElementById('logTxt') || document.getElementById('log'); if (!log) return;
  const d = document.createElement('div'); d.className = 'linea-log' + (baja ? ' baja' : ''); d.textContent = junta(txt); d.style.color = col || '#fff';
  log.querySelectorAll('.linea-log').forEach((x) => { x.remove(); });
  log.append(d); const l = log.querySelectorAll('.linea-log'); if (l.length > 2) l[0].remove();
  setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 700); }, Math.min(6000, 2600 + Math.max(0, String(txt).length - 45) * 40)); /* los largos se quedan más para poder leerlos */
}
const _push = S.cofres.push;
S.cofres.push = function (o) {
  const log = document.getElementById('log'), id = E.equipo[0];
  return _push.call(this, o);
};
function contraste(hex) { const n = parseInt(hex.slice(1), 16); return '#' + (0xffffff - n).toString(16).padStart(6, '0'); }
function pintarAura(c, r) {
  const ia = (window.MOVIL && imagenArte(`efectos-movil/auras/${ICONO_GRADO[c.eq.colgante.r]}.png`)) || (ICONO_GRADO[c.eq.colgante.r] <= 4 && imagenArte(`efectos/aura-${ICONO_GRADO[c.eq.colgante.r]}.png`)) || imagenArte(`efectos/aura-${Math.min(4, c.eq.colgante.r)}.png`); if (ia) { const n = ia.naturalWidth / ia.naturalHeight, fr = Math.floor(T * 12) % n, sz = ia.naturalHeight, d = 80; g.drawImage(ia, fr * sz, 0, sz, sz, r.x - d / 2, SUELO - d + 6, d, d); return; }
  const hh = [29, 45, 60][Math.min(2, etapaDe(c))], an = hh * 0.42, base = contraste(ELEMENTOS[elemDe(c)].color), rar = RAREZAS[c.eq.colgante.r].color;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let capa = 0; capa < 3; capa++) {
    const k = 1.25 - capa * 0.22; g.globalAlpha = [0.22, 0.3, 0.35][capa]; g.fillStyle = [base, rar, '#ffffff'][capa];
    g.beginPath(); g.moveTo(r.x - an * k, SUELO);
    for (let i = 0; i <= 12; i++) { const u = i / 12, alto = hh * k * (0.6 + 0.55 * Math.sin(u * Math.PI)), osc = Math.abs(Math.sin(T * (13 + capa * 4) + i * 2.3)) * 10 * k; g.lineTo(r.x - an * k + u * an * 2 * k + Math.sin(T * 9 + i) * 1.5, SUELO - alto - (i % 2 ? osc : osc * 0.3)); }
    g.lineTo(r.x + an * k, SUELO); g.fill();
  }
  g.restore();
  if (Math.random() < 0.6) S.part.push({ x: r.x + (Math.random() - 0.5) * an * 2, y: SUELO - Math.random() * hh, vx: (Math.random() - 0.5) * 8, vy: -50 - Math.random() * 30, t: 0.4, col: Math.random() < 0.5 ? base : rar, g: 0 });
}
function pintarEscudo(x, y, rad) {
  g.save(); g.globalAlpha = 0.55 + Math.sin(T * 6) * 0.15; g.strokeStyle = '#a8e8ff'; g.lineWidth = 1;
  for (let i = 0; i < 6; i++) { const a0 = T * 0.8 + (i * Math.PI) / 3, a1 = a0 + Math.PI / 3 - 0.18; g.beginPath(); g.moveTo(x + Math.cos(a0) * rad, y + Math.sin(a0) * rad * 0.95); g.lineTo(x + Math.cos(a1) * rad, y + Math.sin(a1) * rad * 0.95); g.stroke(); }
  g.globalAlpha = 0.1; g.fillStyle = '#a8e8ff'; g.beginPath(); g.arc(x, y, rad * 0.95, 0, 7); g.fill(); g.restore();
}
for (const id in E.cr) if (!E.cr[id].sexo || E.cr[id].sexo === 'F') E.cr[id].sexo = E.cr[id].sexo === 'F' ? 'H' : Math.random() < 0.5 ? 'M' : 'H'; /* 'F' de pruebas viejas pasa a 'H' */
const _crear = crearCriatura;
crearCriatura = function (l, n) { const c = _crear(l, n); c.sexo = Math.random() < 0.5 ? 'M' : 'H'; return c; };
const _criar = criar;
criar = function (a, b) { if (a.sexo === b.sexo) return aviso('Hace falta un macho y una hembra'); return _criar(a, b); };
S.jardEl = 'fuego';
dibujarJardin = function () {
  if (!window.FONDO_FUERA && (!fondoJardin || fondoJardin._el !== S.jardEl)) { /* en el móvil el fondo es otro: no se bajan estas seis capas */ const el = S.jardEl, zj = Object.assign({}, ZONAS[0], { nombre: 'Jardín' }); zj._imgs = CAPAS_IMG.map(([n, vel]) => { const im = new Image(); im.onerror = () => { im.onerror = () => { im.onerror = null; im.src = `fondos/1-${n}.png`; }; im.src = `fondos/jardin-${n}.png`; }; im.src = `fondos/jardin-${el}-${n}.png`; return { im, vel, n }; }); fondoJardin = crearFondo(zj); fondoJardin._el = el; }
  if (window.FONDO_FUERA) g.clearRect(-8, -8, AN + 16, AL + 16); /* en el móvil el fondo es el bioma de su tipo */ else { g.save(); g.translate(240, 96); g.scale(1.35, 1.35); g.translate(-240, -96); pintarFondo(g, fondoJardin, 0, T, 0, 0); g.restore(); }
  // criadero: cercado a la derecha con los huevos
  const NI = window.MOVIL ? null : imagenArte('jardin-movil/nido.png'), CR = window.MOVIL ? null : imagenArte('ui/criadero.png'); if (window.MOVIL) { /* en el móvil los nidos y los huevos son los del dibujo del jardín */ } else if (NI) g.drawImage(NI, NIDO_X(), SUELO - 40, 96, 64); /* nido nuevo */ else if (CR) g.drawImage(CR, 0, 54, 100, 40); else { g.fillStyle = '#d8b050'; g.fillRect(4, 84, 86, 10); for (let i = 0; i < 70; i++) { const px = 5 + ((i * 37) % 84), py = 83 + ((i * 13) % 10); g.fillStyle = i % 3 ? '#f0d070' : '#b08830'; g.save(); g.translate(px, py); g.rotate(((i * 47) % 10 - 5) / 6); g.fillRect(-3, 0, 6, 1); g.restore(); } g.fillStyle = '#7a5230';
  for (let x = 4; x <= 88; x += 7) g.fillRect(x, 62, 2, 30); g.fillRect(4, 66, 86, 2); g.fillRect(4, 78, 86, 2); }
  if (!window.MOVIL) E.huevos.forEach((hv, i) => pintarHuevo(g, LINEAS[hv.linea].elem, NIDO_X() + 20 + i * 24, 92, T, { agita: hv.t < 10 ? 1 : 0, e: 1 }));
  const ids = [...E.equipo, ...E.caja].filter((id) => elemDe(E.cr[id]) === S.jardEl);
  const suelto = window.MOVIL && (comiendo > 0 || Date.now() < pelota.hasta); // comiendo o jugando pueden ir por todo el jardín
  ids.forEach((id, i) => {
    if (window.nidoEclosion && window.MOVIL && S.eclosion && S.eclosion.id === id) { jard[id] = { x: window.nidoEclosion().x, vx: 12, t: 1.4, mimo: -30 }; return; } /* está naciendo: sale andando de su nido */
    const [ra, rb] = rangoJ(i, ids.length);
    const c = E.cr[id]; const j = jard[id] || (jard[id] = { x: ra + 6 + Math.random() * (rb - ra - 12), vx: 0, t: Math.random() * 3, mimo: -30 }); /* el primer mimo cuenta enseguida */
    if (j.x < -900) j.x = ra + 6 + Math.random() * (rb - ra - 12);
    if (j.corral != null) { j.x = 26 + j.corral * 38; j.vx = 0; } else if (j.arrastre) { j.vx = 0; } else { j.t -= 1 / 60; if (j.t <= 0) { j.vx = Math.random() < 0.4 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 10); j.t = 1 + Math.random() * 3; }
    if (window.MOVIL && !suelto && (j.x < ra - 4 || j.x > rb + 4)) { j.vx = j.x < ra ? 26 : -26; j.t = 0.5; j.x += j.vx / 60; } /* ha acabado de comer o de jugar: vuelve andando a su rincón */
    else { const a = suelto ? JX0() : ra, b = suelto ? JX1() : rb; j.x = lim(j.x + j.vx / 60, a, b); if (j.x <= a || j.x >= b) j.vx = -j.vx; } } j.mimo -= 1 / 60;
    const y = SUELO + 6 - (i % 3) * 4;
    pintarCriatura(g, formaDe(c), j.x, y, j.vx < 0 ? -1.1 : 1.1, T, { anim: j.mimo > 0 ? 'festejo' : j.vx ? 'andar' : null, e: E.grande ? 1 : 0, fase: id });
    if (j.mimo > 0 && Math.random() < 0.15) S.part.push({ x: j.x, y: y - 20, vx: (Math.random() - 0.5) * 10, vy: -25, t: 0.6, col: '#ff6a9a', g: 0 });
    if (window.MOVIL && !(j.espera > Date.now()) && (c.afinidad || 0) < 100 && !j.arrastre) { /* un corazón: ahora un mimo le sube la amistad */ const co = imagenArte(ICO_SVG.corazon), hy = y - [36, 50, 64][Math.min(2, etapaDe(c))] - 12 + Math.sin(T * 3 + j.x * 0.05) * 1.5; g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.arc(j.x, hy, 9, 0, 7); g.moveTo(j.x - 3.5, hy + 7.5); g.lineTo(j.x, hy + 12.5); g.lineTo(j.x + 3.5, hy + 7.5); g.fill(); if (co) g.drawImage(co, j.x - 6.5, hy - 6, 13, 13); }
  });
  for (const id in jard) if (!ids.includes(+id) && !ids.includes(id)) jard[id].x = -999;
  dibujarEclosion();
  go.font = 'bold 20px Segoe UI'; go.textAlign = 'left'; go.fillStyle = ELEMENTOS[S.jardEl].color; go.strokeStyle = '#1a1420'; go.lineWidth = 4;
  const t = 'Jardín de ' + ELEMENTOS[S.jardEl].nombre + (ids.length ? '' : ' (vacío)'); go.textAlign = 'left'; go.strokeText(t, 14, 30); go.fillText(t, 14, 30); go.textAlign = 'center';
};

// ---------- Animaciones de habilidad: carga, curación, escudo, potenciar y nube de estado ----------
S.ondas = [];
function onda(x, y, col, tipo) { S.ondas.push({ x, y, col, tipo, t: 0 }); }
function dibujarOnda(o) {
  const IMG = { cura: 'cura', escudo: 'escudo', poder: 'potenciar', nube: 'estado' }[o.tipo], io = IMG && imagenArte(`efectos/${IMG}.png`);
  if (io) { const n = io.naturalWidth / io.naturalHeight, fr = Math.min(n - 1, Math.floor((o.t / 0.7) * n)), sz = io.naturalHeight; g.drawImage(io, fr * sz, 0, sz, sz, o.x - 24, o.y - 28, 48, 48); return; }
  const u = o.t / 0.7, a = 1 - u; g.save(); g.globalAlpha = Math.max(0, a); g.strokeStyle = g.fillStyle = o.col; g.lineWidth = 2;
  if (o.tipo === 'jefe') { g.lineWidth = 4; g.beginPath(); g.arc(o.x, o.y, 6 + u * 60, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#ff3a6a'; g.beginPath(); g.arc(o.x, o.y, 4 + u * 40, 0, 7); g.stroke(); }
  else if (o.tipo === 'carga') { g.beginPath(); g.arc(o.x, o.y, 22 * (1 - u) + 3, 0, 7); g.stroke(); for (let i = 0; i < 6; i++) { const an = i * 1.047 + u * 3, rr = 22 * (1 - u); g.fillRect(o.x + Math.cos(an) * rr - 1, o.y + Math.sin(an) * rr - 1, 2, 2); } }
  else if (o.tipo === 'cura') { g.beginPath(); g.ellipse(o.x, o.y + 12, 6 + u * 20, 3 + u * 6, 0, 0, 7); g.stroke(); g.fillRect(o.x - 1.5, o.y - 10 - u * 14, 3, 9); g.fillRect(o.x - 4.5, o.y - 7 - u * 14, 9, 3); }
  else if (o.tipo === 'escudo') { const rr = 8 + u * 18; g.beginPath(); for (let i = 0; i <= 6; i++) { const an = (i * Math.PI) / 3; g[i ? 'lineTo' : 'moveTo'](o.x + Math.cos(an) * rr, o.y + Math.sin(an) * rr); } g.stroke(); }
  else if (o.tipo === 'poder') { g.beginPath(); g.arc(o.x, o.y, 4 + u * 26, 0, 7); g.stroke(); for (const dx of [-8, 0, 8]) { const y = o.y - u * 22; g.beginPath(); g.moveTo(o.x + dx, y - 5); g.lineTo(o.x + dx - 3, y); g.lineTo(o.x + dx + 3, y); g.fill(); } }
  else if (o.tipo === 'nube') { for (let i = 0; i < 5; i++) { g.globalAlpha = Math.max(0, a * 0.6); g.beginPath(); g.arc(o.x + Math.cos(i * 1.3) * (6 + u * 10), o.y - u * 8 + Math.sin(i * 1.7) * 4, 4 + u * 4, 0, 7); g.fill(); } }
  g.restore();
}

function pintarAuraOscura(c, r) {
  const ia = (window.MOVIL && imagenArte('efectos-movil/auras/jefe.png')) || imagenArte('efectos/aura-jefe.png'); if (ia) { const n = ia.naturalWidth / ia.naturalHeight, fr = Math.floor(T * 12) % n, sz = ia.naturalHeight, d = 96; g.drawImage(ia, fr * sz, 0, sz, sz, r.x - d / 2, SUELO - d + 8, d, d); if (Math.random() < 0.3) S.part.push({ x: r.x + (Math.random() - 0.5) * 40, y: SUELO - Math.random() * 50, vx: 0, vy: -50, t: 0.4, col: '#ff3a6a', g: 0 }); return; }
  const hh = 46, an = hh * 0.45;
  g.save();
  for (let capa = 0; capa < 3; capa++) {
    const k = 1.35 - capa * 0.2; g.globalAlpha = [0.45, 0.4, 0.35][capa]; g.fillStyle = ['#1a0624', '#5a1a8a', '#ff2a6a'][capa];
    g.beginPath(); g.moveTo(r.x - an * k, SUELO);
    for (let i = 0; i <= 14; i++) { const u = i / 14, alto = hh * k * (0.55 + 0.6 * Math.sin(u * Math.PI)), osc = Math.abs(Math.sin(T * (9 + capa * 5) + i * 2.1)) * 12 * k; g.lineTo(r.x - an * k + u * an * 2 * k + Math.sin(T * 7 + i) * 2, SUELO - alto - (i % 2 ? osc : osc * 0.25)); }
    g.lineTo(r.x + an * k, SUELO); g.fill();
  }
  g.restore();
  if (Math.random() < 0.7) S.part.push({ x: r.x + (Math.random() - 0.5) * an * 2.4, y: SUELO - Math.random() * hh, vx: (Math.random() - 0.5) * 10, vy: -40 - Math.random() * 40, t: 0.5, col: Math.random() < 0.6 ? '#3a0a4a' : '#ff3a6a', g: 0 });
}

if (!window.ES_WEB) imagenArte('efectos/aura-jefe.png'); /* en el móvil el aura se dibuja por código (golpes.js) */
['iconos/huevo.png', 'ui/burbuja.png', 'iconos/cofre-runa.png', 'efectos/cura.png', 'efectos/escudo.png', 'efectos/potenciar.png', 'efectos/estado.png'].forEach(imagenArte);
if (!window.ES_WEB) { for (const elem of Object.keys(ELEMENTOS)) imagenArte(`iconos/huevos/${elem}.webp`); for (let r = 0; r < 10; r++) { imagenArte(`iconos/cofre-${r}.png`); if (r < 5) imagenArte(`efectos/aura-${r}.png`); /* las auras 5-9 no existen: se pedían y fallaban */ } for (const id in LINEAS) imagenArte(`sprites/anim/${id}.png`); } /* en el navegador cada imagen se pide cuando hace falta */

// Cría desde el jardín: arrastra dos bichos al cercado. Un clic sin arrastrar los acaricia.
S.corral = [];
(() => {
  const esc = document.getElementById('escena'); let drag = null;
  const xDe = (e) => { const r = esc.getBoundingClientRect(); return ((e.clientX - r.left) * AN) / r.width + (window.despJ ? window.despJ() : 0); };
  const cerca = (x) => { let m = null; for (const id in jard) if (E.cr[id] && elemDe(E.cr[id]) === S.jardEl && (!m || Math.abs(jard[id].x - x) < Math.abs(jard[m].x - x))) m = id; return m && Math.abs(jard[m].x - x) < (window.MOVIL ? [25, 36, 46][Math.min(2, etapaDe(E.cr[m]))] /* todo el dibujo, no solo el centro */ : 22) ? m : null; };
  esc.addEventListener('mousedown', (e) => { if (!S.verJardin) return; const id = cerca(xDe(e)); if (id) drag = { id, x0: xDe(e), cx: e.clientX, mov: false }; else if (!window.MOVIL && xDe(e) < 92) abrirCria(); });
  document.addEventListener('mousemove', (e) => { if (!drag) return; if (window.MOVIL) { if (Math.abs(e.clientX - drag.cx) > 8) drag = null; return; } /* en el móvil arrastrar mueve el mapa, nunca al Kizuna */ const x = xDe(e), j = jard[drag.id]; if (Math.abs(x - drag.x0) > 4) drag.mov = true; if (drag.mov) { if (j.corral != null) { S.corral = S.corral.filter((q) => q !== drag.id); j.corral = null; } j.arrastre = true; j.x = lim(x, 8, 470); } });
  document.addEventListener('mouseup', () => {
    if (!drag) return; const j = jard[drag.id], c = E.cr[drag.id]; j.arrastre = false;
    if (!drag.mov) { acaricia(c, j); sucio = true; }
    else if (j.x < 92) { j.x = 110; if (c.sexo === 'M') criaP = c.id; else criaM = c.id; abrirCria(); }
    else if (j.x < 104) j.x = 110;
    drag = null;
  });
})();

// ---------- Criadero ----------
let criaP = null, criaM = null;
const costeCria = (a) => 300 * a.nivel;
function abrirCria() { pest = 'cria'; if (!panelAbierto) abrirPanel(true); else pintarPanel(); }
// Cría: cada incubadora es un hueco para un huevo de cría (no se gasta). Máx. 5 huevos del mismo tipo a la vez.
// La madre descansa 24 h tras criar y el padre 1 h. (En las simulaciones cuenta el tiempo de juego.)
const ahoraCria = () => window.DIA_SIM != null ? (T + (window.FUERA_SIM || 0)) * 1000 : Date.now();
const huevosCria = () => E.huevos.filter((h) => h.genes);
function motivoNoCria(a, b) {
  const m = a.sexo === 'H' ? a : b, p = a.sexo === 'H' ? b : a, ahora = ahoraCria();
  if (huevosCria().length >= (E.incubadoras || 0)) return (E.incubadoras || 0) ? `Todas tus incubadoras están ocupadas (${E.incubadoras})` : 'Necesitas una incubadora (las sueltan los enemigos o se fabrican en el cubo)';
  if (huevosCria().filter((h) => LINEAS[h.linea].elem === elemDe(a)).length >= 5) return 'Ya hay 5 huevos de este tipo incubándose';
  if ((m.criaHasta || 0) > ahora) return `${nombreDe(m)} descansa: podrá criar en ${textoTiempo((m.criaHasta - ahora) / 1000)}`;
  if ((p.criaHasta || 0) > ahora) return `${nombreDe(p)} descansa: podrá criar en ${textoTiempo((p.criaHasta - ahora) / 1000)}`;
  if (E.oro < costeCria(a)) return `Cuesta ${fmt(costeCria(a))} de oro: te faltan ${fmt(Math.ceil(costeCria(a) - E.oro))}`; /* sale en el botón de criar, que entonces no enseña el precio */
  return null;
}
function criarConCoste(a, b) {
  if (!a || !b) return; /* doble toque: la pareja ya se ha soltado */
  const no = motivoNoCria(a, b); if (no) return aviso(no);
  const antes = E.huevos.length; criar(a, b);
  if (E.huevos.length > antes) { const m = a.sexo === 'H' ? a : b, p = a.sexo === 'H' ? b : a; E.oro -= costeCria(a); m.criaHasta = ahoraCria() + 24 * 3600 * 1000; p.criaHasta = ahoraCria() + 3600 * 1000; criaP = criaM = null; }
}

// Cada bicho lleva como máximo 4 habilidades activas. Sin elegir, usa las 4 de más rango.
const MAX_ACTIVAS = 4;
function activasDe(c) {
  if (c.activas) return c.activas.filter((k) => rangoHab(c, k) > 0);
  return HABS[elemDe(c)].filter((d) => rangoHab(c, d.k) > 0).sort((p, q) => rangoHab(c, q.k) - rangoHab(c, p.k)).slice(0, MAX_ACTIVAS).map((d) => d.k);
}
function alternarActiva(c, k) {
  const act = activasDe(c).slice(), i = act.indexOf(k);
  if (i >= 0) act.splice(i, 1); else { if (rangoHab(c, k) < 1) return aviso('Primero sube la habilidad con una runa'); if (act.length >= MAX_ACTIVAS) return aviso('Máximo 4 habilidades activas'); act.push(k); }
  c.activas = act; sucio = true;
}

// ---------- Recompensa fija por superar cada fase por primera vez ----------
function premioDeFase(d) {
  const D = AJUSTE.oroFaseDif ? d + 200 * (E.dif || 0) : d, g = (x) => 60 * (x + 1) * Math.pow(1.04, x); /* oro de fase continuo entre dificultades: igual en Normal y, después, crece más despacio (antes volvía a casi cero en cada dificultad) */ const p = { oro: Math.round(D <= 199 ? g(D) : g(199) * Math.pow((D + 1) / 200, 2.5)) };
  if (d % 10 === 9) p.huevo = 1; // un huevo de recompensa cada 10 fases (además, los jefes se pueden capturar)
  if (d % 10 === 9) p.runa = 1; if (d % 10 === 9) p.objeto = Math.min(4, 1 + Math.floor(d / 40)); if (d % 20 === 19) { p.piedra = 1; p.objeto = Math.min(4, 2 + Math.floor(d / 40)); p.incubadora = 1; }
  return p;
}
function premioFase(d) {
  const p = premioDeFase(d); p.oro = Math.round(p.oro * 0.6 * (1 + 0.15 * mej('oro_fase'))); E.oro += p.oro; aviso(`Fase ${Math.floor(d / PLANTAS_POR_ZONA) + 1}-${(d % PLANTAS_POR_ZONA) + 1} superada: +${fmt(p.oro)} oro`, '#ffd36b');
  { const xf = Math.round(20 * nivelProf(d) * (1 + 0.15 * mej('exp_fase'))); E.equipo.forEach((id) => darExp(E.cr[id], xf)); } // experiencia por superar la fase
  if ((d + 1) % PLANTAS_POR_ZONA === 0) { // acto completado: premio grande de oro y experiencia
    const oa = Math.round(p.oro * 2 * (1 + 0.25 * mej('oro_acto'))), xa = Math.round(200 * nivelProf(d) * (1 + 0.25 * mej('exp_acto'))); E.oro += oa; E.equipo.forEach((id) => darExp(E.cr[id], xa));
    aviso(`¡Acto ${Math.floor(d / PLANTAS_POR_ZONA) + 1} completado! +${fmt(oa)} oro y +${fmt(xa)} exp`, '#ffd36b');
  }
  if (p.huevo) { // el primero de la partida nace en 10 minutos y, si puede ser, de una especie que no tengas: así se ve nacer uno en la primera sesión (los demás tardan horas)
    const primero = d === 9 && !E.dif, Z = zonaDe(d).salvajes, nuevas = primero ? Z.filter((id) => E.dex[id + ':0'] !== 2) : [], lnH = elige(nuevas.length ? nuevas : Z);
    E.huevos.push(prepararHuevo(primero ? { linea: lnH, t: 600, dur: 600 } : { linea: lnH, t: tiempoHuevo(lnH) })); aviso(primero ? '¡Recompensa: un huevo! Nace en 10 minutos.' : p.incubadora ? '¡Recompensa: un huevo y una incubadora!' : '¡Recompensa: un huevo!', '#ffd36b'); }
  if (p.runa) darRuna(); if (p.objeto) darObjeto(forzarRareza(nivelProf(d) + 2, p.objeto)); if (p.piedra) darPiedra(); if (p.incubadora) E.incubadoras = (E.incubadoras || 0) + 1;
}
// ---------- Materiales (para el cubo) ----------
const MATERIALES = { polvo: { nombre: 'Polvo estelar', col: '#b8c8ff' }, escama: { nombre: 'Escama antigua', col: '#7fd88a' }, nucleo: { nombre: 'Núcleo de poder', col: '#ff8a5a' }, alma: { nombre: 'Fragmento de alma', col: '#ff7a5a' }, llave: { nombre: 'Llave de jefe', col: '#ffb070' } };
E.materiales = E.materiales || {};
function darMaterial(c) {
  const k = c.jefe ? (Math.random() < 0.15 ? 'nucleo' : 'escama') : Math.random() < 0.06 * (c.parte || 1) ? 'polvo' : null; if (!k) return;
  E.materiales[k] = (E.materiales[k] || 0) + 1; S.cofres.push({ col: MATERIALES[k].col, txt: MATERIALES[k].nombre, t: 3, icono: `iconos/materiales/${k}.png` });
}
// ---------- Eclosión animada del huevo ----------
function dibujarEclosion() {
  const e = S.eclosion; if (!e) return; e.t += 1 / 60; const x = S.verJardin ? mJ(367, 46) : AN / 2, y = SUELO;
  const el = LINEAS[e.linea].elem, tira = imagenArte(`efectos/eclosion/${el}.png`);
  if (tira && e.t < 2.4 && !e.sonido) {
    e.sonido = true;
    if (audioEclosionRapida) audioEclosionRapida.audio.pause();
    audioEclosionRapida = reproducirEclosion(el, true, e.t);
  }
  if (tira && e.t < 2.4) { const sz = tira.naturalHeight, fr = Math.min(23, Math.floor((e.t / 2.4) * 24)); g.drawImage(tira, fr * sz, 0, sz, sz, x - 30, y - 56, 60, 60); if (e.t > 1.9) pintarCriatura(g, e.forma, x, y, 0.3, T, { e: 0.5 + (e.t - 1.9) }); return; }
  if (e.t < 1.4) pintarHuevo(g, LINEAS[e.linea].elem, x, y, T, { agita: e.t / 1.4, k: 1.4 });
  else if (e.t < 1.7) { g.fillStyle = 'rgba(255,255,255,' + (1 - (e.t - 1.4) / 0.3) + ')'; g.beginPath(); g.arc(x, y - 18, 30 + (e.t - 1.4) * 80, 0, 7); g.fill(); if (!e.chis) { e.chis = 1; chispas(x, y - 18, '#ffffff', 30, 80); chispas(x, y - 18, ELEMENTOS[LINEAS[e.linea].elem].color, 20, 60); } }
  else if (e.t < 3.2) { pintarCriatura(g, e.forma, x, y, 0.3, T, { anim: 'festejo' }); }
  else S.eclosion = null;
}

// Factor de letra: con la franja reducida, los textos de la escena se agrandan para que se lean.
function KT() { const z = parseFloat(document.getElementById('franja').style.zoom) || 1; return z < 1 ? Math.min(2, 0.85 / z) : 1; }

// ---------- Nacimiento del primer Kizuna: escena lenta y detallada ----------
const NACER_DUR = 15; /* 2 s menos de espera tras el nacimiento: el combate empieza antes */
// Tres huecos para tu equipo a la izquierda y tres para los enemigos a la derecha; el resto queda en medio.
// En el móvil (vista recortada al centro) el combate va más junto.
// En el móvil, en dos planos: uno delante y el siguiente detrás, asomando entre los dos. Así caben bastante más grandes.
const planoDe = (i, c) => { if (!window.MOVIL || !(i % 2)) return 0; const f = c && formaDe(c), al = f && f._img && f._img.naturalWidth ? 64 * escMovil(f) * topeForma(f) : 68; return -34 - Math.max(0, Math.min(14, (68 - al) * 0.6)); }, /* cuanto más pequeño, más arriba: así el de delante no lo tapa */ pasoPlano = (r, i, dt, c) => { const p = planoDe(i, c); r.dy = r.dy == null ? p : r.dy + (p - r.dy) * Math.min(1, dt * 9); };
const _chapas = []; /* las chapas de nivel ya pintadas en este fotograma */
function XA(i) { return window.MOVIL ? 350 - Math.max(0, i) * 32 : 210 - Math.max(0, i) * 72; }
function XE(j) { const sep = S.enemigos.length > 3 ? 0.75 : 1; return window.MOVIL ? 410 + Math.max(0, j) * (S.enemigos[0] && S.enemigos[0].c.jefe ? 50 : sep < 1 ? 27 : 32) : AN - 210 + Math.max(0, j) * 72 * sep; } // cuatro, un poco más juntos para que quepan
let nacEv = {};
// Sonidos sintetizados (sin archivos): crujido, temblor, brillo y fanfarria de registro.
const pistasEclosion = new Map();
let audioNacimiento = null, audioEclosionRapida = null;
function reproducirEclosion(elem, rapida, offset) {
  const ruta = `efectos/eclosion/${rapida ? 'rapida/' : ''}${elem}.wav`;
  let plantilla = pistasEclosion.get(ruta);
  if (!plantilla) {
    plantilla = new Audio(ruta);
    plantilla.preload = 'auto';
    pistasEclosion.set(ruta, plantilla);
  }
  const audio = plantilla.cloneNode();
  const estado = { audio, fallo: false };
  audio.addEventListener('error', () => { estado.fallo = true; }, { once: true });
  audio.volume = 0.4; audio.currentTime = offset; if (!rapida) { audio.playbackRate = VEL_NAC; audio.preservesPitch = true; }
  audio.play().catch(() => { estado.fallo = true; });
  return estado;
}
let acSfx = null;
function sfx(tipo) {
  if (E.mudo || document.hidden /* parado: al volver sonarían todos de golpe */) return;
  tipo = { toca: 'golpe', placa: 'brillo', fallo: 'golpe', come: 'brillo', huevo_pon: 'brillo', mision: 'nivel', cubo: 'golpe', fusion: 'nivel', traspaso: 'registro' }[tipo] || tipo; /* los nombres nuevos son de herramientas/efectos.js (móvil) */
  try { acSfx = acSfx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const ac = acSfx, t = ac.currentTime, sal = ac.createGain(); sal.connect(ac.destination);
  const tono = (f, t0, d, tipo2, v, f2) => { const o = ac.createOscillator(), gn = ac.createGain(); o.type = tipo2; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d); gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(v, t0 + 0.01); gn.gain.exponentialRampToValueAtTime(0.0005, t0 + d); o.connect(gn); gn.connect(sal); o.start(t0); o.stop(t0 + d + 0.05); };
  const ruido = (t0, d, frec, v) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), dt = b.getChannelData(0); for (let i = 0; i < dt.length; i++) dt[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / dt.length, 3); const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), gn = ac.createGain(); src.buffer = b; fl.type = 'bandpass'; fl.frequency.value = frec; gn.gain.value = v; src.connect(fl); fl.connect(gn); gn.connect(sal); src.start(t0); };
  if (tipo === 'golpe') { tono(140, t, 0.18, 'sine', 0.25, 70); ruido(t, 0.08, 600, 0.3); }
  else if (tipo === 'crack') { ruido(t, 0.12, 2400, 0.6); ruido(t + 0.05, 0.08, 3800, 0.4); }
  else if (tipo === 'brillo') { tono(300, t, 1.2, 'sine', 0.12, 1800); tono(450, t + 0.1, 1.1, 'triangle', 0.06, 2400); }
  else if (tipo === 'estallido') { ruido(t, 0.5, 1200, 0.7); tono(880, t, 0.8, 'sine', 0.12, 220); }
  else if (tipo === 'nivel') { [659, 880, 1319].forEach((f, i) => tono(f, t + i * 0.07, 0.35, 'sine', 0.07)); }
  else if (tipo === 'nacer') { [523, 659, 784, 1046].forEach((f, i) => tono(f, t + i * 0.12, 0.6, 'triangle', 0.12)); }
  else if (tipo === 'registro') { [784, 988, 1175, 1568].forEach((f, i) => tono(f, t + i * 0.09, 0.35, 'square', 0.05)); tono(1568, t + 0.4, 0.9, 'sine', 0.1); }
}
const VEL_NAC = 1.45;
function nacimientoPaso() {
  const t = S.t * VEL_NAC, x = AN / 2, el = LINEAS[S.nace].elem, col = ELEMENTOS[el].color, ev = (k, cond, fn) => { if (cond && !nacEv[k]) { nacEv[k] = 1; fn(); } };
  ev('silencio', t > 0.1, () => { if (typeof musica !== 'undefined' && musica) musica.parar(); });
  ev('pista', t > 0.1, () => { audioNacimiento = reproducirEclosion(el, false, t); });
  const respaldo = () => !audioNacimiento || audioNacimiento.fallo;
  [3.01, 3.63, 4.29, 5.04, 5.66, 6.51, 6.98, 7.37, 7.65, 8.0, 8.28, 8.62, 8.88].forEach((m, i) => ev('g' + i, t > m, () => { if (respaldo()) sfx(i % 3 === 2 ? 'crack' : 'golpe'); }));
  ev('brillo', t > 7.6, () => { if (respaldo()) sfx('brillo'); });
  ev('cascara', t > 9.23, () => { if (respaldo()) sfx('estallido'); for (let i = 0; i < 18; i++) S.part.push({ x, y: SUELO - 22, vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 50, t: 2, col: i % 2 ? '#f4ecd8' : col, g: 60 }); chispas(x, SUELO - 22, '#ffffff', 40, 70); });
  ev('nacer', t > 11.2, () => { sfx('nacer'); chispas(x, SUELO - 30, col, 30, 50); });
  ev('registro', t > 12.6, () => { sfx('registro'); mostrarRegistro(); });
  if (t > 11.5 && Math.random() < 0.1) S.part.push({ x: x + (Math.random() - 0.5) * 50, y: SUELO - 50 - Math.random() * 20, vx: 0, vy: -12, t: 1.2, col: '#ff8ab0', g: 0 });
}
function dibujarNacimiento() {
  const t = S.t * VEL_NAC, x = AN / 2, y = SUELO, el = LINEAS[S.nace].elem, col = ELEMENTOS[el].color, forma = LINEAS[S.nace].formas[0];
  if (!S.nacIni) { S.nacIni = 1; nacEv = {}; }
  // zoom de cámara lenta sobre el huevo; se abre al final
  const zoom = 1 + 0.3 * Math.min(1, t / 4) * (t > 13 ? Math.max(0, 1 - (t - 13) / 2) : 1);
  g.save(); g.translate(x, y); g.scale(zoom, zoom); g.translate(-x, -y);
  g.fillStyle = `rgba(6,4,16,${0.45 * Math.min(1, t / 3) * (t > 13 ? Math.max(0, 1 - (t - 13) / 2) : 1)})`; g.fillRect(-AN, -AL, AN * 3, AL * 3);
  const pulso = t < 9.3 ? (0.25 + 0.2 * Math.sin(t * (1.5 + t * 0.6))) * Math.min(1, t / 3) : Math.max(0, 1 - (t - 9.3) / 3);
  const gl = g.createRadialGradient(x, y - 22, 2, x, y - 22, 40); gl.addColorStop(0, col + 'cc'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = pulso; g.fillStyle = gl; g.beginPath(); g.arc(x, y - 22, 40, 0, 7); g.fill(); g.globalAlpha = 1;
  const tira = imagenArte(`efectos/eclosion/${el}.png`);
  if (tira && t < 11) { const fr = fotogramaEclosion(t), sz = tira.naturalHeight; g.imageSmoothingEnabled = false; g.drawImage(tira, fr * sz, 0, sz, sz, x - 30, y - 62, 60, 60); }
  else if (t < 9.3) {
    const golpe = [3.01, 3.63, 4.29, 5.04, 5.66, 6.51, 6.98, 7.37, 7.65, 8.0, 8.28, 8.62, 8.88].some((m) => t > m && t < m + 0.2);
    pintarHuevo(g, el, x, y, T * 0.5, { agita: golpe ? 0.6 + Math.min(0.6, (t - 3) / 8) : 0.03, k: 1.6 });
    const grieta = Math.max(0, Math.min(1, (t - 3.5) / 5)), pts = [[0, -36], [-3, -30], [2, -26], [-4, -20], [1, -15], [-2, -10]], n = Math.ceil(pts.length * grieta);
    if (n > 0) { g.save(); g.strokeStyle = '#2a1a10'; g.lineWidth = 0.8; g.beginPath(); pts.slice(0, n).forEach(([dx, dy], i) => g[i ? 'lineTo' : 'moveTo'](x + dx, y + dy)); g.stroke();
      if (t > 7.6) { g.globalAlpha = Math.min(1, (t - 7.6) / 1.5); g.strokeStyle = '#fff6c0'; g.lineWidth = 1.2; for (const [dx, dy] of pts.slice(1, n)) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx * 7, y + dy - 7); g.stroke(); } } g.restore(); }
  }
  if (t > 9.8) { const u = Math.min(1, (t - 9.8) / 2), esc = 0.3 + 0.7 * (1 - Math.pow(1 - u, 3)); pintarCriatura(g, forma, x, y, t > 12 ? 0.3 : 0, T, { e: (E.grande ? 1 : 1.3) * esc, blanco: t < 10.8, anim: t > 12 ? 'festejo' : null }); }
  g.restore();
  if (!tira && t > 9.3 && t < 10.3) { g.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (t - 9.3))})`; g.fillRect(0, 0, AN, AL); }
}
// Ficha de registro en la Kizunadex que aparece tras nacer (como al registrar una especie nueva).
function mostrarRegistro() {
  const L = LINEAS[S.nace], f = L.formas[0], lista = typeof ordenDex === 'function' ? ordenDex() : [L]; let num = 1; for (const x of lista) { if (x === L) break; num += x.formas.length; }
  const cv = typeof retrato === 'function' ? retrato(f) : document.createElement('canvas');
  const d = document.createElement('div'); d.className = 'registro'; d.style.setProperty('--ct', ELEMENTOS[L.elem].color);
  d.innerHTML = `<div class="reg-cab">¡Nuevo registro en la Kizunadex!</div><div class="reg-cuerpo"></div>`;
  const cu = d.querySelector('.reg-cuerpo'); cu.append(cv); if (window.MOVIL && !cv.classList.contains('perfil-hd')) { let n = 0; const tk = setInterval(() => { const c2 = retrato(f); if (c2.classList.contains('perfil-hd')) { const v = cu.querySelector('canvas'); if (v) v.replaceWith(c2); clearInterval(tk); } else if (++n > 25 || !d.isConnected) clearInterval(tk); }, 200); } /* el retrato HD se pide al momento: si aún no ha llegado, se cambia en cuanto llega (antes se quedaba el dibujo pequeño) */ const info = document.createElement('div');
  info.innerHTML = `<small>#${String(num).padStart(3, '0')}</small><b>${f.nombre}</b><span class="tipo" style="background:${ELEMENTOS[L.elem].color}">${ELEMENTOS[L.elem].nombre}</span>`; cu.append(info);
  const hist = (L.historia || f.diseno || '').split(/(?<=\.)\s/)[0]; if (hist) { const p = document.createElement('p'); p.className = 'reg-desc'; p.textContent = hist; d.append(p); }
  if (E.grande) { document.getElementById('franja').append(d); d.style.setProperty('left', Math.round((window.MOVIL ? AN / 2 : AN * 0.75) - d.offsetWidth / 2) + 'px', 'important'); d.style.setProperty('top', Math.round((AL - d.offsetHeight) / 2) + 'px', 'important'); }
  else { // franja pequeña: la ficha va a tamaño normal, fuera de la escena reducida, apoyada en la franja
    ipcRenderer.send('extra', 100); setTimeout(() => ipcRenderer.send('extra', 0), 7300);
    const rz = document.getElementById('raiz'), fr = document.getElementById('franja').getBoundingClientRect(), rr = rz.getBoundingClientRect(); rz.append(d); d.classList.add('reg-fuera');
    d.style.setProperty('left', Math.round(Math.min(rr.width - d.offsetWidth - 4, Math.max(4, fr.left - rr.left + fr.width * 0.72 - d.offsetWidth / 2))) + 'px', 'important'); d.style.setProperty('top', 'auto', 'important'); d.style.setProperty('bottom', Math.round(rr.bottom - fr.bottom + 2) + 'px', 'important'); } d.style.setProperty('right', 'auto', 'important'); d.style.setProperty('bottom', 'auto', 'important'); const dura = window.MOVIL ? 3600 : 6500; setTimeout(() => d.classList.add('fuera'), dura); setTimeout(() => d.remove(), dura + 700); if (window.MOVIL) { d.style.pointerEvents = 'auto'; d.onclick = () => d.remove(); }
}

// Rareza máxima según lo avanzado: al principio solo objetos comunes.
function rarezaMax() { const d = E.profMax + 200 * (E.dif || 0); return [3, 12, 30, 60, 90, 120, 145, 170, 190].filter((u) => d >= u).length; }

// Fotograma de la tira de eclosión según el tiempo de la escena (24 fotogramas).
function fotogramaEclosion(t) {
  if (t < 3) return Math.floor(t * 1.4) % 4;                 // 1-4 latido
  if (t < 6.5) return 4 + Math.min(5, Math.floor((t - 3) / 0.6));   // 5-10 temblores y primera grieta
  if (t < 9) return 10 + Math.min(5, Math.floor((t - 6.5) / 0.42)); // 11-16 grietas con luz
  if (t < 9.6) return 16 + Math.min(2, Math.floor((t - 9) / 0.2));  // 17-19 salta la cáscara
  return 19 + Math.min(4, Math.floor((t - 9.6) / 0.28));            // 20-24 destello y fragmentos
}
if (!window.ES_WEB) for (const el of Object.keys(ELEMENTOS)) imagenArte(`efectos/eclosion/${el}.png`);

// La ventana se ensancha por un lado para mostrar los cofres fuera de la franja.
ipcRenderer.on('lado', (_e, lado, px) => {
  const rz = document.getElementById('raiz'); rz.style.left = lado === 'izq' ? px + 'px' : ''; rz.style.right = lado === 'izq' ? 'auto' : ''; rz.style.width = lado ? 'calc(100% - ' + px + 'px)' : '';
  const f = document.getElementById('filaBotin'); if (f) { f.classList.toggle('der', lado === 'der'); }
});

// Cofres: cada objeto llega en un cofre que se queda a la izquierda de la franja hasta que se abre con un clic (máx. 10).
const MAX_COFRES = 10, abrirObjeto = darObjeto;
darObjeto = function (it) {
  if (window.tuto && window.tuto.activo && window.tuto.k === 'inicio' && !window.cofreTuto) return; // durante el tutorial de inicio solo cae el cofre que él da
  E.cofresP = E.cofresP || [];
  if (E.cofresP.length >= MAX_COFRES) { let i = 0; E.cofresP.forEach((x, k) => { const p = E.cofresP[i]; if (x.r < p.r || (x.r === p.r && x.poder < p.poder)) i = k; }); const peor = E.cofresP[i], entra = it.r > peor.r || (it.r === peor.r && it.poder > peor.poder), fuera = entra ? E.cofresP.splice(i, 1, it)[0] : it, v = valorVenta(fuera); E.oro += v; aviso('Cofres llenos: ' + fuera.nombre + ' vendido (+' + fmt(v) + ' oro)', '#c8c0d8'); if (entra) sucio = true; return; } /* con la cola llena se vende el peor, no siempre el nuevo */
  E.cofresP.push(it); aviso('¡Cofre ' + RAREZAS[it.r].nombre.toLowerCase() + '!', RAREZAS[it.r].color); sucio = true; pintarCofres();
};
function pintarCofres() {
  const L = E.cofresP || []; let fila = document.getElementById('filaBotin');
  if (!L.length) { if (fila) { fila.querySelectorAll('.botin').forEach((x) => x.remove()); setTimeout(() => { if (!(E.cofresP || []).length) { fila.remove(); ipcRenderer.send('izq', 0); } }, 1400); } else ipcRenderer.send('izq', 0); return; }
  if (!fila) { fila = document.createElement('div'); fila.id = 'filaBotin'; document.body.append(fila); }
  const it = L[0], col = RAREZAS[it.r].color, b = document.createElement('div'); b.className = 'botin cofre-p'; b.style.setProperty('--c', col);
  b.title = 'Cofre ' + RAREZAS[it.r].nombre.toLowerCase() + '\nClic: abrir' + (L.length > 1 ? '\nTienes ' + L.length + ' cofres' : '');
  const cv = document.createElement('canvas'); cv.width = 40; cv.height = 34; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
  const ic = imagenArte('iconos-movil/cofres/' + (it.r === 5 ? 'cofre-mitico' : ICONO_GRADO[it.r]) + '.webp') || imagenArte('iconos/cofre-' + Math.min(4, it.r) + '.png'); /* el arte de cofres sigue el orden de colores antiguo: ICONO_GRADO da el de cada grado */ if (ic) x.drawImage(ic, 3, 0, 34, 34); else { pintarCofre(x, 20, 18, 28, col); setTimeout(() => { if ((E.cofresP || [])[0] === it) pintarCofres(); }, 400); } // la imagen aún no ha cargado: se vuelve a pintar
  const pt = document.createElement('div'); pt.className = 'puntos'; for (let k = 0; k <= it.r; k++) pt.append(document.createElement('i'));
  b.append(cv, pt); if (L.length > 1) { const n = document.createElement('span'); n.className = 'cuenta'; n.textContent = L.length; b.append(n); }
  b.onclick = () => { if (Date.now() < (S._abriendo || 0)) return; const o = E.cofresP.shift(); if (o) { abrirObjeto(o); if (typeof contar === 'function') contar('cofres'); sucio = true; S._abriendo = Date.now() + 1400; } pintarCofres(); if (o) animarApertura(o); if (panelAbierto) pintarPanel(); };
  fila.querySelectorAll('.botin').forEach((x) => x.remove()); fila.prepend(b); colocarFila();
  const falta = (S._abriendo || 0) - Date.now(); if (falta > 0) { b.style.visibility = 'hidden'; setTimeout(() => { b.style.visibility = ''; }, falta); } ipcRenderer.send('izq', 104);
}
function colocarFila() { const f = document.getElementById('filaBotin'), fr = document.getElementById('franja'); if (!f || !fr) return; const hf = fr.getBoundingClientRect().height || 96; f.style.setProperty('top', 'auto', 'important'); f.style.setProperty('bottom', Math.max(0, Math.round((hf - 72) / 2)) + 'px', 'important'); }
window.addEventListener('resize', colocarFila);
// Animación al abrir: el objeto sale del cofre con un destello de su grado.
function animarApertura(o) {
  const f = document.getElementById('filaBotin'); if (!f) return; const col = RAREZAS[o.r].color, d = document.createElement('div'); d.className = 'sale-objeto'; d.style.setProperty('--c', col);
  const ic = iconoObjeto(o); d.append(ic); const n = document.createElement('small'); n.textContent = o.nombre; d.append(n); f.append(d); setTimeout(() => d.remove(), 1500);
}
setTimeout(pintarCofres, 500);

// ---------- Jardín: comedero (platos con comida) y pelota para jugar ----------
const COMIDA_CD = 10 * 60 * 1000, JUEGO_CD = 5 * 60 * 1000, PLATOS = [AN - 96, AN - 70, AN - 44];
// Zona del jardín según la pantalla: en el móvil solo se ve el centro de la escena (x 190..570), así que todo va ahí.
// En el móvil el jardín es un mapa de varias pantallas: las posiciones son del mapa entero (mundoJ pasa del dibujo a la escena) y cada Kizuna tiene su rincón. Los primeros, junto a la entrada.
const mJ = (px, si) => (window.mundoJ ? window.mundoJ(px) : si);
function rangoJ(i, n) { if (!window.MOVIL) return [JX0(), JX1()]; const c = 330 + i * Math.min(400, 2300 / Math.max(1, n)); return [mJ(Math.max(60, c - 220), 296), mJ(Math.min(2820, c + 220), 560)]; }
function NIDO_X() { return window.MOVIL ? 194 : 0; } function JX0() { return window.MOVIL ? mJ(40, 296) : 104; } function JX1() { return window.MOVIL ? mJ(2840, 560) : AN - 16; }
const PX0 = () => (window.MOVIL ? mJ(760, 302) : JX0() + 6), PX1 = () => (window.MOVIL ? mJ(1240, 470) : JX1() - 90); // la pelota no sale de la Zona de juego
setInterval(() => { const p = window.MOVIL ? [-26, 0, 26].map((d) => mJ(1640, 528) + d) : [AN - 96, AN - 70, AN - 44]; for (let i = 0; i < 3; i++) PLATOS[i] = p[i]; }, 500);
const pelota = { x: AN / 2, y: 0, vx: 0, vy: 0, hasta: 0 };
let comiendo = 0;
function hayComida() { return Date.now() - (E.jComida || 0) > COMIDA_CD; }
function pintarPlato(x, lleno) {
  const y = SUELO + 3;
  g.fillStyle = '#1a1420'; g.fillRect(x - 10, y - 5, 20, 6); g.fillStyle = '#c84a3a'; g.fillRect(x - 9, y - 4, 18, 4); g.fillStyle = '#e8705a'; g.fillRect(x - 9, y - 4, 18, 1); g.fillStyle = '#8a2a22'; g.fillRect(x - 7, y, 14, 1);
  if (lleno) { const C = ['#f0c060', '#d88a3a', '#a8d060', '#f07090']; for (let i = 0; i < 9; i++) { g.fillStyle = C[i % 4]; g.fillRect(x - 7 + ((i * 5) % 14), y - 7 + ((i * 3) % 3), 3, 3); } }
}
function pintarPelota() {
  const x = Math.round(pelota.x), y = Math.round(SUELO + 2 - pelota.y);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 5 + Math.min(3, pelota.y / 8), SUELO + 3, 10 - Math.min(6, pelota.y / 6), 2);
  g.fillStyle = '#1a1420'; g.beginPath(); g.arc(x, y - 5, 6, 0, 7); g.fill();
  g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(x, y - 5, 5, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x - 5, y - 6, 10, 2); g.fillStyle = '#ffd0d0'; g.fillRect(x - 3, y - 9, 2, 2);
}
{
  const dj = dibujarJardin;
  dibujarJardin = function () {
    const ids = [...E.equipo, ...E.caja].filter((id) => elemDe(E.cr[id]) === S.jardEl), dt = 1 / 60, jugando = Date.now() < pelota.hasta;
    // física de la pelota
    pelota.vy -= 260 * dt; pelota.y += pelota.vy * dt; pelota.x += pelota.vx * dt; if (pelota.y <= 0) { pelota.y = 0; pelota.vy = Math.abs(pelota.vy) > 30 ? -pelota.vy * 0.55 : 0; pelota.vx *= 0.9; }
    if (pelota.x < PX0() || pelota.x > PX1()) { pelota.vx = -pelota.vx * 0.8; pelota.x = lim(pelota.x, PX0(), PX1()); } pelota.vx *= 0.995;
    ids.forEach((id, i) => {
      const j = jard[id]; if (!j || j.arrastre || j.corral != null) return;
      let obj = null;
      if (comiendo > 0) obj = PLATOS[i % 3] + (i >= 3 ? 6 : 0); else if (jugando) obj = pelota.x - (i % 2 ? 12 : -12);
      if (obj == null) return;
      const dx = obj - j.x; j.t = 1;
      if (Math.abs(dx) > 4) { j.vx = Math.sign(dx) * Math.max(jugando ? 46 : 32, window.MOVIL ? Math.abs(dx) * 0.8 : 0); }
      else { j.vx = 0; if (comiendo > 0) { j.mimo = 0.3; if (Math.random() < 0.08) S.part.push({ x: j.x, y: SUELO - 4, vx: (Math.random() - 0.5) * 20, vy: -20, t: 0.4, col: '#f0c060', g: 60 }); } }
      if (jugando && Math.abs(j.x - pelota.x) < 10 && pelota.y < 6) { pelota.vx = (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * 70); pelota.vy = 90 + Math.random() * 60; j.mimo = 0.8; }
    });
    if (comiendo > 0) { comiendo -= dt; if (comiendo <= 0) ids.forEach((id) => { const c = E.cr[id], j = jard[id]; if (j) flotar(j.x, SUELO - 30, '♥ ' + Math.floor(c.afinidad || 0), '#ff8ab0', 12); }); }
    dj();
    const lleno = hayComida() || comiendo > 0; if (!window.MOVIL) PLATOS.forEach((x) => pintarPlato(x, lleno && comiendo < 4)); // en el móvil, sin platos añadidos: la comida está en los barriles del dibujo
    pintarPelota();
  };
  const esc = document.getElementById('escena');
  const pos = (e) => { const r = esc.getBoundingClientRect(); return [((e.clientX - r.left) * AN) / r.width + (window.despJ ? window.despJ() : 0), ((e.clientY - r.top) * AL) / r.height]; };
  esc.addEventListener('mousedown', (e) => {
    if (!S.verJardin) return; const [x, y] = pos(e);
    if (x > PLATOS[0] - 16 && x < PLATOS[2] + 16 && y > SUELO - 20) {
      e.stopImmediatePropagation();
      if (comiendo > 0) return;
      if (!hayComida()) { const m = Math.ceil((COMIDA_CD - (Date.now() - E.jComida)) / 60000); return aviso(`Los platos están vacíos: vuelve a haber comida en ${m} min`, '#c8c0d8'); }
      E.jComida = Date.now(); comiendo = 6; kizunaJardin().forEach((c) => darAfinidad(c, 3)); verStats++; /* la amistad se da ya: si salías del jardín antes de que acabaran se perdía, con la espera gastada */ aviso('¡A comer!', '#f0c060'); sucio = true; return;
    }
    if (Math.abs(x - pelota.x) < 12 && y > SUELO - 26 - pelota.y) {
      e.stopImmediatePropagation();
      pelota.vx = (Math.random() < 0.5 ? -1 : 1) * 110; pelota.vy = 150; pelota.hasta = Date.now() + 8000;
      if (Date.now() - (E.jJuego || 0) > JUEGO_CD) { E.jJuego = Date.now(); const L = kizunaJardin(); L.forEach((c) => darAfinidad(c, 2)); verStats++; /* se da ya, como la comida */ setTimeout(() => { if (S.verJardin) L.forEach((c) => { const j = jard[c.id]; if (j && E.cr[c.id] && elemDe(c) === S.jardEl) flotar(j.x, SUELO - 30, '♥ ' + Math.floor(c.afinidad), '#ff8ab0', 12); }); sucio = true; }, 8000); aviso('¡A jugar con la pelota!', '#ff8ab0'); }
      else aviso(`Juegan con la pelota: volverá a subir la amistad en ${Math.ceil((JUEGO_CD - (Date.now() - E.jJuego)) / 60000)} min`, '#c8c0d8');
    }
  }, true);
  esc.addEventListener('mousemove', (e) => { if (!S.verJardin) return; const [x, y] = pos(e); esc.style.cursor = (x > PLATOS[0] - 16 && x < PLATOS[2] + 16 && y > SUELO - 20) || (Math.abs(x - pelota.x) < 12 && y > SUELO - 26 - pelota.y) ? 'pointer' : ''; });
}
if (!window.ES_WEB) for (const d of ['norte', 'sur', 'este', 'oeste']) for (let r = 0; r < 10; r++) imagenArte(`iconos/gemas/${d}-${r}.png`);
