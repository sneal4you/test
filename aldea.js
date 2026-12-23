// Aldea: chat, gremios, intercambios, combates contra otros jugadores y liga con Alto Mando.
// De momento todo es local con jugadores simulados. "SERVIDOR" agrupa lo que más adelante irá a internet.

const NPC_NOMBRES = ['Kaizo', 'Mirta', 'Zorrongo', 'Lunaria', 'Takeshi', 'Brisa', 'Vortex', 'Nayeli', 'Grumo', 'Sakura', 'Tifón', 'Ojeda', 'Rayko', 'Melva', 'Tanuki', 'Iker', 'Yuna', 'Bastian', 'Kira', 'Pumba', 'Sonia', 'Drako', 'Aitana', 'Neko', 'Ruperta', 'Hiro', 'Leire', 'Gorka', 'Miyu', 'Fausto', 'Noa', 'Kenji', 'Valkiria', 'Tito', 'Akane', 'Bruno', 'Esme', 'Ryu', 'Carmela', 'Zeta'];
const FRASES = ['¿Alguien cambia un Kizuna de agua?', 'Acabo de evolucionar a mi primer Kizuna de tres formas', 'El jefe del acto 2 pega fortísimo', '¿Qué runas subís primero?', 'Busco gremio activo', 'Me ha salido un huevo dorado', '¿Alguien para un combate?', 'El Alto Mando está imposible esta semana', 'Vendo cristales del Norte', 'Buenas a todos', 'Las auras de jefe son una pasada', '¿Cuánta amistad hace falta para evolucionar?', 'Mi Selvatrón ya es nivel 30', 'Racha de 7 victorias, a por el cofre'];
const GREMIOS_NPC = ['Garras de Ámbar', 'Los Tormenta', 'Orden del Alba', 'Raíz Profunda', 'Marea Roja'];
const LOGROS_GREMIO = [
  { id: 'caza', nombre: 'Cazadores', desc: 'Derrotar 2.000 enemigos entre todos', meta: 2000, premio: { oro: 20000 } },
  { id: 'duelos', nombre: 'Duelistas', desc: 'Ganar 50 combates de liga entre todos', meta: 50, premio: { runas: 5 } },
  { id: 'fases', nombre: 'Exploradores', desc: 'Superar 100 fases entre todos', meta: 100, premio: { piedras: 2 } },
];

// ---------- estado guardado de la Aldea ----------
function semillaAldea() {
  const r = rngSem(7), jug = NPC_NOMBRES.map((nombre, i) => {
    const nivel = 2 + Math.floor(r() * 30), ids = Object.keys(LINEAS);
    const equipo = Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ linea: ids[Math.floor(r() * ids.length)], nivel: Math.max(1, nivel - Math.floor(r() * 4)), genes: { vida: Math.floor(r() * 15), atq: Math.floor(r() * 15), def: Math.floor(r() * 15), vel: Math.floor(r() * 15) }, rangos: 1 + Math.floor(r() * 6) }));
    return { id: 'npc' + i, nombre, nivel, puntos: 800 + Math.floor(r() * 1400) + nivel * 20, gremio: GREMIOS_NPC[i % GREMIOS_NPC.length], equipo };
  });
  return { jugadores: jug, chat: { general: [], gremio: [] }, gremio: null, logros: {}, cobrados: {}, ofertas: [], liga: { puntos: 1000, racha: 0, ganados: 0, perdidos: 0, defensas: [] }, aporte: { dia: '', kills: 0, cobrado: '' } };
}
E.aldea = E.aldea || semillaAldea();
const A = E.aldea;
const hoy = () => diaLocal();
const npc = (id) => A.jugadores.find((j) => j.id === id);

const SERVIDOR = {
  decir(canal, autor, txt) { const c = A.chat[canal]; c.push({ autor, txt, t: Date.now() }); if (c.length > 60) c.shift(); },
  ranking() { return [...A.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, puntos: j.puntos, gremio: j.gremio })), { id: 'yo', nombre: 'Tú', puntos: A.liga.puntos, gremio: A.gremio && A.gremio.nombre }].sort((a, b) => b.puntos - a.puntos); },
};

