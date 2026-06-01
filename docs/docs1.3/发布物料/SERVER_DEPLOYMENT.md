# AutoWin Studio v1.3 服务端部署指南

## 部署包来源

服务端部署包由代码环境通过打包工具生成，不在 Web 页面中生成。

### 可视化打包工具（推荐）

v1.3 提供基于 Electron 的可视化打包工具，集成桌面端打包、服务端构建、License 管理三大模块。

```bash
npm run packagerGUI
```

**☁️ 服务端构建** 选项卡功能：

| 功能 | 说明 |
|------|------|
| ⚙️ 编译 | Maven 编译 Spring Boot 应用，生成可执行 JAR |
| 📦 打包 tar.gz | 生成完整部署包（含脚本/配置/SQL/部署文件） |
| 🐳 Docker 镜像 | 构建 Docker 镜像并导出为 tar 文件 |
| 🚀 完整构建 | 一键执行 编译 + 打包 |
| 📦 离线环境包 | 下载 JDK/MySQL/Redis/RabbitMQ/MinIO 预编译包 |

产物为：`release/autowin-server-1.3.0-YYYYMMDDHHMM.tar.gz`（含构建时间戳）

### 命令行打包工具

```bash
./build.sh full      # 完整构建 + 打包
.\build.ps1 full     # Windows 平台
```

---

## 部署方式概览

| 对比项 | 单机部署 (tar.gz) | Docker 部署 (docker-compose) | K8s 部署 (Helm Chart) |
|--------|:-----------------:|:---------------------------:|:---------------------:|
| 适用场景 | 生产环境、物理机/VM | 快速体验、容器化环境 | 企业级集群、弹性伸缩 |
| 中间件 | 需自行安装或脚本自动安装 | docker-compose 自动编排 | K8s 内置或独立部署 |
| 环境检测 | ✅ 安装脚本自动检测+安装 | ✅ 镜像内包含运行时 | ✅ Helm values 配置 |
| License | ✅ 内置 License 工具 | ✅ 内置 License 工具 | ✅ Secret 挂载 |
| 升级方式 | 替换 JAR + 重启 | 拉取新镜像 + 重启容器 | helm upgrade 滚动更新 |
| 复杂度 | 中等 | 低 | 较高 |
| 灵活性 | 高（可调 JVM/系统参数） | 中（受容器约束） | 高（values 自定义） |

---

## 一、部署基础环境

基础环境包括 JDK、MySQL、Redis、RabbitMQ、MinIO 等运行依赖。根据目标服务器网络情况，选择**离线安装**或**在线安装**。

### 1.1 离线安装（无外网环境）

#### 1.1.1 生成离线环境包

在有网络的打包机器上操作：

1. 启动可视化打包工具：`npm run packagerGUI`
2. 切换到 **☁️ 服务端构建** 选项卡
3. 点击 **📦 离线环境包 (JDK/MySQL/Redis/RabbitMQ/MinIO)**
4. 等待下载完成，输出文件：`release/autowin-env-1.3.0-<时间戳>.tar.gz`

> **下载源**：组件从多个镜像源下载
> - JDK：腾讯云 Adoptium 镜像（预编译 tar.gz）
> - MySQL：清华 TUNA 镜像（APT Config deb）
> - Redis：Ubuntu 官方仓库（预编译 deb 包）
> - Erlang：RabbitMQ 官方（预编译 deb 包）
> - RabbitMQ：GitHub Releases（deb 包）
> - MinIO：MinIO 官方源（预编译二进制）
>
> **缓存机制**：下载的组件会缓存在 `release/.env-cache/` 目录，后续打包直接复用。如需强制重新下载，删除该目录即可。

#### 1.1.2 上传并解压离线环境包

```bash
# 上传到目标服务器
scp autowin-env-1.3.0-*.tar.gz root@target:/opt/

# SSH 到目标服务器，解压
cd /opt
tar -xzf autowin-env-1.3.0-*.tar.gz
cd autowin-env-1.3.0-*
```

#### 1.1.3 执行离线环境安装脚本

```bash
sudo bash env-install.sh
```

脚本将按顺序安装 5 个组件（已安装的自动跳过）：

```
1/5 - JDK 17        → Java 运行环境 (必需)
2/5 - MySQL 8.0     → 数据库 (必需, APT Config 需外网拉取 Server 包)
3/5 - Redis 7       → 缓存服务 (必需, 预编译 deb 包)
4/5 - MinIO         → 对象存储 (可选)
5/5 - Erlang+RabbitMQ → 消息队列 (可选, 放最后避免依赖冲突)
```

> **密码默认值**：安装过程中会弹出「组件密码配置」交互界面，回车即使用默认值：
>
> | 密码项 | 默认值 | 说明 |
> |--------|--------|------|
> | MySQL root 密码 | `autowin_root_2024` | 数据库管理员 |
> | MySQL 业务用户 | `autowin` | 应用连接数据库 |
> | MySQL 业务密码 | `autowin_pass` | 应用连接密码 |
> | MinIO Access Key | `minioadmin` | 对象存储访问 |
> | MinIO Secret Key | `minioadmin` | 对象存储密钥 |
> | RabbitMQ 用户 | `autowin` | 消息队列用户 |
> | RabbitMQ 密码 | `autowin_mq_2024` | 消息队列密码 |
>
> 凭据保存至 `/opt/autowin-env/config/credentials.env`（权限 600），后续 `install.sh` 自动读取。

#### 1.1.4 验证基础环境安装结果

安装脚本完成后，**必须逐项验证**每个组件是否安装成功：

```bash
# 验证 JDK 17+
java -version
# 预期输出包含 "17" 或 "21"，如: openjdk version "17.0.19"

# 验证 MySQL 服务
systemctl status mysql --no-pager
# 预期输出: Active: active (running)

# 验证 Redis 服务
redis-cli ping
# 预期输出: PONG

# 验证 RabbitMQ（可选）
rabbitmqctl status
# 预期输出: Status of node rabbit@...

# 验证 MinIO（可选）
curl -sf http://127.0.0.1:9000/minio/health/live
# 预期: 无错误输出

# 一键查看所有组件状态
sudo /opt/autowin-env/bin/env-ctl.sh status
```

**验证结果判断**：

| 组件 | 必需 | 验证命令 | 预期结果 |
|------|:----:|----------|----------|
| JDK 17+ | ✅ | `java -version` | 版本号 ≥ 17 |
| MySQL 8.0 | ✅ | `systemctl status mysql` | active (running) |
| Redis 7 | ✅ | `redis-cli ping` | PONG |
| RabbitMQ | ❌ | `rabbitmqctl status` | 运行中 |
| MinIO | ❌ | `curl 127.0.0.1:9000/minio/health/live` | 无错误 |

> **重要**：如果任何必需组件（JDK/MySQL/Redis）验证失败，需先修复后再继续服务端部署，否则后续步骤会报错。

#### 1.1.5 离线安装注意事项

| 场景 | 说明 | 解决方案 |
|------|------|----------|
| 完全无外网 | MySQL Server 需要从 apt 源拉取 | 提前在有网机器 `apt-get download` 打包 mysql-server deb |
| Erlang 编译很慢 | OTP 源码量大，编译需 10-20 分钟 | 正常现象，`--without-wx` 已加速 |
| 部分组件已存在 | 脚本自动检测，已安装的跳过 | 输出显示 `SKIP_COUNT` 数量 |
| 磁盘空间不足 | 编译过程需要临时空间（~2GB） | 确保 `/tmp` 和 `/opt` 有足够空间 |

### 1.2 在线安装（有外网环境）

如果目标服务器可以访问外网，无需生成离线环境包，直接在服务端安装脚本中处理即可（见第二章）。安装脚本会自动从国内镜像源下载所有组件。

```bash
# 直接解压服务端包并安装，脚本自动检测并安装缺失组件
tar -xzf autowin-server-1.3.0-*.tar.gz
cd autowin-server-1.3.0-*
sudo bash deploy/install.sh
```

> **密码默认值**：在线安装与离线安装使用**完全一致的默认密码**：
>
> | 密码项 | 默认值 | 说明 |
> |--------|--------|------|
> | MySQL root 密码 | `autowin_root_2024` | 数据库管理员 |
> | MySQL 业务用户 | `autowin` | 应用连接数据库 |
> | MySQL 业务密码 | `autowin_pass` | 应用连接密码 |
> | MinIO Access Key | `minioadmin` | 对象存储访问 |
> | MinIO Secret Key | `minioadmin` | 对象存储密钥 |
> | RabbitMQ 用户 | `autowin` | 消息队列用户 |
> | RabbitMQ 密码 | `autowin_mq_2024` | 消息队列密码 |
>
> 安装过程中会显示「密码配置确认」界面，回车即使用默认值。生产环境建议设置自定义密码。

### 1.3 基础环境服务管理

安装完成后，可使用一键管理脚本管理基础环境服务：

