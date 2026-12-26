// Datos del juego. Todo original: elementos, líneas evolutivas, habilidades, objetos, mejoras y zonas.

const ELEMENTOS = {
  fuego: { nombre: 'Fuego', color: '#ff7a3d', claro: '#ffe14d', vence: 'planta' },
  planta: { nombre: 'Planta', color: '#5fd068', claro: '#d4f7a0', vence: 'rayo' },
  rayo: { nombre: 'Rayo', color: '#b79cff', claro: '#ffe14d', vence: 'agua' },
  agua: { nombre: 'Agua', color: '#4aa8ff', claro: '#d6f0ff', vence: 'fuego' },
};
Object.assign(ELEMENTOS, {
  tierra: { nombre: 'Tierra', color: '#c08a4a', claro: '#f0d090' }, aire: { nombre: 'Aire', color: '#7fd8e8', claro: '#ffffff' },
  sagrado: { nombre: 'Sagrado', color: '#ffd84a', claro: '#fffbe0' }, oscuro: { nombre: 'Oscuro', color: '#7a4aa8', claro: '#d0a8ff' },
  psiquico: { nombre: 'Psíquico', color: '#ff5ab8', claro: '#ffd0f0' }, fisico: { nombre: 'Físico', color: '#b8bcc8', claro: '#ffffff' },
});
// Tabla de tipos (atacante -> defensor). Cada tipo pega x2 a 2 tipos y x0,5 a 2 tipos, y es débil (x2) ante 2 tipos.
const FUERTE = {
  agua: ['fuego', 'tierra'], fuego: ['planta', 'fisico'], planta: ['agua', 'tierra'], tierra: ['fuego', 'rayo'], rayo: ['agua', 'aire'],
  aire: ['planta', 'fisico'], fisico: ['oscuro', 'rayo'], oscuro: ['psiquico', 'sagrado'], psiquico: ['aire', 'sagrado'], sagrado: ['oscuro', 'psiquico'],
};
const FLOJO = {
  agua: ['planta', 'agua'], fuego: ['agua', 'tierra'], planta: ['fuego', 'aire'], tierra: ['planta', 'fisico'], rayo: ['tierra', 'rayo'],
  aire: ['rayo', 'psiquico'], fisico: ['aire', 'sagrado'], oscuro: ['fisico', 'oscuro'], psiquico: ['oscuro', 'psiquico'], sagrado: ['fuego', 'sagrado'],
};
const multElemento = (a, d) => (FUERTE[a].includes(d) ? 2 : FLOJO[a].includes(d) ? 0.5 : 1);

const EVO = [8, 20];            // niveles a los que evoluciona
const ETAPA_MULT = [1, 1.3, 1.7];
const RANGO_MAX = 100; // niveles por habilidad (se suben con runas)
// Las runas son lo que más daño da: cada nivel suma +15 % de fuerza hasta el 10, +8 % hasta el 30 y +5 % después (antes +5 % siempre: no se notaba).
const fuerzaHab = (rg) => 1 + 0.15 * (Math.min(rg, 10) - 1) + 0.08 * Math.max(0, Math.min(rg, 30) - 10) + 0.05 * Math.max(0, rg - 30);
// En estos niveles, además, una mejora grande: se turnan «vuelve antes» (−8 % de recarga) y la propia de cada habilidad (un golpe más, más duración, más cura…).
const HITOS_HAB = [3, 6, 10, 15, 20, 30, 40, 60, 80, 100];
function hitosHab(rg) { let cd = 0, x = 0; HITOS_HAB.forEach((n, i) => { if (rg >= n) { if (i % 2) x++; else cd++; } }); return { cd, x }; }
const textoHito = (d, n) => (HITOS_HAB.indexOf(n) % 2 === 0 ? 'vuelve un 8 % antes' : d.buff || d.dot ? 'dura 2 s más' : d.mult ? 'da un golpe más' : d.cura ? 'cura un 25 % más' : 'protege un 25 % más');
const recargaHab = (d, rg, el) => d.cd * ((RASGO_TIPO[el] || {}).cd || 1) * (1 - 0.08 * hitosHab(rg).cd);
const TOPE_PODER = 0.3; // lo más que sube el daño del equipo la habilidad de Poder. Sin tope llegaba a +186 % al nivel 100: valía más que todas las demás juntas. Al subirla sigue durando más y volviendo antes.
// Lo que hace una habilidad a ese nivel, con cifras (rasgo del tipo e hitos incluidos): así se ve qué da cada runa.
function efectoHab(d, rg, el) {
  const RS = RASGO_TIPO[el] || {}, f = fuerzaHab(Math.max(1, rg)), H = hitosHab(rg), pc = (v) => Math.round(v * 100) + ' %', t = [];
  if (d.mult) { const g = d.golpes || 1, x = (d.zona ? 0 : RS.golpeExtra || 0) + (d.dot ? 0 : H.x), tot = d.mult * (RS.mult || 1) * f * (g + 0.5 * x); t.push(`Daño ${pc(tot)}${g + x > 1 ? ` en ${g + x} golpes` : ''}${d.zona ? ' a todos' : ''}`); }
  if (d.dot) t.push(`${d.cond} ${pc(d.dot * f * (RS.dot || 1))} por s, ${d.dur + 2 * H.x} s`);
  if (d.cura) t.push(`Cura el ${pc(d.cura * f * (RS.cura || 1) * (1 + 0.25 * H.x))} de la vida${d.zona ? ' a todos' : ''}`);
  if (d.esc) t.push(`Escudo del ${pc(d.esc * f * (RS.esc || 1) * (1 + 0.25 * H.x))} de la vida${d.zona ? ' a todos' : ''}`);
  if (d.buff) t.push(`+${pc(Math.min(TOPE_PODER, d.buff * f))} de daño al equipo, ${d.dur + 2 * H.x} s`);
  return t.join(' + ');
}
// Cada tipo cambia cómo funcionan sus habilidades (no solo el nombre): así importa de qué tipo es cada Kizuna.
const RASGO_TIPO = {
  fuego: { dot: 1.6, txt: 'Sus quemaduras hacen un 60 % más de daño' },
  agua: { lento: 3, cura: 1.2, txt: 'Sus habilidades enfrían: el enemigo ataca un 40 % más lento 3 s; curan un 20 % más' },
  planta: { savia: 0.03, txt: 'Cada habilidad de ataque cura un 3 % de vida a todo el equipo' },
  rayo: { aturde: 0.18, golpeExtra: 1, txt: 'Sus habilidades de ataque dan un golpe más (a mitad de fuerza) y aturden un 18 % de las veces' },
  tierra: { esc: 1.6, mult: 1.3, cd: 1.2, txt: 'Escudos un 60 % más fuertes y habilidades un 30 % más duras, pero tardan más en volver' },
  aire: { cd: 0.72, txt: 'Sus habilidades vuelven un 28 % antes' },
  psiquico: { debil: 4, txt: 'Sus habilidades debilitan: el enemigo hace un 25 % menos de daño durante 4 s' },
  sagrado: { cura: 1.5, curaEscudo: 0.5, txt: 'Curan un 50 % más y dejan un escudo de la mitad de lo curado' },
  oscuro: { robo: 0.2, txt: 'Sus habilidades roban como vida el 20 % del daño que hacen' },
  fisico: { mult: 1.25, crit: 12, txt: 'Habilidades un 25 % más fuertes y +12 % de crítico' },
};

