# 奥问 / AutoWin Studio

奥问是一个桌面自动化测试、网络诊断和运维排障工具箱。Windows 版提供完整桌面自动化能力；Linux/Ubuntu 首版优先提供 NetTools 网络工具、OpstTools 运维工具、Helm、配置解密、浏览器调试和实时参考手册。

适用对象包括桌面自动化测试工程师、Windows 客户端测试人员、网络运维人员，以及需要快速生成自动化脚本和排障信息的开发者。

## 快速开始

```powershell
npm install
python -m pip install -r requirements.txt
npm run dev
```

正式打包会自动准备内置 Python 运行时，生成的 exe 可以在未安装 Python 的 Windows 机器上运行核心功能。

## 界面布局

应用主界面采用固定左侧导航栏和右侧工作区布局：

- 左侧菜单宽度固定为 `280px`，切换任何页面都不会改变宽度和高度。
- 左侧菜单顺序为：首页、TestTools、NetTools、OpstTools、日志、运行状态。
- 左下角状态卡固定显示当前状态，例如空闲、就绪、录制中、检查中。
- 右侧工作区按功能独立滚动，避免工具页内容撑开整个应用外壳。
- TestTools、NetTools、OpstTools 使用统一的深蓝/浅色主题风格、左侧工具菜单、顶部搜索栏和工具卡片布局。
- TestTools 和 OpstTools 的下钻页面提供返回按钮，可回到对应工具箱首页。

## 首页

首页使用“奥问”作为产品入口，展示核心工具箱和实时天气：

- 进入工作台：进入桌面自动化测试工作台。
- 打开 NetTools：进入网络工具箱。
- TestTools：自动化测试相关功能集合。
- NetTools：网络诊断、网络计算和速查工具集合。
- OpstTools：运维排障、配置解密、Linux 命令库和 Helm Chart 生成器。
- 运行状态：检查 Python 运行时和自动化依赖。
- 实时天气：自动定位并展示城市、温度、天气、湿度和风速；天气入口已从 NetTools 移到首页。

## TestTools

TestTools 集中自动化测试相关功能，界面参考 NetTools：

- 工作台：目标窗口选择、刷新、检查、元素树、操作步骤、Python 脚本生成。
- 拾取元素：类似开发者工具的元素拾取模式，只获取控件信息，不污染录制步骤。
- 浏览器调试：内嵌 Chromium 调试页面，并支持调用 IE、Chrome、Firefox 外部浏览器验证兼容性。
- Agent 助手：导出面向 Claude Code 等 agent 的脚本上下文和提示词。
- JSON 工具箱：格式化、压缩、转义、树形查看、JSON 比对，以及 JSON 与 XML、CSV、Go Struct、C# Class 转换。
- SQL 格式化：SQL 美化、压缩，支持常见关键字大写。
- 密码生成器：安全随机密码生成，支持长度、数量、字符类型和排除相似字符。
- 代码加解密：支持 Base64、URL、Hex、XOR、AES-CBC、AES-GCM、SHA-256，AES 支持 IV/向量输入。
- 顶部搜索：可按名称、标签和描述搜索测试工具。
- 下钻页面：工作台、拾取元素、浏览器调试、Agent 助手和纯前端工具页面都支持返回 TestTools 首页。

工作台中的目标窗口、刷新、检查控件已移入工作台顶部，不再占用全局左侧菜单空间。

## NetTools

NetTools 是网络工程工具箱，支持顶部全局搜索和分组工具菜单。当前包含：

- Ping 工具：实时流式输出，支持自定义次数，展示已发送、已接收、丢包率、最小/平均/最大延迟。
- DNS 查询：支持 A、AAAA、CNAME、MX、TXT、NS、SOA、PTR 记录，可指定 DNS 服务器；不指定时使用系统默认 DNS，并显示解析服务器。
- 端口扫描：内置常用端口库，支持自定义扫描。
- Traceroute：可视化路由追踪。
- MAC 查询：内置 OUI 厂商数据库。
- 子网划分工具：CIDR 自动计算和子网分配。
- IP 子网计算器：网络地址、广播地址、可用地址范围、掩码、通配符等计算。
- IP 计算器：十进制、十六进制、二进制和反向解析等换算。
- 配置生成器：Cisco、华为、H3C 模板。
- 网络监控：接口流量图表和设备状态。
- 测网速：展示本地 IP、运营商、带宽、上传速度和下载速度。
- RFC 文档库：15 个常用 RFC 快速参考。
- HTTP 状态码：完整参考手册。
- 正则表达式测试：实时匹配和常用模板。
- 常用端口列表：36 个端口速查。

