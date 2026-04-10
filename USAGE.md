# Vocabulary JSON Structure

This document describes the JSON format used by the Jisho Vocabulary Saver extension. Use this as a reference when building tools that import or display the vocabulary data.

## File Format

The exported file (`jisho-vocabulary.json`) contains a **JSON array** of word objects. Each object represents one saved vocabulary entry.

```json
[
  { ... word object ... },
  { ... word object ... }
]
```

## Word Object Schema

| Field     | Type     | Description                                      |
|-----------|----------|--------------------------------------------------|
| `word`    | string   | The word in kanji/kana form (e.g. `"学校"`)       |
| `reading` | string   | Full hiragana reading (e.g. `"がっこう"`)          |
| `tags`    | object   | Metadata tags (see below)                        |
| `meanings`| array    | Selected definitions (see below)                 |
| `kanji`   | array    | Kanji breakdown for each character (see below)   |
| `notes`   | string   | Additional notes from Jisho (may be empty `""`)  |
| `url`     | string   | Source URL on jisho.org                           |
| `savedAt` | string   | ISO 8601 timestamp when the word was saved        |

## Tags Object

| Field      | Type           | Description                                   |
|------------|----------------|-----------------------------------------------|
| `common`   | boolean        | `true` if marked as a common word on Jisho    |
| `jlpt`     | string or null | JLPT level (e.g. `"N5"`, `"N1"`) or `null`   |
| `wanikani` | number or null | WaniKani level (e.g. `7`) or `null`           |

## Meaning Object

Each entry in the `meanings` array:

| Field          | Type   | Description                                              |
|----------------|--------|----------------------------------------------------------|
| `number`       | string | Meaning number from Jisho (e.g. `"1"`, `"2"`)           |
| `partOfSpeech` | string | Grammatical category (e.g. `"Noun"`, `"Suru verb - included"`) |
| `definition`   | string | English definition text                                  |
| `supplemental` | string | Additional info (e.g. `"Usually written using kana alone"`) or empty string |

Only meanings with real grammatical part-of-speech tags are included. "Place", "Wikipedia definition", and "Notes" entries from Jisho are excluded from this array.

## Kanji Object

Each entry in the `kanji` array represents one kanji character in the word:

| Field         | Type           | Description                                |
|---------------|----------------|--------------------------------------------|
| `character`   | string         | The kanji character (e.g. `"学"`)           |
| `meanings`    | string[]       | English meanings (e.g. `["study", "learning", "science"]`) |
| `kunReadings` | string[]       | Kun'yomi readings (e.g. `["まな.ぶ"]`)      |
| `onReadings`  | string[]       | On'yomi readings (e.g. `["ガク"]`)          |
| `jlpt`        | string or null | JLPT level for this kanji or `null`        |
| `grade`       | string or null | School grade level (e.g. `"1"`) or `null`  |
| `strokes`     | number or null | Stroke count or `null`                     |

## Complete Example

```json
[
  {
    "word": "学校",
    "reading": "がっこう",
    "tags": {
      "common": true,
      "jlpt": "N5",
      "wanikani": 7
    },
    "meanings": [
      {
        "number": "1",
        "partOfSpeech": "Noun",
        "definition": "school",
        "supplemental": ""
      }
    ],
    "kanji": [
      {
        "character": "学",
        "meanings": ["study", "learning", "science"],
        "kunReadings": ["まな.ぶ"],
        "onReadings": ["ガク"],
        "jlpt": "N5",
        "grade": "1",
        "strokes": 8
      },
      {
        "character": "校",
        "meanings": ["exam", "school", "printing", "proof", "correction"],
        "kunReadings": [],
        "onReadings": ["コウ", "キョウ"],
        "jlpt": "N5",
        "grade": "1",
        "strokes": 10
      }
    ],
    "notes": "",
    "url": "https://jisho.org/word/学校",
    "savedAt": "2026-04-10T14:30:00.000Z"
  }
]
```

## Integration Guide

### Loading the file

```javascript
// Browser
const response = await fetch('jisho-vocabulary.json');
const vocabulary = await response.json();

// Node.js
const fs = require('fs');
const vocabulary = JSON.parse(fs.readFileSync('jisho-vocabulary.json', 'utf-8'));

// Python
import json
with open('jisho-vocabulary.json', 'r', encoding='utf-8') as f:
    vocabulary = json.load(f)
```

### Common queries

```javascript
// All N5 words
const n5 = vocabulary.filter(w => w.tags.jlpt === 'N5');

// All common words
const common = vocabulary.filter(w => w.tags.common);

// Words with a specific kanji
const withKanji = vocabulary.filter(w =>
  w.kanji.some(k => k.character === '学')
);

// Search definitions
const matches = vocabulary.filter(w =>
  w.meanings.some(m => m.definition.toLowerCase().includes('school'))
);

// Group by JLPT level
const byJlpt = vocabulary.reduce((acc, w) => {
  const level = w.tags.jlpt || 'unrated';
  (acc[level] = acc[level] || []).push(w);
  return acc;
}, {});

// Sort by save date (newest first)
const sorted = [...vocabulary].sort(
  (a, b) => new Date(b.savedAt) - new Date(a.savedAt)
);
```

### Flashcard integration

Each word object maps naturally to flashcard apps:

| Flashcard field | Source                                      |
|-----------------|---------------------------------------------|
| Front           | `word` + `reading`                          |
| Back            | `meanings[].definition` joined              |
| Tags            | `tags.jlpt`, `tags.common`, `tags.wanikani` |
| Extra           | `kanji[].meanings`, `notes`                 |
