# AutoWin Studio v1.3 客户端API接口文档

**文档版本**: 1.1.0  
**编写日期**: 2026-06-01  
**API版本**: v1  
**适用客户端**: 桌面客户端(Electron) / App客户端(iOS/Android) / 管理后台(Vue3) / PaaS平台(Vue3)  
**Base URL**: `http://{host}:{port}`  

---

## 通用规范

### 加密传输规范

所有涉及密码的接口，密码必须使用 AES-256-CBC 加密后传输：

```
加密流程：
1. 调用 GET /api/v1/crypto-config 获取 keyId、aesKey、iv
2. 生成8字节随机前缀 randomPrefix (Hex编码)
3. 拼接明文：plaintext = randomPrefix + originalPassword
4. 使用 AES-256-CBC 加密：ciphertext = AES_CBC(key, iv, plaintext)
5. 将 ciphertext 进行 Base64 编码传输
6. 发送时附带 keyId、timestamp(秒)、nonce(16字符随机串)
```

**IV向量填充规则**：`zhaojunjie` 右补零至16字节 → `zhaojunjie\x00\x00\x00\x00\x00\x00`

**Nonce生成规则**：16位随机十六进制字符串，如 `a1b2c3d4e5f6g7h8`

**Timestamp校验**：服务端仅接受2分钟内的请求

---

### Token管理

| Token类型 | 有效期 | 存储 | 用途 |
|-----------|--------|------|------|
| accessToken | 2小时 | 内存 | API请求认证 |
| refreshToken | 7天 | 安全存储 | 刷新accessToken |

**Token刷新策略**：
1. accessToken过期前5分钟自动刷新
2. 刷新失败时重试3次，间隔1秒
3. refreshToken过期时跳转登录页

---

## 一、桌面客户端接口

### 1.1 登录流程

#### 调用场景
- **适用页面**: 登录页面
- **触发条件**: 用户输入用户名和密码后点击"登录"按钮

#### 完整调用示例

**步骤1：获取加密配置**

```javascript
const cryptoConfig = await fetch('http://host:8680/api/v1/crypto-config', {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
}).then(r => r.json());

// cryptoConfig.data = {
//   keyId: "key-20260528-001",
//   aesKey: "YXV0b3dpbi1hZXMta2V5LTI1Ni1iaXQ=",  // Base64编码的32字节密钥
//   iv: "emhhb2p1bmppZQAAAAAAAA=="               // Base64编码的16字节IV
// }
```

**步骤2：加密密码**

```javascript
import CryptoJS from 'crypto-js';

function encryptPassword(password, aesKeyBase64, ivBase64) {
    const randomPrefix = CryptoJS.lib.WordArray.random(4).toString();
    const plaintext = randomPrefix + password;
    const key = CryptoJS.enc.Base64.parse(aesKeyBase64);
    const iv = CryptoJS.enc.Base64.parse(ivBase64);
    const encrypted = CryptoJS.AES.encrypt(plaintext, key, {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });
    return encrypted.toString();
}

const ciphertext = encryptPassword(
    password,
    cryptoConfig.data.aesKey,
    cryptoConfig.data.iv
);
const nonce = CryptoJS.lib.WordArray.random(8).toString();
const timestamp = Math.floor(Date.now() / 1000);
```

**步骤3：发送登录请求**

```javascript
const loginResult = await fetch('http://host:8680/api/v1/auth/client-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        keyId: cryptoConfig.data.keyId,
        ciphertext: ciphertext,
        timestamp: timestamp,
        nonce: nonce,
        deviceId: getDeviceFingerprint(),
        deviceName: getDeviceName(),
        platform: 'windows',
        osVersion: getOSVersion(),
        clientVersion: getAppVersion()
    })
}).then(r => r.json());
```

#### 参数详细说明

| 参数 | 组装规则 | 特殊处理 | 常见错误 |
|------|---------|---------|---------|
| keyId | 从crypto-config获取 | 每次登录前重新获取 | 使用过期keyId导致AUTH_003 |
| ciphertext | AES加密后Base64编码 | 明文前需加8字节随机前缀 | 忘记加随机前缀导致服务端解密失败 |
| timestamp | 当前时间戳(秒) | 必须在2分钟窗口内 | 客户端时间不准导致请求被拒 |
| nonce | 16字符随机串 | 每次请求必须唯一 | 重复nonce导致429001 |
| deviceId | 硬件指纹 | 首次生成后持久化存储 | 每次生成不同导致设备数超限 |
| platform | 固定值 | windows/ubuntu/macos | 传错平台导致无法获取更新 |

#### 响应数据解析

