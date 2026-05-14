# AutoWin Studio — Ubuntu 桌面版用户手册

## 一、产品介绍

AutoWin Studio Ubuntu 桌面版面向 Linux 桌面环境（Ubuntu 22.04+ / 24.04 LTS），提供网络诊断、运维排障、配置处理、Helm 辅助生成和服务器监控能力。该版本保留跨平台工具，**暂不开放 Windows 桌面自动化相关功能**（窗口识别、元素树、拾取、录制）。

### 核心能力矩阵

| 功能模块 | Ubuntu 桌面版 | 说明 |
|---------|:------------:|------|
| **桌面自动化工作台** | ❌ | 依赖 Windows UIA/Win32 API |
| **元素拾取器** | ❌ | 同上 |
| **录制回放** | ❌ | 同上 |
| **浏览器调试** ✅ | 内嵌 Chromium + Chrome/Firefox（无 IE） |
| **NetTools 全套** | ✅ | Ping/DNS/端口扫描/Traceroute/测速/监控等 18+ 工具 |
| **OpstTools 全套** | ✅ | 配置解密/Linux命令库/Helm Chart |
| **TestTools 纯前端** | ✅ | JSON/SQL/密码/代码加解密/Agent助手等 |
| **服务器监控** | ✅ | CPU/内存/磁盘/服务状态/Top进程，5秒刷新 |
| **日志系统** | ✅ | 服务日志 + 访问日志，支持过滤/导出/清空 |
| **多语言切换** | ✅ | 中文/英文，切换后自动刷新页面 |
| **主题切换** | ✅ | 浅色/深色/跟随系统 |

---

## 二、版本说明

| 属性 | 值 |
|------|-----|
| 运行形态 | Electron 桌面应用 |
| 目标平台 | Ubuntu 22.04+ / 24.04 LTS x64 |
| 激活策略 | 本机激活（单机授权） |
| 打包产物 | `.AppImage` + `.deb` |
| 推荐打包方式 | 可视化打包工具（含环境自动检测） |

### 运行环境要求

| 要求 | 版本/条件 |
|------|----------|
| 操作系统 | Ubuntu 22.04 LTS / 24.04 LTS x64（需桌面环境） |
| 桌面环境 | GNOME / KDE / XFCE（至少一种） |
| Node.js | >= 18.x（推荐 20 LTS） |
| npm | 随 Node.js 安装 |
| Git | 最新版 |
| Python3（可选） | 3.8+（用于 Helm 等功能） |
| 内存 | >= 2 GB |
| 磁盘空间 | >= 1 GB |

### 功能详细对比表

