# Changes

## v0.11.3-rc1

Snatcher Patcher explains bad input files. The game output is the same as v0.11.2-rc1: every one of the 4,096 target hashes is unchanged.

- A wrong file gets a named error and a fix: archives, CHD/ECM, 2048-byte ISOs, a lone CUE, a later track of a split set, empty or truncated files, web pages, the wrong region or game, an already patched BIN and a bad checksum.
- Each error links to its row in the README troubleshooting table.
- The size and checksum errors quote the Redump disc 20559 Track 1 entry.
- Picking choices other than the console-tested default shows a warning that they passed emulator and checksum checks only.
- An unexpected failure shows one copyable diagnostic line for a bug report. It holds no file names or paths.
- The browser tool adds `browser/patcher-errors.js`, a vendored copy of the shared error catalog (1.1.0).

## v0.11.2-rc1

Fixes [issue #2](https://github.com/t3chnaztea/snatcher-uncut-segacd/issues/2).

- Outer Heaven: Isabella's foot no longer covers the head of the patron at the stage edge. A 16x8 sprite copy of that head now draws in front of her, as on the PC Engine.
- Outer Heaven flashback: the game redraws the bar from its own copy of the crowd art in DATA_H09. Wide-scene costumes now convert that copy too.
- Lisa: her leg outline is back and the leftover dress pixels on her chest are gone, in the crime scene and in the recap.

Wide-scene costumes now also change DATA_H09. The crowd and Lisa own separate sectors of that file.

## v0.11.1-rc1

Fixes [issue #1](https://github.com/t3chnaztea/snatcher-uncut-segacd/issues/1).

- Outer Heaven: with wide-scene costumes on, the seated patrons now keep their heads and upper bodies. The PC Engine draws those parts as sprites; the earlier conversion copied only its background layer. Seated views now use the PC Engine sprite frames.
- Lisa: the Act 2 recap reuses her artwork from a second file. That copy stayed censored. The Lisa choice now restores both copies.

With wide-scene costumes on, a guest group whose own choice is off now keeps its seated view and does not turn when spoken to. Selections with both the wide crowd and Lisa off keep their v0.11.0-rc1 output.

## v0.11.0-rc1

Snatcher Patcher adds twelve individual controls: database chronology, Moscow, newspaper, Neo Kobe, five paired guest groups, wide-scene costumes, Alice and Lisa. All 4,096 target hashes are recorded. Every one of the sixteen earlier configurations retains its exact game bytes.

- Start with a named preset or fine-tune each choice.
- Save preferences as JSON or a portable code. Import settings and supported configurable-release receipts.
- Compare local reference captures, with NSFW previews closed by default.
- Identify a known patched BIN by its data-track hash. Audio is not checked during identification.
- Copy the offline command for the selected settings.
- Compose checked source-relative components into one verified target. No full game image is included.

The wide crowd is independent of the five interactive guest groups. Rear/front views keep their corresponding dialogue and headings. Miss Money's views stay paired. H2O/Gulliver stay together. Individual dates can intentionally mix chronologies; the interface marks that state. Existing content exclusions and audio/story/age limits remain.

## v0.10.0-rc1

Snatcher Patcher adds four controls: dates, cameo artwork with dialogue, Alice animation with timing, and Lisa artwork. All 16 settings have verified output identities. Fifteen supply patches; the unchanged-disc selection needs no patch.

The default reproduces v0.9.0-rc1 exactly. Original Sega CD dates can now be kept with any selection of the three art groups. Each active setting uses one direct, checked patch. Browser and offline receipts identify the selection. Changing settings clears old downloads. Controls lock while patching.

All 16 disc outputs passed asset, ISO, sector, audio and CUE checks. Browser testing passed 45 full-disc and 15 raw-track cases. Offline testing passed 60 cases across four layouts. Existing release assets remain intact. New combinations are not console-accepted.

## v0.9.0-rc1

Initial release candidate. Physical-console acceptance has not run.

The restoration comprises 37 approved records. There are 31 text records: 26 chronology records and five cameo identity groups. There are six art records: three opening date captions and three visual restoration families. A record can cover several dependent edits or views.

### Text

Selected dates return the main chronology to 2042. Dependent date edits follow the compared source records. The text changes comprise 72 encoded edits across dialogue and headings. Most of the English localization remains intact.

Outer Heaven descriptions and headings identify the restored costume patrons. Short resident headings use "Corn." and "Money" where space is limited. Associated text gives Cornelius and Miss Money in full. The existing combined H2O/Gulliver menu branch remains.

### Art

Outer Heaven uses the six source costume views in its rear and front views. The original dancer and lighting animation remain.

The dog scene uses the restored 14-frame animation with its completion wait. The surrounding scene and original audio remain. The adult corpse scene uses the approved source pose.

The opening captions show 1991 for Moscow, 2039 on both newspaper date elements, and 2042 for Neo Kobe. Shared font glyphs remain unchanged.

### Preserved content and limits

The English voice cast, original music, and Sega CD story additions remain. Adult ages remain 18. Optional menus and other unapproved changes remain unchanged. Excluded sexualized-minor content and excluded age changes remain unchanged.

The opening and database show 1991 for the catastrophe date. Retained speech says 1996. The patch does not alter audio to resolve this discrepancy.

This release contains no game image or BIOS. The release patch applies to the supported raw data track. Audio comes from the player's own dump.
