/*
 * 九九乘法應用題（三～六年級共用，放在「九九乘法大冒險」區的第二關）
 *
 * 讓只愛背九九的學生看懂「乘法＝幾個幾」、「幾倍」的關係，每題都有圖：
 *   groups  幾個一數：每盤 a 個，b 盤 → a × b（畫 b 個盤子，每盤 a 顆）
 *   times   幾倍是多少：弟弟 a，哥哥是弟弟的 k 倍 → a × k（線段圖：1 段 vs k 段）
 *   howmany 是幾倍：紅 a，黃 a×k → 黃是紅的幾倍？k（線段圖：黃的那條沒有切開）
 *   one     一倍是多少：哥哥 big，是弟弟的 k 倍 → 弟弟 big ÷ k（線段圖：k 段合起來是 big）
 * 答案都在九九範圍內，用數字鍵盤填（一局 10 題的 fill 題型）。
 */
(function (root) {
  'use strict';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  var INK = '#5A3A22', SMALL = '#8EC5F0', BIG = '#FFC069';

  /* 盤子圖：b 個盤子，每盤 a 顆 */
  function platesSVG(a, b, color) {
    var cols = b <= 5 ? b : Math.ceil(b / 2), rows = Math.ceil(b / cols), PW = 104, PH = 92, W = cols * PW, H = rows * PH;
    var s = '<svg class="nw-pic" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + b + ' 盤，每盤 ' + a + ' 個">';
    for (var i = 0; i < b; i++) {
      var cx = (i % cols) * PW + PW / 2, cy = Math.floor(i / cols) * PH + PH / 2;
      s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="46" ry="40" fill="#fff" stroke="' + INK + '" stroke-width="3"/>';
      var dc = a <= 4 ? 2 : 3, dr = Math.ceil(a / dc);
      for (var j = 0; j < a; j++) {
        var x = cx + ((j % dc) - (dc - 1) / 2) * 22, y = cy + (Math.floor(j / dc) - (dr - 1) / 2) * 20;
        s += '<circle cx="' + x + '" cy="' + y + '" r="8" fill="' + color + '" stroke="' + INK + '" stroke-width="2"/>';
      }
    }
    return s + '</svg>';
  }

  /* 線段圖：上面一條（1 倍），下面一條（k 倍）
   *   o.top：上面那條的文字（數字或 ?）；o.k：倍數；o.total：下面整條的文字；o.cut：下面那條要不要切成 k 段 */
  function barsSVG(o) {
    var U = Math.min(52, Math.floor(440 / o.k)), L = 92, W = L + o.k * U + 70, y1 = 24, y2 = 104, h = 36;
    var s = '<svg class="nw-pic" viewBox="0 0 ' + W + ' 200" role="img" aria-label="線段圖">';
    s += '<text x="' + (L - 10) + '" y="' + (y1 + 26) + '" text-anchor="end" class="nw-name">' + o.n1 + '</text>';
    s += '<rect x="' + L + '" y="' + y1 + '" width="' + U + '" height="' + h + '" rx="6" fill="' + SMALL + '" stroke="' + INK + '" stroke-width="3"/>';
    s += '<text x="' + (L + U / 2) + '" y="' + (y1 + 26) + '" text-anchor="middle" class="nw-num">' + o.top + '</text>';
    s += '<text x="' + (L - 10) + '" y="' + (y2 + 26) + '" text-anchor="end" class="nw-name">' + o.n2 + '</text>';
    s += '<rect x="' + L + '" y="' + y2 + '" width="' + o.k * U + '" height="' + h + '" rx="6" fill="' + BIG + '" stroke="' + INK + '" stroke-width="3"/>';
    if (o.cut) for (var i = 1; i < o.k; i++) s += '<line x1="' + (L + i * U) + '" y1="' + y2 + '" x2="' + (L + i * U) + '" y2="' + (y2 + h) + '" stroke="' + INK + '" stroke-width="2" stroke-dasharray="5 4"/>';
    if (o.cut && o.each) for (var j = 0; j < o.k; j++) s += '<text x="' + (L + j * U + U / 2) + '" y="' + (y2 + 25) + '" text-anchor="middle" class="nw-small">' + o.each + '</text>';
    // 下面整條的大括號和總數
    var x1 = L, x2 = L + o.k * U, by = y2 + h + 8;
    s += '<path d="M' + x1 + ' ' + by + ' q0 10 10 10 H' + ((x1 + x2) / 2 - 8) + ' l8 8 l8 -8 H' + (x2 - 10) + ' q10 0 10 -10" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<text x="' + (x1 + x2) / 2 + '" y="' + (by + 40) + '" text-anchor="middle" class="nw-num' + (o.total === '?' ? ' nw-ask' : '') + '">' + o.total + '</text>';
    // 1 倍的虛線對齊
    s += '<line x1="' + (L + U) + '" y1="' + (y1 + h) + '" x2="' + (L + U) + '" y2="' + y2 + '" stroke="#D9483B" stroke-width="2" stroke-dasharray="4 4"/>';
    return s + '</svg>';
  }

  var PEOPLE = [['弟弟', '哥哥'], ['妹妹', '姐姐'], ['小華', '小明'], ['安安', '平平']];
  var THINGS = [['張', '貼紙'], ['顆', '彈珠'], ['本', '故事書'], ['枝', '鉛筆'], ['朵', '花']];
  var GROUPS = [
    { per: '盤', it: '草莓', u: '顆', c: '#E8574F' }, { per: '盒', it: '雞蛋', u: '顆', c: '#FFF3D6' },
    { per: '袋', it: '橘子', u: '顆', c: '#F59A3C' }, { per: '串', it: '葡萄', u: '顆', c: '#8E7CC3' },
    { per: '包', it: '糖果', u: '顆', c: '#5DB4A0' }];
  var LEGS = [{ per: '隻', it: '兔子', part: '腳', a: 4 }, { per: '輛', it: '三輪車', part: '輪子', a: 3 }, { per: '隻', it: '螃蟹', part: '腳', a: 8 }, { per: '個', it: '人', part: '手', a: 2 }, { per: '隻', it: '蜘蛛', part: '腳', a: 8 }];

  function ex(lines) { return lines.map(function (l) { return '<p class="ex-line">' + l + '</p>'; }).join(''); }
  function fill(o) { o.kind = 'fill'; o.wide = true; o.fields = [{ label: o.unit, ans: o.ans }]; o.answer = o.ans + ' ' + o.unit; return o; }

  function groups() {
    if (Math.random() < .3) { // 每隻幾隻腳
      var g = pick(LEGS), b = R(3, 9), a = g.a;
      return fill({ text: '1 ' + g.per + g.it + '有 ' + a + ' 個' + g.part + '。' + b + ' ' + g.per + g.it + '一共有幾個' + g.part + '？',
        visual: platesSVG(a, b, '#C9B79C'), ans: a * b, unit: '個', review: b + ' ' + g.per + g.it + '的' + g.part,
        hint: '每' + g.per + ' ' + a + ' 個，有 ' + b + ' ' + g.per + '，就是 ' + b + ' 個 ' + a + '：' + a + ' × ' + b + '。',
        explain: ex([b + ' 個 ' + a + ' 就是 ' + a + ' 的 ' + b + ' 倍', a + ' × ' + b + ' ＝ <b>' + a * b + '</b> 個']) });
    }
    var G = pick(GROUPS), a2 = R(2, 9), b2 = R(2, 9);
    return fill({ text: '每' + G.per + '有 ' + a2 + ' ' + G.u + G.it + '，' + b2 + ' ' + G.per + '一共有幾' + G.u + '？',
      visual: platesSVG(a2, b2, G.c), ans: a2 * b2, unit: G.u, review: '每' + G.per + ' ' + a2 + ' ' + G.u + '，' + b2 + ' ' + G.per,
      hint: '一' + G.per + '一' + G.per + '數：' + b2 + ' 個 ' + a2 + '，用乘的：' + a2 + ' × ' + b2 + '。',
      explain: ex([b2 + ' ' + G.per + '，每' + G.per + ' ' + a2 + ' ' + G.u + '，就是 ' + b2 + ' 個 ' + a2, a2 + ' × ' + b2 + ' ＝ <b>' + a2 * b2 + '</b> ' + G.u]) });
  }
  function times() {
    var p = pick(PEOPLE), t = pick(THINGS), a = R(2, 9), k = R(2, 9);
    return fill({ text: p[0] + '有 ' + a + ' ' + t[0] + t[1] + '，' + p[1] + '的' + t[1] + '是' + p[0] + '的 ' + k + ' 倍。' + p[1] + '有幾' + t[0] + '？',
      visual: barsSVG({ n1: p[0], n2: p[1], top: a, k: k, cut: true, each: a, total: '?' }), ans: a * k, unit: t[0], review: p[0] + ' ' + a + '，' + p[1] + '是 ' + k + ' 倍',
      hint: k + ' 倍就是 ' + k + ' 個' + p[0] + '那麼多：' + k + ' 個 ' + a + '，' + a + ' × ' + k + '。',
      explain: ex([p[1] + '有 ' + k + ' 個 ' + a + ' ' + t[0], a + ' × ' + k + ' ＝ <b>' + a * k + '</b> ' + t[0]]) });
  }
  function howmany() {
    var c = pick([['紅花', '黃花', '朵'], ['白球', '黑球', '顆'], ['小雞', '小鴨', '隻'], ['蘋果', '橘子', '顆']]), a = R(2, 9), k = R(2, 9), big = a * k;
    return fill({ text: c[0] + '有 ' + a + ' ' + c[2] + '，' + c[1] + '有 ' + big + ' ' + c[2] + '。' + c[1] + '是' + c[0] + '的幾倍？',
      visual: barsSVG({ n1: c[0], n2: c[1], top: a, k: k, cut: false, total: big }), ans: k, unit: '倍', review: c[0] + ' ' + a + '，' + c[1] + ' ' + big,
      hint: big + ' 裡面有幾個 ' + a + '？想 ' + a + ' 的九九：' + a + ' × □ ＝ ' + big + '。',
      explain: ex([a + ' × ' + k + ' ＝ ' + big + '，' + big + ' 裡面有 ' + k + ' 個 ' + a, c[1] + '是' + c[0] + '的 <b>' + k + '</b> 倍']) });
  }
  function one() {
    var p = pick(PEOPLE), t = pick(THINGS), a = R(2, 9), k = R(2, 9), big = a * k;
    return fill({ text: p[1] + '有 ' + big + ' ' + t[0] + t[1] + '，是' + p[0] + '的 ' + k + ' 倍。' + p[0] + '有幾' + t[0] + '？',
      visual: barsSVG({ n1: p[0], n2: p[1], top: '?', k: k, cut: true, total: big }), ans: a, unit: t[0], review: p[1] + ' ' + big + '，是' + p[0] + '的 ' + k + ' 倍',
      hint: p[1] + '是 ' + k + ' 個' + p[0] + '：□ × ' + k + ' ＝ ' + big + '，想九九找 □。',
      explain: ex([p[0] + '的 ' + k + ' 倍是 ' + big + '，□ × ' + k + ' ＝ ' + big, a + ' × ' + k + ' ＝ ' + big + '，' + p[0] + '有 <b>' + a + '</b> ' + t[0]]) });
  }

  function genNineWord() {
    var r = Math.random(), q = r < .3 ? groups() : r < .6 ? times() : r < .8 ? howmany() : one();
    q.say = q.text.replace(/ /g, '');
    return q;
  }

  var STAGE = { id: '99-2', mode: 'round', tut: 'ninew', ic: '🍎', label: '九九應用題', name: '九九應用題：幾個幾、幾倍', desc: '看圖想一想：是幾個幾？是幾倍？', gen: genNineWord };
  var MQ = root.MathQ = root.MathQ || {};
  [MQ.UNITS, MQ.G4, MQ.G5, MQ.G6].forEach(function (units) {
    (units || []).forEach(function (u) { if (String(u.id) === '99' && !u.stages.some(function (s) { return s.id === STAGE.id; })) u.stages.push(STAGE); });
  });
  MQ.genNineWord = genNineWord;
  if (typeof module !== 'undefined' && module.exports) module.exports = { genNineWord: genNineWord, STAGE: STAGE };
})(typeof window !== 'undefined' ? window : globalThis);