```javascript
if (loginResult.code === 0) {
    const { accessToken, refreshToken, expiresIn, userInfo, permissions } = loginResult.data;
    
    // 存储Token
    secureStorage.setItem('accessToken', accessToken);
    secureStorage.setItem('refreshToken', refreshToken);
    secureStorage.setItem('tokenExpireAt', Date.now() + expiresIn * 1000);
    
    // 存储用户信息
    localStorage.setItem('userInfo', JSON.stringify(userInfo));
    localStorage.setItem('permissions', JSON.stringify(permissions));
    
    // 建立WebSocket连接
    connectWebSocket(accessToken);
    
    // 启动心跳
    startHeartbeat();
    
    // 跳转主页面
    router.push('/dashboard');
}
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 登录中 | 按钮显示loading状态，禁用重复点击 |
| 登录成功 | 短暂显示"登录成功"提示，跳转主页 |
| AUTH_001 | 输入框标红，提示"用户名或密码错误" |
| AUTH_004 | 提示"账户已被禁用，请联系管理员" |
| AUTH_005 | 弹窗提示"已达到最大登录设备数(3台)"，提供"设备管理"链接 |
| AUTH_006 | 强制跳转修改密码页面 |
| AUTH_009 | 提示"所属组织已被禁用" |
| 网络错误 | 提示"网络连接失败，请检查网络设置" |
| 429001 | 提示"请求过于频繁，请稍后重试"，倒计时30秒 |

---

### 1.2 设备心跳

#### 调用场景
- **适用页面**: 全局（应用运行期间）
- **触发条件**: 每30秒自动发送

#### 完整调用示例

```javascript
async function sendHeartbeat() {
    const token = secureStorage.getItem('accessToken');
    if (!token) return;
    
    try {
        const result = await fetch('http://host:8680/api/v1/devices/heartbeat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                cpuUsage: await getCpuUsage(),
                memoryUsed: await getMemoryUsed(),
                diskUsed: await getDiskUsed()
            })
        }).then(r => r.json());
        
        if (result.code === AUTH_010) {
            // 设备已解绑，强制退出
            handleDeviceUnbound();
        }
    } catch (e) {
        console.warn('Heartbeat failed:', e);
    }
}
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 心跳失败 | 静默处理，不影响用户操作 |
| 连续3次失败 | 状态栏显示"网络连接异常"图标 |
| AUTH_010 | 弹窗提示"设备已被解绑"，3秒后自动退出到登录页 |
| Token过期 | 自动刷新Token，刷新失败则跳转登录页 |

---

### 1.3 通知列表

#### 调用场景
- **适用页面**: 通知中心页面
- **触发条件**: 用户点击通知图标 / 页面加载时

#### 完整调用示例

```javascript
async function fetchNotifications(page = 1, unreadOnly = false) {
    const token = secureStorage.getItem('accessToken');
    const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '20',
        unreadOnly: unreadOnly.toString()
    });
    
    const result = await fetch(`http://host:8680/api/v1/notifications?${params}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    }).then(r => r.json());
    
    return result.data;
}
```

#### 响应数据解析

```javascript
const { list, total } = result.data;

list.forEach(notification => {
    // notification.type → 图标映射
    const iconMap = {
        system: '📢', activity: '🎉',
        security: '🔒', maintenance: '🔧'
    };
    
    // notification.level → 样式映射
    const levelStyle = {
        normal: 'default', important: 'warning',
        urgent: 'danger'
    };
    
    // notification.isPinned → 置顶标记
    // notification.content → 富文本渲染（需安全渲染器）
});
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 加载中 | 列表区域显示骨架屏 |
| 空列表 | 显示"暂无通知"空状态图 |
| 紧急通知 | 红色边框+弹窗强提醒 |
| 置顶通知 | 顶部固定区域展示 |
| 标记已读 | 点击后淡出未读标记，无需刷新列表 |
| 下拉刷新 | 支持下拉刷新，更新列表 |
| 分页加载 | 滚动到底部自动加载下一页 |
| 富文本内容 | 使用安全渲染器，禁用HTML/JS |

---

### 1.4 未读通知数量

#### 调用场景
- **适用页面**: 全局（导航栏通知图标）
- **触发条件**: 页面加载 / WebSocket推送 / 每60秒轮询

#### 完整调用示例

```javascript
async function fetchUnreadCount() {
    const token = secureStorage.getItem('accessToken');
    const result = await fetch('http://host:8680/api/v1/notifications/unread-count', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    
    return result.data;
}

// WebSocket推送时更新
wsConnection.on('notification', (data) => {
    updateBadge(data.urgentCount > 0 ? data.urgentCount : data.count);
});
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| count=0 | 隐藏徽标 |
| count>0 | 红色圆形徽标，显示数字(>99显示99+) |
| urgentCount>0 | 徽标改为橙色+震动提示 |
| 缓存策略 | 本地缓存未读数，WSS推送时增量更新 |

---

### 1.5 更新检查

#### 调用场景
- **适用页面**: 关于页面 / 应用启动时
- **触发条件**: 用户点击"检查更新" / 应用启动自动检查

#### 完整调用示例

```javascript
async function checkUpdate() {
    const currentVersion = getAppVersion();
    const platform = getPlatform();
    
    const result = await fetch(`http://host:8680/api/v1/client/update/check?platform=${platform}&currentVersion=${currentVersion}`, {
        method: 'GET'
    }).then(r => r.json());
    
    return result.data;
}
```

#### 响应数据解析

```javascript
if (data.hasUpdate) {
    // 保存更新信息到本地
    fs.writeFileSync(updateStatePath, JSON.stringify({
        currentVersion: currentVersion,
        targetVersion: data.version,
        status: 'available',
        downloadUrl: data.downloadUrl,
        fileSize: data.fileSize,
        sha256: data.sha256,
        isForce: data.isForce,
        changelog: data.changelog
    }));
    
    if (data.isForce) {
        showForceUpdateDialog(data);
    } else {
        showUpdateBadge();
    }
}
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 无更新 | 提示"当前已是最新版本" |
| 非强制更新(已登录) | 导航栏显示更新小标识，点击查看更新内容 |
| 非强制更新(未登录) | 登录时弹窗提示，可选择"忽略"继续登录 |
| 强制更新(已登录) | 弹窗提示"立即更新"和"退出后更新" |
| 强制更新(未登录) | 必须更新才能进入，关闭窗口则退出应用 |
| 下载中 | 显示进度条，支持断点续传 |
| 下载完成 | 提示"更新已就绪，重启后生效" |
| 更新失败 | 提示错误信息，提供"重试"和"手动下载"选项 |

