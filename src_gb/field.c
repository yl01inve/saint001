/*
 * NES action-stage player/kernel port for DMG-01.
 *
 * Directly transcribed from the verified Japanese ROM:
 *   bank 0 $B3E2  collision probes
 *   bank 1 $9211/$924D/$926C/$927A  speed/animation/attack/life counters
 *   bank 3 $AAE4/$AB3F  action dispatch and ground movement
 *   bank 3 $BB76/$BBCA/$BCD3  jump/attack/jump physics
 *   bank 3 $A250  straight projectile movement
 *   bank 3 $B94B/$BAD3  metasprite selection and OAM output
 *   bank 3 $A442/$A970  first-stage enemy state machines
 *   bank 7 $C5E6/$C491  enemy jump and landing
 *
 * Other enemy types and the APU score are separate, unported modules.
 * No substitute AI, damage, healing or stage progression is used.
 */

#include <gb/gb.h>
#include <stdint.h>
#include "../src/gen/assets.h"
#include "../src/gen/action_data.h"
#include "../src/gen/taurus_data.h"
#include "common.h"

#pragma bank 7

#define NES_SCREEN_CROP_Y 64
#define PLAYER_MIN_X 0x10
#define PLAYER_SCROLL_X 0x80
#define PLAYER_MAX_X 0xE0
#define ACTION_WALK 0x10
#define ACTION_CROUCH 0x20
#define ACTION_JUMP 0x30
#define ACTION_DROP 0x50
#define ACTION_PIT 0x80
#define DIR_RIGHT 0x40
#define MAX_PLAYER_SPRITES 12
#define PROJECTILE_SPRITE 12
#define MAX_ENEMIES 2
#define ENEMY0_SPRITE 14
#define ENEMY1_SPRITE 26

typedef struct {
    uint8_t active;
    uint8_t action;       /* $10 walk, $31/$32 jump, $40 hit, $D0..$DF death */
    uint8_t x, y;
    uint8_t jump_step;
    uint8_t anim;
    uint8_t ground;
    uint8_t timer;
    uint8_t attr;
    uint8_t type;         /* first-stage soldier = 5 */
    uint8_t hp;           /* original state +12: 20 */
    uint8_t cosmo_damage; /* original state +13 */
    uint8_t life_damage;  /* original state +14: 2 counters = 4 LIFE */
    uint8_t seventh;      /* original state +15 */
} Enemy;

static Enemy enemies[MAX_ENEMIES];
static uint8_t enemy_clock;
static uint8_t cosmo_drain;

static uint8_t px, py, py_high, pface;
static uint8_t action, previous_action;
static uint8_t jump_step, jump_hold, high_jump;
static uint8_t attack_step, attack_hold;
static uint8_t drop_lock, landing_lock;
static uint8_t speed_ground, speed_same, speed_opposite;
static uint8_t idle_counter;
static uint8_t pit_timer, life_drain;
static uint8_t hurt_timer;
static uint16_t world_x;
static uint8_t scroll_delta;
static uint16_t camera_tile;
static uint8_t life, cosmo;
static uint8_t last_life, last_cosmo;
static const uint8_t *stage_collision, *stage_world_map;
static uint8_t stage_screen_count, stage_max_page;
static uint16_t stage_world_tile_width;

/* Collision probes use the original zero-page names in comments. */
static uint8_t col_4f, col_50, col_51, col_52, col_53, col_54, col_55, col_56;

static uint8_t projectile_active, projectile_x, projectile_y;
static uint8_t projectile_direction, projectile_range, chain_length;

static const uint8_t projectile_ranges[20] = {
    /* bank 3 $BCAE: indexed by ((COSMO_high >> 1) * 4 + character). */
    0x03,0x01,0x04,0x06, 0x06,0x03,0x0A,0x0A,
    0x0C,0x08,0x10,0x0E, 0x18,0x0C,0x16,0x12,
    0x30,0x10,0x1C,0x16
};

