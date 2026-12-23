/*
 * 下學期應用題題庫（格式和 js/wordq.js 一樣）
 *   MathQ.WORD['3b'|'4b'|'5b'|'6b'][單元 id]
 * 題目裡的數字都要用得到（12、1、3.14 例外），照步驟算會得到答案。
 */
(function (root) {
  'use strict';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function d(x) { return String(+x.toFixed(2)); } // 小數去掉多餘的 0
  var NAMES = ['小明', '小華', '小美', '阿傑', '安安', '小真', '平平', '小宇'];
  function who() { return pick(NAMES); }
  function step(ans, wrongs, why, extra) {
    var o = [ans]; wrongs.forEach(function (w) { if (o.indexOf(w) < 0 && o.length < 3) o.push(w); });
    var s = { opts: shuffle(o), ans: ans, why: why }; for (var k in extra || {}) s[k] = extra[k]; return s;
  }
  function P(o) { o.ask = o.ask == null ? o.sents.length - 1 : o.ask; o.opt = o.opt || []; return o; }
  function S(e) { return String(e); }
  var W = (root.MathQ || {}).WORD || {};

  /* ========== 三下（南一） ========== */
  var A = {};
  A[1] = function () { // 除法
    var k = R(3, 9), q = R(21, 160), n = k * q;
    return P({ sents: ['圖書室有 ' + n + ' 本書，', '平分裝成 ' + k + ' 箱，', '每箱裝幾本書？'], use: [S(n), S(k)],
      steps: [step(n + ' ÷ ' + k, [n + ' × ' + k, n + ' － ' + k], '平分，用除的。', { expr: n + ' ÷ ' + k })], ans: q, unit: '本', explain: n + ' ÷ ' + k + ' ＝ ' + q });
  };
  A[2] = function () { // 公升和毫升
    var L = R(2, 5), x = R(15, 30) * 10, n = R(3, 6);
    return P({ sents: ['一大瓶果汁有 ' + L + ' 公升，', '倒了 ' + n + ' 杯，', '每杯 ' + x + ' 毫升，', '瓶子裡還剩下幾毫升？'], use: [S(L), S(n), S(x)],
      steps: [step(x + ' × ' + n, [x + ' ＋ ' + n, x + ' ÷ ' + n], '先算倒掉多少毫升：' + n + ' 杯，每杯 ' + x + ' 毫升。', { expr: x + ' × ' + n }),
        step(L + ' × 1000 － □', [L + ' × 100 － □', L + ' － □'], L + ' 公升 ＝ ' + L * 1000 + ' 毫升，再減掉倒掉的。', { expr: L + ' × 1000 － □' })],
      ans: L * 1000 - x * n, unit: '毫升', explain: x + ' × ' + n + ' ＝ ' + x * n + '，' + L * 1000 + ' － ' + x * n + ' ＝ ' + (L * 1000 - x * n) });
  };
  A[3] = function () { // 時間
    var h = R(2, 4), m = R(5, 55), n = who();
    return P({ sents: [n + '去爬山，', '走了 ' + h + ' 小時 ' + m + ' 分鐘，', n + '一共走了幾分鐘？'], use: [S(h), S(m)],
      steps: [step(h + ' × 60 ＋ ' + m, [h + ' × 100 ＋ ' + m, h + ' ＋ ' + m], '1 小時 ＝ 60 分鐘，' + h + ' 小時 ＝ ' + h * 60 + ' 分鐘，再加 ' + m + ' 分鐘。', { expr: h + ' × 60 ＋ ' + m })],
      ans: h * 60 + m, unit: '分鐘', explain: h + ' × 60 ＋ ' + m + ' ＝ ' + (h * 60 + m) });
  };
  A[4] = function () { // 兩步驟
    var b = R(6, 12), c = R(3, 6), q = R(3, 9), a = c * q * b; if (a % b) return A[4](); var bx = a / b;
    if (bx < 2 || bx > 20) return A[4]();
    return P({ sents: ['老師買了 ' + bx + ' 盒餅乾，', '每盒有 ' + b + ' 片，', '平分給 ' + c + ' 組，', '每組分到幾片？'], use: [S(bx), S(b), S(c)],
      steps: [step(b + ' × ' + bx, [b + ' ＋ ' + bx, b + ' ÷ ' + bx], '先算一共有幾片。', { expr: b + ' × ' + bx }),
        step('□ ÷ ' + c, ['□ × ' + c, '□ － ' + c], '再平分給 ' + c + ' 組，用除的。', { expr: '□ ÷ ' + c })],
      ans: a / c, unit: '片', explain: b + ' × ' + bx + ' ＝ ' + a + '，' + a + ' ÷ ' + c + ' ＝ ' + a / c });
  };
  A[5] = function () { // 面積
    var l = R(5, 30), w = R(2, l - 1);
    return P({ sents: ['一張長方形色紙，', '長 ' + l + ' 公分、寬 ' + w + ' 公分，', '面積是幾平方公分？'], use: [S(l), S(w)],
      steps: [step(l + ' × ' + w, [l + ' ＋ ' + w, '（' + l + ' ＋ ' + w + '）× 2'], '長方形面積 ＝ 長 × 寬。', { expr: l + ' × ' + w })],
      ans: l * w, unit: '平方公分', explain: l + ' × ' + w + ' ＝ ' + l * w });
  };
  A[6] = function () { // 公斤和公克
    var kg = R(2, 6), g = R(1, 9) * 100, x = R(3, 15) * 50;
    return P({ sents: ['一袋麵粉重 ' + kg + ' 公斤 ' + g + ' 公克，', '做麵包用掉 ' + x + ' 公克，', '還剩下幾公克？'], use: [S(kg), S(g), S(x)],
      steps: [step(kg + ' × 1000 ＋ ' + g, [kg + ' × 100 ＋ ' + g, kg + ' ＋ ' + g], '先換成公克：1 公斤 ＝ 1000 公克。', { expr: kg + ' × 1000 ＋ ' + g }),
        step('□ － ' + x, ['□ ＋ ' + x, x + ' － □'], '用掉了，用減的。', { expr: '□ － ' + x })],
      ans: kg * 1000 + g - x, unit: '公克', explain: kg + ' 公斤 ' + g + ' 公克 ＝ ' + (kg * 1000 + g) + ' 公克，' + (kg * 1000 + g) + ' － ' + x + ' ＝ ' + (kg * 1000 + g - x) });
  };
  A[7] = function () { // 分數的加減
    var dd = R(5, 12), a = R(1, dd - 2), b = R(1, dd - 1 - a);
    return P({ sents: ['一個蛋糕平分成 ' + dd + ' 塊，', '哥哥吃了 ' + a + '/' + dd + ' 個，', '弟弟吃了 ' + b + '/' + dd + ' 個，', '兩人一共吃了幾分之幾個？'], use: [S(dd), a + '/' + dd, b + '/' + dd],
      steps: [step(a + '/' + dd + ' ＋ ' + b + '/' + dd, [a + '/' + dd + ' × ' + b + '/' + dd, Math.max(a, b) + '/' + dd + ' － ' + Math.min(a, b) + '/' + dd], '兩人吃的合起來，用加的；分母一樣，分子相加。', { expr: a + '/' + dd + ' ＋ ' + b + '/' + dd })],
      ans: (a + b) + '/' + dd, unit: '個', explain: a + '/' + dd + ' ＋ ' + b + '/' + dd + ' ＝ ' + (a + b) + '/' + dd });
  };
  A[8] = function () { // 乘除的應用
    var p = R(15, 95), n = R(3, 9), pay = pick([500, 1000]); if (p * n >= pay) return A[8]();
    return P({ sents: ['一本故事書 ' + p + ' 元，', '媽媽買了 ' + n + ' 本，', '付了 ' + pay + ' 元，', '要找回多少元？'], use: [S(p), S(n), S(pay)],
      steps: [step(p + ' × ' + n, [p + ' ＋ ' + n, p + ' ÷ ' + n], '先算買書一共要多少錢。', { expr: p + ' × ' + n }),
        step(pay + ' － □', ['□ － ' + pay, pay + ' ＋ □'], '付的錢減掉要花的錢，就是找回的錢。', { expr: pay + ' － □' })],
      ans: pay - p * n, unit: '元', explain: p + ' × ' + n + ' ＝ ' + p * n + '，' + pay + ' － ' + p * n + ' ＝ ' + (pay - p * n) });
  };
  A[9] = function () { // 小數
    var a = R(31, 89), b = R(11, a - 5); if (a % 10 === 0 || b % 10 === 0 || (a - b) % 10 === 0) return A[9]();
    var x = d(a / 10), y = d(b / 10);
    return P({ sents: ['一條繩子長 ' + x + ' 公尺，', '剪掉 ' + y + ' 公尺，', '還剩下幾公尺？'], use: [x, y],
      steps: [step(x + ' － ' + y, [x + ' ＋ ' + y, x + ' × ' + y], '剪掉了，用減的；小數點要對齊。', { expr: x + ' － ' + y })],
      ans: d((a - b) / 10), unit: '公尺', explain: x + ' － ' + y + ' ＝ ' + d((a - b) / 10) });
  };
  A[10] = function () { // 報讀表格
    var f = shuffle(['蘋果', '香蕉', '芭樂', '西瓜']), v = [R(8, 16), R(2, 7), R(3, 9)];
    if (v[2] === v[1]) v[2]++;
    return P({ sents: ['看統計表：', '喜歡' + f[0] + '的有 ' + v[0] + ' 人、喜歡' + f[1] + '的有 ' + v[1] + ' 人、喜歡' + f[2] + '的有 ' + v[2] + ' 人。', '喜歡' + f[0] + '的比喜歡' + f[1] + '的多幾人？'], use: v.map(S),
      steps: [step(v[0] + ' － ' + v[1], [v[0] + ' ＋ ' + v[1], v[0] + ' － ' + v[2]], '問的是' + f[0] + '和' + f[1] + '差多少，用減的；' + f[2] + '用不到。', { expr: v[0] + ' － ' + v[1] })],
      ans: v[0] - v[1], unit: '人', explain: v[0] + ' － ' + v[1] + ' ＝ ' + (v[0] - v[1]) });
  };

  /* ========== 四下（翰林） ========== */
  var B = {};
  B[1] = function () { // 概數
    var n = R(10000, 98999), h = Math.floor(n / 100) % 10, up = h >= 5, ans = Math.round(n / 1000) * 1000, low = Math.floor(n / 1000) * 1000;
    if (ans === low && up) return B[1]();
    return P({ sents: ['一場演唱會來了 ' + n + ' 人，', '用四捨五入法取概數到千位，', '大約是多少人？'], use: [S(n)],
      steps: [step('百位是 ' + h + '，' + (up ? '要進位' : '要捨去'), ['百位是 ' + h + '，' + (up ? '要捨去' : '要進位'), '看個位'], '取到千位，要看下一位（百位）：5 以上進位，4 以下捨去。', { val: ans })],
      ans: ans, unit: '人', explain: n + ' 的百位是 ' + h + '，' + (up ? '進位' : '捨去') + '，大約是 ' + ans });
  };
  B[2] = function () { // 四則運算
    var p = R(12, 45), n = R(3, 9), m = pick([500, 1000]); if (p * n >= m) return B[2]();
    return P({ sents: [who() + '帶了 ' + m + ' 元，', '買了 ' + n + ' 枝筆，每枝 ' + p + ' 元，', '還剩下多少元？'], use: [S(m), S(n), S(p)],
      steps: [step(m + ' － ' + p + ' × ' + n, ['（' + m + ' － ' + p + '）× ' + n, m + ' ＋ ' + p + ' × ' + n], '一個算式：先乘（買筆的錢），再從帶的錢減掉。', { expr: m + ' － ' + p + ' × ' + n })],
      ans: m - p * n, unit: '元', explain: m + ' － ' + p + ' × ' + n + ' ＝ ' + m + ' － ' + p * n + ' ＝ ' + (m - p * n) });
  };
  B[3] = function () { // 四邊形
    var a = R(6, 30), b = R(3, a - 1);
    return P({ sents: ['一個平行四邊形，', '兩條相鄰的邊長 ' + a + ' 公分和 ' + b + ' 公分，', '周長是幾公分？'], use: [S(a), S(b)],
      steps: [step(a + ' ＋ ' + b, [a + ' × ' + b, a + ' － ' + b], '先算一組相鄰的邊。', { expr: a + ' ＋ ' + b }),
        step('□ × 2', ['□ × 4', '□ ＋ 2'], '平行四邊形對邊一樣長，有 2 組，乘 2。', { expr: '□ × 2' })],
      ans: (a + b) * 2, unit: '公分', explain: '（' + a + ' ＋ ' + b + '）× 2 ＝ ' + (a + b) * 2 });
  };
  B[4] = function () { // 分數（一）
    var dd = R(3, 9), a = R(1, dd - 1), n = R(2, 6);
    return P({ sents: ['每杯果汁有 ' + a + '/' + dd + ' 公升，', '喝了 ' + n + ' 杯，', '一共喝了幾公升？'], use: [a + '/' + dd, S(n)],
      steps: [step(a + '/' + dd + ' × ' + n, [a + '/' + dd + ' ＋ ' + n, a + '/' + dd + ' ÷ ' + n], n + ' 杯，每杯 ' + a + '/' + dd + ' 公升，就是 ' + n + ' 個 ' + a + '/' + dd + '，用乘的。', { expr: a + '/' + dd + ' × ' + n })],
      ans: a * n + '/' + dd, unit: '公升', explain: a + '/' + dd + ' × ' + n + ' ＝ ' + a * n + '/' + dd });
  };
  B[5] = function () { // 形體的大小
    var a = R(3, 15), b = R(2, 12), c = R(2, 10);
    return P({ sents: ['一個長方體盒子，', '長 ' + a + ' 公分、寬 ' + b + ' 公分、高 ' + c + ' 公分，', '體積是幾立方公分？'], use: [S(a), S(b), S(c)],
      steps: [step(a + ' × ' + b + ' × ' + c, [a + ' ＋ ' + b + ' ＋ ' + c, a + ' × ' + b], '長方體體積 ＝ 長 × 寬 × 高。', { expr: a + ' × ' + b + ' × ' + c })],
      ans: a * b * c, unit: '立方公分', explain: a + ' × ' + b + ' × ' + c + ' ＝ ' + a * b * c });
  };
  B[6] = function () { // 小數乘法
    var x = R(12, 39), n = R(3, 9); if (x % 10 === 0) return B[6](); var xs = d(x / 10);
    return P({ sents: ['一瓶水有 ' + xs + ' 公升，', '買了 ' + n + ' 瓶，', '一共有幾公升？'], use: [xs, S(n)],
      steps: [step(xs + ' × ' + n, [xs + ' ＋ ' + n, xs + ' ÷ ' + n], n + ' 瓶，每瓶 ' + xs + ' 公升，用乘的。', { expr: xs + ' × ' + n })],
      ans: d(x * n / 10), unit: '公升', explain: xs + ' × ' + n + ' ＝ ' + d(x * n / 10) });
  };
  B[7] = function () { // 周長與面積
    var s = R(3, 25), p = s * 4;
    return P({ sents: ['一個正方形花圃，', '周長是 ' + p + ' 公尺，', '面積是幾平方公尺？'], use: [S(p)],
      steps: [step(p + ' ÷ 4', [p + ' ÷ 2', p + ' × 4'], '正方形 4 個邊一樣長：周長 ÷ 4 ＝ 邊長。', { expr: p + ' ÷ 4' }),
        step('□ × □', ['□ × 4', '□ ＋ □'], '正方形面積 ＝ 邊長 × 邊長。', { expr: '□ × □' })],
      ans: s * s, unit: '平方公尺', explain: p + ' ÷ 4 ＝ ' + s + '，' + s + ' × ' + s + ' ＝ ' + s * s });
  };
  B[8] = function () { // 分數（二）
    var dd = R(3, 9), x = R(dd + 1, dd * 3), y = R(1, x - 1);
    return P({ sents: ['一桶水有 ' + x + '/' + dd + ' 公升，', '用掉 ' + y + '/' + dd + ' 公升，', '還剩下幾公升？'], use: [x + '/' + dd, y + '/' + dd],
      steps: [step(x + '/' + dd + ' － ' + y + '/' + dd, [x + '/' + dd + ' ＋ ' + y + '/' + dd, x + '/' + dd + ' × ' + y + '/' + dd], '用掉了，用減的；分母一樣，分子相減。', { expr: x + '/' + dd + ' － ' + y + '/' + dd })],
      ans: (x - y) + '/' + dd, unit: '公升', explain: x + '/' + dd + ' － ' + y + '/' + dd + ' ＝ ' + (x - y) + '/' + dd });
  };
  B[9] = function () { // 時間的計算
    var a = R(2, 6), b = R(2, 23);
    return P({ sents: ['露營活動一共 ' + a + ' 日 ' + b + ' 小時，', '一共是幾小時？'], use: [S(a), S(b)],
      steps: [step(a + ' × 24 ＋ ' + b, [a + ' × 60 ＋ ' + b, a + ' ＋ ' + b], '1 日 ＝ 24 小時。', { expr: a + ' × 24 ＋ ' + b })],
      ans: a * 24 + b, unit: '小時', explain: a + ' × 24 ＋ ' + b + ' ＝ ' + (a * 24 + b) });
  };
  B[10] = function () { // 規律
    var n = R(5, 30);
    return P({ sents: ['用火柴排一排正方形：', '排 1 個要 4 根，', '每多排 1 個，就多用 3 根。', '排 ' + n + ' 個正方形要幾根？'], use: ['4', '3', S(n)],
      steps: [step(n + ' － 1', [n + ' ＋ 1', n + ' × 4'], '第 1 個以外，還要多排（' + n + ' － 1）個。', { expr: n + ' － 1' }),
        step('4 ＋ □ × 3', ['□ × 4', '4 ＋ □'], '第 1 個 4 根，後面每個多 3 根。', { expr: '4 ＋ □ × 3' })],
      ans: 4 + (n - 1) * 3, unit: '根', explain: '4 ＋ ' + (n - 1) + ' × 3 ＝ ' + (4 + (n - 1) * 3) });
  };

  /* ========== 五下（翰林） ========== */
  var C = {};
  C[1] = function () { // 數的十進位結構
    var a = R(12, 95), b = R(3, 9);
    return P({ sents: ['玩具工廠一年生產 ' + a + ' 萬個玩具，', b + ' 年一共生產幾萬個？'], use: [S(a), S(b)],
      steps: [step(a + ' × ' + b, [a + ' ＋ ' + b, a + ' × 10000'], b + ' 年，每年 ' + a + ' 萬個，用乘的，單位還是「萬個」。', { expr: a + ' × ' + b })],
      ans: a * b, unit: '萬個', explain: a + ' × ' + b + ' ＝ ' + a * b + '（萬個）' });
  };
  C[2] = function () { // 分數乘法
    var bb = R(3, 8), a = R(1, bb - 1), x = bb * R(2, 9);
    return P({ sents: ['一箱蘋果重 ' + x + ' 公斤，', '賣掉了 ' + a + '/' + bb + ' 箱，', '賣掉的蘋果重幾公斤？'], use: [S(x), a + '/' + bb],
      steps: [step(x + ' × ' + a + '/' + bb, [x + ' ÷ ' + a + '/' + bb, x + ' － ' + a + '/' + bb], '求 ' + x + ' 的 ' + a + '/' + bb + '，用乘的。', { expr: x + ' × ' + a + '/' + bb })],
      ans: x * a / bb, unit: '公斤', explain: x + ' × ' + a + '/' + bb + ' ＝ ' + x * a / bb });
  };
  C[3] = function () { // 體積
    var a = R(20, 60), b = R(10, 40), c = R(5, 30);
    return P({ sents: ['長方體水族箱裡面長 ' + a + ' 公分、寬 ' + b + ' 公分，', '水深 ' + c + ' 公分，', '水的體積是幾立方公分？'], use: [S(a), S(b), S(c)],
      steps: [step(a + ' × ' + b + ' × ' + c, [a + ' × ' + b, a + ' ＋ ' + b + ' ＋ ' + c], '水也是長方體：長 × 寬 × 水深。', { expr: a + ' × ' + b + ' × ' + c })],
      ans: a * b * c, unit: '立方公分', explain: a + ' × ' + b + ' × ' + c + ' ＝ ' + a * b * c });
  };
  C[4] = function () { // 小數乘法
    var p = R(20, 90), x = R(12, 49); if (x % 10 === 0) return C[4](); var xs = d(x / 10);
    return P({ sents: ['花布每公尺 ' + p + ' 元，', '媽媽買了 ' + xs + ' 公尺，', '要付多少元？'], use: [S(p), xs],
      steps: [step(p + ' × ' + xs, [p + ' ÷ ' + xs, p + ' ＋ ' + xs], xs + ' 公尺，每公尺 ' + p + ' 元，用乘的。', { expr: p + ' × ' + xs })],
      ans: d(p * x / 10), unit: '元', explain: p + ' × ' + xs + ' ＝ ' + d(p * x / 10) });
  };
  C[5] = function () { // 生活中的大單位
    var a = R(2, 9), n = R(3, 9);
    return P({ sents: ['一輛卡車可以載 ' + a + ' 公噸的沙，', '載了 ' + n + ' 車，', '一共載了幾公斤？'], use: [S(a), S(n)],
      steps: [step(a + ' × ' + n, [a + ' ＋ ' + n, a + ' ÷ ' + n], '先算一共幾公噸。', { expr: a + ' × ' + n }),
        step('□ × 1000', ['□ × 100', '□ ÷ 1000'], '1 公噸 ＝ 1000 公斤。', { expr: '□ × 1000' })],
      ans: a * n * 1000, unit: '公斤', explain: a + ' × ' + n + ' ＝ ' + a * n + ' 公噸 ＝ ' + a * n * 1000 + ' 公斤' });
  };
  C[6] = function () { // 時間的乘除
    var m = R(2, 6), s = R(5, 55), n = R(3, 8), N = who();
    return P({ sents: [N + '跑一圈要 ' + m + ' 分 ' + s + ' 秒，', '跑了 ' + n + ' 圈，', '一共跑了幾秒？'], use: [S(m), S(s), S(n)],
      steps: [step(m + ' × 60 ＋ ' + s, [m + ' × 100 ＋ ' + s, m + ' ＋ ' + s], '先把一圈換成秒：1 分 ＝ 60 秒。', { expr: m + ' × 60 ＋ ' + s }),
        step('□ × ' + n, ['□ ＋ ' + n, '□ ÷ ' + n], n + ' 圈，用乘的。', { expr: '□ × ' + n })],
      ans: (m * 60 + s) * n, unit: '秒', explain: m + ' 分 ' + s + ' 秒 ＝ ' + (m * 60 + s) + ' 秒，' + (m * 60 + s) + ' × ' + n + ' ＝ ' + (m * 60 + s) * n });
  };
  C[7] = function () { // 容積
    var a = R(2, 6) * 10, b = R(2, 5) * 10, c = R(2, 5) * 10;
    return P({ sents: ['一個水箱裡面長 ' + a + ' 公分、寬 ' + b + ' 公分、高 ' + c + ' 公分，', '可以裝幾公升的水？'], use: [S(a), S(b), S(c)],
      steps: [step(a + ' × ' + b + ' × ' + c, [a + ' ＋ ' + b + ' ＋ ' + c, a + ' × ' + b], '先算容積（立方公分）。', { expr: a + ' × ' + b + ' × ' + c }),
        step('□ ÷ 1000', ['□ ÷ 100', '□ × 1000'], '1 公升 ＝ 1000 立方公分。', { expr: '□ ÷ 1000' })],
      ans: a * b * c / 1000, unit: '公升', explain: a * b * c + ' 立方公分 ＝ ' + a * b * c / 1000 + ' 公升' });
  };
  C[8] = function () { // 百分率
    var n = R(1, 2) * 20 + pick([0, 5]), p = R(1, 19) * 5; if ((n * p) % 100) return C[8]();
    return P({ sents: ['班上有 ' + n + ' 人，', '戴眼鏡的人占全班的 ' + p + '％，', '戴眼鏡的有幾人？'], use: [S(n), S(p)],
      steps: [step(n + ' × ' + p + ' ÷ 100', [n + ' ÷ ' + p, n + ' × ' + p], p + '％ 就是 ' + p + '/100，全部 × 百分率。', { expr: n + ' × ' + p + ' ÷ 100' })],
      ans: n * p / 100, unit: '人', explain: n + ' × ' + p + '％ ＝ ' + n * p / 100 });
  };
  C[9] = function () { // 表面積
    var a = R(3, 20);
    return P({ sents: ['一個正方體禮物盒，', '邊長 ' + a + ' 公分，', '要把它包起來，至少要幾平方公分的包裝紙？'], use: [S(a)],
      steps: [step(a + ' × ' + a, [a + ' × 4', a + ' × ' + a + ' × ' + a], '先算一個面的面積。', { expr: a + ' × ' + a }),
        step('□ × 6', ['□ × 4', '□ × 12'], '正方體有 6 個一樣的面。', { expr: '□ × 6' })],
      ans: a * a * 6, unit: '平方公分', explain: a + ' × ' + a + ' ＝ ' + a * a + '，' + a * a + ' × 6 ＝ ' + a * a * 6 });
  };
  C[10] = function () { // 線對稱圖形
    var h = R(5, 40), p = h * 2;
    return P({ sents: ['一個線對稱圖形，', '對稱軸把它分成一模一樣的兩半，', '整個圖形的周長是 ' + p + ' 公分，', '對稱軸一邊的邊長加起來是幾公分？'], use: [S(p)],
      steps: [step(p + ' ÷ 2', [p + ' × 2', p + ' － 2'], '兩邊互相對應、一樣長，周長平分成兩半。', { expr: p + ' ÷ 2' })],
      ans: h, unit: '公分', explain: p + ' ÷ 2 ＝ ' + h });
  };

  /* ========== 六下（翰林） ========== */
  var D = {};
  D[1] = function () { // 小數與分數的四則運算
    var n = R(2, 6), r = R(2, 9), X = R(2, 15), A0 = r * n + X; if (A0 % 10 === 0 || X % 10 === 0) return D[1]();
    var as = d(A0 / 10), xs = d(X / 10);
    return P({ sents: ['一瓶果汁有 ' + as + ' 公升，', '先倒了 ' + xs + ' 公升，', '剩下的平分給 ' + n + ' 個人，', '每人分到幾公升？'], use: [as, xs, S(n)],
      steps: [step(as + ' － ' + xs, [as + ' ＋ ' + xs, as + ' ÷ ' + n], '先算剩下多少。', { expr: as + ' － ' + xs }),
        step('□ ÷ ' + n, ['□ × ' + n, '□ － ' + n], '再平分給 ' + n + ' 人，用除的。', { expr: '□ ÷ ' + n })],
      ans: d(r / 10), unit: '公升', explain: as + ' － ' + xs + ' ＝ ' + d(r * n / 10) + '，' + d(r * n / 10) + ' ÷ ' + n + ' ＝ ' + d(r / 10) });
  };
  D[2] = function () { // 圓面積
    var r = R(2, 10);
    return P({ sents: ['圓形花圃的半徑是 ' + r + ' 公尺，', '面積大約是幾平方公尺？（圓周率用 3.14）'], use: [S(r)],
      steps: [step(r + ' × ' + r + ' × 3.14', [r + ' × 2 × 3.14', r + ' × 3.14'], '圓面積 ＝ 半徑 × 半徑 × 圓周率。', { expr: r + ' × ' + r + ' × 3.14' })],
      ans: d(r * r * 3.14), unit: '平方公尺', explain: r + ' × ' + r + ' × 3.14 ＝ ' + d(r * r * 3.14) });
  };
  D[3] = function () { // 速率
    var s = R(30, 90), h = R(2, 5), x = R(10, 80);
    return P({ sents: ['汽車時速 ' + s + ' 公里，', '開了 ' + h + ' 小時後，', '離目的地還有 ' + x + ' 公里，', '全程是幾公里？'], use: [S(s), S(h), S(x)],
      steps: [step(s + ' × ' + h, [s + ' ÷ ' + h, s + ' ＋ ' + h], '先算已經走了多遠：距離 ＝ 速率 × 時間。', { expr: s + ' × ' + h }),
        step('□ ＋ ' + x, ['□ － ' + x, '□ × ' + x], '走過的加上還沒走的，就是全程。', { expr: '□ ＋ ' + x })],
      ans: s * h + x, unit: '公里', explain: s + ' × ' + h + ' ＝ ' + s * h + '，' + s * h + ' ＋ ' + x + ' ＝ ' + (s * h + x) });
  };
  D[4] = function () { // 圓形圖
    var n = R(2, 8) * 20, p = R(6, 12) * 5, q = R(1, p / 5 - 1) * 5;
    return P({ sents: ['全校 ' + n + ' 人調查最喜歡的運動，', '圓形圖上籃球占 ' + p + '％，', '跳繩占 ' + q + '％，', '喜歡籃球的比喜歡跳繩的多幾人？'], use: [S(n), S(p), S(q)],
      steps: [step(p + ' － ' + q, [p + ' ＋ ' + q, n + ' － ' + p], '先算多了幾 ％。', { expr: p + ' － ' + q }),
        step(n + ' × □ ÷ 100', [n + ' ÷ □', n + ' － □'], '全部人數 × 百分率。', { expr: n + ' × □ ÷ 100' })],
      ans: n * (p - q) / 100, unit: '人', explain: p + '％ － ' + q + '％ ＝ ' + (p - q) + '％，' + n + ' × ' + (p - q) + '％ ＝ ' + n * (p - q) / 100 });
  };
  D[5] = function () { // 怎麼解題：平均
    var avg = R(70, 95), a = avg + R(-8, 8), b = avg + R(-8, 8), c = avg * 3 - a - b;
    if (c > 100 || c < 40 || a > 100 || b > 100 || new Set([a, b, c]).size < 3) return D[5]();
    return P({ sents: [who() + '三次數學考試分別考了 ' + a + ' 分、' + b + ' 分和 ' + c + ' 分，', '平均是幾分？'], use: [S(a), S(b), S(c)],
      steps: [step(a + ' ＋ ' + b + ' ＋ ' + c, [a + ' × ' + b, c + ' ÷ 3'], '先算總分。', { expr: a + ' ＋ ' + b + ' ＋ ' + c }),
        step('□ ÷ 3', ['□ × 3', '□ ÷ 2'], '總分 ÷ 次數 ＝ 平均。', { expr: '□ ÷ 3' })],
      ans: avg, unit: '分', explain: a + ' ＋ ' + b + ' ＋ ' + c + ' ＝ ' + avg * 3 + '，' + avg * 3 + ' ÷ 3 ＝ ' + avg });
  };
  D[6] = function () { // 角柱與圓柱
    var a = R(2, 10) * 2, b = R(3, 15), h = R(3, 20);
    return P({ sents: ['三角柱的底面是三角形，', '三角形的底 ' + a + ' 公分、高 ' + b + ' 公分，', '柱高 ' + h + ' 公分，', '三角柱的體積是幾立方公分？'], use: [S(a), S(b), S(h)],
      steps: [step(a + ' × ' + b + ' ÷ 2', [a + ' × ' + b, a + ' ＋ ' + b], '先算底面積：三角形 ＝ 底 × 高 ÷ 2。', { expr: a + ' × ' + b + ' ÷ 2' }),
        step('□ × ' + h, ['□ ＋ ' + h, '□ ÷ ' + h], '柱體體積 ＝ 底面積 × 柱高。', { expr: '□ × ' + h })],
      ans: a * b / 2 * h, unit: '立方公分', explain: a + ' × ' + b + ' ÷ 2 ＝ ' + a * b / 2 + '，' + a * b / 2 + ' × ' + h + ' ＝ ' + a * b / 2 * h });
  };

  function ok(p) {
    var toks = p.sents.join('').match(/\d+(?:\.\d+)?(?:\/\d+)?/g) || [];
    var three = p.steps.every(function (st) { return st.opts.length === 3; });
    return three && !root.MathQ.wordClash(p) && p.use.every(function (v) { return toks.indexOf(v) >= 0; }) && toks.every(function (t) { return p.use.indexOf(t) >= 0 || ['12', '1', '3.14'].indexOf(t) >= 0; });
  }
  [A, B, C, D].forEach(function (G, i) {
    Object.keys(G).forEach(function (k) {
      var raw = G[k];
      G[k] = function () { for (var j = 0; j < 50; j++) { var p = raw(); if (ok(p)) return p; } return raw(); };
    });
    G['99'] = (W[String(i + 3)] || {})['99'];
  });
  root.MathQ = root.MathQ || {};
  root.MathQ.WORD = root.MathQ.WORD || {};
  root.MathQ.WORD['3b'] = A; root.MathQ.WORD['4b'] = B; root.MathQ.WORD['5b'] = C; root.MathQ.WORD['6b'] = D;
})(typeof window !== 'undefined' ? window : globalThis);
