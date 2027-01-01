#ifndef TEMPLE_DATA_H
#define TEMPLE_DATA_H
#include <gb/gb.h>
#include <stdint.h>

#define TEMPLE_PAGE_INTRO_MU 0
#define TEMPLE_PAGE_INTRO_SEIYA 1
#define TEMPLE_PAGE_MENU 2
#define TEMPLE_PAGE_TALK1_SCARS 3
#define TEMPLE_PAGE_TALK1_INTENT 4
#define TEMPLE_PAGE_REPAIR_FLASH 5
#define TEMPLE_PAGE_REPAIR_CLOTHS 6
#define TEMPLE_PAGE_TALK2_HURRY 7
#define TEMPLE_PAGE_TALK2_POWER 8
#define TEMPLE_PAGE_TALK2_SEVENTH 9
#define TEMPLE_PAGE_ENDING 10
#define TEMPLE_PAGE_FIGHT_WHAT 11
#define TEMPLE_PAGE_FIGHT_HOW 12
#define TEMPLE_PAGE_FIGHT_TIME 13
#define TEMPLE_PAGE_MAP 14
#define TEMPLE_PAGE_COUNT 15

void load_temple_page_0(void) BANKED; /* bank 8, 130 tiles */
void load_temple_page_1(void) BANKED; /* bank 8, 176 tiles */
void load_temple_page_2(void) BANKED; /* bank 8, 104 tiles */
void load_temple_page_3(void) BANKED; /* bank 8, 127 tiles */
void load_temple_page_4(void) BANKED; /* bank 8, 119 tiles */
void load_temple_page_5(void) BANKED; /* bank 9, 133 tiles */
void load_temple_page_6(void) BANKED; /* bank 9, 141 tiles */
void load_temple_page_7(void) BANKED; /* bank 9, 123 tiles */
void load_temple_page_8(void) BANKED; /* bank 9, 101 tiles */
void load_temple_page_9(void) BANKED; /* bank 9, 131 tiles */
void load_temple_page_10(void) BANKED; /* bank 10, 150 tiles */
void load_temple_page_11(void) BANKED; /* bank 10, 82 tiles */
void load_temple_page_12(void) BANKED; /* bank 10, 106 tiles */
void load_temple_page_13(void) BANKED; /* bank 10, 117 tiles */
void load_temple_page_14(void) BANKED; /* bank 10, 58 tiles */

#endif
