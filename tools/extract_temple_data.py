#!/usr/bin/env python3
"""Build the DMG Aries-temple screens from verified FCEUX captures.

The captures in assets/source/temple come from the unmodified Japanese ROM.
Only the 256x224 -> 160x144 presentation and Traditional Chinese text change;
event order and rewards are implemented in src_gb/temple.c.
"""
from pathlib import Path
import sys

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import gen_assets as g

SOURCE = ROOT / "assets" / "source" / "temple"
OUT = ROOT / "src" / "gen"
PREVIEW = ROOT / "assets" / "preview" / "temple"
OUT.mkdir(parents=True, exist_ok=True)
PREVIEW.mkdir(parents=True, exist_ok=True)

# Exact NES colours occurring in the verified captures -> DMG palette indices.
COLOURS = {
    (0, 0, 0): 3,
    (255, 255, 255): 0,
    (190, 190, 190): 1,
    (117, 117, 117): 2,
    (255, 219, 170): 1,
    (255, 190, 178): 1,
    (255, 154, 56): 2,
    (255, 117, 97): 2,
    (219, 40, 0): 3,
    (203, 77, 12): 3,
    (125, 8, 0): 3,
    (0, 113, 239): 2,
    (60, 190, 255): 1,
    (36, 24, 142): 3,
}


def indexed(name):
    rgb = np.array(Image.open(SOURCE / name).convert("RGB"))
    return g.map_colors(rgb, COLOURS, default=3)


def resize_nearest(array, width, height):
    return np.array(
        Image.fromarray(array).resize((width, height), Image.Resampling.NEAREST)
    )


SCENE = indexed("aries_scene.png")
REPAIR_FLASH = indexed("aries_repair_flash.png")
REPAIR_CLOTHS = indexed("aries_repair_cloths.png")
MAP = indexed("sanctuary_map.png")
PORTRAIT = resize_nearest(SCENE[12:44, 8:40], 24, 32)


def scene_art(source):
    # Original playfield is y=56..167.  The DMG uses 80 px between two 32 px
    # dialogue/menu boxes; no original actor or object is removed.
    crop = source[56:168, :]
    return resize_nearest(crop, 160, 80)


def box(idx, y):
    idx[y:y + 32, :] = 0
    idx[y:y + 2, :] = 3
    idx[y + 30:y + 32, :] = 3
    idx[y:y + 32, 0:2] = 3
    idx[y:y + 32, 158:160] = 3


def text_lines(idx, x, y, lines):
    for row, text in enumerate(lines):
        if text:
            g.draw_cn(idx, x, y + row * 16, text, 3)


def temple_page(top=(), bottom=(), portrait=False, scene=SCENE, menu=False,
                bottom_name=None):
    idx = g.new_idx(3)
    box(idx, 0)
    box(idx, 112)
    idx[32:112, :] = scene_art(scene)
    if portrait:
        idx[0:32, 2:26] = PORTRAIT
        text_lines(idx, 28, 0, top)
    elif menu:
        text_lines(idx, 4, 8, ["穆"])
        text_lines(idx, 24, 112, ["戰鬥"])
        text_lines(idx, 96, 112, ["呼叫夥伴"])
        text_lines(idx, 24, 128, ["交談"])
        text_lines(idx, 96, 128, ["資料"])
    else:
        text_lines(idx, 4, 0, top)
    if bottom_name:
        # Name tag occupies the first 28 px of the upper line.  The second
        # line may use the full nine 16 px Chinese cells.
        g.draw_cn(idx, 4, 112, bottom_name, 3)
        if bottom:
            g.draw_cn(idx, 40, 112, bottom[0], 3)
        if len(bottom) > 1:
            g.draw_cn(idx, 0, 128, bottom[1], 3)
    elif not menu:
        text_lines(idx, 4, 112, bottom)
    return idx


def map_page():
    # This is the actual post-Aries sanctuary map captured before the next
    # character-select screen, not the old invented clear screen.
    return resize_nearest(MAP, 160, 144)


