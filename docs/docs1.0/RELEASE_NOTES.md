# AutoWin Studio 1.0.0 发布说明

发布日期：2026-04-28

## 发布定位

AutoWin Studio 1.0.0 是第一个正式发布版本，提供 Windows 桌面应用自动化测试 IDE 的完整基础闭环：目标窗口识别、元素检查、操作录制、代码生成、日志分析、浏览器调试、agent 协作与 exe 打包。

## 新增与优化

- 发布正式版本号 `1.0.0`。
- 左侧导航精简，移除侧边栏主题设置和测试名称输入。
- 测试名称改为根据目标窗口自动生成，减少手动配置。
- 顶部菜单保留主题切换，支持浅色、深色、跟随系统。
- 增加离线密钥生成器和注册激活流程。
- 帮助菜单增加 `注册密钥`。
- 新增用户手册、功能介绍、发布说明。

## 打包产物

- `release/AutoWin Studio-1.0.0-x64-setup.exe`
- `release/AutoWin Studio-1.0.0-x64-portable.exe`

## 密钥生成

生成一年有效期密钥：

```powershell
npm run license:generate -- --plan PRO --days 365
```

生成永久密钥：

```powershell
npm run license:generate -- --plan PRO --permanent
```

## 已知限制

- 复杂自绘控件、远程桌面、虚拟化小桌面中的元素可能只能回退到坐标或视觉定位。
- OCR 和图像识别 provider 需要后续继续扩展。
- 当前离线授权不是强商业防破解方案，正式商业化建议增加机器码绑定和服务端授权。