static uint8_t map_at(uint16_t x, uint8_t y) {
    uint16_t column = x >> 4;
    uint8_t row = y >> 4;
    if (column >= stage_screen_count * 16 || row >= 11) return 0x02;
    return stage_collision[column * 11 + row];
}

static void collision_update(void) {
    uint16_t base_x = world_x + px;
    uint8_t aligned_y = (py + 8) & 0xF0;
    uint8_t lower_y = aligned_y + ((py == 0x88) ? 0x18 : 0x10);

    col_4f = map_at(base_x + 8, py + 32);             /* $4F: feet */
    col_56 = map_at(base_x + 8, aligned_y);           /* $56: head/body */
    col_50 = map_at(base_x + 16, lower_y);            /* $50: right lower */
    col_53 = map_at(base_x, lower_y);                 /* $53: left lower */
    col_51 = map_at(base_x + 16, aligned_y);          /* $51: right upper */
    col_54 = map_at(base_x, aligned_y);               /* $54: left upper */
    col_52 = map_at(base_x + 24, py + 32);            /* $52: right ahead */
    col_55 = map_at(base_x - 8, py + 32);             /* $55: left ahead */
}

static uint8_t right_solid(uint8_t value) {
    return (value >= 0x80 && value < 0x88) || (value >= 0xE0 && value < 0xF0);
}

static uint8_t left_solid_lower(uint8_t value) {
    return (value >= 0x78 && value < 0x80) ||
           (value >= 0x88 && value < 0x90) || (value >= 0xE0 && value < 0xF0);
}

static uint8_t left_solid_upper(uint8_t value) {
    return (value >= 0x88 && value < 0x90) || (value >= 0xE0 && value < 0xF0);
}

static void load_world_column(uint16_t source_column) {
    uint8_t data[ACTION_WORLD_TILE_ROWS];
    uint8_t row;
    if (source_column >= stage_world_tile_width) return;
    for (row = 0; row < ACTION_WORLD_TILE_ROWS; row++) {
        data[row] = stage_world_map[(uint16_t)row * stage_world_tile_width + source_column];
    }
    set_bkg_tiles((uint8_t)(source_column & 31), 0, 1, ACTION_WORLD_TILE_ROWS, data);
}

static void camera_update(void) {
    uint16_t new_tile = world_x >> 3;
    if (new_tile != camera_tile) {
        camera_tile = new_tile;
        load_world_column(camera_tile + 20);
    }
    SCX_REG = (uint8_t)world_x;
    SCY_REG = 0;
}

static void hud_update(void) {
    uint8_t digits[3];
    if (cosmo != last_cosmo) {
        last_cosmo = cosmo;
        digits[0] = STAGE_DIGIT_BASE + cosmo / 100;
        digits[1] = STAGE_DIGIT_BASE + (cosmo / 10) % 10;
        digits[2] = STAGE_DIGIT_BASE + cosmo % 10;
        set_win_tiles(14, 1, 3, 1, digits);
    }
    if (life != last_life) {
        last_life = life;
        digits[0] = STAGE_DIGIT_BASE + life / 100;
        digits[1] = STAGE_DIGIT_BASE + (life / 10) % 10;
        digits[2] = STAGE_DIGIT_BASE + life % 10;
        set_win_tiles(14, 3, 3, 1, digits);
    }
}

static void speed_update(void) {
    uint8_t alternating = (frame & 1) + 1;  /* $30 */
    if (char_sel == 1) {
        speed_ground = alternating;
        speed_same = 2;
        speed_opposite = 1;
    } else {
        speed_ground = 1;
        speed_same = alternating;
        speed_opposite = frame & 1;
    }
}

static void walk_action(void) {
    action = (action & 0x0F) | ACTION_WALK;
}

static void move_right(uint8_t amount) {
    if (amount == 0) return;
    if (px < PLAYER_SCROLL_X) {
        px += amount;
        scroll_delta = 0;
    } else if (world_x < stage_max_page * 256 + 0xF8) {
        world_x += amount;
        scroll_delta = amount;
    } else if (px < PLAYER_MAX_X) {
        px += amount;
        scroll_delta = 0;
    } else {
        action = 0;
        scroll_delta = 0;
    }
}