---

### 1.6 下载更新包

#### 调用场景
- **适用页面**: 更新对话框
- **触发条件**: 用户确认更新 / 静默下载

#### 完整调用示例

```javascript
async function downloadUpdate(downloadUrl, fileSize, sha256) {
    const updateDir = path.join(app.getPath('userData'), 'updates');
    const filePath = path.join(updateDir, `autowin-${targetVersion}-setup.exe`);
    
    // 检查是否有未完成的下载（断点续传）
    let downloadedBytes = 0;
    if (fs.existsSync(filePath)) {
        const stat = fs.statSync(filePath);
        downloadedBytes = stat.size;
    }
    
    const headers = {};
    if (downloadedBytes > 0) {
        headers['Range'] = `bytes=${downloadedBytes}-`;
    }
    
    const response = await fetch(`http://host:8680${downloadUrl}`, { headers });
    
    const totalBytes = parseInt(response.headers.get('content-length')) + downloadedBytes;
    const fileStream = fs.createWriteStream(filePath, { flags: 'a' });
    
    let receivedBytes = downloadedBytes;
    
    return new Promise((resolve, reject) => {
        response.body.on('data', (chunk) => {
            fileStream.write(chunk);
            receivedBytes += chunk.length;
            const progress = Math.floor(receivedBytes / totalBytes * 100);
            updateDownloadProgress(progress);
        });
        
        response.body.on('end', async () => {
            fileStream.end();
            
            // SHA256校验
            const fileHash = await calculateSHA256(filePath);
            if (fileHash !== sha256) {
                fs.unlinkSync(filePath);
                reject(new Error('SHA256校验失败，文件可能已损坏'));
                return;
            }
            
            resolve(filePath);
        });
        
        response.body.on('error', reject);
    });
}
```

#### 参数详细说明

| 参数 | 说明 | 特殊处理 |
|------|------|---------|
| Range头 | 断点续传，格式 `bytes=已下载字节数-` | 首次下载不传 |
| SHA256 | 下载完成后校验文件完整性 | 校验失败删除文件重新下载 |
| 下载路径 | `%LOCALAPPDATA%/AutoWinStudio/updates/` | 目录不存在时自动创建 |

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 下载中 | 显示进度条(百分比+已下载/总大小) |
| 下载暂停 | 网络中断时显示"下载暂停"，恢复后自动继续 |
| 下载失败 | 显示"下载失败"，提供"重试"按钮 |
| SHA256校验失败 | 显示"文件校验失败"，自动重新下载 |
| 静默下载 | 后台下载，仅状态栏显示小图标 |

---

### 1.7 策略获取

#### 调用场景
- **适用页面**: 全局（应用启动时）
- **触发条件**: 登录成功后 / WebSocket推送策略变更

#### 完整调用示例

```javascript
async function fetchPolicies() {
    const token = secureStorage.getItem('accessToken');
    const result = await fetch('http://host:8680/api/v1/policies', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
    
    return result.data;
}

// WebSocket推送时刷新
wsConnection.on('policy:update', (data) => {
    applyPolicies(data.policies);
});
```

#### 响应数据解析

```javascript
const policies = result.data;

// 按类型分组，同类型取优先级最高的
const policyMap = {};
policies.forEach(policy => {
    if (!policyMap[policy.type] || policy.priority > policyMap[policy.type].priority) {
        policyMap[policy.type] = policy;
    }
});

// 应用策略
if (policyMap.title_bar) {
    applyTitleBarPolicy(policyMap.title_bar.config);
}
if (policyMap.wallpaper) {
    applyWallpaperPolicy(policyMap.wallpaper.config);
}
if (policyMap.shortcut) {
    applyShortcutPolicy(policyMap.shortcut.config);
}
```

#### 缓存策略

| 数据 | 缓存方式 | TTL | 刷新触发 |
|------|---------|-----|---------|
| 策略配置 | localStorage | 5分钟 | WSS推送/登录后 |
| 标题栏图标 | IndexedDB | 永久 | 策略变更时 |
| 壁纸图片 | IndexedDB | 永久 | 策略变更时 |

---

### 1.8 WebSocket连接

#### 调用场景
- **适用页面**: 全局（登录后保持连接）
- **触发条件**: 登录成功后建立连接

#### 连接示例

```javascript
function connectWebSocket(token) {
    const wsUrl = `ws://host:8680/ws?token=${token}`;
    let reconnectAttempts = 0;
    let reconnectDelay = 1000;
    let lastMessageId = 0;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
        reconnectAttempts = 0;
        reconnectDelay = 1000;
        console.log('WebSocket connected');
    };
    
    ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        lastMessageId = message.id;
        
        switch (message.type) {
            case 'policy:update':
                applyPolicies(message.data.policies);
                break;
            case 'notification':
                handleNewNotification(message.data);
                break;
            case 'force_logout':
                handleForceLogout(message.data);
                break;
            case 'update_available':
                handleUpdateAvailable(message.data);
                break;
            case 'heartbeat_ack':
                break;
        }
    };
    
    ws.onclose = () => {
        if (reconnectAttempts < 10) {
            setTimeout(() => {
                reconnectAttempts++;
                reconnectDelay = Math.min(reconnectDelay * 2, 30000);
                connectWebSocket(token);
            }, reconnectDelay);
        } else {
            // 降级为HTTP轮询
            startHttpPolling();
        }
    };
}
```

#### 消息类型

| type | 说明 | 数据结构 |
|------|------|---------|
| policy:update | 策略变更 | `{ policies: [...] }` |
| notification | 新通知 | `{ notification: {...} }` |
| force_logout | 强制下线 | `{ reason: String }` |
| update_available | 更新可用 | `{ version: String, isForce: Boolean }` |
| heartbeat_ack | 心跳响应 | `{}` |

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 连接断开 | 状态栏显示"连接中断"图标 |
| 重连中 | 图标变为旋转状态 |
| 重连成功 | 图标恢复，拉取离线消息 |
| 连续10次失败 | 提示"网络不稳定，已切换为轮询模式" |
| force_logout | 弹窗提示下线原因，3秒后退出到登录页 |

---

## 二、App客户端接口

### 2.1 App登录

#### 调用场景
- **适用页面**: App登录页面
- **触发条件**: 用户输入用户名和密码后点击"登录"

#### 完整调用示例 (Swift)

```swift
// 步骤1：获取加密配置
let configUrl = URL(string: "http://host:8680/api/v1/crypto-config")!
let configData = try await URLSession.shared.data(from: configUrl)
let config = try JSONDecoder().decode(CryptoConfigResponse.self, from: configData.0)

