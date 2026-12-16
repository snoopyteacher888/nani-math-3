/*
 * 應用題的圖示（js/wordq.js 每一種題目都會配一張，畫在題目下面）
 *
 * 原則：圖只畫「題目給的」數字和情境，要求的答案一律畫成「？」，不能把答案畫出來。
 * 每個函式回傳一段 SVG 字串（寬 520 的座標，畫面上會自動縮放）。
 */
(function (root) {
  'use strict';
  var C = { blue: '#3B6FD8', blueL: '#DCE8FA', orange: '#F08C28', orangeL: '#FFE3C2', green: '#3E9B52', greenL: '#D9F0DC', red: '#D9483B', redL: '#FBD9D5',
    ink: '#2B2A28', soft: '#7A746B', line: '#B9AD98', paper: '#FFFDF7', q: '#D9483B' };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function svg(h, body, w) { w = w || 520; return '<svg class="wv" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="題目的圖">' + body + '</svg>'; }
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 17) + '" fill="' + (o.c || C.ink) + '"' + (o.b === false ? '' : ' font-weight="700"') + '>' + esc(s) + '</text>';
  }
  function Q(x, y, s, o) { o = o || {}; o.c = C.q; return T(x, y, s, o); }
  function Rc(x, y, w, h, f, st, rx, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx == null ? 6 : rx) + '" fill="' + (f || 'none') + '" stroke="' + (st || C.ink) + '" stroke-width="2"' + (extra || '') + '/>'; }
  function Ln(x1, y1, x2, y2, c, w, dash) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || C.ink) + '" stroke-width="' + (w || 2) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' stroke-linecap="round"/>'; }
  function Ci(x, y, r, f, st) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (f || 'none') + '" stroke="' + (st || C.ink) + '" stroke-width="2"/>'; }
  /* 大括號：x1～x2，在 y 的下面（down）或上面，中間寫字 */
  function brace(x1, x2, y, down, label, col) {
    var d = down ? 1 : -1, m = (x1 + x2) / 2, h = 10 * d;
    var p = 'M' + x1 + ' ' + y + ' q0 ' + h + ' ' + 10 + ' ' + h + ' H' + (m - 10) + ' q10 0 10 ' + h + ' q0 ' + -h + ' 10 ' + -h + ' H' + (x2 - 10) + ' q10 0 10 ' + -h;
    return '<path d="' + p + '" fill="none" stroke="' + (col || C.soft) + '" stroke-width="2"/>' + T(m, y + (down ? 40 : -26), label, { c: col || C.ink });
  }
  function hatch(id, col) { return '<defs><pattern id="' + id + '" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><line x1="0" y1="0" x2="0" y2="8" stroke="' + (col || C.red) + '" stroke-width="3"/></pattern></defs>'; }
  var uid = 0;

  /* ---------- 線段圖（一條）：parts = [{ v: 長度比例, t: 字, k: 'a'|'b'|'c'|'x'(拿走、畫斜線)|'q'(要求的，紅色 ？) }]
       top：整條上面的大括號字；bottom：整條下面的大括號字 ---------- */
  var FILL = { a: [C.blueL, C.blue], b: [C.orangeL, C.orange], c: [C.greenL, C.green], q: ['#fff', C.q] };
  function bar(parts, top, bottom, note) {
    var id = 'h' + (++uid), X = 30, W = 460, sum = 0, x = X, y = top ? 58 : 24, H = 44, out = hatch(id);
    parts.forEach(function (p) { sum += Math.max(p.v, 0.0001); });
    var ws = parts.map(function (p) { return Math.max(W * p.v / sum, 62); }), tw = ws.reduce(function (a, b) { return a + b; }, 0);
    ws = ws.map(function (w) { return w * W / tw; });
    parts.forEach(function (p, i) {
      var f = p.k === 'x' ? 'url(#' + id + ')' : (FILL[p.k] || FILL.a)[0], s = p.k === 'x' ? C.red : (FILL[p.k] || FILL.a)[1];
      out += Rc(x, y, ws[i], H, f, s, 4, p.k === 'q' ? ' stroke-dasharray="6 4"' : '');
      var lab = p.t, col = p.k === 'q' ? C.q : p.k === 'x' ? C.red : C.ink;
      if (p.k === 'x') out += Rc(x + ws[i] / 2 - Math.min(ws[i] / 2 - 4, lab.length * 9), y + 10, Math.min(ws[i] - 8, lab.length * 18), 24, '#fff', 'none', 6);
      out += T(x + ws[i] / 2, y + 29, lab, { c: col, s: lab.length > 7 ? 14 : 17 });
      x += ws[i];
    });
    if (top) out += brace(X, X + W, y - 6, false, top);
    if (bottom) out += brace(X, X + W, y + H + 6, true, bottom);
    var h = y + H + (bottom ? 56 : 14);
    if (note) { out += T(260, h + 6, note, { s: 15, c: C.soft, b: false }); h += 22; }
    return svg(h, out);
  }
  /* ---------- 比較：rows = [{ n: 名字, v: 長度比例, t: 字, k }]，diff：差的地方寫的字（在第二條後面畫虛線框）---------- */
  function compare(rows, diff, diffOn) {
    var max = 0, X = 100, W = 320, y = 16, out = '';
    rows.forEach(function (r) { max = Math.max(max, r.v); });
    rows.forEach(function (r, i) {
      var w = Math.max(W * r.v / max, 60), f = FILL[r.k || (i ? 'b' : 'a')];
      out += T(X - 10, y + 28, r.n, { a: 'end', s: 16 });
      out += Rc(X, y, w, 40, r.k === 'q' ? '#fff' : f[0], f[1], 4, r.k === 'q' ? ' stroke-dasharray="6 4"' : '') + T(X + w / 2, y + 27, r.t, { c: r.k === 'q' ? C.q : C.ink, s: r.t.length > 8 ? 14 : 17 });
      r._w = w; r._y = y; y += 58;
    });
    if (diff) {
      var a = rows[0], b = rows[1], lo = Math.min(a._w, b._w), hi = Math.max(a._w, b._w), yy = (diffOn === 0 ? a : b)._y;
      out += Ln(X + lo, 10, X + lo, y - 12, C.soft, 1.5, '4 4') + Rc(X + lo, yy, hi - lo, 40, '#fff', C.q, 4, ' stroke-dasharray="6 4"') + (hi - lo < diff.length * 15 + 8 ? T(X + hi + 8, yy + 27, diff, { a: 'start', c: C.q, s: 15 }) : T(X + (lo + hi) / 2, yy + 27, diff, { c: C.q, s: diff.length > 6 ? 13 : 16 }));
    }
    return svg(y, out);
  }
  /* ---------- 一組一組：n 組，每組 per 個，icon 是 emoji；最多畫 maxShow 組，其他用「…」---------- */
  function groups(n, per, icon, gname, iname, opt) {
    opt = opt || {};
    var show = Math.min(n, 5), bw = 82, gap = 12, out = '', x0 = 260 - (show * (bw + gap) + (n > show ? 40 : 0) - gap) / 2;
    for (var i = 0; i < show; i++) {
      var x = x0 + i * (bw + gap);
      out += Rc(x, 20, bw, 74, '#FFF6E0', '#C9A35F', 12);
      out += '<text x="' + (x + bw / 2) + '" y="56" text-anchor="middle" font-size="26">' + icon + '</text>';
      out += T(x + bw / 2, 84, (opt.perQ ? '？' : per) + ' ' + iname, { s: 14, c: opt.perQ ? C.q : C.ink });
    }
    if (n > show) out += T(x0 + show * (bw + gap) + 10, 64, '…', { s: 26 });
    var lab = opt.label || (opt.nQ ? '？ ' + gname : '一共 ' + n + ' ' + gname);
    out += brace(x0, x0 + show * (bw + gap) - gap + (n > show ? 40 : 0), 102, true, lab, opt.nQ ? C.q : null);
    return svg(160, out);
  }
  /* ---------- 平分：total 個平分給 k 份 ---------- */
  function share(total, k, icon, iname, who) {
    var out = Rc(170, 10, 180, 52, '#FFF6E0', '#C9A35F', 14) + '<text x="205" y="46" font-size="26" text-anchor="middle">' + icon + '</text>' + T(285, 44, total + ' ' + iname, { s: 18 });
    var show = Math.min(k, 6), bw = 64, gap = 10, x0 = 260 - (show * (bw + gap) + (k > show ? 34 : 0) - gap) / 2;
    for (var i = 0; i < show; i++) {
      var x = x0 + i * (bw + gap);
      out += Ln(260, 64, x + bw / 2, 100, C.line, 1.5, '4 4') + Rc(x, 102, bw, 50, '#fff', C.blue, 12) + T(x + bw / 2, 126, who, { s: 13, c: C.soft, b: false }) + Q(x + bw / 2, 146, '？', { s: 17 });
    }
    if (k > show) out += T(x0 + show * (bw + gap) + 8, 134, '…', { s: 24 });
    out += T(260, 182, '平分給 ' + k + ' ' + (who === '人' ? '人' : '個' + who), { s: 15, c: C.soft, b: false });
    return svg(192, out);
  }
  /* ---------- 數線：每 a 跳一次、每 b 跳一次（不畫到相遇的地方）---------- */
  function jumps(a, b, na, nb, unit) {
    var lim = Math.max(a * 4, b * 3), X = 40, W = 440, out = '', sc = W / lim;
    function row(y, step, col, name) {
      var s = Ln(X, y, X + W, y, C.ink, 2) + T(X - 6, y - 48, name, { a: 'start', s: 15, c: col });
      for (var v = 0; v + step <= lim; v += step) s += '<path d="M' + (X + v * sc) + ' ' + y + ' q' + step * sc / 2 + ' -34 ' + step * sc + ' 0" fill="none" stroke="' + col + '" stroke-width="2.5"/>' + T(X + (v + step / 2) * sc, y - 22, step, { s: 13, c: col });
      return s + Ci(X, y, 4, col, col);
    }
    out += row(72, a, C.blue, na + '（每 ' + a + ' ' + unit + '）') + row(160, b, C.orange, nb + '（每 ' + b + ' ' + unit + '）');
    out += T(X, 188, '0', { s: 14 }) + Q(X + W - 10, 112, '？', { s: 26 }) + T(X + W - 40, 188, '再一起出發？', { s: 14, c: C.q });
    return svg(200, out);
  }
  /* ---------- 兩條緞帶（比例長度），每段長度是 ？ ---------- */
  function ribbons(x, y, unit) {
    var max = Math.max(x, y), out = '';
    [[x, 20, C.blue, C.blueL], [y, 80, C.orange, C.orangeL]].forEach(function (r) {
      var w = 400 * r[0] / max;
      out += Rc(60, r[1], w, 30, r[3], r[2], 4) + T(60 + w / 2, r[1] + 21, r[0] + ' ' + unit, { s: 16 });
      for (var k = 1; k < 4; k++) out += Ln(60 + w * k / 4, r[1] - 4, 60 + w * k / 4, r[1] + 34, C.line, 1.5, '3 3');
    });
    out += Q(260, 140, '每段一樣長、最長是 ？ ' + unit, { s: 16 });
    return svg(152, out);
  }
  /* ---------- 分數條：平分成 d 份；shades = [[份數, 顏色, 名字]…]；whole：整條的名字 ---------- */
  function frac(d, shades, whole, opt) {
    opt = opt || {};
    var X = 30, W = 460, w = W / d, out = '', i = 0, y = whole ? 50 : 20;
    shades.forEach(function (s) { for (var k = 0; k < s[0]; k++, i++) out += Rc(X + i * w, y, w, 46, s[1] === 'b' ? C.orangeL : s[1] === 'x' ? C.redL : C.blueL, s[1] === 'b' ? C.orange : s[1] === 'x' ? C.red : C.blue, 2); });
    for (; i < d; i++) out += Rc(X + i * w, y, w, 46, '#fff', C.line, 2);
    if (whole) out += brace(X, X + W, y - 6, false, whole);
    var lx = X, ly = y + 74;
    shades.forEach(function (s) { if (s[2]) { out += Rc(lx, ly - 14, 16, 16, s[1] === 'b' ? C.orangeL : s[1] === 'x' ? C.redL : C.blueL, s[1] === 'b' ? C.orange : s[1] === 'x' ? C.red : C.blue, 3) + T(lx + 22, ly, s[2], { a: 'start', s: 15 }); lx += 26 + s[2].length * 16; } });
    if (opt.note) out += T(260, ly + 28, opt.note, { s: 15, c: opt.q ? C.q : C.soft, b: !!opt.q });
    return svg(ly + (opt.note ? 38 : 12), out);
  }
  /* ---------- 很多條「1」：假分數用；每條平分成 d 份，塗 n 份 ---------- */
  function fracMany(list, d, unit) {
    var out = '', y = 16, mb = 1;
    list.forEach(function (it) { mb = Math.max(mb, Math.ceil(it[1] / d)); });
    var bw = Math.min(150, (330 - (mb - 1) * 12) / mb);
    list.forEach(function (it) {
      var n = it[1], bars = Math.ceil(n / d), w = bw / d, k = 0;
      out += T(16, y + 26, it[0], { a: 'start', s: 15 });
      for (var b = 0; b < bars; b++) {
        var x0 = 100 + b * (bw + 12);
        for (var j = 0; j < d; j++, k++) out += Rc(x0 + j * w, y, w, 36, k < n ? (it[2] === 'b' ? C.orangeL : C.blueL) : '#fff', k < n ? (it[2] === 'b' ? C.orange : C.blue) : C.line, 1);
      }
      out += T(500, y + 24, n + '/' + d, { a: 'end', s: 15 });
      y += 56;
    });
    out += T(110, y + 4, '一整條是 1 ' + unit + '，平分成 ' + d + ' 份', { a: 'start', s: 14, c: C.soft, b: false });
    return svg(y + 14, out);
  }
  /* ---------- 圓：扇形（angles 裡 null 是要求的）---------- */
  function pie(angles, labels) {
    var cx = 150, cy = 100, r = 84, a0 = -90, out = '', cols = [[C.blueL, C.blue], [C.orangeL, C.orange], [C.greenL, C.green], ['#fff', C.q]];
    var known = angles.reduce(function (t, a) { return t + (a || 0); }, 0), rest = 360 - known;
    angles.forEach(function (a, i) {
      var ang = a == null ? rest : a, a1 = a0 + ang, la = ang > 180 ? 1 : 0, rad = Math.PI / 180;
      var p = 'M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0 * rad)) + ' ' + (cy + r * Math.sin(a0 * rad)) + ' A' + r + ' ' + r + ' 0 ' + la + ' 1 ' + (cx + r * Math.cos(a1 * rad)) + ' ' + (cy + r * Math.sin(a1 * rad)) + ' Z';
      var c = a == null ? cols[3] : cols[i % 3], mid = (a0 + ang / 2) * rad;
      out += '<path d="' + p + '" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2"' + (a == null ? ' stroke-dasharray="6 4"' : '') + '/>';
      out += (a == null ? Q : T)(cx + r * .58 * Math.cos(mid), cy + r * .58 * Math.sin(mid) + 6, a == null ? '？°' : a + '°', { s: 16 });
      a0 = a1;
    });
    out += Ci(cx, cy, 3, C.ink, C.ink);
    (labels || []).forEach(function (l, i) { out += T(270, 60 + i * 30, l, { a: 'start', s: 16, c: i === labels.length - 1 ? C.q : C.ink }); });
    return svg(200, out);
  }
  /* 披薩：平分成 n 塊，其中一塊標 ？ */
  function pizza(n) {
    var cx = 150, cy = 100, r = 84, out = Ci(cx, cy, r, '#FFE3A8', '#C9822C'), rad = Math.PI / 180;
    for (var i = 0; i < n; i++) { var a = (-90 + 360 / n * i) * rad; out += Ln(cx, cy, cx + r * Math.cos(a), cy + r * Math.sin(a), '#C9822C', 2); }
    var m = (-90 + 180 / n) * rad;
    out += '<path d="M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(-90 * rad)) + ' ' + (cy + r * Math.sin(-90 * rad)) + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r * Math.cos((-90 + 360 / n) * rad)) + ' ' + (cy + r * Math.sin((-90 + 360 / n) * rad)) + ' Z" fill="#FFF" stroke="' + C.q + '" stroke-width="2.5"/>';
    out += Q(cx + r * .55 * Math.cos(m), cy + r * .55 * Math.sin(m) + 6, '？°', { s: 15 });
    out += T(270, 80, '平分成 ' + n + ' 塊', { a: 'start' }) + T(270, 112, '一整圈是 360°', { a: 'start', c: C.soft, b: false, s: 15 });
    return svg(200, out);
  }
  /* 時鐘：分針從 12 走到 k */
  function clock(k) {
    var cx = 150, cy = 100, r = 84, out = Ci(cx, cy, r, '#fff', C.ink), rad = Math.PI / 180;
    for (var i = 1; i <= 12; i++) { var a = (-90 + 30 * i) * rad; out += T(cx + (r - 16) * Math.cos(a), cy + (r - 16) * Math.sin(a) + 6, i, { s: 14 }); }
    var e = (-90 + 30 * k) * rad, la = k > 6 ? 1 : 0;
    out += '<path d="M' + cx + ' ' + (cy - 40) + ' A40 40 0 ' + la + ' 1 ' + (cx + 40 * Math.cos(e)) + ' ' + (cy + 40 * Math.sin(e)) + '" fill="none" stroke="' + C.q + '" stroke-width="3" stroke-dasharray="5 4"/>';
    out += Ln(cx, cy, cx, cy - r + 30, C.soft, 3, '4 4') + Ln(cx, cy, cx + (r - 30) * Math.cos(e), cy + (r - 30) * Math.sin(e), C.blue, 4) + Ci(cx, cy, 4, C.ink, C.ink);
    out += T(270, 80, '分針從 12 走到 ' + k, { a: 'start' }) + Q(270, 114, '轉了 ？°', { a: 'start' });
    return svg(200, out);
  }
  /* ---------- 圖形 ---------- */
  function square(a, unit, ask) { return svg(190, Rc(180, 20, 150, 150, C.greenL, C.green, 2) + T(255, 14, a + ' ' + unit, { s: 16 }) + T(345, 100, a + ' ' + unit, { a: 'start', s: 16 }) + Q(255, 104, ask || '一圈 ？', { s: 16 })); }
  function rect(l, w, unit, ask) { return svg(180, Rc(110, 24, 300, 130, C.blueL, C.blue, 2) + T(260, 16, l + ' ' + unit, { s: 16 }) + T(420, 94, w + ' ' + unit, { a: 'start', s: 16 }) + Q(260, 96, ask || '一圈 ？', { s: 16 })); }
  function tri(o) { // o: { pts, sides: [字, 字, 字], angles: [字…], q }
    var p = o.pts || [[100, 170], [420, 170], [230, 24]], out = '<path d="M' + p.map(function (q) { return q.join(' '); }).join(' L') + ' Z" fill="' + C.orangeL + '" stroke="' + C.orange + '" stroke-width="2.5"/>';
    (o.sides || []).forEach(function (s, i) { if (!s) return; var a = p[i], b = p[(i + 1) % 3], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3, dx = mx - cx, dy = my - cy, l = Math.hypot(dx, dy); out += (s.indexOf('？') >= 0 ? Q : T)(mx + dx / l * 24, my + dy / l * 24 + 6, s, { s: 16 }); });
    (o.angles || []).forEach(function (s, i) { if (!s) return; var a = p[i], cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3, dx = cx - a[0], dy = cy - a[1], l = Math.hypot(dx, dy); out += (s.indexOf('？') >= 0 ? Q : T)(a[0] + dx / l * 42, a[1] + dy / l * 42 + 6, s, { s: 15 }); });
    if (o.h) out += Ln(p[2][0], p[2][1], p[2][0], p[0][1], C.red, 2, '5 4') + Rc(p[2][0], p[0][1] - 10, 10, 10, 'none', C.red, 0) + T(p[2][0] + 8, (p[2][1] + p[0][1]) / 2, o.h, { a: 'start', s: 16, c: C.red });
    if (o.q) out += Q(470, 40, o.q, { a: 'end', s: 16 });
    return svg(Math.max(p[0][1], p[1][1], p[2][1]) + 44, out);
  }
  function circlesRow(c, r) {
    var R = Math.min(48, 440 / c / 2), out = '', x0 = 260 - c * R;
    for (var i = 0; i < c; i++) out += Ci(x0 + R + i * 2 * R, 70, R, i ? '#fff' : C.blueL, C.blue);
    out += Ln(x0 + R, 70, x0 + 2 * R, 70, C.red, 2.5) + Ci(x0 + R, 70, 3, C.ink, C.ink) + T(x0 + R * 1.5, 62, r, { s: 14, c: C.red });
    out += T(x0 + R * 1.5, 140, '半徑 ' + r + ' 公分', { s: 14, c: C.red });
    out += brace(x0, x0 + c * 2 * R, 128, true, '全長 ？ 公分', C.q);
    return svg(188, out);
  }
  function circleD(d, unit, ask, half) {
    var out = half ? '<path d="M110 130 A120 120 0 0 1 350 130 Z" fill="' + C.blueL + '" stroke="' + C.blue + '" stroke-width="2.5"/>' + Ln(110, 130, 350, 130, C.red, 3) + T(230, 156, '直徑 ' + d + ' ' + unit, { c: C.red, s: 16 })
      : Ci(230, 100, 84, C.blueL, C.blue) + Ln(146, 100, 314, 100, C.red, 3) + Ci(230, 100, 3, C.ink, C.ink) + T(230, 90, '直徑 ' + d + ' ' + unit, { c: C.red, s: 15 });
    return svg(190, out + Q(350, half ? 60 : 60, ask, { a: 'start', s: 16 }));
  }
  function prism(n, ask) {
    var out = '', cx = 200, rx = 90, ry = 26, top = 40, bot = 150, pts = [];
    for (var i = 0; i < n; i++) { var a = Math.PI * 2 * i / n + Math.PI / 2; pts.push([cx + rx * Math.cos(a), ry * Math.sin(a)]); }
    var t = pts.map(function (p) { return p[0] + ' ' + (top + p[1]); }), b = pts.map(function (p) { return p[0] + ' ' + (bot + p[1]); });
    out += '<path d="M' + b.join(' L') + ' Z" fill="' + C.greenL + '" stroke="' + C.green + '" stroke-width="2"/>';
    pts.forEach(function (p) { out += Ln(p[0], top + p[1], p[0], bot + p[1], C.green, 2); });
    out += '<path d="M' + t.join(' L') + ' Z" fill="#EAF7EC" stroke="' + C.green + '" stroke-width="2.5"/>';
    out += T(380, 80, n + ' 角柱', { a: 'start', s: 18 }) + Q(380, 116, ask, { a: 'start', s: 16 });
    return svg(196, out);
  }
  /* ---------- 錢 ---------- */
  function money(t, h, d) {
    var out = '', y = 16;
    [[t, '1000', '#B9DDF7', '#3A86C8'], [h, '100', '#F7C7C7', '#C84A4A']].forEach(function (r) {
      out += T(20, y + 30, r[0] + ' 張', { a: 'start', s: 16 });
      for (var i = 0; i < Math.min(r[0], 5); i++) out += Rc(90 + i * 14, y + 4 + i * 2, 90, 40, r[2], r[3], 5) ;
      out += T(190 + (Math.min(r[0], 5) - 1) * 14, y + 30, r[1] + ' 元', { a: 'start', s: 15 });
      y += 58;
    });
    out += T(20, y + 26, d + ' 個', { a: 'start', s: 16 });
    for (var i = 0; i < Math.min(d, 6); i++) out += Ci(106 + i * 22, y + 20, 16, '#F2D27A', '#B58A1E');
    out += T(106 + Math.min(d, 6) * 22, y + 26, '10 元', { a: 'start', s: 15 }) + Q(400, 90, '一共 ？ 元', { s: 18 });
    return svg(y + 48, out);
  }
  /* ---------- 路線：A → B → C ---------- */
  function route(names, labels) {
    var out = '', xs = [50, 300, 470];
    out += Ln(50, 70, 300, 70, C.blue, 5) + Ln(300, 70, 470, 70, C.orange, 5);
    names.forEach(function (n, i) { out += Ci(xs[i], 70, 9, '#fff', C.ink) + T(xs[i], 108, n, { s: 16 }); });
    out += T(175, 56, labels[0], { s: 15 }) + T(385, 56, labels[1], { s: 15 });
    out += brace(50, 470, 128, true, labels[2], C.q);
    return svg(186, out);
  }
  /* ---------- 植樹：步道 L、每隔 g、兩端都種 ---------- */
  function trees(L, g) {
    var out = Ln(40, 90, 480, 90, '#B98A4F', 8), n = 5;
    for (var i = 0; i <= n; i++) { if (i === 3) { out += T(40 + 88 * i, 82, '…', { s: 22 }); continue; } out += '<text x="' + (40 + 88 * i) + '" y="80" font-size="30" text-anchor="middle">🌳</text>'; }
    out += '<path d="M40 104 q44 22 88 0" fill="none" stroke="' + C.blue + '" stroke-width="2"/>' + T(84, 134, '每隔 ' + g + ' 公尺', { s: 14, c: C.blue });
    out += brace(40, 480, 144, true, '全長 ' + L + ' 公尺（兩端都種）', null) + Q(480, 30, '一共 ？ 棵', { a: 'end', s: 17 });
    return svg(200, out);
  }
  /* 比例尺：圖上兩點的距離 */
  function scaleMap(s, x) {
    var out = Rc(20, 10, 480, 140, '#F4F0E2', C.line, 12) + T(40, 36, '比例尺 1:' + s, { a: 'start', s: 15 });
    out += '<text x="90" y="104" font-size="30" text-anchor="middle">🌳</text>' + T(90, 132, '公園', { s: 14 }) + '<text x="420" y="104" font-size="30" text-anchor="middle">🏫</text>' + T(420, 132, '學校', { s: 14 });
    out += Ln(110, 92, 396, 92, C.red, 2.5, '6 5') + T(253, 82, '圖上 ' + x + ' 公分', { s: 15, c: C.red });
    return svg(186, out + Q(260, 176, '實際 ？ 公尺', { s: 17 }));
  }
  /* 果汁瓶和杯子 */
  function bottle(tot, each, unit) {
    var out = '<path d="M60 40 h40 v20 q24 10 24 40 v80 q0 12 -12 12 h-64 q-12 0 -12 -12 v-80 q0 -30 24 -40 z" fill="' + C.orangeL + '" stroke="' + C.orange + '" stroke-width="2.5"/>' + T(80, 140, tot, { s: 16 }) + T(80, 214, tot + ' ' + unit, { s: 14 });
    for (var i = 0; i < 4; i++) { var x = 180 + i * 70; out += '<path d="M' + x + ' 110 h44 l-6 70 h-32 z" fill="' + (i ? '#fff' : C.orangeL) + '" stroke="' + C.orange + '" stroke-width="2"/>'; }
    out += T(202, 200, '每杯 ' + each, { s: 14 }) + T(480, 150, '…', { s: 26 }) + Q(330, 80, '可以倒 ？ 杯', { s: 17 });
    return svg(224, out);
  }
  /* 一條拿來剪的緞帶：全長 a，每段 b（虛線格，最後是 …）*/
  function cutRibbon(a, b, unit) {
    var out = Rc(30, 50, 460, 40, C.blueL, C.blue, 4) + brace(30, 490, 44, false, '全長 ' + a + ' ' + unit), w = 70;
    for (var i = 1; i <= 3; i++) out += Ln(30 + w * i, 46, 30 + w * i, 94, C.red, 2, '4 3');
    out += T(30 + w / 2, 77, b, { s: 15, c: C.red }) + T(30 + w * 4.2, 77, '…', { s: 20 });
    return svg(150, out + Q(260, 130, '每 ' + b + ' ' + unit + ' 一段，可以剪 ？ 段', { s: 16 }));
  }
  /* 長條圖：兩條 */
  function barChart(rows, unit, ask) {
    var max = 0, out = Ln(60, 20, 60, 170, C.ink, 2) + Ln(60, 170, 480, 170, C.ink, 2);
    rows.forEach(function (r) { max = Math.max(max, r[1]); });
    rows.forEach(function (r, i) { var h = 130 * r[1] / max, x = 120 + i * 170; out += Rc(x, 170 - h, 80, h, i ? C.orangeL : C.blueL, i ? C.orange : C.blue, 2) + T(x + 40, 162 - h, r[1] + ' ' + unit, { s: 15 }) + T(x + 40, 194, r[0], { s: 15 }); });
    return svg(206, out + Q(470, 30, ask, { a: 'end', s: 16 }));
  }
  /* 折線圖：三個月，只標兩個 */
  function lineChart(a, c, unit) {
    var lo = Math.min(a, c) - 6, hi = Math.max(a, c) + 4, Y = function (v) { return 170 - 140 * (v - lo) / (hi - lo); }, b = (a + c) / 2 + 1;
    var pts = [[130, Y(a)], [260, Y(b)], [390, Y(c)]], out = Ln(70, 20, 70, 170, C.ink, 2) + Ln(70, 170, 470, 170, C.ink, 2);
    out += '<polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="' + C.red + '" stroke-width="3"/>';
    pts.forEach(function (p, i) { out += Ci(p[0], p[1], 6, '#fff', C.red) + T(p[0], 194, ['一月', '二月', '三月'][i], { s: 14 }); });
    out += T(pts[0][0], pts[0][1] - 14, a + unit, { s: 15 }) + T(pts[2][0], pts[2][1] - 14, c + unit, { s: 15 });
    return svg(206, out + Q(230, 24, '三月比一月高了 ？' + unit, { s: 16 }));
  }
  /* 比：男 a 份、女 b 份 */
  function ratio(a, b, bt, names) {
    var out = '', u = Math.min(56, 380 / Math.max(a, b));
    [[names[0], a, C.blue, C.blueL, '？ 人'], [names[1], b, C.orange, C.orangeL, bt]].forEach(function (r, j) {
      var y = 20 + j * 66; out += T(70, y + 28, r[0], { a: 'end', s: 16 });
      for (var i = 0; i < r[1]; i++) out += Rc(84 + i * u, y, u, 40, r[3], r[2], 3);
      out += (j ? T : Q)(96 + r[1] * u, y + 28, r[4], { a: 'start', s: 16 });
    });
    return svg(150, out + T(260, 146, '一格代表一樣多的人', { s: 14, c: C.soft, b: false }));
  }
  /* 平均：三次分數，虛線是平均 */
  function average(vals, unit) {
    var out = Ln(60, 20, 60, 170, C.ink, 2) + Ln(60, 170, 480, 170, C.ink, 2), lo = 50;
    var avg = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length, y = 170 - 140 * (avg - lo) / (100 - lo);
    vals.forEach(function (v, i) { var h = 140 * (v - lo) / (100 - lo), x = 100 + i * 120, ty = 162 - h; if (Math.abs(ty - 5 - y) < 14) ty = h > 30 ? 170 - h + 22 : y - 12; out += Rc(x, 170 - h, 70, h, C.blueL, C.blue, 2) + T(x + 35, ty, v + unit, { s: 15 }) + T(x + 35, 194, '第' + (i + 1) + '次', { s: 14 }); });
    return svg(206, out + Ln(70, y, 470, y, C.red, 2.5, '8 6') + Q(474, y - 8, '平均 ？', { a: 'end', s: 15 }));
  }
  /* 箱子裡有盒子、盒子裡有顆數 */
  function nested(a, b, n, out1, out2, inn) {
    var o = '';
    for (var i = 0; i < Math.min(n, 4); i++) { var x = 30 + i * 100; o += Rc(x, 20, 86, 64, '#FFF0D2', '#B98A4F', 6) + T(x + 43, 48, '一' + out1, { s: 14 }) + T(x + 43, 70, a + ' ' + out2, { s: 14 }); }
    if (n > 4) o += T(440, 60, '…', { s: 24 });
    o += brace(30, Math.min(n, 4) * 100 + 16, 92, true, n + ' ' + out1, null);
    o += Rc(30, 156, 86, 46, '#FFF', '#B98A4F', 6) + T(73, 186, '一' + out2 + ' ' + b + ' ' + inn, { s: 13 });
    return svg(216, o + Q(470, 186, '一共 ？ ' + inn, { a: 'end', s: 17 }));
  }
  /* 一堆人分組：n 人每 k 人一組（畫圓點），剩下的人用紅色 */
  function dots(n, k, gname) {
    var out = '', show = Math.min(n, 40), per = k, x = 20, y = 30, g = 0;
    for (var i = 0; i < show; i++) {
      if (i % per === 0 && i) { x += 14; g++; }
      if (x > 480) { x = 20; y += 38; }
      out += Ci(x + 8, y, 7, C.blueL, C.blue); x += 18;
    }
    if (n > show) out += T(x + 14, y + 6, '…', { s: 20 });
    return svg(y + 64, out + T(260, y + 44, n + ' 人，每 ' + k + ' 人一' + gname, { s: 16 }) + Q(500, y + 44, '？' + gname, { a: 'end', s: 16 }));
  }
  /* 價錢：原價條，打幾折 */
  function discount(p, off, pay) {
    return bar([{ v: off * 10, t: '打' + (off * 10) + '折要付', k: 'a' }, { v: 10 - off * 10, t: '便宜', k: 'x' }], '原價 ' + p + ' 元', null, '付了 ' + pay + ' 元，找回 ？ 元');
  }

  root.MathQ = root.MathQ || {};
  root.MathQ.WV = { bar: bar, compare: compare, groups: groups, share: share, jumps: jumps, ribbons: ribbons, frac: frac, fracMany: fracMany, pie: pie, pizza: pizza, clock: clock,
    square: square, rect: rect, tri: tri, circlesRow: circlesRow, circleD: circleD, prism: prism, money: money, route: route, trees: trees, scaleMap: scaleMap,
    bottle: bottle, cutRibbon: cutRibbon, barChart: barChart, lineChart: lineChart, ratio: ratio, average: average, nested: nested, dots: dots, discount: discount };
})(typeof window !== 'undefined' ? window : globalThis);