// ---------- actividad simulada ----------
setInterval(() => {
  if (Math.random() < 0.5) { const j = elige(A.jugadores); SERVIDOR.decir('general', j.nombre, elige(FRASES)); }
  if (A.gremio && Math.random() < 0.3) { const j = npc(elige(A.gremio.miembros)); if (j) SERVIDOR.decir('gremio', j.nombre, elige(FRASES)); }
  if (A.gremio) { A.logros.caza = (A.logros.caza || 0) + A.gremio.miembros.length * 2; A.logros.fases = (A.logros.fases || 0) + (Math.random() < 0.2 ? 1 : 0); if (Math.random() < 0.05) A.logros.duelos = (A.logros.duelos || 0) + 1; }
  if (A.ofertas.length < 6 && Math.random() < 0.3) { const j = elige(A.jugadores), ids = Object.keys(LINEAS); A.ofertas.push({ id: Date.now(), de: j.id, da: elige(ids), pide: elige(ids), nivel: Math.max(1, j.nivel - 2) }); }
  // si estás en el Alto Mando, te retan
  const pos = SERVIDOR.ranking().findIndex((x) => x.id === 'yo');
  if (pos < 5 && Math.random() < 0.15) { const j = elige(A.jugadores), gana = poderEquipo(E.equipo.map((id) => E.cr[id])) * (0.8 + Math.random() * 0.5) > poderNpc(j); A.liga.defensas.unshift({ rival: j.nombre, gana, t: Date.now() }); A.liga.defensas.length = Math.min(A.liga.defensas.length, 8); A.liga.puntos += gana ? 8 : -12; }
  if (panelAbierto && pest === 'aldea') sucio = true;
}, 15000);
// aporte diario al gremio
const _muere = muereEnemigo;
muereEnemigo = function (e) { if (S.duelo) return; if (A.aporte.dia !== hoy()) A.aporte = { dia: hoy(), kills: 0, cobrado: A.aporte.cobrado }; A.aporte.kills++; if (A.gremio) A.logros.caza = (A.logros.caza || 0) + 1; return _muere(e); };

// ---------- combates asíncronos contra copias de equipos ----------
function poderEquipo(lista) { return lista.reduce((a, c) => { const s = st(c); return a + s.atq * s.vida / s.cad; }, 0); }
function copiaNpc(b) { return { npc: true, linea: b.linea, nivel: b.nivel, genes: b.genes, etapa: LINEAS[b.linea].formas.length - 1 > 0 && b.nivel >= 20 ? Math.min(2, LINEAS[b.linea].formas.length - 1) : b.nivel >= 8 ? Math.min(1, LINEAS[b.linea].formas.length - 1) : 0, afinidad: 30, hab: Object.fromEntries(HABS[LINEAS[b.linea].elem].map((d, i) => [d.k, i < 4 ? b.rangos : 0])), eq: {} }; }
function poderNpc(j) { return poderEquipo(j.equipo.map(copiaNpc)); }
function retar(j) {
  if (S.duelo || S.fase === 'elegir') return;
  S.duelo = j; S.dueloCamino = false; S.proy = []; S.prop = null; S.paso = null; if (typeof limpiarEstados === 'function') limpiarEstados();
  S.nComb = (S.nComb || 0) + 1; // número de combate (para el detector de atasco)
  S.enemigos = j.equipo.map((b, k) => { const c = copiaNpc(b); c.vida = st(c).vida; return { c, n: 90 + k, x: AN / 2 + 300, yaw: 0, flash: 0, anim: null, tAnim: 0, tAtq: 1 + k * 0.3, tH1: 5, tH2: 9, ko: 0, entra: 1, cds: {} }; });
  E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; });
  S.fase = 'combate'; S.t = 0; if (typeof precargaCombate === 'function') precargaCombate(); aviso(`¡Combate contra ${j.nombre}!`, '#ffd36b'); abrirPanel(false); // S.t: reloj del combate (límite LIMITE_COMBATE)
}
const _vic = victoria, _der = derrota;
victoria = function () { if (S.duelo) return finDuelo(true); return _vic(); };
derrota = function () { if (S.duelo) return finDuelo(false); return _der(); };

