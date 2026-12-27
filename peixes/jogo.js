import { barra, aviso, avisoAberto, tom, ruido, vitoria, guardar, lembrar, sorteio } from '../comum.js';
import { bicho, bolha, brilho, mar, CORES } from './desenho.js';

const cv = document.getElementById('c'), c = cv.getContext('2d');
const VAGAS = 7, AQUARIOS = 4, PEDE = 3;
let W, H, X0, L, u, topo, yAq, yBan, yTanque, chao, fundo;
let nivel = lembrar('peixes.fase', 1), T = 0;
let bolhas, fila, aquarios, bandeja, voos, particulas, total, guardados, ajudas, acabou, parado, dica;

const topbar = barra([{ icone: 'dica', nome: 'Dica', acao: () => { dica = acharDica(); parado = 0; } }, { icone: 'denovo', nome: 'Recomeçar', acao: () => comecar() }]);

function medir() {
  const d = Math.min(devicePixelRatio || 1, 2.500), antes = u, x0 = X0, chaoA = chao;
  W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  L = Math.min(W, H * .62, 700); X0 = (W - L) / 2; u = L / 375;
  topo = document.querySelector('.barra').getBoundingClientRect().bottom + 8;
  yAq = topo + 40 * u; yBan = topo + 118 * u; yTanque = topo + 146 * u; chao = H - 14 * u;
  const f = document.createElement('canvas'); f.width = W; f.height = H; mar(f.getContext('2d'), W, H); fundo = f;
  if (bolhas && antes) for (const b of bolhas) { b.x = b.px = X0 + (b.x - x0) * u / antes; b.y = b.py = chao - (chaoA - b.y) * u / antes; b.r *= u / antes; }
}
const RAIO = [0, 27, 35, 41, 46, 51, 55];
let esc = 1; // fases com poucos peixes ficam com bolhas maiores
const raioDe = n => RAIO[Math.min(6, Math.max(1, n))] * u * esc, raio = b => raioDe(b.peixes.length);
const xAq = i => X0 + L * (i + .5) / AQUARIOS;
const xVaga = i => X0 + L / 2 + (i - (VAGAS - 1) / 2) * 47 * u;

function comecar(n = nivel) {
  nivel = n; guardar('peixes.fase', n); topbar.fase(n);
  const R = sorteio(n * 7919), tipos = Math.min(4 + Math.floor((n - 1) / 2), 8), trios = Math.min(10 + n * 2, 42);
  const conta = Array.from({ length: tipos }, () => 0);
  for (let i = 0; i < trios; i++) conta[i % tipos] += 3;
  // separa os peixes em grupinhos e junta grupinhos em bolhas
  let grupos = [];
  conta.forEach((q, k) => { while (q > 0) { const g = Math.min(q, 1 + Math.floor(R() * 3)); grupos.push([k, g]); q -= g; } });
  for (let i = grupos.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [grupos[i], grupos[j]] = [grupos[j], grupos[i]]; }
  fila = [];
  while (grupos.length) {
    const max = n === 1 ? 3 : 2 + Math.floor(R() * 5), p = [];
    for (let i = 0; i < grupos.length && p.length < max;) { const [k, g] = grupos[i]; if (p.length + g <= Math.max(max, 3) && !p.includes(k)) { for (let j = 0; j < g; j++) p.push(k); grupos.splice(i, 1); } else if (i > 6) break; else i++; }
    fila.push({ peixes: p, trava: 0 });
  }
  if (n >= 4) for (let i = 3; i < fila.length; i += Math.max(5, 11 - Math.floor(n / 3))) fila[i].trava = 2 + Math.floor(R() * 2);
  bolhas = []; bandeja = Array(VAGAS).fill(null); voos = []; particulas = []; total = trios * 3; guardados = 0; ajudas = 0; acabou = false; parado = 0; dica = null;
  esc = 1; const cabe = L * (chao - yTanque) * .72, soma = fila.reduce((s, d) => s + Math.PI * raioDe(d.peixes.length) ** 2, 0); esc = Math.min(1.4, Math.max(1, Math.sqrt(cabe / soma)));
  encher(true);
  aquarios = Array.from({ length: AQUARIOS }, () => null);
  for (let i = 0; i < AQUARIOS; i++) aquarios[i] = novoAquario();
}

