/* Liga o site publicado: Firebase quando há chaves, aparelho quando a pessoa quer só experimentar. */
import { configuracao } from '../configuracao.js';
import { comecar } from './inicio.js';
import { S, mudar } from './nucleo/estado.js';
import { ligar } from './dados/cantinho.js';

comecar();

/* O iPhone às vezes derruba o banco local de um app que ficou muito tempo em segundo plano. Recarregar resolve. */
const recarregar = () => { try { if (Date.now() - (sessionStorage.recarregou || 0) < 60000) return; sessionStorage.recarregou = Date.now(); } catch { return; } location.reload(); };
addEventListener('unhandledrejection', (e) => { if (/Indexed Database server|INTERNAL ASSERTION|already been terminated/i.test(String(e.reason?.message || e.reason))) recarregar(); });
let saiu = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) saiu = Date.now(); else if (saiu && Date.now() - saiu > 30 * 60000 && navigator.onLine && !S.folha && S.fase === 'dentro') recarregar(); });

if (configuracao.apiKey && configuracao.projectId) {
  import('./dados/firebase.js').then(({ criarFirebase }) => ligar(criarFirebase(configuracao))).catch((e) => { console.error(e); mudar({ fase: 'problema', problema: navigator.onLine ? 'outro' : 'internet' }); });
} else {
  mudar({ fase: 'configurar', experimentar: () => import('./dados/aparelho.js').then(({ doNavegador }) => ligar(doNavegador())) });
}
/* Em localhost fica desligado, para quem está mexendo no código ver sempre a versão nova. */
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('./sw.js').catch(() => {});