static void move_left(uint8_t amount) {
    if (px >= PLAYER_MIN_X && amount <= px) px -= amount;
    scroll_delta = 0;
}

static void ground_input(void) {
    if (joy & J_RIGHT) {
        pface = DIR_RIGHT;
        walk_action();
        if (!right_solid(col_50) && !right_solid(col_51)) move_right(speed_ground);
    } else if (joy & J_LEFT) {
        pface = 0;
        if (!left_solid_lower(col_53) && !left_solid_upper(col_54)) {
            if (px >= PLAYER_MIN_X) {
                px -= speed_ground;
                walk_action();
            } else {
                action = 0;
            }
        } else {
            walk_action();
        }
    }

    if (joy & J_DOWN) {
        action = ACTION_CROUCH;
    } else if (!(joy & (J_RIGHT | J_LEFT | J_DOWN))) {
        action = 0;
    }
}

static void jump_input(void) {
    if (joy & J_A) {
        if (jump_step == 0 && jump_hold == 0 && !(joy & J_DOWN) && landing_lock == 0) {
            jump_step = 1;
            jump_hold = 1;
            high_jump = 0;
            if (joy & (J_RIGHT | J_LEFT)) {
                action = ACTION_JUMP | (joy & J_RIGHT ? 1 : 2);
            } else {
                action = ACTION_JUMP;
            }
            if (joy & J_UP) high_jump = 0x30;
        }
    } else {
        jump_hold = 0;
    }
}

static void drop_input(void) {
    if (previous_action != ACTION_CROUCH) return;
    if (joy & J_RIGHT) pface = DIR_RIGHT;
    else if (joy & J_LEFT) pface = 0;

    if (!(joy & J_DOWN)) {
        action = 0;
    } else if ((joy & J_A) && drop_lock == 0) {
        drop_lock = 0x80;
        if (!(col_4f >= 0xE0 && col_4f < 0xF0) && py < 0x80) {
            action = ACTION_DROP;
            py += 6;
        }
    }
    if (!(joy & J_A)) drop_lock = 0;
}

static void land_check(void) {
    if (py < 0x86) {
        if (col_4f < 0x80) return;
        if (col_4f >= 0xF0) {
            if ((py & 0x0F) < 8) return;
            py = (py & 0xF0) | 8;
        } else {
            if ((py & 0x0F) >= 6) return;
            py &= 0xF0;
        }
        jump_step = 0;
        action = 0;
        landing_lock = 0;
    } else if (col_4f == 0xF8 || col_4f == 0xF9) {
        py = 0x88;
        if (hurt_timer == 0) hurt_timer = 1;
        jump_step = 0;
        action = 0;
        landing_lock = 0;
    } else if (py >= 0xA0 && py_high == 0 && action != ACTION_PIT) {
        action = ACTION_PIT;
        hurt_timer = 0x20;
        pit_timer = 0x20;
        life_drain = 0x0A;  /* $7F: ten decrements of two LIFE = 20. */
        jump_step = 0;
    }
}

static void air_horizontal(void) {
    uint8_t direction_mode = previous_action & 3;
    uint8_t amount = speed_ground;
    uint8_t move = 0;

    if (direction_mode == 1 || (direction_mode == 0 && (joy & J_RIGHT))) {
        move = 1;
        if (direction_mode == 1) {
            if (joy & J_LEFT) amount = speed_opposite;
            else if (joy & J_RIGHT) amount = speed_same;
        } else {
            amount = frame & 1;
        }
    } else if (direction_mode == 2 || (direction_mode == 0 && (joy & J_LEFT))) {
        move = 2;
        if (direction_mode == 2) {
            if (joy & J_RIGHT) amount = speed_opposite;
            else if (joy & J_LEFT) amount = speed_same;
        } else {
            amount = frame & 1;
        }
    }

    if (move == 1) {
        if (right_solid(col_50) || right_solid(col_51) ||
            (jump_step >= landing_lock && right_solid(col_52))) {
            action = ACTION_JUMP;
            scroll_delta = 0;
        } else {
            move_right(amount);
        }
    } else if (move == 2) {
        if (left_solid_lower(col_53) || left_solid_upper(col_54) ||
            (jump_step >= landing_lock && left_solid_upper(col_55))) {
            action = ACTION_JUMP;
            scroll_delta = 0;
        } else {
            move_left(amount);
        }
    }
}

