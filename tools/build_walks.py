"""把「跨步」的角色圖拆成大腿、小腿、腳掌、手臂，照真人步態算出一整圈（兩步）的走路影格。
原圖在 animation-assets-original 分支；輸出 social-skills/anim/<情境>/walk/<圖名>/<步幅><影格>.webp 和 social-skills/walk-sets.js
用法：python3 tools/build_walks.py [只做名稱含有這串字的圖]（在倉庫根目錄執行；先 git fetch 該分支）"""
import io, json, os, subprocess, sys
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image
BR = 'origin/animation-assets-original'; ROOT = 'social-skills'; N = 24; GROUND = 1478
# 關節座標（原圖像素）：腿＝髖、膝、踝、腳跟底、腳尖底；手＝肩、肘、腕、指尖。near＝靠鏡頭的那一側
RIG = {
 'S01_hall/george_walk_1': dict(s=1, hem=850, cr=[(460, 1025), (560, 850), -1], sf=[(400, 520), (335, 600), (350, 620), (392, 650), (410, 600)],
   near=[(460, 860), (357, 1110), (262, 1365), (190, 1440), (375, 1472)], far=[(510, 860), (580, 1120), (685, 1365), (667, 1472), (844, 1362)],
   an=[(487, 550), (545, 735), (650, 830), (720, 870)], af=[(385, 580), (305, 720), (268, 830), (255, 920)],
   sl=[(430, 505), (545, 520), (560, 652), (470, 690), (425, 680)], to=[(385, 560), (378, 700), (352, 852), (455, 850), (558, 866), (554, 640), (548, 520), (400, 490)]),
 'S15_fire/george_walk_1': dict(s=1, hem=845, cr=[(476, 1020), (375, 880), 1],
   near=[(500, 850), (596, 1100), (696, 1360), (690, 1476), (880, 1370)], far=[(440, 850), (376, 1100), (247, 1318), (150, 1400), (335, 1465)],
   an=[(465, 555), (365, 700), (300, 820), (275, 900)], af=[(590, 610), (660, 745), (750, 773), (805, 775)],
   sl=[(440, 510), (525, 520), (490, 665), (385, 595)], to=[(425, 540), (415, 680), (380, 825), (470, 845), (560, 850), (590, 700), (595, 520), (500, 490)]),
 'S14_phone/george_walk_1': dict(s=-1, hem=868, cr=[(520, 1027), (613, 913), -1],
   near=[(540, 870), (416, 1100), (267, 1347), (300, 1468), (118, 1375)], far=[(575, 870), (633, 1100), (800, 1313), (890, 1365), (718, 1470)],
   an=[(545, 560), (650, 745), (700, 850), (715, 935)], af=[(425, 620), (373, 735), (310, 830), (270, 870)],
   sl=[(500, 520), (570, 510), (640, 640), (545, 700)], to=[(440, 540), (430, 700), (425, 865), (530, 872), (635, 862), (612, 700), (600, 560), (530, 500)]),
 'S14_phone/george_bag_walk_1': dict(s=1, hem=868, cr=[(500, 1027), (420, 913), 1],
   near=[(530, 870), (607, 1100), (713, 1367), (700, 1473), (895, 1385)], far=[(450, 870), (387, 1093), (240, 1313), (140, 1350), (275, 1472)]),
 'S11_busy/george_sheet_walk_2': dict(s=-1, hem=880, cr=[(509, 1067), (609, 913), -1],
   near=[(500, 875), (425, 1100), (336, 1387), (369, 1472), (186, 1450)], far=[(560, 875), (593, 1100), (743, 1313), (830, 1350), (690, 1450)]),
 'S02_call/teacher_walk_1': dict(s=1, hem=0, skirt=[(140, 1170), (227, 1223), (267, 1250), (320, 1280), (427, 1266), (520, 1280), (607, 1257), (673, 1230), (740, 1200)], waist=(430, 720), sf=[(556, 380), (600, 470), (680, 600), (612, 660), (556, 610)],
   near=[(420, 740), (335, 1060), (213, 1363), (150, 1430), (325, 1475)], far=[(460, 740), (590, 1070), (707, 1397), (700, 1474), (878, 1385)],
   an=[(370, 440), (305, 600), (250, 750), (215, 860)], af=[(575, 450), (620, 600), (690, 690), (750, 770)],
   sl=[(320, 360), (440, 330), (385, 610), (330, 670), (240, 650), (260, 540)], to=[(390, 420), (350, 600), (325, 690), (420, 712), (470, 716), (575, 705), (578, 400), (540, 300), (400, 330)]),
 'S12_truth/teacher_out_walk_1': dict(s=1, hem=0, skirt=[(210, 1143), (264, 1177), (351, 1207), (411, 1250), (491, 1243), (524, 1261), (611, 1250), (691, 1213), (750, 1200)], waist=(480, 740),
   near=[(450, 740), (365, 1040), (244, 1317), (195, 1370), (315, 1450)], far=[(500, 740), (600, 1075), (677, 1410), (672, 1474), (842, 1440)],
   an=[(415, 430), (355, 600), (295, 740), (260, 850)],
   sl=[(380, 350), (470, 300), (440, 560), (385, 650), (300, 620), (320, 520)], to=[(430, 420), (410, 600), (375, 700), (490, 738), (530, 500), (500, 300), (440, 330)]),
 # 偷偷走：上半身是「拿著紙條偷笑」，腿借用情境 15 的
 'S09_prank/george_note_walk': dict(s=1, top='S09_prank/george_note_grin', cuty=829, legs='S15_fire/george_walk_1', off=(31, -30), gaits='s', lean=5),
}
for _k, _r in RIG.items():
    if 'legs' in _r:
        _b = RIG[_r['legs']]; _r['near'] = [(x + _r['off'][0], y + _r['off'][1]) for x, y in _b['near']]; _r['far'] = [(x + _r['off'][0], y + _r['off'][1]) for x, y in _b['far']]
