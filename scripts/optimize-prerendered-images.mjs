import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');
if (!fs.existsSync(dist)) throw new Error('dist directory is missing. Run the production build first.');

const htmlFiles = [];
function collect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) collect(fullPath);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(fullPath);
  }
}
collect(dist);

const escapeAttr = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const attr = (tag, name) => {
  const match = tag.match(new RegExp('\\b' + name + '="([^"]*)"', 'i'));
  return match?.[1] ?? '';
};

let converted = 0;
for (const file of htmlFiles) {
  let html = fs.readFileSync(file, 'utf8');
  let insidePicture = false;
  html = html.replace(/<\/?picture\b[^>]*>|<img\b[^>]*>/gi, (tag) => {
    if (/^<picture\b/i.test(tag)) {
      insidePicture = true;
      return tag;
    }
    if (/^<\/picture/i.test(tag)) {
      insidePicture = false;
      return tag;
    }
    if (insidePicture) return tag;

    const src = attr(tag, 'src');
    if (!src.startsWith('/') || !/\.jpe?g$/i.test(src)) return tag;
    const sourceFile = path.join(dist, src.slice(1));
    if (!fs.existsSync(sourceFile)) return tag;

    const base = src.replace(/\.jpe?g$/i, '');
    const widths = [96, 480, 768, 1200].filter((width) =>
      fs.existsSync(path.join(dist, base.slice(1) + '-' + width + '.webp'))
    );
    if (!widths.length) return tag;

    const srcSet = widths.map((width) => base + '-' + width + '.webp ' + width + 'w').join(', ');
    const isToolIcon = widths.length === 1 && widths[0] === 96;
    const sizes = attr(tag, 'sizes') || (isToolIcon ? '48px' :
      src.includes('/blog-covers/') ? '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw' : '100vw');
    converted += 1;
    return '<picture><source type="image/webp" srcset="' + escapeAttr(srcSet) + '" sizes="' + escapeAttr(sizes) + '" />' + tag + '</picture>';
  });
  fs.writeFileSync(file, html);
}

console.log('Added responsive WebP sources to ' + converted + ' prerendered images across ' + htmlFiles.length + ' HTML pages without nesting existing picture elements.');
