# Snatcher Uncut v0.11.2-rc1

Fixes the three art bugs TheDuke72 found in v0.11.1-rc1 ([#2](https://github.com/t3chnaztea/snatcher-uncut-segacd/issues/2)).

- Isabella's foot no longer covers the head of the patron at the edge of the Outer Heaven stage. A 16x8 sprite copy of his head now draws in front of her, like on the PC Engine.
- With wide-scene costumes on, the Outer Heaven flashback shows the PC Engine crowd too. It reads its own copy of the art, and that copy was still stock.
- Lisa's leg outline is back, and the leftover shirt pixels on her chest are gone. Both the crime scene and the recap get the fix.
- Selections with the wide crowd and Lisa both off produce the same game as v0.11.1-rc1. The other 3,072 selections, including the default, have new target hashes.

Re-patch your untouched USA dump. Don't apply this over a BIN you already patched. Extract the player ZIP, open `browser/index.html` and pick your untouched USA BIN and CUE. It runs locally. The included Python/xdelta3 installer handles split-track layouts.

## Known issues

- With wide-scene costumes on, a guest group whose own choice is off keeps its seated view and doesn't turn when you talk to it. Its Sega CD turn art doesn't fit in the scene file anymore.
- New combinations have no console testing. Before v0.11.1-rc1, the default worked on a U.S. Genesis Model 2 with a Mega EverDrive Pro.
- English voices, music, expanded Act 3, adult ages and earlier exclusions are unchanged.

INSTALL.md, VERIFICATION.md and KNOWN-ISSUES.md are in the player ZIP.
