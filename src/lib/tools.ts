import type { Category, CategorySlug, Tool } from "./tool-types";
import { extraTools } from "./tools-extra";
import { moreTools } from "./tools-more";
import { searchSynonyms, toolIcon } from "./tool-icons";

export type { Category, CategorySlug, Tool };

export const categories: Category[] = [
  {
    slug: "utilities",
    name: "Utilities",
    path: "/utilities",
    blurb: "Small, frequent problems solved in a few seconds.",
  },
  {
    slug: "documents",
    name: "PDF and documents",
    path: "/tool/pdf",
    blurb: "Merge, split, compress and build PDF files without installing software.",
  },
  {
    slug: "image",
    name: "Image and media",
    path: "/creativity",
    blurb: "Resize, compress, convert and inspect images right in the browser.",
  },
  {
    slug: "productivity",
    name: "Productivity",
    path: "/productivity",
    blurb: "Plan the day, track spending and keep notes you actually return to.",
  },
  {
    slug: "writing",
    name: "Writing",
    path: "/writing",
    blurb: "Count, clean up, compare and structure text.",
  },
  {
    slug: "developers",
    name: "Developers",
    path: "/developers",
    blurb: "Formats, encoders, hashes and checks for everyday engineering work.",
  },
  {
    slug: "education",
    name: "Education",
    path: "/education",
    blurb: "Study tools for students and teachers, free of charge.",
  },
  {
    slug: "calculators",
    name: "Calculators and maths",
    path: "/calculators",
    blurb: "Fractions, statistics, geometry and number theory with the working shown.",
  },
  {
    slug: "finance",
    name: "Money and finance",
    path: "/finance",
    blurb: "Interest, savings, salary and inflation, calculated honestly.",
  },
  {
    slug: "health",
    name: "Health and fitness",
    path: "/health",
    blurb: "Everyday estimates for hydration, energy needs and training zones.",
  },
];

const browserPrivacy =
  "Your file never leaves your device. All processing happens in your browser, so nothing is uploaded to a server.";

