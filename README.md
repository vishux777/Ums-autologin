<div align="center">

```
██╗   ██╗███╗   ███╗███████╗     █████╗ ██╗   ██╗████████╗ ██████╗     ██╗      ██████╗  ██████╗ ██╗███╗   ██╗
██║   ██║████╗ ████║██╔════╝    ██╔══██╗██║   ██║╚══██╔══╝██╔═══██╗    ██║     ██╔═══██╗██╔════╝ ██║████╗  ██║
██║   ██║██╔████╔██║███████╗    ███████║██║   ██║   ██║   ██║   ██║    ██║     ██║   ██║██║  ███╗██║██╔██╗ ██║
██║   ██║██║╚██╔╝██║╚════██║    ██╔══██║██║   ██║   ██║   ██║   ██║    ██║     ██║   ██║██║   ██║██║██║╚██╗██║
╚██████╔╝██║ ╚═╝ ██║███████║    ██║  ██║╚██████╔╝   ██║   ╚██████╔╝    ███████╗╚██████╔╝╚██████╔╝██║██║ ╚████║
 ╚═════╝ ╚═╝     ╚═╝╚══════╝    ╚═╝  ╚═╝ ╚═════╝    ╚═╝    ╚═════╝     ╚══════╝ ╚═════╝  ╚═════╝ ╚═╝╚═╝  ╚═══╝
```

