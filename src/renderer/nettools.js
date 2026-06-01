(() => {
  const api = window.desktopAutopilot;
  const root = document.querySelector("#nettoolsApp");
  if (!api || !root) return;

  const tools = [
    { id: "ip-calc", title: "IP子网计算器", group: "基础工具", iconName: "ip", tag: "基础工具", desc: "计算IP地址、子网掩码、广播地址等网络参数" },
    { id: "public-private-ip", title: "公/私网IP判断", group: "基础工具", iconName: "public-private-ip", tag: "基础工具", desc: "判断IP属于公网还是私网，展示RFC 1918私网范围与特殊地址" },
    { id: "subnet", title: "子网划分工具", group: "基础工具", iconName: "sitemap", tag: "基础工具", desc: "快速划分子网，生成子网分配表" },
    { id: "mac", title: "MAC查询", group: "基础工具", iconName: "search", tag: "基础工具", desc: "查询MAC地址厂商信息和OUI数据库" },
    { id: "ping", title: "Ping工具", group: "诊断工具", iconName: "pulse", tag: "诊断调试", desc: "测试网络连通性和延迟，实时流式输出" },
    { id: "traceroute", title: "Traceroute", group: "诊断工具", iconName: "route", tag: "诊断调试", desc: "可视化追踪数据包路由路径" },
    { id: "dns", title: "DNS查询", group: "诊断工具", iconName: "globe", tag: "诊断调试", desc: "查询A、AAAA、CNAME、MX等8种记录类型" },
    { id: "port-scan", title: "端口扫描", group: "诊断工具", iconName: "scan", tag: "诊断调试", desc: "扫描开放端口和运行中的服务" },
    { id: "config", title: "配置生成器", group: "配置工具", iconName: "file-code", tag: "配置工具", desc: "生成路由器、交换机常用配置模板" },
    { id: "monitor", title: "网络监控", group: "监控工具", iconName: "activity", tag: "监控工具", desc: "实时监控网络状态和流量" },
    { id: "smart-speedtest", title: "智能测速", group: "监控工具", iconName: "smart-gauge", tag: "核心功能", desc: "SVG仪表盘动画，多节点选择，下载/上传/延迟/抖动/ISP检测" },
    { id: "network-diagnosis", title: "网络健康诊断", group: "监控工具", iconName: "health-check", tag: "监控工具", desc: "8站连通性批量检测，智能评分圆环，问题定位报告" },
    { id: "whois-query", title: "WHOIS域名查询", group: "监控工具", iconName: "whois-search", tag: "查询工具", desc: "域名注册信息查询，隐私保护检测，状态码告警" },
    { id: "ip-geo", title: "IP归属地查询", group: "监控工具", iconName: "map-pin", tag: "查询工具", desc: "查询IP地址的地理位置、运营商、时区等详细信息" },
    { id: "ip-tools", title: "IP计算器", group: "快速参考", iconName: "calculator", tag: "计算工具", desc: "换算IP整数、二进制、反向解析和地址类型" },
    { id: "ip-knowledge", title: "IP知识库", group: "快速参考", iconName: "ip-book", tag: "知识库", desc: "IP地址体系、子网划分方法、RFC标准文档三大知识库" },
    { id: "ports", title: "常用端口列表", group: "快速参考", iconName: "list", tag: "参考手册", desc: "36个常用网络端口速查" },
    { id: "http", title: "HTTP状态码", group: "快速参考", iconName: "badge", tag: "参考手册", desc: "HTTP响应状态码完整参考手册" },
    { id: "dns-list", title: "DNS大全", group: "快速参考", iconName: "globe", tag: "网络参考", desc: "全国DNS服务器地址速查表，支持点击复制和平台设置教程" }
  ];

  const toolMap = Object.fromEntries(tools.map((tool) => [tool.id, tool]));
  const groups = ["基础工具", "诊断工具", "配置工具", "监控工具", "快速参考"];
  const dnsTypes = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "PTR"];

  const commonPorts = [
    [20, "TCP", "FTP-DATA", "文件传输协议（数据）", "文件传输"],
    [21, "TCP", "FTP", "文件传输协议（控制）", "文件传输"],
    [22, "TCP", "SSH", "安全外壳协议，远程登录", "远程管理"],
    [23, "TCP", "Telnet", "远程登录协议（不安全）", "远程管理"],
    [25, "TCP", "SMTP", "简单邮件传输协议", "邮件服务"],
    [53, "TCP/UDP", "DNS", "域名系统", "网络基础"],
    [67, "UDP", "DHCP Server", "动态主机配置服务端", "网络基础"],
    [68, "UDP", "DHCP Client", "动态主机配置客户端", "网络基础"],
    [69, "UDP", "TFTP", "简单文件传输协议", "文件传输"],
    [80, "TCP", "HTTP", "超文本传输协议", "Web服务"],
    [110, "TCP", "POP3", "邮件接收协议", "邮件服务"],
    [123, "UDP", "NTP", "网络时间协议", "网络基础"],
    [135, "TCP", "RPC", "Windows RPC端点映射", "Windows服务"],
    [137, "UDP", "NetBIOS-NS", "NetBIOS名称服务", "Windows服务"],
    [138, "UDP", "NetBIOS-DGM", "NetBIOS数据报服务", "Windows服务"],
    [139, "TCP", "NetBIOS-SSN", "NetBIOS会话服务", "Windows服务"],
    [143, "TCP", "IMAP", "邮件访问协议", "邮件服务"],
    [161, "UDP", "SNMP", "网络管理协议", "网络管理"],
    [162, "UDP", "SNMP Trap", "SNMP告警接收", "网络管理"],
    [389, "TCP/UDP", "LDAP", "目录访问协议", "目录服务"],
    [443, "TCP", "HTTPS", "安全HTTP服务", "Web服务"],
    [445, "TCP", "SMB", "Windows文件共享", "Windows服务"],
    [465, "TCP", "SMTPS", "SMTP over SSL", "邮件服务"],
    [514, "UDP", "Syslog", "系统日志", "网络管理"],
    [587, "TCP", "SMTP Submit", "邮件提交服务", "邮件服务"],
    [636, "TCP", "LDAPS", "LDAP over SSL", "目录服务"],
    [993, "TCP", "IMAPS", "IMAP over SSL", "邮件服务"],
    [995, "TCP", "POP3S", "POP3 over SSL", "邮件服务"],
    [1433, "TCP", "MSSQL", "Microsoft SQL Server", "数据库"],
    [1521, "TCP", "Oracle", "Oracle数据库监听", "数据库"],
    [3306, "TCP", "MySQL", "MySQL数据库", "数据库"],
    [3389, "TCP", "RDP", "Windows远程桌面", "远程管理"],
    [5432, "TCP", "PostgreSQL", "PostgreSQL数据库", "数据库"],
    [5900, "TCP", "VNC", "虚拟网络控制", "远程管理"],
    [6379, "TCP", "Redis", "Redis数据库", "数据库"],
    [8080, "TCP", "HTTP-ALT", "备用HTTP/代理服务", "Web服务"]
  ].map(([port, protocol, service, desc, category]) => ({ port, protocol, service, desc, category }));

  const ouiDb = [
    ["005056", "VMware, Inc.", "US"],
    ["000C29", "VMware, Inc.", "US"],
    ["000569", "VMware, Inc.", "US"],
    ["001C14", "VMware, Inc.", "US"],
    ["00155D", "Microsoft Corporation", "US"],
    ["7C1E52", "Microsoft Corporation", "US"],
    ["3C0754", "Apple, Inc.", "US"],
    ["F0D1A9", "Apple, Inc.", "US"],
    ["A4C361", "Apple, Inc.", "US"],
    ["B827EB", "Raspberry Pi Foundation", "GB"],
    ["DCA632", "Raspberry Pi Trading Ltd.", "GB"],
    ["00163E", "Xensource, Inc.", "US"],
    ["525400", "QEMU Virtual NIC", "Virtual"],
    ["080027", "PCS Systemtechnik GmbH (VirtualBox)", "DE"],
    ["001B21", "Intel Corporate", "US"],
    ["001E67", "Intel Corporate", "US"],
    ["3C970E", "Intel Corporate", "US"],
    ["D8BBC1", "Intel Corporate", "US"],
    ["001A2B", "Cisco Systems, Inc.", "US"],
    ["00000C", "Cisco Systems, Inc.", "US"],
    ["001BD4", "Cisco Systems, Inc.", "US"],
    ["F4CFE2", "Cisco Systems, Inc.", "US"],
    ["001E49", "HUAWEI TECHNOLOGIES CO.,LTD", "CN"],
    ["00E0FC", "HUAWEI TECHNOLOGIES CO.,LTD", "CN"],
    ["A0F3C1", "TP-LINK Technologies Co., Ltd.", "CN"],
    ["F4EC38", "TP-LINK Technologies Co., Ltd.", "CN"],
    ["C46E1F", "TP-LINK Technologies Co., Ltd.", "CN"],
    ["0019E0", "TP-LINK Technologies Co., Ltd.", "CN"],
    ["E8DE27", "TP-LINK Technologies Co., Ltd.", "CN"],
    ["001B63", "Apple, Inc.", "US"],
    ["001D0F", "Dell Inc.", "US"],
    ["F8B156", "Dell Inc.", "US"],
    ["B083FE", "Dell Inc.", "US"],
    ["001A4B", "Hewlett Packard", "US"],
    ["3CD92B", "Hewlett Packard Enterprise", "US"],
    ["D8D385", "Hewlett Packard Enterprise", "US"],
    ["001D7E", "H3C Technologies Co., Limited", "CN"],
    ["5866BA", "H3C Technologies Co., Limited", "CN"],
    ["001882", "Huawei-3Com Technologies Co., Ltd.", "CN"],
    ["B0C090", "Samsung Electronics Co.,Ltd", "KR"],
    ["E8508B", "Samsung Electronics Co.,Ltd", "KR"],
    ["ACDE48", "Private", "Local"]
  ].map(([prefix, vendor, country]) => ({ prefix, vendor, country }));

  const rfcDocs = [
    ["RFC 768", "UDP", "User Datagram Protocol", "传输层", "https://www.rfc-editor.org/rfc/rfc768"],
    ["RFC 791", "IPv4", "Internet Protocol", "网络层", "https://www.rfc-editor.org/rfc/rfc791"],
    ["RFC 792", "ICMP", "Internet Control Message Protocol", "网络层", "https://www.rfc-editor.org/rfc/rfc792"],
    ["RFC 793", "TCP", "Transmission Control Protocol", "传输层", "https://www.rfc-editor.org/rfc/rfc793"],
    ["RFC 826", "ARP", "Address Resolution Protocol", "网络层", "https://www.rfc-editor.org/rfc/rfc826"],
    ["RFC 1034", "DNS Concepts", "Domain names concepts and facilities", "应用层", "https://www.rfc-editor.org/rfc/rfc1034"],
    ["RFC 1035", "DNS Implementation", "Domain names implementation and specification", "应用层", "https://www.rfc-editor.org/rfc/rfc1035"],
    ["RFC 1918", "Private Address", "Address Allocation for Private Internets", "网络层", "https://www.rfc-editor.org/rfc/rfc1918"],
    ["RFC 2328", "OSPFv2", "OSPF Version 2", "路由协议", "https://www.rfc-editor.org/rfc/rfc2328"],
    ["RFC 4251", "SSH", "The Secure Shell Protocol Architecture", "安全协议", "https://www.rfc-editor.org/rfc/rfc4251"],
    ["RFC 4271", "BGP-4", "Border Gateway Protocol 4", "路由协议", "https://www.rfc-editor.org/rfc/rfc4271"],
    ["RFC 4291", "IPv6 Addressing", "IPv6 Addressing Architecture", "网络层", "https://www.rfc-editor.org/rfc/rfc4291"],
    ["RFC 4861", "IPv6 ND", "Neighbor Discovery for IPv6", "网络层", "https://www.rfc-editor.org/rfc/rfc4861"],
    ["RFC 8200", "IPv6", "Internet Protocol Version 6", "网络层", "https://www.rfc-editor.org/rfc/rfc8200"],
    ["RFC 8446", "TLS 1.3", "The Transport Layer Security Protocol Version 1.3", "安全协议", "https://www.rfc-editor.org/rfc/rfc8446"]
  ].map(([number, title, desc, category, url]) => ({ number, title, desc, category, url }));

  const httpStatuses = [
    [100, "Continue", "1xx 信息响应", "服务器已收到请求头，客户端应继续发送请求体。", "大文件上传前的预确认。"],
    [101, "Switching Protocols", "1xx 信息响应", "服务器同意切换协议。", "HTTP升级到WebSocket。"],
    [102, "Processing", "1xx 信息响应", "服务器正在处理请求，但暂无响应可用。", "WebDAV长耗时操作。"],
    [103, "Early Hints", "1xx 信息响应", "服务器提前返回资源提示。", "预加载CSS或字体资源。"],
    [200, "OK", "2xx 成功响应", "请求成功。", "页面、API或资源正常返回。"],
    [201, "Created", "2xx 成功响应", "请求成功并创建了新的资源。", "创建用户、工单或对象。"],
    [202, "Accepted", "2xx 成功响应", "请求已接受，但尚未处理完成。", "异步任务入队。"],
    [203, "Non-Authoritative Information", "2xx 成功响应", "返回来自代理转换后的信息。", "代理服务改写元数据。"],
    [204, "No Content", "2xx 成功响应", "请求成功，但响应体为空。", "删除资源或保存设置。"],
    [205, "Reset Content", "2xx 成功响应", "请求成功，客户端应重置视图。", "表单提交后清空表单。"],
    [206, "Partial Content", "2xx 成功响应", "返回部分资源内容。", "断点续传、视频拖动。"],
    [207, "Multi-Status", "2xx 成功响应", "返回多个资源的状态。", "WebDAV批量操作。"],
    [208, "Already Reported", "2xx 成功响应", "成员已在前面枚举过。", "WebDAV集合遍历。"],
    [226, "IM Used", "2xx 成功响应", "返回增量编码结果。", "HTTP差异传输。"],
    [300, "Multiple Choices", "3xx 重定向", "请求有多个可选响应。", "多语言或多格式资源选择。"],
    [301, "Moved Permanently", "3xx 重定向", "资源永久移动。", "站点迁移到新域名。"],
    [302, "Found", "3xx 重定向", "资源临时移动。", "登录后临时跳转。"],
    [303, "See Other", "3xx 重定向", "客户端应使用GET访问另一个URI。", "POST提交后查看结果页。"],
    [304, "Not Modified", "3xx 重定向", "资源未修改，可使用缓存。", "浏览器缓存命中。"],
    [305, "Use Proxy", "3xx 重定向", "必须通过代理访问。", "已弃用，历史兼容。"],
    [307, "Temporary Redirect", "3xx 重定向", "临时重定向，保持请求方法。", "API临时切流。"],
    [308, "Permanent Redirect", "3xx 重定向", "永久重定向，保持请求方法。", "REST接口迁移。"],
    [400, "Bad Request", "4xx 客户端错误", "请求语法或参数错误。", "JSON格式不合法。"],
    [401, "Unauthorized", "4xx 客户端错误", "未认证或认证失败。", "Token缺失或过期。"],
    [402, "Payment Required", "4xx 客户端错误", "保留状态码。", "计费接口扩展。"],
    [403, "Forbidden", "4xx 客户端错误", "服务器拒绝访问。", "账号无权限。"],
    [404, "Not Found", "4xx 客户端错误", "资源不存在。", "URL错误或对象已删除。"],
    [405, "Method Not Allowed", "4xx 客户端错误", "请求方法不被允许。", "对只读资源发送POST。"],
    [406, "Not Acceptable", "4xx 客户端错误", "无法按Accept头返回内容。", "客户端只接受不支持的格式。"],
    [407, "Proxy Authentication Required", "4xx 客户端错误", "需要代理认证。", "企业代理登录。"],
    [408, "Request Timeout", "4xx 客户端错误", "服务器等待请求超时。", "网络慢或请求体未发完。"],
    [409, "Conflict", "4xx 客户端错误", "请求与当前资源状态冲突。", "版本冲突、重复提交。"],
    [410, "Gone", "4xx 客户端错误", "资源已永久删除。", "过期活动页面。"],
    [411, "Length Required", "4xx 客户端错误", "缺少Content-Length。", "上传接口要求长度。"],
    [412, "Precondition Failed", "4xx 客户端错误", "请求前置条件失败。", "If-Match校验失败。"],
    [413, "Payload Too Large", "4xx 客户端错误", "请求体过大。", "上传文件超过限制。"],
    [414, "URI Too Long", "4xx 客户端错误", "请求URI过长。", "GET参数过多。"],
    [415, "Unsupported Media Type", "4xx 客户端错误", "媒体类型不支持。", "接口要求JSON却上传XML。"],
    [416, "Range Not Satisfiable", "4xx 客户端错误", "Range范围无效。", "断点续传范围越界。"],
    [417, "Expectation Failed", "4xx 客户端错误", "Expect请求头无法满足。", "100-continue协商失败。"],
    [418, "I'm a teapot", "4xx 客户端错误", "彩蛋状态码。", "调试或幽默响应。"],
    [421, "Misdirected Request", "4xx 客户端错误", "请求被发送到无法响应的服务器。", "HTTP/2连接复用异常。"],
    [422, "Unprocessable Content", "4xx 客户端错误", "语义正确但无法处理。", "表单校验失败。"],
    [423, "Locked", "4xx 客户端错误", "资源被锁定。", "WebDAV锁定文件。"],
    [424, "Failed Dependency", "4xx 客户端错误", "依赖操作失败。", "批量操作前置步骤失败。"],
    [425, "Too Early", "4xx 客户端错误", "服务器不愿处理可能重放的请求。", "TLS 0-RTT保护。"],
    [426, "Upgrade Required", "4xx 客户端错误", "客户端需要升级协议。", "要求TLS或HTTP/2。"],
    [428, "Precondition Required", "4xx 客户端错误", "请求必须带条件头。", "防止丢失更新。"],
    [429, "Too Many Requests", "4xx 客户端错误", "请求过于频繁。", "限流。"],
    [431, "Request Header Fields Too Large", "4xx 客户端错误", "请求头过大。", "Cookie过大。"],
    [451, "Unavailable For Legal Reasons", "4xx 客户端错误", "因法律原因不可用。", "区域合规限制。"],
    [500, "Internal Server Error", "5xx 服务器错误", "服务器内部错误。", "未捕获异常。"],
    [501, "Not Implemented", "5xx 服务器错误", "服务器不支持请求功能。", "接口未实现。"],
    [502, "Bad Gateway", "5xx 服务器错误", "网关从上游收到无效响应。", "反向代理上游异常。"],
    [503, "Service Unavailable", "5xx 服务器错误", "服务暂不可用。", "维护、过载或熔断。"],
    [504, "Gateway Timeout", "5xx 服务器错误", "网关等待上游超时。", "后端响应过慢。"],
    [505, "HTTP Version Not Supported", "5xx 服务器错误", "不支持HTTP版本。", "旧协议兼容问题。"],
    [506, "Variant Also Negotiates", "5xx 服务器错误", "内容协商配置错误。", "服务器内部配置循环。"],
    [507, "Insufficient Storage", "5xx 服务器错误", "服务器存储不足。", "WebDAV写入失败。"],
    [508, "Loop Detected", "5xx 服务器错误", "检测到无限循环。", "WebDAV引用循环。"],
    [510, "Not Extended", "5xx 服务器错误", "请求需要进一步扩展。", "扩展协议协商。"],
    [511, "Network Authentication Required", "5xx 服务器错误", "需要网络认证。", "酒店或公共Wi-Fi认证门户。"]
  ].map(([code, name, category, desc, example]) => ({ code, name, category, desc, example }));

  const state = {
    activeTool: "dashboard",
    globalSearch: "",
    ping: { running: false, sessionId: "", lines: [], stats: null, target: "www.example.com", count: 3, continuous: false, timeout: 3000, interval: 1000, packetSize: 32, advancedOpen: false, chipTarget: "" },
    ipCalc: { ip: "192.168.1.1", prefix: 24, result: null, error: "" },
    publicPrivateIp: { ip: "", result: null, loading: false, message: "", expanded: { concept: false, privateRange: false, specialRange: false } },
    subnet: { ip: "192.168.1.0", prefix: 24, bits: 2, rows: [], error: "" },
    mac: { value: "00:50:56:00:00:01", result: null, error: "" },
    dns: { domain: "www.example.com", type: "A", customServer: "", rows: [], message: "", resolverServer: "", resolverServers: [], loading: false },
    ports: { host: "127.0.0.1", portText: "", result: null, loading: false },
    traceroute: { target: "www.example.com", result: null, loading: false, advancedOpen: false, chipTarget: "", maxHops: 30, timeout: 5000 },
    config: { vendor: "Huawei", device: "router", type: "basic", hostname: "Router-01", vlanId: "10", vlanName: "OFFICE", iface: "GigabitEthernet0/0", ip: "192.168.1.1", mask: "255.255.255.0", area: "0", output: "" },
    monitor: { timer: null, samples: [], previous: null, latest: null },
    speedtest: { loading: false, result: null, message: "" },
    ipGeo: { ip: "", result: null, loading: false, message: "" },
    filters: { rfc: "全部", ports: "全部", http: "全部", search: "" },
    smartSpeedtest: { loading: false, result: null, message: "", selectedNode: "auto", nodes: [], phase: "idle" },
    diagnosis: { loading: false, result: null, message: "", targets: [], score: null },
    whois: { domain: "", loading: false, result: null, message: "" },
    ipKnowledge: { activeTab: "overview", search: "" },
    dnsList: { activeTab: "public", ispSearch: "", tutorialOpen: false, tutorialPlatform: "windows" },
    dashboard: {
      staticInfo: null,
      dynamicInfo: null,
      staticLoaded: false,
      clockTimer: null,
      dynamicTimer: null
    }
  };

  const pingChips = [
    { label: "百度", value: "www.baidu.com" },
    { label: "QQ", value: "www.qq.com" },
    { label: "Google DNS", value: "8.8.8.8" },
    { label: "阿里 DNS", value: "223.5.5.5" },
    { label: "114 DNS", value: "114.114.114.114" },
    { label: "网关", value: "__gateway__" }
  ];

  const traceChips = [
    { label: "Google DNS", value: "8.8.8.8", tip: "测试到公共DNS的路由路径" },
    { label: "114 DNS", value: "114.114.114.114", tip: "判断运营商是否绕路" },
    { label: "阿里 DNS", value: "223.5.5.5", tip: "测试到国内DNS的路由跳数" },
    { label: "百度", value: "www.baidu.com", tip: "测试到国内主流站点的路由跳数" },
    { label: "QQ", value: "www.qq.com", tip: "测试到国内站点的路由路径" },
    { label: "网关", value: "__gateway__", tip: "追踪到本地网关的路径" }
  ];

  let cachedGateway = null;

  async function detectGateway() {
    if (cachedGateway) return cachedGateway;
    try {
      const result = await api.getNetToolsGateway();
      if (result && result.gateway) {
        cachedGateway = result.gateway;
        return cachedGateway;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function resolveChipValue(chipValue) {
    if (chipValue !== "__gateway__") return chipValue;
    return cachedGateway || "未检测到网关";
  }

  function renderChips(chips, activeChip, onChipClick) {
    return `<div class="nt-chip-row">${chips.map((chip) => `<button class="nt-chip ${activeChip === chip.value ? "active" : ""}" data-nt-chip="${attr(chip.value)}" ${chip.tip ? `title="${attr(chip.tip)}"` : ""}>${escapeHtml(chip.label)}</button>`).join("")}</div>`;
  }

  const inputRenderTimers = new Map();

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function attr(value) {
    return escapeHtml(value).replaceAll("'", "&#39;");
  }

  function currentLocale() {
    return document.documentElement.lang === "en" ? "en-US" : "zh-CN";
  }

  function unique(values) {
    return [...new Set(values)];
  }

  const iconPaths = {
    home: `<rect x="4" y="4" width="6" height="6" rx="1.5"></rect><rect x="14" y="4" width="6" height="6" rx="1.5"></rect><rect x="4" y="14" width="6" height="6" rx="1.5"></rect><rect x="14" y="14" width="6" height="6" rx="1.5"></rect>`,
    ip: `<rect x="4" y="5" width="16" height="14" rx="2"></rect><path d="M8 9h8M8 13h4M16 13h.01"></path>`,
    sitemap: `<circle cx="12" cy="5" r="2"></circle><circle cx="6" cy="18" r="2"></circle><circle cx="18" cy="18" r="2"></circle><path d="M12 7v4M6 16v-3h12v3"></path>`,
    search: `<circle cx="10.5" cy="10.5" r="5.5"></circle><path d="m15 15 4.5 4.5"></path>`,
    pulse: `<path d="M3 12h4l2-6 4 12 2-6h6"></path>`,
    route: `<circle cx="6" cy="18" r="2"></circle><circle cx="18" cy="6" r="2"></circle><path d="M8 18h4a4 4 0 0 0 0-8h-1a4 4 0 0 1 0-8h5"></path>`,
    globe: `<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>`,
    scan: `<path d="M7 4H5a1 1 0 0 0-1 1v2M17 4h2a1 1 0 0 1 1 1v2M7 20H5a1 1 0 0 1-1-1v-2M17 20h2a1 1 0 0 0 1-1v-2M7 12h10"></path>`,
    "file-code": `<path d="M7 3h7l4 4v14H7z"></path><path d="M14 3v5h5M10 13l-2 2 2 2M15 13l2 2-2 2"></path>`,
    activity: `<path d="M3 12h4l2-7 5 14 3-7h4"></path>`,
    gauge: `<path d="M4 15a8 8 0 1 1 16 0"></path><path d="m12 15 4-5M7 15h.01M17 15h.01"></path>`,
    "map-pin": `<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"></path><circle cx="12" cy="9" r="2.5"></circle>`,
    calculator: `<rect x="5" y="3" width="14" height="18" rx="2"></rect><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01"></path>`,
    book: `<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"></path><path d="M8 4v13a3 3 0 0 0 3 3"></path>`,
    list: `<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"></path>`,
    badge: `<path d="M5 5h14v14H5z"></path><path d="M8 9h8M8 13h8M8 17h5"></path>`,
    "smart-gauge": `<circle cx="12" cy="13" r="9" fill="none" stroke-width="2"/><path d="M12 13l5-6" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="13" r="2"/><path d="M3 13a9 9 0 0 1 18 0" fill="none" stroke-opacity="0.15" stroke-width="3"/>`,
    "health-check": `<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9" fill="none"/><path d="M12 3a9 9 0 0 1 9 9"/>`,
    "whois-search": `<circle cx="11" cy="11" r="7"/><path d="m16 16 4.5 4.5"/><path d="M8 11h6M11 8v6"/>`,
    "ip-book": `<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 8h6M9 12h6M9 16h4"/><text x="8" y="19" font-size="6" font-weight="bold">IP</text>`,
    "public-private-ip": `<path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" fill="none" stroke-width="2"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>`,
    "chevron-left": `<path d="m15 18-6-6 6-6"></path>`,
    "chevron-right": `<path d="m9 18 6-6-6-6"></path>`
  };

  function iconSvg(name, className = "nt-svg-icon") {
    return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${iconPaths[name] || iconPaths.home}</svg>`;
  }

  function toolIcon(tool) {
    return `<div class="nt-tool-icon">${iconSvg(tool?.iconName || "home")}</div>`;
  }

  function navIcon(name) {
    return `<span class="nt-nav-icon">${iconSvg(name)}</span>`;
  }

  function renderShell() {
    root.innerHTML = `
      <aside class="nt-sidebar">
        <div class="nt-brand">
          <div class="nt-mark">NT</div>
          <div><strong>NetTools</strong><span>网络工程师工具箱</span></div>
        </div>
        <div class="nt-nav">
          <button class="nt-nav-btn" data-nt-tool="dashboard">${navIcon("home")} 首页</button>
          ${groups
            .map(
              (group) => `
                <div class="nt-nav-title">${group}</div>
                ${tools
                  .filter((tool) => tool.group === group)
                  .map((tool) => `<button class="nt-nav-btn" data-nt-tool="${tool.id}">${navIcon(tool.iconName)} ${escapeHtml(tool.title)}</button>`)
                  .join("")}
              `
            )
            .join("")}
        </div>
        <div class="nt-status"><div class="nt-status-dot">N</div><div><strong>系统状态</strong><span>服务正常运行</span></div></div>
      </aside>
      <main class="nt-main">
        <header class="nt-topbar">
          <div class="nt-search-wrap">
            <input id="ntGlobalSearch" class="nt-search" placeholder="搜索工具..." value="${attr(state.globalSearch)}" />
          </div>
        </header>
        <div class="nt-content" id="ntContent"></div>
      </main>
    `;
    syncThemeClass();
    updateActiveNav();
  }

  let _renderPending = false;
  let _renderRafId = null;

  function renderContent() {
    if (_renderPending) return;
    _renderPending = true;
    _renderRafId = requestAnimationFrame(() => {
      _renderPending = false;
      const content = root.querySelector("#ntContent");
      if (!content) return;
    if (state.activeTool === "dashboard") content.innerHTML = renderDashboard();
    else if (state.activeTool === "ip-calc") content.innerHTML = renderIpCalc();
    else if (state.activeTool === "public-private-ip") content.innerHTML = renderPublicPrivateIp();
    else if (state.activeTool === "subnet") content.innerHTML = renderSubnet();
    else if (state.activeTool === "mac") content.innerHTML = renderMac();
    else if (state.activeTool === "ping") content.innerHTML = renderPing();
    else if (state.activeTool === "dns") content.innerHTML = renderDns();
    else if (state.activeTool === "port-scan") content.innerHTML = renderPortScan();
    else if (state.activeTool === "traceroute") content.innerHTML = renderTraceroute();
    else if (state.activeTool === "config") content.innerHTML = renderConfig();
    else if (state.activeTool === "monitor") content.innerHTML = renderMonitor();
    else if (state.activeTool === "smart-speedtest") content.innerHTML = renderSmartSpeedTest();
    else if (state.activeTool === "network-diagnosis") content.innerHTML = renderDiagnosis();
    else if (state.activeTool === "whois-query") content.innerHTML = renderWhoisQuery();
    else if (state.activeTool === "ip-geo") content.innerHTML = renderIpGeo();
    else if (state.activeTool === "ip-tools") content.innerHTML = renderIpTools();
    else if (state.activeTool === "ip-knowledge") content.innerHTML = renderIPKnowledge();
    else if (state.activeTool === "ports") content.innerHTML = renderPorts();
    else if (state.activeTool === "http") content.innerHTML = renderHttp();
    else if (state.activeTool === "dns-list") content.innerHTML = renderDnsList();
      if (state.activeTool === "monitor") {
        startMonitor();
        updateMonitorDom();
      } else {
        stopMonitor();
      }
    });
  }

  function forceRenderContent() {
    if (_renderRafId) cancelAnimationFrame(_renderRafId);
    _renderPending = false;
    _renderRafId = requestAnimationFrame(() => {
      _renderPending = false;
      const content = root.querySelector("#ntContent");
      if (!content) return;
      if (state.activeTool === "dashboard") content.innerHTML = renderDashboard();
      else if (state.activeTool === "ip-calc") content.innerHTML = renderIpCalc();
      else if (state.activeTool === "public-private-ip") content.innerHTML = renderPublicPrivateIp();
      else if (state.activeTool === "subnet") content.innerHTML = renderSubnet();
      else if (state.activeTool === "mac") content.innerHTML = renderMac();
      else if (state.activeTool === "ping") content.innerHTML = renderPing();
      else if (state.activeTool === "dns") content.innerHTML = renderDns();
      else if (state.activeTool === "port-scan") content.innerHTML = renderPortScan();
      else if (state.activeTool === "traceroute") content.innerHTML = renderTraceroute();
      else if (state.activeTool === "config") content.innerHTML = renderConfig();
      else if (state.activeTool === "monitor") { content.innerHTML = renderMonitor(); startMonitor(); updateMonitorDom(); }
      else if (state.activeTool === "smart-speedtest") content.innerHTML = renderSmartSpeedTest();
      else if (state.activeTool === "network-diagnosis") content.innerHTML = renderDiagnosis();
      else if (state.activeTool === "whois-query") content.innerHTML = renderWhoisQuery();
      else if (state.activeTool === "ip-geo") content.innerHTML = renderIpGeo();
      else if (state.activeTool === "ip-tools") content.innerHTML = renderIpTools();
      else if (state.activeTool === "ip-knowledge") content.innerHTML = renderIPKnowledge();
      else if (state.activeTool === "ports") content.innerHTML = renderPorts();
      else if (state.activeTool === "http") content.innerHTML = renderHttp();
      else if (state.activeTool === "dns-list") content.innerHTML = renderDnsList();
      else { stopMonitor(); }
    });
  }

  function renderHeading(toolId) {
    const tool = toolMap[toolId];
    return `
      <div class="nt-heading">
        ${toolIcon(tool)}
        <div>
          <h2>${escapeHtml(tool.title)}</h2>
          <p>${escapeHtml(tool.desc)}</p>
        </div>
      </div>
    `;
  }

  function renderDashboard() {
    const query = state.globalSearch.trim().toLowerCase();
    const visibleTools = tools.filter((tool) => !query || `${tool.title} ${tool.desc} ${tool.group}`.toLowerCase().includes(query));
    const sr = state.smartSpeedtest.result || {};
    const dlVal = sr.downloadMBps || 0;
    const ulVal = sr.uploadMBps || 0;
    const dlPct = Math.min(100, (dlVal / 100) * 100);
    const ulPct = Math.min(100, (ulVal / 40) * 100);
    return `
      <div class="nt-container nt-dashboard">
        <section class="nt-hero v12-dash-hero">
          <div class="v12-dash-hero-left">
            <div class="nt-hero-title">
              <div class="nt-mark">NT</div>
              <div>
                <h1>NetTools</h1>
                <p>网络工程师工具箱 · 智能测速 · 健康诊断</p>
              </div>
            </div>
            <div class="v12-gauge-row v12-dash-gauges">
              <div class="v12-gauge-wrap v12-dash-gauge">
                <svg viewBox="0 0 200 130" class="v12-gauge-svg">
                  <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--border)" stroke-width="14" stroke-linecap="round"/>
                  <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--primary)" stroke-width="14" stroke-linecap="round"
                    stroke-dasharray="${dlPct * 2.51} 251" style="transition:stroke-dasharray .8s ease"/>
                  <text x="100" y="82" text-anchor="middle" class="v12-gauge-val">${dlVal > 0 ? dlVal.toFixed(1) : "--"}</text>
                  <text x="100" y="102" text-anchor="middle" class="v12-gauge-label">下载 MB/s</text>
                </svg>
              </div>
              <div class="v12-gauge-wrap v12-dash-gauge">
                <svg viewBox="0 0 200 130" class="v12-gauge-svg">
                  <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--border)" stroke-width="14" stroke-linecap="round"/>
                  <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round"
                    stroke-dasharray="${ulPct * 2.51} 251" style="transition:stroke-dasharray .8s ease"/>
                  <text x="100" y="82" text-anchor="middle" class="v12-gauge-val">${ulVal > 0 ? ulVal.toFixed(1) : "--"}</text>
                  <text x="100" y="102" text-anchor="middle" class="v12-gauge-label">上传 MB/s</text>
                </svg>
              </div>
            </div>
          </div>
          <div class="v12-dash-hero-right">
            <button class="nt-btn v12-primary-btn v12-dash-btn" data-nt-tool="smart-speedtest">
              ${sr.sampledAt ? "重新测速" : "开始智能测速"} →
            </button>
            ${sr.sampledAt ? `
            <div class="v12-dash-quick-stats">
              ${resultBoxCopy("公网IP", sr.localIp || "--", true)}
              ${resultBoxCopy("运营商", sr.isp || "--")}
              ${resultBoxCopy("延迟", sr.latencyMs != null ? sr.latencyMs.toFixed(0) + " ms" : "--")}
            </div>
            `: `<p class="v12-dash-hint">一键检测下载/上传速度、延迟、抖动</p>`}
          </div>
        </section>
        <div class="nt-dashboard-grid">
          <section>
            <div class="nt-section-title">
              <h3>全部工具</h3>
              <span>共 ${visibleTools.length} 个工具</span>
            </div>
            <div class="nt-tool-grid">
              ${visibleTools
                .map(
                  (tool) => `
                    <article class="nt-tool-card">
                      <div class="nt-card-top">
                        ${toolIcon(tool)}
                        <span class="nt-tag">${escapeHtml(tool.tag)}</span>
                      </div>
                      <div>
                        <h4>${escapeHtml(tool.title)}</h4>
                        <p>${escapeHtml(tool.desc)}</p>
                      </div>
                      <button class="nt-launch" data-nt-tool="${tool.id}">启动 →</button>
                    </article>
                  `
                )
                .join("")}
            </div>
          </section>
          <aside class="nt-side-stack">
            <section class="nt-card">
              <h3>快速入口</h3>
              <ul class="nt-quick-list">
                <li><button data-nt-tool="smart-speedtest">🚀 智能测速</button></li>
                <li><button data-nt-tool="network-diagnosis">🔍 网络健康诊断</button></li>
                <li><button data-nt-tool="whois-query">🌐 WHOIS域名查询</button></li>
                <li><button data-nt-tool="ip-knowledge">📚 IP知识库</button></li>
                <li><button data-nt-tool="ports">常用端口列表</button></li>
                <li><button data-nt-tool="http">HTTP状态码</button></li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    `;
  }

  function renderIpCalc() {
    const result = state.ipCalc.result || calculateSubnet(state.ipCalc.ip, state.ipCalc.prefix);
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("ip-calc")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-4"><label>IP地址</label><input id="ntIpAddress" class="nt-input" value="${attr(state.ipCalc.ip)}" /></div>
            <div class="nt-field nt-col-4"><label>CIDR前缀</label><select id="ntIpPrefix" class="nt-select">${prefixOptions(state.ipCalc.prefix)}</select></div>
            <button class="nt-btn nt-col-4" data-nt-action="ip-calc">计算</button>
          </div>
        </section>
        ${state.ipCalc.error ? `<div class="nt-error">${escapeHtml(state.ipCalc.error)}</div>` : ""}
        ${renderSubnetResult(result)}
      </div>
    `;
  }

  function renderSubnetResult(result) {
    if (!result) return "";
    return `
      <section class="nt-table-card">
        <div class="nt-table-header"><h3>计算结果</h3><button class="nt-btn secondary" data-nt-copy="${attr(JSON.stringify(result, null, 2))}">复制</button></div>
        <div class="nt-card">
          <div class="nt-results-grid">
            ${resultBox("网络地址", result.network)}
            ${resultBox("广播地址", result.broadcast)}
            ${resultBox("首个可用IP", result.firstUsable)}
            ${resultBox("末个可用IP", result.lastUsable)}
            ${resultBox("子网掩码", result.mask)}
            ${resultBox("通配符掩码", result.wildcard)}
            ${resultBox("总主机数", result.totalHosts)}
            ${resultBox("可用主机数", result.usableHosts)}
          </div>
        </div>
      </section>
    `;
  }

  function resultBox(label, value, accent = false) {
    return `<div class="nt-result-box"><span>${escapeHtml(label)}</span><strong class="${accent ? "accent" : ""}">${escapeHtml(value)}</strong></div>`;
  }

  function renderSubnet() {
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("subnet")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-3"><label>网络地址</label><input id="ntSubnetIp" class="nt-input" value="${attr(state.subnet.ip)}" /></div>
            <div class="nt-field nt-col-3"><label>原CIDR</label><select id="ntSubnetPrefix" class="nt-select">${prefixOptions(state.subnet.prefix)}</select></div>
            <div class="nt-field nt-col-3"><label>子网位数</label><select id="ntSubnetBits" class="nt-select">${Array.from({ length: 8 }, (_, i) => i + 1).map((bit) => `<option value="${bit}" ${bit === state.subnet.bits ? "selected" : ""}>${bit} 位 (${2 ** bit} 个子网)</option>`).join("")}</select></div>
            <button class="nt-btn nt-col-3" data-nt-action="subnet-calc">计算</button>
          </div>
        </section>
        ${state.subnet.error ? `<div class="nt-error">${escapeHtml(state.subnet.error)}</div>` : ""}
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>子网列表 <span>(${state.subnet.rows.length || 0} 个子网)</span></h3></div>
          ${renderSubnetTable(state.subnet.rows)}
        </section>
      </div>
    `;
  }

  function renderSubnetTable(rows) {
    if (!rows.length) return `<div class="nt-empty">点击计算生成子网分配表。</div>`;
    return `
      <div class="nt-table-wrap">
        <table class="nt-table">
          <thead><tr><th>#</th><th>网络地址</th><th>广播地址</th><th>可用范围</th><th>主机数</th><th>操作</th></tr></thead>
          <tbody>
            ${rows
              .map(
                (row, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td class="nt-code">${escapeHtml(row.cidr)}</td>
                    <td>${escapeHtml(row.broadcast)}</td>
                    <td>${escapeHtml(row.range)}</td>
                    <td><strong>${escapeHtml(row.usableHosts)}</strong></td>
                    <td><button class="nt-icon-btn" data-nt-copy="${attr(row.cidr)}">⧉</button></td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderMac() {
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("mac")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-10"><label>MAC地址</label><input id="ntMacValue" class="nt-input" value="${attr(state.mac.value)}" placeholder="00:50:56:00:00:01" /></div>
            <button class="nt-btn nt-col-2" data-nt-action="mac-lookup">查询</button>
            <div class="nt-col-12"><span class="nt-muted">支持格式：00:50:56:00:00:01 / 00-50-56-00-00-01 / 005056000001</span></div>
          </div>
        </section>
        ${state.mac.error ? `<div class="nt-error">${escapeHtml(state.mac.error)}</div>` : ""}
        ${renderMacResult()}
      </div>
    `;
  }

  function renderMacResult() {
    const result = state.mac.result || lookupMac(state.mac.value);
    if (!result) return "";
    return `
      <section class="nt-table-card">
        <div class="nt-table-header"><h3>查询结果</h3><button class="nt-btn secondary" data-nt-copy="${attr(result.formatted)}">复制MAC</button></div>
        <div class="nt-card">
          <div class="nt-results-grid">
            ${resultBox("MAC地址", result.formatted, true)}
            ${resultBox("OUI", result.oui)}
            ${resultBox("厂商", result.vendor, true)}
            ${resultBox("国家/地区", result.country)}
          </div>
        </div>
      </section>
    `;
  }

  function renderPing() {
    const p = state.ping;
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("ping")}
        <section class="nt-card nt-ping-input-card">
          <div class="nt-ping-row1">
            <input id="ntPingTarget" class="nt-input nt-ping-target-input" value="${attr(p.target || "www.example.com")}" placeholder="输入目标主机或IP地址" />
            <button class="nt-btn-icon" data-nt-action="ping-toggle-advanced" title="高级设置">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="nt-svg-icon"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
          ${renderChips(pingChips, p.chipTarget)}
          <div class="nt-ping-advanced ${p.advancedOpen ? "open" : ""}">
            <div class="nt-ping-advanced-grid">
              <label class="nt-field"><span>超时时间(ms)</span><input id="ntPingTimeout" class="nt-input" type="number" min="100" max="30000" value="${p.timeout}" /></label>
              <label class="nt-field"><span>间隔时间(ms)</span><input id="ntPingInterval" class="nt-input" type="number" min="100" max="10000" value="${p.interval}" /></label>
              <label class="nt-field"><span>数据包大小(B)</span><input id="ntPingPacketSize" class="nt-input" type="number" min="1" max="65500" value="${p.packetSize}" /></label>
              <label class="nt-field"><span>发送次数</span><input id="ntPingCount" class="nt-input" type="number" min="1" max="100" value="${p.count}" ${p.continuous ? "disabled" : ""} /></label>
              <label class="nt-toggle-row"><input type="checkbox" id="ntPingContinuous" ${p.continuous ? "checked" : ""} /><span>持续 Ping</span></label>
            </div>
          </div>
          <button class="nt-btn nt-ping-action-btn" data-nt-action="${p.running ? "ping-stop" : "ping-start"}">${p.running ? "停止 Ping" : "开始 Ping"}</button>
        </section>
        <div class="nt-stat-grid" id="ntPingStats">${renderPingStats()}</div>
        <section class="nt-terminal">
          <div class="nt-terminal-head"><span>终端输出</span><span>SSE/IPC 实时流</span></div>
          <div class="nt-terminal-body" id="ntPingLines">${renderPingLines()}</div>
        </section>
      </div>
    `;
  }

  function renderPingStats() {
    const stats = state.ping.stats || { sent: 0, received: 0, lost: 0, lossRate: 0, min: "-", max: "-", avg: "-" };
    const lossRate = Number(stats.lossRate) || 0;
    const lossClass = lossRate === 0 ? "nt-health-ok" : lossRate < 10 ? "nt-health-warn" : "nt-health-danger";
    const avgLatency = Number(stats.avg) || 0;
    const latencyClass = avgLatency === 0 ? "" : avgLatency < 50 ? "nt-health-ok" : avgLatency < 200 ? "nt-health-warn" : "nt-health-danger";
    return `
      <div class="nt-stat-card"><span>已发送</span><strong>${stats.sent ?? 0}</strong></div>
      <div class="nt-stat-card"><span>已接收</span><strong>${stats.received ?? 0}</strong></div>
      <div class="nt-stat-card"><span>丢包数</span><strong>${stats.lost ?? 0}</strong></div>
      <div class="nt-stat-card ${lossClass}"><span>丢包率</span><strong>${stats.lossRate ?? 0}%</strong></div>
      <div class="nt-stat-card"><span>最小延迟</span><strong>${stats.min ?? "-"} ms</strong></div>
      <div class="nt-stat-card ${latencyClass}"><span>平均延迟</span><strong>${stats.avg ?? "-"} ms</strong></div>
      <div class="nt-stat-card"><span>最大延迟</span><strong>${stats.max ?? "-"} ms</strong></div>
    `;
  }

  function renderPingLines() {
    if (!state.ping.lines.length) return `<div class="nt-terminal-line muted">等待开始 Ping...</div>`;
    return state.ping.lines
      .map((line) => `<div class="nt-terminal-line ${line.type === "error" ? "error" : line.type === "done" ? "muted" : ""}">${escapeHtml(line.text)}</div>`)
      .join("");
  }

  function renderDns() {
    const resolverText = state.dns.resolverServer
      ? `当前域名由 ${state.dns.resolverServer} 解析`
      : state.dns.customServer
        ? `将使用指定DNS：${state.dns.customServer}`
        : state.dns.resolverServers.length
        ? `系统DNS：${state.dns.resolverServers.join(", ")}`
        : "查询后显示解析服务器";
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("dns")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-5"><label>域名</label><input id="ntDnsDomain" class="nt-input" value="${attr(state.dns.domain)}" /></div>
            <div class="nt-field nt-col-2"><label>记录类型</label><select id="ntDnsType" class="nt-select">${dnsTypes.map((type) => `<option value="${type}" ${type === state.dns.type ? "selected" : ""}>${type}</option>`).join("")}</select></div>
            <div class="nt-field nt-col-3"><label>指定DNS服务器</label><input id="ntDnsServer" class="nt-input" value="${attr(state.dns.customServer)}" placeholder="留空默认，如 8.8.8.8" /></div>
            <button class="nt-btn nt-col-2" data-nt-action="dns-query">${state.dns.loading ? "查询中..." : "查询"}</button>
          </div>
        </section>
        <section class="nt-card nt-dns-resolver">
          <span>DNS服务器</span>
          <strong>${escapeHtml(resolverText)}</strong>
        </section>
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>查询结果 <span>(${state.dns.rows.length} 条记录)</span></h3><p>${escapeHtml(state.dns.message || "")}</p></div>
          ${renderDnsRows()}
        </section>
      </div>
    `;
  }

  function renderDnsRows() {
    if (!state.dns.rows.length) return `<div class="nt-empty">输入域名并选择记录类型后开始查询。</div>`;
    return `
      <div class="nt-table-wrap">
        <table class="nt-table">
          <thead><tr><th>类型</th><th>名称</th><th>值</th><th>DNS服务器</th><th>TTL</th></tr></thead>
          <tbody>${state.dns.rows.map((row) => `<tr><td><span class="nt-tag">${escapeHtml(row.type)}</span></td><td>${escapeHtml(row.name)}</td><td class="nt-code">${escapeHtml(row.value)}</td><td class="nt-code">${escapeHtml(row.resolver || state.dns.resolverServer || "-")}</td><td>${escapeHtml(row.ttl || "-")}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    `;
  }

  function renderPortScan() {
    const summary = state.ports.result?.summary || { open: 0, closed: 0, filtered: 0 };
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("port-scan")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-6"><label>目标主机</label><input id="ntPortHost" class="nt-input" value="${attr(state.ports.host)}" /></div>
            <div class="nt-field nt-col-4"><label>端口范围</label><input id="ntPortText" class="nt-input" placeholder="留空使用内置常用端口库，或输入 22,80,443,8000-8010" value="${attr(state.ports.portText)}" /></div>
            <button class="nt-btn nt-col-2" data-nt-action="port-scan">${state.ports.loading ? "扫描中..." : "开始扫描"}</button>
          </div>
        </section>
        <div class="nt-stat-grid">
          <div class="nt-stat-card"><span>开放端口</span><strong>${summary.open}</strong></div>
          <div class="nt-stat-card"><span>关闭端口</span><strong>${summary.closed}</strong></div>
          <div class="nt-stat-card"><span>过滤端口</span><strong>${summary.filtered}</strong></div>
        </div>
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>扫描结果 <span>(${state.ports.result?.results?.length || 0} 个端口)</span></h3></div>
          ${renderPortScanRows()}
        </section>
      </div>
    `;
  }

  function renderPortScanRows() {
    const rows = state.ports.result?.results || [];
    if (!rows.length) return `<div class="nt-empty">默认扫描内置36个常用端口，也支持自定义端口范围。</div>`;
    return `
      <div class="nt-table-wrap">
        <table class="nt-table">
          <thead><tr><th>端口</th><th>协议</th><th>状态</th><th>服务</th><th>延迟</th></tr></thead>
          <tbody>${rows
            .map((row) => {
              const meta = commonPorts.find((item) => item.port === row.port);
              return `<tr><td class="nt-code">${row.port}</td><td>TCP</td><td><span class="nt-tag">${statusLabel(row.status)}</span></td><td>${escapeHtml(meta?.service || "-")}</td><td>${escapeHtml(row.latency)}ms</td></tr>`;
            })
            .join("")}</tbody>
        </table>
      </div>
    `;
  }

  function renderTraceroute() {
    const result = state.traceroute.result;
    const t = state.traceroute;
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("traceroute")}
        <section class="nt-card nt-ping-input-card">
          <div class="nt-ping-row1">
            <input id="ntTraceTarget" class="nt-input nt-ping-target-input" value="${attr(t.target)}" placeholder="输入目标主机或IP地址" />
            <button class="nt-btn-icon" data-nt-action="trace-toggle-advanced" title="高级设置">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="nt-svg-icon"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
          ${renderChips(traceChips, t.chipTarget)}
          <div class="nt-ping-advanced ${t.advancedOpen ? "open" : ""}">
            <div class="nt-ping-advanced-grid">
              <label class="nt-field"><span>最大跳数</span><input id="ntTraceMaxHops" class="nt-input" type="number" min="1" max="64" value="${t.maxHops}" /></label>
              <label class="nt-field"><span>超时时间(ms)</span><input id="ntTraceTimeout" class="nt-input" type="number" min="100" max="30000" value="${t.timeout}" /></label>
            </div>
          </div>
          <button class="nt-btn nt-ping-action-btn" data-nt-action="${t.loading ? "trace-stop" : "traceroute"}">${t.loading ? "追踪中..." : "开始追踪"}</button>
        </section>
        ${result?.message ? `<div class="nt-error">${escapeHtml(result.message)}</div>` : ""}
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>可视化路由路径 <span>(${result?.hops?.length || 0} 跳)</span></h3></div>
          <div class="nt-card"><div class="nt-map">${renderTraceHops(result?.hops || [])}</div></div>
        </section>
      </div>
    `;
  }

  function renderTraceHops(hops) {
    if (!hops.length) return `<div class="nt-empty">输入目标主机后开始追踪路由路径。</div>`;
    return hops
      .map(
        (hop) => `
          <div class="nt-hop">
            <div class="nt-hop-index">#${hop.hop}</div>
            <div>
              <span>${escapeHtml(hop.ip)}</span>
              <small>${escapeHtml(hop.raw)}</small>
            </div>
            <div class="nt-hop-latency">${hop.rtt == null ? "*" : `${hop.rtt}ms`}</div>
          </div>
        `
      )
      .join("");
  }

  function renderConfig() {
    if (!state.config.output) state.config.output = generateConfig();
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("config")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-4"><label>设备厂商</label><select id="ntConfigVendor" class="nt-select">${["Cisco", "Huawei", "H3C"].map((item) => `<option ${item === state.config.vendor ? "selected" : ""}>${item}</option>`).join("")}</select></div>
            <div class="nt-field nt-col-4"><label>设备类型</label><select id="ntConfigDevice" class="nt-select"><option value="router" ${state.config.device === "router" ? "selected" : ""}>路由器</option><option value="switch" ${state.config.device === "switch" ? "selected" : ""}>交换机</option></select></div>
            <div class="nt-field nt-col-4"><label>配置类型</label><select id="ntConfigType" class="nt-select"><option value="basic" ${state.config.type === "basic" ? "selected" : ""}>基础配置</option><option value="vlan" ${state.config.type === "vlan" ? "selected" : ""}>VLAN配置</option><option value="ospf" ${state.config.type === "ospf" ? "selected" : ""}>OSPF配置</option></select></div>
            <div class="nt-field nt-col-4"><label>主机名</label><input id="ntConfigHostname" class="nt-input" value="${attr(state.config.hostname)}" /></div>
            <div class="nt-field nt-col-2"><label>VLAN ID</label><input id="ntConfigVlan" class="nt-input" value="${attr(state.config.vlanId)}" /></div>
            <div class="nt-field nt-col-3"><label>VLAN名称</label><input id="ntConfigVlanName" class="nt-input" value="${attr(state.config.vlanName)}" /></div>
            <div class="nt-field nt-col-3"><label>接口</label><input id="ntConfigIface" class="nt-input" value="${attr(state.config.iface)}" /></div>
            <div class="nt-field nt-col-3"><label>接口IP</label><input id="ntConfigIp" class="nt-input" value="${attr(state.config.ip)}" /></div>
            <div class="nt-field nt-col-3"><label>掩码</label><input id="ntConfigMask" class="nt-input" value="${attr(state.config.mask)}" /></div>
            <div class="nt-field nt-col-3"><label>OSPF Area</label><input id="ntConfigArea" class="nt-input" value="${attr(state.config.area)}" /></div>
            <button class="nt-btn nt-col-12" data-nt-action="config-generate">生成配置</button>
          </div>
        </section>
        <section class="nt-table-card">
          <div class="nt-table-header">
            <h3>生成的配置</h3>
            <div class="nt-actions">
              <button class="nt-btn secondary" data-nt-action="copy-config">复制</button>
              <button class="nt-btn secondary" data-nt-action="download-config">下载</button>
            </div>
          </div>
          <textarea class="nt-textarea nt-config-output" id="ntConfigOutput" spellcheck="false">${escapeHtml(state.config.output)}</textarea>
        </section>
      </div>
    `;
  }

  function renderMonitor() {
    const latest = state.monitor.latest;
    const adapters = latest?.adapters || [];
    const devices = latest?.devices || [];
    const onlineDevices = devices.filter((item) => item.online).length;
    const activeAdapters = adapters.filter((item) => item.online).length;
    const speed = state.monitor.samples[state.monitor.samples.length - 1] || 0;
    return `
      <div class="nt-container nt-dashboard nt-stack">
        ${renderHeading("monitor")}
        <div class="nt-stat-grid" id="ntMonitorStats">
          ${renderMonitorStats(devices, adapters, speed)}
        </div>
        <section class="nt-table-card nt-monitor-chart">
          <div class="nt-table-header"><h3>实时流量</h3><p>每5秒刷新</p></div>
          <div id="ntTrafficChart">${renderTrafficChart()}</div>
        </section>
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>设备状态</h3><span>${onlineDevices}/${devices.length || 0} 在线</span></div>
          <div id="ntDeviceTable">${renderDeviceTable(devices)}</div>
        </section>
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>接口状态</h3><span>${activeAdapters}/${adapters.length || 0} 活跃</span></div>
          <div id="ntMonitorTable">${renderMonitorTable(adapters)}</div>
        </section>
      </div>
    `;
  }

  function renderMonitorStats(devices, adapters, speed) {
    const onlineDevices = devices.filter((item) => item.online).length;
    const activeAdapters = adapters.filter((item) => item.online).length;
    return `
      <div class="nt-stat-card"><span>在线设备</span><strong>${onlineDevices}/${devices.length || 0}</strong></div>
      <div class="nt-stat-card"><span>活跃接口</span><strong>${activeAdapters}/${adapters.length || 0}</strong></div>
      <div class="nt-stat-card"><span>实时流量</span><strong>${formatBytes(speed)}/s</strong></div>
    `;
  }

  function speedText(value, unit = "MB/s") {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? `${number.toFixed(2)} ${unit}` : "--";
  }

  function renderIpGeo() {
    const result = state.ipGeo.result || {};
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("ip-geo")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-7"><label>IP地址</label><input id="ntIpGeoInput" class="nt-input" value="${attr(state.ipGeo.ip)}" placeholder="留空自动检测当前公网IP，或输入 IPv4 地址" /></div>
            <button class="nt-btn nt-col-2" data-nt-action="ip-geo-query" ${state.ipGeo.loading ? "disabled" : ""}>${state.ipGeo.loading ? "查询中..." : "查询"}</button>
            <button class="nt-btn secondary nt-col-3" data-nt-action="ip-geo-auto" ${state.ipGeo.loading ? "disabled" : ""}>自动检测我的IP</button>
          </div>
        </section>
        ${state.ipGeo.message && !result?.ok ? `<div class="nt-error">${escapeHtml(state.ipGeo.message)}</div>` : ""}
        ${result?.ok ? renderIpGeoResult(result) : ""}
      </div>
    `;
  }

  function renderIpGeoResult(result) {
    return `
      <section class="nt-table-card">
        <div class="nt-table-header">
          <h3>查询结果 <span>(${escapeHtml(result.source || "")})</span></h3>
          <p>${escapeHtml(result.message || "")}</p>
        </div>
        <div class="nt-card">
          <div class="nt-results-grid">
            ${resultBoxCopy("IP地址", result.ip, true)}
            ${resultBoxCopy("国家/地区", [result.country, result.countryCode].filter(Boolean).join(" (") + (result.countryCode ? ")" : ""))}
            ${resultBoxCopy("省份/城市", [result.region, result.city].filter(Boolean).join(" / "))}
            ${resultBoxCopy("时区", [result.timezone, result.utcOffset].filter(Boolean).join("  "))}
            ${resultBoxCopy("运营商", result.isp)}
            ${resultBoxCopy("组织", result.org)}
            ${resultBoxCopy("经度", result.longitude != null ? String(result.longitude) : "--")}
            ${resultBoxCopy("纬度", result.latitude != null ? String(result.latitude) : "--")}
          </div>
        </div>
      </section>
    `;
  }

  function resultBoxCopy(label, value, accent = false) {
    const text = String(value || "--");
    return `
      <div class="nt-result-box">
        <span>${escapeHtml(label)}</span>
        <div class="nt-result-value-row">
          <strong class="${accent ? "accent" : ""}">${escapeHtml(text)}</strong>
          <button class="nt-icon-btn" data-nt-copy="${attr(text)}">⧉</button>
        </div>
      </div>
    `;
  }

  function renderPublicPrivateIp() {
    const s = state.publicPrivateIp;
    const result = s.result || {};
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("public-private-ip")}
        <section class="nt-card ppi-query-card">
          <div class="ppi-input-wrap">
            <svg class="ppi-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input id="ppiInput" class="nt-input ppi-input" value="${attr(s.ip)}" placeholder="${s.result ? attr(s.ip) : "输入IP地址，如 192.168.1.1"}" />
          </div>
          <button id="ppiQueryBtn" class="nt-btn ppi-btn primary" data-nt-action="ppi-query" ${s.loading ? "disabled" : ""}>${s.loading ? "查询中..." : "查询"}</button>
        </section>
        ${s.message && !result?.ok ? `<div class="nt-error">${escapeHtml(s.message)}</div>` : ""}
        ${result?.ok ? renderPublicPrivateIpResult(result) : ""}
        ${renderPublicPrivateIpInfo()}
      </div>
    `;
  }

  function renderPublicPrivateIpResult(result) {
    const s = state.publicPrivateIp;
    const isPrivate = result.isPrivate;
    const typeLabel = isPrivate ? "私网地址" : "公网地址";
    const typeClass = isPrivate ? "ppi-tag-private" : "ppi-tag-public";
    const categoryLabel = result.categoryLabel || "";
    const categoryDesc = result.categoryDesc || "";
    const octets = (result.ip || "").split(".");
    return `
      <section class="ppi-result-card">
        <div class="ppi-result-header">
          <div class="ppi-result-icon ${isPrivate ? 'ppi-icon-private' : 'ppi-icon-public'}">
            ${isPrivate
              ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2.29 3.616 3.5 5 1 1.25 1.5 2.625 1.5 4 0 2.485-2.239 4.5-5 4.5-1.007 0-1.94-.273-2.742-.67"/><path d="M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/></svg>'
              : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
            }
          </div>
          <div class="ppi-result-info">
            <span class="ppi-type-tag ${typeClass}">${typeLabel}</span>
            <strong class="ppi-ip-text">${escapeHtml(result.ip || "")}</strong>
          </div>
        </div>
        <p class="ppi-desc">${categoryLabel ? escapeHtml(categoryLabel) + "地址，" : ""}${isPrivate
          ? (categoryDesc || "属于私有网络") + "，NAT后不可直接从公网访问"
          : "全球唯一分配的公网地址，可直接直接在互联网上被访问"
        }</p>
        <p class="ppi-sub">所属地址段：${escapeHtml(result.networkAddress || "--")} / ${escapeHtml(String(result.prefixLength || "--"))}${categoryLabel && isPrivate ? " " + escapeHtml(categoryLabel) : ""}</p>
        <div class="ppi-octets-grid">
          ${(octets || []).map((o, i) => `<div class="ppi-octet"><strong>${escapeHtml(o || "0")}</strong><span>第${i + 1}段</span></div>`).join("")}
        </div>
      </section>
      <section class="ppi-collapse-section ppi-concept-section">
        <button class="ppi-collapse-header" data-nt-action="ppi-toggle-concept">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
          什么是公网IP和私网IP?
          <span class="ppi-collapse-arrow">${s.expanded.concept ? "▼" : "▶"}</span>
        </button>
        ${s.expanded.concept ? `
        <div class="ppi-collapse-body ppi-concept-body">
          <div class="ppi-concept-cards">
            <div class="ppi-concept-card ppi-public-card">
              <div class="ppi-concept-badge ppi-badge-public">🌐 公网IP</div>
              <p>全球唯一的IP地址，由IANA统一分配。可以直接在互联网上被访问，服务器、网站使用公网IP对外提供服务。例如你的家庭宽带拨号获得的IP。</p>
            </div>
            <div class="ppi-concept-card ppi-private-card">
              <div class="ppi-concept-badge ppi-badge-private">📡 私网IP</div>
              <p>局域网内部使用的IP地址，不可在公网直接路由由。多个家庭/企业可以使用相同的私网IP段，通过NAT转换后共享一个公网IP上网。既安全又节省IP资源。</p>
            </div>
          </div>
        </div>` : ""}
      </section>
      <section class="ppi-collapse-section ppi-range-section">
        <button class="ppi-collapse-header" data-nt-action="ppi-toggle-range">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          私网IP地址范围（RFC 1918）
          <span class="ppi-collapse-arrow">${s.expanded.privateRange ? "▼" : "▶"}</span>
        </button>
        ${s.expanded.privateRange ? `
        <div class="ppi-collapse-body">
          <table class="ppi-table">
            <thead><tr><th>类别</th><th>CIDR</th><th>IP范围</th><th>可用地址数/典型用途</th></tr></thead>
            <tbody>
              <tr><td>A类私网</td><td class="ppi-code">10.0.0.0/8</td><td class="ppi-code">10.0.0.0 — 10.255.255.255</td><td>约 1677 万大型企业内网</td></tr>
              <tr><td>B类私网</td><td class="ppi-code">172.16.0.0/12</td><td class="ppi-code">172.16.0.0 — 172.31.255.255</td><td>约 104 万中型企业内网</td></tr>
              <tr><td>C类私网</td><td class="ppi-code">192.168.0.0/16</td><td class="ppi-code">192.168.0.0 — 192.168.255.255</td><td>约 6.5 万家庭/小型网络</td></tr>
            </tbody>
          </table>
        </div>` : ""}
      </section>
      <section class="ppi-collapse-section ppi-special-section">
        <button class="ppi-collapse-header" data-nt-action="ppi-toggle-special">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--warn)" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          其他特殊地址范围
          <span class="ppi-collapse-arrow">${s.expanded.specialRange ? "▼" : "▶"}</span>
        </button>
        ${s.expanded.specialRange ? `
        <div class="ppi-collapse-body">
          <table class="ppi-table">
            <thead><tr><th>类别</th><th>CIDR</th><th>IP范围</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>回环地址</td><td class="ppi-code">127.0.0.0/8</td><td class="ppi-code">127.0.0.0 — 127.255.255.255</td><td>本机通信测试（localhost）</td></tr>
              <tr><td>链路本地</td><td class="ppi-code">169.254.0.0/16</td><td class="ppi-code">169.254.0.0 — 169.254.255.255</td><td>DHCP失败自动分配（APIPA）</td></tr>
              <tr><td>CGNAT地址</td><td class="ppi-code">100.64.0.0/10</td><td class="ppi-code">100.64.0.0 — 100.127.255.255</td><td>运营商级NAT共享地址</td></tr>
              <tr><td>组播地址</td><td class="ppi-code">224.0.0.0/4</td><td class="ppi-code">224.0.0.0 — 239.255.255.255</td><td>IP组播通信</td></tr>
              <tr><td>保留地址</td><td class="ppi-code">240.0.0.0/4</td><td class="ppi-code">240.0.0.0 — 255.255.255.255</td><td>未来使用/实验保留</td></tr>
            </tbody>
          </table>
        </div>` : ""}
      </section>
    `;
  }

  function renderPublicPrivateIpInfo() {
    if (state.publicPrivateIp.result?.ok) return "";
    const s = state.publicPrivateIp;
    return `
      <section class="ppi-collapse-section ppi-concept-section">
        <button class="ppi-collapse-header" data-nt-action="ppi-toggle-concept">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
          什么是公网IP和私网IP?
          <span class="ppi-collapse-arrow">${s.expanded.concept ? "▼" : "▶"}</span>
        </button>
        ${s.expanded.concept ? `
        <div class="ppi-collapse-body ppi-concept-body">
          <div class="ppi-concept-cards">
            <div class="ppi-concept-card ppi-public-card">
              <div class="ppi-concept-badge ppi-badge-public">公网IP</div>
              <p>全球唯一的IP地址，由IANA统一分配。可以直接在互联网上被访问，服务器、网站使用公网IP对外提供服务。例如你的家庭宽带拨号获得的IP。</p>
            </div>
            <div class="ppi-concept-card ppi-private-card">
              <div class="ppi-concept-badge ppi-badge-private">私网IP</div>
              <p>局域网内部使用的IP地址，不可在公网直接路由。多个家庭/企业可以使用相同的私网IP段，通过NAT转换后共享一个公网IP上网。既安全又节省IP资源。</p>
            </div>
          </div>
        </div>` : ""}
      </section>
      <section class="ppi-collapse-section ppi-range-section">
        <button class="ppi-collapse-header" data-nt-action="ppi-toggle-range">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          私网IP地址范围（RFC 1918）
          <span class="ppi-collapse-arrow">${s.expanded.privateRange ? "▼" : "▶"}</span>
        </button>
        ${s.expanded.privateRange ? `
        <div class="ppi-collapse-body">
          <table class="ppi-table">
            <thead><tr><th>类别</th><th>CIDR</th><th>IP范围</th><th>可用地址数/典型用途</th></tr></thead>
            <tbody>
              <tr><td>A类私网</td><td class="ppi-code">10.0.0.0/8</td><td class="ppi-code">10.0.0.0 — 10.255.255.255</td><td>约 1677 万大型企业内网</td></tr>
              <tr><td>B类私网</td><td class="ppi-code">172.16.0.0/12</td><td class="ppi-code">172.16.0.0 — 172.31.255.255</td><td>约 104 万中型企业内网</td></tr>
              <tr><td>C类私网</td><td class="ppi-code">192.168.0.0/16</td><td class="ppi-code">192.168.0.0 — 192.168.255.255</td><td>约 6.5 万家庭/小型网络</td></tr>
            </tbody>
          </table>
        </div>` : ""}
      </section>
      <section class="ppi-collapse-section ppi-special-section">
        <button class="ppi-collapse-header" data-nt-action="ppi-toggle-special">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--warn)" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          其他特殊地址范围
          <span class="ppi-collapse-arrow">${s.expanded.specialRange ? "▼" : "▶"}</span>
        </button>
        ${s.expanded.specialRange ? `
        <div class="ppi-collapse-body">
          <table class="ppi-table">
            <thead><tr><th>类别</th><th>CIDR</th><th>IP范围</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>回环地址</td><td class="ppi-code">127.0.0.0/8</td><td class="ppi-code">127.0.0.0 — 127.255.255.255</td><td>本机通信测试（localhost）</td></tr>
              <tr><td>链路本地</td><td class="ppi-code">169.254.0.0/16</td><td class="ppi-code">169.254.0.0 — 169.254.255.255</td><td>DHCP失败自动分配（APIPA）</td></tr>
              <tr><td>CGNAT地址</td><td class="ppi-code">100.64.0.0/10</td><td class="ppi-code">100.64.0.0 — 100.127.255.255</td><td>运营商级NAT共享地址</td></tr>
              <tr><td>组播地址</td><td class="ppi-code">224.0.0.0/4</td><td class="ppi-code">224.0.0.0 — 239.255.255.255</td><td>IP组播通信</td></tr>
              <tr><td>保留地址</td><td class="ppi-code">240.0.0.0/4</td><td class="ppi-code">240.0.0.0 — 255.255.255.255</td><td>未来使用/实验保留</td></tr>
            </tbody>
          </table>
        </div>` : ""}
      </section>
    `;
  }

  function renderSpeedTest() {
    const result = state.speedtest.result || {};
    const finishedAt = result.sampledAt ? new Date(result.sampledAt).toLocaleTimeString(currentLocale(), { hour12: false }) : "";
    const statusText = state.speedtest.loading ? "测速中..." : finishedAt ? `完成于 ${finishedAt}` : "待测速";
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("speedtest")}
        <section class="nt-card nt-speed-panel">
          <div>
            <h3>实时网速测试</h3>
            <p>${escapeHtml(statusText)}</p>
          </div>
          <button class="nt-btn" data-nt-action="speedtest-start" ${state.speedtest.loading ? "disabled" : ""}>${state.speedtest.loading ? "测速中..." : "开始测速"}</button>
        </section>
        <div class="nt-stat-grid nt-speed-grid">
          <div class="nt-stat-card"><span>本地IP</span><strong>${escapeHtml(result.localIp || "--")}</strong></div>
          <div class="nt-stat-card"><span>运营商</span><strong>${escapeHtml(result.isp || "--")}</strong></div>
          <div class="nt-stat-card"><span>带宽</span><strong>${speedText(result.bandwidthMBps)}</strong></div>
          <div class="nt-stat-card"><span>下载速度</span><strong>${speedText(result.downloadMBps)}</strong></div>
          <div class="nt-stat-card"><span>上传速度</span><strong>${speedText(result.uploadMBps)}</strong></div>
        </div>
        ${state.speedtest.message || result.message ? `<div class="${result.ok === false ? "nt-error" : "nt-empty"}">${escapeHtml(state.speedtest.message || result.message)}</div>` : ""}
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>测速详情</h3><p>${escapeHtml(result.source || "speedtest.cn")}</p></div>
          <div class="nt-card">
            <div class="nt-results-grid">
              ${resultBox("公网/本地IP", result.localIp || "--", true)}
              ${resultBox("内网IP", result.lanIp || "--")}
              ${resultBox("下载速率", speedText(result.downloadMBps), true)}
              ${resultBox("上传速率", speedText(result.uploadMBps), true)}
              ${resultBox("带宽换算", speedText(result.bandwidthMbps, "Mbps"))}
              ${resultBox("测试耗时", result.durationMs ? `${(result.durationMs / 1000).toFixed(1)} s` : "--")}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderTrafficChart() {
    const samples = state.monitor.samples.length ? state.monitor.samples : [0, 0, 0, 0, 0, 0, 0, 0];
    const width = 800;
    const height = 190;
    const max = Math.max(...samples, 1);
    const step = samples.length > 1 ? width / (samples.length - 1) : width;
    const points = samples.map((value, index) => [index * step, height - (value / max) * (height - 22) - 10]);
    const line = points.map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const area = `${line} L ${width} ${height} L 0 ${height} Z`;
    return `<svg class="nt-svg-chart" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none"><path class="area" d="${area}"></path><path class="line" d="${line}"></path></svg>`;
  }

  function renderMonitorTable(adapters) {
    if (!adapters.length) return `<div class="nt-empty">正在读取本机网卡统计。</div>`;
    return `
      <div class="nt-table-wrap">
        <table class="nt-table">
          <thead><tr><th>接口</th><th>状态</th><th>接收</th><th>发送</th><th>地址</th></tr></thead>
          <tbody>${adapters.map((item) => `<tr><td>${escapeHtml(item.name)}</td><td><span class="nt-tag">${item.online ? "在线" : "离线"}</span></td><td>${formatBytes(item.receivedBytes)}</td><td>${formatBytes(item.sentBytes)}</td><td>${escapeHtml(item.addresses || "-")}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    `;
  }

  function renderDeviceTable(devices) {
    if (!devices.length) return `<div class="nt-empty">正在发现本机、默认网关和DNS服务器。</div>`;
    return `
      <div class="nt-table-wrap">
        <table class="nt-table">
          <thead><tr><th>设备</th><th>类型</th><th>IP地址</th><th>状态</th><th>延迟</th></tr></thead>
          <tbody>${devices.map((item) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.type || "-")}</td><td class="nt-code">${escapeHtml(item.ip || "-")}</td><td><span class="nt-tag ${item.online ? "ok" : "danger"}">${item.online ? "在线" : "离线"}</span></td><td>${item.latency == null ? "-" : `${item.latency}ms`}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    `;
  }

  function renderIpTools() {
    let result = null;
    let error = "";
    try {
      result = ipDetails(state.ipCalc.ip);
    } catch (err) {
      error = err.message;
    }
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("ip-tools")}
        <section class="nt-card">
          <div class="nt-form">
            <div class="nt-field nt-col-9"><label>IP地址</label><input id="ntIpAddress" class="nt-input" value="${attr(state.ipCalc.ip)}" /></div>
            <button class="nt-btn nt-col-3" data-nt-action="ip-calc">计算</button>
          </div>
        </section>
        ${error ? `<div class="nt-error">${escapeHtml(error)}</div>` : ""}
        ${result ? `<section class="nt-card"><div class="nt-results-grid">${resultBox("十进制整数", result.integer)}${resultBox("十六进制", result.hex)}${resultBox("二进制", result.binary)}${resultBox("地址类别", result.className)}${resultBox("私有地址", result.private ? "是" : "否")}${resultBox("反向解析", result.reverse)}</div></section>` : ""}
      </div>
    `;
  }

  function renderRfc() {
    const categories = ["全部", ...unique(rfcDocs.map((item) => item.category))];
    const query = state.filters.search.toLowerCase();
    const docs = rfcDocs.filter((item) => (state.filters.rfc === "全部" || item.category === state.filters.rfc) && (!query || `${item.number} ${item.title} ${item.desc}`.toLowerCase().includes(query)));
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("rfc")}
        ${renderFilterBar("rfc", categories, "搜索RFC编号、标题或关键词...")}
        <div class="nt-doc-grid">${docs.map((doc) => `<article class="nt-doc-card"><span class="nt-code">${doc.number}</span><h4>${escapeHtml(doc.title)}</h4><p>${escapeHtml(doc.desc)}</p><span class="nt-tag">${escapeHtml(doc.category)}</span><button class="nt-btn secondary" data-nt-action="open-link" data-url="${attr(doc.url)}">查看原文</button></article>`).join("") || `<div class="nt-empty">未找到匹配的RFC文档。</div>`}</div>
      </div>
    `;
  }

  function renderPorts() {
    const categories = ["全部", ...unique(commonPorts.map((item) => item.category))];
    const query = state.filters.search.toLowerCase();
    const rows = commonPorts.filter((item) => (state.filters.ports === "全部" || item.category === state.filters.ports) && (!query || `${item.port} ${item.service} ${item.protocol} ${item.desc}`.toLowerCase().includes(query)));
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("ports")}
        ${renderFilterBar("ports", categories, "搜索端口号、服务或协议...")}
        <section class="nt-table-card">
          <div class="nt-table-wrap">
            <table class="nt-table">
              <thead><tr><th>端口</th><th>协议</th><th>服务</th><th>描述</th><th>分类</th><th>操作</th></tr></thead>
              <tbody>${rows.map((row) => `<tr><td class="nt-code">${row.port}</td><td><span class="nt-tag">${row.protocol}</span></td><td><strong>${escapeHtml(row.service)}</strong></td><td>${escapeHtml(row.desc)}</td><td><span class="nt-tag">${escapeHtml(row.category)}</span></td><td><button class="nt-icon-btn" data-nt-copy="${row.port}">⧉</button></td></tr>`).join("")}</tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  function renderHttp() {
    const categories = ["全部", ...unique(httpStatuses.map((item) => item.category))];
    const query = state.filters.search.toLowerCase();
    const rows = httpStatuses.filter((item) => (state.filters.http === "全部" || item.category === state.filters.http) && (!query || `${item.code} ${item.name} ${item.desc}`.toLowerCase().includes(query)));
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("http")}
        ${renderFilterBar("http", categories, "搜索状态码或名称...")}
        <div class="nt-status-grid">${rows.map((item) => `<article class="nt-status-card-item"><div><span class="nt-status-code">${item.code}</span> <strong>${escapeHtml(item.name)}</strong> <span class="nt-tag">${escapeHtml(item.category)}</span></div><p>${escapeHtml(item.desc)}</p><details><summary>典型场景</summary><p>${escapeHtml(item.example)}</p></details></article>`).join("")}</div>
      </div>
    `;
  }

  function renderFilterBar(scope, categories, placeholder) {
    return `
      <section class="nt-card nt-stack">
        <input class="nt-input" data-nt-filter-search value="${attr(state.filters.search)}" placeholder="${attr(placeholder)}" />
        <div class="nt-chip-row">
          ${categories.map((cat) => `<button class="nt-chip ${state.filters[scope] === cat ? "active" : ""}" data-nt-filter="${scope}" data-value="${attr(cat)}">${escapeHtml(cat)}</button>`).join("")}
        </div>
      </section>
    `;
  }

  const dnsPublicData = [
    { name: "114 DNS", ipv4: ["114.114.114.114", "114.114.115.115"], ipv6: [], desc: "国内老牌公共DNS，响应速度快，支持DNSSEC", region: "全国", type: "公共" },
    { name: "Google DNS", ipv4: ["8.8.8.8", "8.8.4.4"], ipv6: ["2001:4860:4860::8888", "2001:4860:4860::8844"], desc: "全球最知名公共DNS，稳定性极高", region: "全球", type: "国际" },
    { name: "Cloudflare DNS", ipv4: ["1.1.1.1", "1.0.0.1"], ipv6: ["2606:4700:4700::1111", "2606:4700:4700::1001"], desc: "隐私优先，速度最快之一，支持DoH/DoT", region: "全球", type: "国际" },
    { name: "阿里云 DNS", ipv4: ["223.5.5.5", "223.6.6.6"], ipv6: ["2400:3200::1", "2400:3200:baba::1"], desc: "阿里云提供，国内访问快，防劫持", region: "全国", type: "国内" },
    { name: "腾讯云 DNSPod", ipv4: ["119.29.29.29"], ipv6: [], desc: "腾讯云旗下，智能解析，游戏加速优化", region: "全国", type: "国内" },
    { name: "华为云 DNS", ipv4: ["139.9.57.170", "116.116.216.216"], ipv6: [], desc: "华为云提供，覆盖广，延迟低", region: "全国", type: "国内" },
    { name: "百度云 DNS", ipv4: ["180.76.76.76"], ipv6: [], desc: "百度提供，搜索结果预解析优化", region: "全国", type: "国内" },
    { name: "OneDNS", ipv4: ["112.124.47.27", "114.215.80.16"], ipv6: [], desc: "安全防护DNS，可过滤恶意网站", region: "全国", type: "安全" },
    { name: "CNNIC SDNS", ipv4: ["1.2.4.8", "210.2.4.8"], ipv6: [], desc: "国家域名中心提供，权威可靠", region: "全国", type: "官方" },
    { name: "DnsPaI (DNS派)", ipv4: ["101.226.4.6", "218.30.118.6"], ipv6: [], desc: "上海电信研究院，速度快", region: "华东", type: "国内" },
    { name: "Quad9", ipv4: ["9.9.9.9", "149.112.112.112"], ipv6: ["2620:fe::fe", "2620:fe::9"], desc: "安全DNS，自动拦截恶意域名", region: "全球", type: "安全" },
    { name: "OpenDNS", ipv4: ["208.67.222.222", "208.67.220.220"], ipv6: ["2620:119:35::35", "2620:119:53::53"], desc: "思科旗下，家庭网络安全防护", region: "全球", type: "安全" },
    { name: "Yandex.DNS", ipv4: ["77.88.8.8", "77.88.8.1"], ipv6: ["2a02:6b8::feed:0ff", "2a02:6b8:0::1"], desc: "俄罗斯最大搜索引擎提供", region: "俄语区", type: "国际" },
    { name: "AdGuard DNS", ipv4: ["94.140.14.14", "94.140.15.15"], ipv6: ["2a10:50c0::ad1:ff", "2a10:50c0::ad2:ff"], desc: "广告过滤+隐私保护，去广告首选", region: "全球", type: "安全" },
    { name: "NextDNS", ipv4: ["45.90.28.167", "45.90.30.167"], ipv6: ["2a07:a8c0::28:cf54", "2a07:a8c0::30:cf54"], desc: "高度可定制，隐私保护强", region: "全球", type: "安全" },
    { name: "CleanBrowsing", ipv4: ["185.228.168.168", "185.228.169.168"], ipv6: [], desc: "家庭安全DNS，内容过滤", region: "全球", type: "安全" },
    { name: "TUNA DNS (清华)", ipv4: ["101.6.6.6"], ipv6: [], desc: "清华大学开源镜像站提供", region: "教育网", type: "高校" },
    { name: "中科大 DNS", ipv4: ["202.38.93.153", "202.141.176.46"], ipv6: [], desc: "中国科学技术大学提供", region: "教育网", type: "高校" },
    { name: "香港 HKT DNS", ipv4: ["203.80.96.10", "203.80.97.10"], ipv6: [], desc: "香港电讯提供，港台用户优选", region: "港澳台", type: "地区" },
    { name: "台湾 HiNet DNS", ipv4: ["168.95.1.1", "168.95.192.1"], ipv6: [], desc: "台湾中华电信提供", region: "港澳台", type: "地区" }
  ];

  const dnsIspData = {
    telecom: [
      { province: "北京", primary: "219.141.136.12", secondary: "219.142.17.68" },
      { province: "上海", primary: "101.95.120.230", secondary: "101.95.120.231" },
      { province: "广东", primary: "58.60.188.222", secondary: "58.60.188.223" },
      { province: "江苏", primary: "218.2.2.135", secondary: "218.2.135.1" },
      { province: "浙江", primary: "60.190.240.133", secondary: "60.190.247.5" },
      { province: "四川", primary: "61.139.2.69", secondary: "61.139.10.69" },
      { province: "湖北", primary: "202.103.24.68", secondary: "202.103.0.68" },
      { province: "福建", primary: "218.85.152.99", secondary: "218.85.157.99" },
      { province: "山东", primary: "219.146.0.74", secondary: "219.147.0.74" },
      { province: "河南", primary: "222.88.88.88", secondary: "222.88.77.77" },
      { province: "河北", primary: "219.150.32.132", secondary: "219.148.162.44" },
      { province: "湖南", primary: "222.246.129.130", secondary: "222.246.129.131" },
      { province: "安徽", primary: "202.102.192.68", secondary: "202.102.199.68" },
      { province: "陕西", primary: "218.30.25.67", secondary: "61.134.4.161" },
      { province: "辽宁", primary: "219.239.26.99", secondary: "219.234.149.132" },
      { province: "江西", primary: "202.101.128.115", secondary: "202.101.129.115" },
      { province: "重庆", primary: "61.128.128.68", secondary: "61.128.192.68" },
      { province: "山西", primary: "219.141.202.198", secondary: "219.141.203.198" },
      { province: "吉林", primary: "219.151.36.130", secondary: "219.151.37.130" },
      { province: "黑龙江", primary: "219.147.198.230", secondary: "219.150.8.134" },
      { province: "广西", primary: "202.103.225.68", secondary: "202.103.224.68" },
      { province: "云南", primary: "222.172.33.66", secondary: "222.172.34.66" },
      { province: "贵州", primary: "59.128.128.68", secondary: "59.128.127.68" },
      { province: "甘肃", primary: "202.100.64.68", secondary: "202.100.72.68" },
      { province: "内蒙古", primary: "219.148.204.171", secondary: "219.148.205.171" },
      { province: "新疆", primary: "61.128.179.68", secondary: "61.128.180.68" },
      { province: "宁夏", primary: "61.128.138.178", secondary: "61.128.137.178" },
      { province: "海南", primary: "219.146.89.166", secondary: "219.146.165.166" },
      { province: "青海", primary: "221.207.13.196", secondary: "221.207.11.196" },
      { province: "西藏", primary: "221.11.211.1", secondary: "221.11.212.1" },
      { province: "天津", primary: "219.150.65.150", secondary: "219.150.66.150" }
    ],
    unicom: [
      { province: "北京", primary: "123.125.81.6", secondary: "123.125.81.7" },
      { province: "上海", primary: "210.22.70.3", secondary: "210.22.84.3" },
      { province: "广东", primary: "221.5.88.88", secondary: "221.5.84.8" },
      { province: "江苏", primary: "221.6.4.66", secondary: "221.6.6.6" },
      { province: "浙江", primary: "58.216.110.110", secondary: "58.216.111.111" },
      { province: "四川", primary: "119.6.55.55", secondary: "119.6.56.56" },
      { province: "湖北", primary: "58.49.98.98", secondary: "58.49.99.99" },
      { province: "福建", primary: "58.20.127.170", secondary: "58.20.127.238" },
      { province: "山东", primary: "218.104.78.2", secondary: "210.107.117.126" },
      { province: "河南", primary: "221.206.99.99", secondary: "221.206.199.199" },
      { province: "河北", primary: "202.99.160.68", secondary: "202.99.168.8" },
      { province: "湖南", primary: "58.20.127.170", secondary: "58.20.127.238" },
      { province: "安徽", primary: "58.22.96.66", secondary: "58.22.96.67" },
      { province: "陕西", primary: "218.30.19.40", secondary: "61.134.4.161" },
      { province: "辽宁", primary: "218.7.43.43", secondary: "218.7.44.44" },
      { province: "江西", primary: "58.53.53.53", secondary: "58.54.54.54" },
      { province: "重庆", primary: "61.128.128.68", secondary: "61.128.192.68" },
      { province: "山西", primary: "202.99.192.66", secondary: "202.99.192.67" },
      { province: "吉林", primary: "202.98.0.68", secondary: "202.98.5.68" },
      { province: "黑龙江", primary: "202.97.232.68", secondary: "202.97.233.68" },
      { province: "广西", primary: "221.7.34.10", secondary: "221.7.255.42" },
      { province: "云南", primary: "61.166.150.123", secondary: "61.166.124.123" },
      { province: "贵州", primary: "58.63.236.66", secondary: "58.63.236.67" },
      { province: "甘肃", primary: "202.100.72.68", secondary: "202.100.73.68" },
      { province: "内蒙古", primary: "202.103.224.68", secondary: "202.103.225.68" },
      { province: "新疆", primary: "61.128.128.68", secondary: "61.128.192.68" },
      { province: "宁夏", primary: "61.177.138.138", secondary: "61.177.139.139" },
      { province: "海南", primary: "221.11.11.11", secondary: "221.11.5.5" },
      { province: "青海", primary: "221.207.198.198", secondary: "221.207.199.199" },
      { province: "西藏", primary: "221.13.82.82", secondary: "221.13.83.83" },
      { province: "天津", primary: "202.99.104.68", secondary: "202.99.96.68" }
    ],
    mobile: [
      { province: "北京", primary: "211.136.169.91", secondary: "211.136.170.91" },
      { province: "上海", primary: "211.143.145.194", secondary: "211.143.145.195" },
      { province: "广东", primary: "221.179.155.161", secondary: "221.179.51.228" },
      { province: "江苏", primary: "221.131.105.194", secondary: "221.131.106.194" },
      { province: "浙江", primary: "211.140.188.188", secondary: "211.140.189.189" },
      { province: "四川", primary: "218.201.4.233", secondary: "218.201.4.235" },
      { province: "湖北", primary: "211.137.96.205", secondary: "211.137.94.205" },
      { province: "福建", primary: "211.137.96.205", secondary: "211.137.94.205" },
      { province: "山东", primary: "218.200.194.4", secondary: "218.200.194.5" },
      { province: "河南", primary: "218.206.160.10", secondary: "218.206.161.10" },
      { province: "河北", primary: "221.179.39.13", secondary: "221.179.38.13" },
      { province: "湖南", primary: "211.103.156.230", secondary: "211.103.157.230" },
      { province: "安徽", primary: "211.138.180.2", secondary: "211.138.181.2" },
      { province: "陕西", primary: "218.24.4.15", secondary: "218.24.4.18" },
      { province: "辽宁", primary: "211.137.48.153", secondary: "211.137.48.154" },
      { province: "江西", primary: "211.138.176.6", secondary: "211.138.177.6" },
      { province: "重庆", primary: "221.179.36.91", secondary: "221.179.38.91" },
      { province: "山西", primary: "211.138.200.69", secondary: "211.138.200.71" },
      { province: "吉林", primary: "211.141.76.66", secondary: "211.141.76.86" },
      { province: "黑龙江", primary: "211.137.130.3", secondary: "211.137.130.4" },
      { province: "广西", primary: "211.138.200.69", secondary: "211.138.200.71" },
      { province: "云南", primary: "221.166.160.10", secondary: "221.166.160.11" },
      { province: "贵州", primary: "211.138.200.69", secondary: "211.138.200.71" },
      { province: "甘肃", primary: "211.138.184.130", secondary: "211.138.185.130" },
      { province: "内蒙古", primary: "211.138.200.213", secondary: "211.138.201.213" },
      { province: "新疆", primary: "218.200.194.4", secondary: "218.200.194.5" },
      { province: "宁夏", primary: "211.138.184.130", secondary: "211.138.185.130" },
      { province: "海南", primary: "211.139.188.188", secondary: "211.139.189.189" },
      { province: "青海", primary: "211.138.200.69", secondary: "211.138.200.71" },
      { province: "西藏", primary: "120.88.88.88", secondary: "120.88.87.87" },
      { province: "天津", primary: "211.148.192.152", secondary: "211.148.192.153" }
    ]
  };

  function renderDnsList() {
    const dl = state.dnsList;
    const tabs = [
      ["public", "公共DNS"],
      ["telecom", "电信DNS"],
      ["unicom", "联通DNS"],
      ["mobile", "移动DNS"]
    ];
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("dns-list")}
        <section class="nt-card nt-stack">
          <div class="nt-chip-row">
            ${tabs.map(([id, label]) => `<button class="nt-chip ${dl.activeTab === id ? "active" : ""}" data-dl-tab="${id}">${label}</button>`).join("")}
          </div>
          ${dl.activeTab === "public" ? renderDnsPublic() : ""}
          ${["telecom", "unicom", "mobile"].includes(dl.activeTab) ? renderDnsIsp(dl.activeTab) : ""}
          ${renderDnsTutorial()}
        </section>
      </div>
    `;
  }

  function renderDnsPublic() {
    return `
      <div class="dns-public-grid">
        ${dnsPublicData.map((item) => `
          <article class="dns-pub-card">
            <h4>${escapeHtml(item.name)}</h4>
            <span class="dns-tag dns-tag-${item.type}">${item.type}</span>
            <p>${escapeHtml(item.desc)}</p>
            <div class="dns-addr-list">
              ${item.ipv4.map((ip) => `<button class="dns-addr-btn" data-dl-copy="${ip}" title="点击复制"><code>${escapeHtml(ip)}</code></button>`).join("")}
              ${item.ipv6.map((ip) => `<button class="dns-addr-btn dns-v6" data-dl-copy="${ip}" title="点击复制 IPv6"><code>${escapeHtml(ip)}</code></button>`).join("")}
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderDnsIsp(isp) {
    const dl = state.dnsList;
    const data = dnsIspData[isp] || [];
    const query = dl.ispSearch.trim().toLowerCase();
    const filtered = !query ? data : data.filter(
      (d) => d.province.toLowerCase().includes(query) || d.primary.includes(query) || d.secondary.includes(query)
    );
    const ispNames = { telecom: "中国电信", unicom: "中国联通", mobile: "中国移动" };
    return `
      <div class="dns-isp-section">
        <div class="dns-search-row">
          <input class="nt-input" value="${attr(dl.ispSearch)}" placeholder="搜索省份或IP地址..." data-dl-field="ispSearch" />
          <span class="dns-count">共 ${filtered.length} 条</span>
        </div>
        <table class="dns-table">
          <thead><tr><th>省份</th><th>主用DNS</th><th>备用DNS</th><th>操作</th></tr></thead>
          <tbody>
            ${filtered.map((row) => `
              <tr>
                <td><strong>${escapeHtml(row.province)}</strong></td>
                <td><button class="dns-addr-btn inline" data-dl-copy="${row.primary}" title="点击复制"><code>${escapeHtml(row.primary)}</code></button></td>
                <td><button class="dns-addr-btn inline" data-dl-copy="${row.secondary}" title="点击复制"><code>${escapeHtml(row.secondary)}</code></button></td>
                <td><button class="nt-btn secondary compact" data-dl-copy-all="${row.primary}\n${row.secondary}">复制全部</button></td>
              </tr>
            `).join("") || `<tr><td colspan="4" class="dns-empty">无匹配结果</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderDnsTutorial() {
    const dl = state.dnsList;
    const platforms = [
      ["windows", "Windows"],
      ["macos", "macOS"],
      ["linux", "Linux"]
    ];
    return `
      <details class="dns-tutorial" ${dl.tutorialOpen ? "open" : ""}>
        <summary data-dl-action="toggleTutorial">如何设置DNS？<small>展开查看 Windows / macOS / Linux 教程</small></summary>
        <div class="dns-tutorial-tabs">
          ${platforms.map(([id, label]) => `<button class="nt-chip ${dl.tutorialPlatform === id ? "active" : ""}" data-dl-platform="${id}">${label}</button>`).join("")}
        </div>
        <div class="dns-tutorial-content">
          ${dl.tutorialPlatform === "windows" ? `
            <ol>
              <li>打开<strong>控制面板</strong> → <strong>网络和共享中心</strong> → 点击当前网络连接</li>
              <li>选择 <strong>属性</strong> → 双击 <strong>Internet 协议版本 4 (TCP/IPv4)</strong></li>
              <li>勾选 <strong>使用下面的 DNS 服务器地址</strong></li>
              <li>填入首选 DNS 和备用 DNS 地址（如 <code>223.5.5.5</code> 和 <code>223.6.6.6</code>）</li>
              <li>点击 <strong>确定</strong> 保存设置</li>
              <li>打开命令提示符运行 <code>ipconfig /flushdns</code> 刷新DNS缓存</li>
            </ol>
          ` : ""}
          ${dl.tutorialPlatform === "macos" ? `
            <ol>
              <li>打开<strong>系统偏好设置</strong>（或系统设置）→ <strong>网络</strong></li>
              <li>选择正在使用的网络连接 → 点击 <strong>高级</strong></li>
              <li>切换到 <strong>DNS</strong> 标签页 → 点击左下角 <code>+</code> 按钮</li>
              <li>输入 DNS 服务器地址（如 <code>223.5.5.5</code>）→ 点击 <strong>好</strong></li>
              <li>点击右下角 <strong>应用</strong> 保存</li>
              <li>打开终端运行 <code>sudo killall -HUP mDNSResponder</code> 刷新DNS缓存</li>
            </ol>
          ` : ""}
          ${dl.tutorialPlatform === "linux" ? `
            <ol>
              <li>编辑 DNS 配置文件：<code>sudo nano /etc/resolv.conf</code></li>
              <li>将 <code>nameserver</code> 行改为目标 DNS（如 <code>nameserver 223.5.5.5</code>）</li>
              <li>按 <code>Ctrl+O</code> 保存，<code>Ctrl+X</code> 退出</li>
              <li>若使用 systemd-resolved：编辑 <code>/etc/systemd/resolved.conf</code> 设置 <code>DNS=</code></li>
              <li>运行 <code>sudo systemctl restart systemd-resolved</code> 重启服务</li>
              <li>验证：运行 <code>nslookup www.baidu.com</code> 查看解析是否生效</li>
            </ol>
          ` : ""}
        </div>
      </details>
    `;
  }

  function renderSmartSpeedTest() {
    const r = state.smartSpeedtest.result || {};
    const phase = state.smartSpeedtest.phase || "idle";
    const dlVal = r.downloadMBps || 0;
    const ulVal = r.uploadMBps || 0;
    const latVal = r.latencyMs ?? null;
    const jitterVal = r.jitterMs ?? null;
    const dlPct = Math.min(100, (dlVal / 100) * 100);
    const ulPct = Math.min(100, (ulVal / 40) * 100);
    const statusMap = { idle: "待测速", connecting: "连接节点中...", downloading: "下载测试中...", uploading: "上传测试中...", done: "完成" };
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("smart-speedtest")}
        <section class="nt-card v12-speed-hero">
          <div class="v12-speed-header">
            <div>
              <h3>智能网络测速</h3>
              <p>${state.smartSpeedtest.loading ? escapeHtml(statusMap[phase] || "测速中...") : (r.sampledAt ? `完成于 ${new Date(r.sampledAt).toLocaleTimeString(currentLocale(), { hour12: false })}` : "选择节点开始测速")}</p>
            </div>
            <button class="nt-btn v12-primary-btn" data-nt-action="smart-speedtest-start" ${state.smartSpeedtest.loading ? "disabled" : ""}>
              ${state.smartSpeedtest.loading ? `<span class="v12-spinner"></span>` + (statusMap[phase] || "测速中...") : "开始测速"}
            </button>
          </div>
          <div class="v12-gauge-row">
            <div class="v12-gauge-wrap">
              <svg viewBox="0 0 200 130" class="v12-gauge-svg">
                <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--border)" stroke-width="14" stroke-linecap="round"/>
                <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--primary)" stroke-width="14" stroke-linecap="round"
                  stroke-dasharray="${dlPct * 2.51} 251" style="transition:stroke-dasharray .8s ease"/>
                <text x="100" y="85" text-anchor="middle" class="v12-gauge-val">${dlVal > 0 ? dlVal.toFixed(2) : "--"}</text>
                <text x="100" y="105" text-anchor="middle" class="v12-gauge-label">下载 MB/s</text>
              </svg>
            </div>
            <div class="v12-gauge-wrap">
              <svg viewBox="0 0 200 130" class="v12-gauge-svg">
                <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--border)" stroke-width="14" stroke-linecap="round"/>
                <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round"
                  stroke-dasharray="${ulPct * 2.51} 251" style="transition:stroke-dasharray .8s ease"/>
                <text x="100" y="85" text-anchor="middle" class="v12-gauge-val">${ulVal > 0 ? ulVal.toFixed(2) : "--"}</text>
                <text x="100" y="105" text-anchor="middle" class="v12-gauge-label">上传 MB/s</text>
              </svg>
            </div>
          </div>
          <div class="v12-node-select">
            <label>测速节点</label>
            <select id="v12SpeedNode" class="nt-select" data-nt-action="smart-speedtest-setnode">
              <option value="auto" ${state.smartSpeedtest.selectedNode === "auto" ? "selected" : ""}>🌐 自动选择最优节点</option>
              <option value="cn-default" ${state.smartSpeedtest.selectedNode === "cn-default" ? "selected" : ""}>🇨🇳 默认节点 (speedtest.cn)</option>
              <option value="shanghai" ${state.smartSpeedtest.selectedNode === "shanghai" ? "selected" : ""}>📍 上海电信</option>
              <option value="beijing" ${state.smartSpeedtest.selectedNode === "beijing" ? "selected" : ""}>📍 北京联通</option>
              <option value="guangzhou" ${state.smartSpeedtest.selectedNode === "guangzhou" ? "selected" : ""}>📍 广州移动</option>
              <option value="hk" ${state.smartSpeedtest.selectedNode === "hk" ? "selected" : ""}>🇭🇰 香港</option>
              <option value="tokyo" ${state.smartSpeedtest.selectedNode === "tokyo" ? "selected" : ""}>🇯🇵 东京</option>
              <option value="singapore" ${state.smartSpeedtest.selectedNode === "singapore" ? "selected" : ""}>🇸🇬 新加坡</option>
            </select>
          </div>
        </section>
        <div class="v12-stats-grid">
          ${resultBoxCopy("公网IP", r.publicIp || r.localIp || "--", true)}
          ${resultBoxCopy("运营商", r.isp || "--")}
          ${resultBoxCopy("延迟", latVal != null ? `${latVal.toFixed(0)} ms` : "--")}
          ${resultBoxCopy("抖动", jitterVal != null ? `${jitterVal.toFixed(1)} ms` : "--")}
          ${resultBoxCopy("带宽", r.bandwidthMBps ? speedText(r.bandwidthMBps) : "--")}
          ${resultBoxCopy("耗时", r.durationMs ? `${(r.durationMs/1000).toFixed(1)} s` : "--")}
        </div>
        ${state.smartSpeedtest.message ? `<div class="${r.ok===false?"nt-error":"nt-empty"}">${escapeHtml(state.smartSpeedtest.message)}</div>`:""}
      </div>`;
  }

  function renderDiagnosis() {
    const r = state.diagnosis.result || null;
    const score = state.diagnosis.score;
    const targets = state.diagnosis.targets.length ? state.diagnosis.targets : [
      { name: "百度", host: "www.baidu.com" },
      { name: "腾讯", host: "www.qq.com" },
      { name: "阿里云", host: "www.aliyun.com" },
      { name: "GitHub", host: "github.com" },
      { name: "Google DNS", host: "8.8.8.8" },
      { name: "Cloudflare", host: "1.1.1.1" },
      { name: "Bing", host: "www.bing.com" },
      { name: "淘宝", host: "www.taobao.com" }
    ];
    const scoreVal = score != null ? score : (r ? r.score : null);
    const scoreColor = scoreVal == null ? "var(--text-muted)" : scoreVal >= 90 ? "var(--success)" : scoreVal >= 70 ? "var(--warning)" : "var(--danger)";
    const scoreLabel = scoreVal == null ? "--" : scoreVal >= 90 ? "优秀" : scoreVal >= 70 ? "良好" : "需关注";
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("network-diagnosis")}
        <section class="nt-card v12-diag-hero">
          <div class="v12-diag-header">
            <div><h3>网络健康诊断</h3><p>${state.diagnosis.loading ? "正在检测8个目标站点..." : (r ? `诊断完成，共检测${targets.length}个目标` : "点击开始进行8站连通性批量检测")}</p></div>
            <button class="nt-btn v12-primary-btn" data-nt-action="diagnosis-start" ${state.diagnosis.loading?"disabled":""}>
              ${state.diagnosis.loading ? `<span class="v12-spinner"></span>检测中...` : "开始诊断"}
            </button>
          </div>
          <div class="v12-score-row">
            <div class="v12-score-ring">
              <svg viewBox="0 0 120 120" class="v12-score-svg">
                <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border)" stroke-width="10"/>
                <circle cx="60" cy="60" r="52" fill="none" stroke="${scoreColor}" stroke-width="10"
                  stroke-dasharray="${scoreVal!=null?scoreVal*3.27:0} 327" stroke-linecap="round"
                  transform="rotate(-90 60 60)" style="transition:stroke-dasharray 1s ease"/>
                <text x="60" y="58" text-anchor="middle" class="v12-score-val" fill="${scoreColor}">${scoreVal!=null?scoreVal:"--"}</text>
                <text x="60" y="76" text-anchor="middle" class="v12-score-label">${scoreLabel}</text>
              </svg>
            </div>
            <div class="v12-score-legend">
              <div class="v12-legend-item"><span class="v12-dot" style="background:var(--success)"></span>优秀 ≥90</div>
              <div class="v12-legend-item"><span class="v12-dot" style="background:var(--warning)"></span>良好 70-89</div>
              <div class="v12-legend-item"><span class="v12-dot" style="background:var(--danger)"></span>需关注 &lt;70</div>
            </div>
          </div>
        </section>
        ${r && r.results ? `
        <section class="nt-table-card">
          <div class="nt-table-header"><h3>检测结果</h3></div>
          <div class="nt-table-wrap">
            <table class="nt-table v12-diag-table">
              <thead><tr><th>目标</th><th>地址</th><th>状态</th><th>延迟</th><th>丢包</th></tr></thead>
              <tbody>${r.results.map(item=>`
                <tr>
                  <td><strong>${escapeHtml(item.name)}</strong></td>
                  <td class="nt-code">${escapeHtml(item.host)}</td>
                  <td><span class="nt-tag ${item.ok?'ok':'danger'}">${item.ok?'✅ 通达':'❌ 不通'}</span></td>
                  <td>${item.latencyMs!=null?item.latencyMs.toFixed(0)+'ms':'--'}</td>
                  <td>${item.lossPercent!=null?item.lossPercent.toFixed(1)+'%':'--'}</td>
                </tr>`).join("")}</tbody>
            </table>
          </div>
        </section>
        ${r.issues&&r.issues.length?`
        <section class="nt-card v12-issues">
          <h3>⚠️ 发现的问题</h3>
          <ul>${r.issues.map(i=>`<li class="v12-issue-item">${escapeHtml(i)}</li>`).join("")}</ul>
        </section>`:""}
        `:``}
        ${state.diagnosis.message&&!r?`<div class="nt-error">${escapeHtml(state.diagnosis.message)}</div>`:""}
      </div>`;
  }

  function renderWhoisQuery() {
    const r = state.whois.result || null;
    if (!r) return `
      <div class="nt-container nt-stack">
        ${renderHeading("whois-query")}
        <section class="nt-card whois-query-card">
          <div class="whois-input-wrap">
            <svg class="whois-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input id="v12WhoisDomain" class="nt-input whois-input" placeholder="输入域名，如 example.com" value="${attr(state.whois.domain)}"/>
          </div>
          <button class="nt-btn whois-btn primary" data-nt-action="whois-query" ${state.whois.loading?"disabled":""}>${state.whois.loading?"查询中...":"查询"}</button>
        </section>
        ${state.whois.message?`<div class="nt-empty">${escapeHtml(state.whois.message)}</div>`:""}
      </div>`;
    const nsList = r.nameServers && r.nameServers.length ? r.nameServers : null;
    const statusList = r.statusCodes && r.statusCodes.length ? r.statusCodes : null;
    const expWarn = r.daysUntilExpiry != null && r.daysUntilExpiry < 30;
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("whois-query")}
        <section class="nt-card whois-query-card">
          <div class="whois-input-wrap">
            <svg class="whois-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input id="v12WhoisDomain" class="nt-input whois-input" value="${attr(state.whois.domain)}"/>
          </div>
          <button class="nt-btn whois-btn primary" data-nt-action="whois-query" ${state.whois.loading?"disabled":""}>${state.whois.loading?"查询中...":"查询"}</button>
        </section>
        <div class="whois-result-wrap">
          <div class="whois-result-head">
            <div class="whois-domain-row">
              <svg class="whois-globe-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              <code class="whois-domain-code">${escapeHtml(r.domainName||state.whois.domain)}</code>
              <span class="whois-status-badge ${r.privacyProtected?'whois-private':'whois-public'}">${r.privacyProtected?'🔒 隐私保护':'🌐 公开信息'}</span>
            </div>
          </div>
          <div class="whois-sections">
            <div class="whois-section whois-basic-section">
              <div class="whois-section-title">基本信息</div>
              <div class="whois-info-grid">
                ${r.registrar?`<div class="whois-info-item"><span class="whois-info-label">注册商</span><span class="whois-info-value">${escapeHtml(r.registrar)}</span></div>`:""}
                ${r.registrantOrg?`<div class="whois-info-item"><span class="whois-info-label">注册组织</span><span class="whois-info-value">${escapeHtml(r.registrantOrg)}</span></div>`:""}
                ${r.registrarWhoisServer?`<div class="whois-info-item"><span class="whois-info-label">WHOIS服务器</span><span class="whois-info-value whois-info-code">${escapeHtml(r.registrarWhoisServer)}</span></div>`:""}
              </div>
            </div>
            <div class="whois-section whois-time-section">
              <div class="whois-section-title">时间信息</div>
              <div class="whois-info-grid whois-time-grid">
                ${r.creationDate?`<div class="whois-info-item"><span class="whois-info-label">创建时间</span><span class="whois-info-value whois-info-time">${escapeHtml(r.creationDate)}</span></div>`:""}
                ${r.updatedDate?`<div class="whois-info-item"><span class="whois-info-label">更新时间</span><span class="whois-info-value whois-info-time">${escapeHtml(r.updatedDate)}</span></div>`:""}
                ${r.expirationDate?`<div class="whois-info-item ${expWarn?'whois-warn':''}"><span class="whois-info-label">到期时间</span><span class="whois-info-value whois-info-time ${expWarn?'whois-time-warn':''}">${escapeHtml(r.expirationDate)}${r.daysUntilExpiry!=null?`<em>（剩余${r.daysUntilExpiry}天）</em>`:""}</span></div>`:""}
              </div>
            </div>
            ${nsList?`
            <div class="whois-section whois-dns-section">
              <div class="whois-section-title">DNS 服务器</div>
              <div class="whois-tags-row">${nsList.map(ns=>`<code class="whois-dns-tag">${escapeHtml(ns)}</code>`).join("")}</div>
            </div>`:""}
            ${statusList?`
            <div class="whois-section whois-status-section">
              <div class="whois-section-title">域名状态</div>
              <div class="whois-tags-row">${statusList.map(s=>{
                const danger=["clientHold","pendingDelete","inactive"].includes(s);
                const warning=["pendingTransfer","pendingRestore"].includes(s);
                const cls=danger?"whois-status-danger":warning?"whois-status-warn":"whois-status-ok";
                return`<span class="whois-status-tag ${cls}">${escapeHtml(s)}</span>`;
              }).join("")}</div>
            </div>`:""}
          </div>
        </div>
      </div>`;
  }

  function renderIPKnowledge() {
    const tab = state.ipKnowledge.activeTab || "overview";
    const ipSections = [
      { key: "overview", title: "IP地址体系", icon: "📖",
        items: [
          ["IPv4地址","32位地址，点分十进制表示，约43亿个地址","192.168.1.1"],
          ["IPv6地址","128位地址，冒号十六进制，几乎无限","2001:db8::1"],
          ["公网IP","全球唯一，可直接被互联网访问","203.0.113.50"],
          ["私有IP","仅在内部网络使用，不可路由","192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12"],
          ["回环地址","本机自测专用，始终指向本机","127.0.0.1"],
          ["链路本地地址","单网段通信，无需DHCP","169.254.x.x / fe80::/10"]
        ]
      },
      { key: "subnetting", title: "子网划分", icon: "🔢",
        items: [
          ["/8","255.0.0.0","16,777,214主机","A类（大型网络）"],
          ["/16","255.255.0.0","65,534主机","B类（中型网络）"],
          ["/24","255.255.255.0","254主机","C类（小型网络）"],
          ["/26","255.255.255.192","62主机","划分4个子网"],
          ["/27","255.255.255.224","30主机","划分8个子网"],
          ["/30","255.255.255.252","2主机","点到点链路"]
        ]
      },
      { key: "rfc", title: "RFC标准文档", icon: "📚",
        items: rfcDocs.map(d => [d.number, d.title, d.category, d.url])
      }
    ];
    const activeSection = ipSections.find(s => s.key === tab) || ipSections[0];
    return `
      <div class="nt-container nt-stack">
        ${renderHeading("ip-knowledge")}
        <section class="nt-card v12-ipk-tabs">
          <div class="v12-tab-bar">${ipSections.map(s => `<button class="v12-tab-btn ${s.key===tab?'active':''}" data-nt-action="ipk-tab" data-tab="${s.key}">${s.icon} ${s.title}</button>`).join("")}</div>
        </section>
        <section class="nt-table-card v12-ipk-content">
          <div class="nt-table-header"><h3>${activeSection.icon} ${activeSection.title}</h3></div>
          ${tab==="rfc"?`
          <div class="nt-doc-grid">${activeSection.items.map(item => `
            <article class="nt-doc-card">
              <span class="nt-code">${item[0]}</span>
              <h4>${escapeHtml(item[1])}</h4>
              <span class="nt-tag">${escapeHtml(item[2])}</span>
              <button class="nt-btn secondary" data-nt-action="open-link" data-url="${attr(item[3])}">查看原文</button>
            </article>`).join("")}</div>
          `:`
          <div class="v12-ipk-list">${activeSection.items.map((item,idx)=>`
            <div class="v12-ipk-item">
              <div class="v12-ipk-item-head">
                <strong>${escapeHtml(item[0])}</strong>
                ${item[3]?`<span class="nt-tag">${escapeHtml(item[3])}</span>`:""}
              </div>
              <p>${escapeHtml(item[1])}</p>
              ${item[2]?`<code class="nt-code v12-ipk-code">${escapeHtml(item[2])}</code>`:""}
            </div>`).join("")}
          </div>
          `}
        </section>
      </div>`;
  }

  function prefixOptions(selected) {
    return Array.from({ length: 33 }, (_, prefix) => `<option value="${prefix}" ${Number(selected) === prefix ? "selected" : ""}>/${prefix}</option>`).join("");
  }

  function statusLabel(status) {
    return { open: "开放", closed: "关闭", filtered: "过滤" }[status] || status;
  }

  function parseIpv4(value) {
    const parts = String(value || "").trim().split(".");
    if (parts.length !== 4) throw new Error("请输入合法IPv4地址。");
    return parts.reduce((acc, part) => {
      if (!/^\d+$/.test(part)) throw new Error("请输入合法IPv4地址。");
      const number = Number(part);
      if (number < 0 || number > 255) throw new Error("请输入合法IPv4地址。");
      return ((acc << 8) + number) >>> 0;
    }, 0);
  }

  function intToIp(value) {
    const number = Number(value) >>> 0;
    return [24, 16, 8, 0].map((shift) => (number >>> shift) & 255).join(".");
  }

  function maskFromPrefix(prefix) {
    const p = Number(prefix);
    if (p < 0 || p > 32) throw new Error("CIDR前缀必须在0-32之间。");
    return p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
  }

  function calculateSubnet(ipValue, prefixValue) {
    const prefix = Number(prefixValue);
    const ip = parseIpv4(ipValue);
    const mask = maskFromPrefix(prefix);
    const wildcard = (~mask) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const totalHosts = 2 ** (32 - prefix);
    const usableHosts = prefix >= 31 ? totalHosts : Math.max(0, totalHosts - 2);
    const first = prefix >= 31 ? network : Math.min(broadcast, network + 1);
    const last = prefix >= 31 ? broadcast : Math.max(network, broadcast - 1);
    return {
      ip: intToIp(ip),
      prefix,
      cidr: `${intToIp(network)}/${prefix}`,
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      firstUsable: intToIp(first),
      lastUsable: intToIp(last),
      mask: intToIp(mask),
      wildcard: intToIp(wildcard),
      totalHosts: totalHosts.toLocaleString(),
      usableHosts: usableHosts.toLocaleString()
    };
  }

  function subdivide(ipValue, prefix, bits) {
    const base = calculateSubnet(ipValue, prefix);
    const newPrefix = Number(prefix) + Number(bits);
    if (newPrefix > 32) throw new Error("子网位数过大，CIDR不能超过/32。");
    const count = 2 ** Number(bits);
    if (count > 512) throw new Error("一次最多生成512个子网。");
    const networkInt = parseIpv4(base.network);
    const blockSize = 2 ** (32 - newPrefix);
    return Array.from({ length: count }, (_, index) => {
      const netAddress = (networkInt + index * blockSize) >>> 0;
      const item = calculateSubnet(intToIp(netAddress), newPrefix);
      return {
        cidr: item.cidr,
        broadcast: item.broadcast,
        range: `${item.firstUsable} - ${item.lastUsable}`,
        usableHosts: item.usableHosts
      };
    });
  }

  function ipDetails(value) {
    const ip = parseIpv4(value);
    const first = (ip >>> 24) & 255;
    const className = first < 128 ? "A类" : first < 192 ? "B类" : first < 224 ? "C类" : first < 240 ? "D类（组播）" : "E类（保留）";
    const privateIp =
      first === 10 ||
      (first === 172 && ((ip >>> 16) & 255) >= 16 && ((ip >>> 16) & 255) <= 31) ||
      (first === 192 && ((ip >>> 16) & 255) === 168);
    return {
      integer: String(ip),
      hex: `0x${ip.toString(16).padStart(8, "0").toUpperCase()}`,
      binary: [24, 16, 8, 0].map((shift) => String((ip >>> shift) & 255).padStart(8, "0")).join("."),
      className,
      private: privateIp,
      reverse: `${String(ip & 255)}.${String((ip >>> 8) & 255)}.${String((ip >>> 16) & 255)}.${String((ip >>> 24) & 255)}.in-addr.arpa`
    };
  }

  function normalizeMac(value) {
    const hex = String(value || "").replace(/[^0-9a-f]/gi, "").toUpperCase();
    if (hex.length !== 12) throw new Error("请输入12位十六进制MAC地址。");
    return hex;
  }

  function lookupMac(value) {
    const hex = normalizeMac(value);
    const oui = hex.slice(0, 6);
    const hit = ouiDb.find((item) => item.prefix === oui);
    return {
      formatted: hex.match(/.{2}/g).join(":"),
      oui: oui.match(/.{2}/g).join(":"),
      vendor: hit?.vendor || "未知厂商",
      country: hit?.country || "-"
    };
  }

  function parsePorts(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return commonPorts.map((item) => item.port);
    const ports = [];
    for (const token of trimmed.split(/[,\s]+/).filter(Boolean)) {
      if (/^\d+-\d+$/.test(token)) {
        const [start, end] = token.split("-").map(Number);
        for (let port = Math.min(start, end); port <= Math.max(start, end); port += 1) ports.push(port);
      } else if (/^\d+$/.test(token)) {
        ports.push(Number(token));
      }
    }
    return unique(ports.filter((port) => port >= 1 && port <= 65535));
  }

  function updateActiveNav() {
    root.querySelectorAll("[data-nt-tool]").forEach((button) => {
      button.classList.toggle("active", button.dataset.ntTool === state.activeTool);
    });
  }

  function setTool(toolId) {
    const nextTool = toolMap[toolId] || toolId === "dashboard" ? toolId : "dashboard";
    if (nextTool !== state.activeTool) {
      state.filters.search = "";
      inputRenderTimers.forEach((timer) => clearTimeout(timer));
      inputRenderTimers.clear();
    }
    if (state.activeTool === "dashboard") stopDashboardTimers();
    state.activeTool = nextTool;
    updateActiveNav();
    forceRenderContent();
    if (nextTool === "dashboard") startDashboardTimers();
  }

  async function loadStaticInfo() {
    if (state.dashboard.staticLoaded) return;
    try {
      const info = await api.getNetToolsSystemInfo();
      state.dashboard.staticInfo = info;
      state.dashboard.staticLoaded = true;
      if (state.activeTool === "dashboard") renderContent();
    } catch (e) { /* ignore */ }
  }

  async function loadDynamicInfo() {
    try {
      const info = await api.getNetToolsDynamicInfo();
      state.dashboard.dynamicInfo = info;
      updateDashboardDynamicDom();
    } catch (e) { /* ignore */ }
  }

  function startDashboardTimers() {
    loadStaticInfo();
    loadDynamicInfo();
    state.dashboard.dynamicTimer = setInterval(loadDynamicInfo, 5000);
    state.dashboard.clockTimer = setInterval(updateDashboardClock, 1000);
  }

  function stopDashboardTimers() {
    if (state.dashboard.dynamicTimer) { clearInterval(state.dashboard.dynamicTimer); state.dashboard.dynamicTimer = null; }
    if (state.dashboard.clockTimer) { clearInterval(state.dashboard.clockTimer); state.dashboard.clockTimer = null; }
  }

  function updateDashboardClock() {
    const clockEl = root.querySelector("#ntDashClock");
    const dateEl = root.querySelector("#ntDashDate");
    if (clockEl) clockEl.textContent = new Date().toLocaleTimeString("zh-CN", { hour12: false });
    if (dateEl) dateEl.textContent = new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" });
  }

  function updateDashboardDynamicDom() {
    const info = state.dashboard.dynamicInfo;
    if (!info) return;
    const cpuEl = root.querySelector("#ntDashCpu");
    const memEl = root.querySelector("#ntDashMem");
    const uptimeEl = root.querySelector("#ntDashUptime");
    if (cpuEl) { cpuEl.textContent = (info.cpuUsage ?? "--") + "%"; cpuEl.className = "nt-info-value " + healthClass(Number(info.cpuUsage), 50, 80); }
    if (memEl) { memEl.textContent = (info.memoryUsage ?? "--") + "%"; memEl.className = "nt-info-value " + healthClass(Number(info.memoryUsage), 60, 85); }
    if (uptimeEl) uptimeEl.textContent = info.uptime || "--";
  }

  function healthClass(value, warnThreshold, dangerThreshold) {
    if (value === 0 || isNaN(value)) return "";
    if (value >= dangerThreshold) return "health-danger";
    if (value >= warnThreshold) return "health-warn";
    return "health-ok";
  }

  function diskHealthClass(pct) {
    if (pct >= 90) return "health-danger";
    if (pct >= 80) return "health-warn";
    return "health-ok";
  }

  function batteryHealthClass(pct) {
    if (pct < 30) return "health-danger";
    if (pct < 60) return "health-warn";
    return "health-ok";
  }

  function renderSystemInfoPanel() {
    const si = state.dashboard.staticInfo || { ip: "--", ipv6: "--", mac: "--", gateway: "--", hostname: "--", os: "--", cpuName: "--", battery: null, disks: [] };
    const di = state.dashboard.dynamicInfo || { cpuUsage: 0, memoryUsage: 0, memUsedGB: 0, memTotalGB: 0, uptime: "--" };
    const cpuUsage = di?.cpuUsage ?? 0;
    const memUsage = di?.memoryUsage ?? 0;
    const now = new Date();
    const lastUpdate = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")} ${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}:${String(now.getSeconds()).padStart(2,"0")}`;
    const batteryPct = si.battery != null ? Math.round((si.battery.level || 0) * 100) : null;

    return `
      <div class="v12-health-grid">
        <section class="v12-health-panel">
          <div class="v12-panel-header"><span class="v12-panel-icon">🌐</span><h3>网络信息</h3></div>
          <div class="v12-panel-body">
            <div class="v12-info-row"><span class="v12-info-label">🌐 IPv4 地址</span><span class="v12-info-value">${escapeHtml(si?.ip || "--")}</span></div>
            <div class="v12-info-row"><span class="v12-info-label">🔗 IPv6 地址</span><span class="v12-info-value v12-ipv6">${escapeHtml(si?.ipv6 || "--")}</span></div>
            <div class="v12-info-row"><span class="v12-info-label">🔶 MAC 地址</span><span class="v12-info-value">${escapeHtml(si?.mac || "--")}</span></div>
            <div class="v12-info-row"><span class="v12-info-label">📡 网关地址</span><span class="v12-info-value">${escapeHtml(si?.gateway || "--")}</span></div>
            <div class="v12-info-row"><span class="v12-info-label">🌍 外网连接</span><span class="v12-info-value v12-connected"><span class="v12-status-dot"></span>已连接</span></div>
          </div>
        </section>
        <section class="v12-health-panel">
          <div class="v12-panel-header"><span class="v12-panel-icon">💻</span><h3>系统信息</h3></div>
          <div class="v12-panel-body">
            <div class="v12-info-row"><span class="v12-info-label">💻 操作系统</span><span class="v12-info-value">${escapeHtml(si?.os || "--")}</span></div>
            <div class="v12-info-row"><span class="v12-info-label">🖥️ 计算机名</span><span class="v12-info-value">${escapeHtml(si?.hostname || "--")}</span></div>
            <div class="v12-info-row"><span class="v12-info-label">⚡ 处理器</span><span class="v12-info-value v12-cpu-name">${escapeHtml(si?.cpuName || "--")}<br><small>CPU @ ${(si?.cpuName?.match(/[\d.]+GHz/)?.[0] || "--")}</small></span></div>
            <div class="v12-info-row"><span class="v12-info-label">🔋 电池电量</span><span class="v12-info-value">
              ${batteryPct != null ? `<div class="v12-battery-wrap"><div class="v12-battery-bar" style="--pct:${batteryPct}"><div class="v12-battery-fill ${batteryHealthClass(batteryPct)}"></div></div><strong class="${batteryHealthClass(batteryPct)}">${batteryPct}%</strong></div>` : "<span>--</span>"}
            </span></div>
            <div class="v12-info-row"><span class="v12-info-label">🕐 最后更新</span><span id="ntDashDate" class="v12-info-value v12-muted">${lastUpdate}</span></div>
          </div>
        </section>
        <section class="v12-health-panel">
          <div class="v12-panel-header"><span class="v12-panel-icon">⚡</span><h3>性能监控</h3></div>
          <div class="v12-panel-body">
            <div class="v12-info-row"><span class="v12-info-label">⚡ CPU 占用</span><span class="v12-info-value"><span id="ntDashCpu" class="${healthClass(cpuUsage, 50, 80)}">${cpuUsage > 0 ? cpuUsage + "%" : "--"}</span></span></div>
            <div class="v12-info-row v12-mem-row"><span class="v12-info-label">💜 内存占用</span><span class="v12-info-value"><span id="ntDashMem" class="${healthClass(memUsage, 60, 85)}">${memUsage > 0 ? memUsage + "%" : "--"}</span>${di?.memUsedGB && di?.memTotalGB ? `<span class="v12-mem-detail">已用 ${di.memUsedGB}G / 总计 ${di.memTotalGB}G</span>` : ""}<div class="v12-progress-bar"><div class="v12-progress-fill ${healthClass(memUsage, 60, 85)}" style="width:${Math.min(100, memUsage)}%"></div></div></span></div>
            <div class="v12-info-row"><span class="v12-info-label">⏱ 运行时间</span><span id="ntDashUptime" class="v12-info-value">${escapeHtml(di?.uptime || "--")}</span></div>
          </div>
        </section>
        <section class="v12-health-panel">
          <div class="v12-panel-header"><span class="v12-panel-icon">💾</span><h3>磁盘占用</h3></div>
          <div class="v12-panel-body">
            ${(si?.disks || []).length > 0 ? si.disks.map(d => `
              <div class="v12-info-row v12-disk-row"><span class="v12-info-label">${d.drive}/</span><span class="v12-info-value"><span>${d.freeGB}G / ${d.totalGB}G 剩余 ${d.freeGB}G</span><span class="v12-pct ${diskHealthClass(d.pct)}">${Math.round(d.pct)}%</span><div class="v12-progress-bar"><div class="v12-progress-fill ${diskHealthClass(d.pct)}" style="width:${Math.min(100, d.pct)}%"></div></div></span></div>
            `).join("") : '<div class="v12-info-row"><span class="v12-info-label">--</span><span class="v12-info-value">无磁盘数据</span></div>'}
          </div>
        </section>
      </div>
    `;
  }

  function ntValidateTarget(target) {
    if (!target || !target.trim()) return "\u8BF7\u8F93\u5165\u76EE\u6807\u4E3B\u673A\u6216 IP \u5730\u5740";
    const t = target.trim();
    const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6 = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
    const hostname = /^[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?)*$/;
    if (!ipv4.test(t) && !ipv6.test(t) && !hostname.test(t)) return "\u76EE\u6807\u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u8BF7\u8F93\u5165\u6709\u6548\u7684 IP \u6216\u57DF\u540D";
    return null;
  }

  function ntShowFieldError(fieldId, message) {
    const el = document.getElementById(fieldId);
    if (el) {
      el.classList.add("nt-field-error");
      el.focus();
      setTimeout(() => el.classList.remove("nt-field-error"), 3000);
    }
    if (typeof csShowToast === "function") {
      csShowToast(message, "error", 3000);
    }
  }

  function showNetTools(toolId = "dashboard") {
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    document.querySelector("#nettoolsView")?.classList.add("active");
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === "nettools"));
    document.querySelector("#workspaceTopbar")?.classList.add("hidden");
    setTool(toolId || "dashboard");
  }

  function syncThemeClass() {
    const theme = document.documentElement.dataset.theme || "system";
    const systemLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
    root.classList.toggle("nt-light", theme === "light" || (theme === "system" && systemLight));
  }

  function updatePingDom() {
    const stats = root.querySelector("#ntPingStats");
    const lines = root.querySelector("#ntPingLines");
    if (stats) stats.innerHTML = renderPingStats();
    if (lines) {
      lines.innerHTML = renderPingLines();
      lines.scrollTop = lines.scrollHeight;
    }
  }

  let _polling = false;
  async function startMonitor() {
    if (state.monitor.timer) return;
    await pollMonitor();
    state.monitor.timer = setInterval(pollMonitor, 5000);
  }

  function stopMonitor() {
    if (!state.monitor.timer) return;
    clearInterval(state.monitor.timer);
    state.monitor.timer = null;
  }

  async function pollMonitor() {
    if (_polling) return;
    _polling = true;
    try {
      const latest = await api.getNetToolsNetworkStats();
      const previous = state.monitor.latest;
      state.monitor.latest = latest;
      const totalBytes = (latest.adapters || []).reduce((sum, item) => sum + Number(item.receivedBytes || 0) + Number(item.sentBytes || 0), 0);
      const previousBytes = (previous?.adapters || []).reduce((sum, item) => sum + Number(item.receivedBytes || 0) + Number(item.sentBytes || 0), 0);
      const seconds = previous ? Math.max(1, (latest.sampledAt - previous.sampledAt) / 1000) : 1;
      const speed = previous ? Math.max(0, (totalBytes - previousBytes) / seconds) : 0;
      state.monitor.samples.push(speed);
      state.monitor.samples = state.monitor.samples.slice(-36);
      requestAnimationFrame(() => updateMonitorDom());
    } catch (_) {}
    _polling = false;
  }

  function updateMonitorDom() {
    if (state.activeTool !== "monitor") return;
    const stats = root.querySelector("#ntMonitorStats");
    const chart = root.querySelector("#ntTrafficChart");
    const deviceTable = root.querySelector("#ntDeviceTable");
    const table = root.querySelector("#ntMonitorTable");
    const devices = state.monitor.latest?.devices || [];
    const adapters = state.monitor.latest?.adapters || [];
    const onlineDevices = devices.filter((item) => item.online).length;
    const activeAdapters = adapters.filter((item) => item.online).length;
    const speed = state.monitor.samples[state.monitor.samples.length - 1] || 0;
    if (stats) {
      stats.innerHTML = `
        <div class="nt-stat-card"><span>在线设备</span><strong>${onlineDevices}/${devices.length || 0}</strong></div>
        <div class="nt-stat-card"><span>活跃接口</span><strong>${activeAdapters}/${adapters.length || 0}</strong></div>
        <div class="nt-stat-card"><span>实时流量</span><strong>${formatBytes(speed)}/s</strong></div>
      `;
    }
    if (chart) chart.innerHTML = renderTrafficChart();
    if (deviceTable) deviceTable.innerHTML = renderDeviceTable(devices);
    if (table) table.innerHTML = renderMonitorTable(adapters);
  }

  function formatBytes(value) {
    const bytes = Number(value || 0);
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
    if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${bytes.toFixed(0)} B`;
  }

  function generateConfig() {
    const c = state.config;
    const vendor = c.vendor;
    if (vendor === "Cisco") return generateCisco(c);
    if (vendor === "H3C") return generateH3c(c);
    return generateHuawei(c);
  }

  function generateCisco(c) {
    const lines = [`! Cisco ${c.device} ${c.type} configuration`, "! Generated by NetTools", "configure terminal", `hostname ${c.hostname}`, "no ip domain-lookup"];
    if (c.type === "basic") lines.push(`interface ${c.iface}`, ` ip address ${c.ip} ${c.mask}`, " no shutdown", "exit");
    if (c.type === "vlan") lines.push(`vlan ${c.vlanId}`, ` name ${c.vlanName}`, "exit", `interface ${c.iface}`, ` switchport access vlan ${c.vlanId}`, " switchport mode access", " no shutdown", "exit");
    if (c.type === "ospf") lines.push(`interface ${c.iface}`, ` ip address ${c.ip} ${c.mask}`, " no shutdown", "exit", "router ospf 1", ` network ${c.ip} 0.0.0.255 area ${c.area}`, "exit");
    lines.push("line console 0", " logging synchronous", "exit", "end", "write memory");
    return lines.join("\n");
  }

  function generateHuawei(c) {
    const lines = [`! Huawei ${c.device} ${c.type} configuration`, "! Generated by NetTools", "system-view", `sysname ${c.hostname}`, "undo dns resolve"];
    if (c.type === "basic") lines.push(`interface ${c.iface}`, ` ip address ${c.ip} ${c.mask}`, " undo shutdown", "quit");
    if (c.type === "vlan") lines.push(`vlan ${c.vlanId}`, ` description ${c.vlanName}`, "quit", `interface ${c.iface}`, ` port link-type access`, ` port default vlan ${c.vlanId}`, "quit");
    if (c.type === "ospf") lines.push(`interface ${c.iface}`, ` ip address ${c.ip} ${c.mask}`, "quit", "ospf 1", ` area ${c.area}`, `  network ${c.ip} 0.0.0.255`, "quit", "quit");
    lines.push("user-interface console 0", " idle-timeout 10 0", "quit", "save force");
    return lines.join("\n");
  }

  function generateH3c(c) {
    const lines = [`# H3C ${c.device} ${c.type} configuration`, "# Generated by NetTools", "system-view", `sysname ${c.hostname}`, "undo ip http enable"];
    if (c.type === "basic") lines.push(`interface ${c.iface}`, ` ip address ${c.ip} ${c.mask}`, " undo shutdown", "quit");
    if (c.type === "vlan") lines.push(`vlan ${c.vlanId}`, ` name ${c.vlanName}`, "quit", `interface ${c.iface}`, ` port access vlan ${c.vlanId}`, "quit");
    if (c.type === "ospf") lines.push(`interface ${c.iface}`, ` ip address ${c.ip} ${c.mask}`, "quit", "ospf 1", ` area ${c.area}`, `  network ${c.ip} 0.0.0.255`, "quit", "quit");
    lines.push("line console 0", " idle-timeout 10 0", "quit", "save force");
    return lines.join("\n");
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function updateStateFromInputs() {
    const get = (selector) => root.querySelector(selector)?.value;
    if (get("#ntIpAddress") != null) state.ipCalc.ip = get("#ntIpAddress");
    if (get("#ntIpGeoInput") != null) state.ipGeo.ip = get("#ntIpGeoInput").trim();
    if (get("#ntIpPrefix") != null) state.ipCalc.prefix = Number(get("#ntIpPrefix"));
    if (get("#ntSubnetIp") != null) state.subnet.ip = get("#ntSubnetIp");
    if (get("#ntSubnetPrefix") != null) state.subnet.prefix = Number(get("#ntSubnetPrefix"));
    if (get("#ntSubnetBits") != null) state.subnet.bits = Number(get("#ntSubnetBits"));
    if (get("#ntMacValue") != null) state.mac.value = get("#ntMacValue");
    if (get("#ntDnsDomain") != null) state.dns.domain = get("#ntDnsDomain");
    if (get("#ntDnsType") != null) state.dns.type = get("#ntDnsType");
    if (get("#ntDnsServer") != null) state.dns.customServer = get("#ntDnsServer").trim();
    if (get("#ntPortHost") != null) state.ports.host = get("#ntPortHost");
    if (get("#ntPortText") != null) state.ports.portText = get("#ntPortText");
    if (get("#ntTraceTarget") != null) state.traceroute.target = get("#ntTraceTarget");
    if (get("#ntConfigVendor") != null) state.config.vendor = get("#ntConfigVendor");
    if (get("#ntConfigDevice") != null) state.config.device = get("#ntConfigDevice");
    if (get("#ntConfigType") != null) state.config.type = get("#ntConfigType");
    if (get("#ntConfigHostname") != null) state.config.hostname = get("#ntConfigHostname");
    if (get("#ntConfigVlan") != null) state.config.vlanId = get("#ntConfigVlan");
    if (get("#ntConfigVlanName") != null) state.config.vlanName = get("#ntConfigVlanName");
    if (get("#ntConfigIface") != null) state.config.iface = get("#ntConfigIface");
    if (get("#ntConfigIp") != null) state.config.ip = get("#ntConfigIp");
    if (get("#ntConfigMask") != null) state.config.mask = get("#ntConfigMask");
    if (get("#ntConfigArea") != null) state.config.area = get("#ntConfigArea");
    if (get("#ntConfigOutput") != null) state.config.output = get("#ntConfigOutput");
  }

  async function handleAction(action, target) {
    updateStateFromInputs();
    if (action === "ip-calc") {
      try {
        state.ipCalc.result = calculateSubnet(state.ipCalc.ip, state.ipCalc.prefix);
        state.ipCalc.error = "";
      } catch (error) {
        state.ipCalc.error = error.message;
      }
      renderContent();
      return;
    }
    if (action === "subnet-calc") {
      try {
        state.subnet.rows = subdivide(state.subnet.ip, state.subnet.prefix, state.subnet.bits);
        state.subnet.error = "";
      } catch (error) {
        state.subnet.error = error.message;
      }
      renderContent();
      return;
    }
    if (action === "mac-lookup") {
      try {
        state.mac.result = lookupMac(state.mac.value);
        state.mac.error = "";
      } catch (error) {
        state.mac.error = error.message;
      }
      renderContent();
      return;
    }
    if (action === "ping-start") {
      state.ping.target = root.querySelector("#ntPingTarget")?.value || "www.example.com";
      state.ping.count = Number(root.querySelector("#ntPingCount")?.value || 3);
      state.ping.continuous = root.querySelector("#ntPingContinuous")?.checked || false;
      state.ping.timeout = Number(root.querySelector("#ntPingTimeout")?.value || 3000);
      state.ping.interval = Number(root.querySelector("#ntPingInterval")?.value || 1000);
      state.ping.packetSize = Number(root.querySelector("#ntPingPacketSize")?.value || 32);

      const targetErr = ntValidateTarget(state.ping.target);
      if (targetErr) { ntShowFieldError("ntPingTarget", targetErr); return; }
      if (!state.ping.continuous && (state.ping.count < 1 || state.ping.count > 100)) { ntShowFieldError("ntPingCount", "\u53D1\u9001\u6B21\u6570\u5FC5\u987B\u5728 1-100 \u4E4B\u95F4"); return; }
      if (state.ping.timeout < 100 || state.ping.timeout > 30000) { ntShowFieldError("ntPingTimeout", "\u8D85\u65F6\u65F6\u95F4\u5FC5\u987B\u5728 100-30000ms \u4E4B\u95F4"); return; }
      if (state.ping.interval < 100 || state.ping.interval > 10000) { ntShowFieldError("ntPingInterval", "\u95F4\u9694\u65F6\u95F4\u5FC5\u987B\u5728 100-10000ms \u4E4B\u95F4"); return; }
      if (state.ping.packetSize < 1 || state.ping.packetSize > 65500) { ntShowFieldError("ntPingPacketSize", "\u6570\u636E\u5305\u5927\u5C0F\u5FC5\u987B\u5728 1-65500B \u4E4B\u95F4"); return; }

      state.ping.lines = [{ type: "line", text: `\u6B63\u5728 ping ${state.ping.target} ...` }];
      state.ping.stats = null;
      state.ping.running = true;
      renderContent();
      const pingCount = state.ping.continuous ? 0 : state.ping.count;
      const result = await api.startNetToolsPing({ target: state.ping.target, count: pingCount, timeout: state.ping.timeout, interval: state.ping.interval, packetSize: state.ping.packetSize });
      if (!result.ok) {
        state.ping.running = false;
        state.ping.lines.push({ type: "error", text: result.message || "Ping\u542F\u52A8\u5931\u8D25" });
        updatePingDom();
      } else {
        state.ping.sessionId = result.sessionId;
      }
      return;
    }
    if (action === "ping-stop") {
      await api.stopNetToolsPing(state.ping.sessionId);
      state.ping.running = false;
      state.ping.lines.push({ type: "done", text: "已停止 Ping。" });
      renderContent();
      return;
    }
    if (action === "ping-toggle-advanced") {
      state.ping.advancedOpen = !state.ping.advancedOpen;
      renderContent();
      return;
    }
    if (action === "trace-toggle-advanced") {
      state.traceroute.advancedOpen = !state.traceroute.advancedOpen;
      renderContent();
      return;
    }
    if (action === "dns-query") {
      state.dns.loading = true;
      state.dns.rows = [];
      state.dns.resolverServer = "";
      state.dns.resolverServers = state.dns.customServer ? [state.dns.customServer] : state.dns.resolverServers;
      state.dns.message = state.dns.customServer ? `正在使用指定DNS ${state.dns.customServer} 查询...` : "正在使用系统默认DNS查询...";
      renderContent();
      const result = await api.resolveNetToolsDns({ domain: state.dns.domain, type: state.dns.type, server: state.dns.customServer });
      state.dns.loading = false;
      state.dns.rows = result.rows || [];
      state.dns.resolverServer = result.resolverServer || "";
      state.dns.resolverServers = result.resolverServers || [];
      state.dns.message = result.ok ? result.message || "" : result.message || "DNS查询失败";
      renderContent();
      return;
    }
    if (action === "port-scan") {
      state.ports.loading = true;
      renderContent();
      const result = await api.scanNetToolsPorts({ host: state.ports.host, ports: parsePorts(state.ports.portText) });
      state.ports.loading = false;
      state.ports.result = result;
      renderContent();
      return;
    }
    if (action === "traceroute") {
      state.traceroute.target = root.querySelector("#ntTraceTarget")?.value || "www.example.com";
      state.traceroute.maxHops = Number(root.querySelector("#ntTraceMaxHops")?.value || 30);
      state.traceroute.timeout = Number(root.querySelector("#ntTraceTimeout")?.value || 5000);

      const traceTargetErr = ntValidateTarget(state.traceroute.target);
      if (traceTargetErr) { ntShowFieldError("ntTraceTarget", traceTargetErr); return; }
      if (state.traceroute.maxHops < 1 || state.traceroute.maxHops > 64) { ntShowFieldError("ntTraceMaxHops", "\u6700\u5927\u8DF3\u6570\u5FC5\u987B\u5728 1-64 \u4E4B\u95F4"); return; }
      if (state.traceroute.timeout < 100 || state.traceroute.timeout > 30000) { ntShowFieldError("ntTraceTimeout", "\u8D85\u65F6\u65F6\u95F4\u5FC5\u987B\u5728 100-30000ms \u4E4B\u95F4"); return; }

      state.traceroute.loading = true;
      renderContent();
      state.traceroute.result = await api.traceNetToolsRoute({ target: state.traceroute.target, maxHops: state.traceroute.maxHops, timeout: state.traceroute.timeout });
      state.traceroute.loading = false;
      renderContent();
      return;
    }
    if (action === "speedtest-start") {
      state.speedtest.loading = true;
      state.speedtest.message = "正在连接测速节点...";
      renderContent();
      try {
        const result = await api.runNetToolsSpeedTest();
        state.speedtest.result = result;
        state.speedtest.message = result.message || "";
      } catch (error) {
        state.speedtest.result = { ok: false, localIp: "--", isp: "--", bandwidthMBps: 0, downloadMBps: 0, uploadMBps: 0 };
        state.speedtest.message = error.message || "测速失败";
      }
      state.speedtest.loading = false;
      renderContent();
      return;
    }
    if (action === "ppi-query") {
      const input = root.querySelector("#ppiInput");
      state.publicPrivateIp.ip = (input?.value || state.publicPrivateIp.ip).trim();
      if (!state.publicPrivateIp.ip) { state.publicPrivateIp.message = "请输入IP地址"; renderContent(); return; }
      state.publicPrivateIp.loading = true;
      state.publicPrivateIp.result = null;
      state.publicPrivateIp.message = `正在判断: ${state.publicPrivateIp.ip}...`;
      renderContent();
      try {
        const result = await api.checkPublicPrivateIp({ ip: state.publicPrivateIp.ip });
        state.publicPrivateIp.result = result;
        state.publicPrivateIp.message = result.ok ? "" : (result.message || "判断失败");
      } catch (error) {
        state.publicPrivateIp.result = null;
        state.publicPrivateIp.message = error.message || "公私网判断服务暂不可用";
      }
      state.publicPrivateIp.loading = false;
      renderContent();
      return;
    }
    if (action === "ppi-toggle-concept" || action === "ppi-toggle-range" || action === "ppi-toggle-special") {
      const map = { concept: "concept", range: "privateRange", special: "specialRange" };
      const key = map[action.replace("ppi-toggle-", "")];
      if (key && key in state.publicPrivateIp.expanded) {
        state.publicPrivateIp.expanded[key] = !state.publicPrivateIp.expanded[key];
        renderContent();
      }
      return;
    }
    if (action === "ip-geo-query" || action === "ip-geo-auto") {
      if (action === "ip-geo-auto") state.ipGeo.ip = "";
      state.ipGeo.loading = true;
      state.ipGeo.message = action === "ip-geo-auto" ? "正在自动检测公网IP..." : "正在查询IP归属地...";
      state.ipGeo.result = null;
      renderContent();
      try {
        const result = await api.getNetToolsIpGeo({ ip: state.ipGeo.ip });
        state.ipGeo.result = result;
        state.ipGeo.message = result.ok ? (result.message || "") : (result.message || "查询失败");
      } catch (error) {
        state.ipGeo.result = { ok: false, ip: state.ipGeo.ip };
        state.ipGeo.message = error.message || "查询失败";
      }
      state.ipGeo.loading = false;
      renderContent();
      return;
    }
    if (action === "config-generate") {
      state.config.output = generateConfig();
      renderContent();
      return;
    }
    if (action === "copy-config") {
      await navigator.clipboard.writeText(state.config.output || "");
      return;
    }
    if (action === "download-config") {
      downloadText(`${state.config.hostname || "network-config"}.cfg`, state.config.output || "");
      return;
    }
    if (action === "open-link") {
      await api.openNetToolsLink(target.dataset.url);
      return;
    }
    if (action === "smart-speedtest-setnode") {
      state.smartSpeedtest.selectedNode = root.querySelector("#v12SpeedNode")?.value || "auto";
      return;
    }
    if (action === "smart-speedtest-start") {
      state.smartSpeedtest.loading = true;
      state.smartSpeedtest.phase = "connecting";
      state.smartSpeedtest.message = "";
      state.smartSpeedtest.result = null;
      renderContent();
      try {
        const result = await api.runNetToolsSmartSpeedTest({ node: state.smartSpeedtest.selectedNode });
        state.smartSpeedtest.result = result;
        state.smartSpeedtest.phase = "done";
        state.smartSpeedtest.message = result.ok ? "" : (result.message || "测速失败");
      } catch (error) {
        state.smartSpeedtest.result = { ok: false, downloadMBps: 0, uploadMBps: 0 };
        state.smartSpeedtest.phase = "done";
        state.smartSpeedtest.message = error.message || "智能测速引擎不可用，请使用基础测速工具";
      }
      state.smartSpeedtest.loading = false;
      renderContent();
      return;
    }
    if (action === "diagnosis-start") {
      state.diagnosis.loading = true;
      state.diagnosis.result = null;
      state.diagnosis.score = null;
      state.diagnosis.message = "";
      renderContent();
      try {
        const result = await api.runNetToolsDiagnosis({});
        state.diagnosis.result = result;
        state.diagnosis.score = result.score ?? null;
        state.diagnosis.message = "";
      } catch (error) {
        state.diagnosis.result = null;
        state.diagnosis.message = error.message || "诊断引擎不可用";
      }
      state.diagnosis.loading = false;
      renderContent();
      return;
    }
    if (action === "whois-query") {
      const domainInput = root.querySelector("#v12WhoisDomain");
      state.whois.domain = domainInput?.value?.trim() || state.whois.domain;
      if (!state.whois.domain) { state.whois.message = "请输入域名"; renderContent(); return; }
      state.whois.loading = true;
      state.whois.result = null;
      state.whois.message = `正在查询 WHOIS: ${state.whois.domain}...`;
      renderContent();
      try {
        const result = await api.runNetToolsWhois({ domain: state.whois.domain });
        state.whois.result = result;
        state.whois.message = result.ok ? "" : (result.message || "查询失败");
      } catch (error) {
        state.whois.result = null;
        state.whois.message = error.message || "WHOIS查询服务暂不可用";
      }
      state.whois.loading = false;
      renderContent();
      return;
    }
    if (action === "ipk-tab") {
      state.ipKnowledge.activeTab = target.dataset.tab || "overview";
      renderContent();
      return;
    }
  }

  function restoreInputFocus(selector, value) {
    const input = root.querySelector(selector);
    if (!input) return;
    input.focus();
    if (typeof input.setSelectionRange === "function") {
      const position = String(value || "").length;
      input.setSelectionRange(position, position);
    }
  }

  function scheduleRenderWithFocus(key, selector, value, delay = 120) {
    clearTimeout(inputRenderTimers.get(key));
    inputRenderTimers.set(
      key,
      setTimeout(() => {
        renderContent();
        restoreInputFocus(selector, value);
      }, delay)
    );
  }

  root.addEventListener("click", async (event) => {
    const chipButton = event.target.closest("[data-nt-chip]");
    if (chipButton) {
      const chipValue = chipButton.dataset.ntChip;
      const resolvedValue = resolveChipValue(chipValue);
      if (state.activeTool === "ping") {
        state.ping.chipTarget = chipValue;
        state.ping.target = resolvedValue;
        renderContent();
        const input = root.querySelector("#ntPingTarget");
        if (input) input.value = resolvedValue;
      } else if (state.activeTool === "traceroute") {
        state.traceroute.chipTarget = chipValue;
        state.traceroute.target = resolvedValue;
        renderContent();
        const input = root.querySelector("#ntTraceTarget");
        if (input) input.value = resolvedValue;
      }
      if (chipValue === "__gateway__" && !cachedGateway) {
        const gw = await detectGateway();
        if (gw) {
          if (state.activeTool === "ping") {
            state.ping.target = gw;
            const input = root.querySelector("#ntPingTarget");
            if (input) input.value = gw;
          } else if (state.activeTool === "traceroute") {
            state.traceroute.target = gw;
            const input = root.querySelector("#ntTraceTarget");
            if (input) input.value = gw;
          }
        }
      }
      return;
    }
    const toolButton = event.target.closest("[data-nt-tool]");
    if (toolButton) {
      setTool(toolButton.dataset.ntTool);
      return;
    }
    const copyButton = event.target.closest("[data-nt-copy]");
    if (copyButton) {
      await navigator.clipboard.writeText(copyButton.dataset.ntCopy || "");
      return;
    }
    const filter = event.target.closest("[data-nt-filter]");
    if (filter) {
      state.filters[filter.dataset.ntFilter] = filter.dataset.value;
      renderContent();
      return;
    }
    const action = event.target.closest("[data-nt-action]");
    if (action) await handleAction(action.dataset.ntAction, action);
    const dlTab = event.target.closest("[data-dl-tab]");
    if (dlTab) {
      state.dnsList.activeTab = dlTab.dataset.dlTab;
      state.dnsList.ispSearch = "";
      renderContent();
      return;
    }
    const dlCopy = event.target.closest("[data-dl-copy]");
    if (dlCopy) {
      await navigator.clipboard.writeText(dlCopy.dataset.dlCopy || "");
      return;
    }
    const dlCopyAll = event.target.closest("[data-dl-copy-all]");
    if (dlCopyAll) {
      await navigator.clipboard.writeText(dlCopyAll.dataset.dlCopyAll || "");
      return;
    }
    const dlPlatform = event.target.closest("[data-dl-platform]");
    if (dlPlatform) {
      state.dnsList.tutorialPlatform = dlPlatform.dataset.dlPlatform;
      renderContent();
      return;
    }
    const dlTutorialToggle = event.target.closest("[data-dl-action]");
    if (dlTutorialToggle && dlTutorialToggle.dataset.dlAction === "toggleTutorial") {
      state.dnsList.tutorialOpen = !state.dnsList.tutorialOpen;
      renderContent();
      return;
    }
  });

  root.addEventListener("input", (event) => {
    if (event.target.id === "ntGlobalSearch") {
      state.globalSearch = event.target.value;
      if (event.isComposing) return;
      if (state.activeTool === "dashboard") scheduleRenderWithFocus("global", "#ntGlobalSearch", state.globalSearch);
      return;
    }
    if (event.target.matches("[data-nt-filter-search]")) {
      state.filters.search = event.target.value;
      if (event.isComposing) return;
      scheduleRenderWithFocus("filter", "[data-nt-filter-search]", state.filters.search, 60);
      return;
    }
    if (event.target.matches("[data-dl-field]")) {
      state.dnsList[event.target.dataset.dlField] = event.target.value;
      renderContent();
      return;
    }
  });

  root.addEventListener("compositionend", (event) => {
    if (event.target.id === "ntGlobalSearch") {
      state.globalSearch = event.target.value;
      if (state.activeTool === "dashboard") scheduleRenderWithFocus("global", "#ntGlobalSearch", state.globalSearch, 0);
      return;
    }
    if (event.target.matches("[data-nt-filter-search]")) {
      state.filters.search = event.target.value;
      scheduleRenderWithFocus("filter", "[data-nt-filter-search]", state.filters.search, 0);
    }
  });

  root.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const enterActionMap = {
      ppiInput: "ppi-query",
      v12WhoisDomain: "whois-query",
      ntPingTarget: "ping-start",
      ntDnsDomain: "dns-query",
      ntPortHost: "port-scan",
      ntTraceTarget: "traceroute",
      ntIpGeoInput: "ip-geo-query"
    };
    const actionName = enterActionMap[event.target.id];
    if (actionName) {
      event.preventDefault();
      handleAction(actionName, event.target);
    } else if (event.target.id === "ntGlobalSearch") {
      const query = state.globalSearch.trim().toLowerCase();
      const match = tools.find((tool) => `${tool.title} ${tool.desc}`.toLowerCase().includes(query));
      if (match) setTool(match.id);
    }
  });

  api.onNetToolsPing((event) => {
    if (event.sessionId !== state.ping.sessionId && event.type !== "started") return;
    if (event.type === "started") return;
    if (event.stats) state.ping.stats = event.stats;
    if (event.type === "reply" || event.type === "timeout" || event.type === "line") {
      state.ping.lines.push({ type: event.type, text: event.line || event.message || "" });
    }
    if (event.type === "error") {
      state.ping.lines.push({ type: "error", text: event.message || "Ping执行失败" });
      state.ping.running = false;
    }
    if (event.type === "done") {
      state.ping.running = false;
      state.ping.lines.push({ type: "done", text: "Ping 结束。" });
      const button = root.querySelector("[data-nt-action='ping-stop']");
      if (button) button.outerHTML = `<button class="nt-btn nt-ping-action-btn" data-nt-action="ping-start">开始 Ping</button>`;
    }
    updatePingDom();
  });

  api.onOpenNetTools((toolId) => showNetTools(toolId || "dashboard"));
  window.addEventListener("autowin:open-nettools", (event) => showNetTools(event.detail || "dashboard"));
  window.addEventListener("autowin:language-change", () => {
    renderShell();
    renderContent();
    updateActiveNav();
  });

  new MutationObserver(syncThemeClass).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  new MutationObserver(() => {
    const active = document.querySelector("#nettoolsView")?.classList.contains("active");
    if (active && state.activeTool === "monitor") startMonitor();
    if (!active) stopMonitor();
  }).observe(document.querySelector("#nettoolsView"), { attributes: true, attributeFilter: ["class"] });

  renderShell();
  setTool("dashboard");
})();
