# AutoWin Studio v1.2 发布与交付清单

## 版本信息

| 属性 | 值 |
|------|-----|
| **产品名称** | AutoWin Studio |
| **当前版本** | v1.2.1 |
| **代号名称** | Network Insight（网络洞察） |
| **发布日期** | 2026-05-27 |
| **代码状态** | 增强版（Enhanced） |
| **上一版本** | v1.1.1 (稳定版 Stable, 2026-05-14) |

---

## 交付形态

### 🆕 双版本打包支持

v1.2 引入双版本架构，可同时发布 **v1.1 稳定版** 和 **v1.2 增强版**：

| 平台 | v1.1 产物 (Stable) | v1.2 产物 (Enhanced) | 说明 |
|------|-------------------|---------------------|------|
| **Windows 桌面版** | `AutoWin Studio-1.1.1-x64-setup.exe`<br>`AutoWin Studio-1.1.1-x64-portable.exe` | `AutoWin Studio-1.2.0-x64-setup.exe`<br>`AutoWin Studio-1.2.0-x64-portable.exe` | 安装包 + 便携包 |
| **Ubuntu 桌面版** | `AutoWin Studio-1.1.1-linux-x64.AppImage`<br>`autowin-studio_1.1.1_amd64.deb` | `AutoWin Studio-1.2.0-linux-x64.AppImage`<br>`autowin-studio_1.2.0_amd64.deb` | 便携版 + Debian 包 |
| **Web 服务端版** | `autowin-studio-server-1.1.1-linux-x64.tar.gz` | `autowin-studio-server-1.2.0-linux-x64.tar.gz` | Linux 服务器部署包 |

### 推荐发布策略

```
生产环境用户 → 使用 v1.1 稳定版（经过充分验证）
功能尝鲜用户 → 使用 v1.2 增强版（新功能测试中）
团队内部测试 → 同时部署两个版本进行A/B对比
```

---

## 打包命令

### 前置准备

```bash
npm install
```

### 可视化打包工具 v2（推荐 ⭐🆕）

```bash
npm run packagerGUI
```

**v1.2 新增特性：**
- ✅ **双版本选择面板**: 可视化切换 v1.1 / v1.2
- ✅ **版本详情侧边栏**: 实时显示选中版本的功能列表和统计
- ✅ **版本差异对比**: 一键查看两个版本的功能差异矩阵
- ✅ 环境自动检测与一键修复（继承 v1.1）
- ✅ 实时显示打包进度和日志

### 🆕 v1.2 专用命令

```bash
# 快速打包 v1.2 增强版（最常用）
npm run packager:cli -- --target-version v1.2

# 快速打包 v1.1 稳定版（向后兼容）
npm run packager:cli -- --target-version v1.1

# 参数式指定版本
npm run packager:cli -- --target-version v1.2
npm run packager:cli -- --target-version v1.1
```

### v1.1 继承的命令（保持不变）

```bash
# Windows 桌面版（默认v1.2）
npm run dist

# Windows 桌面版（跳过 Python 运行时，减小体积）
npm run dist:skip-python

# Ubuntu 桌面版（AppImage + deb）
npm run dist:linux

# Web 服务端版
npm run dist:web
```

产物输出目录：`release/`

---

## Web 部署交付（v1.2增强）

### tar.gz 包内容要求

#### v1.2 Web Server 包新增内容

