/* 跨年級競賽（老師要求：有三、四年級一起上課的組別；升年級後換選四、五年級也能比）。
   這頁只管開場、拔河、分數、輪流；題目、判斷對錯、全班恐龍都在各年級網站自己的 #/vs 頁（iframe）。 */
(function () {
  var GRADES = [
    { g: '2', name: '二年級', path: '../../hanlin-mandarin-2a/' },
    { g: '3', name: '三年級', path: '../../hanlin-mandarin-3a/' },
    { g: '4', name: '四年級', path: '../../kangxuan-mandarin-4a/' },
    { g: '5', name: '五年級', path: '../../kangxuan-mandarin-5a/' },
    { g: '6', name: '六年級', path: '../../kangxuan-mandarin-6a/' }
  ];
  var TEAMS = ['red', 'blue'], DOT = { red: '🔴', blue: '🔵' }, PER_SIDE = 5, KEY = 'sedu:versus';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function grade(g) { return GRADES.filter(function (x) { return x.g === g; })[0]; }
  function saved() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function remember() {
    var o = {}; TEAMS.forEach(function (t) { o[t] = { g: side[t].g, lessons: side[t].picked() }; });
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }

  var side = {}, phase = 'setup', turn = 0, total = 0, score = { red: 0, blue: 0 };

  function Side(team, g, checked) {
    var s = { team: team, g: g, lessons: null, ready: -1, rewarded: false };
    s.box = el('section', 'picker ' + team);
    s.grades = el('div', 'grades');
    s.list = el('div', 'lessons');
    s.box.appendChild(el('h2', '', DOT[team] + (team === 'red' ? ' 紅隊' : ' 藍隊')));
    s.box.appendChild(s.grades); s.box.appendChild(s.list);
    GRADES.forEach(function (x) {
      var b = el('button', 'grade', x.name); b.type = 'button'; b.dataset.g = x.g;
      b.onclick = function () { if (s.g !== x.g) load(s, x.g, []); paint(); };
      s.grades.appendChild(b);
    });
    s.wrap = el('section', 'side ' + team);
    s.title = el('h3');
    s.wrap.appendChild(s.title);
    s.picked = function () {
      return Array.prototype.filter.call(s.list.querySelectorAll('input'), function (i) { return i.checked; }).map(function (i) { return i.value; });
    };
    s.send = function (m) { if (s.frame && s.frame.contentWindow) s.frame.contentWindow.postMessage(m, location.origin); };
    s.name = function () { return grade(s.g).name; };
    $('pickers').appendChild(s.box);
    $('stage').appendChild(s.wrap);
    side[team] = s;
    load(s, g, checked || []);
  }

  /* 換年級：開那個年級網站的 #/vs，等它回報開放的課次 */
  function load(s, g, checked) {
    s.g = g; s.lessons = null; s.want = checked;
    s.list.textContent = '讀取課次中…';
    if (s.frame) s.frame.remove();
    s.frame = el('iframe'); s.frame.allow = 'autoplay'; s.frame.title = grade(g).name;
    s.frame.src = grade(g).path + 'index.html#/vs';
    s.title.textContent = DOT[s.team] + ' ' + grade(g).name;
    s.wrap.appendChild(s.frame);
    clearTimeout(s.timer);
    s.timer = setTimeout(function () {
      if (!s.lessons) s.list.textContent = grade(g).name + '網站沒有回應，請重新整理這一頁（Ctrl + Shift + R）。';
    }, 15000);
  }

  function paint() {
    TEAMS.forEach(function (t) {
      var s = side[t], other = side[t === 'red' ? 'blue' : 'red'];
      if (!s) return;
      Array.prototype.forEach.call(s.grades.children, function (b) {
        b.classList.toggle('on', b.dataset.g === s.g);
        b.disabled = !!other && b.dataset.g === other.g;
      });
    });
    $('start').disabled = phase !== 'setup' || !TEAMS.every(function (t) { return side[t] && side[t].lessons && side[t].picked().length; });
  }

  function lessonsIn(s, lessons) {
    s.lessons = lessons;
    s.list.textContent = '';
    if (!lessons.length) s.list.textContent = '這個年級還沒有開放的課。';
    lessons.forEach(function (l, i) {
      var label = el('label'), box = el('input');
      box.type = 'checkbox'; box.value = l.id;
      box.checked = s.want.length ? s.want.indexOf(l.id) >= 0 : i === 0;
      box.onchange = paint;
      label.appendChild(box); label.appendChild(el('span', '', l.name));
      s.list.appendChild(label);
    });
    paint();
  }

  /* ---------- 比賽 ---------- */
  function start() {
    if ($('start').disabled) return;
    remember();
    phase = 'building'; $('start').disabled = true;
    $('setup-msg').textContent = '準備兩個年級的題目中…';
    TEAMS.forEach(function (t) { var s = side[t]; s.ready = -1; s.send({ vs: 'build', lessons: s.picked(), count: PER_SIDE }); });
  }
  function puller(team, pose) {
    var box = $('puller-' + team), img = el('img');
    box.textContent = '';
    img.alt = ''; img.src = '../../hanlin-mandarin-3a/images/team/' + team + '-' + pose + '.png';
    img.onerror = function () { img.remove(); box.appendChild(el('i', '', team === 'red' ? '🦖' : '🦕')); };
    box.appendChild(img);
  }
  function fmt(n) { return String(Math.round(n * 10) / 10); }
  function paintScore() {
    TEAMS.forEach(function (t) {
      var l = $('label-' + t); l.textContent = side[t].name() + ' ';
      l.appendChild(el('b', '', fmt(score[t]))); l.appendChild(document.createTextNode(' 分'));
    });
    $('board').style.setProperty('--pos', Math.max(-1, Math.min(1, (score.blue - score.red) / 6)));
  }
  function begin() {
    /* 兩邊題數一樣多才公平 */
    var n = Math.min(side.red.ready, side.blue.ready);
    if (n < 1) { phase = 'setup'; $('setup-msg').textContent = '有一個年級的題目不夠，請多勾幾課。'; paint(); return; }
    phase = 'play'; turn = 0; total = n * 2; score = { red: 0, blue: 0 };
    $('setup').hidden = true; $('board').hidden = false;
    $('stage').classList.remove('preload'); $('stage').hidden = false;
    puller('red', 'pull'); puller('blue', 'pull');
    paintScore(); ask();
  }
  function active() { return TEAMS[turn % 2]; }
  function ask() {
    var t = active(), other = t === 'red' ? 'blue' : 'red';
    $('count').textContent = '第 ' + (turn + 1) + '／' + total + ' 題';
    side[t].wrap.classList.add('active'); side[t].wrap.classList.remove('idle');
    side[other].wrap.classList.add('idle'); side[other].wrap.classList.remove('active');
    side[other].send({ vs: 'wait', text: '⏳ 下一題換' + side[other].name() + '！先安靜想一想，等一下派誰上台？' });
    side[t].send({ vs: 'ask', i: Math.floor(turn / 2), team: t, name: side[t].name(), last: turn + 1 >= total,
      hardMax: Math.min(side.red.hard, side.blue.hard) });
  }
  function say(text) {
    try { var u = new SpeechSynthesisUtterance(text); u.lang = 'zh-TW'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
  function finish() {
    phase = 'end';
    var win = score.red > score.blue ? 'red' : score.blue > score.red ? 'blue' : null;
    var text = win ? side[win].name() + '贏了！' : '平手！兩個年級都很棒！';
    var b = $('banner'); b.hidden = false; b.textContent = '';
    b.appendChild(el('span', '', '🏆 ' + (win ? DOT[win] + ' ' : '') + text));
    var again = el('button', 'big', '🔁 再比一場'); again.type = 'button'; again.onclick = function () { location.reload(); };
    b.appendChild(again);
    TEAMS.forEach(function (t) {
      var w = !win || win === t;
      if (w) puller(t, 'win');
      side[t].wrap.classList.remove('idle'); side[t].wrap.classList.toggle('active', w);
      side[t].send({ vs: 'end', score: score[t], win: w });
    });
    say(text + '全班的恐龍都得到食物了！');
  }

  window.addEventListener('message', function (e) {
    var m = e.data, t = TEAMS.filter(function (x) { return side[x] && side[x].frame && e.source === side[x].frame.contentWindow; })[0];
    if (e.origin !== location.origin || !m || !t) return;
    var s = side[t];
    if (m.vs === 'hello' && Array.isArray(m.lessons)) { if (!s.lessons) lessonsIn(s, m.lessons); }
    else if (m.vs === 'ready' && phase === 'building') {
      s.ready = m.count; s.hard = m.hard || 0;
      if (side.red.ready >= 0 && side.blue.ready >= 0) begin();
    } else if (m.vs === 'score' && phase === 'play' && t === active()) {
      score[t] += Number(m.points) || 0; paintScore();
    } else if (m.vs === 'turnDone' && phase === 'play' && t === active()) {
      turn++; if (turn >= total) finish(); else ask();
    }
  });

  $('stage').classList.add('preload'); $('stage').hidden = false;
  var last = saved();
  var red = last.red && grade(last.red.g) ? last.red : { g: '3' };
  var blue = last.blue && grade(last.blue.g) && last.blue.g !== red.g ? last.blue : { g: red.g === '4' ? '3' : '4' };
  Side('red', red.g, red.lessons);
  Side('blue', blue.g, blue.lessons);
  $('start').onclick = start;
  paint();
})();
