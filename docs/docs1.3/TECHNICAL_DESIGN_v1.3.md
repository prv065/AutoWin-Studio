# AutoWin Studio v1.3 技术方案与实现路径

**文档版本**: 1.2.0  
**编写日期**: 2026-06-01  
**依据文档**: PRD_v1.3_UNIFIED.md + PRD_AMENDMENT_PATCH.md  

---

## 一、技术栈选型及选型依据

### 1.1 后端技术栈

| 层级 | 技术 | 版本 | 选型依据 |
|------|------|------|---------|
| 语言 | Java | 17 LTS | 长期支持版本，性能稳定，生态成熟，用户明确要求 |
| 框架 | Spring Boot | 3.2.x | Java生态最成熟的微服务框架，自动配置降低开发复杂度 |
| ORM | MyBatis-Plus | 3.5.x | 灵活SQL控制+内置分页/多租户插件，适合复杂查询场景 |
| API网关 | Spring Cloud Gateway | 4.1.x | 基于WebFlux的响应式网关，支持路由/限流/认证/加密 |
| 数据库 | MySQL | 8.0 | 成熟关系型数据库，支持JSON字段，社区活跃 |
| 缓存 | Redis | 7.x | 高性能KV存储，支持会话/黑名单/限流/设备在线状态 |
| 消息队列 | RabbitMQ | 3.x | 支持延迟队列/死信队列/消息确认，适合通知推送和异步任务 |
| 对象存储 | MinIO | latest | S3兼容协议，私有化部署，适合文件/附件/安装包存储 |
| 反向代理 | Nginx | 1.25 | 高性能HTTP服务器，SSL终止/负载均衡/静态资源 |
| 认证 | JWT (HS256) | - | 无状态令牌，支持分布式验证 |
| 实时通信 | Spring WebSocket | - | 原生Spring支持，与Spring Security无缝集成 |
| 数据库迁移 | Flyway | 9.x | SQL版本化管理，团队协作友好 |
| 构建工具 | Maven | 3.9 | Java生态标准构建工具，依赖管理成熟 |

### 1.2 前端技术栈

| 层级 | 技术 | 版本 | 选型依据 |
|------|------|------|---------|
| 桌面客户端 | Electron + Vue 3 | 28.x + 3.4.x | 跨平台桌面应用，Vue3 Composition API 开发效率高 |
| App客户端 | iOS (Swift) / Android (Kotlin) | 原生 | 性能最优，推送集成方便 |
| 管理后台 | Vue 3 + Element Plus | 3.4.x + 2.5.x | 企业级后台组件库，开箱即用 |
| PaaS平台 | Vue 3 + Element Plus | 同上 | 与管理后台保持技术栈一致 |

### 1.3 运维技术栈

| 层级 | 技术 | 版本 | 选型依据 |
|------|------|------|---------|
| 容器化 | Docker + Docker Compose | 24.x + 2.24.x | 轻量级容器化，单机部署友好 |
| CI/CD | GitHub Actions / GitLab CI | - | 自动化构建/测试/部署 |
| 日志 | Logback + ELK (可选) | - | Spring Boot默认日志框架 |
| 监控 | Spring Boot Actuator + 自研 | - | 原生健康检查+自定义监控指标 |

---

## 二、系统架构设计

### 2.1 系统整体架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                          客户端层 (Client Tier)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │ 桌面客户端 │  │ App客户端  │  │ 管理后台   │  │  PaaS平台        │   │
│  │ Electron  │  │ iOS/Andr. │  │ Vue3+EP  │  │  Vue3+EP         │   │
│  │ :8680     │  │ REST API  │  │ :8681    │  │  :8081           │   │
│  └─────┬─────┘  └─────┬────┘  └────┬─────┘  └───────┬──────────┘   │
└────────┼──────────────┼────────────┼─────────────────┼──────────────┘
         │              │            │                 │
         ▼              ▼            ▼                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        接入层 (Gateway Tier)                          │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                    Nginx (反向代理/SSL终止)                      │  │
│  │  :80/:443 → :8680(客户端) / :8681(管理后台) / :8081(PaaS)     │  │
│  └───────────────────────────┬───────────────────────────────────┘  │
│  ┌───────────────────────────▼───────────────────────────────────┐  │
│  │              Spring Cloud Gateway (API网关)                     │  │
│  │  路由分发 / 限流 / 认证 / AES解密 / 请求日志 / CORS             │  │
│  └───────────────────────────┬───────────────────────────────────┘  │
└──────────────────────────────┼──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       服务层 (Service Tier)                           │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              Spring Boot Application (单体内核)                  │  │
│  │                                                               │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │  │
│  │  │ 认证模块  │ │ 用户模块  │ │ 租户模块  │ │ 设备模块  │        │  │
│  │  │ auth     │ │ user     │ │ tenant   │ │ device   │        │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │  │
│  │  │ 通知模块  │ │ 分发模块  │ │ 策略模块  │ │ 审计模块  │        │  │
│  │  │ notify   │ │ deploy   │ │ policy   │ │ audit    │        │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │  │
│  │  │ 文件模块  │ │ 监控模块  │ │ 组织模块  │ │ 用户组   │        │  │
│  │  │ storage  │ │ monitor  │ │ org      │ │ group    │        │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘        │  │
│  └───────────────────────────────────────────────────────────────┘  │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       数据层 (Data Tier)                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │ MySQL 8.0 │  │ Redis 7  │  │RabbitMQ 3│  │    MinIO          │   │
│  │ 主数据存储 │  │ 缓存/会话 │  │ 消息队列  │  │  对象存储         │   │
│  │ :3306     │  │ :6379    │  │ :5672    │  │  :9000/:9001     │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 模块交互关系图