```
autowin-studio-server-1.2.0-linux-x64/
├── src/
│   ├── common/                    # 🆕 公共代码(两版本共享)
│   │   ├── utils/
│   │   ├── components/
│   │   └── shared-modules/
│   ├── v1.2/                      # 🆕 v1.2版本特定代码
│   │   └── nettools/tools/
│   │       ├── speedtest-engine.js    # 🆕 重写测速引擎
│   │       ├── diagnosis.js           # 🆕 网络诊断引擎
│   │       ├── whois.js               # 🆕 WHOIS查询模块
│   │       └── ip-knowledge.js        # 🆕 IP知识库数据
│   ├── server/                  # Express 服务端代码
│   │   ├── server.js            # 主入口
│   │   ├── routes/              # API 路由
│   │   │   ├── api.js           # 通用API
│   │   │   ├── auth.js          # 授权相关
│   │   │   ├── monitoring.js    # 监控数据
│   │   │   ├── nettools.js      # 🆕 NetTools增强路由
│   │   │   │   ├── speedtest.js     # /api/nettools/speedtest
│   │   │   ├── diagnosis.js      # /api/nettools/diagnosis
│   │   │   └── whois.js          # /api/nettools/whois
│   │   └── web-bridge.js        # Web端桥接
│   ├── renderer/               # 前端UI代码
│   │   ├── index.html          # 主页面
│   │   └── renderer.js         # 前端逻辑
│   └── shared/                 # 共享模块
├── deploy/
│   ├── install.sh              # 一键安装脚本（含环境检测+express依赖安装）
│   └── uninstall.sh            # 卸载脚本
├── config/
│   └── default.json            # 默认配置（含WHOIS限流参数）
├── package.json                # 🆕 新增express/cors等依赖
├── package-lock.json
├── version.txt                 # v1.2.0
└── node_modules/               # 生产依赖（已预安装，含express）
```

#### 🆕 v1.2 新增依赖项

| 依赖 | 版本 | 用途 | 是否必需 |
|------|------|------|:-------:|
| `express` | ^4.18.x | HTTP服务器框架 | ✅ 必需 |
| `cors` | ^2.8.x | CORS跨域支持 | ✅ 必需(WHOIS代理) |
| `cookie-parser` | ^1.4.x | Cookie解析(Web激活) | ✅ 必需 |
| `multer` | ^1.4.x | 文件上传中间件 | ✅ 必需 |
| `whois-json` | ^3.0.x | WHOIS查询库 | ✅ 必需(新增) |

### 安装方式

```bash
tar -xzf autowin-studio-server-v1.2.0-*.tar.gz
cd autowin-studio-server-*
sudo bash deploy/install.sh
```

**v1.2 安装脚本增强点：**
- ✅ 自动检测并安装 express 及其依赖（如缺失）
- ✅ 验证 v1.2 特定代码目录完整性
- ✅ 配置 WHOIS 限流参数（60次/分钟/IP）
- ✅ 创建 WHOIS 缓存目录

默认配置：
- 服务端口：`8680`
- 安装目录：`/opt/autowin-server/`
- 数据目录：`/var/lib/autowin-server/`
- Nginx：默认不安装（可选）
- **WHOIS缓存**: `/var/lib/autowin-server/cache/whois/` (TTL=1小时)

访问地址：`http://<服务器IP>:8680/`

---

## 文档交付清单

### 必需文档（随产品发布）— v1.2完整套件

| 文档 | 用途 | 页数估计 | 相比v1.1变化 |
|------|------|---------|------------|
| `USER_MANUAL.md` | 用户手册索引与快速导航 | ~5页 | 更新索引链接到v1.2子手册 |
| `USER_MANUAL_WINDOWS.md` | Windows桌面版完整使用手册 | ~30页 | **新增测速/诊断/WHOIS章节** |
| `USER_MANUAL_UBUNTU.md` | Ubuntu桌面版完整使用手册 | ~25页 | **新增测速/诊断/WHOIS章节** |
| `USER_MANUAL_WEB.md` | Web服务端版完整使用手册 | ~35页 | **新增WHOIS代理说明/批量诊断** |
| `FEATURES.md` | 功能清单与产品定位 | ~15页 | **重写,突出4大新功能** |
| `SERVER_DEPLOYMENT.md` | Web服务端详细部署指南 | ~20页 | **新增express依赖安装/WHOIS配置** |
| `RELEASE_NOTES.md` | 版本迭代记录与关键变更 | ~25页 | **完全重写,v1.2专属** |
| `1.2需求文档_标准化.md` | PRD标准化需求规格说明书 | ~50页 | **全新文档(1368行)** |
| `PRD_v1.2_UNIFIED.md` | **统一需求文档（合并版）** | ~60页 | **🆕 合并自两个原始需求文档，已修正与实现不一致** |

### 开发参考文档（可选）

