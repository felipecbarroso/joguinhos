// Caixa com bichinhos redondos. Medidas: a caixa tem largura 1; y cresce para baixo; o fundo fica em ALT.
// O jogo não tem fim: k só cresce. mundo.base é o menor bichinho da vez; quando a área "aumenta", a base sobe e todos encolhem igual.
export const mundo = { base: 0 }, CABEM = 12, CRESCE = 1.175, MENOR = .036;
export const raioDe = k => MENOR * Math.pow(CRESCE, k - mundo.base);
export const ALT = 1.420, LINHA = .16;
export const novo = (k, x, y) => ({ k, x, y, px: x, py: y, r: raioDe(k) * .75, ang: 0, idade: 0, fora: 0 });

// Anda dt segundos. Devolve as junções que aconteceram: { k, x, y } (k = bichinho que nasceu).
export function andar(b, dt) {
  const N = 4, h = dt / N, juntou = [];
  for (let s = 0; s < N; s++) {
    for (const p of b) {
      const vx = Math.max(-.02, Math.min(.02, (p.x - p.px) * .996)), vy = Math.max(-.02, Math.min(.02, (p.y - p.py) * .999));
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 3.200 * h * h; p.r += (raioDe(p.k) - p.r) * Math.min(1, h * 14); p.toca = false;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const p = b[i], q = b[j], dx = q.x - p.x, dy = q.y - p.y, m = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 >= m * m) continue;
        p.toca = q.toca = true; const d = Math.sqrt(d2) || 1e-4, nx = dx / d, ny = dy / d, mp = p.r * p.r, mq = q.r * q.r, wp = mq / (mp + mq), wq = 1 - wp, f = (m - d) * .8;
        p.x -= nx * f * wp; p.y -= ny * f * wp; q.x += nx * f * wq; q.y += ny * f * wq;
        // atrito: freia o deslizar de um contra o outro
        const tx = -ny, ty = nx, vt = ((q.x - q.px) - (p.x - p.px)) * tx + ((q.y - q.py) - (p.y - p.py)) * ty, a = vt * .06; p.px -= tx * a * wp; p.py -= ty * a * wp; q.px += tx * a * wq; q.py += ty * a * wq;
      }
      for (const p of b) {
        if (p.x < p.r) { p.x = p.r; } else if (p.x > 1 - p.r) { p.x = 1 - p.r; }
        if (p.y > ALT - p.r) { p.y = ALT - p.r; p.toca = true; const vx = p.x - p.px; p.px += vx * .05; if (p.y - p.py > 0) p.py = p.y; }
      }
    }
    for (const p of b) p.ang += (p.x - p.px) / p.r * .8 - p.ang * h * .8;
  }
  for (const p of b) p.idade += dt;
  for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
    const p = b[i], q = b[j]; if (p.k !== q.k || p.idade < .08 || q.idade < .08) continue; if (Math.hypot(q.x - p.x, q.y - p.y) > p.r + q.r + .006) continue;
    const x = (p.x + q.x) / 2, y = (p.y + q.y) / 2, k = p.k + 1; b.splice(j, 1); b.splice(i, 1); juntou.push({ k, de: p.k, x, y });
    const r = raioDe(k); b.push(novo(k, Math.min(1 - r, Math.max(r, x)), Math.min(ALT - r, y))); i = -1; break;
  }
  for (const p of b) p.fora = p.idade > 1 && p.y - p.r < LINHA && p.toca ? p.fora + dt : 0;
  return juntou;
}
export const encheu = b => b.some(p => p.fora > 1.800);
