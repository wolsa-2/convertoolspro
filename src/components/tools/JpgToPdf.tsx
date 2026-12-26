import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Upload, Trash2, FileImage, Download, MoveUp, MoveDown, ImagePlus } from 'lucide-react';

const MAX_JPG_FILE_BYTES = 25 * 1024 * 1024;
const MAX_JPG_TOTAL_BYTES = 100 * 1024 * 1024;
const MAX_JPG_IMAGE_PIXELS = 40_000_000;
const MAX_JPG_TOTAL_PIXELS = 60_000_000;
const MAX_JPG_COUNT = 100;

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  name: string;
  size: string;
  width: number;
  height: number;
}

export default function JpgToPdf() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [message, setMessage] = useState('');
  const [targetSize, setTargetSize] = useState('');
  const [targetSizeUnit, setTargetSizeUnit] = useState<'KB' | 'MB'>('KB');
  const [progress, setProgress] = useState('');
  const previewUrlsRef = useRef<Set<string>>(new Set());
  const totalImageBytesRef = useRef(0);
  const conversionLockRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => () => {
    previewUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    previewUrlsRef.current.clear();
  }, []);

  const handleFiles = async (files: FileList | null) => {
    if (!files || isConverting || isLoadingFiles) return;
    const remainingSlots = Math.max(0, MAX_JPG_COUNT - images.length);
    if (!remainingSlots) { setMessage('This PDF already contains the maximum of 100 images.'); return; }
    const selectedFiles = Array.from(files).slice(0, remainingSlots);
    if (files.length > remainingSlots) setMessage('A maximum of 100 images can be added to one PDF. Extra files were skipped.');
    const validFiles = selectedFiles.filter(file => {
      const validMime = file.type === 'image/jpeg' || file.type === 'image/jpg';
      const validExtension = /\.jpe?g$/i.test(file.name);
      return (validMime || (!file.type && validExtension)) && file.size > 0 && file.size <= MAX_JPG_FILE_BYTES;
    });
    if (validFiles.length !== selectedFiles.length) {
      setMessage('Only valid JPG/JPEG images up to 25 MB each are accepted. Unsupported or oversized files were skipped.');
    }
    let acceptedBytes = totalImageBytesRef.current;
    const acceptedFiles: File[] = [];
    for (const file of validFiles) {
      if (acceptedBytes + file.size > MAX_JPG_TOTAL_BYTES) continue;
      acceptedFiles.push(file);
      acceptedBytes += file.size;
    }
    if (acceptedFiles.length !== validFiles.length) {
      setMessage('The total selected JPG size cannot exceed 100 MB. Some images were skipped.');
    }
    if (!acceptedFiles.length) {
      if (!selectedFiles.length) setMessage('Choose JPG images to get started.');
      else if (!validFiles.length) setMessage('No supported JPG images were selected.');
      return;
    }

    const createdPreviewUrls: string[] = [];
    setIsLoadingFiles(true);
    try {
      setProgress('Checking image dimensions…');
      let totalPixels = images.reduce((total, image) => total + image.width * image.height, 0);
      const loadedImages: ImageFile[] = [];
      for (const file of acceptedFiles) {
        const bitmap = await createImageBitmap(file);
        // Read dimensions before close(); a closed ImageBitmap reports width and height as 0.
        const width = bitmap.width;
        const height = bitmap.height;
        const pixels = width * height;
        bitmap.close();
        if (!pixels || pixels > MAX_JPG_IMAGE_PIXELS) {
          throw new Error(file.name + ' exceeds the 40-megapixel per-image limit.');
        }
        totalPixels += pixels;
        if (totalPixels > MAX_JPG_TOTAL_PIXELS) {
          throw new Error('This selection exceeds the 60-megapixel total processing limit. Please choose a smaller batch.');
        }
        const preview = URL.createObjectURL(file);
        createdPreviewUrls.push(preview);
        previewUrlsRef.current.add(preview);
        loadedImages.push({
          id: `${file.name}-${file.lastModified}-${crypto.randomUUID?.() || Date.now().toString(36)}`,
          file,
          preview,
          name: file.name,
          size: (file.size / 1024).toFixed(2) + ' KB',
          width,
          height,
        });
      }
      totalImageBytesRef.current = acceptedBytes;
      setImages(prev => [...prev, ...loadedImages]);
      setMessage(loadedImages.length + ' JPG image(s) added. You can reorder or remove them before conversion.');
    } catch (error) {
      createdPreviewUrls.forEach(url => {
        URL.revokeObjectURL(url);
        previewUrlsRef.current.delete(url);
      });
      setMessage(error instanceof Error ? error.message : 'One or more images could not be read.');
    } finally {
      setProgress('');
      setIsLoadingFiles(false);
    }
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isConverting || isLoadingFiles) return;
    handleFiles(e.dataTransfer.files);
  }, [isConverting, isLoadingFiles, images.length]);

  const removeImage = (id: string) => {
    const image = images.find(img => img.id === id);
    if (image) {
      URL.revokeObjectURL(image.preview);
      previewUrlsRef.current.delete(image.preview);
      totalImageBytesRef.current = Math.max(0, totalImageBytesRef.current - image.file.size);
    }
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const clearAll = () => {
    if (isConverting) return;
    images.forEach(image => {
      URL.revokeObjectURL(image.preview);
      previewUrlsRef.current.delete(image.preview);
    });
    setImages([]);
    totalImageBytesRef.current = 0;
    setMessage('All selected images cleared.');
    setProgress('');
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    const newImages = [...images];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < newImages.length) {
      [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
      setImages(newImages);
    }
  };

  const convertToPdf = async () => {
    if (images.length === 0 || isLoadingFiles || conversionLockRef.current) return;
    const requestedBytes = Number(targetSize) > 0
      ? Number(targetSize) * (targetSizeUnit === 'MB' ? 1024 * 1024 : 1024)
      : 0;
    conversionLockRef.current = true;
    setIsConverting(true);
    setMessage('');
    setProgress('Preparing PDF…');

    try {
      const { jsPDF } = await import('jspdf');
      const buildPdf = async (quality: number) => {
        let pdf: InstanceType<typeof jsPDF> | null = null;
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          setProgress('Optimizing PDF · image ' + (i + 1) + ' of ' + images.length + '…');
          const tempImg = new Image();
          await new Promise<void>((resolve, reject) => {
            const release = () => {
              tempImg.onload = null;
              tempImg.onerror = null;
              tempImg.removeAttribute('src');
            };
            tempImg.onload = () => {
              try {
                const maxSide = 2400;
                const scale = Math.min(1, maxSide / Math.max(tempImg.naturalWidth, tempImg.naturalHeight));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(tempImg.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(tempImg.naturalHeight * scale));
                const context = canvas.getContext('2d');
                if (!context) throw new Error('Canvas is not available in this browser.');
                context.fillStyle = '#ffffff';
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
                const jpegData = canvas.toDataURL('image/jpeg', quality);
                const orientation = canvas.width >= canvas.height ? 'landscape' : 'portrait';
                if (!pdf) pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4', compress: true });
                else pdf.addPage('a4', orientation);
                const props = pdf.getImageProperties(jpegData);
                const pageWidth = pdf.internal.pageSize.getWidth();
                const pageHeight = pdf.internal.pageSize.getHeight();
                const fit = Math.min(pageWidth / props.width, pageHeight / props.height);
                const drawWidth = props.width * fit;
                const drawHeight = props.height * fit;
                pdf.addImage(jpegData, 'JPEG', (pageWidth - drawWidth) / 2, (pageHeight - drawHeight) / 2, drawWidth, drawHeight, undefined, 'FAST');
                release();
                resolve();
              } catch (error) {
                release();
                reject(error);
              }
            };
            tempImg.onerror = () => {
              release();
              reject(new Error('Could not decode ' + img.name + '. Please choose a valid JPG image.'));
            };
            tempImg.src = img.preview;
          });
        }
        if (!pdf) throw new Error('No PDF pages could be created.');
        return pdf.output('blob') as Blob;
      };

      let resultBlob: Blob;
      if (requestedBytes > 0) {
        let low = 0.12;
        let high = 0.95;
        let bestUnder: Blob | null = null;
        let smallest: Blob | null = null;
        for (let attempt = 0; attempt < 7; attempt++) {
          const quality = (low + high) / 2;
          const candidate = await buildPdf(quality);
          if (!smallest || candidate.size < smallest.size) smallest = candidate;
          if (candidate.size <= requestedBytes) {
            bestUnder = candidate;
            low = quality;
          } else {
            high = quality;
          }
        }
        resultBlob = bestUnder || smallest || await buildPdf(0.12);
      } else {
        resultBlob = await buildPdf(0.9);
      }

      const url = URL.createObjectURL(resultBlob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'converted-images.pdf';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      const actual = (resultBlob.size / 1024).toFixed(1) + ' KB';
      const targetStatus = requestedBytes > 0
        ? resultBlob.size <= requestedBytes
          ? ' Target size reached or under the requested size.'
          : ' The smallest PDF result is still larger than your target. Try a larger target or fewer/smaller images.'
        : '';
      setMessage(images.length + ' page(s) converted. PDF size: ' + actual + '.' + targetStatus);
    } catch (error) {
      console.error('PDF conversion failed:', error);
      setMessage(error instanceof Error ? error.message : 'Failed to convert images to PDF. Please try again.');
    } finally {
      conversionLockRef.current = false;
      setIsConverting(false);
      setProgress('');
    }
  };

  return (
    <div className="space-y-8">
      <div
        role="button"
        tabIndex={0}
        aria-disabled={isConverting || isLoadingFiles}
        onClick={(e) => { if ((e.target as HTMLElement).closest('label, input, button, a')) return; if (!isConverting && !isLoadingFiles) fileInputRef.current?.click(); }}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !isConverting && !isLoadingFiles) { e.preventDefault(); fileInputRef.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); if (!isConverting && !isLoadingFiles) setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center py-6 sm:py-12 px-4 bg-slate-50 rounded-3xl border-2 border-dashed transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 ${
          isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'
        }`}
      >
        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mb-4">
          <Upload size={32} />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Upload JPG Images</h2>
        <p className="text-slate-500 mt-1 mb-3 text-sm text-center">
          Drag and drop multiple JPG files here, or click to select. Maximum 25 MB per file, 100 MB total, 40 megapixels per image and 60 megapixels per PDF.
        </p>
        <label className="photosize-select-image-control px-6 py-3 border border-slate-200 bg-slate-100 text-blue-700 rounded-xl font-bold shadow-sm hover:border-blue-300 hover:bg-blue-100 transition-all cursor-pointer flex items-center gap-2">
          <ImagePlus size={18} className="text-blue-600" />
          Select Images
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/jpeg,.jpg,.jpeg"
            multiple
            disabled={isConverting || isLoadingFiles}
            onChange={(e) => { void handleFiles(e.target.files); e.currentTarget.value = ''; }}
          />
        </label>
      </div>

      {(progress || message) && <p role="status" aria-live="polite" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">{progress || message}</p>}

      <div className="photosize-settings-panel max-w-md rounded-2xl border border-[#B7D4F5] bg-[#DCEBFF] p-4 shadow-sm">
        <label className="block space-y-1.5 text-sm font-semibold text-slate-700">Target PDF Size
          <span className="flex gap-2">
            <input type="number" min="1" step="any" value={targetSize} placeholder="e.g. 500" disabled={isConverting || isLoadingFiles} onChange={e => setTargetSize(e.target.value)} className="w-full min-w-0 rounded-lg border border-slate-300 bg-white p-3 font-normal" />
            <select aria-label="Target PDF size unit" value={targetSizeUnit} disabled={isConverting || isLoadingFiles} onChange={e => setTargetSizeUnit(e.target.value as 'KB' | 'MB')} className="w-20 shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2.5 font-normal"><option value="KB">KB</option><option value="MB">MB</option></select>
          </span>
        </label>
        <p className="mt-2 text-xs leading-5 text-slate-500">PDF size is approximate. Images may be downsampled and JPEG-compressed in your browser to approach the target.</p>
      </div>

      {images.length > 0 && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <FileImage size={20} className="text-indigo-600" />
              Selected Images ({images.length})
            </h4>
            <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={clearAll} disabled={isConverting || isLoadingFiles} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600 disabled:opacity-50">Clear all</button>
            <button
              onClick={convertToPdf}
              disabled={isConverting || isLoadingFiles}
              className={`px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-500 transition-all flex items-center gap-2 ${
                isConverting ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Download size={18} />
              {isConverting ? 'Converting...' : isLoadingFiles ? 'Loading images…' : 'Convert to PDF'}
            </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((img, index) => (
              <div
                key={img.id}
                className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-50 mb-4 relative">
                  <img src={img.preview} alt={img.name} className="w-full h-full object-contain" />
                  <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => moveImage(index, 'up')}
                      disabled={isConverting || isLoadingFiles || index === 0}
                      className="p-2 bg-white/20 hover:bg-white/40 rounded-lg text-white disabled:opacity-30"
                      aria-label={`Move ${img.name} up`} title="Move Up"
                    >
                      <MoveUp size={18} />
                    </button>
                    <button
                      onClick={() => moveImage(index, 'down')}
                      disabled={isConverting || isLoadingFiles || index === images.length - 1}
                      className="p-2 bg-white/20 hover:bg-white/40 rounded-lg text-white disabled:opacity-30"
                      aria-label={`Move ${img.name} down`} title="Move Down"
                    >
                      <MoveDown size={18} />
                    </button>
                    <button
                      onClick={() => removeImage(img.id)}
                      disabled={isConverting || isLoadingFiles}
                      className="p-2 bg-rose-500/80 hover:bg-rose-500 rounded-lg text-white disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label={`Remove ${img.name}`} title="Remove"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 text-white text-[10px] font-bold rounded-md">
                    #{index + 1}
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate" title={img.name}>{img.name}</p>
                  <p className="text-xs text-slate-400">{img.width.toLocaleString()} × {img.height.toLocaleString()} px · {img.size}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
