/* 分層動畫：沒有人的背景＋去背角色，角色會走路、眨眼、說話時嘴巴開合。
   素材清單在 live-sets.js（tools/build_layers.py 產生）。
   在 shot 裡寫 live: { bg: 背景名, cam: [起, 迄], cd: 鏡頭移動毫秒, hero: 主角, a: { 角色: [關鍵格…] } }
   角色：g 喬治、t 老師、r 小如、q 小晴、m 阿明、w 大偉、mo 媽媽、d 爸爸、c 店員；道具用道具名（ball、box…）
   關鍵格：{ t: 第幾毫秒開始, p: 動作, x: 位置(0~1，整個寬背景), d: 移動毫秒, then: 走完換的動作,
            r: 道具轉幾度, q: 道具壓扁(0~1), n: 被碰到時身體輕晃的幅度, f: 1 左右翻面, rate: 走路快慢（.7 趕路）, y: 腳的高度(0~1), s: 大小, arc: 移動時往上拋的高度, v: 0 藏起來／1 出現, z: 前後順序（數字大的在前面） }
   表情：live-face.js 寫每一格每個角色的情緒（live.e），貼片在 face-sets.js（tools/build_faces.py 產生），
         情緒開始時頭旁邊冒出小符號、身體有小反應，鏡頭推近到臉。
   走路：walk-sets.js（tools/build_walks.py 產生）有一整圈步態。步數＝距離÷真實步幅，起步和最後一步較小，
         身體前進多少由踩在地上的那隻腳決定（不滑步），腳跟著地時出聲；時間由步數決定，d 只是備用。
   導演規則：
   動作　衝刺先往反方向縮一下（預備）再拉長衝出；停下時身體晃 1–2 下再站穩（0.6 秒內）。
   光線　一次只有一個主角（正在說話的人 → 正在動的人 → 上一個主角），主角最亮，其他人變暗；聚光燈跟著主角，四角最暗。
   鏡頭　每一格只有一種運鏡：有寫 cam 起迄就平移，沒有就慢慢推近 1.00→1.08；換格用淡出交疊，不硬切。
   聲音　交給 sfx.js：出現「啵」、衝刺「咻」、落地「咚」、走路腳步聲。 */
