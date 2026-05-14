# AutoWin Studio — Windows 桌面版用户手册

## 一、产品介绍

AutoWin Studio Windows 桌面版是产品的**完整形态**，面向 Windows 10/11 x64 环境。核心能力涵盖桌面自动化测试、网络诊断、运维排障、配置处理和 Helm 辅助生成。

### 核心能力矩阵

| 功能模块 | Windows 桌面版 | 说明 |
|---------|:------------:|------|
| **桌面自动化工作台** | ✅ | 窗口识别、元素树、拾取、录制、Python 脚本生成 |
| **元素拾取器** | ✅ | 类似开发者工具的控件信息获取 |
| **录制回放** | ✅ | 操作录制 → 步骤列表 → 脚本导出 |
| **浏览器调试** | ✅ | 内嵌 Chromium + IE/Chrome/Firefox 外部调用 |
| **NetTools 全套** | ✅ | Ping/DNS/端口扫描/Traceroute/测速/监控等 18+ 工具 |
| **OpstTools 全套** | ✅ | 配置解密/Linux命令库/Helm Chart/沙箱日志分析 |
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
| 目标平台 | Windows 10/11 x64 |
| 默认服务端口 | `8680`（Web Server 模式） |
| 激活策略 | 本机激活（单机授权） |
| 打包产物 | `setup.exe` 安装包 + `portable.exe` 便携包 |
| 推荐打包方式 | 可视化打包工具（含环境自动检测） |

### 运行环境要求

| 要求 | 版本/条件 |
|------|----------|
| 操作系统 | Windows 10 (1903+) / Windows 11 x64 |
| Node.js | >= 18.x（推荐 20 LTS） |
| npm | 随 Node.js 安装 |
| Git | 最新版 |
| Python（可选） | 3.8+（用于自动化测试） |
| 内存 | >= 4 GB |
| 磁盘空间 | >= 2 GB（含内置 Python 运行时） |

### 功能详细对比表

| 功能子项 | Windows 桌面版 | 说明 |
|---------|:------------:|------|
| **TestTools - 工作台** | ✅ | 目标窗口选择、检查、元素树、步骤编排、脚本生成 |
| **TestTools - 拾取元素** | ✅ | 控件名称/类型/坐标/定位信息获取 |
| **TestTools - 录制** | ✅ | 操作录制 → 步骤列表 → Python 导出 |
| **TestTools - 浏览器调试** | ✅ | Chromium + IE/Chrome/Firefox |
| **TestTools - Agent 助手** | ✅ | 导出 Claude Code 等 Agent 的提示词 |
| **TestTools - JSON 工具箱** | ✅ | 格式化/压缩/转换/比对/XML/CSV/Go/C# |
| **TestTools - SQL 格式化** | ✅ | 美化/压缩/关键字大写 |
| **TestTools - 密码生成器** | ✅ | 安全随机密码，自定义规则 |
| **TestTools - 代码加解密** | ✅ | Base64/URL/Hex/XOR/AES-SHA256 |
| **NetTools - Ping** | ✅ | PowerShell Test-Connection，流式输出 |
| **NetTools - DNS** | ✅ | A/AAAA/CNAME/MX/TXT/NS/SOA/PTR |
| **NetTools - 端口扫描** | ✅ | 自定义范围，open/closed/filtered |
| **NetTools - Traceroute** | ✅ | tracert，可视化路由跳数 |
| **NetTools - MAC 查询** | ✅ | OUI 厂商数据库 |
| **NetTools - 子网划分** | ✅ | CIDR 自动计算和分配 |
| **NetTools - IP 子网计算器** | ✅ | 网络/广播/可用地址/掩码计算 |
| **NetTools - IP 计算器** | ✅ | 十进制/十六进制/二进制换算 |
| **NetTools - 配置生成器** | ✅ | Cisco/华为/H3C 模板 |
| **NetTools - 网络监控** | ✅ | 接口流量图表和设备状态 |
| **NetTools - 测网速** | ✅ | 上传/下载速率，运营商信息 |
| **NetTools - IP 归属地** | ✅ | 国家/省份/城市/时区/经纬度 |
| **NetTools - RFC 文档库** | ✅ | 15 个常用 RFC 快速参考 |
| **NetTools - HTTP 状态码** | ✅ | 完整参考手册 |
| **NetTools - 正则表达式测试** | ✅ | 实时匹配和常用模板 |
| **NetTools - 常用端口列表** | ✅ | 36 个端口速查 |
| **Opstools - 沙箱日志分析** | ✅ | Windows main.log 关键事件时间线 |
| **Opstools - 配置文件解密** | ✅ | XOR/Base64/AES-256/3DES/SM4 自动识别 |
| **Opstools - Linux 命令库** | ✅ | 分类搜索/yum/apt安装命令 |
| **Opstools - Helm Chart 生成器** | ✅ | 表单配置/YAML导入/lint/template/package |
| **监控平台** | ✅ | CPU/内存/磁盘/服务/进程/环境检查 |
| **日志系统** | ✅ | 双Tab(服务+访问)/过滤/导出/清空 |
| **多语言** | ✅ | 中文/英文，全局国际化 |
| **主题切换** | ✅ | 浅色/深色/跟随系统 |

