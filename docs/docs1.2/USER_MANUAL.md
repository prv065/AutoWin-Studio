# 用户手册索引

AutoWin Studio v1.2 按交付形态提供独立用户手册：

## 🆕 v1.2 版本说明

当前文档套件适用于 **AutoWin Studio v1.2.1 (Enhanced)** — 代号 **Network Insight（网络洞察）**

**v1.2 核心新增**:
- ✅ **智能网络测速系统** — 多节点并行测试 + SVG仪表盘动画
- ✅ **网络健康诊断系统** — 8站并发检测 + 0-100分健康评分
- ✅ **WHOIS域名查询** — 12字段解析 + 隐私保护识别 + 状态码告警
- ✅ **IP知识库** — 公网/私网对比 + RFC 1918详解 + 特殊地址大全
- ✅ **TestTools增强** — 正则表达式测试(从NetTools迁移)、时间戳转换器(UI优化)
- ✅ **网络工具组** — 路由管理、API请求工具、代理监测、请求监控

> 详细功能介绍见 [FEATURES.md](./FEATURES.md)

---

## 平台用户手册

### 🖥️ Windows 桌面版

- **[USER_MANUAL_WINDOWS.md](./USER_MANUAL_WINDOWS.md)** — Windows 桌面版完整手册（🆕 v1.2增强）
  - 产品介绍与核心能力矩阵（**22+ 功能模块**,含4大新功能）
  - 激活与密钥管理
  - TestTools / NetTools / Opstools 详细使用方式
  - **🆕 NetTools 新功能深度使用指南**:
    - 智能网络测速（多节点选择/历史记录/CSV导出）
    - 网络健康诊断（健康评分/问题清单/报告导出）
    - WHOIS域名查询（隐私保护/状态码告警/过期提醒）
    - IP知识库（搜索功能/RFC链接）
  - 监控平台、日志系统
  - 打包指南（**v2图形化工具 + 双版本支持**）
  - 开发模式、主题切换、常见问题

### 🐧 Ubuntu 桌面版

- **[USER_MANUAL_UBUNTU.md](./USER_MANUAL_UBUNTU.md)** — Ubuntu 桌面版完整手册（🆕 v1.2增强）
  - 产品定位（跨平台工具，**增强NetTools能力**）
  - 环境准备与依赖安装
  - 功能差异说明（与 Windows 版对比,含v1.2新功能适配）
  - **🆕 Linux环境下的NetTools新功能使用**:
    - 测速引擎Linux实现细节(ifconfig/ping替代PowerShell)
    - 诊断工具Linux原生命令(traceroute)
    - WHOIS查询(后端代理+系统whois fallback)
    - IP知识库(GNOME/KDE桌面适配)
  - 打包指南（AppImage / deb）
  - 技术实现差异表

### 🌐 Web 服务端版

- **[USER_MANUAL_WEB.md](./USER_MANUAL_WEB.md)** — Web 服务端版完整手册（🆕 v1.2增强）
  - 技术架构（**Express API Bridge模式 + WHOIS代理层**）
  - 部署安装（**7步快速部署 + v1.2依赖检测**）
  - 服务端全局激活策略
  - 各功能模块详解（标注执行位置:服务器/浏览器）
  - **🆕 Web端NetTools新功能使用**:
    - 测速功能(服务器侧执行,UI提示"基于服务器网络")
    - 诊断功能(8站从服务器出发,评分反映服务器健康)
    - WHOIS查询(POST方法限流60次/min,域名脱敏日志)
    - IP知识库(纯前端静态内容,无需API)
  - 日志系统增强版（访问日志审计 + **WHOIS缓存日志** + API路径过滤）
  - 服务管理（systemd 命令 / 更新 / 卸载 / **WHOIS缓存清理**）
  - 三平台功能对比总表（**含v1.2新功能对比行**）

---

## 公共参考文档

| 文档 | 用途 | v1.2变化 |
|------|------|:--------:|
| **[FEATURES.md](./FEATURES.md)** | 完整功能清单与产品定位 | **重写,突出4大新功能+双版本架构** |
| **[SERVER_DEPLOYMENT.md](./SERVER_DEPLOYMENT.md)** | Web服务端部署详细文档 | **重写,7步部署+express依赖+WHOIS配置** |
| **[PACKAGING_GUIDE.md](./PACKAGING_GUIDE.md)** | 打包工具使用指南 | **重写,v2 GUI + 双版本选择 + 差异对比** |
| **[RELEASE_NOTES.md](./RELEASE_NOTES.md)** | 版本迭代记录与关键变更 | **完全重写,v1.2专属(4大新功能详述)** |
| **[RELEASE_PACKAGE.md](./RELEASE_PACKAGE.md)** | 发布交付清单与核验项 | **更新,双版本交付+v1.2专项核验** |

### 🆕 架构设计文档（内部参考）

| 文档 | 用途 |
|------|------|
| [docs/architecture/双版本架构设计方案.md](../architecture/双版本架构设计方案.md) | 双版本架构技术设计 |
| [docs/architecture/双版本架构使用指南.md](../architecture/双版本架构使用指南.md) | 开发者使用指南 |
| [docs/architecture/文档体系系统性总结报告.md](../architecture/文档体系系统性总结报告.md) | docs1.1 vs docs1.2对比分析 |

### 需求规格文档