| 功能子项 | Ubuntu 桌面版 | 说明 |
|---------|:------------:|------|
| **TestTools - 工作台** | 🔒 Windows Only | 标记为不可用，提示需 Windows 版 |
| **TestTools - 拾取元素** | 🔒 Windows Only | 同上 |
| **TestTools - 录制** | 🔒 Windows Only | 同上 |
| **TestTools - 浏览器调试** | ✅ | Chromium + Chrome/Firefox（无 IE） |
| **TestTools - Agent 助手** | ✅ | 导出 Claude Code 等 Agent 的提示词 |
| **TestTools - JSON 工具箱** | ✅ | 格式化/压缩/转换/比对/XML/CSV/Go/C# |
| **TestTools - SQL 格式化** | ✅ | 美化/压缩/关键字大写 |
| **TestTools - 密码生成器** | ✅ | 安全随机密码，自定义规则 |
| **TestTools - 代码加解密** | ✅ | Base64/URL/Hex/XOR/AES-SHA256 |
| **NetTools - Ping** | ✅ | 系统 `ping -c`，SSE 流式输出 |
| **NetTools - DNS** | ✅ | A/AAAA/CNAME/MX/TXT/NS/SOA/PTR |
| **NetTools - 端口扫描** | ✅ | 自定义范围，open/closed/filtered |
| **NetTools - Traceroute** | ✅ | `traceroute` 或 `tracepath` |
| **NetTools - MAC 查询** | ✅ | OUI 厂商数据库 |
| **NetTools - 子网划分** | ✅ | CIDR 自动计算和分配 |
| **NetTools - IP 子网计算器** | ✅ | 网络/广播/可用地址/掩码计算 |
| **NetTools - IP 计算器** | ✅ | 十进制/十六进制/二进制换算 |
| **NetTools - 配置生成器** | ✅ | Cisco/华为/H3C 模板 |
| **NetTools - 网络监控** | ✅ | 读取 `/proc/net/dev`、`ip route` |
| **NetTools - 测网速** | ✅ | 上传/下载速率，运营商信息 |
| **NetTools - IP 归属地** | ✅ | 国家/省份/城市/时区/经纬度 |
| **NetTools - RFC 文档库** | ✅ | 15 个常用 RFC 快速参考 |
| **NetTools - HTTP 状态码** | ✅ | 完整参考手册 |
| **NetTools - 正则表达式测试** | ✅ | 实时匹配和常用模板 |
| **NetTools - 常用端口列表** | ✅ | 36 个端口速查 |
| **Opstools - 沙箱日志分析** | ❌ 不适用 | Windows 沙箱格式，Linux 版不提供 |
| **Opstools - 配置文件解密** | ✅ | XOR/Base64/AES-256/3DES/SM4 自动识别 |
| **Opstools - Linux 命令库** | ✅ | 分类搜索/apt安装命令 |
| **Opstools - Helm Chart 生成器** | ✅ | 表单配置/YAML导入/lint/template/package |
| **监控平台** | ✅ | CPU/内存/磁盘/服务(nginx/sshd/docker)/进程 |
| **日志系统** | ✅ | 双Tab(服务+访问)/过滤/导出/清空 |
| **多语言** | ✅ | 中文/英文，全局国际化 |
| **主题切换** | ✅ | 浅色/深色/跟随系统 |

> 🔒 = Windows 专属功能，Ubuntu 版界面中标记为 "Windows Only" 并灰色禁用

---

## 三、界面布局

与 Windows 版完全一致的固定左侧导航栏布局：

```
┌──────────────────────────────────────────────────────┐
│  AutoWin Studio              [中文▼] [🌙] [菜单栏]    │
├──────────┬───────────────────────────────────────────┤
│          │                                           │
│ 🏠 首页   │           右侧工作区                      │
│          │         （按功能独立滚动）                  │
│ 🔧 Test  │                                           │
│   Tools  │                                           │
│          │                                           │
│ 🌐 Net   │                                           │
│   Tools  │                                           │
│          │                                           │
│ ⚙️ Opst  │                                           │
│   Tools  │                                           │
│          │                                           │
│ 📋 日志   │                                           │
│          │                                           │
│ 📊 监控   │                                           │
│          │                                           │
│ ──────── │                                           │
│ [状态卡]  │  空闲 / 就绪 / 就绪                       │
└──────────┴───────────────────────────────────────────┘
```

- 左侧菜单宽度固定为 `280px`
- 菜单顺序：首页 → TestTools → NetTools → OpstTools → 日志 → 监控平台
- TestTools 中工作台/拾取/录制显示"Windows Only"标记
- NetTools 和 OpstTools 完整可用

---

## 四、激活与密钥管理

### 密钥生成

在代码开发环境中执行：

```bash
# 一年有效期密钥
npm run license:generate -- --plan PRO --days 365

# 指定到期日
npm run license:generate -- --plan PRO --expires 2027-12-31

# 永久密钥
npm run license:generate -- --plan PRO --permanent
```

生产环境建议设置固定签名密钥：

```bash
export AUTOWIN_LICENSE_SECRET="your-production-secret"
npm run license:generate -- --plan PRO --days 365
```

开发测试用快速密钥：`AUTOWIN-STUDIO-PRO-2026`

### 激活流程

1. 打开 AutoWin Studio（AppImage 或 deb 安装）
2. 进入 `帮助 → 注册密钥`
3. 输入密钥并点击「激活」
4. 激成功后解锁可用功能（跨平台工具）

### 授权面板信息

