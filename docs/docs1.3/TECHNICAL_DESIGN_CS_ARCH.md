# AutoWin Studio v1.3 客户端-服务端架构技术设计文档

> 版本: 1.1 | 日期: 2026-06-01 | 状态: ✅ 已实现

---

## 1. 文档概述

本文档为 PRD v1.3 中"4.12 客户端-服务端架构重构 (CS-ARCH)"的配套技术设计文档，包含数据库表结构设计、API 接口定义、客户端与服务端数据交互流程等实现细节。

### 1.1 术语约定

| 术语 | 说明 |
|------|------|
| C/S | Client-Server，客户端-服务端架构 |
| JWT | JSON Web Token，无状态认证令牌 |
| WSS | WebSocket Secure，加密 WebSocket 连接 |
| RBAC | Role-Based Access Control，基于角色的访问控制 |
| HWID | Hardware ID，设备硬件唯一标识 |
| IV | Initialization Vector，初始化向量，固定值 `zhaojunjie` |
| KDF | Key Derivation Function，密钥派生函数 |
| CBC | Cipher Block Chaining，密码分组链接模式 |
| MD5 | Message-Digest Algorithm 5，密码哈希存储算法 |

### 1.2 技术选型

| 层级 | 技术 | 说明 |
|------|------|------|
| 客户端 | Electron + Vue 3 | 桌面端技术栈 |
| App 客户端 | iOS (Swift) / Android (Kotlin) | 移动端 |
| 服务端 | Java 17 + Spring Boot 3.x | 管理底层业务 |
| API 网关 | Spring Cloud Gateway | 路由/限流/认证/加密 |
| 数据库 | MySQL 8.0 | 主数据存储 |
| 缓存 | Redis 7.x | 会话/策略缓存/设备在线状态 |
| 消息队列 | RabbitMQ 3.x | 异步消息/推送/事件驱动 |
| 对象存储 | MinIO | 文件存储（图标/附件等） |
| 反向代理 | Nginx | 负载均衡/SSL终止/静态资源 |
| 认证 | JWT (HS256) | 无状态令牌 + Refresh Token |
| 加密传输 | AES-256-CBC + IV=`zhaojunjie` | 密码/敏感数据传输加密 |
| 密码存储 | MD5 | 数据库密码哈希存储 |
| 实时通信 | WebSocket (Spring WebSocket) | 策略推送/心跳/强制下线 |
| 部署 | Docker + Docker Compose | 容器化部署 |

---

## 2. 数据库表结构设计

### 2.1 ER 关系图

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────────┐
│  sys_admins  │       │   organizations  │       │   org_quotas     │
│  (系统管理员) │──┐    │   (组织/租户)     │──1:1──│   (组织配额)     │
└──────┬───────┘  │    └────────┬─────────┘       └──────────────────┘
       │          │             │
       │          └──org_id─────┘
       │
       │ 1:N
       ▼
┌──────────────┐       ┌──────────────────┐       ┌──────────────────┐
│   users      │──N:M──│  user_policies   │──N:1──│   policies       │
│  (用户)      │       │  (用户-策略关联)  │       │  (策略)          │
└──────┬───────┘       └──────────────────┘       └────────┬─────────┘
       │                                                    │
       │ 1:N                                                │ 1:N
       ▼                                                    ▼
┌──────────────┐                                    ┌──────────────────┐
│user_devices  │                                    │policy_features   │
│(用户设备)    │                                    │(策略-功能关联)   │
└──────────────┘                                    └──────────────────┘
       │
       │ 1:N
       ▼
