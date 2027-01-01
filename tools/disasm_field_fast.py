#!/usr/bin/env python3
"""Targeted, instruction-length-correct 6502 disassembly of the action kernel.

The previous version printed every byte as a new instruction and continued
after absolute JMP, producing overlapping opcodes and bogus addresses.  This
version shares the documented opcode table with disasm_mmc1.py, tracks
instruction starts separately from operand bytes, and stops at JMP/RTS/RTI.

Usage:
    python3 tools/disasm_field_fast.py 聖鬥士星矢.nes docs/reverse/field_engine.asm
"""

from pathlib import Path
import sys

from disasm_mmc1 import OP, fmt_operand

BRANCHES = {"BPL", "BMI", "BVC", "BVS", "BCC", "BCS", "BNE", "BEQ"}
SEEDS = (
    0xC1D0, 0xC538, 0xC5CC, 0xC659, 0xC710, 0xC7A1, 0xC7A8,
    0xC7B6, 0xC812, 0xC88D, 0xC8D4, 0xC95D, 0xC9BB,
    0xCA5C, 0xCA6D, 0xCA7E, 0xCA94, 0xCAA1, 0xCAE1,
    0xCB04, 0xCB6A, 0xCB96, 0xCBC2, 0xCC4B, 0xCC63,
    0xCC77, 0xCDCB, 0xCDDA, 0xCDE8, 0xCECC, 0xCED3,
    0xCEEA, 0xCF7B, 0xCFC0, 0xCFC8, 0xD19A, 0xD1B6,
)


def analyze(rom_path: Path):
    raw = rom_path.read_bytes()
    if raw[:4] != b"NES\x1a":
        raise SystemExit("not an iNES ROM")
    prg = raw[16:16 + raw[4] * 16384]
    fixed = prg[(raw[4] - 1) * 16384:raw[4] * 16384]
    starts = bytearray(16384)  # 1=opcode, 2=operand; zero=unvisited/data
    labels = set(SEEDS)
    work = list(SEEDS)

    def queue(address):
        if 0xC000 <= address < 0x10000:
            offset = address - 0xC000
            if not starts[offset]:
                work.append(address)
                labels.add(address)

    while work:
        address = work.pop()
        while 0xC000 <= address < 0x10000:
            offset = address - 0xC000
            if starts[offset]:
                break
            opcode = fixed[offset]
            info = OP.get(opcode)
            if info is None:
                break
            mnemonic, mode, length = info
            if offset + length > 0x4000:
                break
            starts[offset] = 1
            for i in range(1, length):
                starts[offset + i] = 2
            if mnemonic in ("JMP", "JSR") and mode == "abs":
                target = fixed[offset + 1] | (fixed[offset + 2] << 8)
                queue(target)
            elif mnemonic in BRANCHES:
                relative = fixed[offset + 1]
                if relative >= 0x80:
                    relative -= 0x100
                queue(address + 2 + relative)
            if mnemonic in ("RTS", "RTI", "BRK") or mnemonic == "JMP":
                break
            address += length

    lines = [
        "; Action kernel - fixed PRG bank 7",
        "; Instruction-length-correct recursive descent; see disasm_field_fast.py",
        "; Calls below $C000 refer to the currently selected MMC1 bank.",
        "",
    ]
    offset = 0
    while offset < 0x4000:
        if starts[offset] != 1:
            offset += 1
            continue
        address = 0xC000 + offset
        if address in labels:
            lines += ["", f"sub_{address:04X}:"]
        opcode = fixed[offset]
        mnemonic, mode, length = OP[opcode]
        operand = fmt_operand(mode, fixed, offset, 0xC000)
        raw_bytes = " ".join(f"{x:02X}" for x in fixed[offset:offset + length])
        lines.append(f"  ${address:04X}: {mnemonic:<4} {operand:<25} ; {raw_bytes}")
        offset += length
    return "\n".join(lines) + "\n", sum(x == 1 for x in starts)


def main():
    rom = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("聖鬥士星矢.nes")
    output = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("docs/reverse/field_engine.asm")
    text, count = analyze(rom)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(text)
    print(f"wrote {output} ({count} verified instruction starts)")


if __name__ == "__main__":
    main()