激活后授权面板展示：当前密钥掩码、授权类型、到期时间、剩余天数。永久密钥显示"永久"。支持更换激活和移除授权。

---

## 五、各功能模块详解

### 5.1 TestTools — 自动化测试工具集（部分可用）

#### 5.1.1 工作台 / 拾取 / 录制 — Windows Only ⚠️

这三个功能依赖 Windows UI Automation (UIA) / Win32 API，在 Linux 上不可用：
- 界面入口保留但显示灰色禁用状态
- 鼠标悬停显示提示："此功能需要 Windows 环境"
- 点击后弹出说明弹窗

#### 5.1.2 浏览器调试

多引擎浏览器调试（无 IE）：

```
使用方式:
1. 打开 TestTools → 浏览器调试
2. 输入要访问的 URL
3. 选择浏览器引擎：
   - Chromium（内嵌，推荐）
   - Chrome（外部调用）
   - Firefox（外部调用）
4. 点击「打开」启动浏览器
5. 在内嵌或外部浏览器中进行调试
```

> 注意：Ubuntu 版不支持 IE 外部浏览器调试。

#### 5.1.3 Agent 助手

面向 AI 编码助手的上下文导出，功能与 Windows 版一致。

#### 5.1.4 纯前端工具

JSON 工具箱、SQL 格式化、密码生成器、代码加解密 —— 与 Windows 版功能完全相同，纯浏览器端运行。

---

### 5.2 NetTools — 网络工程工具箱（全部可用）

Ubuntu 版 NetTools 在**本机执行**网络命令，共 18+ 个工具全部可用。

#### 实现差异对比

| 功能 | Windows 实现 | Ubuntu 实现 |
|------|-------------|-----------|
| **Ping** | PowerShell `Test-Connection` | 系统 `ping -c`（SSE 流式输出） |
| **Traceroute** | `tracert` | `traceroute` 或 `tracepath` |
| **网络监控** | PowerShell `Get-NetAdapterStatistics` | 读取 `/proc/net/dev`、`ip route`、`/etc/resolv.conf` |
| **设备发现** | PowerShell `Get-NetIPConfiguration` | `ip route show default` + `/etc/resolv.conf` + ping 探测 |
| **测网速** | 外部测速资源 | 外部测速资源（相同） |
| **IP 归属地** | IP 地理位置库 | IP 地理位置库（相同，离线数据） |
| **其他工具** | 纯前端/离线数据 | 相同 |

#### 各工具使用方式

详见 [USER_MANUAL_WINDOWS.md](./USER_MANUAL_WINDOWS.md) 第五章 5.2 节。所有工具的输入输出格式在两个平台上保持一致。

---

### 5.3 OpstTools — 运维排障工具集（大部分可用）

#### 5.3.1 沙箱日志分析 — 不适用 ❌

Windows 沙箱 `main.log` 格式的日志分析不适用于 Ubuntu 版。该功能入口隐藏或在界面中标明"仅 Windows 版"。

#### 5.3.2 配置文件解密 ✅

与 Windows 版功能一致，支持 XOR/Base64/AES-256-CBC/3DES-CBC/SM4-CBC 自动识别和解密。
- 支持按钮选择文件（GTK 文件对话框）
- 支持拖拽上传
- 结果可复制/保存

#### 5.3.3 Linux 常见命令库 ✅

专为 Linux 环境优化的命令参考库：

```
分类: 文件管理 / 进程管理 / 网络 / 磁盘 / 用户权限 / 
      包管理(apt) / 系统 / Shell / 开发工具

每条命令包含:
- 命令说明
- 常用参数解释
- 示例命令
- Ubuntu/Debian apt 安装命令（重点）

交互功能:
- 顶部搜索框
- 右侧首字母快速跳转
- 分页浏览
- 详情展开
```

> 注意：Ubuntu 版主要展示 apt 安装命令，yum 命令仍保留供参考。

#### 5.3.4 Helm Chart 生成器 ✅

完整功能，支持调用本机 `helm` 命令进行 lint/template/package 校验：

