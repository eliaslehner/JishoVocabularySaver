# Jisho Vocabulary Saver

A Chrome Extension that extracts vocabulary data from [jisho.org](https://jisho.org) word pages and saves it to a local JSON dictionary. Built for Japanese language learners who want a clean, structured way to collect vocabulary while browsing Jisho.

## Features

- Extracts word data from any `jisho.org/word/*` page: kanji, furigana reading, meanings, tags, and kanji breakdown
- Selective saving: choose which meanings to include via checkboxes (first 3 pre-selected)
- Metadata tags: Common word, JLPT level, WaniKani level
- Kanji breakdown: individual kanji with meanings, readings, stroke count, grade level
- Export vocabulary as a formatted JSON file
- Duplicate detection prevents saving the same word twice
- Offline vocabulary viewer (`vocab.html`) for browsing your saved dictionary

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top-right)
4. Click **Load unpacked** and select this project folder
5. The extension icon appears in your toolbar

## Usage

1. Navigate to any word page on Jisho (e.g. `https://jisho.org/word/学校`)
2. Click the extension icon in the toolbar
3. The popup displays the extracted word data with checkboxes next to each meaning
4. The first 3 meanings are pre-checked. Click "Show all" to reveal additional meanings
5. Toggle checkboxes to select exactly which definitions you want to keep
6. Click **Save to vocabulary** to store the word
7. Click **Export JSON** to download your full vocabulary as `jisho-vocabulary.json`

## Offline Vocabulary Viewer

Open `vocab.html` in a browser to view your exported vocabulary. Load the JSON file exported from the extension to browse, search, and filter your saved words offline. No dependencies required.

## Project Structure

```
manifest.json      Chrome Extension manifest (Manifest V3)
content.js         Content script injected on jisho.org/word/* pages
background.js      Service worker for storage and export
popup.html         Extension popup UI
popup.js           Popup logic and rendering
popup.css          Popup styles
vocab.html         Standalone offline vocabulary viewer
icons/             Extension icons (16, 48, 128px)
```

## JSON Format

See [USAGE.md](USAGE.md) for the full JSON schema and integration guide.

## Requirements

- Google Chrome (or Chromium-based browser)
- Manifest V3 compatible (Chrome 88+)
