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
