#!/usr/bin/env python3
"""Generate Game Boy (DMG) assets for the Saint Seiya port from NES source captures.
Outputs 160x144 4-shade bitmaps -> 2bpp tiles + 20x18 tilemaps for GBDK.
"""
import os, sys, glob, pickle, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREV = os.path.join(ROOT, 'assets', 'preview')
os.makedirs(PREV, exist_ok=True)

W, H = 160, 144
# BG index: 0=white, 1=light gray, 2=dark gray, 3=black (BGP 0xE4)
SHADES = [(255,255,255),(170,170,170),(85,85,85),(0,0,0)]

WQY = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
DEJAVU = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'

_font_cn_cache = {}
def cn_font(size=16):
    k=size
    if k not in _font_cn_cache:
        _font_cn_cache[k] = ImageFont.truetype(WQY, size=size, index=1)
    return _font_cn_cache[k]

_font_ascii_cache = {}
def ascii_font(size=8):
    if size not in _font_ascii_cache:
        _font_ascii_cache[size] = ImageFont.truetype(DEJAVU, size=size)
    return _font_ascii_cache[size]

_glyph_cache = {}
def glyph_mask(ch, kind='cn', size=None):
    """Return numpy bool mask for glyph; cn = 16x16 cell (ink), ascii = 8px tall trimmed width? fixed 6x8."""
    key=(ch,kind,size)
    if key in _glyph_cache: return _glyph_cache[key]
    if kind=='cn':
        size = size or 16
        f = cn_font(size)
        img = Image.new('L',(size+4,size+2),0)
        d = ImageDraw.Draw(img)
        # WQY Zen Hei Sharp: draw with anchor top-left at 0,0
        d.text((0,-1), ch, font=f, fill=255)
        a = np.array(img) >= 96
        # crop/pad into size x size cell
        out = np.zeros((size,size),dtype=bool)
        h,w = a.shape
        # center horizontally? WQY glyphs are full-width already; keep x=0..size
        out[:min(h,size),:min(w,size)] = a[:min(h,size),:min(w,size)]
    else:
        size = size or 8
        f = ascii_font(size)
        img = Image.new('L',(12,size+4),0)
        d = ImageDraw.Draw(img)
        d.text((0,-1), ch, font=f, fill=255)
        a = np.array(img) >= 80
        # trim to ink bbox horizontally; keep baseline rows 0..size
        cols = np.where(a.any(axis=0))[0]
        if len(cols)==0:
            out = np.zeros((size,4),dtype=bool)
        else:
            x0,x1 = cols[0], cols[-1]
            out = a[:size, x0:x1+1]
        key2=(ch,kind,size)
        _glyph_cache[key2]=out
        return out
    _glyph_cache[key]=(ch,kind,size)
    _glyph_cache[key]=out
    return out

def stamp(idx, mask, x, y, color):
    """Paste bool mask into index array at (x,y) with palette index color."""
    h,w = mask.shape
    x=int(x); y=int(y)
    x0=max(0,x); y0=max(0,y); x1=min(W,x+w); y1=min(H,y+h)
    if x1<=x0 or y1<=y0: return
    sub = mask[y0-y:y1-y, x0-x:x1-x]
    idx[y0:y1,x0:x1][sub] = color

def cn_width(text):
    w=0
    for ch in text:
        if ord(ch)>127: w+=16
        else: w+=6
    return w

def draw_cn(idx, x, y, text, color):
    """Draw Chinese text (16px cells) with ASCII fallback at 6px advance."""
    cx=x
    for ch in text:
        if ch==' ':
            cx+=8; continue
        if ord(ch)>127:
            stamp(idx, glyph_mask(ch,'cn'), cx, y, color)
            cx+=16
        else:
            m=glyph_mask(ch,'ascii')
            stamp(idx, m, cx, y+3, color)
            cx+=6
    return cx

