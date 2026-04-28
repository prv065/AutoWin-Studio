import argparse
import json
import sys
import time


def emit(payload):
    print(json.dumps(payload, ensure_ascii=False), flush=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pid", type=int)
    parser.add_argument("--title")
    args = parser.parse_args()

    try:
        from pynput import keyboard, mouse
    except Exception as exc:
        emit(
            {
                "type": "warning",
                "message": f"pynput is required for recording: {exc}",
            }
        )
        time.sleep(1)
        return

    pressed = set()
    target_rect = resolve_target_rect(args.pid, args.title)

    def on_click(x, y, button, pressed_down):
        if pressed_down:
            payload = {
                "type": "click",
                "label": f"Click at {int(x)}, {int(y)}",
                "point": {"x": int(x), "y": int(y)},
                "rectangle": [int(x), int(y), int(x), int(y)],
                "locator": {"strategy": "point", "value": f"{int(x)},{int(y)}"},
                "createdAt": time.time(),
            }
            if target_rect:
                relative = {"x": int(x) - target_rect[0], "y": int(y) - target_rect[1]}
                payload["relativePoint"] = relative
                payload["targetRectangle"] = target_rect
                payload["locator"] = {"strategy": "window_relative", "value": f"{relative['x']},{relative['y']}"}
                payload["label"] = f"Click at window {relative['x']}, {relative['y']}"
            emit(payload)

    def on_press(key):
        try:
            char = key.char
        except AttributeError:
            char = None
        if char:
            emit({"type": "type", "text": char, "label": f"Type {char}", "createdAt": time.time()})
            return
        name = str(key).replace("Key.", "")
        if name in pressed:
            return
        pressed.add(name)
        emit({"type": "press", "key": name, "label": f"Press {name}", "createdAt": time.time()})

    def on_release(key):
        name = str(key).replace("Key.", "")
        pressed.discard(name)
        if key == keyboard.Key.esc:
            return False

    emit({"type": "info", "message": "Recording started. Press Esc to stop.", "createdAt": time.time()})
    with mouse.Listener(on_click=on_click) as mouse_listener:
        with keyboard.Listener(on_press=on_press, on_release=on_release) as keyboard_listener:
            keyboard_listener.join()
        mouse_listener.stop()
    emit({"type": "info", "message": "Recording stopped.", "createdAt": time.time()})


def resolve_target_rect(pid=None, title=None):
    try:
        from pywinauto import Desktop

        for backend in ("uia", "win32"):
            desktop = Desktop(backend=backend)
            candidates = []
            if pid:
                for win in desktop.windows():
                    info = win.element_info
                    if getattr(info, "process_id", None) != pid:
                        continue
                    win_title = safe_text(getattr(info, "name", "")) or safe_call(win.window_text)
                    if title and title.lower() not in win_title.lower():
                        continue
                    candidates.append(win)
            if not candidates and title:
                candidates.append(desktop.window(title_re=f".*{title}.*"))
            window = largest_window(candidates)
            if window:
                rect = window.rectangle()
                return [int(rect.left), int(rect.top), int(rect.right), int(rect.bottom)]
    except Exception:
        return None
    return None


def largest_window(windows):
    best = None
    best_area = -1
    for win in windows:
        try:
            rect = win.rectangle()
            area = max(0, int(rect.right) - int(rect.left)) * max(0, int(rect.bottom) - int(rect.top))
            if area > best_area:
                best = win
                best_area = area
        except Exception:
            continue
    return best


def safe_call(fn):
    try:
        return safe_text(fn())
    except Exception:
        return ""


def safe_text(value):
    return str(value or "")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(0)