// 步骤2：加密密码
let ciphertext = try AES256CBCEncrypt(
    plaintext: generateRandomPrefix() + password,
    key: Data(base64Encoded: config.data.aesKey)!,
    iv: Data(base64Encoded: config.data.iv)!
)

// 步骤3：发送登录请求
var request = URLRequest(url: URL(string: "http://host:8680/api/v1/app/auth/login")!)
request.httpMethod = "POST"
request.setValue("application/json", forHTTPHeaderField: "Content-Type")
request.httpBody = try JSONEncoder().encode(AppLoginRequest(
    keyId: config.data.keyId,
    ciphertext: ciphertext.base64EncodedString(),
    timestamp: Int(Date().timeIntervalSince1970),
    nonce: generateNonce(),
    deviceId: getDeviceIdentifier(),
    deviceName: UIDevice.current.name,
    platform: "ios",
    osVersion: UIDevice.current.systemVersion,
    clientVersion: Bundle.main.appVersion,
    pushToken: getAPNsToken(),
    pushPlatform: "apns"
))
let loginData = try await URLSession.shared.data(for: request)
```

#### 完整调用示例 (Kotlin)

```kotlin
// 步骤1：获取加密配置
val configResponse = httpClient.get("http://host:8680/api/v1/crypto-config")
val config = configResponse.body<CryptoConfigResponse>()

// 步骤2：加密密码
val ciphertext = AES256CBCEncrypt(
    plaintext = generateRandomPrefix() + password,
    key = Base64.decode(config.data.aesKey, Base64.DEFAULT),
    iv = Base64.decode(config.data.iv, Base64.DEFAULT)
)

// 步骤3：发送登录请求
val loginResponse = httpClient.post("http://host:8680/api/v1/app/auth/login") {
    contentType(ContentType.Application.Json)
    setBody(AppLoginRequest(
        keyId = config.data.keyId,
        ciphertext = Base64.encodeToString(ciphertext, Base64.DEFAULT),
        timestamp = System.currentTimeMillis() / 1000,
        nonce = generateNonce(),
        deviceId = getDeviceId(),
        deviceName = Build.MODEL,
        platform = "android",
        osVersion = Build.VERSION.RELEASE,
        clientVersion = BuildConfig.VERSION_NAME,
        pushToken = getFCMToken(),
        pushPlatform = "fcm"
    ))
}
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 登录中 | 按钮显示Spinner，禁用交互 |
| 登录成功 | 短暂显示成功动画，跳转主页 |
| 登录失败 | 输入框标红，显示错误信息 |
| 生物识别 | 支持Face ID/指纹快速登录（Token缓存） |
| Token刷新 | 后台自动刷新，用户无感知 |

---

### 2.2 App消息列表

#### 调用场景
- **适用页面**: 消息中心页面
- **触发条件**: 用户打开消息中心 / 下拉刷新

#### 完整调用示例

```javascript
// 通用HTTP请求
const result = await fetch('http://host:8680/api/v1/app/messages?page=1&pageSize=20', {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
}).then(r => r.json());
```

#### 响应数据解析

