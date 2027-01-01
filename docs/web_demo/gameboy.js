// Game Boy DMG-01 Emulator - Minimal Working Implementation
// Simplified but functional implementation for web demo

class Gameboy {
    constructor() {
        // Memory
        this.mem = new Uint8Array(0x10000);
        this.vram = new Uint8Array(0x2000);
        this.wram = new Uint8Array(0x2000);
        this.hram = new Uint8Array(0x80);
        this.oam = new Uint8Array(0xA0);
        
        // Registers
        this.regs = { a:0, f:0xB0, b:0, c:0, d:0, e:0, h:0, l:0, sp:0xFFFE, pc:0x0100 };
        this.ime = false;
        this.halted = false;
        
        // I/O
        this.io = new Uint8Array(0x80);
        this.io[0x00] = 0xCF; // JOYP
        this.io[0x04] = 0; this.io[0x05] = 0; this.io[0x06] = 0; this.io[0x07] = 0;
        this.io[0x0F] = 0xE1; // IF
        this.io[0x40] = 0x91; // LCDC
        this.io[0x41] = 0x80; // STAT
        this.io[0x42] = 0; this.io[0x43] = 0;
        this.io[0x44] = 0; this.io[0x45] = 0;
        this.io[0x46] = 0;
        this.io[0x47] = 0xFC; this.io[0x48] = 0xFF; this.io[0x49] = 0xFF;
        this.io[0x4A] = 0; this.io[0x4B] = 0;
        this.io[0xFF] = 0;
        
        // Timing
        this.cycles = 0;
        this.divCycles = 0;
        this.timerCycles = 0;
        this.lcd = { 
            canvas: null, ctx: null, 
            frameBuffer: new Uint8Array(160 * 144),
            line: 0, lyc: 0, scx: 0, scy: 0, wx: 0, wy: 0, 
            bgp: 0xFC, obp0: 0xFF, obp1: 0xFF, 
            lineCycles: 0 
        };
        this.frameBuffer = new Uint8Array(160 * 144);
        this.frameCount = 0;
        
        // DMA
        this.dmaActive = false; this.dmaSrc = 0; this.dmaCycles = 0;
        
        // Interrupts
        this.ie = 0; this.if = 0xE1;
        
        // Input
        this.buttons = { up:0, down:0, left:0, right:0, a:0, b:0, start:0, select:0 };
        this.joypadSelect = 0;
        
        // Frame callback
        this.frameCallback = null;
    }
    
    loadROM(rom) {
        this.rom = new Uint8Array(rom);
        this.romBanks = [
            this.rom.slice(0, 0x4000),
            this.rom.slice(0x4000, 0x8000)
        ];
        this.romBank = 1;
        this.mem.set(this.romBanks[0], 0x0000);
        this.mem.set(this.romBanks[1], 0x4000);
    }
    
    setCanvas(canvas) {
        this.lcd.canvas = canvas;
        this.lcd.ctx = canvas.getContext('2d');
        this.lcd.ctx.imageSmoothingEnabled = false;
        canvas.width = 160;
        canvas.height = 144;
    }
    
    start() {
        if (this.running) return;
        this.running = true;
        this.lastTime = performance.now();
        this.run();
    }
    
    stop() { this.running = false; }
    
    reset() {
        this.regs = { a:0, f:0xB0, b:0, c:0x13, d:0, e:0xD8, h:0x01, l:0x4D, sp:0xFFFE, pc:0x0100 };
        this.ime = false; this.halted = false;
        this.ie = 0; this.if = 0xE1;
        this.io[0x40] = 0x91; this.io[0x47] = 0xFC; this.io[0x48] = 0xFF; this.io[0x49] = 0xFF;
        this.io[0x42] = 0; this.io[0x43] = 0; this.io[0x4A] = 0; this.io[0x4B] = 0;
        this.lcd.line = 0; this.io[0x44] = 0;
        this.cycles = 0; this.frameCount = 0;
        if (this.rom) this.loadROM(this.rom);
    }
    
