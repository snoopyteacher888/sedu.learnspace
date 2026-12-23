"""從角色原圖做出表情：只改眉毛、眼睛、嘴巴，畫風不變。
輸入 tools/face_points.json（每張圖的眼睛 e、嘴角 m、側臉方向 f、戴眼鏡 g）
輸出 social-skills/anim/<情境>/faces/<圖名>.webp（橫排 8 種表情；上排眉眼、下排嘴巴）和 social-skills/face-sets.js
用法：python3 tools/build_faces.py [只做名稱含有這串字的圖]（在倉庫根目錄執行）"""
import json, os, sys
from multiprocessing import Pool
import cv2, numpy as np
from PIL import Image
ROOT = 'social-skills'; K = 4; C = 92
EMO = ['happy', 'smile', 'sad', 'worry', 'angry', 'surprise', 'shy', 'cry']
#         眉毛抬高 內側抬高 眼睛高 眼睛寬 臉紅
P = {'happy': (2.2, .4, .78, 1.03, .45), 'smile': (.8, .3, .95, 1.0, .22), 'sad': (.3, 4.6, .80, 1.0, .12), 'cry': (.3, 5.0, .78, 1.0, .35), 'worry': (1.6, 4.6, 1.04, 1.0, 0),
     'angry': (-2.8, -6, .84, 1.04, .30), 'surprise': (3.8, .3, 1.14, 1.1, 0), 'shy': (.4, 2.4, .80, 1.0, .75)}
LINE = (92, 46, 34); DARK = (118, 42, 38); TONGUE = (222, 118, 104)

