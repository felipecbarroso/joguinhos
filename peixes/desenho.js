// Os doze bichinhos, desenhados em código. Cada um tem cor E formato próprios.
export const CORES = ['#ff8a1f', '#2f8cff', '#ff6fae', '#3dbb4a', '#ffd21f', '#9a5cf0', '#ef4438', '#f4f6fb', '#a5682f', '#35d0cf', '#ffa62b', '#3a4f9e'];
const cache = [];
const elipse = (c, x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); };
const luz = (c, a, b, y = 34) => { const g = c.createRadialGradient(-6, -y * .6, 3, 0, 0, 58); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
function olho(c, x, y, r) {
  c.fillStyle = '#fff'; elipse(c, x, y, r, r * 1.1); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#0003'; c.stroke();
  c.fillStyle = '#1c2340'; elipse(c, x + r * .2, y + r * .08, r * .66, r * .74); c.fill();
  c.fillStyle = '#fff'; elipse(c, x + r * .42, y - r * .25, r * .24, r * .24); c.fill(); elipse(c, x + r * .02, y + r * .38, r * .12, r * .12); c.fill();
}
function sorriso(c, x, y, r) { c.strokeStyle = '#1c2340bb'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, .25, 2.3); c.stroke(); }
function cauda(c, cor, x = -30, t = 20) {
  c.fillStyle = cor; c.beginPath(); c.moveTo(x + 8, 0); c.bezierCurveTo(x - 8, -8, x - 12, -t - 6, x - 22, -t); c.quadraticCurveTo(x - 12, 0, x - 22, t);
  c.bezierCurveTo(x - 12, t + 6, x - 8, 8, x + 8, 0); c.fill();
}
const barbatana = (c, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(-4, 8); c.quadraticCurveTo(-22, 10, -20, 24); c.quadraticCurveTo(-4, 24, 4, 12); c.fill(); };
const dentro = (c, a, b, f) => { c.save(); elipse(c, 0, 0, a, b); c.clip(); f(); c.restore(); };
const dorso = (c, cor, alt) => { c.fillStyle = cor; c.beginPath(); c.moveTo(-26, -12); c.quadraticCurveTo(-14, -alt, 10, -alt + 4); c.quadraticCurveTo(14, -24, 22, -14); c.fill(); };

