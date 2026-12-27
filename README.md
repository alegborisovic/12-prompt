# "Gerçekçi yap" yerine 12 prompt

![Aynı yarış arabası: solda düz kutular, sağda film karesi](gorseller/bas.jpg)

Yapay zekâya kod yazdırıp 3 boyutlu sahne yaptırmak için. **Önce başlangıç promptunu ver, sonra 12 promptu sırayla, birer birer yapıştır.** Ekrana bak, beğenince sıradakine geç.

- **Kopyalamak için** kutunun sağ üstündeki kopyala simgesine bas.
- `[Köşeli parantezlerin]` içi örnek. Kendi sahnen neyse onu yaz.

## Başlangıç

**Kutulardan bir şehir ve bir araba.**

<img src="gorseller/k0.jpg" width="480" alt="Kutulardan bir şehir ve bir araba">

```text
Three.js ile tarayıcıda çalışan tek sayfalık bir sahne kur.
Sahne: [geniş bir şehir caddesinde giden sarı yarış arabası], kamera [arabanın arkasında, yerden 1,5 metre yukarıda].
Şimdilik her şey düz renkli kutu olsun, yol dümdüz bir düzlem olsun. 1 birim = 1 metre.
Yol sonsuza kadar aksın, kareler 60 fps'te takılmasın.
Sonraki mesajlarda grafikleri adım adım geliştireceğim.
Her adımda yalnız istediğim şeyi değiştir, kalanı bozma.
```

## 1. Displacement

**Dümdüz zemin şehir olur.**

<img src="gorseller/k1.jpg" width="480" alt="Dümdüz zemin şehir olur">

```text
Sahneye displacement ekle.
Dümdüz zemini gürültü (noise) tabanlı bir yükseklik haritasıyla gerçekten yerinden oynat: köşeleri (vertex) yukarı taşı, yalnız boyama yapma.
[Yolun iki yanından binalar yükselsin, boyları 12 ile 70 metre arasında değişsin], yolun kendisi düz kalsın.
Yükseklikler her açılışta aynı çıksın diye sabit bir tohum (seed) kullan.
Yer değiştiren yüzeylerin normallerini yeniden hesapla.
```

## 2. Blender

**Kutular arabaya dönüşür.**

<img src="gorseller/k2.jpg" width="480" alt="Kutular arabaya dönüşür">

```text
Kutuları gerçek modellerle değiştir.
Blender'da Python (bpy) ile çalışacak bir betik yaz: [alçak, geniş, arka kanatlı bir yarış arabası] modellesin.
Kenarlara bevel ver, tekerlekler ayrı nesne olsun, stop lambası, egzoz ve plaka ayrı malzeme alsın.
Modeli .glb olarak dışa aktar, sonra Three.js sahnesinde GLTFLoader ile yükleyip kutunun yerine koy.
Ölçü ve yön kutuyla aynı kalsın, tekerlekler hıza göre dönsün.
```

## 3. Normal Map

**Asfalt gerçek asfalt gibi görünür.**

<img src="gorseller/k3.jpg" width="480" alt="Asfalt gerçek asfalt gibi görünür">

```text
Yüzeylere normal map ekle ki yakından bakınca pürüzler ışığı yakalasın.
[Asfaltta çakıl taneleri ve ince çatlaklar, duvarlarda tuğla derzleri] olsun.
Haritaları kodla üret ve kesintisiz döşensin (tileable).
Doku ölçüsü gerçek olsun: asfalt deseni 3 metrede bir, tuğla 2 metrede bir tekrarlasın.
Tekrar belli olmasın diye ikinci bir ölçekte aynı dokuyu karıştır.
Uzakta titremesin diye mipmap ve anisotropy aç.
```

## 4. PBR

**Metal metale benzer.**

<img src="gorseller/k4.jpg" width="480" alt="Metal metale benzer">

```text
Bütün malzemeleri PBR'a geçir (MeshStandardMaterial, araba boyası için MeshPhysicalMaterial).
Her yüzeye kendi roughness ve metalness değerini ver: [boya clearcoat'lı ve parlak, egzoz metal, lastik mat, cam pürüzsüz, asfalt pürüzlü].
Yansımalar için sahneye bir environment map bağla, yoksa metal simsiyah görünür.
Yolun bir kısmı ıslak olsun: su birikintisi olan yerde roughness 0,05'e insin ve çevreyi yansıtsın.
```

## 5. Shadow Map

**Gölgeler gelir.**

<img src="gorseller/k5.jpg" width="480" alt="Gölgeler gelir">

```text
Güneşten gelen gölgeleri shadow map ile ekle.
Arabanın çevresinde keskin, uzakta yumuşak dursun: cascaded shadow maps kur (CSM eklentisi, iki kademe, gölge haritası 2048).
CSM güneş ışığını kendisi ekler, sahnedeki eski güneşi kaldır ki ışık ikiye katlanmasın.
Araba, binalar ve direkler gölge düşürsün, yol gölge alsın.
Gölgede çizgi çizgi leke (shadow acne) ve nesneden kopma (peter panning) olmasın diye bias ile normalBias'ı ayarla.
Kamera ilerlerken gölge kenarları titremesin.
```

## 6. Ambient Occlusion

**Köşelere derinlik gelir.**

<img src="gorseller/k6.jpg" width="480" alt="Köşelere derinlik gelir">

