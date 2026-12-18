/*
 * 魔王大富翁：把幾個單元合起來，變成地圖上一個比較大的「魔王關」區域（遊戲畫面在 js/mono.js）
 *
 * GROUPS：哪些年級要合併哪幾個單元（單元 id）。每一組變成一個魔王關單元：
 *   { id: 'boss1', boss: true, members: [單元…], name: '魔王大富翁一', stages: [{ id: 'boss1', mode: 'mono', … }] }
 * 加在單元清單的最後面，所以原本每一區的位置、動物都不會變。
 *
 * 題目：從那個單元原本的關卡出題（每次都是新題目），全部變成三選一：
 *   跑酷、選答案的題目 → 直接用；分類題 → 選項是分類桶；只有一格的自己填 → 正確答案加兩個常見的錯；
 *   2 分鐘挑戰的直式 → 「a ＋ b ＝ ？」，錯的選項用同學常犯的錯（忘記進位……）。
 *   點圖、塗色、打地鼠、小偵探、九九這類不能變成選擇題的就不用。
 */
(function (root) {
  'use strict';
  var GROUPS = { 3: [[1, 2, 3, 4], [5, 6, 7, 8, 9]], 4: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]], 5: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]], 6: [[1, 2, 3, 4], [5, 6, 7, 8]],
    '3b': [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]], '4b': [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]], '5b': [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]], '6b': [[1, 2, 3], [4, 5, 6]] };
  var CN = ['', '一', '二', '三', '四'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function opts3(ans, wrongs) {
    var out = [String(ans)];
    wrongs.forEach(function (w) { w = String(w); if (out.length < 3 && out.indexOf(w) < 0) out.push(w); });
    return out.length >= 2 ? shuffle(out) : null;
  }

  /* 一個關卡能不能出選擇題：能的話回傳出題函式，不能回傳 null */
  function sourceOf(s) {
    if (s.mode === 'timed' && s.make) return function () {
      var m = s.make(), wr = (m.mistakes || []).map(function (x) { return x.v; }).filter(function (v) { return v !== m.ans && v > 0; });
      [m.ans + 10, m.ans - 10, m.ans + 1].forEach(function (v) { if (v > 0) wr.push(v); });
      return { text: m.a + ' ' + m.op + ' ' + m.b + ' ＝ ？', say: (m.say || '') + '，等於多少？', answer: String(m.ans), options: opts3(m.ans, wr),
        hint: m.hint, explain: '<p class="ex-line">' + m.a + ' ' + m.op + ' ' + m.b + ' ＝ <b>' + m.ans + '</b></p>' };
    };
    if (!s.gen || ['run', 'round'].indexOf(s.mode) < 0) return null;
    var probe; try { probe = s.gen(); } catch (e) { return null; }
    if (probe.options && probe.answer != null && (!probe.kind || probe.kind === 'quiz')) return function () { return s.gen(); };
    if (probe.kind === 'sort') return function () {
      var q = s.gen(); return { text: q.text, say: q.say, visual: '<div class="mono-card">' + q.card + '</div>', answer: q.answer, options: q.bins.slice(), hint: q.hint, explain: q.explain };
    };
    if (probe.kind === 'fill' && probe.fields && probe.fields.length === 1 && probe.layout !== 'frac') return function () {
      var q = s.gen(), f = q.fields[0], a = f.ans, u = f.label ? ' ' + f.label : '';
      var wr = [a + 1, a - 1, a * 10, a + 10, a - 10, Math.round(a / 10)].filter(function (v) { return v > 0 && v !== a; });
      wr = shuffle(wr.slice(0, 2)).concat(wr.slice(2));
      var o = opts3(a + u, wr.map(function (v) { return v + u; }));
      return { text: q.text, say: q.say, visual: q.visual, wide: q.wide, answer: a + u, options: o, hint: q.hint, explain: q.explain };
    };
    /* 好幾格的填空（例如帶分數的整數、分子、分母）：答案寫成一串，錯的選項是把其中一個數字 ±1 */
    if (probe.kind === 'fill' && probe.answer != null && /\d/.test(String(probe.answer))) return function () {
      var q = s.gen(), a = String(q.answer), nums = a.match(/\d+/g), wr = [];
      for (var t = 0; t < 12 && wr.length < 4; t++) {
        var k = Math.floor(Math.random() * nums.length), d = Math.random() < .5 ? 1 : -1, n = 0;
        var w = a.replace(/\d+/g, function (m) { return n++ === k ? String(Math.max(1, +m + d)) : m; });
        if (w !== a && wr.indexOf(w) < 0) wr.push(w);
      }
      return { text: q.text, say: q.say, visual: q.visual, wide: q.wide, answer: a, options: opts3(a, wr), hint: q.hint, explain: q.explain };
    };
    return null;
  }

  /* 一個單元的出題機：每次隨機從可以用的關卡出一題 */
  function questionMaker(unit) {
    var srcs = unit.stages.map(sourceOf).filter(Boolean);
    if (!srcs.length) return null;
    return function () {
      for (var t = 0; t < 8; t++) {
        var q = pick(srcs)();
        if (q && q.options && q.options.length >= 2 && q.options.indexOf(String(q.answer)) >= 0) { q.unit = unit; q.kind = 'quiz'; return q; }
      }
      return null;
    };
  }

  function bossUnits(units, grade) {
    return (GROUPS[grade] || []).map(function (ids, gi) {
      var members = ids.map(function (id) { return units.filter(function (u) { return String(u.id) === String(id); })[0]; }).filter(Boolean);
      var id = 'boss' + (gi + 1), name = '魔王大富翁' + CN[gi + 1];
      return { id: id, boss: true, members: members, name: name, ic: '👾',
        stages: [{ id: id, mode: 'mono', label: '大富翁', name: name, desc: '綜合挑戰：' + members.map(function (u) { return u.name; }).join('、'), members: members }] };
    });
  }

  var MQ = root.MathQ = root.MathQ || {};
  [['3', MQ.UNITS], ['4', MQ.G4], ['5', MQ.G5], ['6', MQ.G6], ['3b', MQ.G3B], ['4b', MQ.G4B], ['5b', MQ.G5B], ['6b', MQ.G6B]].forEach(function (g) {
    var list = g[1]; if (!list || list.some(function (u) { return u.boss; })) return;
    bossUnits(list, g[0]).forEach(function (b) { list.push(b); });
  });
  MQ.mono = { GROUPS: GROUPS, sourceOf: sourceOf, questionMaker: questionMaker, bossUnits: bossUnits };
  if (typeof module !== 'undefined' && module.exports) module.exports = MQ.mono;
})(typeof window !== 'undefined' ? window : globalThis);
