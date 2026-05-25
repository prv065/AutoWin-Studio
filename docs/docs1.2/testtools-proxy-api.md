# TestTools 新增功能需求文档：本地代理监控 & API 请求工具

> 版本：v1.2.0 | 日期：2026-05-18 | 平台：Windows Only

---

## 一、概述

在 TestTools 菜单下新增两个网络调试工具模块：

| 模块 | 名称 | 定位 | 参考产品 |
|------|------|------|----------|
| 功能一 | **本地代理监控系统** | 拦截并监控本地进程的 HTTP/HTTPS 网络流量 | Reable / Charles / Fiddler |
| 功能二 | **API 请求发送工具** | 手动构造并发送 HTTP API 请求 | Postman / Apifox |

两个模块均仅支持 Windows 平台，UI 风格与现有 Suite（TestTools/NetTools/Opstools）保持一致。

---

## 二、功能一：本地代理监控系统

### 2.1 功能描述

启动本地 HTTP/HTTPS 代理服务器，拦截指定进程的所有网络请求与响应数据，提供完整的流量查看、筛选、导出和代码生成能力。

### 2.2 核心能力

#### 2.2.1 代理服务管理
- **启动/停止代理**：一键启停本地代理服务（默认端口 `9898`，可配置）
- **端口显示**：实时显示代理监听地址（如 `Proxying on 105.168.0.3:9000`）
- **自动证书**：HTTPS 拦截时自动生成并信任 CA 证书（mitmproxy 方案）

#### 2.2.2 进程锁定（精确监控）
- **进程选择器**：下拉列表展示当前系统运行的可执行进程（类似 `list_windows.py` 的进程枚举）
- **锁定目标**：选中目标进程名（如 `chrome.exe`）后，仅捕获该进程发出的请求
- **全量模式**：不锁定时捕获所有经过代理的流量

#### 2.2.3 请求/响应完整捕获

每条记录包含以下字段：

| 字段 | 说明 |
|------|------|
| ID | 自增序号 |
| 图标 | 协议标识（HTTP/HTTPS/WebSocket/HTTP2） |
| 方法 | GET / POST / PUT / DELETE / PATCH 等 |
| URL | 完整请求 URL |
| 状态码 | 响应状态码（200/404/500 等） |
| 类型 | 响应 Content-Type |
| 大小 | 响应体大小 |
| 耗时 | 请求-响应耗时 (ms) |
| 进程名 | 发出请求的源进程 |

**详情面板**（点击某条记录展开）：
- **请求**：Request Line + Request Headers + Request Body
- **响应**：Status Line + Response Headers + Response Body（支持 JSON/HTML/图片预览）
- **时间线**：DNS → TCP连接 → TLS握手 → 首字节时间(TTFB) → 内容下载

#### 2.2.4 流量筛选与搜索
- **协议过滤标签页**：All / Http / Https / Websocket / HTTP1 / HTTP2
- **关键词搜索**：按 URL / Header / Body 关键词过滤
- **状态码筛选**：按 2xx / 4xx / 5xx 分类
- **进程筛选**：按来源进程名过滤

#### 2.2.5 导出功能
- **HAR 格式导出**：标准 HTTP Archive 格式，可在 Chrome DevTools 中导入回放
- **JSON 导出**：原始请求数据 JSON 数组
- **CSV 导出**：表格形式（ID, Method, URL, Status, Size, Time）

#### 2.2.6 代码生成
根据选中的请求记录，自动生成可执行的代码：

| 语言 | 库 | 示例 |
|------|-----|------|
| Python | `requests` | `requests.get(url, headers=..., json=...)` |
| JavaScript | `fetch` | `fetch(url, {method, headers, body})` |
| TypeScript | `fetch` + 类型 | 同上 + 接口类型定义 |
| cURL | 命令行 | `curl -X POST 'url' -H '...' -d '...'` |

### 2.3 UI 设计（参考图1：Reable）

