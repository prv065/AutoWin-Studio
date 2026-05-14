# 发布说明

## 当前状态

文档对应 2026-05-14 的最新代码状态，产品形态明确为：

- Windows 桌面版
- Ubuntu 桌面版
- Web 服务端版
- 本地图形化打包工具（`npm run packagerGUI`）

## 本次关键调整

- Web 服务端不再提供打包工具入口，也不再暴露 `/api/packager`。
- 本地代码环境新增 `npm run packagerGUI`，用于打开图形化打包工具。
- 图形化打包工具支持 Electron 桌面包和 Web 服务端 tar.gz 包。
- 命令行新增 `npm run dist:web` 生成 Web 服务端部署包。
- Web 服务端部署包内包含 `deploy/install.sh` 和 `deploy/install-interactive.sh`。
- README 增加 Windows、Ubuntu、Web 三端详细功能矩阵。
- docs 增加 Windows、Ubuntu、Web 三份独立用户手册。

## 已有修复

- Web 端日志页兼容 `/api/logs` 的 `content` 字段。
- NetTools 顶部时间组件已全平台移除。
- 运行状态页补齐 i18n key。
- 服务状态文本中文化。
- 进程表头 `MEM%` 改为 `内存%`。
- 激活策略恢复为 Web 服务端全局激活。

## 打包相关变更

- `npm run packagerGUI`：打开桌面图形化打包工具。
- `npm run dist`：命令行构建桌面包。
- `npm run dist:skip-python`：跳过 Python 运行时准备构建桌面包。
- `npm run dist:web`：构建 `autowin-studio-server-<version>-linux-x64.tar.gz`。
- Web 服务端只负责运行产品，不承担打包职责。

## 回归建议

- Windows 桌面版：窗口识别、元素拾取、录制、脚本生成、日志导出。
- Ubuntu 桌面版：NetTools、OpstTools、Helm、运行状态、日志。
- Web 服务端：激活、日志、NetTools、OpstTools、运行状态、无打包入口。
- 打包工具：Electron 包、Web tar.gz 包、构建日志、产物打开。
