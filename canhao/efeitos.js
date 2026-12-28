// Efeitos visuais das caixinhas. As partículas vão todas em dois desenhos só, para ficar leve no celular.
import * as THREE from 'three';
const al = (a, b) => a + Math.random() * (b - a), um = l => l[Math.floor(Math.random() * l.length)];
export const FESTA = ['#ff4f6d', '#ffd21f', '#36b3ff', '#4cd964', '#ff8a2a', '#c86bff'];
const cores = {}, cor = h => cores[h] ??= new THREE.Color(h);

// formas: 0 brilho macio, 1 bolinha, 2 estrela, 3 papelzinho
const VS = `attribute float tam; attribute vec4 tinta; attribute vec2 jeito; uniform float escala; varying vec4 vT; varying vec2 vJ;
void main(){ vT=tinta; vJ=jeito; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(500.,tam*escala/-p.z); }`;
const FS = `varying vec4 vT; varying vec2 vJ;
void main(){ vec2 q=gl_PointCoord*2.-1.; float s=sin(vJ.y),c=cos(vJ.y); q=mat2(c,-s,s,c)*q; float r=length(q),a;
 if(vJ.x<.5) a=pow(max(0.,1.-r),1.6); else if(vJ.x<1.5) a=smoothstep(1.,.85,r); else if(vJ.x<2.5){ float k=abs(q.x*q.y); a=clamp(1.2-r-k*14.,0.,1.); a=max(a,pow(max(0.,1.-r*1.7),1.5)); } else a=step(abs(q.x),.8)*step(abs(q.y),.45);
 if(a<.01) discard; gl_FragColor=vec4(vT.rgb,vT.a*a);
 #include <colorspace_fragment>
}`;
class Nuvem {
  constructor(cena, max, soma) {
    this.max = max; this.l = []; const g = this.g = new THREE.BufferGeometry();
    for (const [n, k] of [['position', 3], ['tam', 1], ['tinta', 4], ['jeito', 2]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(max * k), k).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { escala: { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.NormalBlending });
    // luz com cor cheia: some pouco com o fundo claro de dia, mas ainda brilha
    if (soma) { this.mat.blending = THREE.CustomBlending; this.mat.blendSrc = THREE.SrcAlphaFactor; this.mat.blendDst = THREE.OneMinusSrcAlphaFactor; this.mat.fragmentShader = FS.replace('vT.a*a);', 'min(1.,vT.a*a*1.5)); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),vJ.x<.5?smoothstep(.6,1.,a)*.35:0.);'); }
    const m = new THREE.Points(g, this.mat); m.frustumCulled = false; m.renderOrder = soma ? 6 : 5; cena.add(m);
  }
  // x,y,z / vx,vy,vz / t vida / a,b tamanho inicial e final / c,d cor inicial e final / f forma / g gravidade / ar freio / o opacidade
  poe(p) { if (this.l.length >= this.max) return; p.v = p.t; p.c = cor(p.c); p.d = p.d ? cor(p.d) : p.c; p.f ??= 0; p.g ??= 0; p.ar ??= 1; p.o ??= 1; p.b ??= 0; p.r = al(0, 6); p.gr = p.f ? al(-6, 6) : 0; this.l.push(p); }
  passo(dt) { let n = 0; for (const p of this.l) { if ((p.v -= dt) <= 0) continue; const f = Math.pow(p.ar, dt * 60); p.vx *= f; p.vz *= f; p.vy = p.vy * f - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.gr * dt; if (p.g && p.y < .05) { p.y = .05; p.vx *= .8; p.vz *= .8; p.vy = 0; } this.l[n++] = p; } this.l.length = n; }
  pinta(escala) {
    const { position: P, tam: S, tinta: C, jeito: J } = this.g.attributes; this.mat.uniforms.escala.value = escala;
    this.l.forEach((p, i) => { const k = 1 - p.v / p.t, q = Math.min(1, p.v / p.t * 2.500) * p.o; P.setXYZ(i, p.x, p.y, p.z); S.setX(i, p.a + (p.b - p.a) * (1 - (1 - k) * (1 - k))); C.setXYZW(i, p.c.r + (p.d.r - p.c.r) * k, p.c.g + (p.d.g - p.c.g) * k, p.c.b + (p.d.b - p.c.b) * k, q); J.setXY(i, p.f, p.r); });
    this.g.setDrawRange(0, this.l.length); for (const a of [P, S, C, J]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.l.length * a.itemSize); a.needsUpdate = true; }
  }
}

