# AutoWin Studio

AutoWin Studio 是一个桌面自动化与运维网络工具一体化平台，当前包含两种运行形态：

- Electron 桌面版（本仓库默认开发入口）
- Web 服务版（部署在 Linux 服务器，通过浏览器访问）

## 当前状态（已对齐）

- `src/renderer/renderer.js`、`src/renderer/index.html`、`src/renderer/styles.css`、`src/renderer/nettools.js`、`src/renderer/nettools.css` 已与线上服务端运行版本同步。
- 激活策略当前为“服务端全局激活”：服务器激活一次后，访问该服务的终端可直接使用。
- Web 端近期修复已包含：
- 日志页读取兼容 `/api/logs` 的 `content` 字段。
- NetTools 顶部时间组件已全平台移除。
- 运行状态页中英文 key 显示问题已修复。
- 监控状态与进程表头中文化已修复。
- 打包工具入口已在 Web 侧栏隐藏。

## 主要功能

- TestTools：工作台、元素拾取、录制、Python 脚本生成、浏览器调试、Agent 助手、JSON/SQL/密码/加解密工具。
- NetTools：Ping、DNS、端口扫描、Traceroute、测速、网络监控、IP/MAC 工具、RFC/端口/HTTP/正则参考。
- OpstTools：沙箱日志分析、配置解密、Linux 命令库、Helm Chart 生成。
- 运行状态：系统资源与服务状态可视化。
- 日志中心：刷新、复制、清空、导出。
- 授权管理：激活、替换、移除。

## 产品矩阵

| 模块/能力 | Electron 桌面版 | Web 服务版 |
|---|---|---|
| 主页 | 支持 | 支持 |
| TestTools | 支持 | 支持 |
| NetTools | 支持 | 支持 |
| OpstTools | 支持 | 支持 |
| 运行状态 | 支持 | 支持 |
| 日志中心 | 支持 | 支持 |
| 授权管理 | 支持 | 支持（服务端全局激活） |
| 可视化打包页面入口 | 支持 | 后台接口保留，侧栏入口默认隐藏 |
| 打包产物 | Electron 安装包 | Electron 安装包 + Web 服务端部署包 |

## 开发运行（桌面版）

```powershell
npm install
python -m pip install -r requirements.txt
npm run dev
```

## 打包工具使用说明

### 1) 桌面命令行打包（推荐）

```powershell
npm run dist
```

说明：
- 默认输出目录为 `release/`。
- 如需先准备/刷新 Python 运行时，请按项目脚本先执行 `npm run runtime:prepare`（如当前分支已提供该脚本）。

### 2) Web 服务端打包能力（后台接口）

当前 Web 侧栏已隐藏“可视化打包”菜单，但服务端 `packager` 路由仍可用，主要接口如下：
- `GET /api/packager/defaults`：读取默认打包参数。
- `GET /api/packager/branches`：读取分支列表/当前分支/未提交状态。
- `GET /api/packager/status`：查询当前构建状态。
- `POST /api/packager/build/electron`：发起 Electron 构建。
- `POST /api/packager/build/web`：发起 Web 服务端部署包构建（`tar.gz`）。
- `GET /api/packager/build/:buildId/events`：SSE 实时日志流。
- `POST /api/packager/build/:buildId/cancel`：取消构建。
- `GET /api/packager/artifacts/:filename?output=...`：下载产物。

提示：
- Electron 构建支持按分支构建；若工作区存在未提交变更，服务端会拒绝分支切换。
- 同一时刻仅允许一个构建任务。

## 文档目录

- `docs/FEATURES.md`：功能清单与模块说明
- `docs/USER_MANUAL.md`：用户使用手册
- `docs/RELEASE_NOTES.md`：版本与变更记录
- `docs/RELEASE_PACKAGE.md`：发布与交付清单
- `docs/SERVER_DEPLOYMENT.md`：Web 服务端部署文档