const baseTools: Tool[] = [
  // ---------------------------------------------------------------- utilities
  {
    slug: "qr-generator",
    name: "QR code generator",
    summary: "Create a downloadable QR code for a link, text, Wi-Fi or contact details.",
    description:
      "Generate a QR code from any text or URL, pick the size, margin and error-correction level, then download a PNG or SVG. Everything is rendered locally in your browser.",
    category: "utilities",
    keywords: ["qr code", "qr generator", "free qr code", "download qr", "qr png"],
    how: [
      "Choose the type of content you want to encode.",
      "Paste the text, link or details into the field.",
      "Adjust size, margin and error correction if you need to.",
      "Download the PNG or SVG file.",
    ],
    privacy: "The QR code is drawn by your browser. The content you type is never sent to Driflare.",
    component: "QrGenerator",
    phase: 1,
  },
  {
    slug: "unit-converter",
    name: "Unit converter",
    summary: "Convert length, weight, volume, temperature, area, speed and data size.",
    description:
      "A precise unit converter covering seven measurement families with instant two-way conversion and a full conversion table for the value you enter.",
    category: "utilities",
    keywords: ["unit converter", "metric converter", "km to miles", "kg to lbs", "celsius to fahrenheit"],
    how: [
      "Pick a measurement family.",
      "Type a value and choose the units.",
      "Read the converted result and the reference table below.",
    ],
    privacy: "Conversions are calculated in your browser. Nothing is sent anywhere.",
    component: "UnitConverter",
    phase: 1,
  },
  {
    slug: "time-zone",
    name: "Time zone comparison",
    summary: "Compare the current time in several cities and find a shared meeting slot.",
    description:
      "Add cities to a comparison table, see their local time side by side, and drag through the day to find a time that works for everyone. Handles daylight saving time correctly.",
    category: "utilities",
    keywords: ["time zone converter", "world time", "meeting time", "utc converter"],
    how: [
      "Add the cities you want to compare.",
      "Scroll the timeline to a candidate time.",
      "Check the table for each city's local time and working hours.",
    ],
    privacy: "The comparison runs locally using your device clock.",
    component: "TimeZoneCompare",
    phase: 1,
  },
  {
    slug: "world-clock",
    name: "World clock",
    summary: "Check the current time in major cities, updating every second.",
    description:
      "A live clock for the cities you care about, with date, UTC offset and day difference so you can see who is already tomorrow.",
    category: "utilities",
    keywords: ["world clock", "current time", "city time", "utc"],
    how: [
      "Choose the cities you want to follow.",
      "The list refreshes every second while the page is open.",
    ],
    privacy: "Runs entirely on your device.",
    component: "WorldClock",
    phase: 1,
  },
  {
    slug: "percentage-calculator",
    name: "Percentage calculator",
    summary: "Solve the four percentage questions people actually ask.",
    description:
      "What is X% of Y, what percentage is X of Y, percentage change between two values, and percentage increase or decrease calculations, all with the working shown.",
    category: "utilities",
    keywords: ["percentage calculator", "percent change", "percent of a number", "discount calculator"],
    how: [
      "Pick the type of percentage question.",
      "Enter the two values.",
      "Read the answer and the calculation steps.",
    ],
    privacy: "Calculated locally in your browser.",
    component: "PercentageCalculator",
    phase: 1,
  },
  {
    slug: "age-calculator",
    name: "Age calculator",
    summary: "Work out an exact age in years, months and days, plus the next birthday.",
    description:
      "Enter a date of birth and any reference date to get an exact age, total days lived, and a countdown to the next birthday.",
    category: "utilities",
    keywords: ["age calculator", "date of birth", "how old am i", "next birthday"],
    how: [
      "Enter the date of birth.",
      "Optionally change the reference date.",
      "Read the exact age and the next birthday countdown.",
    ],
    privacy: "Calculated locally in your browser. Your dates are not stored.",
    component: "AgeCalculator",
    phase: 1,
  },
  {
    slug: "date-calculator",
    name: "Date calculator",
    summary: "Add or subtract days from a date, or measure the gap between two dates.",
    description:
      "Two modes in one place: move a date forward or backward by days, weeks, months or years, and count the exact duration between two dates in days, weekdays and weeks.",
    category: "utilities",
    keywords: ["date calculator", "days between dates", "add days to date", "deadline calculator"],
    how: [
      "Choose duration between dates or add or subtract time.",
      "Enter the dates and the amount of time.",
      "Read the result, including weekend days where relevant.",
    ],
    privacy: "Calculated locally in your browser.",
    component: "DateCalculator",
    phase: 1,
  },
  {
    slug: "calculator",
    name: "Calculator",
    summary: "A keyboard-friendly calculator with a visible calculation history.",
    description:
      "A dependable everyday calculator with parentheses, percentages and a running tape of previous calculations that you can copy.",
    category: "utilities",
    keywords: ["calculator", "online calculator", "math calculator"],
    how: [
      "Type an expression or use the keypad.",
      "Press Enter to evaluate.",
      "Copy the tape if you need the working elsewhere.",
    ],
    privacy: "The calculation history stays in your browser tab.",
    component: "Calculator",
    phase: 1,
  },
  {
    slug: "currency-converter",
    name: "Currency converter",
    summary: "Convert between world currencies using today's reference rates.",
    description:
      "Convert an amount between more than 150 currencies. Rates are fetched live from a public reference feed and cached for an hour, and the rate used is always shown with its timestamp.",
    category: "utilities",
    keywords: ["currency converter", "exchange rate", "usd to eur", "money converter"],
    how: [
      "Pick the currency you are converting from and to.",
      "Enter the amount.",
      "Read the result along with the rate and the time it was fetched.",
    ],
    privacy:
      "Only the currency codes are sent to the rate feed. Driflare does not store your query.",
    component: "CurrencyConverter",
    phase: 2,
  },
  {
    slug: "password-generator",
    name: "Password generator",
    summary: "Generate strong passwords with real randomness and a strength estimate.",
    description:
      "Create passwords using your browser's cryptographic random generator, choose the length and character sets, and see an honest entropy estimate. Includes a passphrases mode built from a word list.",
    category: "utilities",
    keywords: ["password generator", "strong password", "random password", "passphrase"],
    how: [
      "Set the length and character sets, or switch to passphrase mode.",
      "Generate. Each press produces a new password from fresh randomness.",
      "Copy the password, then store it in your password manager.",
    ],
    privacy:
      "Generated with the Web Crypto API on your device. Passwords are never transmitted or stored.",
    component: "PasswordGenerator",
    phase: 1,
  },

  // ---------------------------------------------------------------- documents
  {
    slug: "pdf",
    name: "PDF tools",
    summary: "The complete set of Driflare PDF tools.",
    description:
      "Merge, split, compress, rotate, reorder and build PDF files. Every PDF tool runs locally in your browser, so confidential documents stay on your machine.",
    category: "documents",
    keywords: ["pdf tools", "pdf editor", "free pdf", "online pdf"],
    how: [
      "Choose the tool that matches the job.",
      "Drop your file into the working area.",
      "Download the result.",
    ],
    privacy: "PDF files are read and written entirely inside your browser.",
    component: "PdfHub",
    phase: 1,
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    summary: "Combine several PDF files into one, in the order you choose.",
    description:
      "Drop two or more PDF files, arrange them in the right order, and download a single merged document. Page size differences are preserved exactly as they are.",
    category: "documents",
    keywords: ["merge pdf", "combine pdf", "join pdf files", "pdf merger"],
    how: [
      "Add two or more PDF files.",
      "Drag the list into the order you want, or sort by name.",
      "Merge and download the combined file.",
    ],
    privacy: browserPrivacy,
    component: "MergePdf",
    phase: 1,
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    summary: "Extract a page range or split a PDF into separate files.",
    description:
      "Take a continuous range of pages out of a PDF as a new file, or split every page into its own document and download them together as a ZIP archive.",
    category: "documents",
    keywords: ["split pdf", "extract pdf pages", "pdf splitter", "separate pdf"],
    how: [
      "Add one PDF file.",
      "Choose a page range to extract, or split every page.",
      "Download the new PDF, or a ZIP with one file per page.",
    ],
    privacy: browserPrivacy,
    component: "SplitPdf",
    phase: 1,
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    summary: "Reduce PDF file size by rebuilding the document with tighter object streams.",
    description:
      "Driflare rebuilds your PDF using compressed cross-reference streams and object streams, and can drop metadata. The result is reported honestly: if the file cannot be made smaller, you will see that instead of a fake saving.",
    category: "documents",
    keywords: ["compress pdf", "reduce pdf size", "shrink pdf", "smaller pdf"],
    how: [
      "Add a PDF file.",
      "Choose whether to keep or remove document metadata.",
      "Compress, then compare the original and new file sizes.",
    ],
    privacy: browserPrivacy,
    component: "CompressPdf",
    phase: 1,
  },
  {
    slug: "organize-pdf",
    name: "Organize PDF pages",
    summary: "Rotate, delete and reorder the pages of a PDF.",
    description:
      "See every page as a thumbnail, rotate single pages or the whole document, remove pages you do not need, and drag pages into a new order before saving.",
    category: "documents",
    keywords: ["rotate pdf", "delete pdf pages", "reorder pdf", "organize pdf"],
    how: [
      "Add a PDF file.",
      "Rotate, delete or drag pages into place.",
      "Save the reorganised document.",
    ],
    privacy: browserPrivacy,
    component: "OrganizePdf",
    phase: 1,
  },
  {
    slug: "images-to-pdf",
    name: "Images to PDF",
    summary: "Turn JPG, PNG or WebP images into a single PDF document.",
    description:
      "Add images in any order, choose the page size and orientation, control the fit and margin, and produce a clean PDF. Useful for scans, receipts and photo reports.",
    category: "documents",
    keywords: ["image to pdf", "jpg to pdf", "png to pdf", "photos to pdf"],
    how: [
      "Add your images and set the order.",
      "Choose page size, orientation, fit and margin.",
      "Build and download the PDF.",
    ],
    privacy: browserPrivacy,
    component: "ImagesToPdf",
    phase: 1,
  },
  {
    slug: "text-to-pdf",
    name: "Text to PDF",
    summary: "Turn plain text or Markdown into a clean, printable PDF document.",
    description:
      "Paste notes, letters or reports, choose the page size, margins, font size and line height, and get a properly typeset PDF with page numbers.",
    category: "documents",
    keywords: ["text to pdf", "txt to pdf", "notes to pdf", "document to pdf"],
    how: [
      "Paste or type your text.",
      "Set the page size, margins and type size.",
      "Create and download the PDF.",
    ],
    privacy: browserPrivacy,
    component: "TextToPdf",
    phase: 2,
  },
  {
    slug: "pdf-metadata",
    name: "PDF inspector",
    summary: "Inspect a PDF's structure, metadata and page geometry.",
    description:
      "See the page count, page sizes, PDF version, producer, creation date and per-page details for any PDF, without opening a desktop application.",
    category: "documents",
    keywords: ["pdf metadata", "pdf info", "pdf inspector", "pdf details"],
    how: [
      "Add a PDF file.",
      "Read the document summary and the per-page table.",
    ],
    privacy: browserPrivacy,
    component: "PdfMetadata",
    phase: 2,
  },

  // -------------------------------------------------------------------- image
  {
    slug: "image-resizer",
    name: "Image resizer",
    summary: "Resize an image to exact dimensions or scale it down by percentage.",
    description:
      "Set width and height in pixels, keep the aspect ratio, choose the output format and quality, and download the resized image. Presets cover common social and web sizes.",
    category: "image",
    keywords: ["resize image", "image resizer", "change image size", "resize photo"],
    how: [
      "Drop an image into the working area.",
      "Enter the target size or pick a preset.",
      "Choose format and quality, then download.",
    ],
    privacy: browserPrivacy,
    component: "ImageResizer",
    phase: 1,
  },
  {
    slug: "image-compressor",
    name: "Image compressor",
    summary: "Make images smaller with a live quality and size preview.",
    description:
      "Adjust quality, maximum dimensions and output format while watching the resulting file size update as you go. The comparison preview shows what you are trading away.",
    category: "image",
    keywords: ["compress image", "reduce image size", "image optimizer", "jpeg compressor"],
    how: [
      "Drop an image.",
      "Move the quality slider and set a maximum width if needed.",
      "Download when the size is right.",
    ],
    privacy: browserPrivacy,
    component: "ImageCompressor",
    phase: 1,
  },
  {
    slug: "image-converter",
    name: "Image format converter",
    summary: "Convert between PNG, JPEG, WebP and other browser-supported formats.",
    description:
      "Load an image and export it in another format, including flattened PNG with a background colour for formats that do not support transparency.",
    category: "image",
    keywords: ["image converter", "png to jpg", "webp converter", "convert image format"],
    how: [
      "Drop an image.",
      "Choose the output format and, if needed, a background colour.",
      "Convert and download.",
    ],
    privacy: browserPrivacy,
    component: "ImageConverter",
    phase: 1,
  },
  {
    slug: "image-cropper",
    name: "Image cropper",
    summary: "Crop an image freely or to a fixed aspect ratio.",
    description:
      "Drag the crop box or enter exact values, lock to common aspect ratios such as 1:1, 4:3 and 16:9, and export the cropped region at full resolution.",
    category: "image",
    keywords: ["crop image", "image cropper", "crop photo", "square crop"],
    how: [
      "Drop an image.",
      "Adjust the crop area, or pick an aspect ratio preset.",
      "Crop and download the result.",
    ],
    privacy: browserPrivacy,
    component: "ImageCropper",
    phase: 2,
  },
  {
    slug: "favicon-generator",
    name: "Favicon generator",
    summary: "Turn any image into a complete set of favicons and app icons.",
    description:
      "Upload a square logo and download 16, 32, 48, 96, 180 and 512 pixel PNG icons in one archive, with the HTML tags you need to paste into your site.",
    category: "image",
    keywords: ["favicon generator", "app icon", "site icon", "favicon png"],
    how: [
      "Drop a square image, ideally 512 pixels or larger.",
      "Review the previews at each size.",
      "Download the ZIP and copy the HTML snippet.",
    ],
    privacy: browserPrivacy,
    component: "FaviconGenerator",
    phase: 2,
  },
  {
    slug: "color-picker",
    name: "Colour picker",
    summary: "Pick any colour from an image and get HEX, RGB, HSL values.",
    description:
      "Load an image, zoom in, and click to sample a pixel colour. The nearest common colour name and accessible text pairing suggestions are shown too.",
    category: "image",
    keywords: ["color picker", "pick color from image", "eyedropper", "hex from image"],
    how: [
      "Drop an image.",
      "Click anywhere on the canvas to sample a colour.",
      "Copy the HEX, RGB or HSL value.",
    ],
    privacy: browserPrivacy,
    component: "ColorPicker",
    phase: 2,
  },
  {
    slug: "palette-generator",
    name: "Palette generator",
    summary: "Build a colour palette from one base colour or from an image.",
    description:
      "Generate tints and shades, complementary, analogous and triadic sets from a single colour, or extract the dominant colours from an image you provide.",
    category: "image",
    keywords: ["color palette", "palette generator", "color scheme", "shades of a color"],
    how: [
      "Choose a base colour or drop an image.",
      "Review the generated sets.",
      "Copy any swatch as HEX, RGB or HSL.",
    ],
    privacy: browserPrivacy,
    component: "PaletteGenerator",
    phase: 2,
  },
  {
    slug: "image-metadata",
    name: "Image inspector",
    summary: "Check an image's dimensions, type, size and metadata.",
    description:
      "Inspect pixel dimensions, aspect ratio, file type, file size and colour depth, and read any EXIF orientation information the browser exposes.",
    category: "image",
    keywords: ["image metadata", "image info", "exif", "image dimensions"],
    how: [
      "Drop an image.",
      "Read the file summary.",
    ],
    privacy: browserPrivacy,
    component: "ImageMetadata",
    phase: 2,
  },

  // ------------------------------------------------------------------ writing
  {
    slug: "word-counter",
    name: "Word counter",
    summary: "Count words, characters, sentences and reading time as you type.",
    description:
      "Live statistics for words, characters with and without spaces, sentences, paragraphs, unique words and estimated reading and speaking time, plus keyword density.",
    category: "writing",
    keywords: ["word counter", "character counter", "word count tool", "reading time calculator"],
    how: [
      "Type or paste your text.",
      "Watch the statistics update.",
      "Use the keyword table to check for repetition.",
    ],
    privacy: "Your text stays in the browser tab. Nothing is uploaded.",
    component: "WordCounter",
    phase: 1,
  },
  {
    slug: "case-converter",
    name: "Text case converter",
    summary: "Convert text between sentence, title, UPPER, lower, camel and snake case.",
    description:
      "Clean up capitalisation in one step, with smart title-casing that ignores small words, plus tools to trim whitespace and normalise line breaks.",
    category: "writing",
    keywords: ["case converter", "uppercase converter", "title case", "camel case"],
    how: [
      "Paste your text.",
      "Choose the case or cleanup action.",
      "Copy the converted text.",
    ],
    privacy: "Runs locally in your browser.",
    component: "CaseConverter",
    phase: 1,
  },
  {
    slug: "text-diff",
    name: "Text comparison",
    summary: "Compare two pieces of text and see exactly what changed.",
    description:
      "A word-level comparison that highlights insertions, deletions and unchanged text, with a count of added and removed words.",
    category: "writing",
    keywords: ["text compare", "diff checker", "compare two texts", "text difference"],
    how: [
      "Paste the original text on the left.",
      "Paste the revised text on the right.",
      "Read the highlighted differences.",
    ],
    privacy: "Runs locally in your browser.",
    component: "TextDiff",
    phase: 2,
  },
  {
    slug: "lorem-ipsum",
    name: "Lorem ipsum generator",
    summary: "Generate placeholder paragraphs, sentences or words for layouts.",
    description:
      "Produce classic lorem ipsum or plain placeholder text in the exact quantity you need, starting with the traditional opening unless you prefer not to.",
    category: "writing",
    keywords: ["lorem ipsum", "placeholder text", "dummy text", "filler text"],
    how: [
      "Choose paragraphs, sentences or words.",
      "Set the quantity.",
      "Generate and copy.",
    ],
    privacy: "Runs locally in your browser.",
    component: "LoremIpsum",
    phase: 2,
  },

  // -------------------------------------------------------------- productivity
  {
    slug: "task-planner",
    name: "Task planner",
    summary: "Organise tasks by day and priority, with no account required.",
    description:
      "Add tasks, set a day and priority, tick them off, and carry unfinished work forward. Your list is saved against an anonymous session so it is here when you come back.",
    category: "productivity",
    keywords: ["task planner", "to do list", "daily tasks", "task manager"],
    how: [
      "Add a task with an optional day and priority.",
      "Tick tasks off as you finish them.",
      "Use carry-over to move yesterday's open work to today.",
    ],
    privacy:
      "Saved on Driflare's server against an anonymous session cookie. No name, email or account is required, and you can clear it at any time.",
    component: "TaskPlanner",
    signature: true,
    phase: 1,
  },
  {
    slug: "driflare-day",
    name: "Driflare Day",
    summary: "One calm view of today: schedule, tasks and notes.",
    description:
      "A daily organiser that puts your timeline, task list and a scratch note for the day on a single page. Built for the morning check-in you do every day.",
    category: "productivity",
    keywords: ["daily planner", "day planner", "daily schedule", "daily organizer"],
    how: [
      "Add time-blocked items to the timeline.",
      "Keep the day's tasks on the checklist.",
      "Write the day's notes in the scratchpad; they save as you type.",
    ],
    privacy:
      "Stored on Driflare's server against an anonymous session cookie. Nothing is shared.",
    component: "DriflareDay",
    signature: true,
    phase: 3,
  },
  {
    slug: "driflare-pocket",
    name: "Driflare Pocket",
    summary: "Track spending, set monthly limits and see where the money goes.",
    description:
      "Log expenses in seconds, group them by category, set a monthly limit per category, and watch a clear summary of the month. No bank connection and no account.",
    category: "productivity",
    keywords: ["expense tracker", "budget planner", "spending tracker", "monthly budget"],
    how: [
      "Add an expense with an amount, category and date.",
      "Set monthly limits for the categories you want to watch.",
      "Review the month summary and the per-category breakdown.",
    ],
    privacy:
      "Amounts and categories are stored on Driflare's server against an anonymous session cookie. Driflare never asks for bank details.",
    component: "DriflarePocket",
    signature: true,
    phase: 3,
  },
  {
    slug: "driflare-workspace",
    name: "Driflare Workspace",
    summary: "A quiet place for notes you keep coming back to.",
    description:
      "Create notes, pin the important ones, search across everything, and write in a distraction-free editor with live word count.",
    category: "productivity",
    keywords: ["notes online", "note taking", "workspace", "scratchpad"],
    how: [
      "Create a note.",
      "Write. Changes are saved as you type.",
      "Pin or search notes from the sidebar.",
    ],
    privacy:
      "Stored on Driflare's server against an anonymous session cookie, so your notes follow you on this device and browser.",
    component: "DriflareWorkspace",
    signature: true,
    phase: 3,
  },
  {
    slug: "pomodoro-timer",
    name: "Pomodoro timer",
    summary: "Work in focused blocks with breaks, logged automatically.",
    description:
      "A configurable focus timer with long and short breaks, a session log and an optional tick sound. It keeps running accurately even if the tab is backgrounded.",
    category: "productivity",
    keywords: ["pomodoro timer", "focus timer", "study timer", "25 minute timer"],
    how: [
      "Set the focus and break lengths.",
      "Start the timer and work until it rings.",
      "Check the log to see how many blocks you completed.",
    ],
    privacy: "The session log is kept in your browser's local storage.",
    component: "PomodoroTimer",
    phase: 2,
  },

  // ---------------------------------------------------------------- developers
  {
    slug: "json-formatter",
    name: "JSON formatter and validator",
    summary: "Format, validate and inspect JSON with precise error locations.",
    description:
      "Paste JSON and get it pretty-printed or minified with 2 or 4 spaces, plus an exact line and column report when the input is invalid. Nested key and type counts are shown too.",
    category: "developers",
    keywords: ["json formatter", "json validator", "pretty print json", "json beautifier"],
    how: [
      "Paste JSON into the editor.",
      "Choose indentation, or minify.",
      "Copy the formatted output, or fix the reported error.",
    ],
    privacy: "Runs locally in your browser.",
    component: "JsonFormatter",
    phase: 2,
  },
  {
    slug: "base64-encoder",
    name: "Base64 encoder and decoder",
    summary: "Encode or decode Base64, including UTF-8 and URL-safe variants.",
    description:
      "Convert text to Base64 and back with correct Unicode handling, an optional URL-safe alphabet, and a file mode for encoding small files.",
    category: "developers",
    keywords: ["base64 encode", "base64 decode", "base64 converter"],
    how: [
      "Paste text, or switch to file mode.",
      "Choose encode or decode.",
      "Copy the result.",
    ],
    privacy: "Runs locally in your browser.",
    component: "Base64Tool",
    phase: 2,
  },
  {
    slug: "url-encoder",
    name: "URL encoder and decoder",
    summary: "Percent-encode or decode a URL or query string safely.",
    description:
      "Encode a full URL or an individual component, see the difference between the two modes, and decode escaped strings back to readable text.",
    category: "developers",
    keywords: ["url encoder", "url decoder", "percent encoding", "urlencode"],
    how: [
      "Paste the URL or string.",
      "Choose component or full URI mode.",
      "Copy the result.",
    ],
    privacy: "Runs locally in your browser.",
    component: "UrlEncoder",
    phase: 2,
  },
  {
    slug: "uuid-generator",
    name: "UUID generator",
    summary: "Generate UUID v4 identifiers in bulk with real cryptographic randomness.",
    description:
      "Create one or many UUID v4 values, with or without hyphens and braces, uppercase or lowercase, ready to copy as a list or a JSON array.",
    category: "developers",
    keywords: ["uuid generator", "guid generator", "uuid v4", "random id"],
    how: [
      "Set how many identifiers you need.",
      "Choose the formatting options.",
      "Copy the list.",
    ],
    privacy: "Generated with the Web Crypto API on your device.",
    component: "UuidGenerator",
    phase: 2,
  },
  {
    slug: "hash-generator",
    name: "Hash generator",
    summary: "Hash text or a file with SHA-1, SHA-256, SHA-384 or SHA-512.",
    description:
      "Produce cryptographic digests using the browser's native Web Crypto implementation, for text or for a whole file, with optional uppercase and separator formatting.",
    category: "developers",
    keywords: ["hash generator", "sha256", "sha512", "checksum", "file hash"],
    how: [
      "Type text or drop a file.",
      "Choose the algorithm.",
      "Copy the digest.",
    ],
    privacy: "Hashing happens in your browser with the Web Crypto API.",
    component: "HashGenerator",
    phase: 2,
  },
  {
    slug: "timestamp-converter",
    name: "Unix timestamp converter",
    summary: "Convert epoch seconds or milliseconds to and from readable dates.",
    description:
      "Translate timestamps into local time, UTC and ISO 8601, and convert a date back into seconds and milliseconds. Includes the current timestamp, live.",
    category: "developers",
    keywords: ["unix timestamp", "epoch converter", "timestamp to date", "epoch time"],
    how: [
      "Paste a timestamp, or pick a date.",
      "Read the conversions in both directions.",
      "Copy the format you need.",
    ],
    privacy: "Runs locally in your browser.",
    component: "TimestampConverter",
    phase: 2,
  },
  {
    slug: "color-converter",
    name: "Colour converter",
    summary: "Convert colours between HEX, RGB, HSL and CSS named colours.",
    description:
      "Enter a colour in any common format and get every other representation, a contrast check against black and white, and the closest CSS colour name.",
    category: "developers",
    keywords: ["color converter", "hex to rgb", "rgb to hsl", "css colors"],
    how: [
      "Enter a HEX, RGB or HSL value.",
      "Read the equivalent formats.",
      "Copy the one you need.",
    ],
    privacy: "Runs locally in your browser.",
    component: "ColorConverter",
    phase: 2,
  },
  {
    slug: "regex-tester",
    name: "Regex tester",
    summary: "Test a regular expression against sample text with live match highlighting.",
    description:
      "Write a pattern, set the flags, and see every match, capture group and named group. A live reference of the pattern's tokens explains what you wrote.",
    category: "developers",
    keywords: ["regex tester", "regular expression", "regexp online", "regex match"],
    how: [
      "Enter a pattern and flags.",
      "Paste sample text.",
      "Inspect the matches and groups listed below.",
    ],
    privacy: "Runs locally in your browser.",
    component: "RegexTester",
    phase: 2,
  },
  {
    slug: "website-checker",
    name: "Website availability checker",
    summary: "Check whether a site is reachable and keep the recent history.",
    description:
      "Driflare requests the address from its own server, reports the status code, response time and redirect target, and keeps a short history so you can see when a site last responded.",
    category: "developers",
    keywords: ["website checker", "is the site down", "uptime check", "http status check"],
    how: [
      "Enter a full URL, including https://.",
      "Run the check.",
      "Compare the result with the recent history for that address.",
    ],
    privacy:
      "Driflare's server makes the request, so the URL is processed on our side. Only the URL, status, timing and an anonymous session id are stored.",
    component: "WebsiteChecker",
    signature: true,
    phase: 3,
  },

  // ---------------------------------------------------------------- education
  {
    slug: "flashcard-maker",
    name: "Flashcard maker",
    summary: "Build a deck, flip through it, and mark the cards you know.",
    description:
      "Create a question and answer deck in the browser, study it card by card in shuffled order, and mark cards as known to focus on what is left. Decks are saved locally.",
    category: "education",
    keywords: ["flashcard maker", "study cards", "revision cards", "online flashcards"],
    how: [
      "Add cards with a question and an answer.",
      "Study the deck, flipping each card as you go.",
      "Mark cards you know; the rest keep coming back.",
    ],
    privacy: "Decks are stored in your browser's local storage only.",
    component: "FlashcardMaker",
    phase: 2,
  },
  {
    slug: "grade-calculator",
    name: "Grade calculator",
    summary: "Work out a current grade and what you need on the final exam.",
    description:
      "Enter your assessments with their weights to see your grade so far, then set a target to find the score you need on the remaining work.",
    category: "education",
    keywords: ["grade calculator", "final grade calculator", "weighted grade", "gpa"],
    how: [
      "Add each assessment with its score and weight.",
      "Read your weighted grade so far.",
      "Enter a target grade to see what the final requires.",
    ],
    privacy: "Runs locally in your browser.",
    component: "GradeCalculator",
    phase: 2,
  },
  {
    slug: "citation-generator",
    name: "Citation generator",
    summary: "Build a clean APA or MLA reference from the details you have.",
    description:
      "Enter the author, title, publisher or site, year and URL, and get a formatted reference for a book, web page or journal article, ready to copy and paste.",
    category: "education",
    keywords: ["citation generator", "apa citation", "mla citation", "reference generator"],
    how: [
      "Choose the source type and the style.",
      "Fill in the details you have.",
      "Copy the formatted reference.",
    ],
    privacy: "Runs locally in your browser.",
    component: "CitationGenerator",
    phase: 2,
  },
];

