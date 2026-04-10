const DEFAULT_SHOWN = 3;
let extractedData = null;
let allMeaningsVisible = false;

document.addEventListener('DOMContentLoaded', async () => {
  updateVocabCount();

  // Check if we're on a Jisho word page
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab || !tab.url || !tab.url.match(/^https:\/\/jisho\.org\/word\/.+/)) {
    document.getElementById('not-jisho').classList.remove('hidden');
    document.getElementById('btn-export-fallback').addEventListener('click', exportJSON);
    document.getElementById('btn-import-fallback').addEventListener('change', importJSON);
    return;
  }

  // Extract data from the page
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractData' });
    if (response && response.word) {
      extractedData = response;
      renderWord(response);
      document.getElementById('word-section').classList.remove('hidden');
    } else {
      showNotJisho();
    }
  } catch (e) {
    showNotJisho();
  }

  // Button handlers
  document.getElementById('btn-save').addEventListener('click', saveWord);
  document.getElementById('btn-export').addEventListener('click', exportJSON);
  document.getElementById('btn-import').addEventListener('change', importJSON);
  document.getElementById('btn-show-all').addEventListener('click', toggleAllMeanings);
});

function showNotJisho() {
  document.getElementById('not-jisho').classList.remove('hidden');
  document.getElementById('btn-export-fallback').addEventListener('click', exportJSON);
  document.getElementById('btn-import-fallback').addEventListener('change', importJSON);
}

function renderWord(data) {
  // Word display
  document.getElementById('word-reading').textContent = data.reading;
  document.getElementById('word-text').textContent = data.word;

  // Tags
  const tagsEl = document.getElementById('word-tags');
  tagsEl.innerHTML = '';
  if (data.tags.common) {
    tagsEl.appendChild(createTag('Common word', 'tag-common'));
  }
  if (data.tags.jlpt) {
    tagsEl.appendChild(createTag('JLPT ' + data.tags.jlpt, 'tag-jlpt'));
  }
  if (data.tags.wanikani !== null) {
    tagsEl.appendChild(createTag('WK Lv. ' + data.tags.wanikani, 'tag-wanikani'));
  }

  // Meanings
  const listEl = document.getElementById('meanings-list');
  listEl.innerHTML = '';
  const showAllBtn = document.getElementById('btn-show-all');

  data.meanings.forEach((m, i) => {
    const item = document.createElement('div');
    item.className = 'meaning-item';
    if (i >= DEFAULT_SHOWN) item.classList.add('hidden-meaning');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = i < DEFAULT_SHOWN;
    cb.dataset.index = i;

    const content = document.createElement('div');
    content.className = 'meaning-content';

    const pos = document.createElement('div');
    pos.className = 'meaning-pos';
    pos.textContent = m.partOfSpeech;

    const def = document.createElement('div');
    def.className = 'meaning-def';
    def.textContent = m.definition;

    content.appendChild(pos);
    content.appendChild(def);

    if (m.supplemental) {
      const supp = document.createElement('div');
      supp.className = 'meaning-supp';
      supp.textContent = m.supplemental;
      content.appendChild(supp);
    }

    item.appendChild(cb);
    item.appendChild(content);
    listEl.appendChild(item);
  });

  if (data.meanings.length > DEFAULT_SHOWN) {
    showAllBtn.classList.remove('hidden');
    showAllBtn.textContent = 'Show all (' + data.meanings.length + ' meanings)';
  }

  // Kanji breakdown
  if (data.kanji && data.kanji.length > 0) {
    const kanjiSection = document.getElementById('kanji-section');
    kanjiSection.classList.remove('hidden');
    const kanjiList = document.getElementById('kanji-list');
    kanjiList.innerHTML = '';

    data.kanji.forEach(k => {
      const entry = document.createElement('div');
      entry.className = 'kanji-entry';

      const charEl = document.createElement('div');
      charEl.className = 'kanji-char';
      charEl.textContent = k.character;

      const details = document.createElement('div');
      details.className = 'kanji-details';

      const meanings = document.createElement('div');
      meanings.className = 'kanji-meanings';
      meanings.textContent = k.meanings.join(', ');

      const readings = document.createElement('div');
      readings.className = 'kanji-readings';
      const parts = [];
      if (k.kunReadings.length) parts.push('Kun: ' + k.kunReadings.join(', '));
      if (k.onReadings.length) parts.push('On: ' + k.onReadings.join(', '));
      readings.textContent = parts.join(' | ');

      const meta = document.createElement('div');
      meta.className = 'kanji-meta';
      const metaParts = [];
      if (k.strokes) metaParts.push(k.strokes + ' strokes');
      if (k.jlpt) metaParts.push('JLPT ' + k.jlpt);
      if (k.grade) metaParts.push('Grade ' + k.grade);
      meta.textContent = metaParts.join(' / ');

      details.appendChild(meanings);
      details.appendChild(readings);
      details.appendChild(meta);
      entry.appendChild(charEl);
      entry.appendChild(details);
      kanjiList.appendChild(entry);
    });
  }

  // Notes
  if (data.notes) {
    document.getElementById('notes-section').classList.remove('hidden');
    document.getElementById('notes-text').textContent = data.notes;
  }
}