---

## 三、界面布局

应用主界面采用固定左侧导航栏和右侧工作区布局：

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
│ [状态卡]  │  空闲 / 就绪 / 录制中 / 检查中             │
└──────────┴───────────────────────────────────────────┘
```

- 左侧菜单宽度固定为 `280px`
- 菜单顺序：首页 → TestTools → NetTools → OpstTools → 日志 → 监控平台
- 左下角状态卡显示当前运行状态
- 右侧工作区按功能独立滚动
- TestTools/NetTools/OpstTools 使用统一的深蓝/浅色主题风格

---

## 四、激活与密钥管理

### 密钥生成

在代码开发环境中执行：

```powershell
# 一年有效期密钥
npm run license:generate -- --plan PRO --days 365

# 指定到期日
npm run license:generate -- --plan PRO --expires 2027-12-31

# 永久密钥
npm run license:generate -- --plan PRO --permanent
```

生产环境建议设置固定签名密钥：

```powershell
$env:AUTOWIN_LICENSE_SECRET="your-production-secret"
npm run license:generate -- --plan PRO --days 365
```

开发测试用快速密钥：`AUTOWIN-STUDIO-PRO-2026`

### 激活流程

1. 打开 AutoWin Studio
2. 进入 `帮助 → 注册密钥`
3. 输入密钥并点击「激活」
4. 激成功后解锁全部功能

### 授权面板信息

激活后授权面板展示：

| 字段 | 说明 |
|------|------|
| 当前密钥 | 显示掩码格式（如 `AWST-XXXX...XXXX`） |
| 授权类型 | PRO / TRIAL / CUSTOM |
| 到期时间 | 具体日期或"永久" |
| 剩余天数 | 天数倒计时（永久显示"永久"） |

支持操作：
- **更换激活**：输入新密钥替换当前授权
- **移除授权**：清除授权，返回未激活状态（需重启生效）

---

## 五、各功能模块详解

### 5.1 TestTools — 自动化测试工具集

#### 5.1.1 工作台

桌面自动化测试的核心入口：

```
操作步骤:
1. 打开 TestTools → 工作台
2. 点击「刷新」按钮，选择目标 Windows 窗口
3. 点击「检查」读取窗口的 UI 元素树
4. 在元素树中双击元素添加点击步骤
   或手动添加：输入、按键、等待、断言
5. 步骤编排完成后点击「生成代码」
6. 生成 Python 自动化脚本，可保存为 .py 文件
```

**顶部功能区**：
- 目标窗口选择下拉框
- 刷新按钮（枚举当前窗口）
- 检查按钮（读取选中窗口的元素树）

**左侧区域**：UI 元素树，显示控件的层级结构、名称、类型、坐标

**右侧区域**：操作步骤列表，支持拖拽排序、删除、编辑参数

#### 5.1.2 拾取元素

类似浏览器开发者工具的元素拾取模式：

```
使用方式:
1. 打开 TestTools → 拾取元素
2. 点击「拾取元素」按钮进入拾取模式
3. 鼠标移动到目标应用中的控件上
4. 单击控件完成拾取
5. 页面显示该控件的详细信息：
   - 控件名称 (Name)
   - 控件类型 (Type)
   - 屏幕坐标 (X, Y)
   - 定位信息 (AutomationId / ClassName)
