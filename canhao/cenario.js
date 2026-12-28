// Fundo de festa junina e texturas das peças, tudo pintado em código.
import * as THREE from 'three';
import { pintar, CORES, TEMAS } from './arraial.js';
export { TEMAS };
const tela = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return [k, k.getContext('2d')]; };
const pronta = k => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export function cenario(w, h, hor, tema) { const d = Math.min(2, devicePixelRatio || 1), [k, c] = tela(w * d, h * d); c.scale(d, d); pintar(c, w, h, hor, tema); return pronta(k); }

const estrela = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
const quadro = (c, fundo, borda) => { c.scale(2, 1); c.fillStyle = fundo; c.fillRect(0, 0, 128, 128); c.strokeStyle = borda; c.lineWidth = 14; c.strokeRect(5, 5, 118, 118); };
const T = {
  lata(c) { c.fillStyle = '#ff5a5f'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#fff'; c.fillRect(0, 44, 256, 40); c.fillStyle = '#dfe6ee'; c.fillRect(0, 0, 256, 12); c.fillRect(0, 116, 256, 12); c.fillStyle = '#ffb400'; for (let i = 0; i < 4; i++) estrela(c, 32 + i * 64, 65, 24); },
  pote(c) { c.fillStyle = '#d9702f'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#fff1d6'; c.fillRect(0, 48, 256, 30); for (let i = 0; i < 12; i++) { c.fillStyle = CORES[i % 4]; c.beginPath(); c.moveTo(i * 21.330, 48); c.lineTo(i * 21.330 + 21.330, 48); c.lineTo(i * 21.330 + 10.660, 76); c.fill(); } },
  fogos(c) { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffd21f' : '#c23fa8'; c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 64, 128); c.lineTo(i * 32 + 32, 128); c.fill(); } c.fillStyle = '#ffd21f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(32, 128); c.lineTo(0, 128); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(32 + i * 64, 64, 27, 0, 7); c.fill(); } c.fillStyle = '#e8363f'; for (let i = 0; i < 4; i++) estrela(c, 32 + i * 64, 65, 23); },
  caixa(c) { c.fillStyle = '#e9a653'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#d28a38'; for (let i = 1; i < 4; i++) c.fillRect(0, i * 32 - 2, 256, 4); c.strokeStyle = '#b56f25'; c.lineWidth = 20; c.strokeRect(8, 8, 240, 112); c.strokeStyle = '#8a4f17'; c.lineWidth = 3; c.strokeRect(1, 1, 254, 126); c.strokeRect(19, 19, 218, 90); },
  pedra(c) { c.fillStyle = '#8e98b0'; c.fillRect(0, 0, 256, 128); for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? '#a2abc0' : '#79839c'; c.beginPath(); c.arc((i * 73) % 256, (i * 41) % 128, 2 + i % 5, 0, 7); c.fill(); } c.strokeStyle = '#5f6880'; c.lineWidth = 9; c.strokeRect(3, 3, 250, 122); c.lineWidth = 4; c.beginPath(); c.moveTo(80, 0); c.lineTo(104, 40); c.lineTo(90, 66); c.lineTo(120, 92); c.stroke(); },
  gelo(c) { const g = c.createLinearGradient(0, 0, 256, 128); g.addColorStop(0, '#d8f6ff'); g.addColorStop(.5, '#7fd6ff'); g.addColorStop(1, '#bdeeff'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#fff'; c.lineWidth = 9; c.strokeRect(4, 4, 248, 120); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, 80); c.lineTo(84, 34); c.moveTo(66, 92); c.lineTo(96, 60); c.stroke(); },
  // caixinhas com efeito: desenho num quadrado de 128, esticado para a face
  tinta(c) { quadro(c, '#ffffff', '#ff4f6d'); for (const [x, y, r, k] of [[44, 48, 23, '#ff4f6d'], [84, 46, 21, '#36b3ff'], [46, 86, 20, '#ffd21f'], [85, 84, 24, '#4cd964'], [64, 66, 14, '#c86bff']]) { c.fillStyle = k; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = r * (1 + Math.sin(a * 6) * .16); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } },
  vento(c) { quadro(c, '#19b5a5', '#e8fffb'); c.strokeStyle = '#fff'; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.lineWidth = 9 - i; const w = 40 - i * 9, y = 36 + i * 19; c.beginPath(); c.ellipse(64 + (i % 2 ? 4 : -2), y, w, 8, 0, .3, 5.900); c.stroke(); } },
  bolhas(c) { quadro(c, '#ff7fd0', '#fff0fb'); for (const [x, y, r] of [[52, 72, 27], [86, 46, 17], [90, 88, 11], [42, 33, 9]]) { c.fillStyle = '#ffffff55'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y, r * .6, 3.500, 4.600); c.stroke(); } },
  raio(c) { quadro(c, '#2456c9', '#ffd21f'); c.fillStyle = '#ffd21f'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); for (const [x, y] of [[74, 20], [36, 70], [60, 70], [50, 108], [92, 54], [67, 54]]) c.lineTo(x, y); c.closePath(); c.stroke(); c.fill(); },
  galaxia(c) { quadro(c, '#3a1580', '#d58bff'); c.lineCap = 'round'; for (const [k, l] of [['#ff9af0', 9], ['#ffffff', 4]]) { c.strokeStyle = k; c.lineWidth = l; for (const s of [0, 3.140]) { c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .11 + s, r = 5 + i * .95; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r * .8); } c.stroke(); } } c.fillStyle = '#fff0a0'; for (const [x, y, r] of [[30, 34, 8], [98, 92, 8], [96, 30, 6], [32, 98, 6], [64, 64, 9]]) estrela(c, x, y, r); },
  dourada(c) { quadro(c, '#ffc21a', '#fff3b0'); c.fillStyle = '#fff'; estrela(c, 64, 67, 46); c.fillStyle = '#ff9a1f'; estrela(c, 64, 67, 32); },
  mesa(c) { c.fillStyle = '#c5803b'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#a9672a'; for (let i = 0; i < 6; i++) c.fillRect(0, i * 22, 256, 3); },
};
export function tex(n) { const [k, c] = tela(256, 128); T[n](c); return pronta(k); }
