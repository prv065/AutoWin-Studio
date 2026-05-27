# AutoWin Studio v1.2 打包指南

本文档详细介绍 AutoWin Studio **v1.2 增强版**的打包类型、打包方式、**双版本架构支持**和**环境检测功能**。

> **推荐使用可视化打包工具（GUI v2）**，新增**双版本选择功能**（v1.1稳定版 / v1.2增强版），内置环境自动检测与一键修复功能。

---

## 🆕 零、v1.2 双版本架构概览

### 架构设计

```
AutoWin Studio 项目根目录
├── src/
│   ├── common/                    # 🔵 公共代码 (两版本共享)
│   │   ├── utils/
│   │   ├── components/
│   │   └── shared-modules/
│   ├── v1.1/                      # 🟢 v1.1 版本特定代码
│   │   └── nettools/tools/        # (原有17个工具)
│   └── v1.2/                      # 🔴 v1.2 版本特定代码
│       └── nettools/tools/
│           ├── speedtest-engine.js  # 🆕 重写测速引擎
│           ├── diagnosis.js         # 🆕 网络诊断
│           ├── whois.js             # 🆕 WHOIS查询
│           └── ip-knowledge.js      # 📚 IP知识库
└── build/
    ├── VersionManager.js          # 🆕 版本管理器
    ├── AutoWinPackager.js         # 🔄 增强的打包工具
    └── packager-gui-v2.html      # 🆕 v2 GUI界面
```

### 版本对比速查表

| 维度 | v1.1 (稳定版 Stable) | v1.2 (增强版 Enhanced) |
|------|---------------------|------------------------|
| **状态** | ✅ 生产就绪 | 🚀 新功能测试中 |
| **NetTools工具数** | 18个基础工具 | 21+个(含4个新/重写) |
| **测速引擎** | 基础版(浏览器→服务器) | 🔴 多节点并行+真实带宽 |
| **网络诊断** | ❌ 无 | 🆕 8站批量+健康评分 |
| **WHOIS查询** | ❌ 无 | 🆕 域名信息+隐私识别 |
| **IP知识库** | 基础概念 | 📚 RFC1918+特殊地址详解 |
| **UI可视化** | 数字+文字 | 🎨 SVG仪表盘+动画反馈 |
| **目标用户** | 生产环境日常使用 | 功能尝鲜/技术预览 |
| **稳定性** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |

---

## 一、环境自动检测（推荐）

### 功能概述

可视化打包工具 v2（`npm run packagerGUI`）在启动时会**自动检测当前运行环境**，判断是否满足各平台的打包条件，并给出明确的提示和修复建议。

#### 🆕 v1.2 新增: 版本识别与代码合并机制

```
用户选择 "v1.2 (增强版)"
     ↓
VersionManager 加载 versions/v1.2.json
     ↓
读取公共代码: src/common/**/*
     ↓
读取版本特定代码: src/v1.2/**/*
     ↓
动态合并 → 生成临时构建目录
     ↓
执行 electron-builder 打包
     ↓
输出: AutoWin Studio-1.2.0-x64-setup.exe
```

### 检测内容矩阵

| 环境项 | Windows 打包 | Ubuntu 桌面版打包 | Web Server 打包 | v1.2特殊要求 |
|--------|:-----------:|:----------------:|:--------------:|:------------:|
| **Node.js >= 18** | ✅ 必需 | ✅ 必需 | ✅ 必需 | - |
| **npm** | ✅ 必需 | ✅ 必需 | ✅ 必需 | - |
| **Git** | ✅ 必需 | ✅ 必需（可自动安装） | ✅ 必需（Linux 可自动安装） | 用于版本管理 |
| **electron-builder** | ✅ 必需（可自动安装） | ✅ 必需（可自动安装） | ❌ 不需要 | - |
| **NSIS 工具** | ⚪ 可选（有内置版本） | ❌ 不适用 | ❌ 不适用 | - |
| **dpkg-deb** | ❌ 不适用 | ⚪ 可选（可自动安装） | ❌ 不适用 | - |
| **tar 命令** | ❌ 不适用 | ❌ 不适用 | ✅ 必需（Linux 可自动安装） | - |
| **express 依赖** | ❌ 不适用 | ❌ 不适用 | ✅ 必需（可自动安装） | WHOIS代理需要 |
| **Python 运行时** | ⚪ 可选 | ⚪ 可选（可自动安装） | ❌ 不适用 | - |
| **src/v1.2 目录完整性** | ✅ v1.2必需 | ✅ v1.2必需 | ✅ v1.2必需 | **🆕 新增检查项** |
| **versions/v1.2.json 配置文件** | ✅ v1.2必需 | ✅ v1.2必需 | ✅ v1.2必需 | **🆕 新增检查项（核心配置）** |

