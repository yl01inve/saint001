/*
 * Horizontal scrolling field engine — faithful port of NES side-scrolling
 * temple travel mode (NES state $00=$71..$75, $0200=FF).
 * Based on MMC1-aware disassembly of fixed bank 7 $C180-$C7B6+.
 */

#include <gb/gb.h>
#include <stdint.h>
#include "../src/gen/assets.h"

/* global state from main.c */
extern uint8_t state;
extern uint8_t char_sel;
extern uint8_t joy, prev_joy, pressed;
extern uint16_t frame;
extern uint16_t rng;

/* ------------------------------------------------------------------ */
/* field state                                                          */
/* ------------------------------------------------------------------ */
#define GROUND_Y      96    /* player feet Y on ground (160x144 screen) */
#define PLAYER_W      16
#define PLAYER_H      32
#define MAX_ENEMIES   3

typedef struct {
    uint8_t active;
    uint8_t type;       /* 0=grunt, 1=gold saint boss */
    uint8_t x;          /* screen X (0..159) */
    uint8_t hp;
    uint16_t y16;       /* height above ground in half-pixels */
    int8_t vy;
    uint8_t atk_cd;
    uint8_t atk_wind;
    uint8_t hitstun;
    uint8_t flash;
    uint8_t facing_left;
} Enemy;

static Enemy enemies[MAX_ENEMIES];

static uint8_t px;              /* player screen X (0..159) */
static uint8_t pface;           /* 0=right, 1=left */
static uint8_t patk, patk_hit;  /* attack timer, hit mask */
static uint8_t phurt;           /* hurt flash timer */
static uint8_t pdead, dead_timer;
static uint16_t py16;           /* player height above ground (half-pixels) */
static int8_t pvy;              /* vertical velocity (half-pixels/frame) */
static uint8_t life, cosmo;
static uint8_t star_timer, star_x, star_y;
static uint8_t scroll_x;        /* background scroll offset in pixels (0..255) */
static uint8_t map_segment;     /* which map segment we're in (0..N) */
static uint8_t temple_id;       /* 0=Aries, 1=Taurus, ... 11=Pisces */

/* background tilemap is 32x32 tiles (256x256), we scroll a 20x18 window */
static const uint8_t *field_bg_tiles;
static const uint8_t *field_bg_map;
static uint8_t field_bg_tile_count;
static uint8_t field_sprite_base;

/* ------------------------------------------------------------------ */
/* helpers                                                              */
/* ------------------------------------------------------------------ */
static void sfx(uint8_t pitch, uint8_t decay) {
    NR52_REG = 0x80; NR51_REG = 0x11; NR50_REG = 0x77;
    NR10_REG = 0x00; NR11_REG = 0x80; NR12_REG = decay;
    NR13_REG = pitch; NR14_REG = 0x80;
}

static uint8_t player_base(void) {
    return (char_sel == 0) ? SPR_PLAYER0 :
           (char_sel == 1) ? SPR_PLAYER1 :
           (char_sel == 2) ? SPR_PLAYER2 : SPR_PLAYER3;
}

static uint8_t player_top(void) {
    return (uint8_t)(GROUND_Y - PLAYER_H - (py16 >> 1));
}

static void spawn_star(uint8_t sx, uint8_t sy) {
    star_timer = 12; star_x = sx; star_y = sy;
}

static void hud_update(void) {
    static uint8_t last_cosmo = 255, last_life = 255;
    uint8_t buf[3];
    if (cosmo != last_cosmo) {
        last_cosmo = cosmo;
        buf[0] = STAGE_DIGIT_BASE + (cosmo / 100);
        buf[1] = STAGE_DIGIT_BASE + ((cosmo / 10) % 10);
        buf[2] = STAGE_DIGIT_BASE + (cosmo % 10);
        set_bkg_tiles(2, 0, 3, 1, buf);  /* COSMO at top-left area */
    }
    if (life != last_life) {
        last_life = life;
        buf[0] = STAGE_DIGIT_BASE + (life / 100);
        buf[1] = STAGE_DIGIT_BASE + ((life / 10) % 10);
        buf[2] = STAGE_DIGIT_BASE + (life % 10);
        set_bkg_tiles(12, 0, 3, 1, buf); /* LIFE nearby */
    }
}

