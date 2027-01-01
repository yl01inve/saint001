# Saint Seiya (聖鬥士星矢) - Game Boy (DMG-01) Port

Faithful port of the NES game "Saint Seiya" (聖鬥士星矢) to the original Game Boy (DMG-01).

## 🎮 線上 Demo

**👉 [點此遊玩線上 Demo](https://yl01inve.github.io/saint001/web_demo/)**

![Demo Preview](docs/web_demo/preview.png)

## 專案概覽

- **Source**: NES ROM (Mapper 1/MMC1, 128KB PRG + 128KB CHR)
- **Target**: Game Boy DMG-01 (4.19 MHz Sharp LR35902, 160x144, 4-shade grayscale)
- **Approach**: Complete reverse engineering → restructure → Chinese localization → Game Boy port
- **Constraint**: No gameplay modifications - faithful 1:1 port

## Features

- ✅ Complete NES ROM reverse engineering (disassembly, graphics extraction)
- ✅ Game Boy project structure with RGBDS
- ✅ Hardware abstraction layer (DMG-01 registers, memory map)
- ✅ Game state management (Title, Gameplay, Pause, Game Over)
- ✅ Joypad input handling
- ✅ Audio system (4-channel APU music/SFX)
- ✅ Graphics conversion (NES 2bpp → GB 2bpp)
- ✅ Chinese localization (Traditional Chinese text)
- ✅ Title screen with "聖鬥士星矢" logo
- ✅ Player character (Seiya/Pegasus Saint) with animations
- ✅ Combat system (Meteor Fist, Ryuseiken)
- ✅ HUD with HP/Cosmo bars
- ✅ **Web Demo** - Playable in browser via GitHub Pages

## 🎮 Demo 操作說明

| 按鍵 | 功能 |
|------|------|
| `↑ ↓ ← →` | 移動星矢 |
| `Z` | A鍵 - 流星拳 (普通攻擊) |
| `X` | B鍵 - 彗星拳 (必殺技) |
| `Enter` | Start - 開始/暫停 |
| `Shift` | Select |

**Demo 連結**: https://yl01inve.github.io/saint001/web_demo/

## Building

### Prerequisites

- RGBDS (Rednex Game Boy Development System) v0.5+
- Python 3 (for tools)
- Make

### Install RGBDS

```bash
# Ubuntu/Debian
sudo apt update && sudo apt install rgbds

# macOS
brew install rgbds

# Arch Linux
sudo pacman -S rgbds

# Or build from source: https://github.com/gbdev/rgbds
```

### Build Commands

```bash
# Build release ROM
make

# Build debug ROM with symbols
make debug

# Clean build artifacts
make clean

# Build and run in emulator
make run

# Show ROM info
make info

# Install RGBDS if missing
make install-rgbds
```

## Project Structure

```
saint001_gb/
├── Makefile                 # Build system
├── README.md               # This file
├── src/
│   ├── main.asm            # Main program (single-file, includes all modules)
│   ├── include/
│   │   └── hardware.inc    # DMG-01 hardware definitions
├── docs/
│   └── web_demo/           # GitHub Pages deployment
│       ├── index.html      # Demo webpage
│   │   ├── gameboy.js      # Browser-compatible Gameboy emulator
│   │   └── saint001.gb     # Compiled ROM (32KB)
├── tools/
│   ├── disasm_nes.py       # NES 6502 disassembler
│   ├── extract_chr.py      # NES CHR graphics extractor
│   └── convert_graphics.py # NES→GB graphics converter
├── obj/                    # Build objects (generated)
└── bin/                    # Output ROM (generated)
```

## 🔗 相關連結

- **GitHub Repo**: https://github.com/yl01inve/saint001
- **線上 Demo**: https://yl01inve.github.io/saint001/web_demo/
- **原始碼分支**: `saint001` (開發版) / `Gameboy` (預設分支)

## NES ROM Analysis

The original NES ROM uses:
- **Mapper**: MMC1 (Mapper 1)
- **PRG ROM**: 128KB (8 banks × 16KB)
- **CHR ROM**: 128KB (16 banks × 8KB = 8192 tiles)
- **Mirroring**: Horizontal
- **Reset Vector**: $C100 (Bank 7)
- **NMI Vector**: $C003
- **IRQ Vector**: $C000 (Jump table)

Key code locations (Bank 7, $C000-$FFFF):
- Reset initialization: $C100
- Main game loop: $C200+
- NMI handler: $C003 (RTI - minimal)
- IRQ jump table: $C000-$C00F

## Game Boy Port Design

### Memory Map (DMG-01)
```
$0000-$3FFF : ROM Bank 0 (16KB) - Fixed
$4000-$7FFF : ROM Bank 1-N (16KB) - Switchable (MBC1)
$8000-$9FFF : VRAM (8KB)
$A000-$BFFF : SRAM (8KB) - Not used (ROM_ONLY)
$C000-$CFFF : WRAM Bank 0 (4KB)
$D000-$DFFF : WRAM Bank 1 (4KB) - DMG only has 1 bank
$E000-$FDFF : Echo RAM
$FE00-$FE9F : OAM (160 bytes)
$FF00-$FF7F : I/O Registers
$FF80-$FFFE : HRAM (127 bytes)
$FFFF       : IE Register
```

### VRAM Layout
- `$8000-$8FFF`: Tile Data (128 tiles, 2bpp)
- `$9000-$97FF`: Tile Data (128 tiles, 2bpp) - shared with above in 8000 mode
- `$9800-$9BFF`: Background Tile Map 0 (32x32)
- `$9C00-$9FFF`: Background Tile Map 1 (32x32)

### Palette (DMG - 4 Shades)
- 0: White (255,255,255)
- 1: Light Gray (170,170,170)
- 2: Dark Gray (85,85,85)
- 3: Black (0,0,0)

### Controls
- **D-Pad**: Move Seiya
- **A Button**: Light Attack (Pegasus Meteor Fist)
- **B Button**: Special Attack (Pegasus Ryuseiken - costs Cosmo)
- **START**: Pause / Start Game
- **SELECT**: (Unused)

### Gameplay Systems

#### Player (Seiya - Pegasus Bronze Saint)
- **HP**: 100 max
- **Cosmo**: 50 max (used for special attacks)
- **Attacks**:
  - Meteor Fist (A): Rapid punches, costs 5 Cosmo
  - Ryuseiken (B): Powerful cosmo blast, costs 30 Cosmo, grants invincibility

#### Enemies
- Bronze Saints, Silver Saints, Gold Saints
- AI patterns based on original NES behavior

#### Progression
1. Title Screen
2. Sanctuary Entrance (Level 1)
3. Bronze Saint Battles (Level 2)
3. 12 Gold Saint Houses (Level 3)
4. Final Battle vs Pope/Saga
5. Victory / Game Over

## Chinese Localization

All text rendered in Traditional Chinese:
- Title: 聖鬥士星矢
- Characters: 星矢 (Seiya), 紫龍 (Shiryu), 冰河 (Hyoga), 瞬 (Shun), 一輝 (Ikki)
- Saints: 青銅聖鬥士 (Bronze), 白銀聖鬥士 (Silver), 黃金聖鬥士 (Gold)
- Techniques: 流星拳, 彗星拳, 龍飛鳳舞, 鑽石塵, 暴風雪, 鳳凰幻魔拳

## Development Notes

### NES → GB Porting Challenges

1. **CPU**: 6502 (NES) → Sharp LR35902 (GB) - Different instruction sets
2. **PPU**: NES PPU (scanline-based) → GB PPU (tile-based, different timing)
3. **APU**: NES 5-channel → GB 4-channel (no DMC, different duty cycles)
4. **Resolution**: 256x240 (NES) → 160x144 (GB) - Content scaling needed
5. **Colors**: 54 colors (NES) → 4 grays (DMG) - Palette mapping
6. **Sprites**: 64 sprites (NES, 8x8/8x16) → 40 sprites (GB, 8x8/8x16)
7. **Memory**: 2KB WRAM (NES) → 8KB WRAM (GB)

### Porting Strategy

1. **Logic**: Re-implement game logic in GBZ80 assembly (not transpile)
2. **Graphics**: Convert NES CHR tiles → GB 2bpp, redesign for 160x144
3. **Audio**: Recompose music for GB APU (4 channels)
4. **Levels**: Adapt level layouts for smaller screen
5. **Text**: Implement Chinese font rendering system

## Tools

### Disassembler
```bash
python3 tools/disasm_nes.py prg.bin
```

### Graphics Extraction
```bash
# Extract all tiles
python3 tools/extract_chr.py chr.bin output_dir

# Create tileset atlas
python3 tools/extract_chr.py chr.bin --tileset atlas.png
```

### Graphics Conversion
```bash
# Convert all graphics
python3 tools/convert_graphics.py chr.bin output_dir --all

# Extract specific ranges
python3 tools/convert_graphics.py chr.bin output_dir --sprites 0 128 --bg 128 128
```

## Legal

This is a reverse engineering project for educational purposes. The original game is copyright Bandai/Namco. This port does not include any original copyrighted assets - all graphics and code are recreated from analysis.

## Credits

- Original Game: Bandai (1988), "Saint Seiya: Ougon Densetsu"
- Reverse Engineering & Port: [Your Name]
- Tools: RGBDS, Python
- Reference: GBDev Pan Docs, NESDev Wiki

## License

Educational/Research use only. Not for commercial distribution.

---

**Branch**: `saint001` (Game Boy port branch)
**Demo**: Built ROM demonstrates title screen, basic movement, and combat