// ---------- intercambios ----------
const sumaGenes = (c) => { const g = (c && c.genes) || {}; return (g.vida || 0) + (g.atq || 0) + (g.def || 0) + (g.vel || 0); };
// De los tuyos de esa especie se entrega el de peores genes (a igualdad, el de menos nivel): antes se iba el primero del jardín, aunque fuera el bueno, y sin decir cuál.
const elegidoCambio = (o) => E.caja.map((id) => E.cr[id]).filter((c) => c && c.linea === o.pide).sort((a, b) => sumaGenes(a) - sumaGenes(b) || a.nivel - b.nivel)[0];
function aceptarOferta(o) {
  const mio = elegidoCambio(o);
  if (!mio) return aviso('No tienes ese Kizuna en el jardín');
  for (const t in mio.eq) if (mio.eq[t]) desequipar(mio, t); // su equipo vuelve a la mochila (antes se perdía con él)
  E.caja.splice(E.caja.indexOf(mio.id), 1); delete E.cr[mio.id];
  E.huevos.push({ linea: o.da, t: tiempoHuevo(o.da), genesFijos: o.genes }); /* los genes anunciados van en el huevo (antes se escribían encima de los de otro Kizuna del jardín) */
  A.ofertas = A.ofertas.filter((x) => x !== o); aviso(`Intercambio hecho: recibes un huevo de ${LINEAS[o.da].formas[0].nombre}`, '#8fffb0'); sucio = true;
}
function publicarOferta(c) {
  const j = elige(A.jugadores), ids = Object.keys(LINEAS);
  for (const t in c.eq) if (c.eq[t]) desequipar(c, t); // su equipo vuelve a la mochila
  E.caja.splice(E.caja.indexOf(c.id), 1); delete E.cr[c.id];
  const ln = elige(ids); E.huevos.push({ linea: ln, t: tiempoHuevo(ln) });
  aviso(`${j.nombre} acepta tu ${formaDe(c).nombre} y te da un huevo de ${LINEAS[ln].formas[0].nombre}`, '#8fffb0'); sucio = true;
}

