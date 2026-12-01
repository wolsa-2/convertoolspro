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
  { id: 'image-compressor', name: 'Image Compressor', description: 'Compress JPG, PNG and WebP images in your browser.', category: 'Image', icon: Minimize2, image: '/image-compressor.png.jpg' },
  { id: 'image-resizer', name: 'Image Resizer', description: 'Resize an image by pixels, centimetres or inches while controlling its proportions.', category: 'Image', icon: Scaling, image: '/image-resizer.png.jpg' },
  { id: 'image-cropper', name: 'Image Cropper', description: 'Crop an image to the area and dimensions you need.', category: 'Image', icon: Crop, image: '/image-cropper.png.jpg' },
  { id: 'image-converter', name: 'Image Converter', description: 'Convert images between supported formats such as JPG, PNG and WebP.', category: 'Image', icon: RefreshCw, image: '/image-converter.png.jpg' },
  { id: 'bulk-image-resizer', name: 'Bulk Image Resizer', description: 'Resize multiple images to consistent dimensions in one workflow.', category: 'Image', icon: ImageIcon, image: '/bulk-image-resizer.png.jpg' },
  { id: 'jpg-to-pdf', name: 'JPG to PDF', description: 'Convert multiple JPG images into a single PDF document.', category: 'PDF', icon: FileUp, image: '/jpg-to-pdf.png.jpg' },
];

export const CATEGORIES: Category[] = ['Image', 'PDF'];
