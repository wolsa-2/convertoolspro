export const TOOLS_SEO_CONTENT: Record<string, string> = {
  "jpg-to-pdf": `
    <h2>About JPG to PDF</h2>
    <p>Consolidating multiple images into a single PDF document is a common task for professional and personal organization. Our tool allows you to merge multiple JPG/JPEG files into a clean, high-quality PDF in seconds.</p>
    
    <h2>How to Use the JPG to PDF Tool</h2>
    <ol>
      <li>Select or drag and drop multiple JPG/JPEG files into the tool (up to 25 MB each and 100 MB total).</li>
      <li>Use the "Move Up" or "Move Down" buttons to arrange the images in your desired order.</li>
      <li>Use the Remove control to delete unwanted images, or Clear all to start over.</li>
      <li>Click the "Convert to PDF" button to generate the document.</li>
      <li>The PDF will be generated locally and downloaded automatically.</li>
      <li>Use Clear all to start a new conversion project.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Expense Reports:</strong> Merge multiple receipt photos into a single document for easy submission.</li>
      <li><strong>Digital Portfolios:</strong> Combine your best design work into a portable PDF presentation.</li>
      <li><strong>Document Scanning:</strong> Turn photos of physical documents into a multi-page PDF.</li>
      <li><strong>Sharing Memories:</strong> Create a simple PDF photo album to share with friends and family.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Is there a limit to the number of images?</h3>
      <p>Each image must be 25 MB or smaller, the total selected file size is limited to 100 MB, and each image is limited to 40 megapixels. The browser may need additional memory while decoding images.</p>
    </div>
    <div class="faq-item">
      <h3>Are my photos private?</h3>
      <p>Yes. The conversion happens entirely in your browser. Your images are never uploaded to any server.</p>
    </div>
  `,

 
  "image-compressor": `
    <h2>Compress images online</h2>
    <p>PhotoSize Image Compressor reduces the file size of JPG, PNG and WebP images directly in your browser. Choose an output format and quality, then download the processed image. Compression results depend on image dimensions, format and visual content.</p>
    <h2>How to compress an image</h2><ol><li>Select a JPG, PNG or WebP image.</li><li>Choose the output format and quality level.</li><li>Run the compressor and download the result.</li><li>Compare the output with your original before using it.</li></ol>
    <h2>Tips for smaller image files</h2><p>Use dimensions close to the size needed on the page. WebP or JPEG can reduce photographic image sizes, while PNG is useful when lossless output or transparency is important. Keep an original copy before compressing.</p>
  `,
  "image-resizer": `
    <h2>Resize images online</h2>
    <p>PhotoSize Image Resizer changes image dimensions using browser-based processing. Enter the maximum width and height in pixels, centimetres or inches; DPI is used to convert physical units to pixels. Enter the maximum width and height, and keep the aspect ratio enabled to fit the image within those dimensions without stretching it.</p>
    <h2>How to resize an image</h2><ol><li>Select an image file.</li><li>Choose PX, CM or IN, then enter the target width and height. The selected DPI converts physical units to pixels.</li><li>Keep the aspect ratio option enabled to preserve proportions.</li><li>Resize and download the result.</li></ol>
    <h2>Choosing image dimensions</h2><p>Match the output dimensions to the destination. Avoid enlarging small images unnecessarily, because upscaling cannot restore detail that was not present in the original.</p>
  `,
  "image-cropper": `
    <h2>Crop images online</h2>
    <p>PhotoSize Image Cropper trims an image to a selected aspect ratio and output size in your browser. Draw a crop area with your finger or mouse, move it, and resize it with the corner and edge handles. The output can preserve the selected crop ratio or stretch to the requested dimensions.</p>
    <h2>How to crop an image</h2><ol><li>Select an image.</li><li>Draw or adjust the crop selection, then choose the output width and height.</li><li>Review the selected area and choose whether to preserve its aspect ratio or stretch it.</li><li>Download and inspect the cropped result.</li></ol>
    <h2>When to crop</h2><p>Crop to remove unwanted edges, prepare a consistent thumbnail ratio or focus attention on the subject. Keep the original if you may need a different crop later.</p>
  `,
  "image-converter": `
    <h2>Convert image formats online</h2>
    <p>PhotoSize Image Converter converts supported images between JPG, PNG and WebP using your browser. Choose the format that fits your use case and download the converted file.</p>
    <h2>How to convert an image</h2><ol><li>Select an image file.</li><li>Choose JPG, PNG or WebP as the output format.</li><li>Adjust quality where applicable.</li><li>Convert and download the result.</li></ol>
    <h2>Which image format should you choose?</h2><p>JPG is widely supported for photographs. PNG is useful for lossless graphics and transparency. WebP can provide efficient compression, but check that the destination supports it.</p>
  `,
  "bulk-image-resizer": `
    <h2>Resize multiple images in bulk</h2>
    <p>PhotoSize Bulk Image Resizer processes multiple image files with a consistent maximum width and height. Files are processed locally in your browser and delivered together in one ZIP download. Each file is limited to 25 MB, each image to 40 megapixels, and each batch to 100 MB / 50 megapixels.</p>
    <h2>How to resize images in bulk</h2><ol><li>Select multiple JPG, PNG or WebP files.</li><li>Set the target maximum width and height.</li><li>Keep aspect ratio enabled to avoid stretching.</li><li>Start processing and save the downloaded resized files.</li></ol>
    <h2>Bulk resizing tips</h2><p>Use a shared target size that suits the destination. Large batches may use substantial device memory, so process smaller groups if your browser or device slows down. Keep originals until every output has been checked.</p>
  `,
};

