# AutoWin Studio

AutoWin Studio 是一个中文界面的 Windows PC 端应用自动化测试 IDE，面向 Electron、Qt、MFC、Win32、WPF、UWP 等常见桌面应用。它提供目标进程选择、元素树检查、操作录制、Python 脚本生成，以及给 Claude Code 等 agent 使用的自动化任务提示词导出。

## 快速开始

```powershell
npm install
python -m pip install -r requirements.txt
npm run dev
```

正式打包会自动准备内置 Python 运行时，最终 exe 可以在未安装 Python 的 Windows 机器上运行核心自动化能力。

## 语言与帮助

- 顶部菜单 `语言 / Language` 支持 `中文` 与 `English` 切换，选择会自动保存，下次启动继续沿用。
- 顶部菜单 `帮助 / Help` 提供新手引导、功能说明、运行环境检查和关于信息。
- 左侧 `日志` 页可以查看、复制、清空、导出诊断日志。窗口识别异常时，优先导出日志用于排查。

## 注册与密钥

在软件里打开 `帮助 > 注册密钥`，输入密钥并点击 `激活` 后即可解锁完整功能。

生成一年有效期密钥：

```powershell
npm run license:generate -- --plan PRO --days 365
```

生成指定到期日密钥：

```powershell
npm run license:generate -- --plan PRO --expires 2027-12-31
```

生成永久密钥：

```powershell
npm run license:generate -- --plan PRO --permanent
```

开发测试密钥也可以继续使用：`AUTOWIN-STUDIO-PRO-2026`。

## 近期能力

- **NetTools Pro 网络工具箱**：集成 Ping（流式实时输出）、DNS 8 类记录查询、端口扫描、Traceroute、IP 子网计算器、子网划分、MAC 地址 OUI 查询、配置生成器（Cisco/Huawei/H3C）、网络监控（接口流量 + 设备状态）、RFC 文档库、常用端口列表、HTTP 状态码参考、正则表达式测试、IP 计算器（十进制/十六进制/二进制/反向解析）。
- 支持透明遮罩”拾取元素”模式：类似开发者工具的元素选择器，点击目标控件只获取元素信息，不触发目标应用点击，也不加入操作步骤。拾取同时自动生成图像模板用于视觉定位回放。
- 拾取到的元素会进入独立的”拾取结果”页，不再混入元素树。
- 工作台三栏宽度可拖拽调整，布局会自动保存。
- 录制文本输入时会把连续字符合并为一条输入动作，避免密码、账号等内容被拆成多个单字符步骤。
- 支持 MFC/传统 Win32 应用：元素检查会在 UIA 失败时回退到 Win32 后端；录制点击会记录目标窗口内相对坐标，生成脚本时先定位窗口，再在窗口内部执行点击。
- **配置文件解密**：支持按钮选择和拖拽上传，自动识别 XOR / Base64 / AES-256-CBC / 3DES-CBC / SM4-CBC 算法，兼容 local.conf、*.json、*.txt、*.sdp 和普通日志文本。
- **顶部菜单栏重构**：语言、主题、NetTools Pro、帮助改为 HTML 内嵌菜单，暗色模式顶部菜单自动隐藏。

## 排查日志

软件会记录两类日志：

- `main.log`：Electron 主进程、Python 调用、窗口枚举 IPC。
- `runtime.log`：Python 运行时、UIA/Win32/PowerShell 窗口枚举、异常堆栈。

在软件内打开 `日志` 页，点击 `导出日志` 即可生成一个文本诊断包。

## 打包

### GUI 打包工具

推荐使用图形化打包工具，支持自定义配置：

```powershell
npm run packager
```

GUI 工具支持：
- **版本与分支**：选择源分支、自定义版本号
- **名称与图标**：自定义产品名称、应用 ID、上传 .ico 图标
- **输出配置**：选择输出目录、选择安装包/便携包/两者
- **高级选项**：跳过或强制刷新 Python 运行时

### 命令行打包

直接运行打包：

```powershell
npm run dist
```

产物会输出到 `release/`，包括：

- `AutoWin Studio-1.1.1-x64-setup.exe`：安装包。
- `AutoWin Studio-1.1.1-x64-portable.exe`：免安装便携版。

打包功能封装在 `build/AutoWinPackager.js`，可以通过参数自定义名称、包名、版本、图标和输出目录：

```powershell
node build/package.js --product-name "AutoWin Studio" --app-id "com.autowin.studio" --version "1.1.1" --icon "app-icon.ico"
```

只准备内置 Python 运行时：

```powershell
npm run runtime:prepare
```

重新生成内置 Python 运行时：

```powershell
npm run runtime:prepare -- --refresh-python
```

如果 GitHub 下载较慢，可以在 PowerShell 中使用镜像源：

```powershell
$env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
npm run dist
```

## 目录

- `src/main`：Electron 主进程、IPC、Python 桥接。
- `src/renderer`：桌面自动化 IDE 界面。
- `runtime`：Python 自动化运行时、检查器、录制器、代码生成器。
- `vendor/python`：打包时内置的最小 Python 运行时。
- `build/AutoWinPackager.js`：可配置的打包类，支持自定义图标、包名、版本号等。

## 扩展方向

新增自动化能力时，优先在 `runtime/providers` 添加 provider，再通过 `runtime/desktop_automation/core.py` 暴露统一动作接口。前端动作面板只依赖统一 action schema，便于继续接入图像定位、OCR、远程 agent 执行、报告系统等能力。
