import { barra, aviso, avisoAberto, tocar, falar, guardar, lembrar, sorteio } from '../comum.js';
import { bicho, bolha, brilho, mar, atras, frente, prateleira, CORES } from './desenho.js';

const cv = document.getElementById('c'), c = cv.getContext('2d');
// Regra: as vasilhas começam livres. O primeiro peixe ocupa uma vazia; o igual cai na mesma, e o par vai embora.
let W, H, X0, L, u, topo, rAq, yAq, yTanque, chao, fundo, nAq = 5;
let nivel = lembrar('peixes.fase', 1), T = 0;
let bolhas, aquarios, voos, particulas, total, guardados, ajudas, acabou, parado, dica, combo = 0, ultimoPar = -9, elogio = null, ultimaFala = '';

// Elogios: cada par ganha um, e pares seguidos (até 5 s entre um e outro) vão ficando mais empolgados.
const ELOGIOS = [['Nice', 'Good', 'Yay'], ['Great', 'Sweet', 'Super'], ['Awesome', 'Wonderful', 'Fantastic'], ['Amazing', 'Incredible'], ['Unbelievable']];
// A voz ainda não foi gravada. Quando os arquivos existirem em voz/, é só ligar esta linha (e pôr os arquivos no sw.js):
// preparar([...ELOGIOS.flat(), 'You did it'].map(arq));
function arq(t) { return t.toLowerCase().replaceAll(' ', '-'); }
function elogiar() {
  combo = T - ultimoPar < 5 ? combo + 1 : 1; ultimoPar = T; const n = combo > 9 ? (combo % 6 === 3 ? 4 : 1 + Math.floor(Math.random() * 3)) : [0, 0, 1, 1, 2, 2, 3, 3, 3, 4][combo], l = ELOGIOS[n].filter(t => t !== ultimaFala), txt = l[Math.floor(Math.random() * l.length)] || ELOGIOS[4][0];
  ultimaFala = txt; elogio = { txt, n, t: 0, combo }; falar(arq(txt), { forca: n, espera: .12 });
}

const topbar = barra([{ icone: 'dica', nome: 'Dica', acao: () => { dica = acharDica(); parado = 0; if (!dica) cheias(); } }, { icone: 'denovo', nome: 'Recomeçar', acao: () => comecar() }]);

function medir() {
  const d = Math.min(devicePixelRatio || 1, 2.500), antes = u, x0 = X0, chaoA = chao;
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  L = Math.min(W, H * .62, 700); X0 = (W - L) / 2; u = L / 375;
  topo = document.querySelector('.barra').getBoundingClientRect().bottom + 8;
  rAq = Math.min(L / nAq * .45, 38 * u); yAq = topo + rAq * .95; yTanque = yAq + rAq * 1.250; chao = H - 14 * u;
  const f = document.createElement('canvas'); f.width = W; f.height = H; mar(f.getContext('2d'), W, H); fundo = f;
  if (bolhas && antes) for (const b of bolhas) { b.x = b.px = X0 + (b.x - x0) * u / antes; b.y = b.py = chao - (chaoA - b.y) * u / antes; b.r *= u / antes; }
}
const RAIO = [0, 27, 35, 41, 46, 51, 55];
const esc = 1.5; // tamanho das bolhas e dos peixes, igual em todas as fases
const raioDe = n => RAIO[Math.min(6, Math.max(1, n))] * u * esc, raio = b => raioDe(b.n); // b.n = com quantos peixes ela veio: o tamanho não muda até estourar
const xAq = i => X0 + L * (i + .5) / nAq;

