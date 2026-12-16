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
 * 兩人競賽：🔴 女生飼養員、🔵 男生飼養員輪流（答錯或走完就換人），魔王 24 格血；
 *   停在對手蓋的設施要付門票給對手；魔王倒下時，打魔王比較多的人贏（一樣多就比金幣）。
 */
(function () {
  'use strict';
  var App = window.App, $ = App.$, esc = App.esc, fmt = App.fmt, SFX = App.SFX, MQ = window.MathQ.mono;
  var HP = 15, HP_VS = 24, PRICE = 30, CELLS = 20; // 兩人競賽魔王血比較多，每人大約答 12 題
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
        box.innerHTML = '<div class="mn-modes"><button class="big-btn go-btn" type="button" data-vs="0">👤 一個人玩</button>' +
          '<button class="big-btn go-btn vs" type="button" data-vs="1">👥 兩人競賽</button></div>' +
          '<p class="mn-vs-tip">兩人競賽：🔴 女生飼養員和 🔵 男生飼養員輪流答題，誰打魔王打得多就贏！</p>';
        box.querySelectorAll('[data-vs]').forEach(function (b) {
          b.onclick = function () { var vs = b.dataset.vs === '1'; App.showScreen('mono'); App.countdown(function () { start(s, vs); }); };
        });
      }
    });
  }
  App.modes.mono = { open: open };

  /* 玩家：一個人玩用自己選的飼養員；兩人競賽固定 🔴 女生（1 號）、🔵 男生（2 號） */
  function newPlayer(who, k) { return { who: who, k: k, pos: 0, coins: 0, laps: 0, dmg: 0, right: 0, wrong: 0, challenge: false }; }
  function start(s, vs) {
    var members = s.members, makers = {};
    members.forEach(function (u) { makers[u.id] = MQ.questionMaker(u); });
    var ps = vs ? [newPlayer('girl', 0), newPlayer('boy', 1)] : [newPlayer(App.keeperOf(), 0)];
    G = { stage: s, vs: !!vs, members: members, makers: makers, cells: cellsFor(members), players: ps, turn: 0, maxHp: vs ? HP_VS : HP, hp: vs ? HP_VS : HP, owned: {},
      asked: 0, right: 0, wrong: 0, wrongList: [], phase: 'ask', q: null };
    G.mode = vs ? 'vs' : 'solo';
    $('mn-title').textContent = s.name + (vs ? ' 👥' : '');
    $('mono').classList.toggle('vs', !!vs);
    drawBoard(); hud(); ask();
  }
  function cur() { return G.players[G.turn]; }
  function tag(p) { return G.vs ? '<span class="mn-tag p' + p.k + '">' + (p.k ? '🔵' : '🔴') + ' ' + App.KEEPERS[p.who].name + '</span>' : ''; }
  function sayName(p) { return G.vs ? App.KEEPERS[p.who].name : ''; }

  /* ---------- 棋盤 ---------- */
  function drawBoard() {
    var h = '';
    G.cells.forEach(function (c, i) {
      var rc = RC[i], st = 'grid-row:' + (rc[0] + 1) + ';grid-column:' + (rc[1] + 1);
      if (c.type === 'unit') {
        var z = zoneOf(c.unit), own = G.owned[i];
        h += '<div class="mn-cell unit' + (own != null ? ' owned o' + own : '') + '" data-i="' + i + '" style="' + st + '">' +
          (z ? '<img src="images/park/t' + z.animal.slice(1) + '.webp" alt="" onerror="this.remove()">' : '') +
          '<span class="mn-name">' + esc(c.unit.name) + '</span>' + (own != null ? '<span class="mn-own">' + (G.vs ? (own ? '🔵' : '🔴') : '') + '🏠</span>' : '') + '</div>';
      } else h += '<div class="mn-cell ' + c.type + '" data-i="' + i + '" style="' + st + '"><span class="mn-ic">' + ICON[c.type] + '</span><span class="mn-name">' + LABEL[c.type] + '</span></div>';
    });
    h += '<div class="mn-center"><div class="mn-boss" id="mn-boss">' + bossSVG() + '</div><div class="mn-hp"><i id="mn-hp"></i></div>' +
      '<p class="mn-msg" id="mn-msg" aria-live="polite"></p><button class="mn-dice" id="mn-dice" type="button" disabled aria-label="擲骰子"><span id="mn-die">🎲</span></button></div>';
    G.players.forEach(function (p) { h += App.keeperImg(p.who, 'mn-pawn p' + p.k, 'id="mn-pawn' + p.k + '"'); });
    $('mn-board').innerHTML = h;
    placePawns();
  }
  function bossSVG() {
    return '<svg viewBox="0 0 120 120"><g stroke="#6A4FA8" stroke-width="3.5" stroke-linejoin="round"><path d="M34 38 L26 12 L48 30 Z M86 38 L94 12 L72 30 Z" fill="#FFE9A8"/>' +
      '<path d="M60 24 C96 24 110 54 108 82 C106 102 92 112 60 112 C28 112 14 102 12 82 C10 54 24 24 60 24 Z" fill="#9B7BD4"/></g>' +
      '<path d="M40 30 L46 14 L56 26 L60 10 L64 26 L74 14 L80 30 Z" fill="#FFC93C" stroke="#B8860B" stroke-width="2.5"/>' +
      '<g class="bf-n"><circle cx="44" cy="62" r="11" fill="#fff"/><circle cx="76" cy="62" r="11" fill="#fff"/><circle cx="47" cy="64" r="5.5" fill="#2B2A28"/><circle cx="73" cy="64" r="5.5" fill="#2B2A28"/>' +
      '<path d="M44 88 Q60 98 76 88" stroke="#2B2A28" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M52 90 l3 6 l4 -5 l4 5 l3 -6" fill="#fff" stroke="#2B2A28" stroke-width="1.6"/></g>' +
      '<g class="bf-h"><path d="M34 58 l16 8 M34 70 l16 -8 M86 58 l-16 8 M86 70 l-16 -8" stroke="#2B2A28" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="92" rx="9" ry="7" fill="#2B2A28"/></g></svg>';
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
    $('mn-coins').innerHTML = G.vs ? G.players.map(function (x) { return (x.k ? '🔵' : '🔴') + ' <b>' + x.coins + '</b>'; }).join('　') : '🪙 <b>' + p.coins + '</b>';
    $('mn-prog').textContent = G.vs ? '打魔王 🔴' + G.players[0].dmg + '：' + G.players[1].dmg + ' 🔵' : '第 ' + (p.laps + 1) + ' 圈・答對 ' + G.right + ' 題';
    var hp = $('mn-hp'); if (hp) { hp.style.width = Math.max(0, G.hp / G.maxHp * 100) + '%'; hp.classList.toggle('low', G.hp <= 3); }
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

  /* ---------- 出題 ---------- */
  function ask() {
    if (!G) return;
    G.phase = 'ask';
    var p = cur(), c = G.cells[p.pos], u = c.type === 'unit' ? c.unit : G.members[Math.floor(Math.random() * G.members.length)];
    var q = G.makers[u.id] && G.makers[u.id]();
    if (!q) { var other = G.members.filter(function (m) { return G.makers[m.id]; })[0]; q = G.makers[other.id](); }
    G.q = q; G.asked++;
    $('mn-dice').disabled = true; $('mn-dice').classList.remove('ready');
    $('mn-turn').innerHTML = G.vs ? tag(p) + ' 的回合' : ''; $('mn-turn').hidden = !G.vs;
    $('mn-unit').textContent = (p.challenge ? '👾 挑戰題・' : '') + q.unit.name;
    $('mn-text').innerHTML = fmt(q.text);
    $('mn-visual').innerHTML = q.visual || ''; $('mn-visual').hidden = !q.visual;
    $('mn-opts').innerHTML = q.options.map(function (o, i) { return '<button class="qa' + (q.cls === 'zh' ? ' zh' : '') + '" type="button" data-o="' + i + '">' + fmt(o) + '</button>'; }).join('');
    $('mn-fb').hidden = true; $('mn-fb').innerHTML = '';
    msg(tag(p) + (p.challenge ? '魔王出招了！答對這題，魔王多扣 2 格血！' : '答對了才能擲骰子喔！'));
    placePawns(); hud();
    G.lock = App.readLock($('mn-read'), function () { return Array.prototype.slice.call(document.querySelectorAll('#mn-opts .qa')); }, q.text);
    var say = (G.vs ? '輪到' + sayName(p) + '。' : '') + (q.say || App.plain(q.text));
    if (App.store.autoSay || G.vs) App.speakThen(say, function () { if (G && G.lock) G.lock.unlock(); });
    $('mn-q').scrollTop = 0;
  }
  $('mn-say').onclick = function () { if (G && G.q) App.speakThen(G.q.say || App.plain(G.q.text), function () { if (G && G.lock) G.lock.unlock(); }); };
  $('mn-opts').addEventListener('click', function (e) {
    var b = e.target.closest('[data-o]'); if (!b || !G || G.phase !== 'ask') return;
    if (G.lock && G.lock.isLocked()) { App.speak('先把題目讀完喔'); return; }
    var p = cur(), q = G.q, i = +b.dataset.o, ok = q.options[i] === String(q.answer);
    document.querySelectorAll('#mn-opts .qa').forEach(function (x, j) { x.disabled = true; if (q.options[j] === String(q.answer)) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); });
    if (ok) {
      G.right++; p.right++; p.coins += 10; SFX.good();
      hit(p.challenge ? 3 : 1, p.challenge ? '挑戰成功！' : '');
      p.challenge = false; hud();
      if (G.hp <= 0) return win();
      G.phase = 'roll';
      msg(tag(p) + '答對了！<b>點骰子</b>，看看要走幾步！'); App.speak('答對了！點骰子！');
      $('mn-dice').disabled = false; $('mn-dice').classList.add('ready');
    } else {
      G.wrong++; p.wrong++; G.wrongList.push(q); SFX.bad(); bossFx('laugh'); p.challenge = false;
      G.phase = 'wrong';
      msg(tag(p) + '魔王在笑……看看正確答案' + (G.vs ? '，換對手了！' : '，下一題加油！'));
      $('mn-fb').innerHTML = '<p class="fb-ans">正確答案是 <b>' + fmt(String(q.answer)) + '</b></p>' + (q.hint ? '<p class="ex-why">' + esc(q.hint) + '</p>' : '') + (q.explain || '') +
        '<button class="big-btn" type="button" id="mn-next">' + (G.vs ? '我知道了，換對手 ▶' : '我知道了，下一題 ▶') + '</button>';
      $('mn-fb').hidden = false;
      App.speak('正確答案是' + App.plain(String(q.answer)));
      $('mn-next').onclick = function () { SFX.pick(); endTurn(0); };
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
      if (own === p.k) { p.coins += 15; hud(); msg(tag(p) + '這是你蓋的設施！收到門票 +15 金幣'); SFX.good(); return endTurn(1300); }
      if (own != null) { // 兩人競賽：停在對手的設施，付門票給對手
        var o = G.players[own], pay = Math.min(15, p.coins); p.coins -= pay; o.coins += pay; hud();
        msg(tag(p) + '這是' + tag(o) + '蓋的設施！付門票 ' + pay + ' 金幣給對手'); App.speak('付門票給對手'); return endTurn(1700);
      }
      if (p.coins >= PRICE) return offerBuy(c);
      msg(tag(p) + '「' + esc(c.unit.name) + '」還沒有設施。存到 ' + PRICE + ' 金幣就能蓋！'); return endTurn(1500);
    }
    if (c.type === 'chest') { var g = 20 + 5 * Math.floor(Math.random() * 5); p.coins += g; hud(); SFX.win(); msg(tag(p) + '🎁 打開寶箱：+' + g + ' 金幣！'); App.speak('打開寶箱，得到' + g + '金幣！'); return endTurn(1500); }
    if (c.type === 'boss') { p.challenge = true; msg(tag(p) + '👾 走到魔王的地盤了！下一題是挑戰題！'); App.speak('走到魔王的地盤了！下一題是挑戰題！'); bossFx('laugh'); return endTurn(1600); }
    if (c.type === 'chance') {
      var r = Math.floor(Math.random() * 3);
      if (r === 0) { msg(tag(p) + '❓ 機會：順風！再往前走 2 格！'); App.speak('順風！再往前走兩格！'); return setTimeout(function () { walk(2, land); }, 900); }
      if (r === 1) { hit(1, '小狐狸幫忙！'); msg(tag(p) + '❓ 機會：小狐狸丟星星，魔王 −1！'); if (G.hp <= 0) return win(); return endTurn(1500); }
      p.coins += 30; hud(); SFX.good(); msg(tag(p) + '❓ 機會：撿到金幣 +30！'); return endTurn(1400);
    }
    endTurn(800); // 起點
  }
  function offerBuy(c) {
    var p = cur();
    G.phase = 'buy';
    msg(tag(p) + '要花 <b>' + PRICE + '</b> 金幣，在「' + esc(c.unit.name) + '」蓋設施嗎？蓋好魔王 −2！' +
      '<span class="mn-buy"><button class="big-btn" type="button" id="mn-yes">🏠 蓋！</button><button class="big-btn ghost" type="button" id="mn-no">先不要</button></span>');
    App.speak('要花' + PRICE + '金幣蓋設施嗎？');
    $('mn-yes').onclick = function () {
      p.coins -= PRICE; G.owned[p.pos] = p.k; SFX.win(); drawBoard(); hud(); hit(2, '設施攻擊！');
      if (G.hp <= 0) return win();
      msg(tag(p) + '蓋好了！設施發射彩帶，魔王 −2！'); endTurn(1300);
    };
    $('mn-no').onclick = function () { SFX.pick(); endTurn(200); };
  }
  /* 這一輪結束：一個人玩就出下一題；兩人競賽換對手 */
  function endTurn(ms) {
    G.phase = 'wait';
    setTimeout(function () { if (!G || G.phase !== 'wait') return; if (G.vs) G.turn = 1 - G.turn; ask(); }, ms);
  }

  /* ---------- 結束 ---------- */
  function win() {
    G.phase = 'end'; $('mn-dice').disabled = true;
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
      scoreHTML = G.players.map(function (p) { return '<span class="mn-res p' + p.k + '">' + (p.k ? '🔵' : '🔴') + ' ' + App.KEEPERS[p.who].name + '：打魔王 <b>' + p.dmg + '</b>・答對 ' + p.right + ' / ' + (p.right + p.wrong) + '・金幣 ' + p.coins + '</span>'; }).join('');
    } else scoreHTML = '答對 <b>' + G.right + '</b> / ' + tot + ' 題・金幣 <b>' + A.coins + '</b>・蓋了 <b>' + Object.keys(G.owned).length + '</b> 座設施';
    var rv = G.wrongList.filter(function (q) { var k = q.review || q.text; if (seen[k]) return false; seen[k] = 1; return true; });
    rv = rv.length ? '<h3>這次答錯的題目</h3><ul>' + rv.map(function (q) { return '<li>' + fmt(q.review || q.text) + ' → <b>' + fmt(String(q.answer)) + '</b></li>'; }).join('') + '</ul>' : '';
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
    App.pause({ resume: function () {}, restart: function () { App.countdown(function () { start(s, vs); }); }, quit: function () { G = null; } });
  }
  $('mn-pause').onclick = pause;
  $('help-mono').onclick = function () { if (G && G.phase !== 'end') App.replay({ title: '📖 遊戲說明', slides: SLIDES, onClose: function () {} }); };
  window.addEventListener('resize', function () { if (G) placePawns(); });
  if (/[?&]debug\b/.test(location.search)) window.__peekMono = function () { return G; };
})();
