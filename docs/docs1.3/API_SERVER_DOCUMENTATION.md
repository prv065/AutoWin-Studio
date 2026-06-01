# AutoWin Studio v1.3 服务端API接口文档

**文档版本**: 1.2.0  
**编写日期**: 2026-06-01  
**API版本**: v1  
**Base URL**: `http://{host}:{port}`  
**规范**: RESTful API  

---

## 通用规范

### 响应格式

```json
{
    "code": 0,
    "message": "success",
    "data": {},
    "timestamp": 1716864000
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| code | Integer | 业务错误码，0=成功 |
| message | String | 错误描述 |
| data | Object | 响应数据 |
| timestamp | Long | 服务器时间戳(秒) |

### 分页响应格式

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "list": [],
        "total": 100,
        "page": 1,
        "pageSize": 20
    }
}
```

### 标准错误响应

| HTTP状态码 | 业务错误码 | 说明 |
|-----------|----------|------|
| 400 | 400001 | 请求参数错误 |
| 401 | 401001 | 未认证（Token缺失/过期） |
| 401 | AUTH_001 | 用户名或密码错误 |
| 401 | AUTH_002 | Token已过期 |
| 401 | AUTH_003 | Token无效 |
| 401 | AUTH_004 | 账户已被禁用 |
| 401 | AUTH_005 | 已达到最大登录设备数 |
| 401 | AUTH_006 | 密码已过期，请修改密码 |
| 401 | AUTH_007 | 非法设备 |
| 401 | AUTH_008 | 登录请求繁忙，请稍后重试 |
| 403 | AUTH_009 | 所属组织已被禁用 |
| 401 | AUTH_010 | 设备已解绑 |
| 403 | 403001 | 无权限访问 |
| 404 | 404001 | 资源不存在 |
| 409 | 409001 | 资源冲突（如用户名重复） |
| 409 | GROUP_001 | 用户组名称重复 |
| 410 | VERSION_001 | 版本已下架 |
| 403 | VERSION_002 | 灰度未命中 |
| 400 | ORG_001 | 组织深度超限 |
| 400 | ORG_002 | 组织下有用户，禁止删除 |
| 429 | 429001 | 请求频率超限 |
| 500 | 500001 | 服务器内部错误 |
| 507 | STORAGE_001 | 磁盘空间不足 |
| 503 | MONITOR_001 | 监控服务不可用 |

### 通用请求头

| Header | 必填 | 说明 |
|--------|------|------|
| Authorization | 是 | `Bearer {accessToken}` |
| Content-Type | 是 | `application/json` |
| X-Request-Id | 否 | 请求追踪ID |
| X-Client-Version | 否 | 客户端版本号 |

---

## 一、认证模块 API

### 1.1 获取加密配置

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-001 |
| 接口名称 | 获取加密配置 |
| 接口描述 | 客户端登录前获取AES加密密钥和IV向量 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/crypto-config` |
| 认证 | 不需要 |

**请求参数**: 无

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| keyId | String | 密钥标识 |
| aesKey | String | AES-256密钥(Base64编码) |
| iv | String | IV向量(Base64编码) |

**成功响应示例**:
```json
{
    "code": 0,
    "message": "success",
    "data": {
        "keyId": "key-20260528-001",
        "aesKey": "YXV0b3dpbi1hZXMta2V5LTI1Ni1iaXQ=",
        "iv": "emhhb2p1bmppZQAAAAAAAA=="
    }
}
```

**业务逻辑**:
1. 从 `encryption_keys` 表查询 `status=active` 的密钥
2. 返回最新活跃密钥
3. 密钥定期轮换，旧密钥标记为 `rotated`

---

### 1.2 客户端登录

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-002 |
| 接口名称 | 客户端登录 |
| 接口描述 | 桌面客户端用户登录，密码AES加密传输 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/api/v1/auth/client-login` |
| 认证 | 不需要 |

**请求参数**:

| 字段 | 类型 | 长度 | 必填 | 默认值 | 取值范围 | 说明 |
|------|------|------|------|--------|---------|------|
| keyId | String | 64 | 是 | - | - | 加密密钥ID |
| ciphertext | String | 1024 | 是 | - | - | AES加密后的密文(Base64) |
| timestamp | Long | - | 是 | - | - | 请求时间戳(秒) |
| nonce | String | 16 | 是 | - | - | 随机字符串，防重放 |
| deviceId | String | 128 | 是 | - | - | 设备硬件指纹 |
| deviceName | String | 128 | 否 | - | - | 设备名称 |
| platform | String | 32 | 是 | - | windows/ubuntu/macos | 平台 |
| osVersion | String | 64 | 否 | - | - | 操作系统版本 |
| clientVersion | String | 32 | 否 | - | - | 客户端版本号 |

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| accessToken | String | 访问令牌(JWT) |
| refreshToken | String | 刷新令牌 |
| expiresIn | Integer | AccessToken过期时间(秒) |
| userInfo | Object | 用户信息 |
| userInfo.id | Long | 用户ID |
| userInfo.username | String | 用户名 |
| userInfo.displayName | String | 显示名称 |
| userInfo.role | String | 角色 |
| userInfo.orgId | Long | 组织ID |
| userInfo.orgName | String | 组织名称 |
| userInfo.avatarUrl | String | 头像URL |
| permissions | Array | 权限列表 |

**成功响应示例**:
```json
{
    "code": 0,
    "message": "success",
    "data": {
        "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
        "refreshToken": "rt_abc123def456...",
        "expiresIn": 7200,
        "userInfo": {
            "id": 1,
            "username": "zhangsan",
            "displayName": "张三",
            "role": "operator",
            "orgId": 1,
            "orgName": "技术部",
            "avatarUrl": null
        },
        "permissions": ["policy:view", "device:view", "notification:view"]
    }
}
```

**业务逻辑**:
1. 验证 timestamp 在2分钟窗口内
2. 验证 nonce 未被使用过（Redis去重，TTL=2分钟）
3. 根据 keyId 查找密钥，AES-CBC解密，去掉前8字节随机前缀得到明文密码
4. 查询用户表，MD5(明文+salt)验证密码
5. 检查用户状态、组织状态
6. 检查设备数限制
7. 注册设备信息
8. 生成 JWT + RefreshToken
9. 写审计日志

**异常处理**:

