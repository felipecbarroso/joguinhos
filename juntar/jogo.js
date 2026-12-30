import { barra, aviso, avisoAberto, tocar, elogiar, limparElogio, guardar, lembrar } from '../comum.js';
import { bichinho, campo, corDe, GRUPO, MUNDOS } from './bichos.js';
import { mundo, CABEM, CRESCE, raioDe, ALT, LINHA, novo, andar, encheu } from './fisica.js';

const cv = document.getElementById('c'), c = cv.getContext('2d');
let W, H, w, X, Y, yFila, yProx, fundo, T = 0, b, atual, prox, mx = .5, pronto, pontos, soltos, efeitos = [], festa = null, cresce = 0, zoom = null, fundoVelho = null, letreiro = null, serie = 0, ultimaJuncao = -9, dedo = false, salvar = 0;
let achados = lembrar('juntar.achou', 0) || Math.max(3, lembrar('juntar.achados', 1) + 2); // quantos bichinhos ela já descobriu (antes a fila começava na joaninha)
const lugar = () => mundo.base / GRUPO, ultimo = () => mundo.base + CABEM - 1, elenco = k => k - mundo.base;
const topbar = barra([{ icone: 'denovo', nome: 'Recomeçar', acao: () => { if (!avisoAberto()) aviso({ titulo: 'Começar de novo?', botoes: [{ icone: 'ir', texto: 'Continuar', acao() {} }, { icone: 'denovo', texto: 'Recomeçar', acao: comecar }] }); } }]);
const placar = document.getElementById('fase'), mostraPontos = () => { placar.textContent = pontos + (pontos === 1 ? ' ponto' : ' pontos'); };

