/* 情境 2–4 的分層動畫走位（掛到 EP.xxx.shots[第幾格].live）。沒寫的格子照舊用圖片。 */
(function (EP) {
  function put(ep, m) { Object.keys(m).forEach(function (i) { var s = ep.shots[+i]; if (s) s.live = m[i]; }); }
  function L(cam, a, cd) { return { cam: Array.isArray(cam) ? cam : [cam], cd: cd, a: a }; }
  // 球來回傳：from/to 兩個 x，n 次，每次 dur 毫秒，從 t0 開始；最後 hide=1 會在最後一傳後藏起來
  function ball(xs, t0, dur, y, end) {
    var k = [{ p: '_', x: xs[0], y: y, s: .1 }], t = t0 || 300;
    for (var i = 1; i < xs.length; i++) { k.push({ t: t, x: [xs[i - 1], xs[i]], d: dur, arc: .09 }); t += dur + 250; }
    if (end) k.push({ t: t - 250, v: 0 });
    return k;
  }

  /* ---------- 情境 2：老師叫我（S02_call） ---------- */
  var T = { p: 'stand', x: .215 }, R = [{ p: 'seat', x: .705 }];
  function S2(g, t, r) { return { t: t || [T], g: g, r: r || R }; }
  put(EP.call, {
    0: L([.05, .2], S2([{ p: 'seat_twirl', x: .49 }]), 4500),
    1: L([.3, .38], S2([{ p: 'seat_twirl', x: .49 }]), 3000),
    2: L([.3, .1], S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'listen', x: .215 }, { t: 1600, p: 'stand' }]), 2200),
    3: L(.1, S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'call', x: .215 }])),
    4: L([.3, .4], S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'stand', x: .215 }]), 2500),
    5: L([.1, .18], S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'walk', x: [.215, .29], d: 1300, then: 'call' }]), 2000),
    6: L([.4, .5], S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'stand', x: .29 }], [{ p: 'seat', x: .705 }, { t: 600, p: 'seat_turn' }]), 2000),
    7: L([.3, .2], S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'listen', x: .29 }], [{ p: 'seat_turn', x: .705 }]), 3000),
    8: L(.2, S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'listen', x: .29 }], [{ p: 'seat_turn', x: .705 }])),
    14: L(.35, { g: [{ p: 'seat_twirl', x: .49 }, { t: 1800, p: 'seat_ready' }] }),
    15: L(.35, { g: [{ p: 'seat_ready', x: .49 }] }),
    16: L(.35, { g: [{ p: 'seat_ready', x: .49 }, { t: 900, p: 'seat_look' }] }),
    17: L(.35, { g: [{ p: 'seat_ready', x: .49 }, { t: 1400, p: 'seat_look' }] }),
    18: L(.35, { g: [{ p: 'seat_look', x: .49 }, { t: 1500, p: 'seat_nod' }, { t: 2300, p: 'seat_look' }] }),
    19: L(.35, { g: [{ p: 'seat_look', x: .49 }] }),
    20: L(.35, { g: [{ p: 'seat_twirl', x: .49 }, { t: 1600, p: 'seat_nod' }, { t: 2600, p: 'seat_ready' }] }),
    21: L(.35, { g: [{ p: 'seat_ready', x: .49 }] }),
    22: L([.05, .2], S2([{ p: 'seat_twirl', x: .49 }]), 4500),
    23: L([.2, .1], S2([{ p: 'seat_twirl', x: .49 }], [{ p: 'call', x: .215 }]), 2000),
    24: L([.1, .25], S2([{ p: 'seat_twirl', x: .49 }, { t: 900, p: 'seat_ready' }, { t: 1900, p: 'seat_look' }], [{ p: 'call', x: .215 }]), 2500),
    25: L(.15, S2([{ p: 'seat_look', x: .49 }], [{ p: 'listen', x: .215 }])),
    26: L([.15, .25], S2([{ p: 'seat_nod', x: .49 }, { t: 1500, p: 'seat_ready' }], [{ p: 'listen', x: .215 }, { t: 1200, p: 'nod' }]), 2500),
    27: L(.12, S2([{ p: 'seat_ready', x: .49 }], [{ p: 'calm', x: .215 }])),
    28: L([.1, .22], S2([{ p: 'seat_ready', x: .49 }], [{ p: 'stand', x: .215 }]), 4000),
    29: L(.22, S2([{ p: 'seat_ready', x: .49 }], [{ p: 'stand', x: .215 }]))
  });

  /* ---------- 情境 3：弄掉別人的東西（S03_oops） ---------- */
  var BOX = [{ p: '_', x: .465, y: .535, s: .2 }], W = [{ p: 'stand', x: .63 }];
  function hid(x, y) { return [{ p: '_', x: x, y: y, s: .2, v: 0 }]; }
  function S3(g, w, extra) { var a = { g: g, w: w || W, box: BOX, box_tilt: hid(.47, .80), crayons_floor: hid(.45, .83) }; for (var k in extra || {}) a[k] = extra[k]; return a; }
  var FALL = { box: [{ p: '_', x: .465, y: .535, s: .2 }, { t: 700, v: 0 }],
    box_tilt: [{ p: '_', x: .465, y: .535, s: .2, v: 0 }, { t: 700, v: 1, x: [.465, .48], y: [.535, .80], d: 450 }],
    crayons_floor: [{ p: '_', x: .45, y: .83, s: .2, v: 0 }, { t: 1150, v: 1 }] };
  var DOWN = { box: hid(.465, .535), box_tilt: [{ p: '_', x: .48, y: .80, s: .2 }], crayons_floor: [{ p: '_', x: .45, y: .83, s: .2 }] };
  put(EP.oops, {
    0: L([.1, .25], S3([{ p: 'table', x: .39 }]), 4500),
    1: L(.3, S3([{ p: 'table', x: .39 }, { t: 1000, p: 'reach' }])),
    2: L(.3, S3([{ p: 'reach', x: .39 }])),
    3: L(.3, S3([{ p: 'reach', x: .39 }, { t: 900, p: 'freeze' }], [{ p: 'stand', x: .63 }, { t: 1200, p: 'disappointed' }], FALL)),
    4: L(.3, S3([{ p: 'freeze', x: .39 }], [{ p: 'disappointed', x: .63 }], DOWN)),
    5: L(.3, S3([{ p: 'shrug', x: .39 }], [{ p: 'disappointed', x: .63 }], DOWN)),
    6: L([.3, .38], S3([{ p: 'look_away', x: .39 }], [{ p: 'disappointed', x: .63 }], DOWN), 2000),
    7: L(.33, S3([{ p: 'look_away', x: .39 }], [{ p: 'disappointed', x: .63 }], DOWN)),
    8: L(.33, S3([{ p: 'look_away', x: .39 }], [{ p: 'disappointed', x: .63 }], DOWN)),
    14: L(.3, { g: [{ p: 'look_down', x: .45 }, { t: 1500, p: 'front' }] }),
    16: L(.3, { g: [{ p: 'front', x: .45 }] }),
    17: L(.3, { g: [{ p: 'front', x: .45 }, { t: 900, p: 'sorry' }] }),
    18: L(.3, { g: [{ p: 'sorry', x: .45 }] }),
    19: L(.3, { g: [{ p: 'front', x: .40 }, { t: 1400, p: 'squat_pick' }], crayons_floor: [{ p: '_', x: .47, y: .83, s: .2 }] }),
    20: L(.3, { g: [{ p: 'squat_pick', x: .40 }], crayons_floor: [{ p: '_', x: .47, y: .83, s: .2 }] }),
    21: L([.1, .3], S3([{ p: 'table', x: .39 }, { t: 1600, p: 'reach' }]), 3500),
    22: L(.3, S3([{ p: 'reach', x: .39 }, { t: 900, p: 'freeze' }], [{ p: 'stand', x: .63 }], FALL)),
    23: L(.3, S3([{ p: 'freeze', x: .39 }, { t: 2200, p: 'look_down' }], W, DOWN)),
    24: L(.3, S3([{ p: 'sorry', x: .39 }], W, DOWN)),
    25: L(.3, S3([{ p: 'squat_pick', x: .40 }, { t: 3200, p: 'hold_box' }], [{ p: 'smile', x: .63 }], {
      box: hid(.465, .535), box_tilt: [{ p: '_', x: .48, y: .80, s: .2 }, { t: 3200, v: 0 }], crayons_floor: [{ p: '_', x: .45, y: .83, s: .2 }, { t: 3200, v: 0 }] })),
    26: L(.3, S3([{ p: 'hold_box', x: .40 }], W, { box: hid(.465, .535) })),
    27: L(.3, S3([{ p: 'table', x: .39 }], [{ p: 'stand', x: .63 }, { t: 1800, p: 'smile' }])),
    28: L([.3, .25], S3([{ p: 'table', x: .39 }], [{ p: 'smile', x: .63 }]), 3000)
  });

  /* ---------- 情境 4：我也想一起玩（S04_join） ---------- */
  var MX = .40, QX = .62, BM = .45, BQ = .57, BY = .52;
  var M = [{ p: 'play', x: MX }], Q = [{ p: 'play', x: QX }];
  var PASS = ball([BM, BQ, BM, BQ, BM], 300, 900, BY);
  function S4(g, extra) { var a = { m: M, q: Q, ball: PASS }; if (g) a.g = g; for (var k in extra || {}) a[k] = extra[k]; return a; }
  var HELD = { m: [{ p: 'catch', x: MX, f: 1 }], q: [{ p: 'stop', x: QX }], ball: [{ p: '_', x: BM, y: BY, s: .1, v: 0 }] };
  var MAD = { m: [{ p: 'play', x: MX, f: 1 }], q: [{ p: 'stop', x: QX }], ball: [{ p: '_', x: BM, y: BY, s: .1, v: 0 }] };
  put(EP.join, {
    0: L([.0, .2], S4(), 4500),
    1: L(.2, S4()),
    2: L([.0, .08], S4([{ p: 'walk', x: [.0, .15], d: 2200, then: 'side' }]), 2500),
    3: L(.08, S4([{ p: 'side', x: .15 }, { t: 700, p: 'rush', x: [.15, .30], d: 800, then: 'grab' }, { t: 1700, p: 'catch' }],
      { ball: [{ p: '_', x: BQ, y: BY, s: .1 }, { t: 300, x: [BQ, .36], d: 1100, arc: .09 }, { t: 1700, v: 0 }], m: [{ p: 'play', x: MX }, { t: 1700, p: 'play', f: 1 }] })),
    4: L(.08, S4([{ p: 'catch', x: .30 }], MAD)),
    5: L(.08, S4([{ p: 'catch', x: .30 }], MAD)),
    6: L([.05, .12], S4([{ p: 'sorry', x: .30 }], MAD), 3000),
    7: L(.2, S4([{ p: 'sorry', x: .30 }], MAD)),
    13: L([.0, .05], S4([{ p: 'walk', x: [.05, .26], d: 2200, then: 'side' }]), 2500),
    14: L(.05, S4([{ p: 'look', x: .26 }])),
    15: L(.05, S4([{ p: 'look', x: .26 }])),
    16: L(.05, S4([{ p: 'hesitate', x: .26 }], { ball: ball([BQ, BM], 300, 900, BY, 1), m: [{ p: 'play', x: MX }, { t: 1250, p: 'catch' }], q: [{ p: 'play', x: QX }, { t: 1300, p: 'stop' }] })),
    17: L(.05, S4([{ p: 'ask', x: .26 }], HELD)),
    18: L(.05, S4([{ p: 'ask', x: .26 }], HELD)),
    19: L(.05, S4([{ p: 'ask', x: .26 }], HELD)),
    20: L([.0, .2], S4([{ p: 'walk', x: [.0, .10], d: 1800, then: 'side' }]), 4000),
    21: L([.0, .08], S4([{ p: 'walk', x: [.10, .18], d: 1500, then: 'look' }]), 2000),
    22: L(.08, S4([{ p: 'hesitate', x: .18 }, { t: 2200, p: 'ready' }], { ball: ball([BQ, BM], 300, 900, BY, 1), m: [{ p: 'play', x: MX }, { t: 1250, p: 'catch' }], q: [{ p: 'play', x: QX }, { t: 1300, p: 'stop' }] })),
    23: L(.08, S4([{ p: 'ask', x: .18 }], HELD)),
    24: L(.08, S4([{ p: 'side', x: .18 }], { m: [{ p: 'catch', x: MX, f: 1 }], q: [{ p: 'play', x: QX }], ball: HELD.ball })),
    25: L(.08, S4([{ p: 'ready', x: .21 }, { t: 1200, p: 'catch' }], { m: [{ p: 'catch', x: MX, f: 1 }, { t: 200, p: 'toss_left', f: 0 }, { t: 1300, p: 'play' }], q: [{ p: 'play', x: QX }],
      ball: [{ p: '_', x: .34, y: BY, s: .1, v: 0 }, { t: 300, v: 1, x: [.34, .25], d: 850, arc: .07 }, { t: 1200, v: 0 }] })),
    26: L([.05, .12], S4([{ p: 'catch', x: .21 }, { t: 900, p: 'ready' }], { ball: [{ p: '_', x: .25, y: BY, s: .1, v: 0 }, { t: 900, v: 1, x: [.25, BQ], d: 1100, arc: .12 }, { t: 2250, x: [BQ, BM], d: 900, arc: .09 }, { t: 3400, x: [BM, .25], d: 900, arc: .08 }] }), 3500),
    27: L(.08, S4([{ p: 'ask', x: .18 }], HELD)),
    28: L(.08, S4([{ p: 'ask', x: .18 }], HELD)),
    29: L(.08, S4([{ p: 'front', x: .18 }, { t: 1500, p: 'thumbs' }], HELD)),
    30: L(.08, S4([{ p: 'front', x: .18 }], HELD))
  });

  /* ---------- 情境 5：被笑的時候（S05_laugh）：喬治站著念課文，桌子另外切出來 ---------- */
  var GX = .383, GS = .335;   // 拿課本（含桌子）的圖放 GX；單獨站著的圖放 GS
  var T5 = [{ p: 'stand', x: .16, y: .90, s: 1.18 }], DESK = [{ p: '_', x: GX }];
  function w5(p, more) { return [{ p: p, x: .62, y: .83, s: 1.04 }].concat(more || []); }
  function r5(p) { return [{ p: p || 'seat', x: .80, y: .855, s: 1.08 }]; }
  function S5(g, o) { o = o || {}; return { t: o.t || T5, g: g, desk: DESK, w: o.w || w5('seat'), r: o.r || r5() }; }
  function rd(p, more) { return [{ p: p, x: GX }].concat(more || []); }
  put(EP.laugh, {
    0: L([.1, .3], S5(rd('read')), 4500),
    1: L(.15, S5(rd('read'))),
    2: L(.2, S5(rd('read', [{ t: 1500, p: 'tense' }]))),
    3: L([.3, .45], S5(rd('tense'), { w: w5('seat_smirk') }), 2000),
    4: L(.3, S5(rd('tense'), { w: w5('seat_smirk') })),
    5: L(.2, S5(rd('tense'), { w: w5('seat_smirk') })),
    6: L([.2, .3], S5([{ p: 'argue', x: GS }, { t: 1400, p: 'lunge', x: [GS, .48], d: 450 }], { w: w5('seat_smirk', [{ t: 1600, p: 'seat_tense' }]), r: r5('seat_worry') }), 1500),
    7: L([.3, .12], S5([{ p: 'lunge', x: .48 }], { t: [{ p: 'stop_palm', x: .16, y: .90, s: 1.18 }], w: w5('seat_tense'), r: r5('seat_worry') }), 1500),
    8: L(.2, S5([{ p: 'lunge', x: .48 }], { t: [{ p: 'stop_palm', x: .16, y: .90, s: 1.18 }], w: w5('seat_tense'), r: r5('seat_worry') })),
    9: L(.2, S5([{ p: 'lunge', x: .48 }], { t: [{ p: 'stop_palm', x: .16, y: .90, s: 1.18 }], w: w5('seat_tense'), r: r5('seat_worry') })),
    15: L(.2, { g: [{ p: 'tense', x: GX }, { t: 1500, p: 'read' }], desk: DESK }),
    16: L(.2, { g: rd('read'), desk: DESK }),
    17: L(.2, { g: rd('read', [{ t: 1500, p: 'breathe_in' }]), desk: DESK }),
    19: L(.2, { g: rd('breathe_out'), desk: DESK }),
    20: L(.2, { g: [{ p: 'firm', x: GS }], desk: DESK }),
    21: L(.2, { g: [{ p: 'firm', x: GS }], desk: DESK }),
    22: L(.05, { g: [{ p: 'to_teacher', x: .30 }], desk: DESK, t: T5 }),
    23: L(.05, { g: [{ p: 'to_teacher', x: .30 }], desk: DESK, t: T5 }),
    24: L([.1, .3], S5(rd('read')), 4500),
    25: L([.3, .4], S5(rd('read', [{ t: 1200, p: 'tense' }]), { w: w5('seat_smirk') }), 2000),
    26: L(.3, S5(rd('tense'), { w: w5('seat_smirk') })),
    27: L(.25, S5(rd('breathe_in', [{ t: 1500, p: 'breathe_out' }, { t: 3000, p: 'breathe_in' }, { t: 4500, p: 'breathe_out' }]), { w: w5('seat_smirk', [{ t: 3000, p: 'seat' }]) })),
    28: L(.3, S5([{ p: 'firm', x: GS }], { w: w5('seat_serious') })),
    29: L(.32, S5([{ p: 'firm', x: GS }], { w: w5('seat') })),
    30: L(.05, S5([{ p: 'to_teacher', x: .30 }], { t: [{ p: 'stand', x: .16, y: .90, s: 1.18 }, { t: 2600, p: 'calm' }] })),
    31: L([.1, .25], S5(rd('read')), 3500),
    32: L(.1, S5(rd('read'), { t: [{ p: 'calm', x: .16, y: .90, s: 1.18 }] })),
    33: L(.15, S5(rd('read')))
  });

  /* ---------- 情境 6：不會的時候（S06_help） ---------- */
  function S6(g, t, r) { return { g: g, t: t || [{ p: 'stand', x: .28 }], r: r || [{ p: 'seat_work', x: .69 }] }; }
  function g6(p, more) { return [{ p: p, x: .49 }].concat(more || []); }
  put(EP.help, {
    0: L([.1, .3], S6(g6('seat_work')), 4500),
    1: L(.35, S6(g6('seat_work', [{ t: 1500, p: 'seat_confused' }]))),
    2: L(.35, S6(g6('seat_confused'))),
    3: L(.35, S6(g6('seat_confused'))),
    4: L([.35, .42], S6(g6('seat_confused', [{ t: 600, p: 'seat_slump' }])), 2500),
    5: L([.3, .15], S6(g6('seat_slump')), 2000),
    6: L(.2, S6(g6('seat_slump'))),
    12: L(.35, { g: g6('seat_work', [{ t: 1500, p: 'seat_draw' }]) }),
    14: L(.35, { g: g6('seat_draw', [{ t: 1500, p: 'seat_raise' }]) }),
    15: L(.35, { g: g6('seat_raise') }),
    16: L(.35, { g: g6('seat_point') }),
    17: L(.35, { g: g6('seat_point') }),
    18: L(.35, { g: g6('seat_thanks') }),
    19: L(.35, { g: g6('seat_thanks') }),
    20: L([.1, .3], S6(g6('seat_work', [{ t: 2500, p: 'seat_confused' }])), 4500),
    21: L(.35, S6(g6('seat_draw'))),
    22: L(.35, S6(g6('seat_confused'))),
    23: L([.35, .2], S6(g6('seat_confused', [{ t: 600, p: 'seat_raise' }])), 2500),
    24: L(.2, S6(g6('seat_raise', [{ t: 1800, p: 'seat_work' }]), [{ p: 'walk', x: [.28, .38], d: 1500, then: 'listen' }])),
    25: L(.25, S6(g6('seat_point'), [{ p: 'listen', x: .38 }])),
    26: L(.25, S6(g6('seat_work', [{ t: 2200, p: 'seat_nod' }]), [{ p: 'crouch', x: .40 }])),
    27: L(.25, S6(g6('seat_thanks'), [{ p: 'stand', x: .38 }, { t: 1600, p: 'nod' }])),
    28: L([.25, .3], S6(g6('seat_draw', [{ t: 1600, p: 'seat_work' }]), [{ p: 'walk', x: [.38, .26], f: 1, d: 1800, then: 'stand' }, { t: 1800, f: 0 }]), 3000),
    29: L(.3, S6(g6('seat_work'), [{ p: 'stand', x: .26 }]))
  });

  /* ---------- 情境 7：鼻子癢（S07_nose）：離開座位的鏡頭不拍到喬治的位子 ---------- */
  var Q7 = [{ p: 'seat', x: .49 }];
  function S7(g, q) { return { g: g, q: q || Q7 }; }
  function g7(p, more) { return [{ p: p, x: .28 }].concat(more || []); }
  var THROW = [{ p: 'throw', x: .89, y: .78, s: .86 }];
  var WASH = [{ p: 'wash', x: .70, y: .70, s: .65 }];
  put(EP.nose, {
    0: L([.0, .1], S7(g7('seat')), 4000),
    1: L(.05, S7(g7('seat', [{ t: 500, p: 'seat_itch' }]))),
    2: L(.05, S7(g7('seat_itch', [{ t: 900, p: 'seat_finger' }]))),
    3: L(.08, S7(g7('seat_finger'), [{ p: 'seat_worry', x: .49 }])),
    4: L(.08, S7(g7('seat_finger'), [{ p: 'seat_worry', x: .49 }, { t: 800, p: 'seat_away' }])),
    5: L(.08, S7(g7('seat_finger'), [{ p: 'seat_away', x: .49 }])),
    11: L(.05, { g: g7('seat', [{ t: 1400, p: 'seat_tissue' }]) }),
    12: L(.05, { g: g7('seat_tissue', [{ t: 1400, p: 'seat_wipe' }]) }),
    13: L(.05, { g: g7('seat_wipe') }),
    14: L([.9, 1], { g: THROW }, 2000),
    15: L(.75, { g: WASH }),
    16: L(.75, { g: WASH }),
    17: L(.75, { g: WASH.concat([{ t: 2500, p: 'dry' }]) }),
    18: L([.0, .1], S7(g7('seat')), 4000),
    19: L(.05, S7(g7('seat_itch'))),
    20: L(.05, S7(g7('seat_itch', [{ t: 900, p: 'seat_tissue' }]))),
    21: L(.05, S7(g7('seat_tissue', [{ t: 800, p: 'seat_wipe' }]))),
    22: L([.9, 1], S7(THROW), 2000),
    23: L([1, .8], S7([{ p: 'walk', x: .88, y: .78, s: .86, f: 1 }, { t: 0, p: 'walk', x: [.88, .70], y: [.78, .70], s: .65, f: 1, d: 1700, then: 'wash' }, { t: 1700, f: 0 }, { t: 4200, p: 'dry' }]), 1800),
    24: L(.05, S7(g7('seat'))),
    25: L(.05, S7(g7('seat')))
  });

  /* ---------- 情境 8：我好想說（S08_share） ---------- */
  function t8(p, more) { return [{ p: p, x: .30, y: .89, s: 1.07 }].concat(more || []); }
  function g8(p, more) { return [{ p: p, x: .555 }].concat(more || []); }
  function r8(p) { return [{ p: p || 'seat', x: .755, y: .91 }]; }
  function S8(g, t, r) { return { g: g, t: t || t8('point_board'), r: r || r8() }; }
  put(EP.share, {
    0: L([.1, .3], S8(g8('seat')), 4500),
    1: L(.2, S8(g8('seat'), t8('stand', [{ t: 1800, p: 'point_board' }]))),
    2: L([.35, .45], S8(g8('seat', [{ t: 700, p: 'seat_excited' }])), 2000),
    3: L(.4, S8(g8('seat_excited'))),
    4: L([.4, .3], S8(g8('seat_blurt'), t8('point_board', [{ t: 1500, p: 'stand' }]), r8('seat_awkward')), 2500),
    5: L([.4, .5], S8(g8('seat_blurt'), t8('stand'), r8('seat_awkward')), 2000),
    6: L([.45, .3], S8(g8('seat_blurt'), t8('listen'), r8('seat_awkward')), 3000),
    7: L(.3, S8(g8('seat_blurt'), t8('listen'), r8('seat_awkward'))),
    13: L(.45, { g: g8('seat', [{ t: 1400, p: 'seat_raise' }]) }),
    14: L(.45, { g: g8('seat_raise') }),
    15: L(.45, { g: g8('seat_raise', [{ t: 2400, p: 'seat_hold' }]) }),
    17: L(.45, { g: g8('seat_share') }),
    18: L(.45, { g: g8('seat_hold', [{ t: 1600, p: 'seat_write' }]) }),
    19: L(.45, { g: g8('seat_write') }),
    20: L(.45, { g: g8('seat_write') }),
    21: L([.1, .3], S8(g8('seat')), 4500),
    22: L(.4, S8(g8('seat_excited', [{ t: 1600, p: 'seat_raise' }]))),
    23: L([.4, .3], S8(g8('seat_raise')), 2500),
    24: L(.35, S8(g8('seat_raise', [{ t: 1800, p: 'seat_hold' }]))),
    25: L(.4, S8(g8('seat_write'))),
    26: L(.25, S8(g8('seat_raise', [{ t: 1500, p: 'seat_hold' }]), t8('call'))),
    27: L(.3, S8(g8('seat_share'), t8('listen'), r8('seat_listen'))),
    28: L(.3, S8(g8('seat'), t8('calm'), r8('seat_listen'))),
    29: L(.3, S8(g8('seat'), t8('stand'), r8()))
  });

  /* ---------- 情境 9：開玩笑（S09_prank） ---------- */
  var MS = [{ p: 'seat_tidy', x: .44 }], Q9 = [{ p: 'stand', x: .65 }], W9 = [{ p: 'stand', x: .77 }];
  var NOTE_OFF = [{ p: '_', x: .408, y: .55, s: .04, v: 0, z: 950 }];
  function S9(g, o) { o = o || {}; return { g: g, m: o.m || MS, q: o.q || Q9, w: o.w || W9, note: o.note || NOTE_OFF }; }
  var DESK = [{ p: '_', x: .485, y: .628, s: .04, r: -8, q: .4, z: 950 }];
  function g9(p, x, more) { return [{ p: p, x: x || .26 }].concat(more || []); }
  var SAD = { m: [{ p: 'stand_sad', x: .43 }], q: [{ p: 'stop_palm', x: .65 }], w: [{ p: 'uneasy', x: .77 }] };
  var FUN = { m: [{ p: 'stand_smile', x: .43 }], q: [{ p: 'smile', x: .65 }], w: [{ p: 'smile', x: .77 }] };
  put(EP.prank, {
    0: L([.1, .3], S9(g9('side')), 4500),
    1: L(.15, S9(g9('look', .26, [{ t: 1600, p: 'note_grin' }]))),
    2: L(.15, S9(g9('note_grin'))),
    3: L(.15, S9([{ p: 'note_walk', x: [.17, .31], d: 1800, then: 'note_grin' }])),
    /* 伸手 → 對準上背 → 按一下（阿明身體輕晃）→ 手縮回來，紙條留在背上 */
    4: L(.15, S9([{ p: 'note_grin', x: .31 }, { t: 500, p: 'stick', x: .332, z: 940 }, { t: 2180, p: 'unstick' }, { t: 2850, p: 'laugh', x: .30 }], { m: [{ p: 'seat_tidy', x: .44 }, { t: 1720, n: 1.1 }, { t: 2180, p: 'seat_tidy_note' }] })),
    5: L(.2, S9(g9('laugh', .30), { m: [{ p: 'seat_tidy_note', x: .44 }, { t: 700, p: 'seat_turn_note' }], w: [{ p: 'smile', x: .77 }] })),
    6: L([.2, .3], S9(g9('laugh', .30), SAD), 2500),
    7: L(.3, S9(g9('laugh', .30), SAD)),
    13: L(.15, { g: g9('note_grin', .3, [{ t: 1500, p: 'front' }]) }),
    14: L(.15, { g: g9('think', .3) }),
    15: L(.15, { g: g9('think', .3) }),
    16: L(.15, { g: g9('front', .3, [{ t: 1300, p: 'chair_reach' }]) }),
    17: L(.15, { g: g9('invite', .3) }),
    18: L(.15, { g: g9('invite', .3) }),
    19: L([.1, .3], S9(g9('side')), 4500),
    20: L(.15, S9(g9('note_grin', .3, [{ t: 1800, p: 'front' }]))),
    21: L(.15, S9(g9('think', .3))),
    22: L(.15, S9([{ p: 'note_walk', x: [.30, .415], y: .862, d: 1200, rate: .8, then: 'note_grin', z: 800 }, { t: 1700, p: 'chair_reach' }, { t: 3300, p: 'front', x: .33 }], { note: [{ p: '_', x: .485, y: .628, s: .04, v: 0, r: -8, q: .4, z: 950 }, { t: 2200, v: 1 }] })),
    23: L(.15, S9(g9('invite', .3), { m: [{ p: 'seat_tidy', x: .44 }, { t: 900, p: 'seat_turn' }], note: DESK })),
    24: L(.15, S9(g9('invite', .3), { m: [{ p: 'seat_turn', x: .44 }], note: DESK })),
    25: L(.15, S9(g9('invite', .3), { m: [{ p: 'seat_turn', x: .44 }], note: DESK })),
    26: L([.15, .3], S9(g9('laugh', .3), FUN), 3000),
    27: L(.3, S9(g9('laugh', .3), FUN)),
    28: L(.3, S9(g9('laugh', .3), FUN))
  });

  /* ---------- 情境 10：想交朋友（S10_friend） ---------- */
  function r10(p, more) { return [{ p: p, x: .695, y: .85, s: .95 }].concat(more || []); }
  function g10(p, x, more) { return [{ p: p, x: x || .50 }].concat(more || []); }
  var IN = [{ p: 'walk', x: [.25, .50], d: 2600, then: 'side' }];
  put(EP.friend, {
    0: L([.2, .4], { r: r10('bench_read') }, 4500),
    1: L([.25, .35], { g: IN, r: r10('bench_read') }, 2600),
    2: L(.35, { g: g10('wave'), r: r10('bench_read') }),
    3: L(.35, { g: g10('wait'), r: r10('bench_read') }),
    4: L(.4, { g: [{ p: 'talk', x: .50 }, { t: 1300, p: 'walk', x: [.50, .605], d: 800, then: 'reach_book' }], r: r10('bench_read') }),
    5: L(.4, { g: g10('reach_book', .605), r: r10('bench_surprise') }),
    6: L(.4, { g: g10('sorry', .56), r: r10('bench_surprise') }),
    7: L(.4, { g: g10('sorry', .56), r: r10('bench_surprise') }),
    13: L(.35, { g: g10('look', .55), r: r10('bench_read') }),
    14: L(.35, { g: [{ p: 'walk', x: [.55, .48], f: 1, d: 1400, then: 'wait' }, { t: 1400, f: 0 }], r: r10('bench_read') }),
    16: L(.35, { g: g10('wave'), r: r10('bench_look') }),
    17: L(.35, { g: g10('talk'), r: r10('bench_look') }),
    18: L(.35, { g: g10('talk'), r: r10('bench_look') }),
    19: L(.35, { g: g10('front'), r: r10('bench_read') }),
    20: L(.35, { g: g10('front'), r: r10('bench_read') }),
    21: L([.25, .35], { g: IN, r: r10('bench_read') }, 2600),
    22: L(.35, { g: g10('wave'), r: r10('bench_read') }),
    23: L(.35, { g: g10('wait'), r: r10('bench_read') }),
    24: L(.35, { g: g10('wait'), r: r10('bench_read', [{ t: 1500, p: 'bench_look' }]) }),
    25: L(.35, { g: g10('talk'), r: r10('bench_look') }),
    26: L(.38, { g: g10('talk'), r: r10('bench_look') }),
    27: L(.35, { g: g10('talk'), r: r10('bench_look') }),
    28: L([.35, .4], { g: g10('talk'), r: r10('bench_look') }, 3000),
    29: L(.35, { g: g10('talk'), r: r10('bench_read') }),
    30: L(.35, { g: g10('talk', .50, [{ t: 2300, p: 'walk', x: [.50, .46], f: 1, d: 900, then: 'side' }]), r: r10('bench_read') }),
    31: L([.35, .2], { g: g10('wave', .46, [{ f: 1 }]), m: [{ p: 'far_wave', x: .40, y: .615, s: .33 }], r: r10('bench_read') }, 1500),
    32: L(.2, { g: g10('wave', .46, [{ f: 1 }]), m: [{ p: 'far_wave', x: .40, y: .615, s: .33 }], r: r10('bench_read') })
  });

  /* ---------- 情境 11：老師在忙（S11_busy） ---------- */
  function w11(p) { return [{ p: p || 'seat_work', x: .29, y: .875, s: 1.11 }]; }
  function t11(p, more) { return [{ p: p || 'help', x: .39 }].concat(more || []); }
  function g11(p, x, more) { return [{ p: p, x: x || .69 }].concat(more || []); }
  function S11(g, t, w) { return { g: g, t: t || t11(), w: w || w11() }; }
  function go11(x1) { return [{ p: 'sheet_walk', x: [.69, x1], f: 1, d: 1600, then: 'sheet_wait' }, { t: 1600, f: 0 }]; }
  put(EP.busy, {
    0: L([.1, .3], S11(g11('sheet_mark')), 4500),
    1: L(.1, S11(g11('sheet_mark'))),
    2: L([.35, .45], S11(g11('sheet_mark', .69, [{ t: 500, p: 'sheet_ask' }])), 1500),
    3: L([.4, .25], S11([{ p: 'sheet_walk', x: [.69, .49], f: 1, d: 1800, rate: .72, then: 'sheet_tug' }, { t: 1800, f: 0 }]), 2000),
    4: L(.2, S11(g11('sheet_tug', .49))),
    5: L(.15, S11(g11('sheet_tug', .49), t11('turn'), w11('seat_stop'))),
    6: L(.2, S11(g11('sheet_sad', .49), t11('turn'), w11('seat_stop'))),
    7: L(.2, S11(g11('sheet_sad', .49), t11('turn'), w11('seat_stop'))),
    13: L(.2, S11(g11('sheet_wait', .58))),
    14: L(.2, S11(g11('sheet_wait', .58))),
    16: L(.2, S11(g11('sheet_wait', .58, [{ t: 1200, p: 'sheet_mark' }]))),
    17: L(.2, S11(g11('sheet_wait', .58), t11('help', [{ t: 1800, p: 'turn' }]))),
    18: L(.2, S11(g11('sheet_ask', .58), t11('turn'))),
    19: L(.2, S11(g11('sheet_ask', .58), t11('turn'))),
    20: L(.2, S11(g11('sheet_ask', .58), t11('turn'))),
    21: L([.1, .3], S11(g11('sheet_mark')), 4500),
    22: L([.4, .25], S11(go11(.58)), 2000),
    23: L(.25, S11(g11('sheet_wait', .58))),
    24: L(.25, S11(g11('sheet_mark', .58))),
    25: L(.15, S11(g11('sheet_wait', .58))),
    26: L(.2, S11(g11('sheet_wait', .58), t11('turn'))),
    27: L(.2, S11(g11('sheet_ask', .58), t11('turn'))),
    28: L(.2, S11(g11('sheet_ask', .58), t11('turn'))),
    29: L(.2, S11(g11('sheet_wait', .58), t11('turn')))
  });

  /* ---------- 情境 12：說實話（S12_truth） ---------- */
  var KNEEL = [{ p: 'out_kneel', x: .32, y: .885, s: 1.14 }], TIN = [{ p: 'out_walk', x: [.08, .30], d: 2000, then: 'out_listen' }];
  function w12(p, more) { return [{ p: p || 'stand', x: .68, y: .875, s: 1.15 }].concat(more || []); }
  var RFAR = [{ p: 'far', x: .205, y: .645, s: .41 }], RNEAR = [{ p: 'explain', x: .40, y: .88, s: 1.1 }];
  function S12(g, o) { o = o || {}; var a = { g: g, w: o.w || w12(), r: o.r || RFAR }; if (o.t) a.t = o.t; return a; }
  function g12(p, more) { return [{ p: p, x: .52 }].concat(more || []); }
  var PUSH = { w: w12('stand', [{ t: 850, p: 'step_back', x: [.68, .71], d: 500, then: 'upset' }]) };
  put(EP.truth, {
    0: L([.2, .38], S12(g12('frown')), 4500),
    1: L(.38, S12(g12('frown'))),
    2: L(.38, S12(g12('frown', [{ t: 600, p: 'push', x: [.53, .60], d: 280 }, { t: 1800, p: 'frown', x: .55 }]), PUSH)),
    3: L([.35, .25], S12(g12('silent'), { w: w12('upset', [{ x: .71 }]), t: TIN }), 2000),
    4: L(.25, S12(g12('silent', [{ t: 800, p: 'look_hand' }]), { w: w12('upset', [{ x: .71 }]), t: [{ p: 'out_listen', x: .30 }] })),
    5: L(.25, S12(g12('blame'), { w: w12('upset', [{ x: .71 }]), t: [{ p: 'out_listen', x: .30 }] })),
    6: L(.25, S12(g12('silent'), { w: w12('upset', [{ x: .71 }]), t: [{ p: 'out_listen', x: .30 }], r: RNEAR })),
    7: L(.25, S12(g12('down'), { w: w12('upset', [{ x: .71 }]), t: [{ p: 'out_listen', x: .30 }], r: [{ p: 'far', x: .40, y: .88, s: 1.1 }] })),
    8: L(.25, S12(g12('down'), { w: w12('upset', [{ x: .71 }]), t: [{ p: 'out_listen', x: .30 }], r: [{ p: 'far', x: .40, y: .88, s: 1.1 }] })),
    14: L(.35, { g: g12('down', [{ t: 1500, p: 'silent' }]) }),
    16: L(.35, { g: g12('admit') }),
    17: L(.35, { g: g12('admit') }),
    18: L(.35, { g: g12('bow_right') }),
    19: L(.35, { g: g12('front') }),
    20: L(.35, { g: g12('front') }),
    21: L([.2, .38], S12(g12('frown', [{ t: 1400, p: 'push', x: [.53, .60], d: 280 }, { t: 2600, p: 'frown', x: .55 }]), { w: w12('stand', [{ t: 1650, p: 'step_back', x: [.68, .71], d: 500, then: 'upset' }]) }), 3500),
    22: L([.35, .25], S12(g12('silent'), { w: w12('upset', [{ x: .71 }]), t: [{ p: 'out_walk', x: [.08, .32], d: 2000, then: 'out_kneel', y: .885, s: 1.14 }] }), 2000),
    23: L(.25, S12(g12('down', [{ t: 1500, p: 'breathe' }]), { w: w12('upset', [{ x: .71 }]), t: KNEEL })),
    24: L(.25, S12(g12('admit'), { w: w12('upset', [{ x: .71 }]), t: KNEEL })),
    25: L(.35, S12(g12('bow_right'), { w: w12('upset', [{ x: .71 }, { t: 1500, p: 'calm' }]), t: KNEEL })),
    26: L([.25, .35], S12(g12('silent'), { w: w12('stand', [{ x: .71 }]), t: KNEEL }), 3000),
    27: L(.35, S12(g12('ask'), { w: w12('calm', [{ x: .71 }]), t: KNEEL })),
    28: L([.35, .25], S12(g12('front'), { w: w12('calm', [{ x: .71 }]), t: KNEEL }), 3500),
    29: L(.25, S12(g12('front'), { w: w12('calm', [{ x: .71 }]), t: KNEEL }))
  });

  /* ---------- 情境 13：好想要（S13_shop） ---------- */
  function t13(p, more) { return [{ p: p || 'shop', x: .32, y: .835, s: 1.03 }].concat(more || []); }
  function c13(p, more) { return [{ p: p || 'stand', x: .89, y: .575, s: 1.01 }].concat(more || []); }
  var R13 = [{ p: 'browse', x: .51, y: .72, s: .68 }];
  function g13(p, x, more) { return [{ p: p, x: x || .58 }].concat(more || []); }
  function S13(g, o) { o = o || {}; return { g: g, t: o.t || t13(), c: o.c || c13(), r: R13 }; }
  put(EP.shop, {
    0: L([.1, .3], S13(g13('front')), 4500),
    1: L(.1, S13(g13('front'))),
    2: L(.4, S13(g13('reach_shelf', .58, [{ t: 1000, p: 'keychain' }]))),
    3: L(.4, S13(g13('keychain', .58, [{ t: 1800, p: 'look' }]))),
    4: L(.4, S13(g13('pocket'))),
    5: L([.45, 1], S13(g13('pocket'), { c: c13('remind') }), 1500),
    6: L([.6, .25], S13(g13('pocket', .58, [{ t: 1000, p: 'reach_shelf' }, { t: 2200, p: 'sorry' }]), { t: t13('shop_palm') }), 2000),
    7: L(.25, S13(g13('sorry'), { t: t13('shop_palm') })),
    13: L(.45, { g: g13('keychain', .58, [{ t: 1500, p: 'front' }]) }),
    14: L(.45, { g: g13('ask') }),
    15: L(.45, { g: g13('ask') }),
    16: L([.5, 1], { g: [{ p: 'walk', x: [.58, .76], d: 1500, then: 'pay' }], c: c13('take') }, 1600),
    17: L(.45, { g: g13('wallet', .58, [{ t: 2000, p: 'reach_shelf' }]) }),
    18: L(.45, { g: g13('front') }),
    19: L([.1, .3], S13(g13('front')), 4500),
    20: L(.4, S13(g13('reach_shelf', .58, [{ t: 1000, p: 'keychain' }]))),
    21: L(.4, S13(g13('keychain'))),
    22: L([.35, .2], S13([{ p: 'walk', x: [.58, .46], f: 1, d: 1000, then: 'show' }, { t: 1000, f: 0 }]), 1200),
    23: L(.2, S13(g13('show', .46), { t: t13('shop', [{ t: 1600, p: 'shop_nod' }]) })),
    24: L(.25, S13(g13('wallet', .46))),
    25: L([.35, 1], S13([{ p: 'walk', x: [.46, .76], d: 1800, then: 'pay' }]), 2000),
    26: L(1, S13(g13('pay', .76), { c: c13('take') })),
    27: L(1, S13(g13('pay', .76, [{ t: 1300, p: 'thanks' }]), { c: c13('give') })),
    28: L([1, .45], S13(g13('thanks', .76, [{ t: 1500, p: 'keychain' }])), 3000),
    29: L(.45, S13(g13('keychain', .76)))
  });

  /* ---------- 情境 14：手機不能玩（S14_phone）：家門口＋房間；牆只到膝蓋高 ---------- */
  function L2(bg, cam, a, cd) { var o = L(cam, a, cd); o.bg = bg; return o; }
  function mo(p, x, more) { return [{ p: p || 'stand', x: x || .615, y: .865, s: 1.1 }].concat(more || []); }
  function g14(p, x, more) { return [{ p: p, x: x || .39 }].concat(more || []); }
  var ROOM14 = { g: [{ p: 'bed_breathe', x: .25, y: .92, s: 1 }] };
  put(EP.phone, {
    0: L2('bg_door', [.0, .2], { g: [{ p: 'bag_walk', x: [.12, .39], d: 2600, then: 'bag' }], mo: mo() }, 3000),
    1: L2('bg_door', .3, { g: g14('bag'), mo: mo() }),
    2: L2('bg_door', .3, { g: g14('bag_reach'), mo: mo() }),
    3: L2('bg_door', .3, { g: g14('bag'), mo: mo('stand', .615, [{ t: 1800, p: 'shake' }]) }),
    4: L2('bg_door', .3, { g: g14('bag_angry', .39, [{ t: 1400, p: 'bag_stomp' }]), mo: mo('shake') }),
    5: L2('bg_door', [.3, .15], { g: [{ p: 'bag_walk', x: [.39, .25], f: 1, d: 1300, then: 'bag_sit_wall' }, { t: 1300, f: 0, y: .90 }], mo: mo() }, 1500),
    6: L2('bg_door', .15, { g: g14('bag_sit_wall', .25, [{ y: .90 }]), mo: mo('worried_reach', .55) }),
    7: L2('bg_door', .15, { g: g14('bag_sad', .30), mo: mo('worried_reach', .55, [{ t: 1600, p: 'stand' }]) }),
    8: L2('bg_door', .15, { g: g14('bag_sad', .30), mo: mo('stand', .55) }),
    14: L2('bg_door', .3, { g: g14('bag_feel') }),
    15: L2('bg_door', .3, { g: g14('bag_feel') }),
    16: L2('bg_room', [.15, .0], ROOM14, 2500),
    18: L2('bg_room', [.0, .25], { g: [{ p: 'walk', x: [.30, .62], d: 2600, then: 'room_stand' }] }, 3000),
    19: L2('bg_door', .3, { g: g14('bag_feel'), mo: mo() }),
    20: L2('bg_door', .3, { g: g14('bag'), mo: mo('nod') }),
    21: L2('bg_door', [.0, .2], { g: [{ p: 'bag_walk', x: [.12, .39], d: 2600, then: 'bag' }], mo: mo() }, 3000),
    22: L2('bg_door', .3, { g: g14('bag'), mo: mo() }),
    23: L2('bg_door', .3, { g: g14('bag_angry', .39, [{ t: 1600, p: 'bag_breathe' }]), mo: mo() }),
    24: L2('bg_door', .3, { g: g14('bag_feel'), mo: mo() }),
    25: L2('bg_door', .3, { g: g14('bag_point'), mo: mo('stand', .615, [{ t: 2600, p: 'nod' }]) }),
    26: L2('bg_room', [.1, .0], ROOM14, 3000),
    27: L2('bg_door', .3, { g: g14('stand', .45), mo: mo() }),
    28: L2('bg_door', .3, { g: g14('stand', .45, [{ t: 3800, p: 'nod' }]), mo: mo('crouch', .60) }),
    29: L2('bg_door', [.3, .35], { mo: mo('pat_george', .52) }, 3000),
    30: L2('bg_door', .35, { mo: mo('pat_george', .52) })
  });

  /* ---------- 情境 15：平板不能玩（S15_fire）：客廳＋房間；打火機只出現，不點火 ---------- */
  function d15(p, x, more) { var sofa = /^sofa/.test(p || 'sofa'); return [{ p: p || 'sofa', x: x || .705, y: sofa ? .90 : .88, s: 1.08 }].concat(more || []); }
  function g15(p, x, more) { return [{ p: p, x: x || .445 }].concat(more || []); }
  var LIT = [{ p: '_', x: .345, y: .80, s: .045 }], NOLIT = [{ p: '_', x: .345, y: .80, s: .045, v: 0 }];
  var BED15 = { g: [{ p: 'bed_breathe', x: .38, y: .90, s: .85 }] }, PIL15 = { g: [{ p: 'pillow', x: .52, y: .93, s: .9 }] };
  function S15(g, d, lit) { var a = { d: d || d15(), lighter: lit || LIT }; if (g) a.g = g; return a; }
  put(EP.fire, {
    0: L2('bg_living', [.1, .3], S15(g15('stand')), 4500),
    1: L2('bg_living', .3, S15(g15('reach'))),
    2: L2('bg_living', .35, S15(g15('stand'), d15('sofa', .705, [{ t: 1800, p: 'sofa_shake' }]))),
    3: L2('bg_living', .3, S15(g15('angry', .445, [{ t: 1500, p: 'stomp' }]), d15('sofa_shake'))),
    4: L2('bg_living', [.3, .15], S15([{ p: 'walk', x: [.445, .40], f: 1, d: 1600, then: 'stand' }]), 1800),
    5: L2('bg_living', .15, S15(g15('stand', .40, [{ f: 1 }, { t: 900, p: 'lighter', f: 0 }]), d15('sofa', .705, [{ t: 2000, p: 'sofa_shake' }]), [{ p: '_', x: .345, y: .80, s: .045 }, { t: 900, v: 0 }])),
    6: L2('bg_living', .15, S15(g15('lighter', .40), [{ p: 'rush_take', x: [.70, .51], y: .88, s: 1.08, d: 900 }], NOLIT)),
    7: L2('bg_living', .15, S15(g15('regret', .40), d15('hold_worried', .51), NOLIT)),
    8: L2('bg_living', .15, S15(g15('regret', .40), d15('forehead', .51), NOLIT)),
    14: L2('bg_living', .3, { g: g15('feel') }),
    15: L2('bg_living', .3, { g: g15('feel') }),
    16: L2('bg_room', [.4, .3], BED15, 2500),
    18: L2('bg_room', .35, PIL15),
    19: L2('bg_living', [.1, .25], S15([{ p: 'walk', x: [.20, .445], d: 2200, then: 'stand' }]), 2500),
    20: L2('bg_living', .3, S15(g15('feel'), d15('sofa_nod'))),
    21: L2('bg_living', .3, S15(g15('stand'), d15('sofa_nod'))),
    22: L2('bg_living', [.1, .3], S15(g15('stand')), 4500),
    23: L2('bg_living', .35, S15(g15('stand'), d15('sofa', .705, [{ t: 1800, p: 'sofa_shake' }]))),
    24: L2('bg_living', .3, S15(g15('angry', .445, [{ t: 1600, p: 'stand' }]), d15('sofa_shake'))),
    25: L2('bg_living', .3, S15(g15('feel'))),
    26: L2('bg_living', .3, S15(g15('point_room'), d15('sofa', .705, [{ t: 2600, p: 'sofa_nod' }]))),
    27: L2('bg_room', [.3, .35], PIL15, 3000),
    28: L2('bg_living', .3, S15(g15('stand'))),
    29: L2('bg_living', .3, S15(g15('stand', .445, [{ t: 4200, p: 'nod' }]), d15('crouch', .60))),
    30: L2('bg_living', [.3, .35], S15(null, d15('pat_george', .52)), 3000),
    31: L2('bg_living', .35, S15(null, d15('pat_george', .52)))
  });
})(window.EPISODES);
