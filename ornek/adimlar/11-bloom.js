// Yalnız gerçekten ışık saçan şey parlar: sahne HDR çizilir, 1'in üstündeki ışık çevresine taşar. Egzoz alevi de burada gelir.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { yumusak } from '../yapi.js';
const GUC = { isikstop: 1.25, isikfar: 8, isiklamba: 5, isikvitrin: 1.5, isikpencere: 1.9, isiktrafik: 6, isikgoz: 5, tabela: 2.1, tabelaplaka: .55 };   // ışık saçan malzemenin kat sayısı
export function kur(S) {
  const { renderer: r, scene, camera } = S;
  const hedef = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });                      // HalfFloat şart: 8 bitte 1'in üstü kesilir. samples: kenar yumuşatma
  const c = new EffectComposer(r, hedef); c.setPixelRatio(1);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .17, .7, 1.8);                                     // güç, yayılma, eşik
  c.addPass(new RenderPass(scene, camera)); c.addPass(bloom); c.addPass(new OutputPass());                          // OutputPass: ton eşleme ve sRGB, HER ŞEYDEN sonra
  S.composer = c; S.bloom = bloom; S.boyut.push((w, h) => c.setSize(w, h)); S.ciz = () => c.render();
  for (const [ad, k] of Object.entries(GUC)) S.malzeme(ad).color.setScalar(k);

  S.herMalzeme(m => S.yama(m, 'tavan', sh => {           // ıslak yolda güneş parıltısı half float sınırını (65504) aşar, sonsuz olur, bloom bütün ekranı karartır
    sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', `gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 16.);
      #include <tonemapping_fragment>`);
  }));

  // ---- egzoz alevi: ucu gürültüyle yırtılan koni. Ortası mavi-beyaz, sonra turuncu, ucu kırmızı
  const u = { t: { value: 0 }, gaz: { value: 0 } }, alev = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 v; varying float kn; uniform float t, gaz;
      void main() { v = uv; float z = uv.y, r = mix(.085, .16, smoothstep(0., .22, z)) * (1. - pow(clamp(z, 0., 1.), 1.7)) + .004;
        vec3 p = vec3(position.x * r, position.y * r, z * (.35 + 2.1 * gaz) * (.92 + .08 * sin(t * 61.)));
        p.xy += vec2(sin(t * 37. + z * 9.), cos(t * 43. + z * 8.)) * .035 * z; vec4 o = modelViewMatrix * vec4(p, 1.);
        kn = abs(normalize(normalMatrix * vec3(position.xy, .15)).z); gl_Position = projectionMatrix * o; }`,
    fragmentShader: `varying vec2 v; varying float kn; uniform float t, gaz;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main() { float z = v.y, d = n(vec2(v.x * 9., z * 5. - t * 15.)) * .65 + n(vec2(v.x * 21., z * 12. - t * 27.)) * .35;
        float a = smoothstep(0., .4, 1. - z - d * .62) * (.25 + .75 * kn) * smoothstep(.02, .2, gaz);
        vec3 c = mix(vec3(.55, .75, 1.6), vec3(1.7, .72, .20), smoothstep(.04, .34, z)); c = mix(c, vec3(1.2, .16, .03), smoothstep(.45, 1., z));
        gl_FragColor = vec4(c * a * mix(2.6, 2., z), 1.); }` });
  const koni = new THREE.CylinderGeometry(1, 1, 1, 28, 20, true); koni.rotateX(Math.PI / 2);
  { const uv = koni.attributes.uv, z = koni.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, z.getZ(i) + .5); }
  for (const s of [-1, 1]) { const a = new THREE.Mesh(koni, alev); a.position.set(s * .235, .37, 2.28); a.frustumCulled = false; a.renderOrder = 6; S.araba.add(a); S.saydam.push(a); }
  const isik = new THREE.PointLight('#ff8a3c', 0, 14, 1.8); isik.position.set(0, .5, 3.7); S.araba.add(isik);                                       // alev yolu ve tamponu aydınlatır
  S.kare.unshift((dt, t) => {
    const k = (t + 9) % 13; S.gaz = yumusak(0, .5, k) * (1 - yumusak(6.2, 7.6, k));                                 // 13 saniyede bir nitro
    S.hiz = 27 + 21 * S.gaz; u.t.value = t; u.gaz.value = S.gaz; isik.intensity = S.gaz * (11 + 3 * Math.sin(t * 47) + 2 * Math.sin(t * 83));
  });
}