```
┌─────────────────────────────────────────────────────────────┐
│  返回 TestTools                                             │
├──────────┬──────────────────────────────────────────────────┤
│          │  ● Proxying on 127.0.0.1:9898   [⚙] [🗑] [⏸] │
│  进程    │                                                  │
│  锁定    │  [All] [Http] [Https] [WS] [HTTP1] [HTTP2]      │
│          │  🔍 搜索...                          [清空]     │
│ ┌──────┐ │ ┌──┬────┬─────┬─────────────────┬──┬────┬────┐ │
│ │全部  │ │ │ID│图标│方法 │URL              │类型│大小│耗时│ │
│ │chrome│ │ ├──┼────┼─────┼─────────────────┼──┼────┼────┤ │
│ │node  │ │ │1 │ 🌐 │GET  │https://api/..  │json│2KB │45ms│ │
│ │python│ │ │2 │ 🔒 │POST │https://api/..  │json│512B│120│ │
│ └──────┘ │ │3 │ 🌐 │GET  │https://cdn/..  │img │1MB │230│ │
│          │ ...                                                │
│          │ 共 123 条 (已筛选 70 条)                            │
├──────────┴──────────────────────────────────────────────────┤
│  详情面板 (点击请求展开)                                      │
│  ┌─────────────────┬──────────────────────────────────────┐ │
│  │ [请求] [响应] [时间] │                                  │ │
│  │                   │  GET /api/users HTTP/1.1            │ │
│  │ Request Line:     │  Host: api.example.com              │ │
│  │ GET /api/users    │  Accept: application/json           │ │
│  │ Headers:          │  Authorization: Bearer xxx          │ │
│  │  Host: ...        │  ─────────────────────────          │ │
│  │  Accept: ...      │  Body: (empty)                      │ │
│  │  Auth: ...        │                                  │ │
│  │ Body: {...}       │  [复制URL] [cURL] [导出HAR]        │ │
│  └─────────────────┴──────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 2.4 技术实现方案

#### 后端架构（Node.js 主进程）

```
main.js (IPC Handlers)
  ├─ proxy:start      → 启动 mitmproxy 子进程
  ├─ proxy:stop       → 停止代理
  ├─ proxy:status     → 查询代理状态
  ├─ proxy:capture    → SSE 推送新捕获的请求
  ├─ proxy:list       → 获取当前捕获列表
  ├─ proxy:detail     → 获取单条请求详情
  ├─ proxy:export     → 导出 HAR/JSON/CSV
  └─ proxy:generate   → 代码生成
```

**代理引擎选择**：使用 `mitmproxy`（Python）作为底层代理引擎
- 通过子进程方式启动 `mitmdump`（mitmproxy 的命令行版本）
- 使用 `--mode regular` 正向代理模式
- 使用 `-w` 参数将流量写入临时文件或通过 API 实时获取
- 或者更轻量的方案：使用 Node.js 的 `http-proxy` + `http-mitm-proxy` 自建代理

**推荐方案（自建 Node.js 代理）**：
- 不依赖外部 Python 包（避免 pywinauto 类似的依赖问题）
- 使用 `http-mitm-proxy` 或 `mitmproxy-node` 实现 HTTPS 拦截
- 或直接用 Node.js 内置 `http`/`https` + `net` 模块手写代理
- 进程锁定通过 Windows `GetTcpTable2` / `GetExtendedTcpTable` API 获取进程-PID 映射

**最终方案**：Node.js 自建 HTTP/HTTPS 代理服务器
- 纯 JavaScript 实现，零外部依赖
- 使用 `tls` 模块实现 MITM（中间人）解密 HTTPS
- 通过 `net` 模块的 `server.connections` 追踪客户端信息
- 使用 `child_process.execSync('netstat -ano')` 做 PID 反查

#### 数据存储
- 内存中维护 `Map<id, Flow>` 存储捕获的请求流
- 单次最多保留 5000 条，超出后 FIFO 淘汰
- 支持清空、删除单条、批量删除

### 2.5 文件结构

```
src/
├── main/
│   └── proxy-server.js        # 代理服务核心逻辑
├── renderer/
│   ├── renderer.js            # 新增 renderProxyMonitor() 等
│   └── styles.css             # 新增 .proxy-* 样式
├── overlay/                   # （可选）系统代理设置覆盖层
└── shared/
    └── codegen-http.js        # HTTP 代码生成模板
