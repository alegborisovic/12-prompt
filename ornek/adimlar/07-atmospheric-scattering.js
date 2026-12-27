// Güneş ışığı havada saçılır: mavi her yöne (Rayleigh), toz ve nem güneşin çevresine (Mie). Gök, güneş rengi ve yansıma aynı hesaptan çıkar.
import * as THREE from 'three';
export const HAVA = { r: [5.8e-6, 13.5e-6, 33.1e-6], m: 2.1e-5, tozRenk: [1, .60, .33], tozSonum: [.9, 1.35, 2.1], ozon: [.65e-6, 1.88e-6, .085e-6], hr: 8000, hm: 1200, R: 6.371e6, A: 6.471e6, gunes: 11, toz: 2.2, g: .78 };
const sayi = n => n.toExponential(6), v3 = a => `vec3(${a.map(sayi).join(',')})`;
const GOK = `
  float kesis(vec3 o, vec3 d, float R) { float b = dot(o, d), c = dot(o, o) - R * R, h = b * b - c; return h < 0. ? -1. : -b + sqrt(h); }
  vec3 derinlik(vec3 p, vec3 d, int n) {                 // yol boyunca hava miktarı: x Rayleigh, y Mie, z ozon
    float L = kesis(p, d, ${sayi(HAVA.A)}) / float(n); vec3 t = vec3(0.);
    for (int i = 0; i < n; i++) { float h = length(p + d * L * (float(i) + .5)) - ${sayi(HAVA.R)}; t += vec3(exp(-h / ${sayi(HAVA.hr)}), exp(-h / ${sayi(HAVA.hm)}), max(0., 1. - abs(h - 25000.) / 15000.)) * L; }
    return t;
  }
  vec3 sonum(vec3 t) { return exp(-(${v3(HAVA.r)} * t.x + ${v3(HAVA.tozSonum.map(q => q * HAVA.m * HAVA.toz))} * t.y + ${v3(HAVA.ozon)} * t.z)); }
  vec3 gok(vec3 d, vec3 s) {
    vec3 o = vec3(0., ${sayi(HAVA.R + 200)}, 0.); d = normalize(vec3(d.x, max(d.y, .004), d.z));
    float L = kesis(o, d, ${sayi(HAVA.A)}) / 24., m = dot(d, s); vec3 t = vec3(0.), R = vec3(0.), M = vec3(0.);
    for (int i = 0; i < 24; i++) {
      vec3 p = o + d * L * (float(i) + .5); float h = length(p) - ${sayi(HAVA.R)};
      vec3 y = vec3(exp(-h / ${sayi(HAVA.hr)}), exp(-h / ${sayi(HAVA.hm)}), max(0., 1. - abs(h - 25000.) / 15000.)) * L; t += y;
      vec3 k = sonum(t + derinlik(p, s, 8)); R += y.x * k; M += y.y * k;
    }
    float g = ${HAVA.g}, fr = .0597 * (1. + m * m), fm = .1194 * (1. - g * g) * (1. + m * m) / ((2. + g * g) * pow(1. + g * g - 2. * g * m, 1.5));
    return ${HAVA.gunes.toFixed(1)} * (R * ${v3(HAVA.r)} * fr + M * ${v3(HAVA.tozRenk.map(q => q * HAVA.m * HAVA.toz))} * fm);
  }`;
export const YONDEN_UV = `vec2 yonUV(vec3 d) { return vec2(atan(d.z, d.x) * .15915494 + .5, asin(clamp(d.y, -1., 1.)) * .31830989 + .5); }`;