const seguro = document.createElement('div'); seguro.style.cssText = 'position:fixed;visibility:hidden;height:env(safe-area-inset-bottom)'; document.body.append(seguro);
function medir() {
  const d = Math.min(devicePixelRatio || 1, 2.500); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  const topo = document.querySelector('.barra').getBoundingClientRect().bottom + 6, fim = H - Math.max(10, seguro.offsetHeight * .7), fila = Math.min(50, (W - 16) / 10 * 1.150), px = 36;
  w = Math.min(W - 24, (fim - topo - fila - px - 18) / ALT, 640); X = (W - w) / 2; const sobra = fim - topo - fila - px - 18 - w * ALT; yProx = topo + px / 2 + sobra * .25; Y = topo + px + sobra * .4; yFila = Y + w * ALT + 14 + fila / 2 + sobra * .2;
  pintaFundo(); fundoVelho = null;
}
function pintaFundo() { const d = cv.width / W; fundo = document.createElement('canvas'); fundo.width = cv.width; fundo.height = cv.height; const f = fundo.getContext('2d'); f.scale(d, d); campo(f, W, H, lugar() % MUNDOS.length); }
// caem os menores; conforme aparecem bichos maiores na caixa, os que caem crescem também
function sorteia() { const hi = Math.min(7, Math.max(3, Math.max(0, ...b.map(p => elenco(p.k))) - 1)), lo = Math.max(0, hi - 4); return mundo.base + lo + Math.floor(Math.random() * (hi - lo)); }
function comecar() { mundo.base = 0; b = []; soltos = 0; pontos = 0; atual = sorteia(); prox = sorteia(); pronto = 1; festa = zoom = letreiro = null; cresce = 0; serie = 0; ultimaJuncao = -9; limparElogio(); efeitos = []; pintaFundo(); mostraPontos(); grava(); }
function grava() { if (!zoom) guardar('juntar.sem_fim', { b: b.map(p => [p.k, +p.x.toFixed(4), +p.y.toFixed(4)]), base: mundo.base, atual, prox, pontos, soltos }); }
function abrir() {
  let g = lembrar('juntar.sem_fim', null);
  if (!g) { const v = lembrar('juntar.jogo', null); if (v?.b?.length) g = { ...v, base: 0, b: v.b.map(([k, x, y]) => [k + 2, x, y]), atual: v.atual + 2, prox: v.prox + 2 }; } // partida guardada da versão antiga
  if (!g?.b?.length) return comecar();
  mundo.base = g.base; ({ atual, prox, pontos, soltos } = g); b = g.b.map(([k, x, y]) => Object.assign(novo(k, x, y), { r: raioDe(k) })); pronto = 1; pintaFundo(); mostraPontos();
  if (b.some(p => p.k >= ultimo())) cresce = 1;
}
const limita = x => Math.min(1 - raioDe(atual), Math.max(raioDe(atual), x));
function soltar() {
  if (pronto < 1 || cresce || zoom || avisoAberto()) return; const p = novo(atual, limita(mx), .06); p.r = raioDe(atual); b.push(p); soltos++; atual = prox; prox = sorteia(); pronto = 0; tocar('soltar');
}
function juntou(j) {
  const k = j.k, e = Math.max(0, elenco(k)); pontos += (k + 1) * (k + 2) / 2; mostraPontos(); tocar('estouro', { vol: .8 }); tocar('marimba', { n: e, espera: .03 }); tocar('marimba', { n: e + 2, vol: .6, espera: .11 });
  for (let i = 0; i < 10 + e * 2; i++) { const a = Math.random() * 6.283, v = (.25 + Math.random() * .5) * (1 + e * .1); efeitos.push({ x: j.x, y: j.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .6, cor: [corDe(k), '#fff', '#ffe04a'][i % 3], r: .008 + Math.random() * .012 }); }
  const fim = k >= ultimo() && !cresce;
  if (k + 1 > achados || fim) { achados = Math.max(achados, k + 1); guardar('juntar.achou', achados); festa = { k, t: 0 }; tocar(fim ? 'vitoria' : 'subiu', { espera: .25 }); }
  // elogio só em cadeia de 5 ou mais junções, ou ao nascer o maior antes do último
  serie = T - ultimaJuncao < 1.300 ? serie + 1 : 1; ultimaJuncao = T;
  if (!festa && !fim && (serie >= 5 || e >= CABEM - 2)) elogiar(Math.min(4, Math.max(serie - 3, e - 7)), { vezes: serie, y: py(LINHA) + 26 });
  if (fim) cresce = 1.600; // deixa ela ver o bichinho grande e então a área aumenta
}
// A área aumenta: a câmera se afasta, todos encolhem juntos e chega uma coleção nova
function aumentar() {
  fundoVelho = fundo; zoom = { t: 0, l: b.map(p => ({ p, x: p.x, y: p.y, r: p.r })) }; mundo.base += GRUPO; pintaFundo(); tocar('magia'); tocar('vento', { vol: .6 });
}
function passoZoom(dt) {
  zoom.t += dt; const t = Math.min(1, zoom.t / 1.700), e = t * t * (3 - 2 * t), s = zoom.s = Math.pow(CRESCE, -GRUPO * e); zoom.e = e;
  for (const q of zoom.l) { const { p } = q; p.x = p.px = .5 + (q.x - .5) * s; p.y = p.py = ALT - (ALT - q.y) * s; p.r = q.r * s; }
  if (t < 1) return;
  zoom = fundoVelho = null; letreiro = { txt: MUNDOS[lugar() % MUNDOS.length], t: 0 };
  // quem ficou pequeno demais para a coleção nova vira estrelinhas e pontos
  for (const p of b) if (p.k < mundo.base) { pontos += p.k + 1; for (let i = 0; i < 5; i++) { const a = i * 1.257; efeitos.push({ x: p.x, y: p.y, vx: Math.cos(a) * .3, vy: Math.sin(a) * .3 - .4, t: .8, cor: i % 2 ? '#fff' : '#ffe04a', r: .009 }); } }
  b = b.filter(p => p.k >= mundo.base); for (const p of b) { p.fora = 0; p.idade = 0; }
  atual = sorteia(); prox = sorteia(); pronto = 0; mostraPontos(); tocar('subiu'); grava();
}
function abrirEspaco() {
  let some = b.filter(p => elenco(p.k) <= 2); if (some.length < 3) some = [...b].sort((p, q) => p.k - q.k).slice(0, 3);
  for (const p of some) for (let i = 0; i < 7; i++) { const a = i * .9; efeitos.push({ x: p.x, y: p.y, vx: Math.cos(a) * .4, vy: Math.sin(a) * .4, t: .6, cor: i % 2 ? '#fff' : corDe(p.k), r: .014 }); }
  b = b.filter(p => !some.includes(p)); for (const p of b) { p.fora = 0; p.idade = 0; } tocar('subiu'); grava();
}
function passo(dt) {
  T += dt; if (letreiro && (letreiro.t += dt) > 2.600) letreiro = null;
  if (zoom) passoZoom(dt); else { pronto = Math.min(1, pronto + dt / .5); for (const j of andar(b, dt)) juntou(j); if (cresce && (cresce -= dt) <= 0) { cresce = 0; aumentar(); } }
  for (const e of efeitos) { e.t -= dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += .8 * dt; } efeitos = efeitos.filter(e => e.t > 0);
  if (festa && (festa.t += dt) > 1.700) festa = null; if ((salvar += dt) > 2) { salvar = 0; grava(); }
  if (!cresce && !zoom && encheu(b) && !avisoAberto()) { tocar('cheio'); aviso({ titulo: 'Encheu a caixa!', botoes: [{ icone: 'mais', texto: 'Abrir espaço', acao: abrirEspaco }, { icone: 'denovo', texto: 'Recomeçar', acao: comecar }] }); }
}
const px = x => X + x * w, py = y => Y + y * w;
function desenhar() {
  c.drawImage(fundoVelho || fundo, 0, 0, W, H); if (fundoVelho && zoom) { c.globalAlpha = zoom.e || 0; c.drawImage(fundo, 0, 0, W, H); c.globalAlpha = 1; }
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(X + w / 2 - 62, yProx - 17, 124, 34, 17); c.fill(); c.fillStyle = '#6a45b8'; c.font = '800 16px ui-rounded,system-ui'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('Próximo', X + w / 2 + 16, yProx + 1); bichinho(c, prox, X + w / 2 + 38, yProx + 1, 11);
  // caixa
  const m = 9; c.fillStyle = '#fffaf0d9'; c.beginPath(); c.roundRect(X - 2, py(LINHA) - 6, w + 4, w * (ALT - LINHA) + 8, [0, 0, 16, 16]); c.fill();
  const perigo = b.some(p => p.fora > .4); c.strokeStyle = perigo ? '#e8384f' : '#c98a5588'; c.lineWidth = perigo ? 5 : 3; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(X, py(LINHA)); c.lineTo(X + w, py(LINHA)); c.stroke(); c.setLineDash([]);
  if (!avisoAberto() && !zoom && !cresce) { const x = px(limita(mx)); if (pronto >= 1) { c.strokeStyle = '#6a45b855'; c.lineWidth = 3; c.setLineDash([3, 10]); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, py(.06) + raioDe(atual) * w); c.lineTo(x, py(ALT) - 4); c.stroke(); c.setLineDash([]); }
    bichinho(c, atual, x, py(.06) + Math.sin(T * 3) * 2, raioDe(atual) * w * (.3 + .7 * pronto)); }
  for (const p of b) bichinho(c, p.k, px(p.x), py(p.y), p.r * w, p.ang);
  if (zoom?.s) { const s = zoom.s, g = w * s; c.globalAlpha = 1 - zoom.e; c.strokeStyle = '#a8622c'; c.lineWidth = m * Math.max(.4, s); c.beginPath(); c.moveTo(X + (w - g) / 2, py(ALT) - (ALT - LINHA) * g); c.lineTo(X + (w - g) / 2, py(ALT)); c.lineTo(X + (w + g) / 2, py(ALT)); c.lineTo(X + (w + g) / 2, py(ALT) - (ALT - LINHA) * g); c.stroke(); c.globalAlpha = 1; } // a caixa antiga vai ficando pequena
  c.strokeStyle = '#a8622c'; c.lineWidth = m; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X - m / 2, py(LINHA) - 8); c.lineTo(X - m / 2, py(ALT) - 10); c.quadraticCurveTo(X - m / 2, py(ALT) + m / 2, X + 12, py(ALT) + m / 2); c.lineTo(X + w - 12, py(ALT) + m / 2); c.quadraticCurveTo(X + w + m / 2, py(ALT) + m / 2, X + w + m / 2, py(ALT) - 10); c.lineTo(X + w + m / 2, py(LINHA) - 8); c.stroke(); c.strokeStyle = '#d99455'; c.lineWidth = 3; c.stroke();
  // coleção: os já descobertos aparecem coloridos
  const L = Math.min(W - 16, 520), q = L / CABEM; c.fillStyle = '#ffffffd9'; c.beginPath(); c.roundRect(W / 2 - L / 2, yFila - q * .56, L, q * 1.120, q * .5); c.fill(); for (let i = 0; i < CABEM; i++) { const k = mundo.base + i; bichinho(c, k, W / 2 - L / 2 + q * (i + .5), yFila + q * .05, q * (.29 + i * .008), 0, k >= achados); }
  for (const e of efeitos) { c.globalAlpha = Math.min(1, e.t * 3); c.fillStyle = e.cor; c.beginPath(); c.arc(px(e.x), py(e.y), e.r * w, 0, 7); c.fill(); } c.globalAlpha = 1;
  if (festa) { const t = festa.t, s = t < .3 ? t / .3 * 1.100 : t > 1.400 ? Math.max(0, (1.700 - t) / .3) : 1 + Math.sin(t * 9) * .03, x = W / 2, y = py(.62), r = w * .2 * s; c.save(); c.translate(x, y); c.rotate(T * .5); c.fillStyle = '#ffe04acc'; for (let i = 0; i < 12; i++) { c.rotate(.5236); c.beginPath(); c.moveTo(-r * .16, 0); c.lineTo(-r * .34, -r * 1.900); c.lineTo(r * .34, -r * 1.900); c.lineTo(r * .16, 0); c.fill(); } c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 1.350, 0, 7); c.fill(); bichinho(c, festa.k, x, y + r * .08, r * .88, Math.sin(t * 8) * .1); }
  if (letreiro) { const t = letreiro.t, s = t < .3 ? t / .3 * 1.080 : 1; c.save(); c.globalAlpha = Math.min(1, (2.600 - t) * 3); c.translate(W / 2, py(.5)); c.scale(s, s); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const tam = Math.min(40, W * 1.500 / letreiro.txt.length); c.font = `900 ${tam}px ui-rounded,system-ui`; c.strokeStyle = '#6a45b8'; c.lineWidth = 10; c.strokeText(letreiro.txt, 0, 0); c.fillStyle = '#fff'; c.fillText(letreiro.txt, 0, 0); c.font = '800 19px ui-rounded,system-ui'; c.lineWidth = 7; c.strokeText('Bichinhos novos!', 0, tam * .5 + 20); c.fillStyle = '#ffe04a'; c.fillText('Bichinhos novos!', 0, tam * .5 + 20); c.restore(); }
}
const aponta = e => { mx = (e.clientX - X) / w; };
cv.addEventListener('pointerdown', e => { if (!e.isPrimary || avisoAberto()) return; dedo = true; aponta(e); });
cv.addEventListener('pointermove', e => { if (e.isPrimary && (dedo || e.pointerType === 'mouse')) aponta(e); });
cv.addEventListener('pointerup', e => { if (!e.isPrimary || !dedo) return; dedo = false; aponta(e); soltar(); });
cv.addEventListener('pointercancel', () => { dedo = false; });
addEventListener('resize', medir); addEventListener('pagehide', () => grava());
let ant = 0, sobra = 0;
function quadro(t) { sobra += Math.min(.05, (t - ant) / 1000 || 0); ant = t; while (sobra >= 1 / 60) { sobra -= 1 / 60; if (!avisoAberto()) passo(1 / 60); } desenhar(); requestAnimationFrame(quadro); }
medir(); abrir(); requestAnimationFrame(quadro);
// usado só para testar
window.jogo = { passo, desenhar, comecar, soltar, grava, mira(x) { mx = x; }, aumentar, por(l) { b = l.map(([k, x, y]) => novo(k, x, y)); }, estado: () => ({ b, pontos, atual, prox, pronto, achados, serie, X, Y, w, base: mundo.base, zoom, cresce }) };