```

特点：只获取控件信息，不污染录制步骤列表。

#### 5.1.3 录制

操作录制与回放功能：

```
使用方式:
1. 在工作台选择目标窗口
2. 点击「录制」按钮进入录制模式
3. 在目标应用中进行操作（点击、输入、按键等）
4. 点击「停止录制」结束
5. 查看自动生成的步骤列表
6. 编辑调整步骤后点击「生成代码」导出 Python 脚本
```

支持的录制动作：
- 鼠标单击（左键/右键/双击）
- 键盘输入文本
- 按键操作（Enter/Tab/Esc 等）
- 窗口等待

#### 5.1.4 浏览器调试

多引擎浏览器调试：

```
使用方式:
1. 打开 TestTools → 浏览器调试
2. 输入要访问的 URL
3. 选择浏览器引擎：
   - Chromium（内嵌，推荐）
   - Chrome（外部调用）
   - Firefox（外部调用）
   - IE（外部调用，仅 Windows）
4. 点击「打开」启动浏览器
5. 在内嵌或外部浏览器中进行调试
```

#### 5.1.5 Agent 助手

面向 AI 编码助手的上下文导出：

```
使用方式:
1. 打开 TestTools → Agent 助手
2. 选择目标场景（自动化测试/网络诊断/运维排障）
3. 点击「生成提示词」
4. 复制生成的上下文和提示词
5. 粘贴给 Claude Code / Cursor / Copilot 等 AI 助手
```

输出内容包括：
- 当前项目的技术栈描述
- 可用的 API 和工具函数
- 示例代码片段
- 最佳实践建议

#### 5.1.6 JSON 工具箱

JSON 数据处理全功能：

| 功能 | 说明 |
|------|------|
| 格式化 | 美化缩进，可自定义空格数 |
| 压缩 | 移除空白，最小化输出 |
| 转义 | 处理字符串中的特殊字符 |
| 树形查看 | 可折叠的 JSON 树形视图 |
| JSON 比对 | 对比两个 JSON 的差异 |
| XML 转换 | JSON ↔ XML 互转 |
| CSV 转换 | JSON ↔ CSV 互转 |
| Go Struct | JSON 转 Go 语言结构体 |
| C# Class | JSON 转 C# 类定义 |

#### 5.1.7 其他纯前端工具

| 工具 | 功能说明 |
|------|----------|
| **SQL 格式化** | SQL 美化/压缩，关键字大写，支持 MySQL/PostgreSQL/SQLServer |
| **密码生成器** | 安全随机密码，支持长度/数量/字符类型/排除相似字符 |
| **代码加解密** | Base64/URL/Hex/XOR/AES-CBC/AES-GCM/SHA-256，支持 IV 向量输入 |

---

### 5.2 NetTools — 网络工程工具箱

支持顶部全局搜索和分组工具菜单，共 18+ 个工具。

#### 5.2.1 Ping

实时流式延迟测试：

```
输入: 主机名或 IP 地址
选项: 发送次数（默认 4 次，最大 100 次）
输出: 
  - 实时流式显示每条 ICMP 报文
  - 已发送 / 已接收统计
  - 丢包率百分比
  - 最小 / 平均 / 最大 / 标准差延迟
实现: PowerShell Test-Connection
```

#### 5.2.2 DNS 查询

多记录类型 DNS 解析：

```
输入: 域名
选项: 记录类型（A/AAAA/CNAME/MX/TXT/NS/SOA/PTR）
      DNS 服务器（可选，不填则使用系统默认）
输出: 解析结果列表，包含：
  - 记录值
  - TTL
  - 使用的 DNS 服务器地址
```

#### 5.2.3 端口扫描

TCP 端口开放检测：

```
输入: 目标主机 IP 或域名
选项: 端口范围（如 1-1000 或 80,443,3306）
      内置常用端口库（一键选择常见服务端口）
