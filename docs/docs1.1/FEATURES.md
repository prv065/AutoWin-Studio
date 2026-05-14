# 功能清单

## 产品定位

AutoWin Studio 将**桌面自动化测试**、**网络诊断**、**运维排障**、**配置处理**和 **Helm 辅助生成**能力整合到统一工具体系中，提供三种交付形态以满足不同场景需求：

| 形态 | 适用场景 | 核心优势 |
|------|----------|----------|
| **Windows 桌面版** | 桌面自动化测试、RPA | 完整 UI Automation + 网络工具 |
| **Ubuntu 桌面版** | Linux 运维、网络排障 | 跨平台工具 + Linux 原生支持 |
| **Web 服务端版** | 团队共享、远程访问 | 浏览器即用 + 多用户并发 |

---

## TestTools — 自动化测试工具集

### Windows 专属功能

| 功能 | 说明 | 平台可用性 |
|------|------|:---------:|
| **工作台** | 目标窗口选择、UI 元素树读取、操作步骤编排、Python 脚本生成 | Windows Only |
| **元素拾取器** | 独立拾取模式获取控件信息（名称/类型/坐标/定位） | Windows Only |
| **录制回放** | 操作录制（点击/输入/按键）→ 步骤列表 → Python 导出 | Windows Only |

### 跨平台功能

| 功能 | 说明 | 可用性 |
|------|------|:-----:|
| **浏览器调试** | 内嵌 Chromium + 外部浏览器调用（IE 仅 Windows） | Win ✅ / Ubuntu ✅ (3引擎) / Web ❌ |
| **Agent 助手** | 面向 AI 编码助手（Claude Code/Cursor/Copilot）的上下文导出 | 全平台 ✅ |
| **JSON 工具箱** | 格式化/压缩/转义/树视图/比对/XML转换/CSV转换/Go Struct/C# Class | 全平台 ✅ |
| **SQL 格式化** | SQL 美化/压缩/关键字大写（MySQL/PostgreSQL/SQLServer） | 全平台 ✅ |
| **密码生成器** | 安全随机密码，自定义长度/数量/字符类型/排除相似字符 | 全平台 ✅ |
| **代码加解密** | Base64/URL/Hex/XOR/AES-CBC/AES-GCM/SHA-256 | 全平台 ✅ |

---

## NetTools — 网络工程工具箱

共 **18+ 个工具**，全部跨平台可用。

### 网络诊断

| 功能 | 说明 | 执行位置 |
|------|------|----------|
| **Ping** | ICMP 连通性测试，SSE 流式输出实时结果 | 本机 / 服务器 |
| **DNS 查询** | 多记录类型解析（A/AAAA/CNAME/MX/TXT/NS/SOA/PTR），可指定 DNS 服务器 | 本机 / 服务器 |
| **端口扫描** | TCP 端口开放检测（open/closed/filtered），自定义范围或常用端口库 | 本机 / 服务器 |
| **Traceroute** | 路由路径追踪与可视化（tracert/traceroute/tracepath） | 本机 / 服务器 |

### IP 与子网计算

| 功能 | 说明 | 数据来源 |
|------|------|----------|
| **IP 子网计算器** | 网络/广播地址/可用主机数/掩码/通配符自动计算 | 纯算法 |
| **子网划分** | CIDR 自动计算和子网分配方案 | 纯算法 |
| **IP 计算器** | 十进制/十六进制/二进制互转，反向 DNS 解析 | 纯算法 |
| **MAC/OUI 查询** | 输入 MAC 地址查询厂商信息 | 离线数据库 |

### 网络监控与测速

| 功能 | 说明 | 数据来源 |
|------|------|----------|
| **网络监控** | 网卡流量图表、接口状态、设备发现 | PowerShell / `/proc/net/dev` |
| **测网速** | 上传/下载速率测试、运营商检测、公网 IP | 外部测速资源 |
| **IP 归属地** | 国家/省份/城市/时区/经纬度/ISP | IP 地理位置库（离线） |

### 参考文档与辅助工具

| 功能 | 说明 | 数据来源 |
|------|------|----------|
| **配置生成器** | Cisco/Huawei/H3C 设备配置模板 | 模板库 |
| **RFC 文档库** | 15 个常用 RFC 快速参考 | 离线文档 |
| **HTTP 状态码** | 完整状态码分类参考手册 | 离线文档 |
| **正则表达式测试** | 实时匹配测试 + 常用模板库 | 纯前端 |
| **常用端口列表** | 36 个标准服务端口速查表 | 离线数据 |

