export const TOOL_SEO_META: Record<string, { title: string; description: string }> = {
  "image-compressor": { title: "Compress Image Online Free in Your Browser | PhotoSize", description: "Compress JPG, PNG and WebP images in your browser. Choose an output format and set an approximate target size for JPG or WebP, then download the result." },
  "image-resizer": { title: "Resize Image Online in Pixels, CM and Inches | PhotoSize", description: "Resize images online by pixels, centimetres or inches. Set DPI, adjust width and height, preserve proportions and download your resized image." },
  "image-cropper": { title: "Crop Image Online Free with Manual Selection | PhotoSize", description: "Crop images online with a mouse or touch. Draw, move and resize the crop area, set output dimensions and download your edited image in seconds, free." },
  "image-converter": { title: "Convert JPG, PNG and WebP Images Online | PhotoSize", description: "Convert JPG, PNG and WebP images in your browser. Choose an output format and set a best-effort target size for JPG or WebP, then download the result." },
  "bulk-image-resizer": { title: "Bulk Image Resizer Online for Multiple Photos | PhotoSize", description: "Resize multiple JPG, PNG and WebP images together. Apply shared dimensions, preserve proportions and download your processed files in a ZIP." },
  "jpg-to-pdf": { title: "Image to PDF Converter Online for JPG Photos | PhotoSize", description: "Convert JPG images to one PDF online. Add multiple photos, arrange their page order and create a PDF in your browser without uploading the files." }
};