┌──────────────┐       ┌──────────────────┐
│device_sessions│      │  audit_logs      │
│(设备会话)    │       │  (审计日志)       │
└──────────────┘       └──────────────────┘
```

### 2.2 表结构定义

#### 2.2.1 organizations (组织/租户表)

```sql
CREATE TABLE organizations (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tenant_id       VARCHAR(32)   NOT NULL UNIQUE COMMENT '租户标识，客户端登录时使用',
    name            VARCHAR(128)  NOT NULL COMMENT '组织名称',
    description     VARCHAR(512)  DEFAULT NULL,
    status          TINYINT       NOT NULL DEFAULT 1 COMMENT '1=启用 0=禁用',
    max_users       INT UNSIGNED  NOT NULL DEFAULT 100 COMMENT '最大用户数',
    max_devices_per_user TINYINT  NOT NULL DEFAULT 3 COMMENT '每用户最大设备数',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2.2.2 sys_admins (系统管理员表)

```sql
CREATE TABLE sys_admins (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username        VARCHAR(64)   NOT NULL UNIQUE,
    password_hash   VARCHAR(32)   NOT NULL COMMENT 'MD5 hash',
    role            ENUM('super_admin', 'admin') NOT NULL DEFAULT 'admin',
    email           VARCHAR(255)  NOT NULL,
    phone           VARCHAR(20)   DEFAULT NULL,
    org_id          BIGINT UNSIGNED DEFAULT NULL COMMENT 'admin 所属组织，super_admin 为 NULL',
    status          TINYINT       NOT NULL DEFAULT 1 COMMENT '1=启用 0=禁用',
    last_login_at   DATETIME      DEFAULT NULL,
    last_login_ip   VARCHAR(45)   DEFAULT NULL,
    login_attempts  TINYINT       NOT NULL DEFAULT 0,
    locked_until    DATETIME      DEFAULT NULL,
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_org_id (org_id),
    INDEX idx_status (status),
    CONSTRAINT fk_admin_org FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2.2.3 users (用户表)

```sql
CREATE TABLE users (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    org_id          BIGINT UNSIGNED NOT NULL COMMENT '所属组织',
    username        VARCHAR(64)   NOT NULL COMMENT '组织内唯一',
    password_hash   VARCHAR(32)   NOT NULL COMMENT 'MD5 hash',
    display_name    VARCHAR(128)  DEFAULT NULL,
    email           VARCHAR(255)  DEFAULT NULL,
    phone           VARCHAR(20)   DEFAULT NULL,
    role            ENUM('admin', 'operator', 'viewer') NOT NULL DEFAULT 'operator',
    status          TINYINT       NOT NULL DEFAULT 1 COMMENT '1=启用 0=禁用',
    max_devices     TINYINT       DEFAULT NULL COMMENT '覆盖组织默认值，NULL=使用组织配置',
    last_login_at   DATETIME      DEFAULT NULL,
    last_login_ip   VARCHAR(45)   DEFAULT NULL,
    login_attempts  TINYINT       NOT NULL DEFAULT 0,
    locked_until    DATETIME      DEFAULT NULL,
    must_change_pwd TINYINT       NOT NULL DEFAULT 0 COMMENT '1=下次登录强制改密',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_org_username (org_id, username),
    INDEX idx_org_id (org_id),
    INDEX idx_status (status),
    INDEX idx_email (email),
    CONSTRAINT fk_user_org FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2.2.4 policies (策略表)

```sql
CREATE TABLE policies (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    org_id          BIGINT UNSIGNED NOT NULL COMMENT '所属组织',
    name            VARCHAR(128)  NOT NULL COMMENT '策略名称',
    description     VARCHAR(512)  DEFAULT NULL,
    version         INT UNSIGNED  NOT NULL DEFAULT 1 COMMENT '策略版本号，每次修改自增',
    keep_alive      TINYINT       NOT NULL DEFAULT 1 COMMENT '1=启用长连接 0=不启用',
    heartbeat_interval INT UNSIGNED NOT NULL DEFAULT 30 COMMENT '心跳间隔(秒)',
    max_offline_minutes INT UNSIGNED NOT NULL DEFAULT 60 COMMENT '最大离线时间(分钟)',
    policy_refresh_interval INT UNSIGNED NOT NULL DEFAULT 300 COMMENT '策略刷新间隔(秒)',
    status          TINYINT       NOT NULL DEFAULT 1 COMMENT '1=启用 0=禁用',
    created_by      BIGINT UNSIGNED DEFAULT NULL COMMENT '创建者 admin id',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_org_policy_name (org_id, name),
    INDEX idx_org_id (org_id),
    INDEX idx_status (status),
    CONSTRAINT fk_policy_org FOREIGN KEY (org_id) REFERENCES organizations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2.2.5 policy_features (策略-功能关联表)

```sql
CREATE TABLE policy_features (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    policy_id       BIGINT UNSIGNED NOT NULL,
    feature_id      VARCHAR(64)   NOT NULL COMMENT '功能标识，如 nettools.ping',
    feature_name    VARCHAR(128)  NOT NULL COMMENT '功能显示名称',
    enabled         TINYINT       NOT NULL DEFAULT 1 COMMENT '1=启用 0=禁用',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_policy_feature (policy_id, feature_id),
    INDEX idx_policy_id (policy_id),
    CONSTRAINT fk_pf_policy FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2.2.6 user_policies (用户-策略关联表)

```sql
CREATE TABLE user_policies (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    policy_id       BIGINT UNSIGNED NOT NULL,
    assigned_by     BIGINT UNSIGNED DEFAULT NULL COMMENT '分配者 admin id',
    assigned_at     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_policy (user_id, policy_id),
    INDEX idx_user_id (user_id),
    INDEX idx_policy_id (policy_id),
    CONSTRAINT fk_up_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_up_policy FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2.2.7 user_devices (用户设备表)

```sql
CREATE TABLE user_devices (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    device_id       VARCHAR(128)  NOT NULL COMMENT '设备硬件指纹(HWID)',
    device_name     VARCHAR(128)  DEFAULT NULL COMMENT '设备名称',
    os_info         VARCHAR(255)  DEFAULT NULL COMMENT '操作系统信息',
    client_version  VARCHAR(32)   DEFAULT NULL COMMENT '客户端版本',
    last_ip         VARCHAR(45)   DEFAULT NULL COMMENT '最后登录IP',
    last_heartbeat  DATETIME      DEFAULT NULL COMMENT '最后心跳时间',
    is_online       TINYINT       NOT NULL DEFAULT 0 COMMENT '1=在线 0=离线',
    first_login_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_device (user_id, device_id),
    INDEX idx_user_id (user_id),
    INDEX idx_is_online (is_online),
    CONSTRAINT fk_device_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2.2.8 audit_logs (审计日志表)

```sql
CREATE TABLE audit_logs (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    org_id          BIGINT UNSIGNED DEFAULT NULL,
    user_id         BIGINT UNSIGNED DEFAULT NULL,
    username        VARCHAR(64)   DEFAULT NULL,
    action          VARCHAR(64)   NOT NULL COMMENT '操作类型：LOGIN/LOGOUT/POLICY_UPDATE/KICK/etc',
    resource_type   VARCHAR(64)   DEFAULT NULL COMMENT '资源类型：user/policy/device/etc',
    resource_id     VARCHAR(128)  DEFAULT NULL COMMENT '资源ID',
    detail          JSON          DEFAULT NULL COMMENT '操作详情',
    ip_address      VARCHAR(45)   DEFAULT NULL,
    user_agent      VARCHAR(512)  DEFAULT NULL,
    status          TINYINT       NOT NULL DEFAULT 1 COMMENT '1=成功 0=失败',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_org_id (org_id),
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at),
    INDEX idx_org_action (org_id, action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2.3 初始数据

```sql
-- 默认组织
INSERT INTO organizations (tenant_id, name, description, max_users, max_devices_per_user)
VALUES ('default', '默认组织', '系统默认组织', 100, 3);

-- 超级管理员 (密码: Admin@2026)
INSERT INTO sys_admins (username, password_hash, role, email, org_id)
VALUES ('superadmin', 'e10adc3949ba59abbe56e057f20f883e', 'super_admin', 'admin@autowin.local', NULL);

-- 默认管理员 (密码: Admin@2026)
INSERT INTO sys_admins (username, password_hash, role, email, org_id)
VALUES ('admin', 'e10adc3949ba59abbe56e057f20f883e', 'admin', 'admin@default.org', 1);

-- 功能清单
INSERT INTO policy_features (policy_id, feature_id, feature_name, enabled) VALUES
-- NetTools
(1, 'nettools.ping', 'Ping 工具', 1),
(1, 'nettools.traceroute', 'Traceroute', 1),
(1, 'nettools.dns', 'DNS 查询', 1),
(1, 'nettools.whois', 'WHOIS 查询', 1),
(1, 'nettools.portscan', '端口扫描', 1),
(1, 'nettools.speedtest', '速度测试', 1),
-- TestTools
(1, 'testtools.password', '密码生成器', 1),
(1, 'testtools.base64', 'Base64 编解码', 1),
(1, 'testtools.timestamp', '时间戳转换', 1),
(1, 'testtools.url', 'URL 编解码', 1),
-- Monitor
(1, 'monitor.dashboard', '监控仪表盘', 1),
(1, 'monitor.alert', '告警管理', 1),
-- System
(1, 'system.logs', '日志中心', 1),
(1, 'system.routes', '路由管理', 1);
```

---

## 3. API 接口定义

### 3.1 接口总览

| 模块 | 前缀 | 说明 |
|------|------|------|
| 认证 | `/api/auth` | 客户端登录/登出/Token 刷新 |
| 策略 | `/api/policy` | 客户端获取当前策略 |
| 心跳 | `/api/heartbeat` | 客户端心跳上报 |
| 管理认证 | `/admin/api/auth` | 管理后台登录 |
| 策略管理 | `/admin/api/policies` | 策略 CRUD |
| 用户管理 | `/admin/api/users` | 用户 CRUD + 策略分配 |
| 设备管理 | `/admin/api/devices` | 设备查看/强制下线 |
| 客户端管理 | `/admin/api/clients` | 在线客户端列表 |
| 组织管理 | `/admin/api/organizations` | 组织 CRUD |

### 3.2 认证接口

#### POST /api/auth/client-login

客户端登录认证。

**请求**：

```json
{
  "username": "lisi",
  "password": "AES256_encrypted_password",
  "tenantId": "default",
  "deviceId": "hwid-abc123def456",
  "deviceName": "DESKTOP-LI4",
  "osInfo": "Windows 11 Pro 23H2",
  "clientVersion": "1.3.0",
  "timestamp": 1716864000,
  "nonce": "a1b2c3d4"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | ✅ | 用户名，最大 64 字符 |
| password | string | ✅ | AES-256-CBC 加密后的密码 |
| tenantId | string | ✅ | 租户标识 |
| deviceId | string | ✅ | 设备硬件指纹 |
| deviceName | string | ❌ | 设备名称 |
| osInfo | string | ❌ | 操作系统信息 |
| clientVersion | string | ❌ | 客户端版本号 |
| timestamp | number | ✅ | 请求时间戳，防重放 |
| nonce | string | ✅ | 随机字符串，防重放 |

**响应（成功）**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g...",
    "tokenExpiresIn": 7200,
    "userInfo": {
      "userId": 1001,
      "username": "lisi",
      "displayName": "李四",
      "role": "operator",
      "orgId": 1,
      "orgName": "运维部",
      "email": "lisi@corp.com"
    },
    "policy": {
      "hasPolicy": true,
      "policyId": "policy-001",
      "policyName": "网络运维标准版",
      "version": 3,
      "features": [
        {"id": "nettools.ping", "name": "Ping 工具", "enabled": true},
        {"id": "nettools.traceroute", "name": "Traceroute", "enabled": true},
        {"id": "nettools.dns", "name": "DNS 查询", "enabled": true},
        {"id": "nettools.whois", "name": "WHOIS 查询", "enabled": false},
        {"id": "nettools.portscan", "name": "端口扫描", "enabled": true},
        {"id": "testtools.password", "name": "密码生成器", "enabled": true},
        {"id": "monitor.dashboard", "name": "监控仪表盘", "enabled": true},
        {"id": "system.logs", "name": "日志中心", "enabled": true}
      ],
      "settings": {
        "keepAlive": true,
        "heartbeatInterval": 30,
        "maxOfflineMinutes": 60,
        "policyRefreshInterval": 300
      }
    },
    "serverTime": "2026-05-28T10:00:00+08:00"
  }
}
```

**响应（无策略）**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g...",
    "tokenExpiresIn": 7200,
    "userInfo": { "..." : "..." },
    "policy": {
      "hasPolicy": false,
      "features": [],
      "settings": {
        "keepAlive": false,
        "heartbeatInterval": 0,
        "maxOfflineMinutes": 0,
        "policyRefreshInterval": 300
      }
    },
    "serverTime": "2026-05-28T10:00:00+08:00"
  }
}
```

**错误响应**：

```json
{
  "code": "AUTH_001",
  "message": "用户名或密码错误",
  "data": null
}
```

#### POST /api/auth/refresh

刷新 Token。

**请求**：

```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g..."
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...new...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g...new...",
    "tokenExpiresIn": 7200
  }
}
```

#### POST /api/auth/logout

客户端登出。

**请求头**：`Authorization: Bearer <token>`

**请求**：

```json
{
  "deviceId": "hwid-abc123def456"
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

### 3.3 策略接口

#### GET /api/policy/current

获取当前用户的策略（客户端定时拉取）。

**请求头**：`Authorization: Bearer <token>`

**查询参数**：

| 参数 | 类型 | 说明 |
|------|------|------|
| version | number | 客户端当前策略版本，服务端版本相同时返回 304 |

**响应（有更新）**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "policyId": "policy-001",
    "policyName": "网络运维标准版",
    "version": 4,
    "features": [
      {"id": "nettools.ping", "name": "Ping 工具", "enabled": true}
    ],
    "settings": {
      "keepAlive": true,
      "heartbeatInterval": 30,
      "maxOfflineMinutes": 60,
      "policyRefreshInterval": 300
    },
    "updatedAt": "2026-05-28T10:30:00+08:00"
  }
}
```

**响应（无更新）**：

```json
{
  "code": 0,
  "message": "not_modified",
  "data": null
}
```

### 3.4 心跳接口

#### POST /api/heartbeat

客户端心跳上报（WebSocket 不可用时的降级方案）。

**请求头**：`Authorization: Bearer <token>`

**请求**：

```json
{
  "deviceId": "hwid-abc123def456",
  "clientVersion": "1.3.0",
  "policyVersion": 3
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "serverTime": "2026-05-28T10:00:30+08:00",
    "policyChanged": false,
    "forceLogout": false
  }
}
```

| 响应字段 | 说明 |
|---------|------|
| policyChanged | 策略是否变更，客户端需拉取新策略 |
| forceLogout | 是否被强制下线 |

### 3.5 管理后台接口

#### POST /admin/api/auth/login

管理后台登录。

**请求**：

```json
{
  "username": "superadmin",
  "password": "Admin@2026"
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "adminInfo": {
      "id": 1,
      "username": "superadmin",
      "role": "super_admin",
      "email": "admin@autowin.local"
    }
  }
}
```

#### GET /admin/api/policies

策略列表（分页）。

**查询参数**：

| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码，默认 1 |
| pageSize | number | 每页条数，默认 20 |
| orgId | number | 按组织筛选 |
| keyword | string | 搜索策略名称 |

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 15,
    "page": 1,
    "pageSize": 20,
    "items": [
      {
        "id": 1,
        "name": "网络运维标准版",
        "description": "适用于网络运维人员",
        "orgId": 1,
        "orgName": "运维部",
        "version": 3,
        "featureCount": 8,
        "userCount": 12,
        "status": 1,
        "createdAt": "2026-05-01T10:00:00",
        "updatedAt": "2026-05-28T10:30:00"
      }
    ]
  }
}
```

#### POST /admin/api/policies

创建策略。

**请求**：

```json
{
  "orgId": 1,
  "name": "网络运维标准版",
  "description": "适用于网络运维人员",
  "keepAlive": true,
  "heartbeatInterval": 30,
  "maxOfflineMinutes": 60,
  "policyRefreshInterval": 300,
  "features": [
    {"id": "nettools.ping", "name": "Ping 工具", "enabled": true},
    {"id": "nettools.traceroute", "name": "Traceroute", "enabled": true},
    {"id": "nettools.dns", "name": "DNS 查询", "enabled": true},
    {"id": "nettools.whois", "name": "WHOIS 查询", "enabled": false}
  ]
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 2,
    "version": 1
  }
}
```

#### PUT /admin/api/policies/:id

更新策略（版本号自增）。

**请求**：同创建，增加 `version` 字段用于乐观锁。

```json
{
  "version": 3,
  "name": "网络运维标准版",
  "description": "适用于网络运维人员",
  "keepAlive": true,
  "heartbeatInterval": 30,
  "features": [
    {"id": "nettools.ping", "name": "Ping 工具", "enabled": true},
    {"id": "nettools.whois", "name": "WHOIS 查询", "enabled": true}
  ]
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 2,
    "version": 4
  }
}
```

#### DELETE /admin/api/policies/:id

删除策略（检查是否有关联用户）。

**响应（成功）**：

```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

**响应（有关联用户）**：

```json
{
  "code": "POLICY_002",
  "message": "该策略下有 12 个关联用户，请先取消分配",
  "data": { "userCount": 12 }
}
```

#### POST /admin/api/policies/:id/users

批量分配策略给用户。

**请求**：

```json
{
  "userIds": [1001, 1002, 1003]
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": { "assignedCount": 3 }
}
```

#### DELETE /admin/api/policies/:id/users

批量取消策略分配。

**请求**：

```json
{
  "userIds": [1001, 1002]
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": { "removedCount": 2 }
}
```

#### GET /admin/api/users/:id/devices

查看用户设备列表。

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "maxDevices": 3,
    "onlineCount": 2,
    "devices": [
      {
        "id": 1,
        "deviceId": "hwid-abc123",
        "deviceName": "DESKTOP-LI4",
        "osInfo": "Windows 11 Pro 23H2",
        "clientVersion": "1.3.0",
        "lastIp": "192.168.1.50",
        "isOnline": true,
        "lastHeartbeat": "2026-05-28T10:00:20",
        "firstLoginAt": "2026-05-20T09:00:00",
        "lastLoginAt": "2026-05-28T09:00:00"
      }
    ]
  }
}
```

#### POST /admin/api/devices/:id/kick

强制下线设备。

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

#### PUT /admin/api/users/:id/max-devices

设置用户最大设备数。

**请求**：

```json
{
  "maxDevices": 5
}
```

#### GET /admin/api/clients/online

在线客户端列表。

**查询参数**：

| 参数 | 类型 | 说明 |
|------|------|------|
| page | number | 页码 |
| pageSize | number | 每页条数 |
| orgId | number | 按组织筛选 |
| keyword | string | 搜索用户名/设备名 |

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "total": 42,
    "page": 1,
    "pageSize": 20,
    "items": [
      {
        "userId": 1001,
        "username": "lisi",
        "displayName": "李四",
        "orgName": "运维部",
        "deviceId": "hwid-abc123",
        "deviceName": "DESKTOP-LI4",
        "osInfo": "Windows 11 Pro 23H2",
        "clientVersion": "1.3.0",
        "ip": "192.168.1.50",
        "loginAt": "2026-05-28T09:00:00",
        "lastHeartbeat": "2026-05-28T10:00:20"
      }
    ]
  }
}
```

### 3.6 错误码体系

