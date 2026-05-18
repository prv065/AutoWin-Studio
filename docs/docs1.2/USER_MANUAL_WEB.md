# AutoWin Studio v1.2 Web 服务端版用户手册

## 一、产品概述

### 1.1 产品定位

AutoWin Studio Web 服务端版是一款部署在 **Linux 服务器**上的**B/S架构网络与运维工具平台**。

**v1.2 (Enhanced)** — 代号 **Network Insight（网络洞察）**

> ⚠️ **架构特点**: Web版采用 **"浏览器→服务器→目标"** 的三层架构,所有NetTools工具的**实际执行发生在服务器侧**,而非用户浏览器侧!
>
> 这意味着: **测速/诊断/Ping/DNS等结果反映的是服务器的网络质量**,而非您本地电脑的网络质量。

### 1.2 技术架构（v1.2 完整支持版）

```
┌─────────────────────────────────────────────────────────────┐
│                    用户浏览器 (Chrome/Firefox)               │
│  ┌─────────┬──────────┬──────────┬──────────┬─────────────┐ │
│  │ 主页面UI │ 测速界面  │ 诊断界面  │ WHOIS界面 │ IP知识库页面│ │
│  └────┬────┴────┬─────┴────┬─────┴────┬─────┴─────┬───────┘ │
│       │         │          │          │             │        │
│       ▼         ▼          ▼          ▼             ▼        │
│  ┌────────────────────────────────────────────────────────┐  │
│  │              fetch() / XMLHttpRequest                  │  │
│  │         (HTTP/HTTPS API调用,JSON数据交换)                │  │
│  └──────────────────────┬─────────────────────────────────┘  │
└─────────────────────────┼───────────────────────────────────┘
                          │ HTTP/HTTPS (端口8680)
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              Linux 服务器 (Nginx可选 / Node.js Express)      │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              Express HTTP Server (server.js)           │  │
│  │  端口: 8680 (默认)                                     │  │
│  │                                                       │  │
│  │  路由层(Routes):                                      │  │
│  ├── GET  /api/settings       → 全局配置              │  │
│  ├── POST /api/license        → 授权管理              │  │
│  ├── GET  /api/doctor         → 环境检测              │  │
│  ├── GET  /api/monitoring/*   → 监控数据              │  │
│  ├── GET  /api/logs           → 日志查询              │  │
│  ├── POST /api/nettools/ping       → Ping测试         │  │
│  ├── POST /api/nettools/dns        → DNS查询          │  │
│  ├── POST /api/nettools/ports      → 端口扫描         │  │
│  ├── POST /api/nettools/traceroute → 路由跟踪         │  │
│  ├── GET  /api/nettools/network-stats → 网络统计      │  │
│  ├── POST /api/nettools/speedtest     → 基础测速       │  │
│  ├── ✅ POST /api/nettools/smart-speedtest → 智能测速   │  │
│  ├── ✅ GET  /api/nettools/diagnosis     → 网络诊断   │  │
│  ├── ✅ POST /api/nettools/whois         → WHOIS查询  │  │
│  ├── POST /api/nettools/ipgeo       → IP归属地         │  │
│  ├── GET  /api/nettools/weather     → 天气信息         │  │
│  └── POST /config-decrypt/file     → 配置解密          │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │                                   │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │              业务逻辑层(Business Logic)                 │  │
│  │                                                       │  │
│  │  v1.2 新增路由实现(api.js内联):                       │  │
│  │  ├── runSmartSpeedTestDirect()  → 复用runSpeedTestImpl │  │
│  │  │   + DNS延迟测量(3次resolve4取平均)                   │  │
│  │  ├── runDiagnosisDirect()       → DNS+TCP探测8站       │  │
│  │  │   + Promise.all评分 + 问题汇总                      │  │
│  │  └── runWhoisDirect()           → FreeAI WHOIS API    │  │
│  │      + 结果解析 + 隐私检测 + 过期计算                  │  │
│  │                                                       │  │
│  │  v1.1 继承模块:                                       │  │
│  │  ├── ping.js / dns.js / portscan.js ...              │  │
│  │  ├── monitoring.js (服务器监控)                        │  │
│  │  └── auth.js (授权验证中间件)                          │  │
│  └──────────────────────┬────────────────────────────────┘  │
│                         │                                   │
│  ┌──────────────────────▼────────────────────────────────┐  │
│  │              执行层(Execution Layer)                    │  │
│  │                                                       │  │
│  │  所有NetTools操作在此执行:                              │  │
│  │  ├── Ping/DNS/端口/Trace → child_process.exec()       │  │
│  │  ├── Speedtest(基础+智能) → http.get()多线程下载       │  │
│  │  ├── Diagnosis → net.connect()8站并发TCP探测            │  │
│  │  ├── Whois → https.get(FreeAI WHOIS API)              │  │
│  │  └── 监控 → 读取/proc/stat,/proc/meminfo,df -h等      │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 核心能力矩阵（v1.2完整版,Web端特有说明）

#### ❌ TestTools 测试工具集 (Web版不可用)

| 工具 | 状态 | 原因 |
|------|:----:|------|
| 窗口识别器 | 🔒 不提供 | Web架构无法控制远程桌面窗口 |
| 元素拾取器 | 🔒 不提供 | 同上 |
| 操作录制回放 | 🔒 不提供 | 同上 |
| 元素树查看器 | 🔒 不提供 | 同上 |

#### NetTools 网络工具集 (**🆕 v1.2 完整支持!**)

工具按**功能分组**组织（与桌面版一致）：

##### 📡 基础工具组

| 工具 | 说明 | 执行位置 | v1.2状态 |
|------|------|---------|:--------:|
| Ping 连通性测试 | ICMP Echo请求 | **服务器** ✅ | ✅ 继承 |
| DNS 解析查询 | 域名→IP地址 | **服务器** ✅ | ✅ 继承 |
| 端口扫描器 | TCP端口开放检测 | **服务器** ✅ | ✅ 继承 |
| Traceroute 路由跟踪 | 数据包路径追踪 | **服务器** ✅ | ✅ 继承 |
| IP 地址计算器 | 子网掩码/广播地址 | **浏览器** 🌐 | ✅ 继承 |
| MAC 地址查询 | OUI厂商识别 | **浏览器** 🌐 | ✅ 继承 |
| HTTP(S)状态检测 | URL可用性检查 | **服务器** ✅ | ✅ 继承 |
| SSL证书检查 | HTTPS证书信息 | **服务器** ✅ | ✅ 继承 |
| 网络流量监控 | 实时网卡速率 | **服务器** ✅ | ✅ 继承 |

##### 🚀 智能网络测速（Dashboard Hero）

| 工具 | 说明 | 执行位置 | v1.2状态 | Web端特殊说明 |
|------|------|---------|:--------:|--------------|
| **智能网络测速** | **多节点并行测速+延迟抖动** | **服务器** ✅ | **✅ 已补全** | **⚠️ 反映服务器带宽!** |

##### 👁️ 监控与诊断组

| 工具 | 说明 | 执行位置 | v1.2status | Web端特殊说明 |
|------|------|---------|:--------:|--------------|
| **网络健康诊断** | **8站并发+评分** | **服务器** ✅ | **✅ 已补全** | **DNS+TCP探测,反映服务器网络健康** |
| **WHOIS域名查询** | **域名注册信息** | **服务器(API代理)** ✅ | **✅ 已补全** | **通过FreeAI WHOIS API代理** |

##### 📚 快速参考组

| 工具 | 说明 | 执行位置 | v1.2status |
|------|------|---------|:--------:|
| **IP知识库(含RFC)** | **公网vs私网+RFC1918+15个RFC** | **浏览器** 🌐 | **✅ 整合完成** |
| 配置生成器 | 设备配置模板 | **浏览器** 🌐 | ✅ 维持不变 |
| HTTP 状态码 | 分类参考手册 | **浏览器** 🌐 | ✅ 维持不变 |
| 正则表达式 | 匹配测试+模板库 | **浏览器** 🌐 | ✅ 维持不变 |
| 常用端口列表 | 36个服务端口表 | **浏览器** 🌐 | ✅ 维持不变 |

#### Opstools 运维工具集

| 工具 | 说明 | 执行位置 | v1.2变化 |
|------|------|---------|:--------:|
| 配置文件解密 | 上传加密配置文件解密 | **服务器**(文件上传) | - |
| Linux命令速查库 | 常用Linux命令索引 | **浏览器** 🌐 | - |
| Helm Chart模板 | K8s部署模板 | **浏览器** 🌐 | - |

#### 平台级功能

| 功能 | 说明 | v1.2变化 | Web端特殊说明 |
|------|------|:--------:|-------------|
| 监控平台 | 服务器性能监控 | - | **显示服务器CPU/内存/磁盘/进程(5秒刷新)** |
| 日志系统 | 双日志+访问日志 | - | **可查看所有用户的API调用记录(IP脱敏)** |
| 打包工具 | **❌ 不提供!(安全设计)** | N/A | **Web版无打包功能,防止代码泄露** |
| 多语言支持 | 中文↔英文切换 | - | **每个客户端独立设置** |
| 主题切换 | 浅色/深色/跟随系统 | - | **每个客户端独立设置** |

---

## 二、部署与访问

### 2.1 部署方式

详见 [SERVER_DEPLOYMENT.md](./SERVER_DEPLOYMENT.md)

**快速回顾**:
```bash
# 1. 下载tar.gz包
wget https://your-cdn.com/autowin-studio-server-v1.2.0-linux-x64.tar.gz

