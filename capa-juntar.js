import { bichinho, campo } from './juntar/bichos.js';
let fundo, chave;
export function bichos(c, w, h, t) {
  if (chave !== w + 'x' + h) { chave = w + 'x' + h; const d = Math.min(2, devicePixelRatio || 1); fundo = document.createElement('canvas'); fundo.width = w * d; fundo.height = h * d; const f = fundo.getContext('2d'); f.scale(d, d); campo(f, w, h); }
  c.drawImage(fundo, 0, 0, w, h); const m = Math.min(w, h * 1.250), y = h * .54, p = i => Math.sin(t * 1.800 + i * 1.700);
  [[9, 0, -.05, .2], [8, -.33, .02, .14], [6, .33, .03, .135], [7, -.21, -.24, .105], [4, .22, -.24, .095], [3, -.43, -.17, .065], [2, .42, -.17, .06], [1, -.15, .17, .055], [0, .17, .18, .048]].forEach(([k, x, dy, r], i) => bichinho(c, k + 2, w / 2 + x * m, y + dy * m + p(i) * m * .008, r * m, p(i + 3) * .06));
}
