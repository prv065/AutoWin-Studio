import argparse
import base64
import io
import json
import time

from desktop_automation import DesktopAutomation


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--x", type=int, required=True)
    parser.add_argument("--y", type=int, required=True)
    parser.add_argument("--pid", type=int)
    parser.add_argument("--title")
    args = parser.parse_args()

    warnings = []
    target_context = resolve_target_context(args.pid, args.title, args.x, args.y)
    for backend in ("uia", "win32"):
        try:
            from pywinauto import Desktop

            wrapper = Desktop(backend=backend).from_point(args.x, args.y)
            automation = DesktopAutomation()
            element = automation._element_from_pywinauto(wrapper, max_depth=1).to_dict()
            element["backend"] = backend
            element["pickedAt"] = time.time()
            element["point"] = {"x": args.x, "y": args.y}

            process_id = getattr(wrapper.element_info, "process_id", None)
            if args.pid and process_id and process_id != args.pid:
                warnings.append(f"Picked element belongs to pid {process_id}, not selected pid {args.pid}.")

            host_context = context_from_wrapper(wrapper)
            context = target_context or host_context
            if context:
                relative = {"x": int(args.x) - context["rectangle"][0], "y": int(args.y) - context["rectangle"][1]}
                element["hostWindow"] = host_context
                element["targetWindow"] = context
                element["relativePoint"] = relative
                element["coordinateLocator"] = {
                    "strategy": "window_relative",
                    "value": f"{relative['x']},{relative['y']}",
                    "backend": backend,
                }
                visual_locator = build_visual_locator(args.x, args.y, context["rectangle"], backend)
                if visual_locator:
                    element["visualLocator"] = visual_locator

            print(json.dumps({"element": element, "warnings": warnings}, ensure_ascii=False))
            return
        except Exception as exc:
            warnings.append(f"{backend} backend: {exc}")

    print(json.dumps({"element": None, "warnings": warnings}, ensure_ascii=False))


def resolve_target_context(pid=None, title=None, x=None, y=None):
    if not pid and not title:
        return None
    try:
        from pywinauto import Desktop

        for backend in ("uia", "win32"):
            windows = []
            for win in Desktop(backend=backend).windows():
                info = win.element_info
                win_pid = getattr(info, "process_id", None)
                win_title = safe_text(getattr(info, "name", "")) or safe_call(win.window_text)
                if pid and win_pid != pid:
                    continue
                if title and title.lower() not in win_title.lower():
                    continue
                rect = safe_rect(win.rectangle())
                if not sane_rect(rect):
                    continue
                windows.append(
                    {
                        "title": win_title,
                        "pid": win_pid,
                        "className": safe_text(getattr(info, "class_name", "")),
                        "backend": backend,
                        "rectangle": rect,
                    }
                )
            if windows:
                containing = [item for item in windows if point_in_rect(x, y, item["rectangle"])]
                if containing:
                    return sorted(containing, key=lambda item: area(item["rectangle"]))[0]
                return sorted(windows, key=lambda item: distance_to_rect(x, y, item["rectangle"]))[0]
    except Exception:
        return None
    return None


def context_from_wrapper(wrapper):
    try:
        host = wrapper.top_level_parent()
    except Exception:
        host = wrapper
    try:
        info = host.element_info
        context = {
            "title": safe_text(getattr(info, "name", "")) or safe_call(host.window_text),
            "pid": getattr(info, "process_id", None),
            "className": safe_text(getattr(info, "class_name", "")),
            "backend": safe_text(getattr(info, "backend", "")),
            "rectangle": safe_rect(host.rectangle()),
        }
        return context if sane_rect(context["rectangle"]) else None
    except Exception:
        return None


def build_visual_locator(x, y, target_rect, backend):
    try:
        from PIL import ImageGrab

        size = 96
        half = size // 2
        left = max(target_rect[0], int(x) - half)
        top = max(target_rect[1], int(y) - half)
        right = min(target_rect[2], int(x) + half)
        bottom = min(target_rect[3], int(y) + half)
        if right - left < 24 or bottom - top < 24:
            return None
        image = ImageGrab.grab(bbox=(left, top, right, bottom)).convert("RGB")
        output = io.BytesIO()
        image.save(output, format="PNG")
        crop_rect = [left, top, right, bottom]
        return {
            "strategy": "image_template",
            "backend": backend,
            "imagePngBase64": base64.b64encode(output.getvalue()).decode("ascii"),
            "templateSize": [right - left, bottom - top],
            "templateRect": crop_rect,
            "templateRectRelative": [
                crop_rect[0] - target_rect[0],
                crop_rect[1] - target_rect[1],
                crop_rect[2] - target_rect[0],
                crop_rect[3] - target_rect[1],
            ],
            "clickOffset": {"x": int(x) - left, "y": int(y) - top},
            "threshold": 18.0,
        }
    except Exception:
        return None


def safe_call(fn):
    try:
        return safe_text(fn())
    except Exception:
        return ""


def safe_text(value):
    return str(value or "")


def safe_rect(rect):
    return [int(rect.left), int(rect.top), int(rect.right), int(rect.bottom)]


def sane_rect(rect):
    if len(rect) != 4 or rect[2] <= rect[0] or rect[3] <= rect[1]:
        return False
    screen = virtual_screen_rect()
    if not intersects(rect, screen):
        return False
    return area(rect) <= max(area(screen) * 2, 1)


def point_in_rect(x, y, rect):
    if x is None or y is None:
        return False
    return rect[0] <= int(x) <= rect[2] and rect[1] <= int(y) <= rect[3]


def area(rect):
    return max(0, rect[2] - rect[0]) * max(0, rect[3] - rect[1])


def intersects(a, b):
    return max(a[0], b[0]) < min(a[2], b[2]) and max(a[1], b[1]) < min(a[3], b[3])


def virtual_screen_rect():
    try:
        import win32api

        x = win32api.GetSystemMetrics(76)
        y = win32api.GetSystemMetrics(77)
        width = win32api.GetSystemMetrics(78)
        height = win32api.GetSystemMetrics(79)
        return [int(x), int(y), int(x + width), int(y + height)]
    except Exception:
        return [-10000, -10000, 10000, 10000]


def distance_to_rect(x, y, rect):
    if x is None or y is None:
        return 0
    dx = max(rect[0] - int(x), 0, int(x) - rect[2])
    dy = max(rect[1] - int(y), 0, int(y) - rect[3])
    return dx * dx + dy * dy


if __name__ == "__main__":
    main()
