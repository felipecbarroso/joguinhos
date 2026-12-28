// Cada mesa é um desenho feito com letras, de cima para baixo. Cada linha fica centralizada.
// c lata   p pote de barro   b caixote   s pedra   g gelo   x fogos (explode)   d caixa dourada   . vazio
// Caixinhas com efeito:  t tinta   v vento (redemoinho)   a bolhas (flutua)   e raio   i galáxia (suga e solta)
//   Regra: quase toda fase com mesa tem uma; no máximo UMA por mesa e DUAS por fase.
// Letras MAIÚSCULAS seguidas viram uma peça só, comprida (BB, BBB, SS, GGG...).
// Mesa: x posição, h altura extra, f fileiras de profundidade, gira, anda { x, y, w } (vai e vem de lado / sobe e desce)
// Fase: bola 'tripla' | 'gigante' | 'bomba', estrelas (vale só derrubar as douradas), catavento (velocidade),
//       baloes { tipo, n, w }, pinata { vida, a, w, sobe, forma 'burro'|'estrela', cor }
export const EFEITOS = 'xtvaei';
export const FASES = [
  { bolas: 5, mesas: [{ d: ['c', 'cc', 'ccc'] }] },
  { bolas: 5, mesas: [{ d: ['c', 'cc', 'ctc', 'cccc'] }] },
  { bolas: 5, mesas: [{ d: ['p.a.p', 'BBBBB', 'p.p.p'] }] },
  { bolas: 5, mesas: [{ x: -1.5, d: ['c', 'cc', 'ccc'] }, { x: 1.5, d: ['p', 'pp', 'pvp'] }] },
  { bolas: 5, mesas: [{ d: ['ppppp', 'ppxpp', 'ppppp', 'ppppp'] }] },
  { bolas: 9, baloes: { tipo: 'onda', n: 9, w: .7 }, mesas: [] },
  { bolas: 6, mesas: [{ x: -1.5, d: ['BBB', '.b.', '.t.', 'BBB', 'b.b', 'b.b'] }, { x: 1.5, d: ['SSS', '.s.', '.s.', 'SSS', 's.s', 's.s'] }] },
  { bolas: 6, mesas: [{ d: ['gig', 'BBBB', 'g..g', 'BBBB', 'g..g'] }] },
  { bolas: 6, mesas: [{ gira: .5, d: ['cvc', 'BBB', 'c.c', 'BBB', 'c.c'] }] },
  { bolas: 8, pinata: { vida: 4, a: .15, w: .8 }, mesas: [] },
  { bolas: 6, mesas: [{ f: 2, d: ['pp', 'ptp', 'pppp', 'ppppp'] }] },
  { bolas: 5, estrelas: 1, mesas: [{ d: ['.d.d.', 'BBBBB', 'c.d.c', 'BBBBB', 'c.c.c'] }] },
  { bolas: 6, mesas: [{ d: ['b.gg.b', 'bggggb', 'BBaaBB', 'bggggb', 'b.gg.b'].map(l => l.replace('aa', 'ag')) }] },
  { bolas: 6, mesas: [{ anda: { x: .8, w: .8 }, d: ['c', 'cc', 'cec', 'cccc'] }] },
  { bolas: 4, bola: 'bomba', mesas: [{ d: ['p...p', 'b.p.b', 'BBBBB', 's.x.s', 's.p.s', 'SSSSS'] }] },
  { bolas: 7, mesas: [{ x: -1.5, gira: .5, d: ['pp', 'BB', 'pp', 'BB', 'pp'] }, { x: 1.5, gira: -.5, d: ['cc', 'GG', 'ca', 'GG', 'cc'] }] },
  { bolas: 7, mesas: [{ d: ['c', 'cc', 'ccc', 'cccc', 'ccicc', 'cccccc', 'ccccccc'] }] },
  { bolas: 7, catavento: .8, mesas: [{ d: ['p', 'pp', 'pip', 'pppp'] }] },
  { bolas: 6, mesas: [{ x: -1.5, anda: { y: .5, w: 1 }, d: ['c', 'cc', 'ccc'] }, { x: 1.5, anda: { y: -.5, w: 1 }, d: ['p', 'pp', 'pap'] }] },
  { bolas: 8, pinata: { vida: 5, a: .18, w: .8, forma: 'estrela' }, mesas: [] },
  { bolas: 6, bola: 'gigante', mesas: [{ f: 2, d: ['cccc', 'cctc', 'bbbb'] }] },
  { bolas: 11, baloes: { tipo: 'roda', n: 10, w: .5 }, mesas: [] },
  { bolas: 6, bola: 'tripla', mesas: [{ x: -1.5, d: ['bbb', 'bbb', 'bbb', 'btb'] }, { x: 1.5, d: ['ggg', 'ggg', 'ggg', 'ggg'] }] },
  { bolas: 7, mesas: [{ x: -1.9, d: ['c', 'cc', 'cc'] }, { x: 0, h: 1.1, d: ['p', 'xp', 'pp'] }, { x: 1.9, h: .4, d: ['g', 'gg', 'gg'] }] },
];

