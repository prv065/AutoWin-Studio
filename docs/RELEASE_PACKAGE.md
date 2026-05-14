# 发布与交付清单

## 交付形态

- Windows 桌面版：`AutoWin Studio-<version>-x64-setup.exe`、`AutoWin Studio-<version>-x64-portable.exe`。
- Ubuntu 桌面版：`AutoWin Studio-<version>-x64.AppImage`、`.deb`。
- Web 服务端版：`autowin-studio-server-<version>-linux-x64.tar.gz`。
- 文档包：README、功能清单、三端用户手册、部署文档、发布说明。

## 打包命令

安装依赖：

```powershell
npm install
```

桌面命令行打包：

```powershell
npm run dist
```

跳过 Python 运行时：

```powershell
npm run dist:skip-python
```

Web 服务端包：

```powershell
npm run dist:web
```

图形化打包：

```powershell
npm run packagerGUI
```

## Web 部署交付

交付包内必须包含：

- `src/server`
- `src/renderer`
- `src/shared`
- `deploy/install.sh`
- `deploy/install-interactive.sh`
- `package.json`
- `package-lock.json`
- `version.txt`

安装命令：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

## 文档交付

- `README.md`
- `docs/FEATURES.md`
- `docs/USER_MANUAL.md`
- `docs/USER_MANUAL_WINDOWS.md`
- `docs/USER_MANUAL_UBUNTU.md`
- `docs/USER_MANUAL_WEB.md`
- `docs/SERVER_DEPLOYMENT.md`
- `docs/RELEASE_NOTES.md`
- `docs/RELEASE_PACKAGE.md`

## 发布后核验

- Windows 桌面版可启动、可激活、可执行 TestTools。
- Ubuntu 桌面版可启动、可激活、NetTools/OpstTools 可用。
- Web 服务端 `autowin-server.service` 为 active。
- Web 浏览器访问 `http://<server-ip>:9070/` 正常。
- Web 端没有打包工具菜单和 `/api/packager` 能力。
- `npm run packagerGUI` 可打开图形化打包工具。
- Web tar 包可执行 `deploy/install.sh` 安装。
