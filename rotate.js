// Shared by the popup and the background worker.

// Runs inside the web page (injected with chrome.scripting.executeScript), so it
// must be self-contained: no imports and no references to anything outside it.
// Returns the mode used: "page", "video" or "off".
//
// Two modes:
// - page:  rotate the whole page with CSS. Works for ordinary documents, which re-wrap
//          to the new width.
// - video: for pages with a big video (reels, shorts, players). Those pages size
//          themselves to the real window, so rotating them only fills part of the screen.
//          Instead, cover the screen and draw the video there, rotated and enlarged.
export function applyRotation(angle, keepPosition) {
  const STYLE_ID = "rotate-page-extension-style";
  const CANVAS_ID = "rotate-page-extension-video";
  const html = document.documentElement;
  // Remembered between injections, in the extension's own copy of this page's globals.
  const state = (window.__rotatePage ||= { mode: "off", angle: 0 });

  // ---------- video detection ----------
  function visibleArea(el) {
    const r = el.getBoundingClientRect();
    const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
    const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    return w > 0 && h > 0 ? w * h : 0;
  }

  // The video the user is watching: prefer playing ones, then the biggest on screen.
  function currentVideo(minShare) {
    let best = null;
    let bestScore = 0;
    for (const v of document.querySelectorAll("video")) {
      if (!v.videoWidth) continue;
      const area = visibleArea(v);
      if (area < innerWidth * innerHeight * minShare) continue;
      const score = area * (v.paused ? 1 : 10);
      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }
    return best;
  }

  // ---------- page mode ----------
  const pageHeight = () => (html.dataset.rotatePage ? html.offsetHeight : html.scrollHeight);

  // Where the reader is in the document (0 = top, 1 = bottom), measured in the
  // page's own up/down direction, whatever the current rotation is.
  function readingPosition() {
    const current = Number(html.dataset.rotatePage || 0);
    const h = pageHeight();
    let top;
    if (current === 90) top = h - scrollX - innerWidth;
    else if (current === 180) top = h - scrollY - innerHeight;
    else if (current === 270) top = scrollX;
    else top = scrollY;
    return h > 0 ? Math.min(1, Math.max(0, top / h)) : 0;
  }

  function rotatePage(a, keep) {
    const position = keep ? readingPosition() : 0;

    // Each rotation keeps the page's top-left corner pinned and translates first,
    // so the rotated page lands in positive space where the window can scroll to it.
    const RULES = {
      90: "width: 100vh !important; min-height: 100vw !important; transform: rotate(90deg) translateY(-100%) !important;",
      180: "min-height: 100vh !important; transform: rotate(180deg) translate(-100%, -100%) !important;",
      270: "width: 100vh !important; min-height: 100vw !important; transform: rotate(-90deg) translateX(-100%) !important;",
    };

    let style = document.getElementById(STYLE_ID);
    if (a === 0) {
      if (style) style.remove();
      delete html.dataset.rotatePage;
    } else {
      if (!style) {
        style = document.createElement("style");
        style.id = STYLE_ID;
        html.appendChild(style);
      }
      style.textContent = `html { transform-origin: 0 0 !important; height: auto !important; ${RULES[a]} }`;
      html.dataset.rotatePage = String(a);
    }

    // Put the reader back where they were, now that the layout has changed.
    // "instant" overrides sites that turn on smooth scrolling.
    const scroll = (left, top) => scrollTo({ left, top, behavior: "instant" });
    const h = pageHeight();
    const top = position * h;
    if (a === 90) scroll(Math.max(0, h - top - innerWidth), 0);
    else if (a === 180) scroll(0, Math.max(0, h - top - innerHeight));
    else if (a === 270) scroll(top, 0);
    else scroll(0, top);
  }

  // Undo page rotation without moving the scroll position.
  function unrotatePage() {
    document.getElementById(STYLE_ID)?.remove();
    delete html.dataset.rotatePage;
  }

  // ---------- video mode ----------
  function scrollableAncestor(el) {
    for (let n = el.parentElement; n; n = n.parentElement) {
      const oy = getComputedStyle(n).overflowY;
      if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight) return n;
    }
    return document.scrollingElement;
  }

  function startVideo() {
    if (state.canvas) return;
    const canvas = document.createElement("canvas");
    canvas.id = CANVAS_ID;
    canvas.title = "Click to pause or play. Scroll for the next video.";
    canvas.style.cssText =
      "position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;" +
      "z-index: 2147483647 !important; background: #000 !important; cursor: pointer !important; display: block !important;";
    html.appendChild(canvas);
    state.canvas = canvas;

    canvas.addEventListener("click", () => {
      const v = state.video;
      if (v) v.paused ? v.play() : v.pause();
    });

    // Pass scrolling through to the site's own feed so the next video snaps into place.
    // One step per gesture, because trackpads fire many small wheel events.
    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const now = Date.now();
        if (!state.video || now - (state.lastWheel || 0) < 700 || Math.abs(e.deltaY) < 4) return;
        state.lastWheel = now;
        scrollableAncestor(state.video).scrollBy({ top: Math.sign(e.deltaY) * innerHeight, behavior: "smooth" });
      },
      { passive: false },
    );

    const ctx = canvas.getContext("2d");
    let lastPick = 0;
    const draw = (now) => {
      if (!state.canvas) return;
      // Feeds swap videos as you scroll, so look again for the one being watched.
      if (!state.video || !state.video.isConnected || now - lastPick > 400) {
        state.video = currentVideo(0) || state.video;
        lastPick = now;
      }
      const dpr = devicePixelRatio || 1;
      const W = Math.round(innerWidth * dpr);
      const H = Math.round(innerHeight * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      const v = state.video;
      if (v && v.videoWidth) {
        const sideways = state.angle % 180 !== 0;
        const fitW = sideways ? v.videoHeight : v.videoWidth;
        const fitH = sideways ? v.videoWidth : v.videoHeight;
        const scale = Math.min(W / fitW, H / fitH);
        ctx.translate(W / 2, H / 2);
        ctx.rotate((state.angle * Math.PI) / 180);
        ctx.drawImage(v, (-v.videoWidth * scale) / 2, (-v.videoHeight * scale) / 2, v.videoWidth * scale, v.videoHeight * scale);
      }
      state.raf = requestAnimationFrame(draw);
    };
    state.raf = requestAnimationFrame(draw);
  }

  function stopVideo() {
    if (state.raf) cancelAnimationFrame(state.raf);
    if (state.canvas) state.canvas.remove();
    state.canvas = state.video = state.raf = null;
  }

  // ---------- choose a mode ----------
  clearInterval(state.waitForVideo);
  state.angle = angle;

  if (angle === 0) {
    stopVideo();
    if (state.mode === "page") rotatePage(0, keepPosition);
    else unrotatePage();
    state.mode = "off";
    return state.mode;
  }

  // Stay in video mode once in it; otherwise switch to it if a big video is on screen.
  const video = state.mode === "video" ? state.video : currentVideo(0.15);
  if (video) {
    unrotatePage();
    state.video = video;
    state.mode = "video";
    startVideo();
    return state.mode;
  }

  state.mode = "page";
  rotatePage(angle, keepPosition);

  // After a refresh the video may not have loaded yet, so keep looking for a few seconds.
  let tries = 0;
  state.waitForVideo = setInterval(() => {
    if (++tries > 10 || state.mode !== "page") return clearInterval(state.waitForVideo);
    if (currentVideo(0.15)) {
      clearInterval(state.waitForVideo);
      unrotatePage();
      state.mode = "video";
      state.video = currentVideo(0.15);
      startVideo();
    }
  }, 500);
  return state.mode;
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
