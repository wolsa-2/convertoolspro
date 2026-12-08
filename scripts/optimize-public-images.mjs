import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';

const publicDir = path.join(process.cwd(), 'public');
const blogDirs = ['blog-covers', 'blog'].map((dir) => path.join(publicDir, dir));
const toolIcons = [
  'image-compressor.png.jpg',
  'image-resizer.png.jpg',
  'image-cropper.png.jpg',
  'image-converter.png.jpg',
  'bulk-image-resizer.png.jpg',
  'jpg-to-pdf.png.jpg',
];

async function writeWebp(sourcePath, widths) {
  const image = await loadImage(sourcePath);
  const uniqueWidths = [...new Set(widths.map((width) => Math.min(width, image.width)))];
  for (const width of uniqueWidths) {
    if (width < 1) continue;
    const height = Math.max(1, Math.round((image.height * width) / image.width));
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, width, height);
    const output = path.join(path.dirname(sourcePath), `${path.parse(sourcePath).name}-${width}.webp`);
    const buffer = canvas.toBuffer('image/webp', 82);
    if (!buffer?.length) throw new Error(`WebP encoder returned an empty file for ${sourcePath}`);
    fs.writeFileSync(output, buffer);
  }
}

async function main() {
  let blogCount = 0;
  for (const dir of blogDirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!/\.jpe?g$/i.test(name)) continue;
      await writeWebp(path.join(dir, name), [480, 640, 768, 1200]);
      blogCount += 1;
    }
  }

  for (const name of toolIcons) {
    const source = path.join(publicDir, name);
    if (!fs.existsSync(source)) throw new Error(`Missing PhotoSize tool icon: ${source}`);
    await writeWebp(source, [96]);
  }

  console.log(`Generated responsive WebP variants for ${blogCount} blog images and ${toolIcons.length} tool icons.`);
}

main().catch((error) => {
  console.error('PhotoSize image optimisation failed:', error);
  process.exitCode = 1;
});