| 文档 | 用途 | 相比v1.1变化 |
|------|------|------------|
| `PACKAGING_GUIDE.md` | 打包工具使用指南（含双版本支持） | **重写,新增版本选择章节** |
| `RELEASE_PACKAGE.md` | 本文件（发布交付清单） | **更新为v1.2格式** |
| `v1.2.0_RELEASE_NOTES.md` | v1.2.0详细迭代记录 | **全新文档** |

### 架构设计文档（内部参考）

| 文档 | 用途 |
|------|------|
| `docs/architecture/双版本架构设计方案.md` | 双版本架构技术设计 |
| `docs/architecture/双版本架构使用指南.md` | 开发者使用指南 |
| `docs/architecture/文档体系系统性总结报告.md` | docs1.1 vs docs1.2对比分析 |

---

## 发布后核验清单

### 🆕 v1.2新增功能专项核验

#### 测速引擎核验（P0⭐⭐⭐⭐⭐）

- [ ] **基本流程**: 点击"开始测速"→等待完成(≤15秒)→检查下载/上传速度数值→检查延迟抖动数据→验证SVG仪表盘动画流畅
- [ ] **多节点测试**: 手动切换Cloudflare vs SpeedTest CN节点→对比两次结果差异(<20%)
- [ ] **历史记录**: 完成3次测速→打开历史记录→确认最近10条按时间倒序排列→第11次应淘汰最旧记录(FIFO)
- [ ] **导出功能**: 点击"导出CSV"→验证文件包含downloadSpeed/uploadSpeed/latencyAvg/jitter等字段
- [ ] **准确性验证**: 与Speedtest.net对比连续5次→误差均<15%
- [ ] **边界情况**: 断网状态下点击测速→应显示友好错误提示而非崩溃;快速连续点击(3次/秒)→应防抖处理;关闭页面测速进行中→重新打开应恢复或提示
- [ ] **UI渲染**: 4K屏幕(DPI 200%)下仪表盘清晰无模糊;深色主题下颜色对比度≥4.5:1;动画在集成显卡下FPS≥30
- [ ] **本地执行(桌面版)**: Windows版测速结果反映本机真实带宽;Ubuntu版使用Linux原生命令(ifconfig/ping)
- [ ] **服务器执行(Web版)**: Web版测速反映服务器网络质量;应在界面明确提示"此结果基于服务器网络"

#### 网络诊断核验（P0⭐⭐⭐⭐⭐）

- [ ] **基本流程**: 点击"开始诊断"→等待完成(≤15秒)→查看健康评分(0-100分数字)→确认等级颜色正确(90-100🟢/70-89🔵/50-69🟡/0-49🔴)
- [ ] **8站检测**: 展开"详细结果"→确认百度/淘宝/京东/B站/抖音/腾讯/微博/知乎8站全部列出→每站显示状态(open/closed/timeout)+延迟(ms)
- [ ] **评分算法**: 模拟场景验证→0站失败=100分;1站不可达=85分(100-15);2站不可达=70分;全部不可达=0分
- [ ] **问题清单**: 当有异常站点时→问题列表卡片应出现→每卡片含图标(❌/⚠️)+标题+"建议操作"按钮
- [ ] **报告导出**: 点击"导出HTML"→新窗口打开报告→包含基本信息+评分总览+详细结果表+问题汇总;点击"复制文本"→剪贴板包含简洁文本格式;点击"PNG截图"→生成图片文件
- [ ] **异常场景**: 完全断网环境→诊断应显示0分并提示"网络不可用";部分网站超时→应正常扣分并标注超时站点;DNS解析失败→优雅降级显示错误信息
- [ ] **并发安全**: 快速连续点击诊断(5次)→不应崩溃或数据混乱;前一次未完成时再次点击→应取消前一次或排队

#### WHOIS查询核验（P1⭐⭐⭐）

