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
