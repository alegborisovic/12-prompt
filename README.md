# "Gerçekçi yap" yerine 12 prompt

<img src="gorseller/bas.jpg" width="720" alt="Son adımdan bir kare">

Yapay zekâya 3 boyutlu sahne yaptırmak için 1 başlangıç promptu ve 12 teknik prompt. Her birinde gerçek ölçüler, çalışan kod, bilinen tuzaklar ve kontrol listesi var.

Aşağıdaki bütün kareler bu promptlardaki kodun çıktısı. Hepsi tarayıcıda canlı çalışıyor, hazır görsel ya da model kullanılmıyor.

## Nasıl kullanılır

1. Kod yazabilen bir yapay zekâ aç. Dosya oluşturabilen bir araç en rahatı.
2. **Başlangıç** promptunu yapıştır, sonra 12 promptu sırayla ve **birer birer** gönder.
3. Her adımdan sonra ekrana bak, promptun sonundaki kontrol listesi tamamsa sıradakine geç.

Promptun tamamını kopyalamak için kutunun sağ üstündeki kopyala düğmesine bas.

**Önce çalışanı görmek istersen:** Yeşil **Code** düğmesinden **Download ZIP** ile indir, `ornek` klasöründe şunu çalıştır:

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` aç. Sol ve sağ ok tuşları adımlar arasında gezdirir, O gölgeli köşeleri, G renk ayarını açıp kapatır.

## Nerede denendi

Promptlardaki kod bu sayfadan geri çekilip sıfırdan kuruldu, her adım ayrı ayrı açıldı, konsolda hata çıkmadı. Three.js 0.186.1, Chromium, MacBook M1. Son adım 720 x 1280 boyutta saniyede yaklaşık 60 kare çalıştı. Telefonda ve Safari'de denenmedi. Yapay zekâ kodu kısaltır ya da değiştirirse sonuç farklı olabilir, o yüzden promptlar "aynen oluştur" diyor.

## Başlangıç

**Gri zemin, kutu araba, sağlam iskelet.**

<img src="gorseller/k0.jpg" width="480" alt="Başlangıç adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Three.js ile tarayıcıda çalışan bir sahnenin iskeletini kur. Sahne: düz bir zeminde giden kutu araba, kamera arabanın 7,9 metre arkasında ve 1,6 metre yukarıda. Bu mesajdan sonra 12 mesaj daha gelecek, her biri grafiği bir kademe yükseltecek. İskelet buna hazır olsun.

NASIL ÇALIŞACAĞIZ
- Aşağıdaki dört dosyayı AYNEN oluştur. Kod denendi, kısaltma, "geri kalanı aynı" deme, yeniden adlandırma.
- Her adım adimlar/ içinde ayrı bir dosya olacak ve kur(S) fonksiyonu verecek. Yeni adım geldiğinde yalnız o dosyayı ekle ve adimlar/liste.js'e adını yaz. Önceki dosyalara dokunma.
- Three.js sürümü 0.186.1'e sabit. Yükseltme: 0.188'de ambient occlusion eklentisi (GTAOPass) kaldırıldı, 6. adım çalışmaz.
- 1 birim = 1 metre. Araba -z yönüne gider.
- Rastgelelik yalnız tohum() ile. Math.random kullanma, şehir her açılışta aynı kalsın.

KLASÖR
index.html · main.js · yapi.js · adimlar/liste.js

=== index.html ===
```html
<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>12 terim</title>
<style>
  html, body { margin: 0; height: 100%; overflow: hidden; background: #0b0c10; }
  canvas { display: block; }
  #bilgi { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); display: flex; gap: 6px;
    align-items: center; font: 600 15px system-ui, sans-serif; color: #fff; white-space: nowrap; }
  #bilgi a, #bilgi span { padding: 10px 14px; border-radius: 10px; background: #000a; color: #fff; text-decoration: none; }
</style>
<div id="bilgi"></div>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.186.1/examples/jsm/"
} }
</script>
<script type="module" src="./main.js"></script>
</html>
```
=== yapi.js ===
```js
// Kodla modelleme aleti. Ölçüler metre, uv de metre: doku ölçüsü her yüzeyde aynı çıkar.
import * as THREE from 'three';
export const tohum = a => () => {                       // Math.random yerine: her açılışta aynı şehir
  a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
export const yumusak = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const egri = nok => x => {                        // [[x, y], ...] noktalarından yumuşak geçen eğri
  if (x <= nok[0][0]) return nok[0][1];
  for (let i = 1; i < nok.length; i++) if (x <= nok[i][0])
    return nok[i - 1][1] + (nok[i][1] - nok[i - 1][1]) * yumusak(nok[i - 1][0], nok[i][0], x);
  return nok[nok.length - 1][1];
};
export class Yapi {
  constructor() { this.gruplar = {}; this.matris = null; this.mal('duz', '#888'); }
  mal(ad, renk = '#ffffff') {                            // bundan sonraki parçalar bu malzemeye yazılır
    this.g = this.gruplar[ad] ??= { p: [], n: [], c: [], u: [], it: [], i: [] };
    this.renk = new THREE.Color(renk).toArray(); return this;
  }
  kose(p, n, u = 0, v = 0, it = [0, 0, 0]) {
    if (this.matris) {
      p = new THREE.Vector3(...p).applyMatrix4(this.matris).toArray();
      n = new THREE.Vector3(...n).transformDirection(this.matris).toArray();
      it = new THREE.Vector3(...it).applyMatrix3(new THREE.Matrix3().setFromMatrix4(this.matris)).toArray();
    }
    const g = this.g; g.p.push(...p); g.n.push(...n); g.c.push(...this.renk); g.u.push(u, v); g.it.push(...it);
    return g.p.length / 3 - 1;
  }
  dort(a, e1, e2, uv = null, it = () => [0, 0, 0]) {     // dörtgen: köşe + iki kenar. Normal = e1 x e2
    const n = new THREE.Vector3(...e1).cross(new THREE.Vector3(...e2)).normalize().toArray();
    const [u0, v0] = uv ?? [0, 0], u1 = uv?.[2] ?? u0 + Math.hypot(...e1), v1 = uv?.[3] ?? v0 + Math.hypot(...e2);
    const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => {
      const p = [0, 1, 2].map(k => a[k] + e1[k] * s + e2[k] * t);
      return this.kose(p, n, u0 + (u1 - u0) * s, v0 + (v1 - v0) * t, it(p));
    });
    this.g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this;
  }
  kutu(x, y, z, en, boy, der, it) {                      // merkez ve tam ölçü
    const a = en / 2, b = boy / 2, c = der / 2;
    this.dort([x - a, y - b, z + c], [en, 0, 0], [0, boy, 0], null, it).dort([x + a, y - b, z - c], [-en, 0, 0], [0, boy, 0], null, it);
    this.dort([x + a, y - b, z + c], [0, 0, -der], [0, boy, 0], null, it).dort([x - a, y - b, z - c], [0, 0, der], [0, boy, 0], null, it);
    return this.dort([x - a, y + b, z + c], [en, 0, 0], [0, 0, -der], null, it).dort([x - a, y - b, z - c], [en, 0, 0], [0, 0, der], null, it);
  }
  yuzey(P, { kapali = false, ters = false, mal = null } = {}) {  // P[i][j] = [x,y,z] ızgarası, yumuşak normal
    const N = P.length, M = P[0].length, V = q => new THREE.Vector3(...q);
    const normal = (i, j) => {
      const j1 = kapali ? (j + 1) % (M - 1) : Math.min(M - 1, j + 1), j0 = kapali ? (j - 1 + M - 1) % (M - 1) : Math.max(0, j - 1);
      return V(P[Math.min(N - 1, i + 1)][j]).sub(V(P[Math.max(0, i - 1)][j])).cross(V(P[i][j1]).sub(V(P[i][j0])))
        .normalize().multiplyScalar(ters ? -1 : 1).toArray();
    };
    const nn = P.map((r, i) => r.map((_, j) => normal(i, j)));
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < M - 1; j++) {
      if (mal) { const m = mal(i, j); if (!m) continue; this.mal(...m); }
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => this.kose(P[a][b], nn[a][b], b / (M - 1), a));
      ters ? this.g.i.push(q[0], q[2], q[1], q[0], q[3], q[2]) : this.g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    return this;
  }
  boru(a, b, r0, r1 = r0, n = 12) {                      // a'dan b'ye silindir ya da koni, uçları kapalı
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), y = B.clone().sub(A).normalize();
    const x = new THREE.Vector3(...(Math.abs(y.y) > .9 ? [1, 0, 0] : [0, 1, 0])).cross(y).normalize(), z = x.clone().cross(y);
    const halka = (P, r) => Array.from({ length: n + 1 }, (_, j) => P.clone()
      .addScaledVector(x, r * Math.cos(j / n * Math.PI * 2)).addScaledVector(z, r * Math.sin(j / n * Math.PI * 2)).toArray());
    this.yuzey([halka(A, r0), halka(B, r1)], { kapali: true });
    for (const [P, r, s] of [[A, r0, -1], [B, r1, 1]]) if (r > .01) {
      const N = y.clone().multiplyScalar(s).toArray(), o = this.kose(P.toArray(), N), h = halka(P, r).map(q => this.kose(q, N));
      for (let j = 0; j < n; j++) this.g.i.push(o, h[s > 0 ? j : j + 1], h[s > 0 ? j + 1 : j]);
    }
    return this;
  }
  kure(x, y, z, rx, ry = rx, rz = rx, n = 16, m = 10) {
    const P = []; for (let i = 0; i <= m; i++) { const f = i / m * Math.PI; P.push(Array.from({ length: n + 1 }, (_, j) => {
      const a = j / n * Math.PI * 2; return [x + rx * Math.sin(f) * Math.cos(a), y + ry * Math.cos(f), z + rz * Math.sin(f) * Math.sin(a)]; })); }
    return this.yuzey(P, { kapali: true, ters: true });
  }
  bitir() {                                              // { malzeme adı: BufferGeometry }
    return Object.fromEntries(Object.entries(this.gruplar).filter(([, g]) => g.i.length).map(([ad, g]) => {
      const b = new THREE.BufferGeometry(), f = (k, n) => new THREE.Float32BufferAttribute(k, n);
      b.setAttribute('position', f(g.p, 3)); b.setAttribute('normal', f(g.n, 3)); b.setAttribute('color', f(g.c, 3));
      b.setAttribute('uv', f(g.u, 2)); b.setAttribute('itme', f(g.it, 3)); b.setIndex(g.i); return [ad, b];
    }));
  }
}
```
=== main.js ===
```js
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
```
=== adimlar/liste.js ===
```js
// Her promptta buraya bir dosya adı eklenir. Sıra önemli.
export default [
];
```

S NESNESİNDE NE VAR (sonraki adımlar bunları kullanır)
- S.kare: her karede çağrılan fonksiyonlar, fn(dt, t).  S.once: çizimden hemen önce.  S.boyut: pencere değişince.
- S.malzeme('ad'): ortak malzeme. Adı "isik" ya da "tabela" ile başlayan ışık saçar, gölge almaz.
- S.herMalzeme(f): şimdiki ve sonradan gelecek bütün malzemelere uygular.
- S.yama(malzeme, 'ad', f): shader'a ekleme yapar. onBeforeCompile'a doğrudan yazma, önceki adımın yamasını silersin.

NASIL AÇILIR
Klasörde "python3 -m http.server 8000" çalıştır, tarayıcıda http://localhost:8000 aç. Dosyaya çift tıklamak olmaz, tarayıcı modülleri file:// adresinden yüklemez.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Gri zeminde sarı kutu araba görünüyor, hafifçe sağa sola salınıyor.
2. Tarayıcı konsolunda hata ve uyarı yok.
3. Alttaki kutuda "0 · başlangıç" yazıyor. Adımlar eklendikçe ok tuşlarıyla önceki hâle dönülebilecek.
````

</details>

## 1. Displacement

**Dümdüz zemin şehir olur.**

<img src="gorseller/k1.jpg" width="480" alt="Displacement adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Displacement. Dümdüz zemini şehre çevir. Boyama ya da görsel yapıştırma değil: köşeler (vertex) gerçekten yer değiştirsin. Açılışta binalar zeminden yükselsin, sonra pencereler duvarın içine gömülsün.

TEKNİK ŞARTLAR
- Her köşe iki bilgi taşır: son yeri (position) ve zeminden oraya ne kadar itildiği (itme, vec3). Vertex shader itmeyi 0'dan 1'e açar: önce yükseklik (0-0,8 arası), sonra pencere derinliği (0,75-1 arası).
- Yolun yarı eni 8,6 m. Bina yüzü merkezden 13 m. Bina boyu 12-70 m, üs 1,6 ile dağıtılır: çoğu alçak, azı kule. Hepsi aynı boy olursa şehir sahte durur.
- Kat 3,3 m, cam kulede 3,8 m. Pencere 32 cm içeride, cam kulede 14 cm. Giriş katı 4,6 m: vitrin, tente, tabela.
- Şehir 192 metrelik tek bloktur, InstancedMesh ile 5 kez dizilir. Araba ilerledikçe geride kalan blok öne taşınır.

adimlar/01-displacement.js dosyasını AYNEN oluştur, adimlar/liste.js dizisine '01-displacement.js' ekle:
```js
// Düz zemin şehir olur. Her köşe son yerini bilir, "itme" özelliği de zeminden ne kadar itildiğini tutar.
import * as THREE from 'three';
import { Yapi, tohum } from '../yapi.js';
export const BLOK = 192, YOL = 8.6, KALDIRIM = 13;       // metre: blok boyu, yolun yarı eni, bina yüzünün x'i
const RENK = ['#a9563c', '#cdb48c', '#7f9a98', '#bd7f52', '#75636c', '#d8cbb6', '#97433b', '#62798a', '#c0955f', '#8a7c65'];
const YATAY = [['KAFE', '#1c2a4a', '#ffd36b'], ['ÇİÇEKÇİ', '#d8466a', '#fff4ee'], ['KİTAPÇI', '#123f3a', '#8effd8'], ['PASTANE', '#f0c230', '#7a1f2e'],
  ['TERZİ', '#2a1836', '#ff8df0'], ['OYUNCAK', '#1f6fe0', '#ffffff'], ['KEBAP', '#c42a22', '#ffe9b8'], ['BERBER', '#e8e4da', '#22304a']];
