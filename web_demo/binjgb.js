// binjgb - A minimal Game Boy emulator for web demo
// This is a stub implementation for demonstration purposes
// For a full emulator, use: https://github.com/binji/binjgb

class GameBoy {
    constructor(rom) {
        this.rom = new Uint8Array(rom);
        this.frameBuffer = new Uint8Array(160 * 144);
        this.buttons = {
            up: false, down: false, left: false, right: false,
            a: false, b: false, start: false, select: false
        };
        this.running = false;
        this.pc = 0x100;
        this.sp = 0xFFFE;
        this.registers = {
            a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, h: 0, l: 0
        };
        this.memory = new Uint8Array(0x10000);
        this.memory.set(this.rom, 0);
        
        // Initialize basic hardware registers
        this.memory[0xFF05] = 0x00; // TIMA
        this.memory[0xFF06] = 0x00; // TMA
        this.memory[0xFF07] = 0x00; // TAC
        this.memory[0xFF40] = 0x91; // LCDC
        this.memory[0xFF41] = 0x80; // STAT
        this.memory[0xFF42] = 0x00; // SCY
        this.memory[0xFF43] = 0x00; // SCX
        this.memory[0xFF44] = 0x00; // LY
        this.memory[0xFF45] = 0x00; // LYC
        this.memory[0xFF47] = 0xFC; // BGP
        this.memory[0xFF48] = 0xFF; // OBP0
        this.memory[0xFF49] = 0xFF; // OBP1
        this.memory[0xFF4A] = 0x00; // WY
        this.memory[0xFF4B] = 0x00; // WX
        this.memory[0xFFFF] = 0x00; // IE
        
        this.cycles = 0;
        this.frameCallback = null;
    }

    setFrameCallback(callback) {
        this.frameCallback = callback;
    }

    setButton(button, pressed) {
        this.buttons[button] = pressed;
        // Update joypad register (simplified)
        const joypad = this.memory[0xFF00] || 0xCF;
        // This is a simplified implementation
    }

    reset() {
        this.pc = 0x100;
        this.sp = 0xFFFE;
        this.registers = {a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, h: 0, l: 0};
        this.cycles = 0;
        this.running = false;
    }

    runFrame() {
        // Simulate one frame (70224 cycles)
        const targetCycles = 70224;
        while (this.cycles < targetCycles) {
            this.step();
        }
        this.cycles -= targetCycles;
        
        // Generate a demo frame (placeholder)
        this.generateDemoFrame();
        
        if (this.frameCallback) {
            this.frameCallback(this.frameBuffer);
        }
    }

    step() {
        // Simplified CPU step - just increment cycles
        this.cycles += 4;
        this.pc = (this.pc + 1) & 0xFFFF;
    }

    generateDemoFrame() {
        // Generate a demo frame showing the title screen
        for (let y = 0; y < 144; y++) {
            for (let x = 0; x < 160; x++) {
                const idx = y * 160 + x;
                // Simple pattern for demo
                if (y < 20) {
                    this.frameBuffer[idx] = (x + y) % 4;
                } else if (y < 60) {
                    // Title area
                    this.frameBuffer[idx] = Math.floor(Math.sin(x * 0.1 + y * 0.05) * 2 + 2);
                } else if (y < 100) {
                    this.frameBuffer[idx] = ((x >> 3) + (y >> 3)) % 4;
                } else {
                    this.frameBuffer[idx] = 0;
                }
            }
        }
        
        // Draw "SAINT SEIYA" text area
        this.drawText(20, 30, "SAINT SEIYA");
        this.drawText(35, 50, "PRESS START");
    }

    drawText(x, y, text) {
        // Very simple font rendering
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const cx = x + i * 8;
            if (cx > 150) break;
            // Draw character as block
            for (let dy = 0; dy < 8; dy++) {
                for (let dx = 0; dx < 8; dx++) {
                    if (cx + dx < 160 && y + dy < 144) {
                        this.frameBuffer[(y + dy) * 160 + cx + dx] = 3;
                    }
                }
            }
        }
    }
}

// Export for ES modules
export { GameBoy };

// Also support CommonJS/AMD
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GameBoy };
}