# 2. 解压并安装(7步自动流程)
tar -xzf autowin-studio-server-v1.2.0-linux-x64.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh

# 3. 访问
http://<服务器IP>:8680/
```

### 2.2 访问方式

#### 直接访问（无Nginx）

```
http://<服务器公网IP>:8680/
http://192.168.80.130:8680/    ← 示例(内网)
http://172.16.70.141:8680/     ← 示例(内网)
```

#### 通过Nginx反向代理（推荐生产环境）

```nginx
# 安装了Nginx后:
http://<域名>/                   # 默认80端口
https://<域名>/                  # 启用了SSL
http://<服务器IP>:9070/          # 自定义端口(如9070)
```

### 2.3 首次访问与激活

#### 步骤1: 打开浏览器访问

首次会看到激活提示界面。

#### 步骤2: 输入密钥并激活

输入有效许可证密钥(格式: `AWST-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX`)，点击"激活"。

#### 步骤3: 全局生效

**Web版的重要特性**: **一次激活,全局生效!**

- 激活信息保存在服务器的 `/var/lib/autowin-server/settings.json`
- **所有访问该Web服务的用户**都可以使用完整功能(无需各自激活)

---

## 三、功能详解（重点标注执行位置）

### 3.1 监控平台（服务器性能监控）

**位置**: 主导航栏 → 📊 监控

**执行位置**: **服务器** (读取服务器自身的系统指标)

**数据来源**:
- CPU: `/proc/stat` (两次采样差值计算使用率)
- 内存: `/proc/meminfo` (MemTotal/MemAvailable)
- 磁盘: `df -h` (各分区使用率)
- 进程: `/proc/[pid]/stat` + `/proc/[pid]/status` (Top 10进程列表)
- 网络: `/proc/net/dev` (网卡流量)

**刷新频率**: 每5秒自动刷新(AJAX轮询 `GET /api/monitoring/system`)

> ⚠️ **重要**: 这些数据是**服务器的**,不是您电脑的!

### 3.2 NetTools 基础工具（继承v1.1）

以下工具的使用方式与桌面版类似,但需牢记:**所有操作都在服务器上执行**!

| 工具 | 输入 | 执行方式 | 典型场景 |
|------|------|----------|----------|
| Ping | 目标IP或域名 | `ping -c 4 <target>` | 验证服务器外网连通性 |
| DNS | 域名 | `dig <domain> A` | 检查服务器DNS配置 |
| 端口扫描 | 目标IP+端口范围 | `nmap`/`nc` | 从服务器侧发现开放端口 |
| Traceroute | 目标域名/IP | `traceroute` | 追踪服务器到目标的路径 |
| IP计算 | IP+子网掩码 | **纯前端JS算法** | 与桌面版完全相同 |
| MAC查询 | MAC地址 | **纯前端数据库匹配** | 与桌面版完全相同 |
| HTTP检测 | URL | `http.request()` | 从服务器发起HTTP请求 |
| SSL证书 | 域名 | `tls.connect()` | 使用服务器的TLS栈 |
| 流量监控 | 无需输入 | 读取`/proc/net/dev` | 显示服务器网卡收发速率 |

---

## 四、v1.2 新增功能深度使用指南（Web版特有注意事项）

### 4.1 智能网络测速系统

#### ⚠️ 重要前提理解

**Web版测速 = 服务器侧测速!**

```
您的电脑(北京)                    服务器(上海)
┌──────────────┐                ┌──────────────┐
│ Chrome浏览器  │ ──HTTP请求──▶ │ Express Server │
│              │ ◀──JSON响应── │              │
│  显示结果:    │                │ 实际执行测速:  │
│ 125.5 Mbps   │                │ http.get()   │
└──────────────┘                └──────────────┘
```

**API接口**:
```http
POST /api/nettools/smart-speedtest
Content-Type: application/json

