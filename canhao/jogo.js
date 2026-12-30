import * as THREE from 'three';
import RAPIER from 'rapier';
import { barra, aviso, avisoAberto, tocar, elogiar, limparElogio, falar, guardar, lembrar, sorteio } from '../comum.js';
import { fase, EFEITOS } from './fases.js';
import { cenario, tex, TEMAS } from './cenario.js';
import { criarEfeitos, malhaRaio, FESTA } from './efeitos.js';

const topbar = barra([{ icone: 'denovo', nome: 'Recomeçar', acao: () => comecar() }]);
const elBolas = document.getElementById('bolas'), elDica = document.getElementById('dica');
let nivel = lembrar('canhao.fase', 1); topbar.fase(nivel);
await RAPIER.init();
document.getElementById('carrega').remove();

const cv = document.getElementById('c');
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 300);
const ceu = new THREE.HemisphereLight('#fff3dc', '#b98a4e', 2.300); cena.add(ceu);
const sol = new THREE.DirectionalLight('#fff0d0', 2.600); sol.position.set(-5, 12, 8); sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 9, bottom: -4, far: 40 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .03; cena.add(sol);

const mat = (o) => new THREE.MeshStandardMaterial({ roughness: .55, ...o });
const chao = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat({ color: '#f0b65e', roughness: 1 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

const CEL = .6, ALT = .62, TOPO = 1.700;   // tamanho de uma célula e altura da mesa
const M = {
  c: { m: [mat({ map: tex('lata'), roughness: .3, metalness: .25 }), mat({ color: '#dfe6ee', metalness: .5, roughness: .3 }), mat({ color: '#dfe6ee' })], peso: .5, cor: '#ff5a5f' },
  p: { m: [mat({ map: tex('pote') }), mat({ color: '#7d3417' }), mat({ color: '#7d3417' })], peso: .7, cor: '#d9702f', quebra: 1 },
  x: { m: [mat({ map: tex('fogos') }), mat({ color: '#ffd21f' }), mat({ color: '#ffd21f' })], peso: .6, cor: '#ffd21f', quebra: 1 },
  b: { m: mat({ map: tex('caixa') }), peso: .8, cor: '#d9913f' },
  s: { m: mat({ map: tex('pedra'), roughness: .9 }), peso: 1.500, cor: '#8791a8', quebra: 2 },
  g: { m: mat({ map: tex('gelo'), roughness: .1, transparent: true, opacity: .82 }), peso: .8, cor: '#a5e6ff', quebra: 1 },
};
M.d = { m: mat({ map: tex('dourada'), roughness: .25, metalness: .2 }), peso: .5, cor: '#ffd21f' };   // dourada: a que vale nas fases de estrela
M.o = { m: null, peso: .2, cor: '#ffffff', quebra: 1 };   // balão
M.z = { m: null, peso: 1, cor: '#ff4f9a', quebra: 1 };    // pinhata
// caixinhas com efeito: uma pancada e elas abrem
const BRILHA = [];
for (const [l, nome, cor] of [['t', 'tinta', '#ffffff'], ['v', 'vento', '#8fe3d8'], ['a', 'bolhas', '#ff9ae6'], ['e', 'raio', '#ffd21f'], ['i', 'galaxia', '#a45bff']]) { const t = tex(nome), m = mat({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .2, roughness: .35 }); BRILHA.push(m); M[l] = { m, peso: .6, cor, quebra: 1 }; }
{ const m = M.x.m[0]; m.emissiveMap = m.map; m.emissive.set('#ffffff'); BRILHA.push(m); }
const fx = criarEfeitos(cena); cena.add(malhaRaio);
const matTinta = FESTA.map(c => mat({ color: c, roughness: .25 }));
const matMesa = mat({ map: tex('mesa') }), matPe = mat({ color: '#c0392b' });
const geoCil = new THREE.CylinderGeometry(CEL * .47, CEL * .47, ALT * .985, 22), geoPote = new THREE.LatheGeometry([[0, -.5], [.32, -.5], [.44, -.3], [.47, -.05], [.42, .2], [.32, .34], [.4, .42], [.4, .5], [0, .5]].map(([x, y]) => new THREE.Vector2(x * CEL, y * ALT * .985)), 22);
const geoBola = new THREE.SphereGeometry(.34, 24, 16), matBola = mat({ color: '#2a3048', roughness: .25, metalness: .5 }), matBomba = mat({ color: '#e8363f', roughness: .3, emissive: '#ff5a1a', emissiveIntensity: .35 }), geoCaco = new THREE.TetrahedronGeometry(.13);

// ---------- canhão ----------
const canhao = new THREE.Group(), tubo = new THREE.Group(); cena.add(canhao);
{
  const azul = mat({ color: '#e0383f', roughness: .3 }), ouro = mat({ color: '#ffc933', metalness: .4, roughness: .3 }), som = o => { o.castShadow = true; return o; };
  const corpo = som(new THREE.Mesh(new THREE.LatheGeometry([[0, -.75], [.35, -.7], [.56, -.4], [.56, 0], [.45, 1], [.45, 1.200]].map(p => new THREE.Vector2(...p)), 28), azul)); tubo.add(corpo);
  for (const [y, r, g] of [[1.200, .47, .09], [.1, .56, .07], [-.4, .56, .07]]) { const a = som(new THREE.Mesh(new THREE.TorusGeometry(r, g, 12, 28), ouro)); a.rotation.x = Math.PI / 2; a.position.y = y; tubo.add(a); }
  const boca = new THREE.Mesh(new THREE.CircleGeometry(.44, 28), new THREE.MeshBasicMaterial({ color: '#2b0d12' })); boca.rotation.x = -Math.PI / 2; boca.position.y = 1.190; tubo.add(boca);
  canhao.add(tubo);
  for (const x of [-.72, .72]) { const r = som(new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .2, 26), mat({ color: '#2b6fc4' }))); r.rotation.z = Math.PI / 2; r.position.set(x, -.12, 0); canhao.add(r); const e = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .26, 18), ouro); e.rotation.z = Math.PI / 2; e.position.copy(r.position); canhao.add(e); }
}
const BASE = new THREE.Vector3(0, .68, 7.200); canhao.position.copy(BASE);
const mira = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: '#fff', depthTest: false, transparent: true }); mira.add(new THREE.Mesh(new THREE.RingGeometry(.3, .38, 32), m), new THREE.Mesh(new THREE.CircleGeometry(.09, 20), m)); mira.renderOrder = 9; mira.children.forEach(x => x.renderOrder = 9); mira.visible = false; cena.add(mira); }

