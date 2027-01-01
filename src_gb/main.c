/*
 * Saint Seiya: Ougon Densetsu Kanketsu Hen - Game Boy (DMG) port
 * Traditional Chinese localization.  Opening flow + first battle (Aries temple).
 *
 * Built with GBDK-2020.  Screen art and sprites are converted from captures of
 * the original Famicom ROM; Chinese text is rendered with WenQuanYi Zen Hei.
 */
#include <gb/gb.h>
#include <stdint.h>
#include "../src/gen/assets.h"

/* ------------------------------------------------------------------ */
/* states                                                              */
/* ------------------------------------------------------------------ */
#define ST_STARS    0
#define ST_TITLE    1
#define ST_NOSAVE   2
#define ST_STORY1   3
#define ST_STORY2   4
#define ST_MAP      5
#define ST_PARTY    6
#define ST_STATUS   7
#define ST_BATTLE   8
#define ST_PAUSE    9
#define ST_CLEAR    10
#define ST_GAMEOVER 11

static uint8_t state = ST_STARS;
static uint8_t menu_sel = 0;
static uint8_t party_sel = 0;
static uint8_t char_sel = 0;

static uint8_t joy, prev_joy, pressed;
static uint16_t frame = 0;
static uint16_t rng = 0x4A3B;

/* ------------------------------------------------------------------ */
/* sound helpers                                                       */
/* ------------------------------------------------------------------ */
static void sfx(uint8_t pitch, uint8_t decay) {
    NR52_REG = 0x80;
    NR51_REG = 0x11;
    NR50_REG = 0x77;
    NR10_REG = 0x00;
    NR11_REG = 0x80;
    NR12_REG = decay;
    NR13_REG = pitch;
    NR14_REG = 0x80;
}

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

/* ------------------------------------------------------------------ */
/* battle state                                                        */
/* ------------------------------------------------------------------ */
#define GROUND_BOTTOM 96
#define PLAYER_TOP    64   /* GROUND_BOTTOM - 32 */

typedef struct {
    uint8_t active;
    uint8_t x;
    uint8_t hp;
    uint16_t y16;   /* height above ground, half pixels */
    int8_t vy;
    uint8_t atk_cd;
    uint8_t atk_wind;
    uint8_t hitstun;
    uint8_t flash;
} Enemy;

static Enemy enemies[2];

static uint8_t px, pface, patk, patk_hit, phurt, pdead, dead_timer;
static uint16_t py16;
static int8_t pvy;
static uint8_t life, cosmo;
static uint8_t star_timer, star_x, star_y;
static uint8_t win_timer;
static uint8_t last_cosmo, last_life;

static uint8_t move_blocked(uint8_t nx) {
    uint8_t i;
    for (i = 0; i < 2; i++) {
        uint8_t ex;
        if (!enemies[i].active) continue;
        ex = enemies[i].x;
        if ((uint8_t)(ex + 14) > nx && ex < (uint8_t)(nx + 14)) return 1;
    }
    return 0;
}

static uint8_t player_base(void) {
    switch (char_sel) {
        case 0: return SPR_PLAYER0;
        case 1: return SPR_PLAYER1;
        case 2: return SPR_PLAYER2;
        default: return SPR_PLAYER3;
    }
}

static uint8_t player_top(void) {
    return (uint8_t)(PLAYER_TOP - (py16 >> 1));
}

static uint8_t iabs(uint8_t a) { return a < 128 ? a : (uint8_t)(0 - a); }

static void spawn_star(uint8_t sx, uint8_t sy) {
    star_timer = 12;
    star_x = sx;
    star_y = sy;
}

