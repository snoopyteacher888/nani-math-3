/*
 * 老師設定（⚙️ 設定 → 🔒 老師設定，要輸入老師密碼）
 *   開放哪一個學期：照日期自動／只開上學期／只開下學期（另一個學期自動關閉）
 *   改老師密碼
 * 設定存在 localStorage（sedu:mathSem、sedu:teacherPin），四個數學網站和學習樂園首頁共用。
 */
(function () {
  'use strict';
  var KEY_SEM = 'sedu:mathSem', KEY_PIN = 'sedu:teacherPin', DEFAULT_PIN = '1151022';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function pin() { return get(KEY_PIN) || DEFAULT_PIN; }
  function autoSem() { var m = new Date().getMonth() + 1; return m >= 2 && m <= 7 ? '2' : '1'; }
  function semName(s) { return s === '2' ? '下學期' : '上學期'; }

  var dlg = document.querySelector('#ov-set .set-dlg');
  if (!dlg) return;
  var open = document.createElement('button');
  open.type = 'button'; open.className = 'teacher-btn no-zy'; open.textContent = '🔒 老師設定';
  dlg.appendChild(open);

  var ov = document.createElement('div');
  ov.className = 'overlay no-zy'; ov.id = 'ov-teacher'; ov.hidden = true;
  ov.innerHTML = '<div class="dialog set-dlg teacher-dlg" role="dialog" aria-labelledby="t-title">' +
    '<h2 id="t-title">🔒 老師設定</h2>' +
    '<form id="t-login"><p>請輸入老師密碼</p><input id="t-pin" type="password" inputmode="numeric" autocomplete="off" aria-label="老師密碼"><p class="t-err" id="t-err"></p>' +
    '<div class="t-row"><button type="button" class="t-cancel">取消</button><button type="submit" class="big-btn">確定</button></div></form>' +
    '<div id="t-panel" hidden>' +
    '<h3>開放哪一個學期？</h3><p class="t-note">只會開放一個學期，另一個學期會自動關閉（首頁也只顯示開放的學期）。只對這台裝置有效。</p>' +
    '<label class="t-opt"><input type="radio" name="t-sem" value="auto"> 照日期自動（2～7 月下學期，其他上學期）<span id="t-auto"></span></label>' +
    '<label class="t-opt"><input type="radio" name="t-sem" value="1"> 只開上學期</label>' +
    '<label class="t-opt"><input type="radio" name="t-sem" value="2"> 只開下學期</label>' +
    '<h3>改老師密碼</h3><div class="t-row"><input id="t-new" type="password" inputmode="numeric" autocomplete="off" placeholder="新密碼（4 位以上）" aria-label="新密碼"><button type="button" id="t-save-pin">改密碼</button></div><p class="t-msg" id="t-msg"></p>' +
    '<div class="t-row"><button type="button" class="big-btn" id="t-done">好了</button></div></div></div>';
  document.body.appendChild(ov);
  var $ = function (id) { return document.getElementById(id); };

  function show() {
    ov.hidden = false; $('t-err').textContent = ''; $('t-msg').textContent = ''; $('t-pin').value = '';
    var ok = false; try { ok = sessionStorage.getItem('sedu:teacherOk') === '1'; } catch (e) {}
    $('t-login').hidden = ok; $('t-panel').hidden = !ok;
    if (ok) fill(); else setTimeout(function () { $('t-pin').focus(); }, 50);
  }
  function hide() { ov.hidden = true; }
  function fill() {
    var v = get(KEY_SEM); v = v === '1' || v === '2' ? v : 'auto';
    Array.prototype.forEach.call(ov.querySelectorAll('input[name="t-sem"]'), function (r) { r.checked = r.value === v; });
    $('t-auto').textContent = '（現在是' + semName(autoSem()) + '）';
  }
  open.onclick = show;
  ov.querySelector('.t-cancel').onclick = hide;
  ov.addEventListener('click', function (e) { if (e.target === ov) hide(); });
  $('t-login').onsubmit = function (e) {
    e.preventDefault();
    if ($('t-pin').value === pin()) {
      try { sessionStorage.setItem('sedu:teacherOk', '1'); } catch (err) {}
      $('t-login').hidden = true; $('t-panel').hidden = false; fill();
    } else { $('t-err').textContent = '密碼不對'; $('t-pin').value = ''; }
  };
  $('t-save-pin').onclick = function () {
    var v = $('t-new').value.trim();
    if (!/^\d{4,}$/.test(v)) { $('t-msg').textContent = '請輸入 4 位以上的數字'; return; }
    set(KEY_PIN, v); $('t-new').value = ''; $('t-msg').textContent = '密碼已更改 ✔（這台裝置）';
  };
  $('t-done').onclick = function () {
    var r = ov.querySelector('input[name="t-sem"]:checked'), v = r ? r.value : 'auto';
    set(KEY_SEM, v === 'auto' ? null : v);
    var now = window.App && App.openSem ? App.openSem() : (v === 'auto' ? autoSem() : v);
    hide();
    if (window.App && now !== App.SEM) { // 換學期：重新打開這個網站
      var q = new URLSearchParams(location.search); if (now === '2') q.set('sem', '2'); else q.delete('sem');
      var qs = q.toString(); location.href = location.pathname + (qs ? '?' + qs : '');
    }
  };
})();
