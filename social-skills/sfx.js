/* 音效：全部用 Web Audio 即時合成，不用音檔。
   pop 出現、whoosh 衝刺（長度跟動作一樣）、thud 落地／撞到、step 腳步、hit 換段落、bed 低低的環境聲（有人說話時自動壓低）。 */
(function () {
  var ctx = null, master = null, bedG = null, bedOn = false, ducked = false, lastStep = 0;
  var S = window.SFX = { on: true };
  try { S.on = localStorage.getItem('ep-sfx') !== '0'; } catch (e) {}
  function ac() {
    if (!S.on) return null;
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function noise(sec) {
    var b = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * sec)), ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    var n = ctx.createBufferSource(); n.buffer = b; return n;
  }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }

  S.set = function (on) {
    S.on = !!on; try { localStorage.setItem('ep-sfx', on ? '1' : '0'); } catch (e) {}
    if (!on) { if (bedG) { bedG.gain.setTargetAtTime(0, ctx.currentTime, .1); } bedOn = false; }
  };
  S.pop = function () {
    var c = ac(); if (!c) return; var t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(980, t + .07);
    env(g, t, .006, .22, .1); o.connect(g); g.connect(master); o.start(t); o.stop(t + .14);
  };
  S.whoosh = function (ms) {
    var c = ac(); if (!c) return; var d = Math.max(.15, Math.min(1.2, (ms || 400) / 1000)), t = c.currentTime;
    var n = noise(d), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2200, t + d * .6); f.frequency.exponentialRampToValueAtTime(700, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.28, t + d * .45); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + d);
  };
  S.thud = function (k) {
    var c = ac(); if (!c) return; var t = c.currentTime, o = c.createOscillator(), g = c.createGain(); k = k || 1;
    o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + .18);
    env(g, t, .004, .5 * k, .22); o.connect(g); g.connect(master); o.start(t); o.stop(t + .3);
    var n = noise(.06), f = c.createBiquadFilter(), g2 = c.createGain(); f.type = 'lowpass'; f.frequency.value = 900;
    env(g2, t, .002, .18 * k, .05); n.connect(f); f.connect(g2); g2.connect(master); n.start(t);
  };
  S.step = function () {
    var c = ac(); if (!c) return; var now = performance.now(); if (now - lastStep < 120) return; lastStep = now;
    var t = c.currentTime, n = noise(.05), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.value = 500 + Math.random() * 200; env(g, t, .003, .09, .045);
    n.connect(f); f.connect(g); g.connect(master); n.start(t);
  };
  S.hit = function () {
    var c = ac(); if (!c) return; var t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(55, t + .5);
    env(g, t, .01, .32, .55); o.connect(g); g.connect(master); o.start(t); o.stop(t + .7);
  };
  /* 環境聲：粉紅雜訊＋很低的嗡聲，非常小聲 */
  S.bed = function (on) {
    var c = on ? ac() : ctx; if (!c) return;
    if (!bedG) {
      bedG = c.createGain(); bedG.gain.value = 0; bedG.connect(master);
      var len = c.sampleRate * 4, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0), b0 = 0, b1 = 0, b2 = 0;
      for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; b0 = .997 * b0 + w * .029; b1 = .985 * b1 + w * .032; b2 = .95 * b2 + w * .048; d[i] = (b0 + b1 + b2) * .5; }
      var n = c.createBufferSource(); n.buffer = b; n.loop = true;
      var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 650;
      n.connect(f); f.connect(bedG); n.start();
      var o = c.createOscillator(), og = c.createGain(); o.frequency.value = 73; og.gain.value = .15; o.connect(og); og.connect(bedG); o.start();
    }
    bedOn = !!on && S.on;
    bedG.gain.setTargetAtTime(bedOn ? (ducked ? .025 : .06) : 0, c.currentTime, .4);
  };
  S.duck = function (d) {
    if (d === ducked) return; ducked = d;
    if (bedG && bedOn) bedG.gain.setTargetAtTime(d ? .025 : .06, ctx.currentTime, .15);
  };
})();
