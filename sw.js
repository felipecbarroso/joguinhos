// Guarda os jogos no aparelho. Abre na hora pelo que está guardado e busca a versão nova por trás.
const CAIXA = 'joguinhos-v2';
const TUDO = ['./', 'comum.css', 'comum.js', 'capa-canhao.js', 'manifest.json', 'icone.png', 'aquarios/', 'aquarios/jogo.js', 'aquarios/regras.js', 'peixes/desenho.js',
  'canhao/', 'canhao/jogo.js', 'canhao/fases.js', 'canhao/cenario.js', 'canhao/arraial.js', 'lib/three.module.min.js', 'lib/rapier.es.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(TUDO)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('joguinhos-') && k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CAIXA).then(async c => {
    const tem = await c.match(e.request, { ignoreSearch: true });
    const rede = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (tem) { e.waitUntil(rede.catch(() => {})); return tem; }
    return rede;
  }));
});