// ---------- interfaz ----------
PEST.aldea = 'Aldea';
let aldeaTab = 'chat', ofertaSel = null;
const _desb = desbloqueada;
desbloqueada = function (k) { return k === 'aldea' ? E.profMax >= 20 : _desb(k); };
function pAldea() {
  const tabs = h('div', { class: 'actos' }, [['chat', 'Chat'], ['gremio', 'Gremio'], ['liga', 'Liga'], ['cambio', 'Cambios']].map(([k, t]) => h('button', { class: aldeaTab === k ? 'activo' : '', onclick: () => { aldeaTab = k; pintarPanel(); } }, t)));
  return [tabs, ...({ chat: aChat, gremio: aGremio, liga: aLiga, cambio: aCambio }[aldeaTab]())];
}
let canalSel = 'general';
function aChat() {
  const caja = h('div', { class: 'chat' }, A.chat[canalSel].slice(-40).map((m) => h('div', null, h('b', { style: m.autor === 'Tú' ? 'color:#8fffb0' : '' }, m.autor + ': '), m.txt)));
  setTimeout(() => (caja.scrollTop = 1e6), 0);
  const entrada = h('input', { class: 'entrada', placeholder: 'Escribe un mensaje…', maxlength: 120, onkeydown: (e) => { if (e.key === 'Enter' && entrada.value.trim()) { SERVIDOR.decir(canalSel, 'Tú', entrada.value.trim()); entrada.value = ''; pintarPanel(); } } });
  const EMO = ['😀', '😂', '😍', '😎', '😭', '😡', '👍', '👎', '🔥', '💧', '🌿', '⚡', '🥚', '🏆', '❤️', '✨'];
  const emojis = h('div', { class: 'emojis' }, EMO.map((x) => h('span', { onclick: () => { entrada.value += x; entrada.focus(); } }, x)));
  return [h('div', { class: 'subtabs' }, h('button', { class: canalSel === 'general' ? 'activo' : '', onclick: () => { canalSel = 'general'; pintarPanel(); } }, 'General'), h('button', { class: canalSel === 'gremio' ? 'activo' : '', disabled: !A.gremio, onclick: () => { canalSel = 'gremio'; pintarPanel(); } }, 'Gremio')), caja, h('div', { class: 'fila-chat' }, entrada, h('button', { onclick: () => { if (entrada.value.trim()) { SERVIDOR.decir(canalSel, 'Tú', entrada.value.trim()); entrada.value = ''; pintarPanel(); } } }, 'Enviar')), emojis];
}
function aGremio() {
  if (!A.gremio) {
    return [h('p', { class: 'tenue' }, 'No estás en ningún gremio.'),
      h('input', { id: 'nomGremio', class: 'entrada', placeholder: 'Nombre del gremio nuevo', maxlength: 24 }), h('button', { disabled: E.oro < 5000, onclick: () => { const n = (document.getElementById('nomGremio').value || '').trim(); if (!n) return aviso('Escribe un nombre'); E.oro -= 5000; A.gremio = { nombre: n.slice(0, 24), miembros: [], creado: true }; pintarPanel(); } }, 'Fundar gremio (5.000 oro)'),
      h('h3', null, 'Gremios abiertos'),
      ...GREMIOS_NPC.map((g) => h('div', { class: 'linea' }, h('div', null, h('b', null, g), h('small', { class: 'tenue' }, ` · ${A.jugadores.filter((j) => j.gremio === g).length} miembros`)), h('button', { onclick: () => { A.gremio = { nombre: g, miembros: A.jugadores.filter((j) => j.gremio === g).map((j) => j.id) }; pintarPanel(); } }, 'Unirse')))];
  }
  const part = A.aporte.dia === hoy() && A.aporte.kills >= 50, cobrada = A.aporte.cobrado === hoy();
  return [h('h3', null, `${A.gremio.nombre} · ${A.gremio.miembros.length + 1} miembros`),
    h('div', { class: 'linea' }, h('div', null, h('b', null, 'Participación diaria'), h('small', { class: 'tenue' }, ` · derrota 50 enemigos hoy (${A.aporte.dia === hoy() ? A.aporte.kills : 0}/50)`)),
      h('button', { disabled: !part || cobrada, onclick: () => { A.aporte.cobrado = hoy(); E.oro += 2000 + nivelProf(E.prof) * 100; darRuna(); pintarPanel(); } }, cobrada ? 'Cobrada' : 'Cobrar')),
    h('h3', null, 'Logros del gremio'),
    ...LOGROS_GREMIO.map((l) => { const v = Math.min(l.meta, Math.floor(A.logros[l.id] || 0)), hecho = v >= l.meta, cob = A.cobrados[l.id];
      return h('div', { class: 'linea' }, h('div', null, h('b', null, l.nombre), h('small', { class: 'tenue' }, ` · ${l.desc}`), medidor(v / l.meta, '#ffd36b'), h('small', null, `${fmt(v)} / ${fmt(l.meta)}`)),
        h('button', { disabled: !hecho || cob, onclick: () => { A.cobrados[l.id] = 1; if (l.premio.oro) E.oro += l.premio.oro; for (let i = 0; i < (l.premio.runas || 0); i++) darRuna(); for (let i = 0; i < (l.premio.piedras || 0); i++) darPiedra(); pintarPanel(); } }, cob ? 'Cobrado' : 'Cobrar')); }),
    h('h3', null, 'Miembros'), h('div', { class: 'mini tenue' }, ['Tú', ...A.gremio.miembros.map((id) => npc(id).nombre)].join(' · ')),
    h('button', { onclick: () => { A.gremio = null; pintarPanel(); } }, 'Salir del gremio')];
}
function aLiga() {
  const rk = SERVIDOR.ranking(), yo = rk.findIndex((x) => x.id === 'yo'), L = A.liga;
  const fila = (x, i) => h('div', { class: 'linea' + (x.id === 'yo' ? ' sel' : '') }, h('b', { style: 'width:28px' }, i < 5 ? '★' + (i + 1) : '#' + (i + 1)),
    h('div', null, h('b', null, x.nombre), h('small', { class: 'tenue' }, ` · ${fmt(x.puntos)} pts${x.gremio ? ' · ' + x.gremio : ''}`)),
    x.id === 'yo' ? null : h('button', { onclick: () => retar(npc(x.id)) }, 'Retar'));
  return [h('p', { class: 'mini' }, `Tu puesto: ${yo + 1} · ${fmt(L.puntos)} puntos · racha ${L.racha} (cada 10 victorias seguidas, cofre especial) · ${L.ganados} G / ${L.perdidos} P`),
    h('h3', null, 'Alto Mando'), ...rk.slice(0, 5).map(fila),
    h('h3', null, 'Clasificación'), ...rk.slice(5, 25).map((x, i) => fila(x, i + 5)),
    L.defensas.length ? h('h3', null, 'Defensas del Alto Mando') : null,
    ...L.defensas.map((d) => h('div', { class: 'mini' }, `${d.gana ? '✓ Defendiste contra' : '✗ Perdiste contra'} ${d.rival}`))];
}
function aCambio() {
  const mios = E.caja.map((id) => E.cr[id]);
  return [h('h3', null, 'Ofertas de otros jugadores'),
    ...A.ofertas.map((o) => { const tengo = mios.some((c) => c.linea === o.pide);
      return h('div', { class: 'linea' }, h('div', null, h('b', null, npc(o.de).nombre), h('small', { class: 'tenue' }, ` da ${LINEAS[o.da].formas[0].nombre} (nv. ${o.nivel}) · pide ${LINEAS[o.pide].formas[0].nombre}`)),
        h('button', { disabled: !tengo, onclick: () => { aceptarOferta(o); pintarPanel(); } }, 'Cambiar')); }),
    h('h3', null, 'Ofrecer uno de tu jardín'),
    h('div', { class: 'rejilla' }, mios.map((c) => h('div', { class: 'mini-ficha' + (ofertaSel === c.id ? ' sel' : ''), title: `${nombreDe(c)} nv. ${c.nivel}`, onclick: () => { ofertaSel = c.id; pintarPanel(); } }, retrato(formaDe(c))))),
    h('button', { disabled: !E.cr[ofertaSel] || !E.caja.includes(ofertaSel), onclick: () => { publicarOferta(E.cr[ofertaSel]); ofertaSel = null; pintarPanel(); } }, 'Publicar oferta')];
}

