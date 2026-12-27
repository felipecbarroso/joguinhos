import { barra, aviso, avisoAberto, tom, ruido, vitoria, guardar, lembrar, sorteio } from '../comum.js';
import { bicho, sombra, atras, frente, prateleira, mar, CORES } from '../peixes/desenho.js';
import { criar, copia, vazio, temVaga, restam, mover, resolver } from './regras.js';

const cv = document.getElementById('c'), c = cv.getContext('2d');
let COL = 3, W, H, L, X0, r, altura, y0, fundo;
let nivel = lembrar('aquarios.fase', 1), T = 0, e, peixes, saindo, pontos, historia, sel, arrasto, dica, parado, ajudas, acabou, vez = 0;
const topbar = barra([{ icone: 'dica', nome: 'Dica', acao: () => pedirDica() }, { icone: 'voltar', nome: 'Desfazer', acao: () => desfazer() }]);

function medir() {
  const d = Math.min(devicePixelRatio || 1, 2.500); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  COL = W > H ? 5 : 3; // deitado cabem mais por prateleira
  const topo = document.querySelector('.barra').getBoundingClientRect().bottom + 12, fim = H - 26, linhas = Math.ceil(e.length / COL);
  L = Math.min(W - 12, (fim - topo) / linhas * 1.200 * COL, 253 * COL); X0 = (W - L) / 2; altura = Math.min((fim - topo) / linhas, L / COL * 1.300);
  r = Math.min(L / COL * .435, altura * .45); y0 = topo + Math.max(0, (fim - topo - altura * linhas) * .45);
  fundo = document.createElement('canvas'); fundo.width = W; fundo.height = H; mar(fundo.getContext('2d'), W, H);
  if (peixes) for (const p of peixes) { const q = casa(p.i, p.v); p.x = q.x; p.y = q.y; }
}
const centro = i => ({ x: X0 + L * (i % COL + .5) / COL, y: y0 + altura * Math.floor(i / COL) + altura - r * 1.120 });
const casa = (i, v) => { const q = centro(i); return { x: q.x + (v ? .42 : -.42) * r, y: q.y + (v ? .24 : -.06) * r }; };
const novo = (k, i, v, s = 1) => { const q = casa(i, v); return { k, i, v, s, x: q.x, y: q.y, f: Math.random() * 6 }; };
function refazer() { peixes = []; e.forEach((q, i) => q.f.forEach((k, v) => { if (k !== null) peixes.push(novo(k, i, v)); })); sel = arrasto = dica = null; }

function comecar(n = nivel) {
  nivel = n; guardar('aquarios.fase', n); topbar.fase(n); e = criar(n, sorteio(n * 5167));
  saindo = []; pontos = []; historia = []; ajudas = 0; acabou = false; parado = 0; vez++; peixes = null; medir(); refazer();
}
function desfazer() { if (!historia.length || acabou || avisoAberto()) return; e = historia.pop(); saindo = []; medir(); refazer(); parado = 0; tom(500, .15, { ate: 330 }); }

function levar(p, para) {
  const antes = copia(e), m = mover(e, p.i, p.v, para); sel = null; dica = null; parado = 0;
  if (!m) { tom(220, .12, { tipo: 'triangle' }); return false; }
  historia.push(antes); p.i = para; p.v = m.v; tom(480, .16, { ate: 760 });
  let espera = 0;
  for (const a of m.ev) {
    if (a.par !== undefined) { const dois = peixes.filter(q => q.i === a.i && !q.novo); peixes = peixes.filter(q => !dois.includes(q)); saindo.push({ dois, i: a.i, t: -espera }); espera += .5; }
    else { const q = e[a.veio]; const chega = a.veio === para ? .55 : .1; [0, 1].forEach(v => { const k = q.f[v]; if (k !== null) { const x = novo(k, a.veio, v, 0); x.espera = chega; peixes.push(x); } }); }
  }
  if (!restam(e)) vencer(); else conferir();
  return true;
}
function precisaDeEspaco() {
  aviso({ titulo: 'Quer mais um aquário?', botoes: [{ icone: 'mais', texto: 'Quero!', acao: () => { ajudas++; e.push(vazio()); historia = []; medir(); refazer(); tom(600, .3, { ate: 1100, tipo: 'triangle' }); } },
    { icone: 'voltar', texto: 'Desfazer', acao: desfazer }, { icone: 'denovo', texto: 'Recomeçar', acao: () => comecar() }] });
}
function conferir() { const v = vez, n = historia.length; if (!e.some(temVaga) || resolver(e, 1200) === null) setTimeout(() => { if (v === vez && n === historia.length && !acabou) precisaDeEspaco(); }, 900); }
function vencer() {
  acabou = true; const n = nivel, v = vez; guardar('aquarios.fase', n + 1);
  setTimeout(() => { if (v !== vez) return; vitoria(); aviso({ titulo: 'Muito bem!', estrelas: Math.max(1, 3 - ajudas), botoes: [{ icone: 'ir', texto: 'Próxima', acao: () => comecar(n + 1) }, { icone: 'denovo', texto: 'De novo', acao: () => comecar(n) }] }); }, 1500);
}
function pedirDica() {
  if (acabou || avisoAberto()) return; const j = resolver(e); parado = 0;
  if (j?.length) dica = { p: peixes.find(p => p.i === j[0].de && p.v === j[0].lugar), para: j[0].para }; else precisaDeEspaco();
}