| 错误码 | HTTP状态码 | 说明 | 解决方案 |
|--------|----------|------|---------|
| AUTH_001 | 401 | 用户名或密码错误 | 检查用户名和密码 |
| AUTH_004 | 401 | 账户已被禁用 | 联系管理员 |
| AUTH_005 | 401 | 已达到最大登录设备数 | 解绑旧设备后重试 |
| AUTH_006 | 401 | 密码已过期 | 修改密码后重试 |
| AUTH_009 | 403 | 所属组织已被禁用 | 联系管理员 |
| 400001 | 400 | 请求参数错误 | 检查请求参数 |
| 429001 | 429 | 登录频率超限 | 等待后重试 |

---

### 1.3 管理后台登录

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-003 |
| 接口名称 | 管理后台登录 |
| 接口描述 | 系统管理员登录管理后台 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/auth/login` |
| 认证 | 不需要 |

**请求参数**:

| 字段 | 类型 | 长度 | 必填 | 默认值 | 取值范围 | 说明 |
|------|------|------|------|--------|---------|------|
| keyId | String | 64 | 是 | - | - | 加密密钥ID |
| ciphertext | String | 1024 | 是 | - | - | AES加密后的密文(Base64) |
| timestamp | Long | - | 是 | - | - | 请求时间戳(秒) |
| nonce | String | 16 | 是 | - | - | 随机字符串 |

**响应数据**: 同客户端登录，userInfo中包含sys_admins表的字段

---

### 1.4 PaaS平台登录

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-004 |
| 接口名称 | PaaS平台登录 |
| 接口描述 | PaaS平台管理员登录 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/paas/api/v1/auth/login` |
| 认证 | 不需要 |

**请求参数**: 同管理后台登录

**响应数据**: 同客户端登录，userInfo中包含paas_admins表的字段

---

### 1.5 登出

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-005 |
| 接口名称 | 登出 |
| 接口描述 | 用户登出，Token加入黑名单 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/api/v1/auth/logout` |
| 认证 | 需要 |

**请求参数**: 无

**响应数据**: 无data字段

**业务逻辑**:
1. 将当前 accessToken 加入 Redis 黑名单，TTL=Token剩余有效期
2. 删除设备在线状态
3. 写审计日志

---

### 1.6 刷新Token

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-006 |
| 接口名称 | 刷新Token |
| 接口描述 | 使用RefreshToken获取新的AccessToken |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/api/v1/auth/refresh` |
| 认证 | 不需要 |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| refreshToken | String | 是 | 刷新令牌 |

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| accessToken | String | 新的访问令牌 |
| refreshToken | String | 新的刷新令牌 |
| expiresIn | Integer | 过期时间(秒) |

---

### 1.7 修改密码（PaaS管理员）

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-007 |
| 接口名称 | PaaS管理员修改密码 |
| 接口描述 | PaaS平台管理员登录后修改自己的密码，需校验旧密码 |
| 版本号 | v1 |
| HTTP方法 | PUT |
| URL路径 | `/paas/api/v1/auth/change-password` |
| 认证 | 需要（paas_admin） |

**请求参数**:

| 字段 | 类型 | 长度 | 必填 | 说明 |
|------|------|------|------|------|
| oldPasswordCiphertext | String | 1024 | 是 | 旧密码AES密文(Base64) |
| newPasswordCiphertext | String | 1024 | 是 | 新密码AES密文(Base64) |
| keyId | String | 64 | 是 | 加密密钥ID |
| timestamp | Long | - | 是 | 请求时间戳 |
| nonce | String | 16 | 是 | 随机字符串 |

**业务逻辑**:
1. 解密旧密码和新密码
2. 验证旧密码正确性
3. 验证新密码复杂度（正则：字母+符号+数字，≥8位）
4. 检查新密码不在最近5次历史密码中
5. 生成新salt，计算 MD5(新密码+新salt)
6. 更新密码和salt
7. 记录密码历史
8. 旧Token加入黑名单
9. 写审计日志

---

### 1.8 管理员重置用户密码

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUTH-008 |
| 接口名称 | 管理员重置用户密码 |
| 接口描述 | sysadmin/org_admin直接修改用户密码，无需旧密码 |
| 版本号 | v1 |
| HTTP方法 | PUT |
| URL路径 | `/admin/api/v1/users/:id/reset-password` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 长度 | 必填 | 说明 |
|------|------|------|------|------|
| newPasswordCiphertext | String | 1024 | 是 | 新密码AES密文(Base64) |
| keyId | String | 64 | 是 | 加密密钥ID |
| timestamp | Long | - | 是 | 请求时间戳 |
| nonce | String | 16 | 是 | 随机字符串 |

**业务逻辑**:
1. 解密新密码
2. 验证新密码复杂度
3. 检查新密码不在最近5次历史密码中
4. 生成新salt，计算MD5(新密码+新salt)
5. 更新密码和salt
6. 记录密码历史
7. 被修改用户的所有Token加入黑名单
8. 写审计日志

---

## 二、用户管理 API

### 2.1 用户列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-USER-001 |
| 接口名称 | 用户列表 |
| 接口描述 | 管理后台查询用户列表（分页/筛选） |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/users` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | Integer | 否 | 1 | 页码 |
| pageSize | Integer | 否 | 20 | 每页数量(1-100) |
| orgId | Long | 否 | - | 组织ID筛选 |
| role | String | 否 | - | 角色筛选 |
| status | Integer | 否 | - | 状态筛选：1=启用 0=禁用 |
| keyword | String | 否 | - | 用户名/显示名称搜索(前缀匹配) |

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| list | Array | 用户列表 |
| list[].id | Long | 用户ID |
| list[].username | String | 用户名 |
| list[].displayName | String | 显示名称 |
| list[].email | String | 邮箱 |
| list[].phone | String | 手机号 |
| list[].role | String | 角色 |
| list[].orgId | Long | 组织ID |
| list[].orgName | String | 组织名称 |
| list[].status | Integer | 状态 |
| list[].maxDevices | Integer | 最大设备数 |
| list[].lastLoginAt | String | 最后登录时间 |
| list[].createdAt | String | 创建时间 |
| total | Integer | 总数 |
| page | Integer | 当前页 |
| pageSize | Integer | 每页数量 |

---

### 2.2 创建用户

| 项目 | 说明 |
|------|------|
| 接口ID | API-USER-002 |
| 接口名称 | 创建用户 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/users` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 长度 | 必填 | 默认值 | 说明 |
|------|------|------|------|--------|------|
| orgId | Long | - | 是 | - | 所属组织ID |
| username | String | 64 | 是 | - | 用户名(组织内唯一) |
| passwordCiphertext | String | 1024 | 是 | - | 密码AES密文 |
| keyId | String | 64 | 是 | - | 加密密钥ID |
| timestamp | Long | - | 是 | - | 时间戳 |
| nonce | String | 16 | 是 | - | 随机字符串 |
| displayName | String | 64 | 否 | - | 显示名称 |
| email | String | 128 | 否 | - | 邮箱 |
| phone | String | 20 | 否 | - | 手机号 |
| role | String | 32 | 否 | operator | 角色 |
| maxDevices | Integer | - | 否 | 3 | 最大设备数 |