(function () {
  var WHO = { g: 'le', t: 'tea', r: 'ru', q: 'qing', m: 'ming', w: 'wei', mo: 'mom', d: 'dad', c: 'clerk' };
  var DEF = { S01_hall: { s: 1, y: .865 }, S02_call: { s: 1.18, y: .90 }, S03_oops: { s: 1.05, y: .845 }, S04_join: { s: .98, y: .875 }, S05_laugh: { s: 1.14, y: .89 }, S06_help: { s: 1.17, y: .905 }, S07_nose: { s: 1.17, y: .90 }, S08_share: { s: 1.2, y: .915 }, S09_prank: { s: 1.07, y: .885 }, S10_friend: { s: 1, y: .89 }, S11_busy: { s: 1.12, y: .88 }, S12_truth: { s: 1.13, y: .885 }, S13_shop: { s: 1.12, y: .89 }, S14_phone: { s: 1.1, y: .885 }, S15_fire: { s: 1.06, y: .88 } };
  var NAME = { g: '喬治', t: '老師', r: '小如', q: '小晴', m: '阿明', w: '大偉', mo: '媽媽', d: '爸爸', c: '店員' };
  var FAST = { rush: 1, grab: 1, lunge: 1, rush_take: 1 };
  var H = 0.72, FEET = 1480 / 1536;   // 角色圖高度（佔畫面高）、腳在圖裡的位置
  var ANT = 170, PUSH = 1.08, PUSH_MS = 6500, IN_MS = 260;
  var CLOSE = 1.45, CLOSE_ASK = 1.25, CLOSE_MS = 2600;   // 情緒強的格子：推近到臉
  var STRONG = { happy: 1, sad: 1, worry: 1, angry: 1, surprise: 1, shy: 1, cry: 1 };
  var MARK = {
    happy: '<path d="M20 4l4 12 12 4-12 4-4 12-4-12L4 20l12-4z" fill="#FFD35A" stroke="#C98A1B" stroke-width="1.6"/>',
    angry: '<g fill="none" stroke="#D8412F" stroke-width="4.4" stroke-linecap="round"><path d="M15 5q1 10-10 10M25 5q-1 10 10 10M15 35q1-10-10-10M25 35q-1-10 10-10"/></g>',
    surprise: '<g stroke="#E8912D" stroke-width="5" stroke-linecap="round"><path d="M20 5v18M7 11l5 13M33 11l-5 13"/></g>',
    worry: '<path d="M20 4c7 11 10 15 10 21a10 10 0 0 1-20 0c0-6 3-10 10-21z" fill="#9FD6F2" stroke="#4C93BD" stroke-width="2"/><path d="M15 25a5 5 0 0 0 4 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    sad: '<g stroke="#6F86B8" stroke-width="3.6" stroke-linecap="round"><path d="M8 5v20M16 5v28M24 5v24M32 5v16"/></g>',
    think: '<text x="20" y="33" font-size="36" font-weight="700" text-anchor="middle" fill="#4C93BD" stroke="#fff" stroke-width="1.2" font-family="sans-serif">?</text>'
  };
  MARK.cry = MARK.sad;
  var L = { set: null, dir: '', el: null, cam: null, world: null, spot: null, act: {}, view: { from: 0, to: 0, t0: 0, d: 1, push: 0, ox: .5, oy: .5 }, t0: 0, raf: 0, hero: null, sx: .5, sy: .45 };

  function sets() { return window.LIVE_SETS || {}; }
  function sfx(name, a) { if (window.SFX && !L.instant) window.SFX[name](a); }
  function src(path) { var i = path.indexOf('/'); return 'anim/' + path.slice(0, i) + '/layers/' + path.slice(i + 1) + '.webp'; }
  function rigOf(P) { var W = window.WALKS || {}; return P.walk ? P.walk.filter(function (n) { return W[n]; })[0] || '' : ''; }
  function walkSrc(n, g, i) { var k = n.indexOf('/'); return 'anim/' + n.slice(0, k) + '/walk/' + n.slice(k + 1) + '/' + g + (i < 10 ? '0' : '') + i + '.webp'; }
  var FR = {};                                                    // 走路影格先載好、先解碼，換格才不會閃
  function preWalk(n) {
    if (FR[n]) return; FR[n] = {};
    ['a', 'b', 's'].forEach(function (g) { if (window.WALKS[n][g]) for (var i = 0; i < window.WALK_N; i++) { var u = walkSrc(n, g, i), im = new Image(); im.src = u; if (im.decode) im.decode().catch(function () {}); FR[n][u] = im; } });
  }
  /* 把一段路分成幾步：回傳每一小格的影格和走到哪裡（0~1） */
  function planWalk(n, dist, h) {
    var W = window.WALKS[n], N = window.WALK_N, half = N / 2, sneak = !!W.s, big = sneak ? 's' : 'b', small = sneak ? 's' : 'a';
    var lb = W[big].d * h / 2, ls = W[small].d * h / 2, k = dist < ls * 1.6 ? 1 : dist < ls + lb * .75 ? 2 : Math.max(2, Math.round((dist - ls) / lb) + 1), g0 = k <= 2 && dist < (ls + lb) * .8 ? small : big;
    var i0 = Math.round(N * .3), fr = [], at = [0], hit = [], total = k * half;
    for (var i = 0; i < total; i++) {
      var j = (i0 + i) % N, g = i < half * .5 || i >= total - half * .5 ? small : g0, G = W[g], c = ((G.c[j + 1] == null ? 1 : G.c[j + 1]) - G.c[j]) * .6 + .4 / N;
      fr.push([g, j]); at.push(at[i] + c * G.d); if (j % half === 0) hit.push(i);
    }
    for (i = 0; i <= total; i++) at[i] /= at[total] || 1;
    return { n: n, fr: fr, at: at, hit: hit, d: k * (sneak ? 640 : h > .82 ? 540 : g0 === 'a' ? 440 : 480) + 120 };
  }
  function preload(set) {
    if (set._pre) return; set._pre = 1;
    Object.keys(set.pose).forEach(function (k) { Object.keys(set.pose[k]).forEach(function (p) {
      var o = set.pose[k][p]; var rig = rigOf(o); if (rig) preWalk(rig);
      [o.base, o.open, o.blink].concat(rig ? (o.base ? [] : [rig]) : o.walk || [], o.loop || [], o.seq || []).forEach(function (n) { if (n) { var im = new Image(); im.src = src(n); } });
    }); });
  }
  /* 角色的盒子：底圖＋眉眼貼片＋嘴巴貼片＋情緒符號 */
  function mk() {
    var d = document.createElement('div'); d.className = 'spr';
    d.innerHTML = '<img alt=""><i class="fc"></i><i class="fc"></i><b class="mk"></b>';
    d.firstChild.onload = function () { d.style.aspectRatio = this.naturalWidth + ' / ' + this.naturalHeight; };
    return d;
  }
  function same(n) { return (window.FACE_AS || {})[n] || n; }
  function headOf(A) { return (window.HEADS || {})[same(A.name)] || [.5, .2]; }
  function headXY(A, cam) {
    var h = H * A.s, hd = headOf(A), im = A.el.firstChild, ar = im.naturalWidth ? im.naturalWidth / im.naturalHeight : .667, dx = (hd[0] - .5) * h * ar * .5625 * (A.f ? -1 : 1);
    return { x: A.x * 1.5 - cam * .5 + dx, y: A.y - h * FEET + h * (hd[1] + .1) };
  }
  /* key：這張臉用哪一組貼片；up／lo：眉眼、嘴巴要不要貼 */
  function face(A, key, up, lo) {
    key = same(key); var S = (window.FACE_SETS || {})[key], n = A.emo ? window.FACE_EMO.indexOf(A.emo) : -1, on = S && n >= 0, id = on ? key + n : '';
    var a = A.el.children[1], b = A.el.children[2], C = window.FACE_CELL, N = window.FACE_EMO ? window.FACE_EMO.length : 1;
    if (id !== A.fid) {
      A.fid = id;
      if (on) [a, b].forEach(function (e, r) {
        e.style.cssText = 'left:' + S[0] / S[2] * 100 + '%;top:' + S[1] / S[3] * 100 + '%;width:' + C / S[2] * 100 + '%;height:' + C / S[3] * 100 + '%;background-image:url(anim/' + key.replace('/', '/faces/') + '.webp);background-size:' + N * 100 + '% 200%;background-position:' + n / (N - 1) * 100 + '% ' + r * 100 + '%';
        if (A.fe !== A.emo && e.animate) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'cubic-bezier(.22,1,.36,1)' });
      });
      A.fe = on ? A.emo : '';
    }
    a.hidden = !(on && up); b.hidden = !(on && lo);
  }
  function faceY(A, y) {                                          // 走路時頭會上下，臉跟著走
    if (A.fy === y) return; A.fy = y; var t = y ? 'translateY(' + (y / window.FACE_CELL * 100).toFixed(1) + '%)' : '';
    A.el.children[1].style.transform = t; A.el.children[2].style.transform = t;
  }
  function setEmo(A, e, now, jump) {
    if (e === A.emo) return;
    A.emo = e; var m = A.el.children[3], k = MARK[e];
    A.mk = 0; m.className = 'mk'; m.innerHTML = '';
    if (jump) return;
    A.re = { t0: now, e: e };
    if (k) { m.innerHTML = '<svg viewBox="0 0 40 40">' + k + '</svg>'; A.mk = now; sfx('pop'); }
  }
  function inOut(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }        // A→B
  function sine(x) { return .5 - .5 * Math.cos(Math.PI * x); }                                     // 走路：起步、停步都柔和
  function outQ(x) { return 1 - Math.pow(1 - x, 4); }                                              // 進場 ≈ cubic-bezier(.22,1,.36,1)
  function pose(key, p) { var P = L.set.pose[key] || {}; return P[p] || P._ || {}; }
  function camAt(now) { var v = L.view, k = Math.min(1, (now - v.t0) / v.d); return v.from + (v.to - v.from) * inOut(k); }
  function zoomAt(now) { var v = L.view; return v.push ? 1 + ((v.close || PUSH) - 1) * inOut(Math.min(1, (now - v.t0) / (v.close ? CLOSE_MS : PUSH_MS))) : 1; }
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
    L.t0 = now; L.quiet = !!(shot.think && !shot.say); L.lv = lv; L.lead = leadOf(shot);
    Object.keys(L.act).forEach(function (k) { if (!lv.a[k]) { L.act[k].el.hidden = true; L.act[k].shown = false; } });
    Object.keys(lv.a).forEach(function (k) {
      var A = L.act[k];
      if (!A) { A = L.act[k] = { el: mk(), k: k, ph: Math.random() * 6, nb: now + 1500 + Math.random() * 2500 }; L.world.appendChild(A.el); }
      var keys = lv.a[k], f0 = keys[0], P0 = pose(k, f0.p), was = A.shown && A.vis !== false;
      A.keys = keys; A.ki = 0; A.el.hidden = false; A.mv = null; A.st = null;
      A.prop = !!P0.prop; A.p = f0.p; A.f = !!f0.f;
      A.y = f0.y != null ? f0.y : L.def.y; A.s = f0.s != null ? f0.s : (A.prop ? .12 : L.def.s);
      A.x = Array.isArray(f0.x) ? f0.x[0] : f0.x; A.vis = f0.v == null ? true : !!f0.v; A.z = f0.z; A.r = f0.r || 0; A.q = f0.q || 1; A.pp = null; A.nd = null;
      A.name = P0.base || rigOf(P0) || (P0.walk && P0.walk[0]) || (P0.seq && P0.seq[0]) || '';
      A.ek = (lv.e && lv.e[k]) || []; A.ei = 0; A.re = null;
      if (!was) A.emo = null;                                    // 重新出場：情緒從頭開始
      if (!A.ek.length || A.ek[0][0] > 0) setEmo(A, A.ek.length ? A.emo : null, now, true);
      A.in = was || instant || !A.vis ? 0 : now;                 // 這一格才出現的人：淡入＋往上浮
      if (A.in && !A.prop) sfx('pop');
      A.shown = true;
    });
    if (instant) {
      Object.keys(lv.a).forEach(function (k) { var A = L.act[k]; A.keys.forEach(function (kf) { apply(A, kf, now, true); }); A.ki = A.keys.length; if (A.ek.length) { setEmo(A, A.ek[A.ek.length - 1][1], now, true); A.ei = A.ek.length; } });
      L.view.t0 = now - L.view.d;
    }
    /* 推近的中心：這一格的主角 */
    var h = pickHero(now), hA = h && L.act[h], last = hA && hA.ek.length ? hA.ek[hA.ek.length - 1][1] : '';
    L.view.close = hA && !pan && !hA.prop && STRONG[last] ? (shot.pause ? CLOSE_ASK : CLOSE) : 0;
    if (L.view.close && shot.cap && ((shot.say || []).length || (shot.think || []).length) && headXY(hA, L.view.from).y < .3) L.view.close = 0;   // 上面有旁白又是高個子：不推近，免得擋到臉
    var walks = Object.keys(lv.a).some(function (k) { return lv.a[k].some(function (f) { return f.d && f.p && pose(k, f.p).walk; }); });
    if (walks) L.view.close = 0;                                 // 有人走路：要看得到腳，不推近到臉
    if (L.view.close) {                                          // 臉太靠邊就先把鏡頭擺過去，推近時才不會被切掉
      var fx = headXY(hA, L.view.from).x, off = fx > .74 ? fx - .74 : fx < .26 ? fx - .26 : 0;
      L.view.from = L.view.to = Math.max(0, Math.min(1, L.view.from + off * 2));
    }
    var o = h ? (L.view.close ? headXY(hA, camAt(now)) : screen(hA, camAt(now))) : { x: .5, y: .5 };
    L.view.ox = Math.max(.1, Math.min(.9, o.x)); L.view.oy = Math.max(L.view.close ? 0 : .25, Math.min(.7, o.y < .3 && L.view.close ? 0 : o.y));
    if (walks) L.view.oy = .9;
    if (fresh) { L.sx = o.x; L.sy = o.y; }
    L.instant = false;
    cancelAnimationFrame(L.raf); L.raf = requestAnimationFrame(loop);
  };

  function apply(A, kf, now, jump) {
    var tx = Array.isArray(kf.x) ? kf.x[1] : kf.x, ty = Array.isArray(kf.y) ? kf.y[1] : kf.y, willMove = (tx != null || ty != null) && kf.d && !jump;
    if (kf.f != null) A.f = !!kf.f;
    if (kf.v != null) { if (kf.v && A.vis === false && !jump) { A.in = now; sfx('pop'); } A.vis = !!kf.v; }
    if (kf.z != null) A.z = kf.z; if (kf.r != null) A.r = kf.r; if (kf.q != null) A.q = kf.q;
    if (kf.n && !jump) { A.nd = { t0: now, amp: kf.n }; sfx('thud', .35); }
    if (Array.isArray(kf.x) && !jump) A.x = kf.x[0];
    if (Array.isArray(kf.y) && !jump) A.y = kf.y[0];
    if (willMove) {
      var p = kf.p || A.p, fast = !!FAST[p], x1 = tx != null ? tx : A.x;
      A.mv = { x0: A.x, x1: x1, y0: A.y, y1: ty != null ? ty : A.y, s0: A.s, s1: kf.s != null ? kf.s : A.s, t0: now + (fast ? ANT : 0), d: kf.d, arc: kf.arc || 0,
        then: kf.then || kf.p || A.p, fast: fast, ant: fast ? ANT : 0, back: fast ? Math.max(-.03, Math.min(.03, -(x1 - A.x) / 3)) : 0, step: -1, started: now };
      if (kf.p) A.p = kf.p;
      var rig = rigOf(pose(A.k, A.p));
      if (rig) {                                                  // 走路：依距離算步數；臉一定朝著前進方向，走完恢復原本寫的方向
        var m = A.mv, X = (m.x1 - m.x0) * 2.667, Y = (m.y1 - m.y0) * 1.6, nx = A.keys && A.keys[A.keys.indexOf(kf) + 1];
        m.w = planWalk(rig, Math.sqrt(X * X + Y * Y), H * (m.s0 + m.s1) / 2); m.d = m.w.d * (kf.rate || 1); m.f0 = A.f; if (Math.abs(X) > .02) A.f = X * window.WALKS[rig].f < 0;
        if (nx && nx.t && nx.t - (kf.t || 0) < m.d) m.d = nx.t - (kf.t || 0) - 40;
      }
      if (fast) setTimeout(function () { sfx('whoosh', kf.d); }, ANT);
    } else {
      if (tx != null) A.x = tx; if (ty != null) A.y = ty; if (kf.s != null) A.s = kf.s;
      A.p = jump && kf.then ? kf.then : kf.p || A.p;
    }
  }

  /* 這一格在講誰：說話或心裡想的人；只有旁白就看先提到誰的名字 */
  function leadOf(shot) {
    var b = (shot.say || [])[0] || (shot.think || [])[0], k, t = shot.pause ? shot.pause.q : shot.cap || '', best = null, at = 999;
    if (b) { for (k in WHO) if (WHO[k] === b[0] && shot.live.a[k]) return k; }
    for (k in NAME) { var i = t.indexOf(NAME[k]); if (i >= 0 && i < at && shot.live.a[k]) { at = i; best = k; } }
    return best;
  }
  /* 主角：正在說話的人 → 這一格在講的人 → 正在動的人 → 這一格指定的 → 上一個主角 → 第一個角色 */
  function pickHero(now) {
    var sp = window.SPEAKER, keys = Object.keys(L.lv.a), k, best = null, bt = -1;
    function ok(k) { var A = L.act[k]; return A && !A.el.hidden && A.vis !== false; }
    for (k in WHO) if (WHO[k] === sp && ok(k) && L.lv.a[k]) return k;
    if (L.lead && ok(L.lead)) return L.lead;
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
      while (A.ei < A.ek.length && A.ek[A.ei][0] <= t) { setEmo(A, A.ek[A.ei][1], now); A.ei++; }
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
          if (m.w) {                                              // 起步、停步稍慢，中間等速；位置跟著腳
            var wq = q < .12 ? q * q / .2112 : q > .88 ? 1 - (1 - q) * (1 - q) / .2112 : (q - .06) / .88; m.i = Math.min(m.w.fr.length - 1, Math.floor(wq * m.w.fr.length)); e = q >= 1 ? 1 : m.w.at[m.i];
          }
          A.x = m.x0 + (m.x1 - m.x0) * e; A.y = m.y0 + (m.y1 - m.y0) * e; A.s = m.s0 + (m.s1 - m.s0) * e; moving = true;
          lift = m.arc * Math.sin(Math.PI * q);
          if (m.fast) { var st = Math.sin(Math.PI * q); sx = 1 + .18 * st; sy = 1 - .07 * st; dx = m.back * (1 - Math.min(1, q * 4)); }
          if (q >= 1) {
            var went = Math.abs(m.x1 - m.x0) > .005 || Math.abs(m.y1 - m.y0) > .005;
            if (went && !A.prop) A.st = { t0: now, amp: (m.fast ? 4.5 : m.w ? .8 : 2.2) * (m.x1 >= m.x0 ? 1 : -1) * (A.f ? -1 : 1), land: m.fast };
            if (m.fast || (A.prop && (m.arc || m.y1 > m.y0 + .05))) sfx('thud', A.prop ? .6 : 1);
            if (m.w) { A.f = m.f0; var nk = A.keys[A.ki]; if (nk && nk.f != null && !nk.p && nk.x == null) { apply(A, nk, now); A.ki++; } }   // 走到了就轉身，不用等
            A.p = m.then; A.mv = null; moving = false; lift = 0; dx = 0; sx = sy = 1; P = pose(key, A.p); name = P.base;
          }
        }
      }
      if (A.pp !== A.p) { A.pp = A.p; A.pt = now; }
      var wf = null, rg = rigOf(P);
      if (moving && A.mv.w && rg) {
        var w = A.mv.w, fr = w.fr[A.mv.i || 0]; name = P.base || rg; wf = walkSrc(rg, fr[0], fr[1]); wf = { u: wf, y: window.WALKS[rg][fr[0]].dy[fr[1]] };
        for (var hi = 0; hi < w.hit.length; hi++) if (w.hit[hi] <= A.mv.i && w.hit[hi] > A.mv.step) { A.mv.step = w.hit[hi]; sfx('step'); }
      } else if (moving && P.walk && now >= A.mv.t0) {
        var n = Math.floor((now - A.mv.t0) / 270) % 2; name = P.walk[n]; bob = n ? -0.6 : 0;
        if (n !== A.mv.step) { A.mv.step = n; sfx('step'); }
      } else if (moving && FAST[A.p] && now >= A.mv.t0) bob = Math.abs(Math.sin((now - A.mv.t0) / 70)) * -1.5;
      else if (P.walk) name = P.base || rg || P.walk[0];
      if (P.seq) { var sq = 0, el = now - A.pt; while (sq < P.seq.length - 1 && el >= P.ms[sq]) { el -= P.ms[sq]; sq++; } name = P.seq[sq]; }
      if (P.loop) name = P.loop[Math.floor(now / 320) % 2];
      if (A.st) {                                                 // 停下後的餘波：晃 1–2 下，越來越小
        var u = now - A.st.t0;
        if (u > 650) A.st = null;
        else { skew = A.st.amp * Math.exp(-u / 170) * Math.cos(u / 260 * 2 * Math.PI); if (A.st.land) sy *= 1 - .05 * Math.exp(-u / 110); }
      }
      if (A.nd) { var un = (now - A.nd.t0) / 420; if (un >= 1) A.nd = null; else { skew += A.nd.amp * Math.sin(un * 2.5 * Math.PI) * (1 - un) * (1 - un); } }
      var talking = !A.prop && !L.quiet && speaker && speaker === WHO[key];
      var still = name, blinking = false;
      if (talking && P.open) { if (Math.floor(now / 140) % 3 !== 2) name = (Math.floor(now / 140) % 2) ? P.open : P.base; }
      else if (talking) bob += Math.sin(now / 90) > 0 ? -0.5 : 0;
      if (!moving && !talking && P.blink) { if (now > A.nb) { if (now < A.nb + 150) { name = P.blink; blinking = true; } else A.nb = now + 2200 + Math.random() * 3000; } }
      A.el.style.visibility = A.vis === false ? 'hidden' : '';
      if (!name) return;
      var isHero = key === hero, breathe = moving || A.prop ? 1 : 1 + Math.sin(now / 700 + A.ph) * (isHero ? .006 : .0025);
      var url = wf ? wf.u : src(name);
      if (wf && FR[rg][url] && !FR[rg][url].complete) url = A.cur || url;
      if (A.cur !== url) { A.el.firstChild.src = url; A.cur = url; }
      A.name = still;
      if (!A.prop) { face(A, wf && P.base ? '' : still, !blinking, !(talking && P.open)); faceY(A, wf ? wf.y : 0); }
      if (A.re) {                                                 // 情緒一來，身體跟著小小反應一下
        var ru = (now - A.re.t0) / 520, amp = Math.max(0, 1 - ru), w0 = Math.sin(Math.PI * Math.min(1, ru));
        if (ru >= 1) A.re = null;
        else if (A.re.e === 'surprise') { bob -= 2.2 * w0; sy *= 1 + .025 * w0; }
        else if (A.re.e === 'happy') bob -= Math.abs(Math.sin(ru * 2 * Math.PI)) * 1.6 * amp;
        else if (A.re.e === 'angry') dx += Math.sin(ru * 8 * Math.PI) * .0035 * amp;
        else if (A.re.e === 'worry') dx += Math.sin(ru * 6 * Math.PI) * .0018 * amp;
        else if (A.re.e === 'sad' || A.re.e === 'cry' || A.re.e === 'shy') sy *= 1 - .018 * w0;
      }
      if (A.mk) {
        var mu = now - A.mk, me = A.el.children[3], hd = headOf(A), left = A.x * 1.5 - cam * .5 > .8 !== A.f;
        var pop = mu < 200 ? outQ(mu / 200) * 1.15 : mu < 320 ? 1.15 - .15 * (mu - 200) / 120 : mu > 2400 ? Math.max(0, 1 - (mu - 2400) / 150) : 1;
        if (A.emo === 'sad' || A.emo === 'cry') me.style.left = hd[0] * 100 + '%'; else me.style.left = 'calc(' + hd[0] * 100 + '% ' + (left ? '-' : '+') + ' var(--mk) * 1.5)';
        me.style.top = 'calc(' + hd[1] * 100 + '% - var(--mk) * .1)';
        me.style.transform = 'translate(-50%,-50%) translateY(' + (Math.sin(mu / 260) * 6).toFixed(1) + '%) scale(' + pop.toFixed(3) + ')';
        if (mu > 2560) { A.mk = 0; me.innerHTML = ''; }
      }
      var cls = 'spr' + (isHero ? ' hero' : A.prop ? ' pdim' : ' dim');
      if (A.el.className !== cls) A.el.className = cls;
      var h = A.prop ? A.s : H * A.s, feet = A.prop ? (P.feet || .95) : FEET, rise = 0, op = 1;
      if (A.in) { var w = Math.min(1, (now - A.in) / IN_MS), o2 = outQ(w); op = o2; rise = (1 - o2) * 3; if (w >= 1) A.in = 0; }
      A.el.style.height = (h * 100) + '%'; A.el.style.setProperty('--mk', (h * L.el.clientHeight * .055).toFixed(1) + 'px');
      A.el.style.left = ((A.x + dx) * 100) + '%';
      A.el.style.top = ((A.y - lift - h * feet) * 100) + '%';
      A.el.style.opacity = op === 1 ? '' : op.toFixed(3);
      A.el.style.zIndex = A.z != null ? A.z : Math.round(A.y * 1000) + (A.prop ? 1 : 0);
      A.el.style.transform = 'translateX(-50%) translateY(' + (bob + rise).toFixed(2) + '%)' + (A.f ? ' scaleX(-1)' : '') +
        (A.r ? ' rotate(' + A.r + 'deg)' : '') + (skew ? ' skewX(' + skew.toFixed(2) + 'deg)' : '') + ' scale(' + sx.toFixed(4) + ',' + (sy * breathe * A.q).toFixed(4) + ')';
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
