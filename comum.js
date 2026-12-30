// Coisas que todos os jogos usam: som, progresso salvo, botões e avisos.
import { tocar, ligar, acordar, falar, preparar } from './som.js';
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

let mudo = lembrar('mudo', false); ligar(!mudo);
for (const e of ['pointerdown', 'touchend', 'click']) addEventListener(e, acordar, { capture: true, passive: true });
export { tocar, falar, preparar };

// Barra de cima: casa, fase, som e botões extras do jogo.
export function barra(extras = []) {
  const el = document.createElement('div'); el.className = 'barra';
  el.innerHTML = `<a class="bt" id="casa" href="../" aria-label="Voltar aos jogos">${icone('casa')}</a><div class="fase" id="fase"></div>`;
  for (const x of extras) {
    const b = document.createElement('button'); b.className = 'bt'; b.id = x.icone; b.ariaLabel = x.nome; b.innerHTML = icone(x.icone); b.onclick = x.acao; el.append(b);
  }
  const s = document.createElement('button'); s.className = 'bt'; s.id = 'som';
  const pinta = () => { s.innerHTML = icone(mudo ? 'mudo' : 'som'); s.ariaLabel = mudo ? 'Ligar som' : 'Desligar som'; };
  s.onclick = () => { mudo = !mudo; ligar(!mudo); guardar('mudo', mudo); pinta(); tocar('gota'); }; pinta(); el.append(s);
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
    e.onclick = () => { f.remove(); tocar('gota'); b.acao(); }; f.querySelector('.acoes').append(e);
  }
  document.body.append(f);
}
// Elogio em letras grandes, igual em todos os jogos. n: 0 (bom) a 4 (inacreditável); vezes: mostra "x3"; y: altura na tela.
const ELOGIOS = [['Nice', 'Good', 'Yay'], ['Great', 'Sweet', 'Super'], ['Awesome', 'Wonderful', 'Fantastic'], ['Amazing', 'Incredible'], ['Unbelievable']];
const arquivoDaFala = t => t.toLowerCase().replaceAll(' ', '-');
if (/\/(peixes|canhao|juntar)\//.test(location.pathname)) preparar([...ELOGIOS.flat(), 'You did it'].map(arquivoDaFala)); // falas gravadas com o Kokoro (voz artificial, licença Apache 2.0)
// É para ser raro: os jogos só chamam em jogada boa de verdade, e aqui há um intervalo mínimo (menor para o elogio máximo).
let ultimoElogio = '', quando = -1e9;
export function elogiar(n, { vezes = 0, y = innerHeight * .3 } = {}) {
  const agora = performance.now(); if (agora - quando < (n === 4 ? 30000 : 45000)) return; quando = agora;
  const l = ELOGIOS[n].filter(t => t !== ultimoElogio || ELOGIOS[n].length === 1), txt = ultimoElogio = l[Math.floor(Math.random() * l.length)];
  limparElogio(); const e = document.createElement('div'); e.className = 'elogio e' + n; e.style.top = y + 'px'; e.style.fontSize = Math.min(38 + n * 6, innerWidth * 1.450 / (txt.length + 1)) + 'px';
  for (const [t, c] of [[txt + '!', 'txt'], ...(vezes > 1 ? [['x' + vezes, 'vezes']] : [])]) { const q = document.createElement('div'); q.className = c; q.dataset.t = t; q.textContent = t; e.append(q); }
  document.body.append(e); setTimeout(() => e.remove(), 1300); falar(arquivoDaFala(txt), { forca: n, espera: .12 }); return txt;
}
// "You did it!" de vez em quando, não em toda vitória
export function venceu(espera) { if (performance.now() - quando > 25000 && Math.random() < .4) { quando = performance.now(); falar('you-did-it', { forca: 9, espera }); } }
export const limparElogio = () => document.querySelector('.elogio')?.remove();
export const avisoAberto = () => !!document.querySelector('.fundo');

export const sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

addEventListener('contextmenu', e => e.preventDefault());
addEventListener('gesturestart', e => e.preventDefault());
// Guarda tudo no aparelho para funcionar sem internet.
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(new URL('sw.js', import.meta.url)).catch(() => {});
