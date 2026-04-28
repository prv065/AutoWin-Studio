import json

from desktop_automation import DesktopAutomation
from desktop_automation.logger import log_environment, log


def main() -> None:
    log_environment()
    automation = DesktopAutomation()
    windows = automation.list_windows()
    log("list_windows script result", count=len(windows))
    print(json.dumps({"windows": windows, "warnings": []}, ensure_ascii=False))


if __name__ == "__main__":
    main()