| 错误码 | HTTP | 模块 | 说明 |
|--------|------|------|------|
| `AUTH_001` | 401 | 认证 | 用户名或密码错误 |
| `AUTH_002` | 403 | 认证 | 账户已被禁用 |
| `AUTH_003` | 403 | 认证 | 账户已被锁定 |
| `AUTH_004` | 403 | 认证 | 租户不存在或已禁用 |
| `AUTH_005` | 403 | 认证 | 超出最大登录设备数 |
| `AUTH_006` | 401 | 认证 | Token 已过期 |
| `AUTH_007` | 401 | 认证 | Refresh Token 已过期 |
| `AUTH_008` | 401 | 认证 | 无效的 Token |
| `POLICY_001` | 404 | 策略 | 策略不存在 |
| `POLICY_002` | 409 | 策略 | 策略存在关联用户，无法删除 |
| `POLICY_003` | 409 | 策略 | 策略版本冲突（乐观锁） |
| `CLIENT_001` | 400 | 客户端 | 客户端版本过低 |
| `CLIENT_002` | 400 | 客户端 | 设备指纹无效 |
| `SERVER_001` | 500 | 服务器 | 内部错误 |
| `SERVER_002` | 503 | 服务器 | 维护中 |
| `RATE_001` | 429 | 限流 | 请求过于频繁 |
| `PERM_001` | 403 | 权限 | 无操作权限 |

---

## 4. 数据交互流程

### 4.1 客户端登录完整流程

```
┌──────────┐                          ┌──────────┐                    ┌──────────┐
│  客户端   │                          │  服务端   │                    │  数据库   │
└─────┬────┘                          └─────┬────┘                    └─────┬────┘
      │                                     │                               │
      │  1. 用户输入用户名/密码               │                               │
      │  2. 选择服务器配置                    │                               │
      │  3. 生成设备指纹(HWID)               │                               │
      │                                     │                               │
      │  4. POST /api/auth/client-login      │                               │
      │  {username, password(AES),           │                               │
      │   tenantId, deviceId, ...}           │                               │
      │ ──────────────────────────────────→  │                               │
      │                                     │  5. 解密密码                    │
      │                                     │  6. 查询租户                    │
      │                                     │ ─────────────────────────────→  │
      │                                     │ ←─────────────────────────────  │
      │                                     │  7. 查询用户+验证密码            │
      │                                     │ ─────────────────────────────→  │
      │                                     │ ←─────────────────────────────  │
      │                                     │  8. 检查账户状态(禁用/锁定)      │
      │                                     │  9. 检查并发设备数               │
      │                                     │ ─────────────────────────────→  │
      │                                     │ ←─────────────────────────────  │
      │                                     │  10. 生成 JWT + Refresh Token   │
      │                                     │  11. 注册设备/更新心跳           │
      │                                     │ ─────────────────────────────→  │
      │                                     │  12. 查询用户策略                │
      │                                     │ ─────────────────────────────→  │
      │                                     │ ←─────────────────────────────  │
      │                                     │  13. 记录审计日志                │
      │                                     │ ─────────────────────────────→  │
      │                                     │                               │
      │  14. 返回 {token, policy, ...}       │                               │
      │ ←──────────────────────────────────  │                               │
      │                                     │                               │
      │  15. AES-256 加密存储 Token          │                               │
      │  16. 解析策略，动态渲染菜单           │                               │
      │  17. 建立 WebSocket (如策略要求)      │                               │
      │ ──────────────────────────────────→  │                               │
      │                                     │                               │
```

### 4.2 策略变更实时推送流程

```
┌──────────┐         ┌──────────┐         ┌──────────┐         ┌──────────┐
│  管理后台  │         │  服务端   │         │  数据库   │         │  客户端   │
└─────┬────┘         └─────┬────┘         └─────┬────┘         └─────┬────┘
      │                    │                    │                    │
      │ 1. PUT /admin/api/ │                    │                    │
      │    policies/:id    │                    │                    │
      │ ─────────────────→ │                    │                    │
      │                    │ 2. 更新策略(version++)                    │
      │                    │ ─────────────────→ │                    │
      │                    │ ←───────────────── │                    │
      │                    │ 3. 查询关联用户     │                    │
      │                    │ ─────────────────→ │                    │
      │                    │ ←───────────────── │                    │
      │                    │ 4. 记录审计日志     │                    │
      │                    │ ─────────────────→ │                    │
      │                    │                    │                    │
      │  5. 返回成功        │                    │                    │
      │ ←───────────────── │                    │                    │
      │                    │                    │                    │
      │                    │ 6. 遍历关联在线用户  │                    │
      │                    │ 7. WebSocket 推送   │                    │
      │                    │    policy.update    │                    │
      │                    │ ──────────────────────────────────────→ │
      │                    │                    │                    │
      │                    │                    │  8. 客户端接收推送   │
      │                    │                    │  9. 比对版本号      │
      │                    │                    │  10. 重新渲染菜单   │
      │                    │                    │                    │
```

### 4.3 强制下线流程

```
┌──────────┐         ┌──────────┐         ┌──────────┐         ┌──────────┐
│  管理后台  │         │  服务端   │         │  数据库   │         │  客户端   │
└─────┬────┘         └─────┬────┘         └─────┬────┘         └─────┬────┘
      │                    │                    │                    │
      │ 1. POST /admin/api/│                    │                    │
      │    devices/:id/kick│                    │                    │
      │ ─────────────────→ │                    │                    │
      │                    │ 2. 查找设备 WebSocket                    │
      │                    │ 3. 标记设备离线      │                    │
      │                    │ ─────────────────→ │                    │
      │                    │ 4. 记录审计日志     │                    │
      │                    │ ─────────────────→ │                    │
      │                    │                    │                    │
      │                    │ 5. WebSocket 推送   │                    │
      │                    │    force.logout     │                    │
      │                    │ ──────────────────────────────────────→ │
      │                    │                    │                    │
      │                    │                    │  6. 清除本地 Token  │
      │                    │                    │  7. 断开 WebSocket  │
      │                    │                    │  8. 返回登录界面    │
      │                    │                    │                    │
      │  9. 返回成功        │                    │                    │
      │ ←───────────────── │                    │                    │
      │                    │                    │                    │
```

### 4.4 Token 刷新流程

```
┌──────────┐                          ┌──────────┐
│  客户端   │                          │  服务端   │
└─────┬────┘                          └─────┬────┘
      │                                     │
      │  1. API 请求返回 401 (AUTH_006)      │
      │                                     │
      │  2. POST /api/auth/refresh           │
      │  {refreshToken}                      │
      │ ──────────────────────────────────→  │
      │                                     │  3. 验证 Refresh Token
      │                                     │  4. 生成新 Token + 新 Refresh Token
      │  5. 返回新 Token                      │
      │ ←──────────────────────────────────  │
      │                                     │
      │  6. 更新本地存储的 Token              │
      │  7. 重试原请求                        │
      │                                     │
      │  ─── 如果 Refresh Token 也过期 ────  │
      │                                     │
      │  POST /api/auth/refresh              │
      │ ──────────────────────────────────→  │
      │                                     │
      │  返回 AUTH_007                        │
      │ ←──────────────────────────────────  │
      │                                     │
      │  8. 清除本地凭证                      │
      │  9. 跳转到登录界面                    │
      │                                     │
```

### 4.5 WebSocket 连接生命周期

```
客户端                                    服务端
  │                                         │
  │  1. WSS 连接请求                         │
  │  ws://server:8680/ws?token=JWT           │
  │ ──────────────────────────────────────→ │
  │                                         │  2. 验证 JWT
  │                                         │  3. 注册连接到用户会话
  │  4. 连接建立成功                          │
  │ ←────────────────────────────────────── │
  │                                         │
  │  ─── 心跳循环 (每 30s) ───               │
  │                                         │
  │  {"type":"heartbeat","ts":1716864030}    │
  │ ──────────────────────────────────────→ │
  │                                         │  更新 last_heartbeat
  │  {"type":"heartbeat_ack","ts":...}       │
  │ ←────────────────────────────────────── │
  │                                         │
  │  ─── 策略推送 ───                        │
  │                                         │
  │  {"type":"policy.update","payload":{...}}│
  │ ←────────────────────────────────────── │
  │                                         │
  │  {"type":"policy.ack","version":4}       │
  │ ──────────────────────────────────────→ │
  │                                         │
  │  ─── 强制下线 ───                        │
  │                                         │
  │  {"type":"force.logout","reason":"..."}  │
  │ ←────────────────────────────────────── │
  │                                         │
  │  5. 清理本地状态，返回登录页               │
  │  6. 关闭 WebSocket                       │
  │ ──────────────────────────────────────→ │
  │                                         │
```

### 4.6 异常处理流程

| 异常场景 | 检测方式 | 客户端处理 | 服务端处理 |
|---------|---------|-----------|-----------|
| 网络断开 | HTTP 请求超时 / WebSocket close | 显示"网络连接已断开"横幅，保留本地缓存功能 | 标记设备 is_online=0 |
| 网络恢复 | HTTP 请求成功 | 隐藏横幅，拉取最新策略 | 更新 last_heartbeat |
| 服务器宕机 | 连续 3 次请求失败 | 显示"服务器不可用"，提供重试按钮 | - |
| Token 过期 | API 返回 AUTH_006 | 自动 Refresh Token | 验证并签发新 Token |
| 并发冲突 | API 返回 AUTH_005 | 提示"已达到最大登录设备数"，提供设备管理入口 | - |
| 策略版本冲突 | PUT 返回 POLICY_003 | 管理后台提示"策略已被修改，请刷新后重试" | - |
| 客户端版本过低 | API 返回 CLIENT_001 | 提示"请升级到最新版本"，提供下载链接 | - |

---

## 5. 安全设计

### 5.1 传输安全

| 安全措施 | 实现方式 |
|---------|---------|
| HTTPS | TLS 1.2+，生产环境强制 HTTPS |
| WSS | WebSocket Secure，与 HTTPS 同证书 |
| 密码传输 | 客户端 AES-256-CBC 加密后传输（IV=`zhaojunjie`），服务端解密再 MD5 验证 |
| 防重放 | timestamp + nonce，服务端 5 分钟内拒绝重复 nonce |

### 5.2 存储安全

| 安全措施 | 实现方式 |
|---------|---------|
| 密码存储 | MD5 哈希，不可逆 |
| 客户端 Token 存储 | AES-256-CBC 加密存储到本地文件 |
| 客户端密码存储 | "记住密码"功能使用 AES-256-CBC 加密，密钥派生自设备 HWID |
| 数据库连接 | 使用最小权限账户，禁止 root 直连 |

### 5.3 接口安全

| 安全措施 | 实现方式 |
|---------|---------|
| SQL 注入防护 | 参数化查询（Sequelize ORM） |
| XSS 防护 | 输出编码 + CSP 头 |
| CSRF 防护 | SameSite Cookie + CSRF Token |
| 限流 | 登录接口 5次/分钟/IP，API 接口 100次/分钟/用户 |
| 输入校验 | Joi schema 验证所有请求参数 |

### 5.4 审计日志

| 操作 | 记录内容 |
|------|---------|
| 登录/登出 | 用户ID、IP、设备、时间、成功/失败 |
| 策略变更 | 操作者、策略ID、变更前后版本、变更内容 |
| 用户管理 | 操作者、目标用户、操作类型 |
| 设备管理 | 操作者、目标设备、操作类型（含强制下线） |
| 权限变更 | 操作者、目标用户、策略变更详情 |

---

## 6. Redis 缓存设计

### 6.1 Key 设计

| Key 模式 | 类型 | TTL | 说明 |
|---------|------|-----|------|
| `session:{userId}:{deviceId}` | Hash | 2h | 用户会话信息 |
| `refresh:{userId}:{deviceId}` | String | 7d | Refresh Token |
| `policy:{userId}` | JSON | 5min | 用户策略缓存 |
| `device:online:{userId}:{deviceId}` | String | 与心跳间隔相关 | 设备在线状态 |
| `nonce:{nonceValue}` | String | 5min | 防重放 nonce |
| `login_attempts:{username}:{orgId}` | String | 15min | 登录失败计数 |
| `lock:{username}:{orgId}` | String | 15min | 账户锁定标记 |
| `ws:conn:{userId}:{deviceId}` | String | 与心跳间隔相关 | WebSocket 连接映射 |
| `activation:status` | JSON | 24h | 激活状态缓存（三界面共享） |
| `crypto:config:{keyId}` | JSON | 24h | 加密密钥配置缓存 |

