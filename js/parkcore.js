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

  /* ---------- 動物名字（圖鑑用，跟 docs/codex-animals.md 一樣） ---------- */
  var ANIMAL_NAMES = { a01: '臺灣黑熊', a02: '小白兔', a03: '熊貓', a04: '赤腹松鼠', a05: '國王企鵝', a06: '無尾熊', a07: '長頸鹿',
    a08: '亞洲小象', a09: '刺蝟', a10: '河馬', a11: '梅花鹿', a12: '小豬', a13: '小熊貓' };

  /* ---------- 家養的寵物（老師要求）：玩完一關隨機遇到，答得越好越容易遇到；得到後在樂園裡散步，不會消失 ----------
     tier：1 常見、2 稀有、3 超稀有。圖放 images/pets/pXX.webp（畫圖說明 docs/codex-pets.md），沒有圖先用 emoji。 */
  var PETS = [
    ['p01', '柴犬', 1, '🐕'], ['p02', '虎斑貓', 1, '🐈'], ['p03', '黃金鼠', 1, '🐹'], ['p04', '垂耳兔', 1, '🐇'], ['p05', '天竺鼠', 1, '🐹'],
    ['p06', '金魚', 1, '🐠'], ['p07', '虎皮鸚鵡', 1, '🦜'], ['p08', '巴西龜', 1, '🐢'], ['p09', '臘腸狗', 1, '🐕'], ['p10', '文鳥', 1, '🐦'],
    ['p11', '柯基犬', 2, '🐕'], ['p12', '布偶貓', 2, '🐈'], ['p13', '龍貓', 2, '🐭'], ['p14', '玄鳳鸚鵡', 2, '🦜'], ['p15', '黃金獵犬', 2, '🦮'], ['p16', '蜜袋鼯', 2, '🐿️'],
    ['p17', '薩摩耶犬', 3, '🐕'], ['p18', '豹紋貓', 3, '🐆'], ['p19', '鬃獅蜥', 3, '🦎'], ['p20', '邊境牧羊犬', 3, '🐕'],
    ['p21', '緬因貓', 3, '🐈'], ['p22', '金漸層', 2, '🐈'], ['p23', '曼赤肯貓', 2, '🐈'], ['p24', '英國短毛貓', 1, '🐈']
  ].map(function (x) { return { id: x[0], name: x[1], tier: x[2], emoji: x[3] }; });
  var PET_CHANCE = { 1: 0.05, 2: 0.15, 3: 0.35 };   // 拿到幾顆星 → 遇到寵物的機率
  var TIER_WEIGHT = { 1: 75, 2: 20, 3: 5 };
  function pets(state) { return state.pets || (state.pets = {}); }
  function hasPet(state, id) { return !!pets(state)[id]; }
  /* 玩完一關：stars 0～3，rnd 是 Math.random。遇到還沒有的寵物就收進來，回傳那隻寵物；沒遇到回傳 null */
  function rollPet(state, stars, rnd, now) {
    var chance = PET_CHANCE[stars] || 0, own = pets(state);
    if (!chance || rnd() >= chance) return null;
    var left = PETS.filter(function (p) { return !own[p.id]; });
    if (!left.length) return null;
    var total = 0; left.forEach(function (p) { total += TIER_WEIGHT[p.tier]; });
    var r = rnd() * total, pick = left[left.length - 1];
    for (var i = 0; i < left.length; i++) { r -= TIER_WEIGHT[left[i].tier]; if (r < 0) { pick = left[i]; break; } }
    own[pick.id] = now || Date.now();
    return pick;
  }

  var api = { ANIMAL_NAMES: ANIMAL_NAMES, PETS: PETS, PET_CHANCE: PET_CHANCE, pets: pets, hasPet: hasPet, rollPet: rollPet, zones: zones, zoneOfStage: zoneOfStage, blank: blank, zone: zone, fullness: fullness, addFood: addFood, feed: feed, found: found, takeNew: takeNew, mood: mood, FULL: FULL };
  root.ParkCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