function createTag(text, className) {
  const span = document.createElement('span');
  span.className = 'tag ' + className;
  span.textContent = text;
  return span;
}

function toggleAllMeanings() {
  allMeaningsVisible = !allMeaningsVisible;
  const items = document.querySelectorAll('.meaning-item');
  const btn = document.getElementById('btn-show-all');

  items.forEach((item, i) => {
    if (i >= DEFAULT_SHOWN) {
      item.classList.toggle('hidden-meaning', !allMeaningsVisible);
    }
  });

  btn.textContent = allMeaningsVisible
    ? 'Show fewer'
    : 'Show all (' + extractedData.meanings.length + ' meanings)';
}

async function saveWord() {
  if (!extractedData) return;

  // Collect only checked meanings
  const checkboxes = document.querySelectorAll('#meanings-list input[type="checkbox"]');
  const selectedMeanings = [];
  checkboxes.forEach(cb => {
    if (cb.checked) {
      selectedMeanings.push(extractedData.meanings[parseInt(cb.dataset.index)]);
    }
  });

  if (selectedMeanings.length === 0) {
    showStatus('Select at least one meaning to save.', 'status-error');
    return;
  }

  const wordToSave = {
    word: extractedData.word,
    reading: extractedData.reading,
    tags: extractedData.tags,
    meanings: selectedMeanings,
    kanji: extractedData.kanji,
    notes: extractedData.notes,
    url: extractedData.url
  };

  try {
    const result = await chrome.runtime.sendMessage({ action: 'saveWord', data: wordToSave });
    if (!result) {
      showStatus('No response from extension. Try reloading.', 'status-error');
    } else if (result.success) {
      showStatus('Saved to jisho-vocabulary.json (' + result.count + ' words)', 'status-success');
      updateVocabCount();
    } else if (result.reason === 'duplicate') {
      showStatus('This word is already in your vocabulary.', 'status-duplicate');
    } else {
      showStatus('Failed to save.', 'status-error');
    }
  } catch (e) {
    showStatus('Save failed: ' + e.message, 'status-error');
  }
}

async function exportJSON() {
  try {
    const result = await chrome.runtime.sendMessage({ action: 'exportJSON' });
    const vocab = (result && result.vocabulary) || [];

    if (vocab.length === 0) {
      showStatus('No vocabulary saved yet.', 'status-error');
      return;
    }

    const json = JSON.stringify(vocab, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'jisho-vocabulary.json';
    a.click();
    URL.revokeObjectURL(url);
  } catch (e) {
    showStatus('Export failed: ' + e.message, 'status-error');
  }
}

function showStatus(msg, className) {
  const el = document.getElementById('save-status');
  el.textContent = msg;
  el.className = className;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 3000);
}

async function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  let text;
  try {
    text = await file.text();
  } catch (e) {
    showStatus('Could not read file.', 'status-error');
    event.target.value = '';
    return;
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    showStatus('Invalid JSON file.', 'status-error');
    event.target.value = '';
    return;
  }

  try {
    const result = await chrome.runtime.sendMessage({ action: 'importVocabulary', data });
    if (!result) {
      showStatus('No response from extension. Try reloading.', 'status-error');
    } else if (result.success) {
      showStatus('Imported ' + result.added + ' new, ' + result.skipped + ' skipped (' + result.count + ' total)', 'status-success');
      updateVocabCount();
    } else {
      showStatus(result.message || 'Import failed.', 'status-error');
    }
  } catch (e) {
    showStatus('Import failed: ' + e.message, 'status-error');
  }

  // Reset file input so the same file can be imported again
  event.target.value = '';
}

async function updateVocabCount() {
  const result = await chrome.runtime.sendMessage({ action: 'getVocabulary' });
  const count = (result || []).length;
  const el = document.getElementById('vocab-count');
  el.textContent = count > 0 ? count + ' saved' : '';
}