def bez(pts, n=40):
    t = np.linspace(0, 1, n)[:, None]; a, b, c = [np.array(p, float) for p in pts]
    return (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c
def poly(img, pts, col): cv2.fillPoly(img, [np.round(np.array(pts) * 16).astype(np.int32)], col, cv2.LINE_AA, 4)
def stroke(img, pts, w, col): cv2.polylines(img, [np.round(np.array(pts) * 16).astype(np.int32)], False, col, max(1, int(round(w))), cv2.LINE_AA, 4)

def upper(rgb, d, emo):
    """眉毛和眼睛：把原圖的像素推移"""
    raise_, inner, sy, sx, blush = P[emo]; h, w = rgb.shape[:2]
    X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); mx, my = X.copy(), Y.copy()
    E = d['e']; g = d['g']
    if g: raise_ *= .55; inner *= .55; sy = 1 + (sy - 1) * .35; sx = 1
    for i, (ex, ey) in enumerate(E):
        side = np.sign(E[1 - i][0] - ex) if len(E) == 2 else d['f']
        far = .75 if len(E) == 2 and i == 1 else 1
        by = ey - 10.5 * K
        u = np.clip((X - ex) / (10 * K), -1.2, 1.2) * side
        wt = np.exp(-((Y - by) / (4.6 * K)) ** 2) * np.exp(-((X - ex) / (12 * K)) ** 4)
        my += wt * (raise_ + inner * u) * K * far
        r = np.sqrt(((X - ex) / (9.5 * K)) ** 2 + ((Y - ey) / (10 * K)) ** 2); q = np.clip(1 - r, 0, 1); q = np.minimum(1, q * 2.2); q = q * q * (3 - 2 * q)
        my += q * (Y - ey) * (1 / sy - 1); mx += q * (X - ex) * (1 / sx - 1)
    out = cv2.remap(rgb, mx, my, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    return out

def nomouth(rgb, d):
    """嘴巴先用旁邊的膚色補掉"""
    (x1, y1), (x2, y2) = d['m']; f = d['f']; h, w = rgb.shape[:2]
    mask = np.zeros((h, w), np.uint8); a, b = np.array([x1, y1]), np.array([x2, y2]); v = (b - a) / max(1, np.linalg.norm(b - a)); n = np.array([-v[1], v[0]])
    if n[1] < 0: n = -n
    L = np.linalg.norm(b - a); c = (a + b) / 2
    p0, p1 = a - v * 2.2 * K, b + v * 2.2 * K
    if f == 1: p1 = b + v * .2 * K          # 側臉：不要補到臉的輪廓線
    if f == -1: p0 = a - v * .2 * K
    cv2.line(mask, tuple(int(t) for t in p0), tuple(int(t) for t in p1), 255, int(6.4 * K))
    out = cv2.inpaint(rgb, mask, 3, cv2.INPAINT_TELEA)
    soft = cv2.GaussianBlur(out, (0, 0), 1.6 * K); mk = cv2.GaussianBlur(mask, (0, 0), .8 * K)[:, :, None] / 255.
    return (out * (1 - mk) + soft * mk).astype(np.uint8)

def lower(clean, d, emo):
    """在補好的臉上畫新的嘴巴"""
    (x1, y1), (x2, y2) = d['m']; f = d['f']; out = clean.copy(); a, b = np.array([x1, y1]), np.array([x2, y2]); v = (b - a) / max(1, np.linalg.norm(b - a)); n = np.array([-v[1], v[0]])
    if n[1] < 0: n = -n
    L = np.linalg.norm(b - a); c = (a + b) / 2
    lw = 1.25 * K; col = LINE
    if f == 0:
        W = max(L, 11 * K) / 2
        l, r = c - v * W, c + v * W
        if emo == 'happy':
            W = max(W * 1.12, 7.5 * K); l, r = c - v * W - n * 1.4 * K, c + v * W - n * 1.4 * K
            top = bez([l, c + n * .8 * K, r]); bot = bez([r, c + n * 13 * K, l]); poly(out, np.vstack([top, bot]), DARK)
            t2 = bez([c - v * W * .5 + n * 4.6 * K, c + n * 2.6 * K, c + v * W * .5 + n * 4.6 * K]); t3 = bez([c + v * W * .5 + n * 4.6 * K, c + n * 7.4 * K, c - v * W * .5 + n * 4.6 * K]); poly(out, np.vstack([t2, t3]), TONGUE)
            stroke(out, np.vstack([top, bot]), lw * .8, col)
        elif emo == 'smile': stroke(out, bez([l - n * 1.6 * K, c + n * 3.6 * K, r - n * 1.6 * K]), lw, col)
        elif emo in ('sad', 'cry'): stroke(out, bez([l + n * 2.2 * K, c - n * 3.6 * K, r + n * 2.2 * K]), lw, col)
        elif emo in ('worry', 'shy'):
            t = np.linspace(-1, 1, 50); k = 1.0 if emo == 'worry' else .8
            stroke(out, [c + v * W * .9 * s + n * (np.sin(s * 2 * np.pi) * k * K + s * s * .8 * K) for s in t], lw, col)
        elif emo == 'angry':
            stroke(out, bez([l * .5 + c * .5 - v * W * .32 + n * 2 * K, c - n * 2.2 * K, r * .5 + c * .5 + v * W * .32 + n * 2 * K]), lw * 1.15, col)
        elif emo == 'surprise':
            cv2.ellipse(out, tuple(int(q) for q in c + n * 1.4 * K), (int(3.5 * K), int(4.6 * K)), 0, 0, 360, DARK, -1, cv2.LINE_AA); cv2.ellipse(out, tuple(int(q) for q in c + n * 1.4 * K), (int(3.5 * K), int(4.6 * K)), 0, 0, 360, col, int(lw * .8), cv2.LINE_AA)
    else:
        lip = b if f == 1 else a; back = np.array([-f, 0.]); W = max(L, 8 * K); dn = np.array([0., 1.])
        cor = lip + back * W
        if emo == 'happy':
            cor = lip + back * max(W, 10 * K) - dn * 2.2 * K; bot = lip + back * 1.6 * K + dn * 6.6 * K
            top = bez([lip, (lip + cor) / 2 + dn * 1.2 * K, cor]); b2 = bez([cor, (cor + bot) / 2 + dn * 3 * K + back * 1.2 * K, bot]); poly(out, np.vstack([top, b2]), DARK)
            stroke(out, np.vstack([top, b2]), lw * .8, col)
            q = lip + back * 4 * K + dn * 4.3 * K; cv2.ellipse(out, tuple(int(z) for z in q), (int(2.3 * K), int(1.3 * K)), 0, 0, 360, TONGUE, -1, cv2.LINE_AA)
        elif emo == 'smile': stroke(out, bez([lip, (lip + cor) / 2 + dn * 2 * K, cor + back * 1.5 * K - dn * 2.6 * K]), lw, col)
        elif emo in ('sad', 'cry'): stroke(out, bez([lip, (lip + cor) / 2 - dn * 1.2 * K, cor + dn * 3.2 * K]), lw, col)
        elif emo in ('worry', 'shy'):
            t = np.linspace(0, 1, 40); stroke(out, [lip + back * W * 1.05 * s + dn * (np.sin(s * 2 * np.pi) * 1.3 + s * 1.2) * K for s in t], lw, col)
        elif emo == 'angry': stroke(out, bez([lip, (lip + cor) / 2 - dn * 1.6 * K, cor + dn * 2.2 * K]), lw * 1.2, col)
        elif emo == 'surprise':
            q = lip + back * 3 * K + dn * 1.4 * K; ax = (int(3 * K), int(4 * K))
            cv2.ellipse(out, tuple(int(z) for z in q), ax, 0, 0, 360, DARK, -1, cv2.LINE_AA); cv2.ellipse(out, tuple(int(z) for z in q), ax, 0, 0, 360, col, int(lw * .8), cv2.LINE_AA)
    return out

def blush(rgb, d, emo):
    k = P[emo][4]
    if not k: return rgb
    out = rgb.astype(np.float32); h, w = rgb.shape[:2]; X, Y = np.meshgrid(np.arange(w), np.arange(h)); mc = (np.array(d['m'][0]) + d['m'][1]) / 2
    skin = (rgb[:, :, 0] > 175) & (rgb[:, :, 0] > rgb[:, :, 2] * 1.15)
    skin = cv2.GaussianBlur(skin.astype(np.float32), (0, 0), 1.0 * K)
    for i, (ex, ey) in enumerate(d['e']):
        side = np.sign(d['e'][1 - i][0] - ex) if len(d['e']) == 2 else d['f']
        cx = ex - side * (2.5 if len(d['e']) == 2 else 3) * K; cy = ey + (mc[1] - ey) * .56
        rx = (7.5 if i == 0 else 5) * K
        a = np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / (4.2 * K)) ** 2)) * k * skin
        out = out * (1 - a[:, :, None]) + np.array([238, 104, 88]) * a[:, :, None]
    return np.clip(out, 0, 255).astype(np.uint8)