const DIKEY = [['OTEL', '#ff3d8b'], ['ÇAY', '#ffb02e'], ['SİNEMA', '#35e0ff'], ['KAHVE', '#ff7a35'], ['OYUN', '#8dff5a'], ['BALIK', '#5aa0ff']];

function tabelaDokusu() {                                // sol yarı 8 yatay tabela, sağ yarı 6 dikey neon
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle';
  YATAY.forEach(([s, zemin, yazi], i) => { x.fillStyle = zemin; x.fillRect(0, i * 128, 512, 128); x.fillStyle = yazi; x.font = '800 78px system-ui, sans-serif'; x.fillText(s, 256, i * 128 + 68, 460); });
  DIKEY.forEach(([s, r], i) => {
    const w = 512 / 6, x0 = 512 + i * w, h = 960 / s.length; x.fillStyle = '#0c0a18'; x.fillRect(x0, 0, w, 1024);
    x.strokeStyle = x.fillStyle = r; x.lineWidth = 7; x.strokeRect(x0 + 8, 8, w - 16, 1008); x.font = `800 ${Math.min(74, h * .9)}px system-ui, sans-serif`;
    [...s].forEach((harf, j) => x.fillText(harf, x0 + w / 2, 32 + h * (j + .5), w - 26));
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Yerel eksen: ön yüz x = 0 düzleminde ve +x'e bakar, bina -z yönünde uzar.
function bina(Y, R, w, H, renk) {
  const cam = H > 42 && R() < .6, KAT = cam ? 3.8 : 3.3, ZEMIN = 4.6, kat = Math.max(2, Math.floor((H - ZEMIN) / KAT)), D = 16;
  const it = p => [Math.max(-.5, Math.min(.5, p[0])), p[1], 0], duvar = cam ? 'metalduvar' : 'duvar'; H = ZEMIN + kat * KAT;
  const n = Math.round(w / (cam ? 2.1 : 2.7)), cw = w / n, en = cw * (cam ? .84 : .5), pay = (cw - en) / 2, alt = cam ? .5 : .95, ust = cam ? .3 : .6, DER = cam ? .14 : .32;
  if (cam) renk = '#4a5868';
  for (let k = 0; k < kat; k++) {
    const y = ZEMIN + k * KAT, h = KAT - alt - ust;
    Y.mal(duvar, renk).dort([0, y, 0], [0, 0, -w], [0, alt, 0], [0, y], it).dort([0, y + alt + h, 0], [0, 0, -w], [0, ust, 0], [0, y + alt + h], it);
    for (let i = 0; i < n; i++) {
      const z = -i * cw, z0 = z - pay, z1 = z0 - en, y0 = y + alt, y1 = y0 + h;
      Y.mal(duvar, renk).dort([0, y0, i ? z + pay : 0], [0, 0, i ? -2 * pay : -pay], [0, h, 0], [-z, y0], it);
      if (i === n - 1) Y.dort([0, y0, z1], [0, 0, -pay], [0, h, 0], [-z1, y0], it);
      Y.dort([-DER, y0, z0], [DER, 0, 0], [0, 0, -en], null, it).dort([0, y1, z0], [-DER, 0, 0], [0, 0, -en], null, it);          // pencere boşluğunun içi
      Y.dort([0, y0, z0], [-DER, 0, 0], [0, h, 0], null, it).dort([-DER, y0, z1], [DER, 0, 0], [0, h, 0], null, it);
      const yanan = R() < .16; Y.mal(yanan ? 'isikpencere' : 'cam', yanan ? ['#ffcf87', '#ffe2ad', '#ffb765'][R() * 3 | 0] : '#26323d').dort([-DER, y0, z0], [0, 0, -en], [0, h, 0], null, it);
    }
    if (!cam && k % 3 === 0) Y.mal('tas', '#cbbfae').kutu(.07, y + .05, -w / 2, .34, .22, w, it);
  }
  // giriş katı: vitrin, tente, tabela
  const m = Math.max(1, Math.round(w / 7)), dw = w / m;
  Y.mal('tas', '#5d5751').dort([0, 0, 0], [0, 0, -w], [0, .5, 0], [0, 0], it).dort([0, 3.5, 0], [0, 0, -w], [0, ZEMIN - 3.5, 0], [0, 3.5], it);
  for (let i = 0; i < m; i++) {
    const z = -i * dw, t = R() * 8 | 0, r = ['#c8323a', '#2f7d6b', '#e0a02c', '#3a5fa8', '#7c3f8e'][R() * 5 | 0];
    Y.mal('tas', '#5d5751').kutu(-.1, 2, z - .3, .5, 3, .6, it).kutu(-.1, 2, z - dw + .3, .5, 3, .6, it);
    Y.mal(R() < .6 ? 'isikvitrin' : 'cam', R() < .5 ? '#ffd9a0' : '#ffc27a').dort([-.35, .5, z - .6], [0, 0, -dw + 1.2], [0, 3, 0], null, it);
    Y.mal('tabela').dort([.06, 3.62, z - dw / 2 + 1.9], [0, 0, -3.8], [0, .8, 0], [0, 1 - (t + 1) / 8, .5, 1 - t / 8], it);
    Y.mal('tente', r).dort([1.5, 2.75, z - .5], [0, 0, -dw + 1], [-1.45, .75, 0], null, it).dort([1.5, 2.5, z - .5], [0, 0, -dw + 1], [0, .25, 0], null, it);
  }
  if (R() < .55) { const s = R() * 6 | 0, z = -1.2 - R() * (w - 3), y = 6.2; for (const q of [-1, 1])            // dikey neon, iki yüzlü
    Y.mal('tabela').dort([q > 0 ? .25 : 1.55, y, z + q * .09], [q * 1.3, 0, 0], [0, 6.4, 0], [.5 + s / 12, 0, .5 + (s + 1) / 12, 1], it);
    Y.mal('metal', '#22242a').kutu(.9, y + 3.2, z, 1.4, 6.5, .16, it); }
  // yan yüzler, arka, çatı, korniş
  Y.mal(duvar, renk).dort([-D, 0, 0], [D, 0, 0], [0, H, 0], null, it).dort([0, 0, -w], [-D, 0, 0], [0, H, 0], null, it).dort([-D, 0, -w], [0, 0, w], [0, H, 0], null, it);
  Y.mal('tas', '#57534f').dort([0, H, 0], [0, 0, -w], [-D, 0, 0], null, it).mal('tas', cam ? '#39444f' : '#cbbfae').kutu(-.1, H + .3, -w / 2, .9, .6, w + .2, it);
  if (R() < .5) Y.mal('tas', '#6b5a48').kutu(-5, H + 2.4, -w * R(), 3, 4.8, 3, it);
}

function blok() {
  const Y = new Yapi(), R = tohum(7), yer = p => [0, p[1], 0];
  Y.mal('yol', '#6d7076').dort([-YOL, 0, 0], [2 * YOL, 0, 0], [0, 0, -BLOK]);
  for (const s of [-1, 1]) {
    Y.mal('yol', '#6d7076').dort([s > 0 ? YOL : -70, 0, 0], [70 - YOL, 0, 0], [0, 0, -16]);                      // yan sokak
    Y.mal('kaldirim', '#a39c92').kutu(s * (YOL + 6), .08, -(BLOK + 16) / 2, 12, .16, BLOK - 16, yer);
    for (let z = 0; z < BLOK; z += 8) for (const q of [2.2, 6]) Y.mal('cizgi', '#e9e6dc').dort([s * q - .07, .012, -z], [.14, 0, 0], [0, 0, -3]);
    for (let i = 0; i < 9; i++) Y.dort([s * (i * .95 + .5) - .25, .012, -3], [.5, 0, 0], [0, 0, -4]);              // yaya geçidi
    // binalar: yerel yapı döndürülerek iki yana konur
    let z = -16; while (z > -BLOK + 1) {
      let w = 14 + R() * 9; if (BLOK + z - w < 13) w = BLOK + z;
      const H = 12 + 58 * R() ** 1.6, renk = RENK[R() * RENK.length | 0];
      Y.matris = new THREE.Matrix4().makeTranslation(s * KALDIRIM, 0, s > 0 ? z - w : z).multiply(new THREE.Matrix4().makeRotationY(s > 0 ? Math.PI : 0));
      bina(Y, R, w, H, renk); Y.matris = null;
      Y.mal('tas', RENK[R() * RENK.length | 0]).kutu(s * (42 + R() * 8), 10 + H * .5, z - w / 2, 22, 20 + H, w * .8, yer);        // arka sıra
      z -= w;
    }
    for (let i = 0; i < 8; i++) {                        // sokak lambası, bayrak, ağaç
      const q = -20 - i * 22 - (s > 0 ? 9 : 0), x = s * (YOL + .7); if (q < -BLOK + 4) continue;
      Y.mal('metal', '#2b2e35').boru([x, 0, q], [x, 7.6, q], .1, .07, 8).boru([x, 7.5, q], [x - s * 2.2, 7.9, q], .06, .05, 6);
      Y.mal('isiklamba', '#ffe3b0').kutu(x - s * 2.2, 7.84, q, .8, .09, .3);
      if (i % 2) for (const f of [-1, 1]) Y.mal('kumas', '#d3283a').dort([x + s * .75 - f * .55, 4.2, q + f * .02], [f * 1.1, 0, 0], [0, 2.4, 0]);
      const a = q - 11, ax = s * (YOL + 1.5); if (a < -BLOK + 3) continue;
      Y.mal('govde', '#5a4030').boru([ax, 0, a], [ax, 2.9, a], .17, .11, 8);
      for (let j = 0; j < 5; j++) { const r = .9 + R() * .6; Y.mal('yaprak', ['#4d8a34', '#3f7a2f', '#5e9a3c'][j % 3]).kure(ax + (R() - .5) * 1.7, 3.6 + R() * 1.3, a + (R() - .5) * 1.7, r, r * .8, r, 10, 7); }
    }
    Y.mal('metal', '#2b2e35').boru([s * (YOL + .5), 0, -9], [s * (YOL + .5), 6.4, -9], .12, .09, 8).boru([s * (YOL + .5), 6.2, -9], [s * 4, 6.4, -9], .08, .06, 6).kutu(s * 4, 5.9, -9, .42, 1.2, .36);
    for (const [i, r] of ['#401014', '#3a2c0c', '#37ff7a'].entries()) Y.mal('isiktrafik', r).kure(s * 4, 6.28 - i * .36, -8.8, .13, .13, .06, 10, 6);
  }
  return Y;
}

export function kur(S) {
  S.scene.remove(S.duzZemin);
  const N = 5, parca = S.cogalt(blok(), N), m = new THREE.Matrix4(), ac = { value: 0 };
  parca.forEach(p => S.scene.add(p)); S.sehir = parca;
  const t = S.malzeme('tabela'); t.map = tabelaDokusu(); t.needsUpdate = true;
  const c = S.malzeme('cizgi'); c.polygonOffset = true; c.polygonOffsetFactor = c.polygonOffsetUnits = -2;      // çizgi yolla titreşmesin
  S.herMalzeme(mat => S.yama(mat, 'itme', sh => {        // açılışta şehir zeminden yükselir, sonra pencereler içeri çöker
    sh.uniforms.uAc = ac;
    sh.vertexShader = 'attribute vec3 itme; uniform float uAc;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float boy = smoothstep(0., .8, uAc), derin = smoothstep(.75, 1., uAc);
      transformed -= vec3(itme.x * (1. - derin), itme.y * (1. - boy), itme.z * (1. - derin));`);
  }));
  S.kare.push((dt, sn) => {
    ac.value = S.adim === 1 ? Math.min(1, sn / 2.4) : 1;
    const n = Math.floor(S.yol / BLOK);                  // şehir akmaz, geride kalan blok öne taşınır
    parca.forEach(p => { for (let i = 0; i < N; i++) p.setMatrixAt(i, m.makeTranslation(0, 0, -(n + i - 1) * BLOK)); p.instanceMatrix.needsUpdate = true; });
  });
}
```

TUZAKLAR
- Three.js'in hazır displacementMap'ini binaya kullanma: dik duvar için yüz binlerce köşe ister, normalleri de düzeltmez.
- position'a zemindeki hâli değil SON hâli yaz. Gölge ve ambient occlusion kendi shader'ını kullanır, itmeyi bilmez. Ters kurarsan bina yükselir, gölgesi yerde kalır.
- Şerit çizgisi yolun 12 mm üstünde durur ve polygonOffset alır. Yoksa uzakta yolla titreşir.

KENDİ SAHNEN İÇİN
Yalnız blok() ve bina() değişir. Her nesnede it() fonksiyonu o noktanın zeminden ne kadar itildiğini döndürsün.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Sayfa yenilenince binalar yaklaşık 2,4 saniyede yükseliyor, pencereler en son gömülüyor.
2. Bir dakika boyunca boşluk açılmıyor, şehir hep dolu.
3. Pencere kenarında duvar kalınlığı görünüyor.
````

</details>

## 2. Blender

**Kutular arabaya dönüşür.**

<img src="gorseller/k2.jpg" width="480" alt="Blender adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Kutu arabayı gerçek bir modele çevir: alçak, geniş, arka kanatlı yarış arabası. Blender'daki modelleme mantığını kodla uygula: loft, mirror, torna, ayrı malzeme yuvaları. Trafiğe de aynı modelden 24 araç koy.

TEKNİK ŞARTLAR
- Gövde loft: burundan arkaya 7 cm'de bir 65 kesit. Üç eğri biçimi verir: yarı en (EN), omuz yüksekliği (OMUZ), kaput yüksekliği (ORTA). Sağ yarı çizilir, sol yarı aynalanır.
- Ölçü: boy 4,5 m, en 2,1 m, yükseklik 1,24 m, teker yarıçapı 36 cm, dingiller z = -1,38 ve 1,32.
- Çamurluk oyuğu kesitin alt kenarını teker merkezinden 47 cm uzağa iter. Teker gövdeye girmez.
- Ayrı malzemeler: boya, aracami, krom, siyah, lastik, isikstop, isikfar, tabelaplaka. 4. adım (PBR) her birine kendi değerini verecek.
- Tekerler ayrı nesnedir. Dönüş açısı = gidilen yol / yarıçap. Göz kararı hız verme, teker kayar gibi durur.
- Trafik InstancedMesh: 24 araç, 96 teker, her aracın kendi rengi. Geride kalan öne geçer.

adimlar/02-blender.js dosyasını AYNEN oluştur, liste.js'e '02-blender.js' ekle:
```js
// Kutu araba gerçek modele döner. Blender'daki "loft": burundan arkaya 65 kesit, kesitlerin arası yumuşak yüzey.
import * as THREE from 'three';
import { Yapi, egri, tohum } from '../yapi.js';
const TEKER = [[-.87, .35, -1.38], [.87, .35, -1.38], [-.88, .36, 1.32], [.88, .36, 1.32]];     // ön -z, arka +z

function plaka(yazi) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d');
  x.fillStyle = '#f3f3ee'; x.fillRect(0, 0, 512, 112); x.fillStyle = '#1f55c8'; x.fillRect(0, 0, 52, 112);
  x.fillStyle = '#15161a'; x.font = '800 84px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(yazi, 282, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function govde() {
  const Y = new Yapi(), KARA = ['siyah', '#0d0e12'];
  // üç profil eğrisi [z, metre]: yarı en, omuz yüksekliği, kaput/orta yüksekliği
  const EN = egri([[-2.3, .74], [-2.1, .9], [-1.7, .97], [-1.35, 1], [-.7, .945], [.2, .95], [.8, .99], [1.3, 1.05], [1.9, 1.02], [2.18, .97]]);
  const OMUZ = egri([[-2.3, .46], [-2, .58], [-1.35, .74], [-.7, .77], [.3, .82], [1.3, .92], [2.18, .93]]);
  const ORTA = egri([[-2.3, .5], [-2, .63], [-1.35, .73], [-.8, .83], [.3, .9], [1.3, .93], [1.9, .96], [2.18, .97]]);
  const kesit = [], zs = []; for (let z = -2.3; z <= 2.19; z += .07) zs.push(z);
  for (const z of zs) {
    const w = EN(z), s = OMUZ(z), d = ORTA(z); let alt = .2;
    for (const c of [-1.38, 1.32]) { const q = Math.abs(z - c); if (q < .47) alt = Math.max(alt, .35 + Math.sqrt(.47 ** 2 - q * q)); }   // çamurluk oyuğu
    alt = Math.min(alt, s - .05);
    const yan = [[.965, 0], [1, .3], [1, .55], [.985, .8], [.95, .93], [.88, 1]].map(([a, k]) => [w * a, alt + (s - alt) * k]);
    const ust = [[.76, .55], [.55, .8], [.3, .95], [0, 1]].map(([a, k]) => [w * a, s + (d - s) * k + .01]);
    const y = [...yan, ...ust]; kesit.push([...y.map(([a, b]) => [a, b, z]), ...y.slice(0, -1).reverse().map(([a, b]) => [-a, b, z])]);   // mirror
  }
  Y.yuzey(kesit, { ters: true, mal: (i, j) => ['boya', j >= 8 && j <= 9 ? '#15161a' : '#ffffff'] });                                               // ortada siyah şerit
  const son = kesit[kesit.length - 1]; Y.mal('boya');                                                                                 // arka yüz
  for (let j = 0; j < son.length - 1; j++) { const a = son[j], b = son[j + 1], n = [0, .1, .99];
    const q = [[a[0], Math.max(.47, a[1]), 2.18], [b[0], Math.max(.47, b[1]), 2.18], [b[0] * .97, .47, 2.23], [a[0] * .97, .47, 2.23]].map(v => Y.kose(v, n)); Y.g.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  Y.mal(...KARA).kutu(0, .36, -2.18, 1.6, .28, .32).kutu(0, .4, 0, 1.56, .4, 4.24).kutu(0, .3, 2.05, 1.8, .22, .32);
  // stop bandı, plaka, difüzör, egzoz
  Y.mal(...KARA).kutu(0, .775, 2.215, 1.8, .17, .04).mal('isikstop', '#ff1a22').kutu(0, .79, 2.236, 1.72, .042, .024);
  for (const s of [-1, 1]) {
    Y.mal('isikstop', '#ff1a22').kutu(s * .8, .75, 2.236, .12, .09, .024).kutu(s * .64, .75, 2.236, .11, .09, .024);
    Y.mal(...KARA).kutu(s * .8, .56, 2.236, .22, .11, .03); for (const i of [2, 3]) Y.kutu(s * i * .22, .27, 2.14, .024, .24, .32);
    const n = 20, halka = [[.105, 1.95], [.112, 2.32], [.098, 2.335], [.085, 2.3], [.08, 2]].map(([r, z]) => Array.from({ length: n + 1 }, (_, j) => [s * .235 + r * Math.cos(j / n * Math.PI * 2), .37 + r * Math.sin(j / n * Math.PI * 2), z]));
    Y.mal('krom', '#d8d8dc').yuzey(halka, { kapali: true, ters: true }).mal(...KARA).boru([s * .235, .37, 1.96], [s * .235, .37, 2.0], .085);
    Y.mal('boya').kure(s * 1.02, .93, -.42, .1, .06, .075).mal('isikfar', '#fff3d8').kure(s * .66, .56, -2.12, .16, .05, .12);          // ayna, far
    Y.mal(...KARA).kutu(s * .94, 1.225, 2.02, .024, .15, .46).kutu(s * .52, 1.08, 1.98, .028, .3, .18);                                // kanat ayakları
  }
  Y.mal(...KARA).kutu(0, .585, 2.232, .6, .156, .024).mal('tabelaplaka').dort([-.27, .525, 2.247], [.54, 0, 0], [0, .12, 0], [0, 0, 1, 1]);
  // kabin: aynı loft, hücreye göre cam ya da boya
  const TAVAN = egri([[-.95, .8], [-.55, 1], [-.1, 1.175], [.35, 1.22], [.8, 1.18], [1.25, 1.05], [1.72, .93]]);
  const UST = egri([[-.95, .74], [-.2, .6], [.5, .58], [1, .56], [1.72, .6]]), ALT = egri([[-.95, .8], [0, .83], [1, .82], [1.72, .72]]);
  const kabin = [], kz = []; for (let z = -.95; z <= 1.73; z += .0893) kz.push(z);
  for (const z of kz) { const y = TAVAN(z), b = Math.min(OMUZ(z) - .02, y), w = UST(z), u = ALT(z);
    const h = [[u, b], [u * .985, b + (y - b) * .3], [(u + w) / 2, b + (y - b) * .66], [w, y - (y - b) * .13], [w * .86, y - .012], [w * .45, y + .006], [0, y + .01]];
    kabin.push([...h.map(([a, c]) => [a, c, z]), ...h.slice(0, -1).reverse().map(([a, c]) => [-a, c, z])]); }
  Y.yuzey(kabin, { ters: true, mal: (i, j) => { const k = Math.min(j, 11 - j), z = kz[i], boya = ['boya', k === 5 && z > -.12 && z < .74 ? '#15161a' : '#ffffff'], cam = ['aracami', '#10161d'];
    return k === 3 ? boya : k < 3 ? (z > .98 || Math.abs(z - .3) < .05 ? boya : cam) : z > -.12 && z < .74 ? boya : cam; } });
  // kanat: ince kanat profili, iki uca çekilmiş
  const profil = []; for (let i = 0; i <= 28; i++) { const f = Math.abs(1 - i / 14), y = (i < 14 ? 1 : -.35) * .086 * Math.sqrt(f) * (1 - f); profil.push([1.24 + .05 * f + y, 1.82 + f * .4]); }
  Y.mal(...KARA).yuzey([-.93, .93].map(x => profil.map(([y, z]) => [x, y, z])));
  return Y;
}

function teker() {
  const Y = new Yapi(), n = 32, torna = (R, ...m) => Y.mal(...m).yuzey(R.map(([r, x]) => Array.from({ length: n + 1 }, (_, j) => [x, r * Math.sin(j / n * Math.PI * 2), r * Math.cos(j / n * Math.PI * 2)])), { kapali: true });
  torna([[.245, -.145], [.3, -.15], [.342, -.142], [.358, -.115], [.36, 0], [.358, .115], [.342, .142], [.3, .15], [.245, .145]], 'lastik', '#17181b');
  torna([[.25, .13], [.235, .135], [.23, .06]], 'krom', '#c9ccd4'); torna([[.23, -.06], [.235, -.135], [.25, -.13]], 'krom', '#c9ccd4');
  Y.mal('krom', '#5a5d66').boru([-.03, 0, 0], [.03, 0, 0], .17, .17, 24).mal('krom', '#d5d8e0');
  for (const s of [-1, 1]) { Y.boru([s * .05, 0, 0], [s * .125, 0, 0], .05, .04);
    for (let i = 0; i < 5; i++) for (const y of [-.16, .16]) { Y.matris = new THREE.Matrix4().makeRotationX(i / 5 * Math.PI * 2 + y); Y.kutu(s * .1, .14, 0, .024, .2, .028); } Y.matris = null; }
  return Y;
}

export function kur(S) {
  S.araba.remove(S.kutuAraba); S.TEKER = TEKER;
  const p = S.malzeme('tabelaplaka'); p.map = plaka('12 TERİM'); p.needsUpdate = true;
  const arac = S.model(govde()); S.araba.add(arac); S.govde = arac;
  arac.children.find(m => m.material.name === 'boya').material = S.malzeme('boyasari'); S.malzeme('boyasari').color.set('#ffb000');
  const tekerler = TEKER.map(q => { const t = S.model(teker()); t.position.set(...q); S.araba.add(t); return t; });

  // trafik: aynı model, InstancedMesh. İlk 8 araç gider, kalanı kaldırım kenarında park hâlinde
  const N = 24, R = tohum(5), RENK = ['#e3262e', '#18a05a', '#2f6df0', '#f2f2f2', '#b02ae0', '#1d1f26', '#ff6a2a', '#9fb4c4'];
  const kasa = S.cogalt(govde(), N), lastik = S.cogalt(teker(), N * 4); [...kasa, ...lastik].forEach(m => S.scene.add(m));
  const boya = kasa.find(m => m.material.name === 'boya'), arac8 = Array.from({ length: N }, (_, i) => {
    boya.setColorAt(i, new THREE.Color(RENK[i % 8]));
    return i < 8 ? { x: [-4.1, 4.1][i % 2] + (R() - .5) * .5, z: i * 27 + R() * 8, v: 17 + R() * 5 } : { x: i % 2 ? 7.35 : -7.35, z: (i - 8) * 15 + R() * 4, v: 0 }; });
  const M = new THREE.Matrix4(), T = new THREE.Matrix4(), W = new THREE.Matrix4(), BOY = 240;
  S.kare.push((dt, t) => {
    tekerler.forEach(q => { q.rotation.x = -S.yol / .36; });                   // yuvarlanma: açı = yol / yarıçap
    arac8.forEach((a, i) => {
      const yol = a.z + a.v * t, z = S.yol - 24 + (((yol - S.yol + 24) % BOY) + BOY) % BOY;             // geride kalan araç öne geçer
      M.makeTranslation(a.x + (a.v ? .2 * Math.sin(t * .8 + i) : 0), 0, -z); kasa.forEach(m => m.setMatrixAt(i, M));
      TEKER.forEach((q, k) => { T.makeRotationX(-a.v * t / .36).setPosition(...q); W.multiplyMatrices(M, T); lastik.forEach(m => m.setMatrixAt(i * 4 + k, W)); });
    });
    [...kasa, ...lastik].forEach(m => { m.instanceMatrix.needsUpdate = true; });
  });
}
```

BLENDER'DA HAZIR MODELİN VARSA
Modeli .glb olarak dışa aktar: Apply Modifiers açık, +Y Up açık, ölçü metre, arabanın burnu Blender'da +Y yönüne baksın. Dosyayı araba.glb adıyla klasöre koy. kur fonksiyonunu "export async function kur(S)" yap ve "const arac = S.model(govde()); S.araba.add(arac); S.govde = arac;" satırı ile altındaki boyasari satırını şununla değiştir:
```js
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { scene: arac } = await new GLTFLoader().loadAsync('./araba.glb');
  arac.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; S.malzemeEkle('glb-' + o.material.name, o.material); } });
  S.araba.add(arac); S.govde = arac;
```

TUZAKLAR
- Bir parça görünmüyor ya da içi dışına çıkmış duruyorsa üçgen yönü terstir: o yuzey() çağrısında ters değerini değiştir. side: DoubleSide ile örtme, gölge ve yansıma bozulur.
- Kesit sayısını düşürme. 65'in altında çamurluk kenarı kırık kırık olur.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Arkadan stop bandı, plaka, iki egzoz ve kanat görünüyor.
2. Tekerler yola değiyor, yola gömülmüyor, dönüyor.
3. Trafik akıyor, araçlar bir anda belirip kaybolmuyor.
````

</details>

## 3. Normal Map

**Asfalt gerçek asfalt gibi durur.**

<img src="gorseller/k3.jpg" width="480" alt="Normal Map adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Normal map ekle. Yüzey düz kalsın ama ışık pürüz görsün: asfaltta çakıl ve çatlak, duvarda tuğla derzi, kaldırımda plaka aralığı. Haritaları indirme, kodla üret.

TEKNİK ŞARTLAR
- Harita 512 x 512, kenarları kesintisiz birleşir: bütün gürültü hücreleri mod ile sarılır.
- Gerçek ölçü: asfalt deseni 3,1 m, tuğla karosu 2 m (8 x 24 tuğla), kaldırım 2,4 m (60 cm'lik plaka).
- Asfalt = Worley taneleri (120 x 120, yaklaşık 2,6 cm) + ince çatlak (Worley'de ikinci uzaklık eksi birinci) + hafif dalga.
- Yükseklikten normale: komşu piksel farkı x güç, sonra normalize. Aynı yükseklikten gri renk haritası da çıkar, köşe rengiyle çarpılır.
- Tekrar görünmesin: aynı harita ikinci kez 0,263 ölçekte ve kaydırılarak karıştırılır.
- Uzakta söner: normal gücü 6 metrede tam, 60 metrede yüzde 12. Mipmap ve anisotropy 16 açık.

adimlar/03-normal-map.js dosyasını AYNEN oluştur, liste.js'e '03-normal-map.js' ekle:
```js
// Yüzey düz kalır, ışık pürüz görür. Haritalar kodla üretilir ve kenarları kesintisiz birleşir.
import * as THREE from 'three';
import { tohum, yumusak } from '../yapi.js';
export const BOY = 512;
function gurultu(kare, s) {                              // döşenebilir değer gürültüsü: kare x kare hücre
  const R = tohum(s), g = Float32Array.from({ length: kare * kare }, R), o = new Float32Array(BOY * BOY);
  for (let y = 0; y < BOY; y++) for (let x = 0; x < BOY; x++) {
    const u = x / BOY * kare, v = y / BOY * kare, i = u | 0, j = v | 0, a = yumusak(0, 1, u - i), b = yumusak(0, 1, v - j);
    const q = (p, r) => g[(r % kare) * kare + p % kare];  // mod alma: sağ kenar sol kenara bağlanır
    o[y * BOY + x] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  } return o;
}
export function bulut(kare, kat, s) {                    // fbm: her katta iki kat ince, yarı güçte
  const o = new Float32Array(BOY * BOY); let a = .5, t = 0;
  for (let k = 0; k < kat; k++, a /= 2) { const g = gurultu(kare << k, s + k); t += a; for (let i = 0; i < o.length; i++) o[i] += g[i] * a; }
  return o.map(q => q / t);
}
function tas(kare, s, kay = null, guc = 0) {             // Worley: en yakın iki taşa uzaklık. d1 = taş, d2 - d1 = çatlak çizgisi
  const R = tohum(s), P = Array.from({ length: kare * kare }, () => [R(), R(), R()]), d1 = new Float32Array(BOY * BOY), ara = new Float32Array(BOY * BOY), ton = new Float32Array(BOY * BOY);
  for (let y = 0; y < BOY; y++) for (let x = 0; x < BOY; x++) {
    const n = y * BOY + x, u = x / BOY * kare + (kay ? kay[n] * guc : 0), v = y / BOY * kare + (kay ? kay[(n + 9000) % kay.length] * guc : 0), i = Math.floor(u), j = Math.floor(v);
    let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) {
      const c = P[((j + q + kare) % kare) * kare + (i + p + kare) % kare], d = Math.hypot(i + p + c[0] - u, j + q + c[1] - v);
      if (d < a) { b = a; a = d; ton[n] = c[2]; } else if (d < b) b = d; }
    d1[n] = a; ara[n] = b - a;
  } return { d1, ara, ton };
}
const doku = (d, kanal) => { const t = new THREE.DataTexture(d, BOY, BOY, kanal); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 16; t.needsUpdate = true; return t; };
export function normalYap(h, guc) {                      // yükseklik → normal. Normal map asla sRGB işaretlenmez
  const d = new Uint8Array(BOY * BOY * 4), H = (x, y) => h[((y + BOY) % BOY) * BOY + (x + BOY) % BOY];
  for (let y = 0; y < BOY; y++) for (let x = 0; x < BOY; x++) {
    const a = (H(x - 1, y) - H(x + 1, y)) * guc, b = (H(x, y - 1) - H(x, y + 1)) * guc, l = Math.hypot(a, b, 1), i = (y * BOY + x) * 4;
    d[i] = (a / l * .5 + .5) * 255; d[i + 1] = (b / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  } return doku(d);
}
export function renkYap(ton) {                           // 0..1 gri. Köşe rengiyle çarpılır, bu yüzden 1'e yakın durur
  const d = new Uint8Array(BOY * BOY * 4); ton.forEach((q, i) => { d.fill(Math.min(255, Math.max(0, q * 255)), i * 4, i * 4 + 3); d[i * 4 + 3] = 255; });
  const t = doku(d); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function kur(S) {
  const f = bulut(8, 5, 11), n = BOY * BOY, bos = () => new Float32Array(n);
  // asfalt: 2-3 cm'lik taneler + ince çatlaklar. Desen 3,1 metrede bir tekrar eder
  const c = tas(120, 3), kir = tas(4, 5, f, 1.1), ah = bos(), at = bos();
  for (let i = 0; i < n; i++) {
    const tane = 1 - yumusak(.1, .75, c.d1[i]), catlak = (1 - yumusak(0, .03, kir.ara[i])) * yumusak(.42, .6, f[(i * 7 + 90) % n] + .1);
    ah[i] = tane * (.35 + .5 * c.ton[i]) + f[i] * .12 - catlak * 2.2; at[i] = .72 + tane * (c.ton[i] - .4) * .3 + (f[i] - .5) * .55 - catlak * .35;
  }
  // tuğla: 2 x 2 metrelik karoda 8 x 24 tuğla, her sıra yarım tuğla kayık
  const th = bos(), tt = bos(), R = tohum(9), ton = Array.from({ length: 24 * 8 }, R);
  for (let y = 0; y < BOY; y++) for (let x = 0; x < BOY; x++) {
    const i = y * BOY + x, r = y / BOY * 24 | 0, u = x / BOY * 8 + (r % 2) * .5, v = y / BOY * 24 - r, q = Math.floor(u) % 8, a = u - Math.floor(u);
    const m = yumusak(.01, .06, Math.min(a, 1 - a)) * yumusak(.03, .16, Math.min(v, 1 - v));                       // 0 derz, 1 tuğla yüzü
    th[i] = m * (1.3 + ton[r * 8 + q] * .4) + f[i * 3 % n] * .5; tt[i] = m * (.74 + ton[r * 8 + q] * .26) + (1 - m) * .95 + (f[i] - .5) * .25;
  }
  // kaldırım: 60 cm'lik plakalar
  const kh = bos(), kt = bos(); for (let i = 0; i < n; i++) { const u = (i % BOY) / BOY * 4 % 1, v = (i / BOY | 0) / BOY * 4 % 1, m = yumusak(.0, .03, Math.min(u, 1 - u, v, 1 - v));
    kh[i] = m * 1.4 + f[i] * .9; kt[i] = .7 + m * .2 + (f[i] - .5) * .5; }

  // [malzeme, normal, renk, desenin boyu (metre), normal gücü]
  const asf = normalYap(ah, 1.5), kare = [['yol', asf, renkYap(at), 3.1, .42], ['duvar', normalYap(th, 1.4), renkYap(tt), 2, 1.1], ['kaldirim', normalYap(kh, 1.3), renkYap(kt), 2.4, .9]];
  const uUzak = { value: 60 };
  for (const [ad, nor, ren, boy, guc] of kare) {
    const m = S.malzeme(ad); m.normalMap = nor; m.map = ren; m.normalScale.setScalar(guc);
    nor.repeat.setScalar(1 / boy); ren.repeat.setScalar(1 / boy);                                                   // uv metre: tekrar = 1 / boy
    S.yama(m, 'iki-olcek', sh => {
      sh.uniforms.uUzak = uUzak;
      sh.fragmentShader = 'uniform float uUzak;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          diffuseColor.rgb *= mix(1., texture2D(map, vMapUv * .263 + .37).g * 1.25, .7);                              // ikinci ölçek: tekrar belli olmaz`)
        .replace('#include <normal_fragment_maps>', `
          vec2 ince = texture2D(normalMap, vNormalMapUv).xy * 2. - 1., kaba = texture2D(normalMap, vNormalMapUv * .263 + .37).xy * 2. - 1.;
          float yakin = 1. - smoothstep(6., uUzak, vViewPosition.z);                                                  // uzakta söner: karıncalanma olmaz
          vec3 pn = vec3((ince + kaba * .05) * normalScale * mix(.12, 1., yakin), 1.);
          normal = normalize(tbn * pn);`);
    });
    m.needsUpdate = true;
  }
}
```

TUZAKLAR
- Normal haritası sRGB DEĞİLDİR. colorSpace atarsan bütün yüzey yana yatık ışık alır. Renk haritası ise sRGB'dir.
- Güneş alçaktan geldiği için pürüz olduğundan kat kat büyük görünür. Asfaltın gücü bu yüzden 0,42. 1 yaparsan yol arnavut kaldırımına döner.
- Uzakta sönmeyen normal map araba giderken karıncalanır. Çözümü çözünürlük artırmak değil, uzakta kısmaktır.

KENDİ SAHNEN İÇİN
kare listesine [malzeme adı, normal, renk, desenin boyu (metre), güç] satırı ekle. Yüzeyin uv'si metre cinsinden olmalı.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Yakındaki asfaltta tane ve tek tük çatlak var, uzakta yol sakin.
2. Tuğla sıraları yatay ve her binada aynı boyda.
3. Karoların birleştiği yerde çizgi yok, tekrar eden leke göze batmıyor.
````

</details>

## 4. PBR

**Metal metale, su suya benzer.**

<img src="gorseller/k4.jpg" width="480" alt="PBR adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Bütün malzemeleri PBR'a geçir. Her yüzey gerçekteki gibi davransın, metal bir şey yansıtsın, yolun bir kısmı ıslak olsun ve üstünde şehir görünsün.

TEKNİK ŞARTLAR
- Değerler TABLO'da: roughness, metalness, clearcoat, yansıma gücü. Örnek: boya 0,34 ve tam vernik · krom 0,16 ve metal 1 · cam 0,05 · lastik 0,88 · tuğla 0,90.
- Metalin kendi rengi yoktur, çevresini gösterir. scene.environment verilmezse krom simsiyah kalır. Burada küçük bir stüdyo sahnesinden PMREM ile üretilir, 7. adımda gerçek gökyüzüyle değişir.
- Araba çevresini canlı yansıtır: arabanın yerinden 128 piksellik CubeCamera, 3 karede bir.
- Islaklık dünya konumuna bağlı lekedir (27 m ve 7,3 m ölçekli iki gürültü): kuru 0,82, nemli 0,42, su birikintisi 0,045 roughness. Islak yer koyulaşır, suyun üstünde pürüz yok olur.
- Su yansıması: dünya, yolun altındaki aynalanmış kameradan yarım çözünürlükte bir kez daha çizilir. Fresnel 0,03 + 0,97 x (1 - cos)^4,2: ayağının dibi az, uzak çok yansıtır.

adimlar/04-pbr.js dosyasını AYNEN oluştur, liste.js'e '04-pbr.js' ekle:
```js
// Her malzeme gerçekteki gibi davranır: pürüz (roughness), metal (metalness), vernik (clearcoat) ve yansıtacak bir çevre.
import * as THREE from 'three';
import { bulut, renkYap } from './03-normal-map.js';
// malzeme: [roughness, metalness, clearcoat, envMapIntensity]
const TABLO = {
  boya: [.34, .25, 1, 1], boyasari: [.34, .1, 1, 1.7], aracami: [.05, 0, 0, 1.3], krom: [.16, 1, 0, 1.2], siyah: [.42, 0, .3, .8], lastik: [.88, 0, 0, .6],
  cam: [.06, 0, 0, 1.4], metalduvar: [.38, .55, 0, 1], metal: [.45, .8, 0, 1], duvar: [.9, 0, 0, .8], tas: [.82, 0, 0, .8], kaldirim: [.78, 0, 0, .8], yol: [.82, 0, 0, .8],
  cizgi: [.6, 0, 0, .8], yaprak: [.7, 0, 0, .8], govde: [.95, 0, 0, .6], kumas: [.85, 0, 0, .8], tente: [.8, 0, 0, .8],
};
function studyo() {                                      // geçici çevre: açık gök, koyu zemin, iki yanda parlak pencere. 7. adımda gerçek gökle değişir
  const s = new THREE.Scene(), kutu = (x, y, z, a, b, c, r, g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), new THREE.MeshBasicMaterial({ color: new THREE.Color(r).multiplyScalar(g), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  kutu(0, 0, 0, 100, 100, 100, '#a9cbe8', .75); kutu(0, -14, 0, 99, 20, 99, '#4c4b4d', .5);
  for (let i = -3; i < 4; i++) for (const q of [-1, 1]) kutu(q * 38, 6 + (i & 1) * 7, i * 13, 1, 16, 5, '#ffffff', 2.4);
  return s;
}

export function kur(S) {
  const pm = new THREE.PMREMGenerator(S.renderer);
  S.scene.environmentIntensity = 1.35; S.scene.environment = pm.fromScene(studyo(), .02).texture; S.pmrem = pm;
  S.ortam.intensity = .5;                                // ortam ışığı artık çevreden geliyor, iki kez sayma
  S.herMalzeme(m => {
    const d = TABLO[m.name]; if (!d || m.isMeshBasicMaterial) return;
    [m.roughness, m.metalness, m.clearcoat, m.envMapIntensity] = d; m.clearcoatRoughness = .04; m.needsUpdate = true;
  });

  // ---- araba çevresini yansıtır: arabanın yerinden 6 yöne küçük çekim, 3 karede bir
  S.malzeme('yol').specularIntensity = .6;
  const kup = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const kupKamera = new THREE.CubeCamera(.5, 700, kup); S.scene.add(kupKamera);
  for (const ad of ['boyasari', 'aracami', 'krom', 'siyah']) S.malzeme(ad).envMap = kup.texture;

  // ---- ıslak yol: dünya yolun altından bir kez daha çizilir, su birikintisi onu gösterir
  const ayna = new THREE.PerspectiveCamera(), hedef = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 2 });
  const matris = new THREE.Matrix4(), u = { uAyna: { value: hedef.texture }, uAynaM: { value: matris }, uIslak: { value: renkYap(bulut(4, 4, 21)) }, uAynaVar: { value: 0 } };
  u.uIslak.value.colorSpace = THREE.NoColorSpace; S.ayna = u;
  S.boyut.push((w, h) => hedef.setSize(w * .5, h * .5));
  const yerUstu = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -.02)], gor = new THREE.Vector3(), yol = S.sehir.filter(p => ['yol', 'cizgi'].includes(p.material.name));
  let say = 0;
  S.once.push(() => {
    const { renderer: r, scene, camera: c } = S, otoGolge = r.shadowMap.autoUpdate;
    u.uAynaVar.value = 0; yol.forEach(m => { m.visible = false; });
    // aynadaki kamera: konum, bakış ve yukarı yönü y = 0'a göre ters. Matrisi elle ters çevirme, üçgenlerin yönü bozulur
    ayna.position.copy(c.position).setY(-c.position.y); c.getWorldDirection(gor); gor.y *= -1;
    ayna.up.set(0, 1, 0).applyQuaternion(c.quaternion); ayna.up.y *= -1; ayna.up.negate();
    ayna.lookAt(gor.add(ayna.position)); ayna.projectionMatrix.copy(c.projectionMatrix); ayna.projectionMatrixInverse.copy(c.projectionMatrixInverse); ayna.updateMatrixWorld();
    matris.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(ayna.projectionMatrix).multiply(ayna.matrixWorldInverse);
    r.clippingPlanes = yerUstu; r.setRenderTarget(hedef); r.clear(); r.render(scene, ayna); r.clippingPlanes = []; r.setRenderTarget(null);
    yol.forEach(m => { m.visible = true; });
    if (say++ % 3 === 0) { r.shadowMap.autoUpdate = false; S.araba.visible = false; kupKamera.position.copy(S.araba.position).setY(1.1); kupKamera.update(r, scene); S.araba.visible = true; r.shadowMap.autoUpdate = otoGolge; }
    u.uAynaVar.value = 1;
  });
  for (const ad of ['yol', 'cizgi']) S.yama(S.malzeme(ad), 'islak', sh => {
    Object.assign(sh.uniforms, u); S.dunya(sh);
    sh.fragmentShader = `uniform sampler2D uAyna, uIslak; uniform mat4 uAynaM; uniform float uAynaVar; float su, nemli;\n` + sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float leke = texture2D(uIslak, vDunya.xz / 27.).g * .7 + texture2D(uIslak, vDunya.xz / 7.3).g * .3;
        nemli = smoothstep(.36, .50, leke); su = smoothstep(.515, .575, leke);                                         // kuru → nemli → su birikintisi
        roughnessFactor = mix(mix(.82, .42, nemli), .045, su);
        diffuseColor.rgb *= mix(mix(1., .62, nemli), .38, su);                                                        // ıslak yüzey koyulaşır`)
      .replace('#include <clearcoat_normal_fragment_begin>', `normal = normalize(mix(normal, nonPerturbedNormal, su * .97));   // su düzdür, pürüz kaybolur
        #include <clearcoat_normal_fragment_begin>`)
      .replace('#include <opaque_fragment>', `
        vec3 bak = normalize(cameraPosition - vDunya), nd = inverseTransformDirection(normal, viewMatrix);
        float fres = .03 + .97 * pow(1. - max(dot(bak, nd), 0.), 4.2);
        vec4 a = uAynaM * vec4(vDunya + vec3(nd.x, 0., nd.z) * .9, 1.); vec2 uv = a.xy / a.w; vec3 y = vec3(0.);
        float yay = mix(.022, .0015, su); for (int i = -3; i <= 3; i++) y += texture2D(uAyna, uv + vec2(0., float(i) * yay)).rgb / 7.;       // nemli yerde dikey yayılır
        outgoingLight = mix(outgoingLight, y, uAynaVar * fres * mix(.45 * nemli, 1., su));
        #include <opaque_fragment>`);
  });
}
```

TUZAKLAR
- Aynadaki kamerayı matrisi eksiyle çarparak yapma: üçgenlerin yönü döner, binaların içi görünür. Konumu, bakış noktasını ve yukarı yönünü aynala, lookAt kullan.
- Ayna çizilirken yolu gizle, y = 0,02'nin altını kes (clippingPlanes). Yoksa ekran yoldan ibaret kalır.
- Çevreden ışık geldiği an HemisphereLight'ı kıs. Kısmazsan ortam ışığı iki kez sayılır, her yer solar.
- Bu adımda güneş yolda çok parlar, çünkü henüz gölge yok. Işığı kısma, 5. adım düzeltecek.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Egzoz kromu çevresini gösteriyor, siyah değil.
2. Birikintide binalar ve tabelalar baş aşağı görünüyor, araba ilerledikçe doğru kayıyor.
3. Kuru ve ıslak asfalt birbirinden ayrılıyor.
````

</details>

## 5. Shadow Map

**Gölgeler gelir.**

<img src="gorseller/k5.jpg" width="480" alt="Shadow Map adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Güneşten gelen gölgeleri ekle. Arabanın yanında keskin, uzakta yumuşak dursun, kamera ilerlerken titremesin. Yöntem: cascaded shadow maps, iki kademe.

TEKNİK ŞARTLAR
- three/addons/lights/SunLight.js kullan. Kademeleri kendisi böler, aralarını kendisi karıştırır, gölgeyi piksel ızgarasına oturtur (titremeyi bu önler).
- Kademe başına 2048 x 2048. Gölge uzaklığı 150 m. bias -0,0004, normalBias 0,035, radius 1,8, süzgeç PCF.
- Eski DirectionalLight sahneden çıkar.
- Gölge karede bir kez, ana kameraya göre hesaplanır (autoUpdate kapalı).

adimlar/05-shadow-map.js dosyasını AYNEN oluştur, liste.js'e '05-shadow-map.js' ekle:
```js
// Güneşin gözünden derinlik resmi. İki kademe: yakında keskin, uzakta geniş (cascaded shadow maps).
import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
export function kur(S) {
  const r = S.renderer; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  S.isiklar.forEach(l => S.scene.remove(l));             // eski güneş gider, kalırsa ışık ikiye katlanır
  const g = new SunLight('#ffffff', 2.6); g.position.copy(S.gunesYon);      // hedefi yok: konumundan merkeze doğru parlar
  g.castShadow = true;
  g.shadow.mapSize.set(2048, 2048);                      // kademe başına
  g.shadow.camera.far = 150;                             // gölgenin bittiği uzaklık: küçük tut, keskinlik buradan gelir
  g.shadow.bias = -.0004; g.shadow.normalBias = .035;    // leke varsa artır, gölge nesneden kopuyorsa azalt
  g.shadow.radius = 1.8;                                 // kenar yumuşaklığı
  S.scene.add(g); S.isiklar = [g];
  S.herMalzeme(m => { m.shadowSide = THREE.DoubleSide; });                  // ince parçalar (tente, bayrak) da gölge düşürsün
  // Gölge karede bir kez, ANA kameraya göre hesaplansın: yoksa aynadaki kamera kademeleri kendine göre kurar
  r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
  S.once.push(() => { r.shadowMap.needsUpdate = true; });
}
```

TUZAKLAR
- Eski CSM eklentisini (three/addons/csm/CSM.js) kullanma. 0.186.1'de aydınlatma kodu güncel değil: metalness değeri 1 olan her şey simsiyah çıkıyor, krom egzoz kapkara oluyor. Denendi.
- SunLight'ın hedefi yoktur. Konumu yöndür: position'dan merkeze doğru parlar.
- Gölge bulanıksa harita boyunu büyütmeden önce gölge uzaklığını (shadow.camera.far) kısalt. 150 yerine 600 yazarsan aynı harita 4 kat geniş alana yayılır.
- Yüzeyde çizgi çizgi leke varsa normalBias'ı 0,01'er artır. Gölge nesnenin dibinden kopuyorsa azalt.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Kule gölgeleri yola düşüyor, 4. adımdaki parlama yalnız güneşin vurduğu yerde kaldı.
2. Gölge arabanın tekerine değiyor, arada ışık çizgisi yok.
3. Araba giderken bina gölgesinin kenarı titremiyor.
4. Krom hâlâ parlıyor.
````

</details>

## 6. Ambient Occlusion

**Köşelere derinlik gelir.**

<img src="gorseller/k6.jpg" width="480" alt="Ambient Occlusion adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Ambient occlusion ekle. Işığın zor girdiği yerler kararsın: arabanın altı, tekerlek yuvası, tentenin altı, duvarla kaldırımın köşesi. Güneş alan yer kirlenmesin.

TEKNİK ŞARTLAR
- GTAOPass yalnız HARİTA üretir (output: Off). Ekranın üstüne çarpılmaz.
- Harita malzemenin içinde, yalnız dolaylı ışığa uygulanır: indirectDiffuse tam, indirectSpecular yüzde 70. directDiffuse'a, yani güneşe dokunulmaz.
- Yarıçap 0,9 m, 12 örnek, ardından Poisson süzgeci. Yarım çözünürlük yeter. Sonuca 1,75 üssü uygulanır.
- O tuşu açıp kapatır.

adimlar/06-ambient-occlusion.js dosyasını AYNEN oluştur, liste.js'e '06-ambient-occlusion.js' ekle:
```js
// Işığın zor girdiği köşeler kararır. GTAO haritası yalnız ORTAM ışığını kısar, güneş alan yere dokunmaz.
import * as THREE from 'three';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
export function kur(S) {
  const ao = new GTAOPass(S.scene, S.camera, 16, 16); ao.output = GTAOPass.OUTPUT.Off;                                // ekrana basma, yalnız haritayı üret
  ao.updateGtaoMaterial({ radius: .9, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
  const u = { uAO: { value: ao.gtaoMap }, uBoy: { value: new THREE.Vector2(1, 1) }, uAOvar: { value: 0 } };
  S.derinlik = ao.depthTexture; S.aoAcik = true;
  S.boyut.push((w, h) => { ao.setSize(w / 2 | 0, h / 2 | 0); u.uBoy.value.set(w, h); });                              // yarım çözünürlük yeter, süzgeç yumuşatır
  addEventListener('keydown', e => { if (e.key === 'o') S.aoAcik = !S.aoAcik; });                                     // O tuşu: önce / sonra
  S.once.unshift(() => { u.uAOvar.value = 0; });         // aynadaki ve küpteki çizimde kapalı: harita ana kameraya ait
  S.once.push(() => {
    const gizli = S.saydam.filter(m => m.visible); gizli.forEach(m => { m.visible = false; });                        // toz, alev derinliğe girmesin
    ao.render(S.renderer); S.renderer.setRenderTarget(null);                                                      // geçiş hedefi kendinde bırakır, geri al
    gizli.forEach(m => { m.visible = true; }); u.uAOvar.value = S.aoAcik ? 1 : 0;
  });
  S.herMalzeme(m => {
    if (m.isMeshBasicMaterial) return;
    S.yama(m, 'ao', sh => {
      Object.assign(sh.uniforms, u);
      sh.fragmentShader = 'uniform sampler2D uAO; uniform vec2 uBoy; uniform float uAOvar;\n' + sh.fragmentShader.replace('#include <aomap_fragment>', `
        float ort = mix(1., pow(texture2D(uAO, gl_FragCoord.xy / uBoy).r, 1.75), uAOvar);
        reflectedLight.indirectDiffuse *= ort; reflectedLight.indirectSpecular *= mix(1., ort, .7);                   // directDiffuse'a dokunma`);
    });
  });
}
```

TUZAKLAR
- GTAOPass'i composer'a ekleyip bırakma. O zaman güneş alan duvarı ve ışıklı tabelayı da karartır, nesnelerin çevresinde koyu hale çıkar. İnternetteki örneklerin çoğu böyledir.
- ao.render() bitince renderer kendi hedefinde kalır. setRenderTarget(null) yazılmazsa ekran simsiyah olur ve konsolda "Feedback loop" uyarısı çıkar.
- Yansıma ve küp çizimlerinde AO kapalı olmalı: harita ana kameranın ekranına ait.
- Toz, alev gibi saydam nesneler S.saydam listesine girer. Girmezse havada koyu leke bırakırlar.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. O tuşuna basınca arabanın altı ve tente altları açılıp kararıyor, gökyüzü ve tabelalar hiç değişmiyor.
2. Arabanın çevresinde koyu hale yok.
3. Duvarda kum gibi gürültü yok.
````

</details>

## 7. Atmospheric Scattering

**Güneş açar.**

<img src="gorseller/k7.jpg" width="480" alt="Atmospheric Scattering adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Düz mavi göğü atmospheric scattering ile değiştir. Güneş yolun tam karşısında, ufkun yaklaşık 8,5 derece üstünde. Çevresi altın, yukarı doğru pembe ve mor. Güneş ışığının rengi, ortam ışığı ve yansımalar AYNI hesaptan çıksın.

TEKNİK ŞARTLAR
- Tek saçılma: görüş ışını boyunca 24 adım, her adımda güneşe doğru 8 adım. Dünya yarıçapı 6371 km, atmosfer 100 km.
- Rayleigh katsayısı 5,8 / 13,5 / 33,1 x 10^-6, ölçek yüksekliği 8 km. Mie 2,1 x 10^-5, ölçek yüksekliği 1,2 km, g = 0,78. Ozon katmanı 25 km'de, tepeyi mora çeken odur.
- Toz renklidir: maviyi kırmızıdan 2,3 kat fazla yutar. Gri toz kullanırsan gün batımı sarımsı beyaz çıkar.
- Gök bir kez 512 x 256 haritaya hesaplanır. Kubbe, ışık, yansıma ve 8. adımdaki uzaklık rengi bu haritadan okur.
- Güneş ışığının rengi aynı formülün JavaScript hâlinden gelir, elle turuncu seçilmez.
- Ton eşleme ACES, pozlama 0,95. Güneş diski 22 birim parlaklıkta (HDR).

adimlar/07-atmospheric-scattering.js dosyasını AYNEN oluştur, liste.js'e '07-atmospheric-scattering.js' ekle:
```js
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
```

TUZAKLAR
- Göğü her karede yeniden hesaplama. Güneş yerinde durduğu sürece bir kez yeter, yoksa kare hızı düşer.
- Yalnız göğü değiştirip ışığı beyaz bırakma. En sık hata budur: gök akşam, sokak öğlen olur.
- Gök bembeyazsa HAVA.gunes değerini düşür, pozlamayı değil. Pozlama bütün sahneyi karartır.

KENDİ SAHNEN İÇİN
Saat: main.js'te gunesYon'un y değeri. 0,05 batarken, 0,15 bu sahne, 0,6 öğle. Hava: HAVA.toz 0,5 berrak, 2,2 bu sahne, 5 kum fırtınası.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Ufuk altın, tepe pembe-mor, arada basamak yok.
2. Güneş gören duvar sıcak, gölgedeki duvar soğuk.
3. Su birikintisi göğün rengini gösteriyor.
````

</details>

## 8. Aerial Perspective

**Şehir uçsuz bucaksız olur.**

<img src="gorseller/k8.jpg" width="480" alt="Aerial Perspective adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Aerial perspective ekle. Nesne uzaklaştıkça kontrastı düşsün ve rengi O YÖNDEKİ göğe dönsün. Ufka kat kat bina silueti koy, şehir bitmiyormuş gibi dursun.

TEKNİK ŞARTLAR
- Karışım: k = 1 - exp(-((uzaklık - 25) x 0,0034)^1,25), en çok 0,94. İlk 25 metre tertemiz.
- Yükseklik payı: 70 metrede yüzde 55'e iner, sis yerde birikir.
- Sis rengi sabit değildir. 7. adımdaki gök haritasından, bakılan yönden ve bulanık katmandan (mip 2,5) okunur. Güneşe bakan sokak altın, yan taraf mor olur.
- Siluet: 420 kule, 700 m ile 3 km arasında. Kamerayla birlikte yüzde 98,5 hızla kayar, yavaş paralaks verir.

adimlar/08-aerial-perspective.js dosyasını AYNEN oluştur, liste.js'e '08-aerial-perspective.js' ekle:
```js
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
```

TUZAKLAR
- scene.fog kullanma. Tek renktir. Ekrana doğrudan çizerken three.js onu ton eşlemeden SONRA uygular, rengi göğü tutmaz. Karışım opaque_fragment'ten hemen sonra, ton eşlemeden önce olmalı.
- Parlak sis rengini min(g, vec3(1.9)) ile kısma. Kırmızı kesilir, yeşil kalır, turuncu gün batımı sarı-yeşile döner. En büyük kanala göre üçünü birlikte ölçekle.
- Sis rengini göğün kendisi kadar parlak yapma (burada x 0,72). Aynı olursa binalar gökte erir, siluet kalmaz.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Arabanın ve ilk binaların rengi değişmedi.
2. Sokağın sonunda en az üç kademe siluet sayılıyor.
3. Güneş tarafındaki pus sıcak, köşelerdeki pus daha soğuk.
````

</details>

## 9. Spline Animasyonu

**Ejderha gelir.**

<img src="gorseller/k9.jpg" width="480" alt="Spline Animasyonu adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Caddenin üstünde kemer kemer inip çıkan 168 metrelik bir ejderha ekle. Tek parça dönmesin: gövdenin her halkası, baştan uzaklığı kadar geriden aynı spline'ı izlesin.

TEKNİK ŞARTLAR
- Yol: CatmullRomCurve3 (centripetal). Yanlara 8,5 m, yükseklik 11-25,5 m, bir tekrar 54 m ilerler ve sonsuza kadar tekrarlanır.
- Sabit hız: eğri eşit PARAMETRE değil eşit UZUNLUK aralığıyla 720 noktalık tabloya dökülür (getPointAt). Yoksa ejderha virajda hızlanıp düzlükte yavaşlar.
- Üç tekrar üretilir, yalnız ortadaki kullanılır. Eğrinin ucundaki kırıklık hiç görünmez.
- Gövde 230 halka x 22 köşe, köşeleri her karede yeniden yazılır. Yarıçap 1,6-2,15 m, kuyrukta sıfıra iner.
- Burulmama: her halkanın yukarı yönü bir önceki halkadan taşınır (parallel transport).
- Üstüne iki yavaş dalga biner. Baştan ilk 14 metrede dalga azalır, kafa sallanmaz.
- Sırtta 104 diken, 4 pençe, üst üste binen pullar (normal map + hafif yanardöner).

adimlar/09-spline-animasyonu.js dosyasını AYNEN oluştur, liste.js'e '09-spline-animasyonu.js' ekle:
```js
// Ejderha tek parça dönmez: gövdenin her halkası, baştan uzaklığı kadar geriden AYNI eğriyi izler.
import * as THREE from 'three';
import { Yapi, egri, yumusak } from '../yapi.js';
import { BOY as DB, normalYap, renkYap } from './03-normal-map.js';
const UZUN = 168, N = 230, M = 22, YESIL = '#1c8f6c', ALTIN = '#e9b04a', TURUNCU = '#ff5a2e', KEMIK = '#f6ead0';   // 168 m gövde, 230 halka, 22 köşe

// ---- yol: caddenin üstünde kemer kemer inip çıkan spline. Bir tekrar 54 m ilerler
const nok = f => new THREE.Vector3(8.5 * Math.sin(f), 11 + 14.5 * Math.cos(f) ** 2, -27 * f / Math.PI), ADET = 24;
const spline = new THREE.CatmullRomCurve3(Array.from({ length: 3 * ADET + 1 }, (_, i) => nok((i / ADET - 1) * Math.PI * 2)), false, 'centripetal');
spline.arcLengthDivisions = 3000; const uz = spline.getLengths(), L0 = uz[1000], TUR = uz[2000] - L0, TN = 720;   // yalnız orta tekrar kullanılır: uçlarda kırılma olmaz
const tablo = Array.from({ length: TN + 1 }, (_, i) => spline.getPointAt((L0 + TUR * i / TN) / uz[3000]));       // eşit UZUNLUK aralığı → sabit hız
const nokta = s => { const k = Math.floor(s / TUR), x = (s / TUR - k) * TN, i = Math.min(TN - 1, x | 0), p = tablo[i].clone().lerp(tablo[i + 1], x - i); p.z -= k * 54; return p; };

function pulDokusu() {                                   // üst üste binen kubbe pullar, altıgen dizilim, 8 x 8
  const h = new Float32Array(DB * DB), t = new Float32Array(DB * DB);
  for (let y = 0; y < DB; y++) for (let x = 0; x < DB; x++) {
    const u = x / DB * 8, v = y / DB * 8; let en = -1, ton = 0, kenar = 1;
    for (let r = Math.floor(u) - 1; r <= Math.floor(u) + 1; r++) for (let q = Math.floor(v) - 1; q <= Math.floor(v) + 1; q++) {
      const cy = q + ((r % 2 + 2) % 2) * .5 + .25, d = ((u - r - .3) / .92) ** 2 + ((v - cy) / .6) ** 2; if (d >= 1) continue;
      const z = .9 * Math.sqrt(1 - d) - (u - r) * .9; if (z > en) { en = z; kenar = d; ton = (((r % 8 + 8) % 8) * 13 + ((q % 8 + 8) % 8) * 7) % 11 / 11; } }
    h[y * DB + x] = en * 5; t[y * DB + x] = (.62 + ton * .38) * (1 - .55 * yumusak(.55, 1, kenar));
  } return [normalYap(h, 1.5), renkYap(t)];
}

function kafa() {                                        // burun -z'ye bakar, gövde +z'den bağlanır
  const Y = new Yapi(), PUL = ['ejderbas', YESIL], kesitli = (L, ...m) => { const n = 24; Y.mal(...m).yuzey(L.map(([z, y, w, h, k = 1]) => Array.from({ length: n + 1 }, (_, j) => {
    const a = j / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** .8 * w, y + Math.sign(s) * Math.abs(s) ** .85 * (s > 0 ? h : h * k), z]; })), { kapali: true }); };
  kesitli([[2.6, 0, 1.9, 1.9], [1.6, .1, 2, 1.9], [.6, .35, 2.05, 1.7], [-.4, .6, 1.85, 1.45, .7], [-1.4, .62, 1.5, 1.05, .6], [-2.6, .5, 1.12, .72, .6], [-3.8, .45, .98, .6, .6], [-4.6, .5, .95, .62, .6], [-5.1, .5, .7, .45, .6], [-5.35, .48, .1, .1]], ...PUL);
  Y.matris = new THREE.Matrix4().makeTranslation(0, -.35, .2).multiply(new THREE.Matrix4().makeRotationX(-.5));                      // alt çene: ağız açık
  kesitli([[1.4, -.5, 1.4, .7], [.4, -.5, 1.5, .62], [-.8, -.5, 1.2, .48], [-2.2, -.45, .92, .38], [-3.6, -.38, .78, .34], [-4.3, -.3, .5, .28], [-4.55, -.28, .08, .08]], ...PUL);
  Y.mal('kemik', KEMIK); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) Y.boru([s * (.98 - i * .06), -.25, -1.2 - i * .52], [s * (.94 - i * .06), .28 + (i === 4 ? .35 : 0), -1.2 - i * .52], .11, .012, 7);
  Y.mal('kemik', '#b3202c').kure(0, -.1, -2.2, .5, .1, 1.7); Y.matris = null;
  Y.mal('kemik', KEMIK); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) Y.boru([s * (1.05 - i * .025), .2, -1.3 - i * .5], [s * (1 - i * .025), -.32 - (i === 6 ? .5 : 0), -1.35 - i * .5], .12, .012, 7);
  for (const s of [-1, 1]) {
    Y.mal('isikgoz', '#ffd23a').kure(s * 1.36, 1.12, -1.35, .3, .27, .36).mal('kemik', '#120608').kure(s * 1.58, 1.12, -1.52, .09, .24, .14);
    Y.mal(...PUL).kure(s * 1.35, 1.48, -1.2, .52, .22, .75).kure(s * .55, .95, -4.7, .32, .26, .36);
    let p = [s * .85, 1.7, .3], r = .34; Y.mal('kemik', ALTIN);                                                                      // boynuz: küçülen boru parçaları
    for (let i = 0; i < 9; i++) { const a = i / 9, q = [p[0] + s * (.34 + .15 * Math.sin(a * 5)), p[1] + .55 - a * .25, p[2] + .75 - a * .5]; Y.boru(p, q, r, r * .82, 10).kure(...q, r * .82); if (i === 3) Y.boru(p, [p[0] + s * 1.2, p[1] + .9, p[2] - .2], r * .7, .03, 8); p = q; r *= .82; }
    Y.mal('kumas', TURUNCU); for (let i = 0; i < 9; i++) { const a = -1.1 + i * .32, k = i % 2; Y.boru([s * 1.7 * Math.cos(a * .8), .2 + 1.5 * Math.sin(a), 1.1], [s * (3.1 + k * .6) * Math.cos(a * .8), .2 + 2.7 * Math.sin(a), 3.1 + k * .7], .36, .02, 6); }
    p = [s * .8, .55, -4.7]; r = .1; Y.mal('kemik', ALTIN);                                                                          // bıyık
    for (let i = 0; i < 16; i++) { const a = i / 16, q = [p[0] + s * .42 * Math.cos(a * 3.4), p[1] + .38 * Math.sin(a * 6 + .4), p[2] + .42]; Y.boru(p, q, r, r * .92, 6); p = q; r *= .92; }
  }
  Y.mal('kumas', TURUNCU); for (let i = 0; i < 6; i++) Y.boru([0, 1.75, .2 + i * .5], [0, 3 + i * .15, 1.2 + i * .62], .34, .02, 6);
  return Y;
}
function pence() {
  const Y = new Yapi(); Y.mal('ejderbas', YESIL).boru([0, 0, 0], [0, -1.7, .7], .62, .45).kure(0, -1.7, .7, .5).boru([0, -1.7, .7], [0, -3, -.4], .45, .34).kure(0, -3.05, -.5, .5, .36, .6).mal('kemik', KEMIK);
  for (const a of [-.6, 0, .6]) Y.boru([Math.sin(a) * .4, -3.1, -.7], [Math.sin(a) * 1.2, -3.35, -1.5], .17, .12, 7).boru([Math.sin(a) * 1.2, -3.35, -1.5], [Math.sin(a) * 1.3, -3.95, -1.75], .13, .012, 7);
  return Y;
}

export function kur(S) {
  const [nor, ren] = pulDokusu(); for (const [ad, x, y] of [['ejder', 1, 1], ['ejderbas', 3, .5]]) { const m = S.malzeme(ad);
    m.normalMap = nor.clone(); m.map = ren.clone(); m.normalMap.repeat.set(x, y); m.map.repeat.set(x, y); m.normalScale.setScalar(.9);
    m.roughness = .38; m.metalness = .12; m.clearcoat = .5; m.clearcoatRoughness = .25; m.iridescence = .35; m.iridescenceIOR = 1.6; m.needsUpdate = true; }
  S.malzeme('kemik').roughness = .4;
  // ---- gövde: köşeleri her karede yeniden yazılan tek yüzey
  const n = N * (M + 1), poz = new Float32Array(n * 3), nrm = new Float32Array(n * 3), rnk = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = [];
  const kalin = egri([[0, 1.75], [5, 1.6], [26, 2.15], [70, 2.05], [130, 1.1], [UZUN, .06]]), sirt = new THREE.Color(YESIL), karin = new THREE.Color('#e8c48a'), c = new THREE.Color();
  for (let i = 0; i < N; i++) for (let j = 0; j <= M; j++) { const k = i * (M + 1) + j, a = j / M * Math.PI * 2;                       // a = 0 karın, π sırt
    c.copy(karin).lerp(sirt, yumusak(.55, .95, a > Math.PI ? 2 * Math.PI - a : a)); c.toArray(rnk, k * 3); uv[k * 2] = i / (N - 1) * UZUN / 3; uv[k * 2 + 1] = j / M * 4;
    if (i < N - 1 && j < M) ix.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); }
  const g = new THREE.BufferGeometry(), dizi = (a, b) => new THREE.BufferAttribute(a, b); g.setIndex(ix);
  g.setAttribute('position', dizi(poz, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', dizi(nrm, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', dizi(rnk, 3)); g.setAttribute('uv', dizi(uv, 2)); g.setAttribute('itme', dizi(new Float32Array(n * 3), 3));
  const govde = new THREE.Mesh(g, S.malzeme('ejder')); govde.castShadow = govde.receiveShadow = true; govde.frustumCulled = false;
  const bas = S.model(kafa()), dy = new Yapi(); dy.mal('kumas', TURUNCU).boru([0, -.2, .1], [0, 1.9, .95], .42, .02, 5);
  const DN = 104, diken = S.cogalt(dy, DN), ayak = [16, 16, 74, 74].map(() => { const p = S.model(pence()); S.scene.add(p); return p; });
  S.scene.add(govde, bas, ...diken); S.ejder = { bas, agiz: new THREE.Vector3(), yon: new THREE.Vector3() };

  const P = Array.from({ length: N }, () => new THREE.Vector3()), T = new THREE.Vector3(), eskiT = new THREE.Vector3(), Y0 = new THREE.Vector3(), X = new THREE.Vector3(), q = new THREE.Quaternion();
  const ORAN = TUR / 54, m4 = new THREE.Matrix4(), olc = new THREE.Vector3(), cer = Array.from({ length: N }, () => new THREE.Matrix4());
  S.kare.push((dt, t) => {
    const ileri = 46 + 18 * Math.sin(t * .33 - .6), s0 = (S.yol + ileri) * ORAN;                                                      // baş arabanın 28-64 m önünde gezinir
    for (let i = 0; i < N; i++) { const r = i / (N - 1) * UZUN, w = Math.min(1, r / 14) * .7; P[i].copy(nokta(s0 - r)); P[i].x += w * Math.sin(r * .16 - t * 4.2); P[i].y += w * .8 * Math.sin(r * .13 - t * 3.6 + 1); }
    for (let i = 0; i < N; i++) {
      T.copy(P[Math.max(0, i - 1)]).sub(P[Math.min(N - 1, i + 1)]).normalize();                                                      // ileri yön
      if (!i) Y0.set(0, 1, 0); else Y0.applyQuaternion(q.setFromUnitVectors(eskiT, T));                                              // yukarıyı bir önceki halkadan taşı: burulma olmaz
      Y0.addScaledVector(T, -Y0.dot(T)).normalize(); X.crossVectors(T, Y0); eskiT.copy(T);
      cer[i].makeBasis(X, Y0, T.clone().negate()).setPosition(P[i]); const R = kalin(i / (N - 1) * UZUN);
      for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, cx = Math.sin(a), cy = -Math.cos(a), k = (i * (M + 1) + j) * 3;
        for (const [e, x, y] of [[0, X.x, Y0.x], [1, X.y, Y0.y], [2, X.z, Y0.z]]) { const v = x * cx + y * cy; nrm[k + e] = v; poz[k + e] = P[i].getComponent(e) + v * R * (cy < -.8 ? .94 : 1); } }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    const yer = r => cer[Math.min(N - 1, Math.round(r / UZUN * (N - 1)))];
    bas.matrixAutoUpdate = false; bas.matrix.copy(yer(1.2)); bas.matrixWorldNeedsUpdate = true;
    S.ejder.agiz.set(0, .1, -5.6).applyMatrix4(bas.matrix); S.ejder.yon.set(0, -.12, -1).transformDirection(bas.matrix);
    for (let i = 0; i < DN; i++) { const r = 3 + i * 1.5, R = kalin(r); m4.copy(yer(r)).multiply(new THREE.Matrix4().makeTranslation(0, R * .93, 0)).scale(olc.setScalar(.45 + R * .3)); diken.forEach(d => d.setMatrixAt(i, m4)); }
    diken.forEach(d => { d.instanceMatrix.needsUpdate = true; });
    ayak.forEach((a, i) => { const s = i % 2 ? 1 : -1, r = i < 2 ? 16 : 74; a.matrixAutoUpdate = false; a.matrix.copy(yer(r)).multiply(m4.makeRotationZ(s * .55).setPosition(s * 1.5, -.8, 0)).multiply(new THREE.Matrix4().makeRotationX(.3 * Math.sin(t * 3 + i * 1.7))); a.matrixWorldNeedsUpdate = true; });
  });
}
```

TUZAKLAR
- Halkaları sabit (0,1,0) yukarısıyla yönlendirme. Gövde dikine inerken yukarı ile ileri çakışır, gövde kâğıt gibi bükülür.
- Hazır TubeGeometry'yi her karede yeniden kurma, bellek dolar ve takılır. Aynı diziye yazıp needsUpdate de.
- Pul deseni gövde çevresinde tam sayı kez dönmeli (burada 4). Olmazsa karında boydan boya dikiş izi çıkar.

KENDİ SAHNEN İÇİN
Yolu nok() belirler, başka bir şey yürütmek istersen kafa() ve kalin eğrisini değiştir. Tren, balık sürüsü, kurdele aynı kodla olur.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Gövde sokak lambalarının üstünden geçiyor, yola girmiyor.
2. Kemerin tepesinde ve dibinde burulma ya da incelme yok.
3. Dikenler hep sırtta, gölgesi yola ve binalara düşüyor.
````

</details>

## 10. Particle System

**Ortalık toz duman olur.**

<img src="gorseller/k10.jpg" width="480" alt="Particle System adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Particle system ekle. Üç tür: tekerlerin kaldırdığı toz, difüzör yere sürtünce sıçrayan kıvılcım, ejderhanın çevresinde uçuşan kor. Hepsi tek çizimde.

TEKNİK ŞARTLAR
- 1200 parçacıklık sabit havuz, tek InstancedBufferGeometry. Ölenin yerine yenisi doğar, dizi büyümez.
- Doğum saniyede 60 vuruşla olur ve kare hızından bağımsızdır.
- Toz: ömür 0,7-1,3 sn, 12 cm'den 1,3 metreye büyür, hava direnci 1,6. Kıvılcım: yer çekimi 9,8, yerden seker, hızı yönünde uzar. Kor: yavaş yükselir, küçülür.
- Tek çizimde iki karışım: çıktı ön çarpımlı alfadır (One, OneMinusSrcAlpha). Toz örter, kıvılcım alfası 0 olduğu için ekler.
- Soft particles: 6. adımın derinlik haritası okunur, arkadaki yüzeye 1,1 m kala toz erir.
- Toz güneşe bakınca parlar: açının 6. üssü.

adimlar/10-particle-system.js dosyasını AYNEN oluştur, liste.js'e '10-particle-system.js' ekle:
```js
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
```

TUZAKLAR
- Tozu parlak yapma. Üst üste 20 katman binince alev gibi görünür. Tek parçacığın alfası 0,05-0,12.
- Kameranın dibindeki toz ekranı kaplar. 1,2-3,5 metre arasında söndürülür.
- Parçacıklar S.saydam listesinde olmalı, yoksa 6. adımın derinliğine girip kendi kendilerini siler.

KENDİ SAHNEN İÇİN
S.dogur(tür, x, y, z, hızX, hızY, hızZ, ömür, ilkBoy, sonBoy, alfa) ile istediğin yerden parçacık çıkar. Baca dumanı: tür 0, hızY 2, ömür 4, sonBoy 5, alfa 0,2.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Toz yola ve duvara değdiği yerde düz kesik çizgi yok.
2. Kıvılcımlar nokta değil çizgi, yerden sekiyor.
3. Beş dakika açık kalınca yavaşlama yok.
````

</details>

## 11. Bloom

**Araba alev alır.**

<img src="gorseller/k11.jpg" width="480" alt="Bloom adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: Bloom ekle, ama yalnız gerçekten ışık saçan şey parlasın: güneş, egzoz alevi, far, sokak lambası, trafik ışığı. Arabaya 13 saniyede bir nitro ver: alev çıksın, hız artsın, alev yolu aydınlatsın.

TEKNİK ŞARTLAR
- Sahne HDR çizilir: HalfFloatType hedef, 4 örnek kenar yumuşatma. Işık saçan malzemeler 1'in üstünde parlar (far 8, sokak lambası 5, trafik ışığı 6).
- UnrealBloomPass: güç 0,17, yayılma 0,70, eşik 1,8. Eşik 1,8 olduğu için aydınlık duvar ve gök parlamaz.
- Sıra: RenderPass, bloom, OutputPass. Ton eşleme ve sRGB yalnız OutputPass'te yapılır.
- Alev: ucu gürültüyle yırtılan koni, eklemeli karışım. Dipte mavi-beyaz, ortada turuncu, uçta kırmızı. Hızla birlikte 2,4 metreye uzar.
- Alevin yanında titreyen bir PointLight durur (menzil 14 m).

adimlar/11-bloom.js dosyasını AYNEN oluştur, liste.js'e '11-bloom.js' ekle:
```js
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
```

TUZAKLAR
- Ekran bir anda SİMSİYAH oluyorsa sebebi budur: ıslak yolda güneş parıltısı half float sınırını (65504) aşıp sonsuz olur, bloom o tek pikseli bütün ekrana yayar. Bütün malzemelerin çıkışı bu yüzden 16'da kesilir (tavan yaması). Denerken tam bunu yaşadık.
- Eşiği düşürüp her şeyi parlatma. Görüntü buğulu cam gibi olur. Bir şey parlamıyorsa eşiği değil, o malzemenin GUC değerini oyna.
- Kırmızıyı çok güçlendirme. ACES güçlü kırmızıyı pembeye çevirir, stop lambası bu yüzden yalnız 1,25.

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. Tabela yazıları hâlâ okunuyor.
2. Beyaz araç ve açık renk duvarlar parlamıyor.
3. En az 30 saniye izle: ekran hiç kararmıyor, nitro açılıp kapanıyor.
````

</details>

## 12. Color Grading

**Sahne filme benzer.**

<img src="gorseller/k12.jpg" width="480" alt="Color Grading adımının sonucu">

<details>
<summary><b>Promptu aç</b></summary>

````text
GÖREV: En sona color grading ekle, sahne film karesi gibi dursun. Gölgeler petrol mavisine, ışıklar turuncuya kaysın. Ayarlar ekranda sürgüyle değişsin, G tuşu öncesini göstersin.

TEKNİK ŞARTLAR (hepsi tek ShaderPass, sıra önemli)
1. Hız bulanıklığı: merkezden dışa 10 örnek. Araba net, kenarlar akar, nitroda artar.
2. Pozlama 1,06. Kontrast 1,10, ekseni 0,42: orta tonlar yerinde kalır.
3. Siyahı aç 0,012: gölge tam siyah olmaz.
4. Split toning 0,55: karanlığa mavi, aydınlığa turuncu eklenir. Parlaklığa göre yumuşak geçer.
5. Doygunluk 1,12. Kenar karartma 0,42.
6. Gren 0,035, karanlıkta belirgin, ışıkta az.

adimlar/12-color-grading.js dosyasını AYNEN oluştur, liste.js'e '12-color-grading.js' ekle:
```js
// Son dokunuş: gölgeler petrol mavisine, parlak yerler turuncuya. Sağ üstte sürgüler, G tuşu öncesi / sonrası.
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
// ad: [başlangıç, en az, en çok, ekrandaki adı]
const AYAR = { poz: [1.06, .5, 1.6, 'Pozlama'], kont: [1.10, .8, 1.5, 'Kontrast'], siyah: [.012, 0, .08, 'Siyahı aç'], doy: [1.12, 0, 1.8, 'Doygunluk'], ayir: [.55, 0, 1.5, 'Mavi / turuncu'],
  vin: [.42, 0, 1, 'Kenar karartma'], gren: [.035, 0, .12, 'Gren'], hizb: [1, 0, 2, 'Hız bulanıklığı'] };
export function kur(S) {
  const g = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, t: { value: 0 }, acik: { value: 1 }, en: { value: 1 }, gaz: { value: 0 }, ...Object.fromEntries(Object.entries(AYAR).map(([k, a]) => [k, { value: a[0] }])) },
    vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float t, acik, en, gaz, ${Object.keys(AYAR).join(', ')};
      float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main() {
        vec3 ham = texture2D(tDiffuse, v).rgb, c = vec3(0.); vec2 o = v - vec2(.5, .47); float r = length(o * vec2(en, 1.)) / max(en, 1.);
        float b = smoothstep(.16, .62, r) * (.010 + .030 * gaz) * hizb, k = h(gl_FragCoord.xy + fract(t) * 61.);                               // merkezden dışa: araba net, kenarlar akar
        for (int i = 0; i < 10; i++) c += texture2D(tDiffuse, v - o * b * ((float(i) + k) / 10.) * 2.).rgb / 10.;
        c *= poz; c = (c - .42) * kont + .42;                                                                                               // eksen .42: orta ton yerinde kalır
        c = max(c, 0.); c = siyah + c * (1. - siyah);
        float l = dot(c, vec3(.2126, .7152, .0722));
        c += (vec3(-.050, .012, .055) * (1. - smoothstep(0., .5, l)) + vec3(.060, .012, -.055) * smoothstep(.45, 1., l)) * ayir;           // split toning: gölge ve ışık ayrı renge
        c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, doy);
        c *= 1. - vin * smoothstep(.30, .95, length((v - .5) * vec2(.9, 1.15)) * 1.25);
        c += (k - .5) * gren * (1. - .6 * l);                                                                                               // gren karanlıkta belirgin, ışıkta az
        gl_FragColor = vec4(mix(ham, clamp(c, 0., 1.), acik), 1.);
      }` });
  S.composer.addPass(g); S.renk = g.uniforms;            // OutputPass'ten SONRA: burada renkler artık ekran renkleri (0..1, sRGB)
  S.boyut.push((w, h) => { g.uniforms.en.value = w / h; }); S.kare.push((dt, t) => { g.uniforms.t.value = t; g.uniforms.gaz.value = S.gaz; });
  addEventListener('keydown', e => { if (e.key === 'g') g.uniforms.acik.value = 1 - g.uniforms.acik.value; });
  const d = document.createElement('details'); d.style.cssText = 'position:fixed;right:12px;top:12px;padding:10px 14px;border-radius:10px;background:#000a;color:#fff;font:600 13px system-ui,sans-serif';
  d.innerHTML = '<summary style="cursor:pointer">Renk ayarı</summary>' + Object.entries(AYAR).map(([k, [v, a, b, ad]]) => `<label style="display:block;margin-top:8px">${ad}<br><input type="range" data-k="${k}" min="${a}" max="${b}" step=".001" value="${v}" style="width:180px"></label>`).join('');
  d.oninput = e => { g.uniforms[e.target.dataset.k].value = Number(e.target.value); }; document.body.append(d);
}
```

