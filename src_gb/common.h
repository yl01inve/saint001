#ifndef COMMON_H
#define COMMON_H

#include <gb/gb.h>
#include <stdint.h>

/* shared types */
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

/* global state */
extern uint8_t state;
extern uint8_t char_sel;
extern uint8_t joy, prev_joy, pressed;
extern uint16_t frame;
extern uint16_t rng;
extern Enemy enemies[];
extern uint8_t temple_id;
extern uint8_t map_segment;

/* sound */
extern void sfx(uint8_t pitch, uint8_t decay);

#endif /* COMMON_H */
