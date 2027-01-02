#!/usr/bin/env python3
"""Extract the verified NES action-stage data into DMG-native C tables.

This is deliberately not a heuristic "encounter" extractor.  Every emitted
record has a fixed source address in the original, verified Japanese ROM:

* PRG bank 2: 16x11 collision/metatile columns and 2x2 tile lookup data.
* PRG bank 3 / fixed bank 7: player jump deltas and metasprite records.
* CHR 4 KiB banks $0F/$19: action-stage background and sprite tiles.

The Game Boy screen shows original tile rows 8..21 (Y=64..175).  The bottom
four rows are reserved for the DMG Window HUD.  Physics keeps NES coordinates.
"""

from __future__ import annotations

import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from typing import Dict, Iterable, List, Sequence, Tuple

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ROM_PATH = ROOT / "聖鬥士星矢.nes"
OUT_C = ROOT / "src/gen/action_data.c"
OUT_H = ROOT / "src/gen/action_data.h"
OUT_JSON = ROOT / "assets/action_data.json"
PREVIEW_DIR = ROOT / "assets/preview"
EXPECTED_SHA1 = "f871d9b3dafddcdad5f2acd71044292e5169064e"

STAGE_ID = 2  # First action stage in the original engine ($02).
STAGE_ROOT = 0xD0A2  # Fixed bank 7 pointer table entry for stage $02.
STAGE_MAX_PAGE = 6  # bank 3 $AC51[$02]; pages 0..6.
SCREEN_COUNT = STAGE_MAX_PAGE + 1
SCREEN_COLUMNS = 16
SCREEN_ROWS = 11
SCREEN_ATTR_SIZE = 64
SCREEN_SIZE = SCREEN_COLUMNS * SCREEN_ROWS + SCREEN_ATTR_SIZE
DISPLAY_TILE_ROW0 = 8
DISPLAY_TILE_ROWS = 14
CHR_4K_BANK = 0x0F
CHR_SPRITE_4K_BANK = 0x19
# stage_bank5.c remapped HUD/digit tiles.  Read the generated layout so a
# newly localized HUD glyph can never silently overlap the original BG tiles.
ASSET_INFO_PATH = ROOT / "assets/asset_info.json"
if ASSET_INFO_PATH.exists():
    CURRENT_BG_TILE_COUNT = json.loads(ASSET_INFO_PATH.read_text())["sprite_base"]
else:
    CURRENT_BG_TILE_COUNT = 68

# Original player frame pointer groups in PRG bank 3.  See bank 3 $B94B.
FRAME_GROUPS = {
    "idle": 0xB6E9,
    "walk0": 0xB699,
    "walk1": 0xB671,
    "walk2": 0xB699,
    "walk3": 0xB6C1,
    "crouch": 0xB739,
    "jump": 0xB789,
    "attack_stand": 0xB711,
    "attack_crouch": 0xB761,
    "attack_jump": 0xB7B1,
}
CHARACTERS = ("seiya", "shiryu", "hyoga", "shun")
ENEMY_ACTORS = (5, 6)  # First-stage soldier animation sets; shared metasprite tables.

VERTICAL_LENGTHS = (0x3C, 0x32, 0x28, 0x28, 0x32)  # $BCF0
DIRECTION_LENGTHS = (0x36, 0x28, 0x2C, 0x2C, 0x36)  # $BCF5
HIGH_VERTICAL_PTRS = (0xBF69, 0xBFA5, 0xD8D6, 0xD8D6, 0xBFA5)  # $BFD7
DIRECTION_PTRS = (0xD8FE, 0xD934, 0xD95C, 0xD95C, 0xD8FE)  # $BFE1
NORMAL_VERTICAL_PTR = 0xBF49
PROJECTILE_TILES = ((0x64, 0x65), (0x54, 0x55), (0x64, 0x65), (0x64, 0x65))

# NES palette entries read from the first action stage.  The original uses
# several palettes; DMG has one BG palette, so variants are baked per palette.
NES_BG_PALETTE = (
    (0x0F, 0x11, 0x10, 0x00),
    (0x0F, 0x11, 0x27, 0x07),
    (0x0F, 0x20, 0x21, 0x11),
    (0x0F, 0x10, 0x11, 0x16),
)
# Artistic grayscale mapping only; collision and game rules are unchanged.
# Black outlines remain black, sky blue becomes light gray, highlights white.
NES_COLOR_TO_GB = {
    0x0F: 3, 0x00: 1, 0x10: 2, 0x11: 1, 0x16: 2,
    0x07: 3, 0x27: 2, 0x20: 0, 0x21: 1, 0x30: 0,
}
GB_SHADES = ((255, 255, 255), (170, 170, 170), (85, 85, 85), (0, 0, 0))


