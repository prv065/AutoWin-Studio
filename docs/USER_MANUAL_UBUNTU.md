# Ubuntu 桌面版用户手册

## 产品介绍

Ubuntu 桌面版面向 Linux 桌面环境下的网络诊断、运维排障、配置处理和 Helm 辅助生成。该版本保留跨平台工具能力，Windows 桌面自动化相关的窗口识别、元素树、拾取和录制暂不开放。

## 版本说明

- 运行形态：Electron 桌面应用。
- 主要平台：Ubuntu 22.04+ x64。
- 激活策略：本机激活。
- 打包产物：AppImage 和 deb。

## 迭代功能

- 保留统一首页、主题、导航、日志和运行状态。
- NetTools 支持服务诊断、端口扫描、DNS、Traceroute、测速和参考库。
- OpstTools 支持 Linux 命令库、配置解密和 Helm Chart 生成。
- TestTools 中浏览器调试、Agent 助手、JSON、SQL、密码、代码加解密可用。

## 激活密钥生成

```bash
npm run license:generate -- --plan PRO --days 365
npm run license:generate -- --plan PRO --expires 2027-12-31
npm run license:generate -- --plan PRO --permanent
```

生产环境建议固定：

```bash
export AUTOWIN_LICENSE_SECRET="your-production-secret"
npm run license:generate -- --plan PRO --days 365
```

## 激活使用

1. 打开 AutoWin Studio。
2. 进入 `帮助 -> 注册密钥`。
3. 输入密钥激活。
4. 激活后可使用跨平台工具。

## TestTools 使用

Ubuntu 首版暂不开放桌面窗口识别、元素树、拾取和录制。

可用功能：

- 浏览器调试：输入 URL 后使用内嵌 Chromium 或系统浏览器打开。
- Agent 助手：复制提示词给编码 Agent。
- JSON 工具箱：格式化、压缩、转换和对比。
- SQL 格式化：整理 SQL。
- 密码生成器：生成随机密码。
- 代码加解密：处理文本和代码片段。

## NetTools 使用

- Ping：由本机执行 ping 命令。
- DNS：可指定 DNS 服务器。
- 端口扫描：扫描目标 TCP 端口。
- Traceroute：依赖 `traceroute` 或 `tracepath`。
- 测网速：访问外部测速资源。
- 网络监控：读取本机网卡和流量信息。
- 参考库：离线查看 RFC、端口、HTTP 状态码和正则测试。

## OpstTools 使用

- 配置文件解密：选择或拖拽文件后查看结果。
- Linux 命令库：按类别和关键字查找命令。
- Helm Chart：需要本机安装 `helm`，可执行 lint/template/package。
- Windows 沙箱日志分析在 Ubuntu 版不适用。

## 运行状态和日志

- 运行状态页显示 Ubuntu 主机资源。
- 日志页支持刷新、复制、清空和导出。

## 打包

命令行打包 Ubuntu 桌面包：

```bash
npm install
npm run dist -- --platform linux --targets AppImage,deb
```

图形化打包：

```bash
npm run packagerGUI
```

图形化界面选择 `Linux / Ubuntu`，产物类型选择 `AppImage` 和/或 `deb`。
