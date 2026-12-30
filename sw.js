// Guarda os jogos no aparelho. Abre na hora pelo que está guardado e busca a versão nova por trás.
const CAIXA = 'joguinhos-v15';
const TUDO = ['./', 'comum.css', 'comum.js', 'som.js', 'capa-canhao.js', 'capa-juntar.js', 'juntar/', 'juntar/jogo.js', 'juntar/fisica.js', 'juntar/bichos.js', 'manifest.json', 'icone.png', 'peixes/', 'peixes/jogo.js', 'peixes/desenho.js',
  'canhao/', 'canhao/jogo.js', 'canhao/fases.js', 'canhao/cenario.js', 'canhao/efeitos.js', 'canhao/arraial.js', 'lib/three.module.min.js', 'lib/rapier.es.js',
  'voz/amazing.mp3', 'voz/awesome.mp3', 'voz/fantastic.mp3', 'voz/good.mp3', 'voz/great.mp3', 'voz/incredible.mp3', 'voz/nice.mp3', 'voz/super.mp3', 'voz/sweet.mp3', 'voz/unbelievable.mp3', 'voz/wonderful.mp3', 'voz/yay.mp3', 'voz/you-did-it.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(TUDO.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('joguinhos-') && k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CAIXA).then(async c => {
    const tem = await c.match(e.request, { ignoreSearch: true });
    const guarda = r => { if (r.ok && !r.redirected) c.put(e.request, r.clone()); return r; };
    if (!tem) return fetch(e.request).then(guarda);
    // 'no-cache' confere com o site se mudou, em vez de confiar na cópia velha do navegador
    e.waitUntil(fetch(e.request.url, { cache: 'no-cache' }).then(guarda).catch(() => {}));
    return tem;
  }));
});
