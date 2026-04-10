// Content script: extracts vocabulary data from jisho.org/word/* pages
// Runs at document_idle, sends data to popup on request

function extractWordData() {
  const result = {
    word: '',
    reading: '',
    tags: { common: false, jlpt: null, wanikani: null },
    meanings: [],
    kanji: [],
    notes: '',
    url: window.location.href
  };

  // 1. Word representation
  const repEl = document.querySelector('.concept_light-representation');
  if (repEl) {
    // Reading: concatenate all furigana spans
    const furiganaSpans = repEl.querySelectorAll('.furigana > span');
    result.reading = Array.from(furiganaSpans)
      .map(s => s.textContent.trim())
      .join('');

    // Word: full text content of .text
    const textEl = repEl.querySelector('.text');
    if (textEl) {
      result.word = textEl.textContent.trim();
    }
  }

  // 2. Status tags
  const statusEl = document.querySelector('.concept_light-status');
  if (statusEl) {
    const tags = statusEl.querySelectorAll('.concept_light-tag');
    tags.forEach(tag => {
      const text = tag.textContent.trim();
      if (text === 'Common word') {
        result.tags.common = true;
      } else if (text.startsWith('JLPT')) {
        result.tags.jlpt = text.replace('JLPT ', '');
      } else if (text.startsWith('Wanikani level') || text.includes('Wanikani level')) {
        const match = text.match(/Wanikani level (\d+)/);
        if (match) result.tags.wanikani = parseInt(match[1], 10);
      }
    });
  }

  // 3. Meanings
  const meaningsWrapper = document.querySelector('.meanings-wrapper');
  if (meaningsWrapper) {
    let currentPOS = '';
    const skipTags = ['place', 'wikipedia definition', 'notes'];
    const children = meaningsWrapper.children;

    for (let i = 0; i < children.length; i++) {
      const child = children[i];

      if (child.classList.contains('meaning-tags')) {
        currentPOS = child.textContent.trim();
        continue;
      }

      if (child.classList.contains('meaning-wrapper')) {
        const posLower = currentPOS.toLowerCase();

        // Handle notes separately
        if (posLower === 'notes') {
          const noteEl = child.querySelector('.meaning-definition');
          if (noteEl) {
            result.notes = noteEl.textContent.trim().replace(/^\d+\.\s*/, '');
          }
          continue;
        }

        // Skip Place and Wikipedia entries
        if (skipTags.includes(posLower)) continue;

        const defEl = child.querySelector('.meaning-meaning');
        const suppEl = child.querySelector('.supplemental_info');
        const numEl = child.querySelector('.meaning-definition-section_divider');

        if (defEl) {
          result.meanings.push({
            number: numEl ? numEl.textContent.trim().replace(/\.\s*$/, '') : '',
            partOfSpeech: currentPOS,
            definition: defEl.textContent.trim(),
            supplemental: suppEl ? suppEl.textContent.trim() : ''
          });
        }
      }
    }
  }

  // 4. Kanji breakdown
  const kanjiBlock = document.querySelector('.kanji_light_block');
  if (kanjiBlock) {
    const entries = kanjiBlock.querySelectorAll('.entry.kanji_light');
    entries.forEach(entry => {
      const charEl = entry.querySelector('.literal_block .character');
      const meaningsEl = entry.querySelector('.meanings.english.sense');
      const kunEl = entry.querySelector('.kun.readings');
      const onEl = entry.querySelector('.on.readings');
      const infoEl = entry.querySelector('.info');

      const kanjiData = {
        character: charEl ? charEl.textContent.trim() : '',
        meanings: [],
        kunReadings: [],
        onReadings: [],
        jlpt: null,
        grade: null,
        strokes: null
      };

      // Meanings
      if (meaningsEl) {
        kanjiData.meanings = Array.from(meaningsEl.querySelectorAll('span'))
          .map(s => s.textContent.trim().replace(/,\s*$/, ''))
          .filter(s => s.length > 0);
      }

      // Kun readings
      if (kunEl) {
        kanjiData.kunReadings = Array.from(kunEl.querySelectorAll('a'))
          .map(a => a.textContent.trim())
          .filter(s => s.length > 0);
      }

      // On readings
      if (onEl) {
        kanjiData.onReadings = Array.from(onEl.querySelectorAll('a'))
          .map(a => a.textContent.trim())
          .filter(s => s.length > 0);
      }

      // Info: strokes, JLPT, grade
      if (infoEl) {
        const infoText = infoEl.textContent;
        const strokeMatch = infoText.match(/(\d+)\s*strokes?/);
        if (strokeMatch) kanjiData.strokes = parseInt(strokeMatch[1], 10);

        const jlptMatch = infoText.match(/JLPT\s+(N\d)/);
        if (jlptMatch) kanjiData.jlpt = jlptMatch[1];

        const gradeMatch = infoText.match(/taught in grade (\d+)/);
        if (gradeMatch) kanjiData.grade = gradeMatch[1];
      }

      result.kanji.push(kanjiData);
    });
  }

  return result;
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractData') {
    const data = extractWordData();
    sendResponse(data);
  }
  return true;
});