- [ ] **有效域名查询**: 输入`example.com`→等待(≤3秒)→显示域名名称/注册商/创建时间/到期时间/DNS服务器/状态码等12个字段
- [ ] **无效输入处理**: 输入空字符串→提示"域名不能为输入";输入特殊字符(`!@#$%`)→提示"域名格式无效";输入超长字符串(>253字符)→提示"域名过长"
- [ ] **隐私保护识别**: 查询已启用隐私保护的域名→被隐藏字段显示🔒图标→Tooltip提示"该信息已启用隐私保护"→点击"查看原始WHOIS"展开完整原文(REDACTED标记保留)
- [ ] **状态码告警**: 查询`clientHold`状态域名→显示🔴红色警告横幅"该域名已暂停解析!网站无法访问!";查询`pendingDelete`状态域名→显示🔴红色警告"该域名即将删除!";查询正常域名(clientDeleteProhibited)→显示🟢绿色盾牌图标"安全锁定"
- [ ] **过期提醒**: 查询30天内到期域名→显示🟡黄色提示条"该域名将在X天后到期";查询已过期域名→显示🔴红色提示"该域名已过期!"
- [ ] **不同TLD支持**: 分别查询.com/.cn/.jp/.uk/.de域名→均能返回正确结果(不同WHOIS服务器);查询不存在的TLD(.xyzzy)→提示"不支持的顶级域"
- [ ] **限流触发**: 快速连续发送61次WHOIS请求(自动化脚本)→第61次应返回HTTP 429错误("Rate limit exceeded");等待60秒后恢复正常
- [ ] **数据准确性**: 随机抽取10个域名→与官方WHOIS服务(whois.domaintools.com)比对→字段一致性≥95%

#### IP知识库核验（P2⭐⭐⭐）

- [ ] **页面展示**: 进入知识库页面→顶部显示"公网IP vs 私网IP"对比表格→向下滚动显示RFC 1918三大地址段详解→底部显示特殊用途地址大全
- [ ] **内容完整性**: 公网vs私网对比表包含6个维度(唯一性/可达性/分配方式/类比/示例);RFC 1918表包含3类地址(范围/掩码/主机数/场景/CIDR);特殊地址表包含6个地址段(用途/说明/场景)
- [ ] **搜索功能**: 输入关键词"回环"→高亮显示127.0.0.0/8条目;输入"CGNAT"→定位到100.64.0.0/10;输入不存在的关键词→显示"未找到匹配内容"
- [ ] **外部链接**: 点击RFC文档链接→在新标签页打开对应RFC原文(IETF官网);链接有效性检查(无404)

### 平台兼容性核验（继承v1.1 + v1.2新增）

#### Windows桌面版核验

**v1.1继承功能（必须继续正常）：**
- [ ] 安装包可正常安装并启动
- [ ] 可输入密钥激活，显示授权状态
- [ ] TestTools工作台可识别窗口、读取元素树、操作录制
- [ ] 元素拾取器可获取控件信息
- [ ] 浏览器调试可用（Chromium + IE/Chrome/Firefox 4引擎）
- [ ] NetTools基础工具(Ping/DNS/端口扫描/Traceroute/IP计算/MAC查询等14个)全部可用
- [ ] Opstools全套(配置解密/Linux命令库/Helm Chart)可用
- [ ] 监控平台显示CPU/内存/磁盘/进程数据(Windows数据源)
- [ ] 日志系统可查看/过滤/导出日志(main.log + runtime.log)
- [ ] 多语言切换正常（中文↔英文自动刷新页面）
- [ ] 主题切换正常（浅色↔深色↔跟随系统）

**v1.2新增功能（Windows桌面版特有）：**
- [ ] **测速引擎**: 本机执行(非浏览器→服务器)→反映真实带宽;多节点并行下载;SVG仪表盘动画流畅;历史记录持久化(AppData目录)
- [ ] **网络诊断**: 本机执行→8站从本机出发;健康评分算法准确;报告可导出到本地文件系统
- [ ] **WHOIS查询**: 通过内置Node.js后端代理(桌面版自带Express实例);响应时间≤3秒;隐私保护和状态码告警正常
- [ ] **IP知识库**: 正常显示所有内容;搜索功能可用;外部链接可在系统浏览器打开

#### Ubuntu桌面版核验

