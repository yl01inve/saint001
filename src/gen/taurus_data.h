#ifndef TAURUS_DATA_H
#define TAURUS_DATA_H
#include <gb/gb.h>
#include <stdint.h>
#define TAURUS_STAGE_ID 3
#define TAURUS_SCREEN_COUNT 8
#define TAURUS_WORLD_TILE_WIDTH 256
#define TAURUS_WORLD_TILE_ROWS 14
#define TAURUS_BG_BASE 72
#define TAURUS_BG_NEW_COUNT 78
extern const uint8_t taurus_collision[1408];
extern const uint8_t taurus_world_map[3584];
extern const uint8_t taurus_bg_tiles[1248];
void taurus_load_vram(void) BANKED;
#endif