// ---------- estado ----------
let mundo, fila, pecas, mesas, balas, cacos = [], bolas, maxBolas, T = 0, ultimo, acabou, recuo = 0, treme = 0, mortos = [], ajudas = 0, calmo, magias = [], lento = 0, tf = 0, regra = {}, helice = null, tema = -1, tiro = null, seguidos = 0;
const porCol = new Map();

function corpoDe(x, y, z, w, tipo, giro, mesa) {
  const t = M[tipo], redondo = 'cpx'.includes(tipo);
  const b = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation(giro).setAngularDamping(.4).setLinearDamping(.05).setCanSleep(true));
  const cd = (redondo ? RAPIER.ColliderDesc.cylinder(ALT * .4925, CEL * .47) : RAPIER.ColliderDesc.cuboid(w * CEL * .49, ALT * .4925, CEL * .49));
  const col = mundo.createCollider(cd.setDensity(t.peso).setFriction(.75).setRestitution(.05).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), b);
  const m = new THREE.Mesh(redondo ? (tipo === 'p' ? geoPote : geoCil) : new THREE.BoxGeometry(w * CEL * .98, ALT * .985, CEL * .98), tipo === 'p' ? t.m[0] : t.m);
  m.castShadow = m.receiveShadow = true; cena.add(m);
  const p = { b, m, tipo, mesa, vida: t.quebra || 0, w, fora: false, tFora: 0, v: new THREE.Vector3() }; porCol.set(col.handle, p); pecas.push(p);
}
// balão e pinhata: não caem, seguem um caminho; some só quem leva bolada
const geoBalao = new THREE.SphereGeometry(.44, 22, 16), geoNo = new THREE.ConeGeometry(.09, .13, 10), geoFio = new THREE.CylinderGeometry(.012, .012, .7, 5), matFio = mat({ color: '#fff6e0' });
const matBalao = FESTA.map(c => mat({ color: c, roughness: .18, emissive: c, emissiveIntensity: .18 }));
function solto(tipo, m, forma, vida, onde) {
  const o = onde(0), b = mundo.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(o.x, o.y, o.z));
  const col = mundo.createCollider(forma.setRestitution(.4).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), b);
  m.traverse(q => { q.castShadow = true; }); cena.add(m); const p = { b, m, tipo, vida, w: 1, fixo: true, onde, tFora: 0, v: new THREE.Vector3() }; porCol.set(col.handle, p); pecas.push(p); return p;
}
function balao(i, q) {
  const m = new THREE.Mesh(geoBalao, matBalao[i % matBalao.length]), no = new THREE.Mesh(geoNo, m.material), fio = new THREE.Mesh(geoFio, matFio); m.scale.y = 1.120; no.position.y = -.46; fio.position.y = -.85; m.add(no, fio);
  const { tipo, n, w } = q, col = i % 3 - 1, lin = Math.floor(i / 3), S = Math.sin, C = Math.cos;
  const onde = { onda: t => ({ x: col * 1.500 + S(t * w * 1.400 + lin * 1.600) * .65, y: 2.300 + lin * 1.250, z: 0 }),
    sobe: t => ({ x: (i - (n - 1) / 2) * (4.600 / (n - 1)), y: 3.900 + S(t * w * 1.500 + i * (i % 2 ? .9 : 2.300)) * 1.500, z: i % 2 * .9 - .45 }),
    roda: t => { if (!i) return { x: 0, y: 4, z: 0 }; const a = i / (n - 1) * 6.283 + t * w; return { x: C(a) * 1.900, y: 4 + S(a) * 1.900, z: 0 }; },
    oito: t => { const a = i / n * 6.283 + t * w * .8; return { x: S(a) * 2.100, y: 3.900 + S(a * 2) * 1.400, z: C(a) * .7 }; } }[tipo];
  solto('o', m, RAPIER.ColliderDesc.ball(.46), 1, onde);
}
const matPin = ['#ff4f9a', '#ffd21f', '#36b3ff', '#4cd964'].map(c => mat({ color: c, roughness: .9 })), matOlho = mat({ color: '#2b1230' }), matCorda = mat({ color: '#a5622d' });
function pinata(q) {
  const g = new THREE.Group(), bloco = (w, h, d, x, y, z, k, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), k); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; };
  const corda = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 7, 6), matCorda); corda.position.set(0, 4, 0); g.add(corda);
  if (q.forma === 'estrela') {   // estrela de cinco pontas, em camadas
    for (let k = 0; k < 4; k++) { const e = new THREE.Shape(), R = 1.350 - k * .3; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, u = i % 2 ? R * .52 : R; e[i ? 'lineTo' : 'moveTo'](Math.cos(a) * u, Math.sin(a) * u); }
      const d = .4 + k * .18, m = new THREE.Mesh(new THREE.ExtrudeGeometry(e, { depth: d, bevelEnabled: false }), matPin[(k + (q.cor || 0)) % 4]); m.position.z = -d / 2; g.add(m); }
    for (const x of [-.18, .18]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), matOlho); o.position.set(x, .08, .47); g.add(o); }
  } else {   // burrinho feito de tiras de papel crepom
  for (let i = 0; i < 5; i++) bloco(1.500 - (i % 2) * .05, .19, .78 - (i % 2) * .05, -.1, -.38 + i * .19, 0, matPin[(i + (q.cor || 0)) % 4]);
  for (const x of [-.68, .48]) for (const z of [-.24, .24]) for (let i = 0; i < 3; i++) bloco(.26 - (i % 2) * .03, .2, .26, x, -.6 - i * .19, z, matPin[(i + 2) % 4]);
  for (let i = 0; i < 3; i++) bloco(.42, .2, .46, .62 + i * .08, .52 + i * .19, 0, matPin[(i + 1) % 4]);
  bloco(.72, .24, .5, 1, 1.080, 0, matPin[0]); bloco(.72, .2, .48, 1.010, .87, 0, matPin[1]); bloco(.2, .4, .5, 1.420, .97, 0, matPin[2]);
  for (const z of [-.16, .16]) bloco(.14, .46, .1, .72, 1.400, z, matPin[3], .18); for (const z of [-.26, .26]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 10), matOlho); o.position.set(1.060, 1.120, z); g.add(o); }
  bloco(.12, .5, .12, -.96, .3, 0, matPin[2], -.5);
  }
  const L = 6.200; const p = solto('z', g, RAPIER.ColliderDesc.cuboid(1.050, .95, .45), q.vida, t => { const a = q.a * Math.sin(t * q.w * 1.150); return { x: Math.sin(a) * L, y: 10 - Math.cos(a) * L + (q.sobe || 0) * Math.sin(t * 1.300), z: 0, a }; });
  p.giro = 0; p.max = q.vida;
}
function cataVento(w) {
  const b = mundo.createRigidBody(RAPIER.RigidBodyDesc.kinematicVelocityBased().setTranslation(0, 3.500, 2.300)), g = new THREE.Group();
  for (let i = 0; i < 2; i++) mundo.createCollider(RAPIER.ColliderDesc.cuboid(i ? .2 : 1.600, i ? 1.600 : .2, .06).setRestitution(.4), b);
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.400, .4, .1), matPin[i]); m.position.set(Math.cos(i * Math.PI / 2) * .9, Math.sin(i * Math.PI / 2) * .9, 0); m.rotation.z = i * Math.PI / 2; g.add(m); }
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, .2, 24), matPin[1]); eixo.rotation.x = Math.PI / 2; g.add(eixo); g.children.forEach(m => { m.castShadow = true; }); cena.add(g); b.setAngvel({ x: 0, y: 0, z: w }, true); mesas.push({ b, m: g });
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 3.500, 12), matPe); pe.position.set(0, 1.750, 2.150); pe.castShadow = true; cena.add(pe); helice = pe;
}
const DICAS = { tripla: 'Bola tripla!', gigante: 'Bola gigante!', bomba: 'Bola-bomba!' };
let somaDica;
function dica() {
  const z = pecas.find(p => p.tipo === 'z'), txt = regra.estrelas ? '<b>★</b> Derrube só as douradas!' : regra.baloes ? 'Estoure os balões!' : regra.catavento ? 'Cuidado com o catavento!' : DICAS[regra.bola] || '';
  elDica.innerHTML = z ? '<i></i>'.repeat(z.vida) + '<i class="foi"></i>'.repeat(z.max - z.vida) : txt; elDica.className = z || txt ? 'on' : ''; clearTimeout(somaDica);
  if (!z) somaDica = setTimeout(() => { elDica.className = ''; }, 3500);
}
function comecar(n = nivel) {
  nivel = n; guardar('canhao.fase', n); topbar.fase(n);
  for (const l of [pecas, mesas, balas, cacos]) for (const o of l || []) cena.remove(o.m);
  fx.limpar(); magias = []; lento = 0; tf = 0; tiro = null; seguidos = 0; limparElogio(); if (helice) cena.remove(helice); helice = null;
  { const t = Math.floor((n - 1) / 10) % TEMAS.length; if (t !== tema) { tema = t; pintaTema(); } }
  mundo?.free(); fila?.free(); mundo = new RAPIER.World({ x: 0, y: -11, z: 0 }); mundo.timestep = 1 / 60; mundo.numSolverIterations = 8; fila = new RAPIER.EventQueue(true); porCol.clear();
  pecas = []; mesas = []; balas = []; cacos = []; mortos = []; acabou = false; ultimo = -99; ajudas = 0; calmo = 0;
  mundo.createCollider(RAPIER.ColliderDesc.cuboid(60, .5, 60).setTranslation(0, -.5, 0).setFriction(1));
  const f = regra = fase(n, sorteio); bolas = maxBolas = f.bolas;
  for (const q of f.mesas) {
    const cols = Math.max(...q.d.map(l => l.length)), prof = q.f || 1, w = cols * CEL + .3, z = prof * CEL + .35, x0 = q.x || 0, r = q.gira ? Math.hypot(w, z) / 2 : 0, topo = TOPO + (q.h || 0);
    const recheio = q.d.join('').match(/[cpbsg]/i)[0].toLowerCase(), ida = q.anda && { x: 0, y: 0, w: 1, ...q.anda };
    const g = new THREE.Group(), tampo = new THREE.Mesh(r ? new THREE.CylinderGeometry(r, r, .2, 40) : new THREE.BoxGeometry(w, .2, z), matMesa); tampo.position.y = -.1;
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, topo + .6, 16), matPe); pe.position.y = -.1 - (topo + .6) / 2; const pb = new THREE.Mesh(new THREE.CylinderGeometry(.4, .5, .16, 24), matPe); pb.position.y = -topo + .08;
    g.add(tampo, pe, pb); g.children.forEach(o => { o.castShadow = o.receiveShadow = true; }); g.position.set(x0, topo, 0); cena.add(g);
    const b = mundo.createRigidBody((q.gira || ida ? RAPIER.RigidBodyDesc.kinematicVelocityBased() : RAPIER.RigidBodyDesc.fixed()).setTranslation(x0, topo, 0));
    mundo.createCollider((r ? RAPIER.ColliderDesc.cylinder(.1, r) : RAPIER.ColliderDesc.cuboid(w / 2, .1, z / 2)).setTranslation(0, -.1, 0).setFriction(1), b);
    if (q.gira) b.setAngvel({ x: 0, y: q.gira, z: 0 }, true);
    const mesa = { b, m: g, topo, x0, ida, pb }; mesas.push(mesa);
    q.d.forEach((l, i) => { const y = topo + (q.d.length - 1 - i + .5) * ALT;
      for (let k = 0; k < l.length;) { const ch = l[k]; if (ch === '.') { k++; continue; } let w = 1; if (ch !== ch.toLowerCase()) while (l[k + w] === ch) w++;
        for (let d = 0; d < prof; d++) corpoDe(x0 + (k + w / 2 - l.length / 2) * CEL, y, (d - (prof - 1) / 2) * CEL, w, d < prof - 1 && (EFEITOS + 'd').includes(ch) ? recheio : ch.toLowerCase(), { x: 0, y: 0, z: 0, w: 1 }, mesa); k += w; } });
  }
  for (let i = 0; i < (f.baloes?.n || 0); i++) balao(i, f.baloes);
  if (f.pinata) pinata(f.pinata); if (f.catavento) cataVento(f.catavento);
  pintaBolas(); dica(); sincroniza();
}
function pintaBolas() { elBolas.className = regra.bola || ''; elBolas.innerHTML = Array.from({ length: maxBolas }, (_, i) => `<i class="${i < bolas ? '' : 'foi'}"></i>`).join(''); }

