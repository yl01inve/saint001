# Saint Seiya (聖鬥士星矢) - Game Boy (DMG-01) Port
# Based on NES ROM reverse engineering
# Target: DMG-01 (Original Game Boy)
# Author: Port project
# No gameplay modifications - faithful port

RGBASM  ?= rgbasm
RGBLINK ?= rgblink
RGBFIX  ?= rgbfix
RGBGFX  ?= rgbgfx

# Project settings
PROJECT    = saint001
ROM_NAME   = SAINTSEIYA
VERSION    = 1.0
BUILD_DIR  = obj
OUT_DIR    = bin

# Main source file (includes all modules)
MAIN_SRC   = src/main.asm

# RGBDS flags
ASMFLAGS  = -I src/include -Weverything -p 0xFF
LINKFLAGS = -n $(OUT_DIR)/$(PROJECT).sym -m $(OUT_DIR)/$(PROJECT).map -p 0xFF
FIXFLAGS  = -v -p 0xFF -t "$(ROM_NAME)" -r 0 -j -k "01" -l 0x33 -m 0x1B -r 0 -n 0

OBJS = $(BUILD_DIR)/main.o

# Default target
.PHONY: all clean debug release test run

all: release

# Release build
release: $(OUT_DIR)/$(PROJECT).gb

$(OUT_DIR)/$(PROJECT).gb: $(OBJS) | $(OUT_DIR)
	$(RGBLINK) $(LINKFLAGS) -o $@ $(OBJS)
	$(RGBFIX) $(FIXFLAGS) $@
	@echo "Build complete: $@"

# Debug build
debug: ASMFLAGS += -DDEBUG
debug: $(OUT_DIR)/$(PROJECT)_debug.gb

$(OUT_DIR)/$(PROJECT)_debug.gb: $(OBJS) | $(OUT_DIR)
	$(RGBLINK) $(LINKFLAGS) -o $@ $(OBJS)
	$(RGBFIX) $(FIXFLAGS) -t "ROM_ONLY" $@

# Compile main assembly file
$(BUILD_DIR)/main.o: $(MAIN_SRC) | $(BUILD_DIR)
	$(RGBASM) $(ASMFLAGS) -o $@ $<

# Create build directories
$(BUILD_DIR) $(OUT_DIR):
	mkdir -p $@

# Convert graphics with rgbgfx
$(GFX_DIR)/%.2bpp: $(GFX_DIR)/%.png
	$(RGBGFX) -o $@ $<

$(GFX_DIR)/%.1bpp: $(GFX_DIR)/%.png
	$(RGBGFX) -d 1 -o $@ $<

# Clean build artifacts
clean:
	rm -rf $(BUILD_DIR) $(OUT_DIR)
	@echo "Clean complete"

# Run in emulator (requires sameboy, bgb, or mGBA)
run: release
	@if command -v sameboy >/dev/null 2>&1; then \
		sameboy $(OUT_DIR)/$(PROJECT).gb; \
	elif command -v mGBA >/dev/null 2>&1; then \
		mGBA $(OUT_DIR)/$(PROJECT).gb; \
	elif command -v bgb >/dev/null 2>&1; then \
		bgb $(OUT_DIR)/$(PROJECT).gb; \
	else \
		echo "No Game Boy emulator found. Install sameboy, mGBA, or BGB."; \
	fi

# Generate symbol file for debugging
symbols: $(OUT_DIR)/$(PROJECT).sym

# Show ROM info
info: release
	@echo "=== ROM Information ==="
	@$(RGBFIX) -v $(OUT_DIR)/$(PROJECT).gb

# Install RGBDS if not present
install-rgbds:
	@if ! command -v rgbasm >/dev/null 2>&1; then \
		echo "Installing RGBDS..."; \
		if command -v apt >/dev/null 2>&1; then \
			sudo apt update && sudo apt install -y rgbds; \
		elif command -v brew >/dev/null 2>&1; then \
			brew install rgbds; \
		elif command -v pacman >/dev/null 2>&1; then \
			sudo pacman -S rgbds; \
		else \
			echo "Please install RGBDS manually from https://github.com/gbdev/rgbds"; \
		fi; \
	else \
		echo "RGBDS already installed"; \
	fi

# Disassembly tools
disasm: tools/disasm_nes.py
	python3 tools/disasm_nes.py prg.bin > disasm_output.asm

# Extract graphics from NES CHR
extract-gfx: tools/extract_chr.py
	python3 tools/extract_chr.py chr.bin $(GFX_DIR)/nes_chr_extracted

# Help
help:
	@echo "Saint Seiya Game Boy Port - Build System"
	@echo ""
	@echo "Targets:"
	@echo "  all/release  - Build release ROM (default)"
	@echo "  debug        - Build debug ROM with symbols"
	@echo "  clean        - Remove build artifacts"
	@echo "  run          - Build and run in emulator"
	@echo "  info         - Show ROM header info"
	@echo "  install-rgbds - Install RGBDS toolchain"
	@echo "  disasm       - Disassemble NES PRG ROM"
	@echo "  extract-gfx  - Extract graphics from NES CHR"
	@echo "  help         - Show this help"