```
                    ┌─────────────────────────────────┐
                    │         Spring Cloud Gateway      │
                    │  (路由/限流/认证/AES解密/日志)      │
                    └──────────┬──────────────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  客户端API模块  │    │  管理后台API模块 │    │  PaaS API模块  │
│  /api/*       │    │  /admin/api/* │    │  /paas/api/*  │
└───────┬───────┘    └───────┬───────┘    └───────┬───────┘
        │                    │                    │
        └────────────────────┼────────────────────┘
                             │
                    ┌────────▼────────┐
                    │    业务服务层     │
                    │                 │
                    │  AuthService    │──→ Redis (Token/会话/黑名单)
                    │  UserService    │──→ MySQL (用户数据)
                    │  OrgService     │──→ MySQL (组织数据)
                    │  DeviceService  │──→ Redis (在线状态) + MySQL
                    │  NotifyService  │──→ RabbitMQ (推送) + MySQL + MinIO
                    │  DeployService  │──→ MinIO (安装包) + MySQL
                    │  PolicyService  │──→ Redis (策略缓存) + MySQL
                    │  AuditService   │──→ MySQL (审计日志)
                    │  MonitorService │──→ Docker API + Redis
                    │  StorageService │──→ MinIO + 本地文件系统
                    │  GroupService   │──→ MySQL (用户组)
                    └─────────────────┘
```

### 2.3 认证与加密流程图

```
客户端                              服务端
  │                                   │
  │  1. GET /api/crypto-config        │
  │──────────────────────────────────→│
  │  ← { keyId, aesKey, iv }          │
  │                                   │
  │  2. 生成8字节随机前缀               │
  │     plaintext = random + password │
  │     ciphertext = AES_CBC(key, iv, │
  │                          plaintext)│
  │                                   │
  │  3. POST /api/auth/client-login   │
  │     { keyId, ciphertext,          │
  │       timestamp, nonce }          │
  │──────────────────────────────────→│
  │                                   │  4. 验证 timestamp (2分钟窗口)
  │                                   │  5. 验证 nonce (Redis去重)
  │                                   │  6. AES_CBC_Decrypt → 去掉前8字节 → 明文密码
  │                                   │  7. MD5(明文 + salt) == stored_hash
  │                                   │  8. 生成 JWT + Refresh Token
  │  ← { accessToken, refreshToken }  │
  │                                   │
  │  9. 后续请求 Header:               │
  │     Authorization: Bearer <JWT>   │
  │──────────────────────────────────→│
  │                                   │  10. JWT验证 + Redis黑名单检查
  │                                   │  11. 租户隔离拦截器注入 org_id
  │                                   │  12. RBAC权限校验
  │                                   │  13. 执行业务逻辑
  │  ← Response                       │
  │                                   │
```

---

## 三、全量技术分析

### 3.1 功能模块技术复杂度评估

| 模块 | 复杂度 | 工作量(人天) | 核心难点 | 风险等级 |
|------|--------|------------|---------|---------|
| 认证与加密 | ⭐⭐⭐⭐ | 15 | AES-256-CBC固定IV+随机前缀、MD5+Salt、JWT黑名单 | 中 |
| 用户管理 | ⭐⭐⭐ | 12 | 多租户隔离、角色体系、密码策略 | 低 |
| 组织架构 | ⭐⭐⭐ | 10 | 树形结构CRUD、深度校验、级联操作 | 低 |
| 自定义用户组 | ⭐⭐⭐⭐ | 12 | 动态组条件解析、定时刷新、性能优化 | 中 |
| 设备管理 | ⭐⭐⭐ | 10 | 实时在线状态、硬件参数采集、自动解绑 | 低 |
| 通知管理系统 | ⭐⭐⭐⭐ | 18 | 富文本编辑、多通道推送、推送失败重试、定时发布 | 高 |
| 客户端分发系统 | ⭐⭐⭐⭐⭐ | 20 | 灰度发布算法、版本上下架、更新流程控制 | 高 |
| 更新流程控制 | ⭐⭐⭐⭐⭐ | 22 | 原子更新、断点续传、回滚机制、多状态管理 | 高 |
| 文件存储管理 | ⭐⭐ | 5 | MinIO集成、目录权限、Docker卷映射 | 低 |
| 独立下载端口 | ⭐⭐ | 5 | Nginx路由配置、速率限制、下载统计 | 低 |
| 系统监控平台 | ⭐⭐⭐ | 10 | Docker API集成、服务健康检查、告警机制 | 中 |
| 审计日志 | ⭐⭐⭐ | 8 | AOP切面、按月分表、归档策略 | 低 |
| PaaS平台 | ⭐⭐⭐ | 12 | 租户生命周期、配额管理、与管理后台交互 | 中 |
| App端接入 | ⭐⭐⭐ | 8 | APNs/FCM推送、设备Token管理 | 中 |

**总计**: 约 167 人天（不含前端和客户端开发）

### 3.2 性能瓶颈识别与分析

