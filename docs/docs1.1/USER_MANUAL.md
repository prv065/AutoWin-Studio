# 用户手册索引

AutoWin Studio 按交付形态提供独立用户手册：

## 平台用户手册

- **[USER_MANUAL_WINDOWS.md](./USER_MANUAL_WINDOWS.md)** — Windows 桌面版完整手册
  - 产品介绍与核心能力矩阵（18+ 功能模块）
  - 激活与密钥管理
  - TestTools / NetTools / OpstTools 详细使用方式
  - 监控平台、日志系统
  - 打包指南（可视化 + 命令行）
  - 开发模式、主题切换、常见问题

- **[USER_MANUAL_UBUNTU.md](./USER_MANUAL_UBUNTU.md)** — Ubuntu 桌面版完整手册
  - 产品定位（跨平台工具，不含 Windows 自动化）
  - 环境准备与依赖安装
  - 功能差异说明（与 Windows 版对比）
  - 打包指南（AppImage / deb）
  - 技术实现差异表

- **[USER_MANUAL_WEB.md](./USER_MANUAL_WEB.md)** — Web 服务端版完整手册
  - 技术架构（API Bridge 模式）
  - 部署安装（3 步快速部署 + install.sh 流程详解）
  - 服务端全局激活策略
  - 各功能模块详解（标注执行位置：服务器/浏览器）
  - 日志系统增强版（访问日志审计 + IP 追踪）
  - 服务管理（systemd 命令 / 更新 / 卸载）
  - 三平台功能对比总表

## 公共参考文档

- **[FEATURES.md](./FEATURES.md)** — 完整功能清单与产品定位
- **[SERVER_DEPLOYMENT.md](./SERVER_DEPLOYMENT.md)** — Web 服务端部署详细文档
- **[PACKAGING_GUIDE.md](./PACKAGING_GUIDE.md)** — 打包工具使用指南（含环境检测）
- **[RELEASE_NOTES.md](./RELEASE_NOTES.md)** — 版本迭代记录与关键变更
- **[RELEASE_PACKAGE.md](./RELEASE_PACKAGE.md)** — 发布交付清单与核验项

## 快速选择

| 你的需求 | 推荐阅读 |
|---------|----------|
| Windows 用户首次使用 | USER_MANUAL_WINDOWS.md |
| Ubuntu 桌面用户 | USER_MANUAL_UBUNTU.md |
| 部署 Web 服务器 | USER_MANUAL_WEB.md → SERVER_DEPLOYMENT.md |
| 打包发布新版本 | PACKAGING_GUIDE.md → RELEASE_PACKAGE.md |
| 了解全部功能 | FEATURES.md |
| 查看版本更新 | RELEASE_NOTES.md |