**v1.1继承功能：**
- [ ] AppImage/deb可正常安装并启动
- [ ] 可输入密钥激活
- [ ] 工作台/拾取/录制显示"Windows Only"标记且禁用(灰色)
- [ ] 浏览器调试可用（Chromium + Chrome/Firefox 3引擎）
- [ ] NetTools基础工具全部可用(Linux原生命令实现:ping/dig/nmap/traceroute)
- [ ] Opstools配置解密(拖拽上传)、Linux命令库、Helm Chart可用
- [ ] 监控平台显示Linux系统指标(/proc/stat, /proc/meminfo, df -h)
- [ ] 日志系统正常工作
- [ ] 多语言/主题切换正常(GNOME/KDE桌面环境适配)

**v1.2新增功能（Ubuntu桌面版特有）：**
- [ ] **测速引擎**: Linux原生实现(ifconfig/ping替代PowerShell);可能因权限需要sudo(原始套接字);SVG仪表盘在X11/Wayland下渲染正确
- [ ] **网络诊断**: Linux原生命令实现;traceroute替代tracert;诊断结果准确
- [ ] **WHOIS查询**: 通过后端代理;Linux系统whois命令作为fallback(如果Node.js模块失败)
- [ ] **IP知识库**: 字体渲染正确(Noto Sans CJK);深色主题适配GNOME Dark模式

#### Web服务端版核验

**v1.1继承功能：**
- [ ] tar.gz可解压并执行install.sh安装(v1.2增强版install.sh)
- [ ] systemd服务`autowin-server.service`状态为active(running)
- [ ] 浏览器访问`http://<server-ip>:8680/`正常显示
- [ ] 首次访问提示未激活状态
- [ ] 输入密钥后激活成功，全局生效(所有访问终端)
- [ ] 日志页面双Tab切换正常(服务日志server.log + 访问日志access.log)
- [ ] 访问日志包含IP地址/HTTP方法/状态码/耗时等字段(JSON格式)
- [ ] 监控平台显示服务器性能数据(CPU/内存/磁盘/进程,5秒刷新)
- [ ] NetTools基础功能可用(Ping/DNS/端口扫描/Traceroute,**服务器侧执行**)
- [ ] Opstools配置解密(文件上传)、Helm Chart可用
- [ ] **无**打包工具菜单或`/api/packager`接口(安全设计)
- [ ] 多语言/主题切换正常

**v1.2新增功能（Web服务端版特有）：**
- [ ] **安装脚本增强**: install.sh自动检测并安装express/cors/cookie-parser/multer/whois-json依赖;验证src/v1.2目录完整性;创建WHOIS缓存目录
- [ ] **测速功能(Web)**: 访问`/api/nettools/speedtest`端点→服务器侧执行测速(反映**服务器**网络质量而非用户);UI明确提示"服务器侧测速";结果包含下载/上传/延迟/运营商信息
- [ ] **诊断功能(Web)**: 访问`/api/nettools/diagnosis`端点→8站从**服务器**出发检测;评分反映服务器网络健康状况;报告可导出(HTML/文本/PNG/PDF)
- [ ] **WHOIS查询(Web)**: 访问`/api/nettools/whois`端点(POST方法)→通过Express代理层转发WHOIS请求;限流60次/分钟/IP生效(第61次返回429);访问日志包含WHOIS请求记录(域名已脱敏为***REDACTED***)
- [ ] **IP知识库(Web)**: 纯前端静态内容(无需API);正常显示所有表格和内容;搜索功能客户端实现
- [ ] **安全性验证**: WHOIS接口仅接受POST方法(GET返回405);输入域名经过正则白名单校验(防止命令注入);响应中敏感字段(email/phone)已脱敏;CORS配置仅允许同源请求

### 打包工具核验（v1.2增强版）

**v1.1继承功能：**
- [ ] `npm run packagerGUI`可打开图形化界面
- [ ] 环境检测结果正确显示(Node.js/npm/Git/electron-builder版本号)
- [ ] 缺失依赖可一键修复(electron-builder/Git/express等)
- [ ] 可生成Windows桌面包(Windows环境)
- [ ] 可生成Ubuntu桌面包(Linux环境)
- [ ] 可生成Web Server tar.gz(任意平台)
- [ ] 打包产物可在对应平台正常安装运行
- [ ] 日志实时显示且无报错