```bash
# 确认 helm 已安装
helm version

# 如未安装：
sudo snap install helm --classic
# 或
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

Helm Chart 生成器的表单配置、YAML 导入、多环境 values、模板变量化等功能与 Windows 版完全一致。

---

### 5.4 监控平台

Ubuntu 系统性能图形化监控，与 Web Server 版功能一致：

| 监控项 | 数据来源 | 展示内容 |
|--------|----------|----------|
| **CPU 使用率** | `/proc/stat` 采样计算 | 百分比、核心数、型号、系统负载 |
| **内存使用率** | `/proc/meminfo` | 总量/已用/buffers/cache 明细 |
| **磁盘使用率** | `df -h` | 各挂载点的容量和占用百分比 |
| **服务状态** | `systemctl is-active` | nginx/sshd/docker/docker-compose 等 |
| **Top 进程** | 读取 `/proc/[pid]/` | 按内存排序的资源占用 Top 进程 |
| **系统概览** | 多来源组合 | 主机名/内核版本/架构/运行时间 |
| **环境检查** | 版本检测 | Node.js/Python3/Helm/Traceroute 等 |

- 数据每 **5 秒**自动刷新
- 服务状态检测常见 Linux 服务（nginx、sshd、docker、mysql、postgresql 等）

---

### 5.5 日志系统

#### 日志类型

| 类型 | 存储位置 | 格式 | 说明 |
|------|----------|------|------|
| **主进程日志** | 应用目录/main.log | 纯文本 | Electron 主进程、IPC通信 |
| **运行时日志** | 应用目录/runtime.log | 纯文本 | 运行时异常堆栈 |

#### 日志界面功能

- **双 Tab 切换**：服务日志 / 访问日志（如启用 Web Server）
- **关键字过滤**：实时搜索日志内容
- **复制/清空/导出**：与 Windows 版一致

---

## 六、打包指南

### 推荐方式：可视化打包工具（⭐ 含环境自动检测）

```bash
npm run packagerGUI
```

启动后工具会**自动检测当前环境为 Ubuntu 桌面版**：

```
Step 1 - 环境自动检测
  ├─ 检测操作系统（Linux / Ubuntu Desktop）
  ├─ 检测 Node.js >= 18.x
  ├─ 检测 npm、Git 版本
  ├─ 检测 electron-builder 是否已安装
  ├─ 检测 dpkg-deb（可选，用于 .deb 包）
  ├─ 检测 desktop-file-validate（可选，用于 .desktop 文件）
  ├─ 检测源码完整性
  └─ 显示检测结果面板

Step 2 - 选择目标平台
  ├─ ✅ Ubuntu 桌面版 AppImage/deb（绿色=可打）
  └─ ✅ Web Server tar.gz（绿色=可打）

Step 3 - 处理依赖问题（如有缺失）
  ├─ 方式 A：点击「🔧 一键修复」→ 自动安装
  └─ 方式 B：手动安装后点「🔄 重新检测」

Step 4 - 配置打包参数
  ├─ 产品名称、AppID、版本号
  ├─ 源分支选择
  ├─ 图标文件（.png 推荐，.ico 也支持）
  ├─ 输出目录
  └─ 产物类型（AppImage / deb / 两者都要）

Step 5 - 开始打包
  └─ 实时显示进度和日志
```

### 环境检测详情

| 检测项 | 必需 | 可自动修复 | 说明 |
|--------|:----:|:----------:|------|
| Node.js >= 18 | ✅ | ❌ | 需通过 nvm 或包管理器安装 |
| npm | ✅ | ❌ | 随 Node.js 安装 |
| Git | ✅ | ✅ | `sudo apt-get install -y git` |
| electron-builder | ✅ | ✅ | `npm install electron-builder --save-dev` |
| dpkg-deb | ⚪ 可选 | ✅ | `sudo apt-get install -y dpkg-dev` |
| desktop-file-validate | ⚪ 可选 | ✅ | `sudo apt-get install -y desktop-file-utils` |
| Python3 | ⚪ 可选 | ✅ | `sudo apt-get install -y python3 python3-pip` |
| 源码完整性 | ✅ | ❌ | 检查 src/server/server.js 等关键文件存在 |

### GUI 打包工具功能

与 Windows 版基本一致，区别在于：

| 参数 | Windows 版 | Ubuntu 版 |
|------|-----------|----------|
| 目标平台选项 | Windows / Web | Linux(Ubuntu) / Web |
| 图标格式 | `.ico` 推荐 | `.png` 推荐 |
| 产物类型 | setup.exe / portable.exe | AppImage / deb |
| Python 运行时 | 内置 Python 3.12 | 使用系统 Python3 |

### 命令行打包

```bash
# 标准打包（生成 AppImage + deb）
npm run dist:linux