| 瓶颈点 | 影响范围 | 预估QPS | 分析 | 解决方案 |
|--------|---------|---------|------|---------|
| 登录认证 | 全局 | 500+ | AES解密+MD5+Salt计算+Redis查询 | Redis缓存用户认证信息，Token验证走本地JWT解析 |
| 设备心跳 | 全局 | 2000+ | 每设备30秒一次心跳 | Redis Pipeline批量更新，Lua脚本保证原子性 |
| 通知推送 | 通知发布时 | 10000+ | 单次通知推送给大量用户 | RabbitMQ异步推送，批量消费，WSS广播 |
| 审计日志写入 | 全局 | 1000+ | 每次API请求都写审计日志 | RabbitMQ异步写入，批量INSERT |
| 动态用户组刷新 | 定时 | - | 大规模用户组条件匹配 | 增量刷新+异步任务+超时控制 |
| 文件上传 | 通知/分发 | - | 大文件上传阻塞线程 | 分片上传+MinIO multipart |
| 下载并发 | 版本发布时 | 500+ | 大量客户端同时下载更新包 | Nginx限流+CDN缓存+断点续传 |
| 数据库连接池 | 全局 | - | 高并发时连接池耗尽 | HikariCP 20连接+合理超时+慢SQL监控 |

### 3.3 潜在技术风险评估

| 风险 | 概率 | 影响 | 缓解措施 |
|------|------|------|---------|
| MD5+固定IV安全风险被利用 | 中 | 高 | Salt增强+请求级随机化+防重放+HTTPS |
| RabbitMQ消息堆积 | 中 | 中 | 死信队列+消费限流+监控告警 |
| Redis单点故障 | 低 | 高 | Redis Sentinel哨兵模式+持久化 |
| MySQL大表查询慢 | 中 | 中 | 索引优化+分表+读写分离(远期) |
| Docker容器OOM | 低 | 中 | JVM堆限制+容器内存限制+监控 |
| MinIO磁盘满 | 低 | 高 | 配额告警+自动清理策略+容量监控 |
| WebSocket连接数上限 | 中 | 中 | 连接数监控+合理超时+降级轮询 |
| 客户端更新失败导致不可用 | 中 | 高 | 原子更新+回滚机制+旧版本保留 |

### 3.4 第三方服务依赖分析

| 依赖 | 版本 | 用途 | 替代方案 | 风险 |
|------|------|------|---------|------|
| MySQL | 8.0 | 主数据存储 | PostgreSQL 15 | 低，成熟稳定 |
| Redis | 7.x | 缓存/会话/限流 | KeyDB / Dragonfly | 低 |
| RabbitMQ | 3.x | 消息队列 | Kafka / RocketMQ | 低 |
| MinIO | latest | 对象存储 | Ceph / 云OSS | 低 |
| Nginx | 1.25 | 反向代理 | Traefik / Caddy | 低 |
| Spring Boot | 3.2.x | 应用框架 | Quarkus / Micronaut | 低，但迁移成本高 |
| MyBatis-Plus | 3.5.x | ORM | JPA/Hibernate | 低 |
| Flyway | 9.x | 数据库迁移 | Liquibase | 低 |
| HikariCP | 5.x | 连接池 | Tomcat JDBC | 低 |
| JWT (jjwt) | 0.12.x | 令牌 | Nimbus JOSE | 低 |

---

## 四、核心技术难点双方案对比

### 难点 1：客户端更新原子性与回滚

| 维度 | 方案A：符号链接切换 | 方案B：版本目录+启动脚本 |
|------|-------------------|----------------------|
| **原理** | 新版本安装到独立目录，通过符号链接切换指向 | 新版本安装到独立目录，启动脚本指定版本目录 |
| **原子性** | ✅ 符号链接切换是原子操作 | ⚠️ 需要修改脚本文件，非原子 |
| **回滚速度** | ✅ 极快，切换符号链接即可 | ⚠️ 需修改启动脚本 |
| **跨平台** | ❌ Windows需管理员权限创建符号链接 | ✅ 启动脚本跨平台通用 |
| **实现复杂度** | ⚠️ Windows权限问题需额外处理 | ✅ 简单直接 |
| **可靠性** | ⚠️ 符号链接可能被误删 | ✅ 启动脚本更稳定 |

**推荐方案**：**方案B（版本目录+启动脚本）**

理由：Windows平台符号链接需要管理员权限或开发者模式，对普通用户不友好。启动脚本方案虽然非原子，但通过"写入临时文件→原子重命名"的方式可以保证可靠性。

```bat
@echo off
:: autowin-studio.bat (Windows)
set /p TARGET=<"%~dp0current-version"
start "" "%~dp0%TARGET%\autowin-studio.exe" %*
```

```bash
#!/bin/bash
# autowin-studio.sh (Linux)
TARGET=$(cat "$(dirname "$0")/current-version")
exec "$(dirname "$0")/$TARGET/autowin-studio" "$@"
```

更新时：写入 `current-version.tmp` → 原子重命名为 `current-version`

---

### 难点 2：通知多通道推送

| 维度 | 方案A：RabbitMQ扇出+多消费者 | 方案B：Spring Event+异步线程池 |
|------|---------------------------|---------------------------|
| **原理** | 通知发布时发送到RabbitMQ扇出交换机，每个通道一个队列消费 | 通知发布时发布Spring Event，各通道监听器异步处理 |
| **可靠性** | ✅ 消息持久化+ACK确认+死信队列 | ⚠️ 应用重启可能丢失 |
| **性能** | ✅ RabbitMQ原生高性能 | ⚠️ 线程池可能成为瓶颈 |
| **扩展性** | ✅ 新增通道只需新增队列 | ⚠️ 需修改代码 |
| **运维成本** | ⚠️ 需维护RabbitMQ | ✅ 无额外中间件 |
| **重试机制** | ✅ 原生支持DLX+TTL | ⚠️ 需自行实现 |

**推荐方案**：**方案A（RabbitMQ扇出+多消费者）**