# 步態表：一圈的 0%~90%（0＝腳跟著地）。大腿、膝蓋彎曲、腳掌俯仰（腳尖朝上為正）
HIP = [27, 23, 15, 6, -4, -12, -8, 9, 23, 28]; KNEE = [4, 14, 14, 8, 5, 10, 38, 58, 46, 16]; FOOT = [20, 2, 0, 0, -2, -16, -40, -28, -4, 12]
def cyc(T, p):
    n = len(T); x = (p % 1) * n; i = int(x); f = x - i; a, b, c, d = [T[(i + k) % n] for k in (-1, 0, 1, 2)]
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
GAIT = {'a': dict(k=.55, lift=.72), 'b': dict(k=1, lift=1), 's': dict(k=.62, lift=1.25, crouch=1)}   # 小步、正常步、躡手躡腳

def far_of(r):
    o = (np.array(r['far'][0]) - r['near'][0]) * .6; return [tuple(np.array(q) + o) for q in r['near']]
def rgba(k): return np.array(Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'{BR}:{ROOT}/animation-assets/{k.split("/")[0]}/layers/{k.split("/")[1]}.png']))).convert('RGBA'))
def poly(shape, pts): m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255); return m > 0
def seg(P, a, b):
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1), t
def dist(P, ch): return np.min([seg(P, ch[i], ch[i + 1])[0] for i in range(len(ch) - 1)], 0)
def cut(im, m, soft=1.1):
    o = im.copy(); a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), soft) if soft else m; o[..., 3] = (im[..., 3] * np.clip(a, 0, 1)).astype(np.uint8); return o
def rot(d): c, s = np.cos(np.radians(d)), np.sin(np.radians(d)); return np.array([[c, -s], [s, c]])   # 畫面座標：正＝順時針
def over(b, t):
    a = t[..., 3:].astype(np.float32) / 255; ba = b[..., 3:].astype(np.float32) / 255; oa = a + ba * (1 - a)
    rgb = (t[..., :3] * a + b[..., :3] * ba * (1 - a)) / np.maximum(oa, 1e-4); return np.dstack([rgb, oa * 255]).clip(0, 255).astype(np.uint8)
def bleed(im):
    """透明處填上旁邊的顏色，縮放時邊緣才不會發白"""
    m = im[..., 3] > 40; k = im.copy(); w = m.astype(np.float32); c = im[..., :3].astype(np.float32) * w[..., None]
    b = cv2.blur(c, (15, 15)) / np.maximum(cv2.blur(w, (15, 15)), 1e-3)[..., None]; k[..., :3] = np.where(m[..., None], im[..., :3], b.clip(0, 255)); return k

