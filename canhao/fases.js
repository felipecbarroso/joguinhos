// Cada mesa é um desenho feito com letras, de cima para baixo. Cada linha fica centralizada.
// c lata   p pote de barro   b caixote   s pedra   g gelo   x fogos (explode)   . vazio
// Letras MAIÚSCULAS seguidas viram uma peça só, comprida (BB, BBB, SS, GGG...).
// x = posição da mesa, f = quantas fileiras de profundidade, gira = mesa giratória
export const FASES = [
  { bolas: 5, mesas: [{ d: ['c', 'cc', 'ccc'] }] },
  { bolas: 5, mesas: [{ d: ['c', 'cc', 'ccc', 'cccc'] }] },
  { bolas: 5, mesas: [{ d: ['p.p.p', 'BBBBB', 'p.p.p'] }] },
  { bolas: 5, mesas: [{ x: -1.5, d: ['c', 'cc', 'ccc'] }, { x: 1.5, d: ['p', 'pp', 'ppp'] }] },
  { bolas: 5, mesas: [{ d: ['ppppp', 'ppxpp', 'ppppp', 'ppppp'] }] },
  { bolas: 6, mesas: [{ d: ['c', 'cc', 'ccc', 'cccc', 'ccccc', 'cccccc'] }] },
  { bolas: 6, mesas: [{ x: -1.5, d: ['BBB', '.b.', '.b.', 'BBB', 'b.b', 'b.b'] }, { x: 1.5, d: ['SSS', '.s.', '.s.', 'SSS', 's.s', 's.s'] }] },
  { bolas: 6, mesas: [{ d: ['gg', 'BBBB', 'g..g', 'BBBB', 'g..g'] }] },
  { bolas: 6, mesas: [{ gira: .5, d: ['ccc', 'BBB', 'c.c', 'BBB', 'c.c'] }] },
  { bolas: 6, mesas: [{ d: ['s.s.s', 'SSSSS', 's.x.s', 's...s', 's...s'] }] },
  { bolas: 6, mesas: [{ f: 2, d: ['pp', 'ppp', 'pppp', 'ppppp'] }] },
  { bolas: 6, mesas: [{ x: -1.5, d: ['x', 'c', 'cc', 'ccc'] }, { x: 1.5, d: ['x', 'c', 'cc', 'ccc'] }] },
  { bolas: 6, mesas: [{ d: ['b.gg.b', 'bggggb', 'BBggBB', 'bggggb', 'b.gg.b'] }] },
  { bolas: 6, mesas: [{ gira: -.6, f: 2, d: ['c', 'cc', 'ccc', 'cccc'] }] },
  { bolas: 7, mesas: [{ d: ['p...p', 'b.p.b', 'BBBBB', 's.x.s', 's.p.s', 'SSSSS'] }] },
  { bolas: 7, mesas: [{ x: -1.5, gira: .5, d: ['pp', 'BB', 'pp', 'BB', 'pp'] }, { x: 1.5, gira: -.5, d: ['cc', 'GG', 'cc', 'GG', 'cc'] }] },
  { bolas: 7, mesas: [{ d: ['c', 'cc', 'ccc', 'cccc', 'ccccc', 'cccccc', 'ccccccc'] }] },
  { bolas: 7, mesas: [{ d: ['ssssss', 'spppps', 'spxxps', 'spppps', 'ssssss'] }] },
];
export function fase(n, R) {
  if (n <= FASES.length) return FASES[n - 1];
  // depois das fases desenhadas, embaralha os materiais e as mesas para não acabar nunca
  const b = FASES[4 + Math.floor(R() * (FASES.length - 4))], t = ['c', 'p', 'b', 's', 'g'], para = {};
  for (const l of t) { para[l] = t[Math.floor(R() * t.length)]; para[l.toUpperCase()] = 'BSG'[Math.floor(R() * 3)]; }
  return { bolas: b.bolas + 1, mesas: b.mesas.map(m => ({ ...m, gira: R() < .3 ? (R() < .5 ? -.5 : .5) : m.gira, d: m.d.map(l => [...l].map(q => para[q] || q).join('')) })) };
}
