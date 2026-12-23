/* 飼養員走路：踩平的腳不可以滑、大腿小腿不可以變長變短、每一格要接得順 */
var F = require('../js/walker.js'), assert = require('assert'), n = 0;
function len(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
['girl', 'boy'].forEach(function (who) {
  [.3, .8, 1.2, 1.6, 2, 2.5, 3].forEach(function (v) {
    var g = F.gait(v), N = 400, last = null, flat = 0;
    for (var i = 0; i <= N; i++) {
      var P = F.pose({ who: who, v: v, phase: i / N % 1, t: 0 });
      P.leg.forEach(function (l, k) {
        assert(Math.abs(len(l.hip, l.knee) - .235) < .001, '大腿長度 v=' + v);
        assert(Math.abs(len(l.knee, l.ank) - .225) < .001, '小腿被拉長 v=' + v + ' p=' + i / N + ' ' + len(l.knee, l.ank));
        assert(l.knee[0] >= Math.min(l.hip[0], l.ank[0]) - .15, '膝蓋往後折');
        if (last) {
          var o = last.leg[k], down = l.a === 0 && o.a === 0 && Math.abs(l.ank[1] - .062) < 1e-9;
          if (down) { flat++; assert(Math.abs(l.ank[0] - o.ank[0] + g.stride / N) < 1e-6, '腳在地上滑 v=' + v); }
          assert(len(l.ank, o.ank) < .03, '腳跳了一格 v=' + v + ' p=' + i / N + ' ' + len(l.ank, o.ank));
        }
      });
      if (last) assert(Math.abs(P.hy - last.hy) < .004, '身體一頓 v=' + v);
      last = P; n++;
    }
    assert(flat > 20, '沒有踩平的時候 v=' + v);
  });
});
console.log('walker ok', n);
