// Guarda en el móvil lo que el juego va pidiendo (25-12-2026): abre sin conexión y la segunda visita casi no descarga nada.
// web.js pone la versión de cada compilación en V y la lista de código en BASE. Página y código van siempre juntos: se guardan de golpe o no se guardan.
// Para quitarlo: cambiar todo esto por  self.addEventListener('fetch', () => {});  (así los móviles que ya lo tengan lo sueltan solos).
const V = '1798253590300', C = 'kizuna-' + V, BASE = ["letra.css?v=1798253590300","movil.css?v=1798253590300","interfaz.css?v=1798253590300","casa.css?v=1798253590300","dex.css?v=1798253590300","escenas.css?v=1798253590300","jardin.css?v=1798253590300","cubo.css?v=1798253590300","novedades.css?v=1798253590300","unicos.css?v=1798253590300","guia.css?v=1798253590300","sonido.css?v=1798253590300","disenos-web.js?v=1798253590300","datos.js?v=1798253590300","iconos.js?v=1798253590300","criatura.js?v=1798253590300","fondo.js?v=1798253590300","mazmorra.js?v=1798253590300","juego.js?v=1798253590300","ui.js?v=1798253590300","aldea.js?v=1798253590300","misiones.js?v=1798253590300","constelacion.js?v=1798253590300","progreso.js?v=1798253590300","jardin2.js?v=1798253590300","casa.js?v=1798253590300","dex.js?v=1798253590300","cubo.js?v=1798253590300","novedades.js?v=1798253590300","unicos.js?v=1798253590300","movil.js?v=1798253590300","golpes.js?v=1798253590300","escenas.js?v=1798253590300","partida.js?v=1798253590300","aparato.js?v=1798253590300","guia.js?v=1798253590300","sonido.js?v=1798253590300","bso.js?v=1798253590300","director.js?v=1798253590300","efectos.js?v=1798253590300","ambiente.js?v=1798253590300","gramola.js?v=1798253590300","manifest.json","icono-192.png","ui-movil/portada.webp","letra/kizuna.woff2","letra/kizuna-cursiva.woff2","letra/simbolos.woff2"], IGUAL = { ignoreVary: true }, plazo = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('tarda')), ms));
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(C), p = await fetch('index.html?v=' + V, { cache: 'no-store' }); if (!p.ok || !(await p.clone().text()).includes('?v=' + V)) throw new Error('página atrasada'); /* recién publicado, el servidor puede dar aún la página anterior: se deja para la próxima visita */
  await c.addAll(BASE); await c.put('index.html', p); await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const L = (await caches.keys()).filter((k) => k.startsWith('kizuna-') && k !== C).sort(); for (const k of L.slice(0, -1)) await caches.delete(k); /* se queda la versión anterior: su arte vale mientras se comprueba si ha cambiado */ await self.clients.claim();
})()));
const guarda = async (r, x) => { try { if (x.status === 200) await (await caches.open(C)).put(r, x); } catch (e) {} }; // sin sitio en el móvil se sigue sin guardar
/* La página: la de internet si contesta en 4 s; si no, la guardada con su código. */
async function pagina(e) { try { return await Promise.race([fetch(e.request), plazo(4000)]); } catch (x) { const c = await caches.open(C); return (await c.match('index.html')) || (await caches.match('index.html')) || fetch(e.request); } }
/* Lo demás: lo guardado con esta versión, sin preguntar. Lo de la versión anterior se comprueba una vez (casi siempre no ha cambiado) y, sin conexión, vale tal cual. */
async function archivo(e) {
  const r = e.request, hay = await (await caches.open(C)).match(r, IGUAL); if (hay) return hay; const vieja = await caches.match(r, IGUAL);
  const red = fetch(vieja ? new Request(r.url, { cache: 'no-cache' }) : r).then((x) => { if (x.status === 200) e.waitUntil(guarda(r, x.clone())); return x; }); if (!vieja) return red;
  try { const x = await Promise.race([red, plazo(3000)]); return x.ok ? x : vieja; } catch (x) { red.catch(() => {}); return vieja; }
}
/* Los sonidos piden un trozo del archivo: se corta del guardado. La primera vez va a internet y los del móvil (pequeños) se guardan aparte; los de 2 MB del primer huevo no, que solo suenan una vez y sin ellos hay sonido de repuesto. */
const bajando = new Set(), aparte = async (u) => { if (bajando.has(u)) return; bajando.add(u); try { await guarda(u, await fetch(u)); } catch (x) {} bajando.delete(u); };
async function trozo(e) {
  const r = e.request, m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range')) || [0, '0', ''], hay = await caches.match(r.url, IGUAL); if (!hay) { if (r.url.includes('/sonidos-movil/')) e.waitUntil(aparte(r.url)); return fetch(r); }
  const b = await hay.blob(), a = +m[1], z = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1; if (a >= b.size) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + b.size } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Range': `bytes ${a}-${z}/${b.size}`, 'Content-Length': String(z - a + 1), 'Content-Type': hay.headers.get('content-type') || 'audio/wav', 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (e) => { const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; e.respondWith(r.mode === 'navigate' ? pagina(e) : r.headers.has('range') ? trozo(e) : archivo(e)); });
/* Primera visita: lo que se bajó antes de que esto arrancara. Sale de lo que el navegador acaba de guardar, sin volver a descargarlo. */
self.addEventListener('message', (e) => { if (e.data && e.data.guarda) e.waitUntil((async () => { const c = await caches.open(C); for (const u of e.data.guarda) { try { if (!(await c.match(u, IGUAL))) await guarda(u, await fetch(u, { cache: 'force-cache' })); } catch (x) {} } })()); });