def tear(img, d):
    ex, ey = d['e'][0]; side = np.sign(d['e'][1][0] - ex) if len(d['e']) == 2 else d['f']
    c = np.array([ex - side * 4.2 * K, ey + 11.5 * K]); r = 2.5 * K; t = np.linspace(-.75 * np.pi + np.pi / 2 - .15, .75 * np.pi + np.pi / 2 + .15, 40)
    pts = [c + np.array([np.cos(q), np.sin(q)]) * r for q in t] + [c + np.array([0, -2.5 * r])]
    o = img.copy(); poly(o, pts, (178, 220, 244)); stroke(o, pts + [pts[0]], .55 * K, (106, 160, 200))
    cv2.circle(o, tuple(int(q) for q in c + np.array([-.35 * r, .1 * r])), int(.3 * r), (255, 255, 255), -1, cv2.LINE_AA)
    return o

def patch(base, new, alpha):
    diff = np.abs(new.astype(int) - base.astype(int)).max(2); m = (diff > 5).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((3 * K, 3 * K), np.uint8)); m = cv2.GaussianBlur(m, (0, 0), .8 * K)
    a = (m / 255. * alpha).clip(0, 255).astype(np.uint8)
    rgba = np.dstack([new, a]); s = Image.fromarray(rgba, 'RGBA'); return s.resize((C, C), Image.LANCZOS)