static void jump_physics(void) {
    const uint8_t *table;
    uint8_t length, half, index;
    int8_t delta;

    if (jump_step == 0) return;
    if ((previous_action & 0xF0) == ACTION_JUMP && previous_action != ACTION_JUMP) {
        length = action_direction_lengths[char_sel];
        table = action_directional[char_sel];
    } else if (high_jump) {
        length = 0x20;
        table = action_high_vertical[char_sel];
    } else {
        length = action_vertical_lengths[char_sel];
        table = action_normal_vertical;
    }
    half = length >> 1;
    landing_lock = half;

    if (jump_step >= half) {
        land_check();
        if (jump_step == 0) return;
    }

    jump_step++;
    if (jump_step >= length) {
        py += 3;
        if (py < 3) py_high--;
    } else {
        index = jump_step - 2;
        delta = (int8_t)table[index];
        if (delta > 0) {
            py -= delta;
            if (py > 0xFF - delta) py_high--;
        } else if (delta < 0) {
            py += (uint8_t)(-delta);
            if (py < (uint8_t)(-delta)) py_high++;
        }
    }

    if (col_56 >= 0xE0 && col_56 < 0xF0) {
        jump_step = 0;
        action = ACTION_DROP;
    } else {
        air_horizontal();
    }
}

static void projectile_spawn(void) {
    uint8_t index;
    if (projectile_active || py >= 0x90) return;
    projectile_active = 1;
    projectile_y = py + 7 + ((previous_action == ACTION_CROUCH) ? 8 : 0);
    projectile_direction = pface;
    projectile_x = px + ((pface == DIR_RIGHT) ? 0x12 : 0xF7);
    index = ((cosmo / 200) * 4) + char_sel;
    if (index >= 20) index = 19;
    projectile_range = projectile_ranges[index];
    chain_length = 5;
}

static void projectile_update(void) {
    if (!projectile_active) return;
    if (char_sel == 1) {
        /* Shiryu's chain ($A311): extend, then retract by five pixels. */
        if (projectile_range) {
            projectile_range--;
            chain_length += 5;
        } else {
            chain_length -= 5;
            if (chain_length > 0x80) {
                projectile_active = 0;
                return;
            }
        }
        projectile_y = py + 7 + ((previous_action == ACTION_CROUCH) ? 8 : 0);
        if (projectile_direction == DIR_RIGHT) {
            projectile_x = px + 24 + chain_length;
        } else {
            projectile_x = px - 16 - chain_length;
        }
    } else {
        if (projectile_range) projectile_range--;
        if (projectile_range == 0) {
            projectile_active = 0;
            return;
        }
        projectile_x += (projectile_direction == DIR_RIGHT) ? 5 : (uint8_t)-5;
    }
    if ((projectile_x & 0xF8) == 0xF8) projectile_active = 0;
}

static void attack_update(void) {
    if (attack_step) {
        attack_step++;
        if (attack_step >= 8) attack_step = 0;
    }

    if (joy & J_B) {
        if (attack_hold == 0) {
            attack_hold = 1;
            if (attack_step == 0) {
                attack_step = 1;
                projectile_spawn();
            }
        }
    } else {
        attack_hold = 0;
    }
}

