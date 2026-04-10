# Jisho Vocabulary Saver

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-34A853)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue)

A Chrome Extension that extracts vocabulary data from [jisho.org](https://jisho.org) word pages and saves it to a local JSON dictionary. Built for Japanese language learners who want a clean, structured way to collect vocabulary while browsing Jisho.

## Screenshots

### Extension Popup

Select which meanings to save directly from any Jisho word page.

![Extension popup showing extracted word data with checkboxes](img/popup.png)

### Offline Vocabulary Viewer

Browse, search, and filter your saved vocabulary offline.

![Vocabulary viewer with search and JLPT filter](img/web.png)

## Features

- Extracts word data from any `jisho.org/word/*` page: kanji, furigana reading, meanings, tags, and kanji breakdown
- Selective saving: choose which meanings to include via checkboxes (first 3 pre-selected)
- Metadata tags: Common word, JLPT level, WaniKani level
- Kanji breakdown: individual kanji with meanings, readings, stroke count, grade level
- Import/export vocabulary as a formatted JSON file for backup or syncing across machines
- Auto-saves `jisho-vocabulary.json` to your Downloads folder on every save
- Duplicate detection prevents saving the same word twice
- Offline vocabulary viewer (`vocab.html`) with search, JLPT filter, and sort

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top-right)
4. Click **Load unpacked** and select this project folder
5. The extension icon appears in your toolbar

## Usage

1. Navigate to any word page on Jisho (e.g. `https://jisho.org/word/%E5%AD%A6%E6%A0%A1`)
2. Click the extension icon in the toolbar
3. The popup displays the extracted word data with checkboxes next to each meaning
4. The first 3 meanings are pre-checked -- click **Show all** to reveal additional meanings
5. Toggle checkboxes to select exactly which definitions you want to keep
6. Click **Save to vocabulary** -- the word is stored and `jisho-vocabulary.json` is written to your Downloads folder
7. Click **Export JSON** to manually download the file at any time
8. Click **Import JSON** to load a vocabulary file from another machine

## Offline Vocabulary Viewer

Open `vocab.html` in any browser to view your exported vocabulary. Drag and drop or select your `jisho-vocabulary.json` file to browse, search, and filter saved words offline. No build tools or dependencies required -- just HTML, CSS, and JS with Tailwind via CDN.

## Syncing Across Machines

1. On your current machine, export or locate `jisho-vocabulary.json` in your Downloads folder
2. Transfer the file to your new machine
3. Install the extension on the new machine
4. Click the extension icon and use **Import JSON** to load the file
5. Duplicates are automatically skipped during import

## Project Structure

```
manifest.json      Chrome Extension manifest (Manifest V3)
content.js         Content script injected on jisho.org/word/* pages
background.js      Service worker for storage, file sync, and import/export
popup.html         Extension popup UI
popup.js           Popup logic and rendering
popup.css          Popup styles
vocab.html         Standalone offline vocabulary viewer
icons/             Extension icons (16, 48, 128px)
img/               Screenshots
```

## JSON Format

See [USAGE.md](USAGE.md) for the full JSON schema, field reference, and integration guide with code examples for JavaScript, Node.js, and Python.

## Requirements

- Google Chrome or any Chromium-based browser
- Manifest V3 compatible (Chrome 88+)

## License

MIT