```bash
# 查看所有服务状态
sudo /opt/autowin-env/bin/env-ctl.sh status

# 一键启动/停止/重启所有服务
sudo /opt/autowin-env/bin/env-ctl.sh start
sudo /opt/autowin-env/bin/env-ctl.sh stop
sudo /opt/autowin-env/bin/env-ctl.sh restart

# 单独操作某个组件
sudo /opt/autowin-env/bin/env-ctl.sh start redis
sudo /opt/autowin-env/bin/env-ctl.sh restart mysql
sudo /opt/autowin-env/bin/env-ctl.sh status rabbitmq
```

也可直接使用 systemctl 管理各组件：

| 组件 | 启动 | 停止 | 重启 | 检查状态 |
|------|------|------|------|----------|
| Redis 7 | `systemctl start redis-server` | `systemctl stop redis-server` | `systemctl restart redis-server` | `redis-cli ping` |
| MySQL 8.0 | `systemctl start mysql` | `systemctl stop mysql` | `systemctl restart mysql` | `mysqladmin -u root ping` |
| RabbitMQ | `systemctl start rabbitmq-server` | `systemctl stop rabbitmq-server` | `systemctl restart rabbitmq-server` | `rabbitmqctl status` |
| MinIO | `systemctl start minio` | `systemctl stop minio` | `systemctl restart minio` | `curl -sf http://127.0.0.1:9000/minio/health/live` |

### 1.4 安装目录结构

```
系统路径 (deb 包安装):
├── /usr/bin/java              → JDK (alternatives 指向 /opt/autowin-env/jdk/bin/java)
├── /usr/bin/redis-server      → Redis 7
├── /usr/bin/redis-cli         → Redis 客户端
├── /usr/sbin/rabbitmqctl      → RabbitMQ 管理工具

/opt/autowin-env/ (自定义安装):
├── jdk/                        # JDK 17 (预编译 tar.gz 解压)
│   └── bin/java, javac
├── erlang/                     # Erlang 26 (源码编译)
│   └── bin/erl, erlc
├── minio/
│   ├── bin/minio               # MinIO 二进制
│   └── data/                   # 对象存储数据
└── bin/
    └── env-ctl.sh              # 一键管理脚本
```

> **环境变量**：自动写入 `/etc/profile.d/` 脚本：
> - `JAVA_HOME=/opt/autowin-env/jdk`
> - `ERLANG_HOME=/opt/autowin-env/erlang`

---

## 二、服务端部署

### 前置验证

在执行服务端部署前，**确认基础环境已就绪**：

```bash
# 必需组件检查
java -version       # 必须 ≥ 17
redis-cli ping      # 必须返回 PONG
```

> 如果以上任一检查失败，请先返回第一章完成基础环境安装。

### 2.1 上传并解压服务端包

```bash
tar -xzf autowin-server-1.3.0-*.tar.gz
cd autowin-server-1.3.0-*
```

**验证解压结果**：

```bash
ls lib/app.jar
# 预期: lib/app.jar 文件存在
```

### 2.2 执行安装脚本

```bash
# 在线模式（默认）
sudo bash deploy/install.sh

# 离线模式（使用离线环境包）
sudo bash deploy/install.sh --offline
# 或指定离线包路径
sudo bash deploy/install.sh --offline=/path/to/autowin-env-1.3.0
```

安装脚本将自动执行 8 个步骤，每个步骤完成后会输出验证结果：

```
Step 1/8 - 基础环境检测     → JDK 17 / 系统资源 / systemd
Step 2/8 - 中间件环境检测    → MySQL / Redis / RabbitMQ / MinIO
                              → 缺失时提供自动安装选项
Step 3/8 - 安装配置          → 交互式输入 (回车使用默认值)
Step 4/8 - 创建用户与目录    → 运行用户 / 安装目录 / 数据目录
Step 5/8 - 同步文件          → JAR / 配置 / DB / 脚本
Step 6/8 - 数据库迁移       → 自动执行 / 手动执行
Step 7/8 - 配置服务          → systemd / Nginx (可选)
Step 8/8 - 启动服务 & 验证   → 健康检查 / 接口测试
```

### 2.3 步骤详解与验证

#### Step 1/8 - 基础环境检测

脚本检测 JDK 版本、systemd 可用性、系统内存和磁盘空间。

**脚本自动验证项**：

| 检测项 | 要求 | 检测方式 | 失败处理 |
|--------|------|----------|----------|
| 发布包完整性 | `lib/app.jar` 存在 | 文件检查 | 终止安装 |
| JDK | ≥ 17 | `java -version` | 自动安装（apt/yum/腾讯云镜像） |
| systemd | 系统自带 | `systemctl --version` | 终止安装 |
| 系统内存 | ≥ 1GB | `free -m` | 警告，继续 |
| 磁盘空间 | ≥ 500MB | `df -m` | 警告，继续 |

**手动验证**（如需确认 Step 1 通过）：

```bash
java -version              # 确认版本 ≥ 17
systemctl --version        # 确认 systemd 可用
free -h | grep Mem         # 确认内存 ≥ 1GB
```

#### Step 2/8 - 中间件环境检测

脚本检测 MySQL、Redis（必需）和 RabbitMQ、MinIO（可选）的连接状态。缺失时提供交互选项：

```
═══ Step 2/8 - 中间件环境检测 ═══

检测必需中间件 (MySQL, Redis)...

[WARN] 无法连接 MySQL (127.0.0.1:3306)

  请选择:
    1) 自动安装 MySQL Server (本机)
    2) 使用远程 MySQL (手动配置连接信息)
    3) 跳过 (稍后手动配置)

请选择 [1/2/3, 默认1]: 1
```

**手动验证**（如需确认 Step 2 通过）：

```bash
# 验证 MySQL 连接
mysql -h 127.0.0.1 -P 3306 -u root -e "SELECT 1"
# 预期: 输出 1

# 验证 Redis 连接
redis-cli -h 127.0.0.1 -p 6379 ping
# 预期: PONG
```

> **注意**：如果 MySQL 或 Redis 验证失败，需先解决中间件问题再继续。选择"跳过"可能导致后续步骤报错。

#### Step 3/8 - 安装配置（交互式）

输入安装参数，直接回车使用默认值：

```
请输入安装配置 (直接回车使用默认值):

  服务名称       [autowin-server]:
  安装目录       [/opt/autowin-server]:
  数据目录       [/var/lib/autowin-server]:
  运行用户       [autowin-server]:

数据库配置:
  MySQL 主机     [127.0.0.1]:
  MySQL 端口     [3306]:
  数据库名       [autowin_studio]:
  数据库用户     [autowin]:
  数据库密码     [***]:

Redis 配置:
  Redis 主机     [127.0.0.1]:
  Redis 端口     [6379]:

  配置 Nginx 反向代理? [y/N]: n
```

**验证配置摘要**：脚本会输出配置摘要并要求确认，请仔细核对：

```
配置摘要:
  服务名称:   autowin-server
  安装目录:   /opt/autowin-server
  数据目录:   /var/lib/autowin-server
  MySQL:      127.0.0.1:3306/autowin_studio
  Redis:      127.0.0.1:6379
  Nginx:      否

确认以上配置? [Y/n]: y
```

#### Step 4/8 - 创建用户与目录

创建运行用户和目录结构。

**脚本自动验证项**：
- 用户创建成功或已存在
- 目录结构创建完成

**手动验证**（如需确认 Step 4 通过）：

```bash
id autowin-server
# 预期: uid=xxx(autowin-server) gid=xxx(autowin-server)

ls -la /opt/autowin-server/
# 预期: bin/ config/ lib/ db/ deploy/ 等目录存在

ls -la /var/lib/autowin-server/
# 预期: logs/ license/ cache/ 目录存在
```

#### Step 5/8 - 同步文件

复制 JAR、配置、SQL、脚本等文件到安装目录，并生成环境配置文件。

**脚本自动验证项**：
- `lib/app.jar` 复制成功
- `config/env` 配置文件生成
- 脚本文件权限设置

**手动验证**（如需确认 Step 5 通过）：

```bash
ls -la /opt/autowin-server/lib/app.jar
# 预期: 文件存在且大小 > 0

cat /opt/autowin-server/config/env
# 预期: 包含 AUTOWIN_DB_HOST、AUTOWIN_REDIS_HOST 等配置项

ls -la /opt/autowin-server/db/patchDatabase.sh
# 预期: 文件存在且有执行权限
```

#### Step 6/8 - 数据库迁移

数据库迁移步骤，脚本会询问执行模式：

```
数据库迁移模式:
    1) 自动执行数据库迁移 (仅限本机 MySQL)
    2) 手动执行数据库迁移 (远程 MySQL 或手动审查)

请选择 [1/2, 默认 2]:
```

> **详细说明见第三章「数据库安装」**。

**验证 Step 6 完成**：

- **自动模式**：脚本输出 `数据库迁移完成`
- **手动模式**：脚本输出提示信息，需手动执行后再继续

