/*
 * Aries temple event from the original $E100 scene engine.
 *
 * Verified against the unmodified NES ROM with FCEUX:
 *   - opening dialogue 20/21, then the four-command menu;
 *   - TALK twice, never a substitute battle against Mu;
 *   - first TALK: dialogue 22/23, Cloth-repair animation and dialogue 24;
 *   - second TALK: dialogue 25/26/27, sanctuary map, next character select;
 *   - all four COSMO/LIFE limits +100, current values unchanged, SS +100.
 *
 * Traditional Chinese wording follows the game text itself.  Public naming
 * references are only used for established names and move terminology.
 */
#include <gb/gb.h>
#include <stdint.h>
#include "../src/gen/assets.h"
#include "../src/gen/temple_data.h"
#include "common.h"

#pragma bank 11

#define TM_INTRO_MU       0
#define TM_INTRO_SEIYA    1
#define TM_MENU           2
#define TM_TALK1_SCARS    3
#define TM_TALK1_INTENT   4
#define TM_REPAIR_FLASH   5
#define TM_REPAIR_CLOTHS  6
#define TM_TALK2_HURRY    7
#define TM_TALK2_POWER    8
#define TM_TALK2_SEVENTH  9
#define TM_ENDING        10
#define TM_FIGHT_WHAT    11
#define TM_FIGHT_HOW     12
#define TM_FIGHT_TIME    13
#define TM_MAP           14
#define TM_DATA          15
#define TM_COMPANION     16

static uint8_t temple_mode;
static uint8_t menu_sel;
static uint8_t talk_count;
static uint8_t timer;
static uint8_t companion_sel;

static void sprites_off(void) {
    uint8_t i;
    HIDE_SPRITES;
    for (i = 0; i < 40; i++) move_sprite(i, 0, 0);
}

static void page_load(uint8_t page) {
    DISPLAY_OFF;
    HIDE_WIN;
    sprites_off();
    SCX_REG = 0;
    SCY_REG = 0;
    switch (page) {
        case TEMPLE_PAGE_INTRO_MU: load_temple_page_0(); break;
        case TEMPLE_PAGE_INTRO_SEIYA: load_temple_page_1(); break;
        case TEMPLE_PAGE_MENU: load_temple_page_2(); break;
        case TEMPLE_PAGE_TALK1_SCARS: load_temple_page_3(); break;
        case TEMPLE_PAGE_TALK1_INTENT: load_temple_page_4(); break;
        case TEMPLE_PAGE_REPAIR_FLASH: load_temple_page_5(); break;
        case TEMPLE_PAGE_REPAIR_CLOTHS: load_temple_page_6(); break;
        case TEMPLE_PAGE_TALK2_HURRY: load_temple_page_7(); break;
        case TEMPLE_PAGE_TALK2_POWER: load_temple_page_8(); break;
        case TEMPLE_PAGE_TALK2_SEVENTH: load_temple_page_9(); break;
        case TEMPLE_PAGE_ENDING: load_temple_page_10(); break;
        case TEMPLE_PAGE_FIGHT_WHAT: load_temple_page_11(); break;
        case TEMPLE_PAGE_FIGHT_HOW: load_temple_page_12(); break;
        case TEMPLE_PAGE_FIGHT_TIME: load_temple_page_13(); break;
        case TEMPLE_PAGE_MAP: load_temple_page_14(); break;
    }
    SHOW_BKG;
    DISPLAY_ON;
}

static void menu_cursor(void) {
    uint8_t x = (menu_sel & 1) ? 80 : 8;
    uint8_t y = (menu_sel & 2) ? 128 : 112;
    set_sprite_tile(0, 0);
    set_sprite_prop(0, 0);
    move_sprite(0, x + 8, y + 4 + 16);
}

static void show_menu(void) {
    temple_mode = TM_MENU;
    page_load(TEMPLE_PAGE_MENU);
    menu_cursor();
    SHOW_SPRITES;
}

static void companion_cursor(void) {
    uint8_t x = (companion_sel & 1) ? 98 : 14;
    uint8_t y = (companion_sel & 2) ? 88 : 4;
    set_sprite_tile(0, 0);
    set_sprite_prop(0, 0);
    move_sprite(0, (uint8_t)(x - 10 + 8), (uint8_t)(y + 11 + 16));
}

static void companion_draw(void) {
    DISPLAY_OFF;
    HIDE_WIN;
    sprites_off();
    if (companion_sel == 0) load_party0();
    else if (companion_sel == 1) load_party1();
    else if (companion_sel == 2) load_party2();
    else load_party3();
    SHOW_BKG;
    DISPLAY_ON;
    companion_cursor();
    SHOW_SPRITES;
}

static void show_data(void) {
    temple_mode = TM_DATA;
    DISPLAY_OFF;
    HIDE_WIN;
    sprites_off();
    load_status();
    status_refresh();
    SHOW_BKG;
    DISPLAY_ON;
}

static void apply_aries_reward(void) {
    uint8_t i;
    /* FCEUX post-event status: current 099 stays 099, limits become 199,
       and SEVENSENSES becomes 0100.  Do not refill or double anything. */
    for (i = 0; i < 4; i++) {
        party_cosmo_max[i] += 100;
        party_life_max[i] += 100;
    }
    seventh_sense += 100;
    aries_cleared = 1;
    current_stage = 1;
}

void temple_init(void) BANKED {
    temple_mode = TM_INTRO_MU;
    menu_sel = 0;
    talk_count = 0;
    timer = 0;
    companion_sel = char_sel;
    page_load(TEMPLE_PAGE_INTRO_MU);
}

uint8_t temple_frame(void) BANKED {
    timer++;
    switch (temple_mode) {
        case TM_INTRO_MU:
            if (pressed & J_A) {
                temple_mode = TM_INTRO_SEIYA;
                page_load(TEMPLE_PAGE_INTRO_SEIYA);
            }
            break;

        case TM_INTRO_SEIYA:
            if (pressed & J_A) show_menu();
            break;

        case TM_MENU:
            if (pressed & (J_LEFT | J_RIGHT)) {
                menu_sel ^= 1;
                menu_cursor();
            }
            if (pressed & (J_UP | J_DOWN)) {
                menu_sel ^= 2;
                menu_cursor();
            }
            if (pressed & J_A) {
                if (menu_sel == 0) {
                    /* Mu refuses the fight in the original Aries event. */
                    temple_mode = TM_FIGHT_WHAT;
                    page_load(TEMPLE_PAGE_FIGHT_WHAT);
                } else if (menu_sel == 1) {
                    temple_mode = TM_COMPANION;
                    companion_sel = char_sel;
                    companion_draw();
                } else if (menu_sel == 2) {
                    if (talk_count == 0) {
                        temple_mode = TM_TALK1_SCARS;
                        page_load(TEMPLE_PAGE_TALK1_SCARS);
                    } else {
                        temple_mode = TM_TALK2_HURRY;
                        page_load(TEMPLE_PAGE_TALK2_HURRY);
                    }
                } else {
                    show_data();
                }
            }
            break;

        case TM_TALK1_SCARS:
            if (pressed & J_A) {
                temple_mode = TM_TALK1_INTENT;
                page_load(TEMPLE_PAGE_TALK1_INTENT);
            }
            break;

        case TM_TALK1_INTENT:
            if (pressed & J_A) {
                temple_mode = TM_REPAIR_FLASH;
                timer = 0;
                page_load(TEMPLE_PAGE_REPAIR_FLASH);
            }
            break;

        case TM_REPAIR_FLASH:
            if (timer >= 24) {
                temple_mode = TM_REPAIR_CLOTHS;
                page_load(TEMPLE_PAGE_REPAIR_CLOTHS);
            }
            break;

        case TM_REPAIR_CLOTHS:
            if (pressed & J_A) {
                talk_count = 1;
                menu_sel = 2;
                show_menu();
            }
            break;

        case TM_TALK2_HURRY:
            if (pressed & J_A) {
                temple_mode = TM_TALK2_POWER;
                page_load(TEMPLE_PAGE_TALK2_POWER);
            }
            break;

        case TM_TALK2_POWER:
            if (pressed & J_A) {
                temple_mode = TM_TALK2_SEVENTH;
                page_load(TEMPLE_PAGE_TALK2_SEVENTH);
            }
            break;

        case TM_TALK2_SEVENTH:
            if (pressed & J_A) {
                temple_mode = TM_ENDING;
                page_load(TEMPLE_PAGE_ENDING);
            }
            break;

        case TM_ENDING:
            if (pressed & J_A) {
                apply_aries_reward();
                temple_mode = TM_MAP;
                timer = 0;
                page_load(TEMPLE_PAGE_MAP);
            }
            break;

        case TM_FIGHT_WHAT:
            if (pressed & J_A) {
                temple_mode = TM_FIGHT_HOW;
                page_load(TEMPLE_PAGE_FIGHT_HOW);
            }
            break;

        case TM_FIGHT_HOW:
            if (pressed & J_A) {
                temple_mode = TM_FIGHT_TIME;
                page_load(TEMPLE_PAGE_FIGHT_TIME);
            }
            break;

        case TM_FIGHT_TIME:
            if (pressed & J_A) show_menu();
            break;

        case TM_DATA:
            if (pressed & (J_A | J_B)) show_menu();
            break;

        case TM_COMPANION:
            if (pressed & (J_LEFT | J_RIGHT | J_UP | J_DOWN)) {
                if ((pressed & J_LEFT) && (companion_sel & 1)) companion_sel--;
                if ((pressed & J_RIGHT) && !(companion_sel & 1)) companion_sel++;
                if ((pressed & J_UP) && (companion_sel & 2)) companion_sel -= 2;
                if ((pressed & J_DOWN) && !(companion_sel & 2)) companion_sel += 2;
                companion_draw();
            }
            if (pressed & J_START) {
                char_sel = companion_sel;
                show_menu();
            } else if (pressed & J_B) {
                show_menu();
            }
            break;

        case TM_MAP:
            if (timer >= 120) return 1;
            break;
    }
    return 0;
}
