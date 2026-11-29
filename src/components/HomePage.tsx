import React, { useRef, useState } from 'react';
import { ArrowUpRight, Image as ImageIcon, Upload, ShieldCheck, Minimize2, Scan, Crop, Repeat2, FileImage } from 'lucide-react';

type Props = {
  onOpenTool: (id: string, targetKb?: number) => void;
  onStartWithFile: (file: File) => void;
  activeCategory: string;
};

const tools = [
  { id: 'resize-to-kb', title: 'Resize to KB', description: 'Reduce an image to a target file size.', icon: Minimize2, tag: '20 KB · 50 KB · 100 KB' },
  { id: 'image-compressor', title: 'Compress Image', description: 'Compress images while balancing quality and size.', icon: FileImage, tag: 'JPG · PNG · WebP' },
  { id: 'image-resizer', title: 'Resize Pixels', description: 'Set exact width and height in pixels.', icon: Scan, tag: 'Custom dimensions' },
  { id: 'image-cropper', title: 'Crop & Rotate', description: 'Crop, rotate and prepare your image.', icon: Crop, tag: 'Aspect ratio presets' },
  { id: 'image-converter', title: 'Format Converter', description: 'Convert images between common formats.', icon: Repeat2, tag: 'JPG · PNG · WebP' },
];

export default function HomePage({ onOpenTool, onStartWithFile, activeCategory }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');

  const acceptFile = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    setFileName(file.name);
    onStartWithFile(file);
  };

  const samplePhoto = () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dbeafe"/><stop offset="1" stop-color="#f5d0fe"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><circle cx="870" cy="220" r="115" fill="#fff" opacity=".65"/><path d="M0 650 310 360l220 210 210-270 460 350v150H0Z" fill="#64748b" opacity=".45"/><text x="600" y="740" font-family="Arial" font-size="34" text-anchor="middle" fill="#1e293b">PhotoSize sample image</text></svg>';
    const file = new File([svg], 'photosize-sample.svg', { type: 'image/svg+xml' });
    acceptFile(file);
  };

  return (
    <main className="ps-home" data-active-category={activeCategory}>
      <section className="ps-hero">
        <div className="ps-privacy-pill"><span className="ps-status-dot" /> 100% Private — Images stay on your device</div>
        <h1>Precision image tools,<br className="hidden sm:block" /> right in your browser.</h1>
        <p className="ps-hero-copy">Resize, compress, crop and convert images with simple controls and no complicated setup.</p>
        <div
          className={`ps-upload-zone ${dragging ? 'is-dragging' : ''}`}
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFile(event.dataTransfer.files?.[0]); }}
        >
          <Upload size={27} strokeWidth={1.6} className="ps-upload-icon" />
          <div className="ps-upload-actions">
            <button className="ps-button-primary" onClick={() => inputRef.current?.click()}>Select Image</button>
            <button className="ps-button-secondary" onClick={samplePhoto}>Try Sample Photo</button>
          </div>
          <p className="ps-upload-hint">{fileName ? `Selected: ${fileName}` : 'or drag and drop an image here'}</p>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(event) => acceptFile(event.target.files?.[0])} />
        </div>
        <div className="ps-quick-targets"><span>Quick KB targets:</span>{['20 KB', '50 KB', '100 KB', '200 KB'].map((v) => <button key={v} onClick={() => onOpenTool('resize-to-kb', Number(v.replace(' KB', '')))}>{v}</button>)}</div>
        <div className="ps-local-note"><ShieldCheck size={15} /> Local browser processing. Your images are not uploaded to our servers.</div>
      </section>

      <section id="all-tools" className="ps-tools-section" aria-labelledby="tools-heading">
        <div className="ps-section-heading">
          <div><span className="ps-eyebrow">PhotoSize tools</span><h2 id="tools-heading">Everything you need for images.</h2></div>
          <span className="ps-tool-count">5 focused tools</span>
        </div>
        <div className="ps-tool-grid">
          {tools.map(({ id, title, description, icon: Icon, tag }) => (
            <button key={id} className="ps-tool-card" onClick={() => onOpenTool(id)}>
              <span className="ps-tool-icon"><Icon size={22} strokeWidth={1.7} /></span>
              <span className="ps-tool-card-title">{title}<ArrowUpRight size={16} /></span>
              <span className="ps-tool-card-description">{description}</span>
              <span className="ps-tool-tag">{tag}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="ps-how-section">
        <div><span className="ps-eyebrow">Simple workflow</span><h2>Three steps. That's it.</h2></div>
        <div className="ps-steps">
          <article><span>01</span><h3>Choose an image</h3><p>Select a file or drop it into the upload area.</p></article>
          <article><span>02</span><h3>Adjust your settings</h3><p>Choose a target size, dimensions, crop or format.</p></article>
          <article><span>03</span><h3>Download your result</h3><p>Preview the output and save it to your device.</p></article>
        </div>
      </section>
    </main>
  );
}