```bash
# 手动模式验证（执行 patchDatabase.sh 后）
mysql -h 127.0.0.1 -P 3306 -u autowin -p'<你的数据库密码>' -e "USE autowin_studio; SHOW TABLES;"
# 预期: 输出数据库表列表
```

#### Step 7/8 - 配置服务

配置 systemd 服务和可选的 Nginx 反向代理。

**脚本自动验证项**：
- systemd 服务文件写入 `/etc/systemd/system/autowin-server.service`
- `systemctl daemon-reload` 执行成功
- Nginx 配置（如选择安装）

**手动验证**（如需确认 Step 7 通过）：

```bash
systemctl cat autowin-server
# 预期: 输出 systemd 服务配置内容

# 如果安装了 Nginx
nginx -t
# 预期: syntax is ok / test is successful
```

> **注意**：如果 Step 6 选择了手动模式且未执行数据库迁移，脚本将在 Step 7 后终止，不会自动启动服务。需手动完成数据库迁移后再启动。

#### Step 8/8 - 启动服务 & 验证

启动服务并执行健康检查。

**脚本自动验证项**：
- `systemctl is-active autowin-server` 返回 `active`
- 健康检查 `http://127.0.0.1:8680/api/monitoring/services` 返回 HTTP 200

**手动验证**（确认 Step 8 通过）：

```bash
# 检查服务状态
systemctl status autowin-server --no-pager
# 预期: Active: active (running)

# 健康检查
curl http://127.0.0.1:8680/api/monitoring/services
# 预期: HTTP 200

# 接口测试
curl -i http://127.0.0.1:8680/    # 工作台
curl -i http://127.0.0.1:8681/    # 管理后台
curl -i http://127.0.0.1:8080/    # 客户端 API
curl -i http://127.0.0.1:8081/    # PaaS 平台
```

### 2.4 安装完成输出

安装成功后，脚本输出以下信息：

```
═══════════════════════════════════════════════════════════
       AutoWin Studio Server v1.3.0 安装成功!
═══════════════════════════════════════════════════════════

  服务信息:
    版本:       v1.3.0
    安装目录:   /opt/autowin-server
    数据目录:   /var/lib/autowin-server
    配置文件:   /opt/autowin-server/config/env

  访问地址:
    工作台:     http://127.0.0.1:8680
    管理后台:   http://127.0.0.1:8681
    客户端API:  http://127.0.0.1:8080
    PaaS平台:   http://127.0.0.1:8081

  常用管理命令:
    查看状态:   systemctl status autowin-server --no-pager
    启动服务:   systemctl start autowin-server
    停止服务:   systemctl stop autowin-server
    重启服务:   systemctl restart autowin-server
    查看日志:   journalctl -u autowin-server -f --no-pager
    License:    /opt/autowin-server/bin/license-tool.sh
    卸载服务:   bash /opt/autowin-server/deploy/uninstall.sh
```

### 2.5 默认参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| 安装目录 | `/opt/autowin-server` | 程序文件存放位置 |
| 数据目录 | `/var/lib/autowin-server` | 日志、License、缓存 |
| 运行用户 | `autowin-server` | 系统用户名 |
| MySQL | `127.0.0.1:3306/autowin_studio` | 数据库连接 |
| Redis | `127.0.0.1:6379` | 缓存服务 |
| RabbitMQ | `127.0.0.1:5672` | 消息队列（可选） |
| MinIO | `http://127.0.0.1:9000` | 对象存储（可选） |
| Nginx | **默认不安装** | 可选反向代理 |

### 2.6 环境变量安装（非交互模式）

支持通过环境变量覆盖默认值，跳过交互提示：

```bash
sudo \
  SERVICE_NAME=autowin-server \
  INSTALL_DIR=/opt/autowin-server \
  DATA_DIR=/var/lib/autowin-server \
  RUN_USER=autowin-server \
  AUTOWIN_DB_HOST=127.0.0.1 \
  AUTOWIN_DB_PORT=3306 \
  AUTOWIN_DB_NAME=autowin_studio \
  AUTOWIN_DB_USER=autowin \
  AUTOWIN_DB_PASSWORD=<你的数据库密码> \
  AUTOWIN_REDIS_HOST=127.0.0.1 \
  AUTOWIN_REDIS_PORT=6379 \
  AUTOWIN_RABBITMQ_HOST=127.0.0.1 \
  AUTOWIN_MINIO_ENDPOINT=http://127.0.0.1:9000 \
  INSTALL_NGINX=0 \
  bash deploy/install.sh
```

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `SERVICE_NAME` | `autowin-server` | systemd 服务名 |
| `INSTALL_DIR` | `/opt/autowin-server` | 程序安装目录 |
| `DATA_DIR` | `/var/lib/autowin-server` | 数据存储目录 |
| `RUN_USER` | `autowin-server` | 运行用户名 |
| `AUTOWIN_DB_HOST` | `127.0.0.1` | MySQL 主机 |
| `AUTOWIN_DB_PORT` | `3306` | MySQL 端口 |
| `AUTOWIN_DB_NAME` | `autowin_studio` | 数据库名 |
| `AUTOWIN_DB_USER` | `autowin` | 数据库用户 |
| `AUTOWIN_DB_PASSWORD` | 安装时设置 | 数据库密码 |
| `AUTOWIN_REDIS_HOST` | `127.0.0.1` | Redis 主机 |
| `AUTOWIN_REDIS_PORT` | `6379` | Redis 端口 |
| `AUTOWIN_RABBITMQ_HOST` | `127.0.0.1` | RabbitMQ 主机 |
| `AUTOWIN_RABBITMQ_PORT` | `5672` | RabbitMQ 端口 |
| `AUTOWIN_MINIO_ENDPOINT` | `http://127.0.0.1:9000` | MinIO 地址 |
| `INSTALL_NGINX` | `0` | 是否安装 Nginx（0=否,1=是） |

---

## 2.7 管理前端构建与部署

v1.3 管理后台前端采用 **Vue 3 + Element Plus** 技术栈，源码位于 `admin-frontend/` 目录，构建产物直接输出到 Spring Boot 的 `static/admin/` 目录，随服务端 JAR 一起部署，无需独立部署前端服务。

### 2.7.1 前端项目结构

```
admin-frontend/
├── package.json          # 依赖配置
├── vite.config.js        # Vite 构建配置 (base=/admin/, chunk拆分)
├── index.html            # 入口 HTML
└── src/
    ├── main.js           # 应用入口 (Vue3 + Pinia + ElementPlus)
    ├── router/index.js   # 路由配置 (16个管理页面 + 鉴权守卫)
    ├── stores/auth.js    # 认证状态管理 (Pinia)
    ├── api/              # API 请求层 (150+ 接口全覆盖)
    ├── utils/websocket.js # WebSocket 客户端
    ├── layouts/          # 管理后台布局
    └── views/            # 16个管理页面
```

### 2.7.2 开发模式

前端开发服务器独立运行，API 请求自动代理到后端：

```bash
cd admin-frontend
npm install
npm run dev    # 启动开发服务器 http://localhost:3000
```

Vite 开发服务器配置了 `/api` 和 `/ws` 代理到 `http://localhost:8680`，前后端可独立开发调试。

| 代理路径 | 目标地址 | 说明 |
|----------|----------|------|
| `/api` | `http://localhost:8680` | RESTful API 请求代理 |
| `/ws` | `ws://localhost:8680` | WebSocket 实时通信代理 |
| `/download` | `http://localhost:8680` | 文件下载代理 |

### 2.7.3 生产构建

```bash
cd admin-frontend
npm run build
```

构建产物自动输出到 `server/src/main/resources/static/admin/` 目录，包含：
- `index.html` — SPA 入口
- `assets/` — JS/CSS/字体等静态资源（含 hash 指纹）

### 2.7.4 构建产物说明

| 产物 | 说明 |
|------|------|
| `index.html` | SPA 入口页面，Vue Router History 模式 |
| `assets/vue-vendor-*.js` | Vue3/VueRouter/Pinia 运行时 (~110KB) |
| `assets/element-plus-*.js` | Element Plus 组件库 (~1MB) |
| `assets/echarts-*.js` | ECharts 图表库 (~1MB) |
| `assets/index-*.js` | 业务逻辑入口 |
| `assets/AdminLayout-*.js` | 管理后台布局 |
| `assets/*List-*.js` | 各管理页面（按需懒加载） |

### 2.7.5 SPA 路由回退

后端通过 `SpaConfig.java` 配置了 SPA 路由回退：所有 `/admin/**` 路径的请求，若未匹配到静态资源文件，则返回 `index.html`，由 Vue Router 在客户端处理路由。

### 2.7.6 访问地址

| 入口 | 地址 | 说明 |
|------|------|------|
| 管理后台 | `http://<host>:8680/admin/` | Vue3 + Element Plus 管理界面 |
| 登录页面 | `http://<host>:8680/admin/login` | JWT + AES 加密认证 |
| 下载门户 | `http://<host>:8080/download/` | 客户端下载页面 |