// Cada línea: 3 formas. Los campos de forma los interpreta criatura.js (cuerpo elipsoide + rasgos en 3D).
const OJO = (tipo, tam, extra) => Object.assign({ tipo, sep: 0.42, alt: 0.12, tam: tam * 1.15 }, extra);
const FU = { c1: '#ff5a1f', c2: '#ffe14d' };
function linea(id, elem, base, comun, formas) {
  return { id, elem, base, formas: formas.map((f) => Object.assign({ rx: 1, ry: 1, rz: 1, boca: 'sonrisa' }, comun, f)) };
}
const LINEAS = {};
[
  linea('ascuo', 'fuego', { vida: 40, atq: 10, def: 4, cad: 1.15 }, { col: '#ff8a3d', col2: '#ffe0b0', col3: '#ffe14d', mejillas: true }, [
    { nombre: 'Ascuo', forma: 'llama', t: 8, ry: 0.95, ojos: OJO('redondo', 1.7), cresta: { tipo: 'llama', tam: 0.75, ...FU } },
    { nombre: 'Brasalto', plan: 'cuadrupedo', torso: 0.8, t: 10.5, ry: 1.05, ojos: OJO('redondo', 1.8), panza: true, pies: true, brazos: { tipo: 'munon' }, orejas: { tipo: 'punta', tam: 0.6 }, cola: { tipo: 'llama', tam: 0.9, ...FU } },
    { nombre: 'Piromagno', plan: 'cuadrupedo', torso: 1.1, t: 13.5, ry: 1.1, col: '#e8502a', ojos: OJO('fiero', 1.9), boca: 'colmillo', mejillas: false, panza: true, pies: true, brazos: { tipo: 'garra' }, cuernos: { tam: 1, c1: '#fff1c9' }, cresta: { tipo: 'puas', tam: 0.7, n: 3, c1: '#ffb020' }, cola: { tipo: 'llama', tam: 1.3, ...FU } },
  ]),
  linea('chispi', 'fuego', { vida: 32, atq: 12, def: 3, cad: 1.0 }, { col: '#ffc43d', col2: '#fff3c0', col3: '#ff6a2a', boca: 'pico' }, [
    { nombre: 'Chispi', forma: 'pera', t: 7.5, ojos: OJO('redondo', 1.6), cresta: { tipo: 'llama', tam: 0.5, c1: '#ff5a1f', c2: '#ff9a2a' } },
    { nombre: 'Chispollo', forma: 'pera', torso: 0.7, t: 10, ry: 1.05, ojos: OJO('redondo', 1.7), panza: true, pies: true, brazos: { tipo: 'ala', c1: '#ff9a2a' }, cresta: { tipo: 'llama', tam: 0.7, c1: '#e8402a', c2: '#ff9a2a' } },
    { nombre: 'Fenixcal', torso: 1, t: 13, ry: 1.1, col: '#ff9a2a', ojos: OJO('fiero', 1.8), panza: true, pies: true, brazos: { tipo: 'ala', tam: 1.3, c1: '#e8402a' }, cresta: { tipo: 'llama', tam: 1.1, ...FU }, cola: { tipo: 'llama', tam: 1.4, ...FU } },
  ]),
  linea('gotin', 'agua', { vida: 48, atq: 8, def: 5, cad: 1.25 }, { col: '#4aa8ff', col2: '#d6f0ff', col3: '#1d5fb0', mejillas: true }, [
    { nombre: 'Gotín', forma: 'gota', t: 8, ry: 1.02, boca: 'o', ojos: OJO('redondo', 1.7), cresta: { tipo: 'gota', tam: 0.7, c1: '#4aa8ff' } },
    { nombre: 'Burbujo', forma: 'gota', t: 11, ojos: OJO('redondo', 1.8), panza: true, brazos: { tipo: 'aleta', c1: '#2f7fd0' }, cola: { tipo: 'aleta', tam: 0.9, c1: '#2f7fd0' }, cresta: { tipo: 'gota', tam: 0.6, c1: '#7fc4ff' } },
    { nombre: 'Oleagón', forma: 'gota', torso: 0.9, t: 14.5, rx: 1.08, col: '#2f7fd0', ojos: OJO('fiero', 1.9), boca: 'colmillo', mejillas: false, panza: true, pies: true, brazos: { tipo: 'aleta', tam: 1.3, c1: '#1d5fb0' }, cola: { tipo: 'aleta', tam: 1.3, c1: '#1d5fb0' }, cresta: { tipo: 'puas', tam: 0.8, n: 4, c1: '#7fd4ff' } },
  ]),
  linea('pinzi', 'agua', { vida: 44, atq: 9, def: 7, cad: 1.3 }, { col: '#3fc7c0', col2: '#d0fff4', col3: '#ff8fa8', ojos: null, boca: 'linea' }, [
    { nombre: 'Pinzi', t: 7.5, rx: 1.12, ry: 0.85, orejas: { tipo: 'antena', tam: 0.8, ojo: true } },
    { nombre: 'Pinzaleta', t: 10, rx: 1.2, ry: 0.85, pies: true, orejas: { tipo: 'antena', tam: 0.8, ojo: true }, brazos: { tipo: 'pinza', c1: '#ff8fa8' } },
    { nombre: 'Cangrión', forma: 'caja', t: 13, rx: 1.25, ry: 0.9, col: '#2aa39c', pies: true, manchas: 3, orejas: { tipo: 'antena', tam: 0.9, ojo: true }, brazos: { tipo: 'pinza', tam: 1.35, c1: '#ff6f8f' }, cresta: { tipo: 'puas', tam: 0.6, n: 3, c1: '#ff8fa8' } },
  ]),
  linea('brotin', 'planta', { vida: 44, atq: 9, def: 5, cad: 1.2 }, { col: '#7fd86a', col2: '#eaf9b8', col3: '#3fae4a', mejillas: true }, [
    { nombre: 'Brotín', forma: 'pera', t: 8, ojos: OJO('redondo', 1.7), cresta: { tipo: 'hoja', tam: 0.9, c1: '#3fae4a', c2: '#5fd068' } },
    { nombre: 'Hojaldo', plan: 'cuadrupedo', torso: 0.8, t: 10.5, ry: 1.05, ojos: OJO('redondo', 1.8), panza: true, pies: true, brazos: { tipo: 'munon' }, orejas: { tipo: 'larga', tam: 0.9, c1: '#3fae4a' }, cola: { tipo: 'hoja', tam: 0.9, c1: '#3fae4a' } },
    { nombre: 'Selvatrón', torso: 1.1, t: 14, ry: 1.1, col: '#4fb85a', ojos: OJO('fiero', 1.9), mejillas: false, panza: true, pies: true, brazos: { tipo: 'hoja', tam: 1.2, c1: '#2f8a3a' }, orejas: { tipo: 'larga', tam: 1, c1: '#2f8a3a' }, cresta: { tipo: 'flor', tam: 0.9, c1: '#ff8fc0', c2: '#ffe14d' }, cola: { tipo: 'hoja', tam: 1.2, c1: '#2f8a3a' } },
  ]),
  linea('seti', 'planta', { vida: 56, atq: 7, def: 6, cad: 1.35 }, { col: '#f4e2c0', col2: '#fffaf0', col3: '#e84a5a', boca: 'o' }, [
    { nombre: 'Seti', forma: 'caja', t: 7.5, ry: 0.95, ojos: OJO('redondo', 1.6, { alt: -0.05 }), cresta: { tipo: 'seta', tam: 1, c1: '#e84a5a' } },
    { nombre: 'Setarro', forma: 'caja', torso: 0.6, t: 10, ojos: OJO('redondo', 1.7, { alt: -0.05 }), pies: true, brazos: { tipo: 'munon' }, cresta: { tipo: 'seta', tam: 1.12, c1: '#d83a6a' } },
    { nombre: 'Micelón', forma: 'caja', torso: 0.9, t: 13, rx: 1.1, ojos: OJO('fiero', 1.8, { alt: -0.05 }), boca: 'colmillo', pies: true, panza: true, brazos: { tipo: 'munon', tam: 1.3 }, cresta: { tipo: 'seta', tam: 1.25, c1: '#8a4ad0' } },
  ]),
  linea('voltin', 'rayo', { vida: 34, atq: 11, def: 3, cad: 0.95 }, { col: '#b79cff', col2: '#f1eaff', col3: '#ffe14d' }, [
    { nombre: 'Voltín', forma: 'gota', t: 7.5, ojos: OJO('redondo', 1.6), cresta: { tipo: 'rayo', tam: 0.9, c1: '#ffe14d' } },
    { nombre: 'Zigzap', plan: 'cuadrupedo', torso: 0.7, t: 10, ojos: OJO('redondo', 1.7), pies: true, brazos: { tipo: 'munon' }, cresta: { tipo: 'puas', tam: 0.8, n: 3, c1: '#ffe14d' }, cola: { tipo: 'bola', tam: 0.9, c1: '#ffe14d' } },
    { nombre: 'Tronax', plan: 'cuadrupedo', torso: 1.1, t: 13.5, ry: 1.08, col: '#8f6fe8', ojos: OJO('fiero', 1.9, { col: '#2a1450' }), boca: 'colmillo', pies: true, panza: true, brazos: { tipo: 'garra' }, cuernos: { tam: 1.1, c1: '#ffe14d' }, cresta: { tipo: 'puas', tam: 0.9, n: 4, c1: '#ffe14d' }, cola: { tipo: 'rayo', tam: 1.2, c1: '#ffe14d' } },
  ]),
  linea('nimbi', 'rayo', { vida: 38, atq: 10, def: 4, cad: 1.1 }, { col: '#dfe5f2', col2: '#ffffff', col3: '#ffe14d', boca: 'o' }, [
    { nombre: 'Nimbi', t: 7.5, rx: 1.15, ry: 0.85, ojos: OJO('redondo', 1.6), cresta: { tipo: 'nube', tam: 0.9, c1: '#ffffff' } },
    { nombre: 'Nubarro', t: 10.5, rx: 1.15, ry: 0.9, col: '#b8c2d8', ojos: OJO('redondo', 1.7), brazos: { tipo: 'munon' }, cresta: { tipo: 'nube', tam: 1.05, c1: '#e8ecf5' }, cola: { tipo: 'rayo', tam: 0.9, c1: '#ffe14d' } },
    { nombre: 'Tormentus', torso: 0.8, pies: true, t: 14, rx: 1.2, ry: 0.95, col: '#6b7896', ojos: OJO('fiero', 1.9, { col: '#ffe14d' }), boca: 'colmillo', brazos: { tipo: 'munon', tam: 1.3 }, cresta: { tipo: 'nube', tam: 1.2, c1: '#8a96b4' }, cola: { tipo: 'rayo', tam: 1.4, c1: '#ffe14d' } },
  ]),
].forEach((l) => (LINEAS[l.id] = l));
// Sprites dibujados (3x3 celdas de 64: filas = etapas, columnas = frente, tres cuartos, perfil).
// El dibujo pequeño de cada línea se pide la primera vez que alguien lo mira (antes se bajaban los 100 al abrir el juego, hicieran falta o no).
const imgPerezosa = (src, alCargar) => { const im = new Image(); let pedida = false; if (alCargar) im.onload = alCargar; return () => { if (!pedida) { pedida = true; im.src = src; } return im; }; };
const ponImg = (f, dame) => Object.defineProperty(f, '_img', { configurable: true, enumerable: true, get: dame, set(v) { Object.defineProperty(f, '_img', { value: v, writable: true, configurable: true, enumerable: true }); } });
for (const id in LINEAS) { const dame = imgPerezosa(`sprites/${id}.png`); LINEAS[id].formas.forEach((f, i) => { ponImg(f, dame); f._fila = i; }); }
const INICIALES = ['ascuo', 'gotin', 'brotin', 'voltin'];
// Los cuatro iniciales no se consiguen (ni salvajes, ni en huevos, ni en cambios) hasta abrir la dificultad Difícil: allí viven en el acto 1. Antes, a la hora de empezar ya se tenían todos.
const inicialesLibres = () => (E.difMax || 0) >= 1, seConsigue = (id) => !INICIALES.includes(id) || inicialesLibres(), saleSalvaje = (id) => !INICIALES.includes(id) || (E.dif || 0) >= 1; /* salvajes, solo jugando en Difícil o más */