def skin(im, src, bones, wfun, step=18):
    """bones：[(來源支點, 目標支點, 旋轉度)]；wfun(P)→每個點對各骨頭的權重。用三角網格變形"""
    ys, xs = np.where(src[..., 3] > 0); H, W = src.shape[:2]
    if not len(xs): return np.zeros_like(src)
    x0, x1, y0, y1 = xs.min() - 4, xs.max() + step, ys.min() - 4, ys.max() + step
    gx, gy = np.arange(x0, x1 + step, step), np.arange(y0, y1 + step, step); G = np.stack(np.meshgrid(gx, gy), -1).astype(np.float64); w = wfun(G)
    Q = sum(w[k][..., None] * ((G - np.array(b[0])) @ rot(b[2]).T + np.array(b[1])) for k, b in enumerate(bones))
    mx = np.full((H, W), -9, np.float32); my = mx.copy(); al = src[..., 3]
    for j in range(len(gy) - 1):
        for i in range(len(gx) - 1):
            a, b = max(0, int(gy[j])), max(0, int(gx[i]))
            if not al[a:a + step + 1, b:b + step + 1].any(): continue
            for t in (((j, i), (j, i + 1), (j + 1, i)), ((j + 1, i + 1), (j + 1, i), (j, i + 1))):
                q = np.array([Q[c] for c in t]); s = np.array([G[c] for c in t]); lo, hi = np.floor(q.min(0)).astype(int), np.ceil(q.max(0)).astype(int) + 1
                lo = np.maximum(lo, 0); hi = np.minimum(hi, [W, H])
                if (hi <= lo).any(): continue
                M = np.array([q[1] - q[0], q[2] - q[0]]).T; D = np.linalg.det(M)
                if abs(D) < 1e-6: continue
                X, Y = np.meshgrid(np.arange(lo[0], hi[0]), np.arange(lo[1], hi[1])); I = np.linalg.inv(M); dx, dy = X - q[0, 0], Y - q[0, 1]
                u, v = I[0, 0] * dx + I[0, 1] * dy, I[1, 0] * dx + I[1, 1] * dy; ok = (u >= -.01) & (v >= -.01) & (u + v <= 1.01)
                S = s[0] + u[..., None] * (s[1] - s[0]) + v[..., None] * (s[2] - s[0]); mx[Y[ok], X[ok]] = S[..., 0][ok]; my[Y[ok], X[ok]] = S[..., 1][ok]
    b = bleed(src); o = cv2.remap(b, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0)); return o
def sm(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def chainw(ch, blend):
    """沿著骨頭鏈的權重：到關節附近平滑地換到下一根"""
    ch = [np.array(c, float) for c in ch]
    def f(P):
        ts = []
        for j in range(1, len(ch) - 1):
            d1 = (ch[j] - ch[j - 1]) / np.linalg.norm(ch[j] - ch[j - 1]); d2 = (ch[j + 1] - ch[j]) / np.linalg.norm(ch[j + 1] - ch[j]); n = d1 + d2; n = n / np.linalg.norm(n)
            ts.append(sm(((P - ch[j]) @ n) / (2 * blend[j - 1]) + .5))
        w = []; rest = np.ones(P.shape[:-1])
        for t in ts: w.append(rest * (1 - t)); rest = rest * t
        return w + [rest]
    return f
def ang(a, b, s): return np.degrees(np.arctan2(s * (b[0] - a[0]), b[1] - a[1]))     # 與垂直線的夾角，往前為正
def pitch(h, t, s): return np.degrees(np.arctan2(-(t[1] - h[1]), s * (t[0] - h[0])))  # 腳尖往上為正
def vec(a, L, s): return np.array([s * np.sin(np.radians(a)), np.cos(np.radians(a))]) * L

def biggest(im):
    n, lab, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 40).astype(np.uint8)); o = im.copy()
    if n > 1: o[cv2.dilate((lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5))) == 0, 3] = 0
    return o