理由：通知推送是关键业务，需要消息持久化和可靠投递。RabbitMQ的扇出交换机天然支持多通道并行推送，死信队列提供失败重试能力。

```
通知发布 → fanout-exchange
              ├── queue-wss (WebSocket推送消费者)
              ├── queue-apns (iOS推送消费者)
              ├── queue-fcm (Android推送消费者)
              └── queue-login-pull (登录拉取消费者)
              每个队列 → DLX (死信交换机) → retry-queue
```

---

### 难点 3：灰度发布算法

| 维度 | 方案A：用户ID取模 | 方案B：Redis集合+随机分配 |
|------|-----------------|----------------------|
| **原理** | `userId % 100 < percentage` 判断是否命中灰度 | 将指定比例的用户ID存入Redis Set，查询是否在集合中 |
| **精确度** | ⚠️ 近似精确，受ID分布影响 | ✅ 精确控制灰度用户数 |
| **一致性** | ✅ 同一用户始终命中/不命中 | ✅ 同一用户始终命中/不命中 |
| **性能** | ✅ 纯计算，O(1) | ⚠️ Redis查询，O(1)但网络开销 |
| **指定用户组** | ❌ 不支持 | ✅ 直接添加用户组ID到集合 |
| **调整灰度比例** | ✅ 修改percentage即可 | ⚠️ 需重新计算集合 |

**推荐方案**：**混合方案（用户ID取模 + 指定用户组）**

理由：按比例灰度使用取模算法（简单高效），指定用户组灰度使用Redis集合（精确控制），两种模式共存。

```java
public boolean hitGrayscale(Long userId, ClientVersion version) {
    if (version.getGrayscaleMode() == GrayscaleMode.PERCENTAGE) {
        return userId % 100 < version.getGrayscalePercentage();
    } else if (version.getGrayscaleMode() == GrayscaleMode.USER_GROUP) {
        return redisTemplate.opsForSet()
            .isMember("grayscale:" + version.getId(), userId);
    } else if (version.getGrayscaleMode() == GrayscaleMode.ALL) {
        return true;
    }
    return false;
}
```

---

### 难点 4：多租户数据隔离

| 维度 | 方案A：共享数据库+租户ID字段 | 方案B：独立Schema |
|------|--------------------------|-----------------|
| **原理** | 所有租户共享表，通过org_id字段区分 | 每个租户独立Schema，表结构相同 |
| **隔离性** | ⚠️ 逻辑隔离，依赖代码拦截器 | ✅ 物理隔离，天然安全 |
| **运维成本** | ✅ 单库管理 | ⚠️ 多Schema管理复杂 |
| **跨租户查询** | ✅ 简单，去掉org_id条件即可 | ⚠️ 需跨Schema查询 |
| **扩展性** | ✅ 新租户无需建表 | ⚠️ 新租户需初始化Schema |
| **性能** | ⚠️ 大数据量时需分区 | ✅ 天然数据分散 |

**推荐方案**：**方案A（共享数据库+租户ID字段）**

理由：当前阶段租户数量有限，共享数据库运维简单。MyBatis-Plus多租户拦截器成熟可靠。远期若租户数量增长，可迁移到Schema隔离或分库。

---

### 难点 5：实时设备在线状态管理

| 维度 | 方案A：Redis Hash+心跳过期 | 方案B：WebSocket连接映射 |
|------|--------------------------|----------------------|
| **原理** | 设备心跳时写入Redis Hash，设置TTL，过期即离线 | 维护WebSocket连接映射表，断开即离线 |
| **准确性** | ⚠️ 有TTL延迟（30秒） | ✅ 实时感知 |
| **性能** | ✅ Redis高性能 | ⚠️ 内存占用随连接数增长 |
| **可靠性** | ✅ Redis持久化 | ⚠️ 应用重启丢失映射 |
| **查询效率** | ✅ Redis命令直接查询 | ⚠️ 需遍历连接映射 |

**推荐方案**：**混合方案（Redis Hash + WebSocket事件驱动）**

理由：心跳写入Redis保证持久化和查询效率，WebSocket事件驱动保证实时性。

```java
@Component
public class DeviceOnlineService {
    private static final String DEVICE_ONLINE_KEY = "device:online";
    private static final long HEARTBEAT_TTL = 90;

    public void heartbeat(Long deviceId, Long userId) {
        redisTemplate.opsForHash().put(
            DEVICE_ONLINE_KEY,
            deviceId.toString(),
            JSON.toJSONString(new DeviceOnlineInfo(userId, System.currentTimeMillis()))
        );
        redisTemplate.expire(DEVICE_ONLINE_KEY, HEARTBEAT_TTL, TimeUnit.SECONDS);
    }

    @EventListener
    public void onWebSocketDisconnect(SessionDisconnectEvent event) {
        String deviceId = extractDeviceId(event);
        redisTemplate.opsForHash().delete(DEVICE_ONLINE_KEY, deviceId);
    }

    public boolean isOnline(Long deviceId) {
        return redisTemplate.opsForHash().hasKey(DEVICE_ONLINE_KEY, deviceId.toString());
    }
}
```

---

## 五、核心功能实现流程图

### 5.1 客户端登录流程

