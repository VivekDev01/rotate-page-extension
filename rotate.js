// Shared by the popup and the background worker.

// Runs inside the web page (injected with chrome.scripting.executeScript), so it
// must be self-contained: no imports and no references to anything outside it.
export function applyRotation(angle, keepPosition) {
  const STYLE_ID = "rotate-page-extension-style";
  const html = document.documentElement;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Upright pages often pin <html> to the window height and scroll past it, while
  // rotated pages use height: auto, so measure the page differently in each state.
  const pageHeight = () => (html.dataset.rotatePage ? html.offsetHeight : html.scrollHeight);

  // Where the reader is in the document (0 = top, 1 = bottom), measured in the
  // page's own up/down direction, whatever the current rotation is.
  function readingPosition() {
    const current = Number(html.dataset.rotatePage || 0);
    const h = pageHeight();
    let top;
    if (current === 90) top = h - window.scrollX - vw;
    else if (current === 180) top = h - window.scrollY - vh;
    else if (current === 270) top = window.scrollX;
    else top = window.scrollY;
    return h > 0 ? Math.min(1, Math.max(0, top / h)) : 0;
  }

  const position = keepPosition ? readingPosition() : 0;

  // Each rotation keeps the page's top-left corner pinned and translates first,
  // so the rotated page lands in positive space where the window can scroll to it.
  const RULES = {
    90: "width: 100vh !important; min-height: 100vw !important; transform: rotate(90deg) translateY(-100%) !important;",
    180: "min-height: 100vh !important; transform: rotate(180deg) translate(-100%, -100%) !important;",
    270: "width: 100vh !important; min-height: 100vw !important; transform: rotate(-90deg) translateX(-100%) !important;",
  };

  let style = document.getElementById(STYLE_ID);
  if (angle === 0) {
    if (style) style.remove();
    delete html.dataset.rotatePage;
  } else {
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      html.appendChild(style);
    }
    style.textContent = `html { transform-origin: 0 0 !important; height: auto !important; ${RULES[angle]} }`;
    html.dataset.rotatePage = String(angle);
  }

  // Put the reader back where they were, now that the layout has changed.
  // "instant" overrides sites that turn on smooth scrolling.
  const scroll = (left, top) => window.scrollTo({ left, top, behavior: "instant" });
  const h = pageHeight();
  const top = position * h;
  if (angle === 90) scroll(Math.max(0, h - top - vw), 0);
  else if (angle === 180) scroll(0, Math.max(0, h - top - vh));
  else if (angle === 270) scroll(top, 0);
  else scroll(0, top);
}

// Rotation is remembered per tab for the browser session, so it survives a refresh.
const key = (tabId) => `tab-${tabId}`;

export async function getAngle(tabId) {
  const stored = await chrome.storage.session.get(key(tabId));
  return stored[key(tabId)] || 0;
}

export async function setAngle(tabId, angle) {
  if (angle === 0) await chrome.storage.session.remove(key(tabId));
  else await chrome.storage.session.set({ [key(tabId)]: angle });
}