class Rom:
    def __init__(self, path: Path):
        self.raw = path.read_bytes()
        assert self.raw[:4] == b"NES\x1a", "not an iNES ROM"
        self.sha1 = hashlib.sha1(self.raw).hexdigest()
        assert self.sha1 == EXPECTED_SHA1, f"unexpected ROM SHA-1: {self.sha1}"
        self.prg_size = self.raw[4] * 16384
        self.prg = self.raw[16:16 + self.prg_size]
        self.chr = self.raw[16 + self.prg_size:]
        assert len(self.prg) == 8 * 16384
        assert len(self.chr) == 16 * 8192

    def bank(self, number: int) -> bytes:
        return self.prg[number * 16384:(number + 1) * 16384]

    def read(self, bank: int, address: int, size: int) -> bytes:
        base = 0xC000 if bank == 7 else 0x8000
        data = self.bank(bank)
        offset = address - base
        assert 0 <= offset and offset + size <= len(data)
        return data[offset:offset + size]

    def read_ptr(self, bank: int, address: int) -> int:
        lo, hi = self.read(bank, address, 2)
        return lo | (hi << 8)

    def chr_tile(self, bank_4k: int, tile: int) -> bytes:
        offset = bank_4k * 4096 + tile * 16
        return self.chr[offset:offset + 16]


def c_bytes(data: Iterable[int], indent: str = "  ") -> str:
    values = list(data)
    return "\n".join(
        indent + ",".join(f"0x{x:02X}" for x in values[i:i + 16]) + ","
        for i in range(0, len(values), 16)
    )


def nes_tile_rows(tile: bytes) -> List[List[int]]:
    assert len(tile) == 16
    rows = []
    for y in range(8):
        rows.append([
            ((tile[y] >> (7 - x)) & 1) | (((tile[8 + y] >> (7 - x)) & 1) << 1)
            for x in range(8)
        ])
    return rows


def remap_tile(tile: bytes, palette: int | None) -> bytes:
    rows = nes_tile_rows(tile)
    out = bytearray(16)
    for y, row in enumerate(rows):
        for x, pixel in enumerate(row):
            if palette is not None:
                pixel = NES_COLOR_TO_GB[NES_BG_PALETTE[palette][pixel]]
            bit = 7 - x
            if pixel & 1:
                out[2 * y] |= 1 << bit
            if pixel & 2:
                out[2 * y + 1] |= 1 << bit
    return bytes(out)


def parse_legacy_tiles() -> List[bytes]:
    text = (ROOT / "src/gen/stage_bank5.c").read_text()
    match = re.search(r"const uint8_t stage_bg_tiles\[\] = \{(.*?)\n\};", text, re.S)
    assert match
    values = bytes(int(x, 16) for x in re.findall(r"0x([0-9A-Fa-f]{2})", match[1]))
    assert len(values) == CURRENT_BG_TILE_COUNT * 16, len(values)
    return [values[i:i + 16] for i in range(0, len(values), 16)]


class TileAllocator:
    """Allocate VRAM tiles while deduplicating exact converted tile bytes."""

    def __init__(self, initial: Sequence[bytes]):
        self.tiles = list(initial)
        self.lookup = {tile: i for i, tile in enumerate(self.tiles)}
        self.new_bg = bytearray()
        self.new_player = bytearray()
        self.bg_new_count = 0
        self.player_new_count = 0

    def add(self, tile: bytes, player: bool = False) -> int:
        if tile in self.lookup:
            return self.lookup[tile]
        index = len(self.tiles)
        assert index < 256, f"DMG VRAM tile budget exceeded ({index})"
        self.lookup[tile] = index
        self.tiles.append(tile)
        if player:
            self.new_player += tile
            self.player_new_count += 1
        else:
            self.new_bg += tile
            self.bg_new_count += 1
        return index


