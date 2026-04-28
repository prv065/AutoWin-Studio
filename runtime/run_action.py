import argparse
import json

from desktop_automation import DesktopAutomation


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--action", required=True)
    args = parser.parse_args()
    action = json.loads(args.action)
    automation = DesktopAutomation()
    print(json.dumps(automation.run_action(action), ensure_ascii=False))


if __name__ == "__main__":
    main()