// ---------- depois da 24: fases montadas ----------
// 1 e 2 são os materiais do dia, # é tábua, * é o lugar de uma caixinha especial (ou dourada)
const GRANDES = [
  ['1', '22', '1*1', '2222', '11111'],
  ['1.....1', '2.1.1.2', '1.###.1', '2.1*1.2', '1.2.2.1'],
  ['..1*1..', '#######', '2.1.1.2', '1.2.2.1'],
  ['1*1', '###', '2.2', '###', '1.1', '###', '2.2'],
  ['1.1.1.1', '#######', '.2.*.2.', '.#####.', '..1.1..', '..###..', '..2.2..'],
  ['..1..', '.222.', '#####', '1.*.1', '2.1.2', '1.2.1'],
  ['..1.1..', '###.###', '1.1*1.1', '2.222.2'],
  ['12121', '21*12', '12121', '21212'],
  ['1......', '21.....', '121....', '2121...', '12*21..'],
  ['1.....1', '21...12', '121.121', '212*212'],
  ['...*...', '..###..', '..1.1..', '.#####.', '.2.1.2.', '#######', '1.2.2.1'],
  ['...2...', '1..1..1', '2..*..2', '1..1..1', '2..2..2'],
  ['.2.2.', '.###.', '.1*1.', '#####', '1.2.1', '2.1.2'],
  ['2222222', '#######', '1.1*1.1', '2.2.2.2'],
  ['2.....2', '1.....1', '#######', '1.2*2.1', '1.2.2.1'],
  ['..1..', '.222.', '#####', '.1*1.', '.212.'],
  ['1.2.1.2', '#######', '2.1.*.1', '#######', '1.2.1.2'],
  ['2...2', '1...1', '#####', '1.*.1', '2.1.2'],
  ['1.2.2.1', '1.###.1', '2.1.1.2', '2.###.2', '1.2*2.1'],
  ['1111111', '2.....2', '2..*..2', '2.111.2'].slice(1),
];
const MEDIAS = [
  ['1', '22', '1*1'], ['1.1', '###', '2*2', '###', '1.1'], ['###', '.1.', '.*.', '###', '2.2'], ['212', '1*1', '212'],
  ['1..', '21.', '1*1', '222'], ['.1.', '###', '1.1', '2*2'], ['2.2', '1.1', '###', '1*1'], ['.2.', '.1.', '.*.', '###', '1.1'],
];
const FINAS = [['1', '2*', '11'], ['##', '1*', '##', '22'], ['1.', '2*', '12', '21'], ['11', '##', '2*'], ['.1', '12', '*1'], ['22', '1*', '22', '11']];
const LARGAS5 = GRANDES.filter(d => d.every(l => l.length <= 5));
// combinações de materiais que ficam bonitas juntas: 1, 2 e tábua
const PALETAS = ['cpB', 'bcG', 'spB', 'gcS', 'pgB', 'cbS', 'bsG', 'gbB', 'psS', 'cgG'];
const TIPOS = ['torre', 'anda', 'baloes', 'estrelas', 'catavento', 'alturas', 'bola', 'gira', 'festa'];

