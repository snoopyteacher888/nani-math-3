/*
 * 會走路的飼養員（骨架＋插畫零件）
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
  var LOOK = { girl: { sh: .100, hip: .045 }, boy: { sh: .108, hip: .052 } };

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
      var out = carry ? .2 : .1, U = .145, F = .155, w = carry ? 0 : (o.wave || 0);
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

  /* ---------- 把插畫零件貼到骨架上 ----------
     零件由 tools/keeper-parts.py 從 art/keeper 的原圖拆出來（1 個零件像素＝原圖 2 像素；原圖人物高 1000 像素＝身高 1）。
     PARTS：名稱: [x, y, 寬, 高, 關節 x, y…]。手和腿是拉直的長條，切成一小段一小段沿著骨頭貼，彎的地方才會像布料。 */
  var PARTS = /*PARTS*/{"girl":{"leg":[0,0,60,198,29.0,0.0,29.0,219.0],"legD":[64,0,60,198,29.0,0.0,29.0,219.0],"torso":[128,0,126,179,55.5,13.5,62.0,168.5],"arm":[258,0,39,175,17.5,11.5,17.5,84.0,17.5,164.0],"armD":[301,0,39,175,17.5,11.5,17.5,84.0,17.5,164.0],"torsoB":[344,0,126,162,55.5,8.5,62.0,163.5],"bucket":[0,202,110,142,72.0,1.0],"wave":[114,202,47,122,16.0,104.5,23.5,39.5],"head":[165,202,112,88,61.5,87.0],"headB":[281,202,112,87,55.5,82.0],"bootF":[397,202,48,66,28.5,29.0],"boot":[0,348,65,64,24.0,33.0],"bootD":[69,348,65,64,24.0,33.0],"pelvis":[138,348,126,52,55.5,-132.5,62.0,22.5],"tail":[268,348,40,44,29.5,6.0]},"boy":{"leg":[0,0,64,198,30.5,2.0,30.5,221.0],"legD":[68,0,64,198,30.5,2.0,30.5,221.0],"arm":[136,0,44,177,24.0,11.5,24.0,85.0,24.0,166.5],"armD":[184,0,44,177,24.0,11.5,24.0,85.0,24.0,166.5],"torso":[232,0,125,174,64.0,14.0,61.5,172.0],"torsoB":[361,0,125,160,64.0,8.5,61.5,166.5],"wave":[0,202,52,120,19.5,103.0,24.5,40.5],"headB":[56,202,112,87,56.0,82.0],"head":[172,202,98,82,53.5,82.0],"bootF":[274,202,48,66,29.0,32.0],"boot":[326,202,62,64,19.0,32.0],"bootD":[392,202,62,64,19.0,32.0],"pelvis":[0,326,125,48,64.0,-135.5,61.5,22.5]}}/*END*/, PX = 1 / 500, TAIL = [28.5, 12], /* 馬尾根部：在頭的圖裡往右、離脖子往上幾格 */ IMG = {}, SIDE = {};
  function sheet(who) {
    if (!IMG[who]) { IMG[who] = new Image(); IMG[who].src = 'images/keeper-walk-' + who + '.webp'; }
    return IMG[who].complete && IMG[who].naturalWidth ? IMG[who] : null;
  }
  function draw(c, S, o) {
    var who = PARTS[o.who] ? o.who : 'girl', im = sheet(who), T = PARTS[who]; if (!im) return false;
    var P = pose(o), th = o.dir || 0, ct = Math.cos(th), sn = Math.sin(th), back = sn < -.35, u = S * PX, list = [];
    var m = SIDE[who] || 1; if (ct * m < -.12) m = -m; SIDE[who] = m; // 插畫面向右；往左走就左右翻。正好朝上下走時維持原本那一邊
    function X(q) { return (q[0] * ct - q[2] * sn) * S; }
    function Z(q) { return q[0] * sn + q[2] * ct; }
    function Y(q) { return (-q[1] + Z(q) * K * (1 - .72 * clamp(q[1] / .5, 0, 1))) * S; }
    function add(z, fn) { list.push([z, fn]); }
    /* 一整塊的零件：第一個關節對到 (x, y)，轉 a，寬度 sx 倍 */
    function put(n, x, y, a, sx, sy, sh, src) {
      var t = (src || T)[n]; c.save(); c.translate(x, y); c.rotate(a || 0); if (sh) c.transform(1, sh, 0, 1, 0, 0); c.scale(m * u * (sx || 1), u * (sy || 1));
      c.drawImage(src ? sheet('girl') : im, t[0], t[1], t[2], t[3], -t[4], -t[5], t[2], t[3]); c.restore();
    }
    /* 長條：A→B→C 三個關節；y0、y1、y2 是長條上對應的高度，轉彎處前後 bend 像素慢慢彎 */
    function strip(n, A, B, C, y0, y1, y2, wide, stop) {
      var t = T[n], a0 = Math.atan2(B[1] - A[1], B[0] - A[0]), a1 = Math.atan2(C[1] - B[1], C[0] - B[0]), d = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
      var l0 = Math.hypot(B[0] - A[0], B[1] - A[1]) / (y1 - y0), l1 = Math.hypot(C[0] - B[0], C[1] - B[1]) / (y2 - y1), H = Math.min(t[3], stop || 1e9), st = 5, bend = 20, r = Math.tan(Math.abs(d) / 2) * bend * .35, y;
      for (y = 0; y < H; y += st) {
        var h = Math.min(st + 2, H - y), v = y + st / 2, k = smooth((v - y1 + bend) / (2 * bend)), a = a0 + d * k, up = v < y1, l = up ? l0 : l1, q = (v - y1) * l, e = up ? a0 : a1;
        var w = Math.exp(-Math.pow((v - y1) / bend, 2)), bis = a0 + d / 2 + (d > 0 ? Math.PI / 2 : -Math.PI / 2); // 關節往內側收一點，外側才圓
        c.save(); c.translate(B[0] + Math.cos(e) * q + Math.cos(bis) * r * w * u, B[1] + Math.sin(e) * q + Math.sin(bis) * r * w * u); c.rotate(a - Math.PI / 2);
        c.scale(m * u * wide, 1); c.drawImage(im, t[0], t[1] + y, t[2], h, -t[4], -st / 2 * l - .3, t[2], h * Math.max(l, u * .5) + .6); c.restore();
      }
    }
    function pt(q) { return [X(q), Y(q)]; }
    function leg(l) {
      var far = !back && Z([0, 0, l.side]) < -.6, A = l.ank, fx = Math.cos(l.a), fy = Math.sin(l.a), t = T[far ? 'legD' : 'leg'];
      var top = [pt(l.hip), pt(l.knee), pt(A)], side = Math.abs(ct) > .5, a, sx;
      strip(far ? 'legD' : 'leg', top[0], top[1], top[2], t[5], t[5] + THIGH * 500 * .98, t[7], .92);
      if (side) { // 靴子：腳尖的方向在畫面上的斜度，加上腳掌抬起的角度
        var h = pt(A), e = pt([A[0] + .1 * fx, A[1] + .1 * fy, A[2]]), dx = (e[0] - h[0]) * m; a = Math.atan2(e[1] - h[1], Math.max(dx, .02 * S)) ;
        a = l.a * -1 + (a + l.a) * .45; put(far ? 'bootD' : 'boot', h[0], h[1], a * m, mix(.86, 1, Math.abs(ct)));
      } else put('bootF', X(A), Y(A), 0, back ? .9 : 1, 1 + (back ? -.25 : .18) * Math.sin(l.a) * (l.a < 0 ? 1 : -1));
    }
    function basket(H) { put('bucket', X(H), Y(H) - .004 * S, P.swing * (Math.abs(ct) > .3 ? m : .3), .86, .86, 0, PARTS.girl); }
    function arm(a) {
      var far = !back && Z([0, 0, a.side]) < -.6, n = far ? 'armD' : 'arm', t = T[n], s = pt(a.sh), e = pt(a.el), h = pt(a.ha), w = a.side < 0 ? o.wave || 0 : 0;
      if (a.side > 0) basket(a.ha);
      var up = w > .35; strip(n, s, e, up ? [e[0] + (e[0] - s[0]) * .5, e[1] + (e[1] - s[1]) * .5] : h, t[5], t[7], t[9], .92, up ? t[7] + 8 : 0);
      if (up) { // 揮手：換成張開手掌的那隻手
        var q = T.wave, base = Math.atan2(q[7] - q[5], (q[6] - q[4]) * m), now = Math.atan2(h[1] - e[1], h[0] - e[0]); put('wave', e[0], e[1], now - base);
      }
    }
    function torso(n0, thin) {
      var t = T[n0], n = P.neck, b = P.base, x0 = X(n), y0 = Y(n), x1 = X(b), y1 = Y(b), a = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2;
      put(n0, x0, y0, a - (Math.atan2(t[7] - t[5], (t[6] - t[4]) * m) - Math.PI / 2), mix(thin, 1, Math.abs(sn)), Math.hypot(x1 - x0, y1 - y0) / (Math.hypot(t[6] - t[4], t[7] - t[5]) * u));
    }
    function head() {
      var n = P.neck, x = X(n), y = Y(n) + .008 * S, a = (.035 * P.g.run + P.step * .012) * m, hx;
      function tail(x, y, r) { put('tail', x, y, (P.pony * .10 + .32 * P.g.run + r) * m); }
      if (back) { put('headB', x, y, a); if (T.tail) tail(x, y - .075 * S, -.55); return; }
      if (T.tail) { hx = -(T.head[4] - TAIL[0]) * u * m; tail(x + hx, y - TAIL[1] * u, 0); }
      put('head', x, y, a);
    }
    P.leg.forEach(function (l) { add(-.2 + Z([0, 0, l.hip[2] - P.base[2]]) + Z([l.ank[0], 0, 0]) * .2, function () { leg(l); }); });
    add(-9, function () { torso('pelvis', .56); }); add(0, function () { torso(back ? 'torsoB' : 'torso', .78); }); add(.05, head);
    P.arm.forEach(function (a) { var z = Z([(a.el[0] + a.ha[0]) / 2 - P.chest[0], 0, (a.sh[2] + a.ha[2]) / 2 - P.chest[2]]); add(z > (back ? -.02 : 0) || o.wave > .35 && a.side < 0 ? .04 + z * .01 : -.6 + z, function () { arm(a); }); });
    list.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { x[1](); });
    return true;
  }
  root.Figure = { draw: draw, load: sheet, gait: gait, pose: pose, K: K };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Figure;
})(typeof window !== 'undefined' ? window : globalThis);
