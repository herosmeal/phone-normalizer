// Phone number normalizer entry point.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

// Calling-code table: T[code] has bit L set when a national number of
// L digits is allowed, and bit 0 set when the country has trunk prefix 0.
// (e.g. 513 = trunk 0, 9 digits; 256 = no trunk, 8 digits; 4032 = Italy,
// no trunk, 6-11 digits.) Code 1 is handled separately (10 digits, no trunk).
const T = new Uint16Array(1000);
T[27] = T[31] = T[33] = T[40] = T[41] = T[61] = T[94] = T[212] = T[254] = T[380] = T[966] = 513;
T[30] = T[52] = 1024;
T[32] = T[51] = T[66] = T[886] = T[971] = T[972] = 769;
T[34] = T[48] = T[56] = T[351] = T[420] = 512;
T[39] = 4032;
T[49] = 4033;
T[44] = T[81] = T[84] = T[92] = 1537;
T[45] = T[47] = T[65] = T[852] = 256;
T[46] = T[353] = 897;
T[55] = T[86] = 3073;
T[20] = T[60] = T[64] = T[82] = 1793;
T[90] = T[91] = 1025;
T[234] = 1281;

const argv = process.argv;
let inPath, outPath;
if (argv.length > 3) {
  inPath = argv[2];
  outPath = argv[3];
} else {
  const name = readdirSync("/input")[0];
  inPath = "/input/" + name;
  outPath = "/output/" + name.slice(0, -3) + ".out";
}
const buf = readFileSync(inPath);
const n = buf.length;
let cap = n + 65536;
let out = Buffer.allocUnsafe(cap);
let o = 0;

const dig = new Uint8Array(256); // ASCII digits of the current line
let nd = 0;
let plus = false;

function grow() {
  const bigger = Buffer.allocUnsafe(cap * 2);
  out.copy(bigger, 0, 0, o);
  out = bigger;
  cap *= 2;
}

function invalid() {
  if (o + 8 > cap) grow();
  out[o] = 73; out[o + 1] = 78; out[o + 2] = 86; out[o + 3] = 65;
  out[o + 4] = 76; out[o + 5] = 73; out[o + 6] = 68; out[o + 7] = 10;
  o += 8;
}

// Emit the answer for the digits collected so far (steps 3-7).
function finish() {
  if (o + 24 > cap) grow();
  if (nd === 0) { invalid(); return; }
  let off = 0;
  if (!plus) {
    const d0 = dig[0];
    if (d0 === 48) { // '0'
      if (nd > 1 && dig[1] === 48) off = 2; // 00
      else if (nd > 2 && dig[1] === 49 && dig[2] === 49) off = 3; // 011
      else { invalid(); return; }
    } else if (nd === 10 && d0 >= 50) { // North American national number
      out[o++] = 43; out[o++] = 49;
      for (let k = 0; k < 10; k++) out[o++] = dig[k];
      out[o++] = 10;
      return;
    }
  }
  const r = nd - off;
  if (r === 0 || dig[off] === 48) { invalid(); return; } // no calling code begins with 0
  let code, clen, mask;
  if (dig[off] === 49) { // '1'
    code = 1; clen = 1; mask = 1024;
  } else if (r >= 2) {
    code = (dig[off] - 48) * 10 + dig[off + 1] - 48;
    mask = T[code];
    clen = 2;
    if (mask === 0) {
      if (r < 3) { invalid(); return; }
      code = code * 10 + dig[off + 2] - 48;
      mask = T[code];
      clen = 3;
      if (mask === 0) { invalid(); return; }
    }
  } else { invalid(); return; }
  let ns = off + clen;
  let nlen = nd - ns;
  if ((mask & 1) !== 0 && nlen > 0 && dig[ns] === 48) { ns++; nlen--; } // trunk 0
  if (nlen < 6 || nlen > 11 || ((mask >> nlen) & 1) === 0) { invalid(); return; }
  const first = dig[ns];
  if (code === 1 ? first < 50 : code !== 39 && first === 48) { invalid(); return; }
  out[o++] = 43; // '+'
  const codeEnd = off + clen;
  for (let k = off; k < codeEnd; k++) out[o++] = dig[k];
  for (let k = ns; k < nd; k++) out[o++] = dig[k];
  out[o++] = 10;
}

let i = 0;
let lineStart = 0; // start of the not-yet-finished line
while (i < n) {
  const c = buf[i++];
  if (c >= 48 && c <= 57) { dig[nd++] = c; continue; }
  if (c === 10) { finish(); nd = 0; plus = false; lineStart = i; continue; }
  // noise: space, tab, - . / ( )
  if (c === 32 || c === 9 || c === 45 || c === 46 || c === 47 || c === 40 || c === 41) continue;
  if (c === 43) { // '+'
    if (plus || nd > 0) {
      while (i < n && buf[i] !== 10) i++;
      if (i < n) i++;
      invalid(); nd = 0; plus = false; lineStart = i;
    } else plus = true;
    continue;
  }
  if (c === 13) { // CR of a CRLF line end
    if (i >= n || buf[i] === 10) continue;
    while (i < n && buf[i] !== 10) i++;
    if (i < n) i++;
    invalid(); nd = 0; plus = false; lineStart = i;
    continue;
  }
  if (c === 35 || (c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
    // First letter or '#': the rest of the line must be an extension tail.
    const start = i - 1;
    let e = i;
    while (e < n && buf[e] !== 10) e++;
    let end = e;
    if (end > start && buf[end - 1] === 13) end--;
    let p = -1;
    if (c === 35) { // '#'
      p = start + 1;
    } else {
      const lc = c | 32;
      if (lc === 120) { // x
        p = start + 1;
      } else if (lc === 101 && end - start >= 3 &&
                 (buf[start + 1] | 32) === 120 && (buf[start + 2] | 32) === 116) { // ext...
        if (end - start >= 9 &&
            (buf[start + 3] | 32) === 101 && (buf[start + 4] | 32) === 110 &&
            (buf[start + 5] | 32) === 115 && (buf[start + 6] | 32) === 105 &&
            (buf[start + 7] | 32) === 111 && (buf[start + 8] | 32) === 110) {
          p = start + 9; // extension
        } else if (end - start >= 4 && buf[start + 3] === 46) {
          p = start + 4; // ext.
        } else {
          p = start + 3; // ext
        }
      }
    }
    let ok = false;
    if (p >= 0) {
      while (p < end && (buf[p] === 32 || buf[p] === 9)) p++;
      let dcnt = 0;
      while (p < end && buf[p] >= 48 && buf[p] <= 57) { p++; dcnt++; }
      if (dcnt >= 1 && dcnt <= 6) {
        while (p < end && (buf[p] === 32 || buf[p] === 9)) p++;
        ok = p === end;
      }
    }
    if (ok) finish(); else invalid();
    nd = 0; plus = false;
    i = e < n ? e + 1 : n;
    lineStart = i;
    continue;
  }
  // Any other character: INVALID, skip to the end of the line.
  while (i < n && buf[i] !== 10) i++;
  if (i < n) i++;
  invalid(); nd = 0; plus = false; lineStart = i;
}
// A final line without its LF (the spec says every line ends with LF,
// but handle it rather than dropping the line).
if (lineStart < n) finish();

writeFileSync(outPath, out.subarray(0, o));