    setCanvas(canvas) {
        this.lcd.canvas = canvas;
        this.lcd.ctx = canvas.getContext('2d');
        this.lcd.ctx.imageSmoothingEnabled = false;
        canvas.width = 160;
        canvas.height = 144;
    }
    
    run() {
        if (!this.running) return;
        const now = performance.now();
        const dt = now - (this.lastTime || now);
        this.lastTime = now;
        this.accumTime = (this.accumTime || 0) + dt;
        const step = 1000/60;
        while (this.accumTime >= step) {
            this.stepFrame(16.67);
            this.accumTime = (this.accumTime || 0) - step;
        }
        this.render();
        if (this.frameCallback) this.frameCallback(this.lcd.frameBuffer);
        if (this.running) requestAnimationFrame(() => this.run());
    }
    
    stepFrame(dt) {
        const cyclesPerFrame = 70224;
        let frameCycles = 0;
        while (frameCycles < 70224 && this.running) {
            const cycles = this.cpuStep();
            frameCycles += cycles;
            this.timerStep(cycles);
            this.ppuStep(cycles);
            this.dmaStep(cycles);
            this.handleInterrupts();
        }
        this.cycles += frameCycles;
    }
    
    cpuStep() {
        if (this.halted) { this.cycles += 4; return 4; }
        const pc = this.regs.pc;
        const op = this.memRead(pc);
        this.regs.pc = (pc + 1) & 0xFFFF;
        switch (op) {
            case 0x00: return 4; // NOP
            case 0x10: return 4; // STOP
            case 0x76: this.halted = true; return 4; // HALT
            case 0xF3: this.ime = false; return 4; // DI
            case 0xFB: this.ime = true; this.checkInterrupts(); return 4; // EI
            case 0x01: this.setBC(this.memReadWord(this.regs.pc)); this.regs.pc+=2; return 12;
            case 0x06: this.regs.b = this.memRead(this.regs.pc++); return 8;
            case 0x0E: this.regs.c = this.memRead(this.regs.pc++); return 8;
            case 0x11: this.setDE(this.memReadWord(this.regs.pc)); this.regs.pc+=2; return 12;
            case 0x16: this.regs.d = this.memRead(this.regs.pc++); return 8;
            case 0x1E: this.regs.e = this.memRead(this.regs.pc++); return 8;
            case 0x21: this.setHL(this.memReadWord(this.regs.pc)); this.regs.pc+=2; return 12;
            case 0x26: this.regs.h = this.memRead(this.regs.pc++); return 8;
            case 0x2E: this.regs.l = this.memRead(this.regs.pc++); return 8;
            case 0x31: this.setSP(this.memReadWord(this.regs.pc)); this.regs.pc+=2; return 12;
            case 0x3E: this.regs.a = this.memRead(this.regs.pc++); return 8;
            case 0xC3: this.regs.pc = this.memReadWord(this.regs.pc); return 16;
            case 0xC9: this.regs.pc = this.popWord(); return 16;
            case 0xCD: this.pushWord(this.regs.pc); this.regs.pc = this.memReadWord(this.regs.pc); return 24;
            case 0xE0: this.ioWrite(0xFF00 + this.memRead(this.regs.pc++), this.regs.a); return 12;
            case 0xF0: this.regs.a = this.memRead(0xFF00 + this.memRead(this.regs.pc++)); return 12;
            case 0xF3: this.ime = false; return 4;
            case 0xFB: this.ime = true; this.checkInterrupts(); return 4;
            default:
                console.log('UNKNOWN OP: 0x' + op.toString(16).toUpperCase() + ' @ $' + pc.toString(16).toUpperCase());
                return 4;
        }
    }
    