def attribute_palette(screen: bytes, tile_x: int, tile_y: int) -> int:
    attr = screen[SCREEN_COLUMNS * SCREEN_ROWS + (tile_y // 4) * 8 + tile_x // 4]
    shift = (2 if tile_x & 2 else 0) + (4 if tile_y & 2 else 0)
    return (attr >> shift) & 3


def extract_stage(rom: Rom, allocator: TileAllocator, stage_id: int = STAGE_ID,
                  screen_count: int = SCREEN_COUNT, verify_first: bool = True):
    stage_root = rom.read_ptr(7, 0xCFFA + stage_id * 2)
    pointers = [rom.read_ptr(7, stage_root + i * 2) for i in range(screen_count)]
    screens = [rom.read(2, ptr, SCREEN_SIZE) for ptr in pointers]
    collision = b"".join(screen[:SCREEN_COLUMNS * SCREEN_ROWS] for screen in screens)
    world_map = bytearray()

    # DMG has one background palette.  Use the palette from each source tile's
    # first appearance in stage order, rather than multiplying VRAM usage by
    # palette variant.  This keeps the complete stage within 256 DMG tiles.
    usage: Dict[int, Counter] = {}
    for screen in screens:
        for tile_y in range(DISPLAY_TILE_ROW0, DISPLAY_TILE_ROW0 + DISPLAY_TILE_ROWS):
            map_row = tile_y // 2
            bottom = tile_y & 1
            for meta_x in range(SCREEN_COLUMNS):
                value = screen[meta_x * SCREEN_ROWS + map_row]
                metatile = rom.read(2, 0x8000 + value * 4, 4)
                for half in range(2):
                    tile_id = metatile[(2 if bottom else 0) + half]
                    palette = attribute_palette(screen, meta_x * 2 + half, tile_y)
                    usage.setdefault(tile_id, Counter())[palette] += 1
    dominant_palette = {
        tile_id: next(iter(counts)) for tile_id, counts in usage.items()
    }
    tile_ids = {
        tile_id: allocator.add(remap_tile(rom.chr_tile(CHR_4K_BANK, tile_id), dominant_palette[tile_id]))
        for tile_id in sorted(usage)
    }

    # Row-major across the whole scrolling world (not screen-major), matching
    # action_world_map[row * ACTION_WORLD_TILE_WIDTH + column] on the DMG.
    for tile_y in range(DISPLAY_TILE_ROW0, DISPLAY_TILE_ROW0 + DISPLAY_TILE_ROWS):
        map_row = tile_y // 2
        bottom = tile_y & 1
        for screen in screens:
            for meta_x in range(SCREEN_COLUMNS):
                value = screen[meta_x * SCREEN_ROWS + map_row]
                metatile = rom.read(2, 0x8000 + value * 4, 4)
                world_map.append(tile_ids[metatile[(2 if bottom else 0)]])
                world_map.append(tile_ids[metatile[(2 if bottom else 0) + 1]])

    if verify_first:
        # Regression check against an FCEUX nametable dump at stage entry.
        # These are original tile rows 18 and 19, before DMG cropping/recoloring.
        expected_top = [
            0x01,0x01,0x3C,0x3D,0x43,0x44,0x4A,0x4B,
            0x3C,0x3D,0x43,0x44,0x43,0x44,0x4A,0x4B,
            0x3C,0x3D,0x43,0x44,0x18,0x19,0x19,0x1A,
            0x43,0x44,0x43,0x44,0x4A,0x4B,0x01,0x01,
        ]
        expected_bottom = [
            0x3C,0x3D,0x3E,0x3F,0x3E,0x46,0x45,0x46,
            0x3E,0x3F,0x3E,0x46,0x3E,0x46,0x45,0x46,
            0x3E,0x3F,0x3E,0x46,0x1B,0x1C,0x1C,0x1D,
            0x3E,0x46,0x3E,0x46,0x45,0x46,0x4A,0x4B,
        ]
        actual_top, actual_bottom = [], []
        for meta_x in range(16):
            value = screens[0][meta_x * 11 + 9]
            metatile = rom.read(2, 0x8000 + value * 4, 4)
            actual_top += metatile[:2]
            actual_bottom += metatile[2:]
        assert actual_top == expected_top
        assert actual_bottom == expected_bottom
        # Original nametable rows 0..17 are the same sky tile ($03).  After the
        # Y=64 crop, the first ten DMG rows must therefore be uniform as well.
        assert all(set(world_map[row * screen_count * 32:row * screen_count * 32 + 32]) == {tile_ids[0x03]}
                   for row in range(10))

    return pointers, screens, collision, bytes(world_map), tile_ids


def parse_frame(rom: Rom, address: int):
    count = rom.read(3, address, 1)[0]
    assert 1 <= count <= 12, (hex(address), count)
    offset = address + 1
    records = []
    for _ in range(count):
        tile = rom.read(3, offset, 1)[0]
        offset += 1
        attr = 0
        if tile == 0xFF:
            attr, tile = rom.read(3, offset, 2)
            offset += 2
        y, x = rom.read(3, offset, 2)
        offset += 2
        records.append((tile, attr, x, y))
    return {"address": address, "count": count, "records": records, "end": offset}


def extract_players(rom: Rom, allocator: TileAllocator):
    frames = {}
    frame_addresses = {}
    for char_index, name in enumerate(CHARACTERS):
        for group, table in FRAME_GROUPS.items():
            address = rom.read_ptr(3, table + char_index * 2)
            frame = parse_frame(rom, address)
            key = f"{name}_{group}"
            frames[key] = frame
            frame_addresses[key] = address
    for actor in ENEMY_ACTORS:
        for group, table in FRAME_GROUPS.items():
            address = rom.read_ptr(3, table + actor * 2)
            frame = parse_frame(rom, address)
            key = f"actor{actor}_{group}"
            frames[key] = frame
            frame_addresses[key] = address

    emitted_records = bytearray()
    frame_offsets = {}
    for key, frame in frames.items():
        frame_offsets[key] = len(emitted_records) // 4
        for tile, attr, x, y in frame["records"]:
            gb_tile = allocator.add(remap_tile(rom.chr_tile(CHR_SPRITE_4K_BANK, tile), None), player=True)
            emitted_records += bytes((gb_tile, attr, x & 0xFF, y))

    projectile = {}
    for char_index, name in enumerate(CHARACTERS):
        projectile[name] = [
            allocator.add(remap_tile(rom.chr_tile(CHR_SPRITE_4K_BANK, tile), None), player=True)
            for tile in PROJECTILE_TILES[char_index]
        ]

    jump_tables = {
        "normal_vertical": rom.read(3, NORMAL_VERTICAL_PTR, VERTICAL_LENGTHS[0]),
        "high_vertical": [rom.read(3 if ptr < 0xC000 else 7, ptr, VERTICAL_LENGTHS[i])
                          for i, ptr in enumerate(HIGH_VERTICAL_PTRS[:4])],
        "directional": [rom.read(7, ptr, DIRECTION_LENGTHS[i])
                        for i, ptr in enumerate(DIRECTION_PTRS[:4])],
    }
    return frames, frame_addresses, frame_offsets, bytes(emitted_records), projectile, jump_tables


def gb_tile_rows(tile: bytes) -> List[List[int]]:
    assert len(tile) == 16
    return [[
        ((tile[2 * y] >> (7 - x)) & 1) | (((tile[2 * y + 1] >> (7 - x)) & 1) << 1)
        for x in range(8)
    ] for y in range(8)]


def render_preview(path: Path, tile_data: Sequence[bytes], tilemap: bytes, width: int, height: int):
    image = Image.new("RGB", (width * 8, height * 8))
    for y in range(height):
        for x in range(width):
            tile = tile_data[tilemap[y * width + x]]
            rows = gb_tile_rows(tile)
            for py in range(8):
                for px in range(8):
                    image.putpixel((x * 8 + px, y * 8 + py), GB_SHADES[rows[py][px]])
    image.save(path)


def main():
    rom = Rom(ROM_PATH)
    allocator = TileAllocator(parse_legacy_tiles())
    pointers, screens, collision, world_map, variants = extract_stage(rom, allocator)
    bg_new_count = allocator.bg_new_count
    frames, frame_addresses, frame_offsets, records, projectile, jumps = extract_players(rom, allocator)
    player_base = CURRENT_BG_TILE_COUNT + bg_new_count

    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    render_preview(PREVIEW_DIR / "action_stage_first2.png", allocator.tiles, world_map[:64 * 14], 64, 14)
    render_preview(PREVIEW_DIR / "action_stage_full.png", allocator.tiles, world_map, SCREEN_COUNT * 32, 14)

    lines = [
        "/* Auto-generated by tools/extract_action_data.py; do not edit. */",
        f"/* Source ROM SHA-1: {rom.sha1} */",
        "#include <gb/gb.h>",
        "#include <stdint.h>",
        '#include "action_data.h"',
        "#pragma bank 7",
        "",
        f"const uint8_t action_collision[{len(collision)}] = {{",
        c_bytes(collision), "};",
        f"const uint8_t action_world_map[{len(world_map)}] = {{",
        c_bytes(world_map), "};",
        f"const uint8_t action_bg_tiles[{len(allocator.new_bg)}] = {{",
        c_bytes(allocator.new_bg), "};",
        f"const uint8_t action_player_tiles[{len(allocator.new_player)}] = {{",
        c_bytes(allocator.new_player), "};",
        f"const uint8_t action_frame_records[{len(records)}] = {{",
        c_bytes(records), "};",
        "",
        "const uint8_t action_vertical_lengths[4] = {0x3C,0x32,0x28,0x28};",
        "const uint8_t action_direction_lengths[4] = {0x36,0x28,0x2C,0x2C};",
        f"const uint8_t action_normal_vertical[{len(jumps['normal_vertical'])}] = {{",
        c_bytes(jumps["normal_vertical"]), "};",
    ]
    for i, data in enumerate(jumps["high_vertical"]):
        lines += [f"const uint8_t action_high_vertical_{i}[{len(data)}] = {{", c_bytes(data), "};"]
    for i, data in enumerate(jumps["directional"]):
        lines += [f"const uint8_t action_directional_{i}[{len(data)}] = {{", c_bytes(data), "};"]
    lines += [
        "const uint8_t * const action_high_vertical[4] = {action_high_vertical_0,action_high_vertical_1,action_high_vertical_2,action_high_vertical_3};",
        "const uint8_t * const action_directional[4] = {action_directional_0,action_directional_1,action_directional_2,action_directional_3};",
        "",
    ]
    for name in CHARACTERS:
        for group in FRAME_GROUPS:
            key = f"{name}_{group}"
            lines.append(f"const ActionFrame action_{key} = {{{frame_offsets[key]},{frames[key]['count']}}};")
        lines.append("")
    for actor in ENEMY_ACTORS:
        for group in FRAME_GROUPS:
            key = f"actor{actor}_{group}"
            lines.append(f"const ActionFrame action_{key} = {{{frame_offsets[key]},{frames[key]['count']}}};")
        lines.append("")
    for name in CHARACTERS:
        lines.append(f"const uint8_t action_{name}_projectile[2] = {{{projectile[name][0]},{projectile[name][1]}}};")
    lines.append("const ActionFrame * const action_player_frames[4][10] = {")
    for name in CHARACTERS:
        refs = ",".join(f"&action_{name}_{group}" for group in FRAME_GROUPS)
        lines.append(f"  {{{refs}}},")
    lines.append("};")
    lines.append("const ActionFrame * const action_enemy_frames[2][10] = {")
    for actor in ENEMY_ACTORS:
        refs = ",".join(f"&action_actor{actor}_{group}" for group in FRAME_GROUPS)
        lines.append(f"  {{{refs}}},")
    lines.append("};")
    lines.append("const uint8_t * const action_projectiles[4] = {action_seiya_projectile,action_shiryu_projectile,action_hyoga_projectile,action_shun_projectile};")
    lines += [
        "",
        "void action_load_vram(uint8_t char_id) BANKED {",
        f"  set_bkg_data({CURRENT_BG_TILE_COUNT}, {bg_new_count}, action_bg_tiles);",
        f"  set_sprite_data({player_base}, {allocator.player_new_count}, action_player_tiles);",
        "  (void)char_id;",
        "}",
        "",
    ]
    OUT_C.write_text("\n".join(lines))

    header = f"""#ifndef ACTION_DATA_H
#define ACTION_DATA_H
#include <gb/gb.h>
#include <stdint.h>

#define ACTION_STAGE_ID {STAGE_ID}
#define ACTION_SCREEN_COUNT {SCREEN_COUNT}
#define ACTION_WORLD_TILE_WIDTH {SCREEN_COUNT * 32}
#define ACTION_WORLD_TILE_ROWS {DISPLAY_TILE_ROWS}
#define ACTION_WORLD_PIXEL_WIDTH {SCREEN_COUNT * 256}
#define ACTION_BG_BASE {CURRENT_BG_TILE_COUNT}
#define ACTION_BG_NEW_COUNT {bg_new_count}
#define ACTION_PLAYER_BASE {player_base}
#define ACTION_PLAYER_NEW_COUNT {allocator.player_new_count}
#define ACTION_FRAME_RECORD_SIZE 4
#define ACTION_FRAME_IDLE 0
#define ACTION_FRAME_WALK0 1
#define ACTION_FRAME_WALK1 2
#define ACTION_FRAME_WALK2 3
#define ACTION_FRAME_WALK3 4
#define ACTION_FRAME_CROUCH 5
#define ACTION_FRAME_JUMP 6
#define ACTION_FRAME_ATTACK_STAND 7
#define ACTION_FRAME_ATTACK_CROUCH 8
#define ACTION_FRAME_ATTACK_JUMP 9

typedef struct {{
    uint16_t record_offset;
    uint8_t count;
}} ActionFrame;

extern const uint8_t action_collision[{len(collision)}];
extern const uint8_t action_world_map[{len(world_map)}];
extern const uint8_t action_bg_tiles[{len(allocator.new_bg)}];
extern const uint8_t action_player_tiles[{len(allocator.new_player)}];
extern const uint8_t action_frame_records[{len(records)}];
extern const uint8_t action_vertical_lengths[4];
extern const uint8_t action_direction_lengths[4];
extern const uint8_t action_normal_vertical[{len(jumps['normal_vertical'])}];
extern const uint8_t * const action_high_vertical[4];
extern const uint8_t * const action_directional[4];
extern const ActionFrame * const action_player_frames[4][10];
extern const ActionFrame * const action_enemy_frames[2][10];
extern const uint8_t * const action_projectiles[4];
"""
    for name in CHARACTERS:
        for group in FRAME_GROUPS:
            header += f"extern const ActionFrame action_{name}_{group};\n"
        header += f"extern const uint8_t action_{name}_projectile[2];\n"
    for actor in ENEMY_ACTORS:
        for group in FRAME_GROUPS:
            header += f"extern const ActionFrame action_actor{actor}_{group};\n"
    header += "\nvoid action_load_vram(uint8_t char_id) BANKED;\n#endif\n"
    OUT_H.write_text(header)

    provenance = {
        "rom_sha1": rom.sha1,
        "stage_id": STAGE_ID,
        "stage_root": f"{STAGE_ROOT:04X}",
        "screen_pointers_prg_bank2": [f"{p:04X}" for p in pointers],
        "screen_bytes": SCREEN_SIZE,
        "collision_bytes_per_screen": 176,
        "display_original_tile_rows": [DISPLAY_TILE_ROW0, DISPLAY_TILE_ROW0 + DISPLAY_TILE_ROWS - 1],
        "chr_4k_bank": CHR_4K_BANK,
        "chr_sprite_4k_bank": CHR_SPRITE_4K_BANK,
        "frame_source_addresses_prg_bank3": {k: f"{v:04X}" for k, v in frame_addresses.items()},
        "jump_tables": {
            "normal_vertical": "bank3:BF49",
            "high_vertical": [f"{p:04X}" for p in HIGH_VERTICAL_PTRS[:4]],
            "directional": [f"{p:04X}" for p in DIRECTION_PTRS[:4]],
        },
        "vram": {
            "legacy_tiles": CURRENT_BG_TILE_COUNT,
            "new_background_tiles": bg_new_count,
            "player_base": player_base,
            "new_player_tiles": allocator.player_new_count,
            "total_allocated": len(allocator.tiles),
            "background_source_tiles": len(variants),
            "background_palette_policy": "first-appearance NES palette per source tile",
        },
    }
    OUT_JSON.write_text(json.dumps(provenance, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {OUT_C.name}/{OUT_H.name}: {len(collision)} collision bytes, "
          f"{len(world_map)} map tiles, {len(frames)} player frames")
    print(f"VRAM: {len(allocator.tiles)}/256 tiles ({bg_new_count} BG + "
          f"{allocator.player_new_count} player new, player base {player_base})")


if __name__ == "__main__":
    main()
