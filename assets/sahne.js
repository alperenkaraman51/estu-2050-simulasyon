/* ESTÜ 2050 • Açılış sahnesi (gökyüzü, tepeler, kampüs, rüzgâr türbinleri, güneş paneli tarlası)
   ve açılış kartlarındaki canlı model değerleri. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- canlı değerler (orta yatırım paketi, 2030) ---------- */
  try {
    if (window.ESTU) {
      var r = ESTU.run(Object.assign({}, ESTU.DEF, { ges: 65, cistern: 3000, battery: 4.2, greywater: true, compost: true, esco: false, horizon: 2030 }));
      var nf = function (v) { return Math.round(v).toLocaleString('tr-TR'); };
      var c = document.getElementById('lp-cov'); if (c) c.textContent = '%' + nf(r.cov);
      var k = document.getElementById('lp-co2'); if (k) k.innerHTML = nf(r.co2) + '<small> t</small>';
    }
  } catch (e) { /* model yoksa yer tutucu değerler kalır */ }

  /* ---------- sahne ---------- */
  var host = document.getElementById('lp-scene');
  if (!host) return;

  var spin = function (sec) {
    return RM ? '' : '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="' + sec + 's" repeatCount="indefinite"/>';
  };
  var drift = function (sec, dx) {
    return RM ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;' + dx + ' 0;0 0" dur="' + sec + 's" repeatCount="indefinite"/>';
  };

  var s = '<svg viewBox="0 0 1600 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="lpSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6d9ef"/><stop offset=".42" stop-color="#e1eff3"/><stop offset=".7" stop-color="#f7f3dc"/></linearGradient>' +
    '<radialGradient id="lpSun" cx="1330" cy="300" r="460" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffdf0"/><stop offset=".18" stop-color="#fff5cc" stop-opacity=".95"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></radialGradient>' +
    '<filter id="lpBl" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>' +
    '<filter id="lpBl2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>' +
    '<linearGradient id="lpPv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a88b5"/><stop offset=".45" stop-color="#244a78"/><stop offset="1" stop-color="#142f4e"/></linearGradient>' +
    '<linearGradient id="lpTw" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d5dee4"/></linearGradient>' +
    '<linearGradient id="lpNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa653"/><stop offset="1" stop-color="#3f7a35"/></linearGradient>' +
    '</defs>' +
    '<rect width="1600" height="820" fill="url(#lpSky)"/><rect width="1600" height="820" fill="url(#lpSun)"/>';

  /* bulutlar */
  var cloud = function (x, y, sc, o, sec, dx) {
    return '<g opacity="' + o + '"><g>' + drift(sec, dx) + '<g filter="url(#lpBl)" fill="#ffffff" transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' +
      '<ellipse cx="0" cy="0" rx="150" ry="38"/><ellipse cx="80" cy="-24" rx="95" ry="46"/><ellipse cx="-80" cy="-10" rx="85" ry="32"/><ellipse cx="180" cy="6" rx="95" ry="28"/></g></g></g>';
  };
  s += cloud(880, 140, 1.2, .9, 90, 70) + cloud(1290, 96, 1, .95, 110, -60) + cloud(1480, 250, .8, .75, 80, 50) + cloud(560, 220, .9, .55, 120, 60) + cloud(250, 120, .8, .45, 100, 40);

  /* rüzgâr türbini */
  var turbine = function (x, base, h, sec, o) {
    var tw = h * .028, tt = h * .012, L = h * .56, hy = base - h;
    var blade = '<path d="M0 0 C' + (L * .09) + ' ' + (-L * .16) + ' ' + (L * .06) + ' ' + (-L * .78) + ' 0 ' + (-L) + ' C' + (-L * .035) + ' ' + (-L * .72) + ' ' + (-L * .05) + ' ' + (-L * .2) + ' 0 0Z" fill="url(#lpTw)" stroke="#c9d3da" stroke-width=".6"/>';
    return '<g opacity="' + o + '">' +
      '<path d="M' + (x - tw) + ' ' + base + ' L' + (x - tt) + ' ' + hy + ' L' + (x + tt) + ' ' + hy + ' L' + (x + tw) + ' ' + base + 'Z" fill="url(#lpTw)" stroke="#cdd6dc" stroke-width=".6"/>' +
      '<rect x="' + (x - h * .028) + '" y="' + (hy - h * .016) + '" width="' + (h * .075) + '" height="' + (h * .032) + '" rx="' + (h * .012) + '" fill="#eef2f4" stroke="#cdd6dc" stroke-width=".6"/>' +
      '<g transform="translate(' + x + ' ' + hy + ')"><g transform="rotate(' + (x % 120) + ')">' + spin(sec) +
      '<g>' + blade + '</g><g transform="rotate(120)">' + blade + '</g><g transform="rotate(240)">' + blade + '</g>' +
      '<circle r="' + (h * .022) + '" fill="#f7f9fa" stroke="#c9d3da" stroke-width=".8"/></g></g></g>';
  };

  /* uzak tepeler ve uzak türbinler */
  s += '<path d="M0 515 C190 468 380 478 570 498 S900 452 1110 466 S1420 438 1600 452 V820 H0Z" fill="#a8c9a3" opacity=".7"/>';
  s += turbine(690, 496, 130, 9, .5) + turbine(805, 486, 112, 10.5, .45) + turbine(1545, 462, 150, 8.5, .55) + turbine(1110, 470, 125, 9.5, .5);
  s += '<path d="M0 560 C220 522 430 540 650 552 S1010 520 1250 530 S1500 506 1600 512 V820 H0Z" fill="#88b874"/>';

  /* kampüs silüeti: kırmızı çatılı bloklar, mavi çatılı spor salonu */
  var bld = function (x, y, w, h, roof, wall) {
    return '<rect x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + (wall || '#f2ede4') + '"/>' +
      '<path d="M' + (x - 2) + ' ' + (y - h) + ' L' + (x + w * .5) + ' ' + (y - h - h * .45) + ' L' + (x + w + 2) + ' ' + (y - h) + 'Z" fill="' + roof + '"/>' +
      '<rect x="' + (x + w * .15) + '" y="' + (y - h * .65) + '" width="' + (w * .7) + '" height="1.6" fill="#b9c3c9"/>';
  };
  s += '<g opacity=".92">' + bld(470, 548, 34, 15, '#b8553d') + bld(510, 546, 46, 18, '#c25e42') + bld(562, 547, 30, 14, '#b8553d') +
    '<rect x="600" y="526" width="74" height="20" fill="#eef1f3"/><path d="M596 526 Q637 508 678 526Z" fill="#2f7fc1"/>' +
    bld(684, 549, 40, 16, '#c25e42') + bld(730, 548, 28, 13, '#b8553d') +
    '<ellipse cx="812" cy="545" rx="34" ry="7" fill="#c7643f" opacity=".85"/><ellipse cx="812" cy="545" rx="24" ry="4.5" fill="#5fa64c"/></g>';
  s += turbine(1000, 548, 300, 7, .95) + turbine(1265, 540, 375, 6.2, 1) + turbine(1475, 528, 255, 7.6, .9);

  /* yakın tepe ve ağaçlar */
  s += '<path d="M0 612 C260 582 520 598 770 606 S1160 586 1600 598 V820 H0Z" fill="url(#lpNear)"/>';
  var tr = '';
  for (var i = 0; i < 26; i++) {
    var tx = 40 + i * 62 + (i * 37 % 23), ty = 606 + Math.sin(i * 1.7) * 7, rr = 11 + (i * 13 % 9);
    tr += '<ellipse cx="' + tx + '" cy="' + (ty + rr * .9) + '" rx="' + (rr * 1.1) + '" ry="' + (rr * .35) + '" fill="#2f5f2a" opacity=".35"/>' +
      '<circle cx="' + tx + '" cy="' + ty + '" r="' + rr + '" fill="' + (i % 3 ? '#3d7a36' : '#4a8a3d') + '"/>' +
      '<circle cx="' + (tx - rr * .3) + '" cy="' + (ty - rr * .3) + '" r="' + (rr * .45) + '" fill="#5d9c4a" opacity=".7"/>';
  }
  s += tr;

  /* güneş paneli tarlası (perspektif ızgara) */
  var P = { fl: [1010, 610], fr: [1660, 540], nr: [1660, 880], nl: [800, 880] };
  var lerp = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  var pt = function (u, v) { var far = lerp(P.fl, P.fr, u), near = lerp(P.nl, P.nr, u); return lerp(far, near, v); };
  var R = 7, C = 11, pv = '<g>';
  pv += '<path d="M' + P.fl + ' L' + P.fr + ' L' + P.nr + ' L' + P.nl + 'Z" fill="#2b3f37" opacity=".35"/>';
  for (var ri = 0; ri < R; ri++) {
    var v0 = Math.pow(ri / R, 1.55), v1 = Math.pow((ri + 1) / R, 1.55);
    for (var ci = 0; ci < C; ci++) {
      var u0 = ci / C, u1 = (ci + 1) / C, gu = (u1 - u0) * .05, gv = (v1 - v0) * .1;
      var a = pt(u0 + gu, v0 + gv), b = pt(u1 - gu, v0 + gv), cc = pt(u1 - gu, v1 - gv), d = pt(u0 + gu, v1 - gv);
      var m1 = pt((u0 + u1) / 2, v0 + gv), m2 = pt((u0 + u1) / 2, v1 - gv), n1 = pt(u0 + gu, (v0 + v1) / 2), n2 = pt(u1 - gu, (v0 + v1) / 2);
      pv += '<path d="M' + a + ' L' + b + ' L' + cc + ' L' + d + 'Z" fill="url(#lpPv)" stroke="#a9c6e2" stroke-width=".7" stroke-opacity=".55"/>' +
        '<path d="M' + m1 + ' L' + m2 + ' M' + n1 + ' L' + n2 + '" stroke="#9dbad6" stroke-width=".5" stroke-opacity=".45"/>';
    }
  }
  pv += '<path d="M' + P.fl + ' L' + P.fr + ' L' + pt(1, .35) + ' L' + pt(0, .35) + 'Z" fill="#ffffff" opacity=".1"/></g>';
  s += pv;

  /* ön plan yaprakları */
  s += '<g filter="url(#lpBl2)"><ellipse cx="60" cy="800" rx="190" ry="90" fill="#2f6a2a"/><ellipse cx="230" cy="830" rx="160" ry="70" fill="#3f7d34"/>' +
    '<ellipse cx="1560" cy="800" rx="170" ry="110" fill="#2f6a2a"/><ellipse cx="1420" cy="845" rx="150" ry="70" fill="#4a8a3d"/></g>';
  s += '</svg>';

  host.innerHTML = s;
})();
