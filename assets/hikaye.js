/* ESTÜ 2050 — kolay anlatım katmanı.
   Kaynaklar: [S] P. Gürel sunumu (saha değerlendirmesi + 0–2 / 3–5 / 6–10 yıl eylem planı)
              [R] Azra O. raporu (dirençlilik, risk matrisi, GES/su/atık hesapları)
   Sayısal sonuçlar model.js'ten; kaynaklardan alınan sayılar metinde ayrıca belirtilir. */
import * as THREE from 'three';

export function initStory(C) {
  const { scene, camera, V, SC, nf, $, $$, addLabel, flyTo, HOME, buildings, facadeMats, lampMat, layers, state, ESTU, PERIODS, STOPS, ROUTE_PX, SITES, pvTex, pickP } = C;
  const STAGES = [pickP(ESTU.PRESETS.A), PERIODS.kisa.p, PERIODS.orta.p, PERIODS.uzun.p];
  const runs = STAGES.map(p => () => ESTU.run({ ...ESTU.DEF, ...p, horizon: state.horizon }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
  const add = (g, geo, mat, x, y, z, flat) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (flat) m.rotation.x = -Math.PI / 2; else m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };

  /* ---------------- 3B: yeşil/mavi altyapı öğeleri ---------------- */
  const feats = {};
  function feature(id, stage, px, py, label, h, build) {
    const g = new THREE.Group(), at = V(px, py); g.visible = false; scene.add(g); build(g, at);
    const L = addLabel(V(px, py, h), label, 'st g'); L.hidden = true; feats[id] = { g, stage, at, L };
  }
  const leafG = new THREE.IcosahedronGeometry(1, 1);
  function shrubs(g, at, rx, rz, n, cols, s0 = 0.5, s1 = 1.2) {
    const m = new THREE.InstancedMesh(leafG, std(0xffffff), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()), s = s0 + Math.random() * (s1 - s0);
      M.compose(new THREE.Vector3(at.x + Math.cos(a) * rx * r, s * 0.6 + 0.5, at.z + Math.sin(a) * rz * r), q, new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M); m.setColorAt(i, c.set(cols[i % cols.length])); }
    m.castShadow = true; m.frustumCulled = false; g.add(m);
  }
  const FLOWER = [0x3f7a35, 0x4f8f3f, 0x7a4fa3, 0xd9a520, 0x2f6b3a];
  const garden = (g, at, r) => {
    const d = add(g, new THREE.CircleGeometry(1, 48), std(0x4a3b2a), at.x, 0.46, at.z, true); d.scale.set(r, r * 0.7, 1);
    const w = add(g, new THREE.CircleGeometry(1, 40), std(0x2b7fa0, { roughness: 0.08 }), at.x, 0.5, at.z, true); w.scale.set(r * 0.5, r * 0.34, 1);
    shrubs(g, at, r, r * 0.7, Math.round(r * 7), FLOWER);
  };
  feature('bahce', 1, 497, 425, 'Yağmur bahçesi', 8, (g, at) => garden(g, at, 11));
  feature('gecirgen', 1, 248, 250, 'Suyu emen otopark', 12, (g) => { const a = V(248, 232);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#8d9a86'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#5c7f4d';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 16 + 4, j * 16 + 4, 8, 8);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 8);
    add(g, new THREE.PlaneGeometry(54, 30), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), a.x, 0.3, a.z, true); });
  feature('bisiklet', 1, 350, 279, 'Bisiklet yolu', 8, (g) => { // ring hattının dışında paralel şerit
    const pts = ROUTE_PX.map(([a, b]) => V(a, b, 0.4)), cen = pts.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
    const cur = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.25), N = 400, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const p = cur.getPointAt(i / N), t = cur.getTangentAt(i / N), n = new THREE.Vector3(-t.z, 0, t.x); if (n.dot(p.clone().sub(cen)) < 0) n.negate();
      for (const o of [4.2, 6.4]) pos.push(p.x + n.x * o, 0.42, p.z + n.z * o); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1f6fc4, side: THREE.DoubleSide })); m.frustumCulled = false; g.add(m); });
  feature('atik', 1, STOPS[3][1], STOPS[3][2], 'Ayrı çöp kutuları', 8, (g) => STOPS.forEach(([, px, py]) => [0x2563eb, 0xeab308, 0x16a34a, 0x78716c].forEach((c, i) => {
    const p = V(px, py); add(g, new THREE.BoxGeometry(1.1, 1.7, 1.1), std(c), p.x - 4 - i * 1.4, 0.85, p.z + 4); })));
  feature('zemin', 1, 190, 350, 'Zemin incelemesi', 13, (g) => [[190, 350], [640, 530], [900, 470]].forEach(([a, b]) => { const p = V(a, b);
    for (let i = 0; i < 3; i++) { const l = add(g, new THREE.CylinderGeometry(0.18, 0.18, 9, 6), std(0xf59e0b), p.x + Math.cos(i * 2.1) * 1.5, 4.3, p.z + Math.sin(i * 2.1) * 1.5); l.rotation.set(Math.sin(i * 2.1) * -0.3, 0, Math.cos(i * 2.1) * 0.3); }
    add(g, new THREE.CylinderGeometry(0.4, 0.4, 8, 8), std(0x64748b, { metalness: 0.6 }), p.x, 4, p.z); }));
  feature('carport', 2, 248, 218, 'Güneş panelli gölgelik', 11, (g) => { const t = pvTex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 2); t.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ map: t, metalness: 0.35, roughness: 0.25 });
    [212, 225].forEach(py => { const p = V(248, py); const r = add(g, new THREE.BoxGeometry(48, 0.2, 5), mat, p.x, 3.6, p.z); r.rotation.x = 0.12;
      for (let i = -2; i <= 2; i++) add(g, new THREE.CylinderGeometry(0.18, 0.18, 3.6, 6), std(0xcbd5e1), p.x + i * 10, 1.8, p.z); }); });
  feature('yesilcati', 2, 285, 190, 'Yeşil çatı', 13, (g) => buildings.filter(b => !b.pv).forEach(b => {
    add(g, new THREE.BoxGeometry(b.w - 0.8, 0.5, b.d - 0.8), std(0x4b8b3b), b.x, b.h + 0.3, b.z);
    const top = new THREE.Group(); top.position.y = b.h + 0.1; shrubs(top, { x: b.x, z: b.z }, b.w * 0.4, b.d * 0.4, 30, FLOWER, 0.3, 0.7); g.add(top); }));
  feature('kurakcil', 2, 200, 375, 'Az su isteyen bahçe', 8, (g, at) => {
    const d = add(g, new THREE.CircleGeometry(1, 48), std(0xc9b48a), at.x, 0.4, at.z, true); d.scale.set(30, 18, 1);
    shrubs(g, at, 28, 16, 170, [0x8a9a5b, 0x6f8550, 0x9b8fb8, 0xb59b4c, 0x7c8f62]); });
  feature('havuz', 2, 945, 480, 'Taşkın tutma havuzu', 6, (g, at) => {
    const r = add(g, new THREE.CircleGeometry(1, 48), std(0x6b8f4e), at.x, 0.4, at.z, true); r.scale.set(15, 11, 1);
    const w = add(g, new THREE.CircleGeometry(1, 48), std(0x2b7fa0, { roughness: 0.06 }), at.x, 0.46, at.z, true); w.scale.set(12, 8, 1); });
  feature('sarj', 2, 640, 350, 'Elektrikli araç şarjı', 9, (g, at) => { for (let i = 0; i < 6; i++) { add(g, new THREE.BoxGeometry(0.9, 2.4, 0.6), std(0xf1f5f9), at.x - 10 + i * 4, 1.2, at.z); add(g, new THREE.BoxGeometry(0.95, 0.5, 0.65), std(0x22c55e, { emissive: 0x16a34a, emissiveIntensity: 0.8 }), at.x - 10 + i * 4, 2, at.z); } });
  const sensorMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff });
  feature('sensor', 3, 560, 196, 'Akıllı sensörler', 32, (g) => buildings.filter((b, i) => i % 3 === 0 || b.name === 'Rektörlük').forEach(b => {
    add(g, new THREE.CylinderGeometry(0.12, 0.12, 5, 6), std(0xe2e8f0), b.x, b.top + 2.5, b.z); add(g, new THREE.SphereGeometry(0.8, 14, 10), sensorMat, b.x, b.top + 5.4, b.z); }));
  feature('toplanma', 3, 484, 228, 'Acil toplanma alanı', 9, (g, at) => {
    const d = add(g, new THREE.CircleGeometry(13, 48), new THREE.MeshBasicMaterial({ color: 0x16a34a, transparent: true, opacity: 0.7 }), at.x, 0.5, at.z, true); d.receiveShadow = false;
    const r = add(g, new THREE.RingGeometry(13, 14.2, 48), new THREE.MeshBasicMaterial({ color: 0xffffff }), at.x, 0.52, at.z, true); r.receiveShadow = false; });
  feature('koridor', 3, 760, 190, 'Ekolojik koridor', 14, (g) => { const n = 130, m = new THREE.InstancedMesh(leafG, std(0xffffff), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const t = i / n, s = 2.2 + Math.random() * 1.8, p = V(530 + 480 * t + (Math.random() - 0.5) * 14, 26 + 275 * t - 18 + (Math.random() - 0.5) * 16);
      M.compose(p.setY(s), q, new THREE.Vector3(s, s * 1.15, s)); m.setMatrixAt(i, M); m.setColorAt(i, c.setHSL(0.27 + Math.random() * 0.06, 0.42, 0.16 + Math.random() * 0.07)); }
    m.castShadow = true; m.frustumCulled = false; g.add(m); });
  feature('bahce2', 3, 590, 470, 'Yeni yağmur bahçeleri', 8, (g, at) => { garden(g, at, 9); garden(g, V(850, 520), 8); });

  let stage = 0, highlight = null;
  function setStage(n, only) { // only: yalnız bu öğelerin etiketi gösterilir
    stage = n;
    for (const id in feats) { const f = feats[id]; f.g.visible = n >= f.stage && layers.green !== false; f.L.hidden = !f.g.visible || (only ? !only.includes(id) : false); }
  }

  /* ---------------- 3B: risk canlandırmaları ---------------- */
  const fx = new THREE.Group(); scene.add(fx); let cur = null, shake = 0;
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.6, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const patches = (list, color, op) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color, map: glow, transparent: true, opacity: op, depthWrite: false });
    list.forEach(([px, py, w, d]) => { const p = V(px, py), x = new THREE.Mesh(new THREE.PlaneGeometry(w * SC, d * SC), m); x.rotation.x = -Math.PI / 2; x.position.set(p.x, 0.7, p.z); x.renderOrder = 3; g.add(x); });
    g.visible = false; fx.add(g); return { g, m, op }; };
  const dry = patches([[500, 380, 90, 190], [620, 450, 130, 80], [530, 360, 150, 120], [940, 480, 120, 110], [600, 255, 110, 70], [445, 92, 80, 110]], 0xb98a45, 0.95);
  const hot = patches([[248, 232, 170, 100], [440, 235, 230, 130], [640, 350, 160, 120], [170, 590, 130, 260], [380, 222, 150, 100], [375, 372, 150, 190], [730, 590, 190, 150], [350, 85, 130, 180], [760, 330, 240, 170]], 0xff3b1f, 0.62);
  const flood = new THREE.Group(); fx.add(flood);
  const floodM = new THREE.MeshStandardMaterial({ color: 0x2f7590, roughness: 0.05, transparent: true, opacity: 0.85 });
  [[250, 235, 70, 34], [460, 240, 70, 30], [640, 355, 60, 40], [466, 470, 20, 70], [240, 540, 18, 60], [560, 647, 140, 18], [740, 600, 70, 40], [330, 270, 70, 14], [840, 480, 40, 24]].forEach(([px, py, w, d]) => {
    const p = V(px, py), m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), floodM); m.rotation.x = -Math.PI / 2; m.position.set(p.x, 0.62, p.z); m.renderOrder = 3; m.userData = [w * SC, d * SC]; flood.add(m); });
  const NR = 2600, rg = new THREE.BufferGeometry(), rp = new Float32Array(NR * 6);
  for (let i = 0; i < NR; i++) { const x = (Math.random() - 0.5) * 620, y = Math.random() * 170, z = (Math.random() - 0.5) * 420; rp.set([x, y, z, x + 0.4, y + 4, z], i * 6); }
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xcfe6f5, transparent: true, opacity: 0.45 })); rain.frustumCulled = false; fx.add(rain);
  const glint = patches([[560, 560, 150, 44], [370, 222, 110, 76], [150, 440, 80, 34], [210, 720, 260, 80]], 0xfff3a8, 0.95); glint.g.children.slice(0, 3).forEach((m, i) => m.position.y = [16, 16, 18][i]);
  const runway = addLabel(V(170, 690, 5), 'Havalimanı apronu', 'st a');

  const labB = buildings.filter(b => b.group === 'Ar-Ge');
  let saved = null;
  function clearFx() {
    dry.g.visible = hot.g.visible = flood.visible = rain.visible = glint.g.visible = false; runway.hidden = true; shake = 0; scene.position.set(0, 0, 0); C.treeMat.color.set(0xffffff);
    if (saved) { layers.night = saved.night; layers.cycle = saved.cycle; saved = null; C.updateLighting(true); }
    cur = null;
  }
  function weather(night) { if (!saved) saved = { night: layers.night, cycle: layers.cycle }; layers.night = night; layers.cycle = false; C.updateLighting(true); }
  function showRisk(id, fixed) {
    clearFx(); cur = { id, fixed };
    C.eFlow.pts.visible = fixed && id === 'kesinti'; C.wFlow.pts.visible = fixed && (id === 'kuraklik' || id === 'yagis');
    if (id === 'kuraklik') { dry.g.visible = true; if (!fixed) C.treeMat.color.set(0xffa850); dry.m.opacity = fixed ? 0.15 : 0.95; }
    if (id === 'sicak') { hot.g.visible = true; hot.m.opacity = fixed ? 0.22 : 0.62; }
    if (id === 'yagis') { weather(false); C.sun.intensity = 0.7; scene.fog.color.set(0x8796a1); flood.visible = rain.visible = true; const k = fixed ? 0.35 : 1; flood.children.forEach(m => m.scale.set(m.userData[0] * k, m.userData[1] * k, 1)); }
    if (id === 'deprem') shake = calm ? 0 : 3.5;
    if (id === 'kesinti') { weather(true); facadeMats.forEach(m => m.emissiveIntensity = 0); lampMat.emissiveIntensity = 0;
      if (fixed) labB.forEach(b => [0, 1, 4, 5].forEach(i => b.body.material[i].emissiveIntensity = 1.8)); }
    if (id === 'havalimani') { runway.hidden = false; glint.g.visible = !fixed; }
  }
  function tick(dt, t) {
    if (rain.visible) { rain.position.y = -((t * 120) % 60); }
    if (shake > 0) { shake -= dt; const a = Math.max(0, shake) * 0.35; scene.position.set(Math.sin(t * 43) * a, 0, Math.cos(t * 37) * a); if (shake <= 0) scene.position.set(0, 0, 0); }
    if (glint.g.visible) glint.m.opacity = calm ? 0.7 : 0.55 + 0.35 * Math.sin(t * 2);
    sensorMat.color.setHSL(0.52, 1, 0.5 + 0.2 * Math.sin(t * 3));
    if (flood.visible && cur && cur.fixed === false) floodM.opacity = 0.8 + 0.1 * Math.sin(t);
  }

  /* ---------------- 1. SORUNLAR ---------------- */
  const D = '<span class="cap">Dayan</span>', T = '<span class="cap t">Toparlan</span>', U = '<span class="cap u">Uyum sağla</span>';
  const RISKS = [
    { id: 'kuraklik', ic: '🏜️', n: 'Susuzluk', lv: 'Çok yüksek', c: 4, at: [560, 400], feats: ['kurakcil', 'bahce', 'bahce2'],
      q: 'Su yetmezse ne olur?', p: 'Eskişehir az yağış alan bir yer. Ekip raporuna göre kampüs yılda yaklaşık 235.000 m³ su harcıyor; bunun <b>10 litresinden 4’ü</b> yalnızca yazın çimleri sulamaya gidiyor.', see: 'Kuruyan yeşil alanlar kahverengi görünüyor.', see2: 'Yeşil alanlar canlı kalıyor; su depoları dolu.',
      s: [T + 'Çatıya yağan yağmuru depolayıp bahçede kullanmak.', T + 'Lavabo suyunu arıtıp tuvalette yeniden kullanmak.', U + 'Çim yerine az su isteyen yerel bitkiler ve damla sulama.'],
      m: r => `${nf(r.autoW)} gün`, mt: 'Şebeke suyu kesilirse kampüsün temel su ihtiyacı bu kadar süre karşılanabilir.' },
    { id: 'sicak', ic: '🌡️', n: 'Aşırı sıcak', lv: 'Yüksek', c: 3, at: [420, 300], feats: ['yesilcati', 'carport', 'koridor', 'gecirgen'],
      q: 'Kampüs neden bu kadar ısınıyor?', p: 'Asfalt, beton ve çatılar güneşte ısınıp sıcağı geri veriyor. Ekip raporuna göre kampüsün yalnızca <b>%6’sı yeşil alan</b>; 700.000 m²’si ise sert yüzey.', see: 'Kırmızı yerler: en çok ısınan sert yüzeyler.', see2: 'Yeşil çatı, gölgelik ve ağaçlarla kırmızılık azalıyor.',
      s: [U + 'Yeşil çatılar ve yürüyüş yollarına gölge yapan ağaçlar.', D + 'Otoparkların üstüne güneş panelli gölgelik.', U + 'Açık renkli çatı, güneş kırıcı ve iyi yalıtım.'] },
    { id: 'yagis', ic: '🌧️', n: 'Ani yağmur ve sel', lv: 'Yüksek', c: 3, at: [400, 290], feats: ['bahce', 'gecirgen', 'havuz', 'bahce2'],
      q: 'Çok yağmur yağarsa ne olur?', p: 'Su, asfalt ve sıkışmış killi toprağa giremiyor; hızla akıp yollarda ve otoparklarda birikiyor.', see: 'Yağmur suyu yol ve otoparklarda birikiyor.', see2: 'Su toprağa ve havuzlara gidiyor, birikinti küçülüyor.',
      s: [D + 'Suyu sünger gibi emen otopark ve yollar.', D + 'Yağmur bahçeleri ve taşkın tutma havuzu.', T + 'Fazla suyu depolayıp kurak günde kullanmak.'],
      m: r => `${nf(r.over)} m³`, mt: 'Yılda depolanamayıp taşma riski yaratan yağmur suyu (az olması iyi).' },
    { id: 'deprem', ic: '🏚️', n: 'Deprem', lv: 'Yüksek', c: 3, at: [484, 260], feats: ['zemin', 'toplanma', 'sensor'],
      q: 'Depreme hazır mıyız?', p: 'Kampüs Eskişehir Fay Zonu’nda. Aynı depremi bir bina hafif, yandaki bina sert yaşayabilir; çünkü <b>zemin kısa mesafede bile değişiyor</b>.', see: 'Temsili sarsıntı (hesap değildir).', see2: 'Zemin incelemesi, toplanma alanı ve sensörler eklendi.',
      s: [D + 'Önce zemini incelemek ve binaların listesini çıkarmak; gerekenleri güçlendirmek.', T + 'Acil toplanma alanı ve alternatif çıkış yolları.', U + 'Kritik binalara deprem ve oturma sensörleri.'] },
    { id: 'kesinti', ic: '🔌', n: 'Elektrik kesintisi', lv: 'Orta–yüksek', c: 2, at: [400, 380], feats: ['carport'],
      q: 'Elektrik giderse ne olur?', p: 'Laboratuvardaki soğutucular, veri merkezi ve havalimanı sistemleri elektriğe bağlı. Kesintide deneyler ve veriler kaybolabilir.', see: 'Şebeke kesildi: bütün kampüs karanlık.', see2: 'Bataryalar devrede: laboratuvarların ışığı yanıyor.',
      s: [D + 'Çatılarda güneş paneli ile kendi elektriğini üretmek.', T + 'Bataryalarla, şebeke yokken kritik binaları beslemek.'],
      m: r => `${nf(r.autoE, 1)} saat`, mt: 'Kesintide kritik bölümlerin çalışabildiği süre.' },
    { id: 'havalimani', ic: '✈️', n: 'Havalimanı', lv: 'Orta', c: 2, at: [260, 600], feats: [],
      q: 'Havalimanı neden önemli?', p: 'Havalimanı kampüsle iç içe. Güneş panelleri yanlış yerleştirilirse <b>pilotun gözünü alabilir</b>; yüksek ağaç ve yapılar da uçuşu engelleyebilir.', see: 'Sarı parlamalar: olası yansıma (temsili).', see2: 'Panel açısı incelenip onaylanınca parlama giderilir.',
      s: [D + 'Panel takmadan önce yansıma analizi yapmak.', D + 'Havacılık kurumlarından (SHGM, DHMİ) görüş almak.', U + 'Ağaç ve bina yüksekliğini uçuş sınırına göre seçmek.'] }
  ];
  const ui = { risk: 'kuraklik', fixed: false, st: 0, play: null };
  function renderRisk() {
    const r = RISKS.find(x => x.id === ui.risk), A = runs[0](), B = runs[3]();
    $('#risk').innerHTML = `<div class="card"><h2>Kampüsün sorunları neler?</h2><p class="lead">Bir soruna dokunun. Önce <b>bugün ne olacağını</b>, sonra <b>çözümün ne değiştirdiğini</b> modelde görün.</p>
      <div class="rk-grid">${RISKS.map(x => `<button class="rk ${x === r ? 'on' : ''}" data-r="${x.id}"><i>${x.ic}</i><b>${x.n}</b><span class="lv l${x.c}">Risk: ${x.lv.toLocaleLowerCase('tr')}</span></button>`).join('')}</div></div>
      <div class="card"><h2>${r.q}</h2><p class="lead">${r.p}</p>
      <div class="sw"><button data-f="0" class="${ui.fixed ? '' : 'on'}">Bugün</button><button data-f="1" class="good ${ui.fixed ? 'on' : ''}">Çözümlerle</button></div>
      <p class="lead">👁 ${ui.fixed ? r.see2 : r.see}</p>
      ${r.m ? `<div class="big-m"><div><small>Bugün</small><b>${r.m(A)}</b></div><span>→</span><div><small>10 yıllık planla</small><b>${r.m(B)}</b></div><p>${r.mt}</p></div>` : ''}
      <h2 style="font-size:16px;margin-top:14px">Ne yapacağız?</h2><ul class="st-list">${r.s.map(x => `<li>${x}</li>`).join('')}</ul>
      <p class="src"><b>Dayan:</b> olay anında ayakta kal. <b>Toparlan:</b> hızla normale dön. <b>Uyum sağla:</b> bir dahakine hazır ol.<br>Risk dereceleri ekip raporundan. ${r.m ? 'Karşılaştırma simülasyon modelinden.' : 'Bu başlık modelde sayıyla hesaplanmıyor.'} Görsel efektler temsilidir.</p>
      <div class="row-b"><button class="btn pri gbtn" data-go="yol">Peki ne zaman yapacağız? ›</button></div></div>`;
    $$('#risk [data-r]').forEach(b => b.onclick = () => { ui.risk = b.dataset.r; ui.fixed = false; applyRisk(true); });
    $$('#risk [data-f]').forEach(b => b.onclick = () => { ui.fixed = b.dataset.f === '1'; applyRisk(false); });
    bindGo('#risk');
  }
  function applyRisk(fly) {
    const r = RISKS.find(x => x.id === ui.risk), top = $('#risk').scrollTop;
    C.setParams(STAGES[ui.fixed ? 3 : 0]); setStage(ui.fixed ? 3 : 0, r.feats); showRisk(r.id, ui.fixed); renderRisk(); $('#risk').scrollTop = fly ? 0 : top;
    if (fly) { const p = V(...r.at); flyTo(p.clone().add(new THREE.Vector3(20, 165, 215)), p.clone().add(new THREE.Vector3(-35, 0, 0)), 1.8); }
  }

  /* ---------------- 2. YOL HARİTASI ---------------- */
  const PLAN = [
    { y: 'Bugün', n: 'Başlangıç', h: 'Bugünkü kampüs', d: 'Yola buradan çıkıyoruz. Aşağıdaki başlıklar iki ekip çalışmasında öne çıkan eksikler.', a: [
      ['🚰', 'Suyun çoğu şebekeden', 'Yağmur suyu büyük ölçüde boşa akıyor.'], ['🌱', 'Yeşil alan az', 'Kampüsün yalnızca %6’sı yeşil alan (rapor).'], ['🚗', 'Araca bağımlı ulaşım', 'Kampüs şehre yaklaşık 5 km; içeride mesafeler uzun.'], ['🗑️', 'Yılda yaklaşık 1.540 ton atık', 'Bunun yarısından fazlası gübre olabilecek organik atık (rapor tahmini).']] },
    { y: '0–2 yıl', n: 'Kısa vade', h: 'Ölç, öğren ve dene', d: 'Az parayla başlanan işler: önce durumu ölçüyoruz, sonra küçük denemeler yapıyoruz.', a: [
      ['🌧️', 'İlk yağmur bahçesi', 'Yağmur suyunu toprağa süzen, çiçekli çukur alan.', 'bahce'], ['🅿️', 'Suyu emen otopark', 'Asfalt yerine boşluklu taş; su birikmez.', 'gecirgen'], ['🚲', 'Bisiklet ve yaya yolu', 'Ana binaları birbirine bağlayan mavi yol.', 'bisiklet'], ['♻️', 'Çöpü ayırmaya başlama', 'Duraklara renkli kutular; atıklar tartılır.', 'atik'], ['🔩', 'Zemin ve bina incelemesi', 'Deprem için zemin haritası çıkarılır.', 'zemin'], ['☀️', 'Deneme güneş panelleri', 'İlk çatılarda başlar; sayaçlar akıllanır.', 'pv'], ['💡', 'Kaçakları bulma', 'Elektrik ve su sayaçları okunur; LED lambalar, yalıtım.']] },
    { y: '3–5 yıl', n: 'Orta vade', h: 'Kur ve yaygınlaştır', d: 'İşe yarayan denemeleri büyütüyoruz. Hedef: enerji tüketimini en az %20 azaltmak (sunum).', a: [
      ['☀️', 'Büyük güneş santrali', 'Yap-işlet-devret ile: özel şirket kurar, sonra üniversiteye kalır.', 'pv'], ['🅿️', 'Güneş panelli otopark gölgeliği', 'Hem arabaya gölge hem elektrik.', 'carport'], ['🛢️', 'Yağmur suyu depoları', 'Çatılar depolara bağlanır, bahçe sulanır.', 'cist'], ['🌿', 'Kompost tesisi', 'Yemek ve bahçe atıklarından yılda yaklaşık 250 ton gübre (rapor).', 'comp'], ['🏠', 'Yeşil çatı ve yalıtım', 'Bina yazın serin, kışın sıcak kalır.', 'yesilcati'], ['🌵', 'Az su isteyen bahçe', 'Çim yerine yerel bitkiler, damla sulama.', 'kurakcil'], ['🌊', 'Taşkın tutma havuzu', 'Sağanakta suyu geçici olarak tutar.', 'havuz'], ['🔌', 'Araç şarj noktaları', 'Elektrikli ulaşıma hazırlık.', 'sarj']] },
    { y: '6–10 yıl', n: 'Uzun vade', h: 'Birleştir ve akıllandır', d: 'Bütün sistemler birbirine bağlanıyor: kampüs kendini izliyor ve krizlere dayanıyor.', a: [
      ['📡', 'Akıllı kampüs', 'Sensörler su, elektrik ve bina sağlığını anlık izler; bu dijital ikiz gibi.', 'sensor'], ['🔋', 'Kendi kendine yeten enerji', 'Şebeke gitse de kritik binalar çalışır.', 'bess'], ['🚿', 'Suyu iki kez kullanma', 'Lavabo suyu arıtılıp tuvalet ve bahçeye gider.', 'pond'], ['🌳', 'Ekolojik koridor', 'Kanal boyunca ağaçlar; canlılara yol, insana gölge.', 'koridor'], ['🌧️', 'Yağmur bahçeleri her yerde', 'Denemeden kampüs geneline.', 'bahce2'], ['🟢', 'Acil toplanma alanı', 'Depremde güvenli buluşma yeri.', 'toplanma'], ['🧱', 'Sökülüp yeniden kullanılan yapılar', 'Yıkım çöpü yerine yeniden kullanım.']] }
  ];
  const where = id => feats[id] ? feats[id].at : SITES[id];
  function renderYol() {
    const s = PLAN[ui.st], B = runs[0](), A = runs[ui.st]();
    const k = (l, f) => `<div><span>${l}</span><b>${f(A)}</b>${ui.st ? `<em>bugün ${f(B)}</em>` : ''}</div>`;
    $('#yol').innerHTML = `<div class="card"><h2>10 yıllık yol haritası</h2><p class="lead">Bir döneme dokunun; kampüsün nasıl değiştiğini izleyin.</p>
      <div class="tl">${PLAN.map((p, i) => `<button data-s="${i}" class="${i === ui.st ? 'on' : ''} ${i <= ui.st ? 'past' : ''}"><b>${p.y}</b>${p.n}</button>`).join('')}</div>
      <div class="row-b"><button class="btn gbtn" id="yol-play">${ui.play ? '❚❚ Durdur' : '▶ 10 yılı oynat'}</button></div></div>
      <div class="card"><h2>${s.h}</h2><p class="lead" style="margin-bottom:12px">${s.d}</p>
      <div class="yk">${k('Güneşten elektrik', r => '%' + nf(r.cov))}${k('Geri kazanılan su', r => '%' + nf(r.wCov))}${k('Kesintiye dayanma', r => nf(r.autoE, 1) + ' saat')}${k('Önlenen karbon', r => nf(r.co2) + ' ton/yıl')}</div></div>
      <div class="card"><h2 style="font-size:17px">${ui.st ? 'Bu dönemde neler yapılıyor?' : 'Neler eksik?'}</h2>
      ${s.a.map(([i, h, p, id]) => `<div class="act"><i>${i}</i><div><h4>${h}</h4><p>${p}</p></div>${id ? `<button class="btn" data-w="${id}">Göster</button>` : '<span></span>'}</div>`).join('')}
      <p class="src">Eylemler: ekip sunumu ve raporu. Yüzde ve saatler: simülasyon modeli (dönem büyüklükleri model varsayımıdır; güneşten elektrik %100’ü geçerse fazlası şebekeye verilir). Öğelerin yerleri temsilidir.</p>
      <div class="row-b"><button class="btn pri gbtn" data-go="${ui.st === 3 ? 'ozet' : 'next'}">${ui.st === 3 ? 'Toplamda ne kazandık? ›' : 'Sonraki dönem ›'}</button></div></div>`;
    $$('#yol [data-s]').forEach(b => b.onclick = () => { stopPlay(); goStage(+b.dataset.s); });
    $('#yol-play').onclick = () => { if (ui.play) { stopPlay(); renderYol(); } else { goStage(0); ui.play = setInterval(() => { if (ui.st >= 3) stopPlay(), renderYol(); else goStage(ui.st + 1); }, 5000); renderYol(); } };
    $$('#yol [data-w]').forEach(b => b.onclick = () => { stopPlay(); const p = where(b.dataset.w); flyTo(p.clone().add(new THREE.Vector3(30, 62, 80)), p.clone().add(new THREE.Vector3(-14, 0, 0)), 1.8); });
    bindGo('#yol');
  }
  function stopPlay() { clearInterval(ui.play); ui.play = null; }
  function goStage(n) {
    ui.st = n; C.setParams(STAGES[n]); setStage(n, Object.keys(feats).filter(id => feats[id].stage === n)); renderYol(); $('#yol').scrollTop = 0;
    flyTo(HOME.pos.clone().add(new THREE.Vector3(-80, 80, 110)), HOME.tgt.clone().add(new THREE.Vector3(-110, 0, 0)), 1.4);
  }
  function bindGo(root) { $$(root + ' [data-go]').forEach(b => b.onclick = () => b.dataset.go === 'next' ? (stopPlay(), goStage(ui.st + 1)) : C.setMode(b.dataset.go)); }

  /* ---------------- KAYNAKLAR ---------------- */
  function renderKaynak() {
    const r = runs[3](), need = r.wGrid + r.wRain + r.wGrey, tr = rows => rows.map(x => `<tr class="${x[4] ? 'warn' : ''}">${x.slice(0, 4).map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
    $('#kaynak').innerHTML = `<div class="card"><h2>Bu simülasyon hangi çalışmalara dayanıyor?</h2><p class="lead">
      <b>Ekip sunumu</b> (P. Gürel): kampüsün mekân, ulaşım, zemin, afet ve kullanıcı değerlendirmesi; 0–2, 3–5 ve 6–10 yıllık eylem planı; saha fotoğrafları.<br>
      <b>Ekip raporu</b> (Azra O.): dirençlilik yaklaşımı, risk matrisi; çatı, güneş, su, atık ve kompost hesapları; uygulama ve izleme göstergeleri.<br>
      <b>Simülasyon modeli</b>: ekrandaki yüzde, süre ve para sonuçlarını hesaplar.</p></div>
      <div class="card"><h3>Rapor ve model aynı sayıları mı kullanıyor?</h3><p class="lead" style="margin-bottom:8px">Hayır. Sarı satırlarda sonuç belirgin değişir; teslimden önce ekipçe karar verilmelidir.</p><table><tr><th>Konu</th><th>Ekip raporu</th><th>Simülasyon modeli</th><th>Neden önemli?</th></tr>${tr([
        ['Yıllık su ihtiyacı', '≈ 233.000 m³ (bina 134.750 + sulama 98.398)', `≈ ${nf(need)} m³`, 'Model artık raporun su ihtiyacını kullanıyor.', 0],
        ['Toplanan yağmur', '28.350 m³/yıl (90.000 m² çatı, 350 mm)', `${nf(r.wRain)} m³/yıl (uzun vade)`, 'Model artık yalnızca çatı yağmurunu sayıyor; sonuçlar uyumlu.', 0],
        ['Bugünkü durum', 'Çatı güneş paneli ve su depolama yok', 'Çatıların %20’si panelli, 800 m³ depo', '“Bugün” sütununu değiştirir; sahadan doğrulanmalı.', 1],
        ['Güneş santrali gücü', '12,87 MWp → 17,76 GWh/yıl', `${nf(r.kwp / 1000, 2)} MWp → ${nf(r.prod / 1000, 2)} GWh/yıl (uzun vade)`, 'Sonuç yakın; ama rapor buna çatının %65’iyle, model %95’iyle ulaşıyor.', 0],
        ['Güneş paneli birim maliyeti', '650 $/kWp', '395 $/kWp', 'Modelin yatırım tutarı daha düşük çıkar, geri ödeme süresi de değişir.', 1],
        ['Yıllık elektrik ihtiyacı', '13–14,5 GWh', `${nf(r.totalDemand / 1000, 1)} GWh`, 'Yakın; model biraz daha temkinli.', 0],
        ['Kampüs nüfusu', '17.500 kişi (sunum: 13.828 öğrenci + 1.598 personel)', `${nf(ESTU.DEF.pop)} kişi`, 'Üç kaynak üç ayrı sayı veriyor.', 0],
        ['Kompost karbon kazancı', '≈ 450 ton CO₂e/yıl', '218 ton CO₂e/yıl', 'Model daha temkinli.', 0]])}</table></div>
      <div class="card"><h3>On yıllık eylem planı (sunum)</h3><table><tr><th>Alan</th><th>0–2 yıl</th><th>3–5 yıl</th><th>6–10 yıl</th></tr>${tr([
        ['Zemin', 'Etüt ve risk haritası', 'Zemin iyileştirme', 'Sürekli izleme'], ['Yapı güvenliği', 'Yapı envanteri', 'Güçlendirme', 'Akıllı yapı izleme'], ['Yağmur suyu', 'Pilot depolama', 'Merkezi sistem', 'Döngüsel su yönetimi'], ['Enerji', 'Enerji etüdü ve PV pilotu', 'Mikroşebeke', 'Üretim–tüketim entegrasyonu'], ['Mimari', 'Pasif tasarım', 'Cephe ve çatı dönüşümü', 'Döngüsel yapı sistemleri'], ['Ulaşım', 'Yaya–bisiklet planı', 'Uygulama, elektrikli araçlar', 'Düşük karbonlu ulaşım'], ['Peyzaj', 'Yerel bitkilendirme', 'Yeşil–mavi altyapı', 'Ekolojik koridorlar'], ['Malzeme', 'Malzeme envanteri', 'Düşük karbonlu malzeme', 'Sökülebilir yapılar'], ['Atık', 'Ayrıştırma', 'Geri kazanım', 'Döngüsel ekonomi'], ['Dijital altyapı', 'Veri tabanı', 'Akıllı sayaçlar', 'Dijital ikiz']])}</table></div>
      <div class="card"><h3>Önce hangisine yatırım? (sunum)</h3><p class="lead"><b>Çok yüksek öncelik:</b> zemin ve yapı güvenliği, su yönetimi, enerji verimliliği. <b>Yüksek:</b> güneş panelleri, yaya–bisiklet yolları. <b>Orta:</b> yeşil çatı, dijital ikiz, modüler yapılar.</p></div>`;
  }

  /* ---------------- BÜTÇE: ucuz / orta / pahalı ---------------- */
  const BUDGETS = [
    { id: 'ucuz', ic: '🪙', n: 'Ucuz', t: 'Az parayla başla', st: 1, p: { ges: 30, cistern: 1200, battery: 0.8, greywater: false, compost: true, esco: false },
      what: 'Çatıların %30’una güneş paneli, 1.200 m³ yağmur deposu, kompost; yağmur bahçesi, suyu emen otopark, bisiklet yolu, çöp ayırma ve zemin incelemesi.' },
    { id: 'orta', ic: '💵', n: 'Orta', t: 'Dengeli yatırım', st: 2, p: { ges: 65, cistern: 3000, battery: 4.2, greywater: true, compost: true, esco: false },
      what: 'Çatıların %65’ine güneş paneli, 4,2 MWh batarya, 3.000 m³ depo, gri su arıtma; yeşil çatı, otopark gölgeliği, taşkın havuzu, şarj noktaları.' },
    { id: 'pahali', ic: '💰', n: 'Pahalı', t: 'Tam dönüşüm', st: 3, p: { ges: 95, cistern: 5500, battery: 8.5, greywater: true, compost: true, esco: false },
      what: 'Çatıların %95’ine güneş paneli, 8,5 MWh batarya, 5.500 m³ depo; akıllı sensörler, ekolojik koridor, toplanma alanı ve bütün yeşil–mavi altyapı.' }
  ];
  const bRun = b => ESTU.run({ ...ESTU.DEF, ...b.p, horizon: state.horizon });
  ui.b = 'orta';
  function renderButce() {
    const A = runs[0](), R3 = BUDGETS.map(bRun), cur = BUDGETS.findIndex(b => b.id === ui.b), R = R3[cur];
    const add = r => r.capex - A.capex, gain = r => r.annualNet - A.annualNet;
    const M = (v, d = 1) => '$' + nf(v / 1e6, d) + ' M';
    const rows = [
      ['Ek yatırım', r => M(add(r), 2), 'Bugünkü sisteme eklenen para (modelin birim fiyatlarıyla)'],
      ['Yıllık ek tasarruf', r => '$' + nf(gain(r) / 1e3) + ' bin', 'Fatura düşüşü, bakım gideri çıkmış hâli'],
      ['Kendini ödeme süresi', r => nf(add(r) / gain(r), 1) + ' yıl', 'Ek yatırım ÷ yıllık ek tasarruf'],
      ['Güneşten elektrik', r => '%' + nf(r.cov), 'Yıllık elektrik ihtiyacının karşılanan payı'],
      ['Geri kazanılan su', r => '%' + nf(r.wCov), 'Yağmur + arıtılmış lavabo suyu'],
      ['Elektrik kesintisinde', r => nf(r.autoE, 1) + ' saat', 'Kritik bölümlerin dayanma süresi'],
      ['Su kesintisinde', r => nf(r.autoW) + ' gün', 'Temel su ihtiyacının karşılanma süresi'],
      ['Önlenen karbon', r => nf(r.co2) + ' t/yıl', `Bugün ${nf(A.co2)} t/yıl`],
      ['Taşma riski olan yağmur', r => nf(r.over) + ' m³', 'Az olması iyi']
    ];
    $('#butce').innerHTML = `<div class="card"><h2>Ucuz, orta, pahalı: ne alırız?</h2><p class="lead">Bir bütçe seçin; kampüste neyin yapıldığını ve sonucunu görün. Rakamlar bugünkü kampüse göre <b>ek</b> değerlerdir.</p>
      <div class="rk-grid" style="grid-template-columns:1fr 1fr 1fr">${BUDGETS.map((b, i) => `<button class="rk ${i === cur ? 'on' : ''}" data-b="${b.id}" style="grid-template-columns:1fr;text-align:center"><b>${b.ic} ${b.n}</b><span>${M(add(R3[i]), 1)}</span></button>`).join('')}</div></div>
      <div class="card"><h2>${BUDGETS[cur].t}</h2><p class="lead">${BUDGETS[cur].what}</p>
      <div class="yk" style="margin-top:12px">
        <div><span>Ek yatırım</span><b>${M(add(R), 2)}</b></div><div><span>Yıllık ek tasarruf</span><b>$${nf(gain(R) / 1e3)} bin</b></div>
        <div><span>Güneşten elektrik</span><b>%${nf(R.cov)}</b><em>bugün %${nf(A.cov)}</em></div><div><span>Kesintiye dayanma</span><b>${nf(R.autoE, 1)} sa</b><em>bugün ${nf(A.autoE, 1)}</em></div></div></div>
      <div class="card"><h2 style="font-size:17px">Üçü yan yana</h2><table class="bt"><tr><th></th>${BUDGETS.map((b, i) => `<th class="${i === cur ? 'on' : ''}">${b.n}</th>`).join('')}</tr>
      ${rows.map(([l, f, h]) => `<tr><td>${l}<small>${h}</small></td>${R3.map((r, i) => `<td class="${i === cur ? 'on' : ''}">${f(r)}</td>`).join('')}</tr>`).join('')}</table>
      <p class="lead" style="margin-top:12px"><b>Ne anlama geliyor?</b> Ucuz paket kendini en hızlı öder ama kampüsü krizlere hazırlamaz. Orta paket parasının karşılığını en dengeli verir: elektriğin dörtte üçü ve suyun üçte biri yerinde üretilir. Pahalı paket kampüsü yıllık bazda elektrikte kendine yeterli yapar ve kesintide bir buçuk gün dayanır; ama ek yatırımın geri dönüşü en uzun olanıdır. ESCO / yap-işlet-devret modeliyle pahalı paketin yatırımı yaklaşık üçte bir azalır.</p>
      <p class="src">Simülasyon modeli, ${state.horizon} iklim koşulu. Güneş paneli birim fiyatı modelde 395 $/kWp; ekip raporundaki 650 $/kWp kullanılırsa yatırımlar yükselir. Yeşil–mavi altyapının (bahçe, otopark, ağaç) maliyeti modele dahil değildir.</p>
      <div class="row-b"><a class="btn pri gbtn" href="./rapor.html" target="_blank" rel="noopener">Final raporunu aç ↗</a></div></div>`;
    $$('#butce [data-b]').forEach(b => b.onclick = () => { ui.b = b.dataset.b; applyButce(); });
  }
  function applyButce() { const b = BUDGETS.find(x => x.id === ui.b); C.setParams(b.p); setStage(b.st, []); renderButce();
    flyTo(HOME.pos.clone().add(new THREE.Vector3(-80, 80, 110)), HOME.tgt.clone().add(new THREE.Vector3(-110, 0, 0)), 1.4); }

  /* ---------------- mod geçişleri ---------------- */
  function enter(m) {
    stopPlay(); if (m !== 'risk') clearFx();
    ['risk', 'yol', 'kaynak', 'butce'].forEach(x => $('#' + x).classList.toggle('show', x === m));
    if (m === 'risk') { ui.fixed = false; applyRisk(true); }
    else if (m === 'yol') goStage(0);
    else if (m === 'kaynak') renderKaynak();
    else if (m === 'butce') applyButce();
    else syncStage(m);
  }
  function syncStage(m) { if (m === 'ozet') setStage(C.ozStage(), []); else if (m === 'twin' || m === 'ckkv' || m === 'kaynak') setStage({ A: 0, B: 2, C: 3 }[state.preset] ?? 2, []); else if (m === 'butce') setStage(BUDGETS.find(b => b.id === ui.b).st, []); else setStage(stage); }
  clearFx();
  return { enter, tick, syncStage };
}