Request: { "node": "auto" }  // 可选节点选择

Response:
{
  "ok": true,
  "downloadMbps": 125.5,
  "uploadMbps": 45.2,
  "latencyMs": 12,
  "jitterMs": 2.1,
  "localIp": "10.0.0.5",
  "isp": "-",
  "phase": "done"
}
```

**Web版实现细节**:
- 复用 `runSpeedTestImpl()` 基础测速逻辑（Cloudflare + SpeedTest CN 双节点）
- 额外增加DNS延迟测量（3次 `dns.resolve4("www.baidu.com")` 取平均值）
- 计算Jitter（相邻延迟差值的平均）
- **不依赖外部whois库或系统命令**,纯Node.js标准模块实现

**使用场景**:
- ✅ 验证服务器到外网的带宽质量
- ✅ 对比不同时间段的服务器网络状况
- ❌ 不能用于测量您本地电脑的带宽

### 4.2 网络健康诊断系统

#### ⚠️ 重要前提理解

**Web版诊断 = 服务器侧诊断!** 反映的是**服务器的网络健康状况**。

**API接口**:
```http
GET /api/nettools/diagnosis

Response:
{
  "ok": true,
  "score": 85,
  "results": [
    { "name": "百度", "host": "www.baidu.com", "ok": true, "latencyMs": 12 },
    { "name": "GitHub", "host": "github.com", "ok": true, "latencyMs": 180 },
    // ... 共8个站点
  ],
  "issues": ["1个目标站点不可达，网络连接可能存在问题"],
  "sampledAt": "2026-05-18T10:30:45.123Z"
}
```

**Web版实现细节**:
- 使用 `net.createConnection()` 进行TCP连接探测（非HTTP HEAD，避免误判）
- 对域名目标先做 `dns.resolve4()` 再TCP连接；对纯IP目标直接TCP连接
- 8个目标站点: 百度/腾讯/阿里云/GitHub/Google DNS(8.8.8.8)/Cloudflare(1.1.1.1)/Bing/淘宝
- 评分: 每个不可达扣12.5分(100/8),最低0分
- 超高延迟(>200ms)额外生成警告

**使用场景**:
- ✅ IT运维: 定期检查服务器网络健康基线
- ✅ 团队共享: 所有人看到同一份诊断结果
- ❌ 不能用于诊断您本地电脑的网络问题

### 4.3 WHOIS域名查询

#### ⚠️ Web版特殊实现

**Web版WHOIS通过FreeAI WHOIS API代理查询**（不依赖服务器安装whois命令）。

**API接口**:
```http
POST /api/nettools/whois
Content-Type: application/json

