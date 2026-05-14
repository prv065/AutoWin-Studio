# Windows 桌面版用户手册

## 产品介绍

Windows 桌面版是 AutoWin Studio 的完整形态，面向 Windows 桌面应用自动化测试、网络诊断和运维排障。核心能力包括窗口识别、元素拾取、录制、步骤编排、Python 脚本生成、NetTools、OpstTools、日志和授权管理。

## 版本说明

- 运行形态：Electron 桌面应用。
- 主要平台：Windows 10/11 x64。
- 激活策略：本机激活。
- 打包产物：`setup.exe` 安装包和 `portable.exe` 便携包。

## 迭代功能

- 固定左侧导航：首页、TestTools、NetTools、OpstTools、日志、运行状态。
- TestTools 增加元素拾取、浏览器调试、Agent 助手和多种开发工具。
- NetTools 增加 Ping、DNS、端口扫描、Traceroute、测速、网络监控和参考库。
- OpstTools 增加配置解密、Linux 命令库和 Helm Chart 生成器。
- 授权面板支持激活、替换、移除和到期信息展示。

## 激活密钥生成

一年期密钥：

```powershell
npm run license:generate -- --plan PRO --days 365
```

指定到期日：

```powershell
npm run license:generate -- --plan PRO --expires 2027-12-31
```

永久密钥：

```powershell
npm run license:generate -- --plan PRO --permanent
```

生产环境建议设置固定密钥签名：

```powershell
$env:AUTOWIN_LICENSE_SECRET="your-production-secret"
npm run license:generate -- --plan PRO --days 365
```

## 激活使用

1. 打开 AutoWin Studio。
2. 进入 `帮助 -> 注册密钥`。
3. 输入密钥并点击激活。
4. 激活后 TestTools、NetTools、OpstTools、日志和运行状态可用。

## TestTools 使用

1. 打开 `TestTools -> 工作台`。
2. 点击刷新，选择目标 Windows 窗口。
3. 点击检查读取元素树。
4. 双击元素添加点击步骤，或手动添加输入、按键、等待、断言。
5. 点击生成代码，生成 Python 自动化脚本。
6. 点击保存 `.py` 导出脚本。

元素拾取：

1. 打开 `TestTools -> 拾取元素`。
2. 点击拾取元素。
3. 在目标应用中点击控件。
4. 页面显示控件名称、类型、坐标和定位信息。

录制：

1. 在工作台选择目标窗口。
2. 点击录制。
3. 操作目标应用。
4. 停止录制后检查步骤列表。
5. 生成 Python 脚本。

浏览器调试：

1. 打开 `TestTools -> 浏览器调试`。
2. 输入 URL。
3. 选择 Chromium、Chrome、IE 或 Firefox。
4. 点击打开。

## NetTools 使用

- Ping：输入主机名/IP，设置次数，查看流式延迟和丢包。
- DNS：输入域名、记录类型，可指定 DNS 服务器。
- 端口扫描：输入主机和端口范围，查看 open/closed/filtered。
- Traceroute：输入目标地址，查看路由跳数。
- 测网速：点击开始，查看下载/上传速率。
- 网络监控：查看网卡、地址、收发流量和状态。
- 参考库：查看 RFC、常用端口、HTTP 状态码和正则表达式测试。

## OpstTools 使用

- 沙箱日志分析：选择 Windows 沙箱 `main.log`，查看关键事件时间线。
- 配置文件解密：选择或拖拽配置文件，查看解密结果，可复制/保存。
- Linux 命令库：按类别筛选，查看参数、示例和 yum/apt 安装命令。
- Helm Chart：填写应用信息，生成 Chart，或导入 YAML 后生成模板。

## 日志和运行状态

- 日志页支持刷新、复制、清空和导出。
- 运行状态页显示主机资源、服务和进程。

## 打包

命令行打包：

```powershell
npm run dist
```

跳过 Python 运行时：

```powershell
npm run dist:skip-python
```

图形化打包：

```powershell
npm run packagerGUI
```

图形化界面可选择：

- Electron 桌面包。
- Windows `setup.exe` / `portable.exe`。
- Web 服务端 `tar.gz` 部署包。
- 输出目录、版本号、产品名、是否跳过 Python 运行时。
