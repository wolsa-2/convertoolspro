import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, ImagePlus, Lock, Unlock, Trash2 } from 'lucide-react';
import { getNextLargerDimensions, getNextSmallerDimensions, getQualityCandidates, getTargetRangeDistance, getTargetToleranceBytes, parseTargetBytes, selectCandidateInRange, selectClosestToRange, selectSmallestCandidate } from '../../lib/image-processing/target-size';
import {
  clampCropRect,
  drawCropRect,
  getCropExportDimensions,
  getCropSourcePixels,
  moveCropRect,
  nudgeCropWithKey,
  resizeCropWithHandle,
  updateCropRectForPixelDimension,
  type CropHandle,
  type CropRect,
} from '../../lib/image-processing/crop-geometry';

type Props = { toolId: string };
type LoadedImage = { file: File; url: string; width: number; height: number };
type DimensionUnit = 'px' | 'cm' | 'in';
type CropDrag = { mode: 'move' | 'draw' | 'resize'; handle?: CropHandle; startX: number; startY: number; startRect: CropRect; moved?: boolean };
type OutputFile = { name: string; blob: Blob; width: number; height: number; minimumTargetBytes?: number; maximumTargetBytes?: number; targetMet?: boolean; quality?: number };
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_TOTAL_BYTES = 100 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 40_000_000;
const MAX_BATCH_PIXELS = 50_000_000;
const MAX_OUTPUT_PIXELS = 40_000_000;
const MAX_OUTPUT_DIMENSION = 12000;
const MAX_BATCH_FILES = 100;

