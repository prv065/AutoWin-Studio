# AutoWin Studio v1.2 Web 服务端部署文档

## 部署包来源

Web 服务端部署包由代码环境生成，不在 Web 页面中生成。

### 🆕 v1.2 双版本打包

```bash
# 打包 v1.2 增强版 Web Server（推荐）
npm run dist:v12:web
# 或
npm run packager:cli -- --target-version v1.2 --platform web --targets web

# 打包 v1.1 稳定版 Web Server（向后兼容）
npm run dist:v11:web
# 或
npm run packager:cli -- --target-version v1.1 --platform web --targets web
```

### 图形化生成（推荐 ⭐🆕）

```bash
npm run packagerGUI
```

在**v2图形化打包工具**中：
1. 选择 **"v1.2 (增强版)"** 版本
2. 选择 **"Web Server (tar.gz)"** 平台卡片
3. 工具会自动执行环境检测 + 依赖安装 + 代码合并 + 打包

产物为：`autowin-studio-server-1.2.0-linux-x64.tar.gz`

> 详细双版本打包说明见 [PACKAGING_GUIDE.md](./PACKAGING_GUIDE.md) "零、v1.2 双版本架构概览" 章节

---

## 一、快速部署（3 步）

将 tar 包上传到 Linux 服务器后执行：

```bash
tar -xzf autowin-studio-server-v1.2.0-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

### 🆕 v1.2 安装脚本增强流程

```
Step 1/7 - 基础环境检测     → 检查 Node.js/npm/systemd/内存/磁盘
                              ↓ 检测失败时自动安装（Node.js/npm）
Step 2/7 - 🆕 v1.2依赖检测   → 检测express/cors/cookie-parser/multer/whois-json
                              ↓ 缺失时自动安装（npm install）
Step 3/7 - 安装配置          → 交互式输入（回车使用默认值）
Step 4/7 - 创建用户与目录    → 创建运行用户和数据目录+WHOIS缓存目录
Step 5/7 - 同步文件&安装依赖  → 复制文件 + npm install(含v1.2新增依赖)
Step 6/7 - 配置服务          → systemd + Nginx（可选）+ WHOIS限流配置
Step 7/7 - 启动服务&验证     → 启动并确认运行正常 + WHOIS接口测试
```

> **v1.2 新增**: Step 2 专门检测 v1.2 新增的 npm 依赖项（express 及其插件、whois-json），确保 WHOIS 代理层可用。

### 默认参数

| 参数 | 默认值 | 说明 | v1.2变化 |
|------|--------|------|:--------:|
| 安装目录 | `/opt/autowin-server` | 程序文件存放位置 | - |
| 数据目录 | `/var/lib/autowin-server` | 日志、配置、数据 | - |
| 运行用户 | `autowin-server` | 系统用户名 | - |
| 服务端口 | `8680` | Node.js 监听端口 | - |
| Nginx | **默认不安装** | 可选反向代理 | - |
| **WHOIS缓存目录** | **`/var/lib/autowin-server/cache/whois/`** | **WHOIS查询结果缓存(TTL=1小时)** | **🆕新增** |
| **WHOIS限流阈值** | **60次/分钟/IP** | **API速率限制** | **🆕新增** |

### 访问地址

安装成功后：

```
本机访问:   http://127.0.0.1:8680/
外部访问:   http://<服务器IP>:8680/

🆕 v1.2 新增API端点:
  POST /api/nettools/speedtest     # 测速接口
  POST /api/nettools/diagnosis     # 诊断接口
  POST /api/nettools/whois         # WHOIS查询接口(需POST,限流60次/分钟)
```

---

## 二、交互式安装详解

执行 `sudo bash deploy/install.sh` 后的交互流程（v1.2增强版）：

```bash
============================================================
    AutoWin Studio Web Server v1.2 安装向导
============================================================

本安装脚本将执行以下操作:
  1. 检测运行环境（Node.js、npm、systemd 等）
  2. 🆕 检测 v1.2 特定依赖（express、whois-json 等）
  3. 创建系统用户和目录（含 WHOIS 缓存目录）
  4. 同步发布文件到安装目录
  5. 安装 Node 运行依赖（含 v1.2 新增依赖）
  6. 配置 systemd 服务（含 WHOIS 限流中间件）
  7. （可选）配置 Nginx 反向代理
  8. 启动服务并验证（含 WHOIS 接口测试）

是否继续安装? [Y/n]: y

═══ Step 1/7 - 基础环境检测 ═══

[OK]   发布包校验通过: /home/user/autowin-studio-server-v1.2.0
[OK]   Node.js v20.11.0 ✓ (要求 >= 18)
[OK]   npm v10.2.4 ✓
[OK]   systemctl ✓
[OK]   系统内存: 8GB ✓
[OK]   磁盘可用空间: 20480MB ✓ (建议 >= 200MB)
[OK]   操作系统: ubuntu 22.04 (x86_64)

所有基础环境检测通过 ✓

═══ Step 2/7 - 🆕 v1.2 依赖检测 ═══

[OK]   package.json 包含 express 依赖定义 ✓
[OK]   package.json 包含 cors 依赖定义 ✓
[OK]   package.json 包含 cookie-parser 依赖定义 ✓
[OK]   package.json 包含 multer 依赖定义 ✓
[OK]   package.json 包含 whois-json 依赖定义 ✓
[INFO] 将在 Step 5 中自动安装这些依赖...

═══ Step 3/7 - 安装配置（交互式） ═══

请输入安装配置（直接回车使用默认值）:

  服务名称       [autowin-server]: 
  安装目录       [/opt/autowin-server]: 
  数据目录       [/var/lib/autowin-server]: 
  运行用户       [autowin-server]: 
  服务端口       [8680]: 
  🆕 WHOIS限流(次/分钟) [60]: 
  配置 Nginx 反向代理? (可选) [y/N]: n    ← 默认跳过

