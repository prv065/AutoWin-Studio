# AutoWin Studio — Web 服务端版用户手册

## 一、产品介绍

AutoWin Studio Web 服务端版部署在 Linux 服务器上，用户通过**浏览器访问**使用。该版本适用于团队共享网络诊断、运维工具、配置解密、Helm 生成、日志查看和服务器监控。**不含 Windows 桌面自动化能力**。

### 核心能力矩阵

| 功能模块 | Web 服务端版 | 说明 |
|---------|:------------:|------|
| **桌面自动化工作台** | ❌ | 依赖 Electron 桌面环境 |
| **元素拾取器** | ❌ | 同上 |
| **录制回放** | ❌ | 同上 |
| **浏览器调试** | ❌ | 无内嵌浏览器（可外部打开） |
| **NetTools 全套** | ✅ | Ping/DNS/端口扫描/Traceroute/测速/监控等 18+ 工具 |
| **OpstTools 全套** | ✅ | 配置解密/Linux命令库/Helm Chart |
| **TestTools 纯前端** | ✅ | JSON/SQL/密码/代码加解密/Agent助手等 |
| **服务器监控** | ✅ | CPU/内存/磁盘/服务状态/Top进程，5秒刷新 |
| **日志系统** | ✅ | 双Tab(服务+访问)/IP追踪/过滤/导出/清空 |
| **多语言切换** | ✅ | 中文/英文，切换后自动刷新页面 |
| **主题切换** | ✅ | 浅色/深色/跟随系统 |

### 适用场景

- 团队共享网络诊断工具（无需每人安装）
- 运维人员远程排障
- 配置文件在线解密
- Helm Chart 在线生成
- 服务器性能实时监控
- 访问日志审计与分析

---

## 二、版本说明

| 属性 | 值 |
|------|-----|
| 运行形态 | Node.js + Express 服务端，浏览器访问 |
| 目标平台 | Ubuntu 22.04+ / Debian 12+ / CentOS 9+（服务器） |
| 默认服务端口 | `8680`（单一端口，Nginx 可选） |
| 激活策略 | **服务端全局激活**（一次激活，全员可用） |
| 打包产物 | `autowin-studio-server-{version}-linux-x64.tar.gz` |
| 推荐打包方式 | 可视化打包工具（含环境自动检测） |

### 运行环境要求（服务器）

| 要求 | 版本/条件 |
|------|----------|
| 操作系统 | Ubuntu 22.04+ / Debian 12+ / CentOS 9+ |
| Node.js | >= 18.x（推荐 20 LTS） |
| npm | 随 Node.js 安装 |
| systemd | 系统自带 |
| 内存 | >= 512 MB |
| 磁盘空间 | >= 200 MB（不含日志） |

### 功能详细对比表

