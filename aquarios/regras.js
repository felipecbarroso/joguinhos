// Regras puras (sem desenho). Um aquário é { f: [a, b], tras: [[a, b], ...] }: dois lugares e quem espera atrás.
export const copia = e => e.map(q => ({ f: [...q.f], tras: q.tras.map(t => [...t]) }));
export const vazio = () => ({ f: [null, null], tras: [] });
const livre = q => q.f.indexOf(null);
export const temVaga = q => livre(q) >= 0;
const sozinho = q => (q.f[0] === null) !== (q.f[1] === null);
export const restam = e => e.reduce((s, q) => s + q.f.filter(k => k !== null).length + q.tras.length * 2, 0);

// Traz a fila de trás para a frente e tira os pares. Devolve o que aconteceu, para a animação.
export function assentar(e, i) {
  const ev = [];
  for (;;) {
    const q = e[i];
    if (q.f[0] !== null && q.f[0] === q.f[1]) { ev.push({ par: q.f[0], i }); q.f = [null, null]; }
    if (q.f[0] === null && q.f[1] === null && q.tras.length) { q.f = q.tras.shift(); ev.push({ veio: i }); } else return ev;
  }
}
export function mover(e, de, lugar, para) {
  const k = e[de].f[lugar], v = livre(e[para]); if (k === null || v < 0 || de === para) return null;
  e[de].f[lugar] = null; e[para].f[v] = k; return { k, v, ev: [...assentar(e, para), ...assentar(e, de)] };
}
const chave = e => e.map(q => [...q.f].map(k => k ?? -1).sort((a, b) => a - b).join() + '/' + q.tras.join('/')).sort().join('|');

function jogadas(e) {
  const r = [], vis = {}; let vazioVisto = false;
  e.forEach(q => q.f.forEach(k => { if (k !== null) vis[k] = (vis[k] || 0) + 1; }));
  e.forEach((d, para) => {
    if (!temVaga(d)) return; const nada = d.f[0] === null && d.f[1] === null; if (nada && vazioVisto) return; if (nada) vazioVisto = true;
    e.forEach((o, de) => { if (o !== d) o.f.forEach((k, lugar) => { if (k === null) return;
      if (d.f.includes(k)) r.push([100, de, lugar, para]);
      else if (nada && sozinho(o) && !o.tras.length) return;
      else r.push([(nada && vis[k] > 1 ? 50 : 0) + (sozinho(o) ? 20 + o.tras.length : 0) - (nada ? 5 : 0), de, lugar, para]); }); });
  });
  r.sort((a, b) => b[0] - a[0]); return r[0]?.[0] === 100 ? [r[0]] : r;
}
// Procura um caminho até o fim. Devolve a lista de jogadas, null (impossível) ou undefined (não deu tempo de saber).
export function resolver(ini, max = 2500) {
  const visto = new Set(); let n = 0;
  const pilha = [{ e: copia(ini), pai: null, j: null }];
  while (pilha.length) {
    const no = pilha.pop(); if (!restam(no.e)) { const c = []; for (let x = no; x.j; x = x.pai) c.unshift(x.j); return c; }
    const k = chave(no.e); if (visto.has(k)) continue; visto.add(k); if (++n > max) return undefined;
    for (const [, de, lugar, para] of jogadas(no.e).reverse()) { const e = copia(no.e); mover(e, de, lugar, para); pilha.push({ e, pai: no, j: { de, lugar, para } }); }
  }
  return null;
}
export function criar(n, R) {
  const B = [6, 6, 9, 9, 9, 12, 12, 12, 12][n - 1] || 15, vagos = n <= 5 || n % 5 === 1 ? 2 : 1, cheios = B - vagos;
  const camadas = n < 4 ? 0 : Math.min(cheios + 6, Math.floor((n - 2) * 1.500)), pares = cheios + camadas, tipos = Math.min(12, 4 + n);
  for (;;) {
    const base = Array.from({ length: 12 }, (_, i) => i).sort(() => R() - .5).slice(0, tipos), p = [];
    for (let i = 0; i < pares; i++) p.push(base[i % tipos], base[i % tipos]);
    for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    // nenhum par começa pronto
    for (let i = 0; i < p.length; i += 2) if (p[i] === p[i + 1]) { const j = p.findIndex((k, q) => k !== p[i] && p[q ^ 1] !== p[i]); if (j >= 0) [p[i], p[j]] = [p[j], p[i]]; }
    const e = Array.from({ length: B }, vazio), ordem = e.map((_, i) => i).sort(() => R() - .5).slice(0, cheios);
    for (let i = 0; i < pares; i++) { const q = e[ordem[i % cheios]], d = [p[i * 2], p[i * 2 + 1]]; if (i < cheios) q.f = d; else q.tras.push(d); }
    if (resolver(e)) return e;
  }
}
