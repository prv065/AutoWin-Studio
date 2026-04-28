import importlib
import json
import platform
import sys

from desktop_automation.logger import log, log_environment


def module_check(name: str, detail: str) -> dict:
    try:
        importlib.import_module(name)
        return {"name": name, "ok": True, "detail": detail}
    except Exception as exc:
        return {"name": name, "ok": False, "detail": f"{type(exc).__name__}: {exc}"}


def main() -> None:
    log_environment()
    checks = [
        {"name": "Python", "ok": True, "detail": sys.version.split()[0]},
        {"name": "Windows", "ok": platform.system() == "Windows", "detail": platform.platform()},
        module_check("pywinauto", "UIA/Win32 element discovery and actions"),
        module_check("uiautomation", "Alternative UI Automation provider"),
        module_check("pynput", "Low-level recording hooks"),
        module_check("pyperclip", "Reliable clipboard paste for text input"),
        module_check("PIL", "Screenshot and image-template visual locators"),
    ]
    warnings = []
    if not all(check["ok"] for check in checks[2:]):
        warnings.append("Run: python -m pip install -r requirements.txt")
    log("doctor checks completed", checks=checks, warnings=warnings)
    print(json.dumps({"checks": checks, "warnings": warnings}, ensure_ascii=False))


if __name__ == "__main__":
    main()
