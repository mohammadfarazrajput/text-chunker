# Text Chunker

A powerful Chrome extension that splits extremely long text (e.g., 11-hour video transcripts, books, articles) into **13–14 roughly equal chunks** — perfect for copying or sharing in parts.

Designed for speed and reliability: paste → split → copy or download instantly.

## Features

- **Smart splitting** into 13 or 14 chunks (randomly varied for natural breaks)
- **One-click Copy** button for each chunk (with "Copied!" feedback)
- Collapsible chunks — shows short preview + word count by default
- Click any chunk to expand full text
- **Download All as separate TXT files**
- **Download All as a single ZIP file** (instant, works offline)
- Full **persistent history** with timestamps — never lose past splits
- Clean, minimal, distraction-free interface
- All data saved locally — works across sessions and restarts
- No internet required after installation

## Screenshots

*(Add your own screenshots here later — recommended: main UI, after split, ZIP download alert)*

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked**
5. Select the `text-chunker` folder
6. Pin the Text Chunker icon to your toolbar for quick access

## How to Use

1. Click the extension icon in your toolbar
2. Paste your long text into the box
3. Click **Split into 13-14 Chunks**
4. Use the green **Copy** buttons to copy individual parts
5. Or click:
   - **Download All as TXT Files** → get 13–14 separate .txt files
   - **Download All as ZIP** → get one .zip containing all parts (e.g., `Part_01.txt`, `Part_02.txt`, ...)
6. View and reuse past splits in the **History** section

## Files Included

- `manifest.json` — Extension configuration
- `popup.html` & `popup.js` — User interface and core logic
- `jszip.min.js` — Bundled for instant offline ZIP creation
- Icon files (`icon16.png`, etc.)

Built with vanilla HTML/CSS/JavaScript — no frameworks, no bloat.

## Why This Extension?

Perfect for:
- YouTube transcript creators
- Podcasters
- Researchers handling long documents
- Anyone who needs to break massive text into manageable, copyable pieces

Fast. Reliable. Private. Made for real-world use.

## License

MIT License — free to use, modify, and share.

---
Made with ❤️ for anyone battling giant walls of text.

⭐ Star this repo if it saves you time!