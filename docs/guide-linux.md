# AutoWin Studio — Linux / Ubuntu 桌面版用户手册

## 监控平台

Linux 桌面版的"监控平台"与 Web 服务器版功能一致，提供图形化的系统性能监控：

- **CPU 使用率**：采样计算，显示使用百分比、核心数、型号、系统负载
- **内存使用率**：总量/已用/buffers/cache 明细
- **磁盘使用率**：各挂载点的容量和占用百分比
- **服务状态**：检测 nginx、sshd、docker 等关键服务是否运行
- **Top 进程**：按内存排序显示资源占用最高的进程
- **系统概览**：主机名、系统版本、运行时间
- **环境检查**：检测 Node.js、Python、Helm、Traceroute 等依赖

点击左侧导航"监控平台"进入，数据每 5 秒自动刷新。

## 功能状态

Linux 版已在 Ubuntu 22.04 LTS / 24.04 LTS 上实现以下功能：

- **基础框架**：首页、主题、多语言、帮助、日志、授权、左侧固定导航、状态卡。
- **TestTools**：TestTools 首页、浏览器调试（Chromium/Chrome/Firefox）、Agent 助手、JSON 工具箱、SQL 格式化、密码生成器、代码加解密；工作台和拾取元素标记为 "Windows Only"。
- **NetTools**：Ping、DNS 查询、端口扫描、Traceroute、MAC 查询、子网划分、IP 子网计算器、IP 计算器、配置生成器、网络监控、测网速、IP 归属地查询、RFC 文档库、HTTP 状态码、正则表达式测试、常用端口列表、首页天气。
- **OpstTools**：配置文件解密、Linux 常见命令库、Helm Chart 生成器（含 YAML 导入和本机命令）。
- **打包**：支持 `.AppImage` 和 `.deb`，通过 GUI 打包工具或 `npm run dist:linux` 生成。

Linux 版暂未开放的功能：

- Windows 桌面自动化完整工作台（UIA/Win32 依赖）。
- 元素树、拾取元素、录制功能。
- Windows 沙箱日志分析。
- IE 外部浏览器调试入口。

## 环境准备

Ubuntu 桌面版建议使用 Ubuntu 22.04 LTS / 24.04 LTS x64 作为基准环境。首次准备：

```bash
sudo apt update
sudo apt install -y git curl wget ca-certificates build-essential \
  python3 python3-pip python3-venv \
  iputils-ping dnsutils traceroute net-tools iproute2 \
  libgtk-3-0 libnotify4 libnss3 libxss1 libxtst6 xdg-utils fakeroot dpkg rpm
```

如需使用 Helm Chart 生成器中的本机校验和打包能力，额外安装 Helm：

```bash
helm version
```

## 开发运行

```bash
npm install --include=dev
npm run dev
```

如果 Electron 提示 `chrome-sandbox` 权限问题：

```bash
sudo chown root:root node_modules/electron/dist/chrome-sandbox
sudo chmod 4755 node_modules/electron/dist/chrome-sandbox
```

## 打包

Linux 打包命令：

```bash
npm run dist:linux
```

该命令会跳过 Windows 内置 Python runtime，优先生成 `.AppImage` 和 `.deb`。

Linux 版中，TestTools 的工作台、拾取元素、录制和 Windows 沙箱日志在界面中标记为 Windows 专属；NetTools 全部工具、OpstTools、Helm、配置文件解密、Linux 命令库、浏览器调试和纯前端参考工具完整可用。

也可以使用图形化打包工具：

```bash
npm run packager
```

在 GUI 中选择 `Linux / Ubuntu` 平台，选择输出 AppImage 和/或 deb。

## 技术差异

| 功能 | Windows 实现 | Linux 实现 |
| --- | --- | --- |
| Ping | PowerShell `Test-Connection` | 系统 `ping -c` |
| Traceroute | `tracert` | `traceroute` 或 `tracepath` |
| 网络监控 | PowerShell `Get-NetAdapterStatistics` | 读取 `/proc/net/dev`、`ip route`、`/etc/resolv.conf` |
| 设备发现 | PowerShell `Get-NetIPConfiguration` | `ip route show default`、`/etc/resolv.conf` + ping 探测 |
| 浏览器调试 | 内嵌 Chromium + IE/Chrome/Firefox | 内嵌 Chromium + Chrome/Firefox（无 IE） |
| Python 运行时 | 内置 Python 3.12 | 使用系统 Python3 |