```javascript
const messages = result.data.list;

messages.forEach(msg => {
    // msg.type → 图标和颜色
    // msg.level → 推送优先级
    // msg.content → 富文本（App端使用原生富文本渲染）
    // msg.readAt → 是否已读
});
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 消息列表 | 卡片式布局，未读消息加粗 |
| 下拉刷新 | 原生下拉刷新组件 |
| 加载更多 | 滚动到底部自动加载 |
| 消息详情 | 点击进入详情页，自动标记已读 |
| 推送通知 | 系统通知栏展示，点击跳转对应页面 |

---

### 2.3 App推送设置

#### 调用场景
- **适用页面**: 设置页面
- **触发条件**: 用户修改推送偏好

#### 完整调用示例

```javascript
// 获取设置
const settings = await fetch('http://host:8680/api/v1/app/push/settings', {
    headers: { 'Authorization': `Bearer ${token}` }
}).then(r => r.json());

// 更新设置
await fetch('http://host:8680/api/v1/app/push/settings', {
    method: 'PUT',
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        enablePush: true,
        enableSound: true,
        enableVibration: true,
        quietHoursStart: "22:00",
        quietHoursEnd: "08:00",
        filterTypes: ["system", "security"]
    })
});
```

---

## 三、管理后台接口

### 3.1 管理后台登录

#### 调用场景
- **适用页面**: 管理后台登录页面 (`:8681`)
- **触发条件**: 管理员输入用户名和密码

#### 完整调用示例

```javascript
// 获取加密配置
const config = await fetch('http://host:8681/admin/api/v1/crypto-config')
    .then(r => r.json());

// 加密密码（同桌面客户端）
const ciphertext = encryptPassword(password, config.data.aesKey, config.data.iv);

// 登录
const result = await fetch('http://host:8681/admin/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        keyId: config.data.keyId,
        ciphertext,
        timestamp: Math.floor(Date.now() / 1000),
        nonce: generateNonce()
    })
}).then(r => r.json());
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 登录中 | 按钮loading状态 |
| 登录成功 | 跳转仪表盘页面 |
| 登录失败 | 表单标红+错误提示 |
| 验证码 | 连续5次失败后显示图形验证码 |
| 记住我 | 勾选后7天内免登录（refreshToken） |

---

### 3.2 用户管理页面

#### 调用场景
- **适用页面**: 用户管理列表页
- **触发条件**: 页面加载 / 筛选条件变更

#### 完整调用示例

```javascript
async function fetchUsers(params) {
    const token = localStorage.getItem('adminToken');
    const query = new URLSearchParams({
        page: params.page || 1,
        pageSize: params.pageSize || 20,
        ...(params.orgId && { orgId: params.orgId }),
        ...(params.role && { role: params.role }),
        ...(params.status !== undefined && { status: params.status }),
        ...(params.keyword && { keyword: params.keyword })
    });
    
    return fetch(`http://host:8681/admin/api/v1/users?${query}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json());
}
```

#### 参数详细说明

| 参数 | 组装规则 | 特殊处理 | 常见错误 |
|------|---------|---------|---------|
| orgId | 从组织树选择获取 | 不传则查全部 | 传了无权限的orgId返回403 |
| role | 下拉选择 | 不传则查全部 | - |
| status | 下拉选择(启用/禁用/全部) | 不传则查全部 | - |
| keyword | 输入框实时搜索(防抖300ms) | 前缀匹配 | 特殊字符需URL编码 |

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 加载中 | 表格显示骨架屏 |
| 空列表 | 显示"暂无数据"空状态 |
| 筛选变更 | 重新请求第1页 |
| 创建用户 | 弹窗表单，密码需加密传输 |
| 重置密码 | 弹窗输入新密码，需加密传输 |
| 禁用用户 | 二次确认弹窗"确定禁用该用户？" |
| 批量操作 | 勾选后显示操作栏，上限500条 |

---

### 3.3 通知管理页面

#### 调用场景
- **适用页面**: 通知管理列表页 / 通知编辑页
- **触发条件**: 页面加载 / 创建/编辑通知

#### 创建通知完整示例

```javascript
async function createNotification(formData) {
    const token = localStorage.getItem('adminToken');
    
    // 1. 上传附件（如有）
    const attachmentIds = [];
    if (formData.attachments?.length) {
        for (const file of formData.attachments) {
            const uploadResult = await fetch('http://host:8681/admin/api/v1/files/upload', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: createMultipartBody(file)
            }).then(r => r.json());
            attachmentIds.push(uploadResult.data.id);
        }
    }
    
    // 2. 创建通知
    const result = await fetch('http://host:8681/admin/api/v1/notifications', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            title: formData.title,
            content: formData.content,
            type: formData.type,
            level: formData.level,
            isPinned: formData.isPinned,
            publishAt: formData.publishAt,
            expireAt: formData.expireAt,
            targets: formData.targets,
            attachments: attachmentIds
        })
    }).then(r => r.json());
    
    return result;
}
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 富文本编辑 | 集成Quill/TinyMCE编辑器 |
| 图片粘贴 | 支持Ctrl+V粘贴截图，自动上传 |
| 附件上传 | 拖拽上传区域，显示上传进度 |
| 发布范围 | 树形选择器（组织/用户/用户组） |
| 置顶操作 | 达到3条时提示"是否替换最早置顶" |
| 定时发布 | 日期时间选择器，最小粒度分钟 |
| 发布确认 | 二次确认弹窗，显示目标用户数 |

