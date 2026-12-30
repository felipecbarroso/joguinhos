// Sons dos jogos, criados por código imitando como cada objeto vibra: madeira, lata, louça, gota d'água...
// Cada som tem algumas versões um pouco diferentes, para não soar repetido.
export const TAXA = 44100;
const al = (a, b) => a + Math.random() * (b - a);
const faz = s => new Float32Array(Math.ceil(s * TAXA));
// soma vibrações que se apagam: [frequência, força, segundos até sumir]
function vibra(d, modos, ini = 0, ataque = .0015) {
  const o = Math.floor(ini * TAXA);
  for (const [f, a, t] of modos) { if (f > 15000) continue; const w = 6.2832 * f / TAXA, q = Math.exp(-6.9 / (t * TAXA)), fase = al(0, .6); let e = a; const n = Math.min(d.length - o, Math.ceil(t * TAXA * 1.1)); for (let i = 0; i < n; i++) { d[o + i] += Math.sin(w * i + fase) * e * Math.min(1, i / (ataque * TAXA)); e *= q; } }
}
// sopro de ruído filtrado: corte de graves (g) e agudos (a), que pode ir fechando até a2
function sopro(d, ini, t, forca, a, { g = 40, a2 = a, ataque = .001 } = {}) {
  const o = Math.floor(ini * TAXA), n = Math.min(d.length - o, Math.ceil(t * TAXA)); let l1 = 0, l2 = 0, h = 0;
  for (let i = 0; i < n; i++) { const p = i / n, f = a * Math.pow(a2 / a, p), k = 1 - Math.exp(-6.2832 * f / TAXA); l1 += ((Math.random() * 2 - 1) - l1) * k; l2 += (l1 - l2) * k; h += (l2 - h) * (1 - Math.exp(-6.2832 * g / TAXA)); d[o + i] += (l2 - h) * forca * Math.min(1, i / (ataque * TAXA)) * Math.exp(-5 * p) * (1 - p); }
}
// bolha de ar na água: um assobio curtinho que sobe e some
function gota(d, ini, f, t, forca, sobe = .9) {
  const o = Math.floor(ini * TAXA), n = Math.min(d.length - o, Math.ceil(t * TAXA)); let fase = 0;
  for (let i = 0; i < n; i++) { const p = i / n; fase += 6.2832 * f * (1 + sobe * p * p) / TAXA; d[o + i] += Math.sin(fase) * forca * Math.min(1, i / (.002 * TAXA)) * Math.exp(-5.5 * p) * (1 - p); }
}
function pancada(d, ini, f1, f2, t, forca) { const o = Math.floor(ini * TAXA), n = Math.min(d.length - o, Math.ceil(t * TAXA)); let fase = 0; for (let i = 0; i < n; i++) { const p = i / n; fase += 6.2832 * (f2 + (f1 - f2) * Math.exp(-9 * p)) / TAXA; d[o + i] += Math.sin(fase) * forca * Math.min(1, i / (.002 * TAXA)) * Math.exp(-4.5 * p) * (1 - p); } }
const cacos = (d, quantos, ate, f1, f2, t, forca) => { for (let i = 0; i < quantos; i++) { const x = Math.pow(Math.random(), 1.8) * ate, f = al(f1, f2), v = forca * al(.3, 1) * (1 - x / ate * .7); vibra(d, [[f, v, t * al(.5, 1.3)], [f * al(1.5, 1.8), v * .5, t * .6], [f * al(2.3, 2.8), v * .25, t * .35]], x, .0006); } };
const satura = (d, k) => { for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k); };