---

### 2.3 更新用户

| 项目 | 说明 |
|------|------|
| 接口ID | API-USER-003 |
| 接口名称 | 更新用户 |
| 版本号 | v1 |
| HTTP方法 | PUT |
| URL路径 | `/admin/api/v1/users/:id` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**: 同创建用户（passwordCiphertext可选，不传则不修改密码）

---

### 2.4 删除用户

| 项目 | 说明 |
|------|------|
| 接口ID | API-USER-004 |
| 接口名称 | 删除用户 |
| 版本号 | v1 |
| HTTP方法 | DELETE |
| URL路径 | `/admin/api/v1/users/:id` |
| 认证 | 需要（sysadmin） |

**业务逻辑**:
1. 检查用户是否有在线设备，有则先强制下线
2. 删除用户关联的设备记录
3. 删除用户组成员关系
4. 删除策略分配
5. 删除用户
6. 写审计日志

---

### 2.5 禁用/启用用户

| 项目 | 说明 |
|------|------|
| 接口ID | API-USER-005 |
| 接口名称 | 禁用/启用用户 |
| 版本号 | v1 |
| HTTP方法 | PUT |
| URL路径 | `/admin/api/v1/users/:id/status` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | Integer | 是 | 1=启用 0=禁用 |

**业务逻辑**: 禁用时将该用户所有Token加入黑名单，强制下线

---

## 三、组织架构 API

### 3.1 组织树

| 项目 | 说明 |
|------|------|
| 接口ID | API-ORG-001 |
| 接口名称 | 组织树 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/organizations/tree` |
| 认证 | 需要（sysadmin/org_admin） |

**响应数据**: 树形结构

```json
{
    "code": 0,
    "data": {
        "id": 1,
        "name": "总公司",
        "parentId": 0,
        "depth": 1,
        "status": 1,
        "children": [
            {
                "id": 2,
                "name": "技术部",
                "parentId": 1,
                "depth": 2,
                "status": 1,
                "children": []
            }
        ]
    }
}
```

---

### 3.2 创建组织

| 项目 | 说明 |
|------|------|
| 接口ID | API-ORG-002 |
| 接口名称 | 创建组织 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/organizations` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 长度 | 必填 | 说明 |
|------|------|------|------|------|
| parentId | Long | - | 是 | 父组织ID，0=顶级 |
| name | String | 128 | 是 | 组织名称 |
| description | String | 512 | 否 | 描述 |

**业务逻辑**:
1. 校验父组织存在且启用
2. 校验深度不超过5级（ORG_001）
3. 计算path
4. 创建组织
5. 初始化配额记录
6. 写审计日志

---

### 3.3 删除组织

| 项目 | 说明 |
|------|------|
| 接口ID | API-ORG-003 |
| 接口名称 | 删除组织 |
| 版本号 | v1 |
| HTTP方法 | DELETE |
| URL路径 | `/admin/api/v1/organizations/:id` |
| 认证 | 需要（sysadmin） |

**业务逻辑**:
1. 检查组织下是否有用户（ORG_002）
2. 检查组织下是否有子组织
3. 检查组织是否被策略/通知引用
4. 执行删除
5. 写审计日志

---

### 3.4 禁用/启用组织

| 项目 | 说明 |
|------|------|
| 接口ID | API-ORG-004 |
| 接口名称 | 禁用/启用组织 |
| 版本号 | v1 |
| HTTP方法 | PUT |
| URL路径 | `/admin/api/v1/organizations/:id/status` |
| 认证 | 需要（sysadmin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | Integer | 是 | 1=启用 0=禁用 |

**业务逻辑**: 禁用时该组织所有在线用户强制下线，Token加入黑名单

---

## 四、设备管理 API

### 4.1 设备列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEVICE-001 |
| 接口名称 | 设备列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/devices` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | Integer | 否 | 1 | 页码 |
| pageSize | Integer | 否 | 20 | 每页数量 |
| orgId | Long | 否 | - | 组织ID筛选 |
| userId | Long | 否 | - | 用户ID筛选 |
| platform | String | 否 | - | 平台筛选 |
| status | String | 否 | - | 状态筛选：online/offline/disabled |
| keyword | String | 否 | - | 设备名/IP搜索 |

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| list[].id | Long | 设备记录ID |
| list[].deviceId | String | 设备硬件指纹 |
| list[].deviceName | String | 设备名称 |
| list[].platform | String | 平台 |
| list[].osVersion | String | 操作系统版本 |
| list[].appVersion | String | 客户端版本 |
| list[].cpuModel | String | CPU型号 |
| list[].cpuUsage | Decimal | CPU使用率(%) |
| list[].memoryTotal | Long | 总内存(字节) |
| list[].memoryUsed | Long | 已用内存(字节) |
| list[].diskTotal | Long | 总磁盘(字节) |
| list[].diskUsed | Long | 已用磁盘(字节) |
| list[].ipAddress | String | IP地址 |
| list[].status | String | 状态 |
| list[].userId | Long | 绑定用户ID |
| list[].username | String | 绑定用户名 |
| list[].orgName | String | 所属组织 |
| list[].lastHeartbeatAt | String | 最后心跳时间 |
| list[].boundAt | String | 绑定时间 |

---

### 4.2 设备详情

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEVICE-002 |
| 接口名称 | 设备详情 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/devices/:id` |
| 认证 | 需要（sysadmin/org_admin） |

---

### 4.3 解绑设备

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEVICE-003 |
| 接口名称 | 解绑设备 |
| 版本号 | v1 |
| HTTP方法 | DELETE |
| URL路径 | `/admin/api/v1/devices/:id` |
| 认证 | 需要（sysadmin/org_admin） |

**业务逻辑**:
1. 将设备状态设为disabled
2. 删除Redis在线状态
3. 该设备Token加入黑名单
4. 写审计日志

---

### 4.4 批量解绑设备

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEVICE-004 |
| 接口名称 | 批量解绑设备 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/devices/batch-unbind` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| deviceIds | Array<Long> | 是 | 设备ID列表(最多500) |

---

### 4.5 设备心跳

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEVICE-005 |
| 接口名称 | 设备心跳 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/api/v1/devices/heartbeat` |
| 认证 | 需要（用户Token） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| cpuUsage | Decimal | 否 | CPU使用率(%) |
| memoryUsed | Long | 否 | 已用内存(字节) |
| diskUsed | Long | 否 | 已用磁盘(字节) |