```

---

## 三、功能二：API 请求发送工具

### 3.1 功能描述

提供一个类似 Postman/Apifox 的 HTTP API 请求构造与发送界面，支持手动输入请求参数、发送请求、查看完整响应数据。

### 3.2 核心能力

#### 3.2.1 请求构造

**方法选择**：GET / POST / PUT / DELETE / PATCH / HEAD / OPTIONS

**URL 输入**：
- 支持 URL 自动补全（历史记录下拉）
- 支持 Query Params 可视化编辑（键值对表格）

**请求配置 Tab 页**：

| Tab | 内容 |
|-----|------|
| **Params** | Query Parameters 键值对表（参数名 / 参数值 / 类型 / 说明） |
| **Body** | 请求体编辑器，支持格式切换：None / form-data / x-www-form-urlencoded / raw(JSON/XML/HTML/Text) / binary |
| **Headers** | 请求头键值对表，常用头快捷填充（Content-Type, Accept, Authorization等） |
| **Cookies** | Cookie 键值对表 |
| **Auth** | 认证配置：No Auth / Bearer Token / Basic Auth / API Key |
| **前置操作** | 预请求脚本（JavaScript，可选） |
| **后置操作** | 测试脚本/断言（JavaScript，可选） |
| **设置** | 请求超时、重定向策略、SSL验证等 |

#### 3.2.2 发送与响应展示

**操作按钮**：[发送 ▾] [保存]

**响应区域**：

| 区域 | 内容 |
|------|------|
| **状态栏** | 状态码（彩色标识 2xx绿/4xx黄/5xx红）+ 耗时 + 大小 |
| **响应头** | 键值对表格形式展示 |
| **响应体** | 根据 Content-Type 自动选择渲染方式：JSON（高亮/折叠树）/ HTML（预览）/ 图片（直接显示）/ 纯文本 |
| **校验响应** | 开关控制是否进行响应校验 |

**底部工具栏**：
- 在线状态指示
- 请求代理设置
- Cookie 管理
- 回收站（历史请求）

### 3.3 UI 设计（参考图二/三：Apifox）

```
┌─────────────────────────────────────────────────────────────┐
│  返回 TestTools                                             │
├─────────────────────────────────────────────────────────────┤
│  [GET ▾] [📋 URL 输入框....................]  [发送▾] [保存] │
├─────────────────────────────────────────────────────────────┤
│  [Params] [Body] [Headers] [Cookies] [Auth] [设置]         │
│  ─────────────────────────────────────────────────          │
│  Query 参数                                                 │
│  ┌──────────┬──────────┬────┬──────────┐                    │
│  │ 参数名    │ 参数值    │类型│ 说明     │                    │
│  ├──────────┼──────────┼────┼──────────┤                    │
│  │ page     │ 1        │text│ 页码     │                    │
│  │ size     │ 20       │text│ 每页数量 │                    │
│  │ [+添加]  │          │    │          │                    │
│  └──────────┴──────────┴────┴──────────┘                    │
├─────────────────────────────────────────────────────────────┤
│  返回响应                              校验响应 ⏻ 成功(200) │
│  ─────────────────────────────────────────────────          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ {                                                     │   │
│  │   "code": 200,                                       │   │
│  │   "message": "success",                               │   │
│  │   "data": { ... }                                     │   │
│  │ }                                                     │   │
│  └──────────────────────────────────────────────────────┘   │
│  点击"发送"按钮获取返回结果                                 │
├─────────────────────────────────────────────────────────────┤
│  ⏱ 在线  🌐 请求代理  🍪 Cookie管理  🗑 回收站            │
└─────────────────────────────────────────────────────────────┘
```

### 3.4 技术实现方案

#### 架构设计

**纯前端实现**（推荐）：使用 Electron 的 `net` 模块或浏览器原生 `fetch` API

```
renderer.js (前端)
  └─ renderApiClient()
      ├─ 请求构造区（方法/URL/Params/Body/Headers/Auth）
      ├─ 发送按钮 → fetch() / electron net.request()
      └─ 响应展示区（状态码/头/体）
```

**关键决策**：
- 使用浏览器原生 `fetch` API 发送请求（无需后端参与）
- 受到 CORS 限制时，通过 IPC 调用主进程 `net.request()` 绕过
- 请求历史保存在 `localStorage` 或主进程 `store`
- 保存的请求集合以文件形式持久化（用户数据目录）

#### 数据模型

```javascript
// 单个 API 请求条目
{
  id: "req_001",
  name: "获取用户列表",
  method: "GET",
  url: "https://api.example.com/users",
  params: [{ key: "page", value: "1", enabled: true }],
  headers: [{ key: "Accept", value: "application/json", enabled: true }],
  body: { type: "none", raw: "", formData: [] },
  auth: { type: "bearer", token: "" },
  createdAt: "2026-05-18T...",
  lastResponse: {
    status: 200,
    statusText: "OK",
    headers: {},
    body: "{...}",
    time: 145,
    size: 2048
  }
}
```

### 3.5 文件结构

```
src/renderer/
├── renderer.js            # 新增 renderApiClient() 及相关函数
└── styles.css             # 新增 .apiclient-* 样式
```

---

## 四、集成方案

### 4.1 注册入口

在 `testTools` 数组中新增两个工具项：

```javascript
const testTools = [
  // ... existing tools ...
  { id: "proxyMonitor", title: "代理监控", view: "proxyMonitor", icon: "proxyMonitor", tag: "网络抓包", desc: "启动本地代理服务，拦截和监控指定进程的 HTTP/HTTPS 网络流量。" },
  { id: "apiClient", title: "API 请求", view: "apiClient", icon: "apiClient", tag: "接口调试", desc: "类似 Postman 的 API 请求发送工具，支持 RESTful 接口调试与响应查看。" }
];
```

### 4.2 视图注册

在 `index.html` 中新增 view section：

```html
<section id="proxyMonitorView" class="view">
  <div id="proxyMonitorApp"></div>
