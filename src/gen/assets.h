#ifndef ASSETS_H
#define ASSETS_H
#include <stdint.h>
// fixed screen loaders (banked)
void load_title_stars(void) BANKED;
void load_title_menu(void) BANKED;
void load_nosave(void) BANKED;
void load_story1(void) BANKED;
void load_story2(void) BANKED;
void load_map(void) BANKED;
void load_party0(void) BANKED;
void load_party1(void) BANKED;
void load_party2(void) BANKED;
void load_party3(void) BANKED;
void load_status(void) BANKED;
void load_clear(void) BANKED;
void load_gameover(void) BANKED;
void load_pause(void) BANKED;
void stage_load_assets(uint8_t char_idx) BANKED;
extern const uint8_t cursor_tile_data[];
#define STAGE_DIGIT_BASE 77
#define STAGE_SPR_BASE 87
#define SPR_PLAYER0 (STAGE_SPR_BASE + 0)
#define SPR_PLAYER1 (STAGE_SPR_BASE + 8)
#define SPR_PLAYER2 (STAGE_SPR_BASE + 16)
#define SPR_PLAYER3 (STAGE_SPR_BASE + 24)
#define SPR_ENEMY_STAND (STAGE_SPR_BASE + 32)
#define SPR_ENEMY_JUMP (STAGE_SPR_BASE + 40)
#define SPR_STAR (STAGE_SPR_BASE + 50)
#define SPR_CURSOR (STAGE_SPR_BASE + 54)
#define STAGE_TOTAL_TILES 142
#endif
