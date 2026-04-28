const title = decodeArg("picker-title") || "Element Picker";
const hint = decodeArg("picker-hint") || "Click a control to inspect it. Press Esc to cancel.";
const ring = document.querySelector("#cursorRing");

document.querySelector("#title").textContent = title;
document.querySelector("#subtitle").textContent = hint;

window.addEventListener("mousemove", (event) => {
  ring.style.left = `${event.clientX}px`;
  ring.style.top = `${event.clientY}px`;
});

window.addEventListener("mousedown", (event) => {
  event.preventDefault();
  event.stopPropagation();
  window.pickerOverlay.pick({ x: event.screenX, y: event.screenY });
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    window.pickerOverlay.cancel();
  }
});

window.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  window.pickerOverlay.cancel();
});

function decodeArg(name) {
  const prefix = `--${name}=`;
  const raw = window.pickerOverlay.args.find((arg) => arg.startsWith(prefix));
  return raw ? decodeURIComponent(raw.slice(prefix.length)) : "";
}
