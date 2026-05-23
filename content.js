// UMS Auto Login - Content Script
// Made by DarkExploiter

// ── Crypto helpers (inline, no module imports in content scripts) ──
const SALT_KEY = 'ums_crypto_salt';
const IV_KEY   = 'ums_crypto_iv';

async function getKeys() {
  return new Promise((resolve) => {
    chrome.storage.local.get([SALT_KEY, IV_KEY], (data) => {
      if (!data[SALT_KEY] || !data[IV_KEY]) { resolve(null); return; }
      resolve({
        salt: new Uint8Array(data[SALT_KEY]),
        iv:   new Uint8Array(data[IV_KEY])
      });
    });
  });
}

async function deriveKey(salt) {
  const base = chrome.runtime.id + '_ums_darkexploiter_key';
  const enc  = new TextEncoder();
  const km   = await crypto.subtle.importKey('raw', enc.encode(base), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name:'PBKDF2', salt, iterations:100000, hash:'SHA-256' },
    km, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']
  );
}

async function decryptPw(encArr) {
  try {
    const keys = await getKeys();
    if (!keys) return null;
    const key = await deriveKey(keys.salt);
    const dec = await crypto.subtle.decrypt({ name:'AES-GCM', iv:keys.iv }, key, new Uint8Array(encArr));
    return new TextDecoder().decode(dec);
  } catch(e) { return null; }
}

// ── Main ──────────────────────────────────────────────────────
(async function () {
  const data = await new Promise(r => chrome.storage.local.get(['regNo','encryptedPassword','autoFill','autoSubmit'], r));

  if (!data.regNo || !data.encryptedPassword) return;
  if (data.autoFill === false) return;

  const password = await decryptPw(data.encryptedPassword);
  if (!password) return;

  await waitForElement('#txtU');
  const alreadyFilled = sessionStorage.getItem('ums_reg_filled') === '1';

  if (alreadyFilled) {
    sessionStorage.removeItem('ums_reg_filled');
    await waitForElement('input[type="password"]');
    setTimeout(() => {
      fillField('input[type="password"]', password);
      if (data.autoSubmit !== false) watchTurnstileAndSubmit();
    }, 500);
  } else {
    sessionStorage.setItem('ums_reg_filled', '1');
    fillField('#txtU', data.regNo);
  }

  function fillField(selector, value) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.focus();
    el.value = value;
    el.dispatchEvent(new Event('input',  { bubbles:true }));
    el.dispatchEvent(new Event('change', { bubbles:true }));
    el.blur();
  }

  function watchTurnstileAndSubmit() {
    let submitted = false, attempts = 0;
    const iv = setInterval(() => {
      if (submitted || ++attempts > 120) { clearInterval(iv); return; }
      if (isTurnstileSuccess()) {
        clearInterval(iv); submitted = true;
        setTimeout(clickLogin, 700);
      }
    }, 500);
  }

  function isTurnstileSuccess() {
    const r = document.querySelector('input[name="cf-turnstile-response"]');
    if (r && r.value && r.value.length > 10) return true;
    for (const f of document.querySelectorAll('iframe'))
      if (f.src?.includes('challenges.cloudflare.com') && f.offsetHeight > 0 && f.offsetHeight < 80) return true;
    return false;
  }

  function clickLogin() {
    const btn = document.querySelector('input[type="submit"][value="Login"]');
    if (btn) btn.click();
    else document.getElementById('form1')?.submit();
  }

  function waitForElement(selector, timeout = 12000) {
    return new Promise(resolve => {
      if (document.querySelector(selector)) { resolve(); return; }
      const obs = new MutationObserver(() => {
        if (document.querySelector(selector)) { obs.disconnect(); resolve(); }
      });
      obs.observe(document.body, { childList:true, subtree:true });
      setTimeout(() => { obs.disconnect(); resolve(); }, timeout);
    });
  }
})();