// ---------- Liga con ELO, clasificación completa y camino del Alto Mando ----------
(() => { // más jugadores simulados para la clasificación
  const r = rngSem(99), ids = Object.keys(LINEAS), sil = ['ka', 'mi', 'ro', 'zu', 'ta', 'ne', 'lo', 'ri', 'sa', 'go', 'ya', 'ki', 'du', 'pe', 'xa'];
  while (A.jugadores.length < 400) {
    const i = A.jugadores.length, nombre = (sil[Math.floor(r() * 15)] + sil[Math.floor(r() * 15)] + (r() < 0.5 ? sil[Math.floor(r() * 15)] : '')).replace(/^./, (c) => c.toUpperCase()) + (r() < 0.3 ? Math.floor(r() * 99) : '');
    const nivel = 1 + Math.floor(Math.pow(r(), 1.8) * 45);
    A.jugadores.push({ id: 'npc' + i, nombre, nivel, puntos: 0, gremio: r() < 0.6 ? GREMIOS_NPC[i % 5] : null, equipo: Array.from({ length: 1 + Math.floor(r() * 3) }, () => ({ linea: ids[Math.floor(r() * ids.length)], nivel, genes: { vida: Math.floor(r() * 15), atq: Math.floor(r() * 15), def: Math.floor(r() * 15), vel: Math.floor(r() * 15) }, rangos: 1 + Math.floor(r() * 6) })) });
  }
  for (const j of A.jugadores) if (j.elo == null) j.elo = Math.round(800 + j.nivel * 22 + (hashTxt(j.id) % 200));
  if (A.liga.elo == null) A.liga.elo = 1000;
  A.liga.camino = A.liga.camino || null;
})();
// Partidas antiguas: los rivales y las ofertas guardados pueden apuntar a especies que ya no existen (rompían la Liga y los Cambios al pintarse).
{ const ids = Object.keys(LINEAS), vale = (l) => (LINEAS[l] ? l : ids[hashTxt(String(l)) % ids.length]); for (const j of A.jugadores) for (const b of j.equipo || []) b.linea = vale(b.linea); A.ofertas = (A.ofertas || []).filter((o) => LINEAS[o.da] && LINEAS[o.pide]); }
SERVIDOR.ranking = () => [...A.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, elo: j.elo, gremio: j.gremio })), { id: 'yo', nombre: 'Tú', elo: A.liga.elo, gremio: A.gremio && A.gremio.nombre }].sort((a, b) => b.elo - a.elo);
const esperado = (a, b) => 1 / (1 + Math.pow(10, (b - a) / 400));
function finDuelo(gano) {
  const j = S.duelo; S.duelo = null; const L = A.liga, K = 32, ea = esperado(L.elo, j.elo), d = Math.round(K * ((gano ? 1 : 0) - ea)), esCamino = !!(S.dueloCamino && L.camino), yaCampeon = L.diaCampeon === hoy(); S.dueloCamino = false; /* esCamino: solo cuentan para el Alto Mando los duelos contra el asiento que toca (antes valía ganar a cualquiera de la Clasificación con el camino abierto) */
  L.elo += d; j.elo -= d;
  if (gano) { L.ganados++; const cuenta = d >= 4 || (esCamino && !yaCampeon); if (cuenta) L.racha++; /* contra rivales muy flojos (casi no dan ELO) la racha no sube: si no, el cofre especial se farmeaba sin límite */ if (A.gremio) A.logros.duelos = (A.logros.duelos || 0) + 1; aviso(`Has ganado a ${j.nombre} (${d >= 0 ? '+' : ''}${d} ELO)` + (cuenta ? '' : ' · rival demasiado flojo: no suma racha'), '#8fffb0');
    if (cuenta && L.racha % 10 === 0) { darObjeto(forzarRareza(nivelProf(E.prof) + 5, 4)); darRuna(); darRuna(); darPiedra(); aviso(`¡Racha de ${L.racha}! Cofre especial de liga`, '#ffd36b'); } }
  else { L.perdidos++; L.racha = 0; aviso(`${j.nombre} te ha ganado (${d} ELO)`, '#ff9a8a'); }
  if (esCamino) { if (gano) { L.camino.paso++; if (L.camino.paso >= 5) { L.campeon = (L.campeon || 0) + 1; L.camino = null; if (yaCampeon) aviso('¡Has vencido otra vez al Alto Mando! El premio de campeón es uno al día', '#ffd36b'); else { L.diaCampeon = hoy(); aviso('¡Has vencido al Alto Mando! Eres campeón', '#ffd36b'); darObjeto(forzarRareza(nivelProf(E.prof) + 8, 4)); darPiedra(); darPiedra(); } /* un premio de campeón al día: el Alto Mando no sube de nivel y se podía repetir sin límite */ } else aviso(`Avanzas: te enfrentas al puesto ${5 - L.camino.paso}`, '#ffd36b'); } else { aviso('Quedas fuera del Alto Mando', '#ff9a8a'); L.camino = null; } }
  E.equipo.forEach((id) => { const c = E.cr[id]; c.vida = st(c).vida; }); sucio = true; if (L.camino) { S.fase = 'liga'; S.enemigos = []; setTimeout(() => { if (A.liga.camino && S.fase === 'liga') retarSiguiente(); }, 2500); } else salirLiga();
}
let ligaTab = 'mando';
aLiga = function () {
  const rk = SERVIDOR.ranking(), yo = rk.findIndex((x) => x.id === 'yo'), L = A.liga, top5 = rk.filter((x) => x.id !== 'yo').slice(0, 5);
  const sub = h('div', { class: 'subtabs' }, h('button', { class: ligaTab === 'mando' ? 'activo' : '', onclick: () => { ligaTab = 'mando'; pintarPanel(); } }, 'Alto Mando'), h('button', { class: ligaTab === 'rank' ? 'activo' : '', onclick: () => { ligaTab = 'rank'; pintarPanel(); } }, 'Clasificación'));
  const cab = h('p', { class: 'mini' }, `Tu ELO: ${L.elo} · puesto ${yo + 1} de ${rk.length} · racha ${L.racha} · ${L.ganados} G / ${L.perdidos} P${L.campeon ? ' · campeón ×' + L.campeon : ''}`);
  if (ligaTab === 'mando') {
    const paso = L.camino ? L.camino.paso : -1;
    const asientos = [4, 3, 2, 1, 0].map((pos, k) => { const x = top5[pos], j = npc(x.id), act = paso === k, hecho = paso > k;
      return h('div', { class: 'asiento' + (act ? ' actual' : '') + (hecho ? ' hecho' : '') }, h('b', null, `${pos === 0 ? 'Campeón' : 'Alto Mando ' + (pos + 1)}`), h('div', { class: 'eq-mando' }, j.equipo.map((b) => retrato(LINEAS[b.linea].formas[Math.min(LINEAS[b.linea].formas.length - 1, b.nivel >= 20 ? 2 : b.nivel >= 8 ? 1 : 0)]))), h('span', null, `${x.nombre} · ${x.elo} ELO`),
        act ? h('button', { class: 'activo', onclick: () => { if (S.duelo || S.fase === 'elegir' || S.fase === 'nacer') return; if (!S.modoLiga) { S.modoLiga = true; fondoAventura = fondo; fondo = crearFondo(ZONA_LIGA); S.enemigos = []; S.proy = []; S.prop = null; S.paso = null; S.fase = 'liga'; } /* camino que quedó a medias al cerrar el juego: se vuelve a la arena */ retarSiguiente(); } }, 'Luchar') : hecho ? h('small', null, '✓ vencido') : null); });
    return [sub, cab, h('p', { class: 'tenue mini' }, 'Vence uno tras otro del 5.º al Campeón. Si pierdes, quedas fuera y vuelves a empezar.'),
      paso < 0 ? h('button', { class: 'activo', onclick: () => { entrarLiga(); pintarPanel(); } }, 'Entrar en la Liga') : h('button', { onclick: () => { if (S.duelo) finDuelo(false); /* abandonar en pleno duelo es perderlo (antes el duelo seguía en marcha y se daba por ganado con la primera sala de salvajes) */ if (L.camino) { L.camino = null; salirLiga(); } pintarPanel(); } }, 'Abandonar la Liga'), h('div', { class: 'camino-liga' }, asientos)];
  }
  const fila = (x, i) => h('div', { class: 'linea' + (x.id === 'yo' ? ' sel' : '') }, h('b', { style: 'width:40px' }, '#' + (i + 1)), h('div', null, h('b', null, x.nombre), h('small', { class: 'tenue' }, ` · ${x.elo} ELO${x.gremio ? ' · ' + x.gremio : ''}`)), x.id === 'yo' ? null : h('button', { onclick: () => retar(npc(x.id)) }, 'Retar'));
  return [sub, cab, h('h3', null, 'Cerca de ti'), ...rk.slice(Math.max(0, yo - 5), yo + 6).map((x) => fila(x, rk.indexOf(x))), h('h3', null, 'Top 100'), ...rk.slice(0, 100).map(fila)];
};
// ---------- Intercambios con genes y confirmación ----------
let ofertaConf = null, publicaConf = null;
aCambio = function () {
  const mios = E.caja.map((id) => E.cr[id]), gen = (g) => g ? h('div', { class: 'mini' }, `Genes · vida ${g.vida} · daño ${g.atq} · resist. ${g.def} · veloc. ${g.vel}`) : null;
  return [h('h3', null, 'Ofertas de otros jugadores'),
    ...A.ofertas.map((o) => { o.genes = o.genes || genesAlAzar(); const mio = elegidoCambio(o), conf = ofertaConf === o.id && !!mio;
      return h('div', { class: 'linea' }, retrato(LINEAS[o.da].formas[0]), h('div', null, h('b', null, npc(o.de).nombre), h('small', { class: 'tenue' }, ` da un huevo de ${LINEAS[o.da].formas[0].nombre} · pide ${LINEAS[o.pide].formas[0].nombre}`), gen(o.genes), conf ? h('div', { class: 'mini', style: 'color:#ffd36b' }, `Entregas tu ${nombreDe(mio)} nv. ${mio.nivel} (genes ${sumaGenes(mio)})`) : null),
        conf ? h('button', { class: 'activo', onclick: () => { aceptarOferta(o); ofertaConf = null; pintarPanel(); } }, 'Confirmar') : h('button', { disabled: !mio, onclick: () => { ofertaConf = o.id; pintarPanel(); } }, 'Cambiar')); }),
    h('h3', null, 'Ofrecer uno de tu jardín'),
    h('div', { class: 'rejilla' }, mios.map((c) => h('div', { class: 'mini-ficha' + (ofertaSel === c.id ? ' sel' : ''), title: `${nombreDe(c)} nv. ${c.nivel}\nGenes ${c.genes.vida}/${c.genes.atq}/${c.genes.def}/${c.genes.vel}`, onclick: () => { ofertaSel = c.id; pintarPanel(); } }, retrato(formaDe(c))))),
    E.cr[ofertaSel] ? gen(E.cr[ofertaSel].genes) : "",
    h('button', { class: publicaConf && publicaConf === ofertaSel ? 'activo' : '', disabled: !E.cr[ofertaSel] || !E.caja.includes(ofertaSel), onclick: () => { if (publicaConf !== ofertaSel) { publicaConf = ofertaSel; return pintarPanel(); } /* pide confirmación: antes el Kizuna se iba al primer toque */ publicaConf = null; publicarOferta(E.cr[ofertaSel]); ofertaSel = null; pintarPanel(); } }, publicaConf && publicaConf === ofertaSel && E.cr[ofertaSel] ? `¿Seguro? Entregas a ${nombreDe(E.cr[ofertaSel])} y recibes un huevo al azar` : 'Publicar oferta')];
};
// misiones de gremio más difíciles
LOGROS_GREMIO.length = 0;
LOGROS_GREMIO.push(
  { id: 'caza', nombre: 'Cazadores', desc: 'Derrotar 50.000 enemigos entre todos', meta: 50000, premio: { oro: 50000 } },
  { id: 'duelos', nombre: 'Duelistas', desc: 'Ganar 1.000 combates de liga entre todos', meta: 1000, premio: { runas: 10 } },
  { id: 'fases', nombre: 'Exploradores', desc: 'Superar 2.000 fases entre todos', meta: 2000, premio: { piedras: 5 } },
);

