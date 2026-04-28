from __future__ import annotations

import datetime as _dt
import os
import platform
import sys
import traceback
from pathlib import Path
from typing import Any


def log_path() -> Path:
    candidates = []
    if os.environ.get("AUTOWIN_LOG_DIR"):
      candidates.append(Path(os.environ["AUTOWIN_LOG_DIR"]))
    candidates.append(Path.home() / "AppData" / "Roaming" / "AutoWin Studio" / "logs")
    candidates.append(Path.cwd() / "logs")
    for path in candidates:
        try:
            path.mkdir(parents=True, exist_ok=True)
            return path / "runtime.log"
        except Exception:
            continue
    return Path("runtime.log")


def log(message: str, **fields: Any) -> None:
    try:
        timestamp = _dt.datetime.now().isoformat(timespec="seconds")
        extras = " ".join(f"{key}={value!r}" for key, value in fields.items())
        line = f"[{timestamp}] {message}"
        if extras:
            line = f"{line} {extras}"
        with log_path().open("a", encoding="utf-8") as handle:
            handle.write(line + "\n")
    except Exception:
        pass


def log_exception(message: str, exc: BaseException) -> None:
    log(message, error=str(exc), traceback=traceback.format_exc())


def log_environment() -> None:
    log(
        "runtime environment",
        python=sys.executable,
        version=sys.version.split()[0],
        platform=platform.platform(),
        cwd=os.getcwd(),
        log=str(log_path()),
    )