function comecar(n = nivel) {
  nivel = n; guardar('peixes.fase', n); topbar.fase(n);
  const R = sorteio(n * 7919), tipos = Math.min(4 + Math.floor((n - 1) / 2), 12), pares = Math.min(30 + n * 3, 75);
  nAq = n <= 6 ? 5 : 4; medir();
  const quais = Array.from({ length: 12 }, (_, i) => i); if (n > 1) for (let i = 11; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [quais[i], quais[j]] = [quais[j], quais[i]]; }
  const p = []; for (let i = 0; i < pares; i++) p.push(quais[i % tipos], quais[i % tipos]);
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  // nunca dois peixes iguais na mesma bolha: o repetido fica para a próxima
  const fila = []; while (p.length) {
    const cabem = 1 + Math.floor(Math.pow(R(), .8) * (n === 1 ? 4 : 5)), peixes = [];
    for (let i = 0; i < p.length && peixes.length < cabem;) if (peixes.includes(p[i])) i++; else peixes.push(p.splice(i, 1)[0]);
    fila.push({ peixes, trava: 0 });
  }
  if (n >= 4) for (let i = 3; i < fila.length; i += Math.max(5, 11 - Math.floor(n / 3))) fila[i].trava = 2 + Math.floor(R() * 2);
  bolhas = []; voos = []; particulas = []; total = pares * 2; guardados = 0; ajudas = 0; acabou = false; parado = 0; dica = null; combo = 0; ultimoPar = -9; elogio = null;
  empilhar(fila);
  aquarios = Array(nAq).fill(null);
}

function nova(d, y) {
  const b = { ...d, n: d.peixes.length, peixes: d.peixes.map(k => ({ k, x: 0, y: 0, f: Math.random() * 6 })), fase: Math.random() * 6, treme: 0 };
  b.r = raio(b); b.x = b.px = X0 + b.r + Math.random() * (L - 2 * b.r); b.y = b.py = y; arrumar(b, 1); bolhas.push(b);
}
// Um tubo cheio: todas as bolhas da fase já estão empilhadas e a tela mostra só a parte de baixo.
function empilhar(fila) {
  let alto = 0;
  for (const d of fila) { const r = raioDe(d.peixes.length); nova(d, chao - alto - r); alto += Math.PI * r * r / L * 1.250; }
  for (let k = 0; k < 600; k++) fisica(1 / 60);
  for (const b of bolhas) { b.px = b.x; b.py = b.y; }
}
const naTela = b => b.y + b.r * .5 > yTanque;
// espalha os peixes em roda dentro da bolha
function arrumar(b, passo) {
  const n = b.peixes.length, d = n < 2 ? 0 : raioDe(n) - 20 * u * esc;
  b.peixes.forEach((p, i) => { const a = i / n * 6.283 + b.fase, tx = Math.cos(a) * d, ty = Math.sin(a) * d * .95; p.x += (tx - p.x) * passo; p.y += (ty - p.y) * passo; });
}
function fisica(dt) {
  for (const b of bolhas) {
    const teto = (v, a, z) => Math.max(-a * u, Math.min(z * u, v)), vx = teto((b.x - b.px) * .96, 5, 5), vy = teto((b.y - b.py) * .985, 2, 16); // sem arremessar ninguém
    b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + 1100 * u * dt * dt;
    b.r += (raio(b) - b.r) * .12;
  }
  for (let it = 0; it < 16; it++) {
    for (let i = 0; i < bolhas.length; i++) for (let j = i + 1; j < bolhas.length; j++) {
      const a = bolhas[i], b = bolhas[j]; let dx = b.x - a.x, dy = b.y - a.y; const m = a.r + b.r, q = dx * dx + dy * dy;
      if (q >= m * m) continue; const d = Math.sqrt(q) || .01, s = (m - d) / d * .5, wa = b.r * b.r / (a.r * a.r + b.r * b.r) * 2; dx *= s; dy *= s;
      a.x -= dx * wa; a.y -= dy * wa; b.x += dx * (2 - wa); b.y += dy * (2 - wa);
    }
    for (const b of bolhas) { b.x = Math.min(X0 + L - b.r, Math.max(X0 + b.r, b.x)); if (b.y > chao - b.r) b.y = chao - b.r; }
  }
}

