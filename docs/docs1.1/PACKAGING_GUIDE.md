# AutoWin Studio 打包指南

本文档详细介绍 AutoWin Studio 的打包类型、打包方式和**环境检测功能**。

> **推荐使用可视化打包工具（GUI）**，内置环境自动检测与一键修复功能，可在 Windows 和 Ubuntu 桌面环境下跨平台完成打包。

---

## 〇、环境自动检测（推荐）

### 功能概述代码从 Windows 转移到 Ubuntu 服务器：
  1. npm install                          # 安装依赖
  2. npm run packagerGUI                 # 启动打包工具
  3. 工具自动识别 Ubuntu 环境
  4. 提示：Web包 ✅可打，Ubuntu桌面包❌缺Git/electron-builder
  5. 点「一键修复」→ 自动 sudo apt-get install + npm install
  6. 两个平台都能打了 ✅

可视化打包工具（`npm run packagerGUI`）在启动时会**自动检测当前运行环境**，判断是否满足各平台的打包条件，并给出明确的提示和修复建议。

### 检测内容

| 环境项 | Windows 打包 | Ubuntu 桌面版打包 | Web Server 打包 |
|--------|:-----------:|:----------------:|:--------------:|
| **Node.js >= 18** | ✅ 必需 | ✅ 必需 | ✅ 必需 |
| **npm** | ✅ 必需 | ✅ 必需 | ✅ 必需 |
| **Git** | ✅ 必需 | ✅ 必需（可自动安装） | ✅ 必需（Linux 可自动安装） |
| **electron-builder** | ✅ 必需（可自动安装） | ✅ 必需（可自动安装） | ❌ 不需要 |
| **NSIS 工具** | ⚪ 可选（有内置版本） | ❌ 不适用 | ❌ 不适用 |
| **dpkg-deb** | ❌ 不适用 | ⚪ 可选（可自动安装） | ❌ 不适用 |
| **tar 命令** | ❌ 不适用 | ❌ 不适用 | ✅ 必需（Linux 可自动安装） |
| **express 依赖** | ❌ 不适用 | ❌ 不适用 | ✅ 必需（可自动安装） |
| **Python 运行时** | ⚪ 可选 | ⚪ 可选（可自动安装） | ❌ 不适用 |

### 各平台支持矩阵

| 当前系统 | 可打 Windows 包 | 可打 Ubuntu 桌面包 | 可打 Web 包 |
|---------|:--------------:|:-----------------:|:----------:|
| **Windows** | ✅ | ❌ | ✅ |
| **Ubuntu 桌面版** | ❌ | ✅ | ✅ |
| **Ubuntu Server / 其他 Linux** | ❌ | ⚠️ 需桌面环境 | ✅ |
| **macOS** | ❌ | ❌ | ✅ |

### 使用流程

```
1. 启动打包工具
   └─ npm run packagerGUI

2. 自动执行环境检测
   ├─ 检测 Node.js、npm、Git 版本
   ├─ 检测 electron-builder 等依赖
   ├─ 检测项目源码完整性
   └─ 显示检测结果面板

3. 选择目标平台卡片
   ├─ 绿色边框 = 环境满足，可直接打包
   ├─ 红色边框 = 缺少必需依赖
   └─ 点击查看详细依赖列表

4. 处理依赖问题（如有）
   ├─ 方式 A：点击「🔧 一键修复」自动安装可修复的依赖
   ├─ 方式 B：按提示手动安装缺失的环境
   └─ 修复后点击「🔄 重新检测」

5. 配置并开始打包
   └─ 正常填写配置 → 开始打包
```

### 一键修复能力

以下依赖可通过工具**自动安装**：

| 依赖 | 安装命令 | 适用平台 |
|------|----------|----------|
| electron-builder | `npm install electron-builder --save-dev` | Windows / Linux |
| Git (Linux) | `sudo apt-get install -y git` | Linux |
| dpkg-deb | `sudo apt-get install -y dpkg-dev` | Linux |
| express (Web) | `npm install express cors cookie-parser multer --save` | 全平台 |
| Python3 (Linux) | `sudo apt-get install -y python3 python3-pip` | Linux |

