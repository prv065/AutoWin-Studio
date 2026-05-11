# AutoWin Studio 功能介绍

版本：1.1.1

AutoWin Studio 是面向 Windows PC 端应用的自动化测试 IDE，目标是把 Playwright 式的定位、录制、代码生成体验带到桌面应用测试中。

## 核心能力

- Windows 顶层窗口发现。
- Electron、Qt、MFC、Win32、WPF、UWP 等常见桌面应用自动化。
- UI Automation 元素树检查。
- Win32 / MFC 兼容回退。
- 透明遮罩式元素拾取，不触发目标应用点击。
- 鼠标键盘操作录制。
- 文本输入合并为单条动作。
- Python 自动化脚本生成。
- Agent 提示词导出。
- 浏览器调试与 Playwright 片段生成。
- Windows 沙箱 `main.log` 实时分析。
- 配置文件解密，支持按钮选择和拖拽上传，支持 local.conf、*.json、*.txt、*.sdp 和普通日志文本。
- 内置 Python 运行时。
- 安装包和便携版打包。
- 离线注册密钥激活。
- 中文 / English 切换。
- 深色 / 浅色 / 跟随系统主题。

## 适用场景

- 桌面客户端冒烟测试。
- 传统 MFC / Win32 小窗口自动化。
- Electron / Qt 客户端回归测试。
- 沙箱客户端日志定位。
- 自动化脚本初稿生成。
- 与 Claude Code 等 agent 协作编写脚本。

## 首版边界

- 图像识别和 OCR 已预留扩展方向，但不是 1.1.1 的主要能力。
- IE / Firefox 不内嵌到当前窗口，只通过外部浏览器启动。
- 注册密钥为离线校验模式，适合内部分发和测试；商业化可升级为机器码绑定或服务端激活。
