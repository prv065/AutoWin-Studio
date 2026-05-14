# AutoWin Studio Web 服务端部署文档

## 部署包来源

Web 服务端部署包由代码环境生成，不在 Web 页面中生成。

### 命令行生成

```bash
npm run dist:web
```

### 图形化生成（推荐 ⭐）

```bash
npm run packagerGUI
```

在图形化打包工具中选择 `Web Server (tar.gz)`，工具会：
1. **自动检测环境**是否满足打包条件
2. **一键修复**缺失的依赖（express、Git 等）
3. 产物为：`autowin-studio-server-<version>-linux-x64.tar.gz`

> 详细环境检测说明见 [PACKAGING_GUIDE.md](./PACKAGING_GUIDE.md) 第〇章

---

## 一、快速部署（3 步）

将 tar 包上传到 Linux 服务器后执行：

```bash
tar -xzf autowin-studio-server-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

安装脚本会自动执行以下步骤：

```
Step 1/6 - 基础环境检测   → 检查 Node.js/npm/systemd/内存/磁盘
                              ↓ 检测失败时自动安装（Node.js/npm）
Step 2/6 - 安装配置        → 交互式输入（回车使用默认值）
Step 3/6 - 创建用户与目录  → 创建运行用户和数据目录
Step 4/6 - 同步文件 & 安装依赖 → 复制文件 + npm install
Step 5/6 - 配置服务        → systemd + Nginx（可选）
Step 6/6 - 启动服务 & 验证 → 启动并确认运行正常
```

> **环境自动修复**：如果检测到 Node.js 或 npm 缺失/版本过低，脚本会**自动安装或升级**（支持 Ubuntu/Debian/CentOS/RHEL/Fedora），无需手动干预。

### 默认参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| 安装目录 | `/opt/autowin-server` | 程序文件存放位置 |
| 数据目录 | `/var/lib/autowin-server` | 日志、配置、数据 |
| 运行用户 | `autowin-server` | 系统用户名 |
| 服务端口 | `8680` | Node.js 监听端口 |
| Nginx | **默认不安装** | 可选反向代理 |

### 访问地址

安装成功后：

```
本机访问:   http://127.0.0.1:8680/
外部访问:   http://<服务器IP>:8680/
```

> **注意**：默认不再强制安装 Nginx，直接使用单一 `8680` 端口即可。如需 Nginx 反向代理（域名/HTTPS 等），安装时会询问是否启用。

---

## 二、交互式安装详解

执行 `sudo bash deploy/install.sh` 后的交互流程：

```bash
============================================================
    AutoWin Studio Web Server 安装向导
============================================================

本安装脚本将执行以下操作:
  1. 检测运行环境（Node.js、npm、systemd 等）
  2. 创建系统用户和目录
  3. 同步发布文件到安装目录
  4. 安装 Node 运行依赖
  5. 配置 systemd 服务
  6. （可选）配置 Nginx 反向代理
  7. 启动服务并验证

是否继续安装? [Y/n]: y

═══ Step 1/6 - 基础环境检测 ═══

[OK]   发布包校验通过: /home/user/autowin-studio-server
[OK]   Node.js v20.11.0 ✓ (要求 >= 18)
[OK]   npm v10.2.4 ✓
[OK]   systemctl ✓
[OK]   系统内存: 8GB ✓
[OK]   磁盘可用空间: 20480MB ✓ (建议 >= 200MB)
[OK]   操作系统: ubuntu 22.04 (x86_64)

所有环境检测通过 ✓

═══ Step 2/6 - 安装配置（交互式） ═══

请输入安装配置（直接回车使用默认值）:

  服务名称       [autowin-server]: 
  安装目录       [/opt/autowin-server]: 
  数据目录       [/var/lib/autowin-server]: 
  运行用户       [autowin-server]: 
  服务端口       [8680]: 
  配置 Nginx 反向代理? (可选) [y/N]: n    ← 默认跳过

配置确认:
  服务名称:   autowin-server
  安装目录:   /opt/autowin-server
  数据目录:   /var/lib/autowin-server
  运行用户:   autowin-server
  服务端口:   8680
  Nginx:      否 (直接访问服务端口)