static const ActionFrame *select_player_frame(void) {
    uint8_t group = ACTION_FRAME_IDLE;
    uint8_t render_action = previous_action;

    if (attack_step) {
        if ((render_action & 0xF0) == ACTION_CROUCH) group = ACTION_FRAME_ATTACK_CROUCH;
        else if ((render_action & 0xF0) == ACTION_JUMP || render_action == ACTION_DROP) group = ACTION_FRAME_ATTACK_JUMP;
        else group = ACTION_FRAME_ATTACK_STAND;
    } else if ((render_action & 0xF0) == ACTION_CROUCH) {
        group = ACTION_FRAME_CROUCH;
    } else if ((render_action & 0xF0) == ACTION_JUMP || render_action == ACTION_DROP || render_action == ACTION_PIT) {
        group = ACTION_FRAME_JUMP;
    } else if ((render_action & 0xF0) == ACTION_WALK) {
        group = ACTION_FRAME_WALK0 + (action & 3);
    } else if (idle_counter == 0) {
        group = ACTION_FRAME_WALK0 + ((render_action + 1) & 3);
    }
    return action_player_frames[char_sel][group];
}

static void draw_player(void) {
    const ActionFrame *frame_data = select_player_frame();
    const uint8_t *record = action_frame_records + frame_data->record_offset * 4;
    uint8_t i;
    for (i = 0; i < MAX_PLAYER_SPRITES; i++) {
        uint8_t tile, attr, rx, ry;
        int16_t sx, sy;
        if (i >= frame_data->count) {
            move_sprite(i, 0, 0);
            continue;
        }
        tile = record[0];
        attr = record[1] | pface;
        rx = record[2];
        ry = record[3];
        record += 4;
        sx = px + ((pface == DIR_RIGHT) ? (int16_t)(8 - (int8_t)rx) : (int8_t)rx);
        sy = (int16_t)py + ry - NES_SCREEN_CROP_Y;
        if (sy < 0 || sy >= 112 || sx < -8 || sx >= 160) {
            move_sprite(i, 0, 0);
            continue;
        }
        set_sprite_tile(i, tile);
        set_sprite_prop(i, (attr & 0x40) ? S_FLIPX : 0);
        move_sprite(i, (uint8_t)(sx + 8), (uint8_t)(sy + 16));
    }
}

static void draw_projectile(void) {
    int16_t sy;
    if (!projectile_active) {
        move_sprite(PROJECTILE_SPRITE, 0, 0);
        move_sprite(PROJECTILE_SPRITE + 1, 0, 0);
        return;
    }
    sy = (int16_t)projectile_y - NES_SCREEN_CROP_Y;
    if (sy < 0 || sy >= 112) {
        move_sprite(PROJECTILE_SPRITE, 0, 0);
        move_sprite(PROJECTILE_SPRITE + 1, 0, 0);
        return;
    }
    set_sprite_tile(PROJECTILE_SPRITE, action_projectiles[char_sel][frame & 1]);
    set_sprite_prop(PROJECTILE_SPRITE, (projectile_direction == DIR_RIGHT) ? S_FLIPX : 0);
    move_sprite(PROJECTILE_SPRITE, projectile_x + 8, (uint8_t)(sy + 16));
    if (char_sel == 1) {
        set_sprite_tile(PROJECTILE_SPRITE + 1, action_projectiles[1][1]);
        set_sprite_prop(PROJECTILE_SPRITE + 1, (projectile_direction == DIR_RIGHT) ? S_FLIPX : 0);
        move_sprite(PROJECTILE_SPRITE + 1, projectile_x + ((projectile_direction == DIR_RIGHT) ? 0 : 8), (uint8_t)(sy + 16));
    } else {
        move_sprite(PROJECTILE_SPRITE + 1, 0, 0);
    }
}

