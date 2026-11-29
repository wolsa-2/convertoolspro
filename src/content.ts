export const TOOLS_SEO_CONTENT: Record<string, string> = {
  "character-counter": `
    <h2>About Character Counter</h2>
    <p>Our Character Counter is a powerful, real-time text analysis tool designed for writers, students, and digital marketers. It provides instant feedback on your text's length, helping you stay within specific limits for social media, SEO meta tags, or academic assignments.</p>
    
    <h2>How to Use the Character Counter</h2>
    <ol>
      <li>Paste your text into the large input area or start typing directly.</li>
      <li>Watch the statistics update instantly as you type.</li>
      <li>Check the total character count (including spaces).</li>
      <li>Review the word count for a quick overview of your content's length.</li>
      <li>See the line count to understand the structure of your text.</li>
      <li>Copy the analyzed text or clear the field to start a new project.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>SEO Optimization:</strong> Ensure your meta titles (under 60 chars) and descriptions (under 160 chars) are perfect for Google.</li>
      <li><strong>Social Media:</strong> Draft tweets within the 280-character limit or Instagram captions that don't get truncated.</li>
      <li><strong>Academic Writing:</strong> Stay within strict word counts for essays and research papers.</li>
      <li><strong>Programming:</strong> Check the length of strings for database constraints or API requirements.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Does this tool count spaces?</h3>
      <p>Yes, our tool provides a total character count that includes spaces, as this is the standard requirement for most platforms.</p>
    </div>
    <div class="faq-item">
      <h3>Is my text saved on your servers?</h3>
      <p>No. Like all our tools, the Character Counter processes everything locally in your browser. Your text never leaves your device.</p>
    </div>
  `,
  "password-generator": `
    <h2>About Password Generator</h2>
    <p>In an era of increasing cyber threats, a strong password is your first line of defense. Our Password Generator creates cryptographically secure, random strings that are virtually impossible to guess or brute-force.</p>
    
    <h2>How to Use the Password Generator</h2>
    <ol>
      <li>Choose your desired password length (we recommend at least 16 characters).</li>
      <li>Toggle the inclusion of uppercase letters, lowercase letters, numbers, and symbols.</li>
      <li>Click the "Generate Password" button to create a new random string.</li>
      <li>Use the "Copy" button to save the password to your clipboard.</li>
      <li>Generate multiple passwords until you find one that suits your needs.</li>
      <li>Immediately save the password in your preferred password manager.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Account Security:</strong> Create unique, strong passwords for every online service you use.</li>
      <li><strong>Wi-Fi Security:</strong> Generate a complex WPA2/WPA3 key for your home or office network.</li>
      <li><strong>Database Credentials:</strong> Secure your backend systems with random, high-entropy strings.</li>
      <li><strong>API Keys:</strong> Generate secure tokens for your own applications and services.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Are the generated passwords truly random?</h3>
      <p>Yes, we use the browser's built-in <code>crypto.getRandomValues()</code> API, which provides high-quality, cryptographically secure randomness.</p>
    </div>
    <div class="faq-item">
      <h3>Can you see the passwords I generate?</h3>
      <p>Absolutely not. The generation happens entirely on your local machine. We have no way of seeing or storing your passwords.</p>
    </div>
  `,
  "base64-codec": `
    <h2>About Base64 Encode/Decode</h2>
    <p>Base64 is a group of binary-to-text encoding schemes that represent binary data in an ASCII string format. Our tool provides a simple, fast way to encode or decode text, making it easier to transmit data over media that are designed to deal with textual data.</p>
    
    <h2>How to Use the Base64 Tool</h2>
    <ol>
      <li>Select whether you want to "Encode" or "Decode" from the toggle.</li>
      <li>Enter your raw text or Base64 string into the input field.</li>
      <li>The tool will automatically process your input in real-time.</li>
      <li>Review the output in the result area below.</li>
      <li>Use the "Copy" button to quickly grab the result.</li>
      <li>Clear the input to perform another conversion.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Data Transmission:</strong> Encode complex data strings for inclusion in URLs or hidden form fields.</li>
      <li><strong>Email Attachments:</strong> Understand how binary files are represented in email protocols.</li>
      <li><strong>Web Development:</strong> Decode Base64 strings found in CSS or HTML source code.</li>
      <li><strong>API Integration:</strong> Encode credentials for Basic Authentication headers.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Is Base64 a form of encryption?</h3>
      <p>No. Base64 is an encoding scheme, not encryption. It is easily reversible and provides no security or secrecy.</p>
    </div>
    <div class="faq-item">
      <h3>Can I encode images here?</h3>
      <p>This specific tool is for text. For images, please use our dedicated "Image to Base64" tool found in the Image category.</p>
    </div>
  `,
  "json-formatter": `
    <h2>About JSON Formatter</h2>
    <p>JSON (JavaScript Object Notation) is the standard for data exchange on the web. However, raw JSON is often minified and unreadable. Our JSON Formatter helps you beautify, minify, and validate your JSON data instantly.</p>
    
    <h2>How to Use the JSON Formatter</h2>
    <ol>
      <li>Paste your raw or messy JSON code into the input editor.</li>
      <li>Click "Beautify" to add indentation and make the code human-readable.</li>
      <li>Click "Minify" to remove all whitespace for production use.</li>
      <li>Check for syntax errors—the tool will highlight any issues in your JSON.</li>
      <li>Use the "Copy" button to save the formatted result.</li>
      <li>Use the "Clear" button to start fresh with a new payload.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>API Debugging:</strong> Paste messy responses from your API to understand the data structure.</li>
      <li><strong>Config Management:</strong> Format <code>package.json</code> or <code>config.json</code> files for better readability.</li>
      <li><strong>Data Preparation:</strong> Minify JSON files before deploying them to a production server to save bandwidth.</li>
      <li><strong>Learning:</strong> Study the structure of complex JSON objects by visualizing them clearly.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Does this tool validate my JSON?</h3>
      <p>Yes, if your JSON is malformed, the tool will display an error message helping you identify the syntax issue.</p>
    </div>
    <div class="faq-item">
      <h3>Is there a limit to the JSON size?</h3>
      <p>While we can handle very large payloads, extremely massive files (hundreds of MBs) might slow down your browser. For most daily tasks, it is lightning fast.</p>
    </div>
  `,
  "qr-generator": `
    <h2>About QR Code Generator</h2>
    <p>QR codes are a convenient way to bridge the gap between the physical and digital worlds. Our generator allows you to create high-quality, custom QR codes for URLs, text, or contact information in seconds.</p>
    
    <h2>How to Use the QR Generator</h2>
    <ol>
      <li>Enter the URL or text you want to encode into the input field.</li>
      <li>Adjust the size of the QR code if needed.</li>
      <li>The QR code will update instantly as you change the input.</li>
      <li>Test the code with your smartphone camera to ensure it works correctly.</li>
      <li>Right-click the generated image to save it to your computer.</li>
      <li>Clear the input to generate a different code.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Marketing:</strong> Add QR codes to business cards, flyers, or posters to link to your website.</li>
      <li><strong>Contact Sharing:</strong> Create a QR code that links to your digital portfolio or LinkedIn profile.</li>
      <li><strong>Event Management:</strong> Use QR codes on tickets or signage for quick check-ins.</li>
      <li><strong>Personal Use:</strong> Share your Wi-Fi password or a specific location with friends easily.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Do these QR codes expire?</h3>
      <p>No. These are static QR codes, meaning the data is encoded directly into the pattern. They will work forever as long as the link remains active.</p>
    </div>
    <div class="faq-item">
      <h3>Can I customize the colors?</h3>
      <p>Currently, we provide standard high-contrast black and white codes for maximum compatibility with all scanners.</p>
    </div>
  `,
  "case-converter": `
    <h2>About Case Converter</h2>
    <p>Consistency in text casing is crucial for professional writing and clean code. Our Case Converter allows you to transform your text into various formats like UPPERCASE, lowercase, camelCase, snake_case, and more with a single click.</p>
    
    <h2>How to Use the Case Converter</h2>
    <ol>
      <li>Paste your text into the input area.</li>
      <li>Choose your desired format (e.g., "UPPERCASE", "lowercase", "Title Case").</li>
      <li>For developers, select "camelCase", "snake_case", or "PascalCase".</li>
      <li>The text will be converted instantly in the output field.</li>
      <li>Click the "Copy" button to save the result.</li>
      <li>Use the "Clear" button to start over with new text.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Content Creation:</strong> Quickly fix accidental CAPS LOCK text or format blog titles into Title Case.</li>
      <li><strong>Programming:</strong> Convert variable names between different naming conventions (e.g., snake_case to camelCase).</li>
      <li><strong>Data Entry:</strong> Standardize a list of names or addresses into a consistent format.</li>
      <li><strong>Social Media:</strong> Create stylized text for bios or posts.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Does it support multi-line text?</h3>
      <p>Yes, the converter works perfectly with multi-line paragraphs and lists.</p>
    </div>
    <div class="faq-item">
      <h3>What is Title Case?</h3>
      <p>Title Case capitalizes the first letter of every word, which is the standard format for book and article titles.</p>
    </div>
  `,
  "hash-generator": `
    <h2>About Hash Generator</h2>
    <p>Cryptographic hashing is a fundamental part of data integrity and security. Our Hash Generator allows you to create MD5, SHA-1, SHA-256, and SHA-512 hashes from any text input locally in your browser.</p>
    
    <h2>How to Use the Hash Generator</h2>
    <ol>
      <li>Type or paste your text into the input field.</li>
      <li>Select your preferred hashing algorithm (we recommend SHA-256 for security).</li>
      <li>The hash will be generated instantly as you type.</li>
      <li>Review the hexadecimal output in the result box.</li>
      <li>Use the "Copy" button to grab the hash.</li>
      <li>Clear the input to generate a hash for a different string.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Data Integrity:</strong> Generate a hash for a file or string to verify it hasn't been tampered with.</li>
      <li><strong>Password Security:</strong> Understand how passwords are stored securely in databases.</li>
      <li><strong>Digital Signatures:</strong> Create unique identifiers for digital assets.</li>
      <li><strong>Development:</strong> Generate unique keys for caching or indexing data.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Can I reverse a hash?</h3>
      <p>No. Hashing is a one-way process. You cannot "decrypt" a hash to get the original text back.</p>
    </div>
    <div class="faq-item">
      <h3>Which algorithm should I use?</h3>
      <p>For security-sensitive tasks, always use SHA-256 or higher. MD5 and SHA-1 are considered weak and should only be used for non-security tasks like checksums.</p>
    </div>
  `,
  "bionic-reading": `
    <h2>About Bionic Reading</h2>
    <p>Bionic Reading is a new method that facilitates the reading process by guiding the eyes through text with artificial fixation points. By bolding the first few letters of each word, it helps your brain recognize words faster, improving both speed and focus.</p>
    
    <h2>How to Use Bionic Reading</h2>
    <ol>
      <li>Paste the text you want to read into the input area.</li>
      <li>The tool will instantly convert it into the Bionic Reading format.</li>
      <li>Read the text in the output area to experience the increased focus.</li>
      <li>Adjust the input text as needed to see the effect on different content.</li>
      <li>Copy the formatted text if you want to use it in another application.</li>
      <li>Clear the input to start a new reading session.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Studying:</strong> Process dense academic papers or technical documentation more efficiently.</li>
      <li><strong>Accessibility:</strong> Many users with ADHD or dyslexia find Bionic Reading helps them stay focused on the text.</li>
      <li><strong>Speed Reading:</strong> Train your brain to recognize words faster and reduce subvocalization.</li>
      <li><strong>Content Review:</strong> Quickly skim through long drafts or reports without losing the main points.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Does it work for all languages?</h3>
      <p>It works best for Latin-based languages (English, Spanish, French, etc.) where word structure follows standard patterns.</p>
    </div>
    <div class="faq-item">
      <h3>Can I export the formatted text?</h3>
      <p>Yes, you can copy the output, though the bolding effect depends on the destination application's support for rich text or HTML.</p>
    </div>
  `,
  "webcam-test": `
    <h2>About Webcam Test</h2>
    <p>Before an important meeting or stream, it's vital to ensure your hardware is working correctly. Our Webcam Test tool provides a private, secure way to check your camera and microphone functionality directly in your browser.</p>
    
    <h2>How to Use the Webcam Test</h2>
    <ol>
      <li>Click the "Start Test" or "Allow Camera" button when prompted.</li>
      <li>Grant the browser permission to access your camera and microphone.</li>
      <li>Check the live video feed to ensure your camera is clear and correctly positioned.</li>
      <li>Speak into your microphone and watch the volume meter to verify audio input.</li>
      <li>Review the detected device information (name, resolution).</li>
      <li>Click "Stop Test" to disconnect the camera and microphone when finished.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Meeting Prep:</strong> Verify your setup before joining a Zoom, Teams, or Google Meet call.</li>
      <li><strong>Hardware Troubleshooting:</strong> Determine if a camera issue is hardware-related or software-specific.</li>
      <li><strong>Stream Setup:</strong> Check your lighting and framing before going live on Twitch or YouTube.</li>
      <li><strong>Privacy Check:</strong> Ensure your camera isn't being used by other background processes.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Do you record my video or audio?</h3>
      <p>Never. The stream is processed entirely within your browser and is never sent to any server. Your privacy is 100% protected.</p>
    </div>
    <div class="faq-item">
      <h3>Why isn't my camera showing up?</h3>
      <p>Ensure you've granted the necessary permissions in your browser settings and that no other application is currently using the camera.</p>
    </div>
  `,
  "image-placeholder": `
    <h2>About Image Placeholder</h2>
    <p>In the fast-paced world of web development, speed and efficiency are paramount. Our Image Placeholder generator allows you to create custom images for your wireframes and prototypes instantly.</p>
    
    <h2>How to Use the Image Placeholder Tool</h2>
    <ol>
      <li>Enter your desired width and height in pixels.</li>
      <li>Customize the background color to match your design.</li>
      <li>Choose a contrasting text color for the label.</li>
      <li>Add custom text to identify the section (e.g., "Hero Banner").</li>
      <li>The placeholder updates in real-time as you change the settings.</li>
      <li>Download the image or copy the dynamic URL for use in your code.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Wireframing:</strong> Reserve space for images in your initial layouts before final assets are ready.</li>
      <li><strong>UI Prototyping:</strong> Test how different image sizes affect your responsive design.</li>
      <li><strong>Email Templates:</strong> Use placeholders to test the layout of HTML emails.</li>
      <li><strong>Documentation:</strong> Create clear diagrams or examples for technical guides.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Can I use the URL directly in my HTML?</h3>
      <p>Yes! Our tool provides a dynamic URL that you can paste into your <code>&lt;img src="..."&gt;</code> tags for instant results.</p>
    </div>
    <div class="faq-item">
      <h3>Is this tool free for commercial use?</h3>
      <p>Yes, all images generated are free to use in both personal and commercial projects.</p>
    </div>
  `,
  "image-to-base64": `
    <h2>About Image to Base64</h2>
    <p>Converting images to Base64 strings allows you to embed visual assets directly into your HTML or CSS files. This can reduce the number of HTTP requests and improve the loading performance of small icons or critical UI elements.</p>
    
    <h2>How to Use the Image to Base64 Tool</h2>
    <ol>
      <li>Drag and drop your image file or click to select one from your computer.</li>
      <li>The tool will instantly process the image locally in your browser.</li>
      <li>Review the generated Base64 string in the output area.</li>
      <li>Choose between the raw string or a ready-to-use Data URL.</li>
      <li>Click the "Copy" button to save the result to your clipboard.</li>
      <li>Clear the tool to process a different image.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Web Performance:</strong> Embed small icons or logos directly in CSS to eliminate extra network requests.</li>
      <li><strong>Email Design:</strong> Include images in HTML emails without relying on external hosting.</li>
      <li><strong>Single-File Apps:</strong> Create portable HTML files that include all necessary visual assets.</li>
      <li><strong>Data Storage:</strong> Store small images directly in database text fields.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Does Base64 increase the file size?</h3>
      <p>Yes, Base64 encoding typically increases the data size by about 33%. It is best used for small assets where the benefit of fewer HTTP requests outweighs the size increase.</p>
    </div>
    <div class="faq-item">
      <h3>Are my images uploaded to your server?</h3>
      <p>No. The conversion happens entirely within your browser. Your images never leave your device.</p>
    </div>
  `,
  "pdf-metadata": `
    <h2>About PDF Metadata</h2>
    <p>PDF files often contain "hidden" information like the author's name, creation date, and the software used. This read-only tool lets you inspect document details before sharing or archiving a PDF.</p>
    
    <h2>How to Use the PDF Metadata Tool</h2>
    <ol>
      <li>Upload your PDF file by dragging it into the drop zone.</li>
      <li>Review the displayed metadata, including title, author, subject, creator, producer, dates, and page count.</li>
      <li>Remove the current file and select another PDF when finished.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Privacy Review:</strong> Check whether author names or software details are present before sharing a document.</li>
      <li><strong>Document Review:</strong> Inspect title, author, subject, creator, and producer fields.</li>
      <li><strong>Archiving:</strong> Check creation and modification dates before organizing documents.</li>
      <li><strong>Organization:</strong> Sort and compare documents using their available metadata details.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Is my PDF data safe?</h3>
      <p>Yes. All processing happens locally in your browser. Your PDF files are never uploaded to our servers.</p>
    </div>
    <div class="faq-item">
      <h3>Can I remove all metadata?</h3>
      <p>No. This tool currently displays metadata only; it does not edit or remove metadata. Use a dedicated PDF editor for those changes.</p>
    </div>
  `,
  "jpg-to-pdf": `
    <h2>About JPG to PDF</h2>
    <p>Consolidating multiple images into a single PDF document is a common task for professional and personal organization. Our tool allows you to merge multiple JPG or PNG files into a clean, high-quality PDF in seconds.</p>
    
    <h2>How to Use the JPG to PDF Tool</h2>
    <ol>
      <li>Select or drag and drop multiple image files into the tool.</li>
      <li>Use the "Move Up" or "Move Down" buttons to arrange the images in your desired order.</li>
      <li>Remove any unwanted images from the list.</li>
      <li>Click the "Convert to PDF" button to generate the document.</li>
      <li>The PDF will be generated locally and downloaded automatically.</li>
      <li>Clear the tool to start a new conversion project.</li>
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
      <p>There is no hard limit, but processing hundreds of high-resolution images at once may require more system memory. For most tasks, it is extremely fast.</p>
    </div>
    <div class="faq-item">
      <h3>Are my photos private?</h3>
      <p>Yes. The conversion happens entirely in your browser. Your images are never uploaded to any server.</p>
    </div>
  `,
  "tweet-generator": `
    <h2>About Tweet Generator</h2>
    <p>Our Tweet Generator is a fun and creative tool for making realistic social media mockups. It's perfect for designers, marketers, and meme creators who want to visualize social media interactions without needing a live account.</p>
    
    <h2>How to Use the Tweet Generator</h2>
    <ol>
      <li>Enter the display name and handle for the profile.</li>
      <li>Upload a profile picture or use a placeholder.</li>
      <li>Type the content of the tweet in the main text area.</li>
      <li>Customize the engagement metrics (Retweets, Quotes, Likes).</li>
      <li>Choose the date and time for the tweet.</li>
      <li>Download the final image as a PNG to share or use in your designs.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>UI/UX Design:</strong> Create realistic social media feeds for app prototypes.</li>
      <li><strong>Marketing:</strong> Brainstorm and visualize viral content ideas for your brand.</li>
      <li><strong>Education:</strong> Use mock tweets to teach digital literacy or social media history.</li>
      <li><strong>Entertainment:</strong> Create harmless memes and jokes to share with friends.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>Is this for real tweeting?</h3>
      <p>No. This tool generates an image that looks like a tweet. It does not post anything to the actual X (Twitter) platform.</p>
    </div>
    <div class="faq-item">
      <h3>Can I use this for misinformation?</h3>
      <p>No. We strictly prohibit the use of this tool for deception, impersonation, or spreading false information. Please use it responsibly.</p>
    </div>
  `,
  "html-entities": `
    <h2>About HTML Entities</h2>
    <p>HTML entities are used to display reserved characters (like &lt;, &gt;, and &amp;) or special symbols in web browsers. Our tool allows you to easily encode or decode these entities to ensure your web content renders correctly.</p>
    
    <h2>How to Use the HTML Entities Tool</h2>
    <ol>
      <li>Select whether you want to "Encode" or "Decode" from the toggle.</li>
      <li>Paste your text or HTML code into the input field.</li>
      <li>The tool will automatically process the text in real-time.</li>
      <li>Review the result in the output area.</li>
      <li>Use the "Copy" button to save the result.</li>
      <li>Clear the input to perform another conversion.</li>
    </ol>

    <h2>Example Use Cases</h2>
    <ul>
      <li><strong>Web Development:</strong> Safely display code snippets on your blog or website.</li>
      <li><strong>Data Sanitization:</strong> Encode user input to prevent XSS (Cross-Site Scripting) attacks.</li>
      <li><strong>Content Management:</strong> Fix broken symbols or characters in your CMS.</li>
      <li><strong>Email Templates:</strong> Ensure special characters are correctly represented in HTML emails.</li>
    </ul>

    <h2>Frequently Asked Questions</h2>
    <div class="faq-item">
      <h3>What is the difference between encoding and decoding?</h3>
      <p>Encoding turns characters like "&lt;" into "&amp;lt;", while decoding turns "&amp;lt;" back into "&lt;".</p>
    </div>
    <div class="faq-item">
      <h3>Does it support all HTML5 entities?</h3>
      <p>Yes, we support a wide range of standard HTML5 entities, including common symbols and accented characters.</p>
    </div>
  `,

  "merge-pdf": `
    <h2>About Merge PDF</h2>
    <p>Merge PDF combines two or more PDF documents into one file. Select the source PDFs, process them together, and download the combined document.</p>
    <h2>How to Merge PDF Files</h2>
    <ol>
      <li>Select at least two PDF files from your device.</li>
      <li>Add any additional PDF files you want to include.</li>
      <li>Start processing to combine the documents in the selected order.</li>
      <li>Download the merged PDF and check the resulting page sequence.</li>
    </ol>
    <h2>Privacy and processing</h2>
    <p>The current PDF operation uses browser-side PDF processing. Keep the original files until you have checked the merged document.</p>
  `,
  "split-pdf": `
    <h2>About Split PDF</h2>
    <p>Split PDF separates a multi-page PDF into individual one-page PDF files. Upload one PDF, process it, and download the page files you need.</p>
    <h2>How to Split a PDF</h2>
    <ol>
      <li>Select one PDF file from your device.</li>
      <li>Review the selected file and start processing.</li>
      <li>PhotoSize creates a separate PDF for each page.</li>
      <li>Download the individual page files from the results.</li>
    </ol>
    <h2>Important limits</h2>
    <p>The current browser-based splitter supports PDFs with up to 100 pages to help maintain mobile browser stability. A one-page PDF cannot be split into separate pages.</p>
    <h2>Privacy and processing</h2>
    <p>The current PDF operation uses browser-side PDF processing. Keep the original file until you have checked the downloaded pages.</p>
  `,
  "rotate-pdf": `
    <h2>About Rotate PDF</h2>
    <p>Rotate PDF changes the page orientation of a PDF by rotating every page 90 degrees at a time. It is useful when scanned or saved pages appear sideways.</p>
    <h2>How to Rotate a PDF</h2>
    <ol>
      <li>Select one PDF file from your device.</li>
      <li>Check that the correct document is selected.</li>
      <li>Start processing to rotate each page by 90 degrees.</li>
      <li>Download the rotated PDF and review its pages.</li>
    </ol>
    <h2>Supported workflow</h2>
    <p>The current tool processes one PDF at a time and applies the rotation to every page in that document.</p>
    <h2>Privacy and processing</h2>
    <p>The current PDF operation uses browser-side PDF processing. Keep your original file until you have verified the rotated copy.</p>
  `,
  "watermark-pdf": `
    <h2>About Watermark PDF</h2>
    <p>Watermark PDF adds a text watermark to the pages of a PDF. You can edit the watermark text before processing; the default text is PhotoSize.</p>
    <h2>How to Add a PDF Watermark</h2>
    <ol>
      <li>Select one PDF file from your device.</li>
      <li>Enter the watermark text. The current input accepts up to 80 characters.</li>
      <li>Start processing to apply the text to each page.</li>
      <li>Download the watermarked PDF and check the result.</li>
    </ol>
    <h2>Watermark details</h2>
    <p>The current tool applies semi-transparent text to each page and processes one PDF at a time.</p>
    <h2>Privacy and processing</h2>
    <p>The current PDF operation uses browser-side PDF processing. Keep your original document until you have reviewed the watermarked copy.</p>
  `,
  "resize-to-kb": `
    <h2>Resize an Image to a Specific KB Size</h2>
    <p>PhotoSize helps you reduce an image to a target file size for online forms, applications, email attachments and websites. Choose a target such as 20 KB, 50 KB, 100 KB or 200 KB, then process the image in your browser.</p>
    <h2>How to Resize an Image to KB</h2>
    <ol><li>Select a JPG, PNG or browser-supported image.</li><li>Choose a target file size in KB.</li><li>Process the image and review the output size.</li><li>Download the result if it meets your requirement.</li></ol>
    <h2>Frequently Asked Questions</h2>
    <div class="faq-item"><h3>Can every image reach 20 KB?</h3><p>Not always. Complex images or large dimensions may not reach a very small target without substantial quality loss. Try a larger target when needed.</p></div>
    <div class="faq-item"><h3>Are images uploaded?</h3><p>Image processing runs locally in your browser. The selected image is not sent to PhotoSize servers by this tool.</p></div>
  `,
  "image-compressor": `
    <h2>Compress Images Online</h2>
    <p>Use the PhotoSize Image Compressor to reduce image file size while controlling output quality. Compression can make images easier to upload, share, store and use on websites.</p>
    <h2>How to Compress an Image</h2>
    <ol><li>Select an image from your device.</li><li>Choose the output format and quality level.</li><li>Process the image and compare the resulting file size.</li><li>Download the compressed image.</li></ol>
    <h2>Supported Output Formats</h2>
    <p>Choose JPG, PNG or WebP when supported by your browser. JPG is useful for photographs, PNG preserves transparency, and WebP can provide efficient web images.</p>
    <h2>Frequently Asked Questions</h2>
    <div class="faq-item"><h3>Does compression reduce quality?</h3><p>Lossy formats such as JPG and WebP can trade some visual detail for smaller files. PNG is generally lossless.</p></div>
    <div class="faq-item"><h3>Are my photos private?</h3><p>Processing takes place in your browser. Your selected image is not uploaded to PhotoSize servers.</p></div>
  `,
  "image-resizer": `
    <h2>Resize Images by Pixels</h2>
    <p>Change an image's width and height to exact pixel dimensions for websites, forms, profile images, documents and social media. Use the aspect-ratio lock to keep proportions consistent.</p>
    <h2>How to Resize an Image</h2>
    <ol><li>Upload an image from your device.</li><li>Enter the required width and height in pixels.</li><li>Keep the aspect ratio locked to avoid stretching, or unlock it for custom dimensions.</li><li>Process and download the resized image.</li></ol>
    <h2>Frequently Asked Questions</h2>
    <div class="faq-item"><h3>What does image dimension mean?</h3><p>Image dimensions describe the number of pixels across its width and height.</p></div>
    <div class="faq-item"><h3>Will resizing change file size?</h3><p>Changing pixel dimensions usually changes the output file size, but the final size also depends on the image format and compression settings.</p></div>
  `,
  "image-cropper": `
    <h2>Crop and Rotate Images</h2>
    <p>Prepare images for profiles, posts, presentations and websites with common aspect-ratio presets. Rotate images left or right before saving the result.</p>
    <h2>How to Crop an Image</h2>
    <ol><li>Select an image.</li><li>Choose a crop ratio such as square, 4:3, 16:9 or portrait.</li><li>Rotate the image if required.</li><li>Process the crop and download the result.</li></ol>
    <h2>Frequently Asked Questions</h2>
    <div class="faq-item"><h3>What is an aspect ratio?</h3><p>An aspect ratio describes the proportional relationship between an image's width and height, such as 1:1 or 16:9.</p></div>
    <div class="faq-item"><h3>Does cropping upload my image?</h3><p>No. The crop is rendered locally in your browser.</p></div>
  `,
  "image-converter": `
    <h2>Convert Images Between JPG, PNG and WebP</h2>
    <p>Convert common image formats for compatibility, sharing and web publishing. PhotoSize supports JPG, PNG and WebP output through your browser's image canvas.</p>
    <h2>How to Convert an Image</h2>
    <ol><li>Select the image you want to convert.</li><li>Choose JPG, PNG or WebP as the output format.</li><li>Process the image and review the result.</li><li>Download the converted file.</li></ol>
    <h2>Which Format Should You Choose?</h2>
    <ul><li><strong>JPG:</strong> A common choice for photographs and smaller files.</li><li><strong>PNG:</strong> Useful when transparency or lossless output is needed.</li><li><strong>WebP:</strong> A modern web format that can offer efficient compression.</li></ul>
    <h2>Frequently Asked Questions</h2>
    <div class="faq-item"><h3>Can JPG preserve transparency?</h3><p>No. JPG does not support transparency. Transparent areas are flattened against white when exporting to JPG.</p></div>
  `,

};

