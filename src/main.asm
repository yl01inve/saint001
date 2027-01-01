;==============================================================================
; Saint Seiya (聖鬥士星矢) - Game Boy Port Main Assembly File
; Includes all modules for single-file assembly
;==============================================================================

    INCLUDE "src/include/hardware.inc"

;==============================================================================
; CONSTANTS SECTION (assembled first, globally visible)
;==============================================================================
    SECTION "Constants", ROM0

DEF ANIM_PLAYER_IDLE      EQU $00
DEF ANIM_PLAYER_WALK1     EQU $04
DEF ANIM_PLAYER_WALK2     EQU $08
DEF ANIM_PLAYER_ATTACK1   EQU $10
DEF ANIM_PLAYER_ATTACK2   EQU $14
DEF ANIM_PLAYER_SPECIAL1  EQU $20
DEF ANIM_PLAYER_SPECIAL2  EQU $24

DEF PLAYER_STATE_IDLE     EQU 0
DEF PLAYER_STATE_WALK     EQU 1
DEF PLAYER_STATE_ATTACK   EQU 2
DEF PLAYER_STATE_SPECIAL  EQU 3
DEF PLAYER_STATE_HURT     EQU 4
DEF PLAYER_STATE_DEAD     EQU 5

DEF MAX_ENEMIES           EQU 8
DEF ENEMY_STRUCT_SIZE     EQU 16

DEF GAME_STATE_TITLE    EQU 0
DEF GAME_STATE_PLAYING  EQU 1
DEF GAME_STATE_PAUSE    EQU 2
DEF GAME_STATE_GAMEOVER EQU 3

DEF TILE_FONT_START       EQU $00
DEF TILE_CHINESE_START    EQU $80

DEF TILE_PLAYER_IDLE1     EQU $100
DEF TILE_PLAYER_IDLE2     EQU $102
DEF TILE_PLAYER_IDLE3     EQU $104
DEF TILE_PLAYER_IDLE4     EQU $106
DEF TILE_PLAYER_WALK1     EQU $108
DEF TILE_PLAYER_WALK2     EQU $10A
DEF TILE_PLAYER_WALK3     EQU $10C
DEF TILE_PLAYER_WALK4     EQU $10E
DEF TILE_PLAYER_ATTACK1   EQU $110
DEF TILE_PLAYER_ATTACK2   EQU $112
DEF TILE_PLAYER_SPECIAL1  EQU $114
DEF TILE_PLAYER_SPECIAL2  EQU $116
DEF TILE_PLAYER_HURT      EQU $118
DEF TILE_PLAYER_VICTORY   EQU $11A

DEF TILE_ENEMY_GENERIC1   EQU $120
DEF TILE_ENEMY_GENERIC2   EQU $122

DEF TILE_PROJECTILE_METEOR EQU $130
DEF TILE_EFFECT_COSMO1    EQU $132
DEF TILE_EFFECT_COSMO2    EQU $134
DEF TILE_EFFECT_SPARKLE   EQU $136

DEF TILE_BG_WHITE         EQU $140
DEF TILE_BG_LIGHT_GRAY    EQU $141
DEF TILE_BG_DARK_GRAY     EQU $142
DEF TILE_BG_BLACK         EQU $143
DEF TILE_BG_BORDER_H      EQU $144
DEF TILE_BG_BORDER_V      EQU $145
DEF TILE_BG_CORNER_TL     EQU $146
DEF TILE_BG_CORNER_TR     EQU $147
DEF TILE_BG_CORNER_BL     EQU $148
DEF TILE_BG_CORNER_BR     EQU $149
DEF TILE_BG_FLOOR         EQU $14A
DEF TILE_BG_WALL          EQU $14B
DEF TILE_BG_STAR1         EQU $14C
DEF TILE_BG_STAR2         EQU $14D

DEF TILE_HP_BAR_FULL      EQU $150
DEF TILE_HP_BAR_EMPTY     EQU $151
DEF TILE_HP_BAR_QUARTER   EQU $152
DEF TILE_HP_BAR_HALF      EQU $153
DEF TILE_HP_BAR_3QUARTER  EQU $154
DEF TILE_COSMO_BAR_FULL   EQU $155
DEF TILE_COSMO_BAR_EMPTY  EQU $156
DEF TILE_ICON_PEGASUS     EQU $157
DEF TILE_NUM_SMALL_0      EQU $158

DEF TILE_TITLE_LOGO       EQU $170
DEF TILE_TITLE_PEGASUS    EQU $180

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

;==============================================================================
; HARDWARE INITIALIZATION
;==============================================================================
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