const HAB = (nombre, nivel, cd, mult, porRango, desc, extra) => Object.assign({ nombre, nivel, cd, mult, porRango, desc }, extra);
const HABILIDADES = {
  fuego: { basico: 'Pavesa', h1: HAB('Bola ígnea', 3, 6, 2.2, 0.35, 'Bola de fuego contra el primer enemigo.'), h2: HAB('Lluvia de brasas', 8, 11, 1.3, 0.25, 'Brasas sobre todos los enemigos.'), p: { nombre: 'Ardor', nivel: 5, desc: '+6 % de ataque por rango.' } },
  agua: { basico: 'Gota', h1: HAB('Chorro', 3, 6, 2.1, 0.33, 'Chorro a presión contra el primer enemigo.'), h2: HAB('Marea', 8, 11, 1.1, 0.2, 'Ola sobre todos; cura un poco al equipo.', { cura: 0.04 }), p: { nombre: 'Caparazón', nivel: 5, desc: '+7 % de vida por rango.' } },
  planta: { basico: 'Hoja', h1: HAB('Zarza', 3, 6, 2.1, 0.33, 'Latigazo de zarza contra el primer enemigo.'), h2: HAB('Esporas', 8, 11, 1.1, 0.2, 'Daña a todos y devuelve vida a quien las lanza.', { roba: 0.5 }), p: { nombre: 'Raíces', nivel: 5, desc: 'Regenera vida en combate.' } },
  rayo: { basico: 'Chispazo', h1: HAB('Descarga', 3, 6, 1.5, 0.25, 'Rayo que siempre es crítico.', { crit: true }), h2: HAB('Tormenta', 8, 11, 1.25, 0.22, 'Rayos sobre todos los enemigos.'), p: { nombre: 'Nervio', nivel: 5, desc: '+5 % de cadencia por rango.' } },
};

