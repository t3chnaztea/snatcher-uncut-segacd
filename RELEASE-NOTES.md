# Snatcher Uncut v0.11.1-rc1

This release candidate fixes two bugs reported in issue #1.

With wide-scene costumes on, Outer Heaven patrons were missing heads and body parts. The PC Engine draws those parts as sprites, and the earlier conversion copied only the background. The seated crowd now uses the PC Engine sprite frames. With the wide crowd on, a guest group whose own choice is off keeps its seated view and does not turn when spoken to.

Lisa's artwork was still censored in the Act 2 flashback. The game keeps a second copy of that picture for the recap. The Lisa choice now restores both copies.

Selections with both the wide crowd and Lisa off produce the same game as v0.11.0-rc1. Other selections, including the default, have new target hashes. Patch your untouched USA dump again; do not apply this patch over an earlier patched BIN.

Extract the player ZIP and open `browser/index.html`. Use your own untouched USA BIN and CUE. The tool runs locally. The included Python/xdelta3 installer also supports split-track layouts.

English voices, music, expanded Act 3, adult ages and prior exclusions remain unchanged. New combinations have no console acceptance. Read INSTALL.md, VERIFICATION.md and KNOWN-ISSUES.md in the player ZIP. Earlier releases and assets remain available.