### 2.7.7 管理页面清单

| 页面 | 路由 | 对应后端 API 模块 |
|------|------|-------------------|
| 仪表盘 | `/admin/dashboard` | DashboardController |
| 用户管理 | `/admin/users` | UserController |
| 组织管理 | `/admin/organizations` | OrgController |
| 用户组管理 | `/admin/user-groups` | UserGroupController |
| 设备管理 | `/admin/devices` | DeviceController |
| 策略管理 | `/admin/policies` | PolicyController |
| 告警管理 | `/admin/alerts` | AlertController |
| 系统监控 | `/admin/monitor` | MonitorController |
| 通知管理 | `/admin/notifications` | NotificationController |
| License管理 | `/admin/licenses` | LicenseController |
| 日志中心 | `/admin/logs` | LogController |
| 系统配置 | `/admin/configs` | ConfigController |
| 文件管理 | `/admin/files` | FileController |
| 版本分发 | `/admin/versions` | VersionController |
| 批量导入 | `/admin/import` | ImportTaskController |
| 插件管理 | `/admin/plugins` | PluginController |

### 2.7.8 WebSocket 实时通信

管理后台通过 WebSocket 接收实时告警和通知推送。

| 配置项 | 值 | 说明 |
|--------|-----|------|
| 后端端点 | `/ws` | `WebSocketConfig.java` 注册 |
| 后端端点 | `/ws/sockjs` | SockJS 降级支持 |
| 前端连接 | `ws://<host>:8680/ws?token=<accessToken>` | 开发模式经 Vite 代理 |
| 前端连接 | `ws(s)://<host>/ws?token=<accessToken>` | 生产模式（Nginx 代理） |
| 认证方式 | URL 参数 `token` | `WebSocketHandshakeInterceptor` 校验 JWT |
| 心跳机制 | 服务端 60s 定时清理断连会话 | `WebSocketHeartbeatScheduler` |

**消息类型**：

| type | 方向 | 说明 |
|------|------|------|
| `heartbeat` | 客户端→服务端 | 心跳保活 |
| `client_hello` | 客户端→服务端 | 客户端上线通知 |
| `client_metrics` | 客户端→服务端 | 客户端性能数据上报 |
| `alert` | 服务端→客户端 | 告警推送 |
| `notification` | 服务端→客户端 | 通知推送 |

### 2.7.9 前端鉴权机制

| 环节 | 实现方式 | 关键文件 |
|------|----------|----------|
| 登录认证 | JWT + AES-CBC 加密传输 | `auth.js` / `AuthController` |
| Token 存储 | `localStorage` (`admin_token`) | `stores/auth.js` |
| 请求鉴权 | Axios 拦截器自动添加 `Authorization: Bearer <token>` | `api/request.js` |
| 401 处理 | 自动清除 Token 并跳转登录页 | `api/request.js` |
| 路由守卫 | 未登录自动跳转 `/login` | `router/index.js` |
| 加密密钥 | 登录前获取 `/api/auth/encryption-config` | `api/auth.js` |

### 2.7.10 前后端 API 路径映射

前端 `request.js` 的 `baseURL` 为 `/api`，所有 API 请求自动添加 `/api` 前缀。后端 Controller 统一使用 `/api` 作为路径前缀。

| 前端 API 模块 | 请求路径前缀 | 后端 Controller | 后端 @RequestMapping |
|---------------|-------------|-----------------|---------------------|
| `dashboardApi` | `/api/admin/dashboard` | DashboardController | `/api/admin/dashboard` |
| `userApi` | `/api/admin/users` | UserController | `/api/admin/users` |
| `orgApi` | `/api/admin/orgs` | OrganizationController | `/api/admin/orgs` |
| `userGroupApi` | `/api/admin/user-groups` | UserGroupController | `/api/admin/user-groups` |
| `deviceApi` | `/api/admin/devices` | DeviceController | `/api` + 方法级 `/admin/devices` |
| `policyApi` | `/api/admin/policies` | PolicyController | `/api/admin/policies` |
| `alertApi` | `/api/admin/alert` | AlertController | `/api` + 方法级 `/admin/alert` |
| `notificationApi` | `/api/admin/notifications` | NotificationController | `/api` + 方法级 `/admin/notifications` |
| `licenseApi` | `/api/admin/licenses` | LicenseController | `/api` + 方法级 `/admin/licenses` |
| `logApi` | `/api/admin/logs` | LogController | `/api/admin/logs` |
| `configApi` | `/api/admin/configs` | SystemConfigController | `/api` + 方法级 `/admin/configs` |
| `fileApi` | `/api/admin/files` | FileStorageController | `/api` + 方法级 `/admin/files` |
| `versionApi` | `/api/admin/versions` | ClientVersionController | `/api` + 方法级 `/admin/versions` |
| `pluginApi` | `/api/admin/plugins` | PluginController | `/api/admin/plugins` |
| `importApi` | `/api/admin/import-tasks` | ImportTaskController | `/api/admin/import-tasks` |
| `monitorApi` | `/api/admin/monitor` | SystemMonitorController | `/api/admin/monitor` |
| `storageApi` | `/api/admin/storage` | StorageController | `/api` + 方法级 `/admin/storage` |
| `authApi` | `/api/auth` | AuthController | `/api/auth` |

---

## 三、数据库安装

数据库安装分为**自动安装**和**手动配置**两种模式，适用于不同场景。

### 3.1 自动安装 MySQL Server（本机）

#### 适用场景

- 目标服务器本机未安装 MySQL
- 离线环境包中包含 MySQL 安装包
- 或目标服务器可访问外网

#### 操作方式

在 `install.sh` 的 Step 2 中间件检测阶段，当检测到 MySQL 不可用时，选择 `1) 自动安装 MySQL Server (本机)`：

```
[WARN] 无法连接 MySQL (127.0.0.1:3306)

  请选择:
    1) 自动安装 MySQL Server (本机)
    2) 使用远程 MySQL (手动配置连接信息)
    3) 跳过 (稍后手动配置)

请选择 [1/2/3, 默认1]: 1
```

#### 安装策略

| 模式 | 安装方式 | 说明 |
|------|----------|------|
| 离线模式 (`--offline`) | 从离线包 `packages/mysql-apt-config_*.deb` 配置 APT 源 → `apt-get install mysql-server` | APT Config 离线，Server 包需外网拉取 |
| 在线模式 | `apt-get install mysql-server`（Debian/Ubuntu）或 `yum install mysql-server`（RHEL） | 使用清华镜像源加速 |

#### 验证自动安装结果

```bash
# 检查 MySQL 服务状态
systemctl status mysql --no-pager
# 预期: Active: active (running)

# 测试连接
mysql -u root -e "SELECT 1"
# 预期: 输出 1

# 检查版本
mysql --version
# 预期: Ver 8.0.x
```

> **注意**：`env-install.sh` 安装时会交互式设置 MySQL root 密码（默认 `autowin_root_2024`），并自动切换为密码认证。如果跳过了 `env-install.sh`，`install.sh` 也会在检测到 auth_socket 时提示输入密码。

#### 数据库和用户自动创建

安装脚本在 Step 6 数据库迁移阶段会自动创建数据库和用户：

```sql
CREATE DATABASE IF NOT EXISTS `autowin_studio` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'autowin'@'%' IDENTIFIED BY '<你的数据库密码>';
CREATE USER IF NOT EXISTS 'autowin'@'localhost' IDENTIFIED BY '<你的数据库密码>';
GRANT ALL PRIVILEGES ON `autowin_studio`.* TO 'autowin'@'%';
GRANT ALL PRIVILEGES ON `autowin_studio`.* TO 'autowin'@'localhost';
FLUSH PRIVILEGES;
```

**验证数据库创建**：

```bash
mysql -u autowin -p'<你的数据库密码>' -e "USE autowin_studio; SHOW TABLES;"
# 预期: 输出数据库表列表（初始化后应包含业务表）
```

### 3.2 手动配置远程 MySQL

#### 适用场景

- 已有独立的 MySQL 服务器
- 不希望在本机安装 MySQL
- 使用云数据库服务（RDS 等）

#### 操作方式

在 `install.sh` 的 Step 2 中间件检测阶段，选择 `2) 使用远程 MySQL (手动配置连接信息)`：

```
  MySQL 主机 [127.0.0.1]: 192.168.1.100
  MySQL 端口 [3306]: 3306
  MySQL Root 用户 [root]: root
  MySQL Root 密码: ********
```

#### 验证远程 MySQL 连接

```bash
# 测试远程连接
mysql -h 192.168.1.100 -P 3306 -u root -p -e "SELECT 1"
# 预期: 输出 1

# 确认数据库已创建
mysql -h 192.168.1.100 -P 3306 -u root -p -e "SHOW DATABASES LIKE 'autowin_studio';"
# 预期: 输出 autowin_studio
```

