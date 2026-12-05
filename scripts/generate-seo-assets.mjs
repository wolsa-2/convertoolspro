import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const output = path.join(process.cwd(), 'dist');
const ogDir = path.join(output, 'og');
fs.mkdirSync(ogDir, { recursive: true });

const fontDir = path.join(process.cwd(), 'node_modules', '@fontsource', 'inter', 'files');
for (const fontFile of ['inter-latin-400-normal.woff2', 'inter-latin-700-normal.woff2']) {
  const fontPath = path.join(fontDir, fontFile);
  if (!fs.existsSync(fontPath)) throw new Error(`Missing bundled OG font: ${fontPath}`);
  if (!GlobalFonts.registerFromPath(fontPath, 'Inter')) throw new Error(`Unable to register OG font: ${fontFile}`);
}

function fillRect(ctx, x, y, w, h, colour) {
  const [r, g, b, a = 255] = colour;
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
  ctx.fillRect(x, y, w, h);
}
function drawText(ctx, value, x, y, scale, colour) {
  const fontSize = scale >= 6 ? 66 : scale === 5 ? 46 : scale === 4 ? 30 : scale === 3 ? 22 : 14;
  ctx.fillStyle = `rgba(${colour[0]}, ${colour[1]}, ${colour[2]}, ${(colour[3] ?? 255) / 255})`;
  ctx.font = `${scale >= 4 ? 700 : 400} ${fontSize}px "Inter"`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(value.toUpperCase(), x, y);
}
function makeArtwork(width, height, lines, subtitle, iconOnly = false, kind = 'home') {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const background = ctx.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, '#071023');
  background.addColorStop(0.55, '#0b1d3b');
  background.addColorStop(1, '#173b68');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  const glowA = ctx.createRadialGradient(width * 0.82, height * 0.22, 0, width * 0.82, height * 0.22, width * 0.48);
  glowA.addColorStop(0, 'rgba(31, 105, 190, 0.36)');
  glowA.addColorStop(1, 'rgba(31, 105, 190, 0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, width, height);
  const glowB = ctx.createRadialGradient(width * 0.18, height * 0.88, 0, width * 0.18, height * 0.88, width * 0.42);
  glowB.addColorStop(0, 'rgba(23, 75, 145, 0.28)');
  glowB.addColorStop(1, 'rgba(23, 75, 145, 0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, width, height);
  const white = [248, 250, 255, 255];
  const muted = [178, 199, 226, 255];
  const accent = [75, 166, 255, 255];
  const panel = [19, 43, 76, 255];
  const panelLight = [31, 66, 108, 255];
  if (iconOnly) {
    fillRect(ctx, width * 0.12, height * 0.12, width * 0.76, height * 0.76, [37, 99, 235, 255]);
    ctx.fillStyle = '#f8faff';
    ctx.font = `700 ${Math.round(width * 0.66)}px "Inter"`;
    ctx.textBaseline = 'top';
    ctx.fillText('P', width * 0.25, height * 0.17);
    return canvas.toBuffer('image/png');
  }

  // Brand header and deliberately separated text/illustration zones.
  fillRect(ctx, 82, 82, 7, 42, accent);
  drawText(ctx, 'PHOTOSIZE', 108, 86, 4, white);
  fillRect(ctx, 108, 132, 120, 2, [68, 105, 151, 255]);
  let titleY = 198;
  for (const line of lines) {
    drawText(ctx, line, 92, titleY, 7, white);
    titleY += 88;
  }
  drawText(ctx, subtitle, 96, 418, 3, muted);
  drawText(ctx, 'FAST  •  PRIVATE  •  IN YOUR BROWSER', 96, 548, 2, [139, 166, 201, 255]);

  // Separate framed illustration area; each tool gets its own visual metaphor.
  fillRect(ctx, 820, 112, 365, 365, [12, 30, 56, 255]);
  fillRect(ctx, 832, 124, 341, 341, panel);
  fillRect(ctx, 850, 142, 305, 305, panelLight);
  if (kind === 'compressor') {
    fillRect(ctx, 900, 190, 205, 145, [221, 237, 255, 255]);
    fillRect(ctx, 918, 208, 169, 109, [91, 151, 207, 255]);
    fillRect(ctx, 938, 250, 45, 48, [189, 222, 250, 255]);
    fillRect(ctx, 983, 230, 44, 68, [142, 196, 239, 255]);
    fillRect(ctx, 1027, 258, 42, 40, [189, 222, 250, 255]);
    fillRect(ctx, 900, 374, 205, 10, [52, 81, 119, 255]);
    fillRect(ctx, 900, 374, 142, 10, accent);
    fillRect(ctx, 1036, 364, 18, 30, white);
  } else if (kind === 'resizer') {
    fillRect(ctx, 900, 190, 205, 160, [222, 238, 255, 255]);
    fillRect(ctx, 922, 210, 161, 120, [73, 132, 192, 255]);
    fillRect(ctx, 945, 252, 42, 48, [182, 218, 248, 255]);
    fillRect(ctx, 987, 231, 43, 69, [126, 185, 232, 255]);
    fillRect(ctx, 1030, 259, 35, 41, [182, 218, 248, 255]);
    fillRect(ctx, 878, 184, 3, 180, accent);
    fillRect(ctx, 1120, 184, 3, 180, accent);
    fillRect(ctx, 866, 184, 28, 3, accent);
    fillRect(ctx, 1108, 184, 28, 3, accent);
    fillRect(ctx, 866, 361, 28, 3, accent);
    fillRect(ctx, 1108, 361, 28, 3, accent);
  } else if (kind === 'cropper') {
    fillRect(ctx, 888, 176, 230, 202, [218, 236, 255, 255]);
    fillRect(ctx, 906, 194, 194, 166, [66, 121, 178, 255]);
    fillRect(ctx, 930, 265, 54, 78, [185, 220, 248, 255]);
    fillRect(ctx, 984, 230, 54, 113, [130, 184, 230, 255]);
    fillRect(ctx, 1038, 276, 44, 67, [185, 220, 248, 255]);
    fillRect(ctx, 948, 222, 112, 3, white);
    fillRect(ctx, 948, 222, 3, 110, white);
    fillRect(ctx, 1057, 222, 3, 110, white);
    fillRect(ctx, 948, 329, 112, 3, white);
    fillRect(ctx, 1002, 222, 3, 110, [80, 174, 255, 255]);
  } else if (kind === 'converter') {
    fillRect(ctx, 865, 204, 112, 154, [225, 239, 255, 255]);
    fillRect(ctx, 883, 226, 76, 8, [100, 143, 190, 255]);
    fillRect(ctx, 883, 248, 58, 7, [100, 143, 190, 255]);
    fillRect(ctx, 883, 270, 68, 7, [100, 143, 190, 255]);
    fillRect(ctx, 1020, 204, 112, 154, [248, 250, 255, 255]);
    fillRect(ctx, 1038, 226, 76, 8, [100, 143, 190, 255]);
    fillRect(ctx, 1038, 248, 58, 7, [100, 143, 190, 255]);
    fillRect(ctx, 1038, 270, 68, 7, [100, 143, 190, 255]);
    fillRect(ctx, 978, 270, 40, 8, accent);
    fillRect(ctx, 1008, 258, 10, 32, accent);
    fillRect(ctx, 998, 258, 20, 8, accent);
  } else if (kind === 'bulk') {
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      const x = 875 + col * 82, y = 190 + row * 112;
      fillRect(ctx, x, y, 66, 88, [218, 236, 255, 255]);
      fillRect(ctx, x + 8, y + 8, 50, 56, [68 + col * 13, 122 + row * 14, 184 + col * 8, 255]);
      fillRect(ctx, x + 17, y + 31, 14, 25, [185, 220, 248, 255]);
      fillRect(ctx, x + 31, y + 22, 15, 34, [142, 196, 239, 255]);
    }
    fillRect(ctx, 894, 420, 218, 8, accent);
  } else if (kind === 'government') {
    // Government-form guide: neutral photo frame plus a separate signature specimen.
    fillRect(ctx, 866, 164, 154, 190, [225, 239, 255, 255]);
    fillRect(ctx, 882, 180, 122, 158, [72, 125, 180, 255]);
    ctx.fillStyle = '#dbeafe';
    ctx.beginPath(); ctx.arc(943, 228, 30, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(943, 300, 48, 30, 0, Math.PI, Math.PI * 2); ctx.fill();
    fillRect(ctx, 1040, 164, 118, 190, [245, 248, 255, 255]);
    fillRect(ctx, 1056, 182, 86, 4, [100, 143, 190, 255]);
    fillRect(ctx, 1056, 198, 62, 4, [100, 143, 190, 255]);
    ctx.strokeStyle = '#2f6fa8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1054, 286); ctx.bezierCurveTo(1070, 246, 1082, 322, 1098, 278); ctx.bezierCurveTo(1110, 248, 1120, 310, 1140, 270); ctx.stroke();
    fillRect(ctx, 1056, 326, 86, 3, [100, 143, 190, 255]);
  } else if (kind === 'formats') {
    const tiles = [
      { x: 870, label: 'JPG', colour: [56, 132, 195, 255] },
      { x: 978, label: 'PNG', colour: [37, 145, 137, 255] },
      { x: 1086, label: 'WEBP', colour: [106, 111, 199, 255] }
    ];
    for (const tile of tiles) {
      fillRect(ctx, tile.x, 206, 92, 142, [235, 243, 252, 255]);
      fillRect(ctx, tile.x + 10, 216, 72, 72, tile.colour);
      fillRect(ctx, tile.x + 22, 250, 48, 5, white);
      fillRect(ctx, tile.x + 22, 264, 34, 5, white);
      ctx.fillStyle = '#0b1d3b';
      ctx.font = '700 16px "Inter"';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tile.label, tile.x + 46, 320);
    }
  } else if (kind === 'pdf') {
    fillRect(ctx, 925, 172, 164, 220, [245, 248, 255, 255]);
    fillRect(ctx, 925, 172, 164, 58, [220, 55, 67, 255]);
    drawText(ctx, 'PDF', 966, 190, 5, white);
    fillRect(ctx, 951, 258, 110, 8, [116, 147, 184, 255]);
    fillRect(ctx, 951, 282, 110, 8, [116, 147, 184, 255]);
    fillRect(ctx, 951, 306, 82, 8, [116, 147, 184, 255]);
    fillRect(ctx, 951, 350, 110, 22, [219, 231, 247, 255]);
    fillRect(ctx, 985, 384, 42, 8, accent);
  } else {
    // Home: a compact grid of different file/tool tiles.
    const tileColours = [[72, 150, 220, 255], [91, 128, 205, 255], [48, 166, 177, 255], [104, 139, 202, 255]];
    for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) {
      const x = 885 + col * 126, y = 190 + row * 126;
      fillRect(ctx, x, y, 104, 104, [225, 239, 255, 255]);
      fillRect(ctx, x + 12, y + 12, 80, 80, tileColours[row * 2 + col]);
      fillRect(ctx, x + 30, y + 38, 42, 5, white);
      fillRect(ctx, x + 30, y + 52, 30, 5, white);
    }
  }
  fillRect(ctx, 82, 515, 1110, 2, [47, 76, 115, 255]);
  return canvas.toBuffer('image/png');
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
  ['jpg-to-pdf.png', ['IMAGE TO', 'PDF'], 'Turn images into a clean PDF.', 'pdf'],
  ['article-jpg-to-pdf.png', ['JPG TO PDF', 'STEP BY STEP'], 'Arrange photos and check every PDF page.', 'pdf'],
  ['article-reduce-image-size.png', ['REDUCE IMAGE', 'FILE SIZE'], 'Choose dimensions and compression carefully.', 'compressor'],
  ['article-government-photo-signature.png', ['PHOTO AND', 'SIGNATURE RULES'], 'Check the exact government application route.', 'government'],
  ['article-jpg-png-webp.png', ['JPG VS PNG', 'VS WEBP'], 'Compare image formats for the right workflow.', 'formats']
];
for (const [filename, lines, subtitle, kind] of images) {
  writePng(path.join(ogDir, filename), makeArtwork(1277, 630, lines, subtitle, false, kind));
}
console.log('Generated PhotoSize PNG favicons and 1277x630 social images.');
