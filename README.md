# 奥问 / AutoWin Studio

奥问是一个桌面自动化测试、网络诊断和运维排障工具箱，支持 Windows 桌面版、Linux/Ubuntu 桌面版和 Web 服务器版。

适用对象包括桌面自动化测试工程师、Windows 客户端测试人员、网络运维人员，以及需要快速生成自动化脚本和排障信息的开发者。

## 产品概览

| 工具箱 | 说明 | Windows | Linux | Web |
| --- | --- | --- | --- | --- |
| **TestTools** | 自动化测试工具集（工作台、浏览器调试、JSON、SQL、密码、加解密等） | 完整 | 部分可用 | 部分可用 |
| **NetTools** | 网络工程工具集（Ping、DNS、端口扫描、Traceroute、测速、IP 归属地等 17 个工具） | 完整 | 完整 | 完整 |
| **OpstTools** | 运维排障工具集（配置解密、Linux 命令库、Helm Chart 生成器） | 完整 | 完整 | 完整 |
| **服务器监控** | CPU、内存、磁盘、网络、服务状态、进程监控 | 已实现 | 已实现 | 已实现 |
| **桌面自动化** | 工作台、元素拾取、录制、Python 脚本生成 | 完整 | — | — |

平台详细用户手册：

- [Windows 桌面版用户手册](docs/guide-windows.md)
- [Linux / Ubuntu 桌面版用户手册](docs/guide-linux.md)
- [Web 服务器版用户手册](docs/guide-web.md)

## 跨平台功能矩阵

应用支持 Windows、Linux/Ubuntu 和 Web 服务器三个平台。NetTools 和 OpstTools 全功能跨平台可用；桌面自动化依赖 Windows UIA/Win32，Linux 版和 Web 版不可用；Web 版额外提供服务器监控。

### 基础框架

| 功能 | Windows | Linux | Web | 备注 |
| --- | --- | --- | --- | --- |
| Electron 桌面壳 | 已实现 | 已实现 | — | Electron 跨平台复用 |
| Express Web 服务器 | — | — | 已实现 | Nginx 反向代理 + systemd |
| 首页、工具箱卡片 | 已实现 | 已实现 | 已实现 | 天气依赖网络定位 |
| 主题（浅色/深色/跟随系统） | 已实现 | 已实现 | 已实现 | CSS 变量驱动 |
| 多语言（中文/英文） | 已实现 | 已实现 | 已实现 | 纯前端 |
| 日志查看/清空/导出 | 已实现 | 已实现 | 已实现 | 日志路径按平台适配 |
| 许可证激活 | 已实现 | 已实现 | 已实现 | Web 版用 Cookie Token |
| 帮助文档 | 已实现 | 已实现 | 已实现 | — |

### TestTools

| 功能 | Windows | Linux | Web | 备注 |
| --- | --- | --- | --- | --- |
| 工具首页、搜索 | 已实现 | 已实现 | 已实现 | 纯前端 |
| 工作台 | 已实现 | — | — | UIA/Win32 依赖 |
| 拾取元素 | 已实现 | — | — | UIA/Win32 依赖 |
| 录制 | 已实现 | — | — | UIA/Win32 依赖 |
| Python 脚本生成 | 已实现 | — | — | Windows 脚本模板 |
| 浏览器调试（内嵌 Chromium） | 已实现 | 已实现 | — | Web 版无 webview |
| 浏览器调试（外部 Chrome/Firefox） | 已实现 | 已实现 | 已实现 | — |
| 浏览器调试（IE） | 已实现 | — | — | Windows 专属 |
| Agent 助手 | 已实现 | 已实现 | 已实现 | 纯前端文本生成 |
| JSON 工具箱 | 已实现 | 已实现 | 已实现 | 纯前端 |
| SQL 格式化 | 已实现 | 已实现 | 已实现 | 纯前端 |
| 密码生成器 | 已实现 | 已实现 | 已实现 | Web Crypto |
| 代码加解密 | 已实现 | 已实现 | 已实现 | Web Crypto |

### NetTools

