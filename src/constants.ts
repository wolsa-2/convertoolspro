import { Minimize2, FileImage, Scan, Crop, Repeat2 } from 'lucide-react';

export type Category = 'Image';

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: Category;
  icon: any;
  component?: string;
}

export const TOOLS: Tool[] = [
  { id: 'resize-to-kb', name: 'Resize Image to KB', description: 'Reduce an image to a target file size such as 20 KB, 50 KB, 100 KB or 200 KB.', category: 'Image', icon: Minimize2 },
  { id: 'image-compressor', name: 'Image Compressor', description: 'Compress JPG, PNG and WebP images with adjustable output quality.', category: 'Image', icon: FileImage },
  { id: 'image-resizer', name: 'Image Resizer', description: 'Resize image dimensions using custom width, height and aspect ratio controls.', category: 'Image', icon: Scan },
  { id: 'image-cropper', name: 'Image Cropper', description: 'Crop and rotate images with common aspect ratio presets.', category: 'Image', icon: Crop },
  { id: 'image-converter', name: 'Image Converter', description: 'Convert images between JPG, PNG and WebP formats.', category: 'Image', icon: Repeat2 },
];

export const CATEGORIES: Category[] = ['Image'];
