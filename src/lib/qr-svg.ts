/**
 * qr-svg — مولد خالص و آفلاین QR Code برداری (ISO/IEC 18004، سطح خطای M، نسخه‌های ۱ تا ۱۰)
 * بدون وابستگی خارجی؛ مناسب برای لینک‌های دعوت کلاس و کتاب تا ۲۱۳ بایت UTF-8.
 */
export interface QrSvgData {
  version: number;
  size: number;
  quietZone: number;
  viewBoxSize: number;
  matrix: readonly (readonly boolean[])[];
  path: string;
}

// جدول استاندارد EC Level M نسخه‌های ۱..۱۰: [ver, dataCW, ecPerBlock, g1B, g1D, g2B, g2D]
const VER_M: readonly (readonly [number, number, number, number, number, number, number])[] = [
  [1, 16, 10, 1, 16, 0, 0], [2, 28, 16, 1, 28, 0, 0], [3, 44, 26, 1, 44, 0, 0],
  [4, 64, 18, 2, 32, 0, 0], [5, 86, 24, 2, 43, 0, 0], [6, 108, 16, 4, 27, 0, 0],
  [7, 124, 18, 4, 31, 0, 0], [8, 154, 22, 2, 38, 2, 39], [9, 182, 22, 3, 36, 2, 37],
  [10, 216, 26, 4, 43, 1, 44],
];
const ALIGN_POS: readonly (readonly number[])[] = [
  [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
];
const MASK_FN: readonly ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (_r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = EXP[i + 255] = x;
  LOG[x] = i;
  x = x & 0x80 ? ((x << 1) ^ 0x11d) & 0xff : x << 1;
}
const gfMul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function rsEncode(data: Uint8Array, ecLen: number): Uint8Array {
  let gen = new Uint8Array([1]);
  for (let i = 0; i < ecLen; i++) {
    const next = new Uint8Array(gen.length + 1);
    for (let j = 0; j < gen.length; j++) { next[j] ^= gen[j]; next[j + 1] ^= gfMul(gen[j], EXP[i]); }
    gen = next;
  }
  const rem = new Uint8Array(ecLen);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.copyWithin(0, 1); rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
  }
  return rem;
}

function encodeCodewords(bytes: Uint8Array): { version: number; codewords: Uint8Array } {
  const [ver, totalData, ecLen, g1B, g1D, g2B, g2D] =
    VER_M.find(([v, dcw]) => bytes.length <= dcw - (v >= 10 ? 3 : 2)) ?? VER_M[VER_M.length - 1];
  const payload = bytes.subarray(0, Math.min(bytes.length, totalData - (ver >= 10 ? 3 : 2)));
  const bits: number[] = [];
  const push = (val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(0b0100, 4); push(payload.length, ver >= 10 ? 16 : 8);
  for (const b of payload) push(b, 8);
  for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const data = new Uint8Array(totalData);
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data[i >> 3] = b;
  }
  for (let i = bits.length >> 3, p = 0; i < totalData; i++, p++) data[i] = p & 1 ? 0x11 : 0xec;
  const dBlocks: Uint8Array[] = [], eBlocks: Uint8Array[] = [];
  for (let i = 0, off = 0; i < g1B + g2B; i++) {
    const len = i < g1B ? g1D : g2D, blk = data.subarray(off, off + len);
    off += len; dBlocks.push(blk); eBlocks.push(rsEncode(blk, ecLen));
  }
  const out: number[] = [];
  for (let i = 0; i < Math.max(g1D, g2D); i++) for (const b of dBlocks) if (i < b.length) out.push(b[i]);
  for (let i = 0; i < ecLen; i++) for (const b of eBlocks) out.push(b[i]);
  return { version: ver, codewords: Uint8Array.from(out) };
}