static void enemies_reset(void) {
    uint8_t i;
    for (i = 0; i < MAX_ENEMIES; i++) {
        Enemy *e = &enemies[i];
        e->active = (i == 0);
        e->action = (i == 0) ? ACTION_WALK : 0x50;
        e->x = (i == 0) ? 0xF7 : 0;
        e->y = (i == 0) ? 0x80 : 0;
        e->jump_step = 0;
        e->anim = 0;
        e->ground = 0xE7;
        e->timer = (i == 0) ? 59 : 90;
        e->attr = 0;
        e->type = 5;
        e->hp = 20;
        e->cosmo_damage = 0;
        e->life_damage = 2;
        e->seventh = 2;
    }
    enemy_clock = 0;
}

static void enemy_land(Enemy *e) {
    uint8_t low;
    if (e->y >= 0x86 || e->ground < 0xA8) return;
    low = e->y & 0x0F;
    if (e->ground >= 0xF0) {
        if (low < 8) return;
        e->y = (e->y & 0xF0) | 8;
    } else {
        if (low >= 6) return;
        e->y &= 0xF0;
    }
    e->jump_step = 0;
    e->action = ACTION_WALK;
}

static void enemy_jump(Enemy *e) {
    static const uint8_t deltas[32] = {
        8,8,7,7,6,5,4,3,3,2,2,1,1,1,0,0,
        0,0,0xFF,0xFF,0xFF,0xFF,0xFE,0xFE,0xFE,0xFE,0xFE,0xFD,0xFD,0xFD,0xFD,0xFD
    };
    int8_t delta;
    if (!e->jump_step) return;
    if (e->jump_step >= 16) {
        enemy_land(e);
        if (!e->jump_step) return;
    }
    e->jump_step++;
    if (e->jump_step >= 32) {
        e->y += 3;
    } else {
        delta = (int8_t)deltas[e->jump_step - 2];
        if (delta > 0) e->y -= delta;
        else if (delta < 0) e->y += (uint8_t)(-delta);
    }
}

static void enemy_face_player(Enemy *e) {
    if (e->x >= px) e->attr &= ~0x40;
    else e->attr |= 0x40;
}

static void enemy_trigger(Enemy *e) {
    int16_t distance;
    e->timer = (frame & 0x3F) + 0x1F;
    enemy_face_player(e);
    if (jump_step == 0 && (uint8_t)(e->y - 1) >= py) return;
    distance = (int16_t)e->x - (int16_t)px;
    if (distance > 48 || distance < -48) e->attr ^= 0x40;
    if (e->x >= 0xC0) return;
    e->action = (distance >= 32) ? 0x31 : 0x32;
    e->jump_step = 1;
}

static uint8_t enemy_touching_player(const Enemy *e) {
    int16_t ey = (int16_t)e->y;
    int16_t ex = (int16_t)e->x;
    return ey - 29 < (int16_t)py && ey + 7 >= (int16_t)py &&
           ex - 10 < (int16_t)px && ex + 6 >= (int16_t)px;
}

static uint8_t projectile_touching_enemy(const Enemy *e) {
    int16_t ey = (int16_t)e->y;
    int16_t ex = (int16_t)e->x;
    return ey - 5 < (int16_t)projectile_y && ey + 7 >= (int16_t)projectile_y &&
           ex - 6 < (int16_t)projectile_x && ex + 6 >= (int16_t)projectile_x;
}

static void enemy_hit(Enemy *e) {
    if (char_sel != 0 && char_sel != 1) projectile_active = 0;
    if (e->hp > 2) {
        e->hp -= 2;
        e->action = 0x40;
    } else {
        e->hp = 0;
        e->action = 0xD0;
        /* The first temple awards no Seventh Sense from ordinary soldiers. */
    }
}

