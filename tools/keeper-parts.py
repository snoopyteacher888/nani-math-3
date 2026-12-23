#!/usr/bin/env python3
"""把 art/keeper 的插畫拆成走路用的零件，存成 images/keeper-walk-{girl,boy}.webp，並把座標寫進 js/walker.js 的 PARTS。
座標都用原圖 768×1024 的像素；男生的原圖先左右翻（提桶在左邊）比較好量，切完再翻回來，兩個人都面向右邊。"""
import json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = .5
A = {
 'girl': dict(src='keeper.png', flip=False,
  head=[(240,175),(240,100),(265,0),(480,0),(480,60),(445,118),(441,140),(428,178),(400,184),(372,172),(352,168),(340,180),(318,168),(300,164)],
  tail=[(300,152),(322,158),(328,185),(326,204),(300,214),(278,228),(262,236),(254,220),(262,195),(282,172)], tailAt=(311,162),
  torso=[(342,165),(402,180),(402,196),(418,196),(440,204),(456,206),(470,232),(480,268),(482,350),(488,385),(502,400),(515,470),(515,490),(494,500),(496,545),(440,552),(400,556),(330,552),(268,545),(273,512),(258,503),(262,470),(280,430),(300,390),(301,330),(304,280),(296,250),(262,240),(290,215),(326,198)],
  hem=[(258,504),(272,508),(330,517),(376,518),(388,503),(455,501),(472,504),(494,501),(516,491)],
  neck=(372,190), hip=(385,500), headAt=(368,186),
  leg=[(410,506),(484,502),(496,545),(500,560),(500,590),(492,655),(470,690),(452,750),(445,800),(443,850),(425,865),(418,893),(338,893),(340,865),(342,835),(355,800),(358,760),(367,700),(372,650),(386,600),(398,548)],
  legC=[(480,442),(550,447),(600,438),(700,417),(800,400),(893,378)],
  boot=[(345,884),(352,878),(420,874),(434,880),(434,908),(425,925),(470,950),(470,1002),(400,1002),(335,985),(335,955),(345,940)], bootAt=(384,938),
  bootF=[(218,882),(282,885),(280,995),(262,1012),(185,1012),(185,985),(205,945),(200,900)], bootFAt=(245,938),
  arm=[(262,242),(282,246),(299,262),(306,300),(303,340),(294,385),(280,425),(266,442),(260,438),(238,500),(238,545),(236,565),(228,580),(200,578),(180,556),(184,535),(200,510),(206,470),(214,425),(208,415),(215,382),(224,350),(238,310),(244,265)],
  armC=[(235,277),(300,270),(350,262),(400,250),(450,232),(520,214),(580,210)], armY=(255,400,560),
  wave=[(505,125),(595,115),(600,165),(560,235),(556,280),(572,300),(570,340),(540,372),(500,360),(506,315),(516,285),(516,235),(500,185),(498,155)], waveAt=(530,335), waveTo=(545,205),
  bucket=[(60,555),(150,552),(183,552),(200,562),(222,560),(237,556),(256,582),(268,620),(274,655),(284,682),(281,720),(272,768),(261,812),(236,830),(130,832),(118,800),(105,730),(60,700)], bucketAt=(212,552),
  vest=(66,72,44), hair=(66,44,32), hat=(202,163,108), crown=[(262,100),(262,60),(290,12),(345,0),(392,20),(402,44),(330,70),(285,98)], pant=(172,130,80)),
 'boy': dict(src='keeper-boy.png', flip=True,
  head=[(318,40),(400,0),(500,0),(520,100),(522,155),(470,160),(462,150),(452,164),(440,166),(425,172),(385,172),(362,158),(352,130),(320,90)],
  torso=[(375,160),(445,158),(458,184),(496,204),(502,232),(500,280),(506,330),(516,355),(524,400),(534,455),(532,485),(526,492),(528,535),(480,545),(410,548),(350,545),(293,540),(295,488),(283,485),(284,455),(294,410),(306,378),(304,330),(303,260),(301,208),(352,184),(366,168)],
  hem=[(280,485),(295,489),(338,501),(352,500),(425,491),(440,498),(480,497),(534,486)],
  neck=(405,184), hip=(410,500), headAt=(412,176),
  leg=[(424,502),(516,498),(530,545),(536,560),(533,600),(541,650),(530,700),(537,750),(545,790),(548,830),(536,852),(546,870),(534,889),(465,889),(458,868),(450,840),(450,800),(449,755),(436,700),(425,655),(414,600),(408,545)],
  legC=[(480,470),(550,473),(600,476),(700,485),(800,497),(889,502)],
  boot=[(340,882),(345,876),(405,876),(410,900),(404,930),(418,955),(418,985),(395,990),(365,1004),(290,1004),(290,970),(310,950),(345,925),(328,910),(330,892)], bootAt=(378,938),
  bootF=[(470,876),(532,876),(545,900),(535,935),(562,965),(562,1008),(490,1008),(464,990),(464,955),(474,940)], bootFAt=(503,938),
  arm=[(285,212),(300,209),(302,260),(305,330),(307,372),(296,418),(284,421),(278,415),(252,482),(255,520),(251,545),(240,560),(214,556),(194,542),(196,515),(214,482),(228,402),(224,380),(238,350),(248,318),(262,240)],
  armC=[(210,287),(260,281),(330,276),(385,262),(440,244),(500,234),(560,226)], armY=(228,375,538),
  wave=[(518,155),(545,120),(605,112),(612,150),(602,230),(612,275),(628,300),(622,340),(590,358),(560,345),(556,310),(564,285),(562,235),(545,205)], waveAt=(588,325), waveTo=(578,200),
  vest=(68,76,46), hair=(50,39,34), hat=(202,163,108), crown=[(382,42),(400,12),(430,0),(480,20),(498,60),(496,98),(455,75),(400,50)], pant=(174,133,84)),
}