**v1.2新增功能（packagerGUI v2）：**
- [ ] **版本选择面板显示**: 左侧面板包含两个单选项"v1.1(稳定版)"和"v1.2(增强版)"→每个选项带状态徽章(Stable/Latest)→默认选中v1.2
- [ ] **版本详情侧边栏**: 选择某个版本后→右侧面板动态更新→显示版本号/代号/发布日期/功能总数/状态→列出该版本的新功能列表(带优先级标签P0/P1/P2)
- [ ] **版本差异对比**: 点击"查看完整差异"按钮→弹出模态框或跳转新页面→以表格形式对比v1.1和v1.2的功能矩阵→高亮显示新增(🆕绿色)/修改(🔄黄色)/删除(❌红色)的功能→支持导出差异报告为Markdown/CSV
- [ ] **v1.2特殊环境检测**: 选择v1.2时→额外检测`versions/v1.2.json`配置文件是否存在且格式正确→检测`src/v1.2/`源码目录是否包含必要文件→如果缺失显示红色错误提示"v1.2版本配置不完整"
- [ ] **双版本打包验证**: 先选择v1.1→打包成功→产物为`AutoWin Studio-1.1.1-x64-setup.exe`;再选择v1.2→打包成功→产物为`AutoWin Studio-1.2.1-x64-setup.exe`;两个产物均可独立安装运行
- [ ] **向后兼容**: 使用旧命令`npm run dist`(不带--target-version)→默认使用versions/current-version.json指定的版本(符合预期);使用`npm run packager:cli -- --target-version v1.1`→打包v1.1(向后兼容)

### 性能基准核验（P1）

| 测试项 | 目标值 | 测试工具 | 通过标准 | v1.2特殊说明 |
|--------|--------|----------|----------|-------------|
| **测速启动响应(P95)** | ≤2秒 | Chrome DevTools Performance Tab | 100次测试≥95次达标 | 含SVG仪表盘初始化 |
| **诊断完成时间(P95)** | ≤15秒 | Node.js console.time() | 100次测试≥95次达标 | 8站并发+评分计算 |
| **WHOIS查询响应(P95)** | ≤3秒 | Postman/curl计时 | 100次测试≥95次达标 | 含WHOIS服务器连接+解析 |
| **内存占用峰值** | ≤200MB | Windows Task Manager / top命令 | 3次测试峰值均≤200MB | 测速过程中监测 |
| **CPU利用率** | ≤50%(双核) | 系统监视器(Task Manager/htop) | 测速过程持续≤50% | 多线程下载时观察 |
| **并发承载(仅Web)** | ≥100在线用户 | JMeter/k6压测工具 | 错误率<1%, P95响应<500ms | 模拟100并发用户同时测速 |
| **弱网降级(3G)** | 不崩溃 | Chrome Network Throttling(3G模式) | 功能可用,体验降级但可用 | 测速/诊断/WHOIS均测试 |
| **SVG动画帧率** | ≥30FPS | Chrome DevTools Rendering tab | 仪表盘填充动画不掉帧 | 4K屏幕+集成显卡 |
| **页面加载时间** | ≤3秒 | Lighthouse/DevTools | 首次加载(含资源) | 净带宽>5Mbps环境下 |

---

## 版本号规范

采用语义化版本：`MAJOR.MINOR.PATCH`

- **MAJOR**：架构重构或不兼容变更（如v1→v2）
- **MINOR**：新功能或重要改进（如v1.1→v1.2）
- **PATCH**：Bug修复或小改动（如v1.2.0→v1.2.1）

### v1.2版本命名规则

| 格式 | 示例 | 说明 |
|------|------|------|
| 完整版本号 | `1.2.0` | MAJOR.MINOR.PATCH |
| 带代号 | `v1.2.0 (Network Insight)` | 版本号+代号名称 |
| 状态标识 | `v1.2.0 Enhanced (beta)` | 版本号+状态(Stable/Enhanced/Legacy) |
| 打包文件名 | `AutoWin Studio-1.2.0-x64-setup.exe` | 产品名-版本-平台-类型 |

### 预期后续版本

```
v1.2.1 (当前版本, 2026-05-26) → Network Insight - 增强版（补丁版本）
  ↓
v1.2.2 (预计2026-Q3) → 小版本 - IPv6支持+自定义诊断网站
  ↓
v1.3.0 (规划中) → 大版本 - TestTools增强+移动端支持+国际化WHOIS
```

