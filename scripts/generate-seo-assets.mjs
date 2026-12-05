import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const output = path.join(process.cwd(), 'dist');
const ogDir = path.join(output, 'og');
fs.mkdirSync(ogDir, { recursive: true });

const FONT = {
  A:['01110','10001','10001','11111','10001','10001','10001'],
  B:['11110','10001','10001','11110','10001','10001','11110'],
  C:['01111','10000','10000','10000','10000','10000','01111'],
  D:['11110','10001','10001','10001','10001','10001','11110'],
  E:['11111','10000','10000','11110','10000','10000','11111'],
  F:['11111','10000','10000','11110','10000','10000','10000'],
  G:['01111','10000','10000','10111','10001','10001','01111'],
  H:['10001','10001','10001','11111','10001','10001','10001'],
  I:['11111','00100','00100','00100','00100','00100','11111'],
  J:['00111','00010','00010','00010','10010','10010','01100'],
  K:['10001','10010','10100','11000','10100','10010','10001'],
  L:['10000','10000','10000','10000','10000','10000','11111'],
  M:['10001','11011','10101','10101','10001','10001','10001'],
  N:['10001','11001','10101','10011','10001','10001','10001'],
  O:['01110','10001','10001','10001','10001','10001','01110'],
  P:['11110','10001','10001','11110','10000','10000','10000'],
  Q:['01110','10001','10001','10001','10101','10010','01101'],
  R:['11110','10001','10001','11110','10100','10010','10001'],
  S:['01111','10000','10000','01110','00001','00001','11110'],
  T:['11111','00100','00100','00100','00100','00100','00100'],
  U:['10001','10001','10001','10001','10001','10001','01110'],
  V:['10001','10001','10001','10001','10001','01010','00100'],
  W:['10001','10001','10001','10101','10101','10101','01010'],
  X:['10001','10001','01010','00100','01010','10001','10001'],
  Y:['10001','10001','01010','00100','00100','00100','00100'],
  Z:['11111','00001','00010','00100','01000','10000','11111'],
  0:['01110','10001','10011','10101','11001','10001','01110'],
  1:['00100','01100','00100','00100','00100','00100','01110'],
  2:['01110','10001','00001','00010','00100','01000','11111'],
  3:['11110','00001','00001','01110','00001','00001','11110'],
  4:['00010','00110','01010','10010','11111','00010','00010'],
  5:['11111','10000','10000','11110','00001','00001','11110'],
  6:['01110','10000','10000','11110','10001','10001','01110'],
  7:['11111','00001','00010','00100','01000','01000','01000'],
  8:['01110','10001','10001','01110','10001','10001','01110'],
  9:['01110','10001','10001','01111','00001','00001','01110'],
  '.':['00000','00000','00000','00000','00000','00110','00110'],
  '-':['00000','00000','00000','11111','00000','00000','00000'],
  ':':['00000','00110','00110','00000','00110','00110','00000'],
  '/':['00001','00010','00010','00100','01000','01000','10000'],
  '&':['01100','10010','10100','01000','10101','10010','01101'],
  "'":['00100','00100','00010','00000','00000','00000','00000'],
  ' ':['00000','00000','00000','00000','00000','00000','00000']
};