def draw_cn_centered(idx, y, text, color):
    draw_cn(idx, (W-cn_width(text))//2, y, text, color)

def draw_ascii(idx, x, y, text, color, size=8, adv=6):
    cx=x
    for ch in text:
        m=glyph_mask(ch,'ascii',size)
        stamp(idx, m, cx, y, color)
        cx+=adv
    return cx

def preview(idx, name):
    arr = np.zeros((H,W,3), dtype=np.uint8)
    for i,c in enumerate(SHADES):
        arr[idx==i] = c
    im = Image.fromarray(arr)
    im.save(os.path.join(PREV, name+'.png'))
    im.resize((W*2,H*2),Image.NEAREST).save(os.path.join(PREV, name+'_2x.png'))
    return im

def new_idx(bg):
    return np.full((H,W), bg, dtype=np.uint8)

# --------------------------------------------------------------------------
# NES screen loading & color mapping helpers
# --------------------------------------------------------------------------
def load_nes(name):
    return np.array(Image.open(os.path.join(ROOT,name)).convert('RGB'))

def map_colors(rgb, mapping, default=3):
    """mapping dict RGB->index; RGB can be exact tuples. returns idx array."""
    h,w,_=rgb.shape
    out=np.full((h,w), default, dtype=np.uint8)
    for col,val in mapping.items():
        m = np.all(rgb==np.array(col,dtype=np.uint8),axis=-1)
        out[m]=val
    return out

# ==========================================================================
# SCREEN: title starfield
# ==========================================================================
def build_title_stars():
    idx = new_idx(3)  # black space
    rgb = load_nes('nes-title.png')
    src = rgb[:152,:,:]
    is_white = np.all(src==[255,255,255],axis=-1)
    is_lightblue = np.all(src==[170,231,255],axis=-1)
    is_blue = np.all(src==[0,113,239],axis=-1) | np.all(src==[93,150,255],axis=-1)
    TH=84
    out = np.full((TH,W), 3, dtype=np.uint8)
    for ty in range(TH):
        y0=int(ty*src.shape[0]/TH); y1=max(y0+1,int((ty+1)*src.shape[0]/TH))
        for tx in range(W):
            x0=int(tx*src.shape[1]/W); x1=max(x0+1,int((tx+1)*src.shape[1]/W))
            block_w = is_white[y0:y1,x0:x1]
            block_b = is_blue[y0:y1,x0:x1] | is_lightblue[y0:y1,x0:x1]
            if block_w.any(): out[ty,tx]=0
            elif block_b.any(): out[ty,tx]=1
    idx[:TH,:] = out
    # card
    cx0, cy0, cx1, cy1 = 28, 86, 131, 120  # 104 x 34
    idx[cy0:cy1, cx0:cx1] = 0
    idx[cy0:cy0+2, cx0:cx1] = 3
    idx[cy1-2:cy1, cx0:cx1] = 3
    idx[cy0:cy1, cx0:cx0+2] = 3
    idx[cy0:cy1, cx1-2:cx1] = 3
    idx[cy0+3:cy0+4, cx0+5:cx1-5] = 2
    idx[cy1-4:cy1-3, cx0+5:cx1-5] = 2
    draw_cn(idx, 40, 94, '聖鬥士星矢', 3)
    draw_cn_centered(idx, 123, '按 START 開始', 0)
    idx[139:144,:] = 2
    idx[139:140,:] = 1
    return idx

# ==========================================================================
# SCREEN: title logo menu
# ==========================================================================
def build_title_menu():
    idx = new_idx(0)  # white bg
    rgb = load_nes('nes-s1.png')
    # authentic big logo (without the japanese subtitle line): x=56..202, y=23..90
    crop = rgb[23:90, 56:202]
    mapping = {
        (0,113,239): 0,
        (0,0,0): 3,
        (93,150,255): 2,
        (32,56,239): 3,
        (255,154,56): 2,
        (255,219,170): 1,
        (255,255,255): 1,
        (117,117,117): 1,
        (203,77,12): 3,
        (219,40,0): 3,
        (255,190,178): 1,
    }
    ci = map_colors(crop, mapping, default=0)
    tw, th = 134, 62
    ci_small = np.zeros((th,tw),dtype=np.uint8)
    sh,sw = ci.shape
    for ty in range(th):
        y0=int(ty*sh/th); y1=max(y0+1,int((ty+1)*sh/th))
        for tx in range(tw):
            x0=int(tx*sw/tw); x1=max(x0+1,int((tx+1)*sw/tw))
            blk=ci[y0:y1,x0:x1]
            nz=blk[blk!=0]
            ci_small[ty,tx] = nz.min() if len(nz) else 0
    ox=(W-tw)//2; oy=2
    idx[oy:oy+th, ox:ox+tw] = ci_small
    # subtitle
    draw_cn_centered(idx, 68, '黃金傳說 完結篇', 3)
    # menu items
    draw_cn(idx, 64, 86, '遊戲開始', 3)
    draw_cn(idx, 64, 106, '遊戲繼續', 3)
    draw_cn_centered(idx, 126, '(C) KURUMADA/SHUEISHA 1988', 2)
    return idx

def build_nosave():
    idx = new_idx(3)
    # sparse stars
    rng=np.random.RandomState(7)
    for _ in range(40):
        idx[rng.randint(2,60), rng.randint(2,158)] = 0 if rng.rand()<0.5 else 1
    draw_cn_centered(idx, 46, '尚無存檔', 0)
    draw_cn_centered(idx, 80, '按 START 返回', 1)
    return idx

# ==========================================================================
# SCREEN: authentic NES "GAME START !!" sanctuary banner (localized)
# Replaces the invented story pages so the opening flow matches the NES ROM:
#   title starfield -> title menu -> GAME START banner -> party select
# ==========================================================================
def build_gamestart():
    idx = new_idx(3)
    rgb = load_nes('nes-gamestart.png')
    mapping = {
        (0, 0, 0): 3,
        (255, 255, 255): 0,
        (190, 190, 190): 0,
        (117, 117, 117): 1,
        (60, 190, 255): 1,
        (203, 77, 12): 2,
        (0, 113, 239): 2,
        (36, 24, 142): 2,
    }
    ci = map_colors(rgb, mapping, default=3)
    # Scale NES sanctuary/temple art (256x170) to 160x104, keeping dark strokes
    src = ci[:170, :]
    th, tw = 104, W
    sh, sw = src.shape
    for ty in range(th):
        y0 = int(ty * sh / th); y1 = max(y0 + 1, int((ty + 1) * sh / th))
        for tx in range(tw):
            x0 = int(tx * sw / tw); x1 = max(x0 + 1, int((tx + 1) * sw / tw))
            blk = src[y0:y1, x0:x1]
            nz = blk[blk != 3]
            idx[ty, tx] = nz.min() if len(nz) else 3
    # NES light-gray message box (localized "GAME START !!" -> "遊戲開始！！")
    idx[104:144, :] = 0
    idx[104:106, :] = 2
    idx[106:108, 4:156] = 3
    idx[142:144, :] = 2
    idx[108:142, 4:6] = 3
    idx[108:142, 154:156] = 3
    draw_cn_centered(idx, 117, '遊戲開始！！', 3)
    return idx

# ==========================================================================
# story screens (unused in faithful opening flow; kept as reference)
# ==========================================================================
def build_story(page):
    idx = new_idx(3)
    rng = np.random.RandomState(100+page)
    for _ in range(70):
        idx[rng.randint(0,144), rng.randint(0,160)] = 1 if rng.rand()<0.7 else 0
    if page==1:
        draw_cn_centered(idx, 10, '序幕', 0)
        idx[31,:]=1; idx[32,:]=1
        draw_cn_centered(idx, 42, '雅典娜被黃金箭射中', 0)
        draw_cn_centered(idx, 66, '生命只剩十二小時', 0)
        draw_cn_centered(idx, 90, '青銅聖鬥士挺身而出', 0)
        draw_cn_centered(idx, 122, '按 A 繼續', 1)
    else:
        draw_cn_centered(idx, 10, '聖域十二宮', 0)
        idx[31,:]=1; idx[32,:]=1
        draw_cn_centered(idx, 46, '突破聖域十二宮', 0)
        draw_cn_centered(idx, 70, '打倒黃金聖鬥士', 0)
        draw_cn_centered(idx, 94, '拯救女神雅典娜！', 0)
        draw_cn_centered(idx, 124, '按 A 繼續', 1)
    return idx

# ==========================================================================
# map screen
# ==========================================================================
def build_map():
    idx = new_idx(3)
    rgb = load_nes('st-map.png')
    # map region y=0..162 (before game start box)
    crop = rgb[:162,:,:]
    mapping = {
        (0,0,0): 3,
        (255,255,255): 0,
        (60,190,255): 1,
        (0,113,239): 2,
        (203,77,12): 2,
        (125,8,0): 3,
        (36,24,142): 2,
        (117,117,117): 2,
        (190,190,190): 0,
        (255,154,56): 2,
        (255,219,170): 1,
        (219,40,0): 2,
        (93,150,255): 1,
    }
    ci = map_colors(crop, mapping, default=3)
    # downscale map to 160x96 (x 0.625, y 0.593)
    tw, th = 160, 96
    sh, sw = ci.shape
    out = np.full((th,tw),3,dtype=np.uint8)
    for ty in range(th):
        y0=int(ty*sh/th); y1=max(y0+1,int((ty+1)*sh/th))
        for tx in range(tw):
            x0=int(tx*sw/tw); x1=max(x0+1,int((tx+1)*sw/tw))
            blk=ci[y0:y1,x0:x1]
            # prefer white (0) if many, else light(1), else dark(2), else black
            counts=[(blk==v).sum() for v in (0,1,2)]
            if counts[0] >= max(1,(blk.size*0.18)): out[ty,tx]=0
            elif counts[1] > counts[2] and counts[1] > 0: out[ty,tx]=1
            elif counts[2] > 0: out[ty,tx]=2
            else: out[ty,tx]=3
    idx[:th,:] = out
    # panel
    py=96
    idx[py:,:] = 0
    idx[py:py+2,:] = 3
    idx[py+2:py+3,:] = 2
    # panel border inset
    idx[py+4:py+5,4:156] = 3
    idx[139:140,4:156] = 3
    idx[py+4:140,4:5] = 3
    idx[py+4:140,155:156] = 3
    draw_cn_centered(idx, 102, '聖域十二宮', 3)
    draw_cn_centered(idx, 122, '按 START 出發', 3)
    return idx

# ==========================================================================
# party screen (4 variants)
# ==========================================================================
def extract_portraits():
    rgb = np.array(Image.open(os.path.join(ROOT,'one-c0-party-sel.png')).convert('RGB'))
    boxes = {
        'seiya': (32,24,48,32),
        'shiryu': (192,24,48,32),
        'hyoga': (32,166,48,32),
        'shun': (192,166,48,32),
    }
    pmap = {
        (0,0,0):3,
        (255,255,255):0,
        (255,190,178):1,  # skin -> light
        (170,231,255):1,
        (255,154,56):2,   # orange
        (0,146,56):2,     # green
        (0,130,138):2,    # teal
        (231,0,89):2,     # pink
        (125,8,0):3,
        (203,77,12):3,
        (219,40,0):3,
        (36,24,142):3,    # deep blue
        (255,117,97):1,
        (117,117,117):2,
        (190,190,190):0,
    }
    out={}
    for k,(x,y,w,h) in boxes.items():
        crop=rgb[y:y+h,x:x+w]
        ci=map_colors(crop,pmap,default=2)
        out[k]=ci
    return out

PARTY_ORDER = ['seiya','shiryu','hyoga','shun']
PARTY_CN = ['星矢','紫龍','冰河','阿瞬']

def build_party(sel):
    idx = new_idx(1)  # light gray bg (NES gray)
    portraits = extract_portraits()
    # positions in 160x144
    pos = [(14,2),(98,2),(14,88),(98,88)]  # x,y portrait top-left (48x32)
    name_y = [36,36,72,72]  # top names below portraits, bottom names above portraits
    # Wait design: top portraits y=2..34, top names y=36..52; bottom names y=72..88? bottom portraits y=90..122
    # Let's set exact:
    pos = [(14,4),(98,4),(14,88),(98,88)]
    top_names_y = 37
    bot_names_y = 70
    # top portraits
    idx[4:36, 14:62] = portraits['seiya']
    idx[4:36, 98:146] = portraits['shiryu']
    # panel y=53..70
    idx[53:71, 8:152] = 0
    idx[53:55, 8:152] = 3
    idx[69:71, 8:152] = 3
    idx[53:71, 8:10] = 3
    idx[53:71, 150:152] = 3
    # names top
    draw_cn(idx, 14+24-16, top_names_y, '星矢', 3)
    draw_cn(idx, 98+24-16, top_names_y, '紫龍', 3)
    # bottom names (above portraits)
    draw_cn(idx, 14+24-16, bot_names_y, '冰河', 3)
    draw_cn(idx, 98+24-16, bot_names_y, '阿瞬', 3)
    # bottom portraits
    idx[88:120, 14:62] = portraits['hyoga']
    idx[88:120, 98:146] = portraits['shun']
    # selection panel text: 出戰：星矢
    label = '出戰：' + PARTY_CN[sel]
    draw_cn_centered(idx, 55, label, 3)
    # footer prompt
    footer = 'A 選擇   START 確定'
    draw_cn_centered(idx, 126, footer, 3)
    # selected portrait frame corners around active portrait
    x,y = pos[sel]
    # frame corner ticks (black)
    for (cx,cy,dx,dy) in [(x-3,y-3,1,1),(x+48+2,y-3,-1,1),(x-3,y+32+2,1,-1),(x+48+2,y+32+2,-1,-1)]:
        for i in range(4):
            for t in range(2):
                px=cx+dx*i if dx>0 else cx-dx*i if dx<0 else cx
                # simpler: draw L shape
        # draw L corners explicitly
    # draw corners
    for i in range(4):
        for t in range(2):
            # top-left
            idx[y-3+t, x-3+i] = 3; idx[y-3+i, x-3+t] = 3
            # top-right
            idx[y-3+t, x+48+2-i] = 3; idx[y-3+i, x+48+2-t] = 3
            # bottom-left
            idx[y+32+2-t, x-3+i] = 3; idx[y+32+2-i, x-3+t] = 3
            # bottom-right
            idx[y+32+2-t, x+48+2-i] = 3; idx[y+32+2-i, x+48+2-t] = 3
    return idx

# ==========================================================================
# status screen
# ==========================================================================
def build_status():
    idx = new_idx(0)
    draw_cn_centered(idx, 2, '角色能力資料', 3)
    idx[20,:]=3
    draw_cn(idx, 8, 24, '第七感', 3)
    # Digits are tile-aligned so the running game can replace them with the
    # actual party values after temple rewards or energy adjustment.
    draw_ascii(idx, 64, 24, '0000', 3)
    idx[26:38, 100:152] = 3
    idx[28:36, 102:150] = 0
    draw_cn(idx, 8, 40, '角色', 2)
    draw_cn(idx, 64, 40, '宇宙', 2)
    draw_cn(idx, 112, 40, '生命', 2)
    rows_y=[56,80,104,128]
    for i,y in enumerate(rows_y):
        draw_cn(idx, 8, y, PARTY_CN[i], 3)
        draw_ascii(idx, 64, y, '000', 3)
        draw_ascii(idx, 112, y, '000', 3)
    return idx

# ==========================================================================
# clear / gameover / pause
# ==========================================================================
def build_clear():
    idx = new_idx(3)
    rng=np.random.RandomState(55)
    for _ in range(60):
        idx[rng.randint(0,144), rng.randint(0,160)] = 0 if rng.rand()<0.6 else 1
    draw_cn_centered(idx, 12, '戰鬥勝利', 0)
    idx[34,:]=1; idx[35,:]=1
    draw_cn_centered(idx, 48, '通過白羊宮！', 0)
    draw_cn_centered(idx, 74, '第七感大幅提升', 1)
    draw_cn_centered(idx, 98, '十二宮之旅仍將繼續', 1)
    draw_cn_centered(idx, 124, '按 START 返回標題', 1)
    return idx

def build_gameover():
    idx = new_idx(3)
    draw_cn_centered(idx, 24, '戰鬥不能', 0)
    idx[46,:]=1
    draw_cn_centered(idx, 58, '雅典娜命在旦夕…', 1)
    draw_cn_centered(idx, 88, '小宇宙再次燃燒吧！', 1)
    draw_cn_centered(idx, 122, '按 START 重新挑戰', 0)
    return idx

def build_pause():
    idx = new_idx(3)
    idx[8:136, 4:156] = 1
    idx[8:10, 4:156] = 3; idx[134:136, 4:156]=3
    idx[8:136, 4:6] = 3; idx[8:136, 154:156]=3
    draw_cn_centered(idx, 32, '暫停', 3)
    idx[60, 40:120] = 3
    draw_cn_centered(idx, 72, '按 START 繼續', 3)
    draw_cn_centered(idx, 100, '按 SELECT 返回標題', 2)
    return idx

if __name__=='__main__':
    preview(build_title_stars(),'title_stars')
    preview(build_title_menu(),'title_menu')
    preview(build_nosave(),'nosave')
    preview(build_gamestart(),'gamestart')
    preview(build_story(2),'story2')
    preview(build_map(),'map')
    for i in range(4):
        preview(build_party(i),f'party{i}')
    preview(build_status(),'status')
    preview(build_clear(),'clear')
    preview(build_gameover(),'gameover')
    preview(build_pause(),'pause')
    print('previews generated')

# ==========================================================================
# 8x8 ASCII pixel font for HUD & tiles
# ==========================================================================
_ascii8_cache = {}
def ascii8_mask(ch):
    if ch in _ascii8_cache: return _ascii8_cache[ch]
    f = ImageFont.truetype(DEJAVU, size=8)
    img = Image.new('L',(10,10),0)
    d = ImageDraw.Draw(img)
    d.text((1,-1), ch, font=f, fill=255)
    a = np.array(img) >= 90
    # find bbox
    ys,xs = np.where(a)
    out = np.zeros((8,8),dtype=bool)
    if len(xs):
        x0,x1 = xs.min(), xs.max()
        y0,y1 = ys.min(), ys.max()
        w = x1-x0+1; h=y1-y0+1
        # center horizontally in 8px cell, vertically within 8px, baseline rows 0..7
        ox = (8-w)//2
        oy = min(8-h, max(0, (8-h)//2))
        src = a[y0:y1+1, x0:x1+1]
        if w>8:
            src=src[:, :8]; w=8
        out[oy:oy+h, ox:ox+w] = src
    _ascii8_cache[ch]=out
    return out

def draw_ascii8(idx, x, y, text, color):
    cx=x
    for ch in text:
        m=ascii8_mask(ch)
        stamp(idx,m,cx,y,color)
        cx+=8
    return cx

# ==========================================================================
# STAGE background & sprites
# ==========================================================================
def build_stage_bases():
    clean = np.array(Image.open(os.path.join(ROOT,'stage-bg-clean2.png')).convert('RGB'))
    # map helper for NES ground colors
    def map_art(rgb, cmap, default=1):
        h,w,_=rgb.shape
        out=np.full((h,w), default, dtype=np.uint8)
        for col,val in cmap.items():
            out[np.all(rgb==np.array(col,dtype=np.uint8),axis=-1)] = val
        return out
    # rock band 16px: 20 tiles (19 from x=8..159, 1 from x=192..199)
    rock_cmap = {(0,113,239):1, (255,154,56):2, (125,8,0):3, (255,219,170):0, (0,0,0):3}
    rock_src = map_art(clean[136:152,:,:], rock_cmap, default=1)
    rock_tiles=[]
    for c in range(19):
        rock_tiles.append(rock_src[:, 8+c*8:8+c*8+8])
    rock_tiles.append(rock_src[:, 192:200])
    rock_band = np.concatenate(rock_tiles, axis=1)  # 160x16
    # brick floor 16px
    floor_cmap = {(0,113,239):0, (190,190,190):0, (117,117,117):2, (0,0,0):3}
    floor_src = map_art(clean[152:168,:,:], floor_cmap, default=0)
    floor_tiles=[]
    for c in range(19):
        floor_tiles.append(floor_src[:, 8+c*8:8+c*8+8])
    floor_tiles.append(floor_src[:, 192:200])
    floor_band = np.concatenate(floor_tiles, axis=1)  # 160x16
    # platform 32x16 at clean x=160..191,y=136..151
    plat_cmap = {(0,113,239):1, (255,154,56):1, (125,8,0):1, (255,219,170):1,
                 (117,117,117):2, (190,190,190):0, (0,0,0):3, (255,255,255):0}
    plat = map_art(clean[136:152,160:192,:], plat_cmap, default=1)

    out={}
    for ci,name in enumerate(PARTY_CN):
        idx = new_idx(1)  # sky light gray
        idx[80:96,:] = rock_band
        idx[80:96,80:112] = plat
        idx[96:112,:] = floor_band
        # HUD
        idx[112:144,:] = 0
        idx[112:114,:] = 3  # separator
        # name box
        bx0,by0,bx1,by1 = 6,116,61,139
        idx[by0:by1,bx0:bx1] = 0
        # border 2px black with inner 1px light line? Draw double border
        idx[by0:by0+2,bx0:bx1]=3; idx[by1-2:by1,bx0:bx1]=3
        idx[by0:by1,bx0:bx0+2]=3; idx[by0:by1,bx1-2:bx1]=3
        idx[by0+2:by0+3,bx0+3:bx1-3]=2
        idx[by1-3:by1-2,bx0+3:bx1-3]=2
        # name Chinese 2 chars
        draw_cn(idx, 18, 119, name, 3)
        # Fully localized HUD labels; digits remain tile-aligned at x=112.
        draw_cn(idx, 64, 120, '宇宙', 3)
        draw_cn(idx, 72, 136, '生命', 3)
        # bars (blue squares in NES) -> dark blocks
        idx[121:127,137:143]=2
        idx[137:143,137:143]=2
        # digit placeholders white (blank) at cols 14..16 rows 15,17
        idx[120:128,112:136]=0
        idx[136:144,112:136]=0
        out[name]=idx
    return out

# sprite extraction & conversion
def extract_enemy_jump():
    clean=np.array(Image.open(os.path.join(ROOT,'stage-bg-clean2.png')).convert('RGB'))
    im=np.array(Image.open(os.path.join(ROOT,'an-walk05.png')).convert('RGB'))
    diff=np.any(im[:168]!=clean[:168],axis=-1)
    diff[:, :6]=False; diff[:, 252:]=False
    h,w=diff.shape
    lab=np.zeros((h,w),dtype=np.int32); cur=0; blobs=[]
    for y in range(h):
        for x in range(w):
            if diff[y,x] and lab[y,x]==0:
                cur+=1; st=[(y,x)]; lab[y,x]=cur; pts=[]
                while st:
                    cy,cx=st.pop(); pts.append((cy,cx))
                    for dy in (-1,0,1):
                        for dx in (-1,0,1):
                            ny,nx=cy+dy,cx+dx
                            if 0<=ny<h and 0<=nx<w and diff[ny,nx] and lab[ny,nx]==0:
                                lab[ny,nx]=cur; st.append((ny,nx))
                xs=[p[1] for p in pts]; ys=[p[0] for p in pts]
                if min(xs)==162 and min(ys)==67:
                    x0,y0,x1,y1=min(xs),min(ys),max(xs),max(ys)
                    crop=im[y0:y1+1,x0:x1+1]
                    m=np.zeros((y1-y0+1,x1-x0+1),dtype=bool)
                    for py,px in pts: m[py-y0,px-x0]=True
                    return crop,m
    raise RuntimeError('enemy jump blob not found')

def sprite_rgb_to_indices(crop, mask, kind):
    h,w,_=crop.shape
    out=np.zeros((h,w),dtype=np.uint8)
    for y in range(h):
        for x in range(w):
            if not mask[y,x]: continue
            r,g,b = [int(v) for v in crop[y,x]]
            if kind=='seiya':
                if (r,g,b)==(255,255,255): v=1
                elif (r,g,b)==(255,154,56): v=2
                else: v=3  # red/dark
            elif kind=='shiryu':
                if (r,g,b)==(255,154,56): v=1
                elif (r,g,b)==(89,251,154): v=2
                else: v=3
            elif kind=='hyoga':
                if (r,g,b)==(255,154,56): v=1
                elif (r,g,b)==(231,0,89): v=2
                else: v=3
            elif kind=='shun':
                if (r,g,b)==(255,154,56): v=1
                elif (r,g,b)==(255,255,255): v=1
                else: v=3
            else: # enemy
                if (r,g,b)==(0,0,0): v=3
                elif (r,g,b)==(255,117,97): v=2
                else: v=1  # peach skin/shirt
            out[y,x]=v
    return out

def pad_tile_grid(arr, tw, th):
    """Pad uint8 sprite pixels (0=transparent,1..3) bottom-centered into tw*8 x th*8."""
    h,w=arr.shape
    H2,W2=th*8,tw*8
    out=np.zeros((H2,W2),dtype=np.uint8)
    ox=(W2-w)//2
    oy=H2-h  # bottom align
    out[oy:oy+h, ox:ox+w]=arr
    return out

def build_sprites():
    good=pickle.load(open('/tmp/sprites/good.pkl','rb'))
    specs=[('seiya',57),('shiryu',63),('hyoga',68),('shun',74)]
    players={}
    for kind,gi in specs:
        f,x,y,w,h,crop,m=good[gi]
        arr=sprite_rgb_to_indices(crop,m,kind)
        players[kind]=pad_tile_grid(arr,2,4)  # 16x32
    # enemy stand from blob 59
    f,x,y,w,h,crop,m=good[59]
    estand=pad_tile_grid(sprite_rgb_to_indices(crop,m,'enemy'),2,4) #16x32
    ecrop,em=extract_enemy_jump()
    ejump=pad_tile_grid(sprite_rgb_to_indices(ecrop,em,'enemy'),2,5) #16x40
    # impact star 16x16
    star=np.zeros((16,16),dtype=np.uint8)
    # draw 4-point burst
    for y in range(16):
        for x in range(16):
            dx=abs(x-7.5); dy=abs(y-7.5)
            d=dx+dy
            if d<2.2: star[y,x]=1
            elif d<4.2 and (dx<1.2 or dy<1.2): star[y,x]=1
            elif d<6.0 and (dx<1.2 or dy<1.2): star[y,x]=3
    return players, estand, ejump, star

def preview_sprites(players, estand, ejump, star):
    # compose on light gray background with multiple sprites
    canvas = new_idx(1)
    def paste_sprite(dst, arr, ox, oy):
        h,w=arr.shape
        sub=dst[oy:oy+h, ox:ox+w]
        # map sprite index 1->0 white? For preview emulate OBP0 0xE0: 1->white(0),2->dark(2),3->black(3)
        lut=np.array([0,0,2,3],dtype=np.uint8)
        m=arr!=0
        sub[m]=lut[arr[m]]
    paste_sprite(canvas, players['seiya'], 10, 20)
    paste_sprite(canvas, players['shiryu'], 40, 20)
    paste_sprite(canvas, players['hyoga'], 70, 20)
    paste_sprite(canvas, players['shun'], 100, 20)
    paste_sprite(canvas, estand, 10, 80)
    paste_sprite(canvas, ejump, 40, 72)
    paste_sprite(canvas, star, 80, 80)
    preview(canvas,'sprites_preview')

def build_all_stage():
    bases=build_stage_bases()
    # preview per char with digits mocked
    for name,idx in bases.items():
        pv=idx.copy()
        # put digits 099 mock using ascii8 masks
        draw_ascii8(pv,112,120,'097',3)
        draw_ascii8(pv,112,136,'095',3)
        preview(pv,'stage_'+ {'星矢':'seiya','紫龍':'shiryu','冰河':'hyoga','阿瞬':'shun'}[name])
    players,estand,ejump,star=build_sprites()
    preview_sprites(players,estand,ejump,star)
    return bases, players, estand, ejump, star

# ==========================================================================
# Tile / map conversion and C export
# ==========================================================================
def tile_bytes(tile):
    out=bytearray()
    for y in range(8):
        b0=b1=0
        for x in range(8):
            v=int(tile[y,x]); bit=7-x
            if v&1: b0 |= (1<<bit)
            if v&2: b1 |= (1<<bit)
        out.append(b0); out.append(b1)
    return bytes(out)

def img_to_tiles_map(idx, tile_dict=None, tiles_list=None):
    if tile_dict is None: tile_dict={}
    if tiles_list is None: tiles_list=[]
    mp=np.zeros((18,20),dtype=np.uint8)
    for ty in range(18):
        for tx in range(20):
            tile=idx[ty*8:ty*8+8, tx*8:tx*8+8]
            tb=tile_bytes(tile)
            if tb not in tile_dict:
                tile_dict[tb]=len(tiles_list); tiles_list.append(tb)
            mp[ty,tx]=tile_dict[tb]
    return mp, tile_dict, tiles_list

def emit_c_array(f, name, data, per_line=16):
    f.write(f"const uint8_t {name}[] = {{\n")
    for i in range(0,len(data),per_line):
        chunk=data[i:i+per_line]
        f.write("  " + ",".join(f"0x{b:02X}" for b in chunk) + ",\n")
    f.write("};\n")

def export_all():
    gen=os.path.join(ROOT,'src','gen')
    os.makedirs(gen,exist_ok=True)
    # ---- fixed screens ----
    screens = [
        ('title_stars', build_title_stars(), 1),
        ('title_menu', build_title_menu(), 1),
        ('gamestart', build_gamestart(), 2),
        ('party0', build_party(0), 3),
        ('party1', build_party(1), 3),
        ('party2', build_party(2), 6),
        ('party3', build_party(3), 6),
        ('status', build_status(), 4),
        ('clear', build_clear(), 4),
        ('gameover', build_gameover(), 4),
        ('pause', build_pause(), 4),
    ]
    # group by bank
    banks={}
    info={}
    status_digit_base=0
    for name, idx, bank in screens:
        mp,tiles=img_to_tiles_map(idx)[0],None
        tile_dict={}; tiles_list=[]
        mp,tile_dict,tiles_list=img_to_tiles_map(idx,tile_dict,tiles_list)
        if name == 'status':
            # Keep a contiguous 0..9 set even when some glyphs already occur
            # elsewhere in the status image.  STATUS_DIGIT_BASE indexes it.
            status_digit_base=len(tiles_list)
            for ch in '0123456789':
                tile=np.zeros((8,8),dtype=np.uint8)
                tile[ascii8_mask(ch)]=3
                tiles_list.append(tile_bytes(tile))
        n=len(tiles_list)
        info[name]={'bank':bank,'ntiles':n}
        print(f"screen {name:12s} bank{bank} tiles={n}")
        assert n<=252, f"{name} has {n} tiles (>252)"
        banks.setdefault(bank,[]).append((name,tiles_list,mp.flatten().tolist()))
    for bank,items in sorted(banks.items()):
        with open(os.path.join(gen,f'screens_bank{bank}.c'),'w') as f:
            f.write('#include <gb/gb.h>\n#include <stdint.h>\n')
            f.write(f'#pragma bank {bank}\n\n')
            for name,tiles,mp in items:
                emit_c_array(f, f'{name}_tiles', b''.join(tiles))
                emit_c_array(f, f'{name}_map', mp)
                f.write(f'void load_{name}(void) BANKED {{\n')
                f.write(f'  set_bkg_data(0, {len(tiles)}, {name}_tiles);\n')
                f.write(f'  set_bkg_tiles(0, 0, 20, 18, {name}_map);\n')
                f.write('}\n\n')
    # ---- stage data ----
    bases,players,estand,ejump,star=build_all_stage()
    tile_dict={}; tiles_list=[]
    maps=[]
    for cn in PARTY_CN:
        mp,tile_dict,tiles_list=img_to_tiles_map(bases[cn],tile_dict,tiles_list)
        maps.append(mp.flatten().tolist())
    # append digit tiles 0..9 (ink idx 3 on bg idx 0)
    digit_base=len(tiles_list)
    for ch in '0123456789':
        m=ascii8_mask(ch)
        tile=np.zeros((8,8),dtype=np.uint8)
        tile[m]=3
        tb=tile_bytes(tile)
        if tb in tile_dict:
            # should not happen; keep existing index
            pass
        else:
            tile_dict[tb]=len(tiles_list); tiles_list.append(tb)
    # retrieve digit ids
    digit_ids=[]
    for ch in '0123456789':
        m=ascii8_mask(ch); tile=np.zeros((8,8),dtype=np.uint8); tile[m]=3
        digit_ids.append(tile_dict[tile_bytes(tile)])
    bg_count=len(tiles_list)
    # sprite tiles
    sprite_tiles=[]
    player_bases=[]
    def add_sprite_tiles(grid):
        tw=grid.shape[1]//8; th=grid.shape[0]//8
        base=len(sprite_tiles)
        for ty in range(th):
            for tx in range(tw):
                tile=grid[ty*8:ty*8+8, tx*8:tx*8+8]
                sprite_tiles.append(tile_bytes(tile))
        return base, tw, th
    for kind in ['seiya','shiryu','hyoga','shun']:
        b,tw,th=add_sprite_tiles(players[kind]); player_bases.append((b,tw,th))
    estand_b,tw,th=add_sprite_tiles(estand)
    ejump_b,tw,th=add_sprite_tiles(ejump)
    star_b,tw,th=add_sprite_tiles(star)
    # cursor tile (8x8 arrow, idx 3)
    cursor=np.zeros((8,8),dtype=np.uint8)
    cur_pattern = [
        "........",
        ".3......",
        ".33.....",
        ".333....",
        ".3333...",
        ".333....",
        ".33.....",
        ".3......",
    ]
    for y,row in enumerate(cur_pattern):
        for x,ch in enumerate(row):
            if ch=='3': cursor[y,x]=3
    cursor_tb=tile_bytes(cursor)
    cursor_tile=len(sprite_tiles); sprite_tiles.append(cursor_tb)
    # The original action map no longer uses the old screenshot background
    # tiles 0..18.  Drop them and remap the HUD/digits so the original enemy
    # metasprites also fit in the DMG's 256-tile VRAM.
    LEGACY_UNUSED_TILES = 19
    assert all(v >= LEGACY_UNUSED_TILES for m in maps for v in m[20*14:20*18])
    tiles_list = tiles_list[LEGACY_UNUSED_TILES:]
    maps = [[v - LEGACY_UNUSED_TILES if v >= LEGACY_UNUSED_TILES else v for v in m] for m in maps]
    digit_ids = [v - LEGACY_UNUSED_TILES for v in digit_ids]
    digit_base -= LEGACY_UNUSED_TILES
    bg_count -= LEGACY_UNUSED_TILES
    sprite_base=bg_count
    total_tiles=sprite_base+len(sprite_tiles)
    print(f"stage: bg_tiles={bg_count} (digits at {digit_base}: {digit_ids}), sprite_base={sprite_base}, sprite_tiles={len(sprite_tiles)}, total={total_tiles}")
    assert total_tiles<=256, f"stage tile budget exceeded: {total_tiles}"
    # preview final stage with digits drawn
    with open(os.path.join(gen,'stage_bank5.c'),'w') as f:
        f.write('#include <gb/gb.h>\n#include <stdint.h>\n#include "assets.h"\n')
        f.write('#pragma bank 5\n\n')
        emit_c_array(f,'stage_bg_tiles',b''.join(tiles_list))
        for i,m in enumerate(maps):
            emit_c_array(f, f'stage_map{i}', m)
        f.write('const uint8_t * const stage_maps_ptr[4] = { stage_map0, stage_map1, stage_map2, stage_map3 };\n')
        emit_c_array(f,'stage_sprite_tiles',b''.join(sprite_tiles))
        f.write(f'void stage_load_assets(uint8_t char_idx) BANKED {{\n')
        f.write('  /* HUD/digits only; action_data.c supplies the original map and sprites. */\n')
        f.write(f'  set_bkg_data(0, {bg_count}, stage_bg_tiles);\n')
        f.write('  set_win_tiles(0, 0, 20, 4, stage_maps_ptr[char_idx] + 20 * 14);\n')
        f.write('}\n')
    # header with constants
    hdr=os.path.join(gen,'assets.h')
    with open(hdr,'w') as f:
        f.write('#ifndef ASSETS_H\n#define ASSETS_H\n#include <stdint.h>\n')
        f.write('// fixed screen loaders (banked)\n')
        for name,idx,bank in screens:
            f.write(f'void load_{name}(void) BANKED;\n')
        f.write(f'void stage_load_assets(uint8_t char_idx) BANKED;\n')
        f.write('extern const uint8_t cursor_tile_data[];\n')
        f.write(f'#define STATUS_DIGIT_BASE {status_digit_base}\n')
        f.write(f'#define STAGE_DIGIT_BASE {digit_ids[0]}\n')
        f.write(f'#define STAGE_SPR_BASE {sprite_base}\n')
        for i,(b,tw,th) in enumerate(player_bases):
            f.write(f'#define SPR_PLAYER{i} (STAGE_SPR_BASE + {b})\n')
        f.write(f'#define SPR_ENEMY_STAND (STAGE_SPR_BASE + {estand_b})\n')
        f.write(f'#define SPR_ENEMY_JUMP (STAGE_SPR_BASE + {ejump_b})\n')
        f.write(f'#define SPR_STAR (STAGE_SPR_BASE + {star_b})\n')
        f.write(f'#define SPR_CURSOR (STAGE_SPR_BASE + {cursor_tile})\n')
        f.write(f'#define STAGE_TOTAL_TILES {total_tiles}\n')
        f.write('#endif\n')
    # fixed screen cursor tile loaded separately in bank0 or bank5? emit cursor tile bytes for bank0 small array
    with open(os.path.join(gen,'common_data.c'),'w') as f:
        f.write('#include <stdint.h>\n')
        emit_c_array(f,'cursor_tile_data',cursor_tb)
    # summary json-ish
    import json
    json.dump({'screens':info,'digit_base':digit_ids[0],'digit_ids':digit_ids,'sprite_base':sprite_base,'total':total_tiles}, open(os.path.join(ROOT,'assets','asset_info.json'),'w'), indent=1)

if __name__=='__main__':
    export_all()