| 功能子项 | Web 服务端版 | 说明 |
|---------|:------------:|------|
| **TestTools - 工作台** | ❌ | 需要桌面窗口交互 |
| **TestTools - 拾取元素** | ❌ | 同上 |
| **TestTools - 录制** | ❌ | 同上 |
| **TestTools - 浏览器调试** | ❌ | 无内嵌 Chromium（可调用外部浏览器） |
| **TestTools - Agent 助手** | ✅ | 导出 Claude Code 等 Agent 的提示词 |
| **TestTools - JSON 工具箱** | ✅ | 格式化/压缩/转换/比对/XML/CSV/Go/C# |
| **TestTools - SQL 格式化** | ✅ | 美化/压缩/关键字大写 |
| **TestTools - 密码生成器** | ✅ | 安全随机密码，自定义规则 |
| **TestTools - 代码加解密** | ✅ | Base64/URL/Hex/XOR/AES-SHA256 |
| **NetTools - Ping** | ✅ | 服务器到目标的连通性（SSE 流式输出） |
| **NetTools - DNS** | ✅ | 服务器使用系统 DNS 或指定 DNS 解析 |
| **NetTools - 端口扫描** | ✅ | 服务器扫描目标主机端口 |
| **NetTools - Traceroute** | ✅ | 服务器执行 traceroute/tracepath |
| **NetTools - MAC 查询** | ✅ | OUI 厂商数据库 |
| **NetTools - 子网划分** | ✅ | CIDR 自动计算和分配 |
| **NetTools - IP 子网计算器** | ✅ | 网络/广播/可用地址/掩码计算 |
| **NetTools - IP 计算器** | ✅ | 十进制/十六进制/二进制换算 |
| **NetTools - 配置生成器** | ✅ | Cisco/华为/H3C 模板 |
| **NetTools - 网络监控** | ✅ | 服务器网卡和流量信息 |
| **NetTools - 测网速** | ✅ | 服务器网络出口测速 |
| **NetTools - IP 归属地** | ✅ | 国家/省份/城市/时区/经纬度 |
| **NetTools - RFC 文档库** | ✅ | 15 个常用 RFC 快速参考 |
| **NetTools - HTTP 状态码** | ✅ | 完整参考手册 |
| **NetTools - 正则表达式测试** | ✅ | 实时匹配和常用模板 |
| **NetTools - 常用端口列表** | ✅ | 36 个端口速查 |
| **Opstools - 沙箱日志分析** | ❌ | Windows 沙箱格式不适用 |
| **Opstools - 配置文件解密** | ✅ | 浏览器上传文件，服务端解析 |
| **Opstools - Linux 命令库** | ✅ | 分类搜索/apt安装命令 |
| **Opstools - Helm Chart 生成器** | ✅ | 表单配置/YAML导入/服务端 helm 命令 |
| **监控平台** | ✅ | CPU/内存/磁盘/服务(nginx/sshd/docker)/进程 |
| **日志系统** | ✅ | 双Tab(服务+访问)/IP追踪/多维过滤/导出/清空 |
| **多语言** | ✅ | 中文/英文，全局国际化 |
| **主题切换** | ✅ | 浅色/深色/跟随系统 |

> ⚠️ NetTools 所有命令在**服务器侧执行**，测试的是从服务器到目标网络的连通性。

---

## 三、技术架构

Web 版采用 **API Bridge 模式**，核心组件：

```
┌─────────────────────────────────────────────────────┐
│                   用户浏览器                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │ index.html│  │renderer.js│  │ web-bridge.js    │   │
│  │ (UI界面)  │  │ (业务逻辑)│  │ (API桥接层)       │   │
│  └────┬─────┘  └────┬─────┘  └───────┬──────────┘   │
│       │              │                │               │
│       └──────────────┴────────────────┘               │
│                      │ fetch / SSE                    │
├──────────────────────┼────────────────────────────────┤
                      ▼                         │
│  ┌──────────────────────────────────────────────┐    │
│  │           Node.js + Express Server            │    │
│  │  ┌────────────┐  ┌──────────┐  ┌──────────┐ │    │
│  │  │ server.js  │  │ routes/  │  │ 静态文件  │ │    │
│  │  │ (主入口)   │  │ api.js   │  │ 服务      │ │    │
│  │  │            │  │ auth.js  │  │          │ │    │
│  │  │            │  │monitoring│  │          │ │    │
│  │  │            │  │ packager │  │          │ │    │
│  │  └────────────┘  └──────────┘  └──────────┘ │    │
│  └──────────────────────────────────────────────┘    │
│                                                      │
│  数据来源:                                            │
│  ├── /proc/* (CPU/内存/进程)                          │
│  ├── os 模块 (系统信息)                                │
│  ├── system commands (ping/dns/traceroute等)         │
│  ├── settings.json (配置/授权)                        │
│  └── logs/server.log / logs/access.log (日志)        │
└─────────────────────────────────────────────────────┘
```

### 核心文件说明

| 文件 | 职责 |
|------|------|
| `src/server/server.js` | Express 主入口，静态文件 + REST API + 中间件 |
| `src/server/web-bridge.js` | 浏览器端 API 桥接，提供 `window.desktopAutopilot` 接口（内部用 HTTP fetch/SSE 实现） |
| `src/server/routes/api.js` | 通用 API：设置、日志、诊断 |
| `src/server/routes/auth.js` | Token 认证、许可证激活/移除/验证 |
| `src/server/routes/monitoring.js` | 服务器监控数据采集（CPU/内存/磁盘/服务/进程） |
| `deploy/install.sh` | 一键安装脚本（含环境检测） |
| `build/WebPackager.js` | tar.gz 打包模块 |