## OpstTools

OpstTools 集中运维排障功能，界面与 NetTools 保持一致：

- 沙箱日志分析：读取 Windows 沙箱 `main.log`，分析关键流程节点，支持实时刷新。
- 配置文件解密：支持按钮选择和拖拽上传，自动识别 XOR、Base64、AES-256-CBC、3DES-CBC、SM4-CBC 等算法。
- Linux 常见命令库：按类型筛选，支持搜索、右侧首字母跳转、单列列表、每页数量设置、动态分页和详情展开。
- Helm Chart 生成器：通过表单配置基础信息、镜像、Deployment、Service、Ingress、ConfigMap、Secret、资源限制、健康检查和 HPA，实时生成 Chart 文件和 YAML 预览；支持导入已有 Kubernetes YAML 自动提取常见字段、多环境 `values-dev/test/prod.yaml`、模板变量化档位，并可调用本机 `helm lint/template/package` 做校验和打包。

Linux 命令库详情包括：

- 命令说明、业务类型和细分类。
- 常用参数。
- 示例命令。
- 软件包名称。
- CentOS/RHEL 的 `yum` 安装命令。
- Ubuntu/Debian 的 `apt` 安装命令。

## 跨平台功能盘点与 Linux 筛选

当前主线以 Windows 桌面版为基准。Linux/Ubuntu 版本不需要一次性完整复刻 Windows 桌面自动化能力，建议先筛选出可低成本复用或少量适配即可运行的功能，先做一个 Ubuntu 可用版。

状态说明：

- Windows 状态：`已实现` 表示当前 Windows 版已有对应能力。
- Linux 筛选：`一期保留` 表示 Ubuntu 首版建议实现；`一期适配` 表示可做，但需要替换系统命令或运行时；`二期增强` 表示可做但不放进首版；`暂缓` 表示 Linux 成本较高或场景不匹配。

### 基础框架与通用能力

| 功能 | 细节 | Windows 状态 | Linux/Ubuntu 筛选 | 备注 |
| --- | --- | --- | --- | --- |
| Electron 桌面壳 | 主窗口、顶部菜单、左侧固定导航、右侧工作区 | 已实现 | 一期保留 | Electron 可跨平台复用 |
| 首页 | 产品入口、工具箱卡片、实时天气入口 | 已实现 | 一期保留 | 天气依赖网络和定位能力 |
| 主题 | 浅色、深色、跟随系统，代码区和终端输出跟随主题 | 已实现 | 一期保留 | 纯前端能力 |
| 多语言 | 简体中文、英文菜单和帮助文案 | 已实现 | 一期保留 | 纯前端能力 |
| 帮助文档 | 快速指南、功能指南、运行环境、日志、授权、关于 | 已实现 | 一期保留 | 需要补充 Linux 差异说明 |
| 日志页 | 查看、复制、清空、导出诊断日志 | 已实现 | 一期保留 | 日志路径按平台适配 |
| 授权激活 | 激活、到期时间、剩余天数、永久授权、移除授权、更换激活 | 已实现 | 一期保留 | Electron 本地存储可复用 |
| GUI 打包工具 | 自定义版本、分支、名称、图标、输出目录、产物类型、打开产物路径 | 已实现 | 二期增强 | Linux 需支持 `.deb` / `.AppImage` 和 PNG 图标 |
| 命令行打包 | `npm run dist` 生成 Windows 安装包和便携包 | 已实现 | 一期适配 | 需要新增 electron-builder 的 Linux target |
| 运行状态检查 | 检查 Python、pywinauto、uiautomation、pynput 等 | 已实现 | 一期适配 | Linux 检查项要换成 Python3、xdotool/AT-SPI/helm/traceroute 等 |

### TestTools