```text
Ambient occlusion ekle (ekran uzayında, SSAO ya da GTAO).
Işığın zor girdiği yerler hafif kararsın: [arabanın altı, tekerlek yuvaları, duvarla kaldırımın birleştiği köşe, pencere içleri].
Yarıçap yaklaşık 0,5 metre olsun.
Abartma: açık yüzeyler kirli görünmesin, nesnelerin çevresinde koyu hale oluşmasın.
AO yalnız ortam ışığını kıssın, doğrudan güneş alan yeri karartmasın.
Sonucu göreyim diye açıp kapatan bir tuş koy.
```

## 7. Atmospheric Scattering

**Güneş açar.**

<img src="gorseller/k7.jpg" width="480" alt="Güneş açar">

```text
Düz renk gökyüzünü atmospheric scattering ile değiştir (Rayleigh ve Mie saçılması).
Güneş [ufkun 8 derece üstünde, yolun tam karşısında] olsun.
Güneşin çevresi sıcak ve parlak, tepeye doğru gökyüzü [pembeden mora] dönsün.
Güneş ışığının rengini, ortam ışığını ve environment map'i bu gökyüzünden al ki araba, yol ve su birikintileri aynı ışığın içinde dursun.
```

## 8. Aerial Perspective

**Şehir uçsuz bucaksız olur.**

<img src="gorseller/k8.jpg" width="480" alt="Şehir uçsuz bucaksız olur">

```text
Aerial perspective ekle: nesneler uzaklaştıkça kontrastı düşsün ve rengi arkasındaki gökyüzüne yaklaşsın.
Tek renk sis kullanma, sisin rengini o yöndeki gökyüzünden al, güneşe bakan taraf daha sıcak olsun.
İlk 40 metre net kalsın, 400 metrede binalar yalnız siluet olsun.
Sis yere yakın yoğun, yukarıda seyrek olsun.
Ufka kat kat birkaç bina silueti daha koy ki şehir bitmiyormuş gibi dursun.
```

## 9. Spline Animasyonu

**Ejderha gelir.**

<img src="gorseller/k9.jpg" width="480" alt="Ejderha gelir">

```text
Sahneye [dev bir ejderha] ekle ve onu spline üzerinde yürüt.
CatmullRomCurve3 ile [caddenin üstünde kemer kemer inip çıkan] bir yol çiz.
Gövdeyi tek parça döndürme: her köşe, baştan uzaklığı kadar geriden aynı eğriyi izlesin, gövde yol boyunca kıvrılsın.
Hız sabit kalsın diye eğriyi uzunluğa göre örnekle (getPointAt).
Dönüşlerde gövde burulmasın.
Üstüne hafif bir dalgalanma ekle, baş biraz önden baksın.
```

## 10. Particle System

**Ortalık toz duman olur.**

<img src="gorseller/k10.jpg" width="480" alt="Ortalık toz duman olur">

```text
Particle system ekle.
Üç ayrı tür olsun: [tekerleklerin arkasından kalkan toz, yere sürtünmeden çıkan kıvılcım, havada uçuşan küçük parçalar].
Hepsini InstancedMesh ile tek çizimde bas, en çok 3000 parçacık olsun.
Her parçacığın ömrü, hızı, boyu ve saydamlığı zamanla değişsin, yer çekimi ve rüzgâr etkilesin.
Tozun yüzeylere değdiği yerde sert çizgi çıkmasın (soft particles).
[Ejderha] yaklaşınca toz artsın.
```

## 11. Bloom

**Egzoz alev alır.**

<img src="gorseller/k11.jpg" width="480" alt="Egzoz alev alır">

```text
Bloom ekle ama yalnız gerçekten ışık saçan şeyler parlasın: [egzoz alevi, farlar, stop lambası, tabelalar, güneş].
Sahneyi HDR (half float) olarak çiz, ışık saçan malzemelere 1'in üstünde emissive değer ver, bloom eşiğini 1'e koy.
Beyaz duvar ve gökyüzü patlamasın.
Parıltı geniş ve yumuşak yayılsın, nesnenin biçimi kaybolmasın.
Egzoz alevi ortada beyaza yakın, kenarda turuncu olsun, titresin ve yolu aydınlatsın.
```

## 12. Color Grading

**Film karesine döner.**

<img src="gorseller/k12.jpg" width="480" alt="Film karesine döner">

```text
En sona color grading ekle, film karesi gibi dursun.
Önce ACES tone mapping uygula.
Sonra gölgeleri hafif [petrol mavisine], parlak yerleri [turuncuya] kaydır.
Kontrastı biraz artır ama gölgelerin içi görünsün, tam siyah olmasın.
Kenarları hafif karart (vignette), çok ince film greni ekle.
[Sarı araba] karenin en doygun rengi kalsın.
Her ayarı ekranda sürgüyle değiştirebileyim, öncesi ve sonrası için bir tuş koy.
```

## Takılırsan

- Ekran bozulduysa: "Son adımı geri al, yalnız şunu düzelt: …" yaz.
- Yavaşladıysa: "Kaliteyi koruyarak hızlandır, önce neyin yavaşlattığını ölç" yaz.
- Sonuç uymuyorsa beğendiğin bir kareyi de ekle ve "ışığı buna yaklaştır" de.

---

Kareler videodan. Senin sonucun, kullandığın yapay zekâya ve sahnene göre farklı çıkar.

Instagram: [@emreileai](https://instagram.com/emreileai)
