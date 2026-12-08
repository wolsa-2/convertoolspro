export const TOOL_SEO_META: Record<string, { title: string; description: string }> = {
  "image-compressor": { title: "Compress Image Online Free in Your Browser | PhotoSize", description: "Compress JPG, PNG and WebP images in your browser. Choose an output format and set an approximate target size for JPG or WebP, then download the result." },
  "image-resizer": { title: "Resize Image Online in Pixels, CM and Inches | PhotoSize", description: "Resize images online by pixels, centimetres or inches. Set DPI, adjust width and height, preserve proportions and download your resized image." },
  "image-cropper": { title: "Crop Image Online Free with Manual Selection | PhotoSize", description: "Crop images online with a mouse or touch. Draw, move and resize the crop area, set output dimensions and download your edited image in seconds, free." },
  "image-converter": { title: "Convert JPG, PNG and WebP Images Online | PhotoSize", description: "Convert JPG, PNG and WebP images in your browser. Choose an output format and set a best-effort target size for JPG or WebP, then download the result." },
  "bulk-image-resizer": { title: "Bulk Image Resizer Online for Multiple Photos | PhotoSize", description: "Resize multiple JPG, PNG and WebP images together. Apply shared dimensions, preserve proportions and download your processed files in a ZIP." },
  "jpg-to-pdf": { title: "Image to PDF Converter Online for JPG Photos | PhotoSize", description: "Convert JPG images to one PDF online. Add multiple photos, arrange their page order and create a PDF in your browser without uploading the files." }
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
    { question: "Can I keep the original aspect ratio?", answer: "Yes. Keep the aspect-ratio control enabled to preserve proportions. Turn it off only if you intentionally want to stretch the image." },
    { question: "Does the exported file contain print DPI metadata?", answer: "No. DPI is used for the CM and IN to pixel calculation; the tool does not currently write print-DPI metadata into the exported image." },
    { question: "Which formats are supported?", answer: "The resizer accepts JPG/JPEG, PNG and WebP and can export JPG, PNG or WebP. Inputs are limited to 25 MB and 40 megapixels; output is limited to 12,000 pixels per side and 40 megapixels. Target-size matching is best-effort for JPG and WebP only; PNG does not support it." },
    { question: "Will enlarging a small image improve its quality?", answer: "No. Upscaling adds pixels but cannot restore details that were not present in the original image." }
  ],
  "image-cropper": [
    { question: "Can I crop with my finger on a phone?", answer: "Yes. The crop selection supports touch interaction on compatible mobile browsers, as well as mouse input on desktop." },
    { question: "Can I move and resize the crop area?", answer: "Yes. Draw a selection, move it and adjust its size with the visible corner and edge handles." },
    { question: "Will cropping change my original image?", answer: "No. The cropper creates a new output file. Your original file on the device is not overwritten." },
    { question: "Which formats can I use?", answer: "The cropper accepts JPG/JPEG, PNG and WebP. The exported crop keeps the source image's format. Inputs are limited to 25 MB and 40 megapixels; output is limited to 12,000 pixels per side and 40 megapixels." },
    { question: "Can I keep the crop proportions?", answer: "Yes. Use the aspect-ratio preserve option. Stretch mode is available when you intentionally need exact dimensions that do not match the crop ratio." }
  ],
  "image-converter": [
    { question: "Which image formats can I convert?", answer: "The converter accepts JPG/JPEG, PNG and WebP and can export those same three formats. It processes one image per run, with a 25 MB and 40-megapixel input limit." },
    { question: "Does renaming a JPG file to PNG convert it?", answer: "No. Renaming changes only the filename. The converter creates new image data encoded in the selected output format." },
    { question: "Will a transparent image stay transparent?", answer: "PNG and WebP can preserve transparency. JPG does not support transparency, so transparent areas are filled with white." },
    { question: "Can I convert multiple files at once?", answer: "The current converter processes one image per run. Use the separate Bulk Image Resizer for supported multi-image resizing. Target-size matching is best-effort for JPG and WebP; PNG does not support it." },
    { question: "Are images uploaded to a server?", answer: "No. Conversion uses browser-side image processing. The selected image is not intentionally uploaded to PhotoSize's application servers." }
  ],
  "bulk-image-resizer": [
    { question: "How many images can I resize at once?", answer: "You can select up to 100 files, subject to the 25 MB per-file, 100 MB total, 40-megapixel per-image and 50-megapixel per-batch limits. Each exported image is limited to 12,000 pixels per side and 40 megapixels." },
    { question: "How do I download the resized images?", answer: "The processed files are packaged into one ZIP archive. Download and extract it using your device's file manager." },
    { question: "Can I resize different image formats together?", answer: "Yes. A batch can include JPG/JPEG, PNG and WebP files." },
    { question: "Will every output have identical dimensions?", answer: "The same maximum width and height are applied to each file. With aspect ratio preserved, portrait and landscape outputs can have different final dimensions." },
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
