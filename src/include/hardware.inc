;==============================================================================
; Saint Seiya (聖鬥士星矢) - Game Boy Hardware Definitions
; DMG-01 (Original Game Boy) Hardware Registers
;==============================================================================

;------------------------------------------------------------------------------
; Memory Map Constants
;------------------------------------------------------------------------------
DEF _VRAM EQU $8000
DEF _VRAM_END EQU $9FFF
DEF _VRAM_SIZE EQU $2000

; Tile Data (VRAM)
DEF _TILE_DATA_0 EQU $8000  ; Tile data $00-$7F (signed addressing in $9000 mode)
DEF _TILE_DATA_1 EQU $8800  ; Tile data $80-$FF (unsigned addressing in $8000 mode)
DEF _TILE_DATA_END EQU $97FF

; Tile Maps (VRAM)
DEF _TILE_MAP_0 EQU $9800  ; Background tile map 0 (32x32 tiles)
DEF _TILE_MAP_1 EQU $9C00  ; Background tile map 1 (32x32 tiles)
DEF _TILE_MAP_END EQU $9FFF

;------------------------------------------------------------------------------
; OAM (Object Attribute Memory)
;------------------------------------------------------------------------------
DEF _OAM EQU $FE00
DEF _OAM_SIZE EQU 160    ; 40 sprites × 4 bytes
DEF _OAM_END EQU $FE9F

; OAM Entry Structure (4 bytes each)
DEF _OAM_Y EQU 0      ; Y position - 16
DEF _OAM_X EQU 1      ; X position - 8
DEF _OAM_TILE EQU 2      ; Tile index
DEF _OAM_FLAGS EQU 3      ; Flags

; OAM Flags (Bit 7-0)
DEF _OAM_FLAG_PRIORITY EQU 7  ; 0=Above BG, 1=Behind BG (colors 1-3)
DEF _OAM_FLAG_Y_FLIP EQU 6  ; Vertical flip
DEF _OAM_FLAG_X_FLIP EQU 5  ; Horizontal flip
DEF _OAM_FLAG_PAL EQU 4  ; Palette (CGB only: 0=OBP0, 1=OBP1)
DEF _OAM_FLAG_BANK EQU 3  ; VRAM Bank (CGB only)
DEF _OAM_FLAG_CGB_PAL EQU 0  ; CGB Palette number (bits 0-2)

;------------------------------------------------------------------------------
; I/O Registers ($FF00-$FF7F)
;------------------------------------------------------------------------------

; Joypad Input ($FF00)
DEF rP1 EQU $FF00

; Serial Transfer ($FF01-$FF02)
DEF rSB EQU $FF01
DEF rSC EQU $FF02

; Timer ($FF04-$FF07)
DEF rDIV EQU $FF04
DEF rTIMA EQU $FF05
DEF rTMA EQU $FF06
DEF rTAC EQU $FF07

; Interrupt Flags ($FF0F)
DEF rIF EQU $FF0F

; Audio ($FF10-$FF3F)
; Channel 1 - Square with Sweep
DEF rNR10 EQU $FF10
DEF rNR11 EQU $FF11
DEF rNR12 EQU $FF12
DEF rNR13 EQU $FF13
DEF rNR14 EQU $FF14

; Channel 2 - Square
DEF rNR21 EQU $FF16
DEF rNR22 EQU $FF17
DEF rNR23 EQU $FF18
DEF rNR24 EQU $FF19

; Channel 3 - Wave
DEF rNR30 EQU $FF1A
DEF rNR31 EQU $FF1B
DEF rNR32 EQU $FF1C
DEF rNR33 EQU $FF1D
DEF rNR34 EQU $FF1E

; Channel 4 - Noise
DEF rNR41 EQU $FF20
DEF rNR42 EQU $FF21
DEF rNR43 EQU $FF22
DEF rNR44 EQU $FF23

; Audio Control
DEF rNR50 EQU $FF24
DEF rNR51 EQU $FF25
DEF rNR52 EQU $FF26

; Wave Pattern RAM ($FF30-$FF3F)
DEF _WAVE_RAM EQU $FF30
DEF _WAVE_RAM_SIZE EQU 16

; LCDC ($FF40-$FF4B)
DEF rLCDC EQU $FF40
DEF rSTAT EQU $FF41
DEF rSCY EQU $FF42
DEF rSCX EQU $FF43
DEF rLY EQU $FF44
DEF rLYC EQU $FF45
DEF rDMA EQU $FF46
DEF rBGP EQU $FF47
DEF rOBP0 EQU $FF48
DEF rOBP1 EQU $FF49
DEF rWY EQU $FF4A
DEF rWX EQU $FF4B

; Bootstrap/IE ($FFFF)
DEF rIE EQU $FFFF

;------------------------------------------------------------------------------
; Interrupt Vectors
;------------------------------------------------------------------------------
DEF V_BLANK EQU $0040
DEF V_LCDC EQU $0048
DEF V_TIMER EQU $0050
DEF V_SERIAL EQU $0058
DEF V_JOYPAD EQU $0060