static void enemy_update_one(uint8_t index) {
    Enemy *e = &enemies[index];
    uint8_t speed;
    if (!e->active) return;
    e->ground = map_at(world_x + e->x + 8, e->y + 32);

    if (e->action >= 0xD0) {
        if ((frame & 3) == 0) {
            e->action++;
            e->y += 2;
            if (e->action >= 0xE0) e->active = 0;
        }
        e->x -= scroll_delta;
        return;
    }

    if (e->action == 0x40) {
        e->action++;
        if (e->action >= 0x50) e->action = ACTION_WALK;
        e->x -= scroll_delta;
        return;
    }

    if (e->action == 0x70) {
        if (frame & 1) e->action++;
        if (e->action >= 0x80) e->action = ACTION_WALK;
        e->x -= scroll_delta;
        return;
    }

    e->timer--;
    if (e->timer == 0) enemy_trigger(e);

    if (e->action == 0x31 || e->action == 0x32) enemy_jump(e);

    speed = (frame & 3) ? 1 : 2;
    if (e->action == 0x31) e->x += speed;
    else if (e->action == 0x32) e->x -= speed;
    else if (e->action == ACTION_WALK) {
        if (e->attr & 0x40) e->x += speed;
        else e->x -= speed;
    }
    e->x -= scroll_delta;
    if (e->x >= 0xF8 || (e->y >= 0xB0 && e->y < 0xC0)) {
        e->active = 0;
        return;
    }

    if (projectile_active && e->action != 0x40 && projectile_touching_enemy(e)) {
        enemy_hit(e);
    } else if (hurt_timer == 0 && enemy_touching_player(e)) {
        hurt_timer = 0x20;
        life_drain = e->life_damage;
        cosmo_drain = e->cosmo_damage;
    }
}

static void enemies_update(void) {
    enemy_clock++;
    /* FCEUX trace: slot 1 enters 48 frames after slot 0, at X=$F7. */
    if (enemy_clock == 48 && !enemies[1].active && enemies[1].action == 0x50) {
        enemies[1].active = 1;
        enemies[1].action = ACTION_WALK;
        enemies[1].x = 0xF7;
        enemies[1].y = 0x80;
    }
    enemy_update_one(0);
    enemy_update_one(1);
}

static const ActionFrame *enemy_frame(const Enemy *e) {
    uint8_t group = ACTION_FRAME_IDLE;
    if (e->action == 0x31 || e->action == 0x32 || e->action == 0x40 || e->action >= 0x70) {
        group = ACTION_FRAME_JUMP;
    } else if ((e->action & 0xF0) == ACTION_WALK) {
        group = ACTION_FRAME_WALK0 + (e->action & 3);
        if (idle_counter == 0) group = ACTION_FRAME_WALK0 + ((e->action + 1) & 3);
    }
    return action_enemy_frames[e->type - 5][group];
}

static void draw_actor(const ActionFrame *frame_data, uint8_t direction,
                       uint8_t actor_x, uint8_t actor_y, uint8_t sprite_base) {
    const uint8_t *record = action_frame_records + frame_data->record_offset * 4;
    uint8_t i;
    for (i = 0; i < 12; i++) {
        uint8_t tile, attr, rx, ry;
        int16_t sx, sy;
        uint8_t sprite = sprite_base + i;
        if (i >= frame_data->count) {
            move_sprite(sprite, 0, 0);
            continue;
        }
        tile = record[0];
        attr = record[1] | direction;
        rx = record[2];
        ry = record[3];
        record += 4;
        sx = actor_x + ((direction & 0x40) ? (int16_t)(8 - (int8_t)rx) : (int8_t)rx);
        sy = (int16_t)actor_y + ry - NES_SCREEN_CROP_Y;
        if (sy < 0 || sy >= 112 || sx < -8 || sx >= 160) {
            move_sprite(sprite, 0, 0);
            continue;
        }
        set_sprite_tile(sprite, tile);
        set_sprite_prop(sprite, (attr & 0x40) ? S_FLIPX : 0);
        move_sprite(sprite, (uint8_t)(sx + 8), (uint8_t)(sy + 16));
    }
}

static void enemies_draw(void) {
    uint8_t i;
    for (i = 0; i < MAX_ENEMIES; i++) {
        Enemy *e = &enemies[i];
        if (!e->active || (e->action == 0x40 && (frame & 4))) {
            uint8_t j;
            for (j = 0; j < 12; j++) move_sprite((i ? ENEMY1_SPRITE : ENEMY0_SPRITE) + j, 0, 0);
        } else {
            draw_actor(enemy_frame(e), e->attr, e->x, e->y, i ? ENEMY1_SPRITE : ENEMY0_SPRITE);
        }
    }
}

