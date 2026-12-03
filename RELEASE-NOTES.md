# Snatcher Uncut v0.11.1-rc1

Fixes the Outer Heaven crowd and Lisa's Act 2 flashback ([#1](https://github.com/t3chnaztea/snatcher-uncut-segacd/issues/1)).

- With wide-scene costumes on, the seated Outer Heaven patrons have their heads and upper bodies back. They now use the PC Engine sprite frames.
- Lisa's Act 2 flashback shows the restored artwork. The game keeps a second copy of that picture, and the Lisa choice now restores both.
- Selections with the wide crowd and Lisa both off produce the same game as v0.11.0-rc1. Every other selection, including the default, has a new target hash.

Re-patch your untouched USA dump. Don't apply this over a BIN you already patched. Extract the player ZIP, open `browser/index.html` and pick your untouched USA BIN and CUE. It runs locally. The included Python/xdelta3 installer handles split-track layouts.

## Known issues

- With wide-scene costumes on, a guest group whose own choice is off keeps its seated view and doesn't turn when you talk to it. Its Sega CD turn art doesn't fit in the scene file anymore.
- New combinations have no console testing. Before this fix, the default worked on a U.S. Genesis Model 2 with a Mega EverDrive Pro.
- English voices, music, expanded Act 3, adult ages and earlier exclusions are unchanged.

INSTALL.md, VERIFICATION.md and KNOWN-ISSUES.md are in the player ZIP.
