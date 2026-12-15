/* 樂園平面圖：每個單元是一個區域，區域裡住一隻小動物。
   玩關卡得到的星星＝糧食（js/common.js saveResult），在區域面板餵小動物。
   規則（區域、糧食、飽足度、每天變餓）在 js/parkcore.js。 */
(function () {
  'use strict';
  var App = window.App, P = window.ParkCore, $ = App.$, esc = App.esc;
  var W = 1000, ROW = [230, 500, 770, 1040, 1310], X = [170, 500, 830];
  var BW = 290, BH = 236;
  var COLORS = ['#FFD9A8', '#CDE8B0', '#BFE0F2', '#F6C9D4', '#E2D4F4', '#FFF0A6', '#C9EDE3', '#F9D1B8', '#D6E4C2', '#CFD8F7', '#F4DDB0', '#E9C9E6'];
  /* 還沒有圖的時候：灰色剪影（圓頭圓身的小動物） */
  var SIL = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="#B9B4AA"><circle cx="30" cy="22" r="11"/><circle cx="70" cy="22" r="11"/><ellipse cx="50" cy="74" rx="30" ry="22"/><circle cx="50" cy="42" r="26"/></g><g fill="#8E897F"><circle cx="41" cy="40" r="3.5"/><circle cx="59" cy="40" r="3.5"/><ellipse cx="50" cy="50" rx="5" ry="3.5"/></g></svg>');
  var ZONES = P.zones(App.UNITS), byId = {};
  ZONES.forEach(function (z) { byId[z.id] = z; });
  /* 區域位置：從入口往上一排一排放，同一排由左到右；最下面兩排中間是大道和噴泉，所以只有左右兩格。
     最後一排沒放滿時：1 個放中間、2 個放左右。最多 13 格。 */
  var SLOTS = (function (n) {
    var caps = [[4, 2], [3, 2], [2, 3], [1, 3], [0, 3]], out = [];
    caps.forEach(function (c) {
      var k = Math.min(c[1], n - out.length); if (k <= 0) return;
      var cols = k === 3 ? [0, 1, 2] : k === 2 ? [0, 2] : [1];
      cols.forEach(function (x) { out.push([x, c[0]]); });
    });
    return out;
  })(ZONES.length);

  function img(z, kind) { return 'images/animals/' + z.animal + '-' + kind + '.webp'; }
  function imgTag(z, kind, cls) { return '<img class="' + cls + '" src="' + img(z, kind) + '" alt="" onerror="this.onerror=null;this.src=\'' + SIL + '\'">'; }
  function unitOf(z) { return App.UNITS.filter(function (u) { return String(u.id) === z.id; })[0]; }
  function zoneStars(z) { var t = 0; unitOf(z).stages.forEach(function (s) { t += App.stageStars(s); }); return t; }
  function now() { return Date.now(); }

  /* 要畫幾排：最上面沒有區域的排就裁掉 */
  function topRow() { var r = 4; SLOTS.forEach(function (sl) { r = Math.min(r, sl[1]); }); return r; }

  function bgSVG(y0, H) {
    var g = '', roads = [], i;
    for (i = 0; i < 4; i++) if (ROW[i] + 135 > y0 + 60) roads.push(ROW[i] + 135);
    /* 綠地、圍籬 */
    g += '<rect x="6" y="' + (y0 + 6) + '" width="988" height="' + (H - 12) + '" rx="60" fill="#BFE3A0" stroke="#8FC277" stroke-width="12"/>';
    /* 小路：每排之間一條彎彎的路，左右兩端用彎道接起來 */
    var d = '';
    roads.forEach(function (y, k) {
      d += 'M40 ' + y + ' C 300 ' + (y + (k % 2 ? 26 : -26)) + ' 700 ' + (y + (k % 2 ? -26 : 26)) + ' 960 ' + y + ' ';
    });
    d += 'M500 ' + (y0 + H) + ' L500 1175 ';
    g += '<path d="' + d + '" fill="none" stroke="#E0C99B" stroke-width="58" stroke-linecap="round"/>';
    g += '<path d="' + d + '" fill="none" stroke="#F6E7C4" stroke-width="44" stroke-linecap="round" stroke-dasharray="1 0"/>';
    /* 噴泉廣場 */
    g += '<circle cx="500" cy="1040" r="118" fill="#F6E7C4" stroke="#E0C99B" stroke-width="8"/>' +
      '<circle cx="500" cy="1040" r="78" fill="#8DCDF0" stroke="#5FA9D6" stroke-width="8"/>' +
      '<circle cx="500" cy="1040" r="30" fill="#BFE6FA" stroke="#5FA9D6" stroke-width="6"/>' +
      '<path d="M500 1040 q-14 -40 -34 -46 M500 1040 q14 -40 34 -46 M500 1040 v-52" stroke="#E8F7FF" stroke-width="7" fill="none" stroke-linecap="round"/>';
    /* 大道兩邊的花圃 */
    [[420, 1310], [580, 1310]].forEach(function (p) {
      g += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="34" ry="80" fill="#9ED38A"/>';
      for (i = 0; i < 4; i++) g += '<circle cx="' + p[0] + '" cy="' + (p[1] - 54 + i * 36) + '" r="11" fill="' + ['#F28B9B', '#FFD166', '#F7A35C', '#C79BE8'][i] + '"/>';
    });
    /* 樹：散在空地 */
    var trees = [[340, 1040], [660, 1040], [340, 1300], [660, 1300], [70, 1470], [930, 1470], [260, 1500], [740, 1500]];
    trees.forEach(function (t) {
      if (t[1] < y0 + 40) return;
      g += '<circle cx="' + t[0] + '" cy="' + (t[1] + 14) + '" r="26" fill="#6FB15A" opacity=".5"/><circle cx="' + t[0] + '" cy="' + t[1] + '" r="24" fill="#5DA64A"/><circle cx="' + (t[0] - 7) + '" cy="' + (t[1] - 7) + '" r="9" fill="#7CC266"/>';
    });
    /* 入口大門 */
    g += '<g transform="translate(500 1530)"><rect x="-150" y="-20" width="24" height="70" rx="8" fill="#E07A2E"/><rect x="126" y="-20" width="24" height="70" rx="8" fill="#E07A2E"/>' +
      '<path d="M-160 -20 Q0 -95 160 -20" fill="none" stroke="#E07A2E" stroke-width="22" stroke-linecap="round"/>' +
      '<rect x="-92" y="-66" width="184" height="46" rx="14" fill="#FFF6E5" stroke="#E07A2E" stroke-width="6"/>' +
      '<text x="0" y="-33" text-anchor="middle" font-size="30" font-weight="700" fill="#B85E1C">入口</text></g>';
    return '<svg class="park-bg" viewBox="0 ' + y0 + ' ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + g + '</svg>';
  }

  function renderPark() {
    var box = $('park'); if (!box) return;
    var y0 = ROW[topRow()] - BH / 2 - 26, H = 1600 - y0, t = now(), html = '';
    ZONES.forEach(function (z, i) {
      var sl = SLOTS[i], cx = X[sl[0]], cy = ROW[sl[1]];
      var full = P.fullness(App.store.park, z.id, t), food = P.zone(App.store.park, z.id).food, mood = P.mood(full);
      var badge = mood === 'happy' ? '<span class="zb happy">吃飽了 ♥</span>' : food > 0 ? '<span class="zb food">有 ' + food + ' 份糧食</span>' : '<span class="zb hungry">肚子餓</span>';
      html += '<a class="zone" role="button" tabindex="0" data-zone="' + esc(z.id) + '" style="left:' + ((cx - BW / 2) / W * 100) + '%;top:' + ((cy - BH / 2 - y0) / H * 100) + '%;width:' + (BW / W * 100) + '%;height:' + (BH / H * 100) + '%;--zc:' + COLORS[i % COLORS.length] + '">' +
        '<img class="ztile" src="images/park/t' + z.animal.slice(1) + '.webp" alt="" onload="this.parentNode.classList.add(\'tiled\')" onerror="this.remove()">' +
        imgTag(z, mood, 'zani') + '<span class="zname">' + esc(z.name) + '</span><span class="zrow"><span class="zstar">⭐ ' + zoneStars(z) + '</span>' + badge + '</span></a>';
    });
    /* 用 padding 撐出高度（舊 iPad 不支援 aspect-ratio） */
    box.innerHTML = '<div class="park-size" style="padding-top:' + (H / W * 100) + '%"></div>' + bgSVG(y0, H) +
      /* 畫好的立體底圖（docs/codex-park-map.md）；沒有圖就用上面的 SVG */
      '<div class="park-art"><img src="images/park/bg.webp" alt="" style="top:' + (-y0 / H * 100) + '%;height:' + (1600 / H * 100) + '%" onerror="this.parentNode.remove()"></div>' + html;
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