export interface FAQItem {
  question: string;
  answer: string;
}

export const TOOLS_FAQ: Record<string, FAQItem[]> = {
  "jpg-to-pdf": [
    {
      question: "Is there a limit to the number of images?",
      answer: "The tool accepts up to 100 images, with a maximum of 25 MB per image, 100 MB total file size, 40 megapixels per image and 60 megapixels total per PDF. Browser memory use can still vary by device."
    },
    {
      question: "Can I reorder images?",
      answer: "Yes, you can use the Up/Down controls to arrange the images in the exact order you want them to appear in the PDF."
    },
    {
      question: "Are my photos private?",
      answer: "Yes. The conversion is done entirely client-side. We do not store or see any of your images."
    }
  ],
 
  "image-compressor": [
    { question: "Which formats can I compress?", answer: "The tool accepts JPG, PNG and WebP images and lets you choose a supported output format." },
    { question: "Are my images uploaded?", answer: "Image processing happens in your browser; the files are not sent to PhotoSize servers." }
  ],
  "image-resizer": [
    { question: "Can I keep the original proportions?", answer: "Yes. Keep the aspect ratio option enabled to fit the image within the dimensions you enter." },
    { question: "Does resizing improve image quality?", answer: "No. Resizing changes pixel dimensions and cannot restore missing detail." }
  ],
  "image-cropper": [
    { question: "How is the crop selected?", answer: "You can draw, move and resize the crop selection manually. Preserve mode avoids stretching; stretch mode uses the exact output dimensions." },
    { question: "Will the original image be changed?", answer: "No. The tool creates a new downloadable output and leaves your original file unchanged." }
  ],
  "image-converter": [
    { question: "Which output formats are supported?", answer: "You can convert to JPG, PNG or WebP." },
    { question: "Does changing the file extension convert an image?", answer: "No. Use the converter to create a file encoded in the selected format." }
  ],
  "bulk-image-resizer": [
    { question: "Can I resize multiple images together?", answer: "Yes. Select multiple image files and apply the same maximum width and height to each." },
    { question: "How are the resized files delivered?", answer: "Processed images are packed into a single ZIP download to make batch saving more reliable on mobile devices." }
  ],
};
