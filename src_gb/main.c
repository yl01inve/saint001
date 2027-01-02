/*
 * Saint Seiya: Ougon Densetsu Kanketsu Hen - Game Boy (DMG) port
 * Traditional Chinese localization.  Opening flow + horizontal field engine.
 *
 * Built with GBDK-2020.  Screen art and sprites are converted from captures of
 * the original Famicom ROM; Chinese text is rendered with WenQuanYi Zen Hei.
 */

#include <gb/gb.h>
#include <stdint.h>
#include "../src/gen/assets.h"
#include "common.h"

/* field and temple engine prototypes */
void field_init(void) BANKED;
uint8_t field_frame(void) BANKED;
void temple_init(void) BANKED;
uint8_t temple_frame(void) BANKED;

/* ------------------------------------------------------------------ */
/* states                                                              */
/* ------------------------------------------------------------------ */
#define ST_STARS      0
#define ST_TITLE      1
#define ST_NOSAVE     2
#define ST_GAMESTART  3   /* NES "GAME START !!" sanctuary banner */
#define ST_PARTY      6
#define ST_STATUS     7
#define ST_FIELD      8   /* horizontal scrolling field/temple travel */
#define ST_PAUSE      9
#define ST_GAMEOVER   10
#define ST_TEMPLE     11  /* original $E100 temple/event engine */

/* ------------------------------------------------------------------ */
/* global state (defined here, extern in common.h)                     */
/* ------------------------------------------------------------------ */
uint8_t state = ST_STARS;
static uint8_t menu_sel = 0;
static uint8_t party_sel = 0;
uint8_t char_sel = 0;
uint8_t joy, prev_joy, pressed;
uint16_t frame = 0;
uint8_t party_cosmo[4] = {99, 99, 99, 99};
uint8_t party_life[4] = {99, 99, 99, 99};
uint16_t party_cosmo_max[4] = {99, 99, 99, 99};
uint16_t party_life_max[4] = {99, 99, 99, 99};
uint16_t seventh_sense = 0;
uint8_t aries_cleared = 0;
uint8_t current_stage = 0;

/* ------------------------------------------------------------------ */
/* sprite helpers                                                      */
/* ------------------------------------------------------------------ */
static void hide_all_sprites(void) {
    uint8_t i;
    for (i = 0; i < 40; i++) move_sprite(i, 0, 0);
}

static void place_cursor_title(void) {
    set_sprite_tile(0, 0);
    set_sprite_prop(0, 0);
    move_sprite(0, 52 + 8, (uint8_t)((menu_sel ? 106 : 86) + 4 + 16));
}

static void place_cursor_party(void) {
    /* portrait top-left positions: (14,4) (98,4) (14,88) (98,88) */
    uint8_t px = (party_sel & 1) ? 98 : 14;
    uint8_t py = (party_sel & 2) ? 88 : 4;
    set_sprite_tile(0, 0);
    set_sprite_prop(0, 0);
    move_sprite(0, (uint8_t)(px - 10 + 8), (uint8_t)(py + 11 + 16));
}

static void status_put3(uint8_t x, uint8_t y, uint8_t value) {
    uint8_t digits[3];
    digits[0] = STATUS_DIGIT_BASE + value / 100;
    digits[1] = STATUS_DIGIT_BASE + (value / 10) % 10;
    digits[2] = STATUS_DIGIT_BASE + value % 10;
    set_bkg_tiles(x, y, 3, 1, digits);
}

void status_refresh(void) {
    uint8_t i, digits[4];
    uint16_t value = seventh_sense;
    digits[0] = STATUS_DIGIT_BASE + (value / 1000) % 10;
    digits[1] = STATUS_DIGIT_BASE + (value / 100) % 10;
    digits[2] = STATUS_DIGIT_BASE + (value / 10) % 10;
    digits[3] = STATUS_DIGIT_BASE + value % 10;
    set_bkg_tiles(8, 3, 4, 1, digits);
    for (i = 0; i < 4; i++) {
        status_put3(8, 7 + i * 3, party_cosmo[i]);
        status_put3(14, 7 + i * 3, party_life[i]);
    }
}

/* ------------------------------------------------------------------ */
/* state transitions                                                   */
/* ------------------------------------------------------------------ */
static void state_enter(uint8_t st);

static void resume_field(void) {
    state = ST_FIELD;
    /* field doesn't need special resume, just keep going */
}