> ⚠️ **Web 版注意**：所有网络命令在**服务器侧执行**，反映的是从服务器到目标网络的连通性。

---

## OpstTools — 运维排障工具集

### 配置与日志分析

| 功能 | 说明 | 平台可用性 |
|------|------|:---------:|
| **沙箱日志分析** | Windows 沙箱 `main.log` 解析，关键事件时间线展示 | Windows Only |
| **配置文件解密** | 支持拖拽/按钮上传，自动识别算法并解密 | Win ✅ / Ubuntu ✅ / Web ✅ |

支持的加密算法：
- XOR（异或）
- Base64 编解码
- AES-256-CBC（需密钥+IV）
- 3DES-CBC
- SM4-CBC（国密）

### 命令库与生成器

| 功能 | 说明 | 特色功能 |
|------|------|----------|
| **Linux 命令库** | 按类别组织的命令参考（文件管理/进程/网络/磁盘/权限/包管理等） | 分类搜索、首字母跳转、apt/yum 安装命令 |
| **Helm Chart 生成器** | Kubernetes Helm Chart 可视化生成 | 表单配置/YAML导入/多环境values/lint/template/package |

Helm Chart 生成器高级功能：
- 导入已有 Kubernetes YAML 自动提取字段
- 多环境 values 文件（dev/test/prod）
- 模板变量化档位
- 调用本机 `helm` 命令进行 lint/template/package 校验打包

---

## 监控与日志系统

### 服务器监控平台

| 监控项 | Windows 数据源 | Linux/Web 数据源 | 刷新频率 |
|--------|---------------|-----------------|----------|
| **CPU 使用率** | PowerShell 性能计数器 | `/proc/stat` 采样 | 5 秒 |
| **内存使用率** | `GlobalMemoryStatusEx` | `/proc/meminfo` | 5 秒 |
| **磁盘使用率** | `Get-WmiObject Win32_LogicalDisk` | `df -h` | 5 秒 |
| **服务状态** | `Get-Service`（Winmgmt/TermService 等） | `systemctl is-active`（nginx/sshd/docker 等） | 5 秒 |
| **Top 进程** | `Get-Process`（按内存排序 Top 10） | `/proc/[pid]/status` | 5 秒 |
| **系统概览** | 主机名/系统版本/架构/运行时间 | 同左 | 5 秒 |
| **环境检查** | Python/pywinauto/uiautomation 状态 | Node.js/npm/Git/Python3/Helm 等 | 手动触发 |

### 日志中心

#### 桌面端日志

| 类型 | 存储位置 | 格式 | 说明 |
|------|----------|------|------|
| **主进程日志** | 应用目录/main.log | 纯文本 | Electron 主进程、IPC 通信、Python 调用 |
| **运行时日志** | 应用目录/runtime.log | 纯文本 | Python 运行时、UIA 枚举、异常堆栈 |

#### Web 服务端日志（增强版 ⭐）

| 类型 | 存储位置 | 格式 | 特色功能 |
|------|----------|------|----------|
| **应用日志** | `/var/lib/autowin-server/logs/server.log` | 纯文本 | Express 启动/API 调用/错误信息 |
| **访问日志** | `/var/lib/autowin-server/logs/access.log` | JSON（每行一条） | **IP 追踪**、多维过滤、敏感字段脱敏 |

访问日志包含字段：
```json
{
  "ts": "2026-05-14T10:30:45.123Z",
  "ip": "192.168.1.100",
  "method": "POST",
  "path": "/api/license",
  "statusCode": 200,
  "durationMs": 15,
  "userAgent": "Mozilla/5.0 ...",
  "body": "{\"key\":\"***REDACTED***\"}"
}
```

日志界面功能：
- **双 Tab 切换**：服务日志 / 访问日志
- **关键字过滤**：实时搜索
- **多维过滤**：IP 地址 / HTTP 方法 / 状态码（仅访问日志）
- **复制 / 清空 / 导出**：一键操作

---

## 授权与激活机制

### 激活策略对比