static void hud_update(void) {
    uint8_t buf[3];
    if (cosmo != last_cosmo) {
        last_cosmo = cosmo;
        buf[0] = STAGE_DIGIT_BASE + (cosmo / 100);
        buf[1] = STAGE_DIGIT_BASE + ((cosmo / 10) % 10);
        buf[2] = STAGE_DIGIT_BASE + (cosmo % 10);
        set_bkg_tiles(14, 15, 3, 1, buf);
    }
    if (life != last_life) {
        last_life = life;
        buf[0] = STAGE_DIGIT_BASE + (life / 100);
        buf[1] = STAGE_DIGIT_BASE + ((life / 10) % 10);
        buf[2] = STAGE_DIGIT_BASE + (life % 10);
        set_bkg_tiles(14, 17, 3, 1, buf);
    }
}

static void draw_player(void) {
    uint8_t r, c, i, src_col, top, hide, base;
    top = player_top();
    base = player_base();
    hide = (pdead) || (phurt && (phurt & 4));
    for (r = 0; r < 4; r++) {
        for (c = 0; c < 2; c++) {
            i = (uint8_t)(r * 2 + c);
            if (hide) {
                move_sprite(i, 0, 0);
                continue;
            }
            src_col = pface ? (uint8_t)(1 - c) : c;
            set_sprite_tile(i, (uint8_t)(base + r * 2 + src_col));
            set_sprite_prop(i, pface ? S_FLIPX : 0);
            move_sprite(i, (uint8_t)(px + c * 8 + 8), (uint8_t)(top + r * 8 + 16));
        }
    }
}

static void draw_enemy(uint8_t idx, Enemy *e) {
    uint8_t base_s, r, c, i, src_col, flip, blink, jump, top, rows;
    base_s = (uint8_t)(8 + idx * 10);
    blink = (e->active && e->flash && (e->flash & 2));
    if (!e->active || blink) {
        for (i = 0; i < 10; i++) move_sprite((uint8_t)(base_s + i), 0, 0);
        return;
    }
    flip = (px > e->x) ? 1 : 0;
    jump = (e->y16 > 0 || e->vy != 0) ? 1 : 0;
    rows = jump ? 5 : 4;
    top = (uint8_t)((jump ? 56 : 64) - (e->y16 >> 1));
    for (r = 0; r < rows; r++) {
        for (c = 0; c < 2; c++) {
            i = (uint8_t)(r * 2 + c);
            src_col = flip ? (uint8_t)(1 - c) : c;
            set_sprite_tile((uint8_t)(base_s + i),
                            (uint8_t)((jump ? SPR_ENEMY_JUMP : SPR_ENEMY_STAND) + r * 2 + src_col));
            set_sprite_prop((uint8_t)(base_s + i), flip ? S_FLIPX : 0);
            move_sprite((uint8_t)(base_s + i), (uint8_t)(e->x + c * 8 + 8),
                        (uint8_t)(top + r * 8 + 16));
        }
    }
    for (i = (uint8_t)(rows * 2); i < 10; i++) move_sprite((uint8_t)(base_s + i), 0, 0);
}

static void draw_star(void) {
    uint8_t r, c, i;
    if (star_timer == 0) {
        for (i = 0; i < 4; i++) move_sprite((uint8_t)(28 + i), 0, 0);
        return;
    }
    for (r = 0; r < 2; r++) {
        for (c = 0; c < 2; c++) {
            i = (uint8_t)(r * 2 + c);
            set_sprite_tile((uint8_t)(28 + i), (uint8_t)(SPR_STAR + i));
            set_sprite_prop((uint8_t)(28 + i), 0);
            move_sprite((uint8_t)(28 + i), (uint8_t)(star_x + c * 8 + 8),
                        (uint8_t)(star_y + r * 8 + 16));
        }
    }
}

static void battle_draw(void) {
    draw_player();
    draw_enemy(0, &enemies[0]);
    draw_enemy(1, &enemies[1]);
    draw_star();
}