function nova(d, y) {
  const b = { ...d, peixes: d.peixes.map(k => ({ k, x: 0, y: 0, f: Math.random() * 6 })), fase: Math.random() * 6, treme: 0 };
  b.r = raio(b); b.x = b.px = X0 + b.r + Math.random() * (L - 2 * b.r); b.y = b.py = y; arrumar(b, 1); bolhas.push(b);
}
function encher(inicio) {
  const area = L * (chao - yTanque) * (.74);
  let usada = bolhas.reduce((s, b) => s + Math.PI * b.r * b.r, 0), i = 0;
  while (fila.length && usada < area) {
    const d = fila.shift(), r = raioDe(d.peixes.length);
    usada += Math.PI * r * r; nova(d, inicio ? chao - r - i * 26 * u : yTanque - r - 20 - i * 60 * u); i++;
    if (!inicio && i > 2) break;
  }
  if (inicio) for (let k = 0; k < 240; k++) fisica(1 / 60);
}
// peixes da mesma cor ficam lado a lado dentro da bolha
function arrumar(b, passo) {
  const n = b.peixes.length, d = n < 2 ? 0 : (raio(b) - 20 * u * esc);
  b.peixes.forEach((p, i) => { const a = i / n * 6.283 + b.fase, tx = Math.cos(a) * d, ty = Math.sin(a) * d * .95; p.x += (tx - p.x) * passo; p.y += (ty - p.y) * passo; });
}
function fisica(dt) {
  for (const b of bolhas) {
    const vx = (b.x - b.px) * .96, vy = (b.y - b.py) * .985; b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + 1100 * u * dt * dt;
    b.r += (raio(b) - b.r) * .12;
  }
  for (let it = 0; it < 7; it++) {
    for (let i = 0; i < bolhas.length; i++) for (let j = i + 1; j < bolhas.length; j++) {
      const a = bolhas[i], b = bolhas[j]; let dx = b.x - a.x, dy = b.y - a.y; const m = a.r + b.r, q = dx * dx + dy * dy;
      if (q >= m * m) continue; const d = Math.sqrt(q) || .01, s = (m - d) / d * .5, wa = b.r * b.r / (a.r * a.r + b.r * b.r) * 2; dx *= s; dy *= s;
      a.x -= dx * wa; a.y -= dy * wa; b.x += dx * (2 - wa); b.y += dy * (2 - wa);
    }
    for (const b of bolhas) { b.x = Math.min(X0 + L - b.r, Math.max(X0 + b.r, b.x)); if (b.y > chao - b.r) b.y = chao - b.r; }
  }
}

const falta = a => a && !a.cheio ? PEDE - a.tem : 0;
const naBandeja = k => bandeja.filter(v => v === k).length;
function novoAquario() {
  const vis = Array(8).fill(0), tot = Array(8).fill(0);
  for (const b of bolhas) for (const p of b.peixes) { tot[p.k]++; if (!b.trava) vis[p.k]++; }
  for (const d of fila) for (const k of d.peixes) tot[k]++;
  bandeja.forEach(k => { if (k !== null) tot[k]++; });
  const ativo = Array(8).fill(0); for (const a of aquarios) if (a) { tot[a.k] -= falta(a); if (!a.cheio) ativo[a.k]++; }
  const ocupada = bandeja.filter(v => v !== null).length;
  let melhor = null, nota = -1e9;
  for (let k = 0; k < 8; k++) if (tot[k] >= PEDE) {
    const s = Math.min(3, vis[k] + naBandeja(k)) * 3 + naBandeja(k) * (ocupada >= 3 ? 4 : 1) - ativo[k] * 14 + Math.random() * 3;
    if (s > nota) { nota = s; melhor = k; }
  }
  return melhor === null ? null : { k: melhor, tem: 0, chegou: 0, cheio: false, s: 0 };
}
function puxarBandeja() {
  aquarios.forEach((a, i) => { if (a) bandeja.forEach((k, v) => { if (k === a.k && falta(a) > 0) { bandeja[v] = null; voar(k, xVaga(v), yBan, { aq: i, a }, 0); a.tem++; } }); });
}
function voar(k, x, y, alvo, espera) { voos.push({ k, x0: x, y0: y, alvo, t: -espera, x, y }); }