def layers(im, r):
    H, W = im.shape[:2]; P = np.stack(np.meshgrid(np.arange(W), np.arange(H)), -1).astype(np.float64); X, Y = P[..., 0], P[..., 1]
    R, G, B = [im[..., k].astype(int) for k in range(3)]; out = {}; arms = np.zeros((H, W), bool); body = im.copy()
    # 手：膚色＋靠鏡頭那隻的袖子
    for nm in ('af', 'an'):
        if nm not in r: continue
        ch = r[nm]; d = dist(P, ch); sk = (R > 175) & (R - B > 45) & (G > 120) & (d < 78) & (im[..., 3] > 60)
        a = np.array(ch[0]); b = np.array(ch[1]); along = ((P - a) @ (b - a)) / ((b - a) @ (b - a)); sk &= along > .35
        n, lab, st, _ = cv2.connectedComponentsWithStats(sk.astype(np.uint8)); sk = (lab == 1 + np.argmax(st[1:, 4])) if n > 1 else sk
        m = cv2.dilate(sk.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))) > 0
        sv = poly(im.shape, r['sl'] if nm == 'an' else r.get('sf', [(0, 0)] * 3)) & (im[..., 3] > 0); arms |= m; mm = m | sv; out[nm] = cut(im, mm)
        if nm == 'an':
            t = poly(im.shape, r['to']); hole = (m | (poly(im.shape, r['sl']) & (along > .5))); hole = cv2.dilate(hole.astype(np.uint8), np.ones((13, 13))) > 0
            stray = (cv2.dilate(sv.astype(np.uint8), np.ones((45, 45))) > 0) & ~t & (dist(P, ch) < 95) & (Y > ch[0][1] - 20)
            sm_ = cv2.resize(body[..., :3], None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); hs = cv2.resize(((hole) | (im[..., 3] < 200)).astype(np.uint8), (W // 4, H // 4), interpolation=cv2.INTER_NEAREST)
            f = cv2.resize(cv2.GaussianBlur(cv2.inpaint(sm_, hs, 5, cv2.INPAINT_TELEA), (0, 0), 2), (W, H), interpolation=cv2.INTER_CUBIC)
            fill = hole & t; body[fill, :3] = f[fill]; body[fill, 3] = 255; body[(hole | stray) & ~t, 3] = 0
        else: body = cut(body, ~((m | (cv2.dilate(sv.astype(np.uint8), np.ones((9, 9))) > 0)) & ~poly(im.shape, r['to'])), .8)
    # 手移開後的衣服邊緣：修平滑、補上描線，再丟掉零星碎片
    if arms.any():
        was = im[..., 3] > 128; a0 = body[..., 3] > 128; gone = cv2.dilate((was & ~a0).astype(np.uint8), np.ones((9, 9))) > 0
        sa = cv2.GaussianBlur(a0.astype(np.float32), (0, 0), 5); body[gone, 3] = (np.clip((sa[gone] - .5) * 6 + .5, 0, 1) * body[gone, 3]).astype(np.uint8)
        a1 = body[..., 3] > 128; ln = a1 & (cv2.dilate((was & ~a1).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0)
        k = cv2.GaussianBlur(ln.astype(np.float32), (0, 0), .9)[..., None]; body[..., :3] = (body[..., :3] * (1 - k) + np.array([92, 52, 34]) * k).astype(np.uint8)
    body = biggest(body)
    if r['hem']:
        orange = (R - B > 55) | (R - G > 40); low = (Y > r['hem'] - 12) & ~(orange & (Y < r['hem'] + 45)) & ~arms
        ch, cf = r['near'], r['far']; up = body.copy(); up[low & (Y > r['hem'] - 2), 3] = 0; up[Y > r['hem'] + 45, 3] = 0
        n, lab, st, _ = cv2.connectedComponentsWithStats((low & (im[..., 3] > 60)).astype(np.uint8)); low &= lab == 1 + np.argmax(st[1:, 4])
        xs = np.where(low[r['hem'] + 20])[0]; mid, hw = (xs.min() + xs.max()) / 2, (xs.max() - xs.min()) / 2
        out['pel'] = cut(im, low & (((X - mid) / (hw + 3)) ** 2 + (np.maximum(0, Y - r['hem']) / 62) ** 2 < 1), 1.5)
        c0, c1, sd = r['cr']; line = c0[0] + (Y - c0[1]) * (c1[0] - c0[0]) / (c1[1] - c0[1]); top = Y < c0[1]   # 胯下以上：用內側褲線分開兩腿
        da, db = np.minimum(dist(P, ch[:3] + [ch[4]]), dist(P, ch[2:])), np.minimum(dist(P, cf[:3] + [cf[4]]), dist(P, cf[2:]))
        m = low & np.where(top, (X - line) * sd > -3, da < db); m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))) > 0 if r['hem'] else m
        m |= low & (Y > c0[1] + 120) & (da < db)
        out['near'] = cut(im, m); out['near'] = biggest(out['near']); out['hip'] = (r['hem'], xs.min(), xs.max())   # 靠鏡頭的腿整條看得到，兩條腿都用它
        out['up'] = up
    else:
        h = np.interp(X, [p[0] for p in r['skirt']], [p[1] for p in r['skirt']]); up = body.copy(); up[Y > h + 5, 3] = 0; low = Y > h + 5; wy = r['waist'][1]
        for a, b, nm in ((r['near'], r['far'], 'near'),):
            m = low & (dist(P, a[1:]) < dist(P, b[1:])); l = cut(im, m, .8); l = biggest(l)
            # 小腿往裙子裡面延伸
            k, an = np.array(a[1], float), np.array(a[2], float); u = (k - an) / np.linalg.norm(k - an); band = None
            ys, xs = np.where((l[..., 3] > 200) & (Y < h + 22)); c0 = np.array([xs.mean(), ys.mean()]); wd = (xs.max() - xs.min()) * .5
            e = np.zeros((H, W, 4), np.uint8); col = np.median(im[(l[..., 3] > 200) & (Y < h + 40) & (R > 170)][:, :3], 0); q = np.array([-u[1], u[0]]); c1 = c0 + u * 130; c0 = c0 - u * 6
            cv2.fillPoly(e, [np.array([c0 - q * wd * .8, c0 + q * wd * .8, c1 + q * wd * .8, c1 - q * wd * .8], np.int32)], tuple(int(z) for z in col) + (255,), cv2.LINE_AA); out[nm] = over(e, l)
        sk = up.copy(); sk[Y < wy + 10, 3] = 0; dark = (R < 110) & (np.abs(R - B) < 34); out['skirt'] = biggest(cut(up, (Y > wy - 130) & (dark | (Y > wy + 8)) & ~arms, .8)); top = up.copy(); top[(Y > wy + 30) & ~arms, 3] = 0; out['up'] = biggest(cut(top, Y < wy + 26, .8))
    return out

