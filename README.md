# Rotate Page

A Chrome extension that rotates the current web page 90° left or right. Click again to keep turning. Only the tab you rotate is affected, and the rotation stays when you refresh the page.

## Try it locally

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose this folder.
4. Pin the extension from the puzzle-piece menu, open any website, click the icon and choose **Rotate left** or **Rotate right**.

After changing the code, click the reload icon on the extension's card in `chrome://extensions`, then refresh the test page.

## Files

| File | Purpose |
|---|---|
| `manifest.json` | Extension settings and permissions |
| `popup.html`, `popup.css`, `popup.js` | The two-button popup |
| `rotate.js` | The rotation itself, plus remembering each tab's angle |
| `background.js` | Re-applies the rotation after a refresh |
| `icons/` | Toolbar and store icons (`icon.svg` is the source) |

## Permissions

- `activeTab` and `scripting`: change the page only when you click the extension.
- `storage`: remember each tab's angle until the browser closes.

The extension collects no data and makes no network requests.

## Known limits

- Chrome doesn't let extensions change its own pages (`chrome://` pages, the Chrome Web Store, the new-tab page).
- At 90° and 270°, the page scrolls sideways. Use a trackpad, Shift + mouse wheel, or the scrollbar.
- Elements that normally stay fixed on screen (sticky headers, chat bubbles) may scroll with the page while it is rotated.
