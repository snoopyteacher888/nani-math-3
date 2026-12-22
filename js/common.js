/*
 * 共用：紀錄、念出來、音效、關卡地圖、通用對話框（準備、暫停、結算）
 * 每種遊戲（跑酷 run、限時挑戰 timed、小偵探 spot）在自己的檔案裡註冊到 App.modes。
 */
(function () {
  'use strict';

  /* 年級：學習樂園的五、六年級數學還沒有課本單元，先用 ?grade=5 / ?grade=6 打開「只有九九乘法」的版本（自己的紀錄、預設不加注音） */
  var GRADE = (/[?&]grade=([3456])\b/.exec(location.search) || [])[1] || window.SITE_GRADE || '3'; // 每個網站的 js/site.js 設定年級
  /* 上／下學期只開一個（老師要求：學生會故意點另一個學期）。
     老師在 ⚙️ →「老師設定」選；沒選就照日期：2～7 月下學期，其他月份上學期。
     存在 localStorage 的 sedu:mathSem（四個數學網站和首頁是同一個網域，一起生效）。 */
  function openSem() {
    try { var v = localStorage.getItem('sedu:mathSem'); if (v === '1' || v === '2') return v; } catch (e) {}
    var m = new Date().getMonth() + 1; return m >= 2 && m <= 7 ? '2' : '1';
  }
  var SEM = openSem(), askSem = (/[?&]sem=([12])\b/.exec(location.search) || [])[1] || '1';
  if (askSem !== SEM) { // 網址指到關閉的學期：改成開放的學期
    try { var q0 = new URLSearchParams(location.search); if (SEM === '2') q0.set('sem', '2'); else q0.delete('sem'); var qs0 = q0.toString(); history.replaceState(null, '', location.pathname + (qs0 ? '?' + qs0 : '') + location.hash); } catch (e) {}
  }
  var WKEY = GRADE + (SEM === '2' ? 'b' : '');
  var UNITS = SEM === '2' ? window.MathQ['G' + GRADE + 'B'] : GRADE === '4' ? window.MathQ.G4 : GRADE === '5' ? window.MathQ.G5 : GRADE === '6' ? window.MathQ.G6 : window.MathQ.UNITS; // 四、五、六年級：翰林版
  /* 每個單元都有一關「應用題」（題庫 js/wordq.js、玩法 js/word.js）：連做 3 題，糧食更多 */
  var WBANK = ((window.MathQ || {}).WORD || {})[WKEY] || {};
  UNITS.forEach(function (u) {
    if (u.boss || !WBANK[String(u.id)] || u.stages.some(function (s) { return s.mode === 'word'; })) return;
    u.stages.push({ id: u.id + '-w', mode: 'word', label: '應用題', food: 2, n: 3, name: '應用題挑戰', desc: '讀懂題目、一步一步算，連做 3 題。糧食更多！' });
  });
  var STAGES = {};
  UNITS.forEach(function (u) { u.stages.forEach(function (s) { s.unit = u; s.mode = s.mode || 'run'; STAGES[s.id] = s; }); });

  /* ---------- 紀錄（只存在這台裝置的瀏覽器） ---------- */
  var KEY = GRADE === '3' ? 'nani-math-3:v1' : 'math-g' + GRADE + ':v1';
  if (SEM === '2') KEY += ':s2';
  var store = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  store.stages = store.stages || {};
  store.park = store.park || window.ParkCore.blank(); // 樂園：每一區的糧食和飽足度（js/parkcore.js）
  if (store.sound === undefined) store.sound = true;
  if (store.zhuyin === undefined) store.zhuyin = GRADE === '3'; // 三年級預設加注音；四、五、六年級不用
  if ((store.v || 1) < 2) { // 第 2、3 單元從跑酷改成計時挑戰／小偵探，舊的分數意思不一樣了，清掉
    ['2-1', '2-2', '3-1', '3-2'].forEach(function (id) { delete store.stages[id]; });
    store.v = 2;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 無痕模式等：不存 */ } }

  /* 飼養員角色：學生自己選女生（貝貝）或男生（樂樂）。圖片 src 先找 .webp（正式畫好的），沒有就用 fb（暫代圖） */
  var KEEPERS = {
    girl: { name: '貝貝', src: 'images/keeper.webp' },
    boy: { name: '樂樂', src: 'images/keeper-boy.webp', fb: 'images/keeper-boy.svg' }
  };
  function keeperOf() { return KEEPERS[store.keeper] ? store.keeper : 'girl'; }
  function setKeeper(who) { if (KEEPERS[who]) { store.keeper = who; save(); syncKeeper(); } }
  function keeperImg(who, cls, attrs) {
    var k = KEEPERS[who] || KEEPERS.girl;
    return '<img class="' + (cls || '') + '" src="' + k.src + '" alt="" draggable="false" ' + (attrs || '') +
      (k.fb ? ' onerror="this.onerror=null;this.src=\'' + k.fb + '\'"' : '') + '>';
  }
  /* 把畫面上所有「目前飼養員」的圖換成選好的那一位 */
  function syncKeeper() {
    var k = KEEPERS[keeperOf()];
    document.querySelectorAll('img[data-keeper]').forEach(function (im) {
      if (im.getAttribute('src') === k.src) return;
      im.onerror = k.fb ? function () { im.onerror = null; im.src = k.fb; } : null;
      im.src = k.src;
    });
    document.querySelectorAll('[data-pick-keeper]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.pickKeeper === keeperOf() ? 'true' : 'false'); });
    document.querySelectorAll('[data-keeper-name]').forEach(function (n) { n.textContent = k.name; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-pick-keeper]'); if (!b) return;
    setKeeper(b.dataset.pickKeeper); if (App.SFX) App.SFX.pick();
  });

  /* 記錄一局的結果；回傳 { rec, isRecord } */
  function saveResult(id, stars, score) {
    var rec = store.stages[id] || {}, isRecord = score > (rec.best || 0);
    rec.stars = Math.max(rec.stars || 0, stars);
    rec.best = Math.max(rec.best || 0, score);
    rec.plays = (rec.plays || 0) + 1;
    // 樂園：拿到幾顆星就得到那一區幾份糧食
    var zid = window.ParkCore.zoneOfStage(id, STAGES), got = zid && stars > 0 ? stars * ((STAGES[id] && STAGES[id].food) || 1) : 0, unit = STAGES[id] && STAGES[id].unit;
    if (unit && unit.boss) { // 魔王大富翁：合併的每個單元都得到糧食
      var ms = unit.members.map(function (m) { return String(m.id); });
      if (got) ms.forEach(function (m) { window.ParkCore.addFood(store.park, m, got); });
      App.lastFood = { zone: zid, got: got, boss: unit };
    } else {
      if (got) window.ParkCore.addFood(store.park, zid, got);
      App.lastFood = { zone: zid, got: got };
    }
    // 家養的寵物（老師要求）：拿到的星星越多，越容易遇到一隻新寵物
    App.lastPet = stars > 0 ? window.ParkCore.rollPet(store.park, stars, Math.random, Date.now()) : null;
    store.stages[id] = rec; save();
    return { rec: rec, isRecord: isRecord, food: App.lastFood, pet: App.lastPet };
  }

  function $(id) { return document.getElementById(id); }
  /* 寵物圖：有 images/pets/pXX.webp 就用圖，沒有先用 emoji */
  function petImg(p, cls) {
    return '<span class="pet-art ' + (cls || '') + '"><img src="images/pets/' + p.id + '.webp" alt="" onload="this.parentNode.classList.add(\'has-img\')" onerror="this.remove()"><span class="pet-emoji" aria-hidden="true">' + p.emoji + '</span></span>';
  }

  /* ---------- 手機版／網頁版 ----------
   * 學習樂園首頁一開始讓學生選，存在 localStorage 的 sedu:device（同一個 github.io 網址底下國語、數學共用），
   * 也會用 ?device=phone|web 帶進來。都沒有的話：觸控小螢幕當手機版，其他當網頁版。
   */
  var DEV_KEY = 'sedu:device';
  function detectDevice() {
    var m = /[?&]device=(phone|web)\b/.exec(location.search);
    if (m) { try { localStorage.setItem(DEV_KEY, m[1]); } catch (e) {} return m[1]; }
    try { var v = localStorage.getItem(DEV_KEY); if (v === 'phone' || v === 'web') return v; } catch (e) {}
    var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    return coarse && Math.min(screen.width, screen.height) < 600 ? 'phone' : 'web';
  }
  function setDevice(d) {
    App.device = d;
    try { localStorage.setItem(DEV_KEY, d); } catch (e) {}
    document.documentElement.classList.toggle('dev-phone', d === 'phone');
    document.documentElement.classList.toggle('dev-web', d === 'web');
    document.querySelectorAll('[data-dev]').forEach(function (b) { b.classList.toggle('on', b.dataset.dev === d); b.setAttribute('aria-pressed', b.dataset.dev === d); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* 分數 3/8 顯示成上下的分數 */
  function fmt(s) { // 3/5 → 上下的分數；2又3/5 → 帶分數
    return esc(s).replace(/(\d+)又(\d+)\/(\d+)/g, '<span class="mixed">$1<span class="frac"><span>$2</span><span>$3</span></span></span>').replace(/(\d+)\/(\d+)/g, '<span class="frac"><span>$1</span><span>$2</span></span>'); }
  function starsHTML(n) { var h = ''; for (var i = 0; i < 3; i++) h += '<span' + (i < n ? '' : ' class="off"') + '>⭐</span>'; return h; }
  /* 🔊 按鈕（班上有不識字的學生，看得到字的地方都要能念出來） */
  function plain(html) { return String(html).replace(/<[^>]+>/g, '').replace(/[⭐✔✏️💡📝🔍⏱️🏃]/g, '').replace(/\s+/g, ' ').trim(); }
  function sayBtn(text) { return '<button class="say" type="button" data-say="' + esc(plain(text)) + '" aria-label="念出來">🔊</button>'; }
  function show(id) { $(id).hidden = false; }
  function hide(id) { $(id).hidden = true; }

  /* ---------- 念出來（班上有不識字的學生） ---------- */
  /* 念出來之前修正破音字：語音常把「地鼠」念成「的鼠」、「量角器」念成「亮角器」，換成同音字給語音念（畫面上的字不變） */
  var SAY_FIX = [[/地鼠/g, '帝鼠'], [/量角器/g, '涼角器'], [/奇數/g, '機數']];
  function fixSay(t) { t = String(t); SAY_FIX.forEach(function (f) { t = t.replace(f[0], f[1]); }); return t; }
  function speak(text) {
    if (!text || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(fixSay(text)); u.lang = 'zh-TW'; u.rate = .9;
      var v = speechSynthesis.getVoices().filter(function (x) { return /zh[-_]TW/i.test(x.lang); })[0];
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* 不支援就算了 */ }
  }
  /* 念完再做事（說明頁用）：不支援語音就照字數估時間 */
  function speakThen(text, done) {
    var called = false; function fin() { if (!called) { called = true; done(); } }
    if (!text || !('speechSynthesis' in window)) { setTimeout(fin, Math.max(1500, String(text).length * 200)); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(fixSay(text)); u.lang = 'zh-TW'; u.rate = .9;
      var v = speechSynthesis.getVoices().filter(function (x) { return /zh[-_]TW/i.test(x.lang); })[0];
      if (v) u.voice = v;
      u.onend = fin; u.onerror = fin;
      speechSynthesis.speak(u);
      // 沒有中文語音、或根本沒開始念：照字數估時間
      setTimeout(function () { if (!speechSynthesis.speaking && !speechSynthesis.pending) setTimeout(fin, Math.max(1200, text.length * 200)); }, 1200);
    } catch (e) { setTimeout(fin, Math.max(1500, text.length * 200)); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-say]');
    if (b) { e.preventDefault(); speak(b.dataset.say); }
  });

  /* ---------- 音效（不用音檔，直接合成） ---------- */
  var actx = null;
  function tone(notes, type, vol) {
    if (!store.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var t = actx.currentTime;
      notes.forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'triangle'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0, t + n[1]);
        g.gain.linearRampToValueAtTime(vol || .18, t + n[1] + .02);
        g.gain.exponentialRampToValueAtTime(.001, t + n[1] + n[2]);
        o.connect(g); g.connect(actx.destination);
        o.start(t + n[1]); o.stop(t + n[1] + n[2] + .05);
      });
    } catch (e) { /* 沒有音效也能玩 */ }
  }
  var SFX = {
    pick: function () { tone([[660, 0, .08]], 'sine', .12); },
    key: function () { tone([[520, 0, .05]], 'sine', .08); },
    dash: function () { tone([[440, 0, .1], [660, .06, .1], [880, .12, .15]], 'square', .06); },
    good: function () { tone([[784, 0, .12], [1047, .1, .25]], 'triangle', .2); },
    bad: function () { tone([[220, 0, .25], [165, .15, .35]], 'sawtooth', .08); },
    tick: function () { tone([[1200, 0, .04]], 'square', .05); },
    win: function () { tone([[523, 0, .15], [659, .15, .15], [784, .3, .15], [1047, .45, .4]], 'triangle', .2); },
    draw: function () { tone([[1900, 0, .03], [1650, .09, .03], [2000, .18, .03], [1750, .27, .03], [1950, .36, .03], [1700, .45, .03]], 'triangle', .025); }, // 鉛筆沙沙
    ding: function () { tone([[1319, 0, .18]], 'sine', .07); },
    pop: function () { tone([[420, 0, .05], [760, .03, .08]], 'sine', .12); },
    whoosh: function (up) { tone(up ? [[300, 0, .08], [450, .05, .08], [650, .1, .1], [900, .15, .12]] : [[900, 0, .08], [650, .05, .08], [450, .1, .1], [300, .15, .14]], 'sine', .07); },
    step: function () { tone([[140, 0, .06]], 'triangle', .09); },
    chime: function () { tone([[1047, 0, .22], [784, .2, .4]], 'triangle', .14); } // 叮咚
  };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* 幾何配圖出現：沙沙聲 → 0.9 秒「叮」（同一張圖只響一次） */
  if (window.MutationObserver) new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) for (var j = 0; j < list[i].addedNodes.length; j++) {
      var n = list[i].addedNodes[j], f = n.nodeType === 1 && (n.classList.contains('fig-anim') ? n : n.querySelector && n.querySelector('.fig-anim'));
      if (f && !f._snd) { f._snd = 1; if (!calm) SFX.draw(); if (f.querySelector('.qm')) setTimeout(function () { if (f.isConnected) SFX.ding(); }, 900); return; }
    }
  }).observe(document.body, { childList: true, subtree: true });
  /* 答對了：圖上的紅色 ? 翻面變成答案（綠色） */
  function figReveal(box, ans) {
    if (!box) return; var a = String(ans === undefined || ans === null ? '' : ans).replace(/<[^>]*>/g, '');
    box.querySelectorAll('.fig-anim .qm').forEach(function (t) {
      if (a && a.length <= 8) t.textContent = t.textContent.replace('?', a).replace(/\s+$/, '');
      t.setAttribute('fill', '#2E8B4E'); t.classList.remove('qm'); t.classList.add('qm-ok');
    });
  }

  /* =====================================================
   * 地圖
   * ===================================================== */
  /* 一關的星星（九九：九座島的星星加起來） */
  function stageStars(s) {
    if (s.mode !== 'nine') return (store.stages[s.id] || {}).stars || 0;
    var t9 = 0; [2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (t) { var r9 = store.stages['99-' + t]; if (r9 && r9.stars) t9 += r9.stars; });
    return t9;
  }
  /* 一張關卡卡片（樂園區域面板裡用） */
  function cardHTML(s) {
    var rec = store.stages[s.id] || {}, st = rec.stars || 0;
    var best = !rec.plays && !rec.best ? '還沒玩過' : s.mode === 'timed' ? '最多答對 ' + (rec.best || 0) + ' 題' : '最高 ' + (rec.best || 0) + ' 分';
    var mn = s.label || modeName(s.mode), starRow = starsHTML(st);
    if (s.mode === 'nine') { // 九九：顯示破了幾座島
      var medals = 0;
      [2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(function (t) { var r9 = store.stages['99-' + t]; if (r9 && r9.stars) medals++; });
      starRow = '<span class="medals">🏅 × ' + medals + '</span>'; best = '破了 ' + medals + ' / 9 座島';
    }
    return '<div class="cell' + (s.mode === 'mono' ? ' cell-wide' : '') + '">' + sayBtn((s.mode === 'nine' || s.mode === 'mono' || s.mode === 'word' ? '' : '關卡 ' + s.id + '，') + s.name + '，' + mn + '。' + s.desc) +
      '<button class="stage-card has-art' + (s.mode === 'mono' ? ' mono-card' : '') + '" type="button" data-stage="' + s.id + '">' +
      '<img class="sart" src="images/cards/' + (s.mode === 'nine' ? 'nine' : s.mode === 'mono' ? 'mono' : 'g' + WKEY + '-' + s.id) + '.webp" alt="" loading="lazy" onerror="this.parentNode.classList.remove(\'has-art\');this.remove()">' +
      '<span class="sid">' + (s.mode === 'nine' ? '每天練一練' : s.mode === 'mono' ? '👾 魔王關' : s.mode === 'word' ? '應用題・糧食更多' : '關卡 ' + s.id + '・' + mn) + '</span><span class="sname">' + esc(s.name) + '</span><span class="sdesc">' + esc(s.desc) + '</span>' +
      '<span class="srow"><span class="stars">' + starRow + '</span><span class="best">' + best + '</span></span></button></div>';
  }
  /* 地圖：樂園平面圖（js/park.js 畫）；這裡只算總星星 */
  function renderMap() {
    var total = 0;
    UNITS.forEach(function (u) { u.stages.forEach(function (s) { total += stageStars(s); }); });
    $('total-stars').textContent = total;
    if (App.renderPark) App.renderPark();
  }
  function modeName(m) { return { run: '跑酷', timed: '2 分鐘挑戰', spot: '小偵探', mole: '打地鼠', mono: '大富翁', word: '應用題' }[m]; }
  /* 點關卡卡片：開始玩（先關掉區域面板） */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-stage]');
    if (!b) return;
    var s = STAGES[b.dataset.stage]; if (!s) return;
    hide('ov-zone');
    gate(s, function () { App.modes[s.mode].open(s); });
  });
  /* ---------- 注音：全站改用注音字型，新出現的文字自動標上正確的破音字讀音 ---------- */
  var zyObserver = null;
  function walk(node) {
    if (node.nodeType === 3) {
      var t = node.nodeValue, m = window.Zhuyin.mark(t);
      if (m !== t) node.nodeValue = m;
      return;
    }
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(node.nodeName)) return;
    if (node.classList && node.classList.contains('no-zy')) return; // 老師設定不加注音
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  function applyZhuyin() {
    var on = !!store.zhuyin;
    document.documentElement.classList.toggle('zhuyin', on);
    if (zyObserver) { zyObserver.disconnect(); zyObserver = null; }
    if (!on || !window.Zhuyin || !window.MutationObserver) return;
    walk(document.body);
    zyObserver = new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'characterData') walk(m.target);
        else Array.prototype.forEach.call(m.addedNodes, walk);
      });
    });
    zyObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  $('opt-zhuyin').checked = !!store.zhuyin;
  $('opt-zhuyin').onchange = function () { store.zhuyin = this.checked; save(); applyZhuyin(); };

  document.querySelectorAll('[data-dev]').forEach(function (b) { b.onclick = function () { setDevice(b.dataset.dev); SFX.pick(); }; });

  $('opt-autosay').checked = !!store.autoSay;
  $('opt-sound').checked = !!store.sound;
  $('opt-autosay').onchange = function () { store.autoSay = this.checked; save(); };
  $('opt-sound').onchange = function () { store.sound = this.checked; save(); if (this.checked) SFX.good(); };

  /* 切換畫面：map、game（跑酷）、timed、spot */
  function showScreen(id) {
    ['map', 'game', 'timed', 'spot', 'round', 'nine', 'mole', 'word', 'mono'].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }
  function toMap() {
    if (App.scratch) App.scratch.close();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    clearTimeout(countTimer);
    ['ov-tut', 'ov-pause', 'ov-end', 'ov-count', 'ov-q', 'ov-explain'].forEach(hide);
    showScreen('map'); renderMap();
    if (App.curZone && App.openZone) App.openZone(App.curZone); // 從哪一區進去，就回到那一區
  }

  /* 玩之前先做一題應用題（js/word.js）；還沒載入就直接玩 */
  function gate(s, cb) { if (s && App.gate) App.gate(s, cb); else cb(); }

  /* ---------- 通用對話框 ---------- */
  var pauseCb = null;
  function pause(o) { pauseCb = o; show('ov-pause'); } // { resume, restart }
  $('pause-resume').onclick = function () { hide('ov-pause'); if (pauseCb) pauseCb.resume(); };
  $('pause-restart').onclick = function () { hide('ov-pause'); if (pauseCb) gate(App.curStage, pauseCb.restart); };
  $('pause-quit').onclick = function () { hide('ov-pause'); if (pauseCb && pauseCb.quit) pauseCb.quit(); toMap(); };

  /* ---------- 倒數 3、2、1 ----------（fast：答完題繼續跑時用，快一點） */
  var countTimer = null;
  function countdown(cb, fast) {
    var el = $('ov-count'), num = $('count-num'), n = 3, gap = fast ? 450 : 800;
    clearTimeout(countTimer);
    show('ov-count');
    function step() {
      if (n > 0) { num.textContent = n; num.className = 'pop'; void num.offsetWidth; num.className = 'pop go'; SFX.tick(); n--; countTimer = setTimeout(step, gap); }
      else {
        num.textContent = fast ? '跑！' : '開始！'; num.className = 'pop'; void num.offsetWidth; num.className = 'pop go start'; SFX.good();
        countTimer = setTimeout(function () { hide('ov-count'); cb(); }, fast ? 350 : 600);
      }
    }
    step();
  }

  var againCb = null;
  function showEnd(o) { // { stars, title, scoreHTML, isRecord, bestText, reviewHTML, again, say }
    $('end-stars').innerHTML = starsHTML(o.stars);
    $('end-title').textContent = o.title;
    var lf = App.lastFood, fz = lf && lf.got && !lf.boss ? window.ParkCore.zones(UNITS).filter(function (z) { return z.id === lf.zone; })[0] : null;
    var P0 = window.ParkCore;
    $('end-score').innerHTML = o.scoreHTML + (fz ? '<span class="end-food"><img src="images/animals/' + fz.animal + '-food.webp" alt="" onerror="this.remove()">得到 <b>' + lf.got + '</b> 份糧食，' + (P0.zone(store.park, String(fz.id)).isNew ? '發現隱藏版動物了！回樂園看看「' + esc(fz.name) + '」住著誰吧！' : '回樂園餵「' + esc(fz.name) + '」的小動物吧！') + '</span>' : lf && lf.got && lf.boss ? '<span class="end-food">打倒魔王！' + lf.boss.members.map(function (m) { return '「' + esc(m.name) + '」'; }).join('') + '的小動物，各得到 <b>' + lf.got + '</b> 份糧食！</span>' : '');
    App.lastFood = null;
    var pet = App.lastPet; App.lastPet = null;
    if (pet) $('end-score').innerHTML += '<span class="end-food end-pet">' + petImg(pet, 'end-pet-img') + '<span>🎉 遇到新寵物了：<b>' + esc(pet.name) + '</b>' + (pet.tier === 3 ? '（超稀有！）' : pet.tier === 2 ? '（稀有！）' : '') + '<br>牠會在樂園裡散步，打開「📖 圖鑑」看看吧！</span></span>';
    $('end-record').hidden = !o.isRecord;
    $('end-best').textContent = o.bestText || '';
    $('end-review').innerHTML = o.reviewHTML || '';
    $('end-say').dataset.say = plain(o.say || o.title) + (pet ? '。遇到新寵物了：' + pet.name + '！' : '');
    againCb = o.again; show('ov-end');
    if (o.stars > 0) SFX.win();
    speak(o.say || o.title);
  }
  $('end-again').onclick = function () { hide('ov-end'); if (againCb) gate(App.curStage, againCb); };
  $('end-map').onclick = function () { hide('ov-end'); toMap(); };

  /* ---------- 直式（可以點的格子） ----------
   * o = { a, op, b, C(答案最多幾位), mark(i) → 上方小格 HTML, ans(i) → 答案格 HTML,
   *       digit(row, i, ch) → 題目數字的 HTML（可省略；row 0＝上面的數、1＝下面的數） }；i 是位數（0＝個位）
   */
  function vgrid(o) {
    var cols = o.C + 1, h = '', sa = String(o.a), sb = String(o.b);
    function digit(s, i, row) {
      var ch = i < s.length ? s[s.length - 1 - i] : '';
      return ch && o.digit ? o.digit(row, i, ch) : ch;
    }
    for (var c = 0; c < cols; c++) h += '<span class="vg-mark">' + (c && o.mark ? o.mark(cols - 1 - c) : '') + '</span>';
    for (c = 0; c < cols; c++) h += '<span class="vg-d">' + (c ? digit(sa, cols - 1 - c, 0) : '') + '</span>';
    for (c = 0; c < cols; c++) h += '<span class="vg-d ul">' + (c ? digit(sb, cols - 1 - c, 1) : o.op) + '</span>';
    for (c = 0; c < cols; c++) h += '<span class="vg-a">' + (c ? o.ans(cols - 1 - c) : '') + '</span>';
    return '<div class="vg" style="--cols:' + cols + '">' + h + '</div>';
  }

  window.App = {
    vgrid: vgrid, sayBtn: sayBtn, fmt: fmt, plain: plain, countdown: countdown, setDevice: setDevice, device: 'web',
    GRADE: GRADE, SEM: SEM, openSem: openSem, WKEY: WKEY, UNITS: UNITS, STAGES: STAGES, store: store, save: save, saveResult: saveResult,
    $: $, esc: esc, petImg: petImg, starsHTML: starsHTML, show: show, hide: hide, speak: speak, SFX: SFX, figReveal: figReveal,
    showScreen: showScreen, toMap: toMap, speakThen: speakThen, pause: pause, showEnd: showEnd, renderMap: renderMap, cardHTML: cardHTML, stageStars: stageStars,
    KEEPERS: KEEPERS, keeperOf: keeperOf, setKeeper: setKeeper, keeperImg: keeperImg, syncKeeper: syncKeeper,
    modes: {}
  };
  if (GRADE !== '3' || SEM === '2') {
    var gname = { 3: '三', 4: '四', 5: '五', 6: '六' }[GRADE], half = SEM === '2' ? '下' : '上';
    document.title = '數學' + gname + half + '學習樂園';
    document.querySelector('.map-hero h1').innerHTML = '<span class="brand">數學</span>' + gname + half + '學習樂園';
    $('grade-sub').textContent = (GRADE === '3' ? '南一版・' : '翰林版・') + gname + '年級' + half + '學期';
    document.querySelector('.map-hero .say').dataset.say = '數學' + gname + half + '學習樂園。點一個區域，玩關卡拿糧食，餵小動物吃吧！';
  }
  setDevice(detectDevice());
  renderMap();
  applyZhuyin();
  syncKeeper();
})();
