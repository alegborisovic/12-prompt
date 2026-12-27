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