;==============================================================================
; GAME INITIALIZATION
;==============================================================================
    SECTION "Game Init", ROM0

InitGame:
    call InitGameState
    call LoadTitleGraphics
    call InitTitleScreen
    ret

;==============================================================================
; FRAME UPDATE (called every V-Blank)
;==============================================================================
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

;==============================================================================
; V-BLANK INTERRUPT HANDLER
;==============================================================================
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

;==============================================================================
; OTHER INTERRUPT HANDLERS
;==============================================================================
LCDCHandler:
    reti

TimerHandler:
    reti

SerialHandler:
    reti

JoypadHandler:
    reti

;==============================================================================
; UTILITY FUNCTIONS
;==============================================================================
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

;==============================================================================
; RAM VARIABLES (WRAM0)
;==============================================================================
    SECTION "Game Variables", WRAM0

wGameState:       DB
wFrameCounter:    DB
wJoypadCurrent:   DB
wJoypadPrevious:  DB
wJoypadPressed:   DB
wJoypadReleased:  DB

;------------------------------------------------------------------------------
; OAM Buffer (in WRAM, copied to OAM via DMA)
;------------------------------------------------------------------------------
    SECTION "OAM Buffer", WRAM0[$C100]

wOAMBuffer:       DS 160

;==============================================================================
; JOYPAD HANDLING
;==============================================================================
    SECTION "Joypad Code", ROM0

UpdateJoypad:
    ; Save previous state
    ld a, [wJoypadCurrent]
    ld [wJoypadPrevious], a

    ; Read direction keys (P14 = 0)
    ld a, $10
    ld [rP1], a
    ld a, [rP1]
    ld a, [rP1]
    ld a, [rP1]
    cpl
    and $0F
    swap a
    ld b, a

    ; Read button keys (P15 = 0)
    ld a, $20
    ld [rP1], a
    ld a, [rP1]
    ld a, [rP1]
    ld a, [rP1]
    ld a, [rP1]
    ld a, [rP1]
    ld a, [rP1]
    cpl
    and $0F
    or b

    ; Store current state
    ld [wJoypadCurrent], a

    ; Calculate pressed (current & ~previous)
    ld b, a
    ld a, [wJoypadPrevious]
    cpl
    and b
    ld [wJoypadPressed], a

    ; Calculate released (~current & previous)
    ld a, [wJoypadCurrent]
    cpl
    ld b, a
    ld a, [wJoypadPrevious]
    and b
    ld [wJoypadReleased], a

    ; Reset joypad select bits
    ld a, $30
    ld [rP1], a
    ret

JoypadIsPressed:
    ld b, a
    ld a, [wJoypadCurrent]
    and b
    ret

JoypadWasPressed:
    ld b, a
    ld a, [wJoypadPressed]
    and b
    ret

JoypadWasReleased:
    ld b, a
    ld a, [wJoypadReleased]
    and b
    ret

WaitForButton:
    call UpdateJoypad
    ld a, [wJoypadPressed]
    and a
    jr z, WaitForButton
    ret

WaitForSpecificButton:
    ld b, a
.loop:
    call UpdateJoypad
    ld a, [wJoypadPressed]
    and b
    jr z, .loop
    ret

;==============================================================================
; GAME STATE MANAGEMENT
;==============================================================================
    SECTION "Game State Code", ROM0

InitGameState:
    xor a
    ld [wGameState], a
    ld [wFrameCounter], a
    ret

InitTitleScreen:
    call ClearVRAM
    call LoadTitleTiles
    call LoadTitleTilemap
    call LoadTitlePalette
    call ClearOAM

    xor a
    ld [wTitleAnimFrame], a
    ld [wTitleAnimTimer], a
    ret

UpdateTitleScreen:
    call UpdateTitleAnimation

    ld a, JOY_MASK_START
    call JoypadWasPressed
    ret nz

    ld a, GAME_STATE_PLAYING
    ld [wGameState], a
    call InitGameplay
    ret

UpdateTitleAnimation:
    ld a, [wTitleAnimTimer]
    inc a
    ld [wTitleAnimTimer], a
    cp 30
    ret nz

    xor a
    ld [wTitleAnimTimer], a

    ld a, [wTitleAnimFrame]
    inc a
    cp 4
    jr nz, .store
    xor a
.store:
    ld [wTitleAnimFrame], a
    call AnimateTitleTiles
    ret

LoadTitleTiles:
    ld hl, TitleTiles
    ld de, _TILE_DATA_0
    ld bc, TitleTilesEnd - TitleTiles
    call MemCopy
    ret