配置确认:
  服务名称:   autowin-server
  安装目录:   /opt/autowin-server
  数据目录:   /var/lib/autowin-server
  运行用户:   autowin-server
  服务端口:   8680
  🆕 WHOIS限流: 60 次/分钟/IP
  Nginx:      否 (直接访问服务端口)

确认以上配置? [Y/n]: y

...（自动完成后续步骤）...

═══ Step 5/7 - 安装依赖 ═══

[INFO] 执行 npm install --production...
added 153 packages in 12s
[OK]   express@4.18.2 ✓
[OK]   cors@2.8.5 ✓
[OK]   cookie-parser@1.4.6 ✓
[OK]   multer@1.4.5-lts.1 ✓
[OK]   whois-json@3.0.1 ✓
[INFO] 所有 v1.2 依赖安装成功!

═══ Step 6/7 - 配置服务 ═══

[INFO] 创建 WHOIS 缓存目录: /var/lib/autowin-server/cache/whois/
[INFO] 配置 WHOIS 限流中间件: 60 requests/min/IP
[INFO] 配置 systemd 服务...

═══ Step 7/7 - 启动服务 & 验证 ═══

[INFO] 启动 autowin-server 服务...
[OK]   服务状态: active (running) ✓

🆕 v1.2 API 接口验证:
[OK]   GET  /api/settings → 200 OK
[OK]   GET  /api/license → 200 OK
[OK]   POST /api/nettools/whois (test query) → 200 OK (响应时间: 1.2s)

═══════════════════════════════════════════════════════
         AutoWin Studio Server v1.2.0 安装成功！          
              代号: Network Insight (网络洞察)           
