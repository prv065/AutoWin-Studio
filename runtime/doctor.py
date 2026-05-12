import importlib
import json
import platform
import shutil
import sys
from typing import List, Optional

from desktop_automation.logger import log, log_environment


def module_check(name: str, detail: str) -> dict:
    try:
        importlib.import_module(name)
        return {"name": name, "ok": True, "detail": detail}
    except Exception as exc:
        return {"name": name, "ok": False, "detail": f"{type(exc).__name__}: {exc}"}


def command_check(name: str, detail: str, alternatives: Optional[List[str]] = None, required: bool = True) -> dict:
    commands = [name, *(alternatives or [])]
    found = next((command for command in commands if shutil.which(command)), "")
    return {
        "name": name if not alternatives else " / ".join(commands),
        "ok": bool(found) or not required,
        "detail": found or detail,
        "optional": not required,
    }


def main() -> None:
    log_environment()
    system = platform.system()
    checks = [
        {"name": "Python", "ok": True, "detail": sys.version.split()[0]},
        {"name": system or "OS", "ok": system in {"Windows", "Linux"}, "detail": platform.platform()},
    ]

    if system == "Windows":
        checks.extend(
            [
                module_check("pywinauto", "UIA/Win32 element discovery and actions"),
                module_check("uiautomation", "Alternative UI Automation provider"),
                module_check("pynput", "Low-level recording hooks"),
                module_check("pyperclip", "Reliable clipboard paste for text input"),
                module_check("PIL", "Screenshot and image-template visual locators"),
            ]
        )
    elif system == "Linux":
        checks.extend(
            [
                command_check("ping", "Install with: sudo apt install iputils-ping"),
                command_check("dig", "Install with: sudo apt install dnsutils", ["nslookup"]),
                command_check("traceroute", "Install with: sudo apt install traceroute", ["tracepath"]),
                command_check("helm", "Install Helm to enable helm lint/template/package", required=False),
                command_check("google-chrome", "Chrome external browser is optional", ["google-chrome-stable", "chromium", "chromium-browser"], required=False),
                command_check("firefox", "Firefox external browser is optional", ["firefox-esr"], required=False),
                command_check("xdotool", "Linux desktop automation phase-two dependency", required=False),
                command_check("wmctrl", "Linux window listing phase-two dependency", required=False),
                module_check("pyperclip", "Reliable clipboard paste for text input"),
                module_check("PIL", "Screenshot and image-template visual locators"),
            ]
        )
    else:
        checks.append({"name": "平台支持", "ok": False, "detail": "当前仅规划 Windows 和 Linux/Ubuntu 桌面版。"})

    warnings = []
    required_checks = [check for check in checks[2:] if not check.get("optional")]
    if not all(check["ok"] for check in required_checks):
        if system == "Linux":
            warnings.append("Ubuntu 首版请安装基础依赖：sudo apt install iputils-ping dnsutils traceroute python3-pip")
        else:
            warnings.append("Run: python -m pip install -r requirements.txt")
    log("doctor checks completed", checks=checks, warnings=warnings)
    print(json.dumps({"checks": checks, "warnings": warnings}, ensure_ascii=False))


if __name__ == "__main__":
    main()
