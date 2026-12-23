/*
 * 👾 魔王大富翁（mode: 'mono'）：好幾個單元合起來的魔王關
 *
 * 玩法（照「經典環形大富翁」的規則，改成樂園的樣子）：
 *   整個畫面是大富翁棋盤，外圈 20 格，飼養員當棋子。點骰子擲 1～4 點，一格一格往前走。
 *   停下來的格子：
 *     單元格  畫面換成「答題模式」（整頁是題目、選項和手寫計算區），出那個單元的題目（js/monoq.js）。
 *             答對：+10 金幣、魔王 −1；還沒蓋設施又有 30 金幣 → 可以蓋（魔王 −2）；自己的設施 → 再收門票 +15
 *             答錯：看正確答案和說明。答完都回到棋盤。
 *     👾 魔王格：挑戰題，答對魔王 −3　🎁 寶箱 +20～40 金幣　❓ 機會（再走 2 格／魔王 −1／+30 金幣）
 *     🚩 經過起點：+50 金幣、魔王 −1
 *   魔王的血打到 0 就過關；星星看答對率（答對 85% 以上 3 顆、65% 以上 2 顆）。
 * 兩人競賽：🔴 貝貝、🔵 樂樂輪流擲骰子，魔王 24 格血；
 *   停在對手蓋的設施要先付門票給對手；魔王倒下時，打魔王比較多的人贏（一樣多就比金幣）。
 */