// ---------- toque: arrasta o peixe, ou toca nele e depois no aquário ----------
const qual = (x, y) => { for (let i = 0; i < e.length; i++) { const q = centro(i); if (Math.abs(x - q.x) < L / COL / 2 && Math.abs(y - q.y) < altura / 2) return i; } return -1; };
const peixeEm = (i, x, y) => peixes.filter(p => p.i === i).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
function desce(x, y) {
  if (acabou || avisoAberto()) return; const i = qual(x, y); if (i < 0) { sel = null; return; }
  if (sel && sel.i !== i && temVaga(e[i])) { levar(sel, i); return; }
  const p = peixeEm(i, x, y); if (!p) { sel = null; return; }
  arrasto = { p, x, y, x0: x, y0: y, andou: false, era: sel === p }; sel = p; parado = 0; tom(620, .07, { vol: .12 });
}
function anda(x, y) { if (!arrasto) return; arrasto.x = x; arrasto.y = y; if (Math.hypot(x - arrasto.x0, y - arrasto.y0) > 10) arrasto.andou = true; }
function sobe() {
  const a = arrasto; arrasto = null; if (!a) return; if (!a.andou) { if (a.era) sel = null; return; }
  a.p.x = a.x; a.p.y = a.y; const i = qual(a.x, a.y); if (i >= 0 && i !== a.p.i) levar(a.p, i); else sel = null;
}
cv.addEventListener('pointerdown', v => { if (v.isPrimary) desce(v.clientX, v.clientY); });
cv.addEventListener('pointermove', v => { if (v.isPrimary) anda(v.clientX, v.clientY); });
cv.addEventListener('pointerup', v => { if (v.isPrimary) sobe(); });
cv.addEventListener('pointercancel', () => { arrasto = null; sel = null; });

function passo(dt) {
  T += dt; parado += dt; const k = 1 - Math.exp(-dt * 11);
  for (const p of peixes) {
    if (p.espera > 0) { p.espera -= dt; continue; } p.s += (1 - p.s) * k;
    if (arrasto?.andou && arrasto.p === p) { p.x = arrasto.x; p.y = arrasto.y - r * .35; continue; }
    const q = casa(p.i, p.v); p.x += (q.x - p.x) * k; p.y += (q.y - p.y) * k;
  }
  for (const s of saindo) {
    const era = s.t; s.t += dt; const q = centro(s.i); if (s.t < 0) continue;
    if (s.t < .4) s.dois.forEach((p, j) => { p.x += (q.x + (j ? .36 : -.36) * r - p.x) * k * 1.300; p.y += (q.y - p.y) * k * 1.300; });
    if (era < .4 && s.t >= .4) { [660, 880, 1175].forEach((f, i) => tom(f, .22, { tipo: 'triangle', espera: i * .07 })); ruido(.1, { freq: 1500, vol: .1 });
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; pontos.push({ x: q.x, y: q.y, vx: Math.cos(a) * r * 3, vy: Math.sin(a) * r * 3, v: .8, cor: [CORES[s.dois[0].k], '#fff', '#ffe04a'][i % 3], r: r * (.05 + Math.random() * .06) }); } }
    if (s.t >= .4) s.dois.forEach((p, j) => { const u = s.t - .4; p.y -= (r * 2 + u * r * 14) * dt; p.x += Math.sin(u * 11 + j * 3.140) * r * 1.600 * dt; });
  }
  saindo = saindo.filter(s => s.t < 1.500);
  for (const p of pontos) { p.v -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96; } pontos = pontos.filter(p => p.v > 0);
  if (!dica && !acabou && !sel && parado > (nivel === 1 ? 2 : 14)) { const j = resolver(e, 800); parado = 0; if (j?.length) dica = { p: peixes.find(p => p.i === j[0].de && p.v === j[0].lugar), para: j[0].para }; }
}