LoadTitleTilemap:
    ld hl, TitleTilemap
    ld de, _TILE_MAP_0
    ld bc, TitleTilemapEnd - TitleTilemap
    call MemCopy
    ret

LoadTitlePalette:
    ld a, DEFAULT_BGP
    ld [rBGP], a
    ret

AnimateTitleTiles:
    ret

InitGameplay:
    call ClearVRAM
    call LoadGameplayTiles
    call LoadLevelTilemap
    call InitPlayer
    call InitEnemies
    call InitHUD
    call Audio_PlayBGM
    ret

UpdateGameplay:
    call UpdatePlayer
    call UpdateEnemies
    call UpdateProjectiles
    call CheckCollisions
    call UpdateHUD

    ld a, JOY_MASK_START
    call JoypadWasPressed
    ret nz

    ld a, GAME_STATE_PAUSE
    ld [wGameState], a
    ret

UpdatePause:
    ld a, JOY_MASK_START
    call JoypadWasPressed
    ret nz

    ld a, GAME_STATE_PLAYING
    ld [wGameState], a
    ret

UpdateGameOver:
    call UpdateGameOverAnimation

    ld a, JOY_MASK_START
    call JoypadWasPressed
    ret nz

    ld a, GAME_STATE_TITLE
    ld [wGameState], a
    call InitTitleScreen
    ret

;==============================================================================
; PLAYER CHARACTER (Seiya/Pegasus Saint)
;==============================================================================
InitPlayer:
    ld a, 20
    ld [wPlayerX], a
    ld a, 10
    ld [wPlayerY], a
    ld a, 100
    ld [wPlayerHP], a
    ld [wPlayerMaxHP], a
    ld a, 50
    ld [wPlayerCosmo], a
    ld [wPlayerMaxCosmo], a
    ld a, 1
    ld [wPlayerSaint], a
    xor a
    ld [wPlayerState], a
    ld [wPlayerAnimFrame], a
    ld [wPlayerAnimTimer], a
    ld [wPlayerInvincible], a
    ld [wPlayerFacingRight], a
    ret

UpdatePlayer:
    call HandlePlayerInput
    call UpdatePlayerAnimation
    call UpdatePlayerPosition

    ld a, [wPlayerInvincible]
    and a
    jr z, .noInvinc
    dec a
    ld [wPlayerInvincible], a
.noInvinc:
    ret

HandlePlayerInput:
    ld a, [wJoypadCurrent]

    bit JOY_RIGHT, a
    jr z, .checkLeft
    ld a, [wPlayerX]
    cp 28
    jr nc, .checkLeft
    inc a
    ld [wPlayerX], a
    ld a, 1
    ld [wPlayerFacingRight], a
.checkLeft:
    bit JOY_LEFT, a
    jr z, .checkUp
    ld a, [wPlayerX]
    cp 2
    jr c, .checkUp
    dec a
    ld [wPlayerX], a
    xor a
    ld [wPlayerFacingRight], a
.checkUp:
    bit JOY_UP, a
    jr z, .checkDown
    ld a, [wPlayerY]
    cp 2
    jr c, .checkDown
    dec a
    ld [wPlayerY], a
.checkDown:
    bit JOY_DOWN, a
    jr z, .checkAttack
    ld a, [wPlayerY]
    cp 16
    jr nc, .checkAttack
    inc a
    ld [wPlayerY], a

.checkAttack:
    ld a, JOY_MASK_A
    call JoypadWasPressed
    jr z, .checkSpecial
    call PlayerAttack_Light
    ret

.checkSpecial:
    ld a, JOY_MASK_B
    call JoypadWasPressed
    jr z, .done
    call PlayerAttack_Special
.done:
    ret

PlayerAttack_Light:
    ld a, [wPlayerCosmo]
    cp 5
    ret c
    sub 5
    ld [wPlayerCosmo], a
    call CreatePlayerProjectile
    ret

PlayerAttack_Special:
    ld a, [wPlayerCosmo]
    cp 30
    ret c
    sub 30
    ld [wPlayerCosmo], a
    ld a, PLAYER_STATE_SPECIAL
    ld [wPlayerState], a
    ld a, 60
    ld [wPlayerInvincible], a
    call CreateSpecialEffect
    ret

UpdatePlayerAnimation:
    ld a, [wPlayerAnimTimer]
    inc a
    ld [wPlayerAnimTimer], a
    cp 8
    ret nz

    xor a
    ld [wPlayerAnimTimer], a

    ld a, [wPlayerAnimFrame]
    inc a
    cp 4
    jr nz, .store
    xor a
