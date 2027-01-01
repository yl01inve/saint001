#!/usr/bin/env python3
"""
NES 6502 Disassembler for Saint Seiya ROM Analysis
Helps understand game logic for faithful Game Boy port
"""

import sys
import struct

# 6502 Opcode table
OPCODES = {
    0x00: ("BRK", "impl", 1, 7),
    0x01: ("ORA", "indx", 2, 6),
    0x05: ("ORA", "zp", 2, 3),
    0x06: ("ASL", "zp", 2, 5),
    0x08: ("PHP", "impl", 1, 3),
    0x09: ("ORA", "imm", 2, 2),
    0x0A: ("ASL", "acc", 1, 2),
    0x0D: ("ORA", "abs", 3, 4),
    0x0E: ("ASL", "abs", 3, 6),
    0x10: ("BPL", "rel", 2, 2),
    0x11: ("ORA", "indy", 2, 5),
    0x15: ("ORA", "zpx", 2, 4),
    0x16: ("ASL", "zpx", 2, 6),
    0x18: ("CLC", "impl", 1, 2),
    0x19: ("ORA", "absy", 3, 4),
    0x1D: ("ORA", "absx", 3, 4),
    0x1E: ("ASL", "absx", 3, 7),
    0x20: ("JSR", "abs", 3, 6),
    0x21: ("AND", "indx", 2, 6),
    0x24: ("BIT", "zp", 2, 3),
    0x25: ("AND", "zp", 2, 3),
    0x26: ("ROL", "zp", 2, 5),
    0x28: ("PLP", "impl", 1, 4),
    0x29: ("AND", "imm", 2, 2),
    0x2A: ("ROL", "acc", 1, 2),
    0x2C: ("BIT", "abs", 3, 4),
    0x2D: ("AND", "abs", 3, 4),
    0x2E: ("ROL", "abs", 3, 6),
    0x30: ("BMI", "rel", 2, 2),
    0x31: ("AND", "indy", 2, 5),
    0x35: ("AND", "zpx", 2, 4),
    0x36: ("ROL", "zpx", 2, 6),
    0x38: ("SEC", "impl", 1, 2),
    0x39: ("AND", "absy", 3, 4),
    0x3D: ("AND", "absx", 3, 4),
    0x3E: ("ROL", "absx", 3, 7),
    0x40: ("RTI", "impl", 1, 6),
    0x41: ("EOR", "indx", 2, 6),
    0x45: ("EOR", "zp", 2, 3),
    0x46: ("LSR", "zp", 2, 5),
    0x48: ("PHA", "impl", 1, 3),
    0x49: ("EOR", "imm", 2, 2),
    0x4A: ("LSR", "acc", 1, 2),
    0x4C: ("JMP", "abs", 3, 3),
    0x4D: ("EOR", "abs", 3, 4),
    0x4E: ("LSR", "abs", 3, 6),
    0x50: ("BVC", "rel", 2, 2),
    0x51: ("EOR", "indy", 2, 5),
    0x55: ("EOR", "zpx", 2, 4),
    0x56: ("LSR", "zpx", 2, 6),
    0x58: ("CLI", "impl", 1, 2),
    0x59: ("EOR", "absy", 3, 4),
    0x5D: ("EOR", "absx", 3, 4),
    0x5E: ("LSR", "absx", 3, 7),
    0x60: ("RTS", "impl", 1, 6),
    0x61: ("ADC", "indx", 2, 6),
    0x65: ("ADC", "zp", 2, 3),
    0x66: ("ROR", "zp", 2, 5),
    0x68: ("PLA", "impl", 1, 4),
    0x69: ("ADC", "imm", 2, 2),
    0x6A: ("ROR", "acc", 1, 2),
    0x6C: ("JMP", "ind", 3, 5),
    0x6D: ("ADC", "abs", 3, 4),
    0x6E: ("ROR", "abs", 3, 6),
    0x70: ("BVS", "rel", 2, 2),
    0x71: ("ADC", "indy", 2, 5),
    0x75: ("ADC", "zpx", 2, 4),
    0x76: ("ROR", "zpx", 2, 6),
    0x78: ("SEI", "impl", 1, 2),
    0x79: ("ADC", "absy", 3, 4),
    0x7D: ("ADC", "absx", 3, 4),
    0x7E: ("ROR", "absx", 3, 7),
    0x81: ("STA", "indx", 2, 6),
    0x84: ("STY", "zp", 2, 3),
    0x85: ("STA", "zp", 2, 3),
    0x86: ("STX", "zp", 2, 3),
    0x88: ("DEY", "impl", 1, 2),
    0x8A: ("TXA", "impl", 1, 2),
    0x8C: ("STY", "abs", 3, 4),
    0x8D: ("STA", "abs", 3, 4),
    0x8E: ("STX", "abs", 3, 4),
    0x90: ("BCC", "rel", 2, 2),
    0x91: ("STA", "indy", 2, 6),
    0x94: ("STY", "zpx", 2, 4),
    0x95: ("STA", "zpx", 2, 4),
    0x96: ("STX", "zpy", 2, 4),
    0x98: ("TYA", "impl", 1, 2),
    0x99: ("STA", "absy", 3, 5),
    0x9A: ("TXS", "impl", 1, 2),
    0x9D: ("STA", "absx", 3, 5),
    0xA0: ("LDY", "imm", 2, 2),
    0xA1: ("LDA", "indx", 2, 6),
    0xA2: ("LDX", "imm", 2, 2),
    0xA4: ("LDY", "zp", 2, 3),
    0xA5: ("LDA", "zp", 2, 3),
    0xA6: ("LDX", "zp", 2, 3),
    0xA8: ("TAY", "impl", 1, 2),
    0xA9: ("LDA", "imm", 2, 2),
    0xAA: ("TAX", "impl", 1, 2),
    0xAC: ("LDY", "abs", 3, 4),
    0xAD: ("LDA", "abs", 3, 4),
    0xAE: ("LDX", "abs", 3, 4),
    0xB0: ("BCS", "rel", 2, 2),
    0xB1: ("LDA", "indy", 2, 5),
    0xB4: ("LDY", "zpx", 2, 4),
    0xB5: ("LDA", "zpx", 2, 4),
    0xB6: ("LDX", "zpy", 2, 4),
    0xB8: ("CLV", "impl", 1, 2),
    0xB9: ("LDA", "absy", 3, 4),
    0xBA: ("TSX", "impl", 1, 2),
    0xBC: ("LDY", "absx", 3, 4),
    0xBD: ("LDA", "absx", 3, 4),
    0xBE: ("LDX", "absy", 3, 4),
    0xC0: ("CPY", "imm", 2, 2),
    0xC1: ("CMP", "indx", 2, 6),
    0xC4: ("CPY", "zp", 2, 3),
    0xC5: ("CMP", "zp", 2, 3),
    0xC6: ("DEC", "zp", 2, 5),
    0xC8: ("INY", "impl", 1, 2),
    0xC9: ("CMP", "imm", 2, 2),
    0xCA: ("DEX", "impl", 1, 2),
    0xCC: ("CPY", "abs", 3, 4),
    0xCD: ("CMP", "abs", 3, 4),
    0xCE: ("DEC", "abs", 3, 6),
    0xD0: ("BNE", "rel", 2, 2),
    0xD1: ("CMP", "indy", 2, 5),
    0xD5: ("CMP", "zpx", 2, 4),
    0xD6: ("DEC", "zpx", 2, 6),
    0xD8: ("CLD", "impl", 1, 2),
    0xD9: ("CMP", "absy", 3, 4),
    0xDD: ("CMP", "absx", 3, 4),
    0xDE: ("DEC", "absx", 3, 7),
    0xE0: ("CPX", "imm", 2, 2),
    0xE1: ("SBC", "indx", 2, 6),
    0xE4: ("CPX", "zp", 2, 3),
    0xE5: ("SBC", "zp", 2, 3),
    0xE6: ("INC", "zp", 2, 5),
    0xE8: ("INX", "impl", 1, 2),
    0xE9: ("SBC", "imm", 2, 2),
    0xEA: ("NOP", "impl", 1, 2),
    0xEC: ("CPX", "abs", 3, 4),
    0xED: ("SBC", "abs", 3, 4),
    0xEE: ("INC", "abs", 3, 6),
    0xF0: ("BEQ", "rel", 2, 2),
    0xF1: ("SBC", "indy", 2, 5),
    0xF5: ("SBC", "zpx", 2, 4),
    0xF6: ("INC", "zpx", 2, 6),
    0xF8: ("SED", "impl", 1, 2),
    0xF9: ("SBC", "absy", 3, 4),
    0xFD: ("SBC", "absx", 3, 4),
    0xFE: ("INC", "absx", 3, 7),
}