确认以上配置? [Y/n]: y

...（自动完成后续步骤）...

═══════════════════════════════════════════════════════
         AutoWin Studio Server 安装成功！              
═══════════════════════════════════════════════════════

  服务信息:
    服务名称:   autowin-server
    本机访问:   http://127.0.0.1:8680/
    外部访问:   http://192.168.1.50:8680/
    数据目录:   /var/lib/autowin-server
    日志文件:   /var/lib/autowin-server/logs/server.log
    配置文件:   /var/lib/autowin-server/settings.json

  常用管理命令:
    查看状态:   systemctl status autowin-server.service --no-pager
    启动服务:   systemctl start autowin-server.service
    停止服务:   systemctl stop autowin-server.service
    重启服务:   systemctl restart autowin-server.service
    查看日志:   journalctl -u autowin-server.service -f --no-pager
    应用日志:   tail -f /var/lib/autowin-server/logs/server.log
    卸载服务:   bash deploy/uninstall.sh
```

### 环境缺失时：自动修复场景

当服务器未安装 Node.js 或 npm 时，脚本会**自动安装**并继续：

```bash
═══ Step 1/6 - 基础环境检测 ═══

[OK]   发布包校验通过: /home/user/autowin-studio-server
[WARN] Node.js 未安装 (要求 >= 18)，将自动安装...
[WARN] npm 未安装，将自动安装...
[OK]   systemctl ✓
[OK]   系统内存: 4GB ✓
[OK]   磁盘可用空间: 10240MB ✓ (建议 >= 200MB)
[OK]   操作系统: ubuntu 22.04 (x86_64)

═══ 自动修复缺失环境 ═══

[INFO] 正在自动安装 Node.js >= 18 ...
Get:1 http://archive.ubuntu.com/ubuntu jammy InRelease ...
...（自动执行 apt-get install / yum install）...
[OK]   Node.js 自动安装成功: v20.11.0
[INFO] npm 随 Node.js 一起安装，验证中...
[OK]   npm 已可用: v10.2.4
[OK]   Node.js 环境修复成功: v20.11.0
[OK]   npm 环境修复成功

所有环境检测通过 ✓ (含自动修复)

═══ Step 2/6 - 安装配置（交互式） ═↓ 继续正常安装流程
```

> **支持的操作系统**：Ubuntu、Debian、CentOS、RHEL、Rocky Linux、AlmaLinux、Fedora
>
> **无法自动修复的项目**：systemd（必须系统自带）、磁盘空间（需手动清理）

---

## 三、环境变量安装（非交互模式）

也可以通过环境变量覆盖默认值，跳过交互提示：

```bash
sudo SERVICE_NAME=autowin-server \
     INSTALL_DIR=/opt/autowin-server \
     DATA_DIR=/var/lib/autowin-server \
     RUN_USER=autowin-server \
     SERVICE_PORT=8680 \
     INSTALL_NGINX=0 \
     bash deploy/install.sh
```

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `SERVICE_NAME` | `autowin-server` | systemd 服务名 |
| `INSTALL_DIR` | `/opt/autowin-server` | 程序安装目录 |
| `DATA_DIR` | `/var/lib/autowin-server` | 数据存储目录 |
| `RUN_USER` | `autowin-server` | 运行用户名 |
| `RUN_GROUP` | `autowin-server` | 运行用户组名 |
| `SERVICE_PORT` | `8680` | 服务监听端口 |
| `INSTALL_NGINX` | `0` | 是否安装 Nginx（0=否, 1=是） |

---

## 四、Nginx 可选配置

如果需要域名访问、HTTPS 或负载均衡，可在安装时选择启用 Nginx：

```bash
sudo bash deploy/install.sh
# 到 Step 2 时输入:
# 配置 Nginx 反向代理? (可选) [y/N]: y
# Nginx 对外端口 [9070]: 80
```

或通过环境变量：

```bash
sudo INSTALL_NGINX=1 PUBLIC_PORT=80 bash deploy/install.sh
```

启用后的架构：

```
用户浏览器 → 80 (Nginx) → 127.0.0.1:8680 (Node.js)
            ↑
         支持 WebSocket、静态缓存、SSL 终结