function drawFormat(m: boolean[][], size: number, mask: number): void {
  let rem = mask; // EC Level M = 0b00
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((mask << 10) | rem) ^ 0x5412;
  for (let i = 0; i < 15; i++) {
    const dark = ((bits >>> i) & 1) === 1;
    m[i < 6 ? i : i < 8 ? i + 1 : 8][i < 8 ? 8 : i === 8 ? 7 : 14 - i] = dark;
    if (i < 8) m[8][size - 1 - i] = dark;
    else m[size - 15 + i][8] = dark;
  }
}

function scoreMask(m: boolean[][], size: number): number {
  let pen = 0, dark = 0;
  for (let r = 0; r < size; r++) {
    let runR = 1, runC = 1;
    for (let c = 0; c < size; c++) {
      if (m[r][c]) dark++;
      if (c > 0) {
        runR = m[r][c] === m[r][c - 1] ? runR + 1 : 1;
        if (runR >= 5) pen += runR === 5 ? 3 : 1;
        runC = m[c][r] === m[c - 1][r] ? runC + 1 : 1;
        if (runC >= 5) pen += runC === 5 ? 3 : 1;
      }
      if (r > 0 && c > 0 && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) pen += 3;
    }
  }
  return pen + Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
}

/** تولید ماتریس استاندارد QR Code و مسیر فشردهٔ SVG برای چاپ و نمایش زنده */
export function buildQrSvg(text: string, quietZone = 4): QrSvgData {
  const { version, codewords } = encodeCodewords(new TextEncoder().encode(text || "https://visionone.app/"));
  const size = 17 + version * 4;
  const base = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const fn = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const setFn = (r: number, c: number, d: boolean) => { if (r >= 0 && c >= 0 && r < size && c < size) { base[r][c] = d; fn[r][c] = true; } };

  for (const [fr, fc] of [[0, 0], [0, size - 7], [size - 7, 0]])
    for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++)
      setFn(fr + dy, fc + dx, Math.max(Math.abs(dy - 3), Math.abs(dx - 3)) !== 2 && Math.max(Math.abs(dy - 3), Math.abs(dx - 3)) !== 4);
  for (const ar of ALIGN_POS[version - 1]) for (const ac of ALIGN_POS[version - 1])
    if (!((ar < 9 && ac < 9) || (ar < 9 && ac >= size - 8) || (ar >= size - 8 && ac < 9)))
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setFn(ar + dy, ac + dx, Math.max(Math.abs(dy), Math.abs(dx)) !== 1);
  for (let i = 8; i < size - 8; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
  for (let i = 0; i < 9; i++) if (i !== 6) { fn[8][i] = true; fn[i][8] = true; }
  for (let i = 0; i < 8; i++) { fn[8][size - 1 - i] = true; fn[size - 1 - i][8] = true; }
  setFn(size - 8, 8, true);

  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    for (let i = 0, vb = (version << 12) | rem; i < 18; i++) {
      const dark = ((vb >>> i) & 1) === 1;
      setFn(size - 11 + (i % 3), Math.floor(i / 3), dark);
      setFn(Math.floor(i / 3), size - 11 + (i % 3), dark);
    }
  }
  for (let col = size - 1, up = true, bit = 0; col > 0; col -= 2, up = !up) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = up ? size - 1 - step : step;
      for (const c of [col, col - 1]) if (!fn[r][c]) {
        base[r][c] = bit < codewords.length * 8 ? ((codewords[bit >> 3] >>> (7 - (bit & 7))) & 1) === 1 : false;
        bit++;
      }
    }
  }

  let best = base, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const cand = base.map((row, r) => row.map((v, c) => (fn[r][c] ? v : MASK_FN[mask](r, c) ? !v : v)));
    drawFormat(cand, size, mask);
    const s = scoreMask(cand, size);
    if (s < bestScore) { bestScore = s; best = cand; }
  }
  const segs: string[] = [];
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; ) {
      if (!best[r][c]) { c++; continue; }
      const s = c;
      while (c < size && best[r][c]) c++;
      segs.push(`M${s + quietZone} ${r + quietZone}h${c - s}v1h-${c - s}z`);
    }
  return { version, size, quietZone, viewBoxSize: size + quietZone * 2, matrix: best, path: segs.join("") };
}