def tile(rgb, w, h):  # 布料：底色加一點點粗細不同的斑紋
    rng = np.random.default_rng(7)
    def n(k): return np.asarray(Image.fromarray(rng.integers(0, 256, (h // k + 1, w // k + 1), 'uint8')).resize((w, h), 3)).astype(float) / 255 - .5
    return np.array(rgb, float)[None, None] * (1 + .22 * n(26) + .16 * n(9) + .12 * n(3))[..., None]
def mask(size, poly, blur=.8):
    m = Image.new('L', (size[0] * 2, size[1] * 2)); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in poly], fill=255)
    return m.resize(size, 1).filter(ImageFilter.GaussianBlur(blur))
def cut(im, poly):
    r = im.copy(); r.putalpha(Image.fromarray((np.asarray(im.getchannel('A')).astype(float) * np.asarray(mask(im.size, poly)) / 255).astype('uint8'))); return r
def shade(tex, m, gain=1.0):  # 布料＋圓柱明暗：左上亮、右邊暗
    a = np.asarray(m).astype(float) / 255; h, w = a.shape; out = np.zeros((h, w, 4))
    for y in range(h):
        xs = np.where(a[y] > .3)[0]
        if len(xs): u = np.clip((np.arange(w) - xs[0]) / max(1, xs[-1] - xs[0]), 0, 1); out[y, :, :3] = tex[y] * (gain * (1.12 - .5 * np.abs(u - .38) ** 1.5 * 2))[:, None]
    out[..., 3] = a * 255; return Image.fromarray(np.clip(out, 0, 255).astype('uint8'), 'RGBA')
def strip(im, poly, centre):  # 手腳拉直：每一列依中線移到正中間（小數位也算，邊緣才不會鋸齒）
    c = np.asarray(cut(im, poly).convert('RGBa')).astype(float); ys, xs = zip(*centre); W = 150; out = np.zeros((c.shape[0], W, 4)); X = np.arange(c.shape[1])
    ctr = np.convolve(np.pad(np.interp(np.arange(c.shape[0]), ys, xs), 20, mode='edge'), np.ones(41) / 41, 'valid')
    for y in range(c.shape[0]):
        for k in range(4): out[y, :, k] = np.interp(np.arange(W) + ctr[y] - W / 2, X, c[y, :, k], 0, 0)
    return Image.frombytes('RGBa', (W, c.shape[0]), np.clip(out, 0, 255).astype('uint8').tobytes()).convert('RGBA')
def dark(im, k=.7):
    a = np.asarray(im).astype(float); a[..., :3] *= [k, k * .98, k * 1.02]; return Image.fromarray(a.astype('uint8'), 'RGBA')

def build(who):
    d = A[who]; im = Image.open(f'{ROOT}/art/keeper/{d["src"]}').convert('RGBA'); f = d['flip']
    if f: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    size = im.size; P = {}
    def put(name, img, *pts): P[name] = (img, [list(p) for p in pts])
    put('head', cut(im, d['head']), d['headAt'])
    vest = tile(d['vest'], *size); t = cut(im, d['torso'])
    if 'tail' in d:  # 馬尾另外畫；原本被馬尾蓋住的肩膀補上背心
        put('tail', cut(im, d['tail']), d['tailAt']); hole = mask(size, d['tail'], 2)
        body = Image.fromarray(np.clip(vest * .95, 0, 255).astype('uint8')).convert('RGBA'); al = t.getchannel('A'); t = Image.composite(body, t, hole); t.putalpha(al)
    above = mask(size, [(0, 0), (size[0], 0), (size[0], d['hem'][-1][1])] + d['hem'][::-1] + [(0, d['hem'][0][1])])
    def split(g, m, n):  # 上半身蓋在腿上面；褲頭在腿後面，走路才不會像衣服下襬
        q = np.asarray(g).copy(); q[..., 3] = (q[..., 3].astype(float) * np.asarray(m) / 255).astype('uint8'); put(n, Image.fromarray(q, 'RGBA'), d['neck'], d['hip'])
    low = Image.new('L', size); ImageDraw.Draw(low).rectangle((0, 455, *size), fill=255); split(t, above, 'torso'); split(t, low, 'pelvis')
    # 背面：同一個輪廓，背心布料、一條肩線、下面露出褲子
    al = t.getchannel('A'); hem = 496 if who == 'girl' else 486; back = shade(vest, al, 1.02); pant = shade(tile(d['pant'], *size), al)
    g = ImageDraw.Draw(back); x0, x1 = al.point(lambda v: 255 * (v > 128)).crop((0, 300, size[0], 301)).getbbox()[::2]; yk = 262
    g.arc((x0 - 30, yk - 60, x1 + 30, yk + 8), 20, 160, fill=(28, 36, 24, 255), width=4); g.arc((x0 - 30, yk - 57, x1 + 30, yk + 11), 20, 160, fill=(92, 104, 66, 160), width=2)
    g.line(((x0 + x1) // 2, yk + 8, (x0 + x1) // 2 + 2, hem), fill=(30, 38, 26, 170), width=3)
    back.putalpha(al); lo = Image.new('L', size); q = ImageDraw.Draw(lo); q.rectangle((0, hem, *size), fill=255); back = Image.composite(pant, back, lo); g = ImageDraw.Draw(back)
    bb = al.point(lambda v: 255 * (v > 128)).crop((0, hem - 4, size[0], hem)).getbbox(); g.line((bb[0], hem - 2, bb[2], hem - 2), fill=(24, 30, 20, 255), width=5)
    nx, ny = d['neck']; shirt = tile(d['hat'], *size); col = mask(size, [(nx - 48, ny + 22), (nx - 38, ny - 8), (nx, ny - 14), (nx + 38, ny - 8), (nx + 48, ny + 22), (nx, ny + 32)])
    top = Image.new('L', size); ImageDraw.Draw(top).rectangle((0, 0, size[0], ny + 8), fill=255); back.paste((0, 0, 0, 0), (0, 0), top)
    sh = mask(size, [(x0 + 4, ny + 70), (x0 + 2, ny + 40), (x0 + 12, ny + 26), (nx - 45, ny + 6), (nx + 45, ny + 6), (x1 - 12, ny + 26), (x1 - 2, ny + 40), (x1 - 4, ny + 70)]); b2 = shade(vest, sh, 1.05); b2.alpha_composite(back); b2.alpha_composite(shade(shirt, col, .95)); back = b2
    up = Image.new('L', size); ImageDraw.Draw(up).rectangle((0, 0, size[0], hem), fill=255); split(back, up, 'torsoB')
    # 後腦勺：頭髮＋轉正的帽子
    hx, hy = d['headAt']; H = Image.new('RGBA', size); nk = mask(size, [(hx - 27, hy - 30), (hx + 27, hy - 30), (hx + 27, hy + 6), (hx - 27, hy + 6)]); skin = np.zeros((size[1], size[0], 3)) + [205, 135, 92]
    H.alpha_composite(shade(skin, nk, .9)); e = Image.new('L', size); ImageDraw.Draw(e).ellipse((hx - 66, hy - 122, hx + 66, hy + (4 if who == 'girl' else -4)), fill=255); hair = tile(d['hair'], *size); H.alpha_composite(shade(hair, e.filter(ImageFilter.GaussianBlur(1)), 1.05))
    br = Image.new('L', size); ImageDraw.Draw(br).ellipse((hx - 108, hy - 116, hx + 108, hy - 58), fill=255); hatx = tile(d['hat'], *size)
    sd = Image.new('RGBA', size); ImageDraw.Draw(sd).ellipse((hx - 66, hy - 92, hx + 66, hy - 48), fill=(20, 10, 0, 90)); H.alpha_composite(Image.composite(sd, Image.new('RGBA', size), e))
    H.alpha_composite(shade(hatx, br.filter(ImageFilter.GaussianBlur(1)), .92))
    cr = cut(im, d['crown']); b = cr.getbbox(); cr = cr.crop(b).rotate(24 * (1 if f else -1), 3, expand=True); cr = cr.crop(cr.getbbox()); cr = cr.resize((146, 88), 1); H.alpha_composite(cr, (hx - 73, hy - 84 - cr.height + 8))
    put('headB', H, d['headAt'])
    if 'tail' in d: P['tailB'] = P['tail']
    leg = strip(im, d['leg'], d['legC']); put('leg', leg, (75, 500), (75, 938)); put('legD', dark(leg), (75, 500), (75, 938))
    arm = strip(im, d['arm'], d['armC']); a0, a1, a2 = d['armY']
    cap = Image.new('L', arm.size); ImageDraw.Draw(cap).ellipse((47, a0 - 20, 103, a0 + 70), fill=255); cap = shade(tile(d['hat'], *arm.size), cap.filter(ImageFilter.GaussianBlur(1)), .95); cap.alpha_composite(arm); arm = cap  # 圓圓的肩膀
    put('arm', arm, (75, a0), (75, a1), (75, a2)); put('armD', dark(arm, .78), (75, a0), (75, a1), (75, a2))
    put('wave', cut(im, d['wave']), d['waveAt'], d['waveTo'])
    b = cut(im, d['boot']); put('boot', b, d['bootAt']); put('bootD', dark(b), d['bootAt']); put('bootF', cut(im, d['bootF']), d['bootFAt'])
    if 'bucket' in d:
        k = Image.new('RGBA', size); ImageDraw.Draw(k).arc((160, 551, 262, 670), 215, 325, fill=(104, 62, 34, 255), width=11); k.alpha_composite(cut(im, d['bucket'])); put('bucket', k, d['bucketAt'])
    P.pop('tailB', None)
    cells = []
    for n, (g, pts) in P.items():
        x0, y0, x1, y1 = g.getbbox()
        g = g.crop((x0, y0, x1, y1)); pts = [[x - x0, y - y0] for x, y in pts]
        if f: g = g.transpose(Image.FLIP_LEFT_RIGHT); pts = [[g.width - x, y] for x, y in pts]
        pre = g.convert('RGBa').resize((max(1, round(g.width * OUT)), max(1, round(g.height * OUT))), 1).convert('RGBA'); cells.append((n, pre, pts))
    cells.sort(key=lambda c: -c[1].height); W = 512; x = y = row = 0; sheet = Image.new('RGBA', (W, 1200)); T = {}
    for n, g, pts in cells:
        if x + g.width + 4 > W: x = 0; y += row + 4; row = 0
        sheet.paste(g, (x, y)); T[n] = [x, y, g.width, g.height] + [round(v * OUT, 1) for p in pts for v in p]; x += g.width + 4; row = max(row, g.height)
    sheet = sheet.crop((0, 0, W, y + row)); p = f'{ROOT}/images/keeper-walk-{who}.webp'; sheet.save(p, quality=88, method=6); print(who, sheet.size, os.path.getsize(p)); return T

table = {w: build(w) for w in A}
js = f'{ROOT}/js/walker.js'; s = open(js, encoding='utf8').read()
s = re.sub(r'/\*PARTS\*/.*?/\*END\*/', lambda m: '/*PARTS*/' + json.dumps(table, separators=(',', ':')) + '/*END*/', s, flags=re.S); open(js, 'w', encoding='utf8').write(s)