.store:
    ld [wPlayerAnimFrame], a
    ret

UpdatePlayerPosition:
    ld a, [wPlayerX]
    sla a
    sla a
    sla a
    ld [wOAMBuffer + _OAM_X], a

    ld a, [wPlayerY]
    sla a
    sla a
    sla a
    ld [wOAMBuffer + _OAM_Y], a

    ld a, [wPlayerAnimFrame]
    add a, ANIM_PLAYER_IDLE
    ld [wOAMBuffer + _OAM_TILE], a

    ld a, [wPlayerFacingRight]
    and a
    jr z, .facingLeft
    ld a, 0
    jr .setFlags
.facingLeft:
    ld a, 1 << _OAM_FLAG_X_FLIP
.setFlags:
    ld [wOAMBuffer + _OAM_FLAGS], a
    ret

;==============================================================================
; ENEMY SYSTEM
;==============================================================================
InitEnemies:
    ld hl, wEnemies
    ld bc, ENEMY_STRUCT_SIZE * MAX_ENEMIES
    xor a
    call MemSet
    ret

UpdateEnemies:
    ld hl, wEnemies
    ld b, MAX_ENEMIES
.enemyLoop:
    ld a, [hl]
    and a
    jr z, .nextEnemy

    push hl
    push bc
    call UpdateSingleEnemy
    pop bc
    pop hl

.nextEnemy:
    ld de, ENEMY_STRUCT_SIZE
    add hl, de
    dec b
    jr nz, .enemyLoop
    ret

UpdateSingleEnemy:
    ret

;==============================================================================
; PROJECTILE SYSTEM
;==============================================================================
UpdateProjectiles:
    ret

CreatePlayerProjectile:
    ret

CreateSpecialEffect:
    ret

;==============================================================================
; COLLISION DETECTION
;==============================================================================
CheckCollisions:
    ret

;==============================================================================
; HUD SYSTEM
;==============================================================================
InitHUD:
    ret

UpdateHUD:
    ret

;==============================================================================
; GAME OVER
;==============================================================================
UpdateGameOverAnimation:
    ret

;==============================================================================
; VRAM UTILITIES
;==============================================================================
ClearVRAM:
    ld hl, _VRAM
    ld bc, _VRAM_SIZE
    xor a
    call MemSet
    ret

ClearOAM:
    ld hl, wOAMBuffer
    ld bc, 160
    xor a
    call MemSet
    ret



;==============================================================================
; GAMEPLAY VARIABLES
;==============================================================================
    SECTION "Gameplay Variables", WRAM0

wPlayerX:           DB
wPlayerY:           DB
wPlayerHP:          DB
wPlayerMaxHP:       DB
wPlayerCosmo:       DB
wPlayerMaxCosmo:    DB
wPlayerSaint:       DB
wPlayerState:       DB
wPlayerAnimFrame:   DB
wPlayerAnimTimer:   DB
wPlayerInvincible:  DB
wPlayerFacingRight: DB

wTitleAnimFrame:    DB
wTitleAnimTimer:    DB

wEnemies:           DS ENEMY_STRUCT_SIZE * MAX_ENEMIES
wProjectiles:       DS 32

;==============================================================================
; AUDIO SYSTEM
;==============================================================================
    SECTION "Audio Code", ROM0

Audio_Init:
    ld a, $80
    ld [rNR52], a
    ld a, $77
    ld [rNR50], a
    ld a, $FF
    ld [rNR51], a

    xor a
    ld [wAudioState], a
    ld [wMusicBank], a
    ld [wMusicTempo], a
    ld [wMusicRow], a
    ld [wMusicSpeed], a
    ld a, 6
    ld [wMusicSpeed], a
    ret

Audio_PlayBGM:
    push af
    call Audio_StopBGM
    pop af
    ld [wCurrentMusicID], a
    ld a, AUDIO_STATE_PLAYING
    ld [wAudioState], a
    call Audio_GetMusicPointer
    ret

Audio_StopBGM:
    xor a
    ld [rNR12], a
    ld [rNR22], a
    ld [rNR32], a
    ld [rNR42], a
    ld [wAudioState], a
    ret

Audio_Update:
    ld a, [wAudioState]
    cp AUDIO_STATE_PLAYING
    ret nz

    ld a, [wMusicTempo]
    inc a
    ld [wMusicTempo], a
    ld b, a
    ld a, [wMusicSpeed]
    cp b
    jr nz, .noRowAdvance

    xor a
    ld [wMusicTempo], a
    call Audio_AdvanceRow