**业务逻辑**:
1. 更新Redis设备在线状态（TTL=90秒）
2. 更新MySQL设备硬件参数
3. 检查是否有待推送的策略变更

---

## 五、通知管理 API

### 5.1 通知列表（管理后台）

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-001 |
| 接口名称 | 通知列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/notifications` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | Integer | 否 | 1 | 页码 |
| pageSize | Integer | 否 | 20 | 每页数量 |
| type | String | 否 | - | 类型筛选 |
| level | String | 否 | - | 等级筛选 |
| status | String | 否 | - | 状态筛选 |
| keyword | String | 否 | - | 标题搜索 |

---

### 5.2 创建通知

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-002 |
| 接口名称 | 创建通知 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/notifications` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 长度 | 必填 | 默认值 | 说明 |
|------|------|------|------|--------|------|
| title | String | 128 | 是 | - | 通知标题 |
| content | String | 65536 | 是 | - | 富文本内容 |
| type | String | 32 | 否 | system | 类型：system/activity/security/maintenance |
| level | String | 32 | 否 | normal | 等级：normal/important/urgent |
| isPinned | Boolean | - | 否 | false | 是否置顶 |
| publishAt | String | - | 否 | - | 定时发布时间(ISO8601) |
| expireAt | String | - | 否 | - | 过期时间(ISO8601) |
| targets | Array | - | 是 | - | 发布目标列表 |
| targets[].type | String | 32 | 是 | - | all/org/user/group |
| targets[].id | Long | - | 否 | 0 | 目标ID(type=all时为0) |
| attachments | Array | - | 否 | [] | 附件列表(已上传的文件ID) |

---

### 5.3 发布通知

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-003 |
| 接口名称 | 发布通知 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/notifications/:id/publish` |
| 认证 | 需要（sysadmin/org_admin） |

**业务逻辑**:
1. 校验通知状态为draft或scheduled
2. 置顶数量检查（最多3条）
3. 计算目标用户列表
4. 更新状态为published
5. 发送到RabbitMQ扇出交换机
6. 各通道消费者异步推送

---

### 5.4 撤回通知

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-004 |
| 接口名称 | 撤回通知 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/notifications/:id/revoke` |
| 认证 | 需要（sysadmin/org_admin） |

---

### 5.5 通知阅读统计

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-005 |
| 接口名称 | 通知阅读统计 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/notifications/:id/stats` |
| 认证 | 需要（sysadmin/org_admin） |

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| totalTargetCount | Integer | 目标用户总数 |
| readCount | Integer | 已读用户数 |
| readRate | Decimal | 阅读率(%) |
| pushStats | Object | 各通道推送统计 |

---

### 5.6 客户端获取通知列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-006 |
| 接口名称 | 客户端通知列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/notifications` |
| 认证 | 需要（用户Token） |

**请求参数**:

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | Integer | 否 | 1 | 页码 |
| pageSize | Integer | 否 | 20 | 每页数量 |
| type | String | 否 | - | 类型筛选 |
| unreadOnly | Boolean | 否 | false | 仅未读 |

---

### 5.7 标记通知已读

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-007 |
| 接口名称 | 标记通知已读 |
| 版本号 | v1 |
| HTTP方法 | PUT |
| URL路径 | `/api/v1/notifications/:id/read` |
| 认证 | 需要（用户Token） |

---

### 5.8 未读通知数量

| 项目 | 说明 |
|------|------|
| 接口ID | API-NOTIFY-008 |
| 接口名称 | 未读通知数量 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/notifications/unread-count` |
| 认证 | 需要（用户Token） |

**响应数据**:

```json
{
    "code": 0,
    "data": {
        "count": 5,
        "urgentCount": 1
    }
}
```

---

## 六、客户端分发 API

### 6.1 版本列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEPLOY-001 |
| 接口名称 | 版本列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/versions` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | Integer | 否 | 1 | 页码 |
| pageSize | Integer | 否 | 20 | 每页数量 |
| platform | String | 否 | - | 平台筛选 |
| status | String | 否 | - | 状态筛选 |

---

### 6.2 创建版本（上传安装包）

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEPLOY-002 |
| 接口名称 | 创建版本 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/versions` |
| 认证 | 需要（sysadmin） |
| Content-Type | multipart/form-data |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| version | String | 是 | 版本号(如1.3.0) |
| platform | String | 是 | 平台：windows/ubuntu/macos |
| file | File | 是 | 安装包文件 |
| changelog | String | 是 | 更新日志(Markdown) |
| isForce | Boolean | 否 | 是否强制更新(默认false) |
| grayscaleMode | String | 否 | 灰度模式(默认all) |
| grayscalePercentage | Integer | 否 | 灰度百分比(1-100) |

**业务逻辑**:
1. 上传文件到MinIO
2. 计算SHA256
3. 创建版本记录(状态=draft)
4. 写审计日志

---

### 6.3 发布版本

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEPLOY-003 |
| 接口名称 | 发布版本 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/versions/:id/publish` |
| 认证 | 需要（sysadmin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| targets | Array | 否 | 发布目标(灰度模式为user_group时必填) |
| targets[].type | String | 是 | org/user/group |
| targets[].id | Long | 是 | 目标ID |

---

### 6.4 下架版本

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEPLOY-004 |
| 接口名称 | 下架版本 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/versions/:id/offline` |
| 认证 | 需要（sysadmin） |

---

### 6.5 灰度操作

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEPLOY-005 |
| 接口名称 | 灰度暂停/继续/回滚 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/versions/:id/grayscale/:action` |
| 认证 | 需要（sysadmin） |

**路径参数**: action = `pause` / `resume` / `rollback`

---

### 6.6 客户端更新检查

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEPLOY-006 |
| 接口名称 | 更新检查 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/client/update/check` |
| 认证 | 不需要（支持未登录检查） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| platform | String | 是 | 平台 |
| currentVersion | String | 是 | 当前版本号 |

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| hasUpdate | Boolean | 是否有更新 |
| version | String | 最新版本号 |
| changelog | String | 更新日志(Markdown) |
| downloadUrl | String | 下载URL |
| fileSize | Long | 文件大小(字节) |
| sha256 | String | SHA256校验值 |
| isForce | Boolean | 是否强制更新 |
| grayscaleMode | String | 灰度模式 |

**成功响应示例**:
```json
{
    "code": 0,
    "data": {
        "hasUpdate": true,
        "version": "1.3.0",
        "changelog": "## v1.3.0\n- 新增通知系统\n- 优化设备管理",
        "downloadUrl": "/api/v1/download/versions/5/file",
        "fileSize": 89128960,
        "sha256": "abc123def456...",
        "isForce": false,
        "grayscaleMode": "all"
    }
}
```

---

### 6.7 下载安装包

| 项目 | 说明 |
|------|------|
| 接口ID | API-DEPLOY-007 |
| 接口名称 | 下载安装包 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/download/versions/:id/file` |
| 认证 | 不需要（公开下载） |