const HAB_NUEVAS = {
  tierra: ['Guijarro', 'Peñasco', 'Terremoto', 'Coraza pétrea'], aire: ['Ráfaga', 'Tajo de viento', 'Tornado', 'Brisa'],
  sagrado: ['Destello', 'Lanza de luz', 'Juicio', 'Bendición'], oscuro: ['Sombra', 'Garra umbría', 'Eclipse', 'Penumbra'],
  psiquico: ['Pulso', 'Onda mental', 'Tormenta psíquica', 'Foco'], fisico: ['Golpe', 'Embestida', 'Ola de choque', 'Fortaleza'],
};
for (const el in HAB_NUEVAS) { const n = HAB_NUEVAS[el]; HABILIDADES[el] = { basico: n[0], h1: HAB(n[1], 3, 6, 2.2, 0.35, 'Golpe potente contra el primer enemigo.'), h2: HAB(n[2], 8, 11, 1.25, 0.22, 'Ataque sobre todos los enemigos.'), p: { nombre: n[3], nivel: 5, desc: '+5 % de velocidad por rango.' } }; }
// Colores por grado, de peor a mejor: blanco, azul, morado, verde, dorado, naranja, rojo (y cian, rosa y blanco brillante)
// El arte de cofres y auras sigue el orden antiguo: ICONO_GRADO da, para cada grado, el dibujo de su color.
const ICONO_GRADO = [0, 2, 3, 1, 4, 4, 5, 6, 9, 8];
const RAREZAS = [
  { nombre: 'Común', color: '#d8d8d8', mult: 1 }, { nombre: 'Inusual', color: '#4a90f0', mult: 1.35 }, { nombre: 'Raro', color: '#b06af0', mult: 1.8 },
  { nombre: 'Épico', color: '#4fc04a', mult: 2.5 }, { nombre: 'Legendario', color: '#f0c030', mult: 3.5 },
  { nombre: 'Mítico', color: '#ff8a2a', mult: 4.8 }, { nombre: 'Ancestral', color: '#f04a4a', mult: 6.5 }, { nombre: 'Celestial', color: '#3ad8d0', mult: 8.8 },
  { nombre: 'Divino', color: '#ff6ad0', mult: 12 }, { nombre: 'Eterno', color: '#fff6c8', mult: 16 },
];
const TIPOS_OBJ = {
  // Ocho piezas, como en los RPG de este tipo: cada una con su estadística base; las opciones extra van según el grado.
  arma: { nombre: 'Arma', nombres: ['Daga', 'Espada', 'Hacha', 'Lanza', 'Mandoble', 'Hoja rúnica', 'Filo astral', 'Colmillo', 'Hoja eterna', 'Garra divina'] },
  escudo: { nombre: 'Escudo', nombres: ['Rodela', 'Escudo', 'Pavés', 'Égida', 'Baluarte', 'Escudo rúnico', 'Muralla', 'Bastión', 'Escudo eterno', 'Égida divina'] },
  casco: { nombre: 'Casco', nombres: ['Gorro', 'Yelmo', 'Casco', 'Celada', 'Almete', 'Yelmo rúnico', 'Corona', 'Yelmo astral', 'Diadema', 'Corona divina'] },
  armadura: { nombre: 'Armadura', nombres: ['Túnica', 'Cota', 'Coraza', 'Peto', 'Armadura', 'Placas rúnicas', 'Escamas', 'Armadura astral', 'Manto eterno', 'Armadura divina'] },
  guantes: { nombre: 'Guantes', nombres: ['Mitones', 'Guantes', 'Guanteletes', 'Garras', 'Puños', 'Guanteletes rúnicos', 'Zarpas', 'Puños astrales', 'Manos eternas', 'Guanteletes divinos'] },
  botas: { nombre: 'Botas', nombres: ['Sandalias', 'Botas', 'Grebas', 'Botas de malla', 'Botas de placa', 'Botas rúnicas', 'Pasos alados', 'Botas astrales', 'Zancadas eternas', 'Botas divinas'] },
  anillo: { nombre: 'Anillo', nombres: ['Anillo de cobre', 'Anillo de plata', 'Anillo de oro', 'Anillo de ámbar', 'Anillo de topacio', 'Anillo de esmeralda', 'Anillo de amatista', 'Anillo astral', 'Anillo del vacío', 'Anillo divino'] },
  colgante: { nombre: 'Colgante', nombres: ['Cordón', 'Medallón', 'Amuleto', 'Talismán', 'Relicario', 'Amuleto rúnico', 'Colgante de luna', 'Amuleto astral', 'Relicario eterno', 'Colgante divino'] },
};
const ADJETIVOS = ['tenaz', 'vivaz', 'sereno', 'antiguo', 'reluciente' /* no «brillante»: eso es para los Kizuna */, 'astuto', 'audaz', 'errante'];
// El adjetivo concuerda con la pieza: «Espada astuta», «Guantes tenaces».
const PIEZA_F = /^(Daga|Espada|Hacha|Lanza|Hoja|Garras?|Rodela|Égida|Muralla|Celada|Corona|Diadema|Túnica|Cota|Coraza|Armadura|Placas|Escamas|Zarpas|Manos|Sandalias|Botas|Grebas|Zancadas)( |$)/, PIEZA_P = /^(Placas|Escamas|Mitones|Guantes|Guanteletes|Garras|Puños|Zarpas|Manos|Sandalias|Botas|Grebas|Pasos|Zancadas)( |$)/;
function concuerda(pieza, adj) { if (PIEZA_F.test(pieza) && /o$/.test(adj)) adj = adj.slice(0, -1) + 'a'; if (PIEZA_P.test(pieza)) adj = /z$/.test(adj) ? adj.slice(0, -1) + 'ces' : adj + 's'; return adj; }
const NOMBRE_STAT = { regen: '% vida/s', atq: 'Daño', vida: 'Vida', def: 'Resistencia', crit: '% crítico', vel: '% velocidad', oro: '% oro', exp: '% exp' };

