# Contributing

Thanks for helping improve Rotate Page.

## Reporting a bug

[Open an issue](https://github.com/VivekDev01/rotate-page-extension/issues) and include:

- the page URL (or the kind of site, if it's private)
- your browser and version (Chrome, Brave, Edge…)
- which button you clicked, and what you expected versus what happened
- a screenshot if you can

## Making a change

1. Fork the repository and create a branch.
2. Load the folder in your browser with **Load unpacked** (see the README).
3. Make your change, click **↻ reload** on the extension's card, and test on a few sites:
   - an ordinary article (for example Wikipedia) for page mode
   - a video feed (for example Instagram Reels or YouTube Shorts) for video mode
   - all four angles, and back to upright
   - refreshing a rotated tab
4. Open a pull request describing what changed and how you tested it.

## Guidelines

- Keep it dependency-free: plain JavaScript, no build step.
- Don't add permissions unless they're essential. Fewer permissions means a faster store review and more trust from users.
- Never add analytics, tracking or network requests.
- `applyRotation` in `rotate.js` is injected into web pages, so it must stay self-contained: no imports and no references to anything outside the function.