static void enemy_physics(Enemy *e) {
    if (e->y16 > 0 || e->vy > 0) {
        int16_t ny;
        ny = (int16_t)e->y16 + e->vy;
        e->vy--;
        if (ny <= 0) { ny = 0; e->vy = 0; }
        e->y16 = (uint16_t)ny;
    }
}

static void damage_player(uint8_t dmg) {
    if (phurt || pdead) return;
    if (dmg >= life) life = 0; else life -= dmg;
    phurt = 64;
    spawn_star((uint8_t)(px + 4), (uint8_t)(player_top() + 8));
    sfx(0x2A, 0xF1);
    if (life == 0) {
        pdead = 1;
        dead_timer = 45;
        sfx(0x18, 0xF2);
    }
}

static void hit_enemy(uint8_t idx, uint8_t dmg) {
    Enemy *e = &enemies[idx];
    uint8_t n;
    if (dmg >= e->hp) {
        e->hp = 0;
        e->active = 0;
        cosmo = (cosmo + 10 > 99) ? 99 : (uint8_t)(cosmo + 10);
        spawn_star((uint8_t)(e->x + 4), (uint8_t)(PLAYER_TOP - (e->y16 >> 1) + 8));
        sfx(0x5C, 0xF2);
        /* any enemies left? */
        if (!enemies[0].active && !enemies[1].active) win_timer = 50;
        return;
    }
    e->hp -= dmg;
    e->hitstun = 16;
    e->atk_wind = 0;
    e->flash = 14;
    spawn_star((uint8_t)(e->x + 6), (uint8_t)(PLAYER_TOP - (e->y16 >> 1) + 8));
    sfx(0x4E, 0xF1);
    /* knockback away from player */
    if (px < e->x) {
        n = (e->x + 8 > 140) ? 140 : (uint8_t)(e->x + 8);
    } else {
        n = (e->x < 12) ? 2 : (uint8_t)(e->x - 8);
    }
    e->x = n;
}

static void player_update(void) {
    uint8_t ptop, x0, x1, i;
    int16_t ny;

    if (phurt) phurt--;
    if (patk) patk--;

    /* horizontal movement (cannot walk through an enemy) */
    if (joy & J_LEFT) {
        uint8_t nx = (px > 2) ? (uint8_t)(px - 2) : 2;
        if (!move_blocked(nx)) px = nx;
        pface = 1;
    }
    if (joy & J_RIGHT) {
        uint8_t nx = (px < 142) ? (uint8_t)(px + 2) : 142;
        if (!move_blocked(nx)) px = nx;
        pface = 0;
    }

    /* jump */
    if ((pressed & J_A) && py16 == 0) {
        pvy = 12;
        sfx(0x3C, 0xF1);
    }
    if (py16 > 0 || pvy > 0) {
        ny = (int16_t)py16 + pvy;
        pvy--;
        if (ny <= 0) { ny = 0; pvy = 0; }
        py16 = (uint16_t)ny;
    }

    /* attack */
    if (pressed & J_B) {
        if (patk == 0) {
            patk = 18;
            patk_hit = 0;
            if (cosmo > 0) cosmo--;
            sfx(0x38, 0xF0);
        }
    }

    if (patk > 2) {
        ptop = player_top();
        if (pface) { x0 = (px > 12) ? (uint8_t)(px - 12) : 0; x1 = (uint8_t)(px + 8); }
        else       { x0 = (uint8_t)(px + 8); x1 = (uint8_t)(px + 26); }
        for (i = 0; i < 2; i++) {
            Enemy *e = &enemies[i];
            uint8_t ex, ey;
            if (!e->active) continue;
            if (patk_hit & (1 << i)) continue;
            ex = e->x;
            ey = (uint8_t)(PLAYER_TOP - (e->y16 >> 1));
            if (x0 < (uint8_t)(ex + 14) && x1 > ex && ptop < (uint8_t)(ey + 30) && (uint8_t)(ptop + 30) > ey) {
                uint8_t dmg;
                patk_hit |= (uint8_t)(1 << i);
                dmg = (uint8_t)(12 + (cosmo / 34) + (rng & 3));
                hit_enemy(i, dmg);
            }
        }
    }
}

