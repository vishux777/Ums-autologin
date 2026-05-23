// Popup Script - Made by DarkExploiter

document.addEventListener('DOMContentLoaded', async () => {
  const regNoEl    = document.getElementById('regNo');
  const passwordEl = document.getElementById('password');
  const autoFillEl = document.getElementById('autoFill');
  const autoSubmitEl = document.getElementById('autoSubmit');
  const saveBtn    = document.getElementById('saveBtn');
  const toast      = document.getElementById('toast');
  const togglePw   = document.getElementById('togglePw');
  const recordBtn  = document.getElementById('recordBtn');
  const shortcutDisplay = document.getElementById('shortcutDisplay');
  const recordingMsg    = document.getElementById('recordingMsg');
  const chromeNote      = document.getElementById('chromeShortcutNote');

  let isRecording = false;

  // ── Load saved data ──────────────────────────────────────────
  chrome.storage.local.get(['regNo', 'encryptedPassword', 'autoFill', 'autoSubmit', 'shortcut'], async (data) => {
    if (data.regNo) regNoEl.value = data.regNo;

    if (data.encryptedPassword) {
      const decrypted = await decryptPassword(data.encryptedPassword);
      if (decrypted) passwordEl.value = decrypted;
    }

    autoFillEl.checked   = data.autoFill   !== false;
    autoSubmitEl.checked = data.autoSubmit !== false;

    if (data.shortcut) {
      shortcutDisplay.textContent = data.shortcut;
    }
  });

  // ── Toggle password visibility ───────────────────────────────
  togglePw.addEventListener('click', () => {
    passwordEl.type = passwordEl.type === 'password' ? 'text' : 'password';
    togglePw.textContent = passwordEl.type === 'password' ? '👁' : '🙈';
  });

  // ── Save credentials ─────────────────────────────────────────
  saveBtn.addEventListener('click', async () => {
    const reg = regNoEl.value.trim();
    const pw  = passwordEl.value;

    if (!reg || !pw) {
      showToast('⚠ FILL BOTH FIELDS', 'error'); return;
    }

    // Encrypt password before saving
    const encrypted = await encryptPassword(pw);

    chrome.storage.local.set({
      regNo: reg,
      encryptedPassword: encrypted,
      autoFill:   autoFillEl.checked,
      autoSubmit: autoSubmitEl.checked
    }, () => showToast('✓ SAVED & ENCRYPTED', 'success'));
  });

  // Save toggles instantly on change
  autoFillEl.addEventListener('change',   () => chrome.storage.local.set({ autoFill:   autoFillEl.checked }));
  autoSubmitEl.addEventListener('change', () => chrome.storage.local.set({ autoSubmit: autoSubmitEl.checked }));

  // ── Shortcut recorder ────────────────────────────────────────
  recordBtn.addEventListener('click', () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  });

  function startRecording() {
    isRecording = true;
    document.body.classList.add('recording');
    recordBtn.textContent = '✕ CANCEL';
    recordingMsg.style.display = 'block';
    chromeNote.style.display = 'none';
    shortcutDisplay.textContent = '...';
    document.addEventListener('keydown', captureShortcut, true);
  }

  function stopRecording() {
    isRecording = false;
    document.body.classList.remove('recording');
    recordBtn.textContent = '▶ SET NEW SHORTCUT';
    recordingMsg.style.display = 'none';
    document.removeEventListener('keydown', captureShortcut, true);
    // Restore saved shortcut
    chrome.storage.local.get('shortcut', (d) => {
      shortcutDisplay.textContent = d.shortcut || 'Alt + U';
    });
  }

  function captureShortcut(e) {
    e.preventDefault();
    e.stopPropagation();

    const key = e.key;

    // Ignore standalone modifiers
    if (['Control','Shift','Alt','Meta'].includes(key)) return;

    const parts = [];
    if (e.ctrlKey)  parts.push('Ctrl');
    if (e.shiftKey) parts.push('Shift');
    if (e.altKey)   parts.push('Alt');

    // Must have at least one modifier
    if (parts.length === 0) {
      shortcutDisplay.textContent = '⚠ ADD MODIFIER';
      return;
    }

    const keyLabel = key.length === 1 ? key.toUpperCase() : key;
    parts.push(keyLabel);

    const combo = parts.join(' + ');
    shortcutDisplay.textContent = combo;

    // Save the display string
    chrome.storage.local.set({ shortcut: combo });

    // Show note about chrome://extensions/shortcuts for actual binding
    chromeNote.style.display = 'block';
    stopRecording();
    showToast('✓ SHORTCUT SAVED', 'success');
  }

  // ── Toast helper ─────────────────────────────────────────────
  function showToast(msg, type) {
    toast.textContent = msg;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 2500);
  }
});