| 功能 | 细节 | Windows 状态 | Linux/Ubuntu 筛选 | 备注 |
| --- | --- | --- | --- | --- |
| TestTools 首页 | 工具卡片、统一搜索、统一布局、小图标 | 已实现 | 一期保留 | 纯前端能力 |
| 工作台 | 目标窗口选择、刷新、检查、元素树、操作步骤、Python 脚本生成 | 已实现 | 暂缓 | Windows 依赖 UIA/Win32；Linux 需 X11/AT-SPI/Wayland 适配 |
| 目标窗口刷新/检查 | 枚举窗口、读取窗口信息、刷新目标状态 | 已实现 | 暂缓 | Linux 可用 `wmctrl`/`xdotool` 做部分窗口枚举，但 Wayland 限制较多 |
| 元素树 | 读取控件名称、类型、层级、坐标、定位信息 | 已实现 | 暂缓 | Linux 需接入 AT-SPI，无障碍权限和桌面环境差异较大 |
| 操作步骤 | 点击、输入、按键、等待、断言等步骤编辑 | 已实现 | 二期增强 | 前端可复用，执行器需 Linux provider |
| Python 脚本生成 | 根据操作步骤生成自动化脚本 | 已实现 | 二期增强 | 需要区分 Windows UIA 脚本和 Linux 脚本模板 |
| 拾取元素 | 进入拾取模式，获取控件信息但不污染录制步骤 | 已实现 | 暂缓 | 与 Linux 元素树同样依赖 AT-SPI/窗口系统 |
| 浏览器调试 | 内嵌 Chromium 调试页面，支持外部 IE/Chrome/Firefox | 已实现 | 一期适配 | Linux 保留 Chromium/Chrome/Firefox；IE 入口隐藏或置灰 |
| Agent 助手 | 导出脚本上下文、Playwright 片段和 agent 提示词 | 已实现 | 一期保留 | 纯前端文本生成能力 |
| JSON 工具箱 | 格式化、压缩、转义、树形查看、JSON 比对、XML/CSV/Go/C# 转换 | 已实现 | 一期保留 | 纯前端能力 |
| SQL 格式化 | SQL 美化、压缩、关键字大写 | 已实现 | 一期保留 | 纯前端能力 |
| 密码生成器 | 安全随机密码，支持长度、数量、字符规则和排除相似字符 | 已实现 | 一期保留 | Web Crypto / 纯前端 |
| 代码加解密 | Base64、URL、Hex、XOR、AES-CBC、AES-GCM、SHA-256，支持 IV 输入 | 已实现 | 一期保留 | Web Crypto / 纯前端 |
| TestTools 返回按钮 | 下钻页返回 TestTools 首页 | 已实现 | 一期保留 | 纯前端能力 |

### NetTools

| 功能 | 细节 | Windows 状态 | Linux/Ubuntu 筛选 | 备注 |
| --- | --- | --- | --- | --- |
| NetTools 首页 | 工具分组、顶部搜索、左侧工具菜单、小图标 | 已实现 | 一期保留 | 纯前端能力 |
| Ping 工具 | SSE 流式实时输出，自定义次数，统计已发送、已接收、丢包率、最小/平均/最大延迟 | 已实现 | 一期适配 | Windows 用 `ping -n`；Linux 用 `ping -c`，输出解析需分平台 |
| DNS 查询 | A、AAAA、CNAME、MX、TXT、NS、SOA、PTR，支持指定 DNS 服务器，显示解析服务器 | 已实现 | 一期适配 | 可优先用 Node DNS；指定服务器可用 `dig @server` 或自定义 resolver |
| 端口扫描 | 内置常用端口库，自定义端口扫描，展示开放/关闭状态 | 已实现 | 一期保留 | TCP 连接扫描基本跨平台 |
| 常用端口库 | 36 个常见端口速查 | 已实现 | 一期保留 | 纯数据能力 |
| Traceroute | 可视化路由追踪，展示跳数和延迟 | 已实现 | 二期增强 | Windows 用 `tracert`；Linux 用 `traceroute` 或 `tracepath` |
| MAC 查询 | 内置 OUI 厂商数据库，查询厂商信息 | 已实现 | 一期保留 | 纯数据能力 |
| 子网划分工具 | CIDR 自动计算、子网分配、地址数量 | 已实现 | 一期保留 | 纯前端计算 |
| IP 子网计算器 | 网络地址、广播地址、可用范围、掩码、通配符 | 已实现 | 一期保留 | 纯前端计算 |
| IP 计算器 | 十进制、十六进制、二进制、反向解析等换算 | 已实现 | 一期保留 | 纯前端计算 |
| 配置生成器 | Cisco、华为、H3C 配置模板生成 | 已实现 | 一期保留 | 纯前端模板能力 |
| RFC 文档库 | 15 个常用 RFC 快速参考、搜索、详情 | 已实现 | 一期保留 | 纯数据能力 |
| HTTP 状态码 | 完整状态码参考手册、分类查看、搜索 | 已实现 | 一期保留 | 纯数据能力 |
| 正则表达式测试 | 实时匹配、常用模板、结果高亮 | 已实现 | 一期保留 | JavaScript 正则跨平台 |
| 网络监控 | 接口状态、设备状态、实时流量图表 | 已实现 | 二期增强 | Linux 可读 `/proc/net/dev`，设备状态可用 `ip`/`nmcli` |
| 测网速 | 本地 IP、运营商、带宽、上传速度、下载速度，单位 MB/s | 已实现 | 一期保留 | 依赖外部测速接口，注意网络可用性 |
| 实时天气 | 自动定位显示城市、温度、天气、湿度、风速 | 已实现 | 一期保留 | 已放到首页，跨平台复用 |