### 6.2 缓存策略

| 场景 | 策略 |
|------|------|
| 策略读取 | 先查 Redis 缓存，miss 时查 MySQL 并回填 |
| 策略更新 | 更新 MySQL 后删除 Redis 缓存，推送 WebSocket |
| 设备在线状态 | 心跳时刷新 TTL，超时自动过期 |
| 会话管理 | JWT 无状态验证，Redis 仅用于强制下线 |

---

## 7. 激活码共享机制

### 7.1 数据库表

```sql
CREATE TABLE activation (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    activation_code VARCHAR(255)  NOT NULL UNIQUE COMMENT '激活码',
    machine_id      VARCHAR(255)  NOT NULL COMMENT '机器指纹',
    product_type    ENUM('community', 'professional', 'enterprise') NOT NULL DEFAULT 'professional',
    max_users       INT UNSIGNED  NOT NULL DEFAULT 100,
    max_devices     INT UNSIGNED  NOT NULL DEFAULT 500,
    features        JSON          DEFAULT NULL COMMENT '授权功能列表',
    activated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at      DATETIME      DEFAULT NULL COMMENT 'NULL=永久',
    status          TINYINT       NOT NULL DEFAULT 1 COMMENT '1=有效 0=失效',
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_machine_id (machine_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 7.2 共享逻辑

```
:8680 AutoWin Net     ──┐
:8681 Admin Panel     ──┼──→ 共享 activation 表 + Redis 缓存
:8081 PaaS Portal     ──┘

激活流程：
1. 任意 Web 界面提交激活码
2. 服务端验证激活码有效性
3. 写入 activation 表，缓存到 Redis (key=activation:status, TTL=24h)
4. 其他 Web 界面访问时检查 Redis 缓存 → 自动生效
```

### 7.3 API

#### GET /api/activation/status

查询激活状态（三个 Web 界面共用）。

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "activated": true,
    "productType": "professional",
    "expiresAt": "2027-05-28T00:00:00+08:00",
    "features": ["nettools", "testtools", "monitor", "admin", "paas"],
    "activatedAt": "2026-05-28T10:00:00+08:00"
  }
}
```

#### POST /api/activation/activate

提交激活码。

**请求**：

```json
{
  "activationCode": "XXXX-XXXX-XXXX-XXXX"
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "productType": "professional",
    "expiresAt": "2027-05-28T00:00:00+08:00"
  }
}
```

---

## 8. 管理后台双管理员体系

### 8.1 数据库表更新

#### sys_admins 表扩展

```sql
ALTER TABLE sys_admins ADD COLUMN must_change_pwd TINYINT NOT NULL DEFAULT 1 COMMENT '1=首次登录强制改密';
ALTER TABLE sys_admins ADD COLUMN password_changed_at DATETIME DEFAULT NULL COMMENT '最后改密时间';
```

#### system_settings 表（sysadmin 专属配置）

```sql
CREATE TABLE system_settings (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    setting_key     VARCHAR(128)  NOT NULL UNIQUE COMMENT '配置键',
    setting_value   TEXT          NOT NULL COMMENT '配置值(JSON)',
    description     VARCHAR(512)  DEFAULT NULL,
    updated_by      BIGINT UNSIGNED DEFAULT NULL COMMENT '修改者 admin id',
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('theme.primary_color', '"#6C5CE7"', '主题颜色'),
('theme.dark_mode', '"auto"', '深色模式: auto/always/never'),
('admin.title', '"AutoWin Studio Admin Panel"', '标题栏文字'),
('admin.logo', '"/assets/default-logo.svg"', '标题栏图标路径'),
('admin.favicon', '"/assets/favicon.ico"', '标签页图标路径'),
('security.request_encryption', 'true', '页面请求加密开关'),
('security.encryption_key_id', '"key-default"', '当前加密密钥ID');
```

### 8.2 内置管理员初始化

```sql
INSERT INTO sys_admins (username, password_hash, role, email, org_id, must_change_pwd) VALUES
('sysadmin', 'e10adc3949ba59abbe56e057f20f883e', 'super_admin', 'sysadmin@autowin.local', NULL, 1),
('admin', 'e10adc3949ba59abbe56e057f20f883e', 'admin', 'admin@default.org', 1, 1);
```

### 8.3 管理后台 API

#### POST /admin/api/auth/login

管理后台登录（含租户选择）。

**请求**：

```json
{
  "username": "sysadmin",
  "password": {
    "keyId": "key-20260528-001",
    "iv": "base64_encoded_iv",
    "ciphertext": "base64_encoded_encrypted_password"
  },
  "tenantId": null
}
```

| 字段 | 说明 |
|------|------|
| username | `sysadmin` 或 `admin` |
| password | AES-256-CBC 加密对象（见第 9 节） |
| tenantId | sysadmin 传 `null`，admin 传租户 ID |

**响应（首次登录）**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "mustChangePassword": true,
    "adminInfo": {
      "id": 1,
      "username": "sysadmin",
      "role": "super_admin",
      "email": "sysadmin@autowin.local"
    }
  }
}
```

#### PUT /admin/api/auth/change-password

首次登录强制修改密码。

**请求**：

```json
{
  "oldPassword": {
    "keyId": "key-20260528-001",
    "iv": "base64_encoded_iv",
    "ciphertext": "base64_encoded_old_password"
  },
  "newPassword": {
    "keyId": "key-20260528-001",
    "iv": "base64_encoded_iv",
    "ciphertext": "base64_encoded_new_password"
  }
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

#### GET /admin/api/settings

获取系统设置（仅 sysadmin）。

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "theme": {
      "primaryColor": "#6C5CE7",
      "darkMode": "auto"
    },
    "admin": {
      "title": "AutoWin Studio Admin Panel",
      "logo": "/assets/default-logo.svg",
      "favicon": "/assets/favicon.ico"
    },
    "security": {
      "requestEncryption": true,
      "encryptionKeyId": "key-default"
    }
  }
}
```

#### PUT /admin/api/settings

更新系统设置（仅 sysadmin）。

**请求**：

```json
{
  "theme": {
    "primaryColor": "#0984E3",
    "darkMode": "always"
  },
  "admin": {
    "title": "My Company Admin",
    "logo": "/assets/custom-logo.svg"
  },
  "security": {
    "requestEncryption": true
  }
}
```

#### POST /admin/api/settings/upload-logo

上传标题栏图标（仅 sysadmin）。

**请求**：`multipart/form-data`，字段 `file` 为图片文件。

#### POST /admin/api/settings/upload-favicon

上传标签页图标（仅 sysadmin）。

#### GET /admin/api/admins

管理员列表（仅 sysadmin）。

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [
      {
        "id": 1,
        "username": "sysadmin",
        "role": "super_admin",
        "email": "sysadmin@autowin.local",
        "orgName": null,
        "status": 1,
        "mustChangePwd": false,
        "lastLoginAt": "2026-05-28T10:00:00",
        "createdAt": "2026-05-01T00:00:00"
      },
      {
        "id": 2,
        "username": "admin",
        "role": "admin",
        "email": "admin@default.org",
        "orgName": "默认组织",
        "status": 1,
        "mustChangePwd": true,
        "lastLoginAt": null,
        "createdAt": "2026-05-01T00:00:00"
      }
    ]
  }
}
```

#### PUT /admin/api/admins/:id/permissions

编辑管理员权限（仅 sysadmin）。

**请求**：

```json
{
  "permissions": ["user:read", "user:write", "policy:read", "policy:write", "device:read"]
}
```

#### PUT /admin/api/admins/:id/password

直接修改管理员密码（仅 sysadmin，密码加密传输）。

**请求**：

```json
{
  "newPassword": {
    "keyId": "key-20260528-001",
    "iv": "base64_encoded_iv",
    "ciphertext": "base64_encoded_new_password"
  }
}
```

---

## 9. PaaS 平台

### 9.1 数据库表

```sql
CREATE TABLE paas_admins (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username        VARCHAR(64)   NOT NULL UNIQUE,
    password_hash   VARCHAR(32)   NOT NULL COMMENT 'MD5 hash',
    email           VARCHAR(255)  DEFAULT NULL,
    must_change_pwd TINYINT       NOT NULL DEFAULT 1 COMMENT '1=首次登录强制改密',
    last_login_at   DATETIME      DEFAULT NULL,
    last_login_ip   VARCHAR(45)   DEFAULT NULL,
    login_attempts  TINYINT       NOT NULL DEFAULT 0,
    locked_until    DATETIME      DEFAULT NULL,
    status          TINYINT       NOT NULL DEFAULT 1,
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO paas_admins (username, password_hash, email, must_change_pwd) VALUES
('admin', 'e10adc3949ba59abbe56e057f20f883e', 'admin@paas.local', 1);
```

### 9.2 PaaS 平台 API

#### POST /paas/api/auth/login

PaaS 平台登录。

**请求**：

```json
{
  "username": "admin",
  "password": {
    "keyId": "key-20260528-001",
    "iv": "base64_encoded_iv",
    "ciphertext": "base64_encoded_encrypted_password"
  }
}
```

#### PUT /paas/api/auth/change-password

首次登录强制修改密码。

#### GET /paas/api/tenants

租户列表。

#### POST /paas/api/tenants

创建租户。

#### GET /paas/api/resources

资源使用概览。

#### GET /paas/api/services

服务目录。

---

## 10. 密码加密传输技术方案

### 10.1 加密架构

```
┌────────────────────────────────────────────────────────────────┐
│                        加密传输架构                              │
│                                                                │
│  ┌──────────┐                          ┌──────────┐           │
│  │  前端     │                          │  后端     │           │
│  └─────┬────┘                          └─────┬────┘           │
│        │                                     │                │
│        │  1. GET /api/auth/crypto-config      │                │
│        │ ──────────────────────────────────→  │                │
│        │                                     │                │
│        │  2. {keyId, algorithm, publicKey}    │                │
│        │ ←──────────────────────────────────  │                │
│        │                                     │                │
│        │  3. 使用 AES-256-CBC 加密密码         │                │
│        │     iv = "zhaojunjie" (固定)           │                │
│        │  4. Base64(ciphertext)                  │                │
│        │                                     │                │
│        │  6. POST /api/auth/login              │                │
│        │  {keyId, iv, ciphertext}             │                │
│        │ ──────────────────────────────────→  │                │
│        │                                     │                │
│        │                                     │  7. 查找 keyId 对应密钥
│        │                                     │  8. AES-256-CBC-Decrypt(ciphertext, key, iv)
│        │                                     │  9. 得到明文密码
│        │                                     │  10. MD5 验证
│        │                                     │                │
└────────────────────────────────────────────────────────────────┘
```

### 10.2 密钥管理

```sql
CREATE TABLE crypto_keys (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    key_id          VARCHAR(64)   NOT NULL UNIQUE COMMENT '密钥标识',
    algorithm       VARCHAR(32)   NOT NULL DEFAULT 'AES-256-CBC',
    encrypted_key   VARCHAR(512)  NOT NULL COMMENT 'AES加密后的密钥',
    key_version     INT UNSIGNED  NOT NULL DEFAULT 1,
    is_active       TINYINT       NOT NULL DEFAULT 1,
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at      DATETIME      DEFAULT NULL,
    INDEX idx_key_id (key_id),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**密钥轮换策略**：

| 策略 | 说明 |
|------|------|
| 轮换周期 | 每 90 天自动生成新密钥 |
| 旧密钥 | 保留 7 天过渡期，支持解密旧请求 |
| 强制轮换 | sysadmin 可手动触发密钥轮换 |
| 密钥存储 | 密钥本身使用服务端主密钥加密存储 |

### 10.3 GET /api/auth/crypto-config

获取加密配置。

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "keyId": "key-20260528-001",
    "algorithm": "AES-256-CBC",
    "publicKey": "base64_encoded_key_material",
    "keyVersion": 1,
    "serverTime": 1716864000
  }
}
```