.noRowAdvance:
    call Audio_UpdateChannel1
    call Audio_UpdateChannel2
    call Audio_UpdateChannel3
    call Audio_UpdateChannel4
    ret

DEF AUDIO_STATE_STOPPED   EQU 0
DEF AUDIO_STATE_PLAYING   EQU 1
DEF AUDIO_STATE_PAUSED    EQU 2

DEF CH_STRUCT_SIZE        EQU 16

Audio_GetMusicPointer:
    ld a, [wCurrentMusicID]
    rlca
    ld e, a
    ld d, 0
    ld hl, MusicPointerTable
    add hl, de
    ld a, [hl+]
    ld h, [hl]
    ld l, a
    ld a, l
    ld [wMusicPatternPtr], a
    ld a, h
    ld [wMusicPatternPtr + 1], a
    ret

MusicPointerTable:
    DW Music_Title
    DW Music_Stage1
    DW Music_Battle
    DW Music_Boss
    DW Music_GameOver
    DW Music_Victory

Audio_AdvanceRow:
    ld a, [wMusicRow]
    inc a
    cp 64
    jr nz, .notEnd
    xor a
    ld [wMusicRow], a
    ld hl, wMusicPatternPtr
    inc hl
    inc hl
    ld a, [hl]
    cp $FF
    jr nz, .notEnd
    ld hl, wMusicPatternPtr
    dec hl
    dec hl
    ld a, [wCurrentMusicID]
    call Audio_GetMusicPointer
.notEnd:
    ld [wMusicRow], a
    call Audio_LoadRow
    ret

Audio_LoadRow:
    ld a, [wMusicPatternPtr]
    ld l, a
    ld a, [wMusicPatternPtr + 1]
    ld h, a
    ld a, [wMusicRow]
    ld e, a
    ld d, 0
    add hl, de
    add hl, de
    add hl, de
    add hl, de

    ld a, [hl+]
    ld [wCh1Note], a
    ld a, [hl+]
    ld [wCh1Instrument], a
    ld a, [hl+]
    ld [wCh1Volume], a
    ld a, [hl+]
    ld [wCh1Effect], a

    ld a, [hl+]
    ld [wCh2Note], a
    ld a, [hl+]
    ld [wCh2Instrument], a
    ld a, [hl+]
    ld [wCh2Volume], a
    ld a, [hl+]
    ld [wCh2Effect], a

    ld a, [hl+]
    ld [wCh3Note], a
    ld a, [hl+]
    ld [wCh3Instrument], a
    ld a, [hl+]
    ld [wCh3Volume], a
    ld a, [hl+]
    ld [wCh3Effect], a

    ld a, [hl+]
    ld [wCh4Note], a
    ld a, [hl+]
    ld [wCh4Instrument], a
    ld a, [hl+]
    ld [wCh4Volume], a
    ld a, [hl+]
    ld [wCh4Effect], a

    call Audio_TriggerChannel1
    call Audio_TriggerChannel2
    call Audio_TriggerChannel3
    call Audio_TriggerChannel4
    ret

Audio_TriggerChannel1:
    ld a, [wCh1Note]
    and a
    jr z, .rest
    call NoteToFreq
    ld a, l
    ld [wCh1Freq], a
    ld a, h
    ld [wCh1Freq + 1], a
    ld [rNR13], a
    ld a, l
    or $80
    ld [rNR14], a
    ld a, [wCh1Volume]
    ld [rNR12], a
    ld a, [wCh1Instrument]
    ld [rNR11], a
    ret
.rest:
    xor a
    ld [rNR12], a
    ret

Audio_UpdateChannel1:
    ret

Audio_TriggerChannel2:
    ld a, [wCh2Note]
    and a
    jr z, .rest
    call NoteToFreq
    ld a, l
    ld [wCh2Freq], a
    ld a, h
    ld [wCh2Freq + 1], a
    ld [rNR23], a
    ld a, l
    or $80
    ld [rNR24], a
    ld a, [wCh2Volume]
    ld [rNR22], a
    ld a, [wCh2Instrument]
    ld [rNR21], a
    ret
.rest:
    xor a
    ld [rNR22], a
    ret

Audio_UpdateChannel2:
    ret

Audio_TriggerChannel3:
    ld a, [wCh3Note]
    and a
    jr z, .rest
    call NoteToFreq
    ld a, l
    ld [wCh3Freq], a
    ld a, h
    ld [wCh3Freq + 1], a
    ld [rNR33], a
    ld a, l
    or $80
    ld [rNR34], a
    ld a, [wCh3Volume]
    ld [rNR32], a
    ld a, [wCh3Instrument]
    ld [rNR31], a
    ld a, $80
    ld [rNR30], a
    ret