输出: 
  - open：端口开放，有服务监听
  - closed：端口关闭，主机在线但无服务
  - filtered：被防火墙过滤，无法确定状态
```

#### 5.2.4 Traceroute

路由追踪可视化：

```
输入: 目标地址
输出: 
  - 每跳路由器的 IP 和响应时间
  - 可视化路径图
  - 总跳数和总耗时
实现: Windows tracert
```

#### 5.2.5 其他网络工具

| 工具 | 功能 | 数据来源 |
|------|------|----------|
| **MAC 查询** | 输入 MAC 查询厂商 OUI 信息 | 内置数据库 |
| **子网划分** | CIDR 自动计算子网分配 | 纯算法 |
| **IP 子网计算器** | 网络/广播/可用地址/掩码/通配符 | 纯算法 |
| **IP 计算器** | 十六/十/二进制互转，反向解析 | 纯算法 |
| **配置生成器** | Cisco/华为/H3C 设备配置模板 | 模板库 |
| **网络监控** | 网卡流量图表、设备状态 | PowerShell Get-NetAdapterStatistics |
| **测网速** | 下载/上传速率、运营商、公网IP | 外部测速资源 |
| **IP 归属地** | 国家/省份/城市/时区/运营商/经纬度 | IP 地理位置库 |
| **RFC 文档库** | 15 个常用 RFC 快速参考 | 离线文档 |
| **HTTP 状态码** | 完整状态码参考手册 | 离线文档 |
| **正则表达式测试** | 实时匹配和常用模板 | 纯前端 |
| **常用端口列表** | 36 个端口速查 | 离线数据 |

---

### 5.3 OpstTools — 运维排障工具集

#### 5.3.1 沙箱日志分析

Windows 沙箱执行日志分析：

```
使用方式:
1. 选择 Windows 沙箱的 main.log 文件
2. 支持按钮选择或拖拽上传
3. 自动解析关键流程节点：
   - 启动时间
   - 文件操作事件
   - 注册表操作
   - 网络连接
   - 进程创建/终止
4. 以时间线形式展示，支持实时刷新
```

#### 5.3.2 配置文件解密

多种加密算法自动识别和解密：

```
支持的算法:
- XOR（异或加密）
- Base64 编解码
- AES-256-CBC（需密钥和 IV）
- 3DES-CBC
- SM4-CBC（国密）

使用方式:
1. 选择或拖拽加密的配置文件
2. 工具自动尝试识别加密算法
3. 如需密钥，在界面输入
4. 显示解密结果，支持复制/保存
```

#### 5.3.3 Linux 常见命令库

按类别组织的 Linux 命令参考：

```
分类: 文件管理 / 进程管理 / 网络 / 磁盘 / 用户权限 / 
      包管理 / 系统 / Shell / 开发工具

每条命令包含:
- 命令说明
- 常用参数解释
- 示例命令
- CentOS/RHEL yum 安装命令
- Ubuntu/Debian apt 安装命令

交互功能:
- 顶部搜索框（按名称/标签/描述搜索）
- 右侧首字母快速跳转
- 分页浏览（可设置每页数量）
- 详情展开查看完整信息
```

#### 5.3.4 Helm Chart 生成器

Kubernetes Helm Chart 可视化生成：

```
基础功能:
1. 表单填写应用基本信息（名称/版本/描述）
2. 配置镜像仓库和镜像标签
3. 定义 Deployment（副本数/资源限制/健康检查）
4. 定义 Service（ClusterIP/NodePort/LoadBalancer）
5. 定义 Ingress（域名/TLS/路径规则）
6. 定义 ConfigMap 和 Secret
7. 设置 HPA（水平 Pod 自动伸缩）
8. 实时预览生成的 Chart 结构和 YAML 内容

