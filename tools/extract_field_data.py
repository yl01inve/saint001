#!/usr/bin/env python3
"""Compatibility entry point for the verified action-data extractor.

The old implementation guessed four-byte "enemy HP/position" records from
unreferenced PRG regions and emitted incomplete zero-filled tables.  Those
interpretations were not valid.  Use tools/extract_action_data.py, which emits
only address-proven terrain, jump, projectile and metasprite records.
"""

from extract_action_data import main


if __name__ == "__main__":
    main()