---

### 3.4 版本管理页面

#### 调用场景
- **适用页面**: 版本管理列表页
- **触发条件**: 上传新版本 / 发布/下架/灰度操作

#### 上传版本完整示例

```javascript
async function uploadVersion(formData) {
    const token = localStorage.getItem('adminToken');
    const form = new FormData();
    form.append('version', formData.version);
    form.append('platform', formData.platform);
    form.append('file', formData.file);
    form.append('changelog', formData.changelog);
    form.append('isForce', formData.isForce);
    form.append('grayscaleMode', formData.grayscaleMode);
    if (formData.grayscaleMode === 'percentage') {
        form.append('grayscalePercentage', formData.grayscalePercentage);
    }
    
    return fetch('http://host:8681/admin/api/v1/versions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: form
    }).then(r => r.json());
}
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 上传中 | 显示上传进度条，支持取消 |
| 文件大小 | 实时显示已选文件大小 |
| SHA256 | 上传完成后服务端自动计算并显示 |
| 发布操作 | 二次确认，显示影响范围 |
| 灰度配置 | 滑块选择百分比/树形选择用户组 |
| 灰度进度 | 进度条显示当前灰度比例 |
| 下架操作 | 二次确认，提示"已下载用户不受影响" |

---

## 四、PaaS平台接口

### 4.1 PaaS管理员修改密码

#### 调用场景
- **适用页面**: PaaS平台头像下拉菜单
- **触发条件**: 管理员点击头像 → "修改密码"

#### 完整调用示例

```javascript
async function changePassword(oldPassword, newPassword) {
    const token = localStorage.getItem('paasToken');
    const config = await fetch('http://host:8081/paas/api/v1/crypto-config')
        .then(r => r.json());
    
    const oldCiphertext = encryptPassword(oldPassword, config.data.aesKey, config.data.iv);
    const newCiphertext = encryptPassword(newPassword, config.data.aesKey, config.data.iv);
    const nonce = generateNonce();
    const timestamp = Math.floor(Date.now() / 1000);
    
    return fetch('http://host:8081/paas/api/v1/auth/change-password', {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            oldPasswordCiphertext: oldCiphertext,
            newPasswordCiphertext: newCiphertext,
            keyId: config.data.keyId,
            timestamp,
            nonce
        })
    }).then(r => r.json());
}
```

#### 参数详细说明

| 参数 | 组装规则 | 特殊处理 | 常见错误 |
|------|---------|---------|---------|
| oldPasswordCiphertext | 旧密码AES加密 | 必须正确加密 | 旧密码错误返回AUTH_001 |
| newPasswordCiphertext | 新密码AES加密 | 需满足复杂度要求 | 复杂度不足返回400 |
| keyId | 从crypto-config获取 | 新旧密码用同一keyId | - |
| nonce | 每次请求独立生成 | 不可复用 | 复用nonce被拒 |

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 修改中 | 按钮loading状态 |
| 修改成功 | 提示"密码修改成功，请重新登录"，跳转登录页 |
| 旧密码错误 | 旧密码输入框标红 |
| 新密码复杂度不足 | 实时显示密码强度指示器 |
| 新密码与历史相同 | 提示"新密码不能与最近5次密码相同" |
| 两次输入不一致 | 确认密码框标红 |

---

### 4.2 租户管理页面

#### 调用场景
- **适用页面**: 租户管理列表页
- **触发条件**: 页面加载 / 创建/编辑租户

#### 创建租户完整示例

```javascript
async function createTenant(formData) {
    const token = localStorage.getItem('paasToken');
    const config = await fetch('http://host:8081/paas/api/v1/crypto-config')
        .then(r => r.json());
    
    const passwordCiphertext = encryptPassword(
        formData.adminPassword, config.data.aesKey, config.data.iv
    );
    
    return fetch('http://host:8081/paas/api/v1/tenants', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: formData.name,
            maxUsers: formData.maxUsers || 100,
            maxDevices: formData.maxDevices || 500,
            maxStorageMb: formData.maxStorageMb || 10240,
            adminUsername: formData.adminUsername,
            adminPasswordCiphertext: passwordCiphertext,
            keyId: config.data.keyId,
            timestamp: Math.floor(Date.now() / 1000),
            nonce: generateNonce()
        })
    }).then(r => r.json());
}
```

#### UI交互建议

| 场景 | 处理方式 |
|------|---------|
| 创建中 | 按钮loading状态 |
| 创建成功 | 提示"租户创建成功"，刷新列表 |
| 配额设置 | 数字输入框，显示默认值 |
| 管理员密码 | 密码输入框+强度指示器 |
| 禁用租户 | 二次确认"禁用后该租户所有用户将无法登录" |
| 删除租户 | 输入租户名称确认删除 |

---

## 五、通用错误处理指南

### 5.1 错误响应解析

```javascript
function handleApiError(response) {
    const { code, message } = response;
    
    // 认证类错误 → 跳转登录页
    if ([401001, 'AUTH_001', 'AUTH_002', 'AUTH_003', 'AUTH_006', 'AUTH_007', 'AUTH_010'].includes(code)) {
        clearAuthData();
        redirectToLogin();
        return;
    }
    
    // 权限类错误 → 提示无权限
    if ([403001, 'AUTH_009', 'VERSION_002'].includes(code)) {
        showErrorMessage('您没有权限执行此操作');
        return;
    }
    
    // 业务类错误 → 显示具体错误信息
    if (['AUTH_005', 'AUTH_008', 'ORG_001', 'ORG_002', 'GROUP_001', 'STORAGE_001'].includes(code)) {
        showErrorMessage(message);
        return;
    }
    
    // 限流类错误 → 等待重试
    if (code === 429001) {
        showRetryMessage('请求过于频繁，请稍后重试');
        return;
    }
    
    // 服务器错误 → 通用错误提示
    showErrorMessage('服务器异常，请稍后重试');
}
```

### 5.2 网络异常处理

| 场景 | 处理方式 |
|------|---------|
| 请求超时 | 5秒超时，自动重试1次 |
| 网络断开 | 显示"网络连接失败"提示 |
| DNS解析失败 | 显示"无法连接到服务器" |
| SSL错误 | 显示"安全连接失败" |
| 服务器维护(503) | 显示"系统维护中，请稍后访问" |

### 5.3 性能优化建议

| 优化项 | 说明 |
|--------|------|
| 请求防抖 | 搜索输入300ms防抖 |
| 列表虚拟滚动 | 大列表使用虚拟滚动 |
| 图片懒加载 | 通知图片懒加载 |
| 接口缓存 | 策略/配置类接口本地缓存 |
| 请求合并 | 批量操作合并为单次请求 |
| 预加载 | 登录后预加载策略和通知 |
| 断点续传 | 大文件下载支持断点续传 |
| WebSocket | 优先使用WSS获取实时数据 |
| 降级轮询 | WSS不可用时降级为HTTP轮询 |

---

## 十三、License 授权管理（PaaS平台）

### 13.1 获取设备机器码

**接口**: `POST /paas/api/v1/license/machine-code`

**调用场景**: 打包工具授权文件生成页面(TEB页)自动获取当前设备机器码

**请求示例**:

```javascript
const res = await fetch('/paas/api/v1/license/machine-code', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
        boardSerial: hardwareInfo.boardSerial,
        cpuId: hardwareInfo.cpuId,
        macAddr: hardwareInfo.macAddr,
        diskSerial: hardwareInfo.diskSerial
    })
});
```

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| machineCode | String | SHA-256 机器码(64位十六进制) |
| hardwareInfo | Object | 原始硬件信息 |

---

### 13.2 上传授权文件

**接口**: `POST /paas/api/v1/license/upload`

**调用场景**: PaaS平台管理员上传 .lic 授权文件

**请求示例**:

```javascript
const formData = new FormData();
formData.append('file', licenseFile);

