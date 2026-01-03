document.addEventListener('DOMContentLoaded', () => {
  const inputText = document.getElementById('inputText');
  const splitBtn = document.getElementById('splitBtn');
  const clearBtn = document.getElementById('clearBtn');
  const downloadAllBtn = document.getElementById('downloadAllBtn');
  const downloadZipBtn = document.getElementById('downloadZipBtn');
  const currentChunksDiv = document.getElementById('currentChunks');
  const historyContainer = document.getElementById('historyContainer');

  let currentSplitData = null;

  // Load saved data
  chrome.storage.local.get(['inputText', 'currentChunks', 'history'], (data) => {
    if (data.inputText) inputText.value = data.inputText;
    if (data.currentChunks) {
      currentSplitData = data.currentChunks;
      renderCurrentChunks(data.currentChunks);
    }
    if (data.history) renderHistory(data.history);
  });

  // Auto-save input
  inputText.addEventListener('input', () => {
    chrome.storage.local.set({ inputText: inputText.value });
  });

  // Split
  splitBtn.addEventListener('click', () => {
    const text = inputText.value.trim();
    if (!text) return alert('Please paste some text first!');

    const chunks = splitText(text);
    const timestamp = new Date().toLocaleString();
    const splitData = { timestamp, chunks, originalText: text };

    currentSplitData = splitData;

    chrome.storage.local.set({ currentChunks: splitData, inputText: text });

    chrome.storage.local.get(['history'], (result) => {
      const history = result.history || [];
      history.unshift(splitData);
      chrome.storage.local.set({ history }, () => {
        renderCurrentChunks(splitData);
        renderHistory(history);
      });
    });
  });

  // Clear current
  clearBtn.addEventListener('click', () => {
    inputText.value = '';
    currentChunksDiv.innerHTML = '<p>No current split.</p>';
    downloadAllBtn.style.display = 'none';
    downloadZipBtn.style.display = 'none';
    currentSplitData = null;
    chrome.storage.local.remove(['inputText', 'currentChunks']);
  });

  // Download All as separate TXT files
  downloadAllBtn.addEventListener('click', () => {
    if (!currentSplitData?.chunks?.length) return;

    const timestamp = new Date().toISOString().slice(0,19).replace(/:/g, '-');

    currentSplitData.chunks.forEach((chunk, i) => {
      const partNum = String(i + 1).padStart(2, '0');
      const filename = `Part_${partNum}_${timestamp}.txt`;
      const blob = new Blob([chunk], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    });

    alert(`Downloaded ${currentSplitData.chunks.length} individual TXT files!`);
  });

  // Download All as ZIP (instant, using bundled JSZip)
  downloadZipBtn.addEventListener('click', () => {
    if (!currentSplitData?.chunks?.length) return;

    const zip = new JSZip();
    const timestamp = new Date().toISOString().slice(0,19).replace(/:/g, '-');
    const zipFilename = `Text_Chunks_${timestamp}.zip`;

    currentSplitData.chunks.forEach((chunk, i) => {
      const partNum = String(i + 1).padStart(2, '0');
      zip.file(`Part_${partNum}.txt`, chunk);
    });

    zip.generateAsync({ type: "blob" }).then((content) => {
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = zipFilename;
      a.click();
      URL.revokeObjectURL(url);

      alert(`All ${currentSplitData.chunks.length} chunks downloaded as one ZIP file!`);
    }).catch((err) => {
      console.error(err);
      alert('Error creating ZIP file. Try again.');
    });
  });

  function splitText(text) {
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const totalWords = words.length;
    const numChunks = Math.random() < 0.5 ? 13 : 14;
    const chunkSize = Math.ceil(totalWords / numChunks);
    const chunks = [];
    for (let i = 0; i < totalWords; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(' '));
    }
    return chunks;
  }

  function createChunkHTML(chunk, index) {
    const preview = chunk.substring(0, 130) + (chunk.length > 130 ? '...' : '');
    const wordCount = chunk.split(/\s+/).filter(w => w.length).length;
    const fullId = `full-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    return `
      <div class="chunk-row" data-full-id="${fullId}">
        <div class="chunk-header">
          <div>Part ${index + 1} <span style="color:#666">(${wordCount} words)</span></div>
          <button class="copy-btn" data-text="${escapeHtml(chunk)}">Copy</button>
        </div>
        <div class="chunk-preview">${escapeHtml(preview)}</div>
        <div class="chunk-full" id="${fullId}">${escapeHtml(chunk)}</div>
      </div>
    `;
  }

  function renderCurrentChunks(data) {
    if (!data || !data.chunks.length) {
      currentChunksDiv.innerHTML = '<p>No current split.</p>';
      downloadAllBtn.style.display = 'none';
      downloadZipBtn.style.display = 'none';
      return;
    }

    currentChunksDiv.innerHTML = `
      <div class="chunk-container">
        <div class="timestamp">Current • ${data.timestamp} • ${data.chunks.length} parts</div>
        ${data.chunks.map((chunk, i) => createChunkHTML(chunk, i)).join('')}
      </div>
    `;

    downloadAllBtn.style.display = 'inline-block';
    downloadZipBtn.style.display = 'inline-block';

    attachChunkListeners(currentChunksDiv);
  }

  function renderHistory(history) {
    if (!history || history.length === 0) {
      historyContainer.innerHTML = '<p>No history yet.</p>';
      return;
    }

    historyContainer.innerHTML = history.map(item => `
      <div class="history-item">
        <div class="chunk-container">
          <div class="timestamp">${item.timestamp} • ${item.chunks.length} parts</div>
          ${item.chunks.map((chunk, i) => createChunkHTML(chunk, i)).join('')}
        </div>
      </div>
      <hr>
    `).join('');

    attachChunkListeners(historyContainer);
  }

  function attachChunkListeners(container) {
    container.querySelectorAll('.chunk-row').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.copy-btn')) return;
        const fullId = row.getAttribute('data-full-id');
        const fullDiv = document.getElementById(fullId);
        fullDiv.style.display = fullDiv.style.display === 'block' ? 'none' : 'block';
      });
    });

    container.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const text = btn.getAttribute('data-text');
        navigator.clipboard.writeText(text).then(() => {
          btn.textContent = 'Copied!';
          btn.classList.add('copied');
          setTimeout(() => {
            btn.textContent = 'Copy';
            btn.classList.remove('copied');
          }, 2000);
        });
      });
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});