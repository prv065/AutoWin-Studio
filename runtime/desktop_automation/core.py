from __future__ import annotations

import json
import time
from dataclasses import dataclass, asdict
from typing import Any

from .logger import log, log_exception


class AutomationError(Exception):
    pass


@dataclass
class ElementInfo:
    name: str
    control_type: str
    automation_id: str
    class_name: str
    text: str
    rectangle: list[int]
    locator: dict[str, Any]
    children: list["ElementInfo"]

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        data["children"] = [child.to_dict() for child in self.children]
        return data


class DesktopAutomation:
    """Thin facade over Windows UI Automation providers."""

    def __init__(self) -> None:
        self._pywinauto = None
        self._mouse = None
        self._keyboard = None

    def list_windows(self) -> list[dict[str, Any]]:
        log("list_windows started")
        try:
            from pywinauto import Desktop

            windows = []
            for win in Desktop(backend="uia").windows():
                info = win.element_info
                title = safe_get(lambda: info.name, "")
                if not title:
                    continue
                rect = safe_rect(safe_get(lambda: info.rectangle, None))
                windows.append(
                    {
                        "title": title,
                        "pid": safe_get(lambda: info.process_id, 0),
                        "className": safe_get(lambda: info.class_name, ""),
                        "controlType": safe_get(lambda: info.control_type, "Window"),
                        "rectangle": rect,
                    }
                )
            result = sorted(windows, key=lambda item: item["title"].lower())
            log("list_windows uia completed", count=len(result))
            if result:
                return result
            log("list_windows uia returned empty, trying win32")
            win32_result = self._list_windows_with_backend("win32")
            if win32_result:
                return win32_result
            return self._list_windows_with_powershell()
        except Exception as exc:
            log_exception("list_windows uia failed", exc)
            win32_result = self._list_windows_with_backend("win32")
            if win32_result:
                return win32_result
            return self._list_windows_with_powershell()

    def _list_windows_with_backend(self, backend: str) -> list[dict[str, Any]]:
        try:
            from pywinauto import Desktop

            windows = []
            for win in Desktop(backend=backend).windows():
                info = win.element_info
                title = safe_get(lambda: info.name, "") or safe_get(lambda: win.window_text(), "")
                if not title:
                    continue
                rect = safe_rect(safe_get(lambda: info.rectangle, None))
                windows.append(
                    {
                        "title": title,
                        "pid": safe_get(lambda: info.process_id, 0),
                        "className": safe_get(lambda: info.class_name, ""),
                        "controlType": safe_get(lambda: info.control_type, "Window"),
                        "rectangle": rect,
                        "backend": backend,
                    }
                )
            result = sorted(windows, key=lambda item: item["title"].lower())
            log("list_windows backend completed", backend=backend, count=len(result))
            return result
        except Exception as exc:
            log_exception("list_windows backend failed", exc)
            return []

    def inspect(self, pid: int | None = None, title: str | None = None, depth: int = 3) -> dict[str, Any]:
        warnings = []
        for backend in ("uia", "win32"):
            log("inspect backend started", backend=backend, pid=pid, title=title, depth=depth)
            result = self._inspect_with_backend(backend, pid, title, depth)
            if result.get("elements"):
                log("inspect backend completed", backend=backend, roots=len(result.get("elements", [])))
                result["backend"] = backend
                result["warnings"] = warnings + result.get("warnings", [])
                return result
            warnings.extend(result.get("warnings", []))
        return {
            "elements": [],
            "warnings": warnings
            or [
                "No target window matched the selected process.",
                "Install Python dependencies with: python -m pip install -r requirements.txt",
            ],
        }

    def _inspect_with_backend(self, backend: str, pid: int | None = None, title: str | None = None, depth: int = 3) -> dict[str, Any]:
        try:
            from pywinauto import Desktop

            desktop = Desktop(backend=backend)
            window = None
            if pid:
                candidates = [win for win in desktop.windows() if safe_get(lambda w=win: w.element_info.process_id, None) == pid]
                window = candidates[0] if candidates else None
            if window is None and title:
                window = desktop.window(title_re=f".*{escape_title(title)}.*")
            if window is None:
                raise AutomationError("No target window matched the selected process.")

            root = self._element_from_pywinauto(window, max_depth=depth)
            return {"elements": [root.to_dict()], "warnings": []}
        except Exception as exc:
            log_exception("inspect backend failed", exc)
            return {
                "elements": [],
                "warnings": [
                    f"{backend} backend: {exc}",
                ],
            }

    def run_action(self, action: dict[str, Any]) -> dict[str, Any]:
        kind = action.get("type")
        try:
            if kind == "click":
                self._click(action)
            elif kind == "double_click":
                self._click(action, clicks=2)
            elif kind == "type":
                self._type_text(action.get("text", ""))
            elif kind == "press":
                self._press(action.get("key", "enter"))
            elif kind == "wait":
                time.sleep(float(action.get("seconds", 1)))
            elif kind == "assert_visible":
                return {"ok": True, "message": "Assertion placeholder passed. Locator will be checked in generated script."}
            else:
                raise AutomationError(f"Unsupported action type: {kind}")
            return {"ok": True, "message": f"Ran {kind}"}
        except Exception as exc:
            return {"ok": False, "message": str(exc)}

    def _element_from_pywinauto(self, wrapper: Any, max_depth: int, level: int = 0) -> ElementInfo:
        info = wrapper.element_info
        name = safe_get(lambda: info.name, "")
        automation_id = safe_get(lambda: info.automation_id, "")
        class_name = safe_get(lambda: info.class_name, "")
        control_type = safe_get(lambda: info.control_type, "")
        text = safe_get(lambda: wrapper.window_text(), name)
        rect = safe_rect(safe_get(lambda: info.rectangle, None))
        backend = safe_get(lambda: info.backend, "")
        locator = build_locator(name, automation_id, class_name, control_type, backend)
        children: list[ElementInfo] = []
        if level < max_depth:
            try:
                for child in wrapper.children():
                    children.append(self._element_from_pywinauto(child, max_depth, level + 1))
            except Exception:
                pass
        return ElementInfo(name, control_type, automation_id, class_name, text, rect, locator, children)

    def _click(self, action: dict[str, Any], clicks: int = 1) -> None:
        try:
            from pywinauto import mouse

            x, y = center_from_action(action)
            for _ in range(clicks):
                mouse.click(button="left", coords=(x, y))
        except Exception as exc:
            raise AutomationError(f"Click failed: {exc}") from exc

    def _type_text(self, text: str) -> None:
        try:
            from pywinauto import keyboard

            keyboard.send_keys(text, with_spaces=True, pause=0.01)
        except Exception as exc:
            raise AutomationError(f"Typing failed: {exc}") from exc

    def _press(self, key: str) -> None:
        try:
            from pywinauto import keyboard

            mapped = {
                "enter": "{ENTER}",
                "tab": "{TAB}",
                "escape": "{ESC}",
                "backspace": "{BACKSPACE}",
                "delete": "{DELETE}",
            }.get(key.lower(), key)
            keyboard.send_keys(mapped)
        except Exception as exc:
            raise AutomationError(f"Key press failed: {exc}") from exc

    def _list_windows_with_powershell(self) -> list[dict[str, Any]]:
        import subprocess

        log("list_windows powershell started")
        script = (
            "Get-Process | Where-Object {$_.MainWindowTitle} | "
            "Select-Object Id,ProcessName,MainWindowTitle | ConvertTo-Json -Depth 2"
        )
        try:
            completed = subprocess.run(
                ["powershell", "-NoProfile", "-Command", script],
                capture_output=True,
                text=True,
                encoding="utf-8",
                timeout=8,
            )
            if completed.returncode != 0 or not completed.stdout.strip():
                log(
                    "list_windows powershell empty",
                    returncode=completed.returncode,
                    stderr=completed.stderr.strip(),
                )
                return []
            data = json.loads(completed.stdout)
            if isinstance(data, dict):
                data = [data]
            result = [
                {
                    "title": item.get("MainWindowTitle", ""),
                    "pid": item.get("Id", 0),
                    "className": item.get("ProcessName", ""),
                    "controlType": "Window",
                    "rectangle": [0, 0, 0, 0],
                }
                for item in data
                if item.get("MainWindowTitle")
            ]
            log("list_windows powershell completed", count=len(result))
            return result
        except Exception as exc:
            log_exception("list_windows powershell failed", exc)
            return []


