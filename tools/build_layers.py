"""把 animation-assets-original 分支的分層素材轉成網站用的 webp，並產生 social-skills/live-sets.js。
用法：python3 tools/build_layers.py S01_hall S02_call ...（在倉庫根目錄執行）"""
import io, json, os, re, subprocess, sys
from PIL import Image
BR = 'origin/animation-assets-original'
ROOT = 'social-skills'
PFX = {'george': 'g', 'teacher': 't', 'ru': 'r', 'qing': 'q', 'ming': 'm', 'wei': 'w', 'mom': 'mo', 'dad': 'd', 'clerk': 'c'}
# 情境沿用別的情境的角色：{情境: [(來源情境, 角色前綴), ...]}
SHARE = {d: [('S01_hall', 'george')] for d in ['S02_call', 'S03_oops', 'S04_join', 'S05_laugh', 'S06_help', 'S07_nose', 'S08_share', 'S09_prank', 'S10_friend', 'S11_busy', 'S12_truth', 'S13_shop']}
for d in ['S05_laugh', 'S06_help', 'S08_share', 'S11_busy']: SHARE[d].append(('S02_call', 'teacher'))
CUTS = {'S05_laugh': [('desk', 'george_read_closed_w', 356, 385)]}
LOOP = {'george_seat_twirl', 'george_wash'}
BLINK_TO = {('S01_hall', 'm'): 'listen', ('S01_hall', 'q'): 'talk'}  # 只有眨眼、沒有動作名的圖，歸到哪個動作   # 不移動時也一直輪流換的動作

def files(d):
    out = subprocess.check_output(['git', 'ls-tree', '--name-only', BR, f'{ROOT}/animation-assets/{d}/layers/']).decode().split()
    return [os.path.basename(f) for f in out if f.endswith('.png')]

def convert(d, names):
    od = f'{ROOT}/anim/{d}/layers'; os.makedirs(od, exist_ok=True); meta = {}
    for n in names:
        if n == 'preview.png': continue
        im = Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'{BR}:{ROOT}/animation-assets/{d}/layers/{n}'])))
        stem = n[:-4]
        if stem.startswith('bg'):
            im.convert('RGB').save(f'{od}/{stem}.webp', quality=80); continue
        im = im.convert('RGBA'); bb = im.getbbox(); meta[stem] = {'feet': round(bb[3] / im.height, 4), 'w': im.width, 'h': im.height}
        im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{od}/{stem}.webp', quality=86, method=6)
    return meta

def poses(d, names, meta):
    P = {}
    for n in names:
        stem = n[:-4]
        if stem.startswith(('bg', 'preview')): continue
        if stem.startswith('prop_'):
            key = stem[5:]; m = meta.get(stem, {})
            P.setdefault(key, {})['_'] = {'base': f'{d}/{stem}', 'prop': 1, 'feet': m.get('feet', .95)}
            continue
        pre = stem.split('_')[0]; key = PFX[pre]
        s = re.sub(r'_w$', '', stem)
        kind = 'base'
        mm = re.match(r'(.*)_(closed|open|blink)$', s)
        if mm: s, kind = mm.group(1), {'closed': 'base', 'open': 'open', 'blink': 'blink'}[mm.group(2)]
        mw = re.match(r'(.*)_([12])$', s)
        pose_name = s[len(pre) + 1:] if s != pre else 'stand'
        if mw:
            s2 = mw.group(1); pose_name = s2[len(pre) + 1:] if s2 != pre else 'walk'
            o = P.setdefault(key, {}).setdefault(pose_name, {})
            o.setdefault('loop' if s2 in LOOP else 'walk', [None, None])[int(mw.group(2)) - 1] = f'{d}/{stem}'
            continue
        if pose_name == '': pose_name = 'stand'
        o = P.setdefault(key, {}).setdefault(pose_name or 'stand', {})
        o[kind] = f'{d}/{stem}'
    for (dd, k), to in BLINK_TO.items():
        if dd == d and k in P and 'stand' in P[k] and list(P[k]['stand']) == ['blink']:
            P[k].setdefault(to, {})['blink'] = P[k].pop('stand')['blink']
    for k, ps in P.items():
        for pn, o in ps.items():
            if 'base' not in o:
                if o.get('walk'): o['base'] = o['walk'][0]
                elif o.get('loop'): o['base'] = o['loop'][0]
                elif o.get('open'): o['base'] = o['open']
    return P

all_sets = {}
dirs = sys.argv[1:]
src_cache = {}
for d in dirs:
    names = files(d); meta = convert(d, names); src_cache[d] = (names, meta)
for d in dirs:
    names, meta = src_cache[d]
    P = poses(d, names, meta)
    for (sd, pre) in SHARE.get(d, []):
        if sd not in src_cache: src_cache[sd] = (files(sd), {})
        sn = [n for n in src_cache[sd][0] if n.startswith(pre + '_')]
        sp = poses(sd, sn, src_cache[sd][1]).get(PFX[pre], {})
        mine = P.setdefault(PFX[pre], {})
        for pn, o in sp.items(): mine.setdefault(pn, o)
    for (key, frm, x0, y0) in CUTS.get(d, []):  # 從角色圖切出家具（例如桌子），角色換動作時家具還在
        from PIL import Image
        im = Image.open(f'{ROOT}/anim/{d}/layers/{frm}.webp').convert('RGBA'); a = im.split()[3]
        a = a.point(lambda v: v); px = a.load()
        for yy in range(im.size[1]):
            for xx in range(im.size[0]):
                if xx < x0 or yy < y0: px[xx, yy] = 0
        im.putalpha(a); im.save(f'{ROOT}/anim/{d}/layers/{key}_w.webp', quality=90)
        P[key] = {'_': {'base': f'{d}/{key}_w'}}
    bgs = sorted(n[:-4] for n in names if n.startswith('bg'))
    all_sets[d] = {'bg': bgs, 'pose': P}
old = {}
if os.path.exists(f'{ROOT}/live-sets.js'):
    t = open(f'{ROOT}/live-sets.js', encoding='utf-8').read()
    old = json.loads(t[t.index('=') + 1:].strip().rstrip(';'))
old.update(all_sets)
open(f'{ROOT}/live-sets.js', 'w', encoding='utf-8').write('/* 由 tools/build_layers.py 產生：各情境分層動畫的角色動作 */\nwindow.LIVE_SETS = ' + json.dumps(old, ensure_ascii=False, separators=(',', ':')) + ';\n')
print({d: {k: sorted(v) for k, v in all_sets[d]['pose'].items()} for d in dirs})