### 各平台支持矩阵

| 当前系统 | 可打 Windows 包(v1.1) | 可打 Windows 包(v1.2) | 可打 Ubuntu 桌面包(v1.1) | 可打 Ubuntu 桌面包(v1.2) | 可打 Web 包 |
|---------|:---------------------:|:---------------------:|:-----------------------:|:-----------------------:|:----------:|
| **Windows** | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Ubuntu 桌面版** | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Ubuntu Server / 其他 Linux** | ❌ | ❌ | ⚠️ 需桌面环境 | ⚠️ 需桌面环境 | ✅ |
| **macOS** | ❌ | ❌ | ❌ | ❌ | ✅ |

### 使用流程（含版本选择）

```
1. 启动打包工具 v2
   └─ npm run packagerGUI

2. 自动执行环境检测
   ├─ 检测 Node.js、npm、Git 版本
   ├─ 检测 electron-builder 等依赖
   ├─ 🆕 检测 src/v1.2/ 目录完整性
├─ 🆕 读取 versions/v1.2.json 版本配置文件
└─ 显示检测结果面板

3. 选择目标版本（🆕 新步骤）
   ├─ ● v1.1 (稳定版) Stable
   │   └─ 基础网络工具箱，17个常用工具，适合生产环境
   └─ ○ v1.2 (增强版) Latest
       └─ 新增测速引擎、网络诊断、WHOIS等功能

4. 选择目标平台卡片
   ├─ 绿色边框 = 环境满足，可直接打包
   ├─ 红色边框 = 缺少必需依赖
   └─ 点击查看详细依赖列表

5. 查看版本详情（🆕 新功能）
   ├─ 左侧面板显示选中版本的功能列表
   ├─ 右侧面板显示版本详细信息:
   │   ├─ 版本号 / 代号 / 发布日期
   │   ├─ 功能数量统计
   │   ├─ 新功能列表（带优先级标签）
   │   └─ 与另一版本的差异对比
   └─ 点击"版本差异"按钮查看完整diff

6. 处理依赖问题（如有）
   ├─ 方式 A：点击「🔧 一键修复」自动安装可修复的依赖
   ├─ 方式 B：按提示手动安装缺失的环境
   └─ 修复后点击「🔄 重新检测」

7. 配置并开始打包
   └─ 正常填写配置 → 开始打包
```

### 🆕 版本详情面板示例

```
┌─────────────────────────────────────┬──────────────────────────────┐
│  🔖 选择版本                          │  📋 版本详情                   │
│                                      │                              │
│  ● v1.1 (稳定版)                     │  🟢 v1.1.1 (Stable)          │
│    基础网络工具箱，17个常用工具        │  ────────────────────────    │
│                                      │  发布日期: 2026-05-14         │
│  ○ v1.2 (增强版)                     │  功能总数: 18 个              │
│    新增测速引擎、网络诊断、WHOIS等功能   │  状态: ✅ 生产就绪            │
│                                      │                              │
│                                      │  🆕 本版本无新增功能           │
│                                      │  (基于v1.0的稳定迭代)          │
│                                      │                              │
│                                      │  [🔄 切换到v1.2]             │
│                                      │  [📊 查看完整差异]            │
└─────────────────────────────────────┴──────────────────────────────┘
```

### 一键修复能力

以下依赖可通过工具**自动安装**：

| 依赖 | 安装命令 | 适用平台 | 版本特殊说明 |
|------|----------|----------|-------------|
| electron-builder | `npm install electron-builder --save-dev` | Windows / Linux | - |
| Git (Linux) | `sudo apt-get install -y git` | Linux | v1.2版本管理需要 |
| dpkg-deb | `sudo apt-get install -y dpkg-dev` | Linux | - |
| express (Web) | `npm install express cors cookie-parser multer --save` | 全平台 | **WHOIS代理层需要** |
| Python3 (Linux) | `sudo apt-get install -y python3 python3-pip` | Linux | - |