**请求头**:

| Header | 说明 |
|--------|------|
| Range | 断点续传：`bytes=40108032-` |

**响应**: 文件流（支持Range断点续传）

---

## 七、策略管理 API

### 7.1 策略列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-POLICY-001 |
| 接口名称 | 策略列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/policies` |
| 认证 | 需要（sysadmin/org_admin） |

---

### 7.2 创建策略

| 项目 | 说明 |
|------|------|
| 接口ID | API-POLICY-002 |
| 接口名称 | 创建策略 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/policies` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | String | 是 | 策略名称 |
| type | String | 是 | 策略类型 |
| config | Object | 是 | 策略配置(JSON) |
| description | String | 否 | 描述 |
| priority | Integer | 否 | 优先级(默认0) |
| targets | Array | 是 | 分配目标 |

---

### 7.3 客户端获取策略

| 项目 | 说明 |
|------|------|
| 接口ID | API-POLICY-003 |
| 接口名称 | 客户端获取策略 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/policies` |
| 认证 | 需要（用户Token） |

**响应数据**: 按优先级排序的策略列表，同类型策略取优先级最高的

---

## 八、用户组 API

### 8.1 用户组列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-GROUP-001 |
| 接口名称 | 用户组列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/groups` |
| 认证 | 需要（sysadmin/org_admin） |

---

### 8.2 创建用户组

| 项目 | 说明 |
|------|------|
| 接口ID | API-GROUP-002 |
| 接口名称 | 创建用户组 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/groups` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| orgId | Long | 是 | 所属组织ID |
| name | String | 是 | 用户组名称 |
| type | String | 是 | static/dynamic |
| conditions | Object | 否 | 动态组条件(type=dynamic时必填) |
| icon | String | 否 | 图标标识 |
| description | String | 否 | 描述 |
| memberIds | Array<Long> | 否 | 静态组成员ID列表 |

---

### 8.3 添加/移除组成员

| 项目 | 说明 |
|------|------|
| 接口ID | API-GROUP-003 |
| 接口名称 | 添加组成员 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/groups/:id/members` |
| 认证 | 需要（sysadmin/org_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userIds | Array<Long> | 是 | 用户ID列表(最多500) |

---

### 8.4 刷新动态组

| 项目 | 说明 |
|------|------|
| 接口ID | API-GROUP-004 |
| 接口名称 | 刷新动态组 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/v1/groups/:id/refresh` |
| 认证 | 需要（sysadmin/org_admin） |

---

## 九、系统监控 API

### 9.1 服务状态

| 项目 | 说明 |
|------|------|
| 接口ID | API-MONITOR-001 |
| 接口名称 | 服务状态 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/monitor/status` |
| 认证 | 需要（sysadmin） |

**响应数据**:

| 字段 | 类型 | 说明 |
|------|------|------|
| services | Array | 服务列表 |
| services[].name | String | 服务名称 |
| services[].status | String | 状态：running/stopped/error |
| services[].uptime | Long | 运行时间(秒) |
| services[].port | Integer | 端口号 |
| services[].memoryUsage | Long | 内存使用(字节) |
| services[].cpuUsage | Decimal | CPU使用率(%) |

---

### 9.2 告警列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-MONITOR-002 |
| 接口名称 | 告警列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/monitor/alerts` |
| 认证 | 需要（sysadmin） |

---

## 十、审计日志 API

### 10.1 审计日志列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-AUDIT-001 |
| 接口名称 | 审计日志列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/v1/audit-logs` |
| 认证 | 需要（sysadmin） |

**请求参数**:

| 字段 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | Integer | 否 | 1 | 页码 |
| pageSize | Integer | 否 | 20 | 每页数量 |
| action | String | 否 | - | 操作类型筛选 |
| resource | String | 否 | - | 资源类型筛选 |
| userType | String | 否 | - | 用户类型筛选 |
| startTime | String | 否 | - | 开始时间(ISO8601) |
| endTime | String | 否 | - | 结束时间(ISO8601) |

---

## 十一、App端 API

### 11.1 App登录

| 项目 | 说明 |
|------|------|
| 接口ID | API-APP-001 |
| 接口名称 | App登录 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/api/v1/app/auth/login` |
| 认证 | 不需要 |

**请求参数**: 同客户端登录，增加以下字段：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| pushToken | String | 否 | 推送Token(APNs/FCM) |
| pushPlatform | String | 否 | apns/fcm |

---

### 11.2 App设备注册

| 项目 | 说明 |
|------|------|
| 接口ID | API-APP-002 |
| 接口名称 | App设备注册 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/api/v1/app/devices/register` |
| 认证 | 需要（用户Token） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| pushToken | String | 是 | 推送Token |
| pushPlatform | String | 是 | apns/fcm |

---

### 11.3 App获取功能列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-APP-003 |
| 接口名称 | App获取可用功能列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/app/features` |
| 认证 | 需要（用户Token） |

---

### 11.4 App推送设置

| 项目 | 说明 |
|------|------|
| 接口ID | API-APP-004 |
| 接口名称 | App推送设置 |
| 版本号 | v1 |
| HTTP方法 | GET/PUT |
| URL路径 | `/api/v1/app/push/settings` |
| 认证 | 需要（用户Token） |

---

### 11.5 App消息列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-APP-005 |
| 接口名称 | App消息列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/api/v1/app/messages` |
| 认证 | 需要（用户Token） |

---

## 十二、PaaS平台 API

### 12.1 租户列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-PAAS-001 |
| 接口名称 | 租户列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/paas/api/v1/tenants` |
| 认证 | 需要（paas_admin） |

---

### 12.2 创建租户

| 项目 | 说明 |
|------|------|
| 接口ID | API-PAAS-002 |
| 接口名称 | 创建租户 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/paas/api/v1/tenants` |
| 认证 | 需要（paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | String | 是 | 租户名称 |
| maxUsers | Integer | 否 | 最大用户数(默认100) |
| maxDevices | Integer | 否 | 最大设备数(默认500) |
| maxStorageMb | Integer | 否 | 最大存储空间(默认10240) |
| adminUsername | String | 是 | 管理员用户名 |
| adminPasswordCiphertext | String | 是 | 管理员密码密文 |
| keyId | String | 是 | 加密密钥ID |
| timestamp | Long | 是 | 时间戳 |
| nonce | String | 是 | 随机字符串 |

