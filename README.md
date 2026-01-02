# Text Chunker

A simple Chrome extension that splits very long text (e.g., 11-hour video transcripts) into 13–14 roughly equal chunks, with one-click copy buttons for each part. Perfect for copying large texts in manageable pieces.

## Features

- Paste any long text and split it into **13 or 14 chunks** (randomly chosen for natural variation)
- Each chunk has a large **Copy** button for instant clipboard copying
- Collapsible chunks — preview only by default, click to expand full text
- Full **history** of all previous splits with timestamps
- Data persists forever (even after closing Chrome or restarting your computer)
- Clean, minimal interface focused on fast copying
- No permissions beyond local storage

## Screenshots

*(Add screenshots here later by dragging images into GitHub)*

## Installation (for users)

1. Download or clone this repository.
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the folder containing this extension
6. The Text Chunker icon will appear in your toolbar

## Usage

1. Click the extension icon
2. Paste your long text (e.g., a full transcript)
3. Click **Split into 13-14 Chunks**
4. Click the green **Copy** button next to any part to copy it
5. All splits are saved in history for later use

## Development

### Files
- `manifest.json` — Extension configuration
- `popup.html` — Popup UI
- `popup.js` — Core logic (splitting, storage, copy)
- `icon*.png` — Extension icons (16, 32, 48, 128)

### Built With
- Pure HTML/CSS/JavaScript (no frameworks)
- Chrome Extensions API (`chrome.storage.local`, `navigator.clipboard`)

## License

MIT License — feel free to use, modify, and distribute.

## Author

Made with ❤️ for anyone dealing with massive transcripts or long texts.

---
⭐ If you find this useful, consider starring the repo!