/* ------------------------------------------------------------------ */
/* background scroll (256-pixel wide map, 160-pixel window)            */
/* ------------------------------------------------------------------ */
static void scroll_bg(int8_t dx) {
    if (dx > 0) {
        scroll_x = (scroll_x + dx) & 0xFF;
    } else if (dx < 0) {
        scroll_x = (scroll_x - (uint8_t)(-dx)) & 0xFF;
    }
    /* Update visible 20-column window from 32-column map */
    uint8_t tile_col = scroll_x >> 3;        /* which map column is at screen left */
    uint8_t fine_x = scroll_x & 7;           /* fine scroll 0..7 */
    SCX_REG = fine_x;

    /* In a full implementation we'd update the tilemap columns as we cross
       8-pixel boundaries. For now, the static map in VRAM covers enough. */
    /* TODO: dynamic column loading for maps wider than 32 tiles */
}

/* ------------------------------------------------------------------ */
/* player drawing                                                       */
/* ------------------------------------------------------------------ */
static void draw_player(void) {
    uint8_t r, c, i, src_col, top, hide, base;
    top = player_top();
    base = player_base();
    hide = pdead || (phurt && (phurt & 4));
    for (r = 0; r < 4; r++) {
        for (c = 0; c < 2; c++) {
            i = r * 2 + c;
            if (hide) { move_sprite(i, 0, 0); continue; }
            src_col = pface ? (1 - c) : c;
            set_sprite_tile(i, base + r * 2 + src_col);
            set_sprite_prop(i, pface ? S_FLIPX : 0);
            move_sprite(i, (uint8_t)(px + c * 8 + 8), (uint8_t)(top + r * 8 + 16));
        }
    }
}

/* ------------------------------------------------------------------ */
/* enemy drawing                                                        */
/* ------------------------------------------------------------------ */
static void draw_enemy(uint8_t idx, Enemy *e) {
    uint8_t base_s, r, c, i, src_col, flip, blink, jump, top, rows;
    base_s = 8 + idx * 10;
    blink = e->active && e->flash && (e->flash & 2);
    if (!e->active || blink) {
        for (i = 0; i < 10; i++) move_sprite(base_s + i, 0, 0);
        return;
    }
    flip = e->facing_left;
    jump = (e->y16 > 0 || e->vy != 0);
    rows = jump ? 5 : 4;
    top = (uint8_t)((jump ? 56 : 64) - (e->y16 >> 1));
    for (r = 0; r < rows; r++) {
        for (c = 0; c < 2; c++) {
            i = r * 2 + c;
            src_col = flip ? (1 - c) : c;
            set_sprite_tile(base_s + i,
                (jump ? SPR_ENEMY_JUMP : SPR_ENEMY_STAND) + r * 2 + src_col);
            set_sprite_prop(base_s + i, flip ? S_FLIPX : 0);
            move_sprite(base_s + i, (uint8_t)(e->x + c * 8 + 8),
                        (uint8_t)(top + r * 8 + 16));
        }
    }
    for (i = rows * 2; i < 10; i++) move_sprite(base_s + i, 0, 0);
}

static void draw_star(void) {
    if (star_timer == 0) {
        move_sprite(38, 0, 0); move_sprite(39, 0, 0);
        return;
    }
    set_sprite_tile(38, SPR_STAR); set_sprite_prop(38, 0);
    set_sprite_tile(39, SPR_STAR + 1); set_sprite_prop(39, 0);
    move_sprite(38, star_x + 8, star_y + 16);
    move_sprite(39, star_x + 16, star_y + 16);
}

/* ------------------------------------------------------------------ */
/* player physics & input                                               */
/* ------------------------------------------------------------------ */
static uint8_t move_blocked(uint8_t nx) {
    for (uint8_t i = 0; i < MAX_ENEMIES; i++) {
        if (!enemies[i].active) continue;
        uint8_t ex = enemies[i].x;
        if ((ex + 14 > nx) && (ex < nx + 14)) return 1;
    }
    return 0;
}