const PENTA = [0, 2, 4, 7, 9];
export const nota = n => 261.63 * Math.pow(2, (PENTA[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); // dó-ré-mi-sol-lá
function marimba(d, ini, f, forca = 1, longo = 1) { const t = Math.min(1.1, 260 / f + .35) * longo; vibra(d, [[f, forca, t], [f * 1.002, forca * .35, t * .8], [f * 3.93, forca * .2, t * .28], [f * 9.3, forca * .05, t * .1]], ini, .002); sopro(d, ini, .018, forca * .5, 1800, { g: 200 }); }

// volume, quantas versões, e como fazer
export const SONS = {
  marimba: [.42, 1, n => { const d = faz(1.15); marimba(d, 0, nota(n)); return d; }],
  par: [.42, 1, n => { const d = faz(1.3); marimba(d, 0, nota(n)); marimba(d, .085, nota(n + 2), .85); marimba(d, .17, nota(n + 4), .75); return d; }],
  subiu: [.4, 1, () => { const d = faz(1.4); [2, 4, 5, 7].forEach((n, i) => marimba(d, i * .07, nota(n), .7 + i * .1)); return d; }],
  cheio: [.4, 1, () => { const d = faz(1.4); marimba(d, 0, nota(3)); marimba(d, .17, nota(1), .9); return d; }],
  vitoria: [.55, 1, () => { const d = faz(2.6); [0, 2, 3, 5, 7, 8].forEach((n, i) => marimba(d, i * .1, nota(n), .75, 1.3)); for (const n of [5, 7, 8, 10]) marimba(d, .72 + al(0, .02), nota(n), .6, 1.8); for (let i = 0; i < 9; i++) vibra(d, [[nota(15 + Math.floor(al(0, 6))), .07, .5]], .75 + i * .07, .004); return d; }],
  gota: [.36, 5, () => { const d = faz(.22), f = al(480, 640); gota(d, 0, f, .13, 1); gota(d, .028, f * al(1.35, 1.6), .09, .4); sopro(d, 0, .02, .25, 2600, { g: 500 }); return d; }],
  mergulho: [.42, 5, () => { const d = faz(.5), f = al(300, 370); gota(d, .012, f, .2, 1, .7); gota(d, .07, f * al(1.7, 2.1), .11, .45); gota(d, .13, f * al(2.4, 3), .08, .22); sopro(d, 0, .13, .7, 2400, { g: 350, a2: 700, ataque: .004 }); return d; }],
  estouro: [.38, 5, () => { const d = faz(.25), f = al(620, 820); sopro(d, 0, .022, 1.4, 4200, { g: 500, ataque: .0004 }); gota(d, .003, f, .09, .8, 1.5); for (let i = 0; i < 4; i++) sopro(d, al(.02, .1), .012, al(.1, .3), 5000, { g: 1500 }); return d; }],
  soltar: [.3, 4, () => { const d = faz(.2), f = al(330, 390); gota(d, 0, f, .13, 1, -.35); sopro(d, 0, .03, .35, 1300, { g: 150 }); return d; }],
  toc: [.4, 4, () => { const d = faz(.4); for (const [t, v] of [[0, 1], [.1, .7]]) { const f = al(205, 225); vibra(d, [[f, v, .13], [f * 2.62, v * .4, .07], [f * 4.7, v * .15, .04]], t); sopro(d, t, .02, v * .6, 1200); } return d; }],
  madeira: [.34, 6, () => { const d = faz(.3), f = al(230, 360); vibra(d, [[f, 1, .12], [f * 1.83, .55, .08], [f * 2.71, .35, .06], [f * 4.4, .16, .035]]); sopro(d, 0, .035, .9, 1700, { g: 90 }); return d; }],
  lata: [.27, 7, () => { const d = faz(.5), f = al(520, 720); vibra(d, [[f, .7, .16], [f * 1.72, .6, .2], [f * 2.41, .5, .15], [f * 3.37, .32, .13], [f * 4.83, .2, .09], [f * 6.6, .1, .06]].map(([q, a, t]) => [q * al(.97, 1.03), a, t])); sopro(d, 0, .03, 1, 3200, { g: 250 }); return d; }],
  louca: [.75, 4, () => { const d = faz(.75); pancada(d, 0, 260, 150, .09, .7); sopro(d, 0, .09, 1.6, 3800, { g: 300, a2: 1400 }); cacos(d, 15, .38, 1100, 3400, .09, .34); return d; }],
  gelo: [.6, 4, () => { const d = faz(.95); sopro(d, 0, .06, 1.1, 6500, { g: 900, a2: 3000 }); cacos(d, 20, .5, 2100, 5600, .16, .26); return d; }],
  pedra: [.6, 4, () => { const d = faz(.7); pancada(d, 0, 330, 130, .14, .8); sopro(d, 0, .16, 3.4, 1900, { g: 160, a2: 600 }); for (let i = 0; i < 12; i++) { const t = Math.pow(Math.random(), 1.5) * .42 + .03, v = al(.2, .7); sopro(d, t, al(.02, .05), v * 1.6, al(600, 1500), { g: 120 }); vibra(d, [[al(260, 620), v * .22, .04]], t); } return d; }],
  trinca: [.42, 3, () => { const d = faz(.3); pancada(d, 0, 210, 110, .1, .8); sopro(d, 0, .05, 1.8, 2200, { g: 200 }); sopro(d, .035, .03, 1, 3000, { g: 500 }); return d; }],
  canhao: [.6, 3, () => { const d = faz(.95); pancada(d, 0, 175, 62, .45, .9); pancada(d, 0, 430, 170, .2, .8); sopro(d, 0, .09, 3.4, 3200, { g: 180, a2: 900 }); sopro(d, .01, .75, 4, 1700, { g: 150, a2: 260, ataque: .01 }); satura(d, 1.3); return d; }],
  tinta: [.6, 3, () => { const d = faz(.7); pancada(d, 0, 300, 110, .12, .9); sopro(d, 0, .2, 2.6, 1900, { g: 150, a2: 500, ataque: .003 }); for (let i = 0; i < 11; i++) gota(d, .05 + Math.random() * .4, al(380, 1100), al(.04, .1), al(.15, .45), al(-.3, 1)); return d; }],
  vento: [.6, 2, () => { const d = faz(1.9); for (const [t, f] of [[0, 900], [.35, 1300], [.75, 1700], [1.1, 1100]]) sopro(d, t, .8, 1.5, f, { g: 260, a2: f * .5, ataque: .22 }); return d; }],
  magia: [.42, 2, () => { const d = faz(1.7); [3, 5, 6, 8, 10].forEach((n, i) => marimba(d, i * .085, nota(n), .6, 1.4)); for (let i = 0; i < 8; i++) gota(d, .1 + i * .13, al(500, 900), .09, .16, 1); return d; }],
  raio: [.55, 3, () => { const d = faz(.9); pancada(d, 0, 400, 120, .12, .8); for (let i = 0; i < 26; i++) { const t = Math.pow(Math.random(), 1.4) * .7; sopro(d, t, al(.008, .035), al(.8, 2) * (1 - t), al(2200, 6000), { g: 600, ataque: .0005 }); } sopro(d, 0, .5, 1, 1500, { g: 200, a2: 400 }); return d; }],
  suga: [.6, 2, () => { const d = faz(1.25), n = d.length; let fase = 0, l = 0; for (let i = 0; i < n; i++) { const p = i / n, k = .02 + .22 * p * p; l += ((Math.random() * 2 - 1) - l) * k; fase += 6.2832 * (90 + 260 * p * p) / TAXA; d[i] += (l * 1.6 + Math.sin(fase) * .3) * p * p * Math.min(1, (1 - p) * 14); } return d; }],
  fogos: [.62, 3, () => { const d = faz(1.7); pancada(d, 0, 140, 55, .5, .9); pancada(d, 0, 380, 150, .22, .8); sopro(d, 0, .9, 5, 2600, { g: 150, a2: 300, ataque: .003 }); satura(d, 1.2); for (let i = 0; i < 46; i++) { const t = .16 + Math.pow(Math.random(), 1.3) * 1.3; sopro(d, t, al(.006, .02), al(.25, .9) * (1.6 - t), al(2500, 6500), { g: 900, ataque: .0004 }); } return d; }],
};
// deixa o pico em 1 e apaga a pontinha final, para não estalar
export function acaba(d) { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); const n = Math.min(500, d.length); for (let i = 0; i < d.length; i++) d[i] /= m || 1; for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; return d; }

let ac, saida, sala, prontos = {}, ultimo = {}, ligado = true;
export const ligar = v => { ligado = v; };
export function acordar() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      saida = ac.createDynamicsCompressor(); saida.threshold.value = -14; saida.ratio.value = 4; saida.attack.value = .004; saida.release.value = .2;
      const doce = ac.createBiquadFilter(); doce.type = 'highshelf'; doce.frequency.value = 5000; doce.gain.value = -5; saida.connect(doce).connect(ac.destination);
      // um pouquinho de eco de sala, para o som não ficar "seco"
      const e = ac.createBuffer(2, TAXA * .8, TAXA); for (let q = 0; q < 2; q++) { const d = e.getChannelData(q); let l = 0; for (let i = 0; i < d.length; i++) { const p = i / d.length; l += ((Math.random() * 2 - 1) - l) * (.35 - .27 * p); d[i] = l * Math.pow(1 - p, 3.500) * Math.min(1, i / 500); } }
      sala = ac.createConvolver(); sala.buffer = e; const g = ac.createGain(); g.gain.value = .3; sala.connect(g).connect(saida);
    }
    if (ac.state !== 'running') ac.resume();
  } catch {}
}
function pega(nome, n) {
  const [, versoes, cria] = SONS[nome], id = versoes > 1 ? nome + Math.floor(Math.random() * versoes) : nome + (n ?? '');
  if (!prontos[id]) { const d = acaba(cria(n)), b = ac.createBuffer(1, d.length, TAXA); b.getChannelData(0).set(d); prontos[id] = b; } return prontos[id];
}
// Voz gravada (arquivos em voz/). preparar() baixa antes, para a fala sair na hora certa.
const falas = {}; let falando = null;
export function preparar(nomes) { for (const n of nomes) falas[n] ??= fetch(new URL(`voz/${n}.mp3`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); }
// só uma fala por vez; uma de força maior interrompe a menor. Devolve false se não falou.
export function falar(nome, { forca = 0, vol = 1, espera = 0 } = {}) {
  if (!ligado || !ac || ac.state !== 'running' || !falas[nome]) return false;
  if (falando && ac.currentTime < falando.ate) { if (forca <= falando.forca) return false; falando.para?.(); }
  const eu = falando = { forca, ate: ac.currentTime + 1.500 };
  falas[nome].then(async a => {
    if (!a) return; const b = a.duration ? a : await new Promise((ok, erro) => ac.decodeAudioData(a, ok, erro)); falas[nome] = Promise.resolve(b); if (falando !== eu || !ligado) return;
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + espera; s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(saida); s.start(t); eu.ate = t + b.duration;
    eu.para = () => { const q = ac.currentTime; g.gain.setValueAtTime(vol, q); g.gain.linearRampToValueAtTime(0, q + .06); s.stop(q + .08); };
  }).catch(() => {});
  return true;
}
// tocar('gota'), tocar('marimba', { n: 3 }) — n é a nota; vol multiplica o volume; espera em segundos
export function tocar(nome, { n = 0, vol = 1, espera = 0 } = {}) {
  if (!ligado || !ac || ac.state !== 'running') return; const t = ac.currentTime + espera; if (Math.abs(t - (ultimo[nome] ?? -9)) < .03) return; ultimo[nome] = t;
  const s = ac.createBufferSource(), g = ac.createGain(), [v, versoes] = SONS[nome]; s.buffer = pega(nome, n); if (versoes > 1) s.playbackRate.value = al(.94, 1.06);
  g.gain.value = v * vol * (versoes > 1 ? al(.85, 1) : 1); s.connect(g); g.connect(saida); g.connect(sala); s.start(t);
}