### 10.4 页面请求加密（全局加密模式）

当 sysadmin 开启"页面请求加密"后，所有 API 请求/响应均加密：

**请求加密中间件**：

```java
// Spring Boot 过滤器伪代码
@Component
public class RequestDecryptionFilter extends OncePerRequestFilter {
    
    private static final String FIXED_IV = "zhaojunjie";
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        SystemSettings settings = systemSettingsService.getSettings();
        if (!settings.getSecurity().isRequestEncryption()) {
            filterChain.doFilter(request, response);
            return;
        }
        
        CachedBodyHttpServletRequest cachedRequest = new CachedBodyHttpServletRequest(request);
        String body = cachedRequest.getBody();
        if (body != null && body.contains("\"enc\"")) {
            JsonNode jsonNode = objectMapper.readTree(body);
            String enc = jsonNode.get("enc").asText();
            String keyId = jsonNode.get("keyId").asText();
            String key = cryptoKeyService.getKeyById(keyId);
            String decrypted = Aes256CbcUtil.decrypt(enc, key, FIXED_IV);
            cachedRequest.setBody(decrypted);
        }
        filterChain.doFilter(cachedRequest, response);
    }
}

@Component
public class ResponseEncryptionFilter extends OncePerRequestFilter {
    
    private static final String FIXED_IV = "zhaojunjie";
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        SystemSettings settings = systemSettingsService.getSettings();
        if (!settings.getSecurity().isRequestEncryption()) {
            filterChain.doFilter(request, response);
            return;
        }
        
        CachedBodyHttpServletResponse cachedResponse = new CachedBodyHttpServletResponse(response);
        filterChain.doFilter(request, cachedResponse);
        
        String body = cachedResponse.getBody();
        String keyId = settings.getSecurity().getEncryptionKeyId();
        String key = cryptoKeyService.getKeyById(keyId);
        String encrypted = Aes256CbcUtil.encrypt(body, key, FIXED_IV);
        
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(objectMapper.writeValueAsString(
            Map.of("enc", encrypted, "keyId", keyId)
        ));
    }
}
```

**前端加密拦截器**：

```javascript
// Axios 拦截器伪代码
const FIXED_IV = "zhaojunjie";

axios.interceptors.request.use(async (config) => {
  const settings = getSystemSettings();
  if (!settings.requestEncryption) return config;
  if (config.data && config.method !== 'get') {
    const cryptoConfig = await getCryptoConfig();
    const encrypted = aes256cbcEncrypt(
      JSON.stringify(config.data),
      cryptoConfig.publicKey,
      FIXED_IV
    );
    config.data = {
      enc: encrypted,
      keyId: cryptoConfig.keyId
    };
  }
  return config;
});

axios.interceptors.response.use((response) => {
  const settings = getSystemSettings();
  if (!settings.requestEncryption) return response;
  if (response.data && response.data.enc) {
    const { enc, keyId } = response.data;
    const key = getCryptoKey(keyId);
    const decrypted = aes256cbcDecrypt(enc, key, FIXED_IV);
    response.data = JSON.parse(decrypted);
  }
  return response;
});
```

### 10.5 安全特性

| 特性 | 说明 |
|------|------|
| **固定 IV** | IV 向量固定为 `zhaojunjie`，客户端和服务端一致，简化加解密流程 |
| **密钥隔离** | 前端获取的 publicKey 与服务端主密钥不同，通过 KDF 派生 |
| **防重放** | 请求包含 timestamp + nonce，服务端 5 分钟内拒绝重复 nonce |
| **密钥轮换** | 90 天自动轮换，7 天过渡期 |
| **F12 防护** | 开启全局加密后，F12 网络面板仅显示 `{"enc":"...","keyId":"..."}` |
| **业务透明** | 加密/解密在过滤器层完成，业务代码无感知 |
| **MD5 存储** | 数据库密码使用 MD5 哈希存储，不可逆 |
| **密码复杂度** | 必须同时包含字母+符号+数字，最小8位 |

---

## 11. 端口与界面汇总

| 端口 | 名称 | 用途 | 认证方式 | 激活要求 |
|------|------|------|---------|---------|
| :8680 | AutoWin Net | 用户工作台（网络工具/监控/测试） | 用户登录 + 策略 | 共享激活 |
| :8681 | Admin Panel | 管理后台（sysadmin/admin） | 管理员登录 | 共享激活 |
| :8080 | Client API + Download | 客户端API接入 + 安装包下载页 | Token认证 | 共享激活 |
| :8081 | PaaS Portal | PaaS 平台（租户/资源/服务） | 平台管理员登录 | 共享激活 |

---

## 12. Docker 部署设计

### 12.1 容器架构

```
┌────────────────────────────────────────────────────────────────┐
│                    Docker Compose 编排                          │
│                                                                │
│  ┌──────────────┐                                              │
│  │  Nginx       │  :80/:443 → 反向代理 + SSL 终止              │
│  │  (容器)       │  → :8680 / :8681 / :8080 / :8081           │
│  └──────┬───────┘                                              │
│         │                                                      │
│  ┌──────▼───────┐  ┌──────────────┐  ┌──────────────┐  ┌─────┐│
│  │  autowin-app │  │  admin-panel │  │  client-api  │  │paas ││
│  │  :8680       │  │  :8681       │  │  :8080       │  │:8081││
│  │  (Spring Boot)│  │  (Spring Boot)│  │  (Spring Boot)│  │    ││
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──┬──┘│
│         │                 │                  │                  │
│  ┌──────▼─────────────────▼──────────────────▼──────────────┐ │
│  │              Spring Cloud Gateway                        │ │
│  │              (API 路由 / 认证 / 限流 / 加密)              │ │
│  └──────────────────────────┬──────────────────────────────┘ │
│                             │                                  │
│  ┌──────────────┐  ┌───────▼───────┐  ┌──────────────┐       │
│  │  MySQL 8.0   │  │  Redis 7.x    │  │  RabbitMQ    │       │
│  │  (数据持久化) │  │  (缓存/会话)   │  │  (消息队列)   │       │
│  │  volume: mysql│  │  volume: redis│  │  volume: rmq │       │
│  └──────────────┘  └───────────────┘  └──────────────┘       │
│                                                                │
│  ┌──────────────┐                                              │
│  │  MinIO       │  :9000/:9001  对象存储                       │
│  │  volume: minio│                                              │
│  └──────────────┘                                              │
└────────────────────────────────────────────────────────────────┘
```

### 12.2 Docker Compose 配置

```yaml
version: '3.8'

services:
  nginx:
    image: nginx:1.25-alpine
    ports:
      - "80:80"
      - "443:443"
      - "8680:8680"
      - "8681:8681"
      - "8080:8080"
      - "8081:8081"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
      - ./nginx/logs:/var/log/nginx
    depends_on:
      - autowin-app
      - admin-panel
      - client-api
      - paas-portal
    restart: always

  autowin-app:
    build: ./autowin-app
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - MYSQL_HOST=mysql
      - REDIS_HOST=redis
      - RABBITMQ_HOST=rabbitmq
      - MINIO_ENDPOINT=minio:9000
    depends_on:
      - mysql
      - redis
      - rabbitmq
    restart: always

  admin-panel:
    build: ./admin-panel
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - MYSQL_HOST=mysql
      - REDIS_HOST=redis
      - RABBITMQ_HOST=rabbitmq
    depends_on:
      - mysql
      - redis
    restart: always

  paas-portal:
    build: ./paas-portal
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - MYSQL_HOST=mysql
      - REDIS_HOST=redis
    depends_on:
      - mysql
      - redis
    restart: always

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
      MYSQL_DATABASE: autowin
    volumes:
      - mysql_data:/var/lib/mysql
      - ./mysql/init:/docker-entrypoint-initdb.d
    ports:
      - "3306:3306"
    restart: always

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    restart: always

  rabbitmq:
    image: rabbitmq:3-management-alpine
    environment:
      RABBITMQ_DEFAULT_USER: ${RABBITMQ_USER}
      RABBITMQ_DEFAULT_PASS: ${RABBITMQ_PASSWORD}
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    ports:
      - "5672:5672"
      - "15672:15672"
    restart: always

  minio:
    image: minio/minio
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_USER}
      MINIO_ROOT_PASSWORD: ${MINIO_PASSWORD}
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"
    restart: always

volumes:
  mysql_data:
  redis_data:
  rabbitmq_data:
  minio_data:
```

### 12.3 中间件用途

| 中间件 | 用途 | 说明 |
|--------|------|------|
| **MySQL 8.0** | 主数据存储 | 用户/策略/配置/审计日志 |
| **Redis 7.x** | 缓存/会话 | 会话管理/策略缓存/设备在线状态/激活状态 |
| **RabbitMQ 3.x** | 消息队列 | 策略变更推送/审计日志异步写入/App推送通知 |
| **MinIO** | 对象存储 | 标题图标/Favicon/附件/日志文件 |
| **Nginx** | 反向代理 | SSL终止/负载均衡/静态资源/路由分发 |

---

## 13. App 端接入接口

### 13.1 数据库表

```sql
CREATE TABLE app_devices (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    device_uuid     VARCHAR(128)  NOT NULL COMMENT '设备UUID',
    device_type     ENUM('ios', 'android') NOT NULL,
    device_name     VARCHAR(128)  DEFAULT NULL,
    os_version      VARCHAR(32)   DEFAULT NULL,
    app_version     VARCHAR(32)   DEFAULT NULL,
    push_token      VARCHAR(512)  DEFAULT NULL COMMENT 'APNs/FCM Token',
    push_enabled    TINYINT       NOT NULL DEFAULT 1,
    last_active_at  DATETIME      DEFAULT NULL,
    status          TINYINT       NOT NULL DEFAULT 1,
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_device (user_id, device_uuid),
    INDEX idx_user_id (user_id),
    INDEX idx_push_token (push_token(64))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE app_messages (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    title           VARCHAR(255)  NOT NULL,
    content         TEXT          NOT NULL,
    type            ENUM('system', 'alert', 'policy', 'notification') NOT NULL DEFAULT 'notification',
    is_read         TINYINT       NOT NULL DEFAULT 0,
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at         DATETIME      DEFAULT NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_is_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 13.2 App 端 API

#### POST /api/app/auth/login

App 登录（密码 AES-256-CBC 加密，IV=`zhaojunjie`）。

**请求**：

```json
{
  "username": "lisi",
  "password": {
    "keyId": "key-20260528-001",
    "ciphertext": "base64_encoded_encrypted_password"
  },
  "tenantId": "ops-dept",
  "deviceId": "uuid-device-id",
  "deviceType": "ios",
  "deviceName": "iPhone 15 Pro",
  "osVersion": "iOS 18.5",
  "appVersion": "1.0.0",
  "pushToken": "apns-token-xxx",
  "timestamp": 1716864000,
  "nonce": "random-8chars"
}
```

**响应**：

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g...",
    "tokenExpiresIn": 7200,
    "userInfo": {
      "userId": 1001,
      "username": "lisi",
      "displayName": "李四",
      "role": "operator",
      "orgId": 1,
      "orgName": "运维部"
    },
    "features": [
      {"id": "nettools.ping", "name": "Ping", "enabled": true},
      {"id": "monitor.dashboard", "name": "监控面板", "enabled": true}
    ],
    "pushEnabled": true
  }
}
```

#### POST /api/app/auth/logout

App 登出。

#### POST /api/app/auth/refresh

刷新 Token。

#### GET /api/app/auth/crypto-config

获取加密配置（与桌面端共享）。

#### GET /api/app/user/profile

获取当前用户信息。

#### PUT /api/app/user/change-password

修改密码（加密传输，需旧密码）。

#### POST /api/app/device/register