export const tools: Tool[] = [
  ...baseTools,
  ...extraTools.filter((tool) => tool.slug !== "fraction-calculator"),
  ...moreTools,
];

export const toolMap = new Map<string, Tool>(
  tools.map((tool) => [tool.slug, tool]),
);

export function getTool(slug: string): Tool | undefined {
  return toolMap.get(slug);
}

export function toolsInCategory(category: CategorySlug): Tool[] {
  return tools.filter((tool) => tool.category === category);
}

export function categoryBySlug(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export function categoryForTool(tool: Tool): Category {
  return categories.find((category) => category.slug === tool.category) as Category;
}

export function relatedTools(tool: Tool, limit = 4): Tool[] {
  const sameCategory = tools.filter(
    (candidate) => candidate.category === tool.category && candidate.slug !== tool.slug,
  );
  const others = tools.filter(
    (candidate) => candidate.category !== tool.category && candidate.slug !== tool.slug,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function toolPath(tool: Tool): string {
  return `/tool/${tool.slug}`;
}

function normalise(value: string): string {
  return value.toLowerCase().trim();
}

export function searchTools(query: string, limit = 24): Tool[] {
  const q = normalise(query);
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const scored = tools
    .map((tool) => {
      const haystack = normalise(
        [
          tool.name,
          tool.summary,
          tool.description,
          tool.keywords.join(" "),
          tool.category,
          (searchSynonyms[tool.slug] ?? []).join(" "),
        ].join(" "),
      );
      let score = 0;
      for (const term of terms) {
        if (tool.name.toLowerCase().startsWith(term)) score += 6;
        else if (tool.name.toLowerCase().includes(term)) score += 4;
        if (tool.keywords.some((keyword) => keyword.toLowerCase().includes(term))) score += 3;
        if (haystack.includes(term)) score += 1;
      }
      return { tool, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.tool);
}

export const featuredTools: Tool[] = [
  "compress-pdf",
  "merge-pdf",
  "qr-generator",
  "image-resizer",
  "word-counter",
  "task-planner",
  "driflare-pocket",
  "percentage-calculator",
  "password-generator",
  "json-formatter",
]
  .map((slug) => toolMap.get(slug))
  .filter((tool): tool is Tool => Boolean(tool));

export { toolIcon, searchSynonyms };

/** A few tools shown as quick suggestions when the search box is empty. */
export const quickSuggestions: Tool[] = [
  "compress-pdf",
  "qr-generator",
  "image-resizer",
  "word-counter",
  "percentage-calculator",
  "resume-builder",
  "json-formatter",
  "task-planner",
]
  .map((slug) => toolMap.get(slug))
  .filter((tool): tool is Tool => Boolean(tool));