| 文档 | 用途 | 状态 |
|------|------|:----:|
| **[PRD_v1.2_UNIFIED.md](./PRD_v1.2_UNIFIED.md)** | **统一需求文档（合并版，推荐使用）** | 🆕 **最新** |
| [1.2需求文档_标准化.md](./1.2需求文档_标准化.md) | PRD标准化需求规格说明书(原始版) | 已合并 |
| [testtools-proxy-api.md](./testtools-proxy-api.md) | TestTools代理API需求文档(原始版) | 已合并 |

> **说明**：`PRD_v1.2_UNIFIED.md` 是由 `1.2需求文档_标准化.md` 与 `testtools-proxy-api.md` 合并而成，并已根据实际代码实现进行一致性修正。建议优先阅读统一版本。

---

## 快速选择

| 你的需求 | 推荐阅读 | 优先级 |
|---------|----------|:------:|
| Windows用户首次使用 | USER_MANUAL_WINDOWS.md | ⭐⭐⭐⭐⭐ |
| Ubuntu桌面用户 | USER_MANUAL_UBUNTU.md | ⭐⭐⭐⭐⭐ |
| 部署Web服务器 | USER_MANUAL_WEB.md → SERVER_DEPLOYMENT.md | ⭐⭐⭐⭐⭐ |
| 使用测速/诊断/WHOIS/IP知识库 | 对应平台手册的"NetTools新功能"章节 | ⭐⭐⭐⭐⭐ |
| 使用TestTools(正则/时间戳/路由/API请求) | 对应平台手册的"TestTools"章节 | ⭐⭐⭐⭐ |
| 打包发布新版本(含双版本) | PACKAGING_GUIDE.md → RELEASE_PACKAGE.md | ⭐⭐⭐⭐ |
| 了解全部功能(含v1.2新增) | FEATURES.md | ⭐⭐⭐⭐ |
| 查看v1.2版本更新详情 | RELEASE_NOTES.md | ⭐⭐⭐⭐ |
| 从v1.1升级到v1.2 | SERVER_DEPLOYMENT.md → "Q13:如何升级" | ⭐⭐⭐ |
| 开发者理解双版本架构 | docs/architecture/双版本架构* | ⭐⭐⭐ |
| 查看详细需求规格 | PRD_v1.2_UNIFIED.md（推荐） | ⭐⭐ |

---

## 📊 文档导航图

```
docs/docs1.2/
├── 📘 用户手册系列 (4份)
│   ├── USER_MANUAL.md          ← 你在这里(索引页)
│   ├── USER_MANUAL_WINDOWS.md   ← Windows桌面版(最详细,~30页)
│   ├── USER_MANUAL_UBUNTU.md    ← Ubuntu桌面版(~25页)
│   └── USER_MANUAL_WEB.md       ← Web服务端版(~35页)
│
├── 📗 参考文档系列 (5份)
│   ├── FEATURES.md              ← 功能清单(15页,含TestTools增强)
│   ├── SERVER_DEPLOYMENT.md     ← 部署文档(20页)
│   ├── PACKAGING_GUIDE.md       ← 打包指南(18页,双版本支持)
│   ├── RELEASE_NOTES.md         ← 发布说明(25页,面向用户)
│   └── RELEASE_PACKAGE.md       ← 交付清单(20页)
│
├── 📙 需求文档系列 (3份)
│   ├── PRD_v1.2_UNIFIED.md      ← 🆕 统一需求文档(推荐,~60页)
│   ├── 1.2需求文档_标准化.md     ← PRD标准版(原始,已合并)
│   └── testtools-proxy-api.md   ← TestTools API需求(原始,已合并)
│
├── 📕 Web部署文档 (1份)
│   └── WEB_README.md            ← 🆕 Web安装包README(面向最终用户)
│
└── 📕 架构文档 (内部参考,3份)
    └── docs/architecture/       ← 双版本架构相关
```

---

## 🆕 v1.2 vs v1.1 文档差异速查

| 维度 | v1.1 文档套件 | v1.2 文档套件 | 变化量 |
|------|--------------|---------------|--------|
| **用户手册数** | 3份 | **4份(+1,新增WEB_README.md)** | 每份增加~10-15页 |
| **参考文档数** | 5份 | **5份(+0,全部重写)** | 全部更新为v1.2内容 |
| **需求文档数** | 0份 | **3份(+3,含统一合并版)** | 新增PRD统一文档 |
| **架构文档数** | 0份 | **3份(+3,全新)** | 双版本架构专属 |
| **总文档数** | 8份 | **19份(+11,+138%)** | 内容量增加约160% |
| **核心新增章节** | 无 | **6个(测速/诊断/WHOIS/IP知识库/TestTools/网络工具组)** | 贯穿所有手册 |
| **打包相关** | 单版本 | **双版本(v1.1/v1.2)** | PACKAGING_GUIDE大幅扩展，修正版本配置路径 |
| **部署相关** | 6步流程 | **7步流程(+依赖检测)** | SERVER_DEPLOYMENT增强 |
| **核验清单** | 基础功能 | **基础+专项(P0/P1/P2)** | RELEASE_PACKAGE细化 |
| **Web安装包文档** | 无 | **WEB_README.md(面向最终用户)** | 🆕 新增 |

---

*文档版本: 2.1 | 最后更新: 2026-05-26 | 适用版本: AutoWin Studio v1.2.1 (Enhanced)*
*上一版本: v1.1 用户手册索引 (2026-05-14)*