---

## 发布检查清单（Release Checklist）

### 发布前（Pre-release）

**代码冻结:**
- [ ] 所有v1.2新功能的代码已合并到`src/v1.2/`分支
- [ ] 所有单元测试通过(`npm test`,覆盖率≥80%)
- [ ] 所有验收测试用例(TC-SPEED/DIAG/WHOIS/KB系列)通过
- [ ] 无P0/P1级别Bug未修复
- [ ] `version-config.json`版本号更新为`1.2.0`
- [ ] `package.json`版本号更新为`1.2.0`

**文档冻结:**
- [ ] FEATURES.md更新完毕(功能对比矩阵最新)
- [ ] RELEASE_NOTES.md撰写完毕(4大新功能详述)
- [ ] PACKAGING_GUIDE.md更新完毕(双版本支持章节，版本配置路径已修正)
- [ ] SERVER_DEPLOYMENT.md更新完毕(express依赖安装)
- [ ] 三份用户手册更新完毕(新增章节)
- [ ] 本文件(RELEASE_PACKAGE.md)更新完毕
- [ ] PRD_v1.2_UNIFIED.md创建完毕(合并自两个原始需求文档)

**安全审计:**
- [ ] WHOIS接口限流配置生效(60次/分钟/IP)
- [ ] 输入校验规则覆盖所有API端点
- [ ] 敏感字段脱敏规则验证(密码/token/email/phone/IP)
- [ ] CORS策略仅允许同源(Whois代理)
- [ ] 无硬编码密钥或凭证在代码中
- [ ] 依赖包安全扫描(npm audit,无high/critical漏洞)

**打包验证:**
- [ ] Windows桌面包打包成功(`npm run packager:cli -- --target-version v1.2`)
- [ ] Ubuntu桌面包打包成功(`npm run packager:cli -- --target-version v1.2 --platform linux`)
- [ ] Web Server tar.gz打包成功(`npm run dist:web`)
- [ ] v1.1向后兼容打包成功(`npm run packager:cli -- --target-version v1.1`)
- [ ] 所有产物MD5/SHA256校验值计算完毕
- [ ] 产物体积合理(Windows setup≤150MB/AppImage≤200MB/tar.gz≤80MB)

### 发布中（Release）

**产物分发:**
- [ ] 上传到正式分发渠道(GitHub Releases/内网文件服务器/CDN)
- [ ] 发布说明邮件/公告发送给利益相关者
- [ ] 更新产品官网/文档站的版本信息
- [ ] 创建Git Tag: `git tag v1.2.0 && git push origin v1.2.0`

**灰度发布（可选）:**
- [ ] 内部测试团队先试用v1.2(10人,1周)
- [ ] 收集反馈并修复Critical Bug
- [ ] 扩大到50名志愿者用户(2周)
- [ ] 收集反馈并修复Major Bug
- [ ] 全量发布

### 发布后（Post-release）

**监控:**
- [ ] 监控错误日志(特别是WHOIS/测速/诊断相关的新API)
- [ ] 监控性能指标(响应时间P95/内存/CPU/并发数)
- [ ] 监控用户反馈渠道(GitHub Issues/邮箱/社群)
- [ ] 监控打包工具使用日志(是否有用户遇到版本选择困惑)

**支持:**
- [ ] 准备FAQ文档(常见问题解答)
- [ ] 准备回滚方案(如v1.2出现严重问题,如何快速切回v1.1)
- [ ] 技术支持团队培训(v1.2新功能的使用方法和故障排查)

**复盘:**
- [ ] 发布后1周: 召开发布复盘会议
- [ ] 总结成功经验(哪些做得好)
- [ ] 总结待改进点(哪些可以更好)
- [ ] 记录 lessons learned 到项目 wiki
- [ ] 开始规划v1.2.1补丁版本

---

*文档版本: 2.1 | 最后更新: 2026-05-26 | 适用版本: AutoWin Studio v1.2.1 (Enhanced)*
*详细路线图见 RELEASE_NOTES.md*
