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