Request: { "domain": "example.com" }

Response:
{
  "ok": true,
  "domainName": "EXAMPLE.COM",
  "registrar": "GoDaddy, LLC",
  "creationDate": "1995-08-14",
  "expirationDate": "2026-08-13",
  "nameServers": ["ns1.example.com", "ns2.example.com"],
  "statusCodes": ["clientDeleteProhibited", "clientTransferProhibited"],
  "privacyProtected": false,
  "daysUntilExpiry": 87
}
```

**Web版实现细节**:
- 调用 `https://whois.freeaiapi.com/?d=<domain>` 获取结构化WHOIS数据
- 服务端代理请求,浏览器不直接访问WHOIS API
- 自动提取12个关键字段并格式化返回
- 隐私保护检测、过期天数计算均在服务端完成
- **行式列表布局**渲染与桌面版一致（固定标签宽度90px）

**UI展示**: 与桌面版相同的**行式列表布局**（详见 Windows 手册 §5.3.2）

### 4.4 IP知识库 + RFC文档库

**位置**: NetTools → 快速参考组 → IP知识库

**执行位置**: **浏览器** (纯前端静态内容,无需API)

**内容**:
- 公网IP vs 私网IP对比（6维度表格）
- RFC 1918 三大私网地址段详解（A/B/C类）
- 特殊用途IP地址大全（回环/链路本地/CGNAT/组播/通配/广播）
- **15个常用RFC文档速查表**（已整合进同一页面）

> 所有内容均为**纯前端渲染**,加载速度极快,无需等待服务器响应。

---

## 五、Web版 vs 桌面版关键差异速查

| 维度 | Windows桌面版 | Web服务端版 |
|------|--------------|-----------|
| **测速结果含义** | 您电脑的真实带宽 | **服务器的带宽** |
| **诊断结果含义** | 您电脑的网络健康 | **服务器的网络健康** |
| **Ping/DNS目标视角** | 从您电脑出发 | **从服务器出发** |
| **WHOIS数据源** | 本地WHOISEngine | **FreeAI WHOIS API** |
| **IP知识库** | 纯前端(同Web) | 纯前端(同桌面) |
| **流量监控对象** | 您电脑网卡 | **服务器网卡** |
| **监控对象** | 您电脑性能指标 | **服务器性能指标** |
| **激活范围** | 单机 | **全局(一次激活全员可用)** |
| **打包工具** | ✅ GUI可用 | ❌ 不提供 |
| **TestTools** | ✅ 完整可用 | ❌ 不提供 |

---

*相关文档: [SERVER_DEPLOYMENT.md](./SERVER_DEPLOYMENT.md) | [USER_MANUAL_WINDOWS.md](./USER_MANUAL_WINDOWS.md) | [USER_MANUAL_UBUNTU.md](./USER_MANUAL_UBUNTU.md)*
