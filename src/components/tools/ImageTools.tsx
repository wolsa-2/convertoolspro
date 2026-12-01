import React, { useMemo, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

type Props = { toolId: string };
type LoadedImage = { file: File; url: string; width: number; height: number };
type DimensionUnit = 'px' | 'cm' | 'in';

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
  const [quality, setQuality] = useState(0.82);
  const [format, setFormat] = useState('image/webp');
  const [background, setBackground] = useState<'transparent' | 'white' | 'black'>('white');
  const [keepRatio, setKeepRatio] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const accept = useMemo(() => 'image/jpeg,image/png,image/webp', []);
  const safeDpi = Math.max(1, Math.min(2400, Number(dpi) || 300));

  const changeUnit = (nextUnit: DimensionUnit) => {
    const widthPx = toPixels(Number(width) || 1, unit, safeDpi);
    const heightPx = toPixels(Number(height) || 1, unit, safeDpi);
    setUnit(nextUnit);
    setWidth(displayDimension(widthPx, nextUnit, safeDpi));
    setHeight(displayDimension(heightPx, nextUnit, safeDpi));
  };

  const changeDpi = (nextDpi: string) => {
    const parsed = Math.max(1, Math.min(2400, Number(nextDpi) || 300));
    const widthPx = toPixels(Number(width) || 1, unit, safeDpi);
    const heightPx = toPixels(Number(height) || 1, unit, safeDpi);
    setDpi(nextDpi);
    if (unit !== 'px') {
      setWidth(displayDimension(widthPx, unit, parsed));
      setHeight(displayDimension(heightPx, unit, parsed));
    }
  };

  const updateDimension = (dimension: 'width' | 'height', value: string) => {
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

  const loadFiles = (files: FileList | null) => {
    if (!files) return;
    const chosen = Array.from(files).filter(file => file.type.startsWith('image/'));
    Promise.all(chosen.map(file => new Promise<LoadedImage>((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ file, url, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read one of the selected images.')); };
      img.src = url;
    }))).then(next => {
      setImages(prev => {
        prev.forEach(item => URL.revokeObjectURL(item.url));
        return next;
      });
      if (next[0]) {
        setWidth(displayDimension(next[0].width, unit, safeDpi));
        setHeight(displayDimension(next[0].height, unit, safeDpi));
      }
      setMessage(next.length ? next.length + ' image(s) ready.' : 'Please select a supported image.');
    }).catch(() => setMessage('One or more images could not be opened.'));
  };

  const processImage = (item: LoadedImage): Promise<Blob> => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const mime = (convert || toolId === 'image-compressor' || resize) ? format : item.file.type;
      const targetW = Math.max(1, Math.min(12000, Math.round(toPixels(Number(width) || image.naturalWidth, unit, safeDpi))));
      const targetH = Math.max(1, Math.min(12000, Math.round(toPixels(Number(height) || image.naturalHeight, unit, safeDpi))));
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas is not available in this browser.'));
      if (crop) {
        const ratio = targetW / targetH;
        let sx = 0, sy = 0, sw = image.naturalWidth, sh = image.naturalHeight;
        if (sw / sh > ratio) { sw = sh * ratio; sx = (image.naturalWidth - sw) / 2; }
        else { sh = sw / ratio; sy = (image.naturalHeight - sh) / 2; }
        canvas.width = targetW; canvas.height = targetH;
        if (mime === 'image/jpeg' || background !== 'transparent') { ctx.fillStyle = background === 'black' ? '#000000' : '#ffffff'; ctx.fillRect(0, 0, targetW, targetH); }
        ctx.drawImage(image, sx, sy, sw, sh, 0, 0, targetW, targetH);
      } else {
        let outW = targetW, outH = targetH;
        if (keepRatio && resize) {
          const scale = Math.min(targetW / image.naturalWidth, targetH / image.naturalHeight);
          outW = Math.max(1, Math.round(image.naturalWidth * scale));
          outH = Math.max(1, Math.round(image.naturalHeight * scale));
        }
        canvas.width = outW; canvas.height = outH;
        if (mime === 'image/jpeg' || background !== 'transparent') { ctx.fillStyle = background === 'black' ? '#000000' : '#ffffff'; ctx.fillRect(0, 0, outW, outH); }
        ctx.drawImage(image, 0, 0, outW, outH);
      }
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image export failed.')), mime, quality);
    };
    image.onerror = () => reject(new Error('Could not process image.'));
    image.src = item.url;
  });

  const run = async () => {
    if (!images.length) { setMessage('Choose an image first.'); return; }
    setBusy(true); setMessage('');
    try {
      for (let i = 0; i < images.length; i++) {
        const blob = await processImage(images[i]);
        const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
        const name = images[i].file.name.replace(/\\.[^.]+$/, '');
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name + (bulk ? '-resized' : '-photosize') + '.' + ext;
        document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      }
      setMessage('Done. Your processed file(s) have been downloaded.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); loadFiles(e.dataTransfer.files); }} className="flex min-h-[230px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/60 p-6 text-center transition-colors hover:border-blue-500 hover:bg-blue-50 sm:min-h-[270px] sm:p-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
          <Upload size={28} />
        </div>
        <h2 className="text-lg font-bold text-slate-900">{bulk ? 'Upload images to resize' : 'Upload an image to get started'}</h2>
        <p className="mt-1 text-sm text-slate-600">Drag files here or choose them from your device</p>
        <label className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700">
          <ImageIcon size={18} />
          {bulk ? 'Choose images' : 'Choose image'}
          <input type="file" accept={accept} multiple={bulk} onChange={e => { loadFiles(e.target.files); e.currentTarget.value = ''; }} className="sr-only" />
        </label>
        <p className="mt-4 text-xs text-slate-500">JPG, PNG and WebP · Processed privately in your browser</p>
      </div>
      {images.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Selected image preview">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <div>
              <p className="font-semibold text-slate-900">{images.length} image{images.length === 1 ? '' : 's'} selected</p>
              <p className="text-xs text-slate-500">{images[0].width.toLocaleString()} × {images[0].height.toLocaleString()} px · {images[0].file.name}</p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Preview</span>
          </div>
          <div className="flex min-h-[260px] items-center justify-center bg-slate-100 p-4 sm:min-h-[360px] sm:p-6">
            <img src={images[0].url} alt={images[0].file.name} className="max-h-[420px] w-full rounded-lg object-contain" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto border-t border-slate-100 p-3">
              {images.slice(1).map((image, index) => (
                <div key={image.url} className="w-20 shrink-0 text-center">
                  <img src={image.url} alt={image.file.name} className="h-16 w-full rounded-lg bg-slate-100 object-contain" />
                  <p className="mt-1 truncate text-[10px] text-slate-500">{image.file.name}</p>
                  <span className="text-[10px] text-slate-400">Image {index + 2}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {(resize || crop) && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-sm font-medium text-slate-700">Measurement unit
              <select value={unit} onChange={e => changeUnit(e.target.value as DimensionUnit)} className="w-full rounded-lg border border-slate-300 bg-white p-3">
                <option value="px">Pixels (PX)</option>
                <option value="cm">Centimetres (CM)</option>
                <option value="in">Inches (IN)</option>
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Resolution (DPI)
              <input type="number" min="1" max="2400" value={dpi} onChange={e => changeDpi(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-sm font-medium text-slate-700">Width ({unit.toUpperCase()})
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={width} onChange={e => updateDimension('width', e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" />
            </label>
            <label className="space-y-1 text-sm font-medium text-slate-700">Height ({unit.toUpperCase()})
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={height} onChange={e => updateDimension('height', e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" />
            </label>
          </div>
          {resize && <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={keepRatio} onChange={e => setKeepRatio(e.target.checked)} /> Keep aspect ratio</label>}
          {unit !== 'px' && <p className="text-xs leading-5 text-slate-500">Physical dimensions are converted to pixels using the selected DPI. Example: 1 inch = {safeDpi} pixels at {safeDpi} DPI. Maximum output dimension: 12,000 px.</p>}
          {crop && <p className="text-xs text-slate-500">The crop is centred and uses the width/height ratio entered above.</p>}
        </div>
      )}
      {(toolId === 'image-compressor' || convert || resize) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-medium text-slate-700">Output format<select value={format} onChange={e => setFormat(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-3"><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
          <label className="space-y-1 text-sm font-medium text-slate-700">Quality: {Math.round(quality * 100)}%<input type="range" min="0.2" max="1" step="0.05" value={quality} onChange={e => setQuality(Number(e.target.value))} className="w-full" /></label>
          {resize && <label className="space-y-1 text-sm font-medium text-slate-700">Background for transparent areas<select value={background} onChange={e => setBackground(e.target.value as 'transparent' | 'white' | 'black')} className="w-full rounded-lg border border-slate-300 bg-white p-3"><option value="white">White</option><option value="black">Black</option><option value="transparent">Transparent (PNG/WebP)</option></select></label>}
        </div>
      )}
      <button type="button" disabled={busy || !images.length} onClick={run} className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Processing…' : labels[toolId] || 'Process image'}</button>
      {message && <p role="status" className="text-sm text-slate-600">{message}</p>}
      <p className="text-xs leading-5 text-slate-500">Processing happens locally in your browser. Keep your original files. PNG export is lossless; JPG and WebP quality settings may reduce visual detail. DPI is used to convert CM/inch dimensions into pixels; exported DPI metadata is not currently written.</p>
    </div>
  );
}