const MEJORAS = [
  { id: 'vinculo', nombre: 'Vínculo', desc: '+1 hueco en el equipo (máximo 3)', max: 2, costes: [1500, 25000] },
  { id: 'fuerza', nombre: 'Fuerza', desc: '+5 % de ataque', max: 25, base: 120, factor: 1.55 },
  { id: 'vitalidad', nombre: 'Vitalidad', desc: '+5 % de vida', max: 25, base: 120, factor: 1.55 },
  { id: 'reflejos', nombre: 'Reflejos', desc: '+3 % de cadencia', max: 12, base: 300, factor: 1.7 },
  { id: 'codicia', nombre: 'Codicia', desc: '+8 % de oro', max: 20, base: 150, factor: 1.6 },
  { id: 'sabiduria', nombre: 'Sabiduría', desc: '+8 % de experiencia', max: 20, base: 150, factor: 1.6 },
  { id: 'zancada', nombre: 'Zancada', desc: '+6 % de velocidad de marcha', max: 8, base: 250, factor: 1.8 },
];
const costeMejora = (m, n) => (m.costes ? m.costes[n] : Math.round(m.base * Math.pow(m.factor, n)));

const PLANTAS_POR_ZONA = 20;
const ZONAS = [
  { nombre: 'Llanura Esmeralda', semilla: 11, salvajes: ['ascuo', 'brotin', 'gotin', 'voltin'],
    cielo: ['#17937f', '#2fb392', '#6fd3a8', '#b9efc0', '#ecfbd6'], astro: { x: 370, y: 20, r: 9, col: '#fffbd0' }, nube: ['#ffffff', '#c8ecd8'],
    lejos: { tipo: 'mesetas', col: '#58b3a0', col2: '#86d3bb', col3: '#3f9486' }, medio: { tipo: 'colinas', col: '#2f93ad', col2: '#4bb4c4' },
    cerca: { tipo: 'arbolbola', col: '#f0e2b0', col2: '#2767c8', col3: '#7fb4ff' }, suelo: ['#3fa7b8', '#6fd0cf', '#2b8499'], frente: '#1f6478' },
  { nombre: 'Cañón Bermejo', semilla: 23, salvajes: ['ascuo', 'chispi', 'voltin', 'pinzi'],
    cielo: ['#2684e0', '#4ba3ee', '#84c6f6', '#c2e6fb', '#f6f4dc'], astro: { x: 90, y: 16, r: 7, col: '#ffffff' }, nube: ['#ffffff', '#d5e6f5'],
    lejos: { tipo: 'mesetas', col: '#dba071', col2: '#f0bf8f', col3: '#b97a50' }, medio: { tipo: 'pilares', col: '#c56c3c', col2: '#e89560', col3: '#9c4d28' },
    cerca: { tipo: 'rocas', col: '#a4512a', col2: '#d27f4c' }, suelo: ['#e2b274', '#f4d298', '#bd8850'], frente: '#8a4a28' },
  { nombre: 'Archipiélago Turquesa', semilla: 37, salvajes: ['gotin', 'pinzi', 'nimbi', 'brotin'],
    cielo: ['#1f9ede', '#52c0ee', '#98def6', '#d6f3f8', '#fff3cc'], astro: { x: 410, y: 22, r: 10, col: '#fffbe0' }, nube: ['#ffffff', '#cfeaf5'],
    lejos: { tipo: 'islas', col: '#3f9a8a', col2: '#7fd0f0', mar: '#1f86cc' }, medio: { tipo: 'islotes', col: '#4fb85a', col2: '#f6e0a0', col3: '#2f8a3a' },
    cerca: { tipo: 'palmeras', col: '#b98a5a', col2: '#2f9a4a', col3: '#5fc86a' }, suelo: ['#f2dc9a', '#fdf0c4', '#d6b46c'], frente: '#2f8a3a' },
  { nombre: 'Cumbres Malva', semilla: 41, salvajes: ['nimbi', 'seti', 'voltin', 'chispi'],
    cielo: ['#35266f', '#643a94', '#aa5097', '#ee8678', '#ffcf8a'], astro: { x: 250, y: 30, r: 12, col: '#fff0d0' }, nube: ['#ffd6c0', '#c98ab0'],
    lejos: { tipo: 'picos', col: '#5a4a8c', col2: '#eadfff', col3: '#46386f' }, medio: { tipo: 'pinos', col: '#33305c', col2: '#cfc4f0' },
    cerca: { tipo: 'pinos', col: '#211f42', col2: '#e8e0ff', grande: true }, suelo: ['#8474b4', '#b0a2dc', '#5f5090'], frente: '#2a2550' },
  { nombre: 'Cráter Escarlata', semilla: 59, salvajes: ['ascuo', 'chispi', 'seti', 'pinzi', 'voltin', 'gotin', 'brotin', 'nimbi'],
    cielo: ['#30081a', '#6e1220', '#b82c1a', '#ee6c20', '#ffbe40'], astro: { x: 130, y: 26, r: 11, col: '#ffe9a0' }, nube: ['#8a3a3a', '#4a1a26'],
    lejos: { tipo: 'picos', col: '#4a1a22', col2: '#7a2a26', col3: '#30101a' }, medio: { tipo: 'volcanes', col: '#32141c', col2: '#5a2a30', col3: '#ff8a20' },
    cerca: { tipo: 'rocas', col: '#1e0c12', col2: '#5a2420' }, suelo: ['#4e2a2a', '#7a4034', '#2a1416'], frente: '#12060a' },
];

