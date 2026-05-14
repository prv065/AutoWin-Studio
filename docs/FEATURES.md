# 功能清单

## 产品定位

AutoWin Studio 将桌面自动化测试、网络诊断、运维排障、日志分析和部署打包能力整合到同一套工具体系中。产品分为 Windows 桌面版、Ubuntu 桌面版和 Web 服务端版。

## TestTools

- 工作台：选择目标窗口、读取元素树、编排操作步骤、生成 Python 脚本。
- 元素拾取：以独立拾取模式查看目标控件信息，不污染已有步骤。
- 录制：记录点击、输入、按键等操作，并生成可维护步骤。
- Python 生成：根据步骤生成自动化脚本，可保存为 `.py`。
- 浏览器调试：支持内嵌 Chromium，Windows 可外部调用 IE/Chrome/Firefox。
- Agent 助手：生成面向编码 Agent 的提示词和上下文。
- JSON 工具：格式化、压缩、转义、树视图、对比和常见结构转换。
- SQL 格式化：整理 SQL 可读性。
- 密码生成器：生成随机密码和常用强度配置。
- 代码加解密：提供常用文本/代码加密解密辅助。

## NetTools

- IP 子网计算、子网划分、IP 整数/二进制转换。
- MAC/OUI 查询。
- Ping 流式诊断。
- DNS 查询，支持指定 DNS 服务器。
- TCP 端口扫描。
- Traceroute 路由跟踪。
- 网络配置生成器。
- 网络监控与网卡信息。
- 测网速。
- IP 归属地查询。
- RFC 文档、常用端口、HTTP 状态码、正则表达式测试。

## OpstTools

- Windows 沙箱日志分析：读取 main.log 并生成时间线。
- 配置文件解密：支持文件选择和拖拽上传。
- Linux 命令库：按类别、名称、安装命令和示例检索。
- Helm Chart 生成器：支持表单生成、导入 YAML、多环境 values、helm lint/template/package。

## 监控与日志

- 运行状态：主机名、系统、CPU、内存、磁盘、服务状态、Top 进程。
- 日志中心：刷新、复制、清空、导出。
- Web 日志：读取服务端 `server.log`。

## 授权与激活

- Windows/Ubuntu 桌面版：本机保存激活状态。
- Web 服务端版：服务端全局激活，激活一次后访问该服务的终端可用。
- 支持替换密钥、移除授权、查看授权类型和到期时间。
- 支持离线生成密钥：`npm run license:generate -- --plan PRO --days 365`。

## 打包与部署

- 命令行桌面打包：`npm run dist`。
- 图形化打包工具：`npm run packagerGUI`。
- Web 服务端包：`npm run dist:web` 或在图形化打包工具中选择 Web 服务端包。
- Web 部署：解压 `autowin-studio-server-*.tar.gz` 后执行 `sudo bash deploy/install.sh`。

## 平台约束

- Windows 桌面版提供完整桌面自动化能力。
- Ubuntu 桌面版保留跨平台工具能力，桌面窗口识别、元素树、拾取和录制暂不开放。
- Web 服务端版不提供本地桌面自动化和打包工具；所有网络与运维命令在服务器侧执行。
