/* 分層動畫：沒有人的背景＋去背角色，角色會走路、眨眼、說話時嘴巴開合。
   素材清單在 live-sets.js（tools/build_layers.py 產生）。
   在 shot 裡寫 live: { bg: 背景名, cam: [起, 迄], cd: 鏡頭移動毫秒, hero: 主角, a: { 角色: [關鍵格…] } }
   角色：g 喬治、t 老師、r 小如、q 小晴、m 阿明、w 大偉、mo 媽媽、d 爸爸、c 店員；道具用道具名（ball、box…）
   關鍵格：{ t: 第幾毫秒開始, p: 動作, x: 位置(0~1，整個寬背景), d: 移動毫秒, then: 走完換的動作,
            f: 1 左右翻面, y: 腳的高度(0~1), s: 大小, arc: 移動時往上拋的高度, v: 0 藏起來／1 出現, z: 前後順序（數字大的在前面） }
   導演規則：
   動作　走路用 ease-in-out；衝刺先往反方向縮一下（預備）再拉長衝出；停下時身體晃 1–2 下再站穩（0.6 秒內）。
   光線　一次只有一個主角（正在說話的人 → 正在動的人 → 上一個主角），主角最亮，其他人變暗；聚光燈跟著主角，四角最暗。
   鏡頭　每一格只有一種運鏡：有寫 cam 起迄就平移，沒有就慢慢推近 1.00→1.08；換格用淡出交疊，不硬切。
   聲音　交給 sfx.js：出現「啵」、衝刺「咻」、落地「咚」、走路腳步聲。 */