═══════════════════════════════════════════════════════

  服务信息:
    版本:       v1.2.0 (Enhanced)
    服务名称:   autowin-server
    本机访问:   http://127.0.0.1:8680/
    外部访问:   http://192.168.1.50:8680/
    数据目录:   /var/lib/autowin-server
    日志文件:   /var/lib/autowin-server/logs/server.log
    配置文件:   /var/lib/autowin-server/settings.json
    🆕 WHOIS缓存: /var/lib/autowin-server/cache/whois/

  🆕 v1.2 新增API:
    POST /api/nettools/speedtest   # 智能网络测速
    POST /api/nettools/diagnosis   # 网络健康诊断
    POST /api/nettools/whois       # WHOIS域名查询(限流60次/min)

  常用管理命令:
    查看状态:   systemctl status autowin-server.service --no-pager
    启动服务:   systemctl start autowin-server.service
    停止服务:   systemctl stop autowin-server.service
    重启服务:   systemctl restart autowin-server.service
    查看日志:   journalctl -u autowin-server.service -f --no-pager
    应用日志:   tail -f /var/lib/autowin-server/logs/server.log
    🆕 清WHOIS缓存: rm -rf /var/lib/autowin-server/cache/whois/*
    卸载服务:   bash deploy/uninstall.sh
```

### 🆕 v1.2 依赖缺失时：自动修复场景

当服务器缺少 express 或 whois-json 等依赖时：

```bash
═══ Step 2/7 - 🆕 v1.2 依赖检测 ═══

[WARN] package.json 中定义了 express 但 node_modules 中未找到
[WARN] package.json 中定义了 whois-json 但 node_modules 中未找到
[INFO] 这些依赖将在 Step 5 中自动安装...

═══ Step 5/7 - 安装依赖 ═══

[INFO] 检测到缺失依赖，正在自动安装...
[INFO] 执行 npm install --production...
added 153 packages in 15s
[OK]   express@4.18.2 ✓ (自动安装成功)
[OK]   whois-json@3.0.1 ✓ (自动安装成功)
[INFO] 所有 v1.2 依赖已补全!
```

> **注意**: tar.gz 包中**预包含**了 `node_modules`(生产依赖),正常情况下不会触发此步骤。
> 仅当手动删除了 node_modules 或使用 `--no-deps` 参数时会进入此分支。

---

## 三、环境变量安装（非交互模式）

支持通过环境变量覆盖默认值，跳过交互提示：

```bash
sudo SERVICE_NAME=autowin-server \
     INSTALL_DIR=/opt/autowin-server \
     DATA_DIR=/var/lib/autowin-server \
     RUN_USER=autowin-server \
     SERVICE_PORT=8680 \
     INSTALL_NGINX=0 \
     🆕 WHOIS_RATE_LIMIT=60 \
     bash deploy/install.sh
```

| 变量 | 默认值 | 说明 | v1.2变化 |
|------|--------|------|:--------:|
| `SERVICE_NAME` | `autowin-server` | systemd 服务名 | - |
| `INSTALL_DIR` | `/opt/autowin-server` | 程序安装目录 | - |
| `DATA_DIR` | `/var/lib/autowin-server` | 数据存储目录 | - |
| `RUN_USER` | `autowin-server` | 运行用户名 | - |
| `RUN_GROUP` | `autowin-server` | 运行用户组名 | - |
| `SERVICE_PORT` | `8680` | 服务监听端口 | - |
| `INSTALL_NGINX` | `0` | 是否安装Nginx（0=否,1=是） | - |
| **`WHOIS_RATE_LIMIT`** | **`60`** | **WHOIS API每分钟每IP请求限制** | **🆕新增** |

---

## 四、Nginx 可选配置

如果需要域名访问、HTTPS 或负载均衡，可在安装时选择启用 Nginx：

```bash
sudo bash deploy/install.sh
# 到 Step 3 时输入:
# 配置 Nginx 反向代理? (optional) [y/N]: y
# Nginx 对外端口 [9070]: 80
```

或通过环境变量：

```bash
sudo INSTALL_NGINX=1 PUBLIC_PORT=80 bash deploy/install.sh
```

### 🆕 v1.2 Nginx 配置增强

启用后的架构：

```
用户浏览器 → 80 (Nginx) → 127.0.0.1:8680 (Node.js Express)
            ↑
         支持 WebSocket、静态缓存、SSL 终结
         🆕 支持 /api/nettools/* 路由代理(Whois等新API)
```

**Nginx 配置示例** (`/etc/nginx/conf.d/autowin-server.conf`)：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 🆕 v1.2: 增加请求体大小限制(WHOIS查询可能需要)
    client_max_body_size 1m;

    location / {
        proxy_pass http://127.0.0.1:8680;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;

        # 🆕 v1.2: 超时设置(WHOIS查询可能较慢)
        proxy_read_timeout 30s;
        proxy_send_timeout 30s;
    }

    # 🆕 v1.2: 禁止直接访问敏感路径(安全加固)
    location ~* /(node_modules|logs|cache)/ {
        deny all;
        return 404;
    }
}
```

Nginx 配置文件位置：`/etc/nginx/conf.d/autowin-server.conf`

---

## 五、系统要求

### 必需项

| 要求 | 版本/条件 | 检测命令 | 自动安装 | v1.2变化 |
|------|----------|----------|---------|:--------:|
| 操作系统 | Ubuntu 22.04+/Debian 12+/CentOS 9+ | `cat /etc/os-release` | - | - |
| Node.js | >= 18.x（推荐20 LTS） | `node --version` | ✅ 支持 | - |
| npm | 随Node.js安装 | `npm --version` | ✅ 支持 | - |
| systemd | 系统自带 | `systemctl --version` | ❌ 需自带 | - |
| 磁盘空间 | >= 200MB可用(**v1.2建议300MB**,含缓存) | `df -h .` | ❌ 需手动清理 | **🆕提高要求** |
| 内存 | >= 512MB(**v1.2建议1GB**,Express多进程) | `free -h` | - | **🆕建议提高** |

### 🆕 v1.2 可选项（新增）

| 依赖 | 用途 | 版本要求 | 安装命令 |
|------|------|----------|----------|
| **express** | HTTP服务器框架(核心依赖) | ^4.18.x | 自动安装(tar.gz预包含) |
| **cors** | CORS跨域支持(WHOIS代理) | ^2.8.x | 自动安装 |
| **cookie-parser** | Cookie解析(Web激活) | ^1.4.x | 自动安装 |
| **multer** | 文件上传中间件 | ^1.4.x | 自动安装 |
| **whois-json** | WHOIS查询库 | ^3.0.x | 自动安装 |

> **说明**: 以上5个依赖已在 tar.gz 包的 `node_modules` 中**预安装**,正常安装流程无需联网下载。
> 仅在特殊情况下(如手动清理了node_modules)才会触发自动安装。

### 其他可选项（继承v1.1）

| 依赖 | 用途 | 安装命令 |
|------|------|----------|
| Nginx | 反向代理/HTTPS/域名 | `apt install nginx` |
| Python3 | 桌面自动化功能 | `apt install python3` |
| Helm | Helm K8s 功能 | 见 Helm 文档 |

### 网络诊断工具依赖（v1.2 NetTools 功能所需）

NetTools 网络工具集依赖以下系统命令，安装脚本会自动检测并尝试安装缺失的工具：

| 命令 | 用途 | Debian/Ubuntu | RHEL/CentOS | Windows |
|------|------|---------------|-------------|---------|
| `ping` | Ping连通性测试 | `apt install iputils-ping` | `yum install iputils` | ✅ 内置 |
| `traceroute` | 路径追踪 | `apt install traceroute` | `yum install traceroute` | ✅ 内置(tracert) |
| `tracepath` | 路径追踪(备选) | `apt install iputils` | `yum install iputils` | - |
| `whois` | WHOIS域名查询 | `apt install whois` | `yum install whois` | 需安装 |
| `dig` | DNS查询 | `apt install dnsutils` | `yum install bind-utils` | ✅ 内置(nslookup) |
| `ss` | 网络连接/端口查看 | `apt install iproute2` | `yum install iproute` | - |

> **一键安装（Debian/Ubuntu）**: `sudo apt-get install -y iputils-ping traceroute whois dnsutils iproute2`
>
> **一键安装（RHEL/CentOS）**: `sudo yum install -y iputils traceroute whois bind-utils iproute`
>
> **说明**: 安装脚本 `deploy/install.sh` 已集成自动检测逻辑，缺失工具会在安装过程中自动安装。

---

## 六、日志系统

### 日志类型与路径（v1.2增强版）

| 日志类型 | 路径 | 格式 | 说明 | v1.2变化 |
|---------|------|------|------|:--------:|
| **应用日志** | `/var/lib/autowin-server/logs/server.log` | 纯文本 | 服务启动/API调用/错误信息 | **🆕 含WHOIS/测速/诊断相关日志** |
| **访问日志** | `/var/lib/autowin-server/logs/access.log` | JSON(每行一条) | HTTP请求详情,含IP/操作/耗时 | **🆕 含/api/nettools/*请求记录** |
| **systemd日志** | journalctl | 纯文本 | 进程级别日志(stdout/stderr) | - |
| **🆕 WHOIS缓存日志** | `/var/lib/autowin-server/logs/whois-cache.log` | JSON | WHOIS查询缓存命中/未命中记录 | **🆕新增** |

### 访问日志格式（JSON）— v1.2增强

每条记录包含完整的请求信息：

```json
{
  "ts": "2026-05-18T10:30:45.123Z",
  "ip": "192.168.1.100",
  "method": "POST",
  "path": "/api/nettools/whois",           // 🆕 v1.2 新增路径
  "query": "{}",
  "statusCode": 200,
  "durationMs": 1200,                       // 🆕 WHOIS可能较慢(1-3秒)
  "userAgent": "Mozilla/5.0 ...",
  "referer": "http://192.168.1.50:8680/",
  "body": "{\"domain\":\"***REDACTED***\"}" // 🆕 域名字段脱敏
}
```

**安全处理**：密码、token、secret、**域名(Whois)、IP地址(部分脱敏)** 等敏感字段自动脱敏为 `***REDACTED***` 或 `113.108.xxx.xxx`

### 🆕 WHOIS缓存机制

**目的**: 减少对WHOIS服务器的请求次数,提升响应速度,避免触发限流。

**缓存策略**:
| 参数 | 值 | 说明 |
|------|-----|------|
| **缓存位置** | `/var/lib/autowin-server/cache/whois/` | 文件系统缓存 |
| **缓存格式** | JSON文件(`{domain}.json`) | 每个域名一个文件 |
| **TTL(Time To Live)** | **1小时(3600秒)** | 过期后重新查询 |
| **最大缓存条目** | **1000条** | 超出后LRU淘汰最旧条目 |
| **缓存键** | 域名(小写标准化) | `example.com` |

**缓存命中示例**:
```javascript
// 第一次查询: 未命中缓存 → 向WHOIS服务器请求 → 存入缓存(耗时1.2s)
// 第二次查询(59分钟内): 命中缓存 → 直接返回(耗时5ms)
// 第三次查询(61分钟后): 缓存过期 → 重新向WHOIS服务器请求
```

**缓存清理命令**:
```bash
# 手动清空所有WHOIS缓存
rm -rf /var/lib/autowin-server/cache/whois/*

# 查看缓存大小
du -sh /var/lib/autowin-server/cache/whois/

# 查看缓存条目数
ls /var/lib/autowin-server/cache/whois/ | wc -l
```

### 日志轮转

访问日志超过 **50MB** 自动备份，保留最近 **5** 个历史文件：
```
/var/lib/autowin-server/logs/
├── access.log                          # 当前活跃日志
├── access.log.2026-05-18T10-30-00Z.log # 历史备份
├── server.log                          # 应用日志
└── whois-cache.log                     # 🆕 WHOIS缓存日志
```

### Web界面查看日志

在Web管理界面中点击「日志」选项卡：

```
┌─────────────────────────────────────────────────────┐
│ 诊断日志                                             │
│ [服务日志] [访问日志] [过滤关键字...]                  │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 时间                      | IP地址      | 方法│路径│
│ │ 2026-05-18 10:30:45 | 192.168.1.100 | POST│/api/nettools/whois │ │  ← 🆕 v1.2
│ │ 2026-05-18 10:30:44 | 192.168.1.101 | POST│/api/nettools/speedtest│ │  ← 🆕 v1.2
│ │ 2026-05-18 10:30:43 | 192.168.1.102 | GET │/api/license            │ │
│ └─────────────────────────────────────────────────┘ │
│ 150 条访问记录 (显示 100 条)    [刷新][复制][清空][导出]│
└─────────────────────────────────────────────────────┘
```

支持功能（继承v1.1 + v1.2增强）:
- **双Tab切换**：服务日志 / 访问日志
- **关键字过滤**：实时搜索日志内容（支持搜索"whois"/"speedtest"/"diagnosis"）
- **访问日志多维过滤**：按IP地址、HTTP方法、状态码过滤
- **🆕 按API路径过滤**：可筛选只看`/api/nettools/*`的新API请求
- **导出**：可导出为`.log`文件下载
- **清空**：分别清空服务日志或访问日志

---

## 七、验证部署

### 服务状态检查

```bash
# 查看 systemd 服务状态
systemctl status autowin-server.service --no-pager

# 预期输出:
# ● autowin-server.service - AutoWin Studio Server v1.2.0
#    Loaded: loaded (/etc/systemd/system/autowin-server.service; enabled)
#    Active: active (running) since ...
```

### 接口测试（v1.2完整版）

#### 继承v1.1的基础接口

```bash
# 本地接口测试
curl -i http://127.0.0.1:8680/

# 基础API
curl http://127.0.0.1:8680/api/settings
curl http://127.0.0.1:8680/api/license
curl http://127.0.0.1:8680/api/doctor
curl http://127.0.0.1:8680/api/monitoring/system
curl http://127.0.0.1:8680/api/monitoring/services

# 日志接口
curl "http://127.0.0.1:8680/api/logs?type=server&lines=100"
curl "http://127.0.0.1:8680/api/logs/access?lines=50"
```

#### 🆕 v1.2新增接口测试

```bash
# === 测速接口测试 ===
curl -X POST http://127.0.0.1:8680/api/nettools/speedtest \
  -H "Content-Type: application/json" \
  -d '{"testMode":"auto","serverRegion":"auto","threadCount":4,"testDuration":10}'

# 预期响应(简化):
# {"ok":true,"data":{"downloadSpeed":125.5,"uploadSpeed":45.2,"latencyAvg":12,...}}

# === 诊断接口测试 ===
curl -X POST http://127.0.0.1:8680/api/nettools/diagnosis \
  -H "Content-Type: application/json" \
  -d '{}'

# 预期响应(简化):
# {"ok":true,"data":{"score":85,"grade":"良好","reachableCount":7,...}}

# === WHOIS接口测试(重要!限流测试) ===
# 正常查询
curl -X POST http://127.0.0.1:8680/api/nettools/whois \
  -H "Content-Type: application/json" \
  -d '{"domain":"example.com"}'

# 预期响应(简化):
# {"ok":true,"data":{"domainName":"EXAMPLE.COM","registrar":"GoDaddy, LLC",...}}

# 限流测试(第61次应返回429)
for i in $(seq 1 61); do
  curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:8680/api/nettools/whois \
    -H "Content-Type: application/json" -d '{"domain":"test'$i'.com"}'
done
# 第61次应输出: 429 (Rate limit exceeded)

# 等待60秒后恢复
sleep 60
curl -X POST http://127.0.0.1:8680/api/nettools/whois \
  -H "Content-Type: application/json" -d '{"domain":"example.com"}'
# 应输出: 200 OK (限流重置)
```

### 浏览器访问

```
http://<服务器IP>:8680/
```

首次打开需要激活授权（见下方「激活策略」章节）。

**🆕 v1.2功能验证清单（浏览器端）：**
- [ ] 左侧导航栏出现"智能测速"、"网络诊断"、"WHOIS查询"、"IP知识库"四个新入口
- [ ] 点击"智能测速"→显示SVG弧形仪表盘(初始状态为0)→点击"开始测速"→观察动画→等待完成(<15秒)→查看结果
- [ ] 点击"网络诊断"→点击"开始诊断"→等待完成(<15秒)→查看健康评分(0-100分)→展开详细结果
- [ ] 点击"WHOIS查询"→输入域名(example.com)→点击"查询"→等待(≤3秒)→查看结果(含隐私保护标识)
- [ ] 点击"IP知识库"→浏览三大知识模块→尝试搜索功能

---

## 八、激活策略（继承v1.1，无变化）

Web服务端为**全局激活**模式：

- 激活信息保存到 `/var/lib/autowin-server/settings.json`
- 服务端激活一次后，**所有访问该Web服务的终端均可使用**
- 移除授权后，所有访问端重新进入未激活状态

### 激活方式

> **如需获取授权密钥，请联系管理员。**
>
> 密钥生成方法详见 [FEATURES.md](./FEATURES.md) "授权与激活机制 > 密钥生成" 章节。

然后在Web界面的「设置→许可证」中粘贴密钥进行激活。

### 许可证类型

| 类型 | 说明 | 示例 |
|------|------|------|
| `PRO` | 专业版（永久） | `--plan PRO` |
| `PRO` + 天数 | 专业版（限时） | `--plan PRO --days 365` |

---

## 九、运维命令速查表（v1.2增强版）

### 服务管理（无变化）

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

### 日志查看（v1.2增强）

```bash
# 实时跟踪 systemd 日志（进程级）
journalctl -u autowin-server.service -f --no-pager

# 最近 100 行 systemd 日志
journalctl -u autowin-server.service -n 100 --no-pager

# 实时跟踪应用日志（业务级）
tail -f /var/lib/autowin-server/logs/server.log

# 实时跟踪访问日志（JSON格式）
tail -f /var/lib/autowin-server/logs/access.log

# 🆕 实时跟踪 WHOIS 缓存日志
tail -f /var/lib/autowin-server/logs/whois-cache.log

# 搜索访问日志中某 IP 的记录
grep '"ip":"192.168.1.100"' /var/lib/autowin-server/logs/access.log

# 🆕 搜索 WHOIS 相关请求
grep '/api/nettools/whois' /var/lib/autowin-server/logs/access.log

# 🆕 搜索测速相关请求
grep '/api/nettools/speedtest' /var/lib/autowin-server/logs/access.log

# 🆕 搜索诊断相关请求
grep '/api/nettools/diagnosis' /var/lib/autowin-server/logs/access.log
```

### 🆕 WHOIS缓存管理（新增）

```bash
# 查看缓存目录大小和条目数
echo "缓存大小:" && du -sh /var/lib/autowin-server/cache/whois/
echo "缓存条目:" && ls /var/lib/autowin-server/cache/whois/ | wc -l

# 查看最近缓存的域名
ls -lt /var/lib/autowin-server/cache/whois/ | head -20

# 手动清空所有缓存(慎用,会导致下次查询变慢)
rm -rf /var/lib/autowin-server/cache/whois/*

# 清理过期缓存(保留未过期的)
find /var/lib/autowin-server/cache/whois/ -type f -mmin +60 -delete
```

### 环境健康检查（v1.2增强）

```bash
# Node.js 版本
node --version

# 内存占用
free -h

# 磁盘占用
df -h /opt/autowin-server

# 🆕 磁盘占用详情(含缓存目录)
du -sh /var/lib/autowin-server/*
# 输出示例:
# 12K     /var/lib/autowin-server/logs
# 4.0K    /var/lib/autowin-server/settings.json
# 256K    /var/lib/autowin-server/cache/whois/    ← 🆕 WHOIS缓存

# 端口监听
ss -tlnp | grep '8680'

# 进程信息
ps aux | grep server.js | grep -v grep

# 🆕 查看Express进程数(可能有多worker)
ps aux | grep 'node.*server' | grep -v grep | wc -l
```

### 更新部署（v1.2增强 + 智能升级检测）

> **🆕 v1.2.1 新增**: `install.sh` 现在支持**智能升级检测**，自动识别已有安装并进入升级模式！

#### 升级模式 vs 全新安装

| 特性 | 全新安装 | 升级模式（自动检测） |
|------|:--------:|:-------------------:|
| **触发条件** | 无旧版本 | 检测到 systemd 服务或安装目录 |
| **版本显示** | 无 | 显示当前版本号 (如 v1.1.0) |
| **配置默认值** | 使用通用默认值 | 自动使用现有配置作为默认值 |
| **确认提示** | "是否继续安装?" | "**是否继续升级安装?**" |
| **数据保留** | N/A | ✅ 自动保留 settings.json、授权信息 |
| **成功提示** | "安装成功！" | "**升级成功！🎉 v1.1 → v1.2.0**" |

#### 方式一：使用智能升级脚本（推荐 ⭐）

```bash
# 1. 备份当前数据（可选但推荐）
sudo cp /var/lib/autowin-server/settings.json /tmp/settings-backup.json

# 2. 解压新版本
tar -xzf autowin-studio-server-v1.2.0-linux-x64.tar.gz
cd autowin-studio-server-*

# 3. 执行安装脚本（自动检测到旧版本并进入升级模式）
sudo bash deploy/install.sh

# 🆕 脚本会自动:
#   ✓ 检测到已有安装 (如 v1.1.0)
#   ✓ 显示当前版本和安装目录
#   ✓ 检查授权状态 (无需重新激活)
#   ✓ 使用现有配置作为默认值
#   ✓ 保留数据和缓存
```

#### **🆕 升级模式交互流程示例**

```bash
$ sudo bash deploy/install.sh

═══ 🔄 检测到已有安装 (升级模式) ═══          ← 🆕 自动识别

当前安装信息:
  已安装版本: 1.1.0                              ← 🆕 旧版本
  安装包版本: v1.2.0                             ← 🆕 新版本
  安装目录:   /opt/autowin-server
  数据目录:   /var/lib/autowin-server

✓ 可升级 (v1.1.0 → v1.2.0)                     ← 🆕 版本比较结果

✓ 配置文件存在 (将被保留)                        ← 🆕 状态检查
✓ 授权信息存在 (无需重新激活)                    ← 🆕 许可证检测

升级说明:
  • 配置和授权信息将自动保留
  • 数据目录 (/var/lib/autowin-server) 不受影响
  • 服务将短暂中断 (~5秒)
  • 建议先备份: sudo cp /var/lib/autowin-server/settings.json /tmp/settings-backup.json

> 请输入 Y 继续，或 N 取消                       ← 🆕 醒目提示
是否继续升级安装? [Y/n]: y                       ← 输入 Y 回车

[OK]   开始升级安装...                           ← 🆕 确认反馈

═══ Step 1/6 - 基础环境检测 ═══
[OK]   Node.js v20.11.0 ✓ (要求 >= 18)
[OK]   systemctl ✓
...

═══ Step 2/6 - 升级配置（检测到 1.1.0） ═══      ← 🆕 标题变化
[INFO] 自动使用现有安装目录: /opt/autowin-server  ← 🆕 智能填充
升级模式将保留以下配置（直接回车确认）:           ← 🆕 提示优化
  提示: 如需修改配置，可输入新值覆盖

  服务名称       [autowin-server]:                ← 直接回车即可
  安装目录       [/opt/autowin-server]:            ← 已填入现有路径
  数据目录       [/var/lib/autowin-server]:
  ...

... (后续步骤与全新安装相同) ...

═══════════════════════════════════════════════════════
     AutoWin Studio Server 升级成功！🎉              ← 🆕 成功提示
═══════════════════════════════════════════════════════

  版本变更:   1.1.0 → v1.2.0                         ← 🆕 版本对比
  ✓ 配置和授权信息已保留 (无需重新激活)
  ✓ 数据目录未受影响: /var/lib/autowin-server
```

#### **⚠️ 版本比较与特殊情况处理**

脚本会自动比较**已安装版本**和**安装包版本**：

| 场景 | 示例 | 提示颜色 | 建议操作 |
|:-----|:-----|:--------:|:---------|
| **正常升级** | `v1.1 → v1.2` | 🟢 绿色 `✓` | ✅ 继续安装 |
| **版本相同** | `v1.2 = v1.2` | 🟡 黄色 `⚠️` | 仅修复损坏时继续 |
| **降级警告** | `v1.2 → v1.1` | 🔴 红色 `⚠️` | ❌ 不建议（可能不兼容） |
| **版本未知** | `未知 → v1.2` | 🔵 蓝色 `ℹ️` | ⚠️ 可继续但跳过检查 |

**降级警告详情示例**：
```
⚠️  检测到降级 (v1.2.0 → v1.1.0)

  当前安装的版本比安装包版本更高！
  降级可能导致数据不兼容或功能异常。

  如确定要降级,请确保:
    • 已备份重要数据
    • 了解可能的风险

是否继续降级安装? [Y/n]: n                  ← 强制确认
```

#### 方式二：手动升级步骤（高级用户）

```bash
# 1. 停止当前服务
sudo systemctl stop autowin-server.service

# 2. 备份数据（重要!）
mkdir -p /tmp/autowin-backup-$(date +%Y%m%d_%H%M%S)
cp -r /var/lib/autowin-server/settings.json /tmp/autowin-backup-*/settings.json
cp -r /var/lib/autowin-server/cache/ /tmp/autowin-backup-*/cache/

