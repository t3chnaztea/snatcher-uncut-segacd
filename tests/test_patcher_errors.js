/* Bad-input checks through the real patcher path. Synthetic bytes only; no game data.
 * Run: node tests/test_patcher_errors.js */
'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const browser = path.join(__dirname, '../browser');
globalThis.PatcherErrors = require(path.join(browser, 'patcher-errors.js'));
globalThis.SnatcherChoices = require(path.join(browser, 'choices.js'));
const app = require(path.join(browser, 'app.js'));
const choices = globalThis.SnatcherChoices;
const TRACK = app.TRACK_BYTES;
const sha = (data, alg = 'sha256') => crypto.createHash(alg).update(data).digest('hex');

// Format-2 registry with fake component hashes (same shape as tests/test_choice_installer.py).
function registry(extraTarget) {
  const targets = {};
  for (let n = 0; n < choices.CHOICE_COUNT; n++) { const id = 'x' + n.toString(16).padStart(3, '0'); targets[id] = sha('target-' + id); }
  targets.x000 = choices.SOURCE.track1_sha256;
  targets[choices.DEFAULT_CHOICE_ID] = '91eeb78848afa0e4c2d2898ae94d334208146c05bd431fa10f5f452de7119e0e';
  if (extraTarget) targets.x001 = extraTarget;
  const families = choices.FAMILIES.map(([id, keys, files], lba) => ({id, setting_keys: keys, files, ranges: [{lba, count: 1}],
    variants: Array.from({length: (1 << keys.length) - 1}, (_, i) => { const v = id + '-' + (i + 1).toString(16).padStart(2, '0');
      return {value: i + 1, id: v, patch: {file: `patches/components/${v}.xdelta`, sha256: sha('patch-' + v)}, decoded_bytes: 2352, decoded_sha256: sha('decoded-' + v)}; })}));
  return {format: 2, version: 'v0.0.0-test', default_profile: choices.DEFAULT_CHOICE_ID, source: choices.SOURCE, families, targets};
}

// A File stand-in: fixed head bytes, zeros after, any size. slice() builds bytes on demand.
function file(name, size, head = new Uint8Array(0), {fill = 0, fail} = {}) {
  return {name, size, slice(start = 0, end = size) {
    return {async arrayBuffer() {
      if (fail) throw fail;
      const out = new Uint8Array(Math.max(0, Math.min(end, size) - start)).fill(fill);
      out.set(head.subarray(start, start + out.length).subarray(0, Math.max(0, Math.min(head.length - start, out.length))));
      return out.buffer;
    }};
  }};
}
const bytes = (...parts) => { const b = new Uint8Array(0x9800); for (const [off, v] of parts) b.set(typeof v === 'string' ? Array.from(v, c => c.charCodeAt(0)) : v, off); return b; };
const SYNC = [0x00, ...Array(10).fill(0xff), 0x00];
const segaHead = ({raw = true, system = 'SEGA GENESIS    ', product = 'GM T-95035 -00  '} = {}) => {
  const base = raw ? 16 : 0;
  return bytes(...(raw ? [[0, SYNC]] : []), [base, 'SEGADISCSYSTEM  '], [base + 0x100, system], [base + 0x120, 'SNATCHER'], [base + 0x180, product]);
};

