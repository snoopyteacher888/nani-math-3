// 魔王大富翁：每一組的每個單元都要能出選擇題，答案一定在選項裡
globalThis.window = undefined;
for (const f of ['questions.js', 'questions56.js', 'questions4.js', 'questionsB.js', 'ninew.js', 'monoq.js']) require('../js/' + f);
const assert = require('assert'), M = globalThis.MathQ, mono = M.mono;
const lists = { 3: M.UNITS, 4: M.G4, 5: M.G5, 6: M.G6, '3b': M.G3B, '4b': M.G4B, '5b': M.G5B, '6b': M.G6B };
for (const g of Object.keys(lists)) {
  const bosses = lists[g].filter(u => u.boss);
  assert.strictEqual(bosses.length, 2, 'G' + g + ' 要有兩個魔王關');
  assert.ok(lists[g].slice(-2).every(u => u.boss), '魔王關要放在最後面，原本的區域位置才不會變');
  bosses.forEach((b, i) => {
    assert.deepStrictEqual(b.members.map(u => u.id), mono.GROUPS[g][i]);
    assert.strictEqual(b.stages[0].mode, 'mono');
    b.members.forEach(u => {
      const make = mono.questionMaker(u);
      assert.ok(make, 'G' + g + ' 單元 ' + u.id + ' 出不了題');
      for (let k = 0; k < 200; k++) {
        const q = make();
        assert.ok(q, 'G' + g + ' 單元 ' + u.id + ' 出題失敗');
        assert.ok(q.text && q.options.length >= 2 && q.options.length <= 4, q.text);
        assert.strictEqual(new Set(q.options).size, q.options.length, '選項重複：' + q.options);
        assert.ok(q.options.includes(String(q.answer)), '答案不在選項裡：' + q.text + ' ' + q.answer + ' / ' + q.options);
      }
    });
  });
}
console.log('魔王大富翁：全部通過');