def safe_get(fn, default):
    try:
        value = fn()
        return default if value is None else value
    except Exception:
        return default


def safe_rect(rect: Any) -> list[int]:
    if not rect:
        return [0, 0, 0, 0]
    return [
        int(safe_get(lambda: rect.left, 0)),
        int(safe_get(lambda: rect.top, 0)),
        int(safe_get(lambda: rect.right, 0)),
        int(safe_get(lambda: rect.bottom, 0)),
    ]


def build_locator(name: str, automation_id: str, class_name: str, control_type: str, backend: str = "") -> dict[str, Any]:
    if automation_id:
        return {"strategy": "automation_id", "value": automation_id, "control_type": control_type, "backend": backend}
    if backend == "win32" and class_name:
        return {"strategy": "win32_class", "value": class_name, "control_type": control_type, "backend": backend}
    if name:
        return {"strategy": "name", "value": name, "control_type": control_type, "backend": backend}
    if class_name:
        return {"strategy": "class_name", "value": class_name, "control_type": control_type, "backend": backend}
    return {"strategy": "control_type", "value": control_type or "*", "control_type": control_type, "backend": backend}


def center_from_action(action: dict[str, Any]) -> tuple[int, int]:
    if "relativePoint" in action and action["relativePoint"] and action.get("targetRectangle"):
        relative = action["relativePoint"]
        rect = action["targetRectangle"]
        return int(rect[0] + relative["x"]), int(rect[1] + relative["y"])
    if "point" in action and action["point"]:
        return int(action["point"]["x"]), int(action["point"]["y"])
    rect = action.get("rectangle") or [0, 0, 0, 0]
    if len(rect) == 4:
        return int((rect[0] + rect[2]) / 2), int((rect[1] + rect[3]) / 2)
    raise AutomationError("Action needs a point or rectangle.")


def escape_title(title: str) -> str:
    import re

    return re.escape(title)