let passed = 0;
const seen = [];
async function expectError(label, run, code, pattern) {
  let error;
  try { await run(); } catch (e) { error = e; }
  assert.ok(error, label + ': expected an error');
  const info = app.describeError(error, {size: 1});
  assert.ok(info, label + ': expected a catalog error, got: ' + error.message);
  assert.equal(info.code, code, label + ': ' + [info.title, info.detail].join(' '));
  const text = [info.title, info.detail, info.next].join(' ');
  if (pattern) assert.match(text, pattern, label);
  assert.match(info.help, /^https:\/\/github\.com\/t3chnaztea\/snatcher-uncut-segacd#[a-z0-9-]+$/, label + ': help link');
  seen.push(text); passed++;
  return info;
}
const reg = registry();
const patch = (bin, cue, options = {}) => app.patch(bin, cue, () => {}, {registry: reg, profileId: 'xfff', ...options});

(async () => {
  // Archives and compressed images.
  await expectError('zip', () => patch(file('Snatcher.zip', 400e6, bytes([0, [0x50, 0x4b, 3, 4]]))), 'ARCHIVE', /ZIP archive.*Extract it first.*\.bin and \.cue/);
  await expectError('7z', () => patch(file('Snatcher.7z', 400e6, bytes([0, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]]))), 'ARCHIVE', /7-Zip/);
  await expectError('rar', () => patch(file('Snatcher.rar', 400e6, bytes([0, 'Rar!\x1a\x07\x00']))), 'ARCHIVE', /RAR/);
  await expectError('chd', () => patch(file('Snatcher.chd', 300e6, bytes([0, 'MComprHD']))), 'COMPRESSED_IMAGE', /chdman extractcd/);
  await expectError('ecm', () => patch(file('Snatcher.bin.ecm', 300e6, bytes([0, 'ECM\0']))), 'COMPRESSED_IMAGE', /unecm/);
  await expectError('empty', () => patch(file('Snatcher.bin', 0)), 'EMPTY_FILE', /0 bytes/);
  await expectError('web page', () => patch(file('Snatcher.bin', 4000, bytes([0, '<!doctype html>']))), 'WRONG_FILE', /web page/);

  // ISO with 2048-byte sectors: Sega CD header without the raw sync, and a generic ISO9660 PVD.
  await expectError('sega cd iso', () => patch(file('Snatcher.iso', 56014 * 2048, segaHead({raw: false}))), 'ISO_2048', /2048-byte sectors.*raw Mode1\/2352.*BIN\/CUE/);
  await expectError('iso9660', () => patch(file('Snatcher.bin', 56014 * 2048, bytes([0x8001, 'CD001']))), 'ISO_2048', /2048-byte/);

  // CUE without its BIN: picked in the BIN field, or no BIN at all.
  const cueText = new TextEncoder().encode('FILE "Snatcher.bin" BINARY\n  TRACK 01 MODE1/2352\n');
  await expectError('cue in bin field', () => patch(file('Snatcher.cue', cueText.length, cueText)), 'SHEET_ONLY', /CUE sheet.*Pick the BIN in step 02/);
  await expectError('cue without bin', () => patch(null, file('Snatcher.cue', cueText.length, cueText)), 'SHEET_ONLY', /step 02.*step 03/);

  // Split-track set: an audio track picked instead of Track 01.
  await expectError('split audio track', () => patch(file('Snatcher (USA) (Track 02).bin', 1164240)), 'SPLIT_TRACK', /Track 02 of a split-track set.*"Track 01".*leave the CUE field empty.*offline installer/);

  // Size.
  await expectError('too small', () => patch(file('Snatcher.bin', 2352 * 100, segaHead())), 'TOO_SMALL', /235,200 bytes.*131,744,928 bytes.*Redump entry for Snatcher \(USA\) for Sega CD \(T-95035\) \(http:\/\/redump\.org\/disc\/20559\/\).*SHA-1 1f4164205ed736a0d9a03eb7972868e9aa737d35, CRC32 13ad0387/);
  await expectError('too large', () => patch(file('Snatcher.bin', 1073741824 + 2352, segaHead())), 'TOO_LARGE', /bigger than the clean dump/);
  await expectError('odd size', () => patch(file('Snatcher.bin', TRACK + 7, segaHead())), 'TOO_LARGE', /131,744,935 bytes/);

  // Header: Europe Mega-CD and another Sega CD game.
  await expectError('europe header', () => patch(file('Snatcher (Europe).bin', TRACK, segaHead({system: 'SEGA MEGA DRIVE '}))), 'WRONG_REGION', /European Mega-CD \(T-95035-05\).*Snatcher \(USA\) for Sega CD \(T-95035\).*redump\.org\/disc\/20559/);
  await expectError('other game', () => patch(file('Other.bin', TRACK, segaHead({product: 'GM T-12345 -00  '}))), 'WRONG_GAME', /T-12345 SEGA GENESIS/);
  assert.ok(PatcherErrors.config.known.some(k => k.sha1 === 'cd1c35713c57936e9a268df3fa3a1e93b395db0a'), 'Europe Track 1 SHA-1 is a known wrong region');

  // Right size, wrong checksum: reaches the hash step, then names the pinned SHA-1.
  const track = segaHead();
  const synthetic = new Uint8Array(TRACK); synthetic.set(track);
  const mismatch = await expectError('checksum', () => patch(file('Snatcher.bin', TRACK, track)), 'CHECKSUM_MISMATCH', /Right size, wrong checksum.*SHA-1 [0-9a-f]{40}.*1f4164205ed736a0d9a03eb7972868e9aa737d35/);
  assert.match(mismatch.detail, new RegExp(sha(synthetic, 'sha1')));

  // Already patched: the data track hash is one of this release's outputs.
  const patchedReg = registry(sha(synthetic));
  await expectError('already patched', () => app.patch(file('Snatcher Uncut x001.bin', TRACK, track), null, () => {}, {registry: patchedReg, profileId: 'xfff'}), 'ALREADY_PATCHED', /already patched.*SP2:x001.*Use it directly.*clean original/);
  // The same file through the legacy format-1 path.
  const legacy = {format: 1, version: 'v0.10.0-test', default_profile: app.DEFAULT_PROFILE_ID, source: choices.SOURCE, profiles: app.PROFILE_IDS.map(id => {
    const flags = id.match(/[01]/g).map(x => x === '1'), noPatch = id === 'd0-c0-a0-l0';
    const target = noPatch ? choices.SOURCE.track1_sha256 : id === app.DEFAULT_PROFILE_ID ? '91eeb78848afa0e4c2d2898ae94d334208146c05bd431fa10f5f452de7119e0e' : id === 'd0-c0-a0-l1' ? sha(synthetic) : sha('t-' + id);
    return {id, settings: {dates: flags[0] ? 'japanese' : 'segacd', cameos: flags[1], alice: flags[2], lisa: flags[3]}, no_patch: noPatch, target_track1_sha256: target,
      patch: noPatch ? null : {file: `patches/profiles/${id}.xdelta`, sha256: id === app.DEFAULT_PROFILE_ID ? '11230ae147d262550d5fd1a0ef397240764f187d4a8458ed9d15b483c0a3f35a' : sha('p-' + id)}};
  })};
  await expectError('already patched (format 1)', () => app.patch(file('x.bin', TRACK, track), null, () => {}, {registry: legacy, payloads: {[app.DEFAULT_PROFILE_ID]: 'AA=='}}), 'ALREADY_PATCHED', /profile d0-c0-a0-l1/);

  // A valid-looking pick passes the on-pick check (no hashing there).
  assert.equal(await app.preflight(file('Snatcher (USA).bin', TRACK + 2352 * 300, track), null, reg), undefined); passed++;
  assert.equal(await app.preflight(file('Snatcher (USA) (Track 01).bin', TRACK, track), null, reg), undefined); passed++;

  // Runtime failures: out of memory, lost file access, and a bug.
  await expectError('out of memory', () => patch(file('Snatcher.bin', TRACK, track, {fail: new RangeError('Array buffer allocation failed')})), 'OUT_OF_MEMORY', /ran out of memory.*Close other tabs/);
  const lost = new Error('The requested file could not be read'); lost.name = 'NotReadableError';
  await expectError('file unreadable', () => patch(file('Snatcher.bin', TRACK, track, {fail: lost})), 'FILE_UNREADABLE', /local folder/);
  const bug = await expectError('unexpected', () => patch({name: 'Snatcher.bin', size: TRACK, slice() { throw new TypeError('reading x of undefined'); }}), 'UNEXPECTED', /bug on my end.*open an issue/);
  assert.match(bug.diagnostic, /^snatcher-uncut-segacd v0\.0\.0-test \| catalog 1\.0\.0 \| .* \| size 1 \| err TypeError: reading x of undefined$/);
  assert.ok(!/\n|at .*:\d+:\d+/.test(bug.diagnostic), 'no stack trace in the diagnostic');
  // Specific messages from the existing checks stay plain text, not "a bug on my end".
  assert.equal(app.describeError(new Error('The CUE has an invalid track time.')), null); passed++;

  // Environment and option warnings.
  const env = ua => ({navigator: {userAgent: ua}, File: 1, Blob: 1, crypto: {subtle: 1}, Worker: 1, WebAssembly: 1});
  assert.equal(app.environmentWarning(env('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148')).code, 'MOBILE_BROWSER'); passed++;
  assert.equal(app.environmentWarning(env('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0')), null); passed++;
  const beta = app.selectionWarning('x7ff');
  assert.equal(beta.code, 'BETA_OPTIONS');
  assert.match([beta.title, beta.detail, beta.next].join(' '), /SP2:x7ff.*emulator captures and checksum checks, not on real hardware.*default: every restoration on, Japanese dates/);
  assert.equal(app.selectionWarning('xfff'), null);
  assert.equal(app.selectionWarning('x000'), null);
  assert.equal(app.selectionWarning(app.DEFAULT_PROFILE_ID), null);
  assert.equal(app.selectionWarning('d0-c1-a1-l1').code, 'BETA_OPTIONS'); passed += 5;

  // Text rules: Redump wording only from the verified entry, no game sources, no dashes.
  const all = seen.join('\n');
  // Redump wording only where the catalog quotes the verified entry for Track 1.
  for (const line of seen) if (/redump/i.test(line)) assert.match(line, /Redump entry for Snatcher \(USA\) for Sega CD \(T-95035\) \(http:\/\/redump\.org\/disc\/20559\/\)/);
  assert.ok(seen.some(line => /redump\.org\/disc\/20559/.test(line)), 'size and checksum errors quote the Redump entry');
  assert.ok(!/archive\.org|vimm|myrient|romsfun|download (the|a) (game|rom|iso)/i.test(all), 'no game sources');
  assert.ok(!/[\u2013\u2014]/.test(all), 'no en or em dashes');
  console.log(JSON.stringify({status: 'pass', patcher_error_checks: passed}));

  // Catalog self-test from the vendored copy (reconfigures the shared catalog, so it runs last).
  require(path.join(browser, 'patcher-errors.test.js'));
})().catch(error => { console.error(error); process.exitCode = 1; });