# 3. 解压新版本
tar -xzf autowin-studio-server-v1.2.0-linux-x64.tar.gz
cd autowin-studio-server-*

# 4. 执行安装
sudo bash deploy/install.sh

# 5. 验证升级
systemctl status autowin-server.service --no-pager
curl http://127.0.0.1:8680/api/license | head -20
```

### 升级注意事项

| 场景 | 说明 | 建议 |
|------|------|------|
| **服务中断时间** | 约 5-10 秒 | 选择低峰期执行升级 |
| **配置兼容性** | v1.1 配置完全兼容 v1.2 | 无需修改任何配置文件 |
| **许可证兼容性** | v1.1 密钥在 v1.2 继续有效 | 无需重新激活 |
| **🆕 配置保留增强(v1.2.1)** | 升级时自动搜索3个路径的配置文件，并备份恢复 `auth-token.json` | 即使旧版数据目录不在默认路径也能正确保留 |
| **WHOIS 缓存** | 自动保留或重建 | 可手动清理: `rm -rf /var/lib/autowin-server/cache/whois/*` |
| **日志文件** | 不受影响，继续写入原日志 | 建议定期清理旧日志 |
| **回滚方案** | 保留备份可快速回退 | 见下方 Q13 详细说明 |

### 卸载（无变化）

```bash
sudo bash deploy/uninstall.sh
```

卸载脚本会执行：
- 停止并禁用 systemd 服务
- 删除服务配置文件
- 删除 Nginx 配置（如有）
- **保留数据目录**（需手动删除）：`/var/lib/autowin-server`（**🆕 含WHOIS缓存**）
- **保留程序目录**（需手动删除）：`/opt/autowin-server`

---

## 十、常见问题（v1.2增强版）

### Q1-Q8: 继承v1.1的问题（无变化）

详见v1.1部署文档的Q1-Q8（端口无法访问、服务启动失败、修改端口、HTTPS配置、日志清理、Node.js自动安装、自动安装失败、自定义Node.js版本）

### 🆕 Q9: WHOIS查询返回429错误？

**原因**: 触发了API限流（默认60次/分钟/IP）

**解决方案**:
```bash
# 方式1: 等待1分钟后自动恢复（限流窗口重置）

# 方式2: 调整限流阈值（编辑配置文件）
sudo nano /var/lib/autowin-server/config/default.json
# 修改:
# {
#   "whois": {
#     "rateLimit": {
#       "windowMs": 60000,
#       "maxRequests": 120  ← 从60提高到120
#     }
#   }
# }
sudo systemctl restart autowin-server.service

# 方式3: 清除特定IP的限流记录(重启服务即可,限流数据在内存中)
sudo systemctl restart autowin-server.service
```

### 🆕 Q10: WHOIS查询很慢(>5秒)？

**原因**: 某些国家TLD的WHOIS服务器响应慢或网络延迟高

**解决方案**:
```bash
# 方式1: 检查是否命中缓存(第二次查询同一域名应该很快<10ms)
tail -1 /var/lib/autowin-server/logs/whois-cache.log
# 如果看到 "CACHE HIT: example.com" 则表示使用了缓存

# 方式2: 调整超时时间(默认10秒)
sudo nano /var/lib/autowin-server/config/default.json
# 修改:
# {
#   "whois": {
#     "timeout": 15000  ← 从10000ms提高到15000ms(15秒)
#   }
# }
sudo systemctl restart autowin-server.service

# 方式3: 检查服务器到WHOIS服务器的网络连通性
time whois example.com  # 使用系统whois命令测试
# 如果系统命令也慢,说明是网络问题而非应用问题
```

### 🆕 Q11: 测速结果显示的是服务器带宽而不是我的带宽？

**现象**: Web版测速结果与本地测速工具差异很大

**原因**: 这是**正常的架构设计**。Web版的NetTools工具在**服务器侧执行**，所以测速反映的是**服务器的网络质量**而非您本地电脑的网络质量。

**解决方案**:
- 如需测量**自己电脑的真实带宽**，请使用**Windows桌面版**或**Ubuntu桌面版**的AutoWin Studio（本地执行模式）
- Web版测速适合的场景：监控**服务器本身**的网络健康状况、团队共享服务器网络质量基准

**如何确认当前是哪种模式**:
- Web版界面会在测速结果旁显示提示文字: "⚠️ 此结果基于服务器网络质量"
- 桌面版则显示: "✅ 本机真实带宽测试"

### 🆕 Q12: v1.2的express依赖安装失败？

**错误信息**: `npm ERR! Could not resolve dependency` 或 `ECONNREFUSED`

**解决方案**:
```bash
# 原因1: 网络问题(无法访问npm registry)
# 解决: 使用国内镜像源
npm config set registry https://registry.npmmirror.com
sudo bash deploy/install.sh  # 重新运行安装脚本

# 原因2: Node.js版本过低(express 4.x需要Node.js>=14)
# 解决: 升级Node.js
node --version  # 如果显示v12.x或更低,需要升级
# 安装脚本会自动升级到Node.js 20 LTS

# 原因3: 权限不足
# 解决: 确保使用sudo执行
sudo bash deploy/install.sh
```

### 🆕 Q13: 如何从v1.1升级到v1.2？

**场景**: 已有v1.1 Web Server在运行，想升级到v1.2

**步骤**:
```bash
# 1. 备份数据(重要!)
mkdir -p /tmp/autowin-backup-$(date +%Y%m%d)
cp /var/lib/autowin-server/settings.json /tmp/autowin-backup-*/settings.json