```
客户端                          Gateway                    AuthService
  │                               │                           │
  │ 1. GET /api/crypto-config     │                           │
  │──────────────────────────────→│──────────────────────────→│
  │ ← { keyId, aesKey, iv }       │                           │
  │                               │                           │
  │ 2. 加密密码                    │                           │
  │    randomPrefix + password    │                           │
  │    AES_CBC(key, iv, plain)    │                           │
  │                               │                           │
  │ 3. POST /api/auth/client-login│                           │
  │ { keyId, ciphertext,          │                           │
  │   timestamp, nonce }          │                           │
  │──────────────────────────────→│ 4. 验证timestamp(2min)    │
  │                               │ 5. 验证nonce(Redis去重)   │
  │                               │ 6. AES解密→去掉前缀→明文   │
  │                               │──────────────────────────→│
  │                               │                           │ 7. 查用户+Salt
  │                               │                           │ 8. MD5(明文+salt)验证
  │                               │                           │ 9. 检查组织状态
  │                               │                           │ 10. 检查设备数限制
  │                               │                           │ 11. 生成JWT+RefreshToken
  │                               │                           │ 12. 注册设备在线状态
  │                               │                           │ 13. 写审计日志
  │ ← { accessToken, refreshToken,│                           │
  │    userInfo, permissions }     │←─────────────────────────│
  │                               │                           │
  │ 14. 建立WebSocket连接          │                           │
  │──────────────────────────────→│                           │
  │ ← WSS连接建立                  │                           │
  │                               │                           │
```

### 5.2 通知发布与推送流程

```
管理员                         NotifyService              RabbitMQ           客户端
  │                               │                        │                 │
  │ 1. POST /admin/api/notifications│                       │                 │
  │ { title, content, type, level, │                       │                 │
  │   scope, publishAt }           │                       │                 │
  │──────────────────────────────→│                       │                 │
  │                               │ 2. 保存通知(draft)      │                 │
  │                               │ 3. 若定时发布→延迟队列   │                 │
  │                               │──────────────────────→│                 │
  │ ← { id, status: "draft" }     │                       │                 │
  │                               │                       │                 │
  │ 4. POST /admin/api/notify/:id/publish                  │                 │
  │──────────────────────────────→│                       │                 │
  │                               │ 5. 更新状态=published   │                 │
  │                               │ 6. 计算目标用户列表      │                 │
  │                               │ 7. 写入notification_reads│                │
  │                               │ 8. 扇出到RabbitMQ       │                 │
  │                               │──────────────────────→│                 │
  │                               │                       │ 9. WSS消费者     │
  │                               │                       │──→推送在线用户    │
  │                               │                       │                 │
  │                               │                       │ 10. APNs/FCM消费者│
  │                               │                       │──→推送App用户     │
  │                               │                       │                 │
  │ ← { success: true }           │                       │                 │
  │                               │                       │                 │
  │                               │                       │ 11. 推送失败      │
  │                               │                       │→ DLX → 重试队列   │
  │                               │                       │→ 3次后→push_log   │
```

### 5.3 客户端更新流程

```
客户端                          DeployService              MinIO
  │                               │                        │
  │ 1. GET /api/client/update/check│                       │
  │ { platform, currentVersion }   │                       │
  │──────────────────────────────→│                       │
  │                               │ 2. 查询最新上架版本      │
  │                               │ 3. 灰度命中判断          │
  │                               │ 4. 对比版本号            │
  │ ← { hasUpdate, version,       │                       │
  │    changelog, sha256,         │                       │
  │    downloadUrl, fileSize,     │                       │
  │    forceUpdate }              │                       │
  │                               │                       │
  │ 5. 静默下载(后台)              │                       │
  │ GET /api/download/versions/:id/file                   │
  │ Range: bytes=0-               │                       │
  │──────────────────────────────→│──────────────────────→│
  │ ← 文件流(断点续传)             │←─────────────────────│
  │                               │                       │
  │ 6. 下载完成 → SHA256校验       │                       │
  │ 7. 更新状态=downloaded         │                       │
  │                               │                       │
  │ 8. 用户点击"立即更新"           │                       │
  │    或"退出后更新"              │                       │
  │                               │                       │
  │ 9. 安装到新版本目录             │                       │
  │    /app/autowin-studio-1.3.0/  │                       │
  │                               │                       │
  │ 10. 更新current-version文件    │                       │
  │                               │                       │
  │ 11. 重启应用                   │                       │
  │                               │                       │
  │ 12. 启动后健康检查              │                       │
  │ GET /api/health               │                       │
  │──────────────────────────────→│                       │
  │ ← { status: "ok" }           │                       │
  │                               │                       │
  │ 13a. 健康检查通过 → 删除旧版本  │                       │
  │ 13b. 健康检查失败 → 回滚       │                       │
  │      current-version→旧版本    │                       │
  │      重启 → 恢复旧版本运行      │                       │
```

---

## 六、开发环境配置指南

### 6.1 环境要求

| 工具 | 最低版本 | 推荐版本 |
|------|---------|---------|
| JDK | 17 | 17.0.9+ |
| Maven | 3.8 | 3.9.6 |
| Docker | 24.0 | 24.0.7+ |
| Docker Compose | 2.20 | 2.24+ |
| MySQL | 8.0 | 8.0.35+ |
| Redis | 7.0 | 7.2+ |
| Node.js | 18 | 20 LTS |
| Git | 2.40 | 2.43+ |

### 6.2 本地开发环境搭建

```bash
# 1. 克隆项目
git clone https://github.com/org/autowin-studio.git
cd autowin-studio

# 2. 启动中间件（Docker Compose）
docker compose -f docker-compose.dev.yml up -d mysql redis rabbitmq minio

# 3. 初始化数据库（Flyway自动执行）
# 首次启动Spring Boot时自动运行迁移脚本

# 4. 配置application-dev.yml
cp src/main/resources/application-dev.yml.example src/main/resources/application-dev.yml
# 编辑数据库/Redis/RabbitMQ/MinIO连接信息

# 5. 启动后端服务
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# 6. 启动管理后台前端
cd admin-panel
npm install
npm run dev

# 7. 启动客户端（开发模式）
cd client
npm install
npm run dev
```