// ---------- Catálogo de diseños (disenos/*.json) ----------
const DIS = (f) => { try { return require('./disenos/' + f + '.json'); } catch (e) { return []; } };
const ATAQUES = DIS('ataques'), OBJETOS = DIS('objetos');
const hashTxt = (t) => { let h = 7; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const AREA = /cadena|charco|cae desde|círculo|onda|franja|anillo|columna|línea/i;
function ataqueAHab(a, nivel) { const m = (a.potenciaPorcentajeAtaque / 100) * 1.7; return HAB(a.nombre, nivel, Math.max(4, a.recargaS * 1.5), m, m * 0.16, `${a.patron}. ${a.efecto}`, { id: a.id }); }
const RESPALDO = { fuego: ['ascuo', 'chispi'], agua: ['gotin', 'pinzi'], planta: ['brotin', 'seti'], rayo: ['voltin', 'nimbi'] };
const CLAVES = {
  tierra: /piedra|roca|tierra|arcilla|barro|arena|cuarzo|mineral|topo|armadillo|pizarra|ladrillo|mármol|polvo|grava|tocón|raíz/i,
  aire: /ala|pluma|viento|vuelo|nube|ave|pájaro|brisa|aire|veleta|murciélago|libélula|cometa|planea/i,
  sagrado: /luz|sol|halo|dorad|sagrad|campana|vela|estrella|aurora|nácar|marfil|corona|brill/i,
  oscuro: /sombra|noche|oscur|luna|tinta|humo|ceniza|carbón|negr|eclipse|cueva|niebla/i,
  psiquico: /ojo|mente|cristal|espejo|sueño|hipno|vidrio|prisma|ilusi|antena|eco|imán|iman/i,
  fisico: /músculo|puño|cuerno|garra|caparazón|coraza|embest|tenaza|mandíbula|colmillo|golpe|toro|jabalí|placa/i,
};
const puntos = (b, el) => ((JSON.stringify(b.formas) + b.nombre + b.rol).match(new RegExp(CLAVES[el].source, 'gi')) || []).length;
function repartir(lista) {
  const libres = [...lista], fuera = [];
  for (const el of ['fuego', 'agua', 'planta', 'rayo']) {
    const propios = libres.filter((b) => b.elemento === el).sort((a, b) => (b.especial - a.especial) || (Math.max(...Object.keys(CLAVES).map((k) => puntos(a, k))) - Math.max(...Object.keys(CLAVES).map((k) => puntos(b, k)))));
    propios.slice(0, 8).forEach((b) => { libres.splice(libres.indexOf(b), 1); fuera.push(b); });
  }
  const nuevos = Object.keys(CLAVES), cuenta = Object.fromEntries(nuevos.map((k) => [k, 0]));
  for (let ronda = 0; ronda < 10; ronda++) for (const el of nuevos) {
    if (!libres.length) break;
    libres.sort((a, b) => puntos(b, el) - puntos(a, el));
    const b = libres.shift(); fuera.push(Object.assign({}, b, { elemento: el })); cuenta[el]++;
  }
  return fuera;
}
for (const b of repartir(DIS('bichos'))) {
  const el = b.elemento, hs = hashTxt(b.id), rol = b.rol || '';
  const base = /tanque|defens|muro|guardi/i.test(rol) ? { vida: 58, atq: 8, def: 8, cad: 1.3 } : /atac|asesin|rápid|ofens/i.test(rol) ? { vida: 34, atq: 12, def: 3, cad: 1.0 } : { vida: 44, atq: 10, def: 5, cad: 1.15 };
  if (b.formas.length === 1) { base.vida *= 1.45; base.atq *= 1.45; base.def *= 1.45; }
  const pool = ATAQUES.filter((a) => a.elemento === el && a.potenciaPorcentajeAtaque >= 60), area = pool.filter((a) => AREA.test(a.patron)), sol = pool.filter((a) => !AREA.test(a.patron));
  const resp = LINEAS[(RESPALDO[el] || RESPALDO.fuego)[hs % 2]];
  const L = { id: b.id, elem: el, base, rasgo: b.rasgoCombate, historia: b.historia, bioma: b.bioma, especial: b.especial,
    hab: { h1: sol.length ? ataqueAHab(sol[hs % sol.length], 3) : HABILIDADES[el].h1, h2: area.length ? ataqueAHab(area[(hs >>> 3) % area.length], 8) : HABILIDADES[el].h2, p: HABILIDADES[el].p },
    formas: b.formas.map((f, i) => ({ nombre: f.nombre, nivel: f.nivel, diseno: f.diseno, t: 8 + i * 2.5, rx: 1, ry: 1, rz: 1, col: ELEMENTOS[el].color, col2: '#ffffff', col3: ELEMENTOS[el].claro, _fila: b.formas.length === 1 ? 1 : Math.min(i, 2) })) };
  const dame = imgPerezosa(`sprites/${b.id}.png`, () => L.formas.forEach((f, i) => { f._img = dame(); f._fila = i; })); L.formas.forEach((f) => ponImg(f, () => { const im = dame(); return window.MOVIL ? im : resp.formas[0]._img; })); /* mientras llega el suyo, el de una línea parecida (en el móvil no: salía otro Kizuna, y mal recortado) */
  LINEAS[b.id] = L;
  const z = ZONAS.find((z) => z.nombre === b.bioma); if (z) z.salvajes.push(b.id);
}
ETAPA_MULT.push(2.2);

// ---------- 10 habilidades por tipo (misma estructura para todos: equilibradas) ----------
const MOLDES = [
  { k: 'golpe', et: 'Ataque individual', mult: 2.0, cd: 6 },
  { k: 'zona', et: 'Ataque en zona', mult: 1.1, cd: 9, zona: true },
  { k: 'rafaga', et: 'Ataque múltiple (3 golpes)', mult: 0.75, golpes: 3, cd: 7 },
  { k: 'cond', et: 'individual', mult: 0.6, dot: 0.4, dur: 5, cd: 8 },
  { k: 'condz', et: 'en zona', mult: 0.3, dot: 0.22, dur: 5, cd: 12, zona: true },
  { k: 'cura', et: 'Curación', cura: 0.25, cd: 8 },
  { k: 'curaz', et: 'Curación en zona', cura: 0.12, cd: 12, zona: true },
  { k: 'escudo', et: 'Protección', esc: 0.28, cd: 10 },
  { k: 'escudoz', et: 'Protección en zona', esc: 0.14, cd: 14, zona: true },
  { k: 'poder', et: 'Potencia al equipo (+25 % daño, 6 s)', buff: 0.25, dur: 6, cd: 15, zona: true },
];
const NOMBRES_HAB = {
  fuego: ['quemadura', 'Puño ígneo', 'Lluvia de brasas', 'Ráfaga de pavesas', 'Quemazón', 'Mar de llamas', 'Calor vital', 'Hoguera sanadora', 'Escudo de ascuas', 'Muro de fuego', 'Furia volcánica'],
  agua: ['congelación', 'Chorro', 'Maremoto', 'Torrente', 'Ahogo', 'Niebla helada', 'Agua viva', 'Lluvia curativa', 'Burbuja', 'Cúpula de agua', 'Marea alta'],
  planta: ['veneno', 'Látigo cepa', 'Tormenta de hojas', 'Espinas', 'Picadura venenosa', 'Nube de esporas', 'Savia', 'Jardín sanador', 'Corteza', 'Bosque protector', 'Floración'],
  tierra: ['sangrado', 'Peñasco', 'Terremoto', 'Pedrisco', 'Fisura', 'Polvareda', 'Barro sanador', 'Manantial termal', 'Coraza de roca', 'Muralla', 'Fuerza telúrica'],
  rayo: ['parálisis', 'Descarga', 'Tormenta', 'Cadena eléctrica', 'Electrocución', 'Campo estático', 'Pulso vital', 'Aurora', 'Escudo magnético', 'Jaula eléctrica', 'Sobrecarga'],
  aire: ['sangrado', 'Tajo de viento', 'Tornado', 'Ráfaga cortante', 'Cortes', 'Vendaval', 'Brisa vital', 'Viento sanador', 'Escudo de aire', 'Remolino protector', 'Viento de cola'],
  fisico: ['sangrado', 'Puñetazo', 'Onda de choque', 'Combo', 'Desgarro', 'Pisotón', 'Segundo aliento', 'Grito de ánimo', 'Guardia', 'Formación', 'Grito de guerra'],
  oscuro: ['maldición', 'Garra umbría', 'Eclipse', 'Sombras', 'Maldición', 'Plaga', 'Sombra reparadora', 'Pacto oscuro', 'Velo', 'Manto de noche', 'Ira oscura'],
  psiquico: ['confusión', 'Onda mental', 'Tormenta psíquica', 'Pulsos', 'Migraña', 'Confusión masiva', 'Meditación', 'Calma', 'Barrera mental', 'Escudo psíquico', 'Clarividencia'],
  sagrado: ['castigo', 'Lanza de luz', 'Juicio', 'Destellos', 'Castigo', 'Expiación', 'Plegaria', 'Bendición', 'Égida', 'Santuario', 'Fervor'],
};
const HABS = {};
for (const el in NOMBRES_HAB) {
  const n = NOMBRES_HAB[el], cond = n[0];
  HABS[el] = MOLDES.map((m, i) => Object.assign({}, m, { nombre: n[i + 1], cond: m.dot ? cond : null, etiqueta: m.dot ? (m.zona ? 'Daño y ' + cond + ' en zona' : 'Daño y ' + cond) : m.et }));
}

// ---------- Actos 6 a 10 (reutilizan los fondos de los 5 primeros con otro nombre) ----------
[['Bosque Ámbar', 0], ['Glaciar Celeste', 3], ['Templo Dorado', 1], ['Abismo Violeta', 4], ['Cima del Dragón', 2]].forEach(([nombre, base], i) => {
  const z = Object.assign({}, ZONAS[base], { nombre, semilla: 100 + i, fondoDe: base, salvajes: Object.keys(LINEAS) });
  ZONAS.push(z);
});
ZONAS.forEach((z, i) => { if (z.fondoDe == null) z.fondoDe = i; });
MEJORAS.push({ id: 'runico', nombre: 'Runista', desc: '+8 % de runas', max: 20, base: 900, factor: 1.6 }, { id: 'botin', nombre: 'Botín', desc: '+8 % de objetos', max: 20, base: 700, factor: 1.6 },
  { id: 'cazador', nombre: 'Cazador', desc: '+5 % de daño a jefes', max: 20, base: 1200, factor: 1.6 }, { id: 'curacion', nombre: 'Sanación', desc: '+6 % a las curaciones', max: 20, base: 1000, factor: 1.6 },
  { id: 'escudos', nombre: 'Baluarte', desc: '+6 % a las protecciones', max: 20, base: 1000, factor: 1.6 }, { id: 'afinidad', nombre: 'Cariño', desc: '+10 % de amistad', max: 10, base: 2000, factor: 1.8 },
  { id: 'piedra', nombre: 'Geólogo', desc: '+10 % de piedras de evolución', max: 10, base: 3000, factor: 1.8 });
MEJORAS.push({ id: 'critico', nombre: 'Precisión', desc: '+1 % de crítico', max: 15, base: 800, factor: 1.6 }, { id: 'coraza', nombre: 'Coraza', desc: '+5 % de resistencia', max: 25, base: 150, factor: 1.55 });
// Peso de cada runa al caer o salir del cubo: las habilidades más fuertes son más raras.
const PESO_RUNA = { golpe: 10, rafaga: 9, cond: 9, cura: 8, escudo: 8, zona: 8, condz: 7, curaz: 6, escudoz: 6, poder: 6 };
// Reparto equilibrado: cada runa acumula turno según su peso y sale la que más lleva esperando, con algo de azar para que no se adivine. Con azar puro salían seis de una y ninguna de otra. El turno se guarda por tipo.
function runaAlAzar(el) {
  const L = HABS[el], B = (E.turnoRuna = E.turnoRuna || {}), b = (B[el] = B[el] || {}), tot = L.reduce((a, x) => a + PESO_RUNA[x.k], 0); let mejor = L[0], mv = -1e9;
  for (const x of L) { b[x.k] = (b[x.k] || 0) + PESO_RUNA[x.k] / tot; const v = b[x.k] + Math.random() * 0.6; if (v > mv) { mv = v; mejor = x; } }
  b[mejor.k] -= 1; return mejor;
}
const PIEDRA = 'Piedra de evolución';
// Recarga según potencia: las más fuertes tardan más.
const RECARGA = { golpe: 6, rafaga: 8, cond: 9, cura: 11, escudo: 12, zona: 15, condz: 17, curaz: 20, escudoz: 22, poder: 28 };
for (const el in HABS) HABS[el].forEach((d) => (d.cd = RECARGA[d.k]));
// Nombres de habilidad propios (sin coincidir con ataques de otros juegos). Orden: golpe, zona, rafaga, cond, condz, cura, curaz, escudo, escudoz, poder.
const NOMBRES_PROPIOS = {
  fuego: ['Brasazo', 'Lluvia ígnea', 'Pavesas', 'Quemazón', 'Infierno rojo', 'Calidez', 'Hogar ardiente', 'Coraza de ascua', 'Muralla ígnea', 'Furor solar'],
  agua: ['Cañonazo de agua', 'Ola rompiente', 'Goterío', 'Ahogadilla', 'Neblina gélida', 'Rocío vital', 'Lluvia serena', 'Pompa', 'Domo marino', 'Pleamar'],
  planta: ['Zurriago', 'Vendaval de hojas', 'Abrojos', 'Savia tóxica', 'Polen nocivo', 'Brote sanador', 'Vergel', 'Corteza dura', 'Arboleda', 'Florecer'],
  tierra: ['Pedrada', 'Sacudida', 'Granizo de roca', 'Grieta', 'Polvorín', 'Fango curativo', 'Termas', 'Caparazón pétreo', 'Bastión de piedra', 'Raíz profunda'],
  rayo: ['Destello voltaico', 'Tormenta eléctrica', 'Ráfaga de voltios', 'Calambre', 'Campo estático', 'Recarga', 'Aurora boreal', 'Imán protector', 'Jaula voltaica', 'Sobretensión'],
  aire: ['Filo de viento', 'Ciclonada', 'Plumazos', 'Corte de brisa', 'Galerna', 'Soplo vital', 'Brisa sanadora', 'Escudo de nubes', 'Cúpula de viento', 'Viento a favor'],
  fisico: ['Mamporro', 'Sismo de puños', 'Ráfaga de golpes', 'Zarpazo', 'Patadón', 'Respiro', 'Arenga', 'Guardia alta', 'Falange', 'Rugido de guerra'],
  oscuro: ['Tajo sombrío', 'Noche cerrada', 'Sombras afiladas', 'Maleficio', 'Peste negra', 'Sombra curativa', 'Pacto nocturno', 'Velo umbrío', 'Manto oscuro', 'Ira nocturna'],
  psiquico: ['Pulso mental', 'Vórtice psíquico', 'Ecos mentales', 'Jaqueca', 'Delirio', 'Trance', 'Serenidad', 'Muro mental', 'Escudo del alma', 'Lucidez'],
  sagrado: ['Lanza celeste', 'Veredicto', 'Fulgores', 'Penitencia', 'Expiación', 'Oración', 'Gracia', 'Égida', 'Sagrario', 'Fervor'],
};
for (const el in HABS) HABS[el].forEach((d, i) => (d.nombre = NOMBRES_PROPIOS[el][i]));

for (const id in LINEAS) LINEAS[id].formas.forEach((f) => (f._nf = LINEAS[id].formas.length));

for (const id in LINEAS) LINEAS[id].formas.forEach((f, i) => { f._linea = id; f._idx = i; });
if (!window.ES_WEB) for (const id in LINEAS) void LINEAS[id].formas[0]._img; /* en el PC los archivos están en el disco: se cargan todos ya, como siempre */

// Nombres de mejoras con estilo de entrenador de bichos.
const NOMBRES_MEJORA = { vinculo: ['Hueco de equipo', '+1 bicho en el equipo'], fuerza: ['Ataque', '+5 % de daño'], vitalidad: ['PS', '+5 % de vida'], coraza: ['Defensa', '+5 % de resistencia'], reflejos: ['Velocidad', '+3 % de velocidad'], critico: ['Golpe crítico', '+1 % de crítico'], cazador: ['Cazajefes', '+5 % de daño a jefes'], curacion: ['Pociones', '+6 % a las curaciones'], escudos: ['Barreras', '+6 % a las protecciones'], codicia: ['Monedero', '+8 % de oro'], sabiduria: ['Experiencia', '+8 % de experiencia'], botin: ['Rastreador', '+8 % de objetos'], runico: ['Runólogo', '+8 % de runas'], piedra: ['Mineralogía', '+10 % de piedras de evolución'], afinidad: ['Amistad', '+10 % de amistad'], zancada: ['Paso ligero', '+6 % de velocidad de marcha'] };
for (const m of MEJORAS) if (NOMBRES_MEJORA[m.id]) [m.nombre, m.desc] = NOMBRES_MEJORA[m.id];

const HISTORIAS_ORIGINALES = {
  ascuo: 'Nace de una chispa que se niega a apagarse. Duerme acurrucado en las brasas de las hogueras de los viajeros y despierta con el primer soplo de aire. Cuanto más crece, más le cuesta contener el fuego de su cola.',
  chispi: 'Un polluelo que pía chispas en vez de notas. Sigue a los herreros de pueblo en pueblo para picotear las virutas calientes. Su cresta brilla más cuando está contento.',
  gotin: 'Una gota de rocío que un día decidió no evaporarse. Rebota por los arroyos buscando charcos donde descansar. Si se enfada, se hincha hasta parecer una ola diminuta.',
  pinzi: 'Vigila las orillas con sus ojos en antenas sin perder nunca el ritmo de las mareas. Colecciona conchas brillantes que esconde bajo la arena. Sus pinzas pellizcan suave a quien le cae bien.',
  brotin: 'Brota en los claros donde ha caído un rayo de sol durante siete días seguidos. Se alimenta de luz y de canciones. Sus hojas giran siempre hacia quien le da cariño.',
  seti: 'Crece de noche junto a los troncos viejos del bosque. Es tímido y se esconde bajo su sombrero cuando alguien se acerca. Sus esporas huelen a lluvia de otoño.',
  voltin: 'Una chispa morada que escapó de una tormenta y se quedó a vivir en la tierra. Su antena capta cualquier cambio en el aire. Nunca se está quieto más de un segundo.',
  nimbi: 'Una nubecilla perezosa que flota a ras de suelo. Cuando llora, llueve a su alrededor; cuando ríe, salta alguna chispa. Le encanta dormir sobre las copas de los árboles.',
};
for (const id in HISTORIAS_ORIGINALES) if (LINEAS[id]) LINEAS[id].historia = HISTORIAS_ORIGINALES[id];

// Rayo en amarillo; Sagrado pasa a blanco dorado para no confundirse.
ELEMENTOS.rayo.color = '#ffd23d'; ELEMENTOS.rayo.claro = '#fff6b0'; ELEMENTOS.sagrado.color = '#f4e6b8'; ELEMENTOS.sagrado.claro = '#ffffff';

// ---------- Selección de 100 Kizuna (10 formas por tipo) ----------
const KIZUNA_100 = {
  fuego: ['ascuo', 'chispi', 'culebrasa', 'hollipin'], agua: ['gotin', 'pinzi', 'sifonin', 'copacoral'],
  planta: ['brotin', 'seti', 'castanin', 'flautacana'], rayo: ['voltin', 'nimbi', 'vibrajo', 'centelluca'],
  tierra: ['nudarrama', 'ladrillojo', 'picapolvo', 'madrepora', 'fogatero'], aire: ['soliven', 'juncagua', 'zumbal', 'avellanzo'],
  sagrado: ['umbrelin', 'remora-real', 'vaharon', 'mimbrillo', 'bambucin', 'tungul'], oscuro: ['pinamono', 'fulgato', 'amperdiz', 'rescoldo', 'sauquin'],
  psiquico: ['capibrasa', 'pulsuria', 'brotevolt', 'piquetral'], fisico: ['marmollama', 'muflante', 'umbralita', 'chorrojo'],
};
const LINEAS_QUITADAS = {};
{
  const vale = new Set(Object.values(KIZUNA_100).flat());
  for (const id of Object.keys(LINEAS)) if (!vale.has(id)) { LINEAS_QUITADAS[id] = LINEAS[id].elem; delete LINEAS[id]; }
  for (const z of ZONAS) { z.salvajes = (z.salvajes || []).filter((id) => LINEAS[id]); if (!z.salvajes.length) z.salvajes = Object.keys(LINEAS); }
}
