import argparse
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

            print(json.dumps({"element": element, "warnings": warnings}, ensure_ascii=False))
            return
        except Exception as exc:
            warnings.append(f"{backend} backend: {exc}")

    print(json.dumps({"element": None, "warnings": warnings}, ensure_ascii=False))


if __name__ == "__main__":
    main()
