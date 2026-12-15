/* 樂園平面圖：每個單元是一個區域，區域裡住一隻小動物。
   玩關卡得到的星星＝糧食（js/common.js saveResult），在區域面板餵小動物。
   規則（區域、糧食、飽足度、每天變餓）在 js/parkcore.js。 */
(function () {
  'use strict';
  var App = window.App, P = window.ParkCore, $ = App.$, esc = App.esc;
  /* 底圖 images/park/bg.webp 是 1600×1000 的橫式立體鳥瞰圖（畫圖說明：docs/codex-park-map.md）。
     LAWNS：底圖上 13 塊草地 [中心x, 中心y, 寬, 高]，從入口附近往裡面排；第 i 區的設施圖 tXX 蓋在第 i 塊草地上。 */
  var MW = 1600, MH = 1000;
  var LAWNS = [[290, 655, 290, 120], [1300, 690, 360, 150], [225, 395, 330, 170], [1245, 520, 280, 100], [495, 515, 170, 75], [1480, 455, 160, 75],
    [530, 395, 150, 75], [1290, 368, 150, 70], [790, 268, 120, 55], [535, 240, 150, 75], [1400, 268, 180, 80], [305, 155, 260, 120], [1255, 150, 360, 120]];
  var COLORS = ['#FFD9A8', '#CDE8B0', '#BFE0F2', '#F6C9D4', '#E2D4F4', '#FFF0A6', '#C9EDE3', '#F9D1B8', '#D6E4C2', '#CFD8F7', '#F4DDB0', '#E9C9E6'];
  /* 還沒有圖的時候：灰色剪影（圓頭圓身的小動物） */
  var ZONES = P.zones(App.UNITS), byId = {};
  ZONES.forEach(function (z) { byId[z.id] = z; });
  function img(z, kind) { return 'images/animals/' + z.animal + '-' + kind + '.webp'; }
  function imgTag(z, kind, cls) { return '<img class="' + cls + '" src="' + img(z, kind) + '" alt="" onerror="this.remove()">'; }
  function unitOf(z) { return App.UNITS.filter(function (u) { return String(u.id) === z.id; })[0]; }
  function zoneStars(z) { var t = 0; unitOf(z).stages.forEach(function (s) { t += App.stageStars(s); }); return t; }
  function now() { return Date.now(); }
  /* 區域名稱：一般單元前面加「第幾單元」，例如「第一單元統計圖表」；九九、加油站不加 */
  var CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function cnNum(n) { return n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : CN[Math.floor(n / 10)] + '十' + CN[n % 10]; }
  function title(z) { return /^\d+$/.test(z.id) && z.id !== '99' ? '第' + cnNum(+z.id) + '單元' + z.name : z.name; }

  /* 設施圖的位置：設施底下的草地平台中心（圖高 78% 的地方）對準草地中心；越下面（越近）畫在越前面 */
  function tileBox(l) { var w = Math.max(190, Math.min(290, l[2] * .85)), h = w * .75; return [l[0] - w / 2, l[1] - h * .74, w, h]; }

  function renderPark() {
    var box = $('park'); if (!box) return;
    var t = now(), html = '', order = ZONES.map(function (z, i) { return i; });
    order.sort(function (a, b) { return LAWNS[a][1] - LAWNS[b][1]; });
    order.forEach(function (i) {
      var z = ZONES[i], bx = tileBox(LAWNS[i % LAWNS.length]);
      var full = P.fullness(App.store.park, z.id, t), food = P.zone(App.store.park, z.id).food, mood = P.mood(full);
      var badge = mood === 'happy' ? '<span class="zb happy">吃飽了 ♥</span>' : food > 0 ? '<span class="zb food">有 ' + food + ' 份糧食</span>' : '';
      html += '<a class="zone" role="button" tabindex="0" data-zone="' + esc(z.id) + '" style="left:' + (bx[0] / MW * 100) + '%;top:' + (bx[1] / MH * 100) + '%;width:' + (bx[2] / MW * 100) + '%;height:' + (bx[3] / MH * 100) + '%;--zc:' + COLORS[i % COLORS.length] + '">' +
        '<img class="ztile" src="images/park/t' + z.animal.slice(1) + '.webp" alt="" onload="this.parentNode.classList.add(\'tiled\')" onerror="this.remove()">' +
        (P.found(App.store.park, z.id) ? imgTag(z, mood, 'zani') : '') + '<span class="zlabel"><span class="zname">' + esc(title(z)).replace('單元', '單元<br class="zbr">') + '</span><span class="zrow"><span class="zstar">⭐ ' + zoneStars(z) + '</span>' + badge + '</span></span></a>';
    });
    var first = !box.firstChild;
    box.innerHTML = '<div class="park-in"><img class="park-art" src="images/park/bg.webp" alt="">' + html + '</div>';
    /* 手機：地圖比螢幕寬，第一次打開時捲到中間（入口） */
    if (first) setTimeout(function () { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; }, 0);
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
    $('zone-name').textContent = title(z);
    $('zone-say').innerHTML = App.sayBtn(title(z) + '。玩下面的關卡拿糧食，再按「餵牠吃」。');
    $('zone-stages').innerHTML = unitOf(z).stages.map(App.cardHTML).join('');
    var isNew = P.takeNew(App.store.park, z.id);
    $('zone-new').hidden = !isNew;
    if (isNew) { App.save(); setTimeout(function () { App.SFX.win(); }, 300); }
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

  /* 飼養員：每次打開網站，地圖出來後跟大家打招呼（測試網址 ?debug、?nokeeper 不出現） */
  $('keeper-ok').onclick = function () { App.hide('ov-keeper'); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  if (!/[?&](debug|nokeeper)/.test(location.search)) {
    setTimeout(function () {
      if (!$('map').hidden) App.show('ov-keeper'); // 不自動念，按 🔊 才念
    }, 600);
  }
})();