设备注册（推送 Token 绑定）。

**请求**：

```json
{
  "deviceUuid": "uuid-device-id",
  "deviceType": "ios",
  "deviceName": "iPhone 15 Pro",
  "osVersion": "iOS 18.5",
  "appVersion": "1.0.0",
  "pushToken": "apns-token-xxx"
}
```

#### POST /api/app/device/unregister

设备注销（解绑推送 Token）。

#### GET /api/app/features

获取可用功能列表（策略控制）。

#### GET/PUT /api/app/push/settings

推送通知设置。

#### GET /api/app/messages

消息列表（分页）。

#### PUT /api/app/messages/:id/read

标记消息已读。

---

## 14. 密码管理规则汇总

### 14.1 密码传输

所有涉及密码的操作，密码字段均使用 AES-256-CBC 加密传输：

| 参数 | 值 |
|------|------|
| 算法 | AES-256-CBC |
| IV 向量 | `zhaojunjie`（固定） |
| 密钥 | 32 字节 AES Key（通过 crypto-config 接口获取） |
| 编码 | Base64 |

### 14.2 密码存储

数据库中密码使用 MD5 哈希存储：

```java
// Spring Boot 密码存储伪代码
public class PasswordUtil {
    
    public static String md5Hash(String plainPassword) {
        return DigestUtils.md5Hex(plainPassword);
    }
    
    public static boolean verify(String plainPassword, String storedHash) {
        return md5Hash(plainPassword).equalsIgnoreCase(storedHash);
    }
}
```

### 14.3 密码修改规则

| 场景 | 操作者 | 方式 | 是否需旧密码 | 接口 |
|------|--------|------|------------|------|
| 普通用户密码修改 | sysadmin/admin | 直接修改 | 否 | `PUT /admin/api/users/:id/password` |
| 管理后台管理员密码修改 | sysadmin | 直接修改 | 否 | `PUT /admin/api/admins/:id/password` |
| PaaS 平台管理员密码修改 | 管理员自己 | 登录后点击头像修改 | 是 | `PUT /paas/api/auth/change-password` |
| 首次登录改密 | 管理员自己 | 强制修改密码 | 是 | `PUT /admin/api/auth/change-password` |
| App 用户修改密码 | 用户自己 | 需校验旧密码 | 是 | `PUT /api/app/user/change-password` |

### 14.4 密码复杂度

- 最小长度：8 字符
- 必须同时包含：字母（大写或小写）+ 符号 + 数字
- 正则表达式：`^(?=.*[a-zA-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])(?=.*\d).{8,}$`
- 合法示例：`Admin@2026`、`Pass#123`
- 非法示例：`admin123`（缺符号）、`Admin@`（缺数字）、`Ab@1`（长度不足）

---

## 15. 通知管理系统

### 15.1 数据库表

```sql
CREATE TABLE notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL DEFAULT 0 COMMENT '租户ID，0=全局通知',
    title VARCHAR(128) NOT NULL COMMENT '通知标题',
    content MEDIUMTEXT NOT NULL COMMENT '富文本内容',
    type ENUM('system','activity','security','maintenance') NOT NULL DEFAULT 'system' COMMENT '通知类型',
    level ENUM('normal','important','urgent') NOT NULL DEFAULT 'normal' COMMENT '通知等级',
    is_pinned TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否置顶',
    status ENUM('draft','scheduled','published','revoked','expired') NOT NULL DEFAULT 'draft' COMMENT '状态',
    publish_at DATETIME NULL COMMENT '定时发布时间',
    expire_at DATETIME NULL COMMENT '过期时间',
    created_by BIGINT NOT NULL COMMENT '创建人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_status (tenant_id, status),
    INDEX idx_publish_at (publish_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知表';

CREATE TABLE notification_attachments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    file_name VARCHAR(255) NOT NULL COMMENT '文件名',
    file_url VARCHAR(512) NOT NULL COMMENT 'MinIO文件URL',
    file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
    file_type VARCHAR(64) NOT NULL COMMENT 'MIME类型',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notification_id (notification_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知附件表';

CREATE TABLE notification_scope (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    scope_type ENUM('all','tenant','org','group','user','custom') NOT NULL COMMENT '范围类型',
    scope_value JSON NOT NULL COMMENT '范围值，如租户ID列表/组织ID列表/用户ID列表/自定义条件',
    INDEX idx_notification_id (notification_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知发布范围表';

CREATE TABLE notification_reads (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    notification_id BIGINT NOT NULL COMMENT '通知ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '阅读时间',
    UNIQUE KEY uk_notification_user (notification_id, user_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知阅读记录表';
```

### 15.2 API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /admin/api/notifications` | GET | 通知列表（分页/筛选） |
| `POST /admin/api/notifications` | POST | 创建通知（草稿） |
| `GET /admin/api/notifications/:id` | GET | 通知详情 |
| `PUT /admin/api/notifications/:id` | PUT | 更新通知 |
| `DELETE /admin/api/notifications/:id` | DELETE | 删除通知（仅草稿/已撤回） |
| `POST /admin/api/notifications/:id/publish` | POST | 发布通知 |
| `POST /admin/api/notifications/:id/revoke` | POST | 撤回通知 |
| `GET /admin/api/notifications/:id/stats` | GET | 阅读统计 |
| `GET /api/notifications` | GET | 客户端获取通知列表 |
| `GET /api/notifications/:id` | GET | 客户端获取通知详情 |
| `PUT /api/notifications/:id/read` | PUT | 标记已读 |
| `GET /api/notifications/unread-count` | GET | 未读数量 |

---

## 16. 设备管理模块

### 16.1 数据库表

```sql
CREATE TABLE devices (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL COMMENT '租户ID',
    user_id BIGINT NULL COMMENT '绑定用户ID',
    device_name VARCHAR(128) NOT NULL COMMENT '设备名称',
    device_type ENUM('windows','ubuntu','macos','ios','android') NOT NULL COMMENT '设备类型',
    hwid VARCHAR(128) NOT NULL COMMENT '硬件唯一标识',
    os_version VARCHAR(64) COMMENT '操作系统版本',
    client_version VARCHAR(32) COMMENT '客户端版本',
    client_type ENUM('installer','portable') NOT NULL DEFAULT 'installer' COMMENT '客户端类型',
    install_path VARCHAR(512) COMMENT '安装路径',
    installed_at DATETIME COMMENT '安装时间',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    mac_address VARCHAR(17) COMMENT 'MAC地址',
    cpu_model VARCHAR(128) COMMENT 'CPU型号',
    cpu_cores INT COMMENT 'CPU核心数',
    total_memory BIGINT COMMENT '总内存(字节)',
    total_disk BIGINT COMMENT '总磁盘(字节)',
    cpu_usage DECIMAL(5,2) COMMENT 'CPU使用率(%)',
    memory_usage DECIMAL(5,2) COMMENT '内存使用率(%)',
    disk_usage DECIMAL(5,2) COMMENT '磁盘使用率(%)',
    network_up DECIMAL(10,2) COMMENT '网络上传(KB/s)',
    network_down DECIMAL(10,2) COMMENT '网络下载(KB/s)',
    is_online TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否在线',
    last_heartbeat DATETIME COMMENT '最后心跳时间',
    bound_at DATETIME COMMENT '绑定时间',
    login_count INT NOT NULL DEFAULT 0 COMMENT '登录次数',
    last_login_at DATETIME COMMENT '最后登录时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_hwid (hwid),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_user_id (user_id),
    INDEX idx_is_online (is_online)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备表';
```

### 16.2 API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /admin/api/devices` | GET | 设备列表（分页/筛选） |
| `GET /admin/api/devices/:id` | GET | 设备详情 |
| `POST /admin/api/devices/:id/unbind` | POST | 解绑设备 |
| `POST /admin/api/devices/:id/kick` | POST | 强制下线 |
| `GET /admin/api/devices/:id/history` | GET | 设备历史数据（CPU/内存趋势） |
| `POST /api/device/register` | POST | 设备注册（客户端上报） |
| `POST /api/device/heartbeat` | POST | 设备心跳（上报硬件参数） |
| `POST /api/device/unregister` | POST | 设备注销 |

### 16.3 Redis 缓存设计

| Key | 类型 | TTL | 说明 |
|-----|------|-----|------|
| `device:online:{deviceId}` | Hash | 60s | 设备在线状态+实时参数 |
| `device:bound:{userId}` | Set | - | 用户绑定的设备ID集合 |

---

## 17. 客户端分发系统

### 17.1 数据库表

```sql
CREATE TABLE client_versions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version VARCHAR(32) NOT NULL COMMENT '版本号(语义化)',
    platform ENUM('windows','ubuntu','macos') NOT NULL COMMENT '平台',
    package_type ENUM('installer','portable') NOT NULL COMMENT '包类型',
    file_url VARCHAR(512) NOT NULL COMMENT 'MinIO文件URL',
    file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
    sha256 VARCHAR(64) NOT NULL COMMENT 'SHA256校验值',
    changelog TEXT COMMENT '更新日志(Markdown)',
    status ENUM('pending','published','unpublished') NOT NULL DEFAULT 'pending' COMMENT '状态',
    update_mode ENUM('force','optional') NULL COMMENT '更新模式(上架时设置)',
    publish_scope_type ENUM('all','grayscale_ratio','grayscale_group','grayscale_user') NULL COMMENT '发布范围类型',
    publish_scope_value JSON NULL COMMENT '发布范围值',
    grayscale_ratio INT NULL COMMENT '灰度比例(%)',
    published_at DATETIME NULL COMMENT '上架时间',
    published_by BIGINT NULL COMMENT '上架操作人',
    uploaded_by BIGINT NOT NULL COMMENT '上传人',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_platform_type (platform, package_type),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户端版本表';

CREATE TABLE client_update_records (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version_id BIGINT NOT NULL COMMENT '目标版本ID',
    device_id BIGINT NOT NULL COMMENT '设备ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    status ENUM('notified','downloading','downloaded','installing','completed','failed','ignored') NOT NULL DEFAULT 'notified' COMMENT '更新状态',
    download_progress INT NOT NULL DEFAULT 0 COMMENT '下载进度(%)',
    error_message VARCHAR(512) NULL COMMENT '错误信息',
    notified_at DATETIME COMMENT '通知时间',
    downloaded_at DATETIME COMMENT '下载完成时间',
    completed_at DATETIME COMMENT '安装完成时间',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_version_id (version_id),
    INDEX idx_device_id (device_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户端更新记录表';
```

### 17.2 API 接口

**管理端 API**：

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /admin/api/client-versions` | GET | 版本列表 |
| `POST /admin/api/client-versions` | POST | 上传新版本（multipart） |
| `GET /admin/api/client-versions/:id` | GET | 版本详情 |
| `PUT /admin/api/client-versions/:id` | PUT | 更新版本信息 |
| `DELETE /admin/api/client-versions/:id` | DELETE | 删除版本（仅待发布） |
| `POST /admin/api/client-versions/:id/publish` | POST | 上架版本 |
| `POST /admin/api/client-versions/:id/unpublish` | POST | 下架版本 |
| `GET /admin/api/client-versions/:id/stats` | GET | 更新统计 |

**客户端 API**：

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /api/client/check-update` | GET | 检查更新（返回最新上架版本） |
| `GET /api/client/download/:versionId` | GET | 下载安装包（支持 Range） |
| `POST /api/client/update-status` | POST | 上报更新状态 |