function voar(k, x, y, alvo, espera) { voos.push({ k, x0: x, y0: y, alvo, t: -espera, x, y }); }

function cheias() { if (aquarios.every(a => a?.tem === 1)) aviso({ titulo: 'Encheu tudo!', botoes: [{ icone: 'mais', texto: 'Esvaziar', acao: esvaziar }, { icone: 'denovo', texto: 'Recomeçar', acao: () => comecar() }] }); }
function encostar(x, y) {
  if (acabou || avisoAberto() || y < yTanque - 6 * u) return;
  let alvo = null, dist = 1e9;
  for (const b of bolhas) { const d = Math.hypot(b.x - x, b.y - y); if (d < b.r + 5 * u && d - b.r < dist) { dist = d - b.r; alvo = b; } }
  if (!alvo) return;
  parado = 0; dica = null;
  if (alvo.trava) { alvo.treme = 1; tocar('toc'); return; }
  let perto = null, dp = 1e9; for (const p of alvo.peixes) { const d = Math.hypot(alvo.x + p.x - x, alvo.y + p.y - y); if (d < dp) { dp = d; perto = p; } }
  const k = perto.k; let qa = aquarios.findIndex(a => a && a.k === k && a.tem === 1); if (qa < 0) qa = aquarios.indexOf(null);
  if (qa < 0) {
    alvo.treme = 1; tocar('toc');
    // se algum par ainda está saindo, é só esperar um instante
    cheias();
    return;
  }
  const a = aquarios[qa] ??= { k, tem: 0, chegou: 0, cheio: false }; a.tem++;
  alvo.peixes.splice(alvo.peixes.indexOf(perto), 1); voar(k, alvo.x + perto.x, alvo.y + perto.y, { aq: qa, a }, 0); tocar('gota');
  if (!alvo.peixes.length) estourar(alvo);
}
function estourar(b) {
  bolhas.splice(bolhas.indexOf(b), 1); tocar('estouro', { espera: .05 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; particulas.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 110 * u, vy: Math.sin(a) * 110 * u, r: (2 + Math.random() * 4) * u, v: .5, cor: null }); }
  // o gelo só racha nas bolhas encostadas na que estourou
  for (const o of bolhas) if (o.trava && Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r + 7 * u) descongelar(o);
}
function descongelar(o) {
  o.trava--; o.treme = 1; tocar(o.trava ? 'trinca' : 'subiu', { vol: .6 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; particulas.push({ x: o.x + Math.cos(a) * o.r * .8, y: o.y + Math.sin(a) * o.r * .8, vx: Math.cos(a) * 60 * u, vy: Math.sin(a) * 60 * u, r: 3 * u, v: .5, g: 300, cor: '#e3ccff' }); }
}
function esvaziar() {
  ajudas++; const p = []; aquarios.forEach((a, i) => { if (a?.tem === 1) { p.push(a.k); guardados -= a.chegou; aquarios[i] = null; voos = voos.filter(v => v.alvo.a !== a); } });
  while (p.length) nova({ peixes: p.splice(0, 3), trava: 0 }, yTanque + raioDe(3)); // voltam logo abaixo da prateleira
}
function acharDica() {
  const vis = {}; for (const b of bolhas) if (!b.trava) for (const p of b.peixes) if (b.y + p.y > yTanque) (vis[p.k] ??= []).push({ b, k: p.k });
  for (const a of aquarios) if (a?.tem === 1 && vis[a.k]) return vis[a.k][0];
  if (!aquarios.includes(null)) return null;
  const l = Object.values(vis); return (l.find(v => v.length > 1) || l[0])?.[0] || null;
}

function passo(dt) {
  T += dt; if (elogio && (elogio.t += dt) > 1.300) elogio = null; parado += dt; fisica(dt);
  for (const b of bolhas) { arrumar(b, .14); b.treme = Math.max(0, b.treme - dt * 2.500); }
  for (const v of voos) { v.t += dt; if (v.t >= .5 && !v.fim) { v.fim = true;
    { const a = v.alvo.a; a.chegou++; guardados++; tocar('mergulho');
      if (a.chegou === 2) { a.cheio = true; a.sai = .55; elogiar(); tocar('par', { n: 3 + Math.floor(Math.random() * 4), espera: .05 }); for (let i = 0; i < 14; i++) particulas.push({ x: xAq(v.alvo.aq), y: yAq, vx: (Math.random() - .5) * 260 * u, vy: -Math.random() * 230 * u, r: 4 * u, v: .8, g: 500, cor: ['#ffd21f', '#fff', CORES[a.k]][i % 3] }); } } } }
  voos = voos.filter(v => !v.fim);
  aquarios.forEach((a, i) => { if (a?.cheio && (a.sai -= dt) <= 0) aquarios[i] = null; });
  for (const p of particulas) { p.v -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * u * dt; } particulas = particulas.filter(p => p.v > 0);

  // se só sobraram congeladas, a de cima se solta para a fase nunca travar
  const vis = bolhas.filter(naTela); if (vis.length && vis.every(b => b.trava)) { const o = vis.reduce((a, b) => b.y < a.y ? b : a); o.trava = 1; descongelar(o); }
  if (parado > (nivel === 1 ? 2.500 : 9) && !dica && !acabou) dica = acharDica();
  if (!acabou && guardados === total) { acabou = true; tocar('vitoria', { espera: .3 }); falar('you-did-it', { forca: 9, espera: .5 }); const f = nivel; guardar('peixes.fase', f + 1);
    setTimeout(() => acabou && aviso({ titulo: 'Muito bem!', estrelas: Math.max(1, 3 - ajudas), botoes: [{ icone: 'ir', texto: 'Próxima', acao: () => comecar(f + 1) }, { icone: 'denovo', texto: 'De novo', acao: () => comecar(f) }] }), 700); }
}

function aquario(x, y, a) {
  const r = rAq, sobe = a?.cheio ? (.55 - a.sai) / .55 : 0; atras(c, x, y, r, a?.cheio ? 1 : 0);
  if (a) for (let i = 0; i < a.chegou; i++) { c.globalAlpha = 1 - sobe * sobe; bicho(c, a.k, x + (a.tem === 1 ? 0 : i ? .38 : -.38) * r, y + (a.tem === 1 ? .08 : i ? .2 : -.04) * r + Math.sin(T * 3 + i) * r * .05 - sobe * sobe * r * 1.600, r * (a.tem === 1 ? 1.200 : 1), Math.sin(T * 2 + i) * .08, i === 1); c.globalAlpha = 1; }
  frente(c, x, y, r, a?.cheio ? 1 : 0);
}
function desenhar() {
  c.drawImage(fundo, 0, 0, W, H);
  // bolhas
  for (const b of bolhas) {
    const x = b.x + Math.sin(T * 40) * b.treme * 5 * u, y = b.y; if (y + b.r < yTanque - 60 * u) continue;
    bolha(c, x, y, b.r, b.trava ? '235,190,255' : undefined); if (b.trava) c.globalAlpha = .35;
    for (const p of b.peixes) { const m = dica && dica.b === b && dica.k === p.k ? 1.120 + Math.sin(T * 8) * .13 : 1; bicho(c, p.k, x + p.x, y + p.y + Math.sin(T * 2 + p.f) * u, 41 * u * esc * m, Math.sin(T * 1.500 + p.f) * .12, p.x > 4); }
    c.globalAlpha = 1;
    if (b.trava) { c.fillStyle = '#fff'; c.strokeStyle = '#6d32c4'; c.lineWidth = 6 * u; c.lineJoin = 'round'; c.font = `900 ${34 * u}px ui-rounded,system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(b.trava, x, y); c.fillText(b.trava, x, y); }
    brilho(c, x, y, b.r);
  }
  // prateleira com as vasilhas
  c.save(); c.beginPath(); c.rect(0, 0, W, yTanque - 6 * u); c.clip(); c.drawImage(fundo, 0, 0, W, H); c.restore();
  prateleira(c, X0, yAq + rAq * .86, L, rAq * .2);
  aquarios.forEach((a, i) => aquario(xAq(i), yAq, a));
  for (const v of voos) { const t = Math.max(0, v.t / .5), e = t * t * (3 - 2 * t), tx = xAq(v.alvo.aq), ty = yAq;
    bicho(c, v.k, v.x0 + (tx - v.x0) * e, v.y0 + (ty - v.y0) * e - Math.sin(e * 3.140) * 36 * u, (38 + Math.sin(e * 3.140) * 16) * u, Math.sin(T * 22) * .18, tx < v.x0); }
  for (const p of particulas) { c.globalAlpha = Math.min(1, p.v * 2); c.fillStyle = p.cor || '#e4f7ff'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } c.globalAlpha = 1;
  if (elogio) palavra(elogio);
  if (nivel === 1 && dica && bolhas.includes(dica.b) && !acabou) mao(dica);
}
const TINTAS = [['#ffffff', '#1f7fd6'], ['#b9ff6a', '#1b8a4a'], ['#ffe04a', '#d9541e'], ['#ff9ae6', '#8a2bc0'], ['#ffe04a', '#d9204f']];
function palavra(e) {
  const { t, n, combo, txt } = e, s = t < .18 ? t / .18 * 1.200 : t < .3 ? 1.200 - (t - .18) / .12 * .2 : 1, tam = Math.min((38 + n * 6) * u, L * 1.500 / (txt.length + 1)), [cor, borda] = TINTAS[n];
  c.save(); c.globalAlpha = Math.min(1, (1.300 - t) * 4); c.translate(W / 2, yTanque + (62 - t * 16) * u); c.rotate(Math.sin(T * 7) * .025 * (n + 1) - .04); c.scale(s, s); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = `900 ${tam}px ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",system-ui`; c.strokeStyle = '#fff'; c.lineWidth = tam * .34; c.strokeText(txt + '!', 0, 0); c.strokeStyle = borda; c.lineWidth = tam * .2; c.strokeText(txt + '!', 0, 0); c.fillStyle = cor; c.fillText(txt + '!', 0, 0);
  if (combo > 1) { c.font = `900 ${22 * u}px ui-rounded,system-ui`; c.strokeStyle = borda; c.lineWidth = 7 * u; c.strokeText('x' + combo, 0, tam * .9); c.fillStyle = '#fff'; c.fillText('x' + combo, 0, tam * .9); }
  c.restore();
}
function mao(d) {
  const p = d.b.peixes.find(p => p.k === d.k); if (!p) return; const x = d.b.x + p.x + 4 * u, y = d.b.y + p.y + (6 + Math.abs(Math.sin(T * 4)) * 12) * u;
  c.save(); c.translate(x, y); c.rotate(-.35); c.scale(u * 1.200, u * 1.200); c.fillStyle = '#fff'; c.strokeStyle = '#23314f'; c.lineWidth = 2.500; c.beginPath();
  c.roundRect(-5, 0, 10, 30, 5); c.roundRect(-9, 19, 28, 24, 9); c.stroke(); c.fill(); c.restore();
}

cv.addEventListener('pointerdown', e => encostar(e.clientX, e.clientY));
addEventListener('resize', medir);
let ant = 0;
function quadro(t) { const dt = Math.min(.04, (t - ant) / 1000 || .016); ant = t; if (!avisoAberto()) for (let s = dt; s > 0; s -= 1 / 60) passo(Math.min(s, 1 / 60)); desenhar(); requestAnimationFrame(quadro); }
comecar(); requestAnimationFrame(quadro);
// usado só para testar
window.jogo = { passo, desenhar, comecar, acharDica, encostar, estado: () => ({ nivel, bolhas, aquarios, guardados, total, acabou, voos, elogio, combo }) };