| 特性 | Windows/Ubuntu 桌面版 | Web 服务端版 |
|------|---------------------|-------------|
| **激活范围** | 本机单机 | 服务端全局（一次激活，全员可用） |
| **存储位置** | 应用本地 settings.json | `/var/lib/autowin-server/settings.json` |
| **Token 机制** | 本地验证 | Token 保存在服务端 + 浏览器 Cookie |
| **新设备/浏览器** | 需重新激活 | 如 Cookie 不匹配需重新激活 |
| **到期检查** | 启动时 + 定期检查 | 每次请求 + 定期检查 |

### 密钥生成

在代码开发环境中执行：

```bash
# 一年有效期
npm run license:generate -- --plan PRO --days 365

# 指定到期日
npm run license:generate -- --plan PRO --expires 2027-12-31

# 永久授权
npm run license:generate -- --plan PRO --permanent
```

生产环境建议固定签名：
```bash
export AUTOWIN_LICENSE_SECRET="your-production-secret"
```

开发测试快速密钥：`AUTOWIN-STUDIO-PRO-2026`

### 许可证类型

| 类型 | 示例参数 | 到期显示 |
|------|----------|----------|
| PRO（限时） | `--days 365` | 剩余天数倒计时 |
| PRO（指定日期） | `--expires 2027-12-31` | 具体到期日期 |
| PRO（永久） | `--permanent` | 显示"永久" |

---

## 打包与部署

### 可视化打包工具（推荐 ⭐）

```bash
npm run packagerGUI
```

特性：
- ✅ 自动环境检测（Node.js/npm/Git/electron-builder/express 等）
- ✅ 显示当前环境可打的目标平台
- ✅ 一键修复缺失依赖
- ✅ 实时进度和日志显示
- ✅ 跨平台支持（任意平台均可打 Web Server 包）

### 命令行打包

```bash
npm run dist          # Windows 桌面版
npm run dist:linux    # Ubuntu 桌面版
npm run dist:web      # Web Server tar.gz
```

### Web 服务端部署

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

默认配置：
- 服务端口：`8680`
- 安装目录：`/opt/autowin-server/`
- Nginx：可选（默认不安装）

---

## 通用功能

| 功能 | 说明 |
|------|------|
| **多语言切换** | 中文/英文双语，全局国际化，切换后自动刷新页面 |
| **主题切换** | 浅色主题 / 深色主题 / 跟随系统 |
| **响应式布局** | 固定左侧导航栏（280px）+ 右侧工作区独立滚动 |

---

## 平台约束总结

### Windows 桌面版（完整形态）

✅ **全部功能可用**
- 桌面自动化完整能力（工作台/拾取/录制）
- 4 引擎浏览器调试（Chromium + IE/Chrome/Firefox）
- 所有 NetTools / Opstools
- 沙箱日志分析
- 本地执行网络命令

### Ubuntu 桌面版（跨平台工具）

❌ **不含 Windows 专属功能**
- 桌面自动化（依赖 Win32 API/UIA）
- IE 外部浏览器调试
- 沙箱日志分析（Windows 格式）

✅ **保留功能**
- Chromium + Chrome/Firefox 浏览器调试
- 全部 NetTools（Linux 原生实现）
- Opstools（配置解密/Linux命令库/Helm）
- 服务器监控（Linux 系统指标）

### Web 服务端版（团队共享）

❌ **不含桌面相关功能**
- 所有桌面自动化能力
- 内嵌浏览器调试
- 沙箱日志分析

✅ **核心能力**
- 全部 NetTools（服务器侧执行）
- Opstools（配置解密支持文件上传/Helm）
- 服务器监控（Linux 系统指标）
- **增强版日志系统**（访问日志审计 + IP 追踪）
- 天然支持多用户并发访问

---

## 技术架构亮点

1. **API Bridge 模式**（Web 版）：`web-bridge.js` 提供兼容层，使桌面端代码几乎无需改动即可在 Web 端运行
2. **SSE 流式输出**：Ping 等长时间任务使用 Server-Sent Events 实时推送
3. **文件上传替代对话框**：Web 版通过 `<input type="file">` 和拖拽实现
4. **跨平台适配层**：NetTools 根据平台自动选择实现（PowerShell vs Linux 命令 vs `/proc` 文件系统）
5. **安全设计**：Web 端不暴露打包 API，敏感日志字段自动脱敏