(function () {
  'use strict';
  var App = window.App, $ = App.$, esc = App.esc, fmt = App.fmt, SFX = App.SFX, MQ = window.MathQ.mono;
  var HP = 15, HP_VS = 24, PRICE = 30, CELLS = 20; // 兩人競賽魔王血比較多，每人大約答 12 題
  /* 外圈 20 格在 6×6 格子上的位置：從左下角往上，順時針繞一圈 */
  var RC = [];
  (function () { var r, c; for (r = 5; r >= 0; r--) RC.push([r, 0]); for (c = 1; c <= 5; c++) RC.push([0, c]); for (r = 1; r <= 5; r++) RC.push([r, 5]); for (c = 4; c >= 1; c--) RC.push([5, c]); })();
  var SPECIAL = { 0: 'start', 5: 'chest', 10: 'boss', 15: 'chance', 7: 'chance', 13: 'chest' };
  var LABEL = { start: '起點', chest: '寶箱', chance: '機會', boss: '魔王' };
  var G = null;
  var SLIDES = [
    { img: 'images/park/boss1.webp', text: '點骰子，飼養員會在棋盤上往前走幾格。', say: '點骰子，飼養員會在棋盤上往前走幾格。' },
    { img: 'images/park/boss1.webp', text: '走到單元格就要答題：先讀題目，可以在右邊的計算區寫一寫。答對了，魔王就少一格血！', say: '走到單元格就要答題。先讀題目，可以在計算區寫一寫。答對了，魔王就少一格血！' },
    { img: 'images/park/boss2.webp', text: '答對後可以用金幣蓋設施打魔王；寶箱、機會有驚喜！', say: '答對後可以用金幣蓋設施打魔王。寶箱和機會有驚喜！' },
    { img: 'images/park/boss2.webp', text: '把魔王的血打到 0 就過關！', say: '把魔王的血打到零就過關！' }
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
        box.innerHTML = '<div class="mn-modes"><button class="big-btn go-btn" type="button" data-vs="0">👤 一個人玩</button>' +
          '<button class="big-btn go-btn vs" type="button" data-vs="1">👥 兩人競賽</button></div>' +
          '<p class="mn-vs-tip">兩人競賽：🔴 貝貝和 🔵 樂樂輪流答題，誰打魔王打得多就贏！</p>';
        box.querySelectorAll('[data-vs]').forEach(function (b) {
          b.onclick = function () { var vs = b.dataset.vs === '1'; App.showScreen('mono'); App.countdown(function () { start(s, vs); }); };
        });
      }
    });
  }
  App.modes.mono = { open: open };

  /* 玩家：一個人玩用自己選的飼養員；兩人競賽固定 🔴 貝貝（女生，1 號）、🔵 樂樂（男生，2 號） */
  function newPlayer(who, k) { return { who: who, k: k, pos: 0, coins: 0, laps: 0, dmg: 0, right: 0, wrong: 0 }; }
  function start(s, vs) {
    var members = s.members, makers = {};
    members.forEach(function (u) { makers[u.id] = MQ.questionMaker(u); });
    var ps = vs ? [newPlayer('girl', 0), newPlayer('boy', 1)] : [newPlayer(App.keeperOf(), 0)];
    G = { stage: s, vs: !!vs, members: members, makers: makers, cells: cellsFor(members), players: ps, turn: 0, maxHp: vs ? HP_VS : HP, hp: vs ? HP_VS : HP, owned: {},
      right: 0, wrong: 0, wrongList: [], phase: 'wait', q: null };
    $('mn-title').textContent = s.name + (vs ? '・雙人' : '');
    $('mono').classList.toggle('vs', !!vs);
    showBoard(); drawBoard(); hud(); turnStart();
  }
  function cur() { return G.players[G.turn]; }
  function tag(p) { return G.vs ? '<span class="mn-tag p' + p.k + '">' + App.KEEPERS[p.who].name + '</span>' : ''; }
  function sayName(p) { return G.vs ? App.KEEPERS[p.who].name : ''; }

  /* ---------- 棋盤 ---------- */
  function house(player, marker) {
    var blue = player.who === 'boy';
    var label = marker ? (G.vs ? App.KEEPERS[player.who].name : '') + '已蓋設施' : '';
    return '<img class="' + (marker ? 'mn-own' : 'mn-build-icon') + '" src="images/park/house-' +
      (blue ? 'blue' : 'red') + '.webp" alt="' + esc(label) + '">';
  }
  function drawBoard() {
    var h = '';
    G.cells.forEach(function (c, i) {
      var rc = RC[i], st = 'grid-row:' + (rc[0] + 1) + ';grid-column:' + (rc[1] + 1);
      if (c.type === 'unit') {
        var z = zoneOf(c.unit), own = G.owned[i];
        h += '<div class="mn-cell unit' + (own != null ? ' owned o' + own : '') + '" data-i="' + i + '" style="' + st + '">' +
          (z ? '<img src="images/park/t' + z.animal.slice(1) + '.webp" alt="" onerror="this.remove()">' : '') +
          '<span class="mn-name">' + esc(c.unit.name) + '</span>' + (own != null ? house(G.players[own], true) : '') + '</div>';
      } else h += '<div class="mn-cell ' + c.type + '" data-i="' + i + '" style="' + st + '"><img src="images/park/board-' + c.type + '.webp" alt=""><span class="mn-name">' + LABEL[c.type] + '</span></div>';
    });
    h += '<div class="mn-center"><div class="mn-boss" id="mn-boss"><img src="images/park/' + (G.stage.id === 'boss2' ? 'boss2' : 'boss1') + '.webp" alt="魔王城堡"></div><div class="mn-hp"><i id="mn-hp"></i><span id="mn-life"></span></div>' +
      '<p class="mn-msg" id="mn-msg" aria-live="polite"></p><button class="mn-dice" id="mn-dice" type="button" disabled aria-label="擲骰子"><span id="mn-die" data-face="4" aria-hidden="true"></span></button></div>';
    G.players.forEach(function (p) { h += App.keeperImg(p.who, 'mn-pawn p' + p.k, 'id="mn-pawn' + p.k + '"'); });
    $('mn-board').innerHTML = h;
    placePawns();
  }
  function placePawns() {
    document.querySelectorAll('#mn-board .mn-cell.here').forEach(function (c) { c.classList.remove('here'); });
    G.players.forEach(function (p) {
      var cell = document.querySelector('#mn-board .mn-cell[data-i="' + p.pos + '"]'), pawn = $('mn-pawn' + p.k);
      if (!cell || !pawn) return;
      var both = G.vs && G.players[0].pos === G.players[1].pos, dx = both ? (p.k ? .26 : -.26) : 0; // 同一格：一左一右
      pawn.style.left = (cell.offsetLeft + cell.offsetWidth * (.5 + dx)) + 'px';
      pawn.style.top = (cell.offsetTop + cell.offsetHeight * .92) + 'px';
      pawn.classList.toggle('turn', G.vs && p === cur());
      if (p === cur()) cell.classList.add('here');
    });
  }
  function hud() {
    var p = cur();
    $('mn-coins').innerHTML = G.vs ? G.players.map(function (x) { return '<b class="mn-tag p' + x.k + '">' + x.coins + '</b>'; }).join('') : '<b>' + p.coins + '</b>';
    $('mn-prog').textContent = G.vs ? '打魔王 🔴' + G.players[0].dmg + '：' + G.players[1].dmg + ' 🔵' : '第 ' + (p.laps + 1) + ' 圈・答對 ' + G.right + ' 題';
    var hp = $('mn-hp'); if (hp) {
      $('mn-life').textContent = '魔王體力 ' + G.hp + ' / ' + G.maxHp;
      hp.style.width = Math.max(0, G.hp / G.maxHp * 100) + '%'; hp.classList.toggle('low', G.hp <= 3); }
  }
  function msg(t) { $('mn-msg').innerHTML = t; }
  function bossFx(cls) { var b = $('mn-boss'); if (!b) return; b.classList.remove('hurt', 'laugh'); void b.offsetWidth; b.classList.add(cls); }
  function hit(n, why) {
    var d = Math.min(n, G.hp); G.hp -= d; cur().dmg += d; bossFx('hurt'); hud();
    float('−' + n + (why ? ' ' + why : ''));
  }
  function float(t) {
    var c = document.querySelector('#mn-board .mn-center'); if (!c) return;
    var f = document.createElement('span'); f.className = 'mn-float'; f.textContent = t; c.appendChild(f);
    setTimeout(function () { f.remove(); }, 1300);
  }

  /* ---------- 兩個畫面：棋盤／答題 ---------- */
  function showBoard() { $('mono').classList.remove('asking'); setTimeout(placePawns, 0); }
  function showQ() { $('mono').classList.add('asking'); pad.fit(); $('mn-q').scrollTop = 0; }

  /* 每一輪：先擲骰子 */
  function turnStart() {
    if (!G) return;
    var p = cur();
    G.phase = 'roll'; showBoard(); placePawns(); hud();
    msg(tag(p) + '點<b>骰子</b>，看看要走幾步！');
    if (G.vs) App.speak('輪到' + sayName(p) + '，點骰子！');
    $('mn-dice').disabled = false; $('mn-dice').classList.add('ready');
  }

  /* ---------- 出題（答題模式） ---------- */
  function ask(u, kind) {
    if (!G) return;
    G.phase = 'ask'; G.kind = kind;
    var p = cur(), q = G.makers[u.id] && G.makers[u.id]();
    if (!q) { var other = G.members.filter(function (m) { return G.makers[m.id]; })[0]; q = G.makers[other.id](); }
    G.q = q;
    $('mn-dice').disabled = true; $('mn-dice').classList.remove('ready');
    $('mn-turn').innerHTML = G.vs ? tag(p) + ' 答題' : ''; $('mn-turn').hidden = !G.vs;
    $('mn-unit').textContent = (kind === 'boss' ? '👾 魔王挑戰題・' : '') + q.unit.name;
    $('mn-text').innerHTML = fmt(q.text) + (q.big ? '<span class="mn-big">' + esc(q.big) + '</span>' : '');
    $('mn-visual').innerHTML = q.visual || ''; $('mn-visual').hidden = !q.visual;
    $('mn-opts').innerHTML = q.options.map(function (o, i) { return '<button class="qa' + (q.cls === 'zh' ? ' zh' : '') + '" type="button" data-o="' + i + '">' + fmt(o) + '</button>'; }).join('');
    $('mn-fb').hidden = true; $('mn-fb').innerHTML = '';
    pad.clear(); showQ();
    G.lock = App.readLock($('mn-read'), function () { return Array.prototype.slice.call(document.querySelectorAll('#mn-opts .qa')); }, q.text);
    if (App.store.autoSay || G.vs) App.speakThen(q.say || App.plain(q.text), function () { if (G && G.lock) G.lock.unlock(); });
  }
  $('mn-say').onclick = function () { if (G && G.q) App.speakThen(G.q.say || App.plain(G.q.text), function () { if (G && G.lock) G.lock.unlock(); }); };
  $('mn-opts').addEventListener('click', function (e) {
    var b = e.target.closest('[data-o]'); if (!b || !G || G.phase !== 'ask') return;
    if (G.lock && G.lock.isLocked()) { App.speak('先把題目讀完喔'); return; }
    var p = cur(), q = G.q, i = +b.dataset.o, ok = q.options[i] === String(q.answer), boss = G.kind === 'boss';
    document.querySelectorAll('#mn-opts .qa').forEach(function (x, j) { x.disabled = true; if (q.options[j] === String(q.answer)) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); });
    if (ok) {
      G.right++; p.right++; p.coins += 10; SFX.good(); G.phase = 'right'; App.figReveal($('mn-visual'), q.answer);
      $('mn-fb').innerHTML = '<p class="fb-ans good">答對了！+10 金幣，' + (boss ? '魔王 −3！' : '魔王 −1！') + '</p>';
      $('mn-fb').hidden = false; App.speak('答對了！');
      setTimeout(function () {
        if (!G) return;
        showBoard(); hit(boss ? 3 : 1, boss ? '挑戰成功！' : ''); hud();
        if (G.hp <= 0) return win();
        afterRight(boss);
      }, 1300);
    } else {
      G.wrong++; p.wrong++; G.wrongList.push(q); SFX.bad(); bossFx('laugh');
      G.phase = 'wrong';
      $('mn-fb').innerHTML = '<p class="fb-ans">正確答案是 <b>' + fmt(String(q.answer)) + '</b></p>' + (q.hint ? '<p class="ex-why">' + esc(q.hint) + '</p>' : '') + (q.explain || '') +
        '<button class="big-btn" type="button" id="mn-next">我知道了，回到棋盤 ▶</button>';
      $('mn-fb').hidden = false;
      App.speak('正確答案是' + App.plain(String(q.answer)));
      $('mn-next').onclick = function () {
        SFX.pick(); showBoard();
        msg(tag(p) + '魔王在笑……' + (G.vs ? '換對手了！' : '下一輪加油！')); endTurn(900);
      };
    }
  });
  /* 答對之後：在棋盤上處理這一格（蓋設施／自己的設施收門票） */
  function afterRight(boss) {
    var p = cur(), c = G.cells[p.pos], own = G.owned[p.pos];
    if (boss || c.type !== 'unit') { msg(tag(p) + '挑戰成功！魔王 −3！'); return endTurn(1400); }
    if (own === p.k) { p.coins += 15; hud(); msg(tag(p) + '答對了！這是你蓋的設施，再收門票 +15 金幣'); return endTurn(1500); }
    if (own == null && p.coins >= PRICE) return offerBuy(c);
    msg(tag(p) + '答對了！魔王 −1' + (own == null ? '。存到 ' + PRICE + ' 金幣就能在這裡蓋設施！' : '')); endTurn(1500);
  }

  /* ---------- 擲骰子、走路 ---------- */
  $('mn-board').addEventListener('click', function (e) { if (e.target.closest('#mn-dice')) roll(); });
  function roll() {
    if (!G || G.phase !== 'roll') return;
    var self = $('mn-dice');
    G.phase = 'move'; self.disabled = true; self.classList.remove('ready');
    var n = 1 + Math.floor(Math.random() * 4), t = 0, die = $('mn-die');
    self.classList.add('rolling');
    var spin = setInterval(function () { die.dataset.face = 1 + Math.floor(Math.random() * 4); SFX.tick(); if (++t >= 8) {
      clearInterval(spin); if (!G) return; self.classList.remove('rolling'); die.dataset.face = n;
      msg(tag(cur()) + '擲出 <b>' + n + '</b> 點！'); App.speak('擲出' + n + '點');
      setTimeout(function () { walk(n, land); }, 450);
    } }, 90);
  }
  function walk(n, done) {
    if (!G) return;
    if (n <= 0) return done();
    var p = cur();
    p.pos = (p.pos + 1) % CELLS; SFX.key();
    if (p.pos === 0) { p.laps++; p.coins += 50; hit(1, '繞一圈！'); msg(tag(p) + '經過起點！+50 金幣，魔王 −1！'); hud(); if (G.hp <= 0) { placePawns(); return win(); } }
    var pw = $('mn-pawn' + p.k); pw.classList.remove('hop'); void pw.offsetWidth; pw.classList.add('hop');
    placePawns();
    setTimeout(function () { walk(n - 1, done); }, 330);
  }
  function land() {
    if (!G) return;
    var p = cur(), c = G.cells[p.pos], own = G.owned[p.pos];
    if (c.type === 'unit') {
      if (own != null && own !== p.k) { // 兩人競賽：停在對手的設施，先付門票給對手，再答題
        var o = G.players[own], pay = Math.min(15, p.coins); p.coins -= pay; o.coins += pay; hud();
        msg(tag(p) + '這是' + tag(o) + '蓋的設施！付門票 ' + pay + ' 金幣，再答題'); App.speak('付門票給對手');
        return later(1500, function () { ask(c.unit, 'unit'); });
      }
      msg(tag(p) + '走到「' + esc(c.unit.name) + '」，答題時間！'); App.speak('答題時間！');
      return later(900, function () { ask(c.unit, 'unit'); });
    }
    if (c.type === 'chest') { var g = 20 + 5 * Math.floor(Math.random() * 5); p.coins += g; hud(); SFX.win(); msg(tag(p) + '🎁 打開寶箱：+' + g + ' 金幣！'); App.speak('打開寶箱，得到' + g + '金幣！'); return endTurn(1600); }
    if (c.type === 'boss') {
      msg(tag(p) + '👾 走到魔王的地盤了！挑戰題，答對魔王 −3！'); App.speak('走到魔王的地盤了！挑戰題！'); bossFx('laugh');
      return later(1500, function () { ask(G.members[Math.floor(Math.random() * G.members.length)], 'boss'); });
    }
    if (c.type === 'chance') {
      var r = Math.floor(Math.random() * 3);
      if (r === 0) { msg(tag(p) + '❓ 機會：順風！再往前走 2 格！'); App.speak('順風！再往前走兩格！'); return later(900, function () { walk(2, land); }); }
      if (r === 1) { hit(1, '小狐狸幫忙！'); msg(tag(p) + '❓ 機會：小狐狸丟星星，魔王 −1！'); if (G.hp <= 0) return win(); return endTurn(1600); }
      p.coins += 30; hud(); SFX.good(); msg(tag(p) + '❓ 機會：撿到金幣 +30！'); return endTurn(1500);
    }
    msg(tag(p) + '停在起點，休息一下！'); endTurn(1000); // 起點
  }
  function later(ms, fn) { G.phase = 'wait'; var g = G; setTimeout(function () { if (G === g) fn(); }, ms); }
  function offerBuy(c) {
    var p = cur();
    G.phase = 'buy';
    msg(tag(p) + '要花 <b>' + PRICE + '</b> 金幣，在「' + esc(c.unit.name) + '」蓋設施嗎？蓋好魔王 −2！' +
      '<span class="mn-buy"><button class="big-btn" type="button" id="mn-yes">' + house(p, false) + '蓋！</button><button class="big-btn ghost" type="button" id="mn-no">先不要</button></span>');
    App.speak('要花' + PRICE + '金幣蓋設施嗎？');
    $('mn-yes').onclick = function () {
      if (G.phase !== 'buy') return;
      p.coins -= PRICE; G.owned[p.pos] = p.k; SFX.win(); drawBoard(); hud(); hit(2, '設施攻擊！');
      if (G.hp <= 0) return win();
      msg(tag(p) + '蓋好了！設施發射彩帶，魔王 −2！'); endTurn(1300);
    };
    $('mn-no').onclick = function () { if (G.phase !== 'buy') return; SFX.pick(); endTurn(200); };
  }
  /* 這一輪結束：一個人玩就再擲一次；兩人競賽換對手 */
  function endTurn(ms) {
    G.phase = 'wait'; var g = G;
    setTimeout(function () { if (G !== g || G.phase !== 'wait') return; if (G.vs) G.turn = 1 - G.turn; turnStart(); }, ms);
  }

  /* ---------- 結束 ---------- */
  function win() {
    G.phase = 'end'; $('mn-dice').disabled = true; showBoard();
    var b = $('mn-boss'); if (b) b.classList.add('down');
    msg('魔王被打倒了！'); App.speak('魔王被打倒了！');
    setTimeout(finish, 1400);
  }
  function finish() {
    if (!G) return;
    var s = G.stage, vs = G.vs, tot = G.right + G.wrong, acc = tot ? G.right / tot : 0, stars = acc >= .85 ? 3 : acc >= .65 ? 2 : 1;
    var coins = G.players.reduce(function (t, p) { return t + p.coins; }, 0), score = G.right * 10 + coins, r = App.saveResult(s.id, stars, score), seen = {};
    var title = stars === 3 ? '打倒魔王！太厲害了！' : stars === 2 ? '打倒魔王！很棒喔！' : '打倒魔王了！下次答對更多，拿更多星星！';
    var A = G.players[0], B = G.players[1], winner = null, scoreHTML;
    if (vs) {
      winner = A.dmg !== B.dmg ? (A.dmg > B.dmg ? A : B) : A.coins !== B.coins ? (A.coins > B.coins ? A : B) : null;
      title = winner ? (winner.k ? '🔵 ' : '🔴 ') + App.KEEPERS[winner.who].name + '贏了！' : '平手！兩個人一樣厲害！';
      scoreHTML = G.players.map(function (p) { return '<span class="mn-res p' + p.k + '">' + App.KEEPERS[p.who].name + '：打魔王 <b>' + p.dmg + '</b>・答對 ' + p.right + ' / ' + (p.right + p.wrong) + '・金幣 ' + p.coins + '</span>'; }).join('');
    } else scoreHTML = '答對 <b>' + G.right + '</b> / ' + tot + ' 題・金幣 <b>' + A.coins + '</b>・蓋了 <b>' + Object.keys(G.owned).length + '</b> 座設施';
    var rv = G.wrongList.filter(function (q) { var k = (q.review || q.text) + (q.big || ''); if (seen[k]) return false; seen[k] = 1; return true; });
    rv = rv.length ? '<h3>這次答錯的題目</h3><ul>' + rv.map(function (q) { return '<li>' + fmt(q.review || q.text) + (q.big ? '　' + esc(q.big) : '') + ' → <b>' + fmt(String(q.answer)) + '</b></li>'; }).join('') + '</ul>' : '';
    App.showEnd({
      stars: stars, title: title, scoreHTML: scoreHTML, isRecord: r.isRecord,
      bestText: '這關最高紀錄：' + r.rec.best + ' 分', reviewHTML: rv,
      again: function () { App.countdown(function () { start(s, vs); }); }, say: title.replace(/🔴|🔵/g, '')
    });
    G = null;
  }

  function pause() {
    if (!G || G.phase === 'end') return;
    var s = G.stage;
    var vs = G.vs;
    App.pause({ resume: function () {}, restart: function () { G = null; App.countdown(function () { start(s, vs); }); }, quit: function () { G = null; } });
  }
  /* ---------- 答題模式的手寫計算區 ---------- */
  var pad = (function () {
    var cv = $('mn-pad-cv'), ctx = cv.getContext('2d'), tool = 'pen', drawing = false, last = null;
    function fit() {
      var dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      if (!w || (cv.width === Math.round(w * dpr) && cv.height === Math.round(h * dpr))) return;
      var keep = cv.width ? cv.toDataURL() : null;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (keep) { var im = new Image(); im.onload = function () { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(im, 0, 0); ctx.restore(); }; im.src = keep; }
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function style() { ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'; ctx.strokeStyle = ctx.fillStyle = '#1F3E6B'; ctx.lineWidth = tool === 'eraser' ? 30 : 4; }
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); fit(); drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); style(); ctx.beginPath(); ctx.arc(last[0], last[1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); });
    cv.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); style(); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p; });
    ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { drawing = false; }); });
    function clear() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); }
    document.querySelectorAll('[data-mtool]').forEach(function (b) {
      b.onclick = function () { tool = b.dataset.mtool; document.querySelectorAll('[data-mtool]').forEach(function (x) { x.classList.toggle('on', x === b); }); };
    });
    $('mn-pad-clear').onclick = clear;
    window.addEventListener('resize', function () { if ($('mono').classList.contains('asking')) fit(); });
    return { fit: function () { setTimeout(fit, 0); }, clear: clear };
  })();

  $('mn-pause').onclick = pause;
  $('help-mono').onclick = function () { if (G && G.phase !== 'end') App.replay({ title: '📖 遊戲說明', slides: SLIDES, onClose: function () {} }); };
  window.addEventListener('resize', function () { if (G) placePawns(); });
  if (/[?&]debug\b/.test(location.search)) window.__peekMono = function () { return G; };
})();