**业务逻辑**:
1. 创建组织记录
2. 初始化配额记录
3. 创建org_admin账户
4. 写审计日志

---

### 12.3 租户配额

| 项目 | 说明 |
|------|------|
| 接口ID | API-PAAS-003 |
| 接口名称 | 租户配额管理 |
| 版本号 | v1 |
| HTTP方法 | GET/PUT |
| URL路径 | `/paas/api/v1/tenants/:id/quota` |
| 认证 | 需要（paas_admin） |

---

### 12.4 租户统计

| 项目 | 说明 |
|------|------|
| 接口ID | API-PAAS-004 |
| 接口名称 | 租户数据统计 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/paas/api/v1/tenants/:id/stats` |
| 认证 | 需要（paas_admin） |

---

## 十三、License 授权管理 API

### 13.1 获取设备机器码

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-001 |
| 接口名称 | 获取设备机器码 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/paas/api/v1/license/machine-code` |
| 认证 | 需要（paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| boardSerial | String | 否 | 主板序列号 |
| cpuId | String | 否 | CPU序列号 |
| macAddr | String | 否 | MAC地址 |
| diskSerial | String | 否 | 磁盘序列号 |

**业务逻辑**:
1. 验证硬件信息完整性（4项至少3项非空）
2. 计算 SHA-256 哈希生成机器码
3. 返回机器码

**成功响应**:

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "machineCode": "a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456",
        "hardwareInfo": {
            "boardSerial": "PF1ABCDEF",
            "cpuId": "BFEBFBFF000906EA",
            "macAddr": "00:1A:2B:3C:4D:5E",
            "diskSerial": "WD-WMC4N0K12345"
        }
    }
}
```

**异常响应**:

| 错误码 | HTTP状态码 | 说明 |
|--------|----------|------|
| `LIC_003` | 400 | 硬件信息不足（少于3项） |

---

### 13.2 上传授权文件

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-002 |
| 接口名称 | 上传授权文件 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/paas/api/v1/license/upload` |
| 认证 | 需要（paas_admin） |
| Content-Type | `multipart/form-data` |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | File | 是 | .lic 授权文件，不超过1MB |

**业务逻辑**:
1. 验证文件格式和大小
2. Base64 解码
3. AES 解密获取授权内容
4. RSA 公钥验签
5. 解析授权信息
6. 校验有效性（签名、有效期、完整性）
7. 写入 licenses 表
8. 记录 license_change_log

**成功响应**:

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "licenseId": "LIC-20260528-001",
        "machineCode": "a1b2c3d4e5f6...",
        "contactName": "张三",
        "contactPhone": "13800138000",
        "maxUsers": 100,
        "maxDevices": 500,
        "validFrom": "2026-05-28",
        "validTo": "2027-05-28",
        "modules": ["nettools", "testtools", "monitor", "device_mgmt"],
        "status": "active"
    }
}
```

**异常响应**:

| 错误码 | HTTP状态码 | 说明 |
|--------|----------|------|
| `LIC_002` | 403 | 授权文件无效（签名验证失败） |
| `LIC_007` | 400 | 文件格式/大小不符合要求 |
| `LIC_008` | 409 | 授权已存在（重复上传） |
| `LIC_001` | 403 | 授权已过期 |

---

### 13.3 获取当前授权信息

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-003 |
| 接口名称 | 获取当前授权信息 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/paas/api/v1/license/info` |
| 认证 | 需要（paas_admin） |

**成功响应**:

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "licenseId": "LIC-20260528-001",
        "machineCode": "a1b2c3d4e5f6...",
        "contactName": "张三",
        "contactPhone": "13800138000",
        "maxUsers": 100,
        "maxDevices": 500,
        "allocatedUsers": 65,
        "allocatedDevices": 320,
        "remainingUsers": 25,
        "remainingDevices": 130,
        "usagePercent": {
            "users": 65,
            "devices": 64
        },
        "validFrom": "2026-05-28",
        "validTo": "2027-05-28",
        "daysRemaining": 365,
        "modules": ["nettools", "testtools", "monitor", "device_mgmt"],
        "status": "active",
        "lastVerifiedAt": "2026-05-28T10:00:00"
    }
}
```

---

### 13.4 授权额度分配

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-004 |
| 接口名称 | 授权额度分配 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/paas/api/v1/license/allocations` |
| 认证 | 需要（paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| orgId | Long | 是 | 租户组织ID |
| allocatedUsers | Integer | 是 | 分配用户数 |
| allocatedDevices | Integer | 是 | 分配设备数 |
| allocatedModules | Array | 是 | 分配功能模块列表 |
| validTo | String | 是 | 分配有效期截止(yyyy-MM-dd) |

**业务逻辑**:
1. 检查总授权剩余额度是否足够
2. 检查分配额度是否超过总授权模块范围
3. 检查有效期是否超过总授权有效期
4. 写入 license_allocations 表
5. 更新 licenses 表的 allocated_users/allocated_devices
6. 记录审计日志

**异常响应**:

| 错误码 | HTTP状态码 | 说明 |
|--------|----------|------|
| `LIC_009` | 400 | 额度分配超出总授权剩余 |
| `LIC_005` | 403 | 用户数超额 |
| `LIC_006` | 403 | 设备数超额 |
| `LIC_004` | 403 | 功能模块未授权 |

---

### 13.5 更新授权额度分配

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-005 |
| 接口名称 | 更新授权额度分配 |
| 版本号 | v1 |
| HTTP方法 | PUT |
| URL路径 | `/paas/api/v1/license/allocations/:id` |
| 认证 | 需要（paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| allocatedUsers | Integer | 否 | 新分配用户数（仅可增加） |
| allocatedDevices | Integer | 否 | 新分配设备数（仅可增加） |
| allocatedModules | Array | 否 | 新分配功能模块列表 |

**业务逻辑**:
1. 验证新额度 ≥ 当前已使用额度
2. 验证新额度不超过总授权剩余
3. 更新 license_allocations 表
4. 更新 licenses 表的汇总数据
5. 记录审计日志

---

### 13.6 获取授权分配列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-006 |
| 接口名称 | 获取授权分配列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/paas/api/v1/license/allocations` |
| 认证 | 需要（paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |
| status | String | 否 | 分配状态筛选 |

---

### 13.7 撤销授权

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-007 |
| 接口名称 | 撤销授权 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/paas/api/v1/license/revoke` |
| 认证 | 需要（paas_admin） |