def one(job):
    k, d, x0, y0 = job; dr, nm = k.split('/'); cv2.setNumThreads(1)
    im = Image.open(f'{ROOT}/anim/{dr}/layers/{nm}.webp').convert('RGBA')
    big = np.array(im.crop((x0, y0, x0 + C, y0 + C)).resize((C * K, C * K), Image.BICUBIC)); rgb, al = big[:, :, :3].copy(), big[:, :, 3]
    q = {'e': [[(p[0] - x0) * K, (p[1] - y0) * K] for p in d['e']], 'm': [[(p[0] - x0) * K, (p[1] - y0) * K] for p in d['m']], 'f': d['f'], 'g': d['g']}
    clean = nomouth(rgb, q); sheet = Image.new('RGBA', (C * len(EMO), C * 2))
    for i, e in enumerate(EMO):
        up = blush(upper(rgb, q, e), q, e)
        if e == 'cry': up = tear(up, q)
        sheet.paste(patch(rgb, up, al), (i * C, 0)); sheet.paste(patch(rgb, lower(clean, q, e), al), (i * C, C))
    od = f'{ROOT}/anim/{dr}/faces'; os.makedirs(od, exist_ok=True); sheet.save(f'{od}/{nm}.webp', quality=88, method=4)

def head(f):
    """頭頂的高度和頭的中心（給情緒符號、鏡頭對準用），以圖寬圖高的比例表示"""
    a = np.array(Image.open(f).convert('RGBA'))[:, :, 3]; h, w = a.shape; a = np.where(a > 60, a, 0)
    # 頭是最上面「夠寬」的一塊（避開舉起來的手）
    wide = np.array([(row > 0).sum() for row in a]); top = int(np.argmax(wide > 45)); band = a[top + 20:top + 70].sum(0).astype(float)
    n = 90; c = np.convolve(band, np.ones(n), 'same'); return [round(float(np.argmax(c)) / w, 3), round(top / h, 3)]

def main():
    pts = json.load(open('tools/face_points.json')); only = sys.argv[1] if len(sys.argv) > 1 else ''; S = {}; jobs = []
    for k, d in pts.items():
        dr, nm = k.split('/'); w, h = Image.open(f'{ROOT}/anim/{dr}/layers/{nm}.webp').size; ps = d['e'] + d['m']
        x0 = int((min(p[0] for p in ps) + max(p[0] for p in ps)) / 2 - C / 2); y0 = int((min(p[1] for p in ps) + max(p[1] for p in ps)) / 2 - C / 2 - 3)
        S[k] = [x0, y0, w, h]
        if only in k: jobs.append((k, d, x0, y0))
    with Pool() as p: p.map(one, jobs)
    open(f'{ROOT}/face-sets.js', 'w', encoding='utf-8').write('/* 由 tools/build_faces.py 產生：表情貼片的位置 [左, 上, 圖寬, 圖高] */\nwindow.FACE_EMO = ' + json.dumps(EMO) + ';\nwindow.FACE_CELL = %d;\nwindow.FACE_SETS = ' % C + json.dumps(S, separators=(',', ':')) + ';\n')
    H = {}
    for dr in sorted(os.listdir(f'{ROOT}/anim')):
        ld = f'{ROOT}/anim/{dr}/layers'
        if not os.path.isdir(ld): continue
        for f in sorted(os.listdir(ld)):
            if not f.startswith(('bg', 'prop', 'desk')) and '_blink' not in f: H[f'{dr}/{f[:-5]}'] = head(f'{ld}/{f}')
    open(f'{ROOT}/face-sets.js', 'a', encoding='utf-8').write('/* 每張圖的頭：[中心 x, 頭頂 y] */\nwindow.HEADS = ' + json.dumps(H, separators=(',', ':')) + ';\n')
    print(len(jobs))
if __name__ == '__main__': main()
