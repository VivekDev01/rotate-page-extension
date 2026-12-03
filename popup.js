import { applyRotation, getAngle, setAngle } from "./rotate.js";

const statusEl = document.getElementById("status");
const buttons = [document.getElementById("left"), document.getElementById("right")];

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

function showStatus(angle) {
  statusEl.classList.remove("error");
  statusEl.textContent = angle === 0 ? "Page is upright" : `Rotated ${angle}°`;
}

function showError(message) {
  statusEl.classList.add("error");
  statusEl.textContent = message;
  buttons.forEach((b) => (b.disabled = true));
}

async function rotate(delta) {
  const angle = ((await getAngle(tab.id)) + delta + 360) % 360;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: applyRotation,
      args: [angle, true],
    });
  } catch {
    showError("Chrome doesn't allow rotating this page.");
    return;
  }
  await setAngle(tab.id, angle);
  showStatus(angle);
}

document.getElementById("left").addEventListener("click", () => rotate(-90));
document.getElementById("right").addEventListener("click", () => rotate(90));

showStatus(await getAngle(tab.id));