// ---------- mirar e atirar ----------
const raio = new THREE.Raycaster(), alvo = new THREE.Vector3(), V = new THREE.Vector3(); const VEL = 25;
function apontar(x, y) {
  raio.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam);
  const t = raio.intersectObjects(pecas.filter(p => !p.fora).map(p => p.m))[0];
  if (t) alvo.copy(t.point); else { const d = raio.ray.direction, o = raio.ray.origin, k = (.3 - o.z) / d.z; alvo.copy(o).addScaledVector(d, k); alvo.y = Math.max(.3, Math.min(9, alvo.y)); }
  mira.position.copy(alvo); mira.quaternion.copy(cam.quaternion); mirar();
}
function mirar() {
  const o = BASE.clone(), d = alvo.clone().sub(o); const t = d.length() / VEL;
  V.set(d.x / t, d.y / t + 5.500 * t, d.z / t); tubo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V.clone().normalize());
}
function atirar() {
  if (!bolas || acabou || avisoAberto()) return;
  avaliar(); tiro = { n: 0, t: T }; bolas--; pintaBolas(); ultimo = T; recuo = 1; treme = .5; const n = V.clone().normalize(), o = BASE.clone().addScaledVector(n, 1.200);
  // recalcula a partir da boca do canhão para acertar bem onde ela tocou
  const d = alvo.clone().sub(o), t = d.length() / VEL, v = { x: d.x / t, y: d.y / t + 5.500 * t, z: d.z / t };
  const tb = regra.bola, raioB = { gigante: .6, tripla: .25 }[tb] || .34, dens = { gigante: 3.500, tripla: 6 }[tb] || 5;
  for (const g of tb === 'tripla' ? [-.085, 0, .085] : [0]) {   // a tripla sai em leque
    const vx = v.x * Math.cos(g) - v.z * Math.sin(g), vz = v.x * Math.sin(g) + v.z * Math.cos(g);
    const b = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(o.x + g * 6, o.y, o.z).setLinvel(vx, v.y, vz).setCcdEnabled(true));
    const col = mundo.createCollider(RAPIER.ColliderDesc.ball(raioB).setDensity(dens).setRestitution(.2).setFriction(.5).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), b);
    const m = new THREE.Mesh(geoBola, tb === 'bomba' ? matBomba : matBola); m.scale.setScalar(raioB / .34); m.castShadow = true; cena.add(m); const p = { b, m, bala: true, bomba: tb === 'bomba', t: 0, v: new THREE.Vector3(vx, v.y, vz) }; porCol.set(col.handle, p); balas.push(p);
  }
  tocar('canhao'); for (let i = 0; i < 9; i++) caco(o, '#ffffff', 2.500, n);
}
// elogio de cada tiro: conforme quantas peças ele derrubou; acertos seguidos empolgam mais
function avaliar() {
  if (!tiro) return; const { n } = tiro; tiro = null; if (!n) { seguidos = 0; return; } seguidos++;
  const base = n >= 14 ? 4 : n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0; elogiar(Math.min(4, Math.max(base, Math.floor(seguidos / 2))), { vezes: n, y: innerHeight * .2 });
}
let toque = false;
cv.addEventListener('pointerdown', e => { if (avisoAberto() || acabou || !bolas) return; toque = true; apontar(e.clientX, e.clientY); mira.visible = true; });
cv.addEventListener('pointermove', e => { if (toque) apontar(e.clientX, e.clientY); });
cv.addEventListener('pointerup', e => { if (!toque) return; toque = false; mira.visible = false; apontar(e.clientX, e.clientY); atirar(); });
cv.addEventListener('pointercancel', () => { toque = false; mira.visible = false; });

