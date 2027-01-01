#!/usr/bin/env python3
"""
NES CHR ROM Extractor for Saint Seiya Game Boy Port
Extracts 8x8 tiles from NES CHR ROM and converts to Game Boy 2bpp format
"""

import sys
import os
from pathlib import Path

def extract_chr_tiles(chr_path, output_dir, max_tiles=None):
    """Extract tiles from NES CHR ROM"""
    with open(chr_path, 'rb') as f:
        chr_data = f.read()

    print(f"CHR ROM size: {len(chr_data)} bytes")
    print(f"Number of 8KB banks: {len(chr_data) // 8192}")

    num_tiles = len(chr_data) // 16
    if max_tiles:
        num_tiles = min(num_tiles, max_tiles)

    print(f"Total tiles available: {num_tiles}")

    os.makedirs(output_dir, exist_ok=True)

    # NES tiles are 16 bytes each (8x8, 2bpp = 8 bytes per bitplane)
    # Game Boy tiles are also 16 bytes (8x8, 2bpp)
    # But bitplane order is different!

    for tile_idx in range(num_tiles):
        offset = tile_idx * 16
        tile_data = chr_data[offset:offset+16]

        if len(tile_data) < 16:
            break

        # NES format: 8 bytes bitplane 0, 8 bytes bitplane 1
        # Game Boy format: interleaved (bitplane 0 byte 0, bitplane 1 byte 0, ...)
        gb_tile = bytearray(16)
        for row in range(8):
            bp0 = tile_data[row]
            bp1 = tile_data[row + 8]
            gb_tile[row * 2] = bp0
            gb_tile[row * 2 + 1] = bp1

        # Save as raw 2bpp
        tile_file = os.path.join(output_dir, f"tile_{tile_idx:04d}.2bpp")
        with open(tile_file, 'wb') as f:
            f.write(gb_tile)

        # Also save as PNG for preview
        save_tile_png(gb_tile, os.path.join(output_dir, f"tile_{tile_idx:04d}.png"))

    print(f"Extracted {num_tiles} tiles to {output_dir}")

def save_tile_png(tile_data, png_path):
    """Save a single 8x8 2bpp tile as PNG"""
    try:
        from PIL import Image
    except ImportError:
        return  # Skip PNG if PIL not available

    # DMG palette (4 shades of gray)
    palette = [
        (255, 255, 255),  # White
        (170, 170, 170),  # Light gray
        (85, 85, 85),     # Dark gray
        (0, 0, 0),        # Black
    ]

    img = Image.new('RGB', (8, 8))
    pixels = img.load()

    for row in range(8):
        bp0 = tile_data[row * 2]
        bp1 = tile_data[row * 2 + 1]
        for col in range(8):
            bit = 7 - col
            color_idx = ((bp1 >> bit) & 1) << 1 | ((bp0 >> bit) & 1)
            pixels[col, row] = palette[color_idx]

    img.save(png_path)

def create_tileset_image(chr_path, output_path, tiles_per_row=16):
    """Create a tileset preview image"""
    try:
        from PIL import Image
    except ImportError:
        print("PIL not available, skipping tileset image")
        return

    with open(chr_path, 'rb') as f:
        chr_data = f.read()

    num_tiles = len(chr_data) // 16
    rows = (num_tiles + tiles_per_row - 1) // tiles_per_row

    img = Image.new('RGB', (tiles_per_row * 8, rows * 8))
    palette = [
        (255, 255, 255), (170, 170, 170), (85, 85, 85), (0, 0, 0)
    ]

    for tile_idx in range(num_tiles):
        offset = tile_idx * 16
        tile_data = chr_data[offset:offset+16]

        tx = (tile_idx % tiles_per_row) * 8
        ty = (tile_idx // tiles_per_row) * 8

        for row in range(8):
            bp0 = tile_data[row]
            bp1 = tile_data[row + 8]
            for col in range(8):
                bit = 7 - col
                color_idx = ((bp1 >> bit) & 1) << 1 | ((bp0 >> bit) & 1)
                img.putpixel((tx + col, ty + row), palette[color_idx])

    img.save(output_path)
    print(f"Tileset preview saved to {output_path}")

def main():
    if len(sys.argv) < 3:
        print("Usage: python3 extract_chr.py <chr_rom> <output_dir> [max_tiles]")
        print("       python3 extract_chr.py <chr_rom> --tileset <output.png>")
        sys.exit(1)

    chr_path = sys.argv[1]

    if sys.argv[2] == '--tileset':
        output_path = sys.argv[3]
        create_tileset_image(chr_path, output_path)
    else:
        output_dir = sys.argv[2]
        max_tiles = int(sys.argv[3]) if len(sys.argv) > 3 else None
        extract_chr_tiles(chr_path, output_dir, max_tiles)

if __name__ == '__main__':
    main()
