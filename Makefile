# Saint Seiya: Ougon Densetsu Kanketsu Hen - Game Boy (DMG-01) port
# Built with GBDK-2020 (SDCC / sm83).  MBC5, 128KB ROM.

GBDK_HOME ?= /opt/gbdk
LCC       := $(GBDK_HOME)/bin/lcc
LCCFLAGS  := -Wa-l -Wl-m -Wl-yt0x19 -Wl-yo8

BUILD_DIR := build_gb
ROM       := $(BUILD_DIR)/saint001.gb
SOURCES   := src_gb/main.c \
             src_gb/field.c \
             src/gen/action_data.c \
             src/gen/common_data.c \
             src/gen/screens_bank1.c \
             src/gen/screens_bank2.c \
             src/gen/screens_bank3.c \
             src/gen/screens_bank4.c \
             src/gen/stage_bank5.c \
             src/gen/screens_bank6.c

.PHONY: all assets action-assets reverse demo test-action test-combat clean

all: $(ROM)

$(ROM): $(SOURCES) src/gen/assets.h
	mkdir -p $(BUILD_DIR)
	$(LCC) $(LCCFLAGS) -o $@ $(SOURCES)

# Regenerate tile/map C sources and 160x144 previews from the NES captures.
# Requires tools/gen_assets.py dependencies (Pillow, numpy, WQY font and the
# sprite extraction pickles in /tmp/sprites produced while auditing the ROM).
assets: action-assets
	python3 tools/gen_assets.py

# Re-extract only the address-proven action-stage data from the original ROM.
action-assets:
	python3 tools/extract_action_data.py

reverse:
	python3 tools/disasm_mmc1.py 聖鬥士星矢.nes -o docs/reverse
	python3 tools/disasm_field_fast.py 聖鬥士星矢.nes docs/reverse/field_engine.asm

# Copy the built ROM into the GitHub Pages web demo directory.
demo: $(ROM)
	cp $(ROM) docs/web_demo/saint001.gb

# Requires a local server: python3 -m http.server 8081 -d docs/web_demo
test-action: demo
	node tools/action_test.js

test-combat: demo
	node tools/combat_test.js

clean:
	rm -rf $(BUILD_DIR)