// ---------- quebrar ----------
const mats = {};
function caco(p, cor, f = 4, dir) {
  if (cacos.length > 170) return; const m = new THREE.Mesh(geoCaco, mats[cor] ??= mat({ color: cor })); m.position.set(p.x + (Math.random() - .5) * .4, p.y + (Math.random() - .5) * .4, p.z + (Math.random() - .5) * .4);
  m.scale.setScalar(.5 + Math.random()); cena.add(m); cacos.push({ m, t: .7 + Math.random() * .5, v: new THREE.Vector3((Math.random() - .5) * f, Math.random() * f, (Math.random() - .3) * f).addScaledVector(dir || V.clone().normalize(), dir ? 3 : 2) });
}
function tirar(p) { if (p.morta) return; p.morta = true; const c = p.b.collider(0); if (c) porCol.delete(c.handle); mundo.removeRigidBody(p.b); cena.remove(p.m); }
function quebrar(p) {
  if (p.morta) return; const o = p.m.position.clone(); if (tiro && !p.fora) tiro.n++; tirar(p);
  for (let i = 0; i < 8 + p.w * 3; i++) caco(o, M[p.tipo].cor, 5);
  tocar({ g: 'gelo', s: 'pedra', p: 'louca', x: 'fogos', t: 'tinta', v: 'vento', a: 'magia', e: 'raio', i: 'suga', o: 'estouro', z: 'fogos' }[p.tipo]);
  magica(p.tipo, o);
  if (p.tipo === 'x') explosao(o);
  if (p.tipo === 'o') fx.papel(o, 12, 4);
  if (p.tipo === 'z') { treme = 1.500; lento = .5; fx.fogos(o); fx.papel(o, 90, 9); fx.estrelas(o, 60, 9); for (let i = 0; i < 70; i++) caco(o, FESTA[i % FESTA.length], 11); dica(); }
}
function explosao(o) {
  {
    treme = 1.500; lento = .3; fx.fogos(o);
    for (const q of [...pecas]) if (!q.morta && !q.fixo) { const d = q.m.position.clone().sub(o), r = d.length(); if (r > 2.300) continue; if (M[q.tipo].quebra && r < 1.200) mortos.push(q); else { const k = q.b.mass() * 9 * (1 - r / 2.600); d.normalize(); q.b.applyImpulse({ x: d.x * k, y: (d.y + .5) * k, z: (d.z - .5) * k }, true); } }
  }
}
// ---------- caixinhas com efeito ----------
const perto = (o, r) => pecas.filter(p => !p.morta && !p.fora).map(p => ({ p, d: p.m.position.distanceTo(o) })).filter(q => q.d < r).sort((a, b) => a.d - b.d);
const empurra = (p, x, y, z) => { const k = p.b.mass(); p.b.applyImpulse({ x: x * k, y: y * k, z: z * k }, true); };
const fuja = (p, o, f, sobe = .4) => { const d = p.m.position.clone().sub(o); d.z -= .25; d.normalize(); empurra(p, d.x * f, (Math.max(0, d.y) + sobe) * f, d.z * f); };
function magica(tipo, o) {
  if (tipo === 't') { treme = .8; fx.tinta(o); perto(o, 2.600).forEach(({ p, d }, i) => { if (!M[p.tipo].quebra || 'psg'.includes(p.tipo)) p.m.material = matTinta[i % matTinta.length]; fuja(p, o, 6.500 * (1 - d / 3.400)); }); }
  if (tipo === 'v') magias.push({ tipo, o, t: 0, dur: 1.700 });
  if (tipo === 'a') { fx.flutua(o); magias.push({ tipo, o, t: 0, dur: 2, l: perto(o, 2.200).map(({ p }) => { p.b.setGravityScale(0, true); return { p, b: fx.bolhaEm(p.m, .5 + (p.w - 1) * .29), v: new THREE.Vector3((p.m.position.x - o.x) * .45 + Math.random() * .4 - .2, 1 + Math.random() * .7, Math.random() * .3) }; }) }); }
  if (tipo === 'e') { treme = .8; fx.flash(o, '#7fc0ff', 3); fx.faiscas(o); const l = [], livres = perto(o, 4).map(q => q.p); let de = o; while (livres.length && l.length < 8) { livres.sort((a, b) => a.m.position.distanceTo(de) - b.m.position.distanceTo(de)); const p = livres.shift(); if (p.m.position.distanceTo(de) > 2) break; l.push(p); de = p.m.position; } magias.push({ tipo, o, t: 0, dur: 1, l, de: o.clone(), n: 0 }); }
  if (tipo === 'i') { fx.galaxia(o, 1.100); magias.push({ tipo, o, t: 0, dur: 1.100 }); }
}
function passoMagias(dt) {
  for (const g of magias) {
    g.t += dt; const fim = g.t >= g.dur, k = g.t / g.dur;
    if (g.tipo === 'v') {
      fx.vento(g.o, k, T);
      for (const p of pecas) { if (p.morta || p.fora) continue; const q = p.m.position, x = q.x - g.o.x, z = q.z - g.o.z, r = Math.hypot(x, z) || .01; if (r > 1.900) continue; const v = p.v, f = Math.min(1, k * 5);
        empurra(p, (-z / r * 5 - x * 1.500 - v.x) * .12 * f, ((q.y < 5 ? 2.600 : 0) - v.y) * .12 * f + .16 * f, (x / r * 5 - z * 1.500 - v.z) * .12 * f); if (fim) fuja(p, g.o, 6, .2); }
      if (fim) { const c = new THREE.Vector3(g.o.x, 3.600, g.o.z); fx.anel(c, '#c8fff5', 3, .5); fx.papel(c, 40, 7); }
    } else if (g.tipo === 'a') {
      for (const q of g.l) { if (q.feito) continue; const { p } = q; if (p.morta) { q.feito = true; fx.furaBolha(q.b); continue; }
        if (g.t > g.dur - .5 + (q.v.y - 1) * .7) { q.feito = true; fx.furaBolha(q.b); p.b.setGravityScale(1, true); fuja(p, g.o, 3.500, 0); tocar('estouro', { vol: .7 }); continue; }
        const v = p.v; empurra(p, (q.v.x - v.x) * .1, (q.v.y - v.y) * .1, (q.v.z - v.z) * .1); }
    } else if (g.tipo === 'e') {
      while (g.n < g.l.length && g.t > .06 + g.n * .09) { const p = g.l[g.n++]; if (p.morta) continue; const b = p.m.position.clone(); fx.raio(g.de, b); g.de = b; if (M[p.tipo].quebra) mortos.push(p); else { fuja(p, g.o, 6, .5); p.b.applyTorqueImpulse({ x: .02, y: 0, z: .03 }, true); } }
    } else if (g.tipo === 'i') {
      for (const { p, d } of perto(g.o, 2.900)) { const c = g.o.clone().sub(p.m.position).normalize(); if (!fim) { const v = p.v, f = d > .75 ? 5 : 0; empurra(p, (c.x * f - c.y * 2 - v.x) * .1, (c.y * f + c.x * 2 - v.y) * .1 + .18, (c.z * f - v.z) * .1); } else fuja(p, g.o, 9, .35); }
      if (fim) { treme = 1.300; lento = .25; tocar('pedra', { vol: .6 }); fx.flash(g.o, '#c58bff', 7); fx.anel(g.o, '#e6b8ff', 3.200, .5); fx.anel(g.o, '#7fc8ff', 2.300, .65); fx.estrelas(g.o, 90, 10, ['#ff9af0', '#8ad4ff', '#c58bff', '#fff0a0'], .65); }
    }
    if (fim && !(g.tipo === 'a' && g.l.some(q => !q.feito) && g.t < g.dur + 1) && !(g.tipo === 'e' && g.n < g.l.length)) g.fim = true;
  }
  magias = magias.filter(g => !g.fim);
}
function passo() {
  const dt = 1 / 60; T += dt; tf += dt;
  for (const q of mesas) if (q.ida) { const t = q.b.translation(), s = Math.sin(tf * q.ida.w) * Math.min(1, tf / 2); q.b.setLinvel({ x: (q.x0 + q.ida.x * s - t.x) / dt, y: (q.topo + q.ida.y * s - t.y) / dt, z: 0 }, true); }   // começa devagar para não derrubar nada
  for (const p of pecas) if (p.fixo) { const o = p.onde(tf); p.b.setNextKinematicTranslation(o); if (p.tipo === 'z') { p.giro *= .97; p.b.setNextKinematicRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(tf * 9) * p.giro * .7 - .25, o.a))); } }
  fx.passo(dt); passoMagias(dt);
  for (const p of pecas) { const v = p.b.linvel(); p.v.set(v.x, v.y, v.z); } for (const p of balas) { const v = p.b.linvel(); p.v.set(v.x, v.y, v.z); p.furou = false; }
  mundo.step(fila);
  fila.drainCollisionEvents((h1, h2, comecou) => {
    if (!comecou || ultimo < 0) return; const a = porCol.get(h1), b = porCol.get(h2);
    const vel = a && b ? a.v.distanceTo(b.v) : (a || b)?.v.length() || 0;
    for (const [p, o] of [[a, b], [b, a]]) if (p?.bomba && !o?.bala) p.boom = true;
    for (const [p, o] of [[a, b], [b, a]]) if (p && !p.bala) {
      const forte = o?.bala ? vel > 4 : vel > 5.500; if (!forte) continue;
      if (p.vida && !(p.bateu > T - .15)) { p.bateu = T; if (--p.vida <= 0) { mortos.push(p); if (o?.bala) o.furou = true; } else if (p.tipo === 'z') { if (tiro) tiro.n++; p.giro = 1; treme = .7; tocar('louca'); tocar('subiu', { n: p.max - p.vida }); fx.papel(p.m.position, 26, 6); fx.estrelas(p.m.position, 14, 6); for (let i = 0; i < 12; i++) caco(p.m.position, FESTA[i % FESTA.length], 7); dica(); } else tocar('trinca'); }
      else if (!p.vida && T - (p.som || 0) > .12) { p.som = T; tocar(p.tipo === 'c' ? 'lata' : 'madeira', { vol: Math.min(1, .35 + vel / 16) }); }
    }
  });
  for (const p of balas) if (p.furou) p.b.setLinvel({ x: p.v.x * .8, y: p.v.y * .8, z: p.v.z * .8 }, true);
  for (const p of balas) if (p.boom && !p.morta) { const t = p.b.translation(), o = new THREE.Vector3(t.x, t.y, t.z); tirar(p); tocar('fogos'); explosao(o); }
  while (mortos.length) quebrar(mortos.shift());
  let mexe = false;
  for (const p of pecas) if (!p.morta && !p.fixo) { const y = p.b.translation().y; if (!p.fora && y < p.mesa.b.translation().y - .15) { p.fora = true; if (tiro) tiro.n++; } if (p.fora && (p.tFora += dt) > 2.200) { caco(p.m.position, '#ffffff', 2); tirar(p); } else if (!p.fora && p.v.lengthSq() > .6) mexe = true; }
  pecas = pecas.filter(p => !p.morta); for (const b of balas) if (!b.morta && ((b.t += dt) > 4 || b.b.translation().z < -25)) tirar(b); balas = balas.filter(b => !b.morta);
  if (tiro && ((T - tiro.t > 1.300 && !magias.length) || T - tiro.t > 3)) avaliar();
  calmo = mexe || magias.length ? 0 : calmo + dt;
  if (!acabou) {
    if (!pecas.some(p => !p.fora && (!regra.estrelas || p.tipo === 'd'))) { acabou = true; avaliar(); tocar('vitoria', { espera: .4 }); const n = nivel, s = ajudas ? 1 : bolas >= 2 ? 3 : bolas >= 1 ? 2 : 1; guardar('canhao.fase', n + 1); for (let i = 0; i < 70; i++) caco({ x: (Math.random() - .5) * 5, y: 5 + Math.random() * 2, z: 1 }, ['#ff4f6d', '#ffd21f', '#36b3ff', '#4cd964'][i % 4], 5);
      setTimeout(() => acabou && nivel === n && (falar('you-did-it', { forca: 9, espera: .15 }), true) && aviso({ titulo: 'Muito bem!', estrelas: s, botoes: [{ icone: 'ir', texto: 'Próxima', acao: () => comecar(n + 1) }, { icone: 'denovo', texto: 'De novo', acao: () => comecar(n) }] }), 900); }
    else if (!bolas && T - ultimo > 2.500 && (calmo > .6 || T - ultimo > 7)) aviso({ titulo: 'Quase!', botoes: [{ icone: 'mais', texto: 'Mais 3 bolas', acao: () => { ajudas++; bolas = maxBolas = 3; pintaBolas(); } }, { icone: 'denovo', texto: 'De novo', acao: () => comecar() }] });
  }
  for (const c of cacos) { c.t -= dt; c.v.y -= 11 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += dt * 9; c.m.rotation.y += dt * 7; if (c.m.position.y < .05) { c.m.position.y = .05; c.v.set(0, 0, 0); } if (c.t < .25) c.m.scale.multiplyScalar(.86); if (c.t <= 0) cena.remove(c.m); } cacos = cacos.filter(c => c.t > 0);
  recuo *= .86; treme *= .88;
}
function sincroniza() { for (const l of [pecas, balas, mesas]) for (const p of l) { const t = p.b.translation(), r = p.b.rotation(); p.m.position.set(t.x, t.y, t.z); p.m.quaternion.set(r.x, r.y, r.z, r.w); if (p.ida) p.pb.position.y = .08 - t.y; } }