def leg(l, ch, p, g, s, dy, far, off=(0, 0)):
    """一條腿：回傳（變形後的圖, 腳跟、腳尖位置）"""
    k = g['k']; th = cyc(HIP, p) * k + (2 if k < 1 else 0); kn = cyc(KNEE, p); kn = kn * (.35 + .65 * k) if kn < 20 else 20 * (.35 + .65 * k) + (kn - 20) * g['lift']; ft = cyc(FOOT, p) * (.35 + .65 * k)
    if g.get('crouch'): th += 9; kn += 17
    if g['lift'] > 1.1: th += 12 * max(0, np.sin((p - .55) / .45 * np.pi)) if p % 1 > .55 else 0
    h, kn0, an, he, to = [np.array(c, float) for c in ch]; L1, L2 = np.linalg.norm(kn0 - h), np.linalg.norm(an - kn0); L1 = L2 = (L1 + L2) / 2
    H = h + np.array([off[0], dy + off[1]]); K_ = H + vec(th, L1, s); A = K_ + vec(th - kn, L2, s)
    d1, d2, d3 = -s * (th - ang(h, kn0, s)), -s * (th - kn - ang(kn0, an, s)), -s * (ft - pitch(he, to, s)); R3 = rot(d3)
    sole = [A + R3 @ (he - an), A + R3 @ (to - an)]
    if l is None: return None, sole
    o = skin(None, l, [(h, H, d1), (kn0, K_, d2), (an, A, d3)], chainw([h, kn0, an, an + (an - kn0) * .3 + (to - he) * .35], [46, 14]))
    if far: o[..., :3] = (o[..., :3] * .9).astype(np.uint8)
    return o, sole

