# AutoWin Studio

<p align="center">
  <strong>桌面自动化测试 · 网络诊断 · 运维排障 · 一体化工具平台</strong>
</p>

---

## 📌 项目简介

AutoWin Studio 是一款**跨平台一体化工具平台**，将桌面自动化测试、网络工程工具箱、运维排障套件和配置处理能力整合到统一的产品体系中。

**核心价值**：一套代码，三种形态，覆盖从个人开发到团队协作的全场景需求。

### 🎯 产品定位

| 形态 | 运行环境 | 目标用户 | 核心场景 |
|------|----------|----------|----------|
| **Windows 桌面版** | Electron (Win 10/11 x64) | 测试工程师 / RPA 开发者 | 桌面应用自动化测试 |
| **Ubuntu 桌面版** | Electron (Ubuntu 22.04+/24.04) | Linux 运维工程师 | 网络诊断与系统运维 |
| **Web 服务端版** | Node.js + Express (Linux 服务器) | 团队 / 组织 | 共享工具平台、远程访问 |

---

## 🏗️ 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                     AutoWin Studio 架构                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   前端 UI    │  │  业务逻辑    │  │     工具引擎        │ │
│  │ index.html  │  │ renderer.js │  │ nettools.js         │ │
│  │ styles.css  │  │ api.js      │  │ configDecryptor.js  │ │
│  └──────┬──────┘  └──────┬──────┘  │ helmRunner.js       │ │
│         │                │         └──────────┬──────────┘ │
│  ┌──────┴────────────────┴────────────────────┴──────────┐ │
│  │              兼容层 (web-bridge.js)                    │ │
│  │         桌面端: IPC (Electron)                        │ │
│  │         Web端: HTTP Fetch + SSE                       │ │
│  └───────────────────────┬───────────────────────────────┘ │
│                          │                                 │
│  ┌───────────────────────┴───────────────────────────────┐ │
│  │                   后端服务                             │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │ │
│  │  │ main.js  │  │server.js │  │ routes/           │   │ │
│  │  │(Electron)│  │(Express) │  │ auth/api/monitor  │   │ │
│  │  └──────────┘  └──────────┘  └──────────────────┘   │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  数据来源:                                                  │
│  ├── Windows: PowerShell / Win32 API / UI Automation       │
│  ├── Linux: /proc/* / systemctl / system commands          │
│  ├── 配置: settings.json (授权与配置)                       │
│  └── 日志: server.log + access.log (Web增强版)             │
└─────────────────────────────────────────────────────────────┘
```

### 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| **前端** | HTML5 + CSS3 + JavaScript (原生) | 无框架依赖，轻量高效 |
| **桌面端** | Electron 28+ | 跨平台桌面应用框架 |
| **服务端** | Node.js 18+ / Express 4.x | Web 服务端运行时 |
| **构建工具** | electron-builder | 多平台打包 |
| **包管理** | npm | 依赖管理 |
| **国际化** | 自定义 I18N 方案 | 中文/英文双语支持 |

---

## ✨ 功能全景图

### 核心能力矩阵（三平台对比）

| 功能模块 | Windows 桌面版 | Ubuntu 桌面版 | Web 服务端版 |
|:--------|:-------------:|:------------:|:-----------:|
| **TestTools — 自动化测试** ||||
| ├─ 桌面自动化工作台 | ✅ | ❌ | ❌ |
| ├─ 元素拾取器 | ✅ | ❌ | ❌ |
| ├─ 操作录制回放 | ✅ | ❌ | ❌ |
| ├─ 浏览器调试 | ✅ (4引擎) | ✅ (3引擎) | ❌ |
| ├─ Agent 助手 | ✅ | ✅ | ✅ |
| ├─ JSON 工具箱 | ✅ | ✅ | ✅ |
| ├─ SQL 格式化 | ✅ | ✅ | ✅ |
| ├─ 密码生成器 | ✅ | ✅ | ✅ |
| └─ 代码加解密 | ✅ | ✅ | ✅ |
| **NetTools — 网络工程** ||||
| ├─ Ping (SSE流式) | ✅ | ✅ | ✅ |
| ├─ DNS 查询 | ✅ | ✅ | ✅ |
| ├─ 端口扫描 | ✅ | ✅ | ✅ |
| ├─ Traceroute | ✅ | ✅ | ✅ |
| ├─ 网络监控 | ✅ | ✅ | ✅ |
| ├─ 测网速 (v1.2增强引擎) | ✅ | ✅ | ✅ |
| ├─ 网络诊断 (v1.2新增) | ✅ | ✅ | ✅ |
| ├─ WHOIS 域名查询 (v1.2新增) | ✅ | ✅ | ✅ |
| ├─ IP/MAC/子网工具 | ✅ | ✅ | ✅ |
| ├─ RFC/端口/HTTP参考 | ✅ | ✅ | ✅ |
| └─ 正则表达式测试 | ✅ | ✅ | ✅ |
| **OpstTools — 运维排障** ||||
| ├─ 沙箱日志分析 | ✅ | ❌ | ❌ |
| ├─ 配置文件解密 | ✅ | ✅ | ✅ |
| ├─ Linux 命令库 | ✅ | ✅ | ✅ |
| └─ Helm Chart 生成器 | ✅ | ✅ | ✅ |
| **监控与日志** ||||
| ├─ 服务器监控平台 | ✅ (Win) | ✅ (Linux) | ✅ (Linux) |
| ├─ 应用日志 | ✅ | ✅ | ✅ |
| └─ 访问日志审计 | ✅ | ✅ | ✅ **增强版** |
| **通用功能** ||||
| ├─ 多语言切换 (中/英) | ✅ | ✅ | ✅ |
| ├─ 主题切换 (浅/深/跟随) | ✅ | ✅ | ✅ |
| ├─ 远程访问 | ❌ | ❌ | ✅ |
| └─ 多用户并发 | 单机 | 单机 | ✅ 天然支持 |

> ⚠️ **执行位置说明**：
> - 桌面版：所有命令在**本机**执行
> - Web 版：NetTools/Opstools 在**服务器侧**执行，结果反映服务器到目标的连通性

---

## 🚀 快速开始

### 环境要求

| 要求 | 最低版本 | 推荐版本 |
|------|----------|----------|
| Node.js | >= 18.x | 20 LTS |
| npm | 随 Node.js | 最新稳定版 |
| Git | 最新版 | 最新版 |
| Python (可选) | 3.8+ | 3.12 (Windows 内置) |

### 安装与开发

```bash
# 1. 克隆仓库
git clone <repository-url>
cd autowin-studio

# 2. 安装依赖
npm install

# 3. 安装 Python 依赖（可选，用于自动化测试）
python -m pip install -r requirements.txt

# 4. 启动开发模式
npm run dev                  # Windows 桌面版 (Electron)
npm run dev:web              # Web 服务端 (模拟 Ubuntu 环境)
```

### Web 开发模式说明

`npm run dev:web` 会启动一个本地 Web 服务器，模拟 Ubuntu 部署环境：

**特性：**
- 🌐 自动在 `http://localhost:8680` 启动服务
- 📁 使用 `.dev-data/` 目录存储数据（不会影响正式部署）
- 🐧 模拟 Linux/Web 平台行为（请求监控等功能自动禁用）
- 🚀 自动打开浏览器访问
- 💾 开发数据独立存储，可随时删除 `.dev-data/` 重置

**使用场景：**
- 前端 UI 开发调试
- API 接口测试
- Ubuntu/Web 版功能验证
- 路由管理、网络工具等后端功能测试

### 可用命令

```bash
# 开发模式
npm run dev                  # 启动 Windows 桌面版开发模式
npm run dev:web              # 启动 Web 服务端开发模式 (http://localhost:8680)

# 打包构建
npm run packagerGUI          # 打开可视化打包工具（推荐）⭐
npm run dist                 # 构建 Windows 桌面包
npm run dist:linux           # 构建 Ubuntu 桌面包
npm run dist:web             # 构建 Web Server tar.gz

# 密钥生成
npm run license:generate -- --plan PRO --days 365    # 一年有效期
npm run license:generate -- --plan PRO --permanent   # 永久授权
```
### 开发测试快速密钥

```
<Modalities>
<Modality ID="1">
<ShortCaption>AUTOWINSTUDIOPRO2026</ShortCaption>
</Modality>
</Modalities>

```
---

## 📖 文档导航

### 用户手册（按平台）

| 文档 | 内容 | 适用人群 |
|------|------|----------|
| [USER_MANUAL_WINDOWS.md](docs/docs1.2/USER_MANUAL_WINDOWS.md) | Windows 桌面版完整手册 | Windows 用户 |
| [USER_MANUAL_UBUNTU.md](docs/docs1.2/USER_MANUAL_UBUNTU.md) | Ubuntu 桌面版完整手册 | Linux 桌面用户 |
| [USER_MANUAL_WEB.md](docs/docs1.2/WEB_README.md) | Web 服务端版完整手册 | 运维部署人员 |

### 参考文档

| 文档 | 内容 |
|------|------|
| [FEATURES.md](docs/docs1.2/FEATURES.md) | 完整功能清单与技术细节 |
| [SERVER_DEPLOYMENT.md](docs/docs1.2/SERVER_DEPLOYMENT.md) | Web 服务端详细部署指南 |
| [PACKAGING_GUIDE.md](docs/docs1.2/PACKAGING_GUIDE.md) | 打包工具使用指南（含环境检测） |
| [RELEASE_NOTES.md](docs/docs1.2/RELEASE_NOTES.md) | 版本迭代记录与关键变更 |
| [RELEASE_PACKAGE.md](docs/docs1.2/RELEASE_PACKAGE.md) | 发布交付清单与核验项 |

> 💡 **快速选择**：首次使用请查看对应平台的用户手册；打包发布请查看 PACKAGING_GUIDE.md。

---

## 📜 版本历史

### v1.2.1 (当前版本) — 2026-05-27

**🔴 关键 Bug 修复**
- ✅ 修复 Windows Traceroute/Ping 中文乱码（"毫秒"显示为◆）— Windows 命令输出优先 GBK 解码
- ✅ 修复日志时间比正常少8小时（UTC与本地时间偏差）— 新增 `toLocalISOString()` 统一本地时间
- ✅ 修复 Web 端升级后配置和授权信息丢失 — 环境变量名修正 + 多路径配置备份恢复
- ✅ 移除路由管理中重复的路径追踪功能（与 Traceroute 冗余）
- ✅ 修复 Linux Web 端 Traceroute 启动失败（自动安装 traceroute 等系统依赖）
- ✅ 修复 Windows 便携包打包被杀毒软件锁定卡住（自动清理旧产物）

**📦 交付产物**
- Windows: `setup.exe` + `portable.exe`
- Ubuntu: `.AppImage` + `.deb`
- Web: `autowin-studio-server-1.2.1-linux-x64.tar.gz`

---

### v1.2.0 — 2026-05-18

**🆕 新功能**
- ✨ 测速引擎重写（多节点并行测速，准确度提升至误差<15%）
- ✨ 网络诊断功能（8站批量检测 + 0-100分健康评分系统）
- ✨ SVG 仪表盘可视化（精美弧形动画仪表盘，实时显示测速结果）
- ✨ WHOIS 域名查询（查询域名注册信息、隐私保护状态等）

**🔧 重要改进**
- 🔧 双版本架构支持（v1.1 稳定版 / v1.2 增强版并行维护）
- 🔧 VersionManager 版本管理系统（versions/ 配置驱动）
- 🔧 v2 可视化打包 GUI（版本选择、分支切换、环境检测一体化）

---

### v1.1.1 — 2026-05-14

**🆕 新功能**
- ✨ 可视化打包工具环境自动检测与一键修复
- ✨ Web 端增强日志系统（访问日志审计 + IP 追踪）
- ✨ 三平台独立用户手册体系

**🔧 重要改进**
- 🔧 安装脚本优化：单一端口 `8680`，Nginx 可选
- 🔧 全局多语言切换后自动刷新页面
- 🔧 监控平台全字段国际化
- 🔧 许可证到期时间计算修正

**🐛 Bug 修复**
- ✅ 修复 `DEFAULTS_PUBLIC_PORT` 变量未定义错误
- ✅ 修复 Web 端日志页面无法显示
- ✅ 修复安装包脚本权限问题
- ✅ 修复 Shell 脚本 CRLF/LF 格式问题

**📦 交付产物**
- Windows: `setup.exe` + `portable.exe`
- Ubuntu: `.AppImage` + `.deb`
- Web: `autowin-studio-server-1.1.1-linux-x64.tar.gz`

---

### v1.0.0 — 2026-04-28

**🎉 首个正式发布版本**

**核心功能**
- ✅ Windows 桌面自动化测试 IDE 完整闭环
- ✅ 目标窗口识别与 UI 元素树读取
- ✅ 元素拾取器（类似开发者工具）
- ✅ 操作录制与回放
- ✅ Python 自动化脚本生成
- ✅ 浏览器调试（Chromium + IE/Chrome/Firefox）
- ✅ Windows 沙箱日志分析
- ✅ Agent 助手（面向 AI 编码助手）
- ✅ NetTools 网络工具箱（18+ 工具）
- ✅ Opstools 运维工具集
- ✅ 密钥注册与激活流程

**技术特性**
- 基于 Electron 的桌面应用
- UI Automation + Win32 API 双引擎
- 内置 Python 3.12 运行时
- 浅色/深色/跟随系统主题
- 离线授权机制

**已知限制**
- 仅支持 Windows 平台
- 复杂自绘控件识别有限
- OCR 和图像识别待扩展

---

## 🔄 版本演进路径

```
v1.0.0 (2026-04-28)
  └─ Windows 档面版首发
      ├── 桌面自动化测试完整闭环
      ├── NetTools / Opstools 工具集
      └─ 单机授权模式

v1.1.1 (2026-05-14)
  ├─ 多平台扩展
  │   ├── 新增 Ubuntu 桌面版
  │   └─ 新增 Web 服务端版
  ├─ 功能增强
  │   ├── 可视化打包工具（含环境检测）
  │   ├── 增强日志系统（IP追踪）
  │   └─ 文档体系重构（三份独立手册）
  └─ 体验优化
      ├── 全局国际化完善
      ├── 安装脚本优化
      └─ Bug 修复（10+ 项）

v1.2.0 (2026-05-18)
  ├─ 网络工具增强
  │   ├── 测速引擎重写（多节点并行）
  │   ├── 网络诊断功能（健康评分）
  │   ├── WHOIS 域名查询
  │   └─ SVG 仪表盘可视化
  └─ 架构升级
      ├── 双版本架构（v1.1/v1.2 并行维护）
      ├── VersionManager 版本管理系统
      └─ v2 打包 GUI（分支切换+版本选择）

v1.2.1 (2026-05-27) ← 当前版本
  ├─ 关键 Bug 修复（6项）
  │   ├── Windows 中文乱码修复（GBK编码）
  │   ├── 日志时间偏差8小时修复
  │   ├── Web升级配置保留增强
  │   ├── 路径追踪去重清理
  │   ├── Linux Traceroute依赖自动安装
  │   └─ 便携包杀毒软件锁定修复
  └─ 编码与时区统一处理

未来规划 (Roadmap)
  ├── macOS 桌面版（评估中）
  ├── Web 多租户隔离
  ├── Helm Chart 仓库集成
  ├── 自动化测试报告生成
  └─ 插件机制（第三方扩展）
```

---

## 🛠️ 开发指南

### 项目结构

```
autowin-studio/
├── src/
│   ├── main/               # Electron 主进程（当前活跃开发）
│   │   ├── main.js         # 主入口、窗口管理、IPC
│   │   ├── nettools.js     # NetTools 后端实现（Ping/DNS/Traceroute等）
│   │   ├── route-manager.js    # 路由管理
│   │   ├── proxy-server.js     # 代理服务器
│   │   ├── log-analyzer.js     # 日志分析
│   │   └── ca-manager.js       # 证书管理
│   ├── renderer/           # 前端渲染进程
│   │   ├── index.html      # 主界面
│   │   ├── renderer.js     # 业务逻辑
│   │   ├── nettools.js     # NetTools 前端交互
│   │   └── styles.css      # 样式文件
│   ├── server/             # Web 服务端（仅 Web 版使用）
│   │   ├── server.js       # Express 主入口
│   │   ├── web-bridge.js   # API 兼容层
│   │   └── routes/         # API 路由（auth/api/monitor/packager）
│   ├── shared/             # 共享模块
│   │   ├── license.js      # 许可证验证
│   │   ├── configDecryptor.js  # 配置解密
│   │   └── helmRunner.js   # Helm 执行器
│   ├── common/             # 公共代码（数据/工具）
│   │   ├── data/           # 静态数据（oui-db、端口表等）
│   │   └── utils/          # 公共工具函数
│   ├── overlay/            # 覆盖层（元素拾取器）
│   ├── v1.1/               # v1.1 稳定版快照（main.js + preload.js）
│   └── v1.2/               # v1.2 增量代码
│       ├── main.js         # v1.2主入口覆盖
│       ├── preload.js      # v1.2预加载覆盖
│       └── nettools/tools/ # v1.2新增工具模块
│           ├── speedtest-engine.js  # 测速引擎
│           ├── diagnosis.js         # 网络诊断
│           ├── whois.js             # WHOIS查询
│           ├── route-manager.js     # 路由管理(Linux)
│           └── ...
├── versions/               # 版本配置（VersionManager驱动）
│   ├── v1.1.json           # v1.1版本定义
│   ├── v1.2.json           # v1.2版本定义
│   └── current-version.json
├── scripts/                # 开发辅助脚本
│   └── dev-web.js          # Web 开发模式启动脚本
├── build/                  # 构建脚本
│   ├── packager-gui.*      # 可视化打包工具（v1）
│   ├── packager-gui-v2.html # 打包工具v2界面
│   ├── VersionManager.js   # 版本管理器
│   ├── AutoWinPackager.js  # 自动化打包核心
│   └── package-*.js        # 平台打包脚本
├── deploy/                 # 部署脚本
│   ├── install.sh          # Linux 安装/升级脚本
│   └── uninstall.sh        # 卸载脚本
├── docs/                   # 文档
│   ├── docs1.0/            # v1.0.0 版本文档
│   ├── docs1.1/            # v1.1.1 版本文档
│   └── docs1.2/            # v1.2.x 版本文档（当前）
├── release/                # 打包产物输出目录
├── package.json
├── requirements.txt        # Python 依赖
└── README.md               # 本文件
```

### 开发模式说明

#### Windows 桌面版开发

```bash
npm run dev
```

启动 Electron 应用，支持热重载（修改前端代码后自动刷新）。

#### Web 服务端开发

```bash
npm run dev:web
```

启动 Express 服务器，默认监听 `http://localhost:8680`。

**工作原理：**
- 使用源码直接运行服务器（无需打包）
- 自动注入 `__AUTOWIN_WEB_EDITION__` 标记，模拟 Ubuntu/Web 平台环境
- 开发数据存储在 `.dev-data/` 目录（独立于正式部署数据）
- 启动后自动打开浏览器访问

**开发流程：**
```bash
# 1. 启动开发服务器
npm run dev:web

# 2. 在浏览器中访问 http://localhost:8680

# 3. 修改前端代码后刷新页面即可看到更新

# 4. 修改后端代码需要重启服务器 (Ctrl+C → npm run dev:web)

# 5. 完成开发后停止服务器 (Ctrl+C)
```

**自定义配置：**
```bash
# 自定义端口
set AUTOWIN_PORT=9000 && npm run dev:web

# 自定义数据目录
set AUTOWIN_DATA_DIR=./my-test-data && npm run dev:web

# 重置所有开发数据
rm -rf .dev-data/
```

### 代码规范

- **前端**：原生 JavaScript，无框架依赖
- **样式**：CSS3，支持浅色/深色主题变量
- **国际化**：使用自定义 I18N 函数，翻译 key 统一管理
- **命名约定**：
  - CSS 类名：kebab-case (`main-container`)
  - JS 函数：camelCase (`handleClick`)
  - JS 常量：UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`)
  - 文件名：kebab-case (`net-tools.js`)

---

## 📊 项目统计

| 指标 | 数值 |
|------|------|
| **总代码行数** | ~25,000+ 行 |
| **功能模块** | 6 大模块，40+ 子功能 |
| **支持平台** | 3 个（Windows/Ubuntu/Web） |
| **文档数量** | 15+ 份（用户手册 + 参考文档） |
| **支持语言** | 中文 / 英文 |
| **当前版本** | v1.2.1 (Stable) |
| **首个版本** | v1.0.0 (2026-04-28) |
| **最新稳定版** | v1.2.1 (2026-05-27) |

---

## 🤝 贡献指南

欢迎贡献代码、文档或 Bug 反馈！

### 提交 Issue

- 使用清晰的问题描述
- 附上复现步骤和环境信息
- 截图或日志有助于快速定位

### 提交 PR

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

### 代码审查标准

- ✅ 代码风格一致
- ✅ 注释清晰（如有必要）
- ✅ 国际化支持（新增 UI 文本需添加中英文翻译）
- ✅ 跨平台兼容性（如涉及平台特定代码）
- ✅ 无明显性能问题

---

## 📄 许可证

本项目采用商业许可证。详见 [LICENSE](LICENSE) 文件。

---

## 📞 联系方式

- **问题反馈**: 请提交 GitHub Issue
- **功能建议**: 欢迎 Discussion 讨论
- **技术支持**: 查看 [用户手册](docs/docs1.2/USER_MANUAL_WINDOWS.md) 或 [FAQ](docs/docs1.2/WEB_README.md#十-常见问题)

---

<div align="center">

**AutoWin Studio** — 让自动化更简单，让运维更高效 ⚡

*当前版本: v1.2.1 | 最后更新: 2026-05-27*

</div>
