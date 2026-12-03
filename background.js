import { applyRotation, getAngle, setAngle } from "./rotate.js";

// Re-apply a tab's rotation after the page reloads.
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (changeInfo.status !== "complete") return;
  const angle = await getAngle(tabId);
  if (!angle) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: applyRotation,
      args: [angle, false],
    });
  } catch {
    // No access to this page any more (for example, the tab went to another site),
    // so forget the rotation rather than letting the popup believe it is still applied.
    await setAngle(tabId, 0);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => setAngle(tabId, 0));
