;==============================================================================
; Saint Seiya - Joypad Handling
;==============================================================================

    INCLUDE "hardware.inc"

    SECTION "Joypad Code", ROM0

;------------------------------------------------------------------------------
; Update Joypad State
;------------------------------------------------------------------------------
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

;------------------------------------------------------------------------------
; Check if button is currently pressed
; Input: A = button mask
; Output: Z flag set if pressed
;------------------------------------------------------------------------------
JoypadIsPressed:
    ld b, a
    ld a, [wJoypadCurrent]
    and b
    ret

;------------------------------------------------------------------------------
; Check if button was just pressed this frame
; Input: A = button mask
; Output: Z flag set if just pressed
;------------------------------------------------------------------------------
JoypadWasPressed:
    ld b, a
    ld a, [wJoypadPressed]
    and b
    ret

;------------------------------------------------------------------------------
; Check if button was just released this frame
; Input: A = button mask
; Output: Z flag set if just released
;------------------------------------------------------------------------------
JoypadWasReleased:
    ld b, a
    ld a, [wJoypadReleased]
    and b
    ret

;------------------------------------------------------------------------------
; Wait for any button press
;------------------------------------------------------------------------------
WaitForButton:
    call UpdateJoypad
    ld a, [wJoypadPressed]
    and a
    jr z, WaitForButton
    ret

;------------------------------------------------------------------------------
; Wait for specific button press
; Input: A = button mask
;------------------------------------------------------------------------------
WaitForSpecificButton:
    ld b, a
.loop:
    call UpdateJoypad
    ld a, [wJoypadPressed]
    and b
    jr z, .loop
    ret

;==============================================================================
; End of joypad.asm
;==============================================================================
