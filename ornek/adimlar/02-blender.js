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