**业务逻辑**:
1. 更新 licenses 表状态为 `revoked`
2. 更新所有 license_allocations 状态为 `revoked`
3. 通过 WSS 推送强制下线消息给所有在线用户
4. 所有用户 JWT Token 加入 Redis 黑名单
5. 记录审计日志

---

### 13.8 授权变更历史

| 项目 | 说明 |
|------|------|
| 接口ID | API-LICENSE-008 |
| 接口名称 | 授权变更历史 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/paas/api/v1/license/change-log` |
| 认证 | 需要（paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |
| changeType | String | 否 | 变更类型筛选 |

---

## 十四、用户批量导入 API

### 14.1 下载导入模板

| 项目 | 说明 |
|------|------|
| 接口ID | API-IMPORT-001 |
| 接口名称 | 下载导入模板 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/users/import/template` |
| 认证 | 需要（org_admin/sysadmin） |

**业务逻辑**:
1. 生成包含表头、示例数据、数据验证、说明Sheet的标准模板
2. 以流方式返回 .xlsx 文件

**成功响应**: Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

---

### 14.2 上传导入文件

| 项目 | 说明 |
|------|------|
| 接口ID | API-IMPORT-002 |
| 接口名称 | 上传导入文件 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/users/import` |
| 认证 | 需要（org_admin/sysadmin） |
| Content-Type | `multipart/form-data` |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | File | 是 | Excel文件(.xlsx/.xls)，不超过5MB |
| forceImport | Boolean | 否 | 是否跳过错误行强制导入有效数据，默认false |

**业务逻辑**:
1. 验证文件格式和大小
2. 使用 EasyExcel 解析文件
3. 逐行数据校验（格式、必填、重复）
4. ≤100条：同步导入，直接返回结果
5. >100条：异步导入，返回任务ID

**成功响应（同步）**:

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "taskId": null,
        "mode": "sync",
        "totalRows": 50,
        "successCount": 45,
        "failCount": 3,
        "skipCount": 2,
        "errors": [
            {
                "row": 5,
                "username": "test",
                "errorType": "format_error",
                "errorMessage": "用户名格式不正确",
                "suggestion": "用户名需3-32字符，字母开头"
            }
        ],
        "errorReportUrl": "/admin/api/users/import/errors/20260528_103000"
    }
}
```

**成功响应（异步）**:

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "taskId": "imp-20260528-abc123",
        "mode": "async",
        "status": "parsing",
        "totalRows": 0,
        "successCount": 0,
        "failCount": 0,
        "skipCount": 0,
        "progressUrl": "/admin/api/users/import/imp-20260528-abc123/progress"
    }
}
```

**异常响应**:

| 错误码 | HTTP状态码 | 说明 |
|--------|----------|------|
| `IMPORT_001` | 400 | 文件格式不支持 |
| `IMPORT_002` | 400 | 文件大小超限 |
| `IMPORT_003` | 400 | 模板格式不匹配 |
| `IMPORT_004` | 400 | 数据行数超限 |
| `IMPORT_005` | 400 | 全部数据校验失败 |
| `IMPORT_007` | 503 | 导入服务繁忙 |

---

### 14.3 查询导入进度

| 项目 | 说明 |
|------|------|
| 接口ID | API-IMPORT-003 |
| 接口名称 | 查询导入进度 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/users/import/:taskId/progress` |
| 认证 | 需要（org_admin/sysadmin） |

**成功响应**:

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "taskId": "imp-20260528-abc123",
        "status": "importing",
        "totalRows": 300,
        "successCount": 180,
        "failCount": 5,
        "skipCount": 2,
        "progress": 62,
        "estimatedTimeRemaining": 8
    }
}
```

---

### 14.4 下载错误报告

| 项目 | 说明 |
|------|------|
| 接口ID | API-IMPORT-004 |
| 接口名称 | 下载错误报告 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/users/import/:taskId/errors` |
| 认证 | 需要（org_admin/sysadmin） |

**成功响应**: Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

---

### 14.5 导入历史列表

| 项目 | 说明 |
|------|------|
| 接口ID | API-IMPORT-005 |
| 接口名称 | 导入历史列表 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/users/import/history` |
| 认证 | 需要（org_admin/sysadmin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |
| status | String | 否 | 任务状态筛选 |

---

## 十五、管理端日志中心 API

### 15.1 登录日志查询

| 项目 | 说明 |
|------|------|
| 接口ID | API-LOG-001 |
| 接口名称 | 登录日志查询 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/logs/login` |
| 认证 | 需要（sysadmin/admin/paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startTime | String | 否 | 开始时间(yyyy-MM-dd HH:mm:ss) |
| endTime | String | 否 | 结束时间(yyyy-MM-dd HH:mm:ss) |
| userType | String | 否 | 用户类型筛选 |
| loginResult | String | 否 | 登录结果筛选 |
| keyword | String | 否 | 关键字搜索(用户名/设备名/IP) |
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |

**成功响应**:

```json
{
    "code": 0,
    "message": "success",
    "data": {
        "total": 1234,
        "page": 1,
        "pageSize": 20,
        "list": [
            {
                "id": 1001,
                "username": "sysadmin",
                "userType": "sysadmin",
                "displayName": "系统管理员",
                "deviceName": "Win-PC01",
                "loginTime": "2026-05-28T10:30:00",
                "logoutTime": null,
                "ipAddress": "192.168.1.100",
                "clientVersion": null,
                "browserInfo": "Chrome/120.0",
                "loginResult": "success",
                "port": "8681"
            }
        ]
    }
}
```

---

### 15.2 登录日志统计

| 项目 | 说明 |
|------|------|
| 接口ID | API-LOG-002 |
| 接口名称 | 登录日志统计 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/logs/login/stats` |
| 认证 | 需要（sysadmin/admin/paas_admin） |

**成功响应**:

```json
{
    "code": 0,
    "data": {
        "todayTotal": 156,
        "todaySuccess": 148,
        "todayFailed": 8,
        "uniqueUsers": 12,
        "uniqueIPs": 15,
        "abnormalIPs": [
            { "ip": "203.0.113.50", "failCount": 7, "lastAttempt": "2026-05-28T09:55:00" }
        ]
    }
}
```

---

### 15.3 操作日志查询

| 项目 | 说明 |
|------|------|
| 接口ID | API-LOG-003 |
| 接口名称 | 操作日志查询 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/logs/operations` |
| 认证 | 需要（sysadmin/admin/paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| startTime | String | 否 | 开始时间 |
| endTime | String | 否 | 结束时间 |
| operatorName | String | 否 | 操作人筛选 |
| module | String | 否 | 模块筛选 |
| action | String | 否 | 操作类型筛选 |
| result | String | 否 | 结果筛选 |
| page | Integer | 否 | 页码，默认1 |
| pageSize | Integer | 否 | 每页条数，默认20 |