**下载页面 API**：

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /api/download/versions` | GET | 获取已上架版本列表 |
| `GET /api/download/versions/:id` | GET | 获取版本详情 |
| `GET /api/download/versions/:id/file` | GET | 下载安装包（支持 Range） |
| `GET /api/download/changelog` | GET | 获取更新日志 |

---

## 18. 系统监控平台

### 18.1 数据库表

```sql
CREATE TABLE monitor_services (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    service_name VARCHAR(64) NOT NULL COMMENT '服务名称',
    service_type ENUM('java','mysql','redis','rabbitmq','minio','nginx','port') NOT NULL COMMENT '服务类型',
    host VARCHAR(128) NOT NULL COMMENT '主机地址',
    port INT COMMENT '端口号',
    check_url VARCHAR(512) COMMENT '健康检查URL',
    status ENUM('running','stopped','unknown') NOT NULL DEFAULT 'unknown' COMMENT '状态',
    last_check_at DATETIME COMMENT '最后检查时间',
    uptime_seconds BIGINT COMMENT '运行时长(秒)',
    metadata JSON COMMENT '服务元数据(版本/配置等)',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_service_name (service_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监控服务表';

CREATE TABLE monitor_metrics (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    service_id BIGINT NOT NULL COMMENT '服务ID',
    metric_name VARCHAR(64) NOT NULL COMMENT '指标名称',
    metric_value DECIMAL(16,4) NOT NULL COMMENT '指标值',
    metric_unit VARCHAR(16) COMMENT '指标单位',
    collected_at DATETIME NOT NULL COMMENT '采集时间',
    INDEX idx_service_metric (service_id, metric_name),
    INDEX idx_collected_at (collected_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监控指标表';

CREATE TABLE monitor_alerts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    service_id BIGINT NOT NULL COMMENT '服务ID',
    alert_level ENUM('critical','warning','info') NOT NULL COMMENT '告警级别',
    alert_rule VARCHAR(128) NOT NULL COMMENT '告警规则',
    alert_message TEXT NOT NULL COMMENT '告警消息',
    is_resolved TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已解决',
    resolved_at DATETIME NULL COMMENT '解决时间',
    notified_channels JSON COMMENT '通知渠道',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_service_id (service_id),
    INDEX idx_alert_level (alert_level),
    INDEX idx_is_resolved (is_resolved)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监控告警表';
```

### 18.2 API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /admin/api/monitor/services` | GET | 服务状态列表 |
| `GET /admin/api/monitor/services/:id` | GET | 服务详情+实时指标 |
| `GET /admin/api/monitor/services/:id/metrics` | GET | 指标历史数据 |
| `GET /admin/api/monitor/ports` | GET | 端口监听状态 |
| `GET /admin/api/monitor/alerts` | GET | 告警记录列表 |
| `PUT /admin/api/monitor/alerts/:id/resolve` | PUT | 标记告警已解决 |
| `GET /admin/api/monitor/resources` | GET | 服务器资源使用率 |
| `POST /admin/api/monitor/check/:serviceId` | POST | 手动触发健康检查 |

### 18.3 Spring Boot Actuator 集成

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: always
  metrics:
    export:
      prometheus:
        enabled: true
```

---

## 19. 组织架构与用户组

### 19.1 数据库表

```sql
CREATE TABLE organizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL COMMENT '租户ID',
    parent_id BIGINT NULL COMMENT '父组织ID，NULL=根组织',
    name VARCHAR(64) NOT NULL COMMENT '组织名称',
    description VARCHAR(256) COMMENT '组织描述',
    leader_id BIGINT COMMENT '负责人用户ID',
    sort_order INT NOT NULL DEFAULT 0 COMMENT '排序序号',
    depth INT NOT NULL DEFAULT 1 COMMENT '组织深度(1-5)',
    is_enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_parent_id (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='组织架构表';

CREATE TABLE user_organizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    org_id BIGINT NOT NULL COMMENT '组织ID',
    is_primary TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否主组织',
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_org (user_id, org_id),
    INDEX idx_org_id (org_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户-组织关联表';

CREATE TABLE user_groups (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL COMMENT '租户ID',
    name VARCHAR(64) NOT NULL COMMENT '用户组名称',
    description VARCHAR(256) COMMENT '用户组描述',
    icon VARCHAR(32) COMMENT '图标标识',
    group_type ENUM('static','dynamic') NOT NULL DEFAULT 'static' COMMENT '组类型',
    dynamic_condition JSON NULL COMMENT '动态组条件(JSON)',
    member_count INT NOT NULL DEFAULT 0 COMMENT '成员数量(缓存)',
    created_by BIGINT NOT NULL COMMENT '创建人ID',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenant_id (tenant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户组表';

CREATE TABLE user_group_members (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    group_id BIGINT NOT NULL COMMENT '用户组ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    is_dynamic TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否动态匹配',
    added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_group_user (group_id, user_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户组成员表';
```

### 19.2 动态组条件 JSON 格式

```json
{
  "operator": "AND",
  "conditions": [
    {
      "field": "role",
      "operator": "equals",
      "value": "operator"
    },
    {
      "field": "org",
      "operator": "in",
      "value": [1, 2, 3]
    },
    {
      "field": "policy",
      "operator": "contains",
      "value": "网络运维"
    }
  ]
}
```

### 19.3 API 接口

**组织架构 API**：

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /admin/api/orgs/tree` | GET | 获取组织架构树 |
| `POST /admin/api/orgs` | POST | 创建组织节点 |
| `PUT /admin/api/orgs/:id` | PUT | 更新组织信息 |
| `DELETE /admin/api/orgs/:id` | DELETE | 删除组织节点 |
| `PUT /admin/api/orgs/:id/sort` | PUT | 调整组织排序 |
| `POST /admin/api/orgs/:id/members` | POST | 添加组织成员 |
| `DELETE /admin/api/orgs/:id/members/:userId` | DELETE | 移除组织成员 |
| `PUT /admin/api/orgs/:id/leader` | PUT | 设置组织负责人 |
| `PUT /admin/api/orgs/:id/toggle` | PUT | 启用/禁用组织 |

**用户组 API**：

| 接口 | 方法 | 说明 |
|------|------|------|
| `GET /admin/api/groups` | GET | 用户组列表 |
| `POST /admin/api/groups` | POST | 创建用户组 |
| `PUT /admin/api/groups/:id` | PUT | 更新用户组 |
| `DELETE /admin/api/groups/:id` | DELETE | 删除用户组 |
| `GET /admin/api/groups/:id/members` | GET | 获取组成员列表 |
| `POST /admin/api/groups/:id/members` | POST | 批量添加成员 |
| `DELETE /admin/api/groups/:id/members` | DELETE | 批量移除成员 |
| `POST /admin/api/groups/:id/refresh` | POST | 刷新动态组成员 |

---

## 20. 文件存储管理

### 20.1 目录结构

```
/data/autowin-studio/
├── uploads/
│   ├── notifications/images/        # 通知图片
│   ├── notifications/attachments/   # 通知附件
│   ├── logos/                        # 标题栏图标/Favicon
│   ├── avatars/                      # 用户头像
│   └── plugins/                      # 插件安装包
├── clients/
│   ├── releases/windows/             # Windows 安装包
│   ├── releases/ubuntu/              # Ubuntu 安装包
│   ├── releases/macos/               # macOS 安装包
│   ├── portable/windows/             # Windows 便携包
│   └── portable/ubuntu/              # Ubuntu 便携包
├── logs/
│   ├── app/                          # 应用日志
│   ├── audit/                        # 审计日志
│   ├── access/                       # 访问日志
│   └── error/                        # 错误日志
├── backups/                          # 数据库备份
├── temp/                             # 临时文件（7天清理）
└── config/
    ├── nginx/                        # Nginx 配置备份
    ├── mysql/                        # MySQL 配置备份
    └── redis/                        # Redis 配置备份
```

### 20.2 Docker Volume 映射

```yaml
services:
  autowin-app:
    volumes:
      - /data/autowin-studio/uploads:/app/uploads
      - /data/autowin-studio/clients:/app/clients
      - /data/autowin-studio/logs:/app/logs
      - /data/autowin-studio/temp:/app/temp
  mysql:
    volumes:
      - /data/autowin-studio/backups:/backups
      - /data/autowin-studio/config/mysql:/etc/mysql/conf.d
  nginx:
    volumes:
      - /data/autowin-studio/config/nginx:/etc/nginx/conf.d
  redis:
    volumes:
      - /data/autowin-studio/config/redis:/usr/local/etc/redis
```

---

## 21. 客户端架构对比

### 21.1 便携包 vs 安装包技术差异

| 对比项 | 便携包 | 安装包 |
|--------|--------|--------|
| 架构模式 | 独立运行（无服务端） | C/S 架构 |
| 认证方式 | 激活码本地验证 | 登录认证（服务端验证） |
| 服务端依赖 | 无 | Java Spring Boot 服务端 |
| 数据存储 | 本地文件 (license.json) | MySQL + Redis |
| 更新机制 | 手动下载替换 | 自动检测+静默下载+安装脚本 |
| 策略管控 | 不支持 | 支持（WSS 推送） |
| 用户管理 | 不支持 | 支持 |
| 设备绑定 | 不支持 | 支持 |
| 通知接收 | 不支持 | 支持（WSS 推送） |
| 远程管理 | 不支持 | 支持 |
| 系统集成 | 不注册系统服务 | 注册系统服务/开机启动 |
| 安装方式 | 解压即用 | .exe / .deb 安装程序 |
| 卸载方式 | 删除文件夹 | 系统卸载程序 |

### 21.2 客户端更新检查 API 响应

```json
{
  "hasUpdate": true,
  "version": "v1.3.0",
  "platform": "windows",
  "packageType": "installer",
  "fileSize": 89128960,
  "sha256": "abc123...",
  "downloadUrl": "/api/client/download/15",
  "updateMode": "force",
  "changelog": "## v1.3.0\n\n- 新增客户端-服务端架构\n- 新增策略管理功能\n- 修复网络工具连接超时问题",
  "publishedAt": "2026-05-28T10:00:00Z"
}
```

---

## 22. 核心Java实现代码

> 📌 **来源**: PRD 4.8节"多租户与用户管理" | **迁移日期**: 2026-05-28

### 22.1 MyBatis-Plus 多租户隔离配置

**实现原理**: 通过 `TenantLineInnerInterceptor` 拦截器自动在SQL中注入 `org_id` 条件，实现租户数据隔离。

```java
@Configuration
public class MybatisPlusConfig {
    @Bean
    public MybatisPlusInterceptor mybatisPlusInterceptor() {
        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();
        interceptor.addInnerInterceptor(new TenantLineInnerInterceptor(
            new TenantLineHandler() {
                @Override
                public Expression getTenantId() {
                    Long tenantId = TenantContext.getCurrentTenantId();
                    return new LongValue(tenantId != null ? tenantId : 0);
                }
                
                @Override
                public String getTenantIdColumn() {
                    return "org_id";
                }
                
                @Override
                public boolean ignoreTable(String tableName) {
                    // 以下表不需要租户隔离
                    return "sys_admins".equals(tableName)
                        || "schema_migrations".equals(tableName)
                        || "licenses".equals(tableName)
                        || "login_logs".equals(tableName)
                        || "operation_logs".equals(tableName)
                        || "paas_admins".equals(tableName)
                        || "role_permissions".equals(tableName);
                }
            }
        ));
        return interceptor;
    }
}
```

**忽略表说明**:

| 表名 | 忽略原因 |
|------|---------|
| sys_admins | 系统管理员表，独立于租户体系 |
| paas_admins | PaaS平台管理员表，独立于租户体系 |
| schema_migrations | Flyway迁移记录表 |
| licenses | License授权表，全局共享 |
| login_logs | 登录日志表，全局审计 |
| operation_logs | 操作日志表，全局审计 |
| role_permissions | 角色权限关联表，全局配置 |

### 22.2 租户上下文管理

**ThreadLocal 方式存储当前请求的租户ID**:

```java
public class TenantContext {
    private static final ThreadLocal<Long> TENANT_ID = new ThreadLocal<>();
    
    public static void setCurrentTenantId(Long tenantId) {
        TENANT_ID.set(tenantId);
    }
    
    public static Long getCurrentTenantId() {
        return TENANT_ID.get();
    }
    
    public static void clear() {
        TENANT_ID.remove();
    }
}
```

**拦截器设置租户上下文（在JWT认证后执行）**:

```java
@Component
public class TenantInterceptor implements HandlerInterceptor {
    
    @Override
    public boolean preHandle(HttpServletRequest request, 
                             HttpServletResponse response, 
                             Object handler) throws Exception {
        // 从JWT Token中解析org_id
        String token = request.getHeader("Authorization");
        if (token != null && token.startsWith("Bearer ")) {
            Claims claims = JwtUtil.parseToken(token.substring(7));
            Long orgId = claims.get("orgId", Long.class);
            if (orgId != null) {
                TenantContext.setCurrentTenantId(orgId);
            }
        }
        return true;
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request,
                                HttpServletResponse response,
                                Object handler, Exception ex) {
        TenantContext.clear();
    }
}
```

### 22.3 密码加密工具类（MD5+Salt）

> ⚠️ **安全说明**: 采用 MD5(明文 + Salt) 方案，每用户独立盐值，增强密码安全性（S-02修订）。

```java
@Component
public class PasswordUtil {
    
    private static final SecureRandom RANDOM = new SecureRandom();
    
    /**
     * 生成随机盐值（32位十六进制字符串）
     */
    public static String generateSalt() {
        byte[] salt = new byte[16];
        RANDOM.nextBytes(salt);
        return Hex.encodeHexString(salt);
    }
    
    /**
     * 计算密码哈希：MD5(明文密码 + 盐值)
     */
    public static String hashPassword(String plainPassword, String salt) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            md.update((plainPassword + salt).getBytes(StandardCharsets.UTF_8));
            return Hex.encodeHexString(md.digest());
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("MD5 algorithm not found", e);
        }
    }
    
    /**
     * 验证密码是否匹配
     */
    public static boolean verifyPassword(String plainPassword, 
                                         String storedHash, 
                                         String salt) {
        String computedHash = hashPassword(plainPassword, salt);
        return MessageDigest.isEqual(
            computedHash.getBytes(StandardCharsets.UTF_8),
            storedHash.getBytes(StandardCharsets.UTF_8)
        );
    }
}
```

### 22.4 AES-256-CBC 加密工具类

> ⚠️ **IV填充规则**: `zhaojunjie` 右补零至16字节 + 8字节随机前缀（S-03修订）。

```java
@Component
public class AESUtil {
    
    private static final String IV_BASE = "zhaojunjie";
    private static final int IV_LENGTH = 16;
    private static final int RANDOM_PREFIX_LENGTH = 8;
    private static final SecureRandom RANDOM = new SecureRandom();
    
    /**
     * 加密：明文前添加8字节随机前缀 → AES-256-CBC加密 → Base64编码
     */
    public static String encrypt(String plaintext, String aesKey) throws Exception {
        // 1. 生成8字节随机前缀
        byte[] randomPrefix = new byte[RANDOM_PREFIX_LENGTH];
        RANDOM.nextBytes(randomPrefix);
        
        // 2. 拼接明文：randomPrefix + originalPlaintext
        byte[] fullPlaintext = new byte[randomPrefix.length + plaintext.getBytes().length];
        System.arraycopy(randomPrefix, 0, fullPlaintext, 0, randomPrefix.length);
        System.arraycopy(plaintext.getBytes(), 0, fullPlaintext, randomPrefix.length, plaintext.getBytes().length);
        
        // 3. IV向量：zhaojunjie 右补零至16字节
        byte[] ivBytes = Arrays.copyOf(IV_BASE.getBytes(StandardCharsets.UTF_8), IV_LENGTH);
        
        // 4. 初始化Cipher
        SecretKeySpec keySpec = new SecretKeySpec(Hex.decodeHex(aesKey), "AES");
        IvParameterSpec ivSpec = new IvParameterSpec(ivBytes);
        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        cipher.init(Cipher.ENCRYPT_MODE, keySpec, ivSpec);
        
        // 5. 加密并返回Base64
        byte[] encrypted = cipher.doFinal(fullPlaintext);
        return Base64.getEncoder().encodeToString(encrypted);
    }
    
    /**
     * 解密：Base64解码 → AES-256-CBC解密 → 去掉前8字节 → 明文
     */
    public static String decrypt(String ciphertext, String aesKey) throws Exception {
        // 1. Base64解码
        byte[] encrypted = Base64.getDecoder().decode(ciphertext);
        
        // 2. IV向量
        byte[] ivBytes = Arrays.copyOf(IV_BASE.getBytes(StandardCharsets.UTF_8), IV_LENGTH);
        
        // 3. 初始化Cipher
        SecretKeySpec keySpec = new SecretKeySpec(Hex.decodeHex(aesKey), "AES");
        IvParameterSpec ivSpec = new IvParameterSpec(ivBytes);
        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec);
        
        // 4. 解密
        byte[] decrypted = cipher.doFinal(encrypted);
        
        // 5. 去掉前8字节随机前缀
        byte[] plaintext = Arrays.copyOfRange(decrypted, RANDOM_PREFIX_LENGTH, decrypted.length);
        
        return new String(plaintext, StandardCharsets.UTF_8);
    }
}
```

### 22.5 JWT 工具类

```java
@Component
public class JwtUtil {
    
    @Value("${jwt.secret:autowin-studio-secret-key-2026}")
    private String secret;
    
    @Value("${jwt.access-token-expiration:7200}")
    private long accessTokenExpiration;  // 2小时
    
    @Value("${jwt.refresh-token-expiration:604800}")
    private long refreshTokenExpiration; // 7天
    
    private Key getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(
            Base64.getEncoder().encodeToString(secret.getBytes())
        );
        return Keys.hmacShaKeyFor(keyBytes);
    }
    
    /**
     * 生成访问令牌
     */
    public String generateAccessToken(Long userId, Long orgId, String role) {
        return Jwts.builder()
            .subject(String.valueOf(userId))
            .claim("orgId", orgId)
            .claim("role", role)
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + accessTokenExpiration * 1000))
            .signWith(getSigningKey())
            .compact();
    }
    
    /**
     * 生成刷新令牌
     */
    public String generateRefreshToken(Long userId) {
        return Jwts.builder()
            .subject(String.valueOf(userId))
            .claim("type", "refresh")
            .issuedAt(new Date())
            .expiration(new Date(System.currentTimeMillis() + refreshTokenExpiration * 1000))
            .signWith(getSigningKey())
            .compact();
    }
    
    /**
     * 解析Token
     */
    public Claims parseToken(String token) {
        return Jwts.parser()
            .verifyWith(getSigningKey())
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
    
    /**
     * 验证Token是否有效
     */
    public boolean validateToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
```

### 22.6 项目包结构规范

> 📌 **来源**: PRD 4.8.2节 | **技术栈**: Java Spring Boot 3.x + MyBatis-Plus

```
com.autowin.studio/
├── AutowinStudioApplication.java      # Spring Boot 启动类
│
├── config/                            # 配置类
│   ├── SecurityConfig.java            # Spring Security 配置
│   ├── WebMvcConfig.java             # Web MVC 配置（CORS等）
│   ├── RedisConfig.java              # Redis 配置
│   ├── RabbitMQConfig.java           # RabbitMQ 配置
│   └── MinioConfig.java              # MinIO 配置
│
├── common/                            # 公共模块
│   ├── result/                       # 统一响应结果
│   │   └── Result.java               # {code, message, data, timestamp}
│   ├── exception/                    # 异常处理
│   │   ├── BusinessException.java    # 业务异常
│   │   └── GlobalExceptionHandler.java # 全局异常处理器
│   ├── constants/                    # 常量定义
│   │   └── Constants.java
│   └── utils/                        # 工具类
│       ├── PasswordUtil.java         # 密码工具（22.3节）
│       ├── AESUtil.java              # AES加密工具（22.4节）
│       ├── JwtUtil.java              # JWT工具（22.5节）
│       └── SnowflakeIdWorker.java    # 雪花算法ID生成器
│
├── admin/                             # 管理后台模块（:8681）
│   ├── auth/                         # 认证模块
│   │   ├── AuthController.java       # 登录/登出 REST API
│   │   ├── AuthService.java          # 认证业务逻辑
│   │   └── LoginLogService.java      # 登录日志服务
│   ├── license/                      # License 授权管理
│   │   ├── LicenseController.java    # License 上传/验证 API
│   │   ├── LicenseService.java       # License 业务逻辑
│   │   └── LicenseGenerator.java     # .lic 文件生成器
│   ├── log/                          # 管理端日志中心
│   │   ├── LoginLogService.java      # 登录日志服务
│   │   └── OperationLogService.java  # 操作日志服务
│   ├── user/                         # 用户管理
│   │   ├── UserController.java
│   │   └── UserService.java
│   ├── org/                          # 组织管理
│   │   ├── OrgController.java
│   │   └── OrgService.java
│   └── system/                       # 系统配置
│       ├── SystemController.java
│       └── SystemService.java
│
├── client/                           # 客户端API模块（:8080）
│   ├── device/                       # 设备管理
│   │   ├── DeviceController.java
│   │   └── DeviceService.java
│   ├── policy/                       # 策略管理
│   │   ├── PolicyController.java
│   │   └── PolicyService.java
│   ├── notify/                       # 通知接口
│   │   ├── NotifyController.java
│   │   └── NotifyService.java
│   ├── update/                       # 更新检查
│   │   ├── UpdateController.java
│   │   └── UpdateService.java
│   └── download/                     # 下载服务
│       ├── DownloadController.java
│       └── DownloadService.java
│
├── paas/                             # PaaS平台模块（:8081）
│   ├── tenant/                       # 租户管理
│   │   ├── PaasTenantController.java
│   │   └── PaasTenantService.java
│   ├── quota/                        # 配额管理
│   │   ├── QuotaController.java
│   │   └── QuotaService.java
│   └── license/                      # License 管理
│       ├── PaasLicenseController.java
│       └── PaasLicenseService.java
│
├── dal/                              # 数据访问层
│   ├── config/                       # MyBatis 配置
│   │   └── MybatisPlusConfig.java    # 多租户拦截器（22.1节）
│   ├── entity/                       # 实体类（@TableName注解）
│   │   ├── User.java
│   │   ├── Organization.java
│   │   ├── Device.java
│   │   ├── Policy.java
│   │   └── ...
│   ├── mapper/                       # Mapper 接口
│   │   ├── UserMapper.java
│   │   ├── OrganizationMapper.java
│   │   └── ...
│   └── service/                      # Service 层
│       ├── impl/
│       └── ...
│
├── security/                         # 安全模块
│   ├── interceptor/                  # 拦截器
│   │   ├── JwtAuthInterceptor.java   # JWT认证拦截器
│   │   ├── TenantInterceptor.java    # 租户上下文拦截器（22.2节）
│   │   └── RateLimitInterceptor.java # 限流拦截器
│   ├── annotation/                   # 自定义注解
│   │   ├── RequirePermission.java    # 权限校验注解
│   │   └── RequireRole.java          # 角色校验注解
│   └── aspect/                       # AOP切面
│       ├── AuditAspect.java          # 审计日志切面
│       └── OperationLogAspect.java   # 操作日志切面
│
├── websocket/                        # WebSocket 模块
│   ├── WebSocketConfig.java          # WebSocket 配置
│   ├── PolicyPushHandler.java        # 策略推送处理器
│   └── DeviceStatusHandler.java      # 设备状态处理器
│
└── migration/                        # Flyway 迁移脚本
    └── resources/
        └── db/migration/
            ├── V1.0.0__init_schema.sql
            ├── V1.1.0__add_password_salt.sql
            ├── V1.2.0__add_license_tables.sql
            └── V1.3.0__add_log_tables.sql
```

---

*文档版本: 1.1.0 | 编写日期: 2026-05-28 | 更新: 新增第22章核心Java实现代码（从PRD迁移）*
