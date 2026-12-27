import * as THREE from 'three';
import RAPIER from 'rapier';
import { barra, aviso, avisoAberto, tom, ruido, vitoria, guardar, lembrar, sorteio } from '../comum.js';
import { fase } from './fases.js';
import { cenario, tex } from './cenario.js';

const topbar = barra([{ icone: 'denovo', nome: 'Recomeçar', acao: () => comecar() }]);
const elBolas = document.getElementById('bolas');
let nivel = lembrar('canhao.fase', 1); topbar.fase(nivel);
await RAPIER.init();
document.getElementById('carrega').remove();

const cv = document.getElementById('c');
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .1, 300);
cena.add(new THREE.HemisphereLight('#fff3dc', '#b98a4e', 2.300));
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
const matMesa = mat({ map: tex('mesa') }), matPe = mat({ color: '#c0392b' });
const geoCil = new THREE.CylinderGeometry(CEL * .47, CEL * .47, ALT * .985, 22), geoPote = new THREE.LatheGeometry([[0, -.5], [.32, -.5], [.44, -.3], [.47, -.05], [.42, .2], [.32, .34], [.4, .42], [.4, .5], [0, .5]].map(([x, y]) => new THREE.Vector2(x * CEL, y * ALT * .985)), 22);
const geoBola = new THREE.SphereGeometry(.34, 24, 16), matBola = mat({ color: '#2a3048', roughness: .25, metalness: .5 }), geoCaco = new THREE.TetrahedronGeometry(.13);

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
let mundo, fila, pecas, mesas, balas, cacos = [], bolas, maxBolas, T = 0, ultimo, acabou, recuo = 0, treme = 0, mortos = [], ajudas = 0, calmo;
const porCol = new Map();