高级功能:
- 导入已有 Kubernetes YAML，自动提取字段
- 多环境 values 文件（dev/test/prod）
- 模板变量化档位
- 调用本机 helm lint/template/package 校验和打包
```

---

### 5.4 监控平台

Windows 系统性能图形化监控：

| 监控项 | 数据来源 | 展示内容 |
|--------|----------|----------|
| **CPU 使用率** | PowerShell 性能计数器 | 百分比、核心数、型号、系统负载 |
| **内存使用率** | GlobalMemoryStatusEx | 总量/已用/可用/缓存 |
| **磁盘使用率** | Get-WmiObject Win32_LogicalDisk | 各逻辑盘容量和占用% |
| **服务状态** | Get-Service | Winmgmt/TermService/EventLog/Dnscache |
| **Top 进程** | Get-Process | 按内存排序的资源占用 Top 10 |
| **系统概览** | 多来源组合 | 主机名/系统版本/架构/运行时间 |
| **环境检查** | 版本检测 | Python/pywinauto/uiautomation 状态 |

- 数据每 **5 秒**自动刷新
- 点击「环境检查」切换到依赖检测视图
- CPU/内存/磁盘使用率以进度条和数字双重展示

---

### 5.5 日志系统

#### 日志类型

| 类型 | 存储位置 | 格式 | 说明 |
|------|----------|------|------|
| **主进程日志** | 应用目录/main.log | 纯文本 | Electron 主进程、IPC通信、Python调用 |
| **运行时日志** | 应用目录/runtime.log | 纯文本 | Python运行时、UIA/Win32枚举、异常堆栈 |

#### Web Server 模式额外日志

当启用 Web Server 时，还有：

| 类型 | 路径 | 格式 | 说明 |
|------|------|------|------|
| **访问日志** | logs/access.log | JSON | HTTP请求详情（IP/方法/路径/耗时/Body脱敏） |
| **服务日志** | logs/server.log | 纯文本 | Express服务启动/API调用/错误信息 |

访问日志示例：
```json
{
  "ts": "2026-05-14T10:30:45.123Z",
  "ip": "192.168.1.100",
  "method": "POST",
  "path": "/api/license",
  "statusCode": 200,
  "durationMs": 15,
  "body": "{\"key\":\"***REDACTED***\"}"
}
```

> 敏感字段（密码/token/secret）自动脱敏为 `***REDACTED***`

#### 日志界面功能

- **双 Tab 切换**：服务日志 / 访问日志
- **关键字过滤**：实时搜索日志内容
- **访问日志多维过滤**：按 IP / HTTP 方法 / 状态码
- **复制**：一键复制全部日志到剪贴板
- **清空**：分别清空服务日志或访问日志
- **导出**：下载为 `.log` 文件

---

## 六、打包指南

### 推荐方式：可视化打包工具（⭐ 含环境自动检测）

```bash
npm run packagerGUI
```

启动后工具会**自动执行以下步骤**：

```
Step 1 - 环境自动检测
  ├─ 检测操作系统（Windows）
  ├─ 检测 Node.js >= 18.x
  ├─ 检测 npm、Git 版本
  ├─ 检测 electron-builder 是否已安装
  ├─ 检测 NSIS 工具（可选，有内置版本）
  ├─ 检测源码完整性
  └─ 显示检测结果面板

Step 2 - 选择目标平台
  ├─ ✅ Windows 安装包/便携包（绿色=可打）
  └─ ✅ Web Server tar.gz（绿色=可打）

Step 3 - 处理依赖问题（如有缺失）
  ├─ 方式 A：点击「🔧 一键修复」→ 自动安装
  └─ 方式 B：手动安装后点「🔄 重新检测」

Step 4 - 配置打包参数
  ├─ 产品名称、AppID、版本号
  ├─ 源分支选择
  ├─ 图标文件（.ico/.png）
  ├─ 输出目录
  └─ 产物类型（setup.exe / portable.exe / 两者都要）

Step 5 - 开始打包
  └─ 实时显示进度和日志