.rest:
    xor a
    ld [rNR30], a
    ret

Audio_UpdateChannel3:
    ret

Audio_TriggerChannel4:
    ld a, [wCh4Note]
    and a
    jr z, .rest
    ld a, [wCh4Note]
    ld [rNR43], a
    ld a, [wCh4Volume]
    ld [rNR42], a
    ld a, [wCh4Instrument]
    ld [rNR41], a
    ld a, $80
    ld [rNR44], a
    ret
.rest:
    xor a
    ld [rNR42], a
    ret

Audio_UpdateChannel4:
    ret

NoteToFreq:
    push bc
    push de
    dec a
    ld e, a
    ld d, 0
    ld hl, NoteFreqTable
    add hl, de
    add hl, de
    ld a, [hl+]
    ld h, [hl]
    ld l, a
    pop de
    pop bc
    ret

NoteFreqTable:
    DW $777, $713, $6B5, $65B, $605, $5B4, $567, $51E, $4D9, $497, $458, $41C
    DW $3E3, $3AC, $378, $347, $319, $2ED, $2C3, $29C, $277, $254, $233, $214
    DW $1F7, $1DC, $1C2, $1AA, $193, $181, $16F, $15E, $14E, $13F, $130, $122
    DW $115, $109, $0FD, $0F2, $0E7, $0DD, $0D3, $0CA, $0C1, $0B8, $0B0, $0A8
    DW $0A0, $099, $092, $08C, $085, $07F, $079, $074, $06F, $06B, $066, $062
    DW $05E, $05A, $056, $052, $04F, $04C, $049, $046, $043, $041, $03E, $03C
    DW $03A, $038, $036, $034, $032, $031, $02F, $02E, $02C, $02B, $029, $028
    DW $027, $026, $024, $023, $022, $021, $020, $01E, $01D, $01C, $01B, $01A

Audio_PlaySFX:
    ret

DEF SFX_JUMP        EQU 1
DEF SFX_ATTACK      EQU 2
DEF SFX_HIT         EQU 3
DEF SFX_COSMO       EQU 4
DEF SFX_MENU        EQU 5
DEF SFX_SELECT      EQU 6
DEF SFX_DAMAGE      EQU 7
DEF SFX_DEATH       EQU 8
DEF SFX_POWERUP     EQU 9

    SECTION "Music Data", ROMX

Music_Title:
    DB 60, 1, 15, 0,  0, 0, 0, 0,  48, 2, 12, 0,  36, 3, 10, 0
    DB 62, 1, 15, 0,  0, 0, 0, 0,  50, 2, 12, 0,  38, 3, 10, 0
    DB 64, 1, 15, 0,  0, 0, 0, 0,  52, 2, 12, 0,  40, 3, 10, 0
    DB 65, 1, 15, 0,  0, 0, 0, 0,  53, 2, 12, 0,  41, 3, 10, 0
    DW $FFFF

Music_Stage1:
    DW $FFFF

Music_Battle:
    DW $FFFF

Music_Boss:
    DW $FFFF

Music_GameOver:
    DW $FFFF

Music_Victory:
    DW $FFFF

    SECTION "Audio Variables", WRAM0

wAudioState:        DB
wCurrentMusicID:    DB
wMusicBank:         DB
wMusicPatternPtr:   DW
wMusicTempo:        DB
wMusicRow:          DB
wMusicSpeed:        DB

wCh1Note:           DB
wCh1Instrument:     DB
wCh1Volume:         DB
wCh1Effect:         DB
wCh1EffectParam:    DB
wCh1Freq:           DW

wCh2Note:           DB
wCh2Instrument:     DB
wCh2Volume:         DB
wCh2Effect:         DB
wCh2EffectParam:    DB
wCh2Freq:           DW

wCh3Note:           DB
wCh3Instrument:     DB
wCh3Volume:         DB
wCh3Effect:         DB
wCh3EffectParam:    DB
wCh3Freq:           DW

wCh4Note:           DB
wCh4Instrument:     DB
wCh4Volume:         DB
wCh4Effect:         DB
wCh4EffectParam:    DB

;==============================================================================
; GRAPHICS DATA
;==============================================================================
    SECTION "Font Tiles", ROMX

FontTiles:
    DS 96 * 16, 0
FontTilesEnd:

    SECTION "Chinese Font", ROMX

ChineseFontTiles:
    DS 10 * 16, 0
ChineseFontTilesEnd:

    SECTION "Player Sprites", ROMX

