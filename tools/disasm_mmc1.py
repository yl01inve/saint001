#!/usr/bin/env python3
"""
MMC1 (mapper 1) bank-aware 6502 disassembler for
Saint Seiya: Ougon Densetsu Kanketsu Hen (NES, 1988).

The old tools/disasm_nes.py / prg_disasm.asm used a naive linear sweep from
$8000 of each physical bank, and disasm_full.asm started at $C100 instead of
the real RESET vector ($C103).  This tool models the actual MMC1 16 KiB banking:

  $8000-$BFFF : switchable 16 KiB PRG bank (MMC1 PRG bank register, $E000)
  $C000-$FFFF : fixed last PRG bank (bank 7 for 8 x 16 KiB)

It follows the reset/NMI/IRQ vectors and recursive descent through JMP/JSR/
branch instructions, so code and data tables are separated instead of being
swept together.  Output is per-bank annotated assembly with a bank map.

Usage:
    python3 tools/disasm_mmc1.py [path/to/rom.nes] [-o docs/reverse]
"""

import argparse
import os
import struct
import sys

# 6502 opcode table: mnemonic, addressing mode, length, cycles
OP = {
    0x00: ("BRK", "impl", 1), 0x01: ("ORA", "indx", 2), 0x05: ("ORA", "zp", 2),
    0x06: ("ASL", "zp", 2),   0x08: ("PHP", "impl", 1), 0x09: ("ORA", "imm", 2),
    0x0A: ("ASL", "acc", 1),  0x0D: ("ORA", "abs", 3),  0x0E: ("ASL", "abs", 3),
    0x10: ("BPL", "rel", 2),  0x11: ("ORA", "indy", 2), 0x15: ("ORA", "zpx", 2),
    0x16: ("ASL", "zpx", 2),  0x18: ("CLC", "impl", 1), 0x19: ("ORA", "absy", 3),
    0x1D: ("ORA", "absx", 3), 0x1E: ("ASL", "absx", 3), 0x20: ("JSR", "abs", 3),
    0x21: ("AND", "indx", 2), 0x24: ("BIT", "zp", 2),   0x25: ("AND", "zp", 2),
    0x26: ("ROL", "zp", 2),   0x28: ("PLP", "impl", 1), 0x29: ("AND", "imm", 2),
    0x2A: ("ROL", "acc", 1),  0x2C: ("BIT", "abs", 3),  0x2D: ("AND", "abs", 3),
    0x2E: ("ROL", "abs", 3),  0x30: ("BMI", "rel", 2),  0x31: ("AND", "indy", 2),
    0x35: ("AND", "zpx", 2),  0x36: ("ROL", "zpx", 2),  0x38: ("SEC", "impl", 1),
    0x39: ("AND", "absy", 3), 0x3D: ("AND", "absx", 3), 0x3E: ("ROL", "absx", 3),
    0x40: ("RTI", "impl", 1), 0x41: ("EOR", "indx", 2), 0x45: ("EOR", "zp", 2),
    0x46: ("LSR", "zp", 2),   0x48: ("PHA", "impl", 1), 0x49: ("EOR", "imm", 2),
    0x4A: ("LSR", "acc", 1),  0x4C: ("JMP", "abs", 3),  0x4D: ("EOR", "abs", 3),
    0x4E: ("LSR", "abs", 3),  0x50: ("BVC", "rel", 2),  0x51: ("EOR", "indy", 2),
    0x55: ("EOR", "zpx", 2),  0x56: ("LSR", "zpx", 2),  0x58: ("CLI", "impl", 1),
    0x59: ("EOR", "absy", 3), 0x5D: ("EOR", "absx", 3), 0x5E: ("LSR", "absx", 3),
    0x60: ("RTS", "impl", 1), 0x61: ("ADC", "indx", 2), 0x65: ("ADC", "zp", 2),
    0x66: ("ROR", "zp", 2),   0x68: ("PLA", "impl", 1), 0x69: ("ADC", "imm", 2),
    0x6A: ("ROR", "acc", 1),  0x6C: ("JMP", "ind", 3),  0x6D: ("ADC", "abs", 3),
    0x6E: ("ROR", "abs", 3),  0x70: ("BVS", "rel", 2),  0x71: ("ADC", "indy", 2),
    0x75: ("ADC", "zpx", 2),  0x76: ("ROR", "zpx", 2),  0x78: ("SEI", "impl", 1),
    0x79: ("ADC", "absy", 3), 0x7D: ("ADC", "absx", 3), 0x7E: ("ROR", "absx", 3),
    0x81: ("STA", "indx", 2), 0x84: ("STY", "zp", 2),   0x85: ("STA", "zp", 2),
    0x86: ("STX", "zp", 2),   0x88: ("DEY", "impl", 1), 0x8A: ("TXA", "impl", 1),
    0x8C: ("STY", "abs", 3),  0x8D: ("STA", "abs", 3),  0x8E: ("STX", "abs", 3),
    0x90: ("BCC", "rel", 2),  0x91: ("STA", "indy", 2), 0x94: ("STY", "zpx", 2),
    0x95: ("STA", "zpx", 2),  0x96: ("STX", "zpy", 2),  0x98: ("TYA", "impl", 1),
    0x99: ("STA", "absy", 3), 0x9A: ("TXS", "impl", 1), 0x9D: ("STA", "absx", 3),
    0xA0: ("LDY", "imm", 2),  0xA1: ("LDA", "indx", 2), 0xA2: ("LDX", "imm", 2),
    0xA4: ("LDY", "zp", 2),   0xA5: ("LDA", "zp", 2),   0xA6: ("LDX", "zp", 2),
    0xA8: ("TAY", "impl", 1), 0xA9: ("LDA", "imm", 2),  0xAA: ("TAX", "impl", 1),
    0xAC: ("LDY", "abs", 3),  0xAD: ("LDA", "abs", 3),  0xAE: ("LDX", "abs", 3),
    0xB0: ("BCS", "rel", 2),  0xB1: ("LDA", "indy", 2), 0xB4: ("LDY", "zpx", 2),
    0xB5: ("LDA", "zpx", 2),  0xB6: ("LDX", "zpy", 2),  0xB8: ("CLV", "impl", 1),
    0xB9: ("LDA", "absy", 3), 0xBA: ("TSX", "impl", 1), 0xBC: ("LDY", "absx", 3),
    0xBD: ("LDA", "absx", 3), 0xBE: ("LDX", "absy", 3), 0xC0: ("CPY", "imm", 2),
    0xC1: ("CMP", "indx", 2), 0xC4: ("CPY", "zp", 2),   0xC5: ("CMP", "zp", 2),
    0xC6: ("DEC", "zp", 2),   0xC8: ("INY", "impl", 1), 0xC9: ("CMP", "imm", 2),
    0xCA: ("DEX", "impl", 1), 0xCC: ("CPY", "abs", 3),  0xCD: ("CMP", "abs", 3),
    0xCE: ("DEC", "abs", 3),  0xD0: ("BNE", "rel", 2),  0xD1: ("CMP", "indy", 2),
    0xD5: ("CMP", "zpx", 2),  0xD6: ("DEC", "zpx", 2),  0xD8: ("CLD", "impl", 1),
    0xD9: ("CMP", "absy", 3), 0xDD: ("CMP", "absx", 3), 0xDE: ("DEC", "absx", 3),
    0xE0: ("CPX", "imm", 2),  0xE1: ("SBC", "indx", 2), 0xE4: ("CPX", "zp", 2),
    0xE5: ("SBC", "zp", 2),   0xE6: ("INC", "zp", 2),   0xE8: ("INX", "impl", 1),
    0xE9: ("SBC", "imm", 2),  0xEA: ("NOP", "impl", 1), 0xEC: ("CPX", "abs", 3),
    0xED: ("SBC", "abs", 3),  0xEE: ("INC", "abs", 3),  0xF0: ("BEQ", "rel", 2),
    0xF1: ("SBC", "indy", 2), 0xF5: ("SBC", "zpx", 2),  0xF6: ("INC", "zpx", 2),
    0xF8: ("SED", "impl", 1), 0xF9: ("SBC", "absy", 3), 0xFD: ("SBC", "absx", 3),
    0xFE: ("INC", "absx", 3),
}