// ---------- Modo Liga: se para la aventura y se lucha en la arena ----------
let fondoAventura = null;
const ZONA_LIGA = Object.assign({}, ZONAS[3], { nombre: 'Liga', semilla: 501, cielo: ['#140a26', '#2a1548', '#46246a', '#6a3478', '#8a4060'], astro: { x: 240, y: 22, r: 12, col: '#ffd6f0' }, nube: ['#b89ad8', '#6a4a8a'], medio: { tipo: 'pilares', col: '#4a3a6a', col2: '#6a5a8a', col3: '#2a1a4a' }, cerca: { tipo: 'rocas', col: '#2a1a3a', col2: '#4a3a5a' }, suelo: ['#5a4a6a', '#7a6a8a', '#3a2a4a'], frente: '#1a1024' });
function entrarLiga() {
  if (S.duelo || S.fase === 'elegir' || S.fase === 'nacer') return aviso('Termina antes el combate', '#ff8a7a'); A.liga.camino = { paso: 0 }; S.modoLiga = true; fondoAventura = fondo; fondo = crearFondo(ZONA_LIGA);
  S.enemigos = []; S.proy = []; S.prop = null; S.paso = null; S.fase = 'liga'; S.fundido = 1; aviso('Entras en la Liga', '#ffd36b');
  setTimeout(() => { if (A.liga.camino && S.fase === 'liga' && !S.duelo) retarSiguiente(); }, 1500);
}
function retarSiguiente() { if (!A.liga.camino || S.duelo) return; const top5 = SERVIDOR.ranking().filter((x) => x.id !== 'yo').slice(0, 5), pos = 4 - A.liga.camino.paso; retar(npc(top5[pos].id)); S.dueloCamino = !!S.duelo; }
function salirLiga() { S.modoLiga = false; if (fondoAventura) fondo = fondoAventura; fondoAventura = null; nuevaPlanta(E.prof); }
// Red de seguridad: si la aventura se reanuda con un duelo a medias, el duelo se da por abandonado (antes seguía «en marcha» y la primera sala de salvajes ganada lo daba por ganado: Liga, mazmorras y Guarida gratis).
{ const f = nuevaPlanta; nuevaPlanta = function (p) { if (S.duelo) { S.duelo = null; S.dueloCamino = false; if (E.llaveEnUso) { E.materiales.llave = (E.materiales.llave || 0) + 1; E.llaveEnUso = 0; } } return f(p); }; }
{ const f = retar; retar = function (j) { const ab = panelAbierto; f(j); if (S.modoLiga && ab) abrirPanel(true); }; }
