# 发布与交付清单

## 交付形态

| 平台 | 产物 | 说明 |
|------|------|------|
| **Windows 桌面版** | `AutoWin Studio-<version>-setup.exe`<br>`AutoWin Studio-<version>-x64-portable.exe` | 安装包 + 便携包 |
| **Ubuntu 桌面版** | `AutoWin Studio-<version>-linux-x64.AppImage`<br>`autowin-studio_<version>_amd64.deb` | 便携版 + Debian 包 |
| **Web 服务端版** | `autowin-studio-server-<version>-linux-x64.tar.gz` | Linux 服务器部署包 |

## 打包命令

### 前置准备

```bash
npm install
```

### 可视化打包工具（推荐 ⭐）

```bash
npm run packagerGUI
```

特性：
- 自动检测环境是否满足打包条件
- 一键修复缺失依赖（express、electron-builder 等）
- 支持选择目标平台和产物类型
- 实时显示打包进度和日志

### 命令行打包

```bash
# Windows 桌面版（安装包 + 便携包）
npm run dist

# Windows 桌面版（跳过 Python 运行时，减小体积）
npm run dist:skip-python

# Ubuntu 桌面版（AppImage + deb）
npm run dist:linux

# Web 服务端版
npm run dist:web
```

产物输出目录：`release/`

## Web 部署交付

### tar.gz 包内容要求

```
autowin-studio-server-<version>-linux-x64/
├── src/
│   ├── server/          # Express 服务端代码
│   ├── renderer/        # 前端 UI 代码
│   └── shared/          # 共享模块（license、configDecryptor、helmRunner）
├── deploy/
│   ├── install.sh       # 一键安装脚本（含环境检测）
│   └── uninstall.sh     # 卸载脚本
├── package.json
├── package-lock.json
├── version.txt
└── node_modules/        # 生产依赖（已预安装）
```

### 安装方式

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

默认配置：
- 服务端口：`8680`
- 安装目录：`/opt/autowin-server/`
- 数据目录：`/var/lib/autowin-server/`
- Nginx：默认不安装（可选）

访问地址：`http://<服务器IP>:8680/`

## 文档交付清单

### 必需文档（随产品发布）

| 文档 | 用途 |
|------|------|
| `USER_MANUAL.md` | 用户手册索引与快速导航 |
| `USER_MANUAL_WINDOWS.md` | Windows 桌面版完整使用手册 |
| `USER_MANUAL_UBUNTU.md` | Ubuntu 桌面版完整使用手册 |
| `USER_MANUAL_WEB.md` | Web 服务端版完整使用手册 |
| `FEATURES.md` | 功能清单与产品定位 |
| `SERVER_DEPLOYMENT.md` | Web 服务端详细部署指南 |
| `RELEASE_NOTES.md` | 版本迭代记录与关键变更 |

### 开发参考文档（可选）

| 文档 | 用途 |
|------|------|
| `PACKAGING_GUIDE.md` | 打包工具使用指南（含环境检测） |
| `RELEASE_PACKAGE.md` | 本文件（发布交付清单） |

## 发布后核验清单

### Windows 桌面版

- [ ] 安装包可正常安装并启动
- [ ] 可输入密钥激活，显示授权状态
- [ ] TestTools 工作台可识别窗口、读取元素树
- [ ] 元素拾取器可获取控件信息
- [ ] 录制功能可记录操作并生成步骤
- [ ] NetTools 全部工具可用（Ping/DNS/端口扫描等）
- [ ] OpstTools 配置解密、Helm Chart 生成可用
- [ ] 监控平台显示 CPU/内存/磁盘/进程数据
- [ ] 日志系统可查看、过滤、导出日志
- [ ] 多语言切换正常（中文/英文自动刷新）
- [ ] 主题切换正常（浅色/深色/跟随系统）

### Ubuntu 桌面版

- [ ] AppImage / deb 可正常安装并启动
- [ ] 可输入密钥激活
- [ ] 工作台/拾取/录制显示 "Windows Only" 标记且禁用
- [ ] 浏览器调试可用（Chromium + Chrome/Firefox）
- [ ] NetTools 全部工具可用（本机执行）
- [ ] Opstools 配置解密、Linux 命令库、Helm Chart 可用
- [ ] 监控平台显示 Linux 系统指标
- [ ] 日志系统正常工作
- [ ] 多语言/主题切换正常

### Web 服务端版

- [ ] tar.gz 可解压并执行 install.sh 安装
- [ ] systemd 服务 `autowin-server.service` 状态为 active (running)
- [ ] 浏览器访问 `http://<server-ip>:8680/` 正常显示
- [ ] 首次访问提示未激活状态
- [ ] 输入密钥后激活成功，全局生效
- [ ] 日志页面双 Tab 切换正常（服务日志 + 访问日志）
- [ ] 访问日志包含 IP 地址、HTTP 方法、状态码等字段
- [ ] 监控平台显示服务器性能数据（5 秒刷新）
- [ ] NetTools/Opstools 功能可用（服务端执行）
- [ ] **无**打包工具菜单或 `/api/packager` 接口
- [ ] 多语言/主题切换正常

### 打包工具验证

- [ ] `npm run packagerGUI` 可打开图形化界面
- [ ] 环境检测结果正确显示
- [ ] 缺失依赖可一键修复
- [ ] 可生成 Windows 桌面包（Windows 环境）
- [ ] 可生成 Ubuntu 桌面包（Linux 环境）
- [ ] 可生成 Web Server tar.gz（任意平台）
- [ ] 打包产物可在对应平台正常安装运行

## 版本号规范

采用语义化版本：`MAJOR.MINOR.PATCH`

- **MAJOR**：架构重构或不兼容变更
- **MINOR**：新功能或重要改进
- **PATCH**：Bug 修复或小改动

示例：`1.2.0`
