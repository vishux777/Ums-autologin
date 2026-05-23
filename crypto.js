// Secure encryption/decryption using WebCrypto API
// Made by DarkExploiter

const SALT_KEY = 'ums_crypto_salt';
const IV_KEY   = 'ums_crypto_iv';

async function getOrCreateSalt() {
  return new Promise((resolve) => {
    chrome.storage.local.get([SALT_KEY, IV_KEY], async (data) => {
      let salt, iv;
      if (data[SALT_KEY] && data[IV_KEY]) {
        salt = new Uint8Array(data[SALT_KEY]);
        iv   = new Uint8Array(data[IV_KEY]);
      } else {
        salt = crypto.getRandomValues(new Uint8Array(16));
        iv   = crypto.getRandomValues(new Uint8Array(12));
        chrome.storage.local.set({
          [SALT_KEY]: Array.from(salt),
          [IV_KEY]:   Array.from(iv)
        });
      }
      resolve({ salt, iv });
    });
  });
}

async function deriveKey(salt) {
  // Use extension ID as base key material (unique per install)
  const baseKey = chrome.runtime.id + '_ums_darkexploiter_key';
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(baseKey), 'PBKDF2', false, ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptPassword(plaintext) {
  const { salt, iv } = await getOrCreateSalt();
  const key = await deriveKey(salt);
  const enc = new TextEncoder();
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plaintext)
  );
  return Array.from(new Uint8Array(encrypted));
}

async function decryptPassword(encryptedArray) {
  try {
    const { salt, iv } = await getOrCreateSalt();
    const key = await deriveKey(salt);
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      new Uint8Array(encryptedArray)
    );
    return new TextDecoder().decode(decrypted);
  } catch (e) {
    return null;
  }
}