/* ------------------------------------------------------------------ */
/* main                                                                */
/* ------------------------------------------------------------------ */
void main(void) {
    BGP_REG = 0xE4;   /* 0=white 1=light 2=dark 3=black */
    OBP0_REG = 0xE4;  /* same four shades as the original converted 2bpp art */
    OBP1_REG = 0xE4;
    SPRITES_8x8;
    for (frame = 0; frame < 40; frame++) move_sprite(frame, 0, 0);
    set_sprite_data(0, 1, cursor_tile_data);
    SHOW_BKG;
    SHOW_SPRITES;
    DISPLAY_ON;

    state_enter(ST_STARS);
    frame = 0;

    while (1) {
        vsync();
        joy = joypad();
        pressed = (uint8_t)(joy & ~prev_joy);

        switch (state) {
            case ST_STARS:
                if (pressed & J_START) {
                    menu_sel = 0;
                    state_enter(ST_TITLE);
                }
                break;

            case ST_TITLE:
                if (pressed & (J_UP | J_DOWN)) {
                    menu_sel ^= 1;
                    place_cursor_title();
                }
                if (pressed & J_START) {
                    /* NES CONTINUE opens the password-entry screen, which is not
                       ported yet; do NOT substitute an invented "no save" screen. */
                    if (menu_sel == 0) state_enter(ST_GAMESTART);
                }
                break;

            case ST_NOSAVE:
                break;

            /* NES: "GAME START !!" banner advances on START (not A). */
            case ST_GAMESTART:
                if (pressed & J_START) state_enter(ST_PARTY);
                break;

            /* NES: D-pad moves the cursor, START confirms the Saint. */
            case ST_PARTY:
                if (pressed & (J_LEFT | J_RIGHT | J_UP | J_DOWN)) {
                    uint8_t old;
                    old = party_sel;
                    if ((pressed & J_LEFT) && (party_sel & 1)) party_sel--;
                    if ((pressed & J_RIGHT) && !(party_sel & 1)) party_sel++;
                    if ((pressed & J_UP) && (party_sel & 2)) party_sel -= 2;
                    if ((pressed & J_DOWN) && !(party_sel & 2)) party_sel += 2;
                    if (party_sel != old) {
                        if (party_sel == 0) load_party0();
                        else if (party_sel == 1) load_party1();
                        else if (party_sel == 2) load_party2();
                        else load_party3();
                    }
                    place_cursor_party();
                }
                if (pressed & J_START) {
                    char_sel = party_sel;
                    state_enter(ST_STATUS);
                }
                break;

            /* NES: START on the character status screen enters the field stage. */
            case ST_STATUS:
                if (pressed & J_START) {
                    state_enter(ST_FIELD);
                } else if (pressed & J_SELECT) {
                    /* Original manual: SELECT returns to character select. */
                    state_enter(ST_PARTY);
                }
                break;

            case ST_FIELD:
                if (field_frame()) {
                    state_enter(ST_TEMPLE);
                } else if (pressed & J_START) {
                    /* Original pause freezes the action; it has no custom menu. */
                    state = ST_PAUSE;
                }
                break;

            case ST_TEMPLE:
                if (temple_frame()) {
                    party_sel = char_sel;
                    state_enter(ST_PARTY);
                }
                break;

            case ST_PAUSE:
                if (pressed & J_START) {
                    resume_field();
                }
                break;

            case ST_GAMEOVER:
                if (pressed & (J_START | J_A)) {
                    state_enter(ST_FIELD);  /* retry from field start */
                }
                break;
        }

        prev_joy = joy;
    }
}

/* ------------------------------------------------------------------ */
/* state transitions                                                   */
/* ------------------------------------------------------------------ */
static void state_enter(uint8_t st) {
    state = st;
    hide_all_sprites();
    switch (st) {
        case ST_STARS:
            load_title_stars();
            break;
        case ST_TITLE:
            load_title_menu();
            place_cursor_title();
            break;
        case ST_GAMESTART:
            load_gamestart();
            break;
        case ST_PARTY:
            if (party_sel == 0) load_party0();
            else if (party_sel == 1) load_party1();
            else if (party_sel == 2) load_party2();
            else load_party3();
            place_cursor_party();
            break;
        case ST_STATUS:
            load_status();
            status_refresh();
            break;
        case ST_FIELD:
            field_init();
            break;
        case ST_TEMPLE:
            temple_init();
            break;
        case ST_PAUSE:
            load_pause();
            break;
        case ST_GAMEOVER:
            load_gameover();
            break;
    }
}
