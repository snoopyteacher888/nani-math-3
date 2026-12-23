/*
 * 會走路的飼養員（向量繪圖，不用圖檔）
 *   骨架：髖、膝、踝、肩、肘都是真的關節，用真人步態算每一格：腳跟先著地 → 踩平 → 腳尖蹬地 → 提膝往前擺。
 *   踩在地上的那隻腳跟著地面走，不會滑；手和腳反方向擺；走得快就變成小跑步（膝蓋抬高、手肘彎、雙腳會離地）。
 *   可以面向任何方向（面向是角度，轉彎會慢慢轉過去）。
 * Figure.draw(ctx, S, o)：在 ctx 目前的原點（兩腳中間的地面）畫一個 S 像素高的人
 *   o = { who:'girl'|'boy', dir 面向（0 右、π/2 朝我們、-π/2 背對）, phase 步態 0～1, v 速度（身高／秒）, t 秒, wave 0～1 }
 */
(function (root) {
  'use strict';
  var K = .6, TAU = Math.PI * 2;                 // K：地面往前後的壓縮（從斜上方看）
  var THIGH = .235, SHIN = .225, ANK = .062, HEEL = -.034, BALL = .062;
  var LOOK = {
    girl: { sh: .084, w: .086, d: .058, hip: .043, skin: '#F0BE98', skinD: '#D2906A', hair: '#3A261C', hairD: '#24160F' },
    boy: { sh: .096, w: .099, d: .062, hip: .045, skin: '#E6AE85', skinD: '#C2835B', hair: '#2A211D', hairD: '#171210' }
  };
  var C = { pant: '#B58A4C', pantD: '#74501F', shirt: '#D9AE66', shirtD: '#94692F', vest: '#2F5A33', vestD: '#16301A', vestL: '#47794A',
    boot: '#7A4022', bootD: '#43200E', sole: '#33211A', hat: '#DDB26A', hatD: '#94692F', band: '#3C5638', belt: '#5A3820', wood: '#A46A38', woodD: '#6E4220' };

  function mix(a, b, t) { return a + (b - a) * t; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function herm(p0, m0, p1, m1, u) { var a = u * u, b = a * u; return (2 * b - 3 * a + 1) * p0 + (b - 2 * a + u) * m0 + (3 * a - 2 * b) * p1 + (b - a) * m1; }

  /* 速度 → 一秒走幾個完整步（左右各一步）、跑步的程度 */
  function gait(v) {
    var run = smooth((v - 1.45) / .75), cad = v < 1.3 ? .95 + .6 * v / 1.3 : 1.55 + .3 * (v - 1.3);
    return { run: run, cad: cad, stride: v / cad };
  }
  /* 一隻腳在步態 p（0＝腳跟著地）的踝關節位置（往前為正，相對骨盆）和腳掌角度（腳尖朝上為正） */
  function foot(p, g) {
    var st = mix(.61, .33, g.run), amp = clamp(g.stride / .8, 0, 1.15), span = g.stride * st;
    var hit = mix(.33, .1, g.run) * amp, off = -mix(1.0, 1.15, g.run) * amp;
    function stance(q) { // q：著地期 0～1
      var x = span * (.5 - q) + mix(.02, .045, g.run), a, c, s, px;
      a = q < .16 ? hit * (1 - smooth(q / .16)) : q > .5 ? off * Math.pow((q - .5) / .5, 1.7) : 0;
      c = Math.cos(a); s = Math.sin(a); px = a >= 0 ? HEEL : BALL; // 腳跟或前腳掌當支點
      return [x + px + (-px) * c - ANK * s, (-px) * s + ANK * c, a];
    }
    if (p < st) return stance(p / st);
    var u = (p - st) / (1 - st), A = stance(1), B = stance(0), m = -g.stride * (1 - st) * .55;
    var lift = mix(.055, .13, g.run) * amp, arc = Math.sin(Math.PI * Math.pow(u, .72));
    return [herm(A[0], m, B[0], m, u), herm(A[1], .05 * amp, B[1], -.03 * amp, u) + lift * arc * arc, u < .72 ? mix(A[2], hit * .9, smooth(u / .72)) : mix(hit * .9, hit, (u - .72) / .28)];
  }
  /* 膝蓋：大腿、小腿長度固定，往前彎 */
  function knee(hx, hy, ax, ay) {
    var dx = ax - hx, dy = ay - hy, d = Math.min(Math.hypot(dx, dy), THIGH + SHIN - .0008), k = Math.atan2(dy, dx);
    var c = clamp((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d), -1, 1), a = k + Math.acos(c);
    return [hx + Math.cos(a) * THIGH, hy + Math.sin(a) * THIGH];
  }

  /* 骨盆高度：單腳站中間最高、換腳時最低；先算「搆得到地」的高度，再把前後幾格平均，才不會一頓一頓 */
  function hipAt(p, g) {
    var st = mix(.61, .33, g.run), amp = clamp(g.stride / .8, 0, 1), hy = mix(.508 + .008 * amp * Math.cos(2 * TAU * (p - st / 2)), .492 - .022 * Math.cos(2 * TAU * (p - st / 2)), g.run);
    [0, .5].forEach(function (d) { var q = (p + d + 1) % 1; if (q >= st) return; var f = foot(q, g); hy = Math.min(hy, Math.sqrt(Math.max(0, Math.pow(THIGH + SHIN - .002, 2) - f[0] * f[0])) + f[1]); });
    return hy;
  }
  function hipY(p, g) { var s = 0, w = 0; for (var i = -23; i <= 23; i++) { var k = 1 + Math.cos(Math.PI * i / 24); s += k * hipAt((p + i * .005 + 1) % 1, g); w += k; } return s / w; }

  /* 一格的姿勢：所有關節（f 往前、y 往上、r 往右） */
  function pose(o) {
    var L = LOOK[o.who] || LOOK.girl, v = Math.max(0, o.v || 0), g = gait(v), amp = clamp(g.stride / .8, 0, 1), p = o.phase || 0, t = o.t || 0, still = 1 - clamp(v / .5, 0, 1);
    var fR = foot(p % 1, g), fL = foot((p + .5) % 1, g), st = mix(.61, .33, g.run);
    var hy = hipY(p, g) + still * .001 * Math.sin(t * 2);
    var sway = .016 * amp * (1 - g.run * .6) * Math.cos(TAU * (p - st / 2)); // 重心移到踩著的那隻腳
    var tw = Math.sin(TAU * (p + .25 - .02)); // 右腳在前＝1
    var hipTw = .10 * amp * tw, shTw = -mix(.13, .2, g.run) * amp * tw, lean = mix(.03 * amp, .13, g.run), P = { L: L, g: g, hy: hy, hipTw: hipTw, shTw: shTw, still: still };
    function rot(f, r, a) { return [f * Math.cos(a) - r * Math.sin(a), f * Math.sin(a) + r * Math.cos(a)]; }
    P.leg = [[1, fR], [-1, fL]].map(function (x) {
      var h = rot(0, x[0] * L.hip, -hipTw), H = [h[0], hy, h[1] + sway];
      var dx = x[1][0] - H[0], dy = x[1][1] - H[1], far = (THIGH + SHIN - .001) / Math.hypot(dx, dy); if (far < 1) { x[1][0] = H[0] + dx * far; x[1][1] = H[1] + dy * far; } // 搆不到就把腳跟再抬高一點，腿不會變長
      var k = knee(H[0], H[1], x[1][0], x[1][1]), wide = mix(.036, .02, amp) * x[0];
      return { side: x[0], hip: H, knee: [k[0], k[1], mix(H[2], wide, .5)], ank: [x[1][0], x[1][1], wide], a: x[1][2] };
    });
    var br = .002 * Math.sin(t * 2.1), top = hy + .283;
    P.base = [0, hy, sway]; P.chest = [Math.sin(lean) * .25, top + br, sway * .35];
    P.neck = [Math.sin(lean) * .3, top + .022 + br, sway * .3]; P.head = [Math.sin(lean) * .3 + .012, top + .083 + br, sway * .25];
    P.arm = [1, -1].map(function (sd) {
      var s = rot(0, sd * L.sh, -shTw), S = [P.chest[0] + s[0], P.chest[1] - .026, P.chest[2] + s[1]], own = Math.sin(TAU * (p + (sd > 0 ? .25 : .75) - .04)); // 同側的腳在前＝1 → 手往後
      var carry = sd > 0, up = -own * amp * mix(.42, .62, g.run) * (carry ? .4 : 1) + mix(0, -.12, g.run), el = carry ? mix(.12, .45, g.run) : mix(.16 + .16 * amp * (1 - own), 1.35 + .2 * -own, g.run);
      var out = carry ? .2 : .1, U = .135, F = .122, w = carry ? 0 : (o.wave || 0);
      var E = [S[0] + Math.sin(up) * U, S[1] - Math.cos(up) * U * Math.cos(out), S[2] + sd * Math.sin(out) * U], fa = up + el;
      var H = [E[0] + Math.sin(fa) * F, E[1] - Math.cos(fa) * F, E[2] + sd * (carry ? .025 : mix(.004, -.03, g.run))];
      if (w) { // 揮手：手肘抬到旁邊，前臂左右搖
        var wa = .25 + .38 * Math.sin(t * 9), E2 = [S[0] + .03, S[1] - .035, S[2] + sd * .125], H2 = [E2[0] + .03, E2[1] + F * Math.cos(wa), E2[2] + sd * F * Math.sin(wa)];
        E = E.map(function (e, i) { return mix(e, E2[i], w); }); H = H.map(function (e, i) { return mix(e, H2[i], w); });
      }
      return { side: sd, sh: S, el: E, ha: H };
    });
    P.swing = -Math.sin(TAU * (p + .25 - .16)) * amp * .16; // 籃子慢半拍晃
    P.pony = Math.sin(2 * TAU * (p - .1)) * amp; P.step = tw * amp;
    return P;
  }

  function draw(c, S, o) {
    var P = pose(o), L = P.L, th = o.dir || 0, ct = Math.cos(th), sn = Math.sin(th), list = [];
    function X(q) { return (q[0] * ct - q[2] * sn) * S; }
    function Z(q) { return q[0] * sn + q[2] * ct; }
    function Y(q) { return (-q[1] + Z(q) * K * (1 - .72 * clamp(q[1] / .5, 0, 1))) * S; } // 越靠近地面，前後的差別越明顯
    function add(z, fn) { list.push([z, fn]); }
    function grad(x0, x1, a, b, l) { var g = c.createLinearGradient(x0, 0, x1 + .01, 0); if (l) g.addColorStop(0, l); g.addColorStop(l ? .35 : .15, a); g.addColorStop(1, b); return g; }
    /* 兩頭粗細不同的一段（手臂、腿） */
    function limb(A, B, ra, rb, col, dark) {
      var x0 = X(A), y0 = Y(A), x1 = X(B), y1 = Y(B), a = Math.atan2(y1 - y0, x1 - x0), m = Math.max(ra, rb) * S, mx = (x0 + x1) / 2;
      c.beginPath(); c.arc(x0, y0, ra * S, a + Math.PI / 2, a - Math.PI / 2); c.arc(x1, y1, rb * S, a - Math.PI / 2, a + Math.PI / 2); c.closePath();
      c.fillStyle = grad(mx - m * 1.1, mx + m * 1.3, col, dark); c.fill();
    }
    function leg(l) {
      var fx = Math.cos(l.a), fy = Math.sin(l.a), A = l.ank;
      function pt(f, y) { var e = f * fx - y * fy; return [A[0] + e * (.8 + .2 * Math.abs(ct)), A[1] + f * fy + y * fx, A[2] + l.side * e * .28]; }
      var heel = pt(HEEL + .012, -ANK + .026), toe = pt(BALL + .018, -ANK + .021), ball = pt(BALL - .02, -ANK + .027);
      var far = Z(l.hip) < 0 && Math.abs(sn) < .8, pa = far ? '#94703A' : C.pant, pd = far ? '#5E4119' : C.pantD;
      c.lineCap = 'round'; c.strokeStyle = C.sole; c.lineWidth = .02 * S; // 鞋底
      var s0 = pt(HEEL + .004, -ANK + .010), s1 = pt(BALL, -ANK + .010), s2 = pt(BALL + .026, -ANK + .012);
      c.beginPath(); c.moveTo(X(s0), Y(s0)); c.lineTo(X(s1), Y(s1)); c.lineTo(X(s2), Y(s2)); c.stroke();
      limb(heel, ball, .026, .0255, C.boot, C.bootD); limb(ball, toe, .0255, .0225, C.boot, C.bootD);
      limb(pt(0, .035), pt(-.004, -ANK + .03), .0245, .026, C.boot, C.bootD);
      limb(l.knee, pt(0, .034), .037, .031, pa, pd);
      limb(l.hip, l.knee, .049, .0385, pa, pd);
      c.strokeStyle = 'rgba(80,58,28,.35)'; c.lineWidth = .005 * S; // 膝蓋、褲管的皺褶
      var kx = X(l.knee), ky = Y(l.knee); c.beginPath(); c.moveTo(kx - .022 * S, ky + .012 * S); c.quadraticCurveTo(kx, ky + .022 * S, kx + .024 * S, ky + .008 * S); c.stroke();
      var cu = pt(0, .04), cx = X(cu), cy = Y(cu); c.beginPath(); c.moveTo(cx - .026 * S, cy); c.quadraticCurveTo(cx, cy + .012 * S, cx + .026 * S, cy); c.stroke();
    }
    function basket(H) {
      var a = P.swing, x = X(H), y = Y(H), R = .066 * S, h = .118 * S, top = .078 * S, i;
      c.save(); c.translate(x, y); c.rotate(a * (Math.abs(ct) > .3 ? (ct > 0 ? 1 : -1) : .3));
      c.strokeStyle = C.woodD; c.lineWidth = .012 * S; c.beginPath(); c.ellipse(0, top, R * .96, top, 0, Math.PI, TAU); c.stroke();
      c.fillStyle = C.woodD; c.beginPath(); c.ellipse(0, top, R, R * .32, 0, 0, TAU); c.fill();
      c.lineWidth = .012 * S; c.strokeStyle = '#5E9A3C'; c.lineCap = 'round';
      for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo((-.7 + i * .16) * R, top); c.quadraticCurveTo((-.9 + i * .2) * R, top - .03 * S, (-1.25 + i * .3) * R, top - (.035 + (i % 2) * .018) * S); c.stroke(); }
      [[-.55, '#EE8A2E'], [-.2, '#F29A3C']].forEach(function (q) { c.fillStyle = q[1]; c.beginPath(); c.ellipse(q[0] * R, top - .004 * S, .013 * S, .024 * S, .3, 0, TAU); c.fill(); });
      [[.2, -.008, '#C8322B'], [.62, -.004, '#D8433A'], [.42, -.024, '#CF3A32']].forEach(function (q) { c.fillStyle = q[2]; c.beginPath(); c.arc(q[0] * R, top + q[1] * S, .02 * S, 0, TAU); c.fill(); });
      c.beginPath(); c.moveTo(-R, top); c.lineTo(-R * .8, top + h); c.quadraticCurveTo(0, top + h + R * .3, R * .8, top + h); c.lineTo(R, top); c.quadraticCurveTo(0, top + R * .55, -R, top); c.closePath();
      c.fillStyle = grad(-R, R, C.wood, C.woodD, '#BD8148'); c.fill();
      c.strokeStyle = 'rgba(70,38,14,.75)'; c.lineWidth = .008 * S;
      [.24, .8].forEach(function (k) { var w = R * (1 - .2 * k); c.beginPath(); c.moveTo(-w, top + h * k); c.quadraticCurveTo(0, top + h * k + R * .48, w, top + h * k); c.stroke(); });
      c.restore();
    }
    function arm(a) {
      if (a.side > 0) basket(a.ha);
      var cut = [mix(a.el[0], a.ha[0], .3), mix(a.el[1], a.ha[1], .3), mix(a.el[2], a.ha[2], .3)];
      limb(cut, a.ha, .0175, .0135, L.skin, L.skinD);
      c.fillStyle = L.skin; c.beginPath(); c.arc(X(a.ha), Y(a.ha), .0195 * S, 0, TAU); c.fill();
      if (a.side < 0 && o.wave > .5) { // 張開手掌
        var bx = X(a.ha) - X(a.el), by = Y(a.ha) - Y(a.el), an = Math.atan2(by, bx); c.strokeStyle = L.skin; c.lineCap = 'round'; c.lineWidth = .010 * S;
        [-.75, -.3, 0, .3].forEach(function (d) { c.beginPath(); c.moveTo(X(a.ha), Y(a.ha)); c.lineTo(X(a.ha) + Math.cos(an + d) * .04 * S, Y(a.ha) + Math.sin(an + d) * .04 * S); c.stroke(); });
      }
      limb(a.el, cut, .0265, .0255, C.shirt, C.shirtD); limb(a.sh, a.el, .031, .0265, C.shirt, C.shirtD);
    }
    /* 身體：橢圓柱，正面、側面的寬度跟著面向變；口袋、衣襟貼在表面上 */
    function torso() {
      var tt = th - P.shTw * .7, cT = Math.cos(tt), sT = Math.sin(tt), rows = [[.0, 1.0], [.05, .97], [.11, .90], [.17, .95], [.235, 1.06], [.275, .93], [.302, .42]];
      function mid(y) { var k = clamp(y / .283, 0, 1.1); return [mix(P.base[0], P.chest[0], k), P.hy + y, mix(P.base[2], P.chest[2], k)]; }
      function half(k) { return Math.hypot(L.w * k * sT, L.d * k * cT) * S; }
      function body(from, to, y0, fill) {
        var l = [], r = []; rows.forEach(function (q) { if (q[0] < from || q[0] > to) return; var m = mid(q[0] + y0), h = half(q[1]); l.push([X(m) - h, Y(m)]); r.push([X(m) + h, Y(m)]); });
        c.beginPath(); var b0 = l[0], b1 = r[0]; c.moveTo(b0[0], b0[1]); c.quadraticCurveTo((b0[0] + b1[0]) / 2, b0[1] + .022 * S, b1[0], b1[1]);
        curve(r); c.lineTo(l[l.length - 1][0], l[l.length - 1][1]); curve(l.reverse()); c.closePath(); c.fillStyle = fill; c.fill();
      }
      function curve(a) { for (var i = 1; i < a.length; i++) { var p = a[i - 1], q = a[i]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } var e = a[a.length - 1]; c.lineTo(e[0], e[1]); }
      /* 貼在表面上的一塊：方位 a0～a1（0 正前方、正的是右手邊），只畫看得到的部分 */
      function patch(a0, a1, y0, y1, k0, k1, fill, line) {
        var pts = [], n = 6, i, seen = 0;
        function at(a, y, k) { var f = Math.cos(a) * L.d * k, r = Math.sin(a) * L.w * k, m = mid(y), z = f * sT + r * cT; return [X(m) + (f * cT - r * sT) * S, Y(m) + z * K * .5 * S, Math.cos(a) * sT + Math.sin(a) * cT]; }
        for (i = 0; i <= n; i++) { var q = at(mix(a0, a1, i / n), y0, k0); if (q[2] > 0) { pts.push(q); seen++; } }
        for (i = n; i >= 0; i--) { q = at(mix(a0, a1, i / n), y1, k1); if (q[2] > 0) pts.push(q); }
        if (seen < 2) return; c.beginPath(); pts.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); c.closePath(); c.fillStyle = fill; c.fill();
        if (line) { c.strokeStyle = line; c.lineWidth = .004 * S; c.stroke(); }
      }
      var m0 = mid(.1), h0 = half(1), x = X(m0);
      limb([0, P.hy + .012, P.base[2]], [0, P.hy - .012, P.base[2]], .062 * mix(.86, 1.12, Math.abs(sT)), .056 * mix(.86, 1.08, Math.abs(sT)), C.pant, C.pantD); // 臀部
      limb([P.chest[0], P.chest[1], P.chest[2]], P.head, .028, .025, L.skin, L.skinD); // 脖子
      body(0, 1, 0, grad(x - h0, x + h0, C.vest, C.vestD, C.vestL));
      patch(-.42, .42, .012, .283, 1, .86, C.shirt); patch(-.05, .05, .02, .27, 1.01, .88, 'rgba(120,96,58,.45)');
      patch(-.5, .5, .03, .055, 1.01, 1.0, C.belt); patch(-.12, .12, .03, .055, 1.03, 1.02, '#C79A45');
      [-1, 1].forEach(function (s) { patch(s * .62, s * 1.25, .03, .085, 1.01, .97, C.vestL, C.vestD); patch(s * .6, s * 1.1, .165, .21, .97, 1.02, C.vestL, C.vestD); });
      patch(-.95, .95, .272, .304, .95, .5, C.shirt, C.shirtD);
      if (sT < -.2) patch(Math.PI - .8, Math.PI + .8, .215, .222, 1.03, 1.03, C.vestD);
    }
    function head(behind) { // behind：只畫垂在身體後面的馬尾
      var hd = th + P.step * -.03, cH = Math.cos(hd), sH = Math.sin(hd), q = P.head, x = X(q), y = Y(q) - .004 * S, rx = .058 * S, ry = .069 * S;
      function on(a, u) { var w = Math.sqrt(1 - u * u); return [x + (Math.cos(a) * cH - Math.sin(a) * sH) * rx * w, y - u * ry, (Math.cos(a) * sH + Math.sin(a) * cH) * w]; } // 臉上的一點：方位、高低
      var back = [x - cH * rx * .8, y - .006 * S];
      function tail() {
        var sw = P.pony * .012 * S - cH * (.012 + .03 * P.g.run) * S; c.fillStyle = L.hair; c.beginPath(); c.moveTo(back[0] - .014 * S, back[1] - .01 * S);
        c.bezierCurveTo(back[0] - .034 * S + sw, back[1] + .02 * S, back[0] - .026 * S + sw * 1.6, back[1] + .07 * S, back[0] - .002 * S + sw * 1.8, back[1] + .095 * S);
        c.bezierCurveTo(back[0] + .024 * S + sw, back[1] + .06 * S, back[0] + .024 * S + sw * .5, back[1] + .02 * S, back[0] + .012 * S, back[1] - .01 * S); c.fill();
        c.fillStyle = C.band; c.beginPath(); c.arc(back[0], back[1] + .002 * S, .012 * S, 0, TAU); c.fill();
      }
      if (behind) { tail(); return; }
      if (o.who !== 'boy' && sH > -.35 && sH <= .5) tail();
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = grad(x - rx, x + rx, L.skin, L.skinD); c.fill();
      if (Math.abs(cH) > .35) { var no = on(0, -.12), s = cH > 0 ? 1 : -1; if (no[2] > -.35) { c.fillStyle = L.skin; c.beginPath(); c.ellipse(no[0] + s * .002 * S, no[1], .011 * S, .009 * S, 0, 0, TAU); c.fill(); } } // 側面看得到鼻子
      /* 頭髮：後面半圈 */
      c.save(); c.beginPath(); c.ellipse(x, y, rx * 1.05, ry * 1.04, 0, 0, TAU); c.clip(); c.fillStyle = grad(x - rx, x + rx, L.hair, L.hairD);
      c.beginPath();
      if (sH < -.75) c.rect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 1.95);
      else { // 從後腦勺長到耳朵前面的髮線；正面看時髮線轉到旁邊，就看不到了
        var e0 = on(1.65, 0), e1 = on(-1.65, 0), hl = e0[2] > e1[2] ? e0 : e1, bk = x - (cH > 0 ? 1 : -1) * rx * 1.2;
        if (hl[2] > 0) { c.moveTo(bk, y - ry * 1.2); c.lineTo(hl[0], y - ry * 1.2); c.lineTo(hl[0], y - ry * .1); c.quadraticCurveTo(hl[0], y + ry * .55, (hl[0] + bk) / 2, y + ry * .75); c.lineTo(bk, y + ry * .75); c.closePath(); }
      }
      c.fill(); c.beginPath(); c.ellipse(x, y - ry * .98, rx * 1.1, ry * .62, 0, 0, TAU); c.fill();
      if (sH > .3) [-1, 1].forEach(function (s) { if (-s * cH < -.25) return; c.beginPath(); c.ellipse(x + s * rx * 1.0 - cH * rx * .3, y - ry * .25, rx * (o.who === 'boy' ? .17 : .24), ry * (o.who === 'boy' ? .6 : .95), 0, 0, TAU); c.fill(); });
      c.restore();
      /* 五官：畫在臉的表面，轉頭就跟著轉 */
      var blink = ((o.t || 0) % 3.7) < .12;
      [-1, 1].forEach(function (s) {
        var e = on(s * .42, .0), b = on(s * .44, .22), ck = on(s * .7, -.35);
        if (ck[2] > .25) { c.fillStyle = 'rgba(226,120,96,.32)'; c.beginPath(); c.ellipse(ck[0], ck[1], .011 * S * ck[2], .008 * S, 0, 0, TAU); c.fill(); }
        if (e[2] < .12) return; c.fillStyle = '#2B1C15'; c.beginPath(); c.ellipse(e[0], e[1], .0068 * S * mix(.6, 1, e[2]), (blink ? .0012 : .0086) * S, 0, 0, TAU); c.fill();
        if (!blink) { c.fillStyle = '#fff'; c.beginPath(); c.arc(e[0] + .002 * S, e[1] - .003 * S, .0022 * S, 0, TAU); c.fill(); }
        c.strokeStyle = L.hair; c.lineWidth = (o.who === 'boy' ? .0062 : .0045) * S; c.lineCap = 'round'; c.beginPath(); c.moveTo(b[0] - .01 * S * e[2], b[1] + .001 * S); c.quadraticCurveTo(b[0], b[1] - .004 * S, b[0] + .01 * S * e[2], b[1] + .001 * S); c.stroke();
      });
      var m0 = on(-.36, -.46), m1 = on(.36, -.46), mm = on(0, -.62);
      if (mm[2] > .05) { var ml = m0[2] > 0 ? m0 : on(-.05, -.48), mr = m1[2] > 0 ? m1 : on(.05, -.48); c.fillStyle = '#fff'; c.strokeStyle = '#A44A3A'; c.lineWidth = .004 * S; c.beginPath(); c.moveTo(ml[0], ml[1]); c.quadraticCurveTo(mm[0], mm[1] + .012 * S, mr[0], mr[1]); c.closePath(); c.fill(); c.stroke(); }
      [-1, 1].forEach(function (s) { var e = on(s * 1.62, -.08); if (e[2] > -.1 && Math.abs(sH) < .97 || sH > .5) { c.fillStyle = L.skinD; c.beginPath(); c.ellipse(e[0], e[1], .008 * S, .013 * S, 0, 0, TAU); c.fill(); c.fillStyle = L.skin; c.beginPath(); c.ellipse(e[0], e[1], .006 * S, .010 * S, 0, 0, TAU); c.fill(); } });
      if (o.who !== 'boy' && sH <= -.35) tail();
      /* 帽子 */
      var by = y - .038 * S, tilt = cH * .06;
      c.save(); c.translate(x + cH * .004 * S, by); c.rotate(tilt);
      c.fillStyle = 'rgba(60,34,14,.28)'; c.beginPath(); c.ellipse(0, .008 * S, rx * 1.05, .016 * S, 0, 0, Math.PI); c.fill();
      c.beginPath(); c.ellipse(0, 0, .100 * S, .025 * S, 0, 0, TAU); c.fillStyle = grad(-.09 * S, .09 * S, C.hat, C.hatD, '#F0D08E'); c.fill();
      c.beginPath(); c.moveTo(-.061 * S, 0); c.bezierCurveTo(-.060 * S, -.05 * S, -.044 * S, -.073 * S, 0, -.074 * S); c.bezierCurveTo(.044 * S, -.073 * S, .060 * S, -.05 * S, .061 * S, 0); c.quadraticCurveTo(0, .02 * S, -.061 * S, 0);
      c.fillStyle = grad(-.061 * S, .061 * S, C.hat, C.hatD, '#F0D08E'); c.fill();
      c.beginPath(); c.moveTo(-.061 * S, -.002 * S); c.quadraticCurveTo(0, .018 * S, .061 * S, -.002 * S); c.lineTo(.0595 * S, -.022 * S); c.quadraticCurveTo(0, -.004 * S, -.0595 * S, -.022 * S); c.closePath(); c.fillStyle = C.band; c.fill();
      c.restore();
    }
    P.leg.forEach(function (l) { add(-.2 + Z([0, 0, l.hip[2] - P.base[2]]) + Z([l.ank[0], 0, 0]) * .2, function () { leg(l); }); });
    add(0, torso); add(sn < -.5 ? .02 : .05, function () { head(); }); if (o.who !== 'boy' && Math.sin(th + P.step * -.03) > .5) add(-.05, function () { head(true); });
    P.arm.forEach(function (a) { var z = Z([(a.el[0] + a.ha[0]) / 2 - P.chest[0], 0, (a.sh[2] + a.ha[2]) / 2 - P.chest[2]]); add(z > 0 ? .1 + z : -.6 + z, function () { arm(a); }); });
    list.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { x[1](); });
  }
  root.Figure = { draw: draw, gait: gait, pose: pose, K: K };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Figure;
})(typeof window !== 'undefined' ? window : globalThis);