```

Nginx 配置文件位置：`/etc/nginx/conf.d/autowin-server.conf`

---

## 五、系统要求

### 必需项

| 要求 | 版本/条件 | 检测命令 | 自动安装 |
|------|----------|----------|---------|
| 操作系统 | Ubuntu 22.04+ / Debian 12+ / CentOS 9+ | `cat /etc/os-release` | - |
| Node.js | >= 18.x（推荐 20 LTS） | `node --version` | ✅ 支持 |
| npm | 随 Node.js 安装 | `npm --version` | ✅ 支持 |
| systemd | 系统自带 | `systemctl --version` | ❌ 需自带 |
| 磁盘空间 | >= 200MB 可用 | `df -h .` | ❌ 需手动清理 |
| 内存 | >= 512MB | `free -h` | - |

> **环境自动安装说明**：
> - Node.js / npm 缺失或版本过低时，脚本会**自动调用包管理器安装** Node.js 20 LTS
> - 安装过程无需手动干预，安装完成后自动继续后续步骤
> - 如自动安装失败（如不支持的 OS），会提示错误并退出，需手动处理

### 可选项

| 依赖 | 用途 | 安装命令 |
|------|------|----------|
| Nginx | 反向代理/HTTPS/域名 | `apt install nginx` |
| Python3 | 桌面自动化功能 | `apt install python3` |
| Helm | Helm K8s 功能 | 见 Helm 文档 |

---

## 六、日志系统

### 日志类型与路径

| 日志类型 | 路径 | 格式 | 说明 |
|---------|------|------|------|
| **应用日志** | `/var/lib/autowin-server/logs/server.log` | 纯文本 | 服务启动、API调用、错误信息 |
| **访问日志** | `/var/lib/autowin-server/logs/access.log` | JSON（每行一条） | HTTP请求详情，含IP/操作/耗时 |
| **systemd 日志** | journalctl | 纯文本 | 进程级别日志（stdout/stderr） |

### 访问日志格式（JSON）

每条记录包含完整的请求信息：

```json
{
  "ts": "2026-05-14T10:30:45.123Z",
  "ip": "192.168.1.100",
  "method": "POST",
  "path": "/api/license",
  "query": "{}",
  "statusCode": 200,
  "durationMs": 15,
  "userAgent": "Mozilla/5.0 ...",
  "referer": "http://192.168.1.50:8680/",
  "body": "{\"key\":\"***REDACTED***\"}"
}
```

> **安全处理**：密码、token、secret 等敏感字段自动脱敏为 `***REDACTED***`

### 日志轮转

访问日志超过 **50MB** 自动备份，保留最近 **5** 个历史文件：
```
/var/lib/autowin-server/logs/
├── access.log              # 当前活跃日志
├── access.log.2026-05-14T10-30-00Z.log  # 历史备份
└── server.log              # 应用日志
```

### Web 界面查看日志

在 Web 管理界面中点击「日志」选项卡：

```
┌─────────────────────────────────────────────────────┐
│ 诊断日志                                             │
│ [服务日志] [访问日志] [过滤关键字...]                  │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 时间                      | IP地址         | 方法│ │
│ │ 2026-05-14 18:30:45 | 192.168.1.100 | POST │ │
│ │ 2026-05-14 18:30:44 | 192.168.1.101 | GET  │ │
│ └─────────────────────────────────────────────────┘ │
│ 150 条访问记录 (显示 100 条)    [刷新][复制][清空][导出]│
└─────────────────────────────────────────────────────┘
```

支持功能：
- **双 Tab 切换**：服务日志 / 访问日志
- **关键字过滤**：实时搜索日志内容
- **访问日志多维过滤**：按 IP 地址、HTTP 方法、状态码过滤
- **导出**：可导出为 `.log` 文件下载
- **清空**：分别清空服务日志或访问日志

---

## 七、验证部署

### 服务状态检查

```bash
# 查看 systemd 服务状态
systemctl status autowin-server.service --no-pager

