/*
 * 👾 魔王大富翁（mode: 'mono'）：好幾個單元合起來的魔王關
 *
 * 玩法（照「經典環形大富翁」的規則，改成樂園的樣子）：
 *   外圈 20 格，飼養員當棋子。站在哪個單元的格子，就出那個單元的題目（題目在 js/monoq.js）。
 *   答對：魔王 −1 血、+10 金幣，再「自己點骰子」擲 1～4 點，一格一格往前走。
 *   停下來的格子：
 *     單元格  還沒蓋設施 → 可以花 30 金幣蓋（魔王 −2）；蓋過了 → 收門票 +15 金幣
 *     🎁 寶箱 +20～40 金幣　❓ 機會（再走 2 格／魔王 −1／+30 金幣）
 *     👾 魔王格：下一題是挑戰題，答對魔王再 −2　🚩 經過起點：+50 金幣、魔王 −1
 *   答錯：看正確答案和說明，再做一題，不能擲骰子。
 *   魔王的血打到 0 就過關；星星看答對率（答對 85% 以上 3 顆、65% 以上 2 顆）。
 */
(function () {
  'use strict';
  var App = window.App, $ = App.$, esc = App.esc, fmt = App.fmt, SFX = App.SFX, MQ = window.MathQ.mono;
  var HP = 15, PRICE = 30, CELLS = 20;
  /* 外圈 20 格在 6×6 格子上的位置：從左下角往上，順時針繞一圈 */
  var RC = [];
  (function () { var r, c; for (r = 5; r >= 0; r--) RC.push([r, 0]); for (c = 1; c <= 5; c++) RC.push([0, c]); for (r = 1; r <= 5; r++) RC.push([r, 5]); for (c = 4; c >= 1; c--) RC.push([5, c]); })();
  var SPECIAL = { 0: 'start', 5: 'chest', 10: 'boss', 15: 'chance', 7: 'chance', 13: 'chest' };
  var ICON = { start: '🚩', chest: '🎁', chance: '❓', boss: '👾' }, LABEL = { start: '起點', chest: '寶箱', chance: '機會', boss: '魔王' };
  var G = null;
  var SLIDES = [
    { img: 'images/park/boss1.svg', text: '先讀題目再作答。答對了，魔王就少一格血！', say: '先讀題目再作答。答對了，魔王就少一格血！' },
    { img: 'images/park/boss1.svg', text: '答對才能點骰子，飼養員會往前走幾格。', say: '答對才能點骰子，飼養員會往前走幾格。' },
    { img: 'images/park/boss2.svg', text: '停在單元格可以用金幣蓋設施打魔王；寶箱、機會有驚喜！', say: '停在單元格，可以用金幣蓋設施打魔王。寶箱和機會有驚喜！' },
    { img: 'images/park/boss2.svg', text: '把魔王的血打到 0 就過關！', say: '把魔王的血打到零就過關！' }
  ];

  function zoneOf(u) { return window.ParkCore.zones(App.UNITS).filter(function (z) { return z.id === String(u.id); })[0]; }
  function cellsFor(members) {
    var out = [], k = 0;
    for (var i = 0; i < CELLS; i++) out.push(SPECIAL[i] ? { type: SPECIAL[i] } : { type: 'unit', unit: members[k++ % members.length] });
    return out;
  }

  function open(s) {
    App.intro({
      mode: 'mono', title: s.name + '（魔王關）', desc: s.desc,
      slides: SLIDES,
      start: function (box) {
        box.innerHTML = '<button class="big-btn go-btn" type="button" aria-label="開始">▶</button>';
        box.querySelector('button').onclick = function () { App.showScreen('mono'); App.countdown(function () { start(s); }); };
      }
    });
  }
  App.modes.mono = { open: open };

  function start(s) {
    var members = s.members, makers = {};
    members.forEach(function (u) { makers[u.id] = MQ.questionMaker(u); });
    G = { stage: s, members: members, makers: makers, cells: cellsFor(members), pos: 0, coins: 0, laps: 0, hp: HP, owned: {},
      asked: 0, right: 0, wrong: 0, wrongList: [], phase: 'ask', challenge: false, q: null };
    $('mn-title').textContent = s.name;
    drawBoard(); hud(); ask();
  }

  /* ---------- 棋盤 ---------- */
  function drawBoard() {
    var h = '';
    G.cells.forEach(function (c, i) {
      var rc = RC[i], st = 'grid-row:' + (rc[0] + 1) + ';grid-column:' + (rc[1] + 1);
      if (c.type === 'unit') {
        var z = zoneOf(c.unit), own = G.owned[i];
        h += '<div class="mn-cell unit' + (own ? ' owned' : '') + '" data-i="' + i + '" style="' + st + '">' +
          (z ? '<img src="images/park/t' + z.animal.slice(1) + '.webp" alt="" onerror="this.remove()">' : '') +
          '<span class="mn-name">' + esc(c.unit.name) + '</span>' + (own ? '<span class="mn-own">🏠</span>' : '') + '</div>';
      } else h += '<div class="mn-cell ' + c.type + '" data-i="' + i + '" style="' + st + '"><span class="mn-ic">' + ICON[c.type] + '</span><span class="mn-name">' + LABEL[c.type] + '</span></div>';
    });
    h += '<div class="mn-center"><div class="mn-boss" id="mn-boss">' + bossSVG() + '</div><div class="mn-hp"><i id="mn-hp"></i></div>' +
      '<p class="mn-msg" id="mn-msg" aria-live="polite"></p><button class="mn-dice" id="mn-dice" type="button" disabled aria-label="擲骰子"><span id="mn-die">🎲</span></button></div>' +
      '<img class="mn-pawn" id="mn-pawn" src="images/keeper.webp" alt="棋子">';
    $('mn-board').innerHTML = h;
    placePawn();
  }
  function bossSVG() {
    return '<svg viewBox="0 0 120 120"><g stroke="#6A4FA8" stroke-width="3.5" stroke-linejoin="round"><path d="M34 38 L26 12 L48 30 Z M86 38 L94 12 L72 30 Z" fill="#FFE9A8"/>' +
      '<path d="M60 24 C96 24 110 54 108 82 C106 102 92 112 60 112 C28 112 14 102 12 82 C10 54 24 24 60 24 Z" fill="#9B7BD4"/></g>' +
      '<path d="M40 30 L46 14 L56 26 L60 10 L64 26 L74 14 L80 30 Z" fill="#FFC93C" stroke="#B8860B" stroke-width="2.5"/>' +
      '<g class="bf-n"><circle cx="44" cy="62" r="11" fill="#fff"/><circle cx="76" cy="62" r="11" fill="#fff"/><circle cx="47" cy="64" r="5.5" fill="#2B2A28"/><circle cx="73" cy="64" r="5.5" fill="#2B2A28"/>' +
      '<path d="M44 88 Q60 98 76 88" stroke="#2B2A28" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M52 90 l3 6 l4 -5 l4 5 l3 -6" fill="#fff" stroke="#2B2A28" stroke-width="1.6"/></g>' +
      '<g class="bf-h"><path d="M34 58 l16 8 M34 70 l16 -8 M86 58 l-16 8 M86 70 l-16 -8" stroke="#2B2A28" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="92" rx="9" ry="7" fill="#2B2A28"/></g></svg>';
  }
  function placePawn() {
    var cell = document.querySelector('#mn-board .mn-cell[data-i="' + G.pos + '"]'), pawn = $('mn-pawn');
    if (!cell || !pawn) return;
    pawn.style.left = (cell.offsetLeft + cell.offsetWidth / 2) + 'px';
    pawn.style.top = (cell.offsetTop + cell.offsetHeight * .92) + 'px';
    document.querySelectorAll('#mn-board .mn-cell.here').forEach(function (c) { c.classList.remove('here'); });
    cell.classList.add('here');
  }
  function hud() {
    $('mn-coins').textContent = G.coins;
    $('mn-prog').textContent = '第 ' + (G.laps + 1) + ' 圈・答對 ' + G.right + ' 題';
    var hp = $('mn-hp'); if (hp) { hp.style.width = Math.max(0, G.hp / HP * 100) + '%'; hp.classList.toggle('low', G.hp <= 3); }
  }
  function msg(t) { $('mn-msg').innerHTML = t; }
  function bossFx(cls) { var b = $('mn-boss'); if (!b) return; b.classList.remove('hurt', 'laugh'); void b.offsetWidth; b.classList.add(cls); }
  function hit(n, why) {
    G.hp = Math.max(0, G.hp - n); bossFx('hurt'); hud();
    float('−' + n + (why ? ' ' + why : ''));
  }
  function float(t) {
    var c = document.querySelector('#mn-board .mn-center'); if (!c) return;
    var f = document.createElement('span'); f.className = 'mn-float'; f.textContent = t; c.appendChild(f);
    setTimeout(function () { f.remove(); }, 1300);
  }

  /* ---------- 出題 ---------- */
  function ask() {
    if (!G) return;
    G.phase = 'ask';
    var c = G.cells[G.pos], u = c.type === 'unit' ? c.unit : G.members[Math.floor(Math.random() * G.members.length)];
    var q = G.makers[u.id] && G.makers[u.id]();
    if (!q) { var other = G.members.filter(function (m) { return G.makers[m.id]; })[0]; q = G.makers[other.id](); }
    G.q = q; G.asked++;
    $('mn-dice').disabled = true; $('mn-dice').classList.remove('ready');
    $('mn-unit').textContent = (G.challenge ? '👾 挑戰題・' : '') + q.unit.name;
    $('mn-text').innerHTML = fmt(q.text);
    $('mn-visual').innerHTML = q.visual || ''; $('mn-visual').hidden = !q.visual;
    $('mn-opts').innerHTML = q.options.map(function (o, i) { return '<button class="qa' + (q.cls === 'zh' ? ' zh' : '') + '" type="button" data-o="' + i + '">' + fmt(o) + '</button>'; }).join('');
    $('mn-fb').hidden = true; $('mn-fb').innerHTML = '';
    msg(G.challenge ? '魔王出招了！答對這題，魔王多扣 2 格血！' : '答對了才能擲骰子喔！');
    G.lock = App.readLock($('mn-read'), function () { return Array.prototype.slice.call(document.querySelectorAll('#mn-opts .qa')); }, q.text);
    if (App.store.autoSay) App.speakThen(q.say || App.plain(q.text), function () { if (G && G.lock) G.lock.unlock(); });
    $('mn-q').scrollTop = 0;
  }
  $('mn-say').onclick = function () { if (G && G.q) App.speakThen(G.q.say || App.plain(G.q.text), function () { if (G && G.lock) G.lock.unlock(); }); };
  $('mn-opts').addEventListener('click', function (e) {
    var b = e.target.closest('[data-o]'); if (!b || !G || G.phase !== 'ask') return;
    if (G.lock && G.lock.isLocked()) { App.speak('先把題目讀完喔'); return; }
    var q = G.q, i = +b.dataset.o, ok = q.options[i] === String(q.answer);
    document.querySelectorAll('#mn-opts .qa').forEach(function (x, j) { x.disabled = true; if (q.options[j] === String(q.answer)) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); });
    if (ok) {
      G.right++; G.coins += 10; SFX.good();
      hit(G.challenge ? 3 : 1, G.challenge ? '挑戰成功！' : '');
      G.challenge = false; hud();
      if (G.hp <= 0) return win();
      G.phase = 'roll';
      msg('答對了！<b>點骰子</b>，看看要走幾步！'); App.speak('答對了！點骰子！');
      $('mn-dice').disabled = false; $('mn-dice').classList.add('ready');
    } else {
      G.wrong++; G.wrongList.push(q); SFX.bad(); bossFx('laugh'); G.challenge = false;
      G.phase = 'wrong';
      msg('魔王在笑……看看正確答案，下一題加油！');
      $('mn-fb').innerHTML = '<p class="fb-ans">正確答案是 <b>' + fmt(String(q.answer)) + '</b></p>' + (q.hint ? '<p class="ex-why">' + esc(q.hint) + '</p>' : '') + (q.explain || '') +
        '<button class="big-btn" type="button" id="mn-next">我知道了，下一題 ▶</button>';
      $('mn-fb').hidden = false;
      App.speak('正確答案是' + App.plain(String(q.answer)));
      $('mn-next').onclick = function () { SFX.pick(); ask(); };
    }
  });

  /* ---------- 擲骰子、走路 ---------- */
  var FACES = ['⚀', '⚁', '⚂', '⚃'];
  $('mn-board').addEventListener('click', function (e) { if (e.target.closest('#mn-dice')) roll(); });
  function roll() {
    if (!G || G.phase !== 'roll') return;
    var self = $('mn-dice');
    G.phase = 'move'; self.disabled = true; self.classList.remove('ready');
    var n = 1 + Math.floor(Math.random() * 4), t = 0, die = $('mn-die');
    self.classList.add('rolling');
    var spin = setInterval(function () { die.textContent = FACES[Math.floor(Math.random() * 4)]; SFX.tick(); if (++t >= 8) {
      clearInterval(spin); self.classList.remove('rolling'); die.textContent = FACES[n - 1];
      msg('擲出 <b>' + n + '</b> 點！'); App.speak('擲出' + n + '點');
      setTimeout(function () { walk(n, land); }, 450);
    } }, 90);
  }
  function walk(n, done) {
    if (!G) return;
    if (n <= 0) return done();
    G.pos = (G.pos + 1) % CELLS; SFX.key();
    if (G.pos === 0) { G.laps++; G.coins += 50; hit(1, '繞一圈！'); msg('經過起點！+50 金幣，魔王 −1！'); hud(); if (G.hp <= 0) { placePawn(); return win(); } }
    var p = $('mn-pawn'); p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop');
    placePawn();
    setTimeout(function () { walk(n - 1, done); }, 330);
  }
  function land() {
    if (!G) return;
    var c = G.cells[G.pos];
    if (c.type === 'unit') {
      if (G.owned[G.pos]) { G.coins += 15; hud(); msg('這是你蓋的設施！收到門票 +15 金幣'); SFX.good(); return next(1300); }
      if (G.coins >= PRICE) return offerBuy(c);
      msg('「' + esc(c.unit.name) + '」還沒有設施。存到 ' + PRICE + ' 金幣就能蓋！'); return next(1500);
    }
    if (c.type === 'chest') { var g = 20 + 5 * Math.floor(Math.random() * 5); G.coins += g; hud(); SFX.win(); msg('🎁 打開寶箱：+' + g + ' 金幣！'); App.speak('打開寶箱，得到' + g + '金幣！'); return next(1500); }
    if (c.type === 'boss') { G.challenge = true; msg('👾 走到魔王的地盤了！下一題是挑戰題！'); App.speak('走到魔王的地盤了！下一題是挑戰題！'); bossFx('laugh'); return next(1600); }
    if (c.type === 'chance') {
      var r = Math.floor(Math.random() * 3);
      if (r === 0) { msg('❓ 機會：順風！再往前走 2 格！'); App.speak('順風！再往前走兩格！'); return setTimeout(function () { walk(2, land); }, 900); }
      if (r === 1) { hit(1, '小狐狸幫忙！'); msg('❓ 機會：小狐狸丟星星，魔王 −1！'); if (G.hp <= 0) return win(); return next(1500); }
      G.coins += 30; hud(); SFX.good(); msg('❓ 機會：撿到金幣 +30！'); return next(1400);
    }
    next(800); // 起點
  }
  function offerBuy(c) {
    G.phase = 'buy';
    msg('要花 <b>' + PRICE + '</b> 金幣，在「' + esc(c.unit.name) + '」蓋設施嗎？蓋好魔王 −2！' +
      '<span class="mn-buy"><button class="big-btn" type="button" id="mn-yes">🏠 蓋！</button><button class="big-btn ghost" type="button" id="mn-no">先不要</button></span>');
    App.speak('要花' + PRICE + '金幣蓋設施嗎？');
    $('mn-yes').onclick = function () {
      G.coins -= PRICE; G.owned[G.pos] = true; SFX.win(); drawBoard(); hud(); hit(2, '設施攻擊！');
      if (G.hp <= 0) return win();
      msg('蓋好了！設施發射彩帶，魔王 −2！'); next(1300);
    };
    $('mn-no').onclick = function () { SFX.pick(); next(200); };
  }
  function next(ms) { G.phase = 'wait'; setTimeout(function () { if (G && G.phase === 'wait') ask(); }, ms); }

  /* ---------- 結束 ---------- */
  function win() {
    G.phase = 'end'; $('mn-dice').disabled = true;
    var b = $('mn-boss'); if (b) b.classList.add('down');
    msg('魔王被打倒了！'); App.speak('魔王被打倒了！');
    setTimeout(finish, 1400);
  }
  function finish() {
    if (!G) return;
    var s = G.stage, tot = G.right + G.wrong, acc = tot ? G.right / tot : 0, stars = acc >= .85 ? 3 : acc >= .65 ? 2 : 1;
    var score = G.right * 10 + G.coins, r = App.saveResult(s.id, stars, score), seen = {};
    var title = stars === 3 ? '打倒魔王！太厲害了！' : stars === 2 ? '打倒魔王！很棒喔！' : '打倒魔王了！下次答對更多，拿更多星星！';
    var rv = G.wrongList.filter(function (q) { var k = q.review || q.text; if (seen[k]) return false; seen[k] = 1; return true; });
    rv = rv.length ? '<h3>這次答錯的題目</h3><ul>' + rv.map(function (q) { return '<li>' + fmt(q.review || q.text) + ' → <b>' + fmt(String(q.answer)) + '</b></li>'; }).join('') + '</ul>' : '';
    App.showEnd({
      stars: stars, title: title, scoreHTML: '答對 <b>' + G.right + '</b> / ' + tot + ' 題・金幣 <b>' + G.coins + '</b>・蓋了 <b>' + Object.keys(G.owned).length + '</b> 座設施', isRecord: r.isRecord,
      bestText: '這關最高紀錄：' + r.rec.best + ' 分', reviewHTML: rv,
      again: function () { App.countdown(function () { start(s); }); }, say: title
    });
    G = null;
  }

  function pause() {
    if (!G || G.phase === 'end') return;
    var s = G.stage;
    App.pause({ resume: function () {}, restart: function () { App.countdown(function () { start(s); }); }, quit: function () { G = null; } });
  }
  $('mn-pause').onclick = pause;
  $('help-mono').onclick = function () { if (G && G.phase !== 'end') App.replay({ title: '📖 遊戲說明', slides: SLIDES, onClose: function () {} }); };
  window.addEventListener('resize', function () { if (G) placePawn(); });
  if (/[?&]debug\b/.test(location.search)) window.__peekMono = function () { return G; };
})();
