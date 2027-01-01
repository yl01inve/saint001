#ifndef CHR_BANKS_H
#define CHR_BANKS_H
#include <stdint.h>
#define CHR_GB_BANKS 16
void chr_load_bank(uint8_t bank, uint8_t vram_bank) BANKED;
#endif
