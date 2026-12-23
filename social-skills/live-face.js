/* 每一格每個角色的表情（掛到 EP.xxx.shots[第幾格].live.e）。
   一行一格：「第幾格 角色:情緒,毫秒:情緒…」。角色代號同 live.js；情緒：happy 開心、smile 微笑、sad 難過、cry 掉淚、
   worry 緊張、angry 生氣、surprise 嚇一跳、shy 不好意思、think 想一想（只有符號）、- 原來的臉 */
(function (EP) {
  var E = {
hall: `
0 m:smile q:happy
1 g:worry m:smile q:smile
2 g:worry m:smile q:happy
3 g:worry,1200:angry m:smile q:smile
4 g:angry,1550:surprise m:-,1500:surprise q:smile,1500:surprise
5 g:surprise m:angry q:worry
6 g:shy m:sad q:worry
7 g:shy m:sad q:worry
13 g:smile
14 g:smile
15 g:-,1000:think
16 g:think
17 g:smile
18 g:smile
19 g:smile
20 g:smile
21 g:worry m:smile q:smile
22 g:worry m:smile q:happy
23 g:surprise m:smile q:smile
24 g:-,700:think m:smile q:smile
25 g:smile m:-,1900:surprise q:-,1900:surprise
26 g:smile m:smile q:smile
27 g:smile m:smile q:smile
28 g:happy m:happy q:happy
34 g:happy
35 g:happy`,
call: `
0 t:smile g:smile r:-
1 g:happy
2 t:-,1600:think g:smile
3 t:- g:smile
4 t:- g:happy
5 t:worry g:smile r:-
6 t:worry g:smile r:-,600:worry
7 t:sad g:smile r:worry
8 t:sad g:- r:worry
14 g:-,1800:surprise
15 g:-
16 g:-,900:smile
17 g:smile
18 g:smile,1500:happy
19 g:smile
20 g:smile
21 g:smile
22 t:smile g:smile
23 t:- g:smile,1500:surprise
24 g:surprise,1900:smile t:-
25 g:happy t:smile r:smile
26 g:smile t:smile,1200:happy r:smile
27 g:smile t:happy r:smile
28 g:smile t:smile r:smile
29 g:happy t:happy r:smile`,
oops: `
0 g:smile w:smile
1 g:smile,1000:- w:smile
2 g:worry w:-
3 g:worry,900:surprise w:-,1200:surprise
4 g:worry w:sad
5 g:angry w:sad
6 g:worry w:sad
7 g:worry w:sad
8 g:worry w:sad
14 g:worry,1500:smile
16 g:worry,2200:smile
17 g:shy
18 g:shy
19 g:smile
20 g:smile
21 g:smile,1600:- w:smile
22 g:-,900:surprise w:-,1200:surprise
23 g:worry w:sad
24 g:shy w:-
25 g:smile w:smile
26 g:smile w:happy
27 g:smile w:happy
28 g:happy w:happy`,
join: `
0 m:happy q:happy
1 m:happy q:happy
2 g:happy m:happy q:happy
3 g:happy m:smile,1700:surprise q:smile,1700:surprise
4 g:happy m:surprise q:surprise
5 g:surprise m:angry q:angry
6 g:sad m:angry q:sad
7 g:sad m:angry q:sad
13 g:smile m:happy q:happy
14 g:think m:happy q:happy
15 g:smile m:happy q:happy
16 g:worry m:smile q:smile
17 g:smile m:smile q:smile
18 g:smile m:smile q:smile
19 g:smile m:smile q:smile
20 g:smile m:happy q:happy
21 g:think m:happy q:happy
22 g:worry,2200:smile m:smile q:smile
23 g:smile m:smile q:smile
24 g:happy m:smile q:happy
25 g:smile,1200:happy m:happy q:happy
26 g:happy m:happy q:happy
27 g:smile m:- q:-
28 g:sad m:shy q:-
29 g:smile m:smile q:smile
30 g:smile m:smile q:smile`,
laugh: `
0 g:smile t:smile w:- r:smile
1 g:smile t:smile w:- r:smile
2 g:-,900:worry t:- w:- r:-
3 g:shy w:happy r:worry t:worry
4 g:angry w:happy r:worry t:worry
5 g:angry w:happy r:worry t:worry
6 g:angry w:happy,1600:surprise r:surprise t:surprise
7 g:angry t:angry w:worry r:worry
8 g:angry t:worry w:worry r:worry
9 g:angry t:worry w:worry r:worry
15 g:angry,1500:-
16 g:-
17 g:-
19 g:smile
20 g:-
21 g:-
22 g:worry t:-
23 g:worry t:-
24 g:smile t:smile w:- r:smile
25 g:-,1200:angry w:happy t:- r:worry
26 g:angry w:happy t:- r:worry
27 g:- w:happy,3000:- r:worry t:-
28 g:- w:surprise,1500:worry r:- t:smile
29 g:- w:shy r:smile t:smile
30 g:worry t:worry,2600:smile w:sad r:-
31 g:smile t:smile w:smile r:smile
32 g:smile t:happy w:smile r:smile
33 g:happy t:happy w:smile r:smile`,
help: `
0 g:- t:smile r:smile
1 g:-,1500:think t:smile
2 g:worry t:smile r:-
3 g:angry t:- r:-
4 g:sad t:- r:-
5 t:worry g:sad r:-
6 g:sad t:worry r:-
12 g:-,1500:think
14 g:-,1500:smile
15 g:smile
16 g:worry
17 g:worry
18 g:happy
19 g:happy
20 g:-,2500:think t:smile
21 g:think t:smile
22 g:worry t:smile
23 g:worry,900:smile t:smile
24 t:worry g:smile
25 g:worry t:-
26 t:smile g:-,2200:smile
27 g:happy t:smile r:smile
28 g:smile t:smile r:smile
29 g:happy t:happy r:smile`,
nose: `
0 g:smile q:smile
1 g:-,500:worry q:smile
2 g:worry q:-
3 g:worry q:surprise
4 g:worry q:worry
5 g:worry q:sad
11 g:worry,1400:smile
12 g:-
13 g:-
14 g:-
15 g:-
16 g:-
17 g:-
18 g:smile q:smile
19 g:worry q:smile
20 g:worry,900:smile q:smile
21 g:- q:smile
22 g:- q:smile
23 g:- q:smile
24 g:smile q:happy
25 g:happy q:happy`,
share: `
0 g:smile t:smile r:smile
1 g:- t:smile r:smile
2 g:-,700:happy t:smile r:smile
3 g:happy t:smile r:-
4 g:happy t:-,1500:surprise r:worry
5 g:happy t:worry r:worry
6 g:happy t:sad r:sad
7 g:- t:sad r:sad
13 g:-,1400:smile
14 g:smile
15 g:smile
17 g:happy
18 g:-
19 g:-
20 g:-
21 g:smile t:smile r:smile
22 g:happy,1600:smile t:smile r:smile
23 g:smile t:smile r:smile
24 g:worry,1800:- t:- r:-
25 g:- t:smile r:smile
26 g:happy t:smile r:smile
27 g:happy t:smile r:happy
28 g:happy t:happy r:smile
29 g:smile t:smile r:smile`,
prank: `
0 g:smile m:- q:smile w:smile
1 g:-,1600:happy q:- w:-
2 g:happy q:- w:-
3 g:happy q:- w:-
4 g:happy q:surprise w:surprise
5 m:surprise g:happy q:worry w:happy
6 m:sad g:happy q:angry w:worry
7 m:sad g:- q:angry w:worry
13 g:happy,1500:surprise
14 g:think
15 g:think
16 g:worry,1300:-
17 g:happy
18 g:happy
19 g:smile q:smile w:smile
20 g:happy,1800:surprise
21 g:think,2200:sad
22 g:smile q:smile w:smile
23 g:happy m:-,900:surprise q:smile w:smile
24 g:happy m:smile q:smile w:smile
25 g:happy m:happy q:smile w:smile
26 g:happy m:happy q:happy w:happy
27 g:happy m:happy q:happy w:happy
28 g:happy m:happy q:happy w:happy`,
friend: `
0 r:smile
1 g:happy r:smile
2 g:happy r:-
3 g:sad r:-
4 g:angry r:-
5 g:- r:surprise
6 g:shy r:worry
7 g:shy r:sad
13 g:think r:smile
14 g:smile r:smile
16 g:happy r:smile
17 g:smile r:happy
18 g:smile r:smile
19 g:smile r:-
20 g:smile r:-
21 g:smile r:smile
22 g:smile r:-
23 g:-,1200:smile r:-
24 g:smile r:-,1500:smile
25 g:smile r:smile
26 g:smile r:happy
27 g:happy r:happy
28 g:happy r:happy
29 g:-,1500:worry r:-
30 g:smile r:smile
31 g:happy m:happy r:smile
32 g:happy m:happy r:smile`,
busy: `
0 g:- w:- t:smile
1 g:- w:think t:smile
2 g:-,500:worry w:-
3 g:worry w:-
4 g:worry w:-
5 g:surprise w:angry t:surprise
6 g:sad w:angry t:worry
7 g:sad w:angry t:worry
13 g:think w:-
14 g:smile w:-
16 g:smile w:-
17 g:smile t:-,1800:smile w:-
18 g:smile t:smile w:-
19 g:smile t:smile w:-
20 g:smile t:smile w:-
21 g:- w:-
22 g:-,900:think w:-
23 g:smile w:-
24 g:smile w:-
25 g:smile w:happy
26 g:smile t:smile w:smile
27 g:smile t:smile w:smile
28 g:happy t:happy w:smile
29 g:happy t:happy w:smile`,
truth: `
0 g:- w:- r:-
1 g:angry w:angry r:worry
2 g:angry w:-,900:surprise r:surprise
3 g:worry t:worry w:angry r:worry
4 g:worry t:- w:angry r:worry
5 g:worry w:angry r:surprise t:-
6 g:shy w:angry r:worry t:surprise
7 g:shy w:angry r:sad t:sad
8 g:shy w:angry r:sad t:sad
14 g:sad,1500:think
16 g:worry
17 g:worry
18 g:shy
19 g:smile
20 g:smile
21 g:angry,2600:worry w:-,1700:surprise r:worry
22 g:worry w:angry r:worry t:worry
23 g:worry w:angry r:- t:smile
24 g:shy w:angry r:smile t:smile
25 g:shy w:-,1500:smile r:smile t:smile
26 g:shy w:sad r:- t:smile
27 g:smile w:happy r:smile t:happy
28 g:happy w:happy r:happy t:happy
29 g:happy w:happy r:happy t:happy`,
shop: `
0 g:smile t:smile
1 g:smile t:smile
2 g:-,1000:happy t:smile
3 g:happy,1800:worry t:-
4 g:worry t:-
5 g:surprise t:surprise c:-
6 g:worry,1000:shy t:worry
7 g:shy t:sad
13 g:happy,1500:-
14 g:smile
15 g:smile
16 g:smile
17 g:sad,2000:smile
18 g:smile
19 g:smile t:smile
20 g:-,1000:happy t:smile
21 g:think t:smile
22 g:smile t:smile
23 g:happy t:happy
24 g:-,1200:happy t:smile
25 g:smile t:smile
26 g:smile t:smile
27 g:happy t:smile
28 g:happy t:happy
29 g:happy t:happy`,
phone: `
0 g:happy mo:smile
1 g:smile mo:-
2 g:happy mo:surprise
3 g:happy,1800:surprise mo:-
4 g:angry mo:worry
5 g:angry mo:surprise
6 g:angry mo:worry
7 g:sad mo:worry
8 g:sad mo:sad
14 g:sad
15 g:sad
16 g:-
18 g:smile
19 g:- mo:smile
20 g:smile mo:smile
21 g:happy mo:smile
22 g:-,1500:sad mo:-
23 g:angry,1600:- mo:worry
24 g:sad mo:worry
25 g:- mo:smile
26 g:-
27 g:smile mo:smile
28 g:happy mo:happy
29 mo:happy
30 mo:happy`,
fire: `
0 g:smile d:smile
1 g:happy d:-
2 g:-,1800:sad d:-
3 g:angry d:worry
4 g:angry d:-
5 g:angry d:-,900:surprise
6 g:- d:worry
7 g:shy d:worry
8 g:shy d:sad
14 g:sad
15 g:sad
16 g:-
18 g:smile
19 g:smile d:smile
20 g:- d:smile
21 g:smile d:smile
22 g:smile d:smile
23 g:-,1500:sad d:-
24 g:angry,1600:- d:worry
25 g:sad d:worry
26 g:- d:smile
27 g:smile
28 g:smile d:smile
29 g:happy d:smile
30 d:happy
31 d:happy`
  };
  Object.keys(E).forEach(function (id) {
    if (!EP[id]) return;
    E[id].trim().split('\n').forEach(function (line) {
      var p = line.trim().split(' '), s = EP[id].shots[+p[0]], e = {}; if (!s || !s.live) return;
      p.slice(1).forEach(function (x) {
        var i = x.indexOf(':'), t = x.slice(i + 1).split(',');
        e[x.slice(0, i)] = t.map(function (y, n) { var q = y.split(':'), v = n ? q[1] : q[0]; return [n ? +q[0] : 0, v === '-' ? null : v]; });
      });
      s.live = Object.assign({}, s.live, { e: e });
    });
  });
})(window.EPISODES);
