# Contributing

Playtest it on real hardware. That's the most valuable thing you can do for this patch. My automated tests run in Genesis Plus GX, but only a console shows what really happens.

Thank you to everyone who's already played it on real hardware and told me what they saw. A report from a Genesis and Sega CD found the Outer Heaven crowd bug that v0.11.2-rc1 fixes.

## Playtest on real hardware

### What to test

- The scenes v0.11.2-rc1 changed: the Outer Heaven crowd and its flashback copy, Lisa's crime scene and the recap copy of her artwork.
- The restorations you picked. Check the guests talk and turn the way the comparison shots show.
- A save, a power cycle and a load from the game menu. That's still unchecked on a console.
- Play as far as you like. A full playthrough on a console hasn't happened yet.
- Anything I haven't covered: other Genesis and Sega CD models, PAL or Japanese consoles, flash carts, ODEs, MiSTer.

A run where everything works is a useful report too.

### What to report

- Console models and region, like a US Genesis Model 1 with a Sega CD Model 1.
- How you loaded it: a flash cart or ODE with its firmware version, like a Mega EverDrive Pro. Or a burned CD-R.
- Burned disc or image file.
- Emulator and version, if you tried one too.
- Build version and your settings code, like `v0.11.2-rc1` and `SP2:xfff`. The receipt has both.
- Video connection and display.
- What happened.
- The steps to get there.

### Screenshots, photos and video

A screenshot or a phone photo of the screen helps a lot. It doesn't need to be pretty. A short video is even better for animation, sound or timing problems.

### Where to post it

Open a [playtest report](https://github.com/t3chnaztea/snatcher-uncut-segacd/issues/new?template=playtest_report.yml). One console per report. Found more than one problem? List them all in the same report.

## Never post game data

Don't attach or link disc images, BIN or CUE files, BIOS files or save states. I'll delete them. Photos and videos of the screen are fine.

## Code

Pull requests are welcome. Open an issue first for anything big. Your code goes in under the [MIT License](LICENSE). [What the license covers](LICENSE-SCOPE.md).
