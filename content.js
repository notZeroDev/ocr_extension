let startX, startY, endX, endY;
let overlay, box, screenshotImg;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type !== "SCREENSHOT") return;

  screenshotImg = new Image();
  screenshotImg.src = msg.image;
  screenshotImg.onload = () => startSelection();
});

function startSelection() {
  overlay = document.createElement("div");
  overlay.style = `
    position:fixed;
    inset:0;
    background:rgba(0,0,0,0);
    cursor:crosshair;
    z-index:999999;
    transition:background 0.3s ease;
  `;
  document.body.appendChild(overlay);

  box = document.createElement("div");
  box.style = `
    position:absolute;
    border:2px dashed #00f;
    background:rgba(255,255,255,0.3);
    z-index:1000000;
  `;
  overlay.appendChild(box);

  // Trigger opacity transition
  setTimeout(() => {
    overlay.style.background = "rgba(0,0,0,0.5)";
  }, 10);

  overlay.onmousedown = (e) => {
    startX = e.clientX;
    startY = e.clientY;
    overlay.onmousemove = drawBox;
    overlay.onmouseup = finishSelection;
  };

  document.addEventListener("keydown", handleEscape);
}

function handleEscape(e) {
  if (e.key === "Escape" && overlay) {
    overlay.remove();
    document.removeEventListener("keydown", handleEscape);
  }
}

function drawBox(e) {
  endX = e.clientX;
  endY = e.clientY;

  box.style.left = Math.min(startX, endX) + "px";
  box.style.top = Math.min(startY, endY) + "px";
  box.style.width = Math.abs(endX - startX) + "px";
  box.style.height = Math.abs(endY - startY) + "px";
}

async function finishSelection() {
  overlay.remove();

  const scale = window.devicePixelRatio;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const x = Math.min(startX, endX) * scale;
  const y = Math.min(startY, endY) * scale;
  const w = Math.abs(endX - startX) * scale;
  const h = Math.abs(endY - startY) * scale;

  canvas.width = w;
  canvas.height = h;

  ctx.drawImage(screenshotImg, x, y, w, h, 0, 0, w, h);

  canvas.toBlob(async (blob) => {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  });
}
