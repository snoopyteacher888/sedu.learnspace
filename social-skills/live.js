/* 分層動畫：沒有人的背景＋去背角色，角色會走路、眨眼、說話時嘴巴開合。
   素材清單在 live-sets.js（tools/build_layers.py 產生）。
   在 shot 裡寫 live: { bg: 背景名, cam: [起, 迄], cd: 鏡頭移動毫秒, a: { 角色: [關鍵格…] } }
   角色：g 喬治、t 老師、r 小如、q 小晴、m 阿明、w 大偉、mo 媽媽、d 爸爸、c 店員；道具用道具名（ball、box…）
   關鍵格：{ t: 第幾毫秒開始, p: 動作, x: 位置(0~1，整個寬背景), d: 移動毫秒, then: 走完換的動作,
            f: 1 左右翻面, y: 腳的高度(0~1), s: 大小, arc: 移動時往上拋的高度, v: 0 藏起來／1 出現, z: 前後順序（數字大的在前面） } */
(function () {
  var WHO = { g: 'le', t: 'tea', r: 'ru', q: 'qing', m: 'ming', w: 'wei', mo: 'mom', d: 'dad', c: 'clerk' };
  var DEF = { S01_hall: { s: 1, y: .865 }, S02_call: { s: 1.18, y: .90 }, S03_oops: { s: 1.05, y: .845 }, S04_join: { s: .98, y: .875 }, S05_laugh: { s: 1.14, y: .89 }, S06_help: { s: 1.17, y: .905 }, S07_nose: { s: 1.17, y: .90 }, S08_share: { s: 1.2, y: .915 }, S09_prank: { s: 1.07, y: .885 }, S10_friend: { s: 1, y: .89 }, S11_busy: { s: 1.12, y: .88 }, S12_truth: { s: 1.13, y: .885 }, S13_shop: { s: 1.12, y: .89 }, S14_phone: { s: 1.1, y: .885 }, S15_fire: { s: 1.06, y: .88 } };
  var FAST = { rush: 1, grab: 1 };
  var H = 0.72, FEET = 1480 / 1536;   // 角色圖高度（佔畫面高）、腳在圖裡的位置
  var L = { set: null, dir: '', el: null, world: null, bg: '', act: {}, cam: { from: 0, to: 0, t0: 0, d: 1 }, t0: 0, raf: 0 };

  function sets() { return window.LIVE_SETS || {}; }
  function src(path) { var i = path.indexOf('/'); return 'anim/' + path.slice(0, i) + '/layers/' + path.slice(i + 1) + '.webp'; }
  function preload(set) {
    if (set._pre) return; set._pre = 1;
    Object.keys(set.pose).forEach(function (k) { Object.keys(set.pose[k]).forEach(function (p) {
      var o = set.pose[k][p]; [o.base, o.open, o.blink].concat(o.walk || [], o.loop || []).forEach(function (n) { if (n) { var im = new Image(); im.src = src(n); } });
    }); });
  }
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function pose(key, p) { var P = L.set.pose[key] || {}; return P[p] || P._ || {}; }

  window.liveHas = function (s) { return !!(s.anim && sets()[s.anim.dir]); };
  window.liveHide = function (st) { var el = st.querySelector('.live'); if (el) el.hidden = true; cancelAnimationFrame(L.raf); };
  window.liveShow = function (st, s, shot, instant) {
    var dir = s.anim.dir, set = sets()[dir]; if (!set) return;
    L.set = set; L.dir = dir; L.def = DEF[dir] || { s: 1, y: .88 }; preload(set);
    var lv = shot.live, bg = 'anim/' + dir + '/layers/' + (lv.bg || set.bg[0]) + '.webp';
    var el = st.querySelector('.live');
    if (!el || el._dir !== dir) {
      if (el) el.remove();
      el = document.createElement('div'); el.className = 'live'; el._dir = dir;
      el.innerHTML = '<div class="lworld"><img class="lbg" alt=""></div>';
      st.querySelector('.aframe').after(el); L.act = {};
    }
    el.hidden = false; L.el = el; L.world = el.querySelector('.lworld');
    var bgi = el.querySelector('.lbg'); if (bgi.getAttribute('src') !== bg) bgi.src = bg;
    var now = performance.now(), c = lv.cam || [0.3, 0.3];
    L.cam = { from: c[0], to: c[1] == null ? c[0] : c[1], t0: now, d: lv.cd || 3500 };
    L.t0 = now; L.quiet = !!(shot.think && !shot.say);
    Object.keys(L.act).forEach(function (k) { if (!lv.a[k]) L.act[k].el.hidden = true; });
    Object.keys(lv.a).forEach(function (k) {
      var A = L.act[k];
      if (!A) { A = L.act[k] = { el: document.createElement('img'), k: k, ph: Math.random() * 6, nb: now + 1500 + Math.random() * 2500 }; A.el.className = 'spr'; A.el.alt = ''; L.world.appendChild(A.el); }
      var keys = lv.a[k], f0 = keys[0], P0 = pose(k, f0.p);
      A.keys = keys; A.ki = 0; A.el.hidden = false; A.mv = null;
      A.prop = !!P0.prop; A.p = f0.p; A.f = !!f0.f;
      A.y = f0.y != null ? f0.y : L.def.y; A.s = f0.s != null ? f0.s : (A.prop ? .12 : L.def.s);
      A.x = Array.isArray(f0.x) ? f0.x[0] : f0.x; A.vis = f0.v == null ? true : !!f0.v; A.z = f0.z;
    });
    if (instant) {
      Object.keys(lv.a).forEach(function (k) { var A = L.act[k]; A.keys.forEach(function (kf) { apply(A, kf, now, true); }); A.ki = A.keys.length; });
      L.cam.t0 = now - L.cam.d;
    }
    cancelAnimationFrame(L.raf); L.raf = requestAnimationFrame(loop);
  };

  function apply(A, kf, now, jump) {
    var tx = Array.isArray(kf.x) ? kf.x[1] : kf.x, ty = Array.isArray(kf.y) ? kf.y[1] : kf.y, willMove = (tx != null || ty != null) && kf.d && !jump;
    if (kf.f != null) A.f = !!kf.f; if (kf.v != null) A.vis = !!kf.v;
    if (Array.isArray(kf.x) && !jump) A.x = kf.x[0];
    if (Array.isArray(kf.y) && !jump) A.y = kf.y[0];
    if (willMove) {
      A.mv = { x0: A.x, x1: tx != null ? tx : A.x, y0: A.y, y1: ty != null ? ty : A.y, s0: A.s, s1: kf.s != null ? kf.s : A.s, t0: now, d: kf.d, arc: kf.arc || 0, then: kf.then || kf.p || A.p };
      if (kf.p) A.p = kf.p;
    } else {
      if (tx != null) A.x = tx; if (ty != null) A.y = ty; if (kf.s != null) A.s = kf.s;
      A.p = jump && kf.then ? kf.then : kf.p || A.p;
    }
  }

  function loop(now) {
    if (!L.el || L.el.hidden || !document.body.contains(L.el)) return;
    var c = L.cam, k = Math.min(1, (now - c.t0) / c.d), cam = c.from + (c.to - c.from) * ease(k);
    L.world.style.transform = 'translateX(' + (-cam * 100 / 3).toFixed(3) + '%)';
    var t = now - L.t0, speaker = window.SPEAKER;
    Object.keys(L.act).forEach(function (key) {
      var A = L.act[key]; if (A.el.hidden) return;
      while (A.ki < A.keys.length && (A.keys[A.ki].t || 0) <= t) { apply(A, A.keys[A.ki], now); A.ki++; }
      var P = pose(key, A.p), name = P.base, bob = 0, lift = 0, moving = false;
      if (A.mv) {
        var m = A.mv, q = Math.min(1, (now - m.t0) / m.d);
        A.x = m.x0 + (m.x1 - m.x0) * q; A.y = m.y0 + (m.y1 - m.y0) * q; A.s = m.s0 + (m.s1 - m.s0) * q; moving = true;
        lift = m.arc * Math.sin(Math.PI * q);
        if (q >= 1) { A.p = m.then; A.mv = null; moving = false; lift = 0; P = pose(key, A.p); name = P.base; }
      }
      if (moving && P.walk) { var n = Math.floor((now - A.mv.t0) / 270) % 2; name = P.walk[n]; bob = n ? -0.6 : 0; }
      else if (moving && FAST[A.p]) bob = Math.abs(Math.sin((now - A.mv.t0) / 70)) * -1.5;
      else if (P.walk) name = P.walk[0];
      if (P.loop) name = P.loop[Math.floor(now / 320) % 2];
      var talking = !A.prop && !L.quiet && speaker && speaker === WHO[key];
      if (talking && P.open) { if (Math.floor(now / 140) % 3 !== 2) name = (Math.floor(now / 140) % 2) ? P.open : P.base; }
      else if (talking) bob += Math.sin(now / 90) > 0 ? -0.5 : 0;
      if (!moving && !talking && P.blink) { if (now > A.nb) { if (now < A.nb + 150) name = P.blink; else A.nb = now + 2200 + Math.random() * 3000; } }
      A.el.style.visibility = A.vis === false ? 'hidden' : '';
      if (!name) return;
      var breathe = moving || A.prop ? 1 : 1 + Math.sin(now / 700 + A.ph) * 0.006;
      var url = src(name);
      if (A.cur !== url) { A.el.src = url; A.cur = url; }
      var h = A.prop ? A.s : H * A.s, feet = A.prop ? (P.feet || .95) : FEET;
      A.el.style.height = (h * 100) + '%';
      A.el.style.left = (A.x * 100) + '%';
      A.el.style.top = ((A.y - lift - h * feet) * 100) + '%';
      A.el.style.zIndex = A.z != null ? A.z : Math.round(A.y * 1000) + (A.prop ? 1 : 0);
      A.el.style.transform = 'translateX(-50%) translateY(' + bob + '%)' + (A.f ? ' scaleX(-1)' : '') + ' scaleY(' + breathe.toFixed(4) + ')';
    });
    L.raf = requestAnimationFrame(loop);
  }
})();