function corpoDe(x, y, z, w, tipo, giro) {
  const t = M[tipo], redondo = 'cpx'.includes(tipo);
  const b = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation(giro).setAngularDamping(.4).setLinearDamping(.05).setCanSleep(true));
  const cd = (redondo ? RAPIER.ColliderDesc.cylinder(ALT * .4925, CEL * .47) : RAPIER.ColliderDesc.cuboid(w * CEL * .49, ALT * .4925, CEL * .49));
  const col = mundo.createCollider(cd.setDensity(t.peso).setFriction(.75).setRestitution(.05).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), b);
  const m = new THREE.Mesh(redondo ? (tipo === 'p' ? geoPote : geoCil) : new THREE.BoxGeometry(w * CEL * .98, ALT * .985, CEL * .98), tipo === 'p' ? t.m[0] : t.m);
  m.castShadow = m.receiveShadow = true; cena.add(m);
  const p = { b, m, tipo, vida: t.quebra || 0, w, fora: false, tFora: 0, v: new THREE.Vector3() }; porCol.set(col.handle, p); pecas.push(p);
}
function comecar(n = nivel) {
  nivel = n; guardar('canhao.fase', n); topbar.fase(n);
  for (const l of [pecas, mesas, balas, cacos]) for (const o of l || []) cena.remove(o.m);
  mundo?.free(); fila?.free(); mundo = new RAPIER.World({ x: 0, y: -11, z: 0 }); mundo.timestep = 1 / 60; mundo.numSolverIterations = 8; fila = new RAPIER.EventQueue(true); porCol.clear();
  pecas = []; mesas = []; balas = []; cacos = []; mortos = []; acabou = false; ultimo = -99; ajudas = 0; calmo = 0;
  mundo.createCollider(RAPIER.ColliderDesc.cuboid(60, .5, 60).setTranslation(0, -.5, 0).setFriction(1));
  const f = fase(n, sorteio(n * 131)); bolas = maxBolas = f.bolas;
  for (const q of f.mesas) {
    const cols = Math.max(...q.d.map(l => l.length)), prof = q.f || 1, w = cols * CEL + .3, z = prof * CEL + .35, x0 = q.x || 0, r = q.gira ? Math.hypot(w, z) / 2 : 0;
    const g = new THREE.Group(), tampo = new THREE.Mesh(r ? new THREE.CylinderGeometry(r, r, .2, 40) : new THREE.BoxGeometry(w, .2, z), matMesa); tampo.position.y = -.1;
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, TOPO - .2, 16), matPe); pe.position.y = -.1 - TOPO / 2; const pb = new THREE.Mesh(new THREE.CylinderGeometry(.4, .5, .16, 24), matPe); pb.position.y = -TOPO + .08;
    g.add(tampo, pe, pb); g.children.forEach(o => { o.castShadow = o.receiveShadow = true; }); g.position.set(x0, TOPO, 0); cena.add(g);
    const b = mundo.createRigidBody((q.gira ? RAPIER.RigidBodyDesc.kinematicVelocityBased() : RAPIER.RigidBodyDesc.fixed()).setTranslation(x0, TOPO, 0));
    mundo.createCollider((r ? RAPIER.ColliderDesc.cylinder(.1, r) : RAPIER.ColliderDesc.cuboid(w / 2, .1, z / 2)).setTranslation(0, -.1, 0).setFriction(1), b);
    if (q.gira) b.setAngvel({ x: 0, y: q.gira, z: 0 }, true);
    mesas.push({ b, m: g });
    q.d.forEach((l, i) => { const y = TOPO + (q.d.length - 1 - i + .5) * ALT;
      for (let k = 0; k < l.length;) { const ch = l[k]; if (ch === '.') { k++; continue; } let w = 1; if (ch !== ch.toLowerCase()) while (l[k + w] === ch) w++;
        for (let d = 0; d < prof; d++) corpoDe(x0 + (k + w / 2 - l.length / 2) * CEL, y, (d - (prof - 1) / 2) * CEL, w, ch.toLowerCase(), { x: 0, y: 0, z: 0, w: 1 }); k += w; } });
  }
  pintaBolas(); sincroniza();
}
function pintaBolas() { elBolas.innerHTML = Array.from({ length: maxBolas }, (_, i) => `<i class="${i < bolas ? '' : 'foi'}"></i>`).join(''); }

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
  bolas--; pintaBolas(); ultimo = T; recuo = 1; treme = .5; const n = V.clone().normalize(), o = BASE.clone().addScaledVector(n, 1.200);
  // recalcula a partir da boca do canhão para acertar bem onde ela tocou
  const d = alvo.clone().sub(o), t = d.length() / VEL, v = { x: d.x / t, y: d.y / t + 5.500 * t, z: d.z / t };
  const b = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(o.x, o.y, o.z).setLinvel(v.x, v.y, v.z).setCcdEnabled(true));
  const col = mundo.createCollider(RAPIER.ColliderDesc.ball(.34).setDensity(5).setRestitution(.2).setFriction(.5).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), b);
  const m = new THREE.Mesh(geoBola, matBola); m.castShadow = true; cena.add(m); const p = { b, m, bala: true, t: 0, v: new THREE.Vector3(v.x, v.y, v.z) }; porCol.set(col.handle, p); balas.push(p);
  tom(150, .3, { ate: 45, vol: .5 }); ruido(.25, { freq: 900, ate: 150, vol: .4 }); for (let i = 0; i < 9; i++) caco(o, '#ffffff', 2.500, n);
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
  if (p.morta) return; const o = p.m.position.clone(); tirar(p);
  for (let i = 0; i < 8 + p.w * 3; i++) caco(o, M[p.tipo].cor, 5);
  if (p.tipo === 'g') { tom(1900, .25, { ate: 2900, vol: .12, tipo: 'triangle' }); ruido(.25, { freq: 5000, tipo: 'highpass', vol: .25 }); }
  else if (p.tipo !== 'x') { ruido(.16, { freq: p.tipo === 's' ? 500 : 1800, vol: .35 }); tom(p.tipo === 's' ? 110 : 330, .12, { ate: 80, vol: .25, tipo: 'triangle' }); }
  if (p.tipo === 'x') {
    treme = 1.300; tom(110, .5, { ate: 30, vol: .6 }); ruido(.6, { freq: 2200, ate: 120, vol: .55 }); [900, 1300, 1700].forEach((f, i) => tom(f, .2, { ate: f * 1.500, vol: .08, espera: .1 + i * .07 }));
    for (let i = 0; i < 45; i++) caco(o, ['#ff4f6d', '#ffd21f', '#36b3ff', '#4cd964', '#ffffff'][i % 5], 13);
    for (const q of [...pecas]) if (!q.morta && q !== p) { const d = q.m.position.clone().sub(o), r = d.length(); if (r > 2.300) continue; if (M[q.tipo].quebra && r < 1.200) mortos.push(q); else { const k = q.b.mass() * 9 * (1 - r / 2.600); d.normalize(); q.b.applyImpulse({ x: d.x * k, y: (d.y + .5) * k, z: (d.z - .5) * k }, true); } }
  }
}
function passo() {
  const dt = 1 / 60; T += dt;
  for (const p of pecas) { const v = p.b.linvel(); p.v.set(v.x, v.y, v.z); } for (const p of balas) { const v = p.b.linvel(); p.v.set(v.x, v.y, v.z); p.furou = false; }
  mundo.step(fila);
  fila.drainCollisionEvents((h1, h2, comecou) => {
    if (!comecou || ultimo < 0) return; const a = porCol.get(h1), b = porCol.get(h2);
    const vel = a && b ? a.v.distanceTo(b.v) : (a || b)?.v.length() || 0;
    for (const [p, o] of [[a, b], [b, a]]) if (p && !p.bala) {
      const forte = o?.bala ? vel > 4 : vel > 5.500; if (!forte) continue;
      if (p.vida && !(p.bateu > T - .15)) { p.bateu = T; if (--p.vida <= 0) { mortos.push(p); if (o?.bala) o.furou = true; } else ruido(.1, { freq: 700, vol: .3 }); }
      else if (!p.vida && T - (p.som || 0) > .12) { p.som = T; p.tipo === 'c' ? tom(700 + Math.random() * 700, .1, { tipo: 'square', vol: .05 }) : tom(170 + Math.random() * 90, .09, { tipo: 'triangle', vol: .22 }); }
    }
  });
  for (const p of balas) if (p.furou) p.b.setLinvel({ x: p.v.x * .8, y: p.v.y * .8, z: p.v.z * .8 }, true);
  while (mortos.length) quebrar(mortos.shift());
  let mexe = false;
  for (const p of pecas) if (!p.morta) { const y = p.b.translation().y; if (!p.fora && y < TOPO - .15) p.fora = true; if (p.fora && (p.tFora += dt) > 2.200) { caco(p.m.position, '#ffffff', 2); tirar(p); } else if (!p.fora && p.v.lengthSq() > .6) mexe = true; }
  pecas = pecas.filter(p => !p.morta); for (const b of balas) if ((b.t += dt) > 4 || b.b.translation().z < -25) tirar(b); balas = balas.filter(b => !b.morta);
  calmo = mexe ? 0 : calmo + dt;
  if (!acabou) {
    if (!pecas.some(p => !p.fora)) { acabou = true; vitoria(); const n = nivel, s = ajudas ? 1 : bolas >= 2 ? 3 : bolas >= 1 ? 2 : 1; guardar('canhao.fase', n + 1); for (let i = 0; i < 70; i++) caco({ x: (Math.random() - .5) * 5, y: 5 + Math.random() * 2, z: 1 }, ['#ff4f6d', '#ffd21f', '#36b3ff', '#4cd964'][i % 4], 5);
      setTimeout(() => aviso({ titulo: 'Muito bem!', estrelas: s, botoes: [{ icone: 'ir', texto: 'Próxima', acao: () => comecar(n + 1) }, { icone: 'denovo', texto: 'De novo', acao: () => comecar(n) }] }), 900); }
    else if (!bolas && T - ultimo > 2.500 && (calmo > .6 || T - ultimo > 7)) aviso({ titulo: 'Quase!', botoes: [{ icone: 'mais', texto: 'Mais 3 bolas', acao: () => { ajudas++; bolas = maxBolas = 3; pintaBolas(); } }, { icone: 'denovo', texto: 'De novo', acao: () => comecar() }] });
  }
  for (const c of cacos) { c.t -= dt; c.v.y -= 11 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += dt * 9; c.m.rotation.y += dt * 7; if (c.m.position.y < .05) { c.m.position.y = .05; c.v.set(0, 0, 0); } if (c.t < .25) c.m.scale.multiplyScalar(.86); if (c.t <= 0) cena.remove(c.m); } cacos = cacos.filter(c => c.t > 0);
  recuo *= .86; treme *= .88;
}
function sincroniza() { for (const l of [pecas, balas, mesas]) for (const p of l) { const t = p.b.translation(), r = p.b.rotation(); p.m.position.set(t.x, t.y, t.z); p.m.quaternion.set(r.x, r.y, r.z, r.w); } }

