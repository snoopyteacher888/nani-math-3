// 執行：node tests/bugs.test.js　以前出過的錯，確認不會再發生
const assert = require('assert');
for (const f of ['questions', 'questions56', 'questions4', 'questionsB', 'ninew', 'monoq', 'wordq', 'wordqB']) require('../js/' + f + '.js');
const Q = globalThis.MathQ, N = 1500;
const all = Q.UNITS.concat(Q.G4, Q.G5, Q.G6, Q.G3B, Q.G4B, Q.G5B, Q.G6B);

// 分數、帶分數、小數換成數值（單位要一樣才比）
function num(s) {
  let m; s = String(s).trim();
  if ((m = /^(\d+)又(\d+)\/(\d+)$/.exec(s))) return +m[1] + m[2] / m[3];
  if ((m = /^(\d+)\/(\d+)$/.exec(s))) return m[1] / m[2];
  return /^\d+(\.\d+)?$/.test(s) ? +s : null;
}
const POS = { 個: 0, 十: 1, 百: 2, 千: 3, 萬: 4, 十萬: 5, 百萬: 6, 千萬: 7, 億: 8, 十億: 9, 百億: 10, 千億: 11 };
function check(q, id) {
  const a = num(q.answer);
  (q.options || []).forEach(o => {
    assert.ok(!/(^|[^\d])-\d/.test(o), id + ' 負的選項 ' + o);
    if (o !== q.answer && a !== null && num(o) !== null) assert.ok(Math.abs(num(o) - a) > 1e-9, id + ' 錯的選項和答案一樣大：' + q.text + ' ' + q.options);
  });
  assert.ok(!/(^|[、（\s])-\d/.test(q.text), id + ' 題目有負數：' + q.text);
  let m;
  if ((m = /^(\d+) 的([十百千]?[萬億]|千億|百億|十億)位是多少/.exec(q.text))) { // 位值：從右邊數
    const p = POS[m[2]]; assert.ok(m[1].length > p, id + ' 位數不夠：' + q.text);
    assert.strictEqual(m[1][m[1].length - 1 - p], q.answer, id + ' ' + q.text);
  }
  if ((m = /^(\d+) 個([十百千萬億]+)和 (\d+) 個([十百千萬億]+)合起來是多少/.exec(q.text)))
    assert.strictEqual(+q.answer, m[1] * 10 ** POS[m[2]] + m[3] * 10 ** POS[m[4]], id + ' ' + q.text);
}
for (const u of all) for (const s of u.stages) if (s.gen) for (let i = 0; i < N; i++) check(s.gen(), s.id);
for (const u of all) { const mk = u.boss ? null : Q.mono.questionMaker(u); if (mk) for (let i = 0; i < N; i++) check(mk(), '大富翁 ' + u.name); }

// 應用題：錯的算式不可以剛好算出一樣的答案
for (const g of Object.keys(Q.WORD)) for (const k of Object.keys(Q.WORD[g])) for (let i = 0; i < N; i++) {
  const p = Q.WORD[g][k](); assert.ok(!Q.wordClash(p), '應用題 ' + g + '-' + k + ' ' + JSON.stringify(p.steps));
}
console.log('以前的錯：全部通過');