> **注意**：Node.js 和 npm 无法通过工具自动安装，需用户手动安装。Windows 用户访问 [nodejs.org](https://nodejs.org)，Linux 用户使用包管理器或 nvm。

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

# 检查系统工具（Linux）
which dpkg-deb && echo "dpkg-deb OK"
which tar && echo "tar OK"
python3 --version && echo "python3 OK"

# 检查项目完整性
test -f src/server/server.js && test -f src/renderer/index.html && echo "Source OK"
```

---

## 一、打包类型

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

---

## 二、打包方式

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

**配置项：**
| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| Product Name | AutoWin Studio | 产品名称 |
| App ID | com.autowin.studio | 应用标识符 |
| Target Platform | 自动检测 | Windows/Linux/Web |
| Version | 1.1.1 | 版本号 |
| Source Branch | 当前分支 | Git 分支 |
| Output Directory | release | 输出目录 |
| Output Setup | Yes | 是否输出安装包 |
| Output Portable | Yes | 是否输出便携包 |
| Skip Python | No | 是否跳过 Python 运行时准备 |
| Refresh Python | No | 是否强制刷新 Python 运行时 |

**示例流程：**
```
============================================================
    AutoWin Studio Interactive Packager
============================================================

[Basic Information]
Product Name (default: AutoWin Studio): 
App ID (default: com.autowin.studio): 
Target Platform:
  1. Windows (setup.exe / portable.exe) (default)
  2. Linux / Ubuntu (AppImage / deb)
  3. Web Server (tar.gz)
Select [1-3]: 
Version (default: 1.1.1): 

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
  Version:          1.1.1
  Output Directory: release
  Output Setup:     Yes
  Output Portable:  Yes
============================================================
Confirm to start packaging (default: Y) [Y/n]: 

🚀 Starting packaging...
```

### 方式二：图形化界面打包（推荐 ⭐）

**命令：**
```bash
npm run packagerGUI
```

**特点（含环境自动检测）：**
- ✅ **启动时自动检测环境** — 识别当前系统，判断可打哪个平台的包
- ✅ **一键修复缺失依赖** — 自动安装 electron-builder、Git、express 等
- ✅ **可视化操作界面** — 鼠标点击选择配置
- ✅ **实时预览配置效果** — 支持分支选择和切换
- ✅ **显示打包进度和日志** — 完整的错误提示和解决建议

**界面布局：**
1. **🔍 环境检测面板** — 显示系统信息、各平台可用性、依赖详情
2. **基本信息** — 产品名称、应用 ID、目标平台、版本号、源分支
3. **图标设置** — 应用图标文件选择
4. **输出配置** — 输出目录、输出产物选择
5. **高级选项** — Python 运行时相关选项
6. **打包日志** — 实时显示打包进度和日志

### 方式三：参数式命令行打包

**命令：**
```bash
npm run packager:cli [参数]
# 或
npm run dist [参数]
# 或
node build/package.js [参数]
```

**支持的参数：**

| 参数 | 说明 | 示例 |
|------|------|------|
| `--dir` | 只打包目录，不生成安装包 | `--dir` |
| `--prepare-only` | 仅准备运行时，不打包 | `--prepare-only` |
| `--skip-python` | 跳过 Python 运行时准备 | `--skip-python` |
| `--refresh-python` | 强制刷新 Python 运行时 | `--refresh-python` |
| `--product-name` | 设置产品名称 | `--product-name "My App"` |
| `--app-id` | 设置应用 ID | `--app-id "com.myapp.studio"` |
| `--version` | 设置版本号 | `--version 1.1.1` |
| `--icon` | 设置图标文件路径 | `--icon ./my-icon.ico` |
| `--output` | 设置输出目录 | `--output ./dist` |
| `--platform` | 设置目标平台 | `--platform win` |
| `--targets` | 设置输出目标（逗号分隔） | `--targets nsis,portable` |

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
# 打包 Windows 版本，跳过 Python
npm run dist:skip-python

# 自定义版本号和输出目录
npm run packager:cli -- --version 1.2.0 --output ./dist

# 指定平台和目标
npm run packager:cli -- --platform win --targets nsis

# 完整自定义
npm run packager:cli -- \
  --product-name "AutoWin Studio" \
  --app-id "com.autowin.studio" \
  --version 1.1.1 \
  --platform win \
  --output ./release \
  --targets nsis,portable
```

---

## 三、打包流程说明

### 标准打包流程
1. **检查环境** - 验证当前系统是否支持目标平台
2. **准备运行时** - 下载并配置 Python 运行时（可跳过）
3. **切换分支** - 如果指定了分支，切换到对应分支
4. **执行打包** - 使用 electron-builder 执行打包
5. **签名处理** - 对生成的安装包进行签名
6. **完成** - 输出打包产物到指定目录

### 产物位置
打包完成后，产物位于指定的输出目录：

```
release/
├── AutoWin Studio-1.1.1-x64-setup.exe    # Windows 安装包
├── AutoWin Studio-1.1.1-x64-setup.exe.blockmap
├── AutoWin Studio-1.1.1-x64-portable.exe  # Windows 便携包
├── win-unpacked/                          # 解压后的目录（用于调试）
│   ├── AutoWin Studio.exe
│   └── ...
└── builder-effective-config.yaml          # 构建配置文件
```

---

## 四、注意事项

### 平台要求
- **Windows 包**: 必须在 Windows 系统上打包
- **Linux 包**: 必须在 Linux/Ubuntu 系统上打包
- **Web 包**: 可在 Windows 或 Linux 上打包

### Python 运行时
- 首次打包会自动下载 Python 运行时
- 可使用 `--skip-python` 跳过（适用于已准备好的情况）
- 可使用 `--refresh-python` 强制重新下载

### 版本号格式
版本号必须遵循 `x.y.z` 格式，例如：
- ✅ `1.0.0`
- ✅ `1.1.1`
- ✅ `2.0.0-beta.1`
- ❌ `v1.0`
- ❌ `1.0`

### Git 分支
- 打包前会自动切换到指定分支
- 如果当前有未提交的更改，会提示警告
- 建议在干净的工作目录进行打包

---

## 五、常用命令速查表

| 命令 | 说明 |
|------|------|
| `npm run packagerGUI` | **⭐ 可视化打包（推荐）** — 含环境自动检测与一键修复 |
| `npm run packager` | 交互式命令行打包 |
| `npm run packager:cli` | 参数式命令行打包 |
| `npm run dist` | 默认打包（参数式） |
| `npm run dist:skip-python` | 跳过 Python 的快速打包 |
| `npm run dist:interactive` | 交互式打包别名 |
| `npm run pack` | 仅打包目录（不生成安装包） |
| `npm run runtime:prepare` | 仅准备运行时 |

---

## 六、故障排除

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

### 日志查看
打包过程中的日志会实时显示，失败时会输出详细错误信息。如果遇到问题，可以查看完整日志定位原因。