def arm(l, ch, a, bend, s, dy):
    S, E, W_, T = [np.array(c, float) for c in ch]; ua, fa = ang(S, E, s), ang(E, W_, s); d1 = -s * (a - ua); d2 = -s * (a + bend - fa); Sx = S + np.array([0, dy]); Ex = Sx + rot(d1) @ (E - S)
    cw = chainw([S, E, T], [42]); u = (E - S) / np.linalg.norm(E - S); L = np.linalg.norm(E - S)
    def f(P):
        w1, w2 = cw(P); t = sm(((P - S) @ u) / L / .5 + .12); return [w1 * (1 - t), w1 * t, w2]     # 肩膀固定，袖口才跟著轉
    return skin(None, l, [(S, Sx, 0), (S, Sx, d1), (E, Ex, d2)], f)

def shift(im, dy, lean=0, piv=(0, 0)):
    M = cv2.getRotationMatrix2D((float(piv[0]), float(piv[1])), -lean, 1); M[1, 2] += dy
    return cv2.warpAffine(bleed(im), M, (im.shape[1], im.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))

def gait(r, g):
    """每一格：身體高度（讓最低的腳剛好踩在地上）、前進多少（踩著地的腳不滑動）"""
    s = r['s']; dys = []; so = []
    for i in range(N):
        p = i / N; a = leg(None, r['near'], p, g, s, 0, 0)[1]; b = leg(None, far_of(r), p + .5, g, s, 0, 0)[1]; dys.append(GROUND - max(q[1] for q in a + b)); so.append(a + b)
    adv = [0]
    for i in range(N):
        j = (i + 1) % N; low = max(range(4), key=lambda k: so[i][k][1] + so[j][k][1]); adv.append(adv[-1] + max(0, -s * (so[j][low][0] - so[i][low][0])))
    return dys, adv

def bend(l, ch, d1, d2, s=1):
    """手臂在原姿勢上再轉：d1 上臂、d2 前臂（順時針為正）"""
    S, E, T = [np.array(c, float) for c in ch]; Ex = S + rot(d1) @ (E - S); cw = chainw([S, E, T], [40]); u = (E - S) / np.linalg.norm(E - S); L = np.linalg.norm(E - S)
    def f(P):
        w1, w2 = cw(P); t = sm(((P - S) @ u) / L / .42 + .1); return [w1 * (1 - t), w1 * t, w2]
    return skin(None, l, [(S, S, 0), (S, S, d1), (E, Ex, d2)], f), lambda q: Ex + rot(d2) @ (np.array(q, float) - E)

NOTE_ON = {'ming_seat_tidy': [(580, 765), (618, 782), (579, 857), (540, 838)], 'ming_seat_turn': [(586, 768), (624, 785), (586, 860), (547, 842)]}   # 背上的紙條四角：順著背的斜度
def paste_note(o, quad):
    n = bleed(rgba('S09_prank/prop_note')); M = cv2.getPerspectiveTransform(np.float32([(8, 8), (504, 8), (504, 502), (8, 502)]), np.float32(quad))
    n[..., :3] = (n[..., :3] * np.array([1, .93, .72])).astype(np.uint8); sh = cv2.warpPerspective(n, np.float32([[1, 0, 3], [0, 1, 5], [0, 0, 1]]) @ M, (o.shape[1], o.shape[0]), flags=cv2.INTER_AREA)
    sh[..., :3] = (40, 40, 30); sh[..., 3] = (cv2.GaussianBlur(sh[..., 3], (0, 0), 3) * .28).astype(np.uint8); sh[..., 3] = np.minimum(sh[..., 3], o[..., 3])
    return over(over(o, sh), cv2.warpPerspective(n, M, (o.shape[1], o.shape[0]), flags=cv2.INTER_AREA))
