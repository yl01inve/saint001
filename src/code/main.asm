;==============================================================================
; Saint Seiya (聖鬥士星矢) - Game Boy Port Main Entry Point
; DMG-01 Compatible
; No gameplay modifications - Faithful port from NES
;==============================================================================

    INCLUDE "hardware.inc"

;------------------------------------------------------------------------------
; ROM Header (will be fixed by rgbfix)
;------------------------------------------------------------------------------
    SECTION "ROM Header", ROM0[$100]

EntryPoint:
    nop
    jp Start

; Nintendo Logo (required)
    DS $104 - @, 0

; Title (11 chars + 4 manufacturer code)
Title:      DB "SAINT SEIYA"
Manufacturer: DB "01"
CGB_Flag:   DB 0
Licensee:   DB $33, $01
SGB_Flag:   DB 0
Cart_Type:  DB 0
ROM_Size:   DB 0
RAM_Size:   DB 0
Dest_Code:  DB 1
Old_Lic:    DB $33
Version:    DB 0
Checksum:   DS 1
Global_Checksum: DS 2

;------------------------------------------------------------------------------
; Interrupt Vectors
;------------------------------------------------------------------------------
    SECTION "V-Blank Interrupt", ROM0[$0040]
    jp VBlankHandler

    SECTION "LCDC Interrupt", ROM0[$0048]
    jp LCDCHandler

    SECTION "Timer Interrupt", ROM0[$0050]
    jp TimerHandler

    SECTION "Serial Interrupt", ROM0[$0058]
    jp SerialHandler

    SECTION "Joypad Interrupt", ROM0[$0060]
    jp JoypadHandler

;------------------------------------------------------------------------------
; Main Program Start
;------------------------------------------------------------------------------
    SECTION "Main", ROM0[$0150]

Start:
    di
    ld sp, $FFFE

    ; Wait for V-Blank to safely disable LCD
.waitVBlank:
    ld a, [rLY]
    cp 144
    jr nz, .waitVBlank

    ; Disable LCD
    xor a
    ld [rLCDC], a

    ; Initialize hardware
    call InitHardware

    ; Initialize game systems
    call InitGame

    ; Enable V-Blank interrupt
    ld a, 1 << IEF_VBLANK
    ld [rIE], a

    ; Enable interrupts
    ei

    ; Enable LCD
    ld a, LCDCF_ON | LCDCF_BGON | LCDCF_OBJON | LCDCF_OBJ16
    ld [rLCDC], a

;------------------------------------------------------------------------------
; Main Loop
;------------------------------------------------------------------------------
MainLoop:
    halt
    call FrameUpdate
    jp MainLoop

;------------------------------------------------------------------------------
; Hardware Initialization
;------------------------------------------------------------------------------
    SECTION "Hardware Init", ROM0

InitHardware:
    ; Initialize audio
    ld a, $80
    ld [rNR52], a
    ld a, $77
    ld [rNR50], a
    ld a, $FF
    ld [rNR51], a

    ; Initialize LCDC
    ld a, LCDCF_ON | LCDCF_BGON | LCDCF_OBJON | LCDCF_OBJ16
    ld [rLCDC], a

    ; Initialize palettes
    ld a, DEFAULT_BGP
    ld [rBGP], a
    ld a, DEFAULT_OBP0
    ld [rOBP0], a
    ld a, DEFAULT_OBP1
    ld [rOBP1], a

    ; Clear scroll
    xor a
    ld [rSCX], a
    ld [rSCY], a
    ld [rWX], a
    ld [rWY], a

    ; Clear HRAM
    ld hl, _HRAM
    ld bc, _HRAM_SIZE
    xor a
    call MemSet

    ; Initialize DMA routine in HRAM
    call InitDMARoutine

    ret

InitDMARoutine:
    ld hl, DMARoutine
    ld de, _HRAM
    ld bc, DMARoutineEnd - DMARoutine
    call MemCopy
    ret

; DMA Routine (stored in ROM, copied to HRAM at runtime)
    SECTION "DMA Routine ROM", ROM0

DMARoutine:
    ld a, HIGH(_OAM)
    ld [rDMA], a
    ld a, 40
.wait:
    dec a
    jr nz, .wait
    ret
DMARoutineEnd:

;------------------------------------------------------------------------------
; Game Initialization
;------------------------------------------------------------------------------
    SECTION "Game Init", ROM0

InitGame:
    call InitGameState
    call LoadTitleGraphics
    call InitTitleScreen
    ret

;------------------------------------------------------------------------------
; Frame Update (called every V-Blank)
;------------------------------------------------------------------------------
FrameUpdate:
    call UpdateJoypad

    ld a, [wGameState]
    cp GAME_STATE_TITLE
    jp z, UpdateTitleScreen
    cp GAME_STATE_PLAYING
    jp z, UpdateGameplay
    cp GAME_STATE_PAUSE
    jp z, UpdatePause
    cp GAME_STATE_GAMEOVER
    jp z, UpdateGameOver

    ret

;------------------------------------------------------------------------------
; V-Blank Interrupt Handler
;------------------------------------------------------------------------------
VBlankHandler:
    push af
    push bc
    push de
    push hl

    ; Run DMA transfer for OAM
    call _HRAM

    ; Update audio
    call Audio_Update

    ; Update game timers
    call UpdateTimers

    pop hl
    pop de
    pop bc
    pop af
    reti

;------------------------------------------------------------------------------
; Other Interrupt Handlers
;------------------------------------------------------------------------------
LCDCHandler:
    reti

TimerHandler:
    reti

SerialHandler:
    reti

JoypadHandler:
    reti

;------------------------------------------------------------------------------
; Utility Functions
;------------------------------------------------------------------------------
MemSet:
    ld [hl+], a
    dec bc
    ld a, b
    or c
    jr nz, MemSet
    ret

MemCopy:
    ld a, [hl+]
    ld [de], a
    inc de
    dec bc
    ld a, b
    or c
    jr nz, MemCopy
    ret

UpdateTimers:
    ld hl, wFrameCounter
    inc [hl]
    ret

;------------------------------------------------------------------------------
; RAM Variables (WRAM0)
;------------------------------------------------------------------------------
    SECTION "Game Variables", WRAM0

wGameState:       DB
wFrameCounter:    DB
wJoypadCurrent:   DB
wJoypadPrevious:  DB
wJoypadPressed:   DB
wJoypadReleased:  DB

DEF GAME_STATE_TITLE    EQU 0
DEF GAME_STATE_PLAYING  EQU 1
DEF GAME_STATE_PAUSE    EQU 2
DEF GAME_STATE_GAMEOVER EQU 3

;------------------------------------------------------------------------------
; OAM Buffer (in WRAM, copied to OAM via DMA)
;------------------------------------------------------------------------------
    SECTION "OAM Buffer", WRAM0[$C100]

wOAMBuffer:       DS 160

;==============================================================================
; End of main.asm
;==============================================================================