# UMS Auto Login
### Chrome Extension for LPU University Management System

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-orange?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![AES-256-GCM](https://img.shields.io/badge/Encryption-AES--256--GCM-green?style=for-the-badge&logo=letsencrypt&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
[![Made By](https://img.shields.io/badge/Made%20by-DarkExploiter-red?style=for-the-badge&logo=hackaday&logoColor=white)](https://github.com/vishux777)

> **Automate your LPU UMS login with one keypress. Your password never leaves your browser unencrypted.**

</div>

---

## 📸 Preview

| Popup UI | After Login Triggered |
|---|---|
| 3-column interface: Credentials · Options · Shortcut | Reg no fills → site reloads → password fills → Cloudflare verifies → Login clicks |

---

## ✨ Features

- 🔐 **AES-256-GCM Encryption** — Password stored encrypted using WebCrypto API with PBKDF2 key derivation. Never stored in plaintext.
- ⚡ **Full Auto-Login Flow** — Fills reg no, waits for ASP.NET postback reload, fills password, detects Cloudflare Turnstile success, clicks Login.
- ⌨️ **Custom Keyboard Shortcut** — Default `Alt+U`. Set any combo from the popup. Opens UMS tab and triggers login instantly.
- 🎛️ **Toggle Controls** — Independently enable/disable Auto Fill and Auto Submit.
- 💻 **Clean Hacker UI** — Dark themed 3-column popup with real-time status indicators.

---

## 🛠️ How It Works

```
Open UMS Page
     │
     ▼
Fill Registration Number (#txtU)
     │
     ▼  [ASP.NET postback — site reloads on its own]
     │
     ▼
Page Reloads → sessionStorage flag detected
     │
     ▼
Wait for password field (input[type="password"])
     │
     ▼
Decrypt password from chrome.storage → Fill password field
     │
     ▼
Cloudflare Turnstile auto-verifies (~5 seconds)
     │
     ▼
Poll for cf-turnstile-response token every 500ms
     │
     ▼
Token detected → click Login button ✓
```

> **Why not hardcoded IDs?** LPU UMS randomizes the password field ID and login button ID every session (e.g. `NZDyst0GjyRi`, `F0L4MaHFzbyD`). This extension uses `input[type="password"]` and `input[type="submit"][value="Login"]` selectors so it works every time regardless of ID rotation.

---

## 🔒 Security Design

| Layer | Implementation |
|---|---|
| **Encryption Algorithm** | AES-256-GCM (authenticated encryption) |
| **Key Derivation** | PBKDF2 with 100,000 iterations, SHA-256 |
| **Key Material** | Unique Chrome extension install ID (never leaves device) |
| **Salt & IV** | Randomly generated, stored in `chrome.storage.local` |
| **Storage** | Encrypted ciphertext only — plaintext never persisted |
| **API** | WebCrypto (`window.crypto.subtle`) — native browser crypto |

Password is encrypted before saving and decrypted only in-memory at login time. Even if `chrome.storage.local` is read directly, only the ciphertext is visible.

---

## 📦 Installation

### From Source (Developer Mode)

1. **Clone the repo**
   ```bash
   git clone https://github.com/vishux777/ums-autologin.git
   cd ums-autologin
   ```

2. **Load in Chrome**
   - Go to `chrome://extensions/`
   - Enable **Developer Mode** (top right toggle)
   - Click **Load unpacked**
   - Select the `ums-autologin` folder

3. **Configure**
   - Click the extension icon in toolbar
   - Enter your **Registration Number** and **Password**
   - Click **SAVE** — your password is encrypted instantly

4. **Use it**
   - Press `Alt + U` anywhere → UMS opens and logs you in automatically
   - Or just navigate to `https://ums.lpu.in/lpuums/` manually

---

## ⌨️ Changing the Keyboard Shortcut

**From the popup (display only):**
- Open popup → Column 3 → Click **"SET NEW SHORTCUT"** → Press your combo

**To actually bind the shortcut in Chrome:**
1. Go to `chrome://extensions/shortcuts`
2. Find **UMS Auto Login**
3. Set your preferred combo for **"Open UMS and trigger auto login"**

> Chrome requires shortcuts to be set via `chrome://extensions/shortcuts` for security reasons. The popup recorder shows you what combo you want — then you replicate it there.

---

## 📁 File Structure

```
ums-autologin/
├── manifest.json       # Chrome Extension Manifest V3
├── background.js       # Service worker — handles keyboard shortcut command
├── content.js          # Main logic — fills fields, watches Turnstile, clicks login
├── crypto.js           # AES-256-GCM encrypt/decrypt (used in popup)
├── popup.html          # 3-column extension UI
├── popup.js            # Popup logic — save credentials, shortcut recorder
└── icons/
    └── icon48.png      # Extension icon
```

---

## 🔧 Compatibility

| Browser | Status |
|---|---|
| Chrome 88+ | ✅ Fully supported |
| Edge (Chromium) | ✅ Works |
| Firefox | ❌ Uses Manifest V3 (Firefox support limited) |
| Brave | ✅ Works |

**Target Site:** `https://ums.lpu.in/lpuums/`

---

## ⚠️ Disclaimer

This extension is built for **personal use only** to automate your own login to LPU's UMS portal. It does not bypass, exploit, or tamper with any security mechanism — it simply automates what a user would do manually. Cloudflare Turnstile is solved naturally by the browser (not bypassed).

Use responsibly. The author is not liable for any misuse.

---

## 👤 Author

**Vishwas Kamboj** — [@DarkExploiter](https://github.com/vishux777)

- 🏆 Top 1% on HackerOne (`@darkexploiter`)
- 🎓 B.Tech CSE @ Lovely Professional University
- 🔐 CompTIA Security+ (SY0-701) Certified
- 🐛 Independent Security Researcher & Bug Bounty Hunter

[![HackerOne](https://img.shields.io/badge/HackerOne-@darkexploiter-red?style=flat-square&logo=hackerone)](https://hackerone.com/darkexploiter)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Vishwas%20Kamboj-blue?style=flat-square&logo=linkedin)](https://linkedin.com/in/vishwas-kamboj-aa5435290)
[![GitHub](https://img.shields.io/badge/GitHub-vishux777-black?style=flat-square&logo=github)](https://github.com/vishux777)

---

<div align="center">

**If this saved you time, drop a ⭐ on the repo!**

*Made with 🔥 by [@DarkExploiter](https://github.com/vishux777)*

</div>
