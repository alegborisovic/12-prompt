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
