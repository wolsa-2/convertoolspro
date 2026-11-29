import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, Image as ImageIcon, LoaderCircle, RotateCcw, RotateCw, ShieldCheck } from 'lucide-react';

type ToolId = 'resize-to-kb' | 'image-compressor' | 'image-resizer' | 'image-cropper' | 'image-converter';
type Props = { workspaceKey: string; toolId: ToolId; initialFile?: File | null; initialTargetKb?: number; onBack: () => void };
type Format = 'image/jpeg' | 'image/png' | 'image/webp';

const toolInfo: Record<ToolId, { title: string; description: string }> = {
  'resize-to-kb': { title: 'Resize Image to KB', description: 'Target a specific file size while keeping the image as clear as possible.' },
  'image-compressor': { title: 'Compress Image', description: 'Reduce file size with a quality setting you control.' },
  'image-resizer': { title: 'Resize Image', description: 'Set exact pixel dimensions and preserve the aspect ratio.' },
  'image-cropper': { title: 'Crop & Rotate Image', description: 'Adjust the crop ratio and rotate your image before downloading.' },
  'image-converter': { title: 'Image Converter', description: 'Convert your image to JPG, PNG or WebP.' },
};
const formatExt: Record<Format, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export default function ImageToolWorkspace({ workspaceKey, toolId, initialFile, initialTargetKb = 100, onBack }: Props) {
  const [file, setFile] = useState<File | null>(initialFile || null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [quality, setQuality] = useState(82);
  const [targetKb, setTargetKb] = useState(initialTargetKb);
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<Format>('image/jpeg');
  const [rotation, setRotation] = useState(0);
  const [ratio, setRatio] = useState('free');
  const [cropX, setCropX] = useState(50);
  const [cropY, setCropY] = useState(50);
  const [resultUrl, setResultUrl] = useState('');
  const [resultBytes, setResultBytes] = useState(0);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setFile(initialFile || null);
    setQuality(82);
    setTargetKb(initialTargetKb);
    setWidth(1200);
    setHeight(800);
    setLockRatio(true);
    setFormat('image/jpeg');
    setRotation(0);
    setRatio('free');
    setCropX(50);
    setCropY(50);
    setImage(null);
    setSourceUrl('');
    setResultUrl('');
    setResultBytes(0);
    setWorking(false);
    setError('');
  }, [workspaceKey, initialFile, initialTargetKb]);

  useEffect(() => {
    if (!file) {
      setImage(null); setSourceUrl(''); setResultUrl(''); setResultBytes(0); setError('');
      return;
    }
    setImage(null); setResultUrl(''); setResultBytes(0); setError('');
    const url = URL.createObjectURL(file);
    setSourceUrl(url);
    const img = new Image();
    img.onload = () => { setImage(img); setWidth(img.naturalWidth); setHeight(img.naturalHeight); };
    img.onerror = () => setError('This image could not be opened. Try a JPG, PNG or WebP file.');
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

  const originalSize = useMemo(() => file ? (file.size / 1024).toFixed(1) : '0', [file]);
  const outputFormat: Format = toolId === 'resize-to-kb' ? 'image/jpeg' : toolId === 'image-converter' || toolId === 'image-compressor' ? format : file?.type === 'image/png' ? 'image/png' : 'image/jpeg';

  const makeBlob = (canvas: HTMLCanvasElement, type: Format, q: number) => new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Your browser could not create this image format.')), type, q);
  });

  const processImage = async () => {
    if (!image) return;
    setWorking(true); setError('');
    try {
      const type = outputFormat;
      let outWidth = toolId === 'image-resizer' ? Math.max(1, Math.round(width)) : image.naturalWidth;
      let outHeight = toolId === 'image-resizer' ? Math.max(1, Math.round(height)) : image.naturalHeight;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is not available in this browser.');

      if (toolId === 'image-cropper') {
        const rotatedCanvas = document.createElement('canvas');
        const rotatedContext = rotatedCanvas.getContext('2d');
        if (!rotatedContext) throw new Error('Canvas is not available in this browser.');
        const swap = Math.abs(rotation % 180) === 90;
        rotatedCanvas.width = swap ? image.naturalHeight : image.naturalWidth;
        rotatedCanvas.height = swap ? image.naturalWidth : image.naturalHeight;
        rotatedContext.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
        rotatedContext.rotate(rotation * Math.PI / 180);
        rotatedContext.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
        let cropW = rotatedCanvas.width, cropH = rotatedCanvas.height;
        if (ratio !== 'free') {
          const [rw, rh] = ratio.split(':').map(Number);
          if (cropW / cropH > rw / rh) cropW = cropH * rw / rh;
          else cropH = cropW * rh / rw;
        }
        const sx = Math.round((rotatedCanvas.width - cropW) * cropX / 100);
        const sy = Math.round((rotatedCanvas.height - cropH) * cropY / 100);
        canvas.width = Math.max(1, Math.round(cropW));
        canvas.height = Math.max(1, Math.round(cropH));
        if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
        ctx.drawImage(rotatedCanvas, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
      } else {
        canvas.width = outWidth; canvas.height = outHeight;
        if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, outWidth, outHeight); }
        ctx.drawImage(image, 0, 0, outWidth, outHeight);
      }

      let blob: Blob;
      if (toolId === 'resize-to-kb') {
        const maxBytes = targetKb * 1024;
        let scale = 1;
        let best: Blob | null = null;
        for (let pass = 0; pass < 9; pass++) {
          const scaledWidth = Math.max(1, Math.round(image.naturalWidth * scale));
          const scaledHeight = Math.max(1, Math.round(image.naturalHeight * scale));
          canvas.width = scaledWidth; canvas.height = scaledHeight;
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, scaledWidth, scaledHeight);
          ctx.drawImage(image, 0, 0, scaledWidth, scaledHeight);
          let low = 0.08, high = 0.96;
          let passBest: Blob | null = null;
          for (let i = 0; i < 9; i++) {
            const q = (low + high) / 2;
            const candidate = await makeBlob(canvas, 'image/jpeg', q);
            if (candidate.size <= maxBytes) { passBest = candidate; low = q; } else high = q;
          }
          if (passBest) { best = passBest; break; }
          scale *= 0.82;
        }
        if (!best) throw new Error('This image cannot reach the selected KB target. Try a larger target size.');
        blob = best;
      } else {
        blob = await makeBlob(canvas, type, quality / 100);
      }
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(URL.createObjectURL(blob)); setResultBytes(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong while processing the image.');
    } finally { setWorking(false); }
  };

  const download = () => {
    if (!resultUrl) return;
    const anchor = document.createElement('a');
    anchor.href = resultUrl;
    anchor.download = (file?.name.replace(/\.[^.]+$/, '') || 'photosize-image') + '-photosize.' + formatExt[outputFormat];
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
  };

  return (
    <div className="ps-workspace">
      <button className="ps-back-button" onClick={onBack}><ArrowLeft size={16} /> All tools</button>
      {!file ? (
        <label className="ps-workspace-drop"><ImageIcon size={30} /><strong>Select an image to get started</strong><span>JPG, PNG, WebP and other browser-supported image formats</span><input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} /></label>
      ) : (
        <div className="ps-editor-grid">
          <section className="ps-preview-panel"><div className="ps-panel-title">Image preview <span>{file.name}</span></div><div className="ps-preview-stage">{resultUrl ? <img src={resultUrl} alt="Processed preview" /> : image && sourceUrl ? <img src={sourceUrl} alt="Original image preview" /> : <LoaderCircle className="animate-spin" />}</div><div className="ps-file-stats"><span>Original: {originalSize} KB</span>{resultUrl && <span>Output: {(resultBytes / 1024).toFixed(1)} KB</span>}</div></section>
          <section className="ps-settings-panel">
            <div className="ps-panel-title">Settings</div>
            {toolId === 'resize-to-kb' && <div className="ps-control"><label>Target file size</label><div className="ps-preset-row">{[20, 50, 100, 200].map(v => <button key={v} className={targetKb === v ? 'is-selected' : ''} onClick={() => setTargetKb(v)}>{v} KB</button>)}</div><input type="number" min="5" max="5000" value={targetKb} onChange={e => setTargetKb(Math.min(5000, Math.max(5, Number(e.target.value))))} /></div>}
            {toolId === 'image-compressor' && format !== 'image/png' && <div className="ps-control"><label>Image quality <strong>{quality}%</strong></label><input type="range" min="10" max="100" value={quality} onChange={e => setQuality(Number(e.target.value))} /><p className="ps-muted">Lower quality usually creates a smaller file.</p></div>}
            {toolId === 'image-compressor' && format === 'image/png' && <p className="ps-muted mt-4">PNG uses lossless encoding, so the quality slider does not apply. Choose JPG or WebP for smaller photo files.</p>}
            {toolId === 'image-resizer' && <><div className="ps-control"><label>Width (px)</label><input type="number" min="1" max="12000" value={width} onChange={e => { const v = Math.min(12000, Math.max(1, Number(e.target.value))); setWidth(v); if (lockRatio && image) setHeight(Math.round(v * image.naturalHeight / image.naturalWidth)); }} /></div><div className="ps-control"><label>Height (px)</label><input type="number" min="1" max="12000" value={height} onChange={e => { const v = Math.min(12000, Math.max(1, Number(e.target.value))); setHeight(v); if (lockRatio && image) setWidth(Math.round(v * image.naturalWidth / image.naturalHeight)); }} /></div><label className="ps-check"><input type="checkbox" checked={lockRatio} onChange={e => setLockRatio(e.target.checked)} /> Lock aspect ratio</label></>}
            {toolId === 'image-cropper' && <><div className="ps-control"><label>Crop ratio</label><select value={ratio} onChange={e => setRatio(e.target.value)}><option value="free">Original / Free</option><option value="1:1">Square (1:1)</option><option value="4:3">Landscape (4:3)</option><option value="16:9">Wide (16:9)</option><option value="3:4">Portrait (3:4)</option></select></div><div className="ps-control"><label>Horizontal position <strong>{cropX}%</strong></label><input type="range" min="0" max="100" value={cropX} onChange={e => setCropX(Number(e.target.value))}/></div><div className="ps-control"><label>Vertical position <strong>{cropY}%</strong></label><input type="range" min="0" max="100" value={cropY} onChange={e => setCropY(Number(e.target.value))}/></div><div className="ps-rotate-row"><button onClick={() => setRotation(v => v - 90)}><RotateCcw size={16}/> Rotate left</button><button onClick={() => setRotation(v => v + 90)}><RotateCw size={16}/> Rotate right</button></div></>}
            {(toolId === 'image-compressor' || toolId === 'image-converter') && <div className="ps-control"><label>Output format</label><select value={format} onChange={e => setFormat(e.target.value as Format)}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div>}
            <div className="ps-local-note"><ShieldCheck size={15} /> Processed locally in your browser.</div>
            {error && <p className="ps-error" role="alert">{error}</p>}
            <button className="ps-button-primary ps-process-button" disabled={working || !image} onClick={processImage}>{working ? <><LoaderCircle size={17} className="animate-spin" /> Processing…</> : 'Process Image'}</button>
            {resultUrl && <button className="ps-button-secondary ps-download-button" onClick={download}><Download size={17}/> Download Image</button>}
            <button className="ps-replace-button" onClick={() => { setFile(null); setResultUrl(''); }}>Choose another image</button>
          </section>
        </div>
      )}
    </div>
  );
}
