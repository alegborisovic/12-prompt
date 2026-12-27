// Toz, kıvılcım, kor. 1200 parçacık tek çizimde: her biri doğar, savrulur, büyür, söner. Tozun yüzeye değdiği yerde sert çizgi çıkmaz.
import * as THREE from 'three';
import { tohum } from '../yapi.js';
const N = 1200, TOZ = 0, KIVILCIM = 1, KOR = 2;
export function kur(S) {
  const R = tohum(77), rs = (a, b) => a + (b - a) * R();
  // ---- hafıza: her parçacığın yeri, hızı, yaşı. Ölen parçacığın yerine yenisi doğar, dizi hiç büyümez
  const p = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, yas: 9, omur: 1, b0: 1, b1: 1, alfa: 0, tur: 0, don: 0 })); let sira = 0;
  const dogur = (tur, x, y, z, vx, vy, vz, omur, b0, b1, alfa) => { const q = p[sira++ % N]; Object.assign(q, { tur, x, y, z, vx, vy, vz, omur, b0, b1, alfa, yas: 0, don: rs(0, 6.28) }); };
  S.dogur = dogur;
  const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = N;
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  const A = new Float32Array(N * 4), B = new Float32Array(N * 4), C = new Float32Array(N * 4), oz = (ad, d) => { const a = new THREE.InstancedBufferAttribute(d, 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(ad, a); return a; };
  const nit = [oz('aYer', A), oz('aHiz', B), oz('aHal', C)];                                                          // yer+boy, hız+dönüş, tür+alfa+yaş
  const u = { ...(S.sisUniform ?? {}), uDer: { value: S.derinlik ?? null }, uDerVar: { value: S.derinlik ? 1 : 0 }, uBoy: { value: new THREE.Vector2(1, 1) }, uYF: { value: new THREE.Vector2(S.camera.near, S.camera.far) }, uS: { value: S.gunesYon }, uG: { value: S.gunesRenk ?? new THREE.Color('#ffffff') } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,   // tek çizimde hem örten toz hem ekleyen kıvılcım
    vertexShader: `attribute vec4 aYer, aHiz, aHal; varying vec2 k; varying vec3 vP; varying vec4 h; varying float vz;
      void main() { k = position.xy; h = aHal; vec4 o = viewMatrix * vec4(aYer.xyz, 1.); vec2 d = position.xy;
        if (aHal.x > .5) { vec3 hv = (viewMatrix * vec4(aHiz.xyz, 0.)).xyz; vec2 e = normalize(hv.xy + 1e-4); float L = 1. + min(length(hv.xy) * 2.2, 34.) * step(aHal.x, 1.5); d = e * d.x * L + vec2(-e.y, e.x) * d.y; }   // kıvılcım hızı yönünde uzar
        else { float c = cos(aHiz.w), s = sin(aHiz.w); d = mat2(c, s, -s, c) * d; }
        o.xy += d * aYer.w; vz = -o.z; vP = aYer.xyz; gl_Position = projectionMatrix * o; }`,
    fragmentShader: `varying vec2 k; varying vec3 vP; varying vec4 h; varying float vz; uniform sampler2D uDer; uniform float uDerVar; uniform vec2 uBoy, uYF; uniform vec3 uS, uG;
      ${S.sisGLSL ?? 'vec3 havaKat(vec3 r, vec3 p) { return r; }'}
      float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 9758.5); }
      float gr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.), f.x), f.y); }
      void main() { float r = length(k); if (r > 1.) discard; vec3 c; float a;
        if (h.x < .5) {
          float d = gr(k * 1.7 + h.w * 31.) * .6 + gr(k * 4.1 + h.w * 17.) * .4; a = smoothstep(1., .15, r + (d - .5) * .7) * h.y;
          float sah = texture2D(uDer, gl_FragCoord.xy / uBoy).r, sz = uYF.x * uYF.y / (uYF.y - sah * (uYF.y - uYF.x));
          a *= mix(1., clamp((sz - vz) / 1.1, 0., 1.), uDerVar) * smoothstep(1.2, 3.5, vz);                                    // soft particle: arkadaki yüzeye 1,1 m kala erir
          float one = pow(max(dot(normalize(vP - cameraPosition), uS), 0.), 6.);
          c = havaKat(uG * (.16 + .34 * one) + vec3(.10, .07, .09), vP); gl_FragColor = vec4(c * a, a);                                                     // güneşe karşı toz içinden ışık geçirir
        } else {
          a = (h.x < 1.5 ? smoothstep(1., 0., r) : pow(1. - r, 1.6)) * h.y; vec3 sicak = mix(vec3(1., .16, .02), vec3(1., .78, .42), h.y);
          gl_FragColor = vec4(sicak * a * (h.x < 1.5 ? 9. : 5.), 0.);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = 5; S.scene.add(m); S.saydam.push(m); S.boyut.push((w, h) => u.uBoy.value.set(w, h));

  let borc = 0, patla = 1.2;
  S.kare.push((dt, t) => {
    const a = S.araba.position, h = S.hiz;
    borc += dt; while (borc > .016) { borc -= .016;                                                                 // saniyede 60 doğum: kare hızından bağımsız
      for (const s of [-1, 1]) dogur(TOZ, a.x + s * .9, .15, a.z + 1.7, s * rs(.3, 1.4), rs(.3, 1.1), -h * rs(.55, .8), rs(.7, 1.3), .12, rs(.7, 1.3), rs(.05, .12));
      if (R() < .30) dogur(TOZ, rs(-12, 12), rs(.3, 5), a.z - rs(8, 90), rs(-.5, .5), rs(.1, .5), 0, rs(3, 5), 1.4, rs(3, 5.5), rs(.05, .11));
      if (S.ejder && R() < .85) { const q = S.ejder.agiz; dogur(KOR, q.x + rs(-3, 3), q.y + rs(-2, 2), q.z + rs(0, 8), rs(-2, 2), rs(-1.5, 1.5), rs(-3, 8), rs(1.6, 3.4), rs(.05, .11), .02, rs(.6, 1)); }
      if (S.ejder && R() < .35) { const q = S.ejder.agiz; dogur(TOZ, q.x + rs(-5, 5), .4, q.z + rs(0, 10), rs(-4, 4), rs(.5, 2), rs(-2, 4), rs(1.6, 2.6), .8, rs(3, 5), .2); } }
    if (t > patla) { patla = t + rs(.9, 2.2); const s = R() < .5 ? -1 : 1;                                             // difüzör yere sürtünce kıvılcım
      for (let i = 0; i < 46; i++) dogur(KIVILCIM, a.x + s * .5 + rs(-.1, .1), .1, a.z + 2.1, s * rs(-1, 3.4), rs(.8, 5), -h + rs(6, 19), rs(.25, .75), rs(.006, .012), .003, rs(.7, 1)); }
    p.forEach((q, i) => { if (q.yas < q.omur) {
      q.yas += dt; const su = q.tur === TOZ ? 1.6 : .4, w = Math.exp(-su * dt); q.vx *= w; q.vz *= w; q.vy = q.vy * w - (q.tur === KIVILCIM ? 9.8 : q.tur === KOR ? -.5 : -.12) * dt;   // hava direnci + yer çekimi
      q.x += (q.vx + Math.sin(t * 1.3 + i) * (q.tur === KOR ? 1.2 : .15)) * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.tur === KIVILCIM && q.y < .02) { q.y = .02; q.vy = Math.abs(q.vy) * .35; } }                                            // yerden seker
      const e = Math.min(1, q.yas / q.omur), al = q.tur === TOZ ? Math.min(1, e * 7) * (1 - e) ** 1.4 : 1 - e * e;
      A.set([q.x, q.y, q.z, e < 1 ? q.b0 + (q.b1 - q.b0) * Math.sqrt(e) : 0], i * 4); B.set([q.vx, q.vy, q.vz + (q.tur === KIVILCIM ? h : 0), q.don + e * .8], i * 4); C.set([q.tur, q.alfa * al, e, i / N], i * 4); });
    nit.forEach(n => { n.needsUpdate = true; });
  });
}
