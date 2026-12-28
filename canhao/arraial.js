// Pintura do arraial, usada no jogo e na capa.
export const CORES = ['#e8363f', '#ffd21f', '#1f7fd6', '#27a84a', '#ff7a1a', '#c23fa8'];
// ceu: de cima até o horizonte; terra: chão pintado; chao/sol/luz/forca/brilho: o que o jogo 3D usa
export const TEMAS = [
  { ceu: ['#3aa7ea', '#a5dcf5', '#ffeec2'], morros: ['#8fc96a', '#5fae4e'], terra: ['#f2c777', '#f0b65e'], nuvem: '#ffffffd0', chao: '#f0b65e', sol: '#fff0d0', forca: 2.600, luz: '#fff3dc', brilho: 2.300 },
  { ceu: ['#6a3fa8', '#ff7f6e', '#ffd98a'], morros: ['#b0567f', '#7d3b6c'], terra: ['#f0a765', '#e08a4c'], nuvem: '#ffd0c0b0', chao: '#e59355', sol: '#ffc08a', forca: 2.800, luz: '#ffdccc', brilho: 2.100, solzao: '#fff0b0' },
  { ceu: ['#0d1440', '#26347e', '#5b5fb5'], morros: ['#2b4a78', '#1d3560'], terra: ['#6a6aa8', '#4c4d8c'], nuvem: '#ffffff22', chao: '#5c5da0', sol: '#dfe6ff', forca: 2.200, luz: '#c9d4ff', brilho: 2.200, noite: 1 },
  { ceu: ['#5fb4e8', '#c4e8fa', '#f6fcff'], morros: ['#dff0fa', '#b9dbee'], terra: ['#f4faff', '#dcebf6'], nuvem: '#ffffffe0', chao: '#e3f0fa', sol: '#ffffff', forca: 2.200, luz: '#eef8ff', brilho: 2.100, neve: 1 },
  { ceu: ['#19b2e6', '#8fe6f2', '#e9fff4'], morros: ['#1a93cf', '#27b4d8'], terra: ['#ffe6a8', '#ffdc93'], nuvem: '#ffffffd0', chao: '#ffdc93', sol: '#fff6d8', forca: 2.700, luz: '#f4fbff', brilho: 2.300, mar: 1 },
  { ceu: ['#b18cf0', '#ffb3e0', '#fff0d8'], morros: ['#a6e3d0', '#ff9fcb'], terra: ['#ffd3e8', '#f9b4d6'], nuvem: '#ffffffd8', chao: '#f9b8d8', sol: '#fff0f4', forca: 2.400, luz: '#fff0fa', brilho: 2.300 },
];
export function bandeirinhas(c, x0, y0, x1, y1, barriga, n, tam, ini = 0) {
  const p = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * barriga];
  c.strokeStyle = '#7a4a2a'; c.lineWidth = Math.max(1.500, tam * .07); c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...p(i / 30)); c.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = p((i + .5) / n); c.fillStyle = CORES[(i + ini) % 6]; c.beginPath(); c.moveTo(x - tam * .4, y); c.lineTo(x + tam * .4, y); c.lineTo(x + tam * .4, y + tam * 1.100); c.lineTo(x, y + tam * .72); c.lineTo(x - tam * .4, y + tam * 1.100); c.fill(); }
}
export function pintar(c, w, h, hor, t = TEMAS[0]) {
  const H = h * hor, u = Math.max(w, h * .5) / 400;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, t.ceu[0]); g.addColorStop(.6, t.ceu[1]); g.addColorStop(1, t.ceu[2]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (t.noite) { for (let i = 0; i < 90; i++) { c.fillStyle = i % 7 ? '#ffffffb0' : '#ffe9a0'; c.beginPath(); c.arc((i * 97.300 % 100) / 100 * w, (i * 61.700 % 100) / 100 * H * .85, (.6 + i % 3 * .5) * u, 0, 7); c.fill(); }
    c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(w * .76, H * .58, 26 * u, 0, 7); c.fill(); c.fillStyle = '#e8dcae'; for (const [x, y, r] of [[-8, -6, 6], [9, 5, 4], [-3, 11, 3]]) { c.beginPath(); c.arc(w * .76 + x * u, H * .58 + y * u, r * u, 0, 7); c.fill(); } }
  if (t.solzao) { c.fillStyle = t.solzao + '55'; c.beginPath(); c.arc(w * .5, H - 40 * u, 74 * u, 0, 7); c.fill(); c.fillStyle = t.solzao; c.beginPath(); c.arc(w * .5, H - 40 * u, 52 * u, 0, 7); c.fill(); }
  c.fillStyle = t.nuvem; for (const [x, y, s] of [[.16, .48, 1], [.84, .36, 1.200], [.6, .62, .7]]) { c.beginPath(); for (const [a, b, r] of [[-26, 4, 14], [-8, -6, 20], [14, -2, 17], [30, 6, 11]]) { c.moveTo(w * x + (a + r) * s * u, H * y + b * s * u); c.arc(w * x + a * s * u, H * y + b * s * u, r * s * u, 0, 7); } c.fill(); }
  const morro = (cor, a, f, k) => { c.fillStyle = cor; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 40; i++) c.lineTo(w * i / 40, H - (a + Math.sin(i * k + f) * a * .45) * u); c.lineTo(w, h); c.fill(); };
  if (t.mar) { c.fillStyle = t.morros[0]; c.fillRect(0, H - 34 * u, w, h); c.fillStyle = t.morros[1]; c.fillRect(0, H - 17 * u, w, h); c.strokeStyle = '#ffffffa0'; c.lineWidth = 2 * u; for (let i = 0; i < 9; i++) { const x = w * (i * .37 % 1), y = H - (9 + i * 7 % 22) * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 * u, y); c.stroke(); } }
  else { morro(t.morros[0], 48, 1, .16); morro(t.morros[1], 25, 3, .23); }
  // barraquinhas
  const barraca = (x, s, cor) => { c.save(); c.translate(x, H + 4 * u); c.scale(s * u, s * u); c.fillStyle = '#a5622d'; c.fillRect(-32, -42, 5, 42); c.fillRect(27, -42, 5, 42); c.fillStyle = '#6b3514'; c.fillRect(-28, -42, 56, 24); c.fillStyle = '#e39a4a'; c.fillRect(-34, -20, 68, 20); c.fillStyle = '#c67c31'; c.fillRect(-34, -20, 68, 4);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff6e0' : cor; c.beginPath(); c.moveTo(-26 + i * 8.670, -66); c.lineTo(-17.330 + i * 8.670, -66); c.lineTo(-26 + (i + 1) * 13 - 13, -44); c.lineTo(-39 + i * 13, -44); c.fill(); c.beginPath(); c.arc(-32.500 + i * 13, -44, 6.500, 0, 3.150); c.fill(); } c.restore(); };
  barraca(w * .13, 1.050, '#e8363f'); barraca(w * .87, 1.050, '#1f7fd6'); barraca(w * .34, .72, '#27a84a'); barraca(w * .67, .72, '#ff7a1a');
  g = c.createLinearGradient(0, H, 0, h); g.addColorStop(0, t.terra[0]); g.addColorStop(1, t.terra[1]); c.fillStyle = g; c.fillRect(0, H, w, h - H);
  bandeirinhas(c, -10, H * .24, w * .55, H * .2, 34 * u, 10, 19 * u); bandeirinhas(c, w * .45, H * .2, w + 10, H * .26, 38 * u, 10, 19 * u, 3); bandeirinhas(c, -10, H * .44, w + 10, H * .4, 40 * u, 17, 16 * u, 2);
  if (t.neve) { c.fillStyle = '#ffffffe0'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc((i * 83.100 % 100) / 100 * w, (i * 47.300 % 100) / 100 * H, (1 + i % 3) * u, 0, 7); c.fill(); } }
}