**成功响应**:

```json
{
    "code": 0,
    "data": {
        "total": 5678,
        "page": 1,
        "pageSize": 20,
        "list": [
            {
                "id": 5001,
                "operatorName": "sysadmin",
                "operatorType": "sysadmin",
                "action": "create",
                "module": "user",
                "targetName": "张三",
                "result": "success",
                "durationMs": 120,
                "ipAddress": "192.168.1.100",
                "port": "8681",
                "createdAt": "2026-05-28T10:30:00"
            }
        ]
    }
}
```

---

### 15.4 操作日志统计

| 项目 | 说明 |
|------|------|
| 接口ID | API-LOG-004 |
| 接口名称 | 操作日志统计 |
| 版本号 | v1 |
| HTTP方法 | GET |
| URL路径 | `/admin/api/logs/operations/stats` |
| 认证 | 需要（sysadmin/admin/paas_admin） |

**成功响应**:

```json
{
    "code": 0,
    "data": {
        "todayTotal": 234,
        "todaySuccess": 228,
        "todayFailed": 4,
        "todayPartial": 2,
        "avgDurationMs": 156,
        "activeOperators": 5
    }
}
```

---

### 15.5 日志导出

| 项目 | 说明 |
|------|------|
| 接口ID | API-LOG-005 |
| 接口名称 | 日志导出 |
| 版本号 | v1 |
| HTTP方法 | POST |
| URL路径 | `/admin/api/logs/export` |
| 认证 | 需要（sysadmin/admin/paas_admin） |

**请求参数**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| logType | String | 是 | 日志类型：`login` / `operation` |
| startTime | String | 是 | 开始时间 |
| endTime | String | 是 | 结束时间 |
| filters | Object | 否 | 筛选条件（同查询接口） |

**成功响应**: Content-Type: `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`

---

## 十六、前端 API 联调说明

### 16.1 前端 API 通信架构

管理后台前端（Vue 3 + Element Plus）通过统一的 Axios 请求层与后端 API 通信，源码位于 `admin-frontend/src/api/index.js`。

### 16.2 请求认证机制

| 机制 | 说明 |
|------|------|
| JWT Token | 登录成功后获取 accessToken，存入 Pinia Store + localStorage |
| 请求拦截 | Axios 拦截器自动在 Header 中注入 `Authorization: Bearer {token}` |
| Token 刷新 | accessToken 过期时自动使用 refreshToken 刷新，刷新失败跳转登录页 |
| 登录加密 | 密码使用 AES-CBC 加密传输，密钥从 `/api/auth/crypto-config` 获取 |

### 16.3 前端 API 模块与后端接口映射

| 前端 API 模块 | 后端接口模块 | 接口数量 | 联调状态 |
|---------------|-------------|---------|---------|
| authApi | 认证模块 (一) | 8 | ✅ 已联调 |
| userApi | 用户管理 (二) | 5 | ✅ 已联调 |
| orgApi | 组织架构 (三) | 4 | ✅ 已联调 |
| deviceApi | 设备管理 (四) | 5 | ✅ 已联调 |
| notificationApi | 通知管理 (五) | 8 | ✅ 已联调 |
| versionApi | 客户端分发 (六) | 7 | ✅ 已联调 |
| policyApi | 策略管理 (七) | 3 | ✅ 已联调 |
| userGroupApi | 用户组 (八) | 4 | ✅ 已联调 |
| monitorApi | 系统监控 (九) | 2 | ✅ 已联调 |
| logApi | 审计日志 (十) | 5 | ✅ 已联调 |
| appApi | App端 (十一) | 5 | ✅ 已联调 |
| tenantApi | PaaS平台 (十二) | 4 | ✅ 已联调 |
| licenseApi | License管理 (十三) | 8 | ✅ 已联调 |
| importApi | 批量导入 (十四) | 5 | ✅ 已联调 |
| logCenterApi | 日志中心 (十五) | 5 | ✅ 已联调 |
| dashboardApi | 仪表盘 | 3 | ✅ 已联调 |
| configApi | 系统配置 | 4 | ✅ 已联调 |
| fileApi | 文件管理 | 5 | ✅ 已联调 |
| pluginApi | 插件管理 | 5 | ✅ 已联调 |

### 16.4 WebSocket 实时通信

| 项目 | 说明 |
|------|------|
| 连接地址 | `ws://{host}:{port}/ws?token={accessToken}` |
| 客户端实现 | `admin-frontend/src/utils/websocket.js` |
| 重连策略 | 指数退避 1s→30s，最多重试 10 次 |
| 事件类型 | `notification`（新通知）、`alert`（告警）、`device_status`（设备状态变更） |
| 离线消息 | 重连后自动拉取离线期间的消息 |

### 16.5 前端页面与 API 调用关系

| 前端页面 | 主要调用的 API 模块 | 核心接口 |
|---------|-------------------|---------|
| LoginView | authApi | login, getCryptoConfig |
| DashboardView | dashboardApi, monitorApi | getOverview, getServiceStatus |
| UserList | userApi, orgApi, importApi | list, create, update, delete |
| OrgList | orgApi | getTree, create, delete |
| UserGroupList | userGroupApi, userApi | list, create, addMembers |
| DeviceList | deviceApi | list, detail, unbind |
| PolicyList | policyApi | list, create |
| AlertList | monitorApi | getAlerts |
| MonitorView | monitorApi | getServiceStatus |
| NotificationList | notificationApi | list, create, publish |
| LicenseList | licenseApi | getInfo, upload, allocate |
| LogCenter | logCenterApi | queryLoginLogs, queryOperationLogs |
| ConfigView | configApi | get, update |
| FileList | fileApi | list, upload, delete |
| VersionList | versionApi | list, create, publish |
| ImportView | importApi | upload, getProgress |
| PluginList | pluginApi | list, install, configure |

### 16.6 错误处理策略

| 场景 | 处理方式 |
|------|---------|
| 401 Token 过期 | 自动刷新 Token，刷新失败跳转登录页 |
| 403 权限不足 | ElMessage 错误提示 + 禁止操作 |
| 404 资源不存在 | ElMessage 提示 + 返回列表页 |
| 409 资源冲突 | ElMessage 显示冲突详情 |
| 429 请求限流 | ElMessage 提示 + 延迟重试 |
| 500 服务器错误 | ElMessage 错误通知 |
| 网络异常 | ElMessage 网络错误提示 |

---

*文档版本: 1.2.0 | 编写日期: 2026-06-01*