const clamp = (value) => Math.max(0, Math.min(255, Math.round(value)));
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c >>> 0;
}
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, checksum]);
}
function encodePng(width, height, pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const rows = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    rows[row] = 0;
    pixels.copy(rows, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}
function fillRect(pixels, width, height, x, y, w, h, colour) {
  const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y));
  const x1 = Math.min(width, Math.ceil(x + w)), y1 = Math.min(height, Math.ceil(y + h));
  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const i = (py * width + px) * 4;
      pixels[i] = colour[0]; pixels[i + 1] = colour[1]; pixels[i + 2] = colour[2]; pixels[i + 3] = colour[3] ?? 255;
    }
  }
}
function drawText(pixels, width, height, value, x, y, scale, colour) {
  let cursor = x;
  for (const char of value.toUpperCase()) {
    const glyph = FONT[char] || FONT[' '];
    for (let row = 0; row < glyph.length; row++) {
      for (let col = 0; col < glyph[row].length; col++) {
        if (glyph[row][col] === '1') fillRect(pixels, width, height, cursor + col * scale, y + row * scale, scale, scale, colour);
      }
    }
    cursor += 6 * scale;
  }
}
function makeArtwork(width, height, lines, subtitle, iconOnly = false) {
  const pixels = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    const vy = y / Math.max(1, height - 1);
    for (let x = 0; x < width; x++) {
      const vx = x / Math.max(1, width - 1);
      const glow = Math.max(0, 1 - Math.hypot(vx - 0.82, vy - 0.22) * 1.55);
      const blue = Math.max(0, 1 - Math.hypot(vx - 0.12, vy - 0.82) * 1.35);
      const i = (y * width + x) * 4;
      pixels[i] = clamp(8 + 8 * vx + 15 * glow + 2 * blue);
      pixels[i + 1] = clamp(17 + 22 * vx + 24 * glow + 18 * blue);
      pixels[i + 2] = clamp(38 + 46 * vx + 55 * glow + 45 * blue);
      pixels[i + 3] = 255;
    }
  }
  const white = [248, 250, 252, 255];
  const muted = [185, 202, 224, 255];
  const accent = [80, 170, 255, 255];
  if (iconOnly) {
    fillRect(pixels, width, height, width * 0.12, height * 0.12, width * 0.76, height * 0.76, [37, 99, 235, 255]);
    drawText(pixels, width, height, 'P', width * 0.29, height * 0.19, Math.max(5, Math.floor(width / 18)), white);
    return encodePng(width, height, pixels);
  }
  fillRect(pixels, width, height, 82, 82, 8, 46, accent);
  drawText(pixels, width, height, 'PHOTOSIZE', 112, 91, 5, white);
  fillRect(pixels, width, height, 112, 151, 130, 3, [75, 113, 158, 255]);
  let y = 220;
  const scale = lines.length > 1 ? 9 : 10;
  for (const line of lines) {
    drawText(pixels, width, height, line, 100, y, scale, white);
    y += 105;
  }
  drawText(pixels, width, height, subtitle, 104, y + 28, 4, muted);
  // A restrained image-frame illustration on the right.
  fillRect(pixels, width, height, 850, 168, 245, 205, [28, 54, 88, 255]);
  fillRect(pixels, width, height, 870, 188, 205, 165, [42, 78, 119, 255]);
  fillRect(pixels, width, height, 900, 295, 42, 58, [95, 169, 226, 255]);
  fillRect(pixels, width, height, 942, 250, 70, 103, [115, 190, 245, 255]);
  fillRect(pixels, width, height, 1012, 279, 42, 74, [70, 137, 202, 255]);
  fillRect(pixels, width, height, 870, 350, 205, 3, [123, 165, 206, 255]);
  fillRect(pixels, width, height, 82, 515, 1036, 2, [56, 83, 119, 255]);
  drawText(pixels, width, height, 'FREE BROWSER IMAGE TOOLS', 100, 548, 3, muted);
  return encodePng(width, height, pixels);
}
function writePng(file, buffer) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buffer);
}
function makeIco(png) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = 48;
  entry[1] = 48;
  entry[2] = 0;
  entry[3] = 0;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, png]);
}

writePng(path.join(output, 'favicon-32x32.png'), makeArtwork(32, 32, [], '', true));
writePng(path.join(output, 'favicon.png'), makeArtwork(48, 48, [], '', true));
writePng(path.join(output, 'apple-touch-icon.png'), makeArtwork(180, 180, [], '', true));
writePng(path.join(output, 'favicon-192.png'), makeArtwork(192, 192, [], '', true));
writePng(path.join(output, 'favicon-512.png'), makeArtwork(512, 512, [], '', true));
fs.writeFileSync(path.join(output, 'favicon.ico'), makeIco(makeArtwork(48, 48, [], '', true)));

const images = [
  ['photosize-home.png', ['RIGHT SIZE', 'EVERY TIME']],
  ['image-compressor.png', ['COMPRESS', 'IMAGE']],
  ['image-resizer.png', ['RESIZE', 'IMAGE']],
  ['image-cropper.png', ['CROP', 'IMAGE']],
  ['image-converter.png', ['CONVERT', 'IMAGE']],
  ['bulk-image-resizer.png', ['BULK IMAGE', 'RESIZER']],
  ['jpg-to-pdf.png', ['IMAGE TO', 'PDF']]
];
for (const [filename, lines] of images) {
  writePng(path.join(ogDir, filename), makeArtwork(1277, 630, lines, 'SIMPLE TOOLS FOR YOUR IMAGE WORKFLOW'));
}
console.log('Generated PhotoSize PNG favicons and 1277x630 social images.');
