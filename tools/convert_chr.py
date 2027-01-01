#!/usr/bin/env python3
"""
Lossless NES CHR -> Game Boy 2bpp tile converter for a faithful 1:1 DMG-01 port.

NES stores an 8x8 2bpp tile as 8 bytes of plane 0 followed by 8 bytes of
plane 1.  Game Boy stores the same bitplanes interleaved row by row:
    gb[2*y]   = nes_plane0[y]
    gb[2*y+1] = nes_plane1[y]
Pixel bit values (0..3) are preserved exactly; only grayscale palette mapping
and 256-tile-per-screen budget are handled later at render time.

All 16 x 8 KiB CHR banks of 聖鬥士星矢.nes are converted (8192 tiles, 128 KiB).
Output:
    src/data/chr_gb.bin        raw 128 KiB GB 2bpp, organised as 16 x 8 KiB banks
    src/gen/chr_banks.c        MBC5 banked loaders (8 KiB VRAM loads)
    src/gen/chr_banks.h        declarations / bank constants
    assets/preview/chr_banks.png  contact sheet of all 16 CHR banks
"""

import os
import sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROM = os.path.join(ROOT, '聖鬥士星矢.nes')
CHR_BANKS = 16
BANK_SIZE = 8192
TILE_SIZE = 16
GB_SHADES = [(255, 255, 255), (170, 170, 170), (85, 85, 85), (0, 0, 0)]


def nes_tile_to_gb(tile):
    """Interleave NES planar bytes into GB row-interleaved 2bpp."""
    assert len(tile) == TILE_SIZE
    out = bytearray(TILE_SIZE)
    for y in range(8):
        out[2 * y] = tile[y]
        out[2 * y + 1] = tile[8 + y]
    return bytes(out)


def gb_tile_to_pil(tile, palette=GB_SHADES):
    im = Image.new('RGB', (8, 8))
    px = im.load()
    for y in range(8):
        lo, hi = tile[2 * y], tile[2 * y + 1]
        for x in range(8):
            c = ((lo >> (7 - x)) & 1) | (((hi >> (7 - x)) & 1) << 1)
            px[x, y] = palette[c]
    return im


def convert():
    raw = open(ROM, 'rb').read()
    assert raw[:4] == b'NES\x1a'
    prg_size = raw[4] * 16384
    chr_rom = raw[16 + prg_size:16 + prg_size + CHR_BANKS * BANK_SIZE]
    assert len(chr_rom) == CHR_BANKS * BANK_SIZE, 'unexpected CHR ROM size'

    out = bytearray()
    for bank in range(CHR_BANKS):
        src = chr_rom[bank * BANK_SIZE:(bank + 1) * BANK_SIZE]
        assert len(src) == BANK_SIZE
        for off in range(0, BANK_SIZE, TILE_SIZE):
            out += nes_tile_to_gb(src[off:off + TILE_SIZE])

    data_dir = os.path.join(ROOT, 'src', 'data')
    gen_dir = os.path.join(ROOT, 'src', 'gen')
    prev_dir = os.path.join(ROOT, 'assets', 'preview')
    for d in (data_dir, gen_dir, prev_dir):
        os.makedirs(d, exist_ok=True)

    bin_path = os.path.join(data_dir, 'chr_gb.bin')
    with open(bin_path, 'wb') as f:
        f.write(out)

    # MBC5 banked C loader: copies one 8 KiB CHR bank into VRAM $8000-$9FFF.
    # GBDK set_bkg_data takes up to 256 tiles; two 128-tile halves per 8 KiB bank.
    with open(os.path.join(gen_dir, 'chr_banks.h'), 'w') as f:
        f.write('#ifndef CHR_BANKS_H\n#define CHR_BANKS_H\n#include <stdint.h>\n')
        f.write('#define CHR_GB_BANKS %d\n' % CHR_BANKS)
        f.write('void chr_load_bank(uint8_t bank, uint8_t vram_bank) BANKED;\n')
        f.write('#endif\n')
    with open(os.path.join(gen_dir, 'chr_banks.c'), 'w') as f:
        f.write('#include <gb/gb.h>\n#include <stdint.h>\n#include "chr_banks.h"\n')
        f.write('#pragma bank 15\n\n')
        f.write('/* 128 KiB GB 2bpp CHR, 16 x 8 KiB banks (lossless from NES CHR). */\n')
        f.write('static const uint8_t chr_gb[%d] = {\n' % (CHR_BANKS * BANK_SIZE))
        for i in range(0, len(out), 16):
            f.write('  ' + ','.join(str(b) for b in out[i:i + 16]) + ',\n')
        f.write('};\n\n')
        f.write('void chr_load_bank(uint8_t bank, uint8_t vram_bank) BANKED {\n')
        f.write('  VBK_REG = vram_bank;\n')
        f.write('  set_bkg_data(0, 128, chr_gb + ((uint16_t)bank << 13));\n')
        f.write('  set_bkg_data(128, 128, chr_gb + ((uint16_t)bank << 13) + 2048);\n')
        f.write('  VBK_REG = 0;\n')
        f.write('}\n')

    # Contact sheet: 16 banks side by side, 32x16 tiles each (512 tiles/bank)
    sheet = Image.new('RGB', (CHR_BANKS * 256, 128), (40, 40, 40))
    for bank in range(CHR_BANKS):
        for t in range(BANK_SIZE // TILE_SIZE):
            gb = out[bank * BANK_SIZE + t * TILE_SIZE: bank * BANK_SIZE + (t + 1) * TILE_SIZE]
            sheet.paste(gb_tile_to_pil(gb), (bank * 256 + (t % 32) * 8, (t // 32) * 8))
    sheet.save(os.path.join(prev_dir, 'chr_banks.png'))
    print('converted %d CHR banks -> %s (%d bytes) + C loader + contact sheet'
          % (CHR_BANKS, bin_path, len(out)))


if __name__ == '__main__':
    convert()