# 2. 下载v1.2部署包
scp user@build-server:/path/to/autowin-studio-server-v1.2.0-linux-x64.tar.gz .

# 3. 解压并安装(会自动检测到已有安装并进行升级)
tar -xzf autowin-studio-server-v1.2.0-linux-x64.tar.gz
cd autowin-studio-server-v1.2.0
sudo bash deploy/install.sh

# 安装脚本会:
# ✅ 检测到旧版本配置(settings.json)并保留
# ✅ 🆕 v1.2.1: 自动搜索多个路径的配置文件(默认DATA_DIR/旧服务文件DATA_DIR/安装目录/data/)
# ✅ 🆕 v1.2.1: 同时备份恢复 auth-token.json (认证令牌)
# ✅ 安装新的express/whois-json等依赖
# ✅ 创建WHOIS缓存目录
# ✅ 🆕 v1.2.1: 自动检测并安装网络诊断工具(traceroute/whois/dig等)
# ✅ 重启服务(不停机滚动更新,如果有systemd reload支持)
# ✅ 验证v1.2新API可用(/api/nettools/whois等)

# 4. 验证升级成功
curl -X POST http://127.0.0.1:8680/api/nettools/whois \
  -H "Content-Type: application/json" -d '{"domain":"example.com"}'
# 应返回200 OK

