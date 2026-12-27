// İskelet: sahne, araba, kamera, döngü. Sonraki 12 adımın her biri adimlar/ içinde ayrı dosya, buraya dokunmaz.
import * as THREE from 'three';
import { Yapi } from './yapi.js';
import liste from './adimlar/liste.js';

const soru = new URLSearchParams(location.search);
const ADIM = Math.min(liste.length, Number(soru.get('adim') ?? liste.length));   // ?adim=4 → yalnız ilk 4 adım açık

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#a9cbe8');
const camera = new THREE.PerspectiveCamera(60, 1, .3, 6000);

const gunesYon = new THREE.Vector3(-.05, .15, -1).normalize();                   // sahneden güneşe doğru: tam karşıda, ufkun 8,5 derece üstünde
const gunes = new THREE.DirectionalLight('#ffffff', 2.2); gunes.position.copy(gunesYon).multiplyScalar(100);
const ortam = new THREE.HemisphereLight('#dfeeff', '#6f6a66', 1.6);
scene.add(gunes, gunes.target, ortam);

// ---- S: bütün adımların paylaştığı tek nesne
const malzemeler = {}, dinleyen = [];
const S = {
  scene, camera, renderer, gunesYon, ortam, isiklar: [gunes], adim: ADIM, t: 0, yol: 0, hiz: 27, gaz: 0,
  araba: new THREE.Group(), saydam: [],
  kare: [],                                             // her karede çağrılır: fn(dt, t)
  once: [],                                             // çizimden hemen önce: yansıma, AO gibi ek çizimler
  boyut: [],                                            // pencere boyu değişince: fn(en, boy) piksel
  ciz: () => renderer.render(scene, camera),
  malzeme(ad) {                                         // ışık saçanlar "isik" ya da "tabela" ile başlar
    if (malzemeler[ad]) return malzemeler[ad];
    const m = /^(isik|tabela)/.test(ad) ? new THREE.MeshBasicMaterial({ vertexColors: true })
      : new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
    m.name = ad; malzemeler[ad] = m; dinleyen.forEach(f => f(m)); return m;
  },
  malzemeEkle(ad, m) { m.userData = {}; malzemeler[ad] = m; dinleyen.forEach(f => f(m)); return m; },                             // dışarıdan (.glb) gelen malzeme
  herMalzeme(f) { dinleyen.push(f); Object.values(malzemeler).forEach(f); },    // sonradan eklenenler dahil
  yama(m, ad, f) {                                      // onBeforeCompile zinciri: adımlar birbirini ezmesin
    (m.userData.yama ??= []).push([ad, f]);
    m.onBeforeCompile = sh => m.userData.yama.forEach(y => y[1](sh));
    m.customProgramCacheKey = () => m.userData.yama.map(y => y[0]).join('|');
    m.needsUpdate = true;
  },
  dunya(sh) {                                           // GLSL'e vDunya (dünya konumu) ekler
    if (sh.vertexShader.includes('vDunya')) return;
    sh.vertexShader = 'varying vec3 vDunya;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 dny = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        dny = instanceMatrix * dny;
      #endif
      vDunya = (modelMatrix * dny).xyz;`);
    sh.fragmentShader = 'varying vec3 vDunya;\n' + sh.fragmentShader;
  },
  model(yapi) {                                         // Yapi → Group (malzeme başına bir mesh)
    const g = new THREE.Group();
    for (const [ad, geo] of Object.entries(yapi.bitir())) g.add(golgeli(new THREE.Mesh(geo, S.malzeme(ad))));
    return g;
  },
  cogalt(yapi, adet) {                                  // Yapi → InstancedMesh listesi
    return Object.entries(yapi.bitir()).map(([ad, geo]) => {
      const m = golgeli(new THREE.InstancedMesh(geo, S.malzeme(ad), adet)); m.frustumCulled = false; return m;
    });
  },
};
const golgeli = m => { m.castShadow = m.receiveShadow = !m.material.isMeshBasicMaterial; return m; };
window.S = S;

// ---- başlangıç sahnesi: düz zemin ve kutudan araba
const zemin = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8d9299', roughness: 1 }));
S.duzZemin = zemin; scene.add(zemin);
const k = new Yapi();
k.mal('duz', '#f2ac0c').kutu(0, .62, 0, 1.9, .55, 4.4).mal('duz', '#3a4048').kutu(0, 1.05, .3, 1.5, .42, 1.9);
for (const x of [-.9, .9]) for (const z of [-1.38, 1.32]) k.mal('duz', '#17181c').kutu(x, .35, z, .3, .7, .7);
S.kutuAraba = S.model(k); S.araba.add(S.kutuAraba); scene.add(S.araba);

const serit = t => 1.0 * Math.sin(t * .42) + .35 * Math.sin(t * .97 + 1);        // arabanın şerit içi salınımı
function ilerle(dt) {
  S.t += dt; S.yol += S.hiz * dt;
  const x = serit(S.t), v = (serit(S.t + .02) - serit(S.t - .02)) / .04;
  S.araba.position.set(x, 0, -S.yol); S.araba.rotation.set(0, -v * .05, -v * .012);
  const x2 = serit(S.t - .25) * .8;                                             // kamera arabayı biraz geriden izler
  camera.position.set(x2, 1.6 + .25 * S.gaz, -S.yol + 7.9 + 1.2 * S.gaz);
  camera.lookAt(x2 * .6, 1.75, -S.yol - 20);
  zemin.position.z = -S.yol;
  S.kare.forEach(f => f(dt, S.t));
  const fov = (camera.aspect < 1 ? 60 : 44) + 9 * S.gaz;
  if (Math.abs(fov - camera.fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();
}
S.ilerle = ilerle;
S.cizKare = () => { S.once.forEach(f => f()); S.ciz(); };

let oran = Number(soru.get('oran') ?? Math.min(devicePixelRatio, 1.5));
function boyutla() {
  renderer.setPixelRatio(oran); renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 60 : 44; camera.updateProjectionMatrix();
  const b = renderer.getDrawingBufferSize(new THREE.Vector2()); S.boyut.forEach(f => f(b.x, b.y));
}

for (const ad of liste.slice(0, ADIM)) await (await import(`./adimlar/${ad}`)).kur(S);
boyutla(); addEventListener('resize', boyutla);

const ad = ADIM ? liste[ADIM - 1].replace(/^\d+-|\.js$/g, '').replace(/-/g, ' ') : 'başlangıç';
document.getElementById('bilgi').innerHTML = `<a href="?adim=${Math.max(0, ADIM - 1)}">‹</a><span>${ADIM} · ${ad}</span><a href="?adim=${Math.min(liste.length, ADIM + 1)}">›</a>`;
addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) location.search = `?adim=${Math.min(liste.length, Math.max(0, ADIM + d))}`; });

// ---- döngü. Kare süresi 24 ms'yi aşarsa çözünürlüğü kademe kademe düşürür
let son = 0, toplam = 0, say = 0;
S.dur = soru.has('dur');                                // ?dur → kendiliğinden akmaz, S.ilerle() ile kare kare gezilir
if (!S.dur) renderer.setAnimationLoop(ms => {
  const dt = Math.min(.05, (ms - son) / 1000 || .016); toplam += ms - son; son = ms;
  ilerle(dt); S.cizKare();
  if (++say === 90) { if (toplam / 90 > 24 && oran > .75 && !soru.has('oran')) { oran = Math.max(.75, oran * .8); boyutla(); } say = toplam = 0; }
});
S.hazir = true;