# Addressing mode names
ADDR_MODES = {
    "impl": "Implied",
    "acc": "Accumulator",
    "imm": "Immediate",
    "zp": "Zero Page",
    "zpx": "Zero Page,X",
    "zpy": "Zero Page,Y",
    "indx": "(Indirect,X)",
    "indy": "(Indirect),Y",
    "abs": "Absolute",
    "absx": "Absolute,X",
    "absy": "Absolute,Y",
    "ind": "Indirect",
    "rel": "Relative",
}

class Disassembler:
    def __init__(self, prg_data, base_addr=0x8000):
        self.prg = prg_data
        self.base_addr = base_addr
        self.labels = {}
        self.comments = {}

    def find_vectors(self):
        """Find reset, NMI, IRQ vectors"""
        # Vectors are at end of last bank
        bank_size = 0x4000  # 16KB
        num_banks = len(self.prg) // bank_size
        last_bank = self.prg[-bank_size:]

        reset_vec = struct.unpack('<H', last_bank[-4:-2])[0]
        nmi_vec = struct.unpack('<H', last_bank[-2:])[0]
        irq_vec = struct.unpack('<H', last_bank[-6:-4])[0]

        self.add_label(reset_vec, "Reset")
        self.add_label(nmi_vec, "NMI_Handler")
        self.add_label(irq_vec, "IRQ_Handler")

        return reset_vec, nmi_vec, irq_vec

    def add_label(self, addr, name):
        if 0x8000 <= addr <= 0xFFFF:
            self.labels[addr] = name

    def add_comment(self, addr, comment):
        self.comments[addr] = comment

    def disassemble(self, start_addr, length=None):
        """Disassemble code starting at address"""
        if length is None:
            length = len(self.prg)

        pc = start_addr
        end_pc = start_addr + length
        output = []

        # First pass: find all jump/branch targets
        self._find_targets(start_pc=start_addr, length=length)

        # Second pass: generate output
        pc = start_addr
        while pc < end_pc and pc < 0x10000:
            if pc in self.labels:
                output.append(f"\n{self.labels[pc]}:")

            offset = pc - self.base_addr
            if offset < 0 or offset >= len(self.prg):
                output.append(f"${pc:04X}:  ??        ; Out of ROM range")
                pc += 1
                continue

            opcode = self.prg[offset]
            if opcode in OPCODES:
                mnemonic, mode, size, cycles = OPCODES[opcode]
                operands = self.prg[offset+1:offset+size]

                # Format instruction
                instr_str = self._format_instruction(pc, mnemonic, mode, operands)

                # Add comment if exists
                comment = self.comments.get(pc, "")
                if comment:
                    instr_str += f"  ; {comment}"

                output.append(f"${pc:04X}:  {instr_str}")

                pc += size
            else:
                output.append(f"${pc:04X}:  .db ${opcode:02X}        ; Unknown opcode")
                pc += 1

        return "\n".join(output)

    def _find_targets(self, start_pc, length):
        """First pass: find all branch/jump targets"""
        pc = start_pc
        end_pc = start_pc + length

        while pc < end_pc and pc < 0x10000:
            offset = pc - self.base_addr
            if offset < 0 or offset >= len(self.prg):
                pc += 1
                continue

            opcode = self.prg[offset]
            if opcode in OPCODES:
                mnemonic, mode, size, cycles = OPCODES[opcode]

                if mode == "rel":
                    # Branch instruction
                    if offset + 1 < len(self.prg):
                        rel = self.prg[offset + 1]
                        if rel & 0x80:
                            target = pc + 2 - (256 - rel)
                        else:
                            target = pc + 2 + rel
                        self.add_label(target, f"loc_{target:04X}")

                elif mode in ("abs", "ind"):
                    # Jump/JSR
                    if offset + 2 < len(self.prg):
                        target = struct.unpack('<H', bytes(self.prg[offset+1:offset+3]))[0]
                        if 0x8000 <= target <= 0xFFFF:
                            if mnemonic == "JSR":
                                self.add_label(target, f"sub_{target:04X}")
                            else:
                                self.add_label(target, f"loc_{target:04X}")

                pc += size
            else:
                pc += 1

    def _format_instruction(self, pc, mnemonic, mode, operands):
        """Format instruction with operands"""
        if mode == "impl":
            return f"{mnemonic}"
        elif mode == "acc":
            return f"{mnemonic} A"
        elif mode == "imm":
            return f"{mnemonic} #${operands[0]:02X}"
        elif mode == "zp":
            addr = operands[0]
            label = self.labels.get(addr, f"${addr:02X}")
            return f"{mnemonic} {label}"
        elif mode == "zpx":
            return f"{mnemonic} ${operands[0]:02X},X"
        elif mode == "zpy":
            return f"{mnemonic} ${operands[0]:02X},Y"
        elif mode == "indx":
            return f"{mnemonic} (${operands[0]:02X},X)"
        elif mode == "indy":
            return f"{mnemonic} (${operands[0]:02X}),Y"
        elif mode == "abs":
            addr = struct.unpack('<H', bytes(operands))[0]
            label = self.labels.get(addr, f"${addr:04X}")
            return f"{mnemonic} {label}"
        elif mode == "absx":
            addr = struct.unpack('<H', bytes(operands))[0]
            label = self.labels.get(addr, f"${addr:04X}")
            return f"{mnemonic} {label},X"
        elif mode == "absy":
            addr = struct.unpack('<H', bytes(operands))[0]
            label = self.labels.get(addr, f"${addr:04X}")
            return f"{mnemonic} {label},Y"
        elif mode == "ind":
            addr = struct.unpack('<H', bytes(operands))[0]
            label = self.labels.get(addr, f"${addr:04X}")
            return f"{mnemonic} ({label})"
        elif mode == "rel":
            rel = operands[0]
            if rel & 0x80:
                target = pc + 2 - (256 - rel)
            else:
                target = pc + 2 + rel
            label = self.labels.get(target, f"${target:04X}")
            return f"{mnemonic} {label}"
        return f"{mnemonic} ??"