PlayerIdle1:
    DS 2 * 16, 0
PlayerIdle2:
    DS 2 * 16, 0
PlayerIdle3:
    DS 2 * 16, 0
PlayerIdle4:
    DS 2 * 16, 0
PlayerWalk1:
    DS 2 * 16, 0
PlayerWalk2:
    DS 2 * 16, 0
PlayerWalk3:
    DS 2 * 16, 0
PlayerWalk4:
    DS 2 * 16, 0
PlayerAttack1:
    DS 2 * 16, 0
PlayerAttack2:
    DS 2 * 16, 0
PlayerSpecial1:
    DS 2 * 16, 0
PlayerSpecial2:
    DS 2 * 16, 0
PlayerHurt:
    DS 2 * 16, 0
PlayerVictory:
    DS 2 * 16, 0
PlayerSpritesEnd:

    SECTION "Enemy Sprites", ROMX

EnemyGeneric1:
    DS 2 * 16, 0
EnemyGeneric2:
    DS 2 * 16, 0
EnemySpritesEnd:

    SECTION "Effect Sprites", ROMX

ProjectileMeteor:
    DS 2 * 16, 0
EffectCosmo1:
    DS 2 * 16, 0
EffectCosmo2:
    DS 2 * 16, 0
EffectSparkle:
    DS 2 * 16, 0
EffectSpritesEnd:

    SECTION "Background Tiles", ROMX

TileWhite:
    DS 16, 0
TileLightGray:
    DS 16, 0
TileDarkGray:
    DS 16, 0
TileBlack:
    DS 16, 0
TileBorderH:
    DS 16, 0
TileBorderV:
    DS 16, 0
TileCornerTL:
    DS 16, 0
TileCornerTR:
    DS 16, 0
TileCornerBL:
    DS 16, 0
TileCornerBR:
    DS 16, 0
TileFloor:
    DS 16, 0
TileWall:
    DS 16, 0
TileStar1:
    DS 16, 0
TileStar2:
    DS 16, 0
BackgroundTilesEnd:

    SECTION "UI Tiles", ROMX

HPBarFull:
    DS 16, 0
HPBarEmpty:
    DS 16, 0
HPBarQuarter:
    DS 16, 0
HPBarHalf:
    DS 16, 0
HPBarThreeQuarter:
    DS 16, 0
CosmoBarFull:
    DS 16, 0
CosmoBarEmpty:
    DS 16, 0
IconPegasus:
    DS 2 * 16, 0
NumberSmall0:
    DS 10, 0
; ... up to NumberSmall9
UITilesEnd:

    SECTION "Title Screen Tiles", ROMX

TitleTiles:
TitleLogoTiles:
    DS 5 * 16, 0
TitlePegasus:
    DS 2 * 16, 0
TitleTilesEnd:

;==============================================================================
; TILEMAP DATA
;==============================================================================
    SECTION "Title Tilemap", ROMX

TitleTilemap:
    REPT 2
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    REPT 8
        DB TILE_BG_STAR1
    ENDR
    DB TILE_TITLE_LOGO + 0
    DB TILE_TITLE_LOGO + 1
    DB TILE_TITLE_LOGO + 2
    DB TILE_TITLE_LOGO + 3
    DB TILE_TITLE_LOGO + 4
    REPT 8
        DB TILE_BG_STAR1
    ENDR

    REPT 10
        DB TILE_BG_STAR1
    ENDR
    DB TILE_TITLE_PEGASUS + 0
    DB TILE_TITLE_PEGASUS + 1
    REPT 10
        DB TILE_BG_STAR1
    ENDR

    REPT 5
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    REPT 6
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $50
    DB TILE_FONT_START + $52
    DB TILE_FONT_START + $45
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $53
    DB TILE_BG_STAR1
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $54
    DB TILE_FONT_START + $41
    DB TILE_FONT_START + $52
    DB TILE_FONT_START + $54
    REPT 6
        DB TILE_BG_STAR1
    ENDR

    REPT 6
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    REPT 4
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $A3
    DB TILE_FONT_START + $B2
    DB TILE_FONT_START + $B9
    DB TILE_FONT_START + $B9
    DB TILE_FONT_START + $B5
    DB TILE_FONT_START + $20
    DB TILE_FONT_START + $42
    DB TILE_FONT_START + $41
    DB TILE_FONT_START + $4E
    DB TILE_FONT_START + $44
    DB TILE_FONT_START + $41
    DB TILE_FONT_START + $49
    REPT 10
        DB TILE_BG_STAR1
    ENDR

    REPT 15
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