# 5. (可选) 回滚方案
# 如果v1.2有问题,想回退到v1.1:
sudo systemctl stop autowin-server.service
# 恢复旧版本文件
# sudo bash deploy/uninstall.sh  # 先卸载v1.2
# 重新安装v1.1的tar.gz包
```

---

## 十一、目录结构（v1.2完整版）

```
/opt/autowin-server/                    # 程序安装目录
├── src/
│   ├── common/                        # 🆕 公共代码(两版本共享)
│   │   ├── utils/
│   │   ├── components/
│   │   └── shared-modules/
│   ├── v1.2/                          # 🆕 v1.2版本特定代码
│   │   └── nettools/tools/
│   │       ├── speedtest-engine.js    # 🆕 测速引擎
│   │       ├── diagnosis.js           # 🆕 诊断引擎
│   │       ├── whois.js               # 🆕 WHOIS模块
│   │       └── ip-knowledge.js        # 🆕 IP知识库
│   ├── server/                        # 服务端代码
│   │   ├── server.js                  # 主入口(Express)
│   │   ├── routes/                    # API路由
│   │   │   ├── api.js                 # 通用API
│   │   │   ├── auth.js                # 授权相关
│   │   │   ├── monitoring.js          # 监控数据
│   │   │   ├── nettools.js            # NetTools路由(增强)
│   │   │   ├── speedtest.js           # 🆕 /api/nettools/speedtest
│   │   │   ├── diagnosis.js           # 🆕 /api/nettools/diagnosis
│   │   │   └── whois.js              # 🆕 /api/nettools/whois
│   │   └── web-bridge.js              # Web端桥接
│   ├── renderer/                      # 前端UI代码
│   │   ├── index.html                 # 主页面(含v1.2新UI组件)
│   │   └── renderer.js               # 前端逻辑
│   └── shared/                        # 共享模块
├── config/
│   └── default.json                   # 🆕 默认配置(含WHOIS限流参数)
├── package.json                       # 🆕 含express/cors/whois-json等新依赖
├── package-lock.json
├── version.txt                         # v1.2.0
└── node_modules/                      # 生产依赖(🆕 含express及其插件)