def analyze_rom(prg_path):
    """Main analysis function"""
    with open(prg_path, 'rb') as f:
        prg_data = f.read()

    print(f"PRG ROM size: {len(prg_data)} bytes ({len(prg_data)//1024}KB)")
    print(f"Banks: {len(prg_data)//16384} x 16KB")

    disasm = Disassembler(prg_data)

    # Find vectors
    reset, nmi, irq = disasm.find_vectors()
    print(f"\nVectors:")
    print(f"  Reset: ${reset:04X}")
    print(f"  NMI:   ${nmi:04X}")
    print(f"  IRQ:   ${irq:04X}")

    # Disassemble from reset vector
    print(f"\n=== Disassembly from Reset (${reset:04X}) ===")
    output = disasm.disassemble(reset, 8192)  # First 8KB
    print(output)

    # Also disassemble NMI handler
    if nmi != reset:
        print(f"\n=== NMI Handler (${nmi:04X}) ===")
        output = disasm.disassemble(nmi, 1024)
        print(output)

    return disasm

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 disasm_nes.py <prg_rom> [start_addr] [length]")
        sys.exit(1)

    prg_path = sys.argv[1]
    disasm = analyze_rom(prg_path)

    # Save full disassembly
    output_file = prg_path.replace('.bin', '_disasm.asm')
    with open(output_file, 'w') as f:
        # Disassemble all banks
        for bank in range(len(disasm.prg) // 16384):
            bank_start = 0x8000
            f.write(f"\n; ===== Bank {bank} =====\n")
            output = disasm.disassemble(bank_start, 16384)
            f.write(output)

    print(f"\nFull disassembly saved to {output_file}")

if __name__ == '__main__':
    main()
