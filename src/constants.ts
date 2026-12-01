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
}

export const TOOLS: Tool[] = [
  { id: 'image-compressor', name: 'Compress Image', description: 'Compress JPG, PNG and WebP images in your browser.', category: 'Image', icon: Minimize2, image: '/image-compressor.png.jpg' },
  { id: 'image-resizer', name: 'Resize Image', description: 'Resize an image by pixels, centimetres or inches while controlling its proportions.', category: 'Image', icon: Scaling, image: '/image-resizer.png.jpg' },
  { id: 'image-cropper', name: 'Crop Image', description: 'Crop an image to the area and dimensions you need.', category: 'Image', icon: Crop, image: '/image-cropper.png.jpg' },
  { id: 'image-converter', name: 'Convert Image', description: 'Convert images between supported formats such as JPG, PNG and WebP.', category: 'Image', icon: RefreshCw, image: '/image-converter.png.jpg' },
  { id: 'bulk-image-resizer', name: 'Bulk Resize Images', description: 'Resize multiple images to consistent dimensions in one workflow.', category: 'Image', icon: ImageIcon, image: '/bulk-image-resizer.png.jpg' },
  { id: 'jpg-to-pdf', name: 'Image to PDF', description: 'Convert multiple images into a single PDF document.', category: 'PDF', icon: FileUp, image: '/jpg-to-pdf.png.jpg' },
];

export const CATEGORIES: Category[] = ['Image', 'PDF'];