function tocar(x, y) {
  if (acabou || avisoAberto() || y < yBan + 25 * u) return;
  let alvo = null, dist = 1e9;
  for (const b of bolhas) { const d = Math.hypot(b.x - x, b.y - y); if (d < b.r + 5 * u && d - b.r < dist) { dist = d - b.r; alvo = b; } }
  if (!alvo) return;
  parado = 0; dica = null;
  if (alvo.trava) { alvo.treme = 1; tom(180, .12, { tipo: 'triangle' }); return; }
  let perto = null, dp = 1e9; for (const p of alvo.peixes) { const d = Math.hypot(alvo.x + p.x - x, alvo.y + p.y - y); if (d < dp) { dp = d; perto = p; } }
  const k = perto.k; let i = 0, semVaga = false;
  for (const p of alvo.peixes.filter(p => p.k === k)) {
    const qa = aquarios.findIndex(a => a && a.k === k && falta(a) > 0); let onde;
    if (qa >= 0) { aquarios[qa].tem++; onde = { aq: qa, a: aquarios[qa] }; }
    else { const v = bandeja.indexOf(null); if (v < 0) { semVaga = true; break; } bandeja[v] = k; onde = { vaga: v }; }
    alvo.peixes.splice(alvo.peixes.indexOf(p), 1); voar(k, alvo.x + p.x, alvo.y + p.y, onde, i * .07); tom(420 + i * 90, .14, { ate: 760 + i * 90 }); i++;
  }
  if (!alvo.peixes.length) estourar(alvo);
  if (semVaga) { alvo.treme = 1; tom(260, .35, { tipo: 'triangle', ate: 130 });
    aviso({ titulo: 'A bandeja encheu!', botoes: [{ icone: 'mais', texto: 'Esvaziar', acao: esvaziar }, { icone: 'denovo', texto: 'Recomeçar', acao: () => comecar() }] }); }
}
function estourar(b) {
  bolhas.splice(bolhas.indexOf(b), 1); ruido(.09, { freq: 2400, vol: .25, tipo: 'bandpass' }); tom(700, .09, { ate: 1300, vol: .15 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; particulas.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 110 * u, vy: Math.sin(a) * 110 * u, r: (2 + Math.random() * 4) * u, v: .5, cor: null }); }
  for (const o of bolhas) if (o.trava && --o.trava === 0) tom(900, .25, { ate: 1500, vol: .15 });
}
function esvaziar() {
  ajudas++; const p = bandeja.filter(v => v !== null).sort(); bandeja.fill(null); voos = voos.filter(v => v.alvo.a);
  while (p.length) nova({ peixes: p.splice(0, 4), trava: 0 }, yTanque - 50 * u);
}
function acharDica() {
  let m = null, s = 0;
  for (const b of bolhas) if (!b.trava && b.y > yTanque) for (const p of b.peixes) { const n = b.peixes.filter(q => q.k === p.k).length; const f = aquarios.reduce((z, a) => z + (a && a.k === p.k ? falta(a) : 0), 0); const v = f ? 10 + Math.min(n, f) * 2 - Math.max(0, n - f) * 3 : 0; if (v > s) { s = v; m = { b, k: p.k }; } }
  return m;
}

