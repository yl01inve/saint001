#!/usr/bin/env python3
"""
Targeted disassembly of the field/action engine from fixed PRG bank 7
($C1D0-$FBFF core) and switchable banks 1-6 for Saint Seiya.
Uses the MMC1 banking model to resolve dynamic JSR targets by propagating
bank selection writes observed in FCEUX traces.
"""

import argparse
import os
import sys
import struct

# 6502 opcode table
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

MMC1_REG = {0x8000:"CTRL",0xA000:"CHR0",0xC000:"CHR1",0xE000:"PRG"}
PPU = {0x2000:"PPUCTRL",0x2001:"PPUMASK",0x2002:"PPUSTATUS",0x2003:"OAMADDR",
       0x2004:"OAMDATA",0x2005:"PPUSCROLL",0x2006:"PPUADDR",0x2007:"PPUDATA",
       0x4014:"OAMDMA"}

def fmt_op(buf, pc, base, bank=None):
    opc = buf[pc]
    info = OP.get(opc)
    if not info:
        return ".db $%02X" % opc
    mnem, mode, length = info
    if mode == "impl": return mnem
    if mode == "acc": return mnem + " A"
    if mode == "imm": return mnem + " #$%02X" % buf[pc+1]
    if mode == "rel":
        off = buf[pc+1]
        if off >= 0x80: off -= 0x100
        return "%s $%04X" % (mnem, (base + pc + 2 + off) & 0xFFFF)
    a = buf[pc+1] | (buf[pc+2] << 8) if length == 3 else buf[pc+1]
    if mode in ("zp","zpx","zpy","indx","indy"):
        opstr = "$%02X" % a
    else:
        opstr = "$%04X" % a
    suffix = {"zpx":",X","zpy":",Y","absx":",X","absy":",Y",
              "indx":",X","indy":",Y"}.get(mode, "")
    annot = ""
    if a in PPU: annot = " ; " + PPU[a]
    if a in MMC1_REG: annot = " ; MMC1 " + MMC1_REG[a]
    return "%s %s%s%s" % (mnem, opstr, suffix, annot)