def save(o, f): Image.fromarray(o).resize((o.shape[1] // 2, o.shape[0] // 2), Image.LANCZOS).save(f'{ROOT}/anim/S09_prank/layers/{f}.webp', quality=88, method=4)
STICK = [(-4, -58, 1), (6, -50, 1), (16, -36, 1), (24, -18, 1), (29, 2, 1), (32, 18, 1), (34, 30, 1), (35, 35, 1), (31, 22, 0), (24, -4, 0), (14, -34, 0), (4, -54, 0)]   # 上臂、前臂的角度，手上還有沒有紙條
def stick(i):
    """貼紙條：手臂從胸前慢慢伸出去、按在背上，再縮回來"""
    cv2.setNumThreads(1); im = rgba('S09_prank/george_note_stick'); H, W = im.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; R, G, B = [im[..., k].astype(int) for k in range(3)]
    box = (X > 915) & (Y > 515); sk = (B > 112) & (R - B > 50) & (B < 190) & (G < 205); keep = cv2.dilate(biggest(cut(im, sk & (X > 640) & (Y < 700), 0))[..., 3], np.ones((7, 7))) > 40; hand = im.copy(); hand[box & ~keep, 3] = 0
    sl = poly(im.shape, [(545, 530), (660, 560), (600, 672), (520, 660), (520, 600)]); m = sl | ((X > 625) & (Y < 700) & (Y > 520)); a = biggest(cut(hand, m, .8))
    body = im.copy(); body[(X > 625) & (Y > 520) & (Y < 700), 3] = 0; hole = sl & (X > 560); t = poly(im.shape, [(400, 520), (590, 530), (585, 600), (560, 660), (450, 700)]); f = cv2.inpaint(body[..., :3], (cv2.dilate((hole).astype(np.uint8), np.ones((5, 5)))), 5, cv2.INPAINT_TELEA)
    body[hole & t, :3] = f[hole & t]; body[hole & ~t, 3] = 0; body = biggest(body)
    d1, d2, on = STICK[i]; g, at = bend(a, [(566, 574), (735, 607), (905, 575)], d1, d2); o = body
    if on:
        q = np.array([at(c) for c in [(930, 530), (1012, 533), (1009, 612), (926, 608)]]); c = q.mean(0); k = sm(np.array((i - 3) / 4.)); tg = np.array(NOTE_ON['ming_seat_tidy'], float); tg -= tg.mean(0)
        o = paste_note(o, (q - c) * (1 - k) + tg * k + c)
    o = over(o, g); save(o, f'george_stick_{i:02d}')
    if i == 7: print('contact', q.mean(0))
def ming(n): save(paste_note(rgba(f'S09_prank/{n}_w'), NOTE_ON[n]), f'{n}_note_w')

def one(job):
    k, nm, ii, dys = job; cv2.setNumThreads(1); r = RIG[k]; im = rgba(r.get('top', k))
    if 'legs' in r:
        b = layers(rgba(r['legs']), RIG[r['legs']]); mv = np.float32([[1, 0, r['off'][0]], [0, 1, r['off'][1]]]); L = {q: cv2.warpAffine(b[q], mv, (im.shape[1], im.shape[0])) for q in ('near', 'pel')}; h = b['hip']; L['hip'] = (h[0] + r['off'][1], h[1] + r['off'][0], h[2] + r['off'][0])
        Y = np.mgrid[0:im.shape[0], 0:im.shape[1]][0]; o = im[..., 0].astype(int) - im[..., 2] > 40; L['up'] = biggest(cut(im, (Y < r['cuty'] - 14) | ((Y < r['cuty'] + 14) & (cv2.dilate(o.astype(np.uint8), np.ones((5, 5))) > 0)), .8))
    else: L = layers(im, r)
    for i in ii: frame(k, nm, i, dys[i], r, im, L)

def frame(k, nm, i, dy, r, im, L):
    g = GAIT[nm]; s = r['s']; p = i / N; o = np.zeros_like(im)
    n, _ = leg(L['near'], r['near'], p, g, s, dy, 0); f, _ = leg(L['near'], r['near'], p + .5, g, s, dy, 1, (far_of(r)[0][0] - r['near'][0][0], far_of(r)[0][1] - r['near'][0][1]))
    # 髖部：腿轉動時凸出來的褲角收進骨盆的輪廓；裙子則是小腿不能露到裙襬上面
    Y, X = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(np.float32)
    if 'hip' in L:
        h, a, b = L['hip']; t = np.maximum(0, Y - h - dy); fr, bk = .62, .12 + .5 * np.clip((t - 90) / 120, 0, 2); l_, r_ = (bk, fr) if s > 0 else (fr, bk); ok = np.where(t < 260, np.clip(np.minimum(X - (a - l_ * t - 2), b + r_ * t + 2 - X) / 1.5, 0, 1), 1) * (Y > h + dy - 16)
        for q in (n, f): q[..., 3] = (q[..., 3] * ok).astype(np.uint8)
    else:
        e = r['skirt']; top = np.where(X < r['waist'][0], e[0][1], e[-1][1]) + dy + 8
        for q in (n, f): q[Y < top, 3] = 0
    sw = lambda q: (3 + 25 * np.cos(2 * np.pi * q)) * (.35 + .65 * g['k'])            # 手和同側的腳相反
    if 'af' in L: a = sw(p); o = over(o, arm(L['af'], r['af'], a, 12 + max(0, a) * .6, s, dy))
    o = over(o, f)
    if 'pel' in L: o = over(o, shift(L['pel'], dy))
    o = over(o, n)
    if 'skirt' in L:
        wx, wy = r['waist']; sp = .66 + .34 * abs(np.cos(2 * np.pi * p)) ** .8 * g['k']; sway = 10 * np.sin(4 * np.pi * p) * s; t = np.clip((Y - dy - wy) / 500, 0, 1.1) ** .9
        cx = wx + t * 10; mx = cx + (X - cx + sway * t) / (1 - (1 - sp) * t); o = over(o, cv2.remap(bleed(L['skirt']), mx.astype(np.float32), (Y - dy).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0)))
    o = over(o, shift(L['up'], dy, r.get('lean', 0) * s, r['near'][0]))
    if 'an' in L: a = sw(p + .5); o = over(o, arm(L['an'], r['an'], a, 12 + max(0, a) * .6, s, dy))
    d, n_ = k.split('/'); od = f'{ROOT}/anim/{d}/walk/{n_}'; os.makedirs(od, exist_ok=True)
    Image.fromarray(o).resize((o.shape[1] // 2, o.shape[0] // 2), Image.LANCZOS).save(f'{od}/{nm}{i:02d}.webp', quality=80, method=4)

if __name__ == '__main__':
    only = sys.argv[1] if len(sys.argv) > 1 else ''; jobs = []; M = {}
    for k, r in RIG.items():
        M[k] = {'f': r['s']}
        for nm in r.get('gaits', 'ab'):
            dys, adv = gait(r, GAIT[nm]); M[k][nm] = {'d': round(adv[-1] / 1536, 4), 'dy': [round(v / 2, 1) for v in dys], 'c': [round(v / adv[-1], 3) for v in adv[:-1]]}
            if any(x in k for x in only.split(',')): jobs += [(k, nm, range(q, N, 4), dys) for q in range(4)]
    with Pool() as p:
        p.map(one, jobs, 1)
        if any(x in 'S09_prank/stick' for x in only.split(',')): p.map(stick, range(len(STICK)), 1); p.map(ming, list(NOTE_ON), 1)
    open(f'{ROOT}/walk-sets.js', 'w', encoding='utf-8').write('/* 由 tools/build_walks.py 產生：走路影格。a 小步、b 正常步；d 一圈（兩步）前進幾個圖高、c 每格前進到哪、dy 身體上下（半尺寸像素） */\nwindow.WALK_N = %d;\nwindow.WALKS = ' % N + json.dumps(M, separators=(',', ':')) + ';\n'
      + '/* 組合出來的新動作 */\n(function (P) {\n  P.g.note_walk = { base: "S09_prank/george_note_grin", walk: ["S09_prank/george_note_walk"] };\n'
      + '  P.g.stick = { seq: ' + json.dumps([f'S09_prank/george_stick_{i:02d}' for i in range(8)]) + ', ms: [260, 120, 120, 130, 150, 330, 150, 420] };\n'
      + '  P.g.unstick = { seq: ' + json.dumps([f'S09_prank/george_stick_{i:02d}' for i in range(8, 12)]) + ', ms: [90, 80, 80, 400] };\n'
      + '  P.m.seat_tidy_note = { base: "S09_prank/ming_seat_tidy_note_w" }; P.m.seat_turn_note = { base: "S09_prank/ming_seat_turn_note_w" };\n})(window.LIVE_SETS.S09_prank.pose);\n'
      + 'window.FACE_AS = { "S09_prank/ming_seat_turn_note_w": "S09_prank/ming_seat_turn_w" };\n'); print(len(jobs))