### 关键设计决策

1. **web-bridge.js 兼容层**：使 `renderer.js` 和 `nettools.js` 几乎不需要改动即可在 Web 端运行
2. **SSE 流式输出**：Ping 等长时间运行的任务使用 Server-Sent Events 实时推送结果
3. **文件上传替代对话框**：配置解密、Helm YAML 导入通过浏览器 `<input type="file">` 和拖拽实现
4. **全局授权模式**：一次激活，所有访问者可用

---

## 四、部署安装

### 快速部署（3 步）

```bash
# 1. 上传并解压
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*

# 2. 执行安装
sudo bash deploy/install.sh

# 3. 打开浏览器访问
# http://<服务器IP>:8680/
```

### 安装脚本流程

```
Step 1/6 - 基础环境检测   → Node.js/npm/systemd/内存/磁盘
Step 2/6 - 安装配置        → 交互式输入（回车使用默认值）
Step 3/6 - 创建用户与目录  → autowin-server 用户和数据目录
Step 4/6 - 同步文件 & 安装依赖 → 复制文件 + npm install
Step 5/6 - 配置服务        → systemd + Nginx（可选）
Step 6/6 - 启动服务 & 验证 → 启动并确认运行正常
```

### 默认参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| 安装目录 | `/opt/autowin-server` | 程序文件存放位置 |
| 数据目录 | `/var/lib/autowin-server` | 日志、配置、数据 |
| 运行用户 | `autowin-server` | 系统用户名 |
| 服务端口 | `8680` | Node.js 监听端口 |
| Nginx | **默认不安装** | 可选反向代理 |

### 访问地址

```text
本机:   http://127.0.0.1:8680/
外部:   http://<服务器IP>:8680/
```

> **注意**：默认不再强制安装 Nginx。如需域名/HTTPS，安装时可选择启用 Nginx 反向代理。

### 详细部署文档

完整的部署说明（含环境变量安装、Nginx 配置、HTTPS、常见问题）见：
📄 [SERVER_DEPLOYMENT.md](./SERVER_DEPLOYMENT.md)

---

## 五、激活与密钥管理

### 密钥生成（在代码开发环境执行）

```bash
# 一年有效期密钥
npm run license:generate -- --plan PRO --days 365

# 指定到期日
npm run license:generate -- --plan PRO --expires 2027-12-31

# 永久密钥
npm run license:generate -- --plan PRO --permanent
```

生产环境建议固定签名：

```bash
export AUTOWIN_LICENSE_SECRET="your-production-secret"
npm run license:generate -- --plan PRO --days 365
```

开发测试用快速密钥：`AUTOWIN-STUDIO-PRO-2026`

### Web 服务端激活流程

```
1. 浏览器打开 Web 地址: http://<server-ip>:8680/
2. 首次访问显示未激活状态
3. 进入「帮助 → 注册密钥」或「设置 → 许可证」
4. 输入生成的许可证密钥
5. 点击「激活」
6. 激活成功！信息保存到服务端:
   → /var/lib/autowin-server/settings.json
7. 之后所有访问该服务的终端均可使用（无需重复激活）
```

### 激活策略详解

| 特性 | 说明 |
|------|------|
| 存储位置 | `/var/lib/autowin-server/settings.json`（服务端） |
| 生效范围 | **全局**：一次激活，所有访问者可用 |
| Token 机制 | 激活后生成 Token，保存在服务端 + 浏览器 Cookie |
| 自动验证 | 后续请求自动携带 Cookie 验证，无需重复输入 |
| 新浏览器 | 如果 Cookie 不存在或不匹配，需重新在界面中激活 |
| 移除授权 | 在「设置 → 许可证」中点击「移除」→ 所有终端回到未激活状态 |
| 到期检查 | 每次启动和定期检查到期时间，过期则禁用功能 |

