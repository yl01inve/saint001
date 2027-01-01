#!/usr/bin/env python3
"""
Extract field/stage data tables from NES PRG banks 4,5 (and fixed bank 7)
for faithful Game Boy port.  Based on MMC1-aware disassembly offsets.
"""

import struct
import sys

def read_rom(path):
    raw = open(path, "rb").read()
    prg = raw[16:16 + raw[4]*16384]
    return prg


def get_bank(prg, bank_idx, last):
    """Return 16 KiB bank (0..last-1 switchable, last fixed)."""
    return prg[bank_idx*16384:(bank_idx+1)*16384]


def dump_table(name, buf, base, off, entry_sz, count, fmt):
    print(f"\n; {name} @ ${base+off:04X}  {count} entries x {entry_sz} bytes")
    for i in range(count):
        e = buf[off + i*entry_sz : off + (i+1)*entry_sz]
        if len(e) < entry_sz: break
        vals = struct.unpack(fmt, e)
        print(f"  entry {i:2d}: " + ", ".join(f"${v:04X}" if v > 0xFF else f"${v:02X}" for v in vals))


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else "聖鬥士星矢.nes"
    prg = read_rom(path)
    last = raw[4] - 1  # 7

    # Bank 4: battle background/animation data & per-stage tables
    # Large structured arrays at offsets +1F87, +2305, +26A7, +2774, +2FA5, +3BF9, +3C60
    # 46-72 records each, 4-byte entries
    b4 = get_bank(prg, 4, last)
    print("=== PRG Bank 4 (stage/battle tables) ===")
    for off, name, cnt in [
        (0x1F87, "table_1F87", 72),
        (0x2305, "table_2305", 46),
        (0x26A7, "table_26A7", 46),
        (0x2774, "table_2774", 46),
        (0x2FA5, "table_2FA5", 46),
        (0x3BF9, "table_3BF9", 46),
        (0x3C60, "table_3C60", 46),
    ]:
        dump_table(name, b4, 0x8000, off, 4, cnt, "<HH")

    # Bank 5: similar large tables + four 91-entry blocks at +104D, +1104, +11BB, +1272
    b5 = get_bank(prg, 5, last)
    print("\n=== PRG Bank 5 (character-specific tables?) ===")
    for off, name, cnt in [
        (0x104D, "char_table_0", 91),
        (0x1104, "char_table_1", 91),
        (0x11BB, "char_table_2", 91),
        (0x1272, "char_table_3", 91),
        (0x3BF9, "table_3BF9_b5", 46),
        (0x3C60, "table_3C60_b5", 46),
    ]:
        dump_table(name, b5, 0x8000, off, 4, cnt, "<HH")

    # Bank 6: stage-specific sprite/palette/background data
    # Repetitive tilemap-like blocks at +207B, +210B, +219C (71 entries each), 60-entry at +26DF
    b6 = get_bank(prg, 6, last)
    print("\n=== PRG Bank 6 (stage sprite/palette) ===")
    for off, name, cnt in [
        (0x207B, "stage_block_0", 71),
        (0x210B, "stage_block_1", 71),
        (0x219C, "stage_block_2", 71),
        (0x26DF, "stage_block_3", 60),
    ]:
        dump_table(name, b6, 0x8000, off, 4, cnt, "<HH")

    # Fixed bank 7: key tables
    b7 = get_bank(prg, last, last)
    print("\n=== PRG Bank 7 (fixed kernel tables) ===")
    # CHR bank lookup tables
    dump_table("chr_bank_tbl_1", b7, 0xC000, 0x0ABD, 1, 14, "<B")   # $CABD 14 bytes
    dump_table("chr_bank_tbl_2", b7, 0xC000, 0x0ACF, 1, 16, "<B")   # $CACF 16 bytes
    # 12-byte palette/name tables for 4 chars
    dump_table("char_pal_1", b7, 0xC000, 0x1717, 1, 12, "<B")       # $D717
    dump_table("char_pal_2", b7, 0xC000, 0x1723, 1, 12, "<B")       # $D723
    # 64-byte attribute tables
    dump_table("attr_tbl_1", b7, 0xC000, 0x16D4, 1, 64, "<B")       # $D6D4
    dump_table("attr_tbl_2", b7, 0xC000, 0x14C7, 1, 64, "<B")       # $D4C7
    # Dialogue pointer table at $CBD8 (5 pointers)
    dump_table("dlg_ptr_tbl", b7, 0xC000, 0x0BD8, 2, 5, "<H")
    # 5 text blocks at $CBE2,$CBF7,$CC0C,$CC21,$CC36
    for i, off in enumerate([0x0BE2, 0x0BF7, 0x0C0C, 0x0C21, 0x0C36]):
        # read until $FF
        data = b7[off:off+64]
        end = data.find(0xFF)
        txt = data[:end+1] if end >= 0 else data[:64]
        print(f"\n; dlg_block_{i} @ ${0xC000+off:04X} len={len(txt)}: {txt.hex()}")

    # Stage progression thresholds: $C588 ($08,$10,$60), $C5A8 ($60), $C31E ($60), $C92D ($4E), $C54B ($72)
    for addr, name in [(0x1588,"thresh_C588"),(0x15A8,"thresh_C5A8"),(0x131E,"thresh_C31E"),
                        (0x192D,"thresh_C92D"),(0x154B,"thresh_C54B")]:
        val = b7[addr]
        print(f"\n; {name} @ ${0xC000+addr:04X} = ${val:02X}")


if __name__ == "__main__":
    raw = open(sys.argv[1] if len(sys.argv)>1 else "聖鬥士星矢.nes","rb").read()
    main()