export const TOOLS_SEO_CONTENT: Record<string, string> = {
  "jpg-to-pdf": `
    <h2>About Image to PDF</h2>
    <p>PhotoSize Image to PDF combines JPG/JPEG photos into one image-based PDF directly in your browser. Add up to 100 images, arrange their page order and download the result. The tool creates A4 pages and places each image on its page; it does not run OCR or create searchable text.</p>
    
    <h2>How to Use the Image to PDF Tool</h2>
    <ol>
      <li>Select or drag and drop up to 100 JPG/JPEG files (25 MB per image, 100 MB total, 40 megapixels per image and 60 megapixels total across the PDF).</li>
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

    
  <h2>Preparing images for a readable PDF</h2><p>Use the clearest source image available rather than a thumbnail downloaded from a messaging app. Check that the page is upright and that the camera was held parallel to the document where possible. Good lighting helps keep printed letters and handwritten notes readable. Avoid harsh shadows, glare and fingers covering the page. If the photograph includes a large amount of desk or background, crop a copy before adding it to the PDF. Do not crop so tightly that page numbers, signatures or important margins disappear.</p><h2>PDF page size, image processing and target size</h2><p>Each image is placed on an A4 page in portrait or landscape orientation, fitted within the page while preserving its proportions. Before embedding it, the tool scales an image down when necessary so its longest side is no more than 2,400 pixels, then encodes it as JPEG. This can reduce detail compared with the original, especially for small document text. The optional target PDF size is an estimate: the tool adjusts JPEG quality over several attempts, but it cannot guarantee an exact file size. If the smallest generated PDF is still above your target, choose a larger target or use fewer/smaller images.</p><h2>Document quality and limitations</h2><p>The resulting PDF contains image pages, not OCR text. Text inside a photo is not searchable or selectable. Conversion does not automatically straighten perspective, remove shadows, improve focus or recognise text. If you need searchable text, use a separate OCR application and review its recognised text for mistakes. If the receiving organisation requires a searchable PDF, a specific paper size or a password, check those requirements before submitting the file.</p><h2>Keep a reliable copy</h2><p>Store the original JPG files until you have opened and reviewed the finished PDF. Use a filename that makes the document easy to identify, especially when several applications or versions are involved. Before sharing, confirm that the PDF contains only the pages intended for the recipient. This final review helps prevent accidental disclosure of unrelated photos or personal information.</p>
  `,

 
  "image-compressor": `
    <h2>Compress images online</h2>
    <p>PhotoSize Image Compressor can reduce the file size of JPG, PNG and WebP images directly in your browser. Choose an output format and, for JPG or WebP, optionally enter a target file size. The tool makes a best-effort size adjustment; exact results are not guaranteed. Compression results depend on image dimensions, format and visual content.</p>
    <h2>How to compress an image</h2><ol><li>Select a JPG, PNG or WebP image.</li><li>Choose the output format. For JPG or WebP, you can also enter a target file size; matching is best-effort.</li><li>Run the compressor and download the result.</li><li>Compare the output with your original before using it.</li></ol>
    <h2>Tips for smaller image files</h2><p>Use dimensions close to the size needed on the page. WebP or JPEG can reduce photographic image sizes, while PNG is useful when lossless output or transparency is important. Keep an original copy before compressing.</p>
  <h2>Understanding quality and file size</h2><p>Quality and file size are related, but they are not the same measurement. A lossy encoder uses a quality parameter to control how much visual information it tries to retain; the resulting file weight also depends on dimensions, colours, texture and image noise. A smooth illustration and a detailed photograph can produce very different file sizes at the same setting. PNG uses lossless encoding, so it cannot use the lossy quality-based target-size adjustment available for JPG and WebP. There is no universal setting that guarantees the smallest file while keeping every detail.</p><h2>Practical ways to compare results</h2><p>For a website photo, compare the output at the actual display size instead of zooming far beyond its intended use. For a document or screenshot, inspect small lettering and thin lines. For a portrait, look at hair, skin texture and edges around the subject. If the result looks too soft or shows visible blocks, choose PNG for lossless output when its larger file size is acceptable, or use a less aggressive target size. If the image is much larger than necessary, resize it before compressing; removing unnecessary pixels can reduce file weight without relying only on stronger compression.</p><h2>What the compressor does not promise</h2><p>The target-size field is a best-effort aid for JPG and WebP; PNG does not support target-size matching, and no exact file size is guaranteed. The tool does not remove metadata on every browser or repair a low-resolution original. Always check the actual downloaded file size and keep your source image until the result has been accepted by its destination.</p>
  `,
  "image-resizer": `
    <h2>Resize images online</h2>
    <p>PhotoSize Image Resizer changes image dimensions using browser-based processing. Enter the maximum width and height in pixels, centimetres or inches; DPI is used to convert physical units to pixels. Keep the aspect ratio enabled to fit the image within those dimensions without stretching it. Each input is limited to 25 MB and 40 megapixels; output is limited to 12,000 pixels per side and 40 megapixels.</p>
    <h2>How to resize an image</h2><ol><li>Select an image file.</li><li>Choose PX, CM or IN, then enter the target width and height. The selected DPI converts physical units to pixels.</li><li>Keep the aspect ratio option enabled to preserve proportions.</li><li>Resize and download the result.</li></ol>
    <h2>Choosing image dimensions</h2><p>Match the output dimensions to the destination. Avoid enlarging small images unnecessarily, because upscaling cannot restore detail that was not present in the original.</p>
  <h2>Choosing between pixels and physical units</h2><p>Pixels describe the actual raster dimensions of a digital image. Centimetres and inches describe a physical measurement, so the DPI value is needed to calculate how many pixels correspond to that size. For example, the same physical width can map to different pixel widths at different DPI values. Use the measurement system requested by the destination and double-check the calculated pixel dimensions before processing. Remember that PhotoSize uses DPI for the calculation only; it does not currently write print-resolution metadata into the exported file.</p><h2>Aspect ratio and image quality</h2><p>Aspect ratio is the relationship between an image's width and height. Keeping it locked prevents faces, products and other subjects from looking unnaturally wide or tall. When a destination demands exact width and height, first decide whether a crop is more appropriate than stretching. Resizing downward can reduce detail, while enlarging a small image cannot restore detail that was never captured. If the output is intended for a website, choose dimensions close to the rendered size rather than exporting an unnecessarily large original.</p><h2>Final checks</h2><p>Open the downloaded file and confirm the pixel dimensions, format and appearance. If the image is for printing or a government application, follow the current instructions from the receiving service; requirements can differ and may include file weight, background, crop and physical dimensions.</p>
  `,
  "image-cropper": `
    <h2>Crop images online</h2>
    <p>PhotoSize Image Cropper trims an image to a selected aspect ratio and output size in your browser. Draw a crop area with your finger or mouse, move it, and resize it with the corner and edge handles. The output can preserve the selected crop ratio or stretch to the requested dimensions. Inputs are limited to 25 MB and 40 megapixels; output is limited to 12,000 pixels per side and 40 megapixels.</p>
    <h2>How to crop an image</h2><ol><li>Select an image.</li><li>Draw or adjust the crop selection, then choose the output width and height.</li><li>Review the selected area and choose whether to preserve its aspect ratio or stretch it.</li><li>Download and inspect the cropped result.</li></ol>
    <h2>When to crop</h2><p>Crop to remove unwanted edges, prepare a consistent thumbnail ratio or focus attention on the subject. Keep the original if you may need a different crop later.</p>
  <h2>Make a careful crop on mobile or desktop</h2><p>Start by placing the crop rectangle around the subject, then adjust its position in small movements. On a phone, keep your finger away from important details while dragging the handles; on a desktop, use the mouse to refine the edges. Leave a little breathing room around faces, product edges or text when the final image will be displayed in a small card. If the subject touches the edge of the original photograph, remember that cropping cannot bring missing background back into the frame.</p><h2>Crop ratio, output size and stretching</h2><p>A crop ratio describes the shape of the selected area. Preserving the ratio keeps the subject's proportions natural when the image is exported. Stretching can force a specific width and height, but it may distort people, logos or objects. If a website or form asks for a particular ratio, choose a crop that matches it and then set the output dimensions. If the required ratio is not specified, avoid stretching simply to make two numbers match.</p><h2>Examples of useful crops</h2><p>For a profile photo, centre the face and leave a little space above the head. For a product image, remove empty table space while keeping the complete product visible. For a presentation, crop distractions from the edges while retaining enough context for the audience to understand the scene. Review the result at the size where it will actually be used.</p><h2>Final checks</h2><p>Download and open the output to confirm that the correct area was kept, the dimensions are suitable and no important information was clipped. Keep the original if you may need another version later.</p>
  `,
  "image-converter": `
    <h2>Convert image formats online</h2>
    <p>PhotoSize Image Converter converts supported images between JPG, PNG and WebP using your browser. Choose the format that fits your use case and download the converted file. It processes one image per run; each input is limited to 25 MB and 40 megapixels.</p>
    <h2>How to convert an image</h2><ol><li>Select an image file.</li><li>Choose JPG, PNG or WebP as the output format.</li><li>Optionally enter a target file size for JPG or WebP; matching is best-effort.</li><li>Convert and download the result.</li></ol>
    <h2>Which image format should you choose?</h2><p>JPG is widely supported for photographs. PNG is useful for lossless graphics and transparency. WebP can provide efficient compression, but check that the destination supports it.</p>
  <h2>JPG, PNG and WebP: choosing an output</h2><p>JPG is commonly used for photographs and is supported by almost every device and website. It does not support transparent pixels, so transparent areas become white when exported as JPG. PNG is a good choice for screenshots, diagrams, logos and graphics where crisp edges or transparency matter, although its files can be larger for complex photographs. WebP is supported by many modern browsers and content platforms and can be efficient for both photographic and graphic images. Before choosing WebP, confirm that the application receiving the file accepts it.</p><h2>Conversion is different from renaming</h2><p>Changing a filename from photo.jpg to photo.png does not change the encoding inside the file. A valid conversion decodes the source image and writes new image data in the selected format. PhotoSize performs this conversion in the browser. The output may have a different file size, and lossy formats can change fine details depending on the encoding quality and target size. Always open the result to check that it is valid and displays correctly.</p><h2>When to convert</h2><p>Convert a photograph to JPG when broad compatibility matters, use PNG when transparency or lossless graphics are important, and consider WebP for supported web workflows. Keep the original if you might need another format later. Conversion does not automatically resize the image or guarantee a specific upload size; check those requirements separately.</p>
  `,
  "bulk-image-resizer": `
    <h2>Resize multiple images in bulk</h2>
    <p>PhotoSize Bulk Image Resizer processes multiple image files with a consistent maximum width and height. Files are processed locally in your browser and delivered together in one ZIP download. Each input file is limited to 25 MB and 40 megapixels, each batch to 100 MB / 50 megapixels, and each exported image to 12,000 pixels per side and 40 megapixels.</p>
    <h2>How to resize images in bulk</h2><ol><li>Select multiple JPG, PNG or WebP files.</li><li>Set the target maximum width and height.</li><li>Keep aspect ratio enabled to avoid stretching.</li><li>Start processing and save the downloaded resized files.</li></ol>
    <h2>Bulk resizing tips</h2><p>Use a shared target size that suits the destination. Large batches may use substantial device memory, so process smaller groups if your browser or device slows down. Keep originals until every output has been checked.</p>
  <h2>How shared dimensions work across a batch</h2><p>The bulk resizer applies the same maximum width and height settings to each selected image. With aspect ratio preservation enabled, the image is fitted within those limits without being stretched. A landscape photo and a portrait photo can therefore have different final dimensions even though they use the same maximum settings. This is useful when you need a consistent upper bound for a collection, but it does not force every output to be an identical square or rectangle. If exact identical dimensions are required, decide whether cropping is also necessary.</p><h2>Plan a batch before processing</h2><p>Group images that share the same destination requirements. For example, prepare product photos separately from portrait images if they need different maximum dimensions. Check the source files first, remove duplicates and keep a backup of the originals. The browser must decode each image before resizing it, so a batch of large photos can use much more memory than the ZIP file size suggests. On a phone or older computer, split a large collection into smaller batches if the page becomes slow.</p><h2>Check the ZIP archive</h2><p>After the download completes, extract the ZIP archive and inspect a selection of files from the beginning, middle and end of the batch. Confirm that the output formats and dimensions are correct and that the archive contains the expected number of images. If one batch fails, try a smaller group rather than repeatedly selecting the same large collection.</p>
  `,
};