function passo(dt) {
  T += dt; parado += dt; fisica(dt);
  for (const b of bolhas) { arrumar(b, .14); b.treme = Math.max(0, b.treme - dt * 2.500); }
  for (const v of voos) { v.t += dt; if (v.t >= .5 && !v.fim) { v.fim = true;
    if (v.alvo.a) { const a = v.alvo.a; a.chegou++; guardados++; tom(520 + a.chegou * 130, .18, { tipo: 'triangle' }); ruido(.08, { freq: 900, vol: .12 });
      if (a.chegou === PEDE) { a.cheio = true; a.sai = .65; tom(1050, .3, { tipo: 'triangle', espera: .08 }); for (let i = 0; i < 14; i++) particulas.push({ x: xAq(v.alvo.aq), y: yAq, vx: (Math.random() - .5) * 260 * u, vy: -Math.random() * 230 * u, r: 4 * u, v: .8, g: 500, cor: ['#ffd21f', '#fff', CORES[a.k]][i % 3] }); } } } }
  voos = voos.filter(v => !v.fim);
  aquarios.forEach((a, i) => { if (!a) return; a.s = Math.min(1, a.s + dt * 4); if (a.cheio && (a.sai -= dt) <= 0) { aquarios[i] = null; aquarios[i] = novoAquario(); puxarBandeja(); } });
  for (const p of particulas) { p.v -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * u * dt; } particulas = particulas.filter(p => p.v > 0);
  if (fila.length && bolhas.every(b => b.y - b.r > yTanque - 30 * u)) encher();
  if (bolhas.length && !fila.length && bolhas.every(b => b.trava)) bolhas.forEach(b => b.trava = 0);
  if (parado > (nivel === 1 ? 2.500 : 9) && !dica && !acabou) dica = acharDica();
  if (!acabou && guardados === total) { acabou = true; vitoria(); const f = nivel; guardar('peixes.fase', f + 1);
    setTimeout(() => aviso({ titulo: 'Muito bem!', estrelas: Math.max(1, 3 - ajudas), botoes: [{ icone: 'ir', texto: 'Próxima', acao: () => comecar(f + 1) }, { icone: 'denovo', texto: 'De novo', acao: () => comecar(f) }] }), 700); }
}

