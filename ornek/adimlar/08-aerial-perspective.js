// Uzaklaşan nesne solar ve O YÖNDEKİ göğün rengine döner. Tek renk sis değil: güneşe bakan taraf sıcak, yan taraf soğuk.
import * as THREE from 'three';
import { Yapi, tohum } from '../yapi.js';
import { YONDEN_UV } from './07-atmospheric-scattering.js';
export function kur(S) {
  const u = { uGok: { value: S.gokHarita }, uSis: { value: 1 } }; S.sis = u.uSis;
  S.sisGLSL = `uniform sampler2D uGok; uniform float uSis; ${YONDEN_UV}
    vec3 havaKat(vec3 renk, vec3 p) {
      vec3 b = p - cameraPosition; float d = length(b); b /= d;
      float k = 1. - exp(-pow(max(d - 25., 0.) * .0034, 1.25) * mix(1., .55, clamp(p.y / 70., 0., 1.)));                // ilk 25 m tertemiz, yukarıda seyrek
      vec3 g = textureLod(uGok, yonUV(normalize(vec3(b.x, max(b.y, .03) + .02, b.z))), 2.5).rgb;                      // mip 2.5: gürültüsüz, geniş ortalama
      g *= min(1., 1.9 / max(g.r, max(g.g, g.b)));                                                                   // üç kanalı BİRLİKTE kıs: min(g, 1.9) yazarsan turuncu sarıya döner
      return mix(renk, g * .72, min(k, .94) * uSis);
    }`;
  S.sisUniform = u;
  S.herMalzeme(m => S.yama(m, 'hava', sh => {
    Object.assign(sh.uniforms, u); S.dunya(sh);
    // tonemapping'den ÖNCE: three.js'in kendi sisi sonra çalışır, HDR'de rengi tutmaz
    sh.fragmentShader = S.sisGLSL + sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      gl_FragColor.rgb = havaKat(gl_FragColor.rgb, vDunya);`);
  }));
  // ufka kat kat siluet: 420 kule, 700 m ile 3 km arası. Kamera ilerledikçe çok yavaş kayar
  const Y = new Yapi(), R = tohum(31); Y.mal('tas', '#6d6a70').kutu(0, .5, 0, 1, 1, 1).kutu(.1, 1.04, 0, .5, .1, .5).kutu(0, 1.12, 0, .06, .16, .06);
  const N = 420, uzak = S.cogalt(Y, N), M = new THREE.Matrix4(), q = new THREE.Quaternion();
  const K = Array.from({ length: N }, () => { const z = 700 + 2300 * R() ** 1.4, x = (R() - .5) * z * 1.5; return { x, z, w: 24 + R() * 34, h: (40 + 170 * R() ** 2.2) * (.7 + z / 2400) * (Math.abs(x) < 40 ? .45 : 1) }; });
  K.forEach((k, i) => uzak.forEach(m => m.setMatrixAt(i, M.compose(new THREE.Vector3(k.x, 0, -k.z), q, new THREE.Vector3(k.w, k.h, k.w)))));
  uzak.forEach(m => { m.castShadow = false; S.scene.add(m); });
  S.kare.push(() => uzak.forEach(m => { m.position.z = -S.yol * .985; }));
}
