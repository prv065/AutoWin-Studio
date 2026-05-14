# Web 服务端版用户手册

## 产品介绍

Web 服务端版部署在 Linux 服务器上，用户通过浏览器访问。该版本用于团队共享网络诊断、运维工具、配置解密、Helm 生成、日志查看和服务器监控。

## 版本说明

- 运行形态：Node.js + Express 服务端，浏览器访问。
- 推荐系统：Ubuntu 22.04+。
- 默认服务端口：`8680`。
- 推荐外部访问端口：`9070`。
- 激活策略：服务端全局激活。
- 打包工具：Web 端不提供打包工具。

## 迭代功能

- 首页、TestTools、NetTools、OpstTools、日志、运行状态统一导航。
- 日志页兼容 `/api/logs` 的 `content` 字段。
- NetTools 顶部时间组件已移除。
- 运行状态页 key 和表头中文化。
- Web 端不再暴露 `/api/packager`。

## 安装步骤

上传 `autowin-studio-server-*.tar.gz` 到服务器后执行：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

交互式安装：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install-interactive.sh
```

默认安装结果：

- 程序目录：`/opt/autowin-server`
- 数据目录：`/var/lib/autowin-server`
- systemd 服务：`autowin-server.service`
- 内部端口：`8680`
- Nginx 外部端口：`9070`

浏览器访问：

```text
http://<server-ip>:9070/
```

## 激活密钥生成

在代码环境生成密钥：

```powershell
npm run license:generate -- --plan PRO --days 365
npm run license:generate -- --plan PRO --expires 2027-12-31
npm run license:generate -- --plan PRO --permanent
```

Web 服务端激活：

1. 浏览器打开 Web 地址。
2. 进入 `帮助 -> 注册密钥`。
3. 输入密钥激活。
4. 激活信息保存到服务端数据目录。
5. 服务器激活一次后，访问该服务的终端均可使用。

## TestTools 使用

Web 版不支持访问用户本机窗口，因此不提供窗口识别、元素树、拾取和录制。

可用功能：

- Agent 助手。
- JSON 工具箱。
- SQL 格式化。
- 密码生成器。
- 代码加解密。
- 基础脚本内容下载。

## NetTools 使用

Web 版 NetTools 在服务器侧执行：

- Ping：服务器到目标的连通性。
- DNS：服务器使用系统 DNS 或指定 DNS 解析。
- 端口扫描：服务器扫描目标主机端口。
- Traceroute：服务器执行 traceroute/tracepath。
- 测网速：服务器网络出口测速。
- 网络监控：服务器网卡和流量信息。
- IP/MAC/子网/RFC/端口/HTTP/正则参考：浏览器页面内使用。

## OpstTools 使用

- 配置文件解密：浏览器上传文件，服务端解析。
- Linux 命令库：查询命令说明、示例、yum/apt 安装方式。
- Helm Chart：服务端安装 helm 后可执行 lint/template/package。
- Windows 沙箱日志分析不适用于 Web 服务端。

## 日志和运行状态

- 日志页读取 `/var/lib/autowin-server/server.log`。
- 可执行刷新、复制、清空和导出。
- 运行状态页展示服务器 CPU、内存、磁盘、服务和进程。

## Web 版打包说明

Web 页面不提供图形化打包工具，也不暴露打包 API。

生成 Web 部署包需要在代码环境执行：

```powershell
npm run dist:web
```

或打开桌面图形化打包工具：

```powershell
npm run packagerGUI
```

然后选择 `Web 服务端包`。