# 或指定平台
npm run dist -- --platform linux --targets AppImage,deb
```

产物输出到 `release/` 目录：

```
release/
├── AutoWin Studio-{version}-linux-x64.AppImage   # 便携版（可直接运行）
└── autowin-studio_{version}_amd64.deb            # Debian 安装包
```

### 国内加速镜像

如果 GitHub 下载较慢：

```bash
export ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
export ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
npm run dist:linux
```

---

## 七、环境准备

### 首次安装系统依赖

```bash
sudo apt update
sudo apt install -y git curl wget ca-certificates build-essential \
  python3 python3-pip python3-venv \
  iputils-ping dnsutils traceroute net-tools iproute2 \
  libgtk-3-0 libnotify4 libnss3 libxss1 libxtst6 xdg-utils \
  fakeroot dpkg rpm desktop-file-utils
```

### Chrome/Firefox（用于外部浏览器调试）

```bash
# Google Chrome
wget -q -O /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo dpkg -i /tmp/chrome.deb
sudo apt-get install -f -y

# 或 Firefox（通常已预装）
sudo apt install -y firefox
```

### Helm（用于 Helm Chart 本机校验）

```bash
# 方式1: Snap
sudo snap install helm --classic

# 方式2: 官方脚本
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# 验证
helm version
```

---

## 八、开发模式

```bash
# 安装 Node.js 依赖
npm install --include=dev

# 启动开发模式
npm run dev
```

如果 Electron 提示 `chrome-sandbox` 权限问题：

```bash
sudo chown root:root node_modules/electron/dist/chrome-sandbox
sudo chmod 4755 node_modules/electron/dist/chrome-sandbox
```

---

## 九、主题与国际化

与 Windows 版一致：
- **浅色/深色/跟随系统**三种主题
- **中文/英文**双语，切换后自动刷新页面
- 所有界面元素已国际化

---

## 十、技术实现差异

| 功能领域 | Windows 实现 | Ubuntu 实现 |
|---------|-------------|-----------|
| **Ping** | PowerShell `Test-Connection` | 系统 `ping -c`（SSE 流式） |
| **DNS 解析** | PowerShell `Resolve-DnsName` | 系统 `dig` 或 `nslookup` |
| **Traceroute** | `tracert` | `traceroute` 或 `tracepath` |
| **网络接口信息** | `Get-NetAdapterStatistics` | 读取 `/proc/net/dev` |
| **路由/网关** | `Get-NetRoute` | `ip route show default` |
| **DNS 配置** | `Get-DnsClientServerAddress` | `/etc/resolv.conf` |
| **设备发现** | ARP + DNS 结合 | ping 探测 + `/etc/resolv.conf` |
| **进程列表** | `Get-Process` | 读取 `/proc/[pid]/status` |
| **服务状态** | `Get-Service` | `systemctl is-active` |
| **磁盘信息** | `Get-WmiObject Win32_LogicalDisk` | `df -h` |
| **内存信息** | `GlobalMemoryStatusEx` | `/proc/meminfo` |
| **CPU 信息** | `Get-WmiObject Win32_Processor` | `/proc/cpuinfo` + `/proc/stat` |
| **Python 运行时** | 内置 Python 3.12 | 使用系统 Python3 |
| **浏览器调试** | Chromium + IE/Chrome/Firefox | Chromium + Chrome/Firefox（无 IE） |
| **文件对话框** | Windows 原生 | GTK 文件对话框 |
| **沙箱日志** | Windows main.log 解析 | 不适用 |
