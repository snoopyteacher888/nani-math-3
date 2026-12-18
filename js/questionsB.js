/*
 * 下學期數學出題程式：三下（南一）、四下、五下、六下（翰林）
 * 單元依老師放在雲端硬碟「數學N下」資料夾裡的學習單（素養學習單、八格練習卷）整理，每個單元練最常錯的重點。
 * 題目格式和 questions.js、questions56.js 一樣：
 *   跑酷（run）：text, say, answer, options, hint, explain, lv（1 初階、2 中階、3 進階）
 *   快答（quiz）／分類（sort）／自己填（fill，答案都是整數；layout: 'frac' 是上分子、下分母）
 * 網站用 ?sem=2 打開下學期（js/common.js）。
 */
(function (root) {
  'use strict';

  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function frac(a, b) { return a + '/' + b; }
  function sfrac(a, b) { var g = gcd(a, b); a /= g; b /= g; return b === 1 ? String(a) : frac(a, b); }
  function mixed(n, d) { var w = Math.floor(n / d), r = n % d; return r === 0 ? String(w) : w === 0 ? frac(r, d) : w + '又' + frac(r, d); }
  function dstr(x) { return String(+(+x).toFixed(4)); }
  /* 小數：用整數算（x 是「幾個 0.1／0.01」），避免 0.1＋0.2 這種誤差 */
  function dv(n, places) { return dstr(n / Math.pow(10, places)); }
  function sayOf(t) {
    return String(t).replace(/(\d+)又(\d+)\/(\d+)/g, '$1又$3分之$2').replace(/(\d+)\/(\d+)/g, '$2分之$1').replace(/×/g, '乘以').replace(/÷/g, '除以')
      .replace(/＋/g, '加').replace(/－/g, '減').replace(/＝/g, '等於').replace(/…/g, '餘').replace(/[（(]/g, '，').replace(/[）)]/g, '，').replace(/％/g, '趴');
  }
  /* 把答案裡第一個數字改一點，當作錯的選項 */
  function nudge(a, d) { var done = false; return String(a).replace(/\d+(\.\d+)?/, function (m) { if (done) return m; done = true; var v = +m + d; return v > 0 ? dstr(v) : m; }); }
  function opts(answer, wrongs, n) {
    n = n || 3; var out = [String(answer)];
    wrongs.concat([nudge(answer, 1), nudge(answer, -1), nudge(answer, 10), nudge(answer, 2)]).forEach(function (w) {
      w = String(w); if (out.length < n && out.indexOf(w) < 0 && w !== '' && !/NaN|undefined|Infinity|^-|^0$/.test(w)) out.push(w);
    });
    return shuffle(out);
  }
  function ex(s) { return '<p class="ex-line">' + s + '</p>'; }
  /* 跑酷題（有選項） */
  function RQ(text, answer, wrongs, hint, how, lv, extra) {
    var q = { text: text, say: sayOf(text), answer: String(answer), options: opts(answer, wrongs), hint: hint, explain: ex(how), review: text, lv: lv };
    for (var k in extra || {}) q[k] = extra[k]; return q;
  }
  /* 快答題（小遊戲關卡） */
  function QQ(text, answer, wrongs, hint, how, extra) { var q = RQ(text, answer, wrongs, hint, how, 0, extra); q.kind = 'quiz'; delete q.lv; return q; }
  /* 自己填 */
  function FQ(text, fields, answer, hint, how, extra) {
    var q = { kind: 'fill', text: text, say: sayOf(text), fields: fields, answer: String(answer), hint: hint, explain: ex(how), review: text };
    for (var k in extra || {}) q[k] = extra[k]; return q;
  }
  function svgOpen(w, h, label, cls) { return '<svg class="' + (cls || 'shapes') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 20) + '" font-weight="700" fill="' + (o.c || '#2B2A28') + '">' + s + '</text>'; }
  /* 表格（報讀表格、統計表） */
  function tableSVG(title, head, rows) {
    var cw = Math.min(130, 520 / head.length), W = cw * head.length + 20, rh = 46, H = 50 + rh * (rows.length + 1) + 10, s = svgOpen(W, H, title, 'shapes chart');
    s += txt(W / 2, 30, title, { s: 22 });
    [head].concat(rows).forEach(function (r, i) {
      var y = 46 + i * rh;
      r.forEach(function (c, j) {
        s += '<rect x="' + (10 + j * cw) + '" y="' + y + '" width="' + cw + '" height="' + rh + '" fill="' + (i === 0 || j === 0 ? '#FFF1DC' : '#fff') + '" stroke="#B9AD98" stroke-width="2"/>';
        s += txt(10 + j * cw + cw / 2, y + 31, c, { s: 20 });
      });
    });
    return s + '</svg>';
  }
  function mix(list) { return function () { return pick(list)(); }; }

  /* =====================================================
   * 三下（南一）
   * ===================================================== */
  /* 1 除法 */
  function genDiv3() {
    var t = R(0, 2), b, q, r, a;
    if (t === 0) {
      b = R(2, 9); q = R(10, Math.floor(99 / b)); a = b * q;
      return RQ(a + ' ÷ ' + b + ' ＝ ？', q, [q + 1, q - 1, q + 10, a - b], '想：' + b + ' × 多少 ＝ ' + a + '？', a + ' ÷ ' + b + ' ＝ <b>' + q + '</b>（' + b + ' × ' + q + ' ＝ ' + a + '）', 1);
    }
    if (t === 1) {
      b = R(3, 9); q = R(10, Math.floor(98 / b)); r = R(1, b - 1); a = b * q + r;
      if (a > 99) return genDiv3();
      return RQ(a + ' ÷ ' + b + ' ＝ ？', q + ' … ' + r, [(q - 1) + ' … ' + (r + b), (q + 1) + ' … ' + r, q + ' … ' + (b - r)], '餘數一定要比除數 ' + b + ' 小。', b + ' × ' + q + ' ＝ ' + b * q + '，' + a + ' － ' + b * q + ' ＝ ' + r + '，答案是 <b>' + q + ' … ' + r + '</b>', 2);
    }
    b = R(2, 9); q = R(Math.max(12, Math.ceil(100 / b)), Math.floor(990 / b)); r = R(0, b - 1); a = b * q + r;
    if (a > 999 || a < 100) return genDiv3();
    var ans = r ? q + ' … ' + r : String(q);
    return RQ(a + ' ÷ ' + b + ' ＝ ？', ans, [r ? (q - 1) + ' … ' + (r + b) : (q - 1) + ' … ' + b, (q + 10) + (r ? ' … ' + r : ''), Math.floor(q / 10) + (r ? ' … ' + r : '')], '三位數除以一位數：從百位開始除，每一位都要商；不夠除就商 0。', a + ' ÷ ' + b + ' ＝ <b>' + ans + '</b>（驗算：' + b + ' × ' + q + (r ? ' ＋ ' + r : '') + ' ＝ ' + a + '）', 3);
  }
  function genDivFill() {
    var b = R(3, 9), q = R(11, Math.floor(400 / b)), r = R(0, b - 1), a = b * q + r;
    if (Math.random() < .5) return FQ(a + ' ÷ ' + b + ' ＝ ？ … ？（商和餘數）', [{ label: '商', ans: q }, { label: '餘數', ans: r }], q + ' … ' + r,
      '餘數要比除數 ' + b + ' 小；沒有剩就填 0。', a + ' ÷ ' + b + ' ＝ ' + q + ' … ' + r + '（' + b + ' × ' + q + ' ＋ ' + r + ' ＝ ' + a + '）');
    return FQ('？ ÷ ' + b + ' ＝ ' + q + ' … ' + r + '，被除數是多少？', [{ label: '', ans: a }], a, '驗算：除數 × 商 ＋ 餘數 ＝ 被除數。', b + ' × ' + q + ' ＋ ' + r + ' ＝ <b>' + a + '</b>');
  }
  /* 2 公升和毫升、6 公斤和公克（換算的規則一樣：1 大單位 ＝ 1000 小單位） */
  function unitFill(big, small) {
    return function () {
      var B = R(1, 9), s = pick([R(1, 9) * 10, R(1, 9), R(100, 999), R(10, 99)]), tot = B * 1000 + s;
      if (Math.random() < .5) return FQ(B + ' ' + big + ' ' + s + ' ' + small + ' ＝ ？ ' + small, [{ label: small, ans: tot }], tot + ' ' + small,
        '1 ' + big + ' ＝ 1000 ' + small + '；' + s + ' 只有' + (s < 10 ? '一' : s < 100 ? '兩' : '三') + '位數，前面要補 0。', B + ' ' + big + ' ＝ ' + B * 1000 + ' ' + small + '，' + B * 1000 + ' ＋ ' + s + ' ＝ <b>' + tot + '</b> ' + small);
      return FQ(tot + ' ' + small + ' ＝ ？ ' + big + ' ？ ' + small, [{ label: big, ans: B }, { label: small, ans: s }], B + ' ' + big + ' ' + s + ' ' + small,
        '每 1000 ' + small + '換成 1 ' + big + '。', tot + ' ' + small + ' ＝ <b>' + B + ' ' + big + ' ' + s + ' ' + small + '</b>');
    };
  }
  function unitCalc(big, small) {
    return function () {
      var t = R(0, 2), B1 = R(1, 8), B2 = R(1, 5), s1, s2, tot, ans, w;
      function S(v) { return Math.floor(v / 1000) + ' ' + big + ' ' + v % 1000 + ' ' + small; }
      if (t === 0) { s1 = R(100, 500); s2 = R(100, 999 - s1); tot = (B1 + B2) * 1000 + s1 + s2; ans = S(tot);
        return RQ(B1 + ' ' + big + ' ' + s1 + ' ' + small + ' ＋ ' + B2 + ' ' + big + ' ' + s2 + ' ' + small + ' ＝ ？', ans, [S(tot - 1000), (B1 + B2) + ' ' + big + ' ' + (s1 + s2 + 1) + ' ' + small], big + '和' + big + '加、' + small + '和' + small + '加。', B1 + ' ＋ ' + B2 + ' ＝ ' + (B1 + B2) + ' ' + big + '，' + s1 + ' ＋ ' + s2 + ' ＝ ' + (s1 + s2) + ' ' + small + '，答案是 <b>' + ans + '</b>', 1); }
      if (t === 1) { s1 = R(400, 900); s2 = R(1000 - s1 + 1, 999); tot = (B1 + B2) * 1000 + s1 + s2; ans = S(tot);
        return RQ(B1 + ' ' + big + ' ' + s1 + ' ' + small + ' ＋ ' + B2 + ' ' + big + ' ' + s2 + ' ' + small + ' ＝ ？', ans, [(B1 + B2) + ' ' + big + ' ' + (s1 + s2 - 1000) + ' ' + small, (B1 + B2) + ' ' + big + ' ' + (s1 + s2) + ' ' + small], small + '加起來超過 1000，要換成 1 ' + big + '（進位）。', s1 + ' ＋ ' + s2 + ' ＝ ' + (s1 + s2) + ' ' + small + ' ＝ 1 ' + big + ' ' + (s1 + s2 - 1000) + ' ' + small + '，答案是 <b>' + ans + '</b>', 2); }
      B1 = R(3, 9); B2 = R(1, B1 - 1); s1 = R(100, 500); s2 = R(s1 + 1, 999); tot = B1 * 1000 + s1 - (B2 * 1000 + s2); ans = S(tot);
      return RQ(B1 + ' ' + big + ' ' + s1 + ' ' + small + ' － ' + B2 + ' ' + big + ' ' + s2 + ' ' + small + ' ＝ ？', ans, [(B1 - B2) + ' ' + big + ' ' + (s2 - s1) + ' ' + small, (B1 - B2) + ' ' + big + ' ' + (1000 + s1 - s2) + ' ' + small], small + '不夠減，向' + big + '借 1，變成 1000 ' + small + '。', '借 1 ' + big + '：' + (1000 + s1) + ' － ' + s2 + ' ＝ ' + (1000 + s1 - s2) + ' ' + small + '，' + (B1 - 1) + ' － ' + B2 + ' ＝ ' + (B1 - 1 - B2) + ' ' + big + '，答案是 <b>' + ans + '</b>', 3);
    };
  }
  /* 3 時間 */
  function genTimeConv() {
    var t = R(0, 4), h, m, s, d;
    if (t === 0) { h = R(2, 6); return RQ(h + ' 小時 ＝ ？ 分鐘', h * 60, [h * 100, h * 10, h * 24], '1 小時 ＝ 60 分鐘。', h + ' × 60 ＝ <b>' + h * 60 + '</b> 分鐘', 1); }
    if (t === 1) { d = R(2, 5); return RQ(d + ' 日 ＝ ？ 小時', d * 24, [d * 60, d * 12, d * 20], '1 日 ＝ 24 小時。', d + ' × 24 ＝ <b>' + d * 24 + '</b> 小時', 1); }
    if (t === 2) { m = R(61, 239); if (m % 60 === 0) m++; return RQ(m + ' 分鐘 ＝ ？ 小時 ？ 分鐘', Math.floor(m / 60) + ' 小時 ' + m % 60 + ' 分鐘', [Math.floor(m / 100) + ' 小時 ' + m % 100 + ' 分鐘', (Math.floor(m / 60) + 1) + ' 小時 ' + m % 60 + ' 分鐘'], '每 60 分鐘換成 1 小時，不是 100！', m + ' ÷ 60 ＝ ' + Math.floor(m / 60) + ' … ' + m % 60 + '，答案是 <b>' + Math.floor(m / 60) + ' 小時 ' + m % 60 + ' 分鐘</b>', 2); }
    if (t === 3) { s = R(61, 299); if (s % 60 === 0) s++; return RQ(s + ' 秒 ＝ ？ 分 ？ 秒', Math.floor(s / 60) + ' 分 ' + s % 60 + ' 秒', [Math.floor(s / 100) + ' 分 ' + s % 100 + ' 秒', (Math.floor(s / 60) - 1) + ' 分 ' + (s % 60 + 60) + ' 秒'], '1 分 ＝ 60 秒。', s + ' ÷ 60 ＝ ' + Math.floor(s / 60) + ' … ' + s % 60 + '，答案是 <b>' + Math.floor(s / 60) + ' 分 ' + s % 60 + ' 秒</b>', 2); }
    var h1 = R(7, 10), m1 = pick([10, 15, 20, 30, 40, 45, 50]), dur = R(70, 200), e = h1 * 60 + m1 + dur, h2 = Math.floor(e / 60), m2 = e % 60;
    function clk(H, M) { return (H < 12 ? '上午 ' + H : '下午 ' + (H === 12 ? 12 : H - 12)) + ' 時 ' + (M ? M + ' 分' : ''); }
    var ans = Math.floor(dur / 60) + ' 小時 ' + dur % 60 + ' 分鐘';
    return RQ('從 ' + clk(h1, m1) + '到 ' + clk(h2, m2) + '，經過多久？', ans, [Math.floor(dur / 60) + ' 小時 ' + (dur % 60 + 40) + ' 分鐘', (Math.floor(dur / 60) + 1) + ' 小時 ' + dur % 60 + ' 分鐘', h2 - h1 + ' 小時 ' + Math.abs(m2 - m1) + ' 分鐘'], '先算到整點，再算剩下的；下午 1 時就是 13 時。', '經過 ' + dur + ' 分鐘 ＝ <b>' + ans + '</b>', 3);
  }
  function genTimeAdd() {
    var h1 = R(1, 5), m1 = R(10, 55), h2 = R(1, 4), m2 = R(10, 55);
    if (Math.random() < .5) { var tot = (h1 + h2) * 60 + m1 + m2;
      return FQ(h1 + ' 小時 ' + m1 + ' 分 ＋ ' + h2 + ' 小時 ' + m2 + ' 分 ＝ ？ 小時 ？ 分', [{ label: '小時', ans: Math.floor(tot / 60) }, { label: '分', ans: tot % 60 }], Math.floor(tot / 60) + ' 小時 ' + tot % 60 + ' 分',
        '分加分、小時加小時；分滿 60 要進位成 1 小時。', m1 + ' ＋ ' + m2 + ' ＝ ' + (m1 + m2) + ' 分' + (m1 + m2 >= 60 ? '，滿 60 進 1 小時' : '') + '，答案是 <b>' + Math.floor(tot / 60) + ' 小時 ' + tot % 60 + ' 分</b>'); }
    h1 = R(3, 8); h2 = R(1, h1 - 1); var a = h1 * 60 + m1, b = h2 * 60 + m2, d = a - b;
    return FQ(h1 + ' 小時 ' + m1 + ' 分 － ' + h2 + ' 小時 ' + m2 + ' 分 ＝ ？ 小時 ？ 分', [{ label: '小時', ans: Math.floor(d / 60) }, { label: '分', ans: d % 60 }], Math.floor(d / 60) + ' 小時 ' + d % 60 + ' 分',
      '分不夠減，向小時借 1，變成 60 分（不是 100）。', (m1 < m2 ? '借 1 小時：' + (m1 + 60) + ' － ' + m2 + ' ＝ ' + (m1 + 60 - m2) + ' 分，' : m1 + ' － ' + m2 + ' ＝ ' + (m1 - m2) + ' 分，') + '答案是 <b>' + Math.floor(d / 60) + ' 小時 ' + d % 60 + ' 分</b>');
  }
  /* 4 兩步驟的計算 */
  function genTwoStepFill() {
    var t = R(0, 3), a, b, c, e, ans, how;
    if (t === 0) { a = R(10, 300); b = R(2, 9); c = R(2, 9); ans = a + b * c; e = a + ' ＋ ' + b + ' × ' + c; how = '先乘：' + b + ' × ' + c + ' ＝ ' + b * c + '，再加：' + a + ' ＋ ' + b * c + ' ＝ <b>' + ans + '</b>'; }
    else if (t === 1) { a = R(2, 30); b = R(2, 30); c = R(2, 9); ans = (a + b) * c; e = '（' + a + ' ＋ ' + b + '）× ' + c; how = '先算括號：' + a + ' ＋ ' + b + ' ＝ ' + (a + b) + '，' + (a + b) + ' × ' + c + ' ＝ <b>' + ans + '</b>'; }
    else if (t === 2) { c = R(2, 9); b = c * R(2, 30); a = R(b / c + 10, 500); ans = a - b / c; e = a + ' － ' + b + ' ÷ ' + c; how = '先除：' + b + ' ÷ ' + c + ' ＝ ' + b / c + '，' + a + ' － ' + b / c + ' ＝ <b>' + ans + '</b>'; }
    else { a = R(20, 90); b = R(2, 9); c = R(5, a * b - 1); ans = a * b - c; e = a + ' × ' + b + ' － ' + c; how = a + ' × ' + b + ' ＝ ' + a * b + '，' + a * b + ' － ' + c + ' ＝ <b>' + ans + '</b>'; }
    return FQ(e + ' ＝ ？', [{ label: '', ans: ans }], ans, '有括號先算括號；沒有括號先算乘、除，再算加、減。', how);
  }
  function genTwoStepRun() {
    var t = R(0, 4), a, b, c;
    if (t === 0) { a = R(4, 12); b = R(3, 9); c = R(2, 9);
      return RQ('一盒有 ' + a + ' 顆糖，買了 ' + b + ' 盒，又送 ' + c + ' 顆，一共有幾顆糖？', a * b + c, [a * (b + c), a + b + c, a * b], '先算 ' + b + ' 盒有幾顆，再加上送的。', a + ' × ' + b + ' ＋ ' + c + ' ＝ <b>' + (a * b + c) + '</b> 顆', 1); }
    if (t === 1) { a = R(12, 45); b = R(2, 5); var pay = a * b < 100 ? 100 : 500;
      return RQ('一枝筆 ' + a + ' 元，買 ' + b + ' 枝，付 ' + pay + ' 元，可以找回幾元？', pay - a * b, [pay - a - b, a * b, pay - a], '先算買筆花了多少元，再用付的錢減。', pay + ' － ' + a + ' × ' + b + ' ＝ ' + pay + ' － ' + a * b + ' ＝ <b>' + (pay - a * b) + '</b> 元', 1); }
    if (t === 2) { a = R(20, 60); b = R(10, 40); c = R(2, 6);
      return RQ('大人票 ' + a + ' 元、小孩票 ' + b + ' 元，買 ' + c + ' 張大人票和 ' + c + ' 張小孩票，一共要幾元？', (a + b) * c, [a + b * c, a * c + b, a + b + c], '一張大人票加一張小孩票是一組，有 ' + c + ' 組。', '（' + a + ' ＋ ' + b + '）× ' + c + ' ＝ <b>' + (a + b) * c + '</b> 元', 2); }
    if (t === 3) { c = R(3, 8); var each = R(4, 12); b = R(5, 30); a = c * each + b;
      return RQ('有 ' + a + ' 顆蘋果，賣掉 ' + b + ' 顆，剩下的平分裝成 ' + c + ' 袋，每袋幾顆？', each, [Math.floor(a / c) === each ? each + 1 : Math.floor(a / c), a - b, each * 2], '先算剩下幾顆，再平分。', '（' + a + ' － ' + b + '）÷ ' + c + ' ＝ ' + (a - b) + ' ÷ ' + c + ' ＝ <b>' + each + '</b> 顆', 3); }
    b = R(3, 8); var per = R(5, 15), c2 = R(5, 40); a = b * per;
    return RQ(a + ' 張貼紙平分給 ' + b + ' 個人，每人又再拿到 ' + c2 + ' 張，現在每人有幾張？', per + c2, [a + c2, per, per * c2], '先算平分後每人幾張，再加上又拿到的。', a + ' ÷ ' + b + ' ＋ ' + c2 + ' ＝ ' + per + ' ＋ ' + c2 + ' ＝ <b>' + (per + c2) + '</b> 張', 3);
  }
  /* 5 面積 */
  function gridSVG(l, w) {
    var c = Math.min(36, 300 / Math.max(l, w)), W = l * c + 40, H = w * c + 40, s = svgOpen(W, H, '方格');
    for (var i = 0; i < l; i++) for (var j = 0; j < w; j++) s += '<rect x="' + (20 + i * c) + '" y="' + (20 + j * c) + '" width="' + c + '" height="' + c + '" fill="#DCEBFA" stroke="#2A63A8" stroke-width="1.5"/>';
    return s + '</svg>';
  }
  function genArea3Fill() {
    var l = R(3, 9), w = R(2, 7);
    if (Math.random() < .4) return FQ('每一格是 1 平方公分，這個圖形的面積是幾平方公分？', [{ label: '平方公分', ans: l * w }], l * w + ' 平方公分', '數一數有幾格；也可以一排幾格 × 幾排。', '一排 ' + l + ' 格，有 ' + w + ' 排：' + l + ' × ' + w + ' ＝ <b>' + l * w + '</b> 平方公分', { visual: gridSVG(l, w) });
    l = R(4, 25); w = R(2, Math.min(l, 15));
    if (Math.random() < .3) return FQ('正方形的邊長是 ' + w + ' 公分，面積是幾平方公分？', [{ label: '平方公分', ans: w * w }], w * w + ' 平方公分', '正方形面積 ＝ 邊長 × 邊長。', w + ' × ' + w + ' ＝ <b>' + w * w + '</b> 平方公分');
    return FQ('長方形的長是 ' + l + ' 公分、寬是 ' + w + ' 公分，面積是幾平方公分？', [{ label: '平方公分', ans: l * w }], l * w + ' 平方公分', '長方形面積 ＝ 長 × 寬（不是長 ＋ 寬）。', l + ' × ' + w + ' ＝ <b>' + l * w + '</b> 平方公分');
  }
  function genArea3Run() {
    var t = R(0, 3), l = R(4, 20), w = R(2, 12);
    if (t === 0) return RQ('長 ' + l + ' 公分、寬 ' + w + ' 公分的長方形，面積是多少？', l * w + ' 平方公分', [(l + w) * 2 + ' 平方公分', l + w + ' 平方公分', l * w + ' 公分'], '面積 ＝ 長 × 寬，單位是平方公分。', l + ' × ' + w + ' ＝ <b>' + l * w + ' 平方公分</b>', 1);
    if (t === 1) return RQ('邊長 ' + w + ' 公分的正方形，面積是多少？', w * w + ' 平方公分', [w * 4 + ' 平方公分', w * 2 + ' 平方公分', w * w + ' 公分'], '正方形面積 ＝ 邊長 × 邊長。', w + ' × ' + w + ' ＝ <b>' + w * w + ' 平方公分</b>', 1);
    if (t === 2) return RQ('長方形的面積是 ' + l * w + ' 平方公分，長是 ' + l + ' 公分，寬是幾公分？', w + ' 公分', [l * w - l + ' 公分', (w + 1) + ' 公分', l * w * l + ' 公分'], '長 × 寬 ＝ 面積，所以寬 ＝ 面積 ÷ 長。', l * w + ' ÷ ' + l + ' ＝ <b>' + w + ' 公分</b>', 2);
    var p = w * 4;
    return RQ('正方形的周長是 ' + p + ' 公分，面積是多少平方公分？', w * w + ' 平方公分', [p * p + ' 平方公分', p + ' 平方公分', p / 2 + ' 平方公分'], '先用周長 ÷ 4 求邊長，再算邊長 × 邊長。', p + ' ÷ 4 ＝ ' + w + ' 公分，' + w + ' × ' + w + ' ＝ <b>' + w * w + ' 平方公分</b>', 3);
  }
  /* 7 分數的加減（同分母） */
  function genFracSameFill() {
    var d = R(4, 12), add = Math.random() < .55, a, b, n;
    if (add) { a = R(1, d - 2); b = R(1, d - 1 - a); n = a + b; } else { a = R(2, d); b = R(1, a - 1); n = a - b; }
    var t = a === d ? '1 － ' + frac(b, d) : frac(a, d) + (add ? ' ＋ ' : ' － ') + frac(b, d);
    return FQ(t + ' ＝ ？', [{ label: '', ans: n }, { label: '', ans: d }], frac(n, d), '分母一樣，分母不變，只把分子' + (add ? '相加' : '相減') + '。' + (a === d ? '1 ＝ ' + frac(d, d) + '。' : ''),
      (a === d ? '1 ＝ ' + frac(d, d) + '，' : '') + frac(a, d) + (add ? ' ＋ ' : ' － ') + frac(b, d) + ' ＝ <b>' + frac(n, d) + '</b>（分母不變）', { layout: 'frac' });
  }
  function genFracSameRun() {
    var t = R(0, 3), d = R(4, 12), a = R(1, d - 1), b = R(1, d - 1);
    if (t === 0) { if (a === b) b = a === 1 ? 2 : a - 1; var big = a > b ? frac(a, d) : frac(b, d);
      return RQ(frac(a, d) + ' 和 ' + frac(b, d) + '，哪一個比較大？', big, [a > b ? frac(b, d) : frac(a, d), '一樣大'], '分母一樣，分子大的就比較大。', '分母都是 ' + d + '，' + Math.max(a, b) + ' 比較大，答案是 <b>' + big + '</b>', 1); }
    if (t === 1) { a = R(1, d - 2); b = R(1, d - 1 - a);
      return RQ(frac(a, d) + ' ＋ ' + frac(b, d) + ' ＝ ？', frac(a + b, d), [frac(a + b, d + d), frac(a + b + 1, d)], '分母不變，分子相加；分母不能相加！', frac(a, d) + ' ＋ ' + frac(b, d) + ' ＝ <b>' + frac(a + b, d) + '</b>', 2); }
    if (t === 2) { a = R(1, d - 1);
      return RQ('一條緞帶平分成 ' + d + ' 段，用掉 ' + a + ' 段，剩下全部的幾分之幾？', frac(d - a, d), [frac(a, d), frac(d - a, a + d), frac(d - a + 1, d)], '全部是 ' + frac(d, d) + '（也就是 1）。', '1 － ' + frac(a, d) + ' ＝ ' + frac(d, d) + ' － ' + frac(a, d) + ' ＝ <b>' + frac(d - a, d) + '</b>', 2); }
    var x = R(2, 9), y = R(2, 9); if (x === y) y = x + 1;
    return RQ(frac(1, x) + ' 和 ' + frac(1, y) + '，哪一個比較大？', frac(1, Math.min(x, y)), [frac(1, Math.max(x, y)), '一樣大'], '分子都是 1：分成越多份，每一份越小。', '分成 ' + Math.min(x, y) + ' 份的每一份比較大，答案是 <b>' + frac(1, Math.min(x, y)) + '</b>', 3);
  }
  /* 8 乘除的應用 */
  function genMulDivApp() {
    var t = R(0, 4), a, b, c;
    if (t === 0) { a = R(12, 60); b = R(2, 9); return RQ('哥哥有 ' + a + ' 張卡片，弟弟的張數是哥哥的 ' + b + ' 倍，弟弟有幾張？', a * b, [a + b, a * b + a, Math.floor(a / b) || a + 1], '「是哥哥的 ' + b + ' 倍」：' + b + ' 個 ' + a + '。', a + ' × ' + b + ' ＝ <b>' + a * b + '</b> 張', 1); }
    if (t === 1) { b = R(3, 9); c = R(6, 20); a = b * c; return RQ(a + ' 顆糖平分給 ' + b + ' 個人，每人幾顆？', c, [a - b, c + 1, a * b], '平分：用除的。', a + ' ÷ ' + b + ' ＝ <b>' + c + '</b> 顆', 1); }
    if (t === 2) { b = R(4, 9); c = R(5, 15); var r = R(1, b - 1); a = b * c + r;
      return RQ(a + ' 個蛋，每盒裝 ' + b + ' 個，全部裝完至少要幾個盒子？', c + 1, [c, c + 2, r], '剩下的 ' + r + ' 個也要再用 1 個盒子裝。', a + ' ÷ ' + b + ' ＝ ' + c + ' … ' + r + '，' + c + ' ＋ 1 ＝ <b>' + (c + 1) + '</b> 個盒子', 2); }
    if (t === 3) { b = R(4, 9); c = R(5, 15); var r2 = R(1, b - 1); a = b * c + r2;
      return RQ('有 ' + a + ' 元，一個麵包 ' + b + ' 元，最多可以買幾個？', c, [c + 1, r2, c - 1], '錢不夠再買一個，剩下的錢不算。', a + ' ÷ ' + b + ' ＝ ' + c + ' … ' + r2 + '，最多買 <b>' + c + '</b> 個', 2); }
    a = R(4, 12); b = R(3, 8); c = pick([2, 3, 4, 6].filter(function (k) { return (a * b) % k === 0; }).concat([0]).filter(Boolean)) || 2;
    if ((a * b) % c) return genMulDivApp();
    return RQ('一盒有 ' + a + ' 枝筆，買了 ' + b + ' 盒，平分給 ' + c + ' 個人，每人幾枝？', a * b / c, [a * b, a * c / b === Math.floor(a * c / b) ? a * c / b : a + b, a * b - c], '先算一共幾枝，再平分。', a + ' × ' + b + ' ÷ ' + c + ' ＝ ' + a * b + ' ÷ ' + c + ' ＝ <b>' + a * b / c + '</b> 枝', 3);
  }
  /* 9 小數（一位小數） */
  function genDec3Cmp() {
    var t = R(0, 2), a, b;
    if (t === 0) { a = R(1, 9); b = R(1, 9); if (a === b) b = a % 9 + 1; a = '0.' + a; b = '0.' + b; }
    else if (t === 1) { var w = R(1, 9); a = w + '.' + R(1, 9); b = String(w); if (Math.random() < .5) { var t2 = a; a = b; b = t2; } }
    else { a = R(1, 9) + '.' + R(0, 9); b = R(1, 9) + '.' + R(0, 9); if (a === b) return genDec3Cmp(); }
    var ans = +a > +b ? a : +a < +b ? b : '一樣大';
    return QQ(a + ' 和 ' + b + '，哪一個比較大？', ans, [a, b, '一樣大'].filter(function (x) { return x !== ans; }), '先比整數部分，一樣再比小數點後面的數。', '答案是 <b>' + ans + '</b>');
  }
  function genDec3Run() {
    var t = R(0, 4), a, b;
    if (t === 0) { a = R(2, 9); return RQ(a + ' 個 0.1 是多少？', '0.' + a, ['0.0' + a, String(a), a + '.1'], '1 個 0.1 是 0.1，' + a + ' 個 0.1 是 0.' + a + '。', a + ' 個 0.1 ＝ <b>0.' + a + '</b>', 1); }
    if (t === 1) { a = R(1, 15); b = R(1, 9); return RQ(a + ' 公分 ' + b + ' 毫米 ＝ ？ 公分', a + '.' + b, [a + b + '', a * 10 + b + '', a + '.0' + b], '1 毫米 ＝ 0.1 公分。', b + ' 毫米 ＝ 0.' + b + ' 公分，答案是 <b>' + a + '.' + b + '</b> 公分', 1); }
    if (t === 2) { a = R(11, 89); b = R(11, 99 - a); return RQ(dv(a, 1) + ' ＋ ' + dv(b, 1) + ' ＝ ？', dv(a + b, 1), [dv(a + b + 10, 1), dv(a + b, 2), dv(a + b - 1, 1)], '小數點要對齊，再像整數一樣加。', dv(a, 1) + ' ＋ ' + dv(b, 1) + ' ＝ <b>' + dv(a + b, 1) + '</b>', 2); }
    if (t === 3) { a = R(30, 99); b = R(11, a - 5); return RQ(dv(a, 1) + ' － ' + dv(b, 1) + ' ＝ ？', dv(a - b, 1), [dv(a - b + 10, 1), dv(a - b, 2), dv(a - b + 1, 1)], '小數點要對齊，再像整數一樣減。', dv(a, 1) + ' － ' + dv(b, 1) + ' ＝ <b>' + dv(a - b, 1) + '</b>', 2); }
    a = R(1, 9); b = R(1, 9) * 10 + R(1, 9);
    return RQ('一瓶果汁有 ' + dv(b, 1) + ' 公升，喝掉 0.' + a + ' 公升，還剩幾公升？', dv(b - a, 1), [dv(b + a, 1), dv(b - a * 10, 1), dv(b - a - 1, 1)], '剩下的：用減的，小數點對齊。', dv(b, 1) + ' － 0.' + a + ' ＝ <b>' + dv(b - a, 1) + '</b> 公升', 3);
  }
  /* 10 報讀表格 */
  var TABLES = [['最喜歡的水果', '水果', ['蘋果', '香蕉', '芭樂', '西瓜', '葡萄'], '人'], ['同學的寵物', '寵物', ['狗', '貓', '兔子', '烏龜', '倉鼠'], '人'], ['早餐吃什麼', '早餐', ['飯糰', '三明治', '蛋餅', '麵包', '饅頭'], '人'], ['借書的種類', '種類', ['故事書', '漫畫', '科學', '繪本', '字典'], '本']];
  function genTable3() {
    var T = pick(TABLES), names = shuffle(T[2]).slice(0, 4), vals = shuffle([R(3, 6), R(7, 10), R(11, 14), R(15, 19)]);
    var head = [T[1]].concat(names), row = ['人數（' + T[3] + '）'].concat(vals.map(String)), svg = tableSVG(T[0] + '統計表', head, [row]);
    var t = R(0, 3), mx = vals.indexOf(Math.max.apply(null, vals)), mn = vals.indexOf(Math.min.apply(null, vals)), i = R(0, 3), j = (i + R(1, 3)) % 4, base = { visual: svg, wide: true };
    if (t === 0) return RQ('看統計表：哪一種最多？', names[mx], [names[mn], names[(mx + 1) % 4], names[(mx + 2) % 4]], '找數字最大的那一格。', names[mx] + ' 有 ' + vals[mx] + ' ' + T[3] + '，最多', 1, base);
    if (t === 1) return RQ('看統計表：' + names[i] + '有幾' + T[3] + '？', vals[i], [vals[j], vals[(i + 2) % 4]], '先找到「' + names[i] + '」，再往下看。', names[i] + ' 有 <b>' + vals[i] + '</b> ' + T[3], 1, base);
    if (t === 2) { var hi = Math.max(vals[i], vals[j]), lo = Math.min(vals[i], vals[j]), H = vals[i] > vals[j] ? names[i] : names[j], L = vals[i] > vals[j] ? names[j] : names[i];
      return RQ('看統計表：' + H + '比' + L + '多幾' + T[3] + '？', hi - lo, [hi + lo, hi, lo], '「多幾」：大的減小的。', hi + ' － ' + lo + ' ＝ <b>' + (hi - lo) + '</b> ' + T[3], 2, base); }
    var tot = vals.reduce(function (a, b) { return a + b; }, 0);
    return RQ('看統計表：一共有幾' + T[3] + '？', tot, [tot - vals[0], tot + 10, Math.max.apply(null, vals) * 4], '把四種的數量全部加起來。', vals.join(' ＋ ') + ' ＝ <b>' + tot + '</b> ' + T[3], 3, base);
  }

  /* =====================================================
   * 四下（翰林）
   * ===================================================== */
  /* 1 概數 */
  var PLACES = [['百位', 100], ['千位', 1000], ['萬位', 10000]];
  function roundBy(n, p, m) { return m === '四捨五入法' ? Math.round(n / p) * p : m === '無條件捨去法' ? Math.floor(n / p) * p : Math.ceil(n / p) * p; }
  function genRound4() {
    var t = R(0, 2), P = pick(PLACES), n = R(12345, 987654), M;
    if (n % P[1] === 0) n += R(1, 9);
    if (t === 0) { M = '四捨五入法';
      var a = roundBy(n, P[1], M), w = [roundBy(n, P[1], '無條件捨去法'), roundBy(n, P[1], '無條件進入法'), roundBy(n, P[1] * 10, M)].filter(function (x) { return x !== a; });
      return RQ('用四捨五入法，把 ' + n + ' 取概數到' + P[0] + '是多少？', a, w, '看' + P[0] + '的下一位：4 以下捨去，5 以上進 1。', '看' + P[0] + '下一位是 ' + Math.floor(n / (P[1] / 10)) % 10 + '，答案是 <b>' + a + '</b>', 1); }
    if (t === 1) { M = pick(['無條件捨去法', '無條件進入法']);
      var b = roundBy(n, P[1], M), w2 = [roundBy(n, P[1], M === '無條件捨去法' ? '無條件進入法' : '無條件捨去法'), roundBy(n, P[1] / 10, M), roundBy(n, P[1] * 10, M)].filter(function (x) { return x !== b; });
      return RQ('用' + M + '，把 ' + n + ' 取概數到' + P[0] + '是多少？', b, w2, M === '無條件捨去法' ? P[0] + '後面的數全部變成 0。' : P[0] + '後面只要不是 0，' + P[0] + '就進 1，後面變成 0。', '答案是 <b>' + b + '</b>', 2); }
    var x = R(1200, 8800), y = R(1200, 8800), rx = Math.round(x / 1000) * 1000, ry = Math.round(y / 1000) * 1000;
    return RQ('先用四捨五入法把 ' + x + ' 和 ' + y + ' 取概數到千位，再相加，大約是多少？', rx + ry, [x + y, Math.floor(x / 1000) * 1000 + Math.floor(y / 1000) * 1000, rx + ry + 1000], '先把兩個數都取概數，再加。', x + ' ≈ ' + rx + '，' + y + ' ≈ ' + ry + '，' + rx + ' ＋ ' + ry + ' ＝ <b>' + (rx + ry) + '</b>', 3);
  }
  function genRoundPick() {
    var P = pick(PLACES.slice(1)), target = R(3, 98) * P[1], half = P[1] / 2;
    var good = target - half + R(0, P[1] - 1), bad1 = target + half + R(0, half - 1), bad2 = target - half - R(1, half);
    return QQ('哪一個數用四捨五入法取概數到' + P[0] + '會變成 ' + target + '？', good, [bad1, bad2], '要在 ' + (target - half) + ' 到 ' + (target + half - 1) + ' 之間。', '<b>' + good + '</b> 的' + P[0] + '下一位四捨五入後是 ' + target);
  }
  /* 2 四則運算 */
  function genOrder4() {
    var t = R(0, 3), a, b, c, d, ans, e, how;
    if (t === 0) { b = R(12, 40); c = R(2, 9); a = R(b * c + 10, b * c + 400); d = R(10, 99); ans = a - b * c + d; e = a + ' － ' + b + ' × ' + c + ' ＋ ' + d; how = b + ' × ' + c + ' ＝ ' + b * c + '，' + a + ' － ' + b * c + ' ＋ ' + d + ' ＝ <b>' + ans + '</b>'; }
    else if (t === 1) { a = R(500, 1000); b = R(100, 300); c = R(50, 200); ans = a - (b + c); e = a + ' － ' + b + ' － ' + c; how = '連減兩個數 ＝ 減掉它們的和：' + a + ' －（' + b + ' ＋ ' + c + '）＝ <b>' + ans + '</b>'; }
    else if (t === 2) { d = R(2, 9); c = R(5, 50); b = c + d * R(2, 20); a = R(10, 200); ans = a + (b - c) / d; e = a + ' ＋（' + b + ' － ' + c + '）÷ ' + d; how = b + ' － ' + c + ' ＝ ' + (b - c) + '，' + (b - c) + ' ÷ ' + d + ' ＝ ' + (b - c) / d + '，' + a + ' ＋ ' + (b - c) / d + ' ＝ <b>' + ans + '</b>'; }
    else { a = R(2, 9); b = R(10, 60); c = R(2, 9); d = R(2, 9); ans = a * b + c * d; e = a + ' × ' + b + ' ＋ ' + c + ' × ' + d; how = a * b + ' ＋ ' + c * d + ' ＝ <b>' + ans + '</b>'; }
    return FQ(e + ' ＝ ？', [{ label: '', ans: ans }], ans, '先算括號，再算乘除，最後由左往右算加減。', how);
  }
  function genSmart4() {
    var t = R(0, 4), a, b;
    if (t === 0) { a = R(12, 99); return RQ('25 × ' + a + ' × 4 ＝ ？', 100 * a, [25 * a * 4 + 100, 25 * a + 4, 100 * a + a], '先算 25 × 4 ＝ 100，比較好算。', '25 × 4 × ' + a + ' ＝ 100 × ' + a + ' ＝ <b>' + 100 * a + '</b>', 1); }
    if (t === 1) { a = R(12, 89); b = 100 - a; var k = R(3, 40); return RQ(k + ' × ' + a + ' ＋ ' + k + ' × ' + b + ' ＝ ？', k * 100, [k * 100 + k, k + 100, k * a + b], '兩個乘法都有 ' + k + '：' + k + ' ×（' + a + ' ＋ ' + b + '）。', k + ' × 100 ＝ <b>' + k * 100 + '</b>', 1); }
    if (t === 2) { a = R(12, 60); return RQ('99 × ' + a + ' ＝ ？', 99 * a, [100 * a, 99 * a + 99, 100 * a - 1], '99 ＝ 100 － 1：100 × ' + a + ' － ' + a + '。', '100 × ' + a + ' － ' + a + ' ＝ ' + 100 * a + ' － ' + a + ' ＝ <b>' + 99 * a + '</b>', 2); }
    if (t === 3) { a = R(12, 60); return RQ('101 × ' + a + ' ＝ ？', 101 * a, [100 * a, 101 * a + 101, 100 * a + 1], '101 ＝ 100 ＋ 1：100 × ' + a + ' ＋ ' + a + '。', '100 × ' + a + ' ＋ ' + a + ' ＝ <b>' + 101 * a + '</b>', 2); }
    a = R(2, 9) * 8; return RQ('125 × ' + a + ' ＝ ？', 125 * a, [125 * a + 125, 1000 * a / 8 + 100, 125 + a], '125 × 8 ＝ 1000；把 ' + a + ' 拆成 8 × ' + a / 8 + '。', '125 × 8 × ' + a / 8 + ' ＝ 1000 × ' + a / 8 + ' ＝ <b>' + 125 * a + '</b>', 3);
  }
  /* 3 垂直、平行與四邊形 */
  function quadSVG(k) {
    var p = { '正方形': [[90, 30], [210, 30], [210, 150], [90, 150]], '長方形': [[50, 50], [250, 50], [250, 150], [50, 150]], '菱形': [[150, 20], [240, 90], [150, 160], [60, 90]],
      '平行四邊形': [[90, 40], [260, 40], [210, 150], [40, 150]], '梯形': [[100, 40], [200, 40], [260, 150], [40, 150]] }[k];
    return svgOpen(300, 180, '四邊形') + '<path d="M' + p.map(function (x) { return x.join(' '); }).join(' L') + ' Z" fill="#DCEBFA" stroke="#2A63A8" stroke-width="4"/></svg>';
  }
  function genQuad() {
    var t = R(0, 3), K = ['正方形', '長方形', '菱形', '平行四邊形', '梯形'];
    if (t === 0) { var k = pick(K); return QQ('這是什麼四邊形？', k, shuffle(K.filter(function (x) { return x !== k; })), '看有幾組對邊平行、四個邊是不是一樣長、有沒有直角。', '這是<b>' + k + '</b>。', { visual: quadSVG(k) }); }
    if (t === 1) { var f = pick([['只有一組對邊平行的四邊形', '梯形', ['平行四邊形', '長方形']], ['兩組對邊都平行的四邊形', '平行四邊形', ['梯形', '三角形']], ['四個邊一樣長，但沒有直角的四邊形', '菱形', ['正方形', '長方形']], ['四個角都是直角，四個邊一樣長', '正方形', ['菱形', '長方形']], ['兩條直線相交成 90 度，這兩條直線互相', '垂直', ['平行', '相等']], ['兩條直線永遠不會相交，這兩條直線互相', '平行', ['垂直', '相等']]]);
      return QQ(f[0] + '，叫做什麼？', f[1], f[2], '想一想平行、垂直、邊長和直角。', '答案是 <b>' + f[1] + '</b>。'); }
    if (t === 2) { var a = R(35, 145); if (a === 90) a = 70; return QQ('平行四邊形有一個角是 ' + a + ' 度，和它相鄰的角是幾度？', (180 - a) + ' 度', [a + ' 度', (360 - a) + ' 度', (90 - a > 0 ? 90 - a : 90 + a) + ' 度'], '平行四邊形相鄰的兩個角合起來是 180 度。', '180 － ' + a + ' ＝ <b>' + (180 - a) + '</b> 度'); }
    var b = R(35, 145); if (b === 90) b = 110;
    return QQ('平行四邊形有一個角是 ' + b + ' 度，和它相對的角是幾度？', b + ' 度', [(180 - b) + ' 度', (360 - b) + ' 度'], '平行四邊形相對的兩個角一樣大。', '對角相等：<b>' + b + '</b> 度');
  }
  /* 4 分數（一）：假分數、帶分數 */
  function genMixed4Fill() {
    var d = R(2, 9), w = R(1, 6), n = R(1, d - 1), imp = w * d + n;
    if (Math.random() < .5) return FQ(frac(imp, d) + ' 換成帶分數是多少？', [{ label: '整數', ans: w }, { label: '分子', ans: n }, { label: '分母', ans: d }], w + '又' + frac(n, d), '分子 ÷ 分母：商是整數，餘數是分子，分母不變。', imp + ' ÷ ' + d + ' ＝ ' + w + ' … ' + n + '，所以是 <b>' + w + '又' + frac(n, d) + '</b>');
    return FQ(w + '又' + frac(n, d) + ' 換成假分數是多少？', [{ label: '', ans: imp }, { label: '', ans: d }], frac(imp, d), '整數 × 分母 ＋ 分子，就是新的分子；分母不變。', w + ' × ' + d + ' ＋ ' + n + ' ＝ ' + imp + '，所以是 <b>' + frac(imp, d) + '</b>', { layout: 'frac' });
  }
  function genFrac4Run() {
    var t = R(0, 3), d = R(3, 9), a, b;
    if (t === 0) { a = R(d + 1, d * 4); if (a % d === 0) a++; return RQ(frac(a, d) + ' 換成帶分數是多少？', mixed(a, d), [Math.floor(a / d) + '又' + frac(a % d, a), (Math.floor(a / d) + 1) + '又' + frac(a % d, d), a % d + '又' + frac(Math.floor(a / d), d)], '分子 ÷ 分母：商是整數，餘數是分子。', a + ' ÷ ' + d + ' ＝ ' + Math.floor(a / d) + ' … ' + a % d + '，答案是 <b>' + mixed(a, d) + '</b>', 1); }
    if (t === 1) { a = R(1, d - 1); b = R(1, d - 1); var w1 = R(1, 4), w2 = R(1, 4); var x = w1 * d + a, y = w2 * d + b; if (x === y) y += 1; if (y % d === 0) y += 1;
      var big = x > y ? mixed(x, d) : frac(y, d), A = mixed(x, d), B = frac(y, d);
      return RQ(A + ' 和 ' + B + '，哪一個比較大？', x > y ? A : B, [x > y ? B : A, '一樣大'], '把帶分數換成假分數再比分子。', A + ' ＝ ' + frac(x, d) + '，' + (x > y ? frac(x, d) + ' ＞ ' + B : frac(x, d) + ' ＜ ' + B) + '，答案是 <b>' + big + '</b>', 2); }
    if (t === 2) { a = R(1, d - 1); b = R(1, d - 1); var s = a + b;
      return RQ(frac(a, d) + ' ＋ ' + frac(b, d) + ' ＝ ？（用帶分數或整數回答）', mixed(s, d), [frac(s, d + d), mixed(s + 1, d), frac(s, d) === mixed(s, d) ? mixed(s + d, d) : frac(s, d)], '分母不變、分子相加；分子比分母大，換成帶分數。', frac(a, d) + ' ＋ ' + frac(b, d) + ' ＝ ' + frac(s, d) + ' ＝ <b>' + mixed(s, d) + '</b>', 2); }
    var k = R(2, 6); a = R(1, d - 1);
    return RQ(k + ' 個 ' + frac(a, d) + ' 是多少？（用帶分數或整數回答）', mixed(k * a, d), [frac(k * a, d * k), mixed(k * a + 1, d), frac(a + k, d)], k + ' 個 ' + frac(a, d) + '：分子是 ' + k + ' × ' + a + '，分母不變。', frac(a, d) + ' × ' + k + ' ＝ ' + frac(k * a, d) + ' ＝ <b>' + mixed(k * a, d) + '</b>', 3);
  }
  /* 5 形體的大小（體積） */
  function genVol4() {
    var t = R(0, 3), a = R(2, 9), b = R(2, 9), c = R(2, 8);
    if (t === 0) return RQ('用 1 立方公分的積木排長方體：一排 ' + a + ' 個，排 ' + b + ' 排，疊 ' + c + ' 層，體積是多少？', a * b * c + ' 立方公分', [a * b + c + ' 立方公分', (a + b + c) + ' 立方公分', a * b * c + ' 平方公分'], '一層有 ' + a + ' × ' + b + ' 個，再乘層數。', a + ' × ' + b + ' × ' + c + ' ＝ <b>' + a * b * c + ' 立方公分</b>', 1);
    if (t === 1) { a = R(3, 15); b = R(2, 10); c = R(2, 12); return RQ('長方體長 ' + a + ' 公分、寬 ' + b + ' 公分、高 ' + c + ' 公分，體積是多少？', a * b * c + ' 立方公分', [(a + b + c) * 4 + ' 立方公分', a * b + ' 立方公分', a * b * c + ' 平方公分'], '長方體體積 ＝ 長 × 寬 × 高。', a + ' × ' + b + ' × ' + c + ' ＝ <b>' + a * b * c + ' 立方公分</b>', 1); }
    if (t === 2) { a = R(2, 12); return RQ('邊長 ' + a + ' 公分的正方體，體積是多少？', a * a * a + ' 立方公分', [a * a + ' 立方公分', a * 3 + ' 立方公分', a * 12 + ' 立方公分'], '正方體體積 ＝ 邊長 × 邊長 × 邊長。', a + ' × ' + a + ' × ' + a + ' ＝ <b>' + a * a * a + ' 立方公分</b>', 2); }
    a = R(3, 12); b = R(2, 10); c = R(2, 12);
    return RQ('長方體的體積是 ' + a * b * c + ' 立方公分，長 ' + a + ' 公分、寬 ' + b + ' 公分，高是幾公分？', c + ' 公分', [a * b * c - a - b + ' 公分', (c + 1) + ' 公分', a * b + ' 公分'], '高 ＝ 體積 ÷（長 × 寬）。', a + ' × ' + b + ' ＝ ' + a * b + '，' + a * b * c + ' ÷ ' + a * b + ' ＝ <b>' + c + ' 公分</b>', 3);
  }
  function genVol4Fill() {
    var a = R(3, 15), b = R(2, 10), c = R(2, 12);
    if (Math.random() < .3) { a = R(2, 12); return FQ('邊長 ' + a + ' 公分的正方體，體積是幾立方公分？', [{ label: '立方公分', ans: a * a * a }], a * a * a + ' 立方公分', '邊長 × 邊長 × 邊長。', a + ' × ' + a + ' × ' + a + ' ＝ <b>' + a * a * a + '</b> 立方公分'); }
    return FQ('長 ' + a + ' 公分、寬 ' + b + ' 公分、高 ' + c + ' 公分的長方體，體積是幾立方公分？', [{ label: '立方公分', ans: a * b * c }], a * b * c + ' 立方公分', '長 × 寬 × 高。', a + ' × ' + b + ' × ' + c + ' ＝ <b>' + a * b * c + '</b> 立方公分');
  }
  /* 6 小數乘法（小數 × 整數） */
  function genDecMul4() {
    var t = R(0, 3), a, n;
    if (t === 0) { a = R(2, 9); n = R(2, 9); return RQ('0.' + a + ' × ' + n + ' ＝ ？', dv(a * n, 1), [dv(a * n, 2), String(a * n), dv(a * n + 1, 1)], '先當作 ' + a + ' × ' + n + '，再點上 1 位小數。', a + ' × ' + n + ' ＝ ' + a * n + '，點 1 位小數：<b>' + dv(a * n, 1) + '</b>', 1); }
    if (t === 1) { a = R(11, 99); n = R(2, 9); return RQ(dv(a, 1) + ' × ' + n + ' ＝ ？', dv(a * n, 1), [dv(a * n, 2), String(a * n), dv(a * n + 10, 1)], '先當作整數 ' + a + ' × ' + n + '，被乘數有 1 位小數，積也點 1 位。', a + ' × ' + n + ' ＝ ' + a * n + '，答案是 <b>' + dv(a * n, 1) + '</b>', 1); }
    if (t === 2) { a = R(101, 999); if (a % 10 === 0) a++; n = R(2, 9); return RQ(dv(a, 2) + ' × ' + n + ' ＝ ？', dv(a * n, 2), [dv(a * n, 1), dv(a * n, 3), dv(a * n + 1, 2)], '被乘數有 2 位小數，積也要點 2 位小數。', a + ' × ' + n + ' ＝ ' + a * n + '，點 2 位小數：<b>' + dv(a * n, 2) + '</b>', 2); }
    a = R(251, 339); n = R(11, 45);
    return RQ('汽油一公升 ' + dv(a, 1) + ' 元，加了 ' + n + ' 公升，要付多少元？', dv(a * n, 1), [dv(a * n, 2), String(a * n), dv(a * (n - 1), 1)], '單價 × 公升數；被乘數有 1 位小數，積也點 1 位。', dv(a, 1) + ' × ' + n + ' ＝ <b>' + dv(a * n, 1) + '</b> 元', 3);
  }
  function genDecMulPlace() {
    var a = R(11, 999), places = a < 100 ? 1 : 2, n = R(11, 60), p = a * n;
    return QQ(dv(a, places) + ' × ' + n + ' ＝ ？', dv(p, places), [dv(p, places === 1 ? 2 : 1), String(p)], '數一數被乘數有幾位小數，積就點幾位小數。', a + ' × ' + n + ' ＝ ' + p + '，點 ' + places + ' 位小數：<b>' + dv(p, places) + '</b>');
  }
  /* 7 周長與面積 */
  function genPA4Fill() {
    var t = R(0, 3), l = R(5, 40), w = R(2, Math.min(l - 1, 25));
    if (t === 0) return FQ('長 ' + l + ' 公分、寬 ' + w + ' 公分的長方形，周長是幾公分？', [{ label: '公分', ans: (l + w) * 2 }], (l + w) * 2 + ' 公分', '周長是一圈：（長 ＋ 寬）× 2。', '（' + l + ' ＋ ' + w + '）× 2 ＝ <b>' + (l + w) * 2 + '</b> 公分');
    if (t === 1) return FQ('長 ' + l + ' 公尺、寬 ' + w + ' 公尺的長方形花園，面積是幾平方公尺？', [{ label: '平方公尺', ans: l * w }], l * w + ' 平方公尺', '面積 ＝ 長 × 寬。', l + ' × ' + w + ' ＝ <b>' + l * w + '</b> 平方公尺');
    if (t === 2) { var p = (l + w) * 2; return FQ('長方形周長 ' + p + ' 公分，長是 ' + l + ' 公分，寬是幾公分？', [{ label: '公分', ans: w }], w + ' 公分', '周長 ÷ 2 ＝ 長 ＋ 寬。', p + ' ÷ 2 ＝ ' + p / 2 + '，' + p / 2 + ' － ' + l + ' ＝ <b>' + w + '</b> 公分'); }
    var m = R(3, 25); return FQ('正方形的周長是 ' + m * 4 + ' 公分，面積是幾平方公分？', [{ label: '平方公分', ans: m * m }], m * m + ' 平方公分', '先用周長 ÷ 4 算出邊長，再邊長 × 邊長。', m * 4 + ' ÷ 4 ＝ ' + m + '，' + m + ' × ' + m + ' ＝ <b>' + m * m + '</b> 平方公分');
  }
  function lShapeSVG(A, B, a, b) { // 大長方形 A×B 切掉右上角 a×b
    var s = 14, W = A * s + 120, H = B * s + 80, x0 = 60, y0 = 30;
    var d = 'M' + x0 + ' ' + y0 + ' H' + (x0 + (A - a) * s) + ' V' + (y0 + b * s) + ' H' + (x0 + A * s) + ' V' + (y0 + B * s) + ' H' + x0 + ' Z';
    return svgOpen(W, H, '複合圖形') + '<path d="' + d + '" fill="#DCEBFA" stroke="#2A63A8" stroke-width="4"/>' +
      txt(x0 + A * s / 2, y0 + B * s + 28, A + ' 公分', { s: 18 }) + txt(x0 - 8, y0 + B * s / 2, B + ' 公分', { s: 18, a: 'end' }) +
      txt(x0 + (A - a) * s + a * s / 2, y0 + b * s - 8, a + ' 公分', { s: 16, c: '#E0503A' }) + txt(x0 + A * s + 6, y0 + b * s / 2 + 6, b + ' 公分', { s: 16, c: '#E0503A', a: 'start' }) + '</svg>';
  }
  function genPA4Run() {
    var t = R(0, 2), l = R(6, 30), w = R(3, 20);
    if (t === 0) return RQ('長 ' + l + ' 公尺、寬 ' + w + ' 公尺的長方形，周長是多少？', (l + w) * 2 + ' 公尺', [l * w + ' 公尺', l + w + ' 公尺', (l + w) * 2 + ' 平方公尺'], '周長 ＝（長 ＋ 寬）× 2，單位是公尺。', '（' + l + ' ＋ ' + w + '）× 2 ＝ <b>' + (l + w) * 2 + ' 公尺</b>', 1);
    if (t === 1) return RQ('長 ' + l + ' 公尺、寬 ' + w + ' 公尺的長方形，面積是多少？', l * w + ' 平方公尺', [(l + w) * 2 + ' 平方公尺', l * w + ' 公尺', l * w * 100 + ' 平方公尺'], '面積 ＝ 長 × 寬，單位是平方公尺。', l + ' × ' + w + ' ＝ <b>' + l * w + ' 平方公尺</b>', 1);
    var A = R(10, 20), B = R(8, 16), a = R(3, A - 4), b = R(2, B - 4), ar = A * B - a * b;
    return RQ('這個圖形的面積是多少平方公分？（右上角切掉一塊）', ar + ' 平方公分', [A * B + ' 平方公分', A * B + a * b + ' 平方公分', (A + B) * 2 + ' 平方公分'], '大長方形的面積，減掉切掉的小長方形。', A + ' × ' + B + ' － ' + a + ' × ' + b + ' ＝ ' + A * B + ' － ' + a * b + ' ＝ <b>' + ar + ' 平方公分</b>', 2, { visual: lShapeSVG(A, B, a, b), wide: true });
  }
  /* 8 分數（二）：帶分數加減、整數 × 分數 */
  function genFrac4b() {
    var t = R(0, 3), d = R(3, 9), a = R(1, d - 1), b = R(1, d - 1), w1 = R(1, 5), w2 = R(1, 4);
    if (t === 0) { if (a + b >= d) b = Math.max(1, d - a - 1); if (a + b >= d) return genFrac4b();
      return RQ(w1 + '又' + frac(a, d) + ' ＋ ' + w2 + '又' + frac(b, d) + ' ＝ ？', (w1 + w2) + '又' + frac(a + b, d), [(w1 + w2) + '又' + frac(a + b, d + d), (w1 + w2 + 1) + '又' + frac(a + b, d), (w1 + w2) + '又' + frac(a + b + 1, d)], '整數加整數、分數加分數。', (w1 + w2) + '又' + frac(a + b, d) + '，答案是 <b>' + (w1 + w2) + '又' + frac(a + b, d) + '</b>', 1); }
    if (t === 1) { var x = (w1 + 1) * d + a, y = w2 * d + b; if (y >= x) return genFrac4b(); var r = x - y;
      return RQ(mixed(x, d) + ' － ' + mixed(y, d) + ' ＝ ？', mixed(r, d), [mixed(r + d, d), mixed(r + 1, d), (Math.floor(x / d) - Math.floor(y / d)) + '又' + frac(Math.abs(x % d - y % d) || 1, d)], '分數不夠減，向整數借 1 ＝ ' + frac(d, d) + '。', frac(x, d) + ' － ' + frac(y, d) + ' ＝ ' + frac(r, d) + ' ＝ <b>' + mixed(r, d) + '</b>', 2); }
    if (t === 2) { var k = R(2, 6); return RQ(k + ' × ' + frac(a, d) + ' ＝ ？（用帶分數或整數回答）', mixed(k * a, d), [frac(k * a, d * k), mixed(k * a + 1, d), mixed(a, d * k)], '整數 × 分數：分子乘整數，分母不變。', k + ' × ' + a + ' ＝ ' + k * a + '，' + frac(k * a, d) + ' ＝ <b>' + mixed(k * a, d) + '</b>', 2); }
    var k2 = R(2, 5), x2 = w1 * d + a;
    return RQ(k2 + ' × ' + mixed(x2, d) + ' ＝ ？（用帶分數或整數回答）', mixed(k2 * x2, d), [k2 * w1 + '又' + frac(a, d), mixed(k2 * x2 + 1, d), mixed(k2 * x2 - d, d)], '整數部分、分數部分都要乘；或先換成假分數。', k2 + ' × ' + frac(x2, d) + ' ＝ ' + frac(k2 * x2, d) + ' ＝ <b>' + mixed(k2 * x2, d) + '</b>', 3);
  }
  /* 9 時間的計算 */
  function genTime4Fill() {
    var t = R(0, 2);
    if (t === 0) { var h = R(13, 23), m = R(0, 59); return FQ(h + ' 時 ' + m + ' 分是下午幾時幾分？', [{ label: '時', ans: h - 12 }, { label: '分', ans: m }], '下午 ' + (h - 12) + ' 時 ' + m + ' 分', '24 時制超過 12 時，要減 12。', h + ' － 12 ＝ ' + (h - 12) + '，是<b>下午 ' + (h - 12) + ' 時 ' + m + ' 分</b>'); }
    if (t === 1) { var d1 = R(1, 4), h1 = R(1, 23), d2 = R(1, 3), h2 = R(1, 23), T = (d1 + d2) * 24 + h1 + h2;
      return FQ(d1 + ' 日 ' + h1 + ' 時 ＋ ' + d2 + ' 日 ' + h2 + ' 時 ＝ ？ 日 ？ 時', [{ label: '日', ans: Math.floor(T / 24) }, { label: '時', ans: T % 24 }], Math.floor(T / 24) + ' 日 ' + T % 24 + ' 時', '時滿 24 要進位成 1 日。', '答案是 <b>' + Math.floor(T / 24) + ' 日 ' + T % 24 + ' 時</b>'); }
    var sh = R(6, 14), sm = R(5, 55), dur = R(80, 400), e = sh * 60 + sm + dur;
    return FQ('從 ' + sh + ' 時 ' + sm + ' 分開始，經過 ' + Math.floor(dur / 60) + ' 小時 ' + dur % 60 + ' 分，是幾時幾分？（24 時制）', [{ label: '時', ans: Math.floor(e / 60) }, { label: '分', ans: e % 60 }], Math.floor(e / 60) + ' 時 ' + e % 60 + ' 分', '分加分、時加時；分滿 60 進 1 時。', '答案是 <b>' + Math.floor(e / 60) + ' 時 ' + e % 60 + ' 分</b>');
  }
  function genTime4Run() {
    var t = R(0, 3);
    if (t === 0) { var h = R(1, 11), m = R(0, 59); return RQ('下午 ' + h + ' 時 ' + m + ' 分，用 24 時制是幾時幾分？', (h + 12) + ' 時 ' + m + ' 分', [h + ' 時 ' + m + ' 分', (h + 10) + ' 時 ' + m + ' 分', (h + 24) + ' 時 ' + m + ' 分'], '下午的時刻加 12。', h + ' ＋ 12 ＝ ' + (h + 12) + '，答案是 <b>' + (h + 12) + ' 時 ' + m + ' 分</b>', 1); }
    if (t === 1) { var a = R(2, 9) * 24 + R(1, 23); return RQ(a + ' 小時 ＝ ？ 日 ？ 小時', Math.floor(a / 24) + ' 日 ' + a % 24 + ' 小時', [Math.floor(a / 60) + ' 日 ' + a % 60 + ' 小時', Math.floor(a / 10) + ' 日 ' + a % 10 + ' 小時'], '1 日 ＝ 24 小時。', a + ' ÷ 24 ＝ ' + Math.floor(a / 24) + ' … ' + a % 24 + '，答案是 <b>' + Math.floor(a / 24) + ' 日 ' + a % 24 + ' 小時</b>', 1); }
    if (t === 2) { var s1 = R(8, 11), e1 = R(14, 21), m1 = R(5, 50), m2 = R(5, 55), d = (e1 * 60 + m2) - (s1 * 60 + m1);
      return RQ('從 ' + s1 + ' 時 ' + m1 + ' 分到 ' + e1 + ' 時 ' + m2 + ' 分，經過幾小時幾分？', Math.floor(d / 60) + ' 小時 ' + d % 60 + ' 分', [(e1 - s1) + ' 小時 ' + Math.abs(m2 - m1) + ' 分', Math.floor(d / 60) + ' 小時 ' + (d % 60 + 40) % 100 + ' 分', (Math.floor(d / 60) + 1) + ' 小時 ' + d % 60 + ' 分'], '用 24 時制直接相減；分不夠減向時借 1 ＝ 60 分。', '經過 ' + d + ' 分 ＝ <b>' + Math.floor(d / 60) + ' 小時 ' + d % 60 + ' 分</b>', 2); }
    var sh = R(13, 17), sm = pick([0, 15, 30, 45]), hrs = pick([24, 28, 30, 36]), e = sh + hrs, day = Math.floor(e / 24), eh = e % 24;
    return RQ('10 月 21 日 ' + sh + ' 時 ' + sm + ' 分開始租車，租 ' + hrs + ' 小時，要在幾月幾日幾時幾分還車？', '10 月 ' + (21 + day) + ' 日 ' + eh + ' 時 ' + sm + ' 分', ['10 月 ' + (21 + day) + ' 日 ' + (eh + 12) % 24 + ' 時 ' + sm + ' 分', '10 月 ' + (22 + day) + ' 日 ' + eh + ' 時 ' + sm + ' 分', '10 月 21 日 ' + (sh + hrs - 24 * day > 23 ? eh : sh + hrs % 24) + ' 時 ' + sm + ' 分'], '24 小時是 1 日；先加整日，再加剩下的小時。', sh + ' ＋ ' + hrs + ' ＝ ' + e + ' 時 ＝ ' + day + ' 日又 ' + eh + ' 時，答案是 <b>10 月 ' + (21 + day) + ' 日 ' + eh + ' 時 ' + sm + ' 分</b>', 3);
  }
  /* 10 規律 */
  function genPattern4() {
    var t = R(0, 3), a, d, n;
    if (t === 0) { a = R(1, 20); d = R(2, 9); var s = [a, a + d, a + 2 * d, a + 3 * d]; return RQ(s.join('、') + '、？，下一個數是多少？', a + 4 * d, [a + 3 * d + d + 1, a + 4 * d - 1, a + 3 * d * 2], '每次都加 ' + d + '。', a + 3 * d + ' ＋ ' + d + ' ＝ <b>' + (a + 4 * d) + '</b>', 1); }
    if (t === 1) { a = R(60, 120); d = R(3, 9); var s2 = [a, a - d, a - 2 * d, a - 3 * d]; return RQ(s2.join('、') + '、？，下一個數是多少？', a - 4 * d, [a - 4 * d + 1, a - 4 * d - d, a - 3 * d + d], '每次都減 ' + d + '。', a - 3 * d + ' － ' + d + ' ＝ <b>' + (a - 4 * d) + '</b>', 1); }
    if (t === 2) { a = R(1, 10); d = R(2, 8); n = R(8, 20); return RQ('一列數：' + a + '、' + (a + d) + '、' + (a + 2 * d) + '、' + (a + 3 * d) + '……，第 ' + n + ' 個數是多少？', a + (n - 1) * d, [a + n * d, a + (n - 2) * d, n * d], '第 ' + n + ' 個數 ＝ 第 1 個數 ＋ 加了 ' + (n - 1) + ' 次的 ' + d + '。', a + ' ＋ ' + d + ' × ' + (n - 1) + ' ＝ <b>' + (a + (n - 1) * d) + '</b>', 2); }
    n = R(5, 15); var per = pick([[4, 3, '正方形'], [3, 2, '三角形']]);
    return RQ('用牙籤排一排' + per[2] + '：1 個要 ' + per[0] + ' 根，2 個要 ' + (per[0] + per[1]) + ' 根……排 ' + n + ' 個' + per[2] + '要幾根？', per[0] + per[1] * (n - 1), [per[0] * n, per[1] * n, per[0] + per[1] * n], '每多 1 個只多 ' + per[1] + ' 根（共用一邊）。', per[0] + ' ＋ ' + per[1] + ' × ' + (n - 1) + ' ＝ <b>' + (per[0] + per[1] * (n - 1)) + '</b> 根', 3);
  }

  /* =====================================================
   * 五下（翰林）
   * ===================================================== */
  /* 1 數的十進位結構（億、兆） */
  var BIGU = [['億', 8], ['兆', 12]];
  function genBig5() {
    var t = R(0, 3);
    if (t === 0) { var k = R(2, 9999), U = pick(BIGU), s = String(k) + '0'.repeat(U[1]);
      return RQ(k + U[0] + '寫成數字有幾個 0？', U[1] + (String(k).match(/0/g) || []).length + ' 個', [U[1] - 4 + (String(k).match(/0/g) || []).length + ' 個', U[1] + 4 + ' 個', (String(k).match(/0/g) || []).length + 4 + ' 個'].filter(function (x) { return !/^-/.test(x); }), '1 億有 8 個 0，1 兆有 12 個 0。', k + U[0] + ' ＝ ' + s + '，有 <b>' + (U[1] + (String(k).match(/0/g) || []).length) + ' 個</b> 0', 1); }
    if (t === 1) { var digits = String(R(1, 9)) + String(R(100000000, 999999999)), pos = R(0, 3), names = ['千億', '百億', '十億', '億'];
      return RQ(digits + ' 的' + names[pos] + '位是多少？', digits[pos], [digits[pos + 1] === digits[pos] ? String((+digits[pos] + 2) % 10) : digits[pos + 1], digits[pos + 4] === digits[pos] ? String((+digits[pos] + 3) % 10) : digits[pos + 4]], '從個位往左數：個、十、百、千、萬、十萬、百萬、千萬、億、十億、百億、千億。', digits + ' 的' + names[pos] + '位是 <b>' + digits[pos] + '</b>', 1); }
    if (t === 2) { var a = R(1, 9), b = R(1, 9); return RQ(a + ' 個百億和 ' + b + ' 個千萬合起來是多少？', a + '0' + b + '0000000', [a + b + '000000000', a + '00' + b + '0000000', a + '0' + b + '00000000'], '百億位寫 ' + a + '，千萬位寫 ' + b + '，其他位數補 0。', '<b>' + a + '0' + b + '0000000</b>', 2); }
    var x = R(1, 9), y = R(2, 99); if (y === x * 10) y++;
    var X = x + ' 億', Y = y + ' 個千萬', big = x * 10 > y ? X : Y;
    return RQ(X + '和 ' + Y + '，哪一個比較大？', big, [big === X ? Y : X, '一樣大'], '10 個千萬 ＝ 1 億。', x + ' 億 ＝ ' + x * 10 + ' 個千萬，' + x * 10 + (x * 10 > y ? ' ＞ ' : ' ＜ ') + y + '，<b>' + big + '</b> 比較大', 3);
  }
  /* 2 分數乘法 */
  function genFracMul5() {
    var t = R(0, 2), a, b, c, d;
    if (t === 0) { b = R(3, 9); a = R(1, b - 1); var k = b * R(1, 4); var n = k * a / b;
      return FQ(k + ' × ' + frac(a, b) + ' ＝ ？', [{ label: '', ans: n }], n, '整數 × 分數：先約分再乘。', k + ' × ' + frac(a, b) + ' ＝ ' + k + ' ÷ ' + b + ' × ' + a + ' ＝ <b>' + n + '</b>'); }
    b = R(2, 9); a = R(1, b - 1); d = R(2, 9); c = R(1, d - 1);
    var N = a * c, D = b * d, g = gcd(N, D);
    return FQ(frac(a, b) + ' × ' + frac(c, d) + ' ＝ ？（約成最簡分數）', [{ label: '', ans: N / g }, { label: '', ans: D / g }], frac(N / g, D / g), '分子乘分子、分母乘分母，再約分。', frac(a, b) + ' × ' + frac(c, d) + ' ＝ ' + frac(N, D) + (g > 1 ? ' ＝ ' + frac(N / g, D / g) : '') + '，答案是 <b>' + frac(N / g, D / g) + '</b>', { layout: 'frac' });
  }
  function genFracMul5Run() {
    var t = R(0, 2), b = R(3, 9), a = R(1, b - 1), k = R(2, 9);
    if (t === 0) { var x = b * R(2, 8); return RQ('1 盒有 ' + x + ' 個，' + frac(a, b) + ' 盒有幾個？', x * a / b + ' 個', [x * a + ' 個', x / b + ' 個', x + a + ' 個'], frac(a, b) + ' 盒：平分成 ' + b + ' 份，拿 ' + a + ' 份。', x + ' × ' + frac(a, b) + ' ＝ ' + x + ' ÷ ' + b + ' × ' + a + ' ＝ <b>' + x * a / b + ' 個</b>', 1); }
    if (t === 1) { var lt = R(2, 9), less = Math.random() < .5, f = less ? frac(a, b) : (b + a) + '/' + b;
      return RQ(lt + ' × ' + f + ' 的積，比 ' + lt + ' 大還是小？', less ? '比較小' : '比較大', [less ? '比較大' : '比較小', '一樣大'], '乘以比 1 小的數，積變小；乘以比 1 大的數，積變大。', f + (less ? ' 比 1 小，積<b>比較小</b>' : ' 比 1 大，積<b>比較大</b>'), 2); }
    var c = R(1, 9), d = c + R(1, 8), N = a * c, D = b * d, g = gcd(N, D);
    return RQ(frac(a, b) + ' × ' + frac(c, d) + ' ＝ ？', sfrac(N, D), [frac(a + c, b + d), frac(a * d, b * c) === sfrac(N, D) ? frac(N + 1, D) : sfrac(a * d, b * c), frac(N, D) === sfrac(N, D) ? frac(N, D + 1) : frac(N, D)].filter(Boolean), '分子 × 分子、分母 × 分母，記得約分。', frac(N, D) + (g > 1 ? ' ＝ ' + sfrac(N, D) : '') + '，答案是 <b>' + sfrac(N, D) + '</b>', 3);
  }
  /* 3 長方體和正方體的體積 */
  function genVol5() {
    var t = R(0, 3), a, b, c;
    if (t === 0) { a = R(2, 9); return RQ(a + ' 立方公尺 ＝ ？ 立方公分', a + '000000', [a + '000', a + '0000', a + '00'], '1 立方公尺 ＝ 100 × 100 × 100 ＝ 1000000 立方公分。', a + ' × 1000000 ＝ <b>' + a + '000000</b> 立方公分', 1); }
    if (t === 1) { a = R(2, 12); b = R(2, 10); c = R(2, 9); return RQ('長 ' + a + ' 公尺、寬 ' + b + ' 公尺、高 ' + c + ' 公尺的水池，體積是多少？', a * b * c + ' 立方公尺', [a * b * c + ' 平方公尺', (a * b + b * c + a * c) * 2 + ' 立方公尺', a * b + ' 立方公尺'], '長 × 寬 × 高。', a + ' × ' + b + ' × ' + c + ' ＝ <b>' + a * b * c + ' 立方公尺</b>', 1); }
    if (t === 2) { a = R(4, 15); b = R(4, 15); c = R(3, 10); var x = R(2, Math.min(a, b) - 1), y = R(2, c - 1);
      var v = a * b * c - x * x * y; return RQ('長方體長 ' + a + '、寬 ' + b + '、高 ' + c + ' 公分，挖掉一個長 ' + x + '、寬 ' + x + '、高 ' + y + ' 公分的小長方體，剩下的體積是多少？', v + ' 立方公分', [a * b * c + ' 立方公分', a * b * c + x * x * y + ' 立方公分', v + 10 + ' 立方公分'], '大的體積減掉挖掉的體積。', a * b * c + ' － ' + x * x * y + ' ＝ <b>' + v + ' 立方公分</b>', 2); }
    a = R(3, 12); b = R(3, 12); var h = R(2, 9), V = a * b * h;
    return RQ('長方體的體積是 ' + V + ' 立方公分，底面是長 ' + a + ' 公分、寬 ' + b + ' 公分的長方形，高是幾公分？', h + ' 公分', [V / a + ' 公分', V - a * b + ' 公分', (h + 1) + ' 公分'], '高 ＝ 體積 ÷ 底面積。', a + ' × ' + b + ' ＝ ' + a * b + '，' + V + ' ÷ ' + a * b + ' ＝ <b>' + h + ' 公分</b>', 3);
  }
  function genVol5Fill() {
    var a = R(3, 20), b = R(3, 15), c = R(2, 12);
    if (Math.random() < .35) { a = R(2, 15); return FQ('邊長 ' + a + ' 公分的正方體，體積是幾立方公分？', [{ label: '立方公分', ans: a * a * a }], a * a * a, '邊長 × 邊長 × 邊長。', a + ' × ' + a + ' × ' + a + ' ＝ <b>' + a * a * a + '</b>'); }
    if (a * b * c > 9999) return genVol5Fill();
    return FQ('長 ' + a + ' 公分、寬 ' + b + ' 公分、高 ' + c + ' 公分的長方體，體積是幾立方公分？', [{ label: '立方公分', ans: a * b * c }], a * b * c, '長 × 寬 × 高。', a + ' × ' + b + ' × ' + c + ' ＝ <b>' + a * b * c + '</b>');
  }
  /* 4 小數乘法（小數 × 小數） */
  function genDecMul5() {
    var t = R(0, 3), a, b;
    if (t === 0) { a = R(11, 99); b = R(2, 9); return RQ(dv(a, 1) + ' × 0.' + b + ' ＝ ？', dv(a * b, 2), [dv(a * b, 1), dv(a * b, 3), String(a * b)], '兩個數一共有幾位小數，積就點幾位。', a + ' × ' + b + ' ＝ ' + a * b + '，一共 2 位小數：<b>' + dv(a * b, 2) + '</b>', 1); }
    if (t === 1) { a = R(11, 99); b = R(11, 99); return RQ(dv(a, 1) + ' × ' + dv(b, 1) + ' ＝ ？', dv(a * b, 2), [dv(a * b, 1), dv(a * b, 3), dv(a * b + 100, 2)], '1 位 ＋ 1 位 ＝ 2 位小數。', a + ' × ' + b + ' ＝ ' + a * b + '，點 2 位小數：<b>' + dv(a * b, 2) + '</b>', 2); }
    if (t === 2) { a = R(101, 999); b = R(2, 9); return RQ(dv(a, 2) + ' × 0.' + b + ' ＝ ？', dv(a * b, 3), [dv(a * b, 2), dv(a * b, 4), dv(a * b, 1)], '2 位 ＋ 1 位 ＝ 3 位小數。', a + ' × ' + b + ' ＝ ' + a * b + '，點 3 位小數：<b>' + dv(a * b, 3) + '</b>', 2); }
    a = R(400, 700); b = R(15, 35);
    return RQ('每天建議熱量是「35 大卡 × 體重」，體重 ' + dv(a, 1) + ' 公斤，一天要多少大卡？', dv(a * 35, 1), [dv(a * 35, 2), String(a * 35), dv(a * 30, 1)], '35 × ' + dv(a, 1) + '，被乘數有 1 位小數，積也點 1 位。', '35 × ' + dv(a, 1) + ' ＝ <b>' + dv(a * 35, 1) + '</b> 大卡', 3);
  }
  function genDecMul5Cmp() {
    var a = R(12, 99), b = R(1, 19);
    if (b === 10) b = 9;
    return QQ(dv(a, 1) + ' × ' + dv(b, 1) + ' 的積，和 ' + dv(a, 1) + ' 比，哪一個大？', b > 10 ? '積比較大' : '積比較小', [b > 10 ? '積比較小' : '積比較大', '一樣大'], '乘以比 1 大的數，積變大；乘以比 1 小的數，積變小。', dv(b, 1) + (b > 10 ? ' 比 1 大，<b>積比較大</b>' : ' 比 1 小，<b>積比較小</b>'));
  }
  /* 5 生活中的大單位 */
  function genBigUnit5() {
    var t = R(0, 4), a;
    if (t === 0) { a = R(2, 90); return RQ(a + ' 公噸 ＝ ？ 公斤', a * 1000 + ' 公斤', [a * 100 + ' 公斤', a * 10000 + ' 公斤', a * 10 + ' 公斤'], '1 公噸 ＝ 1000 公斤。', a + ' × 1000 ＝ <b>' + a * 1000 + ' 公斤</b>', 1); }
    if (t === 1) { a = R(2, 90); return RQ(a + ' 公頃 ＝ ？ 平方公尺', a * 10000 + ' 平方公尺', [a * 100 + ' 平方公尺', a * 1000 + ' 平方公尺', a * 1000000 + ' 平方公尺'], '1 公頃 ＝ 10000 平方公尺（100 公尺 × 100 公尺）。', a + ' × 10000 ＝ <b>' + a * 10000 + ' 平方公尺</b>', 1); }
    if (t === 2) { a = R(2, 90); return RQ(a + ' 公畝 ＝ ？ 平方公尺', a * 100 + ' 平方公尺', [a * 10000 + ' 平方公尺', a * 1000 + ' 平方公尺', a * 10 + ' 平方公尺'], '1 公畝 ＝ 100 平方公尺（10 公尺 × 10 公尺）。', a + ' × 100 ＝ <b>' + a * 100 + ' 平方公尺</b>', 2); }
    if (t === 3) { a = R(2, 50); return RQ(a + ' 平方公里 ＝ ？ 公頃', a * 100 + ' 公頃', [a * 1000 + ' 公頃', a * 10000 + ' 公頃', a * 10 + ' 公頃'], '1 平方公里 ＝ 100 公頃。', a + ' × 100 ＝ <b>' + a * 100 + ' 公頃</b>', 2); }
    a = R(1100, 9900); return RQ(a + ' 公斤 ＝ ？ 公噸', dv(a, 3) + ' 公噸', [dv(a, 2) + ' 公噸', dv(a, 4) + ' 公噸', a * 1000 + ' 公噸'], '1000 公斤 ＝ 1 公噸，用 ÷ 1000。', a + ' ÷ 1000 ＝ <b>' + dv(a, 3) + ' 公噸</b>', 3);
  }
  /* 6 時間的乘除 */
  function genTimeMul5() {
    var m = R(1, 9), s = R(10, 55), n = R(2, 9), T = (m * 60 + s) * n;
    if (Math.random() < .55) return FQ(m + ' 分 ' + s + ' 秒 × ' + n + ' ＝ ？ 分 ？ 秒', [{ label: '分', ans: Math.floor(T / 60) }, { label: '秒', ans: T % 60 }], Math.floor(T / 60) + ' 分 ' + T % 60 + ' 秒', '分和秒分開乘，秒滿 60 要進位成 1 分。', m + ' × ' + n + ' ＝ ' + m * n + ' 分，' + s + ' × ' + n + ' ＝ ' + s * n + ' 秒 ＝ ' + Math.floor(s * n / 60) + ' 分 ' + s * n % 60 + ' 秒，答案是 <b>' + Math.floor(T / 60) + ' 分 ' + T % 60 + ' 秒</b>');
    var tot = (m * 60 + s) * n;
    return FQ(Math.floor(tot / 60) + ' 分 ' + tot % 60 + ' 秒 ÷ ' + n + ' ＝ ？ 分 ？ 秒', [{ label: '分', ans: m }, { label: '秒', ans: s }], m + ' 分 ' + s + ' 秒', '先除分，除不盡的分換成 60 秒，再和秒一起除。', '全部換成秒：' + tot + ' ÷ ' + n + ' ＝ ' + (m * 60 + s) + ' 秒 ＝ <b>' + m + ' 分 ' + s + ' 秒</b>');
  }
  function genTimeMul5Run() {
    var t = R(0, 2), m = R(1, 5), s = R(10, 55), n = R(3, 8);
    if (t === 0) { var T = (m * 60 + s) * n; return RQ('印 1 個鑰匙圈要 ' + m + ' 分 ' + s + ' 秒，印 ' + n + ' 個要多久？', Math.floor(T / 60) + ' 分 ' + T % 60 + ' 秒', [m * n + ' 分 ' + s * n + ' 秒', (m * n) + ' 分 ' + (s * n) % 100 + ' 秒', Math.floor(T / 60) + 1 + ' 分 ' + T % 60 + ' 秒'], '秒滿 60 進位成 1 分。', '答案是 <b>' + Math.floor(T / 60) + ' 分 ' + T % 60 + ' 秒</b>', 1); }
    if (t === 1) { var h = R(1, 3), mm = R(5, 50), n2 = R(2, 6), T2 = (h * 60 + mm) * n2; return RQ('每天練琴 ' + h + ' 小時 ' + mm + ' 分，' + n2 + ' 天一共練多久？', Math.floor(T2 / 60) + ' 小時 ' + T2 % 60 + ' 分', [h * n2 + ' 小時 ' + mm * n2 + ' 分', (Math.floor(T2 / 60) - 1) + ' 小時 ' + (T2 % 60 + 60) + ' 分'], '分滿 60 進位成 1 小時。', '答案是 <b>' + Math.floor(T2 / 60) + ' 小時 ' + T2 % 60 + ' 分</b>', 2); }
    var each = m * 60 + s, total = R(20, 40) * 60, k = Math.floor(total / each);
    return RQ('做 1 個要 ' + m + ' 分 ' + s + ' 秒，' + total / 60 + ' 分鐘內最多可以做幾個？', k + ' 個', [(k + 1) + ' 個', Math.floor(total / 60 / m) + ' 個', Math.floor(total / 60 / (m + 1)) + ' 個'], '都換成秒再除；除不盡的不算一個。', total + ' ÷ ' + each + ' ＝ ' + k + ' … ' + total % each + '，最多 <b>' + k + ' 個</b>', 3);
  }
  /* 7 容積 */
  function genCap5() {
    var t = R(0, 3), a, b, c;
    if (t === 0) { a = R(2, 9); return RQ(a + ' 公升 ＝ ？ 立方公分', a * 1000 + ' 立方公分', [a * 100 + ' 立方公分', a * 10000 + ' 立方公分', a + ' 立方公分'], '1 公升 ＝ 1000 立方公分；1 毫升 ＝ 1 立方公分。', a + ' × 1000 ＝ <b>' + a * 1000 + ' 立方公分</b>', 1); }
    if (t === 1) { a = R(5, 30); b = R(5, 20); c = R(5, 20); return RQ('水箱裡面長 ' + a + '、寬 ' + b + '、高 ' + c + ' 公分，容積是多少毫升？', a * b * c + ' 毫升', [a * b * c * 1000 + ' 毫升', (a + b + c) + ' 毫升', a * b + ' 毫升'], '容積 ＝ 內部的長 × 寬 × 高；1 立方公分 ＝ 1 毫升。', a + ' × ' + b + ' × ' + c + ' ＝ <b>' + a * b * c + ' 毫升</b>', 1); }
    if (t === 2) { a = R(20, 40); b = R(20, 40); var up = R(1, 9); return RQ('長 ' + a + ' 公分、寬 ' + b + ' 公分的水箱，放進石頭後水面上升 ' + up + ' 公分，石頭的體積是多少？', a * b * up + ' 立方公分', [a * b + ' 立方公分', a * b * up * 10 + ' 立方公分', (a + b) * up + ' 立方公分'], '石頭的體積 ＝ 水上升的那一層：長 × 寬 × 上升的高度。', a + ' × ' + b + ' × ' + up + ' ＝ <b>' + a * b * up + ' 立方公分</b>', 2); }
    a = R(10, 30); b = R(10, 30); c = R(10, 30); var v = a * b * c;
    return RQ('長 ' + a + '、寬 ' + b + '、高 ' + c + ' 公分的容器裝滿水，是幾公升？', dv(v, 3) + ' 公升', [v + ' 公升', dv(v, 2) + ' 公升', dv(v, 4) + ' 公升'], '先算幾毫升（立方公分），再 ÷ 1000 換成公升。', v + ' 毫升 ＝ <b>' + dv(v, 3) + ' 公升</b>', 3);
  }
  /* 8 百分率 */
  function genPct5() {
    var t = R(0, 3), a, p;
    if (t === 0) { a = R(1, 99); return RQ(dv(a, 2) + ' 換成百分率是多少？', a + '％', [dv(a, 1) + '％', a * 10 + '％', dv(a, 2) + '％'], '小數換百分率：× 100。', dv(a, 2) + ' × 100 ＝ <b>' + a + '％</b>', 1); }
    if (t === 1) { var f = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 20], [3, 20], [1, 25], [7, 25]]); p = f[0] * 100 / f[1];
      return RQ(frac(f[0], f[1]) + ' 換成百分率是多少？', p + '％', [f[0] + f[1] + '％', f[0] * 10 + '％', (100 - p) + '％'], '分母變成 100，分子就是百分率。', frac(f[0], f[1]) + ' ＝ ' + frac(p, 100) + ' ＝ <b>' + p + '％</b>', 1); }
    if (t === 2) { a = R(2, 50) * 100; p = pick([10, 20, 25, 30, 40, 50]);
      return RQ(a + ' 元打 ' + (100 - p) / 10 + ' 折，要付多少元？', a * (100 - p) / 100 + ' 元', [a * p / 100 + ' 元', a - (100 - p) / 10 + ' 元', a * (100 - p) / 10 + ' 元'], '打 ' + (100 - p) / 10 + ' 折 ＝ 原價的 ' + (100 - p) + '％。', a + ' × ' + (100 - p) + '％ ＝ <b>' + a * (100 - p) / 100 + ' 元</b>', 2); }
    a = R(2, 50) * 100; p = pick([10, 20, 25, 30, 40]);
    return RQ('原價 ' + a + ' 元的衣服「' + p + '％ off」，售價是多少元？', a * (100 - p) / 100 + ' 元', [a * p / 100 + ' 元', a - p + ' 元', a * (100 + p) / 100 + ' 元'], p + '％ off 是便宜 ' + p + '％，要付 ' + (100 - p) + '％。', a + ' × ' + (100 - p) + '％ ＝ <b>' + a * (100 - p) / 100 + ' 元</b>', 3);
  }
  /* 9 表面積 */
  function genSurf5() {
    var a = R(2, 15), b = R(2, 12), c = R(2, 12);
    if (Math.random() < .35) return FQ('邊長 ' + a + ' 公分的正方體，表面積是幾平方公分？', [{ label: '平方公分', ans: a * a * 6 }], a * a * 6, '正方體有 6 個一樣大的正方形面：邊長 × 邊長 × 6。', a + ' × ' + a + ' × 6 ＝ <b>' + a * a * 6 + '</b>');
    var S = (a * b + b * c + a * c) * 2;
    return FQ('長 ' + a + '、寬 ' + b + '、高 ' + c + ' 公分的長方體，表面積是幾平方公分？', [{ label: '平方公分', ans: S }], S, '有 3 組一樣的面，每組 2 個：（長×寬 ＋ 寬×高 ＋ 長×高）× 2。', '（' + a * b + ' ＋ ' + b * c + ' ＋ ' + a * c + '）× 2 ＝ <b>' + S + '</b>');
  }
  /* 10 線對稱圖形 */
  var SYM = [['正方形', 4, 'M60 30 H180 V150 H60 Z'], ['長方形', 2, 'M30 50 H210 V130 H30 Z'], ['正三角形', 3, 'M120 25 L210 165 L30 165 Z'], ['等腰三角形', 1, 'M120 20 L180 165 L60 165 Z'],
    ['菱形', 2, 'M120 20 L200 90 L120 160 L40 90 Z'], ['平行四邊形', 0, 'M70 40 H210 L170 140 H30 Z'], ['正六邊形', 6, 'M80 25 H160 L200 90 L160 155 H80 L40 90 Z'], ['等腰梯形', 1, 'M80 40 H160 L210 140 H30 Z']];
  function genSym5() {
    var s = pick(SYM), svg = svgOpen(240, 180, s[0]) + '<path d="' + s[2] + '" fill="#DCEBFA" stroke="#2A63A8" stroke-width="4"/></svg>';
    if (Math.random() < .5) return QQ('這個' + s[0] + '是線對稱圖形嗎？', s[1] ? '是' : '不是', [s[1] ? '不是' : '是', '不知道'], '沿著一條線對摺，兩邊能完全疊合，就是線對稱圖形。', s[0] + (s[1] ? '<b>是</b>線對稱圖形，有 ' + s[1] + ' 條對稱軸' : '<b>不是</b>線對稱圖形（對摺不會疊合）'), { visual: svg });
    return QQ('這個' + s[0] + '有幾條對稱軸？', s[1] + ' 條', [(s[1] + 1) + ' 條', (s[1] ? s[1] * 2 : 2) + ' 條', (s[1] > 1 ? s[1] - 1 : 4) + ' 條'], '想一想：沿著哪些線對摺，兩邊會完全疊在一起？', s[0] + '有 <b>' + s[1] + ' 條</b>對稱軸', { visual: svg });
  }

  /* =====================================================
   * 六下（翰林）
   * ===================================================== */
  /* 1 小數與分數的四則運算 */
  function genMix6() {
    var t = R(0, 3), a, b, c;
    if (t === 0) { c = R(2, 4); a = R(51, 99); b = R(11, Math.floor((a - 1) / c)); return RQ(dv(a, 1) + ' － ' + dv(b, 1) + ' × ' + c + ' ＝ ？', dv(a - b * c, 1), [dv((a - b) * c, 1), dv(a - b * c + 10, 1), dv(a + b * c, 1)], '先乘除後加減。', dv(b, 1) + ' × ' + c + ' ＝ ' + dv(b * c, 1) + '，' + dv(a, 1) + ' － ' + dv(b * c, 1) + ' ＝ <b>' + dv(a - b * c, 1) + '</b>', 1); }
    if (t === 1) { var d = R(3, 9), x = R(1, d - 1), y = R(1, d - 1), k = R(2, 5);
      return RQ(frac(x, d) + ' ＋ ' + frac(y, d) + ' × ' + k + ' ＝ ？', mixed(x + y * k, d) === sfrac(x + y * k, d) ? sfrac(x + y * k, d) : mixed(x + y * k, d), [mixed((x + y) * k, d), sfrac(x + y + k, d), mixed(x + y * k + 1, d)], '先乘再加。', frac(y, d) + ' × ' + k + ' ＝ ' + frac(y * k, d) + '，再加 ' + frac(x, d) + ' ＝ ' + frac(x + y * k, d) + '，答案是 <b>' + (mixed(x + y * k, d)) + '</b>', 2); }
    if (t === 2) { a = R(2, 9); b = pick([2, 4, 5, 8]); var q = a * 10 / b; if (q !== Math.round(q * 100) / 100) return genMix6();
      return RQ(a + ' ÷ ' + dv(b, 1) + ' ＝ ？', dstr(a / (b / 10)), [dstr(a * b / 10), dstr(a / b), dstr(a / (b / 10) + 1)], '除以小數：除數和被除數一起 × 10。', a + ' ÷ ' + dv(b, 1) + ' ＝ ' + a * 10 + ' ÷ ' + b + ' ＝ <b>' + dstr(a / (b / 10)) + '</b>', 2); }
    a = R(11, 99); b = R(2, 9);
    return RQ(dv(a, 1) + ' × ' + frac(b, 10) + ' ＋ ' + dv(a, 1) + ' × ' + frac(10 - b, 10) + ' ＝ ？', dv(a, 1), [dv(a * 2, 1), dv(a, 2), '1'], '兩項都有 ' + dv(a, 1) + '：' + dv(a, 1) + ' ×（' + frac(b, 10) + ' ＋ ' + frac(10 - b, 10) + '）＝ ' + dv(a, 1) + ' × 1。', '<b>' + dv(a, 1) + '</b>', 3);
  }
  function genMix6Fill() {
    var t = R(0, 1);
    if (t === 0) { var d = R(3, 9), a = R(1, d - 1), b = R(1, d - 1), k = R(2, 6), N = a * k, D = d, g; var m = Math.random() < .5;
      var n2 = m ? a * k * 1 : a + b, num = m ? N : n2; g = gcd(num, D);
      if (!m && (a + b) >= d * 2) return genMix6Fill();
      var text = m ? frac(a, d) + ' × ' + k : frac(a, d) + ' ＋ ' + frac(b, d);
      return FQ(text + ' ＝ ？（約成最簡分數，可以是假分數）', [{ label: '', ans: num / g }, { label: '', ans: D / g }], frac(num / g, D / g), m ? '分子乘整數，分母不變，再約分。' : '分母一樣，分子相加，再約分。', text + ' ＝ ' + frac(num, D) + (g > 1 ? ' ＝ ' + frac(num / g, D / g) : '') + '，答案是 <b>' + frac(num / g, D / g) + '</b>', { layout: 'frac' }); }
    var x = R(2, 9), y = R(2, 9), z = R(2, 9) * 10;
    return FQ(z + ' ÷ ' + frac(x, y) + ' × ' + frac(x, y) + ' ＝ ？', [{ label: '', ans: z }], z, '除以一個數再乘以同一個數，又回到原來的數。', z + ' ÷ ' + frac(x, y) + ' × ' + frac(x, y) + ' ＝ <b>' + z + '</b>');
  }
  /* 2 圓面積與扇形面積 */
  function genCircle6() {
    var t = R(0, 3), r = R(2, 20), ar = r * r * 314;
    if (t === 0) return RQ('半徑 ' + r + ' 公分的圓，面積大約是多少平方公分？', dv(ar, 2), [dv(r * 2 * 314, 2), dv(r * 314, 2), dv(4 * ar, 2)], '圓面積 ＝ 半徑 × 半徑 × 3.14。', r + ' × ' + r + ' × 3.14 ＝ <b>' + dv(ar, 2) + '</b>', 1);
    if (t === 1) return RQ('直徑 ' + r * 2 + ' 公分的圓，面積大約是多少平方公分？', dv(ar, 2), [dv(4 * ar, 2), dv(r * 2 * 314, 2), dv(2 * ar, 2)], '先把直徑 ÷ 2 變成半徑！', r * 2 + ' ÷ 2 ＝ ' + r + '，' + r + ' × ' + r + ' × 3.14 ＝ <b>' + dv(ar, 2) + '</b>', 2);
    if (t === 2) { var deg = pick([45, 60, 90, 120, 180, 270]), f = deg / 360; r = pick([2, 4, 6, 8, 10, 12]); var v = r * r * 314 * f;
      return RQ('半徑 ' + r + ' 公分、圓心角 ' + deg + ' 度的扇形，面積大約是多少平方公分？', dv(Math.round(v), 2), [dv(Math.round(r * r * 314), 2), dv(Math.round(v * 2), 2), dv(Math.round(r * 2 * 314 * f), 2)], '扇形面積 ＝ 圓面積 × 圓心角/360。', r + ' × ' + r + ' × 3.14 × ' + sfrac(deg, 360) + ' ＝ <b>' + dv(Math.round(v), 2) + '</b>', 2); }
    var C = r * 2 * 314;
    return RQ('圓周長 ' + dv(C, 2) + ' 公分，這個圓的面積大約是多少平方公分？', dv(ar, 2), [dv(4 * ar, 2), dv(C * r, 2), dv(2 * ar, 2)], '先用周長 ÷ 3.14 ＝ 直徑，再 ÷ 2 ＝ 半徑。', dv(C, 2) + ' ÷ 3.14 ＝ ' + r * 2 + '，半徑 ' + r + '，' + r + ' × ' + r + ' × 3.14 ＝ <b>' + dv(ar, 2) + '</b>', 3);
  }
  /* 3 速率 */
  function genSpeed6() {
    var t = R(0, 4), s, tm, d;
    if (t === 0) { s = R(20, 90); tm = R(2, 6); return RQ('汽車 ' + tm + ' 小時走了 ' + s * tm + ' 公里，時速是多少公里？', s, [s * tm * tm, s + tm, s * tm], '速率 ＝ 距離 ÷ 時間。', s * tm + ' ÷ ' + tm + ' ＝ <b>' + s + '</b> 公里∕時', 1); }
    if (t === 1) { s = R(40, 300); tm = R(3, 15); return RQ('分速 ' + s + ' 公尺，走 ' + tm + ' 分鐘，走了多少公尺？', s * tm, [s + tm, s * tm * 60, Math.round(s / tm)], '距離 ＝ 速率 × 時間。', s + ' × ' + tm + ' ＝ <b>' + s * tm + '</b> 公尺', 1); }
    if (t === 2) { s = R(4, 90); tm = R(2, 9); d = s * tm; return RQ('時速 ' + s + ' 公里，走 ' + d + ' 公里要幾小時？', tm, [d * s, tm + 1, d - s], '時間 ＝ 距離 ÷ 速率。', d + ' ÷ ' + s + ' ＝ <b>' + tm + '</b> 小時', 2); }
    if (t === 3) { s = pick([36, 54, 72, 90, 108, 18]); return RQ('時速 ' + s + ' 公里 ＝ 秒速多少公尺？', s * 1000 / 3600, [s * 1000 / 60, s / 60, s * 1000 / 3600 * 10], '時速 → 分速：÷ 60；分速 → 秒速：再 ÷ 60。1 公里 ＝ 1000 公尺。', s + ' 公里 ＝ ' + s * 1000 + ' 公尺，' + s * 1000 + ' ÷ 3600 ＝ <b>' + s * 1000 / 3600 + '</b> 公尺∕秒', 2); }
    var go = R(3, 6), back = R(2, 4) * (go > 4 ? 1 : 1), dist = lcm(go, back) * R(1, 2), t1 = dist / go, t2 = dist / back, avg = 2 * dist / (t1 + t2);
    if (avg !== Math.round(avg * 100) / 100) return genSpeed6();
    return RQ('去程時速 ' + go + ' 公里、回程時速 ' + back + ' 公里，路程都是 ' + dist + ' 公里，全程平均時速是多少公里？', dstr(avg), [dstr((go + back) / 2), dstr(avg + 1), dstr(dist / (t1 + t2))], '平均速率 ＝ 總距離 ÷ 總時間，不是兩個速率的平均！', '總距離 ' + dist * 2 + '，總時間 ' + t1 + ' ＋ ' + t2 + ' ＝ ' + (t1 + t2) + '，' + dist * 2 + ' ÷ ' + (t1 + t2) + ' ＝ <b>' + dstr(avg) + '</b>', 3);
  }
  function genSpeed6Fill() {
    var t = R(0, 2);
    if (t === 0) { var s = pick([60, 70, 80, 90, 100, 120, 150]); return FQ('分速 ' + s + ' 公尺 ＝ 時速 ？ 公尺', [{ label: '公尺', ans: s * 60 }], s * 60, '1 小時 ＝ 60 分鐘，× 60。', s + ' × 60 ＝ <b>' + s * 60 + '</b> 公尺'); }
    if (t === 1) { var k = R(2, 9) * 60; return FQ('時速 ' + k + ' 公尺 ＝ 分速 ？ 公尺', [{ label: '公尺', ans: k / 60 }], k / 60, '÷ 60。', k + ' ÷ 60 ＝ <b>' + k / 60 + '</b> 公尺'); }
    var v = R(3, 20), m = R(2, 9) * 6; return FQ('秒速 ' + v + ' 公尺，' + m + ' 秒可以跑幾公尺？', [{ label: '公尺', ans: v * m }], v * m, '距離 ＝ 速率 × 時間。', v + ' × ' + m + ' ＝ <b>' + v * m + '</b> 公尺');
  }
  /* 4 統計圖表：圓形圖、可能性 */
  function pieSVG(items) {
    var cx = 130, cy = 120, r = 100, a0 = -90, s = svgOpen(420, 240, '圓形圖', 'shapes chart'), cols = ['#9CC3EE', '#FFD08A', '#A9DDB0', '#F4B3B3', '#D3C2F0'];
    items.forEach(function (it, i) {
      var ang = it[1] * 3.6, a1 = a0 + ang, rad = Math.PI / 180, la = ang > 180 ? 1 : 0;
      s += '<path d="M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0 * rad)) + ' ' + (cy + r * Math.sin(a0 * rad)) + ' A' + r + ' ' + r + ' 0 ' + la + ' 1 ' + (cx + r * Math.cos(a1 * rad)) + ' ' + (cy + r * Math.sin(a1 * rad)) + ' Z" fill="' + cols[i] + '" stroke="#fff" stroke-width="2"/>';
      s += '<rect x="260" y="' + (30 + i * 36) + '" width="20" height="20" fill="' + cols[i] + '"/>' + txt(288, 47 + i * 36, it[0] + ' ' + it[1] + '％', { s: 18, a: 'start' });
      a0 = a1;
    });
    return s + '</svg>';
  }
  var PIES = [['旅遊費用', ['交通費', '住宿費', '餐費', '門票費'], '元', '花了'], ['希望收到的禮物', ['衣服', '花', '蛋糕', '卡片'], '人', '有'], ['早餐飲料', ['紅茶', '奶茶', '咖啡', '豆漿'], '人', '有'], ['借書種類', ['文學', '科學', '藝術', '漫畫'], '本', '有']];
  function genPie6() {
    var P = pick(PIES), parts = shuffle([pick([5, 10, 15]), pick([20, 25]), pick([30, 35])]); parts.push(100 - parts[0] - parts[1] - parts[2]);
    if (new Set(parts).size < 4) return genPie6();
    var items = P[1].map(function (n, i) { return [n, parts[i]]; }), svg = pieSVG(items), base = { visual: svg, wide: true }, i = R(0, 3), t = R(0, 2);
    if (t === 0) { var mx = parts.indexOf(Math.max.apply(null, parts)); return RQ(P[0] + '圓形圖：哪一項的百分率最高？', P[1][mx], P[1].filter(function (x, k) { return k !== mx; }), '扇形越大，百分率越高。', P[1][mx] + ' 占 ' + parts[mx] + '％，<b>最高</b>', 1, base); }
    if (t === 1) return RQ(P[0] + '圓形圖：' + P[1][i] + '的扇形圓心角是幾度？', parts[i] * 3.6 + ' 度', [parts[i] + ' 度', parts[i] * 36 + ' 度', parts[i] * 1.8 + ' 度'], '整個圓是 360 度：360 × 百分率。', '360 × ' + parts[i] + '％ ＝ <b>' + parts[i] * 3.6 + ' 度</b>', 2, base);
    var tot = pick([200, 400, 1000, 2000]);
    return RQ(P[0] + '：全部一共 ' + tot + ' ' + P[2] + '，' + P[1][i] + P[3] + '幾' + P[2] + '？', tot * parts[i] / 100, [parts[i], tot * parts[i] / 10, tot - tot * parts[i] / 100], '全部 × 百分率。', tot + ' × ' + parts[i] + '％ ＝ <b>' + tot * parts[i] / 100 + '</b>', 3, base);
  }
  function genChance6() {
    var tot = R(50, 300), rare = R(1, 5), k = pick(['限量款', '大獎', '金色的球']), other = { '限量款': '一般款', '大獎': '小獎', '金色的球': '白色的球' }[k], t = R(0, 3), CH = ['一定能', '很有可能', '很不可能', '一定不能'];
    var setup = '箱子裡有 ' + tot + ' 個，其中 ' + rare + ' 個是' + k + '，其他都是' + other + '。';
    var q = [[setup + '抽 1 個，抽到' + other + '的可能性是？', '很有可能'], [setup + '抽 1 個，抽到' + k + '的可能性是？', '很不可能'], [setup + k + '全部被抽走了，再抽 1 個，抽到' + k + '的可能性是？', '一定不能'], ['箱子裡只剩下' + other + '，抽 1 個，抽到' + other + '的可能性是？', '一定能']][t];
    return QQ(q[0], q[1], CH.filter(function (c) { return c !== q[1]; }), '比一比數量：很多 → 很有可能；很少 → 很不可能；沒有 → 一定不能；全部都是 → 一定能。', '答案是 <b>' + q[1] + '</b>');
  }
  /* 5 怎麼解題：追趕、相遇、年齡、平均 */
  function genSolve6() {
    var t = R(0, 4), a, b, c;
    if (t === 0) { a = R(60, 100); b = a + R(5, 25); c = R(2, 6); var head = a * c;
      return RQ('弟弟分速 ' + a + ' 公尺先出發 ' + c + ' 分鐘，妹妹分速 ' + b + ' 公尺從同一地點追，幾分鐘後追上？', head / (b - a) === Math.round(head / (b - a)) ? head / (b - a) + ' 分鐘' : genSolve6().answer, [Math.round(head / b) + ' 分鐘', c + ' 分鐘', (head / (b - a) + c) + ' 分鐘'], '先算弟弟領先幾公尺，再除以兩人分速的差。', a + ' × ' + c + ' ＝ ' + head + '，' + head + ' ÷（' + b + ' － ' + a + '）＝ <b>' + head / (b - a) + ' 分鐘</b>', 2, { _chk: head % (b - a) === 0 }); }
    if (t === 1) { a = R(50, 90); b = R(50, 90); c = R(3, 12); var d = (a + b) * c;
      return RQ('兩人相距 ' + d + ' 公尺，同時相向走，分速各是 ' + a + ' 和 ' + b + ' 公尺，幾分鐘後相遇？', c + ' 分鐘', [Math.round(d / a) + ' 分鐘', Math.abs(Math.round(d / Math.max(1, Math.abs(a - b)))) + ' 分鐘', c * 2 + ' 分鐘'], '相向走：每分鐘靠近（' + a + ' ＋ ' + b + '）公尺。', d + ' ÷（' + a + ' ＋ ' + b + '）＝ <b>' + c + ' 分鐘</b>', 2); }
    if (t === 2) { var diff = R(20, 35), k = R(3, 6), kid = diff / (k - 1); if (kid !== Math.round(kid)) return genSolve6();
      return RQ('媽媽比小明大 ' + diff + ' 歲，當媽媽的年齡是小明的 ' + k + ' 倍時，小明幾歲？', kid + ' 歲', [diff / k === Math.round(diff / k) ? diff / k + ' 歲' : kid + 1 + ' 歲', kid * k + ' 歲', kid + 2 + ' 歲'], '年齡差永遠不變；差相當於小明的（' + k + ' － 1）倍。', diff + ' ÷（' + k + ' － 1）＝ <b>' + kid + ' 歲</b>', 3); }
    if (t === 3) { a = R(100, 300); b = R(100, 300); return RQ('美美花了 ' + a + ' 元、妮妮花了 ' + b + ' 元，兩人平均分攤，一個人要出多少元？', (a + b) / 2 === Math.round((a + b) / 2) ? (a + b) / 2 : (a + b + 1) / 2 + 0, [a + b, Math.abs(a - b), Math.max(a, b)], '平均 ＝ 總和 ÷ 人數。', '（' + a + ' ＋ ' + b + '）÷ 2 ＝ <b>' + (a + b) / 2 + '</b> 元', 1, { _chk: (a + b) % 2 === 0 }); }
    var avg3 = R(1200, 2000), n4 = R(1300, 2400), avg4 = (avg3 * 3 + n4) / 4; if (avg4 !== Math.round(avg4)) return genSolve6();
    return RQ('前三天平均每天收到 ' + avg3 + ' 元，四天平均變成 ' + avg4 + ' 元，第四天收到多少元？', n4, [avg4 * 4 - avg3, avg4 - avg3, avg4 * 4], '四天總和 － 前三天總和。', avg4 + ' × 4 － ' + avg3 + ' × 3 ＝ ' + avg4 * 4 + ' － ' + avg3 * 3 + ' ＝ <b>' + n4 + '</b> 元', 3);
  }
  function genSolve6Safe() { for (var i = 0; i < 50; i++) { var q = genSolve6(); if (q._chk !== false) { delete q._chk; return q; } } var b = genSolve6(); delete b._chk; return b; }
  /* 6 角柱與圓柱 */
  function genPrism6Fill() {
    var t = R(0, 2), a, b, h;
    if (t === 0) { a = R(3, 20); b = R(2, 16) * 2; h = R(3, 20); var v = a * b / 2 * h; if (v > 9999) return genPrism6Fill();
      return FQ('三角柱的底面是底 ' + b + ' 公分、高 ' + a + ' 公分的三角形，柱高 ' + h + ' 公分，體積是幾立方公分？', [{ label: '立方公分', ans: v }], v, '柱體體積 ＝ 底面積 × 柱高；三角形面積要 ÷ 2。', b + ' × ' + a + ' ÷ 2 × ' + h + ' ＝ <b>' + v + '</b>'); }
    if (t === 1) { var top = R(3, 12), bot = top + R(2, 10), hh = R(2, 10) * 2, H = R(3, 15), V = (top + bot) * hh / 2 * H; if (V > 9999) return genPrism6Fill();
      return FQ('四角柱的底面是上底 ' + top + '、下底 ' + bot + '、高 ' + hh + ' 公分的梯形，柱高 ' + H + ' 公分，體積是幾立方公分？', [{ label: '立方公分', ans: V }], V, '底面積（梯形）× 柱高。', '（' + top + ' ＋ ' + bot + '）× ' + hh + ' ÷ 2 × ' + H + ' ＝ <b>' + V + '</b>'); }
    a = R(4, 20); b = R(3, 15); h = R(3, 30); var V2 = a * b * h; if (V2 > 9999) return genPrism6Fill();
    return FQ('底面是長 ' + a + '、寬 ' + b + ' 公分的長方形，柱高 ' + h + ' 公分的四角柱，體積是幾立方公分？', [{ label: '立方公分', ans: V2 }], V2, '底面積 × 柱高。', a + ' × ' + b + ' × ' + h + ' ＝ <b>' + V2 + '</b>');
  }
  function genCyl6() {
    var t = R(0, 2), r = R(2, 10), h = R(3, 20);
    if (t === 0) return RQ('底面半徑 ' + r + ' 公分、高 ' + h + ' 公分的圓柱，體積大約是多少立方公分？', dv(r * r * 314 * h, 2), [dv(r * 2 * 314 * h, 2), dv(r * r * 314, 2), dv(r * r * 314 * h * 2, 2)], '圓柱體積 ＝ 底面積（半徑 × 半徑 × 3.14）× 高。', r + ' × ' + r + ' × 3.14 × ' + h + ' ＝ <b>' + dv(r * r * 314 * h, 2) + '</b>', 1);
    if (t === 1) return RQ('底面直徑 ' + r * 2 + ' 公分、高 ' + h + ' 公分的圓柱，側面積大約是多少平方公分？', dv(r * 2 * 314 * h, 2), [dv(r * r * 314 * h, 2), dv(r * 314 * h, 2), dv(r * 2 * 314, 2)], '側面攤開是長方形：圓周長 × 高。', r * 2 + ' × 3.14 × ' + h + ' ＝ <b>' + dv(r * 2 * 314 * h, 2) + '</b>', 2);
    var S = r * r * 314 * 2 + r * 2 * 314 * h;
    return RQ('底面半徑 ' + r + ' 公分、高 ' + h + ' 公分的圓柱，表面積大約是多少平方公分？', dv(S, 2), [dv(r * 2 * 314 * h, 2), dv(r * r * 314 + r * 2 * 314 * h, 2), dv(r * r * 314 * h, 2)], '表面積 ＝ 兩個底面 ＋ 側面。', '2 × ' + r + ' × ' + r + ' × 3.14 ＋ ' + r * 2 + ' × 3.14 × ' + h + ' ＝ <b>' + dv(S, 2) + '</b>', 3);
  }

  /* =====================================================
   * 單元清單
   * ===================================================== */
  function st(id, mode, name, desc, gen, extra) { var o = { id: id, mode: mode, name: name, desc: desc, gen: gen }; for (var k in extra || {}) o[k] = extra[k]; return o; }
  var Q = { tut: 'quiz', ic: '⭕', label: '比大小快答' }, Z = { tut: 'quiz', ic: '🧩', label: '選對答案' }, F = { tut: 'fillnum', ic: '📝', label: '自己填' };
  var NINE = { id: '99', name: '九九乘法大冒險', ic: '🦊', stages: [{ id: '99', mode: 'nine', ic: '🗺️', label: '九九大冒險', name: '九九乘法大冒險', desc: '答對往前走，打倒乘法大魔王！' }] };

  var G3B = [NINE,
    { id: 1, name: '除法', ic: '➗', stages: [st('1-1', 'run', '除法直式', '餘數要比除數小', genDiv3), st('1-2', 'round', '商、餘數和驗算', '除數 × 商 ＋ 餘數 ＝ 被除數', genDivFill, F)] },
    { id: 2, name: '公升和毫升', ic: '🧃', stages: [st('2-1', 'round', '公升、毫升換算', '1 公升 ＝ 1000 毫升', unitFill('公升', '毫升'), F), st('2-2', 'run', '容量的加減', '滿 1000 毫升進 1 公升', unitCalc('公升', '毫升'))] },
    { id: 3, name: '時間', ic: '⏰', stages: [st('3-1', 'run', '時間換算', '1 小時 ＝ 60 分，不是 100', genTimeConv), st('3-2', 'round', '時間的加減', '分滿 60 進 1 小時', genTimeAdd, F)] },
    { id: 4, name: '兩步驟的計算', ic: '🪜', stages: [st('4-1', 'round', '先乘除後加減', '有括號先算括號', genTwoStepFill, F), st('4-2', 'run', '兩步驟問題', '先算第一步，再算第二步', genTwoStepRun)] },
    { id: 5, name: '面積', ic: '🟦', stages: [st('5-1', 'round', '算面積', '長 × 寬，單位是平方公分', genArea3Fill, F), st('5-2', 'run', '面積和周長', '周長是一圈，面積是裡面', genArea3Run)] },
    { id: 6, name: '公斤和公克', ic: '⚖️', stages: [st('6-1', 'round', '公斤、公克換算', '1 公斤 ＝ 1000 公克', unitFill('公斤', '公克'), F), st('6-2', 'run', '重量的加減', '滿 1000 公克進 1 公斤', unitCalc('公斤', '公克'))] },
    { id: 7, name: '分數的加減', ic: '🍰', stages: [st('7-1', 'round', '同分母加減', '分母不變，分子加減', genFracSameFill, F), st('7-2', 'run', '分數比大小和應用', '分母一樣比分子', genFracSameRun)] },
    { id: 8, name: '乘除的應用', ic: '📦', stages: [st('8-1', 'run', '倍數、平分、裝盒', '剩下的也要一個盒子', genMulDivApp)] },
    { id: 9, name: '小數', ic: '🔟', stages: [st('9-1', 'round', '小數比大小', '先比整數，再比小數', genDec3Cmp, Q), st('9-2', 'run', '小數加減', '小數點要對齊', genDec3Run)] },
    { id: 10, name: '報讀表格', ic: '📋', stages: [st('10-1', 'run', '看統計表', '先找到那一格再回答', genTable3)] }
  ];
  var G4B = [NINE,
    { id: 1, name: '概數', ic: '🎯', stages: [st('1-1', 'run', '取概數', '四捨五入、無條件捨去、無條件進入', genRound4), st('1-2', 'round', '誰的概數是它', '想一想範圍', genRoundPick, Z)] },
    { id: 2, name: '四則運算', ic: '🧮', stages: [st('2-1', 'round', '併式計算', '括號 → 乘除 → 加減', genOrder4, F), st('2-2', 'run', '簡化計算', '湊成 100、1000', genSmart4)] },
    { id: 3, name: '垂直、平行與四邊形', ic: '🔷', stages: [st('3-1', 'round', '認識四邊形', '平行、垂直、對角', genQuad, Z)] },
    { id: 4, name: '分數（一）', ic: '🍕', stages: [st('4-1', 'round', '假分數、帶分數', '分子 ÷ 分母', genMixed4Fill, F), st('4-2', 'run', '分數比大小與加法', '換成假分數再比', genFrac4Run)] },
    { id: 5, name: '形體的大小', ic: '🧊', stages: [st('5-1', 'round', '算體積', '長 × 寬 × 高', genVol4Fill, F), st('5-2', 'run', '體積是多少', '立方公分', genVol4)] },
    { id: 6, name: '小數乘法', ic: '✖️', stages: [st('6-1', 'run', '小數 × 整數', '被乘數幾位小數，積就幾位', genDecMul4), st('6-2', 'round', '小數點點在哪', '數一數小數位數', genDecMulPlace, Z)] },
    { id: 7, name: '周長與面積', ic: '📐', stages: [st('7-1', 'round', '周長和面積', '周長一圈、面積長 × 寬', genPA4Fill, F), st('7-2', 'run', '複合圖形', '大的減小的', genPA4Run)] },
    { id: 8, name: '分數（二）', ic: '🥧', stages: [st('8-1', 'run', '帶分數加減、整數 × 分數', '不夠減向整數借 1', genFrac4b)] },
    { id: 9, name: '時間的計算', ic: '🕰️', stages: [st('9-1', 'round', '24 時制和時間加減', '下午的時刻 ＋ 12', genTime4Fill, F), st('9-2', 'run', '經過多久', '分不夠減借 60 分', genTime4Run)] },
    { id: 10, name: '規律', ic: '🔁', stages: [st('10-1', 'run', '找規律', '每次加多少？', genPattern4)] }
  ];
  var G5B = [NINE,
    { id: 1, name: '數的十進位結構', ic: '🔢', stages: [st('1-1', 'run', '億和兆', '1 億有 8 個 0', genBig5)] },
    { id: 2, name: '分數乘法', ic: '🍰', stages: [st('2-1', 'round', '分數 × 分數', '分子乘分子、分母乘分母', genFracMul5, F), st('2-2', 'run', '幾分之幾個', '乘以比 1 小的數，積變小', genFracMul5Run)] },
    { id: 3, name: '長方體和正方體的體積', ic: '🧊', stages: [st('3-1', 'round', '算體積', '長 × 寬 × 高', genVol5Fill, F), st('3-2', 'run', '體積的應用', '1 立方公尺 ＝ 1000000 立方公分', genVol5)] },
    { id: 4, name: '小數乘法', ic: '✖️', stages: [st('4-1', 'run', '小數 × 小數', '小數位數加起來', genDecMul5), st('4-2', 'round', '積變大還是變小', '和 1 比一比', genDecMul5Cmp, Q)] },
    { id: 5, name: '生活中的大單位', ic: '🚚', stages: [st('5-1', 'run', '公噸、公頃、平方公里', '1 公頃 ＝ 10000 平方公尺', genBigUnit5)] },
    { id: 6, name: '時間的乘除', ic: '⏱️', stages: [st('6-1', 'round', '時間 × 整數、÷ 整數', '秒滿 60 進 1 分', genTimeMul5, F), st('6-2', 'run', '時間的應用', '換成秒比較好算', genTimeMul5Run)] },
    { id: 7, name: '容積', ic: '🪣', stages: [st('7-1', 'run', '容積和排水', '1 公升 ＝ 1000 立方公分', genCap5)] },
    { id: 8, name: '百分率', ic: '💯', stages: [st('8-1', 'run', '百分率和折扣', '打八折 ＝ 80％', genPct5)] },
    { id: 9, name: '表面積', ic: '📦', stages: [st('9-1', 'round', '算表面積', '6 個面都要算', genSurf5, F)] },
    { id: 10, name: '線對稱圖形', ic: '🦋', stages: [st('10-1', 'round', '對稱軸', '對摺能完全疊合', genSym5, Z)] }
  ];
  var G6B = [NINE,
    { id: 1, name: '小數與分數的四則運算', ic: '🧮', stages: [st('1-1', 'run', '四則混合運算', '先乘除後加減', genMix6), st('1-2', 'round', '分數計算', '記得約分', genMix6Fill, F)] },
    { id: 2, name: '圓面積與扇形面積', ic: '⭕', stages: [st('2-1', 'run', '圓面積', '半徑 × 半徑 × 3.14', genCircle6)] },
    { id: 3, name: '速率', ic: '🚄', stages: [st('3-1', 'run', '速率、距離、時間', '速率 ＝ 距離 ÷ 時間', genSpeed6), st('3-2', 'round', '速率換算', '時速 ÷ 60 ＝ 分速', genSpeed6Fill, F)] },
    { id: 4, name: '統計圖表', ic: '📊', stages: [st('4-1', 'run', '看圓形圖', '360 × 百分率 ＝ 圓心角', genPie6), st('4-2', 'round', '可能性', '一定能、很有可能、很不可能、一定不能', genChance6, Z)] },
    { id: 5, name: '怎麼解題', ic: '💡', stages: [st('5-1', 'run', '追趕、年齡、平均', '年齡差不會變', genSolve6Safe)] },
    { id: 6, name: '角柱與圓柱', ic: '🥫', stages: [st('6-1', 'round', '柱體體積', '底面積 × 柱高', genPrism6Fill, F), st('6-2', 'run', '圓柱', '圓周長 × 高 ＝ 側面積', genCyl6)] }
  ];

  root.MathQ = root.MathQ || {};
  root.MathQ.G3B = G3B; root.MathQ.G4B = G4B; root.MathQ.G5B = G5B; root.MathQ.G6B = G6B;
})(typeof window !== 'undefined' ? window : globalThis);
