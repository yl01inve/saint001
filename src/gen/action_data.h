#ifndef ACTION_DATA_H
#define ACTION_DATA_H
#include <gb/gb.h>
#include <stdint.h>

#define ACTION_STAGE_ID 2
#define ACTION_SCREEN_COUNT 7
#define ACTION_WORLD_TILE_WIDTH 224
#define ACTION_WORLD_TILE_ROWS 14
#define ACTION_WORLD_PIXEL_WIDTH 1792
#define ACTION_BG_BASE 72
#define ACTION_BG_NEW_COUNT 82
#define ACTION_PLAYER_BASE 154
#define ACTION_PLAYER_NEW_COUNT 102
#define ACTION_FRAME_RECORD_SIZE 4
#define ACTION_FRAME_IDLE 0
#define ACTION_FRAME_WALK0 1
#define ACTION_FRAME_WALK1 2
#define ACTION_FRAME_WALK2 3
#define ACTION_FRAME_WALK3 4
#define ACTION_FRAME_CROUCH 5
#define ACTION_FRAME_JUMP 6
#define ACTION_FRAME_ATTACK_STAND 7
#define ACTION_FRAME_ATTACK_CROUCH 8
#define ACTION_FRAME_ATTACK_JUMP 9

typedef struct {
    uint16_t record_offset;
    uint8_t count;
} ActionFrame;

extern const uint8_t action_collision[1232];
extern const uint8_t action_world_map[3136];
extern const uint8_t action_bg_tiles[1312];
extern const uint8_t action_player_tiles[1632];
extern const uint8_t action_frame_records[1880];
extern const uint8_t action_vertical_lengths[4];
extern const uint8_t action_direction_lengths[4];
extern const uint8_t action_normal_vertical[60];
extern const uint8_t * const action_high_vertical[4];
extern const uint8_t * const action_directional[4];
extern const ActionFrame * const action_player_frames[4][10];
extern const ActionFrame * const action_enemy_frames[2][10];
extern const uint8_t * const action_projectiles[4];
extern const ActionFrame action_seiya_idle;
extern const ActionFrame action_seiya_walk0;
extern const ActionFrame action_seiya_walk1;
extern const ActionFrame action_seiya_walk2;
extern const ActionFrame action_seiya_walk3;
extern const ActionFrame action_seiya_crouch;
extern const ActionFrame action_seiya_jump;
extern const ActionFrame action_seiya_attack_stand;
extern const ActionFrame action_seiya_attack_crouch;
extern const ActionFrame action_seiya_attack_jump;
extern const uint8_t action_seiya_projectile[2];
extern const ActionFrame action_shiryu_idle;
extern const ActionFrame action_shiryu_walk0;
extern const ActionFrame action_shiryu_walk1;
extern const ActionFrame action_shiryu_walk2;
extern const ActionFrame action_shiryu_walk3;
extern const ActionFrame action_shiryu_crouch;
extern const ActionFrame action_shiryu_jump;
extern const ActionFrame action_shiryu_attack_stand;
extern const ActionFrame action_shiryu_attack_crouch;
extern const ActionFrame action_shiryu_attack_jump;
extern const uint8_t action_shiryu_projectile[2];
extern const ActionFrame action_hyoga_idle;
extern const ActionFrame action_hyoga_walk0;
extern const ActionFrame action_hyoga_walk1;
extern const ActionFrame action_hyoga_walk2;
extern const ActionFrame action_hyoga_walk3;
extern const ActionFrame action_hyoga_crouch;
extern const ActionFrame action_hyoga_jump;
extern const ActionFrame action_hyoga_attack_stand;
extern const ActionFrame action_hyoga_attack_crouch;
extern const ActionFrame action_hyoga_attack_jump;
extern const uint8_t action_hyoga_projectile[2];
extern const ActionFrame action_shun_idle;
extern const ActionFrame action_shun_walk0;
extern const ActionFrame action_shun_walk1;
extern const ActionFrame action_shun_walk2;
extern const ActionFrame action_shun_walk3;
extern const ActionFrame action_shun_crouch;
extern const ActionFrame action_shun_jump;
extern const ActionFrame action_shun_attack_stand;
extern const ActionFrame action_shun_attack_crouch;
extern const ActionFrame action_shun_attack_jump;
extern const uint8_t action_shun_projectile[2];
extern const ActionFrame action_actor5_idle;
extern const ActionFrame action_actor5_walk0;
extern const ActionFrame action_actor5_walk1;
extern const ActionFrame action_actor5_walk2;
extern const ActionFrame action_actor5_walk3;
extern const ActionFrame action_actor5_crouch;
extern const ActionFrame action_actor5_jump;
extern const ActionFrame action_actor5_attack_stand;
extern const ActionFrame action_actor5_attack_crouch;
extern const ActionFrame action_actor5_attack_jump;
extern const ActionFrame action_actor6_idle;
extern const ActionFrame action_actor6_walk0;
extern const ActionFrame action_actor6_walk1;
extern const ActionFrame action_actor6_walk2;
extern const ActionFrame action_actor6_walk3;
extern const ActionFrame action_actor6_crouch;
extern const ActionFrame action_actor6_jump;
extern const ActionFrame action_actor6_attack_stand;
extern const ActionFrame action_actor6_attack_crouch;
extern const ActionFrame action_actor6_attack_jump;

void action_load_vram(uint8_t char_id) BANKED;
#endif
