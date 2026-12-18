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
})(window.EPISODES);