function gunesRengi(s) {                                 // aynı formül JavaScript'te: güneşten yere kalan ışık
  const o = new THREE.Vector3(0, HAVA.R + 2, 0), b = o.dot(s), L = (-b + Math.sqrt(b * b - o.lengthSq() + HAVA.A ** 2)) / 32; let r = 0, m = 0, z = 0;
  for (let i = 0; i < 32; i++) { const h = o.clone().addScaledVector(s, L * (i + .5)).length() - HAVA.R; r += Math.exp(-h / HAVA.hr) * L; m += Math.exp(-h / HAVA.hm) * L; z += Math.max(0, 1 - Math.abs(h - 25000) / 15000) * L; }
  return new THREE.Color(...HAVA.r.map((q, i) => Math.exp(-(q * r + HAVA.tozSonum[i] * HAVA.m * HAVA.toz * m + HAVA.ozon[i] * z))));
}

export function kur(S) {
  const { renderer: r, scene } = S;
  // ---- gök bir kez hesaplanır, 512 x 256'lık haritaya yazılır. Sonra herkes bu haritadan okur
  const harita = new THREE.WebGLRenderTarget(512, 256, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
  const cizen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { s: { value: S.gunesYon } }, depthTest: false,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 u; uniform vec3 s; ${GOK} void main() { float a = (u.x - .5) * 6.2831853, b = (u.y - .5) * 3.1415927;
      vec3 d = vec3(cos(a) * cos(b), sin(b), sin(a) * cos(b)), c = gok(d, s);
      c = mix(c, c * vec3(1.22, .86, 1.12), smoothstep(.12, .7, d.y));                                                // tepede mora çek: tek "sanat" ayarı
      gl_FragColor = vec4(d.y < 0. ? mix(c, vec3(dot(c, vec3(.3333))) * vec3(.34, .29, .28), smoothstep(0., -.12, d.y)) : c, 1.); }` }));
  cizen.frustumCulled = false; const sahne = new THREE.Scene(); sahne.add(cizen);
  r.setRenderTarget(harita); r.render(sahne, new THREE.Camera()); r.setRenderTarget(null);
  harita.texture.mapping = THREE.EquirectangularReflectionMapping; S.gokHarita = harita.texture;

  // ---- görünen kubbe: harita + güneş diski + güneşi arkadan alan ince bulut
  const u = { uGok: { value: harita.texture }, s: { value: S.gunesYon }, gr: { value: gunesRengi(S.gunesYon) }, t: { value: 0 } };
  const kubbe = new THREE.Mesh(new THREE.SphereGeometry(3500, 48, 24), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform sampler2D uGok; uniform vec3 s, gr; uniform float t; ${YONDEN_UV}
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      float bulut(vec2 p) { float a = .5, o = 0.; for (int i = 0; i < 5; i++) { o += a * n(p); p = p * 2.03 + 7.; a *= .5; } return o; }
      void main() { vec3 y = normalize(d); float m = max(dot(y, s), 0.); vec3 c = textureLod(uGok, yonUV(y), 0.).rgb;
        vec2 p = y.xz / max(y.y + .08, .05); float b = smoothstep(.48, .82, bulut(p * vec2(.55, 1.3) + t * .006)) * smoothstep(.03, .22, y.y);
        c = mix(c, c * .75 + gr * (.10 + 1.1 * pow(m, 8.)), b * .75);
        c += gr * smoothstep(.99955, .99975, m) * 22.;                                                               // güneş diski: 1'in çok üstünde
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  kubbe.renderOrder = -1; kubbe.frustumCulled = false; scene.add(kubbe); scene.background = null;
  S.kare.push((dt, t) => { kubbe.position.copy(S.camera.position); u.t.value = t; });

  // ---- ışıklar gökten gelir
  const renk = u.gr.value.clone(), guc = Math.max(renk.r, renk.g, renk.b); renk.multiplyScalar(1 / guc);
  S.isiklar.forEach(l => { l.color.copy(renk); l.intensity = 7.5; }); S.gunesRenk = renk;
  S.ortam.intensity = 0;
  const ortamSahne = new THREE.Scene(); ortamSahne.background = harita.texture;
  S.pmrem ??= new THREE.PMREMGenerator(r); scene.environment = S.pmrem.fromScene(ortamSahne).texture; scene.environmentIntensity = 1.9;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95;                                           // HDR ışık ekrana ton eşlemeyle sığar
}
