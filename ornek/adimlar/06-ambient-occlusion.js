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