> **注意**：Node.js 和 npm 无法通过工具自动安装，需用户手动安装。Windows 用户访问 [nodejs.org](https://nodejs.org)，Linux 用户使用包管理器或 nvm。
>
> **v1.2 特殊注意**：如果选择打包 v1.2 版本，工具会额外检查 `versions/v1.2.json` 配置文件是否存在且格式正确，以及 `src/v1.2/` 目录是否包含必要的源码文件。如果缺失，会提示错误并建议先完成 v1.2 的开发工作。

### 手动环境检查命令

如需在命令行中快速检查环境：

```bash
# 检查基础环境
node --version    # 需要 >= 18.x
npm --version
git --version

# 检查 npm 依赖
ls node_modules/electron-builder/package.json && echo "electron-builder OK"
ls node_modules/express/package.json && echo "express OK"

# 🆕 v1.2 特殊检查：验证版本配置文件
test -f versions/v1.2.json && echo "v1.2 version config OK"
test -f versions/v1.1.json && echo "v1.1 version config OK"

# 检查系统工具（Linux）
which dpkg-deb && echo "dpkg-deb OK"
which tar && echo "tar OK"
python3 --version && echo "python3 OK"

# 检查项目完整性
test -f src/server/server.js && test -f src/renderer/index.html && echo "Source OK"
```

---

## 二、打包类型

AutoWin Studio 支持两种打包类型，可根据需求选择：

### 1. 安装包 (Setup Package)

**文件格式：**
- **Windows**: `AutoWin Studio-{version}-x64-setup.exe`
- **Linux**: `AutoWin Studio-{version}-x64.AppImage`

**特点：**
- 需要安装后才能使用
- 会在系统注册表中注册应用
- 会创建开始菜单快捷方式
- 支持桌面快捷方式创建
- 提供标准的安装/卸载流程

**适用场景：**
- 正式发布给用户使用
- 需要完整的安装体验
- 需要在系统层面集成

### 2. 便携包 (Portable Package)

**文件格式：**
- **Windows**: `AutoWin Studio-{version}-x64-portable.exe`
- **Linux**: `AutoWin Studio-{version}-x64.deb`

**特点：**
- 无需安装，双击即可运行
- 自解压到临时目录运行
- 不写入系统注册表
- 不创建快捷方式
- 绿色便携，便于携带

**适用场景：**
- 测试和调试
- 临时使用场景
- U 盘携带使用
- 需要快速启动

### 🆕 3. Web Server 部署包 (Deployment Package)

**文件格式：**
- **通用**: `autowin-studio-server-{version}-{target}.tar.gz`

**特点：**
- 包含完整的 Node.js 服务端代码
- 内置 Express HTTP 服务器
- 支持 systemd 服务管理
- 可选 Nginx 反向代理配置
- 适合团队共享部署

**适用场景：**
- 团队内部工具共享
- 远程访问需求
- 多用户并发使用
- 无桌面环境的Linux服务器

**产物内容：**
```
autowin-studio-server-v1.2.0-linux-x64.tar.gz
├── server.js                  # Express 主入口
├── package.json               # 依赖清单
├── deploy/
│   └── install.sh             # 安装脚本
├── config/
│   └── default.json           # 默认配置
└── public/                    # 前端静态资源
    └── index.html
```

---

## 三、打包方式

AutoWin Studio 提供三种打包方式，满足不同使用场景：

### 方式一：交互式命令行打包

**命令：**
```bash
npm run packager
# 或
npm run dist:interactive
```

**特点：**
- 交互式问答形式
- 提供默认值，按回车使用默认配置
- 支持自定义所有配置项
- 打包前显示配置预览

**🆕 v1.2 新增配置项：**

| 配置项 | 默认值 | 说明 | v1.2变化 |
|--------|--------|------|:--------:|
| Product Name | AutoWin Studio | 产品名称 | - |
| App ID | com.autowin.studio | 应用标识符 | - |
| Target Platform | 自动检测 | Windows/Linux/Web | - |
| Target Version | v1.2 | **🆕 目标版本(v1.1或v1.2)** | **新增** |
| Version | 1.2.0 | 版本号 | 默认值变更 |
| Source Branch | 当前分支 | Git 分支 | - |
| Output Directory | release | 输出目录 | - |
| Output Setup | Yes | 是否输出安装包 | - |
| Output Portable | Yes | 是否输出便携包 | - |
| Skip Python | No | 是否跳过 Python 运行时准备 | - |
| Refresh Python | No | 是否强制刷新 Python 运行时 | - |

**示例流程（v1.2）：**
```
============================================================
    AutoWin Studio Interactive Packager v2
============================================================

[Basic Information]
Product Name (default: AutoWin Studio): 
App ID (default: com.autowin.studio): 
Target Platform:
  1. Windows (setup.exe / portable.exe) (default)
  2. Linux / Ubuntu (AppImage / deb)
  3. Web Server (tar.gz)
Select [1-3]: 

[🆕 Version Selection]
Target Version:
  1. v1.1 (Stable) - 18 tools, production ready
  2. v1.2 (Enhanced) - 21+ tools, new features (default)
Select [1-2]: 

Version (default: 1.2.0): 

[Output Configuration]
Output Directory (default: release): 
Output Setup Package (setup.exe) (default: Y) [Y/n]: 
Output Portable Package (portable.exe) (default: Y) [Y/n]: 

[Advanced Options]
Skip Python Runtime Preparation (default: N) [Y/n]: 

============================================================
Packaging Configuration Preview:
============================================================
  Product Name:     AutoWin Studio
  App ID:           com.autowin.studio
  Target Platform:  win
  Target Version:   v1.2 (Enhanced)
  Version:          1.2.0
  Output Directory: release
  Output Setup:     Yes
  Output Portable:  Yes
============================================================
Confirm to start packaging (default: Y) [Y/n]: 

🚀 Starting packaging for v1.2 (Enhanced)...
✓ Loading version config from src/v1.2/version-config.json
✓ Merging common code from src/common/
✓ Merging v1.2 specific code from src/v1.2/
✓ Running electron-builder...
```

### 方式二：图形化界面打包 v2（推荐 ⭐🆕）

**命令：**
```bash
npm run packagerGUI
```

**🆕 v1.2 新增特性：**

#### 核心升级点

1. **🔖 双版本选择面板**
   - 单选按钮切换 v1.1 / v1.2
   - 实时显示每个版本的功能列表
   - 版本徽章标识（Stable / Latest）

2. **📋 版本详情侧边栏**
   - 动态展示选中版本的详细信息
   - 版本号、代号、发布日期、功能统计
   - 新功能列表（带优先级P0/P1/P2标签）
   - 一键切换到另一个版本查看

3. **🔄 版本差异对比**
   - 点击"查看完整差异"按钮
   - 以表格形式对比两个版本的功能差异
   - 高亮显示新增/修改/删除的功能
   - 支持导出差异报告

4. **🎨 界面视觉升级**
   - 更现代的设计语言（圆角卡片、渐变色）
   - 版本卡片带有状态指示灯（绿/红）
   - 平滑过渡动画效果
   - 响应式布局适配不同屏幕尺寸

**界面布局：**
```
┌──────────────────────────────────────────────────────────────┐
│  📦 AutoWin Studio Packager v2                               │
├──────────────────────────────┬───────────────────────────────┤
│                              │                               │
│  ┌──────────────────────┐   │  ┌─────────────────────────┐  │
│  │ 🔖 选择版本            │   │  │ 📋 版本详情              │  │
│  │                      │   │  │                         │  │
│  │ ● v1.1 (稳定版)       │   │  │ 🟢 v1.2.0 (Enhanced)  │  │
│  │   Stable              │→  │  │ ─────────────────── │  │
│  │                      │   │  │ 发布日期: 2026-05-18   │  │
│  │ ○ v1.2 (增强版)       │   │  │ 功能总数: 21+ 个       │  │
│  │   Latest              │   │  │ 状态: 🚀 新功能测试中    │  │
│  │                      │   │  │                         │  │
│  └──────────────────────┘   │  │ 🆕 新增功能 (4项):      │  │
│                              │  │ • 测速引擎重写 [P0]    │  │
│  ┌──────────────────────┐   │  │ • 网络诊断 [P0]        │  │
│  │ 🖥️ 目标平台            │   │  │ • WHOIS查询 [P2]      │  │
│  │                      │   │  │ • IP知识库扩展 [P2]    │  │
│  │ [Windows✓]           │   │  │                         │  │
│  │ [Ubuntu ]            │   │  │ [🔄 切换到v1.1]        │  │
│  │ [Web ✓]              │   │  │ [📊 查看完整差异]       │  │
│  └──────────────────────┘   │  └─────────────────────────┘  │
│                              │                               │
│  ┌──────────────────────┐   │  ┌─────────────────────────┐  │
│  │ 🔍 环境检测结果        │   │  │ 📝 打包日志             │  │
│  │                      │   │  │                         │  │
│  │ ✅ Node.js 20.x      │   │  │ > npm run packagerGUI   │  │
│  │ ✅ npm 10.x          │   │  │ > Environment check...  │  │
│  │ ✅ Git 2.43.x        │   │  │ > Loading v1.2 config.. │  │
│  │ ✅ electron-builder  │   │  │ > Merging code...       │  │
│  │ ⚠️ Python (可选)     │   │  │ > Building...          │  │
│  │                      │   │  │                         │  │
│  └──────────────────────┘   │  └─────────────────────────┘  │
│                              │                               │
│  [🔧 一键修复]  [🚀 开始打包] │                               │
└──────────────────────────────┴───────────────────────────────┘
```

### 方式三：参数式命令行打包

**命令：**
```bash
npm run packager:cli [参数]
# 或
npm run dist [参数]
# 或
node build/package.js [参数]
```

**🆕 v1.2 新增参数：**

| 参数 | 说明 | 示例 | v1.2变化 |
|------|------|------|:--------:|
| `--dir` | 只打包目录，不生成安装包 | `--dir` | - |
| `--prepare-only` | 仅准备运行时，不打包 | `--prepare-only` | - |
| `--skip-python` | 跳过 Python 运行时准备 | `--skip-python` | - |
| `--refresh-python` | 强制刷新 Python 运行时 | `--refresh-python` | - |
| `--product-name` | 设置产品名称 | `--product-name "My App"` | - |
| `--app-id` | 设置应用 ID | `--app-id "com.myapp.studio"` | - |
| `--version` | 设置版本号 | `--version 1.2.0` | 默认值变更 |
| `--icon` | 设置图标文件路径 | `--icon ./my-icon.ico` | - |
| `--output` | 设置输出目录 | `--output ./dist` | - |
| `--platform` | 设置目标平台 | `--platform win` | - |
| `--targets` | 设置输出目标（逗号分隔） | `--targets nsis,portable` | - |
| **`--target-version`** | **🆕 设置目标版本(v1.1/v1.2)** | **`--target-version v1.2`** | **新增** |

**平台选项：**
- `win` - Windows（默认，当前为 Windows 时）
- `linux` - Linux / Ubuntu
- `web` - Web Server (tar.gz)

**目标选项：**
- Windows: `nsis` (安装包), `portable` (便携包)
- Linux: `appImage`, `deb`
- Web: `web`

**示例：**

```bash
# 🆕 打包 v1.2 版本的 Windows 安装包
npm run packager:cli -- --target-version v1.2 --platform win --targets nsis

# 打包 v1.1 稳定版（向后兼容）
npm run dist

# 自定义版本号和输出目录（v1.2）
npm run packager:cli -- \
  --target-version v1.2 \
  --version 1.2.0 \
  --output ./dist

# 跳过 Python 的快速打包（v1.2）
npm run dist:skip-python

# 完整自定义（v1.2 全参数）
npm run packager:cli -- \
  --target-version v1.2 \
  --product-name "AutoWin Studio" \
  --app-id "com.autowin.studio" \
  --version 1.2.0 \
  --platform win \
  --output ./release \
  --targets nsis,portable
```

---

## 四、打包流程说明

### 🆕 v1.2 标准打包流程（含版本合并）

```
1. 版本选择与校验
   ├─ 读取 --target-version 参数或 GUI 选择
   ├─ 校验 versions/{version}.json 配置文件存在性
   └─ 加载版本配置（包含sourceDir、features等信息）

2. 公共代码准备
   └─ 复制 src/common/* 到临时构建目录

3. 版本特定代码合并
   ├─ 读取版本配置中的 sourceDir（如 src/v1.2）
   ├─ 合并 sourceDir/**/* 到临时构建目录（覆盖公共代码中的同名文件）
   └─ 生成最终的构建源码树

4. 环境检测（同 v1.1）
   ├─ 检测 Node.js/npm/Git 版本
   ├─ 检测 electron-builder 等依赖
   └─ 显示检测结果

5. 准备运行时
   └─ 下载并配置 Python 运行时（可跳过）

6. 执行打包
   └─ 使用 electron-builder 对合并后的代码进行打包

7. 签名处理
   └─ 对生成的安装包进行签名

8. 完成
   └─ 输出打包产物到指定目录
```

### 产物位置

打包完成后，产物位于指定的输出目录：

```
release/
├── v1.2/                                    # 🆕 版本子目录
│   ├── AutoWin Studio-1.2.0-x64-setup.exe   # Windows 安装包
│   ├── AutoWin Studio-1.2.0-x64-setup.exe.blockmap
│   ├── AutoWin Studio-1.2.0-x64-portable.exe # Windows 便携包
│   ├── win-unpacked/                        # 解压后的目录（用于调试）
│   │   ├── AutoWin Studio.exe
│   │   └── ...
│   └── builder-effective-config.yaml        # 构建配置文件
└── v1.1/                                    # 如果同时打包了v1.1
    └── ...                                  # (结构同上)
```

**Web Server 产物：**
```
release/web/
└── autowin-studio-server-v1.2.0-linux-x64.tar.gz
    ├── server.js
    ├── package.json
    ├── deploy/install.sh
    ├── config/default.json
    └── public/
        └── index.html
```

---

## 五、注意事项

### 平台要求
- **Windows 包**: 必须在 Windows 系统上打包
- **Linux 包**: 必须在 Linux/Ubuntu 系统上打包
- **Web 包**: 可在 Windows 或 Linux 上打包

### 🆕 v1.2 版本相关注意事项

#### 版本代码隔离原则

1. **公共代码位置**: `src/common/` - 存放两个版本共用的代码
2. **版本特定代码**: `src/v1.1/` 和 `src/v1.2/` - 仅存放各版本特有的代码
3. **禁止事项**:
   - ❌ 版本特定文件夹不得包含公共逻辑代码
   - ❌ 版本特定文件夹不得包含影响整体架构的配置文件
   - ❌ 不得硬编码版本号在公共代码中

#### 版本配置文件格式（versions/v1.2.json）

> **⚠️ 重要**：版本配置文件位于 `versions/` 目录，而非 `src/v1.2/` 目录！

```json
{
  "version": "1.2.0",
  "codeName": "NetTools Enhanced",
  "releaseDate": "2026-05-18",
  "status": "stable",
  "sourceDir": "src/v1.2",
  "description": "AutoWin Studio v1.2 - 网络工具箱增强版",
  "features": [
    "nettools:basic",
    "nettools:speedtest-engine",
    "nettools:diagnosis",
    "nettools:whois"
  ],
  "dependencies": {
    "common": ["core", "utils", "components", "data"],
    "inheritsFrom": "v1.1"
  },
  "buildConfig": {
    "productName": "AutoWin Studio v1.2",
    "appId": "com.autowin.studio.v12",
    "outputSubdir": "v1.2"
  }
}
```

**关键字段说明：**
| 字段 | 必需 | 说明 |
|------|:----:|------|
| `version` | ✅ | 版本号（如 1.2.0） |
| `sourceDir` | ✅ | **源码目录路径**（如 src/v1.2） |
| `features` | ✅ | 功能标识列表（用于版本对比） |
| `codeName` | ❌ | 版本代号 |
| `status` | ❌ | 版本状态（stable/beta/legacy） |
| `buildConfig` | ❌ | 构建配置覆盖（productName/appId/outputSubdir） |
| `dependencies` | ❌ | 依赖声明（common公共依赖/inheritsFrom继承自哪个版本） |

### Python 运行时
- 首次打包会自动下载 Python 运行时
- 可使用 `--skip-python` 跳过（适用于已准备好的情况）
- 可使用 `--refresh-python` 强制重新下载

### 版本号格式
版本号必须遵循 `x.y.z` 格式，例如：
- ✅ `1.2.0`
- ✅ `1.2.0-beta.1`
- ✅ `2.0.0`
- ❌ `v1.2`
- ❌ `1.2`

### Git 分支
- 打包前会自动切换到指定分支
- 如果当前有未提交的更改，会提示警告
- 建议在干净的工作目录进行打包

---

## 五点五、授权与许可证管理

> **密钥生成的唯一权威文档** — 所有平台（Windows/Ubuntu/Web）的激活、密钥生成和许可证管理均在此处说明。

### 激活策略对比

| 特性 | Windows/Ubuntu 桌面版 | Web 服务端版 |
|------|---------------------|-------------|
| **激活范围** | 本机单机激活 | 服务端全局激活（一次激活，全员可用） |
| **存储位置** | 应用本地 `settings.json` | `/var/lib/autowin-server/settings.json` |
| **Token 机制** | 本地验证 | Token 保存在服务端 + 浏览器 Cookie |
| **新设备/浏览器** | 需重新激活 | 如 Cookie 不匹配需重新激活 |
| **到期检查** | 启动时 + 定期检查 | 每次请求 + 定期检查 |

### 密钥生成

在**代码开发环境**中执行以下命令生成许可证密钥：

```bash
# 一年有效期
npm run license:generate -- --plan PRO --days 365

# 指定到期日
npm run license:generate -- --plan PRO --expires 2027-12-31

# 永久授权
npm run license:generate -- --plan PRO --permanent
```

**生产环境建议固定签名密钥：**
```bash
export AUTOWIN_LICENSE_SECRET="your-production-secret"
```

> ⚠️ **安全提醒**：`AUTOWIN_LICENSE_SECRET` 是签名私钥，必须妥善保管，泄露后可被用于伪造许可证。

### 许可证类型

| 类型 | 示例参数 | 到期显示 |
|------|----------|----------|
| PRO（限时） | `--days 365` | 剩余天数倒计时 |
| PRO（指定日期） | `--expires 2027-12-31` | 具体到期日期 |
| PRO（永久） | `--permanent` | 显示"永久" |

### 开发测试快速密钥

```
AUTOWIN-STUDIO-PRO-2026
```

> 此密钥仅用于开发测试环境，**禁止在生产环境中使用或分发**。

### 打包时的许可证处理

打包工具不会自动嵌入许可证密钥。许可证由用户在**首次使用时手动激活**：

| 平台 | 激活入口 | 密钥输入位置 |
|:-----:|:--------:|:-----------:|
| Windows 桌面版 | 首次启动弹窗 / 设置页面 | 本机输入 |
| Ubuntu 桌面版 | 首次启动弹窗 / 设置页面 | 本机输入 |
| Web 服务端版 | 浏览器访问 `http://<server-ip>:8680` | 管理员输入（全局生效） |

> **Web 版特别说明**：Web 版激活请联系管理员获取许可证密钥。

---

## 六、常用命令速查表

| 命令 | 说明 | v1.2变化 |
|------|------|:--------:|
| `npm run packagerGUI` | **⭐⭐ 可视化打包 v2（推荐）** — 含双版本选择+环境检测 | **🔄 升级到v2** |
| `npm run packager` | 交互式命令行打包 | - |
| `npm run packager:cli` | 参数式命令行打包 | **🆕 支持--target-version参数** |
| `npm run dist` | 默认打包（使用versions/current-version.json指定的版本） | - |
| `npm run dist:skip-python` | 跳过 Python 的快速打包 | - |
| `npm run dist:interactive` | 交互式打包别名 | - |
| `npm run dist:web` | 打包 Web Server 版（tar.gz） | - |
| `npm run pack` | 仅打包目录（不生成安装包） | - |
| `npm run runtime:prepare` | 仅准备运行时 | - |

### 🆕 v1.2 版本切换方式

> **重要**：v1.2 不使用独立的 npm script（如 dist:v12），而是通过 **--target-version 参数** 或 **版本配置文件** 来切换版本。

```bash
# 方式一：通过命令行参数指定版本（推荐）
npm run packager:cli -- --target-version v1.2
npm run packager:cli -- --target-version v1.1

# 方式二：修改当前版本配置文件
# 编辑 versions/current-version.json，将 "current" 字段改为目标版本
# 然后直接运行 npm run dist（自动使用当前版本配置）

# 方式三：通过 GUI 界面选择版本
npm run packagerGUI
# 在界面左侧的版本选择面板中点击 v1.1 或 v1.2

# 查看版本差异
node build/VersionManager.js diff v1.1 v1.2

# 列出所有可用版本
node build/VersionManager.js list
```

---

## 七、故障排除

### 打包失败常见原因

1. **网络问题**
   - 确保网络可访问 npm 和 electron 镜像
   - 可设置环境变量：
     ```bash
     set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
     set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
     ```

2. **权限问题**
   - Windows 上某些操作需要管理员权限
   - 建议以管理员身份运行命令行

3. **Node.js 版本**
   - 建议使用 LTS 版本
   - 推荐 Node.js 18.x 或更高版本

4. **依赖缺失**
   - 先执行 `npm install` 安装依赖
   - 确保所有依赖安装成功

### 🆕 v1.2 特殊故障排除

#### 问题1: 版本配置文件不存在

**错误信息**: `Error: Version config not found: versions/v1.2.json`

**解决方案**:
```bash
# 检查是否存在
ls -la versions/v1.2.json

# 如果不存在，说明v1.2版本配置尚未创建
# 请检查 versions/ 目录下的可用版本：
node build/VersionManager.js list
```

#### 问题2: 版本配置文件格式错误

**错误信息**: `Error: Invalid version config: missing or invalid 'version' field`

**解决方案**:
```bash
# 检查JSON格式是否正确
cat versions/v1.2.json | python3 -m json.tool

# 确保包含必需字段：version, sourceDir, features
# 参考"版本配置文件格式"章节的示例
```

#### 问题3: 源码目录不存在

**错误信息**: `Error: Source directory does not exist: src/v1.2`

**解决方案**:
```bash
# 检查源码目录是否存在
ls -la src/v1.2/

# 如果不存在，说明v1.2开发尚未完成
# 请先完成v1.2的开发工作，或改用v1.1打包：
npm run packager:cli -- --target-version v1.1
```

#### 问题3: 代码合并冲突

**错误信息**: `Warning: File conflict detected: xxx.js in both common and v1.2`

**解决方案**:
- 这通常表示某个文件同时在 `src/common/` 和 `src/v1.2/` 中存在
- 版本特定文件会**覆盖**公共文件（这是预期行为）
- 如果不是预期的，请将冲突文件移到正确的位置

#### 问题4: WHOIS代理依赖缺失（Web打包时）

**错误信息**: `Error: Cannot find module 'express'`

**解决方案**:
```bash
# 安装Web端所需依赖
npm install express cors cookie-parser multer --save

# 重新打包
npm run packagerGUI
```

### 日志查看
打包过程中的日志会实时显示，失败时会输出详细错误信息。如果遇到问题，可以查看完整日志定位原因。

v1.2 日志会额外显示：
- 版本加载过程
- 代码合并细节
- 版本特定文件的覆盖情况

---

## 八、版本管理最佳实践

### 开发工作流建议

```
1. 开发新功能时
   └─ 在 src/v1.2/ 下开发版本特定代码
   └─ 将通用逻辑提取到 src/common/

2. 测试完成后
   └─ 更新 versions/v1.2.json 版本配置文件
   └─ 使用 npm run packager:cli -- --target-version v1.2 打包测试

3. 发布正式版时
   └─ 更新 versions/current-version.json 指向稳定版本
   └─ 使用 npm run packagerGUI 进行正式打包
```

### 版本发布清单

- [ ] 更新 `version-config.json` 中的版本号和日期
- [ ] 更新 `FEATURES.md` 中的功能对比矩阵
- [ ] 更新 `RELEASE_NOTES.md` 中的变更记录
- [ ] 运行全部单元测试确保通过
- [ ] 使用 `npm run dist:v12` 进行完整打包测试
- [ ] 验证生成的安装包可以正常安装和运行
- [ ] 测试新增功能（测速/诊断/WHOIS/知识库）
- [ ] 更新此文档（PACKAGING_GUIDE.md）如有必要

---

*文档版本: 2.0 | 最后更新: 2026-05-18 | 适用版本: AutoWin Studio v1.2.0*
