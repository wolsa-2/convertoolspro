import React, { useMemo, useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Lock, Unlock } from 'lucide-react';

type Props = { toolId: string };
type LoadedImage = { file: File; url: string; width: number; height: number };
type DimensionUnit = 'px' | 'cm' | 'in';
type CropRect = { x: number; y: number; w: number; h: number };
type CropDrag = { mode: 'move' | 'draw' | 'resize'; handle?: string; startX: number; startY: number; startRect: CropRect };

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
  const [quality, setQuality] = useState(0.9);
  const [format, setFormat] = useState('image/jpeg');
  const [background, setBackground] = useState<'transparent' | 'white' | 'black'>('white');
  const [keepRatio, setKeepRatio] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [cropRect, setCropRect] = useState<CropRect>({ x: 10, y: 10, w: 80, h: 80 });
  const cropDrag = useRef<CropDrag | null>(null);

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

  const cropPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!images[0]) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-crop-handle]')?.dataset.cropHandle;
    const inside = x >= cropRect.x && x <= cropRect.x + cropRect.w && y >= cropRect.y && y <= cropRect.y + cropRect.h;
    cropDrag.current = {
      mode: handle ? 'resize' : inside ? 'move' : 'draw',
      handle,
      startX: x,
      startY: y,
      startRect: cropRect,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!handle && !inside) setCropRect({ x, y, w: 0.1, h: 0.1 });
    event.preventDefault();
  };

  const cropPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = cropDrag.current;
    if (!drag) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    const dx = x - drag.startX;
    const dy = y - drag.startY;
    const r = drag.startRect;
    if (drag.mode === 'move') {
      setCropRect({ ...r, x: Math.max(0, Math.min(100 - r.w, r.x + dx)), y: Math.max(0, Math.min(100 - r.h, r.y + dy)) });
      return;
    }
    if (drag.mode === 'draw') {
      const left = Math.min(drag.startX, x), top = Math.min(drag.startY, y);
      setCropRect({ x: left, y: top, w: Math.max(0.1, Math.abs(dx)), h: Math.max(0.1, Math.abs(dy)) });
      return;
    }
    let left = r.x, top = r.y, right = r.x + r.w, bottom = r.y + r.h;
    if (drag.handle?.includes('w')) left = Math.max(0, Math.min(right - 2, r.x + dx));
    if (drag.handle?.includes('e')) right = Math.min(100, Math.max(left + 2, r.x + r.w + dx));
    if (drag.handle?.includes('n')) top = Math.max(0, Math.min(bottom - 2, r.y + dy));
    if (drag.handle?.includes('s')) bottom = Math.min(100, Math.max(top + 2, r.y + r.h + dy));
    setCropRect({ x: left, y: top, w: right - left, h: bottom - top });
  };

  const cropPointerUp = () => { cropDrag.current = null; };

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
        const sx = image.naturalWidth * (cropRect.x / 100);
        const sy = image.naturalHeight * (cropRect.y / 100);
        const sw = image.naturalWidth * (cropRect.w / 100);
        const sh = image.naturalHeight * (cropRect.h / 100);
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
            {crop ? (
              <div className="w-full">
                <div
                  className="relative mx-auto w-fit max-w-full select-none overflow-visible touch-none"
                  style={{ maxHeight: 420 }}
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
                    className="pointer-events-none block max-h-[420px] max-w-full rounded-lg object-contain"
                  />
                  <div
                    className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.48)]"
                    style={{ left: cropRect.x + '%', top: cropRect.y + '%', width: cropRect.w + '%', height: cropRect.h + '%', cursor: 'move' }}
                    aria-label="Selected crop area. Drag inside to move; drag handles to resize."
                  >
                    {['nw','n','ne','e','se','s','sw','w'].map(handle => (
                      <span
                        key={handle}
                        data-crop-handle={handle}
                        className={`absolute z-10 block h-3.5 w-3.5 rounded-sm border-2 border-blue-600 bg-white shadow-sm sm:h-4 sm:w-4 ${handle.includes('n') ? '-top-2' : handle.includes('s') ? '-bottom-2' : 'top-1/2 -translate-y-1/2'} ${handle.includes('w') ? '-left-2' : handle.includes('e') ? '-right-2' : 'left-1/2 -translate-x-1/2'}`}
                        style={{ cursor: handle + '-resize' }}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>Drag inside to move · Drag handles to resize · Touch supported</span>
                  <button type="button" onClick={() => setCropRect({ x: 10, y: 10, w: 80, h: 80 })} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-blue-700 hover:bg-blue-50">Reset crop</button>
                </div>
              </div>
            ) : (
              <img src={images[0].url} alt={images[0].file.name} className="max-h-[420px] w-full rounded-lg object-contain" />
            )}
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
      {resize && (
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6" aria-label="Resize settings">
          <div className="border-t border-dashed border-slate-300 pt-4 text-center">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Choose new size and format</h2>
          </div>

          <label className="block space-y-1.5 text-sm font-semibold text-slate-700">
            Measurement Unit
            <select value={unit} onChange={e => changeUnit(e.target.value as DimensionUnit)} className="w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 font-normal text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
              <option value="px">Pixels (PX)</option>
              <option value="cm">Centimetres (CM)</option>
              <option value="in">Inches (IN)</option>
            </select>
          </label>

          <div className="grid grid-cols-[minmax(0,1fr)_38px_minmax(0,1fr)] items-end gap-2 sm:gap-3">
            <label className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">Width
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={width} onChange={e => updateDimension('width', e.target.value)} className="w-full min-w-0 rounded-md border border-slate-200 px-2.5 py-2.5 font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </label>
            <button type="button" onClick={() => setKeepRatio(value => !value)} aria-label={keepRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'} aria-pressed={keepRatio} title={keepRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'} className={`mb-0.5 flex h-9 w-9 items-center justify-center rounded-full border transition ${keepRatio ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-300 bg-white text-slate-500 hover:border-blue-400'}`}>
              {keepRatio ? <Lock size={16} /> : <Unlock size={16} />}
            </button>
            <label className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">Height
              <input type="number" min="0.01" step={unit === 'px' ? '1' : '0.01'} value={height} onChange={e => updateDimension('height', e.target.value)} className="w-full min-w-0 rounded-md border border-slate-200 px-2.5 py-2.5 font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </label>
          </div>

          <label className="block space-y-1.5 text-sm font-semibold text-slate-700">Resolution
            <span className="relative block">
              <input type="number" min="1" max="2400" value={dpi} onChange={e => changeDpi(e.target.value)} className="w-full rounded-md border border-slate-200 px-3 py-2.5 pr-14 font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">DPI</span>
            </span>
          </label>

          <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
            <label className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">Format
              <select value={format} onChange={e => setFormat(e.target.value)} className="w-full rounded-md border border-slate-200 bg-white px-2 py-2.5 text-sm font-normal text-slate-800 outline-none focus:border-blue-500">
                <option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option>
              </select>
            </label>
            <label className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">Quality
              <span className="relative block">
                <input type="number" min="1" max="100" value={Math.round(quality * 100)} onChange={e => setQuality(Math.max(0.01, Math.min(1, (Number(e.target.value) || 1) / 100)))} className="w-full rounded-md border border-slate-200 px-2 py-2.5 pr-7 text-sm font-normal text-slate-800 outline-none focus:border-blue-500" />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span>
              </span>
            </label>
            <div className="min-w-0 space-y-1.5 text-sm font-semibold text-slate-700">
              Background
              <div className="flex h-[42px] items-center gap-2">
                <button type="button" onClick={() => setBackground('white')} aria-label="White background" aria-pressed={background === 'white'} className={`h-7 w-7 rounded-full border-2 bg-white ${background === 'white' ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-300'}`} />
                <button type="button" onClick={() => setBackground('black')} aria-label="Black background" aria-pressed={background === 'black'} className={`h-7 w-7 rounded-full border-2 bg-black ${background === 'black' ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-300'}`} />
              </div>
              <button type="button" onClick={() => setBackground('transparent')} className={`text-xs font-medium ${background === 'transparent' ? 'text-blue-700' : 'text-slate-500 hover:text-blue-600'}`}>Transparent</button>
            </div>
          </div>

          {unit !== 'px' && <p className="text-xs leading-5 text-slate-500">CM and inch values are converted to pixels using the selected DPI. Example: 1 inch = {safeDpi} pixels at {safeDpi} DPI. Maximum output dimension: 12,000 px.</p>}
        </section>
      )}
      {crop && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-sm font-medium text-slate-700">Measurement unit
              <select value={unit} onChange={e => changeUnit(e.target.value as DimensionUnit)} className="w-full rounded-lg border border-slate-300 bg-white p-3"><option value="px">Pixels (PX)</option><option value="cm">Centimetres (CM)</option><option value="in">Inches (IN)</option></select>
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
          <p className="text-xs text-slate-500">Use your finger or mouse to draw and move the crop area. Drag the corner or edge handles to adjust it. Width and height below control the exported output size.</p>
        </div>
      )}
      {(toolId === 'image-compressor' || convert) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-medium text-slate-700">Output format<select value={format} onChange={e => setFormat(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-3"><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
          <label className="space-y-1 text-sm font-medium text-slate-700">Quality: {Math.round(quality * 100)}%<input type="range" min="0.2" max="1" step="0.05" value={quality} onChange={e => setQuality(Number(e.target.value))} className="w-full" /></label>
        </div>
      )}
      <button type="button" disabled={busy || !images.length} onClick={run} className="mx-auto block rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Processing…' : labels[toolId] || 'Process image'}</button>
      {message && <p role="status" className="text-sm text-slate-600">{message}</p>}
      <p className="text-xs leading-5 text-slate-500">Processing happens locally in your browser. Keep your original files. PNG export is lossless; JPG and WebP quality settings may reduce visual detail. DPI is used to convert CM/inch dimensions into pixels; exported DPI metadata is not currently written.</p>
    </div>
  );
}