export interface FAQItem {
  question: string;
  answer: string;
}

export const TOOLS_FAQ: Record<string, FAQItem[]> = {
  "image-compressor": [
    { question: "Which image formats can I compress?", answer: "The compressor accepts JPG/JPEG, PNG and WebP images. You can choose JPG, PNG or WebP for the output." },
    { question: "Can I set a target size such as 20KB, 50KB or 100KB?", answer: "Yes. Enter a target file size for JPG or WebP and the compressor will make several encoding attempts to reach or get below it. This is best-effort, not an exact guarantee; if the target cannot be reached, the smallest attempted result is returned. PNG does not support target-size matching. Check the downloaded file size before using it." },
    { question: "Are my images uploaded to PhotoSize?", answer: "No. Image decoding and compression happen in your browser. The selected image is not intentionally uploaded to PhotoSize's application servers." },
    { question: "What is the maximum image size?", answer: "One image can be up to 25 MB and 40 megapixels. Large images may still need substantial browser memory." },
    { question: "Will compression always look identical?", answer: "No. Lossy JPG or WebP compression can reduce detail. Compare the result with the original before using it." }
  ],
  "image-resizer": [
    { question: "Can I resize in pixels, centimetres and inches?", answer: "Yes. Choose PX, CM or IN. For centimetres and inches, the DPI setting is used to calculate pixel dimensions." },
    { question: "What are the image and output limits?", answer: "Each input image can be up to 25 MB and 40 megapixels. Export dimensions are limited to 12,000 pixels per side and 40 megapixels total." },
    { question: "Can I keep the original aspect ratio?", answer: "Yes. Keep the aspect-ratio control enabled to preserve proportions. Turn it off only if you intentionally want to stretch the image." },
    { question: "Does the exported file contain print DPI metadata?", answer: "No. DPI is used for the CM and IN to pixel calculation; the tool does not currently write print-DPI metadata into the exported image." },
    { question: "Which formats are supported?", answer: "The resizer accepts JPG/JPEG, PNG and WebP and can export JPG, PNG or WebP." },
    { question: "How does target file size work?", answer: "For JPG and WebP, enter a target size and the resizer makes several encoding attempts. This is best-effort, not an exact guarantee. PNG does not support target-size matching." },
    { question: "Will enlarging a small image improve its quality?", answer: "No. Upscaling adds pixels but cannot restore details that were not present in the original image." }
  ],
  "image-cropper": [
    { question: "Can I crop with my finger on a phone?", answer: "Yes. The crop selection supports touch interaction on compatible mobile browsers, as well as mouse input on desktop." },
    { question: "What are the image and output limits?", answer: "Each input image can be up to 25 MB and 40 megapixels. Export dimensions are limited to 12,000 pixels per side and 40 megapixels total." },
    { question: "Can I move and resize the crop area?", answer: "Yes. Draw a selection, move it and adjust its size with the visible corner and edge handles." },
    { question: "Will cropping change my original image?", answer: "No. The cropper creates a new output file. Your original file on the device is not overwritten." },
    { question: "Which formats can I use?", answer: "The cropper accepts JPG/JPEG, PNG and WebP. The exported crop keeps the source image's format." },
    { question: "Can I keep the crop proportions?", answer: "Yes. Use the aspect-ratio preserve option. Stretch mode is available when you intentionally need exact dimensions that do not match the crop ratio." }
  ],
  "image-converter": [
    { question: "Which image formats can I convert?", answer: "The converter accepts JPG/JPEG, PNG and WebP and can export those same three formats." },
    { question: "What are the input limits?", answer: "The converter processes one image per run. Each input can be up to 25 MB and 40 megapixels." },
    { question: "Does renaming a JPG file to PNG convert it?", answer: "No. Renaming changes only the filename. The converter creates new image data encoded in the selected output format." },
    { question: "Will a transparent image stay transparent?", answer: "PNG and WebP can preserve transparency. JPG does not support transparency, so transparent areas are filled with white." },
    { question: "Can I convert multiple files at once?", answer: "The current converter processes one image per run. Use the separate Bulk Image Resizer for supported multi-image resizing." },
    { question: "Can I set a target file size?", answer: "For JPG and WebP, enter a target size and the converter makes several encoding attempts to reach or get below it. This is best-effort, not an exact guarantee. PNG does not support target-size matching." },
    { question: "Are images uploaded to a server?", answer: "No. Conversion uses browser-side image processing. The selected image is not intentionally uploaded to PhotoSize's application servers." }
  ],
  "bulk-image-resizer": [
    { question: "How many images can I resize at once?", answer: "You can select up to 100 files, subject to the 25 MB per-file, 100 MB total, 40-megapixel per-image and 50-megapixel per-batch limits. Each exported image is limited to 12,000 pixels per side and 40 megapixels." },
    { question: "How do I download the resized images?", answer: "The processed files are packaged into one ZIP archive. Download and extract it using your device's file manager." },
    { question: "Can I resize different image formats together?", answer: "Yes. A batch can include JPG/JPEG, PNG and WebP files." },
    { question: "Will every output have identical dimensions?", answer: "The same maximum width and height are applied to each file. With aspect ratio preserved, portrait and landscape outputs can have different final dimensions." },
    { question: "Does target file size apply to the whole ZIP?", answer: "No. For JPG and WebP, the target is applied separately to each image; it is not a target for the combined ZIP archive. PNG does not support target-size matching." },
    { question: "Are my selected files uploaded?", answer: "No. Image processing and ZIP creation happen in your browser. The files are not intentionally uploaded to PhotoSize's application servers." }
  ],
  "jpg-to-pdf": [
    { question: "Can I combine several JPG images into one PDF?", answer: "Yes. Add multiple JPG or JPEG files, arrange their order and convert them into one PDF document." },
    { question: "Can I change the order of PDF pages?", answer: "Yes. Use the Move Up and Move Down controls beside the selected images before starting the conversion." },
    { question: "Does the tool accept PNG or WebP images?", answer: "No. The current Image to PDF tool accepts JPG/JPEG files only. Convert other formats to JPG before adding them." },
    { question: "What are the upload, image and PDF output limits?", answer: "You can add up to 100 JPG/JPEG images, with a 25 MB per-image limit, 100 MB total input limit, 40 megapixels per image and 60 megapixels total. The tool creates A4 image-based PDF pages, downsamples images so the longest side is at most 2,400 pixels and encodes them as JPEG. The optional target PDF size is approximate and is not guaranteed." },
    { question: "Are my photos uploaded to PhotoSize?", answer: "No. The PDF is generated in your browser. The selected JPG files are not intentionally uploaded to PhotoSize's application servers." }
  ]
};
