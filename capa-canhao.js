import { pintar } from './canhao/arraial.js';
let fundo, chave;
export function festa(c, w, h, t) {
  if (chave !== w + 'x' + h) { chave = w + 'x' + h; const d = Math.min(2, devicePixelRatio || 1); fundo = document.createElement('canvas'); fundo.width = w * d; fundo.height = h * d; const f = fundo.getContext('2d'); f.scale(d, d); pintar(f, w, h, .56); }
  c.drawImage(fundo, 0, 0, w, h);
  const u = Math.min(w, h * 1.100) / 390, x = w / 2, y = Math.min(h * .6, h - 96 - 46 * u);
  c.fillStyle = '#00000022'; c.beginPath(); c.ellipse(x + 62 * u, y + 25 * u, 105 * u, 9 * u, 0, 0, 7); c.fill();
  c.fillStyle = '#c0392b'; c.fillRect(x + 55 * u, y - 20 * u, 14 * u, 42 * u); c.fillStyle = '#c5803b'; c.beginPath(); c.roundRect(x - 26 * u, y - 30 * u, 176 * u, 12 * u, 4 * u); c.fill();
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) { const X = x + 62 * u + (i - (3 - r) / 2) * 38 * u, Y = y - 30 * u - r * 38 * u, W = 35 * u, H = 37 * u; c.save(); c.beginPath(); c.roundRect(X - W / 2, Y - H, W, H, 5 * u); c.clip();
    const g = c.createLinearGradient(X - W / 2, 0, X + W / 2, 0); g.addColorStop(0, '#e23d45'); g.addColorStop(.35, '#ff8b8e'); g.addColorStop(1, '#c62a33'); c.fillStyle = g; c.fillRect(X - W / 2, Y - H, W, H); c.fillStyle = '#fff'; c.fillRect(X - W / 2, Y - H * .68, W, H * .36); c.fillStyle = '#dfe6ee'; c.fillRect(X - W / 2, Y - H, W, 4 * u); c.fillRect(X - W / 2, Y - 4 * u, W, 4 * u);
    c.fillStyle = '#ffb400'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .628 - 1.570, q = (k % 2 ? 4 : 9) * u; c.lineTo(X + Math.cos(a) * q, Y - H / 2 + Math.sin(a) * q); } c.fill(); c.restore(); }
  // bola voando
  const f = (t % 2.600) / 1.100, bx = x - 92 * u + f * 110 * u, by = y - 42 * u - Math.sin(Math.min(1, f) * 2.200) * 40 * u; if (f < .95) { c.fillStyle = '#2a3048'; c.beginPath(); c.arc(bx, by, 14 * u, 0, 7); c.fill(); c.fillStyle = '#ffffff66'; c.beginPath(); c.arc(bx - 4 * u, by - 5 * u, 4 * u, 0, 7); c.fill(); }
  // canhão
  c.save(); c.translate(x - 125 * u, y + 2 * u); c.save(); c.rotate(-.55); c.translate(-Math.max(0, 1 - f * 5) * 9 * u, 0); const g = c.createLinearGradient(0, -26 * u, 0, 26 * u); g.addColorStop(0, '#ff6a6a'); g.addColorStop(1, '#b81f2a'); c.fillStyle = g; c.beginPath(); c.moveTo(-26 * u, -26 * u); c.lineTo(66 * u, -20 * u); c.lineTo(66 * u, 20 * u); c.lineTo(-26 * u, 26 * u); c.arc(-26 * u, 0, 26 * u, 1.570, 4.710); c.fill(); c.fillStyle = '#ffc933'; for (const [a, b] of [[58, 25], [-4, 28]]) { c.beginPath(); c.roundRect(a * u, -b * u, 13 * u, 2 * b * u, 6 * u); c.fill(); } c.restore();
  c.fillStyle = '#2b6fc4'; c.beginPath(); c.arc(0, 18 * u, 26 * u, 0, 7); c.fill(); c.fillStyle = '#ffc933'; c.beginPath(); c.arc(0, 18 * u, 10 * u, 0, 7); c.fill(); c.restore();
}