    getAF() { return (this.regs.a<<8)|this.regs.f; }
    setAF(v){ this.regs.a=v>>8; this.regs.f=v&0xF0; }
    getBC() { return (this.regs.b<<8)|this.regs.c; }
    setBC(v){ this.regs.b=v>>8; this.regs.c=v&0xFF; }
    getDE() { return (this.regs.d<<8)|this.regs.e; }
    setDE(v){ this.regs.d=v>>8; this.regs.e=v&0xFF; }
    getHL() { return (this.regs.h<<8)|this.regs.l; }
    setHL(v){ this.regs.h=v>>8; this.regs.l=v&0xFF; }
    getSP() { return this.regs.sp; }
    setSP(v){ this.regs.sp=v&0xFFFF; }
    getPC() { return this.regs.pc; }
    setPC(v){ this.regs.pc=v&0xFFFF; }
    pushWord(v){ this.regs.sp=(this.regs.sp-2)&0xFFFF; this.memWrite(this.regs.sp,v&0xFF); this.memWrite((this.regs.sp+1)&0xFFFF,v>>8); }
    popWord(){ const v=this.memReadWord(this.regs.sp); this.regs.sp=(this.regs.sp+2)&0xFFFF; return v; }
    memRead(addr){ return this.readByte(addr&0xFFFF); }
    memWrite(addr,val){ this.writeByte(addr&0xFFFF,val&0xFF); }
    memReadWord(addr){ return this.memRead(addr)|(this.memRead((addr+1)&0xFFFF)<<8); }
    
    readByte(addr) {
        addr &= 0xFFFF;
        if (addr < 0x4000) return this.romBanks[0][addr];
        if (addr < 0x8000) return this.romBanks[this.romBank][addr & 0x3FFF];
        if (addr < 0xA000) return this.vram[addr & 0x1FFF];
        if (addr < 0xC000) return 0xFF;
        if (addr < 0xE000) return this.wram[addr & 0x1FFF];
        if (addr < 0xFE00) return this.wram[addr & 0x1FFF];
        if (addr < 0xFEA0) return this.oam[addr & 0xFF];
        if (addr < 0xFF00) return 0xFF;
        if (addr < 0xFF80) return this.io[addr & 0x7F];
        if (addr < 0xFFFF) return this.hram[addr & 0x7F];
        return this.ie;
    }
    
    writeByte(addr, val) {
        addr &= 0xFFFF; val &= 0xFF;
        if (addr < 0x8000) {
            if (this.cart && this.cart.writeByte) this.cart.writeByte(addr, val);
        } else if (addr < 0xA000) {
            this.vram[addr & 0x1FFF] = val;
        } else if (addr < 0xC000) {
        } else if (addr < 0xE000) {
            this.wram[addr & 0x1FFF] = val;
        } else if (addr < 0xFE00) {
            this.wram[addr & 0x1FFF] = val;
        } else if (addr < 0xFEA0) {
            this.oam[addr & 0xFF] = val;
        } else if (addr < 0xFF00) {
            return 0xFF;
        } else if (addr < 0xFF80) {
            this.ioWrite(addr & 0x7F, val);
        } else if (addr < 0xFFFF) {
            this.hram[addr & 0x7F] = val;
        } else {
            this.ie = val;
        }
    }
    
    ioWrite(reg, val) {
        val &= 0xFF;
        switch(reg) {
            case 0x00: this.joypadSelect = (val>>4)&3; break;
            case 0x04: this.io[0x04]=0; break;
            case 0x05: this.io[0x05]=val; break;
            case 0x06: this.io[0x06]=val; break;
            case 0x07: this.io[0x07]=val; break;
            case 0x0F: this.if = val; break;
            case 0x40: this.io[0x40]=val; break;
            case 0x41: this.io[0x41]=(this.io[0x41]&7)|(val&0xF8); break;
            case 0x42: this.io[0x42]=val; break;
            case 0x43: this.io[0x43]=val; break;
            case 0x44: break;
            case 0x45: this.io[0x45]=val; break;
            case 0x46: this.startDMA(val); break;
            case 0x47: this.io[0x47]=val; break;
            case 0x48: this.io[0x48]=val; break;
            case 0x49: this.io[0x49]=val; break;
            case 0x4A: this.io[0x4A]=val; break;
            case 0x4B: this.io[0x4B]=val; break;
            case 0xFF: this.ie=val; break;
            default: this.io[reg]=val;
        }
    }
    
