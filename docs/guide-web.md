# AutoWin Studio — Web 服务器版用户手册

AutoWin Studio 支持部署为 Web 服务器版，适用于 Ubuntu 服务器环境，通过浏览器访问使用。Web 版包含 NetTools 网络工具、OpstTools 运维工具、TestTools 纯前端工具和新增的服务器监控功能，不含 Windows 桌面自动化能力。

## 功能范围

Web 版包含以下功能：

- **NetTools**：Ping（SSE 流式输出）、DNS 查询、端口扫描、Traceroute、网络监控、测网速、IP 归属地查询、IP 子网计算器、子网划分、MAC 查询、配置生成器、RFC 文档库、HTTP 状态码、正则表达式测试、常用端口列表、IP 计算器、实时天气。
- **OpstTools**：配置文件解密（文件上传）、Linux 常见命令库、Helm Chart 生成器（含本机命令）。
- **TestTools**：JSON 工具箱、SQL 格式化、密码生成器、代码加解密、Agent 助手、外部浏览器调试（Chrome/Firefox）。
- **服务器监控（新功能）**：CPU 使用率、内存使用率、磁盘使用率、系统负载、运行时间、服务状态检测（nginx/sshd/docker 等）、Top 进程列表。每 5 秒自动刷新。
- **通用功能**：首页、主题切换（浅色/深色/跟随系统）、许可证激活。

Web 版不包含：桌面自动化工作台、元素拾取、录制、Windows 沙箱日志、IE 浏览器、内嵌 Chromium 浏览器。

## 开发模式

```bash
npm run dev:web
```

启动后访问 `http://localhost:8680`。

## 打包

```bash
npm run dist:web
```

产物输出到 `release/`：

- `autowin-studio-server-{version}-linux-x64.tar.gz`

## 安装部署

将 tar.gz 上传到 Ubuntu 服务器后：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

安装脚本会：

1. 检测运行环境（Node.js >= 18、nginx），缺少的依赖可选自动安装。
2. 交互式输入前端展示端口（默认 80）和内部服务端口（默认 8680）。
3. 安装文件到 `/opt/autowin-server/`。
4. 创建数据目录 `/var/lib/autowin-server/` 和系统用户。
5. 配置 systemd 服务并启动。
6. 配置 Nginx 反向代理并重载。
7. 开放防火墙端口。
8. 输出访问地址。

安装完成后浏览器访问 `http://服务器IP:端口` 即可使用。

## 服务管理

```bash
# 查看状态
systemctl status autowin-server

# 查看日志
journalctl -u autowin-server -f

# 重启服务
systemctl restart autowin-server

# 停止服务
systemctl stop autowin-server

# 卸载
sudo bash /opt/autowin-server/deploy/uninstall.sh
```

## 认证说明

Web 版使用许可证激活机制：

- 首次访问时需要输入许可证密钥激活服务器。
- 激活成功后生成 Token 保存在服务端和浏览器 Cookie 中。
- 后续访问自动验证 Token，无需重复激活。
- 新浏览器访问时如果 Token 不匹配，需要重新激活。

## 技术架构

Web 版采用 API Bridge 模式，核心组件：

- `src/server/server.js`：Express 服务器，提供静态文件服务和 REST API。
- `src/server/web-bridge.js`：浏览器端 API 桥接，提供与 Electron preload 相同的 `window.desktopAutopilot` 接口，内部用 HTTP fetch/SSE 实现。这样 `renderer.js` 和 `nettools.js` 几乎不需要改动。
- `src/server/routes/api.js`：REST API 路由，复用 `src/main/nettools.js`、`src/shared/license.js`、`src/shared/configDecryptor.js`、`src/shared/helmRunner.js`。
- `src/server/routes/monitoring.js`：服务器监控模块，读取 `/proc` 文件系统和 `os` 模块采集系统指标。
- `src/server/routes/auth.js`：Token 认证和许可证激活。
- `deploy/`：部署脚本、systemd 服务文件和 Nginx 配置模板。
- `build/WebPackager.js`：tar.gz 打包模块。

## 文件上传说明

Web 版中涉及文件操作的功能（配置解密、Helm YAML 导入）通过浏览器文件选择和上传实现，替代了桌面版的文件对话框。拖拽上传在 Web 版中同样支持。

## 浏览器兼容性

推荐使用 Chrome、Chromium、Firefox 或 Edge 访问 Web 版。不支持 IE 浏览器。