static void field_reset_position(void) {
    px = 0x40;
    py = 0x80;  /* stage $02 starts at NES Y=$80 ($CB3E-$CB4C). */
    py_high = 0;
    pface = DIR_RIGHT;
    world_x = 0;
    action = previous_action = 0;
    jump_step = jump_hold = high_jump = 0;
    attack_step = attack_hold = 0;
    drop_lock = landing_lock = 0;
    projectile_active = 0;
    pit_timer = life_drain = cosmo_drain = 0;
    hurt_timer = 0;
    scroll_delta = 0;
    enemies_reset();
}

void field_init(void) BANKED {
    uint16_t column;
    if (current_stage == 1) {
        stage_collision = taurus_collision;
        stage_world_map = taurus_world_map;
        stage_screen_count = TAURUS_SCREEN_COUNT;
        stage_world_tile_width = TAURUS_WORLD_TILE_WIDTH;
        stage_max_page = TAURUS_SCREEN_COUNT - 1;
    } else {
        stage_collision = action_collision;
        stage_world_map = action_world_map;
        stage_screen_count = ACTION_SCREEN_COUNT;
        stage_world_tile_width = ACTION_WORLD_TILE_WIDTH;
        stage_max_page = ACTION_SCREEN_COUNT - 1;
    }
    DISPLAY_OFF;
    HIDE_SPRITES;
    HIDE_WIN;
    field_reset_position();
    life = party_life[char_sel];
    cosmo = party_cosmo[char_sel];
    last_life = last_cosmo = 0xFF;
    idle_counter = 0;
    stage_load_assets(char_sel);
    action_load_vram(char_sel);  /* shared player/projectile tiles */
    if (current_stage == 1) taurus_load_vram();
    for (column = 0; column <= 20; column++) load_world_column(column);
    camera_tile = 0;
    camera_update();
    collision_update();
    hud_update();
    move_win(7, 112);
    SHOW_BKG;
    SHOW_WIN;
    SHOW_SPRITES;
    DISPLAY_ON;
}

uint8_t field_frame(void) BANKED {
    uint8_t i;
    frame++;
    scroll_delta = 0;
    previous_action = action;
    speed_update();
    idle_counter++;
    if (idle_counter >= 6) idle_counter = 0;

    if (life_drain) {
        life_drain--;
        life = (life >= 2) ? life - 2 : 0;
    }
    if (cosmo_drain) {
        cosmo_drain--;
        if (cosmo) cosmo--;
    }
    if (hurt_timer) hurt_timer--;
    if (pit_timer) {
        pit_timer--;
        if (pit_timer == 0 && life != 0) {
            field_reset_position();
            DISPLAY_OFF;
            for (i = 0; i <= 20; i++) load_world_column(i);
            camera_tile = 0;
            DISPLAY_ON;
        }
    }

    collision_update();
    if (action != ACTION_PIT) {
        attack_update();
        if (previous_action == ACTION_CROUCH) {
            drop_input();
        } else if (previous_action == ACTION_DROP) {
            py += 3;
            land_check();
        } else {
            jump_input();
            if (jump_step || (previous_action & 0xF0) == ACTION_JUMP) {
                jump_physics();
            } else {
                ground_input();
            }
        }
        enemies_update();
        projectile_update();
    }

    /* Original Aries exit: final world page, X >= $D0 and Y = $40.
       Taurus uses the same coordinates but its event module is still pending;
       never substitute Mu's scene for Aldebaran. */
    if (current_stage == 0 && world_x >= stage_max_page * 256 && px >= 0xD0 && py == 0x40) {
        party_life[char_sel] = life;
        party_cosmo[char_sel] = cosmo;
        return 1;
    }

    camera_update();
    hud_update();
    draw_player();
    draw_projectile();
    enemies_draw();
    return 0;
}
