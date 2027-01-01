;==============================================================================
; Saint Seiya - Game State Management
; Title Screen, Gameplay, Pause, Game Over
;==============================================================================

    INCLUDE "hardware.inc"

    SECTION "Game State Code", ROM0

;------------------------------------------------------------------------------
; Game State Initialization
;------------------------------------------------------------------------------
InitGameState:
    xor a
    ld [wGameState], a
    ld [wFrameCounter], a
    ret

;------------------------------------------------------------------------------
; Title Screen
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Gameplay Initialization
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Pause State
;------------------------------------------------------------------------------
UpdatePause:
    ld a, JOY_MASK_START
    call JoypadWasPressed
    ret nz

    ld a, GAME_STATE_PLAYING
    ld [wGameState], a
    ret

;------------------------------------------------------------------------------
; Game Over State
;------------------------------------------------------------------------------
UpdateGameOver:
    call UpdateGameOverAnimation

    ld a, JOY_MASK_START
    call JoypadWasPressed
    ret nz

    ld a, GAME_STATE_TITLE
    ld [wGameState], a
    call InitTitleScreen
    ret

;------------------------------------------------------------------------------
; Player Character (Seiya/Pegasus Saint)
;------------------------------------------------------------------------------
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
    add a, TILE_PLAYER_IDLE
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

;------------------------------------------------------------------------------
; Enemy System
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Projectile System
;------------------------------------------------------------------------------
UpdateProjectiles:
    ret

CreatePlayerProjectile:
    ret

CreateSpecialEffect:
    ret

;------------------------------------------------------------------------------
; Collision Detection
;------------------------------------------------------------------------------
CheckCollisions:
    ret

;------------------------------------------------------------------------------
; HUD System
;------------------------------------------------------------------------------
InitHUD:
    ret

UpdateHUD:
    ret

;------------------------------------------------------------------------------
; Game Over
;------------------------------------------------------------------------------
UpdateGameOverAnimation:
    ret

;------------------------------------------------------------------------------
; VRAM Utilities
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Tile Indices
;------------------------------------------------------------------------------
DEF TILE_PLAYER_IDLE      EQU $00
DEF TILE_PLAYER_WALK1     EQU $04
DEF TILE_PLAYER_WALK2     EQU $08
DEF TILE_PLAYER_ATTACK1   EQU $10
DEF TILE_PLAYER_ATTACK2   EQU $14
DEF TILE_PLAYER_SPECIAL1  EQU $20
DEF TILE_PLAYER_SPECIAL2  EQU $24

DEF PLAYER_STATE_IDLE     EQU 0
DEF PLAYER_STATE_WALK     EQU 1
DEF PLAYER_STATE_ATTACK   EQU 2
DEF PLAYER_STATE_SPECIAL  EQU 3
DEF PLAYER_STATE_HURT     EQU 4
DEF PLAYER_STATE_DEAD     EQU 5

DEF MAX_ENEMIES           EQU 8
DEF ENEMY_STRUCT_SIZE     EQU 16

;------------------------------------------------------------------------------
; Graphics Data (Placeholder)
;------------------------------------------------------------------------------
    SECTION "Title Tiles", ROMX

TitleTiles:
    DS 128 * 16, 0
TitleTilesEnd:

TitleTilemap:
    DS 1024, 0
TitleTilemapEnd:

    SECTION "Gameplay Tiles", ROMX

GameplayTiles:
    DS 256 * 16, 0
GameplayTilesEnd:

    SECTION "Level Tilemaps", ROMX

Level1Tilemap:
    DS 1024, 0
Level1TilemapEnd:

;------------------------------------------------------------------------------
; RAM Variables for Gameplay
;------------------------------------------------------------------------------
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
; End of gamestate.asm
;==============================================================================