/var/lib/autowin-server/                # 数据目录
├── logs/
│   ├── server.log                     # 应用日志(🆕 含v1.2新API日志)
│   ├── access.log                     # 访问日志(JSON格式,🆕 含nettools请求)
│   └── whois-cache.log               # 🆕 WHOIS缓存命中/未命中日志
├── cache/                             # 🆕 缓存目录
│   └── whois/                         # WHOIS查询结果缓存
│       ├── example.com.json           # 缓存文件示例
│       └── baidu.com.json
├── settings.json                      # 全局配置(语言/主题/授权)
└── (其他运行时数据)

/etc/systemd/system/
└── autowin-server.service             # Systemd服务配置(🆕 含WHOIS限流env)
```

---

## 附录: v1.1 vs v1.2 部署差异速查表

| 维度 | v1.1 | v1.2 | 变化影响 |
|------|------|------|----------|
| **安装步骤数** | 6步 | **7步(+1依赖检测)** | 多一步但更可靠 |
| **npm依赖数** | ~20个 | **~25个(+5个)** | tar.gz体积略增大(~5MB) |
| **磁盘空间需求** | ≥200MB | **≥300MB(+缓存)** | 建议预留更多空间 |
| **内存建议** | ≥512MB | **≥1GB** | Express多进程模式 |
| **API端点数** | ~15个 | **~18个(+3个)** | 防火墙需放行新路径 |
| **日志类型** | 2种(server+access) | **3种(+whois-cache)** | 日志监控需关注新日志 |
| **缓存机制** | 无 | **WHOIS缓存(1h TTL)** | 首次查询慢,后续快 |
| **限流机制** | 无 | **WHOIS 60次/分钟/IP** | 高频调用需注意 |

---

## 附录B: 三平台升级机制对比

| 特性 | Windows 桌面版 | Ubuntu 桌面版 | Web 服务端 |
|:-----|:--------------:|:------------:|:----------:|
| **安装包格式** | NSIS (`setup.exe`) + Portable | DEB / AppImage / tar.gz | tar.gz (Linux x64) |
| **升级命令** | 运行 `setup.exe` | `sudo dpkg -i xxx.deb` | `sudo bash deploy/install.sh` |
| **智能检测** | ✅ 自定义NSIS脚本 | ✅ preinst/postinst | ✅ install.sh 完整检测 |
| **版本比较** | ✅ 4种场景处理 | ✅ 4种场景处理 | ✅ 4种场景处理 |
| **降级警告** | 🔴 红色警告对话框 | 🔴 终端红色警告 | 🔴 终端红色警告 |
| **配置保留** | ✅ AppData目录自动保留 | ✅ ~/.config 自动保留 | ✅ settings.json 自动保留 |
| **授权延续** | ✅ 无需重新激活 | ✅ 无需重新激活 | ✅ 无需重新激活 |
| **数据备份** | 卸载时可选删除/保留 | 自动备份到 /tmp | 可选手动备份 |
| **成功提示** | 弹窗显示版本变更 | 终端输出详细信息 | 终端输出+systemd状态 |
| **回滚支持** | 重装旧版本安装包 | `dpkg -i old-version.deb` | 恢复备份tar.gz |

### 各平台详细文档

- 📖 **Windows桌面版**: [USER_MANUAL_WINDOWS.md](./USER_MANUAL_WINDOWS.md#23-版本升级覆盖安装)
- 📖 **Ubuntu桌面版**: [USER_MANUAL_UBUNTU.md](./USER_MANUAL_UBUNTU.md#23-版本升级覆盖安装)
- 📖 **Web服务端**: [USER_MANUAL_WEB.md](./USER_MANUAL_WEB.md#24-版本升级从旧版本升级) 或本章"更新部署"
- 📦 **最终用户指南**: [WEB_README.md](./WEB_README.md#16-版本升级从旧版本升级)
| **Nginx配置** | 基础反向代理 | **🆌 增加超时+路径保护** | 建议更新Nginx配置 |
| **回滚复杂度** | 低 | **中等(需清理新依赖)** | 建议先备份 |

---

*文档版本: 2.0 | 最后更新: 2026-05-18 | 适用版本: AutoWin Studio v1.2.0 (Enhanced) Web Server*
*上一版本: v1.1 部署文档 (2026-05-14)*
