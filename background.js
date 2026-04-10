// Service worker: handles vocabulary storage, local file sync, and JSON export

const FILENAME = 'jisho-vocabulary.json';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveWord') {
    saveWord(request.data).then(result => sendResponse(result));
    return true;
  }

  if (request.action === 'getVocabulary') {
    chrome.storage.local.get({ vocabulary: [] }, (result) => {
      sendResponse(result.vocabulary);
    });
    return true;
  }

  if (request.action === 'exportJSON') {
    exportVocabulary().then(result => sendResponse(result));
    return true;
  }

  if (request.action === 'deleteWord') {
    deleteWord(request.index).then(result => sendResponse(result));
    return true;
  }

  if (request.action === 'importVocabulary') {
    importVocabulary(request.data).then(result => sendResponse(result));
    return true;
  }
});

async function saveWord(wordData) {
  return new Promise((resolve) => {
    chrome.storage.local.get({ vocabulary: [] }, (result) => {
      const vocab = result.vocabulary;

      // Check for duplicates by word + reading
      const exists = vocab.some(
        entry => entry.word === wordData.word && entry.reading === wordData.reading
      );

      if (exists) {
        resolve({ success: false, reason: 'duplicate' });
        return;
      }

      wordData.savedAt = new Date().toISOString();
      vocab.push(wordData);

      chrome.storage.local.set({ vocabulary: vocab }, () => {
        writeToFile(vocab);
        resolve({ success: true, count: vocab.length });
      });
    });
  });
}

async function deleteWord(index) {
  return new Promise((resolve) => {
    chrome.storage.local.get({ vocabulary: [] }, (result) => {
      const vocab = result.vocabulary;
      if (index >= 0 && index < vocab.length) {
        vocab.splice(index, 1);
        chrome.storage.local.set({ vocabulary: vocab }, () => {
          writeToFile(vocab);
          resolve({ success: true, count: vocab.length });
        });
      } else {
        resolve({ success: false });
      }
    });
  });
}

async function exportVocabulary() {
  return new Promise((resolve) => {
    chrome.storage.local.get({ vocabulary: [] }, (result) => {
      resolve({ vocabulary: result.vocabulary });
    });
  });
}

// Import vocabulary from a JSON file. Validates structure matches our format,
// then merges with existing vocab, skipping duplicates by word + reading.
async function importVocabulary(imported) {
  return new Promise((resolve) => {
    // Validate: must be an array where each entry has word and reading
    if (!Array.isArray(imported)) {
      resolve({ success: false, reason: 'invalid', message: 'File must contain a JSON array.' });
      return;
    }

    const valid = imported.every(entry =>
      typeof entry === 'object' && entry !== null &&
      typeof entry.word === 'string' &&
      typeof entry.reading === 'string' &&
      Array.isArray(entry.meanings)
    );

    if (!valid) {
      resolve({ success: false, reason: 'invalid', message: 'Entries must have word, reading, and meanings fields.' });
      return;
    }

    chrome.storage.local.get({ vocabulary: [] }, (result) => {
      const vocab = result.vocabulary;
      const existingKeys = new Set(vocab.map(e => e.word + '|' + e.reading));
      let added = 0;
      let skipped = 0;

      for (const entry of imported) {
        const key = entry.word + '|' + entry.reading;
        if (existingKeys.has(key)) {
          skipped++;
        } else {
          if (!entry.savedAt) entry.savedAt = new Date().toISOString();
          vocab.push(entry);
          existingKeys.add(key);
          added++;
        }
      }

      chrome.storage.local.set({ vocabulary: vocab }, () => {
        writeToFile(vocab);
        resolve({ success: true, added, skipped, count: vocab.length });
      });
    });
  });
}

// Write vocabulary array to a local JSON file via chrome.downloads.
// Uses conflictAction 'overwrite' so it always updates the same file
// in the user's default Downloads folder.
function writeToFile(vocab) {
  try {
    const json = JSON.stringify(vocab, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const reader = new FileReader();

    reader.onerror = () => {
      console.error('Jisho Vocab Saver: failed to read blob for file export.');
    };

    reader.onload = () => {
      chrome.downloads.download({
        url: reader.result,
        filename: FILENAME,
        conflictAction: 'overwrite',
        saveAs: false
      }, (downloadId) => {
        if (chrome.runtime.lastError) {
          console.error('Jisho Vocab Saver: download failed -', chrome.runtime.lastError.message);
        }
      });
    };

    reader.readAsDataURL(blob);
  } catch (e) {
    console.error('Jisho Vocab Saver: writeToFile error -', e.message);
  }
}