const BICHOS = [
  c => { cauda(c, '#e2600c'); dorso(c, '#e2600c', 42); c.fillStyle = luz(c, '#ffb35c', '#f56f0e'); elipse(c, 0, 0, 38, 27); c.fill();
    dentro(c, 38, 27, () => { c.strokeStyle = '#fff'; c.lineWidth = 9; for (const x of [-19, 5]) { c.beginPath(); c.moveTo(x, -30); c.quadraticCurveTo(x + 9, 0, x, 30); c.stroke(); } });
    barbatana(c, '#e2600c'); olho(c, 22, -5, 9); sorriso(c, 25, 7, 7); },
  c => { cauda(c, '#1257c4', -34, 16); dorso(c, '#1257c4', 32); c.fillStyle = luz(c, '#7cc0ff', '#1f74ec'); elipse(c, 0, 0, 43, 20); c.fill();
    dentro(c, 43, 20, () => { c.fillStyle = '#d8efff'; elipse(c, 4, 20, 40, 12); c.fill(); }); barbatana(c, '#1257c4'); olho(c, 25, -4, 8.500); sorriso(c, 29, 5, 6); },
  c => { c.fillStyle = '#e04a90'; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; c.beginPath(); c.moveTo(Math.cos(a - .16) * 30, Math.sin(a - .16) * 30); c.lineTo(Math.cos(a) * 43, Math.sin(a) * 43); c.lineTo(Math.cos(a + .16) * 30, Math.sin(a + .16) * 30); c.fill(); }
    cauda(c, '#e04a90', -32, 11); c.fillStyle = luz(c, '#ffb3d4', '#fb5fa3'); elipse(c, 0, 0, 34, 34); c.fill(); c.fillStyle = '#ffe3ef'; elipse(c, 4, 18, 22, 13); c.fill();
    olho(c, 2, -8, 9); olho(c, 22, -8, 8.500); c.fillStyle = '#b3286a'; elipse(c, 13, 7, 4, 4.500); c.fill(); },
  c => { cauda(c, '#1f8a33', -28, 24); c.fillStyle = '#1f8a33'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-24 + i * 11, -18); c.lineTo(-16 + i * 11, -40 + Math.abs(i - 1.500) * 4); c.lineTo(-8 + i * 11, -18); c.fill(); }
    c.fillStyle = luz(c, '#9be86a', '#35ad42'); elipse(c, 0, 0, 36, 28); c.fill(); c.fillStyle = '#1f8a3399'; for (const [x, y, r] of [[-20, -6, 5], [-9, 10, 6], [-6, -13, 5], [-24, 8, 3.500], [6, 16, 4]]) { elipse(c, x, y, r, r); c.fill(); }
    olho(c, 18, -7, 10); sorriso(c, 22, 7, 7); },
  c => { cauda(c, '#eea000', -24, 14); c.fillStyle = '#eea000'; c.beginPath(); c.moveTo(18, -14); c.quadraticCurveTo(-8, -30, -26, -48); c.quadraticCurveTo(-30, -16, -22, 0); c.quadraticCurveTo(-30, 16, -26, 48); c.quadraticCurveTo(-8, 30, 18, 14); c.fill();
    c.fillStyle = luz(c, '#fff08a', '#ffc814'); c.beginPath(); c.moveTo(38, 2); c.quadraticCurveTo(10, -36, -24, -26); c.quadraticCurveTo(-32, 0, -24, 26); c.quadraticCurveTo(10, 36, 38, 2); c.fill();
    c.strokeStyle = '#2c7be0'; c.lineWidth = 6; c.lineCap = 'round'; for (const [x, h] of [[-15, 21], [-1, 20]]) { c.beginPath(); c.moveTo(x, -h); c.quadraticCurveTo(x + 5, 0, x, h); c.stroke(); } olho(c, 17, -4, 8.500); sorriso(c, 22, 7, 5); },
  c => { cauda(c, '#6d32c4', -32, 18); c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(22, -19); c.lineTo(42, -44); c.lineTo(32, -12); c.fill(); c.strokeStyle = '#d99a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(28, -25); c.lineTo(35, -20); c.moveTo(33, -32); c.lineTo(38, -28); c.stroke();
    c.fillStyle = luz(c, '#c9a1ff', '#8444e4'); c.beginPath(); c.moveTo(-36, 0); c.bezierCurveTo(-22, -38, 38, -36, 39, 2); c.bezierCurveTo(38, 30, -14, 32, -36, 0); c.fill();
    c.fillStyle = '#efe2ff'; c.beginPath(); c.moveTo(-14, 16); c.quadraticCurveTo(14, 10, 38, 8); c.quadraticCurveTo(30, 28, 2, 24); c.fill(); barbatana(c, '#6d32c4'); olho(c, 20, -5, 8); },
  c => { c.strokeStyle = '#d32b22'; c.lineWidth = 11; c.lineCap = 'round'; for (const [x, f, y] of [[-24, -38, 28], [-12, -18, 38], [0, 2, 40], [12, 20, 38], [24, 38, 28]]) { c.beginPath(); c.moveTo(x * .8, 12); c.quadraticCurveTo(x, 30, f, y); c.stroke(); }
    c.fillStyle = luz(c, '#ff8d78', '#e8382d'); c.beginPath(); c.moveTo(-31, 14); c.bezierCurveTo(-44, -54, 44, -54, 31, 14); c.quadraticCurveTo(0, 30, -31, 14); c.fill();
    c.fillStyle = '#ffb4a4'; elipse(c, -21, 4, 6, 4); c.fill(); elipse(c, 21, 4, 6, 4); c.fill(); olho(c, -10, -8, 9); olho(c, 11, -8, 9); sorriso(c, 1, 3, 6); },
  c => { cauda(c, '#30364f', -28, 19); dorso(c, '#30364f', 44); c.fillStyle = luz(c, '#ffffff', '#cfd8ea'); elipse(c, 0, 0, 36, 28); c.fill();
    dentro(c, 36, 28, () => { c.strokeStyle = '#30364f'; c.lineWidth = 7; for (const x of [-25, -10, 5]) { c.beginPath(); c.moveTo(x, -32); c.quadraticCurveTo(x + 6, 0, x, 32); c.stroke(); } });
    c.strokeStyle = '#30364f55'; c.lineWidth = 1.500; elipse(c, 0, 0, 36, 28); c.stroke(); olho(c, 21, -5, 8.500); sorriso(c, 24, 7, 6); },
  // tartaruga
  c => { c.fillStyle = '#7fc653'; elipse(c, -20, 20, 15, 8, -.5); c.fill(); elipse(c, 10, 22, 16, 8, .7); c.fill(); elipse(c, -38, 4, 9, 5, .3); c.fill(); elipse(c, 29, -4, 17, 16); c.fill();
    c.fillStyle = luz(c, '#d99a55', '#8d5523'); c.beginPath(); c.moveTo(-36, 12); c.bezierCurveTo(-34, -42, 20, -42, 22, 12); c.quadraticCurveTo(-7, 24, -36, 12); c.fill();
    c.fillStyle = '#6d3f18'; for (const [x, y, a, b] of [[-7, -10, 9, 8], [-24, 1, 6, 7], [10, 1, 6, 7]]) { elipse(c, x, y, a, b); c.fill(); } c.strokeStyle = '#ffdf9e'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-35, 12); c.quadraticCurveTo(-7, 24, 21, 12); c.stroke(); olho(c, 32, -8, 7.500); sorriso(c, 34, 2, 5); },
  // água-viva
  c => { c.lineWidth = 6; c.lineCap = 'round'; ['#1fa9b5', '#8ff0ea', '#1fa9b5', '#8ff0ea', '#1fa9b5'].forEach((q, i) => { const x = -22 + i * 11; c.strokeStyle = q; c.beginPath(); c.moveTo(x, 6); c.bezierCurveTo(x - 9, 18, x + 9, 27, x, 42); c.stroke(); });
    c.fillStyle = luz(c, '#b9fff6', '#2fc4c8'); c.beginPath(); c.moveTo(-36, 6); c.bezierCurveTo(-36, -54, 36, -54, 36, 6); for (let i = 0; i < 4; i++) c.quadraticCurveTo(27 - i * 18, 16, 18 - i * 18, 6); c.fill(); c.fillStyle = '#ff9cc4'; elipse(c, -22, -4, 5, 3.500); c.fill(); elipse(c, 23, -4, 5, 3.500); c.fill(); olho(c, -10, -13, 8.500); olho(c, 11, -13, 8.500); sorriso(c, 1, -4, 5); },
  // estrela-do-mar
  c => { c.fillStyle = luz(c, '#ffd65a', '#ff8f14'); c.strokeStyle = '#ff9a1f'; c.lineWidth = 12; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? 20 : 38; c.lineTo(Math.cos(a) * q, Math.sin(a) * q + 2); } c.closePath(); c.stroke(); c.fill();
    c.fillStyle = '#fff3c4'; for (const [x, y] of [[0, -28], [28, -8], [-28, -8], [17, 25], [-17, 25]]) { elipse(c, x, y, 3.500, 3.500); c.fill(); } olho(c, -9, -5, 8.500); olho(c, 10, -5, 8.500); sorriso(c, 1, 5, 6); },
  // baleia
  c => { c.strokeStyle = '#aee6ff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, -24); c.lineTo(6, -34); c.quadraticCurveTo(4, -44, -7, -41); c.moveTo(6, -34); c.quadraticCurveTo(8, -44, 19, -41); c.stroke();
    c.fillStyle = '#27397c'; c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(-34, -8, -50, -22); c.quadraticCurveTo(-36, -28, -31, -15); c.quadraticCurveTo(-24, -30, -13, -24); c.quadraticCurveTo(-18, -8, -14, 2); c.fill();
    c.fillStyle = luz(c, '#6f86dc', '#2f4391'); c.beginPath(); c.moveTo(-33, 2); c.bezierCurveTo(-8, -10, -14, -26, 10, -26); c.bezierCurveTo(48, -26, 48, 29, 6, 29); c.bezierCurveTo(-16, 29, -30, 18, -33, 2); c.fill();
    c.fillStyle = '#e3ebff'; c.beginPath(); c.moveTo(-18, 20); c.quadraticCurveTo(14, 18, 37, 6); c.quadraticCurveTo(34, 29, 6, 29); c.quadraticCurveTo(-8, 29, -18, 20); c.fill(); olho(c, 21, -5, 7.500); },
];
export function sprite(k) {
  if (!cache[k]) {
    const s = document.createElement('canvas'); s.width = s.height = 208; const c = s.getContext('2d');
    c.translate(104, 104); c.scale(2, 2); c.lineJoin = 'round'; c.shadowColor = '#00183c55'; c.shadowBlur = 5; c.shadowOffsetY = 2;
    BICHOS[k](c); cache[k] = s;
  }
  return cache[k];
}
// tam = largura aproximada do bichinho na tela
export function bicho(c, k, x, y, tam, ang = 0, vira = false) {
  const l = tam * 1.180; c.save(); c.translate(x, y); if (vira) c.scale(-1, 1); c.rotate(ang); c.drawImage(sprite(k), -l / 2, -l / 2, l, l); c.restore();
}
// versão escurecida, para quem está esperando no fundo do aquário
const sombras = [];
export function sombra(c, k, x, y, tam, vira = false) {
  if (!sombras[k]) { const o = sprite(k), s = document.createElement('canvas'); s.width = s.height = o.width; const q = s.getContext('2d'); q.drawImage(o, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(10,58,128,.66)'; q.fillRect(0, 0, s.width, s.height); sombras[k] = s; }
  const l = tam * 1.180; c.save(); c.translate(x, y); if (vira) c.scale(-1, 1); c.drawImage(sombras[k], -l / 2, -l / 2, l, l); c.restore();
}
// Aquário redondo com fundo reto. 'atras' pinta a água e a areia; 'frente' pinta o vidro por cima dos peixes.
const vidro = (c, x, y, r) => { c.beginPath(); c.moveTo(x - r * .62, y - r * .82); c.bezierCurveTo(x - r * 1.250, y - r * .45, x - r * 1.180, y + r * .72, x - r * .58, y + r * .86); c.lineTo(x + r * .58, y + r * .86); c.bezierCurveTo(x + r * 1.180, y + r * .72, x + r * 1.250, y - r * .45, x + r * .62, y - r * .82); c.closePath(); };
export function atras(c, x, y, r, luzinha = 0) {
  vidro(c, x, y, r); c.fillStyle = luzinha ? `rgba(255,236,130,${.35 + .25 * luzinha})` : 'rgba(214,243,255,.22)'; c.fill(); c.save(); c.clip();
  const g = c.createLinearGradient(0, y - r * .5, 0, y + r); g.addColorStop(0, 'rgba(110,212,255,.55)'); g.addColorStop(1, 'rgba(28,130,214,.65)'); c.fillStyle = g; c.fillRect(x - r * 1.200, y - r * .52, r * 2.400, r * 1.600);
  c.fillStyle = '#f0cd86'; c.beginPath(); c.ellipse(x, y + r * .92, r * 1.050, r * .24, 0, 0, 7); c.fill(); c.fillStyle = '#dcb265'; for (const [a, b] of [[-.4, .84], [.1, .8], [.46, .85]]) { c.beginPath(); c.arc(x + a * r, y + b * r, r * .04, 0, 7); c.fill(); } c.restore();
}
export function frente(c, x, y, r, destaque = 0) {
  vidro(c, x, y, r); c.strokeStyle = destaque ? '#ffe04a' : '#dff5ff'; c.lineWidth = r * (destaque ? .1 : .055); c.stroke();
  c.lineCap = 'round'; c.lineWidth = r * .12; c.strokeStyle = destaque ? '#ffe04a' : '#f2fbff'; c.beginPath(); c.moveTo(x - r * .66, y - r * .84); c.lineTo(x + r * .66, y - r * .84); c.stroke();
  c.strokeStyle = '#ffffffb8'; c.lineWidth = r * .07; c.beginPath(); c.moveTo(x - r * .86, y - r * .24); c.quadraticCurveTo(x - r * .93, y + r * .04, x - r * .88, y + r * .26); c.stroke();
}
export function prateleira(c, x, y, w, a) {
  c.fillStyle = '#00224a55'; c.fillRect(x, y + a, w, a * .5); c.fillStyle = '#8a4b1d'; c.beginPath(); c.roundRect(x, y, w, a, a * .3); c.fill(); c.fillStyle = '#d58a3c'; c.beginPath(); c.roundRect(x, y, w, a * .55, a * .3); c.fill();
}
export function bolha(c, x, y, r, cor = '190,235,255') {
  let g = c.createRadialGradient(x, y, r * .55, x, y, r); g.addColorStop(0, `rgba(${cor},.10)`); g.addColorStop(.85, `rgba(${cor},.26)`); g.addColorStop(1, `rgba(${cor},.75)`);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
export function brilho(c, x, y, r) {
  c.strokeStyle = '#ffffffd9'; c.lineCap = 'round'; c.lineWidth = Math.max(2, r * .09); c.beginPath(); c.arc(x, y, r * .8, 3.500, 4.300); c.stroke();
  c.fillStyle = '#ffffffd9'; c.beginPath(); c.arc(x - r * .78 * Math.cos(.05), y - r * .02, r * .045, 0, 7); c.fill();
  c.strokeStyle = '#ffffff66'; c.lineWidth = Math.max(1.500, r * .05); c.beginPath(); c.arc(x, y, r * .82, .5, 1.100); c.stroke();
}
export function mar(c, w, h, t = 0) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1794d6'); g.addColorStop(.5, '#0c62b4'); g.addColorStop(1, '#0a3b86'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const x = w * (i * .24 - .05) + Math.sin(t * .3 + i * 2) * 14; const f = c.createLinearGradient(0, 0, 0, h * .75); f.addColorStop(0, 'rgba(150,225,255,.20)'); f.addColorStop(1, 'rgba(150,225,255,0)'); c.fillStyle = f; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w * .09, 0); c.lineTo(x + w * .02, h * .75); c.lineTo(x - w * .19, h * .75); c.fill(); }
  c.restore();
  c.fillStyle = '#0a4a97'; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 20; i++) c.lineTo(w * i / 20, h * .9 - Math.sin(i * .9) * h * .018 - Math.sin(i * .37) * h * .03); c.lineTo(w, h); c.fill();
  const alga = (x, a, cor, f) => { c.strokeStyle = cor; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, h); for (let i = 1; i <= 8; i++) c.lineTo(x + Math.sin(i * .9 + t * 1.200 + f) * i * 1.900, h - a * i / 8); c.stroke(); };
  alga(w * .05, h * .19, '#1fa06a', 0); alga(w * .1, h * .12, '#37c07c', 1); alga(w * .94, h * .22, '#1fa06a', 2); alga(w * .88, h * .13, '#37c07c', 3);
  c.fillStyle = '#e8c27a'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .965); c.quadraticCurveTo(w * .3, h * .94, w * .55, h * .97); c.quadraticCurveTo(w * .8, h * .985, w, h * .955); c.lineTo(w, h); c.fill();
}