(function () {
  var WHO = { g: 'le', t: 'tea', r: 'ru', q: 'qing', m: 'ming', w: 'wei', mo: 'mom', d: 'dad', c: 'clerk' };
  var DEF = { S01_hall: { s: 1, y: .865 }, S02_call: { s: 1.18, y: .90 }, S03_oops: { s: 1.05, y: .845 }, S04_join: { s: .98, y: .875 }, S05_laugh: { s: 1.14, y: .89 }, S06_help: { s: 1.17, y: .905 }, S07_nose: { s: 1.17, y: .90 }, S08_share: { s: 1.2, y: .915 }, S09_prank: { s: 1.07, y: .885 }, S10_friend: { s: 1, y: .89 }, S11_busy: { s: 1.12, y: .88 }, S12_truth: { s: 1.13, y: .885 }, S13_shop: { s: 1.12, y: .89 }, S14_phone: { s: 1.1, y: .885 }, S15_fire: { s: 1.06, y: .88 } };
  var FAST = { rush: 1, grab: 1, lunge: 1, rush_take: 1 };
  var H = 0.72, FEET = 1480 / 1536;   // 角色圖高度（佔畫面高）、腳在圖裡的位置
  var ANT = 170, PUSH = 1.08, PUSH_MS = 6500, IN_MS = 260;
  var L = { set: null, dir: '', el: null, cam: null, world: null, spot: null, act: {}, view: { from: 0, to: 0, t0: 0, d: 1, push: 0, ox: .5, oy: .5 }, t0: 0, raf: 0, hero: null, sx: .5, sy: .45 };

  function sets() { return window.LIVE_SETS || {}; }
  function sfx(name, a) { if (window.SFX && !L.instant) window.SFX[name](a); }
  function src(path) { var i = path.indexOf('/'); return 'anim/' + path.slice(0, i) + '/layers/' + path.slice(i + 1) + '.webp'; }
  function preload(set) {
    if (set._pre) return; set._pre = 1;
    Object.keys(set.pose).forEach(function (k) { Object.keys(set.pose[k]).forEach(function (p) {
      var o = set.pose[k][p]; [o.base, o.open, o.blink].concat(o.walk || [], o.loop || []).forEach(function (n) { if (n) { var im = new Image(); im.src = src(n); } });
    }); });
  }
  function inOut(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }        // A→B
  function sine(x) { return .5 - .5 * Math.cos(Math.PI * x); }                                     // 走路：起步、停步都柔和
  function outQ(x) { return 1 - Math.pow(1 - x, 4); }                                              // 進場 ≈ cubic-bezier(.22,1,.36,1)
  function pose(key, p) { var P = L.set.pose[key] || {}; return P[p] || P._ || {}; }
  function camAt(now) { var v = L.view, k = Math.min(1, (now - v.t0) / v.d); return v.from + (v.to - v.from) * inOut(k); }
  function zoomAt(now) { var v = L.view; return v.push ? 1 + (PUSH - 1) * inOut(Math.min(1, (now - v.t0) / PUSH_MS)) : 1; }
  function screen(A, cam) { return { x: A.x * 1.5 - cam * .5, y: A.y - (A.prop ? A.s : H * A.s) * .55 }; }

  window.liveHas = function (s) { return !!(s.anim && sets()[s.anim.dir]); };
  window.liveHide = function (st) { var el = st.querySelector('.live'); if (el) el.hidden = true; cancelAnimationFrame(L.raf); };
  window.liveShow = function (st, s, shot, instant) {
    var dir = s.anim.dir, set = sets()[dir]; if (!set) return;
    L.set = set; L.dir = dir; L.def = DEF[dir] || { s: 1, y: .88 }; preload(set); L.instant = !!instant;
    var lv = shot.live, bg = 'anim/' + dir + '/layers/' + (lv.bg || set.bg[0]) + '.webp', now = performance.now();
    var el = st.querySelector('.live'), fresh = !el || el._dir !== dir || el.hidden;
    if (!el || el._dir !== dir) {
      if (el) el.remove();
      el = document.createElement('div'); el.className = 'live'; el._dir = dir;
      el.innerHTML = '<div class="lcam"><div class="lworld"><img class="lbg" alt=""></div></div><div class="lspot"></div>';
      st.querySelector('.aframe').after(el); L.act = {}; L.hero = null;
    }
    /* 換格：上一格的畫面留著淡出（不硬切） */
    if (!fresh && !instant) {
      el.querySelectorAll('.lghost').forEach(function (g) { g.remove(); });
      var ghost = el.querySelector('.lcam').cloneNode(true); ghost.className = 'lcam lghost';
      el.insertBefore(ghost, el.querySelector('.lspot'));
      requestAnimationFrame(function () { ghost.style.opacity = '0'; });
      setTimeout(function () { ghost.remove(); }, 320);
    }
    el.hidden = false; L.el = el; L.cam = el.querySelector('.lcam'); L.world = el.querySelector('.lworld'); L.spot = el.querySelector('.lspot');
    el.classList.toggle('focus', !!(shot.pause || lv.focus));
    var bgi = el.querySelector('.lbg'); if (bgi.getAttribute('src') !== bg) bgi.src = bg;
    var c = lv.cam || [0.3, 0.3], pan = c[1] != null && c[1] !== c[0];
    L.view = { from: c[0], to: pan ? c[1] : c[0], t0: now, d: lv.cd || 3500, push: !pan };
    L.t0 = now; L.quiet = !!(shot.think && !shot.say); L.lv = lv;
    Object.keys(L.act).forEach(function (k) { if (!lv.a[k]) { L.act[k].el.hidden = true; L.act[k].shown = false; } });
    Object.keys(lv.a).forEach(function (k) {
      var A = L.act[k];
      if (!A) { A = L.act[k] = { el: document.createElement('img'), k: k, ph: Math.random() * 6, nb: now + 1500 + Math.random() * 2500 }; A.el.className = 'spr'; A.el.alt = ''; L.world.appendChild(A.el); }
      var keys = lv.a[k], f0 = keys[0], P0 = pose(k, f0.p), was = A.shown && A.vis !== false;
      A.keys = keys; A.ki = 0; A.el.hidden = false; A.mv = null; A.st = null;
      A.prop = !!P0.prop; A.p = f0.p; A.f = !!f0.f;
      A.y = f0.y != null ? f0.y : L.def.y; A.s = f0.s != null ? f0.s : (A.prop ? .12 : L.def.s);
      A.x = Array.isArray(f0.x) ? f0.x[0] : f0.x; A.vis = f0.v == null ? true : !!f0.v; A.z = f0.z;
      A.in = was || instant || !A.vis ? 0 : now;                 // 這一格才出現的人：淡入＋往上浮
      if (A.in && !A.prop) sfx('pop');
      A.shown = true;
    });
    if (instant) {
      Object.keys(lv.a).forEach(function (k) { var A = L.act[k]; A.keys.forEach(function (kf) { apply(A, kf, now, true); }); A.ki = A.keys.length; });
      L.view.t0 = now - L.view.d;
    }
    /* 推近的中心：這一格的主角 */
    var h = pickHero(now, camAt(now)), o = h ? screen(L.act[h], camAt(now)) : { x: .5, y: .5 };
    L.view.ox = Math.max(.2, Math.min(.8, o.x)); L.view.oy = Math.max(.3, Math.min(.7, o.y));
    if (fresh) { L.sx = o.x; L.sy = o.y; }
    L.instant = false;
    cancelAnimationFrame(L.raf); L.raf = requestAnimationFrame(loop);
  };

  function apply(A, kf, now, jump) {
    var tx = Array.isArray(kf.x) ? kf.x[1] : kf.x, ty = Array.isArray(kf.y) ? kf.y[1] : kf.y, willMove = (tx != null || ty != null) && kf.d && !jump;
    if (kf.f != null) A.f = !!kf.f;
    if (kf.v != null) { if (kf.v && A.vis === false && !jump) { A.in = now; sfx('pop'); } A.vis = !!kf.v; }
    if (Array.isArray(kf.x) && !jump) A.x = kf.x[0];
    if (Array.isArray(kf.y) && !jump) A.y = kf.y[0];
    if (willMove) {
      var p = kf.p || A.p, fast = !!FAST[p], x1 = tx != null ? tx : A.x;
      A.mv = { x0: A.x, x1: x1, y0: A.y, y1: ty != null ? ty : A.y, s0: A.s, s1: kf.s != null ? kf.s : A.s, t0: now + (fast ? ANT : 0), d: kf.d, arc: kf.arc || 0,
        then: kf.then || kf.p || A.p, fast: fast, ant: fast ? ANT : 0, back: fast ? Math.max(-.03, Math.min(.03, -(x1 - A.x) / 3)) : 0, step: -1, started: now };
      if (kf.p) A.p = kf.p;
      if (fast) setTimeout(function () { sfx('whoosh', kf.d); }, ANT);
    } else {
      if (tx != null) A.x = tx; if (ty != null) A.y = ty; if (kf.s != null) A.s = kf.s;
      A.p = jump && kf.then ? kf.then : kf.p || A.p;
    }
  }

  /* 主角：正在說話的人 → 正在動的人 → 這一格指定的 → 上一個主角 → 第一個角色 */
  function pickHero(now) {
    var sp = window.SPEAKER, keys = Object.keys(L.lv.a), k, best = null, bt = -1;
    function ok(k) { var A = L.act[k]; return A && !A.el.hidden && A.vis !== false; }
    for (k in WHO) if (WHO[k] === sp && ok(k) && L.lv.a[k]) return k;
    keys.forEach(function (k) { var A = L.act[k]; if (ok(k) && A.mv && A.mv.started > bt && (!A.prop || best === null)) { best = k; bt = A.mv.started; } });
    if (best) return best;
    if (L.lv.hero && ok(L.lv.hero)) return L.lv.hero;
    if (L.hero && L.lv.a[L.hero] && ok(L.hero)) return L.hero;
    for (var i = 0; i < keys.length; i++) if (ok(keys[i]) && !L.act[keys[i]].prop) return keys[i];
    return null;
  }

  function loop(now) {
    if (!L.el || L.el.hidden || !document.body.contains(L.el)) return;
    var cam = camAt(now), z = zoomAt(now), v = L.view;
    L.world.style.transform = 'translateX(' + (-cam * 100 / 3).toFixed(3) + '%)';
    L.cam.style.transformOrigin = (v.ox * 100).toFixed(2) + '% ' + (v.oy * 100).toFixed(2) + '%';
    L.cam.style.transform = 'scale(' + z.toFixed(4) + ')';
    var t = now - L.t0, speaker = window.SPEAKER;
    if (window.SFX) window.SFX.duck(!!speaker);
    Object.keys(L.act).forEach(function (key) {
      var A = L.act[key]; if (A.el.hidden) return;
      while (A.ki < A.keys.length && (A.keys[A.ki].t || 0) <= t) { apply(A, A.keys[A.ki], now); A.ki++; }
    });
    var hero = pickHero(now); L.hero = hero;
    Object.keys(L.act).forEach(function (key) {
      var A = L.act[key]; if (A.el.hidden) return;
      var P = pose(key, A.p), name = P.base, bob = 0, lift = 0, moving = false, sx = 1, sy = 1, skew = 0, dx = 0;
      if (A.mv) {
        var m = A.mv;
        if (now < m.t0) {                                         // 預備：往反方向縮、蹲低
          var a = sine((now - (m.t0 - m.ant)) / m.ant); dx = m.back * a; sy = 1 - .08 * a; sx = 1 + .05 * a; moving = true;
        } else {
          var q = Math.min(1, (now - m.t0) / m.d), e = m.fast ? inOut(q) : m.arc ? q : sine(q);
          A.x = m.x0 + (m.x1 - m.x0) * e; A.y = m.y0 + (m.y1 - m.y0) * e; A.s = m.s0 + (m.s1 - m.s0) * e; moving = true;
          lift = m.arc * Math.sin(Math.PI * q);
          if (m.fast) { var st = Math.sin(Math.PI * q); sx = 1 + .18 * st; sy = 1 - .07 * st; dx = m.back * (1 - Math.min(1, q * 4)); }
          if (q >= 1) {
            var went = Math.abs(m.x1 - m.x0) > .005 || Math.abs(m.y1 - m.y0) > .005;
            if (went && !A.prop) A.st = { t0: now, amp: (m.fast ? 4.5 : 2.2) * (m.x1 >= m.x0 ? 1 : -1) * (A.f ? -1 : 1), land: m.fast };
            if (m.fast || (A.prop && (m.arc || m.y1 > m.y0 + .05))) sfx('thud', A.prop ? .6 : 1);
            A.p = m.then; A.mv = null; moving = false; lift = 0; dx = 0; sx = sy = 1; P = pose(key, A.p); name = P.base;
          }
        }
      }
      if (moving && P.walk && now >= A.mv.t0) {
        var n = Math.floor((now - A.mv.t0) / 270) % 2; name = P.walk[n]; bob = n ? -0.6 : 0;
        if (n !== A.mv.step) { A.mv.step = n; sfx('step'); }
      } else if (moving && FAST[A.p] && now >= A.mv.t0) bob = Math.abs(Math.sin((now - A.mv.t0) / 70)) * -1.5;
      else if (P.walk) name = P.walk[0];
      if (P.loop) name = P.loop[Math.floor(now / 320) % 2];
      if (A.st) {                                                 // 停下後的餘波：晃 1–2 下，越來越小
        var u = now - A.st.t0;
        if (u > 650) A.st = null;
        else { skew = A.st.amp * Math.exp(-u / 170) * Math.cos(u / 260 * 2 * Math.PI); if (A.st.land) sy *= 1 - .05 * Math.exp(-u / 110); }
      }
      var talking = !A.prop && !L.quiet && speaker && speaker === WHO[key];
      if (talking && P.open) { if (Math.floor(now / 140) % 3 !== 2) name = (Math.floor(now / 140) % 2) ? P.open : P.base; }
      else if (talking) bob += Math.sin(now / 90) > 0 ? -0.5 : 0;
      if (!moving && !talking && P.blink) { if (now > A.nb) { if (now < A.nb + 150) name = P.blink; else A.nb = now + 2200 + Math.random() * 3000; } }
      A.el.style.visibility = A.vis === false ? 'hidden' : '';
      if (!name) return;
      var isHero = key === hero, breathe = moving || A.prop ? 1 : 1 + Math.sin(now / 700 + A.ph) * (isHero ? .006 : .0025);
      var url = src(name);
      if (A.cur !== url) { A.el.src = url; A.cur = url; }
      var cls = 'spr' + (isHero ? ' hero' : A.prop ? ' pdim' : ' dim');
      if (A.el.className !== cls) A.el.className = cls;
      var h = A.prop ? A.s : H * A.s, feet = A.prop ? (P.feet || .95) : FEET, rise = 0, op = 1;
      if (A.in) { var w = Math.min(1, (now - A.in) / IN_MS), o2 = outQ(w); op = o2; rise = (1 - o2) * 3; if (w >= 1) A.in = 0; }
      A.el.style.height = (h * 100) + '%';
      A.el.style.left = ((A.x + dx) * 100) + '%';
      A.el.style.top = ((A.y - lift - h * feet) * 100) + '%';
      A.el.style.opacity = op === 1 ? '' : op.toFixed(3);
      A.el.style.zIndex = A.z != null ? A.z : Math.round(A.y * 1000) + (A.prop ? 1 : 0);
      A.el.style.transform = 'translateX(-50%) translateY(' + (bob + rise).toFixed(2) + '%)' + (A.f ? ' scaleX(-1)' : '') +
        (skew ? ' skewX(' + skew.toFixed(2) + 'deg)' : '') + ' scale(' + sx.toFixed(4) + ',' + (sy * breathe).toFixed(4) + ')';
    });
    /* 聚光燈跟著主角（換算推近後的位置），慢慢滑過去 */
    if (hero) {
      var p = screen(L.act[hero], cam), tx = v.ox + (p.x - v.ox) * z, ty = v.oy + (p.y - v.oy) * z;
      L.sx += (tx - L.sx) * .08; L.sy += (ty - L.sy) * .08;
    }
    L.spot.style.background = 'radial-gradient(ellipse 46% 78% at ' + (L.sx * 100).toFixed(1) + '% ' + (L.sy * 100).toFixed(1) + '%, rgba(255,240,210,.14) 0%, rgba(255,240,210,0) 34%, rgba(30,18,8,.34) 72%, rgba(22,12,4,.62) 100%)';
    L.raf = requestAnimationFrame(loop);
  }
})();
