# Zaytun website

A fast, private, bilingual (Arabic/English) site for downloading Zaytun.
Plain HTML/CSS/JS: no build step, no frameworks, no third-party code.

## Files you edit
| File | What it controls |
|---|---|
| `config.js` | Your name and photo, email, WhatsApp, phone, Facebook, license price, Web3Forms key, GitHub user |
| `products.js` | Everything on the Downloads page: version, file, size, changelog, upcoming features |
| `assets/js/i18n.js` | All page text in English and Arabic |
| `.well-known/security.txt` | Where people report security problems |

---

## Launch (one time, about 20 minutes)

### A. Secure your GitHub account
GitHub → your photo (top right) → **Settings → Password and authentication →
Enable two-factor authentication**. Follow the steps and save the recovery codes somewhere safe.

### B. Create the site repository
1. GitHub → **+** (top right) → **New repository**.
2. Repository name: `zaytun-site` (exactly). Choose **Public**. Leave everything else unticked. **Create repository**.

### C. Upload the site files
1. Unzip `zaytun-site-....zip` on your computer and open the `zaytun-site` folder.
2. Press **Ctrl+H** in the file manager so the hidden `.well-known` folder and `.nojekyll` file show.
3. On the new repository page click **uploading an existing file**.
4. Select **everything inside** the folder (Ctrl+A) and drag it into the browser.
   `index.html` must be at the top level of the repository, not inside a sub-folder.
5. Wait until every file is listed, then click **Commit changes**.
6. Check the file list: `.nojekyll` and `.well-known` must be there.
   If not, click **Add file → Upload files** and drag them in again.

### D. Turn the website on
1. Repository → **Settings → Pages**.
2. Source: **Deploy from a branch**. Branch: `main`, folder `/ (root)`. **Save**.
3. Wait 1–2 minutes and refresh. When "Your site is live" appears, tick **Enforce HTTPS**.
4. Your site: **https://yusifali754-netizen.github.io/zaytun-site/**

### E. Upload the app (download file)
1. Repository → **Releases** (right side) → **Create a new release**.
2. **Choose a tag** → type `v1.0.0` → **Create new tag**.
3. Title: `Zaytun 1.0.0`. Description: optional.
4. Drag `zaytun.exe` into the attachments box. The name must be exactly `zaytun.exe`.
5. Wait for the upload to finish, then **Publish release**.

### F. Test before sharing
1. Open the site on your phone and your laptop. Switch Arabic/English and check light/dark.
2. Downloads → **Download for Windows**: the file should download.
3. Contact → send yourself a message. It arrives at zaytunsolutions@gmail.com
   (check Spam the first time and mark it "Not spam").

### G. Share
Post the link on your Facebook page and WhatsApp. The preview with the Zaytun icon appears automatically
(Facebook may take a few minutes to show it the first time).

---

## Future edits

Edit any file directly on GitHub: open it → **pencil icon** (Edit) → change → **Commit changes**.
The site updates 1–2 minutes later (refresh with Ctrl+Shift+R).

### Release a new version
1. **Releases → Draft a new release**, new tag such as `v1.1.0`, attach the new `zaytun.exe`, **Publish**.
2. Edit `products.js`: change `version` ("1.1.0"), `released` (date), `releaseTag` ("v1.1.0") and `size`.
   Add an entry at the top of `changelog`, and move finished items out of `upcoming`.
3. Commit. Old releases stay on GitHub; the site always links to the one in `products.js`.

### Language
The site opens in Arabic. Adding `?lang=en` to any address (or pressing the language button) shows English.

### How the Download button chooses
The home page and the Downloads page each have one Download button. Computers (Windows, Mac, Linux) get `zaytun.exe`.
Android phones get the Android file once it's published; until then, and always on iPhone,
the button opens `coming-soon.html`, which offers the Windows app instead.

### Launch the Android app later
In `products.js`, on the Android entry: delete `comingSoon: true,`, set `file` (e.g. "zaytun.apk") and `size`,
and attach that file to the release named in `releaseTag`.

### Change text
All wording (English and Arabic) is in `assets/js/i18n.js`. Find the sentence and edit it; keep the key on the left.

### Change contact details, price or photo
`config.js`. To show a price: `licensePrice: { en: "120,000 SDG", ar: "120,000 جنيه" }`.
New photo: upload it to `assets/img/` and set `developerPhoto`.

### Replace a screenshot
Upload a new file with the same name to `assets/img/screens/` (e.g. `dashboard-en-dark.webp`).
GitHub replaces the old one. Best size: 1366×679.

### Undo a mistake
Open the file → **History** → pick the earlier version → copy its content back, or ask for help.

## Adding another product (e.g. Store POS)
Copy a whole `{ ... }` product block in `products.js`, paste it after the last one with a comma between,
and change `id`, `name`, `tagline`, `releaseTag`, files. Put its icon in `assets/img/`
and set `icon`. Then publish a release with that tag.

## Changing screenshots
Screens live in `assets/img/screens/`, named `<screen>-<language>-<theme>.webp`
(e.g. `sales-ar-dark.webp`). The home page shows `sales` and `stocktaking`. Replace a file with a new one of the same name and size (1366×679).
The site shows the one that matches the visitor's language and light/dark mode.

## About-page artwork
`assets/img/artwork-en-light.webp`, `artwork-en-dark.webp`, `artwork-ar-light.webp`, `artwork-ar-dark.webp`.
The Arabic ones are currently copies of the English art; replace them with the Arabic versions.

---

## Security and privacy built in
- **Strict Content Security Policy:** the pages can only run their own scripts and load their own files. Injected or third-party code is blocked.
- **No third parties:** fonts and images are self-hosted. The only outside connection is the contact form sending to Web3Forms.
- **No cookies, storage or analytics.** Language choice travels in the address (`?lang=en`); Arabic is the default.
- **Clickjacking guard:** the site refuses to display inside another website's frame.
- **Safe rendering:** everything from `config.js`/`products.js` is escaped. Download links must be `https://`, image paths must be local, and contact details are validated.
- **Form protection:** field validation and length limits, a hidden spam trap, a one-minute flood guard, and a 15-second timeout. If scripts are blocked, the form can't leak data into the address bar.
- **Download integrity:** a warning to download only from the official site, plus optional SHA-256 fingerprints (`sha256` in `products.js`).
- **`security.txt`** tells people how to report a problem.

What GitHub Pages can't do: it doesn't let you set custom HTTP headers, so the policy is delivered by a `<meta>` tag
(this covers everything except `frame-ancestors`, which the clickjacking guard replaces).
The Web3Forms key is public by design: it can only send email *to you*. Never put real secrets in this repository.

## Preview on your computer
Double-click `index.html`. The contact form needs internet to send.
