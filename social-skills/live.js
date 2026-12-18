/* 分層動畫：沒有人的背景＋去背角色，角色會走路、眨眼、說話時嘴巴開合。
   在 shot 裡寫 live: { cam: [起, 迄], cd: 鏡頭移動毫秒, a: { 角色: [關鍵格…] } }
   關鍵格：{ t: 第幾毫秒開始, p: 動作, x: 位置(0~1，整條走廊), d: 移動毫秒, then: 走完換的動作, f: 1 面向反過來, y: 腳的高度, s: 大小 } */
(function () {
  var SETS = {
    S01_hall: {
      bg: 'bg.webp',
      who: { g: 'le', q: 'qing', m: 'ming' },
      pose: {
        g: {
          walk: { walk: ['george_walk_1', 'george_walk_2'] }, rush: { base: 'george_rush', fast: 1 },
          side: { base: 'george_side_closed', blink: 'george_side_blink' }, look: { base: 'george_look' },
          ask: { base: 'george_ask_closed', open: 'george_ask_open' }, sorry: { base: 'george_sorry' },
          front: { base: 'george_front_closed', open: 'george_front_open', blink: 'george_front_blink' }, thumbs: { base: 'george_thumbs' }
        },
        q: { talk: { base: 'qing_talk_closed', open: 'qing_talk_open', blink: 'qing_blink' }, turn: { base: 'qing_turn' }, step: { base: 'qing_step' } },
        m: { listen: { base: 'ming_listen_closed', open: 'ming_listen_open', blink: 'ming_blink' }, turn: { base: 'ming_turn' }, step: { base: 'ming_step' }, hurt: { base: 'ming_hurt' } }
      }
    }
  };
  var H = 0.72, FEET = 1480 / 1536, Y = 0.865;   // 角色高度（佔畫面高）、腳在圖裡的位置、預設站的位置
  var L = { set: null, dir: '', el: null, world: null, act: {}, cam: { from: 0, to: 0, t0: 0, d: 1 }, t0: 0, raf: 0, keys: {} };

  function src(name) { return 'anim/' + L.dir + '/layers/' + name + '.webp'; }
  function preload(dir) {
    var set = SETS[dir]; if (!set || set._pre) return; set._pre = 1;
    Object.keys(set.pose).forEach(function (k) { Object.keys(set.pose[k]).forEach(function (p) {
      var o = set.pose[k][p]; [o.base, o.open, o.blink].concat(o.walk || []).forEach(function (n) { if (n) { var im = new Image(); im.src = 'anim/' + dir + '/layers/' + n + '.webp'; } });
    }); });
  }
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

  window.liveHas = function (s) { return !!(s.anim && SETS[s.anim.dir]); };
  window.liveHide = function (st) { var el = st.querySelector('.live'); if (el) el.hidden = true; cancelAnimationFrame(L.raf); };
  window.liveShow = function (st, s, shot, instant) {
    var dir = s.anim.dir, set = SETS[dir]; if (!set) return;
    L.set = set; L.dir = dir; preload(dir);
    var el = st.querySelector('.live');
    if (!el) {
      el = document.createElement('div'); el.className = 'live';
      el.innerHTML = '<div class="lworld"><img class="lbg" alt="" src="' + src(set.bg.replace('.webp', '')) + '"></div>';
      st.querySelector('.aframe').after(el); L.act = {};
    }
    el.hidden = false; L.el = el; L.world = el.querySelector('.lworld');
    var lv = shot.live, now = performance.now();
    var c = lv.cam || [0.3, 0.3];
    L.cam = { from: c[0], to: c[1] == null ? c[0] : c[1], t0: now, d: lv.cd || 3500 };
    L.t0 = now; L.quiet = !!(shot.think && !shot.say);
    Object.keys(L.act).forEach(function (k) { if (!lv.a[k]) L.act[k].el.hidden = true; });
    Object.keys(lv.a).forEach(function (k) {
      var A = L.act[k];
      if (!A) { A = L.act[k] = { el: document.createElement('img'), k: k, ph: Math.random() * 6, nb: now + 1500 + Math.random() * 2500 }; A.el.className = 'spr'; A.el.alt = ''; L.world.appendChild(A.el); }
      var keys = lv.a[k], f0 = keys[0];
      A.keys = keys.slice(); A.ki = 0; A.el.hidden = false;
      A.p = f0.p; A.f = !!f0.f; A.y = f0.y || Y; A.s = f0.s || 1;
      A.x = Array.isArray(f0.x) ? f0.x[0] : f0.x;
      A.mv = null; A.keys[0] = Object.assign({}, f0, { _done: 0 });
    });
    if (instant) { /* 停在最後的樣子：直接套用全部關鍵格 */
      Object.keys(lv.a).forEach(function (k) { var A = L.act[k]; A.keys.forEach(function (kf) { apply(A, kf, now, true); }); A.ki = A.keys.length; });
      L.cam.t0 = now - L.cam.d;
    }
    cancelAnimationFrame(L.raf); L.raf = requestAnimationFrame(loop);
  };

  function apply(A, kf, now, jump) {
    var tx = Array.isArray(kf.x) ? kf.x[1] : kf.x, willMove = tx != null && kf.d && !jump;
    if (kf.f != null) A.f = !!kf.f;
    if (!willMove) { if (kf.y != null) A.y = kf.y; if (kf.s != null) A.s = kf.s; }
    if (Array.isArray(kf.x) && !jump) A.x = kf.x[0];
    if (tx != null && tx !== A.x && kf.d && !jump) { A.mv = { x0: A.x, x1: tx, y0: A.y, y1: kf.y != null ? kf.y : A.y, s0: A.s, s1: kf.s != null ? kf.s : A.s, t0: now, d: kf.d, p: kf.p, then: kf.then || kf.p }; A.p = kf.p; }
    else if (willMove) { if (kf.y != null) A.y = kf.y; if (kf.s != null) A.s = kf.s; }
    else { if (tx != null) A.x = tx; A.p = jump && kf.then ? kf.then : kf.p || A.p; }
  }

  function loop(now) {
    if (!L.el || L.el.hidden || !document.body.contains(L.el)) return;
    var c = L.cam, k = Math.min(1, (now - c.t0) / c.d), cam = c.from + (c.to - c.from) * ease(k);
    L.world.style.transform = 'translateX(' + (-cam * 100 / 3).toFixed(3) + '%)';
    var t = now - L.t0, speaker = window.SPEAKER;
    Object.keys(L.act).forEach(function (key) {
      var A = L.act[key]; if (A.el.hidden) return;
      while (A.ki < A.keys.length && (A.keys[A.ki].t || 0) <= t) { apply(A, A.keys[A.ki], now); A.ki++; }
      var P = L.set.pose[key][A.p] || {}, name = P.base, bob = 0, moving = false;
      if (A.mv) {
        var m = A.mv, q = Math.min(1, (now - m.t0) / m.d);
        A.x = m.x0 + (m.x1 - m.x0) * q; A.y = m.y0 + (m.y1 - m.y0) * q; A.s = m.s0 + (m.s1 - m.s0) * q; moving = true;
        if (q >= 1) { A.p = m.then; A.mv = null; moving = false; P = L.set.pose[key][A.p] || {}; name = P.base; }
      }
      if (moving && P.walk) { var n = Math.floor((now - A.mv.t0) / 270) % 2; name = P.walk[n]; bob = n ? -0.6 : 0; }
      else if (moving && P.fast) { bob = Math.abs(Math.sin((now - A.mv.t0) / 70)) * -1.5; }
      else if (P.walk) name = P.walk[0];
      var talking = !L.quiet && speaker && speaker === L.set.who[key];
      if (talking && P.open) { if (Math.floor(now / 140) % 3 !== 2) name = (Math.floor(now / 140) % 2) ? P.open : P.base; }
      else if (talking) bob += Math.sin(now / 90) > 0 ? -0.5 : 0;
      if (!moving && !talking && P.blink) { if (now > A.nb) { if (now < A.nb + 150) name = P.blink; else A.nb = now + 2200 + Math.random() * 3000; } }
      var breathe = moving ? 1 : 1 + Math.sin(now / 700 + A.ph) * 0.006;
      var url = src(name);
      if (A.cur !== url) { A.el.src = url; A.cur = url; }
      var h = H * A.s;
      A.el.style.height = (h * 100) + '%';
      A.el.style.left = (A.x * 100) + '%';
      A.el.style.top = ((A.y - h * FEET) * 100) + '%';
      A.el.style.zIndex = Math.round(A.y * 1000);
      A.el.style.transform = 'translateX(-50%) translateY(' + bob + '%)' + (A.f ? ' scaleX(-1)' : '') + ' scaleY(' + breathe.toFixed(4) + ')';
    });
    L.raf = requestAnimationFrame(loop);
  }
})();
