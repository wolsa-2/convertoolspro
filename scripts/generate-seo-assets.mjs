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
function makeArtwork(width, height, lines, subtitle, iconOnly = false, kind = 'home') {
  const pixels = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    const vy = y / Math.max(1, height - 1);
    for (let x = 0; x < width; x++) {
      const vx = x / Math.max(1, width - 1);
      const glowA = Math.max(0, 1 - Math.hypot(vx - 0.82, vy - 0.22) * 1.45);
      const glowB = Math.max(0, 1 - Math.hypot(vx - 0.18, vy - 0.88) * 1.25);
      const i = (y * width + x) * 4;
      pixels[i] = clamp(7 + 7 * vx + 12 * glowA);
      pixels[i + 1] = clamp(16 + 18 * vx + 25 * glowA + 7 * glowB);
      pixels[i + 2] = clamp(35 + 39 * vx + 60 * glowA + 35 * glowB);
      pixels[i + 3] = 255;
    }
  }
  const white = [248, 250, 255, 255];
  const muted = [178, 199, 226, 255];
  const accent = [75, 166, 255, 255];
  const panel = [19, 43, 76, 255];
  const panelLight = [31, 66, 108, 255];
  if (iconOnly) {
    fillRect(pixels, width, height, width * 0.12, height * 0.12, width * 0.76, height * 0.76, [37, 99, 235, 255]);
    drawText(pixels, width, height, 'P', width * 0.29, height * 0.19, Math.max(5, Math.floor(width / 18)), white);
    return encodePng(width, height, pixels);
  }

  // Brand header and deliberately separated text/illustration zones.
  fillRect(pixels, width, height, 82, 82, 7, 42, accent);
  drawText(pixels, width, height, 'PHOTOSIZE', 108, 86, 4, white);
  fillRect(pixels, width, height, 108, 132, 120, 2, [68, 105, 151, 255]);
  let titleY = 198;
  for (const line of lines) {
    drawText(pixels, width, height, line, 92, titleY, 7, white);
    titleY += 88;
  }
  drawText(pixels, width, height, subtitle, 96, 418, 3, muted);
  drawText(pixels, width, height, 'FAST  •  PRIVATE  •  IN YOUR BROWSER', 96, 548, 2, [139, 166, 201, 255]);

  // Separate framed illustration area; each tool gets its own visual metaphor.
  fillRect(pixels, width, height, 820, 112, 365, 365, [12, 30, 56, 255]);
  fillRect(pixels, width, height, 832, 124, 341, 341, panel);
  fillRect(pixels, width, height, 850, 142, 305, 305, panelLight);
  if (kind === 'compressor') {
    fillRect(pixels, width, height, 900, 190, 205, 145, [221, 237, 255, 255]);
    fillRect(pixels, width, height, 918, 208, 169, 109, [91, 151, 207, 255]);
    fillRect(pixels, width, height, 938, 250, 45, 48, [189, 222, 250, 255]);
    fillRect(pixels, width, height, 983, 230, 44, 68, [142, 196, 239, 255]);
    fillRect(pixels, width, height, 1027, 258, 42, 40, [189, 222, 250, 255]);
    fillRect(pixels, width, height, 900, 374, 205, 10, [52, 81, 119, 255]);
    fillRect(pixels, width, height, 900, 374, 142, 10, accent);
    fillRect(pixels, width, height, 1036, 364, 18, 30, white);
  } else if (kind === 'resizer') {
    fillRect(pixels, width, height, 900, 190, 205, 160, [222, 238, 255, 255]);
    fillRect(pixels, width, height, 922, 210, 161, 120, [73, 132, 192, 255]);
    fillRect(pixels, width, height, 945, 252, 42, 48, [182, 218, 248, 255]);
    fillRect(pixels, width, height, 987, 231, 43, 69, [126, 185, 232, 255]);
    fillRect(pixels, width, height, 1030, 259, 35, 41, [182, 218, 248, 255]);
    fillRect(pixels, width, height, 878, 184, 3, 180, accent);
    fillRect(pixels, width, height, 1120, 184, 3, 180, accent);
    fillRect(pixels, width, height, 866, 184, 28, 3, accent);
    fillRect(pixels, width, height, 1108, 184, 28, 3, accent);
    fillRect(pixels, width, height, 866, 361, 28, 3, accent);
    fillRect(pixels, width, height, 1108, 361, 28, 3, accent);
  } else if (kind === 'cropper') {
    fillRect(pixels, width, height, 888, 176, 230, 202, [218, 236, 255, 255]);
    fillRect(pixels, width, height, 906, 194, 194, 166, [66, 121, 178, 255]);
    fillRect(pixels, width, height, 930, 265, 54, 78, [185, 220, 248, 255]);
    fillRect(pixels, width, height, 984, 230, 54, 113, [130, 184, 230, 255]);
    fillRect(pixels, width, height, 1038, 276, 44, 67, [185, 220, 248, 255]);
    fillRect(pixels, width, height, 948, 222, 112, 3, white);
    fillRect(pixels, width, height, 948, 222, 3, 110, white);
    fillRect(pixels, width, height, 1057, 222, 3, 110, white);
    fillRect(pixels, width, height, 948, 329, 112, 3, white);
    fillRect(pixels, width, height, 1002, 222, 3, 110, [80, 174, 255, 255]);
  } else if (kind === 'converter') {
    fillRect(pixels, width, height, 865, 204, 112, 154, [225, 239, 255, 255]);
    fillRect(pixels, width, height, 883, 226, 76, 8, [100, 143, 190, 255]);
    fillRect(pixels, width, height, 883, 248, 58, 7, [100, 143, 190, 255]);
    fillRect(pixels, width, height, 883, 270, 68, 7, [100, 143, 190, 255]);
    fillRect(pixels, width, height, 1020, 204, 112, 154, [248, 250, 255, 255]);
    fillRect(pixels, width, height, 1038, 226, 76, 8, [100, 143, 190, 255]);
    fillRect(pixels, width, height, 1038, 248, 58, 7, [100, 143, 190, 255]);
    fillRect(pixels, width, height, 1038, 270, 68, 7, [100, 143, 190, 255]);
    fillRect(pixels, width, height, 978, 270, 40, 8, accent);
    fillRect(pixels, width, height, 1008, 258, 10, 32, accent);
    fillRect(pixels, width, height, 998, 258, 20, 8, accent);
  } else if (kind === 'bulk') {
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      const x = 875 + col * 82, y = 190 + row * 112;
      fillRect(pixels, width, height, x, y, 66, 88, [218, 236, 255, 255]);
      fillRect(pixels, width, height, x + 8, y + 8, 50, 56, [68 + col * 13, 122 + row * 14, 184 + col * 8, 255]);
      fillRect(pixels, width, height, x + 17, y + 31, 14, 25, [185, 220, 248, 255]);
      fillRect(pixels, width, height, x + 31, y + 22, 15, 34, [142, 196, 239, 255]);
    }
    fillRect(pixels, width, height, 894, 420, 218, 8, accent);
  } else if (kind === 'pdf') {
    fillRect(pixels, width, height, 925, 172, 164, 220, [245, 248, 255, 255]);
    fillRect(pixels, width, height, 925, 172, 164, 58, [220, 55, 67, 255]);
    drawText(pixels, width, height, 'PDF', 966, 190, 5, white);
    fillRect(pixels, width, height, 951, 258, 110, 8, [116, 147, 184, 255]);
    fillRect(pixels, width, height, 951, 282, 110, 8, [116, 147, 184, 255]);
    fillRect(pixels, width, height, 951, 306, 82, 8, [116, 147, 184, 255]);
    fillRect(pixels, width, height, 951, 350, 110, 22, [219, 231, 247, 255]);
    fillRect(pixels, width, height, 985, 384, 42, 8, accent);
  } else {
    // Home: a compact grid of different file/tool tiles.
    const tileColours = [[72, 150, 220, 255], [91, 128, 205, 255], [48, 166, 177, 255], [104, 139, 202, 255]];
    for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) {
      const x = 885 + col * 126, y = 190 + row * 126;
      fillRect(pixels, width, height, x, y, 104, 104, [225, 239, 255, 255]);
      fillRect(pixels, width, height, x + 12, y + 12, 80, 80, tileColours[row * 2 + col]);
      fillRect(pixels, width, height, x + 30, y + 38, 42, 5, white);
      fillRect(pixels, width, height, x + 30, y + 52, 30, 5, white);
    }
  }
  fillRect(pixels, width, height, 82, 515, 1110, 2, [47, 76, 115, 255]);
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
  ['photosize-home.png', ['IMAGE TOOLS', 'MADE SIMPLE'], 'Edit everyday images with less effort.', 'home'],
  ['image-compressor.png', ['IMAGE', 'COMPRESSOR'], 'Reduce file size. Keep the detail.', 'compressor'],
  ['image-resizer.png', ['IMAGE', 'RESIZER'], 'Set the dimensions you need.', 'resizer'],
  ['image-cropper.png', ['IMAGE', 'CROPPER'], 'Frame the exact area you want.', 'cropper'],
  ['image-converter.png', ['IMAGE', 'CONVERTER'], 'Change formats in a few clicks.', 'converter'],
  ['bulk-image-resizer.png', ['BULK IMAGE', 'RESIZER'], 'Resize multiple images together.', 'bulk'],
  ['jpg-to-pdf.png', ['IMAGE TO', 'PDF'], 'Turn images into a clean PDF.', 'pdf']
];
for (const [filename, lines, subtitle, kind] of images) {
  writePng(path.join(ogDir, filename), makeArtwork(1277, 630, lines, subtitle, false, kind));
}
console.log('Generated PhotoSize PNG favicons and 1277x630 social images.');
