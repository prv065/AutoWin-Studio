import argparse
import json
import time

from desktop_automation import DesktopAutomation


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pid", type=int)
    parser.add_argument("--title")
    parser.parse_args()

    try:
        from pynput import mouse
        from pywinauto import Desktop
    except Exception as exc:
        print(json.dumps({"element": None, "warnings": [f"Picker dependencies are missing: {exc}"]}, ensure_ascii=False))
        return

    picked = {}

    def on_click(x, y, button, pressed):
        if not pressed:
            return False
        picked["point"] = {"x": int(x), "y": int(y)}
        return False

    try:
        # Do not suppress mouse events here. On Windows, pynput's suppress=True can
        # block low-level mouse movement and make the pointer feel frozen.
        listener = mouse.Listener(on_click=on_click)
        listener.start()
        listener.join()

        point = picked.get("point")
        if not point:
            raise RuntimeError("No click was captured.")

        wrapper = Desktop(backend="uia").from_point(point["x"], point["y"])
        automation = DesktopAutomation()
        element = automation._element_from_pywinauto(wrapper, max_depth=1).to_dict()
        element["pickedAt"] = time.time()
        element["point"] = point
        print(json.dumps({"element": element, "warnings": []}, ensure_ascii=False))
    except Exception as exc:
        print(json.dumps({"element": None, "warnings": [str(exc)]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