export function criarEfeitos(cena) {
  const luz = new Nuvem(cena, 1100, true), po = new Nuvem(cena, 700, false);
  const clarao = new THREE.PointLight('#ffb347', 0, 12, 1.500); cena.add(clarao);
  const geoAnel = new THREE.RingGeometry(.86, 1, 56), geoMancha = new THREE.CircleGeometry(1, 20), geoEsfera = new THREE.SphereGeometry(1, 24, 16);
  const matBolha = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 n,v;void main(){float f=1.-max(0.,dot(normalize(n),normalize(v)));vec3 c=.75+.25*cos(6.28*(f*1.3+vec3(0.,.33,.67)));float b=smoothstep(.93,.97,dot(normalize(n),normalize(vec3(-.45,.6,.65))));gl_FragColor=vec4(mix(c,vec3(1.),b),.14+.85*pow(f,1.8)+b*.9);}' });
  let aneis = [], manchas = [], depois = [], raios = [], bolhas = [], galaxias = [];

  const espalha = (n, o, f, base) => { for (let i = 0; i < n; i++) { const a = al(0, 6.283), h = al(-1, 1), k = Math.sqrt(1 - h * h), v = al(f * .35, f); base(Math.cos(a) * k * v, h * v, Math.sin(a) * k * v, i, o); } };
  const flash = (o, c, tam, t = .22) => { luz.poe({ x: o.x, y: o.y, z: o.z + .5, vx: 0, vy: 0, vz: 0, t, a: tam, b: tam * 1.300, c: '#ffffff', d: c }); clarao.color.set(c); clarao.position.set(o.x, o.y, o.z + 1.500); clarao.intensity = 45; };
  // anel que cresce: de pé (onda no ar) ou deitado (poeira na mesa)
  const anel = (o, c, tam, t = .5, deitado) => { const m = new THREE.Mesh(geoAnel, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.copy(o); if (deitado) m.rotation.x = -Math.PI / 2; m.renderOrder = 6; m.scale.setScalar(.1); cena.add(m); aneis.push({ m, t, v: t, tam }); };
  const estrelas = (o, n, f, lista = FESTA, tam = .55) => espalha(n, o, f, (vx, vy, vz) => luz.poe({ x: o.x, y: o.y, z: o.z, vx, vy: vy + 1.500, vz, t: al(.6, 1.300), a: tam * al(.6, 1.200), c: um(lista), d: um(lista), f: 2, g: 4, ar: .96 }));
  const papel = (o, n, f) => espalha(n, o, f, (vx, vy, vz) => po.poe({ x: o.x, y: o.y, z: o.z, vx, vy: Math.abs(vy) + 2, vz, t: al(1.200, 2.200), a: .2, b: .2, c: um(FESTA), f: 3, g: 5, ar: .95 }));
  const fumaca = (o, n, f, c, d) => espalha(n, o, f, (vx, vy, vz) => po.poe({ x: o.x + vx * .08, y: o.y + vy * .08, z: o.z + vz * .08, vx, vy: vy * .6 + 1, vz, t: al(.7, 1.300), a: .6, b: al(1.500, 2.400), c, d, ar: .92, o: .5 }));
  function rojao(o, x, y, c, t0) {
    depois.push({ t: t0, f() { let n = 0; const dur = .45, p = { x: o.x, y: o.y, z: o.z }; depois.push({ t: 0, cada(dt) { n += dt; const k = Math.min(1, n / dur), e = 1 - (1 - k) * (1 - k); p.x = o.x + (x - o.x) * e; p.y = o.y + (y - o.y) * e; for (let i = 0; i < 2; i++) luz.poe({ x: p.x, y: p.y, z: p.z, vx: al(-.4, .4), vy: al(-1.500, 0), vz: 0, t: .4, a: .5, c, d: c }); if (k < 1) return true;
      luz.poe({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, t: .3, a: 3, b: 4, c: '#ffffff', d: c }); espalha(46, p, 5.500, (vx, vy, vz, i) => { const l = Math.hypot(vx, vy, vz) || 1, v = 5.200 * al(.85, 1); luz.poe({ x: p.x, y: p.y, z: p.z, vx: vx / l * v, vy: vy / l * v, vz: vz / l * v, t: al(.8, 1.200), a: .55, b: .16, c: i % 4 ? c : '#ffffff', d: c, f: i % 3 ? 0 : 2, g: 2.500, ar: .94 }); }); } }); } });
  }
  return {
    luz, po, flash, anel, estrelas, papel,
    fogos(o) {
      flash(o, '#ff9a2e', 7); anel(o, '#ffe08a', 3, .45); anel(o, '#ff8a3a', 2.200, .6, true);
      espalha(40, o, 6, (vx, vy, vz) => luz.poe({ x: o.x, y: o.y, z: o.z, vx, vy: vy + .8, vz, t: al(.45, .95), a: al(1.300, 2.200), b: .4, c: '#ffc21a', d: '#ff2a00', ar: .88 }));
      fumaca(o, 12, 3.500, '#8a6a78', '#cbbfd0'); estrelas(o, 46, 10); papel(o, 34, 7);
      const c = [...FESTA].sort(() => Math.random() - .5); [-1.700, 1.600, 0].forEach((x, i) => rojao(o, Math.max(-2.300, Math.min(2.300, o.x * .4 + x + al(-.3, .3))), al(5.400, 6.300) + (i === 2 ? .8 : 0), c[i], .1 + i * .2));
    },
    tinta(o) {
      flash(o, '#ffffff', 3); FESTA.slice(0, 4).forEach((c, i) => anel(o, c, 1.500 + i * .45, .35 + i * .09));
      espalha(110, o, 8, (vx, vy, vz, i) => po.poe({ x: o.x, y: o.y, z: o.z, vx, vy: vy + 2, vz, t: al(.6, 1.200), a: al(.18, .5), b: .1, c: FESTA[i % 6], f: 1, g: 11, ar: .97 }));
      espalha(16, o, 2.500, (vx, vy, vz, i) => po.poe({ x: o.x, y: o.y, z: o.z, vx, vy, vz, t: .7, a: .8, b: 2.200, c: FESTA[i % 6], ar: .9, o: .55 }));
      for (let i = 0; i < 16; i++) { const a = al(0, 6.283), d = al(.5, 3), x = o.x + Math.cos(a) * d, z = o.z + Math.abs(Math.sin(a) * d) + .8, c = FESTA[i % 6]; depois.push({ t: al(.35, .7), f() { const m = new THREE.Mesh(geoMancha, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012 + i * .0008, z); cena.add(m); manchas.push({ m, r: al(.14, .42), k: al(.7, 1), t: 0 }); if (manchas.length > 60) cena.remove(manchas.shift().m); } }); }
    },
    // chamado a cada passo enquanto o redemoinho está ligado; k vai de 0 a 1
    vento(o, k, T) {
      const f = Math.sin(Math.min(1, k * 1.150) * Math.PI); for (let i = 0; i < 9; i++) { const h = Math.random(), a = T * 13 + h * 7 + (i % 3) * 2.094, r = (.35 + h * 1.700) * (.5 + f * .5), y = TOPO_AR + h * 4.200, v = 6 + h * 4;
        (i % 3 ? luz : po).poe({ x: o.x + Math.cos(a) * r, y, z: o.z + Math.sin(a) * r, vx: -Math.sin(a) * v, vy: 1.200, vz: Math.cos(a) * v, t: .32, a: i % 3 ? .55 : .24, b: .1, c: i % 3 ? um(['#4fd8ff', '#19c7b0', '#ffffff']) : um(FESTA), f: i % 3 ? 0 : 3, o: .8 * f }); }
    },
    bolhaEm(m, r) { const b = new THREE.Mesh(geoEsfera, matBolha); b.renderOrder = 7; b.scale.setScalar(.01); cena.add(b); const x = { b, m, r, t: 0 }; bolhas.push(x); return x; },
    furaBolha(x) { const o = x.b.position; cena.remove(x.b); bolhas = bolhas.filter(b => b !== x); espalha(9, o, 4, (vx, vy, vz) => luz.poe({ x: o.x, y: o.y, z: o.z, vx, vy, vz, t: .4, a: .3, c: '#ffffff', d: um(['#9fe8ff', '#ffb8f0', '#d9ffb0']), f: 2, ar: .92 })); },
    flutua(o) { flash(o, '#ff9ae6', 3.500); anel(o, '#ffc2f2', 2.400, .6); espalha(34, o, 3, (vx, vy, vz) => po.poe({ x: o.x + vx * .2, y: o.y + vy * .2, z: o.z + vz * .2, vx: vx * .5, vy: Math.abs(vy) + 1, vz: vz * .5, t: al(1, 2.200), a: al(.1, .3), b: al(.2, .45), c: um(['#ffffff', '#c9f2ff', '#ffd3f5']), f: 1, ar: .98, o: .55 })); },
    raio(a, b) { raios.push({ a: a.clone(), b: b.clone(), t: .6 }); luz.poe({ x: b.x, y: b.y, z: b.z + .4, vx: 0, vy: 0, vz: 0, t: .3, a: 1.300, b: .6, c: '#ffffff', d: '#3d8bff' }); espalha(12, b, 6, (vx, vy, vz) => luz.poe({ x: b.x, y: b.y, z: b.z + .3, vx, vy, vz, t: al(.25, .6), a: .35, c: '#ffe14a', d: '#2f7dff', f: 2, g: 6, ar: .95 })); clarao.color.set('#9fd0ff'); clarao.position.set(b.x, b.y, b.z + 1.500); clarao.intensity = 22; },
    faiscas(o) { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + al(-.3, .3), d = al(1.300, 2.300); raios.push({ a: o.clone(), b: new THREE.Vector3(o.x + Math.cos(a) * d, Math.max(.3, o.y + Math.sin(a) * d), o.z), t: al(.25, .5) }); } anel(o, '#6ab6ff', 2.200, .4); },
    galaxia(o, dur) { const g = new THREE.Group(), n = new THREE.Mesh(geoEsfera, new THREE.MeshBasicMaterial({ color: '#170833' })), a = new THREE.Mesh(new THREE.TorusGeometry(1.450, .1, 8, 48), new THREE.MeshBasicMaterial({ color: '#d58bff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); a.rotation.x = 1.250; g.add(n, a); g.position.copy(o); g.scale.setScalar(.01); cena.add(g); galaxias.push({ g, a, t: 0, dur, o: o.clone() }); flash(o, '#a45bff', 3); },
    limpar() { for (const l of [aneis, manchas]) for (const x of l) cena.remove(x.m); for (const x of bolhas) cena.remove(x.b); for (const x of galaxias) cena.remove(x.g); aneis = []; manchas = []; depois = []; raios = []; bolhas = []; galaxias = []; luz.l.length = po.l.length = 0; clarao.intensity = 0; },
    passo(dt) {
      luz.passo(dt); po.passo(dt); clarao.intensity *= .88;
      const agora = depois; depois = []; for (const d of agora) { if ((d.t -= dt) > 0) depois.push(d); else if (d.cada) { if (d.cada(dt)) depois.push(d); } else d.f(); }
      aneis = aneis.filter(a => { a.v -= dt; const k = 1 - Math.max(0, a.v / a.t); a.m.scale.setScalar(.1 + a.tam * (1 - (1 - k) ** 3)); a.m.material.opacity = (1 - k) * .9; if (a.v > 0) return true; cena.remove(a.m); a.m.material.dispose(); return false; });
      for (const m of manchas) if (m.t < 1) { m.t = Math.min(1, m.t + dt * 7); const e = m.r * (1 - (1 - m.t) ** 2); m.m.scale.set(e, e * m.k, 1); }
      raios = raios.filter(r => (r.t -= dt) > 0);
      for (const x of bolhas) { x.t += dt; const p = Math.min(1, x.t * 4), e = x.r * p * (1 + Math.sin(x.t * 7) * .03); x.b.scale.set(e, x.r * p * (1 - Math.sin(x.t * 7) * .03), e); }
      galaxias = galaxias.filter(x => { x.t += dt; const k = x.t / x.dur; if (k >= 1) { cena.remove(x.g); return false; } x.g.scale.setScalar(.62 * Math.min(1, k * 4) * (k > .85 ? (1 - k) / .15 : 1) + .01); x.a.rotation.z += dt * 9; x.a.rotation.y = Math.sin(x.t * 5) * .25;
        for (let i = 0; i < 8; i++) { const a = al(0, 6.283), r = al(1.300, 2.600), v = r * 2.600; luz.poe({ x: x.o.x + Math.cos(a) * r, y: x.o.y + Math.sin(a) * r * .8, z: x.o.z + al(-.3, .6), vx: -Math.cos(a) * v - Math.sin(a) * v * .7, vy: (-Math.sin(a) * v + Math.cos(a) * v * .7) * .8, vz: 0, t: .36, a: .5, b: .1, c: um(['#ffffff', '#ffb3f4', '#9ad0ff']), d: '#8a3dff', f: i % 3 ? 0 : 2 }); } return true; });
    },
    desenhar(escala) {
      for (const x of bolhas) x.b.position.copy(x.m.position); luz.pinta(escala); po.pinta(escala);
      const P = geoRaio.attributes.position, C = geoRaio.attributes.color; let n = 0;
      const fita = (a, b, l, c, op) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d * l, ny = dx / d * l; if (n + 6 > P.count) return; for (const [q, s] of [[a, 1], [a, -1], [b, 1], [b, 1], [a, -1], [b, -1]]) { P.setXYZ(n, q.x + nx * s, q.y + ny * s, q.z); C.setXYZ(n++, c.r * op, c.g * op, c.b * op); } };
      for (const r of raios) { if (!r.pts || (r.m = (r.m || 0) + 1) % 4 === 0) { const N = 6, len = r.a.distanceTo(r.b); r.pts = Array.from({ length: N + 1 }, (_, i) => { const j = i % N ? Math.min(.24, len * .16) : 0; return new THREE.Vector3().lerpVectors(r.a, r.b, i / N).add(new THREE.Vector3(al(-j, j), al(-j, j), .45)); }); } const op = r.t > .12 ? 1 : 0; if (!op) continue; for (let i = 1; i < r.pts.length; i++) { fita(r.pts[i - 1], r.pts[i], .14, cor('#2468ff'), 1); fita(r.pts[i - 1], r.pts[i], .06, cor('#fff6a0'), 1); } }
      geoRaio.setDrawRange(0, n); P.needsUpdate = C.needsUpdate = true;
    },
  };
}
const TOPO_AR = 1.700;
const geoRaio = new THREE.BufferGeometry(); for (const n of ['position', 'color']) geoRaio.setAttribute(n, new THREE.BufferAttribute(new Float32Array(1200 * 3), 3).setUsage(THREE.DynamicDrawUsage));
export const malhaRaio = new THREE.Mesh(geoRaio, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); malhaRaio.frustumCulled = false; malhaRaio.renderOrder = 8;
