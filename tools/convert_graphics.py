#!/usr/bin/env python3
"""
Graphics Converter: NES CHR -> Game Boy 2bpp
Converts Saint Seiya NES graphics for Game Boy port
"""

import sys
import os
from pathlib import Path

# DMG Palette (4 shades of gray)
DMG_PALETTE = [
    (255, 255, 255),  # White (0)
    (170, 170, 170),  # Light gray (1)
    (85, 85, 85),     # Dark gray (2)
    (0, 0, 0),        # Black (3)
]

def nes_chr_to_gb_2bpp(chr_data, tile_idx):
    """Convert single NES tile (16 bytes) to Game Boy 2bpp (16 bytes)"""
    offset = tile_idx * 16
    if offset + 16 > len(chr_data):
        return None

    tile_data = chr_data[offset:offset+16]

    # NES: 8 bytes bitplane 0, 8 bytes bitplane 1
    # GB:  interleaved (bp0_row0, bp1_row0, bp0_row1, bp1_row1, ...)
    gb_tile = bytearray(16)
    for row in range(8):
        bp0 = tile_data[row]
        bp1 = tile_data[row + 8]
        gb_tile[row * 2] = bp0
        gb_tile[row * 2 + 1] = bp1

    return bytes(gb_tile)

def gb_2bpp_to_png(tile_data, width=8, height=8):
    """Convert GB 2bpp tile data to PNG bytes"""
    try:
        from PIL import Image
    except ImportError:
        return None

    img = Image.new('RGB', (width, height))
    pixels = img.load()

    for row in range(height):
        bp0 = tile_data[row * 2]
        bp1 = tile_data[row * 2 + 1]
        for col in range(width):
            bit = 7 - col
            color_idx = ((bp1 >> bit) & 1) << 1 | ((bp0 >> bit) & 1)
            pixels[col, row] = DMG_PALETTE[color_idx]

    return img

def extract_sprites(chr_data, start_tile, count, output_dir):
    """Extract sprite tiles and create assembly include file"""
    os.makedirs(output_dir, exist_ok=True)

    asm_lines = []
    asm_lines.append(";==============================================================================")
    asm_lines.append(f"; Extracted Sprites: {count} tiles starting from tile {start_tile}")
    asm_lines.append(";==============================================================================")
    asm_lines.append("")

    for i in range(count):
        tile_idx = start_tile + i
        gb_tile = nes_chr_to_gb_2bpp(chr_data, tile_idx)
        if gb_tile is None:
            continue

        # Save raw 2bpp
        tile_file = os.path.join(output_dir, f"sprite_{tile_idx:04d}.2bpp")
        with open(tile_file, 'wb') as f:
            f.write(gb_tile)

        # Save PNG preview
        img = gb_2bpp_to_png(gb_tile)
        if img:
            png_file = os.path.join(output_dir, f"sprite_{tile_idx:04d}.png")
            img.save(png_file)

        # Add to assembly
        asm_lines.append(f"SECTION \"Sprite_{tile_idx:04d}\", ROMX")
        asm_lines.append(f"Sprite_{tile_idx:04d}::")
        for row in range(8):
            bp0 = gb_tile[row * 2]
            bp1 = gb_tile[row * 2 + 1]
            asm_lines.append(f"    DB ${bp0:02X}, ${bp1:02X}")
        asm_lines.append("")

    asm_file = os.path.join(output_dir, "sprites.asm")
    with open(asm_file, 'w') as f:
        f.write("\n".join(asm_lines))

    print(f"Extracted {count} sprites to {output_dir}")
    return asm_file

