import { Image as ImageIcon, Minimize2, Scaling, Crop, RefreshCw, FileUp } from 'lucide-react';

export type Category = 'Image' | 'PDF';

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: Category;
  icon: any;
  component?: string;
  image: string;
  preset?: { slug: string; width: number; height: number; dpi: number; label: string; title: string; description: string };
}

export const TOOLS: Tool[] = [
  { id: 'image-compressor', name: 'Compress Image', description: 'Compress JPG, PNG and WebP images online in your browser. Adjust quality and download the result.', category: 'Image', icon: Minimize2, image: '/image-compressor.png.jpg' },
  { id: 'image-resizer', name: 'Resize Image', description: 'Resize images in pixels, centimetres or inches. Set DPI and preserve the original aspect ratio.', category: 'Image', icon: Scaling, image: '/image-resizer.png.jpg' },
  { id: 'image-cropper', name: 'Crop Image', description: 'Crop images online with manual mouse or touch selection, adjustable handles and custom output dimensions.', category: 'Image', icon: Crop, image: '/image-cropper.png.jpg' },
  { id: 'image-converter', name: 'Convert Image', description: 'Convert images between JPG, PNG and WebP formats with browser-based processing.', category: 'Image', icon: RefreshCw, image: '/image-converter.png.jpg' },
  { id: 'bulk-image-resizer', name: 'Bulk Resize Images', description: 'Resize up to 100 images together and download the processed files in one ZIP archive.', category: 'Image', icon: ImageIcon, image: '/bulk-image-resizer.png.jpg' },
  { id: 'jpg-to-pdf', name: 'Image to PDF', description: 'Convert multiple JPG or JPEG images into one PDF document and arrange the page order.', category: 'PDF', icon: FileUp, image: '/jpg-to-pdf.png.jpg' },
];

export const CATEGORIES: Category[] = ['Image', 'PDF'];
