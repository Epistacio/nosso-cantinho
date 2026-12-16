/* Deixa o app abrir sem internet. Os dados quem guarda é o Firestore; aqui ficam só os arquivos do site.
   Esta lista e a VERSAO saem do npm run montar. */
const VERSAO = 'cantinho-2efe66a881';
const ARQUIVOS = [
  './',
  './configuracao.js',
  './fontes/bagel.woff2',
  './fontes/caveat.woff2',
  './fontes/gabarito.woff2',
  './fontes/gochi.woff2',
  './fontes/patrick.woff2',
  './fontes/shadows.woff2',
  './imagens/icone-180.png',
  './imagens/icone-192.png',
  './imagens/icone-512.png',
  './imagens/icone-mascara-512.png',
  './imagens/papel.png',
  './index.html',
  './manifest.webmanifest',
  './montado/aparelho-IZOS43H3.js',
  './montado/estilos.css',
  './montado/firebase-FSDYLORC.js',
  './montado/principal.js',
];
/* Estes são buscados primeiro na internet, para uma mudança no GitHub aparecer logo. */
const FRESCOS = /(\/|index\.html|configuracao\.js)$/;

self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSAO).then((c) => Promise.all(ARQUIVOS.map((a) => c.add(new Request(a, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cantinho-') && k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

const guardar = async (pedido, resposta) => { if (resposta.ok) (await caches.open(VERSAO)).put(pedido, resposta.clone()); return resposta; };
const daRede = (pedido, espera) => Promise.race([fetch(pedido, { cache: 'no-cache' }).then((r) => guardar(pedido, r)), new Promise((_, nao) => setTimeout(nao, espera))]);
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const guardado = () => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
  if (e.request.mode === 'navigate' || FRESCOS.test(url.pathname)) e.respondWith(daRede(e.request, 4000).catch(async () => (await guardado()) || fetch(e.request)));
  else e.respondWith(guardado().then((g) => { const nova = fetch(e.request).then((r) => guardar(e.request, r)); if (g) { nova.catch(() => {}); return g; } return nova; }));
});
