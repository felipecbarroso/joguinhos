// Coisas que todos os jogos usam: som, progresso salvo, botões e avisos.
const P = {
  casa: '<path d="M12 3 2.5 11.2h2.7V20h5.2v-5.4h3.2V20h5.2v-8.8h2.7z"/>',
  som: '<path d="M3 9v6h4l6 5V4L7 9zM15.5 8.2v7.6a4.4 4.4 0 0 0 0-7.6zM15.500 3.600v2.200a6.700 6.700 0 0 1 0 12.400v2.200a8.800 8.800 0 0 0 0-16.800z"/>',
  mudo: '<path d="M3 9v6h4l6 5V4L7 9zM22 9.400 20.600 8 18.500 10.100 16.400 8 15 9.400l2.100 2.100L15 13.600l1.400 1.400 2.100-2.100 2.100 2.100 1.400-1.400-2.100-2.100z"/>',
  denovo: '<path d="M12 5V1L6.500 6.500 12 12V8a5.500 5.500 0 1 1-5.500 5.500h-3A8.500 8.500 0 1 0 12 5z"/>',
  voltar: '<path d="M9.500 4 3 10l6.500 6v-4H14a3.500 3.500 0 0 1 0 7H8v3h6a6.500 6.500 0 0 0 0-14H9.500z"/>',
  ir: '<path d="M6 3.500v17L21 12z"/>',
  dica: '<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2zM8.500 18.500h7V20h-7zM10 21h4v1.500h-4z"/>',
  mais: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
  estrela: '<path d="m12 1.800 3.100 6.500 7.100.9-5.200 4.900 1.300 7.100L12 17.700l-6.300 3.500L7 14.100 1.800 9.200l7.100-.9z"/>',
};
export const icone = n => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[n]}</svg>`;

export const guardar = (k, v) => { try { localStorage.setItem('joguinhos.' + k, JSON.stringify(v)); } catch {} };
export const lembrar = (k, padrao) => { try { return JSON.parse(localStorage.getItem('joguinhos.' + k)) ?? padrao; } catch { return padrao; } };

let ac, mudo = lembrar('mudo', false);
const acorda = () => {
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch {}
};
for (const e of ['pointerdown', 'touchend', 'click']) addEventListener(e, acorda, { capture: true, passive: true });
const pronto = () => !mudo && ac && ac.state === 'running';

export function tom(f, dur = .15, { tipo = 'sine', vol = .2, ate = f, espera = 0 } = {}) {
  if (!pronto()) return;
  const t = ac.currentTime + espera, o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
}
let chiado;
export function ruido(dur = .2, { freq = 1200, vol = .3, tipo = 'lowpass', ate = freq } = {}) {
  if (!pronto()) return;
  if (!chiado) { chiado = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = chiado; f.type = tipo; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random() * .5); s.stop(t + dur);
}
export const vitoria = () => [523, 659, 784, 1047].forEach((f, i) => tom(f, .3, { tipo: 'triangle', vol: .22, espera: i * .11 }));

// Barra de cima: casa, fase, som e botões extras do jogo.
export function barra(extras = []) {
  const el = document.createElement('div'); el.className = 'barra';
  el.innerHTML = `<a class="bt" id="casa" href="../" aria-label="Voltar aos jogos">${icone('casa')}</a><div class="fase" id="fase"></div>`;
  for (const x of extras) {
    const b = document.createElement('button'); b.className = 'bt'; b.id = x.icone; b.ariaLabel = x.nome; b.innerHTML = icone(x.icone); b.onclick = x.acao; el.append(b);
  }
  const s = document.createElement('button'); s.className = 'bt'; s.id = 'som';
  const pinta = () => { s.innerHTML = icone(mudo ? 'mudo' : 'som'); s.ariaLabel = mudo ? 'Ligar som' : 'Desligar som'; };
  s.onclick = () => { mudo = !mudo; guardar('mudo', mudo); pinta(); }; pinta(); el.append(s);
  document.body.append(el);
  return { fase: n => { el.querySelector('#fase').textContent = 'Fase ' + n; } };
}

export function aviso({ titulo, estrelas, botoes }) {
  document.querySelector('.fundo')?.remove();
  const f = document.createElement('div'); f.className = 'fundo'; f.setAttribute('role', 'dialog');
  f.innerHTML = `<div class="caixa"><h2></h2>${estrelas ? `<div class="estrelas">${[1, 2, 3].map(i => icone('estrela').replace('<svg', `<svg class="${i <= estrelas ? 'on' : ''}"`)).join('')}</div>` : ''}<div class="acoes"></div></div>`;
  f.querySelector('h2').textContent = titulo;
  for (const b of botoes) {
    const e = document.createElement('button'); e.innerHTML = icone(b.icone); e.append(b.texto);
    e.onclick = () => { f.remove(); b.acao(); }; f.querySelector('.acoes').append(e);
  }
  document.body.append(f);
}
export const avisoAberto = () => !!document.querySelector('.fundo');

export const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

addEventListener('contextmenu', e => e.preventDefault());
addEventListener('gesturestart', e => e.preventDefault());
// Guarda tudo no aparelho para funcionar sem internet.
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(new URL('sw.js', import.meta.url)).catch(() => {});