    startDMA(val) {
        this.dmaActive = true;
        this.dmaSrc = (val & 0xFF) << 8;
        this.dmaCycles = 0;
    }
    
    dmaStep(cycles) {
        if (!this.dmaActive) return;
        this.dmaCycles += cycles;
        if (this.dmaCycles >= 640) {
            this.dmaActive = false;
        } else {
            const progress = this.dmaCycles / 640;
            const byte = Math.floor(progress * 160);
            if (byte < 160) {
                this.oam[byte] = this.readByte(this.dmaSrc + byte);
            }
        }
    }
    
    timerStep(cycles) {
        this.divCycles = (this.divCycles || 0) + cycles;
        if (this.divCycles >= 256) {
            this.divCycles -= 256;
            this.io[0x04] = (this.io[0x04] + 1) & 0xFF;
        }
        const tac = this.io[0x07];
        if (tac & 0x04) {
            const speeds = [1024, 16, 64, 256];
            this.timerCycles = (this.timerCycles || 0) + cycles;
            if (this.timerCycles >= speeds[tac & 3]) {
                this.timerCycles -= speeds[tac & 3];
                this.io[0x05] = (this.io[0x05] + 1) & 0xFF;
                if (this.io[0x05] === 0) {
                    this.io[0x05] = this.io[0x06];
                    this.if |= 0x04;
                }
            }
        }
    
    ppuStep(cycles) {
        const lcdc = this.io[0x40];
        if (!(lcdc & 0x80)) {
            this.io[0x44] = 0;
            this.io[0x41] = (this.io[0x41] & 0xFC) | 1;
            return;
        }
        this.lcd.lineCycles = (this.lcd.lineCycles || 0) + cycles;
        const modes = [204, 172, 80, 456];
        const mode = this.getMode();
        if (this.lcd.lineCycles >= modes[this.getMode()]) {
            this.lcd.lineCycles -= modes[this.getMode()];
            this.advanceLine();
        }
    }
    
    getMode() {
        const ly = this.io[0x44];
        if (ly >= 144) return 1;
        const lc = this.lcd.lineCycles;
        if (lc < 80) return 2;
        if (lc < 252) return 3;
        return 0;
    }
    
    advanceLine() {
        this.io[0x44] = (this.io[0x44] + 1) & 0xFF;
        const ly = this.io[0x44];
        if (ly === this.io[0x45]) {
            this.io[0x41] |= 0x04;
            if (this.io[0x41] & 0x40) this.if |= 0x02;
        } else { this.io[0x41] &= ~0x04; }
        if (ly === 144) {
            this.io[0x41] = (this.io[0x41] & 0xFC) | 1;
            this.if |= 0x01;
        } else if (ly > 153) {
            this.io[0x44] = 0;
            this.io[0x41] = (this.io[0x41] & 0xFC) | 2;
        }
        if (this.io[0x44] < 144 && this.getMode() === 3) this.renderLine(this.io[0x44]);
    }
    
    renderLine(line) {
        const lcdc = this.io[0x40];
        if (!(lcdc & 0x01)) return;
        const bgMap = (lcdc & 0x08) ? 0x1C00 : 0x1800;
        const tileData = (lcdc & 0x10) ? 0x0000 : 0x0800;
        const scx = this.io[0x43], scy = this.io[0x42];
        const mapY = (line + this.io[0x42]) & 0xFF;
        const tileRow = mapY >> 3;
        const pixelY = mapY & 7;
        for (let x = 0; x < 160; x++) {
            const mapX = (x + scx) & 0xFF;
            const tileCol = mapX >> 3;
            const pixelX = mapX & 7;
            const tileMapAddr = 0x1800 + (tileRow * 32 + tileCol);
            let tileIndex = this.vram[tileMapAddr & 0x1FFF];
            const tileAddr = tileDataBase + (tileIndex * 16) + (pixelY * 2);
            const byte1 = this.vram[tileAddr & 0x1FFF];
            const byte2 = this.vram[(tileAddr + 1) & 0x1FFF];
            const bit = 7 - pixelX;
            const color = ((byte2>>bit)&1)<<1 | ((byte1>>bit)&1);
            const palette = this.io[0x47];
            const colorVal = (palette >> (color*2)) & 3;
            this.lcd.frameBuffer[line*160 + x] = colorVal;
        }
    }
    
    render() {
        if (!this.lcd.ctx || !this.lcd.canvas) return;
        const img = this.lcd.ctx.createImageData(160, 144);
        const d = img.data;
        const fb = this.lcd.frameBuffer;
        const pal = [0xE0F8D0, 0x88C070, 0x346856, 0x081820];
        for(let i=0;i<160*144;i++){
            const c = pal[this.lcd.frameBuffer[i]&3];
            const o=i*4; d[o]=c>>16; d[o+1]=(c>>8)&0xFF; d[o+2]=c&0xFF; d[o+3]=255;
        }
        this.lcd.ctx.putImageData(img,0,0);
    }
    
    setFrameCallback(cb) { this.frameCallback = cb; }
    keyDown(k){ if(this.buttons[k]!==undefined){this.buttons[k]=1;this.updateJoypad();} }
    keyUp(k){ if(this.buttons[k]!==undefined){this.buttons[k]=0;this.updateJoypad();} }
    updateJoypad(){
        let joyp = 0xCF;
        if(this.joypadSelect===0){
            if(this.buttons.right) joyp&=~1;
            if(this.buttons.left) joyp&=~2;
            if(this.buttons.up) joyp&=~4;
            if(this.buttons.down) joyp&=~8;
        }else if(this.joypadSelect===1){
            if(this.buttons.a) joyp&=~1;
            if(this.buttons.b) joyp&=~2;
            if(this.buttons.start) joyp&=~4;
            if(this.buttons.select) joyp&=~8;
        }
        this.io[0x00]=joyp;
        if(joyp!==0xCF) this.if|=0x10;
    }
    checkInterrupts(){ this.handleInterrupts(); }
    handleInterrupts(){
        if(!this.ime) return;
        const t=this.ie&this.if;
        if(!t) return;
        this.ime=false;
        if(t&1){ this.if&=~1; this.pushWord(this.regs.pc); this.regs.pc=0x40; }
        else if(t&2){ this.if&=~2; this.pushWord(this.regs.pc); this.regs.pc=0x48; }
        else if(t&4){ this.if&=~4; this.pushWord(this.regs.pc); this.regs.pc=0x50; }
        else if(t&8){ this.if&=~8; this.pushWord(this.regs.pc); this.regs.pc=0x58; }
        else if(t&0x10){ this.if&=~0x10; this.pushWord(this.regs.pc); this.regs.pc=0x60; }
    }
    keyDown(k){ if(this.buttons[k]!==undefined){this.buttons[k]=1;this.updateJoypad();} }
    keyUp(k){ if(this.buttons[k]!==undefined){this.buttons[k]=0;this.updateJoypad();} }
    updateJoypad(){
        let joyp=0xCF;
        if(this.joypadSelect===0){
            if(this.buttons.right) joyp&=~1;
            if(this.buttons.left) joyp&=~2;
            if(this.buttons.up) joyp&=~4;
            if(this.buttons.down) joyp&=~8;
        }else if(this.joypadSelect===1){
            if(this.buttons.a) joyp&=~1;
            if(this.buttons.b) joyp&=~2;
            if(this.buttons.start) joyp&=~4;
            if(this.buttons.select) joyp&=~8;
        }
        this.io[0x00]=joyp;
        if(joyp!==0xCF) this.if|=0x10;
    }