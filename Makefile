# Saint Seiya: Ougon Densetsu Kanketsu Hen - Game Boy (DMG-01) port
# Built with GBDK-2020 (SDCC / sm83).  MBC5, 256KB ROM.

GBDK_HOME ?= /opt/gbdk
LCC       := $(GBDK_HOME)/bin/lcc
LCCFLAGS  := -Wa-l -Wl-m -Wl-yt0x19 -Wl-yo16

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
             src/gen/screens_bank6.c \
             src_gb/temple.c \
             src/gen/taurus_data.c \
             src/gen/taurus_map.c
include src/gen/temple_sources.mk
SOURCES += $(TEMPLE_SOURCES)

.PHONY: all assets action-assets temple-assets taurus-assets reverse demo test-action test-combat test-temple clean

all: $(ROM)

$(ROM): $(SOURCES) src/gen/assets.h src/gen/temple_data.h src/gen/taurus_data.h
	mkdir -p $(BUILD_DIR)
	$(LCC) $(LCCFLAGS) -o $@ $(SOURCES)

# Regenerate tile/map C sources and 160x144 previews from the NES captures.
# Requires tools/gen_assets.py dependencies (Pillow, numpy, WQY font and the
# sprite extraction pickles in /tmp/sprites produced while auditing the ROM).
assets: temple-assets
	python3 tools/gen_assets.py
	python3 tools/extract_action_data.py
	python3 tools/extract_taurus_data.py

# Re-extract only the address-proven action-stage data from the original ROM.
action-assets:
	python3 tools/extract_action_data.py

# Convert the verified FCEUX Aries/map captures and render the Chinese script.
temple-assets:
	python3 tools/extract_temple_data.py

taurus-assets:
	python3 tools/extract_taurus_data.py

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

test-temple: demo
	node tools/temple_test.js

clean:
	rm -rf $(BUILD_DIR)