# 预期输出:
# ● autowin-server.service - AutoWin Studio Server
#    Loaded: loaded (/etc/systemd/system/autowin-server.service; enabled)
#    Active: active (running) since ...
```

### 接口测试

```bash
# 本地接口测试
curl -i http://127.0.0.1:8680/

# API 接口测试
curl http://127.0.0.1:8680/api/settings
curl http://127.0.0.1:8680/api/license
curl http://127.0.0.1:8680/api/doctor
curl http://127.0.0.1:8680/api/monitoring/system
curl http://127.0.0.1:8680/api/monitoring/services

# 访问日志测试（带查询参数）
curl "http://127.0.0.1:8680/api/logs?type=server&lines=100"
curl "http://127.0.0.1:8680/api/logs/access?lines=50"
```

### 浏览器访问

```
http://<服务器IP>:8680/
```

首次打开需要激活授权（见下方「激活策略」章节）。

---

## 八、激活策略

Web 服务端为**全局激活**模式：

- 激活信息保存到 `/var/lib/autowin-server/settings.json`
- 服务端激活一次后，**所有访问该 Web 服务的终端均可使用**
- 移除授权后，所有访问端重新进入未激活状态

### 激活命令

```bash
# 生成许可证（在开发环境执行）
npm run license:generate -- --plan PRO --days 365

# 输出示例:
# License Key: AWST-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX
# Plan: PRO
# Expires: PERM (永久) 或 YYYYMMDD (到期日)
```

然后在 Web 界面的「设置 → 许可证」中粘贴密钥进行激活。

### 许可证类型

| 类型 | 说明 | 示例 |
|------|------|------|
| `PRO` | 专业版（永久） | `--plan PRO` |
| `PRO` + 天数 | 专业版（限时） | `--plan PRO --days 365` |

---

## 九、运维命令速查

### 服务管理

```bash
# 查看状态
systemctl status autowin-server.service --no-pager

# 启动 / 停止 / 重启
systemctl start autowin-server.service
systemctl stop autowin-server.service
systemctl restart autowin-server.service

# 开机自启 / 取消
systemctl enable autowin-server.service
systemctl disable autowin-server.service
```

### 日志查看

```bash
# 实时跟踪 systemd 日志（进程级）
journalctl -u autowin-server.service -f --no-pager

# 最近 100 行 systemd 日志
journalctl -u autowin-server.service -n 100 --no-pager

# 实时跟踪应用日志（业务级）
tail -f /var/lib/autowin-server/logs/server.log

# 实时跟踪访问日志（JSON 格式）
tail -f /var/lib/autowin-server/logs/access.log

# 搜索访问日志中某 IP 的记录
grep '"ip":"192.168.1.100"' /var/lib/autowin-server/logs/access.log
```

### 环境健康检查

```bash
# Node.js 版本
node --version

# 内存占用
free -h

# 磁盘占用
df -h /opt/autowin-server

# 端口监听
ss -tlnp | grep '8680'

# 进程信息
ps aux | grep server.js | grep -v grep
```

### 更新部署

```bash
# 备份当前数据（可选）
cp -r /var/lib/autowin-server/settings.json /tmp/settings-backup.json

# 解压新版本并重新安装
tar -xzf autowin-studio-server-<new-version>-linux-x64.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh

# 注意：install.sh 会保留 settings.json 中的配置和授权信息
```

### 卸载

```bash
sudo bash deploy/uninstall.sh
```

卸载脚本会执行：
- 停止并禁用 systemd 服务
- 删除服务配置文件
- 删除 Nginx 配置（如有）
- **保留数据目录**（需手动删除）：`/var/lib/autowin-server`
- **保留程序目录**（需手动删除）：`/opt/autowin-server`

---

## 十、常见问题

### Q1: 端口 8680 无法访问？

```bash
# 检查防火墙
sudo ufw allow 8680/tcp
# 或
sudo iptables -I INPUT -p tcp --dport 8680 -j ACCEPT

# 检查云服务器安全组
# 确保云控制台中放行了 TCP 8680 端口
```

### Q2: 服务启动失败？

```bash
# 查看详细错误
journalctl -u autowin-server.service -n 50 --no-pager