function aquario(x, y, a) {
  const r = 34 * u;
  c.fillStyle = '#d9f3ff40'; c.beginPath(); c.arc(x, y, r, -1.050, Math.PI + 1.050); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle = '#4fc3f799'; c.fillRect(x - r, y - r * .45, 2 * r, 2 * r); c.fillStyle = '#f0cd86'; c.beginPath(); c.ellipse(x, y + r * .95, r, r * .32, 0, 0, 7); c.fill(); c.restore();
  if (a) for (let i = 0; i < a.chegou; i++) bicho(c, a.k, x + [-12, 12, 0][i] * u, y + [-3, -1, 13][i] * u + Math.sin(T * 3 + i) * 1.500 * u, 30 * u, 0, i === 1);
  c.strokeStyle = '#e8f8ff'; c.lineWidth = 3 * u; c.beginPath(); c.arc(x, y, r, -1.050, Math.PI + 1.050); c.stroke();
  c.lineWidth = 5 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * .56, y - r * .87); c.lineTo(x + r * .56, y - r * .87); c.stroke();
  c.strokeStyle = '#ffffffb0'; c.lineWidth = 3 * u; c.beginPath(); c.arc(x, y, r * .78, 3.300, 3.900); c.stroke();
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
  // prateleira com os aquários
  c.save(); c.beginPath(); c.rect(0, 0, W, yBan + 25 * u); c.clip(); c.drawImage(fundo, 0, 0, W, H); c.restore();
  c.fillStyle = '#8a4b1d'; c.fillRect(X0, yAq + 33 * u, L, 11 * u); c.fillStyle = '#c9782f'; c.fillRect(X0, yAq + 32 * u, L, 6 * u);
  for (let i = 0; i < AQUARIOS; i++) {
    const a = aquarios[i], x = xAq(i), s = a ? (a.cheio ? 1 + Math.sin((.65 - a.sai) * 14) * .06 : .7 + .3 * a.s) : 1;
    c.save(); c.translate(x, yAq); c.scale(s, s); aquario(0, 0, a); c.restore();
    if (a) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 36 * u, yAq + 27 * u, 72 * u, 31 * u, 15 * u); c.fill(); bicho(c, a.k, x - 17 * u, yAq + 42 * u, 29 * u);
      for (let j = 0; j < PEDE; j++) { c.fillStyle = j < a.chegou ? '#1f9d4d' : '#cdd7e6'; c.beginPath(); c.arc(x + (5 + j * 11) * u, yAq + 42.500 * u, 4.500 * u, 0, 7); c.fill(); } }
  }
  // bandeja
  const cheia = bandeja.filter(v => v !== null).length;
  c.fillStyle = cheia >= 6 ? '#d6452f' : '#083a7ccc'; c.beginPath(); c.roundRect(X0 + 16 * u, yBan - 23 * u, L - 32 * u, 46 * u, 16 * u); c.fill();
  for (let i = 0; i < VAGAS; i++) { c.fillStyle = '#ffffff2e'; c.beginPath(); c.roundRect(xVaga(i) - 21 * u, yBan - 18 * u, 42 * u, 36 * u, 11 * u); c.fill();
    if (bandeja[i] !== null && !voos.some(v => v.alvo.vaga === i)) bicho(c, bandeja[i], xVaga(i), yBan, 34 * u); }
  for (const v of voos) { const t = Math.max(0, v.t / .5), e = t * t * (3 - 2 * t), tx = v.alvo.a ? xAq(v.alvo.aq) : xVaga(v.alvo.vaga), ty = v.alvo.a ? yAq : yBan;
    bicho(c, v.k, v.x0 + (tx - v.x0) * e, v.y0 + (ty - v.y0) * e - Math.sin(e * 3.140) * 36 * u, (38 + Math.sin(e * 3.140) * 16) * u, Math.sin(T * 22) * .18, tx < v.x0); }
  for (const p of particulas) { c.globalAlpha = Math.min(1, p.v * 2); c.fillStyle = p.cor || '#e4f7ff'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } c.globalAlpha = 1;
  if (nivel === 1 && dica && bolhas.includes(dica.b) && !acabou) mao(dica);
}
function mao(d) {
  const p = d.b.peixes.find(p => p.k === d.k); if (!p) return; const x = d.b.x + p.x + 4 * u, y = d.b.y + p.y + (6 + Math.abs(Math.sin(T * 4)) * 12) * u;
  c.save(); c.translate(x, y); c.rotate(-.35); c.scale(u * 1.200, u * 1.200); c.fillStyle = '#fff'; c.strokeStyle = '#23314f'; c.lineWidth = 2.500; c.beginPath();
  c.roundRect(-5, 0, 10, 30, 5); c.roundRect(-9, 19, 28, 24, 9); c.stroke(); c.fill(); c.restore();
}

cv.addEventListener('pointerdown', e => tocar(e.clientX, e.clientY));
addEventListener('resize', medir);
let ant = 0;
function quadro(t) { const dt = Math.min(.04, (t - ant) / 1000 || .016); ant = t; if (!avisoAberto()) for (let s = dt; s > 0; s -= 1 / 60) passo(Math.min(s, 1 / 60)); desenhar(); requestAnimationFrame(quadro); }
topbar.fase(nivel); medir(); comecar(); requestAnimationFrame(quadro);
// usado só para testar
window.jogo = { passo, desenhar, comecar, acharDica, tocar, estado: () => ({ nivel, bolhas, fila, bandeja, aquarios, guardados, total, acabou, voos }) };