| 功能 | Windows | Linux | Web | 备注 |
| --- | --- | --- | --- | --- |
| NetTools 首页、搜索 | 已实现 | 已实现 | 已实现 | 纯前端 |
| Ping | 已实现 | 已实现 | 已实现 | Win: PowerShell; Linux: `ping -c`; Web: SSE |
| DNS 查询 | 已实现 | 已实现 | 已实现 | Node.js `dns.promises` |
| 端口扫描 | 已实现 | 已实现 | 已实现 | Node.js TCP Socket |
| Traceroute | 已实现 | 已实现 | 已实现 | Win: `tracert`; Linux: `traceroute`/`tracepath` |
| MAC 查询 | 已实现 | 已实现 | 已实现 | 内置 OUI 数据库 |
| 子网划分 | 已实现 | 已实现 | 已实现 | 纯前端计算 |
| IP 子网计算器 | 已实现 | 已实现 | 已实现 | 纯前端计算 |
| IP 计算器 | 已实现 | 已实现 | 已实现 | 纯前端计算 |
| 配置生成器 | 已实现 | 已实现 | 已实现 | Cisco/华为/H3C 模板 |
| 网络监控 | 已实现 | 已实现 | 已实现 | Linux 读 `/proc/net/dev` |
| 测网速 | 已实现 | 已实现 | 已实现 | HTTPS 测速接口 |
| IP 归属地查询 | 已实现 | 已实现 | 已实现 | ipapi.co / ipwho.is / ipinfo.io |
| 实时天气 | 已实现 | 已实现 | 已实现 | 首页展示 |
| RFC 文档库 | 已实现 | 已实现 | 已实现 | 15 个常用 RFC |
| HTTP 状态码 | 已实现 | 已实现 | 已实现 | 60+ 状态码 |
| 正则表达式测试 | 已实现 | 已实现 | 已实现 | JavaScript 正则 |
| 常用端口列表 | 已实现 | 已实现 | 已实现 | 36 个常用端口 |

### OpstTools

| 功能 | Windows | Linux | Web | 备注 |
| --- | --- | --- | --- | --- |
| OpstTools 首页、搜索 | 已实现 | 已实现 | 已实现 | 纯前端 |
| 沙箱日志分析 | 已实现 | — | — | Windows 沙箱专属 |
| 配置文件解密 | 已实现 | 已实现 | 已实现 | 文件选择/上传 + 算法识别 |
| Linux 命令库 | 已实现 | 已实现 | 已实现 | 含 yum/apt 安装命令 |
| Helm Chart 生成器 | 已实现 | 已实现 | 已实现 | YAML 导入 + 本机命令 |
| Helm YAML 导入 | 已实现 | 已实现 | 已实现 | Web 版用文件上传 |
| Helm 本机命令 | 已实现 | 已实现 | 已实现 | `helm lint/template/package` |

### 服务器监控（全平台）

| 功能 | 说明 |
| --- | --- |
| CPU 使用率 | Windows: PowerShell 性能计数器; Linux/Web: `/proc/stat` 两次采样 |
| 内存使用率 | `os.totalmem/freemem` + buffers/cache 明细 |
| 磁盘使用率 | Windows: WMI; Linux/Web: `df -h` 解析，支持多挂载点 |
| 服务状态 | Windows: `Get-Service`; Linux/Web: `systemctl is-active` |
| Top 进程 | Windows: `Get-Process`; Linux/Web: `ps aux` |
| 系统概览 | 主机名、系统版本、运行时间、负载（5秒自动刷新） |
| 环境检查 | 检查 Node.js、Python、Helm、Nginx 等依赖是否就绪 |

## 注册与密钥

各平台均使用相同的许可证密钥体系。桌面版通过 `帮助 > 注册密钥` 激活，Web 版首次访问时在激活页面输入密钥。

生成密钥：

```powershell
npm run license:generate -- --plan PRO --days 365     # 一年有效期
npm run license:generate -- --plan PRO --permanent     # 永久密钥
```

开发测试密钥：`AUTOWIN-STUDIO-PRO-2026`。

## 打包命令

| 命令 | 平台 | 产物 |
| --- | --- | --- |
| `npm run dist` | Windows | `.exe` 安装包 + 便携包 |
| `npm run dist:linux` | Linux | `.AppImage` + `.deb` |
| `npm run dist:web` | Web 服务器 | `.tar.gz` |
| `npm run packager` | Windows/Linux | GUI 打包工具 |

## 目录结构

- `src/main`：Electron 主进程、IPC、Python 桥接。
- `src/server`：Web 服务器版 Express 后端、API 路由、监控模块、认证。
- `src/renderer`：应用界面（TestTools/NetTools/OpstTools 前端）。
- `src/shared`：跨版本共享模块（许可证、配置解密、Helm 运行器）。
- `runtime`：Python 自动化运行时、检查器、录制器、代码生成器。
- `vendor/python`：打包时内置的最小 Python 运行时。
- `deploy`：Web 服务器版部署脚本、systemd 服务、Nginx 配置。
- `build/AutoWinPackager.js`：Electron 打包类。
- `build/WebPackager.js`：Web 服务器版 tar.gz 打包类。
- `docs/`：各平台用户手册。

## 扩展方向

新增自动化能力时，优先在 `runtime/providers` 添加 provider，再通过 `runtime/desktop_automation/core.py` 暴露统一动作接口。前端动作面板只依赖统一 action schema，便于继续接入图像定位、OCR、测试报告、截图断言、失败回放、项目管理和远程 agent 执行。
