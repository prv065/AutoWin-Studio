# AutoWin Studio Server

AutoWin Studio v1.3 服务端应用，基于 Java Spring Boot 构建。

## 技术栈

- Java 17 + Spring Boot 3.2.5
- MyBatis-Plus 3.5.6 (ORM + 多租户拦截器)
- MySQL 8.0 + HikariCP 连接池
- Redis 7.x (Token缓存/Nonce/会话)
- RabbitMQ 3.x (异步消息)
- MinIO (对象存储)
- Flyway (数据库迁移)
- JWT (jjwt 0.12.5)
- Docker + docker-compose

## 端口规划

| 端口 | 名称 | 用途 |
|------|------|------|
| :8680 | AutoWin Net | 用户工作台 |
| :8681 | Admin Panel | 管理后台 |
| :8080 | Client API + Download | 客户端API + 下载页 |
| :8081 | PaaS Portal | PaaS平台 |

## 快速开始

### 本地开发

1. 确保已安装 JDK 17、Maven 3.9+、MySQL 8.0、Redis 7.x
2. 创建数据库 `autowin_studio`
3. 修改 `application-dev.yml` 中的数据库连接信息
4. 运行 `mvn spring-boot:run`

### Docker 部署

```bash
cd server
docker-compose up -d
```

## 项目结构

```
server/
├── pom.xml
├── Dockerfile
├── docker-compose.yml
└── src/main/
    ├── java/com/autowin/studio/
    │   ├── AutowinStudioApplication.java
    │   ├── common/
    │   │   ├── config/          # 配置类 (MyBatis/Redis/CORS/MinIO/Jackson)
    │   │   ├── exception/       # 全局异常处理
    │   │   └── result/          # 统一响应/错误码/分页
    │   ├── admin/
    │   │   ├── controller/      # 管理端API控制器
    │   │   ├── dto/             # 请求/响应DTO
    │   │   └── service/         # 业务逻辑层
    │   ├── dal/
    │   │   ├── entity/          # 数据库实体类
    │   │   └── mapper/          # MyBatis-Plus Mapper接口
    │   └── security/
    │       ├── config/          # Spring Security配置
    │       ├── context/         # 租户上下文
    │       ├── filter/          # JWT认证过滤器
    │       ├── aspect/          # 操作日志AOP切面
    │       └── util/            # 安全工具类 (JWT/AES/Password)
    └── resources/
        ├── application.yml
        ├── application-dev.yml
        ├── application-prod.yml
        └── db/migration/        # Flyway迁移脚本
```