static void player_update(void) {
    if (phurt) phurt--;
    if (patk) patk--;

    /* horizontal movement */
    if (joy & J_LEFT) {
        uint8_t nx = (px > 2) ? px - 2 : 2;
        if (!move_blocked(nx)) px = nx;
        pface = 1;
    }
    if (joy & J_RIGHT) {
        uint8_t nx = (px < 142) ? px + 2 : 142;
        if (!move_blocked(nx)) px = nx;
        pface = 0;
    }

    /* jump */
    if ((pressed & J_A) && py16 == 0) {
        pvy = 12; sfx(0x3C, 0xF1);
    }
    if (py16 > 0 || pvy > 0) {
        int16_t ny = (int16_t)py16 + pvy;
        pvy--;
        if (ny <= 0) { ny = 0; pvy = 0; }
        py16 = (uint16_t)ny;
    }

    /* attack */
    if (pressed & J_B) {
        if (patk == 0) {
            patk = 18; patk_hit = 0;
            if (cosmo > 0) cosmo--;
            sfx(0x38, 0xF0);
        }
    }

    /* attack hit detection */
    if (patk > 2) {
        uint8_t ptop = player_top();
        uint8_t x0, x1;
        if (pface) { x0 = (px > 12) ? px - 12 : 0; x1 = px + 8; }
        else       { x0 = px + 8; x1 = px + 26; }
        for (uint8_t i = 0; i < MAX_ENEMIES; i++) {
            Enemy *e = &enemies[i];
            if (!e->active || (patk_hit & (1 << i))) continue;
            uint8_t ex = e->x;
            uint8_t ey = (uint8_t)(GROUND_Y - 32 - (e->y16 >> 1));
            if (x0 < ex + 14 && x1 > ex &&
                ptop < ey + 30 && ptop + 30 > ey) {
                patk_hit |= (1 << i);
                uint8_t dmg = 12 + (cosmo / 34) + (rng & 3);
                rng = (rng << 1) ^ 0x1021;
                if (dmg >= e->hp) {
                    e->hp = 0; e->active = 0;
                    cosmo = (cosmo + 10 > 99) ? 99 : cosmo + 10;
                    spawn_star(ex + 4, ey + 8);
                    sfx(0x5C, 0xF2);
                } else {
                    e->hp -= dmg;
                    e->hitstun = 16; e->atk_wind = 0; e->flash = 14;
                    spawn_star(ex + 6, ey + 8);
                    sfx(0x4E, 0xF1);
                    if (px < ex) {
                        e->x = (ex + 8 > 140) ? 140 : ex + 8;
                    } else {
                        e->x = (ex < 12) ? 2 : ex - 8;
                    }
                }
            }
        }
    }
}

/* ------------------------------------------------------------------ */
/* enemy AI                                                             */
/* ------------------------------------------------------------------ */
static void enemy_physics(Enemy *e) {
    if (e->y16 > 0 || e->vy > 0) {
        int16_t ny = (int16_t)e->y16 + e->vy;
        e->vy--;
        if (ny <= 0) { ny = 0; e->vy = 0; }
        e->y16 = (uint16_t)ny;
    }
}

static void damage_player(uint8_t dmg) {
    if (phurt || pdead) return;
    if (dmg >= life) life = 0; else life -= dmg;
    phurt = 64;
    spawn_star(px + 4, player_top() + 8);
    sfx(0x2A, 0xF1);
    if (life == 0) { pdead = 1; dead_timer = 45; sfx(0x18, 0xF2); }
}