### OpstTools

| 功能 | 细节 | Windows 状态 | Linux/Ubuntu 筛选 | 备注 |
| --- | --- | --- | --- | --- |
| OpstTools 首页 | 工具卡片、统一搜索、左侧工具菜单、小图标 | 已实现 | 一期保留 | 纯前端能力 |
| 沙箱日志分析 | 读取 Windows 沙箱 `main.log`，分析关键流程节点，实时刷新 | 已实现 | 暂缓 | Windows 沙箱为 Windows 场景；Linux 可另开系统日志分析功能 |
| 配置文件解密 | 文件选择、拖拽上传，识别 XOR、Base64、AES-256-CBC、3DES-CBC、SM4-CBC | 已实现 | 一期保留 | 文件读取和加解密逻辑可跨平台 |
| Linux 常见命令库 | 类型筛选、搜索、右侧首字母跳转、分页、单列详情、参数、示例、yum/apt 安装命令 | 已实现 | 一期保留 | Linux 版重点保留 |
| Helm Chart 生成器 | 表单生成 Chart、导入 YAML、多环境 values、模板变量化、helm lint/template/package | 已实现 | 一期适配 | 本机需安装 `helm` 并加入 PATH |
| Helm YAML 导入 | 导入已有 Kubernetes YAML，提取镜像、副本、端口、Ingress、环境变量 | 已实现 | 一期保留 | 前端解析和表单映射可复用 |
| Helm 本机命令 | 调用 `helm lint`、`helm template`、`helm package` 并展示错误定位 | 已实现 | 一期适配 | Linux 调用更自然，但要检测 helm 是否安装 |
| OpstTools 返回按钮 | 下钻页返回 OpstTools 首页 | 已实现 | 一期保留 | 纯前端能力 |

### Ubuntu 首版建议范围

Ubuntu 首版建议先保留这些功能：

- 基础框架：首页、主题、多语言、帮助、日志、授权、左侧固定导航、状态卡。
- TestTools：TestTools 首页、浏览器调试的 Chromium/Chrome/Firefox、Agent 助手、JSON 工具箱、SQL 格式化、密码生成器、代码加解密；工作台和拾取元素先只展示“Linux 版暂未开放”。
- NetTools：Ping、DNS、端口扫描、MAC 查询、子网划分、IP 计算器、配置生成器、RFC、HTTP 状态码、正则测试、常用端口、测速、首页天气。
- OpstTools：配置文件解密、Linux 常见命令库、Helm Chart 生成器。
- 运行状态：先检查 Node/Electron、Python3、helm、ping、dig/nslookup、traceroute/tracepath 等 Linux 依赖。
- 打包：优先输出 `.AppImage`，再补 `.deb`。

Ubuntu 首版建议暂缓这些功能：

- Windows 桌面自动化完整工作台。
- 元素树、拾取元素、UIA/Win32 控件定位。
- Windows 沙箱日志分析。
- 高级网络监控中的设备状态细节。
- IE 外部浏览器调试入口。

### Ubuntu 首版运行与打包

Ubuntu 桌面版建议使用 Ubuntu 22.04 LTS / 24.04 LTS x64 作为基准环境。首次准备：

```bash
sudo apt update
sudo apt install -y git curl wget ca-certificates build-essential \
  python3 python3-pip python3-venv \
  iputils-ping dnsutils traceroute net-tools iproute2 \
  libgtk-3-0 libnotify4 libnss3 libxss1 libxtst6 xdg-utils fakeroot dpkg rpm
```

