/* 樂園平面圖：每個單元是一個區域，區域裡住一隻小動物。
   玩關卡得到的星星＝糧食（js/common.js saveResult），在區域面板餵小動物。
   規則（區域、糧食、飽足度、每天變餓）在 js/parkcore.js。 */
(function () {
  'use strict';
  var App = window.App, P = window.ParkCore, $ = App.$, esc = App.esc;
  var W = 1000, FULLH = 1700, BW = 290, BH = 236;
  var FOUNT = [500, 1265], GATE = [500, 1640];
  /* 區域位置 [中心x, 中心y, 大小]：從入口往上排，位置錯開、距離不一樣；越上面（越遠）越小，看起來有遠近 */
  var LAYOUT = [[190, 1440, 1.06], [810, 1400, 1.06], [195, 1160, 1], [815, 1120, 1], [510, 990, .92], [170, 870, .95], [835, 840, .95],
    [430, 625, .92], [715, 600, .92], [150, 470, .88], [850, 360, .86], [420, 350, .86], [640, 125, .84]];
  var COLORS = ['#FFD9A8', '#CDE8B0', '#BFE0F2', '#F6C9D4', '#E2D4F4', '#FFF0A6', '#C9EDE3', '#F9D1B8', '#D6E4C2', '#CFD8F7', '#F4DDB0', '#E9C9E6'];
  /* 還沒有圖的時候：灰色剪影（圓頭圓身的小動物） */
  var SIL = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="#B9B4AA"><circle cx="30" cy="22" r="11"/><circle cx="70" cy="22" r="11"/><ellipse cx="50" cy="74" rx="30" ry="22"/><circle cx="50" cy="42" r="26"/></g><g fill="#8E897F"><circle cx="41" cy="40" r="3.5"/><circle cx="59" cy="40" r="3.5"/><ellipse cx="50" cy="50" rx="5" ry="3.5"/></g></svg>');
  var ZONES = P.zones(App.UNITS), byId = {};
  ZONES.forEach(function (z) { byId[z.id] = z; });
  var SLOTS = LAYOUT.slice(0, ZONES.length);

  function img(z, kind) { return 'images/animals/' + z.animal + '-' + kind + '.webp'; }
  function imgTag(z, kind, cls) { return '<img class="' + cls + '" src="' + img(z, kind) + '" alt="" onerror="this.onerror=null;this.src=\'' + SIL + '\'">'; }
  function unitOf(z) { return App.UNITS.filter(function (u) { return String(u.id) === z.id; })[0]; }
  function zoneStars(z) { var t = 0; unitOf(z).stages.forEach(function (s) { t += App.stageStars(s); }); return t; }
  function now() { return Date.now(); }

  function boxOf(sl) { var w = BW * sl[2], h = BH * sl[2]; return [sl[0] - w / 2, sl[1] - h / 2, w, h]; }
  /* 固定的亂數（每次畫出來都一樣） */
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
  function segDist(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }

  function bgSVG(y0, H) {
    var g = '', i, segs = [];
    /* 地面：下面一層深色當作厚度，看起來像一塊立起來的土地 */
    g += '<rect x="8" y="' + (y0 + 24) + '" width="984" height="' + (H - 30) + '" rx="64" fill="#7DA85E"/>' +
      '<rect x="8" y="' + (y0 + 6) + '" width="984" height="' + (H - 30) + '" rx="64" fill="#BFE3A0" stroke="#8FC277" stroke-width="10"/>';
    /* 遠方的小山丘（最上面） */
    if (y0 < 200) g += '<path d="M20 ' + (y0 + 120) + ' Q180 ' + (y0 + 20) + ' 340 ' + (y0 + 100) + ' Q520 ' + (y0 + 10) + ' 700 ' + (y0 + 90) + ' Q860 ' + (y0 + 20) + ' 980 ' + (y0 + 110) + ' V' + (y0 + 150) + ' H20 Z" fill="#A9D68E" opacity=".8"/>';
    /* 小路：大道從入口到噴泉；每個區域接到離它最近的路口，彎彎的 */
    var nodes = [GATE, FOUNT], d = 'M' + GATE[0] + ' ' + (y0 + H) + ' L' + FOUNT[0] + ' ' + FOUNT[1] + ' ';
    segs.push([[GATE[0], y0 + H], FOUNT]);
    SLOTS.forEach(function (sl, k) {
      var p = [sl[0], sl[1]], best = nodes[0];
      nodes.forEach(function (n) { if (Math.hypot(n[0] - p[0], n[1] - p[1]) < Math.hypot(best[0] - p[0], best[1] - p[1])) best = n; });
      var mx = (p[0] + best[0]) / 2, my = (p[1] + best[1]) / 2, dx = p[0] - best[0], dy = p[1] - best[1], L = Math.hypot(dx, dy) || 1, o = (k % 2 ? 1 : -1) * Math.min(60, L * .18);
      d += 'M' + best[0] + ' ' + best[1] + ' Q' + Math.round(mx - dy / L * o) + ' ' + Math.round(my + dx / L * o) + ' ' + p[0] + ' ' + p[1] + ' ';
      segs.push([best, p]); nodes.push(p);
    });
    g += '<path d="' + d + '" fill="none" stroke="#D8BE8C" stroke-width="56" stroke-linecap="round" transform="translate(0 6)"/>' +
      '<path d="' + d + '" fill="none" stroke="#F6E7C4" stroke-width="44" stroke-linecap="round"/>';
    /* 噴泉廣場：有台階和水柱 */
    var fx = FOUNT[0], fy = FOUNT[1];
    g += '<ellipse cx="' + fx + '" cy="' + (fy + 10) + '" rx="112" ry="100" fill="#D8BE8C"/><ellipse cx="' + fx + '" cy="' + fy + '" rx="112" ry="100" fill="#F6E7C4"/>' +
      '<ellipse cx="' + fx + '" cy="' + (fy + 14) + '" rx="70" ry="54" fill="#4F97C7"/><ellipse cx="' + fx + '" cy="' + (fy + 6) + '" rx="70" ry="54" fill="#8DCDF0" stroke="#5FA9D6" stroke-width="6"/>' +
      '<rect x="' + (fx - 10) + '" y="' + (fy - 46) + '" width="20" height="52" rx="6" fill="#E8DCC4"/><ellipse cx="' + fx + '" cy="' + (fy - 46) + '" rx="30" ry="12" fill="#BFE6FA" stroke="#5FA9D6" stroke-width="4"/>' +
      '<path d="M' + fx + ' ' + (fy - 50) + ' q-16 -34 -38 -30 M' + fx + ' ' + (fy - 50) + ' q16 -34 38 -30 M' + fx + ' ' + (fy - 50) + ' v-40" stroke="#E8F7FF" stroke-width="7" fill="none" stroke-linecap="round"/>';
    /* 大道兩邊的花圃 */
    [[420, 1470], [580, 1470]].forEach(function (p) {
      g += '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 8) + '" rx="32" ry="70" fill="#7DB868"/><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="32" ry="70" fill="#9ED38A"/>';
      for (i = 0; i < 4; i++) g += '<circle cx="' + p[0] + '" cy="' + (p[1] - 48 + i * 32) + '" r="10" fill="' + ['#F28B9B', '#FFD166', '#F7A35C', '#C79BE8'][i] + '"/>';
    });
    /* 樹：散在空地，近大遠小，影子往右下 */
    var r = rnd(7), trees = [];
    for (i = 0; i < 260 && trees.length < 60; i++) {
      var t = [30 + r() * 940, y0 + 40 + r() * (H - 80)], sz = 14 + 16 * (t[1] / FULLH), ok = true;
      SLOTS.forEach(function (sl) { var bx = boxOf(sl); if (t[0] > bx[0] - sz && t[0] < bx[0] + bx[2] + sz && t[1] > bx[1] - sz * 1.6 && t[1] < bx[1] + bx[3] + sz) ok = false; });
      if (Math.hypot(t[0] - fx, t[1] - fy) < 130 + sz) ok = false;
      if (t[1] > 1560 && Math.abs(t[0] - 500) < 190) ok = false;
      segs.forEach(function (sg) { if (segDist(t, sg[0], sg[1]) < 50 + sz) ok = false; });
      trees.forEach(function (o) { if (Math.hypot(o[0] - t[0], o[1] - t[1]) < sz * 1.7) ok = false; });
      if (ok) trees.push([t[0], t[1], sz]);
    }
    trees.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (t) {
      var x = Math.round(t[0]), y = Math.round(t[1]), z = t[2];
      g += '<ellipse cx="' + (x + z * .5) + '" cy="' + (y + z * .9) + '" rx="' + z * 1.05 + '" ry="' + z * .45 + '" fill="#6E9F52" opacity=".55"/>' +
        '<rect x="' + (x - z * .15) + '" y="' + y + '" width="' + z * .3 + '" height="' + z * .8 + '" fill="#8A6142"/>' +
        '<circle cx="' + x + '" cy="' + (y - z * .2) + '" r="' + z + '" fill="#4E9A3E"/><circle cx="' + (x - z * .25) + '" cy="' + (y - z * .45) + '" r="' + z * .7 + '" fill="#6DBA55"/><circle cx="' + (x - z * .4) + '" cy="' + (y - z * .65) + '" r="' + z * .3 + '" fill="#8FD174"/>';
    });
    /* 入口大門 */
    g += '<g transform="translate(' + GATE[0] + ' ' + GATE[1] + ')"><rect x="-150" y="-20" width="26" height="70" rx="8" fill="#B85E1C"/><rect x="124" y="-20" width="26" height="70" rx="8" fill="#B85E1C"/>' +
      '<rect x="-146" y="-20" width="20" height="66" rx="7" fill="#E07A2E"/><rect x="128" y="-20" width="20" height="66" rx="7" fill="#E07A2E"/>' +
      '<path d="M-160 -14 Q0 -89 160 -14" fill="none" stroke="#B85E1C" stroke-width="22" stroke-linecap="round"/>' +
      '<path d="M-160 -20 Q0 -95 160 -20" fill="none" stroke="#E07A2E" stroke-width="22" stroke-linecap="round"/>' +
      '<rect x="-92" y="-60" width="184" height="46" rx="14" fill="#B85E1C"/><rect x="-92" y="-66" width="184" height="46" rx="14" fill="#FFF6E5" stroke="#E07A2E" stroke-width="6"/>' +
      '<text x="0" y="-33" text-anchor="middle" font-size="30" font-weight="700" fill="#B85E1C">入口</text></g>';
    return '<svg class="park-bg" viewBox="0 ' + y0 + ' ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + g + '</svg>';
  }

  function renderPark() {
    var box = $('park'); if (!box) return;
    var top = FULLH; SLOTS.forEach(function (sl) { top = Math.min(top, boxOf(sl)[1]); });
    var y0 = Math.max(0, Math.round(top - 40)), H = FULLH - y0, t = now(), html = '';
    ZONES.forEach(function (z, i) {
      var bx = boxOf(SLOTS[i]);
      var full = P.fullness(App.store.park, z.id, t), food = P.zone(App.store.park, z.id).food, mood = P.mood(full);
      var badge = mood === 'happy' ? '<span class="zb happy">吃飽了 ♥</span>' : food > 0 ? '<span class="zb food">有 ' + food + ' 份糧食</span>' : '<span class="zb hungry">肚子餓</span>';
      html += '<a class="zone" role="button" tabindex="0" data-zone="' + esc(z.id) + '" style="left:' + (bx[0] / W * 100) + '%;top:' + ((bx[1] - y0) / H * 100) + '%;width:' + (bx[2] / W * 100) + '%;height:' + (bx[3] / H * 100) + '%;--zc:' + COLORS[i % COLORS.length] + '">' +
        '<img class="ztile" src="images/park/t' + z.animal.slice(1) + '.webp" alt="" onload="this.parentNode.classList.add(\'tiled\')" onerror="this.remove()">' +
        imgTag(z, mood, 'zani') + '<span class="zname">' + esc(z.name) + '</span><span class="zrow"><span class="zstar">⭐ ' + zoneStars(z) + '</span>' + badge + '</span></a>';
    });
    /* 用 padding 撐出高度（舊 iPad 不支援 aspect-ratio） */
    box.innerHTML = '<div class="park-size" style="padding-top:' + (H / W * 100) + '%"></div>' + bgSVG(y0, H) +
      /* 畫好的立體底圖（docs/codex-park-map.md）；沒有圖就用上面的 SVG */
      '<div class="park-art"><img src="images/park/bg.webp" alt="" style="top:' + (-y0 / H * 100) + '%;height:' + (FULLH / H * 100) + '%" onerror="this.parentNode.remove()"></div>' + html;
  }

  /* ---------- 區域面板 ---------- */
  var feeding = null;
  function drawPanel(z, kind) {
    var t = now(), full = P.fullness(App.store.park, z.id, t), food = P.zone(App.store.park, z.id).food, bar = '';
    for (var i = 0; i < P.FULL; i++) bar += '<span' + (i < full ? ' class="on"' : '') + '></span>';
    $('zone-bar').innerHTML = bar;
    $('zone-bar').setAttribute('aria-label', '飽足度 ' + full + ' / ' + P.FULL);
    $('zone-food').textContent = '糧食 ' + food + ' 份・飽足度 ' + full + ' / ' + P.FULL;
    var ani = $('zone-ani'); ani.onerror = function () { ani.onerror = null; ani.src = SIL; };
    var want = img(z, kind || P.mood(full));
    if (ani.getAttribute('src') !== want) ani.src = want;
    var fb = $('zone-feed'), canFeed = food > 0 && full < P.FULL && !feeding;
    fb.disabled = !canFeed;
    $('zone-hint').textContent = full >= P.FULL ? '牠吃飽了！過一兩天會再肚子餓。' : food > 0 ? '' : '去玩下面的關卡拿糧食';
  }
  function openZone(zid) {
    var z = byId[zid]; if (!z) return;
    App.curZone = zid;
    $('zone-name').textContent = z.name;
    $('zone-say').innerHTML = App.sayBtn(z.name + '。玩下面的關卡拿糧食，再按「餵牠吃」。');
    $('zone-stages').innerHTML = unitOf(z).stages.map(App.cardHTML).join('');
    drawPanel(z);
    App.show('ov-zone');
    $('ov-zone').scrollTop = 0;
  }
  function closeZone() { App.curZone = null; App.hide('ov-zone'); renderPark(); }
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

  $('park').addEventListener('click', function (e) {
    var a = e.target.closest('[data-zone]'); if (a) { App.SFX.pick(); openZone(a.dataset.zone); }
  });
  $('park').addEventListener('keydown', function (e) {
    var a = e.target.closest('[data-zone]'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openZone(a.dataset.zone); }
  });
  $('zone-back').onclick = closeZone;
  $('zone-feed').onclick = feed;
  $('btn-set').onclick = function () { App.show('ov-set'); };
  $('set-close').onclick = function () { App.hide('ov-set'); };
  $('ov-set').addEventListener('click', function (e) { if (e.target === this) App.hide('ov-set'); });

  App.renderPark = renderPark;
  App.openZone = openZone;
  App.curZone = null;
  renderPark();
})();
