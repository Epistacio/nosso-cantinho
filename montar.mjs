/* Junta o app para o site abrir mais rápido e atualiza a lista do sw.js. Rode depois de mexer em app/, estilos/ ou externo/:
     npm run montar
   O código continua em app/ e estilos/. O site carrega montado/principal.js (com o Preact e todas as telas) e montado/estilos.css.
   O Firebase fica num pedaço à parte, que chega enquanto a tela já aparece. configuracao.js fica de fora, para ser editado à mão. */
import { build, transform } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('.', import.meta.url));
const MONTADO = join(RAIZ, 'montado');
const ALVOS = ['safari15', 'chrome100', 'firefox100'];

rmSync(MONTADO, { recursive: true, force: true });
await build({
  entryPoints: [join(RAIZ, 'app/principal.js')], outdir: MONTADO, bundle: true, splitting: true, format: 'esm',
  minify: true, target: ALVOS, charset: 'utf8', chunkNames: '[name]-[hash]', external: ['*configuracao.js'], logLevel: 'warning',
});
/* Os três arquivos de estilo viram um. Os endereços das fontes e do papel continuam valendo: montado/ fica no mesmo nível de estilos/. */
const css = ['base', 'cena', 'app'].map((n) => readFileSync(join(RAIZ, `estilos/${n}.css`), 'utf8')).join('\n');
writeFileSync(join(MONTADO, 'estilos.css'), (await transform(css, { loader: 'css', minify: true, target: ALVOS, charset: 'utf8' })).code);

/* O index.html carrega o que saiu daqui. O pedaço do Firebase já começa a vir junto, em vez de esperar o app pedir. */
const firebase = readdirSync(MONTADO).find((n) => /^firebase-.*\.js$/.test(n));
const bloco = ['<link rel="stylesheet" href="montado/estilos.css">', '<link rel="modulepreload" href="configuracao.js">',
  `<link rel="modulepreload" href="montado/${firebase}">`, '<script type="module" src="montado/principal.js"></script>'].map((l) => `  ${l}\n`).join('');
const indice = join(RAIZ, 'index.html');
writeFileSync(indice, readFileSync(indice, 'utf8').replace(/(<!-- montado:[^>]*-->\n)[\s\S]*?(  <!-- \/montado -->)/, (_, a, b) => a + bloco + b));

/* O sw.js guarda só o que o site usa para abrir. O código-fonte e os testes ficam de fora. */
const FORA = new Set(['sw.js', 'README.md', 'package.json', 'package-lock.json', 'firebase.json', 'firestore.rules', 'montar.mjs']);
const PASTAS_FORA = ['app', 'estilos', 'externo', 'testes', 'node_modules'];
const arquivos = [];
(function andar(pasta) {
  for (const e of readdirSync(pasta, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const p = join(pasta, e.name), r = relative(RAIZ, p).split(sep).join('/');
    if (e.isDirectory()) { if (!PASTAS_FORA.includes(r)) andar(p); } else if (!FORA.has(r)) arquivos.push(r);
  }
})(RAIZ);
arquivos.sort();
const h = createHash('sha256');
for (const a of arquivos) { h.update(a); h.update(readFileSync(join(RAIZ, a))); }
const lista = ['', ...arquivos].map((a) => `  './${a}',\n`).join('');
writeFileSync(join(RAIZ, 'sw.js'), `/* Deixa o app abrir sem internet. Os dados quem guarda é o Firestore; aqui ficam só os arquivos do site.
   Esta lista e a VERSAO saem do npm run montar. */
const VERSAO = 'cantinho-${h.digest('hex').slice(0, 10)}';
const ARQUIVOS = [
${lista}];
/* Estes são buscados primeiro na internet, para uma mudança no GitHub aparecer logo. */
const FRESCOS = /(\\/|index\\.html|configuracao\\.js)$/;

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
`);
console.log(`montado/: ${readdirSync(MONTADO).join(', ')} · ${arquivos.length} arquivos no sw.js`);