### 许可证类型

| 类型 | 示例 | 效果 |
|------|------|------|
| PRO（限时） | `--days 365` | 365 天后过期 |
| PRO（指定日期） | `--expires 2027-12-31` | 指定日期过期 |
| PRO（永久） | `--permanent` | 永不过期 |

---

## 六、各功能模块详解

### 6.1 TestTools — 纯前端工具集（部分可用）

Web 版不支持访问用户本机窗口，因此工作台、拾取、录制不可用。

#### 可用功能

| 功能 | 使用方式 |
|------|----------|
| **Agent 助手** | 选择场景 → 生成提示词 → 复制给 AI 编码助手 |
| **JSON 工具箱** | 格式化/压缩/转换/比对/XML/CSV/Go/C# |
| **SQL 格式化** | SQL 美化/压缩，关键字大写 |
| **密码生成器** | 自定义长度/数量/字符类型/排除相似字符 |
| **代码加解密** | Base64/URL/Hex/XOR/AES-SHA256 |

#### 不可用功能

| 功能 | 原因 |
|------|------|
| 工作台 | 需要桌面窗口枚举和 UI Automation |
| 拾取元素 | 同上 |
| 录制 | 同上 |
| 浏览器调试 | 无内嵌 Chromium（可在"外部浏览器调试"中填 URL 后用系统浏览器打开） |

---

### 6.2 NetTools — 网络工程工具箱（全部可用）

⚠️ **重要**：Web 版 NetTools 的所有网络命令都在**服务器侧执行**，反映的是从服务器到目标网络的连通性。

#### 各工具使用方式

详见 [USER_MANUAL_WINDOWS.md](./USER_MANUAL_WINDOWS.md) 第五章 5.2 节。输入输出格式一致，区别在于执行位置：

| 工具 | 执行位置 | 说明 |
|------|----------|------|
| **Ping** | 服务器 | 测试从服务器到目标的 ICMP 连通性 |
| **DNS** | 服务器 | 使用服务器配置的 DNS 解析 |
| **端口扫描** | 服务器 | 从服务器发起 TCP 连接探测 |
| **Traceroute** | 服务器 | 从服务器追踪到目标的路由路径 |
| **测网速** | 服务器 | 测试服务器网络的出口带宽 |
| **网络监控** | 服务器 | 显示服务器的网卡流量信息 |
| **IP 归属地** | 浏览器端 | 离线数据库查询（不涉及服务器） |
| **纯计算工具** | 浏览器端 | 子网/IP计算/RFC/HTTP状态码/正则等（离线） |

#### 文件上传相关

Web 版中涉及文件操作的功能通过浏览器文件选择和上传实现：

- **拖拽上传**：支持将文件拖拽到上传区域
- **按钮上传**：点击按钮选择文件
- **Helm YAML 导入**：上传 `.yaml` / `.yml` 文件

---

### 6.3 OpstTools — 运维排障工具集

#### 6.3.1 配置文件解密

```
使用方式:
1. 点击「选择文件」或拖拽加密的配置文件到上传区域
2. 文件上传到服务端进行解析
3. 工具自动尝试识别加密算法（XOR/Base64/AES/3DES/SM4）
4. 如需密钥，在界面输入
5. 显示解密结果，支持复制/保存
```

支持的算法：XOR、Base64、AES-256-CBC、3DES-CBC、SM4-CBC

#### 6.3.2 Linux 常见命令库

完整功能，按类别组织，支持搜索、分页、详情展开。
每条命令包含说明、参数、示例、apt/yum 安装命令。

#### 6.3.3 Helm Chart 生成器

```
基础功能（浏览器端完成）:
1. 表单填写应用基本信息
2. 配置镜像仓库和标签
3. 定义 Deployment/Service/Ingress/ConfigMap/Secret/HPA
4. 实时预览生成的 Chart 结构和 YAML 内容
5. 导入已有 Kubernetes YAML 自动提取字段
6. 多环境 values 文件（dev/test/prod）
7. 模板变量化档位

高级功能（需要服务端安装 helm）:
- 调用服务端 helm lint 校验 Chart
- 调用服务端 helm template 渲染模板
- 调用服务端 helm package 打包
```

