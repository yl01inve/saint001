;==============================================================================
; Saint Seiya - Tilemap Data
; Background maps for title screen, levels, etc.
;==============================================================================

;------------------------------------------------------------------------------
; Title Screen Tilemap (32x32 tiles = 1024 bytes)
; Located at VRAM $9800 (Tile Map 0)
;------------------------------------------------------------------------------
    SECTION "Title Tilemap", ROMX

TitleTilemap:
    ; Title screen layout (20x18 visible tiles)
    ; Rows 0-1: Empty / Stars
    REPT 2
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    ; Row 2: "聖鬥士星矢" centered
    REPT 8
        DB TILE_BG_STAR1
    ENDR
    DB TILE_TITLE_LOGO + 0  ; 聖
    DB TILE_TITLE_LOGO + 1  ; 鬥
    DB TILE_TITLE_LOGO + 2  ; 士
    DB TILE_TITLE_LOGO + 3  ; 星
    DB TILE_TITLE_LOGO + 4  ; 矢
    REPT 8
        DB TILE_BG_STAR1
    ENDR

    ; Row 3: Pegasus constellation
    REPT 10
        DB TILE_BG_STAR1
    ENDR
    DB TILE_TITLE_PEGASUS + 0
    DB TILE_TITLE_PEGASUS + 1
    REPT 10
        DB TILE_BG_STAR1
    ENDR

    ; Rows 4-8: Decorative stars
    REPT 5
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    ; Row 9: "PRESS START" (in English for now)
    REPT 6
        DB TILE_BG_STAR1
    ENDR
    ; P R E S S
    DB TILE_FONT_START + $50  ; P
    DB TILE_FONT_START + $52  ; R
    DB TILE_FONT_START + $45  ; E
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $53  ; S
    DB TILE_BG_STAR1          ; space
    ; S T A R T
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $54  ; T
    DB TILE_FONT_START + $41  ; A
    DB TILE_FONT_START + $52  ; R
    DB TILE_FONT_START + $54  ; T
    REPT 6
        DB TILE_BG_STAR1
    ENDR

    ; Rows 10-15: More stars
    REPT 6
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    ; Row 16: Copyright
    REPT 4
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $A3  ; (c)
    DB TILE_FONT_START + $B2  ; 1
    DB TILE_FONT_START + $B9  ; 9
    DB TILE_FONT_START + $B9  ; 9
    DB TILE_FONT_START + $B5  ; 5
    DB TILE_FONT_START + $20  ; space
    DB TILE_FONT_START + $42  ; B
    DB TILE_FONT_START + $41  ; A
    DB TILE_FONT_START + $4E  ; N
    DB TILE_FONT_START + $44  ; D
    DB TILE_FONT_START + $41  ; A
    DB TILE_FONT_START + $49  ; I
    REPT 10
        DB TILE_BG_STAR1
    ENDR

    ; Rows 17-31: Fill rest with stars
    REPT 15
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

TitleTilemapEnd:

;------------------------------------------------------------------------------
; Level 1 Tilemap (Sanctuary entrance)
;------------------------------------------------------------------------------
    SECTION "Level 1 Tilemap", ROMX

Level1Tilemap:
    ; Sky (rows 0-5) - stars
    REPT 6
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

    ; Distant mountains (rows 6-8)
    REPT 3
    REPT 32
        DB TILE_BG_DARK_GRAY
    ENDR
    ENDR

    ; Ground level (rows 9-12)
    REPT 4
    REPT 32
        DB TILE_BG_FLOOR
    ENDR
    ENDR

    ; Underground (rows 13-31)
    REPT 19
    REPT 32
        DB TILE_BG_WALL
    ENDR
    ENDR

Level1TilemapEnd:

;------------------------------------------------------------------------------
; Level 2 Tilemap (Pope's chambers / Bronze Saint battles)
;------------------------------------------------------------------------------
    SECTION "Level 2 Tilemap", ROMX

Level2Tilemap:
    ; Marble floor pattern
    REPT 18
    REPT 32
        DB TILE_BG_LIGHT_GRAY
    ENDR
    ENDR

    ; Pillars and walls
    REPT 14
    REPT 32
        DB TILE_BG_WALL
    ENDR
    ENDR

Level2TilemapEnd:

;------------------------------------------------------------------------------
; Level 3 Tilemap (Gold Saint battles - 12 Houses)
;------------------------------------------------------------------------------
    SECTION "Level 3 Tilemap", ROMX

Level3Tilemap:
    ; Each house has unique background
    ; Aries - Ram horns pattern
    REPT 32
        DB TILE_BG_WHITE
    ENDR

    ; Taurus - Bull pattern
    REPT 32
        DB TILE_BG_DARK_GRAY
    ENDR

    ; Gemini - Twins pattern
    REPT 32
        DB TILE_BG_LIGHT_GRAY
    ENDR

    ; Cancer - Crab pattern
    REPT 32
        DB TILE_BG_WHITE
    ENDR

    ; Leo - Lion pattern
    REPT 32
        DB TILE_BG_DARK_GRAY
    ENDR

    ; Virgo - Virgin pattern
    REPT 32
        DB TILE_BG_LIGHT_GRAY
    ENDR

    ; Libra - Scales pattern
    REPT 32
        DB TILE_BG_WHITE
    ENDR

    ; Scorpio - Scorpion pattern
    REPT 32
        DB TILE_BG_DARK_GRAY
    ENDR

    ; Sagittarius - Archer pattern
    REPT 32
        DB TILE_BG_LIGHT_GRAY
    ENDR

    ; Capricorn - Goat pattern
    REPT 32
        DB TILE_BG_WHITE
    ENDR

    ; Aquarius - Water bearer pattern
    REPT 32
        DB TILE_BG_DARK_GRAY
    ENDR

    ; Pisces - Fish pattern
    REPT 32
        DB TILE_BG_LIGHT_GRAY
    ENDR

Level3TilemapEnd:

;------------------------------------------------------------------------------
; Game Over Screen Tilemap
;------------------------------------------------------------------------------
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
    DB TILE_FONT_START + $47  ; G
    DB TILE_FONT_START + $41  ; A
    DB TILE_FONT_START + $4D  ; M
    DB TILE_FONT_START + $45  ; E
    DB TILE_FONT_START + $20  ; space
    DB TILE_FONT_START + $4F  ; O
    DB TILE_FONT_START + $56  ; V
    DB TILE_FONT_START + $45  ; E
    DB TILE_FONT_START + $52  ; R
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
    DB TILE_FONT_START + $50  ; P
    DB TILE_FONT_START + $52  ; R
    DB TILE_FONT_START + $45  ; E
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $20  ; space
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $54  ; T
    DB TILE_FONT_START + $41  ; A
    DB TILE_FONT_START + $52  ; R
    DB TILE_FONT_START + $54  ; T
    REPT 16
        DB TILE_BG_BLACK
    ENDR

    REPT 18
    REPT 32
        DB TILE_BG_BLACK
    ENDR
    ENDR

GameOverTilemapEnd:

;------------------------------------------------------------------------------
; Victory Screen Tilemap
;------------------------------------------------------------------------------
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
    DB TILE_FONT_START + $56  ; V
    DB TILE_FONT_START + $49  ; I
    DB TILE_FONT_START + $43  ; C
    DB TILE_FONT_START + $54  ; T
    DB TILE_FONT_START + $4F  ; O
    DB TILE_FONT_START + $52  ; R
    DB TILE_FONT_START + $59  ; Y
    DB TILE_FONT_START + $21  ; !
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
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $45  ; E
    DB TILE_FONT_START + $49  ; I
    DB TILE_FONT_START + $59  ; Y
    DB TILE_FONT_START + $41  ; A
    DB TILE_FONT_START + $20  ; space
    DB TILE_FONT_START + $4C  ; L
    DB TILE_FONT_START + $45  ; E
    DB TILE_FONT_START + $4F  ; O
    DB TILE_FONT_START + $53  ; S
    REPT 16
        DB TILE_BG_STAR1
    ENDR

    REPT 20
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

VictoryTilemapEnd:

;------------------------------------------------------------------------------
; HUD Tilemap (for status bar at top/bottom)
;------------------------------------------------------------------------------
    SECTION "HUD Tilemap", ROMX

HUDTilemap:
    ; Top status bar (2 rows)
    ; Row 0: HP label + bar + Lives
    DB TILE_FONT_START + $48  ; H
    DB TILE_FONT_START + $50  ; P
    DB TILE_FONT_START + $3A  ; :
    REPT 10
        DB TILE_HP_BAR_EMPTY
    ENDR
    REPT 10
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $4C  ; L
    DB TILE_FONT_START + $3A  ; :
    DB TILE_NUM_SMALL_0 + 3   ; Lives (3)

    ; Row 1: Cosmo label + bar + Score
    DB TILE_FONT_START + $43  ; C
    DB TILE_FONT_START + $4F  ; O
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $4D  ; M
    DB TILE_FONT_START + $4F  ; O
    DB TILE_FONT_START + $3A  ; :
    REPT 10
        DB TILE_COSMO_BAR_EMPTY
    ENDR
    REPT 10
        DB TILE_BG_STAR1
    ENDR
    DB TILE_FONT_START + $53  ; S
    DB TILE_FONT_START + $43  ; C
    DB TILE_FONT_START + $4F  ; O
    DB TILE_FONT_START + $52  ; R
    DB TILE_FONT_START + $45  ; E
    DB TILE_FONT_START + $3A  ; :
    DB TILE_NUM_SMALL_0       ; Score digits (6 digits)
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0
    DB TILE_NUM_SMALL_0

    ; Fill rest
    REPT 16
    REPT 32
        DB TILE_BG_STAR1
    ENDR
    ENDR

HUDTilemapEnd:

;==============================================================================
; End of tilemaps.asm
;==============================================================================