### 6.3 项目目录结构

```
autowin-studio/
├── server/                          # Java 后端
│   ├── pom.xml
│   ├── src/main/java/com/autowin/
│   │   ├── AutoWinApplication.java
│   │   ├── config/                  # 配置类
│   │   │   ├── SecurityConfig.java
│   │   │   ├── MybatisPlusConfig.java
│   │   │   ├── RedisConfig.java
│   │   │   ├── RabbitMQConfig.java
│   │   │   ├── MinioConfig.java
│   │   │   └── WebSocketConfig.java
│   │   ├── common/                  # 公共模块
│   │   │   ├── Result.java
│   │   │   ├── ErrorCode.java
│   │   │   ├── BusinessException.java
│   │   │   └── TenantContext.java
│   │   ├── auth/                    # 认证模块
│   │   │   ├── controller/
│   │   │   ├── service/
│   │   │   ├── dto/
│   │   │   └── util/PasswordUtil.java
│   │   ├── user/                    # 用户模块
│   │   ├── tenant/                  # 租户模块
│   │   ├── device/                  # 设备模块
│   │   ├── notify/                  # 通知模块
│   │   ├── deploy/                  # 分发模块
│   │   ├── policy/                  # 策略模块
│   │   ├── audit/                   # 审计模块
│   │   ├── storage/                 # 文件存储模块
│   │   ├── monitor/                 # 监控模块
│   │   ├── org/                     # 组织模块
│   │   ├── group/                   # 用户组模块
│   │   ├── gateway/                 # 网关模块
│   │   └── dal/                     # 数据访问层
│   │       ├── mapper/
│   │       ├── model/
│   │       └── interceptor/
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   ├── application-dev.yml
│   │   ├── application-prod.yml
│   │   └── db/migration/            # Flyway迁移脚本
│   │       ├── V1.0.0__init_schema.sql
│   │       ├── V1.1.0__add_notifications.sql
│   │       └── V1.2.0__add_user_groups.sql
│   └── Dockerfile
├── admin-panel/                     # 管理后台前端
│   ├── package.json
│   ├── src/
│   │   ├── views/
│   │   ├── components/
│   │   ├── api/
│   │   ├── store/
│   │   └── router/
│   └── vite.config.ts
├── paas-portal/                     # PaaS平台前端
│   ├── package.json
│   └── src/
├── client/                          # 桌面客户端
│   ├── package.json
│   ├── src/
│   │   ├── main/                    # Electron主进程
│   │   ├── renderer/                # Vue3渲染进程
│   │   └── preload/
│   └── electron-builder.yml
├── deploy/                          # 部署配置
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   ├── nginx/
│   │   └── conf.d/
│   ├── init-permissions.sh
│   └── backup/
├── docs/                            # 文档
└── scripts/                         # 脚本
    ├── build.sh
    └── release.sh
```

---

## 七、项目里程碑与迭代计划

### 7.1 迭代规划

| 迭代 | 周期 | 交付内容 | 里程碑 |
|------|------|---------|--------|
| **Sprint 0** | 第1-2周 | 项目初始化、开发环境搭建、基础框架搭建 | 项目启动 |
| **Sprint 1** | 第3-5周 | 认证模块、用户管理、组织架构 | 核心认证可用 |
| **Sprint 2** | 第6-8周 | 设备管理、策略管理、审计日志 | 设备管理可用 |
| **Sprint 3** | 第9-12周 | 通知系统、客户端分发、更新流程 | 通知+分发可用 |
| **Sprint 4** | 第13-15周 | 文件存储、下载端口、系统监控 | 存储+监控可用 |
| **Sprint 5** | 第16-18周 | 用户组、PaaS平台、App端接入 | 用户组+PaaS可用 |
| **Sprint 6** | 第19-21周 | 集成测试、性能优化、安全加固 | 测试完成 |
| **Sprint 7** | 第22-24周 | UAT测试、Bug修复、部署上线 | 正式发布 |

### 7.2 各Sprint详细任务

#### Sprint 0：项目初始化（第1-2周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| 搭建Spring Boot项目骨架 | 后端 | 项目仓库+基础配置 |
| 配置Docker Compose开发环境 | 后端 | docker-compose.dev.yml |
| 配置Flyway数据库迁移 | 后端 | V1.0.0__init_schema.sql |
| 搭建管理后台Vue3项目 | 前端 | admin-panel基础框架 |
| 搭建客户端Electron项目 | 客户端 | client基础框架 |
| 配置CI/CD流水线 | DevOps | GitHub Actions配置 |

#### Sprint 1：核心认证（第3-5周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| AES-256-CBC加密/解密实现 | 后端 | PasswordUtil |
| JWT+RefreshToken认证 | 后端 | AuthService |
| 登录/登出/刷新Token API | 后端 | AuthController |
| 多租户隔离拦截器 | 后端 | TenantInterceptor |
| RBAC权限校验 | 后端 | RequirePermission注解 |
| 用户CRUD API | 后端 | UserController |
| 组织架构CRUD API | 后端 | OrgController |
| 登录页面 | 前端 | 登录组件 |
| 用户管理页面 | 前端 | 用户列表/新增/编辑 |
| 组织架构页面 | 前端 | 组织树+详情 |