> 如需使用 Helm 本机校验/打包功能，需要在服务器上安装 Helm CLI。

---

### 6.4 监控平台

Web 版的监控平台展示**服务器自身**的系统性能指标：

| 监控项 | 数据来源 | 展示内容 |
|--------|----------|----------|
| **CPU 使用率** | `/proc/stat` 采样 | 百分比、核心数、型号、负载 |
| **内存使用率** | `/proc/meminfo` | 总量/已用/buffers/cache 明细 |
| **磁盘使用率** | `df -h` | 各挂载点容量和占用% |
| **服务状态** | `systemctl is-active` | nginx/sshd/docker/mysql/postgresql 等 |
| **Top 进程** | `/proc/[pid]/status` | 按内存排序的 Top 进程列表 |
| **系统概览** | 组合 | 主机名/内核版本/架构/运行时间 |
| **环境检查** | 版本检测 | Node.js/npm/Git/Python3/Helm 等 |

- 数据每 **5 秒**自动刷新
- 服务状态检测常见 Linux 服务（nginx、sshd、docker、mysql、postgresql 等）
- 与 [USER_MANUAL_UBUNTU.md](./USER_MANUAL_UBUNTU.md) 第五章 5.4 节的监控平台功能完全一致

---

### 6.5 日志系统（增强版 ⭐）

Web 版拥有最完善的日志系统，包括**访问日志审计**功能。

#### 日志类型与路径

| 日志类型 | 路径 | 格式 | 说明 |
|---------|------|------|------|
| **应用日志** | `/var/lib/autowin-server/logs/server.log` | 纯文本 | Express 启动/API调用/错误 |
| **访问日志** | `/var/lib/autowin-server/logs/access.log` | JSON（每行一条） | HTTP 请求详情，含 IP/操作/耗时 |

#### 访问日志格式（JSON）

每条记录包含完整的请求信息：

```json
{
  "ts": "2026-05-14T10:30:45.123Z",
  "ip": "192.168.1.100",
  "method": "POST",
  "path": "/api/license",
  "query": "{}",
  "statusCode": 200,
  "durationMs": 15,
  "userAgent": "Mozilla/5.0 ...",
  "referer": "http://192.168.1.50:8680/",
  "body": "{\"key\":\"***REDACTED***\"}"
}
```

> **安全处理**：密码、token、secret 等敏感字段自动脱敏为 `***REDACTED***

#### 日志轮转

访问日志超过 **50MB** 自动备份，保留最近 **5** 个历史文件：
```
/var/lib/autowin-server/logs/
├── access.log              # 当前活跃日志
├── access.log.2026-05-14T10-30-00Z.log  # 历史备份
└── server.log              # 应用日志
```

#### Web 界面日志查看功能

```
┌─────────────────────────────────────────────────────┐
│ 诊断日志                                             │
│ [服务日志] [访问日志] [过滤关键字...]                  │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 时间                      | IP地址         | 方法│ │
│ │ 2026-05-14 18:30:45 | 192.168.1.100 | POST │ │
│ │ 2026-05-14 18:30:44 | 192.168.1.101 | GET  │ │
│ └─────────────────────────────────────────────────┘ │
│ 150 条记录 (显示 100 条)                             │
│ [刷新] [复制] [清空] [导出 .log]                     │
└─────────────────────────────────────────────────────┘
```

**服务日志 Tab**：
- 关键字过滤
- 刷新 / 复制 / 清空 / 导出为 `.log` 文件下载

**访问日志 Tab**（Web 独有）：
- **关键字过滤**：搜索任意字段内容
- **IP 地址过滤**：只显示某 IP 的请求记录
- **HTTP 方法过滤**：GET / POST / PUT / DELETE
- **状态码过滤**：200 / 404 / 500 等
- **复制 / 清空 / 导出**

#### API 接口（程序化访问日志）

```bash
# 获取服务日志
curl http://127.0.0.1:8680/api/logs?type=server&lines=100

