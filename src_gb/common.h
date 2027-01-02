#ifndef COMMON_H
#define COMMON_H

#include <gb/gb.h>
#include <stdint.h>

/* Shared opening/action state and original four-character party data. */
extern uint8_t state;
extern uint8_t char_sel;
extern uint8_t joy, prev_joy, pressed;
extern uint16_t frame;
extern uint8_t party_cosmo[4], party_life[4];
extern uint16_t party_cosmo_max[4], party_life_max[4];
extern uint16_t seventh_sense;
extern uint8_t aries_cleared;
extern uint8_t current_stage; /* 0=Aries/$02, 1=Taurus/$03 */

void status_refresh(void);

#endif /* COMMON_H */