export function fase(n, sorteio) {
  if (n <= FASES.length) return FASES[n - 1];
  const f = montada(n, sorteio), R = sorteio(n * 517 + 9);
  if (!f.mesas.length || R() < .06) return f;
  // uma caixinha; com duas ou três mesas, às vezes duas, em mesas diferentes e de tipos diferentes
  const quantas = f.mesas.length > 1 && R() < .4 ? 2 : 1, ini = Math.floor(R() * f.mesas.length), tipo = Math.floor(R() * 6);
  for (let i = 0; i < quantas; i++) {
    const m = f.mesas[(ini + i) % f.mesas.length], vagas = [];
    m.d.forEach((l, y) => [...l].forEach((q, x) => { if ('cpbsg'.includes(q)) vagas.push([y, x]); }));
    const [y, x] = vagas[Math.floor(R() * vagas.length)], l = m.d[y];
    m.d[y] = l.slice(0, x) + EFEITOS[(tipo + i * (1 + Math.floor(R() * 5))) % 6] + l.slice(x + 1);
  }
  return f;
}
function montada(n, sorteio) {
  const R = sorteio(n * 131), um = l => l[Math.floor(R() * l.length)], sinal = () => R() < .5 ? -1 : 1;
  // baralho: embaralha a lista e só repete depois de usar todas
  const carta = (l, s, i) => { const r = sorteio(s * 977 + Math.floor(i / l.length) * 31), m = [...l]; for (let k = m.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [m[k], m[j]] = [m[j], m[k]]; } return m[i % l.length]; };
  const bloco = Math.floor((n - 1) / 10), pos = (n - 1) % 10, duro = Math.min(1, (bloco - 2) / 10);
  if (pos === 9) return { bolas: 8 + Math.floor(duro * 2), pinata: { vida: 5 + Math.floor(duro * 2.5), a: .13 + R() * .05 + duro * .04, w: .75 + R() * .15 + duro * .1, sobe: bloco % 3 ? 0 : .5, forma: bloco % 2 ? 'burro' : 'estrela', cor: bloco % 4 }, mesas: [] };
  const tipo = carta(TIPOS, 3 + bloco, pos), junta = bloco >= 4 && R() < .5; // mais para a frente, dois desafios na mesma fase
  const monta = (forma, ordem, no) => {
    const [a, b, t] = carta(PALETAS, 7, n + ordem * 3), vira = R() < .5;
    return forma.map(l => [...(vira ? [...l].reverse() : l)].map(q => ({ 1: a, 2: b, '#': t, '*': no || a })[q] || q).join(''));
  };
  const anda = () => ({ x: .8 * sinal(), w: .7 + duro * .25 });
  const grande = no => monta(carta(GRANDES, 1, n), 0, no), cinco = no => monta(carta(LARGAS5, 2, n), 0, no);
  const dupla = no => [-1.5, 1.5].map((x, i) => ({ x, d: monta(carta(MEDIAS, 5, n * 2 + i), i, i ? no : '') }));
  switch (tipo) {
    case 'festa': return { bolas: 6, mesas: junta ? dupla() : [{ d: grande() }] };
    case 'anda': if (R() < .5) { const y = .5 * sinal(), w = 1 + duro * .3; return { bolas: 7, mesas: dupla().map((m, i) => ({ ...m, anda: { y: i ? -y : y, w } })) }; }
      return { bolas: 7, mesas: [{ anda: anda(), d: cinco() }] };
    case 'baloes': { const q = 8 + Math.floor(R() * 3); return { bolas: q, baloes: { tipo: carta(['roda', 'onda', 'sobe', 'oito'], 11, bloco), n: q, w: .45 + R() * .15 + duro * .25 }, mesas: [] }; }
    case 'estrelas': { const mesas = dupla('d'); mesas[0].d = monta(carta(MEDIAS, 5, n * 2), 0, 'd'); if (R() < .5) return { bolas: 5, estrelas: 1, mesas: junta ? mesas.map((m, i) => ({ ...m, gira: i ? .5 : -.5 })) : mesas };
      const d = cinco('d'), meio = d[0].search(/[a-z]/); if (meio >= 0) d[0] = d[0].slice(0, meio) + 'd' + d[0].slice(meio + 1); return { bolas: 5, estrelas: 1, mesas: [{ d, anda: junta ? anda() : undefined }] }; }
    case 'catavento': return { bolas: 10, catavento: (.7 + duro * .3) * sinal(), mesas: junta ? dupla() : [{ d: grande() }] };
    case 'alturas': { const h = carta([[0, 1.1, .4], [1, 0, 1], [0, .6, 1.2], [1.2, .6, 0]], 13, bloco); return { bolas: 9, mesas: h.map((h, i) => ({ x: (i - 1) * 1.9, h, d: monta(carta(FINAS, 9, n * 3 + i), i), anda: junta && i === 1 ? { y: .4, w: 1 } : undefined })) }; }
    case 'bola': { const bola = ['bomba', 'gigante', 'tripla'][bloco % 3], d = junta ? cinco() : grande(); return { bola, bolas: { bomba: 5, gigante: 7, tripla: 6 }[bola], mesas: [{ d, f: bola === 'gigante' && d.every(l => l.length < 6) ? 2 : 1, anda: junta ? anda() : undefined }] }; }
    case 'gira': return { bolas: 7, mesas: dupla().map((m, i) => ({ ...m, gira: (.45 + duro * .15) * (i ? -1 : 1) })) };
    default: { const f = um([1, 1, 2]); return { bolas: 5 + f, mesas: [{ d: grande(), f }] }; }
  }
}