# 获取访问日志
curl http://127.0.0.1:8680/api/logs/access?lines=50

# 按条件过滤访问日志
curl "http://127.0.0.1:8680/api/logs/access?lines=100&filterIp=192.168.1.100&filterMethod=POST"

# 清空日志
curl -X POST http://127.0.0.1:8680/api/logs/clear?type=access
```

---

## 七、打包指南

### 推荐方式：可视化打包工具（⭐ 含环境自动检测）

```bash
npm run packagerGUI
```

启动后在 GUI 中选择 **`Web Server (tar.gz)`** 平台：

```
Step 1 - 环境自动检测
  ├─ 检测操作系统（任意平台均可打 Web 包）
  ├─ 检测 Node.js >= 18.x
  ├─ 检测 npm、Git 版本
  ├─ 检查 express 依赖是否已安装
  ├─ 检查源码完整性（server.js/index.html 等）
  └─ 显示检测结果面板

Step 2 - 选择目标平台
  ├─ （Windows 环境）✅ Windows 安装包/便携包
  ├─ （Ubuntu 环境）✅ Ubuntu 桌面版 AppImage/deb
  └─ ✅ Web Server tar.gz ← 选择这个

Step 3 - 处理依赖问题（如有缺失）
  ├─ 方式 A：点击「🔧 一键修复」→ 自动安装 express 等
  └─ 方式 B：手动 npm install 后点「🔄 重新检测」

Step 4 - 配置打包参数
  ├─ 产品名称、AppID、版本号
  ├─ 源分支选择
  ├─ 输出目录
  └─ 开始打包

Step 5 - 产物
  └─ autowin-studio-server-{version}-linux-x64.tar.gz
```

### Web 包环境检测详情

| 检测项 | 必需 | 可自动修复 | 说明 |
|--------|:----:|:----------:|------|
| Node.js >= 18 | ✅ | ❌ | 需手动安装 |
| npm | ✅ | ❌ | 随 Node.js 安装 |
| Git | ✅ | ✅ (Linux) | `sudo apt-get install -y git` |
| express 依赖 | ✅ | ✅ | `npm install express cors cookie-parser multer --save` |
| tar 命令 | ✅ | ✅ (Linux) | `sudo apt-get install -y tar` |
| 源码完整性 | ✅ | ❌ | 检查 src/server/server.js, src/renderer/index.html 等 |

> **跨平台特性**：Web 包可以在 **Windows、Linux、macOS** 任何平台上打包！

### 命令行打包

```bash
# 标准 Web 包打包
npm run dist:web
```

产物输出到 `release/` 目录：

```
release/
└── autowin-studio-server-{version}-linux-x64.tar.gz
```

### Web 页面不提供打包功能

⚠️ **重要安全设计**：Web 服务端运行时**不暴露打包 API** (`/api/packager`)，也不在 Web UI 中提供打包入口。这是为了防止未授权用户通过 Web 界面生成包含源码的部署包。

生成 Web 部署包**必须**在代码开发环境中执行。

---

## 八、服务管理

### systemd 服务命令

```bash
# 查看状态
systemctl status autowin-server.service --no-pager

# 启动 / 停止 / 重启
systemctl start autowin-server.service
systemctl stop autowin-server.service
systemctl restart autowin-server.service

# 开机自启 / 取消
systemctl enable autowin-server.service
systemctl disable autowin-server.service
```

### 日志查看

```bash
# 实时跟踪 systemd 日志（进程级）
journalctl -u autowin-server.service -f --no-pager

# 最近 100 行
journalctl -u autowin-server.service -n 100 --no-pager

# 应用日志（业务级）
tail -f /var/lib/autowin-server/logs/server.log

# 访问日志（JSON 格式，含 IP 追踪）
tail -f /var/lib/autowin-server/logs/access.log

# 搜索某 IP 的访问记录
grep '"ip":"192.168.1.100"' /var/lib/autowin-server/logs/access.log
```

### 更新部署

```bash
# 备份当前数据（可选）
cp /var/lib/autowin-server/settings.json /tmp/settings-backup.json

