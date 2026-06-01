# AutoWin Studio v1.3 Web 服务端快速入门

> **版本**: 1.3.0 (Network Insight 网络洞察) | **更新日期**: 2026-05-27

---

## 一、快速部署

### 1.1 环境要求

| 要求 | 版本 | 说明 |
|------|:----:|------|
| 操作系统 | Ubuntu 20.04+ / Debian 11+ | 推荐 Ubuntu 22.04 LTS |
| 内存 | ≥ 4GB | 测速功能占用较高 |
| 磁盘 | ≥ 500MB 可用空间 | 含运行时和日志 |
| Node.js | 内置（无需单独安装） | 随安装包提供 |

### 1.2 安装步骤

```bash
# 1. 解压安装包
tar -xzf autowin-studio-server-1.2.0-linux-x64.tar.gz
cd autowin-studio-server-*

# 2. 执行自动安装脚本（含依赖检测、服务注册、目录创建）
sudo bash deploy/install.sh

# 3. 访问服务
http://<服务器IP>:8680/
```

### 1.3 激活授权

首次访问时需输入许可证密钥激活。如需激活，**请联系管理员获取授权密钥**。

> 激活后全局生效，所有访问该服务的用户均可使用完整功能。

### 1.4 常用管理命令

| 操作 | 命令 |
|:-----|:-----|
| 启动服务 | `sudo systemctl start autowin-server` |
| 停止服务 | `sudo systemctl stop autowin-server` |
| 重启服务 | `sudo systemctl restart autowin-server` |
| 查看状态 | `sudo systemctl status autowin-server` |
| 查看日志 | `sudo journalctl -u autowin-server -f` |
| 卸载服务 | `sudo bash deploy/uninstall.sh` |

### 1.5 可选：Nginx 反向代理（生产环境推荐）

将 Nginx 配置文件复制到 Nginx 配置目录：

```bash
sudo cp deploy/nginx/autowin.conf /etc/nginx/conf.d/
sudo nginx -t && sudo systemctl reload nginx
```

访问地址变为：`http://<域名>/` 或 `https://<域名>/`（需配置 SSL）

### 1.6 版本升级（从旧版本升级）

> **🆕 v1.2 新增**: 安装脚本支持智能升级检测，自动识别已有安装！

#### 升级步骤

```bash
# 1. 备份当前配置（可选但推荐）
sudo cp /var/lib/autowin-server/settings.json /tmp/settings-backup.json

# 2. 停止当前服务
sudo systemctl stop autowin-server

# 3. 解压新版本安装包
tar -xzf autowin-studio-server-1.2.0-linux-x64.tar.gz
cd autowin-studio-server-*

# 4. 执行安装脚本（自动检测到旧版本并进入升级模式）
sudo bash deploy/install.sh

# 5. 启动服务并验证
sudo systemctl start autowin-server
sudo systemctl status autowin-server
```

#### 🔄 智能升级交互体验

执行 `install.sh` 后，脚本会**自动检测旧版本并进行比较**：

```
═══ 🔄 检测到已有安装 (升级模式) ═══

当前安装信息:
  已安装版本: 1.1.0                    ← 自动识别
  安装包版本: 1.2.1                    ← 新版本
  安装目录:   /opt/autowin-server
  数据目录:   /var/lib/autowin-server

✓ 可升级 (v1.1.0 → v1.2.1)            ← 版本比较结果

✓ 配置文件存在 (将被保留)
✓ 授权信息存在 (无需重新激活)         ← 无需重新激活！

升级说明:
  • 配置和授权信息将自动保留
  • 数据目录不受影响
  • 服务将短暂中断 (~5秒)

> 请输入 Y 继续，或 N 取消
是否继续升级安装? [Y/n]: y              ← 输入 Y 回车即可

[OK]   开始升级安装...                  ← 确认后继续
```

#### ⚠️ 特殊情况处理

| 场景 | 提示信息 | 建议操作 |
|:-----|:---------|:---------|
| **正常升级** (旧 < 新) | `✓ 可升级 (v1.1 → v1.2)` | ✅ 继续安装 |
| **版本相同** (旧 = 新) | `⚠️ 版本相同 (v1.2.1)` | 如修复损坏可继续，否则取消 |
| **降级警告** (旧 > 新) | `⚠️ 检测到降级 (v1.2 → v1.1)` | ❌ 不建议，除非明确需要 |
| **版本未知** | `ℹ️ 版本信息不完整` | 可继续，跳过检查 |

#### ✅ 升级保障

| 项目 | 说明 |
|:-----|:-----|
| **配置保留** | settings.json 自动保留，无需重新配置 |
| **授权延续** | 许可证密钥继续有效，无需重新激活 |
| **数据安全** | 日志、缓存等数据不受影响 |
| **中断时间** | 约 5-10 秒（建议低峰期操作） |
| **回滚支持** | 备份后可快速回退到旧版本 |

> 💡 **详细部署文档**: [SERVER_DEPLOYMENT.md](docs/docs1.2/SERVER_DEPLOYMENT.md) "更新部署" 章节

#### 🌐 三平台升级方式对比

| 平台 | 安装包类型 | 升级命令/操作 | 智能检测 |
|:-----|:-----------|:-------------|:--------:|
| **Windows 桌面版** | `setup.exe` / `portable.exe` | 直接运行安装程序 | ✅ NSIS 自定义脚本 |
| **Ubuntu 桌面版** | `.deb` / `AppImage` / `.tar.gz` | `sudo dpkg -i xxx.deb` | ✅ preinst/postinst 脚本 |
| **Web 服务端** | `.tar.gz` (Linux x64) | `sudo bash deploy/install.sh` | ✅ install.sh 完整检测 |