const res = await fetch('/paas/api/v1/license/upload', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
});
```

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| licenseId | String | 授权标识 |
| machineCode | String | 绑定机器码 |
| contactName | String | 联系人 |
| maxUsers | Integer | 最大用户数 |
| maxDevices | Integer | 最大设备数 |
| validFrom | String | 有效期开始 |
| validTo | String | 有效期结束 |
| modules | Array | 授权功能模块 |
| status | String | 授权状态 |

---

### 13.3 获取当前授权信息

**接口**: `GET /paas/api/v1/license/info`

**调用场景**: PaaS平台仪表盘展示授权概览信息

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| licenseId | String | 授权标识 |
| maxUsers | Integer | 最大用户数 |
| maxDevices | Integer | 最大设备数 |
| allocatedUsers | Integer | 已分配用户数 |
| allocatedDevices | Integer | 已分配设备数 |
| remainingUsers | Integer | 剩余用户数 |
| remainingDevices | Integer | 剩余设备数 |
| usagePercent | Object | 使用率百分比 |
| daysRemaining | Integer | 剩余天数 |
| modules | Array | 授权功能模块 |
| status | String | 授权状态 |

---

### 13.4 授权额度分配

**接口**: `POST /paas/api/v1/license/allocations`

**调用场景**: PaaS平台管理员向租户分配授权额度

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| orgId | Long | 是 | 租户组织ID |
| allocatedUsers | Integer | 是 | 分配用户数 |
| allocatedDevices | Integer | 是 | 分配设备数 |
| allocatedModules | Array | 是 | 分配功能模块列表 |
| validTo | String | 是 | 有效期截止(yyyy-MM-dd) |

---

### 13.5 更新授权额度分配

**接口**: `PUT /paas/api/v1/license/allocations/:id`

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| allocatedUsers | Integer | 否 | 新分配用户数 |
| allocatedDevices | Integer | 否 | 新分配设备数 |
| allocatedModules | Array | 否 | 新分配功能模块列表 |

---

### 13.6 获取授权分配列表

**接口**: `GET /paas/api/v1/license/allocations`

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |
| status | String | 否 | 分配状态筛选 |

---

### 13.7 撤销授权

**接口**: `POST /paas/api/v1/license/revoke`

**调用场景**: 管理员撤销授权，触发全平台强制下线

**WebSocket 推送消息**:

```json
{
    "type": "license_revoked",
    "data": {
        "reason": "授权已撤销",
        "logoutAt": "2026-05-28T15:00:00"
    }
}
```

**客户端处理**:
1. 收到 `license_revoked` 消息后清除本地 Token
2. 弹出提示"授权已撤销，请联系管理员"
3. 跳转至登录页

---

### 13.8 授权变更历史

**接口**: `GET /paas/api/v1/license/change-log`

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |
| changeType | String | 否 | 变更类型筛选 |

---

## 十四、用户批量导入（管理后台）

### 14.1 下载导入模板

**接口**: `GET /admin/api/users/import/template`

**调用场景**: 用户管理页面点击"下载模板"按钮

**请求示例**:

```javascript
const res = await fetch('/admin/api/users/import/template', {
    headers: { 'Authorization': `Bearer ${token}` }
});
const blob = await res.blob();
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = '用户导入模板.xlsx';
a.click();
```

**响应**: Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

---

### 14.2 上传导入文件

**接口**: `POST /admin/api/users/import`

**调用场景**: 用户管理页面导入对话框上传Excel文件

**请求示例**:

```javascript
const formData = new FormData();
formData.append('file', excelFile);
formData.append('forceImport', 'false');

