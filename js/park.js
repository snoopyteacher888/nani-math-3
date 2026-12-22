/* 樂園平面圖：每個單元是一個區域，區域裡住一隻小動物。
   玩關卡得到的星星＝糧食（js/common.js saveResult），在區域面板餵小動物。
   規則（區域、糧食、飽足度、每天變餓）在 js/parkcore.js。 */
(function () {
  'use strict';
  var App = window.App, P = window.ParkCore, $ = App.$, esc = App.esc;
  /* 底圖 images/park/bg.webp 是 1600×1000 的橫式立體鳥瞰圖（畫圖說明：docs/codex-park-map.md）。
     LAWNS：底圖上 13 塊草地 [中心x, 中心y, 寬, 高]，從入口附近往裡面排；第 i 區的設施圖 tXX 蓋在第 i 塊草地上。 */
  var MW = 1600, MH = 1000;
  var LAWNS = [[290, 655, 290, 120], [1300, 690, 360, 150], [225, 395, 330, 170], [1245, 520, 280, 100], [481, 526, 170, 75], [1480, 455, 160, 75],
    [530, 391, 150, 75], [1270, 378, 150, 70], [790, 268, 120, 55], [466, 264, 150, 75], [1420, 251, 180, 80], [283, 191, 224, 105], [1215, 192, 224, 105]];
  var COLORS = ['#FFD9A8', '#CDE8B0', '#BFE0F2', '#F6C9D4', '#E2D4F4', '#FFF0A6', '#C9EDE3', '#F9D1B8', '#D6E4C2', '#CFD8F7', '#F4DDB0', '#E9C9E6'];
  /* 還沒有圖的時候：灰色剪影（圓頭圓身的小動物） */
  var ZONES = P.zones(App.UNITS), byId = {};
  ZONES.forEach(function (z) { byId[z.id] = z; });
  /* 區域比草地少（例如下學期）：先用大草地，不要讓最大的草地空著；順序照原本（靠近門口的先） */
  var LAWN_PRIO = [0, 1, 2, 3, 11, 12, 4, 5, 9, 10, 6, 7, 8];
  var NREG = ZONES.filter(function (z) { return !z.boss; }).length;
  var USE = LAWN_PRIO.slice(0, Math.min(NREG, LAWN_PRIO.length)).sort(function (a, b) { return a - b; });
  function slot(i) { return i < USE.length ? USE[i] : i; }
  function bossImg(z) { return 'images/park/boss' + bossNo(z) + '.webp'; } // Codex 畫好前先用 .svg
  function bossErr(z) { return "this.onerror=null;this.src='images/park/boss" + bossNo(z) + ".svg'"; }
  function img(z, kind) { return 'images/animals/' + z.animal + '-' + kind + '.webp'; }
  function imgTag(z, kind, cls) { return '<img class="' + cls + '" src="' + img(z, kind) + '" alt="" onerror="this.remove()">'; }
  function unitOf(z) { return App.UNITS.filter(function (u) { return String(u.id) === z.id; })[0]; }
  function zoneStars(z) { var t = 0; unitOf(z).stages.forEach(function (s) { t += App.stageStars(s); }); return t; }
  function now() { return Date.now(); }
  /* 區域名稱只寫單元名稱，不寫第幾單元（出版社改單元順序也不用改） */
  function title(z) { return z.name; }


  /* ---------- 飼養員在樂園裡走路 ----------
     ROADS：底圖上的步道（地圖座標 1600×1000），點和點之間連線就是可以走的路。
     STOPS：第 i 塊草地前面，飼養員停下來的地方 [接到哪個路口, x, y]。
     點一個區域：飼養員從現在的位置（一開始在門口，玩完遊戲就在剛剛那一區）沿著步道走過去，走到了才打開那一區。 */
  var ROADS = { pl: [610, 965], pr: [990, 965], gate: [800, 955], arch: [800, 800], gl: [640, 785], gr: [960, 785], l1: [480, 760], l2: [405, 700], l3: [440, 625], lj: [560, 575], l4: [600, 505], x: [800, 560], fs: [800, 490], fw: [635, 425], fn: [800, 315], fe: [965, 425], l5: [450, 470], l6: [430, 400], l7: [470, 320], l8: [560, 290], nw: [650, 225], l9: [560, 180], l10: [430, 205], r1: [1060, 760], r2: [1100, 690], r3: [1100, 610], r4: [1110, 520], r5: [1150, 455], b2: [1047, 372], r6: [1120, 355], r7: [1210, 320], r8: [1300, 275], r9: [1450, 350], r10: [1350, 410], ub: [900, 212], t1: [1000, 205], t2: [1045, 165], c: [805, 690], fnw: [690, 345], fne: [910, 345] };
  var PATHS = 'gate-pl gate-pr gate-arch arch-gl arch-gr gl-l1 l1-l2 l2-l3 l3-lj lj-l4 l4-fw x-fs fs-fw fs-fe lj-l5 l5-l6 l6-l7 l7-l8 l8-nw nw-fn nw-l9 l9-l10 l10-l7 gr-r1 r1-r2 r2-r3 r3-r4 r4-r5 r5-r6 fe-b2 b2-r6 r6-r7 r7-r8 r8-r9 r10-r5 fn-ub ub-t1 t1-t2 arch-c c-x fw-fnw fnw-fn fe-fne fne-fn r9-r10'.split(' ').map(function (e) { return e.split('-'); });
  var STOPS = [['l2', 385, 668], ['r2', 1165, 680], ['l6', 385, 425], ['r4', 1165, 530], ['lj', 520, 565], ['r9', 1420, 410], ['l7', 505, 385], ['r7', 1245, 345], ['fn', 875, 305], ['l7', 505, 304], ['r8', 1330, 290], ['l10', 407, 209], ['t2', 1090, 185]];
  var ADJ = {};
  PATHS.forEach(function (e) {
    var a = ROADS[e[0]], b = ROADS[e[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    (ADJ[e[0]] = ADJ[e[0]] || []).push([e[1], d]); (ADJ[e[1]] = ADJ[e[1]] || []).push([e[0], d]);
  });
  function route(from, to) { // 最短的步道（Dijkstra）
    var dist = {}, prev = {}, left = Object.keys(ROADS);
    left.forEach(function (k) { dist[k] = Infinity; }); dist[from] = 0;
    while (left.length) {
      left.sort(function (a, b) { return dist[a] - dist[b]; });
      var u = left.shift(); if (u === to || dist[u] === Infinity) break;
      (ADJ[u] || []).forEach(function (n) { if (dist[u] + n[1] < dist[n[0]]) { dist[n[0]] = dist[u] + n[1]; prev[n[0]] = u; } });
    }
    var out = [to]; while (out[0] !== from && prev[out[0]]) out.unshift(prev[out[0]]);
    return out[0] === from ? out : [from, to];
  }
  function nearest(x, y) { var best = 'gate', bd = Infinity; for (var k in ROADS) { var d = Math.hypot(ROADS[k][0] - x, ROADS[k][1] - y); if (d < bd) { bd = d; best = k; } } return best; }
  /* 兩座城堡位於最深處的瀑布兩側，複習設施留在下方草坪。 */
  var BOSS = [[605, 174, 212], [1005, 174, 212]];
  var BOSS_STOPS = [['nw', 663, 228], ['t1', 968, 228]];
  function bossNo(z) { return +z.id.replace('boss', '') || 1; }
  function stopOf(zid) { var z = byId[zid]; if (z && z.boss) return BOSS_STOPS[(bossNo(z) - 1) % 2]; var i = ZONES.indexOf(z); return STOPS[slot(i < 0 ? 0 : i) % STOPS.length]; }
  var W = { x: 800, y: 905, node: 'gate', left: false, anim: null };
  var INSTANT = /[?&](debug|nowalk)/.test(location.search) && !/[?&]walk/.test(location.search); // 測試網址不走路，直接打開

  /* 設施圖的位置：設施底下的草地平台中心（圖高 78% 的地方）對準草地中心；越下面（越近）畫在越前面 */
  function bossBox(z) { var b = BOSS[(bossNo(z) - 1) % 2], w = b[2], h = w * .75; return [b[0] - w / 2, b[1] - h, w, h]; }
  function boxOf(z, i) { return z.boss ? bossBox(z) : tileBox(LAWNS[slot(i) % LAWNS.length]); }
  function tileBox(l) { var w = Math.max(158, Math.min(252, l[2] * .78)), h = w * .75; return [l[0] - w / 2, l[1] - h * .74, w, h]; }

  /* 一區所有關卡都拿到星星 ＝ 過關 */
  function zoneDone(z) { var u = unitOf(z), ss = u ? u.stages.filter(function (s) { return s.mode !== 'nine'; }) : []; return ss.length > 0 && ss.every(function (s) { return App.stageStars(s) > 0; }); }
  function playable(z) { var u = unitOf(z); return !!u && u.stages.some(function (s) { return s.mode !== 'nine'; }); } // 九九乘法每天練，不算「下一關」
  var lastStars = null; // 上次在地圖上看到的星星（過關回來要放彩帶）
  function renderPark() {
    var box = $('park'); if (!box) return;
    var t = now(), html = '', order = ZONES.map(function (z, i) { return i; }), dn = 0;
    var next = ZONES.filter(function (z) { return playable(z) && !zoneDone(z); })[0], nextId = next ? next.id : null;
    var starsNow = {}, burst = [];
    ZONES.forEach(function (z) { starsNow[z.id] = zoneStars(z); });
    if (!App.curZone) {
      if (lastStars) ZONES.forEach(function (z) { if (starsNow[z.id] > (lastStars[z.id] || 0)) burst.push(z.id); });
      lastStars = starsNow;
    }
    function fx(z) { // 動畫用：落下順序、下一關、過關的星星
      var c = (z.id === nextId ? ' z-next' : '');
      return { cls: c, style: '--d:' + (dn++ * .04).toFixed(2) + 's;', spark: zoneDone(z) ? '<span class="zspark" style="--sd:' + (Math.random() * 6).toFixed(1) + 's" aria-hidden="true">✨</span>' : '' };
    }
    order.sort(function (a, b) { var A = boxOf(ZONES[a], a), B = boxOf(ZONES[b], b); return A[1] + A[3] - B[1] - B[3]; });
    order.forEach(function (i) {
      var z = ZONES[i], bx = boxOf(z, i);
      if (z.boss) {
        var f0 = fx(z);
        html += '<a class="zone zone-boss' + f0.cls + '" role="button" tabindex="0" data-zone="' + esc(z.id) + '" style="' + f0.style + 'left:' + (bx[0] / MW * 100) + '%;top:' + (bx[1] / MH * 100) + '%;width:' + (bx[2] / MW * 100) + '%;height:' + (bx[3] / MH * 100) + '%">' +
          '<img class="ztile" src="' + bossImg(z) + '" alt="" onerror="' + bossErr(z) + '">' +
          f0.spark + '<span class="zlabel"><span class="zname">' + esc(z.name) + '</span><span class="zrow"><span class="zstar">⭐ ' + zoneStars(z) + '</span></span></span></a>';
        return;
      }
      var full = P.fullness(App.store.park, z.id, t), food = P.zone(App.store.park, z.id).food, mood = P.mood(full);
      var badge = mood === 'happy' ? '<span class="zb happy">吃飽了 ♥</span>' : food > 0 ? '<span class="zb food">有 ' + food + ' 份糧食</span>' : '';
      var f1 = fx(z);
      html += '<a class="zone' + f1.cls + '" role="button" tabindex="0" data-zone="' + esc(z.id) + '" style="' + f1.style + 'left:' + (bx[0] / MW * 100) + '%;top:' + (bx[1] / MH * 100) + '%;width:' + (bx[2] / MW * 100) + '%;height:' + (bx[3] / MH * 100) + '%;--zc:' + COLORS[i % COLORS.length] + '">' +
        '<img class="ztile" src="images/park/t' + z.animal.slice(1) + '.webp" alt="" onload="this.parentNode.classList.add(\'tiled\')" onerror="this.remove()">' +
        (P.found(App.store.park, z.id) ? imgTag(z, mood, 'zani') : '') + f1.spark + '<span class="zlabel"><span class="zname">' + esc(title(z)) + '</span><span class="zrow"><span class="zstar">⭐ ' + zoneStars(z) + '</span>' + badge + '</span></span></a>';
    });
    /* 沒用到的草地：放裝飾用的設施（不能點），地圖才不會空空的 */
    var spare = []; for (var k = NREG + 1; k <= LAWNS.length; k++) spare.push(k);
    LAWNS.forEach(function (l, li) {
      if (USE.indexOf(li) >= 0 || !spare.length) return;
      var n = spare.shift(), b = tileBox(l);
      html = '<div class="zone-deco" aria-hidden="true" style="--d:' + (li * .04).toFixed(2) + 's;left:' + (b[0] / MW * 100) + '%;top:' + (b[1] / MH * 100) + '%;width:' + (b[2] / MW * 100) + '%;height:' + (b[3] / MH * 100) + '%"><img class="ztile" src="images/park/t' + (n < 10 ? '0' : '') + n + '.webp" alt="" onerror="this.remove()"></div>' + html;
    });
    var first = !box.firstChild, sl = box.scrollLeft, st = box.scrollTop;
    box.innerHTML = '<div class="park-in' + (first ? ' enter' : '') + '"><img class="park-art" src="images/park/bg.webp" alt="" draggable="false">' + html + petsHTML() +
      '<div class="walker" id="walker" aria-hidden="true"><div class="wk-flip">' + App.keeperImg(App.keeperOf(), '', 'data-keeper') + '</div></div></div>';
    fit(); placeWalker(); placePets();
    if (first) setTimeout(function () { fit(); box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = (box.scrollHeight - box.clientHeight) / 2; }, 0);
    else { box.scrollLeft = sl; box.scrollTop = st; }
    if (first) setTimeout(function () { var pin = box.firstChild; if (pin) pin.classList.remove('enter'); }, 1600);
    if (burst.length) celebrate(burst[0], nextId);
  }
  /* 過關回到地圖：剛過關的設施冒星星和彩帶，再把鏡頭慢慢移到下一關 */
  function celebrate(zid, nextId) {
    var box = $('park'), el = box.querySelector('[data-zone="' + zid + '"]'); if (!el) return;
    var cols = ['#E0503A', '#F2C230', '#2F6FB5', '#3E9B5F', '#F08CC0'], h = '<b>⭐</b>';
    for (var i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 2, r = 6 + Math.random() * 5; h += '<i style="--c:' + cols[i % 5] + ';--x:' + (Math.cos(a) * r).toFixed(1) + 'cqw;--y:' + (Math.sin(a) * r - 2).toFixed(1) + 'cqw;animation-delay:' + (Math.random() * .12).toFixed(2) + 's"></i>'; }
    var b = document.createElement('span'); b.className = 'zburst'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = h; el.appendChild(b);
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    center(el, calm); App.SFX.chime();
    setTimeout(function () { if (b.parentNode) b.remove(); var n = nextId && box.querySelector('[data-zone="' + nextId + '"]'); if (n && nextId !== zid) center(n, calm); }, 900);
  }
  function center(el, calm) {
    var box = $('park'), pin = box.firstChild, k = pin.clientWidth / MW, z = byId[el.dataset.zone], i = ZONES.indexOf(z), bx = boxOf(z, i);
    var x = (bx[0] + bx[2] / 2) * k - box.clientWidth / 2, y = (bx[1] + bx[3] / 2) * k - box.clientHeight / 2;
    if (box.scrollTo) box.scrollTo({ left: x, top: y, behavior: calm ? 'auto' : 'smooth' }); else { box.scrollLeft = x; box.scrollTop = y; }
  }
  /* 地圖填滿整個畫面：放大到蓋滿 .park（比例不變），多的部分拖曳或滑動看 */
  function fit() {
    var box = $('park'), pin = box && box.firstChild; if (!pin || !box.clientWidth) return;
    var w = Math.max(box.clientWidth, box.clientHeight * MW / MH, 820);
    pin.style.width = Math.round(w) + 'px';
  }
  function placeWalker() {
    var w = $('walker'); if (!w) return;
    w.style.left = (W.x / MW * 100) + '%'; w.style.top = (W.y / MH * 100) + '%';
    w.classList.toggle('left', W.left); w.classList.toggle('walking', !!W.anim);
  }
  /* 鏡頭跟著飼養員 */
  function follow(snap) {
    var box = $('park'), pin = box.firstChild; if (!pin) return;
    var k = pin.clientWidth / MW, tx = W.x * k - box.clientWidth / 2, ty = (W.y - 60) * k - box.clientHeight / 2;
    if (snap) { box.scrollLeft = tx; box.scrollTop = ty; return; }
    box.scrollLeft += (tx - box.scrollLeft) * .12; box.scrollTop += (ty - box.scrollTop) * .12;
  }
  function walkTo(zid) {
    var st = stopOf(zid), pts = [[W.x, W.y]], start = W.node || nearest(W.x, W.y);
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (W.at === zid && !W.anim) { if (INSTANT || calm || !walk3d(zid, [[W.x, W.y]], function () { openZone(zid); })) openZone(zid); return; }
    if (W.anim) { cancelAnimationFrame(W.anim.raf); start = nearest(W.x, W.y); }
    route(start, st[0]).forEach(function (k) { pts.push(ROADS[k]); });
    pts.push([st[1], st[2]]);
    pts = pts.filter(function (p, i) { return !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 2; });
    W.at = null; W.node = null;
    var arrive = function () { W.anim = null; W.x = st[1]; W.y = st[2]; W.at = zid; W.node = st[0]; placeWalker(); openZone(zid); };
    if (INSTANT || pts.length < 2 || calm) { arrive(); follow(true); return; }
    if (walk3d(zid, pts, function () { arrive(); follow(true); })) return; // 走進樂園（2.5D 真人視角）
    var lens = [], total = 0;
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
    var speed = Math.max(380, total / 3.2), t0 = null; // 最久大約 3 秒
    W.anim = { zid: zid, raf: 0 };
    var step = function (ts) {
      if (t0 === null) t0 = ts;
      var go = (ts - t0) / 1000 * speed;
      if (go >= total) { arrive(); return; }
      for (var j = 0; j < lens.length && go > lens[j]; j++) go -= lens[j];
      var a = pts[j], b = pts[j + 1], f = go / lens[j];
      if (Math.abs(b[0] - a[0]) > 3) W.left = b[0] < a[0];
      W.x = a[0] + (b[0] - a[0]) * f; W.y = a[1] + (b[1] - a[1]) * f;
      placeWalker(); follow();
      W.anim.raf = requestAnimationFrame(step);
    };
    placeWalker();
    W.anim.raf = requestAnimationFrame(step);
  }

  /* ---------- 區域面板 ---------- */
  var feeding = null;
  function drawPanel(z, kind) {
    var t = now(), full = P.fullness(App.store.park, z.id, t), food = P.zone(App.store.park, z.id).food, bar = '';
    for (var i = 0; i < P.FULL; i++) bar += '<span' + (i < full ? ' class="on"' : '') + '></span>';
    $('zone-bar').innerHTML = bar;
    $('zone-bar').setAttribute('aria-label', '飽足度 ' + full + ' / ' + P.FULL);
    $('zone-food').textContent = '糧食 ' + food + ' 份・飽足度 ' + full + ' / ' + P.FULL;
    var ani = $('zone-ani'), got = P.found(App.store.park, z.id);
    $('ov-zone').classList.toggle('boss', !!z.boss);
    if (z.boss) { /* 魔王大富翁：沒有動物，顯示城堡 */
      ['zone-bar', 'zone-food', 'zone-feed'].forEach(function (id) { $(id).hidden = true; });
      $('ov-zone').classList.remove('secret'); ani.hidden = false;
      ani.onerror = function () { ani.onerror = null; ani.src = 'images/park/boss' + bossNo(z) + '.svg'; }; ani.src = bossImg(z);
      $('zone-hint').textContent = '魔王關！' + unitOf(z).members.map(function (m) { return m.name; }).join('、') + '的題目一起出。打倒魔王，這幾區的小動物都能拿到糧食！';
      return;
    }
    ani.hidden = false;
    ['zone-bar', 'zone-food', 'zone-feed'].forEach(function (id) { $(id).hidden = !got; });
    $('ov-zone').classList.toggle('secret', !got);
    if (!got) { /* 隱藏版動物：還沒拿到這區的飼料，只看得到設施 */
      ani.onerror = null; ani.src = 'images/park/t' + z.animal.slice(1) + '.webp';
      $('zone-hint').textContent = '這裡住著一隻隱藏版動物！玩下面的關卡拿到飼料，牠就會出來。';
      return;
    }
    /* 還沒有動物圖：改放這一區的設施圖；再沒有就不放 */
    ani.onerror = function () { ani.onerror = function () { ani.hidden = true; }; ani.src = 'images/park/t' + z.animal.slice(1) + '.webp'; };
    var want = img(z, kind || P.mood(full));
    if (ani.getAttribute('src') !== want) ani.src = want;
    var fb = $('zone-feed'), canFeed = food > 0 && full < P.FULL && !feeding;
    fb.disabled = !canFeed;
    $('zone-hint').textContent = full >= P.FULL ? '牠吃飽了！過一兩天會再肚子餓。' : food > 0 ? '' : '去玩下面的關卡拿糧食';
  }
  function openZone(zid) {
    var z = byId[zid]; if (!z) return;
    App.curZone = zid;
    if (W.at !== zid && !W.anim) { var st = stopOf(zid); W.x = st[1]; W.y = st[2]; W.at = zid; W.node = st[0]; placeWalker(); }
    $('zone-name').textContent = title(z);
    $('zone-say').innerHTML = App.sayBtn(title(z) + '。玩下面的關卡拿糧食，再按「餵牠吃」。');
    $('zone-stages').innerHTML = unitOf(z).stages.map(App.cardHTML).join('');
    var isNew = !z.boss && P.takeNew(App.store.park, z.id);
    $('zone-new').hidden = !isNew;
    if (isNew) { App.save(); setTimeout(function () { App.SFX.win(); }, 300); }
    drawPanel(z);
    App.show('ov-zone');
    $('ov-zone').scrollTop = 0;
  }
  function closeZone() {
    var zid = App.curZone; App.curZone = null; App.hide('ov-zone');
    if (zid && !INSTANT && !matchMedia('(prefers-reduced-motion: reduce)').matches && exit3d(zid, renderPark)) return;
    renderPark();
  }

  /* =====================================================
   * 走進樂園：2.5D 真人視角（分鏡：倒下 → 沿步道走 → 穿進設施 → 亮一下開面板；返回倒著播）
   * 底圖平放在 3D 地面上（CSS perspective），設施圖用 JS 算出投影位置，站著（看板）畫在上面。
   * ===================================================== */
  var W3 = null;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpPose(A, B, t) { var o = {}; for (var k in A) o[k] = lerp(A[k], B[k], t); return o; }
  function head(dx, dy) { return -90 - Math.atan2(dy, dx) * 180 / Math.PI; } // 讓前進方向朝畫面上方
  function near(a, ref) { while (a - ref > 180) a -= 360; while (a - ref < -180) a += 360; return a; }
  function build3d() {
    var box = $('park'), r = box.getBoundingClientRect(), pin = box.firstChild; if (!pin || !r.width) return null;
    var V = { w: r.width, h: r.height, D: Math.max(r.height * .8, 420) };
    var ov = document.createElement('div'); ov.className = 'w3'; ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;perspective:' + V.D + 'px;perspective-origin:50% 50%';
    var plane = document.createElement('div'); plane.className = 'w3-plane';
    plane.innerHTML = '<img src="images/park/bg.webp" alt="" draggable="false">'; ov.appendChild(plane);
    var sprites = [];
    pin.querySelectorAll('.zone, .zone-deco').forEach(function (el) {
      var im = el.querySelector('.ztile'); if (!im) return;
      var x = parseFloat(el.style.left) * MW / 100, y = parseFloat(el.style.top) * MH / 100, w = parseFloat(el.style.width) * MW / 100, h = parseFloat(el.style.height) * MH / 100;
      var d = document.createElement('div'); d.className = 'w3-sp'; d.style.width = w + 'px'; d.style.height = h + 'px';
      d.innerHTML = '<img src="' + im.getAttribute('src') + '" alt="">';
      ov.appendChild(d); sprites.push({ el: d, x: x + w / 2, y: y + h, w: w, h: h, zid: el.dataset.zone || '' });
    });
    var fog = document.createElement('div'); fog.className = 'w3-fog'; ov.appendChild(fog);
    var flash = document.createElement('div'); flash.className = 'w3-flash'; ov.appendChild(flash);
    var hint = document.createElement('div'); hint.className = 'w3-skip'; hint.textContent = '點一下畫面可以跳過'; ov.appendChild(hint);
    document.body.appendChild(ov);
    return { ov: ov, plane: plane, sprites: sprites, flash: flash, V: V, label: null };
  }
  function draw3d(S, p) { // p: 鏡頭 {px, py, a, th, s, cy}
    var V = S.V, cx = V.w / 2, ox = V.w / 2, oy = V.h / 2;
    S.plane.style.transform = 'translate(' + cx + 'px,' + p.cy + 'px) rotateX(' + p.a + 'deg) rotateZ(' + p.th + 'deg) scale(' + p.s + ') translate(' + (-p.px) + 'px,' + (-p.py) + 'px)';
    var ca = Math.cos(p.a * Math.PI / 180), sa = Math.sin(p.a * Math.PI / 180), ct = Math.cos(p.th * Math.PI / 180), st = Math.sin(p.th * Math.PI / 180), list = [];
    S.sprites.forEach(function (o) {
      var u = (o.x - p.px) * p.s, v = (o.y - p.py) * p.s, x1 = u * ct - v * st, y1 = u * st + v * ct;
      var X = cx + x1, Y = p.cy + y1 * ca, Z = y1 * sa, k = V.D / (V.D - Z);
      if (V.D - Z < V.D * .12) { o.el.style.display = 'none'; return; }
      var f = p.s * k, sx = ox + (X - ox) * k, sy = oy + (Y - oy) * k;
      if (sx + o.w * f / 2 < -50 || sx - o.w * f / 2 > V.w + 50 || sy < -50 || sy - o.h * f > V.h + 50) { o.el.style.display = 'none'; return; }
      o.el.style.display = ''; o.el.style.transform = 'translate(' + (sx - o.w * f / 2) + 'px,' + (sy - o.h * f) + 'px) scale(' + f + ')'; o.Z = Z; list.push(o);
    });
    list.sort(function (a, b) { return a.Z - b.Z; }).forEach(function (o, i) { o.el.style.zIndex = 2 + i; });
  }
  function birdPose(S, cxm, cym) {
    var box = $('park'), pin = box.firstChild, k = pin.clientWidth / MW;
    if (cxm === undefined) { cxm = (box.scrollLeft + S.V.w / 2) / k; cym = (box.scrollTop + S.V.h / 2) / k; }
    return { px: cxm, py: cym, a: 0, th: 0, s: k, cy: S.V.h / 2 };
  }
  function walkPose(S, x, y, th) { return { px: x, py: y, a: 64, th: th, s: S.V.w / 300, cy: S.V.h * .82 }; }
  function closePose(S, zid, th) {
    var z = byId[zid], bx = boxOf(z, ZONES.indexOf(z));
    return { px: bx[0] + bx[2] / 2, py: bx[1] + bx[3], a: 56, th: th, s: S.V.h * 1.15 / bx[3], cy: S.V.h * 1.04 };
  }
  function faceOf(zid, x, y) { var z = byId[zid], bx = boxOf(z, ZONES.indexOf(z)); return head(bx[0] + bx[2] / 2 - x, bx[1] + bx[3] * .8 - y); }
  function run3d(S, segs, done) { // segs: [{dur, f(t)}]；點一下跳到最後
    var i = 0, t0 = null, over = false;
    function finish() { if (over) return; over = true; cancelAnimationFrame(S.raf); done(); }
    S.ov.addEventListener('pointerdown', function (e) { e.preventDefault(); segs[segs.length - 1].f(1); finish(); });
    function frame(ts) {
      if (over) return;
      if (t0 === null) t0 = ts;
      var t = (ts - t0) / 1000;
      while (i < segs.length && t >= segs[i].dur) { segs[i].f(1); t -= segs[i].dur; t0 += segs[i].dur * 1000; i++; }
      if (i >= segs.length) { finish(); return; }
      segs[i].f(t / segs[i].dur);
      S.raf = requestAnimationFrame(frame);
    }
    S.raf = requestAnimationFrame(frame);
  }
  function walk3d(zid, pts, arrive) {
    if (W3) return true;
    var S = build3d(); if (!S) return false; W3 = S;
    pts = pts.slice();
    while (pts.length >= 3) { // 一開始先往回走一小段（走回路口）：直接切過去，鏡頭才不會先轉向後面
      var ax = pts[1][0] - pts[0][0], ay = pts[1][1] - pts[0][1], bx2 = pts[2][0] - pts[1][0], by2 = pts[2][1] - pts[1][1];
      if ((ax * bx2 + ay * by2) < 0 && Math.hypot(ax, ay) < 120) pts.splice(1, 1); else break;
    }
    var lens = [], total = 0, i;
    for (i = 1; i < pts.length; i++) { lens.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); total += lens[i - 1]; }
    function at(d) { // 步道上走了 d 的位置
      d = clamp(d, 0, total); for (var j = 0; j < lens.length && d > lens[j]; j++) d -= lens[j];
      if (j >= lens.length) return pts[pts.length - 1].slice();
      var a = pts[j], b = pts[j + 1], f = lens[j] ? d / lens[j] : 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    function dirAt(d) { var a = at(d - 25), b = at(d + 70); return Math.hypot(b[0] - a[0], b[1] - a[1]) > 1 ? head(b[0] - a[0], b[1] - a[1]) : null; }
    var end = pts[pts.length - 1], face = faceOf(zid, end[0], end[1]);
    var h0 = dirAt(0); if (h0 === null) h0 = face; h0 = near(h0, 0);
    var bird = birdPose(S), start = walkPose(S, pts[0][0], pts[0][1], h0), last = h0, stepT = 0;
    var walkDur = total > 1 ? clamp(.55 + total / 900, .7, 1.4) : .25;
    var hEnd = h0, segs = [
      { dur: .4, f: function (t) { draw3d(S, lerpPose(bird, start, ease(t))); } },
      { dur: walkDur, f: function (t) {
          var d = total * ease(t), q = at(d), h = dirAt(d); h = h === null ? last : near(h, last); last = lerp(last, h, .25); hEnd = last;
          var p = walkPose(S, q[0], q[1], last); p.cy += Math.sin(t * walkDur * Math.PI * 2 * 2.6) * S.V.h * .007; draw3d(S, p);
          if (total > 1 && t * walkDur - stepT > .3) { stepT = t * walkDur; App.SFX.step(); }
        } },
      { dur: .45, f: function (t) {
          var A = walkPose(S, end[0], end[1], hEnd), B = closePose(S, zid, near(face, hEnd)); B.th = lerp(hEnd, near(face, hEnd), 1);
          A.th = hEnd; draw3d(S, lerpPose(A, B, ease(t))); if (t >= 1 && !S.chimed) { S.chimed = 1; App.SFX.chime(); }
        } },
      { dur: .2, f: function (t) { S.flash.style.opacity = t; } }
    ];
    App.SFX.whoosh(false);
    run3d(S, segs, function () {
      S.flash.style.opacity = 1; arrive();
      S.ov.style.transition = 'opacity .3s'; S.ov.style.pointerEvents = 'none';
      requestAnimationFrame(function () { S.ov.style.opacity = 0; });
      setTimeout(function () { S.ov.remove(); if (W3 === S) W3 = null; }, 350);
    });
    return true;
  }
  function exit3d(zid, after) {
    if (W3) return false;
    var st = stopOf(zid), S = build3d(); if (!S) return false; W3 = S;
    var face = faceOf(zid, st[1], st[2]), from = closePose(S, zid, face), k = $('park').firstChild.clientWidth / MW;
    var mid = walkPose(S, st[1], st[2], face), to = birdPose(S, st[1], st[2] - 60);
    S.flash.style.opacity = 1; draw3d(S, from); App.SFX.whoosh(true);
    run3d(S, [
      { dur: .15, f: function (t) { S.flash.style.opacity = 1 - t; } },
      { dur: .3, f: function (t) { draw3d(S, lerpPose(from, mid, ease(t))); } },
      { dur: .4, f: function (t) { var p = lerpPose(mid, to, ease(t)); p.th = lerp(face, 0, ease(t)); draw3d(S, p); } }
    ], function () {
      after(); follow(true);
      S.ov.remove(); if (W3 === S) W3 = null;
    });
    return true;
  }
  function feed() {
    var z = byId[App.curZone]; if (!z || feeding) return;
    var r = P.feed(App.store.park, z.id, now());
    if (!r.ok) { drawPanel(z); return; }
    App.save();
    App.SFX.good(); App.speak('好好吃！');
    feeding = setTimeout(function () {
      feeding = null;
      if (r.full >= P.FULL) { App.SFX.win(); App.speak('吃飽了，好開心！'); }
      if (App.curZone === z.id) drawPanel(z);
    }, 1000);
    drawPanel(z, 'eating');
    var ani = $('zone-ani'); ani.classList.remove('munch'); void ani.offsetWidth; ani.classList.add('munch');
  }

  /* 用滑鼠拖曳地圖（手機、平板本來就能用手指滑） */
  var drag = null, dragged = false;
  $('park').addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, sl: this.scrollLeft, st: this.scrollTop }; dragged = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    dragged = true; $('park').classList.add('dragging');
    $('park').scrollLeft = drag.sl - dx; $('park').scrollTop = drag.st - dy;
  });
  window.addEventListener('pointerup', function () { drag = null; $('park').classList.remove('dragging'); });
  $('park').addEventListener('click', function (e) {
    if (dragged) { dragged = false; return; } // 剛剛是在拖地圖，不算點
    var a = e.target.closest('[data-zone]'); if (a) { App.SFX.pop(); a.classList.remove('z-tap'); void a.offsetWidth; a.classList.add('z-tap'); setTimeout(function () { a.classList.remove('z-tap'); }, 340); walkTo(a.dataset.zone); }
  });
  $('park').addEventListener('keydown', function (e) {
    var a = e.target.closest('[data-zone]'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); walkTo(a.dataset.zone); }
  });
  window.addEventListener('resize', function () { fit(); });
  $('zone-back').onclick = closeZone;
  /* 點白色面板外面（地圖那一圈）也能回樂園 */
  $('ov-zone').addEventListener('click', function (e) { if (e.target === this) closeZone(); });
  $('zone-feed').onclick = feed;
  $('btn-set').onclick = function () { App.show('ov-set'); };
  $('set-close').onclick = function () { App.hide('ov-set'); };
  $('ov-set').addEventListener('click', function (e) { if (e.target === this) App.hide('ov-set'); });

  /* ---------- 家養的寵物在樂園的步道上散步（老師要求：得到後一直都在，不會消失） ----------
     每隻寵物記住現在走到哪個路口（PW），每隔幾秒走到相鄰的路口；重畫地圖時位置不變 */
  var PW = {}, NODES = Object.keys(ROADS);
  function ownedPets() { var own = P.pets(App.store.park); return P.PETS.filter(function (p) { return own[p.id]; }); }
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function petsHTML() {
    return ownedPets().map(function (p) {
      if (!PW[p.id]) { var n = NODES[Math.floor(Math.random() * NODES.length)]; PW[p.id] = { node: n, x: ROADS[n][0], y: ROADS[n][1], left: Math.random() < .5, next: Date.now() + Math.random() * 3000 }; }
      return '<div class="pet-walk tier' + p.tier + '" data-pet="' + p.id + '" title="' + esc(p.name) + '"><div class="pw-flip">' + App.petImg(p) +
        '<img class="pet-stride" alt="" src="images/pets/' + p.id + '-walk.webp" onload="this.classList.add(&quot;ready&quot;)" onerror="this.remove()"></div></div>';
    }).join('');
  }
  function placePets() {
    Object.keys(PW).forEach(function (id) {
      var el = document.querySelector('.pet-walk[data-pet="' + id + '"]'), w = PW[id]; if (!el) return;
      el.style.left = (w.x / MW * 100) + '%'; el.style.top = (w.y / MH * 100) + '%';
      el.style.transitionDuration = (w.dur || 0) + 'ms';
      el.classList.toggle('left', w.left);
      if (el.dataset.placed && w.dur && w.until > Date.now() && el.dataset.trip !== String(w.until)) {
        el.dataset.trip = w.until;
        el.style.setProperty('--step', w.step + 'ms');
        el.style.setProperty('--cycles', w.cycles);
        el.classList.add('moving');
        clearTimeout(w.stop);
        w.stop = setTimeout(function () { el.classList.remove('moving'); }, w.until - Date.now());
      }
      el.dataset.placed = "1";
    });
  }
  function petsTick() {
    if (reducedMotion.matches) return;
    var t = Date.now(), changed = false;
    Object.keys(PW).forEach(function (id) {
      var w = PW[id];
      if (w.until && t >= w.until && w.dur) { w.dur = 0; changed = true; }
      if (t < w.next) return;
      var nb = ADJ[w.node] || [], go = nb[Math.floor(Math.random() * nb.length)];
      if (!go) return;
      var to = ROADS[go[0]], d = Math.hypot(to[0] - w.x, to[1] - w.y);
      // One complete gait cycle covers the stride drawn in tools/pet-walk.cjs.
      var stride = [3,5,7,8,10,14,16,19,23].includes(+id.slice(1)) ? 40 : 64;
      w.cycles = Math.max(1, Math.round(d / (MW * .036 * stride / 160)));
      w.step = id === 'p08' ? 900 : id === 'p19' ? 560 : stride === 40 ? 400 : 540;
      w.dur = w.cycles * w.step;
      w.left = to[0] < w.x; w.x = to[0]; w.y = to[1]; w.node = go[0];
      w.until = t + w.dur; w.next = w.until + 800 + Math.random() * 4000;  /* 走到了停一下，閒閒地看看四周 */
      changed = true;
    });
    if (changed) placePets();
  }
  setInterval(function () { if (!$('map').hidden && !document.hidden) petsTick(); }, 400);

  /* ---------- 動物圖鑑 ---------- */
  function cell(inner, name, sub, cls) {
    return '<div class="bk-cell ' + (cls || '') + '"><div class="bk-pic">' + inner + '</div><div class="bk-name">' + name + '</div>' + (sub ? '<div class="bk-sub">' + sub + '</div>' : '') + '</div>';
  }
  function openBook() {
    var t = now(), park = App.store.park, zs = ZONES.filter(function (z) { return !z.boss; }), seen = {}, nA = 0;
    var animals = zs.filter(function (z) { if (seen[z.animal]) return false; seen[z.animal] = true; return true; }).map(function (z) {
      var mine = zs.filter(function (y) { return y.animal === z.animal; }), f = mine.filter(function (y) { return P.found(park, y.id); });
      if (!f.length) return cell('', '？', '', 'empty');
      nA++;
      var y = f[0], full = P.fullness(park, y.id, t), mood = P.mood(full), food = P.zone(park, y.id).food;
      return cell('<img src="' + img(y, mood) + '" alt="" onerror="this.remove()">', esc(P.ANIMAL_NAMES[z.animal] || ''),
        esc(title(y)) + '<br>' + (mood === 'happy' ? '吃飽了 ♥' : '肚子餓了') + '<br>飽足 ' + full + '/' + P.FULL + (food ? '<br>糧食 ' + food + ' 份' : ''), mood);
    });
    var own = P.pets(park), nP = 0;
    var pets = P.PETS.map(function (p) {
      if (!own[p.id]) return cell('', '？', '', 'empty');
      nP++;
      var d = new Date(own[p.id]);
      return cell(App.petImg(p), esc(p.name), (p.tier === 3 ? '⭐⭐⭐ 超稀有' : p.tier === 2 ? '⭐⭐ 稀有' : '⭐ 常見') + '<br>' + (d.getMonth() + 1) + '/' + d.getDate() + ' 入園', 'tier' + p.tier);
    });
    var chapters = [
      { name: '樂園動物', items: animals, count: nA, hint: '闖關取得糧食，就能發現該區的動物。' },
      { name: '家養寵物', items: pets, count: nP, hint: '闖關獲得的星星越多，越容易遇見寵物。' }
    ];
    var tabs = [$('bk-animals'), $('bk-pets')];
    var book = $('book-body'), spreads = [], current = 0, target = 0, turning = false;
    // Keep all spreads in one grid cell so neither the spine nor the controls move.
    function page(part, offset, right) {
      var list = part.items.slice(offset, offset + 4);
      var count = part.count + ' / ' + part.items.length;
      if (!list.length) return '<section class="leaf summary"><img src="images/park/guide-red.webp" alt=""><b>' +
        part.name + '　' + count + '</b><button type="button">翻到' + chapters[part === chapters[0] ? 1 : 0].name + '</button></section>';
      return '<section class="leaf"><header>' + (right ? '已收集 ' + count : part.name) +
        '</header><div class="bk-grid">' + list.join('') + '</div><footer>— ' +
        (offset / 4 + 1) + ' / ' + Math.ceil(part.items.length / 4) + ' —</footer></section>';
    }
    chapters.forEach(function (part, i) {
      part.first = spreads.length;
      for (var offset = 0; offset < part.items.length; offset += 8) {
        var pair = document.createElement('div');
        pair.className = 'bk-pair';
        pair.innerHTML = page(part, offset, false) + page(part, offset + 4, true);
        var link = pair.querySelector('.summary button');
        if (link) link.onclick = function () { tabs[1-i].click(); tabs[1-i].focus(); };
        spreads.push({ pair: pair, chapter: i });
      }
    });
    function show(index) {
      spreads.forEach(function (s, i) {
        s.pair.classList.toggle('bk-current', i === index);
        s.pair.inert = i !== index;
      });
    }
    show(0);
    book.replaceChildren(...spreads.map(function (s) { return s.pair; }));
    function turn() {
      if (turning || target === current || !book.contains(spreads[current].pair)) return;
      var next = target, forward = next > current;
      if (reducedMotion.matches || !book.animate) { current = next; show(current); return; }
      turning = true;
      var old = spreads[current].pair, incoming = spreads[next].pair;
      var front = old.children[forward ? 1 : 0], back = incoming.children[forward ? 0 : 1];
      var under = incoming.children[forward ? 1 : 0];
      old.inert = true;
      under.classList.add('bk-under');
      var options = { duration: 1080, easing: 'cubic-bezier(.38,.06,.29,1)', fill: 'both' };
      // Opposite faces share a spine. Keep the stationary old page until landing.
      function face(el, a, b) {
        el.classList.add('bk-face');
        return el.animate([a,b].map(function (angle) {
          return { transform: 'rotateY(' + angle + 'deg)' };
        }), options);
      }
      var angle = forward ? -180 : 180;
      var motion = [face(front, 0, angle), face(back, -angle, 0)];
      var shade = document.createElement('div');
      shade.className = 'bk-shade';
      under.appendChild(shade);
      motion.push(shade.animate([{opacity:1},{opacity:.32,offset:.45},{opacity:0}], options));
      Promise.allSettled(motion.map(function (a) { return a.finished; })).then(function () {
        current = next;
        show(current);
        shade.remove();
        under.classList.remove('bk-under');
        front.classList.remove('bk-face');
        back.classList.remove('bk-face');
        motion.forEach(function (a) { a.cancel(); });
        turning = false;
        if (!$('ov-book').hidden) turn();
      });
    }
    function go(index) {
      if (!spreads[index]) return;
      target = index;
      var chapter = spreads[index].chapter, part = chapters[chapter];
      tabs.forEach(function (tab, i) { tab.setAttribute('aria-pressed', String(i === chapter)); });
      $('bk-prev').disabled = index === part.first;
      $('bk-next').disabled = !spreads[index+1] || spreads[index+1].chapter !== chapter;
      $('bk-hint').textContent = part.hint;
      $('bk-say').dataset.say = part.name + '，共' + part.items.length + '種，已收集' + part.count + '種。' +
        part.hint + '問號代表還沒有遇到。右邊的頁籤可以切換動物和寵物。';
      turn();
    }
    tabs.forEach(function (tab, i) { tab.onclick = function () { go(chapters[i].first); }; });
    $('bk-prev').onclick = function () { go(target - 1); };
    $('bk-next').onclick = function () { go(target + 1); };
    $('ov-book').onkeydown = function (e) {
      if (e.key === 'ArrowRight') $('bk-next').click();
      if (e.key === 'ArrowLeft') $('bk-prev').click();
      if (e.key === 'Escape') $('book-close').click();
    };
    go(0);
    App.show('ov-book');
    tabs[0].focus({ preventScroll: true });
  }
  $('btn-book').onclick = function () { App.SFX.pick(); openBook(); };
  $('book-close').onclick = function () { App.hide('ov-book'); $('btn-book').focus(); };
  $('ov-book').addEventListener('click', function (e) { if (e.target === this) $('book-close').click(); });

  App.renderPark = renderPark;
  App.openBook = openBook;
  App.openZone = openZone;
  App.walkTo = walkTo;
  App.parkFit = fit;
  App.curZone = null;
  renderPark();

  /* 飼養員：每次打開網站，地圖出來後跟大家打招呼（測試網址 ?debug、?nokeeper 不出現） */
  $('keeper-ok').onclick = function () {
    App.hide('ov-keeper'); if ('speechSynthesis' in window) speechSynthesis.cancel();
    follow(true); var w = $('walker'); if (w) { w.classList.remove('wave'); void w.offsetWidth; w.classList.add('wave'); } // 飼養員在門口等大家
  };
  if (!/[?&](debug|nokeeper)/.test(location.search)) {
    setTimeout(function () {
      if (!$('map').hidden) App.show('ov-keeper'); // 不自動念，按 🔊 才念
    }, 600);
  }
})();
