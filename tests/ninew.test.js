// 九九應用題：答案要對、要在九九範圍內，每題都有圖和說明
const { genNineWord, STAGE } = require('../js/ninew.js');
const assert = require('assert');
const seen = {};
for (let i = 0; i < 2000; i++) {
  const q = genNineWord();
  assert.strictEqual(q.kind, 'fill');
  assert.strictEqual(q.fields.length, 1);
  const a = q.fields[0].ans;
  assert.ok(Number.isInteger(a) && a >= 2 && a <= 81, '答案超出九九：' + a + ' ' + q.text);
  assert.ok(q.visual.startsWith('<svg'), '要有圖');
  assert.ok(q.explain.includes('<b>' + a + '</b>'), '說明要寫出答案：' + q.text);
  const n = q.text.match(/\d+/g).map(Number).filter((x, j, arr) => !(j === 0 && x === 1 && arr.length === 3));
  if (q.fields[0].label === '倍') assert.strictEqual(n[0] * a, n[1], q.text);           // 紅 a，黃 a×k → k 倍
  else if (/是.+的 \d+ 倍。/.test(q.text) && q.text.indexOf('，是') > 0) assert.strictEqual(a * n[1], n[0], q.text); // 一倍是多少
  else assert.strictEqual(n[0] * n[1], a, q.text);                                       // 幾個幾、幾倍是多少
  seen[q.fields[0].label === '倍' ? 'howmany' : q.text.indexOf('，是') > 0 ? 'one' : /倍/.test(q.text) ? 'times' : 'groups'] = 1;
}
assert.deepStrictEqual(Object.keys(seen).sort(), ['groups', 'howmany', 'one', 'times']);
assert.strictEqual(STAGE.id, '99-2');
console.log('九九應用題：全部通過');