# 常见原因及解决:
# 1. 端口被占用 → 修改 SERVICE_PORT 或 kill 占用进程
# 2. 权限不足 → 确认以 root 执行 install.sh
# 3. npm 依赖缺失 → 重新运行 install.sh
```

### Q3: 如何修改端口？

```bash
# 方式1：重装并指定新端口
sudo SERVICE_PORT=9090 bash deploy/install.sh

# 方式2：手动修改后重启
sudo sed -i 's/AUTOWIN_PORT=.*/AUTOWIN_PORT=9090/' \
  /etc/systemd/system/autowin-server.service
sudo systemctl daemon-reload
sudo systemctl restart autowin-server.service
```

### Q4: 如何配置 HTTPS？

```bash
# 1. 安装时启用 Nginx
sudo INSTALL_NGINX=1 PUBLIC_PORT=443 bash deploy/install.sh

# 2. 申请 SSL 证书（以 Let's Encrypt 为例）
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com

# 3. Nginx 会自动配置 HTTPS
```

### Q5: 日志太大怎么办？

访问日志超过 50MB 会**自动轮转**。也可手动清理：

```bash
# 清空访问日志（不影响服务运行）
> /var/lib/autowin-server/logs/access.log

# 清空服务日志
> /var/lib/autowin-server/logs/server.log

# 或在 Web 界面的日志页面点击「清空」按钮
```

### Q6: 服务器没有 Node.js 怎么办？

**无需手动安装！** 安装脚本会**自动检测并安装 Node.js 20 LTS**：

```bash
# 直接执行安装脚本即可，脚本会自动处理：
sudo bash deploy/install.sh

# 输出示例：
# [WARN] Node.js 未安装 (要求 >= 18)，将自动安装...
# [INFO] 正在自动安装 Node.js >= 18 ...
# [OK]   Node.js 自动安装成功: v20.11.0
```

支持的操作系统：Ubuntu、Debian、CentOS、RHEL、Rocky Linux、AlmaLinux、Fedora

### Q7: 自动安装 Node.js 失败？

可能的原因和解决方案：

| 原因 | 解决方案 |
|------|---------|
| 不支持的 OS（如 Alpine） | 手动安装 Node.js：`curl -fsSL https://deb.nodesource.com/setup_20.x \| bash - && apt install nodejs` |
| 网络问题（无法访问 nodesource.com） | 配置代理或使用国内镜像源后重试 |
| 权限不足 | 确保使用 `sudo` 执行脚本 |

### Q8: 如何指定自定义 Node.js 版本？

脚本默认安装 **Node.js 20 LTS**。如需其他版本：

```bash
# 方式1：先手动安装指定版本，再运行安装脚本（检测通过则跳过）
# 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install nodejs

# 然后正常执行安装脚本
sudo bash deploy/install.sh

# 方式2：修改 install.sh 中的版本号（不推荐）
```

---

## 十一、目录结构

```
/opt/autowin-server/                    # 程序安装目录
├── src/
│   ├── server/                        # 服务端代码
│   │   ├── server.js                  # 主入口
│   │   ├── routes/                    # API 路由
│   │   │   ├── api.js                 # 通用 API
│   │   │   ├── auth.js                # 授权相关
│   │   │   ├── monitoring.js          # 监控数据
│   │   │   └── packager.js            # 打包工具 API
│   │   └── web-bridge.js              # Web 端桥接
│   ├── renderer/                     # 前端代码
│   │   ├── index.html                 # 主页面
│   │   └── renderer.js               # 前端逻辑
│   └── shared/                       # 共享模块
├── package.json
├── node_modules/
└── version.txt                         # 版本信息

/var/lib/autowin-server/               # 数据目录
├── logs/
│   ├── server.log                     # 应用日志
│   └── access.log                     # 访问日志（JSON格式）
├── settings.json                      # 全局配置（语言/主题/授权）
└── (其他运行时数据)

/etc/systemd/system/
└── autowin-server.service             # Systemd 服务配置
```
