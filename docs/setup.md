# Reproduce the local artifacts

The repository contains tools, tests and source-derived patch recipes. Supply
your own matching game discs and BIOS files. It contains no disc images,
extracted assets, translation corpus, emulator checkpoints or raw capture batches.
Approved promotional comparisons are included under media/.

## Tested host

The verified build uses macOS on an APFS volume. The builder uses `cp -c` for
copy-on-write disc copies. Linux and Windows are not verified build hosts.
Allow at least 8 GiB for build output above the project's 100 GiB free-space
floor. Keep the checkout, dependencies and output on the same volume.

Tested tools: CPython 3.14.10, Pillow 13.0.0, chdman 0.289 and xdelta3 3.2.2.
Python packages are pinned in `requirements-dev.txt`. chdman and xdelta3 must
be on PATH. Homebrew provides these commands in `rom-tools` and `xdelta`:

```sh
brew install rom-tools xdelta uv
uv venv --python 3.14.10 .venv
uv pip install --python .venv/bin/python -r requirements-dev.txt
```

Homebrew installs its current formula versions. For exact artifact identity,
use the tested command versions. A different CHD encoder version can change
container bytes even when its extracted disc content matches.

## User-supplied inputs

`config/input-manifest.json` lists all 32 required relative paths, lengths
and SHA1 values. Stage each file under `private/` at its listed path. It
includes the USA Sega CD single BIN/CUE and reference CHD, Japanese PC Engine
CD tracks/CUE, and four BIOS files. Do not rename tracks without preserving
CUE references.

The input specification contains metadata only. The staging command reads
and verifies files. It does not download or copy game data. Missing or wrong
files stop setup. A mismatched existing private manifest is not overwritten.

## Pinned reference tools

The build reads the PC Engine codec and reference metadata from this checkout:

```sh
mkdir -p .deps
git clone https://github.com/pepasjc/snatcher-translated.git .deps/snatcher-translated
git -C .deps/snatcher-translated checkout f181542e188a4c5bcd18080bb282518c53761acd
.venv/bin/python tools/setup_inputs.py
```

Keep the reference checkout read-only after setup. Its MIT codec is imported
at runtime. Its translation JSON files are used for private alignment and
are never added to this repository. The reference project licenses its
translation and documents under CC BY-NC-SA 4.0. See [CREDITS.md](../CREDITS.md) for their license scopes.
ScummVM, Genesis Plus GX and the assembler are investigation/harness tools;
they are not needed for the default artifact build. The public source subset does not bundle these investigation tools.

## Build and verify

```sh
.venv/bin/python tools/build.py
.venv/bin/python tools/verify_build.py
```

The build derives the approved text and artwork from untouched inputs. It
creates BIN/CUE, CHD and a raw-track-1 xdelta in `dist/`. It also creates the
numbered Mega EverDrive Pro BIN/CUE folder. The build receipt is
`build/m5/build-manifest.json`. Verification checks ISO file extents, both
size encodings, boot data, approved asset composition, sector EDC/ECC,
all 20 audio tracks and pregaps, xdelta decode, CHD extraction and the
EverDrive copy. These are packaging checks, not a new gameplay run.

Text recipes contain hash-guarded XOR spans over source records. Complete
original or replacement passages are materialized only in memory and ignored
working files. Recipe conversion preserves all 72 approved encoded outputs.

## Tests and private evidence

Synthetic tests do not need game files. Source-dependent tests require staged
inputs, extracted source and generated private reference records. The default
build creates those derivable records. Existing acceptance reports also refer
to local native states and golden screenshots. Those files are deliberately
excluded from GitHub. A clean clone does not recreate the old acceptance run
merely by running the build or its packaging verifier.

Patcher error handling has its own synthetic tests. The first command runs every
bad-input case through `browser/app.js`, then the vendored catalog self-test.
The second checks the error box in Chromium.

```sh
node tests/test_patcher_errors.js
python3 -m pytest tests/test_patcher_errors_ui.py -q
```

`browser/patcher-errors.js` is a vendored copy of the shared catalog. Don't edit
it here; change the canonical copy and copy it in again.

