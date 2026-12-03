<p align="center">
  <img src="icons/icon128.png" width="96" height="96" alt="Rotate Page icon">
</p>

<h1 align="center">Rotate Page</h1>

<p align="center">
  A tiny Chrome extension that rotates any web page 90° left or right.<br>
  Read sideways, watch Reels full screen on a laptop, or use a rotated monitor.
</p>

---

## Features

- **Two buttons:** Rotate left and Rotate right, 90° per click. Click again to keep turning (90° → 180° → 270° → back to upright).
- **One tab only:** only the tab you rotate changes. Other tabs stay normal.
- **Survives refresh:** the tab stays rotated until you rotate it back or close it.
- **Video mode:** on pages with a big video (Instagram Reels, YouTube Shorts and similar), the video is rotated and enlarged to fill the whole screen. Scroll for the next video, click to pause or play.
- **Private:** no data collected, no network requests, no tracking.

## Install

### From the Chrome Web Store

Coming soon.

### From source (works today)

1. Download this repository: click **Code → Download ZIP** on [GitHub](https://github.com/VivekDev01/rotate-page-extension) and unzip it, or run:
   ```bash
   git clone https://github.com/VivekDev01/rotate-page-extension.git
   ```
2. Open your browser's extensions page:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the unzipped folder (the one containing `manifest.json`).
5. Click the puzzle-piece icon in the toolbar and pin **Rotate Page**.

To update later, download the new version, replace the folder, and click the **↻ reload** icon on the extension's card.

## How to use

1. Open any web page.
2. Click the **Rotate Page** icon in the toolbar.
3. Choose **Rotate left** or **Rotate right**. Click again to rotate further.
4. To go back to normal, rotate in the other direction until the popup says **Page is upright**.

The extension picks one of two modes automatically:

| Mode | When | What you get |
|---|---|---|
| **Page mode** | Ordinary pages (articles, docs, search results) | The whole page rotates and re-wraps to fit the screen. At 90° and 270° it scrolls sideways: use a trackpad, Shift + mouse wheel, or the scrollbar. |
| **Video mode** | A big video is on screen (Reels, Shorts, video players) | The video fills the screen on a black background. Scroll for the next or previous video, click to pause or play. |

Why two modes? App-like sites such as Instagram size their layout to the real browser window, so rotating the whole page would only fill part of the screen.

## Permissions

| Permission | Why |
|---|---|
| `activeTab` | Change the current page, only after you click the extension |
| `scripting` | Apply the rotation to that page |
| `storage` | Remember each tab's angle until the browser closes |

See [PRIVACY.md](PRIVACY.md) for the privacy policy.

## Known limits

- Browsers don't let extensions change their own pages (`chrome://` pages, the Chrome Web Store, the new-tab page).
- In page mode, elements that normally stay fixed on screen (sticky headers, chat bubbles) may scroll with the page.
- In video mode, the site's own buttons (like, comment) are hidden until you rotate back.
- Video mode can't show DRM-protected video (for example Netflix); it shows black.

## Project structure

```
manifest.json        Extension settings and permissions (Manifest V3)
popup.html/.css/.js  The two-button popup
rotate.js            Both rotation modes, plus remembering each tab's angle
background.js        Re-applies the rotation after a refresh
icons/               Toolbar and store icons (icon.svg is the source)
scripts/package.sh   Builds the zip to upload to the Chrome Web Store
```

No build step and no dependencies: it's plain JavaScript.

## Development

1. Load the folder with **Load unpacked** (see [Install](#from-source-works-today)).
2. Edit the code.
3. Click **↻ reload** on the extension's card, then refresh the page you're testing.

To build the zip for the Chrome Web Store:

```bash
./scripts/package.sh
```

This writes `dist/rotate-page-<version>.zip` with only the files the extension needs.

## Contributing

Bug reports and pull requests are welcome: [open an issue](https://github.com/VivekDev01/rotate-page-extension/issues). See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Vivek Dev Shah