#### Sprint 2：设备与策略（第6-8周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| 设备注册/心跳/解绑 API | 后端 | DeviceController |
| 设备在线状态管理 | 后端 | DeviceOnlineService |
| 策略CRUD API | 后端 | PolicyController |
| 策略推送(WebSocket) | 后端 | PolicyPushService |
| 审计日志AOP切面 | 后端 | AuditAspect |
| 设备管理页面 | 前端 | 设备列表/详情/解绑 |
| 策略管理页面 | 前端 | 策略列表/编辑/分配 |
| 审计日志页面 | 前端 | 日志列表/筛选/导出 |

#### Sprint 3：通知与分发（第9-12周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| 通知CRUD API | 后端 | NotifyController |
| 富文本上传(MinIO) | 后端 | FileUploadService |
| RabbitMQ通知推送 | 后端 | NotifyPushService |
| 定时发布(延迟队列) | 后端 | ScheduledPublishService |
| 客户端版本CRUD API | 后端 | VersionController |
| 安装包上传(MinIO) | 后端 | PackageUploadService |
| 灰度发布算法 | 后端 | GrayscaleService |
| 更新检查/下载 API | 后端 | UpdateController |
| 通知管理页面 | 前端 | 通知列表/编辑/发布 |
| 版本管理页面 | 前端 | 版本列表/上传/灰度 |
| 客户端更新逻辑 | 客户端 | 更新检查/下载/安装 |

#### Sprint 4：存储与监控（第13-15周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| 文件存储目录管理 | 后端 | StorageService |
| MinIO Bucket管理 | 后端 | MinioService |
| 下载页面(独立端口) | 后端 | DownloadController |
| 下载速率限制 | 后端 | RateLimitFilter |
| 系统监控API | 后端 | MonitorController |
| Docker健康检查集成 | 后端 | DockerHealthService |
| 告警机制 | 后端 | AlertService |
| 文件管理页面 | 前端 | 文件浏览/上传/删除 |
| 下载页面 | 前端 | 独立下载页面 |
| 监控仪表盘 | 前端 | 服务状态/告警列表 |

#### Sprint 5：用户组与PaaS（第16-18周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| 静态用户组CRUD | 后端 | GroupController |
| 动态用户组条件解析 | 后端 | DynamicGroupService |
| 动态组定时刷新 | 后端 | GroupRefreshScheduler |
| PaaS租户管理API | 后端 | PaasTenantController |
| PaaS配额管理 | 后端 | QuotaService |
| App端接入API | 后端 | AppAuthController |
| APNs/FCM推送 | 后端 | MobilePushService |
| 用户组管理页面 | 前端 | 组列表/编辑/成员管理 |
| PaaS平台页面 | 前端 | 租户列表/配额/统计 |

#### Sprint 6：集成测试（第19-21周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| 端到端测试 | QA | 测试报告 |
| 性能压测 | QA | 压测报告 |
| 安全扫描 | 安全 | 安全报告 |
| 性能优化 | 后端 | 优化清单 |
| Bug修复 | 全员 | Bug清单 |

#### Sprint 7：上线发布（第22-24周）

| 任务 | 负责人 | 交付物 |
|------|--------|--------|
| UAT测试 | 产品 | UAT报告 |
| 生产环境部署 | DevOps | 部署文档 |
| 数据迁移 | 后端 | 迁移脚本 |
| 监控告警配置 | DevOps | 告警规则 |
| 正式发布 | 全员 | 发布说明 |

---

## 八、容器化部署设计

> 📌 **来源**: PRD 4.6节 "Docker容器化部署" | **迁移日期**: 2026-05-28

### 8.1 Dockerfile 多阶段构建

**构建策略**: 采用多阶段构建，构建阶段使用完整Maven环境编译，运行阶段仅保留JRE，减小镜像体积。

```dockerfile
# ==================== 构建阶段 ====================
FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml ./
RUN mvn dependency:go-offline -B
COPY src/ ./src/
RUN mvn package -DskipTests -B

# ==================== 运行阶段 ====================
FROM eclipse-temurin:17-jre-alpine AS runtime
RUN apk add --no-cache traceroute iputils whois bind-tools
WORKDIR /app
COPY --from=builder /app/target/autowin-studio-*.jar app.jar
EXPOSE 8680 8681 8080 8081
VOLUME ["/data"]
ENV AUTOWIN_DATA_DIR=/data
ENV JAVA_OPTS="-Xms256m -Xmx512m"
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
```

**镜像优化要点**:

| 优化项 | 说明 |
|--------|------|
| 多阶段构建 | 构建产物不进入运行镜像，体积减少约60% |
| Alpine基础镜像 | JRE-Alpine仅约50MB，比标准JRE小70% |
| 网络工具 | 仅安装traceroute/iputils/whois/bind-tools用于诊断 |
| 数据卷挂载 | `/data`目录持久化，包含配置/日志/上传文件 |
| JVM参数 | 可通过`JAVA_OPTS`环境变量调整内存参数 |

### 8.2 docker-compose.yml 完整编排

**服务架构**: 6个服务协同工作，应用服务依赖所有基础设施服务健康检查通过后才启动。