MMC1_REGS = {0x8000: "MMC1_SHIFT", 0x8888: "MMC1_SHIFT", 0x9000: "MMC1_SHIFT",
             0x9800: "MMC1_SHIFT", 0xA000: "MMC1_SHIFT", 0xA888: "MMC1_SHIFT",
             0xB000: "MMC1_SHIFT", 0xB888: "MMC1_SHIFT", 0xC000: "MMC1_SHIFT",
             0xC888: "MMC1_SHIFT", 0xE000: "MMC1_SHIFT", 0xE888: "MMC1_SHIFT"}
PPU_REGS = {0x2000: "PPUCTRL", 0x2001: "PPUMASK", 0x2002: "PPUSTATUS",
            0x2003: "OAMADDR", 0x2004: "OAMDATA", 0x2005: "PPUSCROLL",
            0x2006: "PPUADDR", 0x2007: "PPUDATA", 0x4014: "OAMDMA",
            0x4016: "JOY1", 0x4017: "JOY2"}


def fmt_operand(mode, data, pc, base):
    if mode == "impl":
        return ""
    if mode == "acc":
        return "A"
    if mode == "imm":
        return "#$%02X" % data[pc + 1]
    if mode == "rel":
        off = data[pc + 1]
        if off >= 0x80:
            off -= 0x100
        return "$%04X" % ((base + pc + 2 + off) & 0xFFFF)
    a = data[pc + 1] | (data[pc + 2] << 8) if mode in ("abs", "absx", "absy", "ind") else data[pc + 1]
    suffix = {"zp": "", "zpx": ",X", "zpy": ",Y", "abs": "", "absx": ",X",
              "absy": ",Y", "indx": ",X", "indy": ",Y", "ind": ""}[mode]
    if mode in ("zp", "zpx", "zpy", "indx", "indy"):
        opstr = "$%02X" % a
    else:
        opstr = "$%04X" % a
    annot = ""
    if a in PPU_REGS:
        annot = " ; " + PPU_REGS[a]
    if a in MMC1_REGS or (0x8000 <= a <= 0xFFFF and mode == "abs"):
        annot = " ; MMC1 bank register" if a in MMC1_REGS else ""
    return opstr + suffix + annot


