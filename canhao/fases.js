// Cada mesa é um desenho feito com letras, de cima para baixo. Cada linha fica centralizada.
// c lata   p pote de barro   b caixote   s pedra   g gelo   x fogos (explode)   . vazio
// Caixinhas com efeito:  t tinta   v vento (redemoinho)   a bolhas (flutua)   e raio   i galáxia (suga e solta)
// Letras MAIÚSCULAS seguidas viram uma peça só, comprida (BB, BBB, SS, GGG...).
// x = posição da mesa, f = quantas fileiras de profundidade, gira = mesa giratória
export const FASES = [
  { bolas: 5, mesas: [{ d: ['c', 'cc', 'ccc'] }] },
  { bolas: 5, mesas: [{ d: ['c', 'cc', 'ctc', 'cccc'] }] },
  { bolas: 5, mesas: [{ d: ['p.a.p', 'BBBBB', 'p.p.p'] }] },
  { bolas: 5, mesas: [{ x: -1.5, d: ['c', 'cc', 'ccc'] }, { x: 1.5, d: ['p', 'pp', 'pvp'] }] },
  { bolas: 5, mesas: [{ d: ['ppppp', 'ppxpp', 'ppppp', 'ppppp'] }] },
  { bolas: 6, mesas: [{ d: ['c', 'cc', 'cec', 'cccc', 'ccccc', 'cccccc'] }] },
  { bolas: 6, mesas: [{ x: -1.5, d: ['BBB', '.b.', '.b.', 'BBB', 'b.b', 'b.b'] }, { x: 1.5, d: ['SSS', '.s.', '.s.', 'SSS', 's.s', 's.s'] }] },
  { bolas: 6, mesas: [{ d: ['gig', 'BBBB', 'g..g', 'BBBB', 'g..g'] }] },
  { bolas: 6, mesas: [{ gira: .5, d: ['cvc', 'BBB', 'c.c', 'BBB', 'c.c'] }] },
  { bolas: 6, mesas: [{ d: ['s.s.s', 'SSSSS', 's.x.s', 's...s', 's...s'] }] },
  { bolas: 6, mesas: [{ f: 2, d: ['pp', 'ptp', 'pppp', 'ppppp'] }] },
  { bolas: 6, mesas: [{ x: -1.5, d: ['x', 'c', 'cc', 'ccc'] }, { x: 1.5, d: ['x', 'c', 'cc', 'ccc'] }] },
  { bolas: 6, mesas: [{ d: ['b.gg.b', 'bggggb', 'BBaaBB', 'bggggb', 'b.gg.b'] }] },
  { bolas: 6, mesas: [{ gira: -.6, f: 2, d: ['c', 'cc', 'cec', 'cccc'] }] },
  { bolas: 7, mesas: [{ d: ['p...p', 'b.p.b', 'BBBBB', 's.x.s', 's.p.s', 'SSSSS'] }] },
  { bolas: 7, mesas: [{ x: -1.5, gira: .5, d: ['pp', 'BB', 'pt', 'BB', 'pp'] }, { x: 1.5, gira: -.5, d: ['cc', 'GG', 'ca', 'GG', 'cc'] }] },
  { bolas: 7, mesas: [{ d: ['c', 'cc', 'ccc', 'cccc', 'ccicc', 'cccccc', 'ccccccc'] }] },
  { bolas: 7, mesas: [{ d: ['ssssss', 'spppps', 'spxxps', 'spppps', 'ssssss'] }] },
  { bolas: 5, mesas: [{ d: ['t.v.a', 'BBBBB', 'c.c.c', 'BBBBB', 'c.c.c'] }] },
  { bolas: 6, mesas: [{ x: -1.5, d: ['e', 'cc', 'ccc', 'BBB', 'c.c'] }, { x: 1.5, d: ['i', 'pp', 'ppp', 'BBB', 'p.p'] }] },
  { bolas: 6, mesas: [{ d: ['cccccc', 'ctccvc', 'cccccc', 'caccic', 'cccccc'] }] },
  { bolas: 6, mesas: [{ gira: .5, f: 2, d: ['ccc', 'cic', 'ccc', 'cac'] }] },
  { bolas: 6, mesas: [{ x: -1.5, d: ['bbb', 'bvb', 'bbb', 'btb'] }, { x: 1.5, d: ['ggg', 'gxg', 'ggg', 'geg'] }] },
  { bolas: 5, mesas: [{ d: ['x.t.x', 'BBBBB', 'e.i.e', 'BBBBB', 'v.x.a'] }] },
];
export function fase(n, R) {
  if (n <= FASES.length) return FASES[n - 1];
  // depois das fases desenhadas, embaralha os materiais e as mesas para não acabar nunca
  const b = FASES[4 + Math.floor(R() * (FASES.length - 4))], t = ['c', 'p', 'b', 's', 'g'], para = {};
  for (const l of t) { para[l] = t[Math.floor(R() * t.length)]; para[l.toUpperCase()] = 'BSG'[Math.floor(R() * 3)]; }
  return { bolas: b.bolas + 1, mesas: b.mesas.map(m => ({ ...m, gira: R() < .3 && m.d.every(l => l.length < 5) ? (R() < .5 ? -.5 : .5) : m.gira, /* mesa larga girando derruba as pontas */ d: m.d.map(l => [...l].map(q => para[q] || (R() < .5 ? q : 'xtvaei'[Math.floor(R() * 6)])).join('')) })) }; // e troca algumas caixinhas de efeito
}
