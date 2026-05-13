# AutoWin Studio — Windows 桌面版用户手册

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

首页使用"奥问"作为产品入口，展示核心工具箱和实时天气：

- 进入工作台：进入桌面自动化测试工作台。
- 打开 NetTools：进入网络工具箱。
- TestTools：自动化测试相关功能集合。
- NetTools：网络诊断、网络计算和速查工具集合。
- OpstTools：运维排障、配置解密、Linux 命令库和 Helm Chart 生成器。
- 运行状态：检查 Python 运行时和自动化依赖。
- 实时天气：自动定位并展示城市、温度、天气、湿度和风速。

## TestTools

TestTools 集中自动化测试相关功能，界面参考 NetTools：

- **工作台**：目标窗口选择、刷新、检查、元素树、操作步骤、Python 脚本生成。目标窗口、刷新、检查控件已移入工作台顶部，不再占用全局左侧菜单空间。
- **拾取元素**：类似开发者工具的元素拾取模式，只获取控件信息，不污染录制步骤。
- **浏览器调试**：内嵌 Chromium 调试页面，并支持调用 IE、Chrome、Firefox 外部浏览器验证兼容性。
- **Agent 助手**：导出面向 Claude Code 等 agent 的脚本上下文和提示词。
- **JSON 工具箱**：格式化、压缩、转义、树形查看、JSON 比对，以及 JSON 与 XML、CSV、Go Struct、C# Class 转换。
- **SQL 格式化**：SQL 美化、压缩，支持常见关键字大写。
- **密码生成器**：安全随机密码生成，支持长度、数量、字符类型和排除相似字符。
- **代码加解密**：支持 Base64、URL、Hex、XOR、AES-CBC、AES-GCM、SHA-256，AES 支持 IV/向量输入。
- 顶部搜索：可按名称、标签和描述搜索测试工具。
- 下钻页面：工作台、拾取元素、浏览器调试、Agent 助手和纯前端工具页面都支持返回 TestTools 首页。

## NetTools

NetTools 是网络工程工具箱，支持顶部全局搜索和分组工具菜单：

- **Ping 工具**：实时流式输出，支持自定义次数，展示已发送、已接收、丢包率、最小/平均/最大延迟。Windows 使用 PowerShell `Test-Connection`。
- **DNS 查询**：支持 A、AAAA、CNAME、MX、TXT、NS、SOA、PTR 记录，可指定 DNS 服务器；不指定时使用系统默认 DNS，并显示解析服务器。
- **端口扫描**：内置常用端口库，支持自定义扫描。
- **Traceroute**：可视化路由追踪，Windows 使用 `tracert`。
- **MAC 查询**：内置 OUI 厂商数据库。
- **子网划分工具**：CIDR 自动计算和子网分配。
- **IP 子网计算器**：网络地址、广播地址、可用地址范围、掩码、通配符等计算。
- **IP 计算器**：十进制、十六进制、二进制和反向解析等换算。
- **配置生成器**：Cisco、华为、H3C 模板。
- **网络监控**：接口流量图表和设备状态。
- **测网速**：展示本地 IP、运营商、带宽、上传速度和下载速度。
- **IP 归属地查询**：查询任意 IP 地址的国家、省份、城市、时区、运营商、组织和经纬度；支持自动检测当前公网 IP；每项信息支持一键复制。
- **RFC 文档库**：15 个常用 RFC 快速参考。
- **HTTP 状态码**：完整参考手册。
- **正则表达式测试**：实时匹配和常用模板。
- **常用端口列表**：36 个端口速查。

## OpstTools

OpstTools 集中运维排障功能，界面与 NetTools 保持一致：

- **沙箱日志分析**：读取 Windows 沙箱 `main.log`，分析关键流程节点，支持实时刷新。
- **配置文件解密**：支持按钮选择和拖拽上传，自动识别 XOR、Base64、AES-256-CBC、3DES-CBC、SM4-CBC 等算法。
- **Linux 常见命令库**：按类型筛选，支持搜索、右侧首字母跳转、单列列表、每页数量设置、动态分页和详情展开。命令详情包括命令说明、常用参数、示例命令、软件包名称、CentOS/RHEL `yum` 和 Ubuntu/Debian `apt` 安装命令。
- **Helm Chart 生成器**：通过表单配置基础信息、镜像、Deployment、Service、Ingress、ConfigMap、Secret、资源限制、健康检查和 HPA，实时生成 Chart 文件和 YAML 预览；支持导入已有 Kubernetes YAML 自动提取常见字段、多环境 `values-dev/test/prod.yaml`、模板变量化档位，并可调用本机 `helm lint/template/package` 做校验和打包。

## 主题与菜单

- 顶部菜单提供语言、主题、TestTools、NetTools、OpstTools 和帮助入口。
- 支持浅色、深色和跟随系统。
- 浅色主题参考 VS Code 浅色风格，主色调为深蓝，左侧菜单保持浅色。
- 深色主题为深蓝色系，不使用纯黑。
- 代码区、终端输出、配置输出会跟随主题切换背景和字体颜色。

## 监控平台

Windows 版的"监控平台"提供图形化的系统性能监控，左侧导航"监控平台"进入：

- **CPU 使用率**：通过 PowerShell 性能计数器采样，显示使用百分比、核心数、型号、系统负载
- **内存使用率**：总量/已用/可用
- **磁盘使用率**：各逻辑磁盘的容量和占用百分比
- **服务状态**：检测 Windows 关键服务（Winmgmt、TermService、EventLog、Dnscache）是否运行
- **Top 进程**：按内存排序显示资源占用最高的进程
- **系统概览**：主机名、系统版本、运行时间
- **环境检查**：检测 Python、pywinauto、uiautomation 等自动化依赖是否就绪

数据每 5 秒自动刷新。点击"环境检查"按钮可切换到依赖检查视图。

## 日志

- 日志页支持查看、复制、清空和导出诊断日志。
- 软件主要日志包括：
  - `main.log`：Electron 主进程、IPC、Python 调用、窗口枚举。
  - `runtime.log`：Python 运行时、UIA/Win32/PowerShell 窗口枚举和异常堆栈。

## 注册与密钥

在软件中打开 `帮助 > 注册密钥`，输入密钥并点击 `激活` 后解锁完整功能。授权面板会显示当前密钥掩码、授权类型、到期时间、剩余天数；永久密钥会显示为"永久"。也可以在该面板中手动移除授权，或输入新的密钥执行更换激活。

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
- 打包完成后可点击"打开产物路径"按钮定位本次输出目录。
- 可选择跳过或强制刷新 Python 运行时。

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