export interface FAQItem {
  question: string;
  answer: string;
}

export const TOOLS_FAQ: Record<string, FAQItem[]> = {
  "character-counter": [
    {
      question: "Does this tool count spaces?",
      answer: "Yes, our tool provides a total character count that includes spaces, as this is the standard requirement for most social media and SEO platforms."
    },
    {
      question: "Is my text saved on your servers?",
      answer: "No. All processing happens locally in your browser. Your text never leaves your device and is not stored or shared."
    },
    {
      question: "Is there a limit to the text length?",
      answer: "We support texts up to several megabytes in size. For extremely long documents, your browser performance may be affected, but there is no hard numerical limit."
    }
  ],
  "password-generator": [
    {
      question: "Are the generated passwords truly random?",
      answer: "Yes, we use the browser's built-in cryptographic API (window.crypto.getRandomValues) to ensure high-quality, unpredictable randomness."
    },
    {
      question: "Can you see the passwords I generate?",
      answer: "No. The generation happens entirely on your local machine. We have no backend access to your generated strings."
    },
    {
      question: "What is the recommended password length?",
      answer: "For most accounts, we recommend at least 16 characters including uppercase, lowercase, numbers, and symbols for robust security."
    }
  ],
  "base64-codec": [
    {
      question: "Is Base64 a form of encryption?",
      answer: "No. Base64 is an encoding scheme used to represent binary data in text format. It provides no security and is easily reversible."
    },
    {
      question: "Can I encode images here?",
      answer: "This tool is for text. For images, please use our 'Image to Base64' tool in the sidebar or category list."
    },
    {
      question: "Are there any character limits?",
      answer: "You can process large amounts of text, but extremely large strings (over 50MB) may cause browser stutter during processing."
    }
  ],
  "json-formatter": [
    {
      question: "Does this tool validate my JSON?",
      answer: "Yes, if your JSON is malformed, the tool will highlight the error and help you fix syntax issues."
    },
    {
      question: "Is there a limit to the JSON size?",
      answer: "We can handle standard configuration and API response files up to several MBs with high speed and reliability."
    },
    {
      question: "What is the difference between Beautify and Minify?",
      answer: "Beautify adds whitespace and indentation for human readability. Minify removes all extra spaces to reduce file size for production."
    }
  ],
  "qr-generator": [
    {
      question: "Do these QR codes expire?",
      answer: "No. These are static QR codes. As long as the content (URLs or text) remains valid, the QR code will work forever."
    },
    {
      question: "Can I customize the colors?",
      answer: "Currently, we offer standard black-and-white codes to ensure maximum compatibility across all decoding hardware."
    },
    {
      question: "Does it support high error correction?",
      answer: "Yes, our generator includes standard error correction levels to ensure the code remains scannable even if slightly damaged or obscured."
    }
  ],
  "case-converter": [
    {
      question: "Does it support multi-line text?",
      answer: "Yes, the converter works perfectly with multiple paragraphs and preserves your line breaks."
    },
    {
      question: "What is Title Case?",
      answer: "Title Case capitalizes the first letter of each significant word, which is standard for book and article titles."
    },
    {
      question: "Are developer cases like camelCase supported?",
      answer: "Yes, we support camelCase, snake_case, PascalCase, and kebab-case for modern coding requirements."
    }
  ],
  "hash-generator": [
    {
      question: "Can I reverse a hash?",
      answer: "No. Hashing is a one-way cryptographic process. You cannot 'decrypt' a hash back into its original text."
    },
    {
      question: "Which algorithm should I use?",
      answer: "For standard security, SHA-256 is recommended. MD5 and SHA-1 are considered weak and should only be used for checksums."
    },
    {
      question: "Is hashing the same as encoding?",
      answer: "No. Encoding (like Base64) is reversible. Hashing (like SHA-256) is designed to be irreversible and unique to the input."
    }
  ],
  "bionic-reading": [
    {
      question: "Does it work for all languages?",
      answer: "It works best for Latin-based languages like English, Spanish, and French where word boundaries are clearly defined by spaces."
    },
    {
      question: "Can I export the formatted text?",
      answer: "Yes, you can copy the output. However, the bolding effect depends on whether the destination app supports HTML or rich text."
    },
    {
      question: "Does this really help with speed?",
      answer: "Many users report faster reading and better focus as the brain recognizes words more quickly using the fixation points."
    }
  ],
  "webcam-test": [
    {
      question: "Do you record my video or audio?",
      answer: "Never. The video stream is processed 100% locally in your browser and is never transmitted to any external server."
    },
    {
      question: "Why isn't my camera showing up?",
      answer: "Ensure you've granted browser permissions and that no other app (like Zoom or Teams) is currently occupying the camera."
    },
    {
      question: "Can I check my microphone here?",
      answer: "Yes, the tool includes a volume meter to verify audio input levels along with the visual video feed check."
    }
  ],
  "image-placeholder": [
    {
      question: "Can I use the URL directly in my HTML?",
      answer: "Yes! Our tool provides a dynamic URL that you can use in your <img> tags for rapid development and testing."
    },
    {
      question: "Is this tool free for commercial use?",
      answer: "Absolutely. All images generated can be used in personal, educational, and commercial projects without attribution."
    },
    {
      question: "What image formats are supported?",
      answer: "The dynamic URL generator primarily outputs SVG or standard web-compatible bitmap formats based on the configuration."
    }
  ],
  "image-to-base64": [
    {
      question: "Does Base64 increase file size?",
      answer: "Yes, Base64 encoding typically increases data size by about 33%. It is best for small icons or critical CSS assets."
    },
    {
      question: "Are my images uploaded to any server?",
      answer: "No. The conversion happens strictly in your browser using local resources. Your privacy is fully maintained."
    },
    {
      question: "Which formats are supported?",
      answer: "We support JPG, PNG, WEBP, and GIF formats for conversion to Base64 data strings."
    }
  ],
  "pdf-metadata": [
    {
      question: "Is my PDF data safe?",
      answer: "Yes. All metadata editing happens locally in your browser. Your PDF files are never uploaded to our servers."
    },
    {
      question: "Can I remove all metadata?",
      answer: "Yes, you can clear all fields (Author, Title, Creator) to effectively sanitize a document before sharing it."
    },
    {
      question: "Will this affect the PDF content?",
      answer: "No, this tool only modifies the descriptive metadata tags and does not alter the actual visual content or text of the document."
    }
  ],
  "jpg-to-pdf": [
    {
      question: "Is there a limit to the number of images?",
      answer: "There is no hard limit, though processing hundreds of high-res images at once may require more system RAM."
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
  "tweet-generator": [
    {
      question: "Is this for real tweeting?",
      answer: "No. This tool generates a realistic image mockup. It does not post anything to X (formerly Twitter)."
    },
    {
      question: "How do I download the tweet?",
      answer: "Once you've customized your tweet, click the download button to save the result as a high-quality PNG image."
    },
    {
      question: "Can I use external profile pictures?",
      answer: "Yes, you can upload any image to serve as the profile picture for your generated tweet mockup."
    }
  ],
  "html-entities": [
    {
      question: "What is horizontal encoding?",
      answer: "Encoding converts reserved characters like '<' into safe entities like '&lt;' so browsers render them correctly as text."
    },
    {
      question: "Does it support all HTML5 entities?",
      answer: "Yes, we support a comprehensive set of standard and extended HTML5 entities including mathematical symbols and accents."
    },
    {
      question: "Why use entities instead of raw text?",
      answer: "Entities prevent browsers from interpreting characters as code, protecting your site from layout breaks and XSS vulnerabilities."
    }
  ]


,

  "resize-to-kb": [
    { question: "Can every image reach 20 KB?", answer: "Not always. Complex images or large dimensions may need significant quality or dimension reduction. Try a larger target if the image cannot reach the requested size." },
    { question: "Which format is used for the KB output?", answer: "The current target-size workflow exports a JPEG image." }
  ],
  "image-compressor": [
    { question: "Can I control compression quality?", answer: "Yes. Adjust the quality slider before processing. Lower settings usually produce smaller files." },
    { question: "Which output formats are available?", answer: "You can export JPG, PNG or WebP when the browser supports the selected format." }
  ],
  "image-resizer": [
    { question: "Can I keep the original proportions?", answer: "Yes. Keep Lock aspect ratio enabled while changing width or height." },
    { question: "Are dimensions measured in pixels?", answer: "Yes. Enter the required image width and height in pixels." }
  ],
  "image-cropper": [
    { question: "Which crop ratios are available?", answer: "The tool includes free/original, square 1:1, landscape 4:3, wide 16:9 and portrait 3:4 presets." },
    { question: "Can I rotate an image?", answer: "Yes. Use the rotate-left and rotate-right controls before processing." }
  ],
  "image-converter": [
    { question: "Which image formats can I convert to?", answer: "Choose JPG, PNG or WebP as the output format." },
    { question: "Will PNG transparency remain when converting to JPG?", answer: "No. JPG does not support transparency, so transparent areas are flattened against white." }
  ],
};

export const STATIC_PAGES_CONTENT = {
  privacy: `
    <h1>Privacy Policy</h1>
    <p>Last Updated: March 7, 2026</p>
    <p>At PhotoSize, accessible from photosize.vercel.app, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by PhotoSize and how we use it.</p>
    
    <h2>Local Data Processing (Our Privacy Promise)</h2>
    <p>We take a unique approach to privacy that sets us apart from most online utility platforms. Many tools provided on our website (such as PDF Metadata analysis, Base64 encoding, and Hash generation) are designed to process data locally within your browser. Processing behavior can vary by feature, so review the relevant tool description before using sensitive files, passwords, or information.</p>
    
    <h2>Google AdSense and Cookies</h2>
    <p>We use Google AdSense to serve advertisements on our website. Google, as a third-party vendor, uses cookies to serve ads on PhotoSize. Google's use of advertising cookies enables it and its partners to serve ads to our users based on their visit to our site or other sites on the Internet.</p>
    <p>Users may choose to decline the use of personalized advertising by visiting Google's Ad Settings. For more information on how Google uses data, please visit <a href="https://policies.google.com/technologies/ads">Google's Advertising Policies</a>. We do not use these cookies for any purpose other than serving relevant advertisements to our users.</p>
    
    <h2>Log Files and Analytics</h2>
    <p>PhotoSize follows a standard procedure of using log files. These files log visitors when they visit websites. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable. The purpose of the information is for analyzing trends, administering the site, tracking users' movement on the website, and gathering demographic information.</p>
    
    <h2>Third-Party Privacy Policies</h2>
    <p>PhotoSize's Privacy Policy does not apply to other advertisers or websites. Thus, we are advising you to consult the respective Privacy Policies of these third-party ad servers for more detailed information. It may include their practices and instructions about how to opt-out of certain options.</p>
    
    <h2>Children's Information</h2>
    <p>Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity. PhotoSize does not knowingly collect any Personal Identifiable Information from children under the age of 13.</p>

    <h2>Consent</h2>
    <p>By using our website, you hereby consent to our Privacy Policy and agree to its terms.</p>
  `,
  terms: `
    <h1>Terms of Service</h1>
    <p>Welcome to PhotoSize!</p>
    <p>These terms and conditions outline the rules and regulations for the use of PhotoSize's Website, located at photosize.vercel.app.</p>
    
    <h2>Acceptance of Terms</h2>
    <p>By accessing this website, we assume you accept these terms and conditions. Do not continue to use PhotoSize if you do not agree to take all of the terms and conditions stated on this page. Your continued use of the site following the posting of changes to these terms will be deemed your acceptance of those changes.</p>
    
    <h2>License and Use of Tools</h2>
    <p>Unless otherwise stated, PhotoSize and/or its licensors own the intellectual property rights for all material on PhotoSize. All intellectual property rights are reserved. You may access this from PhotoSize for your own personal use subjected to restrictions set in these terms and conditions.</p>
    <p>Our tools are provided for your personal and professional use. You agree not to use these tools for any illegal or unauthorized purpose. Specifically, the Tweet Generator must only be used for entertainment, educational, and mockup purposes; any use for deception, impersonation, or spreading misinformation is strictly prohibited and may result in a permanent ban from our services.</p>
    
    <h2>User Content</h2>
    <p>In these terms and conditions, "your user content" shall mean material (including without limitation text, images, audio material, video material and audio-visual material) that you submit to this website, for whatever purpose. You grant to PhotoSize a worldwide, irrevocable, non-exclusive, royalty-free license to use, reproduce, adapt, publish, translate and distribute your user content in any existing or future media.</p>
    
    <h2>Disclaimer of Warranties</h2>
    <p>All the materials and tools on PhotoSize are provided "as is". PhotoSize makes no warranties, may it be expressed or implied, therefore negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.</p>
    
    <h2>Limitation of Liability</h2>
    <p>In no event shall PhotoSize or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the tools on PhotoSize, even if PhotoSize or an authorized representative has been notified orally or in writing of the possibility of such damage.</p>
    
    <h2>Governing Law</h2>
    <p>Any claim related to PhotoSize's Website shall be governed by the laws of our home jurisdiction without regards to its conflict of law provisions.</p>
  `,
  about: `
    <h1>About PhotoSize</h1>
    <p>PhotoSize is a passion project created by <strong>Shivam Kumar</strong>, a dedicated web developer with a vision for a more efficient, centralized, and private internet. In an age where digital tools are scattered across the web and often require intrusive registrations or data tracking, PhotoSize stands as a centralized hub for high-quality, free, and secure utilities.</p>
    
    <h2>Our Mission: Empowering Digital Workflows</h2>
    <p>Our mission is simple: to provide the global community of developers, designers, and digital professionals with the essential tools they need to succeed in their daily workflows, without compromising their privacy. We believe that utility tools should be accessible to everyone, regardless of their technical background or budget. By consolidating these tools into a single, high-performance platform, we aim to reduce "tab fatigue" and help you stay in your creative flow.</p>
    
    <h2>Our Privacy-First Philosophy</h2>
    <p>What truly sets PhotoSize apart is our commitment to local processing. We leverage modern web technologies like WebAssembly and client-side JavaScript to ensure that your data is handled directly in your browser. Whether you are sanitizing a PDF, generating a secure password, or encoding sensitive strings, you can trust that your information stays with you. We don't want your data—we just want to help you process it.</p>
    
    <h2>Why We Built This</h2>
    <p>The internet is full of "free" tools that are actually data-harvesting machines. We wanted to build an alternative that is truly free and truly private. PhotoSize is built on the principles of transparency and utility. We follow industry best practices for security and performance, ensuring that every tool on our platform is as robust as it is easy to use.</p>
    
    <h2>The Creator</h2>
    <p>Shivam Kumar built PhotoSize from the ground up, focusing on clean design, intuitive user experience, and robust technical logic. As a developer himself, Shivam understands the frustrations of modern web development and is committed to expanding the platform with new tools and high-quality content that adds real value to the global community. We are constantly listening to user feedback and adding new features to make PhotoSize the ultimate utility hub.</p>
  `,
  disclaimer: `
    <h1>Disclaimer</h1>
    <p>Last Updated: March 7, 2026</p>
    <p>The information and tools provided by PhotoSize are for general informational and utility purposes only. All information on the site is provided in good faith, however, we make no representation or warranty of any kind, express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or completeness of any information or tool on the site.</p>
    
    <h2>No Professional Advice</h2>
    <p>The tools provided on PhotoSize do not constitute professional advice (such as legal, financial, or technical advice). Use of any tools or information is solely at your own risk. You should consult with the appropriate professionals before taking any actions based on the information provided on our website.</p>
    
    <h2>External Links Disclaimer</h2>
    <p>The site may contain links to other websites or content belonging to or originating from third parties. Such external links are not investigated, monitored, or checked for accuracy, adequacy, validity, reliability, availability or completeness by us. We do not warrant, endorse, guarantee, or assume responsibility for the accuracy or reliability of any information offered by third-party websites linked through the site.</p>
    
    <h2>Errors and Omissions Disclaimer</h2>
    <p>While we have made every attempt to ensure that the information contained in this site has been obtained from reliable sources, PhotoSize is not responsible for any errors or omissions, or for the results obtained from the use of this information.</p>
    
    <h2>No Responsibility Disclaimer</h2>
    <p>The information on the site is provided with the understanding that the site is not herein engaged in rendering legal, accounting, tax, or other professional advice and services. As such, it should not be used as a substitute for consultation with professional accounting, tax, legal or other competent advisers.</p>
    
    <h2>"Use at Your Own Risk" Disclaimer</h2>
    <p>All tools and information in the site are provided "as is", with no guarantee of completeness, accuracy, timeliness or of the results obtained from the use of this information, and without warranty of any kind, express or implied, including, but not limited to warranties of performance, merchantability and fitness for a particular purpose.</p>
    <p>In no event will PhotoSize, its related partnerships or corporations, or the partners, agents or employees thereof be liable to you or anyone else for any decision made or action taken in reliance on the information or tools provided by the site or for any consequential, special or similar damages, even if advised of the possibility of such damages.</p>
  `
};