;------------------------------------------------------------------------------
; LCDC Modes (rSTAT bits 1-0)
;------------------------------------------------------------------------------
DEF LCDC_MODE_HBLANK EQU 0
DEF LCDC_MODE_VBLANK EQU 1
DEF LCDC_MODE_OAM EQU 2
DEF LCDC_MODE_DRAW EQU 3

; LCDC Flags (rLCDC bits)
DEF LCDCF_ON EQU 7
DEF LCDCF_WINMAP EQU 6
DEF LCDCF_WINON EQU 5
DEF LCDCF_TILEDATA EQU 4
DEF LCDCF_BGMAP EQU 3
DEF LCDCF_OBJ16 EQU 2
DEF LCDCF_OBJON EQU 1
DEF LCDCF_BGON EQU 0

; STAT Flags
DEF STATF_LYC EQU 6
DEF STATF_MODE2 EQU 5
DEF STATF_MODE1 EQU 4
DEF STATF_MODE0 EQU 3
DEF STATF_LYC_EQ EQU 2

; Interrupt Enable Flags
DEF IEF_VBLANK EQU 0
DEF IEF_LCDC EQU 1
DEF IEF_TIMER EQU 2
DEF IEF_SERIAL EQU 3
DEF IEF_JOYPAD EQU 4

;------------------------------------------------------------------------------
; Display Constants
;------------------------------------------------------------------------------
DEF SCREEN_WIDTH EQU 160
DEF SCREEN_HEIGHT EQU 144
DEF TILE_WIDTH EQU 8
DEF TILE_HEIGHT EQU 8
DEF TILES_PER_ROW EQU 20
DEF TILES_PER_COL EQU 18
DEF BG_MAP_WIDTH EQU 32
DEF BG_MAP_HEIGHT EQU 32

;------------------------------------------------------------------------------
; Color Palettes (DMG - 4 shades of gray)
;------------------------------------------------------------------------------
DEF PAL_WHITE EQU 0
DEF PAL_LIGHT_GRAY EQU 1
DEF PAL_DARK_GRAY EQU 2
DEF PAL_BLACK EQU 3

DEF DEFAULT_BGP EQU %11100100
DEF DEFAULT_OBP0 EQU %11100100
DEF DEFAULT_OBP1 EQU %11100100

;------------------------------------------------------------------------------
; Joypad Bits
;------------------------------------------------------------------------------
DEF JOY_A EQU 0
DEF JOY_B EQU 1
DEF JOY_SELECT EQU 2
DEF JOY_START EQU 3
DEF JOY_RIGHT EQU 0
DEF JOY_LEFT EQU 1
DEF JOY_UP EQU 2
DEF JOY_DOWN EQU 3

; Combined joypad masks (for wJoypadCurrent - upper nibble buttons, lower nibble directions)
DEF JOY_MASK_RIGHT EQU 1 << JOY_RIGHT
DEF JOY_MASK_LEFT EQU 1 << JOY_LEFT
DEF JOY_MASK_UP EQU 1 << JOY_UP
DEF JOY_MASK_DOWN EQU 1 << JOY_DOWN
DEF JOY_MASK_DPAD EQU $0F
DEF JOY_MASK_A EQU 1 << (JOY_A + 4)
DEF JOY_MASK_B EQU 1 << (JOY_B + 4)
DEF JOY_MASK_SELECT EQU 1 << (JOY_SELECT + 4)
DEF JOY_MASK_START EQU 1 << (JOY_START + 4)
DEF JOY_MASK_BUTTONS EQU $F0
DEF JOY_MASK_ANY EQU $FF

;------------------------------------------------------------------------------
; DMA Transfer
;------------------------------------------------------------------------------
DEF DMA_SOURCE EQU $C000
DEF DMA_DEST EQU _OAM
DEF DMA_LENGTH EQU _OAM_SIZE
DEF DMA_CYCLES EQU 160

;------------------------------------------------------------------------------
; WRAM Sections
;------------------------------------------------------------------------------
DEF _WRAM0 EQU $C000
DEF _WRAM0_END EQU $CFFF
DEF _WRAM1 EQU $D000
DEF _WRAM1_END EQU $DFFF
DEF _WRAM_SIZE EQU $2000

;------------------------------------------------------------------------------
; HRAM
;------------------------------------------------------------------------------
DEF _HRAM EQU $FF80
DEF _HRAM_END EQU $FFFE
DEF _HRAM_SIZE EQU $7F

;------------------------------------------------------------------------------
; MBC1 Registers
;------------------------------------------------------------------------------
DEF MBC1_ROM_BANK EQU $2000
DEF MBC1_RAM_BANK EQU $4000
DEF MBC1_MODE EQU $6000
DEF MBC_RAM_ENABLE EQU $0000

;------------------------------------------------------------------------------
; End of hardware.inc (constants only - no code)
;==============================================================================