</section>
<section id="apiClientView" class="view">
  <div id="apiClientApp"></div>
</section>
```

### 4.3 渲染函数

```javascript
function renderTestToolPanel(active) {
  if (active === "json") return renderJsonToolkit();
  if (active === "sql") return renderSqlFormatter();
  // ... existing ...
  if (active === "proxyMonitor") return renderProxyMonitor();
  if (active === "apiClient") return renderApiClient();
  return renderTestToolsDashboard(testTools, testTools);
}
```

### 4.4 SVG 图标

为两个新工具添加 suiteIcons：

```javascript
proxyMonitor: `<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>`,
apiClient: `<path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12zm-2-1h-6v-2h6v2zM7.5 14c-.83 0-1.5-.67-1.5-1.5S6.67 11 7.5 11s1.5.67 1.5 1.5S8.33 14 7.5 14zm4-3c-.83 0-1.5-.67-1.5-1.5S10.67 8 11.5 8s1.5.67 1.5 1.5S12.33 11 11.5 11zm4 3c-.83 0-1.5-.67-1.5-1.5S15.67 11 16.5 11s1.5.67 1.5 1.5S17.33 14 16.5 14z"/>`
```

### 4.5 IPC 通道（仅代理监控需要）

```javascript
// preload.js 新增
proxyStart: () => ipcRenderer.invoke("proxy:start"),
proxyStop: () => ipcRenderer.invoke("proxy:stop"),
proxyStatus: () => ipcRenderer.invoke("proxy:status"),
proxyList: () => ipcRenderer.invoke("proxy:list"),
proxyDetail: (id) => ipcRenderer.invoke("proxy:detail", id),
proxyExport: (format) => ipcRenderer.invoke("proxy:export", format),
proxyGenerate: (ids, lang) => ipcRenderer.invoke("proxy:generate", ids, lang),

// main.js 新增 handlers
ipcMain.handle("proxy:start", async (_event, config) => startProxyServer(config));
ipcMain.handle("proxy:stop", async () => stopProxyServer());
ipcMain.handle("proxy:status", async () => getProxyStatus());
ipcMain.handle("proxy:list", async () => getCapturedFlows());
ipcMain.handle("proxy:detail", async (_event, id) => getFlowDetail(id));
ipcMain.handle("proxy:export", async (_event, format) => exportFlows(format));
ipcMain.handle("proxy:generate", async (_event, ids, lang) => generateCode(ids, lang));
```

---

## 五、开发计划

| 阶段 | 任务 | 文件 |
|------|------|------|
| P0 | 需求文档 | `docs/docs1.2/testtools-proxy-api.md` |
| P1 | 代理监控后端 | `src/main/proxy-server.js` |
| P2 | 代理监控前端 UI | `src/renderer/renderer.js` + CSS |
| P3 | API 请求工具前端 | `src/renderer/renderer.js` + CSS |
| P4 | 视图注册+图标+集成 | `index.html`, `renderer.js`, `preload.js`, `main.js` |
| P5 | 测试验证 | 全链路测试 |

---

## 六、约束条件

1. **平台限制**：仅 Windows，不需要 Linux/macOS 兼容
2. **依赖最小化**：代理服务尽量使用 Node.js 内置模块，减少外部依赖
3. **风格一致**：UI 必须遵循现有 `.suite-*` 设计体系（深色主题变量、卡片布局、chip 标签等）
4. **性能考虑**：代理捕获数据量可能很大，需做内存限制和分页处理
5. **安全性**：HTTPS MITM 需要 CA 证书管理，需提示用户风险
