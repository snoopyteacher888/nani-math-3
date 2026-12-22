/*
 * 幾何題自動配圖（老師要求：幾何題要有圖，學生才看得懂；圖用程式畫，不貼圖片）
 *
 * 載入順序：放在所有題庫（questions*.js）之後、monoq.js 之前。
 * 做法：把每一關的 gen() 包起來；出來的題目如果沒有圖（visual／svg／card），
 *       就看題目文字比對下面的 RULES，畫一張 SVG 放進 q.visual。
 * 圖上：已知的數字用黑字，要求的用紅色「?」。
 */
(function (root) {
  'use strict';
  var INK = '#2B2A28', RED = '#E0503A', BLUE = '#2F6FB5', FILL = '#FFF3E2', FILL2 = '#DCEBFA', GREEN = '#3E9B5F', SOFT = '#F6C9A0';
  function r1(v) { return Math.round(v * 10) / 10; }
  function S(w, h, label) { return '<svg class="fig no-zy" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">'; }
  function T(x, y, s, o) {
    o = o || {}; s = String(s);
    var c = o.c || (/\?/.test(s) ? RED : INK);
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (o.a || 'middle') + '" dominant-baseline="middle" font-size="' + (o.s || 20) + '" font-weight="700" fill="' + c + '" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">' + s + '</text>';
  }
  function L(x1, y1, x2, y2, o) { o = o || {}; return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.c || INK) + '" stroke-width="' + (o.w || 3) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linecap="round"/>'; }
  function C(cx, cy, r, o) { o = o || {}; return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '" fill="' + (o.f || 'none') + '" stroke="' + (o.c || INK) + '" stroke-width="' + (o.w === undefined ? 3 : o.w) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>'; }
  function P(pts, o) { o = o || {}; return '<polygon points="' + pts.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '" fill="' + (o.f || FILL) + '" stroke="' + (o.c || INK) + '" stroke-width="' + (o.w || 3) + '" stroke-linejoin="round"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>'; }
  function R(x, y, w, h, o) { return P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }
  function dot(x, y, c) { return C(x, y, 4.5, { f: c || INK, w: 0 }); }
  function q(v) { return v === undefined || v === null || v === '?' ? '?' : v; }
  /* 尺寸線：兩端短線＋中間文字 */
  function dimH(x1, x2, y, label) { return L(x1, y, x2, y, { c: BLUE, w: 2 }) + L(x1, y - 7, x1, y + 7, { c: BLUE, w: 2 }) + L(x2, y - 7, x2, y + 7, { c: BLUE, w: 2 }) + T((x1 + x2) / 2, y, label); }
  function dimV(x, y1, y2, label, a) { return L(x, y1, x, y2, { c: BLUE, w: 2 }) + L(x - 7, y1, x + 7, y1, { c: BLUE, w: 2 }) + L(x - 7, y2, x + 7, y2, { c: BLUE, w: 2 }) + T(x + (a === 'end' ? -8 : 8), (y1 + y2) / 2, label, { a: a || 'start' }); }
  /* 角度：0° 在右邊，逆時針 */
  function pt(cx, cy, r, deg) { var a = deg * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
  function sector(cx, cy, r, a0, a1, o) {
    o = o || {}; if (a1 - a0 >= 359.99) return C(cx, cy, r, { f: o.f || FILL2, c: o.c, w: o.w });
    var p0 = pt(cx, cy, r, a0), p1 = pt(cx, cy, r, a1), large = a1 - a0 > 180 ? 1 : 0;
    return '<path d="M' + r1(cx) + ' ' + r1(cy) + ' L' + r1(p0[0]) + ' ' + r1(p0[1]) + ' A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + r1(p1[0]) + ' ' + r1(p1[1]) + ' Z" fill="' + (o.f || FILL2) + '" stroke="' + (o.c || INK) + '" stroke-width="' + (o.w || 3) + '" stroke-linejoin="round"/>';
  }
  function arc(cx, cy, r, a0, a1, o) {
    o = o || {}; var p0 = pt(cx, cy, r, a0), p1 = pt(cx, cy, r, a1), large = a1 - a0 > 180 ? 1 : 0;
    return '<path d="M' + r1(p0[0]) + ' ' + r1(p0[1]) + ' A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + r1(p1[0]) + ' ' + r1(p1[1]) + '" fill="none" stroke="' + (o.c || RED) + '" stroke-width="' + (o.w || 3) + '"/>';
  }
  function angLabel(cx, cy, r, a0, a1, s) { var p = pt(cx, cy, r, (a0 + a1) / 2); return T(p[0], p[1], s); }
  function rightMark(x, y, dx, dy, s) { s = s || 14; return '<path d="M' + (x + dx * s) + ' ' + y + ' L' + (x + dx * s) + ' ' + (y + dy * s) + ' L' + x + ' ' + (y + dy * s) + '" fill="none" stroke="' + INK + '" stroke-width="2"/>'; }
  function tick(x1, y1, x2, y2, n) { // 等長記號
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, s = '';
    for (var i = 0; i < (n || 1); i++) { var o = (i - ((n || 1) - 1) / 2) * 7; s += L(mx + ux * o - uy * 8, my + uy * o + ux * 8, mx + ux * o + uy * 8, my + uy * o - ux * 8, { w: 2 }); }
    return s;
  }
  /* 依比例縮放，但太細長的會拉回來（最多 3 倍） */
  function fit(a, b, maxA, maxB) {
    a = +a || 1; b = +b || 1; var ra = a, rb = b;
    if (ra / rb > 3) rb = ra / 3; if (rb / ra > 3) ra = rb / 3;
    var k = Math.min(maxA / ra, maxB / rb); return [ra * k, rb * k];
  }
  var NUM = { '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8 };

  /* ---------- 圓 ---------- */
  function circleFig(o) {
    var s = S(400, 255, '圓'), cx = 160, cy = 125, r = 100;
    s += C(cx, cy, r, { f: FILL2 });
    if (o.spokes) for (var i = 0; i < o.spokes; i++) { var p = pt(cx, cy, r, i * 360 / o.spokes + 20); s += L(cx, cy, p[0], p[1], { c: BLUE, w: 2.5 }); }
    if (o.d !== undefined) { s += L(cx - r, cy, cx + r, cy, { c: RED, w: 3 }); s += T(cx, cy + 24, o.d === '' ? '直徑' : '直徑 ' + q(o.d) + (o.d === '?' ? '' : ' ' + (o.u || '公分'))); }
    if (o.r !== undefined) { var e = pt(cx, cy, r, 55); s += L(cx, cy, e[0], e[1], { c: BLUE, w: 3 }); s += T(cx + 52, cy - 52, '半徑 ' + q(o.r) + (o.r === '?' ? '' : ' ' + (o.u || '公分')), { a: 'start' }); }
    if (o.labelSpokes) for (var j = 0; j < 4; j++) { var m = pt(cx, cy, r * .58, j * 90 + 20 + 45 / 2); s += T(m[0], m[1], '半徑', { s: 15 }); }
    s += dot(cx, cy);
    if (o.c) s += T(cx - 6, cy - 16, '圓心', { s: 16, a: 'end' });
    if (o.walk) s += L(cx - r, cy, cx + r, cy, { c: RED, w: 4, dash: '10 8' }) + T(cx, cy + 26, '步道 ?') + T(cx + 52, cy - 64, '半徑 ' + o.walk + ' 公尺', { a: 'start' }) + L(cx, cy, pt(cx, cy, r, 55)[0], pt(cx, cy, r, 55)[1], { c: BLUE });
    return s + '</svg>';
  }
  function compassFig(open) {
    var s = S(320, 250, '用圓規畫圓'), cx = 140, cy = 160, r = 85, pen = pt(cx, cy, r, 25), top = [cx + 30, 30];
    s += C(cx, cy, r, { c: '#9AA7B5', dash: '6 6' });
    s += L(top[0], top[1], cx, cy, { w: 5 }) + L(top[0], top[1], pen[0], pen[1], { w: 5, c: BLUE });
    s += C(top[0], top[1] - 8, 9, { f: '#fff' }) + dot(cx, cy, RED);
    s += T(cx - 10, cy + 22, '針', { s: 16, a: 'end' }) + T(pen[0] + 8, pen[1] + 18, '筆', { s: 16, a: 'start' });
    if (open) s += L(cx, cy, pen[0], pen[1], { c: RED, w: 2, dash: '5 5' }) + T(250, 220, '張開 ' + open + ' 公分') + T(250, 60, '半徑 ?');
    return s + '</svg>';
  }
  function rowCircles(k, r) {
    k = +k; var W = 300, cr = W / k / 2, s = S(W + 40, cr * 2 + 90, '長方形裡排了圓'), x0 = 20, y0 = 50;
    s += R(x0, y0, W, cr * 2, { f: '#fff' });
    for (var i = 0; i < k; i++) s += C(x0 + cr + i * cr * 2, y0 + cr, cr, { f: FILL2 }) + dot(x0 + cr + i * cr * 2, y0 + cr);
    s += L(x0 + cr, y0 + cr, x0 + cr * 2, y0 + cr, { c: BLUE }) + T(x0 + cr * 1.5, y0 + cr + 20, '半徑 ' + r, { s: 17 });
    s += dimH(x0, x0 + W, 24, '長方形的長 ?');
    return s + '</svg>';
  }
  function bigSmall(k, r) {
    var s = S(320, 250, '大圓裡的小圓'), cx = 160, cy = 125, R0 = 105, sr = R0 / k;
    s += C(cx, cy, R0, { f: '#fff' });
    for (var i = 0; i < k; i++) s += C(cx - R0 + sr + i * sr * 2, cy, sr, { f: FILL2 }) + dot(cx - R0 + sr + i * sr * 2, cy);
    s += L(cx - R0 + sr, cy, cx - R0 + sr * 2, cy, { c: BLUE }) + T(cx - R0 + sr * 1.5, cy + 20, '小圓半徑 ' + r, { s: 16 });
    var e = pt(cx, cy, R0, 70); s += L(cx, cy, e[0], e[1], { c: RED }) + T(e[0] + 10, e[1] + 30, '大圓半徑 ?', { a: 'start', s: 17 });
    return s + '</svg>';
  }
  function squareCircle(side) {
    var s = S(300, 280, '正方形裡的圓'), x = 60, y = 30, a = 200;
    s += R(x, y, a, a, { f: '#fff' }) + C(x + a / 2, y + a / 2, a / 2, { f: FILL2 }) + dot(x + a / 2, y + a / 2);
    s += L(x + a / 2, y + a / 2, x + a, y + a / 2, { c: RED }) + T(x + a * .75, y + a / 2 - 18, '半徑 ?', { s: 18 });
    s += dimH(x, x + a, y + a + 26, '邊長 ' + side + ' 公分');
    return s + '</svg>';
  }

  /* ---------- 角 ---------- */
  function angleSum(a, b) {
    a = +a; b = +b; var s = S(320, 240, '兩個角合起來'), cx = 120, cy = 200, r = 160;
    var p0 = pt(cx, cy, r, 0), p1 = pt(cx, cy, r, a), p2 = pt(cx, cy, r, a + b);
    s += sector(cx, cy, 55, 0, a, { f: '#FFE1B8', w: 0 }) + sector(cx, cy, 55, a, a + b, { f: FILL2, w: 0 });
    s += L(cx, cy, p0[0], p0[1]) + L(cx, cy, p1[0], p1[1], { c: BLUE }) + L(cx, cy, p2[0], p2[1]);
    s += angLabel(cx, cy, 78, 0, a, a + '°') + angLabel(cx, cy, 78, a, a + b, b + '°');
    s += arc(cx, cy, 115, 0, a + b) + angLabel(cx, cy, 135, 0, a + b, '?');
    return s + '</svg>';
  }
  function straightSplit(x, big) {
    var s = S(340, 200, '平角分成兩個角'), cx = 170, cy = 160, r = 140, a = big ? 70 : 180 - x;
    var p = pt(cx, cy, r, a);
    s += sector(cx, cy, 50, 0, a, { f: FILL2, w: 0 }) + sector(cx, cy, 50, a, 180, { f: '#FFE1B8', w: 0 });
    s += L(cx - r, cy, cx + r, cy) + L(cx, cy, p[0], p[1], { c: BLUE }) + dot(cx, cy);
    if (big) s += angLabel(cx, cy, 78, 0, a, '小') + angLabel(cx, cy, 78, a, 180, '大 ?') + T(170, 185, '一共 180°，大的比小的多 ' + x + '°', { s: 17 });
    else s += angLabel(cx, cy, 80, 0, a, '?') + angLabel(cx, cy, 80, a, 180, x + '°');
    return s + '</svg>';
  }
  function fullSplit(x) {
    x = +x; var s = S(300, 260, '周角分成兩個角'), cx = 150, cy = 130, r = 110, p = pt(cx, cy, r, x);
    s += sector(cx, cy, 45, 0, x, { f: '#FFE1B8', w: 0 }) + sector(cx, cy, 45, x, 360, { f: FILL2, w: 0 });
    s += L(cx, cy, cx + r, cy) + L(cx, cy, p[0], p[1], { c: BLUE }) + dot(cx, cy);
    s += angLabel(cx, cy, 70, 0, x, x + '°') + angLabel(cx, cy, 72, x, 360, '?');
    return s + '</svg>';
  }
  function fullHalve(n, m) {
    n = +n; m = +m; var s = S(280, 260, '周角平分'), cx = 140, cy = 130, r = 105, a = 360 / n;
    s += sector(cx, cy, r, 0, 360, { f: '#fff' });
    s += sector(cx, cy, r, 0, a / m, { f: '#FFD08A' });
    for (var i = 0; i < n; i++) { var p = pt(cx, cy, r, i * a); s += L(cx, cy, p[0], p[1]); }
    for (var j = 1; j < m; j++) { var p2 = pt(cx, cy, r, j * a / m); s += L(cx, cy, p2[0], p2[1], { c: BLUE, dash: '6 5' }); }
    s += angLabel(cx, cy, r * .7, 0, a / m, '?') + dot(cx, cy);
    return s + '</svg>';
  }
  function angleIcons(n, kind) {
    n = Math.min(+n, 4); var w = 110, s = S(Math.max(w * n + 20, 300), 140, n + ' 個' + kind);
    for (var i = 0; i < n; i++) {
      var cx = 20 + i * w + (kind === '直角' ? 25 : 55), cy = 100;
      if (kind === '直角') s += L(cx, cy, cx + 70, cy) + L(cx, cy, cx, cy - 70) + rightMark(cx, cy, 1, -1);
      else if (kind === '平角') s += L(cx - 45, cy, cx + 45, cy) + arc(cx, cy, 22, 0, 180, { c: BLUE }) + dot(cx, cy);
      else s += L(cx, cy - 30, cx + 45, cy - 30) + C(cx, cy - 30, 24, { c: BLUE }) + dot(cx, cy - 30);
    }
    return s + '</svg>';
  }

  /* ---------- 三角形 ---------- */
  function triPts(a, b, c, maxW, maxH) { // 三邊長 → 座標（最長邊放底下）
    var sides = [+a, +b, +c].sort(function (x, y) { return x - y; }), A = sides[0], B = sides[1], Cc = sides[2];
    var x = (B * B - A * A + Cc * Cc) / (2 * Cc), y = Math.sqrt(Math.max(0, B * B - x * x));
    var k = Math.min(maxW / Cc, maxH / Math.max(y, 1e-6));
    return { pts: [[0, 0], [Cc * k, 0], [x * k, -y * k]], sides: sides };
  }
  function triangleFig(a, b, c, labels, title) {
    var t = triPts(a, b, c, 240, 150), s = S(320, 230, title || '三角形'), ox = 40, oy = 195;
    var p = t.pts.map(function (v) { return [v[0] + ox, v[1] + oy]; });
    s += P(p);
    var L3 = labels || [t.sides[2], t.sides[0], t.sides[1]]; // 底、右、左
    s += T((p[0][0] + p[1][0]) / 2, oy + 20, L3[0]);
    s += T((p[1][0] + p[2][0]) / 2 + 18, (p[1][1] + p[2][1]) / 2, L3[1], { a: 'start' });
    s += T((p[0][0] + p[2][0]) / 2 - 18, (p[0][1] + p[2][1]) / 2, L3[2], { a: 'end' });
    return s + '</svg>';
  }
  function congruent(a, b, c, which) {
    var t = triPts(a, b, c, 120, 110), s = S(330, 200, '兩個全等三角形');
    var A = t.pts.map(function (v) { return [v[0] + 25, v[1] + 160]; }), B = t.pts.map(function (v) { return [300 - v[0], 40 - v[1]]; });
    s += P(A) + P(B, { f: FILL2 });
    s += T((A[0][0] + A[1][0]) / 2, 180, t.sides[2], { s: 17 }) + T((A[1][0] + A[2][0]) / 2 + 12, (A[1][1] + A[2][1]) / 2, t.sides[0], { s: 17, a: 'start' }) + T((A[0][0] + A[2][0]) / 2 - 12, (A[0][1] + A[2][1]) / 2, t.sides[1], { s: 17, a: 'end' });
    s += T(75, 20, '甲', { s: 18 }) + T(250, 128, '乙', { s: 18 }) + T(250, 160, '乙最' + which + '的邊 ?', { s: 16 });
    return s + '</svg>';
  }
  function similarPair() {
    var s = S(320, 180, '一大一小的三角形');
    s += P([[20, 160], [160, 160], [60, 40]]) + P([[200, 160], [270, 160], [220, 100]], { f: FILL2 });
    return s + T(90, 20, '大', { s: 17 }) + T(235, 85, '小', { s: 17 }) + '</svg>';
  }
  function rightIso() {
    var s = S(260, 220, '直角三角形'), p = [[50, 190], [210, 190], [50, 30]];
    s += P(p) + rightMark(50, 190, 1, -1, 16) + tick(50, 190, 210, 190, 1) + tick(50, 190, 50, 30, 1);
    return s + '</svg>';
  }
  function isoApex(top) {
    top = +top; var s = S(320, 230, '等腰三角形'), half = top / 2 * Math.PI / 180, h = 150, w = Math.min(130, h * Math.tan(half));
    var hh = w / Math.tan(half); if (hh > 160) hh = 160;
    var A = [160, 200 - hh], B = [160 - w, 200], Cc = [160 + w, 200];
    s += P([A, B, Cc]) + tick(A[0], A[1], B[0], B[1]) + tick(A[0], A[1], Cc[0], Cc[1]);
    s += T(160, A[1] - 16, top + '°') + T(B[0] + 34, 186, '?', { s: 18 }) + T(Cc[0] - 34, 186, '?', { s: 18 });
    s += T(160, 220, '頂角 ' + top + '°，底角 ?', { s: 16 });
    return s + '</svg>';
  }
  function polygon(n) {
    var s = S(240, 220, n + ' 邊形'), cx = 120, cy = 112, r = 92, pts = [];
    for (var i = 0; i < n; i++) pts.push(pt(cx, cy, r, 90 + i * 360 / n));
    s += P(pts, { f: FILL2 });
    pts.forEach(function (p) { s += dot(p[0], p[1], RED); });
    return s + '</svg>';
  }
  function straws(a, b, c) {
    var v = [+a, +b, +c], mx = Math.max.apply(null, v), s = S(330, 170, '三根吸管'), cols = ['#E0503A', '#2F6FB5', '#3E9B5F'];
    v.forEach(function (x, i) { var w = 230 * x / mx; s += '<rect x="20" y="' + (25 + i * 48) + '" width="' + r1(w) + '" height="16" rx="8" fill="' + cols[i] + '"/>' + T(w + 34, 33 + i * 48, x + ' 公分', { a: 'start', s: 17 }); });
    return s + '</svg>';
  }

  /* ---------- 長方形、正方形 ---------- */
  function rectFig(o) { // o: {l, w, u, area, per, square, title}
    var dims = fit(o.ln || 1, o.wn || 1, 230, 140); if (o.square) dims = [150, 150];
    var W = dims[0], H = dims[1], s = S(W + 140, H + 90, o.title || '長方形'), x = 30, y = 50;
    s += R(x, y, W, H, { f: FILL2 });
    if (o.l !== undefined) s += dimH(x, x + W, y - 24, o.l);
    if (o.w !== undefined) s += dimV(x + W + 18, y, y + H, o.w);
    if (o.inside) s += T(x + W / 2, y + H / 2, o.inside, { s: 17 });
    if (o.below) s += T(x + W / 2, y + H + 26, o.below, { s: 17 });
    return s + '</svg>';
  }
  function U(u, v) { return v === '?' ? '?' : v + ' ' + u; }
  function enlarge(l, w, k) {
    var s = S(330, 230, '放大圖'), u = 18, a = fit(l, w, 60, 60), A = [a[0], a[1]], B = [a[0] * k, a[1] * k];
    var sc = Math.min(1, 200 / Math.max(B[0], B[1])); B = [B[0] * sc, B[1] * sc];
    s += R(20, 200 - A[1], A[0], A[1], { f: FILL2 }) + T(20 + A[0] / 2, 214, l + ' 公分', { s: 15 }) + T(14, 200 - A[1] / 2, w, { s: 15, a: 'end' });
    s += R(130, 200 - B[1], B[0], B[1], { f: '#FFE1B8' }) + T(130 + B[0] / 2, 200 - B[1] / 2, k + ' 倍', { s: 18 }) + T(130 + B[0] / 2, 214, '周長 ?', { s: 16 });
    return s + '</svg>';
  }

  /* ---------- 四邊形 ---------- */
  function quadFig(kind, ang, target) {
    var s = S(320, 200, kind), pts;
    if (kind === '平行四邊形') pts = [[40, 160], [220, 160], [280, 50], [100, 50]];
    else if (kind === '梯形') pts = [[30, 160], [290, 160], [210, 50], [100, 50]];
    else if (kind === '正方形') pts = [[90, 170], [230, 170], [230, 30], [90, 30]];
    else pts = [[60, 100], [160, 170], [260, 100], [160, 30]];
    s += P(pts, { f: FILL2 });
    function arrows(a, b, n) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, o = ''; for (var i = 0; i < n; i++) { var cx = mx + ux * i * 9, cy = my + uy * i * 9; o += '<path d="M' + r1(cx - ux * 9 - uy * 7) + ' ' + r1(cy - uy * 9 + ux * 7) + ' L' + r1(cx) + ' ' + r1(cy) + ' L' + r1(cx - ux * 9 + uy * 7) + ' ' + r1(cy - uy * 9 - ux * 7) + '" fill="none" stroke="' + BLUE + '" stroke-width="2.5"/>'; } return o; }
    if (ang) { // 平行四邊形的角
      var lbl = target === '相對' ? [[70, 145, ang + '°'], [252, 66, '?']] : [[70, 145, ang + '°'], [200, 145, '?']];
      return s + arrows(pts[0], pts[1], 1) + arrows(pts[3], pts[2], 1) + arrows(pts[0], pts[3], 2) + arrows(pts[1], pts[2], 2) + lbl.map(function (v) { return T(v[0], v[1], v[2], { s: 18 }); }).join('') + '</svg>';
    }
    if (kind === '平行四邊形') s += arrows(pts[0], pts[1], 1) + arrows(pts[3], pts[2], 1) + arrows(pts[0], pts[3], 2) + arrows(pts[1], pts[2], 2);
    if (kind === '梯形') s += arrows(pts[0], pts[1], 1) + arrows(pts[3], pts[2], 1);
    if (kind === '正方形') { s += rightMark(90, 170, 1, -1) + rightMark(230, 170, -1, -1) + rightMark(230, 30, -1, 1) + rightMark(90, 30, 1, 1); for (var i = 0; i < 4; i++) s += tick(pts[i][0], pts[i][1], pts[(i + 1) % 4][0], pts[(i + 1) % 4][1]); }
    if (kind === '菱形') for (var j = 0; j < 4; j++) s += tick(pts[j][0], pts[j][1], pts[(j + 1) % 4][0], pts[(j + 1) % 4][1]);
    return s + '</svg>';
  }

  /* ---------- 立體 ---------- */
  function boxFig(o) { // o: {l,w,h} 數字；lab: {l,w,h} 文字；grid: 一格一格；hole；water
    var l = +o.l || 4, w = +o.w || 3, h = +o.h || 3, mx = Math.max(l, w * .6, h), k = 150 / mx;
    var L0 = Math.max(l * k, 50), H0 = Math.max(h * k, 40), D0 = Math.max(w * k * .5, 26), dx = D0 * .8, dy = D0 * .6;
    var x = 80, y = 40 + dy, s = S(L0 + dx + 170, H0 + dy + 104, o.title || '長方體');
    var front = [[x, y], [x + L0, y], [x + L0, y + H0], [x, y + H0]], top = [[x, y], [x + dx, y - dy], [x + L0 + dx, y - dy], [x + L0, y]], side = [[x + L0, y], [x + L0 + dx, y - dy], [x + L0 + dx, y + H0 - dy], [x + L0, y + H0]];
    s += P(front, { f: o.f || FILL }) + P(top, { f: '#FFE9C9' }) + P(side, { f: '#F6D9B0' });
    if (o.grid) {
      var a = +o.l, b = +o.w, c = +o.h, i;
      for (i = 1; i < a; i++) s += L(x + L0 * i / a, y, x + L0 * i / a, y + H0, { w: 1.5 }) + L(x + L0 * i / a, y, x + L0 * i / a + dx, y - dy, { w: 1.5 });
      for (i = 1; i < c; i++) s += L(x, y + H0 * i / c, x + L0, y + H0 * i / c, { w: 1.5 }) + L(x + L0, y + H0 * i / c, x + L0 + dx, y + H0 * i / c - dy, { w: 1.5 });
      for (i = 1; i < b; i++) s += L(x + dx * i / b, y - dy * i / b, x + L0 + dx * i / b, y - dy * i / b, { w: 1.5 }) + L(x + L0 + dx * i / b, y - dy * i / b, x + L0 + dx * i / b, y + H0 - dy * i / b, { w: 1.5 });
    }
    if (o.water) { var wl = H0 * .55, rise = H0 * .25; s += R(x, y + H0 - wl, L0, wl, { f: 'rgba(120,180,240,.55)', w: 0 }) + L(x, y + H0 - wl - rise, x + L0, y + H0 - wl - rise, { c: BLUE, dash: '6 5', w: 2 }) + C(x + L0 * .45, y + H0 - 18, 16, { f: '#9AA0A6', w: 2 }) + dimV(x + L0 - 16, y + H0 - wl - rise, y + H0 - wl, o.water, 'end'); }
    if (o.hole) { var hl = L0 * .35, hh = H0 * .7; s += R(x + L0 * .32, y, hl, hh, { f: '#fff', dash: '6 5' }) + T(x + L0 * .32 + hl / 2, y + hh / 2, o.hole, { s: 14 }); }
    var lab = o.lab || {};
    if (lab.l !== undefined) s += T(x + L0 / 2, y + H0 + 22, lab.l, { s: 18 });
    if (lab.h !== undefined) s += T(x - 10, y + H0 / 2, lab.h, { a: 'end', s: 18 });
    if (lab.w !== undefined) s += T(x + L0 + dx / 2 + 12, y + H0 - dy / 2 + 14, lab.w, { a: 'start', s: 18 });
    if (o.note) s += T((L0 + dx + 170) / 2, H0 + dy + 92, o.note, { s: 16 });
    return s + '</svg>';
  }
  function prismFig(n, pyramid, base, lab) { // n 角柱／角錐；base: 'trap'|'rect'（底面形狀）
    var s = S(320, 260, n + (pyramid ? ' 角錐' : ' 角柱')), cx = 150, by = 205, ty = 55, R0 = 105, r0 = 40, pts = [];
    if (base === 'trap') pts = [[-95, -32], [95, -32], [45, 32], [-45, 32]];
    else if (base === 'rect') pts = [[-85, -32], [65, -32], [100, 32], [-50, 32]];
    else for (var i = 0; i < n; i++) { var a = (200 + i * 360 / n) * Math.PI / 180; pts.push([R0 * Math.cos(a), r0 * Math.sin(a)]); }
    // pts: [x, z]，z > 0 是後面（畫在比較上面）
    var m = pts.length, xs = pts.map(function (p) { return p[0]; }), xmin = Math.min.apply(null, xs), xmax = Math.max.apply(null, xs);
    var B = pts.map(function (p) { return [cx + p[0], by - p[1]]; }), Tp = pts.map(function (p) { return [cx + p[0], ty - p[1]]; }), apex = [cx, ty - 15];
    var HID = { dash: '6 6', c: '#8A8F98', w: 2 };
    function backV(k) { return pts[k][1] > 1 && pts[k][0] > xmin + 1 && pts[k][0] < xmax - 1; }
    function backE(k, k2) { return (pts[k][1] + pts[k2][1]) / 2 > 1 && !(pts[k][0] <= xmin + 1 && pts[k2][0] >= xmax - 1) && !(pts[k2][0] <= xmin + 1 && pts[k][0] >= xmax - 1); }
    var hid = '', vis = '';
    for (var j = 0; j < m; j++) {
      var k2 = (j + 1) % m;
      if (backE(j, k2)) hid += L(B[j][0], B[j][1], B[k2][0], B[k2][1], HID); else vis += L(B[j][0], B[j][1], B[k2][0], B[k2][1]);
      var top = pyramid ? apex : Tp[j];
      if (backV(j)) hid += L(B[j][0], B[j][1], top[0], top[1], HID); else vis += L(B[j][0], B[j][1], top[0], top[1]);
    }
    if (!pyramid) s += P(Tp, { f: '#FFE9C9' });
    s += hid + vis;
    if (!pyramid) Tp.forEach(function (p) { s += dot(p[0], p[1], RED); });
    (pyramid ? B.concat([apex]) : B).forEach(function (p) { s += dot(p[0], p[1], RED); });
    if (lab) s += lab;
    return s + '</svg>';
  }
  function cylinder(r, h, which) {
    var s = S(300, 270, '圓柱'), cx = 140, rx = 80, ry = 24, ty = 50, by = 220;
    s += '<path d="M' + (cx - rx) + ' ' + ty + ' L' + (cx - rx) + ' ' + by + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + by + ' L' + (cx + rx) + ' ' + ty + '" fill="' + FILL + '" stroke="' + INK + '" stroke-width="3"/>';
    s += '<path d="M' + (cx - rx) + ' ' + by + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + by + '" fill="none" stroke="#8A8F98" stroke-width="2" stroke-dasharray="6 6"/>';
    s += '<ellipse cx="' + cx + '" cy="' + ty + '" rx="' + rx + '" ry="' + ry + '" fill="#FFE9C9" stroke="' + INK + '" stroke-width="3"/>' + dot(cx, ty);
    if (which === '直徑') s += L(cx - rx, ty, cx + rx, ty, { c: BLUE }) + T(cx, ty - 34, '直徑 ' + r + ' 公分', { s: 17 });
    else s += L(cx, ty, cx + rx, ty, { c: BLUE }) + T(cx + rx / 2, ty - 34, '半徑 ' + r + ' 公分', { s: 17 });
    s += dimV(cx + rx + 18, ty, by, '高 ' + h, 'start');
    return s + '</svg>';
  }

  /* ---------- 扇形、圓周 ---------- */
  function fracSector(parts, labels) { // parts: [[分子, 分母], …]
    var s = S(300, 260, '扇形'), cx = 150, cy = 130, r = 105, a = 90, cols = ['#FFD08A', '#9CC3EE'];
    s += C(cx, cy, r, { f: '#fff' });
    parts.forEach(function (f, i) { var d = 360 * f[0] / f[1]; s += sector(cx, cy, r, a, a + d, { f: cols[i % 2] }); if (labels && labels[i]) s += angLabel(cx, cy, r * .58, a, a + d, labels[i]); a += d; });
    s += dot(cx, cy);
    return s + '</svg>';
  }
  function degSector(deg, labIn, labOut) {
    deg = +deg; var s = S(300, 260, '扇形'), cx = 150, cy = 130, r = 105;
    s += C(cx, cy, r, { f: '#fff' }) + sector(cx, cy, r, 90, 90 + deg, { f: '#FFD08A' });
    if (labOut) s += sector(cx, cy, r, 90 + deg, 450, { f: FILL2 }) + angLabel(cx, cy, r * .55, 90 + deg, 450, labOut);
    s += arc(cx, cy, 26, 90, 90 + deg, { c: INK, w: 2 }) + angLabel(cx, cy, r * .6, 90, 90 + deg, labIn) + dot(cx, cy);
    return s + '</svg>';
  }
  function arcFig(o) { // 扇形弧長／周長
    var deg = +o.deg, s = S(300, 260, '扇形'), cx = 150, cy = 140, r = 100, a0 = 90 - deg / 2 + 0, a1 = a0 + deg;
    if (deg <= 90) { cx = 90; cy = 200; a0 = 0; a1 = deg; r = 150; }
    s += sector(cx, cy, r, a0, a1, { f: FILL2 }) + arc(cx, cy, r, a0, a1, { c: RED, w: 5 });
    var m = pt(cx, cy, r + 22, (a0 + a1) / 2); s += T(m[0], m[1], o.arc || '弧長 ?', { s: 17 });
    s += angLabel(cx, cy, 36, a0, a1, deg + '°') + dot(cx, cy);
    if (o.r) { var e = pt(cx, cy, r / 2, a0); s += T(e[0], e[1] + 18, o.r, { s: 16 }); var e2 = pt(cx, cy, r / 2, a1); s += T(e2[0] - 14, e2[1], o.r, { s: 16, a: 'end' }); }
    if (o.note) s += T(150, 248, o.note, { s: 16 });
    return s + '</svg>';
  }
  function ringMarks(per, gap, what) {
    var n = Math.min(24, Math.round(+per / +gap)), s = S(300, 270, '圓形一圈'), cx = 150, cy = 125, r = 95;
    s += C(cx, cy, r, { f: '#DFF2D8' });
    for (var i = 0; i < n; i++) { var p = pt(cx, cy, r, 90 + i * 360 / n); s += dot(p[0], p[1], i === 0 ? RED : GREEN); }
    var a = pt(cx, cy, r + 18, 90 - 180 / n); s += T(a[0] + 6, a[1] - 2, gap, { s: 15, a: 'start' });
    s += T(cx, cy, '一圈 ' + per + ' 公尺', { s: 17 }) + T(cx, 250, '每隔 ' + gap + ' 公尺' + what + '，幾' + (what === '插一面旗子' ? '面' : '棵') + '？', { s: 16 });
    return s + '</svg>';
  }
  function wheel(d) {
    var s = S(320, 220, '測距輪'), cx = 110, cy = 120, r = 70;
    s += C(cx, cy, r, { f: '#fff', w: 5 });
    for (var i = 0; i < 6; i++) { var p = pt(cx, cy, r, i * 60); s += L(cx, cy, p[0], p[1], { c: '#9AA7B5', w: 2 }); }
    s += L(cx - r, cy, cx + r, cy, { c: BLUE }) + T(cx, cy + 22, '直徑 ' + d + ' 公分', { s: 16 }) + L(cx, cy, 250, 30, { w: 5 }) + L(10, cy + r + 2, 310, cy + r + 2, { c: '#8A8F98', w: 2 });
    s += '<path d="M190 205 L290 205" stroke="' + RED + '" stroke-width="3" marker-end="url(#ah)"/>';
    return s.replace('>', '><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="' + RED + '"/></marker></defs>') + '</svg>';
  }

  /* ---------- 規律 ---------- */
  var COLOR = { '紅': '#E0503A', '黃': '#F2C230', '藍': '#2F6FB5', '灰': '#9AA0A6', '白': '#FFFFFF', '綠': '#3E9B5F' };
  function colorRow(pat, n) {
    var cs = pat.split('、'), show = Math.min(cs.length * 3, 9), w = 30, s = S(show * (w + 6) + 140, 90, '顏色的規律');
    for (var i = 0; i < show; i++) s += R(10 + i * (w + 6), 20, w, w, { f: COLOR[cs[i % cs.length]] || '#ddd', w: 2 }) + T(10 + i * (w + 6) + w / 2, 70, i + 1, { s: 13 });
    var x = 10 + show * (w + 6);
    s += T(x + 18, 35, '……', { s: 18 }) + R(x + 50, 20, w, w, { f: '#fff', w: 2, dash: '5 4' }) + T(x + 50 + w / 2, 35, '?', { s: 20 }) + T(x + 50 + w / 2, 70, '第 ' + n + ' 個', { s: 13 });
    return s + '</svg>';
  }
  function sticks(kind, n) {
    var s = S(360, 120, '排' + kind), x = 10, u = 32;
    for (var k = 1; k <= 3; k++) {
      for (var i = 0; i < k; i++) {
        var X = x + i * u;
        if (kind === '正方形') { s += L(X, 30, X + u, 30, { c: '#C9853E', w: 4 }) + L(X, 30 + u, X + u, 30 + u, { c: '#C9853E', w: 4 }) + L(X + u, 30, X + u, 30 + u, { c: '#C9853E', w: 4 }); if (i === 0) s += L(X, 30, X, 30 + u, { c: '#C9853E', w: 4 }); }
        else { s += L(X, 62, X + u, 62, { c: '#C9853E', w: 4 }) + L(X + u / 2, 62 - u * .87, X + u, 62, { c: '#C9853E', w: 4 }); if (i === 0) s += L(X, 62, X + u / 2, 62 - u * .87, { c: '#C9853E', w: 4 }); if (i > 0) s += L(X, 62, X + u / 2, 62 - u * .87, { c: '#C9853E', w: 4 }); }
      }
      s += T(x + k * u / 2, 92, k + ' 個', { s: 14 });
      x += k * u + 28;
    }
    return s + T(x + 30, 50, '…… ' + n + ' 個 ?', { s: 16 }) + '</svg>';
  }

  /* ---------- 規則：題目文字 → 圖 ---------- */
  var RULES = [
    // 圓（三上）
    [/長方形裡剛好排了 (\d+) 個一樣大的圓.*半徑是 (\d+) 公分/, function (m) { return rowCircles(m[1], m[2] + ' 公分'); }],
    [/大圓裡，剛好並排放進 (\d+) 個.*小圓的半徑是 (\d+) 公分/, function (m) { return bigSmall(+m[1], m[2] + ' 公分'); }],
    [/正方形裡剛好放進一個最大的圓.*邊長是 (\d+) 公分/, function (m) { return squareCircle(m[1]); }],
    [/圓形建築物的半徑是 (\d+) 公尺/, function (m) { return circleFig({ walk: m[1] }); }],
    [/^半徑 (\d+) 公分，直徑是幾公分/, function (m) { return circleFig({ r: m[1], d: '?', c: true }); }],
    [/^直徑 (\d+) 公分，半徑是幾公分/, function (m) { return circleFig({ d: m[1], r: '?', c: true }); }],
    [/圓規張開 (\d+) 公分/, function (m) { return compassFig(m[1]); }],
    [/針的那一腳/, function () { return compassFig(); }],
    [/一個圓有幾條半徑/, function () { return circleFig({ spokes: 12 }); }],
    [/同一個圓的半徑/, function () { return circleFig({ spokes: 4, labelSpokes: true }); }],
    [/直徑會經過圓的哪裡/, function () { return circleFig({ d: '' }); }],
    // 角（四上）
    [/^(\d+)° 和 (\d+)° 的角合起來/, function (m) { return angleSum(m[1], m[2]); }],
    [/一個平角分成兩個角，其中一個是 (\d+)°/, function (m) { return straightSplit(+m[1]); }],
    [/兩個角拼成一個平角，其中一個角比另一個角大 (\d+)°/, function (m) { return straightSplit(m[1], true); }],
    [/一個周角分成兩個角，其中一個是 (\d+)°/, function (m) { return fullSplit(m[1]); }],
    [/把一個周角平分成 (\d+) 個一樣大的角，再把其中一個角平分成 (\d+) 個/, function (m) { return fullHalve(m[1], m[2]); }],
    [/^(\d+) 個(直角|平角|周角)是幾度/, function (m) { return angleIcons(m[1], m[2]); }],
    // 三角形
    [/三邊長 (\d+)、(\d+)、(\d+) 公分的三角形/, function (m) { return triangleFig(m[1], m[2], m[3]); }],
    [/三邊都是 (\d+) 公分的三角形/, function (m) { return triangleFig(m[1], m[1], m[1]); }],
    [/甲的三邊是 (\d+)、(\d+)、(\d+) 公分，乙最(長|短)的邊/, function (m) { return congruent(m[1], m[2], m[3], m[4]); }],
    [/形狀一樣，可是一個大、一個小/, function () { return similarPair(); }],
    [/有一個直角，而且有兩邊一樣長/, function () { return rightIso(); }],
    [/等腰三角形的頂角是 (\d+) 度/, function (m) { return isoApex(m[1]); }],
    [/^(三|四|五|六|七|八)邊形有幾個角/, function (m) { return polygon(NUM[m[1]]); }],
    [/(\d+) 公分、(\d+) 公分、(\d+) 公分的三根吸管/, function (m) { return straws(m[1], m[2], m[3]); }],
    // 立體形體（五上）
    [/^(三|四|五|六|七|八)角(柱|錐)有幾/, function (m) { return prismFig(NUM[m[1]], m[2] === '錐'); }],
    // 扇形（五上）
    [/^(\d+)\/(\d+) 圓和 (\d+)\/(\d+) 圓的兩塊扇形/, function (m) { return fracSector([[+m[1], +m[2]], [+m[3], +m[4]]], [m[1] + '/' + m[2], m[3] + '/' + m[4]]); }],
    [/^(\d+)\/(\d+) 圓(的扇形，|的)圓心角/, function (m) { return fracSector([[+m[1], +m[2]]], ['?']); }],
    [/^圓心角 (\d+) 度的扇形，?是幾分之幾圓/, function (m) { return degSector(m[1], m[1] + '°'); }],
    [/切掉一塊圓心角 (\d+) 度的扇形/, function (m) { return degSector(m[1], m[1] + '°', '?'); }],
    [/小扇形的圓心角是 (\d+) 度/, function (m) { return degSector(m[1], m[1] + '°', '?'); }],
    // 長方形紙、卡片（公因數、公倍數）
    [/長 (\d+) 公分、寬 (\d+) 公分的長方形(紙|卡片)/, function (m) { return rectFig({ ln: m[1], wn: m[2], l: m[1] + ' 公分', w: m[2] + ' 公分', below: m[3] === '紙' ? '剪成一樣大的正方形' : '用很多張拼成正方形' }); }],
    // 六上
    [/^(直徑|半徑) ([\d.]+) 公分的圓，圓周長/, function (m) { return circleFig(m[1] === '直徑' ? { d: m[2] } : { r: m[2] }) .replace('</svg>', T(160, 245, '圓周長 ?', { s: 17 }) + '</svg>'); }],
    [/^圓周長 ([\d.]+) 公分的圓，直徑/, function (m) { return circleFig({ d: '?' }).replace('</svg>', T(160, 245, '圓周長 ' + m[1] + ' 公分', { s: 17 }) + '</svg>'); }],
    [/圓周長 (\d+) 公尺的圓上，圓心角 (\d+) 度的扇形/, function (m) { return arcFig({ deg: m[2], note: '整個圓的圓周長 ' + m[1] + ' 公尺' }); }],
    [/直徑 (\d+) 公分的圓上，圓心角 (\d+) 度的扇形/, function (m) { return arcFig({ deg: m[2], note: '圓的直徑 ' + m[1] + ' 公分' }); }],
    [/^半徑 (\d+) 公分的 (\d+)\/(\d+) 圓扇形，周長/, function (m) { return arcFig({ deg: 360 * m[2] / m[3], r: m[1], arc: '弧', note: '周長 ＝ 弧 ＋ 2 條半徑 ＝ ?' }); }],
    [/測距輪的直徑是 (\d+) 公分/, function (m) { return wheel(m[1]); }],
    [/長方形卡片的長和寬的比是 (\d+):(\d+)，周長是 (\d+) 公分/, function (m) { return rectFig({ ln: m[1], wn: m[2], l: '長 ?', w: '寬', inside: '長：寬 ＝ ' + m[1] + '：' + m[2], below: '周長 ' + m[3] + ' 公分' }); }],
    [/長 (\d+) 公分、寬 (\d+) 公分的長方形，畫成 (\d+) 倍放大圖/, function (m) { return enlarge(m[1], m[2], +m[3]); }],
    [/正方形依序塗成「(.+?)」一直重複，第 (\d+) 個/, function (m) { return colorRow(m[1], m[2]); }],
    [/用火柴排一排正方形.*排 (\d+) 個正方形/, function (m) { return sticks('正方形', m[1]); }],
    [/用牙籤排一排(三角形|正方形).*排 (\d+) 個/, function (m) { return sticks(m[1], m[2]); }],
    [/圓形花圃一圈長 (\d+) 公尺，沿著邊每隔 (\d+) 公尺/, function (m) { return ringMarks(m[1], m[2], '插一面旗子'); }],
    [/圓形池塘的周長是 (\d+) 公尺，沿著池塘每隔 (\d+) 公尺/, function (m) { return ringMarks(m[1], m[2], '種一棵樹'); }],
    // 面積、周長（三下、四下）
    [/長方形的長是 (\d+) 公分、寬是 (\d+) 公分/, function (m) { return rectFig({ ln: m[1], wn: m[2], l: m[1] + ' 公分', w: m[2] + ' 公分', inside: '面積 ?' }); }],
    [/長方形的面積是 (\d+) 平方公分，長是 (\d+) 公分/, function (m) { return rectFig({ ln: m[2], wn: m[1] / m[2], l: m[2] + ' 公分', w: '?', inside: '面積 ' + m[1] + ' 平方公分' }); }],
    [/長方形周長 (\d+) 公分，長是 (\d+) 公分/, function (m) { return rectFig({ ln: m[2], wn: m[1] / 2 - m[2], l: m[2] + ' 公分', w: '?', below: '周長 ' + m[1] + ' 公分' }); }],
    [/^長 (\d+) 公(分|尺)、寬 (\d+) 公(分|尺)的長方形(花園)?，(周長|面積)/, function (m) { return rectFig({ ln: m[1], wn: m[3], l: m[1] + ' 公' + m[2], w: m[3] + ' 公' + m[4], inside: m[6] === '面積' ? '面積 ?' : '', below: m[6] === '周長' ? '周長（一圈）?' : '' }); }],
    [/正方形的周長是 (\d+) 公分/, function (m) { return rectFig({ square: true, l: '?', w: '?', inside: '面積 ?', below: '周長 ' + m[1] + ' 公分' }); }],
    [/(?:正方形的邊長是|^邊長) (\d+) 公分(?:的正方形)?，面積/, function (m) { return rectFig({ square: true, l: m[1] + ' 公分', w: m[1] + ' 公分', inside: '面積 ?' }); }],
    // 四邊形（四下）
    [/兩組對邊都平行的四邊形/, function () { return quadFig('平行四邊形'); }],
    [/只有一組對邊平行的四邊形/, function () { return quadFig('梯形'); }],
    [/四個角都是直角，四個邊一樣長/, function () { return quadFig('正方形'); }],
    [/四個邊一樣長，但沒有直角/, function () { return quadFig('菱形'); }],
    [/平行四邊形有一個角是 (\d+) 度，和它(相對|相鄰)的角/, function (m) { return quadFig('平行四邊形', m[1], m[2]); }],
    // 長方體、正方體
    [/一排 (\d+) 個，排 (\d+) 排，疊 (\d+) 層/, function (m) { return boxFig({ l: m[1], w: m[2], h: m[3], grid: true, title: '積木排成的長方體', lab: { l: '一排 ' + m[1] + ' 個', w: m[2] + ' 排', h: m[3] + ' 層' }, note: '體積 ?' }); }],
    [/長方體長 (\d+)、寬 (\d+)、高 (\d+) 公分，挖掉一個長 (\d+)、寬 (\d+)、高 (\d+) 公分/, function (m) { return boxFig({ l: m[1], w: m[2], h: m[3], lab: { l: '長 ' + m[1], w: '寬 ' + m[2], h: '高 ' + m[3] }, hole: '挖掉 ' + m[4] + '×' + m[5] + '×' + m[6], note: '剩下的體積 ?' }); }],
    [/長 (\d+) 公分、寬 (\d+) 公分的水箱，放進石頭後水面上升 (\d+) 公分/, function (m) { return boxFig({ l: m[1], w: m[2], h: Math.max(m[1], m[2]) * .7, lab: { l: '長 ' + m[1] + ' 公分', w: '寬 ' + m[2] + ' 公分' }, water: '上升 ' + m[3], note: '石頭的體積 ?', title: '水箱' }); }],
    [/長方體的體積是 (\d+) 立方公分，(?:底面是)?長 (\d+) 公分、寬 (\d+) 公分/, function (m) { return boxFig({ l: m[2], w: m[3], h: m[1] / m[2] / m[3], lab: { l: '長 ' + m[2], w: '寬 ' + m[3], h: '高 ?' }, note: '體積 ' + m[1] + ' 立方公分' }); }],
    [/邊長 (\d+) 公分的正方體，(體積|表面積)/, function (m) { return boxFig({ l: 1, w: 1, h: 1, lab: { l: m[1] + ' 公分', w: m[1], h: m[1] }, note: m[2] + ' ?', title: '正方體' }); }],
    [/(水箱裡面|水池|長方體)?長 (\d+)(?: 公分| 公尺)?、寬 (\d+)(?: 公分| 公尺)?、高 (\d+) (公分|公尺)(的長方體|的水池)?，(體積|容積|表面積)/, function (m) { return boxFig({ l: m[2], w: m[3], h: m[4], lab: { l: '長 ' + m[2], w: '寬 ' + m[3], h: '高 ' + m[4] }, note: m[7] + ' ?（單位：' + m[5] + '）' }); }],
    // 圓面積、柱體（六下）
    [/^(半徑|直徑) (\d+) 公分的圓，面積/, function (m) { return circleFig(m[1] === '半徑' ? { r: m[2] } : { d: m[2] }).replace('</svg>', T(160, 245, '面積 ?', { s: 17 }) + '</svg>'); }],
    [/^半徑 (\d+) 公分、圓心角 (\d+) 度的扇形/, function (m) { return arcFig({ deg: m[2], r: m[1], arc: ' ', note: '扇形面積 ?' }); }],
    [/^圓周長 ([\d.]+) 公分，這個圓的面積/, function (m) { return circleFig({ r: '?' }).replace('</svg>', T(160, 245, '圓周長 ' + m[1] + ' 公分，面積 ?', { s: 17 }) + '</svg>'); }],
    [/三角柱的底面是底 (\d+) 公分、高 (\d+) 公分的三角形，柱高 (\d+)/, function (m) { return prismFig(3, false, null, T(150, 248, '底面：底 ' + m[1] + '、高 ' + m[2] + '　柱高 ' + m[3], { s: 16 })); }],
    [/四角柱的底面是上底 (\d+)、下底 (\d+)、高 (\d+) 公分的梯形，柱高 (\d+)/, function (m) { return prismFig(4, false, 'trap', T(150, 248, '底面梯形：上底 ' + m[1] + '、下底 ' + m[2] + '、高 ' + m[3] + '　柱高 ' + m[4], { s: 14 })); }],
    [/底面是長 (\d+)、寬 (\d+) 公分的長方形，柱高 (\d+) 公分的四角柱/, function (m) { return boxFig({ l: m[1], w: m[2], h: m[3], lab: { l: '長 ' + m[1], w: '寬 ' + m[2], h: '柱高 ' + m[3] }, note: '體積 ?', title: '四角柱' }); }],
    [/底面(半徑|直徑) (\d+) 公分、高 (\d+) 公分的圓柱/, function (m) { return cylinder(m[2], m[3], m[1]); }]
  ];

  /* 動畫（分鏡 A）：線條一筆一筆畫出來 → 已知數字淡入 → 紅色 ? 彈一下 */
  function animate(svg) {
    var n = (svg.match(/<(line|circle|polygon|path|ellipse|rect)\b/g) || []).length || 1, i = 0;
    svg = svg.replace(/<(line|circle|polygon|path|ellipse|rect)\b([^>]*?)(\/?)>/g, function (all, tag, attrs, close) {
      if (attrs.indexOf('d="M0 0 L8 4') >= 0) return all; // 箭頭記號不動
      var d = (i++ / n * .3).toFixed(2);
      if (/stroke-dasharray|stroke-width="0"/.test(attrs)) return '<' + tag + ' class="fd" style="animation-delay:' + (+d + .25).toFixed(2) + 's"' + attrs + close + '>';
      return '<' + tag + ' pathLength="1" class="dr" style="animation-delay:' + d + 's"' + attrs + close + '>';
    });
    return svg.replace(/<text\b([^>]*)>([^<]*)<\/text>/g, function (all, attrs, body) {
      var qm = body.indexOf('?') >= 0 && attrs.indexOf('fill="' + RED + '"') >= 0;
      return '<text class="' + (qm ? 'qm' : 'lb') + '"' + attrs + '>' + body + '</text>';
    }).replace('<svg class="fig no-zy"', '<svg class="fig no-zy fig-anim"');
  }
  function attach(q) {
    if (!q || q.visual || q.svg || q.card || !q.text) return q;
    for (var i = 0; i < RULES.length; i++) {
      var m = RULES[i][0].exec(q.text);
      if (m) { try { var v = RULES[i][1](m, q.text); if (v) q.visual = animate(v); } catch (e) { /* 畫不出來就不放圖 */ } break; }
    }
    return q;
  }
  var MQ = root.MathQ = root.MathQ || {};
  ['UNITS', 'G4', 'G5', 'G6', 'G3B', 'G4B', 'G5B', 'G6B'].forEach(function (k) {
    (MQ[k] || []).forEach(function (u) {
      (u.stages || []).forEach(function (s) {
        if (!s.gen || s.gen._fig) return;
        var g = s.gen; s.gen = function () { return attach(g.apply(this, arguments)); }; s.gen._fig = true;
      });
    });
  });
  MQ.figs = { attach: attach, RULES: RULES };
})(typeof window !== 'undefined' ? window : globalThis);
