import argparse
import json

from desktop_automation import DesktopAutomation


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pid", type=int)
    parser.add_argument("--title")
    parser.add_argument("--depth", type=int, default=3)
    args = parser.parse_args()
    automation = DesktopAutomation()
    print(json.dumps(automation.inspect(args.pid, args.title, args.depth), ensure_ascii=False))


if __name__ == "__main__":
    main()
