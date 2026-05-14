# Web 服务端部署文档

## 部署包来源

Web 服务端部署包由代码环境生成，不在 Web 页面中生成。

命令行生成：

```powershell
npm run dist:web
```

图形化生成：

```powershell
npm run packagerGUI
```

在图形化打包工具中选择 `Web 服务端包`，产物为：

```text
autowin-studio-server-<version>-linux-x64.tar.gz
```

## 一键部署

将 tar 包上传到 Linux 服务器后执行：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

默认参数：

- 安装目录：`/opt/autowin-server`
- 数据目录：`/var/lib/autowin-server`
- 服务名：`autowin-server`
- 服务端口：`8680`
- Nginx 外部端口：`9070`

## 交互式部署

如需自定义安装目录、端口或是否配置 Nginx：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install-interactive.sh
```

交互式安装会询问：

- 服务名
- 安装目录
- 数据目录
- 运行用户/用户组
- 服务监听端口
- Nginx 外部端口
- 是否启用 Nginx 反向代理

## 环境变量安装

也可以通过环境变量覆盖默认值：

```bash
sudo SERVICE_NAME=autowin-server \
INSTALL_DIR=/opt/autowin-server \
DATA_DIR=/var/lib/autowin-server \
RUN_USER=autowin-server \
RUN_GROUP=autowin-server \
SERVICE_PORT=8680 \
PUBLIC_PORT=9070 \
INSTALL_NGINX=1 \
bash deploy/install.sh
```

## 系统要求

- Ubuntu 22.04+ 或兼容 Linux 发行版
- Node.js 18+，建议 Node.js 20 LTS
- npm
- systemd
- Nginx（可选，推荐）
- helm（仅 Helm 功能需要）

## 验证

服务状态：

```bash
systemctl status autowin-server.service --no-pager
```

本机接口：

```bash
curl -i http://127.0.0.1:8680/
curl -i http://127.0.0.1:8680/api/logs
```

浏览器访问：

```text
http://<server-ip>:9070/
```

## 激活策略

Web 服务端为服务端全局激活：

- 激活信息保存到 `/var/lib/autowin-server/settings.json`。
- 服务端激活一次后，访问该 Web 服务的终端均可使用。
- 移除授权后，所有访问端重新进入未激活状态。

## 运维命令

查看 systemd 日志：

```bash
journalctl -u autowin-server.service -n 100 --no-pager
```

查看应用日志：

```bash
tail -n 100 /var/lib/autowin-server/server.log
```

重启服务：

```bash
systemctl restart autowin-server.service
```

停止服务：

```bash
systemctl stop autowin-server.service
```

更新部署：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```