```

### 环境检测详情

| 检测项 | 必需 | 可自动修复 | 说明 |
|--------|:----:|:----------:|------|
| Node.js >= 18 | ✅ | ❌ | 需手动从 nodejs.org 安装 |
| npm | ✅ | ❌ | 随 Node.js 安装 |
| Git | ✅ | ❌ | 需手动安装 |
| electron-builder | ✅ | ✅ | `npm install electron-builder --save-dev` |
| NSIS | ⚪ 可选 | ❌ | 缺失时使用内置版本 |
| Python 运行时 | ⚪ 可选 | ✅ | `python -m pip install -r requirements.txt` |
| 源码完整性 | ✅ | ❌ | 检查 src/server/server.js 等关键文件存在 |

### GUI 打包工具完整功能

- **版本和源分支**：选择 git 分支，显示是否有未提交更改
- **产品名称**：自定义显示名称（默认 `AutoWin Studio`）
- **应用 ID**：com.autowin.studio（反向域名格式）
- **版本号**：语义化版本（如 `1.2.0`）
- **图标上传**：支持 `.ico`（Windows 推荐）和 `.png` 格式
- **输出目录**：支持相对路径或绝对路径，可在界面中选择文件夹
- **产物类型**：
  - 仅安装包 (`setup.exe`)
  - 仅便携包 (`portable.exe`)
  - 两者都生成
- **Python 运行时**：
  - 跳过（减小体积约 200MB）
  - 强制刷新（重新下载 Python）
  - 使用现有（默认）
- **打开产物路径**：打包完成后一键定位到输出目录

### 命令行打包

```bash
# 标准打包（含 Python 运行时）
npm run dist

# 跳过 Python 运行时（体积更小）
npm run dist:skip-python

# 只准备/刷新 Python 运行时
npm run runtime:prepare
npm run runtime:prepare -- --refresh-python
```

产物输出到 `release/` 目录：

```
release/
├── AutoWin Studio-{version}-x64-setup.exe     # 安装包
├── AutoWin Studio-{version}-x64-portable.exe  # 便携包
└── builder-effective-config.yaml              # 构建配置（调试用）
```

### 国内加速镜像

如果 GitHub 下载较慢，使用国内镜像：

```powershell
$env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
npm run dist
```

---

## 七、开发模式

```powershell
# 安装依赖
npm install

# 安装 Python 依赖（用于自动化测试功能）
python -m pip install -r requirements.txt

# 启动开发模式
npm run dev
```

开发模式下：
- 支持热重载（修改代码后自动刷新）
- F12 打开开发者工具
- 日志输出到控制台
- Web Server 默认端口 `8680`

> 正式打包会自动准备内置 Python 运时，生成的 exe 可以在**未安装 Python** 的 Windows 机器上运行核心功能。

---

## 八、主题与国际化

### 主题切换

- **浅色主题**：VS Code 浅色风格，主色调深蓝，左侧菜单浅色
- **深色主题**：深蓝色系，不使用纯黑背景
- **跟随系统**：自动匹配 Windows 亮/暗模式

代码区、终端输出、配置输出会跟随主题切换背景和字体颜色。

### 多语言

- 支持**中文**和**英文**
- 切换语言后**自动刷新页面**，无需手动 reload
- 所有界面元素（菜单/按钮/提示/表格头/状态文字）均已国际化
- 包括：首页/TestTools/NetTools/OpstTools/日志/监控/授权面板

切换入口：顶部菜单栏 → 语言选择下拉框

---

## 九、常见问题

### Q1: 打包失败提示缺少 electron-builder？

使用可视化打包工具 `npm run packagerGUI`，启动时会自动检测并提示修复：
- 点「🔧 一键修复」即可自动安装

或手动安装：
```bash
npm install electron-builder --save-dev
```

### Q2: Python 相关功能不可用？

确认以下依赖已安装：
```bash
python -m pip install -r requirements.txt
```

或在打包时选择「强制刷新 Python 运行时」。

### Q3: 如何在其他 Windows 机器上使用便携版？

1. 将 `portable.exe` 复制到目标机器
2. 双击运行（无需安装）
3. 首次使用需要激活授权

便携版已内置 Python 运行时，不需要目标机器安装 Python。

### Q4: 日志文件在哪里？

- 桌面版：应用安装目录下的 `logs/` 文件夹
- 便携版：exe 同级目录下的 `logs/` 文件夹
- Web Server 模式：数据目录 `/var/lib/autowin-server/logs/`
