#ifndef COMMON_H
#define COMMON_H

#include <gb/gb.h>
#include <stdint.h>

/* Shared opening/action state. */
extern uint8_t state;
extern uint8_t char_sel;
extern uint8_t joy, prev_joy, pressed;
extern uint16_t frame;

#endif /* COMMON_H */