Full-game verification used a separate controller session and normal in-game
save/reload checks. Diagnostic captures and emulator states remain private.
Read ../KNOWN-ISSUES.md for the accepted scope and separate hardware limits.


## Build all Snatcher Patcher selections

After the default build and input setup above, derive the default private extraction and build the full selection matrix:

```sh
.venv/bin/python tools/scd_disc.py extract
.venv/bin/python tools/build_profiles.py
.venv/bin/python tools/verify_profile_matrix.py --root . \
  --profiles-root build/m8/profiles --registry build/m8/release/profiles.json \
  --evidence build/m8/profile-verification
```

This creates 16 profile manifests and 15 direct original-source deltas. The original-disc state has no delta. The default must reproduce the earlier accepted data-track and BIN hashes. Candidate files stay under build; the accepted default dist output is not replaced. Choose a fresh output directory after changing the build implementation.

The runtime profile registry is build/m8/release/profiles.json. It records the four settings and both patch/target checksums for each active selection. The canonical group catalogue remains validated even when a group is disabled.

To assemble Snatcher Patcher, use the separately pinned patch engine:

```sh
git clone https://github.com/marcrobledo/RomPatcher.js.git .deps/RomPatcher.js
git -C .deps/RomPatcher.js checkout 4f17297cd1dc0835a0b0747497fa15f5f63f1623
.venv/bin/python tools/build_player_browser.py --engine .deps/RomPatcher.js \
  --registry build/m8/release/profiles.json --output build/browser-candidate
```

Developer browser verification uses the pinned Playwright package and its Chromium, Firefox and WebKit runtimes. It is separate from the player tool, which needs no installed Python or browser automation package. Keep any downloaded runtimes with the local development dependencies. No patched game image, private capture or BIOS belongs in a public source package.

## Build the advanced choices

Run the input setup, default build and explicit extraction above first. The default build derives the private PC Engine provenance records used by every catalogue guard. The advanced builder does not accept missing provenance as an excuse to skip validation.

The public source retains the earlier registry as `legacy-profiles.json`. Use it to check all sixteen earlier target hashes while generating the new component release:

```sh
.venv/bin/python tools/build_choices.py \
  --source private/extracted/segacd-usa \
  --legacy legacy-profiles.json --output build/m9/choices
.venv/bin/python tools/verify_choices.py \
  --source private/extracted/segacd-usa \
  --registry build/m9/choices/release/profiles.json \
  --build-manifest build/m9/choices/build-manifest.json \
  --accepted build/m5/assets --legacy legacy-profiles.json \
  --evidence build/m9/verification
```

The builder derives 76 local family states and 70 compact source-relative VCDIFF components. It hashes all 4,096 final data tracks by composition. It does not retain thousands of complete discs. Family sector ownership is disjoint, including Alice's guarded directory-size and extra-sector changes. Original source and accepted default hashes are mandatory.

Use the pinned RomPatcher.js checkout from the preceding section to assemble the browser tool. The reviewed media directory supplies local previews:

```sh
.venv/bin/python tools/build_player_browser.py --engine .deps/RomPatcher.js \
  --registry build/m9/choices/release/profiles.json \
  --media media/assets --output build/m9/browser
.venv/bin/python tools/package_player_release.py --root . \
  --browser build/m9/browser --registry build/m9/choices/release/profiles.json \
  --media media --output build/m9/player
```

These output folders must be new. The exported source layout uses the same browser templates and package contents as the development layout. `profiles.json` is the format-2 registry. `legacy-profiles.json` is the preserved format-1 oracle. Both contain metadata; component and direct patch files remain under their respective directories.

The browser verifier exhausts all choices in Chromium. Pairwise Firefox/WebKit transforms and real full-disc downloads check the shared output wrapper separately. Large downloads and temporary game files must remain on the development volume. The verifier sets its download directory there and deletes native download files after validation. Console or natural-playthrough acceptance is separate from these checks.


## Prepare source integration tests

The builder extracts into its build directory. Source integration tests also
need the default private extraction. Derive it from your staged disc before
running those tests:

```sh
.venv/bin/python tools/scd_disc.py extract
.venv/bin/python -m pytest tests -q --basetemp=build/source-tests
```

This creates local ignored files. It does not download or publish game data.
