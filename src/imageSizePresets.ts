export interface ImageSizePreset {
  slug: string; width: number; height: number; dpi: number; label: string; title: string; description: string;
}
export const IMAGE_SIZE_PRESETS: ImageSizePreset[] = [
  { slug: 'resize-3.5x4.5-cm', width: 413, height: 531, dpi: 300, label: '3.5 × 4.5 cm Photo Resizer', title: 'Resize Photo to 3.5 × 4.5 cm at 300 DPI | PhotoSize', description: 'Resize and centre-crop a photo to 3.5 × 4.5 cm dimensions. At 300 DPI, the target is approximately 413 × 531 pixels. Free browser-based processing.' },
  { slug: 'resize-2x2-inch', width: 600, height: 600, dpi: 300, label: '2 × 2 Inch Photo Resizer', title: 'Resize Photo to 2 × 2 Inches at 300 DPI | PhotoSize', description: 'Resize and centre-crop a photo to 2 × 2 inches. At 300 DPI, the target is 600 × 600 pixels. Free browser-based processing.' },
  { slug: 'resize-600x600', width: 600, height: 600, dpi: 300, label: '600 × 600 Pixel Image Resizer', title: 'Resize Image to 600 × 600 Pixels Online | PhotoSize', description: 'Resize and centre-crop an image to exactly 600 × 600 pixels. Process JPG, PNG and WebP files privately in your browser.' },
  { slug: 'resize-4x6-inch', width: 1200, height: 1800, dpi: 300, label: '4 × 6 Inch Photo Resizer', title: 'Resize Photo to 4 × 6 Inches at 300 DPI | PhotoSize', description: 'Resize and centre-crop a photo to 4 × 6 inches. At 300 DPI, the target is 1200 × 1800 pixels. Free browser-based processing.' }
];