TitleTilemapEnd:

    SECTION "Level 1 Tilemap", ROMX

Level1Tilemap:
    REPT 6
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    REPT 3
    REPT 32
        DB TILE_BG_DARK_GRAY
    ENDR
    ENDR

    REPT 4
    REPT 32
        DB TILE_BG_FLOOR
    ENDR
    ENDR

    REPT 19
    REPT 32
        DB TILE_BG_WALL
    ENDR
    ENDR

Level1TilemapEnd:

    SECTION "Level 2 Tilemap", ROMX

Level2Tilemap:
    REPT 18
    REPT 32
        DB TILE_BG_LIGHT_GRAY
    ENDR
    ENDR

    REPT 14
    REPT 32
        DB TILE_BG_WALL
    ENDR
    ENDR

Level2TilemapEnd:

    SECTION "Level 3 Tilemap", ROMX

Level3Tilemap:
    REPT 12
    REPT 32
        DB TILE_BG_WHITE
    ENDR
    ENDR

Level3TilemapEnd:

    SECTION "Game Over Tilemap", ROMX

GameOverTilemap:
    REPT 6
    REPT 32
        DB TILE_BG_BLACK
    ENDR
    ENDR

    REPT 4
        DB TILE_BG_BLACK
    ENDR
    DB TILE_FONT_START + $47
    DB TILE_FONT_START + $41
    DB TILE_FONT_START + $4D
    DB TILE_FONT_START + $45
    DB TILE_FONT_START + $20
    DB TILE_FONT_START + $4F
    DB TILE_FONT_START + $56
    DB TILE_FONT_START + $45
    DB TILE_FONT_START + $52
    REPT 16
        DB TILE_BG_BLACK
    ENDR

    REPT 2
    REPT 32
        DB TILE_BG_BLACK
    ENDR
    ENDR

    REPT 4
        DB TILE_BG_BLACK
    ENDR
    DB TILE_FONT_START + $50
    DB TILE_FONT_START + $52
    DB TILE_FONT_START + $45
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $20
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $54
    DB TILE_FONT_START + $41
    DB TILE_FONT_START + $52
    DB TILE_FONT_START + $54
    REPT 16
        DB TILE_BG_BLACK
    ENDR

    REPT 18
    REPT 32
        DB TILE_BG_BLACK
    ENDR
    ENDR

GameOverTilemapEnd:

    SECTION "Victory Tilemap", ROMX

VictoryTilemap:
    REPT 4
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    REPT 4
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $56
    DB TILE_FONT_START + $49
    DB TILE_FONT_START + $43
    DB TILE_FONT_START + $54
    DB TILE_FONT_START + $4F
    DB TILE_FONT_START + $52
    DB TILE_FONT_START + $59
    DB TILE_FONT_START + $21
    REPT 16
        DB TILE_BG_STAR1
    ENDR

    REPT 2
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    REPT 4
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $45
    DB TILE_FONT_START + $49
    DB TILE_FONT_START + $59
    DB TILE_FONT_START + $41
    DB TILE_FONT_START + $20
    DB TILE_FONT_START + $4C
    DB TILE_FONT_START + $45
    DB TILE_FONT_START + $4F
    DB TILE_FONT_START + $53
    REPT 16
        DB TILE_BG_STAR1
    ENDR

    REPT 20
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

VictoryTilemapEnd:

    SECTION "HUD Tilemap", ROMX

HUDTilemap:
    DB TILE_FONT_START + $48
    DB TILE_FONT_START + $50
    DB TILE_FONT_START + $3A
    REPT 10
        DB TILE_HP_BAR_EMPTY
    ENDR
    REPT 10
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $4C
    DB TILE_FONT_START + $3A
    DB TILE_NUM_SMALL_0 + 3

    DB TILE_FONT_START + $43
    DB TILE_FONT_START + $4F
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $4D
    DB TILE_FONT_START + $4F
    DB TILE_FONT_START + $3A
    REPT 10
        DB TILE_COSMO_BAR_EMPTY
    ENDR
    REPT 10
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $53
    DB TILE_FONT_START + $43
    DB TILE_FONT_START + $4F
    DB TILE_FONT_START + $52
    DB TILE_FONT_START + $45
    DB TILE_FONT_START + $3A
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0

    REPT 16
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

HUDTilemapEnd:

;==============================================================================
; Load Functions for Graphics/Tilemaps
;==============================================================================
    SECTION "Load Functions", ROM0

LoadTitleGraphics:
    ret

LoadGameplayTiles:
    ret

LoadLevelTilemap:
    ret

;==============================================================================
; End of main.asm
;==============================================================================