def analyze(path):
    raw = open(path, "rb").read()
    if raw[:4] != b"NES\x1a":
        raise SystemExit("not an iNES ROM")
    prg_banks = raw[4]
    chr_banks = raw[5]
    mapper = (raw[6] >> 4) | (raw[7] & 0xF0)
    prg = raw[16:16 + prg_banks * 16384]
    chr_rom = raw[16 + prg_banks * 16384:16 + prg_banks * 16384 + chr_banks * 8192]
    last = prg_banks - 1
    vectors = prg[last * 16384 + 0x3FFA:last * 16384 + 0x4000]
    nmi, reset, irq = struct.unpack("<HHH", vectors)

    def addr_to_bank(addr):
        """Map a CPU address to (physical bank index, offset within bank) for the
        standard MMC1 fixed-last-bank configuration."""
        if addr >= 0xC000:
            return last, addr - 0xC000
        if addr >= 0x8000:
            return None, addr - 0x8000   # switchable bank (unknown statically)
        return None, None                # RAM / PPU / I/O

    # Recursive descent from every vector through every bank's $8000-$BFFF image.
    # Because MMC1 can swap the lower 16 KiB at runtime, code in switchable banks
    # is analyzed per physical bank starting from each bank's entry points.
    code = [bytearray(16384) for _ in range(prg_banks)]
    subs = [set() for _ in range(prg_banks)]
    work = []

    # Fixed bank: follow vectors + RTS/RTI/JMP/JSR targets inside $C000-$FFFF
    def queue_fixed(addr):
        if 0xC000 <= addr < 0x10000:
            off = addr - 0xC000
            if not code[last][off] and off <= 0x3FF9:
                work.append((last, off))

    for v in (nmi, reset, irq):
        queue_fixed(v)

    # Seed each switchable bank with its entry at $8000 (common MMC1 pattern:
    # fixed bank switches $8000 then JMPs there).  Also scan for JMP/JSR/branch
    # targets discovered while walking fixed-bank code.
    for b in range(last):
        work.append((b, 0))
        subs[b].add(0)

    while work:
        bank, off = work.pop()
        buf = prg[bank * 16384:(bank + 1) * 16384]
        while off <= 0x3FFF:
            if code[bank][off]:
                break
            opc = buf[off]
            info = OP.get(opc)
            if info is None:
                # illegal opcode / data: stop this stream
                break
            mnem, mode, length = info
            code[bank][off] = 1
            for k in range(1, length):
                if off + k < 16384:
                    code[bank][off + k] = 1
            # follow control flow
            if mnem in ("JMP", "JSR") and mode == "abs":
                tgt = buf[off + 1] | (buf[off + 2] << 8)
                if tgt >= 0xC000:
                    queue_fixed(tgt)
                    if mnem == "JSR":
                        work.append((last, tgt - 0xC000))
                        subs[last].add(tgt - 0xC000)
                elif tgt >= 0x8000:
                    # target in the currently swapped-in bank: follow locally.
                    # Cross-bank switches happen via $E000 writes before JMP $8000,
                    # and every switchable bank is already seeded at offset 0.
                    toff = tgt - 0x8000
                    if not code[bank][toff]:
                        work.append((bank, toff))
                        subs[bank].add(toff)
            elif mnem in ("BPL", "BMI", "BVC", "BVS", "BCC", "BCS", "BNE", "BEQ"):
                rel = buf[off + 1]
                if rel >= 0x80:
                    rel -= 0x100
                tgt = (off + 2 + rel) & 0x3FFF
                if not code[bank][tgt]:
                    work.append((bank, tgt))
            elif mnem in ("RTS", "RTI", "BRK"):
                break
            off += length

    # Render disassembly per bank
    lines = []
    lines.append("; MMC1 bank-aware recursive-descent disassembly")
    lines.append("; PRG: %d x 16KiB   CHR: %d x 8KiB   Mapper: %d" % (prg_banks, chr_banks, mapper))
    lines.append("; Vectors: NMI=$%04X  RESET=$%04X  IRQ=$%04X" % (nmi, reset, irq))
    lines.append("; $8000-$BFFF = switchable PRG bank (bank 0..%d)" % (last - 1))
    lines.append("; $C000-$FFFF = fixed PRG bank %d" % last)
    lines.append("")

    stats = []
    for bank in range(prg_banks):
        buf = prg[bank * 16384:(bank + 1) * 16384]
        base = 0xC000 if bank == last else 0x8000
        n_code = sum(code[bank])
        n_sub = len(subs[bank])
        stats.append((bank, base, n_code, n_sub))
        lines.append("; =============================================================")
        lines.append("; ===== PRG bank %d  CPU $%04X-$%04X  code bytes %d/16384  entry points %d"
                     % (bank, base, base + 0x3FFF, n_code, n_sub))
        lines.append("; =============================================================")
        lines.append("")
        off = 0
        while off < 0x3FFF:
            if not code[bank][off]:
                # collapse contiguous data runs
                start = off
                while off < 0x4000 and not code[bank][off]:
                    off += 1
                nz = sum(1 for x in buf[start:off] if x)
                lines.append("  ; $%04X: %d bytes data/unreferenced (%d non-zero)" % (base + start, off - start, nz))
                # hex dump first 16 bytes of notable data blocks
                if nz:
                    hexline = "  ;   " + " ".join("%02X" % x for x in buf[start:min(start + 16, off)])
                    lines.append(hexline)
                continue
            label = ("sub_%d_%04X:" % (bank, base + off)) if off in subs[bank] else ""
            if label:
                lines.append("")
                lines.append(label)
            opc = buf[off]
            if opc not in OP:
                lines.append("  $%04X: .byte $%02X  ; illegal opcode" % (base + off, opc))
                off += 1
                continue
            mnem, mode, length = OP[opc]
            operand = fmt_operand(mode, buf, off, base)
            byte_str = " ".join("%02X" % x for x in buf[off:off + length])
            lines.append("  $%04X: %-8s  %-24s ; %s" % (base + off, mnem, operand, byte_str))
            off += length
        lines.append("")

    return mapper, prg_banks, chr_banks, (nmi, reset, irq), stats, "\n".join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("rom", nargs="?", default="聖鬥士星矢.nes")
    ap.add_argument("-o", "--outdir", default="docs/reverse")
    args = ap.parse_args()
    mapper, prg_banks, chr_banks, vectors, stats, text = analyze(args.rom)
    os.makedirs(args.outdir, exist_ok=True)
    out = os.path.join(args.outdir, "prg_mmc1.asm")
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    with open(os.path.join(args.outdir, "bank_map.md"), "w", encoding="utf-8") as f:
        f.write("# MMC1 PRG bank map — 聖鬥士星矢 黄金伝説完結編\n\n")
        f.write("iNES: %d x 16 KiB PRG, %d x 8 KiB CHR, mapper %d (MMC1), horizontal mirroring.\n"
                % (prg_banks, chr_banks, mapper))
        f.write("Vectors: NMI `$%04X`, RESET `$%04X`, IRQ `$%04X`.\n\n" % vectors)
        f.write("| Bank | CPU window | Identified code bytes | Subroutine / entry points |\n")
        f.write("|---:|---|---:|---:|\n")
        for b, base, nc, ns in stats:
            f.write("| %d | `$%04X-$%04X` | %d / 16384 (%d%%) | %d |\n"
                    % (b, base, base + 0x3FFF, nc, nc * 100 // 16384, ns))
        f.write("\nGenerated by `python3 tools/disasm_mmc1.py`.\n")
    print("Vectors: NMI=$%04X RESET=$%04X IRQ=$%04X" % vectors)
    for b, base, nc, ns in stats:
        print("  bank %d ($%04X-$%04X): %5d code bytes, %3d entry points" % (b, base, base + 0x3FFF, nc, ns))
    print("wrote", out)


if __name__ == "__main__":
    main()