> 📖 **各平台详细升级说明**: [USER_MANUAL_WINDOWS.md](docs/docs1.2/USER_MANUAL_WINDOWS.md) / [USER_MANUAL_UBUNTU.md](docs/docs1.2/USER_MANUAL_UBUNTU.md) / [USER_MANUAL_WEB.md](docs/docs1.2/USER_MANUAL_WEB.md)

---

## 二、v1.2 功能更新日志

### 🆕 新增功能

| 功能 | 说明 |
|:-----|:-----|
| **智能网络测速** | 多节点并行测试（Cloudflare + SpeedTest CN），支持下载/上传速度、延迟、抖动测量，SVG 仪表盘可视化展示 |
| **网络健康诊断** | 8 个主流站点并发探测，0-100 分健康评分，四级等级标识（优秀/良好/一般/较差），问题清单与修复建议 |
| **WHOIS 域名查询** | 12 字段域名信息解析，隐私保护识别（🔒 标注），状态码告警（高危红色 / 注意黄色 / 安全绿色），到期提醒 |
| **IP 归属地查询** | 查询 IP 地址的地理位置、运营商、ASN、时区等信息 |
| **路由管理** | 查询和管理服务器路由表，支持路径追踪和网络接口查看 |
| **API 请求工具** | 类似 Postman 的接口调试工具，支持多种 HTTP 方法和请求体格式 |
| **代理监测** | 监测服务器代理进程状态和监听端口 |
| **请求监控** | HTTP/HTTPS 流量捕获与分析，支持 MITM 解密（桌面版） |

### 🔧 重要改进

| 改进项 | 说明 |
|:-------|:-----|
| **测速引擎重写** | 从单节点简单测试升级为多节点并行 + 统计分析 + SVG 动画仪表盘，准确性提升 300% |
| **诊断算法优化** | 探测方式从 HTTP HEAD 改为 ICMP Ping（桌面版）/ DNS+TCP 连接（Web 版），消除防火墙误判 |
| **UI 体验升级** | 时间戳转换器布局优化、TestTools 首页分组标题样式调整、正则表达式标志按钮即时反馈 |
| **NetTools 分组重组** | 按"基础 / 诊断 / 配置 / 监控 / 快速参考"功能属性分组，替代原有按版本新旧分组 |
| **性能优化** | 网络监控设备发现缓存（60s TTL）、前端防重入锁、rAF 渲染优化，显著降低 CPU 占用 |
| **跨平台对齐** | Windows / Ubuntu / Web 三平台功能完全一致（除平台特有功能外） |

### 🐛 Bug 修复

| 问题 | 修复方案 |
|:-----|:--------|
| Web 服务启动失败（createApiRouter is not a function） | 修复 api.js 中函数闭合括号缺失导致模块导出异常 |
| 网络诊断全部站点不可达却显示 100 分 | 改用 ICMP Ping / DNS+TCP 探测方式，评分逻辑基于实际可达性 |
| WHOIS 查询结果布局错乱 | 从网格卡片改为行式列表布局（固定标签宽度 + 值区自适应） |
| 网络监控页面卡顿/CPU 占用过高 | 设备发现缓存 + 单函数统计替代多进程调用 + 前端防重入锁 |
| 正则表达式标志按钮点击无反馈 | 添加即时视觉反馈（状态提示文字 + 标志位说明） |
| SVG 仪表盘高 DPI 屏幕模糊 | 优化矢量渲染参数，适配 4K 显示器 |
| 弱网环境下测速超时不返回结果 | 增加超时兜底机制和降级提示 |
| 深色主题部分颜色不可读 | 统一主题变量对比度标准（≥ 4.5:1） |

---

## 三、功能概览

### NetTools 网络工具集（22+ 工具）

```
NetTools
├── 📡 基础工具组        IP子网计算 / 公私网判断 / 子网划分 / MAC查询
├── 🔍 诊断工具组        Ping / DNS / 端口扫描 / Traceroute
├── ⚙️ 配置工具组        配置生成器
├── 📊 监控工具组        流量监控 / 智能测速🆕 / 网络诊断🆕 / WHOIS🆕 / IP归属地🆕
└── 📚 快速参考组        IP计算器 / IP知识库 / HTTP状态码 / 端口列表
```

### TestTools 测试工具集

```
TestTools
├── 数据处理             JSON 工具箱 / SQL 格式化
├── 文本处理             正则表达式测试 / 时间戳转换
├── 安全工具             密码生成器 / 代码加解密
├── 网络工具             API 请求🆕 / 路由管理🆕 / 请求监控🆕 / 代理监测🆕
└── 桌面自动化           工作台 / 元素拾取 / 录制回放（仅桌面版）
```

> ⚠️ **注意**：Web 版中所有网络操作在服务器侧执行，结果反映的是服务器到目标网络的连通性。

---

## 四、注意事项

1. **执行位置**：Web 版的 Ping、DNS、测速、诊断等工具均在服务器上执行，反映的是服务器的网络状况
2. **端口要求**：默认使用 `8680` 端口，请确保防火墙已放行
3. **权限要求**：部分功能（如路由管理）需要 root 权限
4. **数据安全**：所有用户数据存储在服务器本地，不会上传至外部服务器

---

## 五、获取帮助

- 完整用户手册：[USER_MANUAL_WEB.md](docs/docs1.2/USER_MANUAL_WEB.md)
- 功能清单：[FEATURES.md](docs/docs1.2/FEATURES.md)
- 部署指南：[SERVER_DEPLOYMENT.md](docs/docs1.2/SERVER_DEPLOYMENT.md)

如有问题或需要技术支持，请联系管理员。

---

<div align="center">

**AutoWin Studio v1.2** — 让运维更高效，让协作更简单 ⚡

</div>