#### 手动创建数据库和用户

如果远程 MySQL 未自动创建数据库，需手动执行：

```bash
mysql -h 192.168.1.100 -P 3306 -u root -p << 'SQL'
CREATE DATABASE IF NOT EXISTS `autowin_studio` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'autowin'@'%' IDENTIFIED BY '<你的数据库密码>';
GRANT ALL PRIVILEGES ON `autowin_studio`.* TO 'autowin'@'%';
FLUSH PRIVILEGES;
SQL
```

**验证**：

```bash
mysql -h 192.168.1.100 -P 3306 -u autowin -p'<你的数据库密码>' -e "SELECT 1"
# 预期: 输出 1
```

### 3.3 数据库迁移

数据库迁移在 `install.sh` 的 Step 6 执行，脚本会询问执行模式：

```
数据库迁移模式:
    1) 自动执行数据库迁移 (仅限本机 MySQL)
    2) 手动执行数据库迁移 (远程 MySQL 或手动审查)

请选择 [1/2, 默认 2]:
```

#### 自动模式

- **适用**：本机 MySQL（`DB_HOST` 为 `127.0.0.1` 或 `localhost`）
- **行为**：脚本自动执行 `patchDatabase.sh --auto`，读取 `config/env` 中的数据库配置
- **验证**：

```bash
# 脚本输出
# [INFO] 正在自动执行数据库迁移...
# [OK]   数据库迁移完成

# 手动验证
mysql -u autowin -p'<你的数据库密码>' -e "USE autowin_studio; SHOW TABLES;"
```

#### 手动模式

- **适用**：远程 MySQL，或需要人工审核 SQL
- **行为**：脚本不自动执行 SQL，输出提示信息后终止（不启动服务）

```
数据库迁移未自动执行，请手动完成以下操作:
    脚本路径: /opt/autowin-server/db/patchDatabase.sh
    执行命令: bash /opt/autowin-server/db/patchDatabase.sh
    脚本将提示输入数据库主机、端口、管理员用户和密码
    迁移完成后启动服务: systemctl start autowin-server
```

**手动执行迁移**：

```bash
bash /opt/autowin-server/db/patchDatabase.sh
# 按提示输入数据库连接信息

# 迁移完成后启动服务
sudo systemctl start autowin-server
```

**验证迁移完成**：

```bash
# 检查数据库表
mysql -h <host> -P <port> -u autowin -p -e "USE autowin_studio; SHOW TABLES;"
# 预期: 输出业务表列表

# 检查服务启动
systemctl status autowin-server --no-pager
# 预期: Active: active (running)
```

---

## 四、Docker 部署

### 4.1 一键启动（推荐）

```bash
cd deploy
docker-compose up -d
```

docker-compose 会自动编排以下服务：

| 服务 | 镜像 | 端口 | 说明 |
|------|------|------|------|
| **mysql** | `mysql:8.0` | 3306 | 数据库（含健康检查） |
| **redis** | `redis:7-alpine` | 6379 | 缓存（含健康检查） |
| **rabbitmq** | `rabbitmq:3-management-alpine` | 5672, 15672 | 消息队列（可选） |
| **minio** | `minio/minio:latest` | 9000, 9001 | 对象存储（可选） |
| **autowin-app** | 本地构建 | 8680, 8681, 8080, 8081 | 应用服务 |

### 4.2 自定义配置

创建 `.env` 文件覆盖默认值：

```bash
AUTOWIN_DB_ROOT_PASSWORD=your_root_password
AUTOWIN_DB_NAME=autowin_studio
AUTOWIN_DB_USER=autowin
AUTOWIN_DB_PASSWORD=your_db_password
AUTOWIN_RABBITMQ_USER=autowin
AUTOWIN_RABBITMQ_PASSWORD=your_rmq_password
AUTOWIN_MINIO_ACCESS_KEY=your_access_key
AUTOWIN_MINIO_SECRET_KEY=your_secret_key
```

### 4.3 Docker 镜像构建与导出

```bash
./build.sh docker
# 导出产物: release/autowin-server-1.3.0-docker.tar

# 在目标机器导入
docker load -i autowin-server-1.3.0-docker.tar
```

---

## 4.5 Kubernetes 部署

### 4.5.1 K8s 原生 YAML 部署

项目提供完整的 K8s 资源清单，位于 `deploy/k8s/` 目录：

| 文件 | 说明 |
|------|------|
| `namespace.yaml` | 命名空间定义 (autowin) |
| `deployment.yaml` | 应用部署 (2副本, 滚动更新) |
| `service.yaml` | Service 暴露 (ClusterIP/NodePort) |
| `configmap.yaml` | 应用配置 |
| `secret.yaml` | 数据库密码等敏感配置 |
| `pvc.yaml` | 持久化存储声明 |
| `ingress.yaml` | Ingress 入口 (可选) |
| `hpa.yaml` | 水平自动伸缩 (可选) |
| `serviceaccount.yaml` | 服务账号 |
| `license-secret.yaml` | License 授权文件 Secret |
| `migration-job.yaml` | 数据库迁移 Job |

一键部署：

```bash
kubectl apply -f deploy/k8s/
```

### 4.5.2 Helm Chart 部署（推荐）

项目提供 Helm Chart，位于 `deploy/helm/autowin-studio/` 目录：

| 文件 | 说明 |
|------|------|
| `Chart.yaml` | Chart 元数据 (v1.3.0) |
| `values.yaml` | 默认配置值 |
| `values-dev.yaml` | 开发环境配置 |
| `values-staging.yaml` | 预发布环境配置 |
| `values-prod.yaml` | 生产环境配置 |
| `templates/deployment.yaml` | 部署模板 |
| `templates/service.yaml` | 服务模板 |
| `templates/ingress.yaml` | Ingress 模板 |
| `templates/configmap.yaml` | 配置模板 |
| `templates/secret.yaml` | 密钥模板 |
| `templates/pvc.yaml` | 存储模板 |
| `templates/hpa.yaml` | 自动伸缩模板 |
| `templates/serviceaccount.yaml` | 服务账号模板 |
| `templates/_helpers.tpl` | 模板辅助函数 |

安装命令：

```bash
# 开发环境
helm install autowin-studio deploy/helm/autowin-studio -f deploy/helm/autowin-studio/values-dev.yaml

# 生产环境
helm install autowin-studio deploy/helm/autowin-studio -f deploy/helm/autowin-studio/values-prod.yaml -n autowin --create-namespace
```

升级命令：

```bash
helm upgrade autowin-studio deploy/helm/autowin-studio -f deploy/helm/autowin-studio/values-prod.yaml -n autowin
```

---

## 五、Nginx 可选配置

如果需要域名访问、HTTPS 或负载均衡，可在安装时选择启用 Nginx：

```bash
sudo bash deploy/install.sh
# 到 Step 3 时输入:
# 配置 Nginx 反向代理? [y/N]: y
```

或通过环境变量：

```bash
sudo INSTALL_NGINX=1 bash deploy/install.sh
```

### 架构

```
用户浏览器 → 80 (Nginx) → 127.0.0.1:8680 (Spring Boot)
            ↑
         支持 WebSocket、静态缓存、SSL 终结
         支持 /admin/ 路由代理到 8681
```

### Nginx 配置示例

`/etc/nginx/conf.d/autowin-server.conf`：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    client_max_body_size 500m;

    location / {
        proxy_pass http://127.0.0.1:8680;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }

    location /admin/ {
        proxy_pass http://127.0.0.1:8681/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location ~* /(config|logs|data)/ {
        deny all;
        return 404;
    }
}
```

---

## 六、License 授权管理

### 6.1 License 工具

发行包内置 License 管理工具：

```bash
# 交互式 License 工具
./bin/license-tool.sh

# 命令行模式
./bin/license-tool.sh gen-keys                    # 生成 RSA-2048 密钥对
./bin/license-tool.sh gen-license --days 365      # 生成 365 天 License
./bin/license-tool.sh verify data/license.lic     # 验证 License
```

### 6.2 License 生成流程

```bash
# Step 1: 生成密钥对
./bin/license-tool.sh gen-keys license-keys

# Step 2: 生成 License 文件
./bin/license-tool.sh gen-license \
  --key-dir license-keys \
  --subject "AutoWin Studio Enterprise" \
  --days 365 \
  --max-users 500 \
  --max-devices 2000 \
  --org-name "Your Company" \
  --output data/license.lic