TUZAKLAR
- Bu geçiş OutputPass'ten SONRA gelir. Önce koyarsan sayılar HDR'de çalışır, aynı ayarlar bambaşka sonuç verir.
- Kontrastı 0,5 ekseninde yapma, akşam sahnesi karanlığa gömülür.
- Gren her karede değişmeli ama ekranda kaymamalı. t'nin yalnız kesirli kısmı kullanılır.

BAŞKA HAVALAR (sürgü değerleri)
- Soğuk gerilim: kontrast 1,22 · doygunluk 0,72 · mavi/turuncu 1,1 · kenar karartma 0,6
- Eski film: siyahı aç 0,06 · kontrast 0,95 · doygunluk 0,85 · gren 0,09
- Parlak reklam: pozlama 1,15 · kontrast 1,05 · doygunluk 1,3 · kenar karartma 0,1 · gren 0

BİTTİ DEMEDEN ÖNCE KONTROL ET
1. G tuşu öncesi ile sonrası arasında net fark gösteriyor.
2. Gölgedeki binanın pencereleri hâlâ seçiliyor.
3. Karedeki en canlı renk sarı araba.
4. Konsol temiz. Yavaşsa sırayla: ?oran=1 ile aç, bloom hedefinde samples değerini 2 yap, gölge haritasını 1024'e indir.
````

</details>

## Takılırsan

- **Ekran siyah:** Tarayıcı konsolundaki ilk kırmızı satırı kopyala, "Yalnız bu hatayı düzelt, başka dosyaya dokunma" de.
- **Yapay zekâ kodu kısalttı:** "Dosyayı prompttaki hâliyle, eksiksiz yeniden yaz" de. Ya da dosyayı `ornek/adimlar` klasöründen kopyala.
- **Yavaş:** Adresin sonuna `?oran=1` ekle. Yetmezse gölge haritasını 2048 yerine 1024 yap.
- **Bir adım istemiyorsun:** 2, 5, 6 ve 10. adımlar atlanabilir, denendi. Öbürleri birbirine bağlı, sırayla dursun.

Instagram: [instagram.com/emreileai](https://instagram.com/emreileai)