static void enemy_update(uint8_t idx) {
    Enemy *e = &enemies[idx];
    int16_t dx;
    uint8_t adx;

    if (!e->active) return;
    if (e->flash) e->flash--;
    if (e->atk_cd) e->atk_cd--;
    if (e->hitstun) {
        e->hitstun--;
        enemy_physics(e);
        return;
    }
    if (e->atk_wind) {
        e->atk_wind--;
        if (e->atk_wind == 10) {
            dx = (int16_t)px - (int16_t)e->x;
            if (dx < 0) dx = -dx;
            if (dx <= 26 && !phurt && !pdead &&
                iabs((uint8_t)((py16 >> 1) - (e->y16 >> 1))) < 24) {
                damage_player((uint8_t)(7 + (rng & 3)));
            }
        }
        enemy_physics(e);
        return;
    }

    dx = (int16_t)px - (int16_t)e->x;
    adx = (dx < 0) ? (uint8_t)(-dx) : (uint8_t)dx;

    /* occasional jump */
    if (e->y16 == 0 && e->vy == 0 && (rng & 0x7F) == 0) {
        e->vy = 9;
    }

    if (adx <= 20) {
        if (e->atk_cd == 0 && e->y16 == 0) {
            e->atk_wind = 24;
            e->atk_cd = (uint8_t)(70 + (rng & 31));
            sfx(0x1E, 0xF1);
        }
    } else if (e->y16 == 0) {
        /* approach the player, one pixel every other frame */
        if ((frame & 1) == 0) {
            if (dx > 0) {
                if (e->x < 140) e->x++;
            } else {
                if (e->x > 2) e->x--;
            }
        }
    }
    enemy_physics(e);
}

static void battle_init(void) {
    uint8_t i;
    /* deterministic-ish rng seed */
    rng = 0x4A3B;

    px = 24;
    py16 = 0;
    pvy = 0;
    pface = 0;
    patk = 0;
    patk_hit = 0;
    phurt = 0;
    pdead = 0;
    dead_timer = 0;
    life = 99;
    cosmo = 99;
    star_timer = 0;
    win_timer = 0;

    enemies[0].active = 1; enemies[0].x = 114; enemies[0].hp = 40;
    enemies[0].y16 = 0; enemies[0].vy = 0; enemies[0].atk_cd = 30;
    enemies[0].atk_wind = 0; enemies[0].hitstun = 0; enemies[0].flash = 0;
    enemies[1].active = 1; enemies[1].x = 136; enemies[1].hp = 40;
    enemies[1].y16 = 0; enemies[1].vy = 0; enemies[1].atk_cd = 70;
    enemies[1].atk_wind = 0; enemies[1].hitstun = 0; enemies[1].flash = 0;

    stage_load_assets(char_sel);
    last_cosmo = 255;
    last_life = 255;
    hud_update();

    for (i = 0; i < 40; i++) move_sprite(i, 0, 0);
    battle_draw();
}

static void resume_battle(void) {
    state = ST_BATTLE;
    stage_load_assets(char_sel);
    last_cosmo = 255;
    last_life = 255;
    hud_update();
    battle_draw();
}

static void state_enter(uint8_t st);

