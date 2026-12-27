// Pintura do arraial, usada no jogo e na capa.
export const CORES = ['#e8363f', '#ffd21f', '#1f7fd6', '#27a84a', '#ff7a1a', '#c23fa8'];
export function bandeirinhas(c, x0, y0, x1, y1, barriga, n, tam, ini = 0) {
  const p = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * barriga];
  c.strokeStyle = '#7a4a2a'; c.lineWidth = Math.max(1.500, tam * .07); c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...p(i / 30)); c.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = p((i + .5) / n); c.fillStyle = CORES[(i + ini) % 6]; c.beginPath(); c.moveTo(x - tam * .4, y); c.lineTo(x + tam * .4, y); c.lineTo(x + tam * .4, y + tam * 1.100); c.lineTo(x, y + tam * .72); c.lineTo(x - tam * .4, y + tam * 1.100); c.fill(); }
}
export function pintar(c, w, h, hor) {
  const H = h * hor, u = Math.max(w, h * .5) / 400;
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3aa7ea'); g.addColorStop(.6, '#a5dcf5'); g.addColorStop(1, '#ffeec2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffffffd0'; for (const [x, y, s] of [[.16, .48, 1], [.84, .36, 1.200], [.6, .62, .7]]) { c.beginPath(); for (const [a, b, r] of [[-26, 4, 14], [-8, -6, 20], [14, -2, 17], [30, 6, 11]]) { c.moveTo(w * x + (a + r) * s * u, H * y + b * s * u); c.arc(w * x + a * s * u, H * y + b * s * u, r * s * u, 0, 7); } c.fill(); }
  const morro = (cor, a, f, k) => { c.fillStyle = cor; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 40; i++) c.lineTo(w * i / 40, H - (a + Math.sin(i * k + f) * a * .45) * u); c.lineTo(w, h); c.fill(); };
  morro('#8fc96a', 48, 1, .16); morro('#5fae4e', 25, 3, .23);
  // barraquinhas
  const barraca = (x, s, cor) => { c.save(); c.translate(x, H + 4 * u); c.scale(s * u, s * u); c.fillStyle = '#a5622d'; c.fillRect(-32, -42, 5, 42); c.fillRect(27, -42, 5, 42); c.fillStyle = '#6b3514'; c.fillRect(-28, -42, 56, 24); c.fillStyle = '#e39a4a'; c.fillRect(-34, -20, 68, 20); c.fillStyle = '#c67c31'; c.fillRect(-34, -20, 68, 4);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff6e0' : cor; c.beginPath(); c.moveTo(-26 + i * 8.670, -66); c.lineTo(-17.330 + i * 8.670, -66); c.lineTo(-26 + (i + 1) * 13 - 13, -44); c.lineTo(-39 + i * 13, -44); c.fill(); c.beginPath(); c.arc(-32.500 + i * 13, -44, 6.500, 0, 3.150); c.fill(); } c.restore(); };
  barraca(w * .13, 1.050, '#e8363f'); barraca(w * .87, 1.050, '#1f7fd6'); barraca(w * .34, .72, '#27a84a'); barraca(w * .67, .72, '#ff7a1a');
  g = c.createLinearGradient(0, H, 0, h); g.addColorStop(0, '#f2c777'); g.addColorStop(1, '#f0b65e'); c.fillStyle = g; c.fillRect(0, H, w, h - H);
  bandeirinhas(c, -10, H * .24, w * .55, H * .2, 34 * u, 10, 19 * u); bandeirinhas(c, w * .45, H * .2, w + 10, H * .26, 38 * u, 10, 19 * u, 3); bandeirinhas(c, -10, H * .44, w + 10, H * .4, 40 * u, 17, 16 * u, 2);
}