# 解压新版本并重新安装（保留 settings.json）
tar -xzf autowin-studio-server-<new-version>-linux-x64.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

### 卸载

```bash
sudo bash deploy/uninstall.sh
```

卸载会停止/删除 systemd 服务，**保留数据目录**供手动清理。

---

## 九、浏览器兼容性

| 浏览器 | 支持版本 | 备注 |
|--------|----------|------|
| Google Chrome | 90+ | ✅ 推荐 |
| Mozilla Firefox | 90+ | ✅ 支持 |
| Microsoft Edge | 90+ | ✅ 基于 Chromium |
| Safari | 15+ | ⚠️ 基本支持，未充分测试 |
| IE | 任意版本 | ❌ 不支持 |

推荐使用 Chrome 或 Firefox 访问。

---

## 十、常见问题

### Q1: 外部无法访问 8680 端口？

```bash
# 检查防火墙
sudo ufw allow 8680/tcp
sudo iptables -I INPUT -p tcp --dport 8680 -j ACCEPT

# 检查云服务器安全组
# 确保云控制台中放行了 TCP 8680 端口
```

### Q2: 如何修改端口？

```bash
# 方式1：重装指定新端口
sudo SERVICE_PORT=9090 bash deploy/install.sh

# 方式2：手动修改后重启
sudo sed -i 's/AUTOWIN_PORT=.*/AUTOWIN_PORT=9090/' \
  /etc/systemd/system/autowin-server.service
sudo systemctl daemon-reload
sudo systemctl restart autowin-server.service
```

### Q3: 如何配置 HTTPS？

```bash
# 1. 安装时启用 Nginx
sudo INSTALL_NGINX=1 PUBLIC_PORT=443 bash deploy/install.sh

# 2. 申请 SSL 证书
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Q4: 访问日志太大怎么办？

超过 50MB 自动轮转。也可手动清理：

```bash
# 清空访问日志（不影响服务运行）
> /var/lib/autowin-server/logs/access.log

# 清空服务日志
> /var/lib/autowin-server/logs/server.log

# 或在 Web 界面的日志页面点击「清空」按钮
```

### Q5: 换电脑后需要重新激活吗？

不需要。Web 版是**服务端全局激活**，只要服务端已激活且未过期，任何设备/浏览器访问都可直接使用。

### Q6: NetTools 测试的结果为什么不是我本机的？

Web 版的网络工具在**服务器上执行**，所以 Ping/DNS/端口扫描等结果反映的是服务器到目标的网络状况，不是你本地电脑的。

### Q7: 可以多人同时使用吗？

可以。Web 版天然支持**多用户并发访问**，共享同一个激活状态和配置。访问日志会分别记录每个用户的 IP 和操作。

---

## 十一、三平台功能对比总表

| 功能 | Windows 桌面版 | Ubuntu 桌面版 | Web 服务端版 |
|------|:-------------:|:------------:|:-----------:|
| **运行形态** | Electron 桌面 | Electron 桌面 | Browser/Server |
| **自动化工作台** | ✅ | ❌ | ❌ |
| **元素拾取** | ✅ | ❌ | ❌ |
| **录制回放** | ✅ | ❌ | ❌ |
| **浏览器调试(内嵌)** | ✅ (4引擎) | ✅ (3引擎) | ❌ |
| **NetTools 全部** | ✅ (本机) | ✅ (本机) | ✅ (服务器) |
| **Opstools 全部** | ✅ | 大部分 ✅ | 大部分 ✅ |
| **沙箱日志分析** | ✅ | ❌ | ❌ |
| **服务器监控** | ✅ (Win) | ✅ (Linux) | ✅ (Linux) |
| **访问日志(IP追踪)** | 有 | 有 | **增强版** |
| **多用户并发** | 单机 | 单机 | **✅ 天然支持** |
| **远程访问** | ❌ | ❌ | **✅ 浏览器即用** |
| **激活策略** | 本机 | 本机 | **全局** |
| **打包产物** | exe/exe | AppImage/deb | tar.gz |