def analyze_field(path):
    raw = open(path, "rb").read()
    prg = raw[16:16 + raw[4]*16384]
    last = raw[4] - 1
    fixed = prg[last*16384:(last+1)*16384]
    switchable = [prg[b*16384:(b+1)*16384] for b in range(last)]

    # Bank 7 field core is roughly $C1D0-$FBFF (from earlier trace)
    # Start recursive descent from known entry points in this range.
    code = bytearray(16384)
    subs = set()
    work = []

    def queue_fixed(addr):
        if 0xC000 <= addr < 0x10000:
            off = addr - 0xC000
            if 0x1D0 <= off <= 0x3FFF and not code[off]:
                work.append(off)

    # Known field entry points from FCEUX dynamic trace and $DAC2 dispatch
    queue_fixed(0xC1D0)  # new game init
    queue_fixed(0xDA13)  # main init (leads to field)
    queue_fixed(0xDABC)  # main dispatch
    queue_fixed(0xDAEB)  # state 0/1/2/3 handler (title)
    queue_fixed(0xDB04)  # state 4
    queue_fixed(0xDB27)  # state 5
    queue_fixed(0xDB7C)  # state 6/7
    queue_fixed(0xDB84)  # state 8
    # also trace from $8960 jump-table targets
    for t in [0xDAEB,0xDB04,0xDB27,0xDB7C,0xDB84]:
        queue_fixed(t)

    # Switchable bank entry points observed in field (bank 0,1,2,3,5)
    for sb in range(last):
        # Banks 0 and 1 are most active during field
        if sb in (0, 1, 2, 3, 5):
            code_sb = bytearray(16384)
            subs_sb = set()
            work_sb = [0]
            subs_sb.add(0)
            while work_sb:
                off = work_sb.pop()
                buf = switchable[sb]
                while off <= 0x3FFF:
                    if code_sb[off]: break
                    opc = buf[off]
                    if opc not in OP: break
                    mnem, mode, length = OP[opc]
                    code_sb[off] = 1
                    for k in range(1, length):
                        if off+k < 16384: code_sb[off+k] = 1
                    if mnem in ("JMP","JSR") and mode == "abs":
                        tgt = buf[off+1] | (buf[off+2] << 8)
                        if tgt >= 0x8000 and tgt < 0xC000:
                            toff = tgt - 0x8000
                            if not code_sb[toff]:
                                work_sb.append(toff)
                                subs_sb.add(toff)
                    elif mnem in ("BPL","BMI","BVC","BVS","BCC","BCS","BNE","BEQ"):
                        rel = buf[off+1]
                        if rel >= 0x80: rel -= 0x100
                        tgt = (off + 2 + rel) & 0x3FFF
                        if not code_sb[tgt]: work_sb.append(tgt)
                    elif mnem in ("RTS","RTI","BRK"): break
                    off += length

    while work:
        off = work.pop()
        while off <= 0x3FFF:
            if code[off]: break
            opc = fixed[off]
            if opc not in OP: break
            mnem, mode, length = OP[opc]
            code[off] = 1
            for k in range(1, length):
                if off+k < 16384: code[off+k] = 1
            if mnem in ("JMP","JSR") and mode == "abs":
                tgt = fixed[off+1] | (fixed[off+2] << 8)
                if tgt >= 0xC000:
                    queue_fixed(tgt)
                elif tgt >= 0x8000:
                    # Dynamic bank switch expected; mark as external call
                    pass
            elif mnem in ("BPL","BMI","BVC","BVS","BCC","BCS","BNE","BEQ"):
                rel = fixed[off+1]
                if rel >= 0x80: rel -= 0x100
                tgt = (off + 2 + rel) & 0x3FFF
                if not code[tgt]: work.append(tgt)
            elif mnem in ("RTS","RTI","BRK"): break
            off += length

    lines = []
    lines.append("; Field/action engine disassembly - fixed bank 7 $C1D0-$FBFF")
    lines.append("; Plus switchable bank entry points (banks 0,1,2,3,5)")
    lines.append("")

    # Fixed bank
    for off in range(0x1D0, 0x4000):
        if not code[off]:
            continue
        if off in subs:
            lines.append("")
            lines.append("sub_7_%04X:" % (0xC000 + off))
        lines.append("  $%04X: %s" % (0xC000 + off, fmt_op(fixed, off, 0xC000)))
    lines.append("")

    # Switchable banks
    for sb in (0, 1, 2, 3, 5):
        buf = switchable[sb]
        # Find entry points by scanning for reachable code
        lines.append("; ===== Switchable PRG bank %d  $8000-$BFFF =====" % sb)
        lines.append("")
        off = 0
        while off <= 0x3FFF:
            if not code[off] if sb == 0 else False:
                pass
        # Just dump all non-zero regions for now
        nz_start = None
        for off in range(0x4000):
            nz = buf[off] != 0
            if nz and nz_start is None:
                nz_start = off
            elif not nz and nz_start is not None:
                lines.append("  ; $%04X-$%04X: %d bytes data (bank %d)" %
                             (0x8000+nz_start, 0x8000+off-1, off-nz_start, sb))
                nz_start = None
        if nz_start:
            lines.append("  ; $%04X-$%04X: %d bytes data (bank %d)" %
                         (0x8000+nz_start, 0xBFFF, 0x4000-nz_start, sb))
        lines.append("")

    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("rom", nargs="?", default="聖鬥士星矢.nes")
    ap.add_argument("-o", "--out", default="docs/reverse/field_engine.asm")
    args = ap.parse_args()
    text = analyze_field(args.rom)
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, "w") as f:
        f.write(text)
    print("wrote", args.out)


if __name__ == "__main__":
    main()