def extract_background_tiles(chr_data, start_tile, count, output_dir):
    """Extract background tiles"""
    os.makedirs(output_dir, exist_ok=True)

    asm_lines = []
    asm_lines.append(";==============================================================================")
    asm_lines.append(f"; Extracted Background Tiles: {count} tiles starting from tile {start_tile}")
    asm_lines.append(";==============================================================================")
    asm_lines.append("")

    for i in range(count):
        tile_idx = start_tile + i
        gb_tile = nes_chr_to_gb_2bpp(chr_data, tile_idx)
        if gb_tile is None:
            continue

        tile_file = os.path.join(output_dir, f"bg_{tile_idx:04d}.2bpp")
        with open(tile_file, 'wb') as f:
            f.write(gb_tile)

        img = gb_2bpp_to_png(gb_tile)
        if img:
            png_file = os.path.join(output_dir, f"bg_{tile_idx:04d}.png")
            img.save(png_file)

        asm_lines.append(f"SECTION \"BG_{tile_idx:04d}\", ROMX")
        asm_lines.append(f"BG_{tile_idx:04d}::")
        for row in range(8):
            bp0 = gb_tile[row * 2]
            bp1 = gb_tile[row * 2 + 1]
            asm_lines.append(f"    DB ${bp0:02X}, ${bp1:02X}")
        asm_lines.append("")

    asm_file = os.path.join(output_dir, "background.asm")
    with open(asm_file, 'w') as f:
        f.write("\n".join(asm_lines))

    print(f"Extracted {count} background tiles to {output_dir}")
    return asm_file

def create_tileset_atlas(chr_data, output_path, tiles_per_row=16, max_tiles=256):
    """Create a tileset atlas image for reference"""
    try:
        from PIL import Image
    except ImportError:
        print("PIL not available")
        return

    num_tiles = min(max_tiles, len(chr_data) // 16)
    rows = (num_tiles + tiles_per_row - 1) // tiles_per_row

    atlas = Image.new('RGB', (tiles_per_row * 8, rows * 8))

    for tile_idx in range(num_tiles):
        gb_tile = nes_chr_to_gb_2bpp(chr_data, tile_idx)
        if gb_tile is None:
            continue

        tx = (tile_idx % tiles_per_row) * 8
        ty = (tile_idx // tiles_per_row) * 8

        for row in range(8):
            bp0 = gb_tile[row * 2]
            bp1 = gb_tile[row * 2 + 1]
            for col in range(8):
                bit = 7 - col
                color_idx = ((bp1 >> bit) & 1) << 1 | ((bp0 >> bit) & 1)
                atlas.putpixel((tx + col, ty + row), DMG_PALETTE[color_idx])

    atlas.save(output_path)
    print(f"Tileset atlas saved to {output_path}")

def main():
    if len(sys.argv) < 3:
        print("Usage: python3 convert_graphics.py <chr_rom> <output_dir> [options]")
        print("Options:")
        print("  --sprites <start> <count>    Extract sprite tiles")
        print("  --bg <start> <count>         Extract background tiles")
        print("  --atlas <output.png>         Create tileset atlas")
        print("  --all                        Extract all tiles")
        sys.exit(1)

    chr_path = sys.argv[1]
    output_dir = sys.argv[2]

    with open(chr_path, 'rb') as f:
        chr_data = f.read()

    print(f"CHR ROM: {len(chr_data)} bytes, {len(chr_data)//16} tiles")

    if '--all' in sys.argv:
        # Extract everything
        extract_sprites(chr_data, 0, 128, os.path.join(output_dir, "sprites"))
        extract_background_tiles(chr_data, 128, 128, os.path.join(output_dir, "background"))
        create_tileset_atlas(chr_data, os.path.join(output_dir, "tileset_atlas.png"))

    if '--sprites' in sys.argv:
        idx = sys.argv.index('--sprites')
        start = int(sys.argv[idx + 1])
        count = int(sys.argv[idx + 2])
        extract_sprites(chr_data, start, count, os.path.join(output_dir, "sprites"))

    if '--bg' in sys.argv:
        idx = sys.argv.index('--bg')
        start = int(sys.argv[idx + 1])
        count = int(sys.argv[idx + 2])
        extract_background_tiles(chr_data, start, count, os.path.join(output_dir, "background"))

    if '--atlas' in sys.argv:
        idx = sys.argv.index('--atlas')
        atlas_path = sys.argv[idx + 1]
        create_tileset_atlas(chr_data, atlas_path)

if __name__ == '__main__':
    main()
