// 執行：node tests/park.test.js（樂園：區域、糧食、餵食、每天變餓）
const assert = require('assert');
require('../js/questions.js');
const P = require('../js/parkcore.js');
const Q = globalThis.MathQ;

const DAY = 24 * 3600 * 1000;
const STAGES = {};
Q.UNITS.forEach(u => u.stages.forEach(s => { s.unit = u; STAGES[s.id] = s; }));

// 區域：只算有關卡的單元，第 i 區用 a{i%13+1}
const z = P.zones(Q.UNITS);
assert.strictEqual(z.length, 12, '三年級 12 區');
assert.strictEqual(z[0].id, '99'); assert.strictEqual(z[0].animal, 'a01');
assert.strictEqual(z[11].animal, 'a12');
const many = Array.from({ length: 14 }, (_, i) => ({ id: i + 1, name: 'u' + i, stages: [{ id: 's' + i }] }));
const zm = P.zones(many);
assert.strictEqual(zm[12].animal, 'a13'); assert.strictEqual(zm[13].animal, 'a01');

// 關卡 → 區域（九九存的是 99-2…99-0）
assert.strictEqual(P.zoneOfStage('99-5', STAGES), '99');
assert.strictEqual(P.zoneOfStage('6-1', STAGES), '6');
assert.strictEqual(P.zoneOfStage('x', STAGES), null);

// 糧食、餵食
let st = P.blank(), t = 1e12;
assert.strictEqual(P.feed(st, '6', t).ok, false, '沒有糧食不能餵');
assert.strictEqual(P.zone(st, '6').full, 0);
P.addFood(st, '6', 2); P.addFood(st, '6', 2);
assert.strictEqual(P.addFood(st, '6', 2), 6);
for (let i = 0; i < 6; i++) assert.ok(P.feed(st, '6', t).ok);
assert.strictEqual(P.zone(st, '6').food, 0);
P.addFood(st, '6', 10);
for (let i = 0; i < 4; i++) P.feed(st, '6', t);
assert.strictEqual(P.fullness(st, '6', t), 10);
assert.strictEqual(P.mood(10), 'happy'); assert.strictEqual(P.mood(9), 'hungry');
const r = P.feed(st, '6', t);
assert.strictEqual(r.ok, false, '吃飽了不能再餵'); assert.strictEqual(r.food, 6, '沒有用掉糧食');

// 每天變餓 5，最低 0；時間倒退不會變多
assert.strictEqual(P.fullness(st, '6', t + DAY), 5);
assert.strictEqual(P.fullness(st, '6', t + 2 * DAY), 0);
assert.strictEqual(P.fullness(st, '6', t + 3 * DAY), 0);
assert.strictEqual(P.fullness(st, '6', t - DAY), 10);
// 一天後再餵：先變餓（10→5）再 +1
const r2 = P.feed(st, '6', t + DAY);
assert.ok(r2.ok); assert.strictEqual(r2.full, 6);

// 舊存檔沒有 park 也不會壞
assert.deepStrictEqual(P.zone(P.blank(), '1'), { food: 0, full: 0, at: 0 });
// 隱藏版動物：第一次拿到這區的糧食才「發現」，只算一次新發現
const h = P.blank();
assert.strictEqual(P.found(h, '2'), false, '還沒拿過糧食：沒發現');
assert.strictEqual(P.addFood(h, '2', 0), 0);
assert.strictEqual(P.found(h, '2'), false, '0 份不算');
P.addFood(h, '2', 2);
assert.strictEqual(P.found(h, '2'), true);
assert.strictEqual(P.takeNew(h, '2'), true, '第一次看到是新發現');
assert.strictEqual(P.takeNew(h, '2'), false, '只算一次');
P.addFood(h, '2', 1);
assert.strictEqual(P.takeNew(h, '2'), false, '再拿糧食不算新發現');
// 舊存檔：已經有糧食或餵過的區域，算已經發現（不跳新發現）
const old = { zones: { '3': { food: 0, full: 4, at: t }, '4': { food: 2, full: 0, at: 0 } } };
assert.strictEqual(P.found(old, '3'), true); assert.strictEqual(P.found(old, '4'), true);
assert.strictEqual(P.takeNew(old, '3'), false);
console.log('全部通過');

// 家養的寵物：玩完一關隨機遇到，星星越多越容易；遇到的是還沒有的，收進來就一直在
{
  const st = P.blank();
  const seq = a => { let i = 0; return () => a[i++ % a.length]; };
  assert.strictEqual(P.rollPet(st, 0, seq([0]), 1), null, '0 顆星不會遇到');
  assert.strictEqual(P.rollPet(st, 3, seq([0.5]), 1), null, '機率外沒遇到');
  const p = P.rollPet(st, 3, seq([0.1, 0]), 1);
  assert.ok(p && P.hasPet(st, p.id), '3 顆星有機會遇到');
  assert.strictEqual(P.PETS.length, 23);
  assert.ok(!P.PETS.some(p => p.id === "p06"));
  assert.deepStrictEqual(P.PETS.slice(-4).map(p => p.id), ["p21", "p22", "p23", "p24"]);
  assert.ok(P.PET_CHANCE[3] > P.PET_CHANCE[2] && P.PET_CHANCE[2] > P.PET_CHANCE[1]);
  for (let i = 0; i < 200; i++) P.rollPet(st, 3, seq([0, Math.random()]), 2);
  assert.strictEqual(Object.keys(P.pets(st)).length, 23, '最後全部收集到，不會重複');
  assert.strictEqual(P.rollPet(st, 3, seq([0, 0]), 3), null, '全部都有了就不會再遇到');
  // 稀有度：大部分是常見的
  let common = 0; for (let i = 0; i < 300; i++) { const s2 = P.blank(); const q = P.rollPet(s2, 3, seq([0, Math.random()]), 1); if (q.tier === 1) common++; }
  assert.ok(common > 180, '常見的比較多');
}
console.log('park ok (pets)');