如需使用 Helm Chart 生成器中的本机校验和打包能力，额外安装 Helm，并确认 `helm version` 可正常输出：

```bash
helm version
```

开发运行：

```bash
npm install --include=dev
npm run dev
```

如果 Electron 提示 `chrome-sandbox` 权限问题，可在项目目录执行：

```bash
sudo chown root:root node_modules/electron/dist/chrome-sandbox
sudo chmod 4755 node_modules/electron/dist/chrome-sandbox
```

Linux 打包命令：

```bash
npm run dist:linux
```

该命令会跳过 Windows 内置 Python runtime，优先生成 `.AppImage` 和 `.deb`。Ubuntu 首版中，TestTools 的工作台、拾取元素、录制和 Windows 沙箱日志会在界面中标记为 Windows 专属；NetTools、OpstTools、Helm、配置文件解密、Linux 命令库、浏览器调试和纯前端参考工具优先可用。

## 主题与菜单

- 顶部菜单提供语言、主题、TestTools、NetTools、OpstTools 和帮助入口。
- 支持浅色、深色和跟随系统。
- 浅色主题参考 VS Code 浅色风格，主色调为深蓝，左侧菜单保持浅色。
- 深色主题为深蓝色系，不使用纯黑。
- 代码区、终端输出、配置输出会跟随主题切换背景和字体颜色。

## 日志与运行状态

- 日志页支持查看、复制、清空和导出诊断日志。
- 运行状态页用于检查 Python 运行时、pywinauto、uiautomation、pynput 等依赖。
- 软件主要日志包括：
  - `main.log`：Electron 主进程、IPC、Python 调用、窗口枚举。
  - `runtime.log`：Python 运行时、UIA/Win32/PowerShell 窗口枚举和异常堆栈。

## 注册与密钥

在软件中打开 `帮助 > 注册密钥`，输入密钥并点击 `激活` 后解锁完整功能。授权面板会显示当前密钥掩码、授权类型、到期时间、剩余天数；永久密钥会显示为“永久”。也可以在该面板中手动移除授权，或输入新的密钥执行更换激活。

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

开发测试密钥：`AUTOWIN-STUDIO-PRO-2026`。

## 打包

### GUI 打包工具

推荐使用图形化打包工具：

```powershell
npm run packager
```

GUI 打包工具支持：

- 选择版本和源分支。
- 自定义产品名称、应用 ID 和版本号。
- 选择目标平台：Windows 或 Linux / Ubuntu。
- 上传 `.ico` 或 `.png` 图标，Linux 推荐使用 PNG 图标。
- 自定义输出目录，支持相对路径或电脑任意绝对路径，也可以在图形界面中选择文件夹。
- Windows 可选择只生成安装包、只生成便携包或两者都生成。
- Linux 可选择只生成 AppImage、只生成 deb 或两者都生成。
- 打包完成后可点击“打开产物路径”按钮定位本次输出目录，不再自动弹出文件夹。
- 可选择跳过或强制刷新 Python 运行时。

Linux / Ubuntu 桌面版建议在 Ubuntu 环境中运行图形化打包工具并选择 `Linux / Ubuntu` 平台；Windows 环境优先用于打 Windows 安装包和便携包。

### 命令行打包

```powershell
npm run dist
```

产物输出到 `release/`：

- `AutoWin Studio-1.1.1-x64-setup.exe`：安装包。
- `AutoWin Studio-1.1.1-x64-portable.exe`：免安装便携版。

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

## 目录结构

- `src/main`：Electron 主进程、IPC、Python 桥接、NetTools 后端能力。
- `src/renderer`：应用界面、TestTools/NetTools/OpstTools 前端。
- `runtime`：Python 自动化运行时、检查器、录制器、代码生成器。
- `vendor/python`：打包时内置的最小 Python 运行时。
- `build/AutoWinPackager.js`：可配置打包类。
- `build/packager-gui.html`：图形化打包界面。

## 扩展方向

新增自动化能力时，优先在 `runtime/providers` 添加 provider，再通过 `runtime/desktop_automation/core.py` 暴露统一动作接口。前端动作面板只依赖统一 action schema，便于继续接入图像定位、OCR、测试报告、截图断言、失败回放、项目管理和远程 agent 执行。