# Step 3: 验证 License
./bin/license-tool.sh verify data/license.lic license-keys
```

### 6.3 命令行参数

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `--key-dir <目录>` | 密钥对目录 | `license-keys` |
| `--output <文件>` | 输出文件路径 | `license.lic` |
| `--subject <主题>` | License 主题 | `autowin-studio` |
| `--days <天数>` | 有效天数 | `365` |
| `--permanent` | 永久 License (2099-12-31) | - |
| `--machine-code <码>` | 绑定机器码 | - |
| `--org-name <名称>` | 组织名称 | - |
| `--max-users <数量>` | 最大用户数 | `100` |
| `--max-devices <数量>` | 最大设备数 | `500` |

---

## 七、验证部署

### 服务状态检查

```bash
systemctl status autowin-server --no-pager
# 预期: ● autowin-server.service - AutoWin Studio Server v1.3.0
#        Active: active (running)
```

### 健康检查

```bash
curl http://127.0.0.1:8680/api/monitoring/services
# 预期: HTTP 200
```

### 接口测试

```bash
curl -i http://127.0.0.1:8680/    # 工作台
curl -i http://127.0.0.1:8681/    # 管理后台
curl -i http://127.0.0.1:8080/    # 客户端 API
curl -i http://127.0.0.1:8081/    # PaaS 平台
```

---

## 八、日志系统

### 日志路径

| 日志类型 | 路径 | 说明 |
|---------|------|------|
| 应用日志 | `/var/lib/autowin-server/logs/autowin-server.log` | Spring Boot 应用日志 |
| systemd 日志 | `journalctl -u autowin-server` | 进程级别日志 |

### 日志查看

```bash
# 实时查看应用日志
tail -f /var/lib/autowin-server/logs/autowin-server.log

# 查看 systemd 日志
journalctl -u autowin-server -f --no-pager

# 查看最近 100 行
journalctl -u autowin-server -n 100 --no-pager
```

---

## 九、升级与卸载

### 升级

```bash
# 1. 下载新版本 tar.gz
tar -xzf autowin-server-1.3.1.tar.gz
cd autowin-server-1.3.1

# 2. 执行安装脚本（自动检测升级模式）
sudo bash deploy/install.sh
# 脚本会检测已有安装，自动保留配置和数据

# 3. 或手动替换 JAR
sudo systemctl stop autowin-server
sudo cp lib/app.jar /opt/autowin-server/lib/
sudo systemctl start autowin-server
```

### 卸载 AutoWin Studio 服务

```bash
bash /opt/autowin-server/deploy/uninstall.sh
# 将停止服务、移除 systemd 配置、删除安装目录和数据目录
```

### 基础设施一键卸载（env-uninstall.sh）

配套 `env-install.sh` 的卸载脚本，支持一键卸载所有基础设施组件（JDK/MySQL/Redis/RabbitMQ/MinIO）及 AutoWin 服务。

> ⚠️ **警告**：卸载将删除所有数据库数据、缓存数据、消息队列数据。执行前请确认已备份重要数据！

#### 使用方式

```bash
# 一键卸载全部组件（交互确认）
sudo bash env-uninstall.sh --all

# 一键卸载全部组件（无需确认，适合脚本调用）
sudo bash env-uninstall.sh --all -y

# 仅卸载指定组件
sudo bash env-uninstall.sh --jdk          # 仅卸载 JDK
sudo bash env-uninstall.sh --mysql        # 仅卸载 MySQL
sudo bash env-uninstall.sh --redis        # 仅卸载 Redis
sudo bash env-uninstall.sh --rabbitmq     # 仅卸载 RabbitMQ + Erlang
sudo bash env-uninstall.sh --minio        # 仅卸载 MinIO
sudo bash env-uninstall.sh --app          # 仅卸载 AutoWin 服务

# 组合卸载
sudo bash env-uninstall.sh --jdk --mysql --redis

# 强制模式（忽略错误继续执行）
sudo bash env-uninstall.sh --all --force -y
```

#### 卸载流程

脚本按以下 8 步顺序执行：

| 步骤 | 操作 | 说明 |
|:----:|------|------|
| 1/8 | 停止所有服务 | autowin-server / mysql / redis / rabbitmq / minio |
| 2/8 | 卸载 AutoWin 服务 | systemd 服务 + `/opt/autowin-server` + `/var/lib/autowin-server` |
| 3/8 | 卸载 MySQL | apt purge + `/var/lib/mysql` + `/etc/mysql` + apt 源配置 |
| 4/8 | 卸载 Redis | apt purge + `/var/lib/redis` + `/etc/redis` |
| 5/8 | 卸载 RabbitMQ + Erlang | apt purge + `/var/lib/rabbitmq` + `/etc/rabbitmq` + apt 源/GPG |
| 6/8 | 卸载 MinIO | 二进制 + systemd 服务 + `/data/minio-data` + `/etc/default/minio` |
| 7/8 | 卸载 JDK | apt purge + **离线包** `/opt/autowin-env/jdk` + 环境变量 |
| 8/8 | 清理残留与验证 | 清空 `/opt/autowin-env` + 端口/进程/磁盘检查 |

> **JDK 卸载说明**：JDK 可能通过两种方式安装——① apt 包管理器（`openjdk-17-jdk`）② 离线环境包解压（`/opt/autowin-env/jdk`）。脚本会同时清理两种安装方式，确保彻底移除。

#### 卸载结果验证

脚本执行完毕后会自动输出验证结果：

```
══════════════════════════════════════════════════════════
           卸载结果汇总
══════════════════════════════════════════════════════════

  ✓ AutoWin服务: 已卸载
  ✓ MySQL: 已卸载
  ✓ Redis: 已卸载
  ✓ RabbitMQ: 已卸载
  ✓ MinIO: 已卸载
  ✓ JDK: 已卸载

--- 端口占用检查 ---
✅ 所有端口已释放

--- 残留进程检查 ---
✅ 无残留进程

══════════════════════════════════════════════════════════
  ✅  所有组件已完全卸载，可以重新部署！
══════════════════════════════════════════════════════════
```

### 卸载不成功的兜底方案

如果 `env-uninstall.sh` 执行后仍有残留，按以下步骤手动处理：

#### 兜底 1: 查找残留文件

```bash
# 查找所有相关目录
find / -maxdepth 4 -type d \( -name 'mysql' -o -name 'redis' -o -name 'rabbitmq' -o -name 'minio' -o -name 'autowin*' \) 2>/dev/null

# 查找 JDK 实际路径（最常见残留原因）
readlink -f $(which java) 2>/dev/null
find / -name 'java' -type f 2>/dev/null | head -10

# 查找残留 apt 包
dpkg -l | grep -Ei 'mysql|redis|rabbitmq|erlang|minio|openjdk'
```

#### 兜底 2: 强制删除残留目录

```bash
# MySQL 残留
sudo rm -rf /var/lib/mysql /etc/mysql /var/log/mysql

# Redis 残留
sudo rm -rf /var/lib/redis /etc/redis /var/log/redis

# RabbitMQ 残留
sudo rm -rf /var/lib/rabbitmq /etc/rabbitmq /var/log/rabbitmq

# MinIO 残留
sudo rm -f /usr/local/bin/minio
sudo rm -rf /data/minio-data /etc/default/minio

# JDK 残留（离线包 + apt）
sudo rm -rf /opt/autowin-env/jdk /usr/lib/jvm/java* /usr/local/java*

# AutoWin 残留
sudo rm -rf /opt/autowin-server /var/lib/autowin-server /opt/autowin-env /data

# 环境变量残留
sudo rm -f /etc/profile.d/autowin-*.sh
sudo sed -i '/JAVA_HOME/d' /etc/profile /etc/bash.bashrc 2>/dev/null || true
```

#### 兜底 3: 清理 apt 残留包

```bash
# 查看残留包
dpkg -l | grep -Ei 'mysql|redis|rabbitmq|erlang|openjdk'

# 强制清除所有残留包
sudo apt-get purge -y $(dpkg -l | grep -Ei 'mysql|redis|rabbitmq|erlang|openjdk' | awk '{print $2}') 2>/dev/null || true
sudo apt-get autoremove -y && sudo apt-get clean
```

#### 兜底 4: 清理 systemd 残留

```bash
# 查看残留服务
systemctl list-unit-files | grep -Ei 'mysql|redis|rabbitmq|minio|autowin'

# 删除残留服务文件
sudo rm -f /etc/systemd/system/autowin-server.service
sudo rm -f /etc/systemd/system/minio.service
sudo systemctl daemon-reload
sudo systemctl reset-failed
```

#### 兜底 5: 终极清理（谨慎使用）

```bash
# 一次性删除所有相关目录、包、配置
sudo bash -c '
set +e
echo ">>> 终极清理开始..."

# 停止一切
killall -9 java mysqld redis-server rabbitmq-server beam.smp minio 2>/dev/null || true

# 删除所有目录
rm -rf /opt/autowin-server /var/lib/autowin-server /opt/autowin-env /data
rm -rf /var/lib/mysql /etc/mysql /var/log/mysql ~/.mysql_history
rm -rf /var/lib/redis /etc/redis /var/log/redis
rm -rf /var/lib/rabbitmq /etc/rabbitmq /var/log/rabbitmq
rm -f /usr/local/bin/minio /etc/default/minio
rm -rf /usr/lib/jvm/java* /usr/local/java*
rm -f /etc/profile.d/autowin-*.sh

