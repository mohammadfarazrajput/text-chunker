document.addEventListener('DOMContentLoaded', () => {
  const inputText = document.getElementById('inputText');
  const splitBtn = document.getElementById('splitBtn');
  const clearBtn = document.getElementById('clearBtn');
  const currentChunksDiv = document.getElementById('currentChunks');
  const historyContainer = document.getElementById('historyContainer');

  // Load saved data
  chrome.storage.local.get(['inputText', 'currentChunks', 'history'], (data) => {
    if (data.inputText) inputText.value = data.inputText;
    if (data.currentChunks) renderCurrentChunks(data.currentChunks);
    if (data.history) renderHistory(data.history);
  });

  // Auto-save input
  inputText.addEventListener('input', () => {
    chrome.storage.local.set({ inputText: inputText.value });
  });

  // Split button
  splitBtn.addEventListener('click', () => {
    const text = inputText.value.trim();
    if (!text) return alert('Please paste text first!');

    const chunks = splitText(text);
    const timestamp = new Date().toLocaleString();
    const splitData = { timestamp, chunks, originalText: text };

    chrome.storage.local.set({ currentChunks: splitData, inputText: text });

    chrome.storage.local.get(['history'], (data) => {
      const history = data.history || [];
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
    currentChunksDiv.innerHTML = '';
    chrome.storage.local.remove(['inputText', 'currentChunks']);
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

  function createChunkHTML(chunk, index, isHistory = false) {
    const preview = chunk.substring(0, 120) + (chunk.length > 120 ? '...' : '');
    const fullId = `full-${Date.now()}-${index}`;
    
    return `
      <div class="chunk-row" data-full-id="${fullId}">
        <div class="chunk-header">
          <div>Part ${index + 1} <span style="color:#666">(${chunk.split(' ').length} words)</span></div>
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
      return;
    }

    currentChunksDiv.innerHTML = `
      <div class="chunk-container">
        <div class="timestamp">Current • ${data.timestamp} • ${data.chunks.length} parts</div>
        ${data.chunks.map((chunk, i) => createChunkHTML(chunk, i)).join('')}
      </div>
    `;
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
          ${item.chunks.map((chunk, i) => createChunkHTML(chunk, i, true)).join('')}
        </div>
      </div>
      <hr>
    `).join('');

    attachChunkListeners(historyContainer);
  }

  function attachChunkListeners(container) {
    // Toggle full text on row click (except button)
    container.querySelectorAll('.chunk-row').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.copy-btn')) return;
        const fullId = row.getAttribute('data-full-id');
        const fullDiv = document.getElementById(fullId);
        fullDiv.style.display = fullDiv.style.display === 'block' ? 'none' : 'block';
      });
    });

    // Copy buttons
    container.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', () => {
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