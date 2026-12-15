/*
 * 數學樂園的規則（沒有畫面，node 也能測：tests/park.test.js）
 *
 * 每個有關卡的單元是一個區域，第 i 區住動物 a{i%13+1}（13 隻，四個年級共用，圖在 images/animals/）。
 * 玩完一關拿到幾顆星就得到幾份糧食，只能餵那一區的動物。
 * 飽足度 0～10：餵一次用 1 份糧食、+1；10 是吃飽開心。每過 1 天 −5（大約 2 天就又餓了），最低 0。
 * 隱藏版動物：一區第一次拿到糧食才「發現」那隻動物（found），第一次打開時跳「發現新動物！」（isNew，只一次）。
 * 記在這台裝置上（全班一起養）。
 * 魔王大富翁區（js/monoq.js，單元清單最後面）沒有動物：打倒魔王拿到的星星，合併的每個單元各得到那麼多份糧食。
 */
(function (root) {
  'use strict';
  var DAY = 24 * 3600 * 1000, FULL = 10, DROP = 5, ANIMALS = 13;

  function zones(units) {
    return units.filter(function (u) { return u.stages && u.stages.length; }).map(function (u, i) {
      if (u.boss) return { id: String(u.id), name: u.name, index: i, boss: true, members: (u.members || []).map(function (m) { return String(m.id); }), animal: null }; // 魔王大富翁：沒有動物
      var n = i % ANIMALS + 1;
      return { id: String(u.id), name: u.name, index: i, animal: 'a' + (n < 10 ? '0' : '') + n };
    });
  }
  function zoneOfStage(stageId, stagesById) {
    var s = stagesById[stageId] || stagesById[String(stageId).split('-')[0] === '99' ? '99' : ''];
    return s && s.unit ? String(s.unit.id) : null;
  }
  function blank() { return { zones: {} }; }
  function zone(state, zid) {
    if (!state.zones) state.zones = {};
    return state.zones[zid] || (state.zones[zid] = { food: 0, full: 0, at: 0 });
  }
  function fullness(state, zid, now) {
    var z = zone(state, zid), days = Math.floor(Math.max(0, now - z.at) / DAY);
    return z.at ? Math.max(0, z.full - DROP * days) : z.full;
  }
  function found(state, zid) { var z = zone(state, zid); return !!(z.found || z.food > 0 || z.full > 0 || z.at); }
  function addFood(state, zid, n) {
    var z = zone(state, zid), add = Math.max(0, n | 0);
    if (add && !found(state, zid)) { z.found = true; z.isNew = true; }
    z.food += add; return z.food;
  }
  /* 有新發現就回傳 true，並且記下已經看過 */
  function takeNew(state, zid) { var z = zone(state, zid); if (!z.isNew) return false; delete z.isNew; return true; }
  function feed(state, zid, now) {
    var z = zone(state, zid), cur = fullness(state, zid, now);
    if (z.food <= 0 || cur >= FULL) return { ok: false, full: cur, food: z.food };
    z.food--; z.full = cur + 1; z.at = now;
    return { ok: true, full: z.full, food: z.food };
  }
  function mood(full) { return full >= FULL ? 'happy' : 'hungry'; }

  var api = { zones: zones, zoneOfStage: zoneOfStage, blank: blank, zone: zone, fullness: fullness, addFood: addFood, feed: feed, found: found, takeNew: takeNew, mood: mood, FULL: FULL };
  root.ParkCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