const res = await fetch('/admin/api/users/import', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
});
```

**响应数据（同步模式 ≤100条）**:

| 字段 | 类型 | 说明 |
|------|------|------|
| taskId | String | null（同步模式） |
| mode | String | "sync" |
| totalRows | Integer | 总行数 |
| successCount | Integer | 成功数 |
| failCount | Integer | 失败数 |
| skipCount | Integer | 跳过数 |
| errors | Array | 错误详情列表 |
| errorReportUrl | String | 错误报告下载地址 |

**响应数据（异步模式 >100条）**:

| 字段 | 类型 | 说明 |
|------|------|------|
| taskId | String | 任务ID |
| mode | String | "async" |
| status | String | 当前状态 |
| progressUrl | String | 进度查询地址 |

---

### 14.3 查询导入进度

**接口**: `GET /admin/api/users/import/:taskId/progress`

**调用场景**: 异步导入时轮询查询进度（建议2秒间隔）

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| taskId | String | 任务ID |
| status | String | 任务状态 |
| totalRows | Integer | 总行数 |
| successCount | Integer | 成功数 |
| failCount | Integer | 失败数 |
| skipCount | Integer | 跳过数 |
| progress | Integer | 进度百分比(0-100) |
| estimatedTimeRemaining | Integer | 预计剩余秒数 |

**轮询示例**:

```javascript
async function pollImportProgress(taskId) {
    const poll = async () => {
        const res = await fetch(`/admin/api/users/import/${taskId}/progress`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const { data } = await res.json();
        updateProgressBar(data.progress);
        if (data.status === 'completed' || data.status === 'failed') {
            showImportResult(data);
            return;
        }
        setTimeout(poll, 2000);
    };
    await poll();
}
```

---

### 14.4 下载错误报告

**接口**: `GET /admin/api/users/import/:taskId/errors`

**调用场景**: 导入完成后点击"下载错误报告"按钮

**响应**: Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

---

### 14.5 导入历史列表

**接口**: `GET /admin/api/users/import/history`

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |
| status | String | 否 | 任务状态筛选 |

---

## 十五、管理端日志中心（管理后台/PaaS平台）

### 15.1 登录日志查询

**接口**: `GET /admin/api/logs/login`

**调用场景**: 管理后台日志中心页面加载登录日志列表

**请求示例**:

```javascript
const params = new URLSearchParams({
    startTime: '2026-05-01 00:00:00',
    endTime: '2026-05-28 23:59:59',
    userType: '',
    loginResult: '',
    keyword: '',
    page: '1',
    pageSize: '20'
});

const res = await fetch(`/admin/api/logs/login?${params}`, {
    headers: { 'Authorization': `Bearer ${token}` }
});
```

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| total | Integer | 总记录数 |
| page | Integer | 当前页码 |
| list | Array | 日志记录列表 |
| list[].username | String | 用户名 |
| list[].userType | String | 用户类型 |
| list[].deviceName | String | 设备名称 |
| list[].loginTime | String | 登录时间 |
| list[].ipAddress | String | IP地址 |
| list[].clientVersion | String | 客户端版本 |
| list[].loginResult | String | 登录结果 |

---

### 15.2 登录日志统计

**接口**: `GET /admin/api/logs/login/stats`

**调用场景**: 管理后台日志中心顶部统计面板

---

### 15.3 操作日志查询

**接口**: `GET /admin/api/logs/operations`

**调用场景**: 管理后台操作日志列表

---

### 15.4 操作日志统计

**接口**: `GET /admin/api/logs/operations/stats`

---

### 15.5 日志导出

**接口**: `POST /admin/api/logs/export`

**调用场景**: 点击"导出"按钮下载 Excel 格式日志

**请求示例**:

```javascript
const res = await fetch('/admin/api/logs/export', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
        logType: 'operation',
        startTime: '2026-05-01 00:00:00',
        endTime: '2026-05-28 23:59:59',
        filters: { module: '', action: '', result: '' }
    })
});
const blob = await res.blob();
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `日志导出_${new Date().toISOString().slice(0,10)}.xlsx`;
a.click();
```

---

*文档版本: 1.2.0 | 编写日期: 2026-05-28*