const crc32 = (bytes: Uint8Array) => {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const createZipBlob = async (files: OutputFile[]) => {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = new Uint8Array(await file.blob.arrayBuffer());
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(12, 0x21, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, name.length, true);
    local.set(name, 30);
    localParts.push(local, data);

    const central = new Uint8Array(46 + name.length);
    const view = new DataView(central.buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(8, 0x0800, true);
    view.setUint16(10, 0, true);
    view.setUint16(14, 0x21, true);
    view.setUint32(16, crc, true);
    view.setUint32(20, data.length, true);
    view.setUint32(24, data.length, true);
    view.setUint16(28, name.length, true);
    view.setUint32(42, offset, true);
    central.set(name, 46);
    centralParts.push(central);
    offset += local.length + data.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);
  return new Blob([...localParts, ...centralParts, end], { type: 'application/zip' });
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
};

const labels: Record<string, string> = {
  'image-compressor': 'Compress image',
  'image-resizer': 'Resize image',
  'image-cropper': 'Crop image',
  'image-converter': 'Convert image',
  'bulk-image-resizer': 'Resize images',
};

const toPixels = (value: number, unit: DimensionUnit, dpi: number) => {
  if (unit === 'in') return value * dpi;
  if (unit === 'cm') return (value / 2.54) * dpi;
  return value;
};

const fromPixels = (pixels: number, unit: DimensionUnit, dpi: number) => {
  if (unit === 'in') return pixels / dpi;
  if (unit === 'cm') return (pixels / dpi) * 2.54;
  return pixels;
};

const displayDimension = (pixels: number, unit: DimensionUnit, dpi: number) =>
  unit === 'px' ? String(Math.round(pixels)) : fromPixels(pixels, unit, dpi).toFixed(2);

const inferFileMime = (file: File): string | null => {
  if (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp') {
    return file.type;
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return null;
};

export default function ImageTools({ toolId }: Props) {
  const bulk = toolId === 'bulk-image-resizer';
  const crop = toolId === 'image-cropper';
  const resize = toolId === 'image-resizer' || bulk;
  const convert = toolId === 'image-converter';
  const [images, setImages] = useState<LoadedImage[]>([]);
  const [width, setWidth] = useState('1200');
  const [height, setHeight] = useState('1200');
  const [unit, setUnit] = useState<DimensionUnit>('px');
  const [dpi, setDpi] = useState('300');
  const [quality, setQuality] = useState(0.9);
  const [targetSize, setTargetSize] = useState('');
  const [targetSizeUnit, setTargetSizeUnit] = useState<'KB' | 'MB'>('KB');
  const [format, setFormat] = useState('image/jpeg');
  const [formatTouched, setFormatTouched] = useState(false);
  const [keepRatio, setKeepRatio] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [progress, setProgress] = useState('');
  const [message, setMessage] = useState('');
  const [selectionWarning, setSelectionWarning] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imagesRef = useRef<LoadedImage[]>([]);
  const cancelRequestedRef = useRef(false);
  const [cropRect, setCropRect] = useState<CropRect>({ x: 10, y: 10, w: 80, h: 80 });
  const cropDrag = useRef<CropDrag | null>(null);

  const applyCropRect = (nextRect: CropRect, sourceImage = images[0]) => {
    const bounded = clampCropRect(nextRect);
    setCropRect(bounded);
    if (sourceImage) {
      setWidth(displayDimension(Math.max(1, sourceImage.width * bounded.w / 100), unit, safeDpi));
      setHeight(displayDimension(Math.max(1, sourceImage.height * bounded.h / 100), unit, safeDpi));
    }
  };

  const accept = useMemo(() => 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp', []);
  const safeDpi = Math.max(1, Math.min(2400, Number(dpi) || 300));

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => () => {
    cancelRequestedRef.current = true;
    imagesRef.current.forEach(item => URL.revokeObjectURL(item.url));
  }, []);

  const changeUnit = (nextUnit: DimensionUnit) => {
    const widthPx = toPixels(Number(width) || 1, unit, safeDpi);
    const heightPx = toPixels(Number(height) || 1, unit, safeDpi);
    setUnit(nextUnit);
    setWidth(displayDimension(widthPx, nextUnit, safeDpi));
    setHeight(displayDimension(heightPx, nextUnit, safeDpi));
  };

  const changeDpi = (nextDpi: string) => {
    const parsed = Math.max(1, Math.min(2400, Math.round(Number(nextDpi) || 300)));
    const widthPx = toPixels(Number(width) || 1, unit, safeDpi);
    const heightPx = toPixels(Number(height) || 1, unit, safeDpi);
    setDpi(String(parsed));
    if (unit !== 'px') {
      setWidth(displayDimension(widthPx, unit, parsed));
      setHeight(displayDimension(heightPx, unit, parsed));
    }
  };

  const updateDimension = (dimension: 'width' | 'height', value: string) => {
    if (crop && images[0] && Number(value) > 0) {
      const source = images[0];
      const nextPx = toPixels(Number(value), unit, safeDpi);
      const nextRect = updateCropRectForPixelDimension(cropRect, source.width, source.height, dimension, nextPx, keepRatio);
      applyCropRect(nextRect, source);
      return;
    }
    if (dimension === 'width') {
      setWidth(value);
      if (keepRatio && images[0] && Number(value) > 0) {
        const px = toPixels(Number(value), unit, safeDpi);
        const pairedPx = px * images[0].height / images[0].width;
        setHeight(displayDimension(pairedPx, unit, safeDpi));
      }
    } else {
      setHeight(value);
      if (keepRatio && images[0] && Number(value) > 0) {
        const px = toPixels(Number(value), unit, safeDpi);
        const pairedPx = px * images[0].width / images[0].height;
        setWidth(displayDimension(pairedPx, unit, safeDpi));
      }
    }
  };

  const loadFiles = async (files: FileList | null) => {
    if (!files || busy || loadingFiles) return;
    const selected = Array.from(files).slice(0, bulk ? MAX_BATCH_FILES : 1);
    const selectionWarnings: string[] = [];
    setSelectionWarning('');
    if (files.length > (bulk ? MAX_BATCH_FILES : 1)) selectionWarnings.push('A maximum of ' + (bulk ? MAX_BATCH_FILES : 1) + ' file(s) can be processed at once; extra files were skipped.');
    const supported = selected.filter(file => {
      const validMime = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
      const validExtension = /\.(jpe?g|png|webp)$/i.test(file.name);
      return validMime || (!file.type && validExtension);
    });
    if (supported.length !== selected.length) selectionWarnings.push('Some files were skipped. Choose JPG, PNG or WebP images only.');
    const limited = bulk ? supported : supported.slice(0, 1);
    const sizeValid = limited.filter(file => file.size > 0 && file.size <= MAX_FILE_BYTES);
    if (sizeValid.length !== limited.length) selectionWarnings.push('Files over 25 MB or empty files were skipped.');
    let totalBytes = 0;
    const accepted: File[] = [];
    for (const file of sizeValid) {
      if (totalBytes + file.size > MAX_TOTAL_BYTES) continue;
      totalBytes += file.size;
      accepted.push(file);
    }
    if (accepted.length !== sizeValid.length) selectionWarnings.push('The selected batch exceeds the 100 MB total limit; some files were skipped.');
    if (!accepted.length) {
      setSelectionWarning(selectionWarnings.join(' '));
      if (!selected.length) setMessage('Choose an image to get started.');
      else if (!supported.length) setMessage('Unsupported file. Please choose a JPG, PNG or WebP image.');
      else setMessage(selectionWarnings[0] || 'No valid images were selected.');
      return;
    }

    setLoadingFiles(true);
    setProgress('Loading image details…');
    const createdUrls: string[] = [];
    try {
      const decodePromises = accepted.map(file => new Promise<LoadedImage>((resolve, reject) => {
        const url = URL.createObjectURL(file);
        createdUrls.push(url);
        const img = new Image();
        img.onload = () => {
          const pixels = img.naturalWidth * img.naturalHeight;
          if (!img.naturalWidth || !img.naturalHeight || pixels > MAX_IMAGE_PIXELS) {
            URL.revokeObjectURL(url);
            reject(new Error(file.name + ' is too large to process safely. Maximum image size is 40 megapixels.'));
            return;
          }
          resolve({ file, url, width: img.naturalWidth, height: img.naturalHeight });
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Could not open ' + file.name + '.'));
        };
        img.src = url;
      }));

      let next: LoadedImage[] = [];
      if (bulk) {
        const settled = await Promise.allSettled(decodePromises);
        const failedNames: string[] = [];
        settled.forEach((result, index) => {
          if (result.status === 'fulfilled') next.push(result.value);
          else failedNames.push(accepted[index].name);
        });
        if (failedNames.length) {
          selectionWarnings.push('Skipped unreadable or oversized image(s): ' + failedNames.slice(0, 3).join(', ') + (failedNames.length > 3 ? ` (+${failedNames.length - 3} more)` : '') + '.');
        }
        if (!next.length) {
          throw new Error('Could not open the selected image files. Try valid JPG, PNG or WebP images.');
        }
      } else {
        next = await Promise.all(decodePromises);
      }

      const totalPixels = next.reduce((sum, item) => sum + item.width * item.height, 0);
      if (bulk && totalPixels > MAX_BATCH_PIXELS) {
        next.forEach(item => URL.revokeObjectURL(item.url));
        throw new Error('This batch exceeds the 50-megapixel total limit for safe processing. Please select a smaller batch.');
      }
      imagesRef.current.forEach(item => URL.revokeObjectURL(item.url));
      setImages(next);
      // Preserve source format by default on resize workflows when the user has not chosen a format explicitly.
      const inferredFirstMime = next[0] ? inferFileMime(next[0].file) : null;
      if (resize && !formatTouched && inferredFirstMime) {
        setFormat(inferredFirstMime);
      }
      const initialRect: CropRect = { x: 10, y: 10, w: 80, h: 80 };
      setCropRect(initialRect);
      if (next[0]) {
        const initialWidth = crop ? next[0].width * 0.8 : next[0].width;
        const initialHeight = crop ? next[0].height * 0.8 : next[0].height;
        setWidth(displayDimension(initialWidth, unit, safeDpi));
        setHeight(displayDimension(initialHeight, unit, safeDpi));
      }
      setSelectionWarning(selectionWarnings.join(' '));
      setMessage(next.length + ' image(s) ready. Maximum 25 MB per file and 100 MB per batch.');
    } catch (error) {
      createdUrls.forEach(url => URL.revokeObjectURL(url));
      setSelectionWarning(selectionWarnings.join(' '));
      setMessage(error instanceof Error ? error.message : 'One or more images could not be opened.');
    } finally {
      setLoadingFiles(false);
      setProgress('');
    }
  };

  const removeImage = (url: string) => {
    if (busy || loadingFiles) return;
    const removed = images.find(item => item.url === url);
    const remaining = images.filter(item => item.url !== url);
    if (removed) URL.revokeObjectURL(removed.url);
    setImages(remaining);
    imagesRef.current = remaining;
    const resetRect: CropRect = { x: 10, y: 10, w: 80, h: 80 };
    if (remaining[0]) {
      setCropRect(crop ? resetRect : { x: 0, y: 0, w: 100, h: 100 });
      const initialW = crop ? remaining[0].width * 0.8 : remaining[0].width;
      const initialH = crop ? remaining[0].height * 0.8 : remaining[0].height;
      setWidth(displayDimension(initialW, unit, safeDpi));
      setHeight(displayDimension(initialH, unit, safeDpi));
    } else {
      setCropRect(resetRect);
      setMessage('No images selected. Choose a file to continue.');
    }
  };

  const clearImages = () => {
    if (busy || loadingFiles) return;
    imagesRef.current.forEach(item => URL.revokeObjectURL(item.url));
    imagesRef.current = [];
    setImages([]);
    setCropRect({ x: 10, y: 10, w: 80, h: 80 });
    setSelectionWarning('');
    setMessage('Images cleared. Choose new files to start again.');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const cropPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!images[0] || busy || loadingFiles) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-crop-handle]')?.dataset.cropHandle as CropHandle | undefined;
    const inside = x >= cropRect.x && x <= cropRect.x + cropRect.w && y >= cropRect.y && y <= cropRect.y + cropRect.h;
    cropDrag.current = {
      mode: handle ? 'resize' : inside ? 'move' : 'draw',
      handle,
      startX: x,
      startY: y,
      startRect: cropRect,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const cropPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (busy || loadingFiles) return;
    const drag = cropDrag.current;
    if (!drag) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    const dx = x - drag.startX;
    const dy = y - drag.startY;
    if (Math.abs(dx) >= 0.4 || Math.abs(dy) >= 0.4) drag.moved = true;
    if (drag.mode === 'move') {
      applyCropRect(moveCropRect(drag.startRect, dx, dy));
      return;
    }
    if (drag.mode === 'draw') {
      if (!drag.moved) return;
      applyCropRect(drawCropRect(drag.startX, drag.startY, x, y));
      return;
    }
    if (drag.handle) {
      applyCropRect(resizeCropWithHandle(drag.startRect, drag.handle, dx, dy, keepRatio));
    }
  };

  const cropPointerUp = () => {
    cropDrag.current = null;
  };

  const processImage = async (item: LoadedImage): Promise<{
    blob: Blob;
    width: number;
    height: number;
    minimumTargetBytes?: number;
    maximumTargetBytes?: number;
    targetMet?: boolean;
    quality?: number;
  }> => {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const decoded = new Image();
      decoded.onload = () => resolve(decoded);
      decoded.onerror = () => reject(new Error('Could not process image.'));
      decoded.src = item.url;
    });

    const inferredMime = inferFileMime(item.file);
    const mime = (convert || toolId === 'image-compressor')
      ? format
      : resize
        ? (formatTouched ? format : (inferredMime ?? format))
        : (inferredMime ?? 'image/png');
    const targetW = resize || crop ? Math.round(toPixels(Number(width), unit, safeDpi)) : image.naturalWidth;
    const targetH = resize || crop ? Math.round(toPixels(Number(height), unit, safeDpi)) : image.naturalHeight;
    if (!Number.isFinite(targetW) || !Number.isFinite(targetH) || targetW < 1 || targetH < 1 || targetW > MAX_OUTPUT_DIMENSION || targetH > MAX_OUTPUT_DIMENSION) {
      throw new Error('Enter a valid width and height between 1 and 12,000 pixels.');
    }
    if (targetW * targetH > MAX_OUTPUT_PIXELS) {
      throw new Error('The requested output is too large for safe browser processing. Reduce the dimensions to 40 megapixels or less.');
    }

    const cropSource = crop ? getCropSourcePixels(cropRect, image.naturalWidth, image.naturalHeight) : null;

    const getInitialDimensions = () => {
      if (crop && cropSource) {
        return getCropExportDimensions(cropSource, targetW, targetH, keepRatio);
      }
      let outW = targetW, outH = targetH;
      if (keepRatio && resize) {
        const scale = Math.min(targetW / image.naturalWidth, targetH / image.naturalHeight);
        outW = Math.max(1, Math.round(image.naturalWidth * scale));
        outH = Math.max(1, Math.round(image.naturalHeight * scale));
      }
      return { width: outW, height: outH };
    };

    // Every search pass is rendered from the decoded source, never from a
    // previously resized canvas. This avoids cumulative resampling blur.
    const renderAtDimensions = (outW: number, outH: number, reusableCanvas?: HTMLCanvasElement) => {
      if (outW < 1 || outH < 1 || outW > MAX_OUTPUT_DIMENSION || outH > MAX_OUTPUT_DIMENSION ||
        outW * outH > MAX_OUTPUT_PIXELS) {
        throw new Error('The requested output is too large for safe browser processing.');
      }
      // Reuse one working canvas across search passes to avoid repeated large
      // canvas allocations. Changing dimensions clears its previous pixels.
      const outputCanvas = reusableCanvas ?? document.createElement('canvas');
      outputCanvas.width = outW;
      outputCanvas.height = outH;
      const outputContext = outputCanvas.getContext('2d');
      if (!outputContext) throw new Error('Canvas is not available in this browser.');
      if (mime === 'image/jpeg') {
        outputContext.fillStyle = '#ffffff';
        outputContext.fillRect(0, 0, outW, outH);
      }
      if (cropSource) {
        outputContext.drawImage(image, cropSource.sx, cropSource.sy, cropSource.sw, cropSource.sh, 0, 0, outW, outH);
      } else {
        outputContext.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, 0, 0, outW, outH);
      }
      return outputCanvas;
    };

    const initialDimensions = getInitialDimensions();
    let workingCanvas: HTMLCanvasElement | null = renderAtDimensions(initialDimensions.width, initialDimensions.height);

    const encode = (sourceCanvas: HTMLCanvasElement, requestedQuality: number) =>
      new Promise<Blob>((resolve, reject) => {
        if (cancelRequestedRef.current) {
          reject(new Error('Processing cancelled.'));
          return;
        }
        sourceCanvas.toBlob(
          blob => {
            if (cancelRequestedRef.current) {
              reject(new Error('Processing cancelled.'));
              return;
            }
            if (!blob || blob.size < 1) {
              reject(new Error('Image export failed or produced an empty file.'));
              return;
            }
            if (blob.type !== mime) {
              reject(new Error('This browser cannot export the selected image format. Choose another format and try again.'));
              return;
            }
            resolve(blob);
          },
          mime,
          requestedQuality,
        );
      });

    const verifyOutput = async (blob: Blob, expectedWidth: number, expectedHeight: number) => {
      const url = URL.createObjectURL(blob);
      try {
        const decoded = await new Promise<HTMLImageElement>((resolve, reject) => {
          const outputImage = new Image();
          outputImage.onload = () => resolve(outputImage);
          outputImage.onerror = () => reject(new Error('The exported image could not be decoded. Please try another format or smaller dimensions.'));
          outputImage.src = url;
        });
        if (cancelRequestedRef.current) {
          throw new Error('Processing cancelled.');
        }
        if (decoded.naturalWidth !== expectedWidth || decoded.naturalHeight !== expectedHeight) {
          throw new Error('The exported image dimensions do not match the requested output. Please try again.');
        }
        if (blob.size < 1 || blob.type !== mime) {
          throw new Error('The exported image failed file validation. Please choose another format and try again.');
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    try {
      const targetBytes = targetSize.trim() ? parseTargetBytes(targetSize, targetSizeUnit) : null;
      if (targetSize.trim() && targetBytes === null) throw new Error('Enter a valid target file size greater than zero.');
      // Browser encoders cannot guarantee an exact byte count; use a narrow
      // tolerance around the single requested target size.
      const targetTolerance = targetBytes === null ? 0 : getTargetToleranceBytes(targetBytes);
      const minimumTargetBytes = targetBytes === null ? null : Math.max(1, targetBytes - targetTolerance);
      const maximumTargetBytes = targetBytes === null ? null : targetBytes + targetTolerance;
      if (targetBytes !== null) {
        const lossy = mime === 'image/jpeg' || mime === 'image/webp';
        let currentCanvas = workingCanvas;
        type Candidate = { blob: Blob; bytes: number; quality: number; width: number; height: number };
        let cachedCanvasKey = '';
        const candidateCache = new Map<string, Candidate>();
        const encodeCached = async (sourceCanvas: HTMLCanvasElement, q: number): Promise<Candidate> => {
          const canvasKey = `${sourceCanvas.width}x${sourceCanvas.height}`;
          if (canvasKey !== cachedCanvasKey) {
            candidateCache.clear();
            cachedCanvasKey = canvasKey;
          }
          const roundedQ = Math.max(0.01, Math.min(1, Number(q.toFixed(4))));
          const key = `${canvasKey}:${roundedQ}`;
          const existing = candidateCache.get(key);
          if (existing) return existing;
          const blob = await encode(sourceCanvas, roundedQ);
          const candidate = { blob, bytes: blob.size, quality: roundedQ, width: sourceCanvas.width, height: sourceCanvas.height };
          candidateCache.set(key, candidate);
          return candidate;
        };

        let closest: Candidate | null = null;
        const considerClosest = (candidates: Candidate[]) => {
          const passClosest = selectClosestToRange(candidates, minimumTargetBytes, maximumTargetBytes);
          if (!passClosest) return null;
          if (
            !closest ||
            getTargetRangeDistance(passClosest.bytes, minimumTargetBytes, maximumTargetBytes) <
              getTargetRangeDistance(closest.bytes, minimumTargetBytes, maximumTargetBytes) ||
            (getTargetRangeDistance(passClosest.bytes, minimumTargetBytes, maximumTargetBytes) ===
              getTargetRangeDistance(closest.bytes, minimumTargetBytes, maximumTargetBytes) &&
              passClosest.quality > closest.quality)
          ) {
            closest = passClosest;
          }
          return passClosest;
        };

        const searchQualityBracket = async (sourceCanvas: HTMLCanvasElement, initialCandidates: Candidate[]): Promise<Candidate[]> => {
          const all = [...initialCandidates];
          // Binary probe along discrete qualitySamples, then bisect continuous quality around bracket.
          const samples = getQualityCandidates();
          let lo = 0; // high quality (0.98)
          let hi = samples.length - 1; // low quality (0.03)
          while (hi - lo > 1) {
            const mid = Math.floor((lo + hi) / 2);
            const candidate = await encodeCached(sourceCanvas, samples[mid]);
            all.push(candidate);
            if (selectCandidateInRange([candidate], minimumTargetBytes, maximumTargetBytes)) return all;
            if (candidate.bytes > targetBytes) lo = mid;
            else hi = mid;
          }
          // Check remaining coarse samples in case of slight non-monotonicity and bisect between tightest bracket.
          const below = all.filter(c => c.bytes < (minimumTargetBytes ?? targetBytes)).sort((a, b) => b.bytes - a.bytes)[0];
          const above = all.filter(c => c.bytes > (maximumTargetBytes ?? targetBytes)).sort((a, b) => a.bytes - b.bytes)[0];
          if (below && above) {
            let lowQ = Math.min(below.quality, above.quality);
            let highQ = Math.max(below.quality, above.quality);
            for (let step = 0; step < 3 && highQ - lowQ > 0.005; step++) {
              const midQ = (lowQ + highQ) / 2;
              const candidate = await encodeCached(sourceCanvas, midQ);
              all.push(candidate);
              if (selectCandidateInRange([candidate], minimumTargetBytes, maximumTargetBytes)) return all;
              if (candidate.bytes > targetBytes) highQ = midQ;
              else lowQ = midQ;
            }
          }
          return all;
        };

        const qualitySamples = getQualityCandidates();
        for (let dimensionPass = 0; dimensionPass < 12; dimensionPass++) {
          if (cancelRequestedRef.current) throw new Error('Processing cancelled.');
          const candidates: Candidate[] = lossy
            ? [
                await encodeCached(currentCanvas, qualitySamples[0]),
                await encodeCached(currentCanvas, qualitySamples[qualitySamples.length - 1]),
              ]
            : [await encodeCached(currentCanvas, quality)];

          const directMatch = selectCandidateInRange(candidates, minimumTargetBytes, maximumTargetBytes);
          if (directMatch) {
            await verifyOutput(directMatch.blob, directMatch.width, directMatch.height);
            return {
              blob: directMatch.blob, width: directMatch.width, height: directMatch.height,
              minimumTargetBytes: minimumTargetBytes ?? undefined,
              maximumTargetBytes: maximumTargetBytes ?? undefined, targetMet: true, quality: directMatch.quality,
            };
          }

          let passClosest = considerClosest(candidates);
          let smallest = selectSmallestCandidate(candidates);
          let largest = candidates.reduce<Candidate | null>((best, candidate) =>
            !best || candidate.bytes > best.bytes ? candidate : best, null);
          const needLarger = minimumTargetBytes !== null && smallest !== null && smallest.bytes < minimumTargetBytes &&
            (maximumTargetBytes === null || largest === null || largest.bytes < minimumTargetBytes);
          const needSmaller = maximumTargetBytes !== null && largest !== null && largest.bytes > maximumTargetBytes &&
            (minimumTargetBytes === null || smallest === null || smallest.bytes > maximumTargetBytes);

          // When the current canvas dimensions already bracket the target range, refine quality before resizing.
          if (lossy && !needLarger && !needSmaller) {
            const refined = await searchQualityBracket(currentCanvas, candidates);
            const refinedMatch = selectCandidateInRange(refined, minimumTargetBytes, maximumTargetBytes);
            if (refinedMatch) {
              await verifyOutput(refinedMatch.blob, refinedMatch.width, refinedMatch.height);
              return {
                blob: refinedMatch.blob, width: refinedMatch.width, height: refinedMatch.height,
                minimumTargetBytes: minimumTargetBytes ?? undefined,
                maximumTargetBytes: maximumTargetBytes ?? undefined, targetMet: true, quality: refinedMatch.quality,
              };
            }
            passClosest = considerClosest(refined) ?? passClosest;
            smallest = selectSmallestCandidate(refined);
            largest = refined.reduce<Candidate | null>((best, candidate) =>
              !best || candidate.bytes > best.bytes ? candidate : best, null);
          }

          let nextWidth: number, nextHeight: number;
          if (needLarger) {
            const next = largest
              ? getNextLargerDimensions(
                  { width: currentCanvas.width, height: currentCanvas.height },
                  targetBytes,
                  largest.bytes,
                  MAX_OUTPUT_DIMENSION,
                  MAX_OUTPUT_PIXELS,
                  1.8,
                )
              : null;
            if (!next) break;
            nextWidth = next.width;
            nextHeight = next.height;
          } else if (needSmaller) {
            const next = smallest
              ? getNextSmallerDimensions(
                  { width: currentCanvas.width, height: currentCanvas.height },
                  targetBytes,
                  smallest.bytes,
                )
              : null;
            if (!next) break;
            nextWidth = next.width;
            nextHeight = next.height;
          } else {
            if (!passClosest || passClosest.bytes <= 0) break;
            const ratio = Math.sqrt(targetBytes / passClosest.bytes);
            if (!Number.isFinite(ratio) || ratio <= 0) break;
            const scale = Math.max(0.85, Math.min(1.15, ratio));
            nextWidth = Math.round(currentCanvas.width * scale);
            nextHeight = Math.round(currentCanvas.height * scale);
            if (nextWidth < 1 || nextHeight < 1 || nextWidth > MAX_OUTPUT_DIMENSION ||
              nextHeight > MAX_OUTPUT_DIMENSION || nextWidth * nextHeight > MAX_OUTPUT_PIXELS ||
              (nextWidth === currentCanvas.width && nextHeight === currentCanvas.height)) break;
          }

          // Re-render from the original decoded image/crop region on every pass.
          currentCanvas = renderAtDimensions(nextWidth, nextHeight, currentCanvas);
          workingCanvas = currentCanvas;
        }

        // Evaluate the final canvas across full quality samples before returning an older candidate.
        if (lossy) {
          const finalCandidates: Candidate[] = [];
          for (const candidateQuality of qualitySamples) {
            finalCandidates.push(await encodeCached(currentCanvas, candidateQuality));
          }
          const refinedFinal = await searchQualityBracket(currentCanvas, finalCandidates);
          const finalMatch = selectCandidateInRange(refinedFinal, minimumTargetBytes, maximumTargetBytes);
          if (finalMatch) {
            await verifyOutput(finalMatch.blob, finalMatch.width, finalMatch.height);
            return {
              blob: finalMatch.blob, width: finalMatch.width, height: finalMatch.height,
              minimumTargetBytes: minimumTargetBytes ?? undefined,
              maximumTargetBytes: maximumTargetBytes ?? undefined, targetMet: true, quality: finalMatch.quality,
            };
          }
          considerClosest(refinedFinal);
        }

        if (closest) {
          await verifyOutput(closest.blob, closest.width, closest.height);
          return {
            blob: closest.blob, width: closest.width, height: closest.height,
            minimumTargetBytes: minimumTargetBytes ?? undefined,
            maximumTargetBytes: maximumTargetBytes ?? undefined, targetMet: false, quality: closest.quality,
          };
        }
        throw new Error('Could not create a valid image output near the requested target size.');
      }

      const blob = await encode(workingCanvas, quality);
      await verifyOutput(blob, workingCanvas.width, workingCanvas.height);
      return { blob, width: workingCanvas.width, height: workingCanvas.height };
    } finally {
      if (workingCanvas) {
        workingCanvas.width = 0;
        workingCanvas.height = 0;
        workingCanvas = null;
      }
    }
  };

  const run = async () => {
    if (!images.length || busy || loadingFiles) {
      if (!images.length) setMessage('Choose an image first.');
      return;
    }
    if ((resize || crop) && (!Number.isFinite(Number(width)) || !Number.isFinite(Number(height)) || Number(width) <= 0 || Number(height) <= 0)) {
      setMessage('Enter valid positive width and height values before processing.');
      return;
    }
    cancelRequestedRef.current = false;
    setBusy(true);
    setMessage('');
    const outputFiles: OutputFile[] = [];
    const failedFiles: string[] = [];
    try {
      const usedNames = new Map<string, number>();
      for (let i = 0; i < images.length; i++) {
        if (cancelRequestedRef.current) throw new Error('Processing cancelled.');
        setProgress('Processing image ' + (i + 1) + ' of ' + images.length + '…');
        try {
          const processed = await processImage(images[i]);
          if (cancelRequestedRef.current) throw new Error('Processing cancelled.');
          const blob = processed.blob;
          const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
          const original = images[i].file.name.replace(/\.[^.]+$/, '');
          const suffix = bulk || resize ? '-resized' : crop ? '-cropped' : convert ? '-converted' : '-compressed';
          const baseName = original + suffix;
          const duplicateCount = usedNames.get(baseName.toLowerCase()) || 0;
          usedNames.set(baseName.toLowerCase(), duplicateCount + 1);
          outputFiles.push({
            name: baseName + (duplicateCount ? '-' + (duplicateCount + 1) : '') + '.' + ext,
            blob,
            width: processed.width,
            height: processed.height,
            minimumTargetBytes: processed.minimumTargetBytes,
            maximumTargetBytes: processed.maximumTargetBytes,
            targetMet: processed.targetMet,
            quality: processed.quality,
          });
        } catch (fileError) {
          if (cancelRequestedRef.current || !bulk) throw fileError;
          failedFiles.push(images[i].file.name);
        }
      }

      if (bulk) {
        if (!outputFiles.length) {
          throw new Error('None of the selected images could be processed.');
        }
        setProgress('Preparing ZIP download…');
        const zip = await createZipBlob(outputFiles);
        if (cancelRequestedRef.current) throw new Error('Processing cancelled.');
        downloadBlob(zip, 'photosize-resized-images.zip');
        const targeted = outputFiles.filter(file => typeof file.minimumTargetBytes === 'number' || typeof file.maximumTargetBytes === 'number');
        const met = targeted.filter(file => file.targetMet).length;
        const targetSummary = targeted.length
          ? ' Per-image target met for ' + met + ' of ' + targeted.length + ' images. ' +
            targeted.slice(0, 5).map(file =>
              file.name + ': ' + (file.blob.size / 1024).toFixed(1) + ' KB' +
              (file.targetMet ? ' (target reached)' : ' (closest feasible)')
            ).join('; ') + (targeted.length > 5 ? '; and ' + (targeted.length - 5) + ' more.' : '')
          : '';
        const failedSummary = failedFiles.length
          ? ' Skipped ' + failedFiles.length + ' failed image(s): ' + failedFiles.slice(0, 3).join(', ') + (failedFiles.length > 3 ? ` (+${failedFiles.length - 3} more)` : '') + '.'
          : '';
        setMessage(outputFiles.length + ' images processed and packed into one ZIP file (' + (zip.size / 1024 / 1024).toFixed(2) + ' MB).' + targetSummary + failedSummary + (selectionWarning ? ' ' + selectionWarning : ''));
      } else {
        const output = outputFiles[0];
        downloadBlob(output.blob, output.name);
        const originalSize = images[0].file.size;
        const delta = originalSize - output.blob.size;
        const result = delta >= 0
          ? 'File size reduced by ' + (delta / 1024).toFixed(1) + ' KB (' + Math.round((delta / Math.max(1, originalSize)) * 100) + '%).'
          : 'Output is ' + (Math.abs(delta) / 1024).toFixed(1) + ' KB larger than the original.';
        const targetNote = output.minimumTargetBytes !== undefined || output.maximumTargetBytes !== undefined
          ? ' Requested target: ' + targetSize + ' ' + targetSizeUnit +
            (output.targetMet ? '; target reached.' : '; closest feasible size returned.')
          : '';
        setMessage('Your file is ready: ' + output.name + ' (' + output.width + ' × ' + output.height + ' px). Output size: ' + (output.blob.size / 1024).toFixed(1) + ' KB. ' + result + targetNote + (selectionWarning ? ' ' + selectionWarning : ''));
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong while processing the image.');
    } finally {
      cancelRequestedRef.current = false;
      setBusy(false);
      setProgress('');
    }
  };

  return (
    <div className="space-y-5">
      <div role="group" aria-labelledby="photosize-upload-heading" aria-describedby="photosize-upload-hint" onClick={e => { if ((e.target as HTMLElement).closest('button, input, a')) return; if (!busy && !loadingFiles) fileInputRef.current?.click(); }} onDragOver={e => { e.preventDefault(); }} onDrop={e => { e.preventDefault(); if (!busy && !loadingFiles) void loadFiles(e.dataTransfer.files); }} className="flex min-h-[195px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/60 p-5 text-center transition-colors hover:border-blue-500 hover:bg-blue-50 sm:min-h-[270px] sm:p-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
          <Upload size={28} />
        </div>
        <h2 id="photosize-upload-heading" className="text-lg font-bold text-slate-900">{bulk ? 'Upload images to resize' : 'Upload an image to get started'}</h2>
        <p id="photosize-upload-hint" className="mt-1 text-sm text-slate-600">Drag files here or choose them from your device</p>
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={busy || loadingFiles} className="photosize-select-image-control mt-4 sm:mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-6 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60">
          <ImagePlus size={18} className="text-blue-600" />
          {loadingFiles ? 'Loading…' : bulk ? 'Select Images' : 'Select Image'}
        </button>
        <input ref={fileInputRef} type="file" accept={accept} multiple={bulk} disabled={busy || loadingFiles} onChange={e => { void loadFiles(e.target.files); e.currentTarget.value = ''; }} className="hidden" />
        <p className="mt-4 text-xs text-slate-500">JPG, PNG and WebP · Processed privately in your browser</p>
      </div>
      {images.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Selected image preview">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <div>
              <p className="font-semibold text-slate-900">{images.length} image{images.length === 1 ? '' : 's'} selected</p>
              <p className="text-xs text-slate-500">{images[0].width.toLocaleString()} × {images[0].height.toLocaleString()} px · {images[0].file.name}</p>
            </div>
            <div className="flex items-center gap-2"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Preview</span><button type="button" onClick={() => removeImage(images[0].url)} disabled={busy || loadingFiles} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600 disabled:opacity-50">Remove selected</button><button type="button" onClick={clearImages} disabled={busy || loadingFiles} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700 disabled:opacity-50">Clear images</button></div>
          </div>
          <div className="flex min-h-[260px] items-center justify-center bg-slate-100 p-4 sm:min-h-[360px] sm:p-6">
            {crop && busy && (
              <style>{`
                @keyframes photosize-inline-crop-reveal {
                  0% { filter: blur(12px) brightness(.82) saturate(.72); opacity: .72; }
                  55% { filter: blur(3px) brightness(.96) saturate(.92); opacity: .9; }
                  100% { filter: blur(0) brightness(1) saturate(1); opacity: 1; }
                }
                @keyframes photosize-inline-crop-glint {
                  0%, 35% { opacity: 0; transform: translateX(-130%); }
                  55% { opacity: .22; }
                  78% { opacity: .08; transform: translateX(130%); }
                  100% { opacity: 0; transform: translateX(130%); }
                }
                @keyframes photosize-inline-crop-ai-glow {
                  0%, 100% { opacity: .10; background-position: 0% 50%; }
                  50% { opacity: .22; background-position: 100% 50%; }
                }
                @media (prefers-reduced-motion: reduce) {
                  .photosize-inline-crop-image { animation: none !important; filter: none !important; opacity: 1 !important; }
                  .photosize-inline-crop-glint, .photosize-inline-crop-ai-glow { display: none !important; }
                }
              `}</style>
            )}
            {crop ? (
              <div className="w-full">
                <div
                  className="relative mx-auto max-w-full select-none overflow-visible touch-none"
                  style={{ width: `min(100%, ${Math.max(1, images[0].width / images[0].height * 500)}px)`, aspectRatio: `${images[0].width} / ${images[0].height}`, maxHeight: 500 }}
                  onPointerDown={cropPointerDown}
                  onPointerMove={cropPointerMove}
                  onPointerUp={cropPointerUp}
                  onPointerCancel={cropPointerUp}
                  onLostPointerCapture={cropPointerUp}
                >
                  <img
                    src={images[0].url}
                    alt={images[0].file.name}
                    draggable={false}
                    className={`pointer-events-none absolute inset-0 block h-full w-full rounded-lg object-fill ${busy ? 'photosize-inline-crop-image' : ''}`}
                    style={busy ? { animation: 'photosize-inline-crop-reveal 2.4s ease-in-out infinite alternate' } : undefined}
                  />
                  {busy && (
                    <span
                      aria-hidden="true"
                      className="photosize-inline-crop-ai-glow pointer-events-none absolute inset-0 z-[1] rounded-lg mix-blend-screen"
                      style={{
                        backgroundImage: 'radial-gradient(circle at 18% 24%, rgba(56,189,248,.34), transparent 30%), radial-gradient(circle at 82% 68%, rgba(129,140,248,.28), transparent 34%), linear-gradient(115deg, transparent 20%, rgba(103,232,249,.10) 48%, transparent 76%)',
                        backgroundSize: '160% 160%',
                        animation: 'photosize-inline-crop-ai-glow 3.8s ease-in-out infinite',
                      }}
                    />
                  )}
                  <div
                    className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.48)]"
                    style={{ left: cropRect.x + '%', top: cropRect.y + '%', width: cropRect.w + '%', height: cropRect.h + '%', cursor: 'move' }}
                    aria-label="Selected crop area. Drag inside to move; drag handles to resize."
                  >
                    {(['nw','n','ne','e','se','s','sw','w'] as CropHandle[]).map(handle => (
                      <button
                        type="button"
                        key={handle}
                        data-crop-handle={handle}
                        aria-label={`Resize crop selection from ${handle} handle`}
                        disabled={busy || loadingFiles}
                        onKeyDown={event => {
                          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown' && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                          event.preventDefault();
                          const step = event.shiftKey ? 5 : 1;
                          applyCropRect(nudgeCropWithKey(cropRect, handle, event.key, step, keepRatio));
                        }}
                        className={`absolute z-10 block h-3.5 w-3.5 rounded-sm border-2 border-blue-600 bg-white p-0 shadow-sm sm:h-4 sm:w-4 ${handle.includes('n') ? '-top-2' : handle.includes('s') ? '-bottom-2' : 'top-1/2 -translate-y-1/2'} ${handle.includes('w') ? '-left-2' : handle.includes('e') ? '-right-2' : 'left-1/2 -translate-x-1/2'}`}
                        style={{ cursor: handle + '-resize' }}
                      ></button>
                    ))}
                    {busy && (
                      <span className="photosize-inline-crop-glint pointer-events-none absolute inset-y-0 left-0 z-20 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" style={{ animation: 'photosize-inline-crop-glint 2.4s ease-in-out infinite' }} />
                    )}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>Drag inside to move · Drag handles to resize · Touch supported</span>
                  <button type="button" disabled={busy || loadingFiles} onClick={() => applyCropRect({ x: 0, y: 0, w: 100, h: 100 })} className="photosize-select-image-control rounded-lg border px-3 py-1.5 font-semibold shadow-sm transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200">Reset crop</button>
                </div>
              </div>
            ) : (
              <img src={images[0].url} alt={images[0].file.name} className="max-h-[500px] w-full rounded-lg object-contain" />
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto border-t border-slate-100 p-3">
              {images.slice(1).map((image, index) => (
                <div key={image.url} className="w-20 shrink-0 text-center">
                  <img src={image.url} alt={image.file.name} className="h-16 w-full rounded-lg bg-slate-100 object-contain" />
                  <p className="mt-1 truncate text-[10px] text-slate-500">{image.file.name}</p>
                  <span className="text-[10px] text-slate-400">Image {index + 2}</span>
                  <button type="button" disabled={busy || loadingFiles} onClick={() => removeImage(image.url)} className="mt-1 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"><Trash2 size={11} /> Remove</button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {resize && (
        <section className="photosize-settings-panel space-y-5 rounded-2xl border border-[#B7D4F5] bg-[#DCEBFF] p-4 shadow-sm sm:p-6" aria-label="Resize settings">
          <div className="border-t border-dashed border-slate-300 pt-4 text-center">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Choose new size and format</h2>
          </div>

          <label className="inline-flex w-fit max-w-full flex-col space-y-1.5 text-sm font-semibold text-slate-700">
            Measurement Unit
            <select value={unit} disabled={loadingFiles} onChange={e => changeUnit(e.target.value as DimensionUnit)} className="w-36 max-w-full rounded-md border border-slate-200 bg-white px-2.5 py-2.5 font-normal text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
              <option value="px">Pixels (PX)</option>
              <option value="cm">Centimetres (CM)</option>
              <option value="in">Inches (IN)</option>
            </select>
          </label>

          <div className="grid max-w-sm grid-cols-[minmax(0,1fr)_36px_minmax(0,1fr)] items-end gap-2 sm:gap-3">
            <label className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">Width ({unit.toUpperCase()})
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={width} disabled={loadingFiles} onChange={e => updateDimension('width', e.target.value)} className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-2 font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </label>
            <button type="button" disabled={loadingFiles} onClick={() => setKeepRatio(value => !value)} aria-label={keepRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'} aria-pressed={keepRatio} title={keepRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'} className={`mb-0.5 flex h-9 w-9 items-center justify-center rounded-full border transition ${keepRatio ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-300 bg-white text-slate-500 hover:border-blue-400'}`}>
              {keepRatio ? <Lock size={16} /> : <Unlock size={16} />}
            </button>
            <label className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">Height ({unit.toUpperCase()})
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={height} disabled={loadingFiles} onChange={e => updateDimension('height', e.target.value)} className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-2 font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </label>
          </div>

          <label className="block max-w-[180px] space-y-1.5 text-sm font-semibold text-slate-700">Resolution
            <span className="relative block">
              <input type="number" min="1" max="2400" value={dpi} disabled={loadingFiles} onChange={e => changeDpi(e.target.value)} className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 pr-14 font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500">DPI</span>
            </span>
          </label>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <label className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">Format
              <select value={format} disabled={loadingFiles} onChange={e => { setFormatTouched(true); setFormat(e.target.value); }} className="w-28 max-w-full rounded-md border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500">
                <option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option>              </select>
            </label>
<label className="block w-full max-w-full space-y-1.5 text-sm font-semibold text-slate-700 sm:max-w-[220px]">Target File Size
            <span className="flex gap-2">
              <input type="number" min="0.001" step="any" value={targetSize} placeholder="e.g. 100" disabled={loadingFiles} onChange={e => setTargetSize(e.target.value)} className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500" />
              <select aria-label="Target file size unit" value={targetSizeUnit} disabled={loadingFiles} onChange={e => setTargetSizeUnit(e.target.value as 'KB' | 'MB')} className="w-20 shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500"><option value="KB">KB</option><option value="MB">MB</option></select>
            </span>
          </label>
          </div>
          {format === 'image/png' && <p id="photosize-png-target-size-note" className="text-xs leading-5 text-slate-600">PNG remains lossless; dimensions may be resized up or down to approach your selected target size.</p>}

          {unit !== 'px' && <p className="text-xs leading-5 text-slate-500">CM and inch values are converted to pixels using the selected DPI. Example: 1 inch = {safeDpi} pixels at {safeDpi} DPI. Maximum output dimension: 12,000 px and maximum output area: 40 megapixels. Bulk batches are limited to 50 megapixels total. DPI metadata is not embedded in exported files.</p>}
        </section>
      )}
      {crop && (
        <div className="photosize-settings-panel space-y-3 rounded-2xl border border-[#B7D4F5] bg-[#DCEBFF] p-4 shadow-sm">
          <div className="grid grid-cols-2 gap-3">
            <label className="inline-flex w-fit max-w-full flex-col space-y-1 text-sm font-medium text-slate-700">Measurement Unit
              <select value={unit} disabled={loadingFiles} onChange={e => changeUnit(e.target.value as DimensionUnit)} className="w-36 max-w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2.5"><option value="px">Pixels (PX)</option><option value="cm">Centimetres (CM)</option><option value="in">Inches (IN)</option></select>
            </label>
            <label className="max-w-[180px] space-y-1 text-sm font-medium text-slate-700">Resolution (DPI)
              <input type="number" min="1" max="2400" value={dpi} disabled={loadingFiles} onChange={e => changeDpi(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />            </label>
          </div>
          <div className="grid max-w-sm grid-cols-2 gap-3">
            <label className="space-y-1 text-sm font-medium text-slate-700">Width ({unit.toUpperCase()})
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={width} disabled={loadingFiles} onChange={e => updateDimension('width', e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
            </label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Height ({unit.toUpperCase()})
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={height} disabled={loadingFiles} onChange={e => updateDimension('height', e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2" />
            </label>
          </div>
          <button type="button" disabled={loadingFiles} onClick={() => setKeepRatio(value => !value)} aria-pressed={keepRatio} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-[#1E40AF] disabled:opacity-50">{keepRatio ? 'Aspect ratio: Preserve' : 'Aspect ratio: Stretch'}</button>
          
<label className="block w-full max-w-full space-y-1.5 text-sm font-semibold text-slate-700 sm:max-w-[220px]">Target File Size
            <span className="flex gap-2">
              <input type="number" min="0.001" step="any" value={targetSize} placeholder="e.g. 100" disabled={loadingFiles} onChange={e => setTargetSize(e.target.value)} className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500" />
              <select aria-label="Target file size unit" value={targetSizeUnit} disabled={loadingFiles} onChange={e => setTargetSizeUnit(e.target.value as 'KB' | 'MB')} className="w-20 shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500"><option value="KB">KB</option><option value="MB">MB</option></select>
            </span>
          </label>
        </div>
      )}
      {(toolId === 'image-compressor' || convert) && (
        <div className="photosize-settings-panel grid grid-cols-1 gap-3 rounded-2xl border border-[#B7D4F5] bg-[#DCEBFF] p-4 shadow-sm sm:grid-cols-2">
          <label className="inline-flex w-fit flex-col space-y-1 text-sm font-medium text-slate-700">Output format<select value={format} disabled={loadingFiles} onChange={e => { setFormatTouched(true); setFormat(e.target.value); }} className="w-28 max-w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2.5"><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
<label className="space-y-1 text-sm font-medium text-slate-700">Target File Size
            <span className="flex gap-2">
              <input type="number" min="0.001" step="any" value={targetSize} placeholder="e.g. 100" disabled={loadingFiles} onChange={e => setTargetSize(e.target.value)} className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500" />
              <select aria-label="Target file size unit" value={targetSizeUnit} disabled={loadingFiles} onChange={e => setTargetSizeUnit(e.target.value as 'KB' | 'MB')} className="w-20 shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500"><option value="KB">KB</option><option value="MB">MB</option></select>
            </span>
          </label>
        </div>
      )}
          {((crop && images[0] && inferFileMime(images[0].file) === 'image/png') || ((toolId === 'image-compressor' || convert) && format === 'image/png')) && <p className="text-xs leading-5 text-slate-600">PNG is lossless; the quality setting does not reduce PNG file size. Dimensions may change to approach the selected target.</p>}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" disabled={busy || loadingFiles || !images.length} onClick={run} className="min-h-12 rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Processing…' : loadingFiles ? 'Loading images…' : labels[toolId] || 'Process image'}</button>
        {busy && (
          <button type="button" onClick={() => { cancelRequestedRef.current = true; setProgress('Cancelling…'); }} className="min-h-12 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-rose-300 hover:text-rose-600">Cancel</button>
        )}
      </div>
      {(progress || message) && <p role="status" aria-live="polite" className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">{progress || message}</p>}
      <p className="text-xs leading-5 text-slate-500">Processing happens locally in your browser. Keep your original files. PNG export is lossless; PNG and WebP can preserve transparency, while JPG uses a white background. JPG and WebP exports use lossy encoding and may reduce visual detail. Target-size matching is best-effort for JPG, WebP and PNG; dimensions may be resized up or down, within browser safety limits. Where CM/inch units are available, DPI converts physical dimensions to pixels; exported DPI metadata is not written.</p>
    </div>
  );
}