static void battle_frame(void) {
    frame++;

    if (pressed & J_START) {
        state_enter(ST_PAUSE);
        return;
    }

    if (pdead) {
        if (dead_timer) dead_timer--;
        if (dead_timer == 0) {
            state_enter(ST_GAMEOVER);
            return;
        }
        if (star_timer) star_timer--;
        hud_update();
        battle_draw();
        return;
    }

    if (star_timer) star_timer--;
    rng = (uint16_t)((rng << 1) ^ 0x1021);
    if (rng == 0) rng = 0x4A3B;

    player_update();
    enemy_update(0);
    enemy_update(1);

    if (win_timer) {
        win_timer--;
        if (win_timer == 0) {
            state_enter(ST_CLEAR);
            return;
        }
    }

    hud_update();
    battle_draw();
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
        case ST_NOSAVE:
            load_nosave();
            break;
        case ST_STORY1:
            load_story1();
            break;
        case ST_STORY2:
            load_story2();
            break;
        case ST_MAP:
            load_map();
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
            break;
        case ST_BATTLE:
            battle_init();
            break;
        case ST_PAUSE:
            load_pause();
            break;
        case ST_CLEAR:
            load_clear();
            break;
        case ST_GAMEOVER:
            load_gameover();
            break;
    }
}

/* ------------------------------------------------------------------ */
/* main                                                                */
/* ------------------------------------------------------------------ */
void main(void) {
    BGP_REG = 0xE4;   /* 0=white 1=light 2=dark 3=black */
    OBP0_REG = 0xE0;  /* sprite: 1=white 2=dark 3=black, 0=transparent */
    OBP1_REG = 0xE0;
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
                if (pressed & (J_START | J_A)) {
                    menu_sel = 0;
                    state_enter(ST_TITLE);
                }
                break;

            case ST_TITLE:
                if (pressed & (J_UP | J_DOWN)) {
                    menu_sel ^= 1;
                    place_cursor_title();
                    sfx(0x44, 0xF0);
                }
                if (pressed & (J_START | J_A)) {
                    if (menu_sel == 0) {
                        state_enter(ST_STORY1);
                    } else {
                        state_enter(ST_NOSAVE);
                    }
                }
                break;

            case ST_NOSAVE:
                if (pressed & (J_START | J_A | J_B)) {
                    menu_sel = 1;
                    state_enter(ST_TITLE);
                }
                break;

            case ST_STORY1:
                if (pressed & (J_START | J_A)) state_enter(ST_STORY2);
                break;

            case ST_STORY2:
                if (pressed & (J_START | J_A)) state_enter(ST_MAP);
                break;

            case ST_MAP:
                if (pressed & (J_START | J_A)) state_enter(ST_PARTY);
                break;

            case ST_PARTY:
                if (pressed & (J_LEFT | J_RIGHT | J_UP | J_DOWN)) {
                    uint8_t old;
                    old = party_sel;
                    if ((pressed & J_LEFT) && (party_sel & 1)) party_sel--;
                    if ((pressed & J_RIGHT) && !(party_sel & 1)) party_sel++;
                    if ((pressed & J_UP) && (party_sel & 2)) party_sel -= 2;
                    if ((pressed & J_DOWN) && !(party_sel & 2)) party_sel += 2;
                    if (party_sel != old) {
                        sfx(0x44, 0xF0);
                        if (party_sel == 0) load_party0();
                        else if (party_sel == 1) load_party1();
                        else if (party_sel == 2) load_party2();
                        else load_party3();
                    }
                    place_cursor_party();
                }
                if (pressed & (J_START | J_A)) {
                    char_sel = party_sel;
                    state_enter(ST_STATUS);
                }
                break;

            case ST_STATUS:
                if (pressed & (J_START | J_A)) {
                    state_enter(ST_BATTLE);
                }
                break;

            case ST_BATTLE:
                battle_frame();
                break;

            case ST_PAUSE:
                if (pressed & J_START) {
                    sfx(0x44, 0xF0);
                    resume_battle();
                } else if (pressed & J_SELECT) {
                    state_enter(ST_STARS);
                }
                break;

            case ST_CLEAR:
                if (pressed & (J_START | J_A)) state_enter(ST_STARS);
                break;

            case ST_GAMEOVER:
                if (pressed & (J_START | J_A)) state_enter(ST_BATTLE);
                break;
        }

        prev_joy = joy;
    }
}
