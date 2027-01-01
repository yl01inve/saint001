#ifndef STAGE_DATA_H
#define STAGE_DATA_H

#include <stdint.h>

/* CHR bank tables */
extern const uint8_t chr_bank_tbl_1[14];
extern const uint8_t chr_bank_tbl_2[16];

/* Character palette tables */
extern const uint8_t char_pal_tbl_1[12];
extern const uint8_t char_pal_tbl_2[12];

/* Attribute tables */
extern const uint8_t attr_tbl_1[64];
extern const uint8_t attr_tbl_2[64];

/* Dialogue blocks */
extern const uint8_t * const dlg_blocks[5];
extern const uint8_t dlg_block_lens[5];

/* Stage thresholds */
extern const uint8_t stage_thresholds[5];

/* Functions */
void spawn_encounter(const uint16_t (*tbl)[2], uint8_t count, uint8_t start_idx);
void load_temple(uint8_t temple_id);

#endif /* STAGE_DATA_H */
