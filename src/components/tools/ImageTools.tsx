import React, { useMemo, useState } from 'react';

type Props = { toolId: string };
type LoadedImage = { file: File; url: string; width: number; height: number };

const labels: Record<string, string> = {
  'image-compressor': 'Compress image',
  'image-resizer': 'Resize image',
  'image-cropper': 'Crop image',
  'image-converter': 'Convert image',
  'bulk-image-resizer': 'Resize images',
};

export default function ImageTools({ toolId }: Props) {
  const bulk = toolId === 'bulk-image-resizer';
  const crop = toolId === 'image-cropper';
  const resize = toolId === 'image-resizer' || bulk;
  const convert = toolId === 'image-converter';
  const [images, setImages] = useState<LoadedImage[]>([]);
  const [width, setWidth] = useState('1200');
  const [height, setHeight] = useState('1200');
  const [quality, setQuality] = useState(0.82);
  const [format, setFormat] = useState('image/webp');
  const [keepRatio, setKeepRatio] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const accept = useMemo(() => 'image/jpeg,image/png,image/webp', []);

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
        setWidth(String(next[0].width));
        setHeight(String(next[0].height));
      }
      setMessage(next.length ? next.length + ' image(s) ready.' : 'Please select a supported image.');
    }).catch(() => setMessage('One or more images could not be opened.'));
  };

  const processImage = (item: LoadedImage): Promise<Blob> => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const mime = (convert || toolId === 'image-compressor') ? format : item.file.type;
      const targetW = Math.max(1, Math.min(12000, Number(width) || image.naturalWidth));
      const targetH = Math.max(1, Math.min(12000, Number(height) || image.naturalHeight));
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas is not available in this browser.'));
      if (crop) {
        const ratio = targetW / targetH;
        let sx = 0, sy = 0, sw = image.naturalWidth, sh = image.naturalHeight;
        if (sw / sh > ratio) { sw = sh * ratio; sx = (image.naturalWidth - sw) / 2; }
        else { sh = sw / ratio; sy = (image.naturalHeight - sh) / 2; }
        canvas.width = targetW; canvas.height = targetH;
        if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, targetW, targetH); }
        ctx.drawImage(image, sx, sy, sw, sh, 0, 0, targetW, targetH);
      } else {
        let outW = targetW, outH = targetH;
        if (keepRatio && resize) {
          const scale = Math.min(targetW / image.naturalWidth, targetH / image.naturalHeight);
          outW = Math.max(1, Math.round(image.naturalWidth * scale));
          outH = Math.max(1, Math.round(image.naturalHeight * scale));
        }
        canvas.width = outW; canvas.height = outH;
        if (mime === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, outW, outH); }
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
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <input type="file" accept={accept} multiple={bulk} onChange={e => loadFiles(e.target.files)} className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-700" />
        <p className="mt-2 text-xs text-slate-500">JPG, PNG and WebP. Files are processed in your browser.</p>
      </div>
      {images.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
          <img src={images[0].url} alt="Selected preview" className="h-20 w-20 rounded-lg object-contain bg-slate-100" />
          <div className="text-sm"><p className="font-semibold text-slate-800">{images.length} image(s) selected</p><p className="text-slate-500">{images[0].width} × {images[0].height}px</p></div>
        </div>
      )}
      {(resize || crop) && (
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 text-sm font-medium text-slate-700">Width (px)<input type="number" min="1" max="12000" value={width} onChange={e => setWidth(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" /></label>
          <label className="space-y-1 text-sm font-medium text-slate-700">Height (px)<input type="number" min="1" max="12000" value={height} onChange={e => setHeight(e.target.value)} className="w-full rounded-lg border border-slate-300 p-3" /></label>
          {resize && <label className="col-span-2 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={keepRatio} onChange={e => setKeepRatio(e.target.checked)} /> Keep aspect ratio (fit within dimensions)</label>}
          {crop && <p className="col-span-2 text-xs text-slate-500">The crop is centred and uses the width/height ratio entered above.</p>}
        </div>
      )}
      {(toolId === 'image-compressor' || convert) && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-medium text-slate-700">Output format<select value={format} onChange={e => setFormat(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-3"><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
          <label className="space-y-1 text-sm font-medium text-slate-700">Quality: {Math.round(quality * 100)}%<input type="range" min="0.2" max="1" step="0.05" value={quality} onChange={e => setQuality(Number(e.target.value))} className="w-full" /></label>
        </div>
      )}
      <button type="button" disabled={busy || !images.length} onClick={run} className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">{busy ? 'Processing…' : labels[toolId] || 'Process image'}</button>
      {message && <p role="status" className="text-sm text-slate-600">{message}</p>}
      <p className="text-xs leading-5 text-slate-500">Processing happens locally in your browser. Keep your original files. PNG export is lossless; JPG and WebP quality settings may reduce visual detail.</p>
    </div>
  );
}