```yaml
version: '3.8'
services:
  # ==================== MySQL 8.0 ====================
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${AUTOWIN_DB_ROOT_PASSWORD:-autowin_root}
      MYSQL_DATABASE: ${AUTOWIN_DB_NAME:-autowin_studio}
      MYSQL_USER: ${AUTOWIN_DB_USER:-autowin}
      MYSQL_PASSWORD: ${AUTOWIN_DB_PASSWORD:-autowin_pass}
    volumes:
      - mysql-data:/var/lib/mysql
    command: --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ==================== Redis 7.x ====================
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ==================== RabbitMQ 3.x ====================
  rabbitmq:
    image: rabbitmq:3-management-alpine
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: ${AUTOWIN_RABBITMQ_USER:-autowin}
      RABBITMQ_DEFAULT_PASS: ${AUTOWIN_RABBITMQ_PASS:-autowin_pass}
    volumes:
      - rabbitmq-data:/var/lib/rabbitmq
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ==================== MinIO 对象存储 ====================
  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: ${AUTOWIN_MINIO_USER:-autowin_minio}
      MINIO_ROOT_PASSWORD: ${AUTOWIN_MINIO_PASS:-autowin_minio_pass}
    volumes:
      - minio-data:/data
    command: server /data --console-address ":9001"
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ==================== AutoWin Studio 主应用 ====================
  autowin-app:
    build: .
    user: "1000:1000"
    ports:
      - "8680:8680"   # 工作台 (AutoWin Net)
      - "8681:8681"   # 管理后台 (Admin Panel)
      - "8080:8080"   # 客户端中心 (Client API + Download)
      - "8081:8081"   # PaaS平台 (PaaS Portal)
    volumes:
      - autowin-data:/data
    environment:
      - SPRING_PROFILES_ACTIVE=prod
      - AUTOWIN_DATA_DIR=/data
      - SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/${AUTOWIN_DB_NAME:-autowin_studio}?useUnicode=true&characterEncoding=utf8mb4&serverTimezone=Asia/Shanghai
      - SPRING_DATASOURCE_USERNAME=${AUTOWIN_DB_USER:-autowin}
      - SPRING_DATASOURCE_PASSWORD=${AUTOWIN_DB_PASSWORD:-autowin_pass}
      - SPRING_REDIS_HOST=redis
      - SPRING_RABBITMQ_HOST=rabbitmq
      - MINIO_ENDPOINT=minio:9000
      - JAVA_OPTS=-Xms256m -Xmx512m
    depends_on:
      mysql:
        condition: service_healthy
      redis:
        condition: service_healthy
      rabbitmq:
        condition: service_healthy
    restart: always

volumes:
  mysql-data:
  redis-data:
  rabbitmq-data:
  minio-data:
  autowin-data:
```

**四端口说明**:

| 端口 | 用途 | 页面标题 | 认证方式 |
|------|------|---------|---------|
| **8680** | 工作台 | `AutoWin Studio - 网络工具工作台` | 登录认证 |
| **8681** | 管理后台 | `AutoWin Studio - 管理控制台` | 登录认证 |
| **8080** | 客户端中心 | `AutoWin Studio - 客户端中心` | Token认证 |
| **8081** | PaaS平台 | `AutoWin Studio - PaaS 管理平台` | 登录认证 |

### 8.3 环境变量配置

**.env 文件模板**:

```bash
# ==================== MySQL 配置 ====================
AUTOWIN_DB_ROOT_PASSWORD=autowin_root_secure
AUTOWIN_DB_NAME=autowin_studio
AUTOWIN_DB_USER=autowin
AUTOWIN_DB_PASSWORD=autowin_secure_password

# ==================== RabbitMQ 配置 ====================
AUTOWIN_RABBITMQ_USER=autowin
AUTOWIN_RABBITMQ_PASS=autowin_rabbitmq_pass

# ==================== MinIO 配置 ====================
AUTOWIN_MINIO_USER=autowin_minio
AUTOWIN_MINIO_PASS=autowin_minio_pass

# ==================== JVM 参数 ====================
JAVA_OPTS=-Xms512m -Xmx1024m -XX:+UseG1GC
```

### 8.4 部署操作指南

#### 快速启动

```bash
# 1. 克隆项目并进入目录
git clone <repository-url> && cd auto-win-studio

# 2. 复制环境变量模板
cp .env.example .env
# 编辑 .env 文件，修改密码等敏感信息

# 3. 一键启动所有服务
docker-compose up -d

# 4. 查看服务状态
docker-compose ps

# 5. 查看日志
docker-compose logs -f autowin-app
```

#### 常用运维命令

```bash
# 重启应用服务
docker-compose restart autowin-app

# 查看特定服务日志
docker-compose logs -f mysql
docker-compose logs -f redis

# 进入MySQL执行SQL
docker-compose exec mysql mysql -u autowin -p

# 进入Redis执行命令
docker-compose exec redis redis-cli

# 备份数据库
docker-compose exec mysqldump -u root -p autowin_studio > backup_$(date +%Y%m%d).sql

# 停止所有服务
docker-compose down

# 停止并删除数据卷（⚠️ 会丢失数据）
docker-compose down -v
```

#### 故障排查

| 问题现象 | 可能原因 | 排查命令 | 解决方案 |
|---------|---------|---------|---------|
| MySQL启动慢 | 首次初始化数据 | `docker-compose logs mysql` | 等待healthcheck通过 |
| 应用无法连接数据库 | 网络或密码错误 | `docker-compose logs autowin-app \| grep datasource` | 检查.env中的DB配置 |
| Redis连接失败 | Redis未就绪 | `docker-compose ps redis` | 等待Redis healthy状态 |
| RabbitMQ管理页面无法访问 | 端口映射问题 | `netstat -tlnp \| grep 15672` | 检查防火墙/安全组 |
| MinIO上传失败 | 存储空间不足 | `df -h` | 清理minio-data卷或扩容 |

---

*文档版本: 1.2.0 | 编写日期: 2026-06-01 | 更新: 后端全部实现，K8s/Helm部署已完成，插件系统已完成*