static void enemy_update(uint8_t idx) {
    Enemy *e = &enemies[idx];
    if (!e->active) return;
    if (e->flash) e->flash--;
    if (e->atk_cd) e->atk_cd--;
    if (e->hitstun) { e->hitstun--; enemy_physics(e); return; }
    if (e->atk_wind) {
        e->atk_wind--;
        if (e->atk_wind == 10) {
            int16_t dx = (int16_t)px - (int16_t)e->x;
            if (dx < 0) dx = -dx;
            if (dx <= 26 && !phurt && !pdead &&
                (uint8_t)((py16 >> 1) - (e->y16 >> 1)) < 24) {
                damage_player(7 + (rng & 3));
                rng = (rng << 1) ^ 0x1021;
            }
        }
        enemy_physics(e); return;
    }

    int16_t dx = (int16_t)px - (int16_t)e->x;
    uint8_t adx = dx < 0 ? -dx : dx;

    if (e->y16 == 0 && e->vy == 0 && (rng & 0x7F) == 0) {
        e->vy = 9; rng = (rng << 1) ^ 0x1021;
    }

    if (adx <= 20) {
        if (e->atk_cd == 0 && e->y16 == 0) {
            e->atk_wind = 24; e->atk_cd = 70 + (rng & 31);
            rng = (rng << 1) ^ 0x1021; sfx(0x1E, 0xF1);
        }
    } else if (e->y16 == 0) {
        if ((frame & 1) == 0) {
            if (dx > 0) { if (e->x < 140) e->x++; }
            else { if (e->x > 2) e->x--; }
            e->facing_left = (dx < 0);
        }
    }
    enemy_physics(e);
}

/* ------------------------------------------------------------------ */
/* field initialization (called when entering ST_FIELD from status)    */
/* ------------------------------------------------------------------ */
void field_init(void) {
    /* deterministic seed per session */
    rng = 0x4A3B;

    px = 16; py16 = 0; pvy = 0; pface = 0;
    patk = 0; patk_hit = 0; phurt = 0; pdead = 0; dead_timer = 0;
    life = 99; cosmo = 99; star_timer = 0;
    scroll_x = 0; map_segment = 0; temple_id = 0; /* Aries first */

    /* spawn first wave of enemies (grunts) */
    for (uint8_t i = 0; i < MAX_ENEMIES; i++) {
        enemies[i].active = 0;
    }
    enemies[0].active = 1; enemies[0].type = 0; enemies[0].x = 120; enemies[0].hp = 30;
    enemies[0].y16 = 0; enemies[0].vy = 0; enemies[0].atk_cd = 30;
    enemies[0].atk_wind = 0; enemies[0].hitstun = 0; enemies[0].flash = 0; enemies[0].facing_left = 1;
    enemies[1].active = 1; enemies[1].type = 0; enemies[1].x = 140; enemies[1].hp = 30;
    enemies[1].y16 = 0; enemies[1].vy = 0; enemies[1].atk_cd = 70;
    enemies[1].atk_wind = 0; enemies[1].hitstun = 0; enemies[1].flash = 0; enemies[1].facing_left = 1;

    /* load field background + sprites from stage bank */
    stage_load_assets(char_sel);
    /* The stage_load_assets loads the character's base background map.
       For the field, we'd ideally load a wider horizontal map from CHR bank.
       For now, reuse the stage BG and scroll it. */

    hud_update();
    for (uint8_t i = 0; i < 40; i++) move_sprite(i, 0, 0);
}

/* ------------------------------------------------------------------ */
/* main field frame update                                              */
/* ------------------------------------------------------------------ */
void field_frame(void) {
    frame++;

    if (pressed & J_START) {
        /* pause handled by main state machine */
        return;
    }

    if (pdead) {
        if (dead_timer) dead_timer--;
        if (dead_timer == 0) {
            /* game over - handled by main */
            return;
        }
        if (star_timer) star_timer--;
        hud_update();
        draw_player();
        for (uint8_t i = 0; i < MAX_ENEMIES; i++) draw_enemy(i, &enemies[i]);
        draw_star();
        return;
    }

    if (star_timer) star_timer--;
    rng = (rng << 1) ^ 0x1021; if (rng == 0) rng = 0x4A3B;

    player_update();
    for (uint8_t i = 0; i < MAX_ENEMIES; i++) enemy_update(i);

    /* simple camera follow: keep player centered-ish */
    if (px > 88) scroll_bg(2);
    else if (px < 72) scroll_bg(-2);

    hud_update();
    draw_player();
    for (uint8_t i = 0; i < MAX_ENEMIES; i++) draw_enemy(i, &enemies[i]);
    draw_star();
}