function desenhar() {
  c.drawImage(fundo, 0, 0, W, H); const linhas = Math.ceil(e.length / COL), pulso = .5 + .5 * Math.sin(T * 7);
  for (let l = 0; l < linhas; l++) prateleira(c, X0, centro(l * COL).y + r * .86, L, r * .2);
  const alvo = arrasto?.andou ? qual(arrasto.x, arrasto.y) : -1;
  e.forEach((q, i) => {
    const { x, y } = centro(i), pode = sel && sel.i !== i && temVaga(q), bom = pode && q.f.includes(sel.k), luz = bom || (dica && dica.para === i) ? pulso : pode && alvo === i ? 1 : 0;
    atras(c, x, y, r, luz);
    if (q.tras.length) { const t = q.tras[0]; sombra(c, t[0], x - r * .34, y - r * .3, r * .66); sombra(c, t[1], x + r * .4, y - r * .26, r * .66, true); }
    for (const p of peixes) if (p.i === i && !(p === sel && arrasto?.andou)) nada(p, pulso);
    frente(c, x, y, r, luz || (pode ? .4 : 0));
    if (q.tras.length > 1) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + r * .74, y + r * .74, r * .23, 0, 7); c.fill(); c.fillStyle = '#0c62b4'; c.font = `900 ${r * .3}px ui-rounded,system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+' + q.tras.length, x + r * .73, y + r * .76); }
  });
  for (const s of saindo) { c.globalAlpha = Math.max(0, Math.min(1, (1.500 - s.t) * 2.500)); s.dois.forEach((p, j) => bicho(c, p.k, p.x, p.y, r * 1.080, Math.sin(T * 14) * .1, j === 1)); c.globalAlpha = 1; }
  for (const p of pontos) { c.globalAlpha = Math.min(1, p.v * 2); c.fillStyle = p.cor; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } c.globalAlpha = 1;
  if (arrasto?.andou) nada(arrasto.p, pulso);
  if (dica?.p && !sel) { const f = T * .7 % 1, u = Math.min(1, Math.max(0, f * 1.700 - .3)), z = u * u * (3 - 2 * u), q = centro(dica.para); mao(dica.p.x + (q.x - dica.p.x) * z, dica.p.y + (q.y - dica.p.y) * z); }
}
function nada(p, pulso) {
  const sl = p === sel, dc = dica?.p === p, t = r * 1.040 * p.s * (sl ? 1.180 + pulso * .06 : dc ? 1.050 + pulso * .1 : 1); if (t < 2) return;
  if (sl) { c.fillStyle = '#fff9'; c.beginPath(); c.arc(p.x, p.y, t * .56, 0, 7); c.fill(); }
  bicho(c, p.k, p.x, p.y + Math.sin(T * 2 + p.f) * r * .04, t, Math.sin(T * 1.600 + p.f) * .08, p.v === 1);
}
function mao(x, y) { c.save(); c.translate(x + 3, y + 8); c.rotate(-.35); const s = r / 44; c.scale(s, s); c.fillStyle = '#fff'; c.strokeStyle = '#23314f'; c.lineWidth = 3; c.beginPath(); c.roundRect(-5, 0, 10, 30, 5); c.roundRect(-9, 19, 28, 24, 9); c.stroke(); c.fill(); c.restore(); }

addEventListener('resize', medir); let ant = 0;
function quadro(t) { const dt = Math.min(.05, (t - ant) / 1000 || .016); ant = t; if (!avisoAberto()) passo(dt); desenhar(); requestAnimationFrame(quadro); }
comecar(); requestAnimationFrame(quadro);
// usado só para testar
window.jogo = { passo, desenhar, comecar, pedirDica, desfazer, desce, anda, sobe, centro, casa, estado: () => ({ nivel, e, peixes, saindo, acabou, dica, sel, historia }) };