# 清除 apt 包
apt-get purge -y $(dpkg -l | grep -Ei "mysql|redis|rabbitmq|erlang|openjdk" | awk "{print \$2}") 2>/dev/null || true
apt-get autoremove -y && apt-get clean

# 清除 systemd
rm -f /etc/systemd/system/autowin-server.service /etc/systemd/system/minio.service
systemctl daemon-reload
systemctl reset-failed

# 刷新 shell
hash -r

echo ">>> 终极清理完成"
echo ">>> 验证:"
java -version 2>&1 || echo "  Java: 已移除 ✓"
mysql --version 2>&1 || echo "  MySQL: 已移除 ✓"
redis-cli --version 2>&1 || echo "  Redis: 已移除 ✓"
rabbitmqctl version 2>&1 || echo "  RabbitMQ: 已移除 ✓"
'
```

### 卸载后重新部署

清理完成后，从头开始部署：

```bash
# 1. 解压基础环境包
cd /opt
tar -xzf autowin-env-1.3.0-*.tar.gz
cd autowin-env-1.3.0-*

# 2. 安装基础环境
sudo bash env-install.sh

# 3. 验证基础环境
sudo /opt/autowin-env/bin/env-ctl.sh status

# 4. 解压服务端包
cd /opt
tar -xzf autowin-server-1.3.0-*.tar.gz
cd autowin-server-1.3.0-*

# 5. 安装服务端
sudo bash deploy/install.sh
```

---

## 十、系统要求

### 必需项

| 要求 | 版本/条件 | 检测命令 | 自动安装 |
|------|----------|----------|:--------:|
| 操作系统 | Ubuntu 22.04+/Debian 12+/CentOS 9+ | `cat /etc/os-release` | - |
| **JDK** | **>= 17（推荐 21 LTS）** | `java -version` | ✅ |
| **MySQL** | **>= 8.0** | `mysql -h host -P port -u root` | ✅ 可选 |
| **Redis** | **>= 7.0** | `redis-cli ping` | ✅ 可选 |
| systemd | 系统自带 | `systemctl --version` | ❌ |
| 磁盘空间 | >= 500MB 可用 | `df -h .` | ❌ |
| 内存 | >= 1GB（推荐 2GB） | `free -h` | - |

### 可选项

| 依赖 | 用途 | 版本要求 | 自动安装 |
|------|------|----------|:--------:|
| **RabbitMQ** | 消息队列 | >= 3.x | ✅ 可选 |
| **MinIO** | 对象存储 | latest | ✅ 可选 |
| **Nginx** | 反向代理/HTTPS | >= 1.18 | ✅ 安装时可选 |

### 硬件规格

#### 最低配置（开发/测试环境）

| 资源 | 要求 | 说明 |
|------|------|------|
| CPU | 2 核 | 支持基础功能运行 |
| 内存 | 4 GB | JVM 512MB + MySQL 1GB + Redis 256MB + 系统 |
| 磁盘 | 20 GB | 系统 + 应用 + 数据库 + 日志 |
| 网络 | 100 Mbps | 内网通信 |

#### 推荐配置（生产环境）

| 资源 | 要求 | 说明 |
|------|------|------|
| CPU | 4 核+ | 支持并发客户端连接和 WebSocket 通信 |
| 内存 | 8 GB+ | JVM 2GB + MySQL 2GB + Redis 512MB + RabbitMQ 512MB + 系统 |
| 磁盘 | 100 GB+ SSD | 数据库 I/O 性能关键，建议 SSD |
| 网络 | 1 Gbps | 支持 WebSocket 长连接和文件上传下载 |

### 端口清单

| 端口 | 协议 | 服务 | 方向 | 说明 |
|------|------|------|------|------|
| 8680 | TCP/HTTP | 工作台 | 入站 | Web 管理界面 |
| 8681 | TCP/HTTP | 管理后台 | 入站 | 管理员后台界面 |
| 8080 | TCP/HTTP | 客户端 API | 入站 | 桌面客户端 REST API |
| 8081 | TCP/HTTP | PaaS 平台 | 入站 | PaaS 租户管理平台 |
| 3306 | TCP | MySQL | 内部 | 数据库连接（仅内网） |
| 6379 | TCP | Redis | 内部 | 缓存连接（仅内网） |
| 5672 | TCP | RabbitMQ AMQP | 内部 | 消息队列（仅内网） |
| 15672 | TCP | RabbitMQ 管理 | 内部 | 管理界面（可选） |
| 9000 | TCP | MinIO API | 内部 | 对象存储 API |
| 9001 | TCP | MinIO Console | 内部 | 对象存储管理界面 |
| 80/443 | TCP | Nginx | 入站 | 反向代理/HTTPS（可选） |

### 操作系统兼容性

| 发行版 | 版本 | 架构 | 测试状态 | 说明 |
|--------|------|------|:--------:|------|
| Ubuntu | 22.04 LTS | x86_64 | ✅ 已测试 | 推荐首选 |
| Ubuntu | 24.04 LTS | x86_64 | ✅ 已测试 | 推荐 |
| Debian | 12 (Bookworm) | x86_64 | ✅ 已测试 | 推荐 |
| CentOS Stream | 9 | x86_64 | ✅ 已测试 | 支持 |
| Rocky Linux | 9 | x86_64 | ✅ 已测试 | CentOS 替代 |
| AlmaLinux | 9 | x86_64 | ⚠️ 兼容 | 与 Rocky/CentOS 兼容 |
| openEuler | 22.03+ | x86_64 | ⚠️ 兼容 | 国产化场景 |
| 麒麟 V10 | SP2+ | x86_64/arm64 | ⚠️ 兼容 | 国产化场景 |

### 默认凭据

> ⚠️ **生产环境请务必修改默认密码！** `env-install.sh` 安装时会交互式要求设置密码，回车使用默认值。

| 组件 | 用户名 | 默认密码 | 配置项 | 说明 |
|------|--------|----------|--------|------|
| MySQL (root) | `root` | `autowin_root_2024` | `AUTOWIN_DB_ROOT_PASSWORD` | 安装时自动切换为密码认证 |
| MySQL (业务) | `autowin` | `autowin_pass` | `AUTOWIN_DB_PASSWORD` | 业务数据库用户，安装时自动创建 |
| Redis | - | 无密码 | `AUTOWIN_REDIS_PASSWORD` | 本机使用，建议生产环境设置 |
| RabbitMQ | `autowin` | `autowin_mq_2024` | `AUTOWIN_RABBITMQ_USER/PASSWORD` | 安装时自动创建，默认 guest 用户会被禁用 |
| MinIO | `minioadmin` | `minioadmin` | `AUTOWIN_MINIO_ACCESS_KEY/SECRET_KEY` | 安装时写入 systemd 配置 |

凭据存储位置：
- 基础环境凭据：`/opt/autowin-env/config/credentials.env`（由 `env-install.sh` 生成，权限 600）
- 服务端配置：`/opt/autowin-server/config/env`（由 `install.sh` 从 `credentials.env` 复制）

---

## 十一、常见问题

### Q: 安装脚本检测不到 MySQL？

如果 MySQL 在远程服务器，在 Step 2 选择 "使用远程 MySQL"，输入远程连接信息即可。

### Q: JDK 版本不对？

安装脚本会自动检测 JDK 版本，低于 17 时自动通过 apt/yum 安装 OpenJDK 17。也可手动安装：

```bash
# Ubuntu/Debian
sudo apt install openjdk-17-jre-headless

# CentOS/RHEL
sudo yum install java-17-openjdk-headless
```

### Q: Docker 部署如何使用 License？

将 License 文件挂载到容器内：

```yaml
volumes:
  - ./license.lic:/data/license/license.lic
```

### Q: 如何修改 JVM 参数？

编辑 `/opt/autowin-server/config/env` 文件：

```bash
JAVA_OPTS=-Xms512m -Xmx2g
```

然后重启服务：`sudo systemctl restart autowin-server`

### Q: 完全离线环境下 MySQL 如何安装？

MySQL APT Config deb 包只是配置 apt 源，实际 Server 包仍需网络下载。完全离线方案：

```bash
# 在有网机器上预下载 MySQL Server 及所有依赖
apt-get download mysql-server:amd64 $(apt-cache depends mysql-server | grep Depends | awk '{print $2}')
# 将所有 .deb 包放入离线环境的 packages/ 目录
```

### Q: Erlang 安装失败或 RabbitMQ 无法启动？

**RabbitMQ 启动失败 — horus JIT 崩溃 (Ubuntu 26.04)**

安装脚本已自动处理（编译 Erlang 26 + 禁用 horus + systemd override）。如手动修复：

```bash
# 方案1: 禁用 horus JIT
echo 'RABBITMQ_HORUS_DISABLED=1' >> /etc/rabbitmq/rabbitmq-env.conf
mkdir -p /etc/systemd/system/rabbitmq-server.service.d
cat > /etc/systemd/system/rabbitmq-server.service.d/horus-fix.conf << 'EOF'
[Service]
Environment="RABBITMQ_HORUS_DISABLED=1"
EOF
systemctl daemon-reload
systemctl restart rabbitmq-server