const POS = new THREE.Vector3(0, 4.700, 13.200), OLHA = new THREE.Vector3(0, 2.700, 0);
function medir() {
  const a = innerWidth / innerHeight; ren.setSize(innerWidth, innerHeight, false); cam.aspect = a;
  const dist = 13.300, meiaL = 2.750; cam.fov = Math.max(44, 2 * Math.atan(meiaL / dist / a) * 180 / Math.PI); cam.position.copy(POS); cam.lookAt(OLHA); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const hor = new THREE.Vector3(0, 0, -135).project(cam); cena.background?.dispose?.(); cena.background = cenario(innerWidth, innerHeight, (1 - hor.y) / 2);
}
function desenhar() {
  sincroniza(); tubo.position.copy(V).normalize().multiplyScalar(-.35 * recuo);
  cam.position.set(POS.x + Math.sin(T * 70) * treme * .07, POS.y + Math.cos(T * 60) * treme * .07, POS.z); mira.scale.setScalar(1 + Math.sin(performance.now() / 120) * .08); ren.render(cena, cam);
}
addEventListener('resize', medir); medir(); comecar(); alvo.set(0, 3, 0); mirar();
let ant = 0, sobra = 0;
function quadro(t) { sobra += Math.min(.05, (t - ant) / 1000 || 0); ant = t; while (sobra >= 1 / 60) { sobra -= 1 / 60; if (!avisoAberto()) passo(); } desenhar(); requestAnimationFrame(quadro); }
requestAnimationFrame(quadro);
// usado só para testar
window.jogo = { passo, desenhar, comecar, atira(x, y, z) { alvo.set(x, y, z); mirar(); atirar(); }, estado: () => ({ nivel, bolas, acabou, pecas, balas }) };