PAGES = [
    ("intro_mu", temple_page(
        ["歡迎來到白羊宮。", "請大家交出聖衣。"], portrait=True)),
    ("intro_seiya", temple_page(
        ["歡迎來到白羊宮。", "請大家交出聖衣。"],
        ["這到底是怎麼", "一回事？"], portrait=True, bottom_name="星矢")),
    ("menu", temple_page(menu=True)),
    ("talk1_scars", temple_page(
        ["你們的聖衣上，", "仍有無數細小傷痕"], portrait=True)),
    ("talk1_intent", temple_page(
        ["我是說，要替你們", "修復聖衣。"], portrait=True)),
    ("repair_flash", temple_page(
        bottom=["太棒了！這樣", "就能與黃金聖衣抗衡"],
        scene=REPAIR_FLASH, bottom_name="星矢")),
    ("repair_cloths", temple_page(
        bottom=["太棒了！這樣", "就能與黃金聖衣抗衡"],
        scene=REPAIR_CLOTHS, bottom_name="星矢")),
    ("talk2_hurry", temple_page(
        ["好了，趕快去吧。", "黃金聖衣擁有"], portrait=True)),
    ("talk2_power", temple_page(
        ["非同小可的力量。"], portrait=True)),
    ("talk2_seventh", temple_page(
        ["要盡早覺醒究極的", "小宇宙，第七感。"], portrait=True)),
    ("ending", temple_page(
        ["要盡早覺醒究極的", "小宇宙，第七感。"], ["上吧！"],
        portrait=True, bottom_name="星矢")),
    ("fight_what", temple_page(["什麼？"], portrait=True)),
    ("fight_how", temple_page(
        ["要我說幾次，", "你才懂？"], portrait=True)),
    ("fight_time", temple_page(
        ["現在不是做這種", "事的時候。"], portrait=True)),
    ("map", map_page()),
]


def emit_array(f, name, data):
    g.emit_c_array(f, name, bytes(data))


def main():
    banks = {}
    declarations = []
    total = 0
    bank = 8
    used = 0
    for number, (name, idx) in enumerate(PAGES):
        tile_dict, tiles = {}, []
        mp, tile_dict, tiles = g.img_to_tiles_map(idx, tile_dict, tiles)
        if len(tiles) > 252:
            raise RuntimeError(f"{name}: {len(tiles)} tiles exceeds DMG budget")
        payload = len(tiles) * 16 + 360 + 128
        if used and used + payload > 15000:
            bank += 1
            used = 0
        banks.setdefault(bank, []).append((number, name, tiles, mp))
        declarations.append((number, name, bank, len(tiles)))
        used += payload
        total += payload
        g.preview(idx, f"temple/{number:02d}_{name}")
        print(f"page {number:2d} {name:18s} bank {bank} tiles {len(tiles):3d}")

    for bank, pages in sorted(banks.items()):
        path = OUT / f"temple_pages_bank{bank}.c"
        with path.open("w") as f:
            f.write("/* Auto-generated by tools/extract_temple_data.py. */\n")
            f.write("#include <gb/gb.h>\n#include <stdint.h>\n")
            f.write(f"#pragma bank {bank}\n\n")
            for number, name, tiles, mp in pages:
                emit_array(f, f"temple_{name}_tiles", b"".join(tiles))
                emit_array(f, f"temple_{name}_map", mp.flatten().tolist())
                f.write(f"void load_temple_page_{number}(void) BANKED {{\n")
                f.write(f"  set_bkg_data(0, {len(tiles)}, temple_{name}_tiles);\n")
                f.write(f"  set_bkg_tiles(0, 0, 20, 18, temple_{name}_map);\n")
                f.write("}\n\n")

    with (OUT / "temple_data.h").open("w") as f:
        f.write("#ifndef TEMPLE_DATA_H\n#define TEMPLE_DATA_H\n")
        f.write("#include <gb/gb.h>\n#include <stdint.h>\n\n")
        for number, name, bank, count in declarations:
            f.write(f"#define TEMPLE_PAGE_{name.upper()} {number}\n")
        f.write(f"#define TEMPLE_PAGE_COUNT {len(PAGES)}\n\n")
        for number, name, bank, count in declarations:
            f.write(f"void load_temple_page_{number}(void) BANKED; /* bank {bank}, {count} tiles */\n")
        f.write("\n#endif\n")

    sources = " \\\n             ".join(
        f"src/gen/temple_pages_bank{bank}.c" for bank in sorted(banks)
    )
    (OUT / "temple_sources.mk").write_text("TEMPLE_SOURCES := " + sources + "\n")
    print(f"generated {len(PAGES)} pages in banks {min(banks)}-{max(banks)}, about {total} bytes")


if __name__ == "__main__":
    main()