# 方案2: 降级到 Erlang 26 (推荐)
mkdir -p /etc/systemd/system/rabbitmq-server.service.d
cat > /etc/systemd/system/rabbitmq-server.service.d/erlang-path.conf << 'EOF'
[Service]
Environment="PATH=/opt/autowin-env/erlang/bin:/usr/bin:/bin"
Environment="ERLANG_HOME=/opt/autowin-env/erlang"
Environment="RABBITMQ_HORUS_DISABLED=1"
EOF
systemctl daemon-reload
rm -rf /var/lib/rabbitmq/mnesia/*
systemctl restart rabbitmq-server
```

---

## 十二、故障排查

### 12.1 install.sh 报 `$'\r': command not found`

**原因**：脚本文件包含 Windows 换行符（CRLF），Linux bash 无法识别。

**解决**：v1.3 打包工具已自动处理。如遇旧版包：

```bash
sudo apt install -y dos2unix
dos2unix deploy/install.sh deploy/uninstall.sh bin/*.sh
```

### 12.2 systemd 服务启动失败 Permission denied (exit code 203/EXEC)

**原因**：systemd 以非 root 用户运行服务，但可执行文件位于 `/root/` 目录下。

**解决**：v1.3 的 `install.sh` 已设置 `ProtectHome=no` 并显式传递 `PATH` 环境变量。如仍遇问题：

```bash
which java   # 确认系统路径
sudo systemctl edit autowin-server.service
# 添加:
# [Service]
# ProtectHome=no
```

### 12.3 服务无限重启

```bash
# 1. 停止服务
sudo systemctl stop autowin-server

# 2. 查看日志
journalctl -u autowin-server -n 30 --no-pager

# 3. 手动测试
cd /opt/autowin-server && sudo -u autowin-server ./bin/start.sh

# 4. 修复后重启
sudo systemctl start autowin-server
```

### 12.4 JDK 找不到

```bash
java -version
# 如果未安装
sudo apt install -y openjdk-17-jdk
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
```

### 12.5 常用排查命令速查

| 场景 | 命令 |
|------|------|
| 服务状态 | `systemctl status autowin-server --no-pager` |
| 最近 50 条日志 | `journalctl -u autowin-server -n 50 --no-pager` |
| 实时跟踪日志 | `journalctl -u autowin-server -f --no-pager` |
| 手动启动调试 | `cd /opt/autowin-server && sudo -u autowin-server ./bin/start.sh` |
| 端口占用检查 | `ss -tlnp \| grep 8680` |
| Java 进程 | `ps aux \| grep app.jar` |
| 重置失败计数 | `systemctl reset-failed autowin-server` |

### 12.6 env-install.sh 离线安装故障

**Redis/Erlang/RabbitMQ dpkg 安装失败**：

```bash
# 检查 deb 包是否存在
ls -la packages/ | grep -E "redis|erlang|rabbitmq"

# 检查目标机器架构
uname -m

# 修复依赖
sudo apt-get install -f -y

# 重试安装（已成功组件会自动跳过）
sudo bash env-install.sh
```

**MySQL 安装卡在 "需要外网拉取包"**：

- 有外网：等待下载完成即可
- 完全无外网：需预下载 mysql-server deb 包放入 packages/ 目录

**MinIO 服务启动失败**：

```bash
sudo chown -R minio-user:minio-user /opt/autowin-env/minio/data
sudo chmod +x /usr/local/bin/minio
sudo systemctl restart minio
```

---

## 十三、离线部署完整流程

离线部署采用 **两步走** 策略：

```
┌─────────────────────────────────────────────────────┐
│  Step 1: 基础环境安装 (env-install.sh)               │
│  ─────────────────────────────────────────────────  │
│  安装 JDK / MySQL / Redis / MinIO / Erlang+RabbitMQ │
│  所有组件均为预编译包, 无需编译工具链                  │
│  输出: 环境就绪, 可被 install.sh 检测到               │
└──────────────────────┬──────────────────────────────┘
                       ↓ 验证: env-ctl.sh status
┌──────────────────────┴──────────────────────────────┐
│  Step 2: 服务端应用安装 (deploy/install.sh)          │
│  ─────────────────────────────────────────────────  │
│  检测环境 → 配置参数 → 部署 JAR → 数据库迁移 → 启动  │
│  仅做环境检查, 不再执行组件安装                       │
└─────────────────────────────────────────────────────┘
```

```bash
# Step 1: 上传两个包到目标机器
scp autowin-env-1.3.0-*.tar.gz root@target:/opt/
scp autowin-server-1.3.0-*.tar.gz root@target:/opt/

# Step 2: 安装基础环境
cd /opt
tar -xzf autowin-env-1.3.0-*.tar.gz
cd autowin-env-1.3.0-*
sudo bash env-install.sh

# Step 2 验证: 确认基础环境就绪
sudo /opt/autowin-env/bin/env-ctl.sh status
java -version
redis-cli ping

# Step 3: 安装服务端应用
cd /opt
tar -xzf autowin-server-1.3.0-*.tar.gz
cd autowin-server-1.3.0-*
sudo bash deploy/install.sh --offline

# Step 3 验证: 确认服务运行
systemctl status autowin-server --no-pager
curl http://127.0.0.1:8680/api/monitoring/services
```

### 离线包内容

| 组件 | 版本 | 文件名 | 安装方式 |
|------|------|--------|----------|
| JDK | 17.0.12 Temurin | `jdk17.tar.gz` | 解压安装 |
| MySQL | 8.0 APT Config | `mysql-apt-config_0.8.33-1_all.deb` | dpkg + apt (需外网) |
| Redis Server | 7.0.3 | `redis-server_7.0.3_<arch>.deb` | dpkg 安装 |
| Redis Tools | 7.0.3 | `redis-tools_7.0.3_<arch>.deb` | dpkg 安装 |
| Erlang | 26.2.5.9 | `otp_src_26.2.5.9.tar.gz` | 源码编译 |
| RabbitMQ | 3.13.7 | `rabbitmq-server_3.13.7-1_all.deb` | dpkg 安装 |
| MinIO | latest | `minio` (二进制) | 二进制复制 + systemd |

### 镜像源说明

| 镜像类型 | 地址 | 用途 |
|---------|------|------|
| **清华 TUNA (apt)** | `mirrors.tuna.tsinghua.edu.cn` | Ubuntu/Debian 系统包 |
| **清华 TUNA (yum)** | `mirrors.tuna.tsinghua.edu.cn` | CentOS/RHEL/Rocky/Alma 系统包 |
| **腾讯云 Adoptium** | `mirrors.cloud.tencent.com/adoptium` | JDK 17+ (Adoptium Temurin) |
| **腾讯云 MinIO** | `mirrors.cloud.tencent.com/minio` | MinIO 对象存储 |

---

## 十四、SELinux 与内核调优

### SELinux 配置

CentOS/RHEL 系统默认启用 SELinux：

```bash
sestatus
sudo setenforce 0  # 临时
sudo sed -i 's/SELINUX=enforcing/SELINUX=permissive/' /etc/selinux/config  # 永久
```

### 系统内核参数调优

写入 `/etc/sysctl.d/99-autowin.conf`：

```ini
net.core.somaxconn = 65535
net.core.netdev_max_backlog = 65535
net.ipv4.tcp_keepalive_time = 600
net.ipv4.tcp_keepalive_intvl = 30
net.ipv4.tcp_keepalive_probes = 10
net.ipv4.tcp_fin_timeout = 30
net.ipv4.tcp_tw_reuse = 1
fs.file-max = 65535
net.ipv4.ip_local_port_range = 1024 65535
```

```bash
sudo sysctl -p /etc/sysctl.d/99-autowin.conf
```

### 文件描述符限制

```bash
echo "* soft nofile 65535" | sudo tee -a /etc/security/limits.conf
echo "* hard nofile 65535" | sudo tee -a /etc/security/limits.conf
echo "autowin-server soft nofile 65535" | sudo tee -a /etc/security/limits.conf
echo "autowin-server hard nofile 65535" | sudo tee -a /etc/security/limits.conf
```

### 防火墙配置

```bash
# Ubuntu UFW
sudo ufw allow 8680/tcp
sudo ufw allow 8681/tcp
sudo ufw allow 8080/tcp
sudo ufw allow 8081/tcp
sudo ufw reload

# CentOS firewalld
sudo firewall-cmd --permanent --add-port=8680/tcp
sudo firewall-cmd --permanent --add-port=8681/tcp
sudo firewall-cmd --permanent --add-port=8080/tcp
sudo firewall-cmd --permanent --add-port=8081/tcp
sudo firewall-cmd --reload
```
