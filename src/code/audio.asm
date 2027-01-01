;==============================================================================
; Saint Seiya - Audio System
; Game Boy APU (4 channels) - Ported from NES APU
;==============================================================================

    INCLUDE "hardware.inc"

    SECTION "Audio Code", ROM0

;------------------------------------------------------------------------------
; Audio Initialization
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Play BGM
; Input: A = music ID
;------------------------------------------------------------------------------
Audio_PlayBGM:
    push af
    call Audio_StopBGM
    pop af
    ld [wCurrentMusicID], a
    ld a, AUDIO_STATE_PLAYING
    ld [wAudioState], a
    call Audio_GetMusicPointer
    ret

;------------------------------------------------------------------------------
; Stop BGM
;------------------------------------------------------------------------------
Audio_StopBGM:
    xor a
    ld [rNR12], a
    ld [rNR22], a
    ld [rNR32], a
    ld [rNR42], a
    ld [wAudioState], a
    ret

;------------------------------------------------------------------------------
; Update Audio (called every V-Blank)
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Music Data Structures
;------------------------------------------------------------------------------
DEF AUDIO_STATE_STOPPED   EQU 0
DEF AUDIO_STATE_PLAYING   EQU 1
DEF AUDIO_STATE_PAUSED    EQU 2

DEF CH_STRUCT_SIZE        EQU 16

;------------------------------------------------------------------------------
; Get Music Data Pointer
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Advance Music Row
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Load Row Data for All Channels
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Channel 1 (Square with Sweep) - Lead Melody
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Channel 2 (Square) - Harmony/Second Voice
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Channel 3 (Wave) - Bass/Samples
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Channel 4 (Noise) - Percussion
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Note to Frequency Conversion
; Input: A = note (1-96)
; Output: HL = 11-bit frequency value for Game Boy
;------------------------------------------------------------------------------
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

; Helper: Store HL to 16-bit memory address in DE
; Destroys: A
StoreHLtoDE:
    ld a, l
    ld [de], a
    inc de
    ld a, h
    ld [de], a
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

;------------------------------------------------------------------------------
; Sound Effects
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Music Data (Placeholder)
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Audio RAM Variables
;------------------------------------------------------------------------------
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
; End of audio.asm
;==============================================================================