const POS = new THREE.Vector3(0, 4.700, 13.200), OLHA = new THREE.Vector3(0, 2.700, 0);
function medir() {
  const a = innerWidth / innerHeight; ren.setSize(innerWidth, innerHeight, false); cam.aspect = a;
  const dist = 13.300, meiaL = 2.750; cam.fov = Math.max(44, 2 * Math.atan(meiaL / dist / a) * 180 / Math.PI); cam.position.copy(POS); cam.lookAt(OLHA); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); pintaTema();
}
function pintaTema() {   // a cada 10 fases a festa muda de lugar
  const t = TEMAS[Math.max(0, tema)]; chao.material.color.set(t.chao); sol.color.set(t.sol); sol.intensity = t.forca; ceu.color.set(t.luz); ceu.intensity = t.brilho;
  const hor = new THREE.Vector3(0, 0, -135).project(cam); cena.background?.dispose?.(); cena.background = cenario(innerWidth, innerHeight, (1 - hor.y) / 2, t);
}
function desenhar() {
  sincroniza(); fx.desenhar(cv.height / (2 * Math.tan(cam.fov * Math.PI / 360))); BRILHA.forEach((m, i) => { m.emissiveIntensity = .22 + Math.sin(performance.now() / 260 + i * 1.300) * .16; }); tubo.position.copy(V).normalize().multiplyScalar(-.35 * recuo);
  cam.position.set(POS.x + Math.sin(T * 70) * treme * .07, POS.y + Math.cos(T * 60) * treme * .07, POS.z); mira.scale.setScalar(1 + Math.sin(performance.now() / 120) * .08); ren.render(cena, cam);
}
addEventListener('resize', medir); medir(); comecar(); alvo.set(0, 3, 0); mirar();
let ant = 0, sobra = 0;
function quadro(t) { const d = Math.min(.05, (t - ant) / 1000 || 0); lento = Math.max(0, lento - d); sobra += lento > 0 ? d * .35 : d; ant = t; // câmera lenta no estouro
  while (sobra >= 1 / 60) { sobra -= 1 / 60; if (!avisoAberto()) passo(); } desenhar(); requestAnimationFrame(quadro); }
requestAnimationFrame(quadro);
// usado só para testar
window.jogo = { passo, desenhar, comecar, atira(x, y, z) { alvo.set(x, y, z); mirar(); atirar(); }, quebrar: p => mortos.push(p), estado: () => ({ nivel, bolas, acabou, pecas, balas, magias, fx, desenhos: ren.info.render.calls }